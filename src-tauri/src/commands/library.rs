//! Commands for the reference library.

use std::path::Path;

use serde::Serialize;
use tauri::{AppHandle, State};
use tauri_plugin_opener::OpenerExt;

use glaukopis_core::duplicates::{self, Group};
use glaukopis_core::files::attachments::StoredFile;
use glaukopis_core::i18n::tr;
use glaukopis_core::import::{PlanMatch, SummaryLite, fill_missing};
use glaukopis_core::library::Library;
use glaukopis_core::references::{Collection, Draft, Entry, EntryView, Summary};

use crate::error::{CommandError, CommandResult};
use crate::state::AppState;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LibraryListing {
    pub entries: Vec<Summary>,
    pub collections: Vec<Collection>,
    pub warnings: Vec<String>,
    pub file: String,
}

/// An entry with all that the form shows.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EntryFull {
    #[serde(flatten)]
    pub view: EntryView,
    pub files: Vec<StoredFile>,
    pub collections: Vec<String>,
}

pub(crate) fn full(library: &Library, entry: &Entry) -> EntryFull {
    EntryFull {
        view: entry.view(),
        files: library.attachments_of(&entry.id).unwrap_or_default(),
        collections: library.collections.of_entry(&entry.id),
    }
}

pub(crate) fn listing(library: &Library) -> LibraryListing {
    LibraryListing {
        entries: library.summaries(),
        collections: library.collections.list.clone(),
        warnings: library.warnings.clone(),
        file: library.file().display().to_string(),
    }
}

#[tauri::command(async)]
pub fn library_list(state: State<'_, AppState>) -> CommandResult<LibraryListing> {
    let mut library = state.library();
    library.refresh()?;
    library.take_reread();
    Ok(listing(&library))
}

/// Looks whether the library file was changed from outside, now or before a
/// change of one entry read it, and if so returns the new listing.
#[tauri::command(async)]
pub fn library_refresh(state: State<'_, AppState>) -> CommandResult<Option<LibraryListing>> {
    let mut library = state.library();
    library.refresh()?;
    Ok(if library.take_reread() { Some(listing(&library)) } else { None })
}

#[tauri::command(async)]
pub fn library_get(state: State<'_, AppState>, id: String) -> CommandResult<EntryFull> {
    let library = state.library();
    let entry =
        library.resolve(&id).ok_or_else(|| glaukopis_core::Error::not_found(tr!("core-library-the-reference")))?;
    Ok(full(&library, entry))
}

/// Several entries at once, for a project that shows the references it uses.
/// Ids that are not found are left out.
#[tauri::command(async)]
pub fn library_get_many(state: State<'_, AppState>, ids: Vec<String>) -> CommandResult<Vec<EntryFull>> {
    let library = state.library();
    Ok(ids.iter().filter_map(|id| library.resolve(id)).map(|e| full(&library, e)).collect())
}

/// Works as a document keeps them, by the ids it cites them by. Ids that
/// are not found are left out.
#[tauri::command(async)]
pub fn library_kept(state: State<'_, AppState>, ids: Vec<String>) -> CommandResult<Vec<EntryView>> {
    Ok(state.library().kept(&ids))
}

#[tauri::command(async)]
pub fn library_add(state: State<'_, AppState>, draft: Draft) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.add(&draft)?;
    Ok(full(&library, &entry))
}

#[tauri::command(async)]
pub fn library_update(state: State<'_, AppState>, id: String, draft: Draft) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.update(&id, &draft)?;
    Ok(full(&library, &entry))
}

/// Gives a reference the key of what it is in Zotero, so that citations
/// Zotero made of it are found as certain from then on.
#[tauri::command(async)]
pub fn library_add_zotero_keys(state: State<'_, AppState>, id: String, keys: Vec<String>) -> CommandResult<EntryFull> {
    let mut library = state.library();
    library.add_zotero_keys(&id, &keys)?;
    let entry = library.require(&id)?.clone();
    Ok(full(&library, &entry))
}

/// Keeps what the user has written about a work, for all projects.
#[tauri::command(async)]
pub fn library_set_note(state: State<'_, AppState>, id: String, text: String) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.set_note(&id, &text)?;
    Ok(full(&library, &entry))
}

#[tauri::command(async)]
pub fn library_remove(state: State<'_, AppState>, ids: Vec<String>, with_files: Option<bool>) -> CommandResult<usize> {
    Ok(state.library().remove(&ids, with_files.unwrap_or(false))?)
}

