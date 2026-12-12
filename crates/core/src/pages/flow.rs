//! The row of a document put into boxes, line after line.
//!
//! A box is filled from a place in the row ([`At`]), and what it comes to is
//! decided by that place and the box alone: so a page made after a change is
//! the same as one made from the start. Lines are put in until one has no
//! room; then the place to end at is sought backwards, the last where no rule
//! is broken: that so many lines of a paragraph stand together, that a
//! heading is on the page of its text, that no word is divided at the foot.
//! Where no such place is, the rules give way, the least of them first.

use std::collections::HashMap;
use std::ops::Range;
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};

use typst::layout::Frame;
use unicode_segmentation::UnicodeSegmentation;

use super::letters;
use super::lines::{Bit, Carry, Line, Measured, Room, Want};
use super::reading::{Read, What};
use super::ready::{Ready, THING};
use super::settings::{Align, Begins, Look};
use crate::document::BreakKind;
use crate::formats::Stand;

/// A place in the row, where a box begins or ends: a thing, how far into its
/// text, and what the line before left.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct At {
    pub item: usize,
    pub at: usize,
    pub carry: Carry,
}

/// The room of a box, and the lines of the page's grid in it: where the
/// first is from its top, and how far apart they are.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Space {
    pub width: f64,
    pub height: f64,
    pub grid: Option<(f64, f64)>,
}

/// A thing where it stands, from the top left corner of its box.
#[derive(Debug, Clone, PartialEq)]
pub struct Put {
    /// What it is of, in [`Read::items`].
    pub item: usize,
    pub x: f64,
    /// Where letters stand; of a ground its top.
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
}

/// What a box was filled with.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Filled {
    pub things: Vec<Put>,
    /// Where the next box begins.
    pub next: At,
    /// Where what comes next is to stand: in any box, or only on a new page.
    pub begins: Begins,
    /// How far down the last line reaches.
    pub height: f64,
}

/// A document ready to be put into boxes.
#[derive(Debug)]
pub struct Flow {
    pub read: Read,
    blocks: Vec<Block>,
}

/// A thing of the row with what is known of it whatever box it stands in.
#[derive(Debug)]
struct Block {
    look: Arc<Look>,
    kind: Kind,
    /// How high the letters of its look reach over the line, and how deep under.
    reach: (f64, f64),
    /// The same for the whole of what a line takes, up to the next.
    band: (f64, f64),
    /// The room within its ground and border: at its top and foot, its start and end.
    pad: Pad,
}

#[derive(Debug, Clone, Copy, Default, PartialEq)]
struct Pad {
    top: f64,
    foot: f64,
    start: f64,
    end: f64,
}

#[derive(Debug)]
enum Kind {
    Text(Box<Paragraph>),
    Whole {
        frame: Frame,
        align: Align,
        number: Option<Box<Single>>,
    },
    Break(BreakKind),
    /// Nothing that can be set yet.
    Nothing,
}

#[derive(Debug)]
struct Paragraph {
    text: Measured,
    sign: Option<Single>,
    initial: Option<Initial>,
}

/// A few words on one line.
#[derive(Debug)]
pub struct Single {
    pub set: Measured,
    pub line: Line,
    pub width: f64,
}

/// The first letters of a paragraph, made so many lines high.
#[derive(Debug)]
pub struct Initial {
    pub letters: Single,
    /// Where the rest of the text begins.
    rest: usize,
    lines: usize,
    /// How far the letters are moved, so that what is seen of them begins at the side.
    shift: f64,
    /// What the lines beside them stand in.
    width: f64,
}

impl Single {
    fn of(ready: impl Into<Arc<Ready>>) -> Single {
        let set = Measured::new(ready);
        let line = Line { end: set.ready.text.len(), next: set.ready.text.len(), last: true, ..Line::default() };
        let width = set.set(&line).width;
        Single { set, line, width }
    }
}

