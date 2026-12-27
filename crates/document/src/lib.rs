//! A document as the interface hands it over, for its pages and for every
//! kind of file made of it.
//!
//! The interface walks the map: it follows the hierarchy, leaves out what is
//! excluded or loose, puts included maps in their place, and works out the
//! level of each heading. What arrives here is the document in order, as
//! sections of blocks. The shapes are those of `src/lib/api/text.ts`.
//!
//! Beside it is what whoever makes something of a document needs to know of it: the
//! kinds of paragraph and of parts there are, the numbers of its lines, and
//! the works it carries, as BibLaTeX writes them (`bib/`).

pub mod abbreviations;
pub mod beside;
pub mod bib;
pub mod breaks;
#[cfg(any(test, feature = "testing"))]
pub mod fixtures;
pub mod grounds;
pub mod kinds;
mod links;
mod numbers;
pub mod parts;
mod people;

use std::borrow::Cow;
use std::collections::BTreeMap;

use glaukopis_base::i18n;
use serde::{Deserialize, Serialize};

use bib::names::Person;
pub use kinds::OwnKind;
pub use links::safe_href;
pub use numbers::{Counted, Line, Mark, Shown, Stretch, lines_of, numbers, stretch_numbers, stretches};
pub use people::{affiliation_lines, joined, role_lines};

/// A word the document prints, in the language of the document; in English
/// where documents have no words in that language.
pub fn term(language: Option<&str>, id: &str) -> String {
    i18n::term(language, id).or_else(|| i18n::term(None, id)).unwrap_or_else(|| id.to_owned())
}

/// The language of some words, where it is said: by itself, or with their kind.
pub fn language_of(marks: &BTreeMap<String, serde_json::Value>) -> Option<&str> {
    let said = |mark: &str, name: &str| marks.get(mark)?.get(name)?.as_str().map(str::trim).filter(|l| !l.is_empty());
    said("lang", "tag").or_else(|| said("kind", "lang"))
}

#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct CiteItem {
    /// The id of the reference.
    pub id: String,
    pub locator: Option<String>,
    /// What the locator counts, as CSL names it. Absent for pages.
    pub label: Option<String>,
    pub prefix: Option<String>,
    pub suffix: Option<String>,
    pub suppress_author: bool,
}

#[derive(Debug, Clone, PartialEq, Deserialize, Serialize)]
#[serde(tag = "kind", rename_all = "lowercase")]
pub enum Inline {
    Text {
        text: String,
        /// The names of the marks: em, strong, smallcaps, sup, sub, strike, link.
        /// A mark with attributes has them as its value; one without has `true`.
        #[serde(default)]
        marks: BTreeMap<String, serde_json::Value>,
    },
    Citation {
        items: Vec<CiteItem>,
        #[serde(default)]
        mode: CiteMode,
        /// The marks it has, as words have them.
        #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
        marks: BTreeMap<String, serde_json::Value>,
    },
    /// Mathematics in the line, in the notation of TeX.
    Math {
        tex: String,
        /// The marks it has, as words have them.
        #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
        marks: BTreeMap<String, serde_json::Value>,
    },
    /// Words that point to something that stands in the document: a figure,
    /// an equation, or a part of it. What they say is what the document
    /// calls what they point to.
    CrossRef {
        /// The id of the figure or the equation, or of the element the part
        /// was made from.
        target: String,
        #[serde(default)]
        form: RefForm,
        /// The marks it has, as words have them.
        #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
        marks: BTreeMap<String, serde_json::Value>,
    },
    Footnote {
        content: Vec<Inline>,
        /// Where the note stands, when it is not where the design has notes.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        place: Option<NotePlace>,
    },
    Break,
    /// A reference mark: a verse of the Bible, a page of Stephanus, a
    /// number of Bekker. No part of the words; the design says how it is
    /// set.
    RefMark {
        label: String,
        /// The marks it has, as words have them.
        #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
        marks: BTreeMap<String, serde_json::Value>,
    },
    /// A name or a number that follows when what it says is another: the
    /// number of the page, the title, the name of the chapter, how many
    /// figures there have been.
    Field {
        says: Says,
        /// Of a name or a number of an element: which one, by the id of a level or
        /// of an other part, or by how deep its name stands (`1`) in a document with
        /// no levels; nothing for the one whose pages these are.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        of: Option<String>,
        /// How a count is written, by an example: `1`, `i`, `I`, `a`, `A`.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        written: Option<String>,
        /// Of a count, by which words in the text point to it. Of any other, by which what it says is told
        /// to who shows the text without its pages.
        #[serde(default, skip_serializing_if = "String::is_empty")]
        id: String,
        /// The marks it has, as words have them.
        #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
        marks: BTreeMap<String, serde_json::Value>,
        /// The words that go with it, right before it and right after it: they are printed only where it says
        /// something.
        #[serde(default, skip_serializing_if = "String::is_empty")]
        before: String,
        #[serde(default, skip_serializing_if = "String::is_empty")]
        after: String,
    },
    /// What the writer said of one line by hand, where lines are numbered:
    /// it stands at the start of the line, first in its paragraph or right
    /// after a line break. A number or label given by hand, from which the
    /// count goes on; `counted: false` for a line the count passes over;
    /// `hidden` for one that is counted and never shows its number, `shown`
    /// for one that always does; words in the margin, the annotation; the
    /// line's indent, for verse; and `continues` for a line that begins
    /// where the line before ended, as the second part of a line shared by
    /// two speakers. No part of the words.
    #[serde(rename = "linemark")]
    LineMark {
        #[serde(default, skip_serializing_if = "Option::is_none")]
        number: Option<String>,
        #[serde(default = "yes", skip_serializing_if = "is_true")]
        counted: bool,
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        hidden: bool,
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        shown: bool,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        margin: Option<String>,
        #[serde(default, skip_serializing_if = "is_zero")]
        indent: u32,
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        continues: bool,
    },
}

