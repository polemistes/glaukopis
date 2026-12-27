//! Boxes that each carry one element or one picture: pages that are laid one by one.

use serde_json::{Value, json};

use super::page_tests::{design, figure, figure_with, gallery, in_box, made, made_of, nothing_is_lost, pieces};
use crate::read::design::Design;
use crate::read::reading_tests::{read_with_pictures, section};
use crate::read::shapes::Around;
use crate::set::flow::{Flow, Of, Put, Stands};
use crate::set::paging::{Page, PageBox, Piece};
use glaukopis_document::fixtures::{para, text};
use glaukopis_document::{Block, Document, Section};

const STYLE: &str = super::page_tests::STYLE;

/// An element so deep, with so many words that tell it from every other.
pub(super) fn told(id: &str, level: u8, words: usize) -> Section {
    let said: Vec<String> = (0..words).map(|n| format!("{id}{n}")).collect();
    let blocks = said.chunks(60).map(|words| para(vec![text(&words.join(" "))])).collect();
    let mut of = section(id, level, &format!("Of {id}"), blocks);
    of.depth = level;
    of
}

pub(super) fn doc(sections: Vec<Section>) -> Document {
    Document { language: Some("en".into()), sections, ..Default::default() }
}

/// A box with an element, whose name is printed over it but where something else is said.
pub(super) fn element(id: &str, mut more: Value) -> Value {
    more.as_object_mut().unwrap().entry("heading").or_insert(true.into());
    carrying(json!({"element": id}), more)
}

fn carrying(carries: Value, mut more: Value) -> Value {
    more.as_object_mut().unwrap().insert("carries".into(), carries);
    more.as_object_mut().unwrap().entry("style").or_insert_with(|| json!({"size": 8, "lineSpacing": 10}));
    more
}

pub(super) fn the<'a>(page: &'a Page, name: &str) -> &'a PageBox {
    page.boxes.iter().find(|b| &*b.name == name).unwrap()
}

/// In which boxes some words stand, as `page.name`, in the order of their pages and the boxes there.
pub(super) fn stands_in(flow: &Flow, pages: &[Page], word: &str) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for page in pages {
        for (of, _) in pieces(page) {
            let here = format!("{}.{}", page.number, of.name);
            if !out.contains(&here) && in_box(flow, page, &of.name).contains(word) {
                out.push(here);
            }
        }
    }
    out
}

/// Holds that no line of a text in another box stands where a box is, but as far from it as it says.
pub(super) fn nothing_reaches(flow: &Flow, page: &Page, name: &str, away: f64) {
    let there = the(page, name);
    let about = there.room;
    for (of, piece) in pieces(page).filter(|(of, _)| &*of.name != name) {
        for put in &piece.filled.things {
            let Stands::Line(line) = &put.what else { continue };
            if matches!(put.of, Of::Note { .. }) {
                continue;
            }
            let (x, y) = piece.at(put);
            let beside =
                x + line.room.width * piece.scale() <= about.x - away + 0.1 || x >= about.x + about.width + away - 0.1;
            let clear = y - 8.0 >= about.foot() + away - 3.0 || y + 1.0 <= about.y - away + 3.0;
            let words = &flow.text(put.of).unwrap().ready.text[line.start..line.end];
            assert!(beside || clear, "{words:?} of {} at {x} {y} stands on {name}, {about:?}", of.name);
        }
    }
}

