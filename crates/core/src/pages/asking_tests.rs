//! How Pandoc is asked, and that it answers as is kept for the tests of the pages, which ask nobody (`answers_tests.rs` in the engine): each
//! question that is kept there is asked as the program asks it.
//!
//! With `GLAUKOPIS_ANSWERS_ANEW=1` the answers are written there anew.

use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::asking::{Means, ask};
use crate::document::fixtures::{cite, para, reference, text};
use crate::document::{Block, CarriedReference, Document, Inline, Made, Part, Placed, Section};
use crate::export::tools::discover;
use crate::testing::{passed_over, side_by_side};
use glaukopis_pages::{Answers, Design, Questions, Range, Work, citations_of, questions};

#[test]
fn only_the_bibliographies_that_have_changed_are_asked_for_again() {
    let tools = discover(&Default::default());
    if tools.pandoc.is_none() {
        return passed_over("Pandoc is not installed");
    }
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let (work, stop) = (tempfile::tempdir().unwrap(), AtomicBool::new(false));
    let (style, work) = (resources.join("csl/styles/nature.csl"), work.path());
    let asked = |doc: &Document| {
        let means = Means { tools: &tools, resources: &resources, library: None, style: &style, work, stop: &stop };
        ask(doc, &questions(doc, &Design::plain()), &means).unwrap().1
    };
    // Two chapters and a third; the second has two elements under it, the last of them a bibliography, and there is
    // one of the whole at the end.
    let section = |id: &str, depth: u8, content: Vec<Inline>| Section {
        level: depth,
        depth,
        heading: Some(vec![text(id)]),
        blocks: if content.is_empty() { vec![] } else { vec![para(content)] },
        element: Some(id.into()),
        ..Default::default()
    };
    let within_note = Inline::Footnote { content: vec![text("So "), cite("r3", None), text(".")], place: None };
    let mut doc = Document {
        language: Some("en".into()),
        sections: vec![
            section("One", 1, vec![text("First"), cite("r1", None), text(" and "), cite("r2", None), text(".")]),
            section("Two", 1, vec![text("Second"), within_note, text(" "), cite("r2", Some("7")), text(".")]),
            section("Under", 2, vec![text("Deeper "), cite("r3", None), text(".")]),
            Section {
                as_: Some("bibliography".into()),
                made: Some(Made { of: (1, 4), about: None }),
                ..section("Of two", 2, vec![])
            },
            section("Three", 1, vec![text("Third "), cite("r2", None), text(".")]),
        ],
        parts: vec![Part {
            as_: "bibliography".into(),
            element: Some("Of all".into()),
            title: vec![text("Of all")],
            ..Default::default()
        }],
        order: Some(vec![Placed::Sections(0, 5), Placed::Part(0)]),
        references: vec![
            reference("r1", "nagy", "@book{nagy, author={Nagy, Gregory}, title={The Best}, date={1979}}"),
            reference("r2", "west", "@article{west, author={West, M. L.}, title={The Rise}, date={1988}}"),
            reference("r3", "dodds", "@book{dodds, author={Dodds, E. R.}, title={Greeks}, date={1951}}"),
        ],
        ..Default::default()
    };
    assert_eq!((asked(&doc), asked(&doc)), (2, 0));
    // What is cited in the last chapter is of that of the whole alone, though a new work is.
    doc.references.push(reference("r4", "new", "@book{new, author={New, N.}, title={New}, date={2001}}"));
    doc.sections.last_mut().unwrap().blocks.push(para(vec![cite("r4", None)]));
    assert_eq!((asked(&doc), asked(&doc)), (1, 0));
    // What the chapter cites besides is in the list of the whole too.
    doc.sections[2].blocks.push(para(vec![cite("r4", None)]));
    assert_eq!(asked(&doc), 1, "the whole has that work already");
    doc.sections[2].blocks.push(para(vec![cite("r1", None)]));
    assert_eq!(asked(&doc), 1);
    doc.sections[2].blocks.push(para(vec![cite("r4", Some("3"))]));
    assert_eq!(asked(&doc), 1);
    doc.sections[0].blocks.clear();
    assert_eq!(asked(&doc), 1);
}

/// What is asked in one of the files: of citations, or of a formula.
#[derive(Debug, Serialize, Deserialize)]
#[serde(untagged)]
enum Asked {
    Cited {
        style: String,
        language: Option<String>,
        listed: bool,
        references: Vec<CarriedReference>,
        lines: Vec<Inline>,
        also: Vec<String>,
    },
    Formula {
        formula: (bool, String),
    },
}

