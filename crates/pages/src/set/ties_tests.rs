//! Texts that are tied: by hand at a word, and all through by the ways that are chosen for two elements.

use serde_json::{Value, json};

use super::book::Book;
use super::flow::{Flow, Stands};
use super::flow_tests::prose;
use super::paging::Page;
use super::ties::{Unheld, Untied, untied};
use crate::laid_tests::element;
use crate::page_tests::{design, nothing_is_lost};
use crate::read::adjusting::Nearer;
use crate::read::adjusting_tests::adjusted;
use crate::read::design::Design;
use crate::read::reading_tests::{read_whole, section};
use glaukopis_document::fixtures::{para, placed};
use glaukopis_document::{Block, Document};

/// Paragraphs, each with a number at its beginning where they are `marked`, and some longer than others.
fn written(count: usize, longer: usize, seed: usize, marked: bool) -> Vec<Block> {
    let one = |n: usize| {
        let Block::Paragraph { mut content, .. } = prose((20 + n * 37 % 90) * longer / 10, n + seed) else { panic!() };
        if marked {
            content.insert(0, placed("v", &n.to_string()));
        }
        para(content)
    };
    (0..count).map(one).collect()
}

/// A document of elements, each with its paragraphs.
fn doc(elements: Vec<(&str, Vec<Block>)>) -> Document {
    let sections = elements.into_iter().map(|(id, blocks)| section(id, 1, "", blocks)).collect();
    Document { language: Some("en".into()), sections, ..Default::default() }
}

/// A cover, and then pages that face each other, with a box for one element at the left and one for another at the
/// right; or, where four are given, two over each other on each.
fn facing(boxes: &[&str]) -> Design {
    let (left, right) = boxes.split_at(boxes.len() / 2);
    let one_of = |all: &[&str], other: &[&str]| {
        let mut out = serde_json::Map::new();
        out.insert("text".into(), Value::Null);
        for (n, id) in all.iter().enumerate() {
            let place = match (all.len(), n) {
                (1, _) => json!({"top": 0, "height": 360}),
                (_, 0) => json!({"top": 0, "height": 250}),
                _ => json!({"top": 270, "height": 90}),
            };
            out.insert((*id).into(), element(id, place));
        }
        for id in other {
            out.insert((*id).into(), Value::Null);
        }
        Value::Object(out)
    };
    design(json!({
        "numberings": {"v": {"numbers": "places"}},
        "pages": {"cover": {"width": 300, "height": 420, "boxes": {"text": null}}, "spread": {
            "width": 300, "height": 420, "top": 30, "foot": 30, "inner": 30, "outer": 30,
            "boxes": one_of(right, left), "left": {"boxes": one_of(left, right)}
        }},
        "uses": {"all": {"page": "cover", "then": ["spread"]}}
    }))
}

fn made(doc: &Document, design: &Design, nearer: &Nearer) -> (Flow, Vec<Page>) {
    let book = Book::new(read_whole(doc, design, nearer, "chicago-author-date", None), design.clone());
    if std::env::var_os("GLAUKOPIS_TELL").is_some() {
        crate::page_tests::tell(&book.flow, &book.pages);
    }
    nothing_is_lost(&book.flow, &book.pages);
    (book.flow, book.pages)
}

/// The two halves of a tie of two elements all through, by some ways.
fn in_step(tie: &str, a: &str, b: &str, ways: &[&str]) -> [Value; 2] {
    let half = |id: String, of: &str, with: &str| json!({"id": id, "element": of, "on": "tie", "said": {"tie": tie, "with": with, "ways": ways}});
    [half(format!("{tie}a"), a, b), half(format!("{tie}b"), b, a)]
}

/// The two halves of a tie by hand of the first letter of a paragraph of one element and of one of another.
fn by_hand(tie: &str, (a, x): (&str, u32), (b, y): (&str, u32), same: bool) -> [Value; 2] {
    let half = |id: String, of: &str, block: u32, with: &str| {
        let at = |at: u32| json!({"steps": [{"block": block}], "at": at});
        let mut said = json!({"tie": tie, "with": with});
        if same {
            said["pages"] = "same".into();
        }
        json!({"id": id, "element": of, "on": "tie", "from": at(0), "to": at(3), "said": said})
    };
    [half(format!("{tie}a"), a, x, b), half(format!("{tie}b"), b, y, a)]
}

/// Where the first letter of a paragraph of an element stands: on which page.
fn page_of(flow: &Flow, pages: &[Page], element: &str, block: u32) -> usize {
    let item = flow.read.items.iter().position(|item| {
        item.place.element.as_deref() == Some(element)
            && item.place.steps == [crate::read::reading::Step::Block(block)]
            && matches!(item.what, crate::read::reading::What::Text(_))
    });
    let item = item.unwrap_or_else(|| panic!("{element} {block}"));
    pages
        .iter()
        .position(|page| page.has(item, 0))
        .map(|n| pages[n].number)
        .unwrap_or_else(|| panic!("{element} {block}"))
}

