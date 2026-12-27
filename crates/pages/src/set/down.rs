//! A text on its way down a box: line after line until one has no room, and
//! then the place to end at.
//!
//! A picture is put in as a line is, under what is over it; or at a side,
//! with the text beside it, and then takes no room from the top down but
//! from the width of the lines that come. One that has no room is put off,
//! and those after it with it, so that they come in their order. A table is as
//! a picture is, but where no box would have room for all of it: then it goes
//! down in strips (`table.rs`), and the box ends after one of them.

use std::collections::HashMap;
use std::sync::Arc;

use super::around::{Base, LEAST, PART_WITHIN, Round, Way};
use super::blocks::Kind;
use super::feet::Foot;
use super::figure::Wall;
use super::flow::{APART, Aside, At, Called, Filled, Flow, Of, Owed, Put, Row, Space, Stands, State};
use super::lines::{Bounds, Carry, Line};
use super::runs::{Last, Run};
use super::table::{Cut, Part, Strip};
use crate::read::design::Notes;
use crate::read::letters;
use crate::read::reading::{Broken, Lane, What};
use crate::read::settings::{Align, Begins, Look, Parted};
use crate::read::shapes::{Outline, first_as_wide, free, in_a_shape, largest, next_foot, place, widest};

/// So many empty lines it is worth that no line of a paragraph stands alone.
const LINE_ALONE: f64 = 12.0;
/// That a paragraph is kept whole which is to be, and a heading with its text: any number.
const DIVIDED: f64 = 1_000.0;
const PARTED: f64 = 2_000.0;
/// That no word is divided at the foot.
const DIVIDED_WORD: f64 = 3.0;
/// That text stands beside a picture that it is to go beside.
const NOTHING_BESIDE: f64 = 8.0;
/// A picture is made no lower than this to have room.
const LOW: f64 = 60.0;
/// Within a shape something is made narrower than it is to be, to have room there, but no narrower than such a part of
/// what it could be in the whole of it: else it waits for the next box, as what has no room does.
const NARROWER: f64 = 0.5;
/// So many widths of a table are tried for that, which is the higher the narrower it is; and how many times the one
/// between a width that is too much and one that is not is tried after them.
const WIDTHS: usize = 12;
const NEARER: usize = 6;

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
    /// What is in the way of the text: of the page first, then the pictures it goes beside.
    away: Vec<Outline>,
    /// How far down the lowest of those pictures goes.
    beside: f64,
    /// The pictures that were put off, before this box and in it, and which of them are still to stand.
    off: Vec<At>,
    still: (usize, usize),
    /// The paragraphs that were begun in it.
    set: Vec<Set>,
}

/// A paragraph as it was begun in a box: from where in it, how it came, and
/// how many things were in its way.
#[derive(Debug, Clone)]
struct Set {
    item: usize,
    from: (usize, Carry),
    way: Way,
    away: usize,
    lines: Arc<Vec<Line>>,
}

/// What is asked of the paragraphs of a box as it is laid again: where in some no word is to be divided, for the
/// sake of its foot; and where the lines of one stop, so that the box ends where a sentence ends in a line.
#[derive(Debug, Clone, Default)]
pub(super) struct Chosen {
    pub whole: HashMap<usize, Vec<usize>>,
    pub stop: Option<(usize, usize)>,
}

impl Chosen {
    /// What is asked of where the lines of a thing of the row end.
    pub(super) fn of(&self, item: usize) -> Bounds<'_> {
        let whole = self.whole.get(&item).map_or(&[][..], Vec::as_slice);
        Bounds { whole, stop: self.stop.filter(|stop| stop.0 == item).map(|stop| stop.1) }
    }
}

/// A text on its way down a box.
#[derive(Debug, Default)]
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
    /// How far down it was, and after what, before it came to the thing it is at.
    before: (f64, Option<Of>),
    /// The table that has no room for all of it here nor in another box, and goes down in strips.
    divided: Option<usize>,
    /// Its last line, by its number in the box.
    row: Option<usize>,
    /// Of several things beside each other that are set under each other, the one it is at.
    shot: Option<usize>,
}

/// A table on its way down in strips: from where in it, those there are, and
/// where it stands: how far down its top is, and between which sides, with
/// what it is to stand in.
#[derive(Debug, Clone)]
struct Strips {
    from: Cut,
    all: Vec<Strip>,
    top: f64,
    x: f64,
    width: f64,
    /// Where its room begins, and how wide that is.
    column: (f64, f64),
    /// The most that an image in it may be high.
    most: f64,
    end: Cut,
    /// Where in the row the table begins: of one of several set under each other, where that one does.
    apart: usize,
}

impl Strips {
    /// A place in the table as the row says it.
    fn at(&self, to: Cut) -> (usize, Carry) {
        let (at, carry) = to.written(self.column.1, self.most);
        (self.apart + at, carry)
    }
}

/// The most that what is hung may be high in a box: as high as a whole column is.
fn highest(space: &Space) -> f64 {
    space.height.max(space.whole).min(space.pictures.unwrap_or(f64::INFINITY))
}

/// A thing whose lines are being put in.
#[derive(Debug)]
struct Open {
    set: Round,
    nth: usize,
    top: f64,
    /// It begins a page as it was said to.
    begun: bool,
    strips: Option<Strips>,
    /// Where its first line stands, where that is on the line of what is before it.
    on: Option<Run>,
}

impl Open {
    fn count(&self) -> usize {
        self.strips.as_ref().map_or(self.set.lines.len(), |strips| strips.all.len()).max(1)
    }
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
    /// A line, and how far it was moved to stand on the grid, where it stands there.
    Line(Box<Row>, Option<f64>),
    /// Two texts that stand beside each other.
    Two(usize),
    /// A thing that is to have a box to itself.
    Alone(usize),
    End(At, Begins),
}

impl Laid {
    /// Nothing stands in the box, nor over it, and none is there before it: as a page is where it begins.
    fn is_free(&self, space: &Space) -> bool {
        self.rows.is_empty() && !space.pass && !space.under
    }

    /// The pictures that are put off where so many of the rows stay.
    fn put_off(&self, count: usize, from: &State) -> Vec<At> {
        let (first, last) = match count.checked_sub(1) {
            _ if count == self.rows.len() && self.ended.is_some() => self.still,
            Some(last) => self.rows[last].off,
            None => return from.put_off.clone(),
        };
        // What is left of one that was begun here comes before the others.
        let rest = count.checked_sub(1).and_then(|last| self.rows[last].rest);
        rest.into_iter().chain(self.off[first..last].iter().copied()).collect()
    }
}

/// How wide each of two texts is that stand beside each other, with so much between them.
pub(super) fn half(width: f64, gap: f64) -> f64 {
    ((width - gap) / 2.0).max(1.0)
}

impl Flow {
    /// The thing after another in the text that a cursor goes through.
    fn further(&self, c: &Cursor, item: usize) -> Option<usize> {
        self.rows.after(item).filter(|&n| c.pair.is_none() || self.read.items[n].pair == c.pair)
    }

