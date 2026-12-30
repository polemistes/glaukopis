//! A document as a tree of the shape of Pandoc's own JSON, which Pandoc
//! reads without any guessing.
//!
//! Markdown would have to be escaped; this cannot be misread. Pandoc makes
//! every kind of file from it but the PDF of the document's own pages
//! (`pages/`), for which only citations are written so.

use std::cell::{Cell, RefCell};
use std::collections::{HashMap, HashSet};
use std::fmt::Write as _;
use std::sync::Arc;

use serde_json::{Value, json};

use super::form::{Begins, Caps, Form, Kind, Name, Set, There};
use crate::document::{Block, CiteItem, CiteMode, Document, Inline, NotePlace, RefForm, Section, kinds, safe_href};
use crate::written::locators::{locale_for, terms};

/// The locator of a citation as Pandoc wants it: in braces, which says that
/// this and nothing else is the locator, and with the word for its kind in
/// the language of the document, by which Pandoc knows the kind. Where Pandoc
/// does not know the word, it prints the locator as it stands, which still
/// reads rightly.
pub fn locator_token(item: &CiteItem, language: Option<&str>) -> Option<String> {
    let locator = item.locator.as_deref()?.trim();
    if locator.is_empty() {
        return None;
    }
    // Braces inside would end the locator early.
    let locator = locator.replace(['{', '}'], "");
    // The kind is always said, pages too: a style that prints "p." must know
    // that pages are meant.
    let label = item.label.as_deref().filter(|l| !l.is_empty()).unwrap_or("page");
    let word = |locale: &str| -> Option<String> {
        let forms = terms().get(locale)?.get(label)?;
        // The long form, in the singular: it is the same in every version of
        // the locales, and Pandoc tells by the locator itself whether one
        // place is meant or several.
        let w = forms.get("long").or_else(|| forms.get("short"))?.first()?;
        (!w.is_empty()).then(|| w.clone())
    };
    match word(locale_for(language)).or_else(|| word("en-US")) {
        Some(w) => Some(format!("{{{w} {locator}}}")),
        None => Some(format!("{{{locator}}}")),
    }
}

/// Text as Pandoc's tokens: words, and the spaces between them.
pub(super) fn tokens(text: &str, out: &mut Vec<Value>) {
    let mut word = String::new();
    for c in text.chars() {
        // A non-breaking space belongs to the word.
        if c == ' ' || c == '\t' || c == '\n' || c == '\r' {
            if !word.is_empty() {
                out.push(json!({"t": "Str", "c": std::mem::take(&mut word)}));
            }
            if !matches!(out.last(), Some(v) if v["t"] == "Space") {
                out.push(json!({"t": "Space"}));
            }
        } else {
            word.push(c);
        }
    }
    if !word.is_empty() {
        out.push(json!({"t": "Str", "c": word}));
    }
}

pub(super) fn attr() -> Value {
    json!(["", [], []])
}

/// What is written, as far as figures and equations must know: each kind
/// of document has its own way of setting a picture with its caption, and
/// of numbering an equation.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Flavour {
    Latex,
    /// For Word. What is set is named by styles, here and in the next.
    Docx,
    /// For Writer.
    Odt,
    #[default]
    Plain,
}

/// How a document is written, and what was met on the way.
#[derive(Debug, Default)]
pub struct Extras {
    pub flavour: Flavour,
    /// How everything is set, as the design of the document has it.
    pub form: Arc<Form>,
    /// The directory the files of the figures are in, as the document names it.
    pub files: String,
    /// The names of the files that are there, as `<hash>.<extension>`.
    pub present: HashSet<String>,
    /// What can be pointed to, by its id.
    pub targets: HashMap<String, Pointed>,
    /// Whether the numbers of the names are written into them: not where what reads the file numbers them so itself.
    pub written_numbers: bool,
    /// The line last written that has words in it, for a line that begins where it ended; nothing
    /// at the start of a section. By the kind of its paragraph in Word and Writer, and elsewhere of no speaker or
    /// direction.
    pub(super) line_before: RefCell<HashMap<String, super::passages::Before>>,
    /// The kinds of the element that is written now, where that has some that the document has not ([`There::kinds`]).
    here: Cell<usize>,
    /// What is written now is kept as it was written, with every space.
    as_written: Cell<bool>,
    /// Whether the document can carry the classes of kinds, as a page of the web can.
    pub classes: bool,
    /// The text goes round something in the document.
    pub flows: bool,
    /// The colours behind words, as the document is written for Word or
    /// Writer: a style is made for each (`highlight_style`).
    pub highlights: RefCell<std::collections::BTreeSet<String>>,
    /// What has been given a place that can be gone to.
    anchored: RefCell<HashSet<String>>,
    /// How many pointers point to nothing that is in the document.
    astray: Cell<u32>,
    /// How many frames and tables have been made to hold what stands together.
    pub(crate) frames: Cell<u32>,
    /// Figures that stand at the end of the document, in their order.
    pub(super) held: RefCell<Vec<Value>>,
    /// Tables that stand at the end of the document.
    pub(super) held_tables: RefCell<Vec<Value>>,
    /// The names of figures whose files are not there.
    pub(super) absent: RefCell<Vec<String>>,
    /// What is made of each part made deeper down than the parts, by its
    /// number (`export/made.rs`): written in its section's place.
    pub made: RefCell<HashMap<u32, Vec<Value>>>,
    /// Of each label, the number that a word processor last counted it to, so that where the next does not follow
    /// on, it is told to begin again from it (`fields.rs`).
    pub(super) counted: RefCell<HashMap<String, u32>>,
    /// The counts, for the lists that the program writes itself, each by its number here (`fields.rs`).
    pub(super) counts: RefCell<Vec<super::fields::Counted>>,
    /// The names and the numbers of elements that fields say.
    pub(super) named: super::fields::Named,
    /// What was chosen of the file, where it is for Word or Writer, and what was left out of it by that.
    pub choices: super::choices::Choices,
    pub(super) left_out: RefCell<super::choices::LeftOut>,
    /// What is written now is what a line says, apart from where it stands: nothing in it is gone to, and nothing follows.
    apart: Cell<bool>,
    /// What is written now is what a box shows, where no page begins; and how wide that is, where it is a frame of its own.
    in_box: Cell<(bool, Option<f64>)>,
    /// Where each element begins is told, for what comes there of the pages (`boxes.rs`).
    pub(super) tells_places: Cell<bool>,
}

impl Extras {
    pub fn new(flavour: Flavour, form: Arc<Form>, files: String, present: HashSet<String>) -> Self {
        Extras { flavour, form, files, present, ..Default::default() }
    }

    /// What is known of a kind of paragraph or of words.
    pub(super) fn kind(&self, name: &str) -> Option<&Kind> {
        let within = || self.form.kinds_within.get(self.here.get().checked_sub(1)?)?.get(name);
        self.form.kinds.get(name).or_else(within)
    }

    /// Writes what a box shows, `within` a frame so wide or in the text.
    pub(super) fn in_box<T>(&self, within: Option<f64>, write: impl FnOnce() -> T) -> T {
        let before = self.in_box.replace((true, within));
        let done = write();
        self.in_box.set(before);
        done
    }

    pub(super) fn is_in_box(&self) -> bool {
        self.in_box.get().0
    }

    /// How wide what is written now can be: a column of the text, or the box that it stands in.
    pub(super) fn room(&self) -> f64 {
        self.in_box.get().1.unwrap_or_else(|| self.form.page.column_width())
    }

    /// Whether it is for Word or Writer, which have a style for each kind.
    pub(super) fn has_styles(&self) -> bool {
        matches!(self.flavour, Flavour::Docx | Flavour::Odt)
    }

    /// Writes something in which every space is kept, where `keeps`.
    pub(super) fn keeping<T>(&self, keeps: bool, write: impl FnOnce() -> T) -> T {
        let before = self.as_written.replace(keeps);
        let out = write();
        self.as_written.set(before);
        out
    }

    /// Writes what a line says, apart from where it stands.
    pub(super) fn set_apart<T>(&self, write: impl FnOnce() -> T) -> T {
        let before = self.apart.replace(true);
        let out = write();
        self.apart.set(before);
        out
    }

    pub(super) fn is_apart(&self) -> bool {
        self.apart.get()
    }

    /// The figures that were kept for the end of the document.
    pub fn held(&self) -> Vec<Value> {
        self.held.borrow().clone()
    }

    /// The tables that were kept for the end of the document.
    pub fn held_tables(&self) -> Vec<Value> {
        self.held_tables.borrow().clone()
    }

    pub fn absent(&self) -> Vec<String> {
        self.absent.borrow().clone()
    }

    /// How many pointers point to nothing that is in the document.
    pub fn astray(&self) -> u32 {
        self.astray.get()
    }

    /// The place of something that is pointed to, the first time it is
    /// asked for: of two that have the same id the first is gone to.
    pub(super) fn anchor(&self, id: &str) -> Option<Value> {
        let pointed = self.targets.get(id).filter(|p| p.pointed_to && !self.is_apart())?;
        if !self.anchored.borrow_mut().insert(id.to_owned()) {
            return None;
        }
        Some(json!({"t": "Span", "c": [[pointed.anchor, [], []], []]}))
    }
}

