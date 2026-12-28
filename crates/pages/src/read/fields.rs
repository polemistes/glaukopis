//! Names and numbers in a text that follow when what they say is another: the
//! title, the number of the page, the name of the chapter, how many figures
//! there have been.
//!
//! What is known as the document is read is put in at once, as what a citation
//! says is: what is told of the document, the names and the numbers of what
//! the text stands in, and the counts. What only the pages can say has a place
//! in the line until they are made ([`Late`]), with something in its stead that
//! is about as wide.
//!
//! An element is known by the id of its level or of the other part that it is,
//! or by how deep its name stands. In a text it is the one that this stands in;
//! in what stands in none, as a header, it is the one that begins on the
//! page, or else goes on there.
//!
//! A count says how many there have been by now with the same standing before
//! it in its paragraph, as that is printed: *Figure 3*, *Plate 3* and *(3)* are
//! each counted by themselves, and *Figure 3.1* begins anew after *Figure 2.4*.
//! So a label is what the writer writes, and no list of labels is kept. Where a
//! box says that its text is counted by itself, it is; all else is counted
//! together, in the order of the text, and several texts with each other in
//! the order of the pages: where more than one of them has the same before a
//! count, that is known only when the pages are made.

use std::borrow::Cow;
use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use super::counting::Sign;
use super::design::Design;
use super::order::{Is, Stretch};
use super::reading::{About, Here, OwnDetails, Place, Reader, Step, Target, Under, stands_at};
use super::ready::{Came, Ready, To};
use super::settings::Look;
use glaukopis_document::kinds::is_draft;
use glaukopis_document::{Block, Inline, Says, plain};

/// So deep names are known.
pub(crate) const DEEP: usize = 6;

/// What only the pages can say, and has its place in a line until they are made.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Late {
    /// The number of the page that something stands on.
    PageOf(To),
    /// The number of the page that this stands on itself, and how many pages there are.
    Page,
    Pages,
    /// The number of the page that the next box of the text it stands in is on, and that of the one before it.
    Next,
    Previous,
    /// The numbers of the first and the last page that the notes at the end which stand on this one are called on.
    Notes,
    /// The name and the number of an element that the page is of.
    Name(Whose),
    Number(Whose),
    /// What an element can say of itself as the document does ([`OwnDetails`]), of the one that the page is of.
    Told(Says),
    /// One of [`Read::counts`](super::reading::Read::counts), by its number there.
    Count(usize),
    /// The number of a note that is counted from 1 on every page, where it is called, and the whole sign before its own
    /// text; by its number in [`Read::notes`](super::reading::Read::notes).
    Call(usize),
    Sign(usize),
    /// The number of a numbering at a place in the text, as it is printed there, and what a cross-reference to a letter says
    /// by one: of what is counted when the pages are made ([`Numbered::on_pages`]).
    ///
    /// [`Numbered::on_pages`]: glaukopis_document::numberings::Numbered::on_pages
    Numbered(Arc<NumberOf>),
    Refers(Arc<NumberOf>),
}

/// Which number of a numbering is meant.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NumberOf {
    /// The paragraph, and the letter there: by which the number is told, or of what words point to.
    pub place: Place,
    pub at: u32,
    /// The numbering, by its number among those of the document.
    pub n: usize,
}

impl Late {
    /// It says what a field of the writer's would: not the number of a note, which goes with the words that call it, and not
    /// that of a numbering, which goes with those it is of.
    pub fn is_field(&self) -> bool {
        !matches!(self, Late::Call(_) | Late::Sign(_) | Late::Numbered(_))
    }
}

/// Which of the elements that something stands under is meant.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Whose {
    /// The one whose pages these are.
    Pages,
    /// The one whose name is so deep.
    Deep(usize),
    /// The one that is of a level or an other part, by its number among the levels and then the other parts.
    Division(usize),
}

impl Whose {
    /// Read from what a field says: nothing where the design has no such level or part.
    pub fn read(design: &Design, of: Option<&str>) -> Option<Whose> {
        let Some(name) = of.map(str::trim).filter(|of| !of.is_empty()) else { return Some(Whose::Pages) };
        match name.parse() {
            Ok(n) => (1..=DEEP).contains(&n).then_some(Whose::Deep(n)),
            Err(_) => slot_of(design, name).map(Whose::Division),
        }
    }
}

/// Where a level or an other part is among those a page says, by its id: the levels first, then the other parts.
fn slot_of(design: &Design, id: &str) -> Option<usize> {
    let other = || design.others.iter().position(|other| other == id).map(|n| design.levels.len() + n);
    design.levels.iter().position(|level| level == id).or_else(other)
}

