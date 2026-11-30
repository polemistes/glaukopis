//! Commands for templates: what a document of a kind consists of (ADR 0038).

use tauri::State;

use glaukopis_core::formats::DocumentFormat;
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

#[tauri::command(async)]
pub fn templates_save(state: State<'_, AppState>, template: Template) -> CommandResult<Template> {
    Ok(state.templates.save(template)?)
}

/// What a type comes to: the look of the plain document, with the
/// writer's changes of it, and of every type down to it laid over each
/// other (record 0149).
#[tauri::command(async)]
pub fn templates_come_to(state: State<'_, AppState>, id: String) -> CommandResult<DocumentFormat> {
    Ok(state.templates.comes_to(&id)?)
}

/// The writer's changes of the plain document; nothing where there are none.
#[tauri::command(async)]
pub fn templates_plain_changes(state: State<'_, AppState>) -> CommandResult<Option<serde_json::Value>> {
    Ok(state.templates.plain_changes())
}

/// Keeps the writer's changes of the plain document, in place of those before.
#[tauri::command(async)]
pub fn templates_save_plain(state: State<'_, AppState>, look: serde_json::Value) -> CommandResult<()> {
    Ok(state.templates.save_plain(look)?)
}

/// Takes the writer's changes of the plain document away.
#[tauri::command(async)]
pub fn templates_reset_plain(state: State<'_, AppState>) -> CommandResult<()> {
    Ok(state.templates.reset_plain()?)
}

#[tauri::command(async)]
pub fn templates_delete(state: State<'_, AppState>, id: String) -> CommandResult<()> {
    Ok(state.templates.delete(&id)?)
}
