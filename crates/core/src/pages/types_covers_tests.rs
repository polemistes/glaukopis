//! The document types *Book cover* and *Presentation*, laid page by page, each tried on a whole document of its kind in English and in
//! Norwegian (typesetting anew, step 24).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib pages::types_covers_tests` writes them as PDFs, to be
//! looked at.

use super::adjusting::Nearer;
use super::flow::{Flow, Stands};
use super::page_tests::tried::show_read;
use super::page_tests::{gallery, in_box, pieces};
use super::paging::Page;
use super::reading_tests::{pandoc, read_whole, section};
use super::types_tests::of_type;
use super::whole_tests;
use crate::document::fixtures::{kind, para, text};
use crate::document::{Block, Contributor, Document, Part, Placed};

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
        numbered: None,
        align: None,
        wrap: None,
    }
}

/// A part of the document, of a kind, with its name and text.
fn part(kind: &str, name: &str, blocks: Vec<Block>) -> Part {
    whole_tests::part(kind, name, blocks)
}

fn by(doc: &mut Document, title: &str, name: &str) {
    doc.title = vec![text(title)];
    doc.contributors = vec![Contributor { name: name.into(), ..Default::default() }];
}

/// The reference style a type has.
fn of_style(id: &str) -> String {
    let resources = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    crate::templates::Templates::new(&resources).get(id).unwrap().style.unwrap()
}

/// The pages of a document of a type, written to be looked at as `type-<id>-<language>`, or with more said of them.
fn pages_by(doc: &Document, id: &str, said: &str, pictures: Option<&std::path::Path>) -> (Flow, Vec<Page>) {
    let design = of_type(id);
    let read = read_whole(doc, &design, &Nearer::default(), &of_style(id), pictures.map(Into::into));
    let language = doc.language.as_deref().unwrap_or("en");
    show_read(doc, &design, &format!("type-{id}{said}-{language}"), read)
}

/// The element whose pages a page is, by its name.
fn name_on(flow: &Flow, page: &Page) -> Option<String> {
    page.on.map(|n| flow.read.elements[n].name.clone())
}

/// How large what stands in a box of a page is, of what it would be.
fn scales(page: &Page, name: &str) -> Vec<f64> {
    pieces(page).filter(|(b, _)| &*b.name == name).map(|(_, piece)| piece.scale()).collect()
}

/// Nothing on the page has too little room.
fn nothing_over(page: &Page) {
    for b in &page.boxes {
        assert!(!b.over, "{} is full on page {}", b.name, page.number);
    }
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
    doc.parts = vec![part("title-page", "", vec![])];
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
        let doc = a_presentation(t, &all);
        let (flow, pages) = pages_by(&doc, "presentation", "", Some(folder.path()));
        let names = slides(t);
        // A title page, and then each element a page of its own, as wide as a screen.
        assert_eq!(pages.len(), 1 + names.len(), "{:?}", pages.iter().map(|p| name_on(&flow, p)).collect::<Vec<_>>());
        for page in &pages {
            assert_eq!((page.width, page.height), (960.0, 540.0));
            nothing_over(page);
        }
        let title = in_box(&flow, &pages[0], "text");
        assert!(title.contains(t.says("Owls at Night", "Ugler om natten")), "{title}");
        assert!(title.contains(t.says("Minerva Strix", "Ingrid Ugla")), "{title}");
        for (page, name) in pages[1..].iter().zip(names) {
            assert_eq!(name_on(&flow, page).as_deref(), Some(name));
            assert!(page.opens);
            let over = in_box(&flow, page, "name");
            assert_eq!(over.split_whitespace().collect::<Vec<_>>(), name.split_whitespace().collect::<Vec<_>>());
            assert!(!in_box(&flow, page, "text").contains(name), "the name stands over the page, not in its text");
        }
        // The text that is too much for its page is made smaller there, and the rest are as large as they are.
        let long = &pages[6];
        let sizes = scales(long, "text");
        assert!(sizes.iter().all(|s| *s < 0.95 && *s >= 0.5), "{sizes:?}");
        assert!(scales(&pages[1], "text").iter().all(|s| *s == 1.0));
        // A picture alone fills what the page has room for.
        let sky = &pages[4];
        let shown: Vec<_> = pieces(sky)
            .flat_map(|(_, piece)| piece.filled.things.iter().map(move |put| (piece, put)))
            .filter(|(_, put)| matches!(put.what, Stands::Picture { .. }))
            .collect();
        assert_eq!(shown.len(), 1);
    }
}

/// The design of a type with some of its choices taken.
fn of_type_with(id: &str, chosen: &[(&str, &str)]) -> super::design::Design {
    use serde::Deserialize;
    let resources = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let chosen = chosen.iter().map(|(a, b)| ((*a).to_owned(), (*b).to_owned())).collect();
    super::design::Design::deserialize(&crate::templates::Templates::new(&resources).design_with(id, &chosen)).unwrap()
}

/// The pages of a document by a type with some of its choices, as `type-<id>-<said>-<language>`.
fn chosen_pages(
    doc: &Document,
    id: &str,
    said: &str,
    chosen: &[(&str, &str)],
    pictures: Option<&std::path::Path>,
) -> (Flow, Vec<Page>) {
    let design = of_type_with(id, chosen);
    let read = read_whole(doc, &design, &Nearer::default(), &of_style(id), pictures.map(Into::into));
    let language = doc.language.as_deref().unwrap_or("en");
    show_read(doc, &design, &format!("type-{id}-{said}-{language}"), read)
}

