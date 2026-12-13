//! What is asked of Pandoc for the pages (record 0152), which are made here
//! and not by it: the citations and the bibliography, which its citeproc
//! makes as the reference style says (record 0141), and the formulas, which
//! are written in the notation of TeX and which it turns into Typst's, whose
//! letters they are set with (`pages/asking.rs`, `pages/formula.rs`). A
//! document that neither cites nor has a formula asks for no program. The
//! citations under a bibliography deeper down are asked for so in every kind
//! of file (`ranged.rs`).

use std::collections::HashMap;
use std::path::Path;
use std::sync::atomic::AtomicBool;
use std::sync::{Mutex, OnceLock};

use serde_json::{Value, json};

use super::math;
use super::tools::{self, Tools};
use crate::error::{Error, Result};
use crate::tr;

/// A formula as it was turned: as Typst, and what kept it from being read,
/// where something did; it then stands as it was written.
pub(crate) type Turned = (String, Option<String>);

/// The most formulas remembered.
const REMEMBERED: usize = 20_000;

/// The formulas turned before, by whether each stands on a line of its own
/// and what was written: a formula is turned once, and a document whose
/// pages are made again after every change asks for the new ones alone.
fn remembered() -> &'static Mutex<HashMap<(bool, String), Turned>> {
    static TURNED: OnceLock<Mutex<HashMap<(bool, String), Turned>>> = OnceLock::new();
    TURNED.get_or_init(Default::default)
}

/// Formulas as Typst's, each by whether it stands on a line of its own and
/// how it was written, with what kept it from being read, where something did.
pub(crate) fn turned(
    tools: &Tools,
    resources: &Path,
    wanted: &[(bool, String)],
    stop: &AtomicBool,
) -> Result<HashMap<(bool, String), Turned>> {
    if wanted.is_empty() {
        return Ok(HashMap::new());
    }
    let new: Vec<(bool, String)> = {
        let known = remembered().lock().unwrap_or_else(|e| e.into_inner());
        wanted.iter().filter(|k| !known.contains_key(*k)).cloned().collect()
    };
    if !new.is_empty() {
        let pandoc = tools.pandoc()?;
        let blocks: Vec<Value> = new
            .iter()
            .map(|(display, tex)| {
                let kind = if *display { "DisplayMath" } else { "InlineMath" };
                json!({"t": "Plain", "c": [{"t": "Math", "c": [{"t": kind}, tex]}]})
            })
            .collect();
        let document = json!({ "pandoc-api-version": tools.pandoc_api, "meta": {}, "blocks": blocks });
        let filter = resources.join("pandoc").join("formulas.lua").display().to_string();
        let ran = tools::run_until(
            &pandoc.path,
            "Pandoc",
            ["-f", "json", "-t", "json", "--lua-filter", filter.as_str()],
            Some(&serde_json::to_vec(&document)?),
            None,
            stop,
        )?;
        let read: Value = serde_json::from_slice(&ran.stdout)?;
        // What could not be read is said in the order it stands in.
        let mut problems = ran
            .messages
            .split("[WARNING] ")
            .filter(|w| w.starts_with("Could not convert TeX math"))
            .map(math::said)
            .collect::<Vec<_>>()
            .into_iter();
        let mut known = remembered().lock().unwrap_or_else(|e| e.into_inner());
        if known.len() + new.len() > REMEMBERED {
            known.clear();
        }
        for (key, block) in new.into_iter().zip(read["blocks"].as_array().into_iter().flatten()) {
            let made = &block["c"][0];
            let Some(typst) = made["c"][1].as_str().filter(|_| made["t"] == "RawInline") else { continue };
            // One that Pandoc could not read is given back as its text, the signs around it escaped.
            let problem = typst
                .starts_with("\\$")
                .then(|| problems.next().unwrap_or_else(|| tr!("core-export-formula-unreadable")));
            known.insert(key, (typst.to_owned(), problem));
        }
    }
    let known = remembered().lock().unwrap_or_else(|e| e.into_inner());
    Ok(wanted.iter().filter_map(|key| Some((key.clone(), known.get(key)?.clone()))).collect())
}

/// What is said of the formulas that could not be read, in their order.
pub(crate) fn unread(wanted: &[(bool, String)], turned: &HashMap<(bool, String), Turned>) -> Vec<String> {
    wanted
        .iter()
        .filter_map(|key| {
            let problem = turned.get(key)?.1.as_ref()?;
            let mut formula: String = key.1.chars().take(60).collect();
            if key.1.chars().count() > 60 {
                formula.push('…');
            }
            Some(tr!("core-export-formula-as-written", formula = formula, problem = problem))
        })
        .collect()
}

/// What Pandoc is told to make the citations of a document: the style and the works.
pub(crate) fn citation_arguments(style: &Path, bib: &Path) -> Vec<String> {
    vec![
        "-f".into(),
        "json".into(),
        "-t".into(),
        "json".into(),
        "--citeproc".into(),
        "--csl".into(),
        style.display().to_string(),
        "--bibliography".into(),
        bib.display().to_string(),
    ]
}

/// Has the citations of a document made, in the tree it is written from:
/// each as the reference style writes it, a note where the style makes
/// notes, and the bibliography in the block `refs`. What Pandoc said beside
/// it is returned.
pub(crate) fn citations(
    tools: &Tools,
    args: &[String],
    tree: &mut Value,
    dir: &Path,
    stop: &AtomicBool,
) -> Result<String> {
    let pandoc = tools.pandoc()?;
    let ran = tools::run_until(&pandoc.path, "Pandoc", args, Some(&serde_json::to_vec(tree)?), Some(dir), stop)?;
    let mut read: Value = serde_json::from_slice(&ran.stdout)?;
    if !read["blocks"].is_array() {
        return Err(Error::invalid(tr!("program-failed", program = "Pandoc", message = "no document")));
    }
    tree["blocks"] = read["blocks"].take();
    Ok(ran.messages)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn resources() -> std::path::PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources")
    }

    #[test]
    fn formulas_are_turned_into_typst_and_one_that_cannot_be_read_stands_as_written() {
        let tools = tools::discover(&tools::Configured::default());
        if tools.pandoc.is_none() {
            crate::testing::passed_over("Pandoc is not installed");
            return;
        }
        let wanted = [(false, "x_i \\leq \\alpha"), (false, "\\frac{1}{"), (true, "a^2 + b^2 = c^2")]
            .map(|(display, tex)| (display, tex.to_owned()));
        let stop = AtomicBool::new(false);
        let made = turned(&tools, &resources(), &wanted, &stop).unwrap();
        assert_eq!(made[&wanted[0]], ("$x_i lt.eq alpha$".to_owned(), None));
        assert_eq!(made[&wanted[2]], ("$ a^2 + b^2 = c^2 $".to_owned(), None));
        // The one that could not be read: its text, and what is said of it.
        assert_eq!(made[&wanted[1]].0, "\\$\\\\frac{1}{\\$");
        let said = ["“\\frac{1}{” is set as it was written. The formula ends before it is complete."];
        assert_eq!(unread(&wanted, &made), said);

        // Turned once: asked again, nothing is asked of Pandoc, which need not be there.
        let none = Tools::default();
        let again = turned(&none, &resources(), &wanted[1..], &stop).unwrap();
        assert_eq!(again[&wanted[2]].0, "$ a^2 + b^2 = c^2 $");
        assert_eq!(unread(&wanted[1..], &again), said);
        // Where there are no formulas, nothing is asked for.
        assert!(turned(&none, &resources(), &[], &stop).unwrap().is_empty());
    }
}
