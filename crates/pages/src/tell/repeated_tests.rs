//! Images that boxes show by themselves on every page, as a mark at the head of a letter: how they stand, that they are
//! written once, and what another program is given of them.

use std::path::Path;

use serde_json::{Value, json};
use typst::visualize::ImageKind;

use super::repeated::{Flat, Repeated};
use crate::page_tests::{STYLE, design, figure, gallery};
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::picture::{Framed, Shown};
use crate::read::reading_tests::{of, read_whole, section, shows, with_boxed};
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::flow::Stands;
use crate::set::flow_tests::{look_at, prose};
use crate::set::paging::{Holds, Page, PageBox};
use crate::tell::drawing;
use crate::tell::map;
use crate::tell::pdf::About;
use crate::tell::told::{Trouble, stamp_of, told};
use glaukopis_document::fixtures::{boxed, para, text};
use glaukopis_document::{Document, Section};

type Pictures = [(String, &'static str); 4];

/// A document with every one of some images in an element that only boxes show, `image-<n>`.
fn with_images(doc: &Document, all: &Pictures) -> Document {
    let mut doc = doc.clone();
    let one = |(n, of): (usize, &(String, &'static str))| {
        let blocks = vec![figure(of, "")];
        Section { blocks, ..boxed(&format!("image-{n}"), "") }
    };
    doc.boxed.extend(all.iter().enumerate().map(one));
    doc
}

/// The pages of a document with those images.
fn book(doc: &Document, design: &Design, all: &Pictures, folder: &Path) -> Book {
    let doc = with_images(doc, all);
    Book::new(read_whole(&doc, design, &Nearer::default(), STYLE, Some(folder.into())), design.clone())
}

/// A box that shows one of them on every page.
fn image(which: usize, more: Value) -> Value {
    shows(&format!("image-{which}"), more)
}

fn there<'a>(page: &'a Page, name: &str) -> &'a PageBox {
    page.boxes.iter().find(|of| &*of.name == name).unwrap()
}

/// The image in a box of the page of a number, counted from nought: where it stands, how it is cut, and what is there.
fn seen(book: &Book, n: usize, name: &str) -> (Rect, Framed, Option<Shown>) {
    let of = there(&book.pages[n], name);
    let Holds::Same(same) = &of.holds else { panic!("{:?}", of.holds) };
    let set = same.set(&book.flow, of, &book.running[n]).unwrap();
    let mut pieces =
        set.of.holds.pieces().iter().flat_map(|piece| piece.filled.things.iter().map(move |put| (piece, put)));
    let shown = pieces.find_map(|(piece, put)| match &put.what {
        Stands::Picture { width, height, framed } => {
            let (x, y) = piece.at(put);
            Some((Rect { x, y, width: *width, height: *height }, framed.clone(), set.flow.picture_of(put.of).cloned()))
        }
        _ => None,
    });
    shown.unwrap()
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
fn letterhead() -> Design {
    let design = design(json!({
        "colours": {"house": "#39506b"},
        "pages": {"text": {
            "width": 420, "height": 595, "top": 110, "foot": 60, "inner": 60, "outer": 60, "past": 9,
            "boxes": {
                "mark": image(3, json!({"from": "page", "inner": 60, "width": 44, "top": 30})),
                "house": shows("house", json!({
                    "from": "page", "outer": 60, "width": 200, "top": 44,
                    "style": {"align": "end", "colour": "@house", "size": 9}
                })),
                "behind": image(1, json!({
                    "from": "page", "inner": -9, "outer": -9, "top": -9, "foot": -9, "order": -1,
                    "style": {"tone": "ink", "ink": "#39506b28", "showY": 0}
                })),
            }
        }},
    }));
    Design { single: true, ..design }
}

fn letter() -> Document {
    let mut all = vec![para(vec![text("Dear reader,")])];
    all.extend((0..9).map(|n| prose(70 + n * 13, n)));
    with_boxed(&of(all), &[("house", "The House of Owls")])
}

#[test]
fn a_picture_of_the_design_is_on_every_page_that_has_its_box() {
    let (folder, all) = gallery();
    let d = letterhead();
    let book = book(&letter(), &d, &all, folder.path());
    assert!(book.pages.len() > 2);
    let mut without = d.clone();
    without.pages.get_mut("text").unwrap().remove("boxes");
    let without = self::book(&letter(), &without, &all, folder.path());
    for (n, (page, plain)) in book.pages.iter().zip(&without.pages).enumerate() {
        // As high as it is at that width, where nobody says how high.
        let (room, _, mark) = seen(&book, n, "mark");
        assert_eq!((room, mark.is_some()), (Rect { x: 60.0, y: 30.0, width: 44.0, height: 44.0 }, true));
        let (room, framed, behind) = seen(&book, n, "behind");
        assert_eq!((room, framed.show), (Rect { x: -9.0, y: -9.0, width: 438.0, height: 613.0 }, (0.5, 0.0)));
        let ImageKind::Raster(own) = behind.as_ref().unwrap().image.kind() else { panic!() };
        assert!(own.dynamic().to_rgba8().pixels().all(|p| p.0[..3] == [0x39, 0x50, 0x6b] && p.0[3] <= 0x28));
        // What lies behind all else is drawn first, and the text takes no heed of it.
        assert_eq!(&*page.boxes[0].name, "behind");
        assert_eq!(lines(page), lines(plain));
    }
    let map = map::map(&book, 1);
    let of = map.boxes.iter().find(|of| of.name == "mark").unwrap();
    assert_eq!((of.carries.as_str(), of.said.as_deref(), of.things.len()), ("element", Some("image-3"), 1));
    assert!(of.same && !map.boxes.iter().find(|of| of.name == "text").unwrap().same);
    assert_eq!((of.x, of.y, of.width, of.height), (60.0, 30.0, 44.0, 44.0));
    assert_eq!(of.path.as_deref(), Some("pages/text/boxes/mark"));
    look_at(&book.flow, &book.pages, &d, "held-letter");
}

#[test]
fn it_is_in_a_pdf_once_however_many_pages_have_it() {
    let (folder, all) = gallery();
    let d = letterhead();
    let book = book(&letter(), &d, &all, folder.path());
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
        let mut said = json!({"inner": 0, "width": 100, "top": 60, "order": 1, "away": 5});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": {"boxes": {"mark": image(3, said)}}}}));
        let book = book(&doc, &d, &all, folder.path());
        let room = there(&book.pages[0], "mark").room;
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
    let d = letterhead();
    let empty = tempfile::tempdir().unwrap();
    let mut book = book(&letter(), &d, &all, empty.path());
    let trouble = told(&book, &[]).trouble;
    let gone = trouble.iter().filter_map(|of| if let Trouble::Picture { page, .. } = of { Some(*page) } else { None });
    assert_eq!(gone.collect::<Vec<_>>(), [1, 1]);
    let (room, _, mark) = seen(&book, 0, "mark");
    assert_eq!((room.width, (room.height * 100.0).round(), mark.is_some()), (44.0, 2904.0, false));
    assert!(drawing::svg(&book.flow, &book.pages[0], &book.running[0]).contains("#d9d9d9"));
    // When the file has come, every page has it, and those before the end are not made again for that.
    let before = stamp_of(&book, 1);
    let doc = with_images(&letter(), &all);
    let made = book.follow(read_whole(&doc, &d, &Nearer::default(), STYLE, Some(folder.path().into())));
    assert!(made.len() < book.pages.len() && !made.contains(&0), "{made:?}");
    assert_eq!(told(&book, &[]), told(&self::book(&letter(), &d, &all, folder.path()), &[]));
    assert!(told(&book, &[]).trouble.is_empty() && stamp_of(&book, 1) != before);
}

#[test]
fn a_page_has_another_stamp_where_anything_is_said_of_its_picture() {
    let (folder, all) = gallery();
    let doc = of(vec![prose(40, 1)]);
    let seen = |which: usize, more: Value| {
        let mut said = json!({"inner": 0, "width": 100, "top": 200, "height": 60});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": {"boxes": {"mark": image(which, said)}}}}));
        let book = book(&doc, &d, &all, folder.path());
        (stamp_of(&book, 0), drawing::svg(&book.flow, &book.pages[0], &book.running[0]))
    };
    let mut all = vec![seen(0, json!({})), seen(1, json!({}))];
    assert_eq!(all[1], seen(1, json!({})));
    let more = [
        json!({"height": 90}),
        json!({"fit": "whole"}),
        json!({"style": {"showY": 0}}),
        json!({"style": {"enlarged": 2}}),
        json!({"style": {"enlarged": 2, "showX": 0}}),
        json!({"style": {"tone": "grey"}}),
        json!({"style": {"tone": "ink"}}),
        json!({"style": {"tone": "ink", "ink": "#aa0000"}}),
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
fn a_margin_has_room_for_what_stands_by_its_line_over_what_lies_behind() {
    let (folder, all) = gallery();
    let notes = json!({"carries": "notes", "by": "line", "outer": -90, "width": 80});
    let with = |boxes: Value| {
        let d = design(json!({"pages": {"text": {"outer": 110, "boxes": boxes}}}));
        let doc = of(vec![crate::set::feet_tests::noted(120, 1, &[(20, 12)]), prose(60, 2)]);
        let book = book(&doc, &d, &all, folder.path());
        book.pages[0].boxes.iter().filter(|of| &*of.name == "notes").map(|of| of.room).collect::<Vec<_>>()
    };
    let whole = json!({"from": "page", "inner": 0, "outer": 0, "top": 0, "foot": 0, "order": -1});
    assert_eq!(with(json!({"notes": notes, "behind": image(1, whole)})), with(json!({"notes": notes})));
}

#[test]
fn another_file_has_what_is_seen_of_it_as_it_stands() {
    let (folder, all) = gallery();
    let doc = with_images(&of(vec![prose(40, 1)]), &all);
    let flat = |which: usize, more: Value| {
        let mut said = json!({"from": "page", "inner": 10, "top": 20, "width": 60});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": {"boxes": {"mark": image(which, said)}}}}));
        let page = d.page("text", false);
        Repeated::read(&doc, &d, &Nearer::default(), folder.path()).flat(&page.boxes["mark"], &page, false).unwrap()
    };
    let read = |of: &Flat| image::load_from_memory(&of.bytes).unwrap().to_rgba8();
    // All of a picture in its own colours is the file that it is.
    let whole = flat(0, json!({}));
    assert_eq!((whole.extension, read(&whole).dimensions()), ("png", (1200, 800)));
    let shows = |of: &image::RgbaImage, x: f64, y: f64| {
        let at = |part: f64, long: u32| ((part * f64::from(long)) as u32).min(long - 1);
        of.get_pixel(at(x, of.width()), at(y, of.height())).0[3] > 200
    };
    // Cut round it is seen to every side and in no corner; and so is a drawing, at three hundred dots to an inch.
    for (which, said) in [(1, json!({"shape": "round", "style": {"tone": "grey"}})), (3, json!({}))] {
        let round = flat(which, said);
        let of = read(&round);
        assert_eq!(of.width(), 250);
        assert!([(0.5, 0.03), (0.5, 0.97), (0.03, 0.5), (0.97, 0.5)].into_iter().all(|(x, y)| shows(&of, x, y)));
        assert!([(0.0, 0.0), (1.0, 0.0), (0.0, 1.0), (1.0, 1.0)].into_iter().all(|(x, y)| !shows(&of, x, y)));
    }
    // Turned it takes more of the page, about the same middle.
    let turned = flat(0, json!({"turn": 45}));
    let Rect { x, width, .. } = turned.room;
    assert!((width - 70.71).abs() < 0.1 && (x + width / 2.0 - 40.0).abs() < 0.01, "{x} {width}");
    assert!(!shows(&read(&turned), 0.0, 0.0) && shows(&read(&turned), 0.5, 0.5));
}

/// A publisher's mark on the title page of a novel, and one small at the foot of every page that a chapter begins on.
#[test]
fn a_type_with_pages_of_its_own_has_a_mark_on_those_that_say_it() {
    let (folder, all) = gallery();
    let mark = image(3, json!({"foot": 0, "inner": 104.7, "width": 50, "style": {"tone": "ink", "ink": "@text"}}));
    let small = image(3, json!({"foot": -34, "inner": 122.7, "width": 14, "style": {"tone": "grey"}}));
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
    let book = book(&doc, &design, &all, folder.path());
    let has = |page: &Page, name: &str| page.boxes.iter().any(|of| &*of.name == name);
    assert!(has(&book.pages[0], "mark") && book.pages[1..].iter().all(|page| !has(page, "mark")));
    for page in &book.pages[1..] {
        assert_eq!(has(page, "small"), page.design.as_deref() == Some("opening"), "{}", page.number);
    }
    look_at(&book.flow, &book.pages, &design, "held-novel");
}
