//! Where the letters stand that are written in, and which is nearest a point.

use serde_json::{Value, json};

use super::letters::{LettersLine, first_in, letters, nearest};
use super::map::find;
use crate::laid_tests::{doc, element, told};
use crate::page_tests::{STYLE, design};
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::reading::{Place, Step};
use crate::read::reading_tests::{read_in, read_whole};
use crate::set::book::Book;
use crate::set::source::Spot;
use glaukopis_document::fixtures::{field, para, text};
use glaukopis_document::{Block, BreakKind, Document, Says, Section};

fn of(doc: &Document, design: &Design) -> Book {
    Book::new(read_in(doc, design, STYLE), design.clone())
}

fn at(element: &str, block: u32) -> Place {
    Place { element: Some(element.into()), steps: vec![Step::Block(block)] }
}

fn offsets(line: &LettersLine) -> Vec<u32> {
    line.stops.iter().map(|stop| stop.0).collect()
}

#[test]
fn every_letter_of_a_paragraph_has_its_place_on_its_line_and_the_nearest_to_that_is_it() {
    let mut all = doc(vec![told("a", 1, 300)]);
    all.sections[0].blocks.push(para(vec![text("Fifty fi"), field(Says::Pages), text(".")]));
    all.sections[0].blocks.push(para(vec![text("of שלום here.")]));
    let book = of(&all, &design(json!({"pages": {"text": {"boxes": {"text": {"columns": 2}}}}})));
    // Every place of the text is on some line once, in its order, and the lines follow each other over columns and pages.
    let lines = letters(&book, &at("a", 4), 1);
    assert!(lines.len() > 3);
    let all_of: Vec<u32> = lines.iter().flat_map(offsets).collect();
    assert!(all_of.windows(2).all(|two| two[0] <= two[1] && two[1] - two[0] <= 2), "{all_of:?}");
    // Each is where the word is that has it, and is nearest its own place.
    for line in &lines {
        for &(letter, x) in &line.stops[..line.stops.len() - 1] {
            let spot = Spot { place: at("a", 4), at: letter };
            let word = find(&book, &spot, 1).unwrap();
            assert!((word.page, true) == (line.page, x > word.x - 0.1 && x < word.x + word.width + 6.0));
            let there = nearest(&book, line.page, (x + 0.1, line.y + 2.0)).unwrap();
            assert_eq!(there.spot, spot);
        }
    }
    // Letters drawn as one each have a part, a field is one letter, and what is written from the right is read from there.
    let alone = |block: u32| {
        let [line] = &letters(&book, &at("a", block), 1)[..] else { panic!("it is one line") };
        line.stops.clone()
    };
    let rises = |stops: &[(u32, f64)]| stops.windows(2).all(|two| two[0].1 < two[1].1);
    let first = alone(5);
    assert!(first.iter().map(|stop| stop.0).eq(0..=10) && rises(&first), "{first:?}");
    let mixed = alone(6);
    assert!(rises(&mixed[..3]) && rises(&mixed[8..]) && !mixed[3..7].windows(2).any(rises), "{mixed:?}");
}

#[test]
fn a_box_that_is_turned_and_one_that_is_the_same_on_every_page_have_their_letters_where_they_are_seen() {
    let boxes = json!({
        "turned": element("t", json!({"top": 100, "height": 60, "outer": -90, "width": 80, "turn": 90, "heading": false})),
        "head": element("h", json!({"top": -20, "same": true, "heading": false}))
    });
    let mut all = doc(vec![told("a", 1, 500), told("t", 1, 6)]);
    let header = Section { level: 0, ..told("h", 1, 3) };
    all.boxed = vec![header];
    let book = of(&all, &design(json!({"pages": {"text": {"boxes": boxes}}})));
    let turned = letters(&book, &at("t", 0), 1);
    let [(x, y, turn)] = turned[0].turns[..] else { panic!("{turned:?}") };
    let (_, first) = turned[0].stops[0];
    // A quarter to the right: what is at the left of its middle is over it.
    let seen = (x - (turned[0].y + 3.0 - y), y + (first + 0.5 - x));
    assert_eq!((turn, nearest(&book, 1, seen).unwrap().spot), (90.0, Spot { place: at("t", 0), at: 0 }));
    // The header is written in on the page that it is seen on.
    let head = letters(&book, &at("h", 0), 2);
    assert_eq!((head.len(), head[0].page, &*head[0].of), (1, 2, "head"));
    let there = nearest(&book, 2, (head[0].stops[3].1, head[0].y + 1.0)).unwrap();
    assert_eq!(there.spot, Spot { place: at("h", 0), at: head[0].stops[3].0 });
}

#[test]
fn a_paragraph_with_nothing_in_it_has_its_line_while_it_is_written_in_and_a_box_without_text_a_place() {
    let mut all = doc(vec![told("a", 1, 100)]);
    all.sections[0].blocks.insert(1, para(vec![]));
    let boxes = json!({"new": {"carries": "nothing", "empty": true, "outer": -90, "width": 80, "top": 30, "height": 50, "inset": 4}});
    let d = design(json!({"pages": {"text": {"boxes": boxes}}}));
    let without = of(&all, &d);
    assert!(letters(&without, &at("a", 1), 1).is_empty());
    let nearer = Nearer { writes: Some(at("a", 1)), ..Nearer::default() };
    let book = Book::new(read_whole(&all, &d, &nearer, STYLE, None), d.clone());
    let [line] = &letters(&book, &at("a", 1), 1)[..] else { panic!("it has one line") };
    assert_eq!(offsets(line), [0]);
    let (before, after) = (letters(&book, &at("a", 0), 1), letters(&book, &at("a", 2), 1));
    assert!(before.last().unwrap().base < line.base && line.base < after[0].base);
    assert!(nearest(&book, 1, (line.x + 5.0, line.y + 2.0)).is_some_and(|there| there.spot.place == at("a", 1)));
    // The first letter in a box stands within its edges.
    let first = first_in(&book, 1, "new").unwrap();
    assert_eq!((first.y, first.stops.len()), (54.0, 1));
    assert_eq!(first_in(&book, 1, "there is none"), None);
}

#[test]
fn an_image_out_of_its_line_goes_with_the_text_before_it_or_with_that_after_it() {
    // The text before it ends a page.
    let words = |n: usize| para(vec![text(&(0..n).map(|k| format!("w{k}")).collect::<Vec<_>>().join(" "))]);
    let image: Block = serde_json::from_value(json!({"kind": "figure", "id": "i", "file": "00"})).unwrap();
    let mut before = doc(vec![told("a", 1, 0)]);
    before.sections[0].blocks = vec![words(150), Block::Break { what: BreakKind::Page }, image, words(50)];
    let d = design(json!({}));
    let on = |with: Option<&str>| {
        let mut said = json!({"carries": {"figure": "i"}, "top": 0, "outer": 0, "width": 60, "away": 6});
        if let Some(with) = with {
            said["with"] = json!(with);
        }
        let one: Value = json!({"id": "1", "element": "a", "on": "box", "box": "image", "drawn": true, "said": said});
        let nearer = Nearer { adjusted: serde_json::from_value(json!([one])).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(&before, &d, &nearer, STYLE, None), d.clone());
        let has = |page: &&crate::set::paging::Page| page.boxes.iter().any(|of| &*of.name == "image");
        book.pages.iter().filter(has).map(|page| page.number).collect::<Vec<_>>()
    };
    assert_eq!((on(None), on(Some("before")), on(Some("after"))), (vec![1], vec![1], vec![2]));
}
