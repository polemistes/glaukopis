//! What boxes show that is in none of the texts of the document, and what is a text of its own there.

use std::collections::BTreeMap;

use serde_json::{Value, json};

use super::laid_tests::{doc, element, stands_in, told};
use super::page_tests::{STYLE, design, figure_with, in_box, made, pieces};
use crate::read::adjusting::{KindsWithin, Nearer};
use crate::read::asked::questions;
use crate::read::design::Design;
use crate::read::reading::{Step, What};
use crate::read::reading_tests::{printed as lines_of, read_in, read_whole};
use crate::set::book::Book;
use crate::set::feet_tests::note;
use crate::set::flow::{Of, Stands};
use crate::set::source::{Kind, Spot};
use crate::tell::everything::{AskedOf, everything, known};
use crate::tell::map::{Asked, LookTold, look};
use crate::tell::map_tests::maps_are_right;
use crate::tell::on_pages::Rule;
use crate::tell::told::{Trouble, stamp_of, told as pages_told};
use glaukopis_document::fixtures::{cite, count, field, field_of, para, text};
use glaukopis_document::{Block, BreakKind, Contributor, Document, Inline, OwnKind, Says, Section};

/// An element that is not printed, with so many words that tell it from every other, as the window hands it over: the
/// first of its own at the top, and what stands under it as deep as it does there.
fn beside(id: &str, under: u8, words: usize) -> Section {
    Section { level: under, depth: under + 1, ..told(id, 1, words) }
}

