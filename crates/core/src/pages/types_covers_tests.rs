//! The document types *Book cover* and *Presentation*, laid page by page, each tried on a whole document of its kind
//! in English and in Norwegian, with what every type holds (`types_tests.rs`).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib pages::types_covers_tests` writes them as PDFs, to be
//! looked at.

use super::page_tests::gallery;
use super::reading_tests::{pandoc, section};
use super::types_tests::{by_type, by_type_with, filled, of_style, of_type_with, tried};
use super::whole_tests;
use crate::document::fixtures::{kind, para, text};
use crate::document::{Block, Contributor, Document, Placed};

/// The language a document is written in, with words of it to fill its text.
#[derive(Clone, Copy, PartialEq)]
pub(super) enum Tongue {
    English,
    Norwegian,
}

use Tongue::{English, Norwegian};

impl Tongue {
    fn tag(self) -> &'static str {
        match self {
            English => "en",
            Norwegian => "nb",
        }
    }

    /// English, or the same in Norwegian.
    fn says<'a>(self, english: &'a str, norwegian: &'a str) -> &'a str {
        if self == English { english } else { norwegian }
    }

    /// Words enough for a sentence of so many, never the same twice.
    fn words(self, count: usize, from: usize) -> String {
        let all = match self {
            English => {
                "the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements \
                escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to \
                fly only when day is already ending whatever morning had left unexplained was considered carefully \
                without haste"
            }
            Norwegian => {
                "uglen fløy stille over de mørke jordene mens byen sov og ingenting som rørte seg under murene \
                unngikk de store lysende øynene visdom sier filosofene begynner først å fly når dagen allerede \
                holder på å ende og det morgenen hadde latt stå uforklart ble vurdert nøye uten hast i \
                observasjonsperioden mellom universitetsbiblioteket og forskningsstasjonen ble lysforholdene \
                undersøkt grundig av nattsynsgruppen"
            }
        };
        let all: Vec<&str> = all.split_whitespace().collect();
        let of: Vec<&str> = (0..count).map(|n| all[(from + n * n * 7 + n * 3) % all.len()]).collect();
        let mut out = of.join(" ");
        if let Some(first) = out.get(..1) {
            out = first.to_uppercase() + &out[1..];
        }
        out
    }

    /// A paragraph of so many words.
    fn prose(self, count: usize, from: usize) -> Block {
        para(vec![text(&format!("{}.", self.words(count, from)))])
    }

    /// An item of a list, of so many words.
    fn item(self, count: usize, from: usize) -> Block {
        kind("item", vec![text(&self.words(count, from))])
    }
}

/// A picture with what is said of it.
fn picture((file, extension): &(String, &str), id: &str, caption: &str) -> Block {
    Block::Figure {
        id: id.into(),
        file: file.clone(),
        extension: (*extension).into(),
        name: "a picture".into(),
        caption: vec![text(caption)],
        alt: "what it shows".into(),
        width: 100,
        label: None,
        align: None,
        wrap: None,
    }
}

fn by(doc: &mut Document, title: &str, name: &str) {
    doc.title = vec![text(title)];
    doc.contributors = vec![Contributor { name: name.into(), ..Default::default() }];
}

// ---- a presentation

/// The names of the elements of a presentation, in their order: those under the document, and those under one of them.
fn slides(t: Tongue) -> [&'static str; 7] {
    [
        t.says("Why owls see in the dark", "Hvorfor ugler ser i mørket"),
        t.says("The eye", "Øyet"),
        t.says("Rods and cones", "Staver og tapper"),
        t.says("A night sky", "En nattehimmel"),
        t.says(
            "What the farmers of the valley told us about the owls in their barns over three winters",
            "Hva bøndene i dalen fortalte oss om uglene i låvene sine gjennom tre vintre",
        ),
        t.says("Everything we know", "Alt vi vet"),
        t.says("Questions?", "Spørsmål?"),
    ]
}

