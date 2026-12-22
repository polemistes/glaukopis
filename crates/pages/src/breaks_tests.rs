//! What a style says of a break between pages within a paragraph: where it may be parted, the words that
//! stand under the part before and over what goes on after it, and that nothing is added where no break falls.

use serde_json::{Value, json};

use crate::read::design::Design;
use crate::read::reading_tests::of;
use crate::set::flow::{Aside, Flow, Stands};
use crate::set::flow_tests::{lines_of, put, set, small, words};
use crate::set::paging::Page;
use glaukopis_document::Block;
use glaukopis_document::fixtures::{kind, text};

/// A speech as a screenplay has it: the name of who speaks, and what is said, in a narrow column.
fn speaking(more: Value) -> Design {
    let mut styles = json!({
        "text": {"size": 10, "lineSpacing": 12, "align": "start", "hyphenate": false, "indentFirst": 0},
        "character": {"indentStart": 90, "withNext": true, "before": 12},
        "parenthetical": {"indentStart": 60, "indentEnd": 60, "withNext": true, "together": true},
        "dialogue": {"indentStart": 40, "indentEnd": 40, "partedAt": "sentence"},
        "action": {"before": 12, "partedAt": "sentence"},
    });
    let said = json!({"breakUnder": "(MORE)", "breakOver": "{character} (CONT'D)", "breakStyle": "character"});
    for style in ["dialogue", "parenthetical"] {
        styles[style].as_object_mut().unwrap().extend(said.as_object().unwrap().clone());
    }
    for (style, more) in more.as_object().unwrap() {
        let style = styles.as_object_mut().unwrap().entry(style).or_insert_with(|| json!({}));
        style.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    }
    small(300.0, 180.0, styles)
}

fn line(style: &str, words: &str) -> Block {
    kind(style, vec![text(words)])
}

/// So many short sentences, never two the same.
fn sentences(count: usize) -> String {
    let all = ["The tide is out at {}.", "Nobody came by {}.", "He said an hour, and it is {}.", "Look at lamp {}!"];
    (0..count).map(|n| all[n % all.len()].replace("{}", &n.to_string())).collect::<Vec<_>>().join(" ")
}

/// The words at a break on a page, in the order they stand: what the program put there, and nothing of the writer's.
fn broken(page: &Page) -> Vec<(String, f64, f64)> {
    let words = put(page).iter().filter_map(|put| match &put.what {
        Stands::Aside { words, what: Aside::Broken(_), .. } => Some((words.clone(), put.x, put.y)),
        _ => None,
    });
    words.collect()
}

/// The lines of the text of a page, by the style of what they are of.
fn styles_of<'a>(flow: &'a Flow, page: &Page) -> Vec<&'a str> {
    lines_of(page).iter().map(|(item, _, _)| flow.read.items[*item].style.as_str()).collect()
}

/// Where a speech goes on over a page, its last line there ends a sentence, (MORE) stands under it where the name
/// stands, and the name with (CONT'D) after it stands over what goes on at the top of the next page.
#[test]
fn a_speech_that_goes_on_over_a_page_says_so_at_both_sides() {
    let design = speaking(json!({}));
    let doc = of(vec![
        line("action", "The kitchen. Night."),
        line("character", "ANNA"),
        line("dialogue", &sentences(60)),
        line("action", "She stops."),
    ]);
    let (flow, pages) = set(&doc, &design);
    assert!(pages.len() > 2, "{}", pages.len());
    let mut parted = 0;
    for (page, next) in pages.iter().zip(&pages[1..]) {
        let lines = lines_of(page);
        let (item, y, last) = *lines.last().unwrap();
        if flow.read.items[item].style != "dialogue" || last.end_of_paragraph {
            assert!(broken(page).iter().all(|(words, _, _)| words != "(MORE)"), "page {}", page.number);
            continue;
        }
        parted += 1;
        let said = words(&flow, page);
        assert!(said.last().unwrap().trim_end().ends_with(['.', '!']), "page {} ends with {said:?}", page.number);
        // A page within the speech has the name over it too.
        let under: Vec<_> = broken(page).into_iter().filter(|(words, _, _)| words == "(MORE)").collect();
        assert_eq!(under.len(), 1, "page {}: {under:?}", page.number);
        let (words, x, below) = &under[0];
        assert_eq!(words, "(MORE)");
        // Where the name stands, on the line after the last.
        let name = lines_of(&pages[0]).into_iter().find(|(n, _, _)| flow.read.items[*n].style == "character");
        let name = name.map(|(_, _, line)| line.room.x).unwrap();
        assert!((x - name).abs() < 0.01, "{x} {name}");
        assert!((below - y - 12.0).abs() < 0.01, "{below} {y}");
        let over = broken(next);
        assert_eq!(over.first().map(|o| o.0.as_str()), Some("ANNA (CONT'D)"), "page {}", next.number);
        // It stands over the first line, a line's room above it.
        let (_, first, _) = lines_of(next)[0];
        assert!((first - over[0].2 - 12.0).abs() < 0.01, "{first} {}", over[0].2);
    }
    assert!(parted >= 2, "{parted}");
    // And nowhere else: under the last page nothing.
    assert!(broken(pages.last().unwrap()).iter().all(|(words, _, _)| words != "(MORE)"));
}

