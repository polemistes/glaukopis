//! Boxes that are drawn on single pages, which no design has, and what they name.

use serde_json::{Value, json};

use super::laid_tests::{doc, stands_in, the, told};
use super::page_tests::{STYLE, design, in_box, nothing_past_a_box};
use crate::read::adjusting_tests::{adjusted, made, maps};
use crate::read::reading::{Item, What};
use crate::read::reading_tests::{read_whole, section, with_boxed};
use crate::set::book::Book;
use glaukopis_document::Document;

/// A box that was drawn, kept by an element: by a letter of that where a paragraph of it is said, and else with what it names.
fn drawn(name: &str, element: &str, block: Option<u32>, mut said: Value) -> Value {
    said.as_object_mut().unwrap().entry("style").or_insert_with(|| json!({"size": 8, "lineSpacing": 10}));
    let mut one = json!({"id": name, "element": element, "on": "box", "box": name, "drawn": true, "said": said});
    if let Some(block) = block {
        one["from"] = json!({"steps": [{"block": block}], "at": 0});
    }
    one
}

/// At the side of the text, so far down and so high.
fn beside(carries: Value, top: f64, height: f64) -> Value {
    json!({"carries": carries, "heading": true, "outer": -90, "width": 80, "top": top, "height": height})
}

fn three() -> Document {
    doc(vec![told("a", 1, 400), told("b", 1, 9), told("c", 1, 200)])
}

/// The page on which some words stand, counted from 1.
fn page_of(book: &Book, word: &str) -> usize {
    let has =
        |n: &usize| book.pages[*n].boxes.iter().any(|of| in_box(&book.flow, &book.pages[*n], &of.name).contains(word));
    (0..book.pages.len()).find(has).map(|n| n + 1).unwrap_or_else(|| panic!("{word} stands nowhere"))
}

#[test]
fn a_box_that_is_drawn_stands_on_the_page_of_its_letter_with_what_it_names() {
    let d = design(json!({}));
    // By the sixth paragraph of the first element, whose first word is a300.
    let said = beside(json!({"element": "b"}), 0.0, 120.0);
    let book = made(&three(), &d, &adjusted(json!([drawn("x", "a", Some(5), said)])));
    let page = page_of(&book, "a300 ");
    assert!(page > 1, "the letter stands on a later page than the first");
    assert_eq!(stands_in(&book.flow, &book.pages, "b1"), [format!("{page}.x")]);
    assert!(in_box(&book.flow, &book.pages[page - 1], "x").starts_with("Of b b0"));
    // It is on no other page, and the text goes on without what it names.
    let with: Vec<usize> =
        book.pages.iter().filter(|p| p.boxes.iter().any(|b| &*b.name == "x")).map(|p| p.number).collect();
    assert_eq!(with, [page]);
    let text: String = book.pages.iter().map(|page| in_box(&book.flow, page, "text")).collect::<Vec<_>>().join(" ");
    assert!(text.contains("a399 Of c c0") && !text.contains("Of b"), "{text}");
    // The map says that it was drawn there, and where it would be said for all pages like this.
    let map = &maps(&book)[page - 1];
    let there = map.boxes.iter().find(|of| of.name == "x").unwrap();
    assert!(there.drawn && there.said.as_deref() == Some("b"));
    assert_eq!(there.path.as_deref(), Some("pages/text/boxes/x"));
    assert!(map.boxes.iter().filter(|of| of.name != "x").all(|of| !of.drawn));
}

#[test]
fn one_without_a_letter_stands_where_the_text_comes_to_what_it_names() {
    let d = design(json!({}));
    let said = beside(json!({"element": "b"}), 0.0, 120.0);
    let book = made(&three(), &d, &adjusted(json!([drawn("x", "b", None, said.clone())])));
    // The second element was written between the first and the third.
    let page = page_of(&book, "a399");
    assert_eq!(stands_in(&book.flow, &book.pages, "b1"), [format!("{page}.x")]);
    // So does one whose letter is in what it names itself.
    let within = made(&three(), &d, &adjusted(json!([drawn("x", "b", Some(0), said)])));
    assert_eq!(stands_in(&within.flow, &within.pages, "b1"), [format!("{page}.x")]);
    // Something written before it moves the box with it, and nothing is said of the page before.
    let mut longer = three();
    longer.sections[0] = told("a", 1, 900);
    let said = beside(json!({"element": "b"}), 0.0, 120.0);
    let later = made(&longer, &d, &adjusted(json!([drawn("x", "b", None, said)])));
    let there = page_of(&later, "a899");
    assert!(there > page);
    assert_eq!(stands_in(&later.flow, &later.pages, "b1"), [format!("{there}.x")]);
}