/// Puts something at the head of the first words of some blocks, or before them where none have words.
pub(super) fn put_first(blocks: &mut Vec<Value>, inline: Value) {
    fn has_words(block: &Value) -> bool {
        match block["t"].as_str() {
            Some("Para" | "Plain") => true,
            Some("LineBlock") => block["c"][0].is_array(),
            Some("Div") => block["c"][1].as_array().is_some_and(|inner| inner.iter().any(has_words)),
            _ => false,
        }
    }
    fn first(blocks: &mut [Value]) -> Option<&mut Vec<Value>> {
        let block = blocks.iter_mut().find(|block| has_words(block))?;
        let kind = block["t"].as_str().unwrap_or_default().to_owned();
        match kind.as_str() {
            "LineBlock" => block["c"][0].as_array_mut(),
            "Div" => block["c"][1].as_array_mut().and_then(|inner| first(inner)),
            _ => block["c"].as_array_mut(),
        }
    }
    match first(blocks) {
        Some(words) => words.insert(0, inline),
        None => blocks.insert(0, json!({"t": "Plain", "c": [inline]})),
    }
}

/// The kinds of what can be pointed to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PointedKind {
    Figure,
    Table,
    Equation,
    Part,
    /// A count, in a caption or anywhere else.
    Count,
    /// Words that are made a place to point to.
    Words,
}

/// Something that stands in the document and can be pointed to.
#[derive(Debug, Clone, PartialEq)]
pub struct Pointed {
    pub kind: PointedKind,
    /// Its number in the document, if it has one, and what it is called by it: `2`, `Figure 2`.
    pub number: Option<String>,
    pub called: String,
    /// Of a part its heading, and of words these.
    pub name: Vec<Inline>,
    /// The name of its place, for going there.
    pub anchor: String,
    /// Whether anything points to it.
    pub pointed_to: bool,
}

/// The name of the place of something, from its id.
pub(crate) fn anchor_of(id: &str) -> String {
    let safe: String = id.chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '-' }).take(80).collect();
    format!("gk-to-{safe}")
}

/// What a kind of file writes to begin a page.
#[derive(Debug, Clone, Default)]
pub struct PageBegins {
    /// A new page. Empty where the document has no pages.
    pub page: Vec<Value>,
    /// One that an element of the first level begins, which may have
    /// another head and foot than the rest; as the others where empty.
    pub opener: Vec<Value>,
    /// One at the right; as the opener where empty.
    pub right: Vec<Value>,
    /// One with nothing at its head or its foot, as that of a title or a dedication in a book; as the others where empty.
    pub quiet: Vec<Value>,
    /// The same at the right; as another such where empty.
    pub quiet_right: Vec<Value>,
    /// What is written after the break where the pages are numbered otherwise from an element on ([`There::numbers`]).
    pub numbers: Option<fn(super::form::PageNumbering) -> Vec<Value>>,
}

impl PageBegins {
    /// What is written before an element that begins so.
    fn before(&self, begins: Begins, there: &There) -> &[Value] {
        let quiet = there.quiet;
        let opener = if self.opener.is_empty() { &self.page } else { &self.opener };
        match begins {
            Begins::Text | Begins::Column => &[],
            Begins::Right if quiet && !self.quiet_right.is_empty() => &self.quiet_right,
            _ if quiet && !self.quiet.is_empty() => &self.quiet,
            Begins::Right if !self.right.is_empty() => &self.right,
            Begins::Right => opener,
            Begins::Page | Begins::Left if there.opens => opener,
            Begins::Page | Begins::Left => &self.page,
        }
    }
}

pub struct Converter<'a> {
    /// From the id of a reference to its key in the bibliography.
    pub keys: &'a HashMap<String, String>,
    pub language: Option<&'a str>,
    /// What begins a page, where the document has pages.
    pub begins: PageBegins,
    pub extras: Extras,
}

/// A name as it is printed: how deep it stands, its style, its place and its words.
type Printed<'a> = (u8, Option<&'a Name>, Option<Value>, Vec<Value>);

/// Names deeper than this are set as those of this level.
pub const DEEPEST: u8 = 6;

