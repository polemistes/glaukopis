use std::time::{Duration, Instant};

use serde_json::json;

use super::book::Book;
use super::design::Design;
use super::feet_tests::{gibbon, note, noted};
use super::flow::Flow;
use super::flow_tests::{prose, small, sound};
use super::paging::pages;
use super::reading_tests::{read_in, section};
use crate::document::fixtures::{kind, text};
use crate::document::{Block, BreakKind, Document, Inline};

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
        let page = design.pages.get_mut("text").unwrap();
        (page.grid, page.even) = (Some(14.0), even);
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
                assert!(a == b, "{here}\n{:?} {:?}\n{:?} {:?}", a.from, a.next(), b.from, b.next());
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
