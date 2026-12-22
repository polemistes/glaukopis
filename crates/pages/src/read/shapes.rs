//! Shapes: how boxes and pictures are cut and turned, and the outlines that
//! text keeps clear of.
//!
//! An outline is what something takes of the page at every height, with the
//! room the text is to keep from it. So a line that stands at a height asks
//! what is free there, whatever the shape is, and nothing else has to know of
//! circles and corners. What is hollow at a side is filled: a line goes past
//! a thing on one side of it, and not into it.

use std::f64::consts::TAU;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use typst::layout::{Abs, Point, Size};
use typst::visualize::Curve;

use super::settings::Align;
use super::sheet::Rect;

/// What a box or a picture is cut to.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Shape {
    #[default]
    Square,
    /// Round, as wide and as high as its room.
    Round,
    /// From point to point, each said in parts of its width and its height.
    Points(Vec<(f64, f64)>),
}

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

/// The points of an ellipse as it is followed by lines.
const ROUND: usize = 96;
/// An outline is known at this many heights at most.
const HEIGHTS: f64 = 400.0;
/// As wide as something that nothing is to stand beside.
const WIDE: f64 = 1.0e6;

impl Shape {
    /// The points it goes through in a room.
    pub fn points(&self, room: &Rect) -> Vec<(f64, f64)> {
        let at = |&(x, y): &(f64, f64)| (room.x + x * room.width, room.y + y * room.height);
        match self {
            Shape::Square => [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)].iter().map(at).collect(),
            Shape::Round => (0..ROUND)
                .map(|n| (n as f64 / ROUND as f64 * TAU).sin_cos())
                .map(|(sin, cos)| at(&(0.5 + cos / 2.0, 0.5 + sin / 2.0)))
                .collect(),
            Shape::Points(all) => all.iter().map(at).collect(),
        }
    }

    /// How far its outermost point is from its middle, in parts of how wide and how high it is.
    pub fn furthest(&self) -> f64 {
        match self {
            Shape::Square => std::f64::consts::FRAC_1_SQRT_2,
            Shape::Round => 0.5,
            Shape::Points(all) => {
                // A part of the room it is in may be all that it takes.
                let least = |of: fn(&(f64, f64)) -> f64| all.iter().map(of).fold(f64::INFINITY, f64::min);
                let most = |of: fn(&(f64, f64)) -> f64| all.iter().map(of).fold(f64::NEG_INFINITY, f64::max);
                let (left, top) = (least(|p| p.0), least(|p| p.1));
                let (wide, high) = (most(|p| p.0) - left, most(|p| p.1) - top);
                let from_middle =
                    |at: f64, from: f64, long: f64| if long > 0.0 { (at - from) / long - 0.5 } else { 0.0 };
                let of = |&(x, y): &(f64, f64)| from_middle(x, left, wide).hypot(from_middle(y, top, high));
                all.iter().map(of).fold(0.5, f64::max)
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
            Shape::Square => {
                // As near to a quarter of a circle as one curve comes.
                let by = corners * (1.0 - 0.551_784);
                let (w, h, r) = (width, height, corners);
                let mut curve = Curve::new();
                curve.move_(point(r, 0.0));
                curve.line(point(w - r, 0.0));
                curve.cubic(point(w - by, 0.0), point(w, by), point(w, r));
                curve.line(point(w, h - r));
                curve.cubic(point(w, h - by), point(w - by, h), point(w - r, h));
                curve.line(point(r, h));
                curve.cubic(point(by, h), point(0.0, h - by), point(0.0, h - r));
                curve.line(point(0.0, r));
                curve.cubic(point(0.0, by), point(by, 0.0), point(r, 0.0));
                curve.close();
                curve
            }
            Shape::Round => {
                let mut curve = Curve::ellipse(size(width, height));
                curve.close();
                curve
            }
            Shape::Points(_) => {
                let mut curve = Curve::new();
                for (n, (x, y)) in self.points(&Rect { x: 0.0, y: 0.0, width, height }).into_iter().enumerate() {
                    if n == 0 { curve.move_(point(x, y)) } else { curve.line(point(x, y)) }
                }
                curve.close();
                curve
            }
        }
    }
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
        Outline { room: room.grown(away), step: 0.0, spans: Arc::default() }
    }

    /// A room, and all that is at the sides of it.
    pub fn across(room: &Rect, away: f64) -> Outline {
        Outline::square(&Rect { x: room.x - WIDE, width: room.width + 2.0 * WIDE, ..*room }, away)
    }

    /// What lies within the lines from point to point, and so much about it.
    pub fn of(points: &[(f64, f64)], away: f64) -> Outline {
        let away = away.max(0.0);
        let least = |of: fn(&(f64, f64)) -> f64| points.iter().map(of).fold(f64::INFINITY, f64::min);
        let most = |of: fn(&(f64, f64)) -> f64| points.iter().map(of).fold(f64::NEG_INFINITY, f64::max);
        let (left, right, top, foot) = (least(|p| p.0), most(|p| p.0), least(|p| p.1), most(|p| p.1));
        if points.len() < 2 || foot - top < 0.01 {
            let room = if points.is_empty() {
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
        for (n, &a) in points.iter().enumerate() {
            let b = points[(n + 1) % points.len()];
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
        Outline { room, step, spans }
    }

    /// It takes all of its room.
    pub fn is_square(&self) -> bool {
        self.spans.is_empty()
    }

    /// The same, so much further to the right and down.
    pub fn moved(&self, x: f64, y: f64) -> Outline {
        Outline { room: Rect { x: self.room.x + x, y: self.room.y + y, ..self.room }, ..self.clone() }
    }

    /// The same, so many times as large about a point.
    pub fn times(&self, by: f64, about: (f64, f64)) -> Outline {
        let spans = self.spans.iter().map(|span| span.map(|(l, r)| (l * by, r * by)));
        Outline { room: self.room.times(by, about), step: self.step * by, spans: spans.collect() }
    }

    /// What it takes of the width between two heights; none where it is not there.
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
    let mut there: Vec<(f64, f64)> = away.iter().filter_map(|o| o.between(top, foot)).collect();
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

/// Every part of a stretch of the page that nothing is in between two
/// heights, from the left: where each begins, and how wide it is.
pub fn all_free(away: &[Outline], (x, width): (f64, f64), top: f64, foot: f64) -> Vec<(f64, f64)> {
    let mut there: Vec<(f64, f64)> = away.iter().filter_map(|o| o.between(top, foot)).collect();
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

/// The next height at which something in the way ends, under another.
pub fn next_foot(away: &[Outline], under: f64) -> Option<f64> {
    away.iter().map(|o| o.room.foot()).filter(|foot| *foot > under + 0.01).min_by(f64::total_cmp)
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
        Outline::of(&Shape::Round.points(&ROOM), away)
    }

    #[test]
    fn a_round_thing_takes_more_at_its_middle_than_at_its_top() {
        let o = round(0.0);
        let width = |y: f64| o.between(y, y + 0.5).map_or(0.0, |(l, r)| r - l);
        assert!(width(51.0) < 32.0 && (width(90.0) - 80.0).abs() < 0.5, "{} {}", width(51.0), width(90.0));
        assert_eq!((o.between(40.0, 50.0), o.between(131.0, 140.0)), (None, None));
        // With the room about it, it is as a larger one.
        let (near, large) = (round(10.0), Outline::of(&Shape::Round.points(&ROOM.grown(10.0)), 0.0));
        for y in [42.0, 50.0, 60.0, 90.0, 125.0, 138.0] {
            let (a, b) = (near.between(y, y + 1.0).unwrap(), large.between(y, y + 1.0).unwrap());
            assert!((a.0 - b.0).abs() < 3.0 && (a.1 - b.1).abs() < 3.0, "{y}: {a:?} {b:?}");
        }
        assert_eq!(near.moved(5.0, 3.0).room, Rect { x: 95.0, y: 43.0, width: 100.0, height: 100.0 });
    }

    #[test]
    fn a_thing_that_is_cut_or_turned_takes_what_it_reaches() {
        // Standing on its point.
        let three = Shape::Points(vec![(0.0, 0.0), (1.0, 0.0), (0.5, 1.0)]);
        let o = Outline::of(&three.points(&ROOM), 0.0);
        let (top, foot) = (o.between(50.0, 51.0).unwrap(), o.between(128.0, 129.0).unwrap());
        assert!(top.1 - top.0 > 78.0 && foot.1 - foot.0 < 4.0, "{top:?} {foot:?}");
        // A square turned by half of a right angle stands on its corner.
        let mut points = Shape::Square.points(&ROOM);
        turned(&mut points, (140.0, 90.0), 45.0);
        let o = Outline::of(&points, 0.0);
        let (wide, high) = turned_size(80.0, 80.0, 45.0);
        assert!((o.room.width - wide).abs() < 0.01 && (wide - 113.14).abs() < 0.01 && wide == high);
        assert!(o.between(90.0, 91.0).unwrap().0 < 85.0 && o.between(34.0, 35.0).unwrap().0 > 135.0);
        // Its points are what is furthest from its middle, however much of its room it takes.
        let (half, small) = (0.5, Shape::Points(vec![(0.2, 0.2), (0.6, 0.2), (0.4, 0.6)]));
        assert!((three.furthest() - half * 2f64.sqrt()).abs() < 1e-9 && three.furthest() == small.furthest());
        // A line has an outline too.
        let flat = Outline::of(&[(10.0, 5.0), (60.0, 5.0)], 4.0);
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
}
