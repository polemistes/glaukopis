use std::collections::{BTreeMap, BTreeSet};

use serde_json::json;

use super::flow::{Flow, Of, Stands};
use super::flow_tests::*;
use super::paging::Page;
use crate::read::design::Design;
use crate::read::reading_tests::{book, of, section};
use glaukopis_document::fixtures::{para, text};
use glaukopis_document::{Block, Document, Inline};

/// So many words for a note.
pub(crate) fn note(count: usize, seed: usize) -> Inline {
    let Block::Paragraph { content, .. } = prose(count, seed) else { panic!() };
    Inline::Footnote { content, place: None }
}

/// A paragraph with a note after each of its words that are said.
pub(crate) fn noted(words: usize, seed: usize, notes: &[(usize, usize)]) -> Block {
    let Block::Paragraph { content, .. } = prose(words, seed) else { panic!() };
    let Some(Inline::Text { text: all, .. }) = content.first() else { panic!() };
    let all: Vec<&str> = all.split(' ').collect();
    let mut out = Vec::new();
    let mut from = 0;
    for (n, (after, length)) in notes.iter().enumerate() {
        let to = (*after).clamp(from, all.len());
        out.push(text(&format!("{}{}", if from > 0 { " " } else { "" }, all[from..to].join(" "))));
        out.push(note(*length, seed + n));
        from = to;
    }
    if from < all.len() {
        out.push(text(&format!(" {}", all[from..].join(" "))));
    }
    para(out)
}

/// On which pages each note has lines, and how many, by the number of the note.
fn notes_on(flow: &Flow, pages: &[Page]) -> BTreeMap<usize, Vec<(usize, usize)>> {
    let mut out: BTreeMap<usize, Vec<(usize, usize)>> = BTreeMap::new();
    for page in pages {
        for (of, ..) in notes_of(page) {
            let on = out.entry(flow.note(of).unwrap()).or_default();
            match on.last_mut() {
                Some(last) if last.0 == page.number => last.1 += 1,
                _ => on.push((page.number, 1)),
            }
        }
    }
    out
}

/// The page on which the sign of each note stands.
fn signs_on(flow: &Flow, pages: &[Page]) -> BTreeMap<usize, usize> {
    let mut out = BTreeMap::new();
    for page in pages {
        for (item, _, line) in lines_of(page) {
            let here = flow.calls(item).iter().filter(|c| line.start <= c.at && c.at < line.next);
            out.extend(here.map(|c| (c.note, page.number)));
        }
    }
    out
}

/// How a book with notes came out: how many of them go on to the next page,
/// how many of those with a line alone, and how many do not begin where they
/// are called.
fn counted(flow: &Flow, pages: &[Page]) -> (usize, usize, usize) {
    let (on, signs) = (notes_on(flow, pages), signs_on(flow, pages));
    let going_on = on.values().filter(|on| on.len() > 1).count();
    let late = on.iter().filter(|(n, on)| on[0].0 != signs[n]).count();
    let alone = on.values().filter(|on| on.len() > 1 && on.iter().any(|(_, lines)| *lines < 2)).count();
    (going_on, alone, late)
}

#[test]
fn a_note_stands_at_the_foot_of_the_page_of_its_sign() {
    let design = small(240.0, 420.0, json!({}));
    let (flow, pages) = set(&of(vec![noted(60, 1, &[(10, 6), (40, 30)]), prose(30, 2)]), &design);
    assert_eq!(pages.len(), 1);
    let lines = notes_of(&pages[0]);
    assert_eq!(lines.iter().filter(|l| l.2.start == 0).count(), 2);
    let first = &flow.text(lines[0].0).unwrap().ready.text;
    assert!(first.starts_with("1\u{a0}"), "{first}");
    // They stand eleven points apart, the last at the foot, the line over them as far as is said.
    assert!(lines.windows(2).all(|w| (w[1].1 - w[0].1 - 11.0).abs() < 0.01));
    let rule = put(&pages[0]).iter().find(|p| matches!(p.what, Stands::Rule { .. })).unwrap();
    let reach = flow.text(lines[0].0).unwrap().reach(&lines[0].2).0;
    assert!((lines[0].1 - reach - rule.y - 5.4).abs() < 0.01);
    assert_eq!(rule.what, Stands::Rule { width: 56.0, height: 0.4, colour: "#000000".into() });
}

