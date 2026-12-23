//! Commands for the images of a stack worked on together (the plan of the
//! pages of a scan, stages 5, 7 and 8): how crooked each of many images lies
//! and where its fold is, each of many images split in two and straightened,
//! and many images given one edit, in a process of the core's own, one after
//! another, told by `ocr-progress` with a ticket and stopped by `ocr_stop`.
//! What is made is taken into the notebook as files it holds, each made from
//! the image it is made of. Mirrors `src/lib/api/splitting.ts`.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use glaukopis_core::files::figures::fold::Fold;
use glaukopis_core::files::figures::{self, Edit, Split};
use glaukopis_core::files::{self, attachments};
use glaukopis_core::i18n::tr;
use glaukopis_core::images::batch::{self, Item, Made};
use glaukopis_core::library::FileView;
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
    /// Where its fold is, once it is straightened, and how sure that is; none where it could not be looked into.
    pub fold: Option<Fold>,
    /// The turn that straightens it, in tenths of a degree clockwise, where lines of text were found
    /// to lie crooked; 0 where none were, or it could not be looked into.
    pub angle: i16,
}

/// How crooked each of the images, by their hashes, lies and where its fold
/// is, in the image straightened by that: looked for one after another in a
/// process of its own. An image that is not in the store,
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
        let mut out: Vec<ImageFold> = hashes
            .into_iter()
            .map(|hash| ImageFold { hash, width: None, height: None, fold: None, angle: 0 })
            .collect();
        for (i, looked) in known.into_iter().zip(found) {
            if let Some(looked) = looked {
                out[i].width = Some(looked.width);
                out[i].height = Some(looked.height);
                out[i].fold = Some(looked.fold);
                out[i].angle = looked.angle;
            }
        }
        Ok(out)
    })
    .await
}

/// An image to be split, and where its line stands; or to be straightened alone.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageToSplit {
    pub hash: String,
    /// Where the line stands, as a fraction of the image's width, once it is straightened; none
    /// where it is not to be split.
    pub at: Option<f64>,
    /// The turn that straightens it, in tenths of a degree clockwise; 0 for none.
    #[serde(default)]
    pub angle: i16,
}

/// What came of an image that was to be split or straightened.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageSplit {
    /// The image, by its hash.
    pub hash: String,
    /// Its two halves, in the order they are to be read, as files the
    /// notebook holds; none where it could not be split, or was not to be.
    pub halves: Option<[FileView; 2]>,
    /// Where it was not split but straightened: the image straightened, as a file the notebook holds.
    pub straightened: Option<FileView>,
}

/// Splits each of the images, by their hashes, along its line, one after
/// another, in a process of its own, each after the turn that straightens it:
/// the left page first or the right, a strip of `cut` of the width taken from
/// each side of the line. An image given no line is not split, and is made
/// again straightened where it has an angle. What is made is taken into the
/// notebook as files it holds, each made from its image. Nothing is kept
/// where the work is stopped. Run on the threads for blocking work.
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
                let edit = Edit { angle: image.angle, ..Edit::default() };
                items.push(match image.at {
                    Some(at) => Item::splitting(path, edit, Split { at, left_first, cut }),
                    None => Item::editing(path, edit),
                });
            }
            (known, items)
        };
        let splitting = Work::begin(ticket);
        let mut tell = |progress: Progress| splitting.tell(&app, work::OCR_PROGRESS, progress);
        let done = batch::edit_all(&items, &state.data.work(), &mut tell, &splitting.stop)?;
        let sides = if left_first {
            [tr!("core-pictures-left"), tr!("core-pictures-right")]
        } else {
            [tr!("core-pictures-right"), tr!("core-pictures-left")]
        };
        let words: Vec<Vec<String>> = items
            .iter()
            .map(|i| if i.split.is_some() { sides.to_vec() } else { vec![tr!("core-pictures-edited")] })
            .collect();
        let taken = take_made(&state, &known, &done.made, &words)?;
        Ok(known
            .into_iter()
            .zip(taken)
            .map(|((hash, _), files)| {
                let mut files = files.unwrap_or_default().into_iter();
                match (files.next(), files.next()) {
                    (Some(first), Some(second)) => {
                        ImageSplit { hash, halves: Some([first, second]), straightened: None }
                    }
                    (Some(one), None) => ImageSplit { hash, halves: None, straightened: Some(one) },
                    _ => ImageSplit { hash, halves: None, straightened: None },
                }
            })
            .collect())
    })
    .await
}

