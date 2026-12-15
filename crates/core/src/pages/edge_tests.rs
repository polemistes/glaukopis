//! What stands at the edge of a page: the words of a box that reaches to the edge or past it begin no further out than
//! the margins of the text, while the box and a picture in it reach as far as they are said to; and what lies across
//! two pages that face each other is in the map of both.

use serde_json::json;

use super::book::Book;
use super::design::Design;
use super::flow::Stands;
use super::flow_tests::{prose, with};
use super::map::{Kind, map};
use super::page_tests::{STYLE, figure, gallery, made_of, pieces};
use super::paging::Page;
use super::reading_tests::{read_with_pictures, section};
use crate::document::Document;

/// The lines of a box on a page: where each begins across, where its letters stand, and how wide its room is.
fn lines_in(page: &Page, name: &str) -> Vec<(f64, f64, f64)> {
    let of = pieces(page).filter(|(b, _)| &*b.name == name);
    let lines = of.flat_map(|(_, piece)| {
        piece.filled.things.iter().filter_map(move |put| match &put.what {
            Stands::Line(line) => {
                let (x, base) = piece.at(put);
                Some((x, base, line.room.width * piece.scale()))
            }
            _ => None,
        })
    });
    lines.collect()
}

/// The margins of the text at the left of a page and at its right.
fn sides(page: &Page, single: bool, (inner, outer): (f64, f64)) -> (f64, f64) {
    let left = !single && page.number.is_multiple_of(2);
    if left { (outer, inner) } else { (inner, outer) }
}

/// A page of 400 by 300, printed 9 past its edges: the first of an element a picture from the spine past the outer
/// edge and the top, with what is said of it under it, and the rest with the running text in a box past every edge.
fn reaching(single: bool) -> Design {
    with(json!({
        "pages": {
            "text": {"width": 400, "height": 300, "top": 40, "foot": 40, "inner": 50, "outer": 60, "past": 9, "boxes": {"number": null}},
            "shown": {"boxes": {"text": null, "picture": {"carries": "picture", "from": "page", "inner": 0, "outer": -9, "top": -9, "foot": 30}}},
            "bled": {"boxes": {"text": {"from": "page", "inner": -9, "outer": -9, "top": -9, "foot": -9, "ground": "#ddeeff"}}}
        },
        "styles": {"text": {"size": 10}, "caption": {"size": 9}},
        "uses": {"level-1": {"page": "shown", "then": ["bled"]}},
        "single": single
    }))
}

#[test]
fn the_words_of_a_box_that_reaches_past_the_edge_begin_at_the_margins_and_its_picture_reaches_the_edge() {
    let (folder, all) = gallery();
    let caption =
        "The city asleep under the owl, as it was seen from the hill at the end of the day, when the lamps were lit.";
    for single in [true, false] {
        let design = reaching(single);
        let one = |c: usize| {
            let blocks = vec![figure(&all[0], caption), prose(120, c), prose(90, c + 1)];
            section(&format!("e{c}"), 1, &format!("Night {c}"), blocks)
        };
        let doc = Document { sections: (0..2).map(one).collect(), ..Default::default() };
        let (_, pages) = made_of(read_with_pictures(&doc, &design, STYLE, Some(folder.path().into())), &design);
        let shown: Vec<&Page> = pages.iter().filter(|page| page.design.as_deref() == Some("shown")).collect();
        assert_eq!(shown.len(), 2);
        for page in shown {
            let (left, right) = sides(page, single, (50.0, 60.0));
            let at_left = !single && page.number.is_multiple_of(2);
            // The picture from the spine to past the outer edge, and past the top.
            let (_, piece) = pieces(page).find(|(b, _)| &*b.name == "picture").unwrap();
            let put = piece.filled.things.iter().find(|put| matches!(put.what, Stands::Picture { .. })).unwrap();
            let Stands::Picture { width, height, .. } = put.what else { unreachable!() };
            let (x, y) = piece.at(put);
            assert!((width - 409.0).abs() < 0.01 && (x - if at_left { -9.0 } else { 0.0 }).abs() < 0.01, "{x} {width}");
            assert!((y + 9.0).abs() < 0.01, "{y}");
            // What is said of it under it, within the margins at both sides, and over the foot of its box.
            let lines = lines_in(page, "picture");
            assert!(lines.len() >= 2, "{lines:?}");
            for (x, base, wide) in lines {
                assert!(x >= left - 0.01 && x + wide <= 400.0 - right + 0.01, "{x} {wide} on {}", page.number);
                assert!(base > y + height && base < 300.0 - 30.0, "{base}");
            }
        }
        // The running text in a box past every edge stands within the margins.
        let bled: Vec<&Page> = pages.iter().filter(|page| page.design.as_deref() == Some("bled")).collect();
        assert!(!bled.is_empty());
        for page in bled {
            let (left, right) = sides(page, single, (50.0, 60.0));
            let of = page.boxes.iter().find(|b| &*b.name == "text").unwrap();
            assert_eq!((of.room.x, of.room.y, of.room.width, of.room.height), (-9.0, -9.0, 418.0, 318.0));
            let lines = lines_in(page, "text");
            assert!(!lines.is_empty());
            for (x, base, wide) in lines {
                assert!(x >= left - 0.01 && x + wide <= 400.0 - right + 0.01, "{x} {wide} on {}", page.number);
                assert!(base > 40.0 && base <= 300.0 - 40.0 + 0.01, "{base} on {}", page.number);
            }
        }
    }
}

