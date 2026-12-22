//! What is said of some words alone that is of no letter of them: whether
//! lines end between them and how they are divided; of a line alone, the room
//! over it; and of the name of an element, what stands for it at the top of
//! the pages.

use serde_json::{Value, json};

use crate::read::adjusting_tests::{adjusted, ask, asked_of, lines, made, maps, place, reach};
use crate::read::design::Design;
use crate::read::reading::Step;
use crate::read::reading_tests::{of, section};
use crate::set::book::Book;
use crate::set::flow::{Flow, Of};
use crate::set::flow_tests::{lines_of, prose, say, small};
use crate::set::paging::{Holds, Page};
use crate::set::running;
use crate::tell::map::MapLine;
use crate::tell::told::told;
use glaukopis_document::fixtures::{marked, para, text};
use glaukopis_document::{Block, Document, Inline};

const TEXT: &str = "It was considered by the extraordinary commission of the metropolitan administration, and by \
    Henry VIII himself, whose incomprehensible deliberations nobody understood, that the philosophical \
    congregation should be reconsidered; and thereafter the parliamentary representatives acknowledged it.";

/// Something said of the words of the first paragraph that are these, as the window says it.
fn of_words(words: &str, said: Value) -> Value {
    let from = TEXT[..TEXT.find(words).unwrap()].encode_utf16().count();
    let at = |at: usize| json!({"steps": [{"block": 0}], "at": at});
    json!({"id": words, "element": "e1", "on": "words", "from": at(from), "to": at(from + words.encode_utf16().count()), "said": said})
}

/// The lines of the first paragraph as they are printed, with what stands where a word is divided.
fn printed(book: &Book) -> Vec<String> {
    let of = |page: &Page| lines_of(page).into_iter().filter(|l| l.0 == book.flow.read.elements[0].items.end - 1);
    let text = |item: usize| &book.flow.text(Of::Item(item)).unwrap().ready.text;
    let line = |(item, _, l): (usize, f64, crate::set::lines::Line)| {
        format!("{}{}", &text(item)[l.start..l.end], if l.hyphen { "-" } else { "" })
    };
    book.pages.iter().flat_map(of).map(line).collect()
}

/// The same for pages of many widths, with these things said of it.
fn in_widths(said: Vec<Value>) -> Vec<Vec<String>> {
    let nearer = adjusted(said.into());
    let doc = of(vec![para(vec![text(TEXT)])]);
    (90..300)
        .step_by(6)
        .map(|width| printed(&made(&doc, &small(f64::from(width), 500.0, json!({})), &nearer)))
        .collect()
}

/// In how many of the pages a line ends somewhere within these words, after the first letter and before the last.
fn parted(all: &[Vec<String>], words: &str) -> usize {
    all.iter().filter(|lines| !lines.iter().any(|line| line.contains(words))).count()
}

#[test]
fn words_that_are_not_to_be_divided_are_not() {
    let word = "extraordinary commission of the metropolitan";
    let divided = |all: &[Vec<String>]| {
        let ends = |line: &&String| line.ends_with('-');
        let within = |line: &&String| ["extraord", "commis", "metropol"].iter().any(|of| line.contains(of));
        // Of every line that ends with a hyphen, the word that does.
        let last = |line: &String| line.split(' ').next_back().unwrap().trim_end_matches('-').to_owned();
        let all = all.iter().flatten().filter(ends).filter(within).map(last);
        all.filter(|part| word.split(' ').any(|word| word.starts_with(part.as_str()) && word != part)).count()
    };
    let (usual, now) = (in_widths(vec![]), in_widths(vec![of_words(word, json!({"hyphenate": false}))]));
    assert!(divided(&usual) > 3, "{}", divided(&usual));
    assert_eq!(divided(&now), 0);
    // Others still are.
    assert!(now.iter().flatten().any(|line| line.ends_with('-')));
    // And where the last word of it is let be divided again after that, it is, as any other.
    let again =
        in_widths(vec![of_words(word, json!({"hyphenate": false})), of_words(word, json!({"hyphenate": true}))]);
    assert_eq!(again, usual);
}

