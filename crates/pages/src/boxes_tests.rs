//! What boxes have besides what they carry: grounds that shade, the room at
//! each of their sides, columns that are not alike, and that they are there
//! though nothing is in them.

use serde_json::{Value, json};

use super::laid_tests::{doc, nothing_reaches, the, told};
use super::page_tests::{STYLE, design, in_box, made, pieces, shown_in};
use crate::read::design::Design;
use crate::read::reading_tests::{of, read_in, section, shows, with_boxed};
use crate::read::sheet::{BoxDesign, Rect};
use crate::set::book::Book;
use crate::set::feet_tests::noted;
use crate::set::flow::{Flow, Stands};
use crate::set::flow_tests::{look_at, prose};
use crate::set::paging::{Page, PageBox, Piece};
use crate::set::running;
use crate::set::table_tests::table;
use crate::tell::drawing;
use crate::tell::everything::{AskedOf, everything};
use crate::tell::map;
use crate::tell::map_tests::maps_are_right;
use crate::tell::told::stamp_of;
use glaukopis_document::fixtures::{kind, text};
use glaukopis_document::{Block, Document, Section};

fn book(doc: &Document, design: &Design) -> Book {
    let book = Book::new(read_in(doc, design, STYLE), design.clone());
    maps_are_right(doc, &book);
    book
}

fn drawn(flow: &Flow, pages: &[Page], design: &Design) -> Vec<String> {
    let running = running::of(flow, pages, design);
    pages.iter().zip(&running).map(|(page, running)| drawing::svg(flow, page, running)).collect()
}

fn there<'a>(page: &'a Page, name: &str) -> &'a PageBox {
    page.boxes.iter().find(|of| &*of.name == name).unwrap()
}

/// How far what stands in a box is from its left, its top, its right and its foot, by the rooms of its lines.
fn apart(page: &Page, name: &str) -> [f64; 4] {
    let Rect { x, y, width, height } = there(page, name).room;
    let pieces: Vec<_> = pieces(page).filter(|(of, _)| &*of.name == name).map(|(_, piece)| piece).collect();
    let least =
        |of: &dyn Fn(&crate::set::paging::Piece) -> f64| pieces.iter().map(|p| of(p)).fold(f64::INFINITY, f64::min);
    let most = |of: &dyn Fn(&crate::set::paging::Piece) -> f64| pieces.iter().map(|p| of(p)).fold(0.0, f64::max);
    let (left, right) = (least(&|p| p.corner().0), most(&|p| p.on_page((p.space.width, 0.0)).0));
    let (top, foot) = (least(&|p| p.corner().1), most(&crate::set::paging::Piece::foot));
    [left - x, top - y, x + width - right, y + height - foot].map(|n| (n * 100.0).round() / 100.0)
}

#[test]
fn a_box_has_the_room_that_is_said_of_each_of_its_sides() {
    let sides = json!({"inset": 3, "insetTop": 7, "insetStart": 20, "insetEnd": 0});
    let with = |more: Value| {
        let mut all = sides.clone();
        all.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        all
    };
    let mut d = design(json!({
        "pages": {"text": {"boxes": {
            "text": sides,
            "notes": with(json!({"carries": "notes", "outer": -90, "width": 80, "top": 150})),
        }}},
        "uses": {"all": {"page": "page-0", "then": ["page-1", "page-2", "page-3", "text"]}}
    }));
    let aside = |called: &str, n: usize| section(&format!("{called}-{n}"), 2, "", vec![prose(9, n)]);
    let mut doc = of(vec![noted(90, 1, &[(7, 5)]), prose(100, 2)]);
    for n in 0..4 {
        let page = json!({"boxes": {
            "aside": with(json!({"carries": {"element": format!("aside-{n}")}, "outer": -90, "width": 80, "border": "#000000", "borderWidth": 2, "borderSides": "bottom end"})),
            "low": with(json!({"carries": {"element": format!("low-{n}")}, "foot": 0, "height": 60, "stands": "end", "order": 1, "away": 4})),
        }});
        d.pages.insert(format!("page-{n}"), serde_json::from_value(page).unwrap());
        doc.sections.extend([aside("aside", n), aside("low", n)]);
        doc.sections.push(section(&format!("s{n}"), 2, "More", vec![noted(110, n, &[(9, 6)]), prose(50 + n * 60, 4)]));
    }
    let book = book(&doc, &d);
    let (mut left, mut right) = (0, 0);
    for page in &book.pages {
        assert_eq!(apart(page, "text")[..3], [20.0, 7.0, 0.0], "{}", page.number);
        for (name, line) in [("aside", 2.0), ("low", 0.0), ("notes", 0.0)] {
            if in_box(&book.flow, page, name).is_empty() {
                continue;
            }
            // The start is the left at both sides of the spine, and only a side with a line has room for that.
            let [start, top, end, foot] = apart(page, name);
            assert_eq!((start, end), (20.0, line), "{name} on {}", page.number);
            assert!((foot - 3.0 - line).abs() < 0.02, "{name} on {}: {foot}", page.number);
            assert!(if name == "low" { top > 7.0 } else { top == 7.0 }, "{name} on {}: {top}", page.number);
            *(if page.number % 2 == 0 { &mut left } else { &mut right }) += 1;
        }
    }
    assert!(left > 1 && right > 1, "{left} {right}");
    look_at(&book.flow, &book.pages, &d, "boxes-sides");
}

