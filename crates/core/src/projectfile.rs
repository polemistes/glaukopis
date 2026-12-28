//! A project as one file: saved to be carried elsewhere, and
//! opened as a new project.
//!
//! A project file is a zip:
//!
//! ```text
//! manifest.json            the format, the name and description, when and by what it was written
//! document.bin             the document as it is now, as one state of Yjs
//! pictures.json            what the library says of each picture that comes with it
//! pictures/<hash>.<ext>    the pictures its figures show
//! fonts/<hash>.<ext>       the fonts it carries, and the profiles of presses, which pictures.json says the names of as well
//! references.bib           the works it cites, as BibLaTeX, for anyone who would read them
//! ```
//!
//! How such a file is written and read is in `onefile.rs`.
//!
//! The document is the interface's, and is not read here: the
//! interface sends it whole, with the records of the works it cites, and is
//! given it back. What is done here is the file, the pictures, and the
//! references, which are resolved against the library before a project is
//! made of the file.

use std::collections::{BTreeMap, HashMap, HashSet};
use std::io::{Cursor, Read, Seek};
use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::bib::names::Person;
use crate::duplicates;
use crate::error::{Error, IoContext, Result};
use crate::files::figures::{Images, KeepImages};
use crate::files::{FileKind, kind_of};
use crate::fsutil::write_given;
use crate::import::{CertaintyWord, ReasonWord, SummaryLite, fill_missing};
use crate::library::Library;
use crate::library::profiles::is_profile;
use crate::onefile::{
    Holds, MANIFEST, MOST_SAID, Manifest, Picture, files_in, packed, part_of, put_files, put_part, read_through,
    take_pictures,
};
use crate::references::{Draft, Entry};
use crate::tr;
use crate::written::times::now;

/// The latest form of the file this version reads. A file is written in the
/// form of the texts it holds, which the interface says (`FORM` in its
/// `project/model/form.ts`, the same number: a test of the interface holds the two
/// alike). So a project in which nothing of a later form was used is written
/// as a file every version opens, and one whose words have colours behind
/// them, of the second form, as a file that a version which would lose them
/// refuses, by the guard it has always had. The third form
/// is the notebook's reshaped into snippets, which no project says: a file
/// is never written in it, and is read in it as in the second. The fourth is
/// said by a project with a field in a text, the fifth by one with a table
/// or with things beside each other, whose captions are paragraphs, the
/// sixth by one with words that are made a target, the seventh by one with
/// an image in the cell of a table, with a shorter caption for a list, or with
/// words that go with a field, and the eighth by one with a numbering of its texts.
pub const FORMAT: u32 = 8;
/// What the name of a project file ends in.
pub const ENDING: &str = "glaukopis";

const DOCUMENT: &str = "document.bin";
const REFERENCES: &str = "references.bib";

/// The most the document may hold.
const MOST_DOCUMENT: u64 = 1 << 30;

const BIB_HEADER: &str = "\
% The works cited in a project of Glaukopis, as BibLaTeX, UTF-8.
% The project itself is in document.bin, beside this file.

";

/// A work as the document of a project keeps it (`RefRecord` in the
/// interface): what is written in the file, and compared with the library.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Record {
    pub id: String,
    pub key: String,
    #[serde(rename = "type")]
    pub entry_type: String,
    pub fields: BTreeMap<String, String>,
    pub names: BTreeMap<String, Vec<Person>>,
}

impl Record {
    pub fn draft(&self) -> Draft {
        Draft {
            key: self.key.clone(),
            entry_type: self.entry_type.clone(),
            fields: self.fields.clone(),
            names: self.names.clone(),
        }
    }

    /// Whether an entry of the library is this work as it is written here:
    /// the same type, key, fields and names.
    pub fn is(&self, entry: &Entry) -> bool {
        Draft::from_entry(entry) == self.draft()
    }
}

fn writing_error(e: impl std::fmt::Display) -> Error {
    Holds::Document.unwritable(e)
}

/// The works as BibLaTeX: each record as the library would write it, without
/// the application's own fields, and after them the works they are part of
/// (`crossref`, `xref`) that the library has and the records do not.
pub fn references_bib(records: &[Record], library: Option<&Library>) -> String {
    let mut out = String::from(BIB_HEADER);
    let mut entries: Vec<Entry> = records.iter().map(|r| r.draft().to_entry()).collect();
    entries.sort_by_key(|e| e.key.to_lowercase());
    let mut keys: HashSet<String> = entries.iter().map(|e| e.key.to_lowercase()).collect();
    if let Some(library) = library {
        let mut i = 0;
        while i < entries.len() {
            for field in ["crossref", "xref"] {
                if let Some(parent) = entries[i].get(field).and_then(|k| library.by_key(k))
                    && keys.insert(parent.key.to_lowercase())
                {
                    entries.push(parent.clone());
                }
            }
            i += 1;
        }
    }
    for e in &entries {
        out.push_str(&e.to_bib(false, false));
        out.push('\n');
    }
    out
}