#[test]
fn no_line_ends_between_words_that_stand_together_where_one_has_room_for_them() {
    let words = "by Henry VIII himself";
    let (usual, now) = (in_widths(vec![]), in_widths(vec![of_words(words, json!({"together": true}))]));
    assert!(parted(&usual, words) > 5);
    // The narrowest has no room for them.
    assert_eq!((parted(&now, words), parted(&now[..1], words)), (1, 1));
    // More words than any line has room for are as if nothing had been said of them.
    let long = &TEXT[TEXT.find("It was").unwrap()..TEXT.find(" that the").unwrap()];
    assert_eq!(in_widths(vec![of_words(long, json!({"together": true}))])[..20], usual[..20]);
    // What was said is let go by what is said after it.
    let none = in_widths(vec![of_words(words, json!({"together": true})), of_words(words, json!({"together": false}))]);
    assert_eq!(none, usual);
}

#[test]
fn no_line_ends_after_words_that_stand_with_what_comes_next() {
    let usual = in_widths(vec![]);
    // Between them one may, and the next word may be divided. A stop between the two is no word.
    for (words, next) in
        [("Henry", "Henry VIII"), ("himself", "himself, whose"), ("the philosophical", "philosophical congreg")]
    {
        let now = in_widths(vec![of_words(words, json!({"withNext": true}))]);
        let ends = |all: &[Vec<String>]| {
            let last = words.split(' ').next_back().unwrap();
            all.iter().flatten().filter(|line| line.trim_end_matches(',').ends_with(last)).count()
        };
        assert!(ends(&usual) > 0, "{words}");
        assert_eq!(ends(&now), 0, "{words}: {next}");
    }
}

#[test]
fn a_word_is_divided_where_it_was_said_and_nowhere_else() {
    let parts = |all: &[Vec<String>]| {
        let mut out: Vec<String> = Vec::new();
        for line in all.iter().flatten().filter(|line| line.ends_with('-')) {
            let last = line.split(' ').next_back().unwrap();
            if "incomprehensible".starts_with(last.trim_end_matches('-')) && !out.contains(&last.to_owned()) {
                out.push(last.to_owned());
            }
        }
        out.sort();
        out
    };
    let usual = parts(&in_widths(vec![]));
    assert!(usual.len() > 2, "{usual:?}");
    let word = "incomprehensible";
    let now = in_widths(vec![of_words(word, json!({"divided": "incompre-hensib-le"}))]);
    assert_eq!(parts(&now), ["incompre-", "incomprehensib-"]);
    // With no hyphen in what is said it is not divided at all; and also where no other word is, it is where that is said.
    assert!(parts(&in_widths(vec![of_words(word, json!({"divided": word}))])).is_empty());
    let nearer = adjusted(json!([of_words(word, json!({"divided": "INCOMPRE-hensible"}))]));
    let doc = of(vec![para(vec![text(TEXT)])]);
    let never = |width: usize| small(width as f64, 500.0, json!({"text": {"hyphenate": false}}));
    let all: Vec<Vec<String>> = (90..300).step_by(6).map(|w| printed(&made(&doc, &never(w), &nearer))).collect();
    assert_eq!(parts(&all), ["incompre-"]);
    // Where it is another word now, that sleeps.
    let other = adjusted(json!([of_words(word, json!({"divided": "incom-mensurable"}))]));
    assert_eq!(told(&made(&doc, &never(200), &other), &[]).asleep, [word]);
    assert!(told(&made(&doc, &never(200), &nearer), &[]).asleep.is_empty());
}

#[test]
fn a_word_is_divided_also_where_its_letters_are_printed_as_others() {
    // Capitals of which one is two, a hyphen of its own, some of it slanted, and a sign after it.
    let content = vec![text("Die "), marked("Straßen", &["em"]), text("bahn-Haltestelle, sagte er")];
    let doc = of(vec![para(content)]);
    let design = small(60.0, 300.0, json!({"text": {"caps": "upper", "language": "de", "hyphenate": false}}));
    let at = |at: usize| json!({"steps": [{"block": 0}], "at": at});
    let said = |divided: &str| {
        let one = json!({"id": "a", "element": "e1", "on": "words", "from": at(4), "to": at(28), "said": {"divided": divided}});
        let book = made(&doc, &design, &adjusted(json!([one])));
        (printed(&book).join("|"), told(&book, &[]).asleep.len())
    };
    let (lines, asleep) = said("Straßen-bahn-Halte-stelle");
    assert_eq!((lines.as_str(), asleep), ("DIE|STRASSEN-|BAHN-|HALTE-|STELLE,|SAGTE ER", 0));
    assert_eq!(said("Straßen-Haltestelle").1, 1);
}

