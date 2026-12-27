//! The row of pages: which of them come again, alone or two that face each other, and what stands after those.

use serde_json::{Value, json};

use super::laid_tests::{doc, element, stands_in, told};
use super::page_tests::{STYLE, design, nothing_is_lost};
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::reading_tests::{read_in, read_whole, shows, with_boxed};
use crate::set::book::Book;
use crate::set::feet_tests::note;
use crate::tell::everything::{AskedOf, everything};
use crate::tell::map_tests::maps_are_right;
use crate::tell::told::Trouble;
use glaukopis_document::fixtures::{boxed, para, text};
use glaukopis_document::{Document, Section};

/// Pages with designs by their names, each with these boxes and no other for the text but where one is said, and the row
/// that they stand in; those whose names begin with *own* are laid by hand.
fn row(pages: Value, uses: Value) -> Design {
    let mut all = serde_json::Map::new();
    for (name, boxes) in pages.as_object().unwrap() {
        let mut boxes = boxes.clone();
        boxes.as_object_mut().unwrap().entry("text").or_insert(Value::Null);
        all.insert(name.clone(), json!({"boxes": boxes, "own": name.starts_with("own")}));
    }
    design(json!({"pages": all, "uses": uses}))
}

fn book(doc: &Document, design: &Design) -> Book {
    let book = Book::new(read_in(doc, design, STYLE), design.clone());
    maps_are_right(doc, &book);
    nothing_is_lost(&book.flow, &book.pages);
    book
}

/// The design of each page; a dash where it is left empty.
fn designs(book: &Book) -> String {
    let of = |page: &crate::set::paging::Page| page.design.as_deref().unwrap_or("-").to_owned();
    book.pages.iter().map(of).collect::<Vec<_>>().join(" ")
}

/// A page that comes again, and two that do.
fn again(name: &str) -> Value {
    json!({"design": name, "repeats": "one"})
}

fn two(name: &str) -> Value {
    json!({"design": name, "repeats": "two"})
}

#[test]
fn any_page_of_a_row_comes_again_for_as_long_as_its_text_and_others_stand_after_it() {
    let whole = |id: &str| json!({"box": element(id, json!({"top": 0, "foot": 0}))});
    let pages = json!({"one": whole("a"), "own-between": {"words": shows("between", json!({}))}, "other": whole("b")});
    let uses = json!({"all": {"page": again("one"), "then": ["own-between", again("other")]}});
    let d = row(pages, uses);
    let with = |sections| with_boxed(&doc(sections), &[("between", "Between")]);
    let article = |a: usize, b: usize| with(vec![told("a", 1, a), told("b", 1, b)]);
    assert_eq!(designs(&book(&article(700, 400), &d)), "one one one own-between other other");
    // Each is there once, though nothing is on it.
    assert_eq!(designs(&book(&article(10, 0), &d)), "one own-between other");
    assert_eq!(designs(&book(&with(vec![]), &d)), "one own-between other");
    // Where the one becomes longer those after it move on.
    let mut book = book(&article(10, 300), &d);
    book.follow(read_in(&article(700, 400), &d, STYLE));
    assert_eq!(designs(&book), "one one one own-between other other");
}

#[test]
fn two_pages_that_face_each_other_come_again_together_for_as_long_as_either_has_more() {
    let whole = |id: &str| json!({"box": element(id, json!({"top": 0, "foot": 0}))});
    let pages = json!({"own-first": {}, "left": whole("a"), "right": whole("b"), "own-last": {}});
    let d = |first: bool| {
        let row = if first { vec![json!("own-first")] } else { vec![] };
        let row: Vec<Value> = row.into_iter().chain([two("left"), json!("right"), json!("own-last")]).collect();
        design_of(&pages, &row)
    };
    let texts = |a: usize, b: usize| doc(vec![told("a", 1, a), told("b", 1, b)]);
    // The first of them stands at the left.
    assert_eq!(designs(&book(&texts(900, 300), &d(true))), "own-first left right left right left right own-last");
    assert_eq!(designs(&book(&texts(300, 900), &d(true))), "own-first left right left right left right own-last");
    assert_eq!(designs(&book(&texts(400, 400), &d(false))), "- left right left right own-last");
    let mut single = d(false);
    single.single = true;
    assert_eq!(designs(&book(&texts(400, 400), &single)), "left right left right own-last");
}

