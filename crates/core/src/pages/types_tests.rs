//! The document types that come with a design of their own, each tried on a
//! whole document: a novel, a textbook and an article.
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
//! pages::types_tests` writes them as PDFs, to be looked at.

use std::path::Path;

use serde::Deserialize;

use super::adjusting::Nearer;
use super::design::Design;
use super::flow::Flow;
use super::page_tests::tried::show_read;
use super::page_tests::{gallery, in_box, part};
use super::paging::Page;
use super::reading_tests::{book, pandoc, read_whole, section};
use super::whole_tests::{self, article, thesis, works};
use crate::document::fixtures::{kind, para, text};
use crate::document::{Contributor, Document, Placed};
use crate::templates::Templates;

/// The design of a type, as a document comes to hold it.
pub(super) fn of_type(id: &str) -> Design {
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    Design::deserialize(&Templates::new(&resources).design_of(id)).unwrap()
}

fn by(doc: &mut Document, title: &str, name: &str) {
    doc.title = vec![text(title)];
    doc.contributors = vec![Contributor { name: name.into(), ..Default::default() }];
}

/// The pages of an element, by the words that its first begins with.
fn pages_of<'a>(flow: &Flow, pages: &'a [Page], name: &str) -> Vec<&'a Page> {
    let named = |n: usize| flow.read.elements[n].name == name;
    pages.iter().filter(|page| page.on.is_some_and(named)).collect()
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
    let own = |id: &str, name: &str| part(id, 1, "Part", name, vec![]);
    doc.sections.insert(doc.sections.len() / 2, own("p2", second));
    doc.sections.insert(0, own("p1", first));
    let lines = |words: &[&str]| words.iter().map(|w| para(vec![text(w)])).collect::<Vec<_>>();
    doc.parts = vec![
        whole_tests::part("half-title", "", vec![]),
        whole_tests::part("title-page", "", vec![]),
        whole_tests::part("copyright", "", lines(&["© Nobody", "Set with Glaukopis"])),
        whole_tests::part("dedication", "", lines(&["To whoever reads this"])),
        whole_tests::part("contents", contents, vec![]),
        whole_tests::part("about-the-author", after, vec![super::flow_tests::prose(90, 3)]),
    ];
    let placed = (0..5).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len()), Placed::Part(5)]);
    doc.order = Some(placed.collect());
    let design = of_type("novel");
    let read = read_whole(&doc, &design, &Nearer::default(), "chicago-notes-bibliography", None);
    Some(show_read(&doc, &design, &format!("type-novel-{language}"), read))
}

#[test]
fn a_novel_by_its_type() {
    if !pandoc() {
        return;
    }
    let english = ["Pride and Prejudice", "Jane Austen", "The First Part", "The Second Part", "Contents", "The Author"];
    if let Some((flow, pages)) = a_novel("pride.txt", "en", english) {
        assert!(pages.len() > 60);
        assert!(!pages_of(&flow, &pages, "The First Part").is_empty());
    }
    a_novel("sult.txt", "nb", ["Sult", "Knut Hamsun", "Første del", "Annen del", "Innhold", "Forfatteren"]);
}

#[test]
fn a_textbook_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let mut doc = thesis(&all);
    doc.title = vec![text("The Owl in the Dark")];
    // Its first two chapters stand in one part, the others in another.
    for s in &mut doc.sections {
        s.depth = s.level + 1;
        s.level += 1;
    }
    doc.sections.insert(8, part("p2", 1, "part", "In the Open", vec![]));
    doc.sections.insert(0, part("p1", 1, "part", "The Senses", vec![super::flow_tests::prose(60, 8)]));
    doc.order = Some(
        (0..6)
            .map(Placed::Part)
            .chain([Placed::Sections(0, doc.sections.len()), Placed::Part(6), Placed::Part(7)])
            .collect(),
    );
    let design = of_type("textbook");
    let pictures = Some(folder.path().to_owned());
    let read = read_whole(&doc, &design, &Nearer::default(), "chicago-author-date", pictures);
    let (flow, pages) = show_read(&doc, &design, "type-textbook", read);
    assert!(pages.len() > 20);
    let contents = pages_of(&flow, &pages, "Contents");
    let said: String = contents.iter().map(|page| in_box(&flow, page, "text")).collect::<Vec<_>>().join(" ");
    for words in ["1\u{2002}The Night", "1.1\u{2002}What is known", "3\u{2002}The Ear", "Works cited"] {
        assert!(said.contains(words), "{words} in {said}");
    }
}

#[test]
fn an_article_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let mut doc = Document { language: Some("en".into()), references: works(), ..Default::default() };
    by(&mut doc, "On the Vision of Owls in Very Little Light", "Minerva Strix");
    doc.contributors[0].affiliation = Some("The University by the River".into());
    doc.keywords = vec!["owls".into(), "night".into(), "hearing".into()];
    for (n, (name, blocks)) in article(&all).into_iter().enumerate() {
        doc.sections.push(section(&format!("s{n}"), 1, name, blocks));
    }
    let more = |id: &str, name: &str, seed| section(id, 2, name, super::flow_tests::chapter(seed)[..3].to_vec());
    doc.sections.insert(2, more("m1", "Where they sat", 3));
    doc.sections.insert(3, more("m2", "How it was lit", 9));
    doc.sections[0]
        .blocks
        .push(kind("quote", vec![text("Nothing is so dark that an owl does not see something in it.")]));
    doc.parts = vec![
        whole_tests::part("title-page", "", vec![]),
        whole_tests::part("abstract", "Abstract", vec![super::flow_tests::prose(120, 4)]),
        whole_tests::part("keywords", "", vec![]),
        whole_tests::part("acknowledgements", "Acknowledgements", vec![super::flow_tests::prose(30, 4)]),
        whole_tests::part("bibliography", "References", vec![]),
    ];
    let placed = (0..3).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len())]);
    doc.order = Some(placed.chain((3..5).map(Placed::Part)).collect());
    let mut pages_by = |id: &str| {
        let design = of_type(id);
        let pictures = Some(folder.path().to_owned());
        let read = read_whole(&doc, &design, &Nearer::default(), "chicago-author-date", pictures);
        show_read(&doc, &design, &format!("type-{id}"), read)
    };
    let (_, pages) = pages_by("article");
    assert!(pages.len() > 2);
    assert!(pages.iter().all(|page| page.on.is_none()), "nothing in it has pages of its own");

    // The same as it is sent in: far more pages, every one with its number, and what is sent to a journal on them.
    let (flow, sent) = pages_by("manuscript");
    assert!(sent.len() > 2 * pages.len());
    let text = &flow.read.asides.text;
    assert_eq!((text.size, text.line_spacing, text.font.as_str()), (12.0, 28.0, "Liberation Serif"));
    assert_eq!(of_type("mla-9"), of_type("manuscript"));
    assert!(of_type("mind").lines.pages && !of_type("manuscript").lines.pages);
}
