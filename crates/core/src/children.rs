//! Children that are each kept for one work folder and asked of it again
//! and again, as the one that keeps the pages of a document is
//! (`pages/served.rs`). What such a child holds in memory is given back whole
//! when it ends, which a long-lived process does not always do with what it
//! frees.
//!
//! A child is found by its work folder, and asked one thing at a time, so
//! that each ask has its own time. It is ended when what it keeps is done
//! with ([`Children::end`]), when nothing has been asked of it for a while,
//! and when more of its kind are kept than may be, the one asked of longest
//! ago first. Whoever asks then starts another, which is to be given again
//! what it is to keep: so that is written as a file in the work folder, and
//! a child says of itself whether it holds it ([`Child::holds`]).

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, Once, PoisonError};
use std::time::{Duration, Instant};

use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};

use crate::error::{Error, IoContext, Result};
use crate::isolated::{self, Ended, Serving};
use crate::tr;

/// How often those that are kept are looked at, to let go of the idle.
const LOOKED_AT: Duration = Duration::from_secs(5);

/// What a child is given as it starts.
#[derive(Debug, Serialize, Deserialize)]
pub(crate) struct Job {
    /// The work folder it is kept for.
    pub dir: PathBuf,
    /// Where it writes what it gives.
    pub place: PathBuf,
    /// The language it speaks in, as the application does.
    pub language: String,
    /// Where the resources of the application are, and the files of fonts that the document carries.
    pub resources: PathBuf,
    pub fonts: Vec<PathBuf>,
}

/// The files of fonts that the document of a work folder carries are said in
/// it, so that a child which is begun again has them: they are its own for as
/// long as it lives.
const FONTS: &str = "fonts.json";

/// The fonts that a child of a work folder is given.
fn fonts_in(dir: &Path) -> Vec<PathBuf> {
    std::fs::read(dir.join(FONTS)).ok().and_then(|bytes| serde_json::from_slice(&bytes).ok()).unwrap_or_default()
}

// ---------------------------------------------------------------------------
// The child
// ---------------------------------------------------------------------------

/// The task of a child: each ask answered as it comes, until it is asked no
/// more, or is killed. `answer` is given what the child keeps, which it may
/// change, and may tell some of its answer before the last of it, which it
/// gives back. What is kept is let go where the work ends in a panic.
pub(crate) fn serve<Keeps, Asked: DeserializeOwned, Answer: Serialize>(
    input: &Path,
    mut answer: impl FnMut(&Job, &mut Option<Keeps>, Asked, &dyn Fn(&Answer)) -> Answer,
    failed: fn(String) -> Answer,
) -> std::result::Result<Vec<u8>, String> {
    let job: Job =
        serde_json::from_slice(&std::fs::read(input).map_err(|e| e.to_string())?).map_err(|e| e.to_string())?;
    crate::i18n::set_language(&job.language);
    let mut keeps: Option<Keeps> = None;
    // The fonts are found while the parent readies what it is to ask.
    crate::pages::fonts::settle(&job.resources, job.fonts.clone());
    crate::pages::fonts::families();
    for (number, line) in isolated::asked() {
        let tell = |answer: &Answer| {
            if let Ok(line) = serde_json::to_string(answer) {
                isolated::tell_to(number, &line);
            }
        };
        let last = match serde_json::from_str::<Asked>(&line) {
            Ok(asked) => {
                let work = std::panic::AssertUnwindSafe(|| answer(&job, &mut keeps, asked, &tell));
                std::panic::catch_unwind(work).unwrap_or_else(|_| {
                    keeps = None;
                    failed("the work ended in a panic".into())
                })
            }
            Err(e) => failed(e.to_string()),
        };
        tell(&last);
    }
    Ok(Vec::new())
}

// ---------------------------------------------------------------------------
// The parent
// ---------------------------------------------------------------------------

/// The children of one kind.
pub(crate) struct Children {
    /// The name of their task, as `isolated::task` knows it.
    task: &'static str,
    /// The most that are kept at once.
    most: usize,
    /// How long one is kept with nothing asked of it.
    idle: Duration,
    all: Mutex<Vec<Arc<Child>>>,
    looked_at: Once,
    not_started: Once,
    cleared: Mutex<Vec<PathBuf>>,
}

/// A child, and the folder it writes in.
pub(crate) struct Child {
    /// The work folder.
    dir: PathBuf,
    serving: Serving,
    /// Gone with the child, after it: declared after it, so dropped after it.
    place: tempfile::TempDir,
    last_asked: Mutex<Instant>,
    /// How many ask of it now: one asked of is not let go as idle.
    asking: AtomicUsize,
    /// One ask at a time, so that the time of each is its own: what is asked
    /// of a document while it is made waits, and is told of what was made.
    turn: Mutex<()>,
    holds: AtomicBool,
    let_go: AtomicBool,
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

impl Child {
    /// Whether it holds what it is to keep: one just started does not.
    pub fn holds(&self) -> bool {
        self.holds.load(Ordering::Relaxed)
    }