/// The same pages in a row of their own.
fn design_of(pages: &Value, row_: &[Value]) -> Design {
    row(pages.clone(), json!({"all": {"page": row_[0], "then": row_[1..]}}))
}

/// As a type has it of its articles, whose first page the writer then says is as the rest.
#[test]
fn elements_whose_pages_are_all_as_the_rest_stand_after_each_other_unless_they_are_to_begin_a_page() {
    let texts = doc(vec![told("a", 1, 10), told("b", 1, 10)]);
    let made = |of: Value| {
        let d = design(json!({"pages": {"opening": {}, "other": {}}, "uses": {"level-1": of}}));
        designs(&book(&texts, &d))
    };
    assert_eq!(made(json!({"page": "opening", "then": ["text"]})), "opening opening");
    assert_eq!(made(json!({"page": "", "then": ["text"], "begins": "text"})), "text");
    assert_eq!(made(json!({"then": ["text"], "begins": "page"})), "text text");
    // Where those after the first are others they are pages of its own.
    assert_eq!(made(json!({"then": ["other"]})), "text text");
}

/// A part with pages of its own and nothing written on it yet, as the rights page of a book that is begun.
#[test]
fn an_element_with_nothing_on_its_page_has_that_and_what_comes_after_it_begins_where_that_is_to() {
    let d = design(json!({
        "others": ["rights"], "parts": {"rights": {"named": false}},
        "uses": {"rights": {"begins": "page"}, "#b": {"begins": "right"}},
    }));
    let rights = |words: usize| Section { as_: Some("rights".into()), heading: None, ..told("r", 1, words) };
    let book = |words: usize, first: usize| book(&doc(vec![told("a", 1, first), rights(words), told("b", 1, 10)]), &d);
    // It is on the second page, at the left, and the next begins at the right: as where something is written there.
    let begins = |book: &Book| stands_in(&book.flow, &book.pages, "b0 ")[0].clone();
    assert_eq!([begins(&book(0, 10)), begins(&book(5, 10))], ["3.text", "3.text"]);
    // On the third the page after that is left empty for it.
    let long = book(0, 300);
    let of = |n: usize| long.pages[n - 1].on.is_some();
    assert!(of(3) && !of(2) && begins(&long) == "5.text", "{} {}", designs(&long), begins(&long));
}

#[test]
fn what_stands_after_the_text_stands_after_all_of_its_chapters_too() {
    let text = || json!({"text": {"top": 0}});
    let pages = json!({
        "own-title": {}, "pages": text(), "own-end": {}, "cast": {"cast": element("c", json!({"top": 0, "foot": 0}))},
        "opening": {"text": {"top": 40}}, "own-closing": {}
    });
    let uses = json!({
        "all": {"page": "own-title", "then": [again("pages"), "own-end", again("cast")]},
        "level-1": {"page": "opening", "then": [again("pages"), "own-closing"]}
    });
    let d = row(pages, uses);
    let chapters = doc(vec![told("a", 1, 300), told("b", 1, 10), told("c", 1, 400)]);
    let long = book(&chapters, &d);
    assert_eq!(designs(&long), "own-title opening pages own-closing opening own-closing own-end cast cast");
    assert_eq!(stands_in(&long.flow, &long.pages, "c0"), ["8.cast"]);
    // A chapter that says nothing of the pages after its first has those that the text goes on on, and no others.
    let mut less = d.clone();
    less.uses.get_mut("level-1").unwrap().then.clear();
    assert_eq!(designs(&book(&chapters, &less)), "own-title opening pages opening own-end cast cast");
}

