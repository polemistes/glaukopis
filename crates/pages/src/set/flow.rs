//! The row of a document put into boxes, line after line.
//!
//! A box is filled from the state it begins in ([`State`]), and what it
//! comes to is decided by that and the box alone: so a page made after a
//! change is the same as one made from the start. Lines are put in until one
//! has no room, the notes of each taking theirs at the foot (`feet.rs`); then
//! the place to end at is sought backwards: the last where no rule is broken,
//! that so many lines of a paragraph stand together, that a heading is on the
//! page of its text, that a note begins where its sign is, that no word is
//! divided at the foot. What a broken rule is worth is said in lines that
//! are left empty, and the least of it all is taken: so a rule gives way
//! where a page would else have a hole in it. All that is `down.rs`; here is
//! what is known of the document and of what a box holds.
//!
//! Every text of the document goes through boxes so: the running text, and
//! what a box carries (`rows.rs`). Where two texts stand beside each other in
//! one box, their lines are put in as they come down the page, whichever
//! has come the least far, so that a box ends for both at one height.
//!
//! What stands in the way of a text it goes round (`around.rs`): what the
//! page has there, and the pictures it comes to that it is to go beside. A
//! picture that has no room where it was written is put off: the text goes
//! on, and it stands at the top of the next box.

use std::borrow::Cow;
use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use typst::layout::Frame;

use super::blocks::{self, Block, Hanging, Initial, Inner, Job, Kind, Paragraph, Shot, Single, hung_in};
use super::lines::{Bounds, Carry, Line, Measured, Room, Want};
use super::rows::Rows;
use super::runs::Run;
use super::table::{Grid, Part};
use super::ties::{Found, Ties};
use crate::read::adjusting::{Follows, Goes, Here, Pin};
use crate::read::formula;
use crate::read::picture::{Framed, Shown};
use crate::read::reading::{Cargo, Carried, Item, Lane, Read, Step, Text, What};
use crate::read::ready::InFonts;
use crate::read::settings::{Align, Begins, Look};
use crate::read::shapes::{Around, Outline};
use crate::read::sheet::Rect;
use glaukopis_document::BreakKind;
use glaukopis_document::kinds::CAPTION;

/// No formula is made smaller than this, in parts of its size.
const LEAST_FORMULA: f64 = 0.2;

/// Of several things beside each other that are set under each other, as far apart as the places of its things are in
/// the row: the place of each begins at its number times this, and a table among them goes on from a place in it after
/// that (`down.rs`).
pub(super) const APART: usize = 1 << 24;

/// A place in the row: a thing, how far into its text, and what the line
/// before left. Past the last thing of the document is the end of any text.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct At {
    pub item: usize,
    pub at: usize,
    pub carry: Carry,
}

impl At {
    pub fn start(item: usize) -> At {
        At { item, ..At::default() }
    }

    /// Something of a thing stands before it.
    pub(super) fn is_past(&self, item: usize) -> bool {
        item < self.item || (item == self.item && self.at > 0)
    }
}

/// A note that was called: by which thing, which of its notes it is, and on
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Called {
    pub item: usize,
    pub nth: usize,
}

/// The notes that were called and are still to be printed, and from where in
/// the first of them.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Owed {
    pub notes: Vec<Called>,
    pub at: usize,
    pub carry: Carry,
}

/// The state a page or a box begins in: all that those before it have
/// decided of what comes after them.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct State {
    pub at: At,
    /// Where what comes next is to stand: in any box, or only on a new page.
    pub begins: Begins,
    pub owed: Option<Owed>,
    /// How far the other of two texts has come that stand beside each other in
    /// one box, where the two are divided.
    pub beside: Option<At>,
    /// The ties that have come, by the first of their places: those whose
    /// places have stood on pages before, or of which one did where the other
    /// could not, so that nothing waits for them any more (`ties.rs`).
    pub tied: Vec<(usize, usize)>,
    /// What was found of the ties that a text has something to wait for by, and that have not come (`ties.rs`).
    pub awaited: Vec<Awaited>,
    /// What boxes carry and had no room for yet.
    pub waits: Vec<Rest>,
    /// The pictures and the tables that the text has passed, and that had no
    /// room yet: of one that was begun, where it goes on.
    pub put_off: Vec<At>,
    /// Which it is of the row of pages of the element whose pages these are.
    pub nth: usize,
    /// The letters still to come by which something was said of one page
    /// alone, and of which a page before this was made: as [`Pin`] has them.
    ///
    /// [`Pin`]: crate::read::adjusting::Pin
    pub pinned: Vec<(usize, usize)>,
    /// The pages of the writer's own that come next, before the text goes on: each by the letter that it follows, which
    /// stood on the page before them.
    pub between: Vec<Follows>,
    /// Which of the boxes are on the page that the writer said of on which pages they are ([`Here`]).
    pub shown: Vec<ShownHere>,
    /// The page is left to what boxes name and is still to stand on those of
    /// the element that the text has ended for, or on those laid before all text;
    /// or to one of its pages that was laid by hand and is still to come. Which pages those are is said by the stretch
    /// of the text that they are of (`rows.rs`): how many come between it and where the text is.
    pub held: Option<usize>,
    /// What boxes name that has begun on a page after which all are like it,
    /// so that it does not begin again on those: by its id, so that what is
    /// written in it changes nothing of the pages after it has ended.
    pub begun: Vec<String>,
    /// What boxes name that were drawn on single pages, and that has begun,
    /// by its id: the next such box has what is left of it, and nothing more.
    pub placed: Vec<String>,
}

/// Two places that are tied, the first of a text that is ahead of the other, and whether it was found that it has a box on
/// the pages where the other comes: only then it waits.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Awaited {
    pub places: [(usize, usize); 2],
    pub comes: bool,
}

/// A box of a design that is not on all pages of it.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ShownHere {
    pub name: Arc<str>,
    pub is: bool,
    /// So many places are still to come where it begins.
    pub later: usize,
}

impl ShownHere {
    /// What is so of a box from the start: one that begins somewhere is on no page before.
    fn all(pins: &[Pin]) -> Vec<ShownHere> {
        let mut out: Vec<ShownHere> = Vec::new();
        for (name, here) in pins.iter().filter_map(|pin| pin.here.as_ref()) {
            let begins = *here == Here::Begins;
            match out.iter_mut().find(|of| of.name == *name) {
                Some(of) => of.later += usize::from(begins),
                None => out.push(ShownHere { name: name.clone(), is: !begins, later: usize::from(begins) }),
            }
        }
        out
    }

    /// The same after a page with a letter that says something of it; and whether it is on that page.
    pub fn come(&mut self, here: Here) -> bool {
        match here {
            Here::Begins => (self.is, self.later) = (true, self.later.saturating_sub(1)),
            Here::Stops => self.is = false,
            Here::Ends => return std::mem::replace(&mut self.is, false),
            Here::Out => return false,
        }
        self.is
    }
}

