//! Pictures as they stand, and tables: one alone or several beside each
//! other, and formulas among them, each with what is said of it, as wide as
//! they are to be, and the pictures no higher than there is room for.
//!
//! How they stand in the text is said by the style `figure`, as a paragraph's
//! is, with the few settings that only a picture has (`standing.rs`). In a box
//! of a page a picture is as wide as the box, and as high as that where the
//! box says how high it is.

use super::blocks::{Hanging, Kind, Shot};
use super::flow::{Flow, Of, Put, Row, Space, Stands};
use super::lines::Bounds;
use super::table::{Cut, Grid, Set, Width};
use crate::read::picture::Framed;
use crate::read::settings::{Align, Pad};
use crate::read::shapes::{Around, Outline, Shape, turned, turned_size};
use crate::read::sheet::Rect;
use crate::read::standing::{CaptionAt, OwnWidth, Standing, TALL};

/// The least a caption is given, in parts of the size of its letters, where its picture is narrower.
const CAPTION: f64 = 12.0;
/// Where one of several beside each other is asked to be wider than there is room for, each of the others keeps
/// so much of the room at the least, or an even share where that is less.
const LEAST_BESIDE: f64 = 0.1;
/// No picture is made lower than this, whatever is said of its height.
const LEAST: f64 = 4.0;
/// A picture that is turned keeps so much of its width at the least where its height is said, if it is not all but on its side.
const NARROW: f64 = 0.2;
/// The most of the column that a picture takes which its caption stands beside.
const WITH_CAPTION: f64 = 0.6;
/// A table is made no smaller to fit than so many times as large as it is.
const LEAST_TABLE: f64 = 0.25;

impl Standing {
    /// The text goes beside it.
    pub fn has_text_beside(&self) -> bool {
        self.around != Around::None
    }

    /// What is said of it stands over it.
    pub fn has_caption_over(&self) -> bool {
        self.caption_at == CaptionAt::Over
    }

    /// How wide a picture is that takes so much of the width of a page, and how
    /// high in parts of that: by its own shape, or so high as it is said to be.
    /// Where it is turned its height too takes some of the width, and it never
    /// takes more of that than there is room for.
    fn size(&self, tall: f64, share: f64, turn: f64, (room, fits): (f64, bool)) -> (f64, f64) {
        let width = share / turned_size(1.0, tall, turn).0;
        let more = self.more.get("height").copied().unwrap_or(0.0);
        if self.height.is_none() && more == 0.0 {
            return (width, tall);
        }
        let high = (self.height.unwrap_or(width * tall) + more).max(LEAST);
        let (across, up) = turned_size(1.0, 0.0, turn);
        let left = (share - high * up) / across;
        // On its side, or nearly, its width is nothing that the page decides.
        let own = if turn != 0.0 && across > NARROW && left > width * NARROW { left } else { width };
        let less = if fits { (room / (own * across + high * up)).min(1.0) } else { 1.0 };
        (own * less, high / own.max(0.01))
    }
}

impl OwnWidth {
    /// How wide that comes to, where it would else be so wide, of a text so wide.
    fn in_room(self, usual: f64, text: f64) -> f64 {
        self.width.or(self.wide.map(|wide| wide * text)).unwrap_or(usual) + self.more
    }
}

/// The room that pictures are given.
#[derive(Debug, Clone, Default)]
pub(super) struct Wall {
    pub width: f64,
    /// They are made less where they would else be higher than this.
    pub most: f64,
    /// They are in a box of their own, as wide as that; and this high, where it is said.
    pub boxed: Option<Option<f64>>,
    /// How a picture stands in the box; and what is round of its corners, in the text too.
    pub framed: Framed,
    /// No more than this of a table, from a place in it up to another.
    pub part: Option<(Cut, Cut)>,
    /// Of several beside each other, only this one, set as it would be by itself.
    pub only: Option<usize>,
}

/// Pictures with what is said of them, from their top left corner.
#[derive(Debug, Clone, Default)]
pub(super) struct Hung {
    pub things: Vec<Put>,
    pub width: f64,
    pub height: f64,
}

impl Hung {
    fn add(&mut self, other: Hung, x: f64, y: f64) {
        self.things.extend(other.things.into_iter().map(|put| Put { x: put.x + x, y: put.y + y, ..put }));
        self.width = self.width.max(x + other.width);
        self.height = self.height.max(y + other.height);
    }
}

/// What stands with something that is hung: the paragraphs that go along with it.
#[derive(Debug, Default)]
struct With {
    /// Over it, one after another, and under it.
    over: Vec<Of>,
    under: Vec<Of>,
    /// At its side, or on it.
    aside: Vec<Of>,
    on: bool,
}

impl With {
    fn all(&self) -> impl Iterator<Item = &Of> {
        self.over.iter().chain(&self.aside).chain(&self.under)
    }

    fn is_none(&self) -> bool {
        self.all().next().is_none()
    }
}

impl Flow {
    /// How what is hung stands where a thing is; nothing for any other thing.
    pub(super) fn standing(&self, item: usize) -> Option<&Standing> {
        match &self.block(Of::Item(item)).kind {
            Kind::Hung { stands, .. } => Some(stands),
            _ => None,
        }
    }

