//! The citations under each bibliography made deeper down than the parts,
//! worked out by themselves (record 0182): their numbers, their *ibid.* and
//! the letters after a year begin anew there, as in a book whose chapters
//! each have their references.
//!
//! What a bibliography is about is bounded by its marks among the blocks at
//! the top of the tree the document is written from (`made::bounds_in`).
//! The ranges nest, as the elements do. They are worked out innermost
//! first, each by a run of Pandoc's citeproc of its own, tree to tree, over
//! its blocks alone, with the works cited there; a few at once, since those
//! that lie side by side do not touch. Then its citations are taken out of
//! citeproc's reach, made the words or the notes they came to, and its list
//! is given a name of its own, so that the run of the range around it
//! neither works them out again nor fills its list; that run is told of the
//! works cited within (`nocite`), so that its list has them. The run of the
//! whole document comes last, as before, and nothing of this is done where
//! no bibliography stands deeper down.
//!
//! What each run gave is kept by what it was given, the blocks, the style,
//! the works and the language, as the formulas are (`asked.rs`): a document
//! set again after a change in one chapter asks for that chapter and the
//! ranges around it.

use std::collections::{BTreeSet, HashMap};
use std::path::Path;
use std::sync::atomic::AtomicBool;
use std::sync::{Mutex, OnceLock};

use serde_json::{Map, Value, json};
use sha2::{Digest, Sha256};

use super::asked;
use super::made::{self, Here};
use super::tools::Tools;
use crate::error::Result;
use crate::templates::GeneratedPart;

/// The most runs remembered: a few long books' worth.
const REMEMBERED: usize = 2_000;

/// How many runs are asked for at once.
const AT_ONCE: usize = 4;

/// What a run gave: its blocks, and what Pandoc said.
type Gave = (Vec<Value>, String);

fn remembered() -> &'static Mutex<HashMap<[u8; 32], Gave>> {
    static GAVE: OnceLock<Mutex<HashMap<[u8; 32], Gave>>> = OnceLock::new();
    GAVE.get_or_init(Default::default)
}

/// What came of the ranges.
#[derive(Debug, Default)]
pub(super) struct Worked {
    /// What Pandoc said.
    pub said: Vec<String>,
    /// The works cited in the ranges that were worked out, by their keys.
    pub keys: BTreeSet<String>,
    /// The bibliographies whose marks were not found at the top of the
    /// document, which stand where their citations cannot be worked out by
    /// themselves: those are worked out with the document's.
    pub unplaced: Vec<u32>,
    /// How many runs were asked for, and not found among those kept.
    pub asked: usize,
}

/// What a run is given beside its blocks, by what it is: the arguments,
/// and the files of the style and the works they name.
fn given(args: &[String]) -> Sha256 {
    let mut hash = Sha256::new();
    for (i, arg) in args.iter().enumerate() {
        hash.update(arg.as_bytes());
        hash.update([0]);
        if i > 0 && matches!(args[i - 1].as_str(), "--csl" | "--bibliography") {
            hash.update(std::fs::read(arg).unwrap_or_default());
            hash.update([0]);
        }
    }
    hash
}

/// Goes through a tree, every value of it.
fn each(value: &mut Value, f: &mut dyn FnMut(&mut Value)) {
    f(value);
    match value {
        Value::Array(items) => items.iter_mut().for_each(|v| each(v, f)),
        Value::Object(map) => map.values_mut().for_each(|v| each(v, f)),
        _ => {}
    }
}

/// The keys of the citations in blocks that are still to be worked out, and of those worked out under a range.
fn keys_in(blocks: &mut [Value], cited: &mut BTreeSet<String>, within: &mut BTreeSet<String>) {
    for b in blocks.iter_mut() {
        each(b, &mut |v| match v["t"].as_str() {
            Some("Cite") => {
                for c in v["c"][0].as_array().into_iter().flatten() {
                    if let Some(id) = c["citationId"].as_str() {
                        cited.insert(id.to_owned());
                    }
                }
            }
            Some("Span") if v["c"][0][1].as_array().is_some_and(|c| c.iter().any(|c| c == "gk-cited")) => {
                for kv in v["c"][0][2].as_array().into_iter().flatten() {
                    if kv[0] == "data-cites" {
                        within.extend(
                            kv[1].as_str().unwrap_or("").split(' ').filter(|k| !k.is_empty()).map(str::to_owned),
                        );
                    }
                }
            }
            _ => {}
        });
    }
}

