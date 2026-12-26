//! Pages that are kept, and divisions that would end with fewer lines on a
//! page of their own than may stand alone there (`keeping.rs`).

use serde_json::json;

use super::book::Book;
use super::book_tests::chapters;
use super::flow::{Of, Put, Stands};
use super::flow_tests::{prose, say, small};
use super::keeping::Why;
use super::paging::Page;
use crate::read::adjusting::{Adjusted, Nearer, On, There};
use crate::read::design::Design;
use crate::read::reading::Read;
use crate::read::reading_tests::{read_whole, section};
use crate::read::settings::Begins;
use crate::tell::told::told;
use glaukopis_base::testing::side_by_side;
use glaukopis_document::fixtures::text;
use glaukopis_document::{Block, Document};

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
    let one = |(n, page): (usize, &crate::tell::told::PageOf)| {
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

/// A sentence put in at one place after another, each time in the book as it was, and the pages that came out
/// otherwise counted, with the pages kept and without.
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
    let as_before = |p: &crate::tell::told::PageOf| p.given.iter().all(|g| g.why == Why::End) && !p.moved;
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
        "a sentence put in, {times} times: pages otherwise, half at most {p50}, nine of ten {p90}, most {}, {} in all; \
         kept {k50}, {k90}, {}, {}; no page moved {none_moved} times",
        at(&mut plain, 100),
        plain.iter().sum::<usize>(),
        at(&mut held, 100),
        held.iter().sum::<usize>()
    );
    assert!(k50 <= p50 && k90 <= p90);
    assert!(held.iter().sum::<usize>() * 3 < plain.iter().sum::<usize>() * 2);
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
fn lines_on(page: &Page) -> usize {
    let things = page.text().flat_map(|piece| &piece.filled.things);
    things.filter(|put| matches!(put.of, Of::Item(_)) && matches!(put.what, Stands::Line(_))).count()
}