    /// What goes along with one of the things that are hung where a thing is, before it in the text and after it. What
    /// goes along with several goes with all of them (`about_all`).
    fn kept_with(&self, item: usize, nth: usize) -> (Vec<Of>, Vec<Of>) {
        let (block, shots) = (self.block(Of::Item(item)), self.shots(item));
        let (from, thing, to) = shots.get(nth).map_or((0, 0, 0), |shot| shot.kept);
        // One that stands alone has what is about all of it too.
        let (about_before, about) = if shots.len() == 1 { (block.kept_before, block.kept_about) } else { (0, 0) };
        let kept = |of: std::ops::Range<usize>, more: std::ops::Range<usize>| {
            of.chain(more).map(|nth| Of::Kept { item, nth }).collect()
        };
        (kept(0..about_before, from..thing), kept(thing..to, about_before..about))
    }

    /// What stands with one of the things that are hung where a thing is. Its caption stands where that is said to,
    /// which is what comes after an image or a formula, and what comes before a table; what stands at the other side of
    /// it in the text does so here too.
    fn standing_with(&self, item: usize, nth: usize, stands: &Standing) -> With {
        let (before, after) = self.kept_with(item, nth);
        if self.grid_of(Of::Picture { item, nth }).is_some() {
            return match stands.caption_at {
                CaptionAt::Under => With { under: [before, after].concat(), ..With::default() },
                _ => With { over: before, under: after, ..With::default() },
            };
        }
        match stands.caption_at {
            CaptionAt::Over => With { over: [before, after].concat(), ..With::default() },
            // There is no room for it between those that stand beside each other.
            CaptionAt::Beside if self.shots(item).len() == 1 => With { over: before, aside: after, ..With::default() },
            CaptionAt::On => With { over: before, aside: after, on: true, ..With::default() },
            _ => With { over: before, under: after, ..With::default() },
        }
    }

    /// Whether what goes along with a table stands under it.
    pub(super) fn is_said_under(&self, of: Of) -> bool {
        let Of::Kept { item, nth } = of else { return false };
        let of_shot = self.shot_of_kept(item, nth).unwrap_or(0);
        self.standing(item).is_some_and(|stands| self.standing_with(item, of_shot, stands).under.contains(&of))
    }

    /// What stands beside a formula at its height, as its number: the first of what goes along with it after it, where
    /// that is said to stand so.
    pub(super) fn kept_beside(&self, of: Of) -> Option<Of> {
        let (Of::Item(item), block) = (of, self.block(of)) else { return None };
        match &block.kind {
            Kind::Whole { caption: (CaptionAt::Beside, _), .. } if block.kept_before < block.kept.len() => {
                Some(Of::Kept { item, nth: block.kept_before })
            }
            _ => None,
        }
    }

    /// How wide a paragraph is on one line.
    pub(super) fn width_of(&self, of: Of) -> f64 {
        let (look, pad) = (self.look(of), self.block(of).pad);
        let own = self.text(of).map_or(0.0, |text| text.wants().1);
        own + look.indent_start + look.indent_end + pad.start + pad.end + 0.1
    }

    /// What goes along with a formula and stands over it, and under it.
    fn about(&self, of: Of) -> (Vec<Of>, Vec<Of>, f64) {
        let (Of::Item(item), block) = (of, self.block(of)) else { return Default::default() };
        let Kind::Whole { caption: (at, room), .. } = block.kind else { return Default::default() };
        let beside = self.kept_beside(of);
        let kept = |of: std::ops::Range<usize>| {
            of.map(|nth| Of::Kept { item, nth }).filter(|of| Some(*of) != beside).collect::<Vec<_>>()
        };
        let (before, after) = (kept(0..block.kept_before), kept(block.kept_before..block.kept.len()));
        match at {
            CaptionAt::Over => ([before, after].concat(), Vec::new(), room),
            _ => (before, after, room),
        }
    }

    /// How much of the height those take of a formula in a room so wide, with the room between them and it.
    pub(super) fn about_formula(&self, of: Of, width: f64) -> [f64; 2] {
        let (over, under, room) = self.about(of);
        [over, under].map(|all| if all.is_empty() { 0.0 } else { self.stack(&all, width).1 + room })
    }

    /// Puts what goes along with a formula where it stands: beside it, over its `top` and under its `foot`.
    pub(super) fn put_with_formula(&self, row: &Row, (top, foot): (f64, f64), space: &Space, out: &mut Vec<Put>) {
        if self.block(row.of).kept_about == 0 {
            return;
        }
        let put = |rows: Vec<Row>, x: f64, y: f64, out: &mut Vec<Put>| {
            let rows: Vec<Row> = rows.into_iter().map(|of| Row { x: of.x + x, y: of.y + y, ..of }).collect();
            self.put_all(&rows, space, out);
        };
        if let Some(beside) = self.kept_beside(row.of) {
            let (look, pad) = (self.look(row.of), self.block(row.of).pad);
            let wide = self.width_of(beside);
            let (rows, _) = self.said(beside, wide);
            let x = match look.sign_first {
                true => look.indent_start + pad.start,
                false => row.width - look.indent_end - pad.end - wide,
            };
            // Its letters stand where those of the formula do.
            let y = row.y - rows.first().map_or(0.0, |first| first.y);
            put(rows, row.x + x, y, out);
        }
        let (over, under, room) = self.about(row.of);
        let (over, high) = self.stack(&over, row.width);
        put(over, row.x, top - room - high, out);
        put(self.stack(&under, row.width).0, row.x, foot + room, out);
    }

