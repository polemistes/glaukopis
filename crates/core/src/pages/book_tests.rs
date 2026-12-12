use std::time::{Duration, Instant};

use serde_json::json;

use super::book::Book;
use super::design::Design;
use super::feet_tests::{gibbon, note, noted};
use super::flow::Flow;
use super::flow_tests::{prose, say, small, sound};
use super::page_tests::nothing_is_lost;
use super::paging::{Page, pages};
use super::reading_tests::{read_in, section};
use crate::document::fixtures::{kind, text};
use crate::document::{Block, BreakKind, Document, Inline, Section};

/// Numbers that are the same each time.
struct Dice(u64);

impl Dice {
    fn next(&mut self, sides: usize) -> usize {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        (self.0 % sides.max(1) as u64) as usize
    }
}

/// A paragraph of the text, by a throw.
fn somewhere(doc: &Document, dice: &mut Dice) -> (usize, usize) {
    loop {
        let section = dice.next(doc.sections.len());
        let block = dice.next(doc.sections[section].blocks.len());
        if let Some(Block::Paragraph { content, .. }) = doc.sections[section].blocks.get(block)
            && content.iter().any(|i| matches!(i, Inline::Text { text, .. } if text.len() > 20))
        {
            return (section, block);
        }
    }
}

/// Changes the document somewhere, as one who writes does. Says what was done.
fn change(doc: &mut Document, dice: &mut Dice) -> &'static str {
    const SENTENCE: &str = " It is not easy to say how far the fear of the senate moved him to this measure.";
    let (section, block) = somewhere(doc, dice);
    let what = dice.next(14);
    let blocks = &mut doc.sections[section].blocks;
    let Block::Paragraph { content, .. } = &mut blocks[block] else { unreachable!() };
    // A space within some words of it.
    let n = (0..content.len()).find(|n| matches!(&content[*n], Inline::Text { text, .. } if text.len() > 20)).unwrap();
    let (spaces, words) = match &content[n] {
        Inline::Text { text, .. } => (text.match_indices(' ').map(|m| m.0).collect::<Vec<_>>(), text.clone()),
        _ => unreachable!(),
    };
    let at = spaces[dice.next(spaces.len())];
    let put = |content: &mut Vec<Inline>, words: String| {
        if let Inline::Text { text, .. } = &mut content[n] {
            *text = words;
        }
    };
    match what {
        0 | 1 => {
            put(content, format!("{} nevertheless{}", &words[..at], &words[at..]));
            "a word put in"
        }
        2 | 3 => {
            put(content, format!("{}{SENTENCE}{}", &words[..at], &words[at..]));
            "a sentence put in"
        }
        4 | 5 => {
            let to = spaces.iter().copied().filter(|s| *s > at).nth(12).unwrap_or(at);
            put(content, format!("{}{}", &words[..at], &words[to..]));
            "words taken out"
        }
        6 | 7 => {
            let (before, after) = (text(&words[..at]), text(&words[at..]));
            content.splice(n..=n, [before, note(3 + dice.next(60), at), after]);
            "a note put in"
        }
        8 => {
            let before = content.len();
            content.retain(|i| !matches!(i, Inline::Footnote { .. }));
            if before == content.len() { "nothing" } else { "notes taken out" }
        }
        9 => {
            blocks.insert(block + 1, prose(80, at));
            "a paragraph put in"
        }
        10 if blocks.len() > 3 => {
            blocks.remove(block);
            "a paragraph taken out"
        }
        11 => {
            blocks.insert(block, Block::Break { what: BreakKind::Page });
            "a page ended"
        }
        12 => {
            if let Some(n) = blocks.iter().position(|b| matches!(b, Block::Break { .. })) {
                blocks.remove(n);
            }
            "a break taken out"
        }
        _ => {
            let Block::Paragraph { content, .. } = blocks[block].clone() else { unreachable!() };
            blocks[block] = kind(if at.is_multiple_of(2) { "quote" } else { "text" }, content);
            "another kind"
        }
    }
}

/// A first number for the dice, another for each of so many turns: `GLAUKOPIS_DICE=20` throws longer.
fn turns(first: u64) -> impl Iterator<Item = Dice> {
    let turns = std::env::var("GLAUKOPIS_DICE").ok().and_then(|n| n.parse().ok()).unwrap_or(1u64);
    (0..turns).map(move |n| Dice(first.wrapping_add(n.wrapping_mul(0x9e37_79b9_7f4a_7c15)) | 1))
}

