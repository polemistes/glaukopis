//! The document types *Picture book* and *Magazine*, laid page by page, each tried on a whole document of its kind in English and in
//! Norwegian (typesetting anew, step 24).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib pages::types_pictures_tests` writes them as PDFs, to be
//! looked at.

use std::path::Path;

use super::adjusting::Nearer;
use super::design::Design;
use super::flow::{Flow, Stands};
use super::page_tests::tried::show_read;
use super::page_tests::{in_box, pieces};
use super::paging::Page;
use super::reading_tests::{pandoc, read_whole, section};
use super::types_tests::of_type;
use super::whole_tests;
use crate::document::fixtures::{para, text};
use crate::document::{Block, Contributor, Document, Placed};

/// The language a document is written in.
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
}

/// A picture painted for a test: a sky that shades into another colour, hills, and a round sun or moon, each by its
/// number, kept in a folder as the library keeps its files.
fn painted(folder: &Path, n: usize, width: u32, height: u32) -> (String, &'static str) {
    use sha2::Digest;
    let skies: [([f32; 3], [f32; 3]); 6] = [
        ([0.10, 0.14, 0.32], [0.55, 0.42, 0.62]),
        ([0.48, 0.70, 0.90], [0.95, 0.90, 0.78]),
        ([0.95, 0.62, 0.35], [0.98, 0.88, 0.62]),
        ([0.20, 0.30, 0.55], [0.85, 0.55, 0.45]),
        ([0.60, 0.82, 0.95], [0.85, 0.95, 0.98]),
        ([0.05, 0.08, 0.20], [0.20, 0.25, 0.45]),
    ];
    let (top, low) = skies[n % skies.len()];
    let (sun_x, sun_y, sun_r) = (0.2 + 0.6 * ((n * 37 % 10) as f32 / 10.0), 0.28, 0.09);
    let mut image = image::RgbImage::new(width, height);
    for (x, y, pixel) in image.enumerate_pixels_mut() {
        let (fx, fy) = (x as f32 / width as f32, y as f32 / height as f32);
        let hill = 0.62 + 0.08 * (fx * 6.0 + n as f32).sin() + 0.04 * (fx * 15.0 + n as f32 * 2.0).sin();
        let far = 0.55 + 0.06 * (fx * 3.0 + n as f32 * 3.0).cos();
        let aspect = width as f32 / height as f32;
        let sun = ((fx - sun_x) * aspect).hypot(fy - sun_y) < sun_r;
        let colour = if fy > hill {
            let dark = (fy - hill) * 0.6;
            [0.25 - dark, 0.48 - dark, 0.22 - dark * 0.5]
        } else if fy > far {
            [0.35, 0.55, 0.45]
        } else if sun {
            if n.is_multiple_of(3) { [0.95, 0.93, 0.80] } else { [0.98, 0.80, 0.25] }
        } else {
            let t = fy / far;
            [top[0] + (low[0] - top[0]) * t, top[1] + (low[1] - top[1]) * t, top[2] + (low[2] - top[2]) * t]
        };
        *pixel = image::Rgb(colour.map(|c| (c.clamp(0.0, 1.0) * 255.0) as u8));
    }
    let mut bytes = std::io::Cursor::new(Vec::new());
    image.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
    let bytes = bytes.into_inner();
    let hash: String = sha2::Sha256::digest(&bytes).iter().map(|b| format!("{b:02x}")).collect();
    let stored = crate::library::attachments::path_for(&hash, "picture.png");
    let file = crate::library::attachments::absolute(folder, &stored).unwrap();
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, bytes).unwrap();
    (hash, "png")
}

/// A picture of a text, as the writer puts it in.
fn picture((file, extension): &(String, &str), id: &str, caption: &str, width: u8) -> Block {
    Block::Figure {
        id: id.into(),
        file: file.clone(),
        extension: (*extension).into(),
        name: "a picture".into(),
        caption: if caption.is_empty() { vec![] } else { vec![text(caption)] },
        alt: "what it shows".into(),
        width,
        numbered: None,
        align: None,
        wrap: None,
    }
}

