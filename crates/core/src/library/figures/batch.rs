//! The images of a stack split together (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 5): the fold of each of many images found, and each of many images
//! split in two along the line it was given, one after another.
//!
//! Both are done in a process of its own ([`isolated`]): an image from
//! anywhere is decoded, and what decodes it can be led into work without end
//! or memory taken without limit. The child tells how far it has come after
//! each image, and is killed where the one who asked stops it; what it made
//! is written in a folder of the caller's, which is gone when the result is
//! let go, so that **a run that is stopped keeps nothing**. An image that
//! cannot be read, or is too large, or is too narrow, is no failure of the
//! whole: it is given as none, and the caller leaves it as it is.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use serde::{Deserialize, Serialize};

use super::fold::{self, Fold};
use super::{Edit, MAX_BYTES, Split, decode, editable_format, split_in_two};
use crate::error::{Error, IoContext, Result};
use crate::export::tools::STOPPED;
use crate::isolated::{self, Ended, Limits};
use crate::ocr::Progress;
use crate::pdf::work::{Failure, place_in};
use crate::tr;

/// The names of the tasks the child does.
pub const FOLDS_TASK: &str = "images-folds";
pub const SPLIT_TASK: &str = "images-split";

fn stopped() -> Error {
    Error::Refused { kind: STOPPED, message: tr!("core-pictures-batch-stopped") }
}

/// What was found of one image: how large it is, upright, as it is shown,
/// and where its fold is.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Looked {
    pub width: u32,
    pub height: u32,
    pub fold: Fold,
}

/// An image to be split, and how: the line, the order and what is cut away.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Item {
    pub path: PathBuf,
    pub split: Split,
}

/// An image that was a half of another, in the folder it was made in.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Half {
    pub file: PathBuf,
    /// The ending of what it is kept as: `jpg` or `png`.
    pub ending: String,
    pub width: u32,
    pub height: u32,
}

/// The images that can be looked into, no larger than an image may be, read by what is at `path`: what is found of it, or none.
fn look_at(path: &Path) -> Option<Looked> {
    if std::fs::metadata(path).ok()?.len() > MAX_BYTES {
        return None;
    }
    let bytes = std::fs::read(path).ok()?;
    let (picture, _) = decode(&bytes, editable_format(&bytes).ok()?).ok()?;
    Some(Looked { width: picture.width(), height: picture.height(), fold: fold::find(&picture) })
}

/// Looks for the fold of each of the images at `paths`, one after another,
/// telling how far it has come after each; stopped by `stop`. An image that
/// cannot be read, a drawing and one too large are given as none.
pub fn find_folds_here(
    paths: &[PathBuf],
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Vec<Option<Looked>>> {
    let mut found = Vec::with_capacity(paths.len());
    for (done, path) in paths.iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        found.push(look_at(path));
        told(Progress { done: done + 1, total: paths.len(), page: done + 1 });
    }
    Ok(found)
}

/// Splits each of the images of `items`, one after another, writing the two
/// halves of each in `place` and telling how far it has come after each;
/// stopped by `stop`. An image that cannot be read, is too large or is too
/// narrow to be cut is given as none. The halves of one are given in the
/// order they are to be read, as the split says.
pub fn split_here(
    items: &[Item],
    place: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Vec<Option<[Half; 2]>>> {
    let mut made = Vec::with_capacity(items.len());
    for (done, item) in items.iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        made.push(split_one(done, item, place)?);
        told(Progress { done: done + 1, total: items.len(), page: done + 1 });
    }
    Ok(made)
}

/// One image split, its halves written as files named by its place among the others and by their order.
fn split_one(index: usize, item: &Item, place: &Path) -> Result<Option<[Half; 2]>> {
    let Ok(meta) = std::fs::metadata(&item.path) else { return Ok(None) };
    if meta.len() > MAX_BYTES {
        return Ok(None);
    }
    let Ok(bytes) = std::fs::read(&item.path) else { return Ok(None) };
    let halves = match split_in_two(&bytes, &Edit::default(), &item.split) {
        Ok(halves) => halves,
        Err(e) => {
            tracing::warn!(%e, path = %item.path.display(), "an image could not be split, and is left as it is");
            return Ok(None);
        }
    };
    let mut written = Vec::with_capacity(2);
    for (n, (content, ending, size)) in halves.into_iter().enumerate() {
        let file = place.join(format!("{index:05}-{}.{ending}", n + 1));
        std::fs::write(&file, content).context(|| tr!("io-writing", path = &file))?;
        let (width, height) = size.unwrap_or_default();
        written.push(Half { file, ending: ending.to_owned(), width, height });
    }
    Ok(<[Half; 2]>::try_from(written).ok())
}

// ---------------------------------------------------------------------------
// In a process of its own
// ---------------------------------------------------------------------------

/// What the child is asked.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct Job {
    /// The images whose folds are looked for.
    paths: Vec<PathBuf>,
    /// The images that are split.
    items: Vec<Item>,
    /// Where the halves are written.
    place: PathBuf,
    /// The language the child speaks in, as the application does.
    language: String,
}

fn tell_line(progress: Progress) {
    if let Ok(line) = serde_json::to_string(&progress) {
        isolated::tell(&line);
    }
}