    pub fn now_holds(&self, holds: bool) {
        self.holds.store(holds, Ordering::Relaxed);
    }

    /// Whether it was ended by whoever was done with it, and did not end of itself.
    pub fn is_let_go(&self) -> bool {
        self.let_go.load(Ordering::Relaxed)
    }

    /// Asks it something, handing each answer to `told` until that says, by
    /// `true`, that it was the last. One that ends without it holds nothing.
    pub fn ask<Asked: Serialize, Answer: DeserializeOwned>(
        &self,
        asked: &Asked,
        time: Duration,
        told: &mut dyn FnMut(Answer) -> bool,
    ) -> std::result::Result<(), Ended> {
        let line = serde_json::to_string(asked).map_err(|e| Ended::Failed(e.to_string()))?;
        let mut each = |line: &str| match serde_json::from_str::<Answer>(line) {
            Ok(answer) => told(answer),
            Err(e) => {
                tracing::debug!(line, %e, "a process that is kept told this");
                false
            }
        };
        // It cannot be stopped while it works: the one who asked looks
        // before and after, and it is kept for what is asked next.
        self.serving.ask(&line, time, &mut each, &AtomicBool::new(false)).inspect_err(|ended| {
            tracing::warn!(%ended, dir = %self.dir.display(), "a process that is kept was given up");
            self.now_holds(false);
        })
    }

    /// Counts an ask as done, and it as asked of now: asked of before it is
    /// no longer counted as asked of, lest it be let go as idle between.
    fn done_asking(&self) {
        *lock(&self.last_asked) = Instant::now();
        self.asking.fetch_sub(1, Ordering::Relaxed);
    }

    fn end(&self) {
        self.let_go.store(true, Ordering::Relaxed);
        self.serving.end();
    }
}

impl Children {
    pub const fn new(task: &'static str, most: usize, idle: Duration) -> Children {
        Children {
            task,
            most,
            idle,
            all: Mutex::new(Vec::new()),
            looked_at: Once::new(),
            not_started: Once::new(),
            cleared: Mutex::new(Vec::new()),
        }
    }

    /// Starts the child of a work folder, where none is kept for it, so that
    /// it finds its fonts while what it is to be asked is readied. One that
    /// was given other files of fonts than these is ended first.
    pub fn begin(&'static self, dir: &Path, fonts: &[PathBuf]) {
        if fonts_in(dir) != fonts {
            self.end(dir);
            let path = dir.join(FONTS);
            if let Err(e) = serde_json::to_vec(fonts).map_err(Into::into).and_then(|said| std::fs::write(&path, said)) {
                tracing::warn!(path = %path.display(), %e, "the fonts of a document could not be said to the process that makes its pages");
            }
        }
        if let Some(Ok(child)) = self.child(dir) {
            child.done_asking();
        }
    }

    /// Does some work with the child of a work folder, started where none is
    /// kept for it, when it is its turn. Nothing where no child can be started.
    pub fn with<T>(&'static self, dir: &Path, work: impl FnOnce(&Child) -> Result<T>) -> Option<Result<T>> {
        let child = match self.child(dir)? {
            Ok(child) => child,
            Err(e) => return Some(Err(e)),
        };
        let done = {
            let _turn = lock(&child.turn);
            work(&child)
        };
        child.done_asking();
        if !child.serving.alive() {
            lock(&self.all).retain(|other| !Arc::ptr_eq(other, &child));
        }
        Some(done)
    }

    /// Ends the child of a work folder, where one is kept for it: what it keeps is done with.
    pub fn end(&self, dir: &Path) {
        self.end_those(|child| child.dir == dir);
    }

    /// Ends all of them: for the application's close. A child left would end
    /// with the application in any case (`isolated::end_with_parent`), but
    /// not at once on every system.
    pub fn end_all(&self) {
        self.end_those(|_| true);
    }

    /// Lets go of those that nothing has been asked of for so long, and of
    /// those that have ended.
    pub fn let_go_idle(&self, idle: Duration) {
        self.end_those(|child| {
            child.asking.load(Ordering::Relaxed) == 0
                && (lock(&child.last_asked).elapsed() >= idle || !child.serving.alive())
        });
    }

    fn end_those(&self, which: impl Fn(&Child) -> bool) {
        let gone: Vec<Arc<Child>> = {
            let mut all = lock(&self.all);
            let (gone, kept) = std::mem::take(&mut *all).into_iter().partition(|child: &Arc<Child>| which(child));
            *all = kept;
            gone
        };
        // Ended outside the lock, so that others are not kept waiting for it.
        gone.iter().for_each(|child| child.end());
    }

    /// The number of the process that is kept for a work folder, where one is: for the tests.
    pub fn serving(&self, dir: &Path) -> Option<u32> {
        let all = lock(&self.all);
        all.iter().find(|child| child.dir == dir && child.serving.alive()).map(|child| child.serving.pid())
    }

