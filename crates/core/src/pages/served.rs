//! The pages of a document, made and kept by a child while the window shows
//! them.
//!
//! The parent writes what the pages are to be made of, the document whole
//! with its design and what it is read with, as a file in a work folder, and
//! the child reads it: it makes a [`Book`] of it the first time, and has that
//! book follow the document after. The file is kept as long as the pages are
//! shown, so that a child that was ended, as when nothing was asked of it for
//! a while, can be begun again when pages are next asked for, and the window
//! need not know. How a child is found, asked and let go of is in
//! `children.rs`.
//!
//! The library is the parent's alone, and its works are in the document
//! before it is handed over ([`crate::document::bibliography::carry`]).

use std::hash::{DefaultHasher, Hash, Hasher};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::adjusting::Nearer;
use super::asking::Means;
use super::book::Book;
use super::booklet::{self, Booklet, Told as BookletTold};
use super::design::Design;
use super::designs::{DesignShown, designs_of};
use super::drawing;
use super::everything::{AskedOf, everything};
use super::lacks::{self, Lack};
use super::laying::{self, Laid, Laying};
use super::letters;
use super::map::{self, BoxOn, Found, LookTold, PageMap, Spot};
use super::on_pages;
use super::pdf::{self, About, Made};
use super::reading::{self, Read};
use super::settings::Said;
use super::ties::Found as InStep;
use super::told::{self, PagesMade, Trouble};
use crate::children::{Child, Children, Job, serve, taken};
use crate::document::Document;
use crate::error::{Error, IoContext, Result};
use crate::export::Tools;
use crate::export::tools::STOPPED;
use crate::fsutil::write_atomic;
use crate::isolated::Ended;
use crate::tr;

/// The name of the task of the child, as `isolated::task` knows it.
pub const TASK: &str = "pages-serve";

/// The most documents whose pages are kept at once: one for each side of a window, and some more.
pub const MOST_OPEN: usize = 6;

/// How long pages are kept with nothing asked of them.
pub const IDLE: Duration = Duration::from_secs(600);

/// How long the pages of a document may take to be made. A book of six
/// hundred takes a second.
const MAKING_TIME: Duration = Duration::from_secs(120);

/// How long what is asked of pages that are made may take.
const ASKING_TIME: Duration = Duration::from_secs(30);

/// How long the pages may take to be written as a PDF: a book of large pictures is read and written whole.
const WRITING_TIME: Duration = Duration::from_secs(300);

/// The folder of the work folder that the pages have theirs in.
const FOLDER: &str = "pages";

/// What the pages are to be made of, as it is written for the child.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Wanted {
    /// The document whole, which carries the works it cites.
    pub document: Document,
    /// The design it holds; the plain one where it holds none.
    pub design: Option<Value>,
    /// What is said otherwise than its design, each by its path: each of
    /// these is laid on what those before it came to.
    pub changes: Vec<Said>,
    /// What is said within an element of it, and of one place alone.
    pub nearer: Nearer,
    pub tools: Tools,
    pub resources: PathBuf,
    /// The file of the reference style.
    pub style: PathBuf,
    /// The folder the files of pictures are in.
    pub pictures: Option<PathBuf>,
}

/// A page drawn, as it is when it is cut.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PageDrawn {
    /// Counted from 1.
    pub number: usize,
    pub stamp: u64,
    pub svg: String,
}

// ---------------------------------------------------------------------------
// What crosses between the two
// ---------------------------------------------------------------------------