/// What is written into a project file.
pub struct Contents<'a> {
    /// The name and the description; the rest is filled in when it is written.
    pub manifest: Manifest,
    /// The document, as one state.
    pub state: &'a [u8],
    /// The pictures the figures show, by their hash.
    pub pictures: &'a [String],
    /// The files that the document carries beside its pictures, by their hashes: its fonts, and the profiles of
    /// printing presses.
    pub fonts: &'a [String],
    /// The works cited, as the document keeps them.
    pub records: &'a [Record],
}

/// The file, as bytes. A picture the library does not have is left out:
/// the figure that shows it is without it here as well.
pub fn to_bytes(contents: &Contents<'_>, images: &impl Images, library: Option<&Library>) -> Result<Vec<u8>> {
    // In the form its texts are said to be of; the first where nothing is said.
    let format = contents.manifest.format.clamp(1, FORMAT);
    let manifest = Manifest { format, written: now(), ..contents.manifest.clone() };
    let mut zip = zip::ZipWriter::new(Cursor::new(Vec::new()));
    let packed = packed();
    let holds = Holds::Document;
    put_part(&mut zip, MANIFEST, serde_json::to_string_pretty(&manifest)?.as_bytes(), packed, holds)?;
    let large = contents.state.len() as u64 >= u32::MAX as u64;
    put_part(&mut zip, DOCUMENT, contents.state, packed.large_file(large), holds)?;
    put_files(&mut zip, contents.pictures, contents.fonts, images, holds)?;
    put_part(&mut zip, REFERENCES, references_bib(contents.records, library).as_bytes(), packed, holds)?;

    Ok(zip.finish().map_err(writing_error)?.into_inner())
}

/// Writes a project file.
pub fn write(path: &Path, contents: &Contents<'_>, images: &impl Images, library: Option<&Library>) -> Result<()> {
    write_given(path, &to_bytes(contents, images, library)?)
}

/// A project file as it was read.
#[derive(Debug, Clone, Default)]
pub struct Opened {
    pub manifest: Manifest,
    pub state: Vec<u8>,
    /// The pictures, and the fonts, each with what the library it came from says of it.
    pub pictures: Vec<(Picture, Vec<u8>)>,
}

/// Reads one part of the file, no more than `most` bytes of it.
fn part<R: Read + Seek>(archive: &mut zip::ZipArchive<R>, name: &str, most: u64) -> Result<Option<Vec<u8>>> {
    part_of(archive, name, most, Holds::Document)
}

/// Reads a project file from what it holds.
pub fn read_from<R: Read + Seek>(source: R) -> Result<Opened> {
    let (mut archive, manifest) = begun(source)?;
    let state = state_in(&mut archive)?;
    let mut pictures = Vec::new();
    files_in(&mut archive, Holds::Document, &|_| true, &mut |picture, bytes| pictures.push((picture, bytes)))?;
    Ok(Opened { manifest, state, pictures })
}

/// Reads what a project file says of itself, and its document. Nothing of it is taken into the library: the document is
/// the interface's to know, which may refuse it, and then nothing of the file is to be left. What it carries besides is
/// read through, so that a file that is damaged is refused here too; and it is taken in by [`take_in`], when it is known
/// that a document is made of the file. Gives the file without its pictures.
pub fn read_document(path: &Path) -> Result<Opened> {
    let (mut archive, manifest) = begun(source_at(path)?)?;
    let state = state_in(&mut archive)?;
    read_through(&mut archive, Holds::Document)?;
    Ok(Opened { manifest, state, pictures: Vec::new() })
}

/// Takes the pictures of a project file, and its fonts, into the library as each is
/// read, so that one picture at a time is held, however many the file has:
/// each may be 50 MB, and a file may hold any number. Gives how many of its
/// pictures the library did not have.
pub fn take_in(path: &Path, store: &impl KeepImages) -> Result<usize> {
    let (mut archive, _) = begun(source_at(path)?)?;
    let mut added = 0;
    files_in(&mut archive, Holds::Document, &|_| true, &mut |picture, bytes| {
        // A font, or a profile of a press, is no picture.
        let carried = kind_of(&format!("x.{}", picture.extension)) == FileKind::Font || is_profile(&bytes);
        let new = take_pictures(store, &[(picture, bytes)]);
        added += if carried { 0 } else { new };
    })?;
    Ok(added)
}

