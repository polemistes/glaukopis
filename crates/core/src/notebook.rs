//! The notebook on disk: one document outside all projects, kept as a
//! project's is (see `projects`) and owned, as that is, by the interface
//! (`src/lib/notebook/`), which hands it over as bytes:
//!
//! ```text
//! notebook/state.bin      the document as one update
//! notebook/updates.log    changes since, each in a record (see `projects::history`)
//! notebook/history/       earlier states, thinned as they age
//! notebook/notebook.json  how many notes there are, the files they hold, when it was saved
//! notebook/before-snippets/  the folder as it was before its notes were reshaped into snippets
//! ```
//!
//! It is not a project: it is in no list, nobody is told of projects when it
//! is written, and the locks and the file of what is known of projects are
//! not its own. The files its notes hold are in the library's store, each
//! with a record that says the notebook holds it (`library::files::Held`).
//!
//! What a file says of itself, read before it is copied into the store, is
//! in `facts`. What the plugin for Firefox collects comes through the helper
//! Firefox starts (`host`, the application in another role) into an inbox
//! (`inbox`), from which the application takes it; Firefox is told of the
//! helper in `firefox`. A note written in a window of its own, the
//! application in yet another role, goes into the same inbox
//! (`note_window`), and so does what another app hands over on a phone
//! (`shared`). A file the page holds is taken in piece by piece (`pieces`).
//! A photograph is made smaller, where the phone's setting says so, before
//! it is kept, by the core for what is handed over with no page running
//! (`smaller`), by the page for what it holds.

use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};

use serde::{Deserialize, Serialize};

use crate::error::{IoContext, Result};
use crate::fsutil::write_atomic;
use crate::library::now;
use crate::paths::DataDir;
use crate::projects::history::{Record, append_record};
use crate::projects::{LOG, STATE, keep_history, read_log};
use crate::tr;

pub mod cut;
pub mod facts;
pub mod firefox;
pub mod host;
pub mod inbox;
pub mod into_document;
pub mod note_window;
pub mod pieces;
pub mod readable;
pub mod shared;
pub mod smaller;

pub use facts::{Camera, Facts, Pixels, Place, facts, facts_of};

/// What is said of the notebook when its state is saved.
const INFO: &str = "notebook.json";

/// The folder, in the notebook's own, that keeps the notebook as it was on
/// disk before its notes of the old shape were first brought to the shape
/// of snippets (`docs/plans/snippets-and-stacks.md`, stage 3, rule 8).
pub const BEFORE_SNIPPETS: &str = "before-snippets";
/// Where that folder is copied to before it is whole.
const BEFORE_SNIPPETS_UNFINISHED: &str = "before-snippets.unfinished";
/// What of the notebook's folder is not kept with it: the kept folder
/// itself, and the readable copy's pictures and files, which are the store's
/// files over again and are not touched by the reshaping (`readable`), and
/// the pieces of files on their way into the store (`pieces`).
const NOT_KEPT_BEFORE: [&str; 5] =
    [BEFORE_SNIPPETS, BEFORE_SNIPPETS_UNFINISHED, readable::PICTURES, readable::FILES, pieces::FOLDER];

/// The notebook's document where it is kept.
#[derive(Debug)]
pub struct Notebook {
    dir: PathBuf,
    /// One at a time a change is added and the state saved: a change added
    /// between the writing of a state and the emptying of the log would be
    /// lost with the log.
    writing: Mutex<()>,
}

/// The notebook as it is on disk.
#[derive(Debug, Default, PartialEq)]
pub struct Loaded {
    /// None where nothing was saved yet.
    pub state: Option<Vec<u8>>,
    /// The changes after the state, in the order they were written.
    pub updates: Vec<Vec<u8>>,
}

/// What the interface says of the notebook when it saves its whole state.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Summary {
    /// How many notes there are.
    pub notes: usize,
    /// The files the notes hold, by their hashes.
    pub files: Vec<String>,
}