/// Where no break falls within a speech, nothing is added: not where it all stands on a page, nor where a page ends
/// after it, nor where a page ends within action, which says no words.
#[test]
fn nothing_is_added_where_no_break_falls_within_what_says_words() {
    let design = speaking(json!({}));
    let (_, pages) = set(&of(vec![line("character", "ANNA"), line("dialogue", &sentences(4))]), &design);
    assert_eq!(pages.len(), 1);
    assert!(broken(&pages[0]).is_empty());
    // Speeches of a line or two after each other, and action, over many pages.
    let mut blocks = Vec::new();
    for n in 0..40 {
        blocks.push(line("character", if n % 2 == 0 { "ANNA" } else { "BEN" }));
        blocks.push(line("dialogue", &sentences(1 + n % 3)));
        blocks.push(line("action", &sentences(6 + n % 5)));
    }
    let (flow, pages) = set(&of(blocks), &design);
    assert!(pages.len() > 3);
    for page in &pages {
        let lines = lines_of(page);
        let (item, _, last) = *lines.last().unwrap();
        let within = flow.read.items[item].style == "dialogue" && !last.end_of_paragraph;
        assert_eq!(broken(page).iter().any(|(w, _, _)| w == "(MORE)"), within, "page {}", page.number);
    }
}

/// A sentence is never parted: a speech of one long sentence that has no room on a page goes whole to the next,
/// with its name; where it is too long for any page, it is parted all the same, as a paragraph kept whole is.
#[test]
fn a_sentence_is_not_parted_between_pages() {
    let design = speaking(json!({}));
    let one = "and the minister and the harbourmaster and his brother who never came and the woman at the shop";
    let long = (0..3).map(|_| one).collect::<Vec<_>>().join(" and ");
    for before in 1..14 {
        let mut blocks: Vec<Block> = (0..before).map(|n| line("action", &sentences(3 + n % 4))).collect();
        blocks.extend([line("character", "ANNA"), line("dialogue", &long)]);
        let (flow, pages) = set(&of(blocks), &design);
        let on: Vec<usize> =
            pages.iter().filter(|page| styles_of(&flow, page).contains(&"dialogue")).map(|page| page.number).collect();
        assert_eq!(on.len(), 1, "{before}: {on:?}");
    }
    // Action is parted only where a sentence ends too.
    let (flow, pages) = set(&of(vec![line("action", &sentences(80))]), &design);
    for page in &pages[..pages.len() - 1] {
        let said = words(&flow, page);
        assert!(said.last().unwrap().trim_end().ends_with(['.', '!']), "{said:?}");
        assert!(broken(page).is_empty());
    }
}

/// A full stop after a shortened word, or after the first letter of a name, ends no sentence: a speech is never parted
/// after *Dr.* or *J.*, nor in a document in Norwegian after *f.eks.*
#[test]
fn a_full_stop_after_a_shortened_word_ends_no_sentence() {
    let design = speaking(json!({}));
    let said = [
        "Ask Dr. Hansen at {}.",
        "It was J. R. Tully who came at {}.",
        "Bring things, e.g. a lamp for {}.",
        "St. Olav waits at {}!",
    ];
    let long = (0..80).map(|n| said[n % said.len()].replace("{}", &n.to_string())).collect::<Vec<_>>().join(" ");
    let (flow, pages) = set(&of(vec![line("character", "ANNA"), line("dialogue", &long)]), &design);
    assert!(pages.len() > 2, "{}", pages.len());
    for page in &pages[..pages.len() - 1] {
        let last = words(&flow, page).last().unwrap().trim_end().to_owned();
        let ends = ["Dr.", "J.", "R.", "e.g.", "St."].iter().any(|word| last.ends_with(word));
        assert!(!ends && last.ends_with(['.', '!']), "page {} ends with {last:?}", page.number);
    }
    let norwegian = ["Han tok f.eks. en lykt til {}.", "Hun kom bl.a. klokka {}.", "Det var kl. {} da."];
    let long = (0..80).map(|n| norwegian[n % 3].replace("{}", &n.to_string())).collect::<Vec<_>>().join(" ");
    let mut doc = of(vec![line("character", "ANNA"), line("dialogue", &long)]);
    doc.language = Some("nb".into());
    let (flow, pages) = set(&doc, &design);
    for page in &pages[..pages.len() - 1] {
        let last = words(&flow, page).last().unwrap().trim_end().to_owned();
        let ends = ["f.eks.", "bl.a.", "kl."].iter().any(|word| last.ends_with(word));
        assert!(!ends && last.ends_with('.'), "page {} ends with {last:?}", page.number);
    }
}

