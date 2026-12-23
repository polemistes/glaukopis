//! Profiles of printing presses among the files of the library: one that a
//! printer sent, which the writer adds where a document is exported for a
//! press. The document carries it as it carries its fonts, by its hash, so
//! that it is asked for the same press on another computer, and by those it
//! is shared with (`crates/pages/src/tell/pdf/press.rs` makes the inks of it).

use std::path::Path;
use std::sync::{Mutex, PoisonError};

use serde::Serialize;

use super::Library;
use crate::error::{Error, IoContext, Result};
use crate::files::{self, attachments, figures};
use crate::tr;
use crate::written::times::now;
use glaukopis_pages::said_of_profile;

/// A file of a profile of a press, as a document that carries it knows it.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ProfileFile {
    pub hash: String,
    pub name: String,
    /// The ending of its name, in small letters.
    pub extension: String,
    /// What the profile says that it is.
    pub said: String,
}

/// Whether some bytes are a profile of colours (ICC), by what every such says at the same place.
pub fn is_profile(bytes: &[u8]) -> bool {
    bytes.get(36..40) == Some(b"acsp")
}

/// Takes a file into the library as a profile of a press, for a document to
/// carry: once, at the top of the files, in no folder. What is no profile of
/// a press that prints in four inks is not taken in, and what is wrong with
/// it is said. The library is held only while it is entered.
pub fn take_in(library: &Mutex<Library>, path: &Path) -> Result<ProfileFile> {
    let name = path.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default();
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    if bytes.len() as u64 > figures::MAX_BYTES {
        return Err(Error::Invalid(tr!("core-pages-press-too-large", name = &name)));
    }
    if !is_profile(&bytes) {
        return Err(Error::Invalid(tr!("core-pages-press-not-inks", name = &name)));
    }
    let said = said_of_profile(&name, &bytes)?;
    let held = || library.lock().unwrap_or_else(PoisonError::into_inner);
    let dir = held().dir().to_owned();
    let stored = attachments::store_file(&dir, path, &name)?;
    let hash = attachments::hash_of_path(&stored).unwrap_or_default().to_owned();
    let mut library = held();
    library.enter_taken(&[files::Taken { stored, folders: Vec::new(), origin: path.display().to_string() }], None)?;
    let name = library.files.get(&hash).map(|record| record.name.clone()).unwrap_or(name);
    drop(library);
    let extension = name.rsplit_once('.').map(|(_, ending)| ending.to_ascii_lowercase()).unwrap_or_default();
    Ok(ProfileFile { hash, name, extension, said })
}

impl Library {
    /// Keeps a file of a profile of a press that came from elsewhere, with a
    /// document that is shared or was carried in a file, where it is one and
    /// holds what its hash says: at the top of the files, in no folder.
    /// Whether it is new.
    pub fn keep_profile(&mut self, hash: &str, name: &str, bytes: &[u8]) -> Result<bool> {
        if !is_profile(bytes) {
            return Err(Error::invalid("the file is not a profile"));
        }
        if bytes.len() as u64 > figures::MAX_BYTES || attachments::hash_bytes(bytes) != hash {
            return Err(Error::invalid("what arrived is not the profile that was asked for"));
        }
        let new = self.files.get(hash).is_none();
        let ending = if name.to_ascii_lowercase().ends_with(".icm") { "icm" } else { "icc" };
        // Kept anew where the library knows of it and has lost its file.
        let stored = attachments::store_bytes(&self.dir, bytes, &figures::shown_name(name, ending))?;
        if !self.files.adopt(hash, None, None) {
            self.files.record(&stored, None, None, &now());
        }
        self.save_files()?;
        Ok(new)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::files::figures::{Image, Images, KeepImages};
    use glaukopis_pages::resources;

    fn library(dir: &tempfile::TempDir) -> Mutex<Library> {
        Mutex::new(Library::open_at(&dir.path().join("library")).unwrap())
    }

    fn coated() -> Vec<u8> {
        std::fs::read(resources().join("press/FOGRA39L_coated.icc")).unwrap()
    }

    #[test]
    fn a_profile_of_a_press_is_taken_in_once_and_says_what_it_is() {
        let tmp = tempfile::tempdir().unwrap();
        let library = library(&tmp);
        let file = tmp.path().join("From the printer.icc");
        std::fs::write(&file, coated()).unwrap();
        let taken = take_in(&library, &file).unwrap();
        assert_eq!((taken.name.as_str(), taken.extension.as_str()), ("From the printer.icc", "icc"));
        assert!(taken.said.contains("FOGRA39"), "{}", taken.said);
        assert_eq!(taken.hash, attachments::hash_bytes(&coated()));
        assert_eq!(
            std::fs::read(figures::file_of(library.lock().unwrap().dir(), &taken.hash).unwrap()).unwrap(),
            coated()
        );
        // Asked for again, it is the same file.
        assert_eq!(take_in(&library, &file).unwrap(), taken);
        assert_eq!(library.lock().unwrap().files.files().len(), 1);
    }

    #[test]
    fn what_is_no_profile_of_a_press_is_not_taken_in() {
        let tmp = tempfile::tempdir().unwrap();
        let library = library(&tmp);
        let screen = tmp.path().join("screen.icc");
        std::fs::write(&screen, moxcms::ColorProfile::new_srgb().encode().unwrap()).unwrap();
        let words = tmp.path().join("words.icc");
        std::fs::write(&words, "no profile at all").unwrap();
        for file in [&screen, &words] {
            let refused = take_in(&library, file).unwrap_err().to_string();
            assert!(refused.contains(file.file_name().unwrap().to_str().unwrap()), "{refused}");
        }
        assert!(library.lock().unwrap().files.files().is_empty());
    }

    #[test]
    fn a_profile_that_comes_from_elsewhere_is_kept() {
        let tmp = tempfile::tempdir().unwrap();
        let library = library(&tmp);
        let bytes = coated();
        let of = |name: &str| Image {
            hash: attachments::hash_bytes(&bytes),
            name: name.into(),
            extension: "icc".into(),
            ..Default::default()
        };
        assert!(library.keep(&of("../Press.exe"), &bytes).unwrap());
        let (kept, path) = library.image(&attachments::hash_bytes(&bytes)).unwrap();
        assert_eq!((kept.name.as_str(), std::fs::read(path).unwrap()), ("Press.icc", bytes.clone()));
        assert!(!library.keep(&of("Press.icc"), &bytes).unwrap(), "it is there");
        // Not one that is another than was asked for.
        assert!(library.lock().unwrap().keep_profile(&"0".repeat(64), "Press.icc", &bytes).is_err());
        assert_eq!(library.lock().unwrap().files.files().len(), 1);
    }
}
