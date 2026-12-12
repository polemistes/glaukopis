//! Typst, within the application (ADR 0023): the document that the core wrote
//! as Typst is set into pages here, not by the program `typst`. Its pages are
//! then drawn from the document that was set, without its being set again; and
//! what is set again is set anew only where it changed, as Typst remembers
//! what it did.
//!
//! What Typst may read is the place where the document is made, and nothing
//! outside it; it asks for no packages. Its fonts are those of the computer
//! and, where they are compiled in, those that come with Typst, found once.

use std::path::Path;
use std::sync::OnceLock;

use typst::diag::{FileError, FileResult, Severity, SourceDiagnostic, Warned};
use typst::foundations::{Bytes, Datetime};
use typst::syntax::{FileId, RootedPath, Source, VirtualPath, VirtualRoot};
use typst::text::{Font, FontBook};
use typst::utils::LazyHash;
use typst::{Library, LibraryExt, World};
use typst_kit::files::{FileLoader, FileStore, FsRoot};
use typst_kit::fonts::FontStore;
pub use typst_layout::PagedDocument;

use crate::error::{Error, Result};

/// The fonts Typst can set with: those of the computer, and those that come
/// with Typst, in that order, as the program has them. The fonts of Typst
/// are compiled in only with the feature `embedded-fonts`: on Windows and
/// macOS, where nothing else would install them; a package of Linux is
/// built without them and depends on the packages of the fonts instead, so
/// that the application is the smaller and the fonts are shared and kept up
/// by the system.
pub(crate) fn fonts() -> &'static FontStore {
    static FONTS: OnceLock<FontStore> = OnceLock::new();
    FONTS.get_or_init(|| {
        let began = std::time::Instant::now();
        let mut store = FontStore::new();
        store.extend(typst_kit::fonts::system());
        #[cfg(feature = "embedded-fonts")]
        store.extend(typst_kit::fonts::embedded());
        tracing::info!(took = ?began.elapsed(), "the fonts Typst sets with are found");
        store
    })
}

/// The families of the fonts Typst can set with, in order, each once.
pub fn families() -> Vec<String> {
    let mut out: Vec<String> = fonts().book().families().map(|(name, _)| name.to_owned()).collect();
    out.sort_by_key(|name| name.to_lowercase());
    out.dedup();
    out
}

/// Whether a family of fonts sets small capitals of its own: whether its
/// regular face has the OpenType feature `smcp`, which Typst's `smallcaps`
/// uses and without which it sets the letters as they are. None where Typst
/// has no font of the family. Asked once a family.
pub fn has_small_caps(family: &str) -> Option<bool> {
    type Known = std::sync::Mutex<std::collections::HashMap<String, Option<bool>>>;
    static KNOWN: OnceLock<Known> = OnceLock::new();
    let family = family.trim().to_lowercase();
    let known = KNOWN.get_or_init(Default::default);
    if let Some(answer) = known.lock().ok().and_then(|k| k.get(&family).copied()) {
        return answer;
    }
    let answer = fonts().book().select(&family, typst::text::FontVariant::default()).map(|index| {
        fonts().font(index).is_some_and(|font| has_feature(font.data(), font.index(), b"smcp").unwrap_or(false))
    });
    if let Ok(mut k) = known.lock() {
        k.insert(family, answer);
    }
    answer
}

/// Whether the font in the data of a font file, the one at the index in a
/// collection, has a feature among the substitutions of its glyphs (its
/// table GSUB): read from the table's list of features, as OpenType lays
/// it out. None where the data is not a font, or has no such table.
fn has_feature(data: &[u8], index: u32, tag: &[u8; 4]) -> Option<bool> {
    let u16_at = |at: usize| data.get(at..at + 2).map(|b| u16::from_be_bytes([b[0], b[1]]) as usize);
    let u32_at = |at: usize| data.get(at..at + 4).map(|b| u32::from_be_bytes([b[0], b[1], b[2], b[3]]) as usize);
    // A collection of fonts says where each begins.
    let font = if data.get(..4)? == b"ttcf" { u32_at(12 + 4 * index as usize)? } else { 0 };
    let tables = u16_at(font + 4)?;
    let gsub = (0..tables).map(|i| font + 12 + 16 * i).find(|&at| data.get(at..at + 4) == Some(b"GSUB"))?;
    let gsub = u32_at(gsub + 8)?;
    let features = gsub + u16_at(gsub + 6)?;
    let count = u16_at(features)?;
    Some((0..count).any(|i| data.get(features + 2 + 6 * i..features + 6 + 6 * i) == Some(&tag[..])))
}

pub(crate) fn library() -> &'static LazyHash<Library> {
    static LIBRARY: OnceLock<LazyHash<Library>> = OnceLock::new();
    LIBRARY.get_or_init(|| LazyHash::new(Library::builder().build()))
}

/// The files of the place where a document is made; no packages.
struct Files(FsRoot);

