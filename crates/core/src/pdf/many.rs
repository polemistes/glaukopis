//! Many PDFs, one after another (record 0158): what each would come to made
//! smaller, what each holds, each made smaller or copied without what is
//! chosen. One file at a time, so that never two children read PDFs at
//! once: a child may take much memory for a large scan, and two of them
//! twice as much.
//!
//! A file that fails does not stop the rest: its failure is its answer. A
//! stop is looked at between two files, and a file at hand is stopped in
//! its child by the same stop; what was done before the stop is given as
//! done, and the file that was stopped is neither done nor failed.

use std::sync::atomic::{AtomicBool, Ordering};

/// What came of going through many, one after another: each answer by the
/// place of its item, in their order, and whether it was stopped before the
/// end.
#[derive(Debug)]
pub struct Gone<T, E> {
    pub each: Vec<(usize, Result<T, E>)>,
    pub stopped: bool,
}

/// Does `work` for each of `items` in turn, telling each answer to `told` as
/// it comes. Where `stop` is set before an item, nothing more is done; where
/// it is set while an item is worked on and that item fails, its failure is
/// the stop's and is left out. An item that was finished before the stop was
/// seen is kept, so that what was made then is not lost.
pub fn one_after_another<I, T, E>(
    items: &[I],
    stop: &AtomicBool,
    mut work: impl FnMut(usize, &I) -> Result<T, E>,
    mut told: impl FnMut(usize, &Result<T, E>),
) -> Gone<T, E> {
    let mut each = Vec::with_capacity(items.len());
    for (i, item) in items.iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Gone { each, stopped: true };
        }
        let answer = work(i, item);
        if answer.is_err() && stop.load(Ordering::Relaxed) {
            return Gone { each, stopped: true };
        }
        told(i, &answer);
        each.push((i, answer));
    }
    let stopped = stop.load(Ordering::Relaxed) && each.len() < items.len();
    Gone { each, stopped }
}

#[cfg(test)]
mod tests;
