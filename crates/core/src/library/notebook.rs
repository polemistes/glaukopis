//! The files that come in through the Inbox, taken into the library's store
//! (see `crate::notebook`): files of the library as any other, whose record
//! says that they came so (`FileRecord::collected`).

use crate::error::{Error, Result};
use crate::tr;

use super::{FileView, Library};
use crate::files::{self, FileKind, attachments, figures};
use crate::written::times::now;

/// Whether an origin is no more than the path of a file it was copied from:
/// an address says more, and takes its place.
fn is_path(origin: &str) -> bool {
    !origin.contains("://")
}

impl Library {
    /// Enters a file of the store that came in through the Inbox: one the
    /// record does not know is in no folder; one the library has stays where
    /// it is, and has come in so too. Whether the record changed.
    fn enter_collected(&mut self, stored: &str, origin: Option<&str>) -> bool {
        let stored = &self.under_its_name(stored.to_owned());
        let Some(hash) = attachments::hash_of_path(stored) else { return false };
        let known = self.files.get(hash).map(|r| r.collected);
        // A path that moved is brought up to date; nothing else of a known one.
        let changed = self.files.record(stored, None, origin, &now());
        if known == Some(true) {
            return changed;
        }
        let Ok(file) = self.files.get_mut(hash) else { return changed };
        file.collected = true;
        if known.is_none() {
            self.files.measure(&self.dir, hash);
        }
        true
    }

    /// Enters files that were copied into the store by `files::store_paths`
    /// as files that came in through the Inbox (`enter_collected`), the record written once.
    /// Gives each as `file_view` shows it, in the order given.
    pub fn notebook_take(&mut self, taken: &[files::Taken]) -> Result<Vec<FileView>> {
        let mut changed = false;
        for t in taken {
            changed |= self.enter_collected(&t.stored, Some(&t.origin));
        }
        if changed {
            self.save_files()?;
        }
        Ok(taken
            .iter()
            .filter_map(|t| attachments::hash_of_path(&t.stored))
            .filter_map(|hash| self.file_view(hash))
            .collect())
    }

    /// Enters files that were copied into the store, each made from a file
    /// of the store (the halves of an image split, the plan of the pages of
    /// a scan, stage 5), as `notebook_take` enters them, and each given the
    /// file it was made from where it had none, the record written once.
    /// Gives each as `file_view` shows it, in the order given. An image that
    /// was in the store already, by its hash, is that file, as it is.
    pub fn notebook_take_made(&mut self, taken: &[(files::Taken, String)]) -> Result<Vec<FileView>> {
        let mut changed = false;
        for (t, from) in taken {
            changed |= self.enter_collected(&t.stored, Some(&t.origin));
            let Some(hash) = attachments::hash_of_path(&t.stored) else { continue };
            if let Ok(file) = self.files.get_mut(hash)
                && file.made_from.is_none()
                && file.hash != *from
            {
                file.made_from = Some(from.clone());
                changed = true;
            }
        }
        if changed {
            self.save_files()?;
        }
        Ok(taken
            .iter()
            .filter_map(|(t, _)| attachments::hash_of_path(&t.stored))
            .filter_map(|hash| self.file_view(hash))
            .collect())
    }

    /// Takes a picture pasted into the notebook: made what a figure shows
    /// first, as `add_image` makes it, and entered as a file the notebook
    /// holds, in no folder.
    pub fn notebook_take_image(&mut self, name: &str, bytes: &[u8]) -> Result<FileView> {
        self.notebook_take_image_as(name, bytes, figures::Keep::AsCame)
    }

    /// Takes in a picture as `notebook_take_image` does, kept as `keep`
    /// says: what Glaukopis cut out of a page or of a picture is a PNG as
    /// it came, or a JPEG of the quality the writer set, where that is
    /// smaller, and then named with the ending `.jpg` (`figures::cut_as`).
    /// This is the one place that does it; what came as a file is not taken
    /// in here.
    pub fn notebook_take_image_as(&mut self, name: &str, bytes: &[u8], keep: figures::Keep) -> Result<FileView> {
        if bytes.len() as u64 > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let (content, ending, _) = figures::cut_as(bytes, keep)?;
        if content.len() as u64 > figures::MAX_BYTES {
            return Err(figures::too_large());
        }
        let hash = attachments::hash_bytes(&content);
        let stored = self.store_bytes(&content, &figures::shown_name(name, ending))?;
        if self.enter_collected(&stored, None) {
            self.save_files()?;
        }
        self.file_view(&hash).ok_or_else(not_found)
    }

