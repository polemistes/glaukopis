//! Commands for the files of the library and their folders (ADR 0043).

use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, Ordering};

use base64::Engine;
use base64::engine::general_purpose::STANDARD as B64;
use serde::{Deserialize, Serialize};
use tauri::ipc::Response;
use tauri::{AppHandle, Manager, State};

use glaukopis_core::i18n::tr;
use glaukopis_core::library::export::{ExportSelection, Exported};
use glaukopis_core::library::figures::{self, Edit, EditFacts};
use glaukopis_core::library::files::{self, FileFolder};
use glaukopis_core::library::small;
use glaukopis_core::library::{self, FileView, Library, TakenIn, attachments};
use glaukopis_core::ocr::Progress;
use glaukopis_core::pdf::smaller;
use glaukopis_core::pdf::{holds, many, without};
use glaukopis_core::sharing::{Remote, Synced, Used};

use super::work::{self, Count, Work};
use crate::error::CommandResult;
use crate::state::AppState;

/// The folders and the files of the library.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FilesListing {
    pub folders: Vec<FileFolder>,
    pub files: Vec<FileView>,
}

pub(crate) fn files_listing(library: &Library) -> FilesListing {
    FilesListing { folders: library.files.folders_sorted(), files: library.file_views() }
}

fn view(library: &Library, hash: &str) -> CommandResult<FileView> {
    library
        .file_view(hash)
        .ok_or_else(|| glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library")).into())
}

fn record_path(library: &Library, hash: &str) -> CommandResult<String> {
    Ok(library
        .files
        .get(hash)
        .ok_or_else(|| glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library")))?
        .path
        .clone())
}

#[tauri::command(async)]
pub fn files_list(state: State<'_, AppState>) -> CommandResult<FilesListing> {
    let mut library = state.library();
    library.refresh()?;
    Ok(files_listing(&library))
}

// ---- folders ----

#[tauri::command(async)]
pub fn files_folder_create(
    state: State<'_, AppState>,
    name: String,
    parent: Option<String>,
) -> CommandResult<FileFolder> {
    let mut library = state.library();
    let folder = library.files.folder_create(&name, parent.as_deref())?;
    library.save_files()?;
    Ok(folder)
}

#[tauri::command(async)]
pub fn files_folder_rename(state: State<'_, AppState>, id: String, name: String) -> CommandResult<FileFolder> {
    let mut library = state.library();
    let folder = library.files.folder_rename(&id, &name)?;
    library.save_files()?;
    Ok(folder)
}

/// Puts a folder in another, or at the top. Refused where it would lie under itself.
#[tauri::command(async)]
pub fn files_folder_move(state: State<'_, AppState>, id: String, parent: Option<String>) -> CommandResult<FileFolder> {
    let mut library = state.library();
    let folder = library.files.folder_move(&id, parent.as_deref())?;
    library.save_files()?;
    Ok(folder)
}

/// Deletes a folder. With `withFolders`, the folders under it go too, else
/// they move up to where it was; with `withFiles`, the files in the folders
/// that go are removed from the library, else they are put where it was.
/// Returns how many files were removed.
#[tauri::command(async)]
pub fn files_folder_delete(
    state: State<'_, AppState>,
    id: String,
    with_folders: bool,
    with_files: bool,
) -> CommandResult<usize> {
    Ok(state.library().delete_folder(&id, with_folders, with_files)?)
}

// ---- one file ----

/// Puts a file in a folder, or at the top in none.
#[tauri::command(async)]
pub fn file_move(state: State<'_, AppState>, hash: String, folder: Option<String>) -> CommandResult<FileView> {
    let mut library = state.library();
    library.files.move_file(&hash, folder.as_deref())?;
    library.save_files()?;
    view(&library, &hash)
}

/// What the file is called in the lists. The file in the store keeps its name.
#[tauri::command(async)]
pub fn file_rename(state: State<'_, AppState>, hash: String, name: String) -> CommandResult<FileView> {
    let mut library = state.library();
    library.files.rename(&hash, &name)?;
    library.save_files()?;
    view(&library, &hash)
}

/// Removes a file from the library: from every reference that has it, and from the store.
#[tauri::command(async)]
pub fn file_remove(state: State<'_, AppState>, hash: String) -> CommandResult<()> {
    Ok(state.library().remove_file(&hash)?)
}

// ---- many files at once ----

/// A file and a reference, for giving many files each to its own.
#[derive(Deserialize)]
pub struct FileAndReference {
    hash: String,
    id: String,
}

fn pairs_of(pairs: Vec<FileAndReference>) -> Vec<(String, String)> {
    pairs.into_iter().map(|p| (p.hash, p.id)).collect()
}

/// What came of removing many files.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FilesRemoved {
    pub files: usize,
    pub folders: usize,
}

/// The folders that removing these files would leave empty, for asking
/// whether they go too. Those that were empty before are not among them.
#[tauri::command(async)]
pub fn files_left_empty(state: State<'_, AppState>, hashes: Vec<String>) -> CommandResult<Vec<String>> {
    let library = state.library();
    let wanted = hashes.iter().map(String::as_str).collect();
    Ok(library.files.left_empty(&wanted))
}

/// Removes many files from the library at once, as `file_remove` removes
/// one; with `folders`, the folders this leaves empty go too.
#[tauri::command(async)]
pub fn files_remove(state: State<'_, AppState>, hashes: Vec<String>, folders: bool) -> CommandResult<FilesRemoved> {
    let (files, folders) = state.library().remove_files(&hashes, folders)?;
    Ok(FilesRemoved { files, folders })
}

/// Puts many files in a folder, or at the top in none.
#[tauri::command(async)]
pub fn files_move(state: State<'_, AppState>, hashes: Vec<String>, folder: Option<String>) -> CommandResult<()> {
    Ok(state.library().move_files(&hashes, folder.as_deref())?)
}

/// What came of naming files by their references.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NamedFiles {
    /// The files whose names changed.
    pub files: Vec<FileView>,
    /// How many of those asked kept their names for want of a reference
    /// that gives one.
    pub kept: usize,
}

