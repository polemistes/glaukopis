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
//! where a page would else have a hole in it.
//!
//! Every text of the document goes through boxes so: the running text, and
//! what a box carries (`rows.rs`). Where two texts stand beside each other in
//! one box, their lines are put in as they come down the page, whichever
//! has come the least far, so that a box ends for both at one height.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use typst::layout::Frame;

use super::blocks::{self, Block, Initial, Job, Kind, Paragraph, Single};
use super::design::Notes;
use super::feet::Foot;
use super::lines::{Carry, Line, Measured, Room, Want};
use super::reading::{Beside, Lane, Read, What};
use super::ready::Ready;
use super::rows::Rows;
use super::settings::{Align, Begins, Look};
use super::sheet::Fit;
use crate::document::{BreakKind, NotePlace, Side};

/// So many empty lines it is worth that no line of a paragraph stands alone.
const LINE_ALONE: f64 = 12.0;
/// That a paragraph is kept whole which is to be, and a heading with its text: any number.
const DIVIDED: f64 = 1_000.0;
const PARTED: f64 = 2_000.0;
/// That no word is divided at the foot.
const DIVIDED_WORD: f64 = 3.0;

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
}

/// A note that was called: by which thing, which of its notes it is, and on
/// which line of the page where the lines are counted.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Called {
    pub item: usize,
    pub nth: usize,
    pub line: Option<usize>,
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
    /// What is left of the text that keeps pace with this in boxes of its own.
    pub pace: Option<Rest>,
    /// What boxes carry and had no room for yet.
    pub waits: Vec<Rest>,
    /// What was carried before the text had come to where it stands, by its first thing.
    pub ahead: Vec<usize>,
    /// How many pages came before it of the element whose pages these are.
    pub nth: usize,
}

/// What is left of a text that boxes of its own carry: from where it goes
/// on, with the other of two texts that stand beside each other there, and
/// the notes that were called before it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Rest {
    pub at: At,
    pub beside: Option<At>,
    pub owed: Option<Owed>,
}

impl Rest {
    /// All of it, from a thing on.
    pub fn start(item: usize) -> Rest {
        Rest { at: At::start(item), ..Rest::default() }
    }

    pub fn state(&self) -> State {
        State { at: self.at, beside: self.beside, owed: self.owed.clone(), ..State::default() }
    }
}

impl State {
    pub fn rest(&self) -> Rest {
        Rest { at: self.at, beside: self.beside, owed: self.owed.clone() }
    }
}

/// The room of a box, and how the lines of its text stand in it.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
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
    /// Text stands right over it, and its first line is as far from that as from any other.
    pub under: bool,
    /// What has no room in it can go to another, so that it may be left empty.
    pub pass: bool,
    /// Its notes stand in the next box.
    pub later: bool,
    /// How many lines there are before it on the page, where they are counted.
    pub lines: Option<usize>,
}

/// What a thing in a box is of: one of the row, by its number in
/// [`Read::items`], what is said under a picture there, or the `nth` of the
/// notes that one calls.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Of {
    Item(usize),
    Caption(usize),
    Note { item: usize, nth: usize },
}

