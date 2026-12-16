//! Text that goes round what is in its way.
//!
//! A line has the room that is free at the height where it stands. But how
//! many lines there are over it, and how far apart, is known only when the
//! lines are chosen, and they are chosen by their rooms. So the rooms are
//! first those of lines like any of the paragraph; and where the lines that
//! come of it stand otherwise, as where something high is in one of them,
//! they are chosen again by where they stood, until the two agree.
//!
//! What stands on a ground has one room for all of it, or its ground would
//! have the shape of its lines.

use std::sync::Arc;

use super::blocks::{Block, Kind};
use super::flow::{Flow, Of, Space};
use super::lines::{Bounds, Carry, Line};
use super::runs::Run;
use super::settings::Look;
use super::shapes::{Outline, free, next_foot};

/// The least a line is given beside something, in parts of the size of its letters.
pub(super) const LEAST: f64 = 6.0;
/// How many times lines are chosen again.
const AGAIN: usize = 5;

/// Where a paragraph comes to stand on its way down a box: the part of the
/// width it has, how far down, and whether its first line is the first of the box.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct Way {
    pub x: f64,
    pub width: f64,
    pub y: f64,
    pub top: bool,
    /// It begins on the line where what is before it ends: what comes under that is so far down.
    pub run: Option<Run>,
}

/// The lines of a paragraph as they go round what is in their way.
#[derive(Debug, Clone, Default)]
pub(super) struct Round {
    pub lines: Arc<Vec<Line>>,
    /// Of each line how much further down it stands than right under the one before it, where something is in the way.
    pub down: Vec<f64>,
    /// How far in the free part begins beside its first line.
    pub shift: f64,
    /// The part of the width that all of it stands in, where it has one room.
    pub whole: Option<(f64, f64)>,
}

/// Where a line stands, when what is over it ends at some height.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct Base {
    /// Where its letters stand.
    pub y: f64,
    /// What it takes over that and under it, and how deep its letters go.
    pub up: f64,
    pub down: f64,
    pub deep: f64,
    /// How far it was moved to stand on the grid; none where it stands loose.
    pub on_grid: Option<f64>,
}

/// The room of a line: how much further down it is than it might be, and what is free there.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Slot {
    down: f64,
    room: (f64, f64),
}

/// Lines so far apart stand all on lines of a grid, where the first does.
fn on_lines_of(spacing: f64, step: f64) -> bool {
    let of = spacing / step;
    step > 0.0 && of > 0.5 && (of - of.round()).abs() < 0.001
}

/// The room that a paragraph leaves at its sides.
fn sides(block: &Block) -> f64 {
    block.look.indent_start + block.look.indent_end + block.pad.start + block.pad.end
}

impl Flow {
    /// Where a line of a thing stands under what is over it, `top` where that is the top of the box.
    pub(super) fn base(&self, block: &Block, line: Option<&Line>, y: f64, top: bool, space: &Space) -> Base {
        let (mut up, down, deep) = block.takes(line);
        if top {
            // The letters of the first line reach the top of the box, and no higher where some are larger.
            up = block.top(line);
        }
        self.on_grid(&block.look, y, (up, down, deep), space)
    }

    /// The same of a line that takes so much, and stands as some look says.
    pub(super) fn on_grid(&self, look: &Look, y: f64, (up, down, deep): (f64, f64, f64), space: &Space) -> Base {
        let y = y + up;
        match space.grid.filter(|g| look.grid && on_lines_of(look.line_spacing, g.1)) {
            Some((first, step)) => {
                let on = first + ((y - first) / step - 0.01).ceil().max(0.0) * step;
                Base { y: on, up, down, deep, on_grid: Some(on - y) }
            }
            None => Base { y, up, down, deep, on_grid: None },
        }
    }