impl Converter<'_> {
    /// A formula as the file has it: with the places where the writer said it
    /// may break for LaTeX, which breaks it there, and without them for every
    /// other kind of file, which sets it whole.
    pub(crate) fn formula<'t>(&self, tex: &'t str) -> std::borrow::Cow<'t, str> {
        if self.extras.flavour == Flavour::Latex { tex.into() } else { crate::document::breaks::unmarked(tex) }
    }

    /// What can be pointed to in a document, called as it is on the pages.
    pub fn targets(&self, doc: &Document) -> HashMap<String, Pointed> {
        fn words_pointed<'a>(list: &'a [Inline], show: &mut dyn FnMut(&'a str, &'a Inline)) {
            for inline in list {
                if let Some(id) = super::numbers::target_of(inline) {
                    show(id, inline);
                }
                if let Inline::Footnote { content, .. } = inline {
                    words_pointed(content, show);
                }
            }
        }
        fn pointed_to(list: &[Inline], to: &mut HashSet<String>) {
            for inline in list {
                match inline {
                    Inline::CrossRef { target, .. } => {
                        to.insert(target.clone());
                    }
                    Inline::Footnote { content, .. } => pointed_to(content, to),
                    _ => {}
                }
            }
        }
        let mut to = HashSet::new();
        let mut found: HashMap<String, Pointed> = HashMap::new();
        let form = &self.extras.form;
        let mut thing = |id: &str, kind: PointedKind| {
            let written = form.things.get(id);
            // One without a number is called by what such things are.
            let usual = match kind {
                PointedKind::Figure => form.figures.called.as_str(),
                PointedKind::Table => form.tables.called.as_str(),
                PointedKind::Equation | PointedKind::Part | PointedKind::Count | PointedKind::Words => "",
            };
            let called = written.map(|w| w.called.trim()).filter(|called| !called.is_empty()).unwrap_or(usual);
            found.entry(id.to_owned()).or_insert_with(|| Pointed {
                kind,
                number: written.map(|w| w.number.clone()).filter(|n| !n.is_empty()),
                called: called.to_owned(),
                name: Vec::new(),
                anchor: anchor_of(id),
                pointed_to: false,
            });
        };
        let sections = || doc.sections.iter().chain(doc.parts.iter().flat_map(|p| &p.sections));
        for section in sections() {
            crate::document::walk(
                &section.blocks,
                &mut |block| match block {
                    Block::Figure { id, .. } => thing(id, PointedKind::Figure),
                    Block::Table(table) => thing(&table.id, PointedKind::Table),
                    Block::Equation { id, .. } => thing(id, PointedKind::Equation),
                    _ => {}
                },
                &mut |line| pointed_to(line, &mut to),
            );
            pointed_to(section.heading.as_deref().unwrap_or_default(), &mut to);
            crate::document::walk_printed(&section.blocks, &doc.kinds, &mut |_| {}, &mut |line| {
                let mut counts = Vec::new();
                super::fields::counts_in(line, &mut counts);
                counts.into_iter().for_each(|id| thing(id, PointedKind::Count));
            });
        }
        // Words that are made a place, by what they say: some of them may have another look than the rest.
        for section in sections() {
            crate::document::walk_printed(&section.blocks, &doc.kinds, &mut |_| {}, &mut |line| {
                words_pointed(line, &mut |id, inline| {
                    let pointed = found.entry(id.to_owned()).or_insert_with(|| Pointed {
                        kind: PointedKind::Words,
                        number: None,
                        called: String::new(),
                        name: Vec::new(),
                        anchor: anchor_of(id),
                        pointed_to: false,
                    });
                    if pointed.kind == PointedKind::Words {
                        pointed.name.push(inline.clone());
                    }
                });
            });
        }
        let elements = sections().map(|s| (&s.element, s.there)).chain(doc.parts.iter().map(|p| (&p.element, p.there)));
        let elements = elements.map(|(id, there)| (id, form.there(there)));
        // What a contents written out as it stands on the pages lists is gone to from there, a name or none.
        let listed = elements.clone().flat_map(|(_, there)| there.listed.iter().flatten());
        to.extend(listed.filter_map(|entry| entry.element.clone()));
        for (id, there) in elements {
            let shown = !there.name.is_empty() || there.number.is_some();
            let Some(id) = id.as_deref().filter(|id| shown || to.contains(*id)) else { continue };
            found.entry(id.to_owned()).or_insert_with(|| Pointed {
                kind: PointedKind::Part,
                number: there.number.as_ref().map(|n| n.number.clone()).filter(|n| !n.is_empty()),
                called: there.number.as_ref().map(|n| n.called.clone()).unwrap_or_default(),
                name: there.name.clone(),
                anchor: anchor_of(id),
                pointed_to: false,
            });
        }
        for (id, pointed) in found.iter_mut() {
            pointed.pointed_to = to.contains(id);
        }
        found
    }

    /// The words that point to something, as the document calls it: by a numbering with the number that this has there, and by
    /// the page with the number of that, where the file has pages. Words that are made a place have nothing else to be
    /// called by, and where there are no pages it is they themselves that are said.
    fn pointer(&self, target: &str, form: RefForm, numbering: Option<&str>) -> Vec<Value> {
        let x = &self.extras;
        let mut words = Vec::new();
        let Some(pointed) = x.targets.get(target) else { return self.astray() };
        let by_page = form == RefForm::Page || pointed.kind == PointedKind::Words && form != RefForm::Numbering;
        if let Some(page) = by_page.then(|| self.page_of(target, &pointed.anchor)).flatten() {
            return page;
        }
        match (&pointed.number, pointed.kind, form) {
            (_, _, RefForm::Numbering) => {
                let by = |id: &str| (target.to_owned(), id.to_owned());
                let refers = |id: &str| x.form.refers.get(&by(id)).or_else(|| x.form.on_pages.refers.get(&by(id)));
                let said = numbering.and_then(refers);
                tokens(&said.map(|said| said.replace(' ', "\u{a0}")).unwrap_or_default(), &mut words);
            }
            (_, PointedKind::Words, _) => {
                let (open, close) = kinds::quotes(self.language);
                words.push(json!({"t": "Str", "c": open}));
                words.extend(x.set_apart(|| self.inlines(&pointed.name)));
                words.push(json!({"t": "Str", "c": close}));
            }
            // One that has no number is called by what such things are called.
            (None, PointedKind::Figure | PointedKind::Table, _) => tokens(&pointed.called, &mut words),
            (None, PointedKind::Equation | PointedKind::Count, _) => {}
            (Some(number), _, RefForm::Number) => tokens(number, &mut words),
            (Some(_), PointedKind::Part, RefForm::Name) | (None, PointedKind::Part, _) => {
                // The words of the name, without what points from it.
                let plain: Vec<Inline> = pointed
                    .name
                    .iter()
                    .filter(|i| matches!(i, Inline::Text { .. } | Inline::Math { .. }))
                    .cloned()
                    .collect();
                words = self.inlines(&plain);
            }
            (Some(_), ..) => {
                // What it is called and its number are on one line.
                let called = pointed.called.replace(' ', "\u{a0}");
                tokens(&called, &mut words);
            }
        }
        if words.is_empty() {
            return self.astray();
        }
        match x.flavour {
            // In a document for a word processor a link is set in colour,
            // which a manuscript is not to have.
            Flavour::Docx | Flavour::Odt => words,
            _ => vec![json!({"t": "Link", "c": [attr(), words, [format!("#{}", pointed.anchor), ""]]})],
        }
    }

    /// What stands where words point to nothing that is there.
    fn astray(&self) -> Vec<Value> {
        let x = &self.extras;
        x.astray.set(x.astray.get() + 1);
        let mut words = Vec::new();
        tokens("[?]", &mut words);
        vec![json!({"t": "Strong", "c": words})]
    }

    fn citation(&self, items: &[CiteItem], mode: CiteMode) -> Option<Value> {
        let mut citations = Vec::new();
        for (i, item) in items.iter().enumerate() {
            let Some(key) = self.keys.get(&item.id) else { continue };
            let mut prefix = Vec::new();
            if let Some(p) = item.prefix.as_deref().filter(|p| !p.trim().is_empty()) {
                tokens(p.trim(), &mut prefix);
            }
            let mut suffix = Vec::new();
            let locator = locator_token(item, self.language);
            let after = item.suffix.as_deref().map(str::trim).filter(|s| !s.is_empty());
            // Words that begin with a sign of their own (", who argues
            // otherwise", "; but see below") stand close to what is before them.
            let close = after.is_some_and(|s| s.starts_with([',', ';', ':', '.', '!', '?', ')']));
            if locator.is_some() || (after.is_some() && !close) {
                suffix.push(json!({"t": "Str", "c": ","}));
                suffix.push(json!({"t": "Space"}));
            }
            if let Some(l) = locator {
                suffix.push(json!({"t": "Str", "c": l}));
                if after.is_some() && !close {
                    suffix.push(json!({"t": "Space"}));
                }
            }
            if let Some(s) = after {
                tokens(s, &mut suffix);
            }
            let how = if i == 0 && mode == CiteMode::Intext {
                "AuthorInText"
            } else if item.suppress_author {
                "SuppressAuthor"
            } else {
                "NormalCitation"
            };
            citations.push(json!({
                "citationId": key,
                "citationPrefix": prefix,
                "citationSuffix": suffix,
                "citationMode": {"t": how},
                "citationNoteNum": 0,
                "citationHash": 0,
            }));
        }
        if citations.is_empty() {
            return None;
        }
        Some(json!({"t": "Cite", "c": [citations, []]}))
    }

    /// A tab: that of Word and of Writer, and a wide space where there is none.
    pub(super) fn tab(&self) -> Value {
        let raw = |format: &str, tab: &str| json!({"t": "RawInline", "c": [format, tab]});
        match self.extras.flavour {
            Flavour::Docx => raw("openxml", "<w:r><w:tab/></w:r>"),
            Flavour::Odt => raw("opendocument", "<text:tab/>"),
            Flavour::Latex => raw("latex", "\\quad{}"),
            Flavour::Plain => json!({"t": "Str", "c": "\u{2003}"}),
        }
    }

    pub fn inlines(&self, list: &[Inline]) -> Vec<Value> {
        let mut out = Vec::new();
        // The kind that words have, where the document has it: what stands about them stands about a whole stretch of it.
        let kind_of = |n: Option<usize>| match n.and_then(|n| list.get(n)) {
            Some(Inline::Text { marks, .. }) => kind_in(marks).filter(|kind| self.extras.kind(kind).is_some()),
            _ => None,
        };
        for (n, inline) in list.iter().enumerate() {
            match inline {
                Inline::Text { text, marks } => {
                    let mut inner = Vec::new();
                    for (n, words) in text.split('\t').enumerate() {
                        if n > 0 {
                            inner.push(self.tab());
                        }
                        match self.extras.as_written.get() && !words.is_empty() {
                            true => inner.push(json!({"t": "Str", "c": words})),
                            false => tokens(words, &mut inner),
                        }
                    }
                    if inner.is_empty() {
                        continue;
                    }
                    // Spaces at the ends stay outside the marks, where every format wants them.
                    let lead = matches!(inner.first(), Some(v) if v["t"] == "Space");
                    let trail = inner.len() > 1 && matches!(inner.last(), Some(v) if v["t"] == "Space");
                    if !marks.is_empty() && (lead || trail) {
                        if lead {
                            inner.remove(0);
                            out.push(json!({"t": "Space"}));
                        }
                        if trail {
                            inner.pop();
                        }
                    }
                    let ends = [n.checked_sub(1), Some(n + 1)].map(|other| kind_of(other) != kind_of(Some(n)));
                    let wrapped = if inner.is_empty() { Vec::new() } else { self.wrap_words(inner, marks, ends) };
                    out.extend(wrapped);
                    if !marks.is_empty() && trail {
                        out.push(json!({"t": "Space"}));
                    }
                }
                Inline::Citation { items, mode, marks } => match self.citation(items, *mode) {
                    Some(c) => out.extend(self.cited(c, marks)),
                    None => out.push(json!({"t": "Strong", "c": [{"t": "Str", "c": crate::document::term(self.language, "document-reference-not-found")}]})),
                },
                Inline::Math { tex, marks } => {
                    if !tex.trim().is_empty() {
                        out.extend(self.marked_formula(tex.trim(), marks));
                    }
                }
                Inline::CrossRef { target, form, numbering, marks } => {
                    out.extend(self.wrap(self.pointer(target, *form, numbering.as_deref()), marks));
                }
                Inline::Footnote { content, place } => {
                    let inner = self.inlines(content);
                    if !inner.is_empty() {
                        let note = json!({"t": "Note", "c": [{"t": "Para", "c": inner}]});
                        // A note that has been set to a place is held by what says
                        // which: read by the filter that places the notes.
                        out.push(match place {
                            None => note,
                            Some(NotePlace::Foot) => json!({"t": "Span", "c": [["", ["gk-note-foot"], []], [note]]}),
                            Some(NotePlace::End) => json!({"t": "Span", "c": [["", ["gk-note-end"], []], [note]]}),
                        });
                    }
                }
                Inline::Break => out.push(json!({"t": "LineBreak"})),
                // What is said of a line stands beside it, where the paragraph is written.
                Inline::LineMark { .. } => {}
                Inline::Field { .. } => out.extend(self.field(inline)),
                Inline::Place { numbering, said, marks } => out.extend(self.number(numbering, said, marks)),
            }
        }
        if self.is_markdown() { joined(out) } else { out }
    }

    /// Whether it is for Markdown, which has the words, and of how they are set only what its own signs say.
    fn is_markdown(&self) -> bool {
        self.extras.flavour == Flavour::Plain && !self.extras.classes
    }

    /// A paragraph that follows a figure or an equation: it begins as the
    /// first paragraph under a heading does, in every kind of document.
    pub(super) fn paragraph_after(&self, mut inner: Vec<Value>) -> Value {
        match self.extras.flavour {
            Flavour::Latex if !self.extras.form.text.indent_always => {
                inner.insert(0, json!({"t": "RawInline", "c": ["latex", "\\noindent "]}));
                json!({"t": "Para", "c": inner})
            }
            Flavour::Docx | Flavour::Odt => json!({
                "t": "Div",
                "c": [["", [], [["custom-style", "First Paragraph"]]], [{"t": "Para", "c": inner}]],
            }),
            _ => json!({"t": "Para", "c": inner}),
        }
    }

    pub fn blocks(&self, list: &[Block], out: &mut Vec<Value>) {
        let mut set_off = false;
        let mut at = 0;
        let mut kept = self.kept(list).into_iter().peekable();
        while at < list.len() {
            // A thing, with the paragraphs that stand with it.
            if let Some((thing, from, to)) = kept.next_if(|(_, from, _)| *from == at) {
                self.set_off(&list[thing], (&list[from..thing], &list[thing + 1..to]), out);
                at = to;
                set_off = true;
                continue;
            }
            let block = &list[at];
            at += 1;
            let after = std::mem::take(&mut set_off);
            match block {
                // The paragraphs that stand together, grouped as the document groups them.
                Block::Paragraph { .. } => {
                    let from = at - 1;
                    let end = kept.peek().map_or(list.len(), |(_, from, _)| *from);
                    while at < end && matches!(list.get(at), Some(Block::Paragraph { .. })) {
                        at += 1;
                    }
                    self.paragraphs(&list[from..at], after, out);
                }
                Block::Break { what } => self.break_block(*what, out),
                Block::Parallel { left, right } => self.parallel(left, right, out),
                // A formula that says nothing is no thing.
                Block::Equation { .. } | Block::Figure { .. } | Block::Table(_) | Block::Row { .. } => {}
            }
        }
    }

    /// What holds where an element stands, by the number it has.
    pub(crate) fn there(&self, at: usize) -> &There {
        self.extras.form.there(at)
    }

    /// What begins the page of an element, where it begins one. What is
    /// written is settled when the whole document is (`settle_pages`).
    /// Where the pages are numbered otherwise from it on, what says so comes after that, out of what is settled, so
    /// that it is kept also where no break is written; and the element begins a page, as only there can they be.
    pub(crate) fn begin(&self, there: &There, out: &mut Vec<Value>) {
        if self.extras.is_in_box() {
            return;
        }
        let begins = there.begins.filter(|begins| *begins >= Begins::Page);
        let Some(begins) = begins.or(there.numbers.map(|_| Begins::Page)) else { return };
        match self.extras.flavour {
            Flavour::Plain if !self.extras.classes => {}
            _ => {
                let breaks = self.begins.before(begins, there).to_vec();
                out.push(json!({"t": "Div", "c": [["", [PAGE_BEGINS], []], breaks]}));
                if let (Some(numbers), Some(write)) = (there.numbers, self.begins.numbers) {
                    out.extend(write(numbers));
                }
            }
        }
    }

    /// A new page like the rest, or one with neither head nor foot; where what comes begins one itself, that is meant.
    pub(super) fn new_page(&self, quiet: bool) -> Value {
        let begins = if quiet && !self.begins.quiet.is_empty() { &self.begins.quiet } else { &self.begins.page };
        json!({"t": "Div", "c": [["", [PAGE_BEGINS], []], begins]})
    }

    /// A page with nothing on it, for what begins one and prints nothing: the page is there all the same.
    pub(crate) fn blank(&self, out: &mut Vec<Value>) {
        let nothing = match self.extras.flavour {
            Flavour::Latex => Some(("latex", "\\null")),
            Flavour::Docx => Some(("openxml", "<w:p/>")),
            Flavour::Odt => Some(("opendocument", "<text:p text:style-name=\"Standard\"/>")),
            Flavour::Plain if self.extras.classes => Some(("html", "<div class=\"gk-blank\"></div>")),
            Flavour::Plain => None,
        };
        out.extend(nothing.map(|(format, text)| json!({"t": "RawBlock", "c": [format, text]})));
    }

    /// Writes a section: what is made of it where it holds a part made
    /// deeper down than the parts, else its heading and its text; with the
    /// marks of what the parts made deeper down are about where they begin,
    /// after its heading, and where they end, after its text.
    pub fn section(&self, section: &Section, out: &mut Vec<Value>) {
        self.extras.here.set(self.there(section.there).kinds);
        self.tell_place(section.element.as_deref(), false, out);
        if section.bounds.is_empty() {
            return self.written(section, out);
        }
        let mut own = Vec::new();
        match section.bounds.made {
            Some(n) => {
                self.extras.line_before.borrow_mut().clear();
                self.begin(self.there(section.there), &mut own);
                own.extend(self.extras.made.borrow().get(&n).cloned().unwrap_or_default());
                let mut text = Vec::new();
                self.blocks(&section.blocks, &mut text);
                own.extend(self.in_text_style(self.there(section.there), text));
            }
            None => self.written(section, &mut own),
        }
        let at = match section.heading {
            Some(_) => own.iter().position(|b| b["t"] == "Header").map_or(0, |i| i + 1),
            None => 0,
        };
        own.splice(at..at, section.bounds.opens.iter().map(|n| super::made::bound(true, *n)));
        own.extend(section.bounds.closes.iter().map(|n| super::made::bound(false, *n)));
        out.extend(own);
    }

    fn written(&self, section: &Section, out: &mut Vec<Value>) {
        // A line at the start of a section begins where it begins: none stands before it.
        self.extras.line_before.borrow_mut().clear();
        let mut body = Vec::new();
        self.blocks(&section.blocks, &mut body);
        let mut body = self.in_text_style(self.there(section.there), body);
        let name = self.name(section);
        let element = section.element.as_deref();
        if name.is_none() && body.is_empty() {
            self.tell_place(element, true, out);
            // A part that has a page of its own and prints nothing is a page all the same; another element is nothing.
            if section.as_.is_some() && self.there(section.there).begins.is_some() {
                self.begin(self.there(section.there), out);
                self.blank(out);
            }
            return;
        }
        self.begin(self.there(section.there), out);
        let byline = self.there(section.there).authors.as_ref().map(|authors| (authors.over, self.byline(authors)));
        let (over, under) = match byline {
            Some((true, line)) => (line, Vec::new()),
            Some((false, line)) => (Vec::new(), line),
            None => Default::default(),
        };
        out.extend(over);
        match name {
            Some((_, Some(style), anchor, words)) if style.set.run_in.is_some() => {
                self.tell_place(element, true, out);
                out.extend(under);
                self.run_in(style, anchor, words, &mut body);
            }
            Some(name) => {
                self.heading(section, name, out);
                out.extend(under);
                self.tell_place(element, true, out);
            }
            // One that a contents goes to has its place at the head of its text where no name has it.
            None => {
                self.tell_place(element, true, out);
                if let Some(anchor) = section.element.as_deref().and_then(|id| self.extras.anchor(id)) {
                    put_first(&mut body, anchor);
                }
                out.extend(under);
            }
        }
        out.extend(body);
    }

    /// The line of an element's authors, after the sign of its style, in that style as a text of its own is.
    fn byline(&self, authors: &glaukopis_pages::Byline) -> Vec<Value> {
        let sign = self.extras.form.texts.get(&authors.style).map(|text| text.set.sign.trim()).unwrap_or_default();
        let said = if sign.is_empty() { authors.words.clone() } else { format!("{sign} {}", authors.words) };
        let mut words = Vec::new();
        tokens(said.trim(), &mut words);
        if words.is_empty() {
            return words;
        }
        let there = There { text: Some(authors.style.clone()), ..There::default() };
        self.in_text_style(&there, vec![json!({"t": "Para", "c": words})])
    }

    /// The name alone of an element, as a heading, over what is made of it:
    /// `unlisted` in no contents, as that of a contents itself is not.
    pub(crate) fn named(&self, section: &Section, unlisted: bool, out: &mut Vec<Value>) {
        let Some(name) = self.name(section) else { return };
        self.heading(section, name, out);
        let header = out.iter_mut().rev().find(|block| block["t"] == "Header");
        if let Some(classes) = header.and_then(|h| h["c"][1][1].as_array_mut()).filter(|_| unlisted) {
            // Pandoc leaves out of a contents only what has both.
            if !classes.iter().any(|class| class == "unnumbered") {
                classes.push("unnumbered".into());
            }
            classes.push("unlisted".into());
        }
    }

    fn heading(&self, section: &Section, (level, style, anchor, words): Printed, out: &mut Vec<Value>) {
        if let Some(mark) = style.filter(|style| !style.usual).and_then(|style| self.style_mark(style)) {
            out.push(mark);
        }
        let mut id = anchor.as_ref().and_then(|p| p["c"][0][0].as_str()).unwrap_or("").to_owned();
        // A contents on the web goes to every name.
        if let Some(element) = section.element.as_deref().filter(|_| id.is_empty() && self.extras.classes) {
            id = anchor_of(element);
        }
        // Where what reads the file numbers the names, one that has no number among the others is not to be given one.
        let mut classes: Vec<String> = Vec::new();
        if self.there(section.there).number.is_none() && !self.extras.written_numbers {
            classes.push("unnumbered".into());
        }
        if let Some(style) = style.filter(|_| self.extras.classes) {
            classes.push(name_class(&style.style));
        }
        out.push(json!({"t": "Header", "c": [level, [id, classes, []], words]}));
        // In LaTeX what comes after such a name is told that it is as usual again.
        if self.extras.flavour == Flavour::Latex && style.is_some_and(|style| !style.usual) {
            out.push(json!({"t": "RawBlock", "c": ["latex", super::latex::AS_USUAL]}));
        }
    }

    /// The name of an element as it is printed, with its number before it:
    /// how deep it stands, its style, its place and its words. The number
    /// stands alone where the name is not printed or there is none.
    fn name(&self, section: &Section) -> Option<Printed<'_>> {
        if section.level == 0 && self.there(section.there).number.is_none() && section.heading.is_none() {
            return None;
        }
        let x = &self.extras;
        let level = section.level.clamp(1, DEEPEST);
        let style = self.there(section.there).style.as_deref().map(|style| x.form.name(style));
        let line = self.beside_line(section.heading.as_deref().unwrap_or_default(), None);
        let words = self.said_elsewhere(section.element.as_deref(), true, self.inlines(line.content));
        let mut words = [line.before, words, line.after].concat();
        if style.is_some_and(|style| style.set.caps == Caps::Upper) && x.flavour == Flavour::Plain && !x.classes {
            upper(&mut words);
        }
        let number = self.there(section.there).number.as_ref().map(|n| n.whole.trim()).filter(|n| !n.is_empty());
        // Where nothing but the number is there it is written whatever else numbers the names.
        if let Some(number) = number.filter(|_| x.written_numbers || words.is_empty()) {
            let said = self.number_said(section, number);
            let span = json!({"t": "Span", "c": [["", ["header-section-number"], []], said]});
            let over = style.is_some_and(|style| style.number_over);
            // LaTeX has the number in a command, which says what is between the two where the name stands.
            let latex = x.flavour == Flavour::Latex;
            let between = if over && !latex { json!({"t": "LineBreak"}) } else { json!({"t": "Space"}) };
            let span = if latex {
                let tex = |tex: &str| json!({"t": "RawInline", "c": ["latex", tex]});
                json!({"t": "Span", "c": [attr(), [tex("\\headnumber{"), span, tex("}")]]})
            } else {
                span
            };
            if words.is_empty() { words.push(span) } else { words.splice(0..0, [span, between]).for_each(drop) }
        }
        if words.is_empty() || section.level == 0 {
            return None;
        }
        let anchor = section.element.as_deref().and_then(|id| x.anchor(id));
        Some((level, style, anchor, words))
    }

    /// The number before a name, on one line; the number alone in it is found by what says it elsewhere.
    fn number_said(&self, section: &Section, whole: &str) -> Vec<Value> {
        let words = |said: &str| {
            let mut words = Vec::new();
            tokens(&said.replace(' ', "\u{a0}"), &mut words);
            words
        };
        let own = self.there(section.there).number.as_ref().map(|n| n.number.trim()).filter(|own| !own.is_empty());
        let Some((at, own)) = own.and_then(|own| Some((whole.rfind(own)?, own))) else { return words(whole) };
        let mut out = words(&whole[..at]);
        out.extend(self.said_elsewhere(section.element.as_deref(), false, words(own)));
        out.extend(words(&whole[at + own.len()..]));
        // In one piece where nothing says it elsewhere.
        if out.iter().all(|word| word["t"] == "Str") { words(whole) } else { out }
    }

    /// A name that begins the first paragraph of its text, and ends with a full stop.
    fn run_in(&self, style: &Name, anchor: Option<Value>, mut words: Vec<Value>, body: &mut Vec<Value>) {
        let ends = matches!(words.last(), Some(v) if v["t"] == "Str"
            && v["c"].as_str().is_some_and(|s| s.ends_with(['.', '?', '!', ':'])));
        if !ends {
            words.push(json!({"t": "Str", "c": "."}));
        }
        // Formats that know nothing of classes must show the name too.
        let mut words = looked(words, &style.set);
        if let Some(anchor) = anchor {
            words.insert(0, anchor);
        }
        let classes = ["run-in".to_owned(), name_class(&style.style)];
        let lead = json!({"t": "Span", "c": [["", classes, []], words]});
        match body.first_mut() {
            Some(first) if first["t"] == "Para" => {
                let content = first["c"].as_array_mut().expect("a paragraph has content");
                content.splice(0..0, [lead, json!({"t": "Space"})]);
            }
            _ => body.insert(0, json!({"t": "Para", "c": [lead]})),
        }
    }

    /// What says before a name that it is in another style than most that
    /// stand as deep: in Word and Writer a remark, by which its style is
    /// given it when Pandoc has written the document, as Pandoc gives a name
    /// no other style than that of its level; in LaTeX a command of the
    /// document's own (`export/latex.rs`). The web has it by its class.
    fn style_mark(&self, style: &Name) -> Option<Value> {
        let (format, text) = match self.extras.flavour {
            Flavour::Docx => ("openxml", format!("<!--gk:name {}-->", style.word)),
            Flavour::Odt => ("opendocument", format!("<!--gk:name {}-->", style.word)),
            Flavour::Latex => ("latex", super::latex::name_command(style)),
            Flavour::Plain => return None,
        };
        Some(json!({"t": "RawBlock", "c": [format, text]}))
    }

    /// The text of an element in the style that its design gives the text
    /// there, where that is another than usual: in LaTeX a group around it,
    /// in Word and Writer a paragraph style, on the web a class.
    pub(crate) fn in_text_style(&self, there: &There, body: Vec<Value>) -> Vec<Value> {
        let x = &self.extras;
        let Some((id, style)) = there.text.as_ref().and_then(|id| x.form.texts.get_key_value(id)) else { return body };
        if body.is_empty() {
            return body;
        }
        match x.flavour {
            Flavour::Latex => {
                let (open, close) = super::latex::around(&style.word);
                let mut out = vec![json!({"t": "RawBlock", "c": ["latex", open]})];
                out.extend(body);
                out.push(json!({"t": "RawBlock", "c": ["latex", close]}));
                out
            }
            Flavour::Docx | Flavour::Odt => {
                vec![json!({"t": "Div", "c": [["", [], [["custom-style", style.word]]], body]})]
            }
            Flavour::Plain if x.classes => vec![json!({"t": "Div", "c": [["", [text_class(id)], []], body]})],
            Flavour::Plain => body,
        }
    }

    pub fn document(&self, doc: &Document, api_version: &[u32], meta: serde_json::Map<String, Value>) -> Value {
        let mut blocks = Vec::new();
        for s in &doc.sections {
            self.section(s, &mut blocks);
        }
        json!({
            "pandoc-api-version": api_version,
            "meta": meta,
            "blocks": blocks,
        })
    }
}

