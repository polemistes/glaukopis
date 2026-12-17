//! What a contents lists: the names of the elements, their first words, or the
//! name and else the first words; in the order of the document or of the
//! alphabet of its language; all so deep, or those of one part or division. And
//! what is said within one contents holds for that alone (typesetting anew, step 27e).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
//! pages::listing_tests::a_book_of_songs` writes the book of songs as a PDF, to be looked at.

use std::collections::BTreeMap;

use serde_json::{Value, json};

use super::adjusting::Nearer;
use super::design::Design;
use super::flow_tests::with;
use super::made::alphabetical;
use super::page_tests::in_box;
use super::page_tests::tried::show_read;
use super::reading::*;
use super::reading_tests::{pandoc, read_whole, section, tree};
use super::settings::Said;
use super::types_tests::of_type;
use crate::document::fixtures::{lines, para, text};
use crate::document::{Block, Contributor, Document, Part, Placed};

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
pub(crate) fn entries(read: &Read, element: &str) -> Vec<String> {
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
    // Of verse the first line, whole; of other text as many words as have room in one line of the entry.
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
fn first_words_pass_over_an_epigraph_and_are_found_under_an_element_that_has_none() {
    let written = "
Contents : contents
-
  Verse
";
    let epigraph = Block::of_kind("epigraph", vec![text("What light we have, we carry.")]);
    let doc = tree(written, |n| match n {
        1 => vec![epigraph.clone(), Block::of_kind("attribution", vec![text("A saying")])],
        2 => vec![stanza(&["The sea draws out", "and leaves its things"])],
        _ => vec![],
    });
    // One without a name stands as deep as the one under it.
    let design = with(json!({"contents": {"lists": "both"}}));
    assert_eq!(entries(&read(&doc, &design, &Nearer::default()), "Contents"), ["The sea draws out", "Verse"]);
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
    let plain = super::reading_tests::read_in(&doc, &Design::plain(), STYLE);
    assert_eq!(entries(&plain, "First lines"), ["The wave", "The island", "Honestly", "All the birds"]);

    // What Word and Writer cannot make of the names alone they are told as it stands on the pages.
    let (all, _) = told(&doc, &Design::plain(), &nearer);
    let of = |id: &str| all.iter().find(|told| told.element.as_deref() == Some(id)).unwrap();
    let listed = of("First lines").listed.as_ref().unwrap();
    let ids: Vec<&str> = listed.iter().filter_map(|entry| entry.element.as_deref()).collect();
    assert_eq!(ids, ["All the birds", "Honestly", "e3", "The island", "The wave"]);
    assert_eq!(crate::document::plain(&listed[2].words), "Oh, come and see");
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

/// The songs of a book in Norwegian, each a name, or none, and its first stanza. Written for these tests.
const SONGS: [(&str, &[&str]); 9] = [
    (
        "Bølgen",
        &[
            "Havet slår mot svaberget,",
            "går og kommer, kommer igjen,",
            "som en hund som ikke vet",
            "om den skal bli eller gå.",
        ],
    ),
    (
        "",
        &[
            "Å, kom og se hva sjøen la igjen:",
            "en sko, et tau, en måke med foldede vinger,",
            "og det grønne glasset fra en flaske.",
        ],
    ),
    (
        "Øya",
        &[
            "Øya ligger stille i disen,",
            "og ingen ror ut dit i dag;",
            "bare lyset går over vannet",
            "og legger seg ned ved naustet.",
        ],
    ),
    (
        "Ærlig talt",
        &[
            "Ærlig talt, sa hun, jeg visste det ikke,",
            "at vinteren kunne bli så lang",
            "og likevel ende en morgen",
            "med tøvær og fuglesang.",
        ],
    ),
    (
        "Alle fugler",
        &[
            "Alle fugler er små når de synger,",
            "men stemmen er større enn kroppen;",
            "den bærer over myra og skogen",
            "og hjem til den som hører.",
        ],
    ),
    (
        "Zinken",
        &[
            "Zinken på taket har rustet",
            "i hundre år, sier far,",
            "og fortsatt holder den regnet",
            "ute fra loftet vi har.",
        ],
    ),
    ("", &["Ute er det mørkt og kaldt,", "inne brenner ovnen;", "katten sover på stolen", "som om huset var hennes."]),
    (
        "Åpent vindu",
        &["Det åpne vinduet slipper inn", "lukten av tang og nyslått gress,", "og alt det andre vi ikke har ord for."],
    ),
    (
        "Morgen",
        &[
            "Morgenen kommer før noen er våken",
            "og setter seg ned ved bordet;",
            "den venter på kaffen",
            "som om den hørte til her.",
        ],
    ),
];

/// A book of songs in Norwegian with two registers at its end, one of titles, where a song without one is by its first
/// line, and one of first lines, each in the order of the alphabet and of the songs alone; in the type *Poems*. With
/// what is said within each register, as the window says it.
pub(crate) fn songbook() -> (Document, BTreeMap<String, Said>) {
    let mut doc = Document { language: Some("nb".into()), title: vec![text("Viser fra kysten")], ..Default::default() };
    doc.contributors = vec![Contributor { name: "Ingrid Solberg".into(), ..Default::default() }];
    doc.sections = SONGS
        .iter()
        .enumerate()
        .map(|(n, (name, verse))| {
            let mut song = section(&format!("sang-{n}"), 1, name, vec![stanza(verse)]);
            // A poem, which it would else not be where the first level of the type is the part.
            (song.depth, song.as_) = (1, Some("poem".into()));
            song
        })
        .collect();
    let register = |id: &str, name: &str| Part {
        as_: "contents".into(),
        element: Some(id.into()),
        title: vec![text(name)],
        ..Default::default()
    };
    let title_page = Part { as_: "title-page".into(), element: Some("tittel".into()), ..Default::default() };
    doc.parts = vec![title_page, register("titler", "Titler"), register("forstelinjer", "Førstelinjer")];
    doc.order = Some(vec![Placed::Part(0), Placed::Sections(0, doc.sections.len()), Placed::Part(1), Placed::Part(2)]);
    let said = |all: Value| serde_json::from_value::<Said>(all).unwrap();
    let within = BTreeMap::from([
        ("titler".to_owned(), said(json!({"contents/order": "alphabet", "contents/of": "poem"}))),
        (
            "forstelinjer".to_owned(),
            said(json!({"contents/lists": "words", "contents/order": "alphabet", "contents/of": "poem"})),
        ),
    ]);
    (doc, within)
}

/// The registers as they are to stand: æ, ø and å last.
pub(crate) const TITLES: [&str; 9] = [
    "Alle fugler",
    "Bølgen",
    "Morgen",
    "Ute er det mørkt og kaldt,",
    "Zinken",
    "Ærlig talt",
    "Øya",
    "Å, kom og se hva sjøen la igjen:",
    "Åpent vindu",
];
pub(crate) const FIRST_LINES: [&str; 9] = [
    "Alle fugler er små når de synger,",
    "Det åpne vinduet slipper inn",
    "Havet slår mot svaberget,",
    "Morgenen kommer før noen er våken",
    "Ute er det mørkt og kaldt,",
    "Zinken på taket har rustet",
    "Ærlig talt, sa hun, jeg visste det ikke,",
    "Øya ligger stille i disen,",
    "Å, kom og se hva sjøen la igjen:",
];

/// The book of songs on its pages: each register on pages of its own, with the songs in its order and the numbers of
/// their pages.
#[test]
fn a_book_of_songs_in_norwegian_has_a_register_of_titles_and_one_of_first_lines() {
    if !pandoc() {
        return;
    }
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
