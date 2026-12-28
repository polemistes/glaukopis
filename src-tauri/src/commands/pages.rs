//! Commands for the pages of a document, which Glaukopis makes itself: made
//! and kept by a child of the core while they are shown
//! (`crates/core/src/pages/served.rs`). Mirrors `src/lib/api/pages.ts`.
//!
//! Pages are asked for while others are made, so all of it is done on the
//! threads for blocking work, and nothing of the application is held while the
//! child works: the library only while what the document cites is looked up.

use std::path::{Path, PathBuf};

use serde::Deserialize;
use serde_json::{Map, Value};
use tauri::ipc::Response;
use tauri::{AppHandle, Manager};

use glaukopis_core::document::bibliography;
use glaukopis_core::export::form::NearerSaid;
use glaukopis_core::library::fonts::{FontFile, of_library, take_in};
use glaukopis_core::library::profiles::{self, ProfileFile};
use glaukopis_core::pages::{
    self, AskedOf, Booklet, BookletTold, BoxOn, DesignShown, FontHas, Found, InStep, Lack, Laid, Laying, LettersLine,
    LookTold, Made, Nearest, PageDrawn, PageMap, PagesMade, Place, Scripts, Spot, Wanted,
};

use super::lean::{LeanDocument, Sent};
use super::viewer::blocking;
use crate::error::CommandResult;
use crate::state::AppState;

/// What was sent of the documents whose pages are shown.
static SENT: Sent = Sent::new();

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PagesRequest {
    /// Tells the pages from others that are shown at the same time.
    pub key: String,
    pub document: LeanDocument,
    /// The reference style by its id, and as the document holds it.
    pub style: String,
    #[serde(default)]
    pub style_xml: Option<String>,
    /// The design the document holds; the plain one where nothing is given.
    #[serde(default)]
    pub design: Option<Value>,
    /// What is said otherwise than its design for all its pages, each by its
    /// path, and each laid on what those before it came to.
    #[serde(default)]
    pub changes: Vec<Map<String, Value>>,
    /// What is said within elements of it, and of single places, and the designs of those that have a type of their own.
    #[serde(flatten)]
    pub nearer: NearerSaid,
    /// The files of the fonts that it carries, by their hashes.
    #[serde(default)]
    pub fonts: Vec<String>,
}

/// The files of fonts that a document carries, those of them that are on this computer.
fn carried(state: &AppState, fonts: &[String]) -> Vec<PathBuf> {
    let library = state.data.library();
    let mut files: Vec<PathBuf> =
        fonts.iter().filter_map(|hash| glaukopis_core::files::figures::file_of(&library, hash)).collect();
    files.sort();
    files
}

/// Makes the pages of a document, or has those made before for its key follow what has changed.
#[tauri::command]
pub async fn pages_make(app: AppHandle, request: PagesRequest) -> CommandResult<PagesMade> {
    blocking(move || {
        let state = app.state::<AppState>();
        let PagesRequest { key, document, style, style_xml, design, changes, nearer, fonts } = request;
        let (mut document, stop) = SENT.whole(&key, document)?;
        // The child finds its fonts while the document is readied for it.
        let dir = pages::begin(&state.data.work(), &key, &carried(&state, &fonts))?;
        bibliography::carry(&mut document, Some(&state.library()));
        let wanted = Wanted {
            document,
            design,
            changes,
            nearer,
            tools: state.tools(),
            resources: state.resources.clone(),
            style: state.styles.file_for(&style, style_xml.as_deref(), &dir)?,
            pictures: Some(state.data.library()),
        };
        Ok(pages::make(&dir, &wanted, &stop)?.0)
    })
    .await
}

/// The pages drawn, those asked for that there are.
#[tauri::command]
pub async fn pages_drawn(app: AppHandle, key: String, numbers: Vec<usize>) -> CommandResult<Vec<PageDrawn>> {
    blocking(move || Ok(pages::drawn(&app.state::<AppState>().data.work(), &key, &numbers)?)).await
}

/// What stands where on pages, of those asked for that there are.
#[tauri::command]
pub async fn pages_maps(app: AppHandle, key: String, numbers: Vec<usize>) -> CommandResult<Vec<PageMap>> {
    blocking(move || Ok(pages::maps(&app.state::<AppState>().data.work(), &key, &numbers)?)).await
}

/// Where a letter of the text stands: the first place at the page `from` or
/// after it, where it is printed more than once.
#[tauri::command]
pub async fn pages_find(app: AppHandle, key: String, spot: Spot, from: Option<usize>) -> CommandResult<Option<Found>> {
    blocking(move || Ok(pages::find(&app.state::<AppState>().data.work(), &key, &spot, from.unwrap_or(1))?)).await
}