/// Whether the blocks hold the list a run fills.
fn has_list(blocks: &[Value]) -> bool {
    let mut found = false;
    let mut blocks = blocks.to_vec();
    for b in &mut blocks {
        each(b, &mut |v| found |= v["t"] == "Div" && v["c"][0][0] == "refs");
    }
    found
}

/// Names the div `from` `to`, wherever it stands.
fn rename(blocks: &mut [Value], from: &str, to: &str) {
    for b in blocks.iter_mut() {
        each(b, &mut |v| {
            if v["t"] == "Div" && v["c"][0][0] == from {
                v["c"][0][0] = Value::String(to.to_owned());
            }
        });
    }
}

/// The works to be listed though not cited, as citeproc reads them from the metadata.
fn nocite(keys: &BTreeSet<String>) -> Value {
    let cites: Vec<Value> = keys
        .iter()
        .map(|k| {
            json!({"citationId": k, "citationPrefix": [], "citationSuffix": [], "citationMode": {"t": "NormalCitation"}, "citationNoteNum": 0, "citationHash": 0})
        })
        .collect();
    json!({"t": "MetaInlines", "c": [{"t": "Cite", "c": [cites, [{"t": "Str", "c": "@*"}]]}]})
}

/// A range as it was worked out, made what no later run touches: its
/// citations the words or the notes they came to, which say what they cite;
/// its list named by its number, and every entry in it, and what links to
/// one, so that a work listed in two lists has two places.
fn settle(blocks: &mut [Value], n: u32) {
    for b in blocks.iter_mut() {
        each(b, &mut |v| match v["t"].as_str() {
            Some("Cite") => {
                let keys: Vec<String> = v["c"][0]
                    .as_array()
                    .into_iter()
                    .flatten()
                    .filter_map(|c| c["citationId"].as_str().map(str::to_owned))
                    .collect();
                let content = v["c"][1].take();
                *v = json!({"t": "Span", "c": [["", ["gk-cited"], [["data-cites", keys.join(" ")]]], content]});
            }
            Some("Div") if v["c"][0][0] == "refs" => {
                v["c"][0][0] = Value::String(format!("gk-refs-{n}"));
                for entry in v["c"][1].as_array_mut().into_iter().flatten() {
                    if let Some(key) = entry["c"][0][0].as_str().and_then(|id| id.strip_prefix("ref-")) {
                        entry["c"][0][0] = Value::String(format!("ref-{n}-{key}"));
                    }
                }
            }
            Some("Link") => {
                if let Some(key) = v["c"][2][0].as_str().and_then(|to| to.strip_prefix("#ref-")) {
                    v["c"][2][0] = Value::String(format!("#ref-{n}-{key}"));
                }
            }
            _ => {}
        });
    }
}

/// One run: the blocks of a range as citeproc gives them back, from what is
/// kept where it was given the same before.
fn run(
    tools: &Tools,
    args: &[String],
    seed: &Sha256,
    document: Value,
    dir: &Path,
    stop: &AtomicBool,
) -> Result<(Gave, bool)> {
    let input = serde_json::to_vec(&document)?;
    let key: [u8; 32] = {
        let mut hash = seed.clone();
        hash.update(&input);
        hash.finalize().into()
    };
    if let Some(gave) = remembered().lock().unwrap_or_else(|e| e.into_inner()).get(&key) {
        return Ok((gave.clone(), false));
    }
    let mut tree = document;
    let said = asked::citations(tools, args, &mut tree, dir, stop)?;
    let blocks = match tree["blocks"].take() {
        Value::Array(blocks) => blocks,
        _ => Vec::new(),
    };
    let gave = (blocks, said);
    let mut kept = remembered().lock().unwrap_or_else(|e| e.into_inner());
    if kept.len() >= REMEMBERED {
        kept.clear();
    }
    kept.insert(key, gave.clone());
    Ok((gave, true))
}

