//! Pages that are kept, and divisions that would end with fewer lines on a
//! page of their own than may stand alone there (`keeping.rs`).

use serde_json::json;

use super::adjusting::{Adjusted, Nearer, On, There};
use super::book::Book;
use super::book_tests::chapters;
use super::design::Design;
use super::flow::{Of, Stands};
use super::flow_tests::small;
use super::reading::Read;
use super::reading_tests::read_whole;
use super::told::{Why, told};
use crate::document::fixtures::text;
use crate::document::{Block, Document};
use crate::testing::side_by_side;

const STYLE: &str = "chicago-author-date";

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

fn read(doc: &Document, design: &Design, nearer: &Nearer) -> Read {
    read_whole(doc, design, nearer, STYLE, None)
}

/// The pages kept as they are: where each began, as the window says it.
fn kept(book: &Book) -> Nearer {
    let pages = told(book, &[]).pages;
    let one = |(n, page): (usize, &super::told::PageOf)| {
        let spot = page.begins.as_ref()?;
        Some(Adjusted {
            id: format!("kept-{n}"),
            element: spot.place.element.clone()?,
            on: On::Kept,
            from: Some(There { steps: spot.place.steps.clone(), at: spot.at }),
            to: None,
            of: None,
            drawn: false,
            said: serde_json::from_value(json!({"page": n + 1})).unwrap(),
            asked: None,
        })
    };
    Nearer { adjusted: pages.iter().enumerate().filter_map(one).collect(), ..Nearer::default() }
}

/// A sentence put at the end of a paragraph, by a throw: so no place that was kept moves, as the window would have it.
fn sentence_in(doc: &mut Document, dice: &mut Dice) {
    const SENTENCE: &str = " It is not easy to say how far the fear of the senate moved him to this measure.";
    loop {
        let section = dice.next(doc.sections.len());
        let blocks = &mut doc.sections[section].blocks;
        let block = dice.next(blocks.len());
        if let Some(Block::Paragraph { content, .. }) = blocks.get_mut(block) {
            content.push(text(SENTENCE));
            return;
        }
    }
}

/// How many pages came out otherwise than those of before: by what is drawn on them, page by page.
fn otherwise(book: &Book, before: &[u64]) -> usize {
    let now: Vec<u64> = told(book, &[]).pages.iter().map(|p| p.stamp).collect();
    (0..now.len().max(before.len())).filter(|&n| now.get(n) != before.get(n)).count()
}

fn design() -> Design {
    small(310.0, 470.0, json!({"heading-1": {"begins": "page"}}))
}

/// The measuring of the trial (`words-and-findings.md`, *Changes to the finished book*), made a test: a sentence
/// put in at one place after another, each time in the book as it was, and the pages that came out otherwise
/// counted, with the pages kept and without.
#[test]
fn a_sentence_put_in_changes_fewer_pages_where_they_are_kept() {
    let design = design();
    let doc = chapters(10);
    let none = Nearer::default();
    let before = Book::new(read(&doc, &design, &none), design.clone());
    let stamps: Vec<u64> = told(&before, &[]).pages.iter().map(|p| p.stamp).collect();
    let keep = kept(&before);
    assert_eq!(keep.adjusted.len(), stamps.len(), "every page of this book has text");
    // Kept as they are, they are as they were: nothing is given for keeping them, but what a division that would
    // end with lines alone was given anyway.
    let same = Book::new(read(&doc, &design, &keep), design.clone());
    assert_eq!(otherwise(&same, &stamps), 0);
    let as_before = |p: &super::told::PageOf| p.given.iter().all(|g| g.why == Why::End) && !p.moved;
    assert!(told(&same, &[]).pages.iter().all(as_before));
    let times = std::env::var("GLAUKOPIS_CHANGES").ok().and_then(|n| n.parse().ok()).unwrap_or(40);
    let mut dice = Dice(0x005e_ed0f_0071);
    let written: Vec<(usize, Document)> = (0..times)
        .map(|n| {
            let mut doc = doc.clone();
            sentence_in(&mut doc, &mut dice);
            (n, doc)
        })
        .collect();
    let made = side_by_side(
        &written,
        |of| format!("sentence {}", of.0),
        |(_, doc)| {
            let plain = otherwise(&Book::new(read(doc, &design, &none), design.clone()), &stamps);
            let kept = Book::new(read(doc, &design, &keep), design.clone());
            let pages = told(&kept, &[]).pages;
            for page in pages.iter().flat_map(|p| &p.given) {
                assert!(page.why == Why::End || page.why == Why::Kept && page.lines == -1, "{page:?}");
            }
            (plain, otherwise(&kept, &stamps), pages.iter().all(|p| !p.moved))
        },
    );
    let (mut plain, mut held): (Vec<usize>, Vec<usize>) = made.iter().map(|of| (of.0, of.1)).unzip();
    let none_moved = made.iter().filter(|of| of.2).count();
    let at = |all: &mut Vec<usize>, part: usize| {
        all.sort_unstable();
        all[(all.len() - 1) * part / 100]
    };
    let (p50, p90, k50, k90) = (at(&mut plain, 50), at(&mut plain, 90), at(&mut held, 50), at(&mut held, 90));
    eprintln!(
        "a sentence put in, {times} times: pages otherwise, half at most {p50}, nine of ten {p90}, most {}; \
         kept {k50}, {k90}, {}; no page moved {none_moved} times",
        at(&mut plain, 100),
        at(&mut held, 100)
    );
    assert!(k50 <= p50 && k90 <= p90);
    assert!(held.iter().sum::<usize>() * 2 < plain.iter().sum::<usize>());
    assert!(none_moved * 2 > times);
}