#[test]
fn a_note_is_divided_where_it_must_and_goes_on_before_those_of_the_next_page() {
    let (mut all, mut on, mut alone, mut open, mut count) = (0, 0, 0, 0, 0);
    for (seed, height) in (0..40).zip((180..).step_by(7)) {
        let doc = of((0..14)
            .map(|n| {
                let k = seed * 13 + n * 29;
                match k % 3 {
                    0 => prose(20 + k % 90, seed + n),
                    1 => noted(30 + k % 80, seed + n, &[(9 + k % 20, 4 + k % 61)]),
                    _ => noted(30 + k % 80, seed + n, &[(3, 3), (12, 12 + k % 23), (25 + k % 9, 5 + k % 70)]),
                }
            })
            .collect());
        let design = small(240.0, f64::from(height), json!({}));
        let (flow, pages) = set(&doc, &design);
        nothing_alone(&flow, &pages);
        let (going_on, lines, late) = counted(&flow, &pages);
        alone += lines;
        assert_eq!(late, 0, "notes that do not begin where they are called, {height} high");
        all += flow.read.notes.len();
        on += going_on;
        // The room that is left open over the notes is no more than some lines.
        for page in &pages[..pages.len() - 1] {
            let Some(text) = lines_of(page).last().map(|l| l.1) else { continue };
            let Some(rule) = put(page).iter().find(|p| matches!(p.what, Stands::Rule { .. })) else { continue };
            count += 1;
            open += usize::from(rule.y - text > 4.5 * 14.0);
        }
    }
    eprintln!("{on} of {all} notes go on, {alone} with a line alone; of {count} pages {open} are open");
    assert!(on > 8 && on * 10 < all && alone * 3 < on, "{on} of {all} go on, {alone} with a line alone");
    assert!(open * 10 < count, "{open} of {count}");
}

#[test]
fn a_note_longer_than_a_page_goes_on_with_text_over_it() {
    // A chapter begins a page.
    let design = small(240.0, 300.0, json!({"heading-1": {"begins": "page"}}));
    let mut doc = of(vec![noted(40, 1, &[(20, 700)]), prose(200, 2), noted(60, 3, &[(5, 10)])]);
    doc.sections.push(section("e2", 1, "Second", vec![prose(30, 4)]));
    let (flow, pages) = set(&doc, &design);
    let on = &notes_on(&flow, &pages)[&0];
    assert!(on.len() >= 3, "{on:?}");
    for (number, _) in on {
        assert!(lines_of(&pages[number - 1]).len() > 2, "page {number} has no text");
    }
    assert_eq!(counted(&flow, &pages), (1, 0, 0));
    // Where the text of a chapter ends before its notes, the next begins after them.
    let mut doc = of(vec![noted(40, 1, &[(20, 700)])]);
    doc.sections.push(section("e2", 1, "Second", vec![noted(30, 4, &[(3, 5)])]));
    let (flow, pages) = set(&doc, &design);
    let second = pages.iter().find(|p| words(&flow, p).first().is_some_and(|w| w == "Second")).unwrap();
    let on = notes_on(&flow, &pages);
    assert!(on[&0].last().unwrap().0 < second.number && on[&1][0].0 == second.number, "{on:?}");
    assert!(second.number > 2);
    // And at the end of all nothing of one is lost.
    let (flow, pages) = set(&of(vec![noted(12, 1, &[(12, 700)])]), &design);
    assert_eq!(notes_on(&flow, &pages)[&0].len(), pages.len());
}

#[test]
fn notes_no_page_has_room_for_are_put_somewhere_all_the_same() {
    // A box of three lines, with a note in each.
    let notes: Vec<(usize, usize)> = (1..12).map(|n| (n * 5, 10)).collect();
    let small = |height: f64| small(200.0, height, json!({"heading-1": {"before": 0, "size": 8, "lineSpacing": 10}}));
    for height in [30.0, 44.0, 60.0, 90.0] {
        let (flow, pages) = set(&of(vec![noted(60, 1, &notes)]), &small(height));
        assert!(pages.len() < 80, "{} pages", pages.len());
        assert_eq!(notes_on(&flow, &pages).len(), notes.len());
    }
}

#[test]
fn notes_are_counted_by_the_whole_or_by_the_chapter() {
    let numbers = |again: u8| {
        let mut doc = of(vec![noted(20, 1, &[(3, 3), (9, 3)])]);
        doc.sections.push(section("e2", 2, "Under it", vec![noted(20, 1, &[(3, 3)])]));
        doc.sections.push(section("e3", 1, "Second", vec![noted(20, 1, &[(3, 3)])]));
        let mut design = Design::plain();
        design.notes.again = again.into();
        let (flow, pages) = set(&doc, &design);
        let of: BTreeSet<(usize, String)> = pages
            .iter()
            .flat_map(notes_of)
            .map(|(of, ..)| (flow.note(of).unwrap(), flow.text(of).unwrap().ready.text[..1].to_owned()))
            .collect();
        let of: String = of.into_iter().map(|n| n.1).collect();
        let said: String = flow.read.notes.iter().map(|n| n.number.to_string()).collect();
        assert_eq!(of, said);
        of
    };
    assert_eq!((numbers(0).as_str(), numbers(1).as_str(), numbers(2).as_str()), ("1234", "1231", "1211"));
}

