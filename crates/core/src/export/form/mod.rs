//! What the kinds of file that have no pages of ours are made by: one
//! column in the order of the tree, set as the design of the document says
//! (`crates/pages/src/read/design.rs`), and nothing that only a page of ours can have.
//!
//! The design is read once, in one place (`read.rs`), into what Word, Writer,
//! a page of the web, an e-book and LaTeX can all say: the page and what
//! stands at its head and foot, and for every kind of paragraph and of words
//! how it is set. Whoever writes a file asks this and nothing else how
//! anything looks. How the elements are called and numbered, and where they
//! begin a page, is told by the engine of the pages itself
//! ([`glaukopis_pages::told`]), so that it is the same in every kind of
//! file. All lengths are in points.

mod nearer;
mod read;
#[cfg(test)]
mod tests;
pub mod window;

pub use nearer::{DesignHeld, NearerSaid, laid};

use std::collections::{BTreeMap, HashMap};
use std::sync::OnceLock;

use super::choices::Choices;
use super::frames::Frame;
use super::on_pages::OnPages;
use crate::document::Inline;
pub use crate::document::Stand;
use crate::document::kinds::Family;
use crate::tr;
pub(crate) use glaukopis_pages::{Align, Begins, Caps};
use glaukopis_pages::{Flat, ForFiles, Listed, Written};

/// How a paragraph is set, or words in one.
#[derive(Debug, Clone, PartialEq)]
pub struct Set {
    /// The family of the font; empty for that of the text around, as words may have it.
    pub font: String,
    /// Nought for that of the text around.
    pub size: f64,
    /// From one line to the next.
    pub line: f64,
    pub bold: bool,
    pub italic: bool,
    pub underline: bool,
    pub strike: bool,
    pub caps: Caps,
    /// `#rrggbb`; empty for that of the text around.
    pub colour: String,
    /// The colour behind it, `#rrggbb`: of a paragraph that of its ground, one that shades its first.
    pub ground: Option<String>,
    pub border: Option<Border>,
    /// Between the text and the edge of its ground or its border.
    pub inset: f64,
    /// Added between letters.
    pub tracking: f64,
    /// Lifted from the line, in parts of the size; below nought lowered.
    pub raise: f64,
    pub align: Align,
    /// How far in every line begins.
    pub start: f64,
    pub end: f64,
    /// How much further in the first line does; below nought, the others stand further in than it.
    pub first: f64,
    pub before: f64,
    pub after: f64,
    /// Between two of the same kind, where that is another than `before` and `after` make it.
    pub between: Option<f64>,
    pub hyphenate: bool,
    /// Each line that the writer ended begins as the first does, and what hangs is only what one has too much for its room.
    pub lines_apart: bool,
    pub with_next: bool,
    /// It goes along with what stands before it, as a caption does with its image.
    pub with_before: bool,
    pub together: bool,
    /// The least lines of it that stand alone at the head or the foot of a page.
    pub widows: u32,
    pub orphans: u32,
    /// What stands before it, or in its place where it has no text: the dot
    /// of an item, the stars of a break. The words of the language are in it already.
    pub sign: String,
    /// The room between that and the text.
    pub sign_room: f64,
    /// What stands before the first of the words of a paragraph, and after the last, with the quotation marks of the language
    /// in it already.
    pub sign_before: String,
    pub sign_after: String,
    /// What comes after it begins on its last line, so far from where that ends.
    pub run_in: Option<f64>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Border {
    /// `#rrggbb`.
    pub colour: String,
    pub width: f64,
    pub top: bool,
    pub bottom: bool,
    pub start: bool,
    pub end: bool,
}

impl Default for Set {
    /// Words of which nothing is said: as the text around them.
    fn default() -> Self {
        Set {
            font: String::new(),
            size: 0.0,
            line: 0.0,
            bold: false,
            italic: false,
            underline: false,
            strike: false,
            caps: Caps::None,
            colour: String::new(),
            ground: None,
            border: None,
            inset: 0.0,
            tracking: 0.0,
            raise: 0.0,
            align: Align::Start,
            start: 0.0,
            end: 0.0,
            first: 0.0,
            before: 0.0,
            after: 0.0,
            between: None,
            hyphenate: false,
            lines_apart: false,
            with_next: false,
            with_before: false,
            together: false,
            widows: 0,
            orphans: 0,
            sign: String::new(),
            sign_room: 0.0,
            sign_before: String::new(),
            sign_after: String::new(),
            run_in: None,
        }
    }
}

impl Set {
    /// The family of its font where it is another than in `text`: nothing for the same, or for one not said.
    pub fn font_beside(&self, text: &Set) -> Option<&str> {
        (!self.font.is_empty() && self.font != text.font).then_some(self.font.as_str())
    }

