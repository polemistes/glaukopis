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
//!
//! A text that stands in a shape goes along that in the same way: what is
//! outside the shape is in its way (`Outline::about`). There it has no whole
//! width to go on in under that, so a line may be shorter there than beside a
//! thing, and one that has a word too wide for its room goes further down, to
//! where there is room for it.
//!
//! Where there is room at both sides of what is in the way, a line is parted in
//! two, and the lines are chosen with that said of them (`Want::followed`): no
//! word is divided from the one part to the other, and a part that no word has
//! room in is left empty, and is then none (`without_the_empty`).

use std::sync::Arc;

use super::blocks::{Block, Kind};
use super::flow::{First, Flow, Of, Space};
use super::lines::{Bounds, Carry, Line};
use super::runs::Run;
use crate::read::letters;
use crate::read::settings::Look;
use crate::read::shapes::{Outline, all_free, free, in_a_shape, largest, next_foot, widest};

/// The least a line is given beside something, in parts of the size of its letters.
pub(super) const LEAST: f64 = 6.0;
/// The most of the width that is asked for so beside something, and within a shape.
const PART: f64 = 0.9;
pub(super) const PART_WITHIN: f64 = 0.5;
/// How many times lines are chosen again, and within a shape, where one after another may have to go further down.
const AGAIN: usize = 5;
const AGAIN_WITHIN: usize = 12;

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
    /// Of each line whether it stands at the height of the one before it, on the other side of what is in the way.
    pub level: Vec<bool>,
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
    /// It stands at the height of the one before it, on the other side of what is in the way.
    level: bool,
}

/// What is this little over a step of the grid, as a part of one, takes no more of them for it.
const STEP: f64 = 0.01;

impl Space {
    /// The grid, for what stands on that.
    fn grid_for(&self, look: &Look) -> Option<(f64, f64)> {
        self.grid.filter(|grid| look.grid && grid.1 > 0.0)
    }

    /// How much of the height something takes that is so high in lines of a look: as many steps of the grid as it needs,
    /// where those stand on that.
    fn stepped(&self, look: &Look, high: f64) -> f64 {
        match self.grid_for(look) {
            Some((_, step)) => (high / step - STEP).ceil().max(1.0) * step,
            None => high,
        }
    }
}

/// The room that a paragraph leaves at its sides.
fn sides(block: &Block) -> f64 {
    block.look.indent_start + block.look.indent_end + block.pad.start + block.pad.end
}

/// The lines without the parts that were left empty, and the rooms of the others: where the first part of a line is
/// left out, the next begins it.
fn without_the_empty(lines: &[Line], slots: Vec<Slot>, high: impl Fn(&Line) -> f64) -> (Arc<Vec<Line>>, Vec<Slot>) {
    let mut out = Vec::with_capacity(slots.len());
    let mut before: Option<Slot> = None;
    for (n, slot) in slots.into_iter().enumerate() {
        let slot = match before.take() {
            Some(empty) if slot.level => Slot { level: empty.level, ..slot },
            // Where lines and rooms did not come to agree, nothing may follow it at its height: that stays free.
            Some(empty) => Slot { down: empty.down + high(&lines[n - 1]) + slot.down, ..slot },
            None => slot,
        };
        match lines.get(n).filter(|line| line.is_left_empty()) {
            Some(_) => before = Some(slot),
            None => out.push(slot),
        }
    }
    (Arc::new(lines.iter().filter(|line| !line.is_left_empty()).copied().collect()), out)
}

impl Flow {
    /// How far apart the lines of a paragraph stand: as its look says, or as many steps of the grid as that needs. The
    /// notes stand from the foot up, on no grid.
    pub(super) fn apart(&self, of: Of, space: &Space) -> f64 {
        let look = self.look(of);
        if matches!(of, Of::Note { .. }) { look.line_spacing } else { space.stepped(look, look.line_spacing) }
    }

