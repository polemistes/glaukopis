//! A document set and kept by a child (record 0087): Typst sets
//! `document.typ` of a work folder in a process of its own, bounded in
//! memory, and keeps what it set to draw the pages asked of it, each written
//! as a file for the core to take. The core keeps no typeset document, and
//! what Typst held is given back whole when the child ends: a long-lived
//! process does not always give back what it frees.
//!
//! The child and the parent are both here. How a child is found, asked and
//! let go of is in `children.rs`. A document whose child ended is set again,
//! from the file, when pages of it are next asked for. Where no child can be
//! started, the caller sets in its own process (`export::set_for_preview`).

use std::path::{Path, PathBuf};
use std::time::Duration;

use serde::{Deserialize, Serialize};

use super::PrintPage;
use super::typeset::{self, PagedDocument};
use crate::children::{Child, Children, Job, serve, taken};
use crate::error::{Error, Result};
use crate::isolated::Ended;
use crate::tr;

/// The most documents served at once.
pub const MOST_OPEN: usize = 3;

/// How long a document is kept with nothing asked of it: a writer reads a
/// page, writes, and comes back to the pages (record 0087).
pub const IDLE: Duration = Duration::from_secs(600);

/// How long a setting may take: Typst set a book of 432,000 words in some
/// fifteen seconds.
const SETTING_TIME: Duration = Duration::from_secs(120);

/// How long the pages asked at once may take to be drawn.
const DRAWING_TIME: Duration = Duration::from_secs(30);

/// The name of the task of the child, as `isolated::task` knows it.
pub const TASK: &str = "typeset-serve";

// ---------------------------------------------------------------------------
// What crosses between the two
// ---------------------------------------------------------------------------

/// What the child is asked, a line each.
#[derive(Debug, Serialize, Deserialize)]
enum Ask {
    /// To set `document.typ` anew, in place of what it set before.
    Set,
    /// The pages `from` to `to`, the first being 1, drawn.
    Pages { from: u32, to: u32 },
}

/// What the child tells of an ask, a line each.
#[derive(Debug, Serialize, Deserialize)]
enum Answer {
    /// The document is set: how many pages it has, and what Typst said of it.
    Set { count: usize, warnings: Vec<String> },
    /// A page drawn, as SVG.
    Page { number: u32, svg: PathBuf },
    /// Every page asked for that the document has has been told of.
    Done,
    /// It could not do what was asked.
    Failed(Failure),
}

/// Why the child could not do what was asked, as it crosses.
#[derive(Debug, Serialize, Deserialize)]
enum Failure {
    /// Typst could not set the document: what it said.
    Typst(String),
    /// It has set nothing to draw from.
    NotSet,
    Other(String),
}

impl Failure {
    fn of(e: Error) -> Failure {
        match e {
            Error::Program { message, .. } => Failure::Typst(message),
            other => Failure::Other(other.to_string()),
        }
    }

    fn error(self) -> Error {
        match self {
            Failure::Typst(message) => Error::Program { program: "Typst".into(), message },
            Failure::NotSet => Error::NotFound(tr!("core-export-preview-document")),
            Failure::Other(message) => Error::invalid(message),
        }
    }
}

// ---------------------------------------------------------------------------
// The child
// ---------------------------------------------------------------------------

/// The task of the child: what it set is kept in place of what it set before.
pub(crate) fn serve_task(input: &Path) -> std::result::Result<Vec<u8>, String> {
    serve(input, answer, |why| Answer::Failed(Failure::Other(why)))
}

/// Does what was asked, telling each page as it is drawn; what is told last.
fn answer(job: &Job, document: &mut Option<PagedDocument>, ask: Ask, tell: &dyn Fn(&Answer)) -> Answer {
    match ask {
        Ask::Set => {
            // What was set before is let go first, so that two are never held.
            *document = None;
            let set = match typeset::set(&job.dir, "document.typ") {
                Ok(set) => set,
                Err(e) => return Answer::Failed(Failure::of(e)),
            };
            let count = set.document.pages().len();
            *document = Some(set.document);
            Answer::Set { count, warnings: set.warnings }
        }
        Ask::Pages { from, to } => {
            let Some(document) = document.as_ref() else { return Answer::Failed(Failure::NotSet) };
            let count = document.pages().len();
            for page in from.max(1)..=to.min(count as u32) {
                let Some(svg) = typeset::svg(document, page as usize) else { continue };
                let path = job.place.join(format!("page-{page}.svg"));
                if let Err(e) = std::fs::write(&path, svg) {
                    return Answer::Failed(Failure::Other(format!("{}: {e}", path.display())));
                }
                tell(&Answer::Page { number: page, svg: path });
            }
            Answer::Done
        }
    }
}