#[test]
fn a_page_laid_by_hand_that_the_text_does_not_reach_stands_right_after_it() {
    let text = || json!({"text": {"top": 0}});
    let pages = json!({"pages": text(), "own-here": {}});
    let uses = json!({"all": {"page": "pages", "then": ["pages", "pages", "own-here", again("pages")]}});
    let d = row(pages, uses);
    let long = |words: usize| doc(vec![told("a", 1, words)]);
    assert_eq!(designs(&book(&long(900), &d)), "pages pages pages own-here pages pages");
    assert_eq!(designs(&book(&long(300), &d)), "pages pages own-here");
    assert_eq!(designs(&book(&long(10), &d)), "pages own-here");
    let mut book = book(&long(10), &d);
    book.follow(read_in(&long(900), &d, STYLE));
    assert_eq!(designs(&book), "pages pages pages own-here pages pages");
}

#[test]
fn what_has_no_room_on_pages_of_which_none_comes_again_is_left_out_and_told() {
    let pages = json!({"own-one": {"text": {"top": 0, "height": 100}}, "own-two": {}});
    let d = row(pages, json!({"all": {"page": "own-one", "then": [{"design": "own-two", "repeats": "not"}]}}));
    let all = Book::new(read_in(&doc(vec![told("a", 1, 300), told("b", 1, 300)]), &d, STYLE), d);
    assert_eq!(designs(&all), "own-one own-two");
    let left = all.pages[0].boxes.iter().find(|of| &*of.name == "text").unwrap();
    assert!(left.over && left.left != Default::default());
}

#[test]
fn a_note_that_has_no_room_on_the_last_page_for_a_text_is_made_smaller_with_it_or_left_out_and_told() {
    let mut a = told("a", 1, 0);
    a.blocks.push(para(vec![text("It is said"), note(150, 3)]));
    let all = doc(vec![a, told("b", 1, 30)]);
    let text = |shrink: f64| json!({"text": {"top": 0, "height": 100, "shrink": shrink}});
    let made = |shrink: f64, then: Value| {
        let pages = json!({"own-one": text(shrink), "own-two": {}, "more": {}});
        let d = row(pages, json!({"#a": {"page": "own-one", "then": then}}));
        let book = book(&all, &d);
        let first = book.pages[0].boxes.iter().find(|of| &*of.name == "text").unwrap().clone();
        assert_eq!(stands_in(&book.flow, &book.pages, "b29").len(), 1);
        (designs(&book), first.over, first.holds.pieces()[0].scale(), book)
    };
    // One after it without a box for the text, laid by hand, and none.
    let once = |name: &str| json!({"design": name, "repeats": "not"});
    let (names, over, scale, _) = made(1.0, json!([once("own-two")]));
    assert_eq!((names.as_str(), over, scale), ("own-one own-two text", true, 1.0));
    // Pages that would come for more of it, but have no box for it.
    let (names, over, scale, _) = made(0.7, json!(["more"]));
    assert_eq!((names.as_str(), over), ("own-one text", true));
    assert!((scale - 0.7).abs() < 0.01, "{scale}");
    let (names, over, scale, _) = made(0.3, json!(["more"]));
    assert_eq!((names.as_str(), over), ("own-one text", false));
    assert!(scale < 1.0 && scale > 0.3, "{scale}");
    let (names, _, _, book) = made(1.0, json!(["more"]));
    assert_eq!(names, "own-one more text");
    let is_told =
        |of: &Trouble| matches!(of, Trouble::Over { page: 2, contains, .. } if contains.as_deref() == Some("a"));
    assert!(book.told(&[], &[]).trouble.iter().any(is_told));
}

