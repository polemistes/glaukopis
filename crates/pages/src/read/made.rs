//! What the program makes of a document, in its place among the writer's own
//! elements: a contents, the lists of figures and of tables, a title page, a
//! half title, the keywords, a bibliography.
//!
//! Each is paragraphs in the row like any other, in styles of the design, so
//! that it goes through boxes and pages and has its lines chosen as all else.
//! They stand at places of their own ([`Step::Made`]): nothing in them is the
//! writer's text, and every letter printed counts as theirs. What comes to
//! nothing, as a contents of nothing, has no paragraph.
//!
//! What such an element is about is what stands under the one it stands right
//! under, with that one's own text; or the whole document, where it stands
//! under none. So a chapter can have a contents or a bibliography of its own.
//!
//! What an entry of a contents or of a list says is an example that its style
//! has, `{number} {name}\t{page}` where nothing else is said. The number of
//! the page is known when the pages are made, and has its place until then
//! ([`Field`](super::ready::Field)).
//!
//! A contents lists what the design says within it, or else in the document
//! ([`Contents`]): the names of the elements, their first words, or the name
//! and else the first words; in the order of the document or of the alphabet
//! of its language; those of every level and other part that it is said to
//! have, or those of one alone.

use std::borrow::Cow;
use std::ops::Range;
use std::rc::Rc;
use std::sync::Arc;

use serde_json::{Value, json};
use unicode_segmentation::UnicodeSegmentation;

use super::counting::{Sign, Written};
use super::design::{AuthorsAt, AuthorsIn, BYLINE, Contents, ENTRY_AUTHORS, Lists, Order};
use super::fields::Late;
use super::letters;
use super::order::Stretch;
use super::reading::{Here, Item, Place, Reader, Stands, Step, Text, Under, What, name_begins};
use super::ready::{Came, Ready, THING, To};
use super::settings::{Begins, Look, Said, key_of};
use super::sheet::Carries;
use glaukopis_document::kinds::{OwnKind, facts, is_draft};
use glaukopis_document::{
    Block, Contributor, Document, Inline, Role, affiliation_lines, joined, plain, role_lines, term,
};

use glaukopis_document::parts::GeneratedPart;

/// What the line of an element's authors is one of.
pub(crate) const AUTHORS: &str = "authors";
const CONTENTS: &str = "contents";
const REFERENCE: &str = "reference";
const TITLE_PAGE: &str = "title-page";

/// What a title page, a half title and the keywords print: the details of the
/// element they are about, or the document's.
#[derive(Debug, Clone, Copy)]
pub(super) struct Details<'a> {
    pub title: &'a [Inline],
    subtitle: Option<&'a str>,
    contributors: &'a [Contributor],
    date: Option<&'a str>,
    keywords: &'a [String],
}

impl<'a> Details<'a> {
    pub fn of(stretch: &Stretch<'a>, doc: &'a Document) -> Details<'a> {
        match stretch.made.and_then(|made| made.about.as_ref()) {
            Some(about) => Details {
                title: &about.title,
                subtitle: about.subtitle.as_deref(),
                contributors: &about.contributors,
                date: about.date.as_deref(),
                keywords: &about.keywords,
            },
            None => Details {
                title: &doc.title,
                subtitle: doc.subtitle.as_deref(),
                contributors: &doc.contributors,
                date: doc.date.as_deref(),
                keywords: &doc.keywords,
            },
        }
    }

    fn in_role(&self, role: Role) -> Vec<&'a Contributor> {
        self.contributors.iter().filter(|c| c.role == role && !c.name.trim().is_empty()).collect()
    }
}

/// What an entry tells of.
struct Entry<'a> {
    /// The style it has.
    style: String,
    /// How deep the entry stands, where its style is that of a level or an other part, which is laid over the style of
    /// entries so deep; nought where its style is that.
    depth: u32,
    /// What it is one of: two after one another have their own room between them.
    kind: &'static str,
    number: String,
    /// It is called by a count, by the number of that in [`Read::counts`](super::reading::Read::counts), of which
    /// `number` is what it is thought to come to.
    count: Option<usize>,
    /// The first words of its name, where those are not as they were written.
    first: Option<Inline>,
    /// The name of what it tells of, or the first words of that.
    name: Cow<'a, [Inline]>,
    /// The authors of that, where the contents says that they are in it.
    authors: Option<InEntry>,
    to: To,
}

/// The authors of an element as they are printed in its entry.
struct InEntry {
    at: AuthorsIn,
    names: String,
    /// What stands between them and the name.
    between: String,
}

/// An entry of a contents as the kinds of file that have no pages of ours are
/// told it, where they cannot make it of the names alone (`Told::listed`).
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Listed {
    /// The id of the element it leads to.
    pub element: Option<String>,
    /// How deep the name of that stands: 1 for the first under the document.
    pub level: u8,
    /// Its number, where the entry has one.
    pub number: String,
    /// Its name, or its first words, as the entry says them.
    pub words: Vec<Inline>,
}

/// One piece of what an entry says.
#[derive(Debug, Clone, PartialEq)]
enum Says {
    Words(String),
    Number,
    Name,
    Page,
}