/// Names the files by their references, as export names them, when the
/// writer asks; a file of no reference keeps its name, and one named so
/// already is left as it is. The files in the store keep their names.
#[tauri::command(async)]
pub fn files_name_by_reference(state: State<'_, AppState>, hashes: Vec<String>) -> CommandResult<NamedFiles> {
    let mut library = state.library();
    let named = library.name_files_by_reference(&hashes)?;
    let files = named.changed.iter().map(|hash| view(&library, hash)).collect::<CommandResult<Vec<_>>>()?;
    Ok(NamedFiles { files, kept: named.kept })
}

/// Gives many files to references, each to its own; says what could not be given.
#[tauri::command(async)]
pub fn files_assign(state: State<'_, AppState>, pairs: Vec<FileAndReference>) -> CommandResult<Vec<String>> {
    Ok(state.library().assign_files(&pairs_of(pairs))?)
}

/// Takes many files from references, each from its own; the files stay.
#[tauri::command(async)]
pub fn files_unassign(state: State<'_, AppState>, pairs: Vec<FileAndReference>) -> CommandResult<()> {
    Ok(state.library().unassign_files(&pairs_of(pairs))?)
}

/// Makes a file one of a reference's.
#[tauri::command(async)]
pub fn file_assign(state: State<'_, AppState>, hash: String, id: String) -> CommandResult<FileView> {
    let mut library = state.library();
    let path = record_path(&library, &hash)?;
    library.attach_stored(&id, &path, None)?;
    view(&library, &hash)
}

/// Takes a file from a reference; the file stays in the library.
#[tauri::command(async)]
pub fn file_unassign(state: State<'_, AppState>, hash: String, id: String) -> CommandResult<FileView> {
    let mut library = state.library();
    let path = record_path(&library, &hash)?;
    let linked: Vec<String> = library
        .require(&id)?
        .attachments()
        .into_iter()
        .filter(|f| attachments::hash_of_path(f) == Some(hash.as_str()))
        .collect();
    for stored in linked.iter().chain(std::iter::once(&path)) {
        library.detach(&id, stored)?;
    }
    view(&library, &hash)
}

/// Where a file of the library is on this computer: for handing a file to
/// what takes paths, as an import does.
#[tauri::command(async)]
pub fn file_path(state: State<'_, AppState>, hash: String) -> CommandResult<String> {
    let library = state.library();
    let path = record_path(&library, &hash)?;
    Ok(library.attachment_path(&path)?.display().to_string())
}

// ---- finding out ----

use std::sync::atomic::AtomicUsize;

use glaukopis_core::duplicates::Index;
use glaukopis_core::import::proposals::{self, Known, Proposal};
use glaukopis_core::import::searched::{self, Asking, PdfRead};
use glaukopis_core::library::entry::Entry;
use glaukopis_core::library::files::FileKind;
use glaukopis_core::lookup::{self, Query, Scope};
use glaukopis_core::net::Client;

use crate::commands::sources::identify;

