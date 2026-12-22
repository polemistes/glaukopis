//! What the tests of other crates have of the engine's, by its feature
//! `testing`: the fonts, and what Typst itself knows, for a little document that a test has
//! Typst set; and a book of songs with its registers.

use std::collections::BTreeMap;

use glaukopis_document::fixtures::{lines, text};
use glaukopis_document::{Contributor, Document, Part, Placed, Section};
use serde_json::{Value, json};

pub use crate::read::fonts::fonts;
pub use crate::read::letters::library;
use crate::read::settings::Said;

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
pub fn songbook() -> (Document, BTreeMap<String, Said>) {
    let mut doc = Document { language: Some("nb".into()), title: vec![text("Viser fra kysten")], ..Default::default() };
    doc.contributors = vec![Contributor { name: "Ingrid Solberg".into(), ..Default::default() }];
    doc.sections = SONGS
        .iter()
        .enumerate()
        .map(|(n, (name, verse))| {
            let heading = (!name.is_empty()).then(|| vec![text(name)]);
            let blocks = vec![lines("line", verse.iter().map(|line| (None, *line)).collect())];
            // A poem, which it would else not be where the first level of the type is the part.
            let as_ = Some("poem".into());
            let element = Some(format!("sang-{n}"));
            Section { level: 1, depth: 1, heading, blocks, as_, element, ..Default::default() }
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
pub const TITLES: [&str; 9] = [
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
pub const FIRST_LINES: [&str; 9] = [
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
