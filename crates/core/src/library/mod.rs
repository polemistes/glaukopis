//! The reference library: one BibLaTeX file for all projects. It keeps the
//! references (`references/`), and lies over the store of files (`files/`),
//! which knows none of them: here is known which files belong to a work.

pub mod elsewhere;
pub mod export;
pub mod fonts;
mod images;
pub mod migration;
mod notebook;
pub mod profiles;

use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::SystemTime;

use serde::Serialize;

use crate::bib::{self, RawEntry};
use crate::error::{Error, IoContext, Result};
use crate::files::attachments::{self, StoredFile};
use crate::files::{self, Bookmark, FileKind, FileRecord, Files, figures, small};
use crate::fsutil::{clean_file_name, write_atomic_with_backup};
use crate::paths::DataDir;
use crate::references::{
    Collection, Collections, Draft, Entry, EntryView, Summary, draft_from_source, entry, inherited, keys,
};
use crate::sidefile;
use crate::written::times::now;
use crate::{notices, tr};

const HEADER: &str = "\
% The reference library of Glaukopis. BibLaTeX, UTF-8.
%
% This file is written by Glaukopis. It may be read by any BibLaTeX tool.
% Changes made to it by hand are taken up when Glaukopis next looks at it.
% The fields beginning with glaukopis- identify each entry to the application.

";

/// Over what could not be read, which is written back as it was found.
const UNREAD: &str = "\
% What follows could not be read by Glaukopis. It is kept as it was written,
% to be put right by hand; until then it is not in the library.

";

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Stamp {
    modified: Option<SystemTime>,
    len: u64,
}

fn stamp_of(path: &Path) -> Option<Stamp> {
    let meta = fs::metadata(path).ok()?;
    Some(Stamp { modified: meta.modified().ok(), len: meta.len() })
}

/// The library. A clone is a copy of it as it is, to be read while the
/// library itself goes on being changed: a document is made from one.
#[derive(Debug, Clone)]
pub struct Library {
    dir: PathBuf,
    file: PathBuf,
    collections_file: PathBuf,
    files_file: PathBuf,
    entries: Vec<Entry>,
    by_id: HashMap<String, usize>,
    /// Ids of entries merged away, pointing to the entry that absorbed them.
    aliases: HashMap<String, String>,
    pub collections: Collections,
    /// What is known of the files of the store, and their folders (`files/`).
    pub files: Files,
    /// Whether the record of the files was changed and is not written yet:
    /// it is written with the library, or by `save_files`.
    files_dirty: bool,
    stamp: Option<Stamp>,
    /// What was found amiss when the file was last read.
    pub warnings: Vec<String>,
    /// What stands in the file besides the entries, to be written back as it is.
    kept: Vec<bib::Verbatim>,
    /// Whether the file was read again, from a change made outside, since the
    /// interface last took the whole library: a change of one entry, which
    /// reads it first, does not tell the interface of the others.
    reread: bool,
    /// What duplicates are found by: made when it is first asked for after a change.
    index: std::cell::OnceCell<crate::duplicates::Index>,
    /// The entries by their keys, in lower case, and whether the key is theirs
    /// now or one they had before (kept in `ids`): made when first asked for
    /// after a change, and kept up to date as entries are added.
    keys: std::cell::OnceCell<HashMap<String, (usize, bool)>>,
    /// What was found amiss in its files when they were read, for the
    /// writer's other computers not to be told of it as of changes made
    /// here (`elsewhere`).
    damaged: elsewhere::Damaged,
    /// Which of its files were not on the disk when they were read: one
    /// that was lost reads as one emptied, and must not be told as that
    /// (`elsewhere`).
    missing: elsewhere::Missing,
    /// How many times its files were written in this run (`elsewhere::writes`).
    writes: std::cell::Cell<u64>,
    /// The files the notebook held, alone or beside the library, when the
    /// library was opened, less those a note was given since: what the
    /// sweep of a run judges (`notebook_sweep_of_run`).
    notebook_before: std::collections::HashSet<String>,
}

impl Library {
    pub fn open(data: &DataDir) -> Result<Self> {
        Self::open_at(&data.library())
    }

    pub fn open_at(dir: &Path) -> Result<Self> {
        fs::create_dir_all(dir.join(attachments::DIR)).context(|| tr!("io-creating", path = dir))?;
        let mut library = Library {
            dir: dir.to_owned(),
            file: dir.join("library.bib"),
            collections_file: dir.join("collections.json"),
            files_file: dir.join(files::FILE),
            entries: Vec::new(),
            by_id: HashMap::new(),
            aliases: HashMap::new(),
            collections: Collections::default(),
            files: Files::default(),
            files_dirty: false,
            stamp: None,
            warnings: Vec::new(),
            kept: Vec::new(),
            reread: false,
            index: std::cell::OnceCell::new(),
            keys: std::cell::OnceCell::new(),
            damaged: elsewhere::Damaged::default(),
            missing: elsewhere::Missing::default(),
            writes: std::cell::Cell::new(0),
            notebook_before: std::collections::HashSet::new(),
        };
        library.load()?;
        // As the record says it now, when the run begins: not read again
        // with the files (`refresh`), which this run writes into.
        library.notebook_before =
            library.files.files().iter().filter(|r| r.notebook.is_some()).map(|r| r.hash.clone()).collect();
        Ok(library)
    }

    pub fn dir(&self) -> &Path {
        &self.dir
    }

    pub fn file(&self) -> &Path {
        &self.file
    }

    /// Reads the files of the library. What is held stays as it was until all of
    /// them are read: where one cannot be, as while the disk they lie on is away,
    /// nothing is taken for gone, which the next change would write over them.
    fn load(&mut self) -> Result<()> {
        // As the file was before it was read: one written meanwhile is read again.
        let stamp = stamp_of(&self.file);
        let text = match fs::read(&self.file) {
            Ok(bytes) => Some(bytes),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
            Err(e) => return Err(e).context(|| tr!("io-reading", path = &self.file)),
        };
        let (collections, collections_aside, missing) = Collections::load(&self.collections_file)?;
        self.damaged.collections |= collections_aside.is_some();
        self.missing.collections |= missing;
        let (files, files_aside, missing) = Files::load(&self.files_file)?;
        self.damaged.files |= files_aside.is_some();
        self.missing.files |= missing;
        let mut unread = None;
        let text = match text.map(String::from_utf8) {
            Some(Ok(text)) => text,
            Some(Err(e)) => {
                let (text, said) = self.read_in_part(e)?;
                unread = Some(said);
                text
            }
            None => {
                self.missing.references = true;
                String::new()
            }
        };

        self.entries.clear();
        self.warnings = unread.into_iter().collect();
        self.stamp = stamp;
        let mut needs_saving = false;
        let mut parsed = bib::parse(&text);
        for w in &parsed.warnings {
            self.warnings.push(tr!("core-library-line", line = w.line, message = &w.message));
        }
        self.kept = std::mem::take(&mut parsed.verbatim);

        let mut ids = HashSet::new();
        let mut keys = HashSet::new();
        for raw in parsed.entries() {
            let mut entry = stored_entry(raw);
            if entry.id.is_empty() || !ids.insert(entry.id.clone()) {
                // Added by hand, or copied by hand with its id.
                entry.id = uuid::Uuid::new_v4().to_string();
                ids.insert(entry.id.clone());
                needs_saving = true;
            }
            if entry.added.is_empty() {
                entry.added = now();
                needs_saving = true;
            }
            if entry.modified.is_empty() {
                entry.modified = entry.added.clone();
            }
            let wanted = keys::sanitise_key(&entry.key).unwrap_or_else(|| keys::base_key(&entry));
            let key = keys::unique_key(&wanted, &mut keys);
            if key != entry.key {
                self.warnings.push(tr!("core-library-key-changed", from = &entry.key, to = &key));
                entry.key = key;
                needs_saving = true;
            }
            self.entries.push(entry);
        }
        self.reindex();
        self.collections = collections;
        self.warnings.extend(collections_aside.map(|a| a.message()));
        self.files = files;
        self.warnings.extend(files_aside.map(|a| a.message()));
        self.enter_unknown_files();

        if needs_saving {
            self.save()?;
        }
        self.save_files_if_changed()?;
        Ok(())
    }

    /// A library file with bytes that are not UTF-8, as an editor that
    /// saves in Latin-1 writes them: read with those bytes as U+FFFD, which
    /// the next save writes. The file as it was is kept beside it, and the
    /// writer is told where, in the words given with what was read.
    fn read_in_part(&mut self, e: std::string::FromUtf8Error) -> Result<(String, String)> {
        let cause = e.utf8_error().to_string();
        let aside = sidefile::copy_aside(&self.file, &cause)?;
        let (path, name) = (self.file.clone(), aside.file_name().unwrap_or_default().to_string_lossy().into_owned());
        let said = move || tr!("core-library-not-utf8", path = &path, aside = &name);
        self.damaged.references = true;
        let words = said();
        notices::tell(said);
        Ok((String::from_utf8_lossy(e.as_bytes()).into_owned(), words))
    }

    /// Enters into the record of the files what the store has that it lacks.
    fn enter_unknown_files(&mut self) {
        if self.files.reconcile(&self.dir) {
            self.files_dirty = true;
            // The store held files the record did not know of: what the
            // record says of them now is made of their names on this disk.
            self.damaged.files = true;
        }
    }

    fn reindex(&mut self) {
        self.index = std::cell::OnceCell::new();
        self.keys = std::cell::OnceCell::new();
        self.by_id.clear();
        self.aliases.clear();
        for (i, e) in self.entries.iter().enumerate() {
            self.by_id.insert(e.id.clone(), i);
        }
        for e in &self.entries {
            for old in &e.merged {
                if !self.by_id.contains_key(old) {
                    self.aliases.insert(old.clone(), e.id.clone());
                }
            }
        }
    }

    /// Reads the file again if it was changed from outside. Returns whether it was.
    pub fn refresh(&mut self) -> Result<bool> {
        if stamp_of(&self.file) == self.stamp {
            return Ok(false);
        }
        tracing::info!("the library file changed on disk; reading it again");
        self.load()?;
        self.reread = true;
        Ok(true)
    }

    /// Whether the file was read again since this was last asked; asking forgets it.
    pub fn take_reread(&mut self) -> bool {
        std::mem::take(&mut self.reread)
    }

    /// The index by which the duplicates of an entry are found, kept until the library changes.
    pub fn duplicates_index(&self) -> &crate::duplicates::Index {
        self.index.get_or_init(|| crate::duplicates::Index::new(&self.entries))
    }

    pub(crate) fn save(&mut self) -> Result<()> {
        // Whatever was changed is written: what was found by is made again when it is asked for.
        self.index = std::cell::OnceCell::new();
        self.keys = std::cell::OnceCell::new();
        let mut out = String::with_capacity(self.entries.len() * 400 + HEADER.len());
        out.push_str(HEADER);
        for v in self.kept.iter().filter(|v| v.readable) {
            out.push_str(v.text.trim_end());
            out.push_str("\n\n");
        }
        for e in &self.entries {
            out.push_str(&e.to_bib(true, true));
            out.push('\n');
        }
        let mut unread = self.kept.iter().filter(|v| !v.readable).peekable();
        if unread.peek().is_some() {
            out.push_str(UNREAD);
            for v in unread {
                out.push_str(&v.text);
                out.push_str("\n\n");
            }
        }
        write_atomic_with_backup(&self.file, out.as_bytes())?;
        self.written();
        self.stamp = stamp_of(&self.file);
        crate::changes::changed(crate::changes::Area::Library);
        self.save_files_if_changed()
    }

    pub(crate) fn save_collections(&self) -> Result<()> {
        self.collections.save(&self.collections_file)?;
        self.written();
        Ok(())
    }

    /// Writes the record of the files.
    pub fn save_files(&mut self) -> Result<()> {
        self.files.save(&self.files_file)?;
        self.written();
        self.files_dirty = false;
        Ok(())
    }

    /// Counts a writing of one of the library's files (`elsewhere::writes`).
    fn written(&self) {
        self.writes.set(self.writes.get() + 1);
    }

    fn save_files_if_changed(&mut self) -> Result<()> {
        if self.files_dirty { self.save_files() } else { Ok(()) }
    }

    // ---- reading ----

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    pub fn entries(&self) -> &[Entry] {
        &self.entries
    }

    pub fn get(&self, id: &str) -> Option<&Entry> {
        self.by_id.get(id).map(|&i| &self.entries[i])
    }

    /// As `get`, following the trail of an entry that was merged into another.
    pub fn resolve(&self, id: &str) -> Option<&Entry> {
        self.get(id).or_else(|| self.aliases.get(id).and_then(|real| self.get(real)))
    }