/// A division no longer ends with fewer lines on a page of their own than may stand alone there, where a paragraph
/// on a page before can give: a line fewer, so that the page before holds them, or a line more, so that enough
/// come over; first on the page before, and else on those before that, each a line at the most. Chapters of many
/// lengths, on pages of many heights, with three lines and with five.
#[test]
fn a_division_does_not_end_with_fewer_lines_alone_than_it_may_where_a_page_before_can_give() {
    for least in [3usize, 5] {
        let sizes: Vec<(i32, i32)> = (0..36).map(|n| (280 + n * 2, 380 + (n * 37) % 140)).collect();
        let made = side_by_side(
            &sizes,
            |size| format!("{least} lines, {size:?}"),
            |&(width, height)| {
                let (mut alone, mut held, mut sent, mut further, mut ends) = (0, 0, 0, 0, 0);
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
                        // It could not be helped: the page before was tried, and nothing on it gave; and so were
                        // those before that, where there are some.
                        alone += 1;
                        let before = &pages[n - 1];
                        let here = format!("page {} at {width} by {height}, {least} lines", n + 1);
                        assert!(before.aimed.is_some_and(|aim| aim.why == Why::End), "{here}");
                        assert!(before.given.is_empty(), "{here}");
                        let begins = book.flow.page_begins(&before.from.at) || before.from.begins == Begins::Page;
                        assert_eq!(before.ending.asked == 0, begins, "{here}");
                    }
                }
                for page in pages.iter().filter(|p| p.ending.before == 0 && p.ending.after > 0) {
                    // Pages further back gave: as many lines on all of them as were needed, or one more, all the same way.
                    let all = &pages[page.number - 1..page.number + page.ending.after];
                    let given: Vec<i32> = all.iter().flat_map(|p| &p.given).map(|&(_, more, _)| more).collect();
                    let here = format!("page {} at {width} by {height}, {least} lines: {given:?}", page.number);
                    assert!(!given.is_empty() && given.len() <= least && given.iter().all(|m| m.abs() == 1), "{here}");
                    let last = &all[all.len() - 1];
                    let ends = book.flow.page_begins(&last.next.at);
                    assert!(ends || lines_on(&pages[last.number]) >= least, "{here}");
                    further += 1;
                }
                if further > 0 {
                    // Kept as they are, nothing is another, nor what it was done for.
                    let same = Book::new(read(&doc, &design, &kept(&book)), design.clone());
                    let of = |b: &Book| b.pages.iter().map(|p| p.given.clone()).collect::<Vec<_>>();
                    let stamps: Vec<u64> = told(&book, &[]).pages.iter().map(|p| p.stamp).collect();
                    assert_eq!((otherwise(&same, &stamps), of(&same)), (0, of(&book)), "at {width} by {height}");
                }
                let alone_on = |p: &&Page| p.ending.before == 0 && p.ending.after == 0;
                for page in pages.iter().filter(alone_on).filter(|p| !p.given.is_empty()) {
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
                [alone, held, sent, further, ends]
            },
        );
        let [alone, held, sent, further, ends] = [0, 1, 2, 3, 4].map(|n| made.iter().map(|of| of[n]).sum::<usize>());
        eprintln!(
            "{least} lines: {ends} divisions end on a page they begin on no other: {held} held by the page before, \
             {sent} with lines sent over, {further} by pages further back, {alone} still with fewer lines alone"
        );
        // With three, most such pages are mended; with five, sending lines over takes as many paragraphs given a
        // line more on the page before, and is seldom to be had.
        assert!(held > 0 && sent > 0 && further > 0 && (least > 3 || held + sent > alone));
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

/// A sentence put into a paragraph. Kept, a paragraph on its page is set closer, and every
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
            let Some(crate::read::reading::Step::Block(block)) = place.steps.first() else { continue };
            let is = |s: &&glaukopis_document::Section| s.element.as_deref() == place.element.as_deref();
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

/// Two pages that are made as high as each other are kept as they are, and a sentence put in is made up for on them too.
#[test]
fn pages_of_one_height_are_kept_as_they_were() {
    let mut design = small(240.0, 300.0, json!({}));
    say(&mut design, json!({"even": true}));
    let doc = crate::read::reading_tests::of((0..4).flat_map(super::flow_tests::chapter).collect());
    let before = Book::new(read(&doc, &design, &Nearer::default()), design.clone());
    let stamps: Vec<u64> = told(&before, &[]).pages.iter().map(|p| p.stamp).collect();
    let keep = kept(&before);
    let same = Book::new(read(&doc, &design, &keep), design.clone());
    assert_eq!(otherwise(&same, &stamps), 0, "nothing was changed");
    assert_eq!(made_up(&doc, &design, &keep, &stamps, 24), (true, true));
}

/// Of a sentence put in here and there: whether fewer pages are other than they were where they are kept, and whether
/// lines were given for it.
fn made_up(doc: &Document, design: &Design, keep: &Nearer, stamps: &[u64], times: usize) -> (bool, bool) {
    let mut dice = Dice(0x00ab_5e11_0c71);
    let nearer = |keep: bool, all: &Nearer| {
        let adjusted = all.adjusted.iter().filter(|one| keep || one.on != On::Kept).cloned().collect();
        Nearer { adjusted, ..all.clone() }
    };
    let (free, held) = (nearer(false, keep), nearer(true, keep));
    let mut all: Vec<(usize, Document)> = Vec::new();
    for n in 0..times {
        let mut doc = doc.clone();
        sentence_in(&mut doc, &mut dice);
        all.push((n, doc));
    }
    let made = side_by_side(
        &all,
        |(n, _)| format!("sentence {n}"),
        |(_, doc)| {
            let plain = otherwise(&Book::new(read(doc, design, &free), design.clone()), stamps);
            let held = Book::new(read(doc, design, &held), design.clone());
            let given = told(&held, &[]).pages.iter().flat_map(|p| &p.given).any(|g| g.why == Why::Kept);
            (plain, otherwise(&held, stamps), given)
        },
    );
    let (plain, held): (usize, usize) = made.iter().fold((0, 0), |sum, of| (sum.0 + of.0, sum.1 + of.1));
    eprintln!("{times} sentences: {plain} pages otherwise, {held} where they are kept");
    (held < plain, made.iter().any(|of| of.2))
}

/// The pages are kept in a document where the text is tied to another beside it, too.
#[test]
fn pages_are_kept_where_two_texts_are_tied() {
    let mut design = design();
    let beside = crate::laid_tests::element("c", json!({"top": 380, "height": 90}));
    say(&mut design, json!({"boxes": {"text": {"height": 360}, "c": beside}}));
    let mut doc = chapters(2);
    let comments = (0..12).map(|n| prose(20 + n * 7 % 40, n)).collect();
    doc.sections.push(section("c", 1, "", comments));
    let first = doc.sections[0].element.clone().unwrap();
    let half = |id: &str, of: &str, with: &str, block: u32| {
        let at = |at: u32| json!({"steps": [{"block": block}], "at": at});
        json!({"id": id, "element": of, "on": "tie", "from": at(0), "to": at(3), "said": {"tie": "t", "with": with}})
    };
    let ties = json!([half("a", &first, "c", 8), half("b", "c", &first, 5)]);
    let tied = crate::read::adjusting_tests::adjusted(ties);
    let before = Book::new(read(&doc, &design, &tied), design.clone());
    assert!(!before.flow.ties.is_empty() && before.pages.len() > 6);
    let stamps: Vec<u64> = told(&before, &[]).pages.iter().map(|p| p.stamp).collect();
    let mut keep = kept(&before);
    keep.adjusted.extend(tied.adjusted);
    let same = Book::new(read(&doc, &design, &keep), design.clone());
    assert_eq!(otherwise(&same, &stamps), 0, "nothing was changed");
    assert_eq!(made_up(&doc, &design, &keep, &stamps, 24), (true, true));
}

/// Two pages that face each other and do not end at one height by their lines have a paragraph a line longer or
/// shorter, or more room about what stands between the paragraphs on the shorter: as much in each place, half a line at
/// the most, and none where the lines stand on a grid. Kept so they are as they were.
#[test]
fn facing_pages_end_at_one_height_by_a_line_given_or_by_the_room_about_headings_and_equations() {
    let sections = (0..80).map(|n| {
        let mut blocks: Vec<Block> = (0..3 + n % 5).map(|k| prose(6 + (n * 31 + k * 47) % 120, n + k)).collect();
        if n % 3 == 0 {
            blocks.insert(2, Block::Equation { id: format!("q{n}"), tex: "\\sum_{i=1}^n i".into(), align: None });
        }
        section(&format!("e{n}"), if n % 9 == 0 { 1 } else { 2 }, "A name", blocks)
    });
    let doc = Document { language: Some("en".into()), sections: sections.collect(), ..Default::default() };
    let design = |more: serde_json::Value, grid: bool| {
        let styles = json!({
            "heading-1": {"begins": "page"}, "heading-2": {"begins": "text", "before": 17, "after": 6},
            "text": {"grid": grid},
        });
        let mut design = small(300.0, 420.0, styles);
        say(&mut design, more);
        design
    };
    let made = |design: &Design, nearer: &Nearer| Book::new(read(&doc, design, nearer), design.clone());
    // Of the pairs of pages that the text goes on after, how many do not end at one height.
    let uneven = |book: &Book| {
        let goes_on = |p: &Page| p.next.begins == Begins::Text && !book.flow.is_done(&p.next.at);
        let last = |p: &Page| p.text().flat_map(|piece| &piece.filled.things).map(|put| put.y).fold(0.0, f64::max);
        let pairs = book.pages.windows(2).filter(|two| book.design.opens(two[0].number) && two.iter().all(goes_on));
        pairs.fold((0, 0), |(all, apart), two| {
            (all + 1, apart + usize::from((last(&two[0]) - last(&two[1])).abs() > 1.0))
        })
    };
    // How far the first line after each name stands from it, and by how much that grew on its page.
    let rooms = |book: &Book| {
        let mut out = Vec::new();
        for piece in book.pages.iter().flat_map(Page::text) {
            for two in piece.filled.things.windows(2) {
                let is_name = |put: &Put| matches!(put.of, Of::Item(item) if book.flow.read.items[item].opens);
                if is_name(&two[0]) && !is_name(&two[1]) && book.flow.look(two[0].of).size < 16.0 {
                    out.push((two[1].y - two[0].y, piece.space.grows));
                }
            }
        }
        out
    };
    let as_they_come = made(&design(json!({"even": false}), false), &Nearer::default());
    let level = made(&design(json!({"even": true}), false), &Nearer::default());
    let ((all, apart), (_, left)) = (uneven(&as_they_come), uneven(&level));
    let given: Vec<(i32, Why)> = level.pages.iter().flat_map(|p| &p.given).map(|&(_, more, why)| (more, why)).collect();
    let usual = rooms(&as_they_come)[0].0;
    let grown = rooms(&level).into_iter().filter(|(_, grows)| *grows > 0.0).count();
    eprintln!("of {all} pairs {apart} do not end at one height, and {left}: {given:?}, more room about {grown} names");
    assert!(left * 5 < apart && grown > 0);
    assert!(
        given.contains(&(1, Why::Even)) && given.contains(&(-1, Why::Even)) && given.iter().all(|g| g.1 == Why::Even)
    );
    assert!(as_they_come.pages.iter().all(|p| p.given.is_empty()));
    for (room, grows) in rooms(&as_they_come).into_iter().chain(rooms(&level)) {
        assert!((room - usual - grows).abs() < 0.01 && (0.0..7.02).contains(&grows), "{room} for {usual} and {grows}");
    }
    let on_grid = made(&design(json!({"even": true, "grid": 14}), true), &Nearer::default());
    assert!(on_grid.pages.iter().flat_map(Page::text).all(|piece| piece.space.grows == 0.0));
    for book in [&level, &on_grid] {
        let same = made(&book.design, &kept(book));
        let stamps: Vec<u64> = told(book, &[]).pages.iter().map(|p| p.stamp).collect();
        assert_eq!(otherwise(&same, &stamps), 0, "nothing was changed");
        assert!(same.pages.iter().zip(&book.pages).all(|(a, b)| a.given == b.given));
    }
}