#[test]
fn a_page_of_the_writers_own_follows_the_text_that_it_stands_after() {
    let header = json!({"text": {"top": 0}, "number": shows("number", json!({"foot": -20}))});
    let mut d = design(json!({"pages": {"text": {"boxes": header}}, "uses": {"level-1": {"begins": "page"}}}));
    let after = |id: &str, element: &str, block: usize, more: Value| {
        let from = json!({"steps": [{"block": block}], "at": 3});
        json!({"id": id, "element": element, "on": "after", "from": from, "said": more})
    };
    let shown = json!({"drawn": {"shown": element("shown", json!({"top": 0, "foot": 0}))}});
    let all = json!([
        after("one", "a", 5, shown.clone()),
        after("two", "a", 5, json!({"ground": "#ff0000"})),
        after("three", "b", 0, json!({})),
    ]);
    let nearer = || Nearer { adjusted: serde_json::from_value(all.clone()).unwrap(), ..Nearer::default() };
    let texts = |a: usize| Document {
        boxed: vec![glaukopis_document::Section { level: 0, ..told("shown", 1, 30) }, boxed("number", "{page}")],
        ..doc(vec![told("z", 1, a), told("a", 1, 400), told("b", 1, 20), told("c", 1, 20)])
    };
    let made = |a: usize| {
        let doc = texts(a);
        let book = Book::new(read_whole(&doc, &d, &nearer(), STYLE, None), d.clone());
        maps_are_right(&doc, &book);
        nothing_is_lost(&book.flow, &book.pages);
        book
    };
    // Those that stand after another, by the numbers of the pages.
    let own =
        |book: &Book| -> Vec<usize> { book.pages.iter().filter(|p| p.follows.is_some()).map(|p| p.number).collect() };
    let short = made(10);
    let of = |book: &Book, word: &str| {
        let there = stands_in(&book.flow, &book.pages, word)[0].clone();
        there.split_once('.').map(|(page, name)| (page.parse::<usize>().unwrap(), name.to_owned())).unwrap()
    };
    let (letter, last) = (of(&short, "a300").0, of(&short, "b0").0);
    assert_eq!(own(&short), [letter + 1, letter + 2, last + 1]);
    assert_eq!(of(&short, "shown0"), (letter + 1, "shown".to_owned()));
    assert_eq!(short.pages[letter + 1].ground.as_deref(), Some("#ff0000"));
    // The text goes on right after them, and what stands on every page is on them too.
    assert_eq!(of(&short, "c0").0, last + 2);
    assert!(short.pages[letter].boxes.iter().any(|of| &*of.name == "number"));
    let acts = |book: &Book| {
        let mut told = crate::tell::told::told(book, &[]);
        crate::tell::on_pages::tell(&mut told, book, &nearer().adjusted);
        told.pages.iter().map(|page| page.adjusted.clone()).collect::<Vec<_>>()
    };
    assert_eq!(acts(&short)[letter..=letter + 1], [vec!["one".to_owned()], vec!["two".to_owned()]]);
    // Where text is put in before it they move with it, and are not made again but for that.
    let mut book = made(10);
    book.follow(read_whole(&texts(700), &d, &nearer(), STYLE, None));
    let long = made(700);
    assert_eq!(own(&book), own(&long));
    assert_eq!(book.pages, long.pages);
    assert!(of(&long, "a300").0 > letter);
    // On pages in a row that each is of its own, it stands among them.
    d.uses.insert("all".into(), serde_json::from_value(json!({"page": again("text")})).unwrap());
    assert_eq!(own(&Book::new(read_whole(&texts(10), &d, &nearer(), STYLE, None), d.clone())), own(&short));
}

#[test]
fn a_page_that_follows_the_text_can_have_a_design_of_its_own_whose_boxes_are_as_if_they_were_drawn_on_it() {
    let shown = element("shown", json!({"top": 0, "height": 60}));
    let pages = json!({
        "text": {"boxes": {"text": {"top": 0}, "number": {"carries": {"words": "{page}"}, "foot": -20}}},
        "own-x": {"own": true, "based": "text", "ground": "#ff0000", "boxes": {"text": null, "here": shown}},
    });
    let d = design(json!({"pages": pages}));
    let texts = Document {
        boxed: vec![glaukopis_document::Section { level: 0, ..told("shown", 1, 300) }],
        ..doc(vec![told("a", 1, 900)])
    };
    let made = |all: Value| {
        let nearer = Nearer { adjusted: serde_json::from_value(all).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(&texts, &d, &nearer, STYLE, None), d.clone());
        maps_are_right(&texts, &book);
        nothing_is_lost(&book.flow, &book.pages);
        book
    };
    let after = |id: &str, block: usize, design: &str| {
        let from = json!({"steps": [{"block": block}], "at": 3});
        json!({"id": id, "element": "a", "on": "after", "from": from, "said": {"design": design}})
    };
    let book = made(json!([after("one", 5, "own-x"), after("two", 12, "own-gone")]));
    let own: Vec<usize> = (0..book.pages.len()).filter(|&n| book.pages[n].follows.is_some()).collect();
    // One whose design is gone is no page.
    assert_eq!(own.len(), 1);
    let map = crate::tell::map::map(&book, own[0]);
    assert_eq!((map.design.as_deref(), map.own), (Some("own-x"), true));
    let here = map.boxes.iter().find(|of| of.name == "here").unwrap();
    assert!(!here.drawn && here.path.as_deref() == Some("pages/own-x/boxes/here"), "{here:?}");
    assert_eq!(book.pages[own[0]].ground.as_deref(), Some("#ff0000"));
    assert_eq!(stands_in(&book.flow, &book.pages, "shown0"), [format!("{}.here", own[0] + 1)]);
}

