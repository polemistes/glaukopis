//! What is told of each page: what was adjusted by hand and acts on it, a box
//! that is full, and a rule that something adjusted has a page break.

use std::time::Instant;

use serde_json::{Value, json};

use super::on_pages::{Rule, tell};
use super::told::{PagesMade, Trouble, told};
use crate::laid_tests::{doc, told as words};
use crate::page_tests::{design, in_box};
use crate::read::adjusting::Nearer;
use crate::read::adjusting_tests::{adjusted, made};
use crate::read::reading::{Place, Step};
use crate::read::reading_tests::section;
use crate::set::book::Book;
use crate::set::flow::{Of, Stands};
use crate::set::flow_tests::{chapter, small};
use crate::set::keeping::Why;
use glaukopis_document::Document;

/// What is told of the pages of a book, with what acts on each.
fn telling(book: &Book, nearer: &Nearer) -> PagesMade {
    let mut made = told(book, &[]);
    tell(&mut made, book, &nearer.adjusted);
    made
}

/// The pages, counted from 1, that an adjustment acts on.
fn acts_on(made: &PagesMade, id: &str) -> Vec<usize> {
    let has = |(_, page): &(usize, &super::told::PageOf)| page.adjusted.iter().any(|one| one == id);
    made.pages.iter().enumerate().filter(has).map(|(n, _)| n + 1).collect()
}

/// The page on which some words stand, counted from 1.
fn page_of(book: &Book, word: &str) -> usize {
    let has =
        |n: &usize| book.pages[*n].boxes.iter().any(|of| in_box(&book.flow, &book.pages[*n], &of.name).contains(word));
    (0..book.pages.len()).find(has).map(|n| n + 1).unwrap_or_else(|| panic!("{word} stands nowhere"))
}

fn three() -> Document {
    doc(vec![words("a", 1, 400), words("b", 1, 9), words("c", 1, 200)])
}

/// A place in the text of an element: its paragraph, and how far into it.
fn at(block: u32, at: u32) -> Value {
    json!({"steps": [{"block": block}], "at": at})
}

fn one(id: &str, element: &str, on: &str, from: Value, to: Option<Value>, said: Value) -> Value {
    let mut out = json!({"id": id, "element": element, "on": on, "from": from, "said": said});
    if let Some(to) = to {
        out["to"] = to;
    }
    out
}

#[test]
fn what_was_said_of_a_text_acts_on_the_pages_where_that_stands() {
    let d = design(json!({}));
    let all = adjusted(json!([
        // Some words of the sixth paragraph of the first element, whose first word is a300.
        one("words", "a", "words", at(5, 0), Some(at(5, 4)), json!({"size": 12})),
        // The space after it.
        one("space", "a", "space", at(5, 4), None, json!({"width": 4})),
        // The first paragraph, and the second to the fourth.
        one("first", "a", "paragraph", at(0, 0), None, json!({"size": 11})),
        one("more", "a", "paragraph", at(1, 0), Some(at(3, 9)), json!({"size": {"by": 1}})),
        // A line that was asked of in other words than stand there sleeps, and acts nowhere.
        json!({
            "id": "asleep", "element": "a", "on": "line", "from": at(5, 0), "to": at(5, 30),
            "said": {"spaces": {"over": 0.2}},
            "asked": {"words": "nothing of the kind", "width": 220, "font": "Literata", "size": 10}
        }),
        // Of an element that is not there.
        one("gone", "x", "words", at(0, 0), Some(at(0, 4)), json!({"size": 12})),
    ]));
    let book = made(&three(), &d, &all);
    let made = telling(&book, &all);
    let page = page_of(&book, "a300 ");
    assert!(page > 1);
    assert_eq!(acts_on(&made, "words"), [page]);
    assert_eq!(acts_on(&made, "space"), [page]);
    assert_eq!(acts_on(&made, "first"), [1]);
    let (from, to) = (page_of(&book, "a60 "), page_of(&book, "a239"));
    assert_eq!(acts_on(&made, "more"), (from..=to).collect::<Vec<_>>());
    assert!(acts_on(&made, "asleep").is_empty() && made.asleep.contains(&"asleep".to_owned()));
    assert!(acts_on(&made, "gone").is_empty());
    // In the order they were said in, each once.
    assert_eq!(made.pages[page - 1].adjusted.iter().filter(|id| *id == "words").count(), 1);
}

