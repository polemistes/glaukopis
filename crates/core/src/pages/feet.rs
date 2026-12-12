//! The notes at the foot of a box.
//!
//! Every line that calls a note brings it with it: there is to be room for
//! so much of it as may stand alone, and for all of those before it. Where
//! there is none, the line has no room either. Which of the lines that had
//! room stay is then chosen so that as much as can be of every note stands
//! under its text: that a note does not go on is worth a few empty lines over
//! the notes, and one that does is given all the room there is, up to so much
//! of the page as the design says. What is left goes on in the next box,
//! before its own notes.

use std::ops::Range;

use super::design::Notes;
use super::down::Laid;
use super::flow::{Aside, Called, Filled, Flow, Of, Owed, Put, Row, Space, Stands, State};
use super::lines::{Carry, Line};

/// So many empty lines it is worth that a note does not go on in the next box.
const GOES_ON: f64 = 3.0;
/// And for each line of it that does not.
const EACH_LINE: f64 = 0.04;
/// That it does not leave a line alone.
const LINE_ALONE: f64 = 5.0;
/// That it does not stand in the next box with no text over it.
const NO_TEXT_THERE: f64 = 8.0;
/// That some text stands over the notes of this one.
const NO_TEXT_HERE: f64 = 15.0;
/// That a note begins where it is called.
const LATE: f64 = 500.0;

/// The notes of a box, in their order: what is left from the box before, and
/// then those that the lines in it call.
#[derive(Debug, Default)]
pub(super) struct Foot {
    pub notes: Vec<Noted>,
    /// How many were left from before.
    pub left: usize,
    /// How many there are with each row that was put in.
    upto: Vec<usize>,
    /// How many of them do not so much as begin.
    late: usize,
}

/// A note from where it begins in the box, as if there were room for all of it.
#[derive(Debug)]
pub(super) struct Noted {
    called: Called,
    from: (usize, Carry),
    /// Its lines, counted down from the top of the first note.
    rows: Vec<Row>,
    /// How far down it goes with all that belongs to it, but not its ground.
    end: f64,
}

/// How a foot stands before a line is tried, to have it so again.
#[derive(Debug, Clone, Copy)]
pub(super) struct Mark(usize, usize, usize);

impl Foot {
    pub fn mark(&self) -> Mark {
        Mark(self.notes.len(), self.upto.len(), self.late)
    }

    pub fn back(&mut self, Mark(notes, upto, late): Mark) {
        self.notes.truncate(notes);
        self.upto.truncate(upto);
        self.late = late;
    }
}

impl Noted {
    fn of(&self) -> Of {
        Of::Note { item: self.called.item, nth: self.called.nth }
    }
}

/// How much of the notes has room.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
struct Room {
    /// So many have it whole, and the next so many lines.
    whole: usize,
    lines: usize,
    /// Fewer lines of it stand together than are to, here or in the next box.
    alone: bool,
    /// What they take, from the last line of the text to that of the notes.
    used: f64,
}

impl Room {
    fn begun(&self) -> usize {
        self.whole + usize::from(self.lines > 0)
    }
}

/// What stands between the text and the first note.
fn head(notes: &Notes) -> f64 {
    let line = if notes.line > 0.0 { notes.line_width } else { 0.0 };
    notes.before + line + notes.after
}

/// The lines of notes that have room, and what is left for another box.
fn standing(notes: &[Noted], room: &Room) -> (Vec<Row>, Option<Owed>) {
    let mut rows: Vec<Row> = notes[..room.whole].iter().flat_map(|note| &note.rows).copied().collect();
    let owed = notes.get(room.whole).map(|note| {
        let there = &note.rows[..room.lines];
        rows.extend(there);
        let last = there.last().and_then(|row| row.line);
        let (at, carry) = last.map_or(note.from, |line| (line.next, line.carry));
        Owed { notes: notes[room.whole..].iter().map(|n| n.called).collect(), at, carry }
    });
    (rows, owed)
}

impl Flow {
    /// The notes of the things that were called before a box and still are to stand in one.
    pub(super) fn left_over(&self, from: &State, space: &Space) -> Foot {
        let mut foot = Foot::default();
        if let Some(owed) = &from.owed {
            for (n, &note) in owed.notes.iter().enumerate() {
                let at = if n == 0 { (owed.at, owed.carry) } else { Default::default() };
                self.add(&mut foot, note, at, space);
            }
        }
        foot.left = foot.notes.len();
        foot
    }

    /// Which of the notes of a thing are called in a line of it.
    pub(super) fn called(&self, item: usize, line: &Line, begins: bool) -> Range<usize> {
        let calls = self.calls(item);
        // Those of a large first letter are in no line.
        let from = if begins { 0 } else { calls.partition_point(|c| c.at < line.start) };
        from..calls.partition_point(|c| c.at < line.next)
    }