    /// Of an image, the file a figure shows of it, as `for_figure` gives
    /// it: itself, or a copy made to be shown, which is held as the image
    /// is. None for a file that is no image a figure can show.
    pub fn notebook_shown(&mut self, hash: &str) -> Result<Option<FileView>> {
        self.notebook_shown_as(hash, figures::Keep::AsCame)
    }

    /// `notebook_shown`, where a copy made to be shown follows `keep`, the
    /// writer's setting for what Glaukopis makes of an image: a GIF, WebP,
    /// TIFF or BMP made a JPEG of its quality in place of a PNG, where that
    /// is smaller, and a photograph turned upright made at that quality. A
    /// file that came as a file is kept as it came whatever `keep` says, and
    /// so is an image a figure shows as it is, of which no copy is made.
    pub fn notebook_shown_as(&mut self, hash: &str, keep: figures::Keep) -> Result<Option<FileView>> {
        let record = self.files.get(hash).cloned().ok_or_else(not_found)?;
        if record.kind() != FileKind::Picture {
            return Ok(None);
        }
        let shown = match self.for_figure_as(hash, keep) {
            Ok(shown) => shown,
            // No picture that can be read, or one larger than a figure takes.
            Err(e) if e.kind() == "invalid" => return Ok(None),
            Err(e) => return Err(e),
        };
        // A copy made before for the library alone is held now as well.
        if shown.hash != hash
            && record.collected
            && let Ok(copy) = self.files.get_mut(&shown.hash)
            && !copy.collected
        {
            copy.collected = true;
            self.save_files()?;
            return Ok(self.file_view(&shown.hash));
        }
        Ok(Some(shown))
    }

    /// Where a file of the store lies, by its hash; none where the store has it not.
    pub fn stored_path(&self, hash: &str) -> Option<std::path::PathBuf> {
        let record = self.files.get(hash)?;
        attachments::absolute(&self.dir, &record.path).ok().filter(|p| p.is_file())
    }

    /// Says where a file that came in through the Inbox came from, and of the
    /// file it was made from the same, where that came so too: kept where the
    /// record says nothing, or no more than the path of a file. Gives the
    /// file as the library shows it.
    pub fn to_library(&mut self, hash: &str, origin: Option<&str>) -> Result<FileView> {
        let record = self.files.get(hash).cloned().ok_or_else(not_found)?;
        let mut of = vec![record.hash];
        if let Some(source) = record.made_from.as_deref().and_then(|s| self.files.get(s))
            && source.collected
        {
            of.push(source.hash.clone());
        }
        let origin = origin.map(str::trim).filter(|o| !o.is_empty());
        let mut changed = false;
        for hash in &of {
            if let Some(origin) = origin
                && let Ok(known) = self.files.get_mut(hash)
                && known.origin.as_deref().is_none_or(is_path)
                && known.origin.as_deref() != Some(origin)
            {
                known.origin = Some(origin.to_owned());
                changed = true;
            }
        }
        if changed {
            self.save_files()?;
        }
        self.file_view(hash).ok_or_else(not_found)
    }
}

fn not_found() -> Error {
    Error::not_found(tr!("core-library-the-file-of-library"))
}

#[cfg(test)]
mod tests {
    use std::fs;
    use std::io::Cursor;
    use std::path::{Path, PathBuf};
    use std::sync::atomic::AtomicBool;

    use super::*;
    use crate::library::export::ExportSelection;
    use crate::references::draft_from_source;

    fn library() -> (tempfile::TempDir, Library) {
        let tmp = tempfile::tempdir().unwrap();
        let lib = Library::open_at(&tmp.path().join("library")).unwrap();
        (tmp, lib)
    }

    fn write(dir: &Path, name: &str, bytes: &[u8]) -> PathBuf {
        let path = dir.join(name);
        fs::write(&path, bytes).unwrap();
        path
    }

