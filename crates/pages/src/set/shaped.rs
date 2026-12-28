//! Text that stands in a shape: in a box that is round, or that goes from point to point.
//!
//! What is outside the shape is in the way of the text (`Outline::about`), and its lines go along that as they go round
//! anything else (`around.rs`). What is here is what follows of the room being another at every height:
//!
//! - where a text begins that is to stand in the middle or at the foot ([`stood`]), and how high a box is that is no
//!   higher than what is in it ([`as_high`]): both are sought, in a few steps that are the same every time;
//! - notes go along no shape, and have one room for all of them, where they take the least of the height
//!   ([`Flow::notes_within`], [`Maker::notes_in_shape`]), as a paragraph on a ground has (`around.rs`);
//! - the line that a box prints where its text goes on stands where it has room ([`Maker::line_in`]).

use super::around::{LEAST, PART_WITHIN};
use super::flow::{Called, Filled, Flow, Of, Owed, Put, Space, Stands};
use super::onward::{Onward, Words};
use super::paging::{Maker, Measure, Piece};
use crate::read::design::Notes;
use crate::read::settings::{Align, Look, Pad};
use crate::read::shapes::{Outline, Shape, first_as_wide, free, largest, widest};
use crate::read::sheet::{BoxDesign, PageDesign, Rect};

/// How near what is sought is found, how many times it is tried at most, and how much less far what has no room so far
/// down is put next.
const NEAR: f64 = 0.25;
const NEAR_HIGH: f64 = 0.5;
const TRIED: usize = 24;
const LESS_FAR: f64 = 0.65;
/// So many times as high a box is tried next, where the text has no room in it.
const HIGHER: f64 = 1.4;
/// So many outlines are remembered, of the boxes that were filled last.
const REMEMBERED: usize = 32;
/// How many times a room is made narrower for what stands in it, which is the higher for that.
const AGAIN: usize = 8;

/// The shape of a box, where that stands, and what its text keeps from it.
pub(super) type Stood = (Shape, Rect, Pad);

/// What is outside the shape of a box that stands so, and so in the way of its text.
fn outside(of: &BoxDesign, whole: &Rect) -> Outline {
    Outline::about(&of.shape, whole, &of.pad())
}

/// What stands in a shape, put as far down as it is to stand there: in the middle, with as much free over it as under
/// it, or at the foot. `first` is how it is from the top, with how much is free over it and under it, and `put` puts it
/// in so much further down, where all of it has room there.
///
/// It takes less of the height where the shape is wider and more where it is narrower, and a line more or less at once:
/// so it is put as much further down as there is over, and where it has no room there a little less far, until it stands
/// as it is to or has no room any further down.
pub(super) fn stood<T>(
    stands: Align,
    first: (T, (f64, f64)),
    mut put: impl FnMut(f64) -> Option<(T, (f64, f64))>,
) -> T {
    let further = |(over, under): (f64, f64)| match stands {
        Align::Middle => (under - over) / 2.0,
        _ => under * stands.part(),
    };
    let (mut best, mut down) = (first, 0.0);
    let mut by = further(best.1);
    for _ in 0..TRIED {
        if by < NEAR {
            break;
        }
        match put(down + by).filter(|now| further(now.1) > -NEAR) {
            Some(now) => {
                down += by;
                by = further(now.1);
                best = now;
            }
            None => by *= LESS_FAR,
        }
    }
    best.0
}

/// What stands in a shape that is as high as it must be for all of it: it is made so high, from a height that is not
/// too much, and said whether it has room. Where it has none at the most there is, it is as that.
pub(super) fn as_high<T>(from: f64, most: f64, mut make: impl FnMut(f64) -> (T, bool)) -> T {
    let mut high = from.min(most).max(1.0);
    let mut short = 0.0;
    let mut best = loop {
        match make(high) {
            (made, true) => break made,
            (made, false) if high >= most => return made,
            _ => (short, high) = (high, (high * HIGHER).min(most)),
        }
    };
    while short > 0.0 && high - short > NEAR_HIGH {
        let between = f64::midpoint(short, high);
        match make(between) {
            (made, true) => (best, high) = (made, between),
            _ => short = between,
        }
    }
    best
}