    /// The room a thing has of what a text has of the box.
    fn room_of(&self, c: &Cursor, item: usize, space: &Space) -> (f64, f64) {
        self.inset(item, (c.x, c.width), space)
    }

    /// A room in a box as a thing has it, and what it calls: less or more at the left and the right where the element
    /// it is of says other margins than the page has, as much as they are other, the room of a column taken from its
    /// share of the box.
    pub(super) fn inset(&self, item: usize, (x, width): (f64, f64), space: &Space) -> (f64, f64) {
        let design = self.read.items.get(item).and_then(|item| self.read.elements.get(item.element)).map(|e| e.design);
        let inset = design.and_then(|design| space.insets.get(design)).copied();
        let Some((left, right)) = inset.filter(|(left, right)| *left != 0.0 || *right != 0.0) else {
            return (x, width);
        };
        let whole = space.width.max(1.0);
        let part = ((whole - left - right) / whole).max(0.05);
        (left + x * part, (width * part).max(1.0))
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
            let block = self.block(of);
            let look = &block.look;
            if let Some(open) = &c.open {
                if let Some(strips) = open.strips.as_ref().filter(|strips| open.nth >= strips.all.len()) {
                    // There was no room for more of it than what was put in all the same.
                    let to = strips.all.last().map_or(strips.end, |strip| strip.to);
                    if to != strips.end {
                        let (at, carry) = strips.at(to);
                        return ended(item, at, carry);
                    }
                }
                // The page ends after a line, as the writer said.
                let ends = open.nth.checked_sub(1).filter(|_| open.strips.is_none() && !one_of_two);
                let ends = ends.and_then(|n| open.set.lines.get(n)).is_some_and(|line| self.ends_page(item, line));
                if open.nth < open.count() {
                    let (at, carry) = match (&open.strips, open.nth.checked_sub(1)) {
                        (_, None) => c.from,
                        (Some(strips), Some(n)) => strips.at(strips.all[n].to),
                        (None, Some(n)) => (open.set.lines[n].next, open.set.lines[n].carry),
                    };
                    if ends {
                        return Next::End(At { item, at, carry }, Begins::Page);
                    }
                    // Nothing at or after the place it is to end before stands here, nor the line that has it.
                    let passes = |next: usize| space.goal.is_some_and(|goal| goal.0 == item && next > goal.1);
                    let line = open.set.lines.get(open.nth).filter(|_| open.strips.is_none());
                    if there(item, at) || (!one_of_two && line.is_some_and(|line| passes(line.next))) {
                        return ended(item, at, carry);
                    }
                    return self.row(c, laid, space, chosen);
                }
                if ends {
                    let (at, begins) = self.settled(self.further(c, item), Begins::Page);
                    return Next::End(at, begins);
                }
                // Its lines stop where a sentence ends, and the box ends there.
                let stopped = open.set.lines.last().filter(|line| {
                    open.strips.is_none() && !line.end_of_paragraph && chosen.stop == Some((item, line.next))
                });
                if let Some(line) = stopped.filter(|_| !one_of_two) {
                    return ended(item, line.next, line.carry);
                }
                if let Some(initial) = self.initial(of).filter(|_| c.from.0 == 0) {
                    c.y = c.y.max(open.top + initial.lines as f64 * self.apart(of, space));
                }
                if !self.next(item).is_some_and(|next| self.joined(of, Of::Item(next))) {
                    c.y += block.pad.foot;
                }
                (c.open, c.from) = (None, Default::default());
                // Of several set under each other, the next of them comes.
                match c.shot.filter(|&shot| shot + 1 < self.shots(item).len()) {
                    Some(shot) => c.from.0 = (shot + 1) * APART,
                    None => c.item = self.further(c, item),
                }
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
                    c.item = self.further(c, item);
                    continue;
                }
                Kind::Break(_) | Kind::Opening(_) => {
                    let (at, begins) = self.settled(Some(item), Begins::Text);
                    return Next::End(at, begins);
                }
                _ => {}
            }
            // What begins a page as it was said to has its room over it; at the top of any other, nothing has.
            let begun = self.begun(&At { item, at: c.from.0, carry: c.from.1 }) && c.pair.is_none();
            if other_band(self.is_across(item)) {
                if space.passing && c.from.0 == 0 && self.standing(item).is_some_and(|s| s.put_off) {
                    laid.off.push(At::start(item));
                    laid.still.1 += 1;
                    c.item = self.further(c, item);
                    continue;
                }
                // What goes over all columns and begins a page is not in the next band of this one.
                if !(begun && !laid.rows.is_empty()) {
                    return ended(item, c.from.0, c.from.1);
                }
            }
            if begun && !laid.rows.is_empty() {
                let (at, begins) = self.settled(Some(item), Begins::Text);
                return Next::End(at, begins);
            }
            c.before = (c.y, c.last);
            if self.is_sideways(item) {
                return Next::Alone(item);
            }
            // Several beside each other that are higher than the text can be on any page are set under each other.
            c.shot =
                self.apart_at(item, c.from.0).or_else(|| (c.from.0 == 0 && self.too_high(c, item, space)).then_some(0));
            let inner = c.from.0 - c.shot.map_or(0, |shot| shot * APART);
            let no_wait = || self.standing(item).is_some_and(|s| !s.put_off) && !look.together;
            // One that is made smaller to fit stands whole where it can, and goes down in strips only where it cannot.
            let fits = look.fits && c.shot.is_none();
            let in_strips =
                self.grid_in(item, c.shot).is_some() && (inner > 0 || c.divided == Some(item) || (no_wait() && !fits));
            if self.goes_beside(item) && c.pair.is_none() && c.shot.is_none() && !in_strips {
                let next = std::iter::successors(self.further(c, item), |&n| self.further(c, n))
                    .find(|&n| !self.is_hung(n) && !self.is_nothing(n));
                laid.last[usize::from(c.right)] = next.or(Some(item));
                return Next::Line(Box::new(self.at_side(c, laid, item, next, space)), None);
            }
            // It begins on the line where what is before it ended.
            let run = c.row.map(|n| laid.rows[n]).filter(|_| c.from.0 == 0 && !in_strips);
            let run = run.filter(|row| self.runs_into(row.of.item(), space) == Some(item)).and_then(|row| row.run);
            let joined = match c.last {
                Some(_) if run.is_some() => true,
                Some(last) => {
                    c.y += self.between_in(last, of, space);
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
            if in_strips {
                let strips = self.strips_in(c, laid, item, c.from, space);
                (c.y, c.open) = (
                    strips.top,
                    Some(Open {
                        set: Round::default(),
                        nth: 0,
                        top: strips.top,
                        begun,
                        strips: Some(strips),
                        on: None,
                    }),
                );
                continue;
            }
            let y = run.map_or(c.y, |run| run.base.y + run.base.down);
            let (x, width) = self.room_of(c, item, space);
            let way = Way { x, width, y, top: c.top && !begun, run };
            let set = self.round(of, c.from, &way, &laid.away, space, chosen.of(item));
            let (from, away, lines) = (c.from, laid.away.len(), set.lines.clone());
            laid.set.push(Set { item, from, way, away, lines });
            let top = c.y + set.down.first().copied().unwrap_or(0.0);
            c.open = Some(Open { set, nth: 0, top, begun, strips: None, on: run });
        }
    }