    /// Paragraphs one after another in lines so wide, and how high they are together.
    fn stack(&self, all: &[Of], width: f64) -> (Vec<Row>, f64) {
        let (mut rows, mut high): (Vec<Row>, f64) = (Vec::new(), 0.0);
        for (n, &of) in all.iter().enumerate() {
            let from = high + n.checked_sub(1).map_or(0.0, |last| self.between(all[last], of));
            let (own, takes) = self.said(of, width);
            rows.extend(own.into_iter().map(|row| Row { y: row.y + from, bottom: row.bottom + from, ..row }));
            high = from + takes;
        }
        (rows, high)
    }

    /// The least width that what stands with something is given, where that is narrower, in a room so wide.
    fn least_beside(&self, with: &With, room: f64) -> f64 {
        with.all().map(|of| self.look(*of).size * CAPTION).fold(0.0, f64::max).min(room)
    }

    /// What is hung where a thing is, in a room.
    pub(super) fn hung(&self, item: usize, wall: &Wall) -> Hung {
        let block = self.block(Of::Item(item));
        let Kind::Hung { all, stands, .. } = &block.kind else { return Hung::default() };
        let look = &block.look;
        if wall.boxed.is_some() {
            let one = |shot: &Shot| {
                let with = self.standing_with(item, 0, stands);
                self.one(Of::Picture { item, nth: 0 }, shot, stands, with, wall, wall.width)
            };
            return all.first().map_or_else(Hung::default, one);
        }
        let pad = Pad::of(look);
        let sides = pad.start + pad.end;
        let within = Wall {
            width: (wall.width - look.indent_start - look.indent_end - sides).max(1.0),
            most: (wall.most - pad.top - pad.foot).max(1.0),
            framed: Framed { corners: look.corners, ..Framed::default() },
            boxed: None,
            part: wall.part,
            only: None,
        };
        let mut pictures = Hung::default();
        // A formula keeps as much room for its caption beside it at either side.
        let beside = |nth: usize| match all[nth].what {
            Hanging::Formula { caption: (CaptionAt::Beside, _), .. } => {
                let caption = self.kept_with(item, nth).1.first().copied();
                caption.map_or(0.0, |of| 2.0 * (self.width_of(of) + stands.apart))
            }
            _ => 0.0,
        };
        let shares = shares(all, stands, within.width, &beside);
        let only = |nth: usize| wall.only.is_none_or(|only| only == nth);
        for (nth, (shot, share)) in all.iter().zip(shares).enumerate().filter(|(nth, _)| only(*nth)) {
            // One of several that is set by itself is as it would be alone.
            let alone = all.len() == 1 || wall.only.is_some();
            let x = if nth == 0 || wall.only.is_some() { 0.0 } else { pictures.width + stands.apart };
            // Where one before it takes more than its share, as a table that can be no narrower, it has what is left.
            let left = (within.width - x).max(1.0);
            let share = match wall.only {
                Some(_) => within.width,
                None if share > left + 0.01 => left,
                None => share,
            };
            let room = if alone { within.width } else { share };
            let one = match &shot.what {
                Hanging::Picture(_) => {
                    let with = self.standing_with(item, nth, stands);
                    let wall = Wall { width: room, ..within.clone() };
                    self.one(Of::Picture { item, nth }, shot, stands, with, &wall, share)
                }
                Hanging::Table(grid) => {
                    let said = (!alone && (shot.wide.is_some() || shot.own.is_some())).then_some(share);
                    let most = within.most;
                    let width = if alone {
                        table_width(shot, stands, (room, most))
                    } else {
                        Width { room, said, more: 0.0, most }
                    };
                    let part = within.part.filter(|_| alone);
                    // Made smaller to fit only where it is said to be, and stands whole and by itself.
                    let fits = (alone && part.is_none() && self.look(Of::Item(item)).fits).then_some(within.most);
                    self.one_table((item, nth), grid, stands, &width, (part, fits))
                }
                Hanging::Formula { frame, caption, first, .. } => {
                    self.one_formula((item, nth), frame, *caption, *first, share)
                }
                Hanging::Words => {
                    let mut things = Vec::new();
                    let (rows, high) = shot
                        .caption
                        .as_ref()
                        .map_or_else(Default::default, |_| self.said(Of::Caption { item, nth }, share));
                    self.put_all(&rows, &Space { width: share, height: high, ..Space::default() }, &mut things);
                    let words = Hung { things, width: share, height: high };
                    self.with_about(words, self.kept_with(item, nth), stands.caption_room, share)
                }
            };
            pictures.add(one, x, 0.0);
        }
        // What goes along with several stands over all of them, or under them: with the first of them where that begins, and
        // with the last where that ends, where each is set by itself.
        if all.len() > 1 && block.kept_about > 0 {
            let begins = within.part.is_none_or(|(from, _)| from == Cut::default());
            let ends = |shot: &Shot| match (&shot.what, within.part) {
                (Hanging::Table(grid), Some((_, to))) => {
                    to == self.set_table(item, grid, &table_width(shot, stands, (within.width, f64::INFINITY))).end()
                }
                _ => true,
            };
            let first = wall.only.is_none_or(|only| only == 0 && begins);
            let last = wall.only.is_none_or(|only| only + 1 == all.len() && ends(&all[only]));
            let wide = self.wide_about_all(item, pictures.width, within.width);
            let [over, under] = self.about_all(item, stands);
            for (of, there, is_over) in [(over, first, true), (under, last, false)] {
                if of.is_empty() || !there {
                    continue;
                }
                let (rows, high) = self.stack(&of, wide);
                let mut said = Hung { width: wide, height: high, ..Hung::default() };
                self.put_all(&rows, &Space { width: wide, height: high, ..Space::default() }, &mut said.things);
                if is_over {
                    let before = std::mem::replace(&mut pictures, said);
                    pictures.add(before, 0.0, high + stands.caption_room);
                } else {
                    let y = pictures.height + stands.caption_room;
                    pictures.add(said, 0.0, y);
                }
            }
        }
        self.on_its_ground(Of::Item(item), pictures)
    }