/// Where a page begins, before the breaks are settled.
const PAGE_BEGINS: &str = "gk-page-begins";
/// The break of a page on the web and in the e-book, where the style sheet breaks it.
pub(crate) const NEW_PAGE: &str = "gk-new-page";

/// The class of the names in a style, and that of a text in one, on the web and in the e-book.
pub(crate) fn name_class(style: &str) -> String {
    format!("gk-name-{}", label(style))
}

pub(crate) fn text_class(style: &str) -> String {
    format!("gk-text-{}", label(style))
}

/// Settles the breaks of the pages, which the converter left marked: one
/// break where two would stand one after the other, and none at the head
/// of the document, where Word and Writer would set an empty page.
pub(crate) fn settle_pages(blocks: &mut Vec<Value>, flavour: Flavour) {
    let begins = |v: &Value| v["t"] == "Div" && v["c"][0][1][0] == PAGE_BEGINS;
    if !blocks.iter().any(begins) {
        return;
    }
    // What prints nothing and may stand between two breaks.
    let silent = |v: &Value| super::made::is_bound(v);
    let all = std::mem::take(blocks);
    for (i, block) in all.iter().enumerate() {
        if !begins(block) {
            blocks.push(block.clone());
            continue;
        }
        let followed = all[i + 1..].iter().find(|b| !silent(b)).is_some_and(|next| !begins(next));
        let first = blocks.iter().all(silent);
        if followed && first && flavour == Flavour::Latex {
            // The document begins on a page already, whose head and foot are those of its first; the room is kept.
            blocks.push(json!({"t": "RawBlock", "c": ["latex", super::latex::PAGE_HEAD]}));
        }
        if !followed || first {
            continue;
        }
        match block["c"][1].as_array().filter(|b| !b.is_empty()) {
            Some(breaks) => blocks.extend(breaks.iter().cloned()),
            None => blocks.push(json!({"t": "Div", "c": [["", [NEW_PAGE], []], []]})),
        }
    }
}

