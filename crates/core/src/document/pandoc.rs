//! A document as a tree of the shape of Pandoc's own JSON, which Pandoc
//! reads without any guessing.
//!
//! Markdown would have to be escaped; this cannot be misread. Pandoc makes
//! every kind of document from it but the pages and the PDF: for those the
//! tree is made with what is Typst's own in it, and the core writes it as
//! Typst itself (`typst.rs`, record 0152), Pandoc making only the citations
//! in it and turning its formulas.

use std::cell::{Cell, RefCell};
use std::collections::{HashMap, HashSet};
use std::fmt::Write as _;

use serde_json::{Value, json};

use super::{Block, CiteItem, CiteMode, Document, Inline, NotePlace, Numbering, RefForm, Section};
use crate::formats::kinds::{self, KindInfo, Resolved};
use crate::formats::{Case, Equations, Figures, Length, RefMarks, Tables, Verse};
use crate::templates::kinds::PartInfo;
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

/// A level of heading that runs into the text that follows it, and its form.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct RunIn {
    pub level: u8,
    pub bold: bool,
    pub italic: bool,
}

/// What is written, as far as figures and equations must know: each kind
/// of document has its own way of setting a picture with its caption, and
/// of numbering an equation.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Flavour {
    Typst,
    Latex,
    /// For Word. What is set is named by styles, here and in the next.
    Docx,
    /// For Writer.
    Odt,
    #[default]
    Plain,
}

/// Figures and equations: how they are set, and what was met on the way.
#[derive(Debug, Default)]
pub struct Extras {
    pub flavour: Flavour,
    pub figures: Figures,
    pub tables: Tables,
    pub equations: Equations,
    /// The directory the files of the figures are in, as the document names it.
    pub files: String,
    /// The names of the files that are there, as `<hash>.<extension>`.
    pub present: HashSet<String>,
    /// Whether the format has the first paragraph after a heading begin
    /// further in, as those that follow it do.
    pub first_indented: bool,
    /// What can be pointed to, by its id.
    pub targets: HashMap<String, Pointed>,
    /// How each level of heading is numbered (ADR 0058), and whether the
    /// numbers are written into the headings, where the target would not
    /// number them so itself.
    pub numbering: Vec<Option<crate::formats::NumberStyle>>,
    /// Which levels are counted on through the document (ADR 0078).
    pub through: Vec<bool>,
    pub written_numbers: bool,
    /// How many headings of each level have been written, for their numbers.
    pub(super) counts: RefCell<Vec<u32>>,
    /// How wide the text is on the page, in points.
    pub text_width: f64,
    /// Text flows around something in the document.
    pub flows: bool,
    /// What is known of every kind of paragraph and of words: see `formats/kinds.rs`.
    pub kinds: HashMap<String, KindInfo>,
    /// Only the name of a section is being written: what it holds is set in
    /// the frames of its page, after which the page ends.
    pub name_alone: std::cell::Cell<bool>,
    /// Whether the format sets italics as underline.
    pub italics_underlined: bool,
    /// How the format sets reference marks.
    pub refmarks: RefMarks,
    /// How the layout shows the numbers of a numbered passage, where the passage does not say.
    pub verse: Verse,
    /// The step of an indent, by which lines and paragraphs are set in (ADR 0067).
    pub step: Length,
    /// The line last written that has words in it, of no speaker or
    /// direction, for a line that begins where it ended (ADR 0067); nothing
    /// at the start of a section.
    pub(super) line_before: RefCell<Option<super::passages::Before>>,
    /// Whether the document can carry the classes of kinds, as a page of the web can.
    pub classes: bool,
    /// The styles made for what is set by hand, as the document is written for Word or Writer.
    pub hand_styles: RefCell<HandStyles>,
    /// How many columns what is written stands in: those of a frame of a
    /// page whose text runs from part to part, nought outside one (ADR 0154).
    pub in_columns: Cell<u8>,
    /// Whether what is written stands within a block, in which Typst allows no break.
    pub(crate) contained: Cell<bool>,
    /// The section about to be written begins a page by *Each element on a
    /// new page* (ADR 0153), where it prints anything.
    pub opens: Cell<bool>,
    /// What has been given a place that can be gone to.
    anchored: RefCell<HashSet<String>>,
    /// How many pointers point to nothing that is in the document.
    astray: Cell<u32>,
    pub(super) figure: Cell<u32>,
    pub(super) table: Cell<u32>,
    pub(super) equation: Cell<u32>,
    /// How many frames and tables have been made to hold what stands together.
    pub(crate) frames: Cell<u32>,
    /// Figures that stand at the end of the document, in their order.
    pub(super) held: RefCell<Vec<Value>>,
    /// Tables that stand at the end of the document.
    pub(super) held_tables: RefCell<Vec<Value>>,
    /// The format the document is made with, as far as what is said of a
    /// figure or a table must know it: the text's look, and the looks of the
    /// captions (`formats::looks::caption`). Where it is not given, the
    /// format that says nothing, with the figures and the tables above.
    pub format: Option<Box<crate::formats::DocumentFormat>>,
    /// The names of figures whose files are not there.
    pub(super) absent: RefCell<Vec<String>>,
    /// What is made of each part made deeper down than the parts, by its
    /// number (record 0182, `export/made.rs`): written in its section's place.
    pub made: RefCell<HashMap<u32, Vec<Value>>>,
}

impl Extras {
    pub fn new(
        flavour: Flavour,
        figures: Figures,
        tables: Tables,
        equations: Equations,
        files: String,
        present: HashSet<String>,
    ) -> Self {
        Extras { flavour, figures, tables, equations, files, present, ..Default::default() }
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
    /// asked for: what stands twice in a document can be gone to once.
    pub(super) fn anchor(&self, id: &str) -> Option<Value> {
        let pointed = self.targets.get(id).filter(|p| p.pointed_to)?;
        if !self.anchored.borrow_mut().insert(id.to_owned()) {
            return None;
        }
        Some(json!({"t": "Span", "c": [[pointed.anchor, [], []], []]}))
    }
}

/// The kinds of what can be pointed to.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PointedKind {
    Figure,
    Table,
    Equation,
    Part,
}

/// Something that stands in the document and can be pointed to.
#[derive(Debug, Clone, PartialEq)]
pub struct Pointed {
    pub kind: PointedKind,
    /// Its number in the document, if it has one.
    pub number: Option<String>,
    /// Of a part: its heading.
    pub name: Vec<Inline>,
    /// The name of its place, for going there.
    pub anchor: String,
    /// Whether anything points to it.
    pub pointed_to: bool,
}

/// The name of the place of something, from its id.
fn anchor_of(id: &str) -> String {
    let safe: String = id.chars().map(|c| if c.is_ascii_alphanumeric() { c } else { '-' }).take(80).collect();
    format!("gk-to-{safe}")
}

/// Text as Typst takes it within square brackets: every character that
/// markup gives a meaning is escaped, among them `/` (`//` and `/*` begin a
/// comment), `~` (a no-break space) and `-` (`--` is a dash, `-?` a soft
/// hyphen).
pub(crate) fn typst_text(text: &str) -> String {
    let mut out = String::with_capacity(text.len() + 4);
    for c in text.chars() {
        if matches!(c, '\\' | '#' | '[' | ']' | '$' | '*' | '_' | '`' | '<' | '>' | '@' | '/' | '~' | '-') {
            out.push('\\');
        }
        out.push(c);
    }
    out
}

