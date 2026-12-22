//! What a document must have asked before it is read into paragraphs
//! (`asked.rs`), asked of Pandoc: what the reference style makes of its
//! citations, with the works each bibliography lists, and its formulas as
//! Typst writes them. Nothing is asked where there is none.

use std::collections::{HashSet, VecDeque};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::path::Path;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex, OnceLock};

use serde_json::{Map, Value, json};

use crate::document::bibliography::{Bibliography, gather};
use crate::document::pandoc::{Converter, meta_bool, meta_string};
use crate::document::{Document, Inline};
use crate::error::{Error, IoContext, Result};
use crate::export::asked;
use crate::export::tools::Tools;
use crate::fsutil::write_atomic;
use crate::library::Library;
use crate::tr;
use glaukopis_pages::{Answers, Questions, Range, Work, citations_of};

/// What a document is asked with.
pub struct Means<'a> {
    pub tools: &'a Tools,
    pub resources: &'a Path,
    pub library: Option<&'a Library>,
    /// The file of the reference style.
    pub style: &'a Path,
    /// Where files for Pandoc may be put.
    pub work: &'a Path,
    pub stop: &'a AtomicBool,
}

/// Asks for all that is to be asked of a document. Says too how many
/// bibliographies Pandoc was asked to work out, and not found among what it answered before.
pub fn ask(doc: &Document, questions: &Questions, means: &Means) -> Result<(Answers, usize)> {
    let all = [&questions.formulas[..], &questions.parts[..]].concat();
    let formulas = asked::turned(means.tools, means.resources, &all, means.stop)?;
    let mut out = Answers::of(asked::unread(&questions.formulas, &formulas), formulas);
    let asked = citations(doc, &questions.ranges, means, &mut out)?;
    Ok((out, asked))
}

/// What is asked for one of the ranges.
#[derive(Default)]
struct Cited<'a> {
    /// The bibliographies that have its works, by the numbers of their elements.
    lists: &'a [usize],
    /// The citations, and what they are made in.
    cites: Vec<&'a Inline>,
    blocks: Vec<Value>,
    /// The works cited, by their keys, in their order.
    cited: Vec<&'a str>,
    /// Those that are listed too, as they are cited under a bibliography further in.
    also: Vec<&'a str>,
}

/// What was answered of one range.
#[derive(Debug)]
struct Answer {
    /// What was made of each citation, in their order.
    cites: Vec<Value>,
    works: Arc<[Work]>,
}

/// What was answered, by all that was asked, what was used last in front.
type Answered = VecDeque<(u64, Arc<Answer>)>;

/// So many answers are remembered for each bibliography of a document: a
/// text is changed far oftener than what it cites, and writers go back. In
/// the tests one program makes many documents at once, and each would push
/// out what was answered for the others.
const REMEMBERED: usize = if cfg!(test) { 1000 } else { 8 };

/// How many are asked for at once.
const AT_ONCE: usize = 4;

fn remembered() -> std::sync::MutexGuard<'static, Answered> {
    static ANSWERED: OnceLock<Mutex<Answered>> = OnceLock::new();
    ANSWERED.get_or_init(Default::default).lock().unwrap_or_else(|e| e.into_inner())
}

/// Has the citations made, each a paragraph of its own, but those of a note
/// together in a note with its words, for what [`Range::lines`] says. Gives how many ranges Pandoc was asked for.
fn citations(doc: &Document, ranges: &[Range], means: &Means, out: &mut Answers) -> Result<usize> {
    let bibliography = gather(doc, means.library);
    if bibliography.keys.is_empty() {
        out.missing = bibliography.missing;
        return Ok(0);
    }
    let keys = &bibliography.keys;
    let converter =
        Converter { keys, language: doc.language.as_deref(), begins: Default::default(), extras: Default::default() };
    let once = |keys: &mut Vec<&str>, not: &[&str]| {
        let mut seen: HashSet<String> = not.iter().map(|key| (*key).to_owned()).collect();
        keys.retain(|key| seen.insert((*key).to_owned()));
    };
    let mut asked_for: Vec<Cited> = Vec::new();
    for Range { lists, lines, also } in ranges {
        let mut of = Cited { lists, ..Cited::default() };
        for &inline in lines {
            let before = of.cites.len();
            for citation in citations_of(inline) {
                let Inline::Citation { items, .. } = citation else { continue };
                let known: Vec<&str> = items.iter().filter_map(|i| keys.get(&i.id)).map(String::as_str).collect();
                if !known.is_empty() {
                    of.cites.push(citation);
                    of.cited.extend(known);
                }
            }
            if of.cites.len() > before || matches!(inline, Inline::Footnote { .. }) {
                of.blocks.push(json!({"t": "Para", "c": converter.inlines(std::slice::from_ref(inline))}));
            }
        }
        once(&mut of.cited, &[]);
        of.also = also.iter().filter_map(|id| keys.get(*id)).map(String::as_str).collect();
        once(&mut of.also, &of.cited);
        if !of.cites.is_empty() || !of.also.is_empty() {
            asked_for.push(of);
        }
    }

    let style = std::fs::read(means.style).ok();
    let asks: Vec<Ask> = asked_for.iter_mut().map(|range| Ask::of(range, doc, means, &bibliography, &style)).collect();
    let before = asks.iter().map(|ask| {
        let mut kept = remembered();
        let at = kept.iter().position(|a| a.0 == ask.key)?;
        let found = kept.remove(at)?;
        kept.push_front(found.clone());
        Some(found.1)
    });
    let mut answers: Vec<Option<Arc<Answer>>> = before.collect();
    let new: Vec<usize> = (0..asks.len()).filter(|&n| answers[n].is_none()).collect();
    let count = new.len();
    if !new.is_empty() {
        std::fs::create_dir_all(means.work).context(|| tr!("io-creating", path = means.work))?;
    }
    // Pandoc alone is asked from other threads, and nothing of the document.
    let (tools, of, work, stop) = (means.tools, means.style, means.work, means.stop);
    for some in new.chunks(AT_ONCE) {
        let made: Vec<Result<Answer>> = std::thread::scope(|scope| {
            let ask = |&n: &usize| {
                let ask = &asks[n];
                scope.spawn(move || ask.answer(n, tools, of, work, stop))
            };
            let asked: Vec<_> = some.iter().map(ask).collect();
            let stopped = || Err(Error::invalid(tr!("program-failed", program = "Pandoc", message = "no document")));
            asked.into_iter().map(|made| made.join().unwrap_or_else(|_| stopped())).collect()
        });
        for (&n, made) in some.iter().zip(made) {
            let made = Arc::new(made?);
            let mut kept = remembered();
            kept.push_front((asks[n].key, made.clone()));
            kept.truncate(REMEMBERED * asks.len());
            answers[n] = Some(made);
        }
    }
    for (range, answer) in asked_for.into_iter().zip(answers.into_iter().flatten()) {
        if answer.cites.len() == range.cites.len() {
            let list = range.lists.first().copied();
            for (citation, made) in range.cites.into_iter().zip(&answer.cites) {
                out.cites(citation, made.clone(), list);
            }
        } else {
            let (asked, answered) = (range.cites.len(), answer.cites.len());
            tracing::error!(asked, answered, "the citations are not those asked for");
        }
        range.lists.iter().for_each(|list| out.lists(*list, answer.works.clone()));
    }
    out.missing = bibliography.missing;
    Ok(count)
}