/// Those that an element fills of what a page says: of what it is, and of the level that is like.
pub(crate) fn slots(design: &Design, is: &Is) -> impl Iterator<Item = usize> {
    is.level.or_else(|| slot_of(design, &is.id)).into_iter().chain(is.like)
}

impl About {
    /// What a field says that tells of the document; nothing of any other.
    pub fn says(&self, says: Says) -> Option<&str> {
        Some(match says {
            Says::Title => &self.title,
            Says::Subtitle => &self.subtitle,
            Says::Author => &self.authors,
            Says::Date => &self.date,
            Says::Place => &self.place,
            Says::Affiliation => &self.affiliation,
            Says::Email => &self.email,
            Says::Publisher => &self.publisher,
            Says::Edition => &self.edition,
            Says::Isbn => &self.isbn,
            Says::Doi => &self.doi,
            Says::Page | Says::Pages | Says::Name | Says::Number | Says::Count => return None,
            Says::Next | Says::Previous | Says::Notes => return None,
        })
    }
}

impl OwnDetails {
    pub(super) fn of(stretch: &Stretch) -> OwnDetails {
        let names: Vec<&str> = stretch.authors.iter().map(|name| name.trim()).filter(|name| !name.is_empty()).collect();
        let said = |words: Option<&str>| words.unwrap_or_default().trim().to_owned();
        OwnDetails {
            authors: names.join(", "),
            affiliation: said(stretch.affiliation),
            subtitle: said(stretch.subtitle),
        }
    }

    /// What a field says that tells of the element, where it says that itself. Where an author is, is said with who it
    /// is: of an element that has its own authors it is never where those of another are.
    pub fn says(&self, says: Says) -> Option<&str> {
        let (is_said, said) = match says {
            Says::Author => (!self.authors.is_empty(), &self.authors),
            Says::Affiliation => (!self.authors.is_empty(), &self.affiliation),
            Says::Subtitle => (!self.subtitle.is_empty(), &self.subtitle),
            _ => return None,
        };
        is_said.then_some(said.as_str())
    }
}

/// A count in a text, as it is read.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Count {
    /// The text that it stands in, and where in that.
    pub place: Place,
    pub at: u32,
    /// By which words in the text point to it.
    pub id: String,
    /// What stands before it in its paragraph, with one space where several or other ones were written.
    pub before: String,
    /// As much of that as stands before the first number that a field says, which may be a letter, as that of an appendix.
    pub words: String,
    /// How it is written, by an example.
    pub written: String,
    /// What it comes to in the order that the texts are written in, which is what it is where that is known.
    pub number: String,
    /// Those that are counted together, by their number among all such.
    pub with: usize,
    /// More than one text has some of those, so that their order is that of the pages.
    pub late: bool,
    /// The text that it is counted in: the element that a box shows; none for the running text.
    pub text: Option<usize>,
    /// The element that it stands in, by its number in the row.
    pub element: usize,
}

impl Count {
    /// What it counts, as the writer calls that: what stands before the first number there, or before the stop where the
    /// number of a chapter would be.
    pub fn label(&self) -> &str {
        let first = self.words.find(|c: char| c.is_numeric()).unwrap_or(self.words.len());
        without_stop(&self.words[..first])
    }

    /// How a number is written by it.
    pub fn write(&self, n: u32) -> String {
        Sign::read(&self.written, None).write(&[n]).whole
    }

    /// What closes the brackets that stand open before it, which is said with it elsewhere.
    pub fn closes(&self) -> String {
        let mut open = Vec::new();
        for c in self.before.chars() {
            match c {
                '(' => open.push(')'),
                '[' => open.push(']'),
                _ if open.last() == Some(&c) => _ = open.pop(),
                _ => {}
            }
        }
        open.into_iter().rev().collect()
    }
}

/// The counts of a document as they are found, and what comes after each in its paragraph.
#[derive(Default)]
pub(super) struct Counts<'a> {
    /// By where its field stands in memory.
    pub of: HashMap<*const Inline, usize>,
    pub after: Vec<&'a [Inline]>,
    /// What a list has for the captions that say one, by their counts.
    pub short: HashMap<usize, &'a str>,
    /// Those that are counted together: by the text, where that is counted by itself, and by what stands before them.
    with: HashMap<(Option<usize>, String), usize>,
    /// How many each of them has, and which texts have some of them.
    many: Vec<u32>,
    texts: Vec<HashSet<Option<usize>>>,
}