impl FileLoader for Files {
    fn load(&self, id: FileId) -> FileResult<Bytes> {
        match id.root() {
            VirtualRoot::Project => self.0.load(id.vpath()),
            VirtualRoot::Package(_) => Err(FileError::Other(Some("packages are not used".into()))),
        }
    }
}

/// What Typst sees of a document: its place, and the file it begins with.
struct Setting {
    main: FileId,
    files: FileStore<Files>,
}

impl Setting {
    fn new(dir: &Path, main: &str) -> Result<Self> {
        let path = VirtualPath::new(main).map_err(|e| Error::invalid(format!("{main}: {e:?}")))?;
        Ok(Setting {
            main: RootedPath::new(VirtualRoot::Project, path).intern(),
            files: FileStore::new(Files(FsRoot::new(dir.to_path_buf()))),
        })
    }
}

impl World for Setting {
    fn library(&self) -> &LazyHash<Library> {
        library()
    }

    fn book(&self) -> &LazyHash<FontBook> {
        fonts().book()
    }

    fn main(&self) -> FileId {
        self.main
    }

    fn source(&self, id: FileId) -> FileResult<Source> {
        self.files.source(id)
    }

    fn file(&self, id: FileId) -> FileResult<Bytes> {
        self.files.file(id)
    }

    fn font(&self, index: usize) -> Option<Font> {
        fonts().font(index)
    }

    fn today(&self, offset: Option<typst::foundations::Duration>) -> Option<Datetime> {
        let now = time::OffsetDateTime::now_utc();
        let now = match offset {
            Some(hours) => now.checked_add(time::Duration::seconds(hours.seconds() as i64))?,
            // The day as it is in UTC, which the day here differs from only about midnight.
            None => now,
        };
        Datetime::from_ymd(now.year(), now.month().into(), now.day())
    }
}

/// A document that was set, and what Typst said of it.
pub struct Set {
    pub document: PagedDocument,
    pub warnings: Vec<String>,
}

/// What Typst said, as the one who writes is told it: the message, and its hints.
fn said(diagnostic: &SourceDiagnostic) -> String {
    let mut out = diagnostic.message.to_string();
    for hint in &diagnostic.hints {
        out.push_str(" (");
        out.push_str(&hint.v);
        out.push(')');
    }
    out
}

/// Sets a document, which begins with the file `main` in `dir`, into pages.
pub fn set(dir: &Path, main: &str) -> Result<Set> {
    let setting = Setting::new(dir, main)?;
    let began = std::time::Instant::now();
    let Warned { output, warnings } = typst::compile::<PagedDocument>(&setting);
    // What Typst remembers of earlier settings is kept for a few more: a
    // document set again after a change is set anew only where it changed.
    comemo::evict(10);
    tracing::debug!(took = ?began.elapsed(), "Typst has set the document");
    let document = output.map_err(|errors| Error::Program {
        program: "Typst".into(),
        message: errors.iter().filter(|e| e.severity == Severity::Error).map(said).collect::<Vec<_>>().join("\n"),
    })?;
    let warnings = warnings
        .iter()
        .map(said)
        // A font that is not there is told of with the pages in words of their own.
        .filter(|w| !w.to_lowercase().contains("unknown font family"))
        .collect();
    Ok(Set { document, warnings })
}

/// A page of a document that was set, drawn as SVG: the first is 1.
pub fn svg(document: &PagedDocument, number: usize) -> Option<String> {
    let page = document.pages().get(number.checked_sub(1)?)?;
    Some(typst_svg::svg(page, &typst_svg::SvgOptions::default()))
}

/// A document that was set, as a PDF.
pub fn pdf(document: &PagedDocument) -> Result<Vec<u8>> {
    typst_pdf::pdf(document, &typst_pdf::PdfOptions::default()).map_err(|errors| Error::Program {
        program: "Typst".into(),
        message: errors.iter().map(said).collect::<Vec<_>>().join("\n"),
    })
}

/// Sets a document and makes a PDF of it, where it is.
pub fn pdf_of(dir: &Path, main: &str) -> Result<(Vec<u8>, Vec<String>)> {
    let set = set(dir, main)?;
    Ok((pdf(&set.document)?, set.warnings))
}

#[cfg(test)]
mod tests {
    use typst::layout::Frame;

    use super::*;
    #[cfg(feature = "embedded-fonts")]
    use crate::export::measured::texts;

    #[test]
    fn a_document_is_set_drawn_and_made_a_pdf() {
        let tmp = tempfile::tempdir().unwrap();
        std::fs::write(
            tmp.path().join("document.typ"),
            "#set page(width: 100mm, height: 80mm)\n= One\nSome words.\n#pagebreak()\n= Two\n#text(font: \"No Such Font\")[Else.]\n",
        )
        .unwrap();
        let set = set(tmp.path(), "document.typ").unwrap();
        assert_eq!(set.document.pages().len(), 2);
        assert!(set.warnings.is_empty(), "a font that is not there is not told of here: {:?}", set.warnings);
        let page = svg(&set.document, 2).unwrap();
        assert!(page.starts_with("<svg"), "{}", &page[..40]);
        assert!(svg(&set.document, 3).is_none() && svg(&set.document, 0).is_none());
        assert!(pdf(&set.document).unwrap().starts_with(b"%PDF"));
    }