#[derive(Debug, Serialize, Deserialize)]
enum Ask {
    /// The pages of what is written in the work folder.
    Make,
    /// Pages drawn, by their numbers.
    Drawn(Vec<usize>),
    /// The maps of pages.
    Maps(Vec<usize>),
    /// Where a letter stands, at a page or after it.
    Find(Spot, usize),
    /// How a text or a word of it is set, or anything else that is taken is.
    Look(AskedOf),
    /// The boxes that name an element or a picture, by its id.
    Boxes(String),
    /// What is to be said of the design for something to be done to a page.
    Lay(usize, Laying),
    /// The designs of pages that the document has, to be chosen for a page.
    Designs,
    /// What each way of keeping two elements in step all through finds in them, by their ids.
    InStep(String, String),
    /// All the pages as a PDF, made for what is asked.
    Pdf(Made),
    /// What the pages lack to be printed on a press.
    Lacks,
    /// What is told of the pages laid as a booklet is asked.
    Booklet(Booklet),
    /// Sides of the sheets of a booklet drawn, by their numbers: the front of the first sheet is 1, its back 2.
    Sides(Booklet, Vec<usize>),
}

#[derive(Debug, Serialize, Deserialize)]
enum Answer {
    Made(PagesMade, Took),
    /// A page drawn, as SVG in a file.
    Page {
        number: usize,
        stamp: u64,
        svg: PathBuf,
    },
    Map(PageMap),
    Found(Option<Found>),
    Look(Option<Box<LookTold>>),
    Boxes(Vec<BoxOn>),
    Laid(Option<Laid>),
    Designs(Vec<DesignShown>),
    /// What each way finds: the inline numbers both have, the paragraphs of each, the ties made by hand.
    InStep(Option<(usize, [usize; 2], usize)>),
    /// The pages as a PDF, in a file.
    Pdf(PathBuf),
    Lacks(Vec<Lack>),
    Booklet(BookletTold),
    /// Everything asked for has been told.
    Done,
    Failed(Failure),
}

/// Why the child could not do what was asked, as it crosses.
#[derive(Debug, Serialize, Deserialize)]
enum Failure {
    Missing(String),
    Program(String, String),
    /// It has made no pages.
    NotMade,
    Other(String),
}

/// How long each part of the making took, in microseconds.
#[derive(Debug, Clone, Copy, Default, Serialize, Deserialize)]
pub struct Took {
    /// Writing the file for the child.
    pub writing: u64,
    /// Reading the file.
    pub file: u64,
    /// Reading the document into paragraphs.
    pub reading: u64,
    /// Making the pages that are to be made.
    pub making: u64,
    /// What is told of them.
    pub telling: u64,
    /// So many pages were made, and not kept from before.
    pub made: usize,
}

impl Failure {
    fn of(e: Error) -> Failure {
        match e {
            Error::MissingProgram { program } => Failure::Missing(program),
            Error::Program { program, message } => Failure::Program(program, message),
            other => Failure::Other(other.to_string()),
        }
    }

    fn error(self) -> Error {
        match self {
            Failure::Missing(program) => Error::MissingProgram { program },
            Failure::Program(program, message) => Error::Program { program, message },
            Failure::NotMade => none(),
            Failure::Other(message) => Error::invalid(message),
        }
    }
}

/// The pages asked for are not there.
fn none() -> Error {
    Error::not_found(tr!("core-pages-the-pages"))
}

/// What the pages of a document are made of, in its work folder.
fn file(dir: &Path) -> PathBuf {
    dir.join("wanted.json")
}

// ---------------------------------------------------------------------------
// The child
// ---------------------------------------------------------------------------

/// The pages the child keeps, and what another book is made for where it is another.
struct Kept {
    book: Book,
    /// What the document says of itself.
    about: About,
    /// The language of the document and the reference style.
    read_with: u64,
}

/// The task of the child.
pub(crate) fn serve_task(input: &Path) -> std::result::Result<Vec<u8>, String> {
    serve(input, answer, |why| Answer::Failed(Failure::Other(why)))
}