impl Inline {
    /// A citation of these works, with no marks.
    pub fn cites(items: Vec<CiteItem>, mode: CiteMode) -> Inline {
        Inline::Citation { items, mode, marks: BTreeMap::new() }
    }

    /// A formula in the line, with no marks.
    pub fn math(tex: impl Into<String>) -> Inline {
        Inline::Math { tex: tex.into(), marks: BTreeMap::new() }
    }

    /// A reference mark, with no marks.
    pub fn refmark(label: impl Into<String>) -> Inline {
        Inline::RefMark { label: label.into(), marks: BTreeMap::new() }
    }

    /// Words that point to what has this id, with no marks.
    pub fn refers(target: &str, form: RefForm) -> Inline {
        Inline::CrossRef { target: target.into(), form, marks: BTreeMap::new() }
    }

    /// A field that says this, and nothing more said of it.
    pub fn field(says: Says) -> Inline {
        Inline::Field {
            says,
            of: None,
            written: None,
            id: String::new(),
            marks: BTreeMap::new(),
            before: String::new(),
            after: String::new(),
        }
    }

    /// The same field, with words that go with it; anything else as it is.
    pub fn with_words(mut self, words: [&str; 2]) -> Inline {
        if let Inline::Field { before, after, .. } = &mut self {
            [*before, *after] = words.map(str::to_owned);
        }
        self
    }
}

/// What a field says.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Says {
    /// The number of the page that it stands on, and how many pages there are.
    Page,
    Pages,
    /// What is told of the document: its title and the rest, and where its first author is and how they are written to.
    /// Of these the subtitle, the author and where they are can be an element's own.
    Title,
    Subtitle,
    Author,
    Date,
    Place,
    Affiliation,
    Email,
    /// Of the document alone, as what it is known by where it is published.
    Publisher,
    Edition,
    Isbn,
    Doi,
    /// The name and the number of an element.
    Name,
    Number,
    /// How many there have been by now with the same standing before it in its paragraph.
    Count,
    /// Of a text that goes through boxes: the number of the page that the next of them is on, and the one before it.
    Next,
    Previous,
    /// The pages that the notes at the end which stand on the page are called on: the first and the last of them.
    Notes,
}

/// What words point by.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum RefForm {
    /// As it is called: "Figure 2", "(1)"; a part by its number, where the
    /// parts are numbered, and by its name where they are not.
    #[default]
    Full,
    /// By the number alone: "2", "1".
    Number,
    /// A part by its name.
    Name,
    /// By the number of the page it stands on. Where a document has no pages
    /// of ours, as in Word, it is called as in full.
    Page,
}

/// Where a note stands.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum NotePlace {
    /// At the foot of the page.
    Foot,
    /// At the end of the text.
    End,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum CiteMode {
    #[default]
    Normal,
    /// The author stands in the sentence: Nagy (1979).
    Intext,
}

#[derive(Debug, Clone, PartialEq, Deserialize, Serialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum Block {
    /// A paragraph of a kind: text, a line of verse, a speaker, an item of
    /// a list, the heading of a scene, or a kind of the writer's own. `name`
    /// is the id of the kind (`kinds.rs`), `text` where nothing is
    /// said. A paragraph is lines, parted by line breaks; what is said of
    /// one line by hand stands in a line mark at its start. `numbering`,
    /// `every`, `side` and `only` are the settings of the stretch it stands
    /// in: consecutive paragraphs with the same settings are numbered
    /// together, whatever their kinds. `new` begins a new run of its kind,
    /// where two runs of one kind stand together. `done` is said of a
    /// point to tick that is ticked, and nothing where it is not.
    Paragraph {
        #[serde(default = "text_kind")]
        name: String,
        /// Steps of indentation, of an item of a list or any paragraph indented.
        #[serde(default)]
        indent: u32,
        #[serde(default, skip_serializing_if = "Numbering::is_none")]
        numbering: Numbering,
        /// Every how many the numbers are shown; nothing for the design's.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        every: Option<u32>,
        /// The side the numbers stand on; nothing for the design's.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        side: Option<Side>,
        /// The one kind whose lines are counted, by its id; nothing for
        /// every kind that is counted.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        only: Option<String>,
        /// The number the count of the stretch begins from, taken up at its
        /// first counted line; nothing where the count begins at the first
        /// number given by hand.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        from: Option<String>,
        /// Begins a new run of its kind.
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        new: bool,
        /// A point to tick that is ticked.
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        done: bool,
        /// Of a caption: what a list of figures or of tables has for it, instead of what it says.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        short: Option<String>,
        content: Vec<Inline>,
    },
    /// A break of the page or of the column: what follows stands at the top
    /// of the next.
    Break { what: BreakKind },
    /// Two texts side by side: an original and its translation.
    Parallel { left: Vec<Block>, right: Vec<Block> },
    /// Mathematics on a line of its own, in the notation of TeX.
    Equation {
        /// By which words in the text point to it.
        #[serde(default)]
        id: String,
        tex: String,
        /// Where it stands, when not where the design has equations.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        align: Option<Stand>,
    },
    /// A table. Its caption is a paragraph before it (`kinds::caption_side`).
    Table(Table),
    /// Figures, tables and equations that stand beside each other, each with
    /// its captions among them.
    Row { items: Vec<Block> },
    /// A picture. Its caption is a paragraph after it, as that of an equation is.
    Figure {
        /// By which words in the text point to it.
        #[serde(default)]
        id: String,
        /// The file, by the SHA-256 of what it holds.
        file: String,
        /// The kind of file: png, jpg, svg.
        #[serde(default)]
        extension: String,
        /// What the file was called, for saying which is meant.
        #[serde(default)]
        name: String,
        /// What the picture shows, in words, for those who do not see it.
        #[serde(default)]
        alt: String,
        /// In hundredths of the width of the text.
        #[serde(default = "full_width")]
        width: u8,
        /// Where it stands, when not where the design has figures.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        align: Option<Stand>,
        /// Whether the text flows around it, when not as the design says.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        wrap: Option<bool>,
    },
}