    /// Its colour without the sign where it is another than in `text`.
    pub fn colour_beside(&self, text: &Set) -> Option<&str> {
        (!self.colour.is_empty() && self.colour != text.colour).then(|| self.colour.trim_start_matches('#'))
    }

    /// Its size where it is another than in `text`.
    pub fn size_beside(&self, text: &Set) -> Option<f64> {
        (self.size > 0.0 && (self.size - text.size).abs() > 0.01).then_some(self.size)
    }

    /// From line to line in parts of the size, as the web has it.
    pub fn lines_apart(&self) -> f64 {
        if self.size > 0.0 { self.line / self.size } else { 1.0 }
    }
}

/// The page that the running text stands on.
#[derive(Debug, Clone, PartialEq)]
pub struct Page {
    pub width: f64,
    pub height: f64,
    pub top: f64,
    pub foot: f64,
    /// At the spine, and across from it: at the left and the right of a page at the right.
    pub inner: f64,
    pub outer: f64,
    /// Pages face each other, and one at the left has the spine at its right.
    pub facing: bool,
    /// Their size and margins are written: else they are left to Word and Writer.
    pub said: bool,
    /// How many columns the text stands in, and the room between them.
    pub columns: u32,
    pub gap: f64,
    /// How its pages are numbered from the first, where no element says otherwise ([`There::numbers`]).
    pub numbers: PageNumbering,
    /// Some pages are not counted, which a kind of file counts all the same: that is told.
    pub uncounted: bool,
    /// How else the pages are numbered from some element on, each way once, and whether their numbers are shown.
    pub numberings: Vec<(Numbers, bool)>,
}

impl Page {
    /// How wide the text is.
    pub fn text_width(&self) -> f64 {
        (self.width - self.inner - self.outer).max(72.0)
    }

    /// How wide a column of it is.
    pub fn column_width(&self) -> f64 {
        let columns = f64::from(self.columns.max(1));
        ((self.text_width() - self.gap * (columns - 1.0)) / columns).max(36.0)
    }
}

/// How numbers are written.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum Numbers {
    #[default]
    Arabic,
    Roman,
    RomanLower,
    Letters,
    LettersLower,
}

impl Numbers {
    /// As a design says them, by an example: `1`, `i`, `I`, `a`, `A`; of one of the writer's own, as `A-1`, as its
    /// last number is written; any other is `1`.
    pub fn said(example: &str) -> Numbers {
        let chars: Vec<char> = example.chars().collect();
        let alone = |i: usize| {
            let beside = |c: Option<&char>| c.is_some_and(|c| c.is_alphanumeric());
            !beside(i.checked_sub(1).and_then(|b| chars.get(b))) && !beside(chars.get(i + 1))
        };
        let last = (0..chars.len()).rev().find(|&i| matches!(chars[i], '1' | 'a' | 'A' | 'i' | 'I') && alone(i));
        match last.map(|i| chars[i]) {
            Some('i') => Numbers::RomanLower,
            Some('I') => Numbers::Roman,
            Some('a') => Numbers::LettersLower,
            Some('A') => Numbers::Letters,
            _ => Numbers::Arabic,
        }
    }
}

/// How pages are numbered from a place on, as far as a kind of file that numbers them itself can have it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct PageNumbering {
    pub numbers: Numbers,
    /// The number of the first page, where it is said there: else they go on.
    pub from: Option<u32>,
    /// The numbers are printed.
    pub shown: bool,
}

impl Default for PageNumbering {
    fn default() -> Self {
        PageNumbering { numbers: Numbers::Arabic, from: None, shown: true }
    }
}

impl PageNumbering {
    /// Of what the engine of the pages tells.
    pub fn of(told: &glaukopis_pages::InFiles) -> PageNumbering {
        PageNumbering { numbers: Numbers::said(&told.written), from: told.from, shown: told.shown }
    }
}

