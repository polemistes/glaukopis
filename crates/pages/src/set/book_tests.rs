use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::time::{Duration, Instant};

use serde_json::json;

use super::book::Book;
use super::feet_tests::{gibbon, note, noted};
use super::figure_tests::{margins_are_clear, nothing_stands_on_a_picture, shot};
use super::fitted_tests::the_map_is_as_it_is_drawn;
use super::flow::{Flow, Of, Put, Stands};
use super::flow_tests::{look_at, prose, say, small, sound, with};
use super::paging::{Page, pages};
use super::running;
use super::source;
use crate::page_tests::{corners, nothing_is_lost};
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::order::Is;
use crate::read::reading::{Read, Step};
use crate::read::reading_tests::{
    call_by_lines, in_parts, number_by, read_in, read_whole, section, shows, tree, with_boxed, with_number,
};
use crate::tell::drawing::svg;
use crate::tell::map;
use crate::tell::map_tests::maps_are_right;
use crate::tell::told::{Trouble, stamp_of, told};
use crate::types_tests::{boxed_image, image_of};
use crate::whole_tests::works;
use glaukopis_base::testing::side_by_side;
use glaukopis_document::fixtures::{captioned, cite, count, field, field_of, kind, loose, mark, para, text};
use glaukopis_document::{Block, BreakKind, Document, Inline, NotePlace, Part, Placed, RefForm, Says, Section};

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
    let what = dice.next(15);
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
        13 => {
            put(content, format!("{} {}{}", &words[..at], LONG[at % LONG.len()], &words[at..]));
            "a long word put in"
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
            blocks[block] = kind(["quote", "text", "caption"][at % 3], content);
            "another kind"
        }
    }
}

/// The numberings that a document is given here, by their ids.
const NUMBERINGS: [&str; 3] = ["a", "b", "c"];

/// Gives a document some numberings by a throw, of anything, in any place, and beginning again anywhere: of the type of
/// document, or of some of its elements. Says whether any stands in the text, where a number that comes to be another
/// may have the lines after it fall otherwise.
fn number(doc: &mut Document, design: &mut Design, dice: &mut Dice) -> bool {
    let mut in_text = false;
    let many = dice.next(4);
    for (nth, id) in NUMBERINGS.into_iter().enumerate().take(many) {
        let before = nth.checked_sub(1).map(|nth| NUMBERINGS[nth]);
        let again = match (dice.next(6), before) {
            (0, _) => json!("page"),
            (1, _) => json!("element"),
            (2, _) => json!("start"),
            (3, Some(before)) => json!({ "at": before }),
            _ => json!("never"),
        };
        let position = ["left", "right", "inner", "outer", "text", "above"][dice.next(6)];
        let kinds = ["quote", "note", "heading", "item", "table"].map(|of| (of.to_owned(), json!(dice.next(2) == 0)));
        let kinds: serde_json::Map<_, _> = kinds.into_iter().collect();
        let mut said = json!({
            "order": nth,
            "numbers": (["passages", "paragraphs", "lines", "page-lines", "page-lines", "places"][dice.next(6)]),
            "every": ([1, 2, 5][dice.next(3)]),
            "position": position,
            "again": again,
            "kinds": kinds,
            "distance": 3 + dice.next(12),
            "fromParagraph": dice.next(2) == 0,
            // One in four is on only from where it is started in the text.
            "chosen": dice.next(4) == 0,
        });
        if let Some(before) = before.filter(|_| dice.next(2) == 0) {
            said["text"] = format!("%{{{before}}}.%n").into();
        }
        if dice.next(3) == 0 {
            said["first"] = ["always", "never"][dice.next(2)].into();
        }
        in_text |= position == "text";
        if dice.next(3) == 0 {
            said["id"] = id.into();
            said["key"] = format!("of-{id}").into();
            doc.numberings.push(serde_json::from_value(said).unwrap());
            doc.sections.iter_mut().filter(|_| dice.next(3) > 0).for_each(|of| of.numbered.push(format!("of-{id}")));
        } else {
            number_by(design, id, said);
        }
        if dice.next(3) == 0 {
            design.notes.called_by = Some(id.into());
        }
    }
    in_text
}

/// Says something of the numbers of a text, as one does who numbers it: at a line, at a place that is put in, of a
/// paragraph, or of an element. Says what was done.
fn change_numbers(doc: &mut Document, dice: &mut Dice) -> &'static str {
    let (section, block) = somewhere(doc, dice);
    let id = NUMBERINGS[dice.next(3)];
    let said = match dice.next(7) {
        0 => json!({"counted": dice.next(2) == 0}),
        1 => json!({"shown": dice.next(2) == 0}),
        2 => json!({"number": (["7", "12b", "iv", "?"][dice.next(4)])}),
        3 => json!({"again": true}),
        4 => json!({"joined": true}),
        5 => json!({"position": (["left", "text", "above", "outer"][dice.next(4)])}),
        _ => json!({}),
    };
    let of = &mut doc.sections[section];
    let turned = |all: &mut Vec<String>, id: String| match all.iter().position(|one| *one == id) {
        Some(at) => drop(all.remove(at)),
        None => all.push(id),
    };
    match dice.next(8) {
        0 if doc.numberings.iter().any(|one| one.of.id == id) => {
            turned(&mut of.numbered, format!("of-{id}"));
            return "a numbering turned on or off in an element";
        }
        1 => {
            turned(&mut of.numbers_off, id.into());
            return "a numbering of the type turned on or off in an element";
        }
        _ => {}
    }
    let Block::Paragraph { content, numberings, .. } = &mut of.blocks[block] else { unreachable!() };
    match dice.next(5) {
        0 => {
            if numberings.remove(id).is_none() {
                // From it on, after it, or both.
                let (where_, [from, after]) = (dice.next(3), [0, 1].map(|_| Some(dice.next(2) == 0)));
                let turned = glaukopis_document::numberings::Turned {
                    from: from.filter(|_| where_ != 1),
                    after: after.filter(|_| where_ != 0),
                };
                numberings.insert(id.into(), turned);
            }
            "a numbering started or stopped at a paragraph"
        }
        1 | 2 => {
            let long = |of: &Inline| matches!(of, Inline::Text { text, .. } if text.len() > 20);
            let n = content.iter().position(long).unwrap();
            let Inline::Text { text: words, .. } = content[n].clone() else { unreachable!() };
            let spaces: Vec<usize> = words.match_indices(' ').map(|of| of.0 + 1).collect();
            let at = spaces[dice.next(spaces.len())];
            let mut place = Inline::place(id);
            if let Inline::Place { said: of, .. } = &mut place {
                *of = serde_json::from_value(said).unwrap();
            }
            content.splice(n..=n, [text(&words[..at]), place, text(&words[at..])]);
            "a number put at a place"
        }
        _ => {
            if matches!(content.first(), Some(Inline::LineMark { .. })) {
                content.remove(0);
            }
            content.insert(0, mark().numbered(id, said).done());
            "something said of the number of a line"
        }
    }
}

/// Words wider than a narrow line: one that its language divides, one that it divides only though that is turned off for
/// words with a capital, and one that is no word of a language and is broken at the side.
pub(super) const LONG: [&str; 3] = [
    "antidisestablishmentarianism",
    "Donaudampfschifffahrtsgesellschaftskapitän",
    "https://example.org/the/owl/of/athena/looked/out/over/a/sleeping/city",
];

/// No letter stands past the room of its line, in a box or in a cell: but for a sign that hangs out of it as its look
/// says, and a letter that is wider than all of its room. What a tab leads to may stand past it, and a formula in a
/// line is no letter.
pub(super) fn letters_are_within(flow: &Flow, pages: &[Page]) {
    for at in source::all_put(pages) {
        let Stands::Line(line) = &at.put.what else { continue };
        let Some(text) = flow.text(at.put.of) else { continue };
        let ready = &text.ready;
        let words = &ready.text[line.start..line.end];
        if words.contains('\t') || ready.things.range(line.start..line.end).next().is_some() {
            continue;
        }
        // A room narrower than half the size of its letters holds none of them, and nothing is broken in it.
        let set = text.set(line);
        if line.room.width < ready.look.size * 0.5 || set.places.iter().any(|letter| letter.width > line.room.width) {
            continue;
        }
        // Nor is a word parted from the sign of its note, nor a citation within itself: where such a thing has no room
        // the line is too full.
        let mut letters = ready.text[line.start..line.end]
            .char_indices()
            .map(|(at, c)| line.start + at..line.start + at + c.len_utf8());
        let one = letters.any(|letter| ready.came(letter).2 == crate::read::ready::Came::Thing);
        if one && line.too_full() {
            continue;
        }
        let look = &ready.look;
        let hangs = look.size * (0.5 * look.hang.max(0.0) + look.tracking.abs()) + 0.05;
        let (from, to) = (set.start, set.start + set.width);
        assert!(
            from > -hangs && to < line.room.width + hangs,
            "{words:?} on {} stands from {from} to {to} in a room of {}: {:?} {line:?}",
            at.page + 1,
            line.room.width,
            at.put.of
        );
    }
}

/// A first number for the dice, another for each of so many turns: `GLAUKOPIS_DICE=20` throws longer.
fn turns(first: u64) -> impl Iterator<Item = Dice> {
    let turns = std::env::var("GLAUKOPIS_DICE").ok().and_then(|n| n.parse().ok()).unwrap_or(1u64);
    (0..turns).map(move |n| Dice(first.wrapping_add(n.wrapping_mul(0x9e37_79b9_7f4a_7c15)) | 1))
}

