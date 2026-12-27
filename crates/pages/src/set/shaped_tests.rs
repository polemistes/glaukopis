//! Text within the shape of its box: a circle, and what goes from point to point.

use serde_json::{Value, json};

use super::book::Book;
use super::feet_tests::noted;
use super::flow::{Flow, Of, Stands};
use super::flow_tests::{look_at, prose};
use super::paging::{Page, PageBox, pages};
use super::table_tests::table;
use crate::laid_tests::{doc, element, nothing_reaches, stands_in, the};
use crate::page_tests::{STYLE, corners, design, figure, gallery, in_box, nothing_is_lost, shown_in};
use crate::read::design::Design;
use crate::read::reading_tests::{read_in, read_with_pictures, section, shows, with_boxed};
use crate::read::shapes::{Shape, Side};
use crate::read::sheet::{BoxDesign, Rect};
use crate::set::book_tests::letters_are_within;
use crate::tell::letters::first_in;
use crate::tell::map_tests::maps_are_right;
use glaukopis_document::fixtures::{kind, text};
use glaukopis_document::{Block, Document, Section};

fn and(mut of: Value, more: &Value) -> Value {
    of.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    of
}

fn round(more: Value) -> Value {
    and(json!({"shape": "round", "ground": "#e6dcc8"}), &more)
}

/// The points that the lines of a shape go between.
fn starts(sides: &[Side]) -> Vec<(f64, f64)> {
    sides.iter().map(|side| side[0]).collect()
}

fn points(points: Value) -> Value {
    json!({"shape": corners(&points), "ground": "#d3e0dc"})
}

/// What is drawn with curves: pointed over, and round under that.
fn drop_shape() -> Value {
    json!({"runs": [{"points": [
        {"x": 0.5, "y": 0, "out": {"x": 0.6, "y": 0.3}},
        {"x": 1, "y": 0.65, "in": {"x": 1, "y": 0.4}, "out": {"x": 1, "y": 0.85}},
        {"x": 0.5, "y": 1, "in": {"x": 0.78, "y": 1}, "out": {"x": 0.22, "y": 1}},
        {"x": 0, "y": 0.65, "in": {"x": 0, "y": 0.85}, "out": {"x": 0, "y": 0.4}}
    ]}]})
}

/// The shapes that the window offers besides the circle, one with two legs, a star drawn in one stroke, and one that is
/// narrower in the middle than over it and under it.
fn shapes() -> Vec<(&'static str, Value)> {
    vec![
        ("diamond", points(json!([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]))),
        ("triangle", points(json!([[0.5, 0], [1, 1], [0, 1]]))),
        ("slant", points(json!([[0.25, 0], [1, 0], [1, 1], [0, 1]]))),
        ("legs", points(json!([[0, 0], [1, 0], [1, 1], [0.65, 1], [0.65, 0.4], [0.35, 0.4], [0.35, 1], [0, 1]]))),
        ("star", points(json!([[0.5, 0], [0.8, 1], [0, 0.38], [1, 0.38], [0.2, 1]]))),
        ("glass", points(json!([[0, 0], [1, 0], [0.6, 0.5], [1, 1], [0, 1], [0.4, 0.5]]))),
        ("drop", json!({"shape": drop_shape(), "ground": "#d3e0dc"})),
    ]
}

/// An element with these paragraphs, whose name is not printed.
fn told(id: &str, blocks: Vec<Block>) -> Section {
    Section { depth: 1, ..section(id, 1, "", blocks) }
}

fn with_boxes(boxes: Value) -> Design {
    let page = json!({"width": 420, "height": 420, "outer": 20, "boxes": boxes});
    design(json!({"pages": {"first": page}, "uses": {"all": {"page": "first", "then": ["text"]}}}))
}

fn book_of(doc: &Document, d: Design, pictures: Option<&std::path::Path>) -> Book {
    let book = Book::new(read_with_pictures(doc, &d, STYLE, pictures.map(Into::into)), d);
    nothing_is_lost(&book.flow, &book.pages);
    letters_are_within(&book.flow, &book.pages);
    maps_are_right(doc, &book);
    // The same comes out each time.
    assert!(pages(&book.flow, &book.design) == book.pages);
    book
}

/// Whether a point is within lines from point to point, however often they go round it.
fn is_within(points: &[(f64, f64)], (x, y): (f64, f64)) -> bool {
    let mut round = 0;
    for (n, &a) in points.iter().enumerate() {
        let b = points[(n + 1) % points.len()];
        let side = (b.0 - a.0) * (y - a.1) - (x - a.0) * (b.1 - a.1);
        match (a.1 <= y, b.1 <= y) {
            (true, false) if side > 0.0 => round += 1,
            (false, true) if side < 0.0 => round -= 1,
            _ => {}
        }
    }
    round != 0
}

/// What each thing in a box takes of the page, but for the lines with a word that is wider than they are: the letters of
/// a line, without those that its style lets hang out of it, a picture, a table, a ground.
fn rooms(flow: &Flow, of: &PageBox) -> Vec<Rect> {
    let mut out = Vec::new();
    for piece in of.holds.pieces() {
        let scale = piece.scale();
        for put in &piece.filled.things {
            let (x, y) = piece.at(put);
            let (over, left, width, height) = match &put.what {
                Stands::Line(line) if !line.too_wide() => {
                    let text = flow.text(put.of).unwrap();
                    let (set, (up, down)) = (text.set(line), text.reach(line));
                    if set.width <= 0.0 {
                        continue;
                    }
                    let (from, to) = (set.start.max(0.0), (set.start + set.width).min(line.room.width));
                    (up, from, to - from, up + down)
                }
                Stands::Whole { .. } if matches!(put.of, Of::Item(_)) => {
                    let frame = flow.whole(put.of).unwrap();
                    (frame.ascent().to_pt(), 0.0, frame.width().to_pt(), frame.height().to_pt())
                }
                Stands::Picture { width, height, .. }
                | Stands::Table { width, height, .. }
                | Stands::Ground { width, height, .. } => (0.0, 0.0, *width, *height),
                _ => continue,
            };
            out.push(Rect { x: x + left * scale, y: y - over * scale, width: width * scale, height: height * scale });
        }
    }
    out
}