/// The parts, the first so many before the text and the rest after it.
fn in_order(doc: &mut Document, before: usize) {
    let after = before..doc.parts.len();
    let order =
        (0..before).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len())]).chain(after.map(Placed::Part));
    doc.order = Some(order.collect());
}

/// The pages of a document of a type, written to be looked at under a name.
fn pages_of(doc: &Document, design: &Design, name: &str, pictures: &Path) -> (Flow, Vec<Page>) {
    let read = read_whole(doc, design, &Nearer::default(), "chicago-notes-bibliography", Some(pictures.to_owned()));
    show_read(doc, design, name, read)
}

/// The design of a type with some of its choices taken.
fn of_type_with(id: &str, chosen: &[(&str, &str)]) -> Design {
    use serde::Deserialize;
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let chosen = chosen.iter().map(|(a, b)| ((*a).to_owned(), (*b).to_owned())).collect();
    Design::deserialize(&crate::templates::Templates::new(&resources).design_with(id, &chosen)).unwrap()
}

/// The pictures that stand on a page, each with the box it is in and where it is.
fn pictures_on(page: &Page) -> Vec<(&str, super::sheet::Rect)> {
    let mut out = Vec::new();
    for (of, piece) in pieces(page) {
        for put in &piece.filled.things {
            if let Stands::Picture { width, height, .. } = put.what {
                let (x, y) = piece.at(put);
                out.push((&*of.name, super::sheet::Rect { x, y, width, height }));
            }
        }
    }
    out
}

/// Holds that no box of any page has more than it has room for.
fn nothing_is_over(pages: &[Page]) {
    for page in pages {
        for of in &page.boxes {
            assert!(!of.over, "{} is full on page {}", of.name, page.number);
        }
    }
}

// ---- a picture book

/// The words of a picture book, a spread each.
fn story(t: Tongue) -> Vec<&'static str> {
    match t {
        English => vec![
            "Every night, when the moon came up over the hill, Little Owl opened her eyes.",
            "“Good morning!” she said to the dark. But the dark said nothing at all.",
            "The mice were asleep. The rabbits were asleep. Even the wind had gone to bed.",
            "“Is nobody awake but me?” asked Little Owl. She flew to the old oak tree to look.",
            "In the oak tree sat a squirrel, curled up in his tail. He was snoring.",
            "She flew over the river, where the water was silver. The fish were asleep under the stones.",
            "She flew over the town, where every window was dark. One light was on.",
            "In the window sat a girl with a book. She could not sleep either.",
            "“Hello,” said Little Owl. “Hello,” said the girl. “What are you reading?”",
            "“It is a story about an owl,” said the girl, “who was awake all night.” Little Owl laughed.",
            "So the girl read, and Little Owl listened, until the sky in the east turned pink.",
            "Then they both yawned. “Good night,” said the girl. “Good morning,” said Little Owl. And they went to sleep.",
        ],
        Norwegian => vec![
            "Hver kveld, når månen kom opp over åsen, åpnet Lille Ugle øynene.",
            "«God morgen!» sa hun til mørket. Men mørket sa ingenting.",
            "Musene sov. Kaninene sov. Til og med vinden hadde lagt seg.",
            "«Er det ingen som er våkne, bare meg?» spurte Lille Ugle. Hun fløy til det gamle eiketreet for å se.",
            "I eiketreet satt et ekorn, krøllet sammen i halen sin. Det snorket.",
            "Hun fløy over elven, der vannet var sølv. Fiskene sov under steinene.",
            "Hun fløy over byen, der alle vinduene var mørke. Ett lys var tent.",
            "I vinduet satt en jente med en bok. Hun fikk ikke sove, hun heller.",
            "«Hei», sa Lille Ugle. «Hei», sa jenta. «Hva leser du?»",
            "«Det er en fortelling om en ugle», sa jenta, «som var våken hele natten.» Lille Ugle lo.",
            "Så leste jenta, og Lille Ugle lyttet, til himmelen i øst ble rosa.",
            "Så gjespet de begge to. «God natt», sa jenta. «God morgen», sa Lille Ugle. Og så sovnet de.",
        ],
    }
}

