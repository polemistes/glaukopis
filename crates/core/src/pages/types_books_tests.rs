//! The document types of books that tell of something: *Non-fiction* and *Academic book*, each tried on a whole document in English and in Norwegian (typesetting
//! anew, step 23).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
//! pages::types_books_tests` writes them as PDFs, to be looked at.

use super::adjusting::Nearer;
use super::flow::Flow;
use super::flow_tests::put;
use super::page_tests::tried::show_read;
use super::page_tests::{figure, gallery, in_box, part};
use super::paging::Page;
use super::reading_tests::{book, pandoc, read_whole, section};
use super::running;
use super::table_tests::table;
use super::types_tests::of_type;
use super::whole_tests::{self, works};
use crate::document::fixtures::{cite, kind, para, text};
use crate::document::{About, Block, Contributor, Document, Inline, Made, Placed, Role, Section, Stand, Table};

/// What a book says in one language: its name and its people, and the names of its parts, chapters and sections.
struct Words {
    language: &'static str,
    title: &'static str,
    subtitle: &'static str,
    author: &'static str,
    parts: [&'static str; 2],
    chapters: [&'static str; 6],
    sections: [&'static str; 4],
    contents: &'static str,
    figures: &'static str,
    tables: &'static str,
    preface: &'static str,
    acknowledgements: &'static str,
    sources: &'static str,
    about: &'static str,
    dedication: &'static str,
    epigraph: [&'static str; 2],
    copyright: [&'static str; 3],
    captions: [&'static str; 2],
    /// What is said over a table, and the heads of its columns.
    table: (&'static str, [&'static str; 4]),
    /// The words its text is made of, which need not say anything.
    prose: &'static str,
}

const ENGLISH: Words = Words {
    language: "en",
    title: "The Owl and the City",
    subtitle: "A history of Athens by night",
    author: "Minerva Strix",
    parts: ["The Old City", "The New City"],
    chapters: [
        "A Hill Above the Plain",
        "The Lamps of the Agora",
        "What the Watchmen Saw",
        "Ships in the Harbour",
        "The Long Walls",
        "Morning",
    ],
    sections: ["The first houses", "Water and wells", "Who kept the night", "A city remembered"],
    contents: "Contents",
    figures: "Illustrations",
    tables: "Tables",
    preface: "Preface",
    acknowledgements: "Acknowledgements",
    sources: "Sources",
    about: "About the Author",
    dedication: "For those who stay up late",
    epigraph: ["The owl of Minerva spreads its wings only with the falling of the dusk.", "Hegel"],
    copyright: ["© Minerva Strix 2026", "Set with Glaukopis", "All rights reserved"],
    captions: ["The sky over the city on a winter evening.", "An owl that sits still on the old wall."],
    table: ("Lamps lit in the agora, by the year.", ["Year", "Lamps", "Watchmen", "Fires"]),
    prose: "the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements \
        escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly \
        only when day is already ending whatever morning had left unexplained was considered carefully without haste \
        merchants carried amphorae through narrow streets while citizens argued interminably about justice and the \
        watchmen counted the hours by the movement of constellations above the harbour",
};

const NORWEGIAN: Words = Words {
    language: "nb",
    title: "Uglen og byen",
    subtitle: "En historie om Athen om natten",
    author: "Minerva Strix",
    parts: ["Den gamle byen", "Den nye byen"],
    chapters: [
        "En høyde over sletten",
        "Lampene på torget",
        "Hva nattevakten så",
        "Skip i havnen",
        "De lange murene",
        "Morgen",
    ],
    sections: ["De første husene", "Vann og brønner", "Hvem holdt vakt", "En by i minnet"],
    contents: "Innhold",
    figures: "Illustrasjoner",
    tables: "Tabeller",
    preface: "Forord",
    acknowledgements: "Takk",
    sources: "Kilder",
    about: "Om forfatteren",
    dedication: "Til alle som sitter oppe sent",
    epigraph: ["Minervas ugle løfter først sine vinger når skumringen faller på.", "Hegel"],
    copyright: ["© Minerva Strix 2026", "Satt med Glaukopis", "Alle rettigheter forbeholdt"],
    captions: ["Himmelen over byen en vinterkveld.", "En ugle som sitter stille på den gamle muren."],
    table: ("Lamper tent på torget, etter år.", ["År", "Lamper", "Vakter", "Branner"]),
    prose: "uglen som tilhørte Athene så ut over den sovende byen og ingenting som rørte seg under murene \
        unnslapp de merkverdige lysende øynene for visdommen som filosofene aldri ble lei av å gjenta begynner \
        først å fly når dagen allerede er forbi det som morgenen hadde latt stå uforklart ble overveid grundig og \
        uten hast kjøpmennene bar vinkrukker gjennom de trange gatene mens borgerne diskuterte rettferdigheten \
        i det uendelige og nattevaktene telte timene etter stjernebildenes vandring over havnebassenget i \
        middelalderbyen sjøfartsnæringen handelsforbindelsene befolkningsøkningen kystsamfunnene",
};

impl Words {
    /// Words enough for a paragraph of so many, never the same twice.
    fn prose(&self, count: usize, from: usize) -> Vec<Inline> {
        let words: Vec<&str> = self.prose.split_whitespace().collect();
        let of: Vec<&str> = (0..count).map(|n| words[(from + n * n * 7 + n * 3) % words.len()]).collect();
        let mut said = of.join(" ");
        if let Some(first) = said.get(..1) {
            said.replace_range(..1, &first.to_uppercase());
        }
        vec![text(&format!("{said}."))]
    }

    fn paragraph(&self, count: usize, from: usize) -> Block {
        para(self.prose(count, from))
    }

    /// A paragraph with notes in it, after so many of its words each.
    fn noted(&self, count: usize, from: usize, notes: &[usize]) -> Block {
        let Inline::Text { text: all, .. } = self.prose(count, from).remove(0) else { unreachable!() };
        let all: Vec<&str> = all.split(' ').collect();
        let mut out = Vec::new();
        let mut at = 0;
        for (n, &after) in notes.iter().enumerate() {
            let to = after.clamp(at, all.len());
            out.push(text(&format!("{}{}", if at > 0 { " " } else { "" }, all[at..to].join(" "))));
            let note = self.prose(12 + (from * 7 + n * 13) % 50, from + n + 3);
            out.push(Inline::Footnote { content: note, place: None });
            at = to;
        }
        if at < all.len() {
            out.push(text(&format!(" {}", all[at..].join(" "))));
        }
        para(out)
    }

    /// A paragraph that cites a work in the middle of it. (A citation followed by a stop is not yet right in the
    /// maps of the pages.)
    fn citing(&self, count: usize, from: usize, work: &str) -> Block {
        let Inline::Text { text: all, .. } = self.prose(count, from).remove(0) else { unreachable!() };
        let (before, after) = all.split_at(all[..all.len() / 2].rfind(' ').unwrap_or(0));
        para(vec![text(&format!("{before} ")), cite(work, Some("12")), text(after)])
    }

    /// What a chapter says, a little of everything a book that tells of something has.
    fn chapter(&self, c: usize) -> Vec<Block> {
        let mut out = Vec::new();
        for n in 0..14 {
            let seed = c * 31 + n * 7;
            let length = 40 + (c * 53 + n * 37) % 140;
            out.push(match n % 5 {
                1 => self.noted(length, seed, &[length / 3, length * 2 / 3]),
                3 => self.citing(length, seed, ["r1", "r2", "r3", "r4", "r5"][(c + n) % 5]),
                _ => self.paragraph(length, seed),
            });
        }
        out.insert(6, kind("quote", self.prose(45, c + 11)));
        out
    }
}

/// A picture with what is said of it, numbered as the design says.
fn pictured(of: &(String, &str), caption: &str) -> Block {
    match figure(of, caption) {
        Block::Figure { file, extension, name, caption, alt, align, wrap, .. } => Block::Figure {
            id: String::new(),
            file,
            extension,
            name,
            caption,
            alt,
            width: 80,
            label: None,
            align,
            wrap,
        },
        block => block,
    }
}

/// A table of some years, its numbers at the right of their columns.
fn lamps(words: &Words) -> Table {
    let (caption, heads) = words.table;
    let of = |r: usize, c: usize| {
        let said = match (r, c) {
            (0, _) => heads[c].to_owned(),
            (_, 0) => format!("{}", 430 + r * 5),
            _ => format!("{}", (r * 37 + c * 11) % 90 + c),
        };
        vec![text(&said)]
    };
    let mut out = Table { id: "lamps".into(), caption: vec![text(caption)], ..table(8, 4, of) };
    out.rows.iter_mut().flat_map(|row| row.iter_mut().skip(1)).for_each(|cell| cell.align = Some(Stand::Right));
    out
}

/// The body of a book: two parts of three chapters, some with sections, and pictures in two of them. Where there is
/// a real book to take its text from, the chapters are of that, with its own notes.
fn body(words: &Words, pictures: &[(String, &'static str); 4], real: Option<Document>) -> Vec<Section> {
    let real: Vec<Vec<Block>> = real
        .map(|doc| doc.sections.into_iter().filter(|s| s.level > 0).map(|s| s.blocks).take(6).collect())
        .unwrap_or_default();
    let mut out = Vec::new();
    for (c, name) in words.chapters.iter().enumerate() {
        if c % 3 == 0 {
            out.push(part(&format!("p{}", c / 3), 1, "Part", words.parts[c / 3], vec![]));
        }
        let mut blocks = match real.get(c) {
            Some(blocks) => blocks.iter().take(18).cloned().collect(),
            None => words.chapter(c),
        };
        if c == 0 {
            blocks.insert(3, pictured(&pictures[0], words.captions[0]));
        }
        if c == 2 {
            blocks.insert(4, Block::Table(lamps(words)));
        }
        if c == 3 {
            blocks.insert(5, pictured(&pictures[1], words.captions[1]));
            blocks.insert(1, words.citing(50, 4, "r4"));
        }
        // Two chapters are in sections, the first of which begins after some text of the chapter's own.
        if c == 1 || c == 4 {
            let rest = blocks.split_off(4);
            let (first, second) = rest.split_at(rest.len() / 2);
            out.push(section(&format!("c{c}"), 2, name, blocks));
            let s = (c / 4) * 2;
            out.push(section(&format!("c{c}s0"), 3, words.sections[s], first.to_vec()));
            out.push(section(&format!("c{c}s1"), 3, words.sections[s + 1], second.to_vec()));
        } else {
            out.push(section(&format!("c{c}"), 2, name, blocks));
        }
    }
    out
}

/// Who wrote the chapters that are by other hands than the book's, by the chapter, as each says in its Document
/// properties: the fourth has its text in sections under it.
const HANDS: [(usize, &[&str]); 2] = [(3, &["Ann Owl"]), (4, &["Bo Wren", "Cy Rook"])];

/// Who wrote the chapter under which its writer put a title block about it, which prints them.
const BLOCK: (usize, &str) = (5, "Di Jay");

/// Chapters by other hands: each says who wrote it, and the type puts them under its name; nothing is put into the
/// tree for it. Under one the writer put a title block, as before, with its text in an element without a name after it.
fn by_hands(doc: &mut Document) {
    let at = |doc: &Document, chapter: usize| {
        let id = format!("c{chapter}");
        doc.sections.iter().position(|s| s.element.as_deref() == Some(id.as_str())).unwrap()
    };
    for (chapter, names) in HANDS {
        let n = at(doc, chapter);
        doc.sections[n].authors = names.iter().map(|name| (*name).to_owned()).collect();
    }
    let (chapter, name) = BLOCK;
    let at = at(doc, chapter);
    let id = format!("c{chapter}");
    let level = doc.sections[at].level;
    let end = (at + 1..doc.sections.len()).find(|&n| doc.sections[n].level <= level).unwrap_or(doc.sections.len());
    doc.sections[at].authors = vec![name.into()];
    let contributors = vec![Contributor { name: name.into(), ..Default::default() }];
    let title = doc.sections[at].heading.clone().unwrap_or_default();
    let about = About { title, contributors, ..Default::default() };
    let by = Section {
        kind: Some("title-page".into()),
        made: Some(Made { of: (at, end + 2), about: Some(about) }),
        ..section(&format!("{id}-by"), level + 1, "", vec![])
    };
    let blocks = std::mem::take(&mut doc.sections[at].blocks);
    let text = section(&format!("{id}-text"), level + 1, "", blocks);
    doc.sections.splice(at + 1..at + 1, [by, text]);
}

/// The styles of what stands on a page, in their order.
fn styles_on<'a>(flow: &'a Flow, page: &Page) -> Vec<&'a str> {
    let mut all: Vec<&str> = put(page).iter().map(|put| flow.read.items[put.of.item()].style.as_str()).collect();
    all.dedup();
    all
}

/// A whole book, with what stands before its text and after it, as a type lists those.
fn a_book(
    words: &Words,
    pictures: &[(String, &'static str); 4],
    real: Option<Document>,
    front: &[&str],
    hands: bool,
) -> Document {
    let mut doc = Document {
        language: Some(words.language.into()),
        title: vec![text(words.title)],
        subtitle: Some(words.subtitle.into()),
        contributors: vec![Contributor { name: words.author.into(), role: Role::Author, ..Default::default() }],
        date: Some("2026".into()),
        references: works(),
        ..Default::default()
    };
    doc.sections = body(words, pictures, real);
    if hands {
        by_hands(&mut doc);
    }
    let lines = |said: &[&str]| said.iter().map(|w| para(vec![text(w)])).collect::<Vec<_>>();
    let [epigraph, by] = words.epigraph;
    let mut parts = vec![
        whole_tests::part("half-title", "", vec![]),
        whole_tests::part("title-page", "", vec![]),
        whole_tests::part("copyright", "", lines(&words.copyright)),
        whole_tests::part("dedication", "", lines(&[words.dedication])),
        whole_tests::part(
            "epigraph",
            "",
            vec![kind("epigraph", vec![text(epigraph)]), kind("attribution", vec![text(by)])],
        ),
        whole_tests::part("contents", words.contents, vec![]),
    ];
    for kind in front {
        let name = match *kind {
            "list-of-figures" => words.figures,
            "list-of-tables" => words.tables,
            _ => "",
        };
        parts.push(whole_tests::part(kind, name, vec![]));
    }
    parts.push(whole_tests::part("preface", words.preface, (0..4).map(|n| words.paragraph(60 + n * 20, n)).collect()));
    let before = parts.len();
    parts.extend([
        whole_tests::part("acknowledgements", words.acknowledgements, vec![words.paragraph(90, 5)]),
        whole_tests::part("bibliography", words.sources, vec![]),
        whole_tests::part("about-the-author", words.about, vec![words.paragraph(70, 9)]),
    ]);
    let after = parts.len();
    doc.parts = parts;
    let placed = (0..before).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len())]);
    doc.order = Some(placed.chain((before..after).map(Placed::Part)).collect());
    doc
}

/// The pages of an element, by its name.
fn pages_of<'a>(flow: &Flow, pages: &'a [Page], name: &str) -> Vec<&'a Page> {
    let named = |n: usize| flow.read.elements[n].name == name;
    pages.iter().filter(|page| page.on.is_some_and(named)).collect()
}

/// The page an element begins on, past any that was left empty before it.
fn first_of<'a>(flow: &Flow, pages: &'a [Page], name: &str) -> &'a Page {
    pages_of(flow, pages, name)
        .into_iter()
        .find(|page| page.opens && !page.is_left_empty())
        .unwrap_or_else(|| panic!("{name} begins nowhere"))
}