    pub fn require(&self, id: &str) -> Result<&Entry> {
        self.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))
    }

    /// The entry with a key, or that had it before: earlier keys are remembered in `ids`.
    pub fn by_key(&self, key: &str) -> Option<&Entry> {
        self.keys().get(&key.to_lowercase()).map(|&(i, _)| &self.entries[i])
    }

    fn keys(&self) -> &HashMap<String, (usize, bool)> {
        self.keys.get_or_init(|| {
            let mut keys = HashMap::with_capacity(self.entries.len());
            for (i, e) in self.entries.iter().enumerate() {
                keys.entry(e.key.to_lowercase()).or_insert((i, true));
            }
            // A key an entry has now is found before one another had before.
            for (i, e) in self.entries.iter().enumerate() {
                for earlier in e.get("ids").into_iter().flat_map(|ids| ids.split(',')) {
                    keys.entry(earlier.trim().to_lowercase()).or_insert((i, false));
                }
            }
            keys
        })
    }

    /// Whether a key is that of an entry now, other than the one given.
    fn key_taken(&self, key: &str, except: Option<&str>) -> bool {
        self.keys().get(&key.to_lowercase()).is_some_and(|&(i, now)| now && Some(self.entries[i].id.as_str()) != except)
    }

    /// The entry that another says it is in (`crossref`).
    fn whole_of(&self, part: &Entry) -> Option<&Entry> {
        self.by_key(part.get("crossref")?).filter(|whole| whole.id != part.id)
    }

    /// An entry with what it has from the work it is in, and that from the one it is in itself: so that it says the
    /// same where the others are not. It is as new as the newest of them.
    pub fn by_itself(&self, entry: &Entry) -> Entry {
        let mut whole = entry.clone();
        let mut next = self.whole_of(entry);
        // Two that say they are in one another are followed no further than there are works.
        for _ in 0..self.entries.len() {
            let Some(over) = next else { break };
            inherited::take_in(&mut whole, over);
            whole.modified = whole.modified.max(over.modified.clone());
            next = self.whole_of(over);
        }
        whole
    }

    /// Works as a document keeps them, each by the id it is cited by: with what it has from the work it is in, which
    /// the document does not cite, and, where it was made one with another, as that other is. Those that are not here
    /// are left out.
    pub fn kept(&self, ids: &[String]) -> Vec<EntryView> {
        let kept = ids.iter().filter_map(|id| Some((id, self.by_itself(self.resolve(id)?))));
        kept.map(|(id, mut entry)| {
            entry.id.clone_from(id);
            entry.view()
        })
        .collect()
    }

    pub fn summaries(&self) -> Vec<Summary> {
        self.entries.iter().map(Entry::summary).collect()
    }

    // ---- changing ----

    /// The key for a draft: the one it asks for, if it is free; otherwise one is made.
    /// `strict` refuses a key that is taken instead of making another.
    fn key_for(&self, draft: &Draft, except: Option<&str>, strict: bool) -> Result<String> {
        let taken = |key: &str| self.key_taken(key, except);
        let asked = draft.key.trim();
        if asked.is_empty() {
            return Ok(keys::unique_key_where(&keys::base_key(&draft.to_entry()), taken));
        }
        let Some(clean) = keys::sanitise_key(asked) else {
            return Err(key_error(tr!("core-library-bad-key", key = asked)));
        };
        if strict {
            if clean != asked {
                return Err(key_error(tr!("core-library-key-letters", key = &clean)));
            }
            if taken(&clean) {
                return Err(key_error(tr!("core-library-key-taken", key = &clean)));
            }
            return Ok(clean);
        }
        Ok(keys::unique_key_where(&clean, taken))
    }

    /// The key a draft would be given, as the form suggests it: the entry
    /// `except` is the one being changed, whose own key is free for it.
    pub fn suggest_key(&self, draft: &Draft, except: Option<&str>) -> String {
        let mut asked = draft.clone();
        asked.key.clear();
        self.key_for(&asked, except, false).unwrap_or_default()
    }

    fn check_type(entry_type: &str) -> Result<String> {
        let t = entry_type.trim().to_ascii_lowercase();
        if t.is_empty() || !t.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') {
            return Err(Error::invalid(tr!("core-library-no-type")));
        }
        if matches!(t.as_str(), "comment" | "string" | "preamble") {
            return Err(Error::invalid(tr!("core-library-not-a-type", kind = &t)));
        }
        Ok(t)
    }

    /// Adds an entry from the form. A key given by the user must be free.
    pub fn add(&mut self, draft: &Draft) -> Result<Entry> {
        self.refresh()?;
        let entry = self.insert(draft, true)?;
        self.save()?;
        Ok(entry)
    }

    /// Adds entries from an import. Keys that are taken are replaced.
    pub fn add_many(&mut self, drafts: &[Draft]) -> Result<Vec<Entry>> {
        self.refresh()?;
        let mut out = Vec::with_capacity(drafts.len());
        let before = self.entries.len();
        for d in drafts {
            match self.insert(d, false) {
                Ok(entry) => out.push(entry),
                Err(e) => {
                    // All or nothing: what was inserted before the failure is
                    // taken out again, or the next save of anything would
                    // write half an import nobody was told of.
                    self.entries.truncate(before);
                    self.reindex();
                    return Err(e);
                }
            }
        }
        if !out.is_empty() {
            self.save()?;
        }
        Ok(out)
    }

    pub(crate) fn insert(&mut self, draft: &Draft, strict: bool) -> Result<Entry> {
        let entry_type = Self::check_type(&draft.entry_type)?;
        let key = self.key_for(draft, None, strict)?;
        let stamp = now();
        let entry = Entry {
            id: uuid::Uuid::new_v4().to_string(),
            key,
            entry_type,
            fields: draft.stored_fields(),
            added: stamp.clone(),
            modified: stamp,
            merged: Vec::new(),
            zotero: draft.zotero(),
        };
        self.by_id.insert(entry.id.clone(), self.entries.len());
        if let Some(keys) = self.keys.get_mut() {
            keys.insert(entry.key.to_lowercase(), (self.entries.len(), true));
        }
        self.index = std::cell::OnceCell::new();
        self.entries.push(entry.clone());
        Ok(entry)
    }

    /// Changes an entry that was just added, before it is written; its key stays.
    pub(crate) fn change_added(&mut self, id: &str, change: impl FnOnce(&mut Entry)) {
        if let Some(&at) = self.by_id.get(id) {
            change(&mut self.entries[at]);
        }
    }

    /// As `insert`, under an id that is given: a work that came with a
    /// project, whose citations name it by that id. Where an
    /// entry has the id, or it is no id the library could keep, the new
    /// entry is given an id of its own; the caller sees which it has.
    pub(crate) fn insert_with_id(&mut self, id: &str, draft: &Draft) -> Result<Entry> {
        let keepable = !id.is_empty()
            && id.len() <= 64
            && id.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.' | ':'));
        let free = keepable && !self.by_id.contains_key(id);
        let mut entry = self.insert(draft, false)?;
        if free && let Some(at) = self.by_id.remove(&entry.id) {
            entry.id = id.to_owned();
            self.entries[at].id = entry.id.clone();
            self.by_id.insert(entry.id.clone(), at);
            // An entry merged away under this id no longer stands for it.
            self.aliases.remove(id);
        }
        Ok(entry)
    }

    /// Replaces an entry's content by the draft. Attachments are not touched.
    pub fn update(&mut self, id: &str, draft: &Draft) -> Result<Entry> {
        self.refresh()?;
        let entry = self.apply(id, draft)?;
        self.save()?;
        Ok(entry)
    }

    /// Gives an entry the keys of what it is in Zotero that it lacks; nothing
    /// else of it changes. Returns whether anything was added.
    pub fn add_zotero_keys(&mut self, id: &str, keys: &[String]) -> Result<bool> {
        self.refresh()?;
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let entry = &mut self.entries[index];
        let mut added = false;
        for key in keys.iter().flat_map(|k| entry::zotero_keys(k)) {
            if !entry.zotero.contains(&key) {
                entry.zotero.push(key);
                added = true;
            }
        }
        if added {
            entry.modified = now();
            self.save()?;
        }
        Ok(added)
    }

    /// What the user has written about a work: their reflections and
    /// comments, which are not part of what is cited. Kept in the field
    /// `annotation`, which is what BibLaTeX has for it. Nothing, or only
    /// blanks, takes the note away.
    pub fn set_note(&mut self, id: &str, text: &str) -> Result<Entry> {
        self.refresh()?;
        let mut draft = Draft::from_entry(self.require(id)?);
        let text = tidy_note(text);
        if text.is_empty() {
            draft.fields.remove("annotation");
        } else {
            draft.fields.insert("annotation".into(), text);
        }
        let entry = self.apply(id, &draft)?;
        self.save()?;
        Ok(entry)
    }

    pub(crate) fn apply(&mut self, id: &str, draft: &Draft) -> Result<Entry> {
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let entry_type = Self::check_type(&draft.entry_type)?;
        let key = self.key_for(draft, Some(id), true)?;
        let files = self.entries[index].get("file").map(str::to_owned);

        let entry = &mut self.entries[index];
        let old_key = std::mem::replace(&mut entry.key, key);
        entry.entry_type = entry_type;
        entry.fields = draft.stored_fields();
        entry.fields.retain(|(n, _)| n != "file");
        if let Some(files) = files {
            entry.fields.push(("file".into(), files));
        }
        if old_key != entry.key {
            remember_key(entry, &old_key);
        }
        // What the entry is in Zotero is not taken away by a draft that does
        // not say it, as that of the form does not: it is only added to.
        for key in draft.zotero() {
            if !entry.zotero.contains(&key) {
                entry.zotero.push(key);
            }
        }
        entry.modified = now();
        Ok(entry.clone())
    }

    /// The entry as BibLaTeX source, for editing by hand.
    pub fn source(&self, id: &str) -> Result<String> {
        Ok(self.require(id)?.to_bib(false, false))
    }

    /// Replaces an entry by what the source says. The source must hold one entry.
    pub fn update_from_source(&mut self, id: &str, source: &str) -> Result<Entry> {
        let draft = draft_from_source(source)?;
        self.update(id, &draft)
    }

    /// Removes entries. Their files stay in the store, belonging to no entry,
    /// unless `with_files` is asked for: then those that no other entry has
    /// are removed from the store with them. A chapter that has the title of
    /// its book from the book, and more, keeps what it has where the book goes.
    pub fn remove(&mut self, ids: &[String], with_files: bool) -> Result<usize> {
        self.refresh()?;
        let doomed: HashSet<&String> = ids.iter().filter(|id| self.by_id.contains_key(*id)).collect();
        if doomed.is_empty() {
            return Ok(0);
        }
        let mut files: Vec<String> = Vec::new();
        for e in &self.entries {
            if doomed.contains(&e.id) {
                files.extend(e.attachments());
            }
        }
        let count = doomed.len();
        let doomed: HashSet<String> = doomed.into_iter().cloned().collect();
        let loses = |e: &Entry| self.whole_of(e).is_some_and(|whole| doomed.contains(&whole.id));
        let left = self.entries.iter().enumerate().filter(|(_, e)| !doomed.contains(&e.id) && loses(e));
        let left: Vec<(usize, Entry)> = left.map(|(at, e)| (at, self.by_itself(e))).collect();
        for (at, mut entry) in left {
            entry.modified = now();
            self.entries[at] = entry;
        }
        self.entries.retain(|e| !doomed.contains(&e.id));
        self.reindex();
        self.save()?;

        let gone: Vec<String> = doomed.into_iter().collect();
        if self.collections.forget_entries(&gone) {
            self.save_collections()?;
        }
        if with_files {
            for f in files {
                let used = self.entries.iter().any(|e| e.attachments().contains(&f));
                if let (false, Some(hash)) = (used, attachments::hash_of_path(&f)) {
                    let hash = hash.to_owned();
                    if let Err(e) = self.remove_file(&hash) {
                        tracing::warn!(%e, f, "could not remove a stored file");
                    }
                }
            }
        }
        Ok(count)
    }

    /// Merges `absorbed` into `kept`, whose content becomes `draft`. Whatever
    /// pointed to the absorbed entry will find the kept one.
    pub fn merge(&mut self, kept: &str, absorbed: &str, draft: &Draft) -> Result<Entry> {
        self.refresh()?;
        if kept == absorbed {
            return Err(Error::invalid(tr!("core-library-merge-itself")));
        }
        let gone = self.require(absorbed)?.clone();
        self.require(kept)?;

        // Remove first, so that the absorbed entry's key is free to be taken.
        // If the draft is refused, the absorbed entry is put back where it
        // was: the next save of anything would otherwise write the library
        // without it.
        let place = self.by_id[absorbed];
        self.entries.remove(place);
        self.reindex();
        if let Err(e) = self.apply(kept, draft) {
            self.entries.insert(place, gone);
            self.reindex();
            return Err(e);
        }

        let index = self.by_id[kept];
        let entry = &mut self.entries[index];
        let mut files = entry.attachments();
        for f in gone.attachments() {
            if !files.contains(&f) {
                files.push(f);
            }
        }
        entry.set_attachments(&files);
        if gone.key != entry.key {
            remember_key(entry, &gone.key);
        }
        if let Some(ids) = gone.get("ids") {
            for k in ids.split(',') {
                remember_key(entry, k.trim());
            }
        }
        // The work that it is in, where the one kept says none: a key of this
        // library, which it is not in an entry from elsewhere
        // (`import::fill_missing`). Neither of the two is in itself.
        let kept_key = entry.key.clone();
        for name in ["crossref", "xref"] {
            let whole = gone.get(name).filter(|key| **key != kept_key && **key != gone.key);
            if let (Some(whole), None) = (whole, entry.get(name)) {
                entry.set(name, whole);
            }
        }
        entry.merged.push(gone.id.clone());
        entry.merged.extend(gone.merged.iter().cloned());
        entry.merged.sort();
        entry.merged.dedup();
        // A citation that Zotero made of either finds the one that is kept.
        for key in &gone.zotero {
            if !entry.zotero.contains(key) {
                entry.zotero.push(key.clone());
            }
        }
        if gone.added < entry.added && !gone.added.is_empty() {
            entry.added = gone.added.clone();
        }
        let result = entry.clone();
        self.reindex();
        self.save()?;
        if self.collections.replace_entry(absorbed, kept) {
            self.save_collections()?;
        }
        Ok(result)
    }

    // ---- attachments ----

    pub fn attachments_of(&self, id: &str) -> Result<Vec<StoredFile>> {
        Ok(self.require(id)?.attachments().iter().map(|p| self.describe_file(p)).collect())
    }

    /// A stored file as the lists show it: by the name the record gives it.
    pub fn describe_file(&self, stored: &str) -> StoredFile {
        let mut file = attachments::describe(&self.dir, stored);
        if let Some(record) = self.files.get(&file.hash) {
            file.name = record.name.clone();
        }
        file
    }

    pub fn attachment_path(&self, relative: &str) -> Result<PathBuf> {
        attachments::absolute(&self.dir, relative)
    }

    /// A name for a file of this entry: `Nagy 1979 - The Best of the Achaeans`.
    pub fn file_name_for(entry: &Entry) -> String {
        let s = entry.summary();
        let mut name = String::new();
        let authors = bib::names::short_list(&entry.creators());
        if !authors.is_empty() {
            name.push_str(&authors);
        }
        if !s.year.is_empty() {
            if !name.is_empty() {
                name.push(' ');
            }
            name.push_str(&s.year);
        }
        let title: String = entry.get("title").map(bib::latex::plain).unwrap_or_default().chars().take(80).collect();
        if !title.is_empty() {
            if !name.is_empty() {
                name.push_str(" - ");
            }
            name.push_str(title.trim());
        }
        name
    }

    /// The name a file of the store takes from its first reference in the
    /// order of the library, as export writes it: `Nagy 1979 - The Best of
    /// the Achaeans.pdf`, the ending the file's own. Where the reference
    /// names before it another file of the same ending, which is of that
    /// work first too, the file's own name follows after a dash, as export
    /// tells two volumes of one book apart. None for a file of no reference,
    /// or of one with no people, no year and no title to name it by.
    pub fn reference_name_for(&self, hash: &str) -> Option<String> {
        self.reference_name_with(hash, &self.first_references())
    }

    /// For every file of the store that belongs to a reference, the first of
    /// them in the order of the library, as export takes it.
    fn first_references(&self) -> HashMap<&str, usize> {
        let mut first = HashMap::new();
        for (index, e) in self.entries.iter().enumerate() {
            for f in e.attachments() {
                if let Some(hash) = attachments::hash_of_path(&f)
                    && let Some(record) = self.files.get(hash)
                {
                    first.entry(record.hash.as_str()).or_insert(index);
                }
            }
        }
        first
    }

    fn reference_name_with(&self, hash: &str, first: &HashMap<&str, usize>) -> Option<String> {
        let record = self.files.get(hash)?;
        let entry = &self.entries[*first.get(hash)?];
        let work = clean_file_name(&Self::file_name_for(entry));
        if work.is_empty() {
            return None;
        }
        let ending = export::ending_of(&record.path);
        let files = entry.attachments();
        let at = files.iter().position(|f| attachments::hash_of_path(f) == Some(hash))?;
        let second = files[..at].iter().any(|f| {
            attachments::hash_of_path(f).is_some_and(|other| {
                other != hash
                    && first.get(other) == first.get(hash)
                    && self.files.get(other).is_some_and(|o| export::ending_of(&o.path) == ending)
            })
        });
        let own = clean_file_name(export::without_ending(&record.name, &ending));
        let stem = export::cut_at_word(&export::name_of_work_file(&work, &own, second));
        (!stem.is_empty()).then(|| format!("{stem}{ending}"))
    }

    /// Names the files with these hashes by their references, each as
    /// `reference_name_for` gives it, and writes the record of the files
    /// once. Never done by itself: only when the writer asks. A file of no
    /// reference keeps its name and is counted; one named so already is
    /// left as it is; a hash the store does not know is passed over. The
    /// files on disk are not touched: the store keeps them by their hashes,
    /// and the name is what the lists call them.
    pub fn name_files_by_reference(&mut self, hashes: &[String]) -> Result<Named> {
        self.refresh()?;
        let first = self.first_references();
        let mut seen = HashSet::new();
        let mut names = Vec::new();
        let mut kept = 0;
        for hash in hashes {
            if !seen.insert(hash.as_str()) {
                continue;
            }
            // One the notebook holds alone is none of the library's.
            let Some(record) = self.files.get(hash).filter(|r| r.own()) else { continue };
            match self.reference_name_with(hash, &first) {
                None => kept += 1,
                Some(name) if name == record.name => {}
                Some(name) => names.push((hash.clone(), name)),
            }
        }
        let mut named = Named { changed: Vec::new(), kept };
        for (hash, name) in names {
            self.files.rename(&hash, &name)?;
            self.files_dirty = true;
            named.changed.push(hash);
        }
        if !named.changed.is_empty() {
            self.save_files()?;
        }
        Ok(named)
    }

    /// Copies a file into the store and links it to the entry.
    pub fn attach(&mut self, id: &str, source: &Path) -> Result<Entry> {
        self.refresh()?;
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let name = Self::file_name_for(&self.entries[index]);
        let stored = attachments::store_file(&self.dir, source, &name)?;
        self.link_file(index, stored, Some(&source.display().to_string()))
    }

    /// The name a file of an entry is given in the store, and where the store
    /// is: that a file may be copied there without the library being held,
    /// and linked with `attach_stored` after.
    pub fn file_name_of(&self, id: &str) -> Result<(String, PathBuf)> {
        let entry = self.resolve(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        Ok((Self::file_name_for(entry), self.dir.clone()))
    }

    /// Links a file that is already in the store; `origin` is where it was
    /// copied from, for the record, where it is new to it.
    pub fn attach_stored(&mut self, id: &str, stored: &str, origin: Option<&str>) -> Result<Entry> {
        self.refresh()?;
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let path = attachments::absolute(&self.dir, &self.under_its_name(stored.to_owned()))?;
        if !path.is_file() {
            return Err(Error::not_found(tr!("core-library-the-stored-file", path = stored)));
        }
        self.link_file(index, stored.to_owned(), origin)
    }

    fn link_file(&mut self, index: usize, stored: String, origin: Option<&str>) -> Result<Entry> {
        if self.link_file_unsaved(index, stored, origin) {
            self.save()?;
        } else {
            self.save_files_if_changed()?;
        }
        Ok(self.entries[index].clone())
    }

    /// Where a file that has just been stored lies from now on: under the name
    /// that the record and the entries know it by, where the record knows of it
    /// and its content had been lost. Without this it would be missing still.
    fn under_its_name(&self, stored: String) -> String {
        let hash = attachments::hash_of_path(&stored);
        let Some(known) = hash.and_then(|hash| self.files.get(hash)).map(|record| &record.path) else { return stored };
        if *known == stored || attachments::hash_of_path(known) != hash {
            return stored;
        }
        let at = |path: &str| attachments::absolute(&self.dir, path);
        let (Ok(from), Ok(to)) = (at(&stored), at(known)) else { return stored };
        if to.is_file() || fs::rename(from, to).is_ok() { known.clone() } else { stored }
    }

    /// Stores bytes, or finds them stored: kept anew where the record knows
    /// of them and their file was lost.
    fn store_bytes(&self, bytes: &[u8], name: &str) -> Result<String> {
        attachments::store_bytes(&self.dir, bytes, name).map(|stored| self.under_its_name(stored))
    }

    /// Keeps what a file that the record knows holds anew, where the store has
    /// lost it: the file is then no longer missing.
    fn keep_lost(&mut self, hash: &str, bytes: &[u8]) -> Result<()> {
        let Some(path) = self.files.get(hash).map(|record| record.path.clone()) else { return Ok(()) };
        let stored = self.store_bytes(bytes, path.rsplit('/').next().unwrap_or("file"))?;
        if self.files.record(&stored, None, None, &now()) { self.save_files() } else { Ok(()) }
    }

    fn link_file_unsaved(&mut self, index: usize, stored: String, origin: Option<&str>) -> bool {
        let stored = self.under_its_name(stored);
        if self.files.record(&stored, None, origin, &now()) {
            if let Some(hash) = attachments::hash_of_path(&stored) {
                self.files.measure(&self.dir, hash);
            }
            self.files_dirty = true;
        }
        // A file the notebook held alone is the library's too once a reference has it.
        if let Some(hash) = attachments::hash_of_path(&stored)
            && self.files.adopt(hash, None, origin)
        {
            self.files_dirty = true;
        }
        let entry = &mut self.entries[index];
        let mut files = entry.attachments();
        if files.contains(&stored) {
            return false;
        }
        files.push(stored);
        entry.set_attachments(&files);
        entry.modified = now();
        true
    }

    /// As `attach`, leaving the saving to the caller, who has more changes to make.
    pub(crate) fn attach_unsaved(&mut self, id: &str, source: &Path) -> Result<bool> {
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let name = Self::file_name_for(&self.entries[index]);
        let stored = attachments::store_file(&self.dir, source, &name)?;
        Ok(self.link_file_unsaved(index, stored, Some(&source.display().to_string())))
    }

    /// Unlinks a file from the entry. The file stays in the store, whether
    /// another entry has it or none: it leaves only by `remove_file`.
    pub fn detach(&mut self, id: &str, stored: &str) -> Result<Entry> {
        self.refresh()?;
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let entry = &mut self.entries[index];
        let mut files = entry.attachments();
        let before = files.len();
        files.retain(|f| f != stored);
        if files.len() == before {
            return Ok(entry.clone());
        }
        entry.set_attachments(&files);
        entry.modified = now();
        let result = entry.clone();
        self.save()?;
        Ok(result)
    }

    /// Unlinks every file from the entry, saved once. The files stay in the
    /// store and the record, as `detach` leaves them.
    pub fn detach_all(&mut self, id: &str) -> Result<Entry> {
        self.refresh()?;
        let index = *self.by_id.get(id).ok_or_else(|| Error::not_found(tr!("core-library-the-reference")))?;
        let entry = &mut self.entries[index];
        if entry.attachments().is_empty() {
            return Ok(entry.clone());
        }
        entry.set_attachments(&[]);
        entry.modified = now();
        let result = entry.clone();
        self.save()?;
        Ok(result)
    }

    /// Removes a file from the store: from every entry that has it, from the
    /// record, and from the disk. The one way a file leaves the library. A
    /// file the notebook holds leaves the entries and its folder and stays
    /// in the store, held by the notebook alone.
    pub fn remove_file(&mut self, hash: &str) -> Result<()> {
        self.refresh()?;
        let held = self.files.get(hash).is_some_and(|r| r.notebook.is_some());
        let mut stored: Vec<String> = self.files.get(hash).map(|r| vec![r.path.clone()]).unwrap_or_default();
        let mut changed = false;
        for entry in &mut self.entries {
            let mut files = entry.attachments();
            let before = files.len();
            files.retain(|f| {
                let ours = attachments::hash_of_path(f) == Some(hash);
                if ours && !stored.contains(f) {
                    stored.push(f.clone());
                }
                !ours
            });
            if files.len() != before {
                entry.set_attachments(&files);
                entry.modified = now();
                changed = true;
            }
        }
        if held {
            self.files.leave_to_notebook(hash);
            self.files_dirty = true;
            return if changed { self.save() } else { self.save_files() };
        }
        if stored.is_empty() && attachments::find_by_hash(&self.dir, hash).is_none() {
            return Err(Error::not_found(tr!("core-library-the-file-of-library")));
        }
        if let Some(found) = attachments::find_by_hash(&self.dir, hash)
            && !stored.contains(&found)
        {
            stored.push(found);
        }
        if self.files.forget(hash).is_some() {
            self.files_dirty = true;
        }
        if changed {
            self.save()?;
        } else {
            self.save_files_if_changed()?;
        }
        for path in stored {
            attachments::delete(&self.dir, &path)?;
        }
        small::forget(&self.dir, hash);
        Ok(())
    }

    /// Removes many files at once, as `remove_file` removes one: from every
    /// entry that has them, from the record, and from the disk; the library
    /// and the record written once. With `folders`, the folders this leaves
    /// empty go too (`Files::left_empty`). Hashes the library does not know
    /// are passed over. A file the notebook holds leaves the library as
    /// `remove_file` has it leave, and stays in the store; it is counted
    /// with those that went. Returns how many files and folders went.
    pub fn remove_files(&mut self, hashes: &[String], folders: bool) -> Result<(usize, usize)> {
        self.refresh()?;
        let wanted: HashSet<&str> = hashes.iter().map(String::as_str).collect();
        let held: HashSet<&str> =
            wanted.iter().copied().filter(|h| self.files.get(h).is_some_and(|r| r.notebook.is_some())).collect();
        let emptied = if folders { self.files.left_empty(&wanted) } else { Vec::new() };
        let mut stored: HashSet<String> = hashes
            .iter()
            .filter(|h| !held.contains(h.as_str()))
            .filter_map(|h| self.files.get(h))
            .map(|r| r.path.clone())
            .collect();
        let mut changed = false;
        for entry in &mut self.entries {
            let mut files = entry.attachments();
            let before = files.len();
            files.retain(|f| {
                let hash = attachments::hash_of_path(f);
                let ours = hash.is_some_and(|h| wanted.contains(h));
                if ours && !hash.is_some_and(|h| held.contains(h)) {
                    stored.insert(f.clone());
                }
                !ours
            });
            if files.len() != before {
                entry.set_attachments(&files);
                entry.modified = now();
                changed = true;
            }
        }
        let mut count = 0;
        for &hash in &held {
            self.files.leave_to_notebook(hash);
            self.files_dirty = true;
            count += 1;
        }
        let wanted: HashSet<&str> = wanted.difference(&held).copied().collect();
        for &hash in &wanted {
            let found = attachments::find_by_hash(&self.dir, hash);
            let known = self.files.get(hash).is_some();
            if known {
                self.files_dirty = true;
            }
            if let Some(found) = found {
                stored.insert(found);
                count += 1;
            } else if known {
                count += 1;
            }
        }
        // Forgotten all at once: one at a time, each made the record over.
        self.files.forget_all(&wanted);
        for id in &emptied {
            if self.files.folder_delete(id).is_ok() {
                self.files_dirty = true;
            }
        }
        if changed {
            self.save()?;
        } else {
            self.save_files_if_changed()?;
        }
        for path in stored {
            attachments::delete(&self.dir, &path)?;
        }
        for hash in &wanted {
            small::forget(&self.dir, hash);
        }
        Ok((count, emptied.len()))
    }

    /// Deletes a folder of the files. With `with_folders`, every folder under
    /// it goes too; without, they move up to where it was. The files in the
    /// folders that go are removed from the library with `with_files`, as
    /// `remove_files` removes them, from their references too; without, they
    /// are put in the folder it stood in, or at the top. Returns how many
    /// files were removed.
    pub fn delete_folder(&mut self, id: &str, with_folders: bool, with_files: bool) -> Result<usize> {
        self.refresh()?;
        let parent = self.files.folder(id)?.parent.clone();
        let gone: Vec<String> = if with_folders { self.files.with_descendants(id) } else { vec![id.to_owned()] };
        let inside: Vec<String> = self
            .files
            .own()
            .filter(|f| f.folder.as_ref().is_some_and(|at| gone.contains(at)))
            .map(|f| f.hash.clone())
            .collect();
        let mut removed = 0;
        if with_files {
            removed = self.remove_files(&inside, false)?.0;
        } else {
            for hash in &inside {
                self.files.move_file(hash, parent.as_deref())?;
            }
        }
        // The deepest first, so that nothing moves up into a folder that goes.
        for folder in gone.iter().rev() {
            self.files.folder_delete(folder)?;
        }
        self.save_files()?;
        Ok(removed)
    }

    /// The file of the library a figure made of this one shows:
    /// the file itself where it is PNG, SVG, or a JPEG that stands upright;
    /// else a copy made to be shown, PNG or a JPEG turned upright, beside it
    /// in its folder, named after it, which says what it was made from. The
    /// copy is made once: asked again, it is the one made before. The file
    /// itself is never changed. An error where it is no image that can be
    /// read, or larger than an image may be.
    pub fn for_figure(&mut self, hash: &str) -> Result<FileView> {
        self.for_figure_as(hash, figures::Keep::AsCame)
    }

    /// `for_figure`, where the copy made to be shown follows `keep`: PNG as
    /// it is where nothing is set, else a JPEG of the quality set, where that
    /// is smaller (`figures::prepared_as`). The copy of a project's figure
    /// keeps PNG, which a document typeset or printed carries without loss;
    /// the notebook, whose images follow the writer's setting for what
    /// Glaukopis makes of an image, asks with it (`notebook_shown_as`). A
    /// copy already made under the name this one would have is the one given;
    /// one made while the setting was another has a name of its own, stays
    /// as it is, and this one is made beside it. The file itself is never
    /// pressed again.
    pub fn for_figure_as(&mut self, hash: &str, keep: figures::Keep) -> Result<FileView> {
        let record =
            self.files.get(hash).cloned().ok_or_else(|| Error::not_found(tr!("core-library-the-file-of-library")))?;
        let path = attachments::absolute(&self.dir, &record.path)?;
        let size = fs::metadata(&path).context(|| tr!("io-reading", path = &path))?.len();
        if size > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let bytes = fs::read(&path).context(|| tr!("io-reading", path = &path))?;
        let (content, ending, measured) = figures::prepared_as(&bytes, keep)?;
        if content == bytes {
            return Ok(self.view_of(&record));
        }
        let name = figures::shown_name(&record.name, ending);
        // A copy made of it before to be a figure is that copy; one made by
        // editing it is not, and is named otherwise.
        if let Some(made) = self.files.files().iter().find(|f| f.made_from.as_deref() == Some(hash) && f.name == name) {
            let made = made.clone();
            let there = attachments::absolute(&self.dir, &made.path).is_ok_and(|p| p.is_file());
            if there {
                return Ok(self.view_of(&made));
            }
        }
        self.keep_copy(&record, content, name, measured)
    }

    /// Keeps what was made of the file `source` as a file of its own:
    /// beside it in its folder, under `name`, measured, with
    /// what it shows in words, saying it was made from it. What the library
    /// holds already, by its hash, is that file, as it is. An error where it
    /// is larger than an image may be.
    fn keep_copy(
        &mut self,
        source: &FileRecord,
        content: Vec<u8>,
        name: String,
        measured: Option<(u32, u32)>,
    ) -> Result<FileView> {
        if content.len() as u64 > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let stored = self.store_bytes(&content, &name)?;
        self.record_copy(source, stored, name, measured)
    }

    /// Enters into the record a copy of the file `source` that is in the
    /// store already, as `keep_copy` does.
    fn record_copy(
        &mut self,
        source: &FileRecord,
        stored: String,
        name: String,
        measured: Option<(u32, u32)>,
    ) -> Result<FileView> {
        let stored = self.under_its_name(stored);
        let made_hash = attachments::hash_of_path(&stored).unwrap_or_default().to_owned();
        // The same picture taken in before by itself is that file, as it is.
        if let Some(there) = self.files.get(&made_hash) {
            let there = there.clone();
            return Ok(self.view_of(&there));
        }
        self.files.insert(FileRecord {
            hash: made_hash,
            path: stored,
            name,
            folder: source.folder.clone(),
            origin: source.origin.clone(),
            added: now(),
            width: measured.map(|m| m.0),
            height: measured.map(|m| m.1),
            alt: source.alt.clone(),
            made_from: Some(source.hash.clone()),
            bookmarks: Vec::new(),
            // A copy of a file the notebook holds is held as its source is:
            // one of a file it holds alone is in none of the library's lists either.
            notebook: source.notebook,
        });
        self.files_dirty = true;
        self.save_files()?;
        let made = self.files.files().last().cloned().unwrap_or_default();
        Ok(self.view_of(&made))
    }

    /// The record of the file with this hash and where it lies: what a copy
    /// is made from.
    fn copy_source(&self, hash: &str) -> Result<(FileRecord, PathBuf)> {
        let record =
            self.files.get(hash).cloned().ok_or_else(|| Error::not_found(tr!("core-library-the-file-of-library")))?;
        let path = attachments::absolute(&self.dir, &record.path)?;
        Ok((record, path))
    }

    /// Keeps what was made of the file with the hash `source` beside it,
    /// named after it with `word` before the ending. The file is
    /// looked up anew: one that went away while the copy was made is not
    /// found.
    fn keep_named_copy(&mut self, source: &str, made: figures::Prepared, word: &str) -> Result<FileView> {
        let (record, _) = self.copy_source(source)?;
        let (content, ending, measured) = made;
        let files = self.files.files();
        let name = figures::copy_name(&record.name, word, ending, |n| {
            files.iter().any(|f| f.name == n && f.folder == record.folder)
        });
        self.keep_copy(&record, content, name, measured)
    }

    /// Keeps the PDF at `made`, a file outside the store made from the file
    /// with the hash `source`, as a file of the library beside it: named
    /// after it with `word`, which says what was done (*smaller*, *copy*),
    /// in its folder, saying it was made from it, and given to every
    /// reference that has the file. Copied into the store, not read whole,
    /// as a PDF may be hundreds of megabytes. The file itself is never
    /// changed; what the library holds already, by its hash, is that file.
    /// The one way a PDF made from another is kept.
    pub fn keep_made_pdf(&mut self, source: &str, made: &Path, word: &str) -> Result<FileView> {
        let (record, _) = self.copy_source(source)?;
        let files = self.files.files();
        let name = figures::copy_name(&record.name, word, "pdf", |n| {
            files.iter().any(|f| f.name == n && f.folder == record.folder)
        });
        let stored = attachments::store_file(&self.dir, made, &name)?;
        // The notebook holds the file it was asked to hold, not what is made of it.
        let source_of_copy = FileRecord { notebook: None, ..record };
        let view = self.record_copy(&source_of_copy, stored.clone(), name, None)?;
        let references: Vec<String> = self.entries_with_file_hash(source).iter().map(|e| e.id.clone()).collect();
        for id in references {
            self.attach_stored(&id, &stored, None)?;
        }
        self.file_view(&view.hash).ok_or_else(|| Error::not_found(tr!("core-library-the-file-of-library")))
    }

    /// What an edit of the image with this hash begins from: how
    /// large it is upright, what an edit of it is kept as, whether it can be
    /// edited and whether it is too large to be. Read from the file's head.
    pub fn edit_facts(&self, hash: &str) -> Result<figures::EditFacts> {
        let (_, path) = self.copy_source(hash)?;
        figures::edit_facts(&path)
    }

    /// Keeps an image that came from elsewhere, a project shared or carried
    /// in a file, as it is: if it holds what its hash says and is of a kind
    /// a figure shows, PNG, JPEG or SVG. One the library has is the same,
    /// and is given what is known of it where its record does not say it;
    /// one it lacks is taken in at the top of the files, in no folder.
    /// Whether it is new.
    pub fn keep_image(&mut self, image: &figures::Image, bytes: &[u8]) -> Result<bool> {
        if !attachments::is_hash(&image.hash) || attachments::hash_bytes(bytes) != image.hash {
            return Err(Error::invalid(tr!("core-pictures-not-as-asked")));
        }
        if bytes.len() as u64 > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let ending = match figures::kind_of(bytes) {
            Some(figures::Kind::Png) => "png",
            Some(figures::Kind::Jpeg) => "jpg",
            Some(figures::Kind::Svg) => "svg",
            _ => return Err(figures::not_a_picture()),
        };
        if self.files.get(&image.hash).is_some() {
            self.keep_lost(&image.hash, bytes)?;
            // One Snippets held alone is the library's own now, a figure's.
            if self.files.get(&image.hash).is_some_and(|r| !r.own()) {
                self.files.adopt(&image.hash, None, None);
            }
            self.files.add_image_facts(&image.hash, image.width, image.height, &image.alt);
            self.save_files()?;
            return Ok(false);
        }
        let name = figures::shown_name(&image.name, ending);
        self.take_in_image(&name, bytes, None, None, image.alt.as_str())?;
        Ok(true)
    }

    /// Takes an image into the library from what it holds: a picture pasted,
    /// or one of a document brought in. One of a kind a figure does not
    /// show is made one first, PNG, or a photograph turned upright. Into
    /// `folder`, or at the top of the files where none is given, since
    /// Glaukopis makes no folder; one the library has already
    /// is that file, where it is. Gives the file, and whether it is new to
    /// the library.
    pub fn add_image(
        &mut self,
        name: &str,
        bytes: &[u8],
        folder: Option<&str>,
        origin: Option<&str>,
    ) -> Result<(FileView, bool)> {
        if bytes.len() as u64 > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let (content, ending, _) = figures::prepared(bytes)?;
        if content.len() as u64 > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let hash = attachments::hash_bytes(&content);
        self.keep_lost(&hash, &content)?;
        if let Some(there) = self.files.get(&hash) {
            let there = there.clone();
            if !there.own() {
                // Snippets held it alone: it comes into the library as new.
                let folder = match folder {
                    Some(id) => Some(self.files.folder(id)?.id.clone()),
                    None => None,
                };
                self.files.adopt(&hash, folder.as_deref(), origin);
                self.save_files()?;
                return Ok((self.file_view(&hash).unwrap_or_else(|| self.view_of(&there)), true));
            }
            return Ok((self.view_of(&there), false));
        }
        let name = figures::shown_name(name, ending);
        Ok((self.take_in_image(&name, &content, folder, origin, "")?, true))
    }

    /// Keeps bytes as a file of the library under a name, in `folder` or at
    /// the top of the files where none is given: a file Glaukopis has made,
    /// as a PDF of the images of a stack. One the library has already is
    /// that file, where it is; one the notebook held alone comes into the
    /// library, into `folder`. Gives the file.
    pub fn keep_file(&mut self, name: &str, bytes: &[u8], folder: Option<&str>) -> Result<FileView> {
        let folder = match folder {
            Some(id) => Some(self.files.folder(id)?.id.clone()),
            None => None,
        };
        let hash = attachments::hash_bytes(bytes);
        if self.files.get(&hash).is_some() {
            if self.files.adopt(&hash, folder.as_deref(), None) {
                self.save_files()?;
            }
        } else {
            let stored = self.store_bytes(bytes, name)?;
            self.files.record(&stored, folder.as_deref(), None, &now());
            self.files.measure(&self.dir, &hash);
            self.save_files()?;
        }
        self.file_view(&hash).ok_or_else(|| Error::not_found(tr!("core-library-the-file-of-library")))
    }

    fn take_in_image(
        &mut self,
        name: &str,
        bytes: &[u8],
        folder: Option<&str>,
        origin: Option<&str>,
        alt: &str,
    ) -> Result<FileView> {
        let folder = match folder {
            Some(id) => Some(self.files.folder(id)?.id.clone()),
            None => None,
        };
        let stored = self.store_bytes(bytes, name)?;
        let hash = attachments::hash_of_path(&stored).unwrap_or_default().to_owned();
        self.files.record(&stored, folder.as_deref(), origin, &now());
        self.files.measure(&self.dir, &hash);
        self.files.add_image_facts(&hash, None, None, alt);
        self.save_files()?;
        let record = self.files.get(&hash).cloned().unwrap_or_default();
        Ok(self.view_of(&record))
    }

    /// Says what an image of the library shows, in words, for those who do
    /// not see it.
    pub fn set_alt(&mut self, hash: &str, alt: &str) -> Result<FileView> {
        let record = self.files.set_alt(hash, alt)?;
        self.save_files()?;
        Ok(self.view_of(&record))
    }

    /// The bookmarks of a file, in the stead of those it had.
    pub fn set_bookmarks(&mut self, hash: &str, bookmarks: Vec<Bookmark>) -> Result<FileView> {
        let record = self.files.set_bookmarks(hash, bookmarks)?;
        self.save_files()?;
        Ok(self.view_of(&record))
    }

    /// Puts many files in a folder, or at the top in none; the record written once.
    pub fn move_files(&mut self, hashes: &[String], folder: Option<&str>) -> Result<()> {
        for hash in hashes {
            self.files.move_file(hash, folder)?;
        }
        self.save_files()
    }

    /// Gives files to references, each to its own, as `attach_stored` gives
    /// one; the library written once. What could not be given is said, a
    /// line each, and the rest is given all the same.
    pub fn assign_files(&mut self, pairs: &[(String, String)]) -> Result<Vec<String>> {
        self.refresh()?;
        let mut problems = Vec::new();
        let mut changed = false;
        // Each problem a sentence that names the file, as the page shows it.
        for (hash, id) in pairs {
            let Some((path, name)) = self.files.get(hash).map(|r| (r.path.clone(), r.name.clone())) else {
                problems.push(tr!("core-library-assign-file-gone"));
                continue;
            };
            let Some(&index) = self.by_id.get(id.as_str()) else {
                problems.push(tr!("core-library-assign-reference-gone", name = &name));
                continue;
            };
            if !attachments::absolute(&self.dir, &path)?.is_file() {
                problems.push(tr!("core-library-assign-stored-gone", name = &name, path = &path));
                continue;
            }
            changed |= self.link_file_unsaved(index, path, None);
        }
        if changed {
            self.save()?;
        } else {
            self.save_files_if_changed()?;
        }
        Ok(problems)
    }

    /// Takes files from references, each from its own; the library written
    /// once. The files stay in the library.
    pub fn unassign_files(&mut self, pairs: &[(String, String)]) -> Result<()> {
        self.refresh()?;
        let mut changed = false;
        for (hash, id) in pairs {
            let Some(&index) = self.by_id.get(id.as_str()) else { continue };
            let entry = &mut self.entries[index];
            let mut files = entry.attachments();
            let before = files.len();
            files.retain(|f| attachments::hash_of_path(f) != Some(hash.as_str()));
            if files.len() != before {
                entry.set_attachments(&files);
                entry.modified = now();
                changed = true;
            }
        }
        if changed { self.save() } else { Ok(()) }
    }

    /// Puts other content in the place of a stored file, for every entry
    /// that links to it: a PDF made searchable in the place of the scan it
    /// was made of. It is stored under the name the file had, and the file
    /// is deleted from the store; the record of the new one is that of the
    /// old, its folder, name and origin. The stored path of the new file,
    /// and the entries that were changed.
    pub fn replace_file(&mut self, stored: &str, content: &[u8]) -> Result<(String, Vec<Entry>)> {
        self.refresh()?;
        let old_hash = attachments::hash_of_path(stored).unwrap_or_default().to_owned();
        let linked = self.entries.iter().any(|e| e.attachments().iter().any(|f| f == stored));
        let on_disk = attachments::absolute(&self.dir, stored).is_ok_and(|p| p.is_file());
        if !linked && !(on_disk && self.files.get(&old_hash).is_some()) {
            return Err(Error::not_found(stored.to_owned()));
        }
        let name = stored.rsplit('/').next().unwrap_or(stored);
        let new = attachments::store_bytes(&self.dir, content, name)?;
        let mut changed = Vec::new();
        for entry in &mut self.entries {
            let mut files = entry.attachments();
            let Some(at) = files.iter().position(|f| f == stored) else { continue };
            files[at] = new.clone();
            // One that had the new content already has it once.
            let mut seen = HashSet::new();
            files.retain(|f| seen.insert(f.clone()));
            entry.set_attachments(&files);
            entry.modified = now();
            changed.push(entry.clone());
        }
        if new != stored {
            let new_hash = attachments::hash_of_path(&new).unwrap_or_default().to_owned();
            let old = self.files.forget(&old_hash);
            self.files.forget(&new_hash);
            let mut record = old.unwrap_or_else(|| FileRecord {
                name: stored.rsplit('/').next().unwrap_or(stored).to_owned(),
                added: now(),
                ..Default::default()
            });
            record.hash = new_hash;
            record.path = new.clone();
            self.files.insert(record);
            self.files_dirty = true;
        }
        self.save()?;
        if new != stored {
            small::forget(&self.dir, &old_hash);
            if let Err(e) = attachments::delete(&self.dir, stored) {
                tracing::warn!(%e, stored, "could not delete a stored file");
            }
        }
        Ok((new, changed))
    }

    /// The entries that link to content with this hash.
    pub fn entries_with_file_hash(&self, hash: &str) -> Vec<&Entry> {
        self.entries
            .iter()
            .filter(|e| e.attachments().iter().any(|f| attachments::hash_of_path(f) == Some(hash)))
            .collect()
    }

    /// A file of the store as the files view shows it.
    pub fn file_view(&self, hash: &str) -> Option<FileView> {
        let record = self.files.get(hash)?;
        Some(self.view_of(record))
    }

    /// Every file of the store, in the order of the record: those Snippets
    /// holds alone too, which the list shows at the top.
    pub fn file_views(&self) -> Vec<FileView> {
        let mut by_hash: HashMap<&str, Vec<Summary>> = HashMap::new();
        for e in &self.entries {
            for f in e.attachments() {
                if let Some(hash) = attachments::hash_of_path(&f)
                    && let Some(record) = self.files.get(hash)
                {
                    let list = by_hash.entry(record.hash.as_str()).or_default();
                    if !list.iter().any(|s| s.id == e.id) {
                        list.push(e.summary());
                    }
                }
            }
        }
        self.files
            .files()
            .iter()
            .map(|r| FileView::of(&self.dir, r, by_hash.remove(r.hash.as_str()).unwrap_or_default()))
            .collect()
    }

    fn view_of(&self, record: &FileRecord) -> FileView {
        let references = self.entries_with_file_hash(&record.hash).into_iter().map(Entry::summary).collect();
        FileView::of(&self.dir, record, references)
    }

    /// Enters into the record files that were copied into the store by
    /// `files::store_paths`, each in its folder: the folders of `structure`
    /// made where they are not, under `folder`. Nothing is linked to any
    /// entry. A file the record knew already is said to be the same, and
    /// left where it was; where its content had been lost, it has it again.
    pub fn enter_taken(&mut self, taken: &[files::Taken], folder: Option<&str>) -> Result<TakenIn> {
        if let Some(folder) = folder {
            self.files.folder(folder)?;
        }
        let before = self.files.folders().len();
        let mut out = TakenIn::default();
        let mut seen = HashSet::new();
        let mut moved = false;
        for t in taken {
            let Some(hash) = attachments::hash_of_path(&t.stored).map(str::to_owned) else { continue };
            let stored = self.under_its_name(t.stored.clone());
            if self.files.get(&hash).is_some() {
                moved |= self.files.record(&stored, None, None, &now());
            }
            // One the notebook holds alone is new to the library, and is put in its folder.
            let only = self.files.get(&hash).is_some_and(|r| !r.own());
            if (self.files.get(&hash).is_some() && !only) || !seen.insert(hash.clone()) {
                if let Some(view) = self.file_view(&hash)
                    && !out.same.iter().any(|v: &FileView| v.hash == hash)
                {
                    out.same.push(view);
                }
                continue;
            }
            let mut at = folder.map(str::to_owned);
            for name in &t.folders {
                match self.files.folder_named(name, at.as_deref()) {
                    Ok(f) => at = Some(f.id),
                    Err(e) => out.problems.push(format!("{name}: {e}")),
                }
            }
            if only {
                self.files.adopt(&hash, at.as_deref(), Some(&t.origin));
            } else {
                self.files.record(&stored, at.as_deref(), Some(&t.origin), &now());
                self.files.measure(&self.dir, &hash);
            }
            if let Some(view) = self.file_view(&hash) {
                out.files.push(view);
            }
        }
        out.folders = self.files.folders().len() - before;
        if !out.files.is_empty() || out.folders > 0 || moved {
            self.save_files()?;
        }
        Ok(out)
    }

    // ---- collections ----

    pub fn collection_create(&mut self, name: &str, parent: Option<&str>) -> Result<Collection> {
        let c = self.collections.create(name, parent, &now())?;
        self.save_collections()?;
        Ok(c)
    }

    pub fn collection_rename(&mut self, id: &str, name: &str) -> Result<()> {
        self.collections.rename(id, name)?;
        self.save_collections()
    }

    pub fn collection_move(&mut self, id: &str, parent: Option<&str>) -> Result<()> {
        self.collections.move_to(id, parent)?;
        self.save_collections()
    }

    pub fn collection_delete(&mut self, id: &str) -> Result<()> {
        self.collections.delete(id)?;
        self.save_collections()
    }

    pub fn collection_add(&mut self, id: &str, entries: &[String]) -> Result<usize> {
        let known: Vec<String> = entries.iter().filter(|e| self.by_id.contains_key(*e)).cloned().collect();
        let n = self.collections.add_entries(id, &known)?;
        self.save_collections()?;
        Ok(n)
    }

    pub fn collection_remove(&mut self, id: &str, entries: &[String]) -> Result<()> {
        self.collections.remove_entries(id, entries)?;
        self.save_collections()
    }

    // ---- export ----

    /// The entries as a BibLaTeX file for use elsewhere: without the
    /// application's own fields. `ids` of `None` exports everything.
    pub fn export(&self, ids: Option<&[String]>, with_files: bool) -> String {
        self.bib_of(ids, |e| {
            with_files.then(|| {
                e.attachments()
                    .iter()
                    .filter_map(|f| attachments::absolute(&self.dir, f).ok())
                    .map(|p| p.display().to_string())
                    .collect()
            })
        })
    }

    /// The body of `export` and of `export_with_paths` (`export.rs`): the
    /// entries, with the parents they name, each with the `file` field that
    /// `files` gives it, or none where it gives nothing.
    fn bib_of(&self, ids: Option<&[String]>, files: impl Fn(&Entry) -> Option<Vec<String>>) -> String {
        let mut out = String::new();
        let mut wanted: Vec<&Entry> = match ids {
            None => self.entries.iter().collect(),
            Some(ids) => ids.iter().filter_map(|id| self.resolve(id)).collect(),
        };
        // Parents named by crossref must be in the file, and after their children.
        let mut seen: HashSet<String> = wanted.iter().map(|e| e.id.clone()).collect();
        let mut i = 0;
        while i < wanted.len() {
            for field in ["crossref", "xref"] {
                if let Some(parent) = wanted[i].get(field).and_then(|k| self.by_key(k))
                    && seen.insert(parent.id.clone())
                {
                    wanted.push(parent);
                }
            }
            i += 1;
        }
        let (children, parents): (Vec<&Entry>, Vec<&Entry>) =
            wanted.into_iter().partition(|e| e.get("crossref").is_some());
        for e in children.into_iter().chain(parents) {
            match files(e) {
                Some(paths) => {
                    let mut copy = e.clone();
                    copy.set_attachments(&paths);
                    out.push_str(&copy.to_bib(false, true));
                }
                None => out.push_str(&e.to_bib(false, false)),
            }
            out.push('\n');
        }
        out
    }
}