/// The name of a kind as a class takes it: letters, digits, `-` and `_`, and
/// nothing else.
pub fn label(kind: &str) -> String {
    kind.chars().filter(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_')).take(80).collect()
}

/// The text of inlines in capitals, for what a look sets so where no style
/// can: scene headings, characters and transitions.
pub(super) fn upper(inlines: &mut [Value]) {
    for v in inlines.iter_mut() {
        if v["t"] == "Str" {
            if let Some(s) = v["c"].as_str() {
                v["c"] = Value::String(s.to_uppercase());
            }
        } else {
            // Emph, Strong and their like hold their inlines; a citation holds nothing to be set so.
            let holds = v["t"] != "Cite" && v["t"] != "Note" && v["t"] != "Code";
            if holds && let Some(inner) = v["c"].as_array_mut() {
                upper(inner);
            }
        }
    }
}

/// Inlines set as a look says, by what every kind of document knows:
/// italics, bold, small capitals, underlining. For where no style can carry
/// the look.
pub(super) fn looked(mut current: Vec<Value>, set: &Set) -> Vec<Value> {
    if set.caps == Caps::Small {
        current = vec![json!({"t": "SmallCaps", "c": current})];
    }
    if set.underline {
        current = vec![json!({"t": "Underline", "c": current})];
    }
    if set.bold {
        current = vec![json!({"t": "Strong", "c": current})];
    }
    if set.italic {
        current = vec![json!({"t": "Emph", "c": current})];
    }
    current
}

/// The font and the colour of a kind of words, where they are not the text's.
#[derive(Debug, Clone, PartialEq)]
struct Letters {
    font: Option<String>,
    /// The six digits, in small letters, without the sign before them.
    colour: Option<String>,
}

impl Letters {
    /// What opens a group of LaTeX in which the words are so set. The font
    /// only where LaTeX can take the fonts of the computer (LuaLaTeX and
    /// XeLaTeX) and has this one: else the words are in the document's
    /// font, and the document is set all the same. A name with a sign that
    /// LaTeX reads as its own is not given to it.
    fn latex(&self) -> String {
        let mut open = String::from("{");
        if let Some(font) = self.font.as_deref().filter(|f| !f.chars().any(|c| "#%&_^~$".contains(c))) {
            let _ =
                write!(open, "\\ifdefined\\IfFontExistsTF\\IfFontExistsTF{{{font}}}{{\\fontspec{{{font}}}}}{{}}\\fi ");
        }
        if let Some(hex) = &self.colour {
            let _ = write!(open, "\\color[HTML]{{{}}}", hex.to_ascii_uppercase());
        }
        open
    }
}

/// The name of the style that Word and Writer are given words in that have
/// a colour behind them: said by the colour, so that the same has the same
/// style wherever it stands. `Highlight FFE066`.
pub fn highlight_style(hex: &str) -> String {
    format!("Highlight {}", hex.to_ascii_uppercase())
}

/// The words of inlines as one string: for code, which holds its text as it stands.
pub(super) fn plain_of(inlines: &[Value]) -> String {
    let mut out = String::new();
    for v in inlines {
        match v["t"].as_str() {
            Some("Str") => out.push_str(v["c"].as_str().unwrap_or("")),
            Some("Space") => out.push(' '),
            Some("LineBreak") | Some("SoftBreak") => out.push('\n'),
            Some("Code") => out.push_str(v["c"][1].as_str().unwrap_or("")),
            _ => {
                if let Some(inner) = v["c"].as_array() {
                    out.push_str(&plain_of(inner));
                }
            }
        }
    }
    out
}

impl Converter<'_> {
    /// Inlines within their marks: italics and bold, the language of a
    /// passage, and the kinds of words.
    pub(super) fn wrap(&self, inner: Vec<Value>, marks: &std::collections::BTreeMap<String, Value>) -> Vec<Value> {
        self.wrap_words(inner, marks, [false; 2])
    }

    /// The same of words, which the words of their kind begin with or `ends` with: there stands what the look of the kind
    /// says that stands about them.
    fn wrap_words(
        &self,
        inner: Vec<Value>,
        marks: &std::collections::BTreeMap<String, Value>,
        ends: [bool; 2],
    ) -> Vec<Value> {
        let x = &self.extras;
        if inner.is_empty() {
            return inner;
        }
        let mut current = inner;
        // From the innermost outwards. The order is fixed, so that the same marks
        // always nest the same way.
        let language = marks.get("lang").and_then(|v| v.get("tag")).and_then(Value::as_str).map(str::trim);
        let language = language.filter(|l| !l.is_empty());
        for name in ["sub", "sup", "smallcaps", "strike", "underline", "code", "lang", "kind", "strong", "em", "link"] {
            let Some(value) = marks.get(name) else { continue };
            if value.is_null() || value == &Value::Bool(false) {
                continue;
            }
            let node = match name {
                "em" if x.form.text.underlined => json!({"t": "Underline", "c": current}),
                "em" => json!({"t": "Emph", "c": current}),
                "strong" => json!({"t": "Strong", "c": current}),
                "strike" => json!({"t": "Strikeout", "c": current}),
                "sup" => json!({"t": "Superscript", "c": current}),
                "sub" => json!({"t": "Subscript", "c": current}),
                "smallcaps" => json!({"t": "SmallCaps", "c": current}),
                "underline" => json!({"t": "Underline", "c": current}),
                // Code holds its letters as they stand, without marks within.
                "code" => json!({"t": "Code", "c": [attr(), plain_of(&current)]}),
                // The language of a passage, and nothing more: Word's w:lang, LaTeX's
                // \foreignlanguage, HTML's lang.
                "lang" => {
                    let Some(l) = language else { continue };
                    json!({"t": "Span", "c": [["", [], [["lang", l]]], current]})
                }
                "kind" => {
                    let kind = kind_in(marks).unwrap_or_default();
                    // The language of the passage holds, where it says one.
                    let lang = value.get("lang").and_then(Value::as_str).map(str::trim).filter(|l| !l.is_empty());
                    let lang = if language.is_some() { None } else { lang };
                    let info = x.kind(kind);
                    // Words of a kind that the document does not have are as those about them, in their language.
                    if info.is_none() && lang.is_none() {
                        continue;
                    }
                    let mut attrs: Vec<Value> = Vec::new();
                    if let Some(l) = lang {
                        attrs.push(json!(["lang", l]));
                    }
                    match x.flavour {
                        Flavour::Docx | Flavour::Odt => {
                            if let Some(i) = info.filter(|i| !i.style_of_words.is_empty()) {
                                attrs.push(json!(["custom-style", i.style_of_words]));
                            }
                        }
                        _ => {
                            if let Some(i) = info {
                                if i.set.caps == Caps::Upper {
                                    upper(&mut current);
                                }
                                current = looked(current, &i.set);
                                // Its font and its colour, where they are not the text's.
                                let text = &x.form.text.set;
                                let words = Letters {
                                    font: i.set.font_beside(text).map(str::to_owned),
                                    colour: i.set.colour_beside(text).map(str::to_ascii_lowercase),
                                };
                                if words.font.is_some() || words.colour.is_some() {
                                    current = self.letters_of(current, &words);
                                }
                            }
                        }
                    }
                    if let Some([before, after]) = info.map(|info| &info.about_words) {
                        let sign = |sign: &str| {
                            let mut words = Vec::new();
                            tokens(sign, &mut words);
                            words
                        };
                        if ends[0] {
                            current.splice(0..0, sign(before));
                        }
                        if ends[1] {
                            current.extend(sign(after));
                        }
                    }
                    if attrs.is_empty() && !x.classes {
                        continue;
                    }
                    json!({"t": "Span", "c": [["", [format!("gk-kind-{}", label(kind))], attrs], current]})
                }
                "link" => {
                    let href = value.get("href").and_then(Value::as_str).unwrap_or("");
                    if href.is_empty() || !safe_href(href) {
                        current = vec![json!({"t": "Span", "c": [attr(), current]})];
                        continue;
                    }
                    json!({"t": "Link", "c": [attr(), current, [href, ""]]})
                }
                _ => unreachable!(),
            };
            current = vec![node];
        }
        let mut out = self.grounded(current, marks);
        // Where they are a place that something points to, that is where the first of them begins.
        if let Some(anchor) = super::numbers::target_in(marks).and_then(|id| x.anchor(id)) {
            out.insert(0, anchor);
        }
        out
    }

    /// A citation with the marks of the words about it.
    fn cited(&self, citation: Value, marks: &std::collections::BTreeMap<String, Value>) -> Vec<Value> {
        let is = |name: &str| marks.get(name) == Some(&Value::Bool(true));
        let latex = self.extras.flavour == Flavour::Latex;
        let cited = match latex {
            // In italics it is told apart, for the filter that sets the titles in it upright.
            false if is("em") && !self.is_markdown() => {
                vec![json!({"t": "Span", "c": [["", ["gk-cited-em"], []], [citation]]})]
            }
            // What draws a line under words, or through them, takes it as a whole or not at all.
            true if is("underline") || is("strike") || is("em") && self.extras.form.text.underlined => {
                within("latex", "\\mbox{".into(), vec![citation], "}")
            }
            _ => vec![citation],
        };
        self.wrap(cited, &without_code(marks))
    }

    /// A formula with the marks of the words about it. Word and Writer take nothing from the words, and LaTeX no bold:
    /// what it can have of them the formula says itself.
    fn marked_formula(&self, tex: &str, marks: &std::collections::BTreeMap<String, Value>) -> Vec<Value> {
        let is = |name: &str| marks.get(name) == Some(&Value::Bool(true));
        let mut tex = self.formula(tex).into_owned();
        if matches!(self.extras.flavour, Flavour::Docx | Flavour::Odt) {
            for (name, command) in [("strong", "boldsymbol"), ("underline", "underline")] {
                if is(name) {
                    tex = format!("\\{command}{{{tex}}}");
                }
            }
        }
        let made = self.wrap(vec![json!({"t": "Math", "c": [{"t": "InlineMath"}, tex]})], &without_code(marks));
        if is("strong") && self.extras.flavour == Flavour::Latex {
            within("latex", "{\\boldmath ".into(), made, "}")
        } else {
            made
        }
    }

    /// Words in a font or a colour of their own, as their kind says: in LaTeX
    /// about the words; a page of the web and a book for e-readers have it by
    /// the kind's class, Word and Writer by its style.
    fn letters_of(&self, current: Vec<Value>, said: &Letters) -> Vec<Value> {
        match self.extras.flavour {
            Flavour::Latex => within("latex", said.latex(), current, "}"),
            _ => current,
        }
    }

    /// Words with the colour behind them that their writer gave them,
    /// about everything else that is said of them. Markdown has the
    /// words alone; Word and Writer are given them in a named style, which
    /// the pattern document is given (`export/word/styles.rs`, `export/writer/`).
    fn grounded(&self, current: Vec<Value>, marks: &std::collections::BTreeMap<String, Value>) -> Vec<Value> {
        let Some(hex) = crate::document::grounds::ground_of(marks).filter(|_| !current.is_empty()) else {
            return current;
        };
        let x = &self.extras;
        match x.flavour {
            // By a command of the document's own (`export/latex.rs`), which breaks with the line where LaTeX can.
            Flavour::Latex => within("latex", format!("\\gkground{{{}}}{{", hex.to_ascii_uppercase()), current, "}"),
            Flavour::Plain if x.classes => {
                let style = format!("background-color: #{hex}");
                vec![json!({"t": "Span", "c": [["", [], [["style", style]]], current]})]
            }
            Flavour::Docx | Flavour::Odt => {
                let name = highlight_style(&hex);
                x.highlights.borrow_mut().insert(hex);
                vec![json!({"t": "Span", "c": [["", [], [["custom-style", name]]], current]})]
            }
            Flavour::Plain => current,
        }
    }
}

