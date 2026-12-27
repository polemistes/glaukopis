//! Commands for the notebook (`glaukopis_core::notebook`): its document,
//! which passes as bytes as a project's does, and the files its notes hold,
//! which are in the library's store (`library/notebook.rs`). Mirrors
//! `src/lib/api/notebook.ts`.

use std::collections::HashSet;
use std::path::PathBuf;
use std::sync::PoisonError;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use base64::Engine;
use base64::engine::general_purpose::STANDARD as B64;
use serde::{Deserialize, Serialize};
use tauri::ipc::{Request, Response};
use tauri::{AppHandle, Emitter, EventTarget, Manager, State, WebviewWindow};

use glaukopis_core::files::figures::Keep;
use glaukopis_core::files::{self, attachments};
use glaukopis_core::i18n::tr;
use glaukopis_core::library::{FileView, Library};
#[cfg(desktop)]
use glaukopis_core::notebook::firefox;
use glaukopis_core::notebook::inbox::{self, Stamp};
use glaukopis_core::notebook::into_document;
use glaukopis_core::notebook::smaller::Setting as Smaller;
use glaukopis_core::notebook::{self, Facts, Summary};
use glaukopis_core::ocr::Progress;
use glaukopis_core::pdf::pages;

use super::projects::{put_part, with_head};
use super::viewer::blocking;
use super::work::{self, Work};
use crate::error::CommandResult;
use crate::state::AppState;

/// A file taken into the notebook, and what it says of itself.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NotebookFile {
    /// The file as the store keeps it.
    pub file: FileView,
    /// Of an image, the file a figure shows of it: itself, or a copy made to
    /// be shown. None for a file that is no image a figure can show.
    pub shown: Option<FileView>,
    /// What it says of itself: when the file was last changed, as the
    /// library writes times (none for what was pasted or handed over); of a
    /// photograph when it was taken, as it says itself, of no time zone, and
    /// where, with what camera and which way it was held; of an image its
    /// size in pixels.
    #[serde(flatten)]
    pub facts: Facts,
}

/// Files taken into the notebook, and what could not be, a line each.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TakenFiles {
    pub files: Vec<NotebookFile>,
    pub problems: Vec<String>,
}

/// The event by which a change to the notebook is passed to the other windows.
pub const NOTEBOOK_UPDATE: &str = "notebook-update";
/// The same of the tree of Snippets.
pub const SNIPPETS_UPDATE: &str = "snippets-update";

/// A change to the notebook, as one window wrote it, for the others: the
/// update of its document, in base64.
#[derive(Debug, Clone, Serialize)]
pub struct NotebookUpdate {
    pub update: String,
}

fn not_found() -> glaukopis_core::Error {
    glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library"))
}

/// The file a figure shows of an image the notebook holds; none where it
/// cannot be told, which is said in the log and does not stop the rest. A
/// copy made to be shown is kept as `keep` says, the writer's setting for
/// what Glaukopis makes of an image; the file that came is kept as it came.
fn shown(library: &mut Library, hash: &str, keep: Keep) -> Option<FileView> {
    library.notebook_shown_as(hash, keep).unwrap_or_else(|error| {
        tracing::warn!(%error, hash, "what a figure shows of a file of the notebook could not be made");
        None
    })
}

/// What a picture taken in from what the page or the inbox held says of
/// itself, read from the copy the store keeps: its size, and what its Exif
/// says where it kept any. Of its time nothing: the copy's is when it was
/// made.
fn kept_facts(dir: &std::path::Path, file: &FileView) -> Facts {
    let Ok(path) = attachments::absolute(dir, &file.path) else { return Facts::default() };
    Facts { time: None, ..notebook::facts_of(&path, &file.path) }
}

/// The notebook as it is on disk, as bytes: its state, empty where there is
/// none, and the changes after it. Each part has its length before it, and
/// the changes their number.
#[tauri::command(async)]
pub fn notebook_load(state: State<'_, AppState>) -> CommandResult<Response> {
    loaded_bytes(&state.notebook)
}

/// The tree of Snippets as it is on disk, as `notebook_load` gives the notebook.
#[tauri::command(async)]
pub fn snippets_load(state: State<'_, AppState>) -> CommandResult<Response> {
    loaded_bytes(&state.snippets)
}

/// A document kept as the notebook is, as bytes: its state, empty where
/// there is none, and the changes after it.
fn loaded_bytes(notebook: &notebook::Notebook) -> CommandResult<Response> {
    let loaded = notebook.load()?;
    let size = loaded.state.as_ref().map_or(0, Vec::len) + loaded.updates.iter().map(Vec::len).sum::<usize>();
    let mut out = Vec::with_capacity(size + 4 * (loaded.updates.len() + 2));
    put_part(&mut out, loaded.state.as_deref().unwrap_or_default());
    out.extend_from_slice(&(loaded.updates.len() as u32).to_le_bytes());
    for update in &loaded.updates {
        put_part(&mut out, update);
    }
    Ok(Response::new(out))
}

#[derive(Deserialize)]
struct AppendHead {
    time: Option<i64>,
}

/// Adds a change to the notebook's log, written at `time` in milliseconds
/// since 1970 (now, where it is not said); the change is the bytes of the
/// request after what it says of itself. It is passed to every other
/// window, as a change to a project is: the notebook open in two windows is
/// one document.
#[tauri::command(async)]
pub fn notebook_append(window: WebviewWindow, state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    append_to(&window, &state.notebook, NOTEBOOK_UPDATE, &request)
}

/// Adds a change to the log of the tree of Snippets, as `notebook_append`
/// does to the notebook's.
#[tauri::command(async)]
pub fn snippets_append(window: WebviewWindow, state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    append_to(&window, &state.snippets, SNIPPETS_UPDATE, &request)
}

/// Adds a change to a document kept as the notebook is, and passes it to
/// the other windows by `event` and to the writer's other computers.
fn append_to(
    window: &WebviewWindow,
    notebook: &notebook::Notebook,
    event: &str,
    request: &Request<'_>,
) -> CommandResult<()> {
    let (head, update) = with_head::<AppendHead>(request)?;
    let time = head.time.unwrap_or_else(glaukopis_core::projects::history::now_ms);
    notebook.append(&update, time)?;
    if update.is_empty() {
        return Ok(());
    }
    let from = window.label().to_owned();
    let passed = NotebookUpdate { update: B64.encode(&update) };
    let others = |target: &EventTarget| matches!(target, EventTarget::WebviewWindow { label } if *label != from);
    if let Err(error) = window.emit_filter(event, passed, others) {
        tracing::warn!(%error, "a change to the notebook was not passed to the other windows");
    }
    // And, in a moment, to the writer's other computers.
    super::sync::touched(window.app_handle());
    Ok(())
}

#[derive(Deserialize)]
struct SaveHead {
    #[serde(default)]
    summary: Summary,
}

/// Saves the notebook's whole state, which is the bytes of the request
/// after what it says of itself, and empties its log.
#[tauri::command(async)]
pub fn notebook_save_state(state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    let (head, document) = with_head::<SaveHead>(&request)?;
    Ok(state.notebook.save_state(&document, &head.summary)?)
}

/// Saves the whole state of the tree of Snippets, as `notebook_save_state`
/// does the notebook's.
#[tauri::command(async)]
pub fn snippets_save_state(state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    let (head, document) = with_head::<SaveHead>(&request)?;
    Ok(state.snippets.save_state(&document, &head.summary)?)
}

/// Keeps the notebook's folder as it is on disk, once, before its notes of
/// the old shape are first brought to the shape of snippets
/// (`Notebook::keep_before_snippets`); gives whether it was kept now. It
/// copies the whole document, and so waits for no worker of the runtime.
#[tauri::command]
pub async fn notebook_keep_before(app: AppHandle) -> CommandResult<bool> {
    blocking(move || Ok(app.state::<AppState>().notebook.keep_before_snippets()?)).await
}

