//! A document type of the writer's own as one file, to be given to others
//! and taken in from (the plan of the typesetting, step 22): written and
//! read by the means a project as one file is (`onefile.rs`), a zip:
//!
//! ```text
//! manifest.json            the form, the type's name, when and by what it was written
//! type.json                the type whole
//! pictures.json            what the library says of each file that comes with it
//! pictures/<hash>.<ext>    the pictures in the elements that it brings for its boxes
//! fonts/<hash>.<ext>       the fonts it carries
//! style.csl                its reference style, where that is one of the writer's own
//! ```
//!
//! Taken in, each file goes among the library's, once, by its hash; the
//! style among the writer's own, unless the same is there; and the type
//! among theirs, under a new id where one of its id is there and is
//! another. A file that does not read, or names a place outside where it is
//! put, is refused whole, and nothing of it is kept.

use std::collections::BTreeSet;
use std::io::{Cursor, Read, Seek};
use std::path::Path;

use serde_json::Value;

use super::{Group, PLAIN, Template, TemplateSummary, Templates};
use crate::error::{Error, IoContext, Result};
use crate::files::attachments::{hash_bytes, is_hash};
use crate::files::figures::{self, Images, KeepImages};
use crate::fsutil::write_atomic;
use crate::onefile::{
    Holds, MANIFEST, MOST_SAID, Manifest, files_in, packed, part_of, put_files, put_part, take_pictures,
};
use crate::styles::{Styles, check_style};
use crate::tr;
use crate::written::times::now;

/// What the name of a type's file ends in.
pub const ENDING: &str = "glaukopis-type";
/// The form of the file this version writes and reads.
pub const FORMAT: u32 = 1;

const TYPE: &str = "type.json";
const STYLE: &str = "style.csl";
/// The most a style may hold: far more than one does.
const MOST_STYLE: u64 = 4 << 20;

/// The files of the pictures in the elements that a type brings for its boxes, and of those that its design or an option
/// of its choices has behind pages and boxes, each once, in the order they are found.
pub fn pictures_in(template: &Template) -> Result<Vec<String>> {
    fn add(file: &str, out: &mut Vec<String>) {
        if !out.iter().any(|known| known == file) {
            out.push(file.to_owned());
        }
    }
    fn search(value: &Value, out: &mut Vec<String>) {
        match value {
            Value::String(said) => {
                if let Some(behind) = glaukopis_pages::Behind::read(said) {
                    add(&behind.file, out);
                }
            }
            Value::Object(names) => {
                let is_one = names.get("kind").and_then(Value::as_str) == Some("figure");
                if let Some(file) = names.get("file").and_then(Value::as_str).filter(|file| is_one && is_hash(file)) {
                    add(file, out);
                }
                names.values().for_each(|one| search(one, out));
            }
            Value::Array(all) => all.iter().for_each(|one| search(one, out)),
            _ => {}
        }
    }
    let mut out = Vec::new();
    search(&serde_json::to_value(&template.elements)?, &mut out);
    let options = template.choices.iter().flat_map(|choice| &choice.options).map(|option| &option.design);
    template.design.iter().chain(options).for_each(|design| search(design, &mut out));
    Ok(out)
}

impl Templates {
    /// A type of the writer's own, whole, as it is given to others. Where it
    /// is based on another of their own, which the others have not, its
    /// design is laid together with all down to it, it carries their fonts,
    /// and it is based on the nearest that comes with Glaukopis.
    fn to_give(&self, id: &str) -> Result<Template> {
        let path = self.own_file(id).filter(|path| path.is_file() && !self.folder.join(format!("{id}.json")).is_file());
        let path = path.ok_or_else(|| Error::invalid(tr!("core-types-file-not-own")))?;
        let mut template = self.read_whole(&path, 0)?;
        let chain = self.chain(template.clone())?;
        if chain.iter().skip(1).any(|t| t.group == Group::Own) {
            template.design = Some(self.design_of(id));
            let mut fonts: BTreeSet<String> = template.fonts.iter().cloned().collect();
            fonts.extend(chain.iter().filter(|t| t.group == Group::Own).flat_map(|t| t.fonts.iter().cloned()));
            template.fonts = fonts.into_iter().collect();
            let base = chain.iter().skip(1).find(|t| t.group != Group::Own).map_or(PLAIN.to_owned(), |t| t.id.clone());
            template.based_on = Some(base);
        }
        Ok(template)
    }

    /// A type of the writer's own as the bytes of its file: with the files
    /// of its fonts and of the pictures in its elements that the library has,
    /// and its reference style where that is one of the writer's own.
    pub fn file_bytes(&self, id: &str, styles: &Styles, images: &impl Images, app: &str) -> Result<Vec<u8>> {
        let template = self.to_give(id)?;
        let holds = Holds::Type;
        let manifest = Manifest {
            format: FORMAT,
            name: template.name.clone(),
            written: now(),
            app: app.to_owned(),
            ..Default::default()
        };
        let mut zip = zip::ZipWriter::new(Cursor::new(Vec::new()));
        put_part(&mut zip, MANIFEST, serde_json::to_string_pretty(&manifest)?.as_bytes(), packed(), holds)?;
        put_part(&mut zip, TYPE, serde_json::to_string_pretty(&template)?.as_bytes(), packed(), holds)?;
        let own_style = template.style.as_deref().filter(|style| styles.get(style).is_ok_and(|s| s.own));
        if let Some(style) = own_style {
            put_part(&mut zip, STYLE, styles.read(style)?.as_bytes(), packed(), holds)?;
        }
        let pictures = pictures_in(&template)?;
        put_files(&mut zip, &pictures, &template.fonts, images, holds)?;
        Ok(zip.finish().map_err(|e| holds.unwritable(e))?.into_inner())
    }

