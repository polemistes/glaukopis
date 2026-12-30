//! What is said of single places, of single pages and within single elements,
//! over whole documents.

use std::collections::{HashMap, HashSet};

use serde_json::{Value, json};

use super::adjusting::{AskedIn, Nearer};
use super::design::Design;
use super::reading::{Place, Step, What};
use super::reading_tests::{of, printed, read_whole, section, shows, with_number};
use super::settings::SIGNS_ABOUT;
use crate::page_tests::nothing_is_lost;
use crate::set::book::Book;
use crate::set::feet_tests::note;
use crate::set::figure_tests::shot;
use crate::set::flow_tests::{prose, say, small, with};
use crate::set::source::{Kind, Spot};
use crate::set::table_tests::table;
use crate::tell::everything::{AskedOf, everything};
use crate::tell::map::{Asked, LookTold, MapBox, MapLine, MapThing, PageMap, look, map};
use crate::tell::told::told;
use glaukopis_document::fixtures::{kind, marked, para, text};
use glaukopis_document::kinds::{Family, OwnKind};
use glaukopis_document::{Block, Document, Inline, Section, Stand};

pub(crate) fn made(doc: &Document, design: &Design, nearer: &Nearer) -> Book {
    let book = Book::new(read_whole(doc, design, nearer, "chicago-author-date", None), design.clone());
    nothing_is_lost(&book.flow, &book.pages);
    book
}

/// Adjustments as the window says them.
fn nearer(adjusted: Value, within: Value) -> Nearer {
    serde_json::from_value(json!({"adjusted": adjusted, "within": within})).unwrap()
}

pub(crate) fn adjusted(all: Value) -> Nearer {
    nearer(all, json!({}))
}

pub(crate) fn maps(book: &Book) -> Vec<PageMap> {
    (0..book.pages.len()).map(|n| map(book, n)).collect()
}

fn things(maps: &[PageMap], kind: Kind) -> impl Iterator<Item = (&PageMap, &MapBox, &MapThing)> {
    let boxes = maps.iter().flat_map(|map| map.boxes.iter().map(move |of| (map, of)));
    boxes.flat_map(|(map, of)| of.things.iter().map(move |thing| (map, of, thing))).filter(move |t| t.2.kind == kind)
}

/// The lines of the paragraph of an element by its number, wherever they stand.
pub(crate) fn lines(maps: &[PageMap], element: &str, block: u32) -> Vec<MapLine> {
    let is = |thing: &&MapThing| {
        thing.place.element.as_deref() == Some(element) && thing.place.steps == [Step::Block(block)]
    };
    let all = things(maps, Kind::Text).map(|t| t.2).filter(is);
    all.flat_map(|thing| thing.lines.clone().unwrap()).collect()
}

/// From the first letter of a line to the place after its last.
pub(crate) fn reach(line: &MapLine) -> (u32, u32) {
    (line.words.iter().map(|w| w.2).min().unwrap(), line.words.iter().map(|w| w.3).max().unwrap())
}

pub(crate) fn place(element: &str, block: u32) -> Place {
    Place { element: Some(element.into()), steps: vec![Step::Block(block)] }
}

pub(crate) fn ask(book: &Book, place: &Place, from: u32, to: Option<u32>, letter: bool) -> LookTold {
    let spot = Spot { place: place.clone(), at: from };
    look(book, &Asked { kind: Kind::Text, style: "text".into(), spot, letter, to, cell: None }).unwrap()
}

/// What was asked of a line, as the window asks it.
pub(crate) fn asked_of(book: &Book, block: u32, line: &MapLine, said: Value) -> Value {
    let (from, to) = reach(line);
    let told = ask(book, &place("e1", block), from, Some(to), false);
    let asked = AskedIn {
        words: told.words.clone().unwrap(),
        width: line.room.unwrap_or(line.width),
        font: told.look().font.family,
        size: told.look().size,
    };
    let at = |at: u32| json!({"steps": [{"block": block}], "at": at});
    json!({"id": "a", "element": "e1", "on": "line", "from": at(from), "to": at(to), "said": said, "asked": asked})
}

/// A document of some paragraphs, with one under them that has a tight line.
fn tight() -> (Document, Design, Book, MapLine) {
    let design = small(280.0, 400.0, json!({}));
    let doc = of((0..12).map(|n| prose(70, n)).collect());
    let book = made(&doc, &design, &Nearer::default());
    let all = lines(&maps(&book), "e1", 4);
    let line = all.iter().min_by(|a, b| a.spaces.total_cmp(&b.spaces)).unwrap().clone();
    assert!(line.spaces < -0.2, "{}", line.spaces);
    (doc, design, book, line)
}

#[test]
fn a_line_is_looser_where_it_was_asked_as_long_as_it_stands_as_it_did() {
    let (mut doc, design, book, line) = tight();
    let middle = u32::midpoint(reach(&line).0, reach(&line).1);
    let spaces = |book: &Book| {
        let all = lines(&maps(book), "e1", 4);
        all.iter().find(|l| reach(l).0 <= middle && middle < reach(l).1).unwrap().spaces
    };
    let one = adjusted(json!([asked_of(&book, 4, &line, json!({"spaces": {"over": line.spaces}}))]));
    let now = made(&doc, &design, &one);
    assert!(spaces(&now) > line.spaces + 0.04, "{} {}", line.spaces, spaces(&now));
    assert!(told(&now, &[]).asleep.is_empty());
    // What is written elsewhere is nothing to it; the paragraph itself goes on before it.
    doc.sections[0].blocks.insert(0, prose(30, 3));
    let before = made(&doc, &design, &one);
    assert_eq!(told(&before, &[]).asleep, ["a"], "it is of another paragraph now, which the window would have said");
    doc.sections[0].blocks.remove(0);
    // Where the letters are others, or the room is, it sleeps, and wakes where they come again.
    let larger = with(json!({"styles": {"text": {"size": 11}}, "pages": &design.pages}));
    assert_eq!(told(&made(&doc, &larger, &one), &[]).asleep, ["a"]);
    let mut wider = design.clone();
    say(&mut wider, json!({"inner": 25}));
    let wider = made(&doc, &wider, &one);
    assert_eq!(told(&wider, &[]).asleep, ["a"]);
    assert_eq!(told(&made(&doc, &design, &one), &[]).asleep, Vec::<String>::new());
    // Tighter is asked of an open one in the same way.
    let open = lines(&maps(&book), "e1", 4).into_iter().max_by(|a, b| a.spaces.total_cmp(&b.spaces)).unwrap();
    let one = adjusted(json!([asked_of(&book, 4, &open, json!({"spaces": {"under": open.spaces}}))]));
    let all = lines(&maps(&made(&doc, &design, &one)), "e1", 4);
    let middle = u32::midpoint(reach(&open).0, reach(&open).1);
    let now = all.iter().find(|l| reach(l).0 <= middle && middle < reach(l).1).unwrap();
    assert!(now.spaces < open.spaces - 0.04, "{} {}", open.spaces, now.spaces);
}

