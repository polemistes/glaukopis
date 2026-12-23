//! The work that is done in a process of its own, all of it, by name. How it is
//! done so, within what time and memory, is in `isolated.rs`, which knows none
//! of it.

use std::ffi::OsString;

use crate::isolated::{self, Task, answer};

/// The tasks a child can do, by name.
fn task(name: &str) -> Option<Task> {
    match name {
        "pdf-layer" => Some(|input| answer(&crate::ocr::layer::read_here(input)?)),
        "pdf-facts" => Some(|input| answer(&crate::import::pdf::read_here(input))),
        // The look at a PDF, and the work on its pages (`ocr/child.rs`).
        "pdf-look" => Some(crate::ocr::child::look_task),
        "pdf-job" => Some(crate::ocr::child::work_task),
        // A PDF kept open while its pages are drawn to be shown (`ocr/server.rs`).
        "pdf-serve" => Some(crate::ocr::child::serve_task),
        // The sections of OneNote, read for the notebook (`import/notes/onenote.rs`).
        crate::import::notes::ONENOTE_TASK => Some(crate::import::notes::onenote_task),
        // The images of a PDF made smaller (`pdf/smaller.rs`).
        crate::pdf::smaller::TASK => Some(crate::pdf::smaller::task),
        // What a PDF holds, and a copy of it without what is chosen (`pdf/without.rs`).
        crate::pdf::without::TASK => Some(crate::pdf::without::task),
        // The pages of a PDF made pictures (`pdf/pages.rs`).
        crate::pdf::pages::TASK => Some(crate::pdf::pages::task),
        // The folds and angles of many images looked for, and many images edited and split (`library/figures/batch.rs`).
        crate::library::figures::batch::FOLDS_TASK => Some(crate::library::figures::batch::folds_task),
        crate::library::figures::batch::EDIT_TASK => Some(crate::library::figures::batch::edit_task),
        // The pages of a document made and kept for the window (`pages/served.rs`).
        crate::pages::TASK => Some(crate::pages::serve_task),
        _ => None,
    }
}

/// Does a task, where the program was started for one: `program FLAG task
/// input output` ([`isolated::FLAG`]). Gives the code to end the program with;
/// nothing where it was started for anything else.
pub fn serve(args: &[OsString]) -> Option<i32> {
    isolated::serve(args, task)
}