#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(default)]
pub struct Table {
    /// By which words in the text point to it.
    pub id: String,
    pub rows: Vec<Vec<Cell>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub align: Option<Stand>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub wrap: Option<bool>,
    /// In hundredths of the width of the text; nought for as wide as it needs to be.
    pub width: u8,
}

/// A cell of a table.
#[derive(Debug, Clone, PartialEq, Deserialize, Serialize)]
#[serde(default)]
pub struct Cell {
    pub content: Vec<Block>,
    pub colspan: u16,
    pub rowspan: u16,
    /// Whether it is a heading of its column or its row.
    pub header: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub align: Option<Stand>,
}

impl Default for Cell {
    fn default() -> Self {
        Cell { content: Vec::new(), colspan: 1, rowspan: 1, header: false, align: None }
    }
}

impl Table {
    /// How many columns the table has: the most cells a row of it spans.
    pub fn columns(&self) -> usize {
        self.rows.iter().map(|row| row.iter().map(|c| c.colspan.max(1) as usize).sum()).max().unwrap_or(0)
    }

    /// The share of the width of the text that each column has, where the
    /// columns are given widths: when the table has been given one, when it
    /// holds more than fits in the room it has, or when `told` says that
    /// they must be. Nothing, where each column is as wide as what it
    /// holds. A column with an image is as wide as it would be were all alike.
    /// `room` is the share of the width of the text the table may take,
    /// `letters` how many of the letters in its cells go on a line of that, and
    /// `beside` how many would go in the room beside what is in a cell.
    pub fn widths(&self, room: f64, letters: f64, beside: f64, told: bool) -> Vec<f64> {
        fn length(blocks: &[Block], image: usize) -> usize {
            let mut longest = if blocks.iter().any(|b| matches!(b, Block::Figure { .. })) { image } else { 0 };
            walk(blocks, &mut |_| {}, &mut |line| {
                let here: usize = line
                    .iter()
                    .map(|i| match i {
                        // A capital is half as wide again as another letter.
                        Inline::Text { text, .. } => {
                            text.chars().map(|c| if c.is_uppercase() { 3 } else { 2 }).sum::<usize>().div_ceil(2)
                        }
                        Inline::Math { tex, .. } => tex.chars().count() / 2 + 1,
                        Inline::Citation { .. } => 14,
                        Inline::CrossRef { .. } => 8,
                        _ => 1,
                    })
                    .sum();
                longest = longest.max(here);
            });
            longest
        }
        let columns = self.columns();
        if columns == 0 {
            return Vec::new();
        }
        let mut longest = vec![0usize; columns];
        let image = (letters * room / columns as f64 - beside - 1.0).max(1.0) as usize;
        for row in &self.rows {
            let mut at = 0usize;
            for cell in row {
                let span = cell.colspan.max(1) as usize;
                if span == 1 && at < columns {
                    longest[at] = longest[at].max(length(&cell.content, image));
                }
                at += span;
            }
        }
        let room = room.clamp(0.1, 1.0);
        // No column is given less than four letters, below; so the table needs as much.
        let needed: f64 = longest.iter().map(|l| (*l).max(4) as f64 + 1.0 + beside).sum::<f64>() / letters.max(1.0);
        let whole = match self.width {
            0 if needed <= room && !told => return Vec::new(),
            // As wide as what it holds needs, and no wider than its room.
            0 => needed.clamp(0.05, room),
            w => (f64::from(w.min(100)) / 100.0).min(room),
        };
        // No column so narrow that a word does not fit, none so wide that the others have no room.
        let shares: Vec<f64> = longest.iter().map(|l| (*l).clamp(4, 60) as f64 + 1.0 + beside).collect();
        let sum: f64 = shares.iter().sum();
        shares.iter().map(|s| (s / sum * whole * 1000.0).round() / 1000.0).collect()
    }

    /// Whether an image stands in any of its cells.
    pub fn has_images(&self) -> bool {
        let is_image = |b: &Block| matches!(b, Block::Figure { .. });
        self.rows.iter().flatten().any(|cell| cell.content.iter().any(is_image))
    }

    /// How many rows at the top are headings: those whose cells all are.
    pub fn heading_rows(&self) -> usize {
        let count = self.rows.iter().take_while(|row| !row.is_empty() && row.iter().all(|c| c.header)).count();
        // A table of nothing but headings has none.
        if count == self.rows.len() { 0 } else { count }
    }
}

fn full_width() -> u8 {
    100
}

fn yes() -> bool {
    true
}

fn is_true(b: &bool) -> bool {
    *b
}

fn is_zero(n: &u32) -> bool {
    *n == 0
}

/// What a break breaks: the page, or the column.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum BreakKind {
    #[default]
    Page,
    Column,
}

/// How a stretch numbers its lines: not at all, counted from the first
/// number given by hand, or only by the numbers given.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Numbering {
    #[default]
    None,
    Counted,
    Given,
}

impl Numbering {
    pub fn is_none(&self) -> bool {
        *self == Numbering::None
    }
}

/// The side of the text the numbers of a stretch stand on.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Side {
    #[default]
    Left,
    Right,
}

impl Side {
    /// The other side: where the words in the margin stand.
    pub fn other(self) -> Side {
        match self {
            Side::Left => Side::Right,
            Side::Right => Side::Left,
        }
    }

    pub fn name(self) -> &'static str {
        match self {
            Side::Left => "left",
            Side::Right => "right",
        }
    }
}

