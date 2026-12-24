//! What stands beside the line it belongs to: notes, pictures and parts in a
//! margin, each in a box of its own.
//!
//! It is placed when all lines of the page have their places, and so takes no
//! room from them. Those that share a margin stand in the order of their
//! lines: each at its own line, or under the one before it where that goes
//! further down, and all of them so much higher that the last has room. They
//! keep clear of what else stands there, whatever box that is in. What is too
//! much for the page goes on to the next.

use std::ops::Range;

use super::filling::{GoesOn, Pouring, carries};
use super::flow::{Of, Owed, Put, Rest, Stands};
use super::paging::{Holds, Maker, PageBox, Sheet, SheetBox, text_in};
use crate::read::carried::Pages;
use crate::read::letters;
use crate::read::reading::Lane;
use crate::read::sheet::{BoxDesign, By, Rect};

/// Nothing is divided to stand where fewer lines are free than these.
const LEAST: f64 = 3.0;

/// What is to stand beside a line.
#[derive(Debug, Clone)]
enum Load {
    /// Something that a box carries.
    Carried(Rest),
    /// A note, or what is left of one.
    Note(Owed),
}

/// A thing in a box of its own, and where it is to stand.
#[derive(Debug)]
struct Thing {
    /// Which of the boxes of the design it has.
    of: usize,
    load: Load,
    /// How far down the line is that it belongs to; none where that is on a page before this.
    line: Option<f64>,
    there: PageBox,
    /// What is left of it, where it is higher than the page has room for.
    rest: Option<Load>,
}

impl Thing {
    /// The top of its box, where its first line stands on the line it belongs to.
    fn top(&self, high: f64) -> f64 {
        let Some(line) = self.line else { return f64::NEG_INFINITY };
        let first = self.there.holds.pieces().first();
        let first = first.and_then(|p| p.filled.things.iter().find(|put| !is_ground(put)).map(|put| (p, put)));
        match first {
            Some((piece, put)) if matches!(put.what, Stands::Picture { .. }) => {
                line - high - (piece.at(put).1 - self.there.room.y)
            }
            Some((piece, put)) => line - (piece.at(put).1 - self.there.room.y),
            None => line - high,
        }
    }
}

fn is_ground(put: &Put) -> bool {
    matches!(put.what, Stands::Ground { .. } | Stands::Panel { .. } | Stands::Rule { .. })
}

/// The most of a margin that is free in one piece, clear by so much of what stands there.
fn widest(room: &Range<f64>, taken: &[Range<f64>], apart: f64) -> f64 {
    let mut all: Vec<Range<f64>> = taken.iter().map(|of| of.start - apart..of.end + apart).collect();
    all.sort_by(|a, b| a.start.total_cmp(&b.start));
    let (mut most, mut from) = (0.0f64, room.start);
    for of in all.iter().chain([&(room.end..room.end)]) {
        most = most.max(of.start.min(room.end) - from);
        from = from.max(of.end);
    }
    most
}

/// Where things so high stand, one under another with so much between them,
/// from where each would, between two heights and clear of what is there. None
/// where there is no room for all of them.
fn stacked(things: &[(f64, f64)], apart: f64, room: &Range<f64>, taken: &[Range<f64>]) -> Option<Vec<f64>> {
    let meets = |y: f64, high: f64| taken.iter().find(|t| t.start < y + high + apart && y < t.end + apart);
    let mut out: Vec<f64> = Vec::with_capacity(things.len());
    let mut free = room.start;
    for &(wants, high) in things {
        let mut y = wants.max(free);
        while let Some(there) = meets(y, high) {
            y = there.end + apart;
        }
        out.push(y);
        free = y + high + apart;
    }
    // From the last up, where it would go past the foot.
    let mut foot = room.end;
    for (y, &(_, high)) in out.iter_mut().zip(things).rev() {
        if *y + high <= foot + 0.01 {
            // Those over it have the room they asked for.
            break;
        }
        *y = foot - high;
        while let Some(there) = meets(*y, high) {
            *y = there.start - apart - high;
        }
        foot = *y - apart;
    }
    out.first().is_none_or(|y| *y >= room.start - 0.01).then_some(out)
}

