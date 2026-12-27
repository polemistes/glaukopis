//! Commands for projects. The document itself passes through as bytes, as
//! it is: a project that is opened, and every change that is saved, is sent
//! without being written out in text for the journey.

use std::collections::BTreeMap;

use base64::Engine;
use base64::engine::general_purpose::STANDARD as B64;
use serde::Serialize;
use serde::de::DeserializeOwned;
use tauri::ipc::{InvokeBody, Request, Response};
use tauri::{Emitter, EventTarget, Manager, State, WebviewWindow};

use glaukopis_core::i18n::tr;
use glaukopis_core::projects::{Folder, HistoryEntry, Place, ProjectInfo, Summary};

use crate::error::{CommandError, CommandResult};
use crate::state::AppState;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Trashed {
    pub entry: String,
    pub info: ProjectInfo,
}

/// What a request of bytes says of itself before them, and the bytes: the
/// body is the length of what it says (four bytes, least first), that in
/// JSON, and the bytes. See `api/projects.ts`.
pub(crate) fn with_head<T: DeserializeOwned>(request: &Request<'_>) -> CommandResult<(T, Vec<u8>)> {
    let unread = |why: String| CommandError { kind: "invalid", message: tr!("core-projects-not-base64", error = why) };
    let owned;
    let body: &[u8] = match request.body() {
        InvokeBody::Raw(body) => body,
        // On Android the page cannot send a body by Tauri's own protocol, and
        // its bytes come as JSON (found on the emulator: every change of the
        // notebook was refused, and nothing written on the phone was kept).
        InvokeBody::Json(value) => {
            owned = bytes_of_json(value).ok_or_else(|| unread("not bytes".into()))?;
            &owned
        }
    };
    let size = body.get(..4).map(|b| u32::from_le_bytes([b[0], b[1], b[2], b[3]]) as usize);
    let Some(head) = size.and_then(|n| body.get(4..4 + n)) else { return Err(unread("too short".into())) };
    let said = serde_json::from_slice(head).map_err(|e| unread(e.to_string()))?;
    Ok((said, body[4 + head.len()..].to_vec()))
}

/// Bytes as JSON gives them: an array of numbers, or an object whose keys
/// are the places, as `JSON.stringify` writes a `Uint8Array`. Nothing where
/// it is neither, or a number is no byte.
fn bytes_of_json(value: &serde_json::Value) -> Option<Vec<u8>> {
    let byte = |v: &serde_json::Value| v.as_u64().and_then(|n| u8::try_from(n).ok());
    match value {
        serde_json::Value::Array(items) => items.iter().map(byte).collect(),
        serde_json::Value::Object(places) => {
            let mut out = vec![0u8; places.len()];
            for (place, v) in places {
                *out.get_mut(place.parse::<usize>().ok()?)? = byte(v)?;
            }
            Some(out)
        }
        _ => None,
    }
}

/// Parts one after another, each with its length before it (four bytes, least first).
pub(crate) fn put_part(out: &mut Vec<u8>, part: &[u8]) {
    out.extend_from_slice(&(part.len() as u32).to_le_bytes());
    out.extend_from_slice(part);
}

#[tauri::command(async)]
pub fn project_list(state: State<'_, AppState>) -> CommandResult<Vec<ProjectInfo>> {
    Ok(state.projects.list()?)
}

#[tauri::command(async)]
pub fn project_create(
    state: State<'_, AppState>,
    name: String,
    id: Option<String>,
    folder: Option<String>,
) -> CommandResult<ProjectInfo> {
    Ok(match id {
        Some(id) => state.projects.create_with_id(&id, &name, folder.as_deref())?,
        None => state.projects.create_in(&name, folder.as_deref())?,
    })
}

/// Says when a project was made, where it was made of a thing collected before.
#[tauri::command(async)]
pub fn project_date(state: State<'_, AppState>, id: String, made: String) -> CommandResult<ProjectInfo> {
    Ok(state.projects.date(&id, &made)?)
}

