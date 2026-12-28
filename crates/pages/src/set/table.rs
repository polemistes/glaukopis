//! Tables: how wide their columns are, how high their rows, and where they
//! may be divided.
//!
//! A table stands as a picture does, whole and with what is said of it, and
//! waits for the next box where it has no room. One that is higher than a box
//! goes down it strip by strip, as a paragraph does line by line: a strip is a
//! row, or so much of a high row as ends where a line of one of its cells
//! does. Rows that a cell goes over together are one. What is said over it and
//! the rows at its head are in the first strip, and the head stands again
//! over what goes on in another box.
//!
//! How it is ruled, and what is said of its columns, its rows and its cells, is read in `cells.rs`.
//!
//! A place in a table is a [`Cut`]: so many rows stand before it, and of the
//! next so many of the heights at which some line ends. Those are counted in
//! the table as it would stand whole in the width that it had there; so what
//! is left of a row keeps that width in the next box. In one that is narrower it
//! cannot: there what is left of the text of its cells is set anew, in the width
//! of that box, and the heights are counted from there on ([`Begun`]).

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::ops::Range;
use std::sync::{Arc, Mutex};

use super::blocks::{Inner, Kind, With};
use super::figure::Hung;
use super::flow::{CellAt, Flow, Of, Put, Stands};
use super::lines::{Bounds, Carry, Line, Measured, Room};
use crate::read::cells::{self, NARROW, Own, Ruled, Spread, point_in};
use crate::read::reading;
use crate::read::settings::{Align, Look};
use crate::read::sheet::Rect;

/// No image in a cell is made lower than this for the page to have room for its row.
const LEAST_IMAGE: f64 = 24.0;
/// Two lines that end so near each other end at one height.
const SAME: f64 = 0.6;
/// So many lines high a head is at most that stands again.
const HEAD_AGAIN: f64 = 10.0;
/// So many empty lines it is worth that a row is not divided, and that no
/// line of one stands alone, nor one row of a table.
const ROW_DIVIDED: f64 = 8.0;
const LINE_ALONE: f64 = 6.0;
const ROW_ALONE: f64 = 2.5;

/// A place in a table that something stands before.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Cut {
    /// So many rows stand whole before it; those that a cell goes over together are not parted.
    pub row: usize,
    /// And of the next, or of those that are together with it, so many of the heights at which some line ends.
    pub heights: usize,
    /// Where the row went on in a narrower box, what was left of it there, by its number ([`Grid::left_of`]): the heights
    /// are then of that. Nought where they are of the whole row.
    pub begun: u32,
}

/// What is left of a row that was divided, as it goes on in a narrower box than it was divided in.
#[derive(Debug, PartialEq, Eq, Hash)]
struct Begun {
    /// The row, or the first of those that are together with it.
    row: usize,
    /// Of each cell that begins in them, by its number: the first of what is in all cells that is left of what is in it,
    /// and from where in that.
    cells: Vec<(usize, usize, usize)>,
}

/// A number in a cell that is lined up with others.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Number {
    /// How wide it is up to its sign, and from that on.
    pub before: f64,
    pub after: f64,
    /// How wide the room is that it is set in, and how far in that it begins.
    room: f64,
    start: f64,
}

impl Number {
    /// The text of a cell, where it is one and stands on one line.
    pub fn of(text: &Measured, sign: char) -> Option<Number> {
        let words = &text.ready.text;
        let point = point_in(words, sign).filter(|_| !words.contains('\n'))?;
        // No wider than it is, so that no space in it is made another.
        let room = text.wants().1;
        let (end, next) = (words.len(), words.len());
        let room_ = Room { x: 0.0, width: room };
        let line = Line { end, next, last: true, end_of_paragraph: true, room: room_, ..Line::default() };
        let set = text.set(&line);
        let at = set.places.iter().filter(|of| of.start >= point).map(|of| of.x).fold(f64::INFINITY, f64::min);
        let before = (at - set.start).clamp(0.0, set.width);
        Some(Number { before, after: set.width - before, room, start: set.start })
    }

    /// Its line with its sign so far in the room that the line had, or as near to that as there is room for.
    pub fn line(&self, line: Line, at: f64) -> Line {
        let most = (line.room.width - self.before - self.after).max(0.0);
        let x = line.room.x + (at - self.before).clamp(0.0, most) - self.start;
        Line { room: Room { x, width: self.room }, ratio: 0.0, ..line }
    }
}

/// How wide the numbers of a column are, before their signs and from those on.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Numbers {
    pub before: f64,
    pub after: f64,
}

impl Numbers {
    pub fn with(self, other: Number) -> Numbers {
        Numbers { before: self.before.max(other.before), after: self.after.max(other.after) }
    }

    pub fn width(&self) -> f64 {
        self.before + self.after
    }

    /// How far in a room their signs stand, where the numbers are all together as a text is to stand there.
    pub fn at(&self, room: f64, align: Align) -> f64 {
        self.before + (room - self.width()).max(0.0) * align.part()
    }
}

/// A cell, as it was read.
#[derive(Debug, Clone)]
pub struct Cell {
    /// Its row, and its number there.
    pub at: (u32, u32),
    /// The rows and the columns it goes over.
    pub rows: Range<usize>,
    pub columns: Range<usize>,
    /// What is in it, among what is in all cells of the thing the table is or stands in.
    pub inner: Range<usize>,
    /// What is said of it alone, or of its row or its column.
    pub own: Option<Arc<Own>>,
}

/// A table with its letters measured.
#[derive(Debug)]
pub struct Grid {
    pub ruled: Arc<Ruled>,
    pub cells: Vec<Cell>,
    pub rows: usize,
    pub columns: usize,
    /// So many of the rows are its head.
    pub heads: usize,
    /// How high a cell is in which nothing is written.
    empty: f64,
    /// How narrow each column can be, and how wide it would be with nothing broken in it, with the room at its sides.
    wants: Vec<(f64, f64)>,
    /// Which columns each cell goes over that has an image in it of which no width is said.
    images: Vec<Range<usize>>,
    /// Whether some cell at its start, or at its end, has a ground or a line there of its own.
    closed: (bool, bool),
    /// The numbers that are lined up, by which of what is in all cells each is, and how wide those of each column are.
    numbers: HashMap<usize, Number>,
    lined: Vec<Numbers>,
    /// How it was set, by how wide the room was and how wide the writer said that it is.
    known: Mutex<Vec<(Width, Arc<Set>)>>,
    /// What was left of its rows as they went on in narrower boxes, each by a number that is made of what it is: so a
    /// state that has the number says all of it.
    left: Mutex<Vec<(u32, Arc<Begun>)>>,
}