#[test]
fn what_is_the_same_on_every_page_stands_within_the_room_of_the_sides_of_its_box() {
    let head = |stands: &str, height: Value| {
        let more = json!({
            "top": -18, "inner": 0, "width": 100, "height": height, "stands": stands,
            "inset": 2, "insetTop": 4, "insetStart": 9, "style": {"align": "start", "size": 8, "lineSpacing": 10}
        });
        shows("head", more)
    };
    let at = |said: Value| {
        let d = design(json!({"pages": {"text": {"boxes": {"head": said}}}}));
        let (flow, pages) = made(&with_boxed(&of(vec![prose(20, 1)]), &[("head", "Look")]), &d);
        let running = &running::of(&flow, &pages, &d)[0];
        let set = shown_in(&flow, &pages[0], running, "head").unwrap();
        let ([piece], room) = (set.of.holds.pieces(), set.of.room) else { panic!() };
        let put = &piece.filled.things[0];
        let (up, down) = crate::read::letters::reach(set.flow.look(put.of));
        let (x, y) = piece.at(put);
        (x - room.x, y - up - room.y, room.foot() - y - down)
    };
    let near = |a: (f64, f64, f64), b: (f64, f64, f64)| {
        assert!((a.0 - b.0).abs() + (a.1 - b.1).abs() + (a.2 - b.2).abs() < 0.01, "{a:?} {b:?}");
    };
    // As high as they are, with the room about them; and where that is more than they need, where it is said.
    near(at(head("start", Value::Null)), (9.0, 4.0, 2.0));
    let over = {
        let (_, top, foot) = at(head("start", 40.into()));
        assert!((top - 4.0).abs() < 0.01 && foot > 20.0);
        foot - 2.0
    };
    near(at(head("end", 40.into())), (9.0, 4.0 + over, 2.0));
    near(at(head("middle", 40.into())), (9.0, 4.0 + over / 2.0, 2.0 + over / 2.0));
}

#[test]
fn the_columns_of_a_box_are_as_wide_as_is_said_beside_each_other() {
    let wide = |columns: u32, widths: Value| {
        let of =
            BoxDesign { columns, gap: 10.0, widths: serde_json::from_value(widths).unwrap(), ..BoxDesign::default() };
        of.columns_in(320.0).iter().map(|(x, width)| (x.round() as i32, width.round() as i32)).collect::<Vec<_>>()
    };
    assert_eq!(wide(3, json!([])), [(0, 100), (110, 100), (220, 100)]);
    assert_eq!(wide(3, json!([1, 2, 3])), [(0, 50), (60, 100), (170, 150)]);
    // Of those that too little is said of, or nothing that is a width, each is one part; what is too much is nothing.
    assert_eq!(wide(3, json!([4])), [(0, 200), (210, 50), (270, 50)]);
    assert_eq!(wide(3, json!([4, 0, -2])), wide(3, json!([4, 1, 1])));
    assert_eq!(wide(2, json!([1, 1, 7])), wide(2, json!([])));
    assert_eq!(wide(0, json!([3])), [(0, 320)]);
    assert_eq!(wide(u32::MAX, json!([])).len(), 100);
}

