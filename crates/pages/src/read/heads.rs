//! What stands at the ends of a line: an arrowhead, or a dot. They are as large as the line is thick, within its length,
//! and the line ends in them, so that it does not reach past a point.

use serde::{Deserialize, Serialize};
use typst::layout::{Abs, Point, Size};
use typst::visualize::Curve;

use super::shapes::{Node, Run, Shape, Side, sides_through};
use super::sheet::Rect;

/// What a line has at one end.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Head {
    #[default]
    None,
    /// Two lines that meet in a point.
    Arrow,
    /// The same filled.
    Triangle,
    Dot,
}

/// How long and how wide they are, in parts of how thick the line is.
const LONG: f64 = 6.0;
const WIDE: f64 = 5.0;
const ROUND: f64 = 4.5;
/// The line ends so far into a filled one, in parts of it, so that nothing is seen between them.
const INTO: f64 = 0.1;
/// Both together take no more of the line than this.
const MOST: f64 = 0.9;
/// A curve is measured in so many steps.
const STEPS: usize = 32;

impl Head {
    /// How far it reaches along the line.
    fn long(self, thick: f64) -> f64 {
        match self {
            Head::None => 0.0,
            Head::Arrow | Head::Triangle => LONG * thick,
            Head::Dot => ROUND * thick,
        }
    }
}

/// What is drawn at an end.
#[derive(Debug, Clone, PartialEq)]
pub enum Mark {
    /// From point to point, as thick as the line.
    Open([(f64, f64); 3]),
    Filled([(f64, f64); 3]),
    /// About a point, and so far from it.
    Round((f64, f64), f64),
}

impl Mark {
    /// The lines about it, which text keeps clear of.
    pub fn sides(&self) -> Vec<Side> {
        match self {
            Mark::Open(points) | Mark::Filled(points) => sides_through(points),
            Mark::Round((x, y), far) => {
                Shape::Round.sides(&Rect { x: x - far, y: y - far, width: 2.0 * far, height: 2.0 * far })
            }
        }
    }

    pub fn curve(&self) -> Curve {
        let point = |(x, y): (f64, f64)| Point::new(Abs::pt(x), Abs::pt(y));
        let mut curve = Curve::new();
        match self {
            Mark::Open([a, b, c]) | Mark::Filled([a, b, c]) => {
                curve.move_(point(*a));
                curve.line(point(*b));
                curve.line(point(*c));
                if matches!(self, Mark::Filled(_)) {
                    curve.close();
                }
            }
            Mark::Round((x, y), far) => {
                curve = Curve::ellipse(Size::splat(Abs::pt(2.0 * far)));
                curve.translate(point((x - far, y - far)));
                curve.close();
            }
        }
        curve
    }
}

/// A line in a room, with what it has at its ends: how far it is itself drawn, in parts of the room as before, and what
/// is drawn at them, in points from the corner of that.
pub fn headed(shape: &Shape, (width, height): (f64, f64), thick: f64, heads: [Head; 2]) -> (Shape, Vec<Mark>) {
    let Shape::Runs(runs) = shape else { return (shape.clone(), Vec::new()) };
    if heads == [Head::None; 2] || thick <= 0.0 {
        return (shape.clone(), Vec::new());
    }
    let mut marks = Vec::new();
    let mut one = |run: &Run| {
        // In points, or what is so far along it would be another length across than down.
        let mut points = run.points.iter().map(|node| scaled(node, width, height)).collect::<Vec<_>>();
        let all: f64 = points.windows(2).map(|two| long(&two[0], &two[1])).sum();
        let takes: f64 = heads.iter().map(|head| head.long(thick)).sum();
        let by = if takes > all * MOST { all * MOST / takes } else { 1.0 };
        for (end, head) in heads.into_iter().enumerate() {
            if head != Head::None && all > 0.0 {
                points = turned_about(points, end == 1);
                marks.push(put(&mut points, head, thick * by, by));
                points = turned_about(points, end == 1);
            }
        }
        let back = |of: f64| if of > 0.0 { 1.0 / of } else { 0.0 };
        let points = points.iter().map(|node| scaled(node, back(width), back(height))).collect();
        Run { open: run.open, points }
    };
    let runs = runs.iter().map(|run| if run.open && run.points.len() > 1 { one(run) } else { run.clone() });
    let runs = runs.collect();
    (Shape::Runs(runs), marks)
}

/// Puts what stands at the first end of a line there, for a line so thick, and has that begin within it.
fn put(points: &mut Vec<Node>, head: Head, thick: f64, by: f64) -> Mark {
    let tip = (points[0].x, points[0].y);
    let long = head.long(thick);
    let base = begun(points.clone(), long);
    let (dx, dy) = (base[0].x - tip.0, base[0].y - tip.1);
    let far = dx.hypot(dy).max(1e-9);
    let (dx, dy) = (dx / far, dy / far);
    let at = |along: f64, aside: f64| (tip.0 + dx * along - dy * aside, tip.1 + dy * along + dx * aside);
    let half = WIDE * thick / 2.0;
    match head {
        Head::Arrow => {
            // Its two lines are as thick as the other, and what is seen of them meets where that ends.
            let slope = half.atan2(long).sin();
            let from = (thick / by / 2.0 / slope).min(long * 0.8);
            *points = begun(std::mem::take(points), from);
            Mark::Open([at(long, half), at(from, 0.0), at(long, -half)])
        }
        Head::Dot => {
            *points = begun(std::mem::take(points), long * (1.0 - INTO));
            Mark::Round(at(long / 2.0, 0.0), long / 2.0)
        }
        _ => {
            *points = begun(std::mem::take(points), long * (1.0 - INTO));
            Mark::Filled([at(long, half), at(0.0, 0.0), at(long, -half)])
        }
    }
}

