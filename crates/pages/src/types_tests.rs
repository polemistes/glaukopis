//! The document types that come with Glaukopis, each tried on whole documents of its kind, in English and in
//! Norwegian: here a novel, a textbook and an article, and in the neighbours `types_*_tests.rs` the others.
//!
//! A type is said in the window over the plain one, and may look as its maker likes: so these hold nothing
//! of how a type looks, of its sizes or of where something stands, but what is true of every type. It makes pages of the document; nothing of the document is lost on them, and the maps of the
//! pages are right (`show_read`); its contents lists what the type says it lists; and the choices that a test takes
//! are among those the type offers. How the pages look is looked at:
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-pages types_tests` writes them as PDFs.

use std::collections::BTreeMap;
use std::path::Path;

use serde::Deserialize;
use serde_json::{Value, json};

use super::page_tests::tried::show_read;
use super::page_tests::{figure, gallery, pieces};
use super::whole_tests::{self, article, thesis, works};
use crate::read::adjusting::Nearer;
use crate::read::design::{Design, Lists, laid_over};
use crate::read::reading_tests::{book, read_whole, resources, section};
use crate::read::sheet::{Carries, Waits};
use crate::set::flow::{Flow, Stands};
use crate::set::paging::Page;
use glaukopis_document::fixtures::{boxed, kind, para, text};
use glaukopis_document::{Block, Contributor, Document, Placed, Section};

/// How the pages of a type are laid together, as `tried/types.json` has it of each. The engine is handed a design whole,
/// and knows no types: a test in the core (`templates::tests`) holds that this comes to what is handed over.
#[derive(Debug, Deserialize)]
struct Laid {
    /// The types whose designs are laid over the plain one, the nearest last: what each says is in its own file.
    designs: Vec<String>,
    /// What is laid over that besides.
    besides: Option<Value>,
    /// The type whose choices it offers.
    choices: Option<String>,
    style: Option<String>,
}

fn all_laid() -> &'static BTreeMap<String, Laid> {
    static THERE: std::sync::OnceLock<BTreeMap<String, Laid>> = std::sync::OnceLock::new();
    THERE.get_or_init(|| {
        let file = Path::new(env!("CARGO_MANIFEST_DIR")).join("src/tried/types.json");
        serde_json::from_slice(&std::fs::read(file).unwrap()).unwrap()
    })
}

/// The ids of all types that come with Glaukopis.
pub(super) fn every_type() -> impl ExactSizeIterator<Item = &'static str> {
    all_laid().keys().map(String::as_str)
}

/// What the file of a type says.
fn file_of(id: &str) -> Value {
    let file = resources().join(format!("templates/{id}.json"));
    serde_json::from_slice(&std::fs::read(&file).unwrap_or_else(|e| panic!("{}: {e}", file.display()))).unwrap()
}

fn said_by(id: &str) -> Value {
    let laid = &all_laid()[id];
    let designs = laid.designs.iter().map(|of| file_of(of)["design"].take());
    designs.chain(laid.besides.clone()).fold(Design::plain_said(), |under, said| laid_over(&under, &said))
}

/// The design of a type, as a document comes to hold it.
pub(super) fn of_type(id: &str) -> Design {
    Design::deserialize(&said_by(id)).unwrap()
}

/// The types whose designs a type has, and the choices it offers.
pub(super) fn offered(id: &str) -> (&'static [String], Value) {
    let laid = &all_laid()[id];
    (&laid.designs, laid.choices.as_deref().map_or(Value::Null, |of| file_of(of)["choices"].take()))
}

/// The design of a type with some of its choices taken, each of which the type offers.
pub(super) fn of_type_with(id: &str, chosen: &[(&str, &str)]) -> Design {
    let (_, choices) = offered(id);
    let mut design = said_by(id);
    let mut taken = 0;
    // In the order in which the type names its choices.
    for choice in choices.as_array().into_iter().flatten() {
        for (_, option) in chosen.iter().filter(|(of, _)| choice["id"] == *of) {
            let options = choice["options"].as_array().into_iter().flatten();
            for option in options.filter(|there| there["id"] == *option) {
                design = laid_over(&design, &option["design"]);
                taken += 1;
            }
        }
    }
    assert_eq!(taken, chosen.len(), "{id} does not offer all of {chosen:?}");
    Design::deserialize(&design).unwrap()
}

/// The reference style a type has.
pub(super) fn of_style(id: &str) -> String {
    all_laid()[id].style.clone().unwrap()
}

/// The elements that a type brings with it for the boxes of its design, as the window hands them over.
pub(super) fn brought(id: &str) -> Vec<Section> {
    let mut out: Vec<Section> = Vec::new();
    for of in all_laid()[id].designs.iter().rev().map(String::as_str).chain(["plain"]) {
        for one in file_of(of)["elements"].as_array().into_iter().flatten() {
            let id = one["id"].as_str().unwrap();
            if out.iter().all(|there| there.element.as_deref() != Some(id)) {
                let blocks = serde_json::from_value(one["blocks"].clone()).unwrap();
                out.push(Section { level: 0, depth: 1, ..section(id, 0, id, blocks) });
            }
        }
    }
    out
}

/// A document with what the type of the pages of a name (`type-<id>-…`) brings.
fn with_brought(doc: &Document, name: &str) -> Document {
    let of = every_type().filter(|id| name.strip_prefix("type-").is_some_and(|name| name.starts_with(*id)));
    let boxed = of.max_by_key(|id| id.len()).map(brought).unwrap_or_default();
    Document { boxed: doc.boxed.iter().cloned().chain(boxed).collect(), ..doc.clone() }
}

/// The pages of a document by a design, written to be looked at under a name, and held to what every type holds.
pub(super) fn tried(
    doc: &Document,
    design: &Design,
    name: &str,
    style: &str,
    pictures: Option<&Path>,
) -> (Flow, Vec<Page>) {
    let mut doc = with_brought(doc, name);
    doc.boxed.extend(images_of(design));
    let doc = &doc;
    let read = read_whole(doc, design, &Nearer::default(), style, pictures.map(Path::to_owned));
    let (flow, pages) = show_read(doc, design, name, read);
    as_every_type(&flow, &pages, design);
    (flow, pages)
}

/// The pages of a document by a type, with its reference style, as `type-<id>-<language>`.
pub(super) fn by_type(doc: &Document, id: &str, pictures: Option<&Path>) -> (Flow, Vec<Page>) {
    let language = doc.language.as_deref().unwrap_or("en");
    tried(doc, &of_type(id), &format!("type-{id}-{language}"), &of_style(id), pictures)
}

/// The same with some of its choices taken, as `type-<id>-<said>-<language>`.
pub(super) fn by_type_with(
    doc: &Document,
    id: &str,
    said: &str,
    chosen: &[(&str, &str)],
    pictures: Option<&Path>,
) -> (Flow, Vec<Page>) {
    let language = doc.language.as_deref().unwrap_or("en");
    let design = of_type_with(id, chosen);
    tried(doc, &design, &format!("type-{id}-{said}-{language}"), &of_style(id), pictures)
}

/// What is true of the pages of every type, whatever it looks like: there are some, and its contents lists what it
/// should. That nothing is lost on them `show_read` holds of all pages.
pub(super) fn as_every_type(flow: &Flow, pages: &[Page], design: &Design) {
    assert!(!pages.is_empty(), "no pages");
    contents_lists_what_it_should(flow, pages, design);
}

/// Some words as they are compared: without what lies between the lines of a page, and in small letters, since a
/// style may print them in capitals.
fn bare(said: &str) -> String {
    let kept = said.chars().filter(|c| !c.is_whitespace() && !matches!(c, '-' | '\u{ad}' | '\u{2010}'));
    kept.flat_map(char::to_lowercase).collect()
}

/// What the lines of an element and of those under it say on the pages, in their order.
pub(super) fn said_of(flow: &Flow, pages: &[Page], element: usize) -> String {
    let elements = &flow.read.elements;
    let of = |item: usize| {
        std::iter::successors(Some(flow.read.items[item].element), |&e| elements[e].over).any(|e| e == element)
    };
    let lines =
        pages.iter().flat_map(pieces).flat_map(|(_, piece)| &piece.filled.things).filter_map(|put| match put.what {
            Stands::Line(line) if of(put.of.item()) => {
                Some(flow.text(put.of)?.ready.text[line.start..line.end].to_owned())
            }
            _ => None,
        });
    lines.collect::<Vec<_>>().join(" ")
}

/// A contents of the whole document has the name of every element whose name is printed, of a level or an other part
/// that the design says it has, where it lists names. (Whether it has them is said by the level or the part, else by
/// the level it is like, else it has them.)
pub(super) fn contents_lists_what_it_should(flow: &Flow, pages: &[Page], design: &Design) {
    let elements = &flow.read.elements;
    let is_contents = |e: &crate::read::reading::Element| e.is.as_ref().is_some_and(|is| &*is.id == "contents");
    let Some(contents) = elements.iter().position(|e| is_contents(e) && e.over.is_none()) else { return };
    let said = &design.contents;
    if !said.of.trim().is_empty() || said.lists == Lists::Words {
        return;
    }
    let lists = ["contents", "list-of-figures", "list-of-tables"];
    let printed = bare(&said_of(flow, pages, contents));
    for e in elements {
        let Some(is) = &e.is else { continue };
        let has = design.with_like(&is.id).find_map(|id| said.has.get(id).copied()).unwrap_or(true);
        if !has || !e.printed || e.name.trim().is_empty() || lists.contains(&&*is.id) {
            continue;
        }
        assert!(printed.contains(&bare(&e.name)), "{} ({}) is not in the contents: {printed}", e.name, is.id);
    }
}

/// What the id of an element begins with that holds nothing but an image that was dragged into a frame: after it come the
/// file and its ending.
const IMAGE: &str = "image:";

/// What a box carries that has an image in it, by its file and its ending ([`images_of`]).
pub(super) fn image_of((file, extension): &(String, &str)) -> Value {
    json!({"element": format!("{IMAGE}{file}.{extension}")})
}

/// The elements that the images in the boxes of a design stand in, as they are made where new texts go when they are
/// dragged there.
pub(super) fn images_of(design: &Design) -> Vec<Section> {
    let names = design.pages.keys();
    let boxes = names.flat_map(|name| [design.page(name, false), design.page(name, true)]).flat_map(|page| page.boxes);
    let mut out: Vec<Section> = Vec::new();
    for (_, of) in boxes {
        let Some(id) = of.carries.element().filter(|id| out.iter().all(|there| there.element.as_deref() != Some(*id)))
        else {
            continue;
        };
        let Some((file, extension)) = id.strip_prefix(IMAGE).and_then(|of| of.split_once('.')) else { continue };
        out.push(boxed_image(&(file.to_owned(), extension)));
    }
    out
}

/// The element that such an image is in.
pub(super) fn boxed_image((file, extension): &(String, &str)) -> Section {
    let mut image = figure(&(file.clone(), ""), "");
    if let Block::Figure { extension: of, alt, .. } = &mut image {
        (*of, *alt) = ((*extension).to_owned(), "a picture".into());
    }
    Section { blocks: vec![image], ..boxed(&format!("{IMAGE}{file}.{extension}"), "") }
}

/// The design with the empty frames of its pages given what a writer drags into them: an element by its id into the
/// frame of the same name, else into the next frame that waits for one, and the pictures of the library into those
/// that wait for an image, in turn. What has no frame stays where it stands in the document, and a frame that is given
/// nothing prints nothing.
pub(super) fn filled(design: &Design, elements: &[&str], pictures: &[(String, &'static str)]) -> Design {
    let mut said = serde_json::to_value(design).unwrap();
    let pointer = |name: &str| name.replace('~', "~0").replace('/', "~1");
    let mut frames: Vec<(String, String, Waits)> = Vec::new();
    for (page, of) in said["pages"].as_object().into_iter().flatten() {
        let sides =
            [(format!("/pages/{}", pointer(page)), of), (format!("/pages/{}/left", pointer(page)), &of["left"])];
        for (at, side) in sides {
            for (name, b) in side["boxes"].as_object().into_iter().flatten() {
                let carries = serde_json::from_value::<Carries>(b["carries"].clone()).ok();
                if let Some(waits) = carries.and_then(|c| c.waits()) {
                    frames.push((format!("{at}/boxes/{}/carries", pointer(name)), name.clone(), waits));
                }
            }
        }
    }
    let mut given: Vec<Option<Value>> = vec![None; frames.len()];
    let mut left: Vec<&str> = Vec::new();
    for id in elements {
        let named = frames.iter().position(|(_, name, waits)| name == id && *waits == Waits::Element);
        match named {
            Some(n) if given[n].is_none() => given[n] = Some(json!({"element": id})),
            _ => left.push(id),
        }
    }
    let mut left = left.into_iter();
    let mut shown = pictures.iter().cycle();
    for (n, (_, _, waits)) in frames.iter().enumerate() {
        if given[n].is_some() {
            continue;
        }
        given[n] = match waits {
            Waits::Element => left.next().map(|id| json!({"element": id})),
            Waits::Image => (!pictures.is_empty()).then(|| image_of(shown.next().unwrap())),
        };
    }
    for ((at, _, _), carries) in frames.iter().zip(given) {
        if let (Some(carries), Some(to)) = (carries, said.pointer_mut(at)) {
            *to = carries;
        }
    }
    Design::deserialize(&said).unwrap()
}

fn by(doc: &mut Document, title: &str, name: &str) {
    doc.title = vec![text(title)];
    doc.contributors = vec![Contributor { name: name.into(), ..Default::default() }];
}

/// A novel in two parts, with what stands before its text and after it; one of its chapters has no name.
fn a_novel(text_of: &str, language: &str, words: [&str; 6]) -> Option<(Flow, Vec<Page>)> {
    let mut doc = book(text_of, language)?;
    let [title, author, first, second, contents, after] = words;
    by(&mut doc, title, author);
    doc.sections.retain(|s| s.level > 0);
    doc.sections.truncate(14);
    doc.sections[2].heading = None;
    for s in &mut doc.sections {
        s.level = 2;
        s.depth = 2;
        s.blocks.truncate(70);
    }
    doc.sections.insert(doc.sections.len() / 2, section("p2", 1, second, vec![]));
    doc.sections.insert(0, section("p1", 1, first, vec![]));
    let lines = |words: &[&str]| words.iter().map(|w| para(vec![text(w)])).collect::<Vec<_>>();
    doc.parts = vec![
        whole_tests::part("half-title", "", vec![]),
        whole_tests::part("title-page", "", vec![]),
        whole_tests::part("copyright", "", lines(&["© Nobody", "Set with Glaukopis"])),
        whole_tests::part("dedication", "", lines(&["To whoever reads this"])),
        whole_tests::part("contents", contents, vec![]),
        whole_tests::part("about-the-author", after, vec![crate::set::flow_tests::prose(90, 3)]),
    ];
    let placed = (0..5).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len()), Placed::Part(5)]);
    doc.order = Some(placed.collect());
    Some(by_type(&doc, "novel", None))
}

#[test]
fn a_novel_by_its_type() {
    let english = ["Pride and Prejudice", "Jane Austen", "The First Part", "The Second Part", "Contents", "The Author"];
    a_novel("pride.txt", "en", english);
    a_novel("sult.txt", "nb", ["Sult", "Knut Hamsun", "Første del", "Annen del", "Innhold", "Forfatteren"]);
}

/// A textbook: its first two chapters in one part, the others in another, with pictures, tables and what stands
/// before and after its text.
fn a_textbook(language: &str, all: &[(String, &'static str); 4], [title, senses, open]: [&str; 3]) -> Document {
    let mut doc = thesis(all);
    doc.language = Some(language.into());
    doc.title = vec![text(title)];
    for s in &mut doc.sections {
        s.depth = s.level + 1;
        s.level += 1;
    }
    doc.sections.insert(8, section("p2", 1, open, vec![]));
    doc.sections.insert(0, section("p1", 1, senses, vec![crate::set::flow_tests::prose(60, 8)]));
    doc.order = Some(
        (0..6)
            .map(Placed::Part)
            .chain([Placed::Sections(0, doc.sections.len()), Placed::Part(6), Placed::Part(7)])
            .collect(),
    );
    doc
}

#[test]
fn a_textbook_by_its_type() {
    let (folder, all) = gallery();
    let doc = a_textbook("en", &all, ["The Owl in the Dark", "The Senses", "In the Open"]);
    by_type(&doc, "textbook", Some(folder.path()));
    let doc = a_textbook("nb", &all, ["Uglen i mørket", "Sansene", "Ute i det fri"]);
    by_type(&doc, "textbook", Some(folder.path()));
}

/// An article in a journal: its sections with two under one of them, pictures, a quotation, its abstract, keywords,
/// acknowledgements and references.
fn an_article(all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some("en".into()), references: works(), ..Default::default() };
    by(&mut doc, "On the Vision of Owls in Very Little Light", "Minerva Strix");
    doc.contributors[0].affiliation = Some("The University by the River".into());
    doc.keywords = vec!["owls".into(), "night".into(), "hearing".into()];
    for (n, (name, blocks)) in article(all).into_iter().enumerate() {
        doc.sections.push(section(&format!("s{n}"), 1, name, blocks));
    }
    let more = |id: &str, name: &str, seed| section(id, 2, name, crate::set::flow_tests::chapter(seed)[..3].to_vec());
    doc.sections.insert(2, more("m1", "Where they sat", 3));
    doc.sections.insert(3, more("m2", "How it was lit", 9));
    doc.sections[0]
        .blocks
        .push(kind("quote", vec![text("Nothing is so dark that an owl does not see something in it.")]));
    doc.parts = vec![
        whole_tests::part("title-page", "", vec![]),
        whole_tests::part("abstract", "Abstract", vec![crate::set::flow_tests::prose(120, 4)]),
        whole_tests::part("keywords", "", vec![]),
        whole_tests::part("acknowledgements", "Acknowledgements", vec![crate::set::flow_tests::prose(30, 4)]),
        whole_tests::part("bibliography", "References", vec![]),
    ];
    let placed = (0..3).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len())]);
    doc.order = Some(placed.chain((3..5).map(Placed::Part)).collect());
    doc
}

#[test]
fn an_article_by_its_type() {
    let (folder, all) = gallery();
    let doc = an_article(&all);
    by_type(&doc, "article", Some(folder.path()));
    // The same as it is sent in.
    by_type(&doc, "manuscript", Some(folder.path()));
}