    /// What is hung on the ground of its own that it has, or within the lines about it, with the room that is there.
    fn on_its_ground(&self, of: Of, hung: Hung) -> Hung {
        let look = self.look(of);
        let pad = Pad::of(look);
        let mut out = Hung::default();
        let (width, height) = (hung.width + pad.start + pad.end, hung.height + pad.top + pad.foot);
        if look.ground.is_some() || look.border.is_some() {
            let (begins, ends) = (true, true);
            // In a cell it is over what is behind that.
            let what = match of {
                Of::Cell { .. } => Stands::Panel { width, height, look: self.block(of).look.clone(), begins, ends },
                _ => Stands::Ground { width, height, begins, ends },
            };
            out.things.push(Put { of, x: 0.0, y: 0.0, what });
        }
        out.add(hung, pad.start, pad.top);
        (out.width, out.height) = (width, height);
        out
    }

    /// An image in a cell of a table in a room so wide and at the most so high, no wider than that, with the paragraphs
    /// there that go along with it: so many right before it, and so many right after it.
    pub(super) fn in_its_cell(&self, of: Of, (before, after): (usize, usize), (width, most): (f64, f64)) -> Hung {
        let (Of::Cell { item, nth }, Kind::Hung { all, stands, .. }) = (of, &self.block(of).kind) else {
            return Hung::default();
        };
        let Some(shot) = all.first() else { return Hung::default() };
        let look = self.look(of);
        let pad = Pad::of(look);
        let (indents, sides) = (look.indent_start + look.indent_end, pad.start + pad.end);
        let room = (width - indents - sides).max(1.0);
        let kept = |of: std::ops::Range<usize>| of.map(|nth| Of::Cell { item, nth }).collect::<Vec<_>>();
        let (before, after) = (kept(nth - before..nth), kept(nth + 1..nth + 1 + after));
        let with = match stands.caption_at {
            CaptionAt::Over => With { over: [before, after].concat(), ..With::default() },
            CaptionAt::On => With { over: before, aside: after, on: true, ..With::default() },
            // A cell is too narrow for it beside the image.
            _ => With { over: before, under: after, ..With::default() },
        };
        let share = shares(all, stands, room, &|_| 0.0)[0];
        let framed = Framed { corners: look.corners, ..Framed::default() };
        let wall = Wall { width: room, most: most - pad.top - pad.foot, framed, ..Wall::default() };
        let mut out = self.on_its_ground(of, self.one(of, shot, stands, with, &wall, share));
        let free = (width - indents - out.width).max(0.0);
        let x = look.indent_start
            + match look.align {
                Align::Middle => free / 2.0,
                Align::End => free,
                Align::Start | Align::Justified => 0.0,
            };
        out.things.iter_mut().for_each(|put| put.x += x);
        out
    }

    /// A formula that stands beside others, in a share of the room so wide, with what goes along with it: its caption
    /// beside it, as its number, at the side of its share, or before it; or over it, or under it.
    fn one_formula(
        &self,
        (item, nth): (usize, usize),
        frame: &typst::layout::Frame,
        (at, room): (CaptionAt, f64),
        first: bool,
        share: f64,
    ) -> Hung {
        let (before, mut after) = self.kept_with(item, nth);
        let beside = (at == CaptionAt::Beside && !after.is_empty()).then(|| after.remove(0));
        let own = beside.map(|of| (of, self.width_of(of)));
        let takes = own.map_or(0.0, |(_, wide)| wide + room);
        let scale = ((share - takes) / frame.width().to_pt().max(0.01)).clamp(0.2, 1.0);
        let (wide, up) = (frame.width().to_pt() * scale, frame.ascent().to_pt() * scale);
        let x = if first { takes } else { 0.0 };
        let of = Of::Picture { item, nth };
        let mut things = vec![Put { of, x, y: up, what: Stands::Whole { scale, broken: None } }];
        let (mut width, height) = (x + wide, frame.height().to_pt() * scale);
        if let Some((of, own)) = own {
            let end = (share - own).max(wide + room);
            let (rows, _) = self.said(of, own);
            // Its letters stand where those of the formula do.
            let (x, y) = (if first { 0.0 } else { end }, up - rows.first().map_or(0.0, |first| first.y));
            let rows: Vec<Row> = rows.into_iter().map(|row| Row { x: row.x + x, y: row.y + y, ..row }).collect();
            self.put_all(&rows, &Space { width: share, height, ..Space::default() }, &mut things);
            width = width.max(x + own);
        }
        let about = if at == CaptionAt::Over { ([before, after].concat(), Vec::new()) } else { (before, after) };
        self.with_about(Hung { things, width, height }, about, room, share)
    }