#[test]
fn a_line_that_is_fixed_keeps_its_words_when_others_come_before_it() {
    let (mut doc, design, book, line) = tight();
    let mut one = asked_of(&book, 4, &line, json!({"whole": true}));
    one.as_object_mut().unwrap().remove("asked");
    let words = |doc: &Document, line: &MapLine| {
        let glaukopis_document::Block::Paragraph { content, .. } = &doc.sections[0].blocks[4] else { panic!() };
        let Inline::Text { text, .. } = &content[0] else { panic!() };
        let (from, to) = reach(line);
        text[from as usize..to as usize].to_owned()
    };
    let kept = words(&doc, &line);
    let put = "So it is said that ";
    if let glaukopis_document::Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[4] {
        let Inline::Text { text, .. } = &mut content[0] else { panic!() };
        text.insert_str(0, put);
    }
    for end in ["from", "to"] {
        one[end]["at"] = json!(one[end]["at"].as_u64().unwrap() + put.len() as u64);
    }
    let now = made(&doc, &design, &adjusted(json!([one])));
    let all = lines(&maps(&now), "e1", 4);
    assert!(all.iter().any(|line| words(&doc, line) == kept), "{kept}");
    let without = lines(&maps(&made(&doc, &design, &Nearer::default())), "e1", 4);
    assert!(!without.iter().any(|line| words(&doc, line) == kept), "it would not have been so by itself");
}

#[test]
fn a_space_is_as_wide_as_it_was_fixed_and_the_others_give_way() {
    let (doc, design, book, line) = tight();
    let pair = (line.words[2], line.words[3]);
    let (from, to) = (pair.0.3, pair.1.2);
    let at = |at: u32| json!({"steps": [{"block": 4}], "at": at});
    let space = |said: Value, asked: Value| {
        adjusted(json!([
            {"id": "s", "element": "e1", "on": "space", "from": at(from), "to": at(to), "said": said, "asked": asked}
        ]))
    };
    let width = |book: &Book| {
        let all = lines(&maps(book), "e1", 4);
        let words: Vec<_> = all.iter().find_map(|l| l.words.windows(2).find(|w| w[0].3 == from)).unwrap().to_vec();
        words[1].0 - words[0].0 - words[0].1
    };
    let now = made(&doc, &design, &space(json!({"width": 7}), Value::Null));
    assert!((width(&now) - 7.0).abs() < 0.1, "{}", width(&now));
    // Asked, it is of the words that stood there, in letters of that size.
    let told_ = ask(&book, &place("e1", 4), from, Some(to), false);
    assert_eq!(told_.words.as_deref().unwrap().split(' ').count(), 2, "{:?}", told_.words);
    let asked = json!({"words": told_.words, "width": 0, "font": told_.look().font, "size": told_.look().size});
    let wider = space(json!({"width": {"by": 2}}), asked.clone());
    assert!(width(&made(&doc, &design, &wider)) > width(&book) + 1.0);
    let mut other = asked;
    other["words"] = "other words".into();
    let slept = made(&doc, &design, &space(json!({"width": {"by": 2}}), other));
    assert_eq!((told(&slept, &[]).asleep, width(&slept)), (vec!["s".to_owned()], width(&book)));
}

/// What was asked of how the lines of a paragraph fall, as the window asks it: from its first letter to a place.
fn lines_asked(book: &Book, block: u32, to: (u32, u32), more: i32) -> Value {
    let told = ask(book, &place("e1", block), 0, Some(u32::MAX), false);
    let (font, size) = (told.look().font, told.look().size);
    let at = |(block, at): (u32, u32)| json!({"steps": [{"block": block}], "at": at});
    json!({
        "id": "a", "element": "e1", "on": "paragraph", "from": at((block, 0)), "to": at(to),
        "said": {"moreLines": more}, "asked": {"words": told.words, "width": 0, "font": font, "size": size}
    })
}

/// A document of some paragraphs, with one that can be a line longer than it is: its number and how many lines it has.
fn longer() -> (Document, Design, Book, u32, usize) {
    let design = small(280.0, 400.0, json!({}));
    let doc = of((0..12).map(|n| prose(70, n)).collect());
    let book = made(&doc, &design, &Nearer::default());
    let count = |book: &Book, block: u32| lines(&maps(book), "e1", block).len();
    let can = |block: &u32| {
        let asked = adjusted(json!([lines_asked(&book, *block, (*block, 9), 1)]));
        count(&made(&doc, &design, &asked), *block) == count(&book, *block) + 1
    };
    let block = (1..11).find(can).expect("one of them can be a line longer");
    let has = count(&book, block);
    (doc, design, book, block, has)
}

/// The words of a paragraph of the first element.
fn words_at(doc: &mut Document, block: u32) -> &mut String {
    let Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[block as usize] else { panic!() };
    let Inline::Text { text, .. } = &mut content[0] else { panic!() };
    text
}

#[test]
fn a_paragraph_is_a_line_longer_as_long_as_its_words_are_those_it_was_asked_in() {
    let (mut doc, design, book, block, has) = longer();
    let one = lines_asked(&book, block, (block, 9), 1);
    let asked = adjusted(json!([one]));
    let of = |doc: &Document, design: &Design, nearer: &Nearer| {
        let now = made(doc, design, nearer);
        let told = told(&now, &[]).asleep;
        let look = ask(&now, &place("e1", block), 0, None, false).look();
        (lines(&maps(&now), "e1", block).len(), look.more_lines, told.join(" "))
    };
    assert_eq!(of(&doc, &design, &asked), (has + 1, 1, String::new()));
    // What is written elsewhere is nothing to it.
    words_at(&mut doc, block - 1).push_str(" And so it was.");
    assert_eq!(of(&doc, &design, &asked), (has + 1, 1, String::new()));
    // With another word in it, it is as it would be, and what was asked of it sleeps; and wakes as that goes again.
    let was = words_at(&mut doc, block).clone();
    words_at(&mut doc, block).push_str(" Now.");
    let (without, _, _) = of(&doc, &design, &Nearer::default());
    assert_eq!(of(&doc, &design, &asked), (without, 0, "a".to_owned()));
    // What was asked in no surroundings holds as it did, whatever is written there.
    let mut always = one.clone();
    always.as_object_mut().unwrap().remove("asked");
    let always = adjusted(json!([always]));
    assert_eq!((of(&doc, &design, &always).1, of(&doc, &design, &always).2), (1, String::new()));
    *words_at(&mut doc, block) = was;
    assert_eq!(of(&doc, &design, &asked), (has + 1, 1, String::new()));
    // So it is where its letters are of another size; and what else was said of it alone holds all the same.
    let size = |size: f64| json!({"id": "s", "element": "e1", "on": "paragraph", "from": one["from"], "said": {"size": {"by": size}}});
    let larger = adjusted(json!([one, size(1.0)]));
    let now = made(&doc, &design, &larger);
    let look = ask(&now, &place("e1", block), 0, None, false).look();
    let usual = ask(&book, &place("e1", block), 0, None, false).look().size;
    assert_eq!((look.size, look.more_lines, told(&now, &[]).asleep), (usual + 1.0, 0, vec!["a".to_owned()]));
}