/// What may be found out of the files with these hashes, for the going-through:
/// for each, the works of the library it may belong to, the most certain
/// first, and a new reference where the services know the identifier printed
/// in it and the library does not. A PDF is read, and its identifier looked
/// up where `ask` (the default); every file is known by its name as well.
/// With `words`, a file whose number did not answer and that no work of the
/// library is certainly is searched for in words too, at the services, and
/// what the file bears out of what they found is proposed (record 0156); not
/// otherwise. The library is held only while what is needed of it is copied,
/// so that it is free while the files are read and looked up. With a ticket,
/// the interface is told how far it has come (`files-progress`), and it can
/// be stopped (`files_stop`): it then gives what was found out before, and
/// leaves out the files it had not finished. Hashes the library does not know
/// are left out.
#[tauri::command(async)]
pub fn files_identify(
    app: AppHandle,
    state: State<'_, AppState>,
    hashes: Vec<String>,
    ask: Option<bool>,
    ticket: Option<String>,
    words: Option<bool>,
) -> CommandResult<Vec<Proposal>> {
    let work = Work::begin(ticket);
    let (entries, index, wanted) = wanted_of(&state, &hashes)?;
    let ask = ask.unwrap_or(true);
    let searching = if words.unwrap_or(false) && ask { Searching::FilesOwn } else { Searching::None };
    let client = state.client().until(work.stop.clone());
    let tell = Mutex::new(work.counter(&app, work::FILES_PROGRESS));
    let told = |done: usize, name: &str| {
        let mut tell = tell.lock().unwrap_or_else(|p| p.into_inner());
        (*tell)(done, wanted.len(), name);
    };

    // A few files at a time, as the import of PDF files has them: each is
    // read, and may be looked up, which is mostly waiting. Each service is
    // asked one request at a time whatever asks it (`net`). The interface is
    // told how many are done, and of a file at hand, whenever either changes.
    const AT_ONCE: usize = 3;
    let next = AtomicUsize::new(0);
    let done = AtomicUsize::new(0);
    let found: Mutex<Vec<Option<Proposal>>> = Mutex::new(wanted.iter().map(|_| None).collect());
    let at_hand: Mutex<Vec<String>> = Mutex::new(Vec::new());
    std::thread::scope(|s| {
        let working: Vec<_> = (0..AT_ONCE.min(wanted.len()))
            .map(|_| {
                s.spawn(|| {
                    super::guarded(&work.stop, || {
                        loop {
                            let i = next.fetch_add(1, Ordering::Relaxed);
                            let Some(file) = wanted.get(i) else { break };
                            if work.stopped() {
                                break;
                            }
                            at_hand.lock().unwrap_or_else(|p| p.into_inner()).push(file.name.clone());
                            told(done.load(Ordering::Relaxed), &file.name);
                            let finding =
                                Finding { entries: &entries, index: &index, client: &client, stop: &work.stop };
                            let proposal = finding.find_out(&state, file, ask, &searching);
                            // What was cut short by the stop may be less than the file would tell.
                            if !work.stopped() {
                                found.lock().unwrap_or_else(|p| p.into_inner())[i] = Some(proposal);
                            }
                            let finished = done.fetch_add(1, Ordering::Relaxed) + 1;
                            let still = {
                                let mut at_hand = at_hand.lock().unwrap_or_else(|p| p.into_inner());
                                at_hand.retain(|n| *n != file.name);
                                at_hand.first().cloned()
                            };
                            told(finished, still.as_deref().unwrap_or(""));
                        }
                    })
                })
            })
            .collect();
        // What went wrong in finding out about a file is not passed over in
        // silence: a worker that panicked fails the command, which answers.
        super::all_answered(working.into_iter().map(|h| h.join()))
    })?;
    // In the order the files were asked for, whatever order they were found out about in.
    Ok(found.into_inner().unwrap_or_else(|p| p.into_inner()).into_iter().flatten().collect())
}

/// Finds the reference of one file of the library, as the writer asks from
/// its pane (record 0156): the file is read, its number looked up, and it is
/// compared with the library; where no number answered and no work of the
/// library is certain, the services are searched by the file's own words,
/// and what the file bears out of what they found is proposed. With
/// `words`, the services are searched for those words as the writer typed
/// them, and what they find is proposed as it is. Stopped by `files_stop`
/// with its ticket: it then fails with the kind `stopped`.
#[tauri::command]
pub async fn file_find_reference(
    app: AppHandle,
    hash: String,
    words: Option<String>,
    ticket: Option<String>,
) -> CommandResult<Proposal> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        let work = Work::begin(ticket);
        let (entries, index, wanted) = wanted_of(&state, std::slice::from_ref(&hash))?;
        let file =
            wanted.first().ok_or_else(|| glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library")))?;
        let client = state.client().until(work.stop.clone());
        let searching = match words.as_deref().map(str::trim).filter(|w| !w.is_empty()) {
            Some(typed) => Searching::Typed(typed.to_owned()),
            None => Searching::FilesOwn,
        };
        let finding = Finding { entries: &entries, index: &index, client: &client, stop: &work.stop };
        let proposal = finding.find_out(&state, file, true, &searching);
        if work.stopped() {
            return Err(glaukopis_core::Error::Refused {
                kind: glaukopis_core::export::tools::STOPPED,
                message: tr!("core-import-pdfs-stopped"),
            }
            .into());
        }
        Ok(proposal)
    })
    .await
}

/// The files of these hashes, with what is needed of the library to compare
/// them with it, copied so that it is let go at once. One Snippets holds
/// alone is among them: the list shows it (record 0162), and given a
/// reference it is the library's own.
fn wanted_of(state: &AppState, hashes: &[String]) -> CommandResult<(Vec<Entry>, Index, Vec<Wanted>)> {
    let mut library = state.library();
    library.refresh()?;
    let mut wanted = Vec::new();
    for hash in hashes {
        if let Some(record) = library.files.get(hash) {
            let path = library.attachment_path(&record.path)?;
            let kind = files::kind_of(&record.path);
            // The folder it stands in and those above it, the nearest first.
            let folders = record
                .folder
                .as_deref()
                .map(|f| library.files.path_of(f).into_iter().rev().map(|f| f.name).collect())
                .unwrap_or_default();
            wanted.push(Wanted { hash: hash.clone(), name: record.name.clone(), path, kind, folders });
        }
    }
    Ok((library.entries().to_vec(), library.duplicates_index().clone(), wanted))
}