/// What stands right beside each other in the same marks as one: Markdown has the same sign for where italics begin
/// and end, and `*a**b*` is not two words in italics.
fn joined(list: Vec<Value>) -> Vec<Value> {
    let mut out: Vec<Value> = Vec::with_capacity(list.len());
    for mut node in list {
        let is_marked =
            matches!(node["t"].as_str(), Some("Emph" | "Strong" | "Strikeout" | "Superscript" | "Subscript"));
        match out.last_mut() {
            Some(last) if is_marked && last["t"] == node["t"] => {
                let both = [last["c"].take(), node["c"].take()];
                last["c"] =
                    joined(both.into_iter().flat_map(|c| c.as_array().cloned().unwrap_or_default()).collect()).into();
            }
            _ => out.push(node),
        }
    }
    out
}

/// The kind that some marks say.
fn kind_in(marks: &std::collections::BTreeMap<String, Value>) -> Option<&str> {
    marks.get("kind")?.get("name")?.as_str().map(str::trim).filter(|kind| !kind.is_empty())
}

/// The marks of what is not words: as code only its letters would be left.
fn without_code(marks: &std::collections::BTreeMap<String, Value>) -> std::collections::BTreeMap<String, Value> {
    marks.iter().filter(|(name, _)| *name != "code").map(|(name, value)| (name.clone(), value.clone())).collect()
}