#[test]
fn a_paragraph_that_is_divided_or_joined_is_no_more_the_one_that_was_asked_for_a_line() {
    let (doc, design, book, block, has) = longer();
    let of = |doc: &Document, asked: &[&Value]| {
        let now = made(doc, &design, &adjusted(json!(asked)));
        let count = |block: u32| lines(&maps(&now), "e1", block).len();
        ((count(block), count(block + 1)), told(&now, &[]).asleep.join(" "))
    };
    let plain = |doc: &Document| of(doc, &[]).0;
    // Divided in two, both of which are of what was asked: from its first letter to the place after its last.
    let mut two = doc.clone();
    let all = words_at(&mut two, block).clone();
    let middle = all.len() / 2;
    *words_at(&mut two, block) = all[..middle].to_owned();
    two.sections[0].blocks.insert(block as usize + 1, para(vec![text(&all[middle..])]));
    let one = lines_asked(&book, block, (block + 1, 9), 1);
    assert_eq!(of(&two, &[&one]), (plain(&two), "a".to_owned()));
    // An empty one after it, as where another is to be written there, takes nothing from it; nor does what is written there.
    let mut after = doc.clone();
    after.sections[0].blocks.insert(block as usize + 1, para(vec![text("So it was.")]));
    assert_eq!(of(&after, &[&one]), ((has + 1, 1), String::new()));
    let acts = |doc: &Document| {
        let nearer = adjusted(json!([one]));
        let now = made(doc, &design, &nearer);
        let mut pages = told(&now, &[]);
        crate::tell::on_pages::tell(&mut pages, &now, &nearer.adjusted);
        pages.pages.iter().filter(|page| page.adjusted == ["a"]).count()
    };
    assert!(acts(&after) > 0 && acts(&two) == 0);
    // And joined with the next.
    let mut joined = doc.clone();
    let next = words_at(&mut joined, block + 1).clone();
    words_at(&mut joined, block).push_str(&next);
    joined.sections[0].blocks.remove(block as usize + 1);
    assert_eq!(of(&joined, &[&lines_asked(&book, block, (block, 9), 1)]), (plain(&joined), "a".to_owned()));
}

#[test]
fn a_paragraph_and_some_words_are_set_as_was_said_of_them_alone() {
    let design = small(280.0, 400.0, json!({}));
    let words = para(vec![text("one two "), marked("three four", &["em"]), text(" five")]);
    let doc = of(vec![prose(30, 1), words, prose(30, 2)]);
    let at = |block: u32, at: u32| json!({"steps": [{"block": block}], "at": at});
    let book = made(
        &doc,
        &design,
        &adjusted(json!([
            {"id": "p", "element": "e1", "on": "paragraph", "from": at(0, 0), "to": at(0, 9), "said": {"size": {"by": 2}}},
            {"id": "w", "element": "e1", "on": "words", "from": at(1, 4), "to": at(1, 11), "said": {"size": {"by": 1.5}, "weight": 700}},
            {"id": "n", "element": "e1", "on": "paragraph", "from": {"steps": ["name"], "at": 0}, "said": {"size": 30}},
            {"id": "g", "element": "gone", "on": "paragraph", "from": at(0, 0), "said": {"size": 30}}
        ])),
    );
    let plain = made(&doc, &design, &Nearer::default());
    let size = |book: &Book, block: u32, at: u32| ask(book, &place("e1", block), at, None, true).look();
    let usual = size(&plain, 2, 0).size;
    assert_eq!((size(&book, 0, 3).size, size(&book, 2, 3).size), (usual + 2.0, usual));
    // Of some words: from the middle of a stretch into the next, each with its own marks besides.
    let seen = [0, 4, 8, 11].map(|at| size(&book, 1, at)).map(|look| (look.size - usual, look.weight, look.italic));
    assert_eq!(seen, [(0.0, 400, false), (1.5, 700, false), (1.5, 700, true), (0.0, 400, true)]);
    assert_eq!(told(&book, &[]).asleep, ["g"]);
    let heading = Asked {
        kind: Kind::Text,
        style: "heading-1".into(),
        spot: Spot { place: Place { element: Some("e1".into()), steps: vec![Step::Name] }, at: 0 },
        letter: false,
        to: Some(5),
        cell: None,
    };
    let heading = look(&book, &heading).unwrap();
    assert_eq!((heading.look().size, heading.path.as_deref()), (30.0, Some("styles/heading-1")));
    assert_eq!(heading.words.as_deref(), Some("First"));
    // Where everything like it is said: of words that look otherwise, by their own style; of others nowhere.
    let path = |at: u32| ask(&plain, &place("e1", 1), at, None, true).path;
    assert_eq!((path(0), path(9).as_deref()), (None, Some("styles/em")));
    assert_eq!(ask(&plain, &place("e1", 1), 0, None, false).path.as_deref(), Some("styles/text"));
}

#[test]
fn what_is_said_within_an_element_holds_there_and_in_all_under_it() {
    let design = small(280.0, 300.0, json!({}));
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = vec![
        section("a", 1, "One", vec![prose(60, 1)]),
        section("b", 1, "Two", vec![prose(160, 2)]),
        section("c", 2, "Under two", vec![prose(160, 3)]),
        section("d", 1, "Three", vec![prose(60, 4)]),
    ];
    let within = json!({
        "b": {"styles/text/size": {"by": 1}, "pages/text/inner": {"by": 30}},
        "c": {"styles/text/size": {"by": 1}, "styles/heading-2/size": 20, "nothing/there": 3}
    });
    let book = made(&doc, &design, &nearer(json!([]), within));
    let usual = design.look(&design.paragraph("text", 0, &[])).size;
    let sizes = ["a", "b", "c", "d"].map(|id| ask(&book, &place(id, 0), 0, None, false).look().size - usual);
    assert_eq!(sizes, [0.0, 1.0, 2.0, 0.0]);
    // Its text is narrower at the spine, on the pages of the document, which the margins of its own say no more of.
    let all = maps(&book);
    // The room it was set in, which a line that has no room for its words is wider than.
    let at_spine = |map: &PageMap, line: &MapLine| match map.left {
        true => 300.0 - line.x - line.room.unwrap_or(line.width),
        false => line.x - 20.0,
    };
    for map in &all {
        let text = map.boxes.iter().find(|of| of.carries == "text").unwrap();
        assert_eq!(text.x, 20.0);
        for thing in text.things.iter().filter(|thing| thing.kind == Kind::Text) {
            let inner = ["b", "c"].contains(&thing.place.element.as_deref().unwrap());
            for line in thing.lines.iter().flatten() {
                // A letter may reach a little past where its line begins.
                let at_spine = at_spine(map, line);
                assert!(at_spine >= if inner { 29.0 } else { -1.0 }, "{at_spine} {:?}", thing.place);
            }
        }
    }
    let on = |id: &str| {
        all.iter()
            .filter(|map| map.boxes.iter().any(|of| of.things.iter().any(|t| t.place.element.as_deref() == Some(id))))
            .count()
    };
    assert!(on("b") > 1 && on("a") + on("b") + on("c") + on("d") > all.len(), "no page begins where it does");
    assert_eq!(all[0].paths["inner"], "pages/text/inner");
    // What cannot be read is told of.
    assert!(book.flow.read.said.is_empty(), "{:?}", book.flow.read.said);
}