/// How wide a table is to be: in a room so wide; and so wide, where that is said, with how much more. And the most that
/// an image in it may be high, with its row and what goes along with that.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Width {
    pub room: f64,
    pub said: Option<f64>,
    pub more: f64,
    pub most: f64,
    /// What is left of one of its rows stands in the stead of that ([`Cut::begun`]).
    pub begun: u32,
}

/// A line in a cell, a formula or an image: where it stands from the top of what is in the cell.
#[derive(Debug, Clone)]
struct At {
    /// Which of what is in all cells it is of; an image with all that goes along with it.
    inner: Range<usize>,
    what: Stood,
    top: f64,
    base: f64,
    foot: f64,
}

#[derive(Debug, Clone)]
enum Stood {
    /// Whether it is the first of its paragraph.
    Line(Line, bool),
    Formula,
    /// An image with the paragraphs that go along with it, which nothing parts from it.
    Image(Arc<Hung>),
}

impl At {
    /// It has a letter of one of what is in all cells, or is a thing without letters.
    fn has(&self, nth: usize, at: usize) -> bool {
        let is_there = |line: &Line| at < line.next || line.end_of_paragraph;
        self.inner.contains(&nth) && if let Stood::Line(line, _) = &self.what { is_there(line) } else { true }
    }

    /// How far into its paragraph it begins; nought of what has no letters.
    fn begins_at(&self) -> usize {
        if let Stood::Line(line, false) = &self.what { line.start } else { 0 }
    }
}

/// A table in a width.
#[derive(Debug)]
pub struct Set {
    pub width: f64,
    /// Where each column begins, and the last ends.
    at: Vec<f64>,
    /// What is in each cell.
    lines: Vec<Vec<At>>,
    /// How high each row is, with nothing of it divided.
    high: Vec<f64>,
    /// How high each row at its head is where that stands again: without the rows under it, also where a heading goes on
    /// under them, which then has room for all that is in it at the head.
    head: Vec<f64>,
    /// How far down in each row what ends in it goes.
    content: Vec<f64>,
    /// The rows that stand together, and the heights under their top at which some line of them ends.
    groups: Vec<(Range<usize>, Vec<f64>)>,
    /// Which of those has only what is left of it.
    begun: Option<usize>,
}

/// Some rows of a table, one under another, as they stand in a part of it.
#[derive(Debug, Default)]
struct Stack {
    /// The number of each, how far down it is, and how high.
    rows: Vec<(usize, f64, f64)>,
    high: f64,
    /// Of a group that is divided, between which heights its lines end that stand here.
    between: Option<(f64, f64)>,
    /// It is the head, which stands here again.
    again: bool,
}

/// A table that goes down a box, as far as one strip of it: from where in it
/// the part begins that stands in the box, what stands before the strip, and
/// where it ends; and what it costs that the box ends there.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Part {
    pub from: Cut,
    pub after: Cut,
    pub to: Cut,
    pub cost: f64,
}

/// Where a part of a table may end, how high it is then, and what it costs that it does.
#[derive(Debug, Clone, Copy)]
pub struct Strip {
    pub to: Cut,
    pub high: f64,
    pub cost: f64,
}

impl Cut {
    /// As a place in the row says it: how far in, where nought is the
    /// beginning, and what is carried; and how wide the room was, where it is
    /// within a row.
    pub fn read((at, carry): (usize, Carry)) -> (Cut, Option<f64>) {
        let Some(row) = at.checked_sub(1) else { return (Cut::default(), None) };
        let cut = Cut { row, heights: carry.heights as usize, begun: carry.begun };
        (cut, (carry.heights > 0).then_some(carry.width))
    }

    /// The same with how high an image might be there.
    pub fn written(self, width: f64, most: f64) -> (usize, Carry) {
        if self == Cut::default() {
            return Default::default();
        }
        let (width, most, begun) = if self.heights > 0 { (width, most, self.begun) } else { (0.0, 0.0, 0) };
        (self.row + 1, Carry { heights: self.heights as u32, width, most, begun, ..Carry::default() })
    }
}

impl Grid {
    /// The head stands again over what goes on in another box, where that is
    /// said and it is no higher than some lines: in narrow columns it might
    /// else leave no room for what it is the head of.
    fn says_head_again(&self, set: &Set) -> bool {
        self.ruled.head_again && set.head.iter().sum::<f64>() <= HEAD_AGAIN * self.empty.max(1.0)
    }

    /// Takes the cells of a table, of which what is in them is measured already.
    pub fn of(table: &reading::Table, inner: &[Inner], from: usize) -> Grid {
        let mut cells = Vec::new();
        let mut at = from;
        let places = cells::spread(&table.spans());
        let columns = places.iter().flatten().map(|of| of.columns.end).max().unwrap_or(0);
        for (r, (row, places)) in table.rows.iter().zip(places).enumerate() {
            for (c, (cell, Spread { rows, columns })) in row.iter().zip(places).enumerate() {
                let count = super::blocks::in_cell(cell).count();
                let (inner, own) = (at..at + count, cell.own.clone());
                cells.push(Cell { at: (r as u32, c as u32), rows, columns, inner, own });
                at += count;
            }
        }
        let rows = table.rows.len();
        let heads = table.rows.iter().take_while(|row| !row.is_empty() && row.iter().all(|c| c.head)).count();
        // A table of nothing but headings has none.
        let heads = if heads == rows { 0 } else { heads };
        let (numbers, lined) = (HashMap::new(), vec![Numbers::default(); columns]);
        let (ruled, known, left, wants) = (table.ruled.clone(), Mutex::default(), Mutex::default(), Vec::new());
        let has_image = |cell: &&Cell| inner[cell.inner.clone()].iter().any(Inner::fills_its_cell);
        let images = cells.iter().filter(has_image).map(|cell| cell.columns.clone()).collect();
        let own = |cell: &Cell, side: &str| cell.own.as_ref().is_some_and(|own| own.is_closed(side));
        let closed = (
            cells.iter().any(|cell| cell.columns.start == 0 && own(cell, "start")),
            cells.iter().any(|cell| cell.columns.end == columns && own(cell, "end")),
        );
        let empty = table.empty;
        let mut out =
            Grid { ruled, cells, rows, columns, heads, empty, wants, images, closed, numbers, lined, known, left };
        out.line_up(inner);
        out.want(inner);
        out
    }

