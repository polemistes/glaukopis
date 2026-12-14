//! Commands for templates: what a document of a kind consists of (ADR 0038).

use std::collections::BTreeMap;

use tauri::State;

use glaukopis_core::templates::{Template, TemplateSummary};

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