/// A file to find out about, as the library knows it.
struct Wanted {
    hash: String,
    name: String,
    path: PathBuf,
    kind: FileKind,
    folders: Vec<String>,
}

/// Whether, and by what words, the services are searched for a file.
enum Searching {
    /// Not at all.
    None,
    /// By the file's own words, where no number answered and nothing is certain.
    FilesOwn,
    /// By the words the writer typed, whatever else was found.
    Typed(String),
}

/// What files are compared with, and what asks the services.
struct Finding<'a> {
    entries: &'a [Entry],
    index: &'a Index,
    client: &'a Client,
    stop: &'a AtomicBool,
}

impl Finding<'_> {
    /// What a file may be: what it says of itself and what the services say
    /// of its number, compared with the library; and what a search in words
    /// finds, where it is asked for.
    fn find_out(&self, state: &AppState, file: &Wanted, ask: bool, searching: &Searching) -> Proposal {
        let known = known_of(state, file, ask, self.stop);
        let facts = known.facts.clone();
        let mut proposal = proposals::propose(self.entries, self.index, known);
        let mut asking = |asking: &Asking| match asking {
            Asking::Words(words) => lookup::lookup(self.client, &Query::Text(words.clone()), Scope::Any),
            Asking::Page(page) => lookup::by_page(self.client, page),
        };
        let searched = match searching {
            _ if self.stop.load(Ordering::Relaxed) => None,
            Searching::None => None,
            Searching::FilesOwn if !searched::wanted(&proposal) => None,
            Searching::FilesOwn => searched::search_file(&mut asking, facts.as_ref(), proposal.named.as_ref()),
            Searching::Typed(words) => {
                Some(searched::search_typed(&mut asking, words).unwrap_or_else(|e| searched::Searched {
                    words: words.clone(),
                    typed: true,
                    failures: vec![e.to_string()],
                    ..Default::default()
                }))
            }
        };
        if let Some(searched) = searched {
            searched::propose_searched(&mut proposal, self.entries, self.index, searched, &file.path);
        }
        proposal
    }
}

/// What can be found out of a file before it is compared with the library:
/// of a PDF, what it says of itself and what the services say of its
/// identifier, read once in a run and kept; of any other file, nothing but
/// its name, which `propose` reads.
fn known_of(state: &AppState, file: &Wanted, ask: bool, stop: &AtomicBool) -> Known {
    let mut known =
        Known { hash: file.hash.clone(), name: file.name.clone(), folders: file.folders.clone(), ..Default::default() };
    if file.kind != FileKind::Pdf {
        return known;
    }
    let read = state.pdfs_read.get(&file.hash, ask).or_else(|| {
        let found = identify(state, &file.path, ask, &mut known.notes, stop)?;
        let read = PdfRead {
            lookup: found.looked_up.then_some(found.candidate),
            notes: found.said,
            facts: found.facts,
            asked: ask,
        };
        // What was cut short, or could not be asked, is found out again next time.
        if !found.failed && !stop.load(Ordering::Relaxed) {
            state.pdfs_read.keep(&file.hash, read.clone());
        }
        Some(read)
    });
    if let Some(read) = read {
        known.notes.extend(read.notes);
        known.lookup = read.lookup;
        known.facts = Some(read.facts);
    }
    known
}

// ---- taking in ----

/// Stops the work on files with this ticket: taking in, finding out, exporting.
#[tauri::command(async)]
pub fn files_stop(ticket: String) {
    work::stop(&ticket);
}

/// Takes files and folders into the library, into `folder`: a folder with
/// the folders in it, where `structure` is asked for. They are copied with
/// the library free, and entered into its record after. What was taken in
/// before it was stopped is kept.
#[tauri::command(async)]
pub fn files_take_in(
    app: AppHandle,
    state: State<'_, AppState>,
    paths: Vec<String>,
    folder: Option<String>,
    structure: Option<bool>,
    ticket: Option<String>,
) -> CommandResult<TakenIn> {
    let work = Work::begin(ticket);
    let dir = state.library().dir().to_owned();
    if let Some(folder) = &folder {
        state.library().files.folder(folder)?;
    }
    let paths: Vec<PathBuf> = paths.into_iter().map(PathBuf::from).collect();
    let (taken, problems) = files::store_paths(
        &dir,
        &paths,
        structure.unwrap_or(true),
        &mut work.counter(&app, work::FILES_PROGRESS),
        &work.stop,
    );
    let mut library = state.library();
    let mut out = library.enter_taken(&taken, folder.as_deref())?;
    out.problems.splice(0..0, problems);
    Ok(out)
}

// ---- images, as figures show them (ADR 0070) ----