    /// Finds the numbers that are lined up with those over and under them, each in one column. The head is none of them.
    fn line_up(&mut self, inner: &[Inner]) {
        for cell in self.cells.iter().filter(|cell| cell.columns.len() == 1 && cell.rows.start >= self.heads) {
            let Some(sign) = cell.own.as_ref().and_then(|own| own.point()) else { continue };
            for n in cell.inner.clone() {
                let Kind::Text(text) = &inner[n].block.kind else { continue };
                if inner[n].with == With::Kept {
                    continue;
                }
                let Some(number) = Number::of(&text.text, sign).filter(|_| text.sign.is_none()) else { continue };
                let column = &mut self.lined[cell.columns.start];
                *column = column.with(number);
                self.numbers.insert(n, number);
            }
        }
    }

    /// Works out how narrow each column can be, and how wide it would be.
    fn want(&mut self, inner: &[Inner]) {
        let usual = |n: usize| NARROW + self.sides(n).0 + self.sides(n).1;
        let mut wants: Vec<(f64, f64)> = (0..self.columns).map(|n| (usual(n), usual(n))).collect();
        let mut of_cell: Vec<(&Cell, (f64, f64))> = self
            .cells
            .iter()
            .map(|cell| {
                let wants = |n: usize| {
                    let (least, most) = inner[n].wants();
                    let lined = self.numbers.contains_key(&n).then(|| self.lined[cell.columns.start].width() + 0.1);
                    // What is lined up has no line that ends in it.
                    lined.map_or((least, most), |lined| (least.max(lined), most.max(lined)))
                };
                let all = cell.inner.clone().map(wants);
                let [_, _, start, end] = self.room(cell);
                let (least, most) = all.fold((0.0, 0.0), |a: (f64, f64), b| (a.0.max(b.0), a.1.max(b.1)));
                (cell, (least + start + end, most + start + end))
            })
            .collect();
        of_cell.sort_by_key(|(cell, _)| cell.columns.len());
        for (cell, (least, most)) in of_cell {
            let count = cell.columns.len() as f64;
            let there = wants[cell.columns.clone()].iter().fold((0.0, 0.0), |a, b| (a.0 + b.0, a.1 + b.1));
            let more = (((least - there.0) / count).max(0.0), ((most - there.1) / count).max(0.0));
            for want in &mut wants[cell.columns.clone()] {
                (want.0, want.1) = (want.0 + more.0, want.1 + more.1);
            }
        }
        self.wants = wants;
    }

    /// The room at the side of a column: none at the sides of the table itself, where nothing is there to keep from.
    fn sides(&self, column: usize) -> (f64, f64) {
        let Ruled { cell_sides, head_ground, other_ground, .. } = &*self.ruled;
        let closed = self.ruled.has("sides") || head_ground.is_some() || other_ground.is_some();
        let side = |at_edge: bool, own: bool| if at_edge && !closed && !own { 0.0 } else { *cell_sides };
        (side(column == 0, self.closed.0), side(column + 1 == self.columns, self.closed.1))
    }

    /// The room in a cell about what is in it: at its top, its foot, its start and its end.
    fn room(&self, cell: &Cell) -> [f64; 4] {
        let high = self.ruled.cell_room;
        let usual = [high, high, self.sides(cell.columns.start).0, self.sides(cell.columns.end - 1).1];
        cell.own.as_ref().map_or(usual, |own| own.room(usual))
    }

    /// The same of the cell that has this row and this number there.
    pub(crate) fn room_at(&self, at: (u32, u32)) -> Option<[f64; 4]> {
        self.cells.iter().find(|cell| cell.at == at).map(|cell| self.room(cell))
    }

    /// What is left of a row after a cut within it, to be set anew in another width: the place where the table goes on so.
    pub(super) fn left_of(&self, set: &Set, cut: Cut) -> Cut {
        let (rows, ends) = &set.groups[set.group(cut.row)];
        let above = cut.heights.checked_sub(1).and_then(|n| ends.get(n)).copied().unwrap_or(0.0);
        let left = Stack { between: Some((above, f64::INFINITY)), ..Stack::default() };
        let cells = self.cells.iter().enumerate().filter(|(_, cell)| rows.contains(&cell.rows.start));
        let cells = cells.map(|(n, cell)| {
            let all = &set.lines[n];
            let first = all.get(lines_between(self, set, cell, all, &left).start);
            let (inner, at) = first.map_or((cell.inner.end, 0), |line| (line.inner.start, line.begins_at()));
            (n, inner, at)
        });
        let begun = Begun { row: rows.start, cells: cells.collect() };
        let mut h = DefaultHasher::new();
        begun.hash(&mut h);
        // Nought is none.
        let mut number = (h.finish() as u32).max(1);
        let mut known = self.left.lock().unwrap_or_else(|p| p.into_inner());
        while known.iter().any(|(of, there)| *of == number && **there != begun) {
            number = number.wrapping_add(1).max(1);
        }
        if known.iter().all(|(of, _)| *of != number) {
            known.push((number, begun.into()));
        }
        Cut { row: rows.start, heights: 0, begun: number }
    }

    /// What is left of a row, by its number.
    fn left(&self, number: u32) -> Option<Arc<Begun>> {
        let known = self.left.lock().unwrap_or_else(|p| p.into_inner());
        known.iter().find(|(of, _)| *of == number).map(|(_, begun)| begun.clone())
    }

    /// How narrow it can be with no word broken.
    pub fn least(&self) -> f64 {
        self.wants.iter().map(|want| want.0).sum()
    }

    /// How wide it would be with nothing broken in it, in a room so wide.
    pub fn most(&self, room: f64) -> f64 {
        self.wants_in(room).1.iter().sum()
    }

    /// How narrow each column can be, and how wide it would be with nothing broken in it, in a room so wide. An image of
    /// which no width is said is as wide as its cell, and that has as much of the room as if all columns were alike, but
    /// for what the longest words of the others need.
    fn wants_in(&self, room: f64) -> (Vec<f64>, Vec<f64>) {
        let (least, mut most): (Vec<f64>, Vec<f64>) = self.wants.iter().copied().unzip();
        for columns in &self.images {
            let count = columns.len() as f64;
            let others: f64 = (0..self.columns).filter(|n| !columns.contains(n)).map(|n| least[n]).sum();
            let wanted = (room * count / self.columns as f64).min(room - others);
            let more = ((wanted - most[columns.clone()].iter().sum::<f64>()) / count).max(0.0);
            most[columns.clone()].iter_mut().for_each(|most| *most += more);
        }
        (least, most)
    }