/// Where the first line of a text would stand in the shape of a box that stands so, in a column of it: how far down the
/// page, and the room it has there. The letters of the look reach so far over it and under it together.
pub(crate) fn first_line(
    of: &BoxDesign,
    whole: &Rect,
    column: (f64, f64),
    look: &Look,
    high: f64,
) -> (f64, (f64, f64)) {
    let (away, inner) = ([outside(of, whole)], whole.less(&of.pad()));
    let least = (look.size * LEAST).min(column.1 * PART_WITHIN);
    let last = (inner.foot() - high).max(inner.y);
    if of.stands == Align::End {
        let up = (0..=(last - inner.y) as usize).map(|n| last - n as f64);
        let mut up = up.map(|y| (y, free(&away, column, y, y + high)));
        if let Some(there) = up.find(|(_, room)| room.1 >= least) {
            return there;
        }
    }
    let from = inner.y + of.stands.part().min(0.5) * (last - inner.y);
    first_as_wide(&away, column, (from, inner.foot()), high, least)
}

impl Flow {
    /// The room of the notes at the foot of a column that is within a shape: by how many lines they stand higher up than
    /// they would, and the part of the width that they have there. It is where they leave the text the most of the
    /// height: far down in a circle they are narrow and high. None where they have room nowhere.
    pub(super) fn notes_within(
        &self,
        owed: &Owed,
        space: &Space,
        notes: &Notes,
        least: f64,
    ) -> Option<(f64, (f64, f64))> {
        let all = (0.0, space.width);
        let least = least.min(space.width * PART_WITHIN);
        let mut best: Option<(f64, f64, (f64, f64))> = None;
        for up in (0..).map(|n| f64::from(n) * space.line).take_while(|up| *up < space.foot) {
            let foot = space.foot - up;
            if best.is_some_and(|best| foot <= best.0) {
                break;
            }
            let mut room = free(&space.away, all, foot - space.line, foot + space.deep);
            for _ in 0..AGAIN {
                if room.1 < least {
                    break;
                }
                let takes = self.takes_at_foot(owed, &Space { notes: Some(room), ..space.clone() }, notes);
                let here = takes.min(notes.most * space.height);
                let now = free(&space.away, all, foot - here, foot + space.deep);
                if now.1 >= room.1 - 0.01 {
                    if best.is_none_or(|best| foot - takes > best.0 + 0.01) {
                        best = Some((foot - takes, up, (now.0, room.1)));
                    }
                    break;
                }
                room = now;
            }
        }
        best.map(|(_, up, room)| (up, room))
    }
}