/// What is left of a text that boxes of its own carry: from where it goes
/// on, with the other of two texts that stand beside each other there, the
/// notes that were called before it, and the pictures it has passed.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Rest {
    pub at: At,
    /// It goes on on another page, as the writer said of the line before it.
    pub page: bool,
    pub beside: Option<At>,
    pub owed: Option<Owed>,
    pub put_off: Vec<At>,
}

impl Rest {
    /// All of it, from a thing on.
    pub fn start(item: usize) -> Rest {
        Rest { at: At::start(item), ..Rest::default() }
    }

    pub fn state(&self) -> State {
        let (owed, put_off) = (self.owed.clone(), self.put_off.clone());
        State { at: self.at, beside: self.beside, owed, put_off, ..State::default() }
    }
}

impl State {
    pub fn rest(&self) -> Rest {
        let (owed, put_off) = (self.owed.clone(), self.put_off.clone());
        Rest { at: self.at, page: false, beside: self.beside, owed, put_off }
    }
}

/// The room of a box, and how the lines of its text stand in it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Space {
    pub width: f64,
    pub height: f64,
    /// How far down the text may go, where that is not to the foot: the
    /// notes stand under it all the same.
    pub limit: f64,
    /// The lines of the page's grid: where the first is from the top, and how far apart they are.
    pub grid: Option<(f64, f64)>,
    /// Between two texts that stand beside each other.
    pub gap: f64,
    /// From one line of the text to the next.
    pub line: f64,
    /// Where the last line stands in a box full of text, and how deep its
    /// letters go under that. The last line of the notes stands there too.
    pub foot: f64,
    pub deep: f64,
    /// The text ends before this place: a thing, and how far into it.
    pub goal: Option<(usize, usize)>,
    /// Only what goes over all columns, or only what does not.
    pub across: Option<bool>,
    /// In a column, a picture that goes over all of them is put off and ends nothing.
    pub passing: bool,
    /// Text stands right over it, and its first line is as far from that as from any other.
    pub under: bool,
    /// What has no room in it can go to another, so that it may be left empty.
    pub pass: bool,
    /// Its notes stand in the next box.
    pub later: bool,
    /// How high a whole column is, where this is only what is left of one; nought where it is whole.
    pub whole: f64,
    /// How high the highest is that the text comes to on the pages after this; nought where they are all alike.
    pub further: f64,
    /// What is in the way of the text, from the top left corner.
    pub away: Arc<[Outline]>,
    /// What the things of an element take from its left and its right, or give, where the design that holds in it
    /// says margins of the page other than those of the page it stands on: by the number of that design
    /// ([`Element::design`](crate::read::reading::Element)), as it comes to in this room. Empty where all are as the page's.
    pub insets: Arc<[(f64, f64)]>,
    /// The part of the width that its notes have where something is in the way
    /// at its foot, and how far down that reaches which they are to stand under.
    pub notes: Option<(f64, f64)>,
    pub notes_under: f64,
    /// What is in the way at its foot leaves too little beside it for notes.
    pub narrow: bool,
    /// The most room that a table has which is divided, where what comes after this is narrower: a row that goes on
    /// there keeps its width.
    pub tables: Option<f64>,
    /// How much of the page there is at its left and its right for what stands
    /// beside its lines; nought where that is not known.
    pub margins: [f64; 2],
    /// The page is one at the left.
    pub at_left: bool,
    /// No picture is higher than this, where it is said: as high as the room was where text is set in a larger one to
    /// be made smaller.
    pub pictures: Option<f64>,
    /// The room over and under each heading, and each image, table and equation between the lines, is so much more than
    /// it would be, for the page to end where the one that it faces does (`Maker::levelled`).
    pub grows: f64,
}

/// How the first line of a paragraph begins.
#[derive(Debug, Clone, Copy)]
pub(super) struct First {
    /// So far in.
    pub within: f64,
    /// With so much to give and to take of what stands before it on its line.
    pub beside: (f64, f64),
    /// Beside its first letters, made so much larger than they were measured (`Flow::enlarged`).
    pub large: f64,
}

impl Default for First {
    fn default() -> Self {
        First { within: 0.0, beside: (0.0, 0.0), large: 1.0 }
    }
}

impl First {
    pub fn at(within: f64) -> First {
        First { within, ..First::default() }
    }
}

/// What a thing in a box is of: one of the row, by its number in
/// [`Read::items`]; the `nth` of the pictures and other things that one is,
/// and what is said of it; the `nth` of the paragraphs that go along with one; the `nth` of what is in the cells of those that are
/// tables, an image there and each paragraph that goes along with that among them; or the `nth` of the notes that one calls.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Of {
    Item(usize),
    Picture { item: usize, nth: usize },
    Caption { item: usize, nth: usize },
    Kept { item: usize, nth: usize },
    Cell { item: usize, nth: usize },
    Note { item: usize, nth: usize },
}

impl Of {
    /// The thing of the row it belongs to.
    pub fn item(&self) -> usize {
        match *self {
            Of::Item(item)
            | Of::Picture { item, .. }
            | Of::Caption { item, .. }
            | Of::Kept { item, .. }
            | Of::Cell { item, .. }
            | Of::Note { item, .. } => item,
        }
    }
}

/// A thing where it stands, from the top left corner of its box.
#[derive(Debug, Clone, PartialEq)]
pub struct Put {
    pub of: Of,
    pub x: f64,
    /// Where letters stand; of a ground, a picture and a line over notes its top.
    pub y: f64,
    pub what: Stands,
}