/// The thumbnail of a file: an image, or the first page of a PDF, at most
/// so wide; made once and kept. The library is let go before it is made.
#[tauri::command(async)]
pub fn file_small(state: State<'_, AppState>, hash: String) -> CommandResult<Response> {
    let (dir, stored, name) = {
        let library = state.library();
        let record = library
            .files
            .get(&hash)
            .ok_or_else(|| glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library")))?;
        (library.dir().to_owned(), record.path.clone(), record.name.clone())
    };
    let bytes = small::small(&dir, &hash, &stored, &name, &state.tools(), &state.data.work())?;
    Ok(Response::new(bytes))
}

/// Says what an image shows, in words, for those who do not see it.
#[tauri::command(async)]
pub fn file_set_alt(state: State<'_, AppState>, hash: String, alt: String) -> CommandResult<FileView> {
    Ok(state.library().set_alt(&hash, &alt)?)
}

/// Keeps the bookmarks of a file of the library (ADR 0072), in the stead of
/// those it had.
#[tauri::command(async)]
pub fn file_bookmarks_set(
    state: State<'_, AppState>,
    hash: String,
    bookmarks: Vec<glaukopis_core::library::Bookmark>,
) -> CommandResult<FileView> {
    Ok(state.library().set_bookmarks(&hash, bookmarks)?)
}

/// The file a figure made of this image shows: itself, or a copy made beside it.
#[tauri::command(async)]
pub fn file_for_figure(state: State<'_, AppState>, hash: String) -> CommandResult<FileView> {
    Ok(state.library().for_figure(&hash)?)
}

// ---- an image edited (ADR 0071) ----

/// What an edit of an image begins from: how large it is upright, what an
/// edit of it is kept as, whether it can be edited and whether it is too
/// large to be.
#[tauri::command(async)]
pub fn file_edit_facts(state: State<'_, AppState>, hash: String) -> CommandResult<EditFacts> {
    Ok(state.library().edit_facts(&hash)?)
}

/// The image shown while it is edited: upright, no larger than 2400 pixels
/// on its longer side, a JPEG or PNG. Made each time and kept nowhere; the
/// library is let go before the file is read.
#[tauri::command(async)]
pub fn file_edit_preview(state: State<'_, AppState>, hash: String) -> CommandResult<Response> {
    let (dir, stored) = {
        let library = state.library();
        (library.dir().to_owned(), record_path(&library, &hash)?)
    };
    let path = attachments::absolute(&dir, &stored)?;
    let bytes = std::fs::read(&path).map_err(|e| glaukopis_core::Error::io(tr!("io-reading", path = &path), e))?;
    let (shown, _, _) = figures::preview(&bytes, figures::PREVIEW_LONGEST)?;
    Ok(Response::new(shown))
}

/// Keeps the image edited as a new file beside it, made from it; the image
/// itself stays as it was. The library is not held while the pixels are
/// worked on.
#[tauri::command(async)]
pub fn file_edit_keep(state: State<'_, AppState>, hash: String, edit: Edit) -> CommandResult<FileView> {
    Ok(library::edited(state.library_lock(), &hash, &edit)?)
}

/// Where the fold of an image is, in the frame that shows once it is turned
/// and flipped as the edit says, and how sure that is (the plan of the pages
/// of a scan, stage 4). Run on the threads for blocking work: the image is
/// read whole.
#[tauri::command]
pub async fn file_edit_fold(app: AppHandle, hash: String, edit: Edit) -> CommandResult<figures::fold::Fold> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        Ok(library::edit_fold(state.library_lock(), &hash, &edit)?)
    })
    .await
}

/// How crooked an image lies, in the frame that shows once it is turned and
/// flipped as the edit says: the turn in tenths of a degree that straightens
/// it, where lines of text were found, and how sure that is (the plan of the
/// pages of a scan, stage 7). Run on the threads for blocking work: the image
/// is read whole.
#[tauri::command]
pub async fn file_edit_skew(app: AppHandle, hash: String, edit: Edit) -> CommandResult<figures::skew::Skew> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        Ok(library::edit_skew(state.library_lock(), &hash, &edit)?)
    })
    .await
}

/// Keeps the image edited and split in two along a line as two new files
/// beside it, made from it, in the order they are to be read; the image
/// itself stays as it was. The library is not held while the pixels are
/// worked on. Run on the threads for blocking work.
#[tauri::command]
pub async fn file_edit_split(
    app: AppHandle,
    hash: String,
    edit: Edit,
    split: figures::Split,
) -> CommandResult<[FileView; 2]> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        Ok(library::split_edited(state.library_lock(), &hash, &edit, &split)?)
    })
    .await
}

/// A smaller copy of an image too large to be edited, kept beside it.
#[tauri::command(async)]
pub fn file_smaller_copy(state: State<'_, AppState>, hash: String) -> CommandResult<FileView> {
    Ok(library::smaller_copy(state.library_lock(), &hash)?)
}

/// Where a PDF of the library lies, by its hash; an error where the file
/// is not a PDF, or is not in the library.
pub(super) fn pdf_path(state: &AppState, hash: &str) -> CommandResult<PathBuf> {
    let library = state.library();
    let record = library
        .files
        .get(hash)
        .ok_or_else(|| glaukopis_core::Error::not_found(tr!("core-library-the-file-of-library")))?;
    if files::kind_of(&record.name) != files::FileKind::Pdf {
        return Err(glaukopis_core::Error::invalid(tr!("core-pdf-not-a-pdf")).into());
    }
    Ok(library.attachment_path(&record.path)?)
}