    /// Puts a note under those there are.
    fn add(&self, foot: &mut Foot, called: Called, from: (usize, Carry), space: &Space) {
        let of = Of::Note { item: called.item, nth: called.nth };
        let block = self.block(of);
        // Where notes are called by the line they are to, its number stands before the first of their own.
        let number = called.line.filter(|_| self.read.asides.notes && from.0 == 0);
        let before = number.map_or(0.0, |n| self.aside(&n.to_string(), Aside::Note).width + block.look.sign_room);
        let (x, width) = space.notes.unwrap_or((0.0, space.width));
        let lines = self.lines_in(of, from, &[(0.0, width)], &[], before);
        let mut y = 0.0;
        let mut joined = false;
        if let Some(last) = foot.notes.last() {
            joined = self.joined(last.of(), of);
            let ground = if joined { 0.0 } else { self.block(last.of()).pad.foot };
            y = last.end + ground + self.between(last.of(), of);
        }
        if !joined {
            y += block.pad.top;
        }
        let mut rows = Vec::with_capacity(lines.len());
        for (nth, line) in lines.iter().enumerate() {
            let (mut up, down, deep) = block.takes(Some(line));
            if nth == 0 && foot.notes.is_empty() {
                // The line over the notes is as far as is said from the letters of the first.
                up -= (block.band.0 - block.reach.0).max(0.0);
            }
            rows.push(Row {
                nth,
                count: lines.len(),
                from_start: from.0 == 0,
                x,
                width,
                y: y + up,
                up,
                down,
                bottom: y + up + deep + block.pad.foot,
                line: Some(*line),
                number: number.filter(|_| nth == 0),
                column: (x, width),
                ..Row::of(of)
            });
            y += up + down;
        }
        foot.notes.push(Noted { called, from, rows, end: y });
    }

    /// How many lines of a note are to stand in a box where so many would
    /// have room, and whether a line stands alone for it.
    fn divided(&self, note: &Noted, room: usize) -> (usize, bool) {
        let look = self.look(note.of());
        let count = note.rows.len();
        if room >= count {
            return (count, false);
        }
        let (least, left) = (look.orphans.max(1) as usize, look.widows.max(1) as usize);
        let most = room.min(count.saturating_sub(left));
        if look.together || most < least {
            return (room, room > 0);
        }
        // No word is divided at the foot, where a line less will do.
        let divided = |n: usize| note.rows[n - 1].line.is_some_and(|l| l.hyphen) && !look.hyphen_last;
        (if divided(most) && most > least && !divided(most - 1) { most - 1 } else { most }, false)
    }

    /// What has room of the first `count` notes, between the text and where
    /// the last line stands. At least a line of them, where they must.
    fn room(&self, foot: &Foot, count: usize, height: f64, must: bool, notes: &Notes) -> Room {
        let head = head(notes);
        let mut out = Room::default();
        for note in &foot.notes[..count] {
            let ground = self.block(note.of()).pad.foot;
            let room = note.rows.partition_point(|row| head + row.y + ground <= height + 0.01);
            let (lines, alone) = self.divided(note, room.max(usize::from(must && out.whole == 0)));
            if lines > 0 {
                out.used = head + note.rows[lines - 1].y + ground;
            }
            if lines < note.rows.len() {
                return Room { lines, alone, ..out };
            }
            out.whole += 1;
        }
        out
    }

    /// Adds the notes that a line calls, where the line reaches so far down.
    /// False where they, or those before it, then have no room to begin in.
    pub(super) fn hold(&self, foot: &mut Foot, row: &Row, called: Range<usize>, space: &Space, notes: &Notes) -> bool {
        for nth in called {
            let called = Called { item: row.of.item(), nth, line: row.number };
            self.add(foot, called, Default::default(), space);
        }
        let count = foot.notes.len();
        foot.upto.push(count);
        if count == foot.left {
            return true;
        }
        let room = self.room(foot, count, space.foot - row.bottom.max(space.notes_under), false, notes);
        let late = count - room.begun().max(foot.left);
        let held = late <= foot.late;
        foot.late = late;
        held
    }

    /// How far down the first rows reach, or what else the notes are to stand
    /// under, and how many notes there are with them.
    fn with(&self, laid: &Laid, count: usize, space: &Space) -> (f64, usize) {
        let (bottom, notes) = match count.checked_sub(1) {
            // Notes that stand in the next box are not counted here.
            Some(last) => (laid.rows[last].bottom, laid.foot.upto.get(last).copied().unwrap_or(laid.foot.left)),
            None => (0.0, laid.foot.left),
        };
        (bottom.max(space.notes_under), notes)
    }