    /// How wide each column is, with the room at its sides.
    fn widths(&self, width: &Width) -> Vec<f64> {
        let room = width.room.max(1.0);
        let (least, most) = self.wants_in(room);
        let fixed = |n: usize| self.ruled.columns.iter().rev().find(|(of, _)| *of == n + 1).map(|of| of.1);
        // As wide as it needs to be, where nothing is said: so it is wider where a column is made so.
        let needs: f64 = (0..self.columns).map(|n| fixed(n).unwrap_or(most[n])).sum();
        let said = width.said.or(self.ruled.stretch.then_some(room));
        let least_of_all = NARROW * self.columns as f64;
        let bounded = |whole: f64| whole.clamp(least_of_all, room.max(least_of_all));
        let whole = bounded(said.unwrap_or(needs.min(room)) + width.more);
        // The others keep what their longest words need, where that can be had.
        let kept = |is_one: &dyn Fn(usize) -> bool| {
            let others: f64 = (0..self.columns).filter(|&n| !is_one(n)).map(|n| least[n]).sum();
            others.min(whole * 0.8)
        };
        let of_fixed: f64 = (0..self.columns).filter_map(fixed).sum();
        let part = ((whole - kept(&|n| fixed(n).is_some())) / of_fixed.max(1.0)).clamp(0.0, 1.0);
        let mut out = shared(whole, &least, &most, &|n| fixed(n).map(|width| width * part));
        let mut wider: Vec<(usize, f64)> = self.ruled.wider.clone();
        wider.retain(|(n, _)| *n <= self.columns);
        if wider.is_empty() {
            return out;
        }
        let more: f64 = wider.iter().map(|of| of.1).sum();
        let whole = if said.is_some() { whole } else { bounded(whole + more) };
        let is_one = |n: usize| wider.iter().any(|of| of.0 == n + 1);
        wider.iter().for_each(|(n, by)| out[n - 1] = (out[n - 1] + by).max(NARROW));
        // Where there is no room for more, the others give it what it takes, or take what it gives.
        let of = |ones: bool| (0..out.len()).filter(|&n| is_one(n) == ones).map(|n| out[n]).sum::<f64>();
        let (ones, rest) = (of(true), of(false));
        let ones_have = ones.min((whole - kept(&is_one)).max(NARROW));
        let (by_ones, by_rest) = (ones_have / ones, if rest > 0.0 { (whole - ones_have) / rest } else { 1.0 });
        out.iter_mut().enumerate().for_each(|(n, width)| *width *= if is_one(n) { by_ones } else { by_rest });
        out
    }
}

/// Shares a width among columns: those that need less than an even share have
/// what they need, and the rest is shared by the others, the one with more in
/// it having more; but none less than it can be, where that can be had.
fn shared(whole: f64, least: &[f64], most: &[f64], fixed: &dyn Fn(usize) -> Option<f64>) -> Vec<f64> {
    let mut out: Vec<Option<f64>> = (0..least.len()).map(fixed).collect();
    let given = |out: &[Option<f64>]| out.iter().flatten().sum::<f64>();
    loop {
        let open: Vec<usize> = (0..out.len()).filter(|&n| out[n].is_none()).collect();
        let left = (whole - given(&out)).max(0.0);
        if open.is_empty() {
            break;
        }
        let wanted: f64 = open.iter().map(|&n| most[n]).sum();
        if wanted <= left {
            // There is more than all of them need: each has so much more, by what it has in it.
            open.iter().for_each(|&n| out[n] = Some(most[n] * left / wanted.max(1.0)));
            break;
        }
        let even = left / open.len() as f64;
        let small: Vec<usize> = open.iter().copied().filter(|&n| most[n] <= even).collect();
        if !small.is_empty() {
            small.into_iter().for_each(|n| out[n] = Some(most[n]));
            continue;
        }
        let weight = |n: usize| most[n].sqrt();
        let all: f64 = open.iter().map(|&n| weight(n)).sum();
        // One that cannot be as narrow as its share has the least it can, where all of them can have that.
        let can = open.iter().map(|&n| least[n]).sum::<f64>() <= left;
        let tight = open.iter().copied().find(|&n| can && left * weight(n) / all < least[n]);
        match tight {
            Some(n) => out[n] = Some(least[n]),
            None if can => {
                open.iter().for_each(|&n| out[n] = Some(left * weight(n) / all));
                break;
            }
            None => {
                let all: f64 = open.iter().map(|&n| least[n]).sum();
                open.iter().for_each(|&n| out[n] = Some(left * least[n] / all));
                break;
            }
        }
    }
    let out: Vec<f64> = out.into_iter().map(|width| width.unwrap_or(NARROW).max(NARROW)).collect();
    // What is fixed may be more than there is room for, and then all are so much less.
    let all: f64 = out.iter().sum();
    let of_fixed = (0..out.len()).any(|n| fixed(n).is_some());
    if all > whole + 0.01 && of_fixed { out.iter().map(|width| width * whole / all).collect() } else { out }
}

impl Set {
    fn group(&self, row: usize) -> usize {
        self.groups.partition_point(|(rows, _)| rows.end <= row).min(self.groups.len().saturating_sub(1))
    }

    /// The end of it.
    pub fn end(&self) -> Cut {
        Cut { row: self.high.len(), ..Cut::default() }
    }
}