/// Chapters with notes, some of the things that are no paragraphs, and what is not set yet.
fn chapters(count: usize) -> Document {
    let sections = (0..count).map(|c| {
        let blocks = (0..22).map(|n| {
            let k = c * 31 + n * 47;
            match n % 7 {
                3 => kind(
                    "quote",
                    vec![text(&format!("{k} and a quotation that is of no more than some lines, as they are."))],
                ),
                5 => kind("item", vec![text("An item of a list."), note(9, k)]),
                2 | 6 => noted(20 + k % 130, c + n, &[(7, 4 + k % 40), (15, 5)]),
                _ => prose(8 + k % 130, c + n),
            }
        });
        let name = format!("Chapter {c}");
        section(&format!("e{c}"), 1 + (c % 3 == 2) as u8, &name, blocks.collect())
    });
    Document { language: Some("en".into()), sections: sections.collect(), ..Default::default() }
}

fn made(doc: &Document, design: &Design) -> Book {
    Book::new(read_in(doc, design, "chicago-author-date"), design.clone())
}

#[test]
fn pages_after_a_change_are_as_if_all_were_made_from_the_start() {
    let styles = |begins: &str| {
        json!({
            "heading-1": {"begins": begins},
            "text": {"grid": true},
            "quote": {"ground": "#eeeeee", "inset": 4},
            "text-after-heading-1": {"dropLines": 2},
        })
    };
    let mut dice = Dice(88_172_645_463_325_252);
    let (mut changes, mut again, mut all) = (0, 0, 0);
    for (begins, even, by_chapter) in [("page", true, 1), ("text", true, 0), ("right", false, 1), ("page", false, 0)] {
        let mut design = small(220.0, 300.0, styles(begins));
        say(&mut design, json!({"grid": 14, "even": even}));
        design.notes.again = by_chapter;
        let mut doc = chapters(6);
        let mut book = made(&doc, &design);
        for n in 0..110 {
            let what = change(&mut doc, &mut dice);
            let read = read_in(&doc, &design, "chicago-author-date");
            // Now and then nothing is remembered.
            let start = if n % 10 == 0 { Some(Flow::new(read.clone())) } else { None };
            let made = book.follow(read);
            let from_start = pages(start.as_ref().unwrap_or(&book.flow), &design);
            for (a, b) in book.pages.iter().zip(&from_start) {
                let here = format!("{n}: {what}: page {} of {made:?}", a.number);
                assert!(a == b, "{here}\n{:?} {:?}\n{:?} {:?}", a.from, a.next, b.from, b.next);
            }
            assert_eq!(book.pages.len(), from_start.len(), "{n}: {what}");
            changes += 1;
            again += made.len();
            all += book.pages.len();
        }
        sound(&book.flow, &book.pages);
    }
    eprintln!("after {changes} changes {again} of {all} pages were made");
    assert!(again * 2 < all);
}

