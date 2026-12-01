//! Commands of a part of the screen cut (record 0164): those of the windows
//! that mark, in the role `glaukopis --cut` (`crate::cut`), and the one by
//! which the application starts that role for its own window. Mirrors
//! `src/lib/api/cut.ts`.

use std::process::Command;
use std::time::Duration;

use glaukopis_core::notebook::cut::{FLAG, Rect};
use tauri::ipc::Response;
use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};

use super::notebook::NOTEBOOK_INBOX;
use super::viewer::blocking;
use crate::cut::{Cutting, View};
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
/// how long it took from the start. The window that lies under the pointer
/// takes the keys, so that Esc gives the cut up there.
#[tauri::command(async)]
pub fn cut_shown(window: WebviewWindow, state: State<'_, Cutting>) {
    state.shown(window.label());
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

/// A part of the screen cut from the application: its window that asks is
/// put away first (hidden, which every desktop does, where some cannot
/// minimise), so that it is not what is cut; the role `--cut` is started as
/// a child, the same that a key of the system starts, and waited for; the
/// window is brought back, and told that something may lie in the inbox.
#[tauri::command]
pub async fn cut_from_window(window: WebviewWindow) -> CommandResult<()> {
    blocking(move || {
        let program = std::env::current_exe().map_err(|e| glaukopis_core::Error::io("the program", e))?;
        if let Err(error) = window.hide() {
            tracing::warn!(%error, "the window was not put away before the cut");
        }
        // The desktop takes it off the screen, and draws what was under it, before the screen is read.
        std::thread::sleep(Duration::from_millis(350));
        let ended = Command::new(program).arg(FLAG).status();
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
        let status = ended.map_err(|e| glaukopis_core::Error::io("the program", e))?;
        tracing::info!(code = ?status.code(), "the cut of a part of the screen ended");
        if let Err(error) = window.emit(NOTEBOOK_INBOX, ()) {
            tracing::warn!(%error, "the window was not told of what lies in the notebook's inbox");
        }
        Ok(())
    })
    .await
}
