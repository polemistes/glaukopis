//! Commands for the surfaces (the plan `docs/plans/the-inbox-and-surfaces.md`,
//! stage 2): things of their own, each a document kept as a project's is
//! (`glaukopis_core::surfaces`), which passes through as bytes as a
//! project's does. A computer's alone. Mirrors `src/lib/api/surfaces.ts`.

use base64::Engine;
use base64::engine::general_purpose::STANDARD as B64;
use serde::Serialize;
use tauri::ipc::{Request, Response};
use tauri::{AppHandle, Emitter, EventTarget, Manager, State, WebviewWindow};

use glaukopis_core::surfaces::SurfaceInfo;

use super::projects::{put_part, with_head};
use crate::error::CommandResult;
use crate::state::AppState;

/// A surface in the trash: its name there, and what is said of it.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TrashedSurface {
    pub entry: String,
    pub info: SurfaceInfo,
}

#[tauri::command(async)]
pub fn surface_list(state: State<'_, AppState>) -> CommandResult<Vec<SurfaceInfo>> {
    Ok(state.surfaces.list()?)
}

/// Makes a surface, which holds nothing until the page first opens it.
#[tauri::command(async)]
pub fn surface_create(app: AppHandle, state: State<'_, AppState>, name: String) -> CommandResult<SurfaceInfo> {
    let made = state.surfaces.create(&name)?;
    super::sync::touched(&app);
    Ok(made)
}

/// Names a surface as its list shows it; its top element is named by the page.
#[tauri::command(async)]
pub fn surface_rename(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
    name: String,
) -> CommandResult<SurfaceInfo> {
    let renamed = state.surfaces.rename(&id, &name)?;
    super::sync::touched(&app);
    Ok(renamed)
}

#[tauri::command(async)]
pub fn surface_delete(app: AppHandle, state: State<'_, AppState>, id: String) -> CommandResult<()> {
    state.surfaces.delete(&id)?;
    super::sync::touched(&app);
    Ok(())
}

#[tauri::command(async)]
pub fn surface_trash(state: State<'_, AppState>) -> CommandResult<Vec<TrashedSurface>> {
    Ok(state.surfaces.trash()?.into_iter().map(|(entry, info)| TrashedSurface { entry, info }).collect())
}

#[tauri::command(async)]
pub fn surface_restore(app: AppHandle, state: State<'_, AppState>, entry: String) -> CommandResult<SurfaceInfo> {
    let back = state.surfaces.restore(&entry)?;
    super::sync::touched(&app);
    Ok(back)
}

#[tauri::command(async)]
pub fn surface_purge(app: AppHandle, state: State<'_, AppState>, entry: String) -> CommandResult<()> {
    state.surfaces.purge(&entry)?;
    super::sync::touched(&app);
    Ok(())
}

/// A surface as it is on disk, as bytes, as a project is sent
/// (`project_load`): what is said of it, in JSON; its state, which is empty
/// where there is none; and the changes after it. Each part has its length
/// before it, and the changes their number.
#[tauri::command(async)]
pub fn surface_load(state: State<'_, AppState>, id: String) -> CommandResult<Response> {
    let loaded = state.surfaces.load(&id)?;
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
    time: Option<i64>,
}

/// Adds a change made here to the log of a surface, written at the time
/// said, in milliseconds since 1970 (now, where it is not said). The change
/// is the bytes of the request, after what it says of itself. It is passed
/// to every other window, which applies it to the surface where it has it
/// open, and in a moment to the writer's other computers.
#[tauri::command(async)]
pub fn surface_append(window: WebviewWindow, state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    let (head, update) = with_head::<AppendHead>(&request)?;
    let time = head.time.unwrap_or_else(glaukopis_core::projects::history::now_ms);
    state.surfaces.append_change(&head.id, &update, true, time)?;
    let from = window.label().to_owned();
    let passed = SurfaceUpdate { id: head.id, update: B64.encode(&update) };
    let others = |target: &EventTarget| matches!(target, EventTarget::WebviewWindow { label } if *label != from);
    if let Err(error) = window.emit_filter(SURFACE_UPDATE, passed, others) {
        tracing::warn!(%error, "a change of a surface was not passed to the other windows");
    }
    super::sync::touched(window.app_handle());
    Ok(())
}

/// The event by which a change to a surface is passed to the other windows.
pub const SURFACE_UPDATE: &str = "surface-update";

/// A change to a surface, as one window wrote it or another computer did,
/// for the windows: the update of its document, in base64.
#[derive(Clone, Serialize)]
pub struct SurfaceUpdate {
    pub id: String,
    pub update: String,
}

#[derive(serde::Deserialize)]
struct SaveHead {
    id: String,
    /// The name of its top element, which is the surface's.
    name: Option<String>,
}

/// Saves the whole state of a surface, which is the bytes of the request
/// after what it says of itself.
#[tauri::command(async)]
pub fn surface_save_state(
    app: AppHandle,
    state: State<'_, AppState>,
    request: Request<'_>,
) -> CommandResult<SurfaceInfo> {
    let (head, document) = with_head::<SaveHead>(&request)?;
    let info = state.surfaces.save_state(&head.id, &document, head.name.as_deref())?;
    super::sync::touched(&app);
    Ok(info)
}