/// Pages with boxes of every kind, by how the elements are used.
fn with_boxes(which: usize) -> Design {
    let aside = json!({"carries": {"part": "Aside"}, "foot": 0, "away": 8, "style": {"size": 8, "lineSpacing": 10}});
    let terms = json!({"carries": {"part": "Terms"}, "outer": -88, "width": 80, "top": 0, "style": {"size": 8, "lineSpacing": 10}});
    let other = json!({"carries": {"part": "Other"}, "pace": true, "style": {"size": 8, "lineSpacing": 10}});
    let mut design = small(220.0, 300.0, json!({"heading-1": {"begins": "text"}, "heading-2": {"across": true}}));
    say(&mut design, json!({"even": which != 1, "outer": 100, "width": 340}));
    let page = |said: serde_json::Value| said.as_object().cloned().unwrap();
    let opening = page(json!({"top": 80, "boxes": {"terms": terms, "name": {"carries": "name", "top": -50}}}));
    match which {
        0 => {
            say(&mut design, json!({"boxes": {"aside": aside}}));
            design.pages.insert("opening".into(), opening);
        }
        1 => {
            say(&mut design, json!({"width": 560, "boxes": {"text": {"columns": 2}, "aside": aside, "terms": terms}}));
            design.pages.insert("opening".into(), page(json!({"boxes": {"aside": null}})));
            // The notes are called by the lines, through both columns.
            (design.notes.lines, design.lines.pages) = (true, true);
        }
        2 => {
            let left = json!({"boxes": {"text": {"carries": "text"}, "other": null}});
            let facing = json!({"boxes": {"text": null, "other": other, "aside": aside}, "left": left});
            design.pages.insert("opening".into(), page(facing));
        }
        3 => {
            // Each page of an element is another, until they are all alike.
            let first = json!({"top": 150, "boxes": {"name": {"carries": "name", "top": -80}, "text": {"width": 100}}});
            let second = json!({"boxes": {
                "other": {"carries": {"part": "Other"}, "outer": -88, "width": 80, "height": 90},
                "text": {"outer": 115}, "text-2": {"carries": "text", "inner": 115, "foot": 60}, "aside": aside
            }});
            design.pages.insert("opening".into(), page(first));
            design.pages.insert("second".into(), page(second));
            design.pages.insert("third".into(), page(json!({"boxes": {"terms": terms}})));
        }
        4 => {
            // Both texts on every page, the one that follows at the left of it.
            say(
                &mut design,
                json!({"even": false, "boxes": {
                    "text": {"width": 105, "inner": 0}, "terms": terms, "aside": aside,
                    "other": {"carries": {"part": "Other"}, "pace": true, "width": 105, "outer": 0, "style": {"size": 8, "lineSpacing": 10}}
                }}),
            );
            design.pages.insert("opening".into(), page(json!({"top": 60})));
        }
        _ => {
            // What was written side by side has a box of its own, and so have the notes, under both columns.
            let notes = json!({"carries": "notes", "foot": 0, "away": 10});
            let beside =
                json!({"carries": "beside", "outer": -88, "width": 80, "style": {"size": 8, "lineSpacing": 10}});
            let boxes = json!({"text": {"columns": 2}, "notes": notes, "beside": beside, "aside": aside});
            say(&mut design, json!({"width": 560, "boxes": boxes}));
            design.pages.insert("opening".into(), page(json!({"boxes": {"notes": null}})));
            (design.notes.lines, design.lines.pages) = (true, true);
        }
    }
    let then = [json!([]), json!([]), json!(["opening"]), json!(["second", "third", "text"]), json!([]), json!([])];
    let begins = ["page", "right", "left", "left", "page", "page"][which];
    let used = serde_json::from_value(json!({"page": "opening", "then": then[which], "begins": begins})).unwrap();
    design.uses.insert("level-1".into(), used);
    design
}

/// Some of the elements are parts that boxes carry, and some are so no longer.
fn change_parts(doc: &mut Document, dice: &mut Dice) -> &'static str {
    let n = dice.next(doc.sections.len());
    match dice.next(6) {
        0 | 1 => {
            let name = ["Aside", "Terms", "Other"][dice.next(3)];
            let id = format!("p{}", dice.next(100_000));
            let blocks = (0..1 + dice.next(4)).map(|k| prose(4 + dice.next(60), k)).collect();
            let of = Section { called: Some(name.into()), ..section(&id, 2, name, blocks) };
            doc.sections.insert(n + 1, of);
            "a part put in"
        }
        2 => {
            let parts: Vec<usize> = (0..doc.sections.len()).filter(|&n| doc.sections[n].called.is_some()).collect();
            if let Some(&n) = parts.get(dice.next(parts.len())) {
                doc.sections.remove(n);
            }
            "a part taken out"
        }
        3 => {
            if let Some(part) = doc.sections.iter_mut().filter(|s| s.called.is_some()).nth(dice.next(4)) {
                part.called = Some(["Aside", "Terms", "Other", "Nothing"][dice.next(4)].into());
            }
            "another part"
        }
        4 => {
            if n > 0 {
                doc.sections[n].level = 3 - doc.sections[n].level.clamp(1, 2);
            }
            "a chapter that is a section, or the other way"
        }
        _ => {
            let Some(Block::Paragraph { content, .. }) = doc.sections[n].blocks.first().cloned() else {
                return "nothing";
            };
            let both =
                Block::Parallel { left: vec![prose(30, n)], right: vec![Block::paragraph(content), prose(25, n)] };
            doc.sections[n].blocks.insert(0, both);
            "two texts beside each other put in"
        }
    }
}

