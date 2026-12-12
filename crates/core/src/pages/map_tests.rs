use std::collections::HashMap;

use serde_json::json;

use super::book::Book;
use super::design::Design;
use super::feet_tests::note;
use super::flow_tests::small;
use super::map::*;
use super::order::in_order;
use super::page_tests::STYLE;
use super::reading::{Place, Step};
use super::reading_tests::{of, read_in, written_at};
use crate::document::fixtures::{kind, marked, para, text};
use crate::document::{Block, Document, Inline};

/// What a thing in the text is told by, where its letters are gone through.
const THING: u16 = 0xfffc;

/// What was written, as the places in it are counted.
fn units(line: &[Inline]) -> Vec<u16> {
    let of = |inline: &Inline| match inline {
        Inline::Text { text, .. } => text.encode_utf16().collect(),
        _ => vec![THING],
    };
    line.iter().flat_map(of).collect()
}

/// Holds of the maps of all pages that every letter of the text that is
/// printed is in a word, once; that the place a word says gives that word back;
/// and that all that is told of a thing stands within it.
pub(super) fn maps_are_right(doc: &Document, book: &Book) {
    let row = in_order(doc, &book.design);
    // Of every text, as it is printed: how often each of its places is in a word.
    let mut come: HashMap<Place, (Vec<u16>, Vec<u32>)> = HashMap::new();
    let mut printed: HashMap<Place, &str> = HashMap::new();
    book.flow.read.each_text(&mut |place, text| _ = printed.insert(place.clone(), text.ready.text.as_str()));
    for n in 0..book.pages.len() {
        let map = map(book, n);
        assert_eq!(map.number, n + 1);
        for of in &map.boxes {
            assert!(!matches!(of.carries.as_str(), "words" | "nothing") || of.things.is_empty());
            for thing in &of.things {
                let here = format!("{:?} in {} on {}", thing.place, of.name, map.number);
                assert!(thing.width > 0.0 && thing.height > 0.0, "{here}: {thing:?}");
                assert_eq!(thing.lines.is_some(), !matches!(thing.kind, Kind::Picture | Kind::Formula), "{here}");
                let Some(lines) = &thing.lines else { continue };
                assert!(!lines.is_empty(), "{here}");
                for line in lines {
                    let within = |a: f64, b: f64, x: f64, width: f64| x >= a - 0.03 && x + width <= b + 0.03;
                    let (right, foot) = (thing.x + thing.width, thing.y + thing.height);
                    assert!(within(thing.x, right, line.x, line.width), "{here}: {line:?} of {thing:?}");
                    assert!(within(thing.y, foot, line.y, line.height), "{here}: {line:?} of {thing:?}");
                    assert!(within(line.y, line.y + line.height, line.base, 0.0), "{here}: {line:?}");
                    let mut before = f64::NEG_INFINITY;
                    for &(x, width, ..) in &line.words {
                        assert!(within(line.x, line.x + line.width, x, width), "{here}: {x} {width} in {line:?}");
                        assert!(x >= before - 0.03 && width > 0.0, "{here}: {line:?}");
                        before = x + width;
                    }
                }
                if thing.style == "line-margin" {
                    continue;
                }
                let (written, seen) = come.entry(thing.place.clone()).or_insert_with(|| {
                    let written = units(written_at(&row, &thing.place));
                    let none = vec![0; written.len()];
                    (written, none)
                });
                for &(.., from, to) in lines.iter().flat_map(|line| &line.words) {
                    let (from, to) = (from as usize, to as usize);
                    assert!(from <= to && to <= written.len(), "{here}: {from} {to} of {}", written.len());
                    seen[from..to].iter_mut().for_each(|n| *n += 1);
                    let word = &written[from..to];
                    if word.is_empty() || word.contains(&THING) {
                        assert!(word.len() < 2, "{here}: a thing and more in one word");
                        continue;
                    }
                    let word = String::from_utf16(word).expect("no letter is cut in two");
                    assert!(!word.contains(char::is_whitespace), "{here}: {word:?}");
                }
            }
        }
    }
    let mut letters = 0;
    for (place, text) in printed {
        // What no box is made for yet is in no map.
        let Some((written, seen)) = come.get(&place) else {
            let is_set = |step: &Step| !matches!(step, Step::Cell(..));
            let made = book.flow.read.notes.iter().any(|note| note.made && note.place == place);
            assert!(made || !place.steps.iter().all(is_set) || is_of_table(doc, &place, &row), "{place:?} is in no map");
            continue;
        };
        for (at, unit) in written.iter().enumerate() {
            let is_space = char::from_u32(u32::from(*unit)).is_some_and(|c| c.is_whitespace() || c == '\u{ad}');
            if !is_space && *unit != THING {
                letters += 1;
                assert_eq!(seen[at], 1, "{at} of {place:?}: {text}");
            }
        }
    }
    assert!(letters > 0 || doc.sections.is_empty());
}

