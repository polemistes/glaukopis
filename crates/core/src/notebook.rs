//! The notebook on disk, and Snippets, which it became: a document each
//! outside all projects, kept as a project's is (see `projects`):
//!
//! ```text
//! notebook/state.bin      the document as one update
//! notebook/updates.log    changes since, each in a record (see `projects::history`)
//! ```
//!
//! Nothing is written in them any more but what the synchronization brings
//! from another computer. The interface reads them once, to make documents of
//! what they hold (`src/lib/notebook/converting.ts`), and they stay on the
//! disk as they were, with what else earlier versions wrote beside them.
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

use crate::error::{IoContext, Result};
use crate::paths::DataDir;
use crate::projects::history::{Record, append_record};
use crate::projects::{LOG, STATE, read_log};
use crate::tr;

pub mod cut;
pub mod facts;
pub mod firefox;
pub mod host;
pub mod inbox;
pub mod into_document;
pub mod note_window;
pub mod pieces;
pub mod shared;
pub mod smaller;

pub use facts::{Camera, Facts, Pixels, Place, facts, facts_of};

/// The notebook's document where it is kept.
#[derive(Debug)]
pub struct Notebook {
    dir: PathBuf,
    /// One at a time reads it or adds a change.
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
    /// 1970, saying whether it was made here or came from another computer of
    /// the writer's. It is on disk when this returns. An empty change is
    /// passed over.
    pub fn append_change(&self, update: &[u8], here: bool, time: i64) -> Result<()> {
        if update.is_empty() {
            return Ok(());
        }
        let _writing = self.hold();
        fs::create_dir_all(&self.dir).context(|| tr!("io-creating", path = &self.dir))?;
        append_record(&self.dir.join(LOG), &Record::change(update.to_vec(), here, time))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn changes_are_read_in_the_order_they_were_written_and_one_never_written_is_empty_with_no_folder_made() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let notebook = Notebook::new(&data);
        assert_eq!(notebook.load().unwrap(), Loaded::default());
        notebook.append_change(b"", true, 1).unwrap();
        assert!(!notebook.dir().exists(), "nothing was written");

        notebook.append_change(b"one", true, 1).unwrap();
        notebook.append_change(b"two", false, 2).unwrap();
        let loaded = notebook.load().unwrap();
        assert_eq!(loaded.updates, vec![b"one".to_vec(), b"two".to_vec()]);
        assert_eq!(loaded.state, None);
        // The state that an earlier version saved comes before them.
        fs::write(notebook.dir().join(STATE), b"STATE").unwrap();
        assert_eq!(notebook.load().unwrap().state.as_deref(), Some(&b"STATE"[..]));
    }
}
