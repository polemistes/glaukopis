//! What the tests of the old way of printing held, held of these pages:
//! every document type makes its pages, what the program makes stands where
//! its element does and nowhere else, and what the writer puts in by hand
//! is where it was put.

use std::path::Path;

use serde_json::json;

use super::flow_tests::{prose, set, with};
use super::page_tests::{in_box, made, made_of, nothing_is_lost, pieces};
use super::reading::What;
use super::reading_tests::{of, pandoc, read_plain, read_whole, tree};
use super::types_tests::of_type;
use crate::document::fixtures::{para, text};
use crate::document::{Block, BreakKind, Contributor, Document, Inline};
use crate::templates::Templates;

/// A short document with a title, in which the elements of a tree have some words each.
fn titled(written: &str) -> Document {
    let mut doc = tree(written, |n| vec![para(vec![text(&format!("Words of element {n}."))])]);
    doc.title = vec![text("The Owl")];
    doc.contributors = vec![Contributor { name: "Minerva Strix".into(), ..Default::default() }];
    doc
}

/// Everything on the pages, a string for each.
fn said(doc: &Document, design: &super::design::Design) -> Vec<String> {
    let (flow, pages) = set(doc, design);
    pages.iter().map(|page| in_box(&flow, page, "text")).collect()
}

#[test]
fn every_document_type_makes_its_pages_and_a_pdf_of_them() {
    if !pandoc() {
        return;
    }
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let mut doc = titled(
        "- : title-page\nAbstract : abstract\n- : contents\nThe night\n  What is known\nThe dark : appendix\nSources : bibliography",
    );
    doc.sections[0].blocks.push(prose(600, 3));
    let all = Templates::new(&resources).list();
    assert!(all.len() > 50);
    for of in all {
        let design = of_type(&of.id);
        let (flow, pages) =
            made_of(read_whole(&doc, &design, &Default::default(), "chicago-author-date", None), &design);
        nothing_is_lost(&flow, &pages);
        assert!(!pages.is_empty(), "{}", of.id);
        assert!(flow.read.said.is_empty() && flow.read.missing.is_empty(), "{}: {:?}", of.id, flow.read.said);
        assert!(!pages.iter().flat_map(|page| &page.boxes).any(|of| of.over), "{}", of.id);
    }
}

#[test]
fn the_title_is_printed_where_its_element_stands_and_nowhere_where_there_is_none() {
    let plain = super::design::Design::plain();
    let without = said(&titled("The night\nThe day"), &plain).join(" ");
    assert!(!without.contains("The Owl") && !without.contains("Strix"), "{without}");
    let after = said(&titled("The night\nThe day\n- : title-page"), &plain).join(" ");
    let at = |what: &str| after.find(what).unwrap_or_else(|| panic!("{what} in {after}"));
    assert!(at("The day") < at("The Owl") && at("The Owl") < at("Minerva Strix"), "{after}");
}

#[test]
fn a_break_of_the_column_begins_the_next_column_of_the_same_page() {
    let page = json!({"width": 340, "height": 340, "boxes": {"text": {"columns": 2}}});
    let design = with(json!({"pages": {"text": page}}));
    let one = |word: &str| para(vec![text(word)]);
    let doc = of(vec![one("Before"), Block::Break { what: BreakKind::Column }, one("After")]);
    let (flow, pages) = made(&doc, &design);
    assert_eq!(pages.len(), 1);
    let columns: Vec<usize> =
        pieces(&pages[0]).filter(|(of, _)| &*of.name == "text").map(|(_, p)| p.filled.things.len()).collect();
    assert_eq!(columns.len(), 2, "{columns:?}");
    assert!(in_box(&flow, &pages[0], "text").contains("After"));
}

#[test]
fn a_reference_mark_is_small_and_raised_in_its_line() {
    let doc = of(vec![para(vec![text("Sing, "), Inline::RefMark { label: "1a".into() }, text("goddess")])]);
    let read = read_plain(&doc);
    let ready = read.items.iter().find_map(|item| match &item.what {
        What::Text(of) if of.ready.text.contains("goddess") => Some(&of.ready),
        _ => None,
    });
    let ready = ready.unwrap();
    let mark = ready.text.find("1a").expect("the mark is printed");
    let look = &ready.pieces.iter().find(|piece| piece.range.contains(&mark)).unwrap().look;
    assert!(look.raise > 0.0 && look.size < ready.look.size, "{look:?}");
}