/// Where the letters of a text stand, line after line, for the cursor to stand among them; of one that is the same on
/// every page, on the page asked for or the first after it that has it.
#[tauri::command]
pub async fn pages_letters(app: AppHandle, key: String, place: Place, page: usize) -> CommandResult<Vec<LettersLine>> {
    blocking(move || Ok(pages::letters(&app.state::<AppState>().data.work(), &key, &place, page)?)).await
}

/// The letter of the writer's text that is nearest a point of a page, in points from its top left corner.
#[tauri::command]
pub async fn pages_nearest(app: AppHandle, key: String, page: usize, x: f64, y: f64) -> CommandResult<Option<Nearest>> {
    blocking(move || Ok(pages::nearest(&app.state::<AppState>().data.work(), &key, page, (x, y))?)).await
}

/// Where the first letter would stand in a box of a page that has no text yet.
#[tauri::command]
pub async fn pages_first_in(
    app: AppHandle,
    key: String,
    page: usize,
    name: String,
) -> CommandResult<Option<LettersLine>> {
    blocking(move || Ok(pages::first_in(&app.state::<AppState>().data.work(), &key, page, &name)?)).await
}

/// How a text that stands on the pages is set, or a word of it, or how anything else is that can be taken, and where the design says it.
#[tauri::command]
pub async fn pages_look(app: AppHandle, key: String, asked: AskedOf) -> CommandResult<Option<LookTold>> {
    blocking(move || Ok(pages::look(&app.state::<AppState>().data.work(), &key, &asked)?)).await
}

/// The boxes that name an element or a picture by its id, on all pages, in the order in which it goes through them.
#[tauri::command]
pub async fn pages_boxes(app: AppHandle, key: String, id: String) -> CommandResult<Vec<BoxOn>> {
    blocking(move || Ok(pages::boxes(&app.state::<AppState>().data.work(), &key, &id)?)).await
}

/// What is to be said of the design for something to be done to a page, counted from 1, as the pages of a key were made
/// last: a page added, taken away or moved, another design for it, a design made of it. None where it cannot be done there.
#[tauri::command]
pub async fn pages_lay(app: AppHandle, key: String, page: usize, laying: Laying) -> CommandResult<Option<Laid>> {
    blocking(move || Ok(pages::lay(&app.state::<AppState>().data.work(), &key, page, &laying)?)).await
}

/// The designs of pages that the document of a key has, as its pages were made last, to be chosen for a page: each with
/// its boxes at a page at the right, to be drawn as a small page.
#[tauri::command]
pub async fn pages_designs(app: AppHandle, key: String) -> CommandResult<Vec<DesignShown>> {
    blocking(move || Ok(pages::designs(&app.state::<AppState>().data.work(), &key)?)).await
}

/// The scripts that the document of a key has letters of on its pages, as they were made last, with these, and all that a
/// font can be chosen for.
#[tauri::command]
pub async fn pages_scripts(app: AppHandle, key: String) -> CommandResult<Scripts> {
    blocking(move || Ok(pages::scripts(&app.state::<AppState>().data.work(), &key)?)).await
}

/// What each way of keeping two elements in step all through finds in them, by their ids, as the document of a key was
/// handed over last; none where either is not in it, or one stands under the other.
#[tauri::command]
pub async fn pages_in_step(app: AppHandle, key: String, a: String, b: String) -> CommandResult<Option<InStep>> {
    blocking(move || Ok(pages::in_step(&app.state::<AppState>().data.work(), &key, &a, &b)?)).await
}

/// What a family of fonts has that can be chosen: its weights and widths, whether it has an italic, and the features of
/// its letters. Nothing of one that is not there. `carried` are the files of fonts that the document carries, by their
/// hashes.
#[tauri::command]
pub async fn pages_font(app: AppHandle, family: String, carried: Vec<String>) -> CommandResult<Option<FontHas>> {
    blocking(move || Ok(pages::font_has(&family, &self::carried(&app.state::<AppState>(), &carried)))).await
}

/// The families of fonts that have every one of some letters, each with what is over and under it, of those there are and
/// of the files that the document carries.
#[tauri::command]
pub async fn pages_fonts_with(
    app: AppHandle,
    letters: Vec<String>,
    carried: Vec<String>,
) -> CommandResult<Vec<String>> {
    blocking(move || Ok(pages::font_families_with(&letters, &self::carried(&app.state::<AppState>(), &carried)))).await
}

