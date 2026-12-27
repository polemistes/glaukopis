//! Bringing references into the library.
//!
//! Whatever the source, an import has the same three steps. The source is read
//! into **candidates**. A **plan** is made, in which each candidate is compared
//! with the library and with the candidates before it, and given an action.
//! The user may change the plan. Then the plan is **applied**.
//!
//! Tables are brought in as well, into a text and not into the library: see
//! [`tables`].

pub mod bibfile;
pub mod decoding;
/// Documents, which become maps: apart from the references, and not in three steps.
pub mod document;
/// Notes of other programs, brought into the notebook.
pub mod notes;
pub mod pdf;
/// What the files of the library may be: the finding-out of the going-through.
pub mod proposals;
/// A PDF searched for in words at the services, where no number in it answered.
pub mod searched;
pub mod tables;
pub mod zotero;

use std::collections::HashMap;
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::bib::latex::fold;
use crate::duplicates::{self, Agreement, Certainty, Reason};
use crate::error::Result;
use crate::library::Library;
use crate::references::entry::{Draft, Entry, FIELD_ZOTERO, Summary};
use crate::references::inherited;
use crate::tr;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Candidate {
    pub draft: Draft,
    /// Files to be copied into the store, as absolute paths.
    pub files: Vec<String>,
    /// Where the candidate came from, in words.
    pub origin: String,
    /// Collections to place it in, each as a path of names from the top.
    pub collections: Vec<Vec<String>>,
    /// What the user should know about this candidate.
    pub notes: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "kebab-case")]