/// What making a PDF of the library smaller will come to, as far as a few of
/// its largest images tell, in a process of its own. Stopped by `ocr_stop`
/// with its ticket.
#[tauri::command]
pub async fn file_pdf_smaller_estimate(
    app: AppHandle,
    hash: String,
    settings: smaller::Settings,
    ticket: Option<String>,
) -> CommandResult<smaller::Estimate> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        let path = pdf_path(&state, &hash)?;
        let asking = Work::begin(ticket);
        Ok(smaller::estimate(&path, &settings, &state.data.work(), &asking.stop)?)
    })
    .await
}

/// What came of making a PDF smaller.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MadeSmaller {
    /// The new file, kept beside the first; none where no image came out smaller.
    pub file: Option<FileView>,
    /// Whether the new file is new to the library: not where the same bytes
    /// were there before, so that taking back what was made never takes them.
    pub new: bool,
    pub before: u64,
    pub after: u64,
    /// How many images the PDF has, and how many were made smaller.
    pub images: usize,
    pub changed: usize,
    /// How many were left as they were.
    pub left_as_they_are: usize,
}

/// Keeps a PDF made from the one with this hash beside it, as
/// `Library::keep_made_pdf` does, and says whether the library had not held
/// the same bytes before.
fn keep_made(state: &AppState, hash: &str, made: &Path, word: &str) -> CommandResult<(FileView, bool)> {
    let mut library = state.library();
    let new = attachments::hash_file(made).map_or(true, |made| library.files.get(&made).is_none());
    let file = library.keep_made_pdf(hash, made, word)?;
    Ok((file, new))
}

/// Makes the PDF at `path`, of the library by this hash, smaller, and keeps
/// what is made beside it.
fn make_smaller(
    state: &AppState,
    hash: &str,
    path: &Path,
    settings: &smaller::Settings,
    tell: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> CommandResult<MadeSmaller> {
    let smaller = smaller::make(path, settings, &state.data.work(), tell, stop)?;
    let (file, new) = match &smaller.file {
        Some(made) => {
            let (file, new) = keep_made(state, hash, made, &tr!("core-pictures-smaller"))?;
            (Some(file), new)
        }
        None => (None, false),
    };
    let made = smaller.made;
    Ok(MadeSmaller {
        file,
        new,
        before: made.before,
        after: made.after,
        images: made.images,
        changed: made.changed,
        left_as_they_are: made.left_as_they_are,
    })
}

/// Makes a PDF of the library smaller by its images in a process of its own,
/// and keeps the result as a new file beside it, given to the same
/// references; the PDF itself is not changed. Stopped by `ocr_stop` with its
/// ticket, and tells how far it has come as a reading does.
#[tauri::command]
pub async fn file_pdf_smaller(
    app: AppHandle,
    hash: String,
    settings: smaller::Settings,
    ticket: Option<String>,
) -> CommandResult<MadeSmaller> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        let path = pdf_path(&state, &hash)?;
        let making = Work::begin(ticket);
        let mut tell = |progress: Progress| making.tell(&app, work::OCR_PROGRESS, progress);
        make_smaller(&state, &hash, &path, &settings, &mut tell, &making.stop)
    })
    .await
}

/// What a PDF of the library holds besides its pages, each kind counted and
/// weighed, read in a process of its own (record 0157). Stopped by
/// `ocr_stop` with its ticket.
#[tauri::command]
pub async fn file_pdf_holds(app: AppHandle, hash: String, ticket: Option<String>) -> CommandResult<holds::Holds> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        let path = pdf_path(&state, &hash)?;
        let asking = Work::begin(ticket);
        Ok(without::holds(&path, &state.data.work(), &asking.stop)?)
    })
    .await
}

/// What a PDF of the library holds of one kind, thing by thing, so that it
/// is seen before a copy is made without it (record 0169); read in a process
/// of its own as the kinds are. Stopped by `ocr_stop` with its ticket.
#[tauri::command]
pub async fn file_pdf_things(
    app: AppHandle,
    hash: String,
    kind: holds::Kind,
    ticket: Option<String>,
) -> CommandResult<glaukopis_core::pdf::things::Things> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        let path = pdf_path(&state, &hash)?;
        let asking = Work::begin(ticket);
        Ok(without::things(&path, kind, &state.data.work(), &asking.stop)?)
    })
    .await
}

/// What came of making a copy of a PDF without what was chosen.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CopiedWithout {
    /// The copy, kept beside the first.
    pub file: FileView,
    /// Whether the copy is new to the library, as `MadeSmaller::new`.
    pub new: bool,
    pub before: u64,
    pub after: u64,
}