/// The file of the letters of a family that pages can be set in, so bold, upright or italic, for a window that is to show
/// them; empty where it has not such. The window of a note alone has no state, and no document that carries any.
#[tauri::command]
pub async fn fonts_file(
    app: AppHandle,
    family: String,
    carried: Vec<String>,
    weight: u16,
    italic: bool,
) -> CommandResult<Response> {
    blocking(move || {
        let carried = app.try_state::<AppState>().map(|state| self::carried(&state, &carried)).unwrap_or_default();
        let bytes = pages::font_file(&family, &carried, weight, italic).and_then(|path| std::fs::read(path).ok());
        Ok(Response::new(bytes.unwrap_or_default()))
    })
    .await
}

/// Takes into the library the files of fonts of this computer that a document is set in and is to carry: those that
/// `FontUsed::files` names, and no other file. Gives those that were taken in, or were there.
#[tauri::command]
pub async fn fonts_carry(app: AppHandle, files: Vec<PathBuf>) -> CommandResult<Vec<FontFile>> {
    blocking(move || Ok(take_in(app.state::<AppState>().library_lock(), &files))).await
}

/// The files of fonts among those of the library, by their hashes: those a type of the writer's own names, for a
/// document that is given it to carry. What is not there is left out.
#[tauri::command]
pub async fn fonts_of_library(app: AppHandle, hashes: Vec<String>) -> CommandResult<Vec<FontFile>> {
    blocking(move || Ok(of_library(app.state::<AppState>().library_lock(), &hashes))).await
}

/// Takes a file into the library as the profile of a printing press, for a document to carry: what it says that it is,
/// or what is wrong with it where it is no profile of a press that prints in four inks.
#[tauri::command]
pub async fn press_profile_take_in(app: AppHandle, path: PathBuf) -> CommandResult<ProfileFile> {
    blocking(move || Ok(profiles::take_in(app.state::<AppState>().library_lock(), &path)?)).await
}

/// Writes the pages of a key as a PDF, as they were made last, made for what is asked: a screen where nothing is.
#[tauri::command]
pub async fn pages_pdf(app: AppHandle, key: String, path: String, made: Option<Made>) -> CommandResult<()> {
    let work = app.state::<AppState>().data.work();
    blocking(move || Ok(pages::pdf(&work, &key, Path::new(&path), &made.unwrap_or_default())?)).await
}

/// What is told of the pages of a key, as they were made last, laid as a booklet is asked.
#[tauri::command]
pub async fn pages_booklet(app: AppHandle, key: String, booklet: Booklet) -> CommandResult<BookletTold> {
    let work = app.state::<AppState>().data.work();
    blocking(move || Ok(pages::booklet(&work, &key, &booklet)?)).await
}

/// Sides of the sheets of a booklet drawn, of those asked for that there are: the front of the first sheet is 1, its back 2.
#[tauri::command]
pub async fn pages_booklet_drawn(
    app: AppHandle,
    key: String,
    booklet: Booklet,
    sides: Vec<usize>,
) -> CommandResult<Vec<PageDrawn>> {
    let work = app.state::<AppState>().data.work();
    blocking(move || Ok(pages::sides(&work, &key, &booklet, &sides)?)).await
}

/// What the pages of a key, as they were made last, lack to be printed on a press.
#[tauri::command]
pub async fn pages_lacks(app: AppHandle, key: String) -> CommandResult<Vec<Lack>> {
    let work = app.state::<AppState>().data.work();
    blocking(move || Ok(pages::lacks(&work, &key)?)).await
}

/// Lets go of the pages of a key, which are no longer shown.
#[tauri::command]
pub async fn pages_stop(app: AppHandle, key: String) -> CommandResult<()> {
    blocking(move || {
        SENT.done(&key);
        pages::stop(&app.state::<AppState>().data.work(), &key);
        Ok(())
    })
    .await
}

/// Shows the pages of a document of the window that asks in a window of
/// their own, told what it is to show (`src/lib/shell/windows/pages.ts`);
/// where that window is there already, it comes to the front.
#[cfg(desktop)]
#[tauri::command]
pub async fn pages_window(app: AppHandle, window: tauri::WebviewWindow, shown: Value) -> CommandResult<()> {
    blocking(move || {
        let made = serde_json::json!({ "of": window.label(), "shown": shown });
        crate::application::make_pages_window(&app, &window, &made)
            .map_err(|error| glaukopis_core::Error::invalid(error.to_string()).into())
    })
    .await
}