fn answer(job: &Job, kept: &mut Option<Kept>, ask: Ask, tell: &dyn Fn(&Answer)) -> Answer {
    if matches!(ask, Ask::Make) {
        return match make_here(&job.dir, kept) {
            Ok((made, took)) => Answer::Made(made, took),
            Err(e) => Answer::Failed(Failure::of(e)),
        };
    }
    let Some(Kept { book, about, .. }) = kept.as_ref() else { return Answer::Failed(Failure::NotMade) };
    let there = |number: &usize| number.checked_sub(1).filter(|n| *n < book.pages.len());
    match ask {
        Ask::Make => {}
        Ask::Drawn(numbers) => {
            for n in numbers.iter().filter_map(there) {
                let svg = job.place.join(format!("page-{}.svg", n + 1));
                let drawn = drawing::svg(&book.flow, &book.pages[n], &book.running[n]);
                if let Err(e) = std::fs::write(&svg, drawn) {
                    return Answer::Failed(Failure::Other(format!("{}: {e}", svg.display())));
                }
                tell(&Answer::Page { number: n + 1, stamp: told::stamp_of(book, n), svg });
            }
        }
        Ask::Maps(numbers) => numbers.iter().filter_map(there).for_each(|n| tell(&Answer::Map(map::map(book, n)))),
        Ask::Find(spot, from) => return Answer::Found(map::find(book, &spot, from)),
        Ask::Look(asked) => return Answer::Look(everything(book, &asked).map(Box::new)),
        Ask::Boxes(id) => return Answer::Boxes(map::boxes_of(book, &id)),
        Ask::Lay(page, laying) => return Answer::Laid(laying::lay(book, page, &laying)),
        Ask::Designs => return Answer::Designs(designs_of(&book.design)),
        Ask::InStep(a, b) => {
            let found = book.flow.found(&a, &b);
            return Answer::InStep(found.map(|found| (found.numbers, found.paragraphs, found.by_hand)));
        }
        Ask::Lacks => return Answer::Lacks(lacks::of(book)),
        Ask::Booklet(asked) => return Answer::Booklet(book.imposed(&asked).told),
        Ask::Sides(asked, numbers) => {
            let imposed = book.imposed(&asked);
            for number in numbers {
                let Some(drawn) = number.checked_sub(1).and_then(|n| booklet::svg(book, &imposed, n)) else { continue };
                let svg = job.place.join(format!("side-{number}.svg"));
                if let Err(e) = std::fs::write(&svg, drawn) {
                    return Answer::Failed(Failure::Other(format!("{}: {e}", svg.display())));
                }
                tell(&Answer::Page { number, stamp: 0, svg });
            }
        }
        Ask::Pdf(made) => {
            let path = job.place.join("pages.pdf");
            let write = |bytes: Vec<u8>| std::fs::write(&path, bytes).context(|| tr!("io-writing", path = &path));
            return match pdf::asked(book, about, &made).and_then(write) {
                Ok(()) => Answer::Pdf(path),
                Err(e) => Answer::Failed(Failure::of(e)),
            };
        }
    }
    Answer::Done
}

/// Makes the pages of what is written in a folder, or has those that are
/// kept follow it.
fn make_here(dir: &Path, kept: &mut Option<Kept>) -> Result<(PagesMade, Took)> {
    let mut took = Took::default();
    let mut begun = Instant::now();
    let mut lap = || {
        let before = std::mem::replace(&mut begun, Instant::now());
        (begun - before).as_micros() as u64
    };
    let path = file(dir);
    let bytes = std::fs::read(&path).context(|| tr!("io-reading", path = &path))?;
    let wanted: Wanted = serde_json::from_slice(&bytes)?;
    drop(bytes);
    let mut said = Vec::new();
    let design = design_of(&wanted, &mut said);
    let read_with = {
        let mut h = DefaultHasher::new();
        (&wanted.document.language, std::fs::read(&wanted.style).ok()).hash(&mut h);
        h.finish()
    };
    took.file = lap();

    let read = read(&wanted, &design, dir, &AtomicBool::new(false))?;
    let about = About::of(&wanted.document.for_readers());
    took.reading = lap();

    match kept.as_mut() {
        Some(kept) if kept.read_with == read_with && kept.book.design == design => {
            took.made = kept.book.follow(read).len();
            kept.about = about;
        }
        _ => {
            // What was measured for the book before is of use to this.
            let before = kept.take().map(|kept| kept.book);
            let book = Book::after(read, design, before.as_ref());
            took.made = book.pages.len();
            *kept = Some(Kept { book, about, read_with });
            drop(before);
            letters::let_go();
            give_back();
        }
    }
    letters::let_go();
    took.making = lap();
    let Some(Kept { book, .. }) = kept else { return Err(none()) };
    let mut made = told::told(book, &said);
    on_pages::tell(&mut made, book, &wanted.nearer.adjusted);
    took.telling = lap();
    Ok((made, took))
}