/// The two pages that face each other, by the number of either.
fn opening(number: usize) -> usize {
    number / 2
}

/// How many paragraphs begin on another opening than those of the same number in the other text.
fn apart(flow: &Flow, pages: &[Page], (a, b): (&str, &str), count: u32) -> usize {
    if std::env::var_os("GLAUKOPIS_TELL_TIES").is_some() {
        let all: Vec<(u32, usize, usize)> =
            (0..count).map(|n| (n, page_of(flow, pages, a, n), page_of(flow, pages, b, n))).collect();
        eprintln!(
            "{a} {b}: {all:?}; {} ties, {:?}",
            flow.ties.hard.len(),
            pages.iter().map(|p| p.next.tied.len()).collect::<Vec<_>>()
        );
    }
    (0..count).filter(|&n| opening(page_of(flow, pages, a, n)) != opening(page_of(flow, pages, b, n))).count()
}

#[test]
fn nothing_ties_two_texts_that_the_writer_did_not_tie() {
    let all = doc(vec![("g", written(30, 10, 1, true)), ("t", written(30, 15, 5, true))]);
    let (flow, pages) = made(&all, &facing(&["g", "t"]), &Nearer::default());
    assert!(apart(&flow, &pages, ("g", "t"), 30) > 10, "the longer comes after as it comes");
}

#[test]
fn two_texts_in_step_by_their_inline_numbers_begin_those_on_the_same_pages() {
    let all = doc(vec![("g", written(30, 10, 1, true)), ("t", written(30, 15, 5, true))]);
    for ways in [&["numbers"][..], &["paragraphs"]] {
        let (flow, pages) = made(&all, &facing(&["g", "t"]), &adjusted(json!(in_step("s", "g", "t", ways))));
        assert_eq!(apart(&flow, &pages, ("g", "t"), 30), 0, "{ways:?}");
        // The one that is ahead waits, and so neither runs out of its box.
        assert!(pages.iter().all(|page| page.boxes.iter().all(|b| !b.over)), "{ways:?}");
    }
}

#[test]
fn texts_kept_evenly_in_step_come_as_far_as_each_other() {
    let all = doc(vec![("g", written(40, 10, 1, false)), ("t", written(40, 15, 5, false))]);
    let (flow, free) = made(&all, &facing(&["g", "t"]), &Nearer::default());
    let (flow_even, even) = made(&all, &facing(&["g", "t"]), &adjusted(json!(in_step("s", "g", "t", &["evenly"]))));
    let worst = |flow: &Flow, pages: &[Page]| {
        (0..40).map(|n| opening(page_of(flow, pages, "g", n)).abs_diff(opening(page_of(flow, pages, "t", n)))).max()
    };
    let (free, even) = (worst(&flow, &free).unwrap(), worst(&flow_even, &even).unwrap());
    assert!(even <= 1 && even < free, "{even} {free}");
}

#[test]
fn a_tie_by_hand_brings_two_places_to_pages_that_face_each_other_whichever_is_ahead() {
    let all = doc(vec![("g", written(30, 10, 1, false)), ("t", written(30, 15, 5, false))]);
    let (flow, pages) = made(&all, &facing(&["g", "t"]), &Nearer::default());
    // Without the tie the eighteenth paragraph of the longer comes later than that of the shorter.
    assert!(opening(page_of(&flow, &pages, "t", 18)) > opening(page_of(&flow, &pages, "g", 18)));
    for (a, b) in [(18, 18), (25, 12)] {
        let nearer = adjusted(json!(by_hand("h", ("g", a), ("t", b), false)));
        let (flow, pages) = made(&all, &facing(&["g", "t"]), &nearer);
        assert_eq!(opening(page_of(&flow, &pages, "g", a)), opening(page_of(&flow, &pages, "t", b)), "{a} {b}");
        // Nothing else is tied: further on they come as they come.
        assert!(apart(&flow, &pages, ("g", "t"), 30) > 3);
    }
}