/// What is said of a box of the design by a letter: which pages it is on, or what it shows there.
fn at_box(id: &str, element: &str, block: usize, said: Value) -> Value {
    let from = json!({"steps": [{"block": block}], "at": 3});
    json!({"id": id, "element": element, "on": "box", "box": "side", "from": from, "said": said})
}

#[test]
fn a_box_that_comes_on_many_pages_begins_and_ends_at_places_in_the_text_and_is_left_out_on_one() {
    let side = |more: Value| {
        let mut all = json!({"outer": -90, "width": 80, "top": 0, "height": 100});
        all.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        design(json!({"pages": {"text": {"boxes": {"side": all}}}}))
    };
    let words = side(shows("aside", json!({})));
    let texts = |z: usize| {
        with_boxed(&doc(vec![told("z", 1, z), told("a", 1, 1500), told("b", 1, 400)]), &[("aside", "Aside")])
    };
    let made = |doc: &Document, d: &Design, said: &[Value]| {
        let nearer = Nearer { adjusted: serde_json::from_value(json!(said)).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(doc, d, &nearer, STYLE, None), d.clone());
        maps_are_right(doc, &book);
        book
    };
    let with = |book: &Book| -> Vec<usize> {
        let has = |page: &&crate::set::paging::Page| page.boxes.iter().any(|of| &*of.name == "side");
        book.pages.iter().filter(has).map(|page| page.number).collect()
    };
    let page = |book: &Book, word: &str| {
        let there = stands_in(&book.flow, &book.pages, word)[0].clone();
        there.split_once('.').unwrap().0.parse::<usize>().unwrap()
    };
    let here = |said: &str| json!({"here": said});
    for z in [10, 400] {
        let texts = texts(z);
        let (begins, out) = (at_box("1", "a", 5, here("begins")), at_box("2", "a", 12, here("out")));
        let (ends, stops) = (at_box("3", "a", 20, here("ends")), at_box("4", "a", 20, here("stops")));
        let book = made(&texts, &words, &[begins.clone(), out, ends]);
        let (from, without, to) = (page(&book, "a300 "), page(&book, "a720 "), page(&book, "a1200 "));
        assert!(1 < from && from < without && without < to && to < book.pages.len());
        assert_eq!(with(&book), (from..=to).filter(|&n| n != without).collect::<Vec<_>>());
        assert_eq!(with(&made(&texts, &words, &[begins, stops])), (from..to).collect::<Vec<_>>());
    }
    // Always on a page, it is said of that by its number, whatever text comes to it, also as the text is written.
    let always = |id: &str, n: usize, said: &str| json!({"id": id, "element": "a", "on": "box", "box": "side", "said": {"here": said, "onPage": n}});
    let all = [always("1", 3, "begins"), always("2", 5, "out")];
    let fixed = |book: &Book| (3..=book.pages.len()).filter(|&n| n != 5).collect::<Vec<_>>();
    let nearer = Nearer { adjusted: serde_json::from_value(json!(all)).unwrap(), ..Nearer::default() };
    let mut book = made(&texts(10), &words, &all);
    assert_eq!(with(&book), fixed(&book));
    let before = book.pages.len();
    book.follow(read_whole(&texts(900), &words, &nearer, STYLE, None));
    assert!(book.pages.len() > before);
    assert_eq!(with(&book), fixed(&book));
    // An element in it waits for the first page that it is on, and what has no room on the last is left out, and told.
    let shown = side(json!({"carries": {"element": "b"}}));
    let all = [at_box("1", "a", 5, here("begins")), at_box("2", "a", 12, here("ends"))];
    let book = made(&texts(10), &shown, &all);
    let (from, to) = (page(&book, "a300 "), page(&book, "a720 "));
    assert_eq!(with(&book), (from..=to).collect::<Vec<_>>());
    let is_over = |n: usize| book.pages[n - 1].boxes.iter().any(|of| &*of.name == "side" && of.over);
    assert!(is_over(to) && (from..to).all(|n| !is_over(n)));
    assert_eq!(page(&book, "b0"), from);
    // On one page it shows something else: there it has that, and goes on after it.
    let other = at_box("1", "a", 5, json!({"carries": {"element": "c"}}));
    let long = doc(vec![told("a", 1, 1500), told("b", 1, 400), told("c", 1, 10)]);
    let book = made(&long, &shown, &[other]);
    nothing_is_lost(&book.flow, &book.pages);
    let there = page(&book, "a300 ");
    assert_eq!(stands_in(&book.flow, &book.pages, "c0"), [format!("{there}.side")]);
    assert!(there > 1 && stands_in(&book.flow, &book.pages, "b").contains(&format!("{}.side", there + 1)));
}

