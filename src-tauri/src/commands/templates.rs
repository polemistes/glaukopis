//! Commands for templates: what a document of a kind consists of.

use std::collections::BTreeMap;
use std::path::Path;

use tauri::{AppHandle, Manager, State};

use glaukopis_core::templates::{KindsOfType, Template, TemplateSummary, Templates};

use crate::error::CommandResult;
use crate::state::AppState;

/// The document types: those of the application, or of the window of a note, which has these and nothing else of the application.
fn types<T>(app: &AppHandle, asked: impl FnOnce(&Templates) -> T) -> T {
    match app.try_state::<AppState>() {
        Some(state) => asked(&state.templates),
        None => asked(&app.state::<Templates>()),
    }
}

#[tauri::command(async)]
pub fn templates_list(app: AppHandle) -> CommandResult<Vec<TemplateSummary>> {
    Ok(types(&app, Templates::list))
}

/// The kinds of paragraph and of words that each type brings, with how they look.
#[tauri::command(async)]
pub fn templates_kinds(app: AppHandle) -> CommandResult<Vec<KindsOfType>> {
    Ok(types(&app, Templates::kinds))
}

#[tauri::command(async)]
pub fn templates_get(state: State<'_, AppState>, id: String) -> CommandResult<Template> {
    Ok(state.templates.get_or_default(&id))
}

/// Saves a type of the writer's own, whole: under its id where it is one of
/// theirs, else under a new one made of its name. Returns it as the list has
/// it.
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
/// the ids of the choices.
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
/// writer's own holds it whole, with its row of pages: without what is said of
/// the pages of one element by its id, which is given back apart for the
/// document to keep. The plain design where none is given.
#[tauri::command(async)]
pub fn templates_design_for_type(
    design: Option<serde_json::Value>,
    changes: Vec<serde_json::Map<String, serde_json::Value>>,
) -> CommandResult<glaukopis_core::pages::ForType> {
    let said = design.unwrap_or_else(glaukopis_core::pages::Design::plain_said);
    Ok(glaukopis_core::pages::Design::for_type(said, &changes).map_err(glaukopis_core::error::Error::from)?)
}