impl<'a> Reader<'a> {
    /// What a field says where it is known as the document is read, or else that it is not and what is put in its
    /// stead until then. Nothing where it asks for what the document has not.
    fn said(&mut self, n: usize, says: Says, of: Option<&str>) -> Option<Result<String, (Late, String)>> {
        if let Some(told) = self.out.about.says(says) {
            return Some(self.told_by_element(n, says).unwrap_or_else(|| Ok(told.to_owned())));
        }
        // What is the same on every page that has it, as a header, tells of the page, wherever its words are kept in the tree.
        let of_page = self.boxed_so(n).is_some_and(|how| how.same);
        if let Some(m) = of.filter(|_| !of_page).and_then(|id| self.in_own_text(n, id)) {
            return Some(Ok(self.told_of(m, says == Says::Name)));
        }
        let whose = match says {
            Says::Page => return Some(Err((Late::Page, self.noughts.to_owned()))),
            Says::Pages => return Some(Err((Late::Pages, self.noughts.to_owned()))),
            Says::Next => return Some(Err((Late::Next, self.noughts.to_owned()))),
            Says::Previous => return Some(Err((Late::Previous, self.noughts.to_owned()))),
            Says::Notes => return Some(Err((Late::Notes, format!("{0}–{0}", self.noughts)))),
            Says::Name | Says::Number => Whose::read(self.whole, of)?,
            _ => return None,
        };
        let is_name = says == Says::Name;
        if let Some(m) = self.stands_in(n, whose).filter(|_| !of_page) {
            return Some(Ok(self.told_of(m, is_name)));
        }
        // As wide as the widest that it may come to be, on one line, as a number is.
        let all: Vec<usize> = (0..self.row.len()).filter(|&m| self.is_whose(&self.row[m], whose)).collect();
        let said = all.into_iter().map(|m| self.told_of(m, is_name));
        let longest = said.max_by_key(|said| said.chars().count()).filter(|said| !said.is_empty())?;
        let late = if is_name { Late::Name(whose) } else { Late::Number(whose) };
        Some(Err((late, longest.replace(' ', "\u{a0}"))))
    }

    /// What a field says of an element that says it of itself ([`OwnDetails`]): the nearest that the field stands in which does.
    /// What is the same on every page that has it, as a header, tells of the page, wherever its words are kept in the
    /// tree, as the name of a chapter does there; and so does a text that only boxes show. Nothing where it is of the
    /// document, as where no element says any.
    fn told_by_element(&self, n: usize, says: Says) -> Option<Result<String, (Late, String)>> {
        let row = self.row;
        let of_page = self.boxed_so(n).is_some_and(|how| how.same);
        let mut over = std::iter::successors(row.get(n).map(|_| n), |&m| self.settled[m].over);
        if let Some(said) =
            over.find_map(|m| OwnDetails::of(&row[m]).says(says).map(str::to_owned)).filter(|_| !of_page)
        {
            return Some(Ok(said));
        }
        if !of_page && !row.get(n).is_some_and(|of| of.apart) {
            return None;
        }
        // As wide as the widest that it may come to be.
        let long = |said: &String| said.chars().count();
        let longest = row.iter().filter_map(|of| OwnDetails::of(of).says(says).map(str::to_owned)).max_by_key(long)?;
        let of_document = self.out.about.says(says).unwrap_or_default().to_owned();
        let longest = if long(&of_document) > long(&longest) { of_document } else { longest };
        Some(Err((Late::Told(says), longest.replace(' ', "\u{a0}"))))
    }

    /// An element is one that is meant, wherever it stands. Of those whose pages something stands on, it is any that has some.
    fn is_whose(&self, stretch: &Stretch, whose: Whose) -> bool {
        let there = stretch.by_tree.as_ref().map(|there| (&there.is, there.level));
        let (is, level) = there.unwrap_or((&stretch.is, stretch.level));
        match whose {
            Whose::Pages => stretch.name.is_some(),
            Whose::Deep(deep) => stretch.name.is_some() && usize::from(level) == deep,
            Whose::Division(slot) => is.iter().flat_map(|is| slots(self.whole, is)).any(|of| of == slot),
        }
    }

    /// The element that is of the level or the other part with an id in a text of its own, of those that one there stands
    /// in: what the levels of that text are is said by it alone.
    fn in_own_text(&self, n: usize, id: &str) -> Option<usize> {
        let text = self.settled.get(n)?.text?;
        let within = std::iter::successors(Some(n), |&m| self.settled[m].over.filter(|_| m != text));
        within.into_iter().find(|&m| self.row[m].is.as_ref().is_some_and(|is| *is.id == *id))
    }