/// What Pandoc is asked of one range.
struct Ask {
    tree: Value,
    /// The works it is of, as BibLaTeX.
    works: String,
    /// Tells it from every other that might be answered otherwise.
    key: u64,
}

impl Ask {
    fn of(range: &mut Cited, doc: &Document, means: &Means, works: &Bibliography, style: &Option<Vec<u8>>) -> Ask {
        let mut meta = Map::new();
        if let Some(lang) = doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty()) {
            meta.insert("lang".into(), meta_string(lang));
        }
        // What has no bibliography leads to none.
        let listed = !range.lists.is_empty();
        meta.insert("link-citations".into(), meta_bool(listed));
        meta.insert("suppress-bibliography".into(), meta_bool(!listed));
        if !range.also.is_empty() {
            let cite = |key: &&str| {
                json!({
                    "citationId": key, "citationPrefix": [], "citationSuffix": [], "citationNoteNum": 0,
                    "citationMode": {"t": "NormalCitation"}, "citationHash": 0
                })
            };
            let cites: Vec<Value> = range.also.iter().map(cite).collect();
            let cite = json!({"t": "Cite", "c": [cites, [{"t": "Str", "c": "@*"}]]});
            meta.insert("nocite".into(), json!({"t": "MetaInlines", "c": [cite]}));
        }
        let blocks = std::mem::take(&mut range.blocks);
        let tree = json!({ "pandoc-api-version": means.tools.pandoc_api, "meta": meta, "blocks": blocks });
        let works = works.of(range.cited.iter().chain(&range.also).copied());
        let mut h = DefaultHasher::new();
        (tree.to_string(), &works, style).hash(&mut h);
        Ask { tree, works, key: h.finish() }
    }

    /// Asks, as the `n`th of those that may be asked at the same time.
    fn answer(&self, n: usize, tools: &Tools, style: &Path, work: &Path, stop: &AtomicBool) -> Result<Answer> {
        let bib = work.join(format!("references-{n}.bib"));
        write_atomic(&bib, self.works.as_bytes())?;
        let args = asked::citation_arguments(style, &bib);
        let mut tree = self.tree.clone();
        let said = asked::citations(tools, &args, &mut tree, work, stop)?;
        for line in said.lines().filter(|l| !l.trim().is_empty()) {
            tracing::warn!("of the citations: {line}");
        }
        let (mut cites, mut works) = (Vec::new(), Vec::new());
        for block in tree["blocks"].as_array().into_iter().flatten() {
            if block["t"] == "Div" && block["c"][0][0] == "refs" {
                works.extend(block["c"][1].as_array().into_iter().flatten().filter_map(listed));
            } else {
                cites_in(block, &mut cites);
            }
        }
        Ok(Answer { cites, works: works.into() })
    }
}

/// A work of a bibliography, as it stands in what Pandoc answers.
fn listed(entry: &Value) -> Option<Work> {
    let key = entry["c"][0][0].as_str()?.strip_prefix("ref-")?.into();
    let blocks = entry["c"][1].as_array().into_iter().flatten();
    let words = blocks.filter_map(|block| block["c"].as_array()).flatten().cloned().collect();
    Some(Work { key, words })
}

/// What was made of each citation in a tree, in the order of the text.
fn cites_in(value: &Value, out: &mut Vec<Value>) {
    match value {
        Value::Array(items) => items.iter().for_each(|v| cites_in(v, out)),
        Value::Object(map) if map.get("t").is_some_and(|t| t == "Cite") => out.push(value["c"][1].clone()),
        Value::Object(map) => map.values().for_each(|v| cites_in(v, out)),
        _ => {}
    }
}