impl Maker<'_> {
    /// What is outside the shape of a box that stands so.
    fn outside(&self, of: &BoxDesign, whole: &Rect) -> Outline {
        let stood = (of.shape.clone(), *whole, of.pad());
        let mut known = self.outsides.borrow_mut();
        if let Some(n) = known.iter().position(|(there, _)| *there == stood) {
            return known[n].1.clone();
        }
        let outline = outside(of, whole);
        if known.len() >= REMEMBERED {
            known.remove(0);
        }
        known.push((stood, outline.clone()));
        outline
    }

    /// What is in the way of the text of a box, and what is outside the shape that it stands in with that.
    pub(super) fn with_outside(&self, away: &[Outline], of: &BoxDesign, whole: &Rect) -> Vec<Outline> {
        away.iter().cloned().chain([self.outside(of, whole)]).collect()
    }

    /// How far down the page what stands in a box begins: where the letters of its first line reach up to.
    pub(super) fn top_of(&self, pieces: &[Piece]) -> f64 {
        let tops = pieces.iter().flat_map(|piece| {
            let top = |put: &Put| match &put.what {
                Stands::Line(line) => Some(put.y - self.flow.block(put.of).top(Some(line))),
                Stands::Whole { .. } if matches!(put.of, Of::Item(_)) => {
                    Some(put.y - self.flow.block(put.of).top(None))
                }
                Stands::Table { .. }
                | Stands::Picture { .. }
                | Stands::Ground { .. }
                | Stands::Panel { .. }
                | Stands::Rule { .. }
                | Stands::Scaled { .. } => Some(put.y),
                Stands::Whole { .. }
                | Stands::Sign
                | Stands::Initial { .. }
                | Stands::Aside { .. }
                | Stands::Numbers(_) => None,
            };
            piece.filled.things.iter().filter_map(top).map(|y| piece.on_page((0.0, y)).1)
        });
        tops.fold(f64::INFINITY, f64::min)
    }

    /// A line that a box prints itself, as it stands in a box that stands so: at the foot of it or at its top, and in a
    /// shape as near to that as it has room on one line. With it how much of the room of the text it takes there.
    pub(super) fn line_in(&self, of: &BoxDesign, whole: &Rect, words: &Words, foot: bool) -> (Onward, f64) {
        let room = whole.less(&of.pad());
        let (high, apart) = words.takes(room.width);
        if of.shape.is_square() || high <= 0.0 {
            return (words.at(&room, foot), high + apart);
        }
        let (away, across) = ([self.outside(of, whole)], (room.x, room.width));
        let (half, wide) = (room.height / 2.0, words.width().min(room.width));
        let (y, there) = if foot {
            let up = (0..half as usize).map(|n| room.foot() - high - n as f64);
            let mut up = up.map(|y| (y, free(&away, across, y, y + high)));
            let there = up.find(|(_, there)| there.1 + 0.01 >= wide);
            there.unwrap_or_else(|| widest(&away, across, (room.y + half, room.foot()), high))
        } else {
            first_as_wide(&away, across, (room.y, room.y + half), high, wide)
        };
        let high = words.takes(there.1).0;
        let takes = if foot { room.foot() - y } else { y + high - room.y };
        let room = Rect { x: there.0, y, width: there.1, height: high };
        (Onward { words: words.clone(), room, at_left: false }, takes + apart)
    }

    /// Notes in a box of their own that has a shape: in the part of that where all of them have room and end the furthest
    /// up, from so far down it on; or in the largest there is, where they have it in none, with what is left of them.
    /// `put` puts them into a room.
    pub(super) fn notes_in_shape(
        &self,
        of: &BoxDesign,
        (page, left): (&PageDesign, bool),
        measure: Measure,
        put: impl Fn(&Rect) -> (Filled, Option<Owed>),
    ) -> (Rect, Rect, Filled, Option<Owed>) {
        let pad = of.pad();
        // From so far down a box that stands so: the notes, the room they have, and whether that is enough.
        let from = |whole: &Rect, over: f64| {
            let inner = whole.less(&pad);
            let (away, across) = ([self.outside(of, whole)], (inner.x, inner.width));
            let least = measure.least.min(inner.width * PART_WITHIN);
            let mut best: Option<(Rect, Filled, Option<Owed>)> = None;
            let tops = (0..).map(|n| inner.y + over + f64::from(n) * measure.line / 2.0);
            for y in tops.take_while(|y| *y < inner.foot()) {
                if best.as_ref().is_some_and(|(room, filled, _)| y >= room.y + filled.height) {
                    break;
                }
                let mut room = free(&away, across, y, (y + measure.line).min(inner.foot()));
                for _ in 0..AGAIN {
                    if room.1 < least {
                        break;
                    }
                    let there = Rect { x: room.0, y, width: room.1, height: inner.foot() - y };
                    let (filled, rest) = put(&there);
                    let now = free(&away, across, y, y + filled.height);
                    if rest.is_some() {
                        break;
                    }
                    if now.1 >= room.1 - 0.01 {
                        let ends = y + filled.height;
                        if best.as_ref().is_none_or(|(room, filled, _)| ends < room.y + filled.height - 0.01) {
                            best = Some((Rect { x: now.0, ..there }, filled, rest));
                        }
                        break;
                    }
                    room = now;
                }
            }
            match best {
                Some((room, filled, rest)) => (room, filled, rest, true),
                None => {
                    let within = (inner.y + over, inner.foot());
                    let room = largest(&away, across, within, least).unwrap_or(inner);
                    let (filled, rest) = put(&room);
                    (room, filled, rest, false)
                }
            }
        };
        let whole = of.place(page, left, None);
        let place = |high: f64| of.placed(page, left, high).0;
        let whole = if of.is_high() {
            whole
        } else {
            let most = of.highest(page).unwrap_or(whole.height) - pad.top - pad.foot;
            let plain = put(&Rect { height: most, ..whole.less(&pad) }).0.height;
            as_high(plain, most, |high| (place(high), from(&place(high), 0.0).3))
        };
        let inner = whole.less(&pad);
        let (room, filled, rest, fits) = from(&whole, 0.0);
        if !fits {
            return (whole, room, filled, rest);
        }
        let stands = |room: &Rect, filled: &Filled| (room.y - inner.y, inner.foot() - room.y - filled.height);
        let first = stands(&room, &filled);
        let (room, filled, rest) = stood(of.stands, ((room, filled, rest), first), |over| {
            let (room, filled, rest, fits) = from(&whole, over);
            let stands = stands(&room, &filled);
            fits.then_some(((room, filled, rest), stands))
        });
        (whole, room, filled, rest)
    }
}

/// The notes that stand in a column, once each, in their order.
pub(super) fn notes_of(filled: &Filled) -> Owed {
    let mut notes: Vec<Called> = Vec::new();
    for put in &filled.things {
        if let Of::Note { item, nth } = put.of
            && !notes.iter().any(|note| (note.item, note.nth) == (item, nth))
        {
            notes.push(Called { item, nth });
        }
    }
    Owed { notes, ..Owed::default() }
}