impl Put {
    /// It has a letter of the row, or is the thing that has no letters.
    pub fn has(&self, item: usize, at: usize) -> bool {
        match (&self.what, self.of) {
            (Stands::Line(line), Of::Item(n)) => {
                n == item && line.start <= at && (at < line.next || line.end_of_paragraph)
            }
            (Stands::Picture { .. } | Stands::Whole { .. }, Of::Picture { item: n, .. })
            | (Stands::Whole { .. }, Of::Item(n)) => n == item,
            (Stands::Table { begins, .. }, of) => *begins && of.item() == item,
            // The large letters that a paragraph begins with are before its lines.
            (Stands::Initial { .. }, Of::Item(n)) => n == item && at == 0,
            _ => false,
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum Stands {
    Line(Line),
    /// The sign before a paragraph, or the number of a formula.
    Sign,
    /// The first letters of a paragraph, made larger; and so much larger still, where its lines stand further apart on
    /// the grid than its look says.
    Initial {
        scale: f64,
    },
    /// A formula, made so much smaller where it is wider than its room: 1 for one that is as it was set. One
    /// that the writer said may break and that has no room whole is broken in a room so wide.
    Whole {
        scale: f64,
        broken: Option<f64>,
    },
    /// A table, or a part of it: what it takes, whether it begins here, and
    /// its cells. What is seen of it is put by itself.
    Table {
        width: f64,
        height: f64,
        begins: bool,
        cells: Arc<[CellAt]>,
    },
    /// A picture, in a room so large.
    Picture {
        width: f64,
        height: f64,
        framed: Framed,
    },
    /// What is behind a paragraph and the lines about it, which are open
    /// where it goes on from the box before or into the next.
    Ground {
        width: f64,
        height: f64,
        begins: bool,
        ends: bool,
    },
    /// What is behind one cell of a table, or the lines about it, as a ground is.
    Panel {
        width: f64,
        height: f64,
        look: Arc<Look>,
        begins: bool,
        ends: bool,
    },
    /// Words beside a line, on one line where nothing is said of their width, or on as many as they need.
    Aside {
        words: String,
        what: Aside,
        width: Option<f64>,
        align: Align,
    },
    /// Where the numbers of numberings stand beside a line and over it. Which those are is known when all pages are made
    /// (`along.rs`), and decides nothing of them: so nothing that is printed is told here.
    Numbers(Numbers),
    /// The line over the notes, and the lines of a table and what is behind its rows.
    Rule {
        width: f64,
        height: f64,
        colour: String,
    },
    /// A table made smaller with its letters to the room where it stands (*Make smaller to fit*): what is put of it, in
    /// a measure of its own from its top left corner, so many times as large, and how wide and high it then is. It
    /// lives while a box is filled: when the page is made it is a piece of the box of its own (`Piece::scaled`), which is
    /// how anything that is made smaller is drawn, mapped and written.
    Scaled {
        scale: f64,
        width: f64,
        height: f64,
        things: std::sync::Arc<[Put]>,
    },
}

/// A line that a numbering may have a number at, with what numbers stand beside: from where to where, from the left of the
/// column.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Numbers {
    /// What the text has of the width, and the paragraph within that.
    pub column: (f64, f64),
    pub paragraph: (f64, f64),
    /// Where the line begins in its text, and where the next does.
    pub from: usize,
    pub next: usize,
    /// It is the first of its paragraph, and the last.
    pub first: bool,
    pub last: bool,
    /// It stands on the line where the text before it ended.
    pub on: bool,
    /// How far over it the numbers begin that stand above it.
    pub up: f64,
    /// It is on a page at the left.
    pub at_left: bool,
}

/// A cell of a table, or as much of it as stands in a part of that, from the
/// top left corner of the part.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct CellAt {
    /// Which of its cells it is, in the order they are written.
    pub cell: usize,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

/// What some words beside a line are.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Aside {
    /// A number of the numbering that has this number among those of the document.
    Number(usize),
    /// The writer's words in the margin.
    Margin,
    /// Words at a break between boxes, as the style of the thing of the row of this number says them.
    Broken(usize),
}

/// What a box was filled with.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Filled {
    /// The text from the top down, and then the notes.
    pub things: Vec<Put>,
    /// The state the next box begins in.
    pub next: State,
    /// How far down the last line reaches, and the text with the room that is under its last line.
    pub height: f64,
    pub end: f64,
    /// How much the text takes with its notes, where these stand right under it.
    pub needs: f64,
    /// The last thing in the row that was looked at to come to this: what
    /// comes after it has no part in it.
    pub seen: usize,
    /// What the text ends with, where there is some.
    pub last: Option<usize>,
    /// The thing that stands turned a quarter here, by itself (`quarter.rs`).
    pub turned: Option<usize>,
    /// In how many places the room about headings and what is hung could grow ([`Space::grows`]).
    pub places: usize,
}

impl Filled {
    /// Something that was put here is turned a quarter, about the place where it stands; notes at the foot never are.
    pub fn is_turned(&self, put: &Put) -> bool {
        self.turned == Some(put.of.item()) && !matches!(put.of, Of::Note { .. })
    }
}

/// A note that is called in a text, and where its sign is there.
#[derive(Debug)]
pub(crate) struct Call {
    /// Which text of the thing calls it, and where in that.
    pub of: Of,
    pub at: usize,
    /// Its number in [`Read::notes`].
    pub note: usize,
    pub block: Arc<Block>,
}

/// A document ready to be put into boxes.
#[derive(Debug)]
pub struct Flow {
    pub read: Read,
    pub(crate) rows: Rows,
    /// The places that are to stand on the same pages as others (`ties.rs`).
    pub(crate) ties: Ties,
    blocks: Vec<Arc<Block>>,
    /// Of every thing in the row, the notes it calls that stand at the foot.
    calls: Vec<Vec<Call>>,
    /// And those that stand at the end, by where they are in the row.
    ended: Vec<Vec<usize>>,
    /// Of every thing in the row, what tells it from every other that would
    /// come to something else on a page, its notes with it.
    pub(super) keys: Vec<u64>,
    /// What was measured, by its key.
    known: HashMap<u64, Arc<Block>>,
    /// Paragraphs that are set a line shorter or longer than they would be,
    /// by their things in the row, while the page is made that they are for
    /// (`keeping.rs`).
    pub(super) given: std::sync::Mutex<Vec<(usize, i32)>>,
}

/// A line as it was put into a box, before it is known whether it stays.
#[derive(Debug, Clone, Copy)]
pub(super) struct Row {
    pub of: Of,
    /// Its number among the lines its paragraph has from here on, and how many they are.
    pub nth: usize,
    pub count: usize,
    /// It is the first of its paragraph, or goes on from a first in this box.
    pub from_start: bool,
    /// What it has of the width of the box.
    pub x: f64,
    pub width: f64,
    /// Where its letters stand, and what it takes over and under that.
    pub y: f64,
    pub up: f64,
    pub down: f64,
    /// How far down it reaches, with all that belongs to it.
    pub bottom: f64,
    /// None of a thing that is no text.
    pub line: Option<Line>,
    /// Where the text goes on after it, and the other of two.
    pub then: (At, Option<At>),
    /// Of two texts beside each other, the last line of the other when this was put in.
    pub other: Option<usize>,
    /// It is of the other of two.
    pub right: bool,
    /// How far in the free part of the width begins beside it, where
    /// something is in the way of the first line of a paragraph.
    pub shift: f64,
    /// What its text has of the width of the box.
    pub column: (f64, f64),
    /// Of a table that is divided, the part of it that ends with this; it is set in what its text has of the width.
    pub part: Option<Part>,
    /// Where one goes on that was put off before and has no room for all of it here.
    pub rest: Option<At>,
    /// The most that pictures may be high.
    pub most: f64,
    /// Text goes beside it.
    pub beside: bool,
    /// The next line of its paragraph stands at its height, on the other side of what is in the way.
    pub holds: bool,
    /// It was put off in a box before this one.
    pub late: bool,
    /// It stands turned a quarter in this part of the box, by itself.
    pub quarter: Option<Rect>,
    /// Which of the things put off are still to come after it.
    pub off: (usize, usize),
    /// What is left of it for what comes after its text, where that begins on it.
    pub run: Option<Run>,
    /// It is on the line where what was before its text ended.
    pub on: bool,
    /// Of several things beside each other that are set under each other, the one it is of.
    pub shot: Option<usize>,
}

