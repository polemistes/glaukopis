//! The rows of a box put where they stand, each with what belongs to it:
//! its sign, the large letters it begins with, the pictures it is, the
//! ground behind it, and what stands beside its lines.

use super::blocks::{Kind, Paragraph, Single};
use super::figure::Wall;
use super::flow::{Aside, Flow, Numbers, Of, Put, Row, Space, Stands};
use super::lines::{Line, Measured, Room, Want};
use super::source;
use crate::read::letters;
use crate::read::reading::{Beside, What};
use crate::read::ready::Ready;
use crate::read::settings::{Align, Look};
use glaukopis_document::numberings::NumberPosition;

/// Between words in the margin and the edge of the page.
const EDGE: f64 = 12.0;
/// The least width that words in the margin are put into, in parts of the size of their letters.
const NARROW: f64 = 4.0;

/// How far down the words at either side have come.
type Beneath = [f64; 2];

impl Flow {
    /// Puts rows where they stand, with what is behind them.
    pub(super) fn put_all(&self, rows: &[Row], space: &Space, out: &mut Vec<Put>) {
        // Two texts beside each other have each their own grounds.
        let (right, left): (Vec<&Row>, Vec<&Row>) = rows.iter().partition(|row| row.right);
        for rows in [left, right] {
            out.extend(self.grounds(&rows, space));
        }
        let mut beneath = [f64::NEG_INFINITY; 2];
        for (n, row) in rows.iter().enumerate() {
            // The strips of a table are put as one, with the last of them: of the same table, and not of another of
            // several things beside each other that are set under each other.
            let same = |further: &Row| further.of == row.of && further.shot == row.shot;
            if row.part.is_some() && rows[n + 1..].iter().any(same) {
                continue;
            }
            self.put(row, space, &mut beneath, out);
        }
    }

    /// What is behind the rows: one ground for those that stand on one.
    fn grounds(&self, rows: &[&Row], space: &Space) -> Vec<Put> {
        let mut out = Vec::new();
        let mut from = 0;
        while from < rows.len() {
            let same = |n: usize| {
                let (a, b) = (rows[n - 1], rows[n]);
                // One that has less room for something in its way has a ground of its own.
                a.of == b.of || (self.joined(a.of, b.of) && (a.x, a.width) == (b.x, b.width))
            };
            let start = from;
            from = (from + 1..rows.len()).find(|&n| !same(n)).unwrap_or(rows.len());
            let (first, last) = (rows[start], rows[from - 1]);
            let block = self.block(first.of);
            if !block.on_ground() {
                continue;
            }
            // In the row one may go on from a box to another; every note has its own.
            let beside = |of: Of, to: fn(&Flow, usize) -> Option<usize>| match of {
                Of::Item(item) => to(self, item).map(Of::Item),
                _ => None,
            };
            let goes_on = beside(first.of, Flow::before).is_some_and(|before| self.joined(before, first.of));
            let goes_further = beside(last.of, Flow::next).is_some_and(|next| self.joined(last.of, next));
            let look = &block.look;
            let top = (first.y - first.up - block.pad.top).max(0.0);
            let foot = (last.y + last.down + self.block(last.of).pad.foot).min(space.height);
            out.push(Put {
                of: first.of,
                x: first.x + look.indent_start,
                y: top,
                what: Stands::Ground {
                    width: first.width - look.indent_start - look.indent_end,
                    height: foot - top,
                    begins: first.from_start && first.nth == 0 && !goes_on,
                    ends: last.ends() && !goes_further,
                },
            });
        }
        out
    }

    /// Some words beside a line, ready to be drawn, and how wide they are.
    pub fn aside(&self, words: &str, what: Aside) -> Single {
        let look = self.aside_look(what);
        let mut ready = Ready::new(look.clone());
        ready.given(words, look, 0);
        Single::of(ready.done())
    }