impl Flow {
    /// A table in a width. It is remembered, as it is asked for again and again as pages are made.
    pub(super) fn set_table(&self, item: usize, grid: &Grid, width: &Width) -> Arc<Set> {
        let known = || grid.known.lock().unwrap_or_else(|p| p.into_inner());
        if let Some((_, set)) = known().iter().rev().find(|(of, _)| of == width) {
            return set.clone();
        }
        let widths = grid.widths(width);
        let mut at = vec![0.0];
        for width in &widths {
            at.push(at[at.len() - 1] + width);
        }
        let rooms: Vec<[f64; 4]> = grid.cells.iter().map(|cell| grid.room(cell)).collect();
        // Of a row that goes on in a narrower box, what is left of each cell.
        let begun = grid.left(width.begun);
        let left = |n: usize| begun.as_ref()?.cells.iter().find(|cell| cell.0 == n).map(|cell| (cell.1, cell.2));
        let is_begun = |row: usize| {
            begun.as_ref().is_some_and(|begun| {
                let end = begun.cells.iter().map(|cell| grid.cells[cell.0].rows.end).max();
                row >= begun.row && Some(row) < end
            })
        };
        // The rows at its head are never parted from the next, and leave so much less for an image there.
        let mut heads = vec![0.0f64; grid.heads];
        let mut lines: Vec<Vec<At>> = Vec::with_capacity(grid.cells.len());
        for (n, (cell, room)) in grid.cells.iter().zip(&rooms).enumerate() {
            let over = if cell.rows.start < grid.heads { 0.0 } else { heads.iter().sum() };
            let most = width.most - over - room[0] - room[1];
            let all = self.in_cell(item, grid, (cell, left(n)), &at, most);
            if let Some(head) = heads.get_mut(cell.rows.start) {
                *head = head.max(all.last().map_or(grid.empty, |last| last.foot) + room[0] + room[1]);
            }
            lines.push(all);
        }
        let takes = |n: usize| lines[n].last().map_or(grid.empty, |last| last.foot);
        // A cell of which nothing is left takes nothing of the height.
        let is_done = |n: usize| lines[n].is_empty() && left(n).is_some();
        let needs = |n: usize| if is_done(n) { 0.0 } else { takes(n) + rooms[n][0] + rooms[n][1] };
        // How high it is said to be is said of the whole of a row.
        let said = |row: usize| grid.ruled.rows.iter().rev().find(|of| of.0 == row).map_or(0.0, |of| of.1);
        let least = |row: usize| if is_begun(row) { 0.0 } else { said(row) };
        let mut high = heights(grid, 0..grid.rows, &needs, &least);
        for (row, by) in grid.ruled.higher.iter().filter(|of| of.0 < grid.rows && !is_begun(of.0)) {
            high[*row] += by.max(0.0);
        }
        let goes_on = |n: usize| grid.cells[n].rows.end > grid.heads;
        let head = heights(grid, 0..grid.heads, &|n| if goes_on(n) { needs(n) } else { 0.0 }, &|row| high[row]);
        let mut content: Vec<f64> = vec![0.0; grid.rows];
        for (n, cell) in grid.cells.iter().enumerate().filter(|(n, _)| !is_done(*n)) {
            let last = cell.rows.end - 1;
            let before: f64 = high[cell.rows.start..last].iter().sum();
            content[last] = content[last].max(rooms[n][0] + takes(n) - before);
        }
        let mut groups: Vec<(Range<usize>, Vec<f64>)> = Vec::new();
        let mut row = 0;
        while row < grid.rows {
            let mut end = row + 1;
            while let Some(further) =
                grid.cells.iter().filter(|c| c.rows.start < end && c.rows.end > end).map(|c| c.rows.end).max()
            {
                end = further;
            }
            let mut ends: Vec<f64> = Vec::new();
            let here = |n: &usize| (row..end).contains(&grid.cells[*n].rows.start);
            for n in (0..grid.cells.len()).filter(here) {
                let top: f64 = high[row..grid.cells[n].rows.start].iter().sum::<f64>() + rooms[n][0];
                ends.extend(lines[n].iter().map(|line| top + line.foot));
            }
            ends.sort_by(f64::total_cmp);
            ends.dedup_by(|b, a| *b - *a < SAME);
            ends.pop();
            groups.push((row..end, ends));
            row = end;
        }
        let begun = begun.and_then(|begun| groups.iter().position(|(rows, _)| rows.start == begun.row));
        let set = Arc::new(Set { width: at[at.len() - 1], at, lines, high, head, content, groups, begun });
        let mut known = known();
        if known.len() >= 8 {
            known.drain(..4);
        }
        known.push((*width, set.clone()));
        set
    }

    /// The same where no image in it is higher than there is room for with its row, and with what is said over the table
    /// and under it, where images are made smaller to fit: so much more than the table itself is `about` it in a width.
    pub(super) fn set_to_fit(&self, item: usize, grid: &Grid, width: &Width, about: impl Fn(f64) -> f64) -> Arc<Set> {
        let whole = self.set_table(item, grid, &Width { most: f64::INFINITY, ..*width });
        let is_image = |line: &At| matches!(line.what, Stood::Image(_));
        if !whole.lines.iter().flatten().any(is_image) {
            return whole;
        }
        let most = width.most - about(whole.width);
        let heads: f64 = whole.head.iter().sum();
        let is_high = |(cell, lines): (&Cell, &Vec<At>)| {
            let [over, under, ..] = grid.room(cell);
            lines.iter().any(|line| is_image(line) && line.foot - line.top + over + under + heads > most + 0.01)
        };
        if !grid.cells.iter().zip(&whole.lines).any(is_high) {
            return whole;
        }
        self.set_table(item, grid, &Width { most, ..*width })
    }

    /// What is in a cell, line by line, where no image is to be higher than there is room for: all of it, or what is
    /// `left` from a place in it on, which begins right at its top.
    fn in_cell(
        &self,
        item: usize,
        grid: &Grid,
        (cell, left): (&Cell, Option<(usize, usize)>),
        at: &[f64],
        most: f64,
    ) -> Vec<At> {
        let [_, _, start, end] = grid.room(cell);
        let width = (at[cell.columns.end] - at[cell.columns.start] - start - end).max(1.0);
        let mut out: Vec<At> = Vec::new();
        let mut before: Option<Of> = None;
        for inner in left.map_or(cell.inner.start, |left| left.0)..cell.inner.end {
            let of = Of::Cell { item, nth: inner };
            let with = self.inner(item, inner).map_or(With::Alone, |inner| inner.with);
            // It stands with the image that it goes along with.
            if with == With::Kept {
                continue;
            }
            let block = self.block(of);
            let mut y = out.last().map_or(0.0, |last| last.foot);
            if let Some(before) = before.replace(of) {
                y += self.between(before, of) + self.block(before).pad.foot;
            }
            let from = left.filter(|left| left.0 == inner).map_or(0, |left| left.1);
            y += if left.is_some() && out.is_empty() { 0.0 } else { block.pad.top };
            if let With::Image(over, under) = with {
                let hung = self.in_its_cell(of, (over, under), (width, most.max(LEAST_IMAGE)));
                let (inner, foot) = (inner - over..inner + under + 1, y + hung.height);
                out.push(At { inner, what: Stood::Image(hung.into()), top: y, base: y, foot });
                continue;
            }
            let lines = match block.kind {
                Kind::Text(_) => self.lines(of, (from, Carry::default()), width, Bounds::default()),
                _ => Arc::default(),
            };
            let number = grid.numbers.get(&inner).filter(|_| lines.len() == 1);
            let lined = |line: Line| match number {
                Some(number) => {
                    let at = grid.lined[cell.columns.start].at(line.room.width, block.look.align);
                    number.line(line, at)
                }
                None => line,
            };
            let all = lines.iter().copied().map(lined).map(Some).chain((lines.is_empty()).then_some(None));
            for (n, line) in all.enumerate() {
                let (up, down, _) = block.takes(line.as_ref());
                let what = line.map_or(Stood::Formula, |line| Stood::Line(line, n == 0 && from == 0));
                out.push(At { inner: inner..inner + 1, what, top: y, base: y + up, foot: y + up + down });
                y += up + down;
            }
            if let Some(last) = out.last_mut() {
                last.foot += if inner + 1 == cell.inner.end { block.pad.foot } else { 0.0 };
            }
        }
        out
    }

