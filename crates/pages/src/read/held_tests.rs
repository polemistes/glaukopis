//! Pictures that a design holds of its own: how they stand, that they are
//! read once and are on every page, and what the window is told of them.

use std::path::Path;

use serde_json::{Value, json};
use typst::visualize::ImageKind;

use super::adjusting::Nearer;
use super::design::Design;
use super::held::Held;
use super::reading_tests::{of, read_whole, section};
use super::sheet::Rect;
use crate::page_tests::{STYLE, design, gallery};
use crate::set::book::Book;
use crate::set::flow::Stands;
use crate::set::flow_tests::{look_at, prose};
use crate::set::paging::{Holds, Page, PageBox};
use crate::tell::drawing;
use crate::tell::everything::{AskedOf, everything};
use crate::tell::map;
use crate::tell::pdf::About;
use crate::tell::told::{Trouble, stamp_of, told};
use glaukopis_document::Document;
use glaukopis_document::fixtures::{para, text};

fn book_with(doc: &Document, design: &Design, adjusted: Value, folder: &Path) -> Book {
    let nearer: Nearer = serde_json::from_value(json!({ "adjusted": adjusted })).unwrap();
    Book::new(read_whole(doc, design, &nearer, STYLE, Some(folder.into())), design.clone())
}

fn book(doc: &Document, design: &Design, folder: &Path) -> Book {
    book_with(doc, design, json!([]), folder)
}

fn there<'a>(page: &'a Page, name: &str) -> &'a PageBox {
    page.boxes.iter().find(|of| &*of.name == name).unwrap()
}

fn held<'a>(page: &'a Page, name: &str) -> (&'a Held, Rect) {
    let of = there(page, name);
    let Holds::Image(image) = &of.holds else { panic!("{:?}", of.holds) };
    (image, image.within(&of.room))
}

fn carries((file, extension): &(String, &str), more: Value) -> Value {
    let mut all = json!({"carries": {"image": {"file": file, "extension": extension, "alt": "The owl"}}});
    all.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    all
}

/// Where the lines of the running text of a page begin and end, each by the height it stands at.
fn lines(page: &Page) -> Vec<(f64, f64, f64)> {
    let of = |piece: &crate::set::paging::Piece| {
        let line = move |put: &crate::set::flow::Put| match &put.what {
            Stands::Line(line) => Some((piece.at(put).1, piece.at(put).0, piece.at(put).0 + line.room.width)),
            _ => None,
        };
        piece.filled.things.iter().filter_map(line).collect::<Vec<_>>()
    };
    page.text().flat_map(of).collect()
}