    pub(crate) fn aside_look(&self, what: Aside) -> &std::sync::Arc<Look> {
        let asides = &self.read.asides;
        match what {
            Aside::Number(n) => asides.numbers.get(n).unwrap_or(&asides.text),
            Aside::Margin => &asides.margin,
            Aside::Broken(item) => self.broken(item).map_or(&asides.text, |broken| &broken.look),
        }
    }

    /// The same on as many lines as they need in a width.
    pub fn aside_in(&self, words: &str, what: Aside, width: f64, align: Align) -> (Measured, Vec<Line>) {
        let look = self.aside_look(what);
        let (indent_first, indent_start, indent_end) = (0.0, 0.0, 0.0);
        let look = Look { align, indent_first, indent_start, indent_end, ..(**look).clone() }.into();
        let mut ready = Ready::new(std::sync::Arc::clone(&look));
        ready.words(words, &look, 0);
        let set = Measured::new(ready.done());
        let rooms = [Room { x: 0.0, width }];
        let want = Want {
            start: 0,
            first: Some(0.0),
            beside: (0.0, 0.0),
            carry: Default::default(),
            rooms: &rooms,
            followed: &[],
            whole: &[],
            stop: None,
            more: 0,
        };
        let lines = set.lines(&want).to_vec();
        (set, lines)
    }

    /// Where the numbers of a line stand, where a numbering may have any there: what the text has of the width, and the
    /// paragraph in it.
    fn numbers(&self, of: Of, line: &Line, column: (f64, f64), paragraph: (f64, f64), on: bool) -> Option<Stands> {
        source::as_read(self, of).filter(|text| text.numbered)?;
        let up = self.block(of).under_numbers(line);
        let (from, next, first, last) = (line.start, line.next, line.start == 0, line.end_of_paragraph);
        // An initial has the letters before the first line.
        let first = first || self.initial(of).is_some_and(|initial| line.start <= initial.rest);
        Some(Stands::Numbers(Numbers { column, paragraph, from, next, first, last, on, up, at_left: false }))
    }

    /// How high the line is that the numbers of a numbering have over the lines of a text, with the room under them.
    pub(crate) fn height_above(&self, of: Of, n: usize) -> Option<f64> {
        source::as_read(self, of)?.above.iter().find(|above| above.n == n).map(|above| above.height)
    }

    /// Puts what stands beside a line where it stands: where its numbers are to be, and what the writer put in the margin
    /// across from them.
    fn put_asides(&self, row: &Row, line: &Line, space: &Space, beneath: &mut Beneath, out: &mut Vec<Put>) {
        let look = self.look(row.of);
        let pad = &self.block(row.of).pad;
        let (before, after) = (look.indent_start + pad.start, look.indent_end + pad.end);
        let paragraph = (row.x + before, (row.width - before - after).max(0.0));
        if let Some(what) = self.numbers(row.of, line, row.column, paragraph, row.on) {
            out.push(Put { of: row.of, x: 0.0, y: row.y, what });
        }
        let Of::Item(item) = row.of else { return };
        let What::Text(text) = &self.read.items[item].what else { return };
        let (from, whole) = row.column;
        let first = row.from_start && row.nth == 0;
        let here =
            |b: &&Beside| (first && b.at < line.start) || (line.start..line.next.max(line.start + 1)).contains(&b.at);
        for of in text.beside.iter().filter(here) {
            let is_left = match of.side {
                NumberPosition::Inner => !space.at_left,
                NumberPosition::Outer => space.at_left,
                side => side == NumberPosition::Left,
            };
            let set = self.aside(&of.margin, Aside::Margin);
            let look = &set.set.ready.look;
            let (at, room) = (usize::from(!is_left), look.sign_room);
            // Words that are longer than the margin is wide stand on more lines than one.
            let margin = space.margins[at] - room - EDGE;
            let many = set.width > margin && margin > look.size * NARROW;
            let width = if many { margin } else { set.width };
            let align = if is_left { Align::End } else { Align::Start };
            let x = if is_left { from - room - width } else { from + whole + room };
            let width = many.then_some(width);
            // Under those of the lines before it.
            let reach = letters::reach(look);
            let y = row.y.max(beneath[at] + reach.0);
            let lines = width.map_or(1, |width| self.aside_in(&of.margin, Aside::Margin, width, align).1.len());
            beneath[at] = y + (lines.max(1) - 1) as f64 * look.line_spacing + reach.1;
            let words = of.margin.clone();
            out.push(Put { of: row.of, x, y, what: Stands::Aside { words, what: Aside::Margin, width, align } });
        }
    }