/// Keeps an earlier key in `ids`, so that documents citing it still resolve.
fn remember_key(entry: &mut Entry, old: &str) {
    let old = old.trim();
    if old.is_empty() || old == entry.key {
        return;
    }
    let mut ids: Vec<String> = entry
        .get("ids")
        .map(|v| v.split(',').map(|k| k.trim().to_owned()).filter(|k| !k.is_empty()).collect())
        .unwrap_or_default();
    ids.retain(|k| *k != entry.key);
    if !ids.iter().any(|k| k == old) {
        ids.push(old.to_owned());
    }
    entry.set("ids", ids.join(","));
}

/// An entry as it is read from the library's own file.
fn stored_entry(raw: &RawEntry) -> Entry {
    let draft = Draft::from_raw(raw);
    let mut entry = draft.to_entry();
    // Names are kept as they were written; the draft would have reformatted them.
    for (name, value) in &mut entry.fields {
        if draft.names.contains_key(name)
            && let Some(original) = raw.get(name)
        {
            *value = bib::latex::decode(original);
        }
    }
    entry.id = raw.get(entry::FIELD_ID).unwrap_or("").trim().to_owned();
    entry.added = raw.get(entry::FIELD_ADDED).unwrap_or("").trim().to_owned();
    entry.modified = raw.get(entry::FIELD_MODIFIED).unwrap_or("").trim().to_owned();
    entry.merged = raw
        .get(entry::FIELD_MERGED)
        .map(|v| v.split(',').map(|s| s.trim().to_owned()).filter(|s| !s.is_empty()).collect())
        .unwrap_or_default();
    entry.zotero = raw.get(entry::FIELD_ZOTERO).map(entry::zotero_keys).unwrap_or_default();
    if let Some(files) = raw.get("file") {
        entry.set("file", files.trim());
    }
    entry
}