impl Says {
    /// An example read, with the words in it that are said by a name after `@`.
    fn read(example: &str, language: Option<&str>) -> Vec<Says> {
        let example = Sign::words(example, language);
        let mut out = Vec::new();
        let mut words = String::new();
        let mut rest = example.as_str();
        let fields = [("{number}", Says::Number), ("{name}", Says::Name), ("{page}", Says::Page)];
        while let Some(c) = rest.chars().next() {
            match fields.iter().find(|field| rest.starts_with(field.0)) {
                Some((written, field)) => {
                    if !words.is_empty() {
                        out.push(Says::Words(std::mem::take(&mut words)));
                    }
                    out.push(field.clone());
                    rest = &rest[written.len()..];
                }
                None => {
                    words.push(c);
                    rest = &rest[c.len_utf8()..];
                }
            }
        }
        if !words.is_empty() {
            out.push(Says::Words(words));
        }
        out
    }
}

impl<'a> Reader<'a> {
    /// Puts in what the program makes of an element, by its number in the row.
    pub(super) fn makes(&mut self, n: usize, place: &Place, items: &mut Vec<Item>) {
        let stretch = &self.row[n];
        match GeneratedPart::of_kind(stretch.as_.unwrap_or_default()) {
            Some(GeneratedPart::Contents) => self.contents(n, place, items),
            Some(GeneratedPart::ListOfFigures) => self.list_of(n, "list-of-figures", place, items),
            Some(GeneratedPart::ListOfTables) => self.list_of(n, "list-of-tables", place, items),
            Some(GeneratedPart::TitlePage) => {
                // About an element whose name is printed over it, that name is its title already.
                let about_one = stretch.made.is_some_and(|made| made.about.is_some());
                let named = self.settled[n].over.is_some_and(|m| self.row[m].heading.is_some());
                let titled = !(about_one && named);
                self.title_page(&Details::of(stretch, self.doc), titled, place, items)
            }
            Some(GeneratedPart::HalfTitle) => {
                self.titled("half-title", Details::of(stretch, self.doc).title, place, items)
            }
            Some(GeneratedPart::Keywords) => self.keywords(Details::of(stretch, self.doc).keywords, place, items),
            Some(GeneratedPart::Bibliography) => self.bibliography(n, place, items),
            Some(GeneratedPart::Body | GeneratedPart::Notes) | None => {}
        }
    }

    /// A paragraph that is made, as the next of its element.
    fn one_more(&self, style: String, kind: &str, text: Text, place: &Place, items: &mut Vec<Item>) {
        let nth = match items.last().map(|item| &item.place.steps[..]) {
            Some([Step::Made(last)]) => last + 1,
            _ => 0,
        };
        let place = place.to(Step::Made(nth));
        let numbered = self.out.numbered.may_number(place.element.as_deref(), &place.steps);
        let text = Text { numbered, ..text };
        items.push(Item { kind: kind.to_owned(), ..self.item(place, style, What::Text(text)) });
    }

    /// What an element that the program makes is about, by the numbers in the
    /// row: what it stands right under with all that does, or everything.
    fn about(&self, n: usize) -> Range<usize> {
        let Some(over) = self.settled[n].over else { return 0..self.row.len() };
        let depth = self.row[over].depth;
        let further = self.row[over + 1..].iter().take_while(|stretch| stretch.depth > depth).count();
        over..over + 1 + further
    }

    // ---- a contents, and the lists

    /// What a contents says of an element, by its number in the row: how that
    /// is numbered, and its name where it is printed.
    fn listed(&self, m: usize) -> (&str, &'a [Inline]) {
        let number = self.headings[m].as_ref().map_or("", |written| written.called.as_str());
        (number, self.row[m].heading.unwrap_or_default())
    }

    /// Whether an element lists something else, as a contents does; a bibliography does not.
    fn is_list(&self, m: usize) -> bool {
        self.row[m].as_.is_some_and(Contents::is_list)
    }

    /// Whether an element may be in a contents: not what no box shows of what stands beside the text, nor what is the same
    /// on many pages, as a header; and what a box shows itself where its name is printed over it.
    fn is_listed(&self, m: usize) -> bool {
        let heads_a_box = self.settled[m].within == Some(m);
        match self.boxed_so(m) {
            Some(how) => !how.is_header() && (how.heading || !heads_a_box),
            None => !self.row[m].apart,
        }
    }

    /// The same in plain words, as the bookmarks of a PDF have it. One with no
    /// name that is printed is called by the division it is, as the window calls
    /// it, with its number: `Chapter 3`. Of one that is none and has no number
    /// either there is nothing to say, as in a contents.
    pub(super) fn listed_plain(&self, m: usize) -> Option<String> {
        let (number, name) = (self.is_listed(m) && !self.is_list(m)).then(|| self.listed(m))?;
        let mut said = String::new();
        for inline in name {
            match inline {
                Inline::Text { text, .. } => said.push_str(text),
                Inline::Math { tex, .. } => said.push_str(tex),
                Inline::Break => said.push(' '),
                _ => {}
            }
        }
        let word = self.row[m].is.as_ref().map(|is| self.design.called(&is.id, self.language)).filter(|word| {
            // The number may have the word in it, as the design writes it.
            said.trim().is_empty() && !number.to_lowercase().contains(&word.to_lowercase())
        });
        let all = [word.as_deref().unwrap_or_default(), number, &said];
        let said = all.iter().flat_map(|of| of.split_whitespace()).collect::<Vec<_>>().join(" ");
        Some(said).filter(|said| !said.is_empty())
    }