#[test]
fn a_box_carries_one_element_wherever_in_the_document_it_stands() {
    let boxes = json!({
        "small": element("b", json!({"outer": -90, "width": 80, "top": 0})),
        "under": element("c", json!({"outer": -90, "width": 80, "top": 200})),
    });
    let d = design(json!({
        "pages": {"first": {"boxes": boxes}}, "uses": {"all": {"page": "first", "then": ["text"]}}
    }));
    // One of them stands in another chapter, and has an element of its own under it.
    let all = vec![told("a", 1, 200), told("b", 2, 9), told("d", 1, 90), told("c", 2, 6), told("e", 3, 4)];
    let (flow, pages) = made(&doc(all), &d);
    assert!(pages.len() > 1);
    assert_eq!(stands_in(&flow, &pages, "b1"), ["1.small"]);
    assert!(in_box(&flow, &pages[0], "small").starts_with("Of b b0"));
    assert_eq!(
        (stands_in(&flow, &pages, "c1"), stands_in(&flow, &pages, "e1")),
        (vec!["1.under".into()], vec!["1.under".into()])
    );
    let there: Vec<&Page> = pages.iter().filter(|page| in_box(&flow, page, "text").contains("Of d")).collect();
    assert_eq!(there.len(), 1, "the rest of the document goes on without them");
    // An element that is in another box has its own.
    let boxes = json!({
        "large": element("a", json!({"top": 0, "height": 280})), "text": null,
        "small": element("b", json!({"outer": -90, "width": 80, "top": 0})),
    });
    let d = design(json!({"pages": {"first": {"boxes": boxes}}, "uses": {"all": {"page": "first", "then": ["text"]}}}));
    let (flow, pages) = made(&doc(vec![told("a", 1, 20), told("b", 2, 9), told("c", 2, 6), told("d", 1, 9)]), &d);
    assert_eq!(
        (stands_in(&flow, &pages, "b1"), stands_in(&flow, &pages, "c1")),
        (vec!["1.small".into()], vec!["1.large".into()])
    );
    assert_eq!(stands_in(&flow, &pages, "d1"), ["2.text"]);
}

#[test]
fn a_text_stands_on_what_lies_behind_its_box() {
    let at = |order: i32, away: Value| json!({"inner": 40, "width": 120, "top": 20, "height": 60, "away": away, "order": order});
    let behind = json!({"inner": 0, "width": 200, "top": 0, "height": 100, "away": 8});
    let shape = {
        let mut of = carrying(json!("nothing"), behind.clone());
        of.as_object_mut().unwrap().extend([("empty".into(), true.into()), ("ground".into(), "#cccccc".into())]);
        of
    };
    let with = |under: &Value, over: Value| {
        let boxes = json!({"under": under, "words": element("a", over)});
        design(json!({"pages": {"first": {"boxes": boxes}}, "uses": {"all": {"page": "first", "then": ["text"]}}}))
    };
    let all = doc(vec![told("a", 1, 6), told("c", 1, 30), told("b", 1, 40)]);
    // One that others go round, and one that hides what it reaches.
    for (under, away) in
        [(&shape, json!(8)), (&element("c", behind.clone()), json!(8)), (&element("c", behind), Value::Null)]
    {
        let (flow, pages) = made(&all, &with(under, at(1, away)));
        assert_eq!(stands_in(&flow, &pages, "a5"), ["1.words"]);
    }
    // Where the shape lies in front the text goes round it, and there is no room beside it.
    let (flow, pages) = made(&all, &with(&shape, at(-1, json!(8))));
    assert!(stands_in(&flow, &pages, "a5").is_empty());
}

#[test]
fn every_text_goes_round_what_lies_in_front_of_it_and_stands_on_what_lies_behind_it() {
    let all = doc(vec![told("a", 1, 60), told("b", 1, 60)]);
    // Something in the middle of the upper half of the page, under the running text or a text in a box, or over it.
    let there = |order: i32| {
        carrying(
            json!("nothing"),
            json!({
                "inner": 40, "width": 60, "top": 20, "height": 60, "away": 6, "order": order, "empty": true
            }),
        )
    };
    let of_page = |order: i32| {
        let boxes =
            json!({"there": there(order), "one": element("b", json!({"top": 0, "height": 140})), "text": {"top": 150}});
        let round = json!({"there": there(order), "text": {"top": 0}});
        [boxes, round].map(|boxes| design(json!({"pages": {"text": {"boxes": boxes}}})))
    };
    let beside = |d: &Design, name: &str| {
        let (_, pages) = made(&all, d);
        let (about, words) = (the(&pages[0], "there").room, the(&pages[0], name));
        let lines = words.holds.pieces().iter().flat_map(|piece| {
            let on = |put: &Put| matches!(put.what, Stands::Line(_)).then(|| piece.at(put).1);
            piece.filled.things.iter().filter_map(on).collect::<Vec<f64>>()
        });
        let lines: Vec<f64> = lines.collect();
        assert!(lines.iter().any(|y| *y > about.y + 10.0 && *y < about.foot()), "{name}: {about:?} {lines:?}");
        let narrow = |piece: &Piece| {
            let is = |put: &&Put| matches!(put.what, Stands::Line(line) if line.room.width < piece.space.width - 20.0);
            piece.filled.things.iter().filter(is).count()
        };
        words.holds.pieces().iter().map(narrow).sum::<usize>()
    };
    for (order, goes_round) in [(-1, false), (1, true)] {
        let [boxed, running] = of_page(order);
        assert_eq!(beside(&boxed, "one") > 0, goes_round, "in a box, {order}");
        assert_eq!(beside(&running, "text") > 0, goes_round, "the running text, {order}");
    }
}