#[tauri::command(async)]
pub fn project_rename(state: State<'_, AppState>, id: String, name: String) -> CommandResult<ProjectInfo> {
    Ok(state.projects.rename(&id, &name)?)
}

#[tauri::command(async)]
pub fn project_describe(state: State<'_, AppState>, id: String, description: String) -> CommandResult<ProjectInfo> {
    Ok(state.projects.update_info(&id, |info| info.description = description.trim().to_owned())?)
}

#[tauri::command(async)]
pub fn project_delete(state: State<'_, AppState>, id: String) -> CommandResult<()> {
    Ok(state.projects.delete(&id)?)
}

#[tauri::command(async)]
pub fn project_trash(state: State<'_, AppState>) -> CommandResult<Vec<Trashed>> {
    Ok(state.projects.trash()?.into_iter().map(|(entry, info)| Trashed { entry, info }).collect())
}

#[tauri::command(async)]
pub fn project_restore(state: State<'_, AppState>, entry: String) -> CommandResult<ProjectInfo> {
    Ok(state.projects.restore(&entry)?)
}

#[tauri::command(async)]
pub fn project_purge(state: State<'_, AppState>, entry: String) -> CommandResult<()> {
    Ok(state.projects.purge(&entry)?)
}

/// A new project that holds what the project held at an earlier time.
#[tauri::command(async)]
pub fn project_copy_from_history(
    state: State<'_, AppState>,
    id: String,
    entry: String,
    name: String,
) -> CommandResult<ProjectInfo> {
    Ok(state.projects.copy_from_history(&id, &entry, &name)?)
}

#[tauri::command(async)]
pub fn project_duplicate(state: State<'_, AppState>, id: String, name: String) -> CommandResult<ProjectInfo> {
    Ok(state.projects.duplicate(&id, &name)?)
}

/// A project as it is on disk, as bytes: what is known of it, in JSON; its
/// state, which is empty where there is none; and the changes after it. Each
/// part has its length before it, and the changes their number.
#[tauri::command(async)]
pub fn project_load(state: State<'_, AppState>, id: String) -> CommandResult<Response> {
    let loaded = state.projects.load(&id)?;
    let info = serde_json::to_vec(&loaded.info).map_err(glaukopis_core::Error::from)?;
    let size =
        info.len() + loaded.state.as_ref().map_or(0, Vec::len) + loaded.updates.iter().map(Vec::len).sum::<usize>();
    let mut out = Vec::with_capacity(size + 4 * (loaded.updates.len() + 3));
    put_part(&mut out, &info);
    put_part(&mut out, loaded.state.as_deref().unwrap_or_default());
    out.extend_from_slice(&(loaded.updates.len() as u32).to_le_bytes());
    for update in &loaded.updates {
        put_part(&mut out, update);
    }
    Ok(Response::new(out))
}

#[derive(serde::Deserialize)]
struct AppendHead {
    id: String,
    here: Option<bool>,
    time: Option<i64>,
    /// Whether the writer wrote nothing of it: what the application writes
    /// into a project by itself (`sync::wrote`).
    quiet: Option<bool>,
}

/// Adds a change to the log: made here or received from another, and when it
/// was written, in milliseconds since 1970 (now, where it is not said). The
/// change is the bytes of the request, after what it says of itself.
///
/// The change is passed to every other window, which applies it to the
/// project where it has it open, as one written there: a project
/// open in two windows is one document.
#[tauri::command(async)]
pub fn project_append(window: WebviewWindow, state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    let (head, update) = with_head::<AppendHead>(&request)?;
    let time = head.time.unwrap_or_else(glaukopis_core::projects::history::now_ms);
    state.projects.append_change(&head.id, &update, head.here.unwrap_or(true), time)?;
    // What the writer wrote here is marked, for the engine that tells the
    // writer's other computers whether the two wrote apart.
    if head.here.unwrap_or(true)
        && !head.quiet.unwrap_or(false)
        && let Ok(dir) = state.projects.dir(&head.id)
    {
        glaukopis_core::sync::wrote::mark(&dir);
    }
    let from = window.label().to_owned();
    let passed = ProjectUpdate { id: head.id, update: B64.encode(&update) };
    let others = |target: &EventTarget| matches!(target, EventTarget::WebviewWindow { label } if *label != from);
    if let Err(error) = window.emit_filter(PROJECT_UPDATE, passed, others) {
        tracing::warn!(%error, "a change was not passed to the other windows");
    }
    // And, in a moment, to the writer's other computers.
    super::sync::touched(window.app_handle());
    Ok(())
}