    /// The parts that a table has from a cut on, one for each strip that is
    /// added, until one is higher than there is room for. Over all of them
    /// stands so much, and under the last.
    pub(super) fn strips(&self, grid: &Grid, set: &Set, from: Cut, (over, under, room): (f64, f64, f64)) -> Vec<Strip> {
        let mut out = Vec::new();
        let begins = from == Cut::default();
        let mut high = over;
        if !begins && grid.says_head_again(set) && from.row >= grid.heads {
            high += set.head.iter().sum::<f64>();
        }
        // The rows that are no head, of those that stand whole in this part.
        let mut rows = 0;
        let (first, count) = (set.group(from.row), set.groups.len());
        for (n, (group, ends)) in set.groups.iter().enumerate().skip(first) {
            let head = group.end <= grid.heads;
            let already = if n == first { from.heights } else { 0 };
            for height in already + 1..=ends.len() + 1 {
                let whole = height > ends.len();
                let to = match whole {
                    true => Cut { row: group.end, ..Cut::default() },
                    false => Cut { row: group.start, heights: height, begun: if n == first { from.begun } else { 0 } },
                };
                let part = stack(grid, set, n, already, height).high;
                let last = whole && n + 1 == count;
                let cost = match () {
                    () if last => 0.0,
                    () if !whole => {
                        let alone = height == already + 1 || height == ends.len();
                        ROW_DIVIDED + if alone { LINE_ALONE } else { 0.0 }
                    }
                    () if rows + group.len() < 2 || grid.rows - group.end < 2 => ROW_ALONE,
                    () => 0.0,
                };
                let high = high + part + if last { under } else { 0.0 };
                // What is said over it, and its head, are not parted from the first of what they are over.
                if !head || last {
                    out.push(Strip { to, high, cost });
                }
                if high > room && !out.is_empty() {
                    return out;
                }
            }
            high += stack(grid, set, n, already, ends.len() + 1).high;
            rows += if head { 0 } else { group.len() };
        }
        out
    }

    /// Puts as much of a table as stands between two cuts where it stands,
    /// from its top left corner, and says how high that is.
    pub(super) fn put_table(&self, of: Of, grid: &Grid, set: &Set, (from, to): (Cut, Cut), out: &mut Vec<Put>) -> f64 {
        if grid.cells.is_empty() {
            return 0.0;
        }
        let item = of.item();
        let mut stacks: Vec<Stack> = Vec::new();
        if from != Cut::default() && grid.says_head_again(set) && from.row >= grid.heads && grid.heads > 0 {
            let whole = |n: usize| {
                let mut out = Stack { again: true, ..Stack::default() };
                let head = set.head.iter().enumerate().filter(|(row, _)| set.groups[n].0.contains(row));
                for (row, &high) in head {
                    out.rows.push((row, out.high, high));
                    out.high += high;
                }
                out
            };
            stacks.extend((0..=set.group(grid.heads - 1)).map(whole));
        }
        for n in set.group(from.row)..set.groups.len() {
            let (rows, ends) = &set.groups[n];
            if rows.start > to.row || (rows.start == to.row && to.heights == 0) {
                break;
            }
            let already = if rows.start == from.row { from.heights } else { 0 };
            let upto = if rows.start == to.row { to.heights } else { ends.len() + 1 };
            stacks.push(stack(grid, set, n, already, upto));
        }
        let mut y = 0.0;
        let (mut cells, mut texts, mut grounds, mut lines) = (Vec::new(), Vec::new(), Vec::new(), Vec::new());
        let (mut own_grounds, mut own_lines) = (Vec::new(), Vec::new());
        let ruled = &*grid.ruled;
        let fill = |x: f64, y: f64, width: f64, height: f64, colour: &str| Put {
            of,
            x,
            y,
            what: Stands::Rule { width, height, colour: colour.to_owned() },
        };
        for (nth, stack) in stacks.iter().enumerate() {
            for &(row, down, high) in &stack.rows {
                let other = row >= grid.heads && (row - grid.heads) % 2 == 1;
                let ground = if row < grid.heads { &ruled.head_ground } else { &ruled.other_ground };
                if let Some(colour) = ground.as_ref().filter(|_| row < grid.heads || other) {
                    grounds.push(fill(0.0, y + down, set.width, high, colour));
                }
            }
            let Some((&(first, top, _), &(last, ..))) = stack.rows.first().zip(stack.rows.last()) else { continue };
            for (n, cell) in grid.cells.iter().enumerate() {
                if cell.rows.end <= first || cell.rows.start > last {
                    continue;
                }
                let its = || stack.rows.iter().filter(|r| cell.rows.contains(&r.0));
                let down = its().map(|r| r.1).fold(f64::INFINITY, f64::min);
                let foot = its().map(|r| r.1 + r.2).fold(0.0, f64::max);
                if down > foot {
                    continue;
                }
                let (x, right) = (set.at[cell.columns.start], set.at[cell.columns.end]);
                let (top_of, high) = (y + down, foot - down);
                cells.push(CellAt { cell: n, x, y: top_of, width: right - x, height: high });
                if let Some(own) = cell.own.as_ref().filter(|own| own.is_seen()) {
                    // What goes on from a box to the next is open there.
                    let (above, under) = stack.between.unwrap_or((f64::NEG_INFINITY, f64::INFINITY));
                    let begins = cell.rows.start >= first && above == f64::NEG_INFINITY;
                    let ends = (cell.rows.end <= last + 1 || stack.again) && under == f64::INFINITY;
                    let panel = |room: Rect, look: &Arc<Look>| {
                        let Rect { x, y, width, height } = room;
                        Put { of, x, y, what: Stands::Panel { width, height, look: look.clone(), begins, ends } }
                    };
                    let room = Rect { x, y: top_of, width: right - x, height: high };
                    own_grounds.extend(own.ground.as_ref().map(|look| panel(room, look)));
                    own_lines.extend(own.border.as_ref().map(|look| {
                        let half = look.edges().map(|line| line.map_or(0.0, |line| line.width / 2.0));
                        (panel(room, look), half)
                    }));
                }
                // The lines between it and those over it and at its left.
                let at_top = cell.rows.start < first || (nth == 0 && down <= top + 0.001);
                let under_head = cell.rows.start == grid.heads && ruled.has("head");
                if !at_top && (under_head || ruled.has("rows")) {
                    lines.push([x, top_of - ruled.line_width / 2.0, right - x, ruled.line_width]);
                }
                if ruled.has("columns") && cell.columns.start > 0 {
                    lines.push([x - ruled.line_width / 2.0, top_of, ruled.line_width, high]);
                }
                let all = &set.lines[n];
                let here = lines_between(grid, set, cell, all, stack);
                let Some(begin) = all.get(here.start).filter(|_| !here.is_empty()) else { continue };
                let takes = all[here.end - 1].foot - begin.top;
                let [room_over, room_under, start, _] = grid.room(cell);
                let over = (high - room_over - room_under - takes).max(0.0);
                let by = over * cell.own.as_ref().and_then(|own| own.stands()).unwrap_or(ruled.cell_stands).part();
                let shift = top_of + room_over + if stack.between.is_some() { 0.0 } else { by } - begin.top;
                let x = x + start;
                texts.extend(all[here].iter().map(|line| (line, x, line.base + shift)));
            }
            y += stack.high;
        }
        // The head that stands again has its line under it.
        let again = stacks.iter().take_while(|s| s.again).map(|s| s.high).sum::<f64>();
        if again > 0.0 && ruled.has("head") {
            lines.push([0.0, again - ruled.line_width / 2.0, set.width, ruled.line_width]);
        }
        if ruled.has("top") {
            lines.push([0.0, 0.0, set.width, ruled.outer_width]);
        }
        if ruled.has("foot") {
            lines.push([0.0, y - ruled.outer_width, set.width, ruled.outer_width]);
        }
        if ruled.has("sides") {
            lines.push([0.0, 0.0, ruled.outer_width, y]);
            lines.push([set.width - ruled.outer_width, 0.0, ruled.outer_width, y]);
        }
        let begins = from == Cut::default();
        out.extend(grounds);
        out.extend(own_grounds);
        out.push(Put {
            of,
            x: 0.0,
            y: 0.0,
            what: Stands::Table { width: set.width, height: y, begins, cells: cells.into() },
        });
        out.extend(joined(lines).into_iter().map(|[x, y, width, high]| fill(x, y, width, high, &ruled.line_colour)));
        // Those about a cell are in the middle between it and the next, as those of the table are, and so two that
        // meet are one; but within the table at its sides.
        for (put, [over, foot, start, end]) in own_lines {
            let Stands::Panel { width, height, look, begins, ends } = put.what else { continue };
            let (left, top) = (if put.x > 0.01 { start } else { 0.0 }, if put.y > 0.01 { over } else { 0.0 });
            let right = if put.x + width < set.width - 0.01 { end } else { 0.0 };
            let under = if put.y + height < y - 0.01 { foot } else { 0.0 };
            let (width, height) = (width + left + right, height + top + under);
            let what = Stands::Panel { width, height, look, begins, ends };
            out.push(Put { of, x: put.x - left, y: put.y - top, what });
        }
        for (line, x, y) in texts {
            self.put_in_cell(Of::Cell { item, nth: line.inner.start }, &line.what, (x, y), out);
        }
        y
    }

