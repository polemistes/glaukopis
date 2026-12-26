use resvg::tiny_skia;
use serde_json::{Value, json};

use super::drawing;
use crate::page_tests::{STYLE, design};
use crate::read::letters;
use crate::read::reading_tests::{of, read_in};
use crate::set::book::Book;
use crate::set::flow::{Of, Put, Stands};
use crate::set::flow_tests::{look_at, prose};
use crate::set::table_tests::table;
use glaukopis_document::Block;
use glaukopis_document::fixtures::{kind, text};

/// So many dots to a point.
const DOTS: f64 = 4.0;
const RED: &str = "#ff0000";
const BLUE: &str = "#0000ff";

/// The first page of a document in a page of 300 by 440, with 20 at its sides, as the window draws it.
struct Drawn {
    book: Book,
    all: tiny_skia::Pixmap,
}

fn drawn(blocks: Vec<Block>, boxes: Value, styles: Value, name: &str) -> Drawn {
    let page = json!({"width": 300, "height": 440, "outer": 20, "boxes": boxes});
    let d = design(json!({"pages": {"text": page}, "styles": styles}));
    let doc = of(blocks);
    let book = Book::new(read_in(&doc, &d, STYLE), d.clone());
    look_at(&book.flow, &book.pages, &d, name);
    let svg = drawing::svg(&book.flow, &book.pages[0], &book.running[0]);
    let drawing = letters::drawing(svg.into_bytes()).unwrap();
    let mut all = tiny_skia::Pixmap::new((300.0 * DOTS) as u32, (440.0 * DOTS) as u32).unwrap();
    all.fill(tiny_skia::Color::WHITE);
    let own = drawing.tree().size();
    let by = tiny_skia::Transform::from_scale(all.width() as f32 / own.width(), all.height() as f32 / own.height());
    resvg::render(drawing.tree(), by, &mut all.as_mut());
    Drawn { book, all }
}

impl Drawn {
    /// What is at a place of the page: one of the two colours, or nothing.
    fn at(&self, x: f64, y: f64) -> &'static str {
        let dot = self.all.pixel((x * DOTS) as u32, (y * DOTS) as u32).unwrap();
        match (dot.red() > 128, dot.blue() > 128) {
            (true, false) => RED,
            (false, true) => BLUE,
            _ => "",
        }
    }

    /// How far a colour goes from a place on, across the page or down it, in half points.
    fn thick(&self, colour: &str, (x, y): (f64, f64), (across, down): (f64, f64)) -> f64 {
        let far = (0..400).take_while(|n| {
            let by = f64::from(*n) / DOTS + 0.1;
            self.at(x + across * by, y + down * by) == colour
        });
        (far.count() as f64 / DOTS * 2.0).round() / 2.0
    }
}

fn boxed(more: Value) -> Value {
    let mut said = json!({"carries": "nothing", "empty": true, "inner": 30, "top": 100, "width": 200, "height": 100,
        "border": RED, "borderWidth": 2});
    said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    json!({"framed": said})
}

#[test]
fn each_side_of_a_box_has_the_line_that_is_said_of_it_and_else_that_of_all() {
    let own = json!({"borderWidthStart": 8, "borderStart": BLUE, "borderWidthBottom": 1});
    let there = drawn(vec![prose(5, 1)], boxed(own), json!({}), "edges-square");
    // The box is from 50 to 250 across, and from 120 to 220 down.
    assert_eq!(there.thick(BLUE, (50.0, 170.0), (1.0, 0.0)), 8.0);
    assert_eq!(there.thick(RED, (150.0, 120.0), (0.0, 1.0)), 2.0);
    assert_eq!(there.thick(RED, (249.9, 170.0), (-1.0, 0.0)), 2.0);
    assert_eq!(there.thick(RED, (150.0, 219.9), (0.0, -1.0)), 1.0);
    // Those over it and under it go all the way across.
    assert_eq!((there.at(50.5, 120.5), there.at(50.5, 219.5), there.at(50.5, 123.0)), (RED, RED, BLUE));
    // A side that has none has none, whatever is said of it.
    let none = json!({"borderWidthStart": 8, "borderSides": "top end"});
    let there = drawn(vec![prose(5, 1)], boxed(none), json!({}), "edges-two");
    assert_eq!((there.at(51.0, 170.0), there.at(150.0, 121.0), there.at(249.0, 170.0)), ("", RED, RED));
}