/// What is said of a table, which is not set yet.
fn is_of_table(_: &Document, place: &Place, row: &[super::order::Stretch]) -> bool {
    let Some((Step::Caption, steps)) = place.steps.split_last() else { return false };
    let Some(stretch) = row.iter().find(|s| s.element == place.element.as_deref()) else { return false };
    matches!(steps, [Step::Block(n)] if matches!(stretch.blocks.get(*n as usize), Some(Block::Table(_))))
}

fn book(doc: &Document, design: &Design) -> Book {
    Book::new(read_in(doc, design, STYLE), design.clone())
}

fn at(element: &str, steps: &[Step]) -> Place {
    Place { element: Some(element.into()), steps: steps.to_vec() }
}

/// The words of a text on a page, each as it was written.
fn words(doc: &Document, book: &Book, place: &Place, page: usize) -> Vec<String> {
    let row = in_order(doc, &book.design);
    let written = units(written_at(&row, place));
    let map = map(book, page - 1);
    let things = map.boxes.iter().flat_map(|of| &of.things).filter(|thing| thing.place == *place);
    let lines = things.flat_map(|thing| thing.lines.iter().flatten());
    lines.flat_map(|line| &line.words).map(|w| String::from_utf16_lossy(&written[w.2 as usize..w.3 as usize])).collect()
}

#[test]
fn a_word_leads_back_to_what_was_written_however_it_is_printed() {
    let mut doc = of(vec![
        para(vec![
            marked("An  office", &["smallcaps"]),
            text(" of straße and "),
            marked("Straße", &["smallcaps"]),
            text(", said "),
            Inline::Text { text: "owl".into(), marks: [("kind".to_owned(), json!({"name": "mention"}))].into() },
            text("—so—well-known."),
        ]),
        para(vec![text("Before "), text("שלום עולם"), text(" and after.")]),
        para(vec![text("One"), note(4, 1), text(", two.")]),
        kind("item", vec![text("An item")]),
    ]);
    doc.sections[0].heading = Some(vec![text("A Name")]);
    let design = small(300.0, 400.0, json!({"smallcaps": {"caps": "upper"}, "heading": {"numbered": true}}));
    let book = book(&doc, &design);
    maps_are_right(&doc, &book);
    let said = |steps: &[Step]| words(&doc, &book, &at("e1", steps), 1);
    let first = said(&[Step::Block(0)]);
    assert_eq!(
        first,
        ["An", "office", "of", "straße", "and", "Straße,", "said", "owl—", "so—", "well-", "known."],
        "{first:?}"
    );
    // From left to right, as they are seen.
    assert_eq!(said(&[Step::Block(1)]), ["Before", "עולם", "שלום", "and", "after."]);
    // The sign of a note is a thing of its own, and the note has its own sign before it.
    let noted = said(&[Step::Block(2)]);
    assert_eq!(noted, ["One", ",", "\u{fffc}", "two."], "the sign stands after the comma");
    assert_eq!(said(&[Step::Block(2), Step::Note(3)])[0], "", "the sign of the note, which leads to it");
    assert_eq!(said(&[Step::Block(3)])[..2], ["", "An"]);
    assert_eq!(said(&[Step::Name])[..2], ["", "A"]);
}
