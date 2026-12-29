//! What a contents lists: the names of the elements, their first words, or the
//! name and else the first words; in the order of the document or of the
//! alphabet of its language; all so deep, or those of one part or division. And
//! what is said within one contents holds for that alone.
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-pages
//! listing_tests::a_book_of_songs` writes the book of songs as a PDF, to be looked at.

use serde_json::{Value, json};

use super::page_tests::in_box;
use super::page_tests::tried::show_read;
use super::testing::{FIRST_LINES, TITLES, songbook};
use super::types_tests::of_type;
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::made::alphabetical;
use crate::read::reading::*;
use crate::read::reading_tests::{read_whole, tree};
use crate::set::flow_tests::with;
use crate::tell::in_files::told;
use glaukopis_document::fixtures::{lines, para, text};
use glaukopis_document::{Block, Document};

const STYLE: &str = "chicago-author-date";

fn read(doc: &Document, design: &Design, nearer: &Nearer) -> Read {
    read_whole(doc, design, nearer, STYLE, None)
}

/// What is said within elements, as the window says it: by the id of each, the paths and their values.
fn within(all: Value) -> Nearer {
    serde_json::from_value(json!({"within": all})).unwrap()
}

/// What the entries of a contents say, by the id of its element: without the numbers of their pages, and a space for
/// any other.
pub fn entries(read: &Read, element: &str) -> Vec<String> {
    let made = |item: &&Item| {
        item.place.element.as_deref() == Some(element) && matches!(item.place.steps[..], [Step::Made(_)])
    };
    let said = |item: &Item| {
        let What::Text(text) = &item.what else { panic!() };
        let words = text.ready.text.split('\t').next().unwrap_or_default();
        words.replace(['\u{a0}', '\u{2002}'], " ").trim().to_owned()
    };
    read.items.iter().filter(made).map(said).collect()
}

/// A stanza, its lines one after another.
fn stanza(all: &[&str]) -> Block {
    lines("line", all.iter().map(|line| (None, *line)).collect())
}

const PROSE: &str = "Every morning the boats went out past the lighthouse and the long grey breakwater, and every evening \
     they came back with less than the day before, though nobody on the quay would say so aloud.";

#[test]
fn a_contents_lists_the_names_the_first_words_or_both() {
    let written = "
Contents : contents
-
The Lantern
-
";
    let doc = tree(written, |n| match n {
        1 => vec![stanza(&["Wind in the wires,", "and the gate unlatched"])],
        2 => vec![stanza(&["My father hung a lantern", "by the door"])],
        3 => vec![para(vec![text(PROSE)])],
        _ => vec![],
    });
    let lists = |lists: &str| {
        entries(&read(&doc, &with(json!({"contents": {"lists": lists}})), &Nearer::default()), "Contents")
    };
    // One that has no name and no number says nothing of it.
    assert_eq!(lists("names"), ["The Lantern"]);
    let words = lists("words");
    // Of a paragraph that was broken into lines the first line, whole; of another as many words as have room in one line
    // of the entry.
    assert_eq!(words[..2], ["Wind in the wires,", "My father hung a lantern"]);
    let prose = &words[2];
    assert!(PROSE.starts_with(prose.as_str()) && PROSE[prose.len()..].starts_with(' '), "{prose}");
    let count = prose.split_whitespace().count();
    assert!(count > 5 && count < PROSE.split_whitespace().count(), "{prose}");
    assert_eq!(lists("both"), ["Wind in the wires,", "The Lantern", prose.as_str()]);
    // Where the line is narrower, fewer words have room.
    let narrow = with(json!({"contents": {"lists": "words"}, "styles": {"contents": {"indentEnd": 150}}}));
    let fewer = entries(&read(&doc, &narrow, &Nearer::default()), "Contents");
    assert!(fewer[2].split_whitespace().count() < count, "{}", fewer[2]);
}

#[test]
fn first_words_are_those_that_are_printed_first_of_any_kind_and_are_found_under_an_element_that_has_none() {
    let written = "
Contents : contents
-
  Verse
-
";
    let draft = || Block::of_kind("draft", vec![text("Find a better one.")]);
    let epigraph = || Block::of_kind("epigraph", vec![text("We carry light.")]);
    let doc = tree(written, |n| match n {
        1 => vec![draft()],
        2 => vec![stanza(&["The sea draws out", "and leaves its things"])],
        3 => vec![draft(), epigraph(), para(vec![text(PROSE)])],
        _ => vec![],
    });
    // One without a name stands as deep as the one under it.
    let design = with(json!({"contents": {"lists": "both"}}));
    let entries = entries(&read(&doc, &design, &Nearer::default()), "Contents");
    assert_eq!(entries, ["The sea draws out", "Verse", "We carry light."]);
}

#[test]
fn the_order_of_the_alphabet_is_that_of_the_language() {
    let all = ["Øya", "Zebra", "Ærlig talt", "Åsgårdsreien", "«Bølgen»", "alle fugler"];
    // Norwegian puts æ, ø and å last; signs count for nothing, nor does a capital letter.
    assert_eq!(alphabetical("nb", &all), ["alle fugler", "«Bølgen»", "Zebra", "Ærlig talt", "Øya", "Åsgårdsreien"]);
    assert_eq!(alphabetical("nn", &all), alphabetical("nb", &all));
    // In English å is an a.
    assert_eq!(alphabetical("en", &["Zebra", "Åsgårdsreien", "Bølgen"]), ["Åsgårdsreien", "Bølgen", "Zebra"]);
}