fn scaled(node: &Node, x: f64, y: f64) -> Node {
    let by = |of: super::shapes::Handle| super::shapes::Handle { x: of.x * x, y: of.y * y };
    Node { x: node.x * x, y: node.y * y, before: node.before.map(by), after: node.after.map(by) }
}

/// The same from the other end, where that is asked for.
fn turned_about(mut points: Vec<Node>, is_turned: bool) -> Vec<Node> {
    if is_turned {
        points.reverse();
        points.iter_mut().for_each(|node| std::mem::swap(&mut node.before, &mut node.after));
    }
    points
}

fn long(a: &Node, b: &Node) -> f64 {
    let at = |n: usize| super::shapes::along(a, b, n as f64 / STEPS as f64);
    if a.after.is_none() && b.before.is_none() {
        return (b.x - a.x).hypot(b.y - a.y);
    }
    (0..STEPS).map(|n| (at(n), at(n + 1))).map(|(p, q)| (q.0 - p.0).hypot(q.1 - p.1)).sum()
}

/// A line without so much of its beginning; it never goes whole.
fn begun(mut points: Vec<Node>, mut less: f64) -> Vec<Node> {
    while points.len() > 2 && long(&points[0], &points[1]) <= less {
        less -= long(&points[0], &points[1]);
        points.remove(0);
    }
    let (a, b) = (points[0], points[1]);
    let all = long(&a, &b);
    if less <= 0.0 || all <= 0.0 {
        return points;
    }
    let mut t = (less / all).min(0.99);
    if a.after.is_some() || b.before.is_some() {
        // How far it has come at each step of its way.
        let at = |n: usize| super::shapes::along(&a, &b, n as f64 / STEPS as f64);
        let mut come = 0.0;
        for n in 0..STEPS {
            let step = (at(n + 1).0 - at(n).0).hypot(at(n + 1).1 - at(n).1);
            if come + step >= less {
                t = (n as f64 + if step > 0.0 { (less - come) / step } else { 0.0 }) / STEPS as f64;
                break;
            }
            come += step;
        }
    }
    let [first, second] = super::shapes::from_on(&a, &b, t);
    (points[0], points[1]) = (first, second);
    points
}

#[cfg(test)]
mod tests {
    use super::*;

    fn line(points: &[(f64, f64)]) -> Shape {
        let node = |&(x, y): &(f64, f64)| Node { x, y, before: None, after: None };
        Shape::Runs(vec![Run { open: true, points: points.iter().map(node).collect() }])
    }

    fn near(a: (f64, f64), b: (f64, f64)) {
        assert!((a.0 - b.0).hypot(a.1 - b.1) < 0.01, "{a:?} {b:?}");
    }

    #[test]
    fn an_arrowhead_ends_where_the_line_did_and_the_line_within_it() {
        let straight = line(&[(0.0, 0.0), (1.0, 0.0)]);
        let (shaft, marks) = headed(&straight, (100.0, 0.0), 2.0, [Head::None, Head::Triangle]);
        let [Mark::Filled([a, tip, b])] = marks[..] else { panic!("{marks:?}") };
        near(tip, (100.0, 0.0));
        near(a, (88.0, -5.0));
        near(b, (88.0, 5.0));
        let Shape::Runs(runs) = &shaft else { panic!() };
        assert!(runs[0].points[0].x == 0.0 && (runs[0].points[1].x - 0.892).abs() < 1e-9, "{runs:?}");
        // The point of one that is not filled is so far in that what is drawn of it ends where the line did.
        let (_, marks) = headed(&straight, (100.0, 0.0), 2.0, [Head::Arrow, Head::Dot]);
        let [Mark::Open([_, at, _]), Mark::Round(middle, far)] = marks[..] else { panic!("{marks:?}") };
        assert!(at.0 > 2.0 && at.0 < 3.5, "{at:?}");
        near(middle, (95.5, 0.0));
        assert_eq!(far, 4.5);
    }

    #[test]
    fn on_a_short_line_they_are_smaller_and_on_a_curve_they_go_with_it() {
        let (shaft, marks) =
            headed(&line(&[(0.0, 0.0), (1.0, 0.0)]), (10.0, 0.0), 2.0, [Head::Triangle, Head::Triangle]);
        assert_eq!(marks.len(), 2);
        let Shape::Runs(runs) = &shaft else { panic!() };
        assert!(runs[0].points[0].x < runs[0].points[1].x);
        // A quarter of a circle that ends downwards has its head turned nearly so.
        use crate::read::shapes::Handle;
        let bent = Shape::Runs(vec![Run {
            open: true,
            points: vec![
                Node { x: 0.0, y: 0.0, before: None, after: Some(Handle { x: 0.55, y: 0.0 }) },
                Node { x: 1.0, y: 1.0, before: Some(Handle { x: 1.0, y: 0.45 }), after: None },
            ],
        }]);
        let (_, marks) = headed(&bent, (100.0, 100.0), 1.0, [Head::None, Head::Triangle]);
        let [Mark::Filled([a, tip, b])] = marks[..] else { panic!("{marks:?}") };
        near(tip, (100.0, 100.0));
        assert!((a.1 - b.1).abs() < 0.5 && (a.0 - b.0).abs() > 4.9 && a.1 < 95.0, "{a:?} {b:?}");
    }
}