#[tauri::command(async)]
pub fn library_source(state: State<'_, AppState>, id: String) -> CommandResult<String> {
    Ok(state.library().source(&id)?)
}

#[tauri::command(async)]
pub fn library_update_source(state: State<'_, AppState>, id: String, source: String) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.update_from_source(&id, &source)?;
    Ok(full(&library, &entry))
}

/// The source a draft would have, for showing it before the entry exists.
#[tauri::command(async)]
pub fn library_draft_source(draft: Draft) -> CommandResult<String> {
    Ok(draft.to_entry().to_bib(false, false))
}

#[tauri::command(async)]
pub fn library_parse_source(source: String) -> CommandResult<Draft> {
    Ok(glaukopis_core::references::draft_from_source(&source)?)
}

/// The key an entry would be given.
#[tauri::command(async)]
pub fn library_suggest_key(state: State<'_, AppState>, draft: Draft, except: Option<String>) -> CommandResult<String> {
    Ok(state.library().suggest_key(&draft, except.as_deref()))
}

/// Entries of the library that a draft may be a duplicate of.
#[tauri::command(async)]
pub fn library_find_matches(
    state: State<'_, AppState>,
    draft: Draft,
    except: Option<String>,
) -> CommandResult<Vec<PlanMatch>> {
    let library = state.library();
    let entries = library.entries();
    let index = library.duplicates_index();
    let print = duplicates::fingerprint(&draft.to_entry());
    let except_index = except.as_ref().and_then(|id| entries.iter().position(|e| &e.id == id));
    Ok(index
        .find(&print, except_index)
        .into_iter()
        .map(|m| {
            let e = &entries[m.index];
            PlanMatch {
                id: e.id.clone(),
                certainty: m.certainty.into(),
                reasons: m.reasons.into_iter().map(Into::into).collect(),
                summary: SummaryLite::from(&e.summary()),
                gains: fill_missing(e, &draft).1,
            }
        })
        .collect())
}

#[tauri::command(async)]
pub fn library_duplicates(state: State<'_, AppState>) -> CommandResult<Vec<Group>> {
    // Looked for in a copy: with many entries it takes a while, and the library is not held meanwhile.
    let entries = state.library().entries().to_vec();
    Ok(duplicates::find_groups(&entries))
}

/// A draft in which `kept` has been given what it lacks from `absorbed`, as a
/// starting point for the user's own merge.
#[tauri::command(async)]
pub fn library_merge_preview(state: State<'_, AppState>, kept: String, absorbed: String) -> CommandResult<Draft> {
    let library = state.library();
    let a = library.require(&kept)?;
    let b = library.require(&absorbed)?;
    Ok(fill_missing(a, &Draft::from_entry(b)).0)
}

#[tauri::command(async)]
pub fn library_merge(
    state: State<'_, AppState>,
    kept: String,
    absorbed: String,
    draft: Draft,
) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.merge(&kept, &absorbed, &draft)?;
    Ok(full(&library, &entry))
}

#[tauri::command(async)]
pub fn library_export(
    state: State<'_, AppState>,
    path: String,
    ids: Option<Vec<String>>,
    with_files: bool,
) -> CommandResult<usize> {
    let library = state.library();
    let text = library.export(ids.as_deref(), with_files);
    let count = text.matches("\n@").count() + usize::from(text.starts_with('@'));
    glaukopis_core::fsutil::write_atomic(Path::new(&path), text.as_bytes())?;
    Ok(count)
}

// ---- collections ----

#[tauri::command(async)]
pub fn collection_create(
    state: State<'_, AppState>,
    name: String,
    parent: Option<String>,
) -> CommandResult<Collection> {
    Ok(state.library().collection_create(&name, parent.as_deref())?)
}

#[tauri::command(async)]
pub fn collection_rename(state: State<'_, AppState>, id: String, name: String) -> CommandResult<()> {
    Ok(state.library().collection_rename(&id, &name)?)
}

#[tauri::command(async)]
pub fn collection_move(state: State<'_, AppState>, id: String, parent: Option<String>) -> CommandResult<()> {
    Ok(state.library().collection_move(&id, parent.as_deref())?)
}

#[tauri::command(async)]
pub fn collection_delete(state: State<'_, AppState>, id: String) -> CommandResult<()> {
    Ok(state.library().collection_delete(&id)?)
}