    /// The elements under the one that it stands under, of the levels and the
    /// other parts that it has, or of one alone, those with a name that is
    /// printed and those with a number: each by its name, its first words or
    /// both, in the order of the document or of the alphabet.
    fn contents(&mut self, n: usize, place: &Place, items: &mut Vec<Item>) {
        let said = self.design.contents.clone();
        let only = Some(said.of.trim()).filter(|of| !of.is_empty());
        // What is said of the level that an other part is like holds for it where nothing is said of it; what is said
        // of nothing, is in it; but what lists something else is only where that is said of itself.
        let design = self.design;
        let has = |stretch: &Stretch| {
            if let Some(list) = stretch.as_.filter(|id| Contents::is_list(id)) {
                return said.has(list);
            }
            let ids = stretch.is.iter().flat_map(|is| design.with_like(&is.id));
            ids.into_iter().find_map(|id| said.has.get(id).copied()).unwrap_or(true)
        };
        let over = self.settled[n].over;
        let about = self.about(n);
        // The notes at the end of all of it stand where they come, under the name over them.
        let title = Sign::words(&self.whole.notes.title, self.language).trim().to_owned();
        let named = !title.is_empty();
        let title = vec![Inline::Text { text: title, marks: Default::default() }];
        let ends = self.ends.clone();
        let mut ends = ends.iter().filter(|(end, _)| named && over.is_none() && end.of.is_none());
        let mut ends = ends.by_ref().filter_map(|(end, made)| Some((end.at, (*made)?))).peekable();
        let notes_style = self.design.style_named("contents-notes").map(str::to_owned);
        let notes_style = notes_style.unwrap_or_else(|| self.design.at_depth(CONTENTS, 1));
        let ended = |made: usize| Entry {
            style: notes_style.clone(),
            depth: 0,
            kind: CONTENTS,
            number: String::new(),
            count: None,
            first: None,
            name: Cow::Owned(title.clone()),
            authors: None,
            to: To::Element(made),
        };
        // How wide a line of the running text is where it stands, which first words are cut to.
        let column = (said.lists != Lists::Names).then(|| self.column(n));
        let row = self.row;
        let mut entries: Vec<(Option<usize>, Entry<'a>)> = Vec::new();
        for (m, stretch) in row.iter().enumerate().take(about.end) {
            // What stands in another text than this is what it is by the tree of the document.
            let seen;
            let stretch = match &stretch.by_tree {
                Some(there) if self.settled[m].text != self.settled[n].text || self.settled[n].text == Some(m) => {
                    seen = Stretch { is: there.is.clone(), level: there.level, ..stretch.clone() };
                    &seen
                }
                _ => stretch,
            };
            while let Some((_, made)) = ends.next_if(|(end, _)| *end <= m) {
                entries.push((None, ended(made)));
            }
            let (number, name) = self.listed(m);
            let wanted = match only {
                Some(of) => stretch.names().any(|id| id == of) && !self.is_list(m),
                None => has(stretch),
            };
            // A header is in the contents of itself alone.
            let is_other = !self.is_listed(m) && !(row[n].apart && over.is_some());
            if !wanted || !about.contains(&m) || Some(m) == over || is_other {
                continue;
            }
            let number = number.to_owned();
            let (style, depth) = self.entry_style(stretch);
            let names = if said.authors == AuthorsIn::Nowhere { String::new() } else { self.own_authors(m) };
            let authors =
                (!names.is_empty()).then(|| InEntry { at: said.authors, names, between: said.between.clone() });
            // A part of a kind, as a dedication or the copyright, has no first words to be listed by.
            let words = column.filter(|_| !stretch.is_other() && !stretch.makes);
            let has_name = !plain(name).is_empty() || has_formula(name);
            let name = match (said.lists, words) {
                (Lists::Words, None) => Cow::Owned(Vec::new()),
                (lists, Some(column)) if lists == Lists::Words || !has_name => {
                    let entry = (style.as_str(), depth, number.as_str(), authors.as_ref());
                    Cow::Owned(self.first_words(m, entry, column))
                }
                _ => Cow::Borrowed(name),
            };
            let (count, first, to) = (None, None, To::Element(m));
            entries.push((Some(m), Entry { style, depth, kind: CONTENTS, number, count, first, name, authors, to }));
        }
        for (_, made) in ends {
            entries.push((None, ended(made)));
        }
        if said.order == Order::Alphabet {
            in_alphabet(&mut entries, self.language);
        }
        if said.is_own(&self.whole.levels) {
            // What says nothing is not printed, nor told.
            let says = |entry: &Entry| {
                !plain(&entry.name).is_empty() || has_formula(&entry.name) || !entry.number.trim().is_empty()
            };
            let told = entries.iter().filter(|(_, entry)| says(entry)).filter_map(|(m, entry)| {
                let stretch = &self.row[(*m)?];
                Some(Listed {
                    element: stretch.element.map(str::to_owned),
                    level: super::reading::level_in_files(stretch).max(1),
                    number: entry.number.clone(),
                    words: entry.name.to_vec(),
                })
            });
            self.out.listed.insert(n, told.collect());
        }
        for (_, entry) in entries {
            self.entry(entry, place, items);
        }
    }

    /// How wide a line of the running text is on the first page of an element
    /// where it stands: the box that carries the text there, less what stands
    /// within its edges, in its first column.
    fn column(&self, n: usize) -> f64 {
        let pages = self.settled[n].on.and_then(|on| self.settled[on].pages.as_ref());
        let pages = pages.unwrap_or(&*self.out.pages);
        let design = self.within.design(pages.by).unwrap_or(self.whole);
        let Some(name) = pages.row.first().map(|one| one.design.as_str()) else { return f64::INFINITY };
        let page = design.page(name, false);
        let boxes = design.boxes_of(name);
        let Some((_, text)) = boxes.iter().find(|(_, of)| of.carries == Carries::Text) else {
            return (page.width - page.inner - page.outer).max(0.0);
        };
        let pad = text.pad();
        let width = (text.place(&page, false, None).width - pad.start - pad.end).max(0.0);
        text.columns_in(width).first().map_or(width, |column| column.1)
    }

    /// The first words of an element, by its number in the row: the first line
    /// of its verse, or as many words as have room in one line of its entry
    /// with the rest of what that says. They are those of the first paragraph
    /// of its text, or of what stands under it, that has words, passing over
    /// what stands at the head of a part, an epigraph and the words under it.
    fn first_words(
        &mut self,
        m: usize,
        (style, depth, number, authors): (&str, u32, &str, Option<&InEntry>),
        column: f64,
    ) -> Vec<Inline> {
        let (row, doc) = (self.row, self.doc);
        let own = &doc.kinds;
        let under = row[m + 1..].iter().take_while(|stretch| stretch.depth > row[m].depth);
        let Some((kind, content)) =
            std::iter::once(&row[m]).chain(under).find_map(|stretch| first_paragraph(stretch.blocks, own))
        else {
            return Vec::new();
        };
        let words: Vec<Inline> = content.iter().filter(|inline| is_said(inline)).cloned().collect();
        let verse = facts(kind, own).base == "line" || words.iter().any(|inline| matches!(inline, Inline::Break));
        if verse {
            let line = words.split(|inline| matches!(inline, Inline::Break)).find(|line| !plain(line).is_empty());
            return trimmed(line.unwrap_or_default().to_vec());
        }
        let look = self.under(stands_deep(style, depth)).look.clone();
        let room = column - look.indent_start - look.indent_end - self.besides(&look, number, authors);
        let key = key_of(&look);
        let fits = |words: &[Inline]| letters::sign(&said_of(words), &look, key).2 <= room;
        trimmed(as_many(&words, fits))
    }

    /// How wide what an entry says besides the name is: its number, the
    /// number of its page and the room before that, its words, and the authors
    /// where they stand beside the name.
    fn besides(&self, look: &Arc<Look>, number: &str, authors: Option<&InEntry>) -> f64 {
        let key = key_of(look);
        let width = |words: &str| if words.is_empty() { 0.0 } else { letters::sign(words, look, key).2 };
        let all = Says::read(&look.entry, self.language);
        let widths = all.iter().map(|says| match says {
            Says::Words(words) => width(&words.replace('\t', "")),
            Says::Number if number.trim().is_empty() => 0.0,
            Says::Number => width(number),
            // A tab leaves room before it: as much as the letters are high.
            Says::Page => width(self.noughts) + look.size,
            Says::Name => {
                let beside = authors.filter(|authors| authors.at != AuthorsIn::Under);
                beside.map_or(0.0, |authors| width(&authors.between) + width(&authors.names))
            }
        });
        widths.sum()
    }

    /// The style of an entry, by how deep it stands in the tree, where it is of a level or an other part, an element
    /// without a name as deep as any other; in a document with no levels by how deep its name stands. Where something
    /// is said of the entry of the level or the other part its element is, or of the level that is like, that is laid
    /// over it, and the entry has that style and how deep it stands.
    fn entry_style(&self, stretch: &Stretch) -> (String, u32) {
        let ids = stretch.is.iter().flat_map(|is| self.design.with_like(&is.id));
        let named = ids.into_iter().find_map(|id| self.design.style_named(&format!("{CONTENTS}-{id}")));
        let depth = u32::from(if stretch.is.is_some() { stretch.depth } else { stretch.level }.max(1));
        named.map_or_else(|| (self.design.at_depth(CONTENTS, depth), 0), |named| (named.to_owned(), depth))
    }

    /// What is counted with the word for a figure, or for a table, before the count, or with what the list says that it
    /// lists: a list of figures has a table that is called one. Of a caption that has a shorter one it has that.
    fn list_of(&mut self, n: usize, style: &'static str, place: &Place, items: &mut Vec<Item>) {
        let (label, kind) = (if style == "list-of-figures" { "figure" } else { "table" }, style);
        for n in self.counts_listed(self.about(n), &format!("@{label}")) {
            let count = &self.out.counts[n];
            let number = format!("{}{}", count.before, count.number);
            let (first, name) = match self.counts.short.get(&n) {
                Some(&short) => {
                    (None, Cow::Owned(vec![Inline::Text { text: short.into(), marks: Default::default() }]))
                }
                None => {
                    let (first, name) = self.after_count(n);
                    (first, Cow::Borrowed(name))
                }
            };
            let (count, to, style) = (Some(n), To::Count(n), style.to_owned());
            self.entry(Entry { style, depth: 0, kind, number, count, first, name, authors: None, to }, place, items);
        }
    }

    /// An entry, as the example of its style says it. What comes to nothing
    /// takes the spaces and the tab after it with it, where nothing stands
    /// before it: the name of a preface stands at the side, though those of
    /// the chapters stand after their numbers.
    fn entry(&mut self, entry: Entry, place: &Place, items: &mut Vec<Item>) {
        let under = self.under(stands_deep(&entry.style, entry.depth));
        let mut ready = Ready::new(under.look.clone());
        let mut here = Here::made(place);
        // What is to stand between what was printed last and what comes.
        let mut between = String::new();
        let mut anything = false;
        for says in Says::read(&under.look.entry, self.language) {
            let begin = ready.text.len();
            match says {
                Says::Words(words) => {
                    join(&mut between, &words, begin == 0);
                    continue;
                }
                Says::Number if entry.number.trim().is_empty() => continue,
                Says::Name if entry.first.is_none() && plain(&entry.name).is_empty() && !has_formula(&entry.name) => {
                    continue;
                }
                _ => {}
            }
            self.words(&mut ready, &std::mem::take(&mut between), &under.look, &mut here);
            match says {
                Says::Number => {
                    let look = self.sign_look(&under, &entry.style);
                    match entry.count {
                        Some(n) => self.count_called(&mut ready, n, &look, &mut here),
                        None => self.words(&mut ready, &entry.number, &look, &mut here),
                    }
                    anything = true;
                }
                Says::Name => {
                    let beside = |at: AuthorsIn| entry.authors.as_ref().filter(|authors| authors.at == at);
                    if let Some(authors) = beside(AuthorsIn::Before) {
                        self.authors_in(&mut ready, &under, &authors.names, &mut here);
                        self.words(&mut ready, &authors.between, &under.look, &mut here);
                    }
                    if let Some(first) = &entry.first {
                        self.inlines(&mut ready, &under, std::slice::from_ref(first), &mut here);
                    }
                    self.name(&mut ready, &under, &entry.name, &mut here);
                    if let Some(authors) = beside(AuthorsIn::After) {
                        self.words(&mut ready, &authors.between, &under.look, &mut here);
                        self.authors_in(&mut ready, &under, &authors.names, &mut here);
                    }
                    anything = true;
                }
                Says::Page => {
                    ready.field(self.noughts, Late::PageOf(entry.to.clone()), &under.look, here.source, Came::Thing);
                    here.source += 1;
                    here.fresh = false;
                    // The number is on the line of the last word before it.
                    if begin > 0 {
                        ready.places.whole.push(last_word(&ready.text[..begin])..ready.text.len());
                    }
                }
                Says::Words(_) => {}
            }
        }
        if !anything {
            return;
        }
        self.words(&mut ready, between.trim_end(), &under.look, &mut here);
        if let Some(authors) = entry.authors.as_ref().filter(|authors| authors.at == AuthorsIn::Under) {
            ready.close_up();
            ready.made("\n", &under.look, here.source);
            here.source += 1;
            here.fresh = true;
            self.authors_in(&mut ready, &under, &authors.names, &mut here);
        }
        ready.links = vec![(0..ready.text.len(), entry.to)];
        self.one_more(entry.style, entry.kind, text_of(ready), place, items);
    }

    /// The authors in an entry, in the style that they have there, which can be clicked as a small sign can.
    fn authors_in(&mut self, ready: &mut Ready, under: &Under, names: &str, here: &mut Here) {
        let look = self.named_look(under, ENTRY_AUTHORS);
        let begin = ready.text.len();
        self.words(ready, names, &look, here);
        ready.sign(begin..ready.text.len(), ENTRY_AUTHORS, &look);
    }

    /// The name of something as it is printed again: with its marks, its
    /// formulas and what its citations say, and without its notes.
    pub(super) fn name(&mut self, ready: &mut Ready, under: &Under, name: &[Inline], here: &mut Here) {
        // What points to nothing was told of where the name stands.
        let astray = self.astray;
        let of_name = std::mem::replace(&mut here.of_name, true);
        self.inlines(ready, under, name, here);
        here.of_name = of_name;
        self.astray = astray;
        ready.close_up();
    }

    // ---- what is told of the document

    fn title_page(&mut self, of: &Details<'a>, titled: bool, place: &Place, items: &mut Vec<Item>) {
        if titled {
            self.titled("title-page-title", of.title, place, items);
        }
        let language = self.language;
        let authors = of.in_role(Role::Author);
        let names: Vec<String> = authors.iter().map(|c| c.name.trim().to_owned()).collect();
        let mut line = |what: &str, words: &str| self.line(&format!("{TITLE_PAGE}-{what}"), words, place, items);
        line("subtitle", of.subtitle.unwrap_or_default());
        line("authors", &joined(&names, language));
        affiliation_lines(&authors).iter().for_each(|words| line("affiliation", words));
        role_lines(of.contributors, language).iter().for_each(|words| line("roles", words));
        line("date", of.date.unwrap_or_default());
    }

    /// The title, in a style of its own.
    fn titled(&mut self, style: &str, title: &'a [Inline], place: &Place, items: &mut Vec<Item>) {
        if plain(title).is_empty() && !has_formula(title) {
            return;
        }
        let after = self.after(style, items.last().or_else(|| self.before()));
        let under = self.under(Stands::after(style, &after));
        let mut ready = Ready::new(under.look.clone());
        self.name(&mut ready, &under, title, &mut Here::made(place));
        self.one_more(style.to_owned(), style, text_of(ready), place, items);
    }

    /// Words that stand by themselves, after the sign their style has, as `Written by`; nothing where there are none.
    fn line(&mut self, style: &str, words: &str, place: &Place, items: &mut Vec<Item>) {
        self.line_of(style, style, words, place, items);
    }

    /// The authors of an element, by its number in the row, where its part or
    /// division puts them of its name, in the style it says: as one line, after
    /// the sign of that style. None where a title block about the element stands
    /// under it, which prints them; nor of an element that the program makes.
    pub(super) fn authors(&mut self, n: usize, at: AuthorsAt, place: &Place, items: &mut Vec<Item>) {
        let stretch = &self.row[n];
        let said = stretch.said(self.design);
        if said.authors != Some(at) || stretch.makes || self.titled_under(n) {
            return;
        }
        let style = said.byline.unwrap_or_else(|| BYLINE.to_owned());
        self.line_of(&style, AUTHORS, &self.own_authors(n), place, items);
    }

    /// The authors that an element, by its number in the row, says of its own, as they are printed; nothing where it says none.
    fn own_authors(&self, n: usize) -> String {
        let names = self.row[n].authors.iter().map(|name| name.trim()).filter(|name| !name.is_empty());
        joined(&names.map(str::to_owned).collect::<Vec<_>>(), self.language)
    }

    /// Whether a title block about an element, by its number in the row, stands right under it.
    fn titled_under(&self, n: usize) -> bool {
        let block = |m: usize| {
            let stretch = &self.row[m];
            GeneratedPart::of_kind(stretch.as_.unwrap_or_default()) == Some(GeneratedPart::TitlePage)
                && stretch.made.is_some_and(|made| made.about.is_some())
        };
        (n + 1..self.row.len()).filter(|&m| self.settled[m].over == Some(n)).any(block)
    }

    fn line_of(&mut self, style: &str, kind: &str, words: &str, place: &Place, items: &mut Vec<Item>) {
        if words.trim().is_empty() {
            return;
        }
        // A line of a title block under a chapter's name can look otherwise than those of the document's own title page.
        let after = self.after(style, items.last().or_else(|| self.before()));
        let mut under = self.under(Stands::after(style, &after));
        // What stands over a name begins where that would, and the name after it.
        let begins = std::mem::take(&mut self.begins);
        if begins != Begins::Text {
            under = self.laid(&under, &[&name_begins(begins)]);
        }
        let mut ready = Ready::new(under.look.clone());
        let sign = self.worded(&mut ready, &under, style, &Sign::words(&under.look.sign, self.language));
        self.words(&mut ready, words.trim(), &under.look, &mut Here::made(place));
        self.one_more(style.to_owned(), kind, Text { sign, ..text_of(ready) }, place, items);
    }

    fn keywords(&mut self, keywords: &[String], place: &Place, items: &mut Vec<Item>) {
        let words: Vec<&str> = keywords.iter().map(|word| word.trim()).filter(|word| !word.is_empty()).collect();
        if words.is_empty() {
            return;
        }
        let style = "keywords";
        let under = self.under(Stands::of(style));
        let mut ready = Ready::new(under.look.clone());
        let sign = self.worded(&mut ready, &under, style, &Sign::words(&under.look.sign, self.language));
        let words = words.join(&term(self.language, "document-names-between"));
        self.words(&mut ready, &words, &under.look, &mut Here::made(place));
        self.one_more(style.to_owned(), style, Text { sign, ..text_of(ready) }, place, items);
    }

    /// Puts a sign that has no number to count before what is made, or gives it back where it stands apart.
    fn worded(&mut self, ready: &mut Ready, under: &Under, style: &str, sign: &str) -> Option<Arc<Ready>> {
        let sign = Written { whole: sign.trim().to_owned(), ..Written::default() };
        if sign.whole.is_empty() { None } else { self.signed(ready, (under, None), style, &sign, true) }
    }

    // ---- a bibliography

    /// The works cited in what it is about, as the reference style has them.
    /// What that puts in the margin before a work, a number or a label, is
    /// its sign: where the design has those apart, all the works begin as far
    /// in as the widest of them needs.
    fn bibliography(&mut self, n: usize, place: &Place, items: &mut Vec<Item>) {
        let works: Vec<(Arc<str>, Vec<Value>)> =
            self.asked.works(n).iter().map(|work| (work.key.clone(), work.words.clone())).collect();
        let parted: Vec<(String, &[Value])> = works.iter().map(|work| parted(&work.1)).collect();
        let mut under = self.under(Stands::of(REFERENCE));
        if under.look.sign_apart {
            let look = self.sign_look(&under, REFERENCE);
            let key = key_of(&look);
            let width = |sign: &String| if sign.is_empty() { 0.0 } else { letters::sign(sign, &look, key).2 };
            let widest = parted.iter().map(|of| width(&of.0)).fold(0.0, f64::max);
            if widest > 0.0 {
                let further = json!({"by": widest + under.look.sign_room});
                let said = [("indentStart", further), ("indentFirst", 0.into()), ("indentHanging", 0.into())];
                under = self.laid(&under, &[&Said::from_iter(said.map(|(name, value)| (name.to_owned(), value)))]);
            }
        }
        for ((key, _), (sign, words)) in works.iter().zip(&parted) {
            let Some(text) = self.work(&under, sign, words, place) else { continue };
            self.out.works.insert((n, key.clone()), self.out.items.len() + items.len());
            self.one_more(REFERENCE.into(), REFERENCE, text, place, items);
        }
    }

    fn work(&mut self, under: &Rc<Under>, sign: &str, words: &[Value], place: &Place) -> Option<Text> {
        let mut ready = Ready::new(under.look.clone());
        let apart = self.worded(&mut ready, under, REFERENCE, sign);
        let mut here = Here::made(place);
        let mut ended = false;
        for node in words {
            let class = class(node);
            // What has a line of its own begins one, and so does what comes after it.
            if !here.fresh && (ended || matches!(class, "csl-block" | "csl-indent")) {
                ready.close_up();
                ready.made("\n", &under.look, here.source);
                here.source += 1;
                here.fresh = true;
            }
            if class == "csl-indent" {
                ready.room(under.look.indent_step, &under.look, here.source);
            }
            self.printed(&mut ready, under, std::slice::from_ref(node), &Default::default(), &mut here);
            if class == "csl-left-margin" {
                self.words(&mut ready, " ", &under.look, &mut here);
            }
            ended = matches!(class, "csl-block" | "csl-indent");
        }
        ready.close_up();
        (!ready.text.trim().is_empty() || apart.is_some()).then(|| Text { sign: apart, ..text_of(ready) })
    }
}

pub(super) fn text_of(ready: Ready) -> Text {
    Text::of(ready.done())
}

/// Puts words after others that a field which came to nothing stood between:
/// of the spaces about it those that go further stand, a tab before a space.
fn join(before: &mut String, after: &str, first: bool) {
    let spaces = |words: &str| words.chars().take_while(|c| c.is_whitespace()).map(char::len_utf8).sum::<usize>();
    let begins = before.trim_end().len();
    let is_tab = |words: &str| words.contains('\t');
    if (first && before.is_empty()) || (begins < before.len() && !is_tab(&after[..spaces(after)])) {
        before.push_str(after.trim_start());
        return;
    }
    if !is_tab(&before[begins..]) {
        before.truncate(begins);
    }
    before.push_str(after);
}

fn has_formula(list: &[Inline]) -> bool {
    list.iter().any(|inline| matches!(inline, Inline::Math { .. }))
}

/// The first paragraph with words in a text, with the kind it is of: none that
/// stands at the head of a part, as an epigraph and the words under it, and no note to oneself.
fn first_paragraph<'b>(blocks: &'b [Block], own: &[OwnKind]) -> Option<(&'b str, &'b [Inline])> {
    blocks.iter().find_map(|block| match block {
        Block::Paragraph { name, .. } if is_draft(name, own) => None,
        Block::Paragraph { name, content, .. } => {
            let heads = matches!(facts(name, own).base, "epigraph" | "attribution");
            let said = content.iter().any(|inline| is_said(inline) && !matches!(inline, Inline::Break));
            (!heads && said && !plain(content).is_empty()).then_some((name.as_str(), content.as_slice()))
        }
        Block::Parallel { left, .. } => first_paragraph(left, own),
        Block::Row { items } => first_paragraph(items, own),
        _ => None,
    })
}