/// A break between two paragraphs that say the same words, a speech and the direction within it, has them too; one
/// between a speech and what does not say them has none.
#[test]
fn a_break_between_parts_of_one_speech_has_the_words() {
    // Each paragraph of the speech is kept whole, so a page ends between them.
    let design = speaking(json!({"dialogue": {"together": true}}));
    let mut blocks = vec![line("character", "BEN")];
    for n in 0..30 {
        blocks.push(line("dialogue", &sentences(2 + n % 3)));
        if n % 4 == 3 {
            blocks.push(line("parenthetical", "(beat)"));
        }
    }
    blocks.push(line("action", "He sits."));
    let (flow, pages) = set(&of(blocks), &design);
    assert!(pages.len() > 2);
    for (page, next) in pages.iter().zip(&pages[1..]) {
        if styles_of(&flow, next).first() == Some(&"action") {
            continue;
        }
        assert_eq!(broken(page).last().map(|b| b.0.as_str()), Some("(MORE)"), "page {}", page.number);
        assert_eq!(broken(next).first().map(|b| b.0.as_str()), Some("BEN (CONT'D)"), "page {}", next.number);
        // A parenthetical is never the last on a page.
        assert_ne!(styles_of(&flow, page).last(), Some(&"parenthetical"));
    }
}

/// The name is not said twice with what follows it, where the writer wrote that already; and the words of the
/// document's language stand where `@` names them.
#[test]
fn the_words_are_not_said_twice_and_are_in_the_language_of_the_document() {
    let design = speaking(json!({}));
    let (_, pages) = set(&of(vec![line("character", "ANNA (CONT’D)"), line("dialogue", &sentences(60))]), &design);
    assert_eq!(broken(&pages[1]).first().map(|b| b.0.as_str()), Some("ANNA (CONT’D)"));
    let said = json!({"breakUnder": "(@more)", "breakOver": "{character} (@continued)"});
    let design = speaking(json!({"dialogue": said}));
    let mut doc = of(vec![line("character", "ANNA"), line("dialogue", &sentences(60))]);
    doc.language = Some("nb".into());
    let (_, pages) = set(&doc, &design);
    assert_eq!(broken(&pages[0]).last().map(|b| b.0.as_str()), Some("(MER)"));
    assert_eq!(broken(&pages[1]).first().map(|b| b.0.as_str()), Some("ANNA (FORTS.)"));
}

/// What stands with what comes before it does not begin a page where that ends another: a transition stays with the
/// end of its scene.
#[test]
fn what_stands_with_the_one_before_does_not_begin_a_page() {
    let design = speaking(json!({"transition": {"withBefore": true, "align": "end"}}));
    for count in 4..30 {
        let blocks =
            vec![line("action", &sentences(count * 2)), line("transition", "CUT TO:"), line("action", "Dawn.")];
        let (flow, pages) = set(&of(blocks), &design);
        for page in &pages[1..] {
            assert_ne!(styles_of(&flow, page).first(), Some(&"transition"), "{count}: page {}", page.number);
        }
    }
}

/// The words at a break are of no text: where letters of the writer's are asked for, they are not among them.
#[test]
fn the_words_at_a_break_are_the_programs() {
    let design = speaking(json!({}));
    let (flow, pages) = set(&of(vec![line("character", "ANNA"), line("dialogue", &sentences(60))]), &design);
    let all: String = pages.iter().flat_map(|page| words(&flow, page)).collect();
    assert!(!all.contains("(MORE)") && !all.contains("CONT'D"));
    assert!(pages.iter().any(|page| !broken(page).is_empty()));
}