impl Row {
    /// One of which nothing is said yet.
    pub fn of(of: Of) -> Row {
        Row {
            of,
            nth: 0,
            count: 1,
            from_start: true,
            x: 0.0,
            width: 0.0,
            y: 0.0,
            up: 0.0,
            down: 0.0,
            bottom: 0.0,
            line: None,
            then: Default::default(),
            other: None,
            right: false,
            shift: 0.0,
            column: (0.0, 0.0),
            part: None,
            rest: None,
            most: f64::INFINITY,
            beside: false,
            holds: false,
            late: false,
            quarter: None,
            off: (0, 0),
            run: None,
            on: false,
            shot: None,
        }
    }

    pub fn ends(&self) -> bool {
        self.line.map_or(self.nth + 1 == self.count, |l| l.end_of_paragraph)
    }
}

/// The texts of a thing that may call notes, in the order they are read in:
/// its own, or what is said of what is hung there, and what is in the cells
/// of those that are tables, with what goes along with it before and after those.
fn texts_of(item: usize, there: &Item) -> Vec<(Of, &Text)> {
    let what = &there.what;
    if let What::Text(text) = what {
        return vec![(Of::Item(item), text)];
    }
    let kept: Vec<&Item> = there.all_kept().collect();
    let kept = |of: std::ops::Range<usize>| {
        let all = of.filter_map(|nth| match &kept.get(nth)?.what {
            What::Text(text) => Some((Of::Kept { item, nth }, text)),
            _ => None,
        });
        all.collect::<Vec<(Of, &Text)>>()
    };
    let mut out = kept(0..there.kept_before);
    let mut cells = 0;
    let row: &[Item] = if let What::Row(row) = what { row } else { &[] };
    let mut from = there.kept.len();
    for (nth, hung) in hung_in(what).into_iter().enumerate() {
        // What goes along with one of several stands about that one.
        let (before, all) = row.get(nth).map_or((0, 0), |one| (one.kept_before, one.kept.len()));
        out.extend(kept(from..from + before));
        if let What::Text(text) = hung {
            out.push((Of::Caption { item, nth }, text));
        }
        for inner in blocks::in_cells(hung) {
            if let What::Text(text) = &inner.what {
                out.push((Of::Cell { item, nth: cells }, text));
            }
            cells += 1;
        }
        out.extend(kept(from + before..from + all));
        from += all;
    }
    out.extend(kept(there.kept_before..there.kept.len()));
    out
}

impl Flow {
    /// Measures all the letters of a document.
    #[cfg(test)]
    pub fn new(read: Read) -> Flow {
        Flow::after(read, None)
    }

    /// The same for a document that is another after a change: what was there
    /// before is not measured again.
    pub fn after(read: Read, before: Option<&Flow>) -> Flow {
        let none = HashMap::new();
        Flow::knowing(read, before.map_or(&none, |b| &b.known))
    }

    /// The same, where some things are known as they were measured, by their keys.
    pub(super) fn knowing(read: Read, measured: &HashMap<u64, Arc<Block>>) -> Flow {
        let of_items: Vec<u64> = read.items.iter().map(|item| Job::of(item).key()).collect();
        // Those at the end have their text in the row.
        let at_foot = |n: usize| read.notes.get(n)?.text.as_ref();
        let of_notes: Vec<Option<u64>> = (0..read.notes.len()).map(|n| Some(Job::Note(at_foot(n)?).key())).collect();
        let items = of_items.iter().copied().zip(read.items.iter().map(Job::of));
        let notes = (0..read.notes.len()).filter_map(|n| Some((of_notes[n]?, Job::Note(at_foot(n)?))));
        let known = blocks::measure(items.chain(notes), measured);
        let rows = Rows::of(&read);
        let ties = Ties::of(&read, &rows);
        let mut calls: Vec<Vec<Call>> = Vec::with_capacity(read.items.len());
        let mut ended: Vec<Vec<usize>> = Vec::with_capacity(read.items.len());
        let mut keys = Vec::with_capacity(read.items.len());
        for (n, (item, key)) in read.items.iter().zip(&of_items).enumerate() {
            let (mut called, mut at_end) = (Vec::new(), Vec::new());
            for (of, text) in texts_of(n, item) {
                for &(note, at) in &text.ready.notes {
                    // One that stands within another comes right after it.
                    let mut open = vec![note];
                    while let Some(note) = open.pop() {
                        if let Some(key) = of_notes.get(note).copied().flatten() {
                            called.push(Call { of, at, note, block: known[&key].clone() });
                        }
                        let within = match read.notes.get(note).and_then(|n| n.at_end) {
                            Some(item) => {
                                at_end.push(item);
                                None
                            }
                            None => at_foot(note),
                        };
                        open.extend(within.iter().flat_map(|t| t.ready.notes.iter().rev().map(|n| n.0)));
                    }
                }
            }
            let mut h = DefaultHasher::new();
            (key, &item.kind, item.opens, item.paired).hash(&mut h);
            // The margins that its element says are of where it stands, and of the page that begins in it.
            let design = read.elements.get(item.element).map_or(0, |element| element.design);
            read.designs.get(design.wrapping_sub(1)).map(|holds| holds.mark).hash(&mut h);
            rows.mark(&read, n, &mut h);
            ties.mark(n, &mut h);
            for call in &called {
                (call.at, of_notes[call.note]).hash(&mut h);
            }
            keys.push(h.finish());
            calls.push(called);
            ended.push(at_end);
        }
        // The page that has the letter which something is said of a page by is made anew where that is another.
        // One that goes with a place after all things is of the last of them.
        for pin in &read.pins {
            let Some(key) = keys.len().checked_sub(1).map(|last| &mut keys[pin.item.min(last)]) else { continue };
            let mut h = DefaultHasher::new();
            let number = if let Goes::Page(number) = pin.goes { number } else { 0 };
            let goes = (pin.at, number, pin.goes == Goes::After);
            (*key, goes, &pin.here, serde_json::to_string(&pin.said).unwrap_or_default()).hash(&mut h);
            *key = h.finish();
        }
        let blocks = of_items.iter().map(|key| known[key].clone()).collect();
        Flow { read, rows, ties, blocks, calls, ended, keys, known, given: Default::default() }
    }