/// The running text.
#[derive(Debug, Clone, PartialEq)]
pub struct Text {
    pub set: Set,
    /// The first paragraph after a heading is indented as the others are.
    pub indent_always: bool,
    /// How far each step of Tab sets a line or a paragraph in.
    pub step: f64,
    /// What is marked as emphasis is underlined, and not slanted.
    pub underlined: bool,
}

/// How the names of some elements are set: a style of heading.
#[derive(Debug, Clone, PartialEq)]
pub struct Name {
    /// The style of the design: `heading-2`, `heading-appendix`.
    pub style: String,
    /// What it is called in Word and Writer: `Heading 2`, `Heading Appendix`.
    pub word: String,
    /// How deep such a name stands, from 1.
    pub level: u8,
    /// Most names that stand so deep are in it: it is *the* heading of its
    /// level, where the others at that level are styles based on it.
    pub usual: bool,
    pub set: Set,
    /// How the number before it is set, the room between the two, and whether it has a line of its own.
    pub number: Set,
    pub number_room: f64,
    pub number_over: bool,
    /// The names of this style have numbers.
    pub numbered: bool,
}

/// How the lines of a title page, and a half title, are set.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct TitlePage {
    pub title: Set,
    pub subtitle: Set,
    pub authors: Set,
    pub affiliation: Set,
    pub roles: Set,
    pub date: Set,
    pub half_title: Set,
}

/// A style that the text of some elements has, a dedication, an abstract.
#[derive(Debug, Clone, PartialEq)]
pub struct TextStyle {
    /// What it is called in Word and Writer.
    pub word: String,
    pub set: Set,
}

/// What is known of a kind of paragraph or of words where a document is
/// written: what its styles are called in Word and Writer, and how it is set. In a form that is made for those
/// ([`MadeFor::word_processor`]) the kinds are the ones that the document has, and nothing else is asked of the program
/// itself but whether one is a point of a list or a caption. In any other form a few of them are known by their ids too,
/// with how the paragraphs of each are put together (`crates/core/src/written/kinds.rs`).
#[derive(Debug, Clone, PartialEq)]
pub struct Kind {
    pub family: Family,
    /// How the document groups its paragraphs: `lines`, `quote`, `list`,
    /// `code`, `glossary`, `none`; `words` for a kind of words only.
    pub group: &'static str,
    /// Whether it may also stand on words, as a speaker and a direction may.
    pub words: bool,
    /// The id of the kind that these files know which it is, or rests on; `text` where it is none.
    pub base: &'static str,
    /// It is no part of the text that is printed.
    pub unprinted: bool,
    /// Every space in it is kept.
    pub as_written: bool,
    /// The name of its style; empty where it has none of its own.
    pub style: String,
    /// The name of its style for words, where some are of it, and how these are set.
    pub style_of_words: String,
    pub words_set: Set,
    pub set: Set,
    /// What stands about each stretch of words of it, before them and after.
    pub about_words: [String; 2],
    /// Whether its style is called what the document calls the kind, and is not known to these files by its id.
    pub own: bool,
}

impl Kind {
    /// It is what is said of a thing that it stands at, or is based on that.
    pub fn is_caption(&self) -> bool {
        matches!(self.base, crate::document::kinds::CAPTION | crate::document::kinds::TABLE_CAPTION)
    }
}

/// A side of the text: at the left or the right, or by the page, at the spine or across from it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Side {
    Left,
    Right,
    Inner,
    Outer,
}

/// The words that the writer put in the margin beside lines: at which side, how far from the text they stand, and
/// how they look.
#[derive(Debug, Clone, PartialEq)]
pub struct Annotations {
    pub side: Side,
    pub gap: f64,
    pub set: Set,
}

/// Notes that stand in a box beside the text on the pages.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct MarginNotes {
    pub side: Side,
    pub gap: f64,
    pub width: f64,
    /// How far the text stands from the inner and the outer edge of the page, where it leaves room for them.
    pub text: (f64, f64),
}

/// How far they are from the text.
pub const ANNOTATIONS_GAP: f64 = 12.0;