/// A picture book of twelve spreads, each with its picture, one with a second picture after its words and one with
/// words in two paragraphs; with a title page, the fine print and a dedication before them.
pub(super) fn a_picture_book(t: Tongue, folder: &Path) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    doc.title = vec![text(t.says("Little Owl Is Awake", "Lille Ugle er våken"))];
    doc.contributors = vec![
        Contributor { name: t.says("Minerva Strix", "Ingrid Ugla").into(), ..Default::default() },
        Contributor { name: t.says("Bubo Bubo", "Hubro Hubro").into(), ..Default::default() },
    ];
    for (n, words) in story(t).into_iter().enumerate() {
        // As wide as two pages, as a picture across a spread is drawn.
        let shown = painted(folder, n, 2400, 1200);
        let mut blocks = vec![picture(&shown, &format!("p{n}"), "", 100)];
        if n == 9 {
            // Its words in two paragraphs, the last sentence by itself.
            let quoted = words.rfind(['”', '»']).unwrap();
            let (first, last) = words.split_at(quoted + words[quoted..].chars().next().unwrap().len_utf8());
            blocks.push(para(vec![text(first.trim())]));
            blocks.push(para(vec![text(last.trim())]));
        } else {
            blocks.push(para(vec![text(words)]));
        }
        if n == 6 {
            // A second picture: the light in the window.
            blocks.push(picture(&painted(folder, 5, 600, 400), "p6b", "", 60));
        }
        // Named by the writer, as an element in the tree is, though the name is not printed.
        let name = format!("{} {}", t.says("Spread", "Oppslag"), n + 1);
        let mut spread = section(&format!("s{n}"), 1, &name, blocks);
        spread.depth = 1;
        doc.sections.push(spread);
    }
    let lines = |all: &[&str]| all.iter().map(|line| para(vec![text(line)])).collect::<Vec<_>>();
    doc.parts = vec![
        whole_tests::part("title-page", "", vec![]),
        whole_tests::part(
            "copyright",
            "",
            lines(&[
                t.says("Text © Minerva Strix 2026", "Tekst © Ingrid Ugla 2026"),
                t.says("Pictures © Bubo Bubo 2026", "Bilder © Hubro Hubro 2026"),
                t.says("Set in Andika with Glaukopis", "Satt med Andika i Glaukopis"),
            ]),
        ),
        whole_tests::part(
            "dedication",
            "",
            lines(&[t.says("For everyone who cannot sleep", "Til alle som ikke får sove")]),
        ),
    ];
    in_order(&mut doc, 3);
    doc
}

/// The picture book's design, with its seventh spread laid by hand as a writer lays it: its first picture on the page
/// at the left, and its words under the second on the page facing it.
pub(super) fn spread_by_hand(design: &Design) -> Design {
    use serde::Deserialize;
    let mut said = serde_json::to_value(design).unwrap();
    said["uses"]["#s6"] = serde_json::json!({"page": "picture", "then": ["spot"]});
    Design::deserialize(&said).unwrap()
}

/// The page that some words begin on, by its number from 0.
fn words_on(flow: &Flow, pages: &[Page], words: &str) -> usize {
    let first = words.split(' ').take(6).collect::<Vec<_>>().join(" ");
    pages.iter().position(|page| in_box(flow, page, "text").contains(&first)).unwrap()
}