/// The task of the child that looks for folds: the job at `input`, told image by image on its output.
pub(crate) fn folds_task(input: &Path) -> std::result::Result<Vec<u8>, String> {
    let job = read_job(input)?;
    let done = find_folds_here(&job.paths, &mut tell_line, &AtomicBool::new(false)).map_err(|e| Failure::of(&e));
    serde_json::to_vec(&done).map_err(|e| e.to_string())
}

/// The task of the child that splits images, as `folds_task` is.
pub(crate) fn split_task(input: &Path) -> std::result::Result<Vec<u8>, String> {
    let job = read_job(input)?;
    let done = split_here(&job.items, &job.place, &mut tell_line, &AtomicBool::new(false)).map_err(|e| Failure::of(&e));
    serde_json::to_vec(&done).map_err(|e| e.to_string())
}

fn read_job(input: &Path) -> std::result::Result<Job, String> {
    let bytes = std::fs::read(input).map_err(|e| e.to_string())?;
    let job: Job = serde_json::from_slice(&bytes).map_err(|e| e.to_string())?;
    crate::i18n::set_language(&job.language);
    Ok(job)
}

/// How long the work may take: two minutes, twenty seconds for each image,
/// which is many times what one takes.
fn time_for(images: usize) -> Duration {
    Duration::from_secs(120u64.saturating_add((images as u64).saturating_mul(20)))
}

/// The size of the largest of the files, which the memory the child may take is reckoned from, as it holds one at a time.
fn largest(paths: impl Iterator<Item = PathBuf>) -> u64 {
    paths.filter_map(|p| std::fs::metadata(p).ok()).map(|m| m.len().min(MAX_BYTES)).max().unwrap_or(0)
}

/// Does the work in a child, or in this process where no program is set to
/// do tasks. `here` is what the child does, to be done here where it cannot
/// be started.
fn in_child<T: serde::de::DeserializeOwned>(
    task: &str,
    job: &Job,
    limits: Limits,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
    here: impl FnOnce(&mut dyn FnMut(Progress), &AtomicBool) -> Result<T>,
) -> Result<T> {
    let input = job.place.join(format!("{task}.json"));
    std::fs::write(&input, serde_json::to_vec(job).map_err(|e| Error::invalid(e.to_string()))?)
        .context(|| tr!("io-writing", path = &input))?;
    let mut lines = |line: &str| match serde_json::from_str::<Progress>(line) {
        Ok(progress) => told(progress),
        Err(_) => tracing::debug!(line, "the process said this on its output"),
    };
    match isolated::run_watched::<std::result::Result<T, Failure>>(task, &input, limits, &mut lines, stop) {
        // No program is set to do it: it is done here, told as the child would tell it.
        None => here(told, stop),
        Some(Ok(done)) => done.map_err(Failure::error),
        Some(Err(Ended::Stopped)) => Err(stopped()),
        Some(Err(ended)) => {
            tracing::warn!(%ended, task, "the work on the images was given up");
            Err(match ended {
                Ended::Time => Error::invalid(tr!("core-pictures-batch-time")),
                Ended::Memory => Error::invalid(tr!("core-pictures-batch-memory")),
                Ended::Failed(why) => Error::invalid(tr!("core-pictures-batch-failed", message = why.as_str())),
                Ended::NotStarted(why) => {
                    Error::invalid(tr!("core-pictures-batch-not-started", message = why.as_str()))
                }
                Ended::Stopped => stopped(),
            })
        }
    }
}

/// Looks for the fold of each of the images at `paths`, in a child, one
/// after another, telling how far it has come; stopped by `stop`. Gives for
/// each what was found, or none where it could not be looked into.
pub fn find_folds(
    paths: &[PathBuf],
    work: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Vec<Option<Looked>>> {
    let place = place_in(work)?;
    let job = Job {
        paths: paths.to_vec(),
        items: Vec::new(),
        place: place.path().to_owned(),
        language: crate::i18n::language().to_owned(),
    };
    let limits = Limits::for_file(largest(paths.iter().cloned()), time_for(paths.len()));
    in_child(FOLDS_TASK, &job, limits, told, stop, |told, stop| find_folds_here(paths, told, stop))
}

/// The images split, and where the halves lie, which is where they are until this is let go.
#[derive(Debug)]
pub struct Halved {
    /// For each image asked for, in the order asked: its two halves, or none
    /// where it could not be split and is to be left as it is.
    pub halves: Vec<Option<[Half; 2]>>,
    _place: tempfile::TempDir,
}

/// Splits each of the images of `items`, in a child, one after another,
/// telling how far it has come; stopped by `stop`, when what was made is not
/// kept. The halves are written in a folder of their own in `work`, and are
/// gone when the result is let go.
pub fn split_all(items: &[Item], work: &Path, told: &mut dyn FnMut(Progress), stop: &AtomicBool) -> Result<Halved> {
    let place = place_in(work)?;
    let job = Job {
        paths: Vec::new(),
        items: items.to_vec(),
        place: place.path().to_owned(),
        language: crate::i18n::language().to_owned(),
    };
    let limits = Limits::for_file(largest(items.iter().map(|i| i.path.clone())), time_for(items.len()));
    let there = place.path().to_owned();
    let halves = in_child(SPLIT_TASK, &job, limits, told, stop, |told, stop| split_here(items, &there, told, stop))?;
    Ok(Halved { halves, _place: place })
}

#[cfg(test)]
mod tests;
