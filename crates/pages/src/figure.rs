//! Pictures as they stand, and tables: one alone or several beside each
//! other, and formulas among them, each with what is said of it, as wide as
//! they are to be, and the pictures no higher than there is room for.
//!
//! How they stand in the text is said by the style `figure`, as a paragraph's
//! is, with the few settings that only a picture has ([`Standing`]). In a box
//! of a page a picture is as wide as the box, and as high as that where the
//! box says how high it is.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::blocks::{Block, Hanging, Kind, Shot};
use super::design::Design;
use super::flow::{Flow, Of, Put, Row, Space, Stands};
use super::lines::Bounds;
use super::picture::Framed;
use super::settings::{self, Align, Pad, Said};
use super::shapes::{Around, Outline, Shape, turned, turned_size};
use super::sheet::Rect;
use super::table::{Cut, Grid, Set, Width};

/// The style of pictures in the text.
pub const FIGURE: &str = "figure";
/// The ink of one that is printed in one, where nobody says which: that of the text.
pub(super) const INK: &str = "@text";
/// As high in parts of its width as a picture is thought to be that is not there.
pub(super) const TALL: f64 = 0.66;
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

/// Where what is said of a picture stands.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CaptionAt {
    #[default]
    Under,
    Over,
    Beside,
    /// On the picture itself, at its foot.
    On,
}

/// In which colours a picture is printed.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Tone {
    /// Its own.
    #[default]
    Own,
    Grey,
    /// One, from that to the paper: `ink`.
    Ink,
}

/// How a picture stands in the text, beside what is said of a paragraph.
/// Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Standing {
    /// How much of the width of the text it takes, where the writer has not said; in parts of one.
    pub wide: f64,
    /// So wide, however wide the text is; and how much more than it would be, by the same name.
    pub width: Option<f64>,
    /// So high, whatever its own shape is: what is too much of it is cut away.
    pub height: Option<f64>,
    pub more: BTreeMap<String, f64>,
    /// Which part of it is seen where not all is: 0 for its left side and its top, 1 for its right
    /// side and its foot; and how much larger it is than it must be to fill its room.
    pub show_x: f64,
    pub show_y: f64,
    pub enlarged: f64,
    pub tone: Tone,
    /// The colour it is printed in, where that is one.
    pub ink: String,
    /// It is turned a quarter, and stands by itself on a page: a table or a picture that is wider
    /// than the text is.
    pub sideways: bool,
    /// The text goes beside it, and how.
    pub around: Around,
    /// How far from it the text then keeps.
    pub away: f64,
    pub shape: Shape,
    /// It is turned about its middle, by so many degrees to the right.
    pub turn: f64,
    pub caption_at: CaptionAt,
    /// Between it and what is said of it.
    pub caption_room: f64,
    /// Between those that stand beside each other.
    pub apart: f64,
    /// Where it has no room the text goes on, and it stands at the top of
    /// the next column or page; else the text ends before it.
    pub put_off: bool,
}

impl Default for Standing {
    fn default() -> Self {
        Standing {
            wide: 1.0,
            width: None,
            height: None,
            more: BTreeMap::new(),
            show_x: 0.5,
            show_y: 0.5,
            enlarged: 1.0,
            tone: Tone::Own,
            ink: INK.into(),
            sideways: false,
            around: Around::None,
            away: 12.0,
            shape: Shape::Square,
            turn: 0.0,
            caption_at: CaptionAt::Under,
            caption_room: 6.0,
            apart: 12.0,
            put_off: true,
        }
    }
}

impl Design {
    /// How a picture or a table stands of which this is said.
    pub fn standing(&self, said: &Said) -> Standing {
        let mut stands: Standing = settings::read(said);
        self.name_colour(&mut stands.ink);
        stands
    }
}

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

/// How wide one of several that stand beside each other was asked to be on the
/// pages, by itself: so wide, or so much of the width of the text, and so much
/// more than that, or than it would else be. What the text says of its width
/// holds where nothing was asked there.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct OwnWidth {
    pub width: Option<f64>,
    pub wide: Option<f64>,
    pub more: f64,
}

impl OwnWidth {
    /// What was asked of the width of a picture or a table on the pages, by
    /// what was said there by hand, and what it came to with all else said of it.
    pub(super) fn of(by_hand: &[&Said], stands: &Standing) -> Option<OwnWidth> {
        let says = |name: &str| by_hand.iter().any(|said| said.get(name).is_some_and(|value| !value.is_null()));
        if !says("width") && !says("wide") {
            return None;
        }
        let more = stands.more.get("width").copied().unwrap_or(0.0);
        Some(OwnWidth { width: stands.width, wide: says("wide").then_some(stands.wide), more })
    }