/// Holds that all that stands in a box stands within its shape, so far from its outline as its insets say: the same at
/// every side.
fn stands_within(flow: &Flow, page: &Page, name: &str, away: f64) {
    let of = the(page, name);
    let outline = starts(&of.shape.sides(&of.room));
    let away = (away - 1.0).max(0.0);
    let all = rooms(flow, of);
    assert!(!all.is_empty(), "nothing stands in {name}");
    for Rect { x, y, width, height } in all {
        for corner in [(x, y), (x + width, y), (x, y + height), (x + width, y + height)] {
            for n in 0..12 {
                let (sin, cos) = (f64::from(n) / 12.0 * std::f64::consts::TAU).sin_cos();
                // What stands on the line itself is within it.
                let middle = (of.room.x + of.room.width / 2.0 - corner.0, of.room.y + of.room.height / 2.0 - corner.1);
                let near = 1.0 / middle.0.hypot(middle.1).max(1.0);
                let at = (corner.0 + cos * away + middle.0 * near, corner.1 + sin * away + middle.1 * near);
                assert!(is_within(&outline, at), "{x} {y}, {width} by {height}, is not within {name}: {:?}", of.room);
            }
        }
    }
}

/// How wide each line in a box is that reaches both its sides, by the heights they stand at.
fn widths(flow: &Flow, page: &Page, name: &str) -> Vec<(f64, f64)> {
    let mut out: Vec<(f64, f64)> = Vec::new();
    for piece in the(page, name).holds.pieces() {
        for put in &piece.filled.things {
            if let Stands::Line(line) = &put.what {
                assert!(flow.text(put.of).is_some());
                out.push((piece.at(put).1, line.room.width));
            }
        }
    }
    out
}

/// How much is free over what stands in a box and under it, within its insets.
fn free_about(flow: &Flow, page: &Page, name: &str, away: f64) -> (f64, f64) {
    let of = the(page, name);
    let all = rooms(flow, of);
    let top = all.iter().map(|room| room.y).fold(f64::INFINITY, f64::min);
    let foot = all.iter().map(Rect::foot).fold(0.0, f64::max);
    (top - of.room.y - away, of.room.foot() - away - foot)
}

#[test]
fn the_lines_of_a_text_in_a_circle_go_along_it() {
    let of = |words: usize, more: Value| {
        let one =
            element("a", round(and(json!({"top": 0, "inner": 0, "width": 220, "height": 220, "inset": 12}), &more)));
        let d = with_boxes(json!({"one": one, "text": null}));
        book_of(&doc(vec![told("a", vec![prose(words, 1)]), told("b", vec![prose(9, 2)])]), d, None)
    };
    let book = of(110, json!({}));
    let page = &book.pages[0];
    stands_within(&book.flow, page, "one", 12.0);
    let lines = widths(&book.flow, page, "one");
    let widest = lines.iter().map(|line| line.1).fold(0.0, f64::max);
    assert!(lines.len() > 12 && widest > 190.0, "{lines:?}");
    assert!(lines[0].1 < widest / 2.0 && lines[lines.len() - 1].1 < widest, "{lines:?}");
    // It begins where a line has room at the top, and not at the top itself.
    let (over, _) = free_about(&book.flow, page, "one", 12.0);
    assert!(over > 2.0 && over < 12.0, "{over}");
    // What has no room is left out, and that is told.
    let full = of(400, json!({}));
    stands_within(&full.flow, &full.pages[0], "one", 12.0);
    let there = the(&full.pages[0], "one");
    assert!(there.over && there.left.lines > 10, "{:?}", there.left);
    // Made smaller, all of it has.
    let smaller = of(400, json!({"shrink": 0.3}));
    let there = the(&smaller.pages[0], "one");
    stands_within(&smaller.flow, &smaller.pages[0], "one", 12.0);
    assert!(
        !there.over
            && there.holds.pieces()[0].scale() < 0.95
            && widths(&smaller.flow, &smaller.pages[0], "one").len() > 20
    );
    // The room within it need not be the same at every side: what is over the text is kept from the outline over it.
    let low = of(60, json!({"insetTop": 60}));
    assert!(free_about(&low.flow, &low.pages[0], "one", 12.0).0 > 48.0);
    stands_within(&low.flow, &low.pages[0], "one", 12.0);
}

#[test]
fn the_lines_of_a_text_go_along_any_shape() {
    for (name, shape) in shapes() {
        for stands in ["start", "middle", "end"] {
            let more = json!({"top": 0, "inner": 0, "width": 260, "height": 300, "inset": 8, "stands": stands});
            let d = with_boxes(json!({"one": element("a", and(shape.clone(), &more)), "text": null}));
            let words = if name == "star" { 30 } else { 60 };
            let book = book_of(&doc(vec![told("a", vec![prose(words, 1), prose(words / 3, 2)])]), d, None);
            stands_within(&book.flow, &book.pages[0], "one", 8.0);
            assert!(!the(&book.pages[0], "one").over, "{name}");
            if name == "legs" {
                // Under what is over both, a line has a part in each of the two.
                let lines = widths(&book.flow, &book.pages[0], "one");
                let level = |two: &[(f64, f64)]| (two[0].0 - two[1].0).abs() < 0.01;
                assert_eq!(lines.windows(2).any(level), stands != "start" || lines.len() > 12, "{stands} {lines:?}");
            }
        }
    }
}

