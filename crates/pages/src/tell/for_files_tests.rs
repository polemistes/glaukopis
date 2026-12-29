//! What Word and Writer are told of the pages: the boxes with what they stand nearest to, the pages with no running text,
//! the lines as they fell, and what the pages alone know.

use serde_json::json;

use super::for_files::{BoxSeen, ForFiles, Shows};
use crate::page_tests::{STYLE, design};
use crate::read::design::Design;
use crate::read::reading::Step;
use crate::read::reading_tests::{number_by, of, read_in, section, with_boxed};
use crate::set::book::Book;
use glaukopis_document::Document;
use glaukopis_document::fixtures::{fields, para, text};

fn told(doc: &Document, design: &Design) -> ForFiles {
    Book::new(read_in(doc, design, STYLE), design.clone()).for_files()
}

/// Seven paragraphs, on more pages than one.
fn some() -> Document {
    of((0..7).map(|n| para(vec![text(&"and so it goes on ".repeat(12 + n))])).collect())
}

fn shown<'a>(told: &'a ForFiles, id: &str) -> &'a BoxSeen {
    told.boxes.iter().find(|of| of.shows == Shows::Element(id.into())).unwrap()
}

#[test]
fn a_box_is_told_with_the_paragraph_it_stands_beside_and_what_is_alike_once() {
    let boxes = json!({
        // Beside the text, a hundred points down.
        "aside": {"carries": {"element": "words"}, "from": "page", "inner": 250, "width": 80, "top": 120,
            "ground": "#ffeecc", "border": "#102030", "borderWidth": 2, "inset": 5, "away": 6, "order": 2},
        "head": {"carries": {"element": "head"}, "same": true, "from": "page", "inner": 20, "width": 100, "top": 4, "height": 12},
        "band": {"carries": {"element": "band"}, "same": true, "from": "page", "inner": 330, "width": 10, "top": 60, "height": 100},
    });
    let d = design(json!({"pages": {"text": {"boxes": boxes}}}));
    let doc = with_boxed(&some(), &[("words", "Beside it"), ("head", "The head"), ("band", "A")]);
    let told = told(&doc, &d);
    assert_eq!(told.boxes.len(), 2, "{:?}", told.boxes);

    let aside = shown(&told, "words");
    assert_eq!(aside.design.as_deref(), Some("text"));
    assert_eq!((aside.page, aside.same, aside.behind, aside.away), (1, false, false, Some(6.0)));
    assert_eq!(aside.at[..3], [250.0, 120.0, 80.0]);
    // With the line about it.
    assert_eq!(aside.inset, [7.0; 4]);
    assert_eq!((aside.ground.as_deref(), aside.border.clone()), (Some("#ffeecc"), Some(("#102030".into(), 2.0))));
    let near = aside.near.as_ref().unwrap();
    let steps = &near.spot.place.steps;
    // The one that begins nearest to its top, of those that it stands beside.
    assert!(matches!(steps[..], [Step::Block(n)] if n > 0), "{near:?}");
    assert!((near.top - 120.0).abs() < 60.0 && near.left == 20.0, "{near:?}");

    assert!(shown(&told, "band").same);
    assert!(told.alone.is_empty());
}

#[test]
fn a_page_with_no_running_text_is_told_with_what_comes_after_it() {
    let d = design(json!({
        "pages": {"cover": {"boxes": {
            "text": null, "name": {"carries": "name"},
            "words": {"carries": {"element": "words"}, "from": "page", "inner": 30, "width": 90, "top": 200},
        }}},
        "uses": {"#front": {"page": "cover"}},
    }));
    let mut doc = with_boxed(&some(), &[("words", "On the cover")]);
    doc.sections.insert(0, section("front", 1, "The front", vec![]));
    let told = told(&doc, &d);
    let [alone] = &told.alone[..] else { panic!("{:?}", told.alone) };
    assert_eq!((alone.page, &*alone.design, alone.named.as_deref()), (1, "cover", Some("front")));
    let before = alone.before.as_ref().unwrap();
    assert_eq!(
        (before.place.element.as_deref(), &before.place.steps[..], before.at),
        (Some("e1"), &[Step::Name][..], 0)
    );
    // Its name is of the text of a file, and is no box.
    assert_eq!(told.boxes.len(), 1);
    assert_eq!(shown(&told, "words").near, None);
}

#[test]
fn a_line_is_told_with_its_number_and_a_field_with_what_it_said() {
    let mut d = design(json!({}));
    number_by(&mut d, "lines", json!({"numbers": "page-lines", "every": 5}));
    let mut doc = some();
    let words = "These stand on page {page} of {pages}, and that is all.";
    doc.sections[0].blocks.push(para(fields(words)));
    let ForFiles { lines, said, .. } = told(&doc, &d);
    let numbers: Vec<&str> = lines.iter().map(|line| &*line.printed).take(3).collect();
    assert_eq!(numbers, ["5", "10", "15"]);
    // Each begins and ends within its paragraph, and is as long as a line is.
    assert!(lines.iter().all(|line| line.spot.at < line.to && line.to - line.spot.at < 80), "{lines:?}");
    assert!(lines.windows(2).all(|two| {
        let at = |n: usize| (two[n].spot.place.steps.clone(), two[n].spot.at);
        at(0) < at(1)
    }));

    let [page, pages] = &said[..] else { panic!("{said:?}") };
    assert_eq!((page.spot.at, pages.spot.at), (20, 25));
    assert_eq!(page.words, pages.words, "it stands on the last");
    assert!(page.words.parse::<u32>().unwrap() > 1);
}