#[test]
fn a_text_goes_on_in_the_next_box_that_carries_it() {
    let at = |n: i32, more: Value| {
        let mut of = json!({"inner": 110 * n, "width": 100, "top": 0, "height": 100});
        of.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        element("a", of)
    };
    let laid = |order: [Option<f64>; 2]| {
        let said = |n: usize| order[n].map_or(json!({}), |order| json!({"textOrder": order}));
        let first = json!({"text": null, "one": at(0, said(0)), "two": at(1, said(1))});
        let second = json!({"text": null, "more": at(1, json!({"height": 60}))});
        design(json!({
            "pages": {"first": {"boxes": first}, "between": {"boxes": {}}, "second": {"boxes": second}},
            "uses": {"all": {"page": "first", "then": ["between", "second", "text"]}}
        }))
    };
    let words = |flow: &Flow, page: &Page, name: &str| in_box(flow, page, name).chars().take(5).collect::<String>();
    let all = doc(vec![told("a", 1, 160), told("b", 1, 150)]);
    let (flow, pages) = made(&all, &laid([None, None]));
    assert_eq!(stands_in(&flow, &pages, "a"), ["1.one", "1.two", "3.more"]);
    assert_eq!(words(&flow, &pages[0], "one"), "Of a ");
    // In the order that is said; the pages after that go on as the text does.
    let (flow, pages) = made(&all, &laid([Some(2.0), Some(1.0)]));
    assert_eq!(words(&flow, &pages[0], "two"), "Of a ");
    assert!(pages[0].boxes.iter().all(|of| !of.over));
    // What has no room in the last box stands past its end, and that says so.
    let (_, pages) = made(&doc(vec![told("a", 1, 400), told("b", 1, 150)]), &laid([None, None]));
    let over = |page: &Page| page.boxes.iter().filter(|of| of.over).map(|of| of.name.to_string()).collect::<Vec<_>>();
    assert_eq!(pages.iter().flat_map(over).collect::<Vec<_>>(), ["more"]);
    assert!(pages[2].boxes.iter().any(|of| of.over));
}

#[test]
fn what_has_no_box_stands_in_the_text_after_the_pages_that_are_laid() {
    let boxes = json!({"text": null, "one": element("c", json!({"top": 0, "height": 200}))});
    let laid = |uses: Value| {
        design(
            json!({"pages": {"laid": {"boxes": boxes}, "opening": {"top": 90}, "blank": {"boxes": {"text": null}}}, "uses": uses}),
        )
    };
    let all = || vec![told("a", 1, 60), told("b", 1, 30), told("c", 1, 12)];
    let names =
        |pages: &[Page]| pages.iter().map(|p| p.design.as_deref().unwrap_or("-").to_owned()).collect::<Vec<_>>();
    // Also where the first of the text has pages of its own.
    let d = laid(json!({"all": {"page": "laid", "then": ["blank", "text"]}, "level-1": {"page": "opening"}}));
    let (flow, pages) = made(&doc(all()), &d);
    assert_eq!(
        (names(&pages), stands_in(&flow, &pages, "c1")),
        (vec!["laid".into(), "opening".into(), "opening".into()], vec!["1.one".to_owned()])
    );
    // Where everything has a box there is nothing more.
    let d = laid(json!({"all": {"page": "laid", "then": ["text"]}}));
    let (_, pages) = made(&doc(vec![told("c", 1, 12)]), &d);
    assert_eq!(pages.len(), 1);
    // A box on pages that never come, as no element is as deep, leaves what it names where it was written.
    let d = laid(json!({"level-4": {"page": "laid"}}));
    let (flow, pages) = made(&doc(all()), &d);
    assert_eq!(stands_in(&flow, &pages, "c1"), [format!("{}.text", pages.len())]);
}