    /// The text ended before the box did, and all its notes have room.
    pub(super) fn holds_all(&self, laid: &Laid, space: &Space, notes: &Notes) -> bool {
        let (bottom, count) = self.with(laid, laid.rows.len(), space);
        self.room(&laid.foot, count, space.foot - bottom, false, notes).whole == count
    }

    /// What the notes of so many rows have room for, where those stay.
    fn given(&self, laid: &Laid, count: usize, space: &Space, notes: &Notes) -> (Room, f64) {
        let (bottom, called) = self.with(laid, count, space);
        let mut height = space.foot - bottom;
        let ended = count == laid.rows.len() && laid.ended.is_some();
        if count > 0 && !ended {
            // As much of them as there is to be, but always so much that all begin.
            let least = match called.checked_sub(1).filter(|&last| last >= laid.foot.left) {
                Some(last) => {
                    let note = &laid.foot.notes[last];
                    let lines = (1..note.rows.len()).find(|&n| !self.divided(note, n).1);
                    let last = &note.rows[lines.unwrap_or(note.rows.len()) - 1];
                    head(notes) + last.y + self.block(note.of()).pad.foot
                }
                None => 0.0,
            };
            height = height.min((notes.most * space.height).max(least));
        }
        (self.room(&laid.foot, called, height, count == 0, notes), space.foot - bottom)
    }

    /// What it costs, in empty lines, that so many rows stay, for what
    /// becomes of their notes. Nothing where they have none.
    pub(super) fn foot_cost(&self, laid: &Laid, count: usize, space: &Space, notes: &Notes) -> Option<f64> {
        let (_, called) = self.with(laid, count, space);
        if called == 0 {
            return None;
        }
        let (room, height) = self.given(laid, count, space, notes);
        let mut cost = (height - room.used).max(0.0) / space.line;
        if room.whole < called {
            let left: usize = laid.foot.notes[room.whole..called].iter().map(|n| n.rows.len()).sum();
            cost += GOES_ON + (left - room.lines) as f64 * EACH_LINE;
            if room.alone {
                cost += LINE_ALONE;
            }
            if count == laid.rows.len() && laid.ended.is_some() {
                cost += NO_TEXT_THERE;
            }
        }
        if count == 0 {
            cost += NO_TEXT_HERE;
        }
        if called > room.begun().max(laid.foot.left) {
            cost += LATE;
        }
        Some(cost)
    }

    /// Notes in a box that has nothing else in it, from its top down, and what is left of them.
    pub(super) fn notes_alone(&self, owed: &Owed, space: &Space) -> (Filled, Option<Owed>) {
        let none = Notes { before: 0.0, line: 0.0, line_width: 0.0, after: 0.0, ..Notes::default() };
        let foot = self.left_over(&State { owed: Some(owed.clone()), ..State::default() }, space);
        let room = self.room(&foot, foot.notes.len(), space.height - space.deep, true, &none);
        let (rows, owed) = standing(&foot.notes, &room);
        let height = rows.last().map_or(0.0, |r: &Row| r.y + r.down.min(self.block(r.of).reach.1));
        let mut things = Vec::new();
        self.put_all(&rows, space, &mut things);
        let seen = foot.notes.iter().map(|n| n.called.item).max().unwrap_or_default();
        (Filled { things, height, end: height, needs: height, seen, ..Filled::default() }, owed)
    }

    /// The notes of so many rows as they stand at the foot, the line over
    /// them, and what is left of them for the next box.
    pub(super) fn at_foot(
        &self,
        laid: &Laid,
        count: usize,
        space: &Space,
        notes: &Notes,
    ) -> (Vec<Row>, Option<Put>, Option<Owed>) {
        let (_, called) = self.with(laid, count, space);
        let foot = &laid.foot.notes[..called];
        let (room, _) = self.given(laid, count, space, notes);
        let (mut rows, owed) = standing(foot, &room);
        let Some((first, last)) = rows.first().copied().zip(rows.last().copied()) else { return (rows, None, owed) };
        // The last of the lines stands where the last line of the text would.
        let by = space.foot - self.block(last.of).pad.foot - last.y;
        for row in &mut rows {
            (row.y, row.bottom) = (row.y + by, row.bottom + by);
        }
        let rule = (notes.line > 0.0 && notes.line_width > 0.0).then(|| {
            let top = first.y - first.up - self.block(first.of).pad.top + by;
            let what = Stands::Rule {
                width: notes.line.min(space.notes.map_or(space.width, |n| n.1)),
                height: notes.line_width,
                colour: notes.line_colour.clone(),
            };
            Put { of: first.of, x: space.notes.map_or(0.0, |n| n.0), y: top - notes.after - notes.line_width, what }
        });
        (rows, rule, owed)
    }
}