/// What is wrong with a citation key that was asked for. It has a kind of its
/// own, by which the interface shows it beside the key, in whatever language
/// it is said.
fn key_error(message: String) -> Error {
    Error::Refused { kind: "key", message }
}

/// A note as it is kept. What the user writes as lines are paragraphs to
/// BibLaTeX, which an empty line sets apart: a line break alone is no more
/// than a space there, and would be lost the next time the file is read.
fn tidy_note(text: &str) -> String {
    text.replace("\r\n", "\n")
        .replace('\r', "\n")
        .lines()
        .map(crate::bib::parser::normalise_space)
        .filter(|line| !line.is_empty())
        .collect::<Vec<_>>()
        .join("\n\n")
}

fn held(library: &Mutex<Library>) -> MutexGuard<'_, Library> {
    library.lock().unwrap_or_else(PoisonError::into_inner)
}

/// The bytes of the file of a copy's source, read with the library let go.
fn read_source(path: &Path) -> Result<Vec<u8>> {
    fs::read(path).context(|| tr!("io-reading", path = path))
}

/// The image with this hash edited, kept as a new file of the library
/// beside it: named after it with *edited*, measured, with what
/// it shows in words, made from it whether it is an original or a copy.
/// The same edit made again is the file made before. The image itself is
/// never changed. The library is held only while the file is looked up and
/// while the copy is kept, not while its pixels are worked on. An error
/// where it is larger than an image may be, a drawing, or not changed.
pub fn edited(library: &Mutex<Library>, hash: &str, edit: &figures::Edit) -> Result<FileView> {
    let (_, path) = held(library).copy_source(hash)?;
    let size = fs::metadata(&path).context(|| tr!("io-reading", path = &path))?.len();
    if size > figures::MAX_BYTES {
        return Err(figures::too_large());
    }
    let made = figures::edited(&read_source(&path)?, edit)?;
    held(library).keep_named_copy(hash, made, &tr!("core-pictures-edited"))
}

/// Where the fold of the image with this hash is, in the frame that shows
/// once it is turned and flipped as `edit` says (the plan of the pages of a
/// scan, stage 4): a fraction of its width, and how sure it is. The library
/// is held only while the file is looked up. An error where it is larger
/// than an image may be, a drawing, or no image.
pub fn edit_fold(library: &Mutex<Library>, hash: &str, edit: &figures::Edit) -> Result<figures::fold::Fold> {
    let (_, path) = held(library).copy_source(hash)?;
    let size = fs::metadata(&path).context(|| tr!("io-reading", path = &path))?.len();
    if size > figures::MAX_BYTES {
        return Err(figures::too_large());
    }
    figures::fold::find_edited(&read_source(&path)?, edit)
}

/// How crooked the image with this hash lies, in the frame that shows once
/// it is turned and flipped as `edit` says (the plan of the pages of a scan,
/// stage 7): the turn that straightens it, in tenths of a degree, and how
/// sure it is that there are lines of text to go by. The library is held
/// only while the file is looked up. An error where it is larger than an
/// image may be, a drawing, or no image.
pub fn edit_skew(library: &Mutex<Library>, hash: &str, edit: &figures::Edit) -> Result<figures::skew::Skew> {
    let (_, path) = held(library).copy_source(hash)?;
    let size = fs::metadata(&path).context(|| tr!("io-reading", path = &path))?.len();
    if size > figures::MAX_BYTES {
        return Err(figures::too_large());
    }
    figures::skew::find_edited(&read_source(&path)?, edit)
}

/// The image with this hash edited and split in two along a line, kept as
/// two new files of the library beside it (the plan of the pages of a scan,
/// stage 4), each made from it: named after it with *left* and *right*, by
/// where each lay, and given in the order they are to be read, as `split`
/// says. The other settings of the edit apply to both. The image itself is
/// never changed. The library is held only while the file is looked up and
/// while each copy is kept. An error where it is larger than an image may
/// be, a drawing, or too narrow to be split.
pub fn split_edited(
    library: &Mutex<Library>,
    hash: &str,
    edit: &figures::Edit,
    split: &figures::Split,
) -> Result<[FileView; 2]> {
    let (_, path) = held(library).copy_source(hash)?;
    let size = fs::metadata(&path).context(|| tr!("io-reading", path = &path))?.len();
    if size > figures::MAX_BYTES {
        return Err(figures::too_large());
    }
    let [first, second] = figures::split_in_two(&read_source(&path)?, edit, split)?;
    // The names are those of the sides, and not of the order.
    let (left_word, right_word) = (tr!("core-pictures-left"), tr!("core-pictures-right"));
    let (first_word, second_word) = if split.left_first { (left_word, right_word) } else { (right_word, left_word) };
    let first = held(library).keep_named_copy(hash, first, &first_word)?;
    let second = held(library).keep_named_copy(hash, second, &second_word)?;
    Ok([first, second])
}

/// A smaller copy of the image with this hash, no larger than 4000 pixels
/// on its longer side, kept beside it as an edit is and named with
/// *smaller*: what is offered for an image too large to be edited, so it is
/// read whatever its size. A copy still too large is made once more at half
/// the size, and refused after that. The library is not held meanwhile.
pub fn smaller_copy(library: &Mutex<Library>, hash: &str) -> Result<FileView> {
    let (_, path) = held(library).copy_source(hash)?;
    let bytes = read_source(&path)?;
    let mut made = figures::smaller(&bytes, figures::SMALLER_LONGEST)?;
    if made.0.len() as u64 > figures::MAX_BYTES {
        tracing::info!(hash, "a smaller copy was still too large; made at half the size");
        made = figures::smaller(&bytes, figures::SMALLER_LONGEST / 2)?;
    }
    drop(bytes);
    held(library).keep_named_copy(hash, made, &tr!("core-pictures-smaller"))
}