    /// The element that is meant of those that one stands in, itself among them.
    fn stands_in(&self, n: usize, whose: Whose) -> Option<usize> {
        if whose == Whose::Pages {
            return self.settled.get(n)?.on;
        }
        let row = self.row;
        std::iter::successors(row.get(n).map(|_| n), |&m| self.settled[m].over).find(|&m| self.is_whose(&row[m], whose))
    }

    /// The name of an element in plain words, or what stands for it where that is said of it; or its number.
    fn told_of(&mut self, m: usize, name: bool) -> String {
        if !name {
            return self.headings.get(m).and_then(Option::as_ref).map(|w| w.number.clone()).unwrap_or_default();
        }
        let stretch = &self.row[m];
        let short = self.name_under(stretch).look.short.trim().to_owned();
        if short.is_empty() { stretch.name.map(plain).unwrap_or_default() } else { short }
    }

    /// Puts in what a field says.
    pub(super) fn field(&mut self, ready: &mut Ready, under: &Under, inline: &Inline, here: &mut Here) {
        let Inline::Field { says, of, id, marks, before, after, .. } = inline else { return };
        let look = self.words_look(under, marks);
        let begin = ready.text.len();
        let mut something = false;
        if let Some(&n) = self.counts.of.get(&std::ptr::from_ref(inline)) {
            self.made(ready, before, &look, here);
            if !here.made {
                ready.stands.push((To::Count(n), ready.text.len()));
            }
            self.count_said(ready, n, &look, here);
            self.made(ready, after, &look, here);
            something = true;
        } else {
            match self.said(self.element, *says, of.as_deref()) {
                Some(Ok(said)) => {
                    something = !said.trim().is_empty();
                    let printed = if something { Cow::from(format!("{before}{said}{after}")) } else { (&*said).into() };
                    if here.made {
                        self.made(ready, &printed, &look, here);
                    } else if !printed.is_empty() {
                        ready.made(&printed, &look, here.source);
                        here.fresh = false;
                    }
                    if !id.is_empty() {
                        self.out.fields.entry(id.clone()).or_insert(said);
                    }
                }
                Some(Err((late, instead))) if before.is_empty() && after.is_empty() => {
                    self.late(ready, &instead, late, &look, here);
                }
                // The words that go with it are with it on one line.
                Some(Err((late, instead))) => {
                    let instead = format!("{before}{instead}{after}").replace(' ', "\u{a0}");
                    self.late(ready, &instead, late, &look, here);
                    if let Some(field) = ready.fields.last_mut() {
                        field.words = Some(Arc::new([before.clone(), after.clone()]));
                    }
                }
                None => {}
            }
        }
        stands_at(ready, begin, marks, here);
        ready.says = Some(something || ready.says == Some(true));
    }

    /// Puts in the place of what only the pages can say.
    pub(super) fn late(&self, ready: &mut Ready, instead: &str, late: Late, look: &Arc<Look>, here: &mut Here) {
        ready.field(instead, late, look, here.source, Came::Thing);
        here.fresh = false;
    }

    /// Puts in the number of a count.
    fn count_said(&mut self, ready: &mut Ready, n: usize, look: &Arc<Look>, here: &mut Here) {
        let count = &self.out.counts[n];
        let (number, late) = (count.number.clone(), count.late);
        if late {
            self.late(ready, &number, Late::Count(n), look, here);
        } else {
            self.made(ready, &number, look, here);
        }
    }

    /// Puts in what a count is called elsewhere: the words up to it, with it, and what closes what those open.
    pub(super) fn count_called(&mut self, ready: &mut Ready, n: usize, look: &Arc<Look>, here: &mut Here) {
        let count = &self.out.counts[n];
        let (before, closes) = (count.before.clone(), count.closes());
        self.made(ready, &before, look, here);
        self.count_said(ready, n, look, here);
        self.made(ready, &closes, look, here);
    }

    /// The number of a count alone, where words point to it so.
    pub(super) fn count_alone(&mut self, ready: &mut Ready, n: usize, look: &Arc<Look>, here: &mut Here) {
        self.count_said(ready, n, look, here);
    }

    // ---- counting