/// Gives back to the system what the child took while it made a book and holds nothing in now. The letters
/// are measured on every processor at once, and what each let go of stays with the process otherwise: of a
/// book of six hundred pages, some 150 MB (step 27f of the typesetting). It takes some milliseconds, and is
/// not done after a change, which makes a few pages and lets go of little.
fn give_back() {
    #[cfg(all(target_os = "linux", target_env = "gnu"))]
    // SAFETY: malloc_trim gives back only memory that holds nothing, and may be called at any time.
    unsafe {
        libc::malloc_trim(0);
    }
}

/// Reads a document into what its pages are made of.
///
/// Here an anonymized document becomes as it is for readers, so that none of
/// its pages can name a contributor, whatever asks for them.
fn read(wanted: &Wanted, design: &Design, dir: &Path, stop: &AtomicBool) -> Result<Read> {
    let means = Means {
        tools: &wanted.tools,
        resources: &wanted.resources,
        library: None,
        pictures: wanted.pictures.as_deref(),
        style: &wanted.style,
        work: dir,
        stop,
    };
    reading::read_nearer(&wanted.document.for_readers(), design, &wanted.nearer, &means)
}

/// The pages of a short document as a PDF, made here and not by a child, and
/// kept nowhere; with what is to be said of them. `dir` is for the work.
pub fn pdf_here(wanted: &Wanted, dir: &Path, stop: &AtomicBool) -> Result<(Vec<u8>, Vec<Trouble>)> {
    let mut said = Vec::new();
    let design = design_of(wanted, &mut said);
    let book = Book::new(read(wanted, &design, dir, stop)?, design);
    let bytes = pdf::written(&book, &About::of(&wanted.document.for_readers()))?;
    Ok((bytes, told::told(&book, &said).trouble))
}

/// The design with its changes. One that cannot be read is said, and left out.
fn design_of(wanted: &Wanted, said: &mut Vec<String>) -> Design {
    let design = wanted.design.clone().unwrap_or_else(Design::plain_said);
    let (design, left_out) = Design::with(design, &wanted.changes).unwrap_or_else(|e| {
        said.push(tr!("core-pages-design-unread", message = e.to_string()));
        Design::with(Design::plain_said(), &wanted.changes).unwrap_or_else(|_| (Design::plain(), Vec::new()))
    });
    said.extend(left_out.iter().map(|path| tr!("core-pages-change-unread", path = path.as_str())));
    design
}

// ---------------------------------------------------------------------------
// The parent
// ---------------------------------------------------------------------------

static SERVED: Children = Children::new(TASK, MOST_OPEN, IDLE);

/// The work folders whose pages were cleared of what a run before this left.
static CLEARED: Mutex<Vec<PathBuf>> = Mutex::new(Vec::new());

/// The folder for the pages of a key, in the folder where work in progress is kept.
fn folder(work: &Path, key: &str) -> PathBuf {
    let mut h = DefaultHasher::new();
    key.hash(&mut h);
    let name: String = key.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(48).collect();
    work.join(FOLDER).join(format!("{name}-{:016x}", h.finish()))
}

/// The folder for the pages of a key, made where it is not there, and the
/// child that is to make them begun, with the files of fonts that the document
/// carries. What a run that was killed left of any document is taken away first.
pub fn begin(work: &Path, key: &str, fonts: &[PathBuf]) -> Result<PathBuf> {
    let dir = folder(work, key);
    let mut cleared = CLEARED.lock().unwrap_or_else(|p| p.into_inner());
    if !cleared.iter().any(|done| done == work) {
        cleared.push(work.to_owned());
        let _ = std::fs::remove_dir_all(work.join(FOLDER));
    }
    std::fs::create_dir_all(&dir).context(|| tr!("io-creating", path = &dir))?;
    drop(cleared);
    SERVED.begin(&dir, fonts);
    Ok(dir)
}