#[test]
fn a_picture_book_by_its_type() {
    if !pandoc() {
        return;
    }
    let folder = tempfile::tempdir().unwrap();
    let design = spread_by_hand(&of_type("picture-book"));
    for t in [English, Norwegian] {
        let doc = a_picture_book(t, folder.path());
        let (flow, pages) = pages_of(&doc, &design, &format!("type-picture-book-{}", t.tag()), folder.path());
        nothing_is_over(&pages);
        assert!(pages.iter().all(|page| (page.width, page.height) == (612.0, 612.0)));
        // The title page, the fine print and the dedication on pages of their own; then the spreads, the last ending the
        // book on a page at the right.
        assert_eq!(pages.len(), 3 + 2 * 12);
        assert!(in_box(&flow, &pages[0], "text").starts_with(t.says("Little Owl Is Awake", "Lille Ugle er våken")));
        // Each spread on two pages that face each other: its picture across both from the page at the left, to the
        // edges and past them, and its words over it at the foot of the page at the right.
        for (n, words) in story(t).iter().enumerate().filter(|(n, _)| *n != 6) {
            let at = words_on(&flow, &pages, words);
            assert_eq!(at, 3 + 2 * n + 1, "the words of {n}");
            let shown = pictures_on(&pages[at - 1]);
            assert_eq!(shown.len(), 1, "{n}");
            let (name, room) = shown[0];
            assert_eq!(name, "picture");
            assert!(room.x <= -9.0 && room.y <= -9.0 && room.x + room.width >= 2.0 * 612.0 + 9.0, "{room:?}");
            assert!(room.y + room.height >= 621.0);
            let words = pages[at].boxes.iter().find(|b| &*b.name == "text").unwrap();
            assert!(words.room.y > 612.0 / 2.0, "{:?}", words.room);
        }
        // The seventh, laid by hand: its first picture on the page at the left alone, and its words under the second.
        let spot = &pages[3 + 2 * 6 + 1];
        assert_eq!(spot.design.as_deref(), Some("spot"));
        let shown = pictures_on(spot);
        assert_eq!(shown.iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["picture"]);
        let words = spot.boxes.iter().find(|b| &*b.name == "text").unwrap();
        assert!(words.room.y >= shown[0].1.y + shown[0].1.height, "{:?} under {:?}", words.room, shown[0].1);
        assert_eq!(words_on(&flow, &pages, story(t)[6]), 3 + 2 * 6 + 1);
        let alone = pictures_on(&pages[3 + 2 * 6]);
        // It ends at the fold: what reaches past it is printed on the page that faces it.
        assert!(alone.len() == 1 && (alone[0].1.x + alone[0].1.width - 612.0).abs() < 0.01, "{alone:?}");
    }
}