#[test]
fn a_poster_is_made_of_elements_that_each_have_a_box() {
    let d = design(json!({}));
    let all = doc(vec![told("a", 1, 12), told("b", 1, 9), told("c", 1, 14)]);
    let place = |id: &str, top: f64| {
        let said = json!({"carries": {"element": id}, "inner": 10, "width": 150, "top": top, "height": 70});
        drawn(&format!("of-{id}"), id, None, said)
    };
    let book = made(&all, &d, &adjusted(json!([place("a", 0.0), place("b", 90.0), place("c", 180.0)])));
    assert_eq!(book.pages.len(), 1);
    for id in ["a", "b", "c"] {
        assert_eq!(stands_in(&book.flow, &book.pages, &format!("{id}1")), [format!("1.of-{id}")]);
        assert_eq!(the(&book.pages[0], &format!("of-{id}")).room.height, 70.0);
    }
    assert_eq!(in_box(&book.flow, &book.pages[0], "text"), "");
    // One that is drawn by a letter of another of them is found when that has come to the page.
    let said = json!({"carries": "nothing", "inner": 170, "width": 20, "top": 0, "height": 20, "ground": "#ddeeff"});
    let more = json!([place("a", 0.0), place("b", 90.0), place("c", 180.0), drawn("mark", "b", Some(0), said)]);
    let book = made(&all, &d, &adjusted(more));
    assert_eq!(book.pages.len(), 1);
    assert_eq!(the(&book.pages[0], "mark").room.width, 20.0);
}

#[test]
fn one_that_names_nothing_and_has_no_letter_stands_where_the_text_comes_to_what_keeps_it() {
    let d = design(json!({}));
    let said = || json!({"carries": "nothing", "outer": -90, "width": 80, "top": 0, "height": 40, "empty": true});
    let book = made(&three(), &d, &adjusted(json!([drawn("x", "c", None, said())])));
    let with: Vec<usize> =
        book.pages.iter().filter(|p| p.boxes.iter().any(|b| &*b.name == "x")).map(|p| p.number).collect();
    assert_eq!(with, [page_of(&book, "Of c")]);
    // Also in a document with nothing in it, and by an element with nothing in it at the end of one.
    let nothing = doc(vec![section("top", 1, "", vec![])]);
    let book = made(&nothing, &d, &adjusted(json!([drawn("x", "top", None, said())])));
    assert_eq!((book.pages.len(), the(&book.pages[0], "x").room.height), (1, 40.0));
    // One that the document keeps, whose top is no element of the row, stands on the first page.
    let book = made(&three(), &d, &adjusted(json!([drawn("x", "the-document", None, said())])));
    assert_eq!(the(&book.pages[0], "x").room.height, 40.0);
    let all = doc(vec![told("a", 1, 400), section("last", 1, "", vec![])]);
    let book = made(&all, &d, &adjusted(json!([drawn("x", "last", None, said())])));
    let with: Vec<usize> =
        book.pages.iter().filter(|p| p.boxes.iter().any(|b| &*b.name == "x")).map(|p| p.number).collect();
    assert_eq!(with, [book.pages.len()]);
}

#[test]
fn one_that_is_drawn_where_nothing_is_written_is_there_at_once() {
    let d = design(json!({}));
    let read = |all: Value| read_whole(&doc(vec![]), &d, &adjusted(all), STYLE, None);
    let boxes = |book: &Book| -> Vec<Vec<String>> {
        book.pages.iter().map(|page| page.boxes.iter().map(|of| of.name.to_string()).collect()).collect()
    };
    let shape = json!({"carries": "nothing", "outer": -90, "width": 80, "top": 0, "height": 40, "ground": "#cccccc", "empty": true});
    let mut book = Book::new(read(json!([])), d.clone());
    assert_eq!(boxes(&book), [["text"]]);
    book.follow(read(json!([drawn("shape", "whole", None, shape.clone())])));
    assert_eq!(boxes(&book), [["shape", "text"]]);
    book.follow(read(json!([])));
    assert_eq!(boxes(&book), [["text"]]);
    // So also where something stands in a box alone, or in none.
    let all = with_boxed(&doc(vec![]), &[("b", "in no box"), ("c", "in a box")]);
    let d = design(json!({"pages": {"text": {"boxes": {"title": {"carries": {"element": "c"}, "top": 90}}}}}));
    let read = |all_of: Value| read_whole(&all, &d, &adjusted(all_of), STYLE, None);
    let mut book = Book::new(read(json!([])), d.clone());
    book.follow(read(json!([drawn("shape", "whole", None, shape)])));
    assert_eq!(boxes(&book), [["shape", "text", "title"]]);
}