/// The throws of a test, beside one another: for each turn of the dice every one of so many documents. What does one
/// is given its turn, its dice, which of the documents it is, and whether it is thrown alone:
/// `GLAUKOPIS_THROW=2.3` throws the third turn of the fourth document and no other, and then every change is said.
fn throws<R: Send>(first: u64, documents: usize, done: impl Fn(usize, Dice, usize, bool) -> R + Sync) -> Vec<R> {
    let only = std::env::var("GLAUKOPIS_THROW").ok();
    let name = |&(turn, _, which): &(usize, u64, usize)| format!("{turn}.{which}");
    let all = turns(first).enumerate().flat_map(|(t, dice)| (0..documents).map(move |which| (t, dice.0, which)));
    let all: Vec<_> = all.filter(|one| only.as_ref().is_none_or(|only| *only == name(one))).collect();
    side_by_side(
        &all,
        |one| format!("GLAUKOPIS_THROW={}", name(one)),
        |&(turn, dice, which)| done(turn, Dice(dice), which, only.is_some()),
    )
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
        // Some of those that say the number of another page among them.
        let says = |n: &usize| {
            let page = &book.pages[*n];
            source::all_put(std::slice::from_ref(page)).any(|at| match &at.put.what {
                Stands::Line(line) => {
                    book.running[*n].in_line(&book.flow, at.put.of, line, &at.of.name).next().is_some()
                }
                _ => false,
            })
        };
        let mut saying: Vec<usize> = known.iter().copied().filter(says).collect();
        for (of, most) in [(&mut known, 2), (&mut new, 3), (&mut saying, 2)] {
            while of.len() > most {
                of.swap_remove(dice.next(of.len()));
            }
        }
        self.again += known.len();
        for n in known.into_iter().chain(new).chain(saying) {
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
pub(crate) fn chapters(count: usize) -> Document {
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

/// The same with a contents first and a bibliography last, and one of each in the second chapter.
fn book_of(count: usize) -> Document {
    let mut doc = chapters(count);
    doc.parts = vec![made_part("contents"), made_part("bibliography")];
    doc.order = Some(vec![Placed::Part(0), Placed::Sections(0, usize::MAX), Placed::Part(1)]);
    doc.sections.insert(2, made_in("contents"));
    doc.sections.insert(4, made_in("bibliography"));
    doc.references = works();
    for (n, work) in [(0, "r1"), (3, "r2"), (6, "r1")] {
        let Some(of) = doc.sections.get_mut(n) else { continue };
        of.blocks.insert(1, para(vec![text("It was said of old that the owl sees in the dark "), cite(work, None)]));
    }
    with_number(&doc)
}

/// A part of the document that the program makes.
fn made_part(kind: &str) -> Part {
    Part { as_: kind.into(), element: Some(kind.into()), title: vec![text(kind)], ..Default::default() }
}

/// The same under an element.
fn made_in(kind: &str) -> Section {
    let of = section(&format!("{kind}-in"), 2, "Of this alone", vec![]);
    Section { as_: Some(kind.into()), made: Some(Default::default()), ..of }
}

/// Says of some designs, by turns, that text begins on the line where what is
/// before it ends: after the names of elements and after some paragraphs, and the notes one after another.
fn on_one_line(design: &mut Design, nth: usize) {
    let mut say = |style: &str, said: serde_json::Value| {
        design.styles.entry(style.into()).or_default().extend(said.as_object().cloned().unwrap());
    };
    if nth.is_multiple_of(2) {
        say("heading-1", json!({"runIn": true, "size": 12, "lineSpacing": 15, "before": 12}));
        say("heading-2", json!({"runIn": true, "italic": true, "size": 9, "lineSpacing": 12}));
    }
    if nth % 4 > 1 {
        say("quote", json!({"runIn": true, "runRoom": 5}));
        say("item", json!({"runIn": true}));
    }
    design.notes.together = nth % 3 == 1;
    // A quotation is parted only where a sentence ends, with words under it before a page break within it, and the
    // name of the chapter over what goes on; an item of a list stands with what is before it.
    if nth % 3 == 2 {
        let words = json!({"partedAt": "sentence", "breakUnder": "(more)", "breakOver": "{heading-1} (on)"});
        say("quote", words);
        say("item", json!({"withBefore": true, "breakStyle": "note"}));
    }
}

/// Has the notes of some designs counted from 1 on every page, by turns.
fn noted_by_page(design: &mut Design, nth: usize) {
    if nth % 2 == 1 {
        design.notes.again = serde_json::from_value(json!("page")).unwrap();
    }
}

/// How many texts begin on the line where another ends, and how many of them are notes.
fn begun_on_lines(book: &Book) -> (usize, usize) {
    let pieces = book.pages.iter().flat_map(|page| &page.boxes).flat_map(|of| of.holds.pieces());
    let (mut all, mut notes) = (0, 0);
    for piece in pieces {
        let is_line =
            |put: &&Put| matches!(put.what, Stands::Line(_)) && book.flow.read.items[put.of.item()].pair.is_none();
        let lines: Vec<&Put> = piece.filled.things.iter().filter(is_line).collect();
        for two in lines.windows(2).filter(|two| two[0].of != two[1].of && (two[0].y - two[1].y).abs() < 0.001) {
            let is_note = matches!(two[1].of, Of::Note { .. });
            if !matches!(two[1].of, Of::Cell { .. } | Of::Caption { .. }) {
                (all, notes) = (all + 1, notes + usize::from(is_note));
            }
        }
    }
    (all, notes)
}

const STYLE: &str = "chicago-author-date";

fn made(doc: &Document, design: &Design) -> Book {
    Book::new(read_in(doc, design, STYLE), design.clone())
}

/// A book with chapters, by how they begin, whether pages end alike, and whether notes are counted by chapter.
fn by_chapters(nth: usize) -> (Document, Design) {
    let (begins, even, by_chapter) =
        [("page", true, 1), ("text", true, 0), ("right", false, 1), ("page", false, 0)][nth];
    // How many lines may stand alone on the last page before a chapter that begins a page, by turns.
    let end_lines = [5, 3, 1, 4][nth];
    let styles = json!({
        "heading-1": {"begins": begins},
        "text": {"grid": true, "endLines": end_lines},
        "quote": {"ground": "#eeeeee", "inset": 4},
        "text-after-heading-1": {"dropLines": 2},
    });
    let mut design = small(220.0, 300.0, styles);
    say(&mut design, json!({"grid": 14, "even": even}));
    design.notes.again = by_chapter.into();
    if nth == 2 {
        // Every chapter has its notes at its end.
        (design.notes.at, design.notes.ends) = (NotePlace::End, 1.into());
    }
    on_one_line(&mut design, nth + 1);
    (book_of(6), design)
}

/// The documents that are changed here, as they are before anything is, each with a name.
pub(crate) fn before_the_changes() -> Vec<(String, Document, Design, Read)> {
    let mut out = Vec::new();
    for nth in 0..4 {
        let (doc, design) = by_chapters(nth);
        let read = read_in(&doc, &design, STYLE);
        out.push((format!("chapters-{nth}"), doc, design, read));
    }
    for which in 0..DESIGNS {
        let (doc, mut design) = (book_for(which, 6), with_boxes(which));
        on_one_line(&mut design, which);
        let read = read_held(&doc, &design);
        out.push((format!("boxes-{which}"), doc, design, read));
    }
    for which in 0..DIVIDED {
        let (doc, mut design) = divided(which);
        on_one_line(&mut design, which);
        let read = read_in(&doc, &design, STYLE);
        out.push((format!("divided-{which}"), doc, design, read));
    }
    out
}

#[test]
fn pages_after_a_change_are_as_if_all_were_made_from_the_start() {
    // The first number of the dice of each.
    let dice =
        [88_172_645_463_325_252, 15_445_508_112_149_446_707, 16_175_044_296_150_634_366, 7_295_658_303_493_714_968];
    let all: Vec<_> = dice.into_iter().enumerate().collect();
    let made = side_by_side(
        &all,
        |of| format!("design {}", of.0),
        |&(nth, dice)| {
            let mut dice = Dice(dice);
            let (mut changes, mut again, mut all, mut together) = (0, 0, 0, 0);
            let (mut doc, mut design) = by_chapters(nth);
            noted_by_page(&mut design, nth);
            let mut book = made(&doc, &design);
            for n in 0..110 {
                let what = match n % 8 {
                    3 | 7 => change_leads(&mut doc, &mut dice),
                    5 => change_fields(&mut doc, &mut dice),
                    _ => change(&mut doc, &mut dice),
                };
                let read = read_in(&doc, &design, STYLE);
                // Now and then nothing is remembered.
                let start = if n % 10 == 0 { Some(Flow::new(read.clone())) } else { None };
                let made = book.follow(read);
                let from_start = pages(start.as_ref().unwrap_or(&book.flow), &design);
                for (a, b) in book.pages.iter().zip(&from_start) {
                    let here = format!("{n}: {what}: page {} of {made:?}", a.number);
                    let of =
                        |p: &Page| format!("{:?}\n{:?}\n{:?} {:?} {:?}", p.from, p.next, p.looked, p.given, p.ending);
                    assert!(a == b, "{here}\n{}\n{}", of(a), of(b));
                }
                assert_eq!(book.pages.len(), from_start.len(), "{n}: {what}");
                changes += 1;
                again += made.len();
                all += book.pages.len();
                together += book.pages.iter().filter(|p| p.ending.before == 0 && p.ending.after > 0).count();
            }
            sound(&book.flow, &book.pages);
            letters_are_within(&book.flow, &book.pages);
            [changes, again, all, together]
        },
    );
    let [changes, again, all, together] = [0, 1, 2, 3].map(|n| made.iter().map(|of| of[n]).sum::<usize>());
    eprintln!("after {changes} changes {again} of {all} pages were made; {together} ends mended by pages further back");
    assert!(together > 0);
    assert!(again * 2 < all);
}

/// So many designs there are.
const DESIGNS: usize = 25;

/// The images that the boxes of a design may have, and the folder they are in.
fn own_pictures() -> &'static (tempfile::TempDir, [(String, &'static str); 4]) {
    static THERE: std::sync::OnceLock<(tempfile::TempDir, [(String, &'static str); 4])> = std::sync::OnceLock::new();
    THERE.get_or_init(crate::page_tests::gallery)
}

/// A document with each of them in an element that only boxes show, and one whose file is not there.
fn with_own_pictures(mut doc: Document) -> Document {
    let gone = ("0".repeat(64), "png");
    doc.boxed.extend(own_pictures().1.iter().chain([&gone]).map(boxed_image));
    doc
}

/// The document that is tried with one of the designs with boxes.
fn book_for(which: usize, chapters: usize) -> Document {
    let doc = book_of(chapters);
    if which == 16 { with_own_pictures(doc) } else { doc }
}

/// A document read with those files there.
fn read_held(doc: &Document, design: &Design) -> Read {
    read_whole(doc, design, &Nearer::default(), STYLE, Some(own_pictures().0.path().into()))
}

/// A box that carries something, with small letters.
fn boxed(carries: serde_json::Value, mut more: serde_json::Value) -> serde_json::Value {
    let said = more.as_object_mut().unwrap();
    said.insert("carries".into(), carries);
    said.insert("style".into(), json!({"size": 8, "lineSpacing": 10}));
    more
}

/// What boxes name is put in, moved, taken out and put back, and written in: elements that were chapters of the
/// text, one that is there for its box alone, and a picture in any text.
fn change_named(doc: &mut Document, dice: &mut Dice, gone: &mut Vec<Section>) -> &'static str {
    let is = |of: &Section, id: &str| of.element.as_deref() == Some(id);
    let picture =
        |of: &Section| of.blocks.iter().position(|block| matches!(block, Block::Figure { id, .. } if id == "g2"));
    let n = dice.next(doc.sections.len());
    match dice.next(7) {
        0 | 1 => match doc.sections.iter().position(|of| is(of, "g1")) {
            Some(at) if dice.next(2) == 0 => {
                let of = doc.sections.remove(at);
                if dice.next(2) == 0 {
                    // It is not printed any more, and is there for its box alone, with something under it.
                    let under = section("g3", 1, "Under it", vec![prose(4 + dice.next(30), n)]);
                    let under = Section { depth: 2, ..under };
                    doc.boxed.extend([Section { level: 0, depth: 1, ..of }, under]);
                    return "what stands in a box set not to be printed";
                }
                "what stands in a box alone taken out"
            }
            Some(at) => {
                let blocks = (0..1 + dice.next(3)).map(|k| noted(4 + dice.next(60), k, &[(3, 6)])).collect();
                doc.sections[at].blocks = blocks;
                "other words in a box"
            }
            None if doc.boxed.len() > 1 => {
                if dice.next(2) == 0 {
                    doc.boxed[1].blocks = vec![noted(4 + dice.next(60), n, &[(3, 6)])];
                    return "other words in a box, of what is not printed";
                }
                // All but the number of the page, which every document has.
                doc.boxed.truncate(1);
                "what is not printed taken out"
            }
            None => {
                let name = ["", "A name there"][dice.next(2)];
                let of = section("g1", 1 + dice.next(2) as u8, name, vec![prose(4 + dice.next(90), n)]);
                doc.sections.insert(n, of);
                "something put in that stands in a box"
            }
        },
        2 | 3 => {
            let there = doc.sections.iter_mut().find_map(|of| Some((picture(of)?, of)));
            if let Some((at, of)) = there {
                of.blocks.remove(at);
                return "the picture of a box taken out";
            }
            let caption = ["", "It is said."][dice.next(2)];
            let mut of = shot([100, 40][dice.next(2)], None, None, "");
            if let Block::Figure { id, .. } = &mut of {
                *id = "g2".into();
            }
            let of = captioned(of, if caption.is_empty() { vec![] } else { vec![text(caption)] });
            let blocks = &mut doc.sections[n].blocks;
            let at = dice.next(blocks.len() + 1);
            blocks.splice(at..at, loose(vec![of]));
            "a picture put in that stands in a box"
        }
        4 => match gone.pop() {
            Some(of) => {
                doc.sections.insert(n, of);
                "an element put back elsewhere"
            }
            None => {
                let id = format!("e{}", dice.next(5));
                let Some(at) = doc.sections.iter().position(|of| is(of, &id)) else { return "nothing" };
                gone.push(doc.sections.remove(at));
                "an element taken out that a box may have"
            }
        },
        5 => {
            let id = format!("e{}", dice.next(5));
            let Some(of) = doc.sections.iter_mut().find(|of| is(of, &id)) else { return "nothing" };
            if of.blocks.len() > 4 {
                of.blocks.truncate(4);
            } else {
                of.blocks.extend((0..9).map(|k| prose(30 + dice.next(60), k)));
            }
            "much more or less in an element"
        }
        _ => {
            if n > 0 {
                let of = doc.sections.remove(n);
                doc.sections.insert(n - 1, of);
            }
            "an element moved"
        }
    }
}

/// Pages with boxes of every kind, by how the elements are used.
fn with_boxes(which: usize) -> Design {
    let aside = json!({"carries": {"element": "Aside"}, "foot": 0, "order": 1, "away": 8, "style": {"size": 8, "lineSpacing": 10}});
    let terms = json!({"carries": {"element": "Terms"}, "outer": -88, "width": 80, "top": 0, "style": {"size": 8, "lineSpacing": 10}});
    let other = json!({"carries": {"element": "Other"}, "style": {"size": 8, "lineSpacing": 10}});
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
            call_by_lines(&mut design, 5);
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
                "other": {"carries": {"element": "Other"}, "outer": -88, "width": 80, "height": 90},
                "text": {"outer": 115}, "text-2": {"carries": "text", "inner": 115, "foot": 60}, "aside": aside
            }});
            design.pages.insert("opening".into(), page(first));
            design.pages.insert("second".into(), page(second));
            design.pages.insert("third".into(), page(json!({"boxes": {"terms": terms}})));
            // The notes stand at the end of all, each chapter's under its name, on pages of the document's own.
            (design.notes.at, design.notes.again) = (NotePlace::End, 1.into());
        }
        4 => {
            // Both texts on every page, the one that follows at the left of it.
            say(
                &mut design,
                json!({"even": false, "boxes": {
                    "text": {"width": 105, "inner": 0}, "terms": terms, "aside": aside,
                    "other": {"carries": {"element": "Other"}, "width": 105, "outer": 0, "style": {"size": 8, "lineSpacing": 10}}
                }}),
            );
            design.pages.insert("opening".into(), page(json!({"top": 60})));
        }
        6 => {
            // All that may stand beside its line does, in one margin, round what is there on every page.
            let by_line = |carries: serde_json::Value| json!({"carries": carries, "by": "line", "outer": -88, "width": 80, "style": {"size": 8, "lineSpacing": 10}});
            let there = shows("page-number", json!({"outer": -88, "width": 80, "top": 140}));
            let boxes = json!({
                "notes": by_line(json!("notes")), "pictures": by_line(json!("picture")),
                "asides": by_line(json!({"element": "Aside"})), "there": there
            });
            say(&mut design, json!({"boxes": boxes}));
            let terms = by_line(json!({"element": "Terms"}));
            design.pages.insert("opening".into(), page(json!({"top": 80, "boxes": {"terms": terms}})));
        }
        7 => {
            // Text in two columns goes round something in the middle and something at the foot, and has a grid.
            let round = json!({
                "carries": "nothing", "shape": "round", "away": 6, "inner": 120, "width": 110, "top": 90, "height": 110, "order": 1
            });
            let low = json!({"carries": {"element": "Terms"}, "foot": 0, "inner": 0, "width": 80, "order": 1, "away": 6, "turn": 10,
                "style": {"size": 8, "lineSpacing": 10}});
            let boxes = json!({"text": {"columns": 2}, "round": round, "low": low, "aside": aside});
            say(&mut design, json!({"width": 560, "outer": 20, "height": 380, "grid": 14, "boxes": boxes}));
            design.styles.get_mut("text").unwrap().insert("grid".into(), true.into());
            design.pages.insert("opening".into(), page(json!({"boxes": {"round": {"around": "none"}}})));
            (design.notes.at, design.notes.ends) = (NotePlace::End, 1.into());
        }
        8 => {
            // Pictures over both columns, with the text beside those that are let be small.
            let figure = json!({"across": true, "captionAt": "beside", "ground": "#eeeeee", "inset": 3});
            design.styles.get_mut("figure").unwrap().extend(page(figure));
            say(&mut design, json!({"width": 560, "boxes": {"text": {"columns": 2}, "aside": aside, "terms": terms}}));
            design.pages.insert("opening".into(), page(json!({"top": 60})));
        }
        9 => {
            // Columns that are not alike, and boxes that are there though they are empty, with room at their sides.
            let small = json!({"size": 8, "lineSpacing": 10});
            let aside = json!({"carries": {"element": "Aside"}, "foot": 0, "height": 60, "order": 1, "away": 8, "style": small,
                "insetTop": 6, "insetStart": 30, "ground": "round(#ffffff80, @soft)", "empty": true});
            let terms = json!({"carries": {"element": "Terms"}, "outer": -88, "width": 80, "top": 0, "style": small,
                "inset": 3, "insetEnd": 9, "border": "#000000", "borderSides": "top end", "empty": true});
            let text = json!({"columns": 3, "widths": [3, 2, 4], "gapLine": 0.5, "insetBottom": 5});
            let boxes = json!({"text": text, "aside": aside, "terms": terms});
            say(&mut design, json!({"width": 640, "ground": "linear(90, #ffffff, @soft)", "boxes": boxes}));
            design.colours.insert("soft".into(), "#ddeeff".into());
            let quote = json!({"ground": "linear(0, @soft 20%, #ffffff)", "insetTop": 4, "insetBottom": 2});
            design.styles.get_mut("quote").unwrap().extend(page(quote));
            design.pages.insert(
                "opening".into(),
                page(
                    json!({"top": 60, "boxes": {"text": {"columns": 2, "widths": [1, 3]}, "terms": {"empty": false}}}),
                ),
            );
        }
        10 => {
            // Tables stand sideways over both columns, with something said of their parts, and pictures are cut.
            let table = json!({
                "sideways": true, "column-2:columnWidth": 50, "row-2:ground": "#eeeeee", "column-3:point": ".",
                "row-3:height": {"by": 6}
            });
            design.styles.entry("table".into()).or_default().extend(page(table));
            design.styles.get_mut("figure").unwrap().extend(page(json!({"height": 60, "showY": 0, "enlarged": 1.3})));
            say(&mut design, json!({"width": 560, "boxes": {"text": {"columns": 2}, "aside": aside, "terms": terms}}));
            design.pages.insert("opening".into(), page(json!({"top": 60})));
            call_by_lines(&mut design, 5);
        }
        11 => {
            // Pictures stand sideways round what is on every page, and tables are kept together, of which the pages
            // that an element begins on have room for few.
            let there =
                json!({"carries": "nothing", "order": 1, "away": 6, "outer": 0, "width": 60, "top": 0, "height": 40});
            let figure = json!({"sideways": true, "withNext": true, "indentStart": 10});
            design.styles.get_mut("figure").unwrap().extend(page(figure));
            let table = json!({"together": true, "putOff": false, "cell-2-2:border": "#333333", "row-2:insetTop": 8});
            design.styles.entry("table".into()).or_default().extend(page(table));
            say(&mut design, json!({"boxes": {"there": there, "aside": aside}}));
            design.pages.insert("opening".into(), page(json!({"top": 160, "boxes": {"there": null}})));
        }
        12 => {
            // Where an element ends in its box, some make it smaller until it has room.
            // The first pages are laid: each box has an element, which goes on in the next for it, in an order that is
            // said, round a picture that stands over the edges of two of them, and one is as high as what is in it.
            let given = |id: &str, more: serde_json::Value| boxed(json!({"element": id}), more);
            let laid = json!({"boxes": {
                "text": null,
                "a": given("e1", json!({"inner": 0, "width": 100, "top": 0, "foot": 0, "textOrder": 2})),
                "b": given("e1", json!({"inner": 110, "width": 110, "top": 0, "height": 150, "textOrder": 1})),
                "c": given("e3", json!({"inner": 110, "width": 110, "top": 160, "foot": 0})),
                "low": given("g1", json!({"inner": 110, "width": 110, "foot": 0, "order": 1, "away": 8, "most": 0.3})),
                "over": boxed(json!({"figure": "g2"}), json!({"inner": 60, "width": 90, "top": 60, "height": 70, "away": 6, "order": 1})),
            }});
            let further = json!({"boxes": {
                "text": {"height": 120},
                "e3": given("e3", json!({"foot": 0, "height": 160, "columns": 2, "shrink": 0.5})),
                "g1": given("g1", json!({"outer": -88, "width": 80, "top": 0, "order": 1, "away": 5, "most": 0.2, "shrink": 0.4})),
                "e1": given("e1", json!({"outer": -88, "width": 80, "top": 100, "foot": 0})),
            }, "left": {"boxes": {"e1": null}}});
            design.pages.insert("laid".into(), page(laid));
            design.pages.insert("further".into(), page(further));
            let used = json!({"page": "laid", "then": ["further", "laid", "further", "text"]});
            design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
            design.pages.insert("opening".into(), page(json!({"top": 60})));
        }
        13 => {
            // Elements stand on the pages of others, over each other, and one goes on through all that come after.
            let given = |id: &str, more: serde_json::Value| boxed(json!({"element": id}), more);
            say(&mut design, json!({"boxes": {"aside": aside, "terms": terms}}));
            let opening = json!({"top": 70, "boxes": {
                "name": {"carries": "name", "top": -50},
                "g1": given("g1", json!({"inner": 0, "width": 120, "foot": 0, "height": 100, "order": 1, "away": 6, "shrink": 0.3})),
                "e4": given("e4", json!({"inner": 60, "width": 130, "foot": 40, "height": 120, "order": 1, "away": 6, "stands": "middle"})),
                "g2": boxed(json!({"figure": "g2"}), json!({"outer": -88, "width": 80, "foot": 0})),
            }});
            let second = json!({"boxes": {
                "e4": given("e4", json!({"top": 0, "height": 110, "order": 1, "away": 7, "columns": 2})),
                "e0": given("e0", json!({"foot": 0, "height": 80, "order": 1, "away": 7, "shrink": 0.2, "stands": "end"})),
            }});
            design.pages.insert("opening".into(), page(opening));
            design.pages.insert("second".into(), page(second));
        }
        14 => {
            // All that has a box has it on every page, on one side or on both, and the notes have one under them.
            let given = |id: &str, more: serde_json::Value| boxed(json!({"element": id}), more);
            let notes = json!({"carries": "notes", "foot": 0, "order": 1, "away": 8});
            let boxes = json!({
                "notes": notes, "aside": aside,
                "e2": given("e2", json!({"outer": -88, "width": 80, "top": 0, "height": 120})),
                "g1": given("g1", json!({"top": 0, "order": 1, "away": 5, "most": 0.25})),
                "g2": boxed(json!({"figure": "g2"}), json!({"outer": 0, "width": 70, "top": 120, "order": 1, "away": 5})),
            });
            let left = json!({"boxes": {
                "e2": null, "e3": given("e3", json!({"outer": -88, "width": 80, "top": 0, "height": 160}))
            }});
            say(&mut design, json!({"boxes": boxes, "left": left}));
            design.pages.insert("opening".into(), page(json!({"top": 60, "boxes": {"g1": null}})));
        }
        15 => {
            // Two texts keep pace, round what another element stands in; and nothing but boxes is on the document's own.
            let given = |id: &str, more: serde_json::Value| boxed(json!({"element": id}), more);
            let between = given("g1", json!({"inner": 60, "width": 90, "top": 80, "order": 1, "away": 6, "most": 0.4}));
            say(
                &mut design,
                json!({"even": false, "boxes": {
                    "text": {"width": 105, "inner": 0}, "between": between,
                    "other": {"carries": {"element": "Other"}, "width": 105, "outer": 0, "style": {"size": 8, "lineSpacing": 10}}
                }}),
            );
            let laid = json!({"boxes": {
                "other": null, "text": null, "between": null, "e2": given("e2", json!({"top": 0, "foot": 0, "stands": "end"})),
            }});
            design.pages.insert("laid".into(), page(laid));
            design.pages.insert("opening".into(), page(json!({"top": 60})));
            let used = json!({"page": "laid", "then": ["text"]});
            design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
        }
        17 => {
            // The first pages are laid by hand, each with a design of its own, one of them empty, and the text goes on after them.
            let given = |id: &str, more: serde_json::Value| boxed(json!({"element": id}), more);
            let own = |boxes: serde_json::Value| page(json!({"own": true, "based": "text", "boxes": boxes}));
            design
                .pages
                .insert("page-a".into(), own(json!({"text": null, "e2": given("e2", json!({"top": 0, "foot": 0}))})));
            design.pages.insert("page-b".into(), own(json!({"text": null})));
            let c = json!({"text": null, "g1": given("g1", json!({"top": 0, "height": 120, "order": 1, "away": 6})),
                "e4": given("e4", json!({"top": 130, "foot": 0, "columns": 2}))});
            design.pages.insert("page-c".into(), own(c));
            let used = json!({"page": "page-a", "then": ["page-b", "page-c", "text"]});
            design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
        }
        16 => {
            // Images are the same on every page: one that the text goes round, one in the margin, where what stands by
            // its line is clear of it, one behind every page, and one that is on no page but those that elements begin on.
            let shown = |of: &(String, &str), more: serde_json::Value| {
                let mut all = page(json!({"carries": image_of(of), "same": true}));
                all.extend(page(more));
                all
            };
            let image = |n: usize, more: serde_json::Value| shown(&own_pictures().1[n], more);
            let sides = json!({"carries": "notes", "by": "line", "outer": -88, "width": 80, "style": {"size": 8, "lineSpacing": 10}});
            let boxes = json!({
                "round": image(3, json!({"inner": 0, "width": 90, "top": 70, "away": 6, "order": -1})),
                "mark": image(2, json!({"outer": -88, "width": 40, "top": 0, "order": 1, "away": 0, "turn": 20})),
                "behind": image(1, json!({
                    "from": "page", "inner": 0, "outer": 0, "top": 0, "foot": 0, "order": -2,
                    "style": {"tone": "ink", "ink": "#33445533"}
                })),
                "notes": sides, "aside": aside,
                "gone": shown(&("0".repeat(64), "png"), json!({"foot": 0, "outer": 0, "width": 30, "order": 1, "away": 4}))
            });
            say(&mut design, json!({"boxes": boxes}));
            let name = image(0, json!({"top": -70, "height": 50, "shape": "round"}));
            let opening = json!({"top": 90, "boxes": {"round": {"outer": 0, "inner": null}, "name": name}});
            design.pages.insert("opening".into(), page(opening));
        }
        18 => {
            // The pages are folded, and the text goes through a box in each panel, round an element in the second; an
            // element opens on a cover, with another turned along its spine, which is as wide as the leaves of the book.
            let mut aside = aside.clone();
            aside["panel"] = json!(2);
            let boxes = json!({"text": {"panel": 1}, "text-2": {"carries": "text", "panel": 2}, "aside": aside});
            say(&mut design, json!({"panels": [280, 280], "fold": 14, "outer": 20, "boxes": boxes}));
            design.spine = serde_json::from_value(json!({"pages": 120, "paper": 100})).unwrap();
            let spine = json!({"carries": {"element": "Terms"}, "panel": 2, "from": "page", "top": 20, "foot": 20, "turn": 90,
                "style": {"size": 8, "lineSpacing": 10}});
            let cover = json!({"panels": [270, "spine", 270],
                "boxes": {"text": {"panel": 3}, "terms": spine, "aside": null, "text-2": null}});
            design.pages.insert("opening".into(), page(cover));
        }
        22 => {
            // The row of the document has a title page, pages for its chapters, one after all of them, and then those of an
            // element, which come again; and each chapter ends with a page of its own.
            let own = |boxes: serde_json::Value| page(json!({"own": true, "based": "text", "boxes": boxes}));
            let given =
                |id: &str| boxed(json!({"element": id}), page(json!({"top": 0, "foot": 0, "heading": true})).into());
            design.pages.insert("title".into(), own(json!({"text": null, "g1": given("g1")})));
            design.pages.insert("between".into(), own(json!({"text": null})));
            design.pages.insert("cast".into(), page(json!({"boxes": {"text": null, "e2": given("e2")}})));
            design.pages.insert("closing".into(), own(json!({"text": null})));
            // It is bound at the right, and its first page faces none.
            (design.first_left, design.bound_right) = (true, true);
            let again = |name: &str| json!({"design": name, "repeats": "one"});
            let used = json!({"page": "title", "then": [again("text"), "between", again("cast")]});
            design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
        }
        23 => {
            // Two pages that face each other come again together, the text on the one and an element on the other, with one
            // laid by hand among them, and one after them all.
            let own = |boxes: serde_json::Value| page(json!({"own": true, "based": "text", "boxes": boxes}));
            let e3 = boxed(json!({"element": "e3"}), json!({"top": 0, "height": 200}));
            design.pages.insert("facing".into(), page(json!({"boxes": {"text": null, "e3": e3, "aside": aside}})));
            design.pages.insert("among".into(), own(json!({"text": null})));
            design.pages.insert("after".into(), own(json!({"text": null})));
            design.first_left = true;
            let two = json!({"design": "text", "repeats": "two"});
            let used = json!({"page": "text", "then": ["facing", "text", "among", two, "facing", "after"]});
            design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
        }
        21 => {
            // A text of its own goes on under the running text, which is as high as what is in it, and has an element with
            // pages of its own; the notes of both have a box; and both say where they go on.
            let e4 = |more: serde_json::Value| boxed(json!({"element": "e4"}), more);
            let boxes = json!({
                "text": {"top": 0, "height": 150, "textStyle": "quote", "continuedOn": true, "continuedFrom": true},
                "e4": e4(json!({"top": 160, "height": 80, "heading": true, "continuedOn": true, "continuedOnSays": [
                    {"kind": "text", "text": "Of "}, {"kind": "field", "says": "title"},
                    {"kind": "text", "text": " there is more on "}, {"kind": "field", "says": "next"}
                ]})),
                "notes": {"carries": "notes", "foot": 0, "order": 1, "away": 6},
            });
            say(&mut design, json!({"boxes": boxes}));
            let alone = json!({"boxes": {"text": null, "e4": {"top": 0, "height": 220, "columns": 2}}});
            design.pages.insert("alone".into(), page(alone));
            let low =
                json!({"top": 60, "boxes": {"text": {"asContent": true, "order": 1, "away": 7, "ground": "#eeeeee"}}});
            design.pages.insert("opening".into(), page(low));
            let used = json!({"page": "alone", "then": ["alone", "text"]});
            design.uses.insert("#e5".into(), serde_json::from_value(used).unwrap());
        }
        20 => {
            // Two elements are the same on every page, from their beginning: one over the text, whose height nothing asks
            // for, and one in the margin, which the text gives room for as it reaches into it.
            let same = |id: &str, more: serde_json::Value| {
                let mut all = page(more);
                all.insert("same".into(), true.into());
                boxed(json!({"element": id}), all.into())
            };
            let boxes = json!({
                "head": same("g1", json!({"top": -20, "shrink": 0.5})),
                "e3": same("e3", json!({"outer": -60, "width": 90, "top": 20, "order": 1, "away": 6, "most": 0.3})),
                "aside": aside,
            });
            say(&mut design, json!({"boxes": boxes}));
            design.pages.insert("opening".into(), page(json!({"top": 60, "boxes": {"head": null}})));
        }
        19 => {
            // Each element is a page, as a slide, its text made smaller there until it has room, and none goes on.
            let slide = json!({"top": 40, "boxes": {"text": {"top": 0, "foot": 0, "shrink": 0.3}, "name": {"carries": "name", "top": -30}}});
            design.pages.insert("opening".into(), page(slide));
            design.pages.insert("more".into(), page(json!({"boxes": {"text": null}})));
        }
        24 => {
            // The texts stand in shapes: the running text in a round one, and in one with two legs that is as high as
            // it, which others give room for; one goes on from page to page in the middle of its own, and one is as
            // high as it must be, as the notes are where they have a box.
            let small = json!({"size": 8, "lineSpacing": 10});
            let aside = json!({"carries": {"element": "Aside"}, "foot": 0, "height": 110, "inner": 40, "width": 140,
                "shape": corners(&json!([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]])), "stands": "middle", "inset": 4,
                "order": 1, "away": 8, "style": small});
            let terms = json!({"carries": {"element": "Terms"}, "outer": -88, "width": 86, "top": 0, "shape": "round",
                "inset": 5, "border": "#000000", "style": small});
            let other = json!({"carries": {"element": "Other"}, "outer": -88, "width": 86, "foot": 0, "height": 130,
                "shape": "round", "stands": "end", "style": small, "continuedOn": true, "continuedFrom": true});
            let boxes = json!({
                "text": {"shape": "round", "inset": 6, "ground": "#eeeeee"}, "aside": aside, "terms": terms, "other": other
            });
            say(&mut design, json!({"boxes": boxes}));
            let legs = json!([[0, 0], [1, 0], [1, 1], [0.6, 1], [0.6, 0.5], [0.4, 0.5], [0.4, 1], [0, 1]]);
            let notes = json!({"carries": "notes", "foot": 0, "shape": "round", "inset": 6, "away": 4, "order": 1});
            let text = json!({"shape": corners(&legs), "asContent": true, "away": 6});
            let opening = json!({"top": 40, "boxes": {"text": text, "notes": notes, "aside": null}});
            design.pages.insert("opening".into(), page(opening));
        }
        _ => {
            // An element has a box beside the columns, and so have the notes, under both.
            let notes = json!({"carries": "notes", "foot": 0, "order": 1, "away": 10});
            let beside = json!({"carries": {"element": "Other"}, "outer": -88, "width": 80, "style": {"size": 8, "lineSpacing": 10}});
            let boxes = json!({"text": {"columns": 2}, "notes": notes, "beside": beside, "aside": aside});
            say(&mut design, json!({"width": 560, "boxes": boxes}));
            design.pages.insert("opening".into(), page(json!({"boxes": {"notes": null}})));
            call_by_lines(&mut design, 5);
        }
    }
    let then = match which {
        2 => json!(["opening"]),
        3 => json!(["second", "third", "text"]),
        13 => json!(["second", "second", "text"]),
        // After the first of the document's own come those that go on.
        12 | 15 => json!(["text"]),
        19 => json!(["more"]),
        22 => json!([{"design": "text", "repeats": "one"}, "closing"]),
        _ => json!([]),
    };
    let begins = [
        "page", "right", "left", "left", "page", "page", "page", "right", "page", "page", "right", "page", "right",
        "page", "page", "left", "right", "page", "right", "page", "page", "page", "page", "page", "page",
    ][which];
    let used = serde_json::from_value(json!({"page": "opening", "then": then, "begins": begins})).unwrap();
    // Of the pages laid by hand all are the document's own, and the text goes through them.
    if ![17, 23].contains(&which) {
        design.uses.insert("level-1".into(), used);
    }
    design
}