/// What of a text its first words are made of: its words, its formulas and where its lines end.
fn is_said(inline: &Inline) -> bool {
    matches!(inline, Inline::Text { .. } | Inline::Math { .. } | Inline::Break)
}

/// Words in plain letters as they are measured, a formula by what is written of it.
fn said_of(words: &[Inline]) -> String {
    let mut out = String::new();
    for inline in words {
        match inline {
            Inline::Text { text, .. } => out.push_str(text),
            Inline::Math { tex, .. } => out.push_str(tex),
            _ => out.push(' '),
        }
    }
    out
}

/// The most whole words from the first that `fits` lets stand together, and
/// the first word at least. A formula is one word.
fn as_many(words: &[Inline], fits: impl Fn(&[Inline]) -> bool) -> Vec<Inline> {
    // Where each word ends: the inline, and how far into its text.
    let mut ends: Vec<(usize, usize)> = Vec::new();
    for (i, inline) in words.iter().enumerate() {
        match inline {
            Inline::Text { text, .. } => {
                let found = text.split_word_bound_indices().filter(|(_, word)| !word.trim().is_empty());
                ends.extend(found.map(|(at, word)| (i, at + word.len())));
            }
            _ => ends.push((i, 0)),
        }
    }
    let cut = |&(i, at): &(usize, usize)| -> Vec<Inline> {
        let mut out = words[..i].to_vec();
        match &words[i] {
            Inline::Text { text, marks } => {
                out.push(Inline::Text { text: text[..at].to_owned(), marks: marks.clone() })
            }
            other => out.push(other.clone()),
        }
        out
    };
    // So many have room, and more have not: found by halves, as no line has room for many words.
    let (mut fit, mut over) = (0, ends.len().min(60) + 1);
    while over - fit > 1 {
        let half = (fit + over) / 2;
        if fits(&cut(&ends[half - 1])) {
            fit = half;
        } else {
            over = half;
        }
    }
    ends.get(fit.max(1) - 1).map(cut).unwrap_or_default()
}

