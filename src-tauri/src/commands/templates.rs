//! Commands for templates: what a document of a kind consists of (ADR 0038).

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

/// The design of a type, how its text looks and its pages are made: its own,
/// or that of the nearest it is based on, or the plain one.
#[tauri::command(async)]
pub fn templates_design(state: State<'_, AppState>, id: String) -> CommandResult<serde_json::Value> {
    Ok(state.templates.design_of(&id))
}