/// A copy of the image with this hash that shows the same and says nothing
/// of itself (the plan of Snippets, stage 7), kept beside it as an edit is
/// and named with *without metadata*: what a photograph says of where and
/// when it was taken and with what, and what any image says of who made
/// it. The image itself is not changed. One that says nothing already is
/// given back as it is, since the copy would be that file. The library is
/// not held while the copy is made. An error where the image is larger than
/// an image may be, or cannot be read.
pub fn without_details_copy(library: &Mutex<Library>, hash: &str) -> Result<FileView> {
    let (_, path) = held(library).copy_source(hash)?;
    let size = fs::metadata(&path).context(|| tr!("io-reading", path = &path))?.len();
    if size > figures::MAX_BYTES {
        return Err(figures::too_large());
    }
    let made = figures::without_details_copy(&read_source(&path)?)?;
    held(library).keep_named_copy(hash, made, &tr!("core-pictures-without-details"))
}

/// A file of the store, with what the record and the entries say of it.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FileView {
    pub hash: String,
    /// The stored path, as the entries name it.
    pub path: String,
    pub name: String,
    pub kind: FileKind,
    pub size: u64,
    pub exists: bool,
    pub folder: Option<String>,
    pub origin: Option<String>,
    pub added: String,
    /// Of an image, how large it is in its pixels, where that can be told.
    pub width: Option<u32>,
    pub height: Option<u32>,
    /// Of an image, what it shows, in words.
    pub alt: String,
    /// Of a file made from another, to be a figure, by editing or to be
    /// smaller, the hash of that one.
    pub made_from: Option<String>,
    /// Of a PDF, the places marked in it.
    pub bookmarks: Vec<Bookmark>,
    /// The references the file belongs to, in the order of the library.
    pub references: Vec<Summary>,
    /// Whether Snippets holds it: beside the library, or alone, when it
    /// leaves with its last snippet.
    pub snippets: Option<files::Held>,
}

impl FileView {
    fn of(dir: &Path, record: &FileRecord, references: Vec<Summary>) -> Self {
        let meta = attachments::absolute(dir, &record.path).ok().and_then(|p| fs::metadata(p).ok());
        FileView {
            hash: record.hash.clone(),
            path: record.path.clone(),
            name: record.name.clone(),
            kind: record.kind(),
            size: meta.as_ref().map(|m| m.len()).unwrap_or(0),
            exists: meta.is_some_and(|m| m.is_file()),
            folder: record.folder.clone(),
            origin: record.origin.clone(),
            added: record.added.clone(),
            width: record.width,
            height: record.height,
            alt: record.alt.clone(),
            made_from: record.made_from.clone(),
            bookmarks: record.bookmarks.clone(),
            references,
            snippets: record.notebook,
        }
    }
}

/// What came of taking files in.
#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TakenIn {
    /// The files that are new to the library.
    pub files: Vec<FileView>,
    /// Those it had already, left where they were.
    pub same: Vec<FileView>,
    /// How many folders were made.
    pub folders: usize,
    pub problems: Vec<String>,
}