#[test]
fn a_tie_of_one_page_brings_two_places_to_the_same_page() {
    let all = doc(vec![("g", written(24, 10, 1, false)), ("t", written(24, 12, 5, false))]);
    let both = |n: usize| {
        // Two boxes on every page, one over the other.
        let place = |top: f64| json!({"top": top, "height": 160});
        let mut design = design(json!({
            "pages": {"page": {"width": 300, "height": 420, "top": 30, "foot": 30, "inner": 30, "outer": 30,
                "boxes": {"text": null, "g": element("g", place(0.0)), "t": element("t", place(190.0 + n as f64))}}},
            "uses": {"all": {"page": "page", "then": ["page"]}}
        }));
        design.single = true;
        design
    };
    let nearer = adjusted(json!(by_hand("h", ("g", 15), ("t", 9), true)));
    let (flow, pages) = made(&all, &both(0), &nearer);
    assert_eq!(page_of(&flow, &pages, "g", 15), page_of(&flow, &pages, "t", 9));
}

/// A tie that cannot hold is let be, and told with why: here a tie of one page between two texts that never share one,
/// the other having no box on the page of the one. One that holds, on pages that face each other, is not told.
#[test]
fn a_tie_that_does_not_hold_is_told_with_why() {
    let all = doc(vec![("g", written(30, 10, 1, false)), ("t", written(30, 15, 5, false))]);
    let book = |same: bool| {
        let nearer = adjusted(json!(by_hand("h", ("g", 18), ("t", 18), same)));
        let design = facing(&["g", "t"]);
        Book::new(read_whole(&all, &design, &nearer, "chicago-author-date", None), design)
    };
    let halves = ["ha".into(), "hb".into()];
    assert_eq!(untied(&book(true)), vec![Untied { halves, why: Unheld::Box, pages: vec![] }]);
    assert!(untied(&book(false)).is_empty());
}

/// Two texts in step that cannot be so are told of too, with the pages: here the one has no box on the first pages that
/// the other stands on. Where both have their boxes, nothing is told of them.
#[test]
fn two_texts_in_step_are_told_of_on_the_pages_where_they_are_not() {
    let all = doc(vec![("g", written(30, 10, 1, true)), ("t", written(30, 15, 5, true))]);
    for ways in [&["numbers"][..], &["paragraphs"], &["evenly"]] {
        let nearer = adjusted(json!(in_step("s", "g", "t", ways)));
        let told = |design: Design| {
            untied(&Book::new(read_whole(&all, &design, &nearer, "chicago-author-date", None), design))
        };
        assert_eq!(told(facing(&["g", "t"])), vec![], "{ways:?}");
        // The first two pages after the cover have a box for the first of them alone.
        let mut design = facing(&["g", "t"]);
        let mut alone = design.pages["spread"].clone();
        alone["boxes"]["t"] = Value::Null;
        design.pages.insert("alone".into(), alone);
        let then = &mut design.uses.get_mut("all").unwrap().then;
        then.splice(0..0, [(); 2].map(|()| "alone".to_owned().into()));
        let told = told(design);
        let on: Vec<usize> =
            told.iter().filter(|one| one.why == Unheld::Box).flat_map(|one| one.pages.clone()).collect();
        assert!(on.contains(&2), "{ways:?}: {told:?}");
        assert!(told.iter().all(|one| one.halves == ["sa", "sb"]), "{ways:?}: {told:?}");
    }
}

#[test]
fn a_tie_of_one_page_between_texts_that_stand_on_two_that_face_each_other_brings_them_to_those() {
    // The one stands at the left alone, the other at the right: they cannot share a page.
    let all = doc(vec![("g", written(30, 10, 1, false)), ("t", written(30, 15, 5, false))]);
    let nearer = adjusted(json!(by_hand("h", ("g", 18), ("t", 18), true)));
    let (flow, pages) = made(&all, &facing(&["g", "t"]), &nearer);
    assert_eq!(opening(page_of(&flow, &pages, "g", 18)), opening(page_of(&flow, &pages, "t", 18)));
    let (_, free) = made(&all, &facing(&["g", "t"]), &Nearer::default());
    assert!(pages.len() <= free.len() + 4, "no pages are left empty for it: {} and {}", pages.len(), free.len());
}

#[test]
fn four_texts_two_over_each_other_are_held_in_step_through_a_book() {
    let all = doc(vec![
        ("g", written(36, 10, 1, true)),
        ("w", written(36, 3, 2, true)),
        ("t", written(36, 13, 3, true)),
        ("c", written(36, 4, 4, true)),
    ]);
    let ties: Vec<Value> = [in_step("gt", "g", "t", &["numbers"]), in_step("gw", "g", "w", &["numbers"])]
        .into_iter()
        .chain([in_step("tc", "t", "c", &["numbers"])])
        .flatten()
        .collect();
    let (flow, pages) = made(&all, &facing(&["g", "w", "t", "c"]), &adjusted(json!(ties)));
    assert!(pages.len() > 8);
    for other in ["w", "t", "c"] {
        assert_eq!(apart(&flow, &pages, ("g", other), 36), 0, "{other}");
    }
}