    /// Something that is hung with paragraphs over it and under it, in lines so wide.
    fn with_about(&self, hung: Hung, (over, under): (Vec<Of>, Vec<Of>), room: f64, width: f64) -> Hung {
        let mut out = Hung::default();
        let stacked = |all: &[Of]| {
            let (rows, height) = self.stack(all, width);
            let mut things = Vec::new();
            self.put_all(&rows, &Space { width, height, ..Space::default() }, &mut things);
            Hung { things, width, height }
        };
        if !over.is_empty() {
            out.add(stacked(&over), 0.0, 0.0);
            out.height += room;
        }
        let from = out.height;
        out.add(hung, 0.0, from);
        if !under.is_empty() {
            let from = out.height + room;
            out.add(stacked(&under), 0.0, from);
        }
        out
    }

    /// A table in a width with what is said of it, or as much as stands in a part of it. Where it is to be made smaller
    /// to fit a room so high (`fits`), one that is too wide for its words, or too high, is made smaller with its letters,
    /// as a picture is; else its columns give way, and one that is too high is divided.
    fn one_table(
        &self,
        (item, nth): (usize, usize),
        grid: &Grid,
        stands: &Standing,
        width: &Width,
        (part, fits): (Option<(Cut, Cut)>, Option<f64>),
    ) -> Hung {
        // Too wide for the longest words of its columns: set as wide as those need, and made smaller to its room.
        let least = grid.least();
        let mut scale = match fits {
            Some(_) if least > width.room + 0.01 => (width.room / least).max(LEAST_TABLE),
            _ => 1.0,
        };
        // One that is made smaller to fit is that with the images in it.
        let most = if fits.is_some() { f64::INFINITY } else { width.most };
        let said = width.said.map(|said| said / scale);
        let width = Width { room: width.room / scale, said, more: width.more / scale, most };
        let set = self.set_to_fit(item, grid, &width, self.about_table((item, nth), stands, width.room));
        let (from, to) = part.unwrap_or((Cut::default(), set.end()));
        // What is said over it stands where it begins, and what is said under it where it ends.
        let (begins, ends) = (from == Cut::default(), to == set.end());
        let mut things = Vec::new();
        let high = self.put_table(Of::Picture { item, nth }, grid, &set, (from, to), &mut things);
        let room = width.room * scale;
        let said_of = |scale: f64| self.said_of_table((item, nth), stands, set.width * scale, room);
        let takes = |here: bool, (rows, high): &(Vec<Row>, f64)| {
            if here && !rows.is_empty() { high + stands.caption_room } else { 0.0 }
        };
        let (mut over, mut under, mut wide) = said_of(scale);
        // Too high for its room with what is said of it: made smaller to that, where it does not come too small.
        // What is said of it is set anew as wide as it then is, and may take more lines: so it is made smaller again.
        if let Some(most) = fits {
            for _ in 0..3 {
                let free = most - takes(begins, &over) - takes(ends, &under);
                if high * scale <= free + 0.01 || free / high < LEAST_TABLE {
                    break;
                }
                scale = free / high;
                (over, under, wide) = said_of(scale);
            }
        }
        let (above, below) = (takes(begins, &over), takes(ends, &under));
        let (table_wide, high) = (set.width * scale, high * scale);
        if scale < 1.0 {
            let what = Stands::Scaled { scale, width: table_wide, height: high, things: things.into() };
            things = vec![Put { of: Of::Picture { item, nth }, x: 0.0, y: 0.0, what }];
        }
        // Where what is said of it is wider, it stands in that as it does in the text.
        let x = match self.look(Of::Item(item)).align {
            Align::Middle => (wide - table_wide) / 2.0,
            Align::End => wide - table_wide,
            Align::Start | Align::Justified => 0.0,
        };
        things.iter_mut().for_each(|put| (put.x, put.y) = (put.x + x, put.y + above));
        let height = above + high + below;
        for (here, rows, down) in [(begins, over.0, 0.0), (ends, under.0, above + high + stands.caption_room)] {
            if here && !rows.is_empty() {
                let rows: Vec<Row> = rows.into_iter().map(|row| Row { y: row.y + down, ..row }).collect();
                self.put_all(&rows, &Space { width: wide, height, ..Space::default() }, &mut things);
            }
        }
        Hung { things, width: wide, height }
    }

    /// What is said over a table so wide in lines, and how high they are, and the same of what is said under it; and how
    /// wide all of it is together.
    fn said_of_table(
        &self,
        (item, nth): (usize, usize),
        stands: &Standing,
        table: f64,
        room: f64,
    ) -> (Said, Said, f64) {
        let with = self.standing_with(item, nth, stands);
        if with.is_none() {
            return (Default::default(), Default::default(), table);
        }
        let wide = table.max(self.least_beside(&with, room));
        (self.stack(&with.over, wide), self.stack(&with.under, wide), wide)
    }

    /// How much of the height is taken by what is said over a table and under it, in a room so wide, where the table is so
    /// wide.
    fn about_table(&self, of: (usize, usize), stands: &Standing, room: f64) -> impl Fn(f64) -> f64 {
        move |table: f64| {
            let (over, under, _) = self.said_of_table(of, stands, table, room);
            let takes = |(rows, high): Said| if rows.is_empty() { 0.0 } else { high + stands.caption_room };
            takes(over) + takes(under)
        }
    }