/// Words without the spaces at their two ends.
fn trimmed(mut words: Vec<Inline>) -> Vec<Inline> {
    while let Some(Inline::Text { text, .. }) = words.first_mut() {
        *text = text.trim_start().to_owned();
        if !text.is_empty() {
            break;
        }
        words.remove(0);
    }
    while let Some(Inline::Text { text, .. }) = words.last_mut() {
        *text = text.trim_end().to_owned();
        if !text.is_empty() {
            break;
        }
        words.pop();
    }
    words
}

/// Puts entries in the order of the alphabet of a language, by what they say
/// of their elements: signs and spaces count for nothing there, and two that
/// say the same stand in the order of the document.
fn in_alphabet<T>(entries: &mut [(T, Entry)], language: Option<&str>) {
    use icu_collator::Collator;
    use icu_collator::options::{AlternateHandling, CollatorOptions};
    use icu_locale_core::Locale;
    let locale = language.and_then(|tag| Locale::try_from_str(tag).ok()).unwrap_or(Locale::UNKNOWN);
    let mut options = CollatorOptions::default();
    options.alternate_handling = Some(AlternateHandling::Shifted);
    let said = |entry: &Entry| if plain(&entry.name).is_empty() { entry.number.clone() } else { plain(&entry.name) };
    match Collator::try_new((&locale).into(), options) {
        Ok(collator) => entries.sort_by(|a, b| collator.compare(&said(&a.1), &said(&b.1))),
        Err(_) => entries.sort_by_key(|a| said(&a.1).to_lowercase()),
    }
}

