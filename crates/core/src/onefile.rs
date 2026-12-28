//! What the files that Glaukopis gives to others have in common: a project as one
//! file (`projectfile.rs`) and a document type as one (`templates/file.rs`) are
//! each a zip, which says what it is, has its parts, and carries the files of the
//! library that it shows:
//!
//! ```text
//! manifest.json            the form, the name, when and by what it was written
//! pictures.json            what the library says of each file that comes with it
//! pictures/<hash>.<ext>    the pictures
//! fonts/<hash>.<ext>       the fonts, and the profiles of presses
//! ```
//!
//! Here these are written and read; the rest is each file's own.

use std::collections::HashSet;
use std::io::{Read, Seek, Write};

use serde::{Deserialize, Serialize};

use crate::error::{Error, IoContext, Result};
use crate::files::MOST_FONT_BYTES;
use crate::files::attachments::is_hash;
use crate::files::figures::{self, Image, Images, KeepImages};
use crate::notices;
use crate::tr;

pub(crate) const MANIFEST: &str = "manifest.json";
const PICTURES: &str = "pictures.json";
const PICTURE_DIR: &str = "pictures/";
const FONT_DIR: &str = "fonts/";

/// The most what is said of the pictures may hold.
pub(crate) const MOST_SAID: u64 = 64 << 20;

/// What a project file says of itself.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Manifest {
    pub format: u32,
    pub name: String,
    pub description: String,
    /// When it was written.
    pub written: String,
    /// By which version of the application.
    pub app: String,
}

/// What a file of Glaukopis holds: a document, or a document type of the
/// writer's own (`templates/file.rs`), which is written by the same means
/// and said in its own words where it cannot be read or written.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Holds {
    Document,
    Type,
}

impl Holds {
    pub(crate) fn unreadable(self, e: impl std::fmt::Display) -> Error {
        let error = e.to_string();
        Error::invalid(match self {
            Holds::Document => tr!("core-projectfile-unreadable", error = error),
            Holds::Type => tr!("core-types-file-unreadable", error = error),
        })
    }

    pub(crate) fn unwritable(self, e: impl std::fmt::Display) -> Error {
        let error = e.to_string();
        Error::invalid(match self {
            Holds::Document => tr!("core-projectfile-unwritable", error = error),
            Holds::Type => tr!("core-types-file-unwritable", error = error),
        })
    }

    fn too_large(self, name: &str) -> Error {
        Error::invalid(match self {
            Holds::Document => tr!("core-projectfile-too-large", name = name),
            Holds::Type => tr!("core-types-file-too-large", name = name),
        })
    }

    fn reading(self) -> String {
        match self {
            Holds::Document => tr!("core-projectfile-reading"),
            Holds::Type => tr!("core-types-file-reading"),
        }
    }
}

/// What a project file says of a picture that comes with it: what the
/// library knows of it. Files written before kept a caption and notes here
/// too; they are not read.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Picture {
    pub hash: String,
    pub extension: String,
    pub name: String,
    pub size: u64,
    pub width: Option<u32>,
    pub height: Option<u32>,
    pub alt: String,
}

impl Picture {
    fn of(image: &Image, size: u64) -> Self {
        Picture {
            hash: image.hash.clone(),
            extension: image.extension.clone(),
            name: image.name.clone(),
            size,
            width: image.width,
            height: image.height,
            alt: image.alt.clone(),
        }
    }

    fn image(&self) -> Image {
        Image {
            hash: self.hash.clone(),
            name: self.name.clone(),
            extension: self.extension.clone(),
            width: self.width,
            height: self.height,
            alt: self.alt.clone(),
        }
    }
}

/// How a part of a file is written that is not packed already: packed.
pub(crate) fn packed() -> zip::write::SimpleFileOptions {
    zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated)
}

/// Writes one part of a file.
pub(crate) fn put_part<W: Write + Seek>(
    zip: &mut zip::ZipWriter<W>,
    name: &str,
    bytes: &[u8],
    options: zip::write::SimpleFileOptions,
    holds: Holds,
) -> Result<()> {
    zip.start_file(name, options).map_err(|e| holds.unwritable(e))?;
    zip.write_all(bytes).map_err(|e| holds.unwritable(e))
}

/// Writes the files of the library that a file carries, the pictures and
/// the fonts, each once, by its hash; and what the library says of each. One
/// the library does not have is left out.
pub(crate) fn put_files<W: Write + Seek>(
    zip: &mut zip::ZipWriter<W>,
    pictures: &[String],
    fonts: &[String],
    images: &impl Images,
    holds: Holds,
) -> Result<()> {
    let packed = packed();
    // Pictures are packed already.
    let stored =
        zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Stored).large_file(true);
    let mut put = |name: &str, bytes: &[u8], options| put_part(zip, name, bytes, options, holds);
    let mut said: Vec<Picture> = Vec::new();
    let mut seen = HashSet::new();
    let pictures = pictures.iter().map(|hash| (PICTURE_DIR, hash));
    for (dir, hash) in pictures.chain(fonts.iter().map(|hash| (FONT_DIR, hash))) {
        if !seen.insert(hash.as_str()) {
            continue;
        }
        let Some((image, path)) = images.image(hash) else { continue };
        let Ok(bytes) = std::fs::read(&path) else { continue };
        let options = if image.extension == "svg" || dir == FONT_DIR { packed } else { stored };
        put(&format!("{dir}{}.{}", image.hash, image.extension), &bytes, options)?;
        said.push(Picture::of(&image, bytes.len() as u64));
    }
    put(PICTURES, serde_json::to_string_pretty(&said)?.as_bytes(), packed)
}