#[test]
fn the_top_and_the_foot_said_within_an_element_hold_on_the_pages_that_begin_in_it() {
    let design = small(280.0, 300.0, json!({}));
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = vec![
        section("a", 1, "One", vec![prose(60, 1)]),
        section("b", 1, "Two", (0..8).map(|n| prose(90, 10 + n)).collect()),
        section("c", 1, "Three", (0..4).map(|n| prose(90, 30 + n)).collect()),
    ];
    let within = json!({"b": {"pages/text/top": 50, "pages/text/foot": {"by": 20}, "pages/text/outer": {"by": 25}}});
    let book = made(&doc, &design, &nearer(json!([]), within));
    let all = maps(&book);
    let begins = |map: &PageMap| map.from.as_ref().and_then(|from| from.place.element.as_deref().map(str::to_owned));
    assert!(all.iter().filter(|map| begins(map).as_deref() == Some("b")).count() > 2);
    for map in &all {
        let text = map.boxes.iter().find(|of| of.carries == "text").unwrap();
        let ours = begins(map).as_deref() == Some("b");
        let (top, foot) = if ours { (50.0, 300.0) } else { (20.0, 320.0) };
        assert_eq!((text.y, text.y + text.height), (top, foot), "page {}", map.number);
        let margins = map.margins.unwrap();
        let said = if ours { (50.0, 40.0, 45.0) } else { (20.0, 20.0, 20.0) };
        assert_eq!((margins.top, margins.foot, margins.outer), said, "page {}", map.number);
        assert_eq!(map.begins_in.first(), begins(map).as_ref());
    }
    // The outer margin is at the left of a page at the left, also of a paragraph that goes on there from the right.
    let mut sides: HashMap<u32, HashSet<bool>> = HashMap::new();
    for map in &all {
        let text = map.boxes.iter().find(|of| of.carries == "text").unwrap();
        for thing in text.things.iter().filter(|thing| thing.place.element.as_deref() == Some("b")) {
            let Some(Step::Block(block)) = thing.place.steps.first() else { continue };
            sides.entry(*block).or_default().insert(map.left);
            for line in thing.lines.iter().flatten() {
                match map.left {
                    // A letter may reach a little past where its line begins.
                    true => assert!(line.x >= 44.0, "{} on page {}", line.x, map.number),
                    false => {
                        let room = line.x + line.room.unwrap_or(line.width);
                        assert!(room <= 275.01, "{room} on page {}", map.number);
                    }
                }
            }
        }
    }
    assert!(sides.values().any(|sides| sides.len() == 2), "a paragraph goes on over the spine: {sides:?}");
    nothing_is_lost(&book.flow, &book.pages);
}

#[test]
fn what_is_said_of_one_page_goes_with_its_letter() {
    let mut design = small(280.0, 300.0, json!({}));
    say(&mut design, json!({"boxes": {"number": shows("page-number", json!({"foot": -15, "width": 40}))}}));
    let mut doc = with_number(&of((0..40).map(|n| prose(50, n)).collect()));
    let plain = made(&doc, &design, &Nearer::default());
    let third = map(&plain, 2);
    let from = third.from.clone().unwrap();
    let there = json!({"steps": from.place.steps, "at": from.at});
    let one = adjusted(json!([
        {"id": "p", "element": "e1", "on": "page", "from": there, "said": {"inner": 60, "top": {"by": 10}}},
        {"id": "b", "element": "e1", "on": "box", "box": "number", "from": there, "said": {"width": {"by": 20}}},
        {"id": "g", "element": "e1", "on": "box", "box": "gone", "from": there, "said": {"width": 20}}
    ]));
    let book = made(&doc, &design, &one);
    let seen = |book: &Book| -> Vec<(f64, f64, f64)> {
        let number = |map: &PageMap| map.boxes.iter().find(|of| of.name == "number").unwrap().width;
        maps(book).iter().map(|map| (map.margins.unwrap().inner, map.margins.unwrap().top, number(map))).collect()
    };
    let is = |n: usize, all: &[(f64, f64, f64)]| {
        for (page, of) in all.iter().enumerate() {
            assert_eq!(*of, if page == n { (60.0, 30.0, 60.0) } else { (20.0, 20.0, 40.0) }, "{page} of {all:?}");
        }
    };
    is(2, &seen(&book));
    // Pages before it are as they were, and those after it follow.
    assert_eq!(told(&book, &[]).pages[1].stamp, told(&plain, &[]).pages[1].stamp);
    // A page more before it, and it is the next that has it.
    let more: Vec<_> = (0..11).map(|n| prose(50, n + 90)).collect();
    let count = more.len() as u32;
    doc.sections[0].blocks.splice(0..0, more);
    let Step::Block(n) = from.place.steps[0] else { panic!() };
    let moved = json!({"steps": [{"block": n + count}], "at": from.at});
    let mut then = one.clone();
    then.adjusted.iter_mut().for_each(|a| a.from = serde_json::from_value(moved.clone()).unwrap());
    let later = made(&doc, &design, &then);
    let there = seen(&later).iter().position(|of| of.0 == 60.0).unwrap();
    assert!(there > 2);
    is(there, &seen(&later));
    // Followed from before, it is the same as made so.
    let mut follows =
        Book::new(read_whole(&doc, &design, &Nearer::default(), "chicago-author-date", None), design.clone());
    follows.follow(read_whole(&doc, &design, &then, "chicago-author-date", None));
    assert_eq!(told(&follows, &[]), told(&later, &[]));
}

#[test]
fn a_picture_is_as_wide_as_was_said_of_it_alone_or_of_all() {
    let mut design = small(280.0, 400.0, json!({}));
    let doc = of(vec![prose(20, 1), shot(50, None, None, "What it is."), prose(20, 2), shot(0, None, None, "")]);
    let wide = |design: &Design, nearer: &Nearer| -> Vec<f64> {
        let book = made(&doc, design, nearer);
        things(&maps(&book), Kind::Picture).map(|t| t.2.width).collect()
    };
    let one = |said: Value| {
        adjusted(
            json!([{"id": "a", "element": "e1", "on": "picture", "from": {"steps": [{"block": 1}], "at": 0}, "said": said}]),
        )
    };
    assert_eq!(wide(&design, &Nearer::default()), [140.0, 280.0]);
    assert_eq!(wide(&design, &one(json!({"width": 100}))), [100.0, 280.0]);
    assert_eq!(wide(&design, &one(json!({"width": {"by": 14}}))), [154.0, 280.0]);
    // Said of all, the writer's own word about one of them in the text holds over it.
    design.styles.get_mut("figure").unwrap().insert("width".into(), 200.into());
    assert_eq!(wide(&design, &Nearer::default()), [140.0, 200.0]);
    assert_eq!(wide(&design, &one(json!({"width": 100}))), [100.0, 200.0]);
}

