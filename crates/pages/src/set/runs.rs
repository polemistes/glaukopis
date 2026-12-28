//! Text that begins on the line where what is before it ends: what comes
//! after a heading that is run into its text, and the notes at a foot that
//! stand one after another.
//!
//! The two are not put together. Each has its own lines, and every letter
//! stands in its own paragraph; but the first line of the second has for its
//! room what the last of the first leaves of that line ([`Run`]), and stands as
//! far down as that does. So the room between the two, and how far in the
//! second would begin, fall away. Where the line is to reach the other side,
//! all that stands on it gives alike: its spaces are as far from their best in
//! the one as in the other. What is left is worked out as the last line of the
//! first is put in, since that has to stand where there is room for the
//! letters of both, and on the grid where the second is to.
//!
//! Where they cannot share a line the second begins under the first, as if
//! nothing were said: where one of them stands on a ground of its own or has
//! large first letters, where the second is no text, or a name, or has a sign
//! that stands apart, or is to begin elsewhere; where there is room for less
//! than a few words, or where those that have room would stand too far apart.

use super::around::{Base, Way};
use super::down::Chosen;
use super::flow::{At, First, Flow, Of, Row, Space};
use super::lines::{Bounds, Line, Room};
use crate::read::letters;
use crate::read::ready::Ready;
use crate::read::settings::{Align, Look};
use crate::read::shapes::{Outline, free};

/// The least that text is given on a line where something else ends, in parts
/// of the size of its letters: a few words.
const FEW_WORDS: f64 = 8.0;
/// The same of a note, that may be no longer than its sign and a word or two.
const A_NOTE: f64 = 4.0;
/// No line is begun so that has spaces so far from their best ([`Line::ratio`]).
const TOO_OPEN: f64 = 2.6;
/// How many times the first line of the second is chosen again, for where it comes to stand by what is in it.
const AGAIN: usize = 4;

/// What is left of a line for a text that begins on it: from where in the box
/// and how wide, as if it were the room of a line of that text; and where the
/// line stands, with what it takes.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct Run {
    pub x: f64,
    pub width: f64,
    pub base: Base,
    /// How much wider and closer what stands there may be.
    pub beside: (f64, f64),
    pub opened: Opened,
}

/// How what stands on one line gives for all of it to reach the side: how far
/// its spaces are from their best, and by how much that moves what comes after.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub(super) struct Opened {
    pub loose: f64,
    pub by: f64,
    /// What comes after stands before it, as in a text from right to left.
    pub backwards: bool,
}

impl Opened {
    /// The line that the others give for, in the room that they leave it.
    pub fn after(&self, line: &Line) -> Line {
        let x = line.room.x + if self.backwards { 0.0 } else { self.by };
        Line { room: Room { x, width: line.room.width - self.by }, ..*line }
    }
}

/// Where the last line of a text comes to stand on its way down a box.
#[derive(Debug, Clone, Copy)]
pub(super) struct Last<'a> {
    pub line: &'a Line,
    /// How far down what is over it goes, whether that is the top of the box, and whether it is of the same text.
    pub y: f64,
    pub top: bool,
    pub goes_on: bool,
    /// Where it stands, where it was itself begun on the line of another.
    pub on: Option<Base>,
    /// What its text has of the width of the box, and what is in the way there.
    pub column: (f64, f64),
    pub away: &'a [Outline],
}

/// How a note begins on the line where the one before it ends.
#[derive(Debug, Clone, Copy)]
pub(super) struct Beside {
    /// The room of its first line, from where the notes begin.
    pub room: (f64, f64),
    /// How much further down that line has to stand than it did without it.
    pub lower: f64,
    /// How much wider and closer what stands there may be, and how far it is from its best.
    pub beside: (f64, f64),
    pub loose: f64,
}

/// Whether the letters of a text run from right to left; nothing where it has none.
fn runs_backwards(ready: &Ready) -> Option<bool> {
    ready.text.chars().find(|c| c.is_alphabetic()).map(letters::runs_backwards)
}

/// A line stands well that begins after something else.
fn begins_well(line: &&Line) -> bool {
    !line.too_full() && (line.last || line.ratio <= TOO_OPEN)
}

