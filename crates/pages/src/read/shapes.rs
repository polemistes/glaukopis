//! Shapes: how boxes and pictures are cut and turned, and the outlines that
//! text keeps clear of.
//!
//! An outline is what something takes of the page at every height, with the
//! room the text is to keep from it. So a line that stands at a height asks
//! what is free there, whatever the shape is, and nothing else has to know of
//! circles and corners. What is hollow at a side is filled: a line goes past
//! a thing on one side of it, and not into it.
//!
//! A text that stands in a shape is told the same turned about
//! ([`Outline::about`]): what is outside the shape is in its way, and so what
//! is free at a height is the room within it there, or the rooms, where it is
//! hollow in the middle.

use std::f64::consts::TAU;
use std::ops::Range;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use typst::layout::{Abs, Point, Size};
use typst::visualize::Curve;

use super::settings::{Align, Pad};
use super::sheet::Rect;

/// What a box or a picture is cut to.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Shape {
    #[default]
    Square,
    /// Round, as wide and as high as its room.
    Round,
    /// Drawn from point to point, in one run of them or in several.
    Runs(Vec<Run>),
}

/// Points after one another, with a line or a curve from each to the next, and from the last to the first where it is
/// not open. What lies within one that is closed is the shape; an open one is a line and nothing else.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Run {
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub open: bool,
    pub points: Vec<Node>,
}

/// A point of a shape, said in parts of the width and the height of its room, with the handles of the curves that end
/// and begin there. Where neither end of a stretch has one, it is straight.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Node {
    pub x: f64,
    pub y: f64,
    #[serde(default, rename = "in", skip_serializing_if = "Option::is_none")]
    pub before: Option<Handle>,
    #[serde(default, rename = "out", skip_serializing_if = "Option::is_none")]
    pub after: Option<Handle>,
}

/// Which way a curve leaves a point, or comes to it, and how far it goes on so.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Handle {
    pub x: f64,
    pub y: f64,
}

/// A straight line from one point to another: what is drawn is followed by such.
pub type Side = [(f64, f64); 2];

/// How text goes about something that is in its way.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Around {
    /// Not beside it: only over it and under it.
    None,
    /// Beside the room it stands in, whatever its shape.
    Square,
    /// Along its own shape; of a picture that is seen through in places, along what is seen of it.
    #[default]
    Shape,
}

/// The points of an ellipse as it is followed by lines, and those of one curve.
const ROUND: usize = 96;
const CURVE: usize = 24;
/// An outline is known at this many heights at most.
const HEIGHTS: f64 = 400.0;
/// As wide as something that nothing is to stand beside.
const WIDE: f64 = 1.0e6;
/// The room within a shape is known at so many heights at most, and so near each other at the nearest.
const HEIGHTS_WITHIN: f64 = 1600.0;
const NEAR: f64 = 0.5;
/// So many of those heights are looked at as one, where something as high as they are together is to have room.
const TOGETHER: usize = 16;
/// How far down what has no room at a height is tried again, where the room there is that within a shape.
const FURTHER: f64 = 1.0;
/// The largest room within a shape is sought from so many heights to as many others.
const TRIED: usize = 48;

impl Run {
    /// Each stretch of it, by the points that it goes between.
    fn stretches(&self) -> impl Iterator<Item = (&Node, &Node)> {
        let next = self.points.iter().cycle().skip(1);
        let count = if self.open { self.points.len().saturating_sub(1) } else { self.points.len() };
        self.points.iter().zip(next).take(if self.points.len() < 2 { 0 } else { count })
    }

    /// Something lies within it.
    fn has_room(&self) -> bool {
        let bends = || self.points.iter().any(|of| of.before.is_some() || of.after.is_some());
        !self.open && (self.points.len() > 2 || self.points.len() == 2 && bends())
    }
}

/// The lines that go through some points, and from the last to the first.
pub fn sides_through(points: &[(f64, f64)]) -> Vec<Side> {
    let next = points.iter().cycle().skip(1);
    points.iter().zip(next).map(|(a, b)| [*a, *b]).collect()
}

impl Shape {
    /// From corner to corner, and back to the first.
    pub fn corners(points: &[(f64, f64)]) -> Shape {
        let node = |&(x, y): &(f64, f64)| Node { x, y, before: None, after: None };
        Shape::Runs(vec![Run { open: false, points: points.iter().map(node).collect() }])
    }

    /// What is in it has all of its room: so has what is in one that has nothing within it.
    pub fn is_square(&self) -> bool {
        match self {
            Shape::Square => true,
            Shape::Round => false,
            Shape::Runs(all) => !all.iter().any(Run::has_room),
        }
    }

    /// It is a line, and has no ground and nothing within it.
    pub fn is_open(&self) -> bool {
        matches!(self, Shape::Runs(_)) && self.is_square()
    }

    /// The lines it goes along in a room: a curve is followed by many.
    pub fn sides(&self, room: &Rect) -> Vec<Side> {
        self.sides_of(room, |_| true)
    }

    fn sides_of(&self, room: &Rect, which: impl Fn(&Run) -> bool) -> Vec<Side> {
        let at = |(x, y): (f64, f64)| (room.x + x * room.width, room.y + y * room.height);
        match self {
            Shape::Square => sides_through(&[(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)].map(at)),
            Shape::Round => {
                let points = (0..ROUND).map(|n| (n as f64 / ROUND as f64 * TAU).sin_cos());
                let points = points.map(|(sin, cos)| at((0.5 + cos / 2.0, 0.5 + sin / 2.0)));
                sides_through(&points.collect::<Vec<_>>())
            }
            Shape::Runs(all) => {
                let mut out = Vec::new();
                for (a, b) in all.iter().filter(|run| which(run)).flat_map(Run::stretches) {
                    if a.after.is_none() && b.before.is_none() {
                        out.push([at((a.x, a.y)), at((b.x, b.y))]);
                        continue;
                    }
                    let mut from = (a.x, a.y);
                    for n in 1..=CURVE {
                        let to = along(a, b, n as f64 / CURVE as f64);
                        out.push([at(from), at(to)]);
                        from = to;
                    }
                }
                out
            }
        }
    }