#[test]
fn the_text_in_a_box_is_of_the_style_that_the_box_says() {
    let mut d = design(json!({}));
    d.styles.insert("quote".into(), serde_json::from_value(json!({"italic": true, "size": 12})).unwrap());
    let said = |more: Value| {
        let mut said = beside(json!({"element": "b"}), 0.0, 200.0);
        said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        adjusted(json!([drawn("x", "b", None, said)]))
    };
    let styles = |book: &Book| -> Vec<(String, f64)> {
        let texts = book.flow.read.items.iter().filter(|item| item.place.element.as_deref() == Some("b"));
        let size = |item: &Item| match &item.what {
            What::Text(text) => text.ready.look.size,
            _ => 0.0,
        };
        texts.map(|item| (item.style.clone(), size(item))).collect()
    };
    let plain = made(&three(), &d, &said(json!({"style": {}})));
    assert_eq!(styles(&plain), [("heading-1".to_owned(), 14.0), ("text".to_owned(), 10.0)]);
    // Its paragraphs are of that style, and its name is as it was; what the box says of the letters besides holds over it.
    let quoted = made(&three(), &d, &said(json!({"textStyle": "quote", "style": {}})));
    assert_eq!(styles(&quoted), [("heading-1".to_owned(), 14.0), ("quote".to_owned(), 12.0)]);
    let smaller = made(&three(), &d, &said(json!({"textStyle": "quote", "style": {"size": 9}})));
    assert_eq!(styles(&smaller)[1], ("quote".to_owned(), 9.0));
    // So does a box of a design.
    let boxes = json!({"x": {"carries": {"element": "b"}, "heading": true, "textStyle": "quote", "outer": -90, "width": 80, "top": 0}});
    let mut laid =
        design(json!({"pages": {"first": {"boxes": boxes}}, "uses": {"all": {"page": "first", "then": ["text"]}}}));
    laid.styles.insert("quote".into(), serde_json::from_value(json!({"italic": true, "size": 12})).unwrap());
    assert_eq!(styles(&made(&three(), &laid, &adjusted(json!([]))))[1], ("quote".to_owned(), 12.0));
}

#[test]
fn what_has_no_room_goes_on_in_the_next_box_that_is_drawn_for_it() {
    let d = design(json!({}));
    let all = doc(vec![told("a", 1, 600), told("b", 1, 80), told("c", 1, 50)]);
    let first = drawn("one", "a", Some(1), beside(json!({"element": "b"}), 0.0, 60.0));
    let second = drawn("two", "a", Some(8), beside(json!({"element": "b"}), 40.0, 250.0));
    let book = made(&all, &d, &adjusted(json!([first.clone(), second])));
    let (begins, goes_on) = (page_of(&book, "a60 "), page_of(&book, "a480 "));
    assert!(goes_on > begins);
    assert_eq!(stands_in(&book.flow, &book.pages, "b0 "), [format!("{begins}.one")]);
    assert_eq!(stands_in(&book.flow, &book.pages, "b79"), [format!("{goes_on}.two")]);
    assert!(!the(&book.pages[begins - 1], "one").over);
    // A box drawn beside the first, which is kept by what it names, stands where that begins: the next has what is left.
    let beside_it = drawn("more", "b", None, beside(json!({"element": "b"}), 100.0, 40.0));
    let book = made(&all, &d, &adjusted(json!([first.clone(), beside_it, second.clone()])));
    let words = |name: &str| in_box(&book.flow, &book.pages[begins - 1], name);
    // On a page the text goes through its boxes in the order in which they lie, here by their names.
    assert!(words("more").starts_with("Of b b0") && words("one").starts_with('b'), "{}", words("one"));
    assert_eq!(stands_in(&book.flow, &book.pages, "b79"), [format!("{goes_on}.two")]);
    // With one box alone what has no room is left out, and the box says that it is too much, and how much.
    let book = made(&all, &d, &adjusted(json!([first])));
    assert!(stands_in(&book.flow, &book.pages, "b79").is_empty());
    let one = the(&book.pages[begins - 1], "one");
    assert!(one.over && one.left.lines > 5, "{:?}", one.left);
    nothing_past_a_box(&book.pages);
}