#[test]
fn pages_with_boxes_after_a_change_are_as_if_all_were_made_from_the_start() {
    for (mut dice, which) in turns(2_463_534_242).flat_map(|d| (0..6).map(move |which| (Dice(d.0), which))) {
        let design = with_boxes(which);
        let mut doc = chapters(6);
        let mut book = made(&doc, &design);
        let (mut again, mut all) = (0, 0);
        for n in 0..90 {
            let what = if dice.next(3) == 0 { change_parts(&mut doc, &mut dice) } else { change(&mut doc, &mut dice) };
            let made = book.follow(read_in(&doc, &design, "chicago-author-date"));
            let from_start = pages(&book.flow, &design);
            for (a, b) in book.pages.iter().zip(&from_start) {
                let here = format!("{which}, {n}: {what}: page {} of {made:?}", a.number);
                let facts = |p: &Page| (p.from.clone(), p.next.clone(), p.on, p.design.clone(), p.looked.clone());
                assert_eq!(facts(a), facts(b), "{here}");
                if a != b {
                    super::page_tests::tell(&book.flow, &[a.clone(), b.clone()]);
                    let differ = a.boxes.iter().zip(&b.boxes).find(|(a, b)| a != b);
                    let holds = differ.map(|(a, b)| (a.holds.clone(), b.holds.clone()));
                    panic!("{here}\n{holds:?}\n{:?} {:?}", a.looked, a.ground);
                }
            }
            assert_eq!(book.pages.len(), from_start.len(), "{which}, {n}: {what}");
            if std::env::var("GLAUKOPIS_TELL").is_ok_and(|at| at == format!("{which} {n}")) {
                super::page_tests::tell(&book.flow, &book.pages);
            }
            nothing_is_lost(&book.flow, &book.pages);
            again += made.len();
            all += book.pages.len();
        }
        eprintln!("{which}: {again} of {all} pages were made");
        assert!(again * 2 < all, "{which}: {again} of {all}");
    }
}

#[test]
fn nothing_is_made_where_nothing_is_changed_and_what_is_not_set_changes_nothing() {
    let design = small(220.0, 300.0, json!({}));
    let doc = chapters(3);
    let mut book = made(&doc, &design);
    let before = book.pages.clone();
    assert!(book.follow(read_in(&doc, &design, "chicago-author-date")).is_empty());
    assert_eq!(book.pages, before);
    // The whole taken out, and put back.
    let none = Document { sections: Vec::new(), ..doc.clone() };
    book.follow(read_in(&none, &design, "chicago-author-date"));
    assert_eq!(book.pages.len(), 1);
    book.follow(read_in(&doc, &design, "chicago-author-date"));
    assert_eq!(book.pages, before);
}

/// Changes in a book of five hundred pages, and how long each takes. Run it
/// with the core optimized to know what a writer would wait, and with
/// `GLAUKOPIS_CHANGES=200` for more than a few.
#[test]
fn a_long_book_follows_what_is_written() {
    let Some((doc, design)) = gibbon() else { return };
    for by_chapter in [1, 0] {
        let mut design = design.clone();
        design.notes.again = by_chapter;
        let read = read_in(&doc, &design, "chicago-author-date");
        let begun = Instant::now();
        let flow = Flow::new(read);
        let measured = begun.elapsed();
        let all = pages(&flow, &design);
        eprintln!("{} pages: letters {measured:?}, pages {:?}", all.len(), begun.elapsed() - measured);
        let again = Instant::now();
        let twice = pages(&flow, &design);
        eprintln!("once more {:?} {}", again.elapsed(), twice.len());
        drop((flow, all));
        let mut book = made(&doc, &design);
        let mut dice = Dice(99);
        let mut took: Vec<(Duration, Duration, usize, &str)> = Vec::new();
        let mut doc = doc.clone();
        let times = std::env::var("GLAUKOPIS_CHANGES").ok().and_then(|n| n.parse().ok()).unwrap_or(12);
        for n in 0..times {
            let what = change(&mut doc, &mut dice);
            let begun = Instant::now();
            let read = read_in(&doc, &design, "chicago-author-date");
            let reading = begun.elapsed();
            let made = book.follow(read);
            took.push((reading, begun.elapsed() - reading, made.len(), what));
            if n % 6 == 0 {
                assert!(book.pages == pages(&book.flow, &design), "{n}: {what}");
            }
        }
        took.sort_by_key(|t| t.1);
        let at = |part: usize| took[(took.len() - 1) * part / 100];
        eprintln!("notes counted {}: half {:?}, nine of ten {:?}, worst {:?}", by_chapter, at(50), at(90), at(100));
    }
}