#[test]
fn a_shape_that_is_a_square_has_its_text_as_the_square_has_it() {
    let square = points(json!([[0, 0], [1, 0], [1, 1], [0, 1]]));
    for more in [
        json!({"height": 200, "insetTop": 7.3}),
        json!({"height": 200, "columns": 2, "gap": 10}),
        json!({}),
        json!({"height": 150, "shrink": 0.4}),
        json!({"height": 400, "stands": "end"}),
        json!({"height": 400, "stands": "middle"}),
    ] {
        let of = |shape: &Value| {
            let more = and(more.clone(), &json!({"top": 0, "inner": 0, "width": 200, "inset": 6}));
            let d = with_boxes(json!({"one": element("a", and(shape.clone(), &more)), "text": null}));
            // Where notes stand at the foot of the box and not under the text, that is the foot of the room itself in a
            // shape, and in the square where the last line of a text would stand.
            let at_foot = !more["columns"].is_null() || !more["shrink"].is_null();
            let first = if at_foot { prose(70, 1) } else { noted(70, 1, &[(20, 6)]) };
            let blocks = vec![first, prose(40, 2)];
            let book = book_of(&doc(vec![told("a", blocks)]), d, None);
            let of = the(&book.pages[0], "one");
            let places = of.holds.pieces().iter().flat_map(|piece| piece.filled.things.iter().map(|put| piece.at(put)));
            (places.collect::<Vec<_>>(), of.room)
        };
        let ((as_square, room), (as_points, other)) = (of(&json!({})), of(&square));
        assert!((room.height - other.height).abs() < 1.0, "{more}: {room:?} {other:?}");
        assert_eq!(as_square.len(), as_points.len(), "{more}");
        for (a, b) in as_square.iter().zip(&as_points) {
            assert!((a.0 - b.0).abs() < 0.01 && (a.1 - b.1).abs() < 1.0, "{more}: {a:?} {b:?}");
        }
    }
}

#[test]
fn a_text_in_the_middle_of_a_circle_has_as_much_over_it_as_under_it() {
    let at = |stands: &str, words: usize| {
        let more = json!({"top": 0, "inner": 0, "width": 200, "height": 200, "inset": 10, "stands": stands,
            "style": {"size": 10, "lineSpacing": 13, "align": "middle"}});
        let d = with_boxes(json!({"one": element("a", round(more)), "text": null}));
        let book = book_of(&doc(vec![told("a", vec![prose(words, 3)])]), d, None);
        stands_within(&book.flow, &book.pages[0], "one", 10.0);
        assert!(!the(&book.pages[0], "one").over);
        let lines = widths(&book.flow, &book.pages[0], "one").len();
        (free_about(&book.flow, &book.pages[0], "one", 10.0), lines)
    };
    for words in [2, 9, 20, 40, 60] {
        let ((start, _), top) = at("start", words);
        let ((over, under), lines) = at("middle", words);
        assert!((over - under).abs() < 7.0, "{words}: {over} {under}");
        assert!(over >= start - 0.01 && lines <= top, "{words}: {start} {over}, {lines} of {top}");
        let ((_, low), _) = at("end", words);
        // At the foot it is about as near that as a line has room.
        assert!(low < 18.0 && low <= under + 6.0, "{words}: {low} {under}");
    }
}

#[test]
fn a_text_goes_on_from_one_shape_to_another() {
    let boxes = json!({
        "one": element("a", round(json!({"top": 0, "inner": 0, "width": 170, "height": 170, "inset": 8, "textOrder": 1}))),
        "two": element("a", and(shapes().remove(0).1, &json!({
            "top": 150, "outer": 0, "width": 200, "height": 200, "inset": 8, "textOrder": 2
        }))),
        "text": null
    });
    let page = json!({"width": 420, "height": 420, "outer": 20, "boxes": boxes});
    let d = design(json!({
        "pages": {"first": page}, "uses": {"all": {"page": "first", "then": [{"design": "first", "repeats": "one"}]}}
    }));
    let all = doc(vec![told("a", (0..5).map(|n| prose(90, n)).collect())]);
    let mut book = book_of(&all, d.clone(), None);
    assert!(book.pages.len() > 1, "it goes on on another page");
    for page in &book.pages[..book.pages.len() - 1] {
        for name in ["one", "two"] {
            stands_within(&book.flow, page, name, 8.0);
            assert!(!the(page, name).over && widths(&book.flow, page, name).len() > 6);
        }
    }
    // It follows a change as if it were made from the start.
    let mut other = all.clone();
    other.sections[0].blocks[2] = prose(140, 9);
    other.sections[0].blocks.insert(1, prose(3, 7));
    book.follow(read_in(&other, &d, STYLE));
    assert!(book.pages == pages(&book.flow, &d));
    nothing_is_lost(&book.flow, &book.pages);
}

#[test]
fn a_shape_as_high_as_its_text_is_no_higher_than_it_must_be() {
    for (shape, more) in [
        (round(json!({})), json!({"top": 0})),
        (round(json!({})), json!({"foot": 0, "stands": "middle"})),
        (shapes().remove(1).1, json!({"top": 10})),
    ] {
        let of = |high: Value| {
            let more = and(and(more.clone(), &json!({"inner": 0, "width": 200, "inset": 8})), &high);
            let d = with_boxes(json!({"one": element("a", and(shape.clone(), &more)), "text": null}));
            book_of(&doc(vec![told("a", vec![prose(70, 1)])]), d, None)
        };
        let book = of(json!({}));
        let there = the(&book.pages[0], "one");
        stands_within(&book.flow, &book.pages[0], "one", 8.0);
        assert!(!there.over && there.room.height > 100.0 && there.room.height < 300.0, "{:?}", there.room);
        // A little lower, all of it has no room.
        assert!(the(&of(json!({"height": there.room.height - 3.0})).pages[0], "one").over, "{:?}", there.room);
    }
}

