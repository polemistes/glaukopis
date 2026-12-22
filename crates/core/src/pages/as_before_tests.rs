//! The pages held fast: whole documents, the same every time, each page of which is compared with how it was. So a
//! change that is not to be seen, as where code is moved, is known to have changed nothing.
//!
//! The documents are those that other tests have: the types that come with Glaukopis and the others that are written to
//! be looked at (`show_read`), and those of `book_tests.rs` as they are before anything in them is changed. How they
//! were is in `as_before.txt`: of each the number of its pages, a sum of its PDF, and one of what is drawn on each page.
//!
//! `cargo test -p glaukopis-core --lib pages::as_before_tests` compares them. Where a change is meant to be seen,
//! `GLAUKOPIS_PAGES_ANEW=1` before it writes that file anew, and says what is not as it was. With
//! `GLAUKOPIS_PAGES=<folder>` the PDFs are written there, to be looked at.

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::process::Command;

use sha2::{Digest, Sha256};
use time::OffsetDateTime;

use super::book_tests::before_the_changes;
use super::design::Design;
use super::flow::Flow;
use super::page_tests::made_of;
use super::paging::Page;
use super::pdf::{About, made_when};
use super::reading_tests::pandoc;
use super::{drawing, running};
use crate::document::Document;
use crate::testing::side_by_side;

/// Says to the tests that make documents which folder the sums of these are to be put in.
const SUMS: &str = "GLAUKOPIS_PAGES_SUMS";

/// The tests whose documents are held, by what their names begin with.
const TESTS: [&str; 4] =
    ["pages::types_", "pages::whole_tests::", "pages::page_tests::tried::", "pages::as_before_tests::those_that"];

/// The folder that the sums of documents are put in, in the program where they are made. It has no fonts but those of
/// Glaukopis, and its tests hold no more of a document than what they say of it themselves.
pub(super) fn keeps() -> Option<PathBuf> {
    std::env::var_os(SUMS).map(PathBuf::from)
}

fn sum(of: &[u8]) -> String {
    Sha256::digest(of)[..4].iter().map(|byte| format!("{byte:02x}")).collect()
}

/// Puts the sums of a document in the folder, under its name.
pub(super) fn keep(doc: &Document, flow: &Flow, pages: &[Page], design: &Design, name: &str) {
    let running = running::of(flow, pages, design);
    let drawn = pages.iter().zip(&running).map(|(page, running)| sum(drawing::svg(flow, page, running).as_bytes()));
    let drawn: Vec<String> = drawn.collect();
    let pdf = made_when((flow, pages, &running), &About::of(doc), OffsetDateTime::UNIX_EPOCH).unwrap();
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(Path::new(&to).join(format!("{name}.pdf")), &pdf).unwrap();
    }
    let rows: Vec<String> = drawn.chunks(12).map(|row| row.join(" ")).collect();
    let said = format!("{name}: {} pages, PDF {}\n{}\n", pages.len(), sum(&pdf), rows.join("\n"));
    let mut file = std::fs::File::create_new(keeps().unwrap().join(name)).expect("a name that no other document has");
    std::io::Write::write_all(&mut file, said.as_bytes()).unwrap();
}

/// What is said of each document in the file: the sum of its PDF, and those of its pages.
fn told<'a>(said: &'a str) -> BTreeMap<&'a str, (&'a str, Vec<&'a str>)> {
    let one = |one: &'a str| -> Option<(&'a str, (&'a str, Vec<&'a str>))> {
        let (first, drawn) = one.split_once('\n')?;
        let (name, of) = first.split_once(": ")?;
        Some((name, (of.rsplit(' ').next()?, drawn.split_whitespace().collect())))
    };
    said.split("\n\n").filter_map(one).collect()
}

/// What is not as it was, a line for each document.
fn other(before: &str, now: &str) -> Vec<String> {
    let (before, now) = (told(before), told(now));
    let gone = before.keys().filter(|name| !now.contains_key(*name)).map(|name| format!("{name} is not made any more"));
    let mut out: Vec<String> = gone.collect();
    for (name, (pdf, pages)) in &now {
        let Some((pdf_before, pages_before)) = before.get(name) else {
            out.push(format!("{name} is new"));
            continue;
        };
        if pages.len() != pages_before.len() {
            out.push(format!("{name} has {} pages, and had {}", pages.len(), pages_before.len()));
        }
        let differ = pages.iter().zip(pages_before).enumerate().filter(|(_, (a, b))| a != b);
        let differ: Vec<String> = differ.map(|(n, _)| (n + 1).to_string()).collect();
        if !differ.is_empty() {
            let more = if differ.len() > 12 { ", …" } else { "" };
            let first = differ[..differ.len().min(12)].join(", ");
            out.push(format!("{name}: {} pages are drawn otherwise: {first}{more}", differ.len()));
        } else if pdf != pdf_before && pages.len() == pages_before.len() {
            out.push(format!("{name}: its pages are drawn as they were, and its PDF is another"));
        }
    }
    out
}

/// Run by the test under it, in a program of its own.
#[test]
#[ignore = "run by the test that compares the pages"]
fn those_that_are_changed_elsewhere_as_they_are_before() {
    if keeps().is_none() {
        return;
    }
    side_by_side(
        &before_the_changes(),
        |of| of.0.clone(),
        |(name, doc, design, read)| {
            let (flow, pages) = made_of(read.clone(), design);
            keep(doc, &flow, &pages, design, name);
        },
    );
}

#[test]
fn every_page_is_as_it_was() {
    if !pandoc() {
        return;
    }
    // In a program of its own, since a program finds its fonts once.
    let folder = tempfile::tempdir().unwrap();
    let mut program = Command::new(std::env::current_exe().unwrap());
    let ran = program.args(TESTS).arg("--include-ignored").env(SUMS, folder.path()).output().unwrap();
    assert!(ran.status.success(), "{}{}", String::from_utf8_lossy(&ran.stdout), String::from_utf8_lossy(&ran.stderr));

    let mut files: Vec<PathBuf> = std::fs::read_dir(folder.path()).unwrap().map(|file| file.unwrap().path()).collect();
    files.sort();
    let now: Vec<String> = files.iter().map(|file| std::fs::read_to_string(file).unwrap()).collect();
    let now = now.join("\n");
    let kept = Path::new(env!("CARGO_MANIFEST_DIR")).join("src/pages/as_before.txt");
    let before = std::fs::read_to_string(&kept).unwrap_or_default();
    let other = other(&before, &now).join("\n");
    if std::env::var_os("GLAUKOPIS_PAGES_ANEW").is_some_and(|anew| anew == "1") {
        std::fs::write(&kept, now).unwrap();
        eprintln!("{} is written anew\n{other}", kept.display());
        return;
    }
    assert!(other.is_empty(), "the pages are not as they were:\n{other}");
}