/// Where something that stands by itself stands: a figure, a table, an equation.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Stand {
    Left,
    #[default]
    Center,
    Right,
}

fn text_kind() -> String {
    "text".to_owned()
}

impl Block {
    /// A paragraph of text.
    pub fn paragraph(content: Vec<Inline>) -> Block {
        Block::of_kind("text", content)
    }

    /// A paragraph of a kind, not numbered.
    pub fn of_kind(name: &str, content: Vec<Inline>) -> Block {
        Block::Paragraph {
            name: name.to_owned(),
            indent: 0,
            numbering: Numbering::None,
            every: None,
            side: None,
            only: None,
            from: None,
            new: false,
            done: false,
            short: None,
            content,
        }
    }

    /// The same paragraph, numbered as said; any other block as it is.
    pub fn numbered(mut self, how: Numbering, step: Option<u32>, on: Option<Side>) -> Block {
        if let Block::Paragraph { numbering, every, side, .. } = &mut self {
            *numbering = how;
            *every = step;
            *side = on;
        }
        self
    }

    /// The same paragraph, counting the lines of one kind only.
    pub fn counting_only(mut self, kind: &str) -> Block {
        if let Block::Paragraph { only, .. } = &mut self {
            *only = Some(kind.to_owned());
        }
        self
    }

    /// The same paragraph, its stretch counting from the number given.
    pub fn counting_from(mut self, number: &str) -> Block {
        if let Block::Paragraph { from, .. } = &mut self {
            *from = Some(number.to_owned());
        }
        self
    }

    /// The same paragraph, indented so many steps.
    pub fn indented(mut self, steps: u32) -> Block {
        if let Block::Paragraph { indent, .. } = &mut self {
            *indent = steps;
        }
        self
    }

    /// The same paragraph, beginning a new run of its kind.
    pub fn begins_run(mut self) -> Block {
        if let Block::Paragraph { new, .. } = &mut self {
            *new = true;
        }
        self
    }

    /// The same paragraph, ticked or not, as a point to tick is.
    pub fn ticked(mut self, ticked: bool) -> Block {
        if let Block::Paragraph { done, .. } = &mut self {
            *done = ticked;
        }
        self
    }

    /// The same paragraph, with what a list has for it as a caption.
    pub fn shortened(mut self, words: &str) -> Block {
        if let Block::Paragraph { short, .. } = &mut self {
            *short = Some(words.to_owned());
        }
        self
    }
}

#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Section {
    /// 1 for the sections directly under the title. 0 for text that stands
    /// before the first section.
    pub level: u8,
    /// The heading, or nothing when the name of the element is not printed.
    pub heading: Option<Vec<Inline>>,
    pub blocks: Vec<Block>,
    /// The element the section was made from, for finding it again.
    pub element: Option<String>,
    /// What the writer set the element as (*Set as*): a level or an other part
    /// of the design, by its id, which is never read as a word (`levels.md` of
    /// the typesetting). Where the design has no such id it does nothing.
    #[serde(rename = "as", skip_serializing_if = "Option::is_none")]
    pub as_: Option<String>,
    /// What the document type that it came with calls it, by which the boxes of the design name it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub given: Option<String>,
    /// Whether the element says its name is printed as a heading, which wins
    /// over what its level says; nothing where it says nothing.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub printed: Option<bool>,
    /// How deep the element stands in the tree of the document, whatever
    /// names there are: 1 directly under the element printed; nought where
    /// it is not said, and the level is read for it.
    #[serde(skip_serializing_if = "is_nought")]
    pub depth: u8,
    /// Of a kind the core makes, deeper down than the parts: what is made
    /// here is about what this says. The section's heading is
    /// the name over what is made, its blocks its own text after it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub made: Option<Made>,
    /// The names of the authors that the element's own Document properties
    /// say, in their order: none of those it would take from the document
    /// over it. Printed where the design puts them of the part or the division
    /// it is (`PartSaid::authors`), and nowhere else.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub authors: Vec<String>,
    /// Where the first of them is, and the subtitle that the element's own Document properties say.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub affiliation: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub subtitle: Option<String>,
    /// Where what a part made deeper down is about begins and ends, and
    /// which of them this section is: given as the document is prepared,
    /// never sent.
    #[serde(skip)]
    pub bounds: Bounds,
    /// What holds where it stands in a file of another program, by its
    /// number among what is settled as the document is prepared for one, 0 for nothing: never sent.
    #[serde(skip)]
    pub there: usize,
}

fn is_nought(n: &u8) -> bool {
    *n == 0
}

/// What a part the core makes deeper down than the parts is about:
/// the sections of everything printed of the element directly over
/// it, by where they stand in the list it stands in, from one up to
/// another; and that element's details, where it is no top of a list. Where
/// it is (the document itself, or a part), the details are the document's.
#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Made {
    pub of: (usize, usize),
    #[serde(skip_serializing_if = "Option::is_none")]
    pub about: Option<About>,
}

/// The details of an element that a title page, a half title or the
/// keywords print: its title, which is the title of its Document
/// properties or else its name, and the rest as the document has them there.
#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct About {
    pub title: Vec<Inline>,
    pub subtitle: Option<String>,
    pub contributors: Vec<Contributor>,
    pub date: Option<String>,
    pub keywords: Vec<String>,
}

impl About {
    /// The contributors of a role who have a name, in their order.
    pub fn in_role(&self, role: Role) -> impl Iterator<Item = &Contributor> {
        self.contributors.iter().filter(move |c| c.role == role && !c.name.trim().is_empty())
    }
}

/// Where what is made deeper down is about begins and ends, among the
/// sections, by the number each such part is given as a document is
/// prepared (`export/made.rs`): the stretches that begin after this
/// section's heading, those that end after its text, and the part this
/// section makes, where it makes one.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Bounds {
    pub opens: Vec<u32>,
    pub closes: Vec<u32>,
    pub made: Option<u32>,
}