#[tauri::command(async)]
pub fn collection_add(state: State<'_, AppState>, id: String, entries: Vec<String>) -> CommandResult<usize> {
    Ok(state.library().collection_add(&id, &entries)?)
}

#[tauri::command(async)]
pub fn collection_remove(state: State<'_, AppState>, id: String, entries: Vec<String>) -> CommandResult<()> {
    Ok(state.library().collection_remove(&id, &entries)?)
}

#[tauri::command(async)]
pub fn collection_list(state: State<'_, AppState>) -> CommandResult<Vec<Collection>> {
    Ok(state.library().collections.list.clone())
}

// ---- attachments ----

#[tauri::command(async)]
pub fn attachment_add(state: State<'_, AppState>, id: String, paths: Vec<String>) -> CommandResult<EntryFull> {
    // The files are read and copied into the store with the library free, and linked after.
    let (name, dir) = state.library().file_name_of(&id)?;
    let mut stored = Vec::new();
    for p in &paths {
        stored.push((glaukopis_core::files::attachments::store_file(&dir, Path::new(p), &name)?, p));
    }
    let mut library = state.library();
    let mut last = library.require(&id)?.clone();
    for (s, from) in &stored {
        last = library.attach_stored(&id, s, Some(from))?;
    }
    Ok(full(&library, &last))
}

#[tauri::command(async)]
pub fn attachment_remove(state: State<'_, AppState>, id: String, path: String) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.detach(&id, &path)?;
    Ok(full(&library, &entry))
}

/// Takes every file from a reference at once; the files stay in the library.
#[tauri::command(async)]
pub fn attachment_remove_all(state: State<'_, AppState>, id: String) -> CommandResult<EntryFull> {
    let mut library = state.library();
    let entry = library.detach_all(&id)?;
    Ok(full(&library, &entry))
}

/// Opens a stored file in the program the system uses for its kind. A
/// program or a script is not opened: the system would start it, and a file
/// that came with notes or documents written elsewhere may be made for that.
#[tauri::command(async)]
pub fn attachment_open(app: AppHandle, state: State<'_, AppState>, path: String) -> CommandResult<()> {
    let absolute = openable(&state, &path)?;
    app.opener()
        .open_path(absolute.display().to_string(), None::<&str>)
        .map_err(|e| CommandError { kind: "open", message: e.to_string() })
}

/// Opens a stored file in a program named: one the writer
/// chose for files of its type, by where it is (on macOS, an application).
#[tauri::command(async)]
pub fn attachment_open_with(
    app: AppHandle,
    state: State<'_, AppState>,
    path: String,
    program: String,
) -> CommandResult<()> {
    let absolute = openable(&state, &path)?;
    app.opener()
        .open_path(absolute.display().to_string(), Some(program.as_str()))
        .map_err(|e| CommandError { kind: "open", message: e.to_string() })
}

/// Asks which program a stored file is opened in, by the system's own
/// window where it has one (`chooser.rs`), which opens the file itself.
/// False where it has none: the interface then asks for the program as a
/// file.
#[tauri::command(async)]
pub fn attachment_open_asking(state: State<'_, AppState>, path: String) -> CommandResult<bool> {
    let absolute = openable(&state, &path)?;
    crate::chooser::open_asking(&absolute).map_err(|message| CommandError { kind: "open", message })
}

/// Where a stored file is, to be opened in another program: one that is
/// there, and no program or script, which the system would start.
fn openable(state: &State<'_, AppState>, path: &str) -> CommandResult<std::path::PathBuf> {
    let absolute = state.library().attachment_path(path)?;
    if !absolute.is_file() {
        return Err(glaukopis_core::Error::not_found(tr!("core-library-the-file", path = &absolute)).into());
    }
    let name = absolute.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    if glaukopis_core::files::is_program(&name) {
        let message = tr!("core-library-file-is-program", name = name.as_str());
        return Err(glaukopis_core::Error::Refused { kind: "program", message }.into());
    }
    Ok(absolute)
}

/// Shows a stored file in the file manager.
#[tauri::command(async)]
pub fn attachment_reveal(app: AppHandle, state: State<'_, AppState>, path: String) -> CommandResult<()> {
    let absolute = state.library().attachment_path(&path)?;
    app.opener().reveal_item_in_dir(&absolute).map_err(|e| CommandError { kind: "open", message: e.to_string() })
}