    /// The writer said that the page ends after a line.
    fn ends_page(&self, item: usize, line: &Line) -> bool {
        let pages = self.text(Of::Item(item)).map(|text| &text.ready.places.pages);
        pages.is_some_and(|pages| pages.iter().any(|&at| line.start <= at && at < line.next.max(line.start + 1)))
    }

    /// The next line of the thing a text is at, where it would stand.
    fn row(&self, c: &Cursor, laid: &Laid, space: &Space, chosen: &Chosen) -> Next {
        let (Some(item), Some(open)) = (c.item, &c.open) else { return Next::End(self.end(), Begins::Text) };
        let of = Of::Item(item);
        let block = self.block(of);
        let look = &block.look;
        if let Some(strips) = &open.strips {
            return Next::Line(Box::new(self.strip(c, item, strips, open.nth)), None);
        }
        if self.is_hung(item) {
            return Next::Line(Box::new(self.pictures(c, laid, item, c.y, space)), None);
        }
        let mut line = open.set.lines.get(open.nth).copied();
        let lower = open.set.down.get(open.nth).copied().unwrap_or(0.0);
        let mut y = c.y + lower;
        let column = self.room_of(c, item, space);
        let (mut x, mut width) = open.set.whole.unwrap_or(column);
        if let Kind::Whole { frame, .. } = &block.kind
            && !laid.away.is_empty()
        {
            // A formula stands in the middle of what is free, where that is wide enough for it.
            let number = self.beside_formula(of);
            let wide = frame.width().to_pt() + number + look.indent_start + look.indent_end;
            let (up, down, _) = block.takes(None);
            let over = y;
            y = place(&laid.away, column, y, (wide, up + down), Align::Start).1;
            (x, width) = free(&laid.away, column, y, y + up + down);
            // One that is wider than a shape is anywhere stands where that is widest.
            if in_a_shape(&laid.away) && y + up + down > space.limit + 0.01 {
                let widest = |top: f64| widest(&laid.away, column, (top, space.limit), up + down);
                let there = widest(over);
                if there.1.1 > 0.0 && there.1.1 >= widest(0.0).1.1 * NARROWER {
                    (y, (x, width)) = there;
                }
            }
        }
        let top = c.top && !open.begun;
        let on = open.on.filter(|_| open.nth == 0);
        if let Some((on, line)) = on.zip(line.as_mut()) {
            *line = on.opened.after(line);
        }
        // What comes after it may begin on its last line, which then stands where there is room for both.
        let run = line.as_ref().filter(|line| line.end_of_paragraph).and_then(|line| {
            let (goes_on, on) = (open.nth > 0, on.map(|on| on.base));
            let last = Last { line, y, top, goes_on, on, column, away: &laid.away };
            self.run_on(item, &last, space, chosen)
        });
        let mut base = match run {
            Some(run) => run.base,
            None => on.map_or_else(|| self.base(block, line.as_ref(), y, top, space), |on| on.base),
        };
        if let Some((run, line)) = run.zip(line.as_mut()) {
            *line = self.loosened(of, line, run.opened.loose).0;
        }
        // That line was counted with what stands there, where that was counted.
        let number = on.and(c.row).and_then(|n| laid.rows[n].number);
        // A formula made smaller, or broken into lines, is as high as it is then.
        if let Some((frame, broken, scale)) = self.formula_in(of, width).filter(|f| f.1.is_some() || f.2 < 1.0) {
            let (up, down) = match broken {
                Some(_) => (frame.ascent().to_pt() * scale, frame.descent().to_pt() * scale),
                None => (base.up * scale, base.down * scale),
            };
            base = Base { y: y + up, up, down, deep: down, on_grid: None };
        }
        // What goes along with a formula stands over it and under it.
        if block.kept_about > 0 {
            let [above, below] = self.about_formula(of, width);
            let (up, down) = (base.up + above, base.down + below);
            base = Base { y: base.y + above, up, down, deep: base.deep + below, on_grid: base.on_grid };
        }
        // Large letters need their lines, however few the paragraph has.
        let initial = self.initial(of).filter(|_| c.from.0 == 0 && open.nth == 0);
        let under = initial.map_or(0.0, |i| (i.lines - 1) as f64 * self.apart(of, space));
        // The next line stands at its height, on the other side of what is in the way.
        let holds = open.nth + 1 < open.set.lines.len() && open.set.level.get(open.nth + 1).copied().unwrap_or(false);
        let row = Row {
            nth: open.nth,
            count: open.set.lines.len().max(1),
            holds,
            from_start: c.from.0 == 0,
            x,
            width,
            y: base.y,
            up: base.up,
            down: base.down,
            bottom: base.y + under + base.deep + block.pad.foot,
            line,
            then: (self.after_row(c, item, line.as_ref()), None),
            right: c.right,
            column,
            shift: if open.nth == 0 { open.set.shift } else { 0.0 },
            number,
            run,
            on: on.is_some(),
            again: number.is_some(),
            ..Row::of(of)
        };
        // What was moved for something in its way says nothing of the room over it, nor does what is on a line that is there.
        let given = lower > 0.0 || on.is_some();
        Next::Line(Box::new(row), base.on_grid.map(|over| if given { 0.0 } else { over }))
    }

    /// Where a text goes on after a line of a thing.
    fn after_row(&self, c: &Cursor, item: usize, line: Option<&Line>) -> At {
        match line {
            Some(line) if !line.end_of_paragraph => At { item, at: line.next, carry: line.carry },
            _ => self.after_shot(c, item),
        }
    }

    /// Where a text goes on after a thing, or after one of several beside each other that are set under each other:
    /// at the next of them, where there is one.
    fn after_shot(&self, c: &Cursor, item: usize) -> At {
        match c.shot.filter(|&shot| shot + 1 < self.shots(item).len()) {
            Some(shot) => At { item, at: (shot + 1) * APART, carry: Carry::default() },
            None => self.further(c, item).map_or(self.end(), At::start),
        }
    }

    /// Several things beside each other are higher than the text can be on any page, as they would stand: they are
    /// set under each other then, each as it would be by itself. Only in the running text, as what is
    /// turned a quarter is: in a box, what has no room is left out and said.
    fn too_high(&self, c: &Cursor, item: usize, space: &Space) -> bool {
        if self.shots(item).len() < 2 || c.pair.is_some() || self.read.items[item].lane != Lane::Text {
            return false;
        }
        let highest = space.height.max(space.whole).max(space.further);
        let most = highest.min(space.pictures.unwrap_or(f64::INFINITY));
        let column = self.room_of(c, item, space);
        self.hung(item, &Wall { width: column.1, most, ..Wall::default() }).height > highest + 0.01
    }

    // ---- tables that are divided