/// The elements that boxes have by these ids come and go, and are others.
const IN_BOXES: [&str; 3] = ["Aside", "Terms", "Other"];

/// Some of the elements are in boxes, and some are so no longer.
fn change_parts(doc: &mut Document, dice: &mut Dice) -> &'static str {
    let n = dice.next(doc.sections.len());
    match dice.next(6) {
        0 | 1 => {
            let id = IN_BOXES[dice.next(3)];
            let mut blocks: Vec<Block> = (0..1 + dice.next(4)).map(|k| prose(4 + dice.next(60), k)).collect();
            if dice.next(3) == 0 {
                let long = LONG[dice.next(LONG.len())];
                blocks.push(para(vec![text(&format!("It was called {long} by some."))]));
            }
            let at = doc.sections.iter().take(n + 1).filter(|of| of.element.as_deref() != Some(id)).count();
            doc.sections.retain(|of| of.element.as_deref() != Some(id));
            doc.sections.insert(at, section(id, 2, id, blocks));
            "an element put in that a box has"
        }
        2 => {
            let id = IN_BOXES[dice.next(3)];
            doc.sections.retain(|of| of.element.as_deref() != Some(id));
            "an element taken out that a box has"
        }
        3 => {
            // One that was in the text is in a box, or the other way.
            let id = IN_BOXES[dice.next(3)];
            let out = format!("out of {id}");
            for of in &mut doc.sections {
                match of.element.as_deref() {
                    Some(there) if there == id => of.element = Some(out.clone()),
                    Some(there) if there == out => of.element = Some(id.into()),
                    _ => {}
                }
            }
            "an element in a box or out of it"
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
    use glaukopis_document::Stand;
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
        let mut of = shot(width, align, [None, Some(true), Some(false)][if wrap { dice.next(3) } else { 0 }], "");
        if let Block::Figure { id, .. } = &mut of {
            *id = format!("f{}", dice.next(1000));
        }
        let mut said = if caption.is_empty() { vec![] } else { vec![text(caption)] };
        if !caption.is_empty() && dice.next(3) == 0 {
            said.push(note(3 + dice.next(30), width.into()));
        }
        loose(vec![captioned(of, said)])
    };
    let picture = one(true);
    let row = Block::Row { items: [one(false), one(false)].concat() };
    let blocks = &mut doc.sections[section].blocks;
    match dice.next(6) {
        0 => {
            blocks.insert(block, row);
            "pictures beside each other put in"
        }
        1 => {
            blocks.splice(block..block, [picture.clone(), picture].concat());
            "two pictures put in"
        }
        2 | 3 => {
            // More paragraphs keep with it, one or two of them after it, and one before it.
            let mut with = picture;
            with.push(kind("caption", vec![text("So it was.")]));
            if dice.next(2) == 0 {
                with.push(kind("caption", vec![text("Figure "), count("", "1"), text(", by one who saw it.")]));
            }
            if dice.next(3) == 0 {
                with.insert(0, kind("table-caption", vec![text("Of the owl")]));
            }
            blocks.splice(block..block, with);
            "a picture put in with paragraphs that keep with it"
        }
        _ => {
            let at = block + dice.next(2);
            blocks.splice(at..at, picture);
            "a picture put in"
        }
    }
}

