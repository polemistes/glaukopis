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

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::ops::Range;
use std::sync::Arc;

use typst::layout::Frame;

use super::blocks::{self, Block, Initial, Job, Kind, Paragraph, Single};
use super::design::Notes;
use super::feet::Foot;
use super::lines::{Carry, Line, Measured, Room, Want};
use super::reading::{Read, What};
use super::settings::{Align, Begins, Look};
use crate::document::{BreakKind, NotePlace};

/// So many empty lines it is worth that no line of a paragraph stands alone.
const LINE_ALONE: f64 = 12.0;
/// That a paragraph is kept whole which is to be, and a heading with its text: any number.
const DIVIDED: f64 = 1_000.0;
const PARTED: f64 = 2_000.0;
/// That no word is divided at the foot.
const DIVIDED_WORD: f64 = 3.0;

/// A place in the row: a thing, how far into its text, and what the line
/// before left.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct At {
    pub item: usize,
    pub at: usize,
    pub carry: Carry,
}

/// The notes that were called and are still to be printed: from a place in
/// one, the `nth` that a thing calls, to the last that is called before the
/// place the text has come to.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Owed {
    pub item: usize,
    pub nth: usize,
    pub at: usize,
    pub carry: Carry,
}

/// The state a box begins in: all that those before it have decided of what
/// comes after them.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct State {
    pub at: At,
    /// Where what comes next is to stand: in any box, or only on a new page.
    pub begins: Begins,
    pub owed: Option<Owed>,
}

/// The room of a box, and how the lines of its text stand in it.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Space {
    pub width: f64,
    pub height: f64,
    /// The lines of the page's grid: where the first is from the top, and how far apart they are.
    pub grid: Option<(f64, f64)>,
    /// From one line of the text to the next.
    pub line: f64,
    /// Where the last line stands in a box full of text, and how deep its
    /// letters go under that. The last line of the notes stands there too.
    pub foot: f64,
    pub deep: f64,
}

/// What a thing in a box is of: one of the row, by its number in
/// [`Read::items`], or the `nth` of the notes that one calls.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Of {
    Item(usize),
    Note { item: usize, nth: usize },
}

impl Of {
    /// The thing of the row it belongs to.
    pub fn item(&self) -> usize {
        match *self {
            Of::Item(item) | Of::Note { item, .. } => item,
        }
    }
}

/// A thing where it stands, from the top left corner of its box.
#[derive(Debug, Clone, PartialEq)]
pub struct Put {
    pub of: Of,
    pub x: f64,
    /// Where letters stand; of a ground and a line over notes its top.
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
    /// What is behind a paragraph and the lines about it, which are open
    /// where it goes on from the box before or into the next.
    Ground {
        width: f64,
        height: f64,
        begins: bool,
        ends: bool,
    },
    /// The line over the notes.
    Rule {
        width: f64,
        height: f64,
        colour: String,
    },
}

/// What a box was filled with.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Filled {
    /// The text from the top down, and then the notes.
    pub things: Vec<Put>,
    /// The state the next box begins in.
    pub next: State,
    /// How far down the last line reaches.
    pub height: f64,
    /// The last thing in the row that was looked at to come to this: what
    /// comes after it has no part in it.
    pub seen: usize,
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
    blocks: Vec<Arc<Block>>,
    /// Of every thing in the row, the notes it calls that stand at the foot.
    calls: Vec<Vec<Call>>,
    /// Of every thing in the row, what tells it from every other that would
    /// come to something else in a box, its notes with it.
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
    /// Where its letters stand, and what it takes over and under that.
    pub y: f64,
    pub up: f64,
    pub down: f64,
    /// How far down it reaches, with all that belongs to it.
    pub bottom: f64,
    /// None of a thing that is no text.
    pub line: Option<Line>,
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
    /// The last thing that was looked at.
    last: usize,
}