/// What came of an image that was given an edit.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImageEdited {
    /// The image, by its hash.
    pub hash: String,
    /// The image edited, as a file the notebook holds; none where it could not be edited (a
    /// drawing, one that cannot be read, one that is too large) and is left as it is.
    pub file: Option<FileView>,
}

/// Gives each of the images, by their hashes, the same edit, one after
/// another, in a process of its own (the plan of the pages of a scan, stage
/// 8): the turns and flips, the slight turn, the crop in each image's own
/// frame and the colours; no split. What is made is taken into the notebook
/// as files it holds, each made from its image. Nothing is kept where the
/// work is stopped. Run on the threads for blocking work.
#[tauri::command]
pub async fn notebook_edit_images(
    app: AppHandle,
    hashes: Vec<String>,
    edit: Edit,
    ticket: Option<String>,
) -> CommandResult<Vec<ImageEdited>> {
    blocking(move || {
        let state = app.state::<AppState>();
        let (known, items) = {
            let library = state.library();
            let mut known = Vec::with_capacity(hashes.len());
            let mut items = Vec::with_capacity(hashes.len());
            for hash in &hashes {
                let path = library.stored_path(hash).ok_or_else(not_found)?;
                let name = library.file_view(hash).ok_or_else(not_found)?.name;
                known.push((hash.clone(), name));
                items.push(Item::editing(path, edit.clone()));
            }
            (known, items)
        };
        let editing = Work::begin(ticket);
        let mut tell = |progress: Progress| editing.tell(&app, work::OCR_PROGRESS, progress);
        let done = batch::edit_all(&items, &state.data.work(), &mut tell, &editing.stop)?;
        let words = vec![vec![tr!("core-pictures-edited")]; items.len()];
        let taken = take_made(&state, &known, &done.made, &words)?;
        Ok(known
            .into_iter()
            .zip(taken)
            .map(|((hash, _), files)| ImageEdited { hash, file: files.and_then(|f| f.into_iter().next()) })
            .collect())
    })
    .await
}

fn not_found() -> glaukopis_core::Error {
    glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library"))
}

/// Copies what was made into the store and enters it as files the notebook
/// holds, each made from the image it was made of, the record written once.
/// A file is named after its image with the word given for it, which for a
/// half is the side it lay on. Gives for each image its files, in order, or
/// none where nothing was made of it.
fn take_made(
    state: &AppState,
    known: &[(String, String)],
    made: &[Option<Vec<Made>>],
    words: &[Vec<String>],
) -> glaukopis_core::Result<Vec<Option<Vec<FileView>>>> {
    let dir = state.library().dir().to_owned();
    let mut taken = Vec::new();
    for (((hash, name), made), words) in known.iter().zip(made).zip(words) {
        let Some(made) = made else { continue };
        for (one, word) in made.iter().zip(words) {
            let named = figures::copy_name(name, word, &one.ending, |_| false);
            let stored = attachments::store_file(&dir, &one.file, &named)?;
            taken.push((files::Taken { stored, folders: Vec::new(), origin: named }, hash.clone()));
        }
    }
    let mut views = state.library().notebook_take_made(&taken)?.into_iter();
    Ok(made.iter().map(|made| made.as_ref().map(|made| views.by_ref().take(made.len()).collect())).collect())
}