    /// The child of a work folder, counted as asked of; or one started for
    /// it, in the place of the one asked of longest ago where there would be
    /// more than may be. Nothing where none can be started: no program is
    /// set for children, or it would not start, which is said once.
    fn child(&'static self, dir: &Path) -> Option<Result<Arc<Child>>> {
        let mut let_go = Vec::new();
        let found = {
            let mut all = lock(&self.all);
            if let Some(at) = all.iter().position(|child| child.dir == dir) {
                // Where its place was taken from under it, it can write nothing.
                if all[at].serving.alive() && all[at].place.path().is_dir() {
                    all[at].asking.fetch_add(1, Ordering::Relaxed);
                    return Some(Ok(all[at].clone()));
                }
                let_go.push(all.remove(at));
            }
            let started = match self.start(dir)? {
                Ok(child) => child,
                Err(e) => return Some(Err(e)),
            };
            while all.len() >= self.most {
                // One that works now is the last to go.
                let asked = |at: &usize| (all[*at].asking.load(Ordering::Relaxed) > 0, *lock(&all[*at].last_asked));
                let oldest = (0..all.len()).min_by_key(asked).unwrap_or(0);
                let_go.push(all.remove(oldest));
            }
            all.push(started.clone());
            started
        };
        let_go.iter().for_each(|child| child.end());
        drop(let_go);
        self.looked_at_while_kept();
        Some(Ok(found))
    }

    /// The folder a child writes in is called so, within its work folder.
    fn place(&self) -> String {
        format!("{}-", self.task)
    }

    /// A child started for a work folder, counted as asked of. Nothing
    /// where none can be started.
    fn start(&self, dir: &Path) -> Option<Result<Arc<Child>>> {
        if !isolated::program_is_set() {
            return None;
        }
        self.left_before(dir);
        let place = match tempfile::Builder::new()
            .prefix(&self.place())
            .tempdir_in(dir)
            .context(|| tr!("io-creating-directory-in", path = dir))
        {
            Ok(place) => place,
            Err(e) => return Some(Err(e)),
        };
        let language = crate::i18n::language().to_owned();
        let resources = crate::pages::fonts::resources();
        let job =
            Job { dir: dir.to_owned(), place: place.path().to_owned(), language, resources, fonts: fonts_in(dir) };
        let input = place.path().join("job.json");
        let written = serde_json::to_vec(&job)
            .map_err(|e| Error::invalid(e.to_string()))
            .and_then(|bytes| std::fs::write(&input, bytes).context(|| tr!("io-writing", path = &input)));
        if let Err(e) = written {
            return Some(Err(e));
        }
        // Half of what the machine has free, and half a gigabyte at the least,
        // as a file read in a child is given.
        let memory = isolated::available_memory().map_or(4 << 30, |free| free / 2).max(512 << 20);
        match isolated::start_serving(self.task, &input, memory)? {
            Ok(serving) => Some(Ok(Arc::new(Child {
                dir: dir.to_owned(),
                serving,
                place,
                last_asked: Mutex::new(Instant::now()),
                asking: AtomicUsize::new(1),
                turn: Mutex::new(()),
                holds: AtomicBool::new(false),
                let_go: AtomicBool::new(false),
            }))),
            Err(ended) => {
                let task = self.task;
                self.not_started
                    .call_once(|| tracing::warn!(task, %ended, "a process to be kept could not be started"));
                None
            }
        }
    }

    /// Lets go, once in the life of the application for each work folder, of
    /// the places that children of a run that was killed left there.
    fn left_before(&self, dir: &Path) {
        let mut cleared = lock(&self.cleared);
        if cleared.iter().any(|done| done == dir) {
            return;
        }
        cleared.push(dir.to_owned());
        for entry in std::fs::read_dir(dir).into_iter().flatten().flatten() {
            if entry.file_name().to_string_lossy().starts_with(&self.place()) && entry.path().is_dir() {
                let _ = std::fs::remove_dir_all(entry.path());
            }
        }
    }

    /// Starts, once, what lets go of those that are idle.
    fn looked_at_while_kept(&'static self) {
        self.looked_at.call_once(|| {
            let looking = std::thread::Builder::new().name(self.task.into()).spawn(|| {
                loop {
                    std::thread::sleep(LOOKED_AT);
                    self.let_go_idle(self.idle);
                }
            });
            if let Err(e) = looking {
                tracing::warn!(task = self.task, %e, "what is kept cannot be let go when idle: it ends when it is done with");
            }
        });
    }
}

/// A file that a child wrote, read as text and removed.
pub(crate) fn taken(path: &Path) -> Result<String> {
    let text = std::fs::read_to_string(path).context(|| tr!("io-reading", path = path));
    let _ = std::fs::remove_file(path);
    text
}