/// A project file with what it says of itself, where it is one that this version reads.
fn begun<R: Read + Seek>(source: R) -> Result<(zip::ZipArchive<R>, Manifest)> {
    let not_one = || Error::invalid(tr!("core-projectfile-not-one"));
    let mut archive = zip::ZipArchive::new(source).map_err(|_| not_one())?;
    let manifest = part(&mut archive, MANIFEST, MOST_SAID)?.ok_or_else(not_one)?;
    let manifest: Manifest = serde_json::from_slice(&manifest).map_err(|_| not_one())?;
    if manifest.format == 0 {
        return Err(not_one());
    }
    if manifest.format > FORMAT {
        return Err(Error::invalid(tr!("core-projectfile-later", format = manifest.format)));
    }
    Ok((archive, manifest))
}

/// The document of a project file.
fn state_in<R: Read + Seek>(archive: &mut zip::ZipArchive<R>) -> Result<Vec<u8>> {
    let state = part(archive, DOCUMENT, MOST_DOCUMENT)?.filter(|state| !state.is_empty());
    state.ok_or_else(|| Error::invalid(tr!("core-projectfile-no-document")))
}

fn source_at(path: &Path) -> Result<impl Read + Seek> {
    let file = std::fs::File::open(path).context(|| tr!("io-opening", path = path))?;
    Ok(std::io::BufReader::new(file))
}

pub fn read(path: &Path) -> Result<Opened> {
    read_from(source_at(path)?)
}

// ---- the references ----

/// What a work of a project file is to the library.
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "kind", rename_all = "kebab-case")]
pub enum Finding {
    /// The library has an entry of its id, and it is the same.
    Same,
    /// The library has an entry of its id, and it differs.
    Differs { library: SummaryLite },
    /// The library has no entry of its id, and none like it: it is added
    /// under its id.
    New,
    /// The library has no entry of its id, but one that is the same work.
    /// `merged` where the id is that of an entry merged into it.
    Alike {
        id: String,
        library: SummaryLite,
        certainty: CertaintyWord,
        reasons: Vec<ReasonWord>,
        merged: bool,
        /// What the library's entry would gain from the file's.
        gains: Vec<String>,
        /// Whether nothing in it differs, but its key: the library's is
        /// cited, and there is nothing to ask.
        same: bool,
    },
}

/// A work of the file, and what it is to the library.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Found {
    pub id: String,
    /// The work as the file has it.
    pub file: SummaryLite,
    pub finding: Finding,
}

fn lite(entry: &Entry) -> SummaryLite {
    SummaryLite::from(&entry.summary())
}

/// What a work says of itself, to be held against what another says: without
/// what it is known by, its key, the keys it had before and what it is in
/// other programs.
fn told(draft: Draft) -> Draft {
    let mut told = Draft { key: String::new(), ..draft };
    told.fields.retain(|name, _| name != "ids" && !name.starts_with("glaukopis-"));
    told
}

/// What each work of a project file is to the library.
pub fn examine(library: &Library, records: &[Record]) -> Vec<Found> {
    records
        .iter()
        .map(|record| {
            let draft = record.draft();
            let theirs = draft.to_entry();
            let theirs_told = told(draft.clone());
            let same = |entry: &Entry| {
                [entry, &library.by_itself(entry)].into_iter().any(|e| told(Draft::from_entry(e)) == theirs_told)
            };
            let finding = if let Some(entry) = library.get(&record.id) {
                if record.is(entry) || record.is(&library.by_itself(entry)) {
                    Finding::Same
                } else {
                    Finding::Differs { library: lite(entry) }
                }
            } else if let Some(entry) = library.resolve(&record.id) {
                Finding::Alike {
                    id: entry.id.clone(),
                    library: lite(entry),
                    certainty: CertaintyWord::Certain,
                    reasons: Vec::new(),
                    merged: true,
                    gains: fill_missing(entry, &draft).1,
                    same: same(entry),
                }
            } else {
                let print = duplicates::fingerprint(&theirs);
                // Of several that are like it, the one in which nothing differs.
                let mut like = library.duplicates_index().find(&print, None);
                let one = like.iter().position(|m| same(&library.entries()[m.index])).unwrap_or(0);
                match (one < like.len()).then(|| like.swap_remove(one)) {
                    Some(m) => {
                        let entry = &library.entries()[m.index];
                        Finding::Alike {
                            id: entry.id.clone(),
                            library: lite(entry),
                            certainty: m.certainty.into(),
                            reasons: m.reasons.into_iter().map(Into::into).collect(),
                            merged: false,
                            gains: fill_missing(entry, &draft).1,
                            same: same(entry),
                        }
                    }
                    None => Finding::New,
                }
            };
            Found { id: record.id.clone(), file: lite(&theirs), finding }
        })
        .collect()
}