    /// The heights of the pictures on a page, in points.
    fn picture_heights(frame: &Frame, out: &mut Vec<f64>) {
        for (_, item) in frame.items() {
            match item {
                typst::layout::FrameItem::Group(g) => picture_heights(&g.frame, out),
                typst::layout::FrameItem::Image(_, size, _) => out.push(size.y.to_pt()),
                _ => {}
            }
        }
    }

    #[test]
    fn a_picture_is_never_higher_than_its_room() {
        let tmp = tempfile::tempdir().unwrap();
        std::fs::write(
            tmp.path().join("tall.svg"),
            r#"<svg xmlns="http://www.w3.org/2000/svg" width="10" height="100" viewBox="0 0 10 100"><rect width="10" height="100"/></svg>"#,
        )
        .unwrap();
        let opening = crate::formats::typst::opening(&crate::formats::DocumentFormat::default(), &Default::default());
        std::fs::write(
            tmp.path().join("document.typ"),
            format!("{opening}\n#set page(width: 100mm, height: 80mm, margin: 10mm)\n#gk-picture(\"tall.svg\", width: 100%)\n"),
        )
        .unwrap();
        let set = set(tmp.path(), "document.typ").unwrap();
        assert_eq!(set.document.pages().len(), 1);
        let mut heights = Vec::new();
        picture_heights(&set.document.pages()[0].frame, &mut heights);
        assert_eq!(heights.len(), 1);
        // The room is 60 mm high, which is 170 points.
        assert!(heights[0] <= 170.1 && heights[0] > 160.0, "{heights:?}");
    }

    #[test]
    fn what_is_wrong_is_said_and_nothing_outside_the_place_is_read() {
        let tmp = tempfile::tempdir().unwrap();
        let place = tmp.path().join("place");
        std::fs::create_dir_all(&place).unwrap();
        std::fs::write(tmp.path().join("secret.txt"), "not to be read").unwrap();
        std::fs::write(place.join("document.typ"), "#read(\"../secret.txt\")").unwrap();
        let Err(Error::Program { program, message }) = set(&place, "document.typ") else { panic!("read outside") };
        assert_eq!(program, "Typst");
        assert!(!message.is_empty());
        std::fs::write(place.join("document.typ"), "#let x = \n").unwrap();
        assert!(set(&place, "document.typ").is_err());
    }

    #[test]
    #[cfg(feature = "embedded-fonts")]
    fn small_capitals_are_set_where_the_font_has_none_of_its_own() {
        // The type of code, which comes with Typst and has no small capitals:
        // a speaker, in small capitals by its look, comes out in capitals, the
        // small letters smaller than the capital.
        assert_eq!(has_small_caps("DejaVu Sans Mono"), Some(false));
        assert_eq!(has_small_caps("Libertinus Serif"), Some(true));
        assert_eq!(has_small_caps("No Such Font"), None);
        assert_eq!(has_feature(b"not a font", 0, b"smcp"), None);
        assert_eq!(has_feature(b"ttcf", 3, b"smcp"), None);
        let format = crate::formats::DocumentFormat {
            name: "Test".into(),
            font: crate::formats::Font { family: "DejaVu Sans Mono".into(), size: 10.0, colour: None },
            ..Default::default()
        };
        let mut source = crate::formats::typst::preamble(&format, &Default::default());
        source.push_str("#block[Antigone] <gk-kind-speaker>\n");
        let tmp = tempfile::tempdir().unwrap();
        std::fs::write(tmp.path().join("document.typ"), source).unwrap();
        let set = set(tmp.path(), "document.typ").unwrap();
        let runs = texts(&set.document, 1);
        let words: String = runs.iter().map(|r| r.text.as_str()).collect();
        assert!(words.contains("ANTIGONE"), "{runs:?}");
        let capital = runs.iter().find(|r| r.text.starts_with('A')).unwrap();
        let small = runs.iter().find(|r| r.text.contains("NTIGONE")).unwrap();
        assert!((small.size - capital.size * 0.8).abs() < 0.01, "{runs:?}");
    }

    #[test]
    fn its_fonts_are_known() {
        let families = families();
        // Those that come with Typst are there wherever they are compiled in;
        // without them, the fonts are the computer's alone, whatever it has.
        #[cfg(feature = "embedded-fonts")]
        assert!(families.iter().any(|f| f == "Libertinus Serif"), "{families:?}");
        let mut lowered: Vec<String> = families.iter().map(|f| f.to_lowercase()).collect();
        lowered.dedup();
        assert_eq!(lowered.len(), families.len(), "each family once");
    }
}
