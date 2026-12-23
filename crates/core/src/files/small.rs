//! Where the thumbnails of the files lie, and how they go. They are made in
//! `images/small.rs`, which can draw the first page of a PDF.

use std::fs;
use std::path::{Path, PathBuf};

/// Where the thumbnails are, in the library's directory.
pub const DIR: &str = "small";

/// The thumbnail that was made of a file before, where there is one.
pub(crate) fn kept(library_dir: &Path, hash: &str) -> Option<Vec<u8>> {
    ["png", "jpg"].iter().find_map(|ending| fs::read(file_of(library_dir, hash, ending)).ok())
}

/// Where the thumbnail of a file lies, with this ending.
pub(crate) fn file_of(library_dir: &Path, hash: &str, ending: &str) -> PathBuf {
    library_dir.join(DIR).join(format!("{hash}.{ending}"))
}

/// Takes away the thumbnail of a file, as the file goes or is replaced.
pub fn forget(library_dir: &Path, hash: &str) {
    for ending in ["png", "jpg"] {
        let _ = fs::remove_file(file_of(library_dir, hash, ending));
    }
}
