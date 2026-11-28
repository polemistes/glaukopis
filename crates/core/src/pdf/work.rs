//! What the tasks of a PDF done in a process of their own have in common
//! (`smaller`, `pages`): how a failure crosses between the processes, and the
//! folder a task is given to work in.

use std::path::Path;

use serde::{Deserialize, Serialize};

use crate::error::{Error, IoContext, Result};
use crate::export::tools::STOPPED;
use crate::tr;

/// How the work failed, in words that can cross between the processes.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(super) struct Failure {
    kind: String,
    message: String,
}

impl Failure {
    pub(super) fn of(e: &Error) -> Failure {
        Failure { kind: e.kind().to_owned(), message: e.to_string() }
    }

    pub(super) fn error(self) -> Error {
        match self.kind.as_str() {
            "locked" => Error::Refused { kind: "locked", message: self.message },
            STOPPED => Error::Refused { kind: STOPPED, message: self.message },
            _ => Error::invalid(self.message),
        }
    }
}

/// A folder of its own in `work` for what the child is asked and gives, gone afterwards.
pub(super) fn place_in(work: &Path) -> Result<tempfile::TempDir> {
    std::fs::create_dir_all(work).context(|| tr!("io-creating", path = work))?;
    tempfile::Builder::new().prefix("pdf-").tempdir_in(work).context(|| tr!("io-creating-directory-in", path = work))
}
