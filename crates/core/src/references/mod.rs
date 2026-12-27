//! What a reference is, and nothing of where it is kept: the type, the fields and
//! the names of a work (`entry`), the types and fields there are (`schema`), the
//! key it is cited by (`keys`), what it has from the work it is in (`inherited`),
//! and the collections it may be in (`collections`). They are kept in the library (`library/`).

pub mod collections;
pub mod entry;
pub mod inherited;
pub mod keys;
pub mod schema;

use crate::bib;
use crate::error::{Error, Result};
use crate::tr;

pub use collections::{Collection, Collections};
pub use entry::{Draft, Entry, EntryView, Summary};

/// Reads exactly one entry from source typed by the user.
pub fn draft_from_source(source: &str) -> Result<Draft> {
    let parsed = bib::parse(source);
    if let Some(w) = parsed.warnings.first() {
        return Err(Error::invalid(tr!("core-library-line-sentence", line = w.line, message = &w.message)));
    }
    let mut entries = parsed.into_entries();
    match entries.len() {
        0 => Err(Error::invalid(tr!("core-library-no-entry"))),
        1 => Ok(Draft::from_raw(&entries.remove(0))),
        n => Err(Error::invalid(tr!("core-library-many-entries", count = n))),
    }
}