#[test]
fn a_box_that_reaches_no_edge_keeps_its_words_where_they_are() {
    let design = with(json!({
        "pages": {"text": {
            "width": 400, "height": 300, "top": 40, "foot": 40, "inner": 50, "outer": 60,
            "boxes": {"number": null, "text": {"from": "page", "inner": 10, "outer": 10, "top": 10, "foot": 10}}
        }},
        "single": true
    }));
    let doc = Document { sections: vec![section("e", 1, "Near", vec![prose(200, 1)])], ..Default::default() };
    let (_, pages) = made_of(read_with_pictures(&doc, &design, STYLE, None), &design);
    let lines = lines_in(&pages[0], "text");
    assert!(lines.iter().all(|(x, _, wide)| (x - 10.0).abs() < 0.01 && (wide - 380.0).abs() < 0.01), "{lines:?}");
}

#[test]
fn what_lies_across_two_pages_that_face_each_other_is_in_the_map_of_both() {
    let design = with(json!({
        "pages": {
            "text": {"width": 300, "height": 300, "top": 30, "foot": 30, "inner": 30, "outer": 30, "past": 9, "boxes": {"number": null}},
            "across": {"boxes": {"text": null, "picture": {"carries": "picture", "from": "page", "inner": -309, "outer": -9, "top": -9, "height": 160}}},
            "words": {"boxes": {"text": {"top": 150}}}
        },
        "uses": {"level-1": {"page": "across", "then": ["words"], "begins": "left"}},
        "single": false
    }));
    let (folder, all) = gallery();
    let one = |c: usize| section(&format!("e{c}"), 1, &format!("Spread {c}"), vec![figure(&all[0], ""), prose(30, c)]);
    let doc = Document { sections: (0..2).map(one).collect(), ..Default::default() };
    let book = Book::new(read_with_pictures(&doc, &design, STYLE, Some(folder.path().into())), design.clone());
    let across: Vec<usize> =
        (0..book.pages.len()).filter(|&n| book.pages[n].design.as_deref() == Some("across")).collect();
    assert_eq!(across.len(), 2);
    for n in across {
        let (left, right) = (&book.pages[n], &book.pages[n + 1]);
        assert!(left.number.is_multiple_of(2) && right.design.as_deref() == Some("words"));
        let own = map(&book, n);
        let picture = own.boxes.iter().find(|b| b.name == "picture").unwrap();
        assert_eq!((picture.x, picture.width), (-9.0, 618.0));
        assert!(own.facing.is_none(), "{:?}", own.facing);
        // On the page that faces it, as its own page has it, and drawn there so much further to the left.
        let facing = map(&book, n + 1).facing.unwrap();
        assert_eq!((facing.page, facing.left), (left.number, 300.0));
        assert_eq!(facing.boxes, std::slice::from_ref(picture));
        assert!(facing.boxes[0].things.iter().any(|thing| thing.kind == Kind::Picture));
        assert!(map(&book, n + 1).boxes.iter().all(|b| b.name != "picture"));
    }
}