/// What the text says on some pages.
fn said_on(flow: &Flow, pages: &[&Page]) -> String {
    pages.iter().map(|page| in_box(flow, page, "text")).collect::<Vec<_>>().join(" ")
}

/// The page on which some words first stand in the text.
fn page_with(flow: &Flow, pages: &[Page], words: &str) -> Option<usize> {
    pages.iter().position(|page| in_box(flow, page, "text").contains(words))
}

/// A book of a type made, looked at, and held to what every book has: its parts and chapters on pages of their own,
/// each part at the right.
fn made(id: &str, words: &Words, real: Option<&str>, front: &[&str], hands: bool) -> (Flow, Vec<Page>) {
    let (folder, pictures) = gallery();
    let real = real.and_then(|name| book(name, words.language));
    let doc = a_book(words, &pictures, real, front, hands);
    // No type gives its images and tables a label: the writer says so for all of them.
    let mut design = of_type(id);
    design.labels.figure = "figure".into();
    design.labels.table = "table".into();
    let pictures = Some(folder.path().to_owned());
    let read = read_whole(&doc, &design, &Nearer::default(), "chicago-notes-bibliography", pictures);
    let (flow, pages) = show_read(&doc, &design, &format!("type-{id}-{}", words.language), read);
    for name in words.parts {
        let first = first_of(&flow, &pages, name);
        assert!(first.number % 2 == 1, "{name} begins on page {}", first.number);
    }
    for name in words.chapters {
        let first = first_of(&flow, &pages, name);
        assert_eq!(first.design.as_deref(), Some("opening"), "{name}");
    }
    // What stands before the text is numbered by itself, and the text from 1, at the right.
    let says: Vec<String> = running::of(&flow, &pages, &design).into_iter().map(|r| r.page).collect();
    let text = first_of(&flow, &pages, words.parts[0]).number - 1;
    assert_eq!(says[text], "1");
    assert!(says[..text].iter().all(|n| n.chars().all(|c| "ivxl".contains(c))), "{says:?}");
    let title = pages.iter().find(|page| in_box(&flow, page, "text").contains(words.title)).unwrap();
    assert_eq!(title.number % 2, 1, "the title page is at the right");
    (flow, pages)
}