/// What came of naming files by their references.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Named {
    /// The hashes of the files whose names changed, in the order asked.
    pub changed: Vec<String>,
    /// How many of those asked kept their names for want of a reference
    /// that gives one.
    pub kept: usize,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn what_the_user_writes_about_a_work() {
        let tmp = tempfile::tempdir().unwrap();
        let mut lib = Library::open_at(&tmp.path().join("library")).unwrap();
        let e = lib
            .add(
                &draft_from_source(
                    "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}",
                )
                .unwrap(),
            )
            .unwrap();
        assert!(!e.summary().has_note);

        let note = "On mênis & kleos: 100% of chapter 5 {sic}.  \r\n\r\n\r\nRead again: “best” is a title, not praise.\nCf. #12 in my notebook_2.\n";
        let e = lib.set_note(&e.id, note).unwrap();
        assert!(e.summary().has_note);
        let kept = "On mênis & kleos: 100% of chapter 5 {sic}.\n\nRead again: “best” is a title, not praise.\n\nCf. #12 in my notebook_2.";
        assert_eq!(Draft::from_entry(&e).get("annotation"), Some(kept));
        assert_eq!(e.key, "nagy1979");
        assert_eq!(e.get("title"), Some("The Best of the Achaeans"));

        // As it is read from the file again, by this application or another.
        let again = Library::open_at(&tmp.path().join("library")).unwrap();
        assert_eq!(Draft::from_entry(again.require(&e.id).unwrap()).get("annotation"), Some(kept));
        assert!(again.summaries().iter().any(|s| s.id == e.id && s.has_note));
        assert!(again.summaries()[0].search.contains("kleos"), "a note is found by what it says");

        let e = lib.set_note(&e.id, "  \n ").unwrap();
        assert!(!e.summary().has_note);
        assert!(!lib.source(&e.id).unwrap().contains("annotation"));
        assert!(lib.set_note("nothing", "x").is_err());
    }

    fn draft(src: &str) -> Draft {
        draft_from_source(src).unwrap()
    }

    fn library() -> (tempfile::TempDir, Library) {
        let tmp = tempfile::tempdir().unwrap();
        let lib = Library::open_at(&tmp.path().join("library")).unwrap();
        (tmp, lib)
    }

    #[test]
    fn add_reopen_update_remove() {
        let (tmp, mut lib) = library();
        let a = lib
            .add(&draft("@book{, author={Nagy, Gregory}, title={The Best of the {Achaeans}}, date={1979}, publisher={Johns Hopkins & Sons}}"))
            .unwrap();
        assert_eq!(a.key, "nagy1979");
        let b = lib.add(&draft("@book{, author={Nagy, Gregory}, title={Another}, date={1979}}")).unwrap();
        assert_eq!(b.key, "nagy1979a");
        // What is wrong with a key has a kind of its own, by which the
        // interface shows it beside the key in any language.
        let taken = lib.add(&draft("@book{nagy1979, title={Clash}}")).unwrap_err();
        assert_eq!(taken.kind(), "key");
        assert_eq!(taken.to_string(), "The citation key “nagy1979” is already in use.");
        let spaced = lib.add(&draft("@book{bad key, title={Clash}}")).unwrap_err();
        assert_eq!(spaced.kind(), "key");
        assert_eq!(spaced.to_string(), "A citation key may hold letters, digits and - _ : . only. Try “bad_key”.");

        let text = fs::read_to_string(lib.file()).unwrap();
        assert!(text.contains("Johns Hopkins \\& Sons"));
        assert!(text.contains("glaukopis-id"));

        let reopened = Library::open_at(&tmp.path().join("library")).unwrap();
        assert_eq!(reopened.len(), 2);
        let again = reopened.get(&a.id).unwrap();
        assert_eq!(again.get("publisher"), Some("Johns Hopkins & Sons"));
        assert_eq!(again.get("title"), Some("The Best of the {Achaeans}"));
        assert_eq!(again.added, a.added);

        let mut d = Draft::from_entry(&a);
        d.key = "nagy:best".into();
        d.fields.insert("edition".into(), "2".into());
        let updated = lib.update(&a.id, &d).unwrap();
        assert_eq!(updated.key, "nagy:best");
        assert_eq!(updated.get("ids"), Some("nagy1979"));
        assert_eq!(lib.by_key("nagy1979").unwrap().id, a.id);

        assert_eq!(lib.remove(&[a.id.clone(), "nonsense".into()], false).unwrap(), 1);
        assert!(lib.get(&a.id).is_none());
        assert_eq!(lib.len(), 1);
    }

    #[test]
    fn entries_added_by_hand_are_adopted() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("library");
        fs::create_dir_all(&dir).unwrap();
        fs::write(
            dir.join("library.bib"),
            "@article{same, title={One}, journal={J}, year={2001}}\n@article{same, title={Two}}\n@book{bad key!, title={Three}}\n",
        )
        .unwrap();
        let lib = Library::open_at(&dir).unwrap();
        assert_eq!(lib.len(), 3);
        let keys: Vec<&str> = lib.entries().iter().map(|e| e.key.as_str()).collect();
        assert_eq!(keys, vec!["same", "same2", "bad_key"]);
        assert!(lib.entries().iter().all(|e| e.id.len() == 36 && !e.added.is_empty()));
        assert_eq!(lib.entries()[0].get("journaltitle"), Some("J"));
        assert_eq!(lib.entries()[0].get("date"), Some("2001"));
        // Adopting wrote the ids back.
        assert!(fs::read_to_string(dir.join("library.bib")).unwrap().contains("glaukopis-id"));
        assert!(dir.join("library.bib.bak").exists());
    }

    #[test]
    fn changes_from_outside_are_seen() {
        let (_tmp, mut lib) = library();
        lib.add(&draft("@book{a, title={A}}")).unwrap();
        let mut text = fs::read_to_string(lib.file()).unwrap();
        text.push_str("\n@book{b, title={B, added by hand}}\n");
        fs::write(lib.file(), text).unwrap();
        assert!(lib.refresh().unwrap());
        assert_eq!(lib.len(), 2);
        assert!(!lib.refresh().unwrap());
        // A change made now is applied on top of what was read.
        lib.add(&draft("@book{c, title={C}}")).unwrap();
        assert_eq!(lib.len(), 3);
        assert!(lib.take_reread() && !lib.take_reread(), "the interface is told once");

        // What a change of one entry reads first is told to the interface as well.
        let mut text = fs::read_to_string(lib.file()).unwrap();
        text.push_str("\n@book{d, title={D, added by hand}}\n");
        fs::write(lib.file(), text).unwrap();
        lib.add(&draft("@book{e, title={E}}")).unwrap();
        assert_eq!(lib.len(), 5);
        assert!(lib.take_reread());
    }

    #[test]
    fn what_cannot_be_read_is_not_lost_when_the_file_is_written() {
        let (_tmp, mut lib) = library();
        lib.add(&draft("@book{a, title={A}}")).unwrap();
        let mut text = fs::read_to_string(lib.file()).unwrap();
        text.push_str(
            "\n@string{hup = {Harvard University Press}}\n@comment{jabref-meta: databaseType:biblatex;}\n\
             @book{b, title={B}, publisher = hup}\n@book{broken, title={Its brace is never closed\n\
             @book{c, title={C}}\n",
        );
        fs::write(lib.file(), text).unwrap();
        assert!(lib.refresh().unwrap());
        assert_eq!(lib.len(), 3, "a, b and c are read; the broken one is not");
        assert_eq!(lib.warnings.len(), 1);

        // Reading adopted b and c, and so wrote the file again; a change writes it once more.
        lib.add(&draft("@book{d, title={D}}")).unwrap();
        let written = fs::read_to_string(lib.file()).unwrap();
        assert!(written.contains("@book{broken, title={Its brace is never closed"), "{written}");
        assert!(written.contains("@string{hup = {Harvard University Press}}"));
        assert!(written.contains("@comment{jabref-meta: databaseType:biblatex;}"));

        // Read again, it is the same, and writing it again adds nothing.
        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.len(), 4);
        assert_eq!(reopened.warnings.len(), 1);
        let b = reopened.entries().iter().find(|e| e.key == "b").unwrap();
        assert_eq!(b.get("publisher"), Some("Harvard University Press"));
        lib.add(&draft("@book{e, title={E}}")).unwrap();
        let again = fs::read_to_string(lib.file()).unwrap();
        assert_eq!(again.matches("@book{broken").count(), 1);
        assert_eq!(again.matches("@string{hup").count(), 1);
        assert_eq!(again.matches("could not be read by Glaukopis").count(), 1);
    }

    fn aside_in(dir: &Path, name: &str) -> Vec<PathBuf> {
        fs::read_dir(dir)
            .unwrap()
            .flatten()
            .filter(|e| e.file_name().to_string_lossy().starts_with(&format!("{name}.broken-")))
            .map(|e| e.path())
            .collect()
    }

    #[test]
    fn side_files_that_cannot_be_read_are_set_aside_and_the_library_opens() {
        let (_tmp, mut lib) = library();
        lib.add(&draft("@book{a, title={A}}")).unwrap();
        let dir = lib.dir().to_owned();
        fs::write(dir.join("collections.json"), "{ \"collections\": [ {").unwrap();
        fs::write(dir.join("files.json"), "[ not a record").unwrap();
        let reopened = Library::open_at(&dir).unwrap();
        assert_eq!(reopened.len(), 1);
        assert!(reopened.collections.list.is_empty());
        assert_eq!(reopened.warnings.len(), 2, "{:?}", reopened.warnings);
        let collections = aside_in(&dir, "collections.json");
        assert_eq!(collections.len(), 1);
        assert_eq!(fs::read_to_string(&collections[0]).unwrap(), "{ \"collections\": [ {");
        assert_eq!(aside_in(&dir, "files.json").len(), 1);
        assert!(reopened.warnings.iter().any(|w| w.contains("collections.json.broken-")));
    }

    #[test]
    fn a_file_not_there_when_it_was_read_is_said_once_and_a_library_emptied_by_the_writer_is_not() {
        use elsewhere::Missing;
        let (tmp, mut lib) = library();
        // A library never written to has none of its three files.
        assert_eq!(lib.take_missing(), Missing { references: true, collections: true, files: true });
        assert_eq!(lib.take_missing(), Missing::default(), "said once");

        // Something of each kind, and each taken out again: emptied by the writer.
        let work = lib.add(&draft("@book{w, title={A Work}}")).unwrap();
        let shelf = lib.collection_create("Shelf", None).unwrap();
        let source = tmp.path().join("scan.pdf");
        fs::write(&source, b"%PDF the scan").unwrap();
        lib.attach(&work.id, &source).unwrap();
        let hash = attachments::hash_bytes(b"%PDF the scan");
        let dir = lib.dir().to_owned();
        let three = ["library.bib", "collections.json", files::FILE];
        let before: Vec<Vec<u8>> = three.iter().map(|name| fs::read(dir.join(name)).unwrap()).collect();
        lib.remove_file(&hash).unwrap();
        lib.collection_delete(&shelf.id).unwrap();
        lib.remove(std::slice::from_ref(&work.id), false).unwrap();
        for (name, before) in three.iter().zip(&before) {
            let now = fs::read(dir.join(name)).unwrap_or_else(|_| panic!("{name} is written, not removed"));
            assert_ne!(&now, before, "{name} is written when its last thing is taken out");
        }
        let mut emptied = Library::open_at(&dir).unwrap();
        assert!(emptied.is_empty() && emptied.collections.list.is_empty() && emptied.files.files().is_empty());
        assert_eq!(emptied.take_missing(), Missing::default(), "emptied by the writer, it reads as emptied");

        // Each lost by itself: read as holding nothing, and said to have been missing.
        let lost = [
            Missing { references: true, ..Default::default() },
            Missing { collections: true, ..Default::default() },
            Missing { files: true, ..Default::default() },
        ];
        for (name, missing) in three.iter().zip(lost) {
            let kept = fs::read(dir.join(name)).unwrap();
            fs::remove_file(dir.join(name)).unwrap();
            let mut again = Library::open_at(&dir).unwrap();
            assert_eq!(again.take_missing(), missing, "{name}");
            assert_eq!(again.take_missing(), Missing::default(), "said once");
            fs::write(dir.join(name), kept).unwrap();
        }

        // The library's file lost while the library is open is missed when it is next looked at.
        let mut open = Library::open_at(&dir).unwrap();
        open.add(&draft("@book{again, title={Again}}")).unwrap();
        assert_eq!(open.take_missing(), Missing::default());
        fs::remove_file(open.file()).unwrap();
        assert!(open.refresh().unwrap());
        assert!(open.is_empty(), "it reads as a library that holds nothing");
        assert_eq!(open.take_missing(), Missing { references: true, ..Default::default() });
    }

    #[test]
    fn a_library_file_not_in_utf8_is_kept_as_it_was_and_said_to_be() {
        let (_tmp, mut lib) = library();
        lib.add(&draft("@book{a, title={A}}")).unwrap();
        let mut bytes = fs::read(lib.file()).unwrap();
        // "Müller", as an editor that saves in Latin-1 writes it.
        bytes.extend_from_slice(b"\n@book{b, author = {M\xfcller, Hans}, title={B}}\n");
        fs::write(lib.file(), &bytes).unwrap();
        assert!(lib.refresh().unwrap());
        assert_eq!(lib.len(), 2);
        assert!(lib.warnings.iter().any(|w| w.contains("UTF-8")), "{:?}", lib.warnings);
        let kept = aside_in(lib.dir(), "library.bib");
        assert_eq!(kept.len(), 1);
        assert_eq!(fs::read(&kept[0]).unwrap(), bytes);
    }

    #[test]
    fn a_library_without_anything_amiss_is_written_as_before() {
        let (_tmp, mut lib) = library();
        lib.add(&draft("@book{a, title={A}}")).unwrap();
        let written = fs::read_to_string(lib.file()).unwrap();
        assert!(!written.contains("could not be read"));
        assert!(written.starts_with(HEADER));
        assert!(written[HEADER.len()..].starts_with("@book{a,"), "{written}");
    }

    #[test]
    fn what_duplicates_are_found_by_follows_the_library() {
        let (_tmp, mut lib) = library();
        lib.add(&draft("@book{a, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}")).unwrap();
        let later = draft("@book{b, author={Lord, Albert}, title={The Singer of Tales}, date={1960}}");
        let print = crate::duplicates::fingerprint(&later.to_entry());
        assert!(lib.duplicates_index().find(&print, None).is_empty());
        // A copy is the library as it was.
        let copy = lib.clone();
        lib.add(&later).unwrap();
        assert_eq!(lib.duplicates_index().find(&print, None).len(), 1, "made again after the change");
        assert!(copy.duplicates_index().find(&print, None).is_empty());
        assert_eq!((copy.len(), lib.len()), (1, 2));
    }

    #[test]
    fn a_file_is_stored_without_the_library_and_linked_after() {
        let (tmp, mut lib) = library();
        let e = lib.add(&draft("@book{a, author={Nagy, Gregory}, title={Homeric Questions}, date={1996}}")).unwrap();
        let source = tmp.path().join("questions.pdf");
        fs::write(&source, b"%PDF-1.4 Homeric").unwrap();
        let (name, dir) = lib.file_name_of(&e.id).unwrap();
        assert_eq!(name, "Nagy 1996 - Homeric Questions");
        let stored = attachments::store_file(&dir, &source, &name).unwrap();
        let linked = lib.attach_stored(&e.id, &stored, None).unwrap();
        assert_eq!(linked.attachments(), [stored]);
    }

    #[test]
    fn keys_are_known_by_the_library_as_entries_come_and_change() {
        let (_tmp, mut lib) = library();
        let a = lib.add(&draft("@book{nagy1979, author={Nagy, Gregory}, title={A}, date={1979}}")).unwrap();
        assert_eq!(lib.by_key("NAGY1979").unwrap().id, a.id);
        // An import that brings the same key twice gives the second another.
        let added = lib
            .add_many(&[
                draft("@book{nagy1979, title={B}, date={1979}}"),
                draft("@book{nagy1979, title={C}, date={1979}}"),
            ])
            .unwrap();
        let keys: Vec<&str> = added.iter().map(|e| e.key.as_str()).collect();
        assert_eq!(keys, ["nagy1979a", "nagy1979b"]);
        assert_eq!(lib.by_key("nagy1979b").unwrap().id, added[1].id);
        // A key given up is still known, as one the entry had.
        let mut changed = Draft::from_entry(&a);
        changed.key = "nagy-best".into();
        lib.update(&a.id, &changed).unwrap();
        assert_eq!(lib.by_key("nagy-best").unwrap().id, a.id);
        assert_eq!(lib.by_key("nagy1979").unwrap().id, a.id, "the earlier key");
        // And no longer taken: a new entry may have it.
        assert_eq!(lib.suggest_key(&draft("@book{x, author={Nagy, G.}, title={D}, date={1979}}"), None), "nagy1979");
        // The entry changed has its own key free for itself.
        assert_eq!(lib.suggest_key(&Draft::from_entry(lib.get(&a.id).unwrap()), Some(&a.id)), "nagy1979");
    }

    #[test]
    #[ignore = "a measure, to be run in release: cargo test --release -p glaukopis-core -- --ignored many_added"]
    fn many_added() {
        let (_tmp, mut lib) = library();
        let make = |from: usize, count: usize| -> Vec<Draft> {
            (from..from + count)
                .map(|i| {
                    draft(&format!(
                        "@book{{k, author={{Family{}, A.}}, title={{Title {i}}}, date={{{}}}}}",
                        i % 50,
                        1950 + i % 50
                    ))
                })
                .collect()
        };
        lib.add_many(&make(0, 20_000)).unwrap();
        let began = std::time::Instant::now();
        lib.add_many(&make(20_000, 1_000)).unwrap();
        eprintln!("1000 added to 20000 in {:?}", began.elapsed());
        let keys: Vec<String> = lib.entries().iter().step_by(21).map(|e| e.key.clone()).collect();
        let began = std::time::Instant::now();
        for key in &keys {
            assert!(lib.by_key(key).is_some());
        }
        eprintln!("1000 keys looked up in {:?}", began.elapsed());
    }

    #[test]
    fn names_survive_storage_unchanged() {
        let (tmp, mut lib) = library();
        let e = lib
            .add(&draft(r#"@book{x, author={van Beethoven, Ludwig and {British Museum} and King, Jr., Martin Luther}, title={T}}"#))
            .unwrap();
        let reopened = Library::open_at(&tmp.path().join("library")).unwrap();
        assert_eq!(
            reopened.get(&e.id).unwrap().get("author"),
            Some("van Beethoven, Ludwig and {British Museum} and King, Jr., Martin Luther")
        );
    }

    /// The disk that the library lies on falls out for a moment and comes back as it was.
    #[test]
    fn a_file_that_cannot_be_read_for_a_moment_empties_nothing() {
        let (_tmp, mut lib) = library();
        for n in 1..=3 {
            lib.add(&draft(&format!("@book{{b{n}, title={{Book {n}}}, date={{199{n}}}}}"))).unwrap();
        }
        let there = lib.file().to_owned();
        let away = there.with_file_name("away.bib");
        fs::rename(&there, &away).unwrap();
        fs::create_dir(&there).unwrap();
        assert!(lib.refresh().is_err());
        assert_eq!(lib.len(), 3, "what was read before stands");
        assert!(lib.add(&draft("@book{b4, title={Book 4}, date={1994}}")).is_err(), "nothing is written meanwhile");

        fs::remove_dir(&there).unwrap();
        fs::rename(&away, &there).unwrap();
        lib.add(&draft("@book{b4, title={Book 4}, date={1994}}")).unwrap();
        assert_eq!(Library::open_at(lib.dir()).unwrap().len(), 4);
    }

    /// The content of a file is gone from the store, and the record knows of it still.
    #[test]
    fn a_file_that_was_lost_is_there_again_as_it_is_taken_in_again() {
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let lose = |lib: &Library, hash: &str| {
            attachments::delete(lib.dir(), &lib.files.get(hash).unwrap().path).unwrap();
            assert!(!lib.file_view(hash).unwrap().exists);
        };
        let take_in = |lib: &mut Library, name: &str| {
            let path = tmp.path().join(name);
            fs::write(&path, b"%PDF the same").unwrap();
            let (taken, _) = files::store_paths(lib.dir(), &[path], false, &mut |_, _, _| {}, &AtomicBool::new(false));
            lib.enter_taken(&taken, None).unwrap()
        };

        // An image, pasted again; and one that comes again with a document.
        let png = &figures::fixtures::PNG[..];
        let hash = lib.add_image("vase.png", png, None, None).unwrap().0.hash;
        lose(&lib, &hash);
        assert!(lib.add_image("another name.png", png, None, None).unwrap().0.exists);
        lose(&lib, &hash);
        let image = figures::Image { hash: hash.clone(), name: "vase.png".into(), ..Default::default() };
        assert!(!lib.keep_image(&image, png).unwrap(), "it is not new");
        assert!(lib.file_view(&hash).unwrap().exists);

        // A file that a reference has, taken in under another name: the reference has it again too.
        let e = lib.add(&draft("@book{nagy1979, author={Nagy, G.}, title={Best}, date={1979}}")).unwrap();
        let one = take_in(&mut lib, "one.pdf").files.remove(0);
        lib.attach_stored(&e.id, &one.path, None).unwrap();
        lose(&lib, &one.hash);
        take_in(&mut lib, "two.pdf");
        assert!(lib.file_view(&one.hash).unwrap().exists);
        assert!(lib.attachments_of(&e.id).unwrap()[0].exists);
        assert!(Library::open_at(lib.dir()).unwrap().file_view(&one.hash).unwrap().exists);
    }

    #[test]
    fn a_chapter_keeps_what_it_has_from_its_book_where_the_book_is_removed() {
        let (_tmp, mut lib) = library();
        let add = |lib: &mut Library, bib: &str| lib.add(&draft(bib)).unwrap().id;
        let set = add(&mut lib, "@mvcollection{set, title={Companions}, publisher={Cambridge University Press}}");
        let book = add(
            &mut lib,
            "@collection{fowler2004, editor={Fowler, Robert}, title={The Cambridge Companion to Homer}, \
             date={2004}, annotation={Mine}, crossref={set}}",
        );
        let chapter = add(
            &mut lib,
            "@incollection{foley2004, author={Foley, John Miles}, title={Epic as Genre}, crossref={Fowler2004}}",
        );
        let own =
            add(&mut lib, "@incollection{own, title={Own}, date={2010}, booktitle={Other}, crossref={fowler2004}}");
        let said = |lib: &Library, id: &str, names: &[&str]| -> Vec<Option<String>> {
            names.iter().map(|name| lib.get(id).unwrap().get(name).map(str::to_owned)).collect()
        };
        let some = |of: &[&str]| of.iter().map(|s| (!s.is_empty()).then(|| s.to_string())).collect::<Vec<_>>();

        // The book goes, and later the set that it was in.
        lib.remove(&[book], false).unwrap();
        let names = ["title", "booktitle", "maintitle", "editor", "date", "publisher", "annotation", "crossref"];
        let has = ["Epic as Genre", "The Cambridge Companion to Homer", "Companions", "Fowler, Robert", "2004"];
        assert_eq!(
            said(&lib, &chapter, &names),
            some(&[&has[..], &["Cambridge University Press", "", ""][..]].concat())
        );
        // What it says itself stays as it is.
        assert_eq!(said(&lib, &own, &["booktitle", "date", "editor"]), some(&["Other", "2010", "Fowler, Robert"]));
        lib.remove(&[set], false).unwrap();
        assert_eq!(lib.get(&chapter).unwrap().get("maintitle"), Some("Companions"));
        // As it is written, too.
        let read = Library::open_at(lib.dir()).unwrap();
        assert_eq!(read.get(&chapter).unwrap().get("booktitle"), Some("The Cambridge Companion to Homer"));
        // Two that say they are in one another.
        let (a, b) = (
            add(&mut lib, "@book{a, title={A}, crossref={b}}"),
            add(&mut lib, "@book{b, title={B}, crossref={a}, date={1}}"),
        );
        lib.remove(&[b], false).unwrap();
        assert_eq!(said(&lib, &a, &["title", "date", "crossref"]), some(&["A", "1", ""]));
    }

    #[test]
    fn a_document_keeps_a_work_with_what_it_has_from_its_book_by_the_id_it_cites_it_by() {
        let (_tmp, mut lib) = library();
        let add = |lib: &mut Library, bib: &str| lib.add(&draft(bib)).unwrap();
        let chapter = add(&mut lib, "@incollection{foley2004, title={Epic as Genre}, crossref={fowler2004}}");
        let twin = add(&mut lib, "@incollection{foley, title={Epic as genre}}");
        lib.merge(&chapter.id, &twin.id, &Draft::from_entry(&chapter)).unwrap();
        let book = add(&mut lib, "@collection{fowler2004, title={The Cambridge Companion to Homer}, date={2004}}");
        let newer = "2999-01-01T00:00:00Z";
        lib.change_added(&book.id, |book| book.modified = newer.into());
        let kept = lib.kept(&[chapter.id.clone(), twin.id.clone(), "gone".into()]);
        assert_eq!(kept.iter().map(|k| k.id.as_str()).collect::<Vec<_>>(), [&chapter.id, &twin.id]);
        for of in &kept {
            assert_eq!(of.fields.get("booktitle").map(String::as_str), Some("The Cambridge Companion to Homer"));
            assert_eq!((of.summary.year.as_str(), of.fields.contains_key("crossref")), ("2004", false));
            // It is as new as the book, so that it takes the place of a copy from before the book was changed.
            assert_eq!(of.modified, newer);
        }
        // In the library the chapter still names the book.
        assert_eq!(lib.get(&chapter.id).unwrap().get("crossref"), Some("fowler2004"));
    }

    #[test]
    fn a_chapter_that_is_merged_keeps_the_book_that_either_of_the_two_names() {
        let (_tmp, mut lib) = library();
        let book =
            lib.add(&draft("@collection{fowler2004, title={The Cambridge Companion to Homer}, date={2004}}")).unwrap();
        let made = lib.add(&draft("@incollection{dowden, author={Dowden, Ken}, title={The Epic Tradition}}")).unwrap();
        let imported = lib
            .add(&draft(
                "@incollection{dowden2004, author={Dowden, Ken}, title={The Epic Tradition}, crossref={fowler2004}}",
            ))
            .unwrap();
        let (filled, _) = crate::import::fill_missing(&made, &Draft::from_entry(&imported));
        assert_eq!(lib.merge(&made.id, &imported.id, &filled).unwrap().get("crossref"), Some("fowler2004"));

        // One that has a book keeps its own; and a chapter merged into the book itself is in no book.
        let other = lib.add(&draft("@incollection{other, title={The Epic Tradition}, crossref={else}}")).unwrap();
        let of = |lib: &Library, id: &str| Draft::from_entry(lib.require(id).unwrap());
        let draft_of = of(&lib, &made.id);
        assert_eq!(lib.merge(&made.id, &other.id, &draft_of).unwrap().get("crossref"), Some("fowler2004"));
        let draft_of = of(&lib, &book.id);
        assert_eq!(lib.merge(&book.id, &made.id, &draft_of).unwrap().get("crossref"), None);
    }

    #[test]
    fn merging() {
        let (_tmp, mut lib) = library();
        let a = lib.add(&draft("@book{nagy1979, author={Nagy, G.}, title={Best}, date={1979}}")).unwrap();
        let b = lib
            .add(&draft("@book{Nagy:1979, author={Nagy, Gregory}, title={The Best}, date={1979}, isbn={123}}"))
            .unwrap();
        let c = lib.collection_create("Homer", None).unwrap();
        lib.collection_add(&c.id, std::slice::from_ref(&b.id)).unwrap();

        let mut merged = Draft::from_entry(&a);
        merged.fields.insert("isbn".into(), "123".into());
        let kept = lib.merge(&a.id, &b.id, &merged).unwrap();

        assert_eq!(lib.len(), 1);
        assert_eq!(kept.get("isbn"), Some("123"));
        assert_eq!(kept.get("ids"), Some("Nagy:1979"));
        assert_eq!(kept.merged, vec![b.id.clone()]);
        assert_eq!(lib.resolve(&b.id).unwrap().id, a.id);
        assert_eq!(lib.collections.get(&c.id).unwrap().entries, vec![a.id.clone()]);

        // The trail survives a restart.
        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.resolve(&b.id).unwrap().id, a.id);
    }

    #[test]
    fn a_merge_that_is_refused_keeps_both_entries() {
        let (_tmp, mut lib) = library();
        let a = lib.add(&draft("@book{nagy1979, author={Nagy, G.}, title={Best}, date={1979}}")).unwrap();
        let b = lib.add(&draft("@book{Nagy:1979, author={Nagy, Gregory}, title={The Best}, date={1979}}")).unwrap();
        let c = lib.add(&draft("@book{taken, author={Other, A.}, title={Else}, date={2000}}")).unwrap();

        // The key asked for is the third entry's: the merge is refused.
        let mut merged = Draft::from_entry(&a);
        merged.key = "taken".into();
        assert!(lib.merge(&a.id, &b.id, &merged).is_err());
        assert_eq!(lib.len(), 3);
        assert_eq!(lib.require(&b.id).unwrap().key, "Nagy:1979");

        // A type that is none is refused as well, and loses nothing.
        let mut merged = Draft::from_entry(&a);
        merged.entry_type = "comment".into();
        assert!(lib.merge(&a.id, &b.id, &merged).is_err());
        assert_eq!(lib.len(), 3);

        // The next save, of anything, writes all three.
        lib.set_note(&c.id, "a note").unwrap();
        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.len(), 3);
        assert!(reopened.require(&b.id).is_ok());
        assert!(reopened.require(&a.id).unwrap().merged.is_empty());
    }

    #[test]
    fn an_import_that_fails_adds_nothing() {
        let (_tmp, mut lib) = library();
        let kept = lib.add(&draft("@book{kept, title={Kept}, date={1990}}")).unwrap();
        let mut bad = draft("@book{bad, title={Bad}, date={1991}}");
        bad.entry_type = "comment".into();
        let drafts = vec![
            draft("@book{first, title={First}, date={1992}}"),
            draft("@book{second, title={Second}, date={1993}}"),
            bad,
        ];
        assert!(lib.add_many(&drafts).is_err());
        assert_eq!(lib.len(), 1);
        assert_eq!(lib.summaries().len(), 1);
        assert!(lib.by_key("first").is_none());

        lib.set_note(&kept.id, "a note").unwrap();
        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.len(), 1, "what an import that failed began is not written");
    }

    #[test]
    fn what_an_entry_is_in_zotero_is_kept_and_not_shown() {
        let (_tmp, mut lib) = library();
        let mut d = draft("@book{nagy1979, author={Nagy, G.}, title={Best}, date={1979}}");
        d.fields.insert(entry::FIELD_ZOTERO.into(), "abcd2345".into());
        let a = lib.add(&d).unwrap();
        assert_eq!(a.zotero, vec!["ABCD2345"]);
        assert_eq!(a.get(entry::FIELD_ZOTERO), None);
        assert!(fs::read_to_string(lib.file()).unwrap().contains("glaukopis-zotero = {ABCD2345}"));

        // Not in the form, not in the source, not in what is exported.
        assert!(!a.view().fields.contains_key(entry::FIELD_ZOTERO));
        assert!(!lib.source(&a.id).unwrap().contains("glaukopis"));
        assert!(!lib.export(None, true).contains("glaukopis"));

        // What the form hands back does not say it, and does not take it away.
        let mut changed = Draft::from_entry(&a);
        changed.fields.insert("edition".into(), "2".into());
        assert_eq!(lib.update(&a.id, &changed).unwrap().zotero, vec!["ABCD2345"]);
        let source = lib.source(&a.id).unwrap().replace("{Best}", "{The Best}");
        assert_eq!(lib.update_from_source(&a.id, &source).unwrap().zotero, vec!["ABCD2345"]);

        // When entries are merged, the keys of both are kept.
        let mut d = draft("@book{nagy1979b, author={Nagy, Gregory}, title={The Best}, date={1979}}");
        d.fields.insert(entry::FIELD_ZOTERO.into(), "WXYZ6789".into());
        let b = lib.add(&d).unwrap();
        let kept = lib.merge(&a.id, &b.id, &Draft::from_entry(lib.require(&a.id).unwrap())).unwrap();
        assert_eq!(kept.zotero, vec!["ABCD2345", "WXYZ6789"]);

        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.require(&a.id).unwrap().zotero, vec!["ABCD2345", "WXYZ6789"]);
    }

    #[test]
    fn attaching_and_detaching() {
        let (tmp, mut lib) = library();
        let a = lib.add(&draft("@book{a, author={Nagy, G.}, title={Best: of}, date={1979}}")).unwrap();
        let b = lib.add(&draft("@book{b, title={B}}")).unwrap();
        let pdf = tmp.path().join("x.pdf");
        fs::write(&pdf, b"%PDF one").unwrap();

        let a2 = lib.attach(&a.id, &pdf).unwrap();
        let stored = a2.attachments()[0].clone();
        assert!(stored.ends_with("/Nagy 1979 - Best of.pdf"), "{stored}");
        // Attaching again changes nothing.
        assert_eq!(lib.attach(&a.id, &pdf).unwrap().attachments().len(), 1);
        // The same file on a second entry is the same stored file.
        assert_eq!(lib.attach(&b.id, &pdf).unwrap().attachments(), vec![stored.clone()]);
        let hash = attachments::hash_of_path(&stored).unwrap().to_owned();
        assert_eq!(lib.entries_with_file_hash(&hash).len(), 2);

        lib.detach(&a.id, &stored).unwrap();
        assert!(lib.attachment_path(&stored).unwrap().exists(), "still used by b");
        lib.remove(std::slice::from_ref(&b.id), false).unwrap();
        assert!(lib.attachment_path(&stored).unwrap().exists(), "a file stays when its references go");
        let view = lib.file_view(&hash).unwrap();
        assert!(view.references.is_empty(), "it belongs to none");
        assert_eq!(view.kind, FileKind::Pdf);
        assert_eq!(view.origin.as_deref(), Some(pdf.display().to_string().as_str()));

        // An update from the form does not lose attachments.
        let a3 = lib.attach(&a.id, &pdf).unwrap();
        let d = Draft::from_entry(&a3);
        assert!(!d.fields.contains_key("file"));
        assert_eq!(lib.update(&a.id, &d).unwrap().attachments().len(), 1);
    }

    #[test]
    fn every_file_taken_from_a_reference_at_once_stays_in_the_library() {
        let (tmp, mut lib) = library();
        let a = lib.add(&draft("@book{a, author={Nagy, G.}, title={Best}, date={1979}}")).unwrap();
        let mut hashes = Vec::new();
        for (name, bytes) in [("x.pdf", b"%PDF one" as &[u8]), ("y.pdf", b"%PDF two"), ("z.pdf", b"%PDF three")] {
            let path = tmp.path().join(name);
            fs::write(&path, bytes).unwrap();
            let stored = lib.attach(&a.id, &path).unwrap().attachments().last().unwrap().clone();
            hashes.push((attachments::hash_of_path(&stored).unwrap().to_owned(), stored));
        }
        let before = lib.require(&a.id).unwrap().modified.clone();
        std::thread::sleep(std::time::Duration::from_millis(1100));
        let after = lib.detach_all(&a.id).unwrap();
        assert!(after.attachments().is_empty());
        assert_ne!(after.modified, before, "the reference was changed");
        let reopened = Library::open_at(lib.dir()).unwrap();
        assert!(reopened.require(&a.id).unwrap().attachments().is_empty(), "and saved");
        for (hash, stored) in &hashes {
            assert!(lib.attachment_path(stored).unwrap().exists(), "the file stays on the disk");
            let view = lib.file_view(hash).unwrap();
            assert!(view.references.is_empty(), "known to the record, unassigned");
        }
        // A reference without files is left as it is.
        assert_eq!(lib.detach_all(&a.id).unwrap().modified, after.modified);
    }

    #[test]
    fn a_file_not_given_to_its_reference_is_named_in_the_problem() {
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let desk = tmp.path().join("desk");
        fs::create_dir_all(&desk).unwrap();
        fs::write(desk.join("Nagy 1979.pdf"), b"%PDF nagy").unwrap();
        fs::write(desk.join("West 1988.pdf"), b"%PDF west").unwrap();
        let stop = AtomicBool::new(false);
        let (taken, _) = files::store_paths(lib.dir(), std::slice::from_ref(&desk), true, &mut |_, _, _| {}, &stop);
        let got = lib.enter_taken(&taken, None).unwrap();
        let nagy = got.files.iter().find(|f| f.name == "Nagy 1979.pdf").unwrap().clone();
        let west = got.files.iter().find(|f| f.name == "West 1988.pdf").unwrap().clone();
        let e = lib.add(&draft("@book{n, title={Best}}")).unwrap();
        fs::remove_file(lib.attachment_path(&west.path).unwrap()).unwrap();

        let problems = lib
            .assign_files(&[
                ("0".repeat(64), e.id.clone()),
                (nagy.hash.clone(), "gone".into()),
                (west.hash.clone(), e.id.clone()),
            ])
            .unwrap();
        assert_eq!(problems.len(), 3, "{problems:?}");
        assert!(problems[0].contains("no longer among your files"), "{}", problems[0]);
        assert!(
            problems[1].contains("Nagy 1979.pdf") && problems[1].contains("no longer have the reference"),
            "{}",
            problems[1]
        );
        assert!(problems[2].contains("West 1988.pdf") && problems[2].contains(&west.path), "{}", problems[2]);
        assert!(lib.require(&e.id).unwrap().attachments().is_empty());
    }

    /// What kind of file it is follows from the file that is kept, and not
    /// from what the writer calls it.
    #[test]
    fn a_file_is_of_its_kind_whatever_it_is_called() {
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let pdf = tmp.path().join("scan.pdf");
        fs::write(&pdf, b"%PDF scan").unwrap();
        let png = tmp.path().join("vase.png");
        fs::write(&png, figures::fixtures::PNG).unwrap();
        let text = tmp.path().join("notes.txt");
        fs::write(&text, b"notes").unwrap();
        let (taken, _) =
            files::store_paths(lib.dir(), &[pdf, png, text], false, &mut |_, _, _| {}, &AtomicBool::new(false));
        let got = lib.enter_taken(&taken, None).unwrap();
        let mut called = |was: &str, name: &str| {
            let hash = &got.files.iter().find(|f| f.name == was).unwrap().hash;
            lib.files.rename(hash, name).unwrap();
            lib.file_view(hash).unwrap()
        };
        let scan = called("scan.pdf", "Homeric formulae");
        assert_eq!((scan.kind, scan.name.as_str()), (FileKind::Pdf, "Homeric formulae"));
        let vase = called("vase.png", "A vase, no. 3.2");
        assert_eq!(vase.kind, FileKind::Picture);
        // Nor does the name make of a file what it is not.
        assert_eq!(called("notes.txt", "notes.pdf").kind, files::kind_of("notes.txt"));
        assert!(lib.notebook_shown(&vase.hash).unwrap().is_some(), "it is shown as the image it is");
        // What a figure and the pages have of it is its own ending too.
        let (image, _) = figures::Images::image(&lib, &vase.hash).unwrap();
        assert_eq!((image.name.as_str(), image.extension.as_str()), ("A vase, no. 3.2", "png"));
    }

    #[test]
    fn an_image_taken_in_says_how_large_it_is_and_what_it_shows() {
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let png = tmp.path().join("vase.png");
        fs::write(&png, figures::fixtures::PNG).unwrap();
        let svg = tmp.path().join("circle.svg");
        fs::write(&svg, figures::fixtures::SVG).unwrap();
        let pdf = tmp.path().join("paper.pdf");
        fs::write(&pdf, b"%PDF paper").unwrap();
        let (taken, _) =
            files::store_paths(lib.dir(), &[png, svg, pdf], false, &mut |_, _, _| {}, &AtomicBool::new(false));
        let got = lib.enter_taken(&taken, None).unwrap();
        let by_name = |name: &str| got.files.iter().find(|f| f.name == name).unwrap().clone();
        let vase = by_name("vase.png");
        assert_eq!((vase.kind, vase.width, vase.height), (FileKind::Picture, Some(4), Some(3)));
        let circle = by_name("circle.svg");
        assert_eq!((circle.kind, circle.width), (FileKind::Picture, None), "a drawing has no size in pixels");
        assert_eq!(by_name("paper.pdf").width, None);

        let said = lib.set_alt(&vase.hash, "  A vase with\n a lid ").unwrap();
        assert_eq!(said.alt, "A vase with a lid");
        let again = Library::open_at(lib.dir()).unwrap();
        let kept = again.file_view(&vase.hash).unwrap();
        assert_eq!((kept.alt.as_str(), kept.width), ("A vase with a lid", Some(4)));
        assert!(lib.set_alt(&"0".repeat(64), "x").is_err());

        // The bookmarks of a file are kept with it, ordered by their places.
        let paper = by_name("paper.pdf");
        let mark = |id: &str, page: usize, at: f32, name: &str| Bookmark { id: id.into(), page, at, name: name.into() };
        let set = lib
            .set_bookmarks(&paper.hash, vec![mark("b", 7, 0.25, " The\n proof "), mark("a", 2, 0.9, "Start")])
            .unwrap();
        assert_eq!(set.bookmarks.iter().map(|b| b.id.as_str()).collect::<Vec<_>>(), ["a", "b"]);
        let again = Library::open_at(lib.dir()).unwrap();
        let kept = again.file_view(&paper.hash).unwrap().bookmarks;
        assert_eq!((kept.len(), kept[1].name.as_str(), kept[1].page, kept[1].at), (2, "The proof", 7, 0.25));
        assert!(lib.set_bookmarks(&paper.hash, vec![mark("c", 0, 0.0, "No page")]).is_err());
        assert!(lib.set_bookmarks(&paper.hash, vec![mark("c", 1, 1.5, "Past the foot")]).is_err());
        assert!(lib.set_bookmarks(&"0".repeat(64), Vec::new()).is_err());
        assert_eq!(lib.set_bookmarks(&paper.hash, Vec::new()).unwrap().bookmarks.len(), 0);

        // A file found in the store without a record is measured as it is entered.
        let mut record: serde_json::Value =
            serde_json::from_str(&fs::read_to_string(lib.dir().join(files::FILE)).unwrap()).unwrap();
        record["files"].as_array_mut().unwrap().retain(|f| f["hash"] != vase.hash.as_str());
        fs::write(lib.dir().join(files::FILE), record.to_string()).unwrap();
        let found = Library::open_at(lib.dir()).unwrap();
        assert_eq!(found.file_view(&vase.hash).unwrap().width, Some(4));
    }

    #[test]
    fn a_figure_shows_the_file_itself_or_a_copy_made_beside_it() {
        use std::io::Cursor;
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let plates = lib.files.folder_create("Plates", None).unwrap();
        lib.save_files().unwrap();
        let picture = image::DynamicImage::ImageRgb8(image::RgbImage::from_pixel(6, 5, image::Rgb([10, 120, 200])));
        let mut bmp = Cursor::new(Vec::new());
        picture.write_to(&mut bmp, image::ImageFormat::Bmp).unwrap();
        let desk = tmp.path().join("desk");
        fs::create_dir_all(&desk).unwrap();
        fs::write(desk.join("vase.png"), figures::fixtures::PNG).unwrap();
        fs::write(desk.join("Plate 3.bmp"), bmp.get_ref()).unwrap();
        fs::write(desk.join("words.txt"), b"plain words").unwrap();
        let (taken, _) = files::store_paths(
            lib.dir(),
            &[desk.join("vase.png"), desk.join("Plate 3.bmp"), desk.join("words.txt")],
            false,
            &mut |_, _, _| {},
            &AtomicBool::new(false),
        );
        let got = lib.enter_taken(&taken, Some(&plates.id)).unwrap();
        let by_name = |name: &str| got.files.iter().find(|f| f.name == name).unwrap().clone();
        let vase = by_name("vase.png");
        assert_eq!(lib.for_figure(&vase.hash).unwrap().hash, vase.hash, "shown as it is");

        let plate = by_name("Plate 3.bmp");
        lib.set_alt(&plate.hash, "The third plate").unwrap();
        let made = lib.for_figure(&plate.hash).unwrap();
        assert_ne!(made.hash, plate.hash);
        assert_eq!(made.name, "Plate 3.png");
        assert_eq!(made.folder.as_deref(), Some(plates.id.as_str()));
        assert_eq!(made.made_from.as_deref(), Some(plate.hash.as_str()));
        assert_eq!((made.width, made.height, made.alt.as_str()), (Some(6), Some(5), "The third plate"));
        assert_eq!(
            image::guess_format(&fs::read(lib.attachment_path(&made.path).unwrap()).unwrap()).unwrap(),
            image::ImageFormat::Png
        );
        // The original stays as it was; asked again, the same copy.
        assert!(lib.attachment_path(&plate.path).unwrap().is_file());
        assert_eq!(lib.for_figure(&plate.hash).unwrap().hash, made.hash);
        assert_eq!(lib.file_views().len(), 4);
        let again = Library::open_at(lib.dir()).unwrap();
        assert_eq!(again.file_view(&made.hash).unwrap().made_from.as_deref(), Some(plate.hash.as_str()));

        assert!(lib.for_figure(&by_name("words.txt").hash).is_err());
        assert_eq!(lib.for_figure(&"0".repeat(64)).unwrap_err().kind(), "not-found");
    }

    /// A library with a folder *Plates* that holds these files, taken in
    /// from a desk where they were written under their names: the library,
    /// the folder's id and the files as they were taken in.
    fn library_with_plates(files: &[(&str, Vec<u8>)]) -> (tempfile::TempDir, Library, String, Vec<FileView>) {
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let plates = lib.files.folder_create("Plates", None).unwrap();
        lib.save_files().unwrap();
        let desk = tmp.path().join("desk");
        fs::create_dir_all(&desk).unwrap();
        let paths: Vec<PathBuf> = files
            .iter()
            .map(|(name, bytes)| {
                fs::write(desk.join(name), bytes).unwrap();
                desk.join(name)
            })
            .collect();
        let (taken, _) = files::store_paths(lib.dir(), &paths, false, &mut |_, _, _| {}, &AtomicBool::new(false));
        let got = lib.enter_taken(&taken, Some(&plates.id)).unwrap();
        (tmp, lib, plates.id, got.files)
    }

    fn encoded(picture: &image::DynamicImage, format: image::ImageFormat) -> Vec<u8> {
        let mut bytes = std::io::Cursor::new(Vec::new());
        picture.write_to(&mut bytes, format).unwrap();
        bytes.into_inner()
    }

    #[test]
    fn an_image_edited_is_a_new_file_beside_it() {
        let long = image::DynamicImage::ImageRgb8(image::RgbImage::from_pixel(5000, 100, image::Rgb([90, 60, 30])));
        // Of a colour that differs at every point, so that no two edits of it are the same.
        let vase = image::DynamicImage::ImageRgb8(image::RgbImage::from_fn(4, 3, |x, y| {
            image::Rgb([(x * 60) as u8, (y * 100) as u8, 30])
        }));
        let (_tmp, mut lib, plates, got) = library_with_plates(&[
            ("vase.png", encoded(&vase, image::ImageFormat::Png)),
            ("long.png", encoded(&long, image::ImageFormat::Png)),
            ("circle.svg", figures::fixtures::SVG.as_bytes().to_vec()),
        ]);
        let by_name = |name: &str| got.iter().find(|f| f.name == name).unwrap().clone();
        let vase = by_name("vase.png");
        lib.set_alt(&vase.hash, "A vase").unwrap();
        let before = lib.files.get(&vase.hash).cloned().unwrap();
        let lib = Mutex::new(lib);

        let turn = figures::Edit { turns: 1, ..figures::Edit::default() };
        let made = edited(&lib, &vase.hash, &turn).unwrap();
        assert_ne!(made.hash, vase.hash);
        assert_eq!((made.name.as_str(), made.folder.as_deref()), ("vase (edited).png", Some(plates.as_str())));
        assert_eq!((made.width, made.height, made.alt.as_str()), (Some(3), Some(4), "A vase"));
        assert_eq!(made.made_from.as_deref(), Some(vase.hash.as_str()));
        assert!(made.exists);
        assert_eq!(held(&lib).files.get(&vase.hash), Some(&before), "the image edited stays as it was");
        assert!(held(&lib).attachment_path(&vase.path).unwrap().is_file());

        // The same edit again is the same file.
        assert_eq!(edited(&lib, &vase.hash, &turn).unwrap().hash, made.hash);
        assert_eq!(held(&lib).file_views().len(), 4);

        // A copy edited is made from the copy, and counted on.
        let flip = figures::Edit { flip_y: true, ..figures::Edit::default() };
        let second = edited(&lib, &made.hash, &flip).unwrap();
        assert_eq!(second.name, "vase (edited 2).png");
        assert_eq!(second.made_from.as_deref(), Some(made.hash.as_str()));
        let brighter = figures::Edit { brightness: 150, ..figures::Edit::default() };
        assert_eq!(edited(&lib, &vase.hash, &brighter).unwrap().name, "vase (edited 3).png");
        let again = Library::open_at(held(&lib).dir()).unwrap();
        assert_eq!(again.file_view(&second.hash).unwrap().made_from.as_deref(), Some(made.hash.as_str()));

        let small = smaller_copy(&lib, &by_name("long.png").hash).unwrap();
        assert_eq!((small.name.as_str(), small.width, small.height), ("long (smaller).png", Some(4000), Some(80)));

        let circle = by_name("circle.svg");
        let facts = held(&lib).edit_facts(&circle.hash).unwrap();
        assert!(!facts.editable, "a drawing has no pixels to edit");
        assert_eq!(edited(&lib, &circle.hash, &turn).unwrap_err().kind(), "invalid");
        let facts = held(&lib).edit_facts(&vase.hash).unwrap();
        assert_eq!((facts.width, facts.height, facts.editable, facts.too_large), (4, 3, true, false));
        assert_eq!(edited(&lib, &vase.hash, &figures::Edit::default()).unwrap_err().kind(), "invalid");
        assert_eq!(edited(&lib, &"0".repeat(64), &turn).unwrap_err().kind(), "not-found");
        assert_eq!(held(&lib).edit_facts(&"0".repeat(64)).unwrap_err().kind(), "not-found");
    }

    #[test]
    fn an_image_split_in_two_is_two_new_files_beside_it_in_the_order_to_be_read() {
        // A double page, red at the left and blue at the right, with a green strip for the fold.
        let double = image::DynamicImage::ImageRgb8(image::RgbImage::from_fn(200, 100, |x, _| {
            image::Rgb(if x < 90 {
                [200, 30, 30]
            } else if x < 110 {
                [30, 200, 30]
            } else {
                [30, 30, 200]
            })
        }));
        let (_tmp, lib, plates, got) =
            library_with_plates(&[("Book 12.png", encoded(&double, image::ImageFormat::Png))]);
        let book = got[0].clone();
        let before = lib.files.get(&book.hash).cloned().unwrap();
        let lib = Mutex::new(lib);

        let split = figures::Split { at: 0.5, left_first: true, cut: 0.1 };
        let [first, second] = split_edited(&lib, &book.hash, &figures::Edit::default(), &split).unwrap();
        assert_eq!((first.name.as_str(), second.name.as_str()), ("Book 12 (left).png", "Book 12 (right).png"));
        assert_eq!(
            (first.width, first.height, second.width, second.height),
            (Some(80), Some(100), Some(80), Some(100))
        );
        for half in [&first, &second] {
            assert_eq!(half.made_from.as_deref(), Some(book.hash.as_str()));
            assert_eq!(half.folder.as_deref(), Some(plates.as_str()));
            assert!(half.exists);
        }
        assert_eq!(held(&lib).files.get(&book.hash), Some(&before), "the image split stays as it was");
        let colour = |view: &FileView| {
            let bytes = fs::read(held(&lib).attachment_path(&view.path).unwrap()).unwrap();
            image::load_from_memory(&bytes).unwrap().to_rgb8().get_pixel(5, 5).0
        };
        assert_eq!((colour(&first), colour(&second)), ([200, 30, 30], [30, 30, 200]));

        // The right page first: the same two files, given the other way round, each named by where it lay.
        let [first_again, second_again] =
            split_edited(&lib, &book.hash, &figures::Edit::default(), &figures::Split { left_first: false, ..split })
                .unwrap();
        assert_eq!(
            (first_again.hash.as_str(), second_again.hash.as_str()),
            (second.hash.as_str(), first.hash.as_str())
        );
        assert_eq!(
            (first_again.name.as_str(), second_again.name.as_str()),
            ("Book 12 (right).png", "Book 12 (left).png")
        );
        assert_eq!(held(&lib).file_views().len(), 3);

        // Made from the file in the record that is kept.
        let reopened = Library::open_at(held(&lib).dir()).unwrap();
        assert_eq!(reopened.file_view(&first.hash).unwrap().made_from.as_deref(), Some(book.hash.as_str()));

        let narrow = figures::Split { at: 0.5, ..figures::Split::default() };
        assert_eq!(
            split_edited(&lib, &"0".repeat(64), &figures::Edit::default(), &narrow).unwrap_err().kind(),
            "not-found"
        );
    }

    #[test]
    fn a_drawing_is_not_split_and_the_fold_is_found_in_the_frame_that_shows() {
        let (_tmp, lib, _, got) = library_with_plates(&[("circle.svg", figures::fixtures::SVG.as_bytes().to_vec())]);
        let lib = Mutex::new(lib);
        let nothing = figures::Edit::default();
        assert_eq!(
            split_edited(&lib, &got[0].hash, &nothing, &figures::Split::default()).unwrap_err().kind(),
            "invalid"
        );
        assert_eq!(edit_fold(&lib, &got[0].hash, &nothing).unwrap_err().kind(), "invalid");
        assert_eq!(edit_fold(&lib, &"0".repeat(64), &nothing).unwrap_err().kind(), "not-found");
    }

    #[test]
    fn a_pdf_made_smaller_is_a_new_file_beside_it_given_to_the_same_references() {
        let (tmp, mut lib, plates, got) = library_with_plates(&[("Scan.pdf", b"%PDF-1.4 the scan, large".to_vec())]);
        let scan = got[0].clone();
        let first = lib.add(&draft("@book{a, title={First}}")).unwrap();
        let second = lib.add(&draft("@book{b, title={Second}}")).unwrap();
        lib.add(&draft("@book{c, title={Third}}")).unwrap();
        lib.attach_stored(&first.id, &scan.path, None).unwrap();
        lib.attach_stored(&second.id, &scan.path, None).unwrap();
        let made = tmp.path().join("made.pdf");
        fs::write(&made, b"%PDF-1.4 the scan, small").unwrap();

        let small = lib.keep_made_pdf(&scan.hash, &made, "smaller").unwrap();
        assert_ne!(small.hash, scan.hash);
        assert_eq!((small.name.as_str(), small.folder.as_deref()), ("Scan (smaller).pdf", Some(plates.as_str())));
        assert_eq!(small.made_from.as_deref(), Some(scan.hash.as_str()));
        assert_eq!(fs::read(lib.attachment_path(&small.path).unwrap()).unwrap(), b"%PDF-1.4 the scan, small");
        // The scan stays as it was, and the smaller file goes where the scan is.
        assert_eq!(fs::read(lib.attachment_path(&scan.path).unwrap()).unwrap(), b"%PDF-1.4 the scan, large");
        let mut had: Vec<String> = small.references.iter().map(|r| r.id.clone()).collect();
        had.sort();
        let mut asked = vec![first.id.clone(), second.id.clone()];
        asked.sort();
        assert_eq!(had, asked);
        assert_eq!(lib.file_view(&scan.hash).unwrap().references.len(), 2);
        assert_eq!(lib.file_views().len(), 2);

        // Made smaller again, a copy of the copy: counted on.
        let more = tmp.path().join("more.pdf");
        fs::write(&more, b"%PDF-1.4 the scan, smaller still").unwrap();
        let again = lib.keep_made_pdf(&small.hash, &more, "smaller").unwrap();
        assert_eq!(again.name, "Scan (smaller 2).pdf");
        assert_eq!(again.made_from.as_deref(), Some(small.hash.as_str()));

        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.file_view(&small.hash).unwrap().made_from.as_deref(), Some(scan.hash.as_str()));
        assert_eq!(reopened.file_view(&small.hash).unwrap().references.len(), 2);
        assert_eq!(lib.keep_made_pdf(&"0".repeat(64), &made, "smaller").unwrap_err().kind(), "not-found");

        // A copy without what was chosen is kept the same way, named for what was done.
        let copy = tmp.path().join("copy.pdf");
        fs::write(&copy, b"%PDF-1.4 the scan, without its comments").unwrap();
        let without = lib.keep_made_pdf(&scan.hash, &copy, "copy").unwrap();
        assert_eq!((without.name.as_str(), without.folder.as_deref()), ("Scan (copy).pdf", Some(plates.as_str())));
        assert_eq!(without.made_from.as_deref(), Some(scan.hash.as_str()));
        assert_eq!(without.references.len(), 2);
    }

    #[test]
    fn a_copy_of_an_image_without_its_details_is_kept_beside_it() {
        use figures::fixtures::{exif_tags, photograph, says_nothing_of_where_or_with_what};
        let (_tmp, lib, plates, got) = library_with_plates(&[("Harbour.jpg", photograph(1))]);
        let photo = got[0].clone();
        let lib = Mutex::new(lib);
        let plain = without_details_copy(&lib, &photo.hash).unwrap();
        assert_eq!(plain.name, "Harbour (without metadata).jpg");
        assert_eq!((plain.width, plain.height), (Some(48), Some(32)));
        assert_eq!(plain.made_from.as_deref(), Some(photo.hash.as_str()));
        assert_eq!(plain.folder.as_deref(), Some(plates.as_str()));
        let bytes = |view: &FileView| fs::read(held(&lib).attachment_path(&view.path).unwrap()).unwrap();
        says_nothing_of_where_or_with_what(&bytes(&plain));
        // The photograph itself still says what it said.
        assert!(exif_tags(&bytes(&photo)).unwrap().contains(&exif::Tag::GPSLatitude));
        // A copy of the copy is the copy: it says nothing already.
        assert_eq!(without_details_copy(&lib, &plain.hash).unwrap().hash, plain.hash);
        // A file that is no image is refused.
        let (_tmp, lib, _, got) = library_with_plates(&[("notes.txt", b"words".to_vec())]);
        assert!(without_details_copy(&Mutex::new(lib), &got[0].hash).is_err());
    }

    #[test]
    fn an_image_too_large_to_be_edited_is_offered_a_smaller_copy() {
        let plate = image::DynamicImage::ImageRgb8(image::RgbImage::from_pixel(6, 5, image::Rgb([10, 120, 200])));
        let (_tmp, lib, _, got) = library_with_plates(&[("Plate 3.bmp", encoded(&plate, image::ImageFormat::Bmp))]);
        let plate = got[0].clone();
        // The file grows past the limit; what it holds after its image is not read.
        let stored = lib.attachment_path(&plate.path).unwrap();
        fs::File::options().write(true).open(&stored).unwrap().set_len(figures::MAX_BYTES + 1).unwrap();
        let lib = Mutex::new(lib);
        let facts = held(&lib).edit_facts(&plate.hash).unwrap();
        assert_eq!((facts.width, facts.height, facts.ending.as_str(), facts.too_large), (6, 5, "png", true));
        let refused = edited(&lib, &plate.hash, &figures::Edit { turns: 2, ..figures::Edit::default() }).unwrap_err();
        assert_eq!(refused.to_string(), figures::too_large().to_string());

        let small = smaller_copy(&lib, &plate.hash).unwrap();
        assert_eq!((small.name.as_str(), small.width, small.height), ("Plate 3 (smaller).png", Some(6), Some(5)));
        assert_eq!(small.made_from.as_deref(), Some(plate.hash.as_str()));
        assert!(!held(&lib).edit_facts(&small.hash).unwrap().too_large);
    }

    #[test]
    fn a_copy_made_by_editing_is_not_the_one_a_figure_shows() {
        let plate = image::DynamicImage::ImageRgb8(image::RgbImage::from_pixel(6, 5, image::Rgb([10, 120, 200])));
        let (_tmp, lib, _, got) = library_with_plates(&[("Plate 3.bmp", encoded(&plate, image::ImageFormat::Bmp))]);
        let plate = got[0].clone();
        let lib = Mutex::new(lib);
        let turned = edited(&lib, &plate.hash, &figures::Edit { turns: 1, ..figures::Edit::default() }).unwrap();
        assert_eq!(turned.name, "Plate 3 (edited).png");
        let shown = held(&lib).for_figure(&plate.hash).unwrap();
        assert_ne!(shown.hash, turned.hash);
        assert_eq!((shown.name.as_str(), shown.width, shown.height), ("Plate 3.png", Some(6), Some(5)));
        assert_eq!(held(&lib).for_figure(&plate.hash).unwrap().hash, shown.hash, "made once");
    }

    #[test]
    fn a_tree_of_files_is_taken_in_with_its_folders() {
        use std::sync::atomic::AtomicBool;
        let (tmp, mut lib) = library();
        let desk = tmp.path().join("Greek");
        fs::create_dir_all(desk.join("Homer")).unwrap();
        fs::write(desk.join("Homer/Nagy 1979.pdf"), b"%PDF nagy").unwrap();
        fs::write(desk.join("Homer/West 1988.pdf"), b"%PDF west").unwrap();
        fs::write(desk.join("plate.png"), b"png plate").unwrap();
        fs::write(desk.join("notes.txt"), b"notes").unwrap();
        fs::write(desk.join(".hidden"), b"hidden").unwrap();
        fs::write(desk.join("empty.pdf"), b"").unwrap();
        let loose = tmp.path().join("copy of nagy.pdf");
        fs::write(&loose, b"%PDF nagy").unwrap();
        let top = lib.files.folder_create("Sources", None).unwrap();
        lib.save_files().unwrap();

        let mut told = Vec::new();
        let stop = AtomicBool::new(false);
        let (taken, problems) =
            files::store_paths(lib.dir(), std::slice::from_ref(&desk), true, &mut |d, t, _| told.push((d, t)), &stop);
        assert!(problems.is_empty(), "{problems:?}");
        assert_eq!(taken.len(), 4);
        assert_eq!(told.last(), Some(&(4, 4)));
        let got = lib.enter_taken(&taken, Some(&top.id)).unwrap();
        assert_eq!((got.files.len(), got.same.len(), got.folders), (4, 0, 2));
        let homer = lib.files.folders().iter().find(|f| f.name == "Homer").unwrap().clone();
        let greek = lib.files.folder(homer.parent.as_deref().unwrap()).unwrap().clone();
        assert_eq!((greek.name.as_str(), greek.parent.as_deref()), ("Greek", Some(top.id.as_str())));
        let nagy = got.files.iter().find(|f| f.name == "Nagy 1979.pdf").unwrap();
        assert_eq!(nagy.folder.as_deref(), Some(homer.id.as_str()));
        assert!(nagy.references.is_empty());

        // The same tree again: the same files, no new folders.
        let (again, _) = files::store_paths(lib.dir(), std::slice::from_ref(&desk), true, &mut |_, _, _| {}, &stop);
        let got = lib.enter_taken(&again, Some(&top.id)).unwrap();
        assert_eq!((got.files.len(), got.same.len(), got.folders), (0, 4, 0));

        // One content under two names is one file.
        let (copy, _) = files::store_paths(lib.dir(), &[loose], true, &mut |_, _, _| {}, &stop);
        let got = lib.enter_taken(&copy, None).unwrap();
        assert_eq!((got.files.len(), got.same.len()), (0, 1));

        // The record is read back as it was written; a file is removed from everything.
        let again = Library::open_at(lib.dir()).unwrap();
        assert_eq!(again.files, lib.files);
        let e = lib.add(&draft("@book{n, title={Best}}")).unwrap();
        lib.attach_stored(&e.id, &nagy.path, None).unwrap();
        lib.remove_file(&nagy.hash).unwrap();
        assert!(lib.require(&e.id).unwrap().attachments().is_empty());
        assert!(lib.file_view(&nagy.hash).is_none());
        assert!(!lib.attachment_path(&nagy.path).unwrap().exists());
        assert_eq!(lib.remove_file(&nagy.hash).unwrap_err().kind(), "not-found");

        // Removing a reference with its files removes those no other has.
        let west = lib.file_views().into_iter().find(|f| f.name == "West 1988.pdf").unwrap();
        let plate = lib.file_views().into_iter().find(|f| f.name == "plate.png").unwrap();
        let w = lib.add(&draft("@book{w, title={West}}")).unwrap();
        let o = lib.add(&draft("@book{o, title={Other}}")).unwrap();
        lib.attach_stored(&w.id, &west.path, None).unwrap();
        lib.attach_stored(&w.id, &plate.path, None).unwrap();
        lib.attach_stored(&o.id, &plate.path, None).unwrap();
        lib.remove(std::slice::from_ref(&w.id), true).unwrap();
        assert!(lib.file_view(&west.hash).is_none(), "had no other");
        assert_eq!(lib.file_view(&plate.hash).unwrap().references.len(), 1, "another has it");
    }

    #[test]
    fn a_stored_file_is_replaced_for_all_that_link_it() {
        let (tmp, mut lib) = library();
        let a = lib.add(&draft("@book{a, author={Nagy, G.}, title={Best}, date={1979}}")).unwrap();
        let b = lib.add(&draft("@incollection{b, title={A chapter}}")).unwrap();
        let other = tmp.path().join("other.pdf");
        fs::write(&other, b"%PDF other").unwrap();
        let scan = tmp.path().join("scan.pdf");
        fs::write(&scan, b"%PDF scan").unwrap();
        lib.attach(&a.id, &other).unwrap();
        let stored = lib.attach(&a.id, &scan).unwrap().attachments()[1].clone();
        lib.attach(&b.id, &scan).unwrap();

        let scan_hash = attachments::hash_of_path(&stored).unwrap().to_owned();
        let folder = lib.files.folder_create("Scans", None).unwrap();
        lib.files.move_file(&scan_hash, Some(&folder.id)).unwrap();
        let (new, changed) = lib.replace_file(&stored, b"%PDF scan, searchable").unwrap();
        assert_eq!(changed.len(), 2);
        let now = lib.require(&a.id).unwrap().attachments();
        assert_eq!(now.len(), 2);
        assert_ne!(now[1], stored, "in the same place, another file");
        assert!(now[1].ends_with("/Nagy 1979 - Best.pdf"), "{}", now[1]);
        assert_eq!(lib.require(&b.id).unwrap().attachments(), vec![now[1].clone()]);
        assert_eq!(fs::read(lib.attachment_path(&now[1]).unwrap()).unwrap(), b"%PDF scan, searchable");
        assert!(!lib.attachment_path(&stored).unwrap().exists(), "the scan is gone from the store");
        assert_eq!(now[1], new);
        let record = lib.files.get(attachments::hash_of_path(&new).unwrap()).unwrap();
        assert_eq!(record.folder.as_deref(), Some(folder.id.as_str()), "the new file stands where the scan stood");
        assert!(lib.files.get(&scan_hash).is_none());

        assert_eq!(lib.replace_file(&stored, b"%PDF").unwrap_err().kind(), "not-found");
    }

    #[test]
    fn editing_the_source() {
        let (_tmp, mut lib) = library();
        let a = lib.add(&draft("@book{a, title={A}, publisher={P & Q}}")).unwrap();
        let src = lib.source(&a.id).unwrap();
        assert!(src.contains("P \\& Q") && !src.contains("glaukopis"));
        let changed = src.replace("@book", "@collection").replace("{A}", "{A, revised}");
        let e = lib.update_from_source(&a.id, &changed).unwrap();
        assert_eq!(e.entry_type, "collection");
        assert_eq!(e.get("title"), Some("A, revised"));
        assert_eq!(e.id, a.id);
        assert!(lib.update_from_source(&a.id, "nothing").is_err());
        assert!(lib.update_from_source(&a.id, "@book{a, title={x}}\n@book{b, title={y}}").is_err());
        assert!(lib.update_from_source(&a.id, "@book{a, title={x}").is_err());
    }

    #[test]
    fn export_brings_parents() {
        let (_tmp, mut lib) = library();
        let parent =
            lib.add(&draft("@collection{fowler2004, editor={Fowler, R.}, title={Companion}, date={2004}}")).unwrap();
        let child = lib
            .add(&draft("@incollection{nagy2004, author={Nagy, G.}, title={Chapter}, crossref={fowler2004}}"))
            .unwrap();
        let out = lib.export(Some(std::slice::from_ref(&child.id)), false);
        let child_at = out.find("@incollection{nagy2004").unwrap();
        let parent_at = out.find("@collection{fowler2004").unwrap();
        assert!(child_at < parent_at);
        assert!(!out.contains("glaukopis-"));
        let _ = parent;
    }

    #[test]
    fn bytes_kept_as_a_file_are_a_file_of_the_library_once() {
        let (_tmp, mut lib) = library();
        let kept = lib.keep_file("The letters.pdf", b"%PDF-1.5 the letters", None).unwrap();
        assert_eq!((kept.name.as_str(), kept.kind, kept.folder.as_deref()), ("The letters.pdf", FileKind::Pdf, None));
        assert!(kept.exists);
        assert_eq!(kept.size, 20);
        assert!(lib.file_views().iter().any(|f| f.hash == kept.hash));
        // The same bytes again are the same file, where it is.
        let again = lib.keep_file("Other.pdf", b"%PDF-1.5 the letters", None).unwrap();
        assert_eq!((again.hash.as_str(), again.name.as_str()), (kept.hash.as_str(), "The letters.pdf"));
        assert_eq!(lib.file_views().len(), 1);
        let reopened = Library::open_at(lib.dir()).unwrap();
        assert_eq!(reopened.file_view(&kept.hash).unwrap().path, kept.path);
    }
}