    /// Some things as they were measured, with the notes that are called in them.
    pub(super) fn measured(&self, items: impl Iterator<Item = usize>) -> HashMap<u64, Arc<Block>> {
        let all =
            items.flat_map(|n| std::iter::once(&self.blocks[n]).chain(self.calls[n].iter().map(|call| &call.block)));
        all.map(|block| (block.key, block.clone())).collect()
    }

    /// What each way of keeping two elements in step all through finds in them, by their ids.
    pub fn found(&self, a: &str, b: &str) -> Option<Found> {
        self.ties.found(&self.read, &self.rows, a, b)
    }

    /// The state the first page begins in.
    pub fn start(&self) -> State {
        let (at, begins) = self.settled(self.rows.first(), Begins::Text);
        // The pages that are laid before all text are those of the first stretch.
        let laid = self.rows.begins_laid().then(|| self.rows.runs_before(at.item).count());
        let shown = ShownHere::all(&self.read.pins);
        State { at, begins, held: laid.and_then(|count| count.checked_sub(1)), shown, ..State::default() }
    }

    /// The end of any text.
    pub(super) fn end(&self) -> At {
        At::start(self.blocks.len())
    }

    /// The first thing that something is left of; none where nothing is.
    pub(crate) fn left_of(&self, rest: &Rest) -> Option<usize> {
        let at = [Some(rest.at), rest.beside].into_iter().flatten().find(|at| !self.is_done(at));
        let put_off = || rest.put_off.first().map(|at| at.item);
        at.map(|at| at.item).or_else(put_off).or_else(|| Some(rest.owed.as_ref()?.notes.first()?.item))
    }

    /// Which of what boxes carry a thing is of, by its number in [`Read::carried`].
    /// The other of two that stand beside each other there is of what the first is.
    pub(crate) fn carried_by(&self, item: usize) -> Option<usize> {
        let there = self.read.items.get(item)?;
        match there.lane {
            Lane::Box(of) => Some(of),
            Lane::Right => match self.read.items.get(self.rows.pair(there.pair?)?.0)?.lane {
                Lane::Box(of) => Some(of),
                _ => None,
            },
            Lane::Text => None,
        }
    }

    /// All the text stands before this.
    pub fn is_done(&self, at: &At) -> bool {
        at.item >= self.blocks.len()
    }

    /// Every text of the document with its letters set.
    pub(crate) fn texts<'a>(&'a self, each: &mut dyn FnMut(&'a Measured)) {
        self.known.values().for_each(|block| block.texts(each));
    }

    /// What each formula of the document is set in.
    pub(crate) fn formulas<'a>(&'a self, each: &mut dyn FnMut(&'a InFonts)) {
        self.known.values().for_each(|block| block.formulas(each));
    }

    pub(crate) fn block(&self, of: Of) -> &Block {
        match of {
            Of::Item(item) | Of::Picture { item, .. } => &self.blocks[item],
            Of::Caption { item, nth } => {
                let caption = self.shot(item, nth).and_then(|shot| shot.caption.as_ref());
                caption.unwrap_or(&self.blocks[item])
            }
            Of::Kept { item, nth } => self.blocks[item].kept.get(nth).unwrap_or(&self.blocks[item]),
            Of::Cell { item, nth } => self.inner(item, nth).map_or(&self.blocks[item], |inner| &inner.block),
            Of::Note { item, nth } => &self.calls[item][nth].block,
        }
    }

    /// The pictures and other things that are hung where a thing is; none of any other thing.
    pub(crate) fn shots(&self, item: usize) -> &[Shot] {
        match self.blocks.get(item).map(|block| &block.kind) {
            Some(Kind::Hung { all, .. }) => all,
            _ => &[],
        }
    }

    /// What is in the cells of the tables that a thing is.
    pub(super) fn inner(&self, item: usize, nth: usize) -> Option<&Inner> {
        match &self.blocks.get(item)?.kind {
            Kind::Hung { cells, .. } => cells.get(nth),
            _ => None,
        }
    }

    /// How many things there are in those.
    pub(crate) fn cells(&self, item: usize) -> usize {
        match self.blocks.get(item).map(|block| &block.kind) {
            Some(Kind::Hung { cells, .. }) => cells.len(),
            _ => 0,
        }
    }

    /// The table that something in a box is.
    pub(crate) fn grid_of(&self, of: Of) -> Option<&Grid> {
        let Of::Picture { item, nth } = of else { return None };
        match &self.shot(item, nth)?.what {
            Hanging::Table(grid) => Some(grid),
            _ => None,
        }
    }

    /// Of several things beside each other that are set under each other, which of them a place in the row is at: any
    /// place in such a thing but its beginning, which is the first of them where they are set so (`down.rs`).
    pub(super) fn apart_at(&self, item: usize, at: usize) -> Option<usize> {
        (at > 0 && self.shots(item).len() > 1).then_some(at / APART)
    }

    /// The table that a thing is, or that one of several beside each other is that is set by itself.
    pub(super) fn grid_in(&self, item: usize, shot: Option<usize>) -> Option<&Grid> {
        match shot {
            None => self.grid(item),
            Some(nth) => self.grid_of(Of::Picture { item, nth }).filter(|grid| grid.rows > 0),
        }
    }

    /// Something of a thing is of the one of several beside each other that is set by itself, or of all of it.
    pub(super) fn is_of_shot(&self, of: Of, shot: Option<usize>) -> bool {
        let Some(shot) = shot else { return true };
        match of {
            Of::Picture { nth, .. } | Of::Caption { nth, .. } => nth == shot,
            // What goes along with all of them stands under the last.
            Of::Kept { item, nth } => match self.shot_of_kept(item, nth) {
                Some(own) => own == shot,
                None => shot + 1 == self.shots(item).len(),
            },
            Of::Cell { item, nth } => {
                self.grid_in(item, Some(shot)).is_some_and(|grid| grid.cells.iter().any(|c| c.inner.contains(&nth)))
            }
            _ => false,
        }
    }

    /// The one of several beside each other that a paragraph goes along with; nothing of one that goes with all of them.
    pub(super) fn shot_of_kept(&self, item: usize, nth: usize) -> Option<usize> {
        self.shots(item).iter().position(|shot| (shot.kept.0..shot.kept.2).contains(&nth))
    }

    /// The table that a thing is, where it is one and stands beside no other.
    pub(crate) fn grid(&self, item: usize) -> Option<&Grid> {
        match self.shots(item) {
            [Shot { what: Hanging::Table(grid), .. }] if grid.rows > 0 => Some(grid),
            _ => None,
        }
    }

    fn shot(&self, item: usize, nth: usize) -> Option<&Shot> {
        self.shots(item).get(nth)
    }