/// Says the contents, for a test to hold to what it must say.
fn contents_of(flow: &Flow, pages: &[Page], words: &Words) -> String {
    said_on(flow, &pages_of(flow, pages, words.contents))
}

fn a_non_fiction_book(words: &Words, real: Option<&str>) {
    if !pandoc() {
        return;
    }
    let (flow, pages) = made("non-fiction", words, real, &["list-of-figures"], false);
    // The chapters are numbered through the parts, and the contents says so, with the parts.
    let contents = contents_of(&flow, &pages, words);
    for said in [words.parts[0], words.chapters[0], words.chapters[5], words.preface, words.sources] {
        assert!(contents.contains(said), "{said} in {contents}");
    }
    assert!(contents.contains(&format!("6\t{}", words.chapters[5])), "{contents}");
    assert!(!contents.contains(words.sections[0]), "a contents of a book that tells of something has its chapters");
    // The notes stand at the end of the book, after the last chapter and before its sources, under the names of
    // the chapters they are of.
    let notes = if words.language == "nb" { "Noter" } else { "Notes" };
    assert!(contents.contains(notes), "{contents}");
    let last = page_with(&flow, &pages, words.chapters[5]).unwrap();
    let at = (last..pages.len()).find(|&n| in_box(&flow, &pages[n], "text").starts_with(notes));
    let at = at.unwrap_or_else(|| panic!("no page of notes after page {last}"));
    let sources = first_of(&flow, &pages, words.sources).number - 1;
    assert!(at < sources);
    let all = said_on(&flow, &pages[at..sources].iter().collect::<Vec<_>>());
    assert!(all.contains(words.chapters[0]) && all.contains(words.chapters[4]), "{all}");
}

