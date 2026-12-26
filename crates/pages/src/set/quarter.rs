//! What stands turned a quarter on a page by itself, as a table or a picture
//! that is wider than the text is: its top at the left side of the page, with
//! what is said of it turned with it.
//!
//! It has all of the box that the text stands in, in all its columns, with
//! nothing but notes at the foot of it; so it stands only where nothing is
//! over it, and waits for the next page where something is, or has the text
//! end before it, as any other that has no room. A table that is too high for
//! the page goes on, turned as well, on the next.
//!
//! It is set as it would be upright, in a room as wide as the page is high
//! (`Flow::hung`), and everything of it then put where it comes to stand when
//! all of it is turned. So a thing has its true place on the page, and is
//! itself turned about that: [`Filled::is_turned`] says which are.
//!
//! [`Filled::is_turned`]: super::flow::Filled::is_turned

use super::feet::Foot;
use super::figure::Hung;
use super::figure::Wall;
use super::flow::{APART, At, Flow, Of, Put, Row, Space};
use super::lines::Carry;
use super::table::{Cut, Part};
use crate::read::reading::Lane;
use crate::read::settings::Align;
use crate::read::shapes::{Outline, free, in_a_shape, largest};
use crate::read::sheet::Rect;

/// By so many degrees.
pub const QUARTER: f64 = -90.0;
/// How many times it is tried how much the notes leave for it.
const AGAIN: usize = 4;

/// Where a point comes to be when what it is of is turned a quarter about the corner that it is told from.
pub fn turned((x, y): (f64, f64)) -> (f64, f64) {
    (y, -x)
}

/// And where it was before that.
pub fn upright((x, y): (f64, f64)) -> (f64, f64) {
    (-y, x)
}

/// The largest part of a box, from its top left corner, that nothing is in the way of.
fn clear(away: &[Outline], width: f64, height: f64) -> Rect {
    if in_a_shape(away) {
        return largest(away, (0.0, width), (0.0, height), 0.0).unwrap_or(Rect { x: 0.0, y: 0.0, width, height });
    }
    let ends = away.iter().flat_map(|o| [o.room.y, o.room.foot()]).filter(|y| *y > 0.0 && *y < height);
    let heights: Vec<f64> = [0.0, height].into_iter().chain(ends).collect();
    let mut best = Rect::default();
    for &top in &heights {
        for &foot in heights.iter().filter(|foot| **foot > top) {
            let (x, width) = free(away, (0.0, width), top, foot);
            if width * (foot - top) > best.width * best.height + 0.01 {
                best = Rect { x, y: top, width, height: foot - top };
            }
        }
    }
    if best.width > 0.0 { best } else { Rect { x: 0.0, y: 0.0, width, height } }
}

impl Flow {
    /// What is hung where a thing is stands so: in the running text alone, which is what pages are for. What a box
    /// carries, and one of two texts beside each other, has no page to itself.
    pub(super) fn is_sideways(&self, item: usize) -> bool {
        self.standing(item).is_some_and(|stands| stands.sideways)
            && self.read.items[item].lane == Lane::Text
            && self.two(item).is_none()
    }

    /// A thing that stands so, from a place in it on, in a box with nothing in it but the notes that are left from
    /// before; those that it calls are put at the foot with them. After it comes `next`.
    pub(super) fn quarter(
        &self,
        (item, from): (usize, (usize, Carry)),
        next: At,
        (away, foot): (&[Outline], &mut Foot),
        space: &Space,
        notes: &crate::read::design::Notes,
    ) -> Row {
        // A table that was divided within a row is as wide as it was there, and the notes have what that
        // leaves them: what is too much goes on to the next page.
        let within = self.apart_at(item, from.0).map_or(from.0, |shot| from.0 - shot * APART);
        let wide = Cut::read((within, from.1)).1.unwrap_or(0.0);
        let mut noted: f64 = 0.0;
        for n in 0.. {
            // It ends where the text of other pages does.
            let height = if noted > 0.0 { space.foot - noted } else { (space.foot + space.deep).min(space.height) };
            let room = clear(away, space.width, height.max(space.line));
            let row = self.in_quarter(item, from, next, &room, space);
            if space.later {
                return row;
            }
            let before = foot.mark();
            self.hold(foot, &row, &self.calls_of(&row), space, notes);
            let takes = self.taken_at_foot(foot, space, notes).min((space.foot - wide).max(0.0));
            if takes <= noted + 0.01 || n == AGAIN {
                return row;
            }
            foot.back(before);
            noted = takes;
        }
        unreachable!("it is tried no more than so often")
    }