    /// The picture, the table or what else is hung that something in a box is, or is said of, as it was read.
    pub fn shown(&self, of: Of) -> Option<&Item> {
        let (Of::Picture { item, nth } | Of::Caption { item, nth }) = of else {
            return self.in_cell_of(of).filter(|item| !matches!(item.what, What::Text(_)));
        };
        let there = self.read.items.get(item)?;
        match &there.what {
            What::Row(all) => all.iter().filter(|of| blocks::is_hung(&of.what)).nth(nth),
            _ => Some(there),
        }
    }

    /// A paragraph that goes along with a thing, as it was read.
    pub fn kept_of(&self, of: Of) -> Option<&Item> {
        let Of::Kept { item, nth } = of else { return None };
        self.read.items.get(item)?.all_kept().nth(nth)
    }

    /// What is in a cell, as it was read.
    pub fn in_cell_of(&self, of: Of) -> Option<&Item> {
        let Of::Cell { item, nth } = of else { return None };
        blocks::in_cells(&self.read.items.get(item)?.what).nth(nth)
    }

    /// The number in [`Read::notes`] of a note that stands in a box.
    pub fn note(&self, of: Of) -> Option<usize> {
        match of {
            Of::Note { item, nth } => Some(self.calls.get(item)?.get(nth)?.note),
            _ => None,
        }
    }

    /// The notes a thing calls.
    pub(crate) fn calls(&self, item: usize) -> &[Call] {
        self.calls.get(item).map_or(&[], Vec::as_slice)
    }

    /// The notes it calls that stand at the end, by where they are in the row.
    pub(super) fn ended(&self, item: usize) -> &[usize] {
        self.ended.get(item).map_or(&[], Vec::as_slice)
    }

    pub(super) fn paragraph(&self, of: Of) -> Option<&Paragraph> {
        match &self.block(of).kind {
            Kind::Text(p) => Some(p),
            _ => None,
        }
    }

    /// The paragraph a thing is, with its letters.
    pub fn text(&self, of: Of) -> Option<&Measured> {
        self.paragraph(of).map(|p| &p.text)
    }

    pub fn sign(&self, of: Of) -> Option<&Single> {
        match (of, &self.block(of).kind) {
            (Of::Picture { .. }, _) => None,
            (_, Kind::Text(p)) => p.sign.as_ref(),
            _ => None,
        }
    }

    pub fn initial(&self, of: Of) -> Option<&Initial> {
        self.paragraph(of).and_then(|p| p.initial.as_ref())
    }

    pub fn whole(&self, of: Of) -> Option<&Frame> {
        match (of, &self.block(of).kind) {
            (Of::Picture { item, nth }, _) => match &self.shot(item, nth)?.what {
                Hanging::Formula { frame, .. } => Some(frame),
                _ => None,
            },
            (_, Kind::Whole { frame, .. }) => Some(frame),
            _ => None,
        }
    }

    /// A formula as it stands in a room so wide, with the room that is to be
    /// at its sides and its number after it: whole where it has room; else
    /// broken where the writer said that it may be, with the width it was
    /// broken in; and made so much smaller where it is still wider and its
    /// style says that it is made smaller to fit.
    /// Nothing for what is no formula.
    pub(super) fn formula_in(&self, of: Of, width: f64) -> Option<(Cow<'_, Frame>, Option<f64>, f64)> {
        let frame = self.whole(of)?;
        let (look, pad) = (self.look(of), self.block(of).pad);
        let number = self.beside_formula(of);
        let room = width - look.indent_start - look.indent_end - pad.start - pad.end - number;
        let broken = match &self.block(of).kind {
            Kind::Whole { parts, .. } => formula::broken(frame, parts, room, look),
            _ => None,
        };
        let (frame, at) = match broken {
            Some(broken) => (Cow::Owned(broken), Some(width)),
            None => (Cow::Borrowed(frame), None),
        };
        // Made smaller only where it is said to be (*Make smaller to fit*): else it stands past its room, which is told
        // of (`past` in `on_pages.rs`).
        let scale = if look.fits { (room / frame.width().to_pt().max(0.01)).clamp(LEAST_FORMULA, 1.0) } else { 1.0 };
        Some((frame, at, scale))
    }

    /// How much of the width what stands beside a formula takes, with the room between the two.
    pub(crate) fn beside_formula(&self, of: Of) -> f64 {
        let Kind::Whole { caption: (_, room), .. } = self.block(of).kind else { return 0.0 };
        self.kept_beside(of).map_or(0.0, |kept| self.width_of(kept) + room)
    }