#[test]
fn a_contents_lists_those_of_one_part_or_one_level() {
    let written = "
Contents : contents
Songs of the sea : Collection
  The wave : Song
  The shore : Song
Songs of the land : Collection
  The heath : Song
";
    let doc = tree(written, |_| vec![]);
    let names = |design: &Design| entries(&read(&doc, design, &Nearer::default()), "Contents");
    assert_eq!(
        names(&Design::plain()),
        ["Songs of the sea", "The wave", "The shore", "Songs of the land", "The heath"]
    );
    // By the id of a part of the writer's own, which is no word.
    let own = |of: &str| with(json!({"others": ["Collection", "Song"], "contents": {"of": of}}));
    assert_eq!(names(&own("Song")), ["The wave", "The shore", "The heath"]);
    assert!(names(&own("song")).is_empty());
    // And by a level, however deep it stands and whatever the contents has besides.
    let divided = |of: &str| with(json!({"levels": ["book", "poem"], "contents": {"of": of, "has": {"poem": false}}}));
    let poems = "
Contents : contents
I
  The wave
  The shore
II
  The heath
";
    let doc = tree(poems, |_| vec![]);
    let names = |design: &Design| entries(&read(&doc, design, &Nearer::default()), "Contents");
    assert_eq!(names(&divided("poem")), ["The wave", "The shore", "The heath"]);
    assert_eq!(names(&divided("book")), ["I", "II"]);
    // One that the document does not have lists nothing.
    assert!(names(&divided("act")).is_empty());
}

#[test]
fn two_contents_in_one_document_list_otherwise_by_what_is_said_within_each() {
    let written = "
Titles : contents
First lines : contents
The wave
-
The island
Honestly
All the birds
";
    let doc = tree(written, |n| match n {
        2 => vec![stanza(&["The sea strikes the smooth rock,", "and goes"])],
        3 => vec![stanza(&["Oh, come and see", "what the tide left"])],
        4 => vec![stanza(&["The island lies still", "in the mist"])],
        5 => vec![stanza(&["Honestly, she said,", "I never knew"])],
        6 => vec![stanza(&["All the birds are small", "and singing"])],
        _ => vec![],
    });
    let nearer = within(json!({
        "Titles": {"contents/order": "alphabet"},
        "First lines": {"contents/lists": "words", "contents/order": "alphabet"},
    }));
    let read = read(&doc, &Design::plain(), &nearer);
    assert_eq!(entries(&read, "Titles"), ["All the birds", "Honestly", "The island", "The wave"]);
    assert_eq!(
        entries(&read, "First lines"),
        [
            "All the birds are small",
            "Honestly, she said,",
            "Oh, come and see",
            "The island lies still",
            "The sea strikes the smooth rock,"
        ]
    );
    // The document's own design says nothing of it, and a contents of its own is as it was.
    let plain = crate::read::reading_tests::read_in(&doc, &Design::plain(), STYLE);
    assert_eq!(entries(&plain, "First lines"), ["The wave", "The island", "Honestly", "All the birds"]);

    // What Word and Writer cannot make of the names alone they are told as it stands on the pages.
    let (all, _) = told(&doc, &Design::plain(), &nearer);
    let of = |id: &str| all.iter().find(|told| told.element.as_deref() == Some(id)).unwrap();
    let listed = of("First lines").listed.as_ref().unwrap();
    let ids: Vec<&str> = listed.iter().filter_map(|entry| entry.element.as_deref()).collect();
    assert_eq!(ids, ["All the birds", "Honestly", "e3", "The island", "The wave"]);
    assert_eq!(glaukopis_document::plain(&listed[2].words), "Oh, come and see");
    assert!(of("Titles").listed.is_some());
    assert!(told(&doc, &Design::plain(), &Nearer::default()).0.iter().all(|told| told.listed.is_none()));
}

#[test]
fn in_the_type_poems_a_poem_without_a_name_is_in_the_contents_by_its_first_line() {
    let written = "
Contents : contents
The lantern : poem
- : poem
";
    let doc = tree(written, |n| match n {
        1 => vec![stanza(&["My father hung a lantern", "by the door"])],
        2 => vec![stanza(&["Nothing to say tonight,", "and the kettle on"])],
        _ => vec![],
    });
    let read = read(&doc, &of_type("poems"), &Nearer::default());
    assert_eq!(entries(&read, "Contents"), ["The lantern", "Nothing to say tonight,"]);
}

// ---- a book of songs

/// The book of songs on its pages: each register on pages of its own, with the songs in its order and the numbers of
/// their pages.
#[test]
fn a_book_of_songs_in_norwegian_has_a_register_of_titles_and_one_of_first_lines() {
    let (doc, within) = songbook();
    let design = of_type("poems");
    let read = read(&doc, &design, &Nearer { within, ..Nearer::default() });
    assert_eq!(entries(&read, "titler"), TITLES);
    assert_eq!(entries(&read, "forstelinjer"), FIRST_LINES);
    let (flow, pages) = show_read(&doc, &design, "songbook-nb", read);
    let on = |words: &str| pages.iter().map(|page| in_box(&flow, page, "text")).find(|said| said.starts_with(words));
    let titles = on("Titler").expect("a page of titles");
    let first = on("Førstelinjer").expect("a page of first lines");
    // Each stands in its order.
    let at = |said: &str, all: &[&str]| all.iter().map(|words| said.find(words).unwrap()).collect::<Vec<_>>();
    assert!(at(&titles, &TITLES).is_sorted(), "{titles}");
    assert!(at(&first, &FIRST_LINES).is_sorted(), "{first}");
}
