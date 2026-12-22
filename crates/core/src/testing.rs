//! What the tests share.

use std::sync::Mutex;
use std::sync::atomic::{AtomicUsize, Ordering};

/// Says that a test is passed over, because a program it needs is not
/// installed. Where `GLAUKOPIS_TESTS_NEED_ALL` is set, as the tests on
/// GitHub have it, nothing may be passed over: the test fails, so that a
/// program that is missing does not let the tests pass unseen.
pub fn passed_over(why: &str) {
    if std::env::var_os("GLAUKOPIS_TESTS_NEED_ALL").is_some_and(|v| !v.is_empty() && v != "0") {
        panic!("{why}, and GLAUKOPIS_TESTS_NEED_ALL says every test must be run");
    }
    eprintln!("{why}; the test is passed over");
}

/// Does the same with each of some things that do not need one another, as many at once as there are processors, and
/// gives what came of them in their order. Each is done in a thread that has its name, so that what is said where one
/// fails has the name with it; the others go on, and then the test fails with the names of all that did.
pub fn side_by_side<T: Sync, R: Send>(
    all: &[T],
    name: impl Fn(&T) -> String + Sync,
    done: impl Fn(&T) -> R + Sync,
) -> Vec<R> {
    let (next, came) = (AtomicUsize::new(0), Mutex::new(Vec::new()));
    let hands = std::thread::available_parallelism().map_or(1, usize::from).min(all.len());
    std::thread::scope(|scope| {
        let (next, came, name, done) = (&next, &came, &name, &done);
        for _ in 0..hands {
            scope.spawn(move || {
                loop {
                    let n = next.fetch_add(1, Ordering::Relaxed);
                    let Some(one) = all.get(n) else { break };
                    let of = std::thread::Builder::new().name(name(one)).spawn_scoped(scope, move || done(one));
                    came.lock().unwrap().push((n, of.unwrap().join().ok()));
                }
            });
        }
    });
    let mut came = came.into_inner().unwrap();
    came.sort_by_key(|of| of.0);
    let failed: Vec<String> = came.iter().filter(|of| of.1.is_none()).map(|of| name(&all[of.0])).collect();
    assert!(failed.is_empty(), "of {} side by side {} failed: {}", all.len(), failed.len(), failed.join(", "));
    came.into_iter().filter_map(|of| of.1).collect()
}

#[path = "../tests/common/own_font.rs"]
mod own_font;
pub use own_font::{OWN, renamed};

/// The bytes of a font whose file says that its maker does not let it be
/// handed on: its table `OS/2` given the embedding right *restricted*.
pub fn restricted(mut bytes: Vec<u8>) -> Vec<u8> {
    let number = |at: usize| u16::from_be_bytes([bytes[at], bytes[at + 1]]) as usize;
    let tables = number(4);
    let record = (0..tables).map(|n| 12 + 16 * n).find(|at| &bytes[*at..*at + 4] == b"OS/2").expect("a table OS/2");
    let at = u32::from_be_bytes(bytes[record + 8..record + 12].try_into().unwrap()) as usize;
    // `fsType` comes after the version, the average width, the weight and the width.
    bytes[at + 8..at + 10].copy_from_slice(&2u16.to_be_bytes());
    bytes
}

/// Little documents written for Typst and set by it, where a test needs a
/// PDF or a page of something, in no way of Glaukopis' own. Nothing of the
/// application is set so: its pages are made in `pages/`.
pub mod by_typst {
    use std::path::Path;

    use typst::diag::{FileError, FileResult, Warned};
    use typst::foundations::{Bytes, Datetime, Duration};
    use typst::syntax::{FileId, RootedPath, Source, VirtualPath, VirtualRoot};
    use typst::text::{Font, FontBook};
    use typst::utils::LazyHash;
    use typst::{Library, World};
    use typst_kit::files::{FileLoader, FileStore, FsRoot};
    use typst_layout::PagedDocument;

    use crate::pages::fonts::fonts;
    use crate::pages::letters::library;

    /// The files of the folder a document is in, and no packages.
    struct Files(FsRoot);

    impl FileLoader for Files {
        fn load(&self, id: FileId) -> FileResult<Bytes> {
            match id.root() {
                VirtualRoot::Project => self.0.load(id.vpath()),
                VirtualRoot::Package(_) => Err(FileError::AccessDenied),
            }
        }
    }

    struct Setting {
        main: FileId,
        files: FileStore<Files>,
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
        fn today(&self, _: Option<Duration>) -> Option<Datetime> {
            None
        }
    }

    /// The document that begins with the file `main` of a folder, set, and
    /// what was said of it on the way; or what kept it from being set.
    pub fn set(dir: &Path, main: &str) -> Result<(PagedDocument, Vec<String>), String> {
        let path = VirtualPath::new(main).map_err(|e| e.to_string())?;
        let setting = Setting {
            main: RootedPath::new(VirtualRoot::Project, path).intern(),
            files: FileStore::new(Files(FsRoot::new(dir.to_path_buf()))),
        };
        let Warned { output, warnings } = typst::compile::<PagedDocument>(&setting);
        let document =
            output.map_err(|errors| errors.iter().map(|e| e.message.to_string()).collect::<Vec<_>>().join("\n"))?;
        Ok((document, warnings.iter().map(|w| w.message.to_string()).collect()))
    }

    /// A text written for Typst as a PDF, in a folder that has the files it names.
    pub fn pdf(dir: &Path, source: &str) -> Vec<u8> {
        std::fs::write(dir.join("main.typ"), source).unwrap();
        let (document, _) = set(dir, "main.typ").unwrap();
        typst_pdf::pdf(&document, &Default::default()).unwrap()
    }
}