/// Inlines between two pieces that are written as they are.
pub(super) fn within(format: &str, open: String, inner: Vec<Value>, close: &str) -> Vec<Value> {
    let mut out = Vec::with_capacity(inner.len() + 2);
    out.push(json!({"t": "RawInline", "c": [format, open]}));
    out.extend(inner);
    out.push(json!({"t": "RawInline", "c": [format, close]}));
    out
}

pub fn meta_inlines(inlines: Vec<Value>) -> Value {
    json!({"t": "MetaInlines", "c": inlines})
}

pub fn meta_text(text: &str) -> Value {
    let mut out = Vec::new();
    tokens(text, &mut out);
    meta_inlines(out)
}

pub fn meta_string(text: &str) -> Value {
    json!({"t": "MetaString", "c": text})
}

pub fn meta_bool(value: bool) -> Value {
    json!({"t": "MetaBool", "c": value})
}

pub fn meta_list(items: Vec<Value>) -> Value {
    json!({"t": "MetaList", "c": items})
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::document::fixtures::*;

    fn converter(keys: &HashMap<String, String>) -> Converter<'_> {
        Converter { keys, language: Some("en-GB"), begins: PageBegins::default(), extras: Extras::default() }
    }

    #[test]
    fn links_that_would_run_are_left_out() {
        for href in ["https://example.org", "mailto:a@b.no", "doi:10.1/x", "#part", "notes.html", "a/b:c"] {
            assert!(safe_href(href), "{href}");
        }
        for href in
            ["javascript:alert(1)", " JavaScript:alert(1)", "java\tscript:x", "data:text/html,x", "file:///etc/passwd"]
        {
            assert!(!safe_href(href), "{href}");
        }
        let marks = |href: &str| std::collections::BTreeMap::from([("link".to_owned(), json!({ "href": href }))]);
        let text = || vec![json!({"t": "Str", "c": "here"})];
        let keys = HashMap::new();
        let c = converter(&keys);
        assert_eq!(c.wrap(text(), &marks("https://example.org"))[0]["t"], "Link");
        assert_eq!(c.wrap(text(), &marks("javascript:alert(1)"))[0]["t"], "Span");
    }

    #[test]
    fn locators() {
        let item = |locator: &str, label: Option<&str>| CiteItem {
            id: "r".into(),
            locator: Some(locator.into()),
            label: label.map(Into::into),
            ..Default::default()
        };
        assert_eq!(locator_token(&item("45", None), None).unwrap(), "{page 45}");
        assert_eq!(locator_token(&item("45–67", Some("page")), Some("nb")).unwrap(), "{side 45–67}");
        assert_eq!(locator_token(&item("3", Some("chapter")), Some("en-GB")).unwrap(), "{chapter 3}");
        assert_eq!(locator_token(&item("3", Some("chapter")), Some("nb")).unwrap(), "{kapittel 3}");
        assert_eq!(locator_token(&item("12–14", Some("line")), Some("de")).unwrap(), "{Zeile 12–14}");
        assert_eq!(locator_token(&item("mênis", Some("sub-verbo")), None).unwrap(), "{sub verbo mênis}");
        assert_eq!(locator_token(&item("a{b}", None), None).unwrap(), "{page ab}");
        assert_eq!(locator_token(&item("  ", None), None), None);
    }

    #[test]
    fn what_the_document_prints_of_a_work_it_does_not_have_is_in_its_language() {
        let keys = HashMap::new();
        let cited = [Inline::Citation {
            items: vec![CiteItem { id: "gone".into(), ..Default::default() }],
            mode: CiteMode::Normal,
            marks: Default::default(),
        }];
        let said = |language: Option<&str>| {
            let c = Converter { language, ..converter(&keys) };
            Value::Array(c.inlines(&cited))
        };
        assert_eq!(said(Some("en-GB")), json!([{"t": "Strong", "c": [{"t": "Str", "c": "[reference not found]"}]}]));
        assert_eq!(said(Some("nb")), json!([{"t": "Strong", "c": [{"t": "Str", "c": "[fant ikke referansen]"}]}]));
        assert_eq!(said(Some("nn-NO")), json!([{"t": "Strong", "c": [{"t": "Str", "c": "[fann ikkje referansen]"}]}]));
        // A language documents have no words in: English.
        assert_eq!(said(Some("xx")), said(None));
    }

    #[test]
    fn text_becomes_words_and_spaces() {
        let keys = HashMap::new();
        let c = converter(&keys);
        let out = c.inlines(&[text("A  wrath\u{a0}of *gods* "), marked(" and men ", &["em", "strong"]), text("!")]);
        assert_eq!(
            Value::Array(out),
            json!([
                {"t":"Str","c":"A"},{"t":"Space"},{"t":"Str","c":"wrath\u{a0}of"},{"t":"Space"},
                {"t":"Str","c":"*gods*"},{"t":"Space"},
                {"t":"Space"},
                {"t":"Emph","c":[{"t":"Strong","c":[{"t":"Str","c":"and"},{"t":"Space"},{"t":"Str","c":"men"}]}]},
                {"t":"Space"},
                {"t":"Str","c":"!"}
            ])
        );
    }

    #[test]
    fn a_tab_is_that_of_word_and_a_wide_space_where_there_is_none() {
        let keys = HashMap::new();
        let mut c = converter(&keys);
        let soup = json!({"t":"Str","c":"Soup"});
        let price = json!({"t":"Str","c":"90"});
        let list = [text("Soup\t90")];
        assert_eq!(Value::Array(c.inlines(&list)), json!([soup, {"t":"Str","c":"\u{2003}"}, price]));
        c.extras.flavour = Flavour::Docx;
        let tab = json!({"t":"RawInline","c":["openxml", "<w:r><w:tab/></w:r>"]});
        assert_eq!(Value::Array(c.inlines(&list)), json!([soup, tab, price]));
    }

    #[test]
    fn citations() {
        let keys: HashMap<String, String> = [("r1".to_owned(), "nagy1979".to_owned())].into();
        let c = converter(&keys);
        let items = vec![
            CiteItem {
                id: "r1".into(),
                locator: Some("3".into()),
                label: Some("chapter".into()),
                prefix: Some("see".into()),
                suffix: Some("and passim".into()),
                suppress_author: false,
            },
            CiteItem { id: "unknown".into(), ..Default::default() },
        ];
        let out = c.citation(&items, CiteMode::Normal).unwrap();
        assert_eq!(out["c"][0].as_array().unwrap().len(), 1);
        let first = &out["c"][0][0];
        assert_eq!(first["citationId"], "nagy1979");
        assert_eq!(first["citationPrefix"], json!([{"t":"Str","c":"see"}]));
        assert_eq!(
            first["citationSuffix"],
            json!([{"t":"Str","c":","},{"t":"Space"},{"t":"Str","c":"{chapter 3}"},{"t":"Space"},
                   {"t":"Str","c":"and"},{"t":"Space"},{"t":"Str","c":"passim"}])
        );
        assert_eq!(first["citationMode"]["t"], "NormalCitation");

        let intext = c.citation(&[CiteItem { id: "r1".into(), ..Default::default() }], CiteMode::Intext).unwrap();
        assert_eq!(intext["c"][0][0]["citationMode"]["t"], "AuthorInText");
        assert_eq!(intext["c"][0][0]["citationSuffix"], json!([]));

        // A citation of which nothing is found says so in the text.
        let none = c.inlines(&[cite("unknown", None)]);
        assert_eq!(none[0]["t"], "Strong");
    }

    /// A document in a design that says this over the plain one, and what writes it.
    fn formed(doc: &mut Document, said: Value) -> Extras {
        use glaukopis_pages::{Design, laid_over};
        let design = serde_json::from_value(laid_over(&Design::plain_said(), &said)).unwrap();
        let form = Form::of(doc, &design, &Default::default());
        Extras { form: Arc::new(form), written_numbers: true, ..Extras::default() }
    }

    fn section(level: u8, name: &str, words: &str) -> Section {
        Section {
            level,
            depth: level,
            heading: (!name.is_empty()).then(|| vec![text(name)]),
            blocks: if words.is_empty() { Vec::new() } else { vec![para(vec![text(words)])] },
            ..Section::default()
        }
    }

    #[test]
    fn names_that_run_in() {
        let keys = HashMap::new();
        let mut doc = Document {
            sections: vec![
                section(1, "One", "Text."),
                section(3, "Deep", "More."),
                section(3, "Deeper?", ""),
                section(2, "", "No heading."),
            ],
            ..Default::default()
        };
        let said = json!({"styles": {"heading-3": {"runIn": true, "weight": 700}}});
        let c = Converter { extras: formed(&mut doc, said), ..converter(&keys) };
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        let blocks = out["blocks"].as_array().unwrap();
        assert_eq!((&blocks[0]["t"], &blocks[0]["c"][0]), (&json!("Header"), &json!(1)));
        assert_eq!((&blocks[2]["t"], &blocks[2]["c"][0]["t"]), (&json!("Para"), &json!("Span")));
        assert_eq!(blocks[2]["c"][0]["c"][1], json!([{"t":"Strong","c":[{"t":"Str","c":"Deep"},{"t":"Str","c":"."}]}]));
        assert_eq!(blocks[2]["c"][2], json!({"t":"Str","c":"More."}));
        // One with no text of its own stands alone in its paragraph, and has no stop after a question.
        assert_eq!(blocks[3]["c"][0]["c"][1], json!([{"t":"Strong","c":[{"t":"Str","c":"Deeper?"}]}]));
        assert_eq!(blocks[4], json!({"t":"Para","c":[{"t":"Str","c":"No"},{"t":"Space"},{"t":"Str","c":"heading."}]}));
        assert_eq!(blocks.len(), 5);
    }

    #[test]
    fn chapters_counted_through_the_parts() {
        // Parts in roman; chapters counted on through the document, and their sections under them.
        let keys = HashMap::new();
        let names = [(1, "One"), (2, "Alpha"), (3, "Deep"), (2, "Beta"), (1, "Two"), (2, "Gamma"), (3, "Deeper")];
        let mut doc = Document {
            language: Some("en".into()),
            sections: names.iter().map(|(level, name)| section(*level, name, "")).collect(),
            ..Default::default()
        };
        let said = json!({
            "levels": ["part", "chapter", "section"],
            "parts": {
                "part": {"numbered": "always", "together": "over"},
                "chapter": {"numbered": "always"},
                "section": {"numbered": "always", "again": "chapter"}
            },
            "styles": {
                "heading-part": {"sign": "@part I"},
                "heading-chapter": {"sign": "1"},
                "heading-section": {"sign": "1.1"},
            }
        });
        let mut c = Converter { extras: formed(&mut doc, said), ..converter(&keys) };
        c.extras.targets = c.targets(&doc);
        let expected = ["I", "1", "1.1", "2", "II", "3", "3.1"];
        let number = |s: &Section| c.extras.targets[s.element.as_deref().unwrap()].number.clone().unwrap();
        assert_eq!(doc.sections.iter().map(number).collect::<Vec<_>>(), expected);
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        let blocks: Vec<&Value> = out["blocks"].as_array().unwrap().iter().filter(|b| b["t"] == "Header").collect();
        let written: Vec<&str> = blocks.iter().map(|b| b["c"][2][0]["c"][1][0]["c"].as_str().unwrap()).collect();
        assert_eq!(written, ["Part\u{a0}I", "1", "1.1", "2", "Part\u{a0}II", "3", "3.1"]);
        // The number of a part has a line of its own over its name.
        assert_eq!((&blocks[0]["c"][2][1]["t"], &blocks[1]["c"][2][1]["t"]), (&json!("LineBreak"), &json!("Space")));
    }

    #[test]
    fn an_image_in_a_cell_stands_in_it_in_every_kind_of_file() {
        use crate::document::{Cell, Table};
        let keys = HashMap::new();
        let image = |id: &str| Block::Figure {
            id: id.into(),
            file: String::new(),
            extension: "png".into(),
            name: "owl.png".into(),
            alt: String::new(),
            width: 50,
            align: None,
            wrap: Some(true),
        };
        let cell = |content: Vec<Block>| Cell { content, ..Default::default() };
        let said = Block::of_kind("caption", counted("Figure", "A bird"));
        let words =
            |words: &str| Block::paragraph(vec![Inline::Text { text: words.into(), marks: Default::default() }]);
        let rows = vec![
            vec![cell(vec![words("Seen"), image("f"), said]), cell(vec![words("An owl")])],
            vec![cell(vec![image("g")]), cell(vec![words("Another")])],
        ];
        let table = Block::Table(Table { id: "t".into(), rows, ..Default::default() });
        for flavour in [Flavour::Docx, Flavour::Odt, Flavour::Latex, Flavour::Plain] {
            let blocks = vec![table.clone(), words("After it.")];
            let mut doc =
                Document { sections: vec![Section { blocks, ..section(1, "One", "") }], ..Default::default() };
            let mut extras = formed(&mut doc, json!({}));
            extras.flavour = flavour;
            let c = Converter { extras, ..converter(&keys) };
            let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
            fn table_in(v: &Value) -> Option<&Value> {
                match v {
                    Value::Object(of) if of.get("t").is_some_and(|t| t == "Table") => Some(v),
                    Value::Object(of) => of.values().find_map(table_in),
                    Value::Array(of) => of.iter().find_map(table_in),
                    _ => None,
                }
            }
            let table = table_in(&out).unwrap();
            let cell = |row: usize| table["c"][4][0][3][row][1][0][4].to_string();
            // The file is not here, and what stands in its stead says so; the caption comes after it, in its cell.
            assert_eq!(out.to_string().matches("owl.png").count(), 2, "{flavour:?}");
            let first = cell(0);
            assert!(
                first.find("Seen") < first.find("owl.png") && first.find("owl.png") < first.find("bird"),
                "{first}"
            );
            assert!(cell(1).contains("owl.png") && c.extras.held().is_empty(), "{flavour:?}");
            // And the columns are told how wide they are, that of the images as wide as if both were alike.
            assert!(table["c"][2][0][1]["c"].as_f64().is_some_and(|wide| wide > 0.3), "{flavour:?}: {}", table["c"][2]);
        }
    }

    /// No design asks for it yet, as the pages cannot have it: it is kept for when they can.
    #[test]
    fn figures_that_are_gathered_leave_a_line_where_they_belong() {
        let keys = HashMap::new();
        let figure = Block::Figure {
            id: "f".into(),
            file: String::new(),
            extension: "png".into(),
            name: "owl.png".into(),
            alt: String::new(),
            width: 50,
            align: None,
            wrap: None,
        };
        // Called by the count in its caption, the line says that; one without a number says the name of its file.
        let blocks = loose(vec![captioned(figure, counted("Figure", "A bird"))]);
        let mut doc = Document { sections: vec![Section { blocks, ..section(1, "One", "") }], ..Default::default() };
        let mut extras = formed(&mut doc, json!({}));
        Arc::make_mut(&mut extras.form).figures.gathered = true;
        let c = Converter { extras, ..converter(&keys) };
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new()).to_string();
        assert!(out.contains("about") && !out.contains("owl"), "{out}");
        assert!(!c.extras.held().is_empty());
    }

    #[test]
    fn an_element_whose_name_is_not_printed_begins_its_page_where_it_has_text() {
        let keys = HashMap::new();
        let mut doc = Document {
            sections: vec![section(1, "With", "Words."), section(1, "Empty", ""), section(1, "After", "More.")],
            ..Default::default()
        };
        for s in &mut doc.sections {
            s.printed = Some(false);
        }
        let mut extras = formed(&mut doc, json!({"uses": {"level-1": {"page": "text"}}}));
        extras.flavour = Flavour::Latex;
        let page_break = json!({"t": "RawBlock", "c": ["latex", "\\clearpage"]});
        let begins = PageBegins { page: vec![page_break.clone()], ..PageBegins::default() };
        let c = Converter { extras, begins, ..converter(&keys) };
        let mut out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        assert!(!out.to_string().contains("Header"), "{out:#}");
        let mut blocks = out["blocks"].as_array_mut().map(std::mem::take).unwrap();
        settle_pages(&mut blocks, Flavour::Latex);
        // The first is on a page already, which keeps the room over what is at its head.
        assert_eq!(blocks[0]["c"][1], crate::export::latex::PAGE_HEAD);
        assert_eq!(blocks.iter().filter(|b| **b == page_break).count(), 1, "the empty element begins no page");
    }
}
