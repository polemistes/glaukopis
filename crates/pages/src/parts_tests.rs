//! That the engine stays in three parts. What reads a document and its design uses neither of the others, what sets
//! pages of it uses only what is read, and what tells of the pages may use both. `README.md` says what each file does.
//!
//! It is seen by the names that a file takes from others, in its `use` lines and where a path is written out
//! (`super::lines::Line`). A function asked of a thing by a dot names no file, and is not seen here.

use std::collections::BTreeSet;
use std::path::Path;

/// The parts from below and up, each with its files. One may use its own part and those before it.
const PARTS: [(&str, &[&str]); 3] = [
    (
        "read",
        &[
            "adjusting",
            "asked",
            "carried",
            "cells",
            "colour",
            "counting",
            "design",
            "ends",
            "fonts",
            "formula",
            "held",
            "letters",
            "made",
            "order",
            "picture",
            "reading",
            "ready",
            "settings",
            "shapes",
            "sheet",
            "toned",
            "within",
        ],
    ),
    (
        "set",
        &[
            "abbreviations",
            "around",
            "blocks",
            "book",
            "down",
            "feet",
            "figure",
            "filling",
            "fitted",
            "flow",
            "keeping",
            "leads",
            "lines",
            "margin",
            "numbered",
            "paging",
            "putting",
            "quarter",
            "rows",
            "running",
            "runs",
            "table",
            "ties",
        ],
    ),
    (
        "tell",
        &[
            "booklet",
            "designs",
            "drawing",
            "everything",
            "lacks",
            "laying",
            "map",
            "on_pages",
            "pdf",
            "telling",
            "told",
        ],
    ),
];

/// The links that go the wrong way all the same, until they are mended. None is added: what a file needs of a part
/// over it is moved down to where both can have it.
const WRONG: &[(&str, &str)] = &[
    ("book", "told"),
    ("cells", "blocks"),
    ("cells", "lines"),
    ("held", "blocks"),
    ("held", "figure"),
    ("keeping", "told"),
    ("leads", "map"),
    ("paging", "told"),
    ("reading", "figure"),
    ("reading", "keeping"),
    ("reading", "numbered"),
    ("reading", "table"),
    ("reading", "ties"),
    ("sheet", "blocks"),
    ("sheet", "figure"),
    ("toned", "figure"),
];

/// The words and signs of some code, without its comments and its own tests at the end.
fn words(code: &str) -> Vec<&str> {
    let ends =
        code.match_indices("\n#[cfg(test)]\nmod ").find(|(at, _)| code[*at..].lines().nth(2).unwrap().ends_with('{'));
    let code = &code[..ends.map_or(code.len(), |(at, _)| at)];
    let mut out = Vec::new();
    for line in code.lines() {
        let mut rest = line.split("//").next().unwrap().trim_start();
        while let Some(first) = rest.chars().next() {
            let name = rest.find(|c: char| !c.is_alphanumeric() && c != '_').unwrap_or(rest.len());
            let long = if rest.starts_with("::") { 2 } else { name.max(first.len_utf8()) };
            out.push(&rest[..long]);
            rest = rest[long..].trim_start();
        }
    }
    out
}

/// The path that begins at a word, or all those that it is the beginning of, where braces follow.
fn paths<'a>(words: &[&'a str], at: &mut usize, before: &[&'a str], out: &mut Vec<Vec<&'a str>>) {
    let mut path = before.to_vec();
    loop {
        if words[*at] == "{" {
            *at += 1;
            while words[*at] != "}" {
                paths(words, at, &path, out);
                *at += usize::from(words[*at] == ",");
            }
            *at += 1;
            return;
        }
        path.push(words[*at]);
        *at += 1;
        if words.get(*at) != Some(&"::") {
            break;
        }
        *at += 1;
    }
    if words.get(*at) == Some(&"as") {
        *at += 2;
    }
    out.push(path);
}

/// What a file takes from other files of the engine, each as the path to it from `lib.rs`.
fn taken<'a>(here: &[&'a str], code: &'a str) -> Vec<Vec<&'a str>> {
    let words = words(code);
    let (mut all, mut at) = (Vec::new(), 0);
    while at < words.len() {
        let begins = matches!(words[at], "super" | "crate") && words.get(at + 1) == Some(&"::");
        if begins { paths(&words, &mut at, &[], &mut all) } else { at += 1 }
    }
    let from_the_door = |path: Vec<&'a str>| {
        let up = path.iter().take_while(|word| **word == "super").count();
        let (over, rest) = if up > 0 { (&here[..here.len() - up], &path[up..]) } else { (&here[..0], &path[1..]) };
        [over, rest].concat()
    };
    all.into_iter().map(from_the_door).collect()
}

/// The files of a folder and of those in it, but for tests.
fn files(folder: &Path, out: &mut Vec<std::path::PathBuf>) {
    for file in std::fs::read_dir(folder).unwrap().map(|file| file.unwrap().path()) {
        let name = file.file_name().unwrap().to_str().unwrap();
        if file.is_dir() {
            files(&file, out);
        } else if name.ends_with(".rs") && !name.ends_with("tests.rs") && name != "testing.rs" && name != "lib.rs" {
            out.push(file);
        }
    }
}

#[test]
fn no_part_uses_one_over_it() {
    let folder = Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let part_of = |file: &str| PARTS.iter().position(|(_, files)| files.contains(&file));
    let mut all = Vec::new();
    files(&folder, &mut all);
    let (mut links, mut wrong) = (BTreeSet::new(), BTreeSet::new());
    for file in all {
        let code = std::fs::read_to_string(&file).unwrap();
        let path = file.strip_prefix(&folder).unwrap().with_extension("");
        let here: Vec<&str> = path.iter().map(|name| name.to_str().unwrap()).collect();
        let part = part_of(here[0]).unwrap_or_else(|| panic!("{} is in no part", file.display()));
        for path in taken(&here, &code) {
            if path[0] == here[0] || path[0].ends_with("_tests") {
                continue;
            }
            let of = part_of(path[0]);
            let of =
                of.unwrap_or_else(|| panic!("{} takes {} from no file of a part", file.display(), path.join("::")));
            links.insert((part, of));
            if of > part {
                wrong.insert((here[0].to_owned(), path[0].to_owned()));
            }
        }
    }
    let known: BTreeSet<_> = WRONG.iter().map(|(from, to)| ((*from).to_owned(), (*to).to_owned())).collect();
    let new: Vec<_> = wrong.difference(&known).collect();
    assert!(new.is_empty(), "these take from a part over their own: {new:?}");
    let gone: Vec<_> = known.difference(&wrong).collect();
    assert!(gone.is_empty(), "these are mended, and go out of the list: {gone:?}");
    assert!(links.contains(&(1, 0)) && links.contains(&(2, 1)), "no links are seen at all");
}