/// A letter on paper that has a mark at its head, a line of words beside that, and something pale behind it all.
fn letterhead(all: &[(String, &'static str); 4]) -> Design {
    let design = design(json!({
        "colours": {"house": "#39506b"},
        "pages": {"text": {
            "width": 420, "height": 595, "top": 110, "foot": 60, "inner": 60, "outer": 60, "past": 9,
            "boxes": {
                "mark": carries(&all[3], json!({"from": "page", "inner": 60, "width": 44, "top": 30})),
                "house": {
                    "carries": {"words": "The House of Owls"}, "from": "page", "outer": 60, "width": 200, "top": 44,
                    "style": {"align": "end", "colour": "@house", "size": 9}
                },
                "behind": carries(&all[1], json!({
                    "from": "page", "inner": -9, "outer": -9, "top": -9, "foot": -9, "order": -1,
                    "tone": "ink", "ink": "#39506b28", "showY": 0
                })),
            }
        }},
    }));
    Design { single: true, ..design }
}

fn letter() -> Document {
    let mut all = vec![para(vec![text("Dear reader,")])];
    all.extend((0..9).map(|n| prose(70 + n * 13, n)));
    of(all)
}

#[test]
fn a_picture_of_the_design_is_on_every_page_that_has_its_box() {
    let (folder, all) = gallery();
    let d = letterhead(&all);
    let book = book(&letter(), &d, folder.path());
    assert!(book.pages.len() > 2);
    let mut without = d.clone();
    without.pages.get_mut("text").unwrap().remove("boxes");
    let without = self::book(&letter(), &without, folder.path());
    for (page, plain) in book.pages.iter().zip(&without.pages) {
        // As high as it is at that width, where nobody says how high.
        let (mark, room) = held(page, "mark");
        assert_eq!((room, mark.seen.is_some()), (Rect { x: 60.0, y: 30.0, width: 44.0, height: 44.0 }, true));
        let (behind, room) = held(page, "behind");
        assert_eq!(room, Rect { x: -9.0, y: -9.0, width: 438.0, height: 613.0 });
        let ImageKind::Raster(own) = behind.seen.as_ref().unwrap().image.kind() else { panic!() };
        assert!(own.dynamic().to_rgba8().pixels().all(|p| p.0[..3] == [0x39, 0x50, 0x6b] && p.0[3] <= 0x28));
        // What lies behind all else is drawn first, and the text takes no heed of it.
        assert_eq!(&*page.boxes[0].name, "behind");
        assert_eq!(lines(page), lines(plain));
    }
    let map = map::map(&book, 1);
    let of = map.boxes.iter().find(|of| of.name == "mark").unwrap();
    assert_eq!((of.carries.as_str(), of.said.as_deref(), of.things.len()), ("image", Some("The owl"), 0));
    assert_eq!((of.x, of.y, of.width, of.height), (60.0, 30.0, 44.0, 44.0));
    assert_eq!(of.path.as_deref(), Some("pages/text/boxes/mark"));
    look_at(&book.flow, &book.pages, &d, "held-letter");
}

#[test]
fn it_is_in_a_pdf_once_however_many_pages_have_it() {
    let (folder, all) = gallery();
    let d = letterhead(&all);
    let book = book(&letter(), &d, folder.path());
    let pdf = crate::tell::pdf::written(&book, &About::default()).unwrap();
    let pdf = lopdf::Document::load_mem(&pdf).unwrap();
    let is_image = |of: &&lopdf::Object| {
        let dict = of.as_stream().map(|stream| &stream.dict);
        dict.is_ok_and(|of| of.get(b"Subtype").and_then(|of| of.as_name()).is_ok_and(|of| of == b"Image"))
    };
    let images: Vec<i64> = pdf
        .objects
        .values()
        .filter(is_image)
        .map(|of| of.as_stream().unwrap().dict.get(b"Width").unwrap().as_i64().unwrap())
        .collect();
    // All the dots it has, and how much of each is seen, which is written as a picture beside it.
    assert_eq!(images, [600, 600]);
}

#[test]
fn text_goes_round_what_is_seen_of_it_and_it_is_turned_with_its_box() {
    let (folder, all) = gallery();
    let doc = of(vec![prose(400, 1)]);
    let with = |more: Value| {
        let mut said = json!({"inner": 0, "width": 100, "top": 60, "away": 5});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": {"boxes": {"mark": carries(&all[3], said)}}}}));
        let book = book(&doc, &d, folder.path());
        let (_, room) = held(&book.pages[0], "mark");
        assert_eq!((room.width.round(), room.height.round()), (100.0, 100.0));
        let beside = lines(&book.pages[0]);
        let starts: Vec<f64> = beside.iter().filter(|l| l.0 > room.y + 4.0 && l.0 < room.foot()).map(|l| l.1).collect();
        assert!(starts.len() > 4);
        look_at(&book.flow, &book.pages, &d, "held-round");
        (room, starts)
    };
    // Round, the lines at its middle begin further in than those at its top and its foot.
    let (room, round) = with(json!({}));
    let (first, middle) = (round[0], round[round.len() / 2]);
    assert!(middle > room.x + 100.0 && first < middle - 8.0, "{round:?}");
    // Square, where it is said so, or where it has a ground.
    for more in [json!({"around": "square"}), json!({"ground": "#eeeeee"})] {
        let (_, square) = with(more);
        assert!(square.iter().all(|x| (x - room.x - 105.0).abs() < 0.5), "{square:?}");
    }
    // On its point it takes more of the width at its middle.
    let (_, turned) = with(json!({"around": "shape", "shape": "square", "turn": 45, "ground": "#eeeeee"}));
    assert!(turned.iter().any(|x| *x > room.x + 110.0), "{turned:?}");
}

#[test]
fn one_whose_file_is_not_there_leaves_its_place_and_is_told_of_once() {
    let (folder, all) = gallery();
    let d = letterhead(&all);
    let empty = tempfile::tempdir().unwrap();
    let mut book = book(&letter(), &d, empty.path());
    let trouble = told(&book, &[]).trouble;
    let gone = |page: usize| Trouble::Picture { page, name: "The owl".into(), place: None };
    assert_eq!(trouble.iter().filter(|of| matches!(of, Trouble::Picture { .. })).count(), 2);
    assert!(trouble.contains(&gone(1)) && !trouble.contains(&gone(2)));
    let (_, room) = held(&book.pages[0], "mark");
    assert_eq!((room.width, (room.height * 100.0).round()), (44.0, 2904.0));
    assert!(drawing::svg(&book.flow, &book.pages[0], &book.running[0]).contains("#d9d9d9"));
    // When the file has come, all pages are made with it, though nothing in the text is another.
    let before = stamp_of(&book, 1);
    let read = || read_whole(&letter(), &d, &Nearer::default(), STYLE, Some(folder.path().into()));
    let made = book.follow(read());
    assert_eq!(made, (0..book.pages.len()).collect::<Vec<_>>());
    assert_eq!(told(&book, &[]), told(&self::book(&letter(), &d, folder.path()), &[]));
    assert!(told(&book, &[]).trouble.is_empty() && stamp_of(&book, 1) != before);
    assert!(book.follow(read()).is_empty());
}

#[test]
fn a_page_has_another_stamp_where_anything_is_said_of_its_picture() {
    let (folder, all) = gallery();
    let doc = of(vec![prose(40, 1)]);
    let seen = |which: usize, more: Value| {
        let mut said = json!({"inner": 0, "width": 100, "top": 200, "height": 60});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": {"boxes": {"mark": carries(&all[which], said)}}}}));
        let book = book(&doc, &d, folder.path());
        (stamp_of(&book, 0), drawing::svg(&book.flow, &book.pages[0], &book.running[0]))
    };
    let mut all = vec![seen(0, json!({})), seen(1, json!({}))];
    assert_eq!(all[1], seen(1, json!({})));
    let more = [
        json!({"height": 90}),
        json!({"fit": "whole"}),
        json!({"showY": 0}),
        json!({"enlarged": 2}),
        json!({"enlarged": 2, "showX": 0}),
        json!({"tone": "grey"}),
        json!({"tone": "ink"}),
        json!({"tone": "ink", "ink": "#aa0000"}),
        json!({"shape": "round"}),
        json!({"corners": 8}),
        json!({"turn": 10}),
        json!({"insetTop": 8}),
        json!({"ground": "#eeeeee", "inset": 2}),
    ];
    all.extend(more.into_iter().map(|more| seen(1, more)));
    for (n, (stamp, drawn)) in all.iter().enumerate() {
        for (stamp_2, drawn_2) in &all[..n] {
            assert!(stamp != stamp_2 && drawn != drawn_2, "{n}");
        }
    }
}

#[test]
fn all_of_it_is_told_and_said_of_one_page_alone() {
    let (folder, all) = gallery();
    let d = letterhead(&all);
    let at = json!({"steps": [{"block": 0}]});
    let other = carries(&all[2], json!({"width": 80, "tone": "grey"}));
    let alone = json!([{"id": "1", "element": "e1", "on": "box", "box": "mark", "from": at, "said": other}]);
    let book = book_with(&letter(), &d, alone, folder.path());
    let (first, second) = (held(&book.pages[0], "mark"), held(&book.pages[1], "mark"));
    assert_eq!((first.1.width, &first.0.of.file), (80.0, &all[2].0));
    assert_eq!((second.1.width, &second.0.of.file), (44.0, &all[3].0));
    let asked = |name: &str| everything(&book, &AskedOf::Box { page: 2, name: name.into() }).unwrap();
    let (mark, behind) = (asked("mark"), asked("behind"));
    assert_eq!((&mark.look["tone"], &mark.look["showY"]), (&json!("own"), &json!(0.5)));
    assert_eq!((&mark.look["ink"], mark.named["ink"].as_str()), (&json!("#000000"), "@text"));
    assert_eq!(mark.look["carries"]["image"]["file"], json!(all[3].0));
    // A drawing has no dots; six hundred, of which the box is wider than all.
    assert_eq!((mark.dots, behind.dots), (None, Some(99.0)));
    assert_eq!((&behind.look["ink"], behind.named.get("ink")), (&json!("#39506b28"), None));
    assert_eq!(behind.paths["showY"], "pages/text/boxes/behind/showY");
}

#[test]
fn a_margin_has_room_for_what_stands_by_its_line_over_what_lies_behind() {
    let (folder, all) = gallery();
    let notes = json!({"carries": "notes", "by": "line", "outer": -90, "width": 80});
    let with = |boxes: Value| {
        let d = design(json!({"pages": {"text": {"outer": 110, "boxes": boxes}}}));
        let doc = of(vec![crate::set::feet_tests::noted(120, 1, &[(20, 12)]), prose(60, 2)]);
        let book = book(&doc, &d, folder.path());
        book.pages[0].boxes.iter().filter(|of| &*of.name == "notes").map(|of| of.room).collect::<Vec<_>>()
    };
    let whole = json!({"from": "page", "inner": 0, "outer": 0, "top": 0, "foot": 0, "order": -1});
    assert_eq!(with(json!({"notes": notes, "behind": carries(&all[1], whole)})), with(json!({"notes": notes})));
}

/// The sides it stands at change with the page, as those of any box do.
#[test]
fn it_changes_sides_with_the_page_and_stands_beside_the_pages_of_a_part() {
    let (folder, all) = gallery();
    let mark = carries(&all[3], json!({"from": "page", "outer": 20, "width": 30, "foot": 20}));
    let d = design(json!({
        "pages": {"text": {"boxes": {"mark": mark}}, "opening": {"boxes": {"mark": {"width": 60}}}},
        "uses": {"level-1": {"page": "opening", "begins": "page"}},
    }));
    let doc = Document {
        sections: (0..3).map(|n| section(&format!("e{n}"), 1, "Name", vec![prose(600, n)])).collect(),
        ..Document::default()
    };
    let book = book(&doc, &d, folder.path());
    for page in &book.pages {
        let room = there(page, "mark").room;
        let wide = if page.opens { 60.0 } else { 30.0 };
        let x = if book.at_left(page) { 20.0 } else { page.width - 20.0 - wide };
        assert_eq!((room.x, room.width, room.height), (x, wide, wide));
        assert!((room.foot() - page.height + 20.0).abs() < 0.001);
    }
}

#[test]
fn another_file_has_what_is_seen_of_it_as_it_stands() {
    let (folder, all) = gallery();
    let flat = |which: usize, more: Value, turn: f64| {
        let d = design(json!({"pages": {"text": {"boxes": {"mark": carries(&all[which], more)}}}}));
        let of = d.page("text", false).boxes.remove("mark").unwrap();
        let held = Held::of(&of, Some(folder.path())).unwrap();
        let room = Rect { x: 10.0, y: 20.0, width: 60.0, height: held.high(60.0) };
        held.flat(&room, turn).unwrap()
    };
    let read = |of: &super::held::Flat| image::load_from_memory(&of.bytes).unwrap().to_rgba8();
    // All of a picture in its own colours is the file that it is.
    let whole = flat(0, json!({}), 0.0);
    assert_eq!((whole.extension, read(&whole).dimensions()), ("png", (1200, 800)));
    let shows = |of: &image::RgbaImage, x: f64, y: f64| {
        let at = |part: f64, long: u32| ((part * f64::from(long)) as u32).min(long - 1);
        of.get_pixel(at(x, of.width()), at(y, of.height())).0[3] > 200
    };
    // Cut round it is seen to every side and in no corner; and so is a drawing, at three hundred dots to an inch.
    for (which, said) in [(1, json!({"shape": "round", "tone": "grey"})), (3, json!({}))] {
        let round = flat(which, said, 0.0);
        let of = read(&round);
        assert_eq!(of.width(), 250);
        assert!([(0.5, 0.03), (0.5, 0.97), (0.03, 0.5), (0.97, 0.5)].into_iter().all(|(x, y)| shows(&of, x, y)));
        assert!([(0.0, 0.0), (1.0, 0.0), (0.0, 1.0), (1.0, 1.0)].into_iter().all(|(x, y)| !shows(&of, x, y)));
    }
    // Turned it takes more of the page, about the same middle.
    let turned = flat(0, json!({}), 45.0);
    let Rect { x, width, .. } = turned.room;
    assert!((width - 70.71).abs() < 0.1 && (x + width / 2.0 - 40.0).abs() < 0.01, "{x} {width}");
    assert!(!shows(&read(&turned), 0.0, 0.0) && shows(&read(&turned), 0.5, 0.5));
}

/// A publisher's mark on the title page of a novel, and one small at the foot of every page that a chapter begins on.
#[test]
fn a_type_with_pages_of_its_own_has_a_mark_on_those_that_say_it() {
    let (folder, all) = gallery();
    let mark = carries(&all[3], json!({"foot": 0, "inner": 104.7, "width": 50, "tone": "ink", "ink": "@text"}));
    let small = carries(&all[3], json!({"foot": -34, "inner": 122.7, "width": 14, "tone": "grey"}));
    let changes = json!({
        "pages/title": {"based": "quiet", "boxes": {"mark": mark}},
        "uses/title-page/page": "title",
        "pages/opening/boxes/small": small,
        "pages/opening/boxes/number": null,
    });
    let design = serde_json::to_value(crate::types_tests::of_type("novel")).unwrap();
    let (design, left_out) = Design::with(design, &[changes.as_object().unwrap().clone()]).unwrap();
    assert!(left_out.is_empty(), "{left_out:?}");
    let title = crate::whole_tests::part("title-page", "", vec![]);
    let doc = Document {
        title: vec![text("The Owl in the Dark")],
        parts: vec![title],
        order: Some(vec![glaukopis_document::Placed::Part(0), glaukopis_document::Placed::Sections(0, 2)]),
        sections: (0..2).map(|n| section(&format!("e{n}"), 1, "In the Wood", vec![prose(700, n)])).collect(),
        ..Document::default()
    };
    let book = book(&doc, &design, folder.path());
    let has = |page: &Page, name: &str| page.boxes.iter().any(|of| &*of.name == name && of.carries == "image");
    assert!(has(&book.pages[0], "mark") && book.pages[1..].iter().all(|page| !has(page, "mark")));
    for page in &book.pages[1..] {
        assert_eq!(has(page, "small"), page.design.as_deref() == Some("opening"), "{}", page.number);
    }
    look_at(&book.flow, &book.pages, &design, "held-novel");
}