impl Initial {
    fn of(ready: &Ready) -> Option<Initial> {
        let look = &ready.look;
        let lines = look.drop_lines as usize;
        if lines < 2 || look.drop_letters == 0 {
            return None;
        }
        // So many letters, with the signs that open before them.
        let (mut end, mut letters) = (0, 0);
        for (at, letter) in ready.text.grapheme_indices(true) {
            if letter.chars().all(|c| c.is_whitespace() || c == THING) {
                break;
            }
            end = at + letter.len();
            letters += u32::from(letter.chars().any(char::is_alphanumeric));
            if letters == look.drop_letters {
                break;
            }
        }
        if letters == 0 {
            return None;
        }
        let mut large =
            Look { hang: 0.0, raise: 0.0, underline: false, strike: false, behind: None, ..(**look).clone() };
        for (own, usual) in [(&look.drop_font, &mut large.font), (&look.drop_colour, &mut large.colour)] {
            if !own.is_empty() {
                usual.clone_from(own);
            }
        }
        large.size = 1.0;
        let high = (lines - 1) as f64 * look.line_spacing + letters::capital(look);
        large.size = high / letters::capital(&large);
        let large = Arc::new(large);
        let mut of = Ready::new(large.clone());
        of.words(&ready.text[..end], &large, ready.source(0));
        let letters = Single::of(of.done());
        let (mut from, mut to) = (f64::INFINITY, f64::NEG_INFINITY);
        for bit in letters.set.set(&letters.line).bits {
            if let Bit::Text { x, item, .. } = bit {
                let seen = item.bbox();
                from = from.min(x + seen.min.x.to_pt());
                to = to.max(x + seen.max.x.to_pt());
            }
        }
        if from >= to {
            (from, to) = (0.0, letters.width);
        }
        let after = ready.text[end..].trim_start_matches(' ');
        let apart = if after.len() < ready.text.len() - end { look.size * 0.25 } else { 0.0 };
        let width = to - from + look.drop_gap + apart;
        Some(Initial { letters, rest: ready.text.len() - after.len(), lines, shift: -from, width })
    }
}

impl Pad {
    /// A side has room within it where it has a ground or a line.
    fn of(look: &Look) -> Pad {
        let side = |name: &str| {
            let line = look.border.is_some() && (look.border_sides.trim().is_empty() || has_side(look, name));
            let width = if line { look.border_width } else { 0.0 };
            if line || look.ground.is_some() { look.inset + width } else { 0.0 }
        };
        Pad { top: side("top"), foot: side("bottom"), start: side("start"), end: side("end") }
    }
}

/// Lines so far apart stand all on lines of a grid, where the first does.
fn on_lines_of(spacing: f64, step: f64) -> bool {
    let of = spacing / step;
    step > 0.0 && of > 0.5 && (of - of.round()).abs() < 0.001
}

/// Whether a paragraph has a line at a side.
pub fn has_side(look: &Look, name: &str) -> bool {
    look.border_sides.trim().is_empty() || look.border_sides.split_whitespace().any(|s| s == name)
}

/// A line as it was put into a box, before it is known whether it stays.
#[derive(Debug, Clone, Copy)]
struct Row {
    item: usize,
    /// Its number among the lines its paragraph has from here on, and how many they are.
    nth: usize,
    of: usize,
    /// It is the first of its paragraph, or goes on from a first in this box.
    from_start: bool,
    /// Where its letters stand, and what it takes over and under that.
    y: f64,
    up: f64,
    down: f64,
    /// None of a thing that is no text.
    line: Option<Line>,
}

impl Row {
    fn hyphen(&self) -> bool {
        self.line.is_some_and(|l| l.hyphen)
    }
    fn ends(&self) -> bool {
        self.line.is_none_or(|l| l.end_of_paragraph)
    }
}

/// The lines of the paragraphs in a box, by the number of the thing.
type Chosen = HashMap<usize, Arc<Vec<Line>>>;

