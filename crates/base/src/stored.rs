//! Where the files of a library lie: by the hash of what they hold, so that
//! the same file is never there twice. Putting them there, and taking them
//! away, is the library's (`crates/core/src/library/attachments.rs`).

use std::fs;
use std::path::{Component, Path, PathBuf};

use sha2::{Digest, Sha256};

use crate::error::{Error, Result};
use crate::fsutil::safe_file_name;
use crate::tr;

/// The directory name under the library directory.
pub const DIR: &str = "attachments";

/// The hash of what a file holds, as the store names it.
pub fn hash_bytes(bytes: &[u8]) -> String {
    hex(&Sha256::digest(bytes))
}

/// A hash as it is written.
pub fn hex(bytes: &[u8]) -> String {
    const DIGITS: &[u8; 16] = b"0123456789abcdef";
    let mut s = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        s.push(DIGITS[(b >> 4) as usize] as char);
        s.push(DIGITS[(b & 15) as usize] as char);
    }
    s
}

/// The directory, relative to the library, where content with this hash lies.
pub fn hash_dir(hash: &str) -> String {
    format!("{DIR}/{}/{}", &hash[..2], hash)
}

/// Whether a name is a hash as the store names its directories.
pub fn is_hash(text: &str) -> bool {
    text.len() == 64 && text.bytes().all(|b| b.is_ascii_hexdigit())
}

/// The hash a stored path belongs to.
pub fn hash_of_path(relative: &str) -> Option<&str> {
    let mut parts = relative.split('/');
    if parts.next()? != DIR {
        return None;
    }
    parts.next()?;
    let hash = parts.next()?;
    (hash.len() == 64 && hash.bytes().all(|b| b.is_ascii_hexdigit())).then_some(hash)
}

/// Resolves a stored path, refusing anything that would leave the library directory.
pub fn absolute(library_dir: &Path, relative: &str) -> Result<PathBuf> {
    let rel = Path::new(relative);
    let safe = rel.components().all(|c| matches!(c, Component::Normal(_)));
    if !safe || relative.is_empty() {
        return Err(Error::invalid(tr!("core-library-not-in-library", path = relative)));
    }
    Ok(library_dir.join(rel))
}

/// How old a temporary file of the store must be before it is taken for what
/// a crash left behind, and not for a copy that is being made just now.
const LEFT_BEHIND: std::time::Duration = std::time::Duration::from_secs(3600);

/// The stored path of content with this hash, if it is in the store. What is
/// no hash finds nothing (the page may send anything). A temporary file is
/// never the stored file: it may be a copy cut short by a crash, and one an
/// hour old is cleared away.
pub fn find_by_hash(library_dir: &Path, hash: &str) -> Option<String> {
    if !is_hash(hash) {
        return None;
    }
    let dir = hash_dir(hash);
    let entries = fs::read_dir(library_dir.join(&dir)).ok()?;
    let mut found = None;
    for e in entries.flatten() {
        if !e.file_type().map(|t| t.is_file()).unwrap_or(false) {
            continue;
        }
        let name = e.file_name().to_string_lossy().into_owned();
        if name.starts_with(".tmp-") {
            let stale = e.metadata().and_then(|m| m.modified()).ok().and_then(|t| t.elapsed().ok());
            if stale.is_some_and(|age| age > LEFT_BEHIND)
                && let Err(err) = fs::remove_file(e.path())
            {
                tracing::warn!(%err, name, "could not clear away a copy cut short");
            }
            continue;
        }
        if found.is_none() {
            found = Some(format!("{dir}/{name}"));
        }
    }
    found
}

/// The stored path content with this hash is given under a name: where a
/// file that comes from elsewhere is kept (`Library::keep_arrived`).
pub fn path_for(hash: &str, name: &str) -> String {
    format!("{}/{}", hash_dir(hash), safe_file_name(name, "file"))
}