    /// A table from a place in it on, where it would stand under what is over
    /// it: clear of what is in its way, beside that where it can be so narrow,
    /// or else under it.
    fn strips_in(&self, c: &Cursor, laid: &Laid, item: usize, from: (usize, Carry), space: &Space) -> Strips {
        let look = self.look(Of::Item(item));
        let sides = look.indent_start + look.indent_end;
        let apart = c.shot.map_or(0, |shot| shot * APART);
        let held = from.1.most;
        let (from, kept) = Cut::read((from.0.saturating_sub(apart), from.1));
        let column = self.room_of(c, item, space);
        // A row divided in a room wider than this column cannot go on in it as its lines began: it begins again,
        // whole, in the width of the column, and what of it stood before stands twice rather than past the column.
        let (from, kept) = match kept {
            Some(kept) if kept > column.1 + 0.01 => (Cut { heights: 0, ..from }, None),
            _ => (from, kept),
        };
        let mut top = c.y;
        let mut room = column;
        let least = self.grid_in(item, c.shot).map_or(0.0, |grid| grid.least()).min(column.1 * 0.9);
        // What is left of a row keeps the width that it was divided in, and is to have room for that.
        let needs = kept.map_or(least + sides, |kept| kept.min(column.1));
        let mut high = space.height - top;
        // How far down it may go: within a shape to where the part of that ends which it stands in.
        let mut ends = space.height;
        let within = in_a_shape(&laid.away);
        if within {
            match largest(&laid.away, column, (top, space.height), needs) {
                Some(there) => (room, top, ends) = ((there.x, there.width), there.y, there.foot()),
                None => ends = top,
            }
        }
        // A narrower one is higher, and may meet more that is in the way.
        for _ in 0..if within { 0 } else { 40 } {
            let there = free(&laid.away, column, top, (top + high).min(space.height).max(top + 1.0));
            if there.1 + 0.01 >= needs {
                room = there;
                break;
            }
            match next_foot(&laid.away, top).filter(|foot| *foot < space.height) {
                Some(foot) => top = foot,
                None => break,
            }
            high = space.height - top;
        }
        let most =
            space.tables.map_or(f64::INFINITY, |most| if c.pair.is_some() { half(most, space.gap) } else { most });
        let room = (room.0, kept.unwrap_or(room.1.min(most)));
        // What is left of a row keeps its images as they were too.
        let most = if kept.is_some() { held } else { highest(space) };
        let Some((grid, set, [over, under, pad_top, pad_foot])) = self.divided_in(item, c.shot, (room.1, most)) else {
            unreachable!("only a table is divided");
        };
        let over = pad_top + if from == Cut::default() { over } else { 0.0 };
        let left = ends - top - pad_foot;
        let mut all = self.strips(grid, &set, from, (over, under, left));
        all.iter_mut().for_each(|strip| strip.high += pad_foot);
        // What has no room there has none further down either.
        let past = |strip: &&mut Strip| within && strip.high > ends - top + 0.01;
        all.iter_mut().filter(past).for_each(|strip| strip.high += space.height - ends + 1.0);
        let end = set.end();
        let to = all.last().map_or(end, |strip| strip.to);
        let wall = Wall { width: room.1, most, part: Some((from, to)), only: c.shot, ..Wall::default() };
        let width = self.hung(item, &wall).width;
        let free = (room.1 - sides - width).max(0.0);
        let by = match look.align {
            Align::Middle => free / 2.0,
            Align::End => free,
            Align::Start | Align::Justified => 0.0,
        };
        Strips { from, all, top, x: room.0 + look.indent_start + by, width, column: room, most, end, apart }
    }

    /// One strip of a table that is divided.
    fn strip(&self, c: &Cursor, item: usize, strips: &Strips, nth: usize) -> Row {
        let Strips { from, all, top, x, width, column, most, end, .. } = strips;
        let before = nth.checked_sub(1).map(|n| all[n]);
        let Strip { to, high, cost } = all[nth];
        let last = to == *end;
        let (at, carry) = strips.at(to);
        let then = if last { self.after_shot(c, item) } else { At { item, at, carry } };
        Row {
            nth,
            count: nth + if last { 1 } else { 2 },
            from_start: *from == Cut::default(),
            x: *x,
            width: *width,
            y: top + high,
            up: high - before.map_or(0.0, |strip| strip.high),
            bottom: top + high,
            then: (then, None),
            right: c.right,
            column: *column,
            most: *most,
            part: Some(Part { from: *from, after: before.map_or(*from, |strip| strip.to), to, cost }),
            shot: c.shot,
            ..Row::of(Of::Item(item))
        }
    }

    // ---- pictures

    /// The pictures a thing is, where they would stand from a height down.
    /// The first of a box are made less where they must, when no other box
    /// may have more room for them.
    fn pictures(&self, c: &Cursor, laid: &Laid, item: usize, y: f64, space: &Space) -> Row {
        let of = Of::Item(item);
        let look = self.look(of);
        let mut column = self.room_of(c, item, space);
        let within = (column.0 + look.indent_start, (column.1 - look.indent_start - look.indent_end).max(1.0));
        let from = |y: f64, wide: f64, most: f64| {
            let hung = self.hung(item, &Wall { width: wide, most, only: c.shot, ..Wall::default() });
            let (x, y) = place(&laid.away, within, y, (hung.width, hung.height), look.align);
            (x, y, hung.width, hung.height)
        };
        let mut most = highest(space);
        let has_room = |(_, top, _, height): (f64, f64, f64, f64)| top + height <= space.limit + 0.01;
        let table = self.grid_in(item, c.shot);
        if in_a_shape(&laid.away) && !has_room(from(y, column.1, most)) {
            // As wide as it can be somewhere in the shape from here down.
            let least = table.map_or(look.size * LEAST, |grid| grid.least() + look.indent_start + look.indent_end);
            let least = least.min(column.1 * PART_WITHIN);
            let fits = |y: f64, wide: f64| has_room(from(y, wide, most));
            let part = |n: usize| least + (column.1 - least) * n as f64 / WIDTHS as f64;
            let tried = if table.is_some() { WIDTHS } else { 1 };
            if let Some(n) = (0..tried).rev().find(|&n| fits(y, part(n))) {
                let (mut wide, mut more) = (part(n), if tried == 1 { column.1 } else { part(n + 1) });
                for _ in 0..NEARER {
                    let between = f64::midpoint(wide, more);
                    if fits(y, between) { wide = between } else { more = between }
                }
                let whole = wide / NARROWER;
                if y < 0.01 || whole >= column.1 || !fits(0.0, whole) {
                    column.1 = wide;
                }
            }
        }
        let at = |most: f64| from(y, column.1, most);
        let (mut x, mut top, mut width, mut height) = at(most);
        if laid.rows.is_empty() && !space.pass && top + height > space.height + 0.01 && table.is_none() {
            // Over what is in the way, or where it ended up.
            let over = laid.away.iter().map(|o| o.room.y - y).filter(|room| *room > LOW).fold(f64::INFINITY, f64::min);
            for room in [over.min(space.height - y), space.height - top] {
                most = room.max(LOW);
                (x, top, width, height) = at(most);
                if top + height <= space.height + 0.01 {
                    break;
                }
            }
        }
        Row {
            x,
            width,
            y: top + height,
            up: height,
            bottom: top + height,
            then: (self.after_row(c, item, None), None),
            right: c.right,
            column,
            most,
            shot: c.shot,
            ..Row::of(of)
        }
    }