/// The choices of a picture book: a page each with the words over its picture, on pages that lie, in larger letters;
/// words made smaller where they are too many for the band of a spread; and the picture on the page at the left with
/// the words on the page facing it, a second picture among them.
#[test]
fn the_choices_of_a_picture_book_hold() {
    if !pandoc() {
        return;
    }
    let folder = tempfile::tempdir().unwrap();
    let doc = a_picture_book(English, folder.path());
    let design = of_type_with("picture-book", &[("page", "landscape"), ("spread", "over"), ("size", "larger")]);
    let (flow, pages) = pages_of(&doc, &design, "type-picture-book-over-en", folder.path());
    nothing_is_over(&pages);
    assert!(pages.iter().all(|page| (page.width, page.height) == (792.0, 612.0)));
    for words in story(English) {
        let at = &pages[words_on(&flow, &pages, words)];
        // On the picture, at its foot.
        assert_eq!(pictures_on(at).iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["picture"]);
        let words = at.boxes.iter().find(|b| &*b.name == "text").unwrap();
        assert!(words.room.y > 612.0 / 2.0, "{:?}", words.room);
    }
    // Words too many for the band at the foot of a spread are made smaller there, and all of them stand on it.
    let mut long = a_picture_book(English, folder.path());
    let more = story(English)[1..4].join(" ");
    long.sections[0].blocks.push(para(vec![text(&more)]));
    let (flow, pages) = pages_of(&long, &of_type("picture-book"), "type-picture-book-long-en", folder.path());
    nothing_is_over(&pages);
    let words = &pages[3 + 1];
    assert!(in_box(&flow, words, "text").ends_with("tree to look."), "{}", in_box(&flow, words, "text"));
    let smaller =
        pieces(words).filter(|(of, _)| &*of.name == "text").map(|(_, piece)| piece.scale()).fold(1.0, f64::min);
    assert!((0.6..1.0).contains(&smaller), "{smaller}");
    let design = of_type_with("picture-book", &[("spread", "facing")]);
    let (flow, pages) = pages_of(&doc, &design, "type-picture-book-facing-en", folder.path());
    nothing_is_over(&pages);
    for (n, words) in story(English).into_iter().enumerate() {
        let at = words_on(&flow, &pages, words);
        assert_eq!(at, 3 + 2 * n + 1, "the words of {n}");
        let (name, room) = pictures_on(&pages[at - 1])[0];
        assert!(name == "picture" && room.x <= -9.0 && (room.x + room.width - 612.0).abs() < 0.01, "{room:?}");
    }
    let seventh = &pages[3 + 2 * 6 + 1];
    assert_eq!(pictures_on(seventh).iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["text"]);
}

// ---- a magazine

impl Tongue {
    /// A sentence of so many words, never the same twice, from words that a magazine about the night might use.
    fn sentence(self, count: usize, from: usize) -> String {
        let all = match self {
            English => {
                "the owls of the valley hunt along the hedges after dark and few of the farmers who share their land \
                have ever seen one at work though most have heard them calling over the barns in the long winter \
                evenings when the frost settles early and the mice come out to the stacks of hay that stand by \
                the river under a sky so clear that every star can be counted by anyone patient enough to wait"
            }
            Norwegian => {
                "uglene i dalen jakter langs hekkene etter mørkets frembrudd og få av bøndene som deler jorden med dem \
                har noen gang sett en i arbeid selv om de fleste har hørt dem rope over låvene de lange \
                vinterkveldene når frosten legger seg tidlig og musene kommer ut til høystakkene som står ved \
                elven under en himmel så klar at hver stjerne kan telles av den som er tålmodig nok til å vente"
            }
        };
        let all: Vec<&str> = all.split_whitespace().collect();
        let of: Vec<&str> = (0..count).map(|n| all[(from * 13 + n * n * 7 + n * 3) % all.len()]).collect();
        let out = of.join(" ");
        let mut letters = out.chars();
        let first = letters.next().map(|c| c.to_uppercase().to_string()).unwrap_or_default();
        format!("{first}{}.", letters.as_str())
    }

    /// A paragraph of a few sentences.
    fn paragraph(self, sentences: usize, from: usize) -> Block {
        let said: Vec<String> = (0..sentences).map(|n| self.sentence(9 + (from + n * 5) % 13, from * 7 + n)).collect();
        para(vec![text(&said.join(" "))])
    }

    fn paragraphs(self, count: usize, from: usize) -> Vec<Block> {
        (0..count).map(|n| self.paragraph(3 + (from + n) % 4, from + n)).collect()
    }
}

/// An element of the document, so deep.
fn element(id: &str, depth: u8, name: &str, blocks: Vec<Block>) -> crate::document::Section {
    let mut of = section(id, depth, name, blocks);
    of.depth = depth;
    of
}

/// An element of a kind, so deep.
fn of_kind(id: &str, kind: &str, depth: u8, blocks: Vec<Block>) -> crate::document::Section {
    crate::document::Section { kind: Some(kind.into()), ..element(id, depth, "", blocks) }
}