#[test]
fn the_running_text_goes_along_the_shape_of_its_box() {
    let of = |words: usize, more: Value| {
        let text = and(round(json!({"inset": 10})), &more);
        let mut d = with_boxes(json!({}));
        let of_page = d.pages.get_mut("first").unwrap();
        of_page.insert("boxes".into(), json!({"text": text}));
        d.uses.insert("all".into(), serde_json::from_value(json!({"page": "first", "then": ["first"]})).unwrap());
        let block = |n: usize| if words > 80 { noted(80, n, &[(12, 9)]) } else { prose(words, n) };
        let blocks = (0..words.div_ceil(80)).map(block).collect();
        let book = book_of(&doc(vec![told("a", blocks)]), d, None);
        for page in &book.pages {
            stands_within(&book.flow, page, "text", 10.0);
        }
        book
    };
    let book = of(1600, json!({}));
    assert!(book.pages.len() > 2);
    // Its notes stand at the foot of it, under one another in one room.
    let notes = |page: &Page| {
        let things = the(page, "text").holds.pieces().iter().flat_map(|piece| &piece.filled.things);
        things.filter(|put| matches!((put.of, &put.what), (Of::Note { .. }, Stands::Line(_)))).count()
    };
    let noted: Vec<usize> = book.pages.iter().map(notes).collect();
    assert!(noted.iter().filter(|count| **count > 0).count() > 2, "{noted:?}");
    // In columns, and where it ends in the box.
    of(900, json!({"columns": 2, "gap": 12}));
    let (over, under) = free_about(
        &of(80, json!({"stands": "middle"})).flow,
        &of(80, json!({"stands": "middle"})).pages[0],
        "text",
        10.0,
    );
    assert!((over - under).abs() < 8.0, "{over} {under}");
    let low = of(80, json!({"asContent": true}));
    let high = the(&low.pages[0], "text").room.height;
    assert!(high < 200.0, "{high}");
    let with = of(80, json!({"asContent": true, "order": 1, "away": 6, "stands": "middle"}));
    assert!((the(&with.pages[0], "text").room.height - high).abs() < 0.01);
}

#[test]
fn an_image_a_table_and_an_equation_have_room_in_a_circle() {
    let (folder, all) = gallery();
    let equation =
        || Block::Equation { id: "q".into(), tex: "\\sum_{i=1}^n i = \\frac{n(n+1)}{2}".into(), align: None };
    let of = |blocks: Vec<Block>, more: Value| {
        let more = and(json!({"top": 0, "inner": 0, "width": 300, "height": 300, "inset": 10}), &more);
        let d = with_boxes(json!({"one": element("a", round(more)), "text": null}));
        let book = book_of(&doc(vec![told("a", blocks)]), d, Some(folder.path()));
        stands_within(&book.flow, &book.pages[0], "one", 10.0);
        book
    };
    let picture = |book: &Book| {
        let things = the(&book.pages[0], "one").holds.pieces().iter().flat_map(|piece| &piece.filled.things);
        let mut sizes = things.filter_map(|put| match put.what {
            Stands::Picture { width, height, .. } | Stands::Table { width, height, .. } => Some((width, height)),
            _ => None,
        });
        sizes.next()
    };
    // An image as wide as the box is made narrower, with text over it and under it, with its caption, and first of all.
    let between = of(vec![prose(20, 1), figure(&all[0], "Of the sea."), prose(20, 2)], json!({}));
    let (width, height) = picture(&between).unwrap();
    assert!(width > 150.0 && width < 260.0 && (height / width - 2.0 / 3.0).abs() < 0.01, "{width} by {height}");
    assert!(!the(&between.pages[0], "one").over);
    let first = of(vec![figure(&all[0], ""), prose(20, 2)], json!({}));
    assert!(picture(&first).unwrap().0 > 200.0);
    // One that has room as it is keeps its size.
    let mut small = figure(&all[1], "");
    if let Block::Figure { width, .. } = &mut small {
        *width = 20;
    }
    assert!((picture(&of(vec![prose(10, 1), small, prose(30, 2)], json!({}))).unwrap().0 - 56.0).abs() < 0.5);
    // With the text beside it.
    for style in [
        json!({"around": "square", "wide": 0.4, "align": "start"}),
        json!({"around": "shape", "wide": 0.4, "align": "end"}),
    ] {
        let mut d = with_boxes(json!({"text": null, "one": element("a", round(json!({
            "top": 0, "inner": 0, "width": 300, "height": 300, "inset": 10
        })))}));
        d.styles.entry("figure".into()).or_default().extend(style.as_object().unwrap().clone());
        let mut beside = figure(&all[3], "");
        if let Block::Figure { width, .. } = &mut beside {
            *width = 40;
        }
        let book = book_of(&doc(vec![told("a", vec![prose(20, 1), beside, prose(120, 2)])]), d, Some(folder.path()));
        stands_within(&book.flow, &book.pages[0], "one", 10.0);
        assert!(picture(&book).is_some());
    }
    // A table, a high one that is divided, and an equation.
    let rows = |rows: usize| Block::Table(table(rows, 3, |r, c| vec![text(&format!("{r} of {c}"))]));
    assert!(picture(&of(vec![prose(15, 1), rows(4), prose(10, 2)], json!({}))).is_some());
    let high = of(vec![rows(30)], json!({}));
    assert!(the(&high.pages[0], "one").over && picture(&high).is_some());
    let sum = of(vec![equation(), prose(30, 1), equation()], json!({}));
    let things = the(&sum.pages[0], "one").holds.pieces().iter().flat_map(|piece| &piece.filled.things);
    assert_eq!(things.filter(|put| matches!(put.what, Stands::Whole { .. })).count(), 2);
}