/// The event by which a change to a project is passed to the other windows.
pub const PROJECT_UPDATE: &str = "project-update";

/// A change to a project, as one window wrote it, for the others: the
/// update of its document, in base64.
#[derive(Clone, Serialize)]
pub struct ProjectUpdate {
    pub id: String,
    pub update: String,
}

#[derive(serde::Deserialize)]
struct SaveHead {
    id: String,
    summary: Option<Summary>,
    keep: Option<bool>,
}

/// Saves the whole state, which is the bytes of the request after what it
/// says of itself. With `keep`, where the full history of the project is on,
/// what the log held is kept in it.
#[tauri::command(async)]
pub fn project_save_state(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
    request: Request<'_>,
) -> CommandResult<ProjectInfo> {
    let (head, document) = with_head::<SaveHead>(&request)?;
    let info = state.projects.save_state_keeping(&head.id, &document, head.summary, head.keep.unwrap_or(false))?;
    super::sync::touched(&app);
    Ok(info)
}

#[derive(serde::Deserialize)]
struct KeepHead {
    id: String,
}

/// Keeps a whole state of the project, the bytes of the request after what
/// it says of itself, among its earlier versions, whatever was kept just
/// before: the project as it stood before the application brought it into
/// the shape of this version by itself.
#[tauri::command(async)]
pub fn project_keep_version(state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    let (head, whole) = with_head::<KeepHead>(&request)?;
    state.projects.keep_version(&head.id, &whole, true)?;
    Ok(())
}

/// Remembers where the user was in the project. `written` names what this window has written there and not sent,
/// or has sent or given up since: see `Projects::save_view`.
#[tauri::command(async)]
pub fn project_save_view(
    state: State<'_, AppState>,
    id: String,
    view: serde_json::Value,
    written: Vec<String>,
) -> CommandResult<()> {
    Ok(state.projects.save_view(&id, view, &written)?)
}

/// Where things came from that is kept on this computer for a project,
/// where it does not follow the project to the others: null
/// where nothing is.
#[tauri::command(async)]
pub fn project_kept(state: State<'_, AppState>, id: String) -> CommandResult<serde_json::Value> {
    Ok(state.projects.kept(&id)?)
}

/// Keeps where things came from for a project on this computer; null where
/// nothing is to be kept.
#[tauri::command(async)]
pub fn project_save_kept(state: State<'_, AppState>, id: String, kept: serde_json::Value) -> CommandResult<()> {
    Ok(state.projects.save_kept(&id, &kept)?)
}

/// The sources of a project, as the page kept them: null where
/// none were kept.
#[tauri::command(async)]
pub fn project_sources(state: State<'_, AppState>, id: String) -> CommandResult<serde_json::Value> {
    Ok(state.projects.info(&id)?.sources)
}

/// Keeps the sources of a project, on this computer alone.
#[tauri::command(async)]
pub fn project_save_sources(state: State<'_, AppState>, id: String, sources: serde_json::Value) -> CommandResult<()> {
    state.projects.update_info(&id, |info| info.sources = sources)?;
    Ok(())
}

// ---- folders, and the form of the page of projects ----

/// Where folders and projects were put by hand on the map of the projects.
#[tauri::command(async)]
pub fn owl_places(state: State<'_, AppState>) -> CommandResult<BTreeMap<String, Place>> {
    Ok(state.projects.places()?)
}

/// Puts things on the map of the projects, or lets them be placed by themselves (none); returns all the places.
#[tauri::command(async)]
pub fn owl_places_set(
    state: State<'_, AppState>,
    changes: BTreeMap<String, Option<Place>>,
) -> CommandResult<BTreeMap<String, Place>> {
    Ok(state.projects.set_places(&changes)?)
}