impl Bounds {
    pub fn is_empty(&self) -> bool {
        self.opens.is_empty() && self.closes.is_empty() && self.made.is_none()
    }
}

impl Section {
    /// How deep it stands in the tree of the document.
    pub fn depth(&self) -> u8 {
        if self.depth > 0 { self.depth } else { self.level }
    }
}

/// An element of a kind of the catalogue among the direct children of the
/// element printed, in tree order: its text at level 0, its children from
/// level 1. Of a kind of what the core makes, it says where that is printed,
/// and its name is the heading over it.
#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Part {
    /// Whether the element says its name is printed as a heading, which wins
    /// over what its kind says; nothing where it says nothing.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub printed: Option<bool>,
    /// What the element is set as, by the id of an other part: one of the
    /// catalogue of parts, or of the writer's own.
    #[serde(rename = "as")]
    pub as_: String,
    /// The element the part was made from.
    pub element: Option<String>,
    /// The name of the element, which is the heading where the kind prints one.
    pub title: Vec<Inline>,
    pub sections: Vec<Section>,
    /// What holds where it stands, as of a section.
    #[serde(skip)]
    pub there: usize,
}

/// One thing of a document, in the order it is printed: a part, by where it
/// stands among the parts, or a run of the sections of the text, from one
/// up to another. The order is that of the tree.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Placed {
    Part(usize),
    Sections(usize, usize),
}

impl Part {
    /// The blocks of the part, its own text and its children's, without
    /// their headings: for a part that is set as a whole, as the abstract is.
    pub fn blocks(&self) -> Vec<Block> {
        self.sections.iter().flat_map(|s| s.blocks.iter().cloned()).collect()
    }

    /// The first figure of the part, as `(hash, extension)`: the picture of a cover.
    pub fn first_figure(&self) -> Option<(String, String)> {
        let mut found = None;
        for s in &self.sections {
            walk(
                &s.blocks,
                &mut |b| {
                    if found.is_none()
                        && let Block::Figure { file, extension, .. } = b
                    {
                        found = Some((file.clone(), extension.trim_start_matches('.').to_ascii_lowercase()));
                    }
                },
                &mut |_| {},
            );
            if found.is_some() {
                break;
            }
        }
        found
    }
}

/// What a person did for a document: wrote it, edited it, translated it, made
/// its images, or what the writer calls it ([`Contributor::called`]).
/// Stored as a word, so that other roles can come without changing the shape.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Role {
    #[default]
    Author,
    Editor,
    Translator,
    Illustrator,
    Other,
}

/// A person who had a part in a document, and which: all of them are one
/// list. An imported document's persons are its authors.
#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Contributor {
    pub role: Role,
    /// Of [`Role::Other`]: what it is in the writer's own words, *Photographer*,
    /// *foreword by*, which are printed as they are before the name.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub called: Option<String>,
    pub name: String,
    pub affiliation: Option<String>,
    pub email: Option<String>,
    pub orcid: Option<String>,
}

/// A reference as a project carries it.
#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct CarriedReference {
    pub id: String,
    pub key: String,
    #[serde(rename = "type")]
    pub entry_type: String,
    pub fields: BTreeMap<String, String>,
    pub names: BTreeMap<String, Vec<Person>>,
}

#[derive(Debug, Clone, Default, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Document {
    pub title: Vec<Inline>,
    pub subtitle: Option<String>,
    /// The persons of the document, each with their role, in their order.
    /// A document sent as it was before the roles, with `authors`, is read
    /// as one whose contributors are its authors.
    #[serde(alias = "authors")]
    pub contributors: Vec<Contributor>,
    /// Anonymized, in Document properties: nothing made of the
    /// document names a contributor ([`Document::for_readers`]), and its
    /// pictures go in without what they say of themselves.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub anonymous: bool,
    pub date: Option<String>,
    pub keywords: Vec<String>,
    /// BCP 47: en-GB, nb, de, el.
    pub language: Option<String>,
    /// What the file formats carry as metadata beyond the above: isbn,
    /// edition, publisher, place, doi, and the like, by those names.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub identifiers: BTreeMap<String, String>,
    /// The elements of a matter or cover kind among the direct children of
    /// the element printed, in tree order.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub parts: Vec<Part>,
    pub sections: Vec<Section>,
    /// What only boxes on its pages show, and is in none of its texts: elements in *Boxes*, or that stand under
    /// one that is not printed. Each stands `depth` 1 and `level` 0, with those under it after it, whose headings are from
    /// level 1. A file without pages has of it what is the same at the head
    /// or the foot of every page, and nothing else.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub boxed: Vec<Section>,
    /// The order the parts and the text are printed in, which is the order
    /// of the tree: a part where its element stands, and among the parts
    /// those of what the core makes, a title page, a table of contents, a
    /// bibliography, each printed where it stands and nowhere where there
    /// is none. Without it, a document made elsewhere than of a
    /// tree, the order is that of the template's contents.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub order: Option<Vec<Placed>>,
    /// The references the project carries for what is cited. The library's own
    /// entries are preferred to these where it has them.
    pub references: Vec<CarriedReference>,
    /// The kinds of paragraph and of words that are the writer's own, which
    /// the project carries, with what each is based on and how it differs.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub kinds: Vec<OwnKind>,
}

/// The identifiers by which one who has a document finds who wrote it.
const FOUND_BY: [&str; 4] = ["publisher", "edition", "isbn", "doi"];