    fn store(lib: &Library, paths: &[PathBuf]) -> Vec<files::Taken> {
        files::store_paths(lib.dir(), paths, false, &mut |_, _, _| {}, &AtomicBool::new(false)).0
    }

    /// The files of the library, by name.
    fn listed(lib: &Library) -> Vec<String> {
        lib.file_views().into_iter().map(|f| f.name).collect()
    }

    fn collected(lib: &Library, hash: &str) -> bool {
        lib.files.get(hash).unwrap().collected
    }

    fn on_disk(lib: &Library, hash: &str) -> bool {
        lib.file_view(hash).is_some_and(|f| f.exists)
    }

    fn gif() -> Vec<u8> {
        let picture = image::DynamicImage::ImageRgb8(image::RgbImage::from_pixel(3, 2, image::Rgb([200, 30, 30])));
        let mut out = Cursor::new(Vec::new());
        picture.write_to(&mut out, image::ImageFormat::Gif).unwrap();
        out.into_inner()
    }

    #[test]
    fn what_is_made_of_a_file_that_was_collected_was_collected_too_and_says_what_it_was_made_from() {
        let (tmp, mut lib) = library();
        let whole = lib.notebook_take(&store(&lib, &[write(tmp.path(), "Book 12.png", &gif())])).unwrap()[0].clone();
        // Two halves, made elsewhere and copied into the store.
        let left = write(tmp.path(), "left.png", b"left half");
        let right = write(tmp.path(), "right.png", b"right half");
        let taken = store(&lib, &[left, right]);
        let made = lib
            .notebook_take_made(&[(taken[0].clone(), whole.hash.clone()), (taken[1].clone(), whole.hash.clone())])
            .unwrap();
        assert_eq!(made.len(), 2);
        for half in &made {
            assert_eq!(half.made_from.as_deref(), Some(whole.hash.as_str()));
            assert!(collected(&lib, &half.hash) && half.folder.is_none(), "at the top");
        }
        assert_eq!(listed(&lib), ["Book 12.png", "left.png", "right.png"]);
        // Written once, and read again as it was.
        let again = Library::open_at(lib.dir()).unwrap();
        assert_eq!(again.file_view(&made[0].hash).unwrap().made_from.as_deref(), Some(whole.hash.as_str()));
        // A file of the library itself, taken as made from another, is held beside the library and says what it was made from;
        // one that said already what it was made from says it still.
        let theirs = store(&lib, &[write(tmp.path(), "theirs.pdf", b"%PDF theirs")]);
        lib.enter_taken(&theirs, None).unwrap();
        let other = lib.notebook_take_made(&[(theirs[0].clone(), whole.hash.clone())]).unwrap();
        assert!(collected(&lib, &other[0].hash));
        assert_eq!(other[0].made_from.as_deref(), Some(whole.hash.as_str()));
        let again = lib.notebook_take_made(&[(taken[0].clone(), other[0].hash.clone())]).unwrap();
        assert_eq!(again[0].made_from.as_deref(), Some(whole.hash.as_str()));
        // A file is not made from itself.
        let itself = lib.notebook_take_made(&[(theirs[0].clone(), other[0].hash.clone())]).unwrap();
        assert_eq!(itself[0].hash, other[0].hash);
    }