    /// How a table stands that is divided, in a room so wide, where a page has so much of the height: the table in
    /// its width, and what stands over it where it begins, under it where it
    /// ends, and about any part of it.
    pub(super) fn divided_in(
        &self,
        item: usize,
        shot: Option<usize>,
        (room, most): (f64, f64),
    ) -> Option<(&Grid, std::sync::Arc<Set>, [f64; 4])> {
        let grid = self.grid_in(item, shot)?;
        let Kind::Hung { all, stands, .. } = &self.block(Of::Item(item)).kind else { return None };
        let nth = shot.unwrap_or(0);
        let look = self.look(Of::Item(item));
        let pad = Pad::of(look);
        let room = (room - look.indent_start - look.indent_end - pad.start - pad.end).max(1.0);
        let width = table_width(&all[nth], stands, (room, (most - pad.top - pad.foot).max(1.0)));
        let set = self.set_to_fit(item, grid, &width, self.about_table((item, nth), stands, room));
        let (over, under, wide) = self.said_of_table((item, nth), stands, set.width, room);
        let takes = |(rows, high): Said| if rows.is_empty() { 0.0 } else { high + stands.caption_room };
        let (mut over, mut under) = (takes(over), takes(under));
        // What goes along with all that it stands beside stands over the first of them, and under the last.
        if all.len() > 1 {
            let wide = self.wide_about_all(item, wide, room);
            let [before, after] = self.about_all(item, stands);
            over += if nth == 0 { takes(self.stack(&before, wide)) } else { 0.0 };
            under += if nth + 1 == all.len() { takes(self.stack(&after, wide)) } else { 0.0 };
        }
        Some((grid, set, [over, under, pad.top, pad.foot]))
    }

    /// What goes along with several that stand beside each other, over all of them and under them.
    fn about_all(&self, item: usize, stands: &Standing) -> [Vec<Of>; 2] {
        let block = self.block(Of::Item(item));
        let kept = |of: std::ops::Range<usize>| of.map(|nth| Of::Kept { item, nth }).collect::<Vec<_>>();
        let (before, after) = (kept(0..block.kept_before), kept(block.kept_before..block.kept_about));
        match stands.caption_at {
            CaptionAt::Over => [[before, after].concat(), Vec::new()],
            _ => [before, after],
        }
    }

    /// How wide that is, where they are so wide in a room.
    fn wide_about_all(&self, item: usize, wide: f64, room: f64) -> f64 {
        wide.max(self.look(Of::Item(item)).size * CAPTION).min(room)
    }

    /// One picture with what is said of it: `share` is how wide it is to be, in a room that may be wider.
    fn one(&self, of: Of, shot: &Shot, stands: &Standing, with: With, wall: &Wall, share: f64) -> Hung {
        // What is seen of it, and in what it is cut to, is said of each by itself.
        let its = shot.stands.as_deref().unwrap_or(stands);
        let high = wall.boxed.flatten();
        let turn = if wall.boxed.is_some() { 0.0 } else { its.turn };
        let gap = if with.is_none() { 0.0 } else { stands.caption_room };
        let is_beside = !with.on && !with.aside.is_empty();
        let room = wall.width;
        // The column of the picture with what stands over it and under it leaves room for what stands beside it.
        let most = if is_beside { room * WITH_CAPTION } else { room };
        let least = self.least_beside(&with, room).min(most);
        let look = self.look(of);
        // Made smaller to the room where it stands only where it is said to be (*Make smaller to fit*): else it has its
        // own size, also where that is past its box.
        let (right, fits) = (look.align == Align::End, look.fits);
        let share = if is_beside { share.min(most) } else { share };
        let tall = tall(shot);
        let (mut width, tall) = if high.is_some() { (share, tall) } else { its.size(tall, share, turn, (room, fits)) };
        // What one that is a point wide takes of the page when it is turned.
        let (bw, bh) = turned_size(1.0, tall, turn);
        let whole = width;
        // How wide it is with what stands over it and under it.
        let all_of = |width: f64| match with.over.is_empty() && with.under.is_empty() {
            true => width * bw,
            false => (width * bw).max(least),
        };
        let beside = |width: f64| (room - all_of(width) - gap).max(1.0);
        // What stands over it, at its side or on it, and under it, where it is so wide.
        let said = |width: f64| {
            let wide = (width * bw).max(least);
            let aside = if with.on { (width * bw - 2.0 * gap).max(1.0) } else { beside(width) };
            [self.stack(&with.over, wide), self.stack(&with.aside, aside), self.stack(&with.under, wide)]
        };
        let takes = |(rows, high): &(Vec<Row>, f64)| if rows.is_empty() { 0.0 } else { high + gap };
        let mut rows = said(width);
        // Its height with the caption: the less of it there is, the narrower the caption may be, and the higher.
        for _ in 0..4 {
            let free = wall.most - takes(&rows[0]) - takes(&rows[2]);
            if high.is_some() || !fits || width * bh <= free + 0.01 {
                break;
            }
            width = (free / bh).max(whole * 0.1);
            rows = said(width);
        }
        let (above, below) = (takes(&rows[0]), takes(&rows[2]));
        // What the picture takes as it stands, and what it is itself.
        let (wide, down) = match high {
            Some(high) => (width, (high - above - below).max(0.0)),
            None => (width * bw, width * bh),
        };
        let own = if turn == 0.0 { (wide, down) } else { (width, width * tall) };
        let [over, aside, under] = rows;
        let all = wide.max(all_of(width));
        let x = match look.align {
            Align::Middle => (all - wide) / 2.0,
            Align::End => all - wide,
            Align::Start | Align::Justified => 0.0,
        };
        let (mut px, py, mut left, mut all_wide, mut high_as) = (x, above, 0.0, all, down);
        let mut said_at: Vec<(Vec<Row>, f64, f64)> = Vec::new();
        if with.on {
            said_at.push((aside.0, x + gap, above + (down - gap - aside.1).max(0.0)));
        } else if is_beside {
            // At the side where there is room, and as high as the higher of the two.
            let cx = if right { 0.0 } else { all + gap };
            (all_wide, high_as) = (all + gap + beside(width), down.max(aside.1));
            left = if right { beside(width) + gap } else { 0.0 };
            px += left;
            said_at.push((aside.0, cx, above));
        }
        let all_down = above + high_as + below;
        said_at.push((over.0, left, 0.0));
        said_at.push((under.0, left, above + high_as + gap));
        let shape = if wall.boxed.is_some() { wall.framed.shape.clone() } else { its.shape.clone() };
        let (show, enlarged) = ((its.show_x, its.show_y), its.enlarged);
        let framed = Framed { turn, shape, show, enlarged, opacity: its.opacity, ..wall.framed.clone() };
        let what = Stands::Picture { width: own.0, height: own.1, framed };
        let (x, y) = (px + (wide - own.0) / 2.0, py + (down - own.1) / 2.0);
        let mut things = vec![Put { of, x, y, what }];
        let space = Space { width: all_wide, height: all_down, ..Space::default() };
        for (mut rows, x, y) in said_at.into_iter().filter(|(rows, ..)| !rows.is_empty()) {
            rows.iter_mut().for_each(|row| (row.x, row.y) = (row.x + x, row.y + y));
            self.put_all(&rows, &space, &mut things);
        }
        Hung { things, width: all_wide, height: all_down }
    }