    /// So much larger the first letters of a paragraph are than they were measured, to be as high as the lines beside
    /// them where these stand on the grid.
    pub(super) fn enlarged(&self, of: Of, space: &Space) -> f64 {
        self.initial(of).map_or(1.0, |initial| initial.scale_for(self.look(of), self.apart(of, space)))
    }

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
        match space.grid_for(look) {
            Some((first, step)) => {
                let on = first + ((y - first) / step - STEP).ceil().max(0.0) * step;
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
        let large = self.enlarged(of, space);
        let first = match way.run {
            Some(run) => First { beside: run.beside, ..First::default() },
            None => First { large, ..First::at(self.first_indent(of)) },
        };
        if !away.iter().any(in_the_way) || !matches!(block.kind, Kind::Text(_)) {
            let on = way.run.map(|run| (run.x - way.x, run.width));
            let rooms: Vec<(f64, f64)> = on.into_iter().chain([(0.0, way.width)]).collect();
            return Round { lines: self.lines_in(of, from, &rooms, whole, first), ..Round::default() };
        }
        let within = in_a_shape(away);
        let part = if within { PART_WITHIN } else { PART };
        let least = (block.look.size * LEAST).min((way.width - sides(block)) * part) + sides(block);
        if block.on_ground() {
            return if within {
                self.in_a_part(of, from, way, away, space, whole, least)
            } else {
                self.in_one_room(of, from, way, away, space, whole, least)
            };
        }
        let lowest = away.iter().map(|o| o.room.foot()).fold(0.0, f64::max).min(space.height);
        // The lines beside a large first letter stand as far in as each other.
        let beside = self.initial(of).filter(|_| from.0 == 0).map_or(1, |i| i.lines.max(1));
        // A text whose letters run from right to left fills the room at the right first.
        let backwards = match &block.kind {
            Kind::Text(p) => p.text.ready.text.chars().find(|c| c.is_alphabetic()).is_some_and(letters::runs_backwards),
            _ => false,
        };
        // The least that each line is given, where it is more than any other.
        let slots = |lines: &[Line], more_wide: &[f64]| {
            let on = way.run.map(|run| Slot { down: 0.0, room: (run.x, run.width), level: false });
            let mut out: Vec<Slot> = on.into_iter().collect();
            let mut y = way.y;
            while out.len() < 10_000 {
                let nth = out.len();
                // Where a part of a line is left empty, it is as high as what stands in the next.
                let line = lines.iter().skip(nth).find(|line| !line.is_left_empty());
                let more = if nth == 0 { (beside - 1) as f64 * self.apart(of, space) } else { 0.0 };
                // Lines beside a large first letter have one room each, as far in as each other.
                let sides = beside == 1;
                let least = more_wide.get(nth).map_or(least, |wide| wide.max(least));
                let (mut here, base) =
                    self.slot(of, line, (y, way.top && nth == 0, more), way, away, (space, least, sides, backwards));
                if nth > 0 && nth < beside {
                    here[0].room = out[0].room;
                }
                y = base.y + base.down;
                out.extend(here);
                if y > lowest {
                    break;
                }
            }
            out
        };
        let mut there = slots(&[], &[]);
        let mut lines: Arc<Vec<Line>> = Arc::default();
        let usual = (way.x, way.width);
        // Within a shape a line with a word that is too wide for it goes further down, to where that has room, if it has any.
        let word = || match &block.kind {
            Kind::Text(p) if within => p.text.wants().0 + sides(block) + 0.1,
            _ => f64::INFINITY,
        };
        let has_room = |wide: f64| {
            let high = block.reach.0 + block.reach.1;
            wide <= widest(away, usual, (way.y, space.height), high).1.1
        };
        let mut more_wide: Vec<f64> = Vec::new();
        for _ in 0..if within { AGAIN_WITHIN } else { AGAIN } {
            let rooms: Vec<(f64, f64)> =
                there.iter().map(|s| s.room).chain([usual]).map(|(x, width)| (x - way.x, width)).collect();
            let followed: Vec<usize> = (1..there.len()).filter(|&n| there[n].level).map(|n| n - 1).collect();
            lines = self.lines_in(of, from, &rooms, Bounds { followed: &followed, ..whole }, first);
            let narrow = |n: &usize| lines[*n].too_wide() && there.get(*n).is_some_and(|s| s.room.1 < word());
            if within
                && let Some(n) = (0..lines.len()).find(narrow)
                && has_room(word())
            {
                // The parts of its line that it had no room in either are before it.
                let n = (0..n).rev().take_while(|&n| lines[n].is_left_empty()).last().unwrap_or(n);
                more_wide.resize(more_wide.len().max(n + 1), 0.0);
                more_wide[n] = word();
            }
            let now = slots(&lines, &more_wide);
            let at = |slots: &[Slot], n: usize| slots.get(n).map_or((usual, false), |s| (s.room, s.level));
            let alike = |(a, l): ((f64, f64), bool), (b, m): ((f64, f64), bool)| {
                (a.0 - b.0).abs() < 0.01 && (a.1 - b.1).abs() < 0.01 && l == m
            };
            let agreed = (0..lines.len()).all(|n| alike(at(&there, n), at(&now, n)));
            there = now;
            if agreed {
                break;
            }
        }
        if lines.iter().any(Line::is_left_empty) {
            let high = |line: &Line| self.line_high(block, line, space);
            (lines, there) = without_the_empty(&lines, there, high);
        }
        let shift = there.first().filter(|_| way.run.is_none()).map_or(0.0, |s| s.room.0 - way.x);
        let level = there.iter().map(|s| s.level).collect();
        Round { down: there.iter().map(|s| s.down).collect(), lines, shift, whole: None, level }
    }

    /// The room of one line, that comes at a height or as little under it as
    /// has room enough, and where it stands there. Where there is room enough
    /// at both sides of what is in the way, and `sides`, it is two lines at
    /// that height, one at each side, in the order they are read.
    fn slot(
        &self,
        of: Of,
        line: Option<&Line>,
        (y, top, more): (f64, bool, f64),
        way: &Way,
        away: &[Outline],
        (space, least, sides, backwards): (&Space, f64, bool, bool),
    ) -> (Vec<Slot>, Base) {
        let block = self.block(of);
        let letters = match (&block.kind, line) {
            (Kind::Text(p), Some(line)) => p.text.reach(line).0,
            _ => block.reach.0,
        };
        let mut down = 0.0;
        loop {
            let base = self.base(block, line, y + down, top, space);
            let over = base.y - letters;
            let (foot, column) = (base.y + base.deep + more, (way.x, way.width));
            let room = free(away, column, over, foot);
            if room.1 >= least {
                let mut rooms: Vec<(f64, f64)> = match sides {
                    true => all_free(away, column, over, foot).into_iter().filter(|r| r.1 >= least).collect(),
                    false => Vec::new(),
                };
                if rooms.len() < 2 {
                    rooms = vec![room];
                }
                if backwards {
                    rooms.reverse();
                }
                let slots = rooms.into_iter().enumerate().map(|(n, room)| Slot { down, room, level: n > 0 }).collect();
                return (slots, base);
            }
            // Past the foot a line has the whole width: what stands there begins anew in the next box, and a sliver
            // of room there would only make those over it closer than they may be, to keep from it.
            if y + down > space.height {
                return (vec![Slot { down, room: (way.x, way.width), level: false }], base);
            }
            down += next_foot(away, over).map_or(1.0, |foot| (foot - over).clamp(0.05, 1.0));
        }
    }

    /// How much of the height a line takes, and some of them together.
    fn line_high(&self, block: &Block, line: &Line, space: &Space) -> f64 {
        let (up, down, _) = block.takes(Some(line));
        space.stepped(&block.look, up + down)
    }

    fn high(&self, of: Of, lines: &[Line], space: &Space) -> f64 {
        let block = self.block(of);
        lines.iter().map(|line| self.line_high(block, line, space)).sum()
    }

    /// The lines of a paragraph from a place in it on, all in one room, where they stand in a box.
    fn lines_on(&self, of: Of, from: (usize, Carry), width: f64, whole: Bounds, space: &Space) -> Arc<Vec<Line>> {
        let first = First { large: self.enlarged(of, space), ..First::at(self.first_indent(of)) };
        self.lines_in(of, from, &[(0.0, width)], whole, first)
    }

    /// The lines of a paragraph that stands on a ground within a shape. It has the part of that where all of it has room
    /// and ends the furthest up; and where it has room in none, the largest there is from there down, and what is too
    /// much for that goes on in the next box.
    #[allow(clippy::too_many_arguments)]
    fn in_a_part(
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
        let (pad, column) = (&block.pad, (way.x, way.width));
        let top = way.y - pad.top;
        let step = (block.look.line_spacing / 2.0).max(1.0);
        let mut best: Option<(f64, f64, (f64, f64))> = None;
        for down in (0..).map(|n| f64::from(n) * step).take_while(|down| top + down < space.height) {
            if best.is_some_and(|best| top + down >= best.0) {
                break;
            }
            let mut room = column;
            for _ in 0..AGAIN_WITHIN {
                let foot = top
                    + down
                    + self.high(of, &self.lines_on(of, from, room.1, whole, space), space)
                    + pad.top
                    + pad.foot;
                let now = free(away, column, top + down, foot);
                if now.1 < least || foot > space.height + 0.01 {
                    break;
                }
                if now.1 >= room.1 - 0.01 {
                    if best.is_none_or(|best| foot < best.0 - 0.01) {
                        best = Some((foot, down, (now.0, room.1)));
                    }
                    break;
                }
                room = now;
            }
        }
        if let Some((_, down, room)) = best {
            let lines = self.lines_on(of, from, room.1, whole, space);
            return Round { lines, down: vec![down], shift: 0.0, whole: Some(room), level: Vec::new() };
        }
        // Past the foot nothing has room.
        let past = space.height.max(way.y) - way.y + 1.0;
        let Some(there) = largest(away, column, (top, space.height), least) else {
            let lines = self.lines_on(of, from, way.width, whole, space);
            return Round { lines, down: vec![past], shift: 0.0, whole: Some(column), level: Vec::new() };
        };
        let lines = self.lines_on(of, from, there.width, whole, space);
        let mut foot = there.y + pad.top;
        let down = lines.iter().enumerate().map(|(n, line)| {
            foot += self.line_high(block, line, space);
            match n {
                _ if foot + pad.foot > there.foot() + 0.01 => past,
                0 => there.y - top,
                _ => 0.0,
            }
        });
        let down = down.collect();
        let room = Some((there.x, there.width));
        Round { lines, down, shift: 0.0, whole: room, level: Vec::new() }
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
                lines = self.lines_on(of, from, room.1, whole, space);
                let high = self.high(of, &lines, space);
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
                    lines = self.lines_on(of, from, room.1, whole, space);
                    return Round { lines, down: vec![down], shift: 0.0, whole: Some(room), level: Vec::new() };
                }
            }
        }
    }
}