#[test]
fn a_text_goes_through_columns_that_are_not_alike() {
    for (widths, even) in [(json!([2, 1]), true), (json!([1, 2, 1]), true), (json!([1, 3]), false)] {
        let count = widths.as_array().unwrap().len();
        let columns = json!({"columns": count, "widths": widths, "gap": 12, "gapLine": 0.5, "even": even});
        let d = design(json!({
            "pages": {"text": {"width": 520, "height": 440, "boxes": {"text": columns}}},
            "styles": {"heading-1": {"across": true, "begins": "text", "before": 14, "after": 7}}
        }));
        let blocks =
            |n: usize| (0..7).map(|k| noted(40 + (k * 37 + n * 13) % 70, n + k, &[(7, 4 + k), (20, 9)])).collect();
        let mut doc = of(blocks(0));
        doc.sections.extend((1..5).map(|n| section(&format!("s{n}"), 1, "Over all of them", blocks(n))));
        let book = book(&doc, &d);
        let given = serde_json::from_value::<BoxDesign>(columns.clone()).unwrap().columns_in(400.0);
        let mut bands = 0;
        for page in &book.pages {
            let of = there(page, "text");
            let all: Vec<_> = of.holds.pieces().iter().collect();
            for piece in &all {
                let is_column = given.iter().any(|(x, width)| {
                    (piece.corner().0 - of.room.x - x).abs() < 0.01 && (piece.space.width - width).abs() < 0.01
                });
                assert!(
                    is_column || piece.space.width == 400.0,
                    "{} {} on {}",
                    piece.corner().0,
                    piece.space.width,
                    page.number
                );
            }
            // The lines stand in the middle between two of them.
            for line in &of.lines {
                let middle = line.x + line.width / 2.0 - of.room.x;
                assert!(given[1..].iter().any(|(x, _)| (middle - (x - 6.0)).abs() < 0.01), "{middle}");
            }
            // What stands over something that goes over all of them is of one height.
            let over = all.iter().position(|piece| piece.space.width == 400.0).filter(|n| *n > 0);
            if let Some(over) = over.filter(|_| all[..all.len()].iter().all(|p| p.space.width > 0.0)) {
                let ends: Vec<f64> = all[..over].iter().map(|piece| piece.on_page((0.0, piece.filled.end)).1).collect();
                let (least, most) =
                    (ends.iter().copied().fold(f64::MAX, f64::min), ends.iter().copied().fold(0.0, f64::max));
                bands += 1;
                assert!(over < count || most - least < 5.5 * 14.0, "{ends:?} on {}", page.number);
            }
        }
        assert!(bands > 1, "{bands}");
        look_at(&book.flow, &book.pages, &d, &format!("boxes-columns-{count}-{even}"));
    }
}

#[test]
fn a_row_of_a_table_that_goes_on_in_a_narrower_column_has_room_there() {
    let columns = json!({"columns": 3, "widths": [5, 2, 3], "gap": 12});
    let d = design(json!({"pages": {"text": {"width": 520, "height": 300, "boxes": {"text": columns}}}}));
    let long = |words: usize, n: usize| {
        let Block::Paragraph { content, .. } = prose(words, n) else { unreachable!() };
        content
    };
    // Rows that are higher than any column.
    let high = table(3, 2, |r, c| long(if r == 0 { 1 } else { 260 }, r + c));
    let doc = of(vec![prose(20, 1), Block::Table(high), prose(40, 2)]);
    let book = book(&doc, &d);
    let mut tables = 0;
    for piece in book.pages.iter().flat_map(Page::text) {
        for put in &piece.filled.things {
            if let Stands::Table { width, .. } = put.what {
                tables += 1;
                assert!(put.x + width < piece.space.width + 0.02, "{width} of {}", piece.space.width);
            }
        }
    }
    assert!(tables > 5, "{tables}");
    look_at(&book.flow, &book.pages, &d, "boxes-tables");
}