impl Maker<'_> {
    /// Puts beside their lines what is to stand there: of what boxes carry,
    /// that which has such a box, and the notes where they do. Gives back
    /// what is left for other pages.
    pub(super) fn beside_lines(
        &self,
        sheet: &Sheet,
        boxes: &[PageBox],
        loads: Vec<Rest>,
        owed: Option<Owed>,
        pages: &Pages,
        (run, nth): (Option<usize>, usize),
    ) -> (Vec<PageBox>, Vec<Rest>, Option<Owed>) {
        let by_line = |(n, b): (usize, &SheetBox)| (b.of.by == By::Line).then_some(n);
        let mine: Vec<usize> = sheet.boxes.iter().enumerate().filter_map(by_line).collect();
        let mut left = Vec::new();
        let mut things: Vec<Thing> = Vec::new();
        for rest in loads {
            let item = self.flow.left_of(&rest);
            let cargo = item.and_then(|item| self.cargo(item));
            let of = cargo.and_then(|cargo| mine.iter().find(|&&n| carries(&sheet.boxes[n].of, cargo)));
            let (Some(&of), Some(item)) = (of, item) else {
                left.push(rest);
                continue;
            };
            let begins = rest.at.at == 0 && self.flow.rows.before(rest.at.item).is_none();
            let line = begins.then(|| self.line_of(boxes, item)).flatten();
            things.push(self.thing(sheet, of, Load::Carried(rest), line, None));
        }
        if let Some(owed) = owed
            && let Some(&of) = mine.iter().find(|&&n| sheet.boxes[n].of.carries == crate::read::sheet::Carries::Notes)
        {
            for (n, &called) in owed.notes.iter().enumerate() {
                let (at, carry) = if n == 0 { (owed.at, owed.carry) } else { Default::default() };
                let line = if at == 0 { self.line_of_note(boxes, called.item, called.nth) } else { None };
                things.push(self.thing(sheet, of, Load::Note(Owed { notes: vec![called], at, carry }), line, None));
            }
        }
        let mut out = Vec::new();
        let mut owed: Vec<Owed> = Vec::new();
        while let Some(first) = mine.iter().copied().find(|&n| things.iter().any(|t| t.of == n)) {
            // All that share a margin with the first of them.
            let wide = |n: usize| self.region(sheet, &sheet.boxes[n].of);
            let mut together = vec![first];
            for &n in mine.iter().filter(|n| **n != first) {
                if together.iter().any(|&m| side_by_side(&wide(m), &wide(n))) {
                    together.push(n);
                }
            }
            let (mut here, others): (Vec<Thing>, Vec<Thing>) =
                things.into_iter().partition(|t| together.contains(&t.of));
            things = others;
            let room = together.iter().map(|&n| wide(n)).reduce(|a, b| a.with(&b)).unwrap_or_default();
            let (there, rest) = self.in_margin(sheet, boxes, &mut here, &room, pages, (run, nth));
            out.extend(there);
            for load in rest {
                match load {
                    Load::Carried(rest) => left.push(rest),
                    Load::Note(rest) => owed.push(rest),
                }
            }
        }
        // Those that are left are the last of them, in their order; but what has begun goes on first, also where one
        // that was written before it is called later, as what had no room where it was written.
        owed.sort_by_key(|o| (o.at == 0, o.notes[0].item, o.notes[0].nth));
        let owed = owed.into_iter().reduce(|mut first, next| {
            first.notes.extend(next.notes);
            first
        });
        (out, left, owed)
    }

    /// The part of the page that the boxes of a design stand in, one beside each line.
    fn region(&self, sheet: &Sheet, of: &BoxDesign) -> Rect {
        of.place(&sheet.page, sheet.left, None)
    }

    /// Puts a thing in a box of its own, as high as it is, or so high at most.
    fn thing(&self, sheet: &Sheet, of: usize, load: Load, line: Option<f64>, most: Option<f64>) -> Thing {
        let there = &sheet.boxes[of];
        let design = BoxDesign { top: Some(0.0), foot: None, height: most, ..(*there.of).clone() };
        let (name, named, look) = (there.name.clone(), there.named.clone(), there.look.clone());
        let alone = SheetBox {
            of: design.into(),
            name,
            named,
            look,
            words: None,
            image: None,
            same: None,
            onward: Default::default(),
        };
        let (there, rest) = match &load {
            Load::Carried(rest) => {
                let goes_on = if most.is_some() { GoesOn::There } else { GoesOn::Not };
                let (there, rest) = self.carried(
                    sheet,
                    &alone,
                    std::slice::from_ref(rest),
                    Pouring { on: goes_on, pass: false, lines: None },
                    &[],
                );
                (there, rest.into_iter().next().map(Load::Carried))
            }
            Load::Note(owed) => {
                let (there, rest) = self.notes_in(sheet, &alone, owed);
                (there, rest.map(Load::Note))
            }
        };
        Thing { of, load, line, there, rest }
    }

    /// Where those that share a margin stand in it, and what is left of them.
    fn in_margin(
        &self,
        sheet: &Sheet,
        boxes: &[PageBox],
        things: &mut Vec<Thing>,
        room: &Rect,
        pages: &Pages,
        (run, nth): (Option<usize>, usize),
    ) -> (Vec<PageBox>, Vec<Load>) {
        let high = letters::capital(self.flow.read.asides.text.as_ref());
        things.sort_by(|a, b| a.top(high).total_cmp(&b.top(high)));
        let apart = self.text.line / 2.0;
        // What else stands there. The text itself is not in a margin, and a picture of the design that the text takes no
        // heed of lies behind all else, or over it.
        let is_there = |(b, of): &(&PageBox, &SheetBox)| {
            let heeded = of.of.away.is_some() || !matches!(b.holds, Holds::Image(_));
            let held = b.stays || !matches!(&b.holds, Holds::Carried(p) if p.is_empty());
            held && heeded && !matches!(b.holds, Holds::Text(_)) && side_by_side(&b.room, room)
        };
        let taken: Vec<Range<f64>> =
            boxes.iter().zip(&sheet.boxes).filter(is_there).map(|(b, _)| b.room.y..b.room.foot()).collect();
        let within = room.y..room.foot();
        // One that is higher than all there is goes on to the next page, where one has a box for it.
        let later = |load: &Load| match load {
            Load::Carried(rest) => {
                let cargo = self.flow.left_of(rest).and_then(|item| self.cargo(item));
                cargo.is_some_and(|cargo| self.goes_on_where(cargo, rest, pages, (run, nth)) != GoesOn::Not)
            }
            Load::Note(_) => true,
        };
        // It stands in one piece clear of what is there: no higher than the most that is free.
        let most = widest(&within, &taken, apart);
        let most = if most > LEAST * self.text.line { most } else { room.height };
        // One is divided at most, as the next page goes on with one: others that are so high wait for it whole.
        let mut divided = false;
        let mut waits: Vec<Load> = Vec::new();
        // A picture is made less and not divided, and only where it is higher than all there is.
        let is_picture = |load: &Load| match load {
            Load::Carried(rest) => self.flow.left_of(rest).is_some_and(|item| self.is_picture(item)),
            Load::Note(_) => false,
        };
        for thing in std::mem::take(things) {
            let most = if is_picture(&thing.load) { room.height } else { most };
            if thing.there.room.height <= most + 0.01 || !later(&thing.load) {
                things.push(thing);
            } else if divided {
                waits.push(thing.load);
            } else {
                divided = true;
                things.push(self.thing(sheet, thing.of, thing.load.clone(), thing.line, Some(most)));
            }
        }
        let mut left: Vec<Load> = Vec::new();
        loop {
            let asked: Vec<(f64, f64)> = things.iter().map(|t| (t.top(high), t.there.room.height)).collect();
            let places = stacked(&asked, apart, &within, &taken);
            let last = things.len().checked_sub(1);
            // The last that can go on to another page does, where there is no room for all.
            let goes = last.filter(|_| places.is_none()).and_then(|_| things.iter().rposition(|t| later(&t.load)));
            if let Some(n) = goes.filter(|&n| n > 0) {
                left.push(things.remove(n).load);
                continue;
            }
            let over = places.is_none();
            // Where not even the first has room clear of all else, it stands there all the same.
            let places = places.unwrap_or_else(|| {
                let mut y = room.y;
                let place = |high: &f64| {
                    let at = y;
                    y += high + apart;
                    at
                };
                asked.iter().map(|a| &a.1).map(place).collect()
            });
            left.reverse();
            left.extend(things.iter_mut().filter_map(|t| t.rest.take()));
            left.append(&mut waits);
            let put = |(thing, y): (Thing, f64)| {
                let mut there = thing.there;
                let by = y - there.room.y;
                there.holds.pieces_mut().iter_mut().for_each(|piece| piece.move_down(by));
                there.lines.iter_mut().for_each(|line| line.y += by);
                there.room.y = y;
                there.over |= over && there.room.foot() > room.foot() + 0.01;
                there
            };
            return (things.drain(..).zip(places).map(put).collect(), left);
        }
    }

    /// How far down the line is that comes after a thing in the text, or the
    /// last before it where none does on this page.
    fn line_of(&self, boxes: &[PageBox], item: usize) -> Option<f64> {
        let mut before = None;
        for (y, put) in lines_of(boxes) {
            let of = put.of.item();
            if self.flow.read.items[of].lane != Lane::Text {
                continue;
            }
            if of > item {
                return Some(y);
            }
            before = Some(y);
        }
        before
    }

    /// How far down the line is on which a note is called; none where that is on another page.
    fn line_of_note(&self, boxes: &[PageBox], item: usize, nth: usize) -> Option<f64> {
        let call = self.flow.calls(item).get(nth)?;
        let mut on = lines_of(boxes).filter(|(_, put)| put.of.item() == item);
        let first = on.clone().next().map(|(y, _)| y);
        let on = on.find(|(_, put)| match (&put.of, &put.what) {
            (Of::Item(_), Stands::Line(line)) => {
                line.start <= call.at && (call.at < line.next || line.end_of_paragraph)
            }
            // What is said of a picture has its notes at its first line.
            (Of::Caption { .. } | Of::Kept { .. }, _) => true,
            _ => false,
        });
        on.map(|(y, _)| y).or(first)
    }
}

