//! That the parts of the core lie in layers, and each uses only what is under it.
//!
//! `parts.json` beside `src/` has the parts from top to bottom, and what goes the
//! wrong way all the same, with why it must. What others may use of a part is what
//! its first file makes public, and the compiler holds to that by itself.
//! `python3 scripts/count-links.py core` says what of the list no longer holds, and
//! with `--write` mends it.

use std::collections::{BTreeMap, BTreeSet};
use std::path::{Path, PathBuf};

#[derive(serde::Deserialize)]
struct List {
    order: Vec<String>,
    wrong: BTreeMap<String, String>,
}

/// Every file of Rust in a folder, in the folders of it too.
fn files(folder: &Path, out: &mut Vec<PathBuf>) {
    for entry in std::fs::read_dir(folder).unwrap() {
        let path = entry.unwrap().path();
        if path.is_dir() {
            files(&path, out);
        } else if path.extension().is_some_and(|end| end == "rs") {
            out.push(path);
        }
    }
}

/// The word that a text begins with.
fn word(text: &str) -> &str {
    let end = text.find(|c: char| !c.is_alphanumeric() && c != '_').unwrap_or(text.len());
    &text[..end]
}

/// What is named right after `crate::`: one name, or the first of each path in braces.
fn named(after: &str) -> Vec<&str> {
    let Some(inside) = after.strip_prefix('{') else { return vec![word(after)] };
    let (mut out, mut depth, mut fresh, mut at) = (Vec::new(), 0, true, 0);
    while let Some(c) = inside[at..].chars().next() {
        let one = word(&inside[at..]);
        if !one.is_empty() {
            if fresh && depth == 0 {
                out.push(one);
                fresh = false;
            }
            at += one.len();
            continue;
        }
        match c {
            '{' => depth += 1,
            '}' if depth == 0 => break,
            '}' => depth -= 1,
            ',' if depth == 0 => fresh = true,
            _ => {}
        }
        at += c.len_utf8();
    }
    out
}

/// The parts that a file names, by its path from the root of the crate or from where it stands.
fn uses(text: &str, up: usize) -> BTreeSet<String> {
    let code = text.split("#[cfg(test)]\nmod tests {").next().unwrap();
    let code: String = code.lines().map(|line| line.split("//").next().unwrap().to_owned() + "\n").collect();
    let mut out = BTreeSet::new();
    for root in ["crate::".to_owned(), "super::".repeat(up)] {
        for (at, _) in code.match_indices(&root) {
            // `super::` within a longer row of them, or in a longer name, leads elsewhere.
            if !code[..at].ends_with(|c: char| c.is_alphanumeric() || c == '_' || c == ':') {
                out.extend(named(&code[at + root.len()..]).into_iter().map(str::to_owned));
            }
        }
    }
    out
}

#[test]
fn the_parts_use_only_what_is_under_them() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let list: List = serde_json::from_str(&std::fs::read_to_string(root.join("parts.json")).unwrap()).unwrap();
    let place = |part: &str| list.order.iter().position(|one| one == part);
    let mut all = Vec::new();
    files(&root.join("src"), &mut all);
    let (mut there, mut up) = (BTreeSet::new(), BTreeSet::new());
    for file in all {
        let path = file.strip_prefix(root.join("src")).unwrap().to_str().unwrap().replace('\\', "/");
        let steps: Vec<&str> = path.trim_end_matches(".rs").split('/').collect();
        if path.contains("test") || matches!(steps[0], "lib" | "bin") {
            continue;
        }
        there.insert(steps[0].to_owned());
        let from = place(steps[0]).unwrap_or_else(|| panic!("{} is not in parts.json", steps[0]));
        let deep = steps.len() - usize::from(steps.last() == Some(&"mod"));
        for part in uses(&std::fs::read_to_string(&file).unwrap(), deep) {
            if part != steps[0] && place(&part).is_some_and(|to| to < from) {
                up.insert(format!("{path} -> {part}"));
            }
        }
    }
    assert_eq!(there, list.order.iter().cloned().collect(), "the parts there are, and those in parts.json");
    // What the list has and the core has not is taken out of it: it only grows shorter.
    assert_eq!(up, list.wrong.into_keys().collect());
}