#[test]
fn no_element_stands_in_a_box_on_its_own_pages_nor_in_one_that_went_with_another() {
    let boxes = |id: &str| json!({"text": null, "one": element(id, json!({"top": 0, "height": 200}))});
    let pages = json!({"of-a": {"boxes": boxes("a")}, "of-b": {"boxes": boxes("c")}, "of-c": {"boxes": boxes("b")}});
    let used = |page: &str| json!({"page": page, "then": ["text"]});
    let d = design(json!({"pages": pages, "uses": {"#a": used("of-a"), "#b": used("of-b"), "#c": used("of-c")}}));
    let all = vec![told("a", 1, 20), told("b", 1, 20), told("c", 1, 20), told("d", 1, 20)];
    let (flow, pages) = made(&doc(all), &d);
    for word in ["a1", "b1", "c1", "d1"] {
        assert_eq!(stands_in(&flow, &pages, word).len(), 1, "{word}");
    }
    assert!(stands_in(&flow, &pages, "a1")[0].ends_with(".text"));
}

#[test]
fn the_texts_of_all_boxes_go_round_what_is_in_their_way() {
    let (folder, all) = gallery();
    let mut shown = figure(&all[0], "");
    if let Block::Figure { id, .. } = &mut shown {
        *id = "sky".into();
    }
    for around in [Around::Square, Around::Shape] {
        let boxes = json!({
            "text": null,
            "left": element("a", json!({"top": 0, "height": 290, "inner": 0, "width": 130})),
            "right": element("b", json!({"top": 0, "inner": 140, "width": 170, "columns": 1})),
            "over": carrying(json!({"figure": "sky"}), json!({
                "top": 100, "inner": 80, "width": 110, "height": 60, "away": 8, "order": 1, "around": around
            })),
        });
        let d = design(json!({
            "pages": {"laid": {"outer": 10, "boxes": boxes}, "text": {"width": 360}},
            "uses": {"all": {"page": "laid", "then": ["text"]}}
        }));
        let mut a = told("a", 1, 150);
        a.blocks.insert(1, shown.clone());
        let doc = doc(vec![a, told("b", 1, 150), told("c", 1, 10)]);
        let (flow, pages) = made_of(read_with_pictures(&doc, &d, STYLE, Some(folder.path().into())), &d);
        let page = &pages[0];
        assert!(flow.picture_of(the(page, "over").holds.pieces()[0].filled.things[0].of).is_some());
        nothing_reaches(&flow, page, "over", 8.0);
        // Both stand beside it, and go on under it.
        for name in ["left", "right"] {
            let ys =
                the(page, name).holds.pieces().iter().flat_map(|p| p.filled.things.iter().map(move |put| p.at(put).1));
            let ys: Vec<f64> = ys.collect();
            let about = the(page, "over").room;
            assert!(
                ys.iter().any(|y| *y > about.y && *y < about.foot()) && ys.iter().any(|y| *y > about.foot() + 20.0),
                "{name}"
            );
        }
        assert_eq!(stands_in(&flow, &pages, "c1"), ["2.text"]);
    }
}

#[test]
fn text_that_stands_at_the_foot_of_its_box_goes_round_what_is_there() {
    let round =
        carrying(json!("nothing"), json!({"outer": 0, "width": 80, "foot": 20, "height": 60, "order": 1, "away": 6}));
    // The running text, and what a box carries.
    for carries in [json!("text"), json!({"element": "a"})] {
        let boxes =
            json!({"text": null, "low": carrying(carries, json!({"stands": "end", "top": 0, "foot": 0})), "in": round});
        let d =
            design(json!({"pages": {"laid": {"boxes": boxes}}, "uses": {"all": {"page": "laid", "then": ["text"]}}}));
        let (flow, pages) = made(&doc(vec![told("a", 1, 70)]), &d);
        assert_eq!(pages.len(), 1);
        nothing_reaches(&flow, &pages[0], "in", 6.0);
        let there = the(&pages[0], "low").holds.pieces();
        let foot = there.iter().map(|p| p.foot()).fold(0.0, f64::max);
        let top = there.iter().map(|p| p.corner().1).fold(400.0, f64::min);
        assert!(top > 150.0 && foot > 290.0 && foot < 320.1, "{top} {foot}");
    }
}