#[test]
fn a_text_that_begins_in_a_box_drawn_on_one_page_goes_on_in_one_of_a_page_laid_by_hand_after_it() {
    let pages = json!({
        "own-a": {"own": true, "based": "text", "boxes": {"text": null}},
        "own-b": {"own": true, "based": "text", "boxes": {
            "text": null, "two": {"carries": {"element": "b"}, "heading": true, "top": 0, "height": 250,
                "style": {"size": 8, "lineSpacing": 10}},
        }},
    });
    let again = json!({"design": "text", "repeats": "one"});
    let d = design(json!({"pages": pages, "uses": {"all": {"page": again, "then": ["own-a", "own-b"]}}}));
    let one = |by: &str, block: Option<u32>| {
        adjusted(json!([drawn("one", by, block, beside(json!({"element": "b"}), 0.0, 60.0))]))
    };
    let with = |text: Vec<glaukopis_document::Section>, words: usize| Document {
        boxed: vec![glaukopis_document::Section { level: 0, ..told("b", 1, words) }],
        ..doc(text)
    };
    // As the first page of a paper, whose texts all stand in boxes: the page has no letter.
    let book = made(&with(vec![], 150), &d, &one("whole", None));
    assert_eq!(book.pages.len(), 3);
    assert_eq!(stands_in(&book.flow, &book.pages, "b0 "), ["1.one"]);
    assert_eq!(stands_in(&book.flow, &book.pages, "b149"), ["3.two"]);
    // What has all of its room in the first is not printed once more in the other.
    let short = made(&with(vec![], 5), &d, &one("whole", None));
    assert_eq!(stands_in(&short.flow, &short.pages, "b4"), ["1.one"]);
    // So also beside a text, on the page of its letter, before the pages that stand after that.
    let book = made(&with(vec![told("a", 1, 600)], 150), &d, &one("a", Some(8)));
    let begins = page_of(&book, "a480 ");
    let last = book.pages.len();
    assert!(1 < begins && begins < last - 1);
    assert_eq!(stands_in(&book.flow, &book.pages, "b0 "), [format!("{begins}.one")]);
    assert_eq!(stands_in(&book.flow, &book.pages, "b149"), [format!("{last}.two")]);
}

#[test]
fn a_text_that_begins_in_a_box_of_a_page_laid_by_hand_goes_on_in_one_drawn_on_a_page_of_the_text() {
    let one = json!({"carries": {"element": "b"}, "top": 0, "height": 60});
    let front = json!({"own": true, "based": "text", "boxes": {"text": null, "one": one}});
    let uses = json!({"all": {"page": "front", "then": ["text"]}});
    let d = design(json!({"pages": {"front": front}, "uses": uses}));
    let boxed = vec![glaukopis_document::Section { level: 0, ..told("b", 1, 70) }];
    let all = Document { boxed, ..doc(vec![told("a", 1, 600)]) };
    let two = json!([drawn("two", "a", Some(8), beside(json!({"element": "b"}), 0.0, 200.0))]);
    let read = |said: Value| read_whole(&all, &d, &adjusted(said), STYLE, None);
    let mut book = Book::new(read(json!([])), d.clone());
    assert!(book.pages.len() > 2 && stands_in(&book.flow, &book.pages, "b0 ") == ["1.one"]);
    assert!(stands_in(&book.flow, &book.pages, "b69").is_empty());
    // As it is drawn, and as if it had been there from the start.
    book.follow(read(two.clone()));
    for book in [book, made(&all, &d, &adjusted(two))] {
        let page = page_of(&book, "a480 ");
        assert_eq!(stands_in(&book.flow, &book.pages, "b0 "), ["1.one"]);
        assert_eq!(stands_in(&book.flow, &book.pages, "b69"), [format!("{page}.two")]);
    }
}

