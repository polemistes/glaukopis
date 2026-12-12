use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::time::{Duration, Instant};

use serde_json::json;

use super::book::Book;
use super::design::Design;
use super::drawing::svg;
use super::feet_tests::{gibbon, note, noted};
use super::figure_tests::{margins_are_clear, nothing_stands_on_a_picture, shot};
use super::flow::Flow;
use super::flow_tests::{prose, say, small, sound};
use super::map_tests::maps_are_right;
use super::page_tests::nothing_is_lost;
use super::paging::{Page, pages};
use super::reading_tests::{read_in, section};
use super::told::{Trouble, stamp_of, told};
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

/// What pages of a stamp came to look like, through all changes of a document.
#[derive(Default)]
struct Stamps {
    seen: HashMap<u64, u64>,
    /// So many were drawn that had a stamp seen before, and so many that came
    /// out as another that has another stamp.
    again: usize,
    needless: usize,
}

impl Stamps {
    /// Draws some of the pages, of those with a stamp that was seen before and of the others, and holds
    /// that no two that differ have one stamp.
    fn hold(&mut self, book: &Book, dice: &mut Dice) {
        let stamps: Vec<u64> = told(book, &[]).pages.iter().map(|page| page.stamp).collect();
        let (mut known, mut new): (Vec<usize>, Vec<usize>) =
            (0..stamps.len()).partition(|&n| self.seen.contains_key(&stamps[n]));
        for (of, most) in [(&mut known, 2), (&mut new, 3)] {
            while of.len() > most {
                of.swap_remove(dice.next(of.len()));
            }
        }
        self.again += known.len();
        for n in known.into_iter().chain(new) {
            assert_eq!(stamps[n], stamp_of(book, n));
            let mut h = DefaultHasher::new();
            svg(&book.flow, &book.pages[n], &book.running[n]).hash(&mut h);
            let drawn = h.finish();
            let before = self.seen.values().any(|seen| *seen == drawn);
            match self.seen.insert(stamps[n], drawn) {
                Some(before) => assert_eq!(before, drawn, "page {} is another, and has the same stamp", n + 1),
                None => self.needless += usize::from(before),
            }
        }
    }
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
        design.notes.again = by_chapter.into();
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

/// So many designs there are.
const DESIGNS: usize = 9;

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
        6 => {
            // All that may stand beside its line does, in one margin, round what is there on every page.
            let by_line = |carries: serde_json::Value| json!({"carries": carries, "by": "line", "outer": -88, "width": 80, "style": {"size": 8, "lineSpacing": 10}});
            let there = json!({"carries": {"words": "{page}"}, "outer": -88, "width": 80, "top": 140});
            let boxes = json!({
                "notes": by_line(json!("notes")), "pictures": by_line(json!("picture")),
                "asides": by_line(json!({"part": "Aside"})), "there": there
            });
            say(&mut design, json!({"boxes": boxes}));
            let terms = by_line(json!({"part": "Terms"}));
            design.pages.insert("opening".into(), page(json!({"top": 80, "boxes": {"terms": terms}})));
        }
        7 => {
            // Text in two columns goes round something in the middle and something at the foot, and has a grid.
            let round = json!({
                "carries": "nothing", "shape": "round", "away": 6, "inner": 120, "width": 110, "top": 90, "height": 110, "order": -1
            });
            let low = json!({"carries": {"part": "Terms"}, "foot": 0, "inner": 0, "width": 80, "away": 6, "turn": 10,
                "style": {"size": 8, "lineSpacing": 10}});
            let boxes = json!({"text": {"columns": 2}, "round": round, "low": low, "aside": aside});
            say(&mut design, json!({"width": 560, "outer": 20, "height": 380, "grid": 14, "boxes": boxes}));
            design.styles.get_mut("text").unwrap().insert("grid".into(), true.into());
            design.pages.insert("opening".into(), page(json!({"boxes": {"round": {"around": "none"}}})));
        }
        8 => {
            // Pictures over both columns, with the text beside those that are let be small.
            let figure = json!({"across": true, "captionAt": "beside", "ground": "#eeeeee", "inset": 3});
            design.styles.get_mut("figure").unwrap().extend(page(figure));
            say(&mut design, json!({"width": 560, "boxes": {"text": {"columns": 2}, "aside": aside, "terms": terms}}));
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
    let then = match which {
        2 => json!(["opening"]),
        3 => json!(["second", "third", "text"]),
        _ => json!([]),
    };
    let begins = ["page", "right", "left", "left", "page", "page", "page", "right", "page"][which];
    let used = serde_json::from_value(json!({"page": "opening", "then": then, "begins": begins})).unwrap();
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

/// Pictures are put in, of every width and at every side, and taken out again.
fn change_pictures(doc: &mut Document, dice: &mut Dice) -> &'static str {
    use crate::formats::Stand;
    let (section, block) = somewhere(doc, dice);
    let is_shown = |b: &Block| matches!(b, Block::Figure { .. } | Block::Row { .. });
    let shown: Vec<(usize, usize)> = doc
        .sections
        .iter()
        .enumerate()
        .flat_map(|(s, of)| of.blocks.iter().enumerate().filter(|(_, b)| is_shown(b)).map(move |(b, _)| (s, b)))
        .collect();
    if shown.len() > 14 || (!shown.is_empty() && dice.next(4) == 0) {
        let (section, block) = shown[dice.next(shown.len())];
        doc.sections[section].blocks.remove(block);
        return "a picture taken out";
    }
    let mut one = |wrap: bool| {
        let align = [None, Some(Stand::Left), Some(Stand::Center), Some(Stand::Right)][dice.next(4)];
        let width = [100, 100, 80, 45, 30, 20][dice.next(6)];
        let caption = ["", "It is said.", "More is said of this one, so that it stands on some lines."][dice.next(3)];
        let mut of = shot(width, align, [None, Some(true), Some(false)][if wrap { dice.next(3) } else { 0 }], caption);
        if let Block::Figure { caption, .. } = &mut of
            && !caption.is_empty()
            && dice.next(3) == 0
        {
            caption.push(note(3 + dice.next(30), width.into()));
        }
        of
    };
    let picture = one(true);
    let row = Block::Row { items: vec![one(false), one(false)] };
    let blocks = &mut doc.sections[section].blocks;
    match dice.next(6) {
        0 => {
            blocks.insert(block, row);
            "pictures beside each other put in"
        }
        1 => {
            blocks.insert(block, picture.clone());
            blocks.insert(block, picture);
            "two pictures put in"
        }
        _ => {
            blocks.insert(block + dice.next(2), picture);
            "a picture put in"
        }
    }
}

#[test]
fn pages_with_boxes_after_a_change_are_as_if_all_were_made_from_the_start() {
    // `GLAUKOPIS_THROW=2.3` throws the third turn of the fourth design alone, and says every change.
    let only = std::env::var("GLAUKOPIS_THROW").ok();
    let all = turns(2_463_534_242).enumerate().flat_map(|(t, d)| (0..DESIGNS).map(move |which| (t, Dice(d.0), which)));
    for (turn, mut dice, which) in all {
        if only.as_ref().is_some_and(|only| *only != format!("{turn}.{which}")) {
            continue;
        }
        let design = with_boxes(which);
        let mut doc = chapters(6);
        let mut book = made(&doc, &design);
        let (mut again, mut all) = (0, 0);
        let mut stamps = Stamps::default();
        // A throw of its own, so that the changes are those they were.
        let mut drawn = Dice(dice.0 ^ 0x5555);
        for n in 0..90 {
            stamps.hold(&book, &mut drawn);
            let what = match dice.next(6) {
                0 | 1 => change_parts(&mut doc, &mut dice),
                2 => change_pictures(&mut doc, &mut dice),
                _ => change(&mut doc, &mut dice),
            };
            if only.is_some() {
                eprintln!("{n}: {what}");
            }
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
            nothing_stands_on_a_picture(&book.flow, &book.pages);
            if n % 15 == 0 {
                maps_are_right(&doc, &book);
            }
            if which == 6 {
                let names = ["notes", "pictures", "asides", "terms", "there"];
                book.pages.iter().for_each(|page| margins_are_clear(page, &names, (0.0, 320.0)));
            }
            again += made.len();
            all += book.pages.len();
        }
        let Stamps { seen, again: twice, needless } = &stamps;
        eprintln!(
            "{which}: {again} of {all} pages were made; of {} drawn {twice} had a stamp seen before, {needless} one they need not have had",
            seen.len() + twice
        );
        assert!(*twice > 60, "{twice}");
        // Where two texts keep pace all of an element is made again, and that may come to be most of the document.
        let most = if [2, 4, 5].contains(&which) { 0.75 } else { 0.5 };
        assert!((again as f64) < all as f64 * most, "{which}: {again} of {all}");
    }
}

#[test]
fn the_first_note_of_a_document_changes_no_other_page() {
    // Something in the way at the foot that leaves nothing beside it, round and square.
    for shape in ["round", "square"] {
        let mut design = small(220.0, 300.0, json!({}));
        let low = json!({"carries": "nothing", "shape": shape, "away": 4, "foot": 30, "inner": -20, "width": 260, "height": 90});
        say(&mut design, json!({"boxes": {"low": low}}));
        let mut doc = super::reading_tests::of((0..30).map(|n| prose(40 + n * 3, n)).collect());
        let mut book = made(&doc, &design);
        for at in [25, 3, 4, 14] {
            let Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[at] else { unreachable!() };
            content.push(note(12, at));
            let remade = book.follow(read_in(&doc, &design, "chicago-author-date"));
            assert!(book.pages == pages(&book.flow, &design), "{shape} {at}");
            assert!(remade.len() < book.pages.len());
            nothing_is_lost(&book.flow, &book.pages);
        }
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
        design.notes.again = by_chapter.into();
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

#[test]
fn a_stamp_is_another_where_what_a_page_says_of_itself_is_and_the_same_where_it_has_only_moved() {
    let mut design = small(220.0, 300.0, json!({"heading-1": {"begins": "page"}}));
    let head = json!({"carries": {"words": "{title}"}, "top": -20});
    design.pages.insert("opening".into(), json!({"boxes": {"head": head}}).as_object().cloned().unwrap());
    design.uses.insert("level-1".into(), serde_json::from_value(json!({"page": "opening"})).unwrap());
    let stamps = |book: &Book| told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    let mut doc = chapters(4);
    doc.title = vec![text("A title")];
    let mut book = made(&doc, &design);
    let before = stamps(&book);
    let opens: Vec<bool> = book.pages.iter().map(|page| page.opens).collect();
    assert!(opens.iter().filter(|opens| **opens).count() > 1 && opens.contains(&false));
    // Another title is seen on the pages that say it, and on no other.
    doc.title = vec![text("Another title")];
    assert!(book.follow(read_in(&doc, &design, "chicago-author-date")).is_empty());
    let after = stamps(&book);
    for (n, opens) in opens.iter().enumerate() {
        assert_eq!(before[n] != after[n], *opens, "{}", n + 1);
    }
    // A chapter before them moves them, which is seen only where their numbers are printed.
    let without = json!({"boxes": {"number": null}});
    for (numbered, same) in [(true, 0), (false, before.len())] {
        if !numbered {
            say(&mut design, without.clone());
        }
        let mut book = made(&doc, &design);
        let before = stamps(&book);
        let mut doc = doc.clone();
        doc.sections.insert(0, section("new", 1, "A chapter before", vec![prose(30, 1)]));
        book.follow(read_in(&doc, &design, "chicago-author-date"));
        let after = stamps(&book);
        assert_eq!(after.len(), before.len() + 1);
        assert_eq!(after[1..].iter().zip(&before).filter(|(a, b)| a == b).count(), same);
    }
}

#[test]
fn a_book_that_comes_to_look_otherwise_is_as_if_it_were_made_so() {
    let doc = chapters(4);
    let design = small(220.0, 300.0, json!({}));
    let other = small(200.0, 320.0, json!({"quote": {"size": 8, "italic": true}}));
    let before = made(&doc, &design);
    let read = read_in(&doc, &other, "chicago-author-date");
    let after = Book::after(read, other.clone(), Some(&before));
    let new = made(&doc, &other);
    assert!(after.pages == new.pages && after.running == new.running);
    assert_eq!(told(&after, &[]), told(&new, &[]));
}

#[test]
fn what_the_writer_is_to_know_of_is_told_with_its_page() {
    let figure = || shot(60, None, None, "It is said.");
    let mut doc = super::reading_tests::of(vec![prose(200, 0), prose(200, 3), figure()]);
    let row = Block::Row { items: vec![figure(), figure()] };
    doc.sections.push(Section { called: Some("Aside".into()), ..section("a", 2, "", vec![prose(200, 1), row]) });
    let cited = crate::document::fixtures::cite("gone", None);
    doc.sections.push(section("e2", 1, "Last", vec![Block::paragraph(vec![text("As "), cited, text(" said.")])]));
    let mut design = small(220.0, 300.0, json!({}));
    let aside = json!({"carries": {"part": "Aside"}, "outer": -88, "width": 80, "top": 0, "height": 60});
    say(
        &mut design,
        json!({"outer": 100, "width": 340, "boxes": {"note": aside, "number": {"carries": {"words": "– {page} –"}, "foot": -15}}}),
    );
    let use_of = json!({"page": "text", "then": ["plain"], "numbers": "i"});
    design.pages.insert("plain".into(), json!({"boxes": {"note": null}}).as_object().cloned().unwrap());
    design.uses.insert("level-1".into(), serde_json::from_value(use_of).unwrap());
    let book = made(&doc, &design);
    let told = told(&book, &["Something else.".into()]);
    let mut kinds = Vec::new();
    for trouble in &told.trouble {
        kinds.push(match trouble {
            Trouble::Picture { page, place, .. } => {
                let page = &book.pages[page - 1];
                let all = page.boxes.iter().flat_map(|b| b.holds.pieces()).flat_map(|p| &p.filled.things);
                assert!(all.filter_map(|put| book.flow.shown(put.of)).any(|item| item.place == *place));
                "picture"
            }
            Trouble::Over { page, name } => {
                assert_eq!((*page, name.as_str()), (1, "note"));
                "over"
            }
            Trouble::Work { id } => id,
            Trouble::Said { words } => words,
        });
    }
    kinds.sort_unstable();
    assert_eq!(kinds, ["Something else.", "gone", "over", "picture", "picture", "picture"]);
    let labels: Vec<&str> = told.pages.iter().map(|page| page.label.as_str()).collect();
    assert!(labels.starts_with(&["i", "ii"]), "{labels:?}");
    // Where no page of them has a box for its number, they have none.
    design.pages.get_mut("text").unwrap().insert("boxes".into(), json!({"number": null}));
    let without = super::told::told(&made(&doc, &design), &[]);
    assert!(without.pages.iter().all(|page| page.label.is_empty()));
}