#[test]
fn an_image_low_in_a_circle_waits_for_the_next() {
    let (folder, all) = gallery();
    let at = |inner: u32, order: u32| {
        round(json!({
            "top": 0, "inner": inner, "width": 185, "height": 185, "inset": 8, "textOrder": order
        }))
    };
    let d = with_boxes(json!({"one": element("a", at(0, 1)), "two": element("a", at(195, 2)), "text": null}));
    let wide = |words: usize| {
        let book = book_of(
            &doc(vec![told("a", vec![prose(words, 1), figure(&all[0], ""), prose(40, 2)])]),
            d.clone(),
            Some(folder.path()),
        );
        let shown = |name: &str| {
            let things = the(&book.pages[0], name).holds.pieces().iter().flat_map(|piece| &piece.filled.things);
            let mut sizes = things.filter_map(|put| match put.what {
                Stands::Picture { width, .. } => Some(width),
                _ => None,
            });
            sizes.next()
        };
        ["one", "two"].iter().for_each(|name| stands_within(&book.flow, &book.pages[0], name, 8.0));
        (shown("one"), shown("two"))
    };
    // High up it stands where it was written, as wide as it can be there. Low down it would be less than half as wide as
    // it can be: it waits, and the text goes on before it.
    let (first, none) = wide(6);
    let (gone, second) = wide(62);
    assert!(none.is_none() && gone.is_none(), "{none:?} {gone:?}");
    let (first, second) = (first.unwrap(), second.unwrap());
    assert!(first > 80.0 && second > 100.0, "{first} {second}");
}

#[test]
fn what_else_a_text_can_do_it_does_in_a_circle() {
    let of = |blocks: Vec<Block>, more: Value, styles: Value| {
        let more = and(json!({"top": 0, "inner": 0, "width": 300, "height": 300, "inset": 10}), &more);
        let mut d = with_boxes(json!({"one": element("a", round(more)), "text": null}));
        for (name, said) in styles.as_object().unwrap() {
            d.styles.entry(name.clone()).or_default().extend(said.as_object().unwrap().clone());
        }
        let book = book_of(&doc(vec![told("a", blocks)]), d, None);
        stands_within(&book.flow, &book.pages[0], "one", 10.0);
        book
    };
    let is_over = |book: &Book| the(&book.pages[0], "one").over;
    let grounds = json!({"quote": {"ground": "#ffffff", "inset": 4, "border": "#333333"}});
    let quote = |words: usize| {
        let Block::Paragraph { content, .. } = prose(words, 4) else { panic!() };
        kind("quote", content)
    };
    // Paragraphs on a ground, one that is higher than any part of the circle, a large first letter, and a word too long for
    // the top of it.
    assert!(!is_over(&of(vec![prose(20, 1), quote(30), prose(20, 2)], json!({}), grounds.clone())));
    let high = of(vec![quote(400)], json!({}), grounds);
    assert!(is_over(&high) && widths(&high.flow, &high.pages[0], "one").len() > 10);
    assert!(!is_over(&of(vec![prose(100, 1)], json!({}), json!({"text": {"initial": 3}}))));
    let long = kind("text", vec![text("Incomprehensibilities of the sea")]);
    let word = of(
        vec![long],
        json!({"style": {"size": 24, "lineSpacing": 28, "hyphenate": false, "align": "middle"}}),
        json!({}),
    );
    let lines = the(&word.pages[0], "one").holds.pieces().iter().flat_map(|piece| &piece.filled.things);
    assert!(
        lines
            .filter_map(|put| if let Stands::Line(line) = &put.what { Some(line) } else { None })
            .all(|l| !l.too_wide())
    );
    // Notes, columns, and a box that is turned.
    let notes = of(vec![noted(60, 1, &[(5, 20), (30, 12)])], json!({}), json!({}));
    let things = || the(&notes.pages[0], "one").holds.pieces().iter().flat_map(|piece| &piece.filled.things);
    assert!(!is_over(&notes) && things().any(|put| matches!(put.of, Of::Note { nth: 1, .. })));
    let two = of(vec![prose(150, 1)], json!({"columns": 2, "gap": 12, "gapLine": 0.5, "turn": 20}), json!({}));
    assert_eq!(the(&two.pages[0], "one").holds.pieces().len(), 2);
}

#[test]
fn a_text_in_a_circle_goes_round_what_else_is_in_its_way() {
    let boxes = json!({
        "text": null,
        "one": element("a", round(json!({"top": 0, "inner": 0, "width": 300, "height": 300, "inset": 10}))),
        "in": {"carries": "nothing", "top": 100, "inner": 100, "width": 70, "height": 70, "away": 8, "order": 1, "ground": "#445566"},
    });
    let book = book_of(&doc(vec![told("a", vec![prose(150, 1)])]), with_boxes(boxes), None);
    stands_within(&book.flow, &book.pages[0], "one", 10.0);
    nothing_reaches(&book.flow, &book.pages[0], "in", 8.0);
}

#[test]
fn what_is_the_same_on_every_page_goes_along_its_shape() {
    let badge = shows(
        "badge",
        round(json!({
            "outer": 0, "top": 0, "width": 90, "height": 90, "inset": 6, "stands": "middle", "order": 1, "away": 6,
            "style": {"size": 9, "lineSpacing": 11, "align": "middle"}
        })),
    );
    let d = design(json!({"pages": {"text": {"width": 420, "outer": 20, "boxes": {"badge": badge}}}}));
    let all = with_boxed(
        &doc(vec![told("a", vec![prose(300, 1), prose(300, 2)])]),
        &[("badge", "Of the sea and of all that is in it, and more")],
    );
    let book = book_of(&all, d, None);
    assert!(book.pages.len() > 1);
    for (page, running) in book.pages.iter().zip(&book.running) {
        let set = shown_in(&book.flow, page, running, "badge").unwrap();
        let alone = Page { boxes: vec![set.of], ..page.clone() };
        stands_within(&set.flow, &alone, "badge", 6.0);
        assert!(widths(&set.flow, &alone, "badge").len() > 2);
    }
}

