//! What Pandoc answers to what the documents of the tests ask, kept in files, so that the tests need neither Pandoc nor
//! what asks it (`crates/core/src/pages/asking.rs`).
//!
//! In `tried/answers/` is a file for each: the citations under one bibliography, with the works and the reference style
//! they are asked with, or a formula; and what was answered. A test in the core
//! (`pages::asking_tests` there) asks Pandoc the same, and fails where it answers otherwise.
//!
//! Where a test is to ask something new, `GLAUKOPIS_ANSWERS_ANEW=1` before it writes the question down, and goes on with
//! no answer; and the same before that test in the core has it answered.
//!
//! The documents that dice change ask something new at every throw. They are in the style of author and date, where what
//! is written of a citation depends on nothing but itself, and a bibliography has its works by the alphabet: so their
//! answers are put together of those to one document, which cites every work there is in every way they cite it.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, OnceLock};

use serde::{Deserialize, Serialize};
use serde_json::Value;
use sha2::{Digest, Sha256};

use super::whole_tests::works;
use crate::read::asked::{Answers, Questions, Range, Turned, Work, citations};
use glaukopis_document::fixtures::cite;
use glaukopis_document::{CarriedReference, Document, Inline};

/// The style whose answers are put together, in this language.
const BY_ITSELF: (&str, &str) = ("chicago-author-date", "en");

/// What is asked of the citations under one bibliography.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct Cited {
    style: String,
    language: Option<String>,
    /// Whether a bibliography lists them.
    listed: bool,
    /// The works cited, and those that are listed too.
    references: Vec<CarriedReference>,
    lines: Vec<Inline>,
    also: Vec<String>,
}

/// A formula that is asked for, by whether it stands on a line of its own and how it is written.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct Formula {
    formula: (bool, String),
}

/// What was written of each citation, and the works as they are listed.
type Made = (Vec<Value>, Vec<Work>);

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CitedAnswered {
    asked: Cited,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    answered: Option<Made>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct FormulaAnswered {
    asked: Formula,
    /// The formula as it was turned, and what there is to say of it.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    answered: Option<(Turned, Vec<String>)>,
}

fn folder() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("src/tried/answers")
}

/// The answer that is kept to a question. Where there is none it is written down to be answered, if that is asked for,
/// and nothing is given.
fn kept<Q: Serialize + PartialEq, F: Serialize + for<'a> Deserialize<'a>, A>(
    name: &str,
    question: &Q,
    asked: impl Fn(&F) -> &Q,
    answered: impl Fn(F) -> Option<A>,
) -> Option<A> {
    let sum: String = Sha256::digest(serde_json::to_vec(question).unwrap())[..6]
        .iter()
        .fold(String::new(), |all, b| all + &format!("{b:02x}"));
    let path = folder().join(format!("{name}-{sum}.json"));
    let anew = std::env::var_os("GLAUKOPIS_ANSWERS_ANEW").is_some_and(|anew| anew == "1");
    if let Ok(bytes) = std::fs::read(&path) {
        let file: F = serde_json::from_slice(&bytes).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
        assert!(asked(&file) == question, "{} has another question than its name says", path.display());
        let answer = answered(file);
        assert!(anew || answer.is_some(), "{} is not answered yet: see answers_tests.rs", path.display());
        return answer;
    }
    assert!(anew, "nothing is kept of what Pandoc answers to this test ({}): see answers_tests.rs", path.display());
    std::fs::create_dir_all(folder()).unwrap();
    std::fs::write(&path, format!("{{\"asked\": {}}}\n", serde_json::to_string(question).unwrap())).unwrap();
    None
}

fn kept_of(name: &str, question: &Cited) -> Option<Made> {
    kept(name, question, |file: &CitedAnswered| &file.asked, |file| file.answered)
}

/// All works, cited in every way that the dice cite them, by whether a bibliography lists them.
fn by_themselves(listed: bool) -> &'static Option<(Cited, Made)> {
    static THERE: [OnceLock<Option<(Cited, Made)>>; 2] = [OnceLock::new(), OnceLock::new()];
    THERE[usize::from(listed)].get_or_init(|| {
        let references = works();
        let lines = references.iter().flat_map(|of| [cite(&of.id, None), cite(&of.id, Some("12"))]).collect();
        let (style, language) = BY_ITSELF;
        let question =
            Cited { style: style.into(), language: Some(language.into()), listed, references, lines, also: vec![] };
        let answer = kept_of(if listed { "every-work-listed" } else { "every-work" }, &question)?;
        Some((question, answer))
    })
}

/// The answers to a question put together of those; none where it asks for something else.
fn put_together(question: &Cited) -> Option<Made> {
    if (question.style.as_str(), question.language.as_deref()) != (BY_ITSELF.0, Some(BY_ITSELF.1)) {
        return None;
    }
    let (all, (cites, listed)) = by_themselves(question.listed).as_ref()?;
    if !question.references.iter().all(|of| all.references.contains(of)) {
        return None;
    }
    let of = |citation: &Inline| Some(cites[all.lines.iter().position(|line| line == citation)?].clone());
    let cites = question.lines.iter().flat_map(citations).map(of).collect::<Option<Vec<_>>>()?;
    let of_it = |work: &&Work| question.references.iter().any(|of| of.key == *work.key);
    Some((cites, listed.iter().filter(of_it).cloned().collect()))
}

/// All that is answered to what a document asks, by the files.
pub(super) fn answered(doc: &Document, style: &str, questions: &Questions) -> Answers {
    let (mut turned, mut said) = (HashMap::new(), Vec::new());
    for (n, formula) in questions.formulas.iter().chain(&questions.parts).enumerate() {
        let question = Formula { formula: formula.clone() };
        let answer = kept("formula", &question, |file: &FormulaAnswered| &file.asked, |file| file.answered);
        let Some((typst, of_it)) = answer else { continue };
        turned.insert(formula.clone(), typst);
        // Of a part that could not be read nothing is said.
        if n < questions.formulas.len() {
            said.extend(of_it);
        }
    }
    let mut out = Answers::of(said, turned);
    let known = |id: &str| doc.references.iter().any(|of| of.id == id);
    out.missing = doc.cited().into_iter().filter(|id| !known(id)).collect();
    for Range { lists, lines, also } in &questions.ranges {
        let is_known =
            |of: &&Inline| matches!(of, Inline::Citation { items, .. } if items.iter().any(|i| known(&i.id)));
        let cites: Vec<&Inline> = lines.iter().copied().flat_map(citations).filter(is_known).collect();
        let mut ids: Vec<&str> = also.clone();
        for of in &cites {
            let Inline::Citation { items, .. } = of else { unreachable!() };
            ids.extend(items.iter().map(|item| item.id.as_str()));
        }
        ids.retain(|id| known(id));
        if ids.is_empty() {
            continue;
        }
        let question = Cited {
            style: style.into(),
            language: doc.language.clone(),
            listed: !lists.is_empty(),
            references: doc.references.iter().filter(|of| ids.contains(&of.id.as_str())).cloned().collect(),
            lines: lines.iter().map(|&line| line.clone()).collect(),
            also: also.iter().map(|&id| id.to_owned()).collect(),
        };
        let Some((made, works)) = put_together(&question).or_else(|| kept_of(style, &question)) else { continue };
        assert_eq!(made.len(), cites.len());
        for (citation, made) in cites.into_iter().zip(made) {
            out.cites(citation, made, lists.first().copied());
        }
        let works: Arc<[Work]> = works.into();
        lists.iter().for_each(|list| out.lists(*list, works.clone()));
    }
    out
}