#[test]
fn what_the_last_box_drawn_for_it_has_no_room_for_is_left_out_and_never_comes_after_all_text() {
    let d = design(json!({}));
    let all = doc(vec![told("a", 1, 600), told("b", 1, 200), told("c", 1, 50)]);
    let first = drawn("one", "a", Some(1), beside(json!({"element": "b"}), 0.0, 60.0));
    let second = drawn("two", "a", Some(8), beside(json!({"element": "b"}), 40.0, 60.0));
    let book = made(&all, &d, &adjusted(json!([first, second])));
    let (begins, goes_on) = (page_of(&book, "a60 "), page_of(&book, "a480 "));
    assert_eq!(stands_in(&book.flow, &book.pages, "b0 "), [format!("{begins}.one")]);
    assert!(!the(&book.pages[begins - 1], "one").over);
    let two = the(&book.pages[goes_on - 1], "two");
    assert!(two.over && two.left.lines > 20, "{:?}", two.left);
    // Nothing of it stands after all the text, nor anywhere else.
    assert!(stands_in(&book.flow, &book.pages, "b199").is_empty());
    let last = book.pages.last().unwrap();
    assert!(!in_box(&book.flow, last, "text").contains("Of b"), "{}", in_box(&book.flow, last, "text"));
    assert!(in_box(&book.flow, last, "text").contains("c49"));
    nothing_past_a_box(&book.pages);
    // What is told of the box says how much was left out.
    let said = crate::tell::told::told(&book, &[]).trouble;
    let over = said.iter().find_map(|t| match t {
        crate::tell::told::Trouble::Over { page, lines, .. } if *page == goes_on => Some(*lines),
        _ => None,
    });
    assert_eq!(over, Some(two.left.lines));
}

/// A change of the document, or of what is said of its pages.
type Step = dyn Fn(&mut Document, &mut Value);

#[test]
fn a_box_that_is_drawn_is_followed_through_changes_as_if_all_were_made_from_the_start() {
    let d = design(json!({}));
    let read = |doc: &Document, said: &Value| read_whole(doc, &d, &adjusted(said.clone()), "chicago-author-date", None);
    let mut all = three();
    let mut said = json!([]);
    let mut book = Book::new(read(&all, &said), d.clone());
    let steps: [&Step; 6] = [
        &|_, said| *said = json!([drawn("x", "a", Some(3), beside(json!({"element": "b"}), 0.0, 120.0))]),
        &|doc, _| doc.sections[0] = told("a", 1, 700),
        &|_, said| said[0]["said"]["top"] = json!(60),
        &|_, said| *said = json!([drawn("x", "b", None, beside(json!({"element": "b"}), 0.0, 120.0))]),
        &|doc, _| doc.sections[0] = told("a", 1, 150),
        &|_, said| *said = json!([]),
    ];
    for (n, step) in steps.iter().enumerate() {
        step(&mut all, &mut said);
        book.follow(read(&all, &said));
        let fresh = Book::new(read(&all, &said), d.clone());
        assert_eq!(book.pages.len(), fresh.pages.len(), "after step {n}");
        for (a, b) in book.pages.iter().zip(&fresh.pages) {
            assert_eq!((&a.from, &a.next, &a.boxes), (&b.from, &b.next, &b.boxes), "page {} after step {n}", a.number);
        }
    }
}

/// The letter that the window keeps a box drawn on a page by: that in the middle of the running text of the page, of
/// what is not in what the box names (`letterOf` in `src/lib/pages/drawn-boxes.ts`).
fn letter_of(book: &Book, page: usize, outside: &str) -> Value {
    let map = &maps(book)[page - 1];
    let words: Vec<_> = (map.boxes.iter().filter(|of| of.carries == "text"))
        .flat_map(|of| &of.things)
        .filter(|thing| thing.place.element.as_deref().is_some_and(|element| element != outside))
        .flat_map(|thing| thing.lines.iter().flatten().flat_map(move |line| line.words.iter().map(move |w| (thing, w))))
        .collect();
    let (thing, word) = words[words.len() / 2];
    json!({"element": thing.place.element, "from": {"steps": thing.place.steps, "at": word.2}})
}

