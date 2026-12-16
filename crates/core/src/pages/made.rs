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
//! under none (record 0182).
//!
//! What an entry of a contents or of a list says is an example that its style
//! has, `{number} {name}\t{page}` where nothing else is said. The number of
//! the page is known when the pages are made, and has its place until then
//! ([`Field`](super::ready::Field)).

use std::ops::Range;
use std::rc::Rc;
use std::sync::Arc;

use serde_json::{Value, json};
use unicode_segmentation::UnicodeSegmentation;

use super::carried::AsDeep;
use super::counting::{Sign, Written};
use super::design::{AuthorsAt, BYLINE, Contents, DownTo};
use super::letters;
use super::order::Stretch;
use super::reading::{Here, Item, Place, Reader, Stands, Step, Text, Under, What};
use super::ready::{Came, Ready, THING, To};
use super::settings::{Said, key_of};
use crate::document::{Block, Contributor, Document, Inline, Role, plain, term, walk};
use crate::export::{affiliation_lines, joined, role_lines};
use crate::templates::GeneratedPart;

/// What the line of an element's authors is one of.
pub(super) const AUTHORS: &str = "authors";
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
    /// What it is one of: two after one another have their own room between them.
    kind: &'static str,
    number: &'a str,
    name: &'a [Inline],
    to: To,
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
        match GeneratedPart::of_kind(stretch.part.unwrap_or_default()) {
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
    /// is numbered, and its name where it is printed. None of what lists
    /// something else, the contents itself among it; but a bibliography is in one.
    fn listed(&self, m: usize) -> Option<(&str, &'a [Inline])> {
        let stretch = &self.row[m];
        let lists = matches!(
            GeneratedPart::of_kind(stretch.part.unwrap_or_default()),
            Some(GeneratedPart::Contents | GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables)
        );
        let number = self.headings[m].as_ref().map_or("", |written| written.called.as_str());
        (!lists).then(|| (number, stretch.heading.unwrap_or_default()))
    }

    /// The same in plain words, as the bookmarks of a PDF have it. One with no
    /// name that is printed is called by the division it is, as the window calls
    /// it, with its number: `Chapter 3`. Of one that is none and has no number
    /// either there is nothing to say, as in a contents.
    pub(super) fn listed_plain(&self, m: usize) -> Option<String> {
        let (number, name) = self.listed(m)?;
        let mut said = String::new();
        for inline in name {
            match inline {
                Inline::Text { text, .. } => said.push_str(text),
                Inline::Math { tex } => said.push_str(tex),
                Inline::Break => said.push(' '),
                _ => {}
            }
        }
        let word = self.row[m].division.as_ref().map(|division| &*division.word).filter(|word| {
            // The number may have the word in it, as the design writes it.
            said.trim().is_empty() && !number.to_lowercase().contains(&word.to_lowercase())
        });
        let all = [word.unwrap_or_default(), number, &said];
        let said = all.iter().flat_map(|of| of.split_whitespace()).collect::<Vec<_>>().join(" ");
        Some(said).filter(|said| !said.is_empty())
    }

    /// The elements under the one that it stands under, as deep as the design
    /// says, those with a name that is printed and those with a number.
    fn contents(&mut self, n: usize, place: &Place, items: &mut Vec<Item>) {
        let said = self.design.contents.upto.clone();
        // A division that the document does not have says nothing of how deep it is.
        let upto = match &said {
            DownTo::Division(name) if self.whole.division(name).is_none() => Contents::default().upto,
            _ => said,
        };
        let mut deep = AsDeep::of(&upto, self.whole);
        let over = self.settled[n].over;
        let about = self.about(n);
        // The notes at the end of all of it stand where they come, under the name over them.
        let title = Sign::words(&self.whole.notes.title, self.language).trim().to_owned();
        let named = !title.is_empty();
        let title = [Inline::Text { text: title, marks: Default::default() }];
        let ends = self.ends.clone();
        let mut ends = ends.iter().filter(|(end, _)| named && over.is_none() && end.of.is_none());
        let mut ends = ends.by_ref().filter_map(|(end, made)| Some((end.at, (*made)?))).peekable();
        let mut end_here = |reader: &mut Self, at: usize, items: &mut Vec<Item>| {
            while let Some((_, made)) = ends.next_if(|(end, _)| *end <= at) {
                let style = reader
                    .design
                    .style_named("contents-notes")
                    .map_or_else(|| reader.design.at_depth(CONTENTS, 1), str::to_owned);
                let entry = Entry { style, kind: CONTENTS, number: "", name: &title, to: To::Element(made) };
                reader.entry(entry, place, items);
            }
        };
        let row = self.row;
        for (m, stretch) in row.iter().enumerate().take(about.end) {
            end_here(self, m, items);
            let deep = deep.at(stretch, self.settled[m].over);
            let Some((number, name)) = self.listed(m) else { continue };
            if !deep || !about.contains(&m) || Some(m) == over {
                continue;
            }
            let number = number.to_owned();
            let style = self.entry_style(stretch);
            let entry = Entry { style, kind: CONTENTS, number: &number, name, to: To::Element(m) };
            self.entry(entry, place, items);
        }
        end_here(self, usize::MAX, items);
    }

    /// The style of an entry: by what its element is as a part or a division,
    /// the nearest said, or else by how deep its name stands.
    fn entry_style(&self, stretch: &Stretch) -> String {
        let named = stretch.names().find_map(|name| self.design.style_named(&format!("{CONTENTS}-{name}")));
        let deep = || self.design.at_depth(CONTENTS, u32::from(stretch.level.max(1)));
        named.map_or_else(deep, str::to_owned)
    }

    /// What has the label `figure`, or `table`, whatever it is: a list of figures has a table that is called one.
    fn list_of(&mut self, n: usize, style: &'static str, place: &Place, items: &mut Vec<Item>) {
        let label = if style == "list-of-figures" { "figure" } else { "table" };
        for m in self.about(n) {
            let mut found: Vec<(&'a Block, &'a str, &'a [Inline])> = Vec::new();
            walk(
                self.row[m].blocks,
                &mut |block| {
                    let labelled = self.numbers.get(&std::ptr::from_ref(block)).is_some_and(|w| w.label == label);
                    match block {
                        Block::Figure { id, caption, .. } if labelled => found.push((block, id, caption)),
                        Block::Table(table) if labelled => found.push((block, &table.id, &table.caption)),
                        _ => {}
                    }
                },
                &mut |_| {},
            );
            for (block, id, name) in found {
                let number = self.numbers.get(&std::ptr::from_ref(block)).map(|written| written.called.clone());
                // One that nothing can point to is found by the element it stands in.
                let to = if id.is_empty() { To::Element(m) } else { To::Thing(id.into()) };
                let number = number.unwrap_or_default();
                self.entry(Entry { style: style.into(), kind: style, number: &number, name, to }, place, items);
            }
        }
    }

    /// An entry, as the example of its style says it. What comes to nothing
    /// takes the spaces and the tab after it with it, where nothing stands
    /// before it: the name of a preface stands at the side, though those of
    /// the chapters stand after their numbers.
    fn entry(&mut self, entry: Entry, place: &Place, items: &mut Vec<Item>) {
        let under = self.under(Stands::of(&entry.style));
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
                Says::Name if plain(entry.name).is_empty() && !has_formula(entry.name) => continue,
                _ => {}
            }
            self.words(&mut ready, &std::mem::take(&mut between), &under.look, &mut here);
            match says {
                Says::Number => {
                    let look = self.sign_look(&under, &entry.style);
                    self.words(&mut ready, entry.number, &look, &mut here);
                    anything = true;
                }
                Says::Name => {
                    self.name(&mut ready, &under, entry.name, &mut here);
                    anything = true;
                }
                Says::Page => {
                    ready.field(self.noughts, entry.to.clone(), &under.look, here.source, Came::Thing);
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
        ready.links = vec![(0..ready.text.len(), entry.to)];
        self.one_more(entry.style, entry.kind, text_of(ready), place, items);
    }

    /// The name of something as it is printed again: with its marks, its
    /// formulas and what its citations say, and without its notes.
    pub(super) fn name(&mut self, ready: &mut Ready, under: &Under, name: &[Inline], here: &mut Here) {
        // What points to nothing was told of where the name stands.
        let astray = self.astray;
        self.inlines(ready, under, name, here);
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
        let names = |role: Role| of.in_role(role).iter().map(|c| c.name.trim().to_owned()).collect::<Vec<_>>();
        let mut line = |what: &str, words: &str| self.line(&format!("{TITLE_PAGE}-{what}"), words, place, items);
        line("subtitle", of.subtitle.unwrap_or_default());
        line("authors", &joined(&names(Role::Author), language));
        affiliation_lines(&authors).iter().for_each(|words| line("affiliation", words));
        role_lines(&names(Role::Editor), &names(Role::Translator), language)
            .iter()
            .for_each(|words| line("roles", words));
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
        let said = self.design.part(stretch.names());
        if said.authors != Some(at) || stretch.makes || self.titled_under(n) {
            return;
        }
        let names: Vec<String> =
            stretch.authors.iter().map(|name| name.trim()).filter(|name| !name.is_empty()).map(str::to_owned).collect();
        let style = said.byline.unwrap_or_else(|| BYLINE.to_owned());
        self.line_of(&style, AUTHORS, &joined(&names, self.language), place, items);
    }

    /// Whether a title block about an element, by its number in the row, stands right under it.
    fn titled_under(&self, n: usize) -> bool {
        let block = |m: usize| {
            let stretch = &self.row[m];
            GeneratedPart::of_kind(stretch.part.unwrap_or_default()) == Some(GeneratedPart::TitlePage)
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
        let under = self.under(Stands::after(style, &after));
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
        if sign.whole.is_empty() { None } else { self.signed(ready, under, style, &sign, true) }
    }

    // ---- a bibliography

    /// The works cited in what it is about, as the reference style has them.
    /// What that puts in the margin before a work, a number or a label, is
    /// its sign: where the design has those apart, all the works begin as far
    /// in as the widest of them needs.
    fn bibliography(&mut self, n: usize, place: &Place, items: &mut Vec<Item>) {
        let works: Vec<(Arc<str>, Vec<Value>)> =
            self.asked.works(n).map(|work| (work.key.clone(), work.words.clone())).collect();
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
    Text { ready: Arc::new(ready.done()), sign: None, beside: Vec::new() }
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