/// Reads one part of a file of what it holds, no more than `most` bytes of it.
pub(crate) fn part_of<R: Read + Seek>(
    archive: &mut zip::ZipArchive<R>,
    name: &str,
    most: u64,
    holds: Holds,
) -> Result<Option<Vec<u8>>> {
    let file = match archive.by_name(name) {
        Ok(file) => file,
        Err(zip::result::ZipError::FileNotFound) => return Ok(None),
        Err(e) => return Err(holds.unreadable(e)),
    };
    if file.size() > most {
        return Err(holds.too_large(name));
    }
    let mut bytes = Vec::with_capacity(file.size() as usize);
    file.take(most + 1).read_to_end(&mut bytes).context(|| holds.reading())?;
    if bytes.len() as u64 > most {
        return Err(holds.too_large(name));
    }
    Ok(Some(bytes))
}

/// A file of the library that a file carries: the name of its part, its hash and its extension, and the most it may hold.
struct Carried {
    part: String,
    hash: String,
    extension: String,
    most: u64,
}

/// The files of the library that a file carries, the pictures and the fonts. Only a part named by a hash is one: no name
/// of the file is ever a path here.
fn carried_in<R: Read + Seek>(archive: &zip::ZipArchive<R>) -> Vec<Carried> {
    let carried = archive.file_names().filter_map(|part| {
        // A font may be larger than a picture (`files::MOST_FONT_BYTES`).
        let (within, most) = match part.strip_prefix(PICTURE_DIR) {
            Some(within) => (within, figures::MAX_BYTES),
            None => (part.strip_prefix(FONT_DIR)?, MOST_FONT_BYTES),
        };
        let (hash, extension) = within.split_once('.').filter(|(hash, _)| is_hash(hash))?;
        Some(Carried { part: part.to_owned(), hash: hash.to_owned(), extension: extension.to_owned(), most })
    });
    carried.collect()
}

/// Reads the files of the library that a file carries, and keeps none of them: so one that cannot be read is known
/// before any is taken in.
pub(crate) fn read_through<R: Read + Seek>(archive: &mut zip::ZipArchive<R>, holds: Holds) -> Result<()> {
    for Carried { part, most, .. } in carried_in(archive) {
        part_of(archive, &part, most, holds)?;
    }
    Ok(())
}

/// Reads the files of the library that a file carries, giving each that is
/// `wanted` by its hash to `each` as it is read, with what the file says of it.
pub(crate) fn files_in<R: Read + Seek>(
    archive: &mut zip::ZipArchive<R>,
    holds: Holds,
    wanted: &dyn Fn(&str) -> bool,
    each: &mut dyn FnMut(Picture, Vec<u8>),
) -> Result<()> {
    // What the file says of its pictures. When it cannot be read, the
    // pictures of a document still come, without their names and alt texts,
    // and the writer is told so: those were written on the other computer.
    let said: Vec<Picture> = match part_of(archive, PICTURES, MOST_SAID, holds)? {
        Some(bytes) => match serde_json::from_slice(&bytes) {
            Ok(said) => said,
            Err(e) if holds == Holds::Type => return Err(holds.unreadable(e)),
            Err(e) => {
                let cause = e.to_string();
                tracing::warn!(%cause, "what a project file says of its pictures could not be read");
                notices::tell(move || tr!("core-projectfile-pictures-unreadable", cause = &cause));
                Vec::new()
            }
        },
        None => Vec::new(),
    };
    for Carried { part, hash, extension, most } in carried_in(archive) {
        if !wanted(&hash) {
            continue;
        }
        let Some(bytes) = part_of(archive, &part, most, holds)? else { continue };
        let picture = said.iter().find(|p| p.hash == hash).cloned();
        each(picture.unwrap_or_else(|| Picture { hash, extension, ..Default::default() }), bytes);
    }
    Ok(())
}

/// Takes the pictures of a file into the library. One the library has is
/// the same picture, and what the library says of it is kept; one it lacks
/// is added, with what the file says of it. A picture that is not what its
/// name says is left out. Returns how many were added.
pub fn take_pictures(store: &impl KeepImages, pictures: &[(Picture, Vec<u8>)]) -> usize {
    let mut added = 0;
    for (said, bytes) in pictures {
        match store.keep(&said.image(), bytes) {
            Ok(true) => added += 1,
            Ok(false) => {}
            Err(e) => tracing::warn!(%e, hash = %said.hash, "a picture of a project file was left out"),
        }
    }
    added
}