/// The lines of the paragraphs in a box that are other than the best for the sake of its foot.
type Chosen = HashMap<usize, Arc<Vec<Line>>>;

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
        let mut calls: Vec<Vec<Call>> = Vec::with_capacity(read.items.len());
        let mut keys = Vec::with_capacity(read.items.len());
        for (item, key) in read.items.iter().zip(&of_items) {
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
            for call in &called {
                (call.at, of_notes[call.note]).hash(&mut h);
            }
            keys.push(h.finish());
            calls.push(called);
        }
        let blocks = of_items.iter().map(|key| known[key].clone()).collect();
        Flow { read, blocks, calls, keys, known }
    }

    /// The state the first box begins in.
    pub fn start(&self) -> State {
        let (at, begins) = self.settled(0, Begins::Text);
        State { at, begins, owed: None }
    }

    /// All the text stands before this.
    pub fn is_done(&self, at: &At) -> bool {
        at.item >= self.blocks.len()
    }

    pub(super) fn block(&self, of: Of) -> &Block {
        match of {
            Of::Item(item) => &self.blocks[item],
            Of::Note { item, nth } => &self.calls[item][nth].block,
        }
    }

    /// The number in [`Read::notes`] of a note that stands in a box.
    pub fn note(&self, of: Of) -> Option<usize> {
        match of {
            Of::Item(_) => None,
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

    pub fn look(&self, of: Of) -> &Look {
        &self.block(of).look
    }

    /// The place where a thing begins, or the first after it where it is
    /// nothing that stands in a box, and where that is to stand. One break is
    /// taken with it; a second leaves the page between them empty.
    fn settled(&self, item: usize, mut begins: Begins) -> (At, Begins) {
        let mut item = item;
        let mut broken = false;
        while let Some(block) = self.blocks.get(item) {
            match block.kind {
                Kind::Nothing => {}
                Kind::Break(_) if broken => break,
                Kind::Break(kind) => {
                    broken = true;
                    begins = begins.max(match kind {
                        BreakKind::Page => Begins::Page,
                        BreakKind::Column => Begins::Column,
                    });
                }
                _ => {
                    begins = begins.max(block.look.begins);
                    break;
                }
            }
            item += 1;
        }
        (At { item, ..At::default() }, begins)
    }

    /// The last thing before another, and the first after it, that is something.
    fn before(&self, item: usize) -> Option<usize> {
        (0..item).rev().find(|&n| !matches!(self.blocks[n].kind, Kind::Nothing))
    }

    fn next(&self, item: usize) -> Option<usize> {
        (item + 1..self.blocks.len()).find(|&n| !matches!(self.blocks[n].kind, Kind::Nothing))
    }

    /// The first thing after some place in the row that stands in a box;
    /// where there is none, the end of it.
    fn set_after(&self, item: usize) -> usize {
        (item + 1..self.blocks.len()).find(|&n| self.blocks[n].is_set()).unwrap_or(self.blocks.len())
    }

    /// Whether what comes to stand in a box from a place on is the same
    /// whatever stands before `item`: how a thing begins depends on the one
    /// before it.
    pub(super) fn is_apart(&self, at: &At, item: usize) -> bool {
        let first = item.checked_sub(1).map_or(0, |before| self.next(before).unwrap_or(self.blocks.len()));
        at.item > first || (at.item == first && (at.at > 0 || self.is_done(at)))
    }

    fn kind(&self, of: Of) -> &str {
        match of {
            Of::Item(item) => &self.read.items[item].kind,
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

    /// A thing begins here that was said to begin a page or a column.
    fn begun(&self, at: &At) -> bool {
        at.at == 0 && self.blocks[at.item].look.begins != Begins::Text
    }

    /// How far in the first line of a paragraph stands: where it does not
    /// follow another, its beginning is seen without that.
    fn first_indent(&self, of: Of) -> f64 {
        let look = self.look(of);
        let follows = match of {
            Of::Item(item) => {
                !self.begun(&At { item, ..At::default() })
                    && self.before(item).is_some_and(|before| {
                        matches!(self.blocks[before].kind, Kind::Text(_)) && !self.read.items[before].opens
                    })
            }
            Of::Note { .. } => true,
        };
        if follows || look.indent_always || look.indent_first < 0.0 { look.indent_first } else { 0.0 }
    }

    /// The lines of a paragraph or a note from a place in it on, as wide as the box lets them be.
    pub(super) fn lines(&self, of: Of, (at, carry): (usize, Carry), space: &Space, whole: &[usize]) -> Arc<Vec<Line>> {
        let block = self.block(of);
        let Kind::Text(paragraph) = &block.kind else { return Arc::default() };
        let Paragraph { text, initial, .. } = &**paragraph;
        let (look, pad) = (&block.look, &block.pad);
        let x = look.indent_start + pad.start;
        let width = (space.width - x - look.indent_end - pad.end).max(1.0);
        let usual = Room { x, width };
        let (mut start, mut first) = (at, (at == 0).then(|| self.first_indent(of)));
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

    /// Puts lines into a box until one has no room.
    fn laid(&self, from: &State, space: &Space, notes: &Notes, chosen: &Chosen) -> Laid {
        let mut laid = Laid { last: from.at.item, ..Laid::default() };
        laid.foot = self.left_over(from, space);
        // What is to begin a page leaves this to the notes from before it.
        if from.owed.is_some() && from.begins != Begins::Text {
            return laid;
        }
        // How far down the box is taken.
        let mut y = 0.0f64;
        // The first of the rows since the last that stands on the grid.
        let mut loose = 0;
        let mut last: Option<Of> = None;
        for item in from.at.item..self.blocks.len() {
            let of = Of::Item(item);
            let block = &self.blocks[item];
            let look = &block.look;
            laid.last = item;
            match block.kind {
                Kind::Nothing => continue,
                Kind::Break(_) => {
                    laid.ended = Some(self.settled(item, Begins::Text));
                    return laid;
                }
                _ => {}
            }
            let at = if from.at.item == item { from.at } else { At { item, ..At::default() } };
            // What begins a page as it was said to has its room over it; at the top of any other, nothing has.
            let begun = self.begun(&at);
            if begun && !laid.rows.is_empty() {
                laid.ended = Some(self.settled(item, Begins::Text));
                return laid;
            }
            let joined = match last {
                Some(last) => {
                    y += self.between(last, of);
                    self.joined(last, of)
                }
                None => {
                    y += if begun { look.before } else { 0.0 };
                    false
                }
            };
            if !joined {
                y += block.pad.top;
            }
            last = Some(of);
            let top = y;
            let lines = match chosen.get(&item) {
                Some(lines) => lines.clone(),
                None => self.lines(of, (at.at, at.carry), space, &[]),
            };
            let count = lines.len().max(1);
            for nth in 0..count {
                let line = lines.get(nth).copied();
                let (mut up, down, deep) = block.takes(line.as_ref());
                if laid.rows.is_empty() && !begun {
                    // The letters of the first line reach the top of the box.
                    up -= (block.band.0 - block.reach.0).max(0.0);
                }
                let mut base = y + up;
                let grid = space.grid.filter(|g| look.grid && on_lines_of(look.line_spacing, g.1));
                let mut over = 0.0;
                if let Some((first, step)) = grid {
                    let on = first + ((base - first) / step - 0.01).ceil().max(0.0) * step;
                    (over, base) = (on - base, on);
                }
                let begins = at.at == 0 && nth == 0;
                // Large letters need their lines, however few the paragraph has.
                let initial = self.initial(of).filter(|_| begins);
                let under = initial.map_or(0.0, |i| (i.lines - 1) as f64 * look.line_spacing);
                let bottom = base + under + deep + block.pad.foot;
                let called = line.map_or(0..0, |line| self.called(item, &line, begins));
                let alone = laid.rows.is_empty() && from.owed.is_none();
                let held = self.hold(&mut laid.foot, item, called, bottom, space, notes);
                if !alone && (!held || bottom > space.height + 0.01) {
                    return laid;
                }
                if grid.is_some() {
                    // What stands loose between lines of the grid has the room that is over about it: a heading all of it over it.
                    if over > 0.01 && loose > 0 && loose < laid.rows.len() {
                        let by = if self.look(laid.rows[loose].of).with_next { over } else { over / 2.0 };
                        for row in &mut laid.rows[loose..] {
                            (row.y, row.bottom) = (row.y + by, row.bottom + by);
                        }
                    }
                    loose = laid.rows.len() + 1;
                }
                laid.rows.push(Row { of, nth, count, from_start: at.at == 0, y: base, up, down, bottom, line });
                y = base + down;
            }
            if let Some(initial) = self.initial(of).filter(|_| at.at == 0) {
                y = y.max(top + initial.lines as f64 * look.line_spacing);
            }
            if !self.next(item).is_some_and(|next| self.joined(of, Of::Item(next))) {
                y += block.pad.foot;
            }
        }
        laid.ended = Some((At { item: self.blocks.len(), ..At::default() }, Begins::Text));
        laid
    }

    /// What it costs that a box ends after a row; nought where no rule is broken.
    fn ends_badly(&self, row: &Row) -> f64 {
        let look = self.look(row.of);
        if row.ends() {
            let (next, begins) = self.settled(row.of.item() + 1, Begins::Text);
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
        let row = count.checked_sub(1).map(|n| &laid.rows[n]);
        let broken = row.map_or(0.0, |row| self.ends_badly(row));
        let empty = || row.map_or(0.0, |row| (space.foot - row.y) / space.line);
        broken + self.foot_cost(laid, count, space, notes).unwrap_or_else(empty)
    }

    /// How many of the rows stay in the box, and what that costs.
    fn end(&self, laid: &Laid, space: &Space, notes: &Notes) -> (usize, f64) {
        let all = laid.rows.len();
        if laid.ended.is_some() && self.holds_all(laid, space, notes) {
            return (all, 0.0);
        }
        let mut best = (all, f64::INFINITY);
        // With nothing but notes, where some are left from before.
        for count in (usize::from(laid.foot.left == 0).min(all)..=all).rev() {
            let cost = self.cost(laid, count, space, notes);
            if cost < best.1 {
                best = (count, cost);
            }
            // Further up are only more empty lines.
            let row = count.checked_sub(1).map(|n| &laid.rows[n]);
            if laid.foot.notes.is_empty() && row.is_some_and(|row| self.ends_badly(row) == 0.0) {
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
        let (at, begins) = match (rows.last(), laid.ended) {
            (_, Some(ended)) if count == laid.rows.len() => ended,
            (None, _) => (from.at, from.begins),
            (Some(last), _) => match last.line {
                Some(line) if !line.end_of_paragraph => {
                    (At { item: last.of.item(), at: line.next, carry: line.carry }, Begins::Text)
                }
                _ => self.settled(last.of.item() + 1, Begins::Text),
            },
        };
        let mut things = Vec::new();
        self.put_all(rows, space, &mut things);
        let (notes, rule, owed) = self.at_foot(&laid, count, space, notes);
        let height = match rows.last() {
            _ if !notes.is_empty() => space.foot + space.deep,
            Some(r) => r.y + r.down.min(self.block(r.of).reach.1),
            None => 0.0,
        };
        things.extend(rule);
        self.put_all(&notes, space, &mut things);
        Filled { things, next: State { at, begins, owed }, height, seen: self.set_after(last) }
    }

    /// Ends the rows of a full box, with no word divided at its foot where
    /// that can be had and the lines are as good without. Says what in the
    /// row was looked at last.
    fn undivided(&self, from: &State, laid: Laid, space: &Space, notes: &Notes, seen: &mut usize) -> (Laid, usize) {
        let (count, cost) = self.end(&laid, space, notes);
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
        let at = if from.at.item == item { (from.at.at, from.at.carry) } else { Default::default() };
        let before = worst(&self.lines(last.of, at, space, &[]));
        let mut whole = vec![last.line.map_or(0, |l| l.end)];
        for _ in 0..3 {
            let lines = self.lines(last.of, at, space, &whole);
            if worst(&lines) > before.max(1.0) + 0.1 {
                break;
            }
            let again = self.laid(from, space, notes, &Chosen::from([(item, lines)]));
            *seen = again.last.max(*seen);
            if again.rows.is_empty() || (again.ended.is_some() && laid.ended.is_none()) {
                break;
            }
            let (count, now) = self.end(&again, space, notes);
            let end = count.checked_sub(1).map(|n| again.rows[n]);
            let Some(end) = end.filter(|_| now < cost + DIVIDED_WORD) else { break };
            if !divided(&end) {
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

    /// Puts rows where they stand, with what is behind them.
    fn put_all(&self, rows: &[Row], space: &Space, out: &mut Vec<Put>) {
        out.extend(self.grounds(rows, space));
        for row in rows {
            self.put(row, space, out);
        }
    }

    /// What is behind the rows: one ground for those that stand on one.
    fn grounds(&self, rows: &[Row], space: &Space) -> Vec<Put> {
        let mut out = Vec::new();
        let mut from = 0;
        while from < rows.len() {
            let same = |n: usize| {
                let (a, b) = (rows[n - 1].of, rows[n].of);
                a == b || self.joined(a, b)
            };
            let to = (from + 1..rows.len()).find(|&n| !same(n)).unwrap_or(rows.len());
            let Range { start, end } = from..to;
            from = to;
            let (first, last) = (&rows[start], &rows[end - 1]);
            let block = self.block(first.of);
            if !block.on_ground() {
                continue;
            }
            // In the row one may go on from a box to another; every note has its own.
            let beside = |of: Of, to: fn(&Flow, usize) -> Option<usize>| match of {
                Of::Item(item) => to(self, item).map(Of::Item),
                Of::Note { .. } => None,
            };
            let goes_on = beside(first.of, Flow::before).is_some_and(|before| self.joined(before, first.of));
            let goes_further = beside(last.of, Flow::next).is_some_and(|next| self.joined(last.of, next));
            let look = &block.look;
            let top = (first.y - first.up - block.pad.top).max(0.0);
            let foot = (last.y + last.down + self.block(last.of).pad.foot).min(space.height);
            out.push(Put {
                of: first.of,
                x: look.indent_start,
                y: top,
                what: Stands::Ground {
                    width: space.width - look.indent_start - look.indent_end,
                    height: foot - top,
                    begins: first.from_start && first.nth == 0 && !goes_on,
                    ends: last.ends() && !goes_further,
                },
            });
        }
        out
    }

    /// Puts what a row holds where it stands.
    fn put(&self, row: &Row, space: &Space, out: &mut Vec<Put>) {
        let block = self.block(row.of);
        let look = &block.look;
        let put = |x: f64, y: f64, what: Stands| Put { of: row.of, x, y, what };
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
                }
            }
            Kind::Whole { frame, align, number } => {
                let left = space.width - x - look.indent_end - block.pad.end - frame.width().to_pt();
                let by = match align {
                    Align::Middle => left.max(0.0) / 2.0,
                    Align::End => left.max(0.0),
                    Align::Start | Align::Justified => 0.0,
                };
                out.push(put(x + by, row.y, Stands::Whole));
                if let Some(number) = number {
                    out.push(put(space.width - look.indent_end - block.pad.end - number.width, row.y, Stands::Sign));
                }
            }
            Kind::Break(_) | Kind::Nothing => {}
        }
    }
}