/// Takes files of this computer into the notebook, and every file in the
/// folders among them: each is copied into the store with the library
/// free, and entered after as a file the notebook holds, with what it says
/// of itself, read from the file where it lies (which copying does not
/// change). A file the store has already is that file. Run on the threads
/// for blocking work: many files take long.
#[tauri::command]
pub async fn notebook_take_files(app: AppHandle, paths: Vec<String>) -> CommandResult<TakenFiles> {
    blocking(move || {
        let state = app.state::<AppState>();
        let dir = state.library().dir().to_owned();
        let keep = state.snippet_images();
        let paths: Vec<PathBuf> = paths.into_iter().map(PathBuf::from).collect();
        let (taken, problems) = files::store_paths(&dir, &paths, false, &mut |_, _, _| {}, &AtomicBool::new(false));
        let facts: Vec<notebook::Facts> =
            taken.iter().map(|t| notebook::facts(std::path::Path::new(&t.origin))).collect();
        let mut library = state.library();
        library.notebook_take(&taken)?;
        let mut out = Vec::with_capacity(taken.len());
        for (t, facts) in taken.iter().zip(facts) {
            let Some(hash) = attachments::hash_of_path(&t.stored) else { continue };
            let Some(file) = library.file_view(hash) else { continue };
            let shown = shown(&mut library, hash, keep);
            out.push(NotebookFile { file, shown, facts });
        }
        Ok(TakenFiles { files: out, problems })
    })
    .await
}

/// A page of a PDF taken into the notebook as a picture.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfPage {
    /// The page, counted from one in the file.
    pub number: usize,
    /// The number it has in print, where the file says one; none where it
    /// does not, and the page is known by its count.
    pub label: Option<String>,
    /// The picture, as `notebook_take_files` gives a file taken in.
    pub taken: NotebookFile,
    /// Whether the picture is the one the page is made of, as it is, and not
    /// the page drawn.
    pub own: bool,
    /// The words the page has already, a line to each: those of a searchable
    /// scan or of a page of text, which read as words. None where it has none.
    pub words: Option<String>,
}

/// The pages of a PDF taken into the notebook as pictures, in their order.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PdfPages {
    pub pages: Vec<PdfPage>,
    /// The pages, counted from one, that could not be drawn and are not among those made.
    pub left_out: Vec<usize>,
}

/// Makes the pages of a PDF of the library pictures, in a process of its own
/// (`glaukopis_core::pdf::pages`), and takes them into the notebook as
/// `notebook_take_files` takes files: each page that is a scan as the image
/// it is, any other drawn at the dots asked for. Nothing is kept where the
/// work is stopped by `ocr_stop` with its ticket. Tells how far it has come
/// as a reading does. Run on the threads for blocking work.
#[tauri::command]
pub async fn notebook_pdf_pages(
    app: AppHandle,
    hash: String,
    settings: pages::Settings,
    ticket: Option<String>,
) -> CommandResult<PdfPages> {
    blocking(move || {
        let state = app.state::<AppState>();
        let path = super::files::pdf_path(&state, &hash)?;
        let making = Work::begin(ticket);
        let mut tell = |progress: Progress| making.tell(&app, work::OCR_PROGRESS, progress);
        let tools = state.tools();
        let made = pages::make(&path, &settings, tools.pdftoppm.as_ref(), &state.data.work(), &mut tell, &making.stop)?;
        Ok(take_pages(&state, &made.made)?)
    })
    .await
}

/// Copies the pictures of the pages into the store and enters them as files
/// the notebook holds, each with what it says of itself read from where it
/// lies, and what a figure shows of it. A page taken in is the notebook's:
/// where the pictures lie is not the store.
fn take_pages(state: &AppState, made: &pages::Made) -> glaukopis_core::Result<PdfPages> {
    let dir = state.library().dir().to_owned();
    let keep = state.snippet_images();
    let mut taken = Vec::with_capacity(made.pages.len());
    let mut facts = Vec::with_capacity(made.pages.len());
    for page in &made.pages {
        // Read where it lies: the copy would lose what it says of itself.
        facts.push(Facts { time: None, ..notebook::facts_of(&page.file, &page.name) });
        let stored = attachments::store_file(&dir, &page.file, &page.name)?;
        taken.push(files::Taken { stored, folders: Vec::new(), origin: page.name.clone() });
    }
    let mut library = state.library();
    library.notebook_take(&taken)?;
    let mut out = Vec::with_capacity(taken.len());
    for ((page, taken), facts) in made.pages.iter().zip(&taken).zip(facts) {
        let hash = attachments::hash_of_path(&taken.stored).ok_or_else(not_found)?;
        let file = library.file_view(hash).ok_or_else(not_found)?;
        let shown = shown(&mut library, hash, keep);
        out.push(PdfPage {
            number: page.number,
            label: page.label.clone(),
            taken: NotebookFile { file, shown, facts },
            own: page.own,
            words: page.words.clone(),
        });
    }
    Ok(PdfPages { pages: out, left_out: made.left_out.clone() })
}

/// Takes a picture into the notebook from what the page holds, in base64:
/// one pasted, or a part the page cut out of a file it shows. It is made
/// what a figure shows first, as the library makes a picture pasted. A part
/// cut out comes with `keep`, the setting `snippetImages` as the page holds
/// it, which says how it is kept; a picture pasted comes without, and is
/// kept as it came.
#[tauri::command(async)]
pub fn notebook_take_image(
    state: State<'_, AppState>,
    name: String,
    content: String,
    keep: Option<serde_json::Value>,
) -> CommandResult<NotebookFile> {
    let bytes =
        B64.decode(content.trim()).map_err(|_| glaukopis_core::Error::invalid(tr!("core-pictures-not-whole")))?;
    let keep = keep.as_ref().map_or(Keep::AsCame, Keep::of_setting);
    let mut library = state.library();
    let file = library.notebook_take_image_as(&name, &bytes, keep)?;
    let shown = shown(&mut library, &file.hash, keep);
    let facts = kept_facts(library.dir(), &file);
    Ok(NotebookFile { file, shown, facts })
}

/// Puts a piece of a file the page holds at the end of what was sent before
/// under the same ticket, the piece in base64 (stage 3 of
/// `docs/plans/an-app-for-android.md`): on Android a call reaches Rust as
/// one string of JSON, so a file is sent in pieces, and never whole.
#[tauri::command(async)]
pub fn notebook_take_piece(
    state: State<'_, AppState>,
    ticket: String,
    name: String,
    content: String,
) -> CommandResult<()> {
    let bytes =
        B64.decode(content.trim()).map_err(|_| glaukopis_core::Error::invalid(tr!("core-pictures-not-whole")))?;
    state.pieces.add(&ticket, &name, &bytes)?;
    Ok(())
}

/// Throws away what was sent under a ticket: the page gave the file up.
#[tauri::command(async)]
pub fn notebook_take_dropped(state: State<'_, AppState>, ticket: String) -> CommandResult<()> {
    Ok(state.pieces.drop(&ticket)?)
}

/// The name of this device, as a snippet collected on it says where it was
/// collected: its name among the writer's devices where it has joined a
/// home, else what the system calls it. Read by the page once.
#[tauri::command(async)]
pub fn notebook_device(state: State<'_, AppState>) -> String {
    glaukopis_core::sync::device_of(&state.data)
}

/// A file of the store by its hash, whether the library lists it or the notebook holds it alone.
#[tauri::command(async)]
pub fn notebook_file(state: State<'_, AppState>, hash: String) -> CommandResult<FileView> {
    Ok(state.library().file_view(&hash).ok_or_else(not_found)?)
}

/// Says that notes hold these files of the store.
#[tauri::command(async)]
pub fn notebook_hold(state: State<'_, AppState>, hashes: Vec<String>) -> CommandResult<()> {
    Ok(state.library().notebook_hold(&hashes)?)
}

/// Puts a file the notebook holds among the library's files, with where it came from.
#[tauri::command(async)]
pub fn notebook_to_library(
    state: State<'_, AppState>,
    hash: String,
    origin: Option<String>,
) -> CommandResult<FileView> {
    Ok(state.library().to_library(&hash, origin.as_deref())?)
}

/// Says which files the notes hold, when the notebook has been read for the
/// first time in this run: what the notebook held alone and no note holds
/// leaves the store. The files the notebook said it held when it was last
/// saved are held as well, so that a page that read less than there is
/// removes nothing a saved note holds. Done once in a run; asked again, it
/// does nothing. Gives how many files left the store. Only the files that
/// were the notebook's when the run began are judged: the page does not
/// wait for the sweep, and what is taken out of the inbox or put into a
/// note before it comes to the library is in no list the page read.
#[tauri::command(async)]
pub fn notebook_sweep(state: State<'_, AppState>, held: Vec<String>) -> CommandResult<usize> {
    Ok(sweep(&state, &held)?)
}