/// A box of the design that all others are based on, which begins on a page laid by hand, by a letter of what that page
/// alone has or by its number: it is on that and on all after it, whatever their design, and no page more comes of it.
#[test]
fn a_box_begins_on_a_page_that_is_laid_by_hand_and_is_on_all_that_follow_whatever_their_design() {
    let mark = json!({"carries": "nothing", "empty": true, "ground": "#123456", "width": 9, "height": 9});
    let story = element("s", json!({"top": 0, "height": 100}));
    let d = design(json!({
        "pages": {
            "text": {"boxes": {"mark": mark}},
            "other": {"foot": 90},
            "own-a": {"own": true, "boxes": {"text": null, "story": story}},
            "own-b": {"own": true, "based": "other", "boxes": {"text": null}},
        },
        "uses": {"all": {"page": "text", "then": ["other", "own-a", "own-b", again("other")]}},
    }));
    let texts = Document {
        boxed: vec![glaukopis_document::Section { level: 0, ..told("s", 1, 20) }],
        ..doc(vec![told("a", 1, 1500)])
    };
    let made = |all: Value| {
        let nearer = Nearer { adjusted: serde_json::from_value(all).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(&texts, &d, &nearer, STYLE, None), d.clone());
        maps_are_right(&texts, &book);
        book
    };
    let with = |book: &Book| -> Vec<usize> {
        let has = |page: &&crate::set::paging::Page| page.boxes.iter().any(|of| &*of.name == "mark");
        book.pages.iter().filter(has).map(|page| page.number).collect()
    };
    let plain = made(json!([]));
    assert_eq!(with(&plain).len(), plain.pages.len());
    let by_letter = at_box("1", "s", 0, json!({"here": "begins"}));
    let by_number =
        json!({"id": "1", "element": "a", "on": "box", "box": "mark", "said": {"here": "begins", "onPage": 3}});
    for mut begins in [by_letter, by_number] {
        begins["box"] = "mark".into();
        let book = made(json!([begins]));
        assert!(book.pages.len() > 5 && book.pages.len() == plain.pages.len());
        assert_eq!(with(&book), (3..=book.pages.len()).collect::<Vec<_>>());
    }
}

#[test]
fn nothing_waits_for_a_box_of_the_pages_of_an_element_that_was_taken_off_them() {
    let side = json!({"carries": "name", "outer": -90, "width": 80, "top": 0, "height": 100});
    let pages = json!({"opening": {"boxes": {"side": side}}});
    let d =
        design(json!({"pages": pages, "uses": {"level-1": {"page": "opening", "then": ["text"], "begins": "page"}}}));
    let texts = doc(vec![told("a", 1, 400), told("b", 1, 400), told("c", 1, 20)]);
    let without = Book::new(read_in(&texts, &d, STYLE), d.clone());
    let has = |book: &Book| -> Vec<usize> {
        let with = book.pages.iter().filter(|page| page.boxes.iter().any(|of| &*of.name == "side"));
        with.map(|page| page.number).collect()
    };
    let all = has(&without);
    // From the second chapter on, and in the second alone: the pages are as many, and all that comes after is there.
    for (element, here, there) in [("a", "ends", &all[..1]), ("b", "out", &[all[0], all[2]])] {
        let said = at_box("1", element, 0, json!({"here": here}));
        let nearer = Nearer { adjusted: serde_json::from_value(json!([said])).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(&texts, &d, &nearer, STYLE, None), d.clone());
        maps_are_right(&texts, &book);
        nothing_is_lost(&book.flow, &book.pages);
        assert_eq!((has(&book).as_slice(), book.pages.len()), (there, without.pages.len()), "{here}");
    }
}

