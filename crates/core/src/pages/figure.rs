//! Pictures as they stand: one alone or several beside each other, each with
//! what is said of it, as wide as they are to be and no higher than there is
//! room for.
//!
//! How they stand in the text is said by the style `figure`, as a paragraph's
//! is, with the few settings that only a picture has ([`Standing`]). In a box
//! of a page a picture is as wide as the box, and as high as that where the
//! box says how high it is.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::blocks::{Block, Kind, Pad, Shot};
use super::flow::{Flow, Of, Put, Row, Space, Stands};
use super::picture::Framed;
use super::settings::Align;
use super::shapes::{Around, Outline, Shape, turned, turned_size};
use super::sheet::{Fit, Rect};

/// The style of pictures in the text.
pub const FIGURE: &str = "figure";
/// As high in parts of its width as a picture is thought to be that is not there.
const TALL: f64 = 0.66;
/// The least a caption is given, in parts of the size of its letters, where its picture is narrower.
const CAPTION: f64 = 12.0;
/// The most of the column that a picture takes which its caption stands beside.
const WITH_CAPTION: f64 = 0.6;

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

/// How a picture stands in the text, beside what is said of a paragraph.
/// Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Standing {
    /// How much of the width of the text it takes, where the writer has not said; in parts of one.
    pub wide: f64,
    /// So wide, however wide the text is; and how much more than it would be, by the same name.
    pub width: Option<f64>,
    pub more: BTreeMap<String, f64>,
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
            more: BTreeMap::new(),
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

/// The room that pictures are given.
#[derive(Debug, Clone, Default)]
pub(super) struct Wall {
    pub width: f64,
    /// They are made less where they would else be higher than this.
    pub most: f64,
    /// They are in a box of their own, as wide as that; and this high, where it is said.
    pub boxed: Option<Option<f64>>,
    /// How the picture stands in the box.
    pub framed: Framed,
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
    /// How the pictures stand that a thing is; nothing for any other thing.
    pub(super) fn standing(&self, item: usize) -> Option<&Standing> {
        match &self.block(Of::Item(item)).kind {
            Kind::Pictures { stands, .. } => Some(stands),
            _ => None,
        }
    }

    /// The pictures a thing is, in a room.
    pub(super) fn hung(&self, item: usize, wall: &Wall) -> Hung {
        let block = self.block(Of::Item(item));
        let Kind::Pictures { all, stands } = &block.kind else { return Hung::default() };
        let look = &block.look;
        if wall.boxed.is_some() {
            return all.first().map_or_else(Hung::default, |shot| self.one(item, 0, shot, stands, wall, wall.width));
        }
        let pad = Pad::of(look);
        let sides = pad.start + pad.end;
        let within = Wall {
            width: (wall.width - look.indent_start - look.indent_end - sides).max(1.0),
            most: (wall.most - pad.top - pad.foot).max(1.0),
            framed: Framed { shape: stands.shape.clone(), corners: look.corners, turn: stands.turn, fit: Fit::Fill },
            boxed: None,
        };
        let mut pictures = Hung::default();
        let shares = shares(all, stands, within.width);
        for (nth, (shot, share)) in all.iter().zip(shares).enumerate() {
            let room = if all.len() == 1 { within.width } else { share };
            let one = self.one(item, nth, shot, stands, &Wall { width: room, ..within.clone() }, share);
            let x = if nth == 0 { 0.0 } else { pictures.width + stands.apart };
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

    /// One picture with what is said of it: `share` is how wide it is to be, in a room that may be wider.
    fn one(&self, item: usize, nth: usize, shot: &Shot, stands: &Standing, wall: &Wall, share: f64) -> Hung {
        let tall = shot.seen.as_ref().map_or(TALL, |s| s.tall);
        let high = wall.boxed.flatten();
        let turn = if high.is_some() { 0.0 } else { wall.framed.turn };
        // What one that is a point wide takes of the page when it is turned.
        let (bw, bh) = turned_size(1.0, tall, turn);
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
        let share = match at {
            CaptionAt::Beside => share.min(room * WITH_CAPTION),
            _ => share,
        };
        let mut width = share / bw;
        let least = caption.map_or(0.0, |c| c.look.size * CAPTION).min(room);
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
            if high.is_some() || width * bh <= free + 0.01 {
                break;
            }
            width = (free / bh).max(share / bw * 0.1);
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
                let whole = down + gap + said;
                if at == CaptionAt::Under {
                    (0.0, down + gap, x, 0.0, all, whole)
                } else {
                    (0.0, 0.0, x, said + gap, all, whole)
                }
            }
            CaptionAt::Beside => {
                let right = self.look(Of::Item(item)).align == Align::End;
                let (cx, px) = if right { (0.0, beside(width) + gap) } else { (wide + gap, 0.0) };
                (cx, 0.0, px, 0.0, wide + gap + beside(width), down.max(said))
            }
            CaptionAt::On => (gap, (down - gap - said).max(0.0), 0.0, 0.0, wide, down),
        };
        let framed = Framed { turn, ..wall.framed.clone() };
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
        let lines = self.lines(of, Default::default(), width, &[]);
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
                Stands::Ground { width, height, .. } => {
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

/// How wide each of some pictures is: as the writer said, or else as high as
/// each other, and all of them no wider than there is room for.
fn shares(all: &[Shot], stands: &Standing, width: f64) -> Vec<f64> {
    if let [one] = all {
        let usual = stands.width.unwrap_or(width * one.wide.unwrap_or(stands.wide));
        let more = stands.more.get("width").unwrap_or(&0.0);
        return vec![(usual + more).clamp((width * 0.01).min(1.0), width)];
    }
    let width = (width - stands.apart * (all.len() as f64 - 1.0)).max(1.0);
    let tall = |shot: &Shot| shot.seen.as_ref().map_or(TALL, |s| s.tall);
    let shares: Vec<f64> = if all.iter().any(|shot| shot.wide.is_some()) {
        all.iter().map(|shot| shot.wide.unwrap_or(1.0)).collect()
    } else {
        all.iter().map(|shot| 1.0 / tall(shot).max(0.01)).collect()
    };
    let sum: f64 = shares.iter().sum();
    let said = all.iter().all(|shot| shot.wide.is_some()) && sum <= 1.0;
    shares.into_iter().map(|share| width * if said { share } else { share / sum }).collect()
}