/// What `notebook_sweep` does. Nothing is swept in a run where the notebook
/// was refused at its last exchange with the writer's other devices (a
/// later form, too large, not readable here), whether that was so when the
/// run began or is so now: such a device lacks notes that others wrote, and
/// would take out the files they hold. Both are asked: a refusal that has
/// just ended has brought those notes to the disk, and the page that asks
/// may have read the notebook before they came.
pub(crate) fn sweep(state: &AppState, held: &[String]) -> glaukopis_core::Result<usize> {
    if state.notebook_swept.swap(true, Ordering::SeqCst) {
        return Ok(0);
    }
    // The library is held from before the refusal is looked at until the
    // sweep is done. A round that finds the notebook refused says so
    // before it comes to the library: so either it has said it by now, or
    // it writes nothing to the library until the sweep has ended.
    let mut library = state.library();
    if state.notebook_refused || glaukopis_core::sync::notebook_refused(&state.data) {
        tracing::info!(
            "the notebook was refused when it was last exchanged: no file is swept out of the store in this run"
        );
        return Ok(0);
    }
    // What the notebook held when it was last saved, and the tree of Snippets made of it.
    let saved = state.notebook.held();
    let tree = state.snippets.held();
    let held: HashSet<&str> = held.iter().chain(&saved).chain(&tree).map(String::as_str).collect();
    // Of the files that were the notebook's when the run began, and that
    // no note was given since: what a note was given in this run before the
    // sweep is in no list the page read (`Library::notebook_sweep_of_run`).
    let swept = library.notebook_sweep_of_run(&held);
    if swept.is_err() {
        // What failed may be asked again.
        state.notebook_swept.store(false, Ordering::SeqCst);
    }
    swept
}

/// Says which files the notes hold now, where that has changed and the
/// whole notebook is not saved (`Notebook::say_held`): what the sweep of
/// the next run and the synchronization judge by is true while a page has
/// the notebook open.
#[tauri::command(async)]
pub fn notebook_say_held(state: State<'_, AppState>, files: Vec<String>) -> CommandResult<()> {
    Ok(state.notebook.say_held(&files)?)
}

/// Says which files the snippets of the tree hold now, as
/// `notebook_say_held` says it of the notebook's notes.
#[tauri::command(async)]
pub fn snippets_say_held(state: State<'_, AppState>, files: Vec<String>) -> CommandResult<()> {
    Ok(state.snippets.say_held(&files)?)
}

// ---- what the plugin for Firefox hands over ----

/// A thing the plugin for Firefox handed to the helper, a note written in a
/// window of its own, or what another app handed over on a phone, as it is
/// taken out of the notebook's inbox: where it came from, what it is, its
/// picture taken into the store where it has one, and of a note its text and
/// the files it holds, and of a thing shared the files it holds, taken into
/// the store.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InboxItem {
    /// Its name in the inbox: by it the page knows which note a thing became.
    pub id: String,
    pub kind: inbox::Kind,
    pub url: String,
    pub title: String,
    pub when: String,
    pub text: String,
    pub html: String,
    pub alt: String,
    pub image: Option<NotebookFile>,
    /// Of a note, its text as ProseMirror's JSON of the body schema; null for the rest.
    pub doc: serde_json::Value,
    /// Of a note or of a thing shared, the files it holds, in the order it
    /// names them; each by the hash the store keeps it by, which is the hash
    /// the thing names it by. A file that could not be taken in is left out,
    /// and logged.
    pub files: Vec<NotebookFile>,
    /// What the plugin said of the page: what its head says, and of a
    /// selection or an image what it found. Empty for the rest.
    pub meta: inbox::Meta,
    /// Of a part of a page cut as a picture, the name of the area it was
    /// cut by, the same for every cut of it; empty for the rest.
    pub series: String,
    /// Of a page whole, its texts and its images in their order, each
    /// image's picture taken into the store. An image whose picture could
    /// not be taken in has none, and is logged.
    pub parts: Vec<TakenPart>,
    /// Of a thing collected on another device, that device by its name; empty for the rest.
    pub device: String,
    /// Of a thing shared on a phone, the app it was shared from, where Android said it.
    pub app: String,
    /// Of a part of the screen, the windows that showed in it, the one in
    /// front first, where the system said them; empty for the rest.
    pub windows: Vec<inbox::ScreenWindow>,
}

/// A part of a page whole, as it is taken out of the inbox: a text, or an
/// image with its picture taken into the store as a picture of a note.
#[derive(Debug, Serialize)]
pub struct TakenPart {
    pub kind: inbox::PartKind,
    /// Of a text, the heading it stands under; of an image, the name of its file on the page.
    pub name: String,
    pub text: String,
    pub html: String,
    pub alt: String,
    pub caption: String,
    /// Of an image, its own address.
    pub src: String,
    pub image: Option<NotebookFile>,
}

/// The event by which one window is told that something lies in the inbox.
pub const NOTEBOOK_INBOX: &str = "notebook-inbox";

/// The name a picture handed over is taken in by, where it has none.
const PICTURE_NAME: &str = "image.png";

/// Why a thing of the inbox was not given.
#[derive(Debug)]
pub(crate) enum NotGiven {
    /// It cannot be read, or its picture is none that can be taken: it is set aside.
    Unreadable(glaukopis_core::Error),
    /// The store could not keep a file of it, as where the disk is full: it stays for the next time.
    NotKept(glaukopis_core::Error),
}

impl From<glaukopis_core::Error> for NotGiven {
    fn from(error: glaukopis_core::Error) -> Self {
        NotGiven::Unreadable(error)
    }
}

/// What the store answered as it was given a picture: where the disk refused it, the picture is as good as it was.
fn of_the_store(error: glaukopis_core::Error) -> NotGiven {
    if error.kind() == "io" { NotGiven::NotKept(error) } else { NotGiven::Unreadable(error) }
}

/// Reads one thing of the inbox, which stays there: its picture, where it
/// has one, is taken into the store as a picture of a note.
pub(crate) fn take(state: &AppState, id: &str) -> Result<InboxItem, NotGiven> {
    let (collected, picture) = state.inbox.read(id)?;
    // A part of the screen lies as a note's files do, and is taken in as a
    // part of a page is: its picture the thing's image.
    let picture = match (picture, collected.kind, collected.files.first()) {
        (None, inbox::Kind::Screen, Some(file)) => {
            let path = state.inbox.file_of(id, &file.hash)?;
            Some(std::fs::read(&path).map_err(|e| glaukopis_core::Error::io(tr!("io-reading", path = &path), e))?)
        }
        (picture, _, _) => picture,
    };
    // What the plugin cut out is kept as the writer's settings say, which no window is asked for.
    let keep = state.snippet_images();
    let image = match picture {
        Some(bytes) => {
            // A part of the screen is named by its one file.
            let held = collected.files.first().filter(|_| collected.kind == inbox::Kind::Screen);
            let name = match held {
                Some(file) if !file.name.trim().is_empty() => file.name.as_str(),
                _ if collected.name.trim().is_empty() => PICTURE_NAME,
                _ => collected.name.as_str(),
            };
            let mut library = state.library();
            let file = library.notebook_take_image_as(name, &bytes, keep).map_err(of_the_store)?;
            let shown = shown(&mut library, &file.hash, keep);
            let facts = kept_facts(library.dir(), &file);
            Some(NotebookFile { file, shown, facts })
        }
        None => None,
    };
    // Of a thing shared the file's own time is not said: the copy's time is
    // when it was shared, which the note says, and nothing of the file.
    // A photograph of it is made smaller where the phone's setting says so: what is shared is kept with
    // no page running, which has nothing to make it smaller with, so the core does it, here, for the
    // door's writing into the document and for the page that takes it out of the inbox alike.
    let files = match collected.kind {
        inbox::Kind::Note => held(state, id, &collected.files, true, None)?,
        inbox::Kind::Shared | inbox::Kind::Camera => {
            held(state, id, &collected.files, false, state.phone_photographs())?
        }
        _ => Vec::new(),
    };
    let inbox::Collected {
        kind,
        url,
        title,
        when,
        text,
        html,
        alt,
        name: _,
        doc,
        files: _,
        from_page,
        from_screen,
        device,
        app,
    } = collected;
    let inbox::FromPage { meta, series, parts } = from_page;
    let parts = parts.into_iter().map(|part| taken_part(state, id, part)).collect::<Result<_, _>>()?;
    Ok(InboxItem {
        id: id.to_owned(),
        kind,
        url,
        title,
        when,
        text,
        html,
        alt,
        image,
        doc,
        files,
        meta,
        series,
        parts,
        device,
        app,
        windows: from_screen.windows,
    })
}