/// Works out the citations of every bibliography made deeper down by
/// itself, innermost first, in the tree. `args` are those of a run of
/// citeproc (`asked::citation_arguments`).
pub(super) fn citations(
    tools: &Tools,
    args: &[String],
    tree: &mut Value,
    heres: &[Here],
    dir: &Path,
    stop: &AtomicBool,
) -> Result<Worked> {
    let mut worked = Worked::default();
    let mut pending: Vec<u32> = heres.iter().filter(|h| h.part == GeneratedPart::Bibliography).map(|h| h.n).collect();
    if pending.is_empty() {
        return Ok(worked);
    }
    let seed = given(args);
    let version = tree["pandoc-api-version"].clone();
    let mut meta: Map<String, Value> = tree["meta"].as_object().cloned().unwrap_or_default();
    meta.remove("nocite");
    meta.remove("suppress-bibliography");
    let Some(blocks) = tree["blocks"].as_array_mut() else { return Ok(worked) };
    while !pending.is_empty() {
        let at = made::bounds_in(blocks);
        pending.retain(|n| {
            let found = at.contains_key(n);
            if !found {
                worked.unplaced.push(*n);
            }
            found
        });
        // Those with nothing still to be worked out within them.
        let inside = |a: (usize, usize), b: (usize, usize)| a.0 < b.0 && b.1 < a.1;
        let ready: Vec<u32> =
            pending.iter().copied().filter(|a| !pending.iter().any(|b| b != a && inside(at[a], at[b]))).collect();
        let jobs: Vec<(u32, Value)> = ready
            .iter()
            .map(|&n| {
                let (from, to) = at[&n];
                let mut sub = blocks[from + 1..to].to_vec();
                rename(&mut sub, &format!("gk-refs-{n}"), "refs");
                let (mut cited, mut within) = (BTreeSet::new(), BTreeSet::new());
                keys_in(&mut sub, &mut cited, &mut within);
                let mut m = meta.clone();
                if !within.is_empty() {
                    m.insert("nocite".into(), nocite(&within));
                }
                if !has_list(&sub) {
                    m.insert("suppress-bibliography".into(), json!({"t": "MetaBool", "c": true}));
                }
                (n, json!({"pandoc-api-version": version, "meta": m, "blocks": sub}))
            })
            .collect();
        let mut gave: Vec<(u32, Result<(Gave, bool)>)> = Vec::with_capacity(jobs.len());
        for chunk in jobs.chunks(AT_ONCE) {
            let ran: Vec<(u32, Result<(Gave, bool)>)> = std::thread::scope(|scope| {
                let handles: Vec<_> = chunk
                    .iter()
                    .map(|(n, document)| {
                        let seed = &seed;
                        (*n, scope.spawn(move || run(tools, args, seed, document.clone(), dir, stop)))
                    })
                    .collect();
                handles
                    .into_iter()
                    .map(|(n, h)| (n, h.join().unwrap_or_else(|_| Err(crate::error::Error::invalid("citeproc")))))
                    .collect()
            });
            gave.extend(ran);
        }
        // Put back from the last, so that where the others stand does not move.
        gave.sort_by_key(|(n, _)| std::cmp::Reverse(at[n].0));
        for (n, result) in gave {
            let ((mut out, said), asked) = result?;
            worked.asked += usize::from(asked);
            let (mut cited, mut within) = (BTreeSet::new(), BTreeSet::new());
            keys_in(&mut out, &mut cited, &mut within);
            worked.keys.extend(cited);
            worked.keys.extend(within);
            worked.said.extend(super::warnings_of(&said));
            settle(&mut out, n);
            let (from, to) = at[&n];
            blocks.splice(from + 1..to, out);
        }
        pending.retain(|n| !ready.contains(n));
    }
    worked.said.dedup();
    Ok(worked)
}