/// A document with some texts, and what stands beside them.
fn with(sections: Vec<Section>, boxed: Vec<Section>) -> Document {
    // Their names are of no account in these, and `element` has them printed.
    let boxed = boxed.into_iter().map(|top| if top.level == 0 { Section { heading: None, ..top } } else { top });
    Document { boxed: boxed.collect(), ..doc(sections) }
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
fn what_a_box_shows_without_its_name_is_in_no_contents_and_is_counted_with_nothing() {
    let mut shown = beside("b", 0, 4);
    let noted = |words: &str| para(vec![text(words), note(5, 3), text(" Table "), count("", "1")]);
    shown.blocks.push(noted("It says"));
    let mut chapter = told("a", 1, 10);
    chapter.blocks.push(noted("It said"));
    let contents = Section { as_: Some("contents".into()), made: Some(Default::default()), ..told("all", 1, 0) };
    let last = told("z", 1, 10);
    let all = with(vec![contents, chapter, last], vec![shown, beside("c", 0, 6)]);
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
fn what_a_box_prints_the_name_of_is_in_the_contents_where_it_stands_in_the_tree_but_no_header() {
    let contents = || Section { as_: Some("contents".into()), made: Some(Default::default()), ..told("all", 1, 0) };
    let named =
        |top: Section| Section { heading: Some(vec![text(&format!("Of {}", top.element.as_ref().unwrap()))]), ..top };
    let all = Document {
        boxed: vec![named(beside("aside", 0, 5)), beside("under", 1, 5), named(beside("head", 0, 2))],
        ..doc(vec![contents(), told("a", 1, 300), told("b", 1, 9), told("c", 2, 9), told("d", 1, 9), told("e", 1, 9)])
    };
    let listed = |boxes: Value, head: Value| {
        let pages = json!({"first": {"boxes": boxes}, "text": {"boxes": {"head": head}}});
        let d = design(json!({"pages": pages, "uses": {"all": {"page": "first", "then": ["text"]}}}));
        let book = book(&all, &d);
        let marked: Vec<String> = book.flow.read.elements.iter().filter_map(|e| e.listed.clone()).collect();
        let first = in_box(&book.flow, &book.pages[0], "text");
        // The first is the name of the contents, and the last that of the first chapter itself.
        let of: Vec<&str> = first.split("a0").next().unwrap().split("Of ").skip(2).collect();
        let of: Vec<String> =
            of[..of.len() - 1].iter().map(|of| of.chars().take_while(|c| c.is_alphabetic()).collect()).collect();
        (of.join(" "), marked.join(" ").replace("Of ", ""))
    };
    let at = |top: f64, more: Value| {
        let mut said = json!({"outer": -90, "width": 80, "top": top, "height": 60});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        said
    };
    let head = || element("head", json!({"top": -30, "same": true}));
    let of_text = |heading: bool| element("b", at(0.0, json!({"heading": heading})));
    let shown = json!({"one": of_text(true), "two": element("aside", at(70.0, json!({}))), "three": element("d", at(140.0, json!({"same": true})))});
    // One that is not the text's stands last, with what is under it. What is the same on one page alone is no header.
    let (contents, marks) = listed(shown, head());
    assert_eq!(contents, "a b c d e aside under");
    assert_eq!(marks, contents);
    // Where its name is not printed it is not there, but what is under it is by its own.
    assert_eq!(listed(json!({"one": of_text(false)}), head()).0, "a c d e");
    // One of the text that is the same on every page is a header, wherever its words are kept.
    assert_eq!(listed(json!({}), element("d", json!({"top": -30, "same": true}))).0, "a b c e");
}

/// In a file without our pages what a box shows stands where it was written, with its name as what it is there, and with a
/// number only where it has one on the pages.
#[test]
fn what_a_box_shows_is_told_to_other_files_as_what_it_is_in_the_tree() {
    let all = with(vec![told("a", 1, 9), told("b", 1, 9), told("c", 2, 9), told("d", 1, 9)], vec![beside("e", 0, 4)]);
    let told_of = |heading: bool| {
        let mut d = first(json!({"small": element("b", json!({"top": 0, "height": 60, "heading": heading}))}));
        d.levels = vec!["chapter".into(), "section".into()];
        d.parts = serde_json::from_value(json!({"chapter": {"numbered": "always"}})).unwrap();
        d.styles.insert("heading-chapter".into(), json!({"sign": "1"}).as_object().cloned().unwrap());
        let (told, _) = crate::tell::in_files::told(&all, &d, &Nearer::default());
        let of = |t: &crate::tell::in_files::Told| {
            let number = t.number.as_ref().map_or("-", |n| &n.number);
            format!("{} {} {number} {}", t.element.as_deref().unwrap(), t.style.as_deref().unwrap(), t.printed)
        };
        told.iter().map(of).collect::<Vec<_>>()
    };
    assert_eq!(
        told_of(false),
        [
            "a heading-chapter 1 true",
            "b heading-chapter - true",
            "c heading-section - true",
            "d heading-chapter 2 true"
        ]
    );
    assert_eq!((&*told_of(true)[1], &*told_of(true)[3]), ("b heading-chapter 2 true", "d heading-chapter 3 true"));
}

#[test]
fn what_is_cited_in_a_box_is_asked_of_the_bibliography_of_the_document() {
    let mut shown = beside("b", 0, 4);
    shown.blocks.push(para(vec![text("As was said "), cite("r1", None)]));
    let works = Section { as_: Some("bibliography".into()), made: Some(Default::default()), ..told("all", 1, 0) };
    let all = with(vec![told("a", 1, 10), works], vec![shown]);
    let asked = questions(&all, &first(json!({})), &Nearer::default());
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

/// A page laid by hand and no other, with a box for each of some elements and none for the text.
fn by_hand(shown: &[&str]) -> Design {
    let of = |(n, id): (usize, &&str)| ((*id).to_owned(), element(id, json!({"top": 250 * n, "height": 240})));
    let mut boxes: serde_json::Map<String, Value> = shown.iter().enumerate().map(of).collect();
    boxes.insert("text".into(), Value::Null);
    design(json!({
        "pages": {"page-x": {"own": true, "based": "text", "boxes": boxes}},
        "uses": {"all": {"page": {"design": "page-x", "repeats": "not"}, "then": []}}
    }))
}

#[test]
fn the_text_has_no_box_where_something_of_it_is_in_none_but_not_for_the_name_over_texts_that_are_in_boxes() {
    // Two texts under an element with a name and nothing else, as a file with a title is brought in.
    let over = |blocks: Vec<Block>| {
        doc(vec![Section { blocks, ..told("top", 1, 0) }, told("a", 2, 40), told("b", 2, 40), told("c", 2, 0)])
    };
    let left = |all: &Document, shown: &[&str]| {
        let trouble = pages_told(&book(all, &by_hand(shown)), &[]).trouble;
        let of = trouble.iter().find_map(|of| match of {
            Trouble::Over { page: 1, name, contains, .. } if name.is_empty() => contains.clone(),
            _ => None,
        });
        of.unwrap_or_default()
    };
    let all = over(vec![]);
    assert_eq!(left(&all, &["a", "b", "c"]), "");
    // A text that is in no box, a name with nothing under it that is in one, and words under the name over them.
    assert_eq!((left(&all, &["a", "c"]), left(&all, &["a", "b"])), ("top".into(), "top".into()));
    assert_eq!(left(&over(vec![para(vec![text("Of both.")])]), &["a", "b", "c"]), "top");
}

/// A header as a document type has it, and what a page says of itself in it.
fn head(content: Vec<glaukopis_document::Inline>) -> Section {
    Section { blocks: vec![para(content)], ..beside("head", 0, 0) }
}

/// What a box shows on each page, by its map; nothing of a page that has nothing in it.
fn on_each(book: &Book, name: &str) -> Vec<Option<String>> {
    let said = |n: usize| {
        let map = crate::tell::map::map(book, n);
        map.boxes.iter().find(|of| of.name == name && !of.things.is_empty())?;
        let same = book.pages[n].boxes.iter().find(|of| &*of.name == name).unwrap();
        let crate::set::paging::Holds::Same(there) = &same.holds else { panic!("{:?}", same.holds) };
        let set = there.set(&book.flow, same, &book.running[n]).unwrap();
        let page = crate::set::paging::Page { boxes: vec![set.of], ..book.pages[n].clone() };
        Some(in_box(&set.flow, &page, name))
    };
    (0..book.pages.len()).map(said).collect()
}

#[test]
fn a_header_is_the_same_on_every_page_with_what_each_says_of_itself() {
    let header = head(vec![
        text("– "),
        field(Says::Page),
        text(" – "),
        field_of(Says::Name, "1"),
        text(" – "),
        field(Says::Subtitle),
    ]);
    let mut all = with(vec![told("a", 1, 500), told("b", 1, 500)], vec![header]);
    let same = element("head", json!({"top": -30, "same": true}));
    let d = design(json!({"pages": {"text": {"boxes": {"head": same}}}, "uses": {"level-1": {"begins": "right"}}}));
    let book = book(&all, &d);
    let said = on_each(&book, "head");
    assert_eq!(said[0].as_deref(), Some("– 1 – Of a –"));
    let last = said.len();
    assert_eq!(said[last - 1], Some(format!("– {last} – Of b –")));
    // On a page that is left empty nothing is printed.
    let empty: Vec<usize> = (0..last).filter(|&n| book.pages[n].is_left_empty()).collect();
    assert_eq!(empty.len(), 1);
    assert!(empty.iter().all(|&n| said[n].is_none()));
    // What is written in it has none made again but those at the end, which look at what comes after all text; but it is seen on all that have it, and on no other.
    let stamps = |book: &Book| pages_told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    let mut other = Book::new(read_in(&all, &d, STYLE), d.clone());
    let before = stamps(&other);
    all.boxed[0].blocks = vec![para(vec![text("Otherwise "), field(Says::Page)])];
    assert!(other.follow(read_in(&all, &d, STYLE)).iter().all(|&n| n + 3 > last));
    let after = stamps(&other);
    assert!(before.iter().zip(&after).enumerate().all(|(n, (a, b))| (a == b) == empty.contains(&n)));
    assert_eq!(on_each(&other, "head")[1].as_deref(), Some("Otherwise 2"));
}

#[test]
fn a_header_says_the_name_of_the_chapter_that_its_page_is_of_wherever_its_words_are_kept() {
    // Its words stand in the first chapter, as a text of that and under one that is.
    let mut words = told("head", 2, 0);
    words.blocks = vec![para(vec![field_of(Says::Name, "chapter"), text(", "), field_of(Says::Name, "1")])];
    let all = doc(vec![told("a", 1, 300), words, told("b", 1, 300)]);
    let shown = |more: Value| {
        let mut d = design(
            json!({"pages": {"text": {"boxes": {"head": element("head", more)}}}, "uses": {"chapter": {"begins": "page"}}}),
        );
        d.levels = vec!["chapter".into(), "section".into()];
        book(&all, &d)
    };
    let said = on_each(&shown(json!({"top": -30, "same": true, "heading": false})), "head");
    assert!(said.len() > 3, "{said:?}");
    assert_eq!(said[0].as_deref(), Some("Of a, Of a"));
    assert_eq!(said.last().unwrap().as_deref(), Some("Of b, Of b"));
    // One that goes on from page to page is a text of the chapter that it stands in.
    let book = shown(json!({"top": -30, "heading": false}));
    assert_eq!(in_box(&book.flow, &book.pages[0], "head"), "Of a, Of a");
}

#[test]
fn a_change_in_either_of_two_texts_beside_each_other_in_a_header_is_seen_on_every_page() {
    let header = |left: &str, right: &str| {
        let [left, right] = [left, right].map(|words| vec![para(vec![text(words)])]);
        Section { blocks: vec![Block::Parallel { left, right }], ..beside("head", 0, 0) }
    };
    let same = element("head", json!({"top": -30, "same": true}));
    let d = design(json!({"pages": {"text": {"boxes": {"head": same}}}}));
    let read = |header: Section| read_in(&with(vec![told("a", 1, 500)], vec![header]), &d, STYLE);
    let mut book = Book::new(read(header("One", "Two")), d.clone());
    let stamps = |book: &Book| pages_told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    for (left, right) in [("One", "Three"), ("Four", "Three")] {
        let before = stamps(&book);
        book.follow(read(header(left, right)));
        assert!(before.iter().zip(&stamps(&book)).all(|(a, b)| a != b), "{left} {right}");
    }
    // The number of the page in either is one that the page has printed, and that is another with a page before it.
    let mut numbered = header("One", "Two");
    let Block::Parallel { right, .. } = &mut numbered.blocks[0] else { panic!() };
    right.push(para(vec![field(Says::Page)]));
    let mut book = Book::new(read(numbered.clone()), d.clone());
    let before = pages_told(&book, &[]).pages;
    let labels = before.iter().map(|page| page.label.as_str()).collect::<Vec<_>>();
    assert!(labels.starts_with(&["1", "2"]), "{labels:?}");
    let mut first = told("z", 1, 10);
    first.blocks.push(Block::Break { what: BreakKind::Page });
    book.follow(read_in(&with(vec![first, told("a", 1, 500)], vec![numbered]), &d, STYLE));
    let after = pages_told(&book, &[]).pages;
    assert!(before.iter().all(|page| after.iter().all(|now| now.stamp != page.stamp)));
}

#[test]
fn the_page_to_write_on_is_there_whatever_a_header_has_in_it() {
    let one = || vec![para(vec![text("On every page")])];
    for blocks in [one(), vec![Block::Parallel { left: one(), right: one() }]] {
        let same = json!({"head": element("head", json!({"top": -30, "same": true}))});
        let d = design(json!({
            "pages": {"own-a": {"own": true, "boxes": {"text": null}}, "text": {"boxes": same}},
            "uses": {"all": {"page": "own-a", "then": ["text"]}}
        }));
        let (_, pages) = made(&with(vec![], vec![Section { blocks, ..beside("head", 0, 0) }]), &d);
        let designs: Vec<&str> = pages.iter().map(|page| page.design.as_deref().unwrap()).collect();
        assert_eq!(designs, ["own-a", "text"]);
    }
}

#[test]
fn an_element_without_a_name_is_called_what_its_fields_say_where_that_is_the_same_on_every_page() {
    let one = |id: &str, content| Section { blocks: vec![para(content)], ..beside(id, 0, 0) };
    let boxed = vec![
        one("title", vec![field(Says::Title)]),
        one("page", vec![field(Says::Page)]),
        one("author", vec![field(Says::Author)]),
        one("words", vec![text("The end")]),
    ];
    let all = Document { title: vec![text("The sea")], ..with(vec![told("a", 1, 20)], boxed) };
    let shown = |(n, id): (usize, &str)| (id.to_owned(), json!({"carries": {"element": id}, "top": 30 * n}));
    let boxes: serde_json::Map<_, _> =
        ["title", "page", "author", "words"].into_iter().enumerate().map(shown).collect();
    let called = pages_told(&book(&all, &first(boxes.into())), &[]).called;
    assert_eq!(called.into_iter().collect::<Vec<_>>(), [("title".to_owned(), "The sea".to_owned())]);
}

#[test]
fn a_paragraph_whose_fields_come_to_nothing_is_not_printed_on_that_page() {
    let mut header = head(vec![text("Page "), field(Says::Page)]);
    header.blocks.push(para(vec![text("By "), field(Says::Author)]));
    header.blocks.push(para(vec![field_of(Says::Name, "2")]));
    let all = with(vec![told("a", 1, 300), told("b", 2, 300)], vec![header]);
    let same = element("head", json!({"top": -40, "same": true}));
    let mut d = design(json!({"pages": {"text": {"boxes": {"head": same}}}}));
    d.numbering.insert("all".into(), serde_json::from_value(json!({"shown": false})).unwrap());
    let book = book(&all, &d);
    let said = on_each(&book, "head");
    assert_eq!((said[0].as_deref(), said.last().unwrap().as_deref()), (None, Some("Of b")));
}

#[test]
fn a_page_is_another_where_a_paragraph_goes_from_it_for_a_field_that_says_nothing() {
    let same = element("head", json!({"top": -40, "same": true}));
    let d = design(json!({"pages": {"text": {"boxes": {"head": same}}}, "notes": {"again": "page"}}));
    let of = |more: Option<_>| {
        let mut header = head(vec![text("The sea")]);
        // The document has no title: the letters are the same with the field as without it. A note whose number the pages
        // say has the paragraph come to them, which it would not have done where all that is in it is known before.
        let words = [Some(text("By the ")), more, Some(text("shore")), Some(note(3, 2))];
        header.blocks.push(para(words.into_iter().flatten().collect()));
        book(&with(vec![told("a", 1, 20)], vec![header]), &d)
    };
    let (with_it, without) = (of(Some(field(Says::Title))), of(None));
    assert_ne!(on_each(&with_it, "head"), on_each(&without, "head"));
    assert_ne!(stamp_of(&with_it, 0), stamp_of(&without, 0));
}

#[test]
fn the_words_that_go_with_a_field_are_printed_on_the_pages_where_it_says_something() {
    let content = vec![
        text("Of it"),
        field(Says::Page).with_words([", p. ", ""]),
        field(Says::Author).with_words([" by ", ""]),
        field_of(Says::Name, "2").with_words([" (", ")"]),
    ];
    let all = with(vec![told("a", 1, 300), told("b", 2, 300)], vec![head(content)]);
    let same = element("head", json!({"top": -30, "same": true}));
    let mut d = design(json!({"pages": {"text": {"boxes": {"head": same}}}}));
    let shown = book(&all, &d);
    let said = on_each(&shown, "head");
    let last = format!("Of it, p. {} (Of b)", said.len());
    assert_eq!((said[0].as_deref(), said.last().unwrap().as_ref()), (Some("Of it, p. 1"), Some(&last)));
    // Where the number of the page is not shown, nothing is left of what goes with it.
    d.numbering.insert("all".into(), serde_json::from_value(json!({"shown": false})).unwrap());
    let said = on_each(&book(&all, &d), "head");
    assert_eq!(said.last().unwrap().as_deref(), Some("Of it (Of b)"));
}

/// *Shown*, or *Counted*, off at the number of a page: its box is found there all the same, and nothing of it is printed.
#[test]
fn the_box_of_a_number_that_is_not_shown_is_there_with_nothing_in_it() {
    let head = || head(vec![text("– "), field(Says::Page), text(" –")]);
    let all = with(vec![told("a", 1, 700)], vec![head()]);
    let with_head = |head: Value, numbers: Value| {
        let mut d = design(json!({"pages": {"text": {"boxes": {"head": head}}}}));
        d.numbering.insert("all".into(), serde_json::from_value(numbers).unwrap());
        book(&all, &d)
    };
    let same = |more: Value| {
        let mut said = json!({"foot": -30, "same": true});
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        element("head", said)
    };
    let of = |book: &Book| crate::tell::map::map(book, 1).boxes.into_iter().find(|of| of.name == "head");
    let waits = |book: &Book| pages_told(book, &[]).pages[1].waits.clone();
    let drawn = |book: &Book| crate::tell::drawing::svg(&book.flow, &book.pages[1], &book.running[1]);
    let place = |of: &crate::tell::map::MapBox| [of.x, of.y, of.width, of.height];
    let shown = with_head(same(json!({})), json!({}));
    let there = of(&shown).unwrap();
    assert!(!there.things.is_empty() && waits(&shown).is_empty());
    let without = drawn(&book(&all, &design(json!({}))));
    for numbers in [json!({"shown": false}), json!({"counted": false})] {
        for more in [json!({}), json!({"ground": "#cccccc"})] {
            let book = with_head(same(more), numbers.clone());
            let empty = of(&book).expect("the box is there");
            assert!(empty.things.is_empty() && empty.same);
            assert_eq!(
                (place(&empty), empty.said, empty.path),
                (place(&there), there.said.clone(), there.path.clone())
            );
            let [waiting] = &waits(&book)[..] else { panic!("{:?}", waits(&book)) };
            assert_eq!((&*waiting.name, waiting.waits), ("head", None));
            assert!((waiting.y - there.y).abs() < 0.01 && (waiting.height - there.height).abs() < 0.01);
            assert_eq!(drawn(&book), without);
        }
        // One that is to be there with nothing in it has its ground, and is no empty frame then.
        let kept = with_head(same(json!({"ground": "#cccccc", "empty": true, "height": 20})), numbers.clone());
        assert!(waits(&kept).is_empty() && drawn(&kept) != without);
        assert_eq!(waits(&with_head(same(json!({"empty": true})), numbers)).len(), 1);
    }
}

/// An edited book: a header says the author of the chapter that the page is of, with where they are and its subtitle, as it
/// does the name of the chapter. Of an introduction with none it says what the document has. In a text the same fields
/// say those of the element that they stand in.
#[test]
fn a_header_says_the_author_of_the_chapter_that_the_page_is_of() {
    let fields = |before: &str| {
        let said = [Says::Author, Says::Affiliation, Says::Subtitle].map(|says| field(says).with_words([" / ", ""]));
        [vec![text(before)], said.to_vec()].concat()
    };
    let by = |id: &str, name: &str, at: Option<&str>, subtitle: Option<&str>| {
        let mut chapter = told(id, 1, 300);
        chapter.blocks.push(para(fields("Here")));
        let (affiliation, subtitle) = (at.map(Into::into), subtitle.map(Into::into));
        Section { authors: vec![name.into()], affiliation, subtitle, ..chapter }
    };
    let mut under = told("c", 2, 300);
    under.blocks.push(para(fields("There")));
    let chapters = vec![
        told("a", 1, 40),
        by("b", "B. Guest", Some("Oslo"), Some("A tale")),
        under,
        by("d", "D. Other", None, None),
    ];
    let mut all = with(chapters, vec![head(fields("At"))]);
    let editor = Contributor { name: "A. Editor".into(), affiliation: Some("Bergen".into()), ..Default::default() };
    all.contributors = vec![editor];
    all.subtitle = Some("Essays".into());
    let same = element("head", json!({"top": -30, "same": true}));
    let d = design(json!({"pages": {"text": {"boxes": {"head": same}}}, "uses": {"level-1": {"begins": "page"}}}));
    let shown = book(&all, &d);
    let mut said: Vec<String> = on_each(&shown, "head").into_iter().flatten().collect();
    said.dedup();
    // Where an author is, is said with who it is: of one who has said nothing of that, nothing is.
    assert_eq!(said, ["At / A. Editor / Bergen / Essays", "At / B. Guest / Oslo / A tale", "At / D. Other / Essays"]);
    let printed = lines_of(&shown.flow.read);
    for words in ["Here / B. Guest / Oslo / A tale", "There / B. Guest / Oslo / A tale", "Here / D. Other / Essays"] {
        assert!(printed.iter().any(|line| line.replace('_', " ") == words), "{words}: {printed:?}");
    }
    // Nobody who wrote it is named where it is anonymous.
    all.anonymous = true;
    all.identifiers.insert("isbn".into(), "978-82-0000-000-0".into());
    all.boxed[0].blocks.push(para(vec![field(Says::Isbn).with_words(["ISBN ", ""])]));
    let said = on_each(&book(&all.for_readers(), &d), "head");
    let of: std::collections::BTreeSet<String> = said.into_iter().flatten().collect();
    assert_eq!(of.into_iter().collect::<Vec<_>>(), ["At / A tale", "At / Essays"]);
}

/// At the head of the pages with notes at the end stand the first and the last page that those on the page are called on,
/// by the numbers of these, or the one where that is all: a note that goes on over a page is on both. Nothing is there
/// where no such note stands.
#[test]
fn a_head_says_which_pages_the_notes_at_the_end_on_its_page_are_called_on() {
    use crate::read::reading::Place;
    let noted = |n: usize| {
        let words = "So it was told by those who saw it. ".repeat(if n == 9 { 60 } else { 3 });
        let note = glaukopis_document::Inline::Footnote { content: vec![text(&words)], place: None };
        para(vec![text(&"It was said of the owl and the sea. ".repeat(4)), note, text(" And more is.")])
    };
    let one = Section { blocks: (0..24).map(noted).collect(), ..told("a", 1, 10) };
    let header = head(vec![field(Says::Notes).with_words(["Notes to pages ", ""])]);
    let boxes = json!({"head": element("head", json!({"top": -30, "same": true}))});
    let mut d = design(json!({"pages": {"text": {"boxes": boxes}}, "notes": {"at": "end"}}));
    d.numbering.insert("all".into(), serde_json::from_value(json!({"from": 11})).unwrap());
    let book = book(&with(vec![one], vec![header]), &d);
    // The page that each note there is called on, found by its place in the text.
    let called = |n: usize| {
        let things = crate::tell::map::map(&book, n).boxes.into_iter().flat_map(|of| of.things);
        let call = |place: Place| match place.steps[..] {
            [block, Step::Note(at)] => {
                let place = Place { steps: vec![block], ..place };
                let spot = crate::set::source::Spot { place, at };
                Some(crate::tell::map::find(&book, &spot, 1).unwrap().page)
            }
            _ => None,
        };
        things.filter_map(|thing| call(thing.place)).collect::<Vec<_>>()
    };
    let label = |page: usize| book.running[page - 1].page.clone();
    let expected = |n: usize| {
        let called = called(n);
        let (first, last) = (label(*called.iter().min()?), label(*called.iter().max()?));
        Some(if first == last { first } else { format!("{first}–{last}") }).map(|on| format!("Notes to pages {on}"))
    };
    let said = on_each(&book, "head");
    let all: Vec<_> = (0..said.len()).map(expected).collect();
    assert_eq!(said, all);
    assert_eq!(said[0], None);
    // The long note is all that stands on one of them, and is on that before it and after it too.
    let alone = said.iter().position(|on| on.as_deref() == Some("Notes to pages 12")).unwrap();
    let beside = [alone - 1, alone + 1].map(|n| said[n].clone().unwrap());
    assert!(beside[0].ends_with("11–12") && beside[1].contains(" 12–"), "{said:?}");
}

#[test]
fn what_is_the_same_on_every_page_is_found_on_the_page_that_is_asked_for() {
    let all = with(vec![told("a", 1, 700)], vec![head(vec![text("The whole of it "), field(Says::Page)])]);
    let boxes = json!({"head": element("head", json!({"foot": -30, "same": true, "inner": 60}))});
    let book = book(&all, &design(json!({"pages": {"text": {"boxes": boxes}}})));
    let place =
        crate::read::reading::Place { element: Some("head".into()), steps: vec![crate::read::reading::Step::Block(0)] };
    let at = |at: u32, from: usize| {
        let spot = crate::set::source::Spot { place: place.clone(), at };
        crate::tell::map::find(&book, &spot, from).unwrap()
    };
    let (first, second) = (at(5, 1), at(16, 3));
    assert_eq!((first.page, second.page), (1, 3));
    assert!(second.x > first.x && second.y == first.y && first.y > 300.0, "{first:?} {second:?}");
    // It says the number of the page, and so the window shows that beside the page.
    assert_eq!(pages_told(&book, &[]).pages[2].label, "3");
}

#[test]
fn a_text_that_is_the_same_on_every_page_is_found_on_the_page_asked_for_whatever_stands_first_in_it() {
    let words = |words: &str| vec![para(vec![text(words)])];
    let two = vec![Block::Parallel { left: words("Its name"), right: words("Its part") }];
    let seal = figure_with(&("no file".into(), "png"), "", |of| {
        if let Block::Figure { id, .. } = of {
            *id = "seal".into();
        }
    });
    let taken_out = vec![seal, para(vec![text("Its name")])];
    let side = |n: u32| vec![Step::Block(0), Step::Side(n), Step::Block(0)];
    for (blocks, steps) in [(two.clone(), side(0)), (two, side(1)), (taken_out, vec![Step::Block(1)])] {
        let all = with(vec![told("a", 1, 700)], vec![Section { blocks, ..beside("head", 0, 0) }]);
        let boxes = json!({
            "head": element("head", json!({"foot": -30, "same": true})),
            "seal": {"carries": {"figure": "seal"}, "top": -20, "width": 10, "height": 10}
        });
        let book = book(&all, &design(json!({"pages": {"text": {"boxes": boxes}}})));
        let place = crate::read::reading::Place { element: Some("head".into()), steps };
        let spot = crate::set::source::Spot { place: place.clone(), at: 5 };
        let found = [1, 3].map(|from| crate::tell::map::find(&book, &spot, from).map(|found| found.page));
        assert_eq!(found, [Some(1), Some(3)], "{place:?}");
        let lines = [1, 3].map(|page| crate::tell::letters::letters(&book, &place, page));
        assert_eq!(lines.map(|lines| lines.iter().map(|line| line.page).collect::<Vec<_>>()), [[1], [3]], "{place:?}");
    }
}

#[test]
fn the_text_gives_room_for_what_is_the_same_on_every_page_as_high_as_that_is() {
    let words = |count: usize| with(vec![told("a", 1, 700)], vec![beside("head", 0, count)]);
    let aside = json!({"top": 40, "inner": 0, "width": 90, "same": true, "order": 1, "away": 6});
    let d = design(json!({"pages": {"text": {"boxes": {"aside": element("head", aside)}}}}));
    let low = book(&words(4), &d);
    let high = book(&words(60), &d);
    assert!(high.pages.len() > low.pages.len());
    // What is written in it moves the text, on every page.
    let mut follows = Book::new(read_in(&words(4), &d, STYLE), d.clone());
    assert_eq!(follows.follow(read_in(&words(60), &d, STYLE)).len(), follows.pages.len());
    assert!(follows.pages == high.pages);
}

#[test]
fn what_is_the_same_on_every_page_is_told_of_once_where_it_has_no_room() {
    let all = with(vec![told("a", 1, 700)], vec![beside("head", 0, 90)]);
    let boxes = json!({"head": element("head", json!({"top": -30, "height": 20, "same": true}))});
    let book = book(&all, &design(json!({"pages": {"text": {"boxes": boxes}}})));
    let over = |of: &&Trouble| matches!(of, Trouble::Over { page: 1, contains, lines, .. } if contains.as_deref() == Some("head") && *lines > 0);
    let told = pages_told(&book, &[]);
    assert_eq!((told.trouble.len(), told.trouble.iter().filter(over).count()), (1, 1), "{:?}", told.trouble);
}

#[test]
fn what_is_the_same_on_every_page_is_told_of_by_the_first_page_where_what_its_fields_say_has_no_room() {
    let told_of = |names: &[&str], left: Value| {
        let texts = names
            .iter()
            .enumerate()
            .map(|(n, name)| Section { heading: Some(vec![text(name)]), ..told(["a", "b", "c"][n], 1, 300) });
        let all = with(texts.collect(), vec![head(vec![field_of(Says::Name, "1")])]);
        let boxed = element("head", json!({"inner": 0, "width": 120, "top": -30, "height": 12, "same": true}));
        let text = json!({"boxes": {"head": boxed}, "left": {"boxes": {"head": left}}});
        let book = book(&all, &design(json!({"pages": {"text": text}})));
        // The second time it is remembered where it has room.
        let [first, second] = [0; 2].map(|_| pages_told(&book, &[]).trouble);
        assert_eq!(first, second);
        let over = first.iter().filter_map(|of| match of {
            Trouble::Over { page, name, lines, .. } if name == "head" && *lines > 0 => Some(*page),
            _ => None,
        });
        let begins = |name: &str| {
            let has = |page: &crate::set::paging::Page| in_box(&book.flow, page, "text").contains(name);
            book.pages.iter().position(has).map(|n| n + 1)
        };
        (over.collect::<Vec<_>>(), begins(" b0 "))
    };
    let long = "A name that is much too long for the narrow box at the head of the pages";
    assert!(told_of(&["A", "B"], json!({})).0.is_empty());
    let (pages, begins) = told_of(&["A", long, long], json!({}));
    assert!(pages.len() == 1 && pages[0] > 1 && Some(pages[0]) >= begins, "{pages:?} {begins:?}");
    // So also where the box at the left of the spine has no room for what that at the right has.
    assert_eq!(told_of(&["The name"], json!({"width": 12})).0, [2]);
}

// ---- a text of its own

/// The design with levels that are numbered, and an element in a box on every page, which goes on.
fn leveled(more: Value) -> Design {
    let mut boxed = json!({"outer": -90, "width": 80, "top": 0, "foot": 0, "heading": false});
    boxed.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    let mut d = design(json!({"pages": {"text": {"boxes": {"small": element("b", boxed)}}}}));
    d.levels = vec!["chapter".into(), "section".into()];
    d.parts = serde_json::from_value(json!({
        "chapter": {"numbered": "always"}, "section": {"numbered": "always"}
    }))
    .unwrap();
    for (style, sign) in [("heading-chapter", "1"), ("heading-section", "1.1")] {
        d.styles.insert(style.into(), json!({"sign": sign}).as_object().cloned().unwrap());
    }
    d
}

/// A chapter, one that stands in a box with a section of its own, and another chapter; all with notes.
fn three() -> Document {
    let noted = |id: &str, level: u8| {
        let mut of = told(id, level, 8);
        of.blocks.push(para(vec![text("So"), note(3, 2), text(" it is")]));
        of
    };
    doc(vec![noted("a", 1), noted("b", 1), noted("c", 2), noted("d", 1), noted("e", 2)])
}

/// The names of all elements in some text of a page, with their numbers and how each is set.
fn names(book: &Book, name: &str) -> Vec<String> {
    let things = pieces(&book.pages[0]).filter(|(of, _)| &*of.name == name).flat_map(|(_, piece)| &piece.filled.things);
    let mut out: Vec<String> = Vec::new();
    for put in things {
        let item = &book.flow.read.items[put.of.item()];
        if item.place.steps == [Step::Name]
            && let What::Text(text) = &item.what
        {
            let said = format!("{}: {}", item.style, text.ready.text.replace('\u{a0}', " "));
            if !out.contains(&said) {
                out.push(said);
            }
        }
    }
    out
}

#[test]
fn a_text_in_a_box_is_as_a_new_document_with_its_element_at_the_top() {
    let book = book(&three(), &leveled(json!({})));
    let flow = &book.flow;
    // Its own name is a title, and what is under it has the first heading of a document with no levels and no numbers.
    assert_eq!(names(&book, "small"), ["heading-1: Of c"]);
    assert_eq!(
        names(&book, "text"),
        ["heading-chapter: 1 Of a", "heading-chapter: 2 Of d", "heading-section: 2.1 Of e"]
    );
    // Its notes are counted from 1, and those of the text go on as if it were not there.
    let calls = |name: &str| {
        let said = in_box(flow, &book.pages[0], name);
        said.match_indices("So").map(|(at, _)| said[at + 2..].chars().next().unwrap()).collect::<String>()
    };
    assert_eq!((calls("small"), calls("text")), ("12".into(), "123".into()));
}

#[test]
fn the_name_of_a_text_in_a_box_is_printed_as_a_heading_where_that_is_said_and_is_then_in_the_contents() {
    let contents = Section { as_: Some("contents".into()), made: Some(Default::default()), ..told("all", 1, 0) };
    let mut all = three();
    all.sections.insert(0, contents);
    let listed = |heading: bool| {
        let book = book(&all, &leveled(json!({"heading": heading})));
        let read = &book.flow.read;
        let made = |item: &&crate::read::reading::Item| matches!(item.place.steps[..], [Step::Made(_)]);
        let said = |item: &crate::read::reading::Item| match &item.what {
            What::Text(text) => text.ready.text.split('\t').next().unwrap().replace('\u{2002}', " "),
            _ => String::new(),
        };
        (names(&book, "small"), read.items.iter().filter(made).map(said).collect::<Vec<_>>())
    };
    let (there, list) = listed(true);
    assert_eq!(there, ["heading-chapter: 2 Of b", "heading-1: Of c"]);
    assert_eq!(list, ["1 Of a", "2 Of b", "Of c", "3 Of d", "3.1 Of e"]);
    assert_eq!(listed(false).1, ["1 Of a", "Of c", "2 Of d", "2.1 Of e"]);
}

#[test]
fn a_text_in_a_box_has_the_levels_and_the_numbers_of_a_type_of_its_own() {
    let d = leveled(json!({}));
    let mut own = Design::plain();
    own.levels = vec!["act".into()];
    own.parts = serde_json::from_value(json!({"act": {"numbered": "always"}})).unwrap();
    own.styles.insert("heading-act".into(), json!({"sign": "Act I:"}).as_object().cloned().unwrap());
    own.notes.at = glaukopis_document::NotePlace::End;
    let mut all = three();
    all.sections[2].blocks.push(para(vec![text("In "), field_of(Says::Name, "act"), text(".")]));
    let nearer = Nearer { types: [("b".to_owned(), own)].into(), ..Nearer::default() };
    let answers = crate::answers_tests::answered(&all, STYLE, &questions(&all, &d, &nearer));
    let book = Book::new(crate::read::reading::read(&all, &d, &nearer, answers, None), d.clone());
    assert_eq!(names(&book, "small"), ["heading-act: Act I: Of c"]);
    assert_eq!(names(&book, "text")[1], "heading-chapter: 2 Of d");
    // What the type says of its notes holds there alone: they stand at the end of it, in its box.
    let said = in_box(&book.flow, &book.pages[0], "small");
    assert!(said.contains("In Of c. Notes"), "{said}");
    let notes = |name: &str| {
        let all = pieces(&book.pages[0]).filter(|(of, _)| &*of.name == name);
        all.flat_map(|(_, p)| &p.filled.things).filter(|put| matches!(put.of, Of::Note { .. })).count()
    };
    assert!(notes("small") == 0 && notes("text") > 0);
}

#[test]
fn a_text_in_a_box_is_read_by_the_kinds_of_a_type_of_its_own_and_in_the_running_text_by_those_of_the_document() {
    let aside = |of: &str| Block::of_kind("aside", vec![text(&format!("aside{of}"))]);
    let said = |printed| vec![OwnKind { id: "aside".into(), printed: Some(printed), ..OwnKind::default() }];
    let mut all = three();
    all.kinds = said(true);
    for of in &mut all.sections[1..4] {
        of.blocks.push(aside(of.element.as_deref().unwrap()));
    }
    let nearer = Nearer {
        types: [("b".to_owned(), Design::plain())].into(),
        kinds: [("b".to_owned(), said(false))].into(),
        ..Nearer::default()
    };
    let told_of = |mut d: Design| {
        crate::read::reading_tests::number_by(&mut d, "p", json!({"id": "p", "numbers": "paragraphs"}));
        let book = Book::new(read_whole(&all, &d, &nearer, STYLE, None), d.clone());
        // What is asked before the document is read goes by them too.
        let mut asking = all.clone();
        asking.sections[2].blocks.push(Block::of_kind("aside", vec![Inline::math("x")]));
        let asked = questions(&asking, &d, &nearer).formulas.len();
        let last = book.flow.read.numbered.numbers(Some("d"), &[Step::Block(2)])[0].number.label.clone();
        // In which box each stands, whatever page that is on.
        let stands = |of: &str| {
            let there = stands_in(&book.flow, &book.pages, &format!("aside{of}")).concat();
            there.split_once('.').map(|(_, name)| name.to_owned())
        };
        (["b", "c", "d"].map(stands), last.unwrap_or_default(), asked)
    };
    let in_text = Some("text".to_owned());
    // The chapter and the section under it are in the box, and those after it in the text.
    assert_eq!(told_of(leveled(json!({}))), ([None, None, in_text.clone()], "9".into(), 0));
    assert_eq!(told_of(design(json!({}))), ([0; 3].map(|_| in_text.clone()), "11".into(), 1));
}

#[test]
fn a_kind_that_only_a_chapter_with_a_type_of_its_own_has_is_as_the_chapter_says_in_the_running_text() {
    let own = |id: &str, printed| OwnKind { id: id.into(), printed, ..OwnKind::default() };
    let mut all = doc(vec![told("a", 1, 8), told("b", 1, 8), told("c", 2, 8), told("d", 1, 8)]);
    for of in &mut all.sections {
        let id = of.element.clone().unwrap();
        of.blocks.extend(["aside", "song"].map(|kind| Block::of_kind(kind, vec![text(&format!("{kind}-{id}"))])));
    }
    let more = KindsWithin {
        kinds: vec![own("aside", Some(false)), own("song", None)],
        said: json!({"styles/song": {"size": 17}}).as_object().cloned().unwrap(),
    };
    // The paragraphs of the two kinds, each with the size of its letters.
    let set = |all: &Document, within: Value| {
        let within = serde_json::from_value(within).unwrap();
        let nearer = Nearer { within, kinds_within: [("b".to_owned(), more.clone())].into(), ..Nearer::default() };
        let read = read_whole(all, &design(json!({})), &nearer, STYLE, None);
        let of = |item: &crate::read::reading::Item| match &item.what {
            What::Text(text) if ["aside-", "song-"].iter().any(|kind| text.ready.text.starts_with(kind)) => {
                Some(format!("{} {}", text.ready.text, text.ready.look.size))
            }
            _ => None,
        };
        read.items.iter().filter_map(of).collect::<Vec<_>>()
    };
    // It is so in the section under the chapter too, and nowhere else: there they are as the text is.
    let around =
        |within: &[&'static str]| [&["aside-a 10", "song-a 10"], within, &["aside-d 10", "song-d 10"]].concat();
    assert_eq!(set(&all, json!({})), around(&["song-b 17", "song-c 17"]));
    // What the writer said within the chapter holds over how the kind looks there.
    let said = json!({"b": {"styles/song/size": 19}, "c": {"styles/song/size": {"by": 1}}});
    assert_eq!(set(&all, said), around(&["song-b 19", "song-c 20"]));
    // A kind that the document has too is as the document says it.
    all.kinds = vec![own("aside", Some(true))];
    assert_eq!(set(&all, json!({})), around(&["aside-b 10", "song-b 17", "aside-c 10", "song-c 17"]));
}

#[test]
fn a_page_that_ends_in_a_text_in_a_box_has_it_go_on_on_the_next() {
    let mut boxed = told("b", 1, 20);
    boxed.blocks.push(Block::Break { what: BreakKind::Page });
    boxed.blocks.push(para(vec![text("After it.")]));
    let all = doc(vec![told("a", 1, 500), boxed]);
    let made_with = |then: Value| {
        let small = element("b", json!({"outer": -90, "width": 80, "top": 0, "height": 200}));
        let d = design(json!({
            "pages": {"first": {"boxes": {"small": small.clone()}}, "second": {"boxes": {"small": small}}},
            "uses": {"all": {"page": "first", "then": then}}
        }));
        let (flow, pages) = made(&all, &d);
        (stands_in(&flow, &pages, "b19"), stands_in(&flow, &pages, "After it."), pages)
    };
    let (before, after, _) = made_with(json!(["second", "text"]));
    assert_eq!((before, after), (vec!["1.small".into()], vec!["2.small".into()]));
    // Where there is no other box for it, it goes on where it is, and nothing is lost.
    let (before, after, pages) = made_with(json!(["text"]));
    assert_eq!((before, after), (vec!["1.small".into()], vec!["1.small".into()]));
    assert!(pages[0].boxes.iter().all(|of| !of.over));
}

#[test]
fn the_lines_of_a_text_in_a_box_are_numbered_by_a_numbering_of_its_own() {
    let said = json!({"id": "l", "numbers": "page-lines", "every": 1, "again": "page"});
    let numbers = |of_element: Option<usize>| {
        let mut d = leveled(json!({"outer": 0, "width": 60}));
        crate::read::reading_tests::over(&mut d, json!({"pages": {"text": {"boxes": {"text": {"width": 100}}}}}));
        let mut all = doc(vec![told("a", 1, 400), told("b", 1, 90)]);
        match of_element {
            Some(n) => {
                all.numberings = serde_json::from_value(json!([over_key(&said)])).unwrap();
                all.sections[n].numbered = vec!["k".into()];
            }
            None => crate::read::reading_tests::number_by(&mut d, "l", said.clone()),
        }
        let answers = crate::answers_tests::answered(&all, STYLE, &questions(&all, &d, &Nearer::default()));
        let book = Book::new(crate::read::reading::read(&all, &d, &Nearer::default(), answers, None), d.clone());
        let page = &book.pages[0];
        let of = |name: &str| {
            let there = pieces(page).filter(|(of, _)| &*of.name == name);
            let numbers = there.flat_map(|(_, piece)| {
                crate::page_tests::numbers_beside(&book.flow, &book.running[0], &piece.filled.things)
            });
            numbers.filter_map(|(words, ..)| words.parse::<usize>().ok()).collect::<Vec<_>>()
        };
        (of("small"), of("text"))
    };
    let (small, text) = numbers(Some(1));
    assert!(text.is_empty() && small.len() > 4 && small == (1..=small.len()).collect::<Vec<_>>(), "{small:?}");
    // That of the document is of its running text.
    let (small, text) = numbers(None);
    assert!(small.is_empty() && !text.is_empty());
}

/// A numbering as it is handed over with a document, by the key `k`.
fn over_key(said: &Value) -> Value {
    let mut said = said.clone();
    said["key"] = "k".into();
    said
}

#[test]
fn the_notes_of_a_text_in_a_box_stand_in_the_box_for_notes_after_those_of_the_text() {
    let notes = json!({"carries": "notes", "foot": 0, "order": 1, "away": 8});
    let mut d = leveled(json!({"foot": 60}));
    crate::read::reading_tests::over(&mut d, json!({"pages": {"text": {"boxes": {"notes": notes}}}}));
    let book = book(&three(), &d);
    let on = |name: &str| noted_in(&book, name);
    assert_eq!(on("notes"), ["a", "d", "e", "b", "c"]);
    assert!(on("small").is_empty() && on("text").is_empty());
    // Where the page has none, they stand in the box of the text that calls them.
    let without = self::book(&three(), &leveled(json!({})));
    let small = pieces(&without.pages[0]).filter(|(of, _)| &*of.name == "small").flat_map(|(_, p)| &p.filled.things);
    assert_eq!(small.filter(|put| matches!(put.of, Of::Note { .. }) && matches!(put.what, Stands::Line(_))).count(), 2);
}

/// Which elements the notes in each box of the first page are of, as they come there.
fn noted_in(book: &Book, name: &str) -> Vec<String> {
    let things = pieces(&book.pages[0]).filter(|(of, _)| &*of.name == name).flat_map(|(_, piece)| &piece.filled.things);
    let notes = things.filter(|put| matches!((&put.what, put.of), (Stands::Line(_), Of::Note { .. })));
    let of = |put: &crate::set::flow::Put| book.flow.read.items[put.of.item()].place.element.as_deref().unwrap();
    notes.map(|put| of(put).to_owned()).collect()
}

#[test]
fn the_notes_of_a_text_in_a_box_are_printed_though_a_header_is_filled_after_it() {
    // The text goes round both, so that they are filled among the others: the text box first, as it lies in front.
    let notes = json!({"carries": "notes", "foot": 0, "order": 1, "away": 8});
    let header = element("head", json!({"top": -30, "same": true, "away": 8, "order": 0}));
    let mut d = leveled(json!({"foot": 60, "away": 8, "order": 1}));
    crate::read::reading_tests::over(&mut d, json!({"pages": {"text": {"boxes": {"notes": notes, "head": header}}}}));
    let all = Document { boxed: vec![head(vec![text("On every page")])], ..three() };
    assert_eq!(noted_in(&book(&all, &d), "notes"), ["a", "d", "e", "b", "c"]);
}

#[test]
fn the_notes_of_a_text_that_stands_by_its_line_are_printed_where_the_page_has_a_box_for_notes() {
    let notes = json!({"carries": "notes", "foot": 0, "order": 1, "away": 8});
    let mut d = leveled(json!({"by": "line", "top": null, "foot": null}));
    crate::read::reading_tests::over(&mut d, json!({"pages": {"text": {"boxes": {"notes": notes}}}}));
    let book = book(&three(), &d);
    // Where it stands is known only when that box is filled: so they are in the box of the text that calls them.
    assert_eq!((noted_in(&book, "notes"), noted_in(&book, "small")), (names_of("ade"), names_of("bc")));
}

/// Elements whose names are a letter each.
fn names_of(all: &str) -> Vec<String> {
    all.chars().map(String::from).collect()
}

#[test]
fn the_box_of_the_text_is_as_high_as_what_is_in_it_and_has_a_text_style_where_that_is_said() {
    let ground = json!({"asContent": true, "ground": "#eeeeee", "inset": 6, "textStyle": "quote"});
    let d = |more: Value| {
        let mut text = ground.clone();
        text.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let aside = element("b", json!({"top": 0, "foot": 0}));
        design(json!({"pages": {"text": {"boxes": {"text": text, "under": aside}}}}))
    };
    let all = doc(vec![told("a", 1, 40), told("b", 1, 30)]);
    let low = book(&all, &d(json!({"top": 0, "order": 1, "away": 5})));
    let of = |book: &Book, name: &str| book.pages[0].boxes.iter().find(|of| &*of.name == name).unwrap().clone();
    let there = of(&low, "text");
    let last = there.holds.pieces()[0].foot();
    assert!((there.room.foot() - last - 6.0).abs() < 0.5 && there.room.height < 200.0, "{:?} {last}", there.room);
    let style = &low.flow.read.items.iter().find(|item| item.place.steps == [Step::Block(0)]).unwrap().style;
    assert_eq!(style, "quote");
    // Another text gives room for it, and for no more than it takes.
    let first = of(&low, "under");
    let under = first.holds.pieces()[0].filled.things.iter().find(|put| matches!(put.what, Stands::Line(_))).unwrap();
    let y = first.holds.pieces()[0].at(under).1;
    assert!(y > there.room.foot() && y < there.room.foot() + 40.0, "{y} under {:?}", there.room);
    // One that stands on its foot grows upwards.
    let high = of(&book(&all, &d(json!({"foot": 0}))), "text");
    let page = &low.pages[0];
    assert!((high.room.foot() - (page.height - page.margins[3])).abs() < 0.01 && high.room.y > page.margins[2] + 50.0);
    // Where there are no words it is not there.
    let without = book(&doc(vec![told("b", 1, 30)]), &d(json!({"top": 0})));
    let map = crate::tell::map::map(&without, 0);
    assert!(map.boxes.iter().all(|of| of.name != "text"), "{:?}", map.boxes);
}

#[test]
fn a_rule_that_is_broken_in_a_text_in_a_box_is_told() {
    let of = |id: &str, more: Value| element(id, more);
    let boxes = |height: f64| json!({"text": null, "one": of("b", json!({"top": 0, "height": height}))});
    let words = |n: usize| (0..n).map(|k| format!("word{k} ")).collect::<String>();
    let mut b = told("b", 1, 0);
    b.blocks = (0..3).map(|n| para(vec![text(&words(60 + n))])).collect();
    let mut found = 0;
    for height in (60..140).map(f64::from) {
        let mut d = design(json!({
            "pages": {"first": {"boxes": boxes(height)}, "then": {"boxes": boxes(300.0)}},
            "uses": {"all": {"page": "first", "then": ["then"]}},
            "styles": {"text": {"orphans": 1, "widows": 1}}
        }));
        d.styles.get_mut("text").unwrap().extend(json!({"orphans": 4, "widows": 4}).as_object().unwrap().clone());
        let book = Book::new(read_in(&doc(vec![b.clone()]), &d, STYLE), d.clone());
        let told = book.told(&[], &[]).trouble;
        found += told
            .iter()
            .filter(|of| matches!(of, Trouble::Broken { page: 1 | 2, rule: Rule::Foot | Rule::Head, .. }))
            .count();
    }
    assert!(found > 0, "no page came to break a rule");
}

#[test]
fn an_element_of_a_text_in_a_box_has_pages_of_its_own() {
    // Two texts on every page, over each other, the lower with a chapter whose first page has it alone, and wider.
    let both = json!({
        "text": null,
        "one": element("a", json!({"top": 0, "height": 120, "style": {}})),
        "two": element("b", json!({"top": 140, "height": 120, "style": {}})),
    });
    let alone = json!({"text": null, "two": element("b", json!({"top": 60, "height": 160, "style": {}}))});
    let d = design(json!({
        "pages": {"both": {"boxes": both}, "alone": {"boxes": alone}},
        "uses": {"all": {"page": "both", "then": ["both"]}, "#c": {"page": "alone", "then": ["both"]}}
    }));
    let all = doc(vec![told("a", 1, 700), told("b", 1, 120), told("c", 2, 160), told("e", 2, 60)]);
    let book = book(&all, &d);
    let (flow, pages) = (&book.flow, &book.pages);
    let designs: Vec<&str> = pages.iter().map(|page| page.design.as_deref().unwrap()).collect();
    let opening = designs.iter().position(|name| *name == "alone").unwrap();
    assert!(opening > 0 && designs.iter().filter(|name| **name == "alone").count() == 1, "{designs:?}");
    assert!(in_box(flow, &pages[opening], "two").starts_with("Of c c0"));
    assert!(pages[opening].opens && !in_box(flow, &pages[opening - 1], "two").contains("c0"));
    // The other text waits while that page is there, and nothing of it is lost.
    let last = |n: usize| in_box(flow, &pages[n], "one").split(' ').next_back().unwrap()[1..].parse::<usize>().unwrap();
    let first = in_box(flow, &pages[opening + 1], "one").split(' ').next().unwrap()[1..].parse::<usize>().unwrap();
    assert_eq!(first, last(opening - 1) + 1);
    assert_eq!(stands_in(flow, pages, "a699").len(), 1);
    assert_eq!(stands_in(flow, pages, "e59").len(), 1);
}

// ---- where a text goes on

/// What stands in a box on each page as its map has it, in the lines it prints itself: at its foot, and at its top.
fn printed(book: &Book, name: &str) -> Vec<[Option<String>; 2]> {
    let on = |n: usize| {
        let of = book.pages[n].boxes.iter().find(|of| &*of.name == name);
        let line = |nth: u32| {
            let line = of?.onward.iter().find_map(|line| {
                let (flow, _) = line.set(&book.running[n], name)?;
                let is = flow.read.items[0].place.steps == [Step::Onward(nth)];
                is.then(|| flow.text(Of::Item(0)).unwrap().ready.text.clone())
            });
            let map = crate::tell::map::map(book, n);
            let there = map.boxes.iter().find(|of| of.name == name).unwrap();
            let has = there
                .things
                .iter()
                .any(|thing| thing.place.steps == [Step::Onward(nth)] && thing.place.element.is_none());
            assert_eq!(line.is_some(), has);
            line
        };
        [line(0), line(1)]
    };
    (0..book.pages.len()).map(on).collect()
}

/// The lines that boxes print themselves stand under the text or over it.
fn no_line_on_the_text(book: &Book) {
    for of in book.pages.iter().flat_map(|page| &page.boxes).filter(|of| !of.onward.is_empty()) {
        let foot = of.holds.pieces().iter().map(|piece| piece.foot()).fold(0.0, f64::max);
        let top = of.holds.pieces().iter().map(|piece| piece.corner().1).fold(f64::INFINITY, f64::min);
        assert!(of.onward.iter().all(|line| line.room.y > foot - 0.5 || line.room.foot() < top + 0.5), "{:?}", of.room);
    }
}

#[test]
fn a_box_says_on_which_page_its_text_goes_on_and_from_which_it_comes() {
    let lines = json!({"top": 0, "height": 100, "continuedOn": true, "continuedFrom": true});
    let own = json!({
        "top": 0, "height": 100, "continuedOn": true, "continuedFrom": true,
        "continuedOnSays": [{"kind": "text", "text": "Turn to "}, {"kind": "field", "says": "next", "marks": {"strong": true}}]
    });
    let d = |said: &Value| {
        design(json!({
            "pages": {
                "first": {"boxes": {"text": null, "one": element("b", said.clone())}},
                "between": {"boxes": {"text": {"top": 0}}},
                "last": {"boxes": {"text": null, "one": element("b", said.clone())}}
            },
            "uses": {"all": {"page": "first", "then": ["between", "between", "last", "between"]}}
        }))
    };
    let article = |words: usize| doc(vec![told("a", 1, 300), told("b", 1, words)]);
    let said = |line: [Option<&str>; 2]| line.map(|line| line.map(str::to_owned));
    let long = book(&article(150), &d(&lines));
    assert_eq!(printed(&long, "one")[0], said([Some("Continued on page 4"), None]));
    assert_eq!(printed(&long, "one")[3], said([None, Some("Continued from page 1")]));
    assert_eq!(printed(&book(&article(150), &d(&own)), "one")[0], said([Some("Turn to 4"), None]));
    // Nothing of it is lost, and no line stands on the text.
    super::page_tests::nothing_is_lost(&long.flow, &long.pages);
    no_line_on_the_text(&long);
    // In a box that is too low for both, the text comes first.
    let low = |height: i32| json!({"top": 0, "height": height, "continuedOn": true, "continuedFrom": true});
    let has_line = (12..=60).step_by(4).map(|height| {
        let element = book(&article(150), &d(&low(height)));
        no_line_on_the_text(&element);
        let main = design(json!({"pages": {"text": {"boxes": {"text": low(height)}}}}));
        no_line_on_the_text(&book(&article(60), &main));
        printed(&element, "one")[0][0].is_some()
    });
    let has_line: Vec<bool> = has_line.collect();
    assert!(!has_line[0] && has_line[12] && has_line.is_sorted(), "{has_line:?}");
    // Where it ends in the box there is no line, and its room is the text's.
    let short = book(&article(20), &d(&lines));
    assert_eq!(printed(&short, "one")[0], said([None, None]));
    let nothing = json!({"top": 0, "height": 100});
    let fits = |said: &Value, words: usize| {
        let book = Book::new(read_in(&article(words), &d(said), STYLE), d(said));
        stands_in(&book.flow, &book.pages, "b") == ["1.one"]
    };
    let most = (20..150).take_while(|&words| fits(&nothing, words)).last().unwrap();
    assert!(fits(&lines, most) && !fits(&lines, most + 1));
}

#[test]
fn the_text_of_the_document_says_where_it_goes_on_too_but_not_where_a_chapter_begins() {
    let lines = json!({"continuedOn": true, "continuedFrom": true});
    let d = design(json!({"pages": {"text": {"boxes": {"text": lines}}}, "uses": {"level-1": {"begins": "page"}}}));
    let book = book(&doc(vec![told("a", 1, 700), told("b", 1, 300)]), &d);
    let all = printed(&book, "text");
    let begins = book.pages.iter().position(|page| in_box(&book.flow, page, "text").starts_with("Of b")).unwrap();
    assert!(begins > 1);
    assert_eq!(all[0], [Some("Continued on page 2".to_owned()), None]);
    assert_eq!(all[1][1].as_deref(), Some("Continued from page 1"));
    assert_eq!((&all[begins - 1][0], &all[begins][1]), (&None, &None));
}

#[test]
fn a_field_in_a_text_says_on_which_pages_the_next_box_and_the_one_before_it_are() {
    let mut b = told("b", 1, 200);
    let from = || field(Says::Previous).with_words(["", ", which was before it,"]);
    let says = || para(vec![text("From "), from(), text(" to "), field(Says::Next), text(".")]);
    b.blocks.insert(0, says());
    b.blocks.push(says());
    let boxed = |top: i32| element("b", json!({"top": top, "height": 90}));
    let d = design(json!({
        "pages": {"first": {"boxes": {"text": null, "one": boxed(0), "two": boxed(100)}}, "then": {"boxes": {"one": boxed(0)}}},
        "uses": {"all": {"page": "first", "then": ["then"]}}
    }));
    let book = book(&doc(vec![told("a", 1, 300), b]), &d);
    let said = |n: usize, name: &str| {
        let map = crate::tell::map::map(&book, n);
        let _ = map;
        let page = &book.pages[n];
        let of = page.boxes.iter().find(|of| &*of.name == name).unwrap();
        let things = of.holds.pieces().iter().flat_map(|piece| &piece.filled.things);
        things
            .filter_map(|put| {
                let Stands::Line(line) = &put.what else { return None };
                let (set, line) = book.running[n].put_in(&book.flow, put.of, line, name)?;
                Some(set.ready.text[line.start..line.end].to_owned())
            })
            .collect::<Vec<_>>()
    };
    assert_eq!(said(0, "one"), ["From  to 1."]);
    let last = stands_in(&book.flow, &book.pages, "b199")[0].split('.').next().unwrap().parse::<usize>().unwrap();
    assert!(last > 1);
    assert_eq!(said(last - 1, "one"), [format!("From {}, which was before it, to .", last - 1)]);
}

#[test]
fn the_name_of_an_element_that_only_a_box_shows_is_printed_where_the_box_has_its_heading() {
    // As the window hands it over: at no level, and one deep.
    let shown = Section { level: 0, depth: 1, ..told("b", 1, 20) };
    let all = Document { boxed: vec![shown], ..doc(vec![told("a", 1, 100)]) };
    for heading in [false, true] {
        let boxed = element("b", json!({"top": 200, "height": 60, "heading": heading}));
        let d = design(json!({"pages": {"text": {"boxes": {"box": boxed}}}}));
        let book = Book::new(read_in(&all, &d, STYLE), d);
        assert_eq!(in_box(&book.flow, &book.pages[0], "box").contains("Of b"), heading);
        // So also in one that was drawn.
        let d = design(json!({}));
        let said = json!({"carries": {"element": "b"}, "top": 200, "height": 60, "heading": heading});
        let drawn = json!([{"id": "1", "element": "a", "on": "box", "box": "drawn-1", "drawn": true, "said": said}]);
        let nearer = Nearer { adjusted: serde_json::from_value(drawn).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(&all, &d, &nearer, STYLE, None), d);
        assert_eq!(in_box(&book.flow, &book.pages[0], "drawn-1").contains("Of b"), heading, "drawn");
    }
}

/// A header, the number of a page and a text in a box, each an element that is only in boxes, on pages whose boxes say of the text in
/// them what `of_box` has, and what is said within elements. Gives back the document, its design and its pages.
fn of_their_own(of_box: &Value, within: &[(&str, Value)]) -> (Document, Design, Book) {
    let one = |id: &str, blocks: Vec<Block>| Section { blocks, ..beside(id, 1, 0) };
    let boxes = Section { blocks: Vec::new(), ..beside("boxes", 0, 0) };
    let shown = vec![
        boxes,
        one("head", vec![para(vec![field(Says::Title)])]),
        one("folio", vec![para(vec![field(Says::Page)])]),
        one("aside", vec![para(vec![text("One of two.")]), para(vec![text("The other.")])]),
    ];
    let all = Document { title: vec![text("The Sea")], ..with(vec![told("a", 1, 200)], shown) };
    let of = |id: &str, more: Value| {
        let mut said = json!({"style": of_box, "heading": false});
        said.as_object_mut().unwrap().extend(more.as_object().cloned().unwrap());
        element(id, said)
    };
    let d = design(json!({"pages": {"text": {"boxes": {
        "head": of("head", json!({"top": -15, "same": true, "textStyle": "running"})),
        "folio": of("folio", json!({"foot": -15, "same": true, "textStyle": "running"})),
        "aside": of("aside", json!({"outer": -90, "width": 80, "top": 0, "height": 200})),
    }}}}));
    let within = within.iter().map(|(id, said)| ((*id).to_owned(), said.as_object().cloned().unwrap())).collect();
    let nearer = Nearer { within, ..Nearer::default() };
    let book = Book::new(read_whole(&all, &d, &nearer, STYLE, None), d.clone());
    (all, d, book)
}

/// How the first paragraph of an element is, with where it is said.
fn look_of(book: &Book, id: &str) -> LookTold {
    let place = book.flow.read.items.iter().map(|item| &item.place).find(|place| place.element.as_deref() == Some(id));
    let spot = Spot { place: place.unwrap().clone(), at: 0 };
    let asked = Asked { kind: Kind::Text, style: String::new(), spot, letter: false, to: None, cell: None };
    look(book, &asked).unwrap()
}

#[test]
fn what_is_said_within_a_text_in_a_box_holds_over_what_the_box_says() {
    let of_box = json!({"align": "middle", "size": 20});
    let said = |within: &[(&str, Value)], id: &str, name: &str| {
        look_of(&of_their_own(&of_box, within).2, id).look.get(name).cloned().unwrap_or_default()
    };
    let align = |within: &[(&str, Value)], id: &str| said(within, id, "align");
    assert_eq!((align(&[], "head"), align(&[], "aside")), (json!("middle"), json!("middle")));
    // As it is in the design, too, where that says it already of the style.
    let left = json!({"styles/running/align": "start"});
    assert_eq!(
        (align(&[("head", left.clone())], "head"), align(&[("head", left)], "folio")),
        (json!("start"), json!("middle"))
    );
    // What the texts stand in is nearer to them than their boxes, and the nearest of all holds.
    let outer = || json!({"styles/running/align": "outer"});
    let both = [("boxes", outer()), ("folio", json!({"styles/running/align": "end"}))];
    assert_eq!((align(&both, "head"), align(&both, "folio")), (json!("outer"), json!("end")));
    // But what is said there of another style than that of the paragraph is not of it, though that is based on it.
    assert_eq!(align(&[("boxes", json!({"styles/text/align": "outer"}))], "head"), json!("middle"));
    // More is so much more than what the box says, and a part a part of that; in one within another both.
    let more = |by: f64| json!({"styles/text/size": {"by": by}});
    assert_eq!(said(&[("aside", more(2.0))], "aside", "size"), json!(22.0));
    assert_eq!(said(&[("boxes", more(1.0)), ("aside", more(2.0))], "aside", "size"), json!(23.0));
    assert_eq!(said(&[("aside", json!({"styles/text/scale": 0.5}))], "aside", "size"), json!(10.0));
    // Where the box says only how much more, both are of what it is without them, each once.
    let (_, _, book) = of_their_own(&json!({"size": {"by": 3}}), &[("aside", more(2.0))]);
    assert_eq!(look_of(&book, "aside").look["size"], 15.0);
}

/// All that can be said of a text can be said of one in a box, whatever that says of its text, by the element that it is,
/// by the one over it and by the box: so nothing in the panel beside the pages does nothing there but what is told to.
#[test]
fn whatever_is_said_of_a_text_in_a_box_holds_within_it_and_over_it_and_of_the_box() {
    let known = &known()["text"];
    // Two things that can be said of each, which are not the same.
    let two = |name: &str, usual: &Value| match (name, usual) {
        ("tabs", _) => (json!([]), json!([{"at": 30.0}])),
        ("forms", _) => (json!([]), json!(["ss01"])),
        ("borderDash", _) => (json!([]), json!([2.0])),
        ("language", _) => (json!("de"), json!("nb")),
        ("behind" | "ground" | "border" | "borderTop" | "borderBottom" | "borderStart" | "borderEnd", _) => {
            (json!("#123456"), json!("#654321"))
        }
        (_, Value::Null) => (json!(2.0), json!(3.0)),
        (_, Value::Bool(is)) => (json!(is), json!(!is)),
        (_, Value::Number(n)) => {
            (json!(n), n.as_i64().map_or_else(|| json!(n.as_f64().unwrap() + 1.0), |n| json!(n + 1)))
        }
        _ => {
            let options = known["options"][name].as_array();
            let other = options.and_then(|all| all.iter().find(|one| *one != usual)).cloned();
            (usual.clone(), other.unwrap_or_else(|| json!("x")))
        }
    };
    let all: Vec<(&String, (Value, Value))> =
        known["usual"].as_object().unwrap().iter().map(|(name, usual)| (name, two(name, usual))).collect();
    let of_box = Value::Object(all.iter().map(|(name, (one, _))| ((*name).clone(), one.clone())).collect());
    let usual = of_their_own(&of_box, &[]).2;
    for id in ["head", "folio", "aside"] {
        let before = look_of(&usual, id);
        for (name, _) in &all {
            let path = before.paths.get(*name).cloned().unwrap_or_default();
            assert!(path.starts_with(&format!("pages/text/boxes/{id}/style/")), "{name} of {id}: {path}");
        }
        let own = before.path.as_deref().unwrap();
        let within =
            Value::Object(all.iter().map(|(name, (_, other))| (format!("{own}/{name}"), other.clone())).collect());
        for place in [id, "boxes"] {
            let after = look_of(&of_their_own(&of_box, &[(place, within.clone())]).2, id);
            let nothing: Vec<&String> =
                all.iter().map(|(name, _)| *name).filter(|name| after.look[*name] == before.look[*name]).collect();
            // No page begins within a box, and that is told.
            assert_eq!(nothing, ["begins"], "{id} within {place}");
            assert_eq!(after.idle.iter().filter(|name| *name == "begins").count(), 1);
        }
    }
}

/// A page number that stands in the middle where a chapter opens, and at the outer side on the pages after that, is one
/// text: what is said within it holds on all of them.
#[test]
fn what_is_said_within_a_text_that_several_boxes_have_holds_in_each_of_them() {
    let folio = Section { blocks: vec![para(vec![field(Says::Page)])], ..beside("folio", 0, 0) };
    let all = with(vec![told("a", 1, 900)], vec![folio]);
    let number = |align: &str| {
        json!({"boxes": {"number": element("folio", json!({
            "foot": -15, "same": true, "textStyle": "running", "heading": false, "style": {"align": align}
        }))}})
    };
    let d = design(json!({
        "pages": {"text": number("outer"), "opening": number("middle")}, "levels": ["chapter"],
        "uses": {"chapter": {"page": "opening", "then": ["text"]}}
    }));
    let read = |within: Value| {
        let nearer = Nearer { within: serde_json::from_value(within).unwrap(), ..Nearer::default() };
        read_whole(&all, &d, &nearer, STYLE, None)
    };
    let stands = |book: &Book| {
        let look = |n: usize| {
            let map = crate::tell::map::map(book, n);
            let there = map.boxes.iter().find(|of| of.name == "number").unwrap();
            let words = &there.things[0].lines.as_ref().unwrap()[0].words[0];
            let share = (words.0 + words.1 / 2.0 - there.x) / there.width;
            if share < 0.2 {
                "left"
            } else if share > 0.8 {
                "right"
            } else {
                "middle"
            }
        };
        (0..3).map(look).collect::<Vec<_>>()
    };
    let mut book = Book::new(read(json!({})), d.clone());
    assert_eq!(stands(&book), ["middle", "left", "right"]);
    let left = json!({"folio": {"styles/running/align": "start"}});
    assert_eq!(stands(&Book::new(read(left.clone()), d.clone())), ["left"; 3]);
    assert_eq!(stands(&Book::after(read(left.clone()), d.clone(), Some(&book))), ["left"; 3]);
    book.follow(read(left));
    assert_eq!(stands(&book), ["left"; 3]);
    // Of all in that style it is said of the style, once the boxes that say it themselves are let go of: they are told of
    // with such a text, and with the style where the running text has nothing of it.
    let boxes = |design: &Design| {
        let book = Book::new(read_whole(&all, design, &Nearer::default(), STYLE, None), design.clone());
        let of_style = |style: &str| everything(&book, &AskedOf::Kind { style: style.into() }).unwrap().boxes;
        let told = look_of(&book, "folio").boxes;
        assert_eq!((of_style("running"), of_style("text")), (told.clone(), BTreeMap::new()));
        (told.into_iter().collect::<Vec<_>>(), stands(&book))
    };
    let of = |says: &[&str]| {
        let paths = ["pages/opening/boxes/number/style", "pages/text/boxes/number/style"];
        paths.map(|path| (path.to_owned(), says.iter().map(|&says| says.to_owned()).collect::<Vec<_>>())).to_vec()
    };
    assert_eq!(boxes(&d), (of(&["align"]), vec!["middle", "left", "right"]));
    // One that is on the left pages alone is among them.
    let mut facing = d.clone();
    let said = json!({"foot": -30, "same": true, "textStyle": "running", "onFacing": "left", "style": {"size": 7}});
    facing.pages.get_mut("text").unwrap()["boxes"]["facing"] = element("folio", said);
    let path = "pages/text/boxes/facing/style".to_owned();
    assert!(boxes(&facing).0.contains(&(path, vec!["size".to_owned()])));
    let mut all_left = d;
    all_left.styles.insert("running".into(), json!({"align": "start"}).as_object().cloned().unwrap());
    for name in ["text", "opening"] {
        all_left.pages.get_mut(name).unwrap()["boxes"]["number"]["style"]["align"] = Value::Null;
    }
    assert_eq!(boxes(&all_left), (of(&[]), vec!["left"; 3]));
}
