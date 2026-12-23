//! Fonts among the files of the library: those that a document is set in and
//! does not find with Glaukopis on every computer. The document carries them
//! as it carries its pictures, by their hashes, so that it has the same lines
//! wherever it goes (`pages/fonts.rs`).

use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};

use serde::Serialize;

use super::Library;
use crate::error::{Error, IoContext, Result};
use crate::files::{self, attachments, figures};
use crate::tr;
use crate::written::times::now;

/// A file of a font, as a document that carries it knows it.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct FontFile {
    /// The file of the computer that it was taken from.
    pub from: PathBuf,
    pub hash: String,
    pub name: String,
    /// The ending of its name, in small letters.
    pub extension: String,
    /// The fonts that are in it: more than one where it is a collection.
    pub families: Vec<String>,
}

/// The most a file of a font may hold, wherever one passes: taken in, kept as
/// it comes from elsewhere, read out of the file of a project. Far more than
/// any font has, only so that what says that it is one cannot take all the
/// memory. The limit of Glaukopis' own, `figures::MAX_BYTES`, is for pictures:
/// a font larger than that is carried all the same, and the writer is told so
/// and may leave it out (`document/carrying-fonts.ts`).
pub const MOST_BYTES: u64 = 1 << 29;

/// Takes files of fonts of this computer into the library, for a document to
/// carry: each once, at the top of the files, in no folder. What is no font
/// of the computer is never taken in, whoever asks. One that could not be
/// taken in is left out, and the log says why. The library is held only
/// while one is entered.
pub fn take_in(library: &Mutex<Library>, wanted: &[PathBuf]) -> Vec<FontFile> {
    let mut out = Vec::new();
    for path in wanted {
        if !glaukopis_pages::is_font_of_computer(path) {
            tracing::warn!(path = %path.display(), "a file that is no font of this computer was asked for as one");
            continue;
        }
        match take_in_one(library, path) {
            Ok(Some(file)) => out.push(file),
            Ok(None) => {}
            Err(e) => tracing::warn!(path = %path.display(), %e, "a font could not be taken in"),
        }
    }
    out
}

fn take_in_one(library: &Mutex<Library>, path: &Path) -> Result<Option<FontFile>> {
    let held = || library.lock().unwrap_or_else(PoisonError::into_inner);
    let name = path.file_name().map(|name| name.to_string_lossy().into_owned()).unwrap_or_default();
    let size = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    if size > MOST_BYTES {
        tracing::warn!(name, size, "a file is too large to be a font");
        return Ok(None);
    }
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let dir = held().dir().to_owned();
    let stored = attachments::store_file(&dir, path, &name)?;
    let hash = attachments::hash_of_path(&stored).unwrap_or_default().to_owned();
    let origin = path.display().to_string();
    let mut library = held();
    library.enter_taken(&[files::Taken { stored, folders: Vec::new(), origin }], None)?;
    let name = library.files.get(&hash).map(|record| record.name.clone()).unwrap_or(name);
    drop(library);
    let extension = name.rsplit_once('.').map(|(_, ending)| ending.to_ascii_lowercase()).unwrap_or_default();
    Ok(Some(FontFile {
        from: path.to_owned(),
        hash,
        name,
        extension,
        families: glaukopis_pages::font_families_in(bytes),
    }))
}

/// The files of fonts among those of the library, by their hashes, as a
/// document carries them: for a type of the writer's own, which names the
/// fonts it carries by their hashes alone (step 22 of the typesetting). What
/// is not there, or is no font, is left out.
pub fn of_library(library: &Mutex<Library>, hashes: &[String]) -> Vec<FontFile> {
    let mut out = Vec::new();
    for hash in hashes {
        let held = library.lock().unwrap_or_else(PoisonError::into_inner);
        let Some(path) = figures::file_of(held.dir(), hash) else { continue };
        let name = held.files.get(hash).map(|record| record.name.clone());
        drop(held);
        let Ok(bytes) = std::fs::read(&path) else { continue };
        if glaukopis_pages::font_ending(&bytes).is_none() {
            continue;
        }
        let name =
            name.unwrap_or_else(|| path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default());
        let extension = name.rsplit_once('.').map(|(_, ending)| ending.to_ascii_lowercase()).unwrap_or_default();
        out.push(FontFile {
            from: path,
            hash: hash.clone(),
            name,
            extension,
            families: glaukopis_pages::font_families_in(bytes),
        });
    }
    out
}