/// Words put in the order of the alphabet of a language, as the entries that say them are.
#[cfg(test)]
pub(crate) fn alphabetical(language: &str, all: &[&str]) -> Vec<String> {
    let entry = |words: &&str| Entry {
        style: String::new(),
        depth: 0,
        kind: CONTENTS,
        number: String::new(),
        count: None,
        first: None,
        name: Cow::Owned(vec![Inline::Text { text: (*words).into(), marks: Default::default() }]),
        authors: None,
        to: To::Element(0),
    };
    let mut entries: Vec<((), Entry)> = all.iter().map(|words| ((), entry(words))).collect();
    in_alphabet(&mut entries, Some(language));
    entries.iter().map(|(_, entry)| plain(&entry.name)).collect()
}

/// A paragraph of a style so deep: nought where its depth is nothing to it.
fn stands_deep(style: &str, depth: u32) -> Stands<'_> {
    let mut stands = Stands::of(style);
    stands.depth = depth;
    stands
}

/// Where the last word of a text begins.
fn last_word(text: &str) -> usize {
    let is_word = |word: &str| word.chars().any(|c| c.is_alphanumeric() || c == THING);
    text.split_word_bound_indices().rfind(|(_, word)| is_word(word)).map_or(0, |(at, _)| at)
}

/// How some of a work is to stand, as the reference style says it.
fn class(node: &Value) -> &str {
    if node["t"] == "Span" { node["c"][0][1][0].as_str().unwrap_or_default() } else { "" }
}

