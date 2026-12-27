//! What stands at the edge of a page: the words of a box stand where the box puts them, and what lies across two pages
//! that face each other is in the map of both.

use serde_json::json;

use super::page_tests::{STYLE, gallery, made_of, pieces};
use super::types_tests::{image_of, images_of};
use crate::read::design::Design;
use crate::read::reading_tests::{read_with_pictures, section};
use crate::set::book::Book;
use crate::set::flow::Stands;
use crate::set::flow_tests::{prose, with};
use crate::set::paging::Page;
use crate::tell::map::map;
use crate::tell::told::Trouble;
use glaukopis_document::{Block, Document};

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

/// An image placed from the spine for the first page of an article, which was at the right when it was placed: it reaches
/// over the fold, onto the end of the article before it once that has a page more.
#[test]
fn an_image_that_reaches_over_the_fold_onto_the_text_of_another_part_is_told_of() {
    let (folder, all) = gallery();
    let design = |uses: serde_json::Value| {
        with(json!({
            "pages": {
                "text": {"width": 300, "height": 300, "top": 30, "foot": 30, "inner": 30, "outer": 30, "boxes": {"number": null}},
                "opening": {"boxes": {"picture": {"carries": {"figure": "f"}, "from": "page", "inner": -200, "width": 300, "top": 150, "height": 100}}}
            },
            "uses": uses,
            "single": false
        }))
    };
    let told = |design: &Design, first: usize| {
        let mut figure = crate::page_tests::figure(&all[0], "");
        if let Block::Figure { id, .. } = &mut figure {
            *id = "f".into();
        }
        let before = section("e1", 1, "Before it", vec![prose(first, 1)]);
        let sections = vec![before, section("e2", 1, "The opening", vec![figure, prose(200, 2)])];
        let doc = Document { sections, ..Default::default() };
        let read = read_with_pictures(&doc, design, STYLE, Some(folder.path().into()));
        let book = Book::new(read, design.clone());
        let told = crate::tell::told::told(&book, &[]).trouble;
        let covered = told.into_iter().filter_map(|one| match one {
            Trouble::Covered { page, by, place } => Some((page, by, place.element.unwrap_or_default().to_string())),
            _ => None,
        });
        covered.collect::<Vec<_>>()
    };
    let first =
        design(json!({"level-1": {"begins": "page"}, "#e2": {"page": "opening", "then": ["text"], "begins": "page"}}));
    // Where the text before it has one page it stands at the left, and reaches only the text of its own article.
    assert_eq!(told(&first, 60), []);
    // Where that has two it reaches the second of them, but for as long as nothing stands so far down there.
    assert_eq!(told(&first, 130), []);
    assert_eq!(told(&first, 200), [(2, 3, "e1".to_owned())]);
}

#[test]
fn what_stands_at_the_outer_side_is_at_the_right_on_a_right_page_and_at_the_left_on_a_left_one() {
    use glaukopis_document::fixtures::{field, kind, para, text};
    let outer = json!({"align": "outer"});
    let head = json!({"carries": {"element": "head"}, "same": true, "top": -20, "continuedOn": true, "style": outer});
    let of = |single: bool| {
        with(json!({
            "pages": {"text": {
                "width": 300, "height": 300, "top": 30, "foot": 30, "inner": 30, "outer": 30, "boxes": {"number": null, "head": head}
            }},
            "styles": {"quote": {"align": "outer", "indentStart": 0, "indentEnd": 0}},
            "single": single
        }))
    };
    let blocks = (0..12).flat_map(|n| [prose(40, n), kind("quote", vec![text("A few words")])]).collect();
    let header = section("head", 1, "", vec![para(vec![text("Page "), field(glaukopis_document::Says::Page)])]);
    let doc = Document {
        sections: vec![section("e", 1, "Near", blocks)],
        boxed: vec![glaukopis_document::Section { heading: None, ..header }],
        ..Default::default()
    };
    for single in [false, true] {
        let design = of(single);
        let book = Book::new(read_with_pictures(&doc, &design, STYLE, None), design);
        assert!(book.pages.len() > 2);
        let mut seen = 0;
        for n in 0..book.pages.len() {
            let left = !single && n % 2 == 1;
            for thing in map(&book, n).boxes.iter().flat_map(|of| &of.things) {
                let is_in_header = thing.place.element.as_deref() == Some("head");
                for line in thing.lines.iter().flatten().filter(|_| is_in_header || thing.style == "quote") {
                    let (first, last) = (line.words.first().unwrap(), line.words.last().unwrap());
                    let (from, to) = (first.0, last.0 + last.1);
                    assert!(
                        if left { from < 31.0 && to < 150.0 } else { from > 150.0 && to > 269.0 },
                        "{n}: {from} {to}"
                    );
                    seen += 1;
                }
            }
        }
        assert!(seen > 2 * book.pages.len());
    }
}

#[test]
fn what_lies_across_two_pages_that_face_each_other_is_in_the_map_of_both() {
    let (folder, all) = gallery();
    let picture = image_of(&all[0]);
    let design = with(json!({
        "pages": {
            "text": {"width": 300, "height": 300, "top": 30, "foot": 30, "inner": 30, "outer": 30, "past": 9, "boxes": {"number": null}},
            "across": {"boxes": {"text": null, "picture": {"carries": picture, "same": true, "from": "page", "inner": -309, "outer": -9, "top": -9, "height": 160}}},
            "words": {"boxes": {"text": {"top": 150}}}
        },
        "uses": {"level-1": {"page": "across", "then": ["words"], "begins": "left"}},
        "single": false
    }));
    let one = |c: usize| section(&format!("e{c}"), 1, &format!("Spread {c}"), vec![prose(30, c)]);
    let doc = Document { sections: (0..2).map(one).collect(), boxed: images_of(&design), ..Default::default() };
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
        assert!(map(&book, n + 1).boxes.iter().all(|b| b.name != "picture"));
    }
}