#[test]
fn of_two_boxes_one_under_the_other_the_lower_is_as_high_as_what_it_holds() {
    let laid = |most: f64| {
        let low = element("b", json!({"foot": 0, "order": 1, "away": 10, "most": most}));
        let boxes = json!({"text": null, "high": element("a", json!({"top": 0, "foot": 0})), "low": low});
        design(
            json!({"pages": {"laid": {"boxes": boxes}}, "uses": {"all": {"page": "laid", "then": ["laid", "laid", "laid", "text"]}}}),
        )
    };
    let mut highs = Vec::new();
    for words in [10, 60, 200] {
        let (flow, pages) = made(&doc(vec![told("a", 1, 300), told("b", 1, words)]), &laid(0.5));
        let (high, low) = (the(&pages[0], "high"), the(&pages[0], "low"));
        assert!((low.room.foot() - 320.0).abs() < 0.01 && low.room.height < 150.1, "{:?}", low.room);
        let deep = high.holds.pieces().iter().map(crate::set::paging::Piece::foot).fold(0.0, f64::max);
        assert!(deep < low.room.y - 9.0 && deep > low.room.y - 30.0, "{deep} {:?}", low.room);
        nothing_reaches(&flow, &pages[0], "low", 10.0);
        // More than half of the page has no room here, and goes on in the same box of the next.
        assert_eq!(stands_in(&flow, &pages, "b").len(), if words == 200 { 2 } else { 1 });
        highs.push(low.room.height);
    }
    assert!(highs[0] < highs[1] && highs[1] < highs[2], "{highs:?}");
}

#[test]
fn a_box_on_pages_that_are_all_alike_makes_its_text_smaller_before_another_page_comes_for_it() {
    // A poster has one design, and so the same box on every page after the first.
    let poster = |shrink: f64| {
        let small = element("a", json!({"top": 0, "height": 60, "shrink": shrink}));
        design(json!({"pages": {"text": {"boxes": {"text": null, "small": small}}}}))
    };
    let on = |words: usize, shrink: f64| {
        let (flow, pages) = made(&doc(vec![told("a", 1, words)]), &poster(shrink));
        let sizes: Vec<f64> =
            pages.iter().flat_map(|page| the(page, "small").holds.pieces()).map(|p| p.scale()).collect();
        (stands_in(&flow, &pages, "a").len(), sizes)
    };
    let (count, sizes) = on(90, 0.4);
    assert!(count == 1 && sizes.len() == 1 && sizes[0] < 0.95 && sizes[0] > 0.4, "{count} {sizes:?}");
    // What has no room even so goes on as large as it is, as it does where nothing is said.
    let (count, sizes) = on(400, 0.8);
    assert!(count > 1 && sizes.iter().all(|size| *size == 1.0), "{count} {sizes:?}");
    assert_eq!(on(400, 1.0).0, count);
}

#[test]
fn a_text_in_a_box_has_its_notes_and_its_columns_there() {
    use crate::set::feet_tests::noted;
    let boxes = json!({
        "text": null,
        "wide": element("a", json!({"top": 0, "foot": 0, "columns": 2, "gap": 12})),
        "in": carrying(json!("nothing"), json!({"top": 120, "inner": 60, "width": 80, "height": 50, "order": 1, "away": 6})),
    });
    let d = design(
        json!({"pages": {"laid": {"boxes": boxes}}, "uses": {"all": {"page": "laid", "then": ["laid", "laid", "text"]}}}),
    );
    let mut a = section("a", 1, "Of a", (0..6).map(|n| noted(60, n, &[(9, 6 + n), (30, 12)])).collect());
    a.depth = 1;
    let (flow, pages) = made(&doc(vec![a, told("b", 1, 10)]), &d);
    assert!(pages.len() > 2, "{}", pages.len());
    for page in &pages[..pages.len() - 1] {
        let there = the(page, "wide");
        assert_eq!(there.holds.pieces().len(), 2, "{}", page.number);
        nothing_reaches(&flow, page, "in", 6.0);
        // Every note begins on the page that calls it.
        let things = || there.holds.pieces().iter().flat_map(|p| &p.filled.things);
        let notes: Vec<usize> = things().filter_map(|put| flow.note(put.of)).collect();
        assert!(!notes.is_empty());
    }
}