#[test]
fn a_non_fiction_book_in_english() {
    a_non_fiction_book(&ENGLISH, Some("gibbon.txt"));
}

#[test]
fn a_non_fiction_book_in_norwegian() {
    a_non_fiction_book(&NORWEGIAN, None);
}

fn an_academic_book(words: &Words, real: Option<&str>) {
    if !pandoc() {
        return;
    }
    let (flow, pages) = made("book", words, real, &["list-of-figures", "list-of-tables"], true);
    // The contents has the chapters and their sections, numbered.
    let contents = contents_of(&flow, &pages, words);
    for said in [words.parts[1], words.chapters[0], words.preface, words.sources] {
        assert!(contents.contains(said), "{said} in {contents}");
    }
    for said in [format!("2.1\u{2002}{}", words.sections[0]), format!("5.2\u{2002}{}", words.sections[3])] {
        assert!(contents.contains(&said), "{said} in {contents}");
    }
    // Pictures and tables are numbered by their chapters.
    let figure = if words.language == "nb" { "Figur 4.1" } else { "Figure 4.1" };
    let at = page_with(&flow, &pages, words.captions[1]).unwrap();
    assert!(in_box(&flow, &pages[at], "text").contains(figure), "{figure}");
    // The notes stand at the foot of the pages, and there are none at the end.
    let notes = if words.language == "nb" { "Noter" } else { "Notes" };
    assert!(!pages.iter().any(|page| in_box(&flow, page, "text").starts_with(notes)));
    // The authors of a chapter by another hand stand under its name, whether its text is in it or in sections under
    // it; the chapters of the book's own author have none.
    for (chapter, names) in HANDS {
        let page = first_of(&flow, &pages, words.chapters[chapter]);
        let said = in_box(&flow, page, "text");
        let (name, by) = (said.find(words.chapters[chapter]).unwrap(), said.find(names[0]).unwrap());
        assert!(name < by, "{said}");
        assert!(styles_on(&flow, page).contains(&"byline"), "{:?}", styles_on(&flow, page));
    }
    let own = first_of(&flow, &pages, words.chapters[0]);
    assert!(!styles_on(&flow, own).contains(&"byline"));
    // Under the title block that its writer put under a chapter, they are printed there alone.
    let page = first_of(&flow, &pages, words.chapters[BLOCK.0]);
    assert_eq!(in_box(&flow, page, "text").matches(BLOCK.1).count(), 1);
    assert!(!styles_on(&flow, page).contains(&"byline"));
}

#[test]
fn an_academic_book_in_english() {
    an_academic_book(&ENGLISH, Some("gibbon.txt"));
}

#[test]
fn an_academic_book_in_norwegian() {
    an_academic_book(&NORWEGIAN, None);
}