#[derive(Debug, Clone, PartialEq)]
pub struct Notes {
    /// At the end of the document, and not at the foot of the page.
    pub at_end: bool,
    /// The words over those at the end.
    pub title: String,
    /// How a note is set where the document has its notes.
    pub set: Set,
    /// Those at the foot and those at the end, where some stand otherwise than the rest.
    pub foot: Set,
    pub end: Set,
    /// How the number of a note is set in the text, and before the note, at the foot and at the end.
    pub call: Set,
    pub foot_number: Set,
    pub end_number: Set,
    /// What parts those at the foot from the text: the least room over a
    /// line, how long and how thick that is, none where either is nought, its
    /// colour as `#rrggbb`, and the room under it.
    pub before: f64,
    pub line: f64,
    pub line_width: f64,
    pub line_colour: String,
    pub after: f64,
    /// Where they stand beside the text, and are to stand there in the file.
    pub beside: Option<MarginNotes>,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Bibliography {
    /// An entry: further in from its second line on where `first` is below nought.
    pub set: Set,
    /// Between two entries.
    pub between: f64,
    /// What stands over it where no element does.
    pub title: String,
}

/// How pictures, or tables, stand and what is said of them.
#[derive(Debug, Clone, PartialEq)]
pub struct Hung {
    pub stand: Stand,
    /// The text goes round one that stands at a side.
    pub around: bool,
    pub before: f64,
    pub after: f64,
    /// What is said of one stands over it.
    pub caption_over: bool,
    pub caption_room: f64,
    pub caption: Set,
    /// What such things are called, *Figure*, where one that has no number is pointed to.
    pub called: String,
    /// They stand at the end of the document, each with a line in the text
    /// that says where it belongs. No design says so yet: the pages cannot
    /// have it.
    pub gathered: bool,
    pub gathered_title: String,
}

/// What only tables have.
#[derive(Debug, Clone, PartialEq)]
pub struct Ruled {
    /// Which lines: over the first row, under its head, under the last, between rows, between columns, at the sides.
    pub top: bool,
    pub head: bool,
    pub foot: bool,
    pub rows: bool,
    pub columns: bool,
    pub sides: bool,
    pub line_width: f64,
    pub outer_width: f64,
    /// `#rrggbb`.
    pub line_colour: String,
    /// Over and under what is in a cell, and beside it.
    pub cell_room: f64,
    pub cell_sides: f64,
    pub head_ground: Option<String>,
    pub other_ground: Option<String>,
    pub cell: Set,
    pub head_cell: Set,
}

/// What stands at the head or the foot of the pages.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct Margin {
    pub right: Sides,
    /// On a page at the left, where pages face each other: else as `right`.
    pub left: Sides,
    /// On the first page of the document, and on one that a chapter or its like opens ([`There::opens`]).
    pub first: Sides,
    pub opener: Sides,
    pub set: Set,
    /// From the edge of the page to the line.
    pub away: f64,
}

impl Margin {
    pub fn is_empty(&self) -> bool {
        [&self.right, &self.left, &self.first, &self.opener].iter().all(|sides| sides.is_empty())
    }

    /// Something hangs on it that stands elsewhere on the page.
    pub fn has_frames(&self) -> bool {
        [&self.right, &self.left, &self.first, &self.opener].iter().any(|sides| !sides.frames.is_empty())
    }

    pub(super) fn each(&mut self, change: impl Fn(&mut Sides)) {
        [&mut self.right, &mut self.left, &mut self.first, &mut self.opener].into_iter().for_each(change);
    }
}

/// The three places of a head or a foot, each with what stands there, one
/// thing after another; and the images that boxes have there on every page, as
/// a mark at the head of a letter, each where it stands on the page. Only Word
/// and Writer can have those.
#[derive(Debug, Clone, PartialEq, Default)]
pub struct Sides {
    pub left: Vec<Item>,
    pub center: Vec<Item>,
    pub right: Vec<Item>,
    pub pictures: Vec<Flat>,
    /// What boxes show elsewhere on every page, which hangs on the head of it: a ground or words, in a frame. The images
    /// among it are with `pictures` once it is chosen.
    pub frames: Vec<(Frame, Vec<Item>)>,
    pub elsewhere: Vec<Flat>,
}

impl Sides {
    pub fn is_empty(&self) -> bool {
        self.items().next().is_none() && self.pictures.is_empty()
    }

    /// Nothing hangs on it either.
    pub fn shows_nothing(&self) -> bool {
        self.is_empty() && self.frames.is_empty()
    }

    pub fn items(&self) -> impl Iterator<Item = &Item> {
        self.left.iter().chain(&self.center).chain(&self.right)
    }