/// Makes the pages of a document, or has those made before in the same
/// folder follow it. Where `stop` was set before it was its turn, as when the
/// document was sent again meanwhile, nothing is made. Says how long it took.
pub fn make(dir: &Path, wanted: &Wanted, stop: &AtomicBool) -> Result<(PagesMade, Took)> {
    asked(dir, |child| {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let begun = Instant::now();
        // Not flushed to the disk: it is of no use to a run after this.
        let path = file(dir);
        let write = || {
            let mut out = std::io::BufWriter::with_capacity(1 << 20, std::fs::File::create(&path)?);
            serde_json::to_writer(&mut out, wanted)?;
            std::io::Write::flush(&mut out)
        };
        write().context(|| tr!("io-writing", path = &path))?;
        let writing = begun.elapsed().as_micros() as u64;
        let (made, took) = make_in(child)?;
        let took = Took { writing, ..took };
        tracing::debug!(all = ?begun.elapsed(), ?took, pages = made.pages.len(), "pages are made");
        Ok((made, took))
    })
}

/// Pages drawn, those asked for that there are.
pub fn drawn(work: &Path, key: &str, numbers: &[usize]) -> Result<Vec<PageDrawn>> {
    let dir = folder(work, key);
    of_pages(&dir, |child| {
        let mut out = Vec::new();
        let mut read = Ok(());
        let time = ASKING_TIME + Duration::from_millis(250).saturating_mul(numbers.len() as u32);
        ask(child, &Ask::Drawn(numbers.to_vec()), time, &mut |answer| {
            if let Answer::Page { number, stamp, svg } = answer {
                match taken(&svg) {
                    Ok(svg) => out.push(PageDrawn { number, stamp, svg }),
                    Err(e) => read = Err(e),
                }
            }
        })?;
        read.map(|()| out)
    })
}

/// The maps of pages, of those asked for that there are.
pub fn maps(work: &Path, key: &str, numbers: &[usize]) -> Result<Vec<PageMap>> {
    of_pages(&folder(work, key), |child| {
        let mut out = Vec::new();
        ask(child, &Ask::Maps(numbers.to_vec()), ASKING_TIME, &mut |answer| {
            if let Answer::Map(map) = answer {
                out.push(map);
            }
        })?;
        Ok(out)
    })
}

/// Where a letter of the text stands, at a page or after it where it is printed more than once.
pub fn find(work: &Path, key: &str, spot: &Spot, from: usize) -> Result<Option<Found>> {
    of_pages(&folder(work, key), |child| {
        let mut out = None;
        ask(child, &Ask::Find(spot.clone(), from), ASKING_TIME, &mut |answer| {
            if let Answer::Found(found) = answer {
                out = found;
            }
        })?;
        Ok(out)
    })
}

/// How a text that stands on the pages is set, or a word of it, or how anything else is that can be taken.
pub fn look(work: &Path, key: &str, asked: &AskedOf) -> Result<Option<LookTold>> {
    of_pages(&folder(work, key), |child| {
        let mut out = None;
        ask(child, &Ask::Look(asked.clone()), ASKING_TIME, &mut |answer| {
            if let Answer::Look(look) = answer {
                out = look.map(|look| *look);
            }
        })?;
        Ok(out)
    })
}

/// The boxes that name an element or a picture by its id, on all pages, in the order in which it goes through them.
pub fn boxes(work: &Path, key: &str, id: &str) -> Result<Vec<BoxOn>> {
    of_pages(&folder(work, key), |child| {
        let mut out = Vec::new();
        ask(child, &Ask::Boxes(id.to_owned()), ASKING_TIME, &mut |answer| {
            if let Answer::Boxes(boxes) = answer {
                out = boxes;
            }
        })?;
        Ok(out)
    })
}