#[test]
fn a_page_ends_after_a_line_where_the_writer_said_so_and_what_is_tied_follows() {
    let all = doc(vec![("g", written(20, 10, 1, true)), ("t", written(20, 12, 5, true))]);
    let ties = in_step("s", "g", "t", &["numbers"]);
    let (flow, pages) = made(&all, &facing(&["g", "t"]), &adjusted(json!(ties.clone())));
    // The first line of the fourth paragraph, which is on the first pages; the page ends after it.
    let line = |flow: &Flow, pages: &[Page]| {
        let item = flow.read.items.iter().position(|item| {
            item.place.element.as_deref() == Some("g") && item.place.steps == [crate::read::reading::Step::Block(3)]
        })?;
        pages.iter().flat_map(|p| &p.boxes).flat_map(|b| b.holds.pieces()).flat_map(|p| &p.filled.things).find_map(
            |put| match &put.what {
                Stands::Line(line) if put.of.item() == item && line.start == 0 => Some((line.start, line.end)),
                _ => None,
            },
        )
    };
    let (from, to) = line(&flow, &pages).unwrap();
    assert_eq!(
        opening(page_of(&flow, &pages, "g", 3)),
        opening(page_of(&flow, &pages, "g", 4)),
        "it was not at the foot"
    );
    let at = |at: usize| json!({"steps": [{"block": 3}], "at": at});
    let ends =
        json!({"id": "e", "element": "g", "on": "line", "from": at(from), "to": at(to), "said": {"pageEnds": true}});
    let mut all_said: Vec<Value> = ties.to_vec();
    all_said.push(ends);
    let (flow, pages) = made(&all, &facing(&["g", "t"]), &adjusted(json!(all_said)));
    let g3 = page_of(&flow, &pages, "g", 3);
    assert!(page_of(&flow, &pages, "g", 4) > g3, "the rest goes on on the next page");
    assert_eq!(apart(&flow, &pages, ("g", "t"), 20), 0, "what is tied follows");
}

#[test]
fn what_each_way_finds_is_told() {
    let all = doc(vec![("g", written(12, 10, 1, true)), ("t", written(9, 12, 5, true))]);
    let nearer = adjusted(json!(by_hand("h", ("g", 2), ("t", 1), false)));
    let read = read_whole(&all, &facing(&["g", "t"]), &nearer, "chicago-author-date", None);
    let flow = Flow::new(read);
    let found = flow.found("g", "t").unwrap();
    assert_eq!((found.numbers, found.paragraphs, found.by_hand), (9, [12, 9], 1));
    assert!(flow.found("g", "nowhere").is_none());
}

/// Where the numbers begin again, as in every chapter, one that the other text lacks is tied to nothing, and those after
/// it to those of the same chapter: not to the next of the same number, which is in another chapter.
#[test]
fn a_number_that_one_text_lacks_ties_nothing_to_another_chapter() {
    let chapters = |count: usize, longer: usize, without: &[usize]| {
        let mut all: Vec<Block> = (0..count).flat_map(|n| written(15, longer, n, true)).collect();
        without.iter().rev().for_each(|&n| _ = all.remove(n));
        all
    };
    let found = |a: Vec<Block>, b: Vec<Block>| {
        let all = doc(vec![("g", a), ("t", b)]);
        let read = read_whole(&all, &facing(&["g", "t"]), &Nearer::default(), "chicago-author-date", None);
        Flow::new(read).found("g", "t").unwrap().numbers
    };
    let whole = || chapters(4, 10, &[]);
    assert_eq!(found(whole(), whole()), 60);
    // One is lacking in the first chapter, or most of that; in the one text, or in the other, or in both.
    let most: Vec<usize> = (2..15).collect();
    for without in [&[10][..], &[0], &[14], &[10, 11, 40], &most] {
        assert_eq!(found(whole(), chapters(4, 15, without)), 60 - without.len(), "{without:?}");
        assert_eq!(found(chapters(4, 10, without), whole()), 60 - without.len(), "{without:?}");
    }
    assert_eq!(found(chapters(4, 10, &[3, 20]), chapters(4, 15, &[10, 50])), 56);

    // On the pages those after it stand on the same opening.
    let all = doc(vec![("g", chapters(2, 10, &[])), ("t", chapters(2, 15, &[10]))]);
    let (flow, pages) = made(&all, &facing(&["g", "t"]), &adjusted(json!(in_step("s", "g", "t", &["numbers"]))));
    for n in 11..30 {
        let (a, b) = (page_of(&flow, &pages, "g", n), page_of(&flow, &pages, "t", n - 1));
        assert_eq!(opening(a), opening(b), "{n}: {a} and {b}");
    }
}