#[test]
fn a_box_is_there_with_its_ground_though_nothing_is_where_it_is_to_be() {
    let boxes = |empty: bool| {
        json!({"pages": {"text": {"boxes": {
            "aside": {"carries": {"element": "gone"}, "foot": 0, "height": 70, "order": 1, "away": 10, "ground": "#eeddcc", "empty": empty},
            "words": shows("name", json!({"outer": -90, "width": 80, "top": 0, "inset": 5, "ground": "#ccddee", "empty": empty})),
            "notes": {"carries": "notes", "outer": -90, "width": 80, "top": 60, "inset": 4, "ground": "#ddeecc", "empty": empty},
            "line": {"carries": {"element": "gone-too"}, "by": "line", "outer": -90, "width": 80, "ground": "#ff0000", "empty": empty}
        }}}})
    };
    let doc = with_boxed(&of(vec![prose(60, 1), prose(80, 2), prose(90, 3), prose(60, 4)]), &[("name", "{name-3}")]);
    let (without, with) = (design(boxes(false)), design(boxes(true)));
    let (a, b) = (book(&doc, &without), book(&doc, &with));
    let seen = |book: &Book, n: usize| {
        map::map(book, n).boxes.into_iter().map(|of| (of.name, of.height.round())).collect::<Vec<_>>()
    };
    assert_eq!(seen(&a, 0), [("text".to_owned(), 300.0)]);
    let all = seen(&b, 0);
    let high = |name: &str| all.iter().find(|of| of.0 == name).map(|of| of.1);
    assert_eq!((high("aside"), high("notes"), high("line")), (Some(70.0), Some(8.0), None), "{all:?}");
    // Of words that come to nothing only the room of the sides is left.
    assert_eq!(high("words"), Some(10.0), "{all:?}");
    let grounds = |book: &Book, design: &Design| {
        let svg = &drawn(&book.flow, &book.pages, design)[0];
        ["#eeddcc", "#ccddee", "#ddeecc", "#ff0000"].map(|colour| svg.contains(colour))
    };
    assert_eq!(grounds(&a, &without), [false; 4]);
    assert_eq!(grounds(&b, &with), [true, true, true, false]);
    // The text gives room for it as it does for one with something in it.
    let foot = |book: &Book| book.pages[0].text().map(crate::set::paging::Piece::foot).fold(0.0, f64::max);
    assert!(foot(&a) > 300.0 && foot(&b) < 240.0 + 0.1, "{} {}", foot(&a), foot(&b));
    assert_ne!(stamp_of(&a, 0), stamp_of(&b, 0));
    look_at(&b.flow, &b.pages, &with, "boxes-empty");
}

/// An element beside the line it belongs to has a box there, and the design's own is none besides.
#[test]
fn a_box_beside_its_line_is_told_of_once() {
    let doc = with_boxed(&of(vec![prose(60, 1), prose(80, 2)]), &[("aside", "It is told beside it.")]);
    let boxed = json!({"carries": {"element": "aside"}, "by": "line", "outer": -90, "width": 80});
    let book = book(&doc, &design(json!({"pages": {"text": {"boxes": {"aside": boxed}}}})));
    let on = map::boxes_of(&book, "aside");
    assert_eq!((on.len(), on[0].empty), (1, false), "{on:?}");
    for n in 0..book.pages.len() {
        assert!(map::map(&book, n).empty.is_empty());
    }
}

/// A document with a ground in every place that can have one.
fn grounds(of_page: &str, of_paragraph: &str, of_box: &str, of_table: &str) -> (Document, Design) {
    let d = design(json!({
        "colours": {"accent": "#2f6f63", "soft ground": "#f3ead8"},
        "pages": {"text": {"width": 420, "height": 400, "past": 9, "ground": of_page, "boxes": {
            "aside": {"carries": {"element": "a"}, "outer": -90, "width": 84, "top": 0, "inset": 8, "ground": of_box, "corners": 8},
            "round": {"carries": "nothing", "shape": "round", "outer": -80, "width": 60, "foot": 10, "height": 60, "ground": of_box},
            "leaning": {"carries": "nothing", "turn": 30, "outer": -70, "width": 40, "foot": 100, "height": 60, "ground": of_box}
        }}},
        "styles": {
            "quote": {"ground": of_paragraph, "inset": 8, "before": 10, "after": 10, "indentStart": 0, "indentEnd": 0},
            "table": {"headGround": of_table, "otherGround": of_table, "lines": "top foot", "stretch": true}
        }
    }));
    let quote = |n: usize| {
        let Block::Paragraph { content, .. } = prose(70, n) else { unreachable!() };
        kind("quote", content)
    };
    let mut doc = of(vec![
        prose(60, 1),
        quote(2),
        Block::Table(table(4, 3, |r, c| vec![text(&format!("{r} and {c}"))])),
        prose(40, 3),
        quote(4),
        prose(90, 5),
        quote(6),
    ]);
    doc.sections.push(section("a", 2, "", vec![prose(14, 2)]));
    (doc, d)
}