impl Of {
    /// The thing of the row it belongs to.
    pub fn item(&self) -> usize {
        match *self {
            Of::Item(item) | Of::Caption(item) | Of::Note { item, .. } => item,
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

#[derive(Debug, Clone, PartialEq)]
pub enum Stands {
    Line(Line),
    /// The sign before a paragraph, or the number of a formula.
    Sign,
    /// The first letters of a paragraph, made larger.
    Initial,
    /// A formula.
    Whole,
    /// A picture, in a room so large.
    Picture {
        width: f64,
        height: f64,
        fit: Fit,
    },
    /// What is behind a paragraph and the lines about it, which are open
    /// where it goes on from the box before or into the next.
    Ground {
        width: f64,
        height: f64,
        begins: bool,
        ends: bool,
    },
    /// Words beside a line.
    Aside {
        words: String,
        what: Aside,
    },
    /// The line over the notes.
    Rule {
        width: f64,
        height: f64,
        colour: String,
    },
}

/// What some words beside a line are.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Aside {
    /// The number of the line.
    Number,
    /// The writer's words in the margin.
    Margin,
    /// The number of the line that a note is to.
    Note,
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
    /// How many of its lines are counted.
    pub lines: usize,
}

/// A note that is called in a text, and where its sign is there.
#[derive(Debug)]
pub(super) struct Call {
    pub at: usize,
    /// Its number in [`Read::notes`].
    pub note: usize,
    pub block: Arc<Block>,
}

/// A document ready to be put into boxes.
#[derive(Debug)]
pub struct Flow {
    pub read: Read,
    pub(super) rows: Rows,
    blocks: Vec<Arc<Block>>,
    /// Of every thing in the row, the notes it calls that stand at the foot.
    calls: Vec<Vec<Call>>,
    /// Of every thing in the row, what tells it from every other that would
    /// come to something else on a page, its notes with it.
    pub(super) keys: Vec<u64>,
    /// What was measured, by its key.
    known: HashMap<u64, Arc<Block>>,
}

/// Lines so far apart stand all on lines of a grid, where the first does.
fn on_lines_of(spacing: f64, step: f64) -> bool {
    let of = spacing / step;
    step > 0.0 && of > 0.5 && (of - of.round()).abs() < 0.001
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
    /// Its number on the page, where its lines are counted; of a note that of the line it is to.
    pub number: Option<usize>,
    /// Where the text goes on after it, and the other of two.
    pub then: (At, Option<At>),
    /// Of two texts beside each other, the last line of the other when this was put in.
    pub other: Option<usize>,
}

impl Row {
    fn ends(&self) -> bool {
        self.line.is_none_or(|l| l.end_of_paragraph)
    }
}

/// What a box would hold if it held as much as it can.
#[derive(Debug, Default)]
pub(super) struct Laid {
    pub rows: Vec<Row>,
    pub foot: Foot,
    /// Where the next box begins, where the text came to an end before the
    /// box did; none where a row had no room.
    pub ended: Option<(At, Begins)>,
    /// How many of the rows are counted.
    count: usize,
    /// The last thing that was looked at, of the text and of the other of two.
    last: [Option<usize>; 2],
}

/// The lines of the paragraphs in a box that are other than the best for the sake of its foot.
type Chosen = HashMap<usize, Arc<Vec<Line>>>;

/// A text on its way down a box.
#[derive(Debug)]
struct Cursor {
    /// What it has of the width of the box.
    x: f64,
    width: f64,
    /// Which two texts it is one of, and whether it is the other.
    pair: Option<usize>,
    right: bool,
    /// The thing it is at, and where in that it begins.
    item: Option<usize>,
    from: (usize, Carry),
    open: Option<Open>,
    /// How far down the box is taken.
    y: f64,
    last: Option<Of>,
    /// Nothing stands over it in the box.
    top: bool,
    /// Its lines that stand loose since the last on the grid, by their
    /// number in the box; none where none stood on it yet.
    loose: Option<Vec<usize>>,
    ended: bool,
}

/// A thing whose lines are being put in.
#[derive(Debug)]
struct Open {
    lines: Arc<Vec<Line>>,
    nth: usize,
    top: f64,
    /// It begins a page as it was said to.
    begun: bool,
}

/// Two texts on their way down beside each other.
#[derive(Debug)]
struct Two {
    sides: [Cursor; 2],
    /// Where the running text goes on after them.
    after: Option<usize>,
    /// The last line of each.
    rows: [Option<usize>; 2],
}

/// What comes next in a text.
enum Next {
    /// A line, how far it was moved to stand on the grid, and whether it stands there.
    Line(Box<Row>, f64, bool),
    /// Two texts that stand beside each other.
    Two(usize),
    End(At, Begins),
}

impl Flow {
    /// Measures all the letters of a document.
    pub fn new(read: Read) -> Flow {
        Flow::after(read, None)
    }

    /// The same for a document that is another after a change: what was there
    /// before is not measured again.
    pub fn after(read: Read, before: Option<&Flow>) -> Flow {
        let of_items: Vec<u64> = read.items.iter().map(|item| Job::What(&item.what).key()).collect();
        // Notes at the end of the text are to come with what else stands there.
        let at_foot = |n: usize| {
            let note = read.notes.get(n)?;
            note.text.as_ref().filter(|_| note.stands != Some(NotePlace::End))
        };
        let of_notes: Vec<Option<u64>> = (0..read.notes.len()).map(|n| Some(Job::Note(at_foot(n)?).key())).collect();
        let items = of_items.iter().copied().zip(read.items.iter().map(|item| Job::What(&item.what)));
        let notes = (0..read.notes.len()).filter_map(|n| Some((of_notes[n]?, Job::Note(at_foot(n)?))));
        let none = HashMap::new();
        let known = blocks::measure(items.chain(notes), before.map_or(&none, |b| &b.known));
        let rows = Rows::of(&read);
        let mut calls: Vec<Vec<Call>> = Vec::with_capacity(read.items.len());
        let mut keys = Vec::with_capacity(read.items.len());
        for (n, (item, key)) in read.items.iter().zip(&of_items).enumerate() {
            let mut called = Vec::new();
            if let What::Text(text) = &item.what {
                for &(note, at) in &text.ready.notes {
                    // One that stands within another comes right after it.
                    let mut open = vec![note];
                    while let Some(note) = open.pop() {
                        if let Some(key) = of_notes.get(note).copied().flatten() {
                            called.push(Call { at, note, block: known[&key].clone() });
                        }
                        let within = read.notes.get(note).and_then(|n| n.text.as_ref());
                        open.extend(within.iter().flat_map(|t| t.ready.notes.iter().rev().map(|n| n.0)));
                    }
                }
            }
            let mut h = DefaultHasher::new();
            (key, &item.kind, item.opens, item.paired).hash(&mut h);
            rows.mark(&read, n, &mut h);
            for call in &called {
                (call.at, of_notes[call.note]).hash(&mut h);
            }
            keys.push(h.finish());
            calls.push(called);
        }
        let blocks = of_items.iter().map(|key| known[key].clone()).collect();
        Flow { read, rows, blocks, calls, keys, known }
    }

    /// The state the first page begins in.
    pub fn start(&self) -> State {
        let first = self.read.items.iter().position(|i| i.lane == Lane::Text);
        let (at, begins) = self.settled(first, Begins::Text);
        State { at, begins, ..State::default() }
    }

    /// The end of any text.
    pub(super) fn end(&self) -> At {
        At::start(self.blocks.len())
    }

    /// The first thing that something is left of; none where nothing is.
    pub(super) fn left_of(&self, rest: &Rest) -> Option<usize> {
        let at = [Some(rest.at), rest.beside].into_iter().flatten().find(|at| !self.is_done(at));
        at.map(|at| at.item).or_else(|| Some(rest.owed.as_ref()?.notes.first()?.item))
    }

    /// All the text stands before this.
    pub fn is_done(&self, at: &At) -> bool {
        at.item >= self.blocks.len()
    }

    pub(super) fn block(&self, of: Of) -> &Block {
        match of {
            Of::Item(item) => &self.blocks[item],
            Of::Caption(item) => match &self.blocks[item].kind {
                Kind::Picture { caption: Some(caption), .. } => caption,
                _ => &self.blocks[item],
            },
            Of::Note { item, nth } => &self.calls[item][nth].block,
        }
    }

    /// The number in [`Read::notes`] of a note that stands in a box.
    pub fn note(&self, of: Of) -> Option<usize> {
        match of {
            Of::Item(_) | Of::Caption(_) => None,
            Of::Note { item, nth } => Some(self.calls.get(item)?.get(nth)?.note),
        }
    }

    /// The notes a thing calls.
    pub(super) fn calls(&self, item: usize) -> &[Call] {
        self.calls.get(item).map_or(&[], Vec::as_slice)
    }

    fn paragraph(&self, of: Of) -> Option<&Paragraph> {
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
        match &self.block(of).kind {
            Kind::Text(p) => p.sign.as_ref(),
            Kind::Whole { number, .. } => number.as_deref(),
            _ => None,
        }
    }

    pub fn initial(&self, of: Of) -> Option<&Initial> {
        self.paragraph(of).and_then(|p| p.initial.as_ref())
    }

    pub fn whole(&self, of: Of) -> Option<&Frame> {
        match &self.block(of).kind {
            Kind::Whole { frame, .. } => Some(frame),
            _ => None,
        }
    }

    /// The picture a thing is, where it could be read.
    pub fn picture_of(&self, of: Of) -> Option<&super::picture::Shown> {
        match &self.blocks.get(of.item())?.kind {
            Kind::Picture { seen, .. } => seen.as_ref(),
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
    fn two(&self, item: usize) -> Option<(usize, (usize, usize))> {
        let pair = self.read.items[item].pair?;
        Some((pair, self.rows.pair(pair)?))
    }

    /// A thing goes over all the columns of its box.
    pub(super) fn is_across(&self, item: usize) -> bool {
        self.blocks[item].look.across && self.two(item).is_none()
    }

    /// Whether a thing is nothing that is seen, and nothing is seen for it.
    /// A page or a column is ended in the running text alone, and not by
    /// what a box carries or by one of two texts beside each other.
    fn is_nothing(&self, item: usize) -> bool {
        match self.blocks[item].kind {
            Kind::Nothing => self.two(item).is_none(),
            Kind::Break(_) => self.read.items[item].lane != Lane::Text || self.two(item).is_some(),
            _ => false,
        }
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
                    break;
                }
            }
            item = self.rows.after(n);
        }
        (item.map_or(self.end(), At::start), begins)
    }

    /// Where the text of an element begins whose pages open with a thing, and
    /// whether that is to stand on the first of them: nothing does where
    /// another element opens, or the writer ended the page at once.
    pub(super) fn opened(&self, opening: usize) -> (At, Begins, bool) {
        let first = self.next(opening);
        let here = first.is_some_and(|n| !matches!(self.blocks[n].kind, Kind::Break(_) | Kind::Opening(_)));
        match first.filter(|_| here) {
            Some(n) => (At::start(n), Begins::Text, true),
            None => {
                let (at, begins) = self.settled(first, Begins::Text);
                (at, begins, false)
            }
        }
    }

    /// The last thing before another in its text, and the first after it, that is something.
    fn before(&self, item: usize) -> Option<usize> {
        std::iter::successors(self.rows.before(item), |&n| self.rows.before(n)).find(|&n| !self.is_nothing(n))
    }

    fn next(&self, item: usize) -> Option<usize> {
        std::iter::successors(self.rows.after(item), |&n| self.rows.after(n)).find(|&n| !self.is_nothing(n))
    }

    /// The first thing after some place in a text that stands in a box. Where
    /// there is none, the end of it: where another would be, were it there.
    fn set_after(&self, item: usize) -> usize {
        let after = std::iter::successors(self.rows.after(item), |&n| self.rows.after(n));
        let last = if self.read.items[item].lane == Lane::Text { self.blocks.len() } else { item + 1 };
        after.into_iter().find(|&n| self.blocks[n].is_set()).unwrap_or(last)
    }

    /// The thing that decides how one begins: the one before it in its text, or itself.
    pub(super) fn decides(&self, at: &At) -> usize {
        if at.at > 0 || self.is_done(at) {
            return at.item;
        }
        self.before(at.item).unwrap_or(at.item)
    }

    fn kind(&self, of: Of) -> &str {
        match of {
            Of::Item(item) => &self.read.items[item].kind,
            Of::Caption(_) => "caption",
            Of::Note { .. } => "note",
        }
    }

    /// The room between two things after one another.
    pub(super) fn between(&self, a: Of, b: Of) -> f64 {
        let (over, under) = (self.look(a), self.look(b));
        let paired = matches!(b, Of::Item(item) if self.read.items[item].paired);
        match under.between {
            Some(between) if paired || self.kind(a) == self.kind(b) => between,
            _ => over.after.max(under.before),
        }
    }

    /// Two things after one another stand on one ground, which goes on between them.
    pub(super) fn joined(&self, a: Of, b: Of) -> bool {
        let ground = |l: &Look| {
            let sides = [l.indent_start, l.indent_end, l.inset, l.border_width];
            (l.ground.clone(), l.border.clone(), l.border_sides.clone(), sides)
        };
        let (over, under) = (self.block(a), self.block(b));
        over.on_ground() && self.kind(a) == self.kind(b) && ground(&over.look) == ground(&under.look)
    }

    /// A thing begins here that was said to begin a page or a column, or the
    /// first of an element that has pages of its own.
    fn begun(&self, at: &At) -> bool {
        at.at == 0
            && (self.blocks[at.item].look.begins != Begins::Text
                || self.before(at.item).is_some_and(|n| matches!(self.blocks[n].kind, Kind::Opening(_))))
    }

    /// How far in the first line of a paragraph stands: where it does not
    /// follow another, its beginning is seen without that.
    fn first_indent(&self, of: Of) -> f64 {
        let look = self.look(of);
        let follows = match of {
            // Two texts begin beside each other alike: after two others, or not.
            Of::Item(item) if self.two(item).is_some_and(|(_, (left, right))| item == left || item == right) => {
                let left = self.two(item).map_or(item, |two| two.1.0);
                self.before(left).is_some_and(|before| self.two(before).is_some())
            }
            Of::Item(item) => {
                !self.begun(&At::start(item))
                    && self.before(item).is_some_and(|before| {
                        matches!(self.blocks[before].kind, Kind::Text(_)) && !self.read.items[before].opens
                    })
            }
            Of::Caption(_) => false,
            Of::Note { .. } => true,
        };
        if follows || look.indent_always || look.indent_first < 0.0 { look.indent_first } else { 0.0 }
    }

    /// The lines of a paragraph or a note from a place in it on, as wide as the box lets them be.
    pub(super) fn lines(&self, of: Of, (at, carry): (usize, Carry), width: f64, whole: &[usize]) -> Arc<Vec<Line>> {
        self.lines_after(of, (at, carry), width, whole, 0.0)
    }

    /// The same, the first line beginning so much further in, after something that stands before it.
    pub(super) fn lines_after(
        &self,
        of: Of,
        (at, carry): (usize, Carry),
        width: f64,
        whole: &[usize],
        further: f64,
    ) -> Arc<Vec<Line>> {
        let block = self.block(of);
        let Kind::Text(paragraph) = &block.kind else { return Arc::default() };
        let Paragraph { text, initial, .. } = &**paragraph;
        let (look, pad) = (&block.look, &block.pad);
        let x = look.indent_start + pad.start;
        let width = (width - x - look.indent_end - pad.end).max(1.0);
        let usual = Room { x, width };
        let (mut start, mut first) = (at, (at == 0).then(|| self.first_indent(of) + further));
        let mut rooms = Vec::new();
        if let Some(initial) = initial.as_ref().filter(|_| at == 0) {
            (start, first) = (initial.rest, Some(0.0));
            let beside = Room { x: x + initial.width, width: (width - initial.width).max(1.0) };
            rooms.resize(initial.lines, beside);
        }
        rooms.push(usual);
        let lines = text.lines(&Want { start, first, carry, rooms: &rooms, whole });
        if lines.is_empty() {
            // Nothing is written in it, or no more than its first letter: what is before its lines stands alone.
            let end = text.ready.text.len();
            return Arc::new(vec![Line {
                start,
                room: rooms[0],
                last: true,
                end_of_paragraph: true,
                next: end,
                end,
                ..Line::default()
            }]);
        }
        lines
    }

    /// What comes next in a text on its way down a box.
    fn come(&self, c: &mut Cursor, laid: &mut Laid, space: &Space, chosen: &Chosen) -> Next {
        loop {
            let ended = |item: usize, at: usize, carry: Carry| Next::End(At { item, at, carry }, Begins::Text);
            // Two texts beside each other are put in as one, and neither ends before the other.
            let one_of_two = c.pair.is_some();
            let there = |item: usize, at: usize| !one_of_two && space.goal.is_some_and(|goal| (item, at) >= goal);
            let other_band = |across: bool| !one_of_two && space.across.is_some_and(|only| only != across);
            let Some(item) = c.item else { return Next::End(self.end(), Begins::Text) };
            let of = Of::Item(item);
            let block = &self.blocks[item];
            let look = &block.look;
            if let Some(open) = &c.open {
                if open.nth < open.lines.len().max(1) {
                    let before = open.nth.checked_sub(1).map(|n| open.lines[n]);
                    let (at, carry) = before.map_or(c.from, |line| (line.next, line.carry));
                    if there(item, at) {
                        return ended(item, at, carry);
                    }
                    return self.row(c, space);
                }
                if let Some(initial) = self.initial(of).filter(|_| c.from.0 == 0) {
                    c.y = c.y.max(open.top + initial.lines as f64 * look.line_spacing);
                }
                if !self.next(item).is_some_and(|next| self.joined(of, Of::Item(next))) {
                    c.y += block.pad.foot;
                }
                (c.open, c.from) = (None, Default::default());
                c.item = self.rows.after(item).filter(|&n| c.pair.is_none() || self.read.items[n].pair == c.pair);
                continue;
            }
            laid.last[usize::from(c.right)] = Some(item);
            if there(item, c.from.0) {
                return ended(item, c.from.0, c.from.1);
            }
            if let Some((pair, _)) = self.two(item).filter(|_| !one_of_two) {
                return if other_band(false) { ended(item, c.from.0, c.from.1) } else { Next::Two(pair) };
            }
            match block.kind {
                _ if self.is_nothing(item) || matches!(block.kind, Kind::Nothing) => {
                    c.item = self.rows.after(item).filter(|&n| c.pair.is_none() || self.read.items[n].pair == c.pair);
                    continue;
                }
                Kind::Break(_) | Kind::Opening(_) => {
                    let (at, begins) = self.settled(Some(item), Begins::Text);
                    return Next::End(at, begins);
                }
                _ => {}
            }
            if other_band(look.across) {
                return ended(item, c.from.0, c.from.1);
            }
            // What begins a page as it was said to has its room over it; at the top of any other, nothing has.
            let begun = self.begun(&At { item, at: c.from.0, carry: c.from.1 }) && c.pair.is_none();
            if begun && !laid.rows.is_empty() {
                let (at, begins) = self.settled(Some(item), Begins::Text);
                return Next::End(at, begins);
            }
            let joined = match c.last {
                Some(last) => {
                    c.y += self.between(last, of);
                    self.joined(last, of)
                }
                None => {
                    c.y += if begun { look.before } else { 0.0 };
                    false
                }
            };
            if !joined {
                c.y += block.pad.top;
            }
            c.last = Some(of);
            let lines = match chosen.get(&item) {
                Some(lines) => lines.clone(),
                None => self.lines(of, c.from, c.width, &[]),
            };
            c.open = Some(Open { lines, nth: 0, top: c.y, begun });
        }
    }

    /// The next line of the thing a text is at, where it would stand.
    fn row(&self, c: &Cursor, space: &Space) -> Next {
        let (Some(item), Some(open)) = (c.item, &c.open) else { return Next::End(self.end(), Begins::Text) };
        let of = Of::Item(item);
        let block = &self.blocks[item];
        let look = &block.look;
        let line = open.lines.get(open.nth).copied();
        let (mut up, down, deep) = block.takes(line.as_ref());
        if c.top && !open.begun {
            // The letters of the first line reach the top of the box.
            up -= (block.band.0 - block.reach.0).max(0.0);
        }
        let mut base = c.y + up;
        let grid = space.grid.filter(|g| look.grid && on_lines_of(look.line_spacing, g.1));
        let mut over = 0.0;
        if let Some((first, step)) = grid {
            let on = first + ((base - first) / step - 0.01).ceil().max(0.0) * step;
            (over, base) = (on - base, on);
        }
        // Large letters need their lines, however few the paragraph has.
        let initial = self.initial(of).filter(|_| c.from.0 == 0 && open.nth == 0);
        let under = initial.map_or(0.0, |i| (i.lines - 1) as f64 * look.line_spacing);
        let row = Row {
            of,
            nth: open.nth,
            count: open.lines.len().max(1),
            from_start: c.from.0 == 0,
            x: c.x,
            width: c.width,
            y: base,
            up,
            down,
            bottom: base + under + deep + block.pad.foot,
            line,
            number: None,
            then: (self.after_row(c, item, line.as_ref()), None),
            other: None,
        };
        Next::Line(Box::new(row), over, grid.is_some())
    }

    /// Where a text goes on after a line of a thing.
    fn after_row(&self, c: &Cursor, item: usize, line: Option<&Line>) -> At {
        match line {
            Some(line) if !line.end_of_paragraph => At { item, at: line.next, carry: line.carry },
            _ => {
                let next = self.rows.after(item).filter(|&n| c.pair.is_none() || self.read.items[n].pair == c.pair);
                next.map_or(self.end(), At::start)
            }
        }
    }

    /// Two texts from where they begin, or from where a box before ended for them.
    fn beside_each_other(&self, pair: usize, from: [Option<At>; 2], c: &Cursor, space: &Space) -> Option<Two> {
        let (left, right) = self.rows.pair(pair)?;
        let of_pair = |n: &usize| self.read.items[*n].pair == Some(pair);
        let after = std::iter::successors(Some(left), |&n| self.rows.after(n)).find(|n| !of_pair(n));
        // They begin as far down as the first of them says.
        let y = c.y
            + c.last.map_or(0.0, |last| self.between(last, Of::Item(left)).max(self.between(last, Of::Item(right))));
        let gap = space.gap;
        let width = ((space.width - gap) / 2.0).max(1.0);
        let side = |n: usize, at: At| Cursor {
            x: if n == 0 { 0.0 } else { width + gap },
            width,
            pair: Some(pair),
            right: n == 1,
            item: (!self.is_done(&at)).then_some(at.item).filter(of_pair),
            from: (at.at, at.carry),
            open: None,
            y,
            last: None,
            top: c.top,
            loose: None,
            ended: false,
        };
        let begin = [left, right].map(At::start);
        let sides = [0, 1].map(|n| side(n, from[n].unwrap_or(begin[n])));
        Some(Two { sides, after, rows: [None, None] })
    }

    /// Puts lines into a box until one has no room.
    fn laid(&self, from: &State, space: &Space, notes: &Notes, chosen: &Chosen) -> Laid {
        let mut laid = Laid { last: [Some(from.at.item).filter(|&n| n < self.blocks.len()), None], ..Laid::default() };
        if !space.later {
            laid.foot = self.left_over(from, space);
        }
        let mut text = Cursor {
            x: 0.0,
            width: space.width,
            pair: None,
            right: false,
            item: (!self.is_done(&from.at)).then_some(from.at.item),
            from: (from.at.at, from.at.carry),
            open: None,
            y: 0.0,
            last: None,
            top: !space.under,
            loose: None,
            ended: false,
        };
        // Two texts that a box before this had no room for the whole of.
        let mut two = from.beside.and_then(|right| {
            let at = if self.is_done(&right) { from.at.item } else { right.item };
            let (pair, _) = self.read.items.get(at).and_then(|_| self.two(at))?;
            self.beside_each_other(pair, [Some(from.at), Some(right)], &text, space)
        });
        // What is to begin a page leaves this to what is left from before it.
        let wait = from.begins != Begins::Text && (from.owed.is_some() || two.is_some());
        if wait && two.is_none() {
            return laid;
        }
        loop {
            let next = match &mut two {
                None => {
                    if wait {
                        laid.ended = Some((from.at, from.begins));
                        return laid;
                    }
                    match self.come(&mut text, &mut laid, space, chosen) {
                        Next::End(at, begins) => {
                            laid.ended = Some((at, begins));
                            return laid;
                        }
                        Next::Two(pair) => {
                            two = self.beside_each_other(pair, [None, None], &text, space);
                            continue;
                        }
                        next => next,
                    }
                }
                Some(both) => {
                    // The text that has come the least far down goes on.
                    let [left, right] = &both.sides;
                    let side = match (left.ended, right.ended) {
                        (true, true) => {
                            let last = usize::from(right.y > left.y);
                            let last = if both.sides[last].last.is_some() { last } else { 1 - last };
                            (text.y, text.last) = (left.y.max(right.y), both.sides[last].last);
                            text.top &= left.top && right.top;
                            (text.item, text.from) = (both.after, Default::default());
                            two = None;
                            continue;
                        }
                        (true, false) => 1,
                        (false, true) => 0,
                        _ => usize::from(right.y < left.y - 0.01),
                    };
                    match self.come(&mut both.sides[side], &mut laid, space, chosen) {
                        Next::Line(mut row, over, on_grid) => {
                            row.other = both.rows[1 - side];
                            let other = row.other.map_or(0.0, |n| laid.rows[n].bottom);
                            row.bottom = row.bottom.max(other);
                            // Where the other goes on: after its last line, or where it begins here.
                            let there = match row.other {
                                Some(n) => laid.rows[n].then,
                                None => {
                                    let c = &both.sides[1 - side];
                                    let at = |item| At { item, at: c.from.0, carry: c.from.1 };
                                    let at = c.item.filter(|_| !c.ended).map_or(self.end(), at);
                                    (at, Some(at))
                                }
                            };
                            let here = row.then.0;
                            let (at, beside) =
                                if side == 0 { (here, there.1.unwrap_or(self.end())) } else { (there.0, here) };
                            let after = both.after.map_or(self.end(), At::start);
                            // Past the first of them the running text goes on after both.
                            let gone = |at: At| self.is_done(&at) || Some(at.item) == both.after;
                            row.then = match (gone(at), self.is_done(&beside)) {
                                (true, true) => (after, None),
                                (true, false) => (after, Some(beside)),
                                _ => (at, Some(beside)),
                            };
                            Next::Line(row, over, on_grid)
                        }
                        _ => {
                            both.sides[side].ended = true;
                            continue;
                        }
                    }
                }
            };
            let Next::Line(mut row, over, on_grid) = next else { continue };
            let item = row.of.item();
            // The names of elements are not counted among the lines, nor the other of two texts.
            let of = &self.read.items[item];
            if row.line.is_some() && !of.opens && of.lane != Lane::Right {
                row.number = space.lines.map(|before| before + laid.count + 1);
            }
            let begins = row.from_start && row.nth == 0;
            let called = row.line.map_or(0..0, |line| self.called(item, &line, begins));
            let alone = laid.rows.is_empty() && from.owed.is_none() && !space.pass;
            let held = space.later || self.hold(&mut laid.foot, &row, called, space, notes);
            if !alone && (!held || row.bottom > space.limit + 0.01) {
                return laid;
            }
            let n = laid.rows.len();
            let side = two.as_ref().map(|two| usize::from(two.sides[1].x == row.x));
            let c = match (&mut two, side) {
                (Some(both), Some(side)) => {
                    both.rows[side] = Some(n);
                    &mut both.sides[side]
                }
                _ => &mut text,
            };
            if on_grid {
                // What stands loose between lines of the grid has the room that is over about it: a heading all of it over it.
                if let Some(loose) = c.loose.as_ref().filter(|l| over > 0.01 && !l.is_empty()) {
                    let by = if self.look(laid.rows[loose[0]].of).with_next { over } else { over / 2.0 };
                    for &n in loose {
                        let row = &mut laid.rows[n];
                        (row.y, row.bottom) = (row.y + by, row.bottom + by);
                    }
                }
                c.loose = Some(Vec::new());
            } else if let Some(loose) = &mut c.loose {
                loose.push(n);
            }
            c.y = row.y + row.down;
            c.top = false;
            if let Some(open) = &mut c.open {
                open.nth += 1;
            }
            laid.count += usize::from(row.number.is_some());
            laid.rows.push(*row);
        }
    }

    /// What it costs that a box ends after a row; nought where no rule is broken.
    fn ends_badly(&self, laid: &Laid, n: usize) -> f64 {
        let row = &laid.rows[n];
        // Two texts beside each other end both of them.
        self.badly(row) + row.other.map_or(0.0, |other| self.badly(&laid.rows[other]))
    }

    fn badly(&self, row: &Row) -> f64 {
        let look = self.look(row.of);
        if row.ends() {
            let (next, begins) = self.settled(self.rows.after(row.of.item()), Begins::Text);
            let parted = look.with_next && begins == Begins::Text && !self.is_done(&next);
            return if parted { PARTED } else { 0.0 };
        }
        if look.together {
            return DIVIDED;
        }
        // The lines beside a large letter are not parted from it.
        let beside = self.initial(row.of).map_or(0, |i| i.lines);
        let alone = row.from_start && row.nth + 1 < beside.max(look.orphans as usize);
        let left = row.count - row.nth - 1 < look.widows as usize;
        if alone || left { LINE_ALONE } else { 0.0 }
    }

    /// What it costs that so many of the rows stay: the lines that are left
    /// empty, the rules that are broken, and what becomes of the notes.
    fn cost(&self, laid: &Laid, count: usize, space: &Space, notes: &Notes) -> f64 {
        let last = count.checked_sub(1);
        let broken = last.map_or(0.0, |n| self.ends_badly(laid, n));
        let empty = || (space.foot - last.map_or(0.0, |n| laid.rows[n].y)) / space.line;
        broken + self.foot_cost(laid, count, space, notes).unwrap_or_else(empty)
    }

    /// How many of the rows stay in the box, and what that costs.
    fn stay(&self, laid: &Laid, space: &Space, notes: &Notes) -> (usize, f64) {
        let all = laid.rows.len();
        if laid.ended.is_some() && self.holds_all(laid, space, notes) {
            return (all, 0.0);
        }
        let mut best = (all, f64::INFINITY);
        // With nothing but notes, where some are left from before; or with nothing, where another box may have it.
        let least = usize::from(laid.foot.left == 0 && !space.pass).min(all);
        for count in (least..=all).rev() {
            let cost = self.cost(laid, count, space, notes);
            if cost < best.1 {
                best = (count, cost);
            }
            // Further up are only more empty lines.
            let sound = count.checked_sub(1).is_some_and(|n| self.ends_badly(laid, n) == 0.0);
            if laid.foot.notes.is_empty() && sound {
                break;
            }
        }
        best
    }

    /// Fills a box from the state it begins in.
    pub fn fill(&self, from: &State, space: &Space, notes: &Notes) -> Filled {
        let laid = self.laid(from, space, notes, &Chosen::new());
        let mut last = laid.last;
        let (laid, count) = self.undivided(from, laid, space, notes, &mut last);
        let rows = &laid.rows[..count];
        let (at, begins, beside) = match (rows.last(), laid.ended) {
            (_, Some((at, begins))) if count == laid.rows.len() => (at, begins, None),
            (None, _) => (from.at, from.begins, from.beside),
            (Some(row), _) => {
                let (at, beside) = row.then;
                let (at, begins) = match at.at {
                    0 if !self.is_done(&at) => self.settled(Some(at.item), Begins::Text),
                    _ => (at, Begins::Text),
                };
                (at, begins, beside)
            }
        };
        let mut things = Vec::new();
        self.put_all(rows, space, &mut things);
        let (foot, rule, owed) = if space.later {
            let before = from.owed.iter().flat_map(|o| &o.notes).copied();
            let here = rows.iter().flat_map(|row| {
                let item = row.of.item();
                let called = row.line.map_or(0..0, |line| self.called(item, &line, row.from_start && row.nth == 0));
                let line = row.number;
                called.map(move |nth| Called { item, nth, line })
            });
            let all: Vec<_> = before.chain(here).collect();
            let (at, carry) = from.owed.as_ref().map_or((0, Carry::default()), |o| (o.at, o.carry));
            (Vec::new(), None, (!all.is_empty()).then_some(Owed { notes: all, at, carry }))
        } else {
            self.at_foot(&laid, count, space, notes)
        };
        // The last of the rows, and the last of the other of two texts.
        let ends = || rows.last().into_iter().chain(rows.last().and_then(|r| rows.get(r.other?)));
        let reaches = |r: &Row| r.y + r.down.min(self.block(r.of).reach.1);
        let text = ends().map(reaches).fold(0.0, f64::max);
        let (height, needs) = match foot.first() {
            None => (text, text),
            Some(first) => {
                let foot = space.foot + space.deep;
                let top = rule.as_ref().map_or(first.y - first.up, |rule| rule.y);
                (foot, text + notes.before + foot - top)
            }
        };
        let end = ends().map(|r| r.y + r.down).fold(0.0, f64::max);
        things.extend(rule);
        self.put_all(&foot, space, &mut things);
        let seen = last.into_iter().flatten().map(|n| self.set_after(n)).max();
        let next = State { at, begins, owed, beside, ..State::default() };
        let last = rows.last().map(|r| r.of.item());
        let lines = rows.iter().filter(|r| r.number.is_some()).count();
        Filled { things, next, height, end, needs, seen: seen.unwrap_or(self.blocks.len()), last, lines }
    }

    /// Ends the rows of a full box, with no word divided at its foot where
    /// that can be had and the lines are as good without. Says what in the
    /// row was looked at last.
    fn undivided(
        &self,
        from: &State,
        laid: Laid,
        space: &Space,
        notes: &Notes,
        seen: &mut [Option<usize>; 2],
    ) -> (Laid, usize) {
        let (count, cost) = self.stay(&laid, space, notes);
        let Some(last) = count.checked_sub(1).map(|n| laid.rows[n]) else { return (laid, 0) };
        let divided = |row: &Row| row.line.is_some_and(|l| l.hyphen) && !self.look(row.of).hyphen_last;
        if !divided(&last) {
            return (laid, count);
        }
        // How open the worst of the lines is.
        let worst = |lines: &[Line]| {
            lines.iter().map(|l| if l.too_full() { f64::INFINITY } else { l.ratio }).fold(0.0, f64::max)
        };
        let item = last.of.item();
        let begins = [Some(from.at), from.beside].into_iter().flatten().find(|at| at.item == item);
        let at = begins.map_or_else(Default::default, |at| (at.at, at.carry));
        let before = worst(&self.lines(last.of, at, last.width, &[]));
        let mut whole = vec![last.line.map_or(0, |l| l.end)];
        for _ in 0..3 {
            let lines = self.lines(last.of, at, last.width, &whole);
            if worst(&lines) > before.max(1.0) + 0.1 {
                break;
            }
            let again = self.laid(from, space, notes, &Chosen::from([(item, lines)]));
            for (seen, last) in seen.iter_mut().zip(again.last) {
                *seen = (*seen).max(last);
            }
            if again.rows.is_empty() || (again.ended.is_some() && laid.ended.is_none()) {
                break;
            }
            let (count, now) = self.stay(&again, space, notes);
            let end = count.checked_sub(1).map(|n| &again.rows[n]);
            let Some(end) = end.filter(|_| now < cost + DIVIDED_WORD) else { break };
            if !divided(end) {
                return (again, count);
            }
            if end.of != last.of {
                break;
            }
            whole.push(end.line.map_or(0, |l| l.end));
        }
        // Else the line before, where the box may end there.
        let shorter = count.checked_sub(1).filter(|&n| {
            n > 0 && !divided(&laid.rows[n - 1]) && self.cost(&laid, n, space, notes) < cost + DIVIDED_WORD
        });
        (laid, shorter.unwrap_or(count))
    }

    /// A picture in a room so wide, and so high where that is said, with what
    /// is said of it right under it.
    pub(super) fn picture(&self, item: usize, width: f64, height: Option<f64>, fit: Fit) -> Filled {
        let Kind::Picture { seen, caption } = &self.blocks[item].kind else { return Filled::default() };
        let mut rows: Vec<Row> = Vec::new();
        let mut y = 0.0;
        if let Some(block) = caption {
            let of = Of::Caption(item);
            let lines = self.lines(of, Default::default(), width, &[]);
            for (nth, line) in lines.iter().enumerate() {
                let (up, down, deep) = block.takes(Some(line));
                let up = if nth == 0 { block.reach.0 } else { up };
                let (x, count) = (0.0, lines.len());
                let then = Default::default();
                let (top, bottom) = (y + up, y + up + deep);
                let line = Some(*line);
                rows.push(Row {
                    of,
                    nth,
                    count,
                    from_start: true,
                    x,
                    width,
                    y: top,
                    up,
                    down,
                    bottom,
                    line,
                    number: None,
                    then,
                    other: None,
                });
                y = top + down;
            }
        }
        let said = rows.last().map_or(0.0, |r| r.y + r.down.min(self.block(r.of).reach.1));
        let room = if rows.is_empty() { 0.0 } else { self.look(Of::Caption(item)).before.max(4.0) };
        let tall = seen.as_ref().map_or(0.66, |s| s.tall);
        let picture = height.map_or(width * tall, |h| (h - said - room).max(0.0));
        for row in &mut rows {
            row.y += picture + room;
        }
        let what = Stands::Picture { width, height: picture, fit };
        let mut things = vec![Put { of: Of::Item(item), x: 0.0, y: 0.0, what }];
        let height = picture + room + said;
        self.put_all(&rows, &Space { width, height, ..Space::default() }, &mut things);
        let next = State { at: self.end(), ..State::default() };
        Filled { things, next, height, end: height, needs: height, seen: item + 1, last: Some(item), lines: 0 }
    }

    /// Puts rows where they stand, with what is behind them.
    pub(super) fn put_all(&self, rows: &[Row], space: &Space, out: &mut Vec<Put>) {
        // Two texts beside each other have each their own grounds.
        let right = |row: &&Row| row.x > 0.0;
        let (right, left): (Vec<&Row>, Vec<&Row>) = rows.iter().partition(right);
        for rows in [left, right] {
            out.extend(self.grounds(&rows, space));
        }
        for row in rows {
            self.put(row, out);
        }
    }

    /// What is behind the rows: one ground for those that stand on one.
    fn grounds(&self, rows: &[&Row], space: &Space) -> Vec<Put> {
        let mut out = Vec::new();
        let mut from = 0;
        while from < rows.len() {
            let same = |n: usize| {
                let (a, b) = (rows[n - 1].of, rows[n].of);
                a == b || self.joined(a, b)
            };
            let start = from;
            from = (from + 1..rows.len()).find(|&n| !same(n)).unwrap_or(rows.len());
            let (first, last) = (rows[start], rows[from - 1]);
            let block = self.block(first.of);
            if !block.on_ground() {
                continue;
            }
            // In the row one may go on from a box to another; every note has its own.
            let beside = |of: Of, to: fn(&Flow, usize) -> Option<usize>| match of {
                Of::Item(item) => to(self, item).map(Of::Item),
                Of::Caption(_) | Of::Note { .. } => None,
            };
            let goes_on = beside(first.of, Flow::before).is_some_and(|before| self.joined(before, first.of));
            let goes_further = beside(last.of, Flow::next).is_some_and(|next| self.joined(last.of, next));
            let look = &block.look;
            let top = (first.y - first.up - block.pad.top).max(0.0);
            let foot = (last.y + last.down + self.block(last.of).pad.foot).min(space.height);
            out.push(Put {
                of: first.of,
                x: first.x + look.indent_start,
                y: top,
                what: Stands::Ground {
                    width: first.width - look.indent_start - look.indent_end,
                    height: foot - top,
                    begins: first.from_start && first.nth == 0 && !goes_on,
                    ends: last.ends() && !goes_further,
                },
            });
        }
        out
    }

    /// Some words beside a line, ready to be drawn, and how wide they are.
    pub fn aside(&self, words: &str, what: Aside) -> Single {
        let asides = &self.read.asides;
        let look = match what {
            Aside::Number => &asides.number,
            Aside::Margin => &asides.margin,
            Aside::Note => &asides.note,
        };
        let mut ready = Ready::new(look.clone());
        ready.made(words, look, 0);
        Single::of(ready.done())
    }

    /// Puts what stands beside a line where it stands: its number on the one
    /// side, what the writer put in the margin on the other, and before a
    /// note the number of the line it is to.
    fn put_asides(&self, row: &Row, line: &Line, out: &mut Vec<Put>) {
        let mut beside = |words: String, what: Aside, side: Side| {
            let set = self.aside(&words, what);
            let room = set.set.ready.look.sign_room;
            let x = row.x + if side == Side::Left { -room - set.width } else { row.width + room };
            out.push(Put { of: row.of, x, y: row.y, what: Stands::Aside { words, what } });
        };
        match row.of {
            Of::Item(item) => {
                let first = row.from_start && row.nth == 0;
                let numbered = self.read.asides.lines.zip(row.number);
                if let Some(((_, side), number)) = numbered.filter(|((every, _), n)| n % *every as usize == 0) {
                    beside(number.to_string(), Aside::Number, side);
                }
                let What::Text(text) = &self.read.items[item].what else { return };
                let here = |b: &&Beside| {
                    (first && b.at < line.start) || (line.start..line.next.max(line.start + 1)).contains(&b.at)
                };
                for of in text.beside.iter().filter(here) {
                    if let Some(number) = of.number.as_ref().filter(|_| numbered.is_none()) {
                        beside(number.clone(), Aside::Number, of.side);
                    }
                    if let Some(margin) = &of.margin {
                        beside(margin.clone(), Aside::Margin, of.side.other());
                    }
                }
            }
            Of::Note { .. } => {
                if let Some(number) = row.number {
                    let x = row.x + self.look(row.of).indent_start + self.block(row.of).pad.start;
                    let what = Stands::Aside { words: number.to_string(), what: Aside::Note };
                    out.push(Put { of: row.of, x, y: row.y, what });
                }
            }
            Of::Caption(_) => {}
        }
    }

    /// Puts what a row holds where it stands.
    fn put(&self, row: &Row, out: &mut Vec<Put>) {
        let block = self.block(row.of);
        let look = &block.look;
        let put = |x: f64, y: f64, what: Stands| Put { of: row.of, x: row.x + x, y, what };
        let x = look.indent_start + block.pad.start;
        let first = row.from_start && row.nth == 0;
        match &block.kind {
            Kind::Text(paragraph) => {
                let Paragraph { sign, initial, .. } = &**paragraph;
                if let Some(sign) = sign.as_ref().filter(|_| first) {
                    out.push(put(x - look.sign_room - sign.width, row.y, Stands::Sign));
                }
                if let Some(initial) = initial.as_ref().filter(|_| first) {
                    let y = row.y + (initial.lines - 1) as f64 * look.line_spacing;
                    out.push(put(x + initial.shift, y, Stands::Initial));
                }
                if let Some(line) = row.line {
                    out.push(put(line.room.x, row.y, Stands::Line(line)));
                    self.put_asides(row, &line, out);
                }
            }
            Kind::Whole { frame, align, number } => {
                let left = row.width - x - look.indent_end - block.pad.end - frame.width().to_pt();
                let by = match align {
                    Align::Middle => left.max(0.0) / 2.0,
                    Align::End => left.max(0.0),
                    Align::Start | Align::Justified => 0.0,
                };
                out.push(put(x + by, row.y, Stands::Whole));
                if let Some(number) = number {
                    out.push(put(row.width - look.indent_end - block.pad.end - number.width, row.y, Stands::Sign));
                }
            }
            Kind::Break(_) | Kind::Opening(_) | Kind::Picture { .. } | Kind::Nothing => {}
        }
    }
}