#[test]
fn notes_in_a_box_of_their_own_stand_within_its_shape() {
    for more in [json!({"height": 160}), json!({"stands": "middle"})] {
        let notes = round(and(json!({"carries": "notes", "outer": 0, "top": 0, "width": 160, "inset": 8}), &more));
        let d = with_boxes(json!({"text": {"outer": 180}, "notes": notes}));
        let all = doc(vec![told("a", vec![noted(60, 1, &[(5, 10), (30, 8)])])]);
        let book = book_of(&all, d, None);
        stands_within(&book.flow, &book.pages[0], "notes", 8.0);
        assert!(!the(&book.pages[0], "notes").over);
    }
}

#[test]
fn a_line_that_a_box_prints_itself_stands_within_its_shape() {
    for more in [json!({"height": 200}), json!({"most": 0.4})] {
        let more = and(
            json!({"top": 0, "inner": 0, "width": 200, "inset": 8, "continuedOn": true, "continuedFrom": true}),
            &more,
        );
        let one = element("a", round(more));
        let page = json!({"width": 420, "height": 420, "outer": 20, "boxes": {"one": one, "text": null}});
        let d = design(json!({
            "pages": {"first": page}, "uses": {"all": {"page": "first", "then": [{"design": "first", "repeats": "one"}]}}
        }));
        let book = book_of(&doc(vec![told("a", vec![prose(300, 1), prose(200, 2)])]), d, None);
        assert!(book.pages.len() > 2);
        for (n, page) in book.pages.iter().enumerate() {
            let of = the(page, "one");
            let count = usize::from(n > 0) + usize::from(n + 1 < book.pages.len());
            assert_eq!(of.onward.len(), count, "on {n}");
            stands_within(&book.flow, page, "one", 8.0);
            let outline = starts(&of.shape.sides(&of.room));
            for line in &of.onward {
                let Rect { x, y, width, height } = line.room;
                let corners = [
                    (x + 1.0, y + 1.0),
                    (x + width - 1.0, y + 1.0),
                    (x + 1.0, y + height - 1.0),
                    (x + width - 1.0, y + height - 1.0),
                ];
                assert!(corners.into_iter().all(|at| is_within(&outline, at)), "{:?} in {:?}", line.room, of.room);
                let meets = |room: &Rect| room.y + 0.01 < line.room.foot() && line.room.y + 0.01 < room.foot();
                assert!(!rooms(&book.flow, of).iter().any(meets));
            }
        }
    }
}

#[test]
fn the_first_letter_of_an_empty_circle_stands_where_it_has_room() {
    for stands in ["start", "middle", "end"] {
        let more =
            json!({"top": 0, "inner": 0, "width": 200, "height": 200, "inset": 10, "stands": stands, "empty": true});
        let d = with_boxes(json!({"one": element("a", round(more))}));
        let book = Book::new(read_in(&doc(vec![told("a", vec![]), told("b", vec![prose(9, 1)])]), &d, STYLE), d);
        let line = first_in(&book, 1, "one").unwrap();
        let of = the(&book.pages[0], "one");
        let outline = starts(&Shape::Round.sides(&of.room));
        let corners = [(line.x, line.y), (line.x + line.width, line.y), (line.x, line.y + line.height)];
        assert!(corners.into_iter().all(|at| is_within(&outline, at)), "{stands}: {line:?}");
    }
}

#[test]
fn a_box_with_a_picture_alone_is_cut_as_it_was() {
    let (folder, all) = gallery();
    let one = json!({"carries": {"element": "a"}, "shape": "round", "top": 0, "inner": 0, "width": 200, "height": 200});
    let d = with_boxes(json!({"one": one, "text": null}));
    let book =
        book_of(&doc(vec![told("a", vec![figure(&all[0], "")]), told("b", vec![prose(9, 1)])]), d, Some(folder.path()));
    let things: Vec<_> =
        the(&book.pages[0], "one").holds.pieces().iter().flat_map(|piece| &piece.filled.things).collect();
    let [put] = things[..] else { panic!("{things:?}") };
    assert!(matches!(put.what, Stands::Picture { width: 200.0, height: 200.0, .. }), "{put:?}");
}

