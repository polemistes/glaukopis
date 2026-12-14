//! Commands for what the window shows of the design of a document where its
//! text is written: how tables and figures stand, and the numbers of its
//! headings, figures, tables and formulas, as its pages have them
//! (`crates/core/src/export/form/window.rs`). Mirrors `src/lib/api/design.ts`.

use glaukopis_core::export::form::window::{self, DesignSaid, Numbers, NumbersAsked, Shown};

use super::viewer::blocking;
use crate::error::CommandResult;

/// What a text shows of a design.
#[tauri::command]
pub async fn design_shown(said: DesignSaid) -> CommandResult<Shown> {
    blocking(move || Ok(window::shown(said))).await
}

/// The numbers of a document, which is sent without its texts.
#[tauri::command]
pub async fn design_numbers(asked: NumbersAsked) -> CommandResult<Numbers> {
    blocking(move || Ok(window::numbers(asked))).await
}