/// Pages that are kept, made again after one change after another, are as those made from the start.
#[test]
fn kept_pages_after_a_change_are_as_if_all_were_made_from_the_start() {
    let design = design();
    let mut doc = chapters(8);
    let first = Book::new(read(&doc, &design, &Nearer::default()), design.clone());
    let mut keep = kept(&first);
    let mut book = Book::new(read(&doc, &design, &keep), design.clone());
    let mut dice = Dice(0x0ddb_a110);
    let (mut given, mut again, mut all) = (0, 0, 0);
    for n in 0..16 {
        // Now and then the pages are let go, or kept anew as they are, and nothing is written.
        match n % 6 {
            4 => keep = Nearer::default(),
            5 => keep = kept(&book),
            _ => sentence_in(&mut doc, &mut dice),
        }
        let made = book.follow(read(&doc, &design, &keep));
        let fresh = Book::new(read(&doc, &design, &keep), design.clone());
        let facts =
            |b: &Book| b.pages.iter().map(|p| (p.from.clone(), p.next.clone(), p.given.clone())).collect::<Vec<_>>();
        assert_eq!(facts(&book), facts(&fresh), "{n}: {made:?}");
        assert_eq!(told(&book, &[]), told(&fresh, &[]), "{n}");
        given += book.pages.iter().map(|p| p.given.len()).sum::<usize>();
        again += made.len();
        all += book.pages.len();
    }
    eprintln!("{again} of {all} pages made again, {given} paragraphs given a line");
    assert!(given > 0);
}

/// Lines of the running text on a page.
fn lines_on(page: &super::paging::Page) -> usize {
    let things = page.text().flat_map(|piece| &piece.filled.things);
    things.filter(|put| matches!(put.of, Of::Item(_)) && matches!(put.what, Stands::Line(_))).count()
}

/// A division no longer ends with fewer lines on a page of their own than may stand alone there, where a paragraph
/// on the page before can give: a line fewer, so that the page before holds them, or a line more, so that enough
/// come over. Chapters of many lengths, on pages of many heights, with three lines and with five.
#[test]
fn a_division_does_not_end_with_fewer_lines_alone_than_it_may_where_the_page_before_can_give() {
    for least in [3usize, 5] {
        let sizes: Vec<(i32, i32)> = (0..36).map(|n| (280 + n * 2, 380 + (n * 37) % 140)).collect();
        let made = side_by_side(
            &sizes,
            |size| format!("{least} lines, {size:?}"),
            |&(width, height)| {
                let (mut alone, mut held, mut sent, mut ends) = (0, 0, 0, 0);
                let styles = json!({"heading-1": {"begins": "page"}, "text": {"endLines": least}});
                let design = small(f64::from(width), f64::from(height), styles);
                let doc = chapters(6);
                let book = Book::new(read(&doc, &design, &Nearer::default()), design.clone());
                let pages = &book.pages;
                for (n, page) in pages.iter().enumerate() {
                    let next_begins =
                        book.flow.is_done(&page.next.at) || page.next.at.at == 0 && book.flow.begun(&page.next.at);
                    if !next_begins || n == 0 {
                        continue;
                    }
                    ends += 1;
                    if lines_on(page) < least {
                        // It could not be helped: the page before was tried, and nothing on it gave.
                        alone += 1;
                        let before = &pages[n - 1];
                        let here = format!("page {} at {width} by {height}, {least} lines", n + 1);
                        assert!(before.aimed.is_some_and(|aim| aim.why == Why::End), "{here}");
                        assert!(before.given.is_empty(), "{here}");
                    }
                }
                for page in pages.iter().filter(|p| !p.given.is_empty()) {
                    let aim = page.aimed.expect("a page given lines had somewhere to end");
                    assert_eq!((page.next.at.item, page.next.at.at), (aim.item, aim.at));
                    let more = page.given[0].1;
                    assert!(page.given.iter().all(|&(_, m, why)| m == more && m.abs() == 1 && why == Why::End));
                    if more < 0 {
                        held += 1;
                    } else {
                        // What came over is as many lines as may stand alone, on the page that ends the division.
                        let next = &pages[page.number];
                        assert!(lines_on(next) >= least, "page {} at {width} by {height}", next.number);
                        sent += 1;
                    }
                }
                [alone, held, sent, ends]
            },
        );
        let [alone, held, sent, ends] = [0, 1, 2, 3].map(|n| made.iter().map(|of| of[n]).sum::<usize>());
        eprintln!(
            "{least} lines: {ends} divisions end on a page they begin on no other: {held} held by the page before, \
             {sent} with lines sent over, {alone} still with fewer lines alone"
        );
        // With three, most such pages are mended; with five, sending lines over takes as many paragraphs given a
        // line more on the page before, and is seldom to be had.
        assert!(held > 0 && sent > 0 && (least > 3 || held + sent > alone));
    }
}