/// Where headings begin a page, and what a target writes to begin one (ADR 0057).
#[derive(Debug, Clone, Default)]
pub struct PageBegins {
    /// The levels of heading that begin a page, new or right-hand.
    pub levels: Vec<(u8, crate::formats::Begins)>,
    /// What begins a page where something was told to begin one, which
    /// makes the page an opener: a heading of such a level, a part on a page
    /// of its own. Empty where the document has no pages.
    pub opener: Vec<Value>,
    /// What begins a right-hand page for a heading; the opener's where empty.
    pub right: Vec<Value>,
}

impl PageBegins {
    /// What is written before a heading of the level.
    pub fn before(&self, level: u8) -> &[Value] {
        match self.levels.iter().find(|(l, _)| *l == level).map(|(_, b)| *b) {
            Some(crate::formats::Begins::RightPage) if !self.right.is_empty() => &self.right,
            Some(crate::formats::Begins::Page | crate::formats::Begins::RightPage) => &self.opener,
            _ => &[],
        }
    }
}

pub struct Converter<'a> {
    /// From the id of a reference to its key in the bibliography.
    pub keys: &'a HashMap<String, String>,
    pub language: Option<&'a str>,
    /// Levels of heading that run into the text that follows them.
    pub run_in: Vec<RunIn>,
    /// Where headings begin a page, and what begins it, where the document has pages.
    pub begins: PageBegins,
    /// A new page, nothing more, where the document has pages.
    pub page_break: Option<Value>,
    /// Headings deeper than this are printed at this level.
    pub deepest: u8,
    pub extras: Extras,
}