    /// The same at a side, where the text that comes next goes beside it: as
    /// high up as the letters of its first line reach.
    fn at_side(&self, c: &Cursor, laid: &Laid, item: usize, next: Option<usize>, space: &Space) -> Row {
        let next = next.filter(|&n| matches!(self.block(Of::Item(n)).kind, Kind::Text(_)));
        let y = match next {
            Some(next) => {
                let of = Of::Item(next);
                let block = self.block(of);
                let y = c.y + c.last.map_or(0.0, |last| self.between(last, of)) + block.pad.top;
                self.base(block, None, y, c.top, space).y - letters::capital(&block.look)
            }
            None => c.y + c.last.map_or(0.0, |last| self.between(last, Of::Item(item))),
        };
        Row { beside: true, ..self.pictures(c, laid, item, y, space) }
    }

    /// The pictures and tables that wait, of those that stand where this does,
    /// first of all in a box. Says whether nothing more can stand in it, as
    /// where one of them goes on in the next.
    fn late(&self, from: &State, laid: &mut Laid, c: &mut Cursor, space: &Space, notes: &Notes) -> bool {
        // What waited is always the whole of what is hung there.
        c.shot = None;
        while laid.still.0 < laid.still.1 {
            let At { item, at, carry } = laid.off[laid.still.0];
            if space.across.is_some_and(|only| only != self.is_across(item)) {
                return false;
            }
            if self.is_sideways(item) {
                if !laid.is_free(space) {
                    return false;
                }
                let row = self.quarter((item, (at, carry)), from.at, (&laid.away, &mut laid.foot), space, notes);
                let rest = (!row.ends()).then_some(row.then.0);
                laid.still.0 += 1;
                self.take(laid, c, Row { late: true, then: (from.at, from.beside), rest, ..row });
                return true;
            }
            if at > 0 {
                if self.late_in_strips(from, laid, c, (item, (at, carry)), space, notes) {
                    return true;
                }
                continue;
            }
            let row = if self.goes_beside(item) {
                let next = (!self.is_done(&from.at)).then_some(from.at.item);
                self.at_side(c, laid, item, next, space)
            } else {
                let y = c.y + c.last.map_or(0.0, |last| self.between_in(last, Of::Item(item), space));
                self.pictures(c, laid, item, y, space)
            };
            let row = Row { late: true, then: (from.at, from.beside), ..row };
            let alone = laid.rows.is_empty() && from.owed.is_none() && !space.pass;
            let mark = laid.foot.mark();
            let has_room = self.has_room(laid, &row, space, notes);
            let alone = alone && !self.fits_further(&row, space);
            if !has_room && self.grid(item).is_some() && (alone || !self.fits_another(&row, space)) {
                laid.foot.back(mark);
                if self.late_in_strips(from, laid, c, (item, Default::default()), space, notes) {
                    return true;
                }
                continue;
            }
            if !has_room && !alone {
                laid.foot.back(mark);
                return false;
            }
            laid.still.0 += 1;
            self.take(laid, c, row);
            if !row.beside {
                c.last = Some(row.of);
            }
        }
        false
    }

    /// A table that waited and is higher than a box, as far down this one as
    /// it goes. Says whether it goes on in the next.
    fn late_in_strips(
        &self,
        from: &State,
        laid: &mut Laid,
        c: &mut Cursor,
        (item, at): (usize, (usize, Carry)),
        space: &Space,
        notes: &Notes,
    ) -> bool {
        c.y += c.last.map_or(0.0, |last| self.between_in(last, Of::Item(item), space));
        let strips = self.strips_in(c, laid, item, at, space);
        for nth in 0..strips.all.len() {
            let row = self.strip(c, item, &strips, nth);
            let rest = (!row.ends()).then_some(row.then.0);
            let row = Row { late: true, then: (from.at, from.beside), rest, ..row };
            let alone = laid.rows.is_empty() && from.owed.is_none() && !space.pass;
            if !self.has_room(laid, &row, space, notes) && !alone {
                return true;
            }
            // From here on it waits no more: what is left of it is with its rows.
            laid.still.0 += usize::from(nth == 0);
            self.take(laid, c, row);
            c.last = Some(row.of);
        }
        strips.all.last().is_some_and(|strip| strip.to != strips.end)
    }

    /// A thing that has no room here would have it in a whole column.
    fn fits_another(&self, row: &Row, space: &Space) -> bool {
        row.up <= space.height.max(space.whole) + 0.01 || self.fits_further(row, space)
    }

    /// A table that is to be kept together has no room in any column of this
    /// page, and would have it on one that comes after.
    fn fits_further(&self, row: &Row, space: &Space) -> bool {
        let here = space.height.max(space.whole) + 0.01;
        self.look(row.of).together && row.up > here && row.up <= space.further + 0.01
    }

    // ---- rows put in

    /// Which of the notes a thing calls are called in a row of it.
    pub(super) fn calls_of(&self, row: &Row) -> Vec<usize> {
        let item = row.of.item();
        let called = match (&row.line, row.part) {
            (Some(line), _) => self.called(item, line, row.from_start && row.nth == 0).collect(),
            (None, Some(part)) if !self.calls(item).is_empty() => {
                let Some((grid, set, _)) = self.divided_in(item, row.shot, (row.column.1, row.most)) else {
                    return Vec::new();
                };
                self.called_between(item, grid, &set, (part.after, part.to))
            }
            (None, Some(_)) => Vec::new(),
            (None, None) => (0..self.calls(item).len()).collect(),
        };
        // Of several set under each other, those of the one it is.
        let calls = self.calls(item);
        called.into_iter().filter(|&n| row.shot.is_none() || self.is_of_shot(calls[n].of, row.shot)).collect()
    }

    /// There is room for a row, and for its notes at the foot, which are added there.
    fn has_room(&self, laid: &mut Laid, row: &Row, space: &Space, notes: &Notes) -> bool {
        let row = Row { bottom: row.bottom.max(laid.beside), ..*row };
        let held = space.later || self.hold(&mut laid.foot, &row, &self.calls_of(&row), space, notes);
        held && row.bottom <= space.limit + 0.01
    }

    /// Puts a row in, and has the text go on under it, or beside it.
    fn take(&self, laid: &mut Laid, c: &mut Cursor, row: Row) {
        let row = Row { off: laid.still, ..row };
        if row.beside {
            laid.beside = laid.beside.max(row.bottom);
            let hung = self.hung(row.of.item(), &Wall { width: row.column.1, most: row.most, ..Wall::default() });
            if let Some(stands) = self.standing(row.of.item()) {
                let at = (row.x, row.y - row.up);
                let around = (stands.around, stands.away);
                laid.away.extend(self.outlines(&hung.things, at, around, ((0.0, 0.0), 0.0)));
            }
        } else if !row.holds {
            c.y = row.y + row.down;
            c.top = false;
        }
        let bottom = row.bottom.max(laid.beside);
        laid.rows.push(Row { bottom, ..row });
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
        let width = half(space.width, gap);
        let side = |n: usize, at: At| Cursor {
            x: if n == 0 { 0.0 } else { width + gap },
            width,
            pair: Some(pair),
            right: n == 1,
            item: (!self.is_done(&at)).then_some(at.item).filter(of_pair),
            from: (at.at, at.carry),
            y,
            top: c.top,
            ..Cursor::default()
        };
        let begin = [left, right].map(At::start);
        let sides = [0, 1].map(|n| side(n, from[n].unwrap_or(begin[n])));
        Some(Two { sides, after, rows: [None, None] })
    }