#[test]
fn it_is_told_where_the_design_says_what_a_text_in_a_box_looks_like() {
    let design = with(json!({
        "pages": {"text": {"width": 400, "height": 400, "outer": 120, "boxes": {
            "terms": {"carries": {"element": "t"}, "outer": -100, "width": 90, "style": {"size": 8}}
        }}},
        "styles": {"text-after-heading-1": {"size": 12}}
    }));
    let mut doc = of(vec![prose(40, 1), prose(40, 2)]);
    doc.sections.push(section("t", 2, "Terms", vec![prose(12, 3), prose(12, 4)]));
    let book = made(&doc, &design, &Nearer::default());
    let told = |element: &str, block: u32| ask(&book, &place(element, block), 0, None, false);
    let (first, second, boxed) = (told("e1", 0), told("e1", 1), told("t", 1));
    assert_eq!((first.look().size, first.paths["size"].as_str()), (12.0, "styles/text-after-heading-1/size"));
    // What else is told is of the design itself.
    let own = second.paths.keys().filter(|name| !name.contains('/')).count();
    assert_eq!((second.path.as_deref(), own), (Some("styles/text"), 0));
    assert_eq!((boxed.look().size, boxed.paths["size"].as_str()), (8.0, "pages/text/boxes/terms/style/size"));
    let all = maps(&book);
    let of = all.iter().flat_map(|map| &map.boxes).find(|of| of.name == "terms").unwrap();
    assert_eq!((of.path.as_deref(), of.by_line), (Some("pages/text/boxes/terms"), false));
}

#[test]
fn the_number_of_an_element_is_told_of_and_changed_though_it_has_no_name() {
    let mut design = small(280.0, 400.0, json!({"heading-chapter": {"sign": "1"}}));
    design.levels = vec!["chapter".into()];
    let chapter = json!({"called": "Chapter", "numbered": "always"});
    design.parts.insert("chapter".into(), serde_json::from_value(chapter).unwrap());
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = ["a", "b", "c"].map(|id| section(id, 1, "", vec![prose(20, 1)])).into();
    let name = |id: &str| Place { element: Some(id.into()), steps: vec![Step::Name] };
    let of = |book: &Book, id: &str| {
        let spot = Spot { place: name(id), at: 0 };
        look(book, &Asked { kind: Kind::Text, style: String::new(), spot, letter: false, to: None, cell: None })
            .unwrap()
    };
    let numbers =
        |book: &Book| -> Vec<Option<String>> { book.flow.read.elements.iter().map(|e| e.number.clone()).collect() };
    let plain = made(&doc, &design, &Nearer::default());
    assert_eq!(numbers(&plain), [1, 2, 3].map(|n| Some(n.to_string())));
    assert_eq!(things(&maps(&plain), Kind::Text).filter(|t| t.2.place == name("b")).count(), 1, "it stands alone");
    let told = of(&plain, "b");
    assert_eq!((told.division.as_deref(), told.path.as_deref()), (Some("Chapter"), Some("styles/heading-chapter")));
    assert_eq!(told.look().sign.as_str(), "1");
    // Said of one alone, it has another form, or none, and then it is not counted.
    let one = |said: Value| {
        adjusted(
            json!([{"id": "n", "element": "b", "on": "paragraph", "from": {"steps": ["name"], "at": 0}, "said": said}]),
        )
    };
    let roman = made(&doc, &design, &one(json!({"numbered": true, "sign": "Chapter I"})));
    assert_eq!(numbers(&roman)[1].as_deref(), Some("II"));
    let none = made(&doc, &design, &one(json!({"numbered": false})));
    assert_eq!(numbers(&none), [Some("1".to_owned()), None, Some("2".to_owned())]);
    // Nothing of it is printed, and it is told of all the same, so that it can be had again.
    assert_eq!(things(&maps(&none), Kind::Text).filter(|t| t.2.place == name("b")).count(), 0);
    assert!(!of(&none, "b").look().numbered);
    // In an element it holds for what stands in it.
    let within = nearer(json!([]), json!({"c": {"styles/heading-chapter/sign": "A"}}));
    assert_eq!(numbers(&made(&doc, &design, &within))[2].as_deref(), Some("C"));
}

#[test]
fn whether_a_chapter_has_its_number_and_how_it_stands_to_the_name_is_told_and_said_at_the_name() {
    let design = |chapter: Value| {
        let mut design = small(280.0, 400.0, json!({"heading-chapter": {"sign": "1"}}));
        design.levels = vec!["chapter".into()];
        design.parts.insert("chapter".into(), serde_json::from_value(chapter).unwrap());
        design
    };
    let names = ["Tides", "Shores", "Winds"];
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = names.map(|name| section(name, 1, name, vec![prose(20, 1)])).into();
    let name = |id: &str| Place { element: Some(id.into()), steps: vec![Step::Name] };
    let of = |book: &Book, id: &str| {
        let spot = Spot { place: name(id), at: 0 };
        let asked = Asked { kind: Kind::Text, style: String::new(), spot, letter: false, to: None, cell: None };
        let told = everything(book, &AskedOf::Thing(asked)).unwrap();
        (told.look["numbered"] == true, told.look["parts/numbered"].clone(), told.look["parts/together"].clone())
    };
    // The words of a name as they are printed, its number among them.
    let printed = |book: &Book| -> Vec<String> {
        let items = book.flow.read.items.iter().filter(|item| item.place.steps == [Step::Name]);
        let words = items.filter_map(|item| match &item.what {
            super::reading::What::Text(text) => Some(text.ready.text.replace('\u{a0}', " ")),
            _ => None,
        });
        words.collect()
    };
    let book = |chapter: Value, nearer: &Nearer| made(&doc, &design(chapter), nearer);
    let none = Nearer::default();
    // As its level says it: the number is there though the style of the name says nothing of one, and over the name.
    let over = book(json!({"numbered": "always", "together": "over"}), &none);
    assert_eq!(printed(&over), ["1\nTides", "2\nShores", "3\nWinds"]);
    assert_eq!(of(&over, "Tides"), (true, json!("always"), json!("over")));
    let all =
        everything(&over, &AskedOf::Level { level: "chapter".into(), look: crate::tell::everything::OfLevel::Name });
    let all = all.unwrap();
    assert_eq!((&all.look["numbered"], &all.look["parts/together"]), (&json!(true), &json!("over")));
    assert_eq!(all.paths["numbered"], "parts/chapter/numbered");
    // A chapter with a name has none where only those without one have.
    let nameless = book(json!({"numbered": "nameless"}), &none);
    assert_eq!(of(&nameless, "Tides"), (false, json!("nameless"), json!("before")));
    // Said of one alone, whether it has one and how it stands; that its lines are not parted is another thing.
    let one =
        adjusted(json!([{"id": "n", "element": "Shores", "on": "paragraph", "from": {"steps": ["name"], "at": 0},
                               "said": {"numbered": true, "setTogether": "under", "together": true}}]));
    let shores = book(json!({"numbered": "nameless"}), &one);
    assert_eq!(printed(&shores), ["Tides", "Shores\n2", "Winds"]);
    assert_eq!(of(&shores, "Shores"), (true, json!("nameless"), json!("under")));
    // And said in an element, of those that stand in it.
    let said = json!({"Winds": {"parts/chapter/numbered": "always", "parts/chapter/together": "before"}});
    let winds = book(json!({"numbered": "never", "together": "over"}), &nearer(json!([]), said));
    assert_eq!(printed(&winds), ["Tides", "Shores", "1 Winds"]);
    assert_eq!(of(&winds, "Winds"), (true, json!("always"), json!("before")));
}