/// Words that point to the page that something stands on are put in, or that
/// call it by its number, and taken out again, and so are citations; and a note
/// is set to stand at the end, or at the foot, whatever the others do.
fn change_leads(doc: &mut Document, dice: &mut Dice) -> &'static str {
    let (section, block) = somewhere(doc, dice);
    let what = dice.next(3);
    if what == 0 && !doc.references.is_empty() {
        // A work is cited, or those that are cited in a paragraph are taken out.
        let Block::Paragraph { content, .. } = &mut doc.sections[section].blocks[block] else { unreachable!() };
        let before = content.len();
        content.retain(|of| !matches!(of, Inline::Citation { .. }));
        if content.len() < before {
            return "citations taken out";
        }
        let work = ["r1", "r2", "r3", "r4"][dice.next(4)];
        content.extend([text(" As one said "), cite(work, [None, Some("12")][dice.next(2)]), text(".")]);
        return "a work cited";
    }
    if what == 1 {
        let mut ids: Vec<String> = Vec::new();
        let of_parts = doc.parts.iter().filter_map(|part| part.element.clone());
        ids.extend(of_parts.chain(doc.sections.iter().filter_map(|of| of.element.clone())));
        for block in doc.sections.iter().flat_map(|of| &of.blocks) {
            match block {
                Block::Figure { id, .. } => ids.push(id.clone()),
                Block::Row { items } => ids.extend(items.iter().filter_map(|of| match of {
                    Block::Figure { id, .. } => Some(id.clone()),
                    _ => None,
                })),
                Block::Table(table) => ids.push(table.id.clone()),
                _ => {}
            }
        }
        let target = if dice.next(12) == 0 { "gone".into() } else { ids[dice.next(ids.len())].clone() };
        let form = [RefForm::Page, RefForm::Page, RefForm::Page, RefForm::Full][dice.next(4)];
        let Block::Paragraph { content, .. } = &mut doc.sections[section].blocks[block] else { unreachable!() };
        let pointers = |content: &[Inline]| content.iter().filter(|i| matches!(i, Inline::CrossRef { .. })).count();
        if pointers(content) > 2 {
            content.retain(|of| !matches!(of, Inline::CrossRef { .. }));
            return "pointers taken out";
        }
        let at = content.iter().position(|i| matches!(i, Inline::Text { text, .. } if text.len() > 20)).unwrap();
        let Inline::Text { text: words, .. } = content[at].clone() else { unreachable!() };
        let half = words.match_indices(' ').map(|m| m.0).nth(dice.next(3)).unwrap_or(0);
        let pointer = [text(&format!("{} (page ", &words[..half])), Inline::refers(&target, form)];
        content.splice(at..=at, pointer.into_iter().chain([text(&format!("){}", &words[half..]))]));
        return "a pointer put in";
    }
    let all = doc.sections.iter_mut().flat_map(|of| &mut of.blocks).filter_map(|block| match block {
        Block::Paragraph { content, .. } => Some(content),
        _ => None,
    });
    let mut notes: Vec<&mut Option<NotePlace>> = all
        .flatten()
        .filter_map(|of| if let Inline::Footnote { place, .. } = of { Some(place) } else { None })
        .collect();
    if notes.is_empty() {
        return "nothing";
    }
    let n = dice.next(notes.len());
    *notes[n] = [None, Some(NotePlace::End), Some(NotePlace::Foot)][dice.next(3)];
    "a note set to a place"
}

/// Fields are put in and taken out again: what the page says, and counts with one label or another before them.
fn change_fields(doc: &mut Document, dice: &mut Dice) -> &'static str {
    let (section, block) = somewhere(doc, dice);
    let Block::Paragraph { content, .. } = &mut doc.sections[section].blocks[block] else { unreachable!() };
    let before = content.len();
    content.retain(|of| !matches!(of, Inline::Field { .. }));
    if content.len() < before {
        return "fields taken out";
    }
    let at = content.iter().position(|i| matches!(i, Inline::Text { text, .. } if text.len() > 20)).unwrap();
    let put = match dice.next(6) {
        0 => vec![text("Page "), field(Says::Page), field(Says::Pages).with_words([" of ", ". "])],
        1 => vec![text("In "), field_of(Says::Name, "1"), field_of(Says::Name, "2").with_words([", ", ""]), text(". ")],
        2 => {
            let notes = field(Says::Notes).with_words([" with notes to ", ""]);
            vec![text("In "), field_of(Says::Number, "2"), text(", "), field(Says::Name), notes, text(". ")]
        }
        3 => vec![field(Says::Author).with_words(["By ", ". "])],
        n => vec![text(["Figure ", "Map "][n - 4]), count("", ["1", "i"][dice.next(2)]), text(". ")],
    };
    // Where a page is said at the end of a paragraph too, its line may be all that stands on the next.
    let at = if dice.next(4) == 0 { content.len() } else { at };
    content.splice(at..at, put);
    "fields put in"
}

/// Tables are put in, small and higher than a page, with notes in them and
/// cells that go over others; something is written in one, a row is put in or
/// taken out; and they are taken out again.
fn change_tables(doc: &mut Document, dice: &mut Dice) -> &'static str {
    use glaukopis_document::{Cell, Stand, Table};
    let there: Vec<(usize, usize)> = doc
        .sections
        .iter()
        .enumerate()
        .flat_map(|(s, of)| {
            of.blocks.iter().enumerate().filter(|(_, b)| matches!(b, Block::Table(_))).map(move |(b, _)| (s, b))
        })
        .collect();
    let mut cell = |long: usize| {
        let mut content = vec![prose(1 + dice.next(long), dice.next(40))];
        // Some are numbers, with a sign in them or none.
        if dice.next(5) == 0 {
            let (whole, part) = (dice.next(2000), dice.next(100));
            content = vec![para(vec![text(&if part > 30 { format!("{whole}.{part}") } else { whole.to_string() })])];
        }
        if dice.next(9) == 0
            && let Some(Block::Paragraph { content, .. }) = content.first_mut()
        {
            content.push(note(3 + dice.next(20), 5));
        }
        if dice.next(12) == 0 {
            content.push(kind("item", vec![text("An item that stands in a cell.")]));
        }
        if dice.next(6) == 0 {
            content = vec![para(vec![text(LONG[dice.next(LONG.len())])])];
        }
        // An image, by itself or with words before it, and now and then with a caption.
        if dice.next(7) == 0 {
            let caption = if dice.next(2) == 0 { "What stands in a cell." } else { "" };
            let image = shot([100, 100, 60][dice.next(3)], None, [None, Some(true)][dice.next(2)], caption);
            content = if dice.next(2) == 0 {
                loose(vec![image])
            } else {
                loose(content.into_iter().chain([image]).collect())
            };
        }
        Cell { content, align: [None, Some(Stand::Right)][dice.next(2)], ..Cell::default() }
    };
    let mut table = |rows: usize, columns: usize, long: usize| {
        let rows = (0..rows).map(|r| (0..columns).map(|_| Cell { header: r == 0, ..cell(long) }).collect()).collect();
        Table { id: "t".into(), rows, ..Table::default() }
    };
    let (small, large, row) = (table(4, 3, 6), table(25, 3, 12), table(1, 3, 40));
    if !there.is_empty() && (there.len() > 8 || dice.next(5) < 3) {
        let (section, block) = there[dice.next(there.len())];
        let what = dice.next(6);
        let Block::Table(of) = &mut doc.sections[section].blocks[block] else { unreachable!() };
        let at = dice.next(of.rows.len());
        match what {
            0 => {
                doc.sections[section].blocks.remove(block);
                return "a table taken out";
            }
            1 | 2 => {
                let row = row.rows[0].iter().cloned().map(|cell| Cell { header: false, ..cell }).collect();
                of.rows.insert(at + 1, row);
                return "a high row put in";
            }
            3 if of.rows.len() > 3 => {
                // A cell that went over the next row goes over what is there now.
                of.rows.remove(at);
                return "a row taken out";
            }
            4 if at > 0 && at + 1 < of.rows.len() && of.rows[at].len() == 3 && of.rows[at + 1].len() == 3 => {
                of.rows[at][0].rowspan = 2;
                of.rows[at + 1].remove(0);
                return "a cell over two rows";
            }
            _ => {
                of.width = [0, 60, 100, 20][dice.next(4)];
                of.align = [None, Some(Stand::Left), Some(Stand::Right)][dice.next(3)];
                of.wrap = [None, Some(true)][dice.next(2)];
                return "a table of another width";
            }
        }
    }
    let (section, block) = somewhere(doc, dice);
    let of = match dice.next(5) {
        // Higher than a page, upright or turned on its side, as where a narrow cell breaks a long word into many
        // lines, what stands beside each other is set under each other.
        0 => Block::Row { items: vec![Block::Table(small), shot(40, None, None, "Beside it.")] },
        1 | 2 => captioned(Block::Table(small), vec![text("What is said of it, "), note(6, 3)]),
        _ => captioned(Block::Table(large), vec![text("What is said of it.")]),
    };
    doc.sections[section].blocks.splice(block..block, loose(vec![of]));
    "a table put in"
}