    /// Counts what the fields in an element count, by its number in the row, and makes known what words may point to
    /// by them. The numbers of the elements up to it are known.
    pub(super) fn count_fields(&mut self, n: usize) {
        let stretch = &self.row[n];
        let place = Place { element: stretch.element.map(Into::into), steps: Vec::new() };
        if let Some(name) = stretch.name {
            self.count_line(n, name, &|| place.to(Step::Name));
        }
        self.count_blocks(n, stretch.blocks, &place);
    }

    fn count_blocks(&mut self, n: usize, list: &'a [Block], within: &Place) {
        for (i, block) in list.iter().enumerate() {
            self.count_block(n, block, &within.to(Step::Block(i as u32)));
        }
        for i in 0..list.len() {
            if self.to_be_called(&list[i]).is_some() {
                let (from, to) = self.keeping_with(list, i, within);
                self.called_by_count(list, (i, from, to));
            }
        }
    }

    /// The id of an image, a table or a formula that no count calls yet.
    fn to_be_called(&self, block: &'a Block) -> Option<&'a str> {
        let id = match block {
            Block::Figure { id, .. } | Block::Equation { id, .. } => id,
            Block::Table(table) => &table.id,
            _ => return None,
        };
        let is_called = matches!(self.targets.get(id.as_str()), Some(Target::Count(_)));
        (!id.is_empty() && !is_called).then_some(id)
    }

    /// An image, a table or a formula is called by the first count in what is kept with it, where there is one.
    fn called_by_count(&mut self, list: &'a [Block], (i, from, to): (usize, usize, usize)) {
        let Some(id) = self.to_be_called(&list[i]) else { return };
        let kept = (i + 1..to).chain(from..i);
        let count = kept.filter_map(|k| match &list[k] {
            Block::Paragraph { content, .. } => {
                content.iter().find_map(|inline| self.counts.of.get(&std::ptr::from_ref(inline)).copied())
            }
            _ => None,
        });
        if let Some(count) = count.min().filter(|&count| !self.is_header(self.out.counts[count].element)) {
            self.targets.insert(id, Target::Count(count));
        }
    }

    fn count_block(&mut self, n: usize, block: &'a Block, place: &Place) {
        match block {
            Block::Paragraph { name, content, short, .. } => {
                if !is_draft(name, &self.doc.kinds) {
                    let first = self.out.counts.len();
                    self.count_line(n, content, &|| place.clone());
                    if let Some(short) = short.as_deref().map(str::trim).filter(|short| !short.is_empty()) {
                        self.counts.short.extend((first..self.out.counts.len()).map(|count| (count, short)));
                    }
                }
            }
            Block::Table(table) => {
                for (r, row) in table.rows.iter().enumerate() {
                    for (c, cell) in row.iter().enumerate() {
                        self.count_blocks(n, &cell.content, &place.to(Step::Cell(r as u32, c as u32)));
                    }
                }
            }
            Block::Parallel { left, right } => {
                self.count_blocks(n, left, &place.to(Step::Side(0)));
                self.count_blocks(n, right, &place.to(Step::Side(1)));
            }
            Block::Row { items } => {
                for (k, item) in items.iter().enumerate() {
                    self.count_block(n, item, &place.to(Step::Of(k as u32)));
                }
                for of in self.beside_in_row(items, place) {
                    self.called_by_count(items, of);
                }
            }
            Block::Figure { .. } | Block::Equation { .. } | Block::Break { .. } => {}
        }
    }

    /// Counts what is counted in one line of text and in the notes in it.
    fn count_line(&mut self, n: usize, line: &'a [Inline], place: &dyn Fn() -> Place) {
        let counts = |inline: &Inline| {
            matches!(inline, Inline::Field { says: Says::Count, .. })
                || matches!(inline, Inline::Footnote { content, .. } if !content.is_empty())
        };
        if !line.iter().any(counts) {
            return;
        }
        let mut before = String::new();
        // How much of that stands before the first number that a field says.
        let mut words: Option<usize> = None;
        let mut at = 0;
        for (i, inline) in line.iter().enumerate() {
            match inline {
                Inline::Text { text, .. } => {
                    before.push_str(text);
                    at += text.encode_utf16().count() as u32;
                    continue;
                }
                Inline::Break => before.push(' '),
                Inline::Footnote { content, .. } => {
                    self.count_line(n, content, &|| place().to(Step::Note(at)));
                }
                Inline::Field { says: Says::Count, id, written, before: own, after, .. } => {
                    before.push_str(own);
                    let words = *words.get_or_insert(before.len());
                    let written = written.as_deref().map(str::trim).filter(|w| !w.is_empty()).unwrap_or("1");
                    let count = Count {
                        place: place(),
                        at,
                        id: id.clone(),
                        before: single_spaced(&before),
                        words: single_spaced(&before[..words]),
                        written: written.to_owned(),
                        text: self.settled[n].within,
                        element: n,
                        ..Count::default()
                    };
                    before.push_str(&self.count_one(count, inline, &line[i + 1..]));
                    before.push_str(after);
                }
                Inline::Field { says, of, before: own, after, .. } => {
                    // What is of the page counts for nothing.
                    if let Some(Ok(said)) = self.said(n, *says, of.as_deref())
                        && !said.trim().is_empty()
                    {
                        before.push_str(own);
                        if *says == Says::Number {
                            words.get_or_insert(before.len());
                        }
                        [&said, after].iter().for_each(|words| before.push_str(words));
                    }
                }
                _ => {}
            }
            at += 1;
        }
    }

    /// Counts one, and gives back its number as it is written.
    fn count_one(&mut self, count: Count, field: &'a Inline, after: &'a [Inline]) -> String {
        let counts = &mut self.counts;
        // A text that is counted by itself has its counts to itself.
        let alone = count.text.filter(|&m| self.settled[m].taken.as_ref().is_some_and(|taken| taken.how.anew));
        let next = counts.many.len();
        let with = *counts.with.entry((alone, count.before.clone())).or_insert(next);
        if with == next {
            counts.many.push(0);
            counts.texts.push(HashSet::new());
        }
        counts.many[with] += 1;
        counts.texts[with].insert(count.text);
        let number = count.write(counts.many[with]);
        let n = self.out.counts.len();
        counts.of.insert(std::ptr::from_ref(field), n);
        counts.after.push(after);
        if let Inline::Field { id, .. } = field
            && !id.is_empty()
            && !self.is_header(count.element)
        {
            self.targets.entry(id).or_insert(Target::Count(n));
        }
        self.out.counts.push(Count { number: number.clone(), with, ..count });
        number
    }

    /// Says which counts have to wait for the pages, when all have been found.
    pub(super) fn counted_fields(&mut self) {
        for count in &mut self.out.counts {
            count.late = self.counts.texts[count.with].len() > 1;
        }
    }

    /// What a list has, by the number of its element: the counts under what that stands under whose label is the one
    /// that it lists.
    pub(super) fn counts_listed(&self, about: std::ops::Range<usize>, usual: &str) -> Vec<usize> {
        let said = self.design.contents.label.trim();
        let label = if said.is_empty() { Cow::Owned(Sign::words(usual, self.language)) } else { Cow::Borrowed(said) };
        let label = single_spaced(&label);
        let counts = self.out.counts.iter().enumerate();
        let is_listed = |count: &Count| about.contains(&count.element) && count.label() == without_stop(&label);
        counts.filter(|(_, count)| is_listed(count)).map(|(n, _)| n).collect()
    }

    /// What stands after a count in its paragraph, without the stop and the space between the two: as much of that as
    /// is words alone, and the rest as it was written.
    pub(super) fn after_count(&self, n: usize) -> (Option<Inline>, &'a [Inline]) {
        let after = self.counts.after[n];
        let Some((Inline::Text { text, marks }, rest)) = after.split_first() else { return (None, after) };
        let ends = |c: char| c.is_whitespace() || matches!(c, '.' | ':' | ')' | ']' | '–' | '—');
        let mut text = text.trim_start_matches(ends).to_owned();
        if text.is_empty() {
            return (None, rest);
        }
        // The two are put in after each other, each as if a line began with it, where no space stands.
        let begins = matches!(rest.first(), Some(Inline::Text { text, .. }) if text.starts_with(char::is_whitespace));
        if begins && !text.ends_with(char::is_whitespace) {
            text.push(' ');
        }
        (Some(Inline::Text { text, marks: marks.clone() }), rest)
    }
}

/// Words without the stop, the colon or the dash that may stand between them and a number: *Fig.* is the same as *Fig*.
fn without_stop(words: &str) -> &str {
    words.trim_end_matches(|c: char| c.is_whitespace() || matches!(c, '.' | ':' | '-' | '–')).trim()
}

/// Words with one space wherever some were written, whichever they are, and none before them.
fn single_spaced(words: &str) -> String {
    let mut out = String::with_capacity(words.len());
    for c in words.chars() {
        if !c.is_whitespace() {
            out.push(c);
        } else if !out.is_empty() && !out.ends_with(' ') {
            out.push(' ');
        }
    }
    out
}