impl Flow {
    /// Measures all the letters of a document, on all processors.
    pub fn new(read: Read) -> Flow {
        let count = read.items.len();
        let next = AtomicUsize::new(0);
        let hands = std::thread::available_parallelism().map_or(1, usize::from).min(count.div_ceil(8)).max(1);
        let read_ref = &read;
        let mut blocks: Vec<(usize, Block)> = std::thread::scope(|scope| {
            let work = || {
                let mut done = Vec::new();
                loop {
                    let n = next.fetch_add(1, Ordering::Relaxed);
                    let Some(item) = read_ref.items.get(n) else { break done };
                    done.push((n, Block::of(&item.what)));
                }
            };
            let others: Vec<_> = (1..hands).map(|_| scope.spawn(work)).collect();
            let mut all = work();
            for other in others {
                all.extend(other.join().unwrap_or_else(|panic| std::panic::resume_unwind(panic)));
            }
            all
        });
        blocks.sort_by_key(|b| b.0);
        Flow { read, blocks: blocks.into_iter().map(|b| b.1).collect() }
    }

    /// Where the first box begins.
    pub fn start(&self) -> (At, Begins) {
        self.settled(0, Begins::Text)
    }

    /// Nothing comes after a place.
    pub fn is_done(&self, at: &At) -> bool {
        at.item >= self.blocks.len()
    }

    /// The paragraph a thing is, with its letters.
    pub fn text(&self, item: usize) -> Option<&Measured> {
        match &self.blocks.get(item)?.kind {
            Kind::Text(p) => Some(&p.text),
            _ => None,
        }
    }

    pub fn sign(&self, item: usize) -> Option<&Single> {
        match &self.blocks.get(item)?.kind {
            Kind::Text(p) => p.sign.as_ref(),
            Kind::Whole { number, .. } => number.as_deref(),
            _ => None,
        }
    }

    pub fn initial(&self, item: usize) -> Option<&Initial> {
        match &self.blocks.get(item)?.kind {
            Kind::Text(p) => p.initial.as_ref(),
            _ => None,
        }
    }

    pub fn whole(&self, item: usize) -> Option<&Frame> {
        match &self.blocks.get(item)?.kind {
            Kind::Whole { frame, .. } => Some(frame),
            _ => None,
        }
    }