impl Converter<'_> {
    /// What can be pointed to in a document, with the numbers it has there.
    /// The order is that in which the document is written, and the numbers
    /// those that are given as it is written.
    pub fn targets(
        &self,
        doc: &Document,
        numbering: &[Option<crate::formats::NumberStyle>],
        through: &[bool],
    ) -> HashMap<String, Pointed> {
        fn inlines(list: &[Inline], to: &mut HashSet<String>) {
            for inline in list {
                match inline {
                    Inline::CrossRef { target, .. } => {
                        to.insert(target.clone());
                    }
                    Inline::Footnote { content, .. } => inlines(content, to),
                    _ => {}
                }
            }
        }
        struct Counted<'a> {
            /// Whether the format numbers pictures, where a picture says nothing of it.
            pictures: bool,
            /// Whether the format numbers tables, where a table says nothing of it.
            tables: bool,
            figure: u32,
            table: u32,
            equation: u32,
            found: HashMap<String, Pointed>,
            to: &'a mut HashSet<String>,
        }
        fn blocks(list: &[Block], c: &mut Counted) {
            for block in list {
                match block {
                    Block::Paragraph { content, .. } => inlines(content, c.to),
                    Block::Break { .. } => {}
                    Block::Parallel { left, right } => {
                        blocks(left, c);
                        blocks(right, c);
                    }
                    Block::Row { items } => blocks(items, c),
                    Block::Table(table) => {
                        inlines(&table.caption, c.to);
                        let number = table.numbered.unwrap_or(c.tables).then(|| {
                            c.table += 1;
                            c.table.to_string()
                        });
                        if !table.id.is_empty() {
                            c.found.entry(table.id.clone()).or_insert(Pointed {
                                kind: PointedKind::Table,
                                number,
                                name: Vec::new(),
                                anchor: anchor_of(&table.id),
                                pointed_to: false,
                            });
                        }
                        for row in &table.rows {
                            for cell in row {
                                blocks(&cell.content, c);
                            }
                        }
                    }
                    Block::Equation { id, tex, numbered, .. } => {
                        if tex.trim().is_empty() {
                            continue;
                        }
                        let number = numbered.then(|| {
                            c.equation += 1;
                            c.equation.to_string()
                        });
                        if !id.is_empty() {
                            c.found.entry(id.clone()).or_insert(Pointed {
                                kind: PointedKind::Equation,
                                number,
                                name: Vec::new(),
                                anchor: anchor_of(id),
                                pointed_to: false,
                            });
                        }
                    }
                    Block::Figure { id, caption, numbered, .. } => {
                        inlines(caption, c.to);
                        let number = numbered.unwrap_or(c.pictures).then(|| {
                            c.figure += 1;
                            c.figure.to_string()
                        });
                        if !id.is_empty() {
                            c.found.entry(id.clone()).or_insert(Pointed {
                                kind: PointedKind::Figure,
                                number,
                                name: Vec::new(),
                                anchor: anchor_of(id),
                                pointed_to: false,
                            });
                        }
                    }
                }
            }
        }

        let mut to = HashSet::new();
        let mut counted = Counted {
            pictures: self.extras.figures.numbered,
            tables: self.extras.tables.numbered,
            figure: 0,
            table: 0,
            equation: 0,
            found: HashMap::new(),
            to: &mut to,
        };
        // The numbers of the parts, as those who set the pages count them:
        // a heading counts on at its level, and begins the levels under it
        // anew, but for those counted on through the document (ADR 0078).
        let mut levels = [0u32; 6];
        for section in &doc.sections {
            if let Some(heading) = section.heading.as_deref().filter(|h| !h.is_empty() && section.level > 0) {
                inlines(heading, counted.to);
                let level = section.level.clamp(1, self.deepest.max(1)) as usize;
                let set_as_heading = !self.run_in.iter().any(|r| r.level as usize == level);
                let number = if set_as_heading {
                    crate::formats::count_heading(&mut levels, level - 1, through);
                    crate::formats::heading_number(&levels[..level], numbering, through)
                } else {
                    None
                };
                if let Some(id) = section.element.as_deref().filter(|id| !id.is_empty()) {
                    counted.found.entry(id.to_owned()).or_insert(Pointed {
                        kind: PointedKind::Part,
                        number,
                        name: heading.to_vec(),
                        anchor: anchor_of(id),
                        pointed_to: false,
                    });
                }
            }
            blocks(&section.blocks, &mut counted);
        }
        let mut found = counted.found;
        for (id, pointed) in found.iter_mut() {
            pointed.pointed_to = to.contains(id);
        }
        found
    }

    /// The words that point to something, as the document calls it.
    fn pointer(&self, target: &str, form: RefForm) -> Vec<Value> {
        let x = &self.extras;
        let mut words = Vec::new();
        let Some(pointed) = x.targets.get(target) else {
            x.astray.set(x.astray.get() + 1);
            tokens("[?]", &mut words);
            return vec![json!({"t": "Strong", "c": words})];
        };
        match pointed.kind {
            PointedKind::Figure | PointedKind::Table => {
                let (label, reference) = match pointed.kind {
                    PointedKind::Figure => (&x.figures.label, &x.figures.reference),
                    _ => (&x.tables.label, &x.tables.reference),
                };
                let called = if reference.trim().is_empty() { label } else { reference };
                let text = match (&pointed.number, form) {
                    (Some(n), RefForm::Number) => n.clone(),
                    (Some(n), _) if called.trim().is_empty() => n.clone(),
                    (Some(n), _) => format!("{}\u{a0}{n}", called.trim()),
                    // One that has no number is pointed to by what figures are called.
                    (None, _) => called.trim().to_owned(),
                };
                tokens(&text, &mut words);
            }
            PointedKind::Equation => {
                let text = match (&pointed.number, form) {
                    (Some(n), RefForm::Number) => n.clone(),
                    (Some(n), _) => format!("{}{n}{}", x.equations.before_number, x.equations.after_number),
                    (None, _) => String::new(),
                };
                tokens(&text, &mut words);
            }
            PointedKind::Part => match (&pointed.number, form) {
                (Some(n), RefForm::Full | RefForm::Number) => tokens(n, &mut words),
                // The words of the heading, without what points from it.
                _ => {
                    let plain: Vec<Inline> = pointed
                        .name
                        .iter()
                        .filter(|i| matches!(i, Inline::Text { .. } | Inline::Math { .. }))
                        .cloned()
                        .collect();
                    words = self.inlines(&plain);
                }
            },
        }
        if words.is_empty() {
            x.astray.set(x.astray.get() + 1);
            tokens("[?]", &mut words);
            return vec![json!({"t": "Strong", "c": words})];
        }
        match x.flavour {
            // In a document for a word processor a link is set in colour,
            // which a manuscript is not to have.
            Flavour::Docx | Flavour::Odt => words,
            _ => vec![json!({"t": "Link", "c": [attr(), words, [format!("#{}", pointed.anchor), ""]]})],
        }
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

    pub fn inlines(&self, list: &[Inline]) -> Vec<Value> {
        let mut out = Vec::new();
        for inline in list {
            match inline {
                Inline::Text { text, marks } => {
                    let mut inner = Vec::new();
                    tokens(text, &mut inner);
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
                    let wrapped = if inner.is_empty() { Vec::new() } else { self.wrap(inner, marks) };
                    out.extend(wrapped);
                    if !marks.is_empty() && trail {
                        out.push(json!({"t": "Space"}));
                    }
                }
                Inline::Citation { items, mode } => match self.citation(items, *mode) {
                    Some(c) => out.push(c),
                    None => out.push(json!({"t": "Strong", "c": [{"t": "Str", "c": super::term(self.language, "document-reference-not-found")}]})),
                },
                Inline::Math { tex } => {
                    if !tex.trim().is_empty() {
                        out.push(json!({"t": "Math", "c": [{"t": "InlineMath"}, tex.trim()]}));
                    }
                }
                Inline::CrossRef { target, form } => out.extend(self.pointer(target, *form)),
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
                Inline::RefMark { label } => self.refmark(label.trim(), &mut out),
                // What is said of a line stands beside it, where the paragraph is written.
                Inline::LineMark { .. } => {}
            }
        }
        out
    }

    /// A reference mark, as the format sets it (ADR 0039): raised, or in
    /// the margin where the kind of document has one. In Word and Writer it
    /// is raised, in a character style of its own that can be changed there.
    fn refmark(&self, label: &str, out: &mut Vec<Value>) {
        if label.is_empty() {
            return;
        }
        let margin = self.extras.refmarks == RefMarks::Margin;
        let mut words = Vec::new();
        tokens(label, &mut words);
        match self.extras.flavour {
            Flavour::Typst => {
                // The semicolon ends the call, whatever follows it.
                let call = json!({"t": "RawInline", "c": ["typst", format!("#gk-refmark({});", crate::formats::typst::string(label))]});
                // In the margin it takes no room in the line: a space before it goes after it, so that one is left.
                if margin && matches!(out.last(), Some(v) if v["t"] == "Space") {
                    out.pop();
                    out.push(call);
                    out.push(json!({"t": "Space"}));
                } else {
                    out.push(call);
                }
            }
            Flavour::Latex if margin => {
                out.push(json!({"t": "RawInline", "c": ["latex", "\\marginpar{\\footnotesize "]}));
                out.extend(words);
                out.push(json!({"t": "RawInline", "c": ["latex", "}"]}));
            }
            Flavour::Docx | Flavour::Odt => out.push(json!({"t": "Span", "c": [
                ["", ["refmark"], [["custom-style", "Reference Mark"]]],
                [{"t": "Superscript", "c": words}],
            ]})),
            _ => out.push(json!({"t": "Span", "c": [["", ["refmark"], []], [{"t": "Superscript", "c": words}]]})),
        }
    }

    /// A paragraph that follows a figure or an equation: it begins as the
    /// first paragraph under a heading does, in every kind of document.
    pub(super) fn paragraph_after(&self, mut inner: Vec<Value>) -> Value {
        match self.extras.flavour {
            Flavour::Latex if !self.extras.first_indented => {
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
        while at < list.len() {
            let block = &list[at];
            at += 1;
            let after = std::mem::replace(
                &mut set_off,
                matches!(block, Block::Equation { .. } | Block::Figure { .. } | Block::Table(_) | Block::Row { .. }),
            );
            match block {
                // The paragraphs that stand together, grouped as the document groups them.
                Block::Paragraph { .. } => {
                    let from = at - 1;
                    while matches!(list.get(at), Some(Block::Paragraph { .. })) {
                        at += 1;
                    }
                    self.paragraphs(&list[from..at], after, out);
                }
                Block::Break { what } => self.break_block(*what, out),
                Block::Parallel { left, right } => self.parallel(left, right, out),
                Block::Equation { .. } | Block::Figure { .. } | Block::Table(_) | Block::Row { .. } => {
                    // Where the text that flows around something must be
                    // given to it, it is the paragraphs of text that follow.
                    let mut around = Vec::new();
                    if self.takes_text(block) {
                        while let Some(Block::Paragraph { name, content, numbering: Numbering::None, .. }) =
                            list.get(at)
                            && name == "text"
                        {
                            let inner = self.inlines(content);
                            if !inner.is_empty() {
                                around.push(json!({"t": "Para", "c": inner}));
                            }
                            at += 1;
                            set_off = false;
                        }
                    }
                    self.set_off(block, around, out);
                }
            }
        }
    }

    /// The mark of the element a section was made from, in the Typst that
    /// sets the preview: metadata, of which nothing is set, with a label by
    /// which the place of the section on the pages is asked for afterwards
    /// (`export::typeset::places`). Nothing for the other formats, and
    /// nothing for a section that was made from no element.
    pub(crate) fn mark(&self, section: &Section) -> Option<Value> {
        if self.extras.flavour != Flavour::Typst {
            return None;
        }
        let id = label(section.element.as_deref()?);
        if id.is_empty() {
            return None;
        }
        Some(json!({"t": "RawBlock", "c": ["typst", format!("#metadata(\"{id}\") <{ELEMENT_LABEL}{id}>")]}))
    }

    /// What begins the page of a section of the level, where one is begun:
    /// by the level, or by each element beginning one (ADR 0153).
    pub(crate) fn begin(&self, level: u8) -> Vec<Value> {
        let by_level = self.begins.before(level);
        if !by_level.is_empty() {
            return by_level.to_vec();
        }
        match &self.page_break {
            Some(b) if self.extras.opens.get() => vec![b.clone()],
            _ => Vec::new(),
        }
    }

    /// Begins a page of its own, for a part that stands on one: an opener.
    /// What is written is settled when the whole document is (`settle_pages`).
    pub(crate) fn own_page_begins(&self, out: &mut Vec<Value>) {
        self.page_of_its_own(PAGE_BEGINS, self.begins.opener.clone(), out);
    }

    /// Ends the page of a part that stands on one of its own, after what is
    /// made of it and its text: what follows begins on the next. Where
    /// nothing is on the page (`blank`) it is a page all the same.
    pub(crate) fn own_page_ends(&self, blank: bool, out: &mut Vec<Value>) {
        if blank {
            let nothing = match self.extras.flavour {
                Flavour::Typst => Some(("typst", crate::formats::typst::NOTHING)),
                Flavour::Latex => Some(("latex", "\\null")),
                Flavour::Docx => Some(("openxml", "<w:p/>")),
                Flavour::Odt => Some(("opendocument", "<text:p text:style-name=\"Standard\"/>")),
                Flavour::Plain => None,
            };
            out.extend(nothing.map(|(format, text)| json!({"t": "RawBlock", "c": [format, text]})));
        }
        self.page_of_its_own(PAGE_ENDS, self.page_break.iter().cloned().collect(), out);
    }

    /// The web and the e-book know no page of the document's, but a printer
    /// and a reader of books have theirs: a class the style sheet breaks at.
    fn page_of_its_own(&self, class: &str, breaks: Vec<Value>, out: &mut Vec<Value>) {
        match self.extras.flavour {
            Flavour::Typst if self.extras.contained.get() => {}
            Flavour::Plain if !self.extras.classes => {}
            _ => out.push(json!({"t": "Div", "c": [["", [class], []], breaks]})),
        }
    }

    /// Writes a section: what is made of it where it holds a part made
    /// deeper down than the parts, else its heading and its text; with the
    /// marks of what the parts made deeper down are about where they begin,
    /// after its heading, and where they end, after its text (record 0182).
    pub fn section(&self, section: &Section, out: &mut Vec<Value>) {
        if section.bounds.is_empty() {
            return self.written(section, out);
        }
        let mut own = Vec::new();
        match section.bounds.made {
            Some(n) => {
                self.extras.line_before.borrow_mut().take();
                let own_page = section.there.part.as_ref().is_some_and(|info| info.own_page);
                if own_page {
                    self.own_page_begins(&mut own);
                }
                own.extend(self.mark(section));
                let before = own.len();
                own.extend(self.extras.made.borrow().get(&n).cloned().unwrap_or_default());
                self.blocks(&section.blocks, &mut own);
                if own_page {
                    self.own_page_ends(own.len() == before, &mut own);
                }
            }
            None => self.written(section, &mut own),
        }
        let at = match section.heading {
            Some(_) => own.iter().position(|b| b["t"] == "Header").map_or(0, |i| i + 1),
            None => 0,
        };
        own.splice(at..at, section.bounds.opens.iter().map(|n| crate::export::made::bound(true, *n)));
        own.extend(section.bounds.closes.iter().map(|n| crate::export::made::bound(false, *n)));
        out.extend(own);
    }

    fn written(&self, section: &Section, out: &mut Vec<Value>) {
        // A line at the start of a section begins where it begins: none stands before it.
        self.extras.line_before.borrow_mut().take();
        if let Some(kind) = section.kind.as_deref()
            && let Some(info) = section.there.part.as_deref()
        {
            return self.part_section(section, kind, info, out);
        }
        let heading = section.heading.as_ref().map(|h| self.inlines(h)).filter(|h| !h.is_empty());
        let level = section.level.clamp(1, self.deepest.max(1));
        let mut body = Vec::new();
        self.blocks(&section.blocks, &mut body);

        // The mark stands before the heading, and after the break of the
        // page before it, so that it is found on the page the section begins.
        let mut mark = self.mark(section);
        let run_in = self.run_in.iter().find(|r| r.level == level).copied();
        match (heading, run_in) {
            (Some(mut h), Some(form)) if section.level > 0 => {
                if let Some(place) = section.element.as_deref().and_then(|id| self.extras.anchor(id)) {
                    h.insert(0, place);
                }
                // The heading begins the first paragraph, in bold, and ends with a full stop.
                let ends = matches!(h.last(), Some(v) if v["t"] == "Str"
                    && v["c"].as_str().is_some_and(|s| s.ends_with(['.', '?', '!', ':'])));
                if !ends {
                    h.push(json!({"t": "Str", "c": "."}));
                }
                // Formats that know nothing of classes must show the heading too.
                if form.italic {
                    h = vec![json!({"t": "Emph", "c": h})];
                }
                if form.bold {
                    h = vec![json!({"t": "Strong", "c": h})];
                }
                let lead = json!({"t": "Span", "c": [["", ["run-in", format!("run-in-{level}")], []], h]});
                match body.first_mut() {
                    Some(first) if first["t"] == "Para" => {
                        let content = first["c"].as_array_mut().expect("a paragraph has content");
                        content.insert(0, json!({"t": "Space"}));
                        content.insert(0, lead);
                    }
                    _ => body.insert(0, json!({"t": "Para", "c": [lead]})),
                }
            }
            (Some(mut h), None) if section.level > 0 => {
                // The number of the heading, where the core writes it (ADR 0058).
                let number = {
                    let mut counts = self.extras.counts.borrow_mut();
                    let at = level as usize;
                    if counts.len() < 6 {
                        counts.resize(6, 0);
                    }
                    crate::formats::count_heading(&mut counts, at - 1, &self.extras.through);
                    crate::formats::heading_number(&counts[..at], &self.extras.numbering, &self.extras.through)
                };
                if self.extras.written_numbers
                    && let Some(n) = number
                {
                    let span = json!({"t": "Span", "c": [["", ["header-section-number"], []], [{"t": "Str", "c": n}]]});
                    h.splice(0..0, [span, json!({"t": "Space"})]);
                }
                out.extend(self.begin(level));
                out.extend(mark.take());
                let place = section.element.as_deref().and_then(|id| self.extras.anchor(id));
                let named = match place.as_ref().and_then(|p| p["c"][0][0].as_str()) {
                    Some(name) => json!([name, [], []]),
                    None => attr(),
                };
                out.push(json!({"t": "Header", "c": [level, named, h]}));
            }
            // An element whose name is not printed, or that has none, begins
            // its page where its level begins one all the same, where it has
            // text: an empty page is never made of it (ADR 0153).
            (None, _) if section.level > 0 && !body.is_empty() => {
                out.extend(self.begin(level));
            }
            _ => {}
        }
        out.extend(mark);
        out.extend(body);
    }

    /// A section made from an element of a kind that makes a document (ADR
    /// 0038), set by the kind's look at the level it stands at: its heading,
    /// where the look prints one, unnumbered; a page of its own, or a new
    /// page, where the look says so; its text in a block of the kind, which
    /// in Typst is a show rule on `<gk-part-ID>`, in LaTeX a group around
    /// it, in Word and Writer a paragraph style of the kind's name, and on
    /// the web and in the e-book a class `gk-part-ID`.
    fn part_section(&self, section: &Section, kind: &str, info: &PartInfo, out: &mut Vec<Value>) {
        let look = &info.look;
        let level = section.level.clamp(1, self.deepest.max(1));
        let heading = section
            .heading
            .as_ref()
            .filter(|_| section.printed.unwrap_or(look.heading))
            .map(|h| self.inlines(h))
            .filter(|h| !h.is_empty());
        if look.own_page {
            self.own_page_begins(out);
        } else if look.look.new_page {
            out.extend(self.begins.opener.iter().cloned());
        }
        out.extend(self.mark(section));
        let mut blank = heading.is_none();
        if let Some(h) = heading {
            let place = section.element.as_deref().and_then(|id| self.extras.anchor(id));
            let id = place.as_ref().and_then(|p| p["c"][0][0].as_str()).unwrap_or("").to_owned();
            out.push(json!({"t": "Header", "c": [level, [id, ["unnumbered"], []], h]}));
        }
        let mut body = Vec::new();
        // In Typst the text of a part stands in a block, and in LaTeX in a group.
        let contained = self.extras.contained.replace(matches!(self.extras.flavour, Flavour::Typst | Flavour::Latex));
        self.blocks(&section.blocks, &mut body);
        self.extras.contained.set(contained);
        blank &= body.is_empty();
        if !body.is_empty() {
            let class = format!("gk-part-{}", label(kind));
            match self.extras.flavour {
                Flavour::Typst => out.push(json!({"t": "Div", "c": [[class, [], []], body]})),
                Flavour::Latex => {
                    let text = self.extras.kinds.get("text").map(|t| &t.look);
                    let (open, close) = crate::export::latex::around_part(
                        look,
                        info.text_size,
                        text.map_or("", |t| &t.font),
                        text.map_or("", |t| &t.colour),
                    );
                    out.push(json!({"t": "RawBlock", "c": ["latex", open]}));
                    out.extend(body);
                    out.push(json!({"t": "RawBlock", "c": ["latex", close]}));
                }
                Flavour::Docx | Flavour::Odt => {
                    out.push(json!({"t": "Div", "c": [["", [class], [["custom-style", info.style]]], body]}))
                }
                Flavour::Plain => {
                    // In a look of its element's own the style sheet knows it by that too (`export::own_looks`).
                    let mut classes = vec![class];
                    if self.extras.classes {
                        classes.extend(section.there.look.map(crate::export::own_look));
                        // Where nothing breaks the page at a heading, the class does it.
                        if look.look.new_page && !look.own_page {
                            classes.push(BEGINS_PAGE.into());
                        }
                        if look.own_page {
                            classes.push(OWN_PAGE.into());
                        }
                    }
                    out.push(json!({"t": "Div", "c": [["", classes, []], body]}))
                }
            }
        }
        // Where only the name is written, what follows it in its frames ends the page.
        if look.own_page && !self.extras.name_alone.get() {
            self.own_page_ends(blank, out);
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

/// Where a part on a page of its own begins and ends, before the breaks are settled.
const PAGE_BEGINS: &str = "gk-page-begins";
const PAGE_ENDS: &str = "gk-page-ends";
/// The break of a page of its own on the web and in the e-book.
pub(crate) const NEW_PAGE: &str = "gk-new-page";
/// The class of the text of a part that begins a page, and of one that has its own.
pub(crate) const BEGINS_PAGE: &str = "gk-begins-page";
pub(crate) const OWN_PAGE: &str = "gk-own-page";

/// Settles the breaks about the parts on pages of their own, which the
/// converter left marked: one break where one such page ends and the next
/// begins, or a heading begins its page (`openers`), and none at the head
/// of the document or at its end, where Word and Writer would set an empty
/// page. Typst and LaTeX see to that themselves, and have every break: the
/// first of them says what the page is.
pub(crate) fn settle_pages(blocks: &mut Vec<Value>, flavour: Flavour, openers: &PageBegins) {
    fn which(v: &Value) -> Option<bool> {
        match v["c"][0][1][0].as_str().filter(|_| v["t"] == "Div")? {
            PAGE_BEGINS => Some(true),
            PAGE_ENDS => Some(false),
            _ => None,
        }
    }
    if !blocks.iter().any(|b| which(b).is_some()) {
        return;
    }
    let themselves = matches!(flavour, Flavour::Typst | Flavour::Latex);
    let opens = |v: &Value| {
        which(v) == Some(true)
            || openers.opener.first() == Some(v)
            || openers.right.first() == Some(v)
            || (flavour == Flavour::Plain && v["t"] == "Div" && v["c"][0][1][0] == NEW_PAGE)
    };
    // What prints nothing and may stand between two breaks.
    let silent = |v: &Value| crate::export::made::is_bound(v);
    let all = std::mem::take(blocks);
    for (i, block) in all.iter().enumerate() {
        let Some(begins) = which(block) else {
            blocks.push(block.clone());
            continue;
        };
        let needed = themselves
            || match begins {
                true => blocks.iter().any(|b| !silent(b)),
                false => all[i + 1..].iter().find(|b| !silent(b)).is_some_and(|next| !opens(next)),
            };
        if !needed {
            continue;
        }
        match block["c"][1].as_array().filter(|b| !b.is_empty()) {
            Some(breaks) => blocks.extend(breaks.iter().cloned()),
            None => blocks.push(json!({"t": "Div", "c": [["", [NEW_PAGE], []], []]})),
        }
    }
}

/// Whether a link may go into a document: to the web, to an address, or
/// within the document. Not `javascript:` and its like, which would run
/// where a web page made of the document is read.
fn safe_href(href: &str) -> bool {
    // As a browser reads it: without the spaces and the signs that are not written.
    let bare: String = href.chars().filter(|c| !c.is_ascii_control() && *c != ' ').collect();
    let Some((scheme, _)) = bare.split_once(':') else { return true };
    let is_scheme = scheme.chars().next().is_some_and(|c| c.is_ascii_alphabetic())
        && scheme.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '+' | '.' | '-'));
    !is_scheme || matches!(scheme.to_ascii_lowercase().as_str(), "http" | "https" | "mailto" | "ftp" | "doi")
}

/// What the label of the mark of an element begins with, in the Typst of
/// the preview: `#metadata("ID") <gk-el-ID>` stands before each section that
/// was made from an element, and is found again by `export::typeset::places`.
pub const ELEMENT_LABEL: &str = "gk-el-";

/// The name of a kind, or the id of an element, as a label of Typst or a
/// class takes it: letters, digits, `-` and `_`, and nothing else.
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
pub(super) fn looked(mut current: Vec<Value>, look: &Resolved) -> Vec<Value> {
    if look.case == Case::Smallcaps {
        current = vec![json!({"t": "SmallCaps", "c": current})];
    }
    if look.underline {
        current = vec![json!({"t": "Underline", "c": current})];
    }
    if look.bold {
        current = vec![json!({"t": "Strong", "c": current})];
    }
    if look.italic {
        current = vec![json!({"t": "Emph", "c": current})];
    }
    current
}

/// What is set by hand of words, in a box of rich text (ADR 0113), and
/// the ground of words, in any text (ADR 0116): each only where it is said
/// and is one. A name of a font without what could
/// end what it is written in, in any kind of document; a size letters can
/// have, to the half point; a colour of six digits.
#[derive(Debug, Clone, PartialEq)]
pub struct HandWords {
    pub font: Option<String>,
    pub size: Option<f64>,
    /// The six digits, in small letters, without the sign before them.
    pub colour: Option<String>,
    /// The colour behind the words, their ground (ADR 0116), as the colour
    /// is kept. Of the words of any text, and not of a box of rich text
    /// alone, as the rest here is.
    pub ground: Option<String>,
}

impl HandWords {
    /// What the marks of some words say by hand; nothing where they say none.
    pub fn of(marks: &std::collections::BTreeMap<String, Value>) -> Option<HandWords> {
        let family = marks.get("font").and_then(|v| v.get("family")).and_then(Value::as_str).map(str::trim);
        let font = family
            .filter(|f| {
                !f.is_empty()
                    && f.chars().count() <= 100
                    && !f.chars().any(|c| c.is_control() || "\"'\\{}<>;".contains(c))
            })
            .map(str::to_owned);
        let size = marks
            .get("size")
            .and_then(|v| v.get("pt"))
            .and_then(Value::as_f64)
            .filter(|pt| pt.is_finite() && (4.0..=400.0).contains(pt))
            .map(|pt| (pt * 2.0).round() / 2.0);
        let colour = marks
            .get("colour")
            .and_then(|v| v.get("value"))
            .and_then(Value::as_str)
            .filter(|c| c.len() == 7 && c.starts_with('#') && c[1..].chars().all(|d| d.is_ascii_hexdigit()))
            .map(|c| c[1..].to_ascii_lowercase());
        let ground = marks
            .get(super::grounds::GROUND)
            .and_then(|v| v.get("value"))
            .and_then(Value::as_str)
            .filter(|c| c.len() == 7 && c.starts_with('#') && c[1..].chars().all(|d| d.is_ascii_hexdigit()))
            .map(|c| c[1..].to_ascii_lowercase());
        let said = HandWords { font, size, colour, ground };
        (said.font.is_some() || said.size.is_some() || said.colour.is_some() || said.ground.is_some()).then_some(said)
    }

    /// As Typst's `text` takes it: `font: ("EB Garamond",), size: 20pt,
    /// fill: rgb("#a02020")`. One font is named: where it is not there,
    /// Typst sets the words in the document's.
    pub fn typst(&self) -> String {
        let mut said = Vec::new();
        if let Some(font) = &self.font {
            said.push(format!("font: ({},)", crate::formats::typst::string(font)));
        }
        if let Some(pt) = self.size {
            said.push(format!("size: {pt}pt"));
        }
        if let Some(hex) = &self.colour {
            said.push(format!("fill: rgb(\"#{hex}\")"));
        }
        said.join(", ")
    }

    /// What opens a group of LaTeX in which the words are so set. The font
    /// only where LaTeX can take the fonts of the computer (LuaLaTeX and
    /// XeLaTeX) and has this one: else the words are in the document's
    /// font, and the document is set all the same. A name with a sign that
    /// LaTeX reads as its own is not given to it.
    pub fn latex(&self) -> String {
        let mut open = String::from("{");
        if let Some(font) = self.font.as_deref().filter(|f| !f.chars().any(|c| "#%&_^~$".contains(c))) {
            let _ =
                write!(open, "\\ifdefined\\IfFontExistsTF\\IfFontExistsTF{{{font}}}{{\\fontspec{{{font}}}}}{{}}\\fi ");
        }
        if let Some(pt) = self.size {
            let _ = write!(open, "\\fontsize{{{pt}pt}}{{{}pt}}\\selectfont ", (pt * 12.0).round() / 10.0);
        }
        if let Some(hex) = &self.colour {
            let _ = write!(open, "\\color[HTML]{{{}}}", hex.to_ascii_uppercase());
        }
        open
    }

    /// The name of the style that Word and Writer are given the words in:
    /// said by what it sets, so that the same look has the same style
    /// wherever it stands, and of letters, digits and spaces alone, which
    /// both keep in a name as they are. `Rich text 20pt A02020 EB Garamond`.
    pub fn style_name(&self) -> String {
        // A ground alone is a highlight, in any text.
        if let (Some(hex), None, None, None) = (&self.ground, &self.font, self.size, &self.colour) {
            return format!("Highlight {}", hex.to_ascii_uppercase());
        }
        let mut name = String::from("Rich text");
        if let Some(pt) = self.size {
            let _ = write!(name, " {}pt", plain_number(pt));
        }
        if let Some(hex) = &self.colour {
            let _ = write!(name, " {}", hex.to_ascii_uppercase());
        }
        if let Some(hex) = &self.ground {
            let _ = write!(name, " on {}", hex.to_ascii_uppercase());
        }
        if let Some(font) = &self.font {
            let _ = write!(name, " {}", plain_words(font));
        }
        name
    }

    /// As a style of a page of the web says it.
    pub fn css(&self) -> String {
        let mut said = Vec::new();
        if let Some(font) = &self.font {
            said.push(format!("font-family: '{font}'"));
        }
        if let Some(pt) = self.size {
            said.push(format!("font-size: {pt}pt"));
        }
        if let Some(hex) = &self.colour {
            said.push(format!("color: #{hex}"));
        }
        if let Some(hex) = &self.ground {
            said.push(format!("background-color: #{hex}"));
        }
        said.join("; ")
    }
}

/// A number as a name of a style can hold it: `10 5` for 10.5.
fn plain_number(n: f64) -> String {
    format!("{}", (n * 100.0).round() / 100.0).replace('.', " ")
}

/// Words as a name of a style can hold them: their letters and digits, with single spaces between.
fn plain_words(text: &str) -> String {
    let kept: String = text.chars().map(|c| if c.is_alphanumeric() { c } else { ' ' }).collect();
    kept.split_whitespace().collect::<Vec<_>>().join(" ")
}

/// The name of the style that Word and Writer are given a paragraph in that
/// stands by hand: the style it would have had, and what was said of it.
/// `Rich text Body Text centred 1 5 lines before 6pt after 12pt`.
pub(super) fn hand_style_name(base: &str, hand: &super::Hand) -> String {
    use crate::formats::Align;
    let mut name = format!("Rich text {}", plain_words(base));
    if hand.heading().is_some() {
        name.push_str(" heading");
    }
    match hand.align() {
        Some(Align::Left) => name.push_str(" left"),
        Some(Align::Center) => name.push_str(" centred"),
        Some(Align::Right) => name.push_str(" right"),
        Some(Align::Justified) => name.push_str(" justified"),
        None => {}
    }
    if let Some(spacing) = hand.line_spacing() {
        let _ = write!(name, " {} lines", plain_number(f64::from(spacing)));
    }
    let lengths = [
        ("before", hand.space_before()),
        ("after", hand.space_after()),
        ("in", hand.indent_left()),
        ("in right", hand.indent_right()),
        ("first", hand.first_line()),
    ];
    for (word, length) in lengths {
        if let Some(length) = length {
            let _ = write!(name, " {word} {}", plain_words(&length.to_string().replace('.', " ")));
        }
    }
    name
}

/// The styles made for what is set by hand in a document (ADR 0113), by
/// their names: gathered as the document is written for Word or Writer,
/// and put into the pattern document afterwards, as the styles of the kinds
/// are.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct HandStyles {
    /// Of words: what each sets.
    pub words: std::collections::BTreeMap<String, HandWords>,
    /// Of paragraphs: the style each is based on, by its name in Word, and what it says by hand.
    pub paragraphs: std::collections::BTreeMap<String, (String, super::Hand)>,
}

/// The words of inlines as one string: for code, which holds its text as it stands.
fn plain_of(inlines: &[Value]) -> String {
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
    fn wrap(&self, inner: Vec<Value>, marks: &std::collections::BTreeMap<String, Value>) -> Vec<Value> {
        let x = &self.extras;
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
                "em" if x.italics_underlined => json!({"t": "Underline", "c": current}),
                "em" => json!({"t": "Emph", "c": current}),
                "strong" => json!({"t": "Strong", "c": current}),
                "strike" => json!({"t": "Strikeout", "c": current}),
                "sup" => json!({"t": "Superscript", "c": current}),
                "sub" => json!({"t": "Subscript", "c": current}),
                "smallcaps" => json!({"t": "SmallCaps", "c": current}),
                "underline" => json!({"t": "Underline", "c": current}),
                // Code holds its letters as they stand, without marks within.
                "code" => json!({"t": "Code", "c": [attr(), plain_of(&current)]}),
                // The language of a passage, and nothing more: Word's w:lang, Typst's
                // text(lang:), LaTeX's \foreignlanguage, HTML's lang.
                "lang" => {
                    let Some(l) = language else { continue };
                    json!({"t": "Span", "c": [["", [], [["lang", l]]], current]})
                }
                "kind" => {
                    let kind = value.get("name").and_then(Value::as_str).unwrap_or("").trim();
                    // The language of the passage holds, where it says one.
                    let lang = value.get("lang").and_then(Value::as_str).map(str::trim).filter(|l| !l.is_empty());
                    let lang = if language.is_some() { None } else { lang };
                    // What is marked for the eye alone is not in the document.
                    if kind == "highlight" || kind.is_empty() {
                        continue;
                    }
                    let info = x.kinds.get(kind);
                    let mut attrs: Vec<Value> = Vec::new();
                    if let Some(l) = lang {
                        attrs.push(json!(["lang", l]));
                    }
                    match x.flavour {
                        Flavour::Docx | Flavour::Odt => {
                            if let Some(i) = info
                                && !i.style.is_empty()
                            {
                                // A kind of paragraph that stands on words, a speaker in
                                // a line, has a character style beside its paragraph style.
                                if i.family == kinds::Family::Paragraph {
                                    attrs.push(json!(["custom-style", format!("{} Char", i.style)]));
                                } else {
                                    attrs.push(json!(["custom-style", i.style]));
                                }
                            }
                        }
                        _ => {
                            if let Some(i) = info {
                                if i.look.case == Case::Upper {
                                    upper(&mut current);
                                }
                                current = looked(current, &i.look);
                                // Its font and its colour, where they are not the text's, as words set by hand are.
                                let text = x.kinds.get("text").map(|t| &t.look);
                                let words = HandWords {
                                    font: i.look.font_beside(text.map_or("", |t| &t.font)).map(str::to_owned),
                                    size: None,
                                    colour: i
                                        .look
                                        .colour_beside(text.map_or("", |t| &t.colour))
                                        .map(str::to_ascii_lowercase),
                                    ground: None,
                                };
                                if words.font.is_some() || words.colour.is_some() {
                                    current = self.letters_of(current, &words);
                                }
                            }
                        }
                    }
                    // A word that is mentioned stands in the quotation marks of the language.
                    if kind == "mention" {
                        let (open, close) = kinds::quotes(self.language);
                        current.insert(0, json!({"t": "Str", "c": open}));
                        current.push(json!({"t": "Str", "c": close}));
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
        self.by_hand(current, marks)
    }

    /// Words in a font or a colour of their own, as their kind says: in
    /// Typst and LaTeX as words set by hand are; a page of the web and a book
    /// for e-readers have it by the kind's class, Word and Writer by its style.
    fn letters_of(&self, current: Vec<Value>, said: &HandWords) -> Vec<Value> {
        let around = |format: &str, open: String, close: &str| {
            let mut out = Vec::with_capacity(current.len() + 2);
            out.push(json!({"t": "RawInline", "c": [format, open]}));
            out.extend(current.iter().cloned());
            out.push(json!({"t": "RawInline", "c": [format, close]}));
            out
        };
        match self.extras.flavour {
            Flavour::Typst => around("typst", format!("#text({})[", said.typst()), "];"),
            Flavour::Latex => around("latex", said.latex(), "}"),
            _ => current,
        }
    }

    /// Words as they are set by hand, in a box of rich text (ADR 0113):
    /// their font, their size, their colour, about everything else that is
    /// said of them. In Typst and in LaTeX within what each has for it; on
    /// a page of the web and in a book for e-readers in a span with its
    /// style. Markdown has the words alone; Word and Writer are given them
    /// in named styles (`styled`).
    fn by_hand(&self, current: Vec<Value>, marks: &std::collections::BTreeMap<String, Value>) -> Vec<Value> {
        if current.is_empty() {
            return current;
        }
        let Some(said) = HandWords::of(marks) else { return current };
        let x = &self.extras;
        let around = |format: &str, open: String, close: &str| {
            let mut out = Vec::with_capacity(current.len() + 2);
            out.push(json!({"t": "RawInline", "c": [format, open]}));
            out.extend(current.iter().cloned());
            out.push(json!({"t": "RawInline", "c": [format, close]}));
            out
        };
        match x.flavour {
            // Ended, so that what follows is not read as more of it. The ground is about the words as they are set.
            Flavour::Typst => {
                let (mut open, mut close) = (String::new(), String::new());
                if let Some(hex) = &said.ground {
                    let _ = write!(open, "#highlight(fill: rgb(\"#{hex}\"))[");
                    close.push_str("];");
                }
                let text = said.typst();
                if !text.is_empty() {
                    let _ = write!(open, "#text({text})[");
                    close.insert_str(0, "];");
                }
                around("typst", open, &close)
            }
            // The ground by a command of the document's own (`export/latex.rs`), which breaks with the line where LaTeX can.
            Flavour::Latex => match &said.ground {
                Some(hex) => {
                    around("latex", format!("\\gkground{{{}}}{{{}", hex.to_ascii_uppercase(), said.latex()), "}}")
                }
                None => around("latex", said.latex(), "}"),
            },
            Flavour::Plain if x.classes => {
                vec![json!({"t": "Span", "c": [["", [], [["style", said.css()]]], current]})]
            }
            // In a style made for it, which the pattern document is given (`export/reference.rs`).
            Flavour::Docx | Flavour::Odt => {
                let name = said.style_name();
                x.hand_styles.borrow_mut().words.insert(name.clone(), said);
                vec![json!({"t": "Span", "c": [["", [], [["custom-style", name]]], current]})]
            }
            Flavour::Plain => current,
        }
    }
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

/// Several paragraphs of plain text, as the abstract is.
pub fn meta_blocks(text: &str) -> Value {
    let paragraphs: Vec<Value> = text
        .split("\n\n")
        .flat_map(|p| p.split('\n'))
        .map(str::trim)
        .filter(|p| !p.is_empty())
        .map(|p| {
            let mut inner = Vec::new();
            tokens(p, &mut inner);
            json!({"t": "Para", "c": inner})
        })
        .collect();
    json!({"t": "MetaBlocks", "c": paragraphs})
}

#[cfg(test)]
mod tests {
    use super::super::fixtures::*;
    use super::*;

    #[test]
    fn text_for_typst_is_inert() {
        assert_eq!(typst_text("Figures // Plates"), "Figures \\/\\/ Plates");
        assert_eq!(typst_text("Tables ~ 1--2 /* x"), "Tables \\~ 1\\-\\-2 \\/\\* x");
        assert_eq!(typst_text("#[a]"), "\\#\\[a\\]");
    }

    fn converter(keys: &HashMap<String, String>) -> Converter<'_> {
        Converter {
            keys,
            language: Some("en-GB"),
            run_in: vec![],
            begins: PageBegins::default(),
            page_break: None,
            deepest: 6,
            extras: Extras::default(),
        }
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
    fn reference_marks_are_set_as_the_format_says() {
        let keys = HashMap::new();
        let mut c = converter(&keys);
        let mark = |label: &str| Inline::RefMark { label: label.into() };
        let line = [text("earth. "), mark("2"), text("And"), mark(" ")];
        // Raised, in a span that a page of the web or an e-book can style.
        assert_eq!(
            Value::Array(c.inlines(&line)),
            json!([{"t":"Str","c":"earth."},{"t":"Space"},
                {"t":"Span","c":[["",["refmark"],[]],[{"t":"Superscript","c":[{"t":"Str","c":"2"}]}]]},
                {"t":"Str","c":"And"}])
        );
        // In Word and Writer, by a character style of its own.
        c.extras.flavour = Flavour::Docx;
        assert_eq!(c.inlines(&line)[2]["c"][0][2], json!([["custom-style", "Reference Mark"]]));
        // In Typst by the opening of the document; in the margin it takes the space before it after it.
        c.extras.flavour = Flavour::Typst;
        assert_eq!(c.inlines(&line)[2], json!({"t":"RawInline","c":["typst","#gk-refmark(\"2\");"]}));
        c.extras.refmarks = RefMarks::Margin;
        let out = c.inlines(&line);
        assert_eq!(out[1], json!({"t":"RawInline","c":["typst","#gk-refmark(\"2\");"]}));
        assert_eq!(out[2], json!({"t":"Space"}));
        // In LaTeX in the margin, or raised.
        c.extras.flavour = Flavour::Latex;
        let out = c.inlines(&line);
        assert_eq!(out[2], json!({"t":"RawInline","c":["latex","\\marginpar{\\footnotesize "]}));
        c.extras.refmarks = RefMarks::Raised;
        assert_eq!(c.inlines(&line)[2]["t"], "Span");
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

    #[test]
    fn headings_that_run_in() {
        let keys = HashMap::new();
        let mut c = converter(&keys);
        c.run_in = vec![RunIn { level: 3, bold: true, italic: false }];
        c.deepest = 3;
        let doc = Document {
            sections: vec![
                Section {
                    level: 1,
                    heading: Some(vec![text("One")]),
                    blocks: vec![para(vec![text("Text.")])],
                    element: None,
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
                Section {
                    level: 3,
                    heading: Some(vec![text("Deep")]),
                    blocks: vec![para(vec![text("More.")])],
                    element: None,
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
                Section {
                    level: 5,
                    heading: Some(vec![text("Deeper?")]),
                    blocks: vec![],
                    element: None,
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
                Section {
                    level: 2,
                    heading: None,
                    blocks: vec![para(vec![text("No heading.")])],
                    element: None,
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
            ],
            ..Default::default()
        };
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        let blocks = out["blocks"].as_array().unwrap();
        assert_eq!(blocks[0]["t"], "Header");
        assert_eq!(blocks[0]["c"][0], 1);
        assert_eq!(blocks[2]["t"], "Para");
        assert_eq!(blocks[2]["c"][0]["t"], "Span");
        assert_eq!(blocks[2]["c"][0]["c"][1], json!([{"t":"Strong","c":[{"t":"Str","c":"Deep"},{"t":"Str","c":"."}]}]));
        assert_eq!(blocks[2]["c"][2], json!({"t":"Str","c":"More."}));
        // Deeper than the deepest: at the deepest, which here runs in, alone in its paragraph.
        assert_eq!(blocks[3]["c"][0]["c"][1], json!([{"t":"Strong","c":[{"t":"Str","c":"Deeper?"}]}]));
        assert_eq!(blocks[4], json!({"t":"Para","c":[{"t":"Str","c":"No"},{"t":"Space"},{"t":"Str","c":"heading."}]}));
        assert_eq!(blocks.len(), 5);
    }

    #[test]
    fn chapters_counted_through_the_parts() {
        // Parts in roman; chapters counted on through the document, 1 to 6
        // through three parts, and their sections under them (ADR 0078).
        let keys = HashMap::new();
        let mut c = converter(&keys);
        c.deepest = 3;
        c.extras.numbering = vec![
            Some(crate::formats::NumberStyle::Roman),
            Some(crate::formats::NumberStyle::Arabic),
            Some(crate::formats::NumberStyle::Arabic),
        ];
        c.extras.through = vec![false, true, false];
        c.extras.written_numbers = true;
        let section = |level, name: &str| Section {
            level,
            heading: Some(vec![text(name)]),
            blocks: vec![],
            element: Some(name.to_lowercase()),
            kind: None,
            printed: None,
            depth: 0,
            ..Default::default()
        };
        let doc = Document {
            sections: vec![
                section(1, "One"),
                section(2, "Alpha"),
                section(3, "Deep"),
                section(2, "Beta"),
                section(2, "Gamma"),
                section(1, "Two"),
                section(2, "Delta"),
                section(3, "Deeper"),
                section(2, "Epsilon"),
                section(1, "Three"),
                section(2, "Zeta"),
            ],
            ..Default::default()
        };
        let expected = ["I", "1", "1.1", "2", "3", "II", "4", "4.1", "5", "III", "6"];
        let targets = c.targets(&doc, &c.extras.numbering, &c.extras.through);
        let pointed: Vec<String> =
            doc.sections.iter().map(|s| targets[s.element.as_deref().unwrap()].number.clone().unwrap()).collect();
        assert_eq!(pointed, expected);
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        let written: Vec<String> = out["blocks"]
            .as_array()
            .unwrap()
            .iter()
            .filter(|b| b["t"] == "Header")
            .map(|b| b["c"][2][0]["c"][1][0]["c"].as_str().unwrap().to_owned())
            .collect();
        assert_eq!(written, expected);
    }

    #[test]
    fn an_element_whose_name_is_not_printed_begins_its_page_where_it_has_text() {
        let keys = HashMap::new();
        let section = |id: &str, blocks: Vec<Block>| Section {
            level: 1,
            heading: None,
            blocks,
            element: Some(id.into()),
            ..Section::default()
        };
        let doc = Document {
            sections: vec![
                section("with-text", vec![para(vec![text("Words.")])]),
                section("empty", vec![]),
                section("after", vec![para(vec![text("More.")])]),
            ],
            ..Default::default()
        };
        let page_break = json!({"t": "RawBlock", "c": ["typst", "#pagebreak(weak: true)"]});
        let mut c = converter(&keys);
        c.extras.flavour = Flavour::Typst;
        c.begins = PageBegins {
            levels: vec![(1, crate::formats::Begins::Page)],
            opener: vec![page_break.clone()],
            right: vec![],
        };
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        let breaks = out["blocks"].as_array().unwrap().iter().filter(|b| **b == page_break).count();
        assert_eq!(breaks, 2, "the empty element begins no page: {out:#}");
        assert!(!out.to_string().contains("Header"), "{out:#}");
    }

    #[test]
    fn a_section_made_from_an_element_is_marked_for_typst_alone() {
        let keys = HashMap::new();
        let doc = Document {
            sections: vec![
                Section {
                    level: 1,
                    heading: Some(vec![text("One")]),
                    blocks: vec![para(vec![text("Text.")])],
                    element: Some("e1".into()),
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
                Section {
                    level: 2,
                    heading: Some(vec![text("Run")]),
                    blocks: vec![para(vec![text("In.")])],
                    element: Some("e2 <x>".into()),
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
                Section {
                    level: 0,
                    heading: None,
                    blocks: vec![para(vec![text("Bare.")])],
                    element: Some("e3".into()),
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
                Section {
                    level: 1,
                    heading: Some(vec![text("None")]),
                    blocks: vec![],
                    element: None,
                    kind: None,
                    printed: None,
                    depth: 0,
                    ..Default::default()
                },
            ],
            ..Default::default()
        };
        let mark = |id: &str| json!({"t": "RawBlock", "c": ["typst", format!("#metadata(\"{id}\") <gk-el-{id}>")]});
        let page_break = json!({"t": "RawBlock", "c": ["typst", "#pagebreak(weak: true)"]});

        let mut c = converter(&keys);
        c.extras.flavour = Flavour::Typst;
        c.run_in = vec![RunIn { level: 2, bold: true, italic: false }];
        c.begins = PageBegins {
            levels: vec![(1, crate::formats::Begins::Page)],
            opener: vec![page_break.clone()],
            right: vec![],
        };
        let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
        let blocks = out["blocks"].as_array().unwrap();
        // After the break of the page, before the heading.
        assert_eq!(blocks[0], page_break);
        assert_eq!(blocks[1], mark("e1"));
        assert_eq!(blocks[2]["t"], "Header");
        assert_eq!(blocks[3]["t"], "Para");
        // Before the paragraph a run-in heading begins; the id made safe.
        assert_eq!(blocks[4], mark("e2x"));
        assert_eq!(blocks[5]["c"][0]["t"], "Span");
        // Before the first block of a section without a heading.
        assert_eq!(blocks[6], mark("e3"));
        assert_eq!(blocks[7]["c"][0], json!({"t":"Str","c":"Bare."}));
        // None for a section made from no element.
        assert_eq!(blocks[8], page_break);
        assert_eq!(blocks[9]["t"], "Header");
        assert_eq!(blocks.len(), 10);

        for flavour in [Flavour::Latex, Flavour::Docx, Flavour::Odt, Flavour::Plain] {
            let mut c = converter(&keys);
            c.extras.flavour = flavour;
            let out = c.document(&doc, &[1, 23, 1], serde_json::Map::new());
            assert!(!out["blocks"].as_array().unwrap().iter().any(|b| b["t"] == "RawBlock"), "{flavour:?}");
        }
    }
}
