//! Of the numbers of numberings: beside the lines, over them and in them.

use serde_json::{Value, json};

use super::along::placed;
use super::book::Book;
use super::flow::{Of, Stands};
use super::flow_tests::{lines_of, prose, put, say, small};
use super::lines::{Bit, Line};
use crate::page_tests::{STYLE, nothing_is_lost};
use crate::read::design::Design;
use crate::read::reading::What;
use crate::read::reading_tests::{number_by, of, read_in, section, shows, with_number};
use crate::tell::drawing::svg;
use crate::tell::map::{MapNumber, map};
use crate::tell::map_tests::{looks_are_told, maps_are_right};
use crate::tell::told::stamp_of;
use glaukopis_document::fixtures::{kind, lines, mark, marked, para, placed as at_place, text};
use glaukopis_document::numberings::NumberPosition;
use glaukopis_document::{Block, BreakKind, Document, Inline, NotePlace, RefForm, Section};

/// A design with a numbering `n` that says this.
fn numbered(mut design: Design, said: Value) -> Design {
    number_by(&mut design, "n", said);
    design
}

fn made(doc: &Document, design: &Design) -> Book {
    let book = Book::new(read_in(doc, design, STYLE), design.clone());
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(doc, &book);
    looks_are_told(&book);
    book
}

/// What is printed beside the lines in the first column of a page and over them: the words, from where to where they
/// stand, and on what base.
fn beside(book: &Book, n: usize) -> Vec<(String, f64, f64, f64)> {
    let all = put(&book.pages[n]).iter().flat_map(|put| placed(&book.flow, &book.running[n], put));
    let printed = all.filter(|of| of.one.number.printed.is_some());
    printed.map(|of| (of.words().to_owned(), of.x, of.x + of.width, of.y)).collect()
}

fn words(all: &[(String, f64, f64, f64)]) -> Vec<&str> {
    all.iter().map(|of| of.0.as_str()).collect()
}

/// A line of a page as it is printed, with what only the pages know said in it.
fn printed(book: &Book, n: usize, of: Of) -> Vec<String> {
    let lines = put(&book.pages[n]).iter().filter(|put| put.of == of);
    let printed = lines.filter_map(|put| {
        let Stands::Line(line) = &put.what else { return None };
        let as_read = || book.flow.text(of).map(|text| text.ready.text[line.start..line.end].to_owned());
        let said = book.running[n].put_in(&book.flow, of, line, "text");
        said.map(|(said, line)| said.ready.text[line.start..line.end].to_owned()).or_else(as_read)
    });
    printed.collect()
}

/// Every number that the map of a page has.
fn told(book: &Book, n: usize) -> Vec<MapNumber> {
    map(book, n).boxes.into_iter().flat_map(|of| of.things).flat_map(|thing| thing.numbers).collect()
}

fn near(one: f64, other: f64) -> bool {
    (one - other).abs() < 0.01
}

#[test]
fn a_number_stands_in_any_margin_in_the_text_or_over_its_line() {
    let doc = of((0..14).map(|n| prose(30, n)).collect());
    let of_position = |position: &str| {
        let said = json!({"numbers": "paragraphs", "position": position, "distance": 5});
        made(&doc, &numbered(small(200.0, 180.0, json!({"text": {"before": 0}})), said))
    };
    let plain = made(&doc, &small(200.0, 180.0, json!({"text": {"before": 0}})));
    for position in ["left", "right", "inner", "outer"] {
        let book = of_position(position);
        // Where the lines and the pages end is as if there were no numbers.
        assert!(book.pages.len() > 3 && book.pages.len() == plain.pages.len());
        let mut nth = 0;
        for (n, (page, without)) in book.pages.iter().zip(&plain.pages).enumerate() {
            assert_eq!(lines_of(page), lines_of(without));
            let there = beside(&book, n);
            let first = lines_of(page)
                .into_iter()
                .filter(|(item, _, line)| line.start == 0 && !book.flow.read.items[*item].opens);
            let first: Vec<f64> = first.map(|(_, y, _)| y).collect();
            assert_eq!(there.iter().map(|of| of.3).collect::<Vec<_>>(), first);
            let at_left = match position {
                "left" => true,
                "right" => false,
                // The first page is a right one.
                _ => (position == "inner") == (n % 2 == 0),
            };
            for (words, from, to, _) in there {
                nth += 1;
                assert_eq!(words, nth.to_string());
                assert!(if at_left { near(to, -5.0) } else { near(from, 205.0) }, "{position} {n}: {from} {to}");
            }
        }
        assert_eq!(nth, 14);
    }
    // In the text it stands before the first word, with which it is on one line.
    let book = of_position("text");
    assert!(book.flow.text(Of::Item(3)).unwrap().ready.text.starts_with("3"));
    assert!(beside(&book, 0).is_empty());
    let there = told(&book, 0);
    let [first, ..] = &there[..] else { panic!() };
    assert_eq!((first.label.as_deref(), first.position, first.line), (Some("1"), NumberPosition::Text, 0));
    // Its room is as high as its own letters, which are raised.
    let line = map(&book, 0).boxes.iter().flat_map(|of| &of.things).find(|of| !of.numbers.is_empty()).unwrap().clone();
    let line = &line.lines.unwrap()[0];
    assert!(first.height < line.height * 0.8 && first.y + first.height < line.base, "{first:?} {line:?}");
    // Over its line it has room of its own, also at the top of a page, and goes with the line.
    let book = of_position("above");
    assert!(book.pages.len() > plain.pages.len());
    let mut nth = 0;
    for (n, page) in book.pages.iter().enumerate() {
        for (words, from, _, y) in beside(&book, n) {
            nth += 1;
            assert_eq!((words, from), (nth.to_string(), 0.0));
            let its = lines_of(page).into_iter().find(|(_, base, _)| *base > y).unwrap();
            assert!(its.2.start == 0 && its.1 - y > 6.0 && y > 4.0, "{y} {its:?}");
        }
    }
    assert_eq!(nth, 14);
}