    /// The same without the number of the page, where that is not shown.
    pub fn without_page(&self) -> Sides {
        let keep = |items: &Vec<Item>| items.iter().filter(|item| **item != Item::Page).cloned().collect();
        Sides { left: keep(&self.left), center: keep(&self.center), right: keep(&self.right), ..self.clone() }
    }
}

/// What stands in a head or a foot.
#[derive(Debug, Clone, PartialEq)]
pub enum Item {
    /// The number of the page, and how many there are.
    Page,
    Pages,
    /// The name of the element so deep that the page stands under, from 1, with its number before it.
    Name(u8),
    /// Words, those of the document, its title, among them, with the spaces as they stand.
    Words(String),
}

/// A paragraph that stands so far from the one before it: an attribution under its epigraph.
#[derive(Debug, Clone, PartialEq)]
pub struct Follows {
    /// The style of the paragraph, and that of the one before it, by their names in the design.
    pub style: String,
    pub after: String,
    pub room: f64,
}

/// What is told of an element where its text is written: how it is called
/// there, and where it begins. Settled for every section and every part
/// before anything is written ([`Form::of`]), and found by the number that each then has ([`Form::there`]).
#[derive(Debug, Clone, Default, PartialEq)]
pub struct There {
    /// The style of its name ([`Form::name`]); none of one that can have neither a name nor a number.
    pub style: Option<String>,
    /// Its number, as it stands before its name: alone where the name is not printed.
    pub number: Option<Written>,
    /// Its name, whether that is printed or not.
    pub name: Vec<Inline>,
    /// The style that its text has, where that is another than the running text's ([`Form::texts`]).
    pub text: Option<String>,
    /// It begins a page, and which.
    pub begins: Option<Begins>,
    /// That page has nothing at its head or its foot, where others have.
    pub quiet: bool,
    /// That page is an opener: it has a design of its own, with a head and a foot that may be others than the rest have.
    pub opens: bool,
    /// The pages are numbered otherwise from where it begins, which then begins a page ([`Page::numbers`]).
    pub numbers: Option<PageNumbering>,
    /// The line of its authors, over or under its name, in a style of [`Form::texts`].
    pub authors: Option<glaukopis_pages::Byline>,
    /// Of a contents that lists what no program makes of the names alone, its entries as they stand on the pages: it
    /// is written out so ([`crate::export::made::written_contents`]).
    pub listed: Option<Vec<Listed>>,
    /// Of a level or an other part: how deep its name stands in the file, its level's place among the levels,
    /// however deep the writer's heading was.
    pub level: Option<u8>,
    /// Of a list of figures or of tables: the label of the counts that it lists ([`Form::things`]).
    pub lists: Option<String>,
    /// Which of [`Form::kinds_within`] its text has, from 1: of an element that is typeset by itself too, with kinds that the
    /// document has not.
    pub kinds: usize,
}

/// What a form is made for.
#[derive(Debug, Clone, Copy, Default)]
pub struct MadeFor<'a> {
    /// The folder of the images that boxes show on every page, for a file that can have these at its head and its foot.
    pub pictures: Option<&'a std::path::Path>,
    /// Word or Writer, which have a style for each kind that the document has, and for no other.
    pub word_processor: bool,
    /// What the pages tell, where they were asked, and what was chosen of it.
    pub pages: Option<(&'a ForFiles, &'a Choices)>,
}

impl Numbered {
    /// The number of the first line, where that is said and is no other than a whole number.
    pub fn begins(&self) -> Option<u32> {
        self.of.begin.as_deref()?.trim().parse().ok()
    }

    /// How its numbers look where most of them stand.
    pub fn usual_set(&self) -> &Set {
        if self.side().is_some() { &self.margin_set } else { &self.set }
    }
}

/// How the numbers of a numbering are written (`export/numbers.rs`).
#[derive(Debug, Clone, PartialEq)]
pub struct Numbered {
    /// What the style of its numbers is called in Word and Writer.
    pub style: String,
    /// How they look where they stand in the text, told against that, and in a margin.
    pub set: Set,
    pub margin_set: Set,
    /// The numbering itself, and how far its numbers stand from the text in a margin.
    pub of: crate::document::numberings::Numbering,
    pub gap: f64,
    /// It reaches some of the text.
    pub reaches: bool,
}