    pub fn look(&self, item: usize) -> &Look {
        &self.blocks[item].look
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

    /// The last thing before another that stands in a box.
    fn before(&self, item: usize) -> Option<usize> {
        (0..item).rev().find(|&n| !matches!(self.blocks[n].kind, Kind::Nothing))
    }

    /// The room between two things after one another.
    fn between(&self, a: usize, b: usize) -> f64 {
        let (over, under) = (&self.blocks[a].look, &self.blocks[b].look);
        let (first, second) = (&self.read.items[a], &self.read.items[b]);
        match under.between {
            Some(between) if second.paired || first.kind == second.kind => between,
            _ => over.after.max(under.before),
        }
    }

    /// Two things after one another stand on one ground, which goes on between them.
    fn joined(&self, a: usize, b: usize) -> bool {
        let ground = |l: &Look| {
            let sides = [l.indent_start, l.indent_end, l.inset, l.border_width];
            (l.ground.clone(), l.border.clone(), l.border_sides.clone(), sides)
        };
        let (over, under) = (&self.blocks[a], &self.blocks[b]);
        over.on_ground()
            && self.read.items[a].kind == self.read.items[b].kind
            && ground(&over.look) == ground(&under.look)
    }

    /// A thing begins here that was said to begin a page or a column.
    fn begun(&self, at: &At) -> bool {
        at.at == 0 && self.blocks[at.item].look.begins != Begins::Text
    }

    /// How far in the first line of a paragraph stands: where it does not
    /// follow another, its beginning is seen without that.
    fn first_indent(&self, at: &At) -> f64 {
        let look = &self.blocks[at.item].look;
        let follows = !self.begun(at)
            && self.before(at.item).is_some_and(|before| {
                matches!(self.blocks[before].kind, Kind::Text(_)) && !self.read.items[before].opens
            });
        if follows || look.indent_always || look.indent_first < 0.0 { look.indent_first } else { 0.0 }
    }

    /// The lines of a paragraph from a place in it on, as wide as the box lets them be.
    fn lines(&self, at: &At, space: &Space, whole: &[usize]) -> Vec<Line> {
        let block = &self.blocks[at.item];
        let Kind::Text(paragraph) = &block.kind else { return Vec::new() };
        let Paragraph { text, initial, .. } = &**paragraph;
        let (look, pad) = (&block.look, &block.pad);
        let x = look.indent_start + pad.start;
        let width = (space.width - x - look.indent_end - pad.end).max(1.0);
        let usual = Room { x, width };
        let (mut start, mut first) = (at.at, (at.at == 0).then(|| self.first_indent(at)));
        let mut rooms = Vec::new();
        if let Some(initial) = initial.as_ref().filter(|_| at.at == 0) {
            (start, first) = (initial.rest, Some(0.0));
            let beside = Room { x: x + initial.width, width: (width - initial.width).max(1.0) };
            rooms.resize(initial.lines, beside);
        }
        rooms.push(usual);
        let lines = text.lines(&Want { start, first, carry: at.carry, rooms: &rooms, whole });
        if lines.is_empty() {
            // Nothing is written in it, or no more than its first letter: what is before its lines stands alone.
            let end = text.ready.text.len();
            return vec![Line {
                start,
                room: rooms[0],
                last: true,
                end_of_paragraph: true,
                next: end,
                end,
                ..Line::default()
            }];
        }
        lines
    }

    /// Puts lines into a box until one has no room. Gives back them, and
    /// where the next stands that is not to be in it; none where one has no room.
    fn rows(&self, from: At, space: &Space, chosen: &mut Chosen) -> (Vec<Row>, Option<(At, Begins)>) {
        let mut rows: Vec<Row> = Vec::new();
        // How far down the box is taken.
        let mut y = 0.0f64;
        // The first of the rows since the last that stands on the grid.
        let mut loose = 0;
        let mut last: Option<usize> = None;
        for item in from.item..self.blocks.len() {
            let block = &self.blocks[item];
            let look = &block.look;
            match block.kind {
                Kind::Nothing => continue,
                Kind::Break(_) => return (rows, Some(self.settled(item, Begins::Text))),
                _ => {}
            }
            let at = if from.item == item { from } else { At { item, ..At::default() } };
            // What begins a page as it was said to has its room over it; at the top of any other, nothing has.
            let begun = self.begun(&at);
            if begun && !rows.is_empty() {
                return (rows, Some(self.settled(item, Begins::Text)));
            }
            let joined = match last {
                Some(last) => {
                    y += self.between(last, item);
                    self.joined(last, item)
                }
                None => {
                    y += if begun { look.before } else { 0.0 };
                    false
                }
            };
            if !joined {
                y += block.pad.top;
            }
            last = Some(item);
            let top = y;
            let lines = match &block.kind {
                Kind::Text(_) => chosen.entry(item).or_insert_with(|| Arc::new(self.lines(&at, space, &[]))).clone(),
                _ => Arc::default(),
            };
            let count = lines.len().max(1);
            for nth in 0..count {
                let line = lines.get(nth).copied();
                let (mut up, down, deep) = self.takes(item, line.as_ref());
                if rows.is_empty() && !begun {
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
                // Large letters need their lines, however few the paragraph has.
                let initial = self.initial(item).filter(|_| at.at == 0 && nth == 0);
                let under = initial.map_or(0.0, |i| (i.lines - 1) as f64 * look.line_spacing);
                if base + under + deep + block.pad.foot > space.height + 0.01 && !rows.is_empty() {
                    return (rows, None);
                }
                if grid.is_some() {
                    // What stands loose between lines of the grid has the room that is over about it: a heading all of it over it.
                    if over > 0.01 && loose > 0 && loose < rows.len() {
                        let by = if self.blocks[rows[loose].item].look.with_next { over } else { over / 2.0 };
                        rows[loose..].iter_mut().for_each(|r| r.y += by);
                    }
                    loose = rows.len() + 1;
                }
                rows.push(Row { item, nth, of: count, from_start: at.at == 0, y: base, up, down, line });
                y = base + down;
            }
            if let Some(initial) = self.initial(item).filter(|_| at.at == 0) {
                y = y.max(top + initial.lines as f64 * look.line_spacing);
            }
            let goes_on = (item + 1..self.blocks.len()).find(|&n| !matches!(self.blocks[n].kind, Kind::Nothing));
            if !goes_on.is_some_and(|next| self.joined(item, next)) {
                y += block.pad.foot;
            }
        }
        (rows, Some((At { item: self.blocks.len(), ..At::default() }, Begins::Text)))
    }

    /// What a line takes over where it stands and under that, and how deep its letters go.
    fn takes(&self, item: usize, line: Option<&Line>) -> (f64, f64, f64) {
        let block = &self.blocks[item];
        match (&block.kind, line) {
            (Kind::Whole { frame, .. }, _) => {
                let (up, down) = (frame.ascent().to_pt(), frame.descent().to_pt());
                (up, down, down)
            }
            (Kind::Text(paragraph), Some(line)) => {
                // What is higher than the letters moves the lines apart.
                let (up, down) = paragraph.text.reach(line);
                let more = |by: f64| if by > 0.01 { by } else { 0.0 };
                let (over, under) = (more(up - block.reach.0), more(down - block.reach.1));
                (block.band.0.max(up + over.min(1.0)), block.band.1.max(down + under.min(1.0)), down)
            }
            _ => (block.band.0, block.band.1, block.reach.1),
        }
    }

    /// How bad it is that a box ends after a row: nought where no rule is broken.
    fn ends_badly(&self, rows: &[Row], n: usize) -> u8 {
        let row = &rows[n];
        let look = &self.blocks[row.item].look;
        if row.ends() {
            let (next, begins) = self.settled(row.item + 1, Begins::Text);
            let parted = look.with_next && begins == Begins::Text && !self.is_done(&next);
            return if parted { 4 } else { 0 };
        }
        if look.together {
            return 3;
        }
        // The lines beside a large letter are not parted from it.
        let beside = self.initial(row.item).map_or(0, |i| i.lines);
        let alone = row.from_start && row.nth + 1 < beside.max(look.orphans as usize);
        let left = row.of - row.nth - 1 < look.widows as usize;
        if alone || left { 2 } else { 0 }
    }

    /// The row to end a full box after: the last where the least is broken.
    fn end(&self, rows: &[Row]) -> usize {
        let mut best = (u8::MAX, 0);
        for n in (0..rows.len()).rev() {
            let bad = self.ends_badly(rows, n);
            if bad < best.0 {
                best = (bad, n);
            }
            if bad == 0 {
                break;
            }
        }
        best.1
    }

    /// Fills a box from a place in the row.
    pub fn fill(&self, from: At, space: &Space) -> Filled {
        let mut chosen = Chosen::new();
        let (mut rows, next) = self.rows(from, space, &mut chosen);
        let (next, begins) = match next {
            Some(next) => next,
            None => {
                rows = self.undivided(from, space, rows, &mut chosen);
                let Some(last) = rows.last() else { return Filled { next: from, ..Filled::default() } };
                match last.line {
                    Some(line) if !line.end_of_paragraph => {
                        (At { item: last.item, at: line.next, carry: line.carry }, Begins::Text)
                    }
                    _ => self.settled(last.item + 1, Begins::Text),
                }
            }
        };
        let height = rows.last().map_or(0.0, |r| r.y + r.down.min(self.blocks[r.item].reach.1));
        let mut things = self.grounds(&rows, space);
        for row in &rows {
            self.put(row, space, &mut things);
        }
        Filled { things, next, begins, height }
    }

    /// Ends the rows of a full box, with no word divided at its foot where
    /// that can be had and the lines are as good without.
    fn undivided(&self, from: At, space: &Space, mut rows: Vec<Row>, chosen: &mut Chosen) -> Vec<Row> {
        let end = self.end(&rows);
        let last = rows[end];
        let divided = |row: &Row| row.hyphen() && !self.blocks[row.item].look.hyphen_last;
        let only = |mut rows: Vec<Row>, end: usize| {
            rows.truncate(end + 1);
            rows
        };
        if !divided(&last) {
            return only(rows, end);
        }
        // How open the worst of the lines is.
        let worst = |lines: &[Line]| {
            lines.iter().map(|l| if l.too_full() { f64::INFINITY } else { l.ratio }).fold(0.0, f64::max)
        };
        let Some(before) = chosen.get(&last.item).cloned() else { return only(rows, end) };
        let at = if from.item == last.item { from } else { At { item: last.item, ..At::default() } };
        let mut whole = vec![last.line.map_or(0, |l| l.end)];
        for _ in 0..3 {
            let lines = self.lines(&at, space, &whole);
            if worst(&lines) > worst(&before).max(1.0) + 0.1 {
                break;
            }
            chosen.insert(last.item, Arc::new(lines));
            let (again, next) = self.rows(from, space, chosen);
            if next.is_some() || again.is_empty() {
                break;
            }
            let end = self.end(&again);
            if !divided(&again[end]) {
                return only(again, end);
            }
            if again[end].item != last.item {
                break;
            }
            whole.push(again[end].line.map_or(0, |l| l.end));
        }
        chosen.insert(last.item, before);
        // Else the line before, where the box may end there.
        let shorter = end.checked_sub(1).filter(|&n| self.ends_badly(&rows, n) == 0 && !divided(&rows[n]));
        rows.truncate(shorter.unwrap_or(end) + 1);
        rows
    }

    /// What is behind the rows: one ground for those that stand on one.
    fn grounds(&self, rows: &[Row], space: &Space) -> Vec<Put> {
        let mut out = Vec::new();
        let mut from = 0;
        while from < rows.len() {
            let same = |n: usize| {
                let (a, b) = (rows[n - 1].item, rows[n].item);
                a == b || self.joined(a, b)
            };
            let to = (from + 1..rows.len()).find(|&n| !same(n)).unwrap_or(rows.len());
            let Range { start, end } = from..to;
            from = to;
            let (first, last) = (&rows[start], &rows[end - 1]);
            let block = &self.blocks[first.item];
            if !block.on_ground() {
                continue;
            }
            let goes_on = |a: Option<usize>, b: usize| a.is_some_and(|a| self.joined(a, b));
            let next = (last.item + 1 < self.blocks.len()).then_some(last.item + 1);
            let look = &block.look;
            let top = (first.y - first.up - block.pad.top).max(0.0);
            let foot = (last.y + last.down + self.blocks[last.item].pad.foot).min(space.height);
            out.push(Put {
                item: first.item,
                x: look.indent_start,
                y: top,
                what: Stands::Ground {
                    width: space.width - look.indent_start - look.indent_end,
                    height: foot - top,
                    begins: first.from_start && first.nth == 0 && !goes_on(self.before(first.item), first.item),
                    ends: last.ends() && next.is_none_or(|next| !self.joined(last.item, next)),
                },
            });
        }
        out
    }

    /// Puts what a row holds where it stands.
    fn put(&self, row: &Row, space: &Space, out: &mut Vec<Put>) {
        let block = &self.blocks[row.item];
        let look = &block.look;
        let put = |x: f64, y: f64, what: Stands| Put { item: row.item, x, y, what };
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

impl Block {
    fn on_ground(&self) -> bool {
        self.look.ground.is_some() || self.look.border.is_some()
    }

    fn of(what: &What) -> Block {
        let (look, kind) = match what {
            What::Text(text) => {
                let initial = Initial::of(&text.ready).filter(|_| text.sign.is_none());
                let sign = text.sign.clone().map(Single::of);
                let paragraph = Paragraph { text: Measured::new(text.ready.clone()), sign, initial };
                (text.ready.look.clone(), Kind::Text(Box::new(paragraph)))
            }
            What::Formula(formula) => {
                let align = match formula.align {
                    Some(Stand::Left) => Align::Start,
                    Some(Stand::Right) => Align::End,
                    Some(Stand::Center) => Align::Middle,
                    None => formula.look.align,
                };
                let number = formula.number.clone().map(|number| Box::new(Single::of(number)));
                (formula.look.clone(), Kind::Whole { frame: formula.formula.frame.clone(), align, number })
            }
            What::Break(kind) => (Arc::default(), Kind::Break(*kind)),
            _ => (Arc::default(), Kind::Nothing),
        };
        let reach = letters::reach(&look);
        // The room between lines is half over the letters and half under.
        let up = reach.0 + (look.line_spacing - reach.0 - reach.1) / 2.0;
        Block { kind, reach, band: (up, look.line_spacing - up), pad: Pad::of(&look), look }
    }
}