#[test]
fn each_half_of_a_tie_acts_on_the_page_where_its_word_stands() {
    let d = design(json!({}));
    let tie = |id: &str, element: &str, with: &str, from: Value, to: Value| {
        one(id, element, "tie", from, Some(to), json!({"tie": "t", "with": with}))
    };
    // A word of the first element far into it, tied to the first word of the third.
    let all = adjusted(json!([tie("here", "a", "c", at(5, 0), at(5, 4)), tie("there", "c", "a", at(0, 0), at(0, 2))]));
    let book = made(&three(), &d, &all);
    let made = telling(&book, &all);
    assert_eq!(acts_on(&made, "here"), [page_of(&book, "a300 ")]);
    assert_eq!(acts_on(&made, "there"), [page_of(&book, "c0 ")]);
}

#[test]
fn what_was_said_of_a_page_or_a_box_drawn_on_it_acts_on_that_page_alone() {
    let d = design(json!({}));
    let drawn = json!({
        "id": "drawn", "element": "a", "on": "box", "box": "drawn", "drawn": true, "from": at(5, 0),
        "said": {"carries": "nothing", "empty": true, "outer": -90, "width": 80, "top": 0, "height": 40}
    });
    let all = adjusted(json!([one("page", "a", "page", at(5, 0), None, json!({"top": 40})), drawn]));
    let book = made(&three(), &d, &all);
    let made = telling(&book, &all);
    let page = page_of(&book, "a300 ");
    assert_eq!(acts_on(&made, "page"), [page]);
    assert_eq!(acts_on(&made, "drawn"), [page]);
    // Nothing is told where nothing is adjusted.
    let plain = made_plain(&book);
    assert!(plain.pages.iter().all(|page| page.adjusted.is_empty()));
}

#[test]
fn what_goes_with_a_letter_is_not_of_the_page_that_the_letter_is_moved_from_by_another_box() {
    let d = design(json!({}));
    let drawn = |id: &str, letter: u32, said: Value| {
        json!({
            "id": id, "element": "a", "on": "box", "box": id, "drawn": true, "from": at(letter, 0),
            "said": said
        })
    };
    // A box that the text goes round, high enough to move the fourth paragraph to the next page; and one over the
    // text, that goes with a letter of that paragraph.
    let high = drawn(
        "high",
        0,
        json!({"empty": true, "carries": "nothing", "inner": 0, "outer": 0, "top": 60, "height": 420, "order": 1, "away": 4}),
    );
    let over = drawn(
        "over",
        3,
        json!({"empty": true, "carries": "nothing", "outer": -90, "width": 80, "top": 0, "height": 40}),
    );
    let on = |all: Vec<Value>| {
        let all = adjusted(Value::Array(all));
        let book = made(&three(), &d, &all);
        let told = telling(&book, &all);
        (page_of(&book, "a180 "), acts_on(&told, "over"))
    };
    assert_eq!(on(vec![over.clone()]), (1, vec![1]));
    assert_eq!(on(vec![high, over]), (2, vec![2]));
}

#[test]
fn a_box_that_is_full_tells_what_it_contains_and_how_many_lines_are_left_over() {
    let d = design(json!({}));
    let drawn = json!({
        "id": "small", "element": "a", "on": "box", "box": "small", "drawn": true, "from": at(1, 0),
        "said": {"carries": {"element": "c"}, "outer": -90, "width": 80, "top": 0, "height": 40,
                 "style": {"size": 8, "lineSpacing": 10}}
    });
    let all = adjusted(json!([drawn]));
    let book = made(&three(), &d, &all);
    let made = telling(&book, &all);
    let over: Vec<_> = made
        .trouble
        .iter()
        .filter_map(|t| match t {
            Trouble::Over { name, contains, lines, others, .. } => Some((name, contains, *lines, *others)),
            _ => None,
        })
        .collect();
    let [(name, contains, lines, others)] = over.as_slice() else { panic!("{:?}", made.trouble) };
    assert_eq!((name.as_str(), contains.as_deref()), ("small", Some("c")));
    // Two hundred words, a few lines of which have room.
    assert!(*lines > 20, "{lines}");
    assert_eq!(*others, 0);
    assert_eq!(acts_on(&made, "small"), [page_of(&book, "a60 ")]);
}