#[test]
fn the_number_of_a_chapter_where_it_stands_with_its_name_is_told_of_and_said_alone() {
    let mut design = small(280.0, 400.0, json!({"heading-chapter": {"sign": "1", "size": 12}}));
    design.levels = vec!["chapter".into()];
    design.parts.insert("chapter".into(), serde_json::from_value(json!({"numbered": "always"})).unwrap());
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = ["Tides", "Shores"].map(|name| section(name, 1, name, vec![prose(20, 1)])).into();
    let of = |book: &Book, id: &str| {
        let spot = Spot { place: Place { element: Some(id.into()), steps: vec![Step::Number] }, at: 0 };
        look(book, &Asked { kind: Kind::Text, style: String::new(), spot, letter: false, to: None, cell: None })
            .unwrap()
    };
    // The size of the first letter of each name, which is its number.
    let sizes = |book: &Book| -> Vec<f64> {
        let names = book.flow.read.items.iter().filter(|item| item.place.steps == [Step::Name]);
        let first = names.filter_map(|item| match &item.what {
            super::reading::What::Text(text) => Some(text.ready.look_at(0).size),
            _ => None,
        });
        first.collect()
    };
    let plain = made(&doc, &design, &Nearer::default());
    assert_eq!(sizes(&plain), [12.0, 12.0]);
    let told = of(&plain, "Shores");
    assert_eq!((told.look().size, told.path.as_deref()), (12.0, Some("styles/heading-chapter-sign")));
    // Said of the number of the shores alone, it is larger there, and not its name, nor the number of the tides.
    let said = json!({"size": 20, "colour": "#aa0000"});
    let alone = adjusted(json!([{"id": "n", "element": "Shores", "on": "paragraph",
                                 "from": {"steps": ["number"], "at": 0}, "said": said}]));
    let one = made(&doc, &design, &alone);
    assert_eq!(sizes(&one), [12.0, 20.0]);
    assert_eq!((of(&one, "Shores").look().size, of(&one, "Tides").look().size), (20.0, 12.0));
    assert_eq!(of(&one, "Shores").look().colour, "#aa0000");
}

#[test]
fn everything_about_a_page_and_a_box_is_told_with_where_the_design_says_it() {
    let design = with(json!({
        "colours": {"pale": "#eeeeee"},
        "pages": {
            "text": {
                "width": 280, "height": 400, "ground": "@pale",
                "boxes": {"number": shows("page-number", json!({"foot": -30, "inset": 2}))},
                "left": {"boxes": {"number": {"inset": 4}}},
            },
            "opening": {"inner": 50, "boxes": {"number": {"width": 60}}},
        },
        "uses": {"level-1": {"page": "opening", "then": ["text"]}},
        "notes": {"before": 9},
    }));
    let doc = with_number(&of(vec![prose(400, 3), prose(400, 5), prose(400, 7)]));
    let from = maps(&Book::new(read_whole(&doc, &design, &Nearer::default(), "apa", None), design.clone()));
    let spot = from[2].from.clone().unwrap();
    let said = json!({"top": {"by": 6}, "boxes/text/columns": 2});
    let alone = json!([{"id": "p", "element": "e1", "on": "page",
                        "from": {"steps": spot.place.steps, "at": spot.at}, "said": said}]);
    let book = made(&doc, &design, &adjusted(alone));
    let of = |asked: AskedOf| everything(&book, &asked).unwrap();
    let page = |page: usize| of(AskedOf::Page { page });
    let first = page(1);
    assert_eq!((&first.look["inner"], first.paths["inner"].as_str()), (&json!(50.0), "pages/opening/inner"));
    assert_eq!((first.paths["ground"].as_str(), first.named["ground"].as_str()), ("pages/text/ground", "@pale"));
    assert_eq!(first.look["ground"], "#eeeeee");
    assert_eq!((&first.look["boxes/text/columns"], first.paths.get("boxes")), (&json!(1), None));
    assert_eq!(first.paths["boxes/text/columns"], "pages/text/boxes/text/columns");
    // What is said of one page alone is told of that.
    assert_eq!((&page(3).look["boxes/text/columns"], &page(4).look["boxes/text/columns"]), (&json!(2), &json!(1)));
    let more = |n: usize| page(n).look["top"].as_f64().unwrap();
    assert_eq!(more(3) - more(4), 6.0);
    // Of a box each of its settings is said where the design has it, and not at one side where it is no other there.
    let number = |page: usize| of(AskedOf::Box { page, name: "number".into() });
    assert_eq!(number(1).paths["width"], "pages/opening/boxes/number/width");
    assert_eq!(number(1).paths["foot"], "pages/text/boxes/number/foot");
    assert_eq!(
        (&number(2).look["inset"], number(2).paths["inset"].as_str()),
        (&json!(4.0), "pages/text/left/boxes/number/inset")
    );
    assert_eq!(number(2).paths["ground"], "pages/text/boxes/number/ground");
    assert_eq!(number(1).look["carries"], json!({"element": "page-number"}));
    assert!(everything(&book, &AskedOf::Box { page: 1, name: "gone".into() }).is_none());
    assert!(everything(&book, &AskedOf::Page { page: 99 }).is_none());
    // And what is said of no page: of the document, where a heading has it of what is like it.
    let document = of(AskedOf::Document { document: true });
    assert_eq!(
        (&document.look["notes/before"], document.paths["notes/before"].as_str()),
        (&json!(9.0), "notes/before")
    );
    assert_eq!(document.look["designs"], json!(["text", "opening"]));
    // Its size and its margins are those of the design that all pages are based on, whatever an opening says of itself.
    assert_eq!(document.look["pages/text/width"], page(3).look["width"]);
    assert_eq!(document.paths["pages/text/width"], "pages/text/width");
    assert!(!document.look.contains_key("pages/opening/top"));
    let name = Asked {
        kind: Kind::Text,
        style: String::new(),
        spot: Spot { place: Place { element: Some("e1".into()), steps: vec![Step::Name] }, at: 0 },
        letter: false,
        to: None,
        cell: None,
    };
    let name = of(AskedOf::Thing(name));
    assert_eq!(
        (&name.look["uses/page"], name.paths["uses/begins"].as_str()),
        (&json!("opening"), "uses/level-1/begins")
    );
    assert_eq!((&name.look["parts/named"], name.paths["parts/named"].as_str()), (&json!(true), "parts/level-1/named"));
}