    /// How far its outermost point is from its middle, in parts of how wide and how high it is.
    pub fn furthest(&self) -> f64 {
        match self {
            Shape::Square => std::f64::consts::FRAC_1_SQRT_2,
            Shape::Round => 0.5,
            Shape::Runs(_) => {
                let all = self.sides(&Rect { x: 0.0, y: 0.0, width: 1.0, height: 1.0 });
                // A part of the room it is in may be all that it takes.
                let least = |of: fn(&(f64, f64)) -> f64| all.iter().flatten().map(of).fold(f64::INFINITY, f64::min);
                let most = |of: fn(&(f64, f64)) -> f64| all.iter().flatten().map(of).fold(f64::NEG_INFINITY, f64::max);
                let (left, top) = (least(|p| p.0), least(|p| p.1));
                let (wide, high) = (most(|p| p.0) - left, most(|p| p.1) - top);
                let from_middle =
                    |at: f64, from: f64, long: f64| if long > 0.0 { (at - from) / long - 0.5 } else { 0.0 };
                let of = |&(x, y): &(f64, f64)| from_middle(x, left, wide).hypot(from_middle(y, top, high));
                all.iter().flatten().map(of).fold(0.5, f64::max)
            }
        }
    }

    /// The line about it in a room so large, from its top left corner, with
    /// corners so round where it is square.
    pub fn curve(&self, width: f64, height: f64, corners: f64) -> Curve {
        let point = |x: f64, y: f64| Point::new(Abs::pt(x), Abs::pt(y));
        let corners = corners.min(width / 2.0).min(height / 2.0);
        match self {
            Shape::Square if corners <= 0.0 => Curve::rect(size(width, height)),
            Shape::Square => rounded([0.0, 0.0, width, height], [(corners, corners); 4]),
            Shape::Round => {
                let mut curve = Curve::ellipse(size(width, height));
                curve.close();
                curve
            }
            Shape::Runs(all) => {
                let mut curve = Curve::new();
                let at = |x: f64, y: f64| point(x * width, y * height);
                for run in all.iter().filter(|run| run.points.len() > 1) {
                    curve.move_(at(run.points[0].x, run.points[0].y));
                    let count = run.points.len();
                    for (n, (a, b)) in run.stretches().enumerate() {
                        match (a.after, b.before) {
                            // Where it is closed it goes back to the first by that.
                            (None, None) if n + 1 == count => {}
                            (None, None) => curve.line(at(b.x, b.y)),
                            (after, before) => {
                                let after = after.unwrap_or(Handle { x: a.x, y: a.y });
                                let before = before.unwrap_or(Handle { x: b.x, y: b.y });
                                curve.cubic(at(after.x, after.y), at(before.x, before.y), at(b.x, b.y));
                            }
                        }
                    }
                    if !run.open {
                        curve.close();
                    }
                }
                curve
            }
        }
    }
}

/// Where the curve from a point to the next has come so far on its way.
pub(super) fn along(a: &Node, b: &Node, t: f64) -> (f64, f64) {
    let after = a.after.unwrap_or(Handle { x: a.x, y: a.y });
    let before = b.before.unwrap_or(Handle { x: b.x, y: b.y });
    let u = 1.0 - t;
    let of = |p: f64, q: f64, r: f64, s: f64| u * u * u * p + 3.0 * u * u * t * q + 3.0 * u * t * t * r + t * t * t * s;
    (of(a.x, after.x, before.x, b.x), of(a.y, after.y, before.y, b.y))
}