    /// Puts what a row holds where it stands.
    fn put(&self, row: &Row, space: &Space, beneath: &mut Beneath, out: &mut Vec<Put>) {
        let block = self.block(row.of);
        let look = &block.look;
        let put = |x: f64, y: f64, what: Stands| Put { of: row.of, x: row.x + x, y, what };
        let begins = look.indent_start + block.pad.start + row.shift;
        // What begins on the line of another has its sign there.
        let x = row.line.filter(|_| row.on).map_or(begins, |line| line.room.x);
        let first = row.from_start && row.nth == 0;
        match &block.kind {
            Kind::Text(paragraph) => {
                let Paragraph { sign, initial, .. } = &**paragraph;
                if let Some(sign) = sign.as_ref().filter(|_| first) {
                    out.push(put(x - look.sign_room - sign.width, row.y, Stands::Sign));
                }
                if let Some(initial) = initial.as_ref().filter(|_| first) {
                    let (y, scale) = (self.apart(row.of, space), self.enlarged(row.of, space));
                    let y = row.y + (initial.lines - 1) as f64 * y;
                    out.push(put(x + initial.shift * scale, y, Stands::Initial { scale }));
                }
                if let Some(line) = row.line {
                    out.push(put(line.room.x, row.y, Stands::Line(line)));
                    self.put_asides(row, &line, space, beneath, out);
                }
            }
            Kind::Whole { align, .. } => {
                let Some((frame, broken, scale)) = self.formula_in(row.of, row.width) else { return };
                let under = row.y + frame.descent().to_pt() * scale;
                self.put_with_formula(row, (row.y - frame.ascent().to_pt() * scale, under), space, out);
                let left = row.width - x - look.indent_end - block.pad.end - frame.width().to_pt() * scale;
                // It keeps clear of what stands beside it, at the one side or the other.
                let takes = self.beside_formula(row.of);
                let (least, most) = if look.sign_first { (takes, left) } else { (0.0, left - takes) };
                let by = match align {
                    Align::Middle => (left / 2.0).min(most).max(least),
                    Align::End | Align::Outer => most.max(least),
                    Align::Start | Align::Justified => least,
                };
                out.push(put(x + by, row.y, Stands::Whole { scale, broken }));
            }
            Kind::Hung { .. } => {
                let part = row.part.map(|part| (part.from, part.to));
                let wall = Wall { width: row.column.1, most: row.most, part, only: row.shot, ..Wall::default() };
                let hung = self.hung(row.of.item(), &wall);
                if let Some(room) = &row.quarter {
                    out.extend(self.in_its_quarter(row.of.item(), hung, room));
                    return;
                }
                let top = row.y - if part.is_some() { hung.height } else { row.up };
                for of in hung.things {
                    let (x, y) = (row.x + of.x, top + of.y);
                    // What stands beside the lines of a caption or a cell stands beside the column that the thing is in.
                    let column = (row.column.0 - x, row.column.1);
                    let what = match of.what {
                        Stands::Numbers(line) => Stands::Numbers(Numbers { column, ..line }),
                        what => what,
                    };
                    if let (Of::Cell { .. }, Stands::Line(line)) = (of.of, &what) {
                        let numbers = self.numbers(of.of, line, column, (0.0, line.room.width), false);
                        out.extend(numbers.map(|what| Put { of: of.of, x, y, what }));
                    }
                    out.push(Put { of: of.of, x, y, what });
                }
            }
            Kind::Break(_) | Kind::Opening(_) | Kind::Nothing => {}
        }
    }
}