/// Makes a copy of the PDF at `path`, of the library by this hash, without
/// what is chosen, and keeps it beside it.
fn copy_without(
    state: &AppState,
    hash: &str,
    path: &Path,
    chosen: &holds::Chosen,
    tell: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> CommandResult<CopiedWithout> {
    let copied = without::copy(path, chosen, &state.data.work(), tell, stop)?;
    let (file, new) = keep_made(state, hash, &copied.file, &tr!("core-pdf-copy-word"))?;
    Ok(CopiedWithout { file, new, before: copied.made.before, after: copied.made.after })
}

/// Makes a copy of a PDF of the library without what is chosen, in a
/// process of its own, and keeps it as a new file beside it, *name
/// (copy).pdf*, given to the same references; the PDF itself is not
/// changed. Stopped by `ocr_stop` with its ticket, and tells how far it has
/// come page by page, as a reading does.
#[tauri::command]
pub async fn file_pdf_copy_without(
    app: AppHandle,
    hash: String,
    chosen: holds::Chosen,
    ticket: Option<String>,
) -> CommandResult<CopiedWithout> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        let path = pdf_path(&state, &hash)?;
        let making = Work::begin(ticket);
        let mut tell = |progress: Progress| making.tell(&app, work::OCR_PROGRESS, progress);
        copy_without(&state, &hash, &path, &chosen, &mut tell, &making.stop)
    })
    .await
}

// ---- many PDFs together (record 0158) ----

/// What came of one file among many: its place among those asked for, its
/// hash, and what came of it, or why it failed.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Each<T> {
    pub index: usize,
    pub hash: String,
    pub value: Option<T>,
    pub failed: Option<String>,
}

fn each_of<T: Clone>(index: usize, hash: &str, answer: &CommandResult<T>) -> Each<T> {
    match answer {
        Ok(value) => Each { index, hash: hash.to_owned(), value: Some(value.clone()), failed: None },
        Err(error) => Each { index, hash: hash.to_owned(), value: None, failed: Some(error.message.clone()) },
    }
}

/// Does `work` for each PDF of the library with these hashes, one after
/// another, never two at once (`pdf::many`): the page is told by
/// `files-progress` of the file at hand, and by `files-each` of what came
/// of each as it comes, a failure as the file's own. Stopped between two
/// files and within one by the work's stop; what was done before is given.
fn each_pdf<T: Serialize + Clone>(
    app: &AppHandle,
    hashes: &[String],
    asked: &Work,
    mut work: impl FnMut(&AppState, usize, &str, &Path) -> CommandResult<T>,
) -> Vec<Each<T>> {
    let state = app.state::<AppState>();
    let total = hashes.len();
    let gone = many::one_after_another(
        hashes,
        &asked.stop,
        |i, hash| {
            let name = state.library().files.get(hash).map(|r| r.name.clone()).unwrap_or_default();
            asked.tell(app, work::FILES_PROGRESS, Count { done: i, total, name });
            let path = pdf_path(&state, hash)?;
            work(&state, i, hash, &path)
        },
        |i, answer| asked.tell(app, work::FILES_EACH, each_of(i, &hashes[i], answer)),
    );
    gone.each.iter().map(|(i, answer)| each_of(*i, &hashes[*i], answer)).collect()
}

/// What making each of these PDFs smaller will come to, as the estimate of
/// one is made, one file after another in a process of its own. Stopped by
/// `files_stop` with its ticket.
#[tauri::command]
pub async fn files_pdf_smaller_estimates(
    app: AppHandle,
    hashes: Vec<String>,
    settings: smaller::Settings,
    ticket: Option<String>,
) -> CommandResult<Vec<Each<smaller::Estimate>>> {
    super::viewer::blocking(move || {
        let asked = Work::begin(ticket);
        Ok(each_pdf(&app, &hashes, &asked, |state, _, _, path| {
            Ok(smaller::estimate(path, &settings, &state.data.work(), &asked.stop)?)
        }))
    })
    .await
}

/// Makes each of these PDFs smaller, one after another, each kept beside
/// its first as one is; no PDF is changed or removed. Stopped by
/// `files_stop` with its ticket: what was made before is given.
#[tauri::command]
pub async fn files_pdf_smaller(
    app: AppHandle,
    hashes: Vec<String>,
    settings: smaller::Settings,
    ticket: Option<String>,
) -> CommandResult<Vec<Each<MadeSmaller>>> {
    super::viewer::blocking(move || {
        let asked = Work::begin(ticket);
        Ok(each_pdf(&app, &hashes, &asked, |state, _, hash, path| {
            make_smaller(state, hash, path, &settings, &mut |_| {}, &asked.stop)
        }))
    })
    .await
}

/// What each of these PDFs holds besides its pages, read one after another.
/// Stopped by `files_stop` with its ticket.
#[tauri::command]
pub async fn files_pdf_holds(
    app: AppHandle,
    hashes: Vec<String>,
    ticket: Option<String>,
) -> CommandResult<Vec<Each<holds::Holds>>> {
    super::viewer::blocking(move || {
        let asked = Work::begin(ticket);
        Ok(each_pdf(&app, &hashes, &asked, |state, _, _, path| {
            Ok(without::holds(path, &state.data.work(), &asked.stop)?)
        }))
    })
    .await
}