impl Document {
    /// The document as readers are given it: where it is anonymized, with no
    /// contributor left in it, neither its own nor those of an element under
    /// it, which a title page deeper down would name; nor what it can be found
    /// by where it is published. Asked once, before
    /// anything is made of it, so that nothing written of it need ask
    /// whether it may name them.
    pub fn for_readers(&self) -> Cow<'_, Document> {
        if !self.anonymous {
            return Cow::Borrowed(self);
        }
        let mut doc = self.clone();
        doc.contributors.clear();
        doc.identifiers.retain(|name, _| !FOUND_BY.contains(&name.as_str()));
        let sections = doc.sections.iter_mut().chain(doc.parts.iter_mut().flat_map(|p| &mut p.sections));
        for section in sections.chain(&mut doc.boxed) {
            section.authors.clear();
            section.affiliation = None;
            if let Some(about) = section.made.as_mut().and_then(|made| made.about.as_mut()) {
                about.contributors.clear();
            }
        }
        Cow::Owned(doc)
    }

    /// The contributors of a role who have a name, in their order.
    pub fn in_role(&self, role: Role) -> impl Iterator<Item = &Contributor> {
        self.contributors.iter().filter(move |c| c.role == role && !c.name.trim().is_empty())
    }

    /// The authors who have a name, in their order.
    pub fn authors(&self) -> impl Iterator<Item = &Contributor> {
        self.in_role(Role::Author)
    }

    /// The editors who have a name, in their order.
    pub fn editors(&self) -> impl Iterator<Item = &Contributor> {
        self.in_role(Role::Editor)
    }

    /// The translators who have a name, in their order.
    pub fn translators(&self) -> impl Iterator<Item = &Contributor> {
        self.in_role(Role::Translator)
    }

    /// The illustrators who have a name, in their order.
    pub fn illustrators(&self) -> impl Iterator<Item = &Contributor> {
        self.in_role(Role::Illustrator)
    }

    /// Those with a name whose role is in the writer's own words, in their order.
    pub fn others(&self) -> impl Iterator<Item = &Contributor> {
        self.in_role(Role::Other)
    }
}

/// Goes through blocks and what they hold, in the order of the text: every
/// block is shown to `block`, and every line of text to `line`.
pub fn walk<'a>(list: &'a [Block], block: &mut dyn FnMut(&'a Block), line: &mut dyn FnMut(&'a [Inline])) {
    for b in list {
        block(b);
        match b {
            Block::Paragraph { content, .. } => line(content),
            Block::Parallel { left, right } => {
                walk(left, block, line);
                walk(right, block, line);
            }
            Block::Figure { .. } | Block::Equation { .. } | Block::Break { .. } => {}
            Block::Table(table) => {
                for row in &table.rows {
                    for cell in row {
                        walk(&cell.content, block, line);
                    }
                }
            }
            Block::Row { items } => walk(items, block, line),
        }
    }
}

/// Goes through some blocks as [`walk`] does, but for the notes to oneself, which are in no document.
pub fn walk_printed<'a>(
    list: &'a [Block],
    own: &[OwnKind],
    block: &mut dyn FnMut(&'a Block),
    line: &mut dyn FnMut(&'a [Inline]),
) {
    let draft = std::cell::Cell::new(false);
    walk(
        list,
        &mut |of| {
            draft.set(matches!(of, Block::Paragraph { name, .. } if kinds::is_draft(name, own)));
            block(of);
        },
        &mut |content| {
            if !draft.get() {
                line(content);
            }
        },
    );
}

/// The same to change what is gone through, block by block.
pub fn walk_mut(list: &mut [Block], block: &mut dyn FnMut(&mut Block)) {
    for b in list {
        block(b);
        match b {
            Block::Parallel { left, right } => {
                walk_mut(left, block);
                walk_mut(right, block);
            }
            Block::Table(table) => {
                for cell in table.rows.iter_mut().flatten() {
                    walk_mut(&mut cell.content, block);
                }
            }
            Block::Row { items } => walk_mut(items, block),
            Block::Paragraph { .. } | Block::Figure { .. } | Block::Equation { .. } | Block::Break { .. } => {}
        }
    }
}

impl Document {
    /// Goes through the document in the order of the text: the title, and
    /// of every section its heading and its blocks. What is written in a draft note is no line of it.
    pub fn walk<'a>(&'a self, block: &mut dyn FnMut(&'a Block), line: &mut dyn FnMut(&'a [Inline])) {
        line(&self.title);
        for s in self.all_sections() {
            if let Some(h) = &s.heading {
                line(h);
            }
            walk_printed(&s.blocks, &self.kinds, block, line);
        }
    }

    /// Every section, in the order of the text: those of the parts, then
    /// those of the body, and at last what only boxes show.
    pub fn all_sections(&self) -> impl Iterator<Item = &Section> {
        self.parts.iter().flat_map(|p| p.sections.iter()).chain(self.sections.iter()).chain(self.boxed.iter())
    }

    /// Whether the text flows around something, where the design has
    /// figures and tables as `figures` and `tables` say; and whether there
    /// are tables.
    pub fn flows_and_tables(&self, figures: (Stand, bool), tables: (Stand, bool)) -> (bool, bool) {
        let mut flows = false;
        let mut has_tables = false;
        let around = |usual: (Stand, bool), align: Option<Stand>, wrap: Option<bool>| {
            wrap.unwrap_or(usual.1) && align.unwrap_or(usual.0) != Stand::Center
        };
        fn rows<'a>(list: &'a [Block], out: &mut Vec<&'a Block>) {
            // What stands in a row stands beside others, and nothing flows around it.
            for b in list {
                if let Block::Row { items } = b {
                    out.extend(items.iter());
                }
            }
        }
        let mut in_rows: Vec<&Block> = Vec::new();
        for s in self.all_sections() {
            rows(&s.blocks, &mut in_rows);
        }
        self.walk(
            &mut |b| match b {
                Block::Table(t) => {
                    has_tables = true;
                    if !in_rows.iter().any(|r| std::ptr::eq(*r, b)) {
                        flows |= around(tables, t.align, t.wrap);
                    }
                }
                Block::Figure { align, wrap, .. } if !in_rows.iter().any(|r| std::ptr::eq(*r, b)) => {
                    flows |= around(figures, *align, *wrap);
                }
                _ => {}
            },
            &mut |_| {},
        );
        (flows, has_tables)
    }

    /// The files of the figures, each once, as `(hash, extension)`.
    pub fn figure_files(&self) -> Vec<(String, String)> {
        let mut out: Vec<(String, String)> = Vec::new();
        self.walk(
            &mut |b| {
                if let Block::Figure { file, extension, .. } = b {
                    let one = (file.clone(), extension.trim_start_matches('.').to_ascii_lowercase());
                    if !out.contains(&one) {
                        out.push(one);
                    }
                }
            },
            &mut |_| {},
        );
        out
    }

    /// The name of the file of a picture where a document names it, `<hash>.<extension>`; a drawing's is a PDF where
    /// the drawings are put beside the document as PDFs, as for LaTeX (`place_files` of `export/mod.rs`).
    pub fn figure_file_name(file: &str, extension: &str, drawings_as_pdf: bool) -> String {
        let extension = extension.trim_start_matches('.').to_ascii_lowercase();
        if drawings_as_pdf && extension == "svg" { format!("{file}.pdf") } else { format!("{file}.{extension}") }
    }

    /// The places that notes have been set to, one for each note that has
    /// been set to a place, in the order of the text.
    pub fn placed_notes(&self) -> Vec<NotePlace> {
        let mut out = Vec::new();
        self.walk(&mut |_| {}, &mut |line| {
            for i in line {
                if let Inline::Footnote { place: Some(place), content } = i
                    && !content.is_empty()
                {
                    out.push(*place);
                }
            }
        });
        out
    }

    /// The ids of all works cited, each once, in the order of first citation.
    pub fn cited(&self) -> Vec<String> {
        fn inlines(list: &[Inline], out: &mut Vec<String>) {
            for i in list {
                match i {
                    Inline::Citation { items, .. } => {
                        for item in items {
                            if !out.contains(&item.id) {
                                out.push(item.id.clone());
                            }
                        }
                    }
                    Inline::Footnote { content, .. } => inlines(content, out),
                    _ => {}
                }
            }
        }
        let mut out: Vec<String> = Vec::new();
        self.walk(&mut |_| {}, &mut |line| inlines(line, &mut out));
        out
    }

    pub fn title_plain(&self) -> String {
        plain(&self.title)
    }
}