/// Who wrote an article, as its Document properties say and a title block under it prints: the byline. It stands
/// after the standfirst, and the article's text in an element after it.
fn byline(id: &str, of: (usize, usize), title: &str, names: &[&str]) -> crate::document::Section {
    use crate::document::{About, Made};
    let contributors = names.iter().map(|name| Contributor { name: (*name).into(), ..Default::default() }).collect();
    let about = About { title: vec![text(title)], contributors, ..Default::default() };
    crate::document::Section { made: Some(Made { of, about: Some(about) }), ..of_kind(id, "title-page", 2, vec![]) }
}

/// A magazine of four articles: the cover's own words and picture, the contents, an article that runs as the type
/// has it, one laid by hand with a picture that its text goes round and a pull quote, a picture essay, and a short
/// piece without a picture.
pub(super) fn a_magazine(t: Tongue, folder: &Path) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    doc.title = vec![text(t.says("Nocturne", "Nattsyn"))];
    doc.date = Some(t.says("Winter 2026", "Vinter 2026").into());
    let shown = |n: usize, id: &str, caption: &str| picture(&painted(folder, n, 1500, 1000), id, caption, 100);
    // The document's own text is the editor's letter, after its picture, which is the cover's.
    let mut letter = vec![picture(&painted(folder, 0, 1000, 1400), "cover", "", 100)];
    letter.extend(t.paragraphs(4, 150));
    let mut sections = vec![crate::document::Section {
        level: 0,
        blocks: letter,
        element: Some("magazine".into()),
        ..Default::default()
    }];
    // The lines on the cover, an element without a name that a box of the cover is told to carry.
    sections.push(element("lines", 1, "", lines_of(t).iter().map(|line| para(vec![text(line)])).collect()));
    // An article as the type has it: its standfirst and byline, its text with crossheads and a picture in it.
    let long = t.says("The Long Night", "Den lange natten");
    let at = sections.len();
    sections.push(element("a1", 1, long, vec![]));
    sections.push(of_kind(
        "a1-s",
        "standfirst",
        2,
        vec![para(vec![text(t.says(
            "For three months the sun does not rise over the valley. We spent the winter with the owls who hunt there, and with the people who listen for them.",
            "I tre måneder står ikke solen opp over dalen. Vi tilbrakte vinteren med uglene som jakter der, og med menneskene som lytter etter dem.",
        ))])],
    ));
    sections.push(byline("a1-by", (at, at + 6), long, &[t.says("Minerva Strix", "Ingrid Ugla")]));
    let mut first = vec![shown(1, "a1-p", "")];
    first.extend(t.paragraphs(7, 1));
    sections.push(element("a1-t", 2, "", first));
    let mut more = t.paragraphs(4, 20);
    more.insert(
        2,
        shown(
            2,
            "a1-q",
            t.says(
                "The barn at dusk, when the first owl leaves it.",
                "Låven i skumringen, når den første uglen forlater den.",
            ),
        ),
    );
    sections.push(element("a1-c1", 2, t.says("Listening", "Å lytte"), more));
    sections.push(element("a1-c2", 2, t.says("The return of the light", "Lyset kommer tilbake"), t.paragraphs(5, 40)));
    // An article laid by hand: its opening, a page whose text goes round a picture, and one with a pull quote.
    let hears = t.says("What the Owl Hears", "Hva uglen hører");
    let mut text_of = vec![shown(3, "a2-p", ""), shown(4, "a2-r", "")];
    text_of.extend(t.paragraphs(30, 60));
    sections.push(element("a2", 1, hears, vec![]));
    sections.push(of_kind(
        "a2-s",
        "standfirst",
        2,
        vec![para(vec![text(t.says(
            "An owl can catch a mouse it cannot see. How its ears, set one higher than the other, find a sound in the dark.",
            "En ugle kan fange en mus den ikke ser. Slik finner ørene, det ene høyere enn det andre, en lyd i mørket.",
        ))])],
    ));
    sections.push(element("a2-t", 2, "", text_of));
    sections.push(element(
        "a2-q",
        2,
        "",
        vec![para(vec![text(t.says(
            "“It hears the mouse before the mouse knows it is there.”",
            "«Den hører musen før musen vet at den er der.»",
        ))])],
    ));
    // A picture essay: a whole page of picture after its opening.
    let year = t.says("A Year in the Barn", "Et år i låven");
    let mut essay = vec![
        shown(5, "a3-p", ""),
        shown(2, "a3-w", t.says("Spring: the young are fed at night.", "Vår: ungene mates om natten.")),
    ];
    essay.extend(t.paragraphs(4, 90));
    sections.push(element("a3", 1, year, essay));
    // A short piece with no picture, on a page of three columns.
    sections.push(element("a4", 1, t.says("Letters", "Brev"), t.paragraphs(6, 120)));
    doc.sections = sections;
    doc.parts = vec![whole_tests::part("contents", t.says("Contents", "Innhold"), vec![])];
    doc.order = Some(vec![Placed::Sections(0, 1), Placed::Part(0), Placed::Sections(1, doc.sections.len())]);
    doc
}

