//! What the tests of the old way of printing held, held of these pages:
//! every document type makes its pages, what the program makes stands where
//! its element does and nowhere else, and what the writer puts in by hand
//! is where it was put.

use std::path::Path;

use serde_json::json;

use super::design::Design;
use super::flow::Of;
use super::flow_tests::{lines_of, prose, set, with};
use super::page_tests::{in_box, made, made_of, nothing_is_lost, pieces};
use super::paging::Holds;
use super::reading::What;
use super::reading_tests::{leads_back, of, pandoc, printed, read_in, read_plain, read_whole, tree};
use super::types_tests::of_type;
use crate::document::fixtures::{cite, para, sample, text};
use crate::document::{Block, BreakKind, Contributor, Document, Inline, Section};
use crate::templates::Templates;

/// A short document with a title, in which the elements of a tree have some words each.
fn titled(written: &str) -> Document {
    let mut doc = tree(written, |n| vec![para(vec![text(&format!("Words of element {n}."))])]);
    doc.title = vec![text("The Owl")];
    doc.contributors = vec![Contributor { name: "Minerva Strix".into(), ..Default::default() }];
    doc
}

/// Everything on the pages, a string for each.
fn said(doc: &Document, design: &Design) -> Vec<String> {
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
        // A box whose text is made smaller to have room holds one element and sends nothing on: it says that it is
        // full where the text of this document, which is none of its kind, is too long for it. No other box is full.
        for page in &pages {
            let laid = page.design.as_deref().map(|name| design.page(name, page.number % 2 == 0));
            let fitted = |name: &str| laid.as_ref().and_then(|d| d.boxes.get(name)).is_some_and(|b| b.shrink < 1.0);
            let full: Vec<&str> = page.boxes.iter().filter(|b| b.over && !fitted(&b.name)).map(|b| &*b.name).collect();
            assert!(full.is_empty(), "{}: {full:?} on page {}", of.id, page.number);
        }
    }
}

#[test]
fn the_title_is_printed_where_its_element_stands_and_nowhere_where_there_is_none() {
    let plain = Design::plain();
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

#[test]
fn a_plain_document_has_nothing_on_its_pages_that_the_writer_did_not_put_there() {
    let plain = of_type("plain");
    let doc = titled("The night\nThe day");
    let (flow, pages) = set(&doc, &plain);
    assert_eq!(pages.len(), 1, "a name begins no page");
    assert!(pages[0].boxes.iter().all(|of| !matches!(of.holds, Holds::Words(_))), "and there is no number on it");
    assert_eq!(in_box(&flow, &pages[0], "text"), "The night Words of element 0. The day Words of element 1.");
    // What is a page by itself wherever it stands is so here too.
    let of = titled("Thanks : dedication\nAbstract : abstract\nThe day");
    let said = said(&of, &plain);
    assert_eq!(said.len(), 2, "{said:?}");
    assert!(said[0].ends_with("Words of element 0.") && said[1].contains("The day"), "{said:?}");
    // Any other type has what its pages are made with.
    let (_, letter) = set(&doc, &of_type("report"));
    assert!(letter.iter().any(|page| page.boxes.iter().any(|of| matches!(of.holds, Holds::Words(_)))));
}

#[test]
fn a_title_block_has_room_under_it_whatever_its_last_line_is() {
    let doc = titled("- : title-page\nThe night");
    let mut doc = Document { sections: vec![], ..doc };
    doc.parts[0].sections[0].blocks.clear();
    doc.sections =
        vec![Section { blocks: vec![para(vec![text("At once.")])], element: Some("top".into()), ..Default::default() }];
    let (flow, pages) = set(&doc, &of_type("plain"));
    let lines = lines_of(&pages[0]);
    let of = |said: &str| {
        *lines
            .iter()
            .find(|(item, ..)| flow.text(Of::Item(*item)).unwrap().ready.text == said)
            .map(|(_, y, _)| y)
            .unwrap()
    };
    assert!(of("At once.") - of("Minerva Strix") > 35.0, "{lines:?}");
}

#[test]
fn a_citation_stands_where_its_style_has_it_beside_punctuation() {
    if !pandoc() {
        return;
    }
    let cited = |said: [&str; 2]| para(vec![text(said[0]), cite("r1", Some("73")), text(said[1])]);
    let two = para(vec![text("Two "), cite("r1", Some("1")), text(" "), cite("r1", Some("2")), text(". More.")]);
    let mut doc = of(vec![
        cited(["He “said so.” ", " Next"]),
        cited(["It is said so.", " Next."]),
        cited(["(as said ", "). More."]),
        two,
    ]);
    doc.references = sample().references;
    let lines = |style: &str| -> Vec<String> {
        let read = read_in(&doc, &Design::plain(), style);
        assert!(leads_back(&doc, &Design::plain(), &read) > 0);
        printed(&read).into_iter().skip(1).take(4).collect()
    };
    let expected = [
        "He “said so” (Nagy 1979, 73). Next",
        "It is said so (Nagy 1979, 73). Next.",
        "(as said (Nagy 1979, 73)). More.",
        "Two (Nagy 1979, 1) (Nagy 1979, 2). More.",
    ];
    assert_eq!(lines("chicago-author-date"), expected);
    let expected = ["He “said so.”1 Next", "It is said so.2 Next.", "(as said3). More.", "Two.45 More."];
    assert_eq!(lines("chicago-notes-bibliography"), expected);
}
