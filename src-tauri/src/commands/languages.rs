//! Commands for the languages of spelling and of OCR that are imported:
//! those there are, those a server offers, importing one from
//! the server, and taking one away. What fetches or writes is
//! done away from the window.

use serde::Serialize;
use tauri::State;

use glaukopis_core::languages::{self, Installed, Kind, Offered};

use crate::error::CommandResult;
use crate::state::AppState;

/// What a server offers, and which server it is.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Offer {
    pub server: String,
    pub packages: Vec<Offered>,
}

/// The server asked of, or the one the settings say, or the project's own.
fn server(state: &AppState, asked: Option<String>) -> String {
    match asked.filter(|s| !s.trim().is_empty()) {
        Some(server) => server.trim().to_owned(),
        None => languages::server(state.setting("languagesServer").as_deref()),
    }
}

/// After a language is imported or taken away: spelling looks for its
/// dictionaries anew, or Tesseract is given its languages anew.
fn changed(state: &AppState, kind: Kind) {
    match kind {
        Kind::Spelling => state.spelling.forget(),
        Kind::Ocr => {
            state.discover_tools();
        }
    }
    // The other windows read the languages again.
    glaukopis_core::changes::changed(glaukopis_core::changes::Area::Languages);
}

/// The languages that are imported.
#[tauri::command(async)]
pub fn languages_installed(state: State<'_, AppState>) -> CommandResult<Vec<Installed>> {
    Ok(state.languages().installed())
}

/// What a server offers: the one asked of, or the one of the settings.
#[tauri::command(async)]
pub fn languages_offered(state: State<'_, AppState>, server: Option<String>) -> CommandResult<Offer> {
    let server = self::server(&state, server);
    let index = languages::index(&server)?;
    Ok(Offer { server, packages: index.packages })
}

/// Fetches a package from the server and imports it.
#[tauri::command(async)]
pub fn languages_install(
    state: State<'_, AppState>,
    server: Option<String>,
    offered: Offered,
) -> CommandResult<Installed> {
    let server = self::server(&state, server);
    let bytes = languages::fetch(&server, &offered)?;
    let installed = state.languages().install(&offered, &bytes)?;
    changed(&state, installed.kind);
    Ok(installed)
}

/// Takes away a language that was imported.
#[tauri::command(async)]
pub fn languages_remove(state: State<'_, AppState>, kind: Kind, name: String) -> CommandResult<()> {
    state.languages().remove(kind, &name)?;
    changed(&state, kind);
    Ok(())
}