impl Library {
    /// Keeps a file of a font that came from elsewhere, with a document that
    /// is shared or was carried in a file, where it is one and holds what its
    /// hash says: at the top of the files, in no folder. Whether it is new.
    pub fn keep_font(&mut self, hash: &str, name: &str, bytes: &[u8]) -> Result<bool> {
        let ending = glaukopis_pages::font_ending(bytes).ok_or_else(|| Error::invalid("the file is not a font"))?;
        if bytes.len() as u64 > MOST_BYTES || attachments::hash_bytes(bytes) != hash {
            return Err(Error::invalid("what arrived is not the font that was asked for"));
        }
        let new = self.files.get(hash).is_none();
        let name = if name.trim().is_empty() {
            glaukopis_pages::font_families_in(bytes.to_vec()).swap_remove(0)
        } else {
            name.into()
        };
        // Kept anew where the library knows of it and has lost its file.
        let stored = attachments::store_bytes(&self.dir, bytes, &figures::shown_name(&name, ending))?;
        // One Snippets held alone is the library's own now, a document's.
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
    use crate::files::FileKind;
    use crate::files::figures::{Image, Images, KeepImages};
    use crate::testing::{OWN, renamed};

    fn library(dir: &tempfile::TempDir) -> Mutex<Library> {
        Mutex::new(Library::open_at(&dir.path().join("library")).unwrap())
    }

    fn own() -> Vec<u8> {
        renamed(&glaukopis_pages::resources().join("fonts/courier-prime/CourierPrime-Regular.ttf"))
    }

    #[test]
    fn a_font_of_the_computer_is_taken_in_once_and_nothing_else_is() {
        let tmp = tempfile::tempdir().unwrap();
        let library = library(&tmp);
        // A file that is a font, and not one of the computer's: whoever asks has no business with it.
        let file = tmp.path().join("own.ttf");
        std::fs::write(&file, own()).unwrap();
        assert!(take_in(&library, &[file.clone(), "/etc/passwd".into()]).is_empty());
        assert!(library.lock().unwrap().files.files().is_empty());

        let taken = take_in_one(&library, &file).unwrap().unwrap();
        assert_eq!((taken.name.as_str(), taken.extension.as_str()), ("own.ttf", "ttf"));
        assert_eq!((&taken.from, taken.families.as_slice()), (&file, &[OWN.to_owned()][..]));
        assert_eq!(library.lock().unwrap().file_view(&taken.hash).unwrap().kind, FileKind::Font);
        assert_eq!(
            std::fs::read(figures::file_of(library.lock().unwrap().dir(), &taken.hash).unwrap()).unwrap(),
            own()
        );
        // Asked for again, it is the same file.
        assert_eq!(take_in_one(&library, &file).unwrap().unwrap(), taken);
        assert_eq!(library.lock().unwrap().files.files().len(), 1);
        // Named by its hash alone, as a type of one's own names it, it is told of as it was taken in.
        let known = of_library(&library, &[taken.hash.clone(), "0".repeat(64)]);
        assert_eq!(known.len(), 1);
        assert_eq!((&known[0].hash, &known[0].name, &known[0].families), (&taken.hash, &taken.name, &taken.families));
    }

    #[test]
    fn what_comes_from_elsewhere_is_kept_where_it_is_a_font() {
        let tmp = tempfile::tempdir().unwrap();
        let library = library(&tmp);
        let of = |bytes: &[u8], name: &str| Image {
            hash: attachments::hash_bytes(bytes),
            name: name.into(),
            extension: "ttf".into(),
            ..Default::default()
        };
        let bytes = own();
        assert!(library.keep(&of(&bytes, "../Own.exe"), &bytes).unwrap());
        let (kept, path) = library.image(&attachments::hash_bytes(&bytes)).unwrap();
        assert_eq!((kept.name.as_str(), std::fs::read(path).unwrap()), ("Own.ttf", bytes.clone()));
        assert!(!library.keep(&of(&bytes, "Own.ttf"), &bytes).unwrap(), "it is there");
        // Not one by its name alone, nor one that is another than was asked for.
        assert!(library.keep(&of(b"#!/bin/sh", "Own.ttf"), b"#!/bin/sh").is_err());
        assert!(library.keep(&of(b"another", "Own.ttf"), &bytes).is_err());
        assert_eq!(library.lock().unwrap().files.files().len(), 1);

        // One whose name did not come is called what the font is.
        let nameless = renamed(&glaukopis_pages::resources().join("fonts/courier-prime/CourierPrime-Bold.ttf"));
        library.keep(&of(&nameless, ""), &nameless).unwrap();
        assert_eq!(library.image(&attachments::hash_bytes(&nameless)).unwrap().0.name, format!("{OWN}.ttf"));
    }
}