#[test]
fn what_was_said_of_words_is_told_of_them_and_of_no_other() {
    let keep = json!({"text": {"together": true, "withNext": true}});
    let doc = of(vec![para(vec![text(TEXT)])]);
    let said = json!({"together": true, "withNext": true, "hyphenate": false, "divided": "phi-losophical"});
    let book = made(&doc, &small(220.0, 500.0, keep), &adjusted(json!([of_words("philosophical", said.clone())])));
    let at =
        |words: &str, letter: bool| ask(&book, &place("e1", 0), TEXT.find(words).unwrap() as u32, None, letter).look;
    let there = at("philosophical", true);
    assert!(said.as_object().unwrap().iter().all(|(name, value)| there[name] == *value), "{there:?}");
    let other = at("considered", true);
    assert_eq!([&other["together"], &other["withNext"], &other["divided"]], [&json!(false), &json!(false), &json!("")]);
    // Of the paragraph as a whole it is another thing.
    let whole = at("considered", false);
    assert_eq!([&whole["together"], &whole["withNext"]], [&json!(true), &json!(true)]);
}

/// The lines of a paragraph of some, each by how far under the one before it stands.
fn steps(lines: &[MapLine]) -> Vec<f64> {
    lines.windows(2).map(|two| ((two[1].base - two[0].base) * 100.0).round() / 100.0).collect()
}

#[test]
fn a_line_has_more_room_over_it_where_that_was_asked() {
    let design = small(280.0, 520.0, json!({}));
    let mut doc = of((0..6).map(|n| prose(70, n)).collect());
    let usual = made(&doc, &design, &adjusted(json!([])));
    let all = lines(&maps(&usual), "e1", 2);
    let spacing = steps(&all);
    assert!(all.len() > 4 && spacing.iter().all(|step| *step == 14.0), "{spacing:?}");
    let with = |said: Vec<Value>| {
        let all = said.into_iter().map(|said| asked_of(&usual, 2, &all[2], said));
        adjusted(
            all.enumerate()
                .map(|(n, one)| {
                    json!({"id": n.to_string()}).as_object().map(|id| {
                        let mut one = one.as_object().unwrap().clone();
                        one.extend(id.clone());
                        Value::from(one)
                    })
                })
                .collect(),
        )
    };
    let over = |doc: &Document, design: &Design, said: Vec<Value>| {
        let book = made(doc, design, &with(said));
        (steps(&lines(&maps(&book), "e1", 2)), told(&book, &[]).asleep)
    };
    let by = |by: f64| json!({"before": {"by": by}});
    assert_eq!(over(&doc, &design, vec![by(3.0)]).0[..3], [14.0, 17.0, 14.0]);
    assert_eq!(over(&doc, &design, vec![by(3.0), by(1.5)]).0[1], 18.5);
    // What is fixed holds over what was asked before it, and what is asked after it comes to that.
    assert_eq!(over(&doc, &design, vec![by(3.0), json!({"before": 5}), by(1.0)]).0[1], 20.0);
    assert_eq!(over(&doc, &design, vec![by(-4.0)]).0[1], 10.0);
    // No line comes to stand over the one before it, however much is taken.
    assert!(over(&doc, &design, vec![by(-40.0)]).0[1] > 0.0);
    // With something else asked of it, both hold.
    let both = made(&doc, &design, &with(vec![json!({"before": 6, "whole": true})]));
    assert_eq!(steps(&lines(&maps(&both), "e1", 2))[1], 20.0);
    // The line that has the middle of its words is the one, whatever else is written; with other words it sleeps.
    let (from, to) = reach(&all[2]);
    let Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[2] else { panic!() };
    let Inline::Text { text: words, .. } = &mut content[0] else { panic!() };
    let middle = words[..from.midpoint(to) as usize].rfind(' ').unwrap();
    words.insert_str(middle, " nevertheless");
    assert_eq!(over(&doc, &design, vec![by(3.0)]), (over(&doc, &design, vec![]).0, vec!["0".to_owned()]));
    // In a room of another width too.
    doc = of((0..6).map(|n| prose(70, n)).collect());
    let mut wider = design.clone();
    say(&mut wider, json!({"inner": 25}));
    assert_eq!(over(&doc, &wider, vec![by(3.0)]).1, ["0"]);
}