pub fn plain(inlines: &[Inline]) -> String {
    let mut out = String::new();
    for i in inlines {
        match i {
            Inline::Text { text, .. } => out.push_str(text),
            Inline::Break => out.push(' '),
            _ => {}
        }
    }
    out.split_whitespace().collect::<Vec<_>>().join(" ")
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A kind of the writer's own that is based on the one for draft notes is as that is.
    #[test]
    fn a_work_that_is_cited_only_in_a_draft_note_is_not_cited() {
        let mut doc = Document::default();
        let cites = |id: &str| Block::paragraph(vec![fixtures::cite(id, None)]);
        let note = |kind: &str, id: &str| fixtures::kind(kind, vec![fixtures::cite(id, None)]);
        doc.kinds =
            serde_json::from_str(r#"[{"id": "k1", "name": "To do", "family": "paragraph", "basedOn": "draft"}]"#)
                .unwrap();
        let blocks = vec![note("draft", "r1"), cites("r2"), note("k1", "r3"), note("quote", "r4")];
        doc.sections.push(Section { blocks, ..Default::default() });
        assert_eq!(doc.cited(), ["r2", "r4"]);
    }

    /// A small table whose columns are told their widths, as Word is, has room in each for the longest of its words: in
    /// one with a column of three letters every column got less than it needs, and *High* was broken in two.
    #[test]
    fn no_column_that_is_told_its_width_is_narrower_than_what_it_holds() {
        let cell =
            |words: &str| Cell { content: vec![Block::paragraph(vec![fixtures::text(words)])], ..Default::default() };
        let row = |words: [&str; 3]| words.map(cell).to_vec();
        let table =
            Table { rows: vec![row(["Month", "High", "Low"]), row(["January", "3.4", "0.2"])], ..Default::default() };
        let (letters, beside) = (80.0, 2.5);
        let widths = table.widths(1.0, letters, beside, true);
        let has: Vec<f64> = widths.iter().map(|w| w * letters - beside).collect();
        // A capital is as wide as one letter and a half.
        assert!(has[0] >= 7.5 && has[1] >= 4.5 && has[2] >= 3.5, "{has:?}");
        assert!(widths.iter().sum::<f64>() < 0.35, "and the table no wider than it needs: {widths:?}");
    }

    #[test]
    fn the_contributors_are_read_with_their_roles_and_the_authors_of_before_as_authors() {
        let doc: Document = serde_json::from_str(
            r#"{"contributors": [{"role":"translator","name":"C. Translator"},{"name":"A. Scholar","affiliation":"Oslo"},
                                 {"role":"editor","name":" "},{"role":"editor","name":"B. Editor"}]}"#,
        )
        .unwrap();
        let names = |list: Vec<&Contributor>| list.iter().map(|c| c.name.clone()).collect::<Vec<_>>();
        assert_eq!(names(doc.authors().collect()), ["A. Scholar"], "a contributor is an author unless said otherwise");
        assert_eq!(names(doc.editors().collect()), ["B. Editor"], "one without a name is left out");
        assert_eq!(names(doc.translators().collect()), ["C. Translator"]);
        let before: Document = serde_json::from_str(r#"{"authors": [{"name":"A. Scholar"}]}"#).unwrap();
        assert_eq!(before.contributors, vec![Contributor { name: "A. Scholar".into(), ..Default::default() }]);
        assert_eq!(serde_json::to_value(Role::Translator).unwrap(), "translator");
        let other: Contributor =
            serde_json::from_str(r#"{"role":"other","called":"Foreword by","name":"D. One"}"#).unwrap();
        assert_eq!((other.role, other.called.as_deref()), (Role::Other, Some("Foreword by")));
    }

    #[test]
    fn reads_what_the_interface_sends() {
        let json = r#"{
          "title": [{"kind":"text","text":"Wrath","marks":{}}],
          "authors": [{"name":"A. Scholar","affiliation":"Oslo"}],
          "abstract": "Short.",
          "language": "nb",
          "identifiers": {"isbn": "978-0-00-000000-0"},
          "parts": [{"as":"dedication","element":"d","title":[{"kind":"text","text":"Dedication","marks":{}}],
                     "sections":[{"level":0,"heading":null,"blocks":[],"element":"d","as":"dedication"}]}],
          "sections": [
            {"level":1,"heading":[{"kind":"text","text":"One","marks":{"em":true}}],
             "blocks":[
               {"kind":"paragraph","content":[
                 {"kind":"text","text":"See ","marks":{"link":{"href":"https://example.org"}}},
                 {"kind":"citation","items":[{"id":"r1","locator":"45","label":"chapter","suppressAuthor":true}],"mode":"intext"},
                 {"kind":"footnote","content":[{"kind":"text","text":"n","marks":{}}]},
                 {"kind":"break"}]},
               {"kind":"paragraph","name":"speaker","numbering":"counted","every":5,"side":"right","content":[{"kind":"text","text":"Nurse","marks":{}}]},
               {"kind":"paragraph","name":"line","indent":0,"numbering":"counted","every":5,"side":"right","new":true,"content":[
                 {"kind":"linemark","number":"45","counted":false,"hidden":true,"margin":"ia.","indent":1},
                 {"kind":"text","text":"If only","marks":{}},
                 {"kind":"break"},
                 {"kind":"linemark"},
                 {"kind":"text","text":"the Argo","marks":{}}]},
               {"kind":"break","what":"column"}
             ]}
          ],
          "references": [{"id":"r1","key":"k","type":"book","fields":{"title":"T"},"names":{"author":[{"family":"F","given":"G"}]}}]
        }"#;
        let doc: Document = serde_json::from_str(json).unwrap();
        // The abstract is an element now; a request of before is read without it.
        assert_eq!(doc.identifiers["isbn"], "978-0-00-000000-0");
        assert_eq!(doc.parts[0].as_, "dedication");
        assert_eq!(doc.parts[0].sections[0].as_.as_deref(), Some("dedication"));
        assert_eq!(doc.sections[0].as_, None);
        assert_eq!(doc.cited(), vec!["r1"]);
        match &doc.sections[0].blocks[0] {
            Block::Paragraph { content, .. } => match &content[1] {
                Inline::Citation { items, mode, .. } => {
                    assert_eq!(*mode, CiteMode::Intext);
                    assert!(items[0].suppress_author);
                    assert_eq!(items[0].label.as_deref(), Some("chapter"));
                }
                other => panic!("{other:?}"),
            },
            other => panic!("{other:?}"),
        }
        let Block::Paragraph { name, indent, numbering, new, .. } = &doc.sections[0].blocks[0] else { panic!() };
        assert_eq!(
            (name.as_str(), *indent, *numbering, *new),
            ("text", 0, Numbering::None, false),
            "a paragraph is text unless it says otherwise"
        );
        let Block::Paragraph { name, numbering, every, side, .. } = &doc.sections[0].blocks[1] else { panic!() };
        assert_eq!(
            (name.as_str(), *numbering, *every, *side),
            ("speaker", Numbering::Counted, Some(5), Some(Side::Right))
        );
        let Block::Paragraph { name, new, content, .. } = &doc.sections[0].blocks[2] else { panic!() };
        assert_eq!((name.as_str(), *new), ("line", true));
        assert_eq!(
            content[0],
            Inline::LineMark {
                number: Some("45".into()),
                counted: false,
                hidden: true,
                shown: false,
                margin: Some("ia.".into()),
                indent: 1,
                continues: false
            }
        );
        assert_eq!(
            content[3],
            Inline::LineMark {
                number: None,
                counted: true,
                hidden: false,
                shown: false,
                margin: None,
                indent: 0,
                continues: false
            },
            "a mark that says nothing is counted"
        );
        assert_eq!(doc.sections[0].blocks[3], Block::Break { what: BreakKind::Column });
        // Written again, each says what it says and nothing more, as it was sent.
        let json = serde_json::to_string(&Block::paragraph(vec![])).unwrap();
        assert_eq!(json, r#"{"kind":"paragraph","name":"text","indent":0,"content":[]}"#);
        let json = serde_json::to_string(&doc.sections[0].blocks[2]).unwrap();
        assert!(
            json.starts_with(
                r#"{"kind":"paragraph","name":"line","indent":0,"numbering":"counted","every":5,"side":"right","new":true,"content":[{"kind":"linemark","number":"45","counted":false,"hidden":true,"margin":"ia.","indent":1},"#
            ),
            "{json}"
        );
        assert!(json.contains(r#"{"kind":"break"},{"kind":"linemark"},"#), "{json}");
        assert_eq!(serde_json::to_string(&doc.sections[0].blocks[3]).unwrap(), r#"{"kind":"break","what":"column"}"#);
        // A passage, which is no more, is not read.
        assert!(serde_json::from_str::<Block>(r#"{"kind":"passage","family":"verse","content":[]}"#).is_err());
    }

    #[test]
    fn works_cited_in_order_and_once() {
        assert_eq!(fixtures::sample().cited(), vec!["r1", "r2"]);
    }
}