#[test]
fn the_numbers_of_two_numberings_stand_each_in_a_place_of_its_own() {
    let said = "It is only when the day is ending that the owl begins to fly, and nobody has seen it go before that.";
    let doc = of(vec![prose(20, 1), kind("quote", vec![text(said)]), prose(20, 3)]);
    let quote = json!({"indentStart": 30, "indentEnd": 12});
    let mut design = small(200.0, 400.0, json!({"quote": quote}));
    number_by(&mut design, "a", json!({"order": 0, "numbers": "paragraphs", "distance": 20}));
    let near_it = json!({"order": 1, "numbers": "page-lines", "every": 2, "distance": 4, "fromParagraph": true});
    number_by(&mut design, "b", near_it);
    let book = made(&doc, &design);
    let all = beside(&book, 0);
    let (paragraphs, by_line): (Vec<_>, Vec<_>) = all.into_iter().partition(|of| near(of.2, -20.0));
    assert_eq!(words(&paragraphs), ["1", "2", "3"]);
    let lines = lines_of(&book.pages[0]);
    let lines: Vec<_> = lines.iter().filter(|line| !book.flow.read.items[line.0].opens).collect();
    assert_eq!(by_line.len(), lines.len() / 2);
    for (n, (words, _, to, y)) in by_line.iter().enumerate() {
        let line = lines[n * 2 + 1];
        assert_eq!((words, *y), (&(n * 2 + 2).to_string(), line.1));
        let of_quote = book.flow.read.items[line.0].style == "quote";
        assert!(near(*to, if of_quote { 26.0 } else { -4.0 }), "{to}");
    }
}