/// What is to be said of the design for something to be done to a page of a
/// key, counted from 1, as its pages were made last; none where it cannot be done there.
pub fn lay(work: &Path, key: &str, page: usize, laying: &Laying) -> Result<Option<Laid>> {
    of_pages(&folder(work, key), |child| {
        let mut out = None;
        ask(child, &Ask::Lay(page, laying.clone()), ASKING_TIME, &mut |answer| {
            if let Answer::Laid(laid) = answer {
                out = laid.clone();
            }
        })?;
        Ok(out)
    })
}

/// The designs of pages that the document of a key has, as its pages were made last, to be chosen for a page.
pub fn designs(work: &Path, key: &str) -> Result<Vec<DesignShown>> {
    of_pages(&folder(work, key), |child| {
        let mut out = Vec::new();
        ask(child, &Ask::Designs, ASKING_TIME, &mut |answer| {
            if let Answer::Designs(designs) = answer {
                out = designs;
            }
        })?;
        Ok(out)
    })
}

/// What each way of keeping two elements in step all through finds in them, by their ids, in the document of a key as
/// it was handed over last: how many inline numbers both have, how many paragraphs each, and how many ties were made
/// by hand between them. None where either is not in it, or one stands under the other.
pub fn in_step(work: &Path, key: &str, a: &str, b: &str) -> Result<Option<InStep>> {
    of_pages(&folder(work, key), |child| {
        let mut out = None;
        ask(child, &Ask::InStep(a.to_owned(), b.to_owned()), ASKING_TIME, &mut |answer| {
            if let Answer::InStep(found) = answer {
                out = found.map(|(numbers, paragraphs, by_hand)| InStep { numbers, paragraphs, by_hand });
            }
        })?;
        Ok(out)
    })
}

/// Writes the pages of a key, as they were made last, as a PDF made for what
/// is asked. It is put where it is to be once it is written whole.
pub fn pdf(work: &Path, key: &str, path: &Path, made: &Made) -> Result<()> {
    of_pages(&folder(work, key), |child| {
        let mut read = Err(none());
        ask(child, &Ask::Pdf(made.clone()), WRITING_TIME, &mut |answer| {
            if let Answer::Pdf(made) = answer {
                read = std::fs::read(&made).context(|| tr!("io-reading", path = &made));
                let _ = std::fs::remove_file(&made);
            }
        })?;
        write_atomic(path, &read?)
    })
}

/// What is told of the pages of a key, as they were made last, laid as a booklet is asked.
pub fn booklet(work: &Path, key: &str, asked: &Booklet) -> Result<BookletTold> {
    of_pages(&folder(work, key), |child| {
        let mut out = Err(none());
        ask(child, &Ask::Booklet(asked.clone()), ASKING_TIME, &mut |answer| {
            if let Answer::Booklet(told) = answer {
                out = Ok(told);
            }
        })?;
        out
    })
}

/// Sides of the sheets of a booklet drawn, of those asked for that there are,
/// each as a page is (`number` is the side's: the front of the first sheet 1,
/// its back 2; `stamp` is nought).
pub fn sides(work: &Path, key: &str, asked: &Booklet, numbers: &[usize]) -> Result<Vec<PageDrawn>> {
    of_pages(&folder(work, key), |child| {
        let mut out = Vec::new();
        let mut read = Ok(());
        let time = ASKING_TIME + Duration::from_millis(500).saturating_mul(numbers.len() as u32);
        ask(child, &Ask::Sides(asked.clone(), numbers.to_vec()), time, &mut |answer| {
            if let Answer::Page { number, stamp, svg } = answer {
                match taken(&svg) {
                    Ok(svg) => out.push(PageDrawn { number, stamp, svg }),
                    Err(e) => read = Err(e),
                }
            }
        })?;
        read.map(|()| out)
    })
}

/// What the pages of a key, as they were made last, lack to be printed on a press.
pub fn lacks(work: &Path, key: &str) -> Result<Vec<Lack>> {
    of_pages(&folder(work, key), |child| {
        let mut out = Vec::new();
        ask(child, &Ask::Lacks, WRITING_TIME, &mut |answer| {
            if let Answer::Lacks(found) = answer {
                out = found;
            }
        })?;
        Ok(out)
    })
}