    #[test]
    fn a_file_that_came_by_the_inbox_is_removed_as_any_other_with_its_references_and_from_the_disk() {
        let (tmp, mut lib) = library();
        let there = |lib: &Library, hash: &str| lib.file_views().iter().any(|f| f.hash == hash);
        // An image as the Inbox takes one in: into the store, and then among the files.
        let image = lib.notebook_take_image("owl.png", &figures::fixtures::PNG).unwrap();
        lib.to_library(&image.hash, None).unwrap();
        let path = lib.stored_path(&image.hash).unwrap();
        assert_eq!(lib.remove_files(std::slice::from_ref(&image.hash), false).unwrap(), (1, 0));
        assert!(lib.file_view(&image.hash).is_none() && !there(&lib, &image.hash));
        assert!(!path.exists(), "nor on the disk");

        // One alone, never put among the files by itself, as the halves of an image split in Files.
        let half = lib.notebook_take(&store(&lib, &[write(tmp.path(), "half.png", b"half")])).unwrap()[0].clone();
        let path = lib.stored_path(&half.hash).unwrap();
        lib.remove_file(&half.hash).unwrap();
        assert!(!there(&lib, &half.hash) && !path.exists());

        // One of a reference that was in the library before it came by the Inbox too, and one in a folder that goes.
        let work = lib.add(&draft_from_source("@book{w, title={A Work}, date={2000}}").unwrap()).unwrap();
        let box_ = lib.files.folder_create("Box", None).unwrap();
        let paths = [write(tmp.path(), "had.pdf", b"%PDF had"), write(tmp.path(), "inside.pdf", b"%PDF inside")];
        let had = lib.enter_taken(&store(&lib, &paths[..1]), None).unwrap().files[0].clone();
        lib.attach_stored(&work.id, &had.path, None).unwrap();
        let taken = lib.notebook_take(&store(&lib, &paths)).unwrap();
        lib.move_files(std::slice::from_ref(&taken[1].hash), Some(&box_.id)).unwrap();
        lib.remove_file(&had.hash).unwrap();
        assert!(lib.require(&work.id).unwrap().attachments().is_empty(), "it left its reference");
        assert_eq!(lib.delete_folder(&box_.id, true, true).unwrap(), 1);
        assert!(lib.file_views().is_empty(), "{:?}", lib.file_views());
    }

    #[test]
    fn a_file_that_came_by_the_inbox_is_exported_named_and_counted_with_the_rest() {
        let (tmp, mut lib) = library();
        let shelf = lib.files.folder_create("Shelf", None).unwrap();
        let paths = [write(tmp.path(), "theirs.pdf", b"%PDF theirs"), write(tmp.path(), "came.pdf", b"%PDF came")];
        lib.enter_taken(&store(&lib, &paths[..1]), Some(&shelf.id)).unwrap();
        let taken = lib.notebook_take(&store(&lib, &paths)).unwrap();
        let (theirs, came) = (taken[0].clone(), taken[1].clone());
        assert!(collected(&lib, &theirs.hash) && collected(&lib, &came.hash));
        assert_eq!(theirs.folder.as_deref(), Some(shelf.id.as_str()), "what the library had stays where it was");
        assert_eq!((came.folder.as_deref(), came.origin.is_some()), (None, true));

        let out = tmp.path().join("out");
        let exported =
            lib.export_files(&ExportSelection::All, &out, false, &mut |_, _, _| {}, &AtomicBool::new(false)).unwrap();
        assert!(exported.problems.is_empty(), "{:?}", exported.problems);
        assert!(out.join("came.pdf").exists() && out.join("Shelf").join("theirs.pdf").exists());
        let named = lib.name_files_by_reference(std::slice::from_ref(&came.hash)).unwrap();
        assert_eq!((named.changed.len(), named.kept), (0, 1), "of no reference, it keeps its name");
        // A folder it stands in is not left empty by what else goes out of it.
        lib.move_files(std::slice::from_ref(&came.hash), Some(&shelf.id)).unwrap();
        assert_eq!(lib.remove_files(&[theirs.hash], true).unwrap(), (1, 0));
        // Taken in by the library, it is there already.
        let got = lib.enter_taken(&store(&lib, &paths[1..]), None).unwrap();
        assert_eq!((got.files.len(), got.same.len()), (0, 1));
    }

    /// The PNG of a picture of colour that does not repeat, which a JPEG
    /// of any quality is smaller than.
    fn grainy_png() -> Vec<u8> {
        let mut out = Cursor::new(Vec::new());
        figures::fixtures::grainy(160, 120, |_, _| 255).write_to(&mut out, image::ImageFormat::Png).unwrap();
        out.into_inner()
    }

