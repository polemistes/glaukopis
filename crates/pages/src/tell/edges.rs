//! The lines about something, a paragraph, a cell or a box, which stand within its sides.
//!
//! Where all four are alike they are one line that goes all the way about it, along its shape and its round corners.
//! Where they are not, each side has its own. In round corners the line of one side goes over into that of the next, and
//! grows thicker or thinner on the way; it is whole there, also where it is dashed. With straight corners the lines at
//! the top and at the foot go all the way across, and those at the sides stand between them.

use typst::layout::{Abs, Frame, FrameItem, GroupItem};
use typst::syntax::Span;
use typst::visualize::{Curve, CurveItem, DashPattern, FillRule, FixedStroke, Geometry};

use super::drawing::{fill, point, size};
use crate::read::colour;
use crate::read::settings::{Edge, Edges, Look};
use crate::read::shapes::{Shape, rounded};

/// Draws the lines of a look about a room. One that goes on from the box before is open at its top, and one that goes on
/// in the next at its foot.
pub(super) fn drawn(
    look: &Look,
    shape: &Shape,
    [x, y, width, height]: [f64; 4],
    (begins, ends): (bool, bool),
    frame: &mut Frame,
) {
    let edges = look.edges();
    let dash = (!look.border_dash.is_empty()).then(|| DashPattern {
        array: look.border_dash.iter().map(|of| Abs::pt(of.max(0.0))).collect(),
        phase: Abs::zero(),
    });
    let stroke = |of: &Edge| FixedStroke {
        dash: dash.clone(),
        ..FixedStroke::from_pair(colour::paint(of.colour), Abs::pt(of.width))
    };
    let is_round = *shape == Shape::Square && look.corners > 0.0 && begins && ends;
    let alike = edges[0].filter(|first| edges.iter().all(|one| *one == Some(*first)));
    if let Some(all) = alike.filter(|_| is_round || *shape != Shape::Square) {
        let line = all.width;
        let mut curve = shape.curve((width - line).max(0.0), (height - line).max(0.0), look.corners - line / 2.0);
        if !matches!(curve.0.last(), Some(CurveItem::Close)) {
            curve.close();
        }
        let shape = Geometry::Curve(curve).stroked(stroke(&all));
        frame.push(point(x + line / 2.0, y + line / 2.0), FrameItem::Shape(shape, Span::detached()));
        return;
    }
    if is_round {
        return in_round_corners(edges, look.corners, [x, y, width, height], frame);
    }
    let [top, foot, start, end] = edges;
    let (top, foot) = (top.filter(|_| begins), foot.filter(|_| ends));
    // Where they are alike it is nothing to see which of two is drawn where they meet.
    let there: Vec<Edge> = edges.iter().flatten().copied().collect();
    let clear = |of: Option<Edge>| of.map_or(0.0, |of| of.width);
    let (over, under) = if there.iter().all(|one| *one == there[0]) { (0.0, 0.0) } else { (clear(top), clear(foot)) };
    let (down, high) = (y + over, (height - over - under).max(0.0));
    let sides = [
        top.map(|of| (of, [x, y, width, of.width])),
        foot.map(|of| (of, [x, y + height - of.width, width, of.width])),
        start.map(|of| (of, [x, down, of.width, high])),
        end.map(|of| (of, [x + width - of.width, down, of.width, high])),
    ];
    for (nth, side) in sides.into_iter().enumerate() {
        let Some((of, room)) = side else { continue };
        if dash.is_none() {
            fill(frame, room, of.colour);
            continue;
        }
        // Along the middle of where a whole line would be.
        let ([x, y, width, height], half) = (room, of.width / 2.0);
        let (from, to) = if nth < 2 { ((x, y + half), (width, 0.0)) } else { ((x + half, y), (0.0, height)) };
        let shape = Geometry::Line(point(to.0, to.1)).stroked(stroke(&of));
        frame.push(point(from.0, from.1), FrameItem::Shape(shape, Span::detached()));
    }
}

/// Lines that are not alike about round corners: what is between two such rooms, the inner as much smaller at each side
/// as the line there is thick. Each colour has its sides of that, which meet from corner to corner.
fn in_round_corners(edges: Edges, corners: f64, [x, y, width, height]: [f64; 4], frame: &mut Frame) {
    let round = corners.min(width / 2.0).min(height / 2.0).max(0.0);
    let [top, foot, start, end] = edges.map(|of| of.map_or(0.0, |of| of.width));
    let within = [start, top, (width - start - end).max(0.0), (height - top - foot).max(0.0)];
    let mut ring = rounded([0.0, 0.0, width, height], [(round, round); 4]);
    let left = |line: f64| (round - line).max(0.0);
    if within[2] > 0.0 && within[3] > 0.0 {
        let inner =
            [(left(start), left(top)), (left(end), left(top)), (left(end), left(foot)), (left(start), left(foot))];
        ring.0.extend(rounded(within, inner).0);
    }
    let drawn = |colour: &str| {
        let shape = Geometry::Curve(ring.clone()).filled(colour::paint(colour));
        FrameItem::Shape(typst::visualize::Shape { fill_rule: FillRule::EvenOdd, ..shape }, Span::detached())
    };
    let mut colours: Vec<&str> = edges.iter().flatten().map(|of| of.colour).collect();
    colours.sort_unstable();
    colours.dedup();
    // Where a side has none, the two rooms have one side there, which some programs draw as the finest of lines: so
    // nothing is drawn but at those that have one.
    if let ([one], true) = (&colours[..], edges.iter().all(Option::is_some)) {
        return frame.push(point(x, y), drawn(one));
    }
    // From each corner inwards to where the two lines that meet there have parted.
    let inwards = |across: f64, down: f64| {
        let most = across.max(down);
        if most <= 0.0 { (round, round) } else { (across * (round / most).max(1.0), down * (round / most).max(1.0)) }
    };
    let (a, b, c, d) = (inwards(start, top), inwards(end, top), inwards(end, foot), inwards(start, foot));
    let outer = [(0.0, 0.0), (width, 0.0), (width, height), (0.0, height)];
    let inner = [(a.0, a.1), (width - b.0, b.1), (width - c.0, height - c.1), (d.0, height - d.1)];
    // The top is between the first two corners, and so on round it.
    let parts = [(0, 1), (2, 3), (3, 0), (1, 2)];
    for colour in colours {
        let mut clip = Curve::new();
        for (_, (from, to)) in edges.iter().zip(parts).filter(|(of, _)| of.is_some_and(|of| of.colour == colour)) {
            let at = |(x, y): (f64, f64)| point(x, y);
            clip.move_(at(outer[from]));
            clip.line(at(outer[to]));
            clip.line(at(inner[to]));
            clip.line(at(inner[from]));
            clip.close();
        }
        let mut alone = Frame::soft(size(width, height));
        alone.push(point(0.0, 0.0), drawn(colour));
        let mut group = GroupItem::new(alone);
        group.clip = Some(clip);
        frame.push(point(x, y), FrameItem::Group(group));
    }
}