    /// Writes a type of the writer's own as a file at `path`.
    pub fn write_file(&self, id: &str, path: &Path, styles: &Styles, images: &impl Images, app: &str) -> Result<()> {
        write_atomic(path, &self.file_bytes(id, styles, images, app)?)
    }

    /// Takes in a type from its file, and gives it as the list has it.
    pub fn take_in_file(&self, path: &Path, styles: &Styles, store: &impl KeepImages) -> Result<TemplateSummary> {
        let file = std::fs::File::open(path).context(|| tr!("io-opening", path = path))?;
        self.take_in_from(std::io::BufReader::new(file), styles, store)
    }

    /// Takes in a type from what its file holds: all of it is read and
    /// found good first, and then its files are kept, its style, and itself.
    pub fn take_in_from<R: Read + Seek>(
        &self,
        source: R,
        styles: &Styles,
        store: &impl KeepImages,
    ) -> Result<TemplateSummary> {
        let holds = Holds::Type;
        let not_one = || Error::invalid(tr!("core-types-file-not-one"));
        let mut archive = zip::ZipArchive::new(source).map_err(|_| not_one())?;
        // Nothing in it may name a place outside where it would be put.
        for n in 0..archive.len() {
            let entry = archive.by_index_raw(n).map_err(|e| holds.unreadable(e))?;
            if entry.enclosed_name().is_none() {
                return Err(Error::invalid(tr!("core-types-file-outside")));
            }
        }
        let manifest = part_of(&mut archive, MANIFEST, MOST_SAID, holds)?.ok_or_else(not_one)?;
        let manifest: Manifest = serde_json::from_slice(&manifest).map_err(|_| not_one())?;
        if manifest.format == 0 {
            return Err(not_one());
        }
        if manifest.format > FORMAT {
            return Err(Error::invalid(tr!("core-types-file-later", format = manifest.format)));
        }
        let said = part_of(&mut archive, TYPE, MOST_SAID, holds)?.ok_or_else(not_one)?;
        let template: Template = serde_json::from_slice(&said).map_err(|e| holds.unreadable(e))?;
        let mut template = self.as_own(template)?;
        let style = match part_of(&mut archive, STYLE, MOST_STYLE, holds)? {
            Some(bytes) => {
                let xml = String::from_utf8(bytes).map_err(|e| holds.unreadable(e))?;
                check_style(&xml)?;
                Some(xml)
            }
            None => None,
        };

        // The files it names, each holding what its name says, and each a font or a picture.
        let mut named: BTreeSet<String> = template.fonts.iter().cloned().collect();
        named.extend(pictures_in(&template)?);
        let wanted = |hash: &str| named.contains(hash);
        let mut wrong: Option<String> = None;
        files_in(&mut archive, holds, &wanted, &mut |said, bytes| {
            let is_one = glaukopis_pages::font_ending(&bytes).is_some() || figures::kind_of(&bytes).is_some();
            if wrong.is_none() && (hash_bytes(&bytes) != said.hash || !is_one) {
                wrong = Some(if said.name.is_empty() { said.hash } else { said.name });
            }
        })?;
        if let Some(name) = wrong {
            return Err(Error::invalid(tr!("core-types-file-not-as-named", name = name)));
        }

        if let (Some(id), Some(xml)) = (template.style.clone(), style) {
            template.style = Some(styles.take_in(&id, &xml)?);
        }
        // One at a time, as a project's file has them kept: each may hold 50 MB.
        files_in(&mut archive, holds, &wanted, &mut |said, bytes| {
            take_pictures(store, &[(said, bytes)]);
        })?;
        self.keep_taken_in(template)
    }

    /// Keeps a type that was taken in among the writer's own: under its id
    /// where no type has it; as it is where one of theirs of that id is the
    /// same; else under a new id made of its name.
    fn keep_taken_in(&self, template: Template) -> Result<TemplateSummary> {
        let ours = self.own_file(&template.id).filter(|_| !self.folder.join(format!("{}.json", template.id)).is_file());
        match ours {
            Some(path) if path.is_file() => {
                let there: Option<Value> =
                    std::fs::read(&path).ok().and_then(|bytes| serde_json::from_slice(&bytes).ok());
                if there.is_some_and(|there| there == serde_json::to_value(&template).unwrap_or_default()) {
                    let whole = self.read_whole(&path, 0)?;
                    return Ok(self.summary(whole));
                }
                self.write_own(template, false)
            }
            Some(_) => self.write_own(template, true),
            None => self.write_own(template, false),
        }
    }
}

#[cfg(test)]
mod tests;