// ---------------------------------------------------------------------------
// The parent
// ---------------------------------------------------------------------------

static SERVED: Children = Children::new(TASK, MOST_OPEN, IDLE);

/// What the child set: how many pages, and what Typst said.
pub struct Setting {
    pub count: usize,
    pub warnings: Vec<String>,
}

/// Starts the child of the document in `dir`, where none serves it, so that
/// it finds its fonts while the document is readied. Nothing is asked of it.
pub fn begin(dir: &Path) {
    SERVED.begin(dir);
}

/// Sets the document in `dir` in the child that serves it, started where
/// none does. Nothing where no child can be started: the
/// caller sets it itself.
pub fn set(dir: &Path) -> Option<Result<Setting>> {
    SERVED.with(dir, set_in)
}

/// The pages `from` to `to` of the document in `dir`, those it has, drawn by
/// the child, which sets the document first where it holds none. Nothing
/// where no child can be started.
pub fn pages(dir: &Path, from: u32, to: u32) -> Option<Result<Vec<PrintPage>>> {
    SERVED.with(dir, |child| {
        if !child.holds() {
            if !dir.join("document.typ").is_file() {
                return Err(Error::NotFound(tr!("core-export-preview-document")));
            }
            set_in(child)?;
        }
        let mut pages = Vec::new();
        let mut read = Ok(());
        let pages_asked = to.saturating_sub(from).saturating_add(1).min(10_000);
        // The time of the drawing of so many: a page is drawn in milliseconds.
        let time = DRAWING_TIME + Duration::from_millis(250).saturating_mul(pages_asked);
        ask(child, &Ask::Pages { from, to }, time, &mut |answer| {
            if let Answer::Page { number, svg } = answer {
                match taken(&svg) {
                    Ok(svg) => pages.push(PrintPage { number, svg }),
                    Err(e) => read = Err(e),
                }
            }
        })?;
        read.map(|()| pages)
    })
}

/// Ends the child of the document in `dir`, where one serves it: its pages are done with.
pub fn end(dir: &Path) {
    SERVED.end(dir);
}

/// Ends every document served: for the application's close.
pub fn end_all() {
    SERVED.end_all();
}

/// Sets the document in the child.
fn set_in(child: &Child) -> Result<Setting> {
    child.now_holds(false);
    let mut setting = None;
    ask(child, &Ask::Set, SETTING_TIME, &mut |answer| {
        if let Answer::Set { count, warnings } = answer {
            setting = Some(Setting { count, warnings });
        }
    })?;
    let setting =
        setting.ok_or_else(|| Error::invalid(tr!("core-export-typeset-ended", message = "no answer")))?;
    child.now_holds(true);
    Ok(setting)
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
        Answer::Set { .. } => {
            told(answer);
            true
        }
        Answer::Page { .. } => {
            told(answer);
            false
        }
    };
    child.ask(asked, time, &mut each).map_err(|ended| ended_error(&ended))?;
    failed.map_or(Ok(()), |failure| Err(failure.error()))
}

/// What the one who asked is told of a child that ended without its answer.
fn ended_error(ended: &Ended) -> Error {
    match ended {
        Ended::Stopped => {
            Error::Refused { kind: super::tools::STOPPED, message: tr!("program-stopped", program = "Typst") }
        }
        Ended::Time => Error::invalid(tr!("core-export-typeset-time")),
        Ended::Memory => Error::invalid(tr!("core-export-typeset-memory")),
        Ended::Failed(why) | Ended::NotStarted(why) => {
            Error::invalid(tr!("core-export-typeset-ended", message = why.as_str()))
        }
    }
}

/// Lets go of the documents served that nothing has been asked of for
/// `idle`, and of those whose child has ended. Done every few seconds; for
/// the tests, at once.
#[doc(hidden)]
pub fn let_go_idle(idle: Duration) {
    SERVED.let_go_idle(idle);
}

/// The number of the process that serves the document in `dir`, where one
/// does: for the tests.
#[doc(hidden)]
pub fn serving(dir: &Path) -> Option<u32> {
    SERVED.serving(dir)
}

/// The numbers of the processes that serve documents now: for the tests.
#[doc(hidden)]
pub fn all_serving() -> Vec<u32> {
    SERVED.all_serving()
}