/// What is left of the way from a point to the next, from so far on it.
pub(super) fn from_on(a: &Node, b: &Node, t: f64) -> [Node; 2] {
    if a.after.is_none() && b.before.is_none() {
        let (x, y) = (a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
        return [Node { x, y, before: None, after: None }, *b];
    }
    let (x, y) = along(a, b, t);
    let to = |p: Handle, q: Handle| Handle { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
    let (from, end) = (Handle { x: a.x, y: a.y }, Handle { x: b.x, y: b.y });
    let (after, before) = (a.after.unwrap_or(from), b.before.unwrap_or(end));
    let last = to(before, end);
    let next = to(to(after, before), last);
    [Node { x, y, before: None, after: Some(next) }, Node { before: Some(last), ..*b }]
}

/// The line about a square room, each corner so far round across and down: that at its top left first, and on round it.
pub(crate) fn rounded([x, y, width, height]: [f64; 4], corners: [(f64, f64); 4]) -> Curve {
    // As near to a quarter of an ellipse as one curve comes.
    const BY: f64 = 1.0 - 0.551_784;
    let point = |x: f64, y: f64| Point::new(Abs::pt(x), Abs::pt(y));
    let (right, foot) = (x + width, y + height);
    let [a, b, c, d] = corners;
    let mut curve = Curve::new();
    curve.move_(point(x + a.0, y));
    curve.line(point(right - b.0, y));
    curve.cubic(point(right - b.0 * BY, y), point(right, y + b.1 * BY), point(right, y + b.1));
    curve.line(point(right, foot - c.1));
    curve.cubic(point(right, foot - c.1 * BY), point(right - c.0 * BY, foot), point(right - c.0, foot));
    curve.line(point(x + d.0, foot));
    curve.cubic(point(x + d.0 * BY, foot), point(x, foot - d.1 * BY), point(x, foot - d.1));
    curve.line(point(x, y + a.1));
    curve.cubic(point(x, y + a.1 * BY), point(x + a.0 * BY, y), point(x + a.0, y));
    curve.close();
    curve
}

/// The rooms within the lines about a shape in the middle of so many stretches, from the top of the first down: where
/// each begins and ends, from the left. What the lines go round twice, as the middle of a star drawn in one stroke, is
/// within them, as it is drawn.
fn rooms(sides: &[Side], (top, step, count): (f64, f64, usize)) -> Vec<Vec<(f64, f64)>> {
    // Where the lines are met at each height, and whether they go down there or up.
    let mut met: Vec<Vec<(f64, i32)>> = vec![Vec::new(); count];
    for &[a, b] in sides {
        let (high, low, down) = if a.1 <= b.1 { (a, b, 1) } else { (b, a, -1) };
        let first = ((high.1 - top) / step - 1.0).max(0.0) as usize;
        for (n, met) in met.iter_mut().enumerate().skip(first) {
            let y = top + (n as f64 + 0.5) * step;
            if y >= low.1 {
                break;
            }
            if y >= high.1 {
                met.push((high.0 + (low.0 - high.0) * (y - high.1) / (low.1 - high.1), down));
            }
        }
    }
    let within = |mut met: Vec<(f64, i32)>| {
        met.sort_by(|a, b| a.0.total_cmp(&b.0));
        let (mut out, mut round, mut from): (Vec<(f64, f64)>, i32, f64) = (Vec::new(), 0, 0.0);
        for (x, by) in met {
            if round == 0 {
                from = x;
            }
            round += by;
            if round == 0 {
                match out.last_mut().filter(|last| from - last.1 < 0.01) {
                    Some(last) => last.1 = x,
                    None => out.push((from, x)),
                }
            }
        }
        out
    };
    met.into_iter().map(within).collect()
}

fn size(width: f64, height: f64) -> Size {
    Size::new(Abs::pt(width), Abs::pt(height))
}

/// Points turned about another, clockwise by so many degrees.
pub fn turned(points: &mut [(f64, f64)], about: (f64, f64), degrees: f64) {
    if degrees == 0.0 {
        return;
    }
    let (sin, cos) = degrees.to_radians().sin_cos();
    for (x, y) in points {
        let (a, b) = (*x - about.0, *y - about.1);
        (*x, *y) = (about.0 + a * cos - b * sin, about.1 + a * sin + b * cos);
    }
}

/// How wide and how high something is when it is turned by so many degrees.
pub fn turned_size(width: f64, height: f64, degrees: f64) -> (f64, f64) {
    let (sin, cos) = degrees.to_radians().sin_cos();
    (width * cos.abs() + height * sin.abs(), width * sin.abs() + height * cos.abs())
}

/// What something takes of a page at every height, the room that the text
/// is to keep from it with it.
#[derive(Debug, Clone, PartialEq)]
pub struct Outline {
    /// All of it.
    pub room: Rect,
    /// So high is each of the stretches it is known in, from the top down,
    /// with what it takes of the width there. Where there are none, it takes
    /// all of its room.
    step: f64,
    spans: Arc<[Option<(f64, f64)>]>,
    /// Of what is outside a shape that a text stands in: the rooms within it.
    within: Option<Arc<Within>>,
}

/// The rooms within a shape, each row of them from the left: where each begins and ends, from the left of the shape.
#[derive(Debug, PartialEq)]
struct Within {
    /// In the middle of each of the stretches that an outline is known in.
    rows: Vec<Vec<(f64, f64)>>,
    /// What is common to so many of them after one another ([`TOGETHER`]).
    together: Vec<Vec<(f64, f64)>>,
}

impl Within {
    fn new(rows: Vec<Vec<(f64, f64)>>) -> Within {
        let together = rows.chunks(TOGETHER).map(|rows| {
            let mut all = vec![(-WIDE, WIDE)];
            rows.iter().for_each(|row| keep_common(&mut all, row));
            all
        });
        Within { together: together.collect(), rows }
    }

    /// The rooms that are free at all of these heights.
    fn free(&self, heights: Range<usize>) -> Vec<(f64, f64)> {
        let mut free = vec![(-WIDE, WIDE)];
        let mut n = heights.start;
        while n < heights.end && !free.is_empty() {
            let (row, next) = match n.is_multiple_of(TOGETHER) && n + TOGETHER <= heights.end {
                true => (&self.together[n / TOGETHER], n + TOGETHER),
                false => (&self.rows[n], n + 1),
            };
            keep_common(&mut free, row);
            n = next;
        }
        free
    }

    fn times(&self, by: f64) -> Within {
        let times = |rows: &[Vec<(f64, f64)>]| {
            rows.iter().map(|row| row.iter().map(|(l, r)| (l * by, r * by)).collect()).collect()
        };
        Within { rows: times(&self.rows), together: times(&self.together) }
    }
}

/// Leaves of some rooms what is common to them and to others.
fn keep_common(all: &mut Vec<(f64, f64)>, others: &[(f64, f64)]) {
    match (&mut all[..], others) {
        // Nearly every shape has one room at every height.
        ([one], [(from, to)]) if from < to && *from < one.1 && one.0 < *to => {
            *one = (one.0.max(*from), one.1.min(*to));
        }
        _ => {
            let both = all.iter().flat_map(|a| others.iter().map(|b| (a.0.max(b.0), a.1.min(b.1))));
            *all = both.filter(|(from, to)| to > from).collect();
        }
    }
}

impl Outline {
    /// It reaches into a part of the page.
    pub fn meets(&self, there: &Rect) -> bool {
        let Rect { x, y, width, height } = self.room;
        x + 0.01 < there.x + there.width
            && there.x + 0.01 < x + width
            && y + 0.01 < there.foot()
            && there.y + 0.01 < y + height
    }

    /// All of a room, and so much at every side of it.
    pub fn square(room: &Rect, away: f64) -> Outline {
        Outline { room: room.grown(away), step: 0.0, spans: Arc::default(), within: None }
    }

    /// A room, and all that is at the sides of it.
    pub fn across(room: &Rect, away: f64) -> Outline {
        Outline::square(&Rect { x: room.x - WIDE, width: room.width + 2.0 * WIDE, ..*room }, away)
    }

    /// What lies between some lines, and so much about it.
    pub fn of(sides: &[Side], away: f64) -> Outline {
        let away = away.max(0.0);
        let least = |of: fn(&(f64, f64)) -> f64| sides.iter().flatten().map(of).fold(f64::INFINITY, f64::min);
        let most = |of: fn(&(f64, f64)) -> f64| sides.iter().flatten().map(of).fold(f64::NEG_INFINITY, f64::max);
        let (left, right, top, foot) = (least(|p| p.0), most(|p| p.0), least(|p| p.1), most(|p| p.1));
        if foot - top < 0.01 || sides.is_empty() {
            let room = if sides.is_empty() {
                Rect::default()
            } else {
                Rect { x: left, y: top, width: right - left, height: 0.0 }
            };
            return Outline::square(&room, away);
        }
        let room = Rect { x: left, y: top, width: right - left, height: foot - top }.grown(away);
        let step = (room.height / HEIGHTS).max(1.0);
        // What the lines reach in each stretch, without the room about them.
        let count = ((foot - top) / step).ceil() as usize;
        let mut bare: Vec<Option<(f64, f64)>> = vec![None; count];
        for &[a, b] in sides {
            let (a, b) = if a.1 <= b.1 { (a, b) } else { (b, a) };
            let at = |y: f64| if b.1 - a.1 < 1e-9 { b.0 } else { a.0 + (b.0 - a.0) * (y - a.1) / (b.1 - a.1) };
            let from = ((a.1 - top) / step).floor().max(0.0) as usize;
            for (n, span) in bare.iter_mut().enumerate().skip(from) {
                let (over, under) = (top + n as f64 * step, top + (n + 1) as f64 * step);
                if over > b.1 {
                    break;
                }
                let (p, q) = (at(over.max(a.1)), at(under.min(b.1)));
                let (p, q) = if b.1 - a.1 < 1e-9 { (a.0.min(b.0), a.0.max(b.0)) } else { (p.min(q), p.max(q)) };
                *span = Some(span.map_or((p, q), |(l, r): (f64, f64)| (l.min(p), r.max(q))));
            }
        }
        let count = (room.height / step).ceil() as usize;
        let spans = (0..count).map(|n| {
            let (over, under) = (room.y + n as f64 * step, room.y + (n + 1) as f64 * step);
            let near = ((over - away - top) / step).floor().max(0.0) as usize;
            let mut span: Option<(f64, f64)> = None;
            for (m, there) in bare.iter().enumerate().skip(near) {
                let (a, b) = (top + m as f64 * step, top + (m + 1) as f64 * step);
                let apart = (a - under).max(over - b).max(0.0);
                if a - under > away {
                    break;
                }
                let Some((l, r)) = there.filter(|_| apart <= away) else { continue };
                let by = (away * away - apart * apart).max(0.0).sqrt();
                span = Some(span.map_or((l - by, r + by), |(left, right)| (left.min(l - by), right.max(r + by))));
            }
            span.map(|(l, r)| (l - room.x, r - room.x))
        });
        let spans = spans.collect();
        Outline { room, step, spans, within: None }
    }

    /// What is outside a shape in the room that it is drawn in: what is in the way of a text that stands in it. It keeps as far from them at every side as is said of that, all the way round: from
    /// what is over it as from the top, from what is at its left as from the start.
    pub fn about(shape: &Shape, room: &Rect, pad: &Pad) -> Outline {
        let step = (room.height / HEIGHTS_WITHIN).max(NEAR);
        let count = (room.height / step).ceil().max(1.0) as usize;
        let middle = |n: usize| (n as f64 + 0.5) * step;
        let bare = rooms(&shape.sides_of(room, |run| !run.open), (room.y, step, count));
        let [over, under, start, end] = [pad.top, pad.foot, pad.start, pad.end].map(|side| side.max(0.0));
        // So much of what is kept at the sides is kept from what is so many stretches over a height, or under it: the
        // less the further away that is, as a circle has it.
        let parts = |away: f64| -> Vec<f64> {
            let part = |n: usize| (1.0 - (n as f64 * step / away).powi(2)).sqrt();
            let count = (0..count).take_while(|n| *n == 0 || *n as f64 * step < away).count();
            (0..count).map(|n| if n == 0 { 1.0 } else { part(n) }).collect()
        };
        let (parts_over, parts_under) = (parts(over), parts(under));
        let within = (0..count).map(|n| {
            let y = middle(n);
            if y < over || room.height - y < under {
                return Vec::new();
            }
            let mut free: Vec<(f64, f64)> = vec![(-WIDE, WIDE)];
            let mut less: Vec<(f64, f64)> = Vec::new();
            let above = parts_over.iter().enumerate().take(n + 1).map(|(by, part)| (n - by, part));
            let below = parts_under.iter().enumerate().take(count - n).skip(1).map(|(by, part)| (n + by, part));
            for (n, part) in above.chain(below) {
                less.clear();
                less.extend(bare[n].iter().map(|(l, r)| (l + start * part, r - end * part)));
                keep_common(&mut free, &less);
                if free.is_empty() {
                    break;
                }
            }
            free.into_iter().map(|(l, r)| (l - room.x, r - room.x)).collect()
        });
        Outline { room: *room, step, spans: Arc::default(), within: Some(Within::new(within.collect()).into()) }
    }

    /// It takes all of its room.
    pub fn is_square(&self) -> bool {
        self.spans.is_empty() && self.within.is_none()
    }

    /// It is what is outside a shape that the text stands in.
    pub fn is_about(&self) -> bool {
        self.within.is_some()
    }

    /// The same, so much further to the right and down.
    pub fn moved(&self, x: f64, y: f64) -> Outline {
        Outline { room: Rect { x: self.room.x + x, y: self.room.y + y, ..self.room }, ..self.clone() }
    }

    /// The same, so many times as large about a point.
    pub fn times(&self, by: f64, about: (f64, f64)) -> Outline {
        let spans = self.spans.iter().map(|span| span.map(|(l, r)| (l * by, r * by)));
        let within = self.within.as_ref().map(|within| within.times(by).into());
        Outline { room: self.room.times(by, about), step: self.step * by, spans: spans.collect(), within }
    }

    /// Each part of the width that it takes between two heights; none where it is not there.
    pub fn takes(&self, top: f64, foot: f64) -> impl Iterator<Item = (f64, f64)> + use<> {
        let (one, about) = match &self.within {
            None => (self.between(top, foot), Vec::new()),
            Some(within) => (None, self.outside(within, top, foot)),
        };
        one.into_iter().chain(about)
    }

    /// The same of what is outside a shape: what is at the left of the rooms within it, between them and at the right.
    fn outside(&self, within: &Within, top: f64, foot: f64) -> Vec<(f64, f64)> {
        let room = &self.room;
        if foot <= room.y + 0.01 || top >= room.foot() - 0.01 {
            return Vec::new();
        }
        // The heights that the room is known at between the two, or the nearest where they are nearer each other.
        let (from, to) = (((top - room.y) / self.step).max(0.0), ((foot - room.y) / self.step).max(0.0));
        let last = within.rows.len() - 1;
        let (mut first, mut end) = ((from - 0.5 - 1e-6).ceil().max(0.0) as usize, (to + 0.5 + 1e-6).floor() as usize);
        first = first.min(last);
        if first >= end {
            first = (f64::midpoint(from, to) as usize).min(last);
            end = first + 1;
        }
        let free = within.free(first..end.min(last + 1));
        let mut at = -WIDE;
        let mut out: Vec<(f64, f64)> = Vec::with_capacity(free.len() + 1);
        for (l, r) in free {
            out.push((room.x + at, room.x + l));
            at = r;
        }
        out.push((room.x + at, room.x + WIDE));
        out
    }

    /// What something takes of the width between two heights, all together; none where it is not there.
    pub fn between(&self, top: f64, foot: f64) -> Option<(f64, f64)> {
        let room = &self.room;
        if foot <= room.y + 0.01 || top >= room.foot() - 0.01 {
            return None;
        }
        if self.spans.is_empty() {
            return Some((room.x, room.x + room.width));
        }
        let from = ((top - room.y) / self.step).floor().max(0.0) as usize;
        let to = ((foot - room.y) / self.step).ceil().max(0.0) as usize;
        let there = self.spans.iter().take(to).skip(from).flatten();
        let span = there.copied().reduce(|a, b| (a.0.min(b.0), a.1.max(b.1)));
        span.map(|(l, r)| (room.x + l, room.x + r))
    }
}

/// The widest part of a stretch of the page that nothing is in between two
/// heights: where it begins, and how wide it is.
pub fn free(away: &[Outline], (x, width): (f64, f64), top: f64, foot: f64) -> (f64, f64) {
    let mut there: Vec<(f64, f64)> = away.iter().flat_map(|o| o.takes(top, foot)).collect();
    if there.is_empty() {
        return (x, width);
    }
    there.sort_by(|a, b| a.0.total_cmp(&b.0));
    let (mut best, mut at) = ((x, 0.0), x);
    let end = x + width;
    for (left, right) in there {
        if left.min(end) - at > best.1 + 0.01 {
            best = (at, left.min(end) - at);
        }
        at = at.max(right);
    }
    if end - at > best.1 + 0.01 { (at, end - at) } else { best }
}

/// The parts of a height where nothing reaches all across a stretch of the page, from the top: where each begins and ends.
pub fn parted(away: &[Outline], (left, right): (f64, f64), top: f64, foot: f64) -> Vec<(f64, f64)> {
    let is_over = |o: &&Outline| !o.is_about() && o.room.x <= left && o.room.x + o.room.width >= right;
    let mut there: Vec<(f64, f64)> = Vec::new();
    for of in away.iter().filter(is_over) {
        let (from, to) = (of.room.y.max(top), of.room.foot().min(foot));
        if of.is_square() {
            there.push((from, to));
            continue;
        }
        let across = |y: &f64| of.takes(*y, y + 1.0).any(|(l, r)| l <= left && r >= right);
        let rows = (0..).map(|n| from + f64::from(n)).take_while(|y| *y < to);
        there.extend(rows.filter(across).map(|y| (y, y + 1.0)));
    }
    there.sort_by(|a, b| a.0.total_cmp(&b.0));
    let (mut out, mut at) = (Vec::new(), top);
    for (from, to) in there.into_iter().filter(|(from, to)| to > from) {
        if from > at {
            out.push((at, from));
        }
        at = at.max(to);
    }
    if foot > at {
        out.push((at, foot));
    }
    out
}

/// Every part of a stretch of the page that nothing is in between two
/// heights, from the left: where each begins, and how wide it is.
pub fn all_free(away: &[Outline], (x, width): (f64, f64), top: f64, foot: f64) -> Vec<(f64, f64)> {
    let mut there: Vec<(f64, f64)> = away.iter().flat_map(|o| o.takes(top, foot)).collect();
    there.sort_by(|a, b| a.0.total_cmp(&b.0));
    let (mut out, mut at) = (Vec::new(), x);
    let end = x + width;
    for (left, right) in there {
        if left.min(end) - at > 0.01 {
            out.push((at, left.min(end) - at));
        }
        at = at.max(right);
    }
    if end - at > 0.01 {
        out.push((at, end - at));
    }
    out
}

/// The next height at which something in the way ends, under another; or a little under that, where the text stands in a
/// shape, which has another room there.
pub fn next_foot(away: &[Outline], under: f64) -> Option<f64> {
    let foot = |o: &Outline| if o.is_about() { o.room.foot().min(under + FURTHER) } else { o.room.foot() };
    away.iter().map(foot).filter(|foot| *foot > under + 0.01).min_by(f64::total_cmp)
}

/// The text stands in a shape.
pub fn in_a_shape(away: &[Outline]) -> bool {
    away.iter().any(Outline::is_about)
}

/// The largest part of a stretch of the page between two heights that nothing is in the way of, no narrower than is
/// said: none where there is none.
pub fn largest(away: &[Outline], within: (f64, f64), (top, foot): (f64, f64), least: f64) -> Option<Rect> {
    let step = (foot - top) / TRIED as f64;
    let mut best: Option<Rect> = None;
    for n in 0..TRIED {
        let y = top + n as f64 * step;
        for m in n + 1..=TRIED {
            let height = (m - n) as f64 * step;
            let (x, width) = free(away, within, y, y + height);
            // The further down, the less there is.
            if step <= 0.0 || width < least.max(0.01) {
                break;
            }
            if best.is_none_or(|best| width * height > best.width * best.height + 0.01) {
                best = Some(Rect { x, y, width, height });
            }
        }
    }
    best
}

/// Where in a stretch of the page between two heights something so high has the widest room, the highest up of those
/// that are as wide: how far down, and the room there.
pub fn widest(away: &[Outline], within: (f64, f64), (top, foot): (f64, f64), high: f64) -> (f64, (f64, f64)) {
    let count = ((foot - high - top) / FURTHER).max(0.0) as usize;
    let mut best = (top, (within.0, 0.0));
    for y in (0..=count).map(|n| top + n as f64 * FURTHER) {
        let room = free(away, within, y, y + high);
        if room.1 > best.1.1 + 0.01 {
            best = (y, room);
        }
    }
    best
}

/// The first height from one down at which something so high has so much room in a stretch of the page as it asks for,
/// and that room; or, where it has that nowhere, the widest there is down to another height.
pub fn first_as_wide(
    away: &[Outline],
    within: (f64, f64),
    (top, foot): (f64, f64),
    high: f64,
    wide: f64,
) -> (f64, (f64, f64)) {
    let mut y = top;
    loop {
        let room = free(away, within, y, y + high);
        if room.1 + 0.01 >= wide.min(within.1) {
            return (y, room);
        }
        match next_foot(away, y).filter(|next| next + high <= foot + 0.01) {
            Some(next) => y = next,
            None => return widest(away, within, (top, foot), high),
        }
    }
}

/// Where something so large has room in a stretch of the page, from a height
/// down: under what is in its way, where that leaves it none beside it.
pub fn place(
    away: &[Outline],
    within: (f64, f64),
    mut y: f64,
    (width, height): (f64, f64),
    stands: Align,
) -> (f64, f64) {
    loop {
        let (x, room) = free(away, within, y, y + height);
        if room + 0.01 >= width.min(within.1) {
            let over = (room - width).max(0.0);
            let by = match stands {
                Align::Start | Align::Justified => 0.0,
                Align::Middle => over / 2.0,
                Align::End => over,
            };
            return (x + by, y);
        }
        match next_foot(away, y) {
            Some(foot) => y = foot,
            None => return (within.0, y),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const ROOM: Rect = Rect { x: 100.0, y: 50.0, width: 80.0, height: 80.0 };

    fn round(away: f64) -> Outline {
        Outline::of(&Shape::Round.sides(&ROOM), away)
    }

    #[test]
    fn a_round_thing_takes_more_at_its_middle_than_at_its_top() {
        let o = round(0.0);
        let width = |y: f64| o.between(y, y + 0.5).map_or(0.0, |(l, r)| r - l);
        assert!(width(51.0) < 32.0 && (width(90.0) - 80.0).abs() < 0.5, "{} {}", width(51.0), width(90.0));
        assert_eq!((o.between(40.0, 50.0), o.between(131.0, 140.0)), (None, None));
        // With the room about it, it is as a larger one.
        let (near, large) = (round(10.0), Outline::of(&Shape::Round.sides(&ROOM.grown(10.0)), 0.0));
        for y in [42.0, 50.0, 60.0, 90.0, 125.0, 138.0] {
            let (a, b) = (near.between(y, y + 1.0).unwrap(), large.between(y, y + 1.0).unwrap());
            assert!((a.0 - b.0).abs() < 3.0 && (a.1 - b.1).abs() < 3.0, "{y}: {a:?} {b:?}");
        }
        assert_eq!(near.moved(5.0, 3.0).room, Rect { x: 95.0, y: 43.0, width: 100.0, height: 100.0 });
    }

    #[test]
    fn a_thing_that_is_cut_or_turned_takes_what_it_reaches() {
        // Standing on its point.
        let three = Shape::corners(&[(0.0, 0.0), (1.0, 0.0), (0.5, 1.0)]);
        let o = Outline::of(&three.sides(&ROOM), 0.0);
        let (top, foot) = (o.between(50.0, 51.0).unwrap(), o.between(128.0, 129.0).unwrap());
        assert!(top.1 - top.0 > 78.0 && foot.1 - foot.0 < 4.0, "{top:?} {foot:?}");
        // A square turned by half of a right angle stands on its corner.
        let mut sides = Shape::Square.sides(&ROOM);
        turned(sides.as_flattened_mut(), (140.0, 90.0), 45.0);
        let o = Outline::of(&sides, 0.0);
        let (wide, high) = turned_size(80.0, 80.0, 45.0);
        assert!((o.room.width - wide).abs() < 0.01 && (wide - 113.14).abs() < 0.01 && wide == high);
        assert!(o.between(90.0, 91.0).unwrap().0 < 85.0 && o.between(34.0, 35.0).unwrap().0 > 135.0);
        // Its points are what is furthest from its middle, however much of its room it takes.
        let (half, small) = (0.5, Shape::corners(&[(0.2, 0.2), (0.6, 0.2), (0.4, 0.6)]));
        assert!((three.furthest() - half * 2f64.sqrt()).abs() < 1e-9 && three.furthest() == small.furthest());
        // A line has an outline too.
        let flat = Outline::of(&[[(10.0, 5.0), (60.0, 5.0)]], 4.0);
        assert_eq!(flat.between(2.0, 4.0), Some((6.0, 64.0)));
    }

    #[test]
    fn the_widest_part_that_is_free_is_found() {
        let at = |x: f64, width: f64| Outline::square(&Rect { x, y: 10.0, width, height: 20.0 }, 0.0);
        let room = (0.0, 100.0);
        assert_eq!(free(&[], room, 0.0, 5.0), room);
        assert_eq!(free(&[at(0.0, 30.0)], room, 12.0, 14.0), (30.0, 70.0));
        assert_eq!(free(&[at(20.0, 20.0)], room, 12.0, 14.0), (40.0, 60.0));
        assert_eq!(free(&[at(70.0, 20.0), at(0.0, 10.0)], room, 5.0, 14.0), (10.0, 60.0));
        assert_eq!(free(&[at(-5.0, 200.0)], room, 12.0, 14.0).1, 0.0);
        assert_eq!(free(&[at(0.0, 30.0)], room, 30.0, 40.0), room);
    }

    /// What is outside a shape in the room of the tests, with so much kept from it.
    fn about(shape: &Shape, away: f64) -> [Outline; 1] {
        [Outline::about(shape, &ROOM, &Pad { top: away, foot: away, start: away, end: away })]
    }

    #[test]
    fn what_is_within_a_shape_is_what_is_free_at_every_height() {
        let column = (100.0, 80.0);
        let at = |away: &[Outline], y: f64| free(away, column, y, y + 0.5);
        // At the very foot of one it is as little as there is of it.
        assert!(free(&about(&Shape::Round, 0.0), column, 129.9, 140.0).1 < 20.0);
        // Within a circle as much is free as a circle with that away from it is wide.
        for away in [0.0, 10.0] {
            let round = about(&Shape::Round, away);
            let r = 40.0 - away;
            for y in [52.0, 62.0, 75.0, 90.0, 110.0, 117.0, 127.0] {
                let wide = 2.0 * (r * r - (y + 0.25 - 90.0_f64).powi(2)).max(0.0).sqrt();
                let (x, width) = at(&round, y);
                assert!((width - wide).abs() < 2.5, "{y} with {away}: {width} and not {wide}");
                assert!(wide < 5.0 || (x + width / 2.0 - 140.0).abs() < 0.2, "{y}: {x} {width}");
            }
        }
        // A line has what is free at all of its height, and nothing stands over it or under it in what is kept clear.
        let round = about(&Shape::Round, 10.0);
        assert!(free(&round, column, 62.0, 90.0).1 < at(&round, 62.0).1 + 0.01);
        assert_eq!((at(&round, 55.0).1, at(&round, 121.0).1), (0.0, 0.0));
        // So large as it is drawn, it is the same.
        let larger = [round[0].times(2.0, (0.0, 0.0))];
        let (x, width) = free(&larger, (200.0, 160.0), 150.0, 151.0);
        assert!((x - 2.0 * at(&round, 75.0).0).abs() < 0.01 && (width - 2.0 * at(&round, 75.0).1).abs() < 0.01);
    }

    #[test]
    fn a_shape_that_is_a_square_has_all_that_the_square_has() {
        let square = Shape::corners(&[(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]);
        let pad = Pad { top: 7.3, foot: 3.1, start: 12.0, end: 5.0 };
        let o = [Outline::about(&square, &ROOM, &pad)];
        let there = ROOM.less(&pad);
        assert_eq!(free(&o, (there.x, there.width), there.y, there.foot()), (there.x, there.width));
        assert_eq!(free(&o, (100.0, 80.0), there.y, there.foot()), (there.x, there.width));
        assert_eq!(free(&o, (100.0, 80.0), there.y - 1.0, there.foot()).1, 0.0);
        let all = largest(&o, (100.0, 80.0), (there.y, there.foot()), 10.0).unwrap();
        assert!(
            (all.x, all.y, all.width) == (there.x, there.y, there.width) && (all.foot() - there.foot()).abs() < 0.01
        );
    }

    #[test]
    fn a_shape_that_is_hollow_has_a_room_at_either_side() {
        // Two legs, and what is over both.
        let legs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.7, 1.0), (0.7, 0.4), (0.4, 0.4), (0.4, 1.0), (0.0, 1.0)];
        let o = about(&Shape::corners(&legs), 0.0);
        let near = |all: &[(f64, f64)]| all.iter().map(|(x, w)| (x.round(), w.round())).collect::<Vec<_>>();
        assert_eq!(near(&all_free(&o, (100.0, 80.0), 90.0, 100.0)), [(100.0, 32.0), (156.0, 24.0)]);
        assert_eq!(near(&all_free(&o, (100.0, 80.0), 55.0, 65.0)), [(100.0, 80.0)]);
        assert_eq!(near(&[free(&o, (100.0, 80.0), 60.0, 100.0)]), [(100.0, 32.0)]);
        assert_eq!(widest(&o, (100.0, 80.0), (60.0, 130.0), 10.0).0, 60.0);
        // What has no room at a height is tried a little further down.
        assert_eq!((next_foot(&o, 60.0), next_foot(&o, 129.5), next_foot(&o, 130.0)), (Some(61.0), Some(130.0), None));
        assert_eq!(place(&about(&Shape::Round, 0.0), (100.0, 80.0), 50.0, (60.0, 10.0), Align::Start).1, 64.0);
    }

    #[test]
    fn what_has_no_room_beside_a_thing_stands_under_it() {
        let away = [Outline::square(&Rect { x: 0.0, y: 10.0, width: 60.0, height: 20.0 }, 0.0)];
        let at = |width: f64, stands: Align| place(&away, (0.0, 100.0), 5.0, (width, 12.0), stands);
        assert_eq!(at(30.0, Align::Start), (60.0, 5.0));
        assert_eq!(at(30.0, Align::End), (70.0, 5.0));
        assert_eq!(at(50.0, Align::Middle), (25.0, 30.0));
        let all = [Outline::across(&Rect { x: 40.0, y: 10.0, width: 1.0, height: 20.0 }, 2.0)];
        assert_eq!(place(&all, (0.0, 100.0), 5.0, (10.0, 12.0), Align::Start), (0.0, 32.0));
    }

    /// A circle, as four curves.
    fn drawn() -> Shape {
        let by = 0.551_784 / 2.0;
        let node = |(x, y): (f64, f64), (dx, dy): (f64, f64)| Node {
            x,
            y,
            before: Some(Handle { x: x - dx * by, y: y - dy * by }),
            after: Some(Handle { x: x + dx * by, y: y + dy * by }),
        };
        let points = vec![
            node((0.5, 0.0), (1.0, 0.0)),
            node((1.0, 0.5), (0.0, 1.0)),
            node((0.5, 1.0), (-1.0, 0.0)),
            node((0.0, 0.5), (0.0, -1.0)),
        ];
        Shape::Runs(vec![Run { open: false, points }])
    }

    #[test]
    fn what_is_drawn_with_curves_is_followed_as_what_is_round() {
        let (near, round) = (Outline::of(&drawn().sides(&ROOM), 6.0), round(6.0));
        let (within, circle) = (about(&drawn(), 5.0), about(&Shape::Round, 5.0));
        for y in [52.0, 60.0, 75.0, 90.0, 110.0, 125.0] {
            let (a, b) = (near.between(y, y + 1.0).unwrap(), round.between(y, y + 1.0).unwrap());
            assert!((a.0 - b.0).abs() < 0.5 && (a.1 - b.1).abs() < 0.5, "{y}: {a:?} {b:?}");
            let [a, b] = [&within, &circle].map(|of| free(of, (100.0, 80.0), y, y + 1.0));
            assert!((a.0 - b.0).abs() < 0.5 && (a.1 - b.1).abs() < 0.5, "{y}: {a:?} {b:?}");
        }
        assert!((drawn().furthest() - 0.5).abs() < 0.001 && !drawn().is_square() && !drawn().is_open());
        let said = serde_json::to_value(drawn()).unwrap();
        assert_eq!(serde_json::from_value::<Shape>(said).unwrap(), drawn());
    }

    #[test]
    fn what_is_open_is_a_line_with_nothing_within_it() {
        let node = |x: f64, y: f64| Node { x, y, before: None, after: None };
        let of =
            |open: bool| Shape::Runs(vec![Run { open, points: vec![node(0.0, 0.0), node(1.0, 0.5), node(0.0, 1.0)] }]);
        assert!(of(true).is_open() && of(true).is_square() && !of(false).is_open() && !of(false).is_square());
        assert_eq!((of(true).sides(&ROOM).len(), of(false).sides(&ROOM).len()), (2, 3));
        // What is hollow at its open side is filled no more than what it reaches.
        let o = Outline::of(&of(true).sides(&ROOM), 0.0);
        let (left, right) = o.between(69.0, 70.0).unwrap();
        assert!(left > 136.0 && right < 143.0, "{left} {right}");
        assert!(o.between(50.0, 130.0).unwrap().0 < 101.0);
        let closed =
            |shape: &Shape| matches!(shape.curve(10.0, 10.0, 0.0).0.last(), Some(typst::visualize::CurveItem::Close));
        assert!(!closed(&of(true)) && closed(&of(false)));
    }
}