#[derive(Debug, Deserialize)]
struct Kept {
    asked: Asked,
    answered: Option<Value>,
}

/// What Pandoc answers to it now, as it is kept.
fn now(asked: &Asked) -> Value {
    let work = tempfile::tempdir().unwrap();
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let (tools, stop) = (discover(&Default::default()), AtomicBool::new(false));
    let ask = |doc: &Document, questions: &Questions, style: &str| -> Answers {
        let style = resources.join(format!("csl/styles/{style}.csl"));
        assert!(style.exists(), "{}", style.display());
        let (tools, resources, work, stop) = (&tools, &resources, work.path(), &stop);
        ask(doc, questions, &Means { tools, resources, library: None, style: &style, work, stop }).unwrap().0
    };
    match asked {
        Asked::Formula { formula } => {
            let questions = Questions { formulas: vec![formula.clone()], ..Default::default() };
            let answers = ask(&Document::default(), &questions, "apa");
            serde_json::to_value((answers.turned(formula), &answers.said)).unwrap()
        }
        Asked::Cited { style, language, listed, references, lines, also } => {
            let blocks =
                vec![Block::paragraph(lines.clone()), Block::paragraph(also.iter().map(|id| cite(id, None)).collect())];
            let doc = Document {
                language: language.clone(),
                references: references.clone(),
                sections: vec![Section { blocks, ..Default::default() }],
                ..Default::default()
            };
            let Block::Paragraph { content, .. } = &doc.sections[0].blocks[0] else { unreachable!() };
            let range = Range {
                lists: if *listed { vec![0] } else { vec![] },
                lines: content.iter().collect(),
                also: also.iter().map(String::as_str).collect(),
            };
            let answers = ask(&doc, &Questions { ranges: vec![range], ..Default::default() }, style);
            let cites: Vec<&[Value]> =
                content.iter().flat_map(citations_of).filter_map(|of| answers.citation(of)).collect();
            let works: &[Work] = answers.works(0);
            serde_json::to_value((cites, works)).unwrap()
        }
    }
}

/// What an answer says and how it is put together, without its punctuation. Where a full stop stands beside a quotation
/// mark is mended in Pandoc from one version to the next, and is not ours to hold; of a formula every sign is.
fn but_for_punctuation(asked: &Asked, answer: &Value) -> String {
    let all = answer.to_string();
    match asked {
        Asked::Formula { .. } => all,
        Asked::Cited { .. } => all.chars().filter(|c| c.is_alphanumeric()).collect(),
    }
}

#[test]
fn pandoc_answers_as_is_kept_for_the_tests_of_the_pages() {
    if discover(&Default::default()).pandoc.is_none() {
        return passed_over("Pandoc is not installed");
    }
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("../pages/src/tried/answers");
    let mut files: Vec<PathBuf> = std::fs::read_dir(&folder).unwrap().map(|file| file.unwrap().path()).collect();
    files.sort();
    assert!(!files.is_empty());
    let anew = std::env::var_os("GLAUKOPIS_ANSWERS_ANEW").is_some_and(|anew| anew == "1");
    let name = |file: &PathBuf| file.file_name().unwrap().to_string_lossy().into_owned();
    side_by_side(&files, name, |file| {
        let Kept { asked, answered } = serde_json::from_slice(&std::fs::read(file).unwrap()).unwrap();
        let now = now(&asked);
        if !anew {
            let [kept, now] = [&answered.unwrap_or_default(), &now].map(|answer| but_for_punctuation(&asked, answer));
            // The first of what differs, with a little before it.
            let at = kept.chars().zip(now.chars()).take_while(|(a, b)| a == b).count().saturating_sub(40);
            let around = |of: &str| of.chars().skip(at).take(120).collect::<String>();
            let (is, was) = (around(&now), around(&kept));
            assert!(kept == now, "Pandoc answers otherwise than is kept, see the head of this file:\n{was}\n{is}");
            return;
        }
        // What was asked on one line, and what was answered on the other.
        let asked = serde_json::to_string(&asked).unwrap();
        std::fs::write(file, format!("{{\"asked\": {asked},\n\"answered\": {now}}}\n")).unwrap();
    });
}