/// How far from their best the spaces are of all that stands on a line with this, which is to reach the side or is
/// too full for its room.
fn looseness(line: &Line, look: &Look) -> f64 {
    // A last line that is too full was chosen to be pressed with all that stands on its line, as a full one is.
    if look.align == Align::Justified && (!line.last || line.ratio < 0.0) { line.ratio } else { 0.0 }
}

impl Flow {
    /// The same line with its spaces further from their best by so much, and how much longer it then is.
    pub(super) fn loosened(&self, of: Of, line: &Line, loose: f64) -> (Line, f64) {
        let now = Line { loose: line.loose + loose, ..*line };
        let Some(text) = self.text(of).filter(|_| loose != 0.0) else { return (*line, 0.0) };
        (now, text.set(&now).width - text.set(line).width)
    }

    /// What comes after a thing and is to begin on its last line, where the
    /// two may stand on one: where there are columns, both in one of them or
    /// both over all. The name of another element is no text that a heading is
    /// run into.
    pub(super) fn runs_into(&self, item: usize, space: &Space) -> Option<usize> {
        if !self.look(Of::Item(item)).run_in {
            return None;
        }
        let next = self.next(item)?;
        (self.may_run_into(item, next, space.across) && !self.begun(&At::start(next))).then_some(next)
    }

    /// Whether what comes after a thing may begin on its last line, by what
    /// the two are, and in a box that has columns (`across` said of its room) by
    /// whether both go over all of them or neither does.
    fn may_run_into(&self, item: usize, next: usize, across: Option<bool>) -> bool {
        let [a, b] = [item, next].map(Of::Item);
        let same = self.read.items[item].pair == self.read.items[next].pair
            && (across.is_none() || self.is_across(item) == self.is_across(next))
            && !self.read.items[next].opens;
        // A sign that stands apart has its place where a line begins.
        let alone = self.paragraph(b).is_some_and(|paragraph| paragraph.sign.is_none());
        let on_ground = [a, b].iter().any(|&of| self.block(of).on_ground());
        same && alone && !on_ground && self.may_share(a, b)
    }