pub enum Action {
    /// Add as a new entry.
    Add,
    /// Leave out.
    Skip,
    /// Give the existing entry what it lacks, and the files.
    Merge { into: String },
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlanMatch {
    pub id: String,
    pub certainty: CertaintyWord,
    pub reasons: Vec<ReasonWord>,
    pub summary: SummaryLite,
    /// The fields the existing entry would gain from the candidate.
    pub gains: Vec<String>,
}

// The plan travels to the interface and back, so its parts must be readable as
// well as writable. These mirror the types of `duplicates`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CertaintyWord {
    Certain,
    Probable,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum ReasonWord {
    Doi,
    Isbn,
    Identical,
    Alike {
        title: Agreement,
        author: Agreement,
        year: Agreement,
    },
    File,
    Name,
    FirstPage,
    Folder,
    /// Found by the services, searched by the file's own words, and borne
    /// out by the file.
    Searched,
    /// Found by the services, searched by the words the writer typed.
    Words,
}

impl From<Certainty> for CertaintyWord {
    fn from(c: Certainty) -> Self {
        match c {
            Certainty::Certain => CertaintyWord::Certain,
            Certainty::Probable => CertaintyWord::Probable,
        }
    }
}

impl From<Reason> for ReasonWord {
    fn from(r: Reason) -> Self {
        match r {
            Reason::Doi => ReasonWord::Doi,
            Reason::Isbn => ReasonWord::Isbn,
            Reason::Identical => ReasonWord::Identical,
            Reason::Alike { title, author, year } => ReasonWord::Alike { title, author, year },
            Reason::File => ReasonWord::File,
            Reason::Name => ReasonWord::Name,
            Reason::FirstPage => ReasonWord::FirstPage,
            Reason::Folder => ReasonWord::Folder,
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SummaryLite {
    pub key: String,
    #[serde(rename = "type")]
    pub entry_type: String,
    pub authors: String,
    pub year: String,
    pub title: String,
    pub container: String,
}

impl From<&Summary> for SummaryLite {
    fn from(s: &Summary) -> Self {
        SummaryLite {
            key: s.key.clone(),
            entry_type: s.entry_type.clone(),
            authors: s.authors.clone(),
            year: s.year.clone(),
            title: s.title.clone(),
            container: s.container.clone(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlanItem {
    pub candidate: Candidate,
    pub summary: SummaryLite,
    /// Entries of the library that match, the most certain first.
    #[serde(default)]
    pub matches: Vec<PlanMatch>,
    /// When the candidate repeats an earlier one of the same import: its position.
    #[serde(default)]
    pub repeats: Option<usize>,
    pub action: Action,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Plan {
    /// What is being imported, in words: a file name, "Zotero", a DOI.
    pub source: String,
    pub items: Vec<PlanItem>,
    pub warnings: Vec<String>,
}

#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Outcome {
    pub added: Vec<String>,
    pub updated: Vec<String>,
    pub skipped: usize,
    pub files: usize,
    pub problems: Vec<String>,
}

/// The fields of a title, each with the one for what is said after its colon.
const TITLES: [(&str, &str); 5] = [
    ("title", "subtitle"),
    ("maintitle", "mainsubtitle"),
    ("booktitle", "booksubtitle"),
    ("journaltitle", "journalsubtitle"),
    ("issuetitle", "issuesubtitle"),
];

/// Whether a subtitle stands in the title already, as where the whole of it was written in the one field.
fn said_in_the_title(draft: &Draft, name: &str, value: &str) -> bool {
    let title = TITLES.iter().find(|(_, sub)| *sub == name).and_then(|(title, _)| draft.get(title));
    title.is_some_and(|title| format!(" {}", fold(title)).ends_with(&format!(" {}", fold(value))))
}

/// What `existing` lacks and `incoming` has. Returns the completed draft and
/// the names of the fields gained.
pub fn fill_missing(existing: &Entry, incoming: &Draft) -> (Draft, Vec<String>) {
    let mut draft = Draft::from_entry(existing);
    let mut gains = Vec::new();
    let has_date = draft.fields.contains_key("date") || draft.fields.contains_key("year");
    for (name, people) in &incoming.names {
        if people.is_empty() || draft.names.get(name).is_some_and(|p| !p.is_empty()) {
            continue;
        }
        draft.names.insert(name.clone(), people.clone());
        gains.push(name.clone());
    }
    // What the entry is in Zotero is no field that a draft of it has: the
    // keys it has are kept, and those it lacks are gained.
    let mut keys = existing.zotero.clone();
    for key in incoming.zotero() {
        if !keys.contains(&key) {
            keys.push(key);
        }
    }
    if keys.len() > existing.zotero.len() {
        gains.push(FIELD_ZOTERO.to_owned());
    }
    if !keys.is_empty() {
        draft.fields.insert(FIELD_ZOTERO.to_owned(), keys.join(" "));
    }
    for (name, value) in &incoming.fields {
        if value.trim().is_empty() || draft.fields.get(name).is_some_and(|v| !v.trim().is_empty()) {
            continue;
        }
        if name.starts_with("glaukopis-") {
            continue;
        }
        if matches!(name.as_str(), "date" | "year" | "month") && has_date {
            continue;
        }
        // Keys by which the incoming entry was cited are of no use to the existing one.
        if matches!(name.as_str(), "ids" | "crossref" | "xref" | "options") {
            continue;
        }
        if said_in_the_title(&draft, name, value) {
            continue;
        }
        draft.fields.insert(name.clone(), value.clone());
        gains.push(name.clone());
    }
    (draft, gains)
}

fn lite(draft: &Draft) -> SummaryLite {
    SummaryLite::from(&draft.to_entry().summary())
}

pub fn plan(library: &Library, candidates: Vec<Candidate>, source: &str, warnings: Vec<String>) -> Plan {
    let existing = library.entries();
    let index = duplicates::Index::new(existing);
    let mut batch = duplicates::Index::default();
    let mut batch_positions: Vec<usize> = Vec::new();
    let mut items: Vec<PlanItem> = Vec::with_capacity(candidates.len());

    for candidate in candidates {
        let entry = candidate.draft.to_entry();
        let print = duplicates::fingerprint(&entry);

        // What the files hold, by which it is told whether an entry has them already.
        let hashes: Vec<Option<String>> =
            candidate.files.iter().map(|f| crate::files::attachments::hash_file(Path::new(f)).ok()).collect();
        let brings_a_file = |e: &Entry| {
            hashes.iter().any(|hash| match hash {
                Some(hash) => {
                    !e.attachments().iter().any(|a| crate::files::attachments::hash_of_path(a) == Some(hash.as_str()))
                }
                // A file that cannot be read is not brought.
                None => false,
            })
        };

        let mut matches: Vec<PlanMatch> = index
            .find(&print, None)
            .into_iter()
            .map(|m| {
                let e = &existing[m.index];
                let (_, mut gains) = fill_missing(e, &candidate.draft);
                if brings_a_file(e) {
                    gains.push("file".into());
                }
                PlanMatch {
                    id: e.id.clone(),
                    certainty: m.certainty.into(),
                    reasons: m.reasons.into_iter().map(Into::into).collect(),
                    summary: SummaryLite::from(&e.summary()),
                    gains,
                }
            })
            .collect();

        // A file already in the store identifies the entry it belongs to.
        for hash in hashes.iter().flatten() {
            for e in library.entries_with_file_hash(hash) {
                if let Some(m) = matches.iter_mut().find(|m| m.id == e.id) {
                    m.certainty = CertaintyWord::Certain;
                    if !m.reasons.contains(&ReasonWord::File) {
                        m.reasons.push(ReasonWord::File);
                    }
                } else {
                    let (_, gains) = fill_missing(e, &candidate.draft);
                    matches.insert(
                        0,
                        PlanMatch {
                            id: e.id.clone(),
                            certainty: CertaintyWord::Certain,
                            reasons: vec![ReasonWord::File],
                            summary: SummaryLite::from(&e.summary()),
                            gains,
                        },
                    );
                }
            }
        }
        matches.sort_by_key(|m| m.certainty != CertaintyWord::Certain);

        let repeats = if matches.is_empty() {
            batch
                .find(&print, None)
                .into_iter()
                .find(|m| m.certainty == Certainty::Certain)
                .map(|m| batch_positions[m.index])
        } else {
            None
        };

        let action = match (matches.first(), repeats) {
            (Some(m), _) => {
                if m.gains.is_empty() {
                    Action::Skip
                } else {
                    Action::Merge { into: m.id.clone() }
                }
            }
            (None, Some(_)) => Action::Skip,
            (None, None) => Action::Add,
        };

        if let Some(first) = repeats {
            // What the repetition adds goes to the first occurrence.
            let (target_draft, more_files) = {
                let target = &items[first].candidate;
                let (filled, _) = fill_missing(&target.draft.to_entry(), &candidate.draft);
                let mut filled = filled;
                filled.key = target.draft.key.clone();
                (filled, candidate.files.clone())
            };
            let target = &mut items[first].candidate;
            target.draft = target_draft;
            for f in more_files {
                if !target.files.contains(&f) {
                    target.files.push(f);
                }
            }
            for c in &candidate.collections {
                if !target.collections.contains(c) {
                    target.collections.push(c.clone());
                }
            }
        } else if matches.is_empty() {
            batch.push(print);
            batch_positions.push(items.len());
        }

        items.push(PlanItem { summary: lite(&candidate.draft), candidate, matches, repeats, action });
    }

    Plan { source: source.to_owned(), items, warnings }
}

/// Finds or makes the collection at a path of names, and returns its id.
fn collection_at(library: &mut Library, path: &[String]) -> Result<Option<String>> {
    let mut parent: Option<String> = None;
    for name in path {
        let name = name.trim();
        if name.is_empty() {
            continue;
        }
        let found = library
            .collections
            .list
            .iter()
            .find(|c| c.parent == parent && c.name.to_lowercase() == name.to_lowercase())
            .map(|c| c.id.clone());
        parent = Some(match found {
            Some(id) => id,
            None => library.collections.create(name, parent.as_deref(), &crate::written::times::now())?.id,
        });
    }
    Ok(parent)
}

pub fn apply(library: &mut Library, plan: &Plan) -> Result<Outcome> {
    library.refresh()?;
    let mut outcome = Outcome::default();
    let mut collections_changed = false;
    // The entry that each has become, or that was here for it.
    let mut became: Vec<Option<String>> = vec![None; plan.items.len()];

    for (n, item) in plan.items.iter().enumerate() {
        let candidate = &item.candidate;
        let id = match &item.action {
            Action::Skip => {
                outcome.skipped += 1;
                let first = item.repeats.and_then(|first| became.get(first).cloned().flatten());
                became[n] = first.or_else(|| item.matches.first().map(|m| m.id.clone()));
                // What is left out because the library has it for certain
                // tells the entry what it is in Zotero, which the entry may
                // lack: by that, citations Zotero made of it are found.
                let keys = candidate.draft.zotero();
                if !keys.is_empty()
                    && let Some(m) = item.matches.iter().find(|m| m.certainty == CertaintyWord::Certain)
                    && let Ok(true) = library.add_zotero_keys(&m.id, &keys)
                {
                    outcome.updated.push(m.id.clone());
                }
                continue;
            }
            Action::Add => match library.insert(&candidate.draft, false) {
                Ok(entry) => {
                    outcome.added.push(entry.id.clone());
                    entry.id
                }
                Err(e) => {
                    outcome.problems.push(format!("{}: {e}", describe(item)));
                    continue;
                }
            },
            Action::Merge { into } => {
                let Some(existing) = library.resolve(into).cloned() else {
                    outcome.problems.push(tr!("core-import-merge-gone", reference = describe(item)));
                    continue;
                };
                let (draft, gains) = fill_missing(&existing, &candidate.draft);
                if !gains.is_empty()
                    && let Err(e) = library.apply(&existing.id, &draft)
                {
                    outcome.problems.push(format!("{}: {e}", describe(item)));
                    continue;
                }
                if !gains.is_empty() || !candidate.files.is_empty() {
                    outcome.updated.push(existing.id.clone());
                } else {
                    outcome.skipped += 1;
                }
                existing.id
            }
        };
        became[n] = Some(id.clone());

        for file in &candidate.files {
            match library.attach_unsaved(&id, Path::new(file)) {
                Ok(true) => outcome.files += 1,
                Ok(false) => {}
                Err(e) => outcome.problems.push(format!("{}: {e}", describe(item))),
            }
        }
        for path in &candidate.collections {
            match collection_at(library, path) {
                Ok(Some(c)) => {
                    library.collections.add_entries(&c, std::slice::from_ref(&id))?;
                    collections_changed = true;
                }
                Ok(None) => {}
                Err(e) => outcome.problems.push(format!("{}: {e}", describe(item))),
            }
        }
    }

    name_their_books(library, plan, &became);

    outcome.updated.sort();
    outcome.updated.dedup();
    if !outcome.added.is_empty() || !outcome.updated.is_empty() {
        library.save()?;
    }
    if collections_changed {
        library.save_collections()?;
    }
    Ok(outcome)
}

/// Has each entry that was added name the work it is in by the key that this has here. It names it by the key in the
/// file, and here the work may have another, or that key be another work's. Where it was left out, what is in it
/// keeps what it had from it.
fn name_their_books(library: &mut Library, plan: &Plan, became: &[Option<String>]) {
    let mut keys: HashMap<String, usize> = HashMap::new();
    for (n, item) in plan.items.iter().enumerate() {
        let draft = &item.candidate.draft;
        for key in
            std::iter::once(draft.key.as_str()).chain(draft.get("ids").into_iter().flat_map(|ids| ids.split(',')))
        {
            keys.entry(key.trim().to_lowercase()).or_insert(n);
        }
    }
    for (item, id) in plan.items.iter().zip(became) {
        let (Action::Add, Some(id)) = (&item.action, id) else { continue };
        for field in ["crossref", "xref"] {
            let named = item.candidate.draft.get(field).map(|key| key.trim().to_lowercase());
            let Some(&whole) = named.and_then(|key| keys.get(&key)) else { continue };
            let key = became[whole].as_ref().and_then(|id| library.get(id)).map(|whole| whole.key.clone());
            library.change_added(id, |entry| match key {
                Some(key) => entry.set(field, key),
                None if field == "crossref" => {
                    inherited::take_in(entry, &plan.items[whole].candidate.draft.to_entry());
                }
                None => {
                    entry.remove(field);
                }
            });
        }
    }
}

fn describe(item: &PlanItem) -> String {
    let s = &item.summary;
    let mut out = String::new();
    if !s.authors.is_empty() {
        out.push_str(&s.authors);
        out.push(' ');
    }
    if !s.year.is_empty() {
        out.push_str(&s.year);
        out.push(' ');
    }
    if !s.title.is_empty() {
        let short: String = s.title.chars().take(60).collect();
        out.push_str(&tr!("core-import-title", title = short));
    }
    if out.trim().is_empty() { item.candidate.origin.clone() } else { out.trim().to_owned() }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::references::draft_from_source;

    fn candidate(src: &str) -> Candidate {
        Candidate { draft: draft_from_source(src).unwrap(), ..Default::default() }
    }

    fn library() -> (tempfile::TempDir, Library) {
        let tmp = tempfile::tempdir().unwrap();
        let lib = Library::open_at(&tmp.path().join("library")).unwrap();
        (tmp, lib)
    }

    #[test]
    fn new_known_and_repeated() {
        let (_tmp, mut lib) = library();
        let known = lib
            .add(
                &draft_from_source(
                    "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}",
                )
                .unwrap(),
            )
            .unwrap();

        let plan = plan(
            &lib,
            vec![
                // Known, and brings an ISBN.
                candidate(
                    "@book{N79, author={Nagy, G.}, title={The Best of the Achaeans}, year={1979}, isbn={0801823889}}",
                ),
                // New.
                candidate("@book{lord, author={Lord, Albert}, title={The Singer of Tales}, year={1960}}"),
                // The same again, with a publisher.
                candidate(
                    "@book{lord2, author={Lord, Albert}, title={The Singer of Tales}, year={1960}, publisher={Harvard}}",
                ),
                // Known, and brings nothing.
                candidate("@book{x, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}"),
            ],
            "test.bib",
            vec![],
        );
        assert_eq!(plan.items[0].action, Action::Merge { into: known.id.clone() });
        assert_eq!(plan.items[0].matches[0].gains, vec!["isbn"]);
        assert_eq!(plan.items[1].action, Action::Add);
        assert_eq!(plan.items[1].candidate.draft.get("publisher"), Some("Harvard"));
        assert_eq!(plan.items[2].action, Action::Skip);
        assert_eq!(plan.items[2].repeats, Some(1));
        assert_eq!(plan.items[3].action, Action::Skip);

        // The plan survives the journey to the interface and back.
        let json = serde_json::to_string(&plan).unwrap();
        let plan: Plan = serde_json::from_str(&json).unwrap();

        let outcome = apply(&mut lib, &plan).unwrap();
        assert_eq!(outcome.added.len(), 1);
        assert_eq!(outcome.updated, vec![known.id.clone()]);
        assert_eq!(outcome.skipped, 2);
        assert!(outcome.problems.is_empty(), "{:?}", outcome.problems);
        assert_eq!(lib.len(), 2);
        assert_eq!(lib.get(&known.id).unwrap().get("isbn"), Some("0801823889"));
        assert_eq!(lib.get(&known.id).unwrap().key, "nagy1979");
        assert_eq!(lib.by_key("lord").unwrap().get("publisher"), Some("Harvard"));

        // Importing the same again adds nothing.
        let again = super::plan(&lib, plan.items.iter().map(|i| i.candidate.clone()).collect(), "test.bib", vec![]);
        assert!(
            again.items.iter().all(|i| i.action == Action::Skip),
            "{:?}",
            again.items.iter().map(|i| &i.action).collect::<Vec<_>>()
        );
    }

    #[test]
    fn what_is_left_out_as_certain_tells_the_entry_what_it_is_in_zotero() {
        let (_tmp, mut lib) = library();
        let known = lib
            .add(
                &draft_from_source(
                    "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}",
                )
                .unwrap(),
            )
            .unwrap();
        assert!(known.zotero.is_empty());
        let mut plan = plan(
            &lib,
            vec![candidate(
                "@book{x, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}, glaukopis-zotero={ABCD2345}}",
            )],
            "zotero",
            vec![],
        );
        // The key is something gained, so the plan offers to take it; the writer says to leave it out.
        assert_eq!(plan.items[0].action, Action::Merge { into: known.id.clone() });
        assert_eq!(plan.items[0].matches[0].certainty, CertaintyWord::Certain);
        plan.items[0].action = Action::Skip;
        let outcome = apply(&mut lib, &plan).unwrap();
        assert_eq!(outcome.skipped, 1);
        assert_eq!(outcome.updated, vec![known.id.clone()]);
        assert_eq!(lib.get(&known.id).unwrap().zotero, vec!["ABCD2345"]);
        assert_eq!(lib.get(&known.id).unwrap().get("date"), Some("1979"));
    }

    #[test]
    fn files_and_collections() {
        let (tmp, mut lib) = library();
        let pdf = tmp.path().join("paper.pdf");
        std::fs::write(&pdf, b"%PDF paper").unwrap();
        let mut c =
            candidate("@article{west1988, author={West, M. L.}, title={The Rise of the Greek Epic}, date={1988}}");
        c.files = vec![pdf.display().to_string(), tmp.path().join("missing.pdf").display().to_string()];
        c.collections = vec![vec!["Homer".into(), "Epic".into()], vec!["To read".into()]];

        let p = plan(&lib, vec![c.clone()], "x", vec![]);
        let outcome = apply(&mut lib, &p).unwrap();
        assert_eq!(outcome.files, 1);
        assert_eq!(outcome.problems.len(), 1, "the missing file is reported");
        let id = &outcome.added[0];
        assert_eq!(lib.get(id).unwrap().attachments().len(), 1);
        assert_eq!(lib.collections.list.len(), 3);

        // The same again brings nothing: the file is there already.
        let mut same = c.clone();
        same.files.truncate(1);
        let again = plan(&lib, vec![same.clone()], "x", vec![]);
        assert_eq!(again.items[0].action, Action::Skip, "{:?}", again.items[0].matches);
        // Another file for the same reference is something gained.
        let other = tmp.path().join("scan.pdf");
        std::fs::write(&other, b"%PDF another").unwrap();
        same.files = vec![other.display().to_string()];
        let more = plan(&lib, vec![same], "x", vec![]);
        assert_eq!(more.items[0].action, Action::Merge { into: id.clone() });
        assert_eq!(more.items[0].matches[0].gains, vec!["file"]);
        let epic = lib.collections.list.iter().find(|c| c.name == "Epic").unwrap();
        assert!(epic.parent.is_some());
        assert_eq!(epic.entries, vec![id.clone()]);

        // A different description with the same file is recognised by the file.
        let mut other = candidate("@misc{scan, title={Scan 0042}}");
        other.files = vec![pdf.display().to_string()];
        let p = plan(&lib, vec![other], "x", vec![]);
        assert_eq!(p.items[0].matches[0].reasons, vec![ReasonWord::File]);
        assert_eq!(p.items[0].matches[0].certainty, CertaintyWord::Certain);
    }

    #[test]
    fn a_subtitle_that_stands_in_the_title_is_not_given_once_more() {
        let entry = |src: &str| draft_from_source(src).unwrap().to_entry();
        let whole = entry("@book{a, title={The Best of the {Achaeans}: Concepts of the Hero}, date={1979}}");
        let parted = draft_from_source(
            "@book{b, title={The Best of the Achaeans}, subtitle={Concepts of the hero}, isbn={0801823889}}",
        )
        .unwrap();
        let (filled, gains) = fill_missing(&whole, &parted);
        assert_eq!(gains, ["isbn"]);
        assert_eq!(filled.to_entry().title_plain(), whole.title_plain());
        // A title without it is given it, and so is the title of a book.
        assert_eq!(fill_missing(&entry("@book{a, title={The Best of the Achaeans}}"), &parted).1, ["isbn", "subtitle"]);
        let chapter = entry("@incollection{a, title={X}, booktitle={Companion: Homer}}");
        let of = draft_from_source("@incollection{b, title={X}, booktitle={Companion}, booksubtitle={Homer}}").unwrap();
        assert!(fill_missing(&chapter, &of).1.is_empty());
    }

    #[test]
    fn a_chapter_names_its_book_by_the_key_that_the_book_has_here() {
        let book = "@collection{Companion, editor={Fowler, R.}, title={The Cambridge Companion to Homer}, date={2004}}";
        let chapter = "@incollection{foley, author={Foley, J. M.}, title={Epic as Genre}, crossref={companion}}";
        let file = |lib: &Library| plan(lib, vec![candidate(chapter), candidate(book)], "x", vec![]);
        let of_chapter = |lib: &Library| lib.by_key("foley").unwrap().get("crossref").map(str::to_owned);
        let add = |lib: &mut Library, src: &str| lib.add(&draft_from_source(src).unwrap()).unwrap();

        // The book is there under another key, and brings nothing or something.
        for more in ["", ", publisher={CUP}"] {
            let (_tmp, mut lib) = library();
            add(&mut lib, &book.replace("Companion,", "fowler2004,").replace("}}", &format!("}}{more}}}")));
            let plan = file(&lib);
            apply(&mut lib, &plan).unwrap();
            assert_eq!((lib.len(), of_chapter(&lib).as_deref()), (2, Some("fowler2004")));
        }
        // Another work has the key that the book has in the file.
        let (_tmp, mut lib) = library();
        add(&mut lib, "@book{companion, author={Morris, I.}, title={A New Companion}, date={1997}}");
        let all = file(&lib);
        apply(&mut lib, &all).unwrap();
        let named = of_chapter(&lib).unwrap();
        assert_eq!(lib.by_key(&named).unwrap().get("editor"), Some("Fowler, R."));
        // The book is left out: the chapter has what it had from it, and is not said to be in the other work.
        let (_tmp, mut lib) = library();
        add(&mut lib, "@book{companion, author={Morris, I.}, title={A New Companion}, date={1997}}");
        let mut some = file(&lib);
        some.items[1].action = Action::Skip;
        apply(&mut lib, &some).unwrap();
        assert_eq!(of_chapter(&lib), None);
        assert_eq!(lib.by_key("foley").unwrap().get("booktitle"), Some("The Cambridge Companion to Homer"));
        // As it is written.
        let read = Library::open_at(lib.dir()).unwrap();
        assert_eq!(read.by_key("foley").unwrap().get("date"), Some("2004"));
    }

    #[test]
    fn a_taken_key_is_replaced_on_import() {
        let (_tmp, mut lib) = library();
        lib.add(
            &draft_from_source("@book{smith2000, author={Smith, A.}, title={Alpha Beta Gamma}, date={2000}}").unwrap(),
        )
        .unwrap();
        let p = plan(
            &lib,
            vec![candidate("@book{smith2000, author={Smith, B.}, title={Something Quite Different}, date={2000}}")],
            "x",
            vec![],
        );
        assert_eq!(p.items[0].action, Action::Add);
        let outcome = apply(&mut lib, &p).unwrap();
        assert_eq!(lib.get(&outcome.added[0]).unwrap().key, "smith2000a");
    }
}
