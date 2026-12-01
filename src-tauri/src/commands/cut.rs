//! Commands of a part of the screen cut (record 0164): those of the windows
//! that mark, in the role `glaukopis --cut` (`crate::cut`). Mirrors
//! `src/lib/api/cut.ts`.

use glaukopis_core::notebook::cut::Rect;
use tauri::ipc::Response;
use tauri::{AppHandle, Manager, State, WebviewWindow};

use super::viewer::blocking;
use crate::cut::{Cutting, FRAME_WINDOW, View};
use crate::error::{CommandError, CommandResult};

fn no_view() -> CommandError {
    CommandError { kind: "not-found", message: glaukopis_core::tr!("core-cut-empty") }
}

/// What the window that asks shows: the size of its part of the picture,
/// and how.
#[tauri::command(async)]
pub fn cut_view(window: WebviewWindow, state: State<'_, Cutting>) -> CommandResult<View> {
    state.view(window.label()).ok_or_else(no_view)
}

/// The pixels the window that asks shows, four bytes each (red, green,
/// blue, opaque), row after row, as bytes: no encoding, so that the still
/// screen is drawn at once.
#[tauri::command]
pub async fn cut_pixels(app: AppHandle, window: WebviewWindow) -> CommandResult<Response> {
    let label = window.label().to_owned();
    blocking(move || app.state::<Cutting>().pixels(&label).map(Response::new).ok_or_else(no_view)).await
}

/// The window that asks shows the still screen: it is said in the log, with
/// how long it took from the start. The frame of the same part again is
/// shown for a moment, and the role ends.
#[tauri::command(async)]
pub fn cut_shown(app: AppHandle, window: WebviewWindow, state: State<'_, Cutting>) {
    state.shown(window.label());
    if window.label() == FRAME_WINDOW {
        crate::cut::end_after_frame(app, &window);
    }
}

/// Cuts the rectangle marked in the window that asks, in the pixels of its
/// part of the picture, and puts it into the notebook's inbox; then ends.
#[tauri::command]
pub async fn cut_make(app: AppHandle, window: WebviewWindow, rect: Rect) -> CommandResult<()> {
    let label = window.label().to_owned();
    let made = blocking(move || {
        app.state::<Cutting>()
            .make(&label, rect)
            .map_err(|message| CommandError { kind: "invalid", message })
            .map(|_| app)
    })
    .await;
    match made {
        Ok(app) => {
            app.exit(0);
            Ok(())
        }
        Err(error) => {
            tracing::error!(error = error.message, "the part of the screen could not be put into the inbox");
            window.app_handle().exit(2);
            Err(error)
        }
    }
}

/// Gives the cut up: nothing is cut, and the role ends.
#[tauri::command(async)]
pub fn cut_give_up(app: AppHandle, state: State<'_, Cutting>) {
    state.give_up();
    app.exit(0);
}