    #[test]
    fn a_cut_is_kept_as_it_came_or_as_a_jpeg_of_a_quality_and_never_as_one_that_is_larger() {
        let (_tmp, mut lib) = library();
        let png = grainy_png();

        // As it came, which is what a picture pasted is.
        let came = lib.notebook_take_image_as("region", &png, figures::Keep::AsCame).unwrap();
        assert_eq!((came.name.as_str(), came.size), ("region.png", png.len() as u64));
        assert_eq!(came.hash, lib.notebook_take_image("region", &png).unwrap().hash);

        // As a JPEG: a file of its own, named with the ending of what it is, smaller the lower the quality.
        let high = lib.notebook_take_image_as("region", &png, figures::Keep::Jpeg(95)).unwrap();
        let low = lib.notebook_take_image_as("region", &png, figures::Keep::Jpeg(50)).unwrap();
        assert_eq!((high.name.as_str(), low.name.as_str()), ("region.jpg", "region.jpg"));
        assert!(low.size < high.size && high.size < came.size, "{} < {} < {}", low.size, high.size, came.size);
        assert_eq!((low.width, low.height), (Some(160), Some(120)));
        assert!(collected(&lib, &low.hash));
        assert_eq!(lib.notebook_shown(&low.hash).unwrap().unwrap().hash, low.hash, "shown as it is");
        // What was kept before is as it was.
        assert!(on_disk(&lib, &came.hash));
        // The same cut again is the same file.
        assert_eq!(lib.notebook_take_image_as("again", &png, figures::Keep::Jpeg(50)).unwrap().hash, low.hash);

        // Never larger: where the JPEG would be, the PNG is kept.
        let tiny = lib.notebook_take_image_as("tiny", &figures::fixtures::PNG, figures::Keep::Jpeg(90)).unwrap();
        assert_eq!((tiny.name.as_str(), tiny.size), ("tiny.png", figures::fixtures::PNG.len() as u64));

        // What is no picture is none, as ever.
        assert!(lib.notebook_take_image_as("words", b"no picture", figures::Keep::Jpeg(90)).is_err());
    }

    #[test]
    fn the_copy_made_to_be_shown_follows_the_setting_and_a_file_that_came_as_a_file_is_not_pressed_again() {
        let (tmp, mut lib) = library();
        let picture = figures::fixtures::grainy(160, 120, |_, _| 255);
        let as_file = |format: image::ImageFormat| {
            let mut out = Cursor::new(Vec::new());
            image::DynamicImage::ImageRgb8(picture.to_rgb8()).write_to(&mut out, format).unwrap();
            out.into_inner()
        };
        let plate = lib
            .notebook_take(&store(&lib, &[write(tmp.path(), "plate.tiff", &as_file(image::ImageFormat::Tiff))]))
            .unwrap()[0]
            .clone();

        // Where nothing is set the copy is a PNG, as it was.
        let png = lib.notebook_shown_as(&plate.hash, figures::Keep::AsCame).unwrap().unwrap();
        assert_eq!(png.name, "plate.png");
        assert_eq!(lib.notebook_shown(&plate.hash).unwrap().unwrap().hash, png.hash, "as before");

        // With JPEG chosen the copy is one, smaller, beside the file and held as it is; the PNG made before stays.
        let jpeg = lib.notebook_shown_as(&plate.hash, figures::Keep::Jpeg(70)).unwrap().unwrap();
        assert_eq!(jpeg.name, "plate.jpg");
        assert!(jpeg.size < png.size, "{} is not smaller than {}", jpeg.size, png.size);
        assert_eq!(jpeg.made_from.as_deref(), Some(plate.hash.as_str()));
        assert_eq!((jpeg.width, jpeg.height), (Some(160), Some(120)));
        assert!(collected(&lib, &jpeg.hash));
        assert!(on_disk(&lib, &png.hash));
        assert_eq!(
            lib.notebook_shown_as(&plate.hash, figures::Keep::Jpeg(70)).unwrap().unwrap().hash,
            jpeg.hash,
            "made once"
        );

        // The file that came is as it came.
        let came = lib.file_view(&plate.hash).unwrap();
        assert_eq!((came.name.as_str(), came.size), ("plate.tiff", as_file(image::ImageFormat::Tiff).len() as u64));

        // A PNG or a JPEG that stands upright, taken as a file, is shown as it is: no copy, and never pressed.
        let png_file =
            lib.notebook_take(&store(&lib, &[write(tmp.path(), "vase.png", &grainy_png())])).unwrap()[0].clone();
        let jpeg_file = lib
            .notebook_take(&store(&lib, &[write(tmp.path(), "urn.jpg", &as_file(image::ImageFormat::Jpeg))]))
            .unwrap()[0]
            .clone();
        for file in [&png_file, &jpeg_file] {
            let shown = lib.notebook_shown_as(&file.hash, figures::Keep::Jpeg(10)).unwrap().unwrap();
            assert_eq!(shown.hash, file.hash, "{}", file.name);
        }
        assert!(lib.files.files().iter().all(|f| f.made_from.as_deref() != Some(png_file.hash.as_str())));

        // Where the JPEG would not be smaller, the copy stays a PNG.
        let small = lib.notebook_take(&store(&lib, &[write(tmp.path(), "dot.gif", &gif())])).unwrap()[0].clone();
        assert_eq!(lib.notebook_shown_as(&small.hash, figures::Keep::Jpeg(90)).unwrap().unwrap().name, "dot.png");
    }