/// Where nothing is said of how far out they stand, none is printed on another.
#[test]
fn numbers_of_two_numberings_that_meet_at_a_line_stand_clear_of_each_other() {
    let verse = |words: [&'static str; 2]| lines("line", words.map(|words| (None, words)).to_vec());
    let doc = of(vec![verse(["one", "two"]), verse(["three", "four"])]);
    for position in ["left", "right"] {
        let design = |far: Value| {
            let plain = small(200.0, 400.0, json!({}));
            let mut design = numbered(plain, json!({"numbers": "lines", "every": 1, "position": position}));
            let mut said = json!({"numbers": "paragraphs", "text": "§ %n", "position": position});
            if !far.is_null() {
                said["distance"] = far;
            }
            number_by(&mut design, "o", said);
            design
        };
        let all = beside(&made(&doc, &design(Value::Null)), 0);
        let at = |words: &str| all.iter().find(|of| of.0 == words).unwrap_or_else(|| panic!("no {words} in {all:?}"));
        for (line, paragraph) in [("1", "§ 1"), ("3", "§ 2")] {
            let (near_by, out) = (at(line), at(paragraph));
            assert!(near(near_by.3, out.3), "{all:?}");
            assert!(if position == "left" { out.2 < near_by.1 } else { out.1 > near_by.2 }, "{all:?}");
        }
        // The lines keep their place, whatever stands farther out.
        assert!(near(at("1").1, at("2").1) && near(at("1").2, at("3").2), "{all:?}");
        // What is said of it holds.
        let all = beside(&made(&doc, &design(json!(40.0))), 0);
        let (one, two) = (all.iter().find(|of| of.0 == "§ 1").unwrap(), all.iter().find(|of| of.0 == "1").unwrap());
        assert!(if position == "left" { two.1 - one.2 > 20.0 } else { one.1 - two.2 > 20.0 }, "{all:?}");
    }
}

#[test]
fn a_number_in_the_text_is_never_parted_from_the_word_that_it_is_of() {
    let mut said = Vec::new();
    for n in 0..40 {
        let word = ["the owl ", "of Athena ", "looked out over ", "a sleeping city "][n % 4];
        said.extend([at_place("n", &format!("{n}:{}", n * 7)), text(word)]);
    }
    let doc = of(vec![para(said)]);
    for width in 0..30 {
        let design = numbered(small(60.0 + 4.0 * f64::from(width), 900.0, json!({})), json!({"numbers": "places"}));
        let book = made(&doc, &design);
        let ready = book.flow.text(Of::Item(1)).unwrap().ready.clone();
        assert_eq!(ready.numbers.len(), 40);
        for (_, _, line) in lines_of(&book.pages[0]).iter().filter(|line| line.0 == 1) {
            let ends = ready.numbers.iter().any(|of| of.range.start < line.end && of.range.end >= line.end);
            assert!(!ends, "{line:?}");
        }
    }
}

/// The large first letters on the first page, with what is small before them: their words, and of each run of them how far
/// in it stands, how far under the first of the lines, and how large it is.
fn large(book: &Book) -> (String, Vec<(f64, f64, f64)>) {
    let all = put(&book.pages[0]);
    let at = all.iter().find(|put| matches!(put.what, Stands::Initial { .. })).expect("no large first letter");
    let line = lines_of(&book.pages[0]).into_iter().find(|line| Of::Item(line.0) == at.of).unwrap();
    let letters = &book.flow.initial(at.of).unwrap().letters;
    let bits = letters.set.set(&letters.line).bits.into_iter().filter_map(|bit| match bit {
        Bit::Text { x, y, item } => Some((at.x + x, at.y + y - line.1, item.size.to_pt())),
        _ => None,
    });
    (letters.set.ready.text.clone(), bits.collect())
}

#[test]
fn a_number_stands_small_before_a_large_first_letter_and_is_never_made_one_itself() {
    let doc = of(vec![prose(60, 1), prose(30, 2)]);
    let said = json!({"numbers": "paragraphs", "position": "text"});
    let of_lines = |lines: u32| small(240.0, 400.0, json!({"text-after-heading-1": {"dropLines": lines}}));
    let plain = made(&doc, &of_lines(3));
    let (book, without) = (made(&doc, &numbered(of_lines(3), said.clone())), made(&doc, &numbered(of_lines(0), said)));
    let ((letter, alone), (both, bits)) = (large(&plain), large(&book));
    assert_eq!(both, format!("1{letter}"));
    let (&[number, first], &[usual]) = (&bits[..], &alone[..]) else { panic!("{bits:?} and {alone:?}") };
    // The letter is as large as it is without the number, and stands after it.
    assert!(near(first.2, usual.2) && near(first.1, usual.1) && first.0 > usual.0 + 2.0, "{first:?} for {usual:?}");
    // The number is where it is before any word: raised over the first line, and so the map tells it.
    let look = book.flow.read.items.iter().find_map(|item| match &item.what {
        What::Text(text) => text.ready.signs.first().map(|sign| sign.look.clone()),
        _ => None,
    });
    let look = look.unwrap();
    assert!(near(number.1, -look.raise * look.size) && near(number.2, look.size) && number.2 < 8.0, "{number:?}");
    let of_first = |book: &Book| told(book, 0).into_iter().find(|one| one.label.as_deref() == Some("1")).unwrap();
    let (there, usual) = (of_first(&book), of_first(&without));
    assert_eq!((there.line, there.y, there.height), (usual.line, usual.y, usual.height));
    assert!((there.x - usual.x).abs() < 1.0 && (there.width - usual.width).abs() < 1.0, "{there:?} for {usual:?}");
}

#[test]
fn a_large_first_letter_is_made_also_where_a_space_stands_before_it_after_a_number_or_in_that() {
    let words = "The owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements \
        escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly.";
    let of_lines = |lines: u32| small(240.0, 400.0, json!({"text-after-heading-1": {"dropLines": lines}}));
    let of_words = |content: Vec<Inline>, lines: u32, printed: &str| {
        let said = json!({"numbers": "places", "text": printed});
        made(&of(vec![para(content), prose(30, 2)]), &numbered(of_lines(lines), said))
    };
    let after = |before: &str| vec![at_place("n", "16"), text(&format!("{before}{words}"))];
    let sixteen = |book: &Book| told(book, 0).into_iter().find(|one| one.label.as_deref() == Some("16")).unwrap();
    let (_, alone) = large(&of_words(vec![text(words)], 3, "%n"));
    let (letters, close) = large(&of_words(after(""), 3, "%n"));
    let (&[usual], &[number, first]) = (&alone[..], &close[..]) else { panic!("{alone:?} and {close:?}") };
    assert_eq!(letters, "16T");
    let quoted = vec![at_place("n", "16"), text(&format!(" “{words}"))];
    let two = vec![at_place("n", "15"), text(" "), at_place("n", "16"), text(&format!(" {words}"))];
    for (content, printed, is) in
        [(after(" "), "%n", "16 T"), (after(""), "§ %n", "§ 16T"), (quoted, "%n", "16 “T"), (two, "%n", "15 16 T")]
    {
        let (book, without) = (of_words(content.clone(), 3, printed), of_words(content, 0, printed));
        let (letters, bits) = large(&book);
        assert_eq!(letters, is);
        // The letter is as large as it is without the number. All that stands before it is as small as the number is before
        // any word, and so is the space.
        let (letter, before) = bits.split_last().unwrap();
        assert!(near(letter.2, usual.2) && near(letter.1, usual.1), "{is}: {letter:?} for {usual:?}");
        assert!(!before.is_empty() && before.iter().all(|bit| bit.2 < 11.0), "{is}: {bits:?}");
        assert!(before.iter().any(|bit| near(bit.1, number.1) && near(bit.2, number.2)), "{is}: {bits:?}");
        if is == "16 T" {
            assert!((1.0..6.0).contains(&(letter.0 - first.0)), "{letter:?} after {first:?}");
        }
        // The number is told where it is before any word.
        let (there, usual) = (sixteen(&book), sixteen(&without));
        assert_eq!((there.line, there.y, there.height), (usual.line, usual.y, usual.height), "{is}");
        assert!((there.x - usual.x).abs() < 1.0 && (there.width - usual.width).abs() < 1.0, "{there:?} for {usual:?}");
    }
}

#[test]
fn a_text_that_is_the_same_on_every_page_is_drawn_again_where_a_number_beside_it_comes_to_another_line() {
    let words = "The owls that were counted here are those that were seen by all who came to the wood at night";
    let of_place = |at: usize| {
        let mut doc = with_number(&of((0..6).map(|n| prose(60, n)).collect()));
        let (before, after) = words.split_at(at);
        doc.sections.push(section("head", 1, "", vec![para(vec![text(before), Inline::place("n"), text(after)])]));
        let mut design = numbered(small(200.0, 200.0, json!({})), json!({"numbers": "places", "position": "left"}));
        let shown = json!({"carries": {"element": "head"}, "same": true, "top": -60, "height": 50, "heading": false});
        say(&mut design, json!({"top": 80, "boxes": {"head": shown}}));
        made(&doc, &design)
    };
    let (first, second) = (of_place(4), of_place(words.len() - 5));
    assert!(first.pages.len() > 1 && first.pages.len() == second.pages.len());
    for n in 0..first.pages.len() {
        let drawn = |book: &Book| format!("{:?}", svg(&book.flow, &book.pages[n], &book.running[n]));
        assert_ne!(drawn(&first), drawn(&second));
        assert_ne!(stamp_of(&first, n), stamp_of(&second, n));
    }
}

#[test]
fn a_count_begins_again_on_each_page_wherever_its_numbers_stand() {
    let doc = of((0..14).map(|n| prose(30, n)).collect());
    for position in ["left", "text", "above"] {
        let said = json!({"numbers": "paragraphs", "again": "page", "position": position});
        let book = made(&doc, &numbered(small(200.0, 180.0, json!({"text": {"before": 0}})), said));
        for (n, page) in book.pages.iter().enumerate() {
            let first = |(item, _, line): &(usize, f64, super::lines::Line)| {
                (line.start == 0 && !book.flow.read.items[*item].opens).then_some(*item)
            };
            let begun: Vec<usize> = lines_of(page).iter().filter_map(first).collect();
            let expected: Vec<String> = (1..=begun.len()).map(|n| n.to_string()).collect();
            if position == "text" {
                for (item, number) in begun.into_iter().zip(&expected) {
                    let line = &printed(&book, n, Of::Item(item))[0];
                    let word: String = line.chars().take_while(char::is_ascii_digit).collect();
                    assert_eq!(word, *number, "{line}");
                }
            } else {
                assert_eq!(words(&beside(&book, n)), expected);
            }
        }
    }
}

#[test]
fn the_lines_of_the_page_are_counted_as_they_fall() {
    let one = json!({"numbers": "page-lines", "every": 1, "position": "left"});
    // Through all pages, after one that is broken, without the name of the element, which is no line of its text.
    let doc = of(vec![prose(90, 1), Block::Break { what: BreakKind::Page }, prose(60, 2)]);
    let book = made(&doc, &numbered(small(200.0, 400.0, json!({})), one.clone()));
    let all: Vec<String> = (0..2).flat_map(|n| beside(&book, n)).map(|of| of.0).collect();
    let lines = book.pages.iter().flat_map(lines_of).filter(|line| !book.flow.read.items[line.0].opens).count();
    assert_eq!(all, (1..=lines).map(|n| n.to_string()).collect::<Vec<_>>());
    // Two texts beside each other are each counted by itself, and what comes after goes on from what was before them.
    let two = Block::Parallel { left: vec![prose(50, 1)], right: vec![prose(35, 2)] };
    let doc = of(vec![prose(30, 3), two, prose(30, 4)]);
    let book = made(&doc, &numbered(small(300.0, 400.0, json!({})), one));
    let there = beside(&book, 0);
    let (right, left): (Vec<_>, Vec<_>) = there.iter().cloned().partition(|of| of.2 > 0.0);
    let many = |item: usize| lines_of(&book.pages[0]).iter().filter(|line| line.0 == item).count();
    let (first, at_left, at_right, last) = (many(1), many(2), many(3), many(4));
    let expected = (1..=first).chain(1..=at_left).chain(first + 1..=first + last);
    assert!(at_right > 2 && at_left > at_right);
    assert_eq!(words(&left), expected.map(|n| n.to_string()).collect::<Vec<_>>());
    assert_eq!(words(&right), (1..=at_right).map(|n| n.to_string()).collect::<Vec<_>>());
}

#[test]
fn a_line_that_begins_within_one_thing_of_the_text_is_counted_as_any_other() {
    let one = json!({"numbers": "page-lines", "every": 1, "position": "left"});
    // Words that point to an element by its name are one thing of the writer's text, and go over several lines here: all
    // of these but the first begin with the same letter of that text.
    let long = "A name of an element that is so long that it goes over more than two whole lines of a narrow page \
        when words point to it by its name and then it still goes on for a while after that";
    let to = Inline::CrossRef { target: "e2".into(), form: RefForm::Name, numbering: None, marks: Default::default() };
    let said = vec![text("See what is said in "), to, text(" and then go on reading here for some more words.")];
    let sections = vec![section("e1", 1, "One", vec![para(said)]), section("e2", 1, long, vec![prose(10, 1)])];
    let doc = Document { language: Some("en".into()), sections, ..Default::default() };
    let book = made(&doc, &numbered(small(200.0, 400.0, json!({})), one));
    let pages = 0..book.pages.len();
    let there: Vec<_> = pages.clone().flat_map(|n| beside(&book, n).into_iter().map(move |of| (n, of))).collect();
    let is_of_text = |line: &(usize, f64, Line)| !book.flow.read.items[line.0].opens;
    let lines =
        pages.flat_map(|n| lines_of(&book.pages[n]).into_iter().filter(is_of_text).map(move |line| (n, line.1)));
    let lines: Vec<(usize, f64)> = lines.collect();
    assert!(lines.len() >= 6, "{lines:?}");
    let numbers: Vec<&str> = there.iter().map(|(_, of)| of.0.as_str()).collect();
    assert_eq!(numbers, (1..=lines.len()).map(|n| n.to_string()).collect::<Vec<_>>());
    // Each beside the line that it is of.
    assert!(there.iter().zip(&lines).all(|((page, of), (on, y))| page == on && near(of.3, *y)), "{there:?} {lines:?}");
}

#[test]
fn the_lines_of_what_the_program_makes_are_counted_and_those_of_the_notes_at_the_end_where_that_is_said() {
    let said = |n: usize| {
        let mut content = vec![text("What is said here is no more than some lines of it, and goes on for a while.")];
        content.push(Inline::Footnote { content: vec![text("A note that is at the end.")], place: None });
        section(&format!("e{n}"), 1, &format!("Chapter {n}"), vec![para(content)])
    };
    let contents = section("c", 1, "Contents", vec![]);
    let contents = Section { as_: Some("contents".into()), made: Some(Default::default()), ..contents };
    let sections = vec![contents, said(1), said(2)];
    let doc = Document { language: Some("en".into()), sections, ..Default::default() };
    for notes in [false, true] {
        let mut design = small(200.0, 400.0, json!({}));
        design.notes.at = NotePlace::End;
        let kinds = json!({ "note": notes });
        let design = numbered(design, json!({"numbers": "page-lines", "every": 1, "kinds": kinds}));
        let book = made(&doc, &design);
        let all: Vec<String> = (0..book.pages.len()).flat_map(|n| beside(&book, n)).map(|of| of.0).collect();
        let is_counted = |item: usize| {
            let item = &book.flow.read.items[item];
            !item.opens && (notes || item.note.is_none())
        };
        let lines = book.pages.iter().flat_map(lines_of).filter(|line| is_counted(line.0)).count();
        assert_eq!(all, (1..=lines).map(|n| n.to_string()).collect::<Vec<_>>());
        assert!(lines >= if notes { 8 } else { 6 }, "{lines}");
    }
}

#[test]
fn a_page_is_the_same_whether_its_numbering_is_of_the_document_or_of_its_type() {
    let said = json!({"numbers": "page-lines", "every": 3, "again": "page"});
    let mut design = small(200.0, 200.0, json!({}));
    say(&mut design, json!({"boxes": {"head": shows("page-number", json!({"top": -15}))}}));
    let doc = with_number(&of((0..8).map(|n| prose(40, n)).collect()));
    let of_type = made(&doc, &numbered(design.clone(), said.clone()));
    let mut whole = doc;
    let mut said = said;
    (said["id"], said["key"]) = ("n".into(), "whole/n".into());
    whole.numberings = serde_json::from_value(json!([said])).unwrap();
    whole.sections.iter_mut().for_each(|of| of.numbered = vec!["whole/n".into()]);
    let of_document = made(&whole, &design);
    assert!(of_type.pages.len() > 3 && beside(&of_type, 1).len() > 3);
    for n in 0..of_type.pages.len() {
        assert_eq!((beside(&of_type, n), stamp_of(&of_type, n)), (beside(&of_document, n), stamp_of(&of_document, n)));
    }
}

#[test]
fn a_note_is_called_by_the_number_that_any_numbering_has_where_it_is_to() {
    let note = |words: &str| Inline::Footnote { content: vec![text(words)], place: None };
    let verse = vec![text("Sing, goddess, the wrath"), Inline::Break, text("of Achilles son"), note("Peleides.")];
    let doc = of(vec![
        para(vec![text("Before all of it"), note("None.")]),
        para(vec![at_place("n", "3:16"), text("As it is written"), note("There.")]),
        kind("line", verse),
    ]);
    let signs = |said: Value| {
        let mut design = numbered(small(300.0, 400.0, json!({})), said);
        design.notes.called_by = Some("n".into());
        let book = made(&doc, &design);
        let page = put(&book.pages[0]);
        let mut notes: Vec<Of> = page.iter().map(|put| put.of).filter(|of| matches!(of, Of::Note { .. })).collect();
        notes.dedup();
        let sign = |of: Of| printed(&book, 0, of).concat().split('\u{a0}').next().unwrap().to_owned();
        notes.into_iter().map(sign).collect::<Vec<_>>()
    };
    // One that nothing is numbered at has its own number.
    assert_eq!(signs(json!({"numbers": "places"})), ["1", "3:16", "3:16"]);
    assert_eq!(signs(json!({"numbers": "lines"})), ["1", "2", "4"]);
    assert_eq!(signs(json!({"numbers": "paragraphs", "refers": "§ %n"})), ["§ 1", "§ 2", "§ 3"]);
    // What is typed at a place is then the number of the line of the page that has it.
    assert_eq!(signs(json!({"numbers": "page-lines"})), ["1", "3:16", "3:18"]);
}

#[test]
fn a_reference_says_the_number_that_a_place_has() {
    let there = |words: &str, id: &str| {
        let Inline::Text { text, mut marks } = marked(words, &[]) else { panic!() };
        marks.insert("target".into(), json!({ "id": id }));
        Inline::Text { text, marks }
    };
    let to = |id: &str| Inline::CrossRef {
        target: id.into(),
        form: RefForm::Numbering,
        numbering: Some("n".into()),
        marks: Default::default(),
    };
    let doc = of(vec![
        para(vec![text("See "), to("t"), text(" and "), to("e1"), text(".")]),
        prose(70, 1),
        para(vec![text("What is said of "), there("the owl", "t"), text(" there.")]),
    ]);
    let line = |said: Value| {
        let book = made(&doc, &numbered(small(200.0, 400.0, json!({})), said));
        let line = printed(&book, 0, Of::Item(1)).concat();
        let counted = lines_of(&book.pages[0]).iter().filter(|line| (1..=2).contains(&line.0)).count();
        (line, counted + 1)
    };
    assert_eq!(line(json!({"numbers": "paragraphs", "refers": "§ %n"})).0, "See § 3 and [?].");
    // That of the lines of the page is known when they have fallen.
    let (words, nth) = line(json!({"numbers": "page-lines"}));
    assert_eq!(words, format!("See {nth} and [?]."));
}

#[test]
fn the_map_has_every_line_that_a_number_can_be_said_of() {
    let not = || mark().numbered("n", json!({"counted": false})).done();
    let verse = |marked: Option<usize>| {
        let all = ["Who goes there", "in the dark", "of the night?", "A friend", "of the house."];
        let of = |(n, words): (usize, &'static str)| ((marked == Some(n)).then(not), words);
        lines("line", all.into_iter().enumerate().map(of).collect())
    };
    let said = json!({"numbers": "lines", "every": 4, "kinds": {"quote": false}});
    let doc = of(vec![verse(None), kind("quote", vec![text("aside")]), verse(Some(0))]);
    let book = made(&doc, &numbered(small(200.0, 400.0, json!({})), said));
    let all = told(&book, 0);
    let labels: Vec<Option<&str>> = all.iter().map(|of| of.label.as_deref()).collect();
    let mut expected: Vec<Option<String>> = (1..=9).map(|n: usize| Some(n.to_string())).collect();
    expected.insert(5, None);
    assert_eq!(labels, expected.iter().map(Option::as_deref).collect::<Vec<_>>());
    let printed: Vec<&str> = all.iter().filter_map(|of| of.printed.as_deref()).collect();
    assert_eq!(printed, ["4", "8"]);
    // Each stands at its own line, in the margin, printed or not.
    assert!(all.windows(2).all(|two| two[0].y < two[1].y) && all.iter().all(|of| of.x + of.width < 20.0));
    assert_eq!((all[0].at, all[1].at, all[1].line, all[0].key.as_str()), (0, 15, 1, "/n"));
    // How each would be where nothing was said of it.
    let usual = |of: &MapNumber| (of.usually.counted, of.usually.shown, of.usually.begins, of.begins);
    assert_eq!(usual(&all[0]), (true, false, true, true));
    assert_eq!((usual(&all[3]), usual(&all[5])), ((true, true, false, false), (true, false, false, false)));
    assert!(all[5].set && !all[6].set);
}

#[test]
fn where_a_numbering_is_started_the_kinds_that_are_ticked_are_counted_until_it_is_stopped() {
    let turned = |block: Block, on: bool| {
        let Block::Paragraph { name, content, .. } = block else { panic!() };
        let said = json!({"kind": "paragraph", "name": name, "content": content, "numberings": {"n": {"from": on}}});
        serde_json::from_value::<Block>(said).unwrap()
    };
    let by_hand = |said: Value| Inline::Place {
        numbering: "n".into(),
        said: serde_json::from_value(said).unwrap(),
        marks: Default::default(),
    };
    let said = |numbers: &str| {
        // A line of a kind that is not counted is, where that is said of it by hand.
        let mark = match numbers {
            "lines" => mark().numbered("n", json!({"counted": true})).done(),
            _ => by_hand(json!({"counted": true})),
        };
        let all = vec![
            turned(kind("speaker", vec![text("Nurse")]), true),
            para(vec![text("Who is there?")]),
            para(vec![text("A friend.")]),
            kind("speaker", vec![mark, text("All")]),
            turned(para(vec![text("Of whom?")]), false),
            turned(para(vec![text("Of the house.")]), true),
        ];
        let kinds = json!({"text": true, "speaker": false});
        let said = json!({"numbers": numbers, "every": 1, "chosen": true, "kinds": kinds});
        made(&of(all), &numbered(small(200.0, 400.0, json!({})), said))
    };
    for numbers in ["lines", "page-lines"] {
        let book = said(numbers);
        let there = beside(&book, 0);
        assert_eq!(words(&there), ["1", "2", "3", "4"], "{numbers}");
        // Each beside the line that it is of: none at the first speaker, nor where the numbering is not on.
        let lines: Vec<f64> = lines_of(&book.pages[0])
            .into_iter()
            .filter(|(item, ..)| !book.flow.read.items[*item].opens)
            .map(|(_, y, _)| y)
            .collect();
        assert_eq!(there.iter().map(|of| of.3).collect::<Vec<_>>(), [1, 2, 3, 5].map(|n| lines[n]), "{numbers}");
    }
}

#[test]
fn what_is_said_of_a_line_of_the_page_is_told_where_it_was_said() {
    let said = |said: Value| Inline::Place {
        numbering: "n".into(),
        said: serde_json::from_value(said).unwrap(),
        marks: Default::default(),
    };
    // The first is said at a letter within the first line, the other at the last word of all.
    let words = "It is only when the day is ending that the owl begins to fly, and nobody has seen it go before ";
    let doc = of(vec![para(vec![
        text("It is "),
        said(json!({"number": "12"})),
        text(words),
        said(json!({"shown": false})),
        text("that."),
    ])]);
    let mut design = small(200.0, 400.0, json!({}));
    number_by(&mut design, "n", json!({"numbers": "page-lines", "every": 1, "position": "text"}));
    let book = made(&doc, &design);
    let all = told(&book, 0);
    let last = all.len() - 1;
    let labels: Vec<&str> = all.iter().map(|of| of.label.as_deref().unwrap()).collect();
    assert_eq!(labels, (0..=last).map(|n| (12 + n).to_string()).collect::<Vec<_>>());
    let end = "It is ".len() + 1 + words.len();
    assert_eq!((all[0].at, all[0].set, all[last].at, all[last].set), (6, true, end as u32, true));
    assert!(last > 1 && all[1..last].iter().all(|of| !of.set && of.printed.is_some()));
    assert_eq!((all[last].printed.as_deref(), all[last].usually.shown), (None, true));
    // In a margin, since the pages alone know where its line begins; and there is the room of one that is not printed.
    assert!(all.iter().all(|of| of.position == NumberPosition::Left && of.x + of.width < 20.0), "{all:?}");
}

#[test]
fn a_line_that_is_put_in_has_no_other_page_made_again() {
    let of_lines = |more: bool| {
        let mut all = Document { language: Some("en".into()), ..Default::default() };
        for n in 0..6 {
            let words = ["Who goes there in the dark?", "A friend of the house.", "Then come in out of the rain."];
            let mut verse: Vec<_> = (0..8).map(|k| (None, words[(n + k) % 3])).collect();
            verse.extend((n == 0 && more).then_some((None, "And welcome.")));
            all.sections.push(section(&format!("e{n}"), 1, "Canto", vec![lines("line", verse)]));
        }
        all
    };
    let styles = json!({"heading-1": {"begins": "page"}});
    let mut plain = made(&of_lines(false), &small(200.0, 400.0, styles.clone()));
    let without = plain.follow(read_in(&of_lines(true), &small(200.0, 400.0, styles.clone()), STYLE));
    assert!(!without.is_empty() && without.len() < 4);
    for said in [
        json!({"numbers": "lines", "every": 1}),
        json!({"numbers": "page-lines", "every": 1}),
        json!({"numbers": "lines", "every": 1, "again": "page"}),
    ] {
        let design = numbered(small(200.0, 400.0, styles.clone()), said.clone());
        let mut book = made(&of_lines(false), &design);
        assert_eq!(book.pages.len(), 6);
        let before: Vec<u64> = (0..6).map(|n| stamp_of(&book, n)).collect();
        let after = of_lines(true);
        // No other than where there are no numbers.
        assert_eq!(book.follow(read_in(&after, &design, STYLE)), without);
        let anew = made(&after, &design);
        assert!(book.pages == anew.pages);
        for (n, before) in before.into_iter().enumerate() {
            assert_eq!((beside(&book, n), stamp_of(&book, n)), (beside(&anew, n), stamp_of(&anew, n)));
            // What is printed on it is told of all the same.
            let goes_on = said.get("again").is_none();
            assert_eq!(stamp_of(&book, n) != before, n == 0 || goes_on, "{n} {said}");
        }
        assert_eq!(beside(&book, 5).last().unwrap().0, if said.get("again").is_some() { "8" } else { "49" });
    }
}