#[test]
fn a_box_that_names_what_is_not_there_is_empty_until_it_is() {
    let boxes = json!({"one": element("gone", json!({"outer": -90, "width": 80, "top": 0, "order": 1, "away": 5}))});
    let d = design(json!({"pages": {"laid": {"boxes": boxes}}, "uses": {"all": {"page": "laid", "then": ["text"]}}}));
    let without = doc(vec![told("a", 1, 900), told("b", 1, 900)]);
    let mut with = without.clone();
    with.sections.insert(1, told("gone", 1, 5));
    let read = |doc: &Document| crate::read::reading_tests::read_in(doc, &d, STYLE);
    let mut book = crate::set::book::Book::new(read(&without), d.clone());
    assert!(the(&book.pages[0], "one").holds.pieces().is_empty());
    for doc in [&with, &without, &with] {
        let made = book.follow(read(doc));
        nothing_is_lost(&book.flow, &book.pages);
        assert_eq!(book.pages, crate::set::paging::pages(&book.flow, &d));
        assert_eq!(stands_in(&book.flow, &book.pages, "gone1").len(), usize::from(doc.sections.len() > 2));
        // That page, and those where it is written in the tree.
        assert!(made[0] == 0 && made.len() * 2 < book.pages.len(), "{made:?} of {}", book.pages.len());
    }
    // What is written in a box changes the page that has it, and no more than where it stands in the tree.
    with.sections[1].blocks = vec![para(vec![text("gone1 and more")])];
    let made = book.follow(read(&with));
    assert!(made[0] == 0 && made.len() < 4, "{made:?}");
}

/// Some pages of a magazine, laid one by one: every box carries an element, three texts go on from page to page in boxes
/// that stand anywhere, and a picture stands over the edges of the boxes of two of them.
#[test]
fn a_magazine_that_is_laid_page_by_page() {
    let (folder, all) = gallery();
    let shown = |which: usize, id: &str, caption: &str| {
        figure_with(&all[which], caption, |figure| {
            let Block::Figure { id: of, .. } = figure else { panic!() };
            *of = id.into();
        })
    };
    let long = |count: usize, from: usize| {
        (0..count).map(|n| crate::set::flow_tests::prose(50 + n * 17 % 50, from + n)).collect::<Vec<_>>()
    };
    let at = |id: &str, name: &str, blocks: Vec<Block>| Section { depth: 1, ..section(id, 1, name, blocks) };
    let mut night = long(13, 1);
    night.insert(2, shown(3, "moon", ""));
    let few =
        "A small text between the two. It is an element as any other, and stands in the tree where the writer likes.";
    let mut doc = doc(vec![
        at("night", "The Arctic Night", night),
        at("small", "", vec![para(vec![text(few)])]),
        at("letters", "Letters", long(5, 30)),
        at("owls", "What Owls Know", [vec![shown(0, "sky", "")], long(8, 9)].concat()),
        at("rest", "Not placed yet", long(2, 5)),
    ]);
    doc.title = vec![text("Winter")];
    let doc = super::page_tests::tried::with_heads(&doc);
    let d = super::page_tests::tried::read("magazine-laid.json");
    let read = read_with_pictures(&doc, &d, STYLE, Some(folder.path().into()));
    let (flow, pages) = super::page_tests::tried::show_read(&doc, &d, "magazine-laid", read);
    let names: Vec<&str> = pages.iter().map(|page| page.design.as_deref().unwrap()).collect();
    assert_eq!(names, ["cover", "left", "right", "last", "text"]);
    // Both texts go round the moon by its own shape.
    let moon = the(&pages[1], "moon").room;
    let (x, y, far) = (moon.x + moon.width / 2.0, moon.y + moon.height / 2.0, moon.width / 2.0 + 10.0);
    let mut beside = [0, 0];
    for (of, piece) in pieces(&pages[1]).filter(|(of, _)| &*of.name != "moon") {
        for put in &piece.filled.things {
            let Stands::Line(line) = &put.what else { continue };
            let (from, base) = (piece.at(put).0, piece.at(put).1 - 3.0);
            let nearest = x.clamp(from, from + line.room.width);
            let off = (nearest - x).hypot(base - y);
            assert!(off > far - 3.0, "{off} of {far} in {}", of.name);
            beside[usize::from(&*of.name == "letters")] += usize::from((base - y).abs() < far * 0.8);
        }
    }
    assert!(beside.iter().all(|lines| *lines > 8), "{beside:?}");
    nothing_reaches(&flow, &pages[2], "small", 10.0);
    assert_eq!(stands_in(&flow, &pages, "Not placed yet"), ["5.text"]);
    assert!(pages.iter().all(|page| page.boxes.iter().all(|of| !of.over)));
}