    #[test]
    fn a_picture_pasted_and_the_copy_a_figure_shows_are_files_that_say_where_they_came_from() {
        let (tmp, mut lib) = library();
        let pasted = lib.notebook_take_image("pasted", &figures::fixtures::PNG).unwrap();
        assert_eq!((pasted.name.as_str(), pasted.folder.as_deref()), ("pasted.png", None), "not among the images");
        assert!(collected(&lib, &pasted.hash));
        assert_eq!(lib.notebook_shown(&pasted.hash).unwrap().unwrap().hash, pasted.hash, "shown as it is");
        assert!(lib.notebook_take_image("words", b"no picture").is_err());

        // A picture a figure shows as a copy: the copy is the notebook's alone as well.
        let plate = lib.notebook_take(&store(&lib, &[write(tmp.path(), "plate.gif", &gif())])).unwrap()[0].clone();
        let shown = lib.notebook_shown(&plate.hash).unwrap().unwrap();
        assert_ne!(shown.hash, plate.hash);
        assert_eq!(shown.made_from.as_deref(), Some(plate.hash.as_str()));
        assert!(collected(&lib, &shown.hash));
        assert_eq!(listed(&lib).len(), 3);
        assert_eq!(lib.notebook_shown(&shown.hash).unwrap().unwrap().hash, shown.hash, "made once");

        // No image a figure can show is no error.
        let paper = lib.notebook_take(&store(&lib, &[write(tmp.path(), "paper.pdf", b"%PDF")])).unwrap()[0].clone();
        assert!(lib.notebook_shown(&paper.hash).unwrap().is_none());
        let false_picture =
            lib.notebook_take(&store(&lib, &[write(tmp.path(), "false.png", b"not png")])).unwrap()[0].clone();
        assert!(lib.notebook_shown(&false_picture.hash).unwrap().is_none());

        // Where it came from is said of the copy, and of the picture it was made from; both are at the top, in no folder.
        let from = "https://example.org/plate";
        assert_eq!(lib.to_library(&shown.hash, Some(from)).unwrap().origin.as_deref(), Some(from));
        assert_eq!(lib.file_view(&plate.hash).unwrap().origin.as_deref(), Some(from), "more than the path it had");
        let kept = lib.to_library(&plate.hash, Some("/somewhere/else.gif")).unwrap();
        assert_eq!(kept.origin.as_deref(), Some(from), "an address is kept");
        assert_eq!(lib.to_library(&"0".repeat(64), None).unwrap_err().kind(), "not-found");
        assert!(lib.files.folders().is_empty(), "Glaukopis makes no folder");
    }

    #[test]
    fn a_record_emptied_is_written_and_reads_as_emptied_and_one_lost_is_said_to_be_missing() {
        let (_tmp, mut lib) = library();
        let image = lib.notebook_take_image("pasted", &figures::fixtures::PNG).unwrap();
        assert!(lib.take_missing().files, "a library never written to had no record");
        lib.remove_file(&image.hash).unwrap();
        let record = lib.dir().join(files::FILE);
        assert!(record.is_file(), "written when its last file is taken out, not removed");
        let mut emptied = Library::open_at(lib.dir()).unwrap();
        assert!(emptied.files.files().is_empty());
        assert!(!emptied.take_missing().files, "emptied, it reads as emptied");

        fs::remove_file(&record).unwrap();
        let mut lost = Library::open_at(lib.dir()).unwrap();
        assert!(lost.files.files().is_empty(), "lost, it reads the same");
        assert!(lost.take_missing().files, "and is said to have been missing");
        assert!(!lost.take_missing().files, "once");
    }
}