#[test]
fn a_ground_shades_from_one_colour_to_another_wherever_one_is_said() {
    let (doc, d) = grounds(
        "linear(90, #ffffff, @soft ground)",
        "linear(0, @accent 10%, #ffffff00)",
        "round(#ffffff80, @accent)",
        "linear(45, cmyk(0, 20, 60, 0), cmyk(0, 0, 10, 0))",
    );
    let here = book(&doc, &d);
    let all = drawn(&here.flow, &here.pages, &d);
    let first = &all[0];
    for (kind, stop) in [("linear", "#f3ead8"), ("linear", "#2f6f63"), ("radial", "#ffffff80")] {
        let there = first
            .split(&format!("<{kind}Gradient "))
            .any(|of| of.split_once(&format!("</{kind}Gradient>")).is_some_and(|(of, _)| of.contains(stop)));
        assert!(there, "{kind} {stop}");
    }
    // Of a paragraph that goes over the end of a page each part is shaded by itself.
    let divided = here.pages.windows(2).any(|two| {
        let is = |page: &Page, whole: (bool, bool)| {
            pieces(page)
                .flat_map(|(_, piece)| &piece.filled.things)
                .any(|put| matches!(put.what, Stands::Ground { begins, ends, .. } if (begins, ends) == whole))
        };
        is(&two[0], (true, false)) && is(&two[1], (false, true))
    });
    assert!(divided);
    assert!(all.iter().all(|svg| !svg.contains("NaN")));
    let pdf = crate::tell::pdf::of(&here.flow, &here.pages, &here.running, &Default::default()).unwrap();
    let pdf = lopdf::Document::load_mem(&pdf).unwrap();
    let has = |name: &[u8], value: i64| {
        let of = |of: &lopdf::Object| match of {
            lopdf::Object::Dictionary(of) => of.get(name).ok().and_then(|of| of.as_i64().ok()) == Some(value),
            lopdf::Object::Stream(of) => of.dict.get(name).ok().and_then(|of| of.as_i64().ok()) == Some(value),
            _ => false,
        };
        pdf.objects.values().any(of)
    };
    // Along a line, and from a middle outwards.
    assert!(has(b"ShadingType", 2) && has(b"ShadingType", 3));
    look_at(&here.flow, &here.pages, &d, "boxes-grounds");
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        for (n, svg) in all.iter().enumerate() {
            std::fs::write(std::path::Path::new(&to).join(format!("boxes-grounds-{}.svg", n + 1)), svg).unwrap();
        }
    }

    // A colour that is another is another page, by its name too.
    let mut other = d.clone();
    other.colours.insert("accent".into(), "#2f6f64".into());
    let other = book(&doc, &other);
    assert_ne!(stamp_of(&here, 0), stamp_of(&other, 0));
}

#[test]
fn what_is_no_ground_is_as_if_nothing_were_said() {
    let none = "linear(90, @accent, @gone)";
    let (doc, d) = grounds(none, "red", "round(#fff)", none);
    let mut plain = d.clone();
    for style in plain.styles.values_mut() {
        ["ground", "headGround", "otherGround"].iter().for_each(|name| _ = style.remove(*name));
    }
    let page = plain.pages.get_mut("text").unwrap();
    page.remove("ground");
    page["boxes"]
        .as_object_mut()
        .unwrap()
        .values_mut()
        .filter_map(Value::as_object_mut)
        .for_each(|of| _ = of.remove("ground"));
    let (a, b) = (book(&doc, &d), book(&doc, &plain));
    assert_eq!(drawn(&a.flow, &a.pages, &d), drawn(&b.flow, &b.pages, &plain));
}