/// A page with so little room that only the name of an element has room on it: the name stands alone.
#[test]
fn a_heading_left_alone_by_what_was_said_of_its_page_is_told_with_its_place_and_the_room_it_wants() {
    let d = design(json!({"uses": {"level-1": {"begins": "page"}}}));
    let all =
        adjusted(json!([one("low", "c", "page", json!({"steps": ["name"], "at": 0}), None, json!({"foot": 296}))]));
    let book = made(&three(), &d, &all);
    let made = telling(&book, &all);
    let page = page_of(&book, "Of c");
    assert_eq!(acts_on(&made, "low"), [page]);
    // Of the rules broken near what was adjusted; the last page of a, with two lines, is told of too, wherever it is.
    let near = |t: &&Trouble| matches!(t, Trouble::Broken { rule, .. } if *rule != Rule::End);
    let broken: Vec<_> = made.trouble.iter().filter(near).collect();
    let [Trouble::Broken { page: at, rule, place, room }] = broken.as_slice() else { panic!("{:?}", made.trouble) };
    assert_eq!((*at, *rule), (page, Rule::Heading));
    assert_eq!(*place, Place { element: Some("c".into()), steps: vec![Step::Name] });
    assert!(room.is_some_and(|room| room > 10.0), "{room:?}");
    // Without it the page keeps the rule, and nothing is told.
    let plain = made_plain(&made_of_plain(&d));
    assert!(!plain.trouble.iter().any(|t| near(&t)));
}

fn made_of_plain(d: &crate::read::design::Design) -> Book {
    made(&three(), d, &Nearer::default())
}

fn made_plain(book: &Book) -> PagesMade {
    telling(book, &Nearer::default())
}

/// Told at every making: of a book of some six hundred pages with adjustments all through, how long it takes.
#[test]
fn what_acts_on_each_page_of_a_long_book_is_told_at_once() {
    let d = small(220.0, 300.0, json!({"heading-1": {"begins": "page"}}));
    let sections: Vec<_> = (0..60).map(|n| section(&format!("e{n}"), 1, &format!("Part {n}"), chapter(n))).collect();
    let document = doc(sections);
    let mut said = Vec::new();
    for n in 0..60 {
        let element = format!("e{n}");
        said.push(one(&format!("w{n}"), &element, "words", at(3, 0), Some(at(3, 8)), json!({"size": 11})));
        said.push(one(&format!("p{n}"), &element, "paragraph", at(5, 0), Some(at(9, 0)), json!({"before": 4})));
        said.push(one(&format!("g{n}"), &element, "page", at(12, 0), None, json!({"top": 24})));
    }
    let all = adjusted(Value::Array(said));
    let book = made(&document, &d, &all);
    let begun = Instant::now();
    let made = telling(&book, &all);
    let took = begun.elapsed();
    eprintln!("{} pages, {} adjusted: told in {took:?}", made.pages.len(), all.adjusted.len());
    assert!(made.pages.len() > 400, "{}", made.pages.len());
    assert!((0..60).all(|n| !acts_on(&made, &format!("w{n}")).is_empty()));
    assert!((0..60).all(|n| acts_on(&made, &format!("g{n}")).len() == 1));
    // A thousandth of a second a page, also as the tests are built, which is many times slower.
    assert!(took.as_secs_f64() < made.pages.len() as f64 / 1000.0, "{took:?}");
}

/// The running lines of a page, of its paragraphs.
fn lines_on(page: &crate::set::paging::Page) -> usize {
    let things = page.text().flat_map(|piece| &piece.filled.things);
    things.filter(|put| matches!(put.of, Of::Item(_)) && matches!(put.what, Stands::Line(_))).count()
}

/// Of a book, the pages counted from 1 that end a division begun on a page before them with some lines, fewer than so many.
fn alone(book: &Book, least: usize) -> Vec<usize> {
    let (flow, pages) = (&book.flow, &book.pages);
    let last = |n: usize| flow.page_begins(&pages[n].next.at) && !flow.page_begins(&pages[n - 1].next.at);
    let few = |n: usize| (1..least).contains(&lines_on(&pages[n]));
    (1..pages.len()).filter(|&n| last(n) && few(n)).map(|n| n + 1).collect()
}