/// The favourite projects, by id, in the order they were made favourites.
#[tauri::command(async)]
pub fn favourites_list(state: State<'_, AppState>) -> CommandResult<Vec<String>> {
    Ok(state.projects.favourites()?)
}

/// Makes a project a favourite or takes it off; returns the favourites.
#[tauri::command(async)]
pub fn favourite_set(state: State<'_, AppState>, id: String, on: bool) -> CommandResult<Vec<String>> {
    Ok(state.projects.set_favourite(&id, on)?)
}

#[tauri::command(async)]
pub fn folders_list(state: State<'_, AppState>) -> CommandResult<Vec<Folder>> {
    Ok(state.projects.folders()?)
}

#[tauri::command(async)]
pub fn folder_create(
    state: State<'_, AppState>,
    name: String,
    parent: Option<String>,
    id: Option<String>,
) -> CommandResult<Folder> {
    Ok(match id {
        Some(id) => state.projects.folder_create_with_id(&id, &name, parent.as_deref())?,
        None => state.projects.folder_create(&name, parent.as_deref())?,
    })
}

#[tauri::command(async)]
pub fn folder_rename(state: State<'_, AppState>, id: String, name: String) -> CommandResult<Folder> {
    Ok(state.projects.folder_rename(&id, &name)?)
}

/// Whether the list of projects shows a folder open when the application starts.
#[tauri::command(async)]
pub fn folder_set_open(state: State<'_, AppState>, id: String, open: bool) -> CommandResult<Folder> {
    Ok(state.projects.folder_set_open(&id, open)?)
}

/// Puts a folder in another, or at the top with no parent. Refused where it would lie under itself.
#[tauri::command(async)]
pub fn folder_move(state: State<'_, AppState>, id: String, parent: Option<String>) -> CommandResult<Folder> {
    Ok(state.projects.folder_move(&id, parent.as_deref())?)
}

/// Deletes a folder; what was in it moves up to where it was.
#[tauri::command(async)]
pub fn folder_delete(state: State<'_, AppState>, id: String) -> CommandResult<()> {
    Ok(state.projects.folder_delete(&id)?)
}

#[tauri::command(async)]
pub fn project_move_to_folder(
    state: State<'_, AppState>,
    id: String,
    folder: Option<String>,
) -> CommandResult<ProjectInfo> {
    Ok(state.projects.move_to_folder(&id, folder.as_deref())?)
}

/// Which form the list of projects shows, "list" (the folders) or "recent":
/// with `kind`, remembers it; without, says which was remembered, or "list".
#[tauri::command(async)]
pub fn projects_shown(state: State<'_, AppState>, kind: Option<String>) -> CommandResult<String> {
    if let Some(kind) = kind {
        state.projects.set_shown(&kind)?;
        return Ok(kind);
    }
    let shown = state.projects.shown()?;
    Ok(if shown.is_empty() { "list".to_owned() } else { shown })
}

#[tauri::command(async)]
pub fn project_history(state: State<'_, AppState>, id: String) -> CommandResult<Vec<HistoryEntry>> {
    Ok(state.projects.history(&id)?)
}

#[tauri::command(async)]
pub fn project_history_state(state: State<'_, AppState>, id: String, entry: String) -> CommandResult<String> {
    Ok(B64.encode(state.projects.history_state(&id, &entry)?))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bytes_come_as_json_on_android_as_an_array_or_an_object_of_places() {
        assert_eq!(bytes_of_json(&serde_json::json!([3, 0, 255])), Some(vec![3, 0, 255]));
        assert_eq!(bytes_of_json(&serde_json::json!({"1": 7, "0": 2})), Some(vec![2, 7]));
        assert_eq!(bytes_of_json(&serde_json::json!([256])), None);
        assert_eq!(bytes_of_json(&serde_json::json!({"0": 1, "5": 2})), None, "a place missing");
        assert_eq!(bytes_of_json(&serde_json::json!("AAEC")), None);
    }
}