/// What is written beside the state: the summary, and when.
#[derive(Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct Info {
    notes: usize,
    files: Vec<String>,
    modified: String,
}

impl Notebook {
    /// The notebook of this data folder.
    pub fn new(data: &DataDir) -> Self {
        Self::at(data.notebook())
    }

    /// The notebook kept in `dir`, which is made when it is first written to.
    pub fn at(dir: impl Into<PathBuf>) -> Self {
        Notebook { dir: dir.into(), writing: Mutex::new(()) }
    }

    pub fn dir(&self) -> &Path {
        &self.dir
    }

    fn hold(&self) -> std::sync::MutexGuard<'_, ()> {
        self.writing.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// The notebook as it is on disk. Nothing written yet is an empty
    /// notebook, not an error.
    pub fn load(&self) -> Result<Loaded> {
        let _writing = self.hold();
        let state = match fs::read(self.dir.join(STATE)) {
            Ok(bytes) => Some(bytes),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
            Err(e) => return Err(e).context(|| tr!("core-notebook-reading")),
        };
        let updates = read_log(&self.dir.join(LOG))?;
        Ok(Loaded { state, updates })
    }

    /// Adds a change to the log, written at `time`, in milliseconds since
    /// 1970. It is on disk when this returns. An empty change is passed over.
    pub fn append(&self, update: &[u8], time: i64) -> Result<()> {
        self.append_change(update, true, time)
    }

    /// As `append`, saying whether the change was made here or came from
    /// another computer of the writer's.
    pub fn append_change(&self, update: &[u8], here: bool, time: i64) -> Result<()> {
        if update.is_empty() {
            return Ok(());
        }
        let _writing = self.hold();
        fs::create_dir_all(&self.dir).context(|| tr!("io-creating", path = &self.dir))?;
        append_record(&self.dir.join(LOG), &Record::change(update.to_vec(), here, time))
    }

    /// Replaces the stored state by a new one that holds everything, and
    /// empties the log. The state before is kept in the history now and
    /// then, as a project's is; what is said of the notebook is written
    /// beside it.
    pub fn save_state(&self, state: &[u8], summary: &Summary) -> Result<()> {
        let _writing = self.hold();
        fs::create_dir_all(&self.dir).context(|| tr!("io-creating", path = &self.dir))?;
        keep_history(&self.dir)?;
        write_atomic(&self.dir.join(STATE), state)?;
        // Only now may the log go: the state holds what it held.
        match fs::remove_file(self.dir.join(LOG)) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e).context(|| tr!("core-projects-emptying-log")),
        }
        let info = Info { notes: summary.notes, files: summary.files.clone(), modified: now() };
        write_atomic(&self.dir.join(INFO), serde_json::to_string_pretty(&info)?.as_bytes())
    }

    /// Says which files the notes hold now, by their hashes, where that has
    /// changed and the whole notebook is not saved: what is said of the
    /// notebook is written with these files, how many notes there are and
    /// when it was saved staying as they were. Where nothing was said of it
    /// yet, or what was said cannot be read, it is said with no notes counted.
    pub fn say_held(&self, files: &[String]) -> Result<()> {
        let _writing = self.hold();
        fs::create_dir_all(&self.dir).context(|| tr!("io-creating", path = &self.dir))?;
        let path = self.dir.join(INFO);
        let said = fs::read_to_string(&path).ok().and_then(|text| serde_json::from_str::<Info>(&text).ok());
        let info = Info { files: files.to_vec(), ..said.unwrap_or_default() };
        write_atomic(&path, serde_json::to_string_pretty(&info)?.as_bytes())
    }

    /// Keeps the notebook's folder as it is on disk in `before-snippets/` of
    /// it, once: where that is there already, nothing is done, and where the
    /// folder is not there, nothing was ever kept to be lost. It is copied
    /// under another name and given its own when it is whole, every file on
    /// the disk first, so that a copy cut off is never taken for a whole one;
    /// one cut off before is taken away first. No change is added or state
    /// saved while it is copied. Gives whether it was kept now.
    pub fn keep_before_snippets(&self) -> Result<bool> {
        let _writing = self.hold();
        let kept = self.dir.join(BEFORE_SNIPPETS);
        if kept.exists() || !self.dir.is_dir() {
            return Ok(false);
        }
        let unfinished = self.dir.join(BEFORE_SNIPPETS_UNFINISHED);
        if unfinished.exists() {
            fs::remove_dir_all(&unfinished).context(|| tr!("io-removing", path = &unfinished))?;
        }
        copy_folder(&self.dir, &unfinished, &NOT_KEPT_BEFORE)?;
        fs::rename(&unfinished, &kept).context(|| tr!("io-replacing", path = &kept))?;
        #[cfg(unix)]
        if let Ok(dir) = fs::File::open(&self.dir) {
            let _ = dir.sync_all();
        }
        Ok(true)
    }

    /// The files the notes held, by their hashes, when the notebook was last
    /// saved or it was last said (`say_held`); none where neither was done,
    /// or what was said cannot be read.
    pub fn held(&self) -> Vec<String> {
        let Ok(text) = fs::read_to_string(self.dir.join(INFO)) else { return Vec::new() };
        serde_json::from_str::<Info>(&text).map(|info| info.files).unwrap_or_default()
    }
}