    /// A paragraph that stands with something, in lines so wide, and how high they are.
    pub(super) fn said(&self, of: Of, width: f64) -> (Vec<Row>, f64) {
        let block = self.block(of);
        let lines = self.lines(of, Default::default(), width, Bounds::default());
        let (mut rows, mut y): (Vec<Row>, f64) = (Vec::with_capacity(lines.len()), 0.0);
        for (nth, line) in lines.iter().enumerate() {
            let (up, down, deep) = block.takes(Some(line));
            let up = if nth == 0 { block.reach.0 } else { up };
            let stands = Row { nth, count: lines.len(), width, y: y + up, up, down, line: Some(*line), ..Row::of(of) };
            rows.push(Row { bottom: y + up + deep, ..stands });
            y += up + down;
        }
        let high = rows.last().map_or(0.0, |r| r.y + r.down.min(block.reach.1));
        (rows, high)
    }

    /// What text is to keep clear of where pictures stand from a corner, and
    /// turned with them about a point by so much.
    pub(super) fn outlines(
        &self,
        things: &[Put],
        (x, y): (f64, f64),
        (around, away): (Around, f64),
        (about, turn): ((f64, f64), f64),
    ) -> Vec<Outline> {
        let mut out = Vec::new();
        for put in things {
            let (room, sides) = match &put.what {
                Stands::Picture { width, height, framed } => {
                    let room = Rect { x: x + put.x, y: y + put.y, width: *width, height: *height };
                    let shown = self.picture_of(put.of);
                    let own = around == Around::Shape && !framed.is_square(shown);
                    let turned = Framed { turn: framed.turn, ..Framed::default() };
                    let sides = match () {
                        () if own => Some(framed.sides(shown, &room)),
                        () if framed.turn != 0.0 => Some(turned.sides(None, &room)),
                        () => None,
                    };
                    (room, sides)
                }
                Stands::Line(line) => {
                    let reach = self.block(put.of).reach;
                    let (x, y) = (x + put.x, y + put.y - reach.0);
                    (Rect { x, y, width: line.room.width, height: reach.0 + reach.1 }, None)
                }
                Stands::Ground { width, height, .. }
                | Stands::Table { width, height, .. }
                | Stands::Scaled { width, height, .. } => {
                    (Rect { x: x + put.x, y: y + put.y, width: *width, height: *height }, None)
                }
                _ => continue,
            };
            out.push(match sides {
                None if turn == 0.0 => Outline::square(&room, away),
                sides => {
                    let mut sides = sides.unwrap_or_else(|| Shape::Square.sides(&room));
                    turned(sides.as_flattened_mut(), about, turn);
                    Outline::of(&sides, away)
                }
            });
        }
        let whole = |out: &[Outline]| out.iter().map(|o| o.room).reduce(|a, b| a.with(&b));
        match (around, whole(&out)) {
            (Around::None, Some(room)) => vec![Outline::across(&room, 0.0)],
            (Around::Square, Some(room)) => vec![Outline::square(&room, 0.0)],
            _ => out,
        }
    }
}

/// Lines that are said about something, and how high they are together.
type Said = (Vec<Row>, f64);

/// How high a picture is in parts of its width.
fn tall(shot: &Shot) -> f64 {
    match &shot.what {
        Hanging::Picture(Some(seen)) => seen.tall,
        _ => TALL,
    }
}

/// How wide a table is to be in a room, so wide and so high: as the writer said, or the style; else as it needs.
fn table_width(shot: &Shot, stands: &Standing, (room, most): (f64, f64)) -> Width {
    let said = stands.width.or(shot.wide.map(|wide| wide * room)).map(|width| width.min(room));
    Width { room, said, more: stands.more.get("width").copied().unwrap_or(0.0), most }
}