/// A part of a page whole in the inbox, its picture taken into the store
/// where it is an image, by the name of its file made a PNG's (the plugin
/// hands every image over as PNG). One that is not there or is no picture
/// has none, and the rest go on; where the store cannot keep it, the page
/// is not given.
fn taken_part(state: &AppState, id: &str, part: inbox::Part) -> Result<TakenPart, NotGiven> {
    let taken = part.picture.map(|n| -> Result<NotebookFile, NotGiven> {
        let bytes = state.inbox.picture_of(id, n)?;
        let name = picture_name(&part.name);
        // The images of a page whole are cuts the plugin drew: kept as the writer's settings say.
        let keep = state.snippet_images();
        let mut library = state.library();
        let file = library.notebook_take_image_as(&name, &bytes, keep).map_err(of_the_store)?;
        let shown = shown(&mut library, &file.hash, keep);
        let facts = kept_facts(library.dir(), &file);
        Ok(NotebookFile { file, shown, facts })
    });
    let image = match taken {
        Some(Ok(image)) => Some(image),
        Some(Err(NotGiven::NotKept(error))) => return Err(NotGiven::NotKept(error)),
        Some(Err(NotGiven::Unreadable(error))) => {
            tracing::warn!(%error, id, n = part.picture, "a picture of a page in the inbox could not be taken in");
            None
        }
        None => None,
    };
    let inbox::Part { kind, name, text, html, alt, caption, src, picture: _ } = part;
    Ok(TakenPart { kind, name, text, html, alt, caption, src, image })
}

/// The name a picture of a part is taken in by: the name of its file with the extension of a PNG, else `PICTURE_NAME`.
fn picture_name(name: &str) -> String {
    let stem = std::path::Path::new(name.trim()).file_stem().and_then(|s| s.to_str()).unwrap_or("").trim();
    if stem.is_empty() { PICTURE_NAME.to_owned() } else { format!("{stem}.png") }
}

/// The files a note or a thing shared in the inbox holds, taken into the
/// store as the notebook's, as the core takes them for a document made on a
/// phone (`into_document::take_files`): each with the file a figure shows
/// of it, kept as the writer's settings say.
fn held(
    state: &AppState,
    id: &str,
    held: &[inbox::HeldFile],
    time_said: bool,
    smaller: Option<Smaller>,
) -> Result<Vec<NotebookFile>, NotGiven> {
    let keep = state.snippet_images();
    let library = state.library_shared();
    let taken = into_document::take_files(library.as_ref(), &state.inbox, id, held, time_said, smaller, keep)
        .map_err(NotGiven::NotKept)?;
    Ok(taken.into_iter().map(|(file, shown, facts)| NotebookFile { file, shown, facts }).collect())
}

/// A file a note holds, as the notebook's readable copy names it.
#[derive(serde::Deserialize)]
pub struct HeldNamed {
    hash: String,
    name: String,
}

/// Writes the readable copy of the notebook into its folder: the Org form
/// the interface made, the pictures its notes show and the files they hold.
/// A copy to be read, never read back.
#[tauri::command(async)]
pub fn notebook_readable_write(
    state: State<'_, AppState>,
    org: String,
    pictures: Vec<String>,
    files: Vec<HeldNamed>,
) -> CommandResult<()> {
    let held: Vec<glaukopis_core::notebook::readable::Held<'_>> =
        files.iter().map(|f| glaukopis_core::notebook::readable::Held { hash: &f.hash, name: &f.name }).collect();
    let library = state.library();
    Ok(glaukopis_core::notebook::readable::write(state.notebook.dir(), &org, &pictures, &held, &library)?)
}

/// Writes the readable copy of Snippets into the folder of its tree, as
/// `notebook_readable_write` writes the notebook's into its own.
#[tauri::command(async)]
pub fn snippets_readable_write(
    state: State<'_, AppState>,
    org: String,
    pictures: Vec<String>,
    files: Vec<HeldNamed>,
) -> CommandResult<()> {
    let held: Vec<glaukopis_core::notebook::readable::Held<'_>> =
        files.iter().map(|f| glaukopis_core::notebook::readable::Held { hash: &f.hash, name: &f.name }).collect();
    let library = state.library();
    Ok(glaukopis_core::notebook::readable::write(state.snippets.dir(), &org, &pictures, &held, &library)?)
}

/// How many things lie in the notebook's inbox: one look at a folder, which
/// the window asks for before it takes.
#[tauri::command(async)]
pub fn notebook_inbox_waiting(state: State<'_, AppState>) -> usize {
    state.inbox.ids().len()
}

/// Gives what lies in the notebook's inbox, in the order it came. Each thing
/// stays there until the window says that a document was made of it
/// (`notebook_inbox_made`), so that whatever ends the making loses nothing:
/// what was not made is given again the next time something comes, or the
/// next time the application starts. A thing that cannot be read is set
/// aside and said in the log, and the rest go on. Run on the threads for
/// blocking work: pictures and files are read and copied.
#[tauri::command]
pub async fn notebook_inbox_take(app: AppHandle) -> CommandResult<Vec<InboxItem>> {
    blocking(move || Ok(take_all(&app.state::<AppState>()))).await
}

/// Gives everything that lies in the inbox, one taking at a time.
pub(crate) fn take_all(state: &AppState) -> Vec<InboxItem> {
    let mut given = state.inbox_given.lock().unwrap_or_else(PoisonError::into_inner);
    let mut items = Vec::new();
    for id in state.inbox.ids() {
        match take(state, &id) {
            Ok(item) => items.push(item),
            Err(NotGiven::NotKept(error)) => {
                tracing::warn!(%error, id, "a file of a thing in the inbox could not be kept: it stays in the inbox");
            }
            Err(NotGiven::Unreadable(error)) => {
                tracing::warn!(%error, id, "a thing in the inbox could not be taken in: it is set aside");
                if let Err(error) = state.inbox.set_aside(&id) {
                    tracing::error!(%error, id, "a thing in the inbox could not be set aside");
                }
            }
        }
        given.insert(id);
    }
    if !items.is_empty() {
        tracing::info!(count = items.len(), "given from the notebook's inbox");
    }
    items
}

/// Removes things from the inbox, by their ids there: the window has made
/// documents of them, or there was nothing in them to make one of.
#[tauri::command(async)]
pub fn notebook_inbox_made(state: State<'_, AppState>, ids: Vec<String>) {
    let_go(&state, &ids);
}

/// Removes from the inbox what documents were made of. What cannot be
/// removed is set aside: left there, it would be made a document again.
pub(crate) fn let_go(state: &AppState, ids: &[String]) {
    let mut given = state.inbox_given.lock().unwrap_or_else(PoisonError::into_inner);
    for id in ids {
        if let Err(error) = state.inbox.remove(id) {
            tracing::warn!(%error, id, "a thing taken from the inbox could not be removed from it");
            if let Err(error) = state.inbox.set_aside(id) {
                tracing::error!(%error, id, "a thing taken from the inbox could not be set aside");
            }
        }
        given.remove(id);
    }
}

/// How often the inbox is looked at while the application runs.
const LOOK_EVERY: Duration = Duration::from_millis(1500);
/// After how many looks a window is told again of things that still lie
/// there: one told before its page listened would otherwise never ask.
const TELL_AGAIN_AFTER: u32 = 20;

/// Looks at the inbox every second and a half, on a thread of its own, and
/// tells one window (`main` where it is there, else the first) when
/// something has come and lies there, which then asks for it. It is not
/// told of what it was given and could make nothing of, which it is given
/// again with the next that comes. One look at a folder while nothing comes. The thread holds the application from
/// nothing: it ends with the process.
pub fn look_at_the_inbox(app: AppHandle) {
    let looking = std::thread::Builder::new().name("notebook-inbox".into()).spawn(move || {
        let mut last = Stamp::default();
        let mut unchanged = 0u32;
        loop {
            std::thread::sleep(LOOK_EVERY);
            let Some(state) = app.try_state::<AppState>() else { continue };
            let stamp = state.inbox.stamp();
            unchanged = if stamp == last { unchanged + 1 } else { 0 };
            if unchanged.is_multiple_of(TELL_AGAIN_AFTER) && {
                let given = state.inbox_given.lock().unwrap_or_else(PoisonError::into_inner);
                stamp.waiting(&given)
            } {
                tell_one_window(&app);
            }
            last = stamp;
        }
    });
    if let Err(error) = looking {
        tracing::warn!(%error, "the notebook's inbox is not looked at while the application runs");
    }
}