#[test]
fn pages_with_notes_end_at_one_height_with_those_they_face() {
    let mut design = small(240.0, 300.0, json!({}));
    say(&mut design, json!({"even": true}));
    let (mut apart, mut all) = (0, 0);
    for seed in 0..12 {
        let blocks = (0..30).map(|n| {
            let k = seed * 31 + n * 47;
            if n % 3 == 0 { noted(20 + k % 90, seed + n, &[(8, 4 + k % 30)]) } else { prose(8 + k % 110, seed + n) }
        });
        let (flow, pages) = set(&of(blocks.collect()), &design);
        nothing_alone(&flow, &pages);
        for pair in pages[1..pages.len() - 1].as_chunks::<2>().0 {
            let [left, right] = [0, 1].map(|n| column(&pair[n]).filled.height);
            all += 1;
            apart += usize::from((left - right).abs() > 1.0);
        }
    }
    assert!(apart * 5 < all, "{apart} of {all}");
}

#[test]
fn the_sign_of_a_note_is_not_parted_from_its_word_and_the_word_may_be_divided() {
    let words = |width: f64| {
        let line = |s: &str| text(s);
        let doc = of(vec![para(vec![
            line("The extraordinary—"),
            note(3, 1),
            line(" incomprehensibilities"),
            note(3, 2),
            line(" philosophers, "),
            note(3, 3),
            line("considered"),
        ])]);
        let (flow, pages) = set(&doc, &small(width, 400.0, json!({})));
        words(&flow, &pages[0])
    };
    let mut divided = false;
    for width in (80..240).step_by(5) {
        let lines = words(f64::from(width));
        for line in &lines[1..] {
            assert!(!line.starts_with(['1', '2']), "{lines:?}");
            divided |= line.contains("ties2") && !line.contains("incomp");
        }
    }
    assert!(divided);
}

#[test]
fn a_ground_of_notes_stands_within_the_foot() {
    let styles = json!({"note": {"ground": "#eeeeee", "inset": 4, "signApart": true, "indentStart": 12}});
    let (flow, pages) = set(&of(vec![noted(60, 1, &[(10, 6), (40, 30)])]), &small(240.0, 420.0, styles));
    let grounds: Vec<_> = put(&pages[0]).iter().filter(|p| matches!(p.what, Stands::Ground { .. })).collect();
    assert_eq!(grounds.len(), 1);
    let Stands::Ground { height, begins, ends, .. } = grounds[0].what else { panic!() };
    assert!(begins && ends);
    let lines = notes_of(&pages[0]);
    let space = &column(&pages[0]).space;
    assert!(lines[0].1 > grounds[0].y + 4.0 && grounds[0].y + height <= space.height + 0.01);
    let signs = put(&pages[0]).iter().filter(|p| p.what == Stands::Sign && matches!(p.of, Of::Note { .. }));
    assert_eq!(signs.map(|p| flow.sign(p.of).unwrap().set.ready.text.clone()).collect::<Vec<_>>(), ["1", "2"]);
}

/// A book of history with more notes than pages.
pub(crate) fn gibbon() -> Option<(Document, Design)> {
    let doc = book("gibbon.txt", "en")?;
    let mut design = novel();
    say(&mut design, json!({"width": 442, "height": 663, "top": 64, "foot": 62, "inner": 56, "outer": 64}));
    design.notes.again = 1.into();
    Some((doc, design))
}

#[test]
fn a_book_with_many_notes_is_right() {
    let Some((doc, design)) = gibbon() else { return };
    let begun = std::time::Instant::now();
    let (flow, pages) = set(&doc, &design);
    eprintln!("gibbon.txt: {} pages in {:?}", pages.len(), begun.elapsed());
    nothing_alone(&flow, &pages);
    let (going_on, alone, late) = counted(&flow, &pages);
    let (mut open, mut lines) = (0, 0);
    for page in &pages[..pages.len() - 1] {
        let text = lines_of(page);
        lines += text.len();
        let rule = put(page).iter().find(|p| matches!(p.what, Stands::Rule { .. }));
        let (Some(last), Some(rule)) = (text.last(), rule) else { continue };
        let by = (rule.y - last.1) / 14.0;
        if column(page).filled.next.begins == Default::default() && by > 4.0 {
            open += 1;
            eprintln!("page {} is open by {by:.1} lines", page.number);
        }
    }
    let all = flow.read.notes.len();
    let only: Vec<usize> = pages.iter().filter(|p| lines_of(p).is_empty()).map(|p| p.number).collect();
    eprintln!("gibbon.txt: nothing but notes on {only:?}");
    eprintln!(
        "gibbon.txt: {lines} lines; of {all} notes {going_on} go on, {alone} with a line alone; {open} pages are open"
    );
    assert!(late == 0 && going_on * 12 < all && alone * 8 < going_on && open * 30 < pages.len());
    look_at(&flow, &pages, &design, "gibbon");
}