    /// A formula as it stands: whole, or broken in a room so wide.
    pub fn whole_as(&self, of: Of, broken: Option<f64>) -> Option<Cow<'_, Frame>> {
        match broken {
            Some(width) => self.formula_in(of, width).map(|(frame, _, _)| frame),
            None => self.whole(of).map(Cow::Borrowed),
        }
    }

    /// The picture a thing is, where it could be read.
    pub fn picture_of(&self, of: Of) -> Option<&Shown> {
        let shot = match of {
            Of::Picture { item, nth } => self.shot(item, nth)?,
            // One in a cell is all there is to what it is of.
            Of::Cell { item, nth } => match &self.inner(item, nth)?.block.kind {
                Kind::Hung { all, .. } => all.first()?,
                _ => return None,
            },
            _ => return None,
        };
        match &shot.what {
            Hanging::Picture(seen) => seen.as_ref(),
            _ => None,
        }
    }

    pub fn look(&self, of: Of) -> &Look {
        &self.block(of).look
    }

    /// The pages of an element begin at a place.
    pub(super) fn opens(&self, at: &At) -> bool {
        self.blocks.get(at.item).is_some_and(|b| matches!(b.kind, Kind::Opening(_)))
    }

    /// Two texts that stand beside each other in one box begin with a thing.
    pub(super) fn two(&self, item: usize) -> Option<(usize, (usize, usize))> {
        let pair = self.read.items[item].pair?;
        Some((pair, self.rows.pair(pair)?))
    }

    /// A thing goes over all the columns of its box. A picture with text beside it stands in its own.
    pub(super) fn is_across(&self, item: usize) -> bool {
        self.is_sideways(item) || (self.blocks[item].look.across && self.two(item).is_none() && !self.goes_beside(item))
    }

    /// The text goes beside what is hung where a thing is.
    pub(super) fn goes_beside(&self, item: usize) -> bool {
        self.standing(item).is_some_and(|s| s.around != Around::None) && !self.is_sideways(item)
    }

    /// Whether a thing is nothing that is seen, and nothing is seen for it.
    /// A page or a column is ended in the running text and in a text of its own in a box, and not by
    /// what else a box carries, or is the same on every page, or by one of two texts beside each other.
    pub(super) fn is_nothing(&self, item: usize) -> bool {
        match self.blocks[item].kind {
            Kind::Nothing => self.two(item).is_none(),
            Kind::Break(_) => !self.goes_on(item) || self.two(item).is_some(),
            _ => false,
        }
    }

    /// The name in the running text of an element that has something under it in a box of its own: a title that it is
    /// known by, as that of an element in a box is, and no text that is left.
    pub(super) fn is_name_over_boxes(&self, item: usize) -> bool {
        let there = &self.read.items[item];
        let in_box = |n: usize| match self.read.items[n].lane {
            Lane::Box(of) => matches!(self.read.carried[of].cargo, Cargo::Element(_)),
            _ => false,
        };
        there.lane == Lane::Text && there.place.steps == [Step::Name] && self.rows.under(there.element).any(in_box)
    }

    /// A thing is of a text that goes on from page to page: the running text, or one of its own in a box.
    pub(super) fn goes_on(&self, item: usize) -> bool {
        match self.read.items[item].lane {
            Lane::Text => true,
            Lane::Right => false,
            Lane::Box(of) => matches!(&self.read.carried[of], Carried { cargo: Cargo::Element(_), same: false, .. }),
        }
    }

    /// What is left of a text in a box, without that the pages of an element begin, on those pages.
    pub(super) fn past_opening(&self, rest: Rest) -> Rest {
        let next = self.next(rest.at.item).filter(|_| rest.at.at == 0 && self.opens(&rest.at));
        next.map_or(rest.clone(), |next| Rest { at: At::start(next), ..rest })
    }

    /// What is left of a text in a box, without a page that ends before anything of it has come.
    pub(super) fn without_a_break(&self, rest: Rest) -> Rest {
        let begins = |at: &At| {
            let block = self.blocks.get(at.item);
            at.at == 0 && block.is_some_and(|b| matches!(b.kind, Kind::Break(_))) && self.before(at.item).is_none()
        };
        if begins(&rest.at) { Rest { at: self.settled(Some(rest.at.item), Begins::Text).0, ..rest } } else { rest }
    }

    /// A text that is at a place has come from before that, and does not begin there: neither the text nor what was said
    /// to begin a page.
    pub(super) fn goes_on_from(&self, at: &At) -> bool {
        !self.is_done(at) && (at.at > 0 || (self.before(at.item).is_some() && !self.begun(at)))
    }

    /// The place where a thing begins, or the first after it where it is
    /// nothing that stands in a box, and where that is to stand. One break is
    /// taken with it; a second leaves the page between them empty.
    pub(super) fn settled(&self, item: Option<usize>, mut begins: Begins) -> (At, Begins) {
        let mut item = item;
        let mut broken = false;
        while let Some(n) = item {
            let block = &self.blocks[n];
            match block.kind {
                _ if self.is_nothing(n) => {}
                Kind::Break(_) if broken => break,
                Kind::Break(kind) => {
                    broken = true;
                    begins = begins.max(match kind {
                        BreakKind::Page => Begins::Page,
                        BreakKind::Column => Begins::Column,
                    });
                }
                Kind::Opening(opening) => {
                    begins = begins.max(opening);
                    break;
                }
                _ => {
                    begins = begins.max(block.look.begins);
                    if self.turns(n) {
                        begins = begins.max(Begins::Page);
                    }
                    break;
                }
            }
            item = self.rows.after(n);
        }
        (item.map_or(self.end(), At::start), begins)
    }

    /// Where the text of an element begins whose pages open with a thing, and
    /// whether that is to stand on the first of them: nothing does where
    /// another element opens, where what comes stands on other pages than this, as after an element with nothing in it, or
    /// where the writer ended the page at once.
    pub(super) fn opened(&self, opening: usize) -> (At, Begins, bool) {
        let first = self.next(opening);
        let is_other = |n: usize| matches!(self.blocks[n].kind, Kind::Break(_) | Kind::Opening(_)) || self.turns(n);
        let here = first.is_some_and(|n| !is_other(n));
        match first.filter(|_| here) {
            Some(n) => (At::start(n), Begins::Text, true),
            None => {
                let (at, begins) = self.settled(first, Begins::Text);
                (at, begins, false)
            }
        }
    }

    /// The last thing before another in its text, and the first after it, that is something.
    pub(super) fn before(&self, item: usize) -> Option<usize> {
        std::iter::successors(self.rows.before(item), |&n| self.rows.before(n)).find(|&n| !self.is_nothing(n))
    }

    pub(super) fn next(&self, item: usize) -> Option<usize> {
        std::iter::successors(self.rows.after(item), |&n| self.rows.after(n)).find(|&n| !self.is_nothing(n))
    }

    /// The first thing after some place in a text that stands in a box. Where
    /// there is none, the end of it: where another would be, were it there.
    pub(super) fn set_after(&self, item: usize) -> usize {
        let after = std::iter::successors(self.rows.after(item), |&n| self.rows.after(n));
        // What a box carries goes on in the row right after it, but where something stands that a box names itself.
        let named = |n: usize| self.carried_by(n).is_some_and(|of| self.read.carried[of].cargo.is_given());
        let last = || match self.read.items[item].lane {
            Lane::Text => self.blocks.len(),
            _ => (item + 1..self.blocks.len()).find(|&n| !named(n)).unwrap_or(self.blocks.len()),
        };
        after.into_iter().find(|&n| self.blocks[n].is_set()).unwrap_or_else(last)
    }

    /// Something is hung where a thing is, which may stand elsewhere than where it was written.
    pub(super) fn is_hung(&self, item: usize) -> bool {
        matches!(self.blocks[item].kind, Kind::Hung { .. })
    }

    /// The last thing before another that is not hung: those may stand elsewhere than where they were written.
    fn before_pictures(&self, item: usize) -> Option<usize> {
        std::iter::successors(self.before(item), |&n| self.before(n)).find(|&n| !self.is_hung(n))
    }

    /// The thing that decides how one begins: the one before it in its text, or itself. Images and tables that go on
    /// from the page before are passed as whole ones are: how the paragraph after them begins is by what stands before them.
    pub(super) fn decides(&self, at: &At) -> usize {
        if self.is_done(at) || (at.at > 0 && !self.is_hung(at.item)) {
            return at.item;
        }
        self.before_pictures(at.item).or_else(|| self.before(at.item)).unwrap_or(at.item)
    }

    fn kind(&self, of: Of) -> &str {
        match of {
            Of::Item(item) | Of::Picture { item, .. } => &self.read.items[item].kind,
            Of::Caption { .. } => CAPTION,
            Of::Kept { .. } => self.kept_of(of).map_or(CAPTION, |item| &item.kind),
            Of::Cell { .. } => self.in_cell_of(of).map_or("cell", |item| &item.kind),
            Of::Note { .. } => "note",
        }
    }

    /// The room between two things after one another.
    pub(super) fn between(&self, a: Of, b: Of) -> f64 {
        let (over, under) = (self.look(a), self.look(b));
        let paired = match b {
            Of::Item(item) => self.read.items[item].paired,
            Of::Cell { .. } => self.in_cell_of(b).is_some_and(|item| item.paired),
            _ => false,
        };
        match under.between {
            Some(between) if paired || self.kind(a) == self.kind(b) => between,
            _ => over.after.max(under.before),
        }
    }

    /// The same in a box where that about headings and what is hung is more than it would be ([`Space::grows`]).
    pub(super) fn between_in(&self, a: Of, b: Of, space: &Space) -> f64 {
        self.between(a, b) + if space.grows > 0.0 && self.grows_between(a, b) { space.grows } else { 0.0 }
    }

    /// One of two things after one another is the name of an element, or an image, a table or an equation.
    pub(super) fn grows_between(&self, a: Of, b: Of) -> bool {
        let grows = |n: usize| {
            self.read.items[n].place.steps == [Step::Name]
                || matches!(self.blocks[n].kind, Kind::Hung { .. } | Kind::Whole { .. })
        };
        a.item() != b.item() && (grows(a.item()) || grows(b.item()))
    }

    /// Two things after one another stand on one ground, which goes on between them.
    pub(super) fn joined(&self, a: Of, b: Of) -> bool {
        let ground = |l: &Look| {
            let sides = [l.indent_start, l.indent_end, l.inset];
            (l.ground.clone(), sides)
        };
        let (over, under) = (self.block(a), self.block(b));
        let alike = |a: &Look, b: &Look| ground(a) == ground(b) && a.edges() == b.edges();
        over.on_ground() && self.kind(a) == self.kind(b) && alike(&over.look, &under.look)
    }

    /// A thing stands in a box.
    pub(crate) fn is_set(&self, item: usize) -> bool {
        self.blocks[item].is_set()
    }

    /// A thing is said to begin a page, by itself or as the first of an element with pages of its own.
    pub(crate) fn begins_page(&self, item: usize) -> bool {
        self.begun(&At::start(item)) && self.blocks[item].look.begins != Begins::Column
    }

    /// The text comes out of an element that has pages of its own, and goes on
    /// with what stands on others: so that begins one of them.
    fn turns(&self, item: usize) -> bool {
        let opens = matches!(self.blocks[item].kind, Kind::Opening(_));
        let is_text = self.read.items[item].lane == Lane::Text;
        is_text && !opens && self.before(item).is_some_and(|before| self.rows.run(before) != self.rows.run(item))
    }

    /// A thing begins here that was said to begin a page or a column, or the
    /// first of an element that has pages of its own.
    pub(super) fn begun(&self, at: &At) -> bool {
        at.at == 0
            && (self.blocks[at.item].look.begins != Begins::Text
                || self.turns(at.item)
                || self.before(at.item).is_some_and(|n| matches!(self.blocks[n].kind, Kind::Opening(_))))
    }

    /// How far in the first line of a paragraph stands: where it does not
    /// follow another, its beginning is seen without that.
    pub(super) fn first_indent(&self, of: Of) -> f64 {
        let look = self.look(of);
        let follows = match of {
            // Two texts begin beside each other alike: after two others, or not.
            Of::Item(item) if self.two(item).is_some_and(|(_, (left, right))| item == left || item == right) => {
                let left = self.two(item).map_or(item, |two| two.1.0);
                self.before(left).is_some_and(|before| self.two(before).is_some())
            }
            Of::Item(item) => {
                !self.begun(&At::start(item))
                    && self.before_pictures(item).is_some_and(|before| {
                        matches!(self.blocks[before].kind, Kind::Text(_)) && !self.read.items[before].opens
                    })
            }
            Of::Picture { .. } | Of::Caption { .. } | Of::Kept { .. } => false,
            Of::Cell { item, nth } => self.inner(item, nth).is_some_and(|inner| !inner.first),
            Of::Note { .. } => true,
        };
        if follows || look.indent_always || look.indent_first < 0.0 { look.indent_first } else { 0.0 }
    }

    /// The lines of a paragraph or a note from a place in it on, as wide as the box lets them be.
    pub(super) fn lines(&self, of: Of, from: (usize, Carry), width: f64, bounds: Bounds) -> Arc<Vec<Line>> {
        self.lines_in(of, from, &[(0.0, width)], bounds, First::at(self.first_indent(of)))
    }

    /// The same, each in a room of its own, the last being that of all the
    /// rest; and the first of all beginning as is said.
    pub(super) fn lines_in(
        &self,
        of: Of,
        (at, carry): (usize, Carry),
        rooms: &[(f64, f64)],
        Bounds { followed, whole, stop }: Bounds,
        First { within, beside, large }: First,
    ) -> Arc<Vec<Line>> {
        let block = self.block(of);
        let Kind::Text(paragraph) = &block.kind else { return Arc::default() };
        let Paragraph { text, initial, .. } = &**paragraph;
        let (look, pad) = (&block.look, &block.pad);
        let indent = look.indent_start + pad.start;
        let room = |&(x, width): &(f64, f64)| Room {
            x: x + indent,
            width: (width - indent - look.indent_end - pad.end).max(1.0),
        };
        let mut rooms: Vec<Room> = rooms.iter().map(room).collect();
        let (mut start, mut first) = (at, (at == 0).then_some(within));
        if let Some(initial) = initial.as_ref().filter(|_| at == 0) {
            (start, first) = (initial.rest, Some(0.0));
            let last = *rooms.last().expect("a paragraph has a room");
            if rooms.len() <= initial.lines {
                rooms.resize(initial.lines + 1, last);
            }
            for room in &mut rooms[..initial.lines] {
                let width = initial.width_at(large);
                (room.x, room.width) = (room.x + width, (room.width - width).max(1.0));
            }
        }
        // What is said of a paragraph, and what it is given while a page is made, is of all its lines: so it
        // is asked where it begins, and what goes on from another box is divided as it comes.
        let more = match of {
            Of::Item(item) if at == 0 => look.more_lines + self.given_to(item),
            _ => 0,
        };
        let lines = text.lines(&Want { start, first, beside, carry, rooms: &rooms, followed, whole, stop, more });
        if lines.is_empty() {
            // Nothing is written in it, or no more than its first letter: what is before its lines stands alone.
            let end = text.ready.text.len();
            return Arc::new(vec![Line {
                start,
                room: rooms[0],
                wide: rooms[0].width,
                last: true,
                end_of_paragraph: true,
                next: end,
                end,
                ..Line::default()
            }]);
        }
        lines
    }
}