/// The lines of the running text on a page, each with how far down it stands.
fn lines_of(boxes: &[PageBox]) -> impl Iterator<Item = (f64, &Put)> + Clone {
    let lines = text_in(boxes).flat_map(|p| p.filled.things.iter().map(move |put| (p.at(put).1, put)));
    lines.filter(|(_, put)| matches!(put.what, Stands::Line(_)) && !matches!(put.of, Of::Note { .. }))
}

/// Two rooms share some of the width of the page.
fn side_by_side(a: &Rect, b: &Rect) -> bool {
    a.x + 0.01 < b.x + b.width && b.x + 0.01 < a.x + a.width
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn things_in_a_margin_stand_at_their_lines_or_as_near_as_they_may() {
        let room = 0.0..100.0;
        let at = |things: &[(f64, f64)], taken: &[Range<f64>]| stacked(things, 5.0, &room, taken);
        assert_eq!(at(&[(10.0, 10.0), (40.0, 10.0)], &[]), Some(vec![10.0, 40.0]));
        // One pushes the next down, and the foot pushes them up again.
        assert_eq!(at(&[(10.0, 30.0), (20.0, 10.0)], &[]), Some(vec![10.0, 45.0]));
        assert_eq!(at(&[(50.0, 20.0), (80.0, 30.0)], &[]), Some(vec![45.0, 70.0]));
        // Clear of what stands there already, on the way down and up.
        let taken = [20.0..40.0];
        assert_eq!(at(&[(25.0, 10.0)], &taken), Some(vec![45.0]));
        assert_eq!(at(&[(45.0, 20.0), (80.0, 30.0)], &taken), Some(vec![45.0, 70.0]));
        assert_eq!(at(&[(45.0, 15.0), (80.0, 40.0)], &taken), Some(vec![0.0, 60.0]));
        assert_eq!(at(&[(0.0, 60.0), (0.0, 50.0)], &[]), None);
        assert_eq!(at(&[(f64::NEG_INFINITY, 10.0)], &[]), Some(vec![0.0]));
        assert_eq!(at(&[], &[]), Some(vec![]));
        // So much is free in one piece: over what stands there, between two, and nothing.
        let free = |taken: &[Range<f64>]| widest(&room, taken, 5.0);
        assert_eq!((free(&[]), free(&[60.0..80.0]), free(&[10.0..20.0, 60.0..120.0])), (100.0, 55.0, 30.0));
        assert_eq!(free(&[-10.0..200.0]), 0.0);
    }
}