/// Words that every page has in a box across the spine are printed on the page that faces theirs too.
#[test]
fn words_across_the_spine_are_printed_on_both_pages() {
    let written = |id: &str| section(id, 1, "", vec![crate::set::flow_tests::prose(1500, 1)]);
    let mut doc = doc(vec![written("e")]);
    doc.boxed.push(glaukopis_document::fixtures::boxed("w", "Read across"));
    // How many letters are drawn on a page at the right, whose own boxes have none of them.
    let letters = |over: f64| {
        let across = element("w", json!({"inner": -over, "width": 100, "top": 5, "height": 20, "heading": false}));
        let design = design(json!({
            "pages": {"text": {
                "width": 300, "height": 300, "top": 40, "foot": 30, "inner": 30, "outer": 30,
                "left": {"boxes": {"w": across}}
            }},
            "uses": {"all": {"page": "text"}}
        }));
        let read = crate::read::reading_tests::read_in(&doc, &design, STYLE);
        let book = crate::set::book::Book::new(read, design.clone());
        assert!(book.pages.len() > 3);
        assert!(book.pages[1].boxes.iter().any(|of| &*of.name == "w"));
        assert!(book.pages[2].boxes.iter().all(|of| &*of.name != "w"));
        crate::tell::drawing::svg(&book.flow, &book.pages[2], &book.running[2]).matches("<use").count()
    };
    assert!(letters(60.0) > letters(0.0), "{} {}", letters(60.0), letters(0.0));
}

/// A name that goes over all columns begins on a page of its own where that is said, as one that stands in a column does.
#[test]
fn a_name_over_all_columns_begins_on_a_new_page() {
    let all = doc(["a", "b", "c"].map(|id| told(id, 1, 90)).to_vec());
    let begins = |across: bool| {
        let design = design(json!({
            "pages": {"text": {"boxes": {"text": {"columns": 2, "gap": 12}}}},
            "styles": {"heading-1": {"across": across}},
            "uses": {"level-1": {"begins": "page"}}
        }));
        let (flow, pages) = made(&all, &design);
        pages.iter().map(|page| in_box(&flow, page, "text").chars().take(4).collect::<String>()).collect::<Vec<_>>()
    };
    assert_eq!(begins(true), ["Of a", "Of b", "Of c"]);
    assert_eq!(begins(false), begins(true));
}

/// A title page has no name in print that could begin on a page of its own: it does so all the same, where that is said.
#[test]
fn a_part_whose_name_is_not_printed_begins_on_the_page_that_is_said() {
    let mut all = doc(vec![told("a", 1, 30)]);
    all.title = vec![text("The Sea")];
    let part = |kind| crate::whole_tests::part(kind, "", vec![]);
    all.parts = vec![part("half-title"), part("title-page")];
    let printed = |uses: Value| {
        let mut uses = uses;
        uses["half-title"] = json!({"page": "text", "then": ["text"]});
        let design = design(json!({"uses": uses}));
        let read = crate::read::reading_tests::read_in(&all, &design, STYLE);
        let book = crate::set::book::Book::new(read, design);
        nothing_is_lost(&book.flow, &book.pages);
        let words = |page: &Page| in_box(&book.flow, page, "text");
        book.pages.iter().map(words).collect::<Vec<_>>()
    };
    let right = printed(json!({"title-page": {"begins": "right"}}));
    assert_eq!([&right[0], &right[1], &right[2]], ["The Sea", "", "The Sea"], "{right:?}");
    assert!(right[3].starts_with("Of a"), "{right:?}");
    let left = printed(json!({"title-page": {"begins": "left"}}));
    assert_eq!([&left[0], &left[1]], ["The Sea", "The Sea"], "{left:?}");
}