/// A box that was drawn where the text comes to an element is there alone, also where a page of the writer's own stands
/// after that, and where pages come after all of the text.
#[test]
fn a_box_that_was_drawn_at_an_element_comes_once() {
    let d = design(json!({"pages": {"text": {"boxes": {
        "side": element("b", json!({"outer": -90, "width": 80, "top": 0, "height": 100})),
    }}}}));
    let texts = doc(vec![told("z", 1, 400), told("a", 1, 400), told("b", 1, 1500)]);
    let words = json!({"carries": {"words": "Drawn"}, "top": 0, "height": 20});
    let all = json!([
        {"id": "1", "element": "a", "on": "box", "box": "drawn-1", "drawn": true, "said": words},
        {"id": "2", "element": "a", "on": "after", "from": {"steps": [{"block": 5}], "at": 3}, "said": {}},
    ]);
    let nearer = Nearer { adjusted: serde_json::from_value(all).unwrap(), ..Nearer::default() };
    let book = Book::new(read_whole(&texts, &d, &nearer, STYLE, None), d);
    maps_are_right(&texts, &book);
    let with = |name: &str| -> Vec<usize> {
        let has = |page: &&crate::set::paging::Page| page.boxes.iter().any(|of| &*of.name == name);
        book.pages.iter().filter(has).map(|page| page.number).collect()
    };
    let own = book.pages.iter().find(|page| page.follows.is_some()).unwrap().number;
    let ended = book.pages.iter().filter(|page| book.flow.is_done(&page.from.at)).count();
    assert!(own < book.pages.len() && ended > 2, "{own}, {ended}");
    assert_eq!(with("drawn-1").len(), 1, "{:?}", with("drawn-1"));
}

/// A box that was drawn for something that a box of the design has too stands where that begins, and nowhere else: not on
/// the pages after the end of the text, nor where a page that something is said of has a box that is the same on all.
#[test]
fn a_box_that_was_drawn_for_what_another_box_has_comes_once() {
    let d = design(json!({"pages": {"text": {"boxes": {
        "side": element("b", json!({"outer": -90, "width": 80, "top": 0, "height": 100})),
        "number": {"carries": {"element": "n"}, "same": true, "foot": -20},
    }}}}));
    let number = Section { level: 0, ..told("n", 1, 1) };
    let texts = Document { boxed: vec![number], ..doc(vec![told("z", 1, 400), told("a", 1, 400), told("b", 1, 1500)]) };
    let made = |all: Value| {
        let nearer = Nearer { adjusted: serde_json::from_value(all).unwrap(), ..Nearer::default() };
        Book::new(read_whole(&texts, &d, &nearer, STYLE, None), d.clone())
    };
    let with = |book: &Book, name: &str| -> Vec<usize> {
        let has = |page: &&crate::set::paging::Page| page.boxes.iter().any(|of| &*of.name == name);
        book.pages.iter().filter(has).map(|page| page.number).collect()
    };
    let drawn = |shows: &str, element: &str, from: Value| {
        let said = json!({"carries": {"element": shows}, "top": 120, "height": 20, "outer": -90, "width": 80});
        json!({"id": "1", "element": element, "on": "box", "box": "drawn-1", "drawn": true, "from": from, "said": said})
    };
    let book = made(json!([drawn("b", "b", Value::Null)]));
    assert!(with(&book, "side").len() > 2);
    assert_eq!(with(&book, "drawn-1").len(), 1, "{:?}", with(&book, "drawn-1"));
    // The number of the page in a box that was drawn, on the page of its letter, with something said of a page before it.
    let letter = json!({"steps": [{"block": 5}], "at": 3});
    let before = json!({"id": "2", "element": "z", "on": "page", "from": {"steps": [{"block": 1}], "at": 0}, "said": {"ground": "#eeeeee"}});
    let book = made(json!([drawn("n", "a", letter), before]));
    let there = stands_in(&book.flow, &book.pages, "a300 ")[0].clone();
    assert_eq!(with(&book, "drawn-1"), [there.split_once('.').unwrap().0.parse::<usize>().unwrap()]);
    assert!(book.pages.iter().all(|page| page.next.placed.is_empty() || page.number >= with(&book, "drawn-1")[0]));
}