    /// The lines of a paragraph from a place in it on, as it comes down a box
    /// with these things in its way.
    pub(super) fn round(
        &self,
        of: Of,
        from: (usize, Carry),
        way: &Way,
        away: &[Outline],
        space: &Space,
        whole: Bounds,
    ) -> Round {
        let in_the_way =
            |o: &Outline| o.room.foot() > way.y && o.room.x < way.x + way.width && o.room.x + o.room.width > way.x;
        let block = self.block(of);
        let first = way.run.map_or_else(|| (self.first_indent(of), (0.0, 0.0)), |run| (0.0, run.beside));
        if !away.iter().any(in_the_way) || !matches!(block.kind, Kind::Text(_)) {
            let on = way.run.map(|run| (run.x - way.x, run.width));
            let rooms: Vec<(f64, f64)> = on.into_iter().chain([(0.0, way.width)]).collect();
            return Round { lines: self.lines_in(of, from, &rooms, whole, first), ..Round::default() };
        }
        let least = (block.look.size * LEAST).min((way.width - sides(block)) * 0.9) + sides(block);
        if block.on_ground() {
            return self.in_one_room(of, from, way, away, space, whole, least);
        }
        let lowest = away.iter().map(|o| o.room.foot()).fold(0.0, f64::max).min(space.height);
        // The lines beside a large first letter stand as far in as each other.
        let beside = self.initial(of).filter(|_| from.0 == 0).map_or(1, |i| i.lines.max(1));
        let slots = |lines: &[Line]| {
            let on = way.run.map(|run| Slot { down: 0.0, room: (run.x, run.width) });
            let mut out: Vec<Slot> = on.into_iter().collect();
            let mut y = way.y;
            while out.len() < 10_000 {
                let nth = out.len();
                let line = lines.get(nth);
                let more = if nth == 0 { (beside - 1) as f64 * block.look.line_spacing } else { 0.0 };
                let mut slot = self.slot(of, line, (y, way.top && nth == 0, more), way, away, (space, least));
                if nth > 0 && nth < beside {
                    slot.0.room = out[0].room;
                }
                y = slot.1.y + slot.1.down;
                out.push(slot.0);
                if y > lowest {
                    break;
                }
            }
            out
        };
        let mut there = slots(&[]);
        let mut lines = Arc::default();
        let usual = (way.x, way.width);
        for _ in 0..AGAIN {
            let rooms: Vec<(f64, f64)> =
                there.iter().map(|s| s.room).chain([usual]).map(|(x, width)| (x - way.x, width)).collect();
            lines = self.lines_in(of, from, &rooms, whole, first);
            let now = slots(&lines);
            let at = |slots: &[Slot], n: usize| slots.get(n).map_or(usual, |s| s.room);
            let alike = |a: (f64, f64), b: (f64, f64)| (a.0 - b.0).abs() < 0.01 && (a.1 - b.1).abs() < 0.01;
            let agreed = (0..lines.len()).all(|n| alike(at(&there, n), at(&now, n)));
            there = now;
            if agreed {
                break;
            }
        }
        let shift = there.first().filter(|_| way.run.is_none()).map_or(0.0, |s| s.room.0 - way.x);
        Round { down: there.iter().map(|s| s.down).collect(), lines, shift, whole: None }
    }

    /// The room of one line, that comes at a height or as little under it as
    /// has room enough; and where it stands there.
    fn slot(
        &self,
        of: Of,
        line: Option<&Line>,
        (y, top, more): (f64, bool, f64),
        way: &Way,
        away: &[Outline],
        (space, least): (&Space, f64),
    ) -> (Slot, Base) {
        let block = self.block(of);
        let letters = match (&block.kind, line) {
            (Kind::Text(p), Some(line)) => p.text.reach(line).0,
            _ => block.reach.0,
        };
        let mut down = 0.0;
        loop {
            let base = self.base(block, line, y + down, top, space);
            let over = base.y - letters;
            let room = free(away, (way.x, way.width), over, base.y + base.deep + more);
            if room.1 >= least {
                return (Slot { down, room }, base);
            }
            // Past the foot a line has the whole width: what stands there begins anew in the next box, and a sliver
            // of room there would only make those over it closer than they may be, to keep from it.
            if y + down > space.height {
                return (Slot { down, room: (way.x, way.width) }, base);
            }
            down += next_foot(away, over).map_or(1.0, |foot| (foot - over).clamp(0.05, 1.0));
        }
    }

    /// The lines of a paragraph that stands on a ground.
    #[allow(clippy::too_many_arguments)]
    fn in_one_room(
        &self,
        of: Of,
        from: (usize, Carry),
        way: &Way,
        away: &[Outline],
        space: &Space,
        whole: Bounds,
        least: f64,
    ) -> Round {
        let block = self.block(of);
        let pad = &block.pad;
        let mut down = 0.0;
        loop {
            let mut room = (way.x, way.width);
            let mut lines: Arc<Vec<Line>>;
            for _ in 0..AGAIN {
                lines = self.lines(of, from, room.1, whole);
                let high: f64 = lines.iter().map(|l| block.takes(Some(l))).map(|(up, down, _)| up + down).sum();
                let top = way.y + down - pad.top;
                let foot = (top + high + pad.top + pad.foot).min(space.height);
                let now = free(away, (way.x, way.width), top, foot);
                let agreed = (now.0 - room.0).abs() < 0.01 && now.1 >= room.1 - 0.01;
                // A narrower room makes more lines, and may meet more that is in the way.
                room = if now.1 > room.1 { (now.0, room.1) } else { now };
                if agreed || room.1 < least {
                    break;
                }
            }
            let next = next_foot(away, way.y + down - pad.top);
            match next.filter(|_| room.1 < least && way.y + down < space.height) {
                Some(foot) => down = foot + pad.top - way.y,
                None => {
                    lines = self.lines(of, from, room.1, whole);
                    return Round { lines, down: vec![down], shift: 0.0, whole: Some(room) };
                }
            }
        }
    }
}