/// What one PDF of many is copied without.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChosenOf {
    pub hash: String,
    pub chosen: holds::Chosen,
}

/// Makes a copy of each of these PDFs without what is chosen of it, one
/// after another, each kept beside its first as one is. Stopped by
/// `files_stop` with its ticket: what was made before is given.
#[tauri::command]
pub async fn files_pdf_copy_without(
    app: AppHandle,
    chosen: Vec<ChosenOf>,
    ticket: Option<String>,
) -> CommandResult<Vec<Each<CopiedWithout>>> {
    super::viewer::blocking(move || {
        let asked = Work::begin(ticket);
        let hashes: Vec<String> = chosen.iter().map(|c| c.hash.clone()).collect();
        Ok(each_pdf(&app, &hashes, &asked, |state, i, hash, path| {
            copy_without(state, hash, path, &chosen[i].chosen, &mut |_| {}, &asked.stop)
        }))
    })
    .await
}

/// A copy of an image without what it says of itself, kept beside it
/// (the plan of Snippets, stage 7). Read and written on the threads for
/// blocking work: a TIFF is decoded and written again.
#[tauri::command]
pub async fn file_without_details(app: AppHandle, hash: String) -> CommandResult<FileView> {
    super::viewer::blocking(move || {
        let state = app.state::<AppState>();
        Ok(library::without_details_copy(state.library_lock(), &hash)?)
    })
    .await
}

/// Takes in an image that the interface holds, one that was pasted or
/// dropped from where there are no files, into `folder` or the folder
/// *Images*: as a figure shows it.
#[tauri::command(async)]
pub fn files_add_image(
    state: State<'_, AppState>,
    name: String,
    content: String,
    folder: Option<String>,
) -> CommandResult<FileView> {
    let bytes =
        B64.decode(content.trim()).map_err(|_| glaukopis_core::Error::invalid(tr!("core-pictures-not-whole")))?;
    Ok(state.library().add_image(&name, &bytes, folder.as_deref(), None)?.0)
}

/// Takes in an image that is a file on this computer, dropped on a text or
/// chosen to be a figure, at the top of the files, in no folder (record
/// 0162), and gives the file a figure shows of it: itself, or a copy made
/// beside it. One the library has already stays where it is. The file is
/// copied before the library is held.
#[tauri::command(async)]
pub fn files_take_in_for_figure(state: State<'_, AppState>, path: PathBuf) -> CommandResult<FileView> {
    // What is no image a figure can show is refused before it is taken in.
    glaukopis_core::library::figures::check_image_file(&path)?;
    let dir = state.library().dir().to_owned();
    let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    let stored = attachments::store_file(&dir, &path, &name)?;
    let hash = attachments::hash_of_path(&stored).unwrap_or_default().to_owned();
    let mut library = state.library();
    let taken = files::Taken { stored, folders: Vec::new(), origin: path.display().to_string() };
    library.enter_taken(&[taken], None)?;
    Ok(library.for_figure(&hash)?)
}

/// Sends the images of a project that the server lacks and fetches those
/// that are lacking here. `used` are the images of its figures; with
/// `plain`, one that says something of itself is not sent. Nothing is
/// done for a project that is not shared.
#[tauri::command(async)]
pub fn files_sync(
    state: State<'_, AppState>,
    id: String,
    used: Vec<Used>,
    plain: Option<bool>,
) -> CommandResult<Synced> {
    // A project that is not shared, or no longer there, has nothing to
    // bring together; one whose sharing or token cannot be read fails, lest
    // its figures stop being brought together without a word.
    let (sharing, token) = match state.projects.shared(&id) {
        Ok(shared) => shared,
        Err(e) if matches!(e.kind(), "invalid" | "not-found") => return Ok(Synced::default()),
        Err(e) => return Err(e.into()),
    };
    let client = state.client();
    let remote = Remote::new(&client, &sharing.server)?;
    // Where what a picture says of itself does not go to the others, no picture that says something is sent (record 0148).
    if plain.unwrap_or(false) {
        return Ok(remote.sync_plain_pictures(&sharing.room, &token, state.library_lock(), &used)?);
    }
    Ok(remote.sync_pictures(&sharing.room, &token, state.library_lock(), &used)?)
}

// ---- export ----

/// Writes the files of the selection into the folder `into`, under readable
/// names in the folders of the store, with a `references.bib` beside them
/// where `with_bib` is asked for. The library is copied, and let go before
/// the files are, so that it may be used meanwhile. What was written before
/// it was stopped stays.
#[tauri::command(async)]
pub fn files_export(
    app: AppHandle,
    state: State<'_, AppState>,
    selection: ExportSelection,
    into: String,
    with_bib: Option<bool>,
    ticket: Option<String>,
) -> CommandResult<Exported> {
    let work = Work::begin(ticket);
    let library = {
        let mut library = state.library();
        library.refresh()?;
        library.clone()
    };
    Ok(library.export_files(
        &selection,
        Path::new(&into),
        with_bib.unwrap_or(false),
        &mut work.counter(&app, work::FILES_PROGRESS),
        &work.stop,
    )?)
}
