//! What boxes show that is in none of the texts of the document, and what is a text of its own there.

use serde_json::{Value, json};

use super::laid_tests::{doc, element, stands_in, told};
use super::page_tests::{STYLE, design, in_box, made};
use crate::read::asked::questions;
use crate::read::design::Design;
use crate::read::reading_tests::read_in;
use crate::set::book::Book;
use crate::set::feet_tests::note;
use crate::tell::map_tests::maps_are_right;
use crate::tell::told::{Trouble, told as pages_told};
use glaukopis_document::fixtures::{cite, count, para, text};
use glaukopis_document::{Document, Section};

/// An element that is not printed, with so many words that tell it from every other, as the window hands it over: the
/// first of its own at the top, and what stands under it as deep as it does there.
fn beside(id: &str, under: u8, words: usize) -> Section {
    Section { level: under, depth: under + 1, ..told(id, 1, words) }
}

/// A document with some texts, and what stands beside them.
fn with(sections: Vec<Section>, boxed: Vec<Section>) -> Document {
    Document { boxed, ..doc(sections) }
}

/// Pages whose first has some boxes, and then those of the text.
fn first(boxes: Value) -> Design {
    design(json!({
        "pages": {"first": {"boxes": boxes}}, "uses": {"all": {"page": "first", "then": ["text"]}}
    }))
}

fn book(doc: &Document, design: &Design) -> Book {
    let book = Book::new(read_in(doc, design, STYLE), design.clone());
    maps_are_right(doc, &book);
    book
}

#[test]
fn a_box_shows_what_is_not_printed_with_all_that_stands_under_it() {
    let small = element("b", json!({"outer": -90, "width": 80, "top": 0}));
    let all = with(vec![told("a", 1, 200)], vec![beside("b", 0, 9), beside("c", 1, 6), beside("d", 0, 7)]);
    let (flow, pages) = made(&all, &first(json!({"small": small})));
    // Its name is no heading, and those of what is under it are; what no box shows is on no page.
    let said = in_box(&flow, &pages[0], "small");
    assert!(said.starts_with("b0 b1") && said.contains("Of c c0"), "{said}");
    assert_eq!((stands_in(&flow, &pages, "Of b"), stands_in(&flow, &pages, "d0")), (vec![], vec![]));
    assert_eq!(stands_in(&flow, &pages, "c1"), ["1.small"]);
    assert_eq!(stands_in(&flow, &pages, "a0"), ["1.text"]);
    // Where no box shows it, the document is as without it.
    let plain = first(json!({}));
    let without = made(&doc(vec![told("a", 1, 200)]), &plain).1;
    assert_eq!(made(&all, &plain).1.iter().map(|page| &page.boxes).collect::<Vec<_>>(), {
        without.iter().map(|page| &page.boxes).collect::<Vec<_>>()
    });
}

#[test]
fn what_is_not_printed_is_in_no_contents_and_is_counted_with_nothing() {
    let mut shown = beside("b", 0, 4);
    let noted = |words: &str| para(vec![text(words), note(5, 3), text(" Table "), count("", "1")]);
    shown.blocks.push(noted("It says"));
    let mut chapter = told("a", 1, 10);
    chapter.blocks.push(noted("It said"));
    let contents = Section { as_: Some("contents".into()), made: Some(Default::default()), ..told("all", 1, 0) };
    let last = told("z", 1, 10);
    let all = with(vec![contents, chapter, last], vec![shown, beside("c", 1, 6)]);
    let mut d = first(json!({"small": element("b", json!({"outer": -90, "width": 80, "top": 0}))}));
    d.levels = vec!["chapter".into()];
    d.parts = serde_json::from_value(json!({"chapter": {"numbered": "always"}})).unwrap();
    d.styles.insert("heading-chapter".into(), json!({"sign": "1"}).as_object().cloned().unwrap());
    let book = book(&all, &d);
    let (flow, pages) = (&book.flow, &book.pages);
    let said = in_box(flow, &pages[0], "text");
    let listed = said.split("a0").next().unwrap();
    assert!(!listed.contains("Of b") && !listed.contains("Of c"), "{listed}");
    // The chapters go on as if it were not there, and so do the notes and the counts.
    assert!(said.contains("2\u{a0}Of z z0"), "{said}");
    assert!(said.contains("It said1 Table 1"), "{said}");
    assert!(in_box(flow, &pages[0], "small").contains("It says1 Table 1"));
    // Nor is it among the bookmarks.
    let listed: Vec<Option<&str>> = flow.read.elements.iter().map(|e| e.listed.as_deref()).collect();
    assert_eq!(listed[listed.len() - 2..], [None, None]);
}

#[test]
fn what_is_cited_in_a_box_is_asked_of_the_bibliography_of_the_document() {
    let mut shown = beside("b", 0, 4);
    shown.blocks.push(para(vec![text("As was said "), cite("r1", None)]));
    let works = Section { as_: Some("bibliography".into()), made: Some(Default::default()), ..told("all", 1, 0) };
    let all = with(vec![told("a", 1, 10), works], vec![shown]);
    let asked = questions(&all, &first(json!({})));
    let ranges: Vec<_> = asked.ranges.iter().map(|range| (range.lists.clone(), range.lines.len())).collect();
    assert_eq!(ranges, [(vec![1], 1)]);
}

#[test]
fn a_page_for_what_is_not_printed_comes_though_there_is_no_text_and_nothing_of_it_stands_after() {
    // A poster has nothing but what is in its boxes.
    let boxes = json!({"text": null, "one": element("b", json!({"top": 0, "height": 60}))});
    let d = design(json!({
        "pages": {"first": {"boxes": boxes}, "second": {"boxes": {
            "text": null, "two": element("c", json!({"top": 0, "height": 100}))
        }}},
        "uses": {"all": {"page": "first", "then": ["second"]}}
    }));
    let all = with(vec![], vec![beside("b", 0, 200), beside("c", 0, 10)]);
    let book = book(&all, &d);
    let (flow, pages) = (&book.flow, &book.pages);
    assert_eq!(pages.len(), 2);
    assert_eq!(
        (stands_in(flow, pages, "b1 "), stands_in(flow, pages, "c1 ")),
        (vec!["1.one".into()], vec!["2.two".into()])
    );
    // What has no room is told, and stands nowhere else.
    let over = |of: &Trouble| matches!(of, Trouble::Over { page: 1, name, contains, .. } if name == "one" && contains.as_deref() == Some("b"));
    assert_eq!(pages_told(&book, &[]).trouble.iter().filter(|of| over(of)).count(), 1);
}