    /// Puts a line of a cell where it stands, with the sign before its paragraph; or a formula, or an image with all that
    /// goes along with it.
    fn put_in_cell(&self, of: Of, what: &Stood, (x, y): (f64, f64), out: &mut Vec<Put>) {
        let block = self.block(of);
        let begins = x + block.look.indent_start + block.pad.start;
        match what {
            Stood::Line(line, first) => {
                if let Some(sign) = self.sign(of).filter(|_| *first) {
                    let x = begins - block.look.sign_room - sign.width;
                    out.push(Put { of, x, y, what: Stands::Sign });
                }
                out.push(Put { of, x: x + line.room.x, y, what: Stands::Line(*line) });
            }
            Stood::Formula => out.push(Put { of, x: begins, y, what: Stands::Whole { scale: 1.0, broken: None } }),
            // It may have been set for another table that is printed alike, or before a change that moved this one: what
            // is in it is of the cells of the thing that it is put for.
            Stood::Image(hung) => out.extend(hung.things.iter().map(|put| {
                let its = if let Of::Cell { nth, .. } = put.of { Of::Cell { item: of.item(), nth } } else { put.of };
                Put { of: its, x: x + put.x, y: y + put.y, what: put.what.clone() }
            })),
        }
    }

    /// Which of the notes that a table calls are called between two cuts. Those of what is said of it are with its
    /// beginning, or with its end where that stands under it.
    pub(super) fn called_between(&self, item: usize, grid: &Grid, set: &Set, (from, to): (Cut, Cut)) -> Vec<usize> {
        let place = |nth: usize, at: usize| -> Option<Cut> {
            let n = grid.cells.iter().position(|cell| cell.inner.contains(&nth))?;
            let (cell, all) = (&grid.cells[n], &set.lines[n]);
            // What a cell has of a row that goes on in a narrower box is what comes after this.
            let is_done = |first: &At| (nth, at) < (first.inner.start, first.begins_at());
            if all.first().is_some_and(is_done) {
                return None;
            }
            let line = all.iter().find(|line| line.has(nth, at))?;
            let (rows, ends) = &set.groups[set.group(cell.rows.start)];
            let top = set.high[rows.start..cell.rows.start].iter().sum::<f64>() + grid.room(cell)[0];
            let heights = ends.partition_point(|end| *end + SAME < top + line.foot);
            Some(Cut { row: rows.start, heights, ..Cut::default() })
        };
        // A line stands after a cut where as many heights are before it, and before one where fewer are.
        let before = |a: Cut, b: Cut| (a.row, a.heights) < (b.row, b.heights);
        let calls = self.calls(item).iter().enumerate();
        let is_here = |of: Of, at: usize| match of {
            Of::Cell { nth, .. } => place(nth, at).is_some_and(|cut| !before(cut, from) && before(cut, to)),
            of if self.is_said_under(of) => to == set.end(),
            _ => from == Cut::default(),
        };
        calls.filter(|(_, call)| is_here(call.of, call.at)).map(|(n, _)| n).collect()
    }
}

/// How high some rows are, where each cell needs so much, and each row is at
/// least so high; what one that goes over several needs more than they have is
/// the last of them's.
fn heights(grid: &Grid, rows: Range<usize>, needs: &dyn Fn(usize) -> f64, least: &dyn Fn(usize) -> f64) -> Vec<f64> {
    let mut high: Vec<f64> = rows.clone().map(least).collect();
    let within = |cell: &Cell| cell.rows.start.max(rows.start)..cell.rows.end.min(rows.end);
    let mut cells: Vec<usize> = (0..grid.cells.len()).filter(|&n| !within(&grid.cells[n]).is_empty()).collect();
    cells.sort_by_key(|&n| (within(&grid.cells[n]).len(), n));
    for n in cells {
        let its = within(&grid.cells[n]);
        let (first, last) = (its.start - rows.start, its.end - rows.start);
        let there: f64 = high[first..last].iter().sum();
        high[last - 1] += (needs(n) - there).max(0.0);
    }
    high
}