#[test]
fn pages_with_boxes_after_a_change_are_as_if_all_were_made_from_the_start() {
    throws(2_463_534_242, DESIGNS, |turn, mut dice, which, alone| {
        let mut design = with_boxes(which);
        on_one_line(&mut design, which + turn);
        noted_by_page(&mut design, which + turn);
        let mut doc = book_for(which, 6);
        // Throws of their own, so that the other changes are those they were.
        let mut numbers = Dice(dice.0 ^ 0x7777);
        let in_text = number(&mut doc, &mut design, &mut numbers);
        let is_numbered = !design.numberings.is_empty() || !doc.numberings.is_empty();
        let mut book = Book::new(read_held(&doc, &design), design.clone());
        let (mut again, mut all, mut begun, mut smaller) = (0, 0, (0, 0), 0);
        let mut gone = Vec::new();
        let mut stamps = Stamps::default();
        // A throw of its own, so that the changes are those they were.
        let mut drawn = Dice(dice.0 ^ 0x5555);
        for n in 0..90 {
            stamps.hold(&book, &mut drawn);
            let numbered = if numbers.next(3) == 0 { change_numbers(&mut doc, &mut numbers) } else { "" };
            let what = match dice.next(if (12..16).contains(&which) || which == 17 || which > 19 { 11 } else { 8 }) {
                8.. => change_named(&mut doc, &mut dice, &mut gone),
                0 | 1 => change_parts(&mut doc, &mut dice),
                2 => change_pictures(&mut doc, &mut dice),
                3 => change_tables(&mut doc, &mut dice),
                4 => change_leads(&mut doc, &mut dice),
                5 => change_fields(&mut doc, &mut dice),
                _ => change(&mut doc, &mut dice),
            };
            if alone {
                eprintln!("{n}: {what}, {numbered}");
            }
            // The files of the pictures that the design holds are gone for a while.
            let away = which == 16 && (40..45).contains(&n);
            let read = if away { read_in(&doc, &design, STYLE) } else { read_held(&doc, &design) };
            // Now and then nothing is remembered, and all that is told of the pages is held.
            let start = (n % 10 == 0).then(|| Book::new(read.clone(), design.clone()));
            let made = book.follow(read);
            if let Some(start) = start {
                assert_eq!(book.running, start.running, "{which}, {n}: {what}");
                assert_eq!(told(&book, &[]), told(&start, &[]), "{which}, {n}: {what}");
            }
            let from_start = pages(&book.flow, &design);
            for (a, b) in book.pages.iter().zip(&from_start) {
                let here = format!("{which}, {n}: {what}: page {} of {made:?}", a.number);
                let facts = |p: &Page| (p.from.clone(), p.next.clone(), p.on, p.design.clone(), p.looked.clone());
                assert_eq!(facts(a), facts(b), "{here}");
                if a != b {
                    crate::page_tests::tell(&book.flow, &[a.clone(), b.clone()]);
                    let differ = a.boxes.iter().zip(&b.boxes).find(|(a, b)| a != b);
                    let holds = differ.map(|(a, b)| (a.holds.clone(), b.holds.clone()));
                    panic!("{here}\n{holds:?}\n{:?} {:?}", a.looked, a.ground);
                }
            }
            assert_eq!(book.pages.len(), from_start.len(), "{which}, {n}: {what}");
            assert_eq!(running::of(&book.flow, &from_start, &design), book.running, "{which}, {n}: {what}");
            if std::env::var("GLAUKOPIS_TELL").is_ok_and(|at| at == format!("{which} {n}")) {
                crate::page_tests::tell(&book.flow, &book.pages);
            }
            nothing_is_lost(&book.flow, &book.pages);
            nothing_stands_on_a_picture(&book.flow, &book.pages);
            let now = begun_on_lines(&book);
            begun = (begun.0 + now.0, begun.1 + now.1);
            let texts = book.pages.iter().flat_map(|page| &page.boxes).filter(|of| !of.over);
            smaller += texts.filter(|of| of.holds.pieces().iter().any(|piece| piece.scale() < 1.0)).count();
            if n % 15 == 0 {
                maps_are_right(&doc, &book);
                the_map_is_as_it_is_drawn(&book);
            }
            if n % 5 == 0 {
                letters_are_within(&book.flow, &book.pages);
            }
            if [6, 16].contains(&which) {
                let names = ["notes", "pictures", "asides", "terms", "mark"];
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
        eprintln!("{which}: {} texts and {} notes began on the line of another", begun.0 - begun.1, begun.1);
        // The fifth has so narrow a text that there is no room after a name; in the sixteenth an element and all
        // under it stand in one box of the first page, which leaves out what it has no room for. The chapters of the
        // tenth begin in a column that is as narrow, and only what a throw puts in a wider one is run in;
        // and of the few slides of the twentieth a throw may leave none that has room after its name.
        assert!([4, 9, 15, 19].contains(&which) || (which + turn) % 4 == 1 || begun.0 > begun.1, "nothing was run in");
        // A number that comes to be another is on most of the pages after it.
        assert!(is_numbered || *twice > 60, "{twice}");
        eprintln!("{which}: {smaller} were made smaller until they had room");
        // In these a throw may have made one long that is made smaller where it ends; how it is, is held in `fitted_tests.rs`.
        assert!(smaller == 0 || [12, 13, 19].contains(&which), "{smaller}");
        // Where two texts keep pace all of an element is made again, and where one goes on in boxes of its own all pages
        // that has them after a change in it: that may come to be most of the document. So on the pages laid by hand, whose
        // boxes carry elements.
        // The slides of the twentieth, whose text no page after the first of each has a box for, are so few that a
        // change in one is much of them.
        let most = match which {
            // The lines after a number in the text may fall otherwise where that comes to be another.
            _ if in_text => 1.0,
            14 => 0.85,
            2 | 4 | 5 | 12 | 13 | 15 | 17 | 19..=21 | 23 => 0.75,
            // About half at the most, as the throws fall.
            _ => 0.55,
        };
        assert!((again as f64) < all as f64 * most, "{which}: {again} of {all}");
    });
}

/// The types that have pages of their own, each of which the first of the divided documents is made by.
const TYPES: [&str; 20] = [
    "novel",
    "textbook",
    "article",
    "manuscript",
    "non-fiction",
    "book",
    "poems",
    "play",
    "screenplay",
    "paper",
    "thesis",
    "report",
    "letter",
    "story-collection",
    "presentation",
    "poster",
    "leaflet",
    "book-cover",
    "picture-book",
    "magazine",
];

/// So many documents there are that are divided each in its own way.
const DIVIDED: usize = 3 + TYPES.len();

/// A document with its design: a book in parts with an introduction beside
/// them, whose pages, names, notes and heads all go by its divisions; a play,
/// whose scenes stand in boxes or have no name; and a poster, which has none.
/// Then the first of them by each of the types that have pages of their own.
fn divided(which: usize) -> (Document, Design) {
    if let Some(id) = which.checked_sub(3).map(|n| TYPES[n]) {
        let doc = Document { boxed: crate::types_tests::brought(id), ..divided(0).0 };
        return (doc, crate::types_tests::of_type(id));
    }
    let head = |id: &str, top: i32| shows(id, json!({"top": top, "style": {"size": 7, "lineSpacing": 8}}));
    let small = json!({"size": 8, "lineSpacing": 10});
    let blocks = |n: usize| {
        (0..1 + n % 3)
            .map(|k| match (n + k) % 3 {
                0 => noted(20 + (n * 47 + k * 31) % 90, n + k, &[(7, 4 + n % 30), (15, 5)]),
                _ => prose(20 + (n * 31 + k * 47) % 110, n + k),
            })
            .collect::<Vec<_>>()
    };
    let styles = json!({"heading-1": {"begins": "text", "before": 20, "after": 10}});
    let (mut doc, mut design) = match which {
        0 => {
            let parts: Vec<String> = ["sea", "land"]
                .iter()
                .map(|of| {
                    let chapter = |n: usize| {
                        format!("  {n} of the {of}\n    One of {n} {of}\n    Two of {n} {of}\n      Deep in {n} {of}\n")
                    };
                    format!("The {of} : part\n{}{}", chapter(1), chapter(2))
                })
                .collect();
            let written = format!("Introduction : chapter\n  Why\n{}In the end\n", parts.concat());
            let more = json!({
                "styles": {
                    "heading-1": styles["heading-1"],
                    "text-after-heading-chapter": {"dropLines": 2},
                    "heading-part": {"align": "middle"}
                },
                "pages": {
                    "divider": {"top": 120, "boxes": {"number": null, "part": null, "chapter": null}},
                    "opening": {"top": 70, "boxes": {"part": null}},
                    "terms": {"boxes": {}}
                },
                "uses": {
                    "part": {"page": "divider", "then": ["text"], "begins": "right"},
                    "chapter": {"page": "opening"},
                    "preface": {"page": "opening"}
                },
                "numbering": {"preface": {"written": "i"}, "levels": {"from": 1}}
            });
            (tree(&written, blocks), in_parts(more))
        }
        1 => {
            let act = |n: usize| format!("Act {n}\n  First in {n}\n    Aside in {n}\n  - : scene\n  Third in {n}\n");
            let design = with(json!({
                "divisions": ["act", "scene"],
                "parts": {"act": {"heading": "heading-act"}, "scene": {"text": "quote"}},
                "styles": {
                    "heading-1": styles["heading-1"],
                    "heading-act": {"based": "heading-1", "numbered": true, "sign": "Act I."},
                    // The name of a scene looks as its depth has it.
                    "heading": {"numbered": true},
                    "heading-2": {"sign": "Scene 1."},
                    "quote-after-heading-scene": {"dropLines": 2}
                },
                "notes": {"again": "scene", "at": "end", "ends": "act"},
                "pages": {"stage": {"boxes": {
                    "scenes": {"carries": {"element": "e3"}, "outer": -88, "width": 80, "style": small}
                }}},
                // A scene of the first act stands in a box, and those of the others in the text.
                "uses": {"act": {"page": "text", "begins": "left"}, "#Act 1": {"page": "stage", "then": ["stage"]}}
            }));
            (tree(&(1..4).map(act).collect::<String>(), blocks), design)
        }
        _ => {
            let aside = json!({"carries": {"element": "e2"}, "foot": 0, "order": 1, "away": 8, "style": small});
            let design = with(json!({
                "styles": styles,
                "pages": {"first": {"boxes": {"text": {"columns": 2}, "aside": aside, "name": {"carries": "name", "top": -40}}}},
                "uses": {"level-1": {"page": "first", "then": ["first"]}},
                "notes": {"again": 1}
            }));
            let written = "Come and see\n  Where\n  - : Aside\n  When\n    Until\nOwls\n  - : Aside\n  Who\n";
            (tree(written, blocks), design)
        }
    };
    let part = |kind: &str, name: &str, n: usize| Part {
        as_: kind.into(),
        element: Some(name.into()),
        title: vec![text(name)],
        sections: vec![
            Section { blocks: blocks(n), ..section(name, 0, "", vec![]) },
            Section { depth: 1, ..section(&format!("Under {name}"), 1, "Under it", blocks(n + 1)) },
        ],
        ..Default::default()
    };
    doc.parts = vec![part("preface", "Before all", 3), part("appendix", "The tables", 5), made_part("contents")];
    // Where nothing is said of the order, as of the poster, what stands in front comes first.
    doc.order = None;
    if which < 2 {
        let order =
            [Placed::Part(2), Placed::Part(0), Placed::Sections(0, usize::MAX), Placed::Part(1), Placed::Part(3)];
        doc.parts.push(made_part("bibliography"));
        doc.order = Some(order.into());
    }
    doc.references = works();
    let heads = json!({
        "part": head("in-part", -20), "chapter": head("in-chapter", -12), "scene": head("in-scene", -28)
    });
    let said = [
        ("in-part", "{number-part} {name-part}{name-act}"),
        ("in-chapter", "{number-chapter}: {name-chapter}, {name-1}"),
        ("in-scene", "{number-act}.{number-scene} {name-scene}{name-section}"),
    ];
    let doc = with_boxed(&doc, &said);
    let page =
        json!({"width": 340, "height": 360, "top": 40, "foot": 30, "inner": 20, "outer": 100, "even": which == 1});
    say(&mut design, page);
    say(&mut design, json!({"boxes": heads}));
    (doc, design)
}

/// Where the elements stand is as it was said, as far as the tree lets it be:
/// each no deeper than right under the one before it, its heading as deep as
/// the names over it make it.
fn stand(doc: &mut Document) {
    let mut open: Vec<(u8, u8)> = Vec::new();
    for of in &mut doc.sections {
        while open.last().is_some_and(|over| over.0 >= of.depth) {
            open.pop();
        }
        let (over, level) = open.last().copied().unwrap_or((0, 1));
        (of.depth, of.level) = (over + 1, level);
        open.push((of.depth, level + u8::from(of.heading.is_some())));
    }
}

/// Changes what the writer says that an element is, whether it has a name and where it stands.
fn change_elements(doc: &mut Document, dice: &mut Dice) -> &'static str {
    const SAID: [&str; 8] = ["part", "chapter", "section", "act", "Scene", "Aside", "Key terms", "Chapter"];
    let n = dice.next(doc.sections.len());
    let of = &mut doc.sections[n];
    let what = match dice.next(9) {
        0 | 1 => {
            of.as_ = Some(SAID[dice.next(SAID.len())].into());
            "an element said to be something"
        }
        2 => {
            of.as_ = None;
            "nothing said of an element"
        }
        3 => {
            of.heading = match of.heading {
                Some(_) => None,
                None => Some(vec![text(&format!("A name {}", dice.next(1000)))]),
            };
            "a name given or taken"
        }
        4 => {
            of.printed = [None, Some(true), Some(false)][dice.next(3)];
            "a name printed or not"
        }
        5 => {
            of.depth = 1 + dice.next(4) as u8;
            "an element moved in or out"
        }
        6 if doc.sections.len() > 12 => {
            doc.sections.remove(n);
            "an element taken out"
        }
        7 => {
            let kind = ["preface", "appendix", "dedication", "glossary"][dice.next(4)];
            doc.parts[dice.next(2)].as_ = kind.into();
            "a part of another kind"
        }
        _ => {
            let called = dice.next(3) == 0;
            let called = called.then(|| SAID[dice.next(SAID.len())].to_owned());
            let name = if dice.next(4) == 0 { String::new() } else { format!("New {}", dice.next(1000)) };
            let blocks = (0..1 + dice.next(3)).map(|k| prose(10 + dice.next(80), k)).collect();
            let depth = 1 + dice.next(3) as u8;
            let new =
                Section { as_: called, depth, ..section(&format!("n{}", dice.next(1_000_000)), 1, &name, blocks) };
            doc.sections.insert(n + 1, new);
            "an element put in"
        }
    };
    stand(doc);
    what
}

/// Holds of every level and other part that those of its elements that show their number are counted 1, 2, 3 in
/// each element in which they begin again, or through the whole. What begins again in each chapter does so too in
/// an other part that is like a chapter, as an appendix is.
fn divisions_are_counted(read: &Read, design: &Design) {
    let mut counted: HashMap<(String, Option<usize>), u32> = HashMap::new();
    for (n, of) in read.elements.iter().enumerate() {
        let (Some(is), Some(_)) = (&of.is, &of.number) else { continue };
        let again = design.part([&*is.id]).again.filter(|again| !again.trim().is_empty());
        let within = again.and_then(|again| {
            let is_like = |over: &Is| over.like.is_some_and(|like| design.levels[like] == again);
            let is_it =
                |m: &usize| read.elements[*m].is.as_ref().is_some_and(|over| *over.id == *again || is_like(over));
            std::iter::successors(of.over, |&m| read.elements[m].over).find(is_it)
        });
        let count = counted.entry((is.id.to_string(), within)).or_default();
        *count += 1;
        let said = of.number.as_deref().and_then(|number| number.rsplit('.').next()).map(|last| last.to_owned());
        let roman = glaukopis_base::roman::of(*count).to_uppercase();
        let letter = char::from(b'A' + ((*count - 1) % 26) as u8).to_string();
        let forms = [count.to_string(), roman, letter];
        assert!(
            said.as_ref().is_some_and(|said| forms.iter().any(|form| form.eq_ignore_ascii_case(said))),
            "{n}: {of:?} is {count}"
        );
    }
}

/// How many changes each divided document is followed through.
const CHANGES: usize = 90;

#[test]
fn divided_documents_after_a_change_are_as_if_all_were_made_from_the_start() {
    throws(314_159_265_359, DIVIDED, |turn, mut dice, which, alone| {
        let (mut doc, mut design) = divided(which);
        on_one_line(&mut design, which + turn);
        noted_by_page(&mut design, which + turn);
        // Throws of their own, so that the other changes are those they were.
        let mut numbers = Dice(dice.0 ^ 0x7777);
        let in_text = number(&mut doc, &mut design, &mut numbers);
        let mut book = made(&doc, &design);
        let mut drawn = Dice(dice.0 ^ 0x5555);
        let mut stamps = Stamps::default();
        let (mut again, mut all) = (0, 0);
        for n in 0..CHANGES {
            stamps.hold(&book, &mut drawn);
            let numbered = if numbers.next(3) == 0 { change_numbers(&mut doc, &mut numbers) } else { "" };
            let what = match dice.next(8) {
                0..=2 => change_elements(&mut doc, &mut dice),
                3 => change_pictures(&mut doc, &mut dice),
                4 | 5 => change_leads(&mut doc, &mut dice),
                _ => change(&mut doc, &mut dice),
            };
            if alone {
                eprintln!("{n}: {what}, {numbered}");
            }
            let read = read_in(&doc, &design, STYLE);
            // Not every type numbers all of them.
            if which < 3 {
                divisions_are_counted(&read, &design);
            }
            // Now and then nothing is remembered.
            let start = (n % 10 == 0).then(|| Book::new(read.clone(), design.clone()));
            let made = book.follow(read);
            let from_start = start.as_ref().map_or_else(|| pages(&book.flow, &design), |book| book.pages.clone());
            for (a, b) in book.pages.iter().zip(&from_start) {
                let here = format!("{which}, {n}: {what}: page {} of {made:?}", a.number);
                let facts = |p: &Page| (p.from.clone(), p.next.clone(), p.on, p.design.clone(), p.looked.clone());
                assert_eq!(facts(a), facts(b), "{here}");
                assert!(a == b, "{here}");
            }
            assert_eq!(book.pages.len(), from_start.len(), "{which}, {n}: {what}");
            if let Some(start) = start {
                assert_eq!(book.running, start.running, "{which}, {n}: {what}");
                assert_eq!(told(&book, &[]), told(&start, &[]), "{which}, {n}: {what}");
            }
            nothing_is_lost(&book.flow, &book.pages);
            if n % 15 == 0 {
                maps_are_right(&doc, &book);
            }
            again += made.len();
            all += book.pages.len();
        }
        eprintln!("divided {which}: {again} of {all} pages were made");
        // Of a document of one page that page is made again for nearly every change: there is nothing to keep.
        assert!(in_text || again * 4 < all * 3 || all <= CHANGES, "{which}: {again} of {all}");
    });
}

/// Something that is said of a table, or of a part of it.
fn of_table(dice: &mut Dice) -> serde_json::Value {
    let part = match dice.next(3) {
        0 => format!("column-{}", 1 + dice.next(3)),
        1 => format!("row-{}", 1 + dice.next(6)),
        _ => format!("cell-{}-{}", 1 + dice.next(6), 1 + dice.next(3)),
    };
    let of_part = |name: &str, value: serde_json::Value| json!({format!("{part}:{name}"): value});
    match dice.next(12) {
        0 => json!({"sideways": dice.next(3) > 0}),
        1 => json!({"together": true, "putOff": dice.next(2) == 0}),
        2 => json!({format!("column-{}:columnWidth", 1 + dice.next(3)): 30 + dice.next(60)}),
        3 => json!({format!("column-{}:columnWidth", 1 + dice.next(3)): {"by": dice.next(40) as f64 - 20.0}}),
        4 => json!({format!("row-{}:height", 1 + dice.next(8)): 10 + dice.next(60)}),
        5 => json!({format!("row-{}:height", 1 + dice.next(8)): {"by": dice.next(20)}}),
        6 => of_part("ground", "#eeeeee".into()),
        7 => of_part("size", json!({"by": dice.next(5) as f64 - 2.0})),
        8 => of_part(["insetTop", "insetBottom", "insetStart", "inset"][dice.next(4)], dice.next(14).into()),
        9 => of_part("stands", ["middle", "end"][dice.next(2)].into()),
        10 => of_part("point", ".".into()),
        _ => of_part("border", "#333333".into()),
    }
}

/// Says something of a place that stands on the pages, as one does who takes
/// it there, or within an element; or lets go of what was said. Says what was done.
/// The letter in the middle of the running text of a page, by which the window keeps a box that is drawn there.
fn middle_of(page: &map::PageMap) -> Option<serde_json::Value> {
    let things = page.boxes.iter().filter(|of| of.carries == "text").flat_map(|of| &of.things);
    let mut words = Vec::new();
    for thing in things.filter(|t| t.place.element.is_some()) {
        words.extend(thing.lines.iter().flatten().flat_map(|line| &line.words).map(|w| (thing, w.2)));
    }
    let (thing, at) = words.get(words.len() / 2)?;
    Some(json!({"element": thing.place.element, "from": {"steps": thing.place.steps, "at": at}}))
}

fn adjust(nearer: &mut Nearer, book: &Book, dice: &mut Dice, n: usize) -> String {
    let all = &mut nearer.adjusted;
    if all.len() + nearer.within.len() > 14 || (dice.next(4) == 0 && !all.is_empty()) {
        if dice.next(3) == 0 && !nearer.within.is_empty() {
            let id = nearer.within.keys().nth(dice.next(nearer.within.len())).cloned().unwrap();
            nearer.within.remove(&id);
            return format!("what was said in {id} let go");
        }
        if !all.is_empty() {
            return format!("{:?} let go", all.remove(dice.next(all.len())).on);
        }
    }
    let by = |dice: &mut Dice, most: usize| json!({"by": dice.next(2 * most) as f64 - most as f64 + 0.5});
    if dice.next(4) == 0 {
        let named: Vec<String> = book.flow.read.elements.iter().filter_map(|e| Some(e.id.as_deref()?.into())).collect();
        let id = named[dice.next(named.len())].clone();
        let (path, value) = match dice.next(8) {
            5 => ("styles/heading-1/numbered", (dice.next(2) == 0).into()),
            6 => ("styles/heading-1/runIn", (dice.next(3) > 0).into()),
            7 => ("styles/note/runRoom", by(dice, 8)),
            0 | 1 => ("styles/text/size", by(dice, 2)),
            2 => ("pages/text/inner", by(dice, 14)),
            3 => ("pages/text/foot", by(dice, 40)),
            _ => ("styles/heading-1/size", json!(20)),
        };
        nearer.within.entry(id.clone()).or_default().insert(path.into(), value.clone());
        return format!("in {id} {path} {value}");
    }
    let page = map::map(book, dice.next(book.pages.len()));
    let things: Vec<_> = page.boxes.iter().flat_map(|of| &of.things).filter(|t| t.place.element.is_some()).collect();
    if things.is_empty() {
        return "nothing".into();
    }
    if dice.next(5) == 0 {
        return tie(nearer, book, dice, n, &page);
    }
    let thing = things[dice.next(things.len())];
    let there = |at: u32| json!({"steps": thing.place.steps, "at": at});
    let reach = |words: &[map::MapWord]| (words.iter().map(|w| w.2).min(), words.iter().map(|w| w.3).max());
    let mut one = json!({"id": format!("{n}"), "element": thing.place.element, "from": there(0), "to": there(0)});
    let mut say = |said: serde_json::Value| one.as_object_mut().unwrap().extend(said.as_object().unwrap().clone());
    let line = thing.lines.as_ref().filter(|l| !l.is_empty()).map(|lines| lines[dice.next(lines.len())].clone());
    // How an element is numbered, at its name.
    if thing.place.steps == [Step::Name] && dice.next(2) == 0 {
        let signs = ["1", "1.1", "I.", "Chapter A"];
        let said = match dice.next(5) {
            n if n < 4 => json!({"numbered": true, "sign": signs[n]}),
            _ => json!({"numbered": false}),
        };
        say(json!({"on": "paragraph", "said": said}));
        let said = one.to_string();
        nearer.adjusted.push(serde_json::from_value(one).unwrap());
        return said;
    }
    if thing.kind == source::Kind::Table && dice.next(3) < 2 {
        say(json!({"on": "table", "said": of_table(dice)}));
        let said = one.to_string();
        nearer.adjusted.push(serde_json::from_value(one).unwrap());
        return said;
    }
    match (dice.next(8), line) {
        (0..=5, _) if thing.kind == source::Kind::Picture => {
            let said = match dice.next(7) {
                0 | 1 => json!({"width": by(dice, 40)}),
                2 => json!({"height": 30 + dice.next(120)}),
                3 => json!({"height": by(dice, 30), "turn": dice.next(3) * 45}),
                4 => json!({"showX": dice.next(2), "showY": 0.2, "enlarged": {"by": 0.5}}),
                5 => {
                    json!({"tone": (["own", "grey", "ink"][dice.next(3)]), "ink": "#113355", "transparent": "#142038"})
                }
                _ => json!({"sideways": dice.next(3) > 0}),
            };
            say(json!({"on": "picture", "said": said}));
        }
        (0 | 1, Some(_)) => {
            let said = match dice.next(5) {
                0 | 1 => json!({"runIn": true, "runRoom": by(dice, 6)}),
                2 if thing.place.steps == [Step::Name] => json!({"short": "In short"}),
                // A line more or fewer, in the words that stand there.
                3 => {
                    let spot = source::Spot { place: thing.place.clone(), at: 0 };
                    let (kind, style, to) = (thing.kind, thing.style.clone(), Some(u32::MAX));
                    let told = map::look(book, &map::Asked { kind, style, spot, letter: false, to, cell: None });
                    let Some(told) = told.filter(|told| told.words.is_some()) else { return "nothing".into() };
                    let look = told.look();
                    say(json!({"asked": {"words": told.words, "width": 0, "font": look.font, "size": look.size}}));
                    json!({"moreLines": if dice.next(2) == 0 { 1 } else { -1 }})
                }
                _ => json!({"size": by(dice, 2), "lineSpacing": by(dice, 2)}),
            };
            say(json!({"on": "paragraph", "said": said}));
        }
        (2 | 6, Some(line)) if !line.words.is_empty() => {
            let word = line.words[dice.next(line.words.len())];
            let more = if dice.next(2) == 0 { 0 } else { dice.next(30) as u32 };
            let spot = source::Spot { place: thing.place.clone(), at: word.2 };
            let asked = map::Asked {
                kind: thing.kind,
                style: thing.style.clone(),
                spot,
                letter: false,
                to: Some(word.3),
                cell: None,
            };
            let said = match (dice.next(6), map::look(book, &asked).and_then(|told| told.words)) {
                (0, _) => json!({"size": by(dice, 3), "weight": 700}),
                (1, _) => json!({"together": dice.next(4) > 0}),
                (2, _) => json!({"withNext": true, "hyphenate": dice.next(3) == 0}),
                (3, _) => json!({"hyphenate": false}),
                (_, Some(word)) => {
                    let hyphen = |c: char| if dice.next(3) == 0 { vec![c, '-'] } else { vec![c] };
                    json!({"divided": word.chars().flat_map(hyphen).collect::<String>()})
                }
                _ => return "nothing".into(),
            };
            say(json!({"on": "words", "from": there(word.2), "to": there(word.3 + more), "said": said}));
        }
        (3, Some(line)) if line.words.len() > 2 => {
            let n = dice.next(line.words.len() - 1);
            let width = if dice.next(2) == 0 { json!(9) } else { by(dice, 3) };
            let (from, to) = (line.words[n].3, line.words[n + 1].2);
            say(json!({"on": "space", "from": there(from), "to": there(to), "said": {"width": width}}));
        }
        (7, Some(line)) if !line.words.is_empty() && dice.next(2) == 0 => {
            let (Some(from), Some(to)) = reach(&line.words) else { unreachable!() };
            say(json!({"on": "line", "from": there(from), "to": there(to), "said": {"pageEnds": true}}));
        }
        (4 | 5, Some(line)) if line.words.len() > 3 => {
            let (Some(from), Some(to)) = reach(&line.words) else { unreachable!() };
            let spot = source::Spot { place: thing.place.clone(), at: from };
            let asked = map::Asked {
                kind: thing.kind,
                style: thing.style.clone(),
                spot,
                letter: false,
                to: Some(to),
                cell: None,
            };
            let Some(told) = map::look(book, &asked) else { return "nothing".into() };
            let room = line.room.unwrap_or(line.width);
            let asked = json!({"words": told.words, "width": room, "font": told.look().font, "size": told.look().size});
            let said = match dice.next(6) {
                0 => json!({"spaces": {"over": line.spaces}}),
                1 => json!({"spaces": {"under": line.spaces}}),
                2 => json!({"before": dice.next(20)}),
                3 => json!({"before": by(dice, 12)}),
                4 => json!({"before": by(dice, 12), "whole": true}),
                _ => json!({"whole": true}),
            };
            say(json!({"on": "line", "from": there(from), "to": there(to), "said": said, "asked": asked}));
        }
        _ => {
            // Nothing is said of a page by a letter of what is of no element, as the words over the notes of all.
            let Some(from) = page.from.as_ref().filter(|from| from.place.element.is_some()) else {
                return "nothing".into();
            };
            say(json!({"element": from.place.element, "from": {"steps": from.place.steps, "at": from.at}}));
            if dice.next(4) == 0 {
                // It goes with the letter in the middle of the text of the page, as the window has it.
                if let Some(middle) = middle_of(&page) {
                    say(middle);
                }
                // A box is drawn on the page, which names an element, has the text go on in it, or carries nothing.
                let ids: Vec<&str> = book.flow.read.elements.iter().filter_map(|e| e.id.as_deref()).collect();
                let id = ids[dice.next(ids.len())];
                let carries = match dice.next(5) {
                    0 => json!("nothing"),
                    1 => json!("text"),
                    _ => json!({"element": id}),
                };
                let is_line = carries == "nothing";
                let mut said = json!({
                    "carries": carries, "outer": -(dice.next(40) as f64), "width": 40 + dice.next(60),
                    "top": dice.next(120), "height": 30 + dice.next(100), "order": 1, "away": dice.next(3) * 4,
                    "ground": "#eef2f4", "style": {"size": 7, "lineSpacing": 9}
                });
                if is_line {
                    // What carries nothing is a line across its room, straight or bent, with what stands at its ends.
                    let mut end = json!({"x": 1, "y": 1});
                    if n.is_multiple_of(2) {
                        end["in"] = json!({"x": 1, "y": 0});
                    }
                    said["shape"] = json!({"runs": [{"open": true, "points": [{"x": 0, "y": 0}, end]}]});
                    said["border"] = "#334455".into();
                    said["borderWidth"] = 2.into();
                    said["arrowEnd"] = ["none", "arrow", "triangle", "dot"][n % 4].into();
                }
                say(json!({"on": "box", "box": format!("drawn-{n}"), "drawn": true, "said": said}));
                // It goes with the letter of the page; or with what it names, or the element that keeps it.
                if dice.next(3) == 0 {
                    one.as_object_mut().unwrap().remove("from");
                    one["element"] = json!(id);
                }
            } else if dice.next(3) == 0 {
                let there = &page.boxes[dice.next(page.boxes.len())];
                let (of, wider) = (&there.name, by(dice, 20));
                let here = ["begins", "ends", "stops", "out"][n / 4 % 4];
                let shows = there.said.as_deref().unwrap_or_default();
                let is_image = own_pictures().1.iter().any(|of| shows.contains(&of.0));
                let is_same = book.flow.read.carried.iter().any(|of| of.same && of.cargo.id() == Some(shows));
                let holds_text = !is_same && !["nothing", "name", "number"].contains(&there.carries.as_str());
                let said = match n % 4 {
                    // It begins on this page, or is on none after it, or not on this alone.
                    2 | 3 if !holds_text => json!({"here": here}),
                    0 if is_image => json!({"carries": image_of(&own_pictures().1[n % 3]), "style": {"tone": "grey"}}),
                    1 if is_image => json!({"fit": "whole", "height": 60, "style": {"showX": 0, "enlarged": 1.4}}),
                    0 => json!({"columns": 2, "widths": [2, 1], "gap": 9}),
                    1 => json!({"insetStart": wider, "insetBottom": 12, "empty": true}),
                    2 => json!({"ground": "linear(45, #ffffff, #ddeeff80)", "width": wider}),
                    _ => json!({"width": wider}),
                };
                say(json!({"on": "box", "box": of, "said": said}));
            } else {
                let (top, outer) = (by(dice, 60), by(dice, 20));
                match n % 3 {
                    // A page of the writer's own stands after this one, empty or with an element on it.
                    0 => {
                        let ids: Vec<&str> = book.flow.read.elements.iter().filter_map(|e| e.id.as_deref()).collect();
                        let shown = json!({"carries": {"element": ids[n % ids.len()]}, "top": 0, "height": 120});
                        let drawn = if n.is_multiple_of(2) { json!({format!("after-{n}"): shown}) } else { json!({}) };
                        say(json!({"on": "after", "said": {"top": top, "drawn": drawn}}));
                    }
                    _ => say(json!({"on": "page", "said": {"top": top, "outer": outer}})),
                }
            }
        }
    }
    let said = one.to_string();
    nearer.adjusted.push(serde_json::from_value(one).unwrap());
    said
}

/// Ties two texts, as the writer does: a word on one page to a word on another, or two elements all through by some of
/// the ways there are. Says what was done.
fn tie(nearer: &mut Nearer, book: &Book, dice: &mut Dice, n: usize, page: &map::PageMap) -> String {
    let other = map::map(book, dice.next(book.pages.len()));
    let words = |page: &map::PageMap| -> Vec<(Option<String>, Vec<Step>, u32)> {
        let things = page.boxes.iter().flat_map(|of| &of.things);
        let lines = things.filter_map(|t| Some((t.place.element.clone()?, &t.place.steps, t.lines.as_ref()?)));
        let all = lines.flat_map(|(element, steps, lines)| {
            lines.iter().flat_map(|line| &line.words).map(move |w| (Some(element.to_string()), steps.clone(), w.2))
        });
        all.collect()
    };
    let (here, there) = (words(page), words(&other));
    if here.is_empty() || there.is_empty() {
        return "nothing".into();
    }
    let (a, b) = (&here[dice.next(here.len())], &there[dice.next(there.len())]);
    if a.0 == b.0 {
        return "nothing".into();
    }
    let tie = format!("t{n}");
    let same = dice.next(3) == 0;
    let whole = dice.next(3) == 0;
    let ways: Vec<&str> = ["numbers", "paragraphs", "evenly"].into_iter().filter(|_| dice.next(2) == 0).collect();
    let half = |id: String, (element, steps, at): &(Option<String>, Vec<Step>, u32), with: &Option<String>| {
        let mut said = json!({"tie": tie, "with": with});
        if same {
            said["pages"] = "same".into();
        }
        if whole {
            said["ways"] = json!(ways);
            return json!({"id": id, "element": element, "on": "tie", "said": said});
        }
        let there = json!({"steps": steps, "at": at});
        json!({"id": id, "element": element, "on": "tie", "from": there, "to": there, "said": said})
    };
    let halves = [half(format!("{n}a"), a, &b.0), half(format!("{n}b"), b, &a.0)];
    let said = format!("{} {}", halves[0], halves[1]);
    nearer.adjusted.extend(halves.into_iter().map(|half| serde_json::from_value(half).unwrap()));
    said
}

#[test]
fn what_is_said_of_places_and_within_elements_is_followed_as_if_all_were_made_from_the_start() {
    const WAYS: usize = 10;
    let slept = throws(6_364_136_223, WAYS, |turn, mut dice, which, alone| {
        let mut slept = 0;
        let (mut doc, mut design) = match which {
            0 => (book_of(5), small(220.0, 300.0, json!({"text-after-heading-1": {"dropLines": 2}}))),
            1 => (book_of(5), with_boxes(0)),
            2 => (book_of(5), with_boxes(6)),
            3 => divided(0),
            5 => (book_for(16, 5), with_boxes(16)),
            6 => (book_of(5), with_boxes(12)),
            7 => (book_of(5), with_boxes(13)),
            8 => (book_of(5), with_boxes(22)),
            9 => (book_of(5), with_boxes(23)),
            _ => (book_of(4), {
                let mut design = small(220.0, 300.0, json!({"heading-1": {"begins": "right"}}));
                say(&mut design, json!({"even": true, "grid": 14}));
                design
            }),
        };
        on_one_line(&mut design, which + turn);
        noted_by_page(&mut design, which + turn);
        // Throws of their own, so that the other changes are those they were.
        let mut numbers = Dice(dice.0 ^ 0x7777);
        number(&mut doc, &mut design, &mut numbers);
        let mut nearer = Nearer::default();
        let read = |doc: &Document, nearer: &Nearer| {
            read_whole(doc, &design, nearer, STYLE, Some(own_pictures().0.path().into()))
        };
        let mut book = Book::new(read(&doc, &nearer), design.clone());
        let mut stamps = Stamps::default();
        let mut drawn = Dice(dice.0 ^ 0x3333);
        let (mut again, mut all) = (0, 0);
        for n in 0..90 {
            stamps.hold(&book, &mut drawn);
            let numbered = if numbers.next(3) == 0 { change_numbers(&mut doc, &mut numbers) } else { "" };
            let what = match dice.next(6) {
                0 => change(&mut doc, &mut dice).to_owned(),
                4 => change_leads(&mut doc, &mut dice).to_owned(),
                1 if which < 3 => change_pictures(&mut doc, &mut dice).to_owned(),
                5 if which < 3 => change_tables(&mut doc, &mut dice).to_owned(),
                _ => adjust(&mut nearer, &book, &mut dice, n),
            };
            if alone {
                eprintln!("{n}: {what}, {numbered}");
            }
            let read = read(&doc, &nearer);
            let fresh = Book::new(read.clone(), design.clone());
            let made = book.follow(read);
            let here = format!("{turn}.{which}, {n}: {what}: {made:?}");
            let facts = |p: &Page| (p.number, p.from.clone(), p.next.clone(), p.on, p.margins.map(f64::to_bits));
            for (a, b) in book.pages.iter().zip(&fresh.pages) {
                assert_eq!(facts(a), facts(b), "{here}");
            }
            assert_eq!(told(&book, &[]), told(&fresh, &[]), "{here}");
            nothing_is_lost(&book.flow, &book.pages);
            if n % 15 == 14 {
                maps_are_right(&doc, &book);
            }
            slept += told(&book, &[]).asleep.len();
            again += made.len();
            all += book.pages.len();
        }
        eprintln!("{turn}.{which}: {again} of {all} pages were made, {} things said at last", nearer.adjusted.len());
        slept
    });
    eprintln!("{} times something slept", slept.iter().sum::<usize>());
}

#[test]
fn the_first_note_of_a_document_changes_no_other_page() {
    // Something in the way at the foot that leaves nothing beside it, round and square.
    for shape in ["round", "square"] {
        // Of notes alone: the last pages, where the document would end with lines alone, are made to end
        // otherwise as a note before them moves the text, which is not what this holds.
        let mut design = small(220.0, 300.0, json!({"text": {"endLines": 1}}));
        let low = json!({"carries": "nothing", "shape": shape, "order": 1, "away": 4, "foot": 30, "inner": -20, "width": 260, "height": 90});
        say(&mut design, json!({"boxes": {"low": low}}));
        let mut doc = crate::read::reading_tests::of((0..30).map(|n| prose(40 + n * 3, n)).collect());
        let mut book = made(&doc, &design);
        for at in [25, 3, 4, 14] {
            let Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[at] else { unreachable!() };
            content.push(note(12, at));
            let remade = book.follow(read_in(&doc, &design, STYLE));
            assert!(book.pages == pages(&book.flow, &design), "{shape} {at}");
            assert!(remade.len() < book.pages.len(), "{shape} {at}: {remade:?}");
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
    assert!(book.follow(read_in(&doc, &design, STYLE)).is_empty());
    assert_eq!(book.pages, before);
    // The whole taken out, and put back.
    let none = Document { sections: Vec::new(), ..doc.clone() };
    book.follow(read_in(&none, &design, STYLE));
    assert_eq!(book.pages.len(), 1);
    book.follow(read_in(&doc, &design, STYLE));
    assert_eq!(book.pages, before);
}

/// What stands in a box on a page after all of the text is written in, while the last chapter, which has pages of its own,
/// ends before that page: the end of the chapter says what waits for the page.
#[test]
fn a_text_in_a_box_after_all_chapters_follows_what_is_written_before_its_first_words() {
    let end = json!({"boxes": {"text": null, "x": {"carries": {"element": "x"}}}});
    let mut design = small(220.0, 300.0, json!({}));
    // The page after them faces none that is of the chapter, with which it would be made.
    design.single = true;
    design.pages.extend([("end".into(), end.as_object().cloned().unwrap()), ("opening".into(), Default::default())]);
    let uses = json!({
        "all": {"page": {"design": "text", "repeats": "one"}, "then": [{"design": "end", "repeats": "not"}]},
        "level-1": {"page": "opening", "then": ["text"]}
    });
    design.uses = serde_json::from_value(uses).unwrap();
    let mut doc = chapters(2);
    doc.sections.insert(1, section("x", 1, "Aside", vec![prose(30, 1), prose(20, 2)]));
    let mut book = made(&doc, &design);
    assert_eq!(book.pages.last().unwrap().design.as_deref(), Some("end"));
    for n in 0..3 {
        match n {
            0 => doc.sections[1].blocks.insert(0, prose(12, 5)),
            1 => doc.sections[0].blocks.insert(0, prose(12, 6)),
            _ => _ = doc.sections[1].blocks.remove(0),
        }
        let made_again = book.follow(read_in(&doc, &design, STYLE));
        let from_start = pages(&book.flow, &design);
        let differ = book.pages.iter().zip(&from_start).find(|(a, b)| a != b).map(|(a, _)| a.number);
        assert_eq!((differ, book.pages.len()), (None, from_start.len()), "{n}: {made_again:?}");
        nothing_is_lost(&book.flow, &book.pages);
    }
}

/// Changes in a book of five hundred pages, and how long each takes. Run it
/// with the engine optimized to know what a writer would wait, and with
/// `GLAUKOPIS_CHANGES=200` for more than a few.
#[test]
fn a_long_book_follows_what_is_written() {
    let Some((mut doc, design)) = gibbon() else { return };
    // With a contents, whose numbers are put in when all pages are made.
    doc.parts.push(made_part("contents"));
    for (by_chapter, of) in [(1, NotePlace::Foot), (0, NotePlace::Foot), (1, NotePlace::End)] {
        let mut design = design.clone();
        (design.notes.again, design.notes.at) = (by_chapter.into(), of);
        let read = read_in(&doc, &design, STYLE);
        let begun = Instant::now();
        let flow = Flow::new(read);
        let measured = begun.elapsed();
        let all = pages(&flow, &design);
        eprintln!("{} pages: letters {measured:?}, pages {:?}", all.len(), begun.elapsed() - measured);
        let again = Instant::now();
        let twice = pages(&flow, &design);
        eprintln!("once more {:?} {}", again.elapsed(), twice.len());
        let begun = Instant::now();
        let said = running::of(&flow, &twice, &design);
        eprintln!("what pages say of themselves {:?}, {} numbers with it", begun.elapsed(), said[0].numbers.count());
        drop((flow, all));
        let mut book = made(&doc, &design);
        let mut dice = Dice(99);
        let mut took: Vec<(Duration, Duration, usize, &str)> = Vec::new();
        let mut doc = doc.clone();
        let times = std::env::var("GLAUKOPIS_CHANGES").ok().and_then(|n| n.parse().ok()).unwrap_or(12);
        for n in 0..times {
            let what = change(&mut doc, &mut dice);
            let begun = Instant::now();
            let read = read_in(&doc, &design, STYLE);
            let reading = begun.elapsed();
            let made = book.follow(read);
            took.push((reading, begun.elapsed() - reading, made.len(), what));
            if n % 6 == 0 {
                assert!(book.pages == pages(&book.flow, &design), "{n}: {what}");
            }
        }
        look_at(&book.flow, &book.pages, &design, &format!("long-{by_chapter}-{of:?}"));
        took.sort_by_key(|t| t.1);
        let at = |part: usize| took[(took.len() - 1) * part / 100];
        eprintln!(
            "notes counted {by_chapter} {of:?}: half {:?}, nine of ten {:?}, worst {:?}",
            at(50),
            at(90),
            at(100)
        );
    }
}

#[test]
fn a_stamp_is_another_where_what_a_page_says_of_itself_is_and_the_same_where_it_has_only_moved() {
    let mut design = small(220.0, 300.0, json!({"heading-1": {"begins": "page"}}));
    let head = shows("title", json!({"top": -20}));
    design.pages.insert("opening".into(), json!({"boxes": {"head": head}}).as_object().cloned().unwrap());
    design.uses.insert("level-1".into(), serde_json::from_value(json!({"page": "opening"})).unwrap());
    let stamps = |book: &Book| told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    let mut doc = with_boxed(&chapters(4), &[("title", "{title}")]);
    doc.title = vec![text("A title")];
    let mut book = made(&doc, &design);
    let before = stamps(&book);
    let opens: Vec<bool> = book.pages.iter().map(|page| page.opens).collect();
    assert!(opens.iter().filter(|opens| **opens).count() > 1 && opens.contains(&false));
    // Another title is seen on the pages that say it, and on no other.
    doc.title = vec![text("Another title")];
    let again = book.follow(read_in(&doc, &design, STYLE));
    // Those at the end alone are made again, since what boxes show stands after all of the text in the row.
    assert!(again.len() < 5 && again.iter().all(|&n| n + 5 > opens.len()), "{again:?} of {opens:?}");
    let after = stamps(&book);
    for (n, opens) in opens.iter().enumerate() {
        assert_eq!(before[n] != after[n], *opens, "{}", n + 1);
    }
    // A chapter before them moves them, which is seen only where their numbers are printed.
    let without = json!({"boxes": {"number": null}});
    // Those with a header are drawn again, since what that says is set by what the page has over it.
    let headers = opens.iter().filter(|opens| **opens).count();
    for (numbered, same) in [(true, 0), (false, before.len() - headers)] {
        if !numbered {
            say(&mut design, without.clone());
        }
        let mut book = made(&doc, &design);
        let before = stamps(&book);
        let mut doc = doc.clone();
        doc.sections.insert(0, section("new", 1, "A chapter before", vec![prose(30, 1)]));
        book.follow(read_in(&doc, &design, STYLE));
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
    let read = read_in(&doc, &other, STYLE);
    let after = Book::after(read, other.clone(), Some(&before));
    let new = made(&doc, &other);
    assert!(after.pages == new.pages && after.running == new.running);
    assert_eq!(told(&after, &[]), told(&new, &[]));
}

#[test]
fn the_font_of_formulas_is_changed_as_if_they_were_made_in_it_and_is_told_with_the_others() {
    let mut doc = chapters(2);
    with_formulas(&mut doc, &mut Dice(7));
    let design = |family: &str| {
        let mut design = small(220.0, 300.0, json!({}));
        design.fonts.insert("formula".into(), family.into());
        design
    };
    let drawn = |book: &Book| {
        let each = book.pages.iter().zip(&book.running).map(|(page, running)| svg(&book.flow, page, running));
        each.collect::<Vec<String>>()
    };
    let usual = "New Computer Modern Math";
    let before = made(&doc, &design(usual));
    for (family, set_in) in [("STIX Two Math", "STIX Two Math"), ("No Such Font", usual), ("Andika", usual)] {
        let after = Book::after(read_in(&doc, &design(family), STYLE), design(family), Some(&before));
        let new = made(&doc, &design(family));
        assert!(after.pages == new.pages && after.running == new.running, "{family}");
        assert_eq!(drawn(&after) == drawn(&before), set_in == usual, "{family}");
        let told = told(&after, &[]);
        assert_eq!(told, crate::tell::told::told(&new, &[]), "{family}");
        assert!(told.fonts.iter().any(|font| font.family == set_in), "{:?}", told.fonts);
        let gone = Trouble::Font { family: family.into(), instead: usual.into() };
        assert_eq!(told.trouble.contains(&gone), family != set_in, "{family}: {:?}", told.trouble);
        assert_eq!(told.fonts.iter().any(|font| font.family == family), family == set_in, "{:?}", told.fonts);
    }
}

#[test]
fn what_the_writer_is_to_know_of_is_told_with_its_page() {
    let figure = || shot(60, None, None, "It is said.");
    let mut doc = crate::read::reading_tests::of(vec![prose(200, 0), prose(200, 3), figure()]);
    let row = Block::Row { items: vec![figure(), figure()] };
    doc.sections.push(section("Aside", 2, "", vec![prose(200, 1), row]));
    let cited = glaukopis_document::fixtures::cite("gone", None);
    doc.sections.push(section("e2", 1, "Last", vec![Block::paragraph(vec![text("As "), cited, text(" said.")])]));
    let doc = with_boxed(&doc, &[("number", "– {page} –")]);
    let mut design = small(220.0, 300.0, json!({}));
    let aside = json!({"carries": {"element": "Aside"}, "outer": -88, "width": 80, "top": 0, "height": 60});
    say(
        &mut design,
        json!({"outer": 100, "width": 340, "boxes": {"note": aside, "number": shows("number", json!({"foot": -15}))}}),
    );
    let use_of = json!({"page": "text", "then": ["plain"]});
    design.pages.insert("plain".into(), json!({"boxes": {"note": null}}).as_object().cloned().unwrap());
    design.uses.insert("level-1".into(), serde_json::from_value(use_of).unwrap());
    design.numbering.insert("all".into(), serde_json::from_value(json!({"written": "i"})).unwrap());
    let book = made(&doc, &design);
    let told = told(&book, &["Something else.".into()]);
    let mut kinds = Vec::new();
    for trouble in &told.trouble {
        kinds.push(match trouble {
            Trouble::Picture { page, place, .. } => {
                let page = &book.pages[page - 1];
                let all = page.boxes.iter().flat_map(|b| b.holds.pieces()).flat_map(|p| &p.filled.things);
                assert!(all.filter_map(|put| book.flow.shown(put.of)).any(|item| Some(&item.place) == place.as_ref()));
                "picture"
            }
            Trouble::Over { page, name, .. } => {
                // It goes on on the first page of the next chapter, which has a box for it too, and has no room there.
                let has = |page: &Page| page.boxes.iter().any(|of| &*of.name == "note");
                assert_eq!((Some(*page), name.as_str()), (book.pages.iter().rposition(has).map(|n| n + 1), "note"));
                "over"
            }
            Trouble::Work { id } => id,
            Trouble::Said { words } => words,
            other => panic!("{other:?}"),
        });
    }
    kinds.sort_unstable();
    // The two pictures beside each other that the box has no room for are left out, and so not told of as pictures.
    assert_eq!(kinds, ["Something else.", "gone", "over", "picture"]);
    let labels: Vec<&str> = told.pages.iter().map(|page| page.label.as_str()).collect();
    assert!(labels.starts_with(&["i", "ii"]), "{labels:?}");
    // Where no page of them has a box for its number, they have none.
    design.pages.get_mut("text").unwrap().insert("boxes".into(), json!({"number": null}));
    let without = crate::tell::told::told(&made(&doc, &design), &[]);
    assert!(without.pages.iter().all(|page| page.label.is_empty()));
}

/// Formulas that the writer said may break, small and large.
const MAY_BREAK: [&str; 4] = [
    "a + b \\allowbreak = c",
    "x_1 + x_2 + x_3 + x_4 \\allowbreak = y_1 + y_2 + y_3 \\allowbreak = z_1 + z_2 \\allowbreak - \\frac{1}{2}",
    "\\sum_{i=1}^n i^2 + \\sum_{i=1}^n i \\allowbreak = \\frac{n(n+1)(2n+1)}{6} + \\frac{n(n+1)}{2}",
    "\\left( p + q \\right) \\allowbreak \\cdot \\left( r + s \\right) \\allowbreak \\cdot t \\allowbreak \\cdot u \\allowbreak \\cdot v",
];

/// Puts formulas that may break into a document by throws: in the line, and on lines of their own.
fn with_formulas(doc: &mut Document, dice: &mut Dice) {
    for n in 0..10 {
        let (section, block) = somewhere(doc, dice);
        let tex = MAY_BREAK[dice.next(MAY_BREAK.len())].to_owned();
        let blocks = &mut doc.sections[section].blocks;
        if n % 3 == 2 {
            blocks.insert(block + 1, Block::Equation { id: format!("q{n}"), tex, align: None });
            if dice.next(2) == 0 {
                blocks.insert(block + 2, kind("caption", vec![text("("), count("", "1"), text(")")]));
            }
        } else if let Block::Paragraph { content, .. } = &mut blocks[block] {
            content.extend([text(" so that "), Inline::math(tex), text(" holds")]);
        }
    }
}

/// A formula in the line is broken only where it has no room whole in any line of its paragraph, and one on a line
/// of its own only where it has none there.
fn broken_only_where_there_is_no_room(book: &Book) {
    let mut rooms: HashMap<usize, f64> = HashMap::new();
    let mut lines: Vec<(usize, super::lines::Line)> = Vec::new();
    for at in source::all_put(&book.pages) {
        match &at.put.what {
            Stands::Line(line) if matches!(at.put.of, Of::Item(_)) => {
                let item = at.put.of.item();
                let room = rooms.entry(item).or_default();
                *room = room.max(line.room.width);
                lines.push((item, *line));
            }
            Stands::Whole { scale, broken: Some(width) } => {
                let (whole, frame) = (book.flow.whole(at.put.of).unwrap(), book.flow.whole_as(at.put.of, Some(*width)));
                let frame = frame.unwrap();
                assert!(
                    frame.width() < whole.width() && frame.height() > whole.height(),
                    "broken in {width}: whole {:?} by {:?}, broken {:?} by {:?}",
                    whole.width(),
                    whole.height(),
                    frame.width(),
                    frame.height()
                );
                assert!(
                    // Made smaller, it is as wide as its room, which rounding may make a little more.
                    *scale > 0.99 || frame.width().to_pt() * scale < *width + 1e-6,
                    "broken in {width}, made {scale} as large: {:?} wide",
                    frame.width()
                );
            }
            _ => {}
        }
    }
    for (item, room) in rooms {
        let Some(text) = book.flow.text(Of::Item(item)) else { continue };
        for range in &text.ready.places.close {
            let things = text.ready.things.range(range.clone());
            let wide: f64 = things.map(|(_, thing)| thing.frame.width().to_pt()).sum();
            let on: Vec<_> =
                lines.iter().filter(|(i, l)| *i == item && l.start < range.end && range.start < l.end).collect();
            if wide <= room && !on.is_empty() {
                assert_eq!(on.len(), 1, "a formula {wide} wide broken in lines {room} wide");
            }
        }
    }
}

/// Every letter of the text is on the pages, once, in its order, through all columns.
fn every_letter_once(book: &Book) {
    let mut come: HashMap<usize, usize> = HashMap::new();
    for at in source::all_put(&book.pages) {
        let (Stands::Line(line), Of::Item(item)) = (&at.put.what, at.put.of) else { continue };
        let text = &book.flow.text(Of::Item(item)).unwrap().ready.text;
        let from = come.entry(item).or_default();
        assert!(text[*from..line.start].trim().is_empty(), "{:?} is lost on {}", &text[*from..line.start], at.page + 1);
        *from = line.next;
    }
    for item in 0..book.flow.read.items.len() {
        let Some(text) = book.flow.text(Of::Item(item)) else { continue };
        assert_eq!(come.get(&item).copied().unwrap_or(0), text.ready.text.len(), "{}", text.ready.text);
    }
}

#[test]
fn formulas_that_may_break_are_broken_only_where_they_have_no_room_in_boxes_of_many_widths() {
    for mut dice in turns(31_415_926_535_897) {
        for _ in 0..5 {
            let width = 110.0 + dice.next(380) as f64;
            let mut doc = chapters(2);
            with_formulas(&mut doc, &mut dice);
            let mut design = small(width, 260.0 + dice.next(200) as f64, json!({}));
            // `sound` reads the first column of a page alone: what is in the others would be lost to it.
            let columns = dice.next(2) == 0;
            if columns {
                say(&mut design, json!({"boxes": {"text": {"columns": 2, "gap": 12}}}));
            }
            let mut book = made(&doc, &design);
            broken_only_where_there_is_no_room(&book);
            for n in 0..6 {
                let what = change(&mut doc, &mut dice);
                let read = read_in(&doc, &design, STYLE);
                let start = Flow::new(read.clone());
                book.follow(read);
                let from_start = pages(&start, &design);
                assert_eq!(book.pages.len(), from_start.len(), "{width}: {n}: {what}");
                for (a, b) in book.pages.iter().zip(&from_start) {
                    assert!(a == b, "{width}: {n}: {what}: page {}", a.number);
                }
                broken_only_where_there_is_no_room(&book);
            }
            every_letter_once(&book);
            if !columns {
                sound(&book.flow, &book.pages);
            }
        }
    }
}