#[test]
fn everything_about_a_picture_and_a_table_is_told() {
    let grid = table(2, 2, |r, c| vec![text(&format!("{r} and {c}"))]);
    let doc = of(vec![shot(100, None, None, "a"), Block::Table(grid)]);
    let book = made(&doc, &small(280.0, 400.0, json!({})), &Nearer::default());
    let of = |kind: Kind| {
        let maps = maps(&book);
        let thing = things(&maps, kind).next().unwrap().2.clone();
        let (style, spot) = (thing.style, Spot { place: thing.place, at: 0 });
        everything(&book, &AskedOf::Thing(Asked { kind, style, spot, letter: false, to: None, cell: None })).unwrap()
    };
    let picture = of(Kind::Picture);
    assert!(["captionAt", "tone", "align", "showX", "notes/at"].iter().all(|name| picture.look.contains_key(*name)));
    let table = of(Kind::Table);
    assert!(["captionAt", "lines", "cellRoom", "before"].iter().all(|name| table.look.contains_key(*name)));
    assert_eq!(table.named.get("ground"), None);
}

#[test]
fn what_is_said_on_the_page_holds_over_what_the_text_says_of_a_picture_and_a_table() {
    let mut grid = table(2, 2, |r, c| vec![text(&format!("{r} and {c}"))]);
    (grid.width, grid.align) = (50, Some(Stand::Left));
    let doc = of(vec![shot(30, Some(Stand::Left), None, "A shore."), Block::Table(grid)]);
    let design = small(280.0, 400.0, json!({}));
    let on = |on: &str, block: u32, said: Value| {
        let from = json!({"steps": [{"block": block}], "at": 0});
        json!({"id": format!("{on}{block}"), "element": "e1", "on": on, "from": from, "said": said})
    };
    let of = |all: Value| {
        let book = made(&doc, &design, &adjusted(all));
        let map = map(&book, 0);
        let thing = |kind: Kind| map.boxes.iter().flat_map(|of| &of.things).find(|t| t.kind == kind).unwrap().clone();
        let told = |kind: Kind| {
            let MapThing { style, place, .. } = thing(kind);
            let asked = Asked { kind, style, spot: Spot { place, at: 0 }, letter: false, to: None, cell: None };
            look(&book, &asked).unwrap().look["wide"].clone()
        };
        [Kind::Picture, Kind::Table].map(|kind| (thing(kind).x - 20.0, thing(kind).width, told(kind)))
    };
    // As the text says, and that is what is told of them.
    let [picture, table] = of(json!([]));
    assert!(picture.0.abs() < 0.1 && (picture.1 - 84.0).abs() < 0.1 && picture.2 == json!(0.3), "{picture:?}");
    assert!(table.0.abs() < 0.1 && (table.1 - 140.0).abs() < 0.1 && table.2 == json!(0.5), "{table:?}");
    let said = json!({"wide": 0.6, "align": "end"});
    let [picture, table] = of(json!([on("picture", 0, said.clone()), on("table", 2, said)]));
    for (x, width, wide) in [picture, table] {
        assert!((x - 112.0).abs() < 0.1 && (width - 168.0).abs() < 0.1 && wide == json!(0.6), "{x} {width} {wide}");
    }
}

#[test]
fn a_kind_is_told_as_the_design_has_it_whether_anything_is_of_it_or_not() {
    let mut doc = of(vec![para(vec![text("Nothing here is of the kinds.")])]);
    doc.kinds = vec![
        OwnKind { id: "k1".into(), name: "Letter".into(), based_on: "quote".into(), ..OwnKind::default() },
        OwnKind { id: "k2".into(), name: "Ship".into(), family: Family::Words, ..OwnKind::default() },
    ];
    let design = with(json!({
        "colours": {"accent": "#aa0000"},
        "styles": {"quote": {"italic": true}, "k1": {"colour": "@accent"}, "k2": {"weight": 700}},
    }));
    let book = made(&doc, &design, &Nearer::default());
    let kind = |style: &str| everything(&book, &AskedOf::Kind { style: style.into() }).unwrap();
    // A kind of the writer's own has what it is based on, and its own over that.
    let letter = kind("k1");
    assert_eq!((&letter.look["italic"], &letter.look["colour"]), (&json!(true), &json!("#aa0000")));
    assert_eq!((letter.path.as_deref(), letter.named["colour"].as_str()), (Some("styles/k1"), "@accent"));
    // Words are as the running text, with what the kind says over it.
    let ship = kind("k2");
    assert_eq!((&ship.look["weight"], &ship.look["italic"]), (&json!(700), &json!(false)));
    // And a kind that comes with Glaukopis, which nothing in the document is of either.
    assert_eq!(kind("quote").look["italic"], json!(true));
    // What stands about words is told of a paragraph as a whole, and of words as their kind says it, not as the text about
    // them does; and of nothing that has none.
    let design = with(json!({"styles": {
        "text": {"signBefore": "(", "signAfter": ")"},
        "quote": {"signAfter": null},
        "k2": {"signAfter": "!"},
        "mention": {"signBefore": 5},
    }}));
    let mut doc = doc.clone();
    let words = Inline::Text { text: "ship".into(), marks: [("kind".to_owned(), json!({"name": "k2"}))].into() };
    doc.sections[0].blocks = vec![Block::of_kind("caption", vec![words]), Block::of_kind("k1", vec![text("One")])];
    let book = made(&doc, &design, &Nearer::default());
    let about = |told: LookTold| SIGNS_ABOUT.map(|name| told.look.get(name).and_then(Value::as_str).map(str::to_owned));
    let of = |style: &str| about(everything(&book, &AskedOf::Kind { style: style.into() }).unwrap());
    let said = |before: &str, after: &str| [Some(before.to_owned()), Some(after.to_owned())];
    assert_eq!([of("k1"), of("k2"), of("mention")], [said("(", ""), said("", "!"), said("", "@quotation-mark")]);
    assert_eq!([of("caption"), of("heading-1"), of("note"), of("abstract")], [(); 4].map(|()| said("(", ")")));
    for none in ["em", "item-sign", "contents-1", "title-page-date", "equation", "table", "reference", "note-call"] {
        assert_eq!(of(none), [None, None], "{none}");
    }
    assert_eq!(printed(&book.flow.read)[1..], ["(ship!)", "(One"]);
    let place: Place =
        serde_json::from_value(json!({"element": book.flow.read.elements[0].id, "steps": [{"block": 0}]})).unwrap();
    let thing = |letter: bool| {
        let (style, spot) = ("caption".to_owned(), Spot { place: place.clone(), at: 0 });
        about(
            everything(&book, &AskedOf::Thing(Asked { kind: Kind::Text, style, spot, letter, to: None, cell: None }))
                .unwrap(),
        )
    };
    assert_eq!([thing(false), thing(true)], [said("(", ")"), [None, None]]);
    let asked: AskedOf = serde_json::from_value(json!({"style": "k1"})).unwrap();
    assert_eq!(asked, AskedOf::Kind { style: "k1".into() });
}