#[test]
fn it_is_told_how_a_ground_is_said_with_the_names_of_its_colours() {
    let said = "linear(90, @accent, @soft ground 80%)";
    let (doc, d) = grounds(said, said, "@accent", said);
    let book = book(&doc, &d);
    let comes_to = "linear(90, #2f6f63, #f3ead8 80%)";
    let of = |asked: Value| everything(&book, &serde_json::from_value::<AskedOf>(asked).unwrap()).unwrap();
    let page = of(json!({"page": 1}));
    assert_eq!((page.look["ground"].as_str(), page.named["ground"].as_str()), (Some(comes_to), said));
    let aside = of(json!({"page": 1, "box": "aside"}));
    assert_eq!((aside.look["ground"].as_str(), aside.named["ground"].as_str()), (Some("#2f6f63"), "@accent"));
    let map = map::map(&book, 0);
    let mut told = 0;
    for thing in map.boxes.iter().flat_map(|of| &of.things) {
        let asked = |kind: &str| json!({"kind": kind, "style": thing.style, "element": thing.place.element, "steps": thing.place.steps, "at": 0});
        match thing.style.as_str() {
            "quote" => {
                let quote = of(asked("text"));
                assert_eq!((quote.look["ground"].as_str(), quote.named["ground"].as_str()), (Some(comes_to), said));
                told += 1;
            }
            "table" => {
                let table = of(asked("table"));
                for name in ["headGround", "otherGround"] {
                    assert_eq!((table.look[name].as_str(), table.named[name].as_str()), (Some(comes_to), said));
                }
                told += 1;
            }
            _ => {}
        }
    }
    assert_eq!(told, 2);
}

#[test]
fn a_folded_page_has_its_text_in_its_panels_and_is_told_where_it_is_folded() {
    let panel = |n: u32| json!({"carries": "text", "panel": n});
    let folded = |panels: Value, boxes: Value| {
        let mut d = design(json!({"pages": {"text": {
            "height": 400, "inner": 20, "outer": 20, "fold": 10, "panels": panels, "boxes": boxes,
        }}}));
        d.single = true;
        d
    };
    let d = folded(json!([200, 200, 200]), json!({"text": {"panel": 1}, "text-2": panel(2), "text-3": panel(3)}));
    let doc = of((0..8).map(|n| prose(80, n)).collect());
    let (flow, pages) = made(&doc, &d);
    assert_eq!((pages[0].width, pages[0].folds.clone()), (600.0, vec![200.0, 400.0]));
    for (name, from, to) in [("text", 20.0, 190.0), ("text-2", 210.0, 390.0), ("text-3", 410.0, 580.0)] {
        let room = there(&pages[0], name).room;
        assert_eq!((room.x, room.x + room.width), (from, to), "{name}");
        assert!(!in_box(&flow, &pages[0], name).is_empty(), "{name}");
    }
    let book = book(&doc, &d);
    let told = crate::tell::told::told(&book, &[]);
    assert_eq!(told.pages[0].folds, vec![200.0, 400.0]);
    // At each side of a fold there is a margin, and one at an edge is that of the page.
    let map = map::map(&book, 0);
    assert_eq!(map.fold_margins, [190.0, 210.0, 390.0, 410.0]);
    // A box in one of them is told of with that, which its place is said from.
    let panels = map.boxes.iter().map(|of| of.panel).collect::<Vec<_>>();
    let panel = |x: f64, inner: f64, outer: f64| Some(map::MapPanel { x, width: 200.0, inner, outer });
    assert_eq!(panels, [panel(0.0, 20.0, 10.0), panel(200.0, 10.0, 10.0), panel(400.0, 10.0, 20.0)]);
    // Folded elsewhere, with nothing else of it another, it is another page.
    let across = |panels: Value| {
        let d = folded(panels, json!({}));
        let book = Book::new(read_in(&doc, &d, STYLE), d);
        stamp_of(&book, 0)
    };
    assert_ne!(across(json!([200, 200, 200])), across(json!([150, 250, 200])));
}