/// Tells the window labelled `main`, else the first of the others of the
/// application there is, that something lies in the inbox.
fn tell_one_window(app: &AppHandle) {
    let windows = app.webview_windows();
    let Some(label) = windows.get("main").map(|w| w.label().to_owned()).or_else(|| {
        // A window that shows pages or marks a part of the screen takes nothing in.
        let mut labels: Vec<&String> = windows.keys().filter(|l| l.starts_with("window-")).collect();
        labels.sort();
        labels.first().map(|l| (*l).clone())
    }) else {
        return;
    };
    if let Err(error) = app.emit_to(EventTarget::WebviewWindow { label }, NOTEBOOK_INBOX, ()) {
        tracing::warn!(%error, "a window was not told of what lies in the notebook's inbox");
    }
}

// Firefox and its helper are a computer's alone: there is no helper on a phone.

/// Whether Firefox is set up to start the helper for this user.
#[cfg(desktop)]
pub type FirefoxSetup = firefox::Setup;

/// This program, as Firefox is to start it.
#[cfg(desktop)]
fn this_program() -> glaukopis_core::Result<PathBuf> {
    let exe = std::env::current_exe().map_err(|e| glaukopis_core::Error::invalid(e.to_string()))?;
    Ok(firefox::this_program(exe))
}

/// Whether the file that tells Firefox of the helper is there, and names this program.
#[cfg(desktop)]
#[tauri::command(async)]
pub fn firefox_setup() -> CommandResult<FirefoxSetup> {
    Ok(firefox::Place::of_this_user().state(&this_program()?))
}

/// Writes the file that tells Firefox of the helper, for this user.
#[cfg(desktop)]
#[tauri::command(async)]
pub fn firefox_set_up() -> CommandResult<FirefoxSetup> {
    let setup = firefox::Place::of_this_user().set_up(&this_program()?)?;
    tracing::info!(manifest = setup.manifest, "Firefox is told of the helper of the notebook");
    Ok(setup)
}