/// How wide each of some pictures is: as the writer said, or else as high as
/// each other, and all of them no wider than there is room for. A table or a
/// formula among them has what it needs, up to an even share. One that was
/// asked on the pages to be so wide is that, and the others share what is left.
fn shares(all: &[Shot], stands: &Standing, width: f64, beside: &dyn Fn(usize) -> f64) -> Vec<f64> {
    if let [one] = all {
        let usual = stands.width.unwrap_or(width * one.wide.unwrap_or(stands.wide));
        let more = stands.more.get("width").unwrap_or(&0.0);
        return vec![(usual + more).clamp((width * 0.01).min(1.0), width)];
    }
    let text = width;
    let width = (width - stands.apart * (all.len() as f64 - 1.0)).max(1.0);
    as_asked(all, as_written(all, width, beside), width, text)
}

/// How wide each of several beside each other is by what the text says, in a room so wide.
fn as_written(all: &[Shot], width: f64, beside: &dyn Fn(usize) -> f64) -> Vec<f64> {
    let needs = |(nth, shot): (usize, &Shot)| match &shot.what {
        Hanging::Picture(_) | Hanging::Words => None,
        Hanging::Table(grid) => Some(grid.most(width)),
        Hanging::Formula { frame, .. } => Some(frame.width().to_pt() + beside(nth)),
    };
    let needs: Vec<Option<f64>> = all.iter().enumerate().map(needs).collect();
    if needs.iter().any(Option::is_some) && !all.iter().any(|shot| shot.wide.is_some()) {
        let even = width / all.len() as f64;
        let own: Vec<Option<f64>> = needs.iter().map(|needs| needs.map(|needs| needs.min(even))).collect();
        let left = (width - own.iter().flatten().sum::<f64>()).max(1.0);
        let weight = |shot: &Shot| 1.0 / tall(shot).max(0.01);
        let rest: f64 = all.iter().zip(&needs).filter(|(_, needs)| needs.is_none()).map(|(shot, _)| weight(shot)).sum();
        let share = |(shot, own): (&Shot, Option<f64>)| own.unwrap_or_else(|| left * weight(shot) / rest);
        return all.iter().zip(own).map(share).collect();
    }
    let shares: Vec<f64> = if all.iter().any(|shot| shot.wide.is_some()) {
        all.iter().map(|shot| shot.wide.unwrap_or(1.0)).collect()
    } else {
        all.iter().map(|shot| 1.0 / tall(shot).max(0.01)).collect()
    };
    let sum: f64 = shares.iter().sum();
    let said = all.iter().all(|shot| shot.wide.is_some()) && sum <= 1.0;
    shares.into_iter().map(|share| width * if said { share } else { share / sum }).collect()
}

/// The shares of several beside each other where some were asked on the pages
/// to be so wide, of a room so wide and a text so wide: those are as wide as
/// asked, and the others share what is left, as they shared the room before.
/// Where they filled it they fill what is left; where the text said that they
/// are narrower, they are so as long as there is room. Those asked for are
/// never so wide that the others have less than a least share each, and none
/// of the others is made narrower than that for them.
fn as_asked(all: &[Shot], written: Vec<f64>, width: f64, text: f64) -> Vec<f64> {
    if all.iter().all(|shot| shot.own.is_none()) {
        return written;
    }
    let others = all.iter().filter(|shot| shot.own.is_none()).count() as f64;
    let least = (width * LEAST_BESIDE).min(width / all.len() as f64);
    let thinnest = (width * 0.01).min(1.0);
    let asked: Vec<Option<f64>> = all
        .iter()
        .zip(&written)
        .map(|(shot, usual)| shot.own.map(|own| own.in_room(*usual, text).max(thinnest)))
        .collect();
    let room = (width - least * others).max(thinnest);
    let wanted: f64 = asked.iter().flatten().sum();
    let less = (room / wanted).min(1.0);
    let left = width - wanted * less;
    let before: f64 = written.iter().zip(&asked).filter(|(_, asked)| asked.is_none()).map(|(usual, _)| usual).sum();
    let filled = written.iter().sum::<f64>() >= width - 0.5;
    let by = if filled { left / before.max(0.01) } else { (left / before.max(0.01)).min(1.0) };
    let mut shares: Vec<f64> =
        written.iter().zip(&asked).map(|(usual, asked)| asked.map_or(usual * by, |asked| asked * less)).collect();
    // None of the others is made narrower than the least by what was asked: what that one
    // is given more is taken from those that are wider than theirs.
    let others: Vec<usize> = (0..all.len()).filter(|n| asked[*n].is_none()).collect();
    let floor = |n: usize| least.min(written[n]);
    let raised: f64 = others.iter().map(|&n| (floor(n) - shares[n]).max(0.0)).sum();
    let over: f64 = others.iter().map(|&n| (shares[n] - floor(n)).max(0.0)).sum();
    let free = left - others.iter().map(|&n| shares[n]).sum::<f64>();
    let take = if over > 0.0 { ((raised - free).max(0.0) / over).min(1.0) } else { 0.0 };
    for n in others {
        shares[n] = if shares[n] < floor(n) { floor(n) } else { shares[n] - (shares[n] - floor(n)) * take };
    }
    shares
}