/// Shapes of every kind on some pages, to be looked at: `GLAUKOPIS_PAGES=<folder>` says where they are put.
#[test]
fn shapes_with_text_to_look_at() {
    let (folder, all) = gallery();
    let equation = Block::Equation { id: "q".into(), tex: "\\sum_{i=1}^n i = \\frac{n(n+1)}{2}".into(), align: None };
    let text_style = json!({"size": 9, "lineSpacing": 11.5, "align": "justify"});
    let at = |id: &str, shape: Value, (inner, top, width, height): (u32, u32, u32, u32), more: Value| {
        let place =
            json!({"inner": inner, "top": top, "width": width, "height": height, "inset": 9, "style": text_style});
        element(id, and(and(shape, &place), &more))
    };
    let of = |n: usize| shapes().remove(n).1;
    let first = json!({
        "text": null,
        "a": at("a", round(json!({})), (0, 0, 240, 240), json!({"textOrder": 1})),
        "b": at("a", of(0), (260, 0, 240, 240), json!({"textOrder": 2})),
        "c": at("c", of(1), (0, 260, 240, 240), json!({"stands": "end"})),
        "d": at("d", of(3), (260, 260, 240, 240), json!({})),
        "e": at("e", of(4), (0, 510, 240, 230), json!({"inset": 5})),
        "f": at("f", of(5), (260, 510, 240, 230), json!({"stands": "middle"})),
    });
    let second = json!({
        "text": null,
        "g": at("g", round(json!({})), (0, 0, 240, 240), json!({})),
        "h": at("h", round(json!({})), (260, 0, 240, 240), json!({"stands": "middle", "style": {"size": 15, "lineSpacing": 18, "align": "middle"}})),
        "i": at("i", round(json!({})), (0, 250, 240, 240), json!({})),
        "j": at("j", round(json!({})), (260, 250, 240, 240), json!({"columns": 2, "gap": 10, "gapLine": 0.5, "turn": 12})),
        "k": at("k", round(json!({})), (0, 500, 240, 0), json!({"height": null})),
        "l": at("l", round(json!({})), (260, 500, 240, 240), json!({})),
        "m": {"carries": "nothing", "inner": 350, "top": 590, "width": 60, "height": 60, "shape": "round", "away": 6, "order": 1, "ground": "#8a4f3d"},
    });
    let third = json!({"text": round(json!({"inset": 14, "height": 500}))});
    let page = |boxes: Value| json!({"width": 540, "height": 780, "top": 20, "foot": 20, "inner": 20, "outer": 20, "boxes": boxes});
    let mut d = design(json!({
        "pages": {"first": page(first), "second": page(second), "third": page(third)},
        "uses": {"all": {"page": "first", "then": ["second", "third"]}},
        "styles": {"quote": {"ground": "#ffffff", "inset": 4}}
    }));
    d.styles.get_mut("text").unwrap().insert("align".into(), "justify".into());
    let quote = |words: usize| {
        let Block::Paragraph { content, .. } = prose(words, 4) else { panic!() };
        kind("quote", content)
    };
    let rows = Block::Table(table(4, 3, |r, c| vec![text(&format!("{r} of {c}"))]));
    let all = doc(vec![
        told("a", vec![prose(100, 1), prose(80, 5), prose(10, 2)]),
        told("c", vec![prose(50, 3)]),
        told("d", vec![prose(100, 4)]),
        told("e", vec![prose(28, 1)]),
        told("f", vec![prose(65, 2)]),
        told("g", vec![prose(20, 3), figure(&all[0], "Of the sea.")]),
        told("h", vec![kind("text", vec![text("All that is new this summer, and half of what is old")])]),
        told("i", vec![noted(30, 1, &[(5, 14), (25, 9)]), quote(8)]),
        told("j", vec![prose(100, 6)]),
        told("k", vec![prose(20, 1), equation, prose(15, 8), rows]),
        told("l", vec![prose(90, 6)]),
        told("z", vec![noted(120, 1, &[(5, 20)]), prose(90, 2), noted(160, 5, &[(35, 12)]), prose(80, 3)]),
    ]);
    let book = book_of(&all, d, Some(folder.path()));
    for (n, names) in [(0, "abcdef"), (1, "ghijkl")] {
        for name in names.chars().map(String::from) {
            stands_within(&book.flow, &book.pages[n], &name, if name == "e" { 5.0 } else { 9.0 });
            assert!(!the(&book.pages[n], &name).over, "{name}");
        }
    }
    assert_eq!(stands_in(&book.flow, &book.pages, "new this"), ["2.h"]);
    assert!(in_box(&book.flow, &book.pages[2], "text").len() > 400);
    look_at(&book.flow, &book.pages, &book.design, "shapes");
}

/// The room that a box says is kept from its outline says so by itself: nothing else is said of a shape.
#[test]
fn no_setting_says_that_a_text_goes_along_a_shape() {
    let of: BoxDesign = serde_json::from_value(json!({"shape": "round"})).unwrap();
    assert!(!of.shape.is_square() && Shape::corners(&[(0.0, 0.0), (1.0, 1.0)]).is_square());
}