/// As the script of what is told of a page has it (`e2e/pages-told.mjs`): an element in a box drawn on the first page,
/// too small for it, and a second box drawn for it on the next, kept by the letter in the middle of that page. The
/// boxes' names are made by chance, and on a page a text goes through its boxes in the order of their names. Followed
/// through both, the pages are those made from the start, and the text goes on in the second box.
#[test]
fn what_is_left_over_goes_on_in_a_second_box_drawn_for_it_whatever_the_boxes_are_called() {
    let d = design(json!({}));
    // Short paragraphs after it, so that the letter in the middle of the next page is in none that the first has.
    let short = |id: &str, count: usize| {
        let blocks = (0..count).map(|p| {
            let words: Vec<String> = (0..20).map(|n| format!("{id}{p}w{n}")).collect();
            glaukopis_document::fixtures::para(vec![glaukopis_document::fixtures::text(&words.join(" "))])
        });
        let mut of = section(id, 1, &format!("Of {id}"), blocks.collect());
        of.depth = 1;
        of
    };
    let all = doc(vec![short("a", 6), told("bear", 1, 150), short("c", 30), short("d", 20)]);
    let read = |said: &Value| read_whole(&all, &d, &adjusted(said.clone()), "chicago-author-date", None);
    let first_said = json!({"carries": {"element": "bear"}, "outer": 0, "top": 0, "width": 110, "height": 90, "order": 1, "away": 8,
        "inset": 6, "ground": "#e3ecf0", "style": {"size": 8, "lineSpacing": 10}});
    let second_said = json!({"carries": {"element": "bear"}, "outer": 0, "top": 30, "width": 200, "height": 240,
        "order": 1, "away": 8, "style": {"size": 8, "lineSpacing": 10}});
    for (one, two) in [("bf3a91c2", "b1c07d4e"), ("b1c07d4e", "bf3a91c2"), ("one", "two"), ("two", "one"), ("bz", "ba")]
    {
        // The first is kept by what it names, which begins on the first page.
        let first = json!({"id": one, "element": "bear", "on": "box", "box": one, "drawn": true, "said": first_said});
        let mut book = Book::new(read(&json!([])), d.clone());
        // Made smaller, and back; made larger, and back: as the script does before.
        let with = |more: Value| {
            let mut box_ = first.clone();
            box_["said"].as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
            json!([box_])
        };
        for said in [
            with(json!({})),
            with(json!({"shrink": 0.6})),
            with(json!({})),
            with(json!({"height": 300})),
            with(json!({})),
        ] {
            book.follow(read(&said));
            let fresh = Book::new(read(&said), d.clone());
            for (a, b) in book.pages.iter().zip(&fresh.pages) {
                assert_eq!(
                    (&a.from, &a.next, &a.boxes),
                    (&b.from, &b.next, &b.boxes),
                    "{one}: page {} of {said}",
                    a.number
                );
            }
        }
        let over = the(&book.pages[0], one);
        assert!(over.over && over.left.lines > 10, "{one}: {:?}", over.left);
        // The second, by the letter in the middle of the next page, as it is when the second is drawn.
        let by = letter_of(&book, 2, "bear");
        let second = json!({"id": two, "element": by["element"], "on": "box", "box": two, "drawn": true,
            "from": by["from"], "said": second_said});
        let both = json!([first, second]);
        book.follow(read(&both));
        let fresh = Book::new(read(&both), d.clone());
        assert_eq!(book.pages.len(), fresh.pages.len(), "{one} {two}");
        for (a, b) in book.pages.iter().zip(&fresh.pages) {
            assert_eq!((&a.from, &a.next, &a.boxes), (&b.from, &b.next, &b.boxes), "{one} {two}: page {}", a.number);
        }
        for book in [&book, &fresh] {
            let at = stands_in(&book.flow, &book.pages, "bear149");
            let boxes: Vec<_> = (book.pages.iter())
                .flat_map(|p| p.boxes.iter().map(move |of| (p.number, of.name.to_string(), of.over, of.left.lines)))
                .filter(|of| of.1 != "text")
                .collect();
            assert!(
                at.iter().any(|at| at.ends_with(&format!(".{two}")) || at.ends_with(&format!(".{one}"))),
                "{one} {two}: {at:?} {boxes:?}"
            );
            let full: Vec<_> =
                book.pages.iter().flat_map(|p| &p.boxes).filter(|of| of.over).map(|of| &of.name).collect();
            assert!(full.is_empty(), "{one} {two}: {full:?}");
        }
    }
}