#[test]
fn words_turned_along_a_spine_stand_in_it_however_thick_the_book() {
    let cover = |pages: u32| {
        let spine = shows("title", json!({"panel": 2, "from": "page", "top": 30, "foot": 30, "turn": 90}));
        let mut d = design(json!({"spine": {"pages": pages}, "pages": {"text": {
            "height": 500, "panels": [300, "spine", 300], "boxes": {"text": {"panel": 3}, "spine": spine},
        }}}));
        d.single = true;
        let (_, pages) = made(&with_boxed(&of(vec![prose(10, 1)]), &[("title", "The Owls")]), &d);
        let (page, room) = (&pages[0], there(&pages[0], "spine").room);
        (page.width - 600.0, page.folds.clone(), room)
    };
    for pages in [100, 400] {
        let (spine, folds, room) = cover(pages);
        assert!((spine - pages as f64 / 2.0 * 72.0 / 254.0).abs() < 0.001);
        assert!(folds.len() == 2 && folds[0] == 300.0 && (folds[1] - 300.0 - spine).abs() < 0.001);
        // Set as wide as the spine is high, and turned it stands in it.
        let middle = (room.x + room.width / 2.0, room.y + room.height / 2.0);
        assert!((middle.0 - (300.0 + spine / 2.0)).abs() < 0.001 && (middle.1 - 250.0).abs() < 0.001);
        assert!((room.width - 440.0).abs() < 0.001 && (room.height - spine).abs() < 0.001);
    }
}

#[test]
fn what_reaches_past_the_spine_is_drawn_on_the_page_that_faces_it_too() {
    // A band on each page at the left that reaches a hundred points onto the page at its right.
    let band = json!({"from": "page", "inner": -100, "width": 200, "top": 0, "height": 50, "ground": "#123456"});
    let d = design(json!({"pages": {"text": {"left": {"boxes": {"band": band}}}}}));
    let doc = of((0..12).map(|n| prose(150, n)).collect());
    let (flow, pages) = made(&doc, &d);
    assert!(pages.len() >= 3);
    let svgs = drawn(&flow, &pages, &d);
    let running = running::of(&flow, &pages, &d);
    assert!(!svgs[0].contains("#123456") && svgs[1].contains("#123456") && svgs[2].contains("#123456"));
    let facing = running[2].facing.as_ref().unwrap();
    assert_eq!((facing.left, facing.page.boxes.len()), (pages[1].width, 1));
    assert!(running[0].facing.is_none() && running[1].facing.is_none());
    // Where pages do not face each other, nothing is.
    let mut single = d.clone();
    single.single = true;
    let (flow, pages) = made(&doc, &single);
    assert!(running::of(&flow, &pages, &single).iter().all(|running| running.facing.is_none()));
    // The page it reaches onto is another where it is.
    let reaching = |reach: f64| {
        let mut band = band.clone();
        band["inner"] = json!(-reach);
        let d = design(json!({"pages": {"text": {"left": {"boxes": {"band": band}}}}}));
        stamp_of(&book(&doc, &d), 2)
    };
    assert_ne!(reaching(100.0), reaching(50.0));
}

/// A large heading over all columns of a box, with something in front of the last two of them that stands so near the
/// foot that a line of the heading would have no room under it: the text under the heading has, and room beside it too.
#[test]
fn a_text_under_a_large_heading_has_room_beside_and_under_what_is_in_its_way_by_its_own_letters() {
    let at = |inner: u32, top: u32, width: u32, height: u32| json!({"inner": inner, "top": top, "width": width, "height": height});
    let with = |mut said: Value, more: Value| {
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        said
    };
    let style = json!({"size": 8, "lineSpacing": 10});
    let story =
        json!({"carries": {"element": "b"}, "heading": true, "columns": 3, "gap": 10, "order": 1, "style": style});
    let image = json!({"carries": "nothing", "empty": true, "away": 5, "order": 2});
    for (columns, high) in [(3, 300), (1, 300), (3, 260)] {
        let boxes = json!({
            "text": null,
            "story": with(with(story.clone(), at(0, 0, 220, high)), json!({"columns": columns})),
            "image": with(image.clone(), at(80, 70, 140, 150)),
        });
        let mut d = design(json!({"pages": {"text": {"boxes": boxes}}}));
        let heading = json!({"size": 40, "lineSpacing": 42, "across": columns > 1, "after": 14});
        d.styles.insert("heading-1".into(), serde_json::from_value(heading).unwrap());
        let boxed = vec![Section { level: 0, ..told("b", 1, 300) }];
        let book = made(&Document { boxed, ..doc(vec![]) }, &d);
        let page = &book.1[0];
        nothing_reaches(&book.0, page, "image", 5.0);
        let words = in_box(&book.0, page, "story");
        assert!(words.starts_with("Of b b0 "), "{columns}, {high}: {words}");
        // Beside it, and under it in every column.
        let ends = the(page, "story").holds.pieces().iter().map(|piece| piece.on_page((0.0, piece.filled.end)).1);
        let foot = the(page, "story").room.foot();
        assert_eq!(ends.filter(|end| *end > foot - 30.0).count(), columns, "{columns}, {high}: {words}");
    }
}