#[test]
fn what_is_said_to_be_in_the_language_of_the_document_is_in_that() {
    let mut doc = Document { language: Some("nb".into()), ..Default::default() };
    doc.sections = vec![section("a", 1, "En", vec![prose(30, 1)])];
    let at = json!({"steps": [{"block": 0}], "at": 0});
    let own = |on: &str, to: Value| json!([{"id": "1", "element": "a", "on": on, "from": at, "to": to, "said": {"language": null}}]);
    let design = small(280.0, 300.0, json!({}));
    for said in [own("paragraph", json!(null)), own("words", json!({"steps": [{"block": 0}], "at": 6}))] {
        let book = made(&doc, &design, &adjusted(said));
        assert_eq!(ask(&book, &place("a", 0), 0, None, false).look().language.as_deref(), Some("nb"));
    }
}

#[test]
fn whether_names_and_authors_are_printed_holds_within_an_element_and_where_there_are_no_levels() {
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = [("a", 1, "One"), ("b", 2, "Under one"), ("c", 1, "Two"), ("d", 2, "Under two")]
        .map(|(id, level, name)| Section {
            authors: vec!["Bo Wren".into()],
            ..section(id, level, name, vec![prose(9, 1)])
        })
        .into();
    // Of each element, whether its name is printed, and its authors; the panel is told the same.
    let printed = |design: Value, within: Value| {
        let design = with(
            json!({"pages": {"text": {"width": 300, "height": 440}}, "parts": design["parts"], "levels": design["levels"]}),
        );
        let book = made(&doc, &design, &nearer(json!([]), within));
        let maps = maps(&book);
        let is = |id: &str, name: &str| {
            things(&maps, Kind::Text)
                .any(|(.., thing)| thing.place.element.as_deref() == Some(id) && thing.style.contains(name))
        };
        ["a", "b", "c", "d"].map(|id| {
            let there = (is(id, "heading"), is(id, "byline"));
            let told = ask(&book, &Place { element: Some(id.into()), steps: vec![Step::Name] }, 0, None, false).look;
            let authors = if there.1 { "under" } else { "nowhere" };
            assert_eq!((&told["parts/named"], &told["parts/authors"]), (&there.0.into(), &authors.into()), "{id}");
            there
        })
    };
    for (of, levels) in [("level-2", json!([])), ("part", json!(["chapter", "part"]))] {
        let of_none = json!({"levels": levels, "parts": {}});
        assert_eq!(printed(of_none.clone(), json!({})), [(true, false); 4]);
        let said = json!({(of): {"named": false, "authors": "under"}});
        let whole = printed(json!({"levels": levels, "parts": said}), json!({}));
        assert_eq!(whole, [(true, false), (false, true), (true, false), (false, true)], "{of}");
        let within = json!({"c": {format!("parts/{of}/named"): false, format!("parts/{of}/authors"): "under"}});
        assert_eq!(printed(of_none, within), [(true, false), (true, false), (true, false), (false, true)], "{of}");
    }
}

#[test]
fn a_name_begins_as_its_level_or_it_alone_says_also_in_a_new_column() {
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    doc.sections = ["a", "b"].map(|id| section(id, 1, "One", vec![prose(9, 1)])).into();
    let page = json!({"width": 300, "height": 440, "inner": 20, "outer": 20, "boxes": {"text": {"columns": 2, "even": false}}});
    // The page and the column that the second name stands in, and how that is told.
    let begins = |uses: Value| {
        let book = made(&doc, &with(json!({"pages": {"text": page}, "uses": uses})), &Nearer::default());
        let maps = maps(&book);
        let name = Place { element: Some("b".into()), steps: vec![Step::Name] };
        let (map, _, thing) = things(&maps, Kind::Text).find(|(.., thing)| thing.place == name).unwrap();
        (map.number, thing.x > 140.0, ask(&book, &name, 0, None, false).look["uses/begins"].clone())
    };
    assert_eq!(begins(json!({})), (1, false, "text".into()));
    for of in ["level-1", "#b"] {
        assert_eq!(begins(json!({(of): {"begins": "page"}})), (2, false, "page".into()), "{of}");
    }
    assert_eq!(begins(json!({"#b": {"begins": "column"}})), (1, true, "column".into()));
}

#[test]
fn a_point_of_a_list_and_a_note_have_the_sign_that_was_said_of_them_alone() {
    let point = |name: &str| kind(name, vec![text("one")]);
    let noted = para(vec![text("one"), note(3, 1), text(" two"), note(3, 2)]);
    let doc = of(vec![point("item"), point("item"), point("numbered"), point("numbered"), noted]);
    // The signs of the four points, and what the text with the two notes reads.
    let signs = |all: Value| {
        let read = made(&doc, &small(280.0, 300.0, json!({})), &adjusted(all)).flow.read;
        let of = |what: &What| match what {
            What::Text(text) => {
                let sign = text.sign.as_ref().map(|sign| sign.text.to_string() + "|").unwrap_or_default();
                sign + &text.ready.text
            }
            _ => String::new(),
        };
        let notes = read.notes.iter().map(|note| note.text.as_ref().unwrap().ready.text.chars().next().unwrap());
        (
            read.items.iter().map(|item| of(&item.what).replace('\u{a0}', "|")).collect::<Vec<_>>().join(" "),
            notes.collect::<String>(),
        )
    };
    let said = |steps: Value, sign: &str| {
        let at = json!({"steps": steps, "at": 0});
        json!({"id": sign, "element": "e1", "on": "paragraph", "from": at, "to": at, "said": {"sign": sign}})
    };
    assert_eq!(signs(json!([])), ("First •|one •|one 1.|one 2.|one one1 two2".into(), "12".into()));
    let of_them = json!([
        said(json!([{"block": 1}]), "–"),
        said(json!([{"block": 3}]), "b)"),
        said(json!([{"block": 4}, {"note": 3}]), "a"),
    ]);
    assert_eq!(signs(of_them), ("First •|one –|one 1.|one b)|one onea two2".into(), "a2".into()));
}

#[test]
fn what_is_said_of_a_name_after_a_text_is_of_those_that_stand_so() {
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    let one = |id: &str, level: u8, blocks: Vec<Block>| section(id, level, "One", blocks);
    doc.sections = vec![one("a", 1, vec![]), one("b", 2, vec![prose(9, 1)]), one("c", 2, vec![prose(9, 2)])];
    let style = |id: usize| ["heading-2", "heading-part"][id];
    for (n, levels) in [json!([]), json!(["chapter", "part"])].into_iter().enumerate() {
        let styles = json!({format!("{}-after-text", style(n)): {"size": 21, "before": 3}});
        let design =
            with(json!({"pages": {"text": {"width": 300, "height": 440}}, "levels": levels, "styles": styles}));
        let book = made(&doc, &design, &Nearer::default());
        let name = |id: &str| Place { element: Some(id.into()), steps: vec![Step::Name] };
        let told = ["a", "b", "c"].map(|id| ask(&book, &name(id), 0, None, false));
        assert_eq!(told.each_ref().map(|told| told.look["size"] == json!(21.0)), [false, false, true]);
        // What the panel offers is what holds, and what is said there is told of there.
        assert_eq!(told[2].after, Some(format!("styles/{}-after-text", style(n))));
        assert_eq!(told[2].paths["size"], format!("styles/{}-after-text/size", style(n)));
    }
}