    /// Puts lines into a box until one has no room.
    fn laid(&self, from: &State, space: &Space, notes: &Notes, chosen: &Chosen) -> Laid {
        let mut laid = Laid {
            last: [(!self.is_done(&from.at)).then_some(from.at.item), None],
            away: space.away.to_vec(),
            off: from.put_off.clone(),
            still: (0, from.put_off.len()),
            ..Laid::default()
        };
        if !space.later {
            laid.foot = self.left_over(from, space, notes);
        }
        let mut text = Cursor {
            width: space.width,
            item: (!self.is_done(&from.at)).then_some(from.at.item),
            from: (from.at.at, from.at.carry),
            top: !space.under,
            ..Cursor::default()
        };
        // What goes on after a break where its style says words over it begins under them.
        if let Some((_, under)) = self.over_at(&from.at, space) {
            (text.y, text.top) = (under, false);
        }
        if self.late(from, &mut laid, &mut text, space, notes) {
            return laid;
        }
        // Two texts that a box before this had no room for the whole of.
        let mut two = from.beside.and_then(|right| {
            let at = if self.is_done(&right) { from.at.item } else { right.item };
            let (pair, _) = self.read.items.get(at).and_then(|_| self.two(at))?;
            self.beside_each_other(pair, [Some(from.at), Some(right)], &text, space)
        });
        // What is to begin a page leaves this to what is left from before it.
        let wait = from.begins != Begins::Text && (from.owed.is_some() || two.is_some() || !from.put_off.is_empty());
        if wait && two.is_none() {
            if !laid.rows.is_empty() {
                laid.ended = (laid.still.0 == laid.still.1).then_some((from.at, from.begins));
            }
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
                        Next::Alone(item) => {
                            if laid.is_free(space) && laid.still.0 == laid.still.1 {
                                let next = self.further(&text, item).map_or(self.end(), At::start);
                                let there = (&laid.away[..], &mut laid.foot);
                                let row = self.quarter((item, text.from), next, there, space, notes);
                                self.take(&mut laid, &mut text, row);
                                return laid;
                            }
                            // It waits for the next page, where it may; else the text ends before it.
                            if text.from.0 > 0 || !self.standing(item).is_some_and(|s| s.put_off) {
                                return laid;
                            }
                            laid.off.push(At::start(item));
                            laid.still.1 += 1;
                            text.item = self.further(&text, item);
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
                        Next::Line(mut row, on_grid) => {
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
                            Next::Line(row, on_grid)
                        }
                        _ => {
                            both.sides[side].ended = true;
                            continue;
                        }
                    }
                }
            };
            let Next::Line(mut row, on_grid) = next else { continue };
            let item = row.of.item();
            // The names of elements are not counted among the lines, nor the other of two texts.
            let of = &self.read.items[item];
            if row.line.is_some() && !row.again && !of.opens && of.lane != Lane::Right {
                row.number = space.lines.map(|before| before + laid.count + 1);
            }
            let alone = laid.rows.is_empty() && from.owed.is_none() && !space.pass;
            // A picture may wait for the next box; and it does where another does that was before it.
            let begins = row.part.is_none_or(|part| part.from == Cut::default() && row.nth == 0);
            // Of several set under each other none waits, so that they come in their order.
            let may_wait =
                two.is_none() && begins && self.standing(item).is_some_and(|s| s.put_off) && row.shot.is_none();
            let waits = may_wait && laid.still.0 < laid.still.1;
            let mark = laid.foot.mark();
            let has_room = !waits && self.has_room(&mut laid, &row, space, notes);
            // A table that no box has room for goes down in strips from where it stands; so does one
            // that comes first in a box, and one that may not wait.
            let whole = row.part.is_none() && self.grid_in(item, row.shot).is_some();
            let alone = alone && !(whole && self.fits_further(&row, space));
            let kept = self.look(Of::Item(item)).together;
            // One that is made smaller to fit goes whole to the next box, where it has room as it is made there.
            let fits = self.look(Of::Item(item)).fits && row.shot.is_none();
            let divides = !(may_wait || kept || fits) || !self.fits_another(&row, space);
            if !has_room && !waits && whole && (alone || divides) {
                laid.foot.back(mark);
                let c = match &mut two {
                    Some(both) => &mut both.sides[usize::from(row.right)],
                    None => &mut text,
                };
                (c.y, c.last) = c.before;
                let from = (row.shot.map_or(0, |shot| shot * APART), Carry::default());
                (c.open, c.from, c.item, c.divided) = (None, from, Some(item), Some(item));
                continue;
            }
            if waits || (!has_room && !alone) {
                if !may_wait || (row.part.is_some() && !waits) {
                    return laid;
                }
                laid.foot.back(mark);
                laid.off.push(At::start(item));
                laid.still.1 += 1;
                (text.y, text.last) = text.before;
                (text.open, text.from, text.item) = (None, Default::default(), self.further(&text, item));
                continue;
            }
            let n = laid.rows.len();
            let c = match &mut two {
                Some(both) => {
                    let side = usize::from(row.right);
                    both.rows[side] = Some(n);
                    &mut both.sides[side]
                }
                _ => &mut text,
            };
            if let Some(over) = on_grid {
                self.shared(&mut laid, c, row.of, over);
                c.loose = Some(Vec::new());
            } else if let Some(loose) = c.loose.as_mut().filter(|_| !row.beside) {
                loose.push(n);
            }
            laid.count += usize::from(row.number.is_some() && !row.again);
            self.take(&mut laid, c, *row);
            c.row = (!row.beside).then_some(n);
            if row.beside {
                // The text goes on as if it were not there.
                (c.open, c.from, c.item) = (None, Default::default(), self.further(c, item));
            } else if let Some(open) = &mut c.open {
                open.nth += 1;
            }
        }
    }

    /// Gives what stands loose between lines of the grid the room that is
    /// over, about it: a heading all of it over it, and so the lines that one
    /// has over a line of it that is on the grid. What has something beside it
    /// stays where it was made to fit.
    fn shared(&self, laid: &mut Laid, c: &Cursor, of: Of, over: f64) {
        let Some(loose) = c.loose.as_ref().filter(|l| over > 0.01 && !l.is_empty()) else { return };
        let (first, last) = (&laid.rows[loose[0]], &laid.rows[loose[loose.len() - 1]]);
        let (top, foot) = (first.y - first.up, last.bottom + over);
        if laid.away.iter().any(|o| o.takes(top, foot).any(|(l, r)| l < c.x + c.width && r > c.x)) {
            return;
        }
        let by = if self.look(first.of).with_next { over } else { over / 2.0 };
        for &n in loose {
            let row = &mut laid.rows[n];
            let by = if row.of == of { over } else { by };
            (row.y, row.bottom) = (row.y + by, row.bottom + by);
        }
    }

    // ---- where it ends

    /// What it costs that a box ends after a row; nought where no rule is broken.
    fn ends_badly(&self, laid: &Laid, n: usize, space: &Space) -> f64 {
        let row = &laid.rows[n];
        // The words that are to stand under it need their room.
        let words = self.broken_under(row).is_some_and(|under| !self.words_fit(under, row, space));
        // Two texts beside each other end both of them.
        self.badly(row)
            + row.other.map_or(0.0, |other| self.badly(&laid.rows[other]))
            + if words { PARTED } else { 0.0 }
    }

    fn badly(&self, row: &Row) -> f64 {
        if let Some(part) = row.part.filter(|_| !row.ends()) {
            return part.cost;
        }
        if row.late {
            return 0.0;
        }
        let look = self.look(row.of);
        if row.ends() {
            let (next, begins) = self.settled(self.rows.after(row.of.item()), Begins::Text);
            let goes_on = begins == Begins::Text && !self.is_done(&next);
            // What comes next stands with this, as a transition stands with the end of its scene.
            let with_before = || next.at == 0 && self.look(Of::Item(next.item)).with_before;
            return match () {
                () if !goes_on => 0.0,
                () if look.with_next || row.run.is_some() || with_before() => PARTED,
                () if row.beside => NOTHING_BESIDE,
                () => 0.0,
            };
        }
        if look.together || (look.parted_at == Parted::Sentence && !self.has_a_sentence_end(row)) {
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
        let broken = last.map_or(0.0, |n| self.ends_badly(laid, n, space));
        let empty = || (space.foot - last.map_or(0.0, |n| laid.rows[n].y)) / space.line;
        broken + self.foot_cost(laid, count, space, notes).unwrap_or_else(empty)
    }

    /// How many of the rows stay in the box, and what that costs.
    fn stay(&self, laid: &Laid, space: &Space, notes: &Notes) -> (usize, f64) {
        let all = laid.rows.len();
        // What stands by itself stays, whatever becomes of its notes.
        let by_itself = laid.rows.last().is_some_and(|row| row.quarter.is_some());
        if by_itself || (laid.ended.is_some() && self.holds_all(laid, space, notes)) {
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
            let sound = count.checked_sub(1).is_some_and(|n| self.ends_badly(laid, n, space) == 0.0);
            if laid.foot.notes.is_empty() && sound {
                break;
            }
        }
        best
    }

    /// Fills a box from the state it begins in.
    pub fn fill(&self, from: &State, space: &Space, notes: &Notes) -> Filled {
        let laid = self.laid(from, space, notes, &Chosen::default());
        let mut last = laid.last;
        let (laid, count) = self.undivided(from, laid, space, notes, &mut last);
        let (laid, count) = self.at_a_sentence(from, laid, count, space, notes, &mut last);
        let rows = &laid.rows[..count];
        let (at, begins, beside) = match (rows.last(), laid.ended) {
            (_, Some((at, begins))) if count == laid.rows.len() => (at, begins, None),
            (None, _) => (from.at, from.begins, from.beside),
            (Some(row), _) if row.late => (from.at, from.begins, from.beside),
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
        // The words at a break: over what goes on from the box before, and under what goes on in the next.
        let over = self.over_at(&from.at, space).filter(|_| !rows.is_empty());
        let under = rows.last().filter(|_| !self.is_done(&at)).and_then(|row| Some((row, self.broken_under(row)?)));
        let under = under.map(|(row, under)| self.words_under(under, row, space));
        let words = over.iter().chain(&under).map(|(_, bottom)| *bottom).fold(0.0, f64::max);
        things.extend(over.into_iter().chain(under).map(|(put, _)| put));
        let (foot, rule, owed) = if space.later {
            let before = from.owed.iter().flat_map(|o| &o.notes).copied();
            let here = rows.iter().flat_map(|row| {
                let (item, line) = (row.of.item(), row.number);
                self.calls_of(row).into_iter().map(move |nth| Called { item, nth, line })
            });
            let all: Vec<_> = before.chain(here).collect();
            let (at, carry) = from.owed.as_ref().map_or((0, Carry::default()), |o| (o.at, o.carry));
            (Vec::new(), None, (!all.is_empty()).then_some(Owed { notes: all, at, carry }))
        } else {
            self.at_foot(&laid, count, space, notes)
        };
        // The text goes as far down as the lowest of it: the last row, the last of the other of two, or a picture.
        // Of lines that stand closer than their letters are high the last goes as deep as those.
        let reaches = |r: &Row| {
            let block = self.block(r.of);
            r.y + if block.look.closer { block.reach.1 } else { r.down.min(block.reach.1) }
        };
        let text = rows.iter().map(reaches).fold(words, f64::max);
        let (height, needs) = match foot.first() {
            None => (text, text),
            Some(first) => {
                let foot = space.foot + space.deep;
                let top = rule.as_ref().map_or(first.y - first.up, |rule| rule.y);
                (foot, text + notes.before + foot - top)
            }
        };
        let end = rows.iter().map(|r| r.y + r.down).fold(words, f64::max);
        things.extend(rule);
        self.put_all(&foot, space, &mut things);
        let seen = last.into_iter().flatten().map(|n| self.set_after(n)).max();
        // Where the next box begins was looked at to come to this: what stands with the one before it, and the words
        // over what goes on after a break, are of that thing.
        let seen = seen.map(|seen| if self.is_done(&at) { seen } else { seen.max(at.item) });
        let put_off = laid.put_off(count, from);
        let next = State { at, begins, owed, beside, put_off, ..State::default() };
        let last = rows.last().map(|r| r.of.item());
        let lines = rows.iter().filter(|r| r.number.is_some() && !r.again).count();
        let turned = last.filter(|_| rows.last().is_some_and(|r| r.quarter.is_some()));
        let (seen, places) = (seen.unwrap_or(self.end().item), self.places(rows));
        Filled { things, next, height, end, needs, seen, last, lines, turned, places }
    }

    /// How many places there are among some rows where the room may grow ([`Space::grows`]).
    fn places(&self, rows: &[Row]) -> usize {
        let own = |row: &&Row| !row.beside && !row.on && !row.right && row.other.is_none();
        let own: Vec<Of> = rows.iter().filter(own).map(|row| row.of).collect();
        own.windows(2).filter(|two| self.grows_between(two[0], two[1])).count()
    }

    /// Where a box is to end within a line of a paragraph that is parted only where a sentence ends, it is laid
    /// again with the lines of that paragraph stopping at the last end of a sentence in that line, and ends there.
    fn at_a_sentence(
        &self,
        from: &State,
        laid: Laid,
        count: usize,
        space: &Space,
        notes: &Notes,
        seen: &mut [Option<usize>; 2],
    ) -> (Laid, usize) {
        let Some(last) = count.checked_sub(1).map(|n| laid.rows[n]) else { return (laid, count) };
        let (Of::Item(item), Some(line)) = (last.of, last.line) else { return (laid, count) };
        let parted = self.look(last.of).parted_at == Parted::Sentence;
        let ends_here = count == laid.rows.len() && laid.ended.is_some();
        if !parted || ends_here || line.end_of_paragraph || last.part.is_some() || last.late || last.right {
            return (laid, count);
        }
        let ends = self.text(last.of).map(|text| text.sentence_ends(line.start, line.end)).unwrap_or_default();
        let Some(stop) = ends.last().copied().filter(|&stop| stop != line.next) else { return (laid, count) };
        let again = self.laid(from, space, notes, &Chosen { stop: Some((item, stop)), ..Chosen::default() });
        for (seen, last) in seen.iter_mut().zip(again.last) {
            *seen = (*seen).max(last);
        }
        match again.ended {
            Some((at, _)) if (at.item, at.at) == (item, stop) => {
                let all = again.rows.len();
                (again, all)
            }
            // The lines came to be otherwise: the box ends where it would.
            _ => (laid, count),
        }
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
        let item = last.of.item();
        let Some(set) = laid.set.iter().rev().find(|set| set.item == item).filter(|_| divided(&last)).cloned() else {
            return (laid, count);
        };
        // How open the worst of the lines is.
        let worst = |lines: &[Line]| {
            lines.iter().map(|l| if l.too_full() { f64::INFINITY } else { l.ratio }).fold(0.0, f64::max)
        };
        let before = worst(&set.lines);
        let mut whole = vec![last.line.map_or(0, |l| l.end)];
        for _ in 0..3 {
            let bounds = Bounds { whole: &whole, stop: None };
            let lines = self.round(last.of, set.from, &set.way, &laid.away[..set.away], space, bounds).lines;
            if worst(&lines) > before.max(1.0) + 0.1 {
                break;
            }
            let chosen = Chosen { whole: HashMap::from([(item, whole.clone())]), stop: None };
            let again = self.laid(from, space, notes, &chosen);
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
}

// ---- words at a break between boxes

/// How far the letters of a line of a look reach over where they stand and under it, and how much of the room
/// from one line to the next is over where they stand.
fn band(look: &Look) -> ((f64, f64), f64) {
    let reach = letters::reach(look);
    (reach, reach.0 + (look.line_spacing - reach.0 - reach.1) / 2.0)
}

impl Flow {
    /// The words that a paragraph has at a break between boxes, as its style says.
    pub(super) fn broken(&self, item: usize) -> Option<&Broken> {
        match &self.read.items.get(item)?.what {
            What::Text(text) => text.broken.as_deref(),
            _ => None,
        }
    }

    /// The words that stand under a box that ends after a row: where its style says words at a break, and the box
    /// ends within its paragraph, or between that and the next where that goes on from it.
    pub(super) fn broken_under(&self, row: &Row) -> Option<&Broken> {
        let (Of::Item(item), Some(line)) = (row.of, row.line.as_ref()) else { return None };
        if row.part.is_some() || row.late || row.right || self.read.items[item].pair.is_some() {
            return None;
        }
        let broken = self.broken(item).filter(|broken| !broken.under.is_empty())?;
        (!line.end_of_paragraph || broken.on).then_some(broken)
    }

    /// The words over what a box begins with, where that goes on after a break within a paragraph whose style
    /// says them, or from the one before it that says the same.
    pub(super) fn broken_over(&self, at: &At) -> Option<&Broken> {
        if self.is_done(at) || self.read.items.get(at.item)?.pair.is_some() {
            return None;
        }
        let broken = self.broken(at.item).filter(|broken| !broken.over.is_empty())?;
        (at.at > 0 || broken.after).then_some(broken)
    }

    /// Where some words at a break stand in what a text has of the width of a box, how wide their room is, and on
    /// how many lines they stand there.
    fn words_in(&self, broken: &Broken, item: usize, words: &str, (x, width): (f64, f64)) -> (f64, f64, usize) {
        let look = &broken.look;
        let room = (width - look.indent_start - look.indent_end).max(1.0);
        let lines = self.aside_in(words, Aside::Broken(item), room, look.align).1.len().max(1);
        (x + look.indent_start, room, lines)
    }

    /// How far down such words stand that would stand at a height, and the room they have there: all that the text has,
    /// and in a shape what is free where they have room on a line, from there down.
    fn words_beside(
        &self,
        (look, item, words): (&Look, usize, &str),
        top: f64,
        column: (f64, f64),
        space: &Space,
    ) -> (f64, (f64, f64)) {
        if !in_a_shape(&space.away) {
            return (top, column);
        }
        let wide = self.aside(words, Aside::Broken(item)).width + look.indent_start + look.indent_end + 0.1;
        first_as_wide(&space.away, column, (top, space.limit), look.line_spacing, wide)
    }

    /// The words over what goes on after a break, at the top of a box, and how far down they take its room, as a
    /// line takes it.
    fn words_over(&self, broken: &Broken, item: usize, space: &Space) -> (Put, f64) {
        let look = &broken.look;
        let (top, room) = self.words_beside((look, item, &broken.over), 0.0, (0.0, space.width), space);
        let (x, width, lines) = self.words_in(broken, item, &broken.over, room);
        let (reach, up) = band(look);
        // Their letters reach the top of the box, where nothing stands over it.
        let y = top + if space.under { up } else { reach.0 };
        let last = y + (lines - 1) as f64 * look.line_spacing;
        let words = broken.over.clone();
        let what = Stands::Aside { words, what: Aside::Broken(item), width: Some(width), align: look.align };
        (Put { of: Of::Item(item), x, y, what }, last + look.line_spacing - up)
    }

    /// The words over what a box begins with, where they are said, and how far down they take its room: none where
    /// they would take half of it, so that what goes on has room after them.
    fn over_at(&self, at: &At, space: &Space) -> Option<(Put, f64)> {
        let over = self.broken_over(at)?;
        Some(self.words_over(over, at.item, space)).filter(|(_, under)| *under < space.limit / 2.0)
    }

    /// The words under the last row of a box, on the line after it, and how far down their letters reach.
    pub(super) fn words_under(&self, broken: &Broken, row: &Row, space: &Space) -> (Put, f64) {
        let look = &broken.look;
        let item = row.of.item();
        let (top, room) = self.words_beside((look, item, &broken.under), row.y + row.down, row.column, space);
        let (x, width, lines) = self.words_in(broken, item, &broken.under, room);
        let (reach, up) = band(look);
        let y = top + up;
        let words = broken.under.clone();
        let what = Stands::Aside { words, what: Aside::Broken(item), width: Some(width), align: look.align };
        (Put { of: row.of, x, y, what }, y + (lines - 1) as f64 * look.line_spacing + reach.1)
    }

    /// There is room in a box for the words under a row.
    fn words_fit(&self, broken: &Broken, row: &Row, space: &Space) -> bool {
        self.words_under(broken, row, space).1 <= space.limit + 0.01
    }

    /// A sentence ends in the line of a row, where the box may end.
    fn has_a_sentence_end(&self, row: &Row) -> bool {
        let (Some(line), Some(text)) = (row.line.as_ref(), self.text(row.of)) else { return true };
        !text.sentence_ends(line.start, line.end).is_empty()
    }
}