/// What is done with a work of the file that is asked about.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Choice {
    /// Of an entry of the same id that differs: the library's stays, and
    /// the project shows it.
    Library,
    /// Of an entry of the same id that differs: the file's takes its place.
    File,
    /// Of an entry of the same id that differs: the file's becomes an entry
    /// of its own, with an id of its own.
    Both,
    /// Of one that is alike: the library's is cited, and gains what it lacks.
    Cite,
    /// Of one that is alike: the file's is added, as another work, under its id.
    Another,
}

impl Choice {
    /// What is chosen where nothing is said.
    pub fn given(finding: &Finding) -> Option<Choice> {
        match finding {
            Finding::Same | Finding::New => None,
            Finding::Differs { .. } => Some(Choice::Library),
            Finding::Alike { certainty: CertaintyWord::Certain, .. } | Finding::Alike { same: true, .. } => {
                Some(Choice::Cite)
            }
            Finding::Alike { .. } => Some(Choice::Another),
        }
    }
}

/// By which id a work of the file is cited once it is settled.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Settled {
    /// Its id in the file.
    pub from: String,
    /// The id of the library's entry the project is to cite.
    pub to: String,
}

#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Settlement {
    pub settled: Vec<Settled>,
    /// The works added to the library, by their ids.
    pub added: Vec<String>,
    /// The entries of the library that were changed.
    pub changed: Vec<String>,
    /// What could not be done, in words. A work that is here is cited by
    /// its id in the file.
    pub problems: Vec<String>,
}

/// Brings the works of a project file into the library as was chosen (see
/// `Choice`; what is not chosen is as `Choice::given` says), and says by
/// which id each is to be cited. What each is to the library is found as
/// `examine` finds it, once, before anything is changed.
pub fn settle(library: &mut Library, records: &[Record], choices: &HashMap<String, Choice>) -> Result<Settlement> {
    library.refresh()?;
    let found = examine(library, records);
    let mut out = Settlement::default();
    for (record, found) in records.iter().zip(&found) {
        let choice = choices.get(&record.id).copied().or_else(|| Choice::given(&found.finding));
        let draft = record.draft();
        let done: Result<String> = match (&found.finding, choice) {
            (Finding::Same, _) | (Finding::Differs { .. }, Some(Choice::Library) | None) => Ok(record.id.clone()),
            (Finding::Differs { .. }, Some(Choice::File)) => {
                let kept = library.require(&record.id)?.key.clone();
                let result = match library.apply(&record.id, &draft) {
                    // A key another entry has: the entry keeps its own.
                    Err(e) if e.kind() == "key" => library.apply(&record.id, &Draft { key: kept, ..draft }),
                    other => other,
                };
                result.map(|e| {
                    out.changed.push(e.id.clone());
                    e.id
                })
            }
            (Finding::Differs { .. }, Some(_)) => library.insert(&draft, false).map(|e| {
                out.added.push(e.id.clone());
                e.id
            }),
            (Finding::Alike { id, gains, .. }, Some(Choice::Cite) | None) => {
                if gains.is_empty() {
                    Ok(id.clone())
                } else {
                    let existing = library.require(id)?.clone();
                    let (filled, _) = fill_missing(&existing, &draft);
                    library.apply(id, &filled).map(|e| {
                        out.changed.push(e.id.clone());
                        e.id
                    })
                }
            }
            (Finding::New, _) | (Finding::Alike { .. }, Some(_)) => {
                library.insert_with_id(&record.id, &draft).map(|e| {
                    out.added.push(e.id.clone());
                    e.id
                })
            }
        };
        let to = match done {
            Ok(to) => to,
            Err(e) => {
                out.problems.push(format!("{}: {e}", describe(&found.file)));
                record.id.clone()
            }
        };
        out.settled.push(Settled { from: record.id.clone(), to });
    }
    if !out.added.is_empty() || !out.changed.is_empty() {
        library.save()?;
    }
    Ok(out)
}

fn describe(s: &SummaryLite) -> String {
    let said: Vec<&str> =
        [s.authors.as_str(), s.year.as_str(), s.title.as_str()].into_iter().filter(|w| !w.trim().is_empty()).collect();
    if said.is_empty() { s.key.clone() } else { said.join(" ") }
}

#[cfg(test)]
mod tests;
