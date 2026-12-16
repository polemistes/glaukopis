//! Commands for templates: what a document of a kind consists of (ADR 0038).

use std::collections::BTreeMap;
use std::path::Path;

use tauri::{AppHandle, State};

use glaukopis_core::templates::{Template, TemplateSummary, TypeBefore};

use crate::error::CommandResult;
use crate::state::AppState;

#[tauri::command(async)]
pub fn templates_list(state: State<'_, AppState>) -> CommandResult<Vec<TemplateSummary>> {
    Ok(state.templates.list())
}

#[tauri::command(async)]
pub fn templates_get(state: State<'_, AppState>, id: String) -> CommandResult<Template> {
    Ok(state.templates.get_or_default(&id))
}

/// The document types of the writer's own that an earlier version kept, each
/// by its id with the type that comes with Glaukopis nearest to it, and the
/// reference style it said where that is another.
#[tauri::command(async)]
pub fn templates_before(state: State<'_, AppState>) -> CommandResult<BTreeMap<String, TypeBefore>> {
    Ok(state.templates.nearest_before(&state.data.types_before()))
}

/// Saves a type of the writer's own, whole: under its id where it is one of
/// theirs, else under a new one made of its name (the plan of the typesetting,
/// step 22). Returns it as the list has it.
#[tauri::command(async)]
pub fn templates_save_own(state: State<'_, AppState>, template: Template) -> CommandResult<TemplateSummary> {
    Ok(state.templates.save_own(template)?)
}

/// Takes a type of the writer's own away.
#[tauri::command(async)]
pub fn templates_delete_own(state: State<'_, AppState>, id: String) -> CommandResult<()> {
    Ok(state.templates.delete_own(&id)?)
}

/// Writes a type of the writer's own as one file at `path`, with the fonts
/// and pictures it carries and its style where that is one of their own.
#[tauri::command(async)]
pub fn templates_write_file(app: AppHandle, state: State<'_, AppState>, id: String, path: String) -> CommandResult<()> {
    let version = app.package_info().version.to_string();
    // The library is not held while the file is written: a copy of it is enough.
    let library = state.library().clone();
    Ok(state.templates.write_file(&id, Path::new(&path), &state.styles, &library, &version)?)
}

/// Takes in a type from its file, among the writer's own, with its fonts,
/// pictures and style. Returns it as the list has it.
#[tauri::command(async)]
pub fn templates_take_in(state: State<'_, AppState>, path: String) -> CommandResult<TemplateSummary> {
    Ok(state.templates.take_in_file(Path::new(&path), &state.styles, state.library_lock())?)
}

/// The design of a type, how its text looks and its pages are made: its own,
/// or that of the nearest it is based on, or the plain one.
#[tauri::command(async)]
pub fn templates_design(state: State<'_, AppState>, id: String) -> CommandResult<serde_json::Value> {
    Ok(state.templates.design_of(&id))
}

/// The design of a type with options of the few choices it names taken, by
/// the ids of the choices (sketch 1 of the typesetting).
#[tauri::command(async)]
pub fn templates_design_with(
    state: State<'_, AppState>,
    id: String,
    chosen: BTreeMap<String, String>,
) -> CommandResult<serde_json::Value> {
    Ok(state.templates.design_with(&id, &chosen))
}

/// Which option of each of the choices a type names a design has: the first
/// whose design it holds whole; a choice of which it has none is not named.
#[tauri::command(async)]
pub fn templates_chosen_in(
    state: State<'_, AppState>,
    id: String,
    design: serde_json::Value,
) -> CommandResult<BTreeMap<String, String>> {
    Ok(state.templates.chosen_in(&id, &design))
}

/// A design with what a document says otherwise laid in, as a type of the
/// writer's own holds it whole: without the pages laid by hand and what is
/// said of one element by its id (step 22 of the typesetting), which are given
/// back apart for the document to keep. The plain design where none is given.
#[tauri::command(async)]
pub fn templates_design_for_type(
    design: Option<serde_json::Value>,
    changes: Vec<serde_json::Map<String, serde_json::Value>>,
) -> CommandResult<glaukopis_core::pages::design::ForType> {
    let said = design.unwrap_or_else(glaukopis_core::pages::design::Design::plain_said);
    Ok(glaukopis_core::pages::design::Design::for_type(said, &changes).map_err(glaukopis_core::error::Error::from)?)
}