#[test]
fn a_line_at_the_top_of_a_page_has_no_more_room_over_it() {
    let design = small(280.0, 200.0, json!({}));
    let doc = of(vec![prose(400, 1)]);
    let usual = made(&doc, &design, &adjusted(json!([])));
    let on_second = |book: &Book| lines(&maps(book)[1..2], "e1", 0);
    let second = on_second(&usual);
    let one = adjusted(json!([asked_of(&usual, 0, &second[0], json!({"before": 9}))]));
    let now = on_second(&made(&doc, &design, &one));
    assert_eq!((now[0].base, now[0].over, steps(&now)), (second[0].base, Some(9.0), steps(&second)));
    let one = adjusted(json!([asked_of(&usual, 0, &second[1], json!({"before": 9}))]));
    let now = on_second(&made(&doc, &design, &one));
    assert_eq!((&steps(&now)[..2], now[1].over, now[2].over), (&[23.0, 14.0][..], Some(9.0), None));
}

#[test]
fn what_stands_for_a_name_at_the_top_of_pages_is_printed_there_alone() {
    let mut design = small(280.0, 300.0, json!({}));
    say(
        &mut design,
        json!({"boxes": {
            "head": {"carries": {"words": "{name-1}"}, "top": -14},
            "own": {"carries": {"words": "{name-2}"}, "top": -14}
        }}),
    );
    let mut doc = of(vec![prose(300, 1)]);
    doc.sections.push(section("e2", 2, "Of what was said under it at length", vec![prose(300, 2)]));
    let heads = |book: &Book| -> Vec<[Option<String>; 2]> {
        let said = running::of(&book.flow, &book.pages, &book.design);
        let words = |page: &Page, running: &running::Running, name: &str| {
            let of = page.boxes.iter().find(|of| &*of.name == name)?;
            let Holds::Words(words) = &of.holds else { return None };
            words.said(&book.flow, page, running)
        };
        book.pages.iter().zip(&said).map(|(page, said)| ["head", "own"].map(|name| words(page, said, name))).collect()
    };
    let name = |short: &str| {
        let at = json!({"steps": ["name"], "at": 0});
        let one = |of: &str, short: &str| json!({"id": of, "element": of, "on": "paragraph", "from": at, "to": at, "said": {"short": short}});
        adjusted(json!([one("e2", short)]))
    };
    let usual = made(&doc, &design, &adjusted(json!([])));
    let short = made(&doc, &design, &name("  At length "));
    let (before, after) = (heads(&usual), heads(&short));
    assert_eq!(before.last().unwrap()[1].as_deref(), Some("Of what was said under it at length"));
    assert_eq!(after.last().unwrap()[1].as_deref(), Some("At length"));
    // That of the other element is as it was, and so is the name itself where it stands.
    assert_eq!(after.last().unwrap()[0], before.last().unwrap()[0]);
    let item = |flow: &Flow| {
        flow.read
            .items
            .iter()
            .position(|i| i.place.element.as_deref() == Some("e2") && i.place.steps == [Step::Name])
            .unwrap()
    };
    let name_of = |book: &Book| book.flow.text(Of::Item(item(&book.flow))).unwrap().ready.text.clone();
    assert_eq!(name_of(&short), name_of(&usual));
    assert_eq!(short.pages.len(), usual.pages.len());
    // The pages that say it are seen to be others, and no other page is: only its name has to be looked at again.
    let stamps = |book: &Book| told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    let says = |n: usize| before[n][1] != after[n][1];
    let (a, b) = (stamps(&usual), stamps(&short));
    let others: Vec<usize> = (0..a.len()).filter(|&n| a[n] != b[n]).collect();
    assert!((0..a.len()).filter(|&n| says(n)).all(|n| others.contains(&n)) && !others.contains(&0), "{others:?}");
    // With nothing but spaces said it is the name.
    assert_eq!(heads(&made(&doc, &design, &name("  "))), before);
}