/// The rules broken, by their pages, of what is told.
fn broken_by(made: &PagesMade, rule: Rule) -> Vec<usize> {
    let of = |t: &Trouble| match t {
        Trouble::Broken { page, rule: r, .. } if *r == rule => Some(*page),
        _ => None,
    };
    made.trouble.iter().filter_map(of).collect()
}

/// Where nothing on the page before can give, a division ends with fewer lines on a page than may stand alone there,
/// and that is told of the page, at the first of them, though nothing is adjusted by hand.
#[test]
fn a_division_that_ends_with_fewer_lines_alone_than_it_may_is_told_where_nothing_is_adjusted() {
    let (mut told, mut tried) = (0, 0);
    for (width, height) in (0..24).map(|n| (280 + n * 3, 380 + (n * 37) % 140)) {
        // Not justified, no paragraph can be given a line more or fewer.
        let styles = json!({"heading-1": {"begins": "page"}, "text": {"endLines": 4, "align": "start"}});
        let d = small(f64::from(width), f64::from(height), styles);
        let book = made(&crate::set::book_tests::chapters(4), &d, &Nearer::default());
        let made = telling(&book, &Nearer::default());
        let alone = alone(&book, 4);
        assert_eq!(broken_by(&made, Rule::End), alone, "at {width} by {height}");
        for page in &alone {
            let Some(Trouble::Broken { place, room, .. }) =
                made.trouble.iter().find(|t| matches!(t, Trouble::Broken { page: p, .. } if p == page))
            else {
                unreachable!()
            };
            assert_eq!(place.element, book.flow.read.items[book.pages[page - 2].next.at.item].place.element);
            assert!(room.is_some_and(|room| room > 0.0));
        }
        told += alone.len();
        tried += 1;
    }
    eprintln!("of {tried} books, {told} pages told of with fewer lines alone than may stand there");
    assert!(told > 0);
}

/// Of long books (`tests/books/`), with nothing adjusted: how often each rule of how pages end is broken where it is
/// now told, everywhere, and that telling of it costs no time that is felt.
#[test]
fn in_a_long_book_the_rules_broken_are_counted_and_told_at_once() {
    let pride = || Some((crate::read::reading_tests::book("pride.txt", "en")?, crate::set::flow_tests::novel()));
    for (name, of) in [("gibbon.txt", crate::set::feet_tests::gibbon()), ("pride.txt", pride())] {
        let Some((doc, design)) = of else { continue };
        for least in [3usize, 1, 5] {
            let mut design = design.clone();
            design.styles.entry("text".into()).or_default().insert("endLines".into(), least.into());
            let read =
                crate::read::reading_tests::read_whole(&doc, &design, &Nearer::default(), "chicago-author-date", None);
            let begun = Instant::now();
            let book = Book::new(read, design.clone());
            let making = begun.elapsed();
            let mut made = told(&book, &[]);
            let begun = Instant::now();
            tell(&mut made, &book, &[]);
            let telling = begun.elapsed();
            let ([foot, head, end], fewer) =
                ([Rule::Foot, Rule::Head, Rule::End].map(|rule| broken_by(&made, rule).len()), alone(&book, 3).len());
            let mended = book.pages.iter().filter(|p| p.given.iter().any(|(.., why)| *why == Why::End)).count();
            let tried = book.pages.iter().filter(|p| p.aimed.is_some()).count();
            eprintln!(
                "{name}, {least} lines alone at the end: {} pages made in {making:?}, told in {telling:?}; \
                 broken at the foot {foot}, at the head {head}, at the end {end}; \
                 {mended} of {tried} pages tried made to end otherwise, {fewer} divisions end with fewer than three lines alone",
                book.pages.len()
            );
            assert!(broken_by(&made, Rule::Heading).is_empty() && broken_by(&made, Rule::Later).is_empty());
            assert!(telling.as_secs_f64() < book.pages.len() as f64 / 1000.0, "{telling:?}");
        }
    }
}