/// Where a division is to end with as few lines alone as come, nothing is tried.
#[test]
fn a_division_that_may_end_with_one_line_alone_is_left_as_it_comes() {
    let styles = json!({"heading-1": {"begins": "page"}, "text": {"endLines": 1}});
    let sizes: Vec<(i32, i32)> = (0..12).map(|n| (280 + n * 6, 380 + (n * 37) % 140)).collect();
    side_by_side(
        &sizes,
        |size| format!("{size:?}"),
        |&(width, height)| {
            let design = small(f64::from(width), f64::from(height), styles.clone());
            let book = Book::new(read(&chapters(6), &design, &Nearer::default()), design.clone());
            assert!(book.pages.iter().all(|p| p.aimed.is_none() && p.given.is_empty()));
        },
    );
}

/// Sketches 12 and 13: a sentence put into a paragraph. Kept, a paragraph on its page is set closer, and every
/// other page is as it was. `GLAUKOPIS_PAGES=<folder>` writes the first such book three times as PDFs to look at:
/// before, with the sentence, and with it and the pages kept.
#[test]
fn a_sentence_put_in_is_made_up_for_on_its_page() {
    let design = design();
    let doc = chapters(4);
    let before = Book::new(read(&doc, &design, &Nearer::default()), design.clone());
    let stamps: Vec<u64> = told(&before, &[]).pages.iter().map(|p| p.stamp).collect();
    let keep = kept(&before);
    let mut all: Vec<(usize, usize, Document)> = Vec::new();
    for (n, page) in before.pages.iter().enumerate() {
        // The paragraphs that begin on the page and end on it, by their places in the document.
        let things = page.text().flat_map(|piece| &piece.filled.things);
        let on_page = things.filter_map(|put| match (&put.of, &put.what) {
            (Of::Item(item), Stands::Line(line)) if line.end_of_paragraph && page.has(*item, 0) => Some(*item),
            _ => None,
        });
        for item in on_page {
            let place = &before.flow.read.items[item].place;
            let Some(super::reading::Step::Block(block)) = place.steps.first() else { continue };
            let is = |s: &&crate::document::Section| s.element.as_deref() == place.element.as_deref();
            let Some(section) = doc.sections.iter().position(|s| is(&s)) else { continue };
            let mut doc = doc.clone();
            let Some(Block::Paragraph { content, .. }) = doc.sections[section].blocks.get_mut(*block as usize) else {
                continue;
            };
            content.push(text(" It is not easy to say how far the fear of the senate moved him to this measure."));
            all.push((n, item, doc));
        }
    }
    // Whether each sentence was made up for.
    let held = side_by_side(
        &all,
        |(n, item, _)| format!("item {item} on page {}", n + 1),
        |(n, _, doc)| {
            let held = Book::new(read(doc, &design, &keep), design.clone());
            let pages = told(&held, &[]).pages;
            // Where it could not be made up for, or the sentence took no line more, there is nothing to hold here.
            if pages.iter().any(|p| p.moved) || pages[*n].given.is_empty() {
                return false;
            }
            let now: Vec<u64> = pages.iter().map(|p| p.stamp).collect();
            let otherwise: Vec<usize> =
                (0..now.len().max(stamps.len())).filter(|&m| now.get(m) != stamps.get(m)).collect();
            assert_eq!(otherwise, vec![*n], "only the page that was written on is another");
            assert!(pages[*n].given.iter().all(|g| g.lines == -1 && g.why == Why::Kept));
            true
        },
    );
    let (tried, made_up) = (all.len(), held.iter().filter(|held| **held).count());
    if let Some(((n, _, doc), _)) = all.iter().zip(&held).find(|(_, held)| **held) {
        let added = Book::new(read(doc, &design, &Nearer::default()), design.clone());
        let held = Book::new(read(doc, &design, &keep), design.clone());
        super::flow_tests::look_at(&before.flow, &before.pages, &design, "keep-before");
        super::flow_tests::look_at(&added.flow, &added.pages, &design, "keep-added");
        super::flow_tests::look_at(&held.flow, &held.pages, &design, "keep-kept");
        eprintln!("the sentence is on page {}", n + 1);
    }
    eprintln!("of {tried} paragraphs a sentence was made up for in {made_up}");
    assert!(made_up * 4 > tried);
}