/// Holds that no line of text on a page comes nearer than so far to the round box of this name, and that some go
/// beside it.
fn clear_of_round(page: &Page, name: &str, away: f64) {
    let round = page.boxes.iter().find(|b| &*b.name == name).unwrap().room;
    let (x, y, far) = (round.x + round.width / 2.0, round.y + round.height / 2.0, round.width / 2.0 + away);
    let mut beside = 0;
    for (_, piece) in pieces(page).filter(|(of, _)| &*of.name != name) {
        for put in &piece.filled.things {
            let Stands::Line(line) = &put.what else { continue };
            let (from, base) = (piece.at(put).0, piece.at(put).1 - 3.0);
            let nearest = x.clamp(from, from + line.room.width);
            let off = (nearest - x).hypot(base - y);
            assert!(off > far - 3.0, "{off} of {far} on {}", page.number);
            beside += usize::from((base - y).abs() < far * 0.8);
        }
    }
    assert!(beside > 8, "{beside}");
}

/// The lines on the cover of a magazine.
fn lines_of(t: Tongue) -> [&'static str; 3] {
    [
        t.says("The long night: a winter with the owls", "Den lange natten: en vinter med uglene"),
        t.says("What the owl hears", "Hva uglen hører"),
        t.says("A year in the barn, in pictures", "Et år i låven, i bilder"),
    ]
}

/// The magazine's design, with some of its pages laid by hand as a writer lays them: the cover told which element its
/// lines are, the second article on its opening, a page round a picture and one with its pull quote, the picture essay
/// with a whole page of picture, and the short piece on a page of three columns.
pub(super) fn laid_by_hand(design: &Design) -> Design {
    use serde::Deserialize;
    let mut said = serde_json::to_value(design).unwrap();
    said["uses"]["#a2"] = serde_json::json!({"page": "opening", "then": ["around", "page-q", "text"]});
    said["pages"]["page-q"] =
        serde_json::json!({"based": "quote", "own": true, "boxes": {"quote": {"carries": {"element": "a2-q"}}}});
    said["uses"]["#a3"] = serde_json::json!({"page": "opening", "then": ["picture", "text"]});
    said["uses"]["#a4"] = serde_json::json!({"page": "text", "then": ["text"]});
    said["uses"]["all"] = serde_json::json!({"page": "page-cover", "then": ["text"]});
    said["pages"]["page-cover"] =
        serde_json::json!({"based": "cover", "own": true, "boxes": {"lines": {"carries": {"element": "lines"}}}});
    Design::deserialize(&said).unwrap()
}