#[test]
fn round_corners_stay_round_where_the_lines_differ() {
    let own = json!({"corners": 20, "borderWidthStart": 10, "borderStart": BLUE});
    let there = drawn(vec![prose(5, 1)], boxed(own.clone()), json!({}), "edges-round");
    assert_eq!(there.thick(BLUE, (50.0, 170.0), (1.0, 0.0)), 10.0);
    assert_eq!(there.thick(RED, (150.0, 120.0), (0.0, 1.0)), 2.0);
    // Nothing stands in the corner itself, and the one goes over into the other on the way round it.
    assert_eq!(there.at(52.0, 122.0), "");
    assert_eq!((there.at(56.5, 126.5), there.at(66.0, 121.5)), (BLUE, RED));
    // A line at one side alone goes round its corners, thinner and thinner.
    let mut one = own;
    one["borderSides"] = "start".into();
    let there = drawn(vec![prose(5, 1)], boxed(one), json!({}), "edges-one");
    assert_eq!((there.thick(BLUE, (50.0, 170.0), (1.0, 0.0)), there.at(150.0, 120.5)), (10.0, ""));
    assert_eq!((there.at(52.0, 122.0), there.at(58.0, 126.5)), ("", BLUE));
    // What is cut to a shape has one line about it, as is said of all sides.
    let shaped = json!({"shape": "round", "borderWidthStart": 10, "borderStart": BLUE});
    let there = drawn(vec![prose(5, 1)], boxed(shaped), json!({}), "edges-shape");
    assert_eq!((there.thick(RED, (50.1, 170.0), (1.0, 0.0)), there.thick(RED, (150.0, 120.1), (0.0, 1.0))), (2.0, 2.0));
}

#[test]
fn what_is_within_keeps_from_each_line_as_thick_as_that_is() {
    let quote = |more: Value| {
        let mut said = json!({"border": RED, "borderWidth": 1, "inset": 4, "indentFirst": 0, "align": "start"});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let Block::Paragraph { content, .. } = prose(60, 1) else { panic!() };
        let there = drawn(vec![kind("quote", content)], json!({}), json!({"quote": said}), "edges-quote");
        let things: Vec<&Put> = there.book.pages[0].text().flat_map(|piece| &piece.filled.things).collect();
        let ground = things.iter().find_map(|put| match put.what {
            Stands::Ground { height, .. } => Some((put.y, height)),
            _ => None,
        });
        let of_quote = |put: &&&Put| put.of == Of::Item(1);
        let lines = things.iter().filter(of_quote).filter_map(|put| match put.what {
            Stands::Line(line) => Some((put.x, put.y, line.room.width)),
            _ => None,
        });
        let lines: Vec<(f64, f64, f64)> = lines.collect();
        (ground.unwrap(), lines)
    };
    let ((_, usual), all) = quote(json!({}));
    let ((_, high), own) = quote(json!({"borderWidthStart": 9, "borderWidthTop": 5, "borderWidthEnd": 3}));
    assert_eq!((own[0].0 - all[0].0, all[0].2 - own[0].2), (8.0, 10.0));
    let more = (own.len() - all.len()) as f64 * 14.0;
    assert!((own[0].1 - all[0].1 - 4.0).abs() < 0.01 && (high - usual - 4.0 - more).abs() < 0.01, "{usual} {high}");
    // And so it is in a box.
    let of_box = |more: Value| {
        let mut said = json!({"inset": 5, "border": RED, "borderWidth": 1});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let there = drawn(vec![prose(200, 1)], json!({"text": said}), json!({}), "edges-text");
        let room = &there.book.pages[0].text().next().unwrap().space;
        (room.width, room.height)
    };
    let (usual, own) = (of_box(json!({})), of_box(json!({"borderWidthStart": 7, "borderWidthBottom": 4})));
    assert_eq!((usual.0 - own.0, usual.1 - own.1), (6.0, 3.0));
}

#[test]
fn a_cell_has_lines_of_its_own_at_each_side_in_the_middle_between_it_and_the_next() {
    let grid = Block::Table(table(2, 3, |r, c| vec![text(&format!("Cell {r} {c}"))]));
    let said = json!({"lines": "", "stretch": true, "cell-2-2:border": RED, "cell-2-2:borderWidth": 2,
        "cell-2-2:borderWidthStart": 8, "cell-2-2:borderStart": BLUE, "cell-2-2:borderSides": "start bottom"});
    let there = drawn(vec![grid], json!({}), json!({"table": said}), "edges-cell");
    let things = super::map::map(&there.book, 0).boxes.into_iter().flat_map(|of| of.things);
    let cells = things.filter_map(|thing| thing.cells).next().unwrap();
    let cell = cells.iter().find(|cell| cell.at == (1, 1)).unwrap();
    let (middle, foot) = (cell.y + cell.height / 2.0, cell.y + cell.height);
    assert_eq!(there.thick(BLUE, (cell.x - 3.9, middle), (1.0, 0.0)), 8.0);
    assert_eq!(there.thick(RED, (cell.x + cell.width / 2.0, foot - 0.9), (0.0, 1.0)), 2.0);
    assert_eq!((there.at(cell.x + cell.width / 2.0, cell.y), there.at(cell.x + cell.width, middle)), ("", ""));
}