/// What the style puts in the margin before a work, in plain words, and the rest.
fn parted(words: &[Value]) -> (String, &[Value]) {
    fn said(node: &Value, out: &mut String) {
        match node {
            Value::Array(list) => list.iter().for_each(|node| said(node, out)),
            Value::Object(_) => match node["t"].as_str().unwrap_or_default() {
                "Str" => out.push_str(node["c"].as_str().unwrap_or_default()),
                "Space" | "SoftBreak" => out.push(' '),
                _ => said(&node["c"], out),
            },
            _ => {}
        }
    }
    match words.split_first() {
        Some((first, rest)) if class(first) == "csl-left-margin" => {
            let mut sign = String::new();
            said(&first["c"][1], &mut sign);
            (sign.trim().to_owned(), rest)
        }
        _ => (String::new(), words),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn what_an_entry_says_is_read_from_an_example() {
        let read = |example: &str| Says::read(example, Some("nb"));
        let words = |words: &str| Says::Words(words.into());
        assert_eq!(read("{number} {name}\t{page}"), [Says::Number, words(" "), Says::Name, words("\t"), Says::Page]);
        assert_eq!(read("@figure {number}: {nom}"), [words("Figur "), Says::Number, words(": {nom}")]);
        assert!(read("").is_empty());
    }

    #[test]
    fn what_comes_to_nothing_takes_the_spaces_about_it_with_it() {
        let joined = |before: &str, after: &str, first: bool| {
            let mut out = before.to_owned();
            join(&mut out, after, first);
            out
        };
        // Nothing stands before it, so that what comes begins at the side.
        assert_eq!((joined("", " ", true).as_str(), joined("", "\t", true).as_str()), ("", ""));
        // A name that is not there, between its number and the page.
        assert_eq!((joined(" ", "\t", false).as_str(), joined("\t", "\t", false).as_str()), ("\t", "\t\t"));
        assert_eq!((joined("\t", " ", false).as_str(), joined(" ", " ", false).as_str()), ("\t", " "));
        assert_eq!((joined(" (", ") ", false).as_str(), joined("", ", ", false).as_str()), (" () ", ", "));
    }

    #[test]
    fn the_last_word_of_a_name_is_that_which_the_number_keeps_to() {
        let last = |text: &str| text[last_word(text)..].to_owned();
        assert_eq!(
            (last("Of the tides?"), last("Moon"), last("On \u{fffc}")),
            ("tides?".into(), "Moon".into(), "\u{fffc}".into())
        );
        assert_eq!(last_word("…"), 0);
    }
}