/// The lines of a cell that stand in some rows of a part.
fn lines_between(grid: &Grid, set: &Set, cell: &Cell, all: &[At], stack: &Stack) -> Range<usize> {
    let Some((from, to)) = stack.between else { return 0..all.len() };
    let (rows, _) = &set.groups[set.group(cell.rows.start)];
    let top = set.high[rows.start..cell.rows.start].iter().sum::<f64>() + grid.room(cell)[0];
    let first = all.partition_point(|line| top + line.foot <= from + SAME);
    let last = all.partition_point(|line| top + line.foot <= to + SAME);
    first..last.max(first)
}

/// The rows of a group, or as much of them as stands between so many of its heights and so many.
fn stack(grid: &Grid, set: &Set, n: usize, from: usize, to: usize) -> Stack {
    let (rows, ends) = &set.groups[n];
    let mut out = Stack::default();
    let mut add = |row: usize, high: f64| {
        out.rows.push((row, out.high, high));
        out.high += high;
    };
    let is_begun = set.begun == Some(n);
    if from == 0 && to > ends.len() && !is_begun {
        rows.clone().for_each(|row| add(row, set.high[row]));
        return out;
    }
    // What is left of a row stands under what stood in the box before.
    let top = if is_begun { 0.0 } else { f64::NEG_INFINITY };
    let between =
        (from.checked_sub(1).map_or(top, |n| ends[n]), ends.get(to.wrapping_sub(1)).copied().unwrap_or(f64::INFINITY));
    // The rows that any of it stands in; and where there is nothing but a line of a cell that goes over more than one,
    // beside what has ended, those that it is in by their height.
    let standing = |by: &[f64]| {
        let mut top = 0.0;
        let mut here: Vec<usize> = Vec::new();
        for row in rows.clone() {
            if top + by[row] > between.0 + SAME && top < between.1 - SAME {
                here.push(row);
            }
            top += set.high[row];
        }
        here
    };
    let mut here = standing(&set.content);
    if here.is_empty() {
        here = standing(&set.high);
    }
    let Some((&first, &last)) = here.first().zip(here.last()) else { return out };
    let part = Stack { between: Some(between), ..Stack::default() };
    let needs = |n: usize| {
        let all = &set.lines[n];
        let its = lines_between(grid, set, &grid.cells[n], all, &part);
        let high = if its.is_empty() { 0.0 } else { all[its.end - 1].foot - all[its.start].top };
        let room = grid.room(&grid.cells[n]);
        high + room[0] + room[1]
    };
    let high = heights(grid, first..last + 1, &needs, &|_| 0.0);
    (first..last + 1).zip(high).for_each(|(row, high)| add(row, high));
    out.between = Some(between);
    out
}

/// Lines that go on from one cell to the next, each drawn as one.
fn joined(mut lines: Vec<[f64; 4]>) -> Vec<[f64; 4]> {
    let near = |a: f64, b: f64| (a - b).abs() < 0.01;
    let mut out: Vec<[f64; 4]> = Vec::new();
    lines.sort_by(|a, b| a[1].total_cmp(&b[1]).then(a[0].total_cmp(&b[0])));
    for line in lines {
        let [x, y, width, high] = line;
        let goes_on = |of: &&mut [f64; 4]| {
            let across = near(of[1], y) && near(of[3], high) && near(of[0] + of[2], x);
            let down = near(of[0], x) && near(of[2], width) && near(of[1] + of[3], y);
            across || down
        };
        match out.iter_mut().rev().find(goes_on) {
            Some(of) if near(of[1], y) => of[2] = x + width - of[0],
            Some(of) => of[3] = y + high - of[1],
            None => out.push(line),
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn widths(whole: f64, columns: &[(f64, f64)], fixed: &[(usize, f64)]) -> Vec<f64> {
        let (least, most): (Vec<f64>, Vec<f64>) = columns.iter().copied().unzip();
        let of = |n: usize| fixed.iter().find(|f| f.0 == n).map(|f| f.1);
        shared(whole, &least, &most, &of).iter().map(|w| w.round()).collect()
    }

    #[test]
    fn a_column_with_little_in_it_has_what_it_needs_and_the_rest_share_what_is_left() {
        // All have what they need, or more where the table is to be wider.
        assert_eq!(widths(60.0, &[(10.0, 20.0), (10.0, 40.0)], &[]), [20.0, 40.0]);
        assert_eq!(widths(120.0, &[(10.0, 20.0), (10.0, 40.0)], &[]), [40.0, 80.0]);
        // One with a long text takes nothing from one with a few words.
        assert_eq!(widths(300.0, &[(30.0, 60.0), (50.0, 2000.0)], &[]), [60.0, 240.0]);
        // Of two with long texts the longer has more, but not as much more as it has in it.
        assert_eq!(widths(300.0, &[(50.0, 400.0), (50.0, 1600.0)], &[]), [100.0, 200.0]);
        // None is narrower than its longest word, where that can be had; and where it cannot, all are too narrow alike.
        assert_eq!(widths(300.0, &[(150.0, 400.0), (50.0, 1600.0)], &[]), [150.0, 150.0]);
        assert_eq!(widths(100.0, &[(150.0, 400.0), (50.0, 1600.0)], &[]), [75.0, 25.0]);
        // What is said of one holds, and the others share the rest.
        assert_eq!(widths(300.0, &[(30.0, 60.0), (50.0, 2000.0)], &[(0, 100.0)]), [100.0, 200.0]);
        assert_eq!(widths(100.0, &[(30.0, 60.0), (50.0, 200.0)], &[(0, 150.0)]).iter().sum::<f64>(), 100.0);
    }

    #[test]
    fn lines_that_meet_are_one() {
        let all =
            vec![[0.0, 10.0, 20.0, 1.0], [40.0, 10.0, 20.0, 1.0], [20.0, 10.0, 20.0, 1.0], [0.0, 30.0, 20.0, 1.0]];
        assert_eq!(joined(all), [[0.0, 10.0, 60.0, 1.0], [0.0, 30.0, 20.0, 1.0]]);
        let down = vec![[20.0, 0.0, 1.0, 10.0], [20.0, 10.0, 1.0, 15.0]];
        assert_eq!(joined(down), [[20.0, 0.0, 1.0, 25.0]]);
    }
}