impl Numbered {
    /// The side of the margin that its numbers stand in; nothing where they stand in the text.
    pub fn side(&self) -> Option<Side> {
        Side::of(self.of.margin()?)
    }

    /// As one of which can be chosen how its numbers are in a file: one whose numbers stand in a margin.
    pub fn offered(&self, key: &str) -> Option<super::choices::NumberingOffered> {
        let position = self.of.margin().filter(|_| self.reaches)?;
        let name = self.of.name.clone().filter(|name| !name.trim().is_empty());
        Some(super::choices::NumberingOffered { key: key.to_owned(), name, numbers: self.of.numbers, position })
    }
}

impl Side {
    /// Of where a number stands, where that is a margin.
    pub fn of(position: crate::document::numberings::NumberPosition) -> Option<Side> {
        use crate::document::numberings::NumberPosition;
        Some(match position {
            NumberPosition::Left => Side::Left,
            NumberPosition::Right => Side::Right,
            NumberPosition::Inner => Side::Inner,
            NumberPosition::Outer => Side::Outer,
            NumberPosition::Text | NumberPosition::Above => return None,
        })
    }

    /// The side across from it.
    pub fn across(self) -> Side {
        match self {
            Side::Left => Side::Right,
            Side::Right => Side::Left,
            Side::Inner => Side::Outer,
            Side::Outer => Side::Inner,
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct Form {
    /// What is told of every element, by its number: the first is what holds of one of which nothing is told.
    pub(super) theres: Vec<There>,
    pub page: Page,
    pub header: Margin,
    pub footer: Margin,
    pub text: Text,
    /// The styles of the names in the document, the usual one of each level
    /// first, from the first level down; every level to the sixth has one.
    pub names: Vec<Name>,
    /// The numbers are 1, 1.1, 1.1.1 and no others, every name having one:
    /// as a program numbers them that is asked to.
    pub plain_numbers: bool,
    pub title_page: TitlePage,
    pub kinds: HashMap<String, Kind>,
    /// The id of the ordinary kind of the document.
    pub ordinary_kind: String,
    /// What elements that are typeset by themselves too have of kinds that the document has not ([`There::kinds`]).
    pub kinds_within: Vec<HashMap<String, Kind>>,
    /// The styles that the text of some elements has, by the name of each in the design.
    pub texts: BTreeMap<String, TextStyle>,
    /// How marked words are set, by their mark: `em`, `strong`, `code`, `sup`…
    pub marks: BTreeMap<String, Set>,
    pub annotations: Annotations,
    pub notes: Notes,
    pub bibliography: Bibliography,
    pub figures: Hung,
    pub tables: Hung,
    pub ruled: Ruled,
    /// Where a formula on a line of its own stands.
    pub equations: Stand,
    /// How such a line is set, with the room over and under it.
    pub equation: Set,
    /// An entry of a contents by how deep its element is, from the first level; and one of a list of figures or tables.
    pub contents: Vec<Set>,
    pub lists: Set,
    /// What fills the room before the number of the page, a dot or nothing, by the same levels; and in a list.
    pub contents_fill: Vec<String>,
    pub lists_fill: String,
    /// The items of a list by how deep they stand, from the first, each with its sign: those with a dot, and those with a number.
    pub items: Vec<Set>,
    pub numbered: Vec<Set>,
    /// The signs of a point to tick, and of one that is ticked.
    pub ticks: [String; 2],
    /// How deep a contents goes.
    pub contents_depth: u8,
    /// The room between a paragraph of one style and one of another right before it, where the design says it of the two.
    pub follows: Vec<Follows>,
    /// The numbers of the counts, and of the figures, the tables and the formulas that they call, by their ids. What such
    /// a number counts is its label: `figure` and `table` for what the program calls so in the language of the
    /// document, and else what the writer calls it.
    pub things: HashMap<String, Written>,
    /// What each other field says, by its id, where that is known without the pages.
    pub fields: HashMap<String, String>,
    /// What a cross-reference says by a numbering: by what it points to, and the id of the numbering.
    pub refers: HashMap<(String, String), String>,
    /// The numberings of the document, by their keys there.
    pub numbered_by: BTreeMap<String, Numbered>,
    /// The numbering that Word or Writer is to count itself, by its key.
    pub counted_by: Option<String>,
    /// Every style is there by its name, and nothing is said of how it looks.
    pub plain: bool,
    /// Boxes show something on the pages that the running text does not hold.
    pub boxed: bool,
    /// So many elements stand in boxes alone, and are in no text.
    pub in_boxes: u32,
    /// So many of these stand on every page, elsewhere than at the head or the foot.
    pub in_heads: u32,
    /// The designs of pages of which the head and the foot of the file have what is alike.
    pub alike_on: Vec<String>,
    /// The pages were asked, and what they told of the text.
    pub by_pages: bool,
    pub on_pages: OnPages,
}

impl Default for Form {
    /// That of the plain design.
    fn default() -> Self {
        static PLAIN: OnceLock<Form> = OnceLock::new();
        PLAIN.get_or_init(Form::plain).clone()
    }
}

impl Form {
    /// What is told of an element, by the number that it has (`Section::there`, `Part::there`).
    pub(crate) fn there(&self, at: usize) -> &There {
        self.theres.get(at).unwrap_or(&self.theres[0])
    }

    /// The style of a name by its name in the design; that of the first level for one that is not there.
    pub fn name(&self, style: &str) -> &Name {
        self.names.iter().find(|name| name.style == style).unwrap_or(&self.names[0])
    }

    /// The numbering that Word or Writer is to count itself.
    pub fn counted(&self) -> Option<&Numbered> {
        self.numbered_by.get(self.counted_by.as_ref()?)
    }

    /// What a numbering is called, by its key: its name, or what it numbers.
    pub fn numbering_called(&self, key: &str) -> String {
        use crate::document::numberings::Numbers;
        let Some(of) = self.numbered_by.get(key).map(|of| &of.of) else { return String::new() };
        let named = of.name.as_deref().map(str::trim).filter(|name| !name.is_empty()).map(str::to_owned);
        named.unwrap_or_else(|| match of.numbers {
            Numbers::Passages => tr!("core-export-numbers-passages"),
            Numbers::Paragraphs => tr!("core-export-numbers-paragraphs"),
            Numbers::Lines => tr!("core-export-numbers-lines"),
            Numbers::PageLines => tr!("core-export-numbers-page-lines"),
            Numbers::Places => tr!("core-export-numbers-places"),
        })
    }

    /// Every kind that the document has a style of, those of the document first.
    pub fn all_kinds(&self) -> impl Iterator<Item = &Kind> {
        let mut of_document: Vec<(&String, &Kind)> = self.kinds.iter().collect();
        of_document.sort_by_key(|(id, kind)| (kind.own, id.as_str()));
        let within = self.kinds_within.iter().flat_map(|kinds| {
            let mut kinds: Vec<(&String, &Kind)> = kinds.iter().collect();
            kinds.sort_by_key(|(id, _)| id.as_str());
            kinds
        });
        of_document.into_iter().chain(within).map(|(_, kind)| kind)
    }

    /// What the style of the ordinary kind is called in Word and Writer.
    pub fn ordinary(&self) -> &str {
        self.kinds.get(&self.ordinary_kind).map_or("Text", |kind| kind.style.as_str())
    }

    /// Whether a paragraph of a kind is one of the running text in the files that know kinds by their ids: of the ordinary
    /// kind, where that is none that is put there in a way of its own.
    pub fn is_running_text(&self, kind: &str) -> bool {
        kind == self.ordinary_kind && self.kinds.get(kind).is_none_or(|kind| kind.base == "text")
    }

    /// The styles of the captions: of what the writer says of an image or an equation, and of a table, and of every kind that
    /// is based on one of these; with whether it is of a table.
    pub fn captions(&self) -> Vec<(&Kind, bool)> {
        let of_table = |kind: &Kind| kind.base == crate::document::kinds::TABLE_CAPTION;
        let mut all: Vec<(&Kind, bool)> =
            self.kinds.values().filter(|kind| kind.is_caption()).map(|kind| (kind, of_table(kind))).collect();
        all.sort_by(|a, b| (a.1, a.0.own, &a.0.style).cmp(&(b.1, b.0.own, &b.0.style)));
        all
    }

    /// The usual style of the names so deep, from 1; that of the sixth for those deeper.
    pub fn heading(&self, level: u8) -> &Name {
        let level = level.clamp(1, 6);
        self.names.iter().find(|name| name.usual && name.level == level).unwrap_or(&self.names[0])
    }
}