/// Copies a folder and everything in it to `to`, which is made, every file
/// on the disk before this returns; of the folder's own entries, those named
/// in `leaving` are left out. A link is copied as what it points to.
/// The name of this device, as what is collected on it says where it was
/// collected (`docs/plans/snippets-and-stacks.md`, *What is known of a
/// snippet*): its name among the writer's devices where it has joined a home
/// of synchronization, else what the system calls it (`sync::device`: the
/// host's name on a computer, the model on a phone). Empty where neither
/// says one; what is kept of the home is read, and a fault in it is the
/// same as no home.
pub fn device(data: &DataDir) -> String {
    let joined = crate::sync::kept::Kept::new(data)
        .joined()
        .ok()
        .flatten()
        .map(|(joined, _)| joined.name.trim().to_owned())
        .filter(|name| !name.is_empty());
    joined.unwrap_or_else(crate::sync::device)
}

fn copy_folder(from: &Path, to: &Path, leaving: &[&str]) -> Result<()> {
    fs::create_dir_all(to).context(|| tr!("io-creating", path = to))?;
    for entry in fs::read_dir(from).context(|| tr!("io-reading", path = from))? {
        let entry = entry.context(|| tr!("io-reading", path = from))?;
        let name = entry.file_name();
        if name.to_str().is_some_and(|n| leaving.contains(&n)) {
            continue;
        }
        let source = entry.path();
        let target = to.join(&name);
        let meta = fs::metadata(&source).context(|| tr!("io-reading", path = &source))?;
        if meta.is_dir() {
            copy_folder(&source, &target, &[])?;
        } else {
            fs::copy(&source, &target).context(|| tr!("io-copying", path = &source))?;
            // Opened for writing: Windows flushes only a file it may write.
            fs::File::options()
                .write(true)
                .open(&target)
                .and_then(|file| file.sync_all())
                .context(|| tr!("io-flushing", path = &target))?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::projects::HISTORY;

    fn notebook() -> (tempfile::TempDir, Notebook) {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let notebook = Notebook::new(&data);
        (tmp, notebook)
    }

    fn kept(notebook: &Notebook) -> usize {
        fs::read_dir(notebook.dir().join(HISTORY)).map(|d| d.count()).unwrap_or(0)
    }

    #[test]
    fn the_device_is_its_name_in_a_home_where_it_has_joined_one_else_the_systems() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        assert_eq!(device(&data), crate::sync::device(), "in no home");
        let kept = crate::sync::kept::Kept::new(&data);
        let joined = crate::sync::kept::Joined {
            server: "https://example.org".into(),
            home: "h".into(),
            device: "d".into(),
            name: "  The study  ".into(),
            ..Default::default()
        };
        kept.join(&joined, "token").unwrap();
        assert_eq!(device(&data), "The study");
        kept.join(&crate::sync::kept::Joined { name: " ".into(), ..joined }, "token").unwrap();
        assert_eq!(device(&data), crate::sync::device(), "a name of nothing is none");
    }

    #[test]
    fn a_notebook_never_written_is_empty_and_its_folder_is_not_made() {
        let (_tmp, notebook) = notebook();
        assert_eq!(notebook.load().unwrap(), Loaded::default());
        assert!(notebook.held().is_empty());
        notebook.append(b"", 1).unwrap();
        assert!(!notebook.dir().exists(), "nothing was written");
    }

    #[test]
    fn changes_are_read_in_the_order_they_were_written_and_go_with_a_save() {
        let (_tmp, notebook) = notebook();
        notebook.append(b"one", 1).unwrap();
        notebook.append(b"two", 2).unwrap();
        let loaded = notebook.load().unwrap();
        assert_eq!(loaded.state, None);
        assert_eq!(loaded.updates, vec![b"one".to_vec(), b"two".to_vec()]);

        notebook.save_state(b"STATE", &Summary { notes: 2, files: vec!["a".repeat(64)] }).unwrap();
        let loaded = notebook.load().unwrap();
        assert_eq!(loaded.state.as_deref(), Some(&b"STATE"[..]));
        assert!(loaded.updates.is_empty(), "the log was emptied");
        notebook.append(b"three", 3).unwrap();
        assert_eq!(notebook.load().unwrap().updates, vec![b"three".to_vec()]);
        assert_eq!(notebook.held(), vec!["a".repeat(64)]);
    }

    #[test]
    fn the_state_before_is_kept_in_the_history_now_and_then() {
        let (_tmp, notebook) = notebook();
        notebook.save_state(b"1", &Summary::default()).unwrap();
        assert_eq!(kept(&notebook), 0, "there was no state before");
        notebook.save_state(b"2", &Summary::default()).unwrap();
        assert_eq!(kept(&notebook), 1);
        let entry = fs::read_dir(notebook.dir().join(HISTORY)).unwrap().next().unwrap().unwrap();
        assert_eq!(fs::read(entry.path()).unwrap(), b"1");
        notebook.save_state(b"3", &Summary::default()).unwrap();
        assert_eq!(kept(&notebook), 1, "not twice within the interval");
    }

    #[test]
    fn the_folder_is_kept_as_it_was_before_snippets_once_and_without_the_copies_of_the_store() {
        let (_tmp, notebook) = notebook();
        assert!(!notebook.keep_before_snippets().unwrap(), "nothing to keep where nothing was written");
        assert!(!notebook.dir().exists(), "and nothing is made");

        notebook.save_state(b"STATE", &Summary { notes: 1, files: vec![] }).unwrap();
        notebook.append(b"one", 1).unwrap();
        let dir = notebook.dir().to_owned();
        fs::create_dir_all(dir.join("inbox/1")).unwrap();
        fs::write(dir.join("inbox/1/item.json"), b"{}").unwrap();
        fs::write(dir.join(readable::ORG), b"* Note").unwrap();
        fs::create_dir_all(dir.join(readable::PICTURES)).unwrap();
        fs::write(dir.join(readable::PICTURES).join("a.png"), b"picture").unwrap();
        fs::create_dir_all(dir.join(readable::FILES)).unwrap();
        fs::write(dir.join(readable::FILES).join("thesis.pdf"), b"file").unwrap();
        fs::create_dir_all(dir.join(pieces::FOLDER)).unwrap();
        fs::write(dir.join(pieces::FOLDER).join("t"), b"piece").unwrap();
        // A copy cut off before is not taken for a whole one.
        fs::create_dir_all(dir.join(BEFORE_SNIPPETS_UNFINISHED)).unwrap();
        fs::write(dir.join(BEFORE_SNIPPETS_UNFINISHED).join("half"), b"half").unwrap();

        assert!(notebook.keep_before_snippets().unwrap());
        let kept = dir.join(BEFORE_SNIPPETS);
        assert_eq!(fs::read(kept.join(STATE)).unwrap(), b"STATE");
        assert_eq!(Notebook::at(&kept).load().unwrap(), notebook.load().unwrap(), "the document as it was");
        assert!(kept.join(INFO).exists());
        assert_eq!(fs::read(kept.join("inbox/1/item.json")).unwrap(), b"{}");
        assert_eq!(fs::read(kept.join(readable::ORG)).unwrap(), b"* Note");
        for left in [readable::PICTURES, readable::FILES, pieces::FOLDER, BEFORE_SNIPPETS, BEFORE_SNIPPETS_UNFINISHED] {
            assert!(!kept.join(left).exists(), "{left} is not kept");
        }
        assert!(!dir.join(BEFORE_SNIPPETS_UNFINISHED).exists(), "the half copy is gone");

        // Once: what is written after is not kept over it.
        notebook.append(b"two", 2).unwrap();
        assert!(!notebook.keep_before_snippets().unwrap());
        assert_eq!(Notebook::at(&kept).load().unwrap().updates, vec![b"one".to_vec()]);
        assert_eq!(notebook.load().unwrap().updates, vec![b"one".to_vec(), b"two".to_vec()]);
    }

    #[test]
    fn what_was_said_of_the_files_is_read_back_and_a_broken_record_says_nothing() {
        let (_tmp, notebook) = notebook();
        let files = vec!["b".repeat(64), "c".repeat(64)];
        notebook.save_state(b"S", &Summary { notes: 5, files: files.clone() }).unwrap();
        assert_eq!(notebook.held(), files);
        let info: serde_json::Value =
            serde_json::from_str(&fs::read_to_string(notebook.dir().join(INFO)).unwrap()).unwrap();
        assert_eq!(info["notes"], 5);
        assert!(info["modified"].as_str().unwrap().starts_with("20"));

        fs::write(notebook.dir().join(INFO), "{ not json").unwrap();
        assert!(notebook.held().is_empty());
        fs::remove_file(notebook.dir().join(INFO)).unwrap();
        assert!(notebook.held().is_empty());
    }

    #[test]
    fn what_is_said_of_the_files_between_two_savings_is_read_back_and_the_rest_stays() {
        let (_tmp, notebook) = notebook();
        let said = |notebook: &Notebook| -> serde_json::Value {
            serde_json::from_str(&fs::read_to_string(notebook.dir().join(INFO)).unwrap()).unwrap()
        };
        // Said of a notebook that was never written: with no notes counted, and no time of a saving.
        let first = vec!["a".repeat(64)];
        notebook.say_held(&first).unwrap();
        assert_eq!(notebook.held(), first);
        assert_eq!((said(&notebook)["notes"].clone(), said(&notebook)["modified"].clone()), (0.into(), "".into()));
        assert_eq!(notebook.load().unwrap(), Loaded::default(), "nothing of the document is written by it");

        notebook.save_state(b"S", &Summary { notes: 5, files: vec!["b".repeat(64)] }).unwrap();
        let saved = said(&notebook);
        let now = vec!["b".repeat(64), "c".repeat(64)];
        notebook.say_held(&now).unwrap();
        assert_eq!(notebook.held(), now, "what is said is read again");
        assert_eq!(said(&notebook)["notes"], 5, "the count of the notes stays");
        assert_eq!(said(&notebook)["modified"], saved["modified"], "and when it was saved");
        assert_eq!(notebook.load().unwrap().state.as_deref(), Some(&b"S"[..]), "the document is as it was");
        notebook.say_held(&[]).unwrap();
        assert!(notebook.held().is_empty(), "that the notes hold nothing is said too");
        assert_eq!(said(&notebook)["notes"], 5);

        // Over what cannot be read it is said anew.
        fs::write(notebook.dir().join(INFO), "{ not json").unwrap();
        notebook.say_held(&first).unwrap();
        assert_eq!(notebook.held(), first);
    }
}
