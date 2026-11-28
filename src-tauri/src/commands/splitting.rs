//! Commands for the images of a stack split together (the plan of the pages
//! of a scan, stage 5): the fold of each of many images looked for, and each
//! of many images split in two, in a process of the core's own, one after
//! another, told by `ocr-progress` with a ticket and stopped by `ocr_stop`.
//! The halves are taken into the notebook as files it holds, each made from
//! the image it is half of. Mirrors `src/lib/api/splitting.ts`.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use glaukopis_core::i18n::tr;
use glaukopis_core::library::figures::batch::{self, Half, Item};
use glaukopis_core::library::figures::fold::Fold;
use glaukopis_core::library::figures::{self, Split};
use glaukopis_core::library::{FileView, attachments, files};
use glaukopis_core::ocr::Progress;

use super::viewer::blocking;
use super::work::{self, Work};
use crate::error::CommandResult;
use crate::state::AppState;

/// What was found of one image of a stack.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageFold {
    /// The image, by its hash.
    pub hash: String,
    /// How large it is, upright, as it is shown; none where it could not be looked into.
    pub width: Option<u32>,
    pub height: Option<u32>,
    /// Where its fold is, and how sure that is; none where it could not be looked into.
    pub fold: Option<Fold>,
}

/// Where the fold of each of the images, by their hashes, is: looked for one
/// after another in a process of its own. An image that is not in the store,
/// is a drawing, is too large or cannot be read is given with nothing found,
/// and ends nothing. Run on the threads for blocking work.
#[tauri::command]
pub async fn notebook_image_folds(
    app: AppHandle,
    hashes: Vec<String>,
    ticket: Option<String>,
) -> CommandResult<Vec<ImageFold>> {
    blocking(move || {
        let state = app.state::<AppState>();
        // The paths of those the store has, and where each of them stands among the answers.
        let (known, paths): (Vec<usize>, Vec<PathBuf>) = {
            let library = state.library();
            hashes.iter().enumerate().filter_map(|(i, h)| Some((i, library.stored_path(h)?))).unzip()
        };
        let looking = Work::begin(ticket);
        let mut tell = |progress: Progress| looking.tell(&app, work::OCR_PROGRESS, progress);
        let found = batch::find_folds(&paths, &state.data.work(), &mut tell, &looking.stop)?;
        let mut out: Vec<ImageFold> =
            hashes.into_iter().map(|hash| ImageFold { hash, width: None, height: None, fold: None }).collect();
        for (i, looked) in known.into_iter().zip(found) {
            if let Some(looked) = looked {
                out[i].width = Some(looked.width);
                out[i].height = Some(looked.height);
                out[i].fold = Some(looked.fold);
            }
        }
        Ok(out)
    })
    .await
}

/// An image to be split, and where its line stands.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageToSplit {
    pub hash: String,
    /// Where the line stands, as a fraction of the image's width.
    pub at: f64,
}

/// What came of an image that was to be split.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageSplit {
    /// The image, by its hash.
    pub hash: String,
    /// Its two halves, in the order they are to be read, as files the
    /// notebook holds; none where it could not be split, and is left as it is.
    pub halves: Option<[FileView; 2]>,
}

/// Splits each of the images, by their hashes, along its line, one after
/// another, in a process of its own: the left page first or the right, a
/// strip of `cut` of the width taken from each side of the line. The halves
/// are taken into the notebook as files it holds, each made from its image.
/// Nothing is kept where the work is stopped. Run on the threads for
/// blocking work.
#[tauri::command]
pub async fn notebook_split_images(
    app: AppHandle,
    images: Vec<ImageToSplit>,
    left_first: bool,
    cut: f64,
    ticket: Option<String>,
) -> CommandResult<Vec<ImageSplit>> {
    blocking(move || {
        let state = app.state::<AppState>();
        let (known, items) = {
            let library = state.library();
            let mut known = Vec::with_capacity(images.len());
            let mut items = Vec::with_capacity(images.len());
            for image in &images {
                let path = library.stored_path(&image.hash).ok_or_else(not_found)?;
                let name = library.file_view(&image.hash).ok_or_else(not_found)?.name;
                known.push((image.hash.clone(), name));
                items.push(Item { path, split: Split { at: image.at, left_first, cut } });
            }
            (known, items)
        };
        let splitting = Work::begin(ticket);
        let mut tell = |progress: Progress| splitting.tell(&app, work::OCR_PROGRESS, progress);
        let done = batch::split_all(&items, &state.data.work(), &mut tell, &splitting.stop)?;
        Ok(take_halves(&state, &known, &done.halves, left_first)?)
    })
    .await
}

fn not_found() -> glaukopis_core::Error {
    glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library"))
}

/// Copies the halves into the store and enters them as files the notebook
/// holds, each made from the image it is half of, the record written once.
/// A half is named after its image with *left* or *right*, by the side it
/// lay on.
fn take_halves(
    state: &AppState,
    known: &[(String, String)],
    halves: &[Option<[Half; 2]>],
    left_first: bool,
) -> glaukopis_core::Result<Vec<ImageSplit>> {
    let dir = state.library().dir().to_owned();
    let sides = if left_first {
        [tr!("core-pictures-left"), tr!("core-pictures-right")]
    } else {
        [tr!("core-pictures-right"), tr!("core-pictures-left")]
    };
    let mut taken = Vec::new();
    for ((hash, name), halves) in known.iter().zip(halves) {
        let Some(halves) = halves else { continue };
        for (half, side) in halves.iter().zip(&sides) {
            let named = figures::copy_name(name, side, &half.ending, |_| false);
            let stored = attachments::store_file(&dir, &half.file, &named)?;
            taken.push((files::Taken { stored, folders: Vec::new(), origin: named }, hash.clone()));
        }
    }
    let views = state.library().notebook_take_made(&taken)?;
    Ok(arranged(known, halves, views))
}

/// The halves given by the order asked for, with the image each is half of; none for an image left whole.
fn arranged(known: &[(String, String)], halves: &[Option<[Half; 2]>], views: Vec<FileView>) -> Vec<ImageSplit> {
    let mut views = views.into_iter();
    known
        .iter()
        .zip(halves)
        .map(|((hash, _), halves)| ImageSplit {
            hash: hash.clone(),
            halves: halves.as_ref().and_then(|_| Some([views.next()?, views.next()?])),
        })
        .collect()
}