/// Removes it.
#[cfg(desktop)]
#[tauri::command(async)]
pub fn firefox_remove() -> CommandResult<FirefoxSetup> {
    let setup = firefox::Place::of_this_user().remove(&this_program()?)?;
    tracing::info!(manifest = setup.manifest, "Firefox is no longer told of the helper of the notebook");
    Ok(setup)
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;
    use glaukopis_core::notebook::inbox::{Collected, Kind};

    fn collected(kind: Kind, name: &str) -> Collected {
        Collected {
            kind,
            url: "https://example.org/an-article".into(),
            title: "An article".into(),
            when: "2026-11-15T12:00:00.000Z".into(),
            text: "What it says.".into(),
            html: "<p>What it says.</p>".into(),
            alt: "A red square".into(),
            name: name.into(),
            doc: serde_json::Value::Null,
            files: Vec::new(),
            from_page: Default::default(),
            from_screen: Default::default(),
            device: String::new(),
            app: String::new(),
        }
    }

    /// What lies in the inbox, given, and gone from it as when a document was made of each.
    fn taken_out(state: &AppState) -> Vec<InboxItem> {
        let items = take_all(state);
        let_go(state, &items.iter().map(|item| item.id.clone()).collect::<Vec<_>>());
        items
    }

    #[test]
    fn a_thing_of_the_inbox_lies_there_until_a_document_was_made_of_it_and_is_told_of_once() {
        let tmp = tempfile::tempdir().unwrap();
        let state = run(&tmp.path().join("data"));
        let picture = include_bytes!("../../icons/32x32.png");
        let first = state.inbox.put(&collected(Kind::Region, ""), Some(picture)).unwrap();
        let second = state.inbox.put(&collected(Kind::Page, ""), None).unwrap();
        let waits = || state.inbox.stamp().waiting(&state.inbox_given.lock().unwrap());
        assert!(waits());
        assert_eq!(take_all(&state).len(), 2);
        assert_eq!(state.inbox.ids(), vec![first.clone(), second.clone()], "given, and not gone");
        assert!(!waits(), "no window is told of them again");

        // The window made a document of the first alone: the second is given with what comes next.
        let_go(&state, std::slice::from_ref(&first));
        assert_eq!(state.inbox.ids(), vec![second.clone()]);
        assert!(!waits());
        let third = state.inbox.put(&collected(Kind::Page, ""), None).unwrap();
        assert!(waits());
        let ids: Vec<String> = take_all(&state).into_iter().map(|item| item.id).collect();
        assert_eq!(ids, vec![second.clone(), third.clone()]);
        drop(state);

        // And a run that ended before anything was made of them leaves them to the next.
        let state = run(&tmp.path().join("data"));
        let ids: Vec<String> = taken_out(&state).into_iter().map(|item| item.id).collect();
        assert_eq!(ids, vec![second, third]);
        assert!(state.inbox.ids().is_empty());
    }

    #[test]
    fn a_thing_whose_file_the_store_cannot_keep_stays_in_the_inbox_and_the_others_are_given() {
        use glaukopis_core::notebook::shared::{Shared, SharedFile, put};
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("data");
        let state = run(&root);
        let picture = include_bytes!("../../icons/32x32.png");
        let region = state.inbox.put(&collected(Kind::Region, ""), Some(picture)).unwrap();
        let mut whole = collected(Kind::Page, "");
        whole.from_page.parts = vec![inbox::Part {
            kind: inbox::PartKind::Image,
            name: "owl.png".into(),
            text: String::new(),
            html: String::new(),
            alt: String::new(),
            caption: String::new(),
            src: String::new(),
            picture: Some(1),
        }];
        let page = state.inbox.put_with_pictures(&whole, None, &[picture.to_vec()]).unwrap();
        let from = root.join("notebook").join("sharing").join("1-abcdefgh");
        std::fs::create_dir_all(&from).unwrap();
        std::fs::write(from.join("0"), b"%PDF-1.4 a letter").unwrap();
        let files = vec![SharedFile { at: "0".into(), name: "Letter.pdf".into() }];
        let shared = put(
            &state.inbox,
            Shared { text: "Words".into(), subject: String::new(), files, app: String::new() },
            &from,
        )
        .unwrap()
        .id;
        let words = state.inbox.put(&collected(Kind::Selection, ""), None).unwrap();

        // Where the store keeps its files something else lies: nothing can be written there, as on a full disk.
        let store = state.library().dir().join("attachments");
        let _ = std::fs::remove_dir(&store);
        std::fs::write(&store, b"").unwrap();
        let ids: Vec<String> = taken_out(&state).into_iter().map(|item| item.id).collect();
        assert_eq!(ids, vec![words], "what has no file is given");
        assert_eq!(
            state.inbox.ids(),
            vec![region.clone(), page.clone(), shared.clone()],
            "the rest are where they were"
        );

        std::fs::remove_file(&store).unwrap();
        let items = taken_out(&state);
        assert_eq!(items.iter().map(|item| item.id.clone()).collect::<Vec<_>>(), vec![region, page, shared]);
        assert!(items[0].image.is_some() && items[1].parts[0].image.is_some());
        assert_eq!(items[2].files.len(), 1);
    }

    #[test]
    fn a_note_in_the_inbox_is_taken_with_its_files_into_the_store() {
        use glaukopis_core::notebook::note_window::{NoteText, NoteWindow};
        let tmp = tempfile::tempdir().unwrap();
        let crate::starting::Opening::Ready(state) =
            crate::starting::opening(tmp.path().join("data"), false, None, |_| {})
        else {
            panic!("the data folder was not opened");
        };
        // Written in a window of its own, beside the application.
        let window = NoteWindow::new(glaukopis_core::paths::DataDir::at(tmp.path().join("data")));
        let picture = window.add_bytes("owl.png", include_bytes!("../../icons/32x32.png")).unwrap();
        let letter = tmp.path().join("letter.pdf");
        std::fs::write(&letter, b"%PDF-1.4").unwrap();
        let file = window.add_file(&letter).unwrap();
        let doc = serde_json::json!({"type": "doc", "content": [
            {"type": "paragraph", "content": [{"type": "text", "text": "Words"}]},
            {"type": "figure", "attrs": {"file": picture.hash, "extension": "png", "name": "owl.png"}},
            {"type": "file", "attrs": {"hash": file.hash, "name": "letter.pdf", "extension": "pdf"}},
        ]});
        let files = vec![
            inbox::HeldFile { hash: picture.hash.clone(), name: "owl.png".into(), facts: None },
            inbox::HeldFile { hash: file.hash.clone(), name: "letter.pdf".into(), facts: None },
        ];
        window.send(&NoteText { doc: doc.clone(), words: "Words".into(), files, title: String::new() }).unwrap();

        let items = taken_out(&state);
        assert_eq!(items.len(), 1);
        let note = &items[0];
        assert_eq!(note.kind, Kind::Note);
        assert_eq!((note.text.as_str(), &note.doc), ("Words", &doc));
        assert!(note.image.is_none() && note.url.is_empty());
        let hashes: Vec<&str> = note.files.iter().map(|f| f.file.hash.as_str()).collect();
        assert_eq!(hashes, vec![picture.hash.as_str(), file.hash.as_str()], "the store keeps each by the note's hash");
        assert_eq!(note.files[1].file.name, "letter.pdf");
        assert!(note.files[0].shown.is_some(), "a picture a figure can show");
        assert!(note.files[1].shown.is_none());
        assert!(state.library().file_view(&file.hash).is_some());
        assert!(state.inbox.ids().is_empty(), "taken, and gone from the inbox");
    }

    /// A JPEG of nothing but its start, an Exif segment that says when it was taken, and its end: enough
    /// for what reads the Exif, and a picture a figure shows as it is.
    pub(crate) fn photograph_taken(when: &str) -> Vec<u8> {
        assert_eq!(when.len(), 19, "as the Exif writes it: 2026:11:15 14:03:22");
        let mut tiff = vec![b'I', b'I', 0x2a, 0, 8, 0, 0, 0];
        // The first directory holds a pointer to the Exif directory, which holds when it was taken.
        tiff.extend([1, 0, 0x69, 0x87, 4, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, 0, 0]);
        tiff.extend([1, 0, 0x03, 0x90, 2, 0, 20, 0, 0, 0, 44, 0, 0, 0, 0, 0, 0, 0]);
        tiff.extend(when.as_bytes());
        tiff.push(0);
        let mut out = vec![0xff, 0xd8, 0xff, 0xe1];
        out.extend(((tiff.len() + 8) as u16).to_be_bytes());
        out.extend(b"Exif\0\0");
        out.extend(tiff);
        out.extend([0xff, 0xd9]);
        out
    }

    /// The folder opened as when the application starts: a run. The claim
    /// of the run before is let go when its state is dropped. Yet, run
    /// beside the other tests, the folder was now and then found in use
    /// right after, and never when the test ran alone or the tests one at
    /// a time. What is believed to hold the claim for that instant, and
    /// was not proven: a program that another test is starting just then
    /// (each opening of a folder asks the programs it finds for their
    /// versions), which between its fork and its exec holds every
    /// descriptor this process has open, that of the claim among them. So
    /// a folder found in use is asked for again.
    fn run(root: &std::path::Path) -> Box<AppState> {
        let began = std::time::Instant::now();
        loop {
            match crate::starting::opening(root.to_owned(), false, None, |_| {}) {
                crate::starting::Opening::Ready(state) => break state,
                crate::starting::Opening::InUse(_) if began.elapsed() < Duration::from_secs(10) => {
                    std::thread::sleep(Duration::from_millis(5))
                }
                crate::starting::Opening::InUse(_) => panic!("the data folder stays in use"),
                crate::starting::Opening::Failed(error) => panic!("the data folder was not opened: {error}"),
            }
        }
    }

    #[test]
    fn a_page_whole_in_the_inbox_is_taken_with_each_picture_of_its_parts_into_the_store() {
        use glaukopis_core::notebook::inbox::{Part, PartKind};
        let tmp = tempfile::tempdir().unwrap();
        let state = run(&tmp.path().join("data"));
        let part = |kind, name: &str, picture| Part {
            kind,
            name: name.into(),
            text: if kind == PartKind::Text { "They hunt at night.".into() } else { String::new() },
            html: String::new(),
            alt: String::new(),
            caption: String::new(),
            src: String::new(),
            picture,
        };
        let mut whole = collected(Kind::Page, "");
        whole.from_page.parts = vec![
            part(PartKind::Text, "Owls", None),
            part(PartKind::Image, "owl.jpg", Some(1)),
            part(PartKind::Image, "", Some(2)),
            // Its picture is not there: it has none, and the rest are taken.
            part(PartKind::Image, "gone.png", Some(3)),
        ];
        let pictures =
            vec![include_bytes!("../../icons/32x32.png").to_vec(), include_bytes!("../../icons/64x64.png").to_vec()];
        state.inbox.put_with_pictures(&whole, None, &pictures).unwrap();
        let items = taken_out(&state);
        assert_eq!(items.len(), 1);
        let parts = &items[0].parts;
        assert_eq!(parts.len(), 4);
        assert_eq!((parts[0].kind, parts[0].name.as_str(), parts[0].image.is_none()), (PartKind::Text, "Owls", true));
        let first = parts[1].image.as_ref().expect("the first picture was taken into the store");
        assert_eq!(first.file.name, "owl.png");
        assert!(first.shown.is_some(), "a picture a figure can show");
        let second = parts[2].image.as_ref().expect("the second picture was taken into the store");
        assert_eq!(second.file.name, PICTURE_NAME);
        assert_ne!(first.file.hash, second.file.hash);
        assert!(parts[3].image.is_none());
        assert!(state.inbox.ids().is_empty(), "taken, and gone from the inbox");
    }

    #[test]
    fn a_picture_taken_from_the_inbox_before_the_sweep_is_kept_and_the_file_of_a_note_deleted_before_the_run_is_swept()
    {
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("data");
        // The run before: a picture the notebook holds alone, whose note was deleted.
        let state = run(&root);
        let old = state.library().notebook_take_image("owl.png", include_bytes!("../../icons/32x32.png")).unwrap().hash;
        drop(state);

        // This run. The page has read the notebook, and its list holds no
        // file. Before the sweep it asked for comes to the library, what
        // the plugin collected while the application was closed is taken
        // out of the inbox: a region of a page, as a picture.
        let state = run(&root);
        state.inbox.put(&collected(Kind::Region, ""), Some(include_bytes!("../../icons/64x64.png"))).unwrap();
        let items = taken_out(&state);
        let region = items[0].image.as_ref().expect("the picture was taken into the store").file.hash.clone();
        assert!(state.inbox.ids().is_empty(), "it is nowhere but in the store now");

        assert_eq!(sweep(&state, &[]).unwrap(), 1, "the file no note holds leaves the store");
        assert!(state.library().file_view(&old).is_none() && state.library().stored_path(&old).is_none());
        assert!(state.library().stored_path(&region).is_some(), "the picture just taken is still in the store");
        assert!(state.library().file_view(&region).is_some(), "and so is its record");
        drop(state);

        // The next run judges it by a list read after it came: held by a
        // note it stays, and held by none it goes.
        let state = run(&root);
        assert_eq!(sweep(&state, std::slice::from_ref(&region)).unwrap(), 0);
        assert!(state.library().stored_path(&region).is_some());
        drop(state);
        let state = run(&root);
        assert_eq!(sweep(&state, &[]).unwrap(), 1);
        assert!(state.library().stored_path(&region).is_none());
    }

    #[test]
    fn a_thing_shared_is_taken_with_its_files_into_the_store_as_the_notebooks_alone() {
        use glaukopis_core::files::attachments::hash_bytes;
        use glaukopis_core::notebook::shared::{Shared, SharedFile, put};
        let tmp = tempfile::tempdir().unwrap();
        let state = run(&tmp.path().join("data"));
        // As the part of the app that was handed them leaves them, beside the inbox on the same disk.
        let from = tmp.path().join("data").join("notebook").join("sharing").join("1-abcdefgh");
        std::fs::create_dir_all(&from).unwrap();
        let photograph = photograph_taken("2026:11:15 14:03:22");
        std::fs::write(from.join("0"), &photograph).unwrap();
        std::fs::write(from.join("1"), b"%PDF-1.4 a letter").unwrap();
        let shared = Shared {
            text: "\"Words\" as handed over".into(),
            subject: "Including link: ".into(),
            files: vec![
                SharedFile { at: "0".into(), name: "IMG_0001.jpg".into() },
                SharedFile { at: "1".into(), name: "Letter.pdf".into() },
            ],
            app: String::new(),
        };
        let put = put(&state.inbox, shared, &from).unwrap();

        let items = taken_out(&state);
        assert_eq!(items.len(), 1);
        let thing = &items[0];
        assert_eq!(thing.id, put.id, "named as the inbox names it");
        assert_eq!(thing.kind, Kind::Shared);
        assert_eq!((thing.text.as_str(), thing.title.as_str()), ("\"Words\" as handed over", "Including link: "));
        assert!(thing.html.is_empty() && thing.url.is_empty() && thing.image.is_none() && thing.doc.is_null());
        let names: Vec<&str> = thing.files.iter().map(|f| f.file.name.as_str()).collect();
        assert_eq!(names, vec!["IMG_0001.jpg", "Letter.pdf"], "each under its name");
        let hashes = [hash_bytes(&photograph), hash_bytes(b"%PDF-1.4 a letter")];
        assert_eq!(thing.files[0].file.hash, hashes[0]);
        assert_eq!(thing.files[1].file.hash, hashes[1]);
        // The photograph says when it was taken, and has what a figure shows of it; no file says a time of its own.
        assert!(thing.files[0].shown.is_some());
        assert_eq!(thing.files[0].facts.taken.as_deref(), Some("2026-11-15T14:03:22"));
        assert!(thing.files[1].shown.is_none() && thing.files[1].facts.taken.is_none());
        assert!(thing.files.iter().all(|f| f.facts.time.is_none() && f.facts.place.is_none()));
        // Held by Snippets alone: in the store, shown in the list of files as Snippets' alone, none of the library's own.
        for hash in &hashes {
            assert!(state.library().file_view(hash).is_some());
            let held = state.library().file_views().into_iter().find(|f| f.hash == *hash).map(|f| f.snippets);
            assert_eq!(held, Some(Some(glaukopis_core::files::Held::Only)), "{hash}");
        }
        assert!(state.inbox.ids().is_empty(), "taken, and gone from the inbox");
    }

    /// A picture as a BMP, of colour that does not repeat, as a photograph is: a PNG of it is large.
    fn bmp_of_grain(side: u32) -> Vec<u8> {
        let row = (side * 3).div_ceil(4) * 4;
        let size = 54 + row * side;
        let mut out = vec![b'B', b'M'];
        out.extend(size.to_le_bytes());
        out.extend([0, 0, 0, 0, 54, 0, 0, 0, 40, 0, 0, 0]);
        out.extend(side.to_le_bytes());
        out.extend(side.to_le_bytes());
        out.extend([1, 0, 24, 0, 0, 0, 0, 0]);
        out.extend((row * side).to_le_bytes());
        out.extend([0; 16]);
        let mut seed = 0x2545_f491_u32;
        for y in 0..side {
            for x in 0..row {
                seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
                let base = if x < side * 3 { (x * 80 / side + y * 80 / side) as u8 } else { 0 };
                out.push(base.saturating_add((seed >> 28) as u8));
            }
        }
        out
    }

    /// A photograph made for trying what is done with a large one: a JPEG of colour that does not repeat,
    /// `side` points square, which says when it was taken as `photograph_taken` has it.
    pub(crate) fn photograph_of(side: u32, when: &str) -> Vec<u8> {
        use glaukopis_core::files::figures;
        let (png, ..) = figures::prepared(&bmp_of_grain(side)).unwrap();
        let (jpeg, ending, _) = figures::cut_as(&png, Keep::Jpeg(92)).unwrap();
        assert_eq!(ending, "jpg", "a JPEG of grain is smaller than its PNG");
        // The Exif segment of the one, without its start and end, put after the start of the other.
        let exif = photograph_taken(when);
        [&jpeg[..2], &exif[2..exif.len() - 2], &jpeg[2..]].concat()
    }

    /// What is shared, a photograph and a letter, put into the inbox of the folder and taken out of it as the page takes it.
    fn shared_photograph_taken(state: &AppState, root: &std::path::Path, photograph: &[u8]) -> InboxItem {
        use glaukopis_core::notebook::shared::{Shared, SharedFile, put};
        let from = root.join("notebook").join("sharing").join("1-abcdefgh");
        std::fs::create_dir_all(&from).unwrap();
        std::fs::write(from.join("0"), photograph).unwrap();
        std::fs::write(from.join("1"), b"%PDF-1.4 a letter").unwrap();
        let shared = Shared {
            text: String::new(),
            subject: String::new(),
            files: vec![
                SharedFile { at: "0".into(), name: "IMG_0001.jpeg".into() },
                SharedFile { at: "1".into(), name: "Letter.pdf".into() },
            ],
            app: String::new(),
        };
        put(&state.inbox, shared, &from).unwrap();
        let mut items = taken_out(state);
        assert_eq!(items.len(), 1);
        items.remove(0)
    }

    #[test]
    fn a_photograph_shared_is_made_smaller_where_the_phones_setting_says_so_and_says_what_it_said_of_itself() {
        use glaukopis_core::files::attachments::hash_bytes;
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("data");
        let state = run(&root);
        let photograph = photograph_of(800, "2026:11:15 14:03:22");
        let set = serde_json::json!({ "phonePhotographs": { "smaller": true, "longest": 640, "quality": 80 } });
        glaukopis_core::settings::merge(&state.data.settings_file(), set.as_object().unwrap()).unwrap();

        let item = shared_photograph_taken(&state, &root, &photograph);
        assert_eq!(item.files.len(), 2);
        let made = &item.files[0];
        assert_eq!(made.file.name, "IMG_0001.jpg", "named as a JPEG is");
        assert_ne!(made.file.hash, hash_bytes(&photograph));
        assert!(
            made.file.size < photograph.len() as u64,
            "{} is not smaller than {}",
            made.file.size,
            photograph.len()
        );
        assert!(made.shown.is_some());
        assert_eq!(made.facts.taken.as_deref(), Some("2026-11-15T14:03:22"), "what the photograph as it came said");
        assert_eq!(made.facts.pixels, Some(notebook::Pixels { width: 640, height: 640 }), "the size of what is kept");
        assert!(state.library().file_view(&hash_bytes(&photograph)).is_none(), "the photograph as it came is not kept");
        // A file that is no photograph is kept as it came.
        assert_eq!(item.files[1].file.hash, hash_bytes(b"%PDF-1.4 a letter"));
    }

    #[test]
    fn a_photograph_shared_is_kept_as_it_came_where_the_phone_keeps_them_as_they_are() {
        use glaukopis_core::files::attachments::hash_bytes;
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("data");
        let state = run(&root);
        let photograph = photograph_of(800, "2026:11:15 14:03:22");
        // Nothing set, and the setting there but off with its numbers: as they are.
        let item = shared_photograph_taken(&state, &root, &photograph);
        assert_eq!(item.files[0].file.hash, hash_bytes(&photograph));
        assert_eq!(item.files[0].file.name, "IMG_0001.jpeg");
        let set = serde_json::json!({ "phonePhotographs": { "smaller": false, "longest": 640, "quality": 80 } });
        glaukopis_core::settings::merge(&state.data.settings_file(), set.as_object().unwrap()).unwrap();
        let item = shared_photograph_taken(&state, &root, &photograph);
        assert_eq!(item.files[0].file.hash, hash_bytes(&photograph));
        assert!(item.files[0].facts.pixels.is_some_and(|p| p.width == 800));
    }

    #[test]
    fn what_is_made_to_show_a_file_taken_in_follows_the_setting_and_the_file_is_kept_as_it_came() {
        use glaukopis_core::notebook::shared::{Shared, SharedFile, put};
        let tmp = tempfile::tempdir().unwrap();
        let state = run(&tmp.path().join("data"));
        let share = |name: &str, bytes: &[u8]| {
            let from = tmp.path().join("data").join("notebook").join("sharing").join(format!("1-{name}"));
            std::fs::create_dir_all(&from).unwrap();
            std::fs::write(from.join("0"), bytes).unwrap();
            let shared = Shared {
                text: String::new(),
                subject: String::new(),
                app: String::new(),
                files: vec![SharedFile { at: "0".into(), name: name.into() }],
            };
            put(&state.inbox, shared, &from).unwrap();
            let mut items = taken_out(&state);
            assert_eq!(items.len(), 1);
            items.remove(0).files.remove(0)
        };
        let bmp = bmp_of_grain(96);

        // Nothing set: the copy is a PNG.
        let before = share("grain.bmp", &bmp);
        let png = before.shown.clone().expect("a picture a figure shows by a copy");
        assert_eq!(png.name, "grain.png");

        // JPEG chosen: a copy of its own, a JPEG and smaller; the file as it came is as it came.
        let set = serde_json::json!({ "snippetImages": { "format": "jpeg", "quality": 60 } });
        glaukopis_core::settings::merge(&state.data.settings_file(), set.as_object().unwrap()).unwrap();
        let after = share("grain.bmp", &bmp);
        assert_eq!(after.file.hash, before.file.hash, "the same file");
        let jpeg = after.shown.expect("a copy");
        assert_eq!(jpeg.name, "grain.jpg");
        assert!(jpeg.size < png.size, "{} is not smaller than {}", jpeg.size, png.size);
        assert_eq!((after.file.name.as_str(), after.file.size), ("grain.bmp", bmp.len() as u64));
        assert!(state.library().file_view(&png.hash).is_some(), "the copy made before stays");
    }

    #[test]
    fn a_thing_taken_from_the_inbox_has_the_name_it_had_there_whatever_its_kind() {
        let tmp = tempfile::tempdir().unwrap();
        let state = run(&tmp.path().join("data"));
        let first = state.inbox.put(&collected(Kind::Page, ""), None).unwrap();
        let second = state.inbox.put(&collected(Kind::Selection, ""), None).unwrap();
        let ids: Vec<String> = taken_out(&state).into_iter().map(|item| item.id).collect();
        assert_eq!(ids, vec![first, second]);
    }

    #[test]
    fn what_a_run_that_ended_left_of_files_half_taken_in_is_removed_when_the_folder_is_opened() {
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("data");
        let state = run(&root);
        state.pieces.add("left", "half.pdf", b"%PDF-1.4 half of it").unwrap();
        assert!(state.pieces.whole("left").is_ok());
        drop(state);
        let state = run(&root);
        assert!(state.pieces.whole("left").is_err());
    }

    #[test]
    fn nothing_is_swept_in_a_run_where_the_notebook_was_refused() {
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("data");
        let open = || run(&root);
        // Where the engine of the synchronization keeps whether the notebook was refused at its last exchange.
        let refused = root.join("sync").join("notebook-refused.json");
        let keep = |said: &str| {
            std::fs::create_dir_all(refused.parent().unwrap()).unwrap();
            std::fs::write(&refused, said).unwrap();
        };
        // A picture the notebook holds alone, which no note holds.
        let state = open();
        let picture = include_bytes!("../../icons/32x32.png");
        let hash = state.library().notebook_take_image("owl.png", picture).unwrap().hash;
        let stored = |state: &AppState| state.library().stored_path(&hash).is_some();
        drop(state);

        // Refused when the run began, and taken again before the sweep is
        // asked for: the notes of others have just come to the disk, and
        // the page that asks may have read the notebook before they did.
        keep("true");
        let state = open();
        assert!(state.notebook_refused);
        keep("false");
        assert_eq!(sweep(&state, &[]).unwrap(), 0);
        assert!(stored(&state), "the file is still in the store");
        drop(state);

        // Refused in the run, after it began: nothing is swept when it is
        // asked for, nor later in the run, when it is taken again.
        let state = open();
        assert!(!state.notebook_refused);
        keep("true");
        assert_eq!(sweep(&state, &[]).unwrap(), 0);
        assert!(stored(&state), "nor where it is refused when the sweep is asked for");
        keep("false");
        assert_eq!(sweep(&state, &[]).unwrap(), 0);
        assert!(stored(&state), "nothing is swept in such a run");
        drop(state);

        // The same folder without that: the file no note holds leaves the store.
        std::fs::remove_file(&refused).unwrap();
        let state = open();
        assert!(!state.notebook_refused);
        assert_eq!(sweep(&state, &[]).unwrap(), 1);
        assert!(!stored(&state) && state.library().file_view(&hash).is_none(), "the file is gone");
        assert_eq!(sweep(&state, &[]).unwrap(), 0, "once in a run");
    }

    #[test]
    fn what_lies_in_the_inbox_is_taken_once_in_order_and_what_cannot_be_is_set_aside() {
        let tmp = tempfile::tempdir().unwrap();
        let crate::starting::Opening::Ready(state) =
            crate::starting::opening(tmp.path().join("data"), false, None, |_| {})
        else {
            panic!("the data folder was not opened");
        };
        let picture = include_bytes!("../../icons/32x32.png");
        state.inbox.put(&collected(Kind::Page, ""), None).unwrap();
        state.inbox.put(&collected(Kind::Region, ""), Some(picture)).unwrap();
        let broken = state.inbox.put(&collected(Kind::Selection, ""), None).unwrap();
        std::fs::write(state.inbox.dir().join(&broken).join("item.json"), "{ not whole").unwrap();
        state.inbox.put(&collected(Kind::Image, "owl.png"), Some(picture)).unwrap();

        let items = taken_out(&state);
        let kinds: Vec<Kind> = items.iter().map(|item| item.kind).collect();
        assert_eq!(kinds, vec![Kind::Page, Kind::Region, Kind::Image], "the one that cannot be read is left out");
        assert!(items[0].image.is_none());
        assert_eq!(items[0].title, "An article");
        assert_eq!(items[0].alt, "A red square");
        let region = items[1].image.as_ref().expect("the picture was taken into the store");
        assert!(region.shown.is_some());
        assert_eq!(region.file.name, "image.png", "named so where the plugin gave no name");
        assert!(state.library().file_view(&region.file.hash).is_some());
        assert!(items[2].image.is_some());

        assert!(state.inbox.ids().is_empty(), "taken once");
        assert!(taken_out(&state).is_empty());
        assert!(state.inbox.dir().join(format!(".unread-{broken}")).is_dir(), "set aside, not lost");
    }

    #[test]
    fn a_part_of_the_screen_in_the_inbox_is_taken_as_its_picture_kept_as_the_settings_say() {
        let tmp = tempfile::tempdir().unwrap();
        let crate::starting::Opening::Ready(state) =
            crate::starting::opening(tmp.path().join("data"), false, None, |_| {})
        else {
            panic!("the data folder was not opened");
        };
        let picture = include_bytes!("../../icons/128x128.png");
        glaukopis_core::notebook::cut::put(&state.data, picture, "", Vec::new()).unwrap();
        let items = taken_out(&state);
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].kind, Kind::Screen);
        assert!(items[0].files.is_empty(), "its one file is its picture, not a file it holds");
        assert!(items[0].url.is_empty() && items[0].series.is_empty());
        let taken = &items[0].image.as_ref().expect("the part was taken into the store as a picture").file;
        assert_eq!((taken.name.as_str(), taken.size), ("screen.png", picture.len() as u64));

        // Kept as a part of a page is, as the writer's settings say.
        let set = serde_json::json!({ "snippetImages": { "format": "jpeg", "quality": 60 } });
        glaukopis_core::settings::merge(&state.data.settings_file(), set.as_object().unwrap()).unwrap();
        glaukopis_core::notebook::cut::put(&state.data, picture, "", Vec::new()).unwrap();
        let items = taken_out(&state);
        assert_eq!(items[0].image.as_ref().unwrap().file.name, "screen.jpg");
    }

    #[test]
    fn what_the_plugin_cuts_out_is_kept_as_the_settings_of_the_writer_say_when_the_inbox_is_taken() {
        let tmp = tempfile::tempdir().unwrap();
        let crate::starting::Opening::Ready(state) =
            crate::starting::opening(tmp.path().join("data"), false, None, |_| {})
        else {
            panic!("the data folder was not opened");
        };
        // The owl, a PNG with its own transparency, which a JPEG of 60 is smaller than.
        let picture = include_bytes!("../../icons/128x128.png");
        let take = |kind: Kind, name: &str, picture: &[u8]| {
            state.inbox.put(&collected(kind, name), Some(picture)).unwrap();
            let items = taken_out(&state);
            assert_eq!(items.len(), 1);
            items[0].image.as_ref().expect("the picture was taken into the store").file.clone()
        };

        // Nothing set: as it came, a PNG.
        let as_it_came = take(Kind::Region, "", picture);
        assert_eq!((as_it_came.name.as_str(), as_it_came.size), ("image.png", picture.len() as u64));

        // JPEG chosen in the settings, which are read where the file lies, with no window asked.
        let set = serde_json::json!({ "snippetImages": { "format": "jpeg", "quality": 60 } });
        glaukopis_core::settings::merge(&state.data.settings_file(), set.as_object().unwrap()).unwrap();
        let region = take(Kind::Region, "", picture);
        assert_eq!(region.name, "image.jpg");
        assert!(region.size < as_it_came.size, "{} is not smaller than {}", region.size, as_it_came.size);
        let image = take(Kind::Image, "owl.png", include_bytes!("../../icons/256x256.png"));
        assert_eq!(image.name, "owl.jpg", "the ending is that of what is kept");
        assert_eq!(
            take(Kind::Image, "again.png", picture).hash,
            region.hash,
            "the same cut kept the same way is one file"
        );
        // What was kept before is as it was.
        assert!(state.library().file_view(&as_it_came.hash).is_some());

        // PNG chosen again.
        let set = serde_json::json!({ "snippetImages": { "format": "png", "quality": 60 } });
        glaukopis_core::settings::merge(&state.data.settings_file(), set.as_object().unwrap()).unwrap();
        assert_eq!(take(Kind::Region, "", picture).hash, as_it_came.hash);
    }
}