#[test]
fn the_first_page_and_the_spine_stand_at_the_side_that_is_said() {
    let whole = |id: &str| json!({"box": element(id, json!({"top": 0, "foot": 0}))});
    let pages = json!({"own-first": {}, "one": whole("a"), "other": whole("b")});
    let texts = doc(vec![told("a", 1, 400), told("b", 1, 400)]);
    let sides = |first_left: bool, bound_right: bool, first: bool| {
        let row: Vec<Value> = if first { vec![json!("own-first")] } else { vec![] };
        let mut d = design_of(&pages, &row.into_iter().chain([two("one"), json!("other")]).collect::<Vec<_>>());
        (d.first_left, d.bound_right) = (first_left, bound_right);
        let book = book(&texts, &d);
        let left: String = book.pages.iter().map(|page| if book.at_left(page) { 'l' } else { 'r' }).collect();
        let faced: Vec<usize> = (1..=book.pages.len()).filter_map(|n| d.faced_by(n)).collect();
        (designs(&book), left, faced)
    };
    let of = |designs: &str, left: &str, faced: &[usize]| (designs.to_owned(), left.to_owned(), faced.to_vec());
    // Bound at the left, two that face each other begin at the left; where the first page stands there it faces the next.
    assert_eq!(sides(false, false, true), of("own-first one other one other", "rlrlr", &[3, 2, 5, 4]));
    assert_eq!(sides(true, false, false), of("one other one other", "lrlr", &[2, 1, 4, 3]));
    assert_eq!(sides(true, false, true), of("own-first - one other one other", "lrlrlr", &[2, 1, 4, 3, 6, 5]));
    // Bound at the right they begin at the right, and the first page faces none where it stands at the left.
    assert_eq!(sides(true, true, true), of("own-first one other one other", "lrlrl", &[3, 2, 5, 4]));
    assert_eq!(sides(false, true, false), of("one other one other", "rlrl", &[2, 1, 4, 3]));
}

/// Of the size and the margins of all pages the document is told where its own pages have them from: also where none of
/// them is based on what the design says of them all, as those of a poster that lies.
#[test]
fn the_document_is_told_of_the_size_of_its_pages_where_they_have_it_from() {
    let sizes = |uses: Value| {
        let d = design(json!({
            "pages": {"lying": {"width": 500}, "more": {"based": "lying", "width": 600, "top": 30}, "opening": {"top": 90}},
            "uses": {"all": uses}
        }));
        let book = Book::new(read_in(&doc(vec![told("a", 1, 9)]), &d, STYLE), d);
        let told = everything(&book, &AskedOf::Document { document: true }).unwrap();
        let of = |name: &str| -> Vec<String> {
            let there = told.look.iter().filter(|(path, _)| path.starts_with("pages/") && path.ends_with(name));
            there.map(|(path, value)| format!("{path} {value}")).collect()
        };
        assert!(told.look.keys().filter(|path| path.starts_with("pages/")).all(|path| told.paths[path] == *path));
        [of("/width"), of("/top")].concat()
    };
    assert_eq!(sizes(json!({"page": "opening", "then": ["text"]})), ["pages/text/width 340.0", "pages/text/top 20.0"]);
    assert_eq!(
        sizes(json!({"page": "lying", "then": ["more"]})),
        ["pages/lying/width 500.0", "pages/more/width 600.0", "pages/text/top 20.0"]
    );
}