#[test]
fn what_is_drawn_with_curves_and_a_line_are_as_they_are_seen_everywhere() {
    use typst::layout::FrameItem;
    use typst::visualize::{CurveItem, Geometry};
    let (folder, all) = gallery();
    let bent = json!({"runs": [{"open": true, "points": [
        {"x": 0, "y": 1, "out": {"x": 0.1, "y": 0}}, {"x": 0.5, "y": 0.5, "in": {"x": 0.3, "y": 0}, "out": {"x": 0.7, "y": 1}},
        {"x": 1, "y": 0, "in": {"x": 0.9, "y": 1}}
    ]}]});
    let line = |shape: Value, more: Value| {
        and(
            json!({"carries": "nothing", "empty": true, "shape": shape, "border": "#aa3322", "borderWidth": 2, "away": 5, "ground": "#00ff00", "order": 3}),
            &more,
        )
    };
    let straight = json!({"runs": [{"open": true, "points": [{"x": 0, "y": 0}, {"x": 1, "y": 1}]}]});
    let boxes = json!({
        "text": {"width": 300},
        "drop": and(json!({"shape": drop_shape(), "ground": "linear(90, #d3e0dc, #f3e0b0)", "border": "#336655", "borderWidth": 1.5}),
            &json!({"carries": {"element": "one"}, "top": 10, "inner": 100, "width": 150, "height": 170, "inset": 8, "away": 8, "order": 2, "stands": "middle"})),
        "bent": line(bent, json!({"top": 200, "inner": 40, "width": 160, "height": 60})),
        "aslant": line(straight.clone(), json!({"top": 270, "inner": 200, "width": 60, "height": 90, "turn": 10})),
        "flat": line(json!({"runs": [{"open": true, "points": [{"x": 0, "y": 0}, {"x": 1, "y": 0}]}]}), json!({"top": 380, "inner": 0, "width": 200, "height": 2})),
        "cut": {"carries": {"element": "seen"}, "shape": drop_shape(), "top": 270, "inner": 0, "width": 90, "height": 90, "away": 6, "order": 1},
    });
    let page = json!({"width": 420, "height": 520, "outer": 20, "boxes": boxes});
    let d = design(json!({"pages": {"first": page}, "uses": {"all": {"page": "first", "then": ["text"]}}}));
    let sections =
        [told("main", vec![prose(420, 1)]), told("one", vec![prose(28, 3)]), told("seen", vec![figure(&all[0], "")])];
    let doc = doc(sections.into());
    let book = book_of(&doc, d, Some(folder.path()));
    let page = &book.pages[0];
    stands_within(&book.flow, page, "drop", 8.0);
    for (name, away) in [("drop", 8.0), ("bent", 5.0), ("aslant", 5.0), ("cut", 6.0)] {
        let of = the(page, name);
        let half = if of.shape.is_open() { 1.0 } else { 0.0 };
        let mut sides = of.shape.sides(&of.room.grown(-half));
        let middle = (of.room.x + of.room.width / 2.0, of.room.y + of.room.height / 2.0);
        crate::read::shapes::turned(sides.as_flattened_mut(), middle, of.turn);
        // Every letter of the running text is so far from what is seen of it, and some come near.
        let mut nearest = f64::INFINITY;
        for Rect { x, y, width, height } in rooms(&book.flow, the(page, "text")) {
            for [a, b] in &sides {
                let long = ((b.0 - a.0).powi(2) + (b.1 - a.1).powi(2)).max(1e-9);
                for n in 0..=20 {
                    let at = (x + width * f64::from(n) / 20.0, y + height * 0.6);
                    let t = (((at.0 - a.0) * (b.0 - a.0) + (at.1 - a.1) * (b.1 - a.1)) / long).clamp(0.0, 1.0);
                    let from = (at.0 - a.0 - t * (b.0 - a.0)).hypot(at.1 - a.1 - t * (b.1 - a.1));
                    nearest = nearest.min(from);
                }
            }
        }
        assert!(nearest > away * 0.8 && nearest < away + 14.0, "{name}: {nearest}");
    }
    // What is open has its line alone, though a ground is said of it.
    let frame = crate::tell::drawing::draw(&book.flow, page, &book.running[0]);
    let shapes: Vec<_> = frame
        .items()
        .filter_map(|(_, item)| if let FrameItem::Shape(of, _) = item { Some(of) } else { None })
        .collect();
    let open = |of: &&typst::visualize::Shape| matches!(&of.geometry, Geometry::Curve(curve) if !matches!(curve.0.last(), Some(CurveItem::Close)));
    let lines: Vec<_> = shapes.iter().copied().filter(|of| open(of)).collect();
    assert_eq!(lines.len(), 2);
    assert!(lines.iter().all(|of| of.fill.is_none() && of.stroke.is_some()));
    look_at(&book.flow, &book.pages, &book.design, "shapes-drawn");
}

#[test]
fn a_line_has_what_is_said_at_its_ends_and_the_text_keeps_clear_of_that() {
    let straight = |a: (f64, f64), b: (f64, f64)| json!({"runs": [{"open": true, "points": [{"x": a.0, "y": a.1}, {"x": b.0, "y": b.1}]}]});
    let bent = json!({"runs": [{"open": true, "points": [
        {"x": 0, "y": 1, "out": {"x": 0, "y": 0.3}}, {"x": 1, "y": 0, "in": {"x": 0.3, "y": 0}}
    ]}]});
    let of = |thick: f64, heads: [&str; 2], shape: Value, more: Value| {
        and(
            json!({"carries": "nothing", "empty": true, "shape": shape, "border": "#224466", "borderWidth": thick, "order": 1, "away": 4,
            "arrowStart": heads[0], "arrowEnd": heads[1]}),
            &more,
        )
    };
    let lying = |thick: f64, top: f64, heads: [&str; 2]| {
        of(
            thick,
            heads,
            straight((0.0, 0.0), (1.0, 0.0)),
            json!({"top": top, "inner": 20, "width": 160, "height": thick}),
        )
    };
    let boxes = json!({
        "thin": lying(0.5, 20.0, ["none", "arrow"]),
        "one": lying(1.0, 60.0, ["dot", "triangle"]),
        "two": lying(2.0, 100.0, ["triangle", "arrow"]),
        "four": lying(4.0, 150.0, ["arrow", "dot"]),
        "bent": of(1.5, ["dot", "arrow"], bent.clone(), json!({"top": 200, "inner": 20, "width": 120, "height": 80})),
        "round": of(3.0, ["none", "triangle"], bent, json!({"top": 300, "inner": 20, "width": 120, "height": 80, "borderDash": [6, 4]})),
        "aslant": of(1.0, ["triangle", "triangle"], straight((0.0, 1.0), (1.0, 0.0)), json!({"top": 220, "inner": 200, "width": 90, "height": 60})),
        "short": of(3.0, ["triangle", "triangle"], straight((0.0, 0.0), (1.0, 0.0)), json!({"top": 340, "inner": 200, "width": 20, "height": 3})),
    });
    let page = json!({"width": 420, "height": 480, "outer": 20, "boxes": boxes});
    let d = design(json!({"pages": {"first": page}, "uses": {"all": {"page": "first", "then": ["text"]}}}));
    let book = book_of(&doc(vec![told("main", vec![prose(420, 1)])]), d, None);
    // Of the thickest the arrowhead is twenty points wide, and nothing of the text stands on it or right by it.
    let there = the(&book.pages[0], "four").room;
    let head = Rect { x: there.x, y: there.y - 8.0, width: 24.0, height: 20.0 };
    for of in rooms(&book.flow, the(&book.pages[0], "text")) {
        let beside = of.x + of.width < head.x || of.x > head.x + head.width || of.foot() < head.y || of.y > head.foot();
        assert!(beside, "{of:?}");
    }
    look_at(&book.flow, &book.pages, &book.design, "arrowheads");
}