    /// The same in a room: all of it, or as much of a table as costs least to end with there.
    fn in_quarter(&self, item: usize, from: (usize, Carry), next: At, room: &Rect, space: &Space) -> Row {
        // Several beside each other that are higher than the page is wide are set under each other, each on a page
        // of its own: the place of each in the row is so far from that of the one before it.
        let shot = self.apart_at(item, from.0);
        let apart = shot.map_or(0, |shot| shot * APART);
        let (cut, kept) = Cut::read((from.0 - apart, from.1));
        // What is left of a table is as wide as it was on the page before, where notes took less or more of the
        // height; but as a row was divided it stays, also where a page has less room than that.
        let before = Some(from.1.width).filter(|width| *width > 0.0);
        let wide = kept.unwrap_or_else(|| before.unwrap_or(room.height).min(room.height));
        let high =
            |only: Option<usize>| self.hung(item, &Wall { width: wide, most: room.width, only, ..Wall::default() });
        let too_high = from.0 == 0 && self.shots(item).len() > 1 && high(None).height > room.width + 0.01;
        let shot = shot.or(too_high.then_some(0));
        // Where another of them comes after it, the text goes on there, also after it waited.
        let goes_on = shot.is_some_and(|shot| shot + 1 < self.shots(item).len());
        let next = match shot {
            Some(shot) if goes_on => At { item, at: (shot + 1) * APART, carry: Carry::default() },
            _ => next,
        };
        let whole = Row {
            x: room.x,
            width: room.width,
            y: room.foot(),
            up: room.height,
            bottom: room.foot(),
            then: (next, None),
            column: (0.0, wide),
            most: room.width,
            quarter: Some(*room),
            from_start: cut == Cut::default(),
            count: if goes_on { 2 } else { 1 },
            shot,
            ..Row::of(Of::Item(item))
        };
        let has_room = || high(shot).height;
        if cut == Cut::default() && (self.grid_in(item, shot).is_none() || has_room() <= room.width + 0.01) {
            return whole;
        }
        let highest = if kept.is_some() { from.1.most } else { room.width };
        let Some((grid, set, [over, under, pad_top, pad_foot])) = self.divided_in(item, shot, (wide, highest)) else {
            return whole;
        };
        let over = pad_top + if cut == Cut::default() { over } else { 0.0 };
        let most = room.width - pad_foot;
        let all = self.strips(grid, &set, cut, (over, under, most));
        let cost = |high: f64, cost: f64| cost + (most - high) / space.line;
        let fits = all.iter().filter(|strip| strip.high <= most + 0.01);
        let Some(strip) = fits.min_by(|a, b| cost(a.high, a.cost).total_cmp(&cost(b.high, b.cost))).or(all.first())
        else {
            return whole;
        };
        let last = strip.to == set.end();
        let (at, carry) = strip.to.written(wide, highest);
        let (at, carry) = (apart + at, Carry { width: wide, ..carry });
        Row {
            count: if last && !goes_on { 1 } else { 2 },
            then: if last { whole.then } else { (At { item, at, carry }, None) },
            part: Some(Part { from: cut, after: cut, to: strip.to, cost: 0.0 }),
            most: highest,
            ..whole
        }
    }

    /// What is hung where a thing is, as it was set upright, put where it stands when it is turned in a room.
    pub(super) fn in_its_quarter(&self, item: usize, hung: Hung, room: &Rect) -> impl Iterator<Item = Put> + use<> {
        let look = self.look(Of::Item(item));
        let free = (room.height - look.indent_start - look.indent_end - hung.width).max(0.0);
        let along = look.indent_start
            + match look.align {
                Align::Middle => free / 2.0,
                Align::End => free,
                Align::Start | Align::Justified => 0.0,
            };
        // It begins at the foot of the page, and its top is at the left.
        let corner = (room.x, room.foot() - along);
        hung.things.into_iter().map(move |put| {
            let (x, y) = turned((put.x, put.y));
            Put { x: corner.0 + x, y: corner.1 + y, ..put }
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_point_that_is_turned_and_turned_back_is_where_it_was() {
        // What is to the right is up, and what is down is to the right.
        assert_eq!((turned((10.0, 0.0)), turned((0.0, 5.0))), ((0.0, -10.0), (5.0, 0.0)));
        assert_eq!(upright(turned((3.0, 7.0))), (3.0, 7.0));
    }

    #[test]
    fn the_largest_part_that_is_clear_is_taken() {
        let at = |x: f64, y: f64, width: f64, height: f64| Outline::square(&Rect { x, y, width, height }, 0.0);
        assert_eq!(clear(&[], 200.0, 300.0), Rect { x: 0.0, y: 0.0, width: 200.0, height: 300.0 });
        // Beside something at a side; over something in the middle that leaves more there than at its sides.
        let side = clear(&[at(0.0, 20.0, 60.0, 100.0)], 200.0, 300.0);
        assert_eq!(side, Rect { x: 60.0, y: 0.0, width: 140.0, height: 300.0 });
        let low = clear(&[at(80.0, 200.0, 60.0, 50.0)], 200.0, 300.0);
        assert_eq!(low, Rect { x: 0.0, y: 0.0, width: 200.0, height: 200.0 });
    }
}