/// Lets go of the pages of a key: they are no longer shown.
pub fn stop(work: &Path, key: &str) {
    let dir = folder(work, key);
    SERVED.end(&dir);
    let _ = std::fs::remove_dir_all(&dir);
}

/// Lets go of all pages: for the application's close.
pub fn end_all() {
    SERVED.end_all();
    for work in CLEARED.lock().unwrap_or_else(|p| p.into_inner()).iter() {
        let _ = std::fs::remove_dir_all(work.join(FOLDER));
    }
}

/// Does some work with the child of a folder.
fn asked<T>(dir: &Path, work: impl FnOnce(&Child) -> Result<T>) -> Result<T> {
    SERVED.with(dir, work).unwrap_or_else(|| Err(Error::invalid(tr!("core-pages-not-started"))))
}

/// Asks something of pages that were made, which are made again first where
/// their child was ended meanwhile.
fn of_pages<T>(dir: &Path, work: impl FnOnce(&Child) -> Result<T>) -> Result<T> {
    if !file(dir).is_file() {
        return Err(none());
    }
    asked(dir, |child| {
        if !child.holds() {
            make_in(child)?;
        }
        work(child)
    })
}

/// Has the child make the pages of what is written in its folder. Where it
/// cannot, it keeps those it had.
fn make_in(child: &Child) -> Result<(PagesMade, Took)> {
    let mut made = None;
    ask(child, &Ask::Make, MAKING_TIME, &mut |answer| {
        if let Answer::Made(pages, took) = answer {
            made = Some((pages, took));
        }
    })?;
    let made = made.ok_or_else(|| Error::invalid(tr!("core-pages-ended", message = "no answer")))?;
    child.now_holds(true);
    Ok(made)
}

/// Asks the child, handing to `told` each answer that gives something.
fn ask(child: &Child, asked: &Ask, time: Duration, told: &mut dyn FnMut(Answer)) -> Result<()> {
    let mut failed = None;
    let mut each = |answer: Answer| match answer {
        Answer::Done => true,
        Answer::Failed(failure) => {
            failed = Some(failure);
            true
        }
        Answer::Made(..) | Answer::Found(_) | Answer::Look(_) | Answer::Boxes(_) | Answer::Laid(_) | Answer::Pdf(_) => {
            told(answer);
            true
        }
        Answer::Designs(_) | Answer::InStep(_) | Answer::Lacks(_) | Answer::Booklet(_) => {
            told(answer);
            true
        }
        Answer::Page { .. } | Answer::Map(_) => {
            told(answer);
            false
        }
    };
    let ended = child.ask(asked, time, &mut each);
    match (ended, failed) {
        (Ok(()), None) => Ok(()),
        (Ok(()), Some(failure)) => Err(failure.error()),
        (Err(_), _) if child.is_let_go() => Err(stopped()),
        (Err(ended), _) => Err(match ended {
            Ended::Stopped => stopped(),
            Ended::Time => Error::invalid(tr!("core-pages-time")),
            Ended::Memory => Error::invalid(tr!("core-pages-memory")),
            Ended::Failed(why) | Ended::NotStarted(why) => {
                Error::invalid(tr!("core-pages-ended", message = why.as_str()))
            }
        }),
    }
}

/// What was asked for is no longer wanted.
fn stopped() -> Error {
    Error::Refused { kind: STOPPED, message: tr!("core-pages-stopped") }
}

/// Lets go of the pages that nothing has been asked of for `idle`: for the tests.
#[doc(hidden)]
pub fn let_go_idle(idle: Duration) {
    SERVED.let_go_idle(idle);
}

/// The number of the process that keeps the pages of a key, where one does: for the tests.
#[doc(hidden)]
pub fn serving(work: &Path, key: &str) -> Option<u32> {
    SERVED.serving(&folder(work, key))
}