/// The lines between the columns, where something is laid over two of them: they stand over it and under it, and beside it
/// where it is over one of the two columns alone, but not through it, nor in the little room at the top that no text has.
#[test]
fn a_line_between_columns_is_parted_by_what_stands_over_both() {
    let style = json!({"size": 8, "lineSpacing": 10});
    let story = json!({"carries": {"element": "b"}, "columns": 3, "gap": 10, "gapLine": 0.5, "order": 1, "style": style,
        "inner": 0, "top": 0, "width": 220, "height": 300});
    let lines = |top: u32, more: Value| -> Vec<[i32; 3]> {
        let mut image = json!({"carries": "nothing", "empty": true, "away": 5, "order": 2,
            "inner": 80, "width": 140, "top": top, "height": 100});
        image.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let boxes = json!({"text": null, "story": story, "image": image});
        let d = design(json!({"pages": {"text": {"boxes": boxes}}}));
        let boxed = vec![Section { level: 0, ..told("b", 1, 600) }];
        let (_, pages) = made(&Document { boxed, ..doc(vec![]) }, &d);
        let near = |of: &Rect| [of.x - 20.0, of.y - 20.0, of.foot() - 20.0].map(|n| n.round() as i32);
        the(&pages[0], "story").lines.iter().map(near).collect()
    };
    // Columns of 66.7 with 10 between: the first line is at 71 and the second at 148; the text goes to within a line of the foot.
    let foot = |all: &[[i32; 3]]| all.iter().map(|of| of[2]).max().unwrap();
    let amid = lines(100, json!({}));
    let end = foot(&amid);
    assert!(end > 280, "{amid:?}");
    assert_eq!(amid, [[71, 0, end], [148, 0, 95], [148, 205, end]]);
    // At the top, with so little over it that no line of text stands there.
    let high = lines(12, json!({}));
    assert_eq!(high[1..], [[148, 117, foot(&high)]]);
    // What is round takes no more of the line than it is over it.
    let round = lines(100, json!({"shape": "round", "inner": 120, "width": 100}));
    assert!(round.len() == 3 && round[1][2] > 98 && round[2][1] < 202, "{round:?}");
}

/// The columns of a text that ends in them, where a box lies over the top of one of them: they end at one height, and that
/// one has nothing where they end before it has room for any.
#[test]
fn columns_end_at_one_height_also_where_something_is_laid_over_one_of_them() {
    let style = json!({"size": 8, "lineSpacing": 10});
    let story = json!({"carries": {"element": "b"}, "columns": 4, "gap": 10, "order": 1, "style": style,
        "inner": 0, "top": 0, "width": 390, "height": 300});
    let feet = |words: usize, nth: u32| -> Vec<Option<f64>> {
        let quote = json!({"carries": "nothing", "empty": true, "away": 5, "order": 2,
            "inner": nth * 100, "width": 90, "top": 0, "height": 60});
        let boxes = json!({"text": null, "story": story, "quote": quote});
        let d = design(json!({"pages": {"text": {"width": 390, "boxes": boxes}}}));
        let boxed = vec![Section { level: 0, ..told("b", 1, words) }];
        let (_, pages) = made(&Document { boxed, ..doc(vec![]) }, &d);
        let pieces = the(&pages[0], "story").holds.pieces();
        let foot = |p: &Piece| (!p.filled.things.is_empty()).then(|| p.foot());
        (0..4).map(|n| pieces.get(n).and_then(foot)).collect()
    };
    for nth in 1..4 {
        let long = feet(400, nth);
        let ends: Vec<f64> = long.iter().flatten().copied().collect();
        let apart = ends.iter().fold(0.0, |a: f64, b| a.max(*b)) - ends.iter().fold(f64::MAX, |a, b| a.min(*b));
        assert!(ends.len() == 4 && apart < 45.0, "{nth}: {long:?}");
        // So few words that they end over where that has room.
        let few = feet(80, nth);
        assert!((0..4).all(|n| few[n].is_some() == (n != nth as usize)), "{nth}: {few:?}");
    }
}