    /// What is said of a text that does nothing where it stands, by name, as
    /// the panel is told of it: that what comes after it begins on its last
    /// line (`runIn`), where the two can never share one by what they are,
    /// as where either has a ground, the next has large first letters, or it
    /// goes over the columns of its box and the next does not; and where
    /// nothing comes after it. Where there is too little room on its last line
    /// it is no less said: that is another wherever the text changes.
    ///
    /// Nor does what is said of large first letters, where a sign stands apart before the text.
    pub(crate) fn idle(&self, of: Of, across: Option<bool>) -> Vec<&'static str> {
        let Some(paragraph) = self.paragraph(of) else { return Vec::new() };
        let mut out = Vec::new();
        if paragraph.sign.is_some() {
            out.extend(["dropLines", "dropLetters", "dropGap", "dropFont", "dropColour"]);
        }
        if let Of::Item(item) = of
            && self.next(item).is_none_or(|next| !self.may_run_into(item, next, across))
        {
            out.push("runIn");
        }
        out
    }

    /// Two texts may stand on one line: both run the same way, and neither has large first letters.
    fn may_share(&self, a: Of, b: Of) -> bool {
        let Some((a, b)) = self.paragraph(a).zip(self.paragraph(b)) else { return false };
        let ways = runs_backwards(&a.text.ready).zip(runs_backwards(&b.text.ready));
        ways.is_none_or(|(a, b)| a == b) && a.initial.is_none() && b.initial.is_none()
    }

    /// Two texts on one line run from right to left.
    pub(super) fn is_backwards(&self, a: Of, b: Of) -> bool {
        [a, b].iter().find_map(|&of| runs_backwards(&self.text(of)?.ready)).unwrap_or(false)
    }

    /// What a line that a text ends on leaves for another that begins on it,
    /// of the part of the width that is free there, as the room of a line of
    /// that one. Nothing where it is less than so many parts of the size of its letters.
    fn rest_of(&self, (a, line, x): (Of, &Line, f64), b: Of, there: (f64, f64), least: f64) -> Option<(f64, f64)> {
        let over = self.text(a)?;
        let (look, pad) = (self.look(b), self.block(b).pad);
        let (before, after) = (look.indent_start + pad.start, look.indent_end + pad.end);
        let set = over.set(line);
        let left = x + line.room.x + set.start;
        let right = left + set.width;
        if line.room.x + x < there.0 - 0.02 || right > there.0 + there.1 + 0.02 {
            // Where it stands now it would meet what it goes round.
            return None;
        }
        let apart = self.look(a).run_room;
        let (from, to) = if self.is_backwards(a, b) {
            (there.0 + before, left - apart)
        } else {
            (right + apart, there.0 + there.1 - after)
        };
        (to - from >= least * look.size).then_some((from - before, to - from + before + after))
    }

    /// What is left of the last line of a thing for what comes after that,
    /// where this is to begin on it and can; and where the line then stands.
    pub(super) fn run_on(&self, item: usize, last: &Last, space: &Space, chosen: &Chosen) -> Option<Run> {
        let next = self.runs_into(item, space)?;
        let Last { line, y, top, goes_on, on, column, away } = *last;
        let [a, b] = [item, next].map(Of::Item);
        let (over, under) = (self.block(a), self.block(b));
        let (text, whole) = (self.text(b)?, chosen.of(next).whole);
        let (up, _, deep) = over.takes(Some(line));
        let (high, beside) = (self.text(a)?.reach(line).0, self.text(a)?.gives(line));
        // What its first line takes is not known yet: that of any.
        let (mut takes, mut reach, mut more) = (under.takes(None), under.reach.0, 0.0);
        for _ in 0..AGAIN {
            let (down, deepest) = (takes.1.max(deep), takes.2.max(deep));
            let base = match on {
                Some(base) if base.up + 0.01 < reach => return None,
                Some(base) => Base { down: down.max(base.deep), deep: deepest.max(base.deep), ..base },
                None => {
                    let up = match () {
                        () if top => over.top(Some(line)).max(reach),
                        // The lines of a heading are as far apart as they were, where there is room for the letters.
                        () if goes_on => up.max(reach) + more,
                        () => up.max(takes.0 - more) + more,
                    };
                    self.on_grid(&under.look, y, (up, down, deepest), space)
                }
            };
            let there = free(away, column, base.y - high.max(reach), base.y + base.deep);
            let (x, width) = self.rest_of((a, line, column.0), b, there, FEW_WORDS)?;
            let run = Run { x, width, base, beside, opened: Opened::default() };
            let way = Way { x: column.0, width: column.1, y: base.y + base.down, top: false, run: Some(run) };
            let lines =
                self.round(b, Default::default(), &way, away, space, Bounds { whole, ..Bounds::default() }).lines;
            let first = lines.first().filter(begins_well)?;
            let now = under.takes(Some(first));
            if now == takes {
                let loose = looseness(first, &under.look);
                let opened = Opened { loose, by: self.loosened(a, line, loose).1, backwards: self.is_backwards(a, b) };
                return Some(Run { opened, ..run });
            }
            (takes, reach, more) = (now, text.reach(first).0, first.over(&text.ready).unwrap_or(0.0));
        }
        None
    }

    /// How a note begins on the last line of those before it, with so much
    /// before its own letters, where it can. What is over that line has its
    /// place already. All that stands there is given, the last first.
    pub(super) fn note_beside(&self, there: &[&Row], of: Of, before: f64) -> Option<Beside> {
        let last = there.first()?;
        let line = last.line.as_ref()?;
        let apart = [last.of, of].iter().any(|&of| self.block(of).on_ground()) && !self.joined(last.of, of);
        if apart || !self.may_share(last.of, of) {
            return None;
        }
        let block = self.block(of);
        let least = A_NOTE + before / block.look.size;
        let (x, width) = self.rest_of((last.of, line, last.x), of, last.column, least)?;
        let room = (x - last.x, width);
        let gives = there.iter().filter_map(|row| Some(self.text(row.of)?.gives(row.line.as_ref()?)));
        let beside = gives.fold((0.0, 0.0), |all, of| (all.0 + of.0, all.1 + of.1));
        let first = First { beside, ..First::at(before) };
        let lines = self.lines_in(of, Default::default(), &[room, (0.0, last.width)], Bounds::default(), first);
        let first = lines.first().filter(begins_well)?;
        // What is higher in it than letters are, and what was asked for over it.
        let lower = block.takes(Some(first)).0 - block.band.0 + (block.reach.0 - last.up).max(0.0);
        Some(Beside { room, lower, beside, loose: looseness(first, &block.look) })
    }
}