    /// How wide that comes to, where it would else be so wide, of a text so wide.
    fn in_room(self, usual: f64, text: f64) -> f64 {
        self.width.or(self.wide.map(|wide| wide * text)).unwrap_or(usual) + self.more
    }

    pub(super) fn key(self) -> (Option<u64>, Option<u64>, u64) {
        (self.width.map(f64::to_bits), self.wide.map(f64::to_bits), self.more.to_bits())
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

impl Flow {
    /// How what is hung stands where a thing is; nothing for any other thing.
    pub(super) fn standing(&self, item: usize) -> Option<&Standing> {
        match &self.block(Of::Item(item)).kind {
            Kind::Hung { stands, .. } => Some(stands),
            _ => None,
        }
    }

    /// What is said of a table stands under it.
    pub(super) fn said_under(&self, item: usize) -> bool {
        self.standing(item).is_some_and(|s| s.caption_at == CaptionAt::Under)
    }

    /// What is hung where a thing is, in a room.
    pub(super) fn hung(&self, item: usize, wall: &Wall) -> Hung {
        let block = self.block(Of::Item(item));
        let Kind::Hung { all, stands, .. } = &block.kind else { return Hung::default() };
        let look = &block.look;
        if wall.boxed.is_some() {
            return all.first().map_or_else(Hung::default, |shot| self.one(item, 0, shot, stands, wall, wall.width));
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
        let shares = shares(all, stands, within.width);
        let only = |nth: usize| wall.only.is_none_or(|only| only == nth);
        for (nth, (shot, share)) in all.iter().zip(shares).enumerate().filter(|(nth, _)| only(*nth)) {
            // One of several that is set by itself is as it would be alone.
            let alone = all.len() == 1 || wall.only.is_some();
            let share = if wall.only.is_some() { within.width } else { share };
            let room = if alone { within.width } else { share };
            let one = match &shot.what {
                Hanging::Picture(_) => {
                    self.one(item, nth, shot, stands, &Wall { width: room, ..within.clone() }, share)
                }
                Hanging::Table(grid) => {
                    let said = (!alone && (shot.wide.is_some() || shot.own.is_some())).then_some(share);
                    let width = if alone { table_width(shot, stands, room) } else { Width { room, said, more: 0.0 } };
                    let part = within.part.filter(|_| alone);
                    // Made smaller to fit only where it is said to be, and stands whole and by itself.
                    let fits = (alone && part.is_none() && self.look(Of::Item(item)).fits).then_some(within.most);
                    self.one_table((item, nth), shot, grid, stands, &width, (part, fits))
                }
                Hanging::Formula { frame, number, first } => {
                    let of = Of::Picture { item, nth };
                    // The block is that of all of them: its sides are no part of this.
                    let number_wide = number.as_ref().map_or(0.0, |n| n.width + look.sign_room);
                    let scale = ((share - number_wide) / frame.width().to_pt().max(0.01)).clamp(0.2, 1.0);
                    let (wide, up) = (frame.width().to_pt() * scale, frame.ascent().to_pt() * scale);
                    let before = if *first { number_wide } else { 0.0 };
                    let mut things = vec![Put { of, x: before, y: up, what: Stands::Whole { scale, broken: None } }];
                    let mut width = before + wide;
                    if let Some(number) = number {
                        // Its number stands at the side of its share, or after it where that is no wider; or before it.
                        let end = (share - number.width).max(wide + look.sign_room);
                        things.push(Put { of, x: if *first { 0.0 } else { end }, y: up, what: Stands::Sign });
                        width = width.max(if *first { 0.0 } else { end + number.width });
                    }
                    Hung { things, width, height: frame.height().to_pt() * scale }
                }
                Hanging::Words => {
                    let mut things = Vec::new();
                    let (rows, high) =
                        shot.caption.as_ref().map_or_else(Default::default, |of| self.said(item, nth, of, share));
                    self.put_all(&rows, &Space { width: share, height: high, ..Space::default() }, &mut things);
                    Hung { things, width: share, height: high }
                }
            };
            let x = if nth == 0 || wall.only.is_some() { 0.0 } else { pictures.width + stands.apart };
            pictures.add(one, x, 0.0);
        }
        let mut out = Hung::default();
        let (width, height) = (pictures.width + sides, pictures.height + pad.top + pad.foot);
        if look.ground.is_some() || look.border.is_some() {
            let what = Stands::Ground { width, height, begins: true, ends: true };
            out.things.push(Put { of: Of::Item(item), x: 0.0, y: 0.0, what });
        }
        out.add(pictures, pad.start, pad.top);
        (out.width, out.height) = (width, height);
        out
    }

    /// A table in a width with what is said of it, or as much as stands in a part of it. Where it is to be made smaller
    /// to fit a room so high (`fits`), one that is too wide for its words, or too high, is made smaller with its letters,
    /// as a picture is; else its columns give way, and one that is too high is divided.
    fn one_table(
        &self,
        (item, nth): (usize, usize),
        shot: &Shot,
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
        let width =
            Width { room: width.room / scale, said: width.said.map(|said| said / scale), more: width.more / scale };
        let set = self.set_table(item, grid, &width);
        let (from, to) = part.unwrap_or((Cut::default(), set.end()));
        let under = stands.caption_at == CaptionAt::Under;
        let here = if under { to == set.end() } else { from == Cut::default() };
        let mut things = Vec::new();
        let high = self.put_table(Of::Picture { item, nth }, grid, &set, (from, to), &mut things);
        let room = width.room * scale;
        let said_of = |scale: f64| self.said_of_table((item, nth), shot, set.width * scale, room);
        let (mut rows, mut said, mut wide) = said_of(scale);
        // Too high for its room with what is said of it: made smaller to that, where it does not come too small.
        // What is said of it is set anew as wide as it then is, and may take more lines: so it is made smaller again.
        if let Some(most) = fits {
            for _ in 0..3 {
                let gap = if here && !rows.is_empty() { stands.caption_room } else { 0.0 };
                let free = most - gap - said;
                if high * scale <= free + 0.01 || free / high < LEAST_TABLE {
                    break;
                }
                scale = free / high;
                (rows, said, wide) = said_of(scale);
            }
        }
        let (gap, said) = if here && !rows.is_empty() { (stands.caption_room, said) } else { (0.0, 0.0) };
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
        let y = if under { 0.0 } else { said + gap };
        things.iter_mut().for_each(|put| (put.x, put.y) = (put.x + x, put.y + y));
        if here {
            let down = if under { high + gap } else { 0.0 };
            let rows: Vec<Row> = rows.into_iter().map(|row| Row { y: row.y + down, ..row }).collect();
            self.put_all(&rows, &Space { width: wide, height: high + gap + said, ..Space::default() }, &mut things);
        }
        Hung { things, width: wide, height: high + gap + said }
    }

    /// What is said of a table so wide in lines, how high they are, and how wide the two are together.
    fn said_of_table(&self, (item, nth): (usize, usize), shot: &Shot, table: f64, room: f64) -> (Vec<Row>, f64, f64) {
        let Some(caption) = shot.caption.as_deref() else { return (Vec::new(), 0.0, table) };
        let wide = table.max((caption.look.size * CAPTION).min(room));
        let (rows, high) = self.said(item, nth, caption, wide);
        (rows, high, wide)
    }

    /// How a table stands that is divided, in a room so wide: the table in
    /// its width, and what stands over it where it begins, under it where it
    /// ends, and about any part of it.
    pub(super) fn divided_in(
        &self,
        item: usize,
        shot: Option<usize>,
        room: f64,
    ) -> Option<(&Grid, std::sync::Arc<Set>, [f64; 4])> {
        let grid = self.grid_in(item, shot)?;
        let Kind::Hung { all, stands, .. } = &self.block(Of::Item(item)).kind else { return None };
        let nth = shot.unwrap_or(0);
        let look = self.look(Of::Item(item));
        let pad = Pad::of(look);
        let room = (room - look.indent_start - look.indent_end - pad.start - pad.end).max(1.0);
        let set = self.set_table(item, grid, &table_width(&all[nth], stands, room));
        let (rows, said, _) = self.said_of_table((item, nth), &all[nth], set.width, room);
        let said = if rows.is_empty() { 0.0 } else { said + stands.caption_room };
        let (over, under) = if stands.caption_at == CaptionAt::Under { (0.0, said) } else { (said, 0.0) };
        Some((grid, set, [over, under, pad.top, pad.foot]))
    }

    /// One picture with what is said of it: `share` is how wide it is to be, in a room that may be wider.
    fn one(&self, item: usize, nth: usize, shot: &Shot, stands: &Standing, wall: &Wall, share: f64) -> Hung {
        // What is seen of it, and in what it is cut to, is said of each by itself.
        let its = shot.stands.as_deref().unwrap_or(stands);
        let high = wall.boxed.flatten();
        let turn = if wall.boxed.is_some() { 0.0 } else { its.turn };
        let caption = shot.caption.as_deref();
        let said = |width: f64| caption.map_or((Vec::new(), 0.0), |c| self.said(item, nth, c, width));
        let gap = if caption.is_some() { stands.caption_room } else { 0.0 };
        let at = match stands.caption_at {
            _ if caption.is_none() => CaptionAt::Under,
            // There is no room for it between pictures that stand beside each other.
            CaptionAt::Beside if self.shots(item).len() > 1 => CaptionAt::Under,
            at => at,
        };
        let room = wall.width;
        let least = caption.map_or(0.0, |c| c.look.size * CAPTION).min(room);
        let look = self.look(Of::Item(item));
        // Made smaller to the room where it stands only where it is said to be (*Make smaller to fit*): else it has its
        // own size, and what is past its box is not printed.
        let (right, fits) = (look.align == Align::End, look.fits);
        let share = match at {
            CaptionAt::Beside => share.min(room * WITH_CAPTION),
            _ => share,
        };
        let tall = tall(shot);
        let (mut width, tall) = if high.is_some() { (share, tall) } else { its.size(tall, share, turn, (room, fits)) };
        // What one that is a point wide takes of the page when it is turned.
        let (bw, bh) = turned_size(1.0, tall, turn);
        let whole = width;
        let beside = |width: f64| (room - width * bw - gap).max(1.0);
        let of_caption = |width: f64| match at {
            CaptionAt::Beside => beside(width),
            CaptionAt::On => (width * bw - 2.0 * gap).max(1.0),
            CaptionAt::Under | CaptionAt::Over => (width * bw).max(least),
        };
        let mut rows = said(of_caption(width));
        // Its height with the caption: the less of it there is, the narrower the caption may be, and the higher.
        for _ in 0..4 {
            let free = match at {
                CaptionAt::Under | CaptionAt::Over => wall.most - gap - rows.1,
                CaptionAt::Beside | CaptionAt::On => wall.most,
            };
            if high.is_some() || !fits || width * bh <= free + 0.01 {
                break;
            }
            width = (free / bh).max(whole * 0.1);
            rows = said(of_caption(width));
        }
        let (mut rows, said) = rows;
        // What the picture takes as it stands, and what it is itself.
        let (wide, down) = match high {
            Some(high) if matches!(at, CaptionAt::Under | CaptionAt::Over) => (width, (high - gap - said).max(0.0)),
            Some(high) => (width, high),
            None => (width * bw, width * bh),
        };
        let own = if turn == 0.0 { (wide, down) } else { (width, width * tall) };
        let (cx, cy, px, py, all_wide, all_down) = match at {
            CaptionAt::Under | CaptionAt::Over => {
                let all = if caption.is_some() { wide.max(of_caption(width)) } else { wide };
                let x = match self.look(Of::Item(item)).align {
                    Align::Middle => (all - wide) / 2.0,
                    Align::End => all - wide,
                    Align::Start | Align::Justified => 0.0,
                };
                if at == CaptionAt::Under {
                    (0.0, down + gap, x, 0.0, all, down + gap + said)
                } else {
                    let over = said + gap;
                    (0.0, 0.0, x, over, all, over + down)
                }
            }
            CaptionAt::Beside => {
                let (cx, px) = if right { (0.0, beside(width) + gap) } else { (wide + gap, 0.0) };
                (cx, 0.0, px, 0.0, wide + gap + beside(width), down.max(said))
            }
            CaptionAt::On => (gap, (down - gap - said).max(0.0), 0.0, 0.0, wide, down),
        };
        let shape = if wall.boxed.is_some() { wall.framed.shape.clone() } else { its.shape.clone() };
        let (show, enlarged) = ((its.show_x, its.show_y), its.enlarged);
        let framed = Framed { turn, shape, show, enlarged, ..wall.framed.clone() };
        let what = Stands::Picture { width: own.0, height: own.1, framed };
        let (x, y) = (px + (wide - own.0) / 2.0, py + (down - own.1) / 2.0);
        let mut things = vec![Put { of: Of::Picture { item, nth }, x, y, what }];
        rows.iter_mut().for_each(|row| (row.x, row.y) = (row.x + cx, row.y + cy));
        let space = Space { width: all_wide, height: all_down, ..Space::default() };
        self.put_all(&rows, &space, &mut things);
        Hung { things, width: all_wide, height: all_down }
    }

    /// What is said of a picture, in lines so wide, and how high they are.
    fn said(&self, item: usize, nth: usize, block: &Block, width: f64) -> (Vec<Row>, f64) {
        let of = Of::Caption { item, nth };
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
            let (room, points) = match &put.what {
                Stands::Picture { width, height, framed } => {
                    let room = Rect { x: x + put.x, y: y + put.y, width: *width, height: *height };
                    let shown = self.picture_of(put.of);
                    let own = around == Around::Shape && !framed.is_square(shown);
                    let turned = Framed { turn: framed.turn, ..Framed::default() };
                    let points = match () {
                        () if own => Some(framed.points(shown, &room)),
                        () if framed.turn != 0.0 => Some(turned.points(None, &room)),
                        () => None,
                    };
                    (room, points)
                }
                Stands::Line(line) => {
                    let reach = self.block(put.of).reach;
                    let (x, y) = (x + put.x, y + put.y - reach.0);
                    (Rect { x, y, width: line.room.width, height: reach.0 + reach.1 }, None)
                }
                Stands::Ground { width, height, .. } | Stands::Table { width, height, .. } => {
                    (Rect { x: x + put.x, y: y + put.y, width: *width, height: *height }, None)
                }
                _ => continue,
            };
            out.push(match points {
                None if turn == 0.0 => Outline::square(&room, away),
                points => {
                    let mut points = points.unwrap_or_else(|| Shape::Square.points(&room));
                    turned(&mut points, about, turn);
                    Outline::of(&points, away)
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

/// How high a picture is in parts of its width.
fn tall(shot: &Shot) -> f64 {
    match &shot.what {
        Hanging::Picture(Some(seen)) => seen.tall,
        _ => TALL,
    }
}

/// How wide a table is to be in a room: as the writer said, or the style; else as it needs.
fn table_width(shot: &Shot, stands: &Standing, room: f64) -> Width {
    let said = stands.width.or(shot.wide.map(|wide| wide * room));
    Width { room, said: said.map(|width| width.min(room)), more: stands.more.get("width").copied().unwrap_or(0.0) }
}

/// How wide each of some pictures is: as the writer said, or else as high as
/// each other, and all of them no wider than there is room for. A table or a
/// formula among them has what it needs, up to an even share. One that was
/// asked on the pages to be so wide is that, and the others share what is left.
fn shares(all: &[Shot], stands: &Standing, width: f64) -> Vec<f64> {
    if let [one] = all {
        let usual = stands.width.unwrap_or(width * one.wide.unwrap_or(stands.wide));
        let more = stands.more.get("width").unwrap_or(&0.0);
        return vec![(usual + more).clamp((width * 0.01).min(1.0), width)];
    }
    let text = width;
    let width = (width - stands.apart * (all.len() as f64 - 1.0)).max(1.0);
    as_asked(all, as_written(all, stands, width), width, text)
}

/// How wide each of several beside each other is by what the text says, in a room so wide.
fn as_written(all: &[Shot], stands: &Standing, width: f64) -> Vec<f64> {
    let needs = |shot: &Shot| match &shot.what {
        Hanging::Picture(_) | Hanging::Words => None,
        Hanging::Table(grid) => Some(grid.most()),
        Hanging::Formula { frame, number, .. } => {
            Some(frame.width().to_pt() + number.as_ref().map_or(0.0, |n| 2.0 * (n.width + stands.apart)))
        }
    };
    if all.iter().any(|shot| needs(shot).is_some()) && !all.iter().any(|shot| shot.wide.is_some()) {
        let even = width / all.len() as f64;
        let own: Vec<Option<f64>> = all.iter().map(|shot| needs(shot).map(|needs| needs.min(even))).collect();
        let left = (width - own.iter().flatten().sum::<f64>()).max(1.0);
        let weight = |shot: &Shot| 1.0 / tall(shot).max(0.01);
        let rest: f64 = all.iter().filter(|shot| needs(shot).is_none()).map(weight).sum();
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