/// The lists of the ranges, named by their numbers as they were worked out,
/// named as every bibliography is where the core writes Typst: so that each
/// is set as the format sets a bibliography.
pub(super) fn lists_named(blocks: &mut [Value]) {
    for b in blocks.iter_mut() {
        each(b, &mut |v| {
            if v["t"] == "Div" && v["c"][0][0].as_str().is_some_and(|id| id.starts_with("gk-refs-")) {
                v["c"][0][0] = Value::String("refs".into());
            }
        });
    }
}

/// The lists of the ranges, as Pandoc writes a document of Word, where
/// `word`: in the style Word has for the bibliography, which Pandoc gives
/// the list it knows by its name. Writer's are given it by
/// `resources/pandoc/styles.lua`, and the web and the e-book set them by
/// the style sheet, which knows them by their names.
pub(super) fn lists_styled(blocks: &mut [Value], word: bool) {
    if !word {
        return;
    }
    for b in blocks.iter_mut() {
        each(b, &mut |v| {
            if v["t"] == "Div"
                && v["c"][0][0].as_str().is_some_and(|id| id.starts_with("gk-refs-"))
                && let Some(attributes) = v["c"][0][2].as_array_mut()
            {
                attributes.push(json!(["custom-style", "Bibliography"]));
            }
        });
    }
}

/// Whether anything in the tree is still to be worked out by the run of the whole document.
pub(super) fn left(blocks: &[Value]) -> bool {
    let mut left = false;
    let mut blocks = blocks.to_vec();
    for b in &mut blocks {
        each(b, &mut |v| left |= v["t"] == "Cite" || (v["t"] == "Div" && v["c"][0][0] == "refs"));
    }
    left
}

/// The works the run of the whole document is told of, cited under the ranges, so that its list has them.
pub(super) fn tell(meta: &mut Value, keys: &BTreeSet<String>) {
    if !keys.is_empty()
        && let Some(meta) = meta.as_object_mut()
    {
        meta.insert("nocite".into(), nocite(keys));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_range_worked_out_is_out_of_reach_and_its_list_and_entries_have_names_of_their_own() {
        let cite = json!({"t": "Cite", "c": [[{"citationId": "nagy"}], [{"t": "Str", "c": "(Nagy 1979)"}]]});
        let link = json!({"t": "Link", "c": [["", [], []], [{"t": "Str", "c": "Nagy"}], ["#ref-nagy", ""]]});
        let mut blocks = vec![
            json!({"t": "Para", "c": [cite, link]}),
            json!({"t": "Div", "c": [["refs", ["references"], []], [{"t": "Div", "c": [["ref-nagy", ["csl-entry"], []], []]}]]}),
        ];
        settle(&mut blocks, 3);
        assert_eq!(
            blocks[0]["c"][0],
            json!({"t": "Span", "c": [["", ["gk-cited"], [["data-cites", "nagy"]]], [{"t": "Str", "c": "(Nagy 1979)"}]]})
        );
        assert_eq!(blocks[0]["c"][1]["c"][2][0], "#ref-3-nagy");
        assert_eq!(blocks[1]["c"][0][0], "gk-refs-3");
        assert_eq!(blocks[1]["c"][1][0]["c"][0][0], "ref-3-nagy");
        // What was worked out is told to the range around it, and nothing is left for it.
        let (mut cited, mut within) = (BTreeSet::new(), BTreeSet::new());
        keys_in(&mut blocks, &mut cited, &mut within);
        assert!(cited.is_empty());
        assert_eq!(within.into_iter().collect::<Vec<_>>(), ["nagy"]);
        assert!(!left(&blocks));
        lists_named(&mut blocks);
        assert!(left(&blocks), "the list is named as every bibliography is");
    }
}