/// A talk: its title, the elements under the document each a page, one of them with two under it, pictures, a table, a
/// page with far more text than it has room for, and one with nothing but its name.
fn a_presentation(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    by(&mut doc, t.says("Owls at Night", "Ugler om natten"), t.says("Minerva Strix", "Ingrid Ugla"));
    doc.subtitle = Some(t.says("What we learnt in three winters", "Hva vi lærte på tre vintre").into());
    doc.date = Some(t.says("15 December 2026", "15. desember 2026").into());
    let names = slides(t);
    let counted = {
        let heads = [t.says("Winter", "Vinter"), t.says("Barns", "Låver"), t.says("Owls", "Ugler")];
        let cell = |r: usize, c: usize| {
            let said = match (r, c) {
                (0, c) => heads[c].to_owned(),
                (r, 0) => format!("{}", 2023 + r),
                (r, c) => ((r * 7 + c * 13) % 23 + 4).to_string(),
            };
            vec![text(&said)]
        };
        let mut table = super::table_tests::table(4, 3, cell);
        table.id = "t1".into();
        table.caption = vec![text(t.says("Owls counted, winter by winter.", "Ugler talt, vinter for vinter."))];
        Block::Table(table)
    };
    let sections = [
        (1, names[0], vec![t.item(9, 1), t.item(12, 2), t.item(7, 3)]),
        (1, names[1], vec![t.prose(14, 4)]),
        (2, names[2], vec![t.item(8, 5), t.item(10, 6), picture(&all[0], "f1", t.says("Dusk.", "Skumring."))]),
        (2, names[3], vec![picture(&all[1], "f2", t.says("The sky over the barn.", "Himmelen over låven."))]),
        (1, names[4], vec![counted, t.prose(12, 7)]),
        (1, names[5], (0..5).map(|n| t.prose(36 + n * 7 % 12, n * 3)).collect()),
        (1, names[6], vec![]),
    ];
    for (n, (level, name, blocks)) in sections.into_iter().enumerate() {
        doc.sections.push(section(&format!("s{n}"), level, name, blocks));
    }
    doc.parts = vec![whole_tests::part("title-page", "", vec![])];
    doc.order = Some(vec![Placed::Part(0), Placed::Sections(0, doc.sections.len())]);
    doc
}

#[test]
fn a_presentation_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        by_type(&a_presentation(t, &all), "presentation", Some(folder.path()));
    }
}

#[test]
fn the_choices_of_a_presentation_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let chosen = [("page", "4x3"), ("ground", "dark"), ("font", "libertinus-sans"), ("numbers", "none")];
    by_type_with(&a_presentation(Norwegian, &all), "presentation", "chosen", &chosen, Some(folder.path()));
}

// ---- a book cover

/// The cover of a novel: its title, subtitle and author from what the document says of itself, the blurb and what is
/// said of the author, each an element of its own, which the writer drags into the frames of the cover.
pub(super) fn a_cover(t: Tongue) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    by(&mut doc, t.says("The Owl and the City", "Uglen og byen"), t.says("Minerva Strix", "Ingrid Ugla"));
    doc.subtitle = Some(t.says("A novel", "Roman").into());
    let blurb = vec![
        para(vec![text(t.says(
            "One winter night an owl comes down from the hill above Athens and does not go back.",
            "En vinternatt kommer en ugle ned fra åsen over Athen, og den drar ikke tilbake.",
        ))]),
        t.prose(60, 1),
        t.prose(45, 9),
        para(vec![text(t.says(
            "“A book to read by lamplight, slowly.” — The Evening Paper",
            "«En bok å lese ved lampelys, langsomt.» — Kveldsavisen",
        ))]),
    ];
    let element = |id: &str, name: &str, blocks: Vec<Block>| {
        let mut one = section(id, 1, name, blocks);
        one.depth = 1;
        one
    };
    doc.sections = vec![
        element("blurb", "", blurb),
        element("about", t.says("About the author", "Om forfatteren"), vec![t.prose(38, 4)]),
    ];
    doc.order = Some(vec![Placed::Sections(0, doc.sections.len())]);
    doc
}

/// The design of a cover with some of its choices taken, its frames given the blurb, what is said of the author and a
/// picture, as the writer drags them there.
pub(super) fn cover_design(chosen: &[(&str, &str)], all: &[(String, &'static str); 4]) -> super::design::Design {
    filled(&of_type_with("book-cover", chosen), &["blurb", "about"], &all[1..2])
}

#[test]
fn a_book_cover_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        let doc = a_cover(t);
        let name = format!("type-book-cover-{}", t.tag());
        tried(&doc, &cover_design(&[], &all), &name, &of_style("book-cover"), Some(folder.path()));
    }
}

#[test]
fn the_choices_of_a_book_cover_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let chosen = [("page", "6x9in"), ("spine", "foot"), ("picture", "whole"), ("ground", "white"), ("font", "inter")];
    let design = cover_design(&chosen, &all);
    let doc = a_cover(Norwegian);
    tried(&doc, &design, "type-book-cover-chosen-nb", &of_style("book-cover"), Some(folder.path()));
}