#[test]
fn a_magazine_by_its_type() {
    if !pandoc() {
        return;
    }
    let folder = tempfile::tempdir().unwrap();
    let design = laid_by_hand(&of_type("magazine"));
    for t in [English, Norwegian] {
        let doc = a_magazine(t, folder.path());
        let (flow, pages) = pages_of(&doc, &design, &format!("type-magazine-{}", t.tag()), folder.path());
        nothing_is_over(&pages);
        assert!(pages.iter().all(|page| (page.width, page.height) == (595.28, 793.7)));
        let designs: Vec<&str> = pages.iter().map(|page| page.design.as_deref().unwrap_or("")).collect();
        // The cover, with its picture to the edges and the words of the document under its title; then the contents.
        assert_eq!(designs[..3], ["page-cover", "text", "contents"], "{designs:?}");
        assert_eq!(pictures_on(&pages[0]).iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["picture"]);
        assert_eq!(in_box(&flow, &pages[0], "lines"), lines_of(t).join(" "));
        let contents = in_box(&flow, &pages[2], "text");
        // Each article on pages of its own, beginning with its name.
        let begins = |name: &str| {
            let at = pages.iter().position(|page| in_box(&flow, page, "text").starts_with(name));
            at.unwrap_or_else(|| panic!("{name} in {designs:?}"))
        };
        let names = [
            t.says("The Long Night", "Den lange natten"),
            t.says("What the Owl Hears", "Hva uglen hører"),
            t.says("A Year in the Barn", "Et år i låven"),
            t.says("Letters", "Brev"),
        ];
        let [long, hears, year, letters] = names.map(begins);
        for (at, name) in [long, hears, year, letters].into_iter().zip(names) {
            // The number of its page is put in as the page is drawn.
            assert!(contents.contains(&format!("\t{name}")), "{name} on {} in {contents}", at + 1);
        }
        assert_eq!(
            [designs[long], designs[hears], designs[year], designs[letters]],
            ["opening", "opening", "opening", "text"]
        );
        // The first article: its picture across the head of its first page, its standfirst and its byline over the columns.
        let opening = &pages[long];
        let shown = pictures_on(opening);
        assert_eq!(shown[0].0, "picture");
        // It ends at the fold, where the page faces another.
        assert!(
            shown[0].1.x <= -8.5 && shown[0].1.y <= -8.5 && (shown[0].1.x + shown[0].1.width - 595.28).abs() < 0.01
        );
        let said = in_box(&flow, opening, "text");
        assert!(said.contains(t.says("For three months", "I tre måneder")), "{said}");
        assert!(
            said.contains(&t.says("Minerva Strix", "Ingrid Ugla").to_uppercase())
                || said.contains(t.says("Minerva Strix", "Ingrid Ugla")),
            "{said}"
        );
        // The second, laid by hand: a page whose text goes round its second picture, and one with its pull quote.
        assert_eq!(designs[hears + 1..hears + 3], ["around", "page-q"]);
        assert_eq!(pictures_on(&pages[hears + 1]).iter().map(|(name, _)| *name).collect::<Vec<_>>(), ["picture"]);
        clear_of_round(&pages[hears + 1], "picture", 10.0);
        let quote = in_box(&flow, &pages[hears + 2], "quote");
        assert!(quote.contains(t.says("It hears the mouse", "Den hører musen")), "{quote}");
        super::laid_tests::nothing_reaches(&flow, &pages[hears + 2], "quote", 8.0);
        // The picture essay: a whole page of picture after its opening.
        assert_eq!(designs[year + 1], "picture");
        let whole = pictures_on(&pages[year + 1]);
        // To the edges but the foot, where what is said of it stands under it, within the page.
        let (_, room) = whole[0];
        assert!(room.x <= -8.5 && room.y <= -8.5 && room.x + room.width >= 595.0 && room.height > 740.0, "{whole:?}");
        let caption = in_box(&flow, &pages[year + 1], "picture");
        assert_eq!(caption, t.says("Spring: the young are fed at night.", "Vår: ungene mates om natten."));
    }
}