#[test]
fn the_choices_of_a_presentation_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let chosen = [("page", "4x3"), ("ground", "dark"), ("font", "libertinus-sans"), ("numbers", "none")];
    let doc = a_presentation(Norwegian, &all);
    let (flow, pages) = chosen_pages(&doc, "presentation", "chosen", &chosen, Some(folder.path()));
    assert_eq!(pages.len(), 1 + slides(Norwegian).len());
    for page in &pages {
        assert_eq!((page.width, page.height), (720.0, 540.0));
        assert!(page.ground.is_some());
        assert!(page.boxes.iter().all(|b| &*b.name != "number"), "{}", page.number);
        nothing_over(page);
    }
    assert_eq!(flow.read.asides.text.font, "Libertinus Sans");
}

// ---- a book cover

/// The cover of a novel: its title, subtitle and author from what the document says of itself, a picture in its own
/// text, the blurb and what is said of the author.
pub(super) fn a_cover(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    by(&mut doc, t.says("The Owl and the City", "Uglen og byen"), t.says("Minerva Strix", "Ingrid Ugla"));
    doc.subtitle = Some(t.says("A novel", "Roman").into());
    let mut own = section("cover", 0, "", vec![picture(&all[1], "f1", "")]);
    own.heading = None;
    doc.sections = vec![own];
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
    doc.parts = vec![
        part("blurb", t.says("Blurb", "Baksidetekst"), blurb),
        part("about-the-author", t.says("About the author", "Om forfatteren"), vec![t.prose(38, 4)]),
    ];
    doc.order = Some(vec![Placed::Part(0), Placed::Part(1), Placed::Sections(0, doc.sections.len())]);
    doc
}

/// The box of a page by its name.
fn the<'a>(page: &'a Page, name: &str) -> &'a super::paging::PageBox {
    page.boxes.iter().find(|b| &*b.name == name).unwrap_or_else(|| panic!("no box {name} on page {}", page.number))
}

#[test]
fn a_book_cover_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        let doc = a_cover(t, &all);
        let (flow, pages) = pages_by(&doc, "book-cover", "", Some(folder.path()));
        // One sheet: the back, the spine of a book of 240 pages on paper of 80 grams, and the front.
        assert_eq!(pages.len(), 1);
        let sheet = &pages[0];
        let (page, spine) = (354.33, 120.0 * 0.1 / 25.4 * 72.0);
        assert!((sheet.width - (2.0 * page + spine)).abs() < 0.1, "{}", sheet.width);
        assert_eq!(sheet.folds.len(), 2);
        assert!(
            (sheet.folds[0] - page).abs() < 0.1 && (sheet.folds[1] - page - spine).abs() < 0.1,
            "{:?}",
            sheet.folds
        );
        assert!(sheet.past > 0.0);
        nothing_over(sheet);
        // Each thing stands in its panel.
        let within = |name: &str, from: f64, to: f64| {
            let room = the(sheet, name).room;
            assert!(room.x >= from - 0.01 && room.x + room.width <= to + 0.01, "{name}: {room:?} not in {from}–{to}");
        };
        within("blurb", 0.0, page);
        within("title", page + spine, sheet.width);
        within("author", page + spine, sheet.width);
        within("picture", page + spine, sheet.width);
        assert!(in_box(&flow, sheet, "blurb").contains(t.says("One winter night", "En vinternatt")));
        assert!(in_box(&flow, sheet, "about").split_whitespace().count() > 20);
        // The title and the author run along the spine.
        for name in ["spine-title", "spine-author"] {
            let b = the(sheet, name);
            assert_eq!(b.turn, 90.0);
            let middle = b.room.x + b.room.width / 2.0;
            assert!((middle - (page + spine / 2.0)).abs() < 0.5, "{name}: {:?}", b.room);
        }
        let shown = pieces(sheet).flat_map(|(_, piece)| &piece.filled.things);
        assert_eq!(shown.filter(|put| matches!(put.what, Stands::Picture { .. })).count(), 1);
        let _ = name_on(&flow, sheet);
    }
}

#[test]
fn the_choices_of_a_book_cover_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let chosen = [("page", "6x9in"), ("spine", "foot"), ("picture", "whole"), ("ground", "white"), ("font", "inter")];
    let doc = a_cover(Norwegian, &all);
    let (_, pages) = chosen_pages(&doc, "book-cover", "chosen", &chosen, Some(folder.path()));
    assert_eq!(pages.len(), 1);
    let sheet = &pages[0];
    let spine = 120.0 * 0.1 / 25.4 * 72.0;
    assert!((sheet.width - (2.0 * 432.0 + spine)).abs() < 0.1 && sheet.height == 648.0, "{}", sheet.width);
    nothing_over(sheet);
    // The spine reads from the foot up, and the picture reaches past the edges of the front.
    assert_eq!(the(sheet, "spine-title").turn, -90.0);
    let picture = the(sheet, "picture").room;
    assert!(picture.x + picture.width > sheet.width && picture.foot() > sheet.height, "{picture:?}");
    assert!((picture.x - 432.0 - spine).abs() < 0.1, "{picture:?}");
}
