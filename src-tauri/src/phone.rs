//! The application on a phone: the same core and the same page, in a role of
//! their own, as the window of a note is one. It is the app that collects,
//! *Glaukopis snippets*: it holds no Snippets, and sends what it collected
//! through the inbox of the home. On Android it is what the app starts; on a
//! computer it is `glaukopis --phone`, the same role in a window as narrow as a
//! phone, for trying it, in no launcher and not in the guide.
//!
//! The data folder is made, claimed and read as the application's is, into
//! the same state, which the engine of the synchronization shares, told
//! that this device takes nothing of its home. On Android the folder is
//! `files/data` in the app's own, which no other app reads, the log of the
//! run with it, since a phone has no terminal; on a computer it is never
//! the application's own (`paths::phone_root`).
//!
//! Its page is the phone's own (`src/lib/phone/`): the Inbox, a document
//! opened, a text written, the camera, the settings. It registers the commands that page calls and no others; a
//! test below holds the list.

#[cfg(desktop)]
use std::ffi::OsString;
use std::path::PathBuf;

use tauri::{AppHandle, Manager};

use crate::{commands, door, starting};

/// The label of the phone's window, by which the page knows it is the
/// phone's (`src/lib/shell/windows/phone.ts`) and is allowed what it does
/// (`capabilities/phone.json`, on a computer and on Android). Not the label
/// of the window of a note: that window may close itself, and the phone's
/// must not, since a window that cannot close is how the page knows it
/// stays.
const WINDOW: &str = "phone";

/// The argument by which the application on a computer is the phone.
#[cfg(desktop)]
pub const FLAG: &str = "--phone";

/// The argument, after `--phone`, by which the application makes one round
/// of the door and ends (`door.rs`).
#[cfg(desktop)]
pub const ROUND: &str = "--round";

/// Whether the phone is asked to make one round of the door and end:
/// `--round` among its arguments, wherever it stands.
#[cfg(desktop)]
fn round_asked(args: &[OsString]) -> bool {
    args.iter().skip(1).any(|a| a == ROUND)
}

/// The argument, after `--phone`, by which the application keeps what
/// another app handed over and ends, as the part of the app in Kotlin does
/// through the door (`door::shared`), for trying with no Android: `--share
/// <said> <from>`, `said` the JSON of what was handed over and `from` the
/// folder its files lie in. What came of it is written out as the door
/// gives it, as JSON.
#[cfg(desktop)]
pub const SHARE: &str = "--share";

/// What `--share` was given, the two arguments after it, where it is among
/// the arguments.
#[cfg(desktop)]
fn share_asked(args: &[OsString]) -> Option<(String, PathBuf)> {
    let at = args.iter().skip(1).position(|a| a == SHARE)? + 1;
    let said = args.get(at + 1)?.to_str()?.to_owned();
    let from = PathBuf::from(args.get(at + 2)?);
    Some((said, from))
}

/// Whether the application is asked to be the phone: `--phone` among its
/// arguments, wherever it stands.
#[cfg(desktop)]
pub fn asked(args: &[OsString]) -> bool {
    args.iter().skip(1).any(|a| a == FLAG)
}

pub fn run() {
    #[cfg(target_os = "linux")]
    let compositor_asked = starting::previous_compositor();
    // On a computer the folder is known before anything of Tauri is built,
    // and the application's own is refused: this role is for trying, and
    // never works in the writer's real data.
    #[cfg(desktop)]
    let root: Option<PathBuf> = match glaukopis_core::paths::phone_root() {
        Ok(root) => Some(root),
        Err(error) => {
            eprintln!("glaukopis {FLAG}: {error}");
            std::process::exit(2);
        }
    };
    // `--round`: the door's round, as Android makes it with the app closed,
    // for trying; nothing of Tauri is built, and the program ends with 0
    // for done and 1 for to be tried again.
    #[cfg(desktop)]
    if let Some(root) = &root
        && round_asked(&std::env::args_os().collect::<Vec<_>>())
    {
        std::process::exit(door::FOLDER.round(root, "").code());
    }
    // `--share`: what another app handed over, kept as the door keeps it
    // with no window, for trying; the program ends once it is kept.
    #[cfg(desktop)]
    if let Some(root) = &root
        && let Some((said, from)) = share_asked(&std::env::args_os().collect::<Vec<_>>())
    {
        println!("{}", door::shared(root, "", &said, &from));
        std::process::exit(0);
    }
    #[cfg(mobile)]
    let root: Option<PathBuf> = None;
    let built = tauri::Builder::default()
        .setup(move |app| {
            // As in the application, nothing in setup returns an error, lest Tauri panic with it.
            let root = match root.clone().map(Ok).unwrap_or_else(|| own_folder(app.handle())) {
                Ok(root) => root,
                Err(error) => {
                    eprintln!("Glaukopis on a phone has no folder for its data: {error}");
                    app.handle().exit(1);
                    return Ok(());
                }
            };
            let log = crate::log::start(&root);
            #[cfg(target_os = "linux")]
            starting::say_compositor(compositor_asked);
            tracing::info!(data = %root.display(), "Glaukopis on a phone");
            starting::tell_the_windows(app.handle());
            // What a round with the app closed opened in this process is
            // taken over as it is (`door.rs`); else the folder is opened, and
            // the engine made, told this device takes the notes alone.
            let opening = || starting::opening(root.clone(), false, None, starting::speak_as_chosen);
            match door::FOLDER.for_role(opening) {
                door::Given::Ready(state, sync, windows) => {
                    let _ = windows.set(app.handle().clone());
                    // A text is written as the window of a snippet writes one, into the inbox.
                    let writing = glaukopis_core::notebook::note_window::NoteWindow::new(state.data.clone());
                    app.manage(commands::notewindow::NoteWindowState(Ok(writing)));
                    app.manage(*state);
                    app.manage(sync.clone());
                    // What an earlier version sent from the inbox is taken out of it before the
                    // page exists, which takes the rest in and makes documents of it.
                    if let Err(error) = sync.clear_sent_before() {
                        tracing::warn!(%error, "what was sent from the inbox before could not be taken out of it");
                    }
                    if let Err(error) = make_window(app.handle()) {
                        starting::failed(app.handle(), &error, log.as_deref());
                        return Ok(());
                    }
                    if let Err(error) = sync.run() {
                        tracing::error!(%error, "the thread of the synchronization could not be started");
                    }
                }
                door::Given::InUse(root) => starting::in_use(app.handle(), &root),
                door::Given::Failed(error) => starting::failed(app.handle(), &error, log.as_deref()),
            }
            Ok(())
        })
        // The system's picker, to choose the pictures and files collected.
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            // Of the system.
            commands::system::system_info,
            commands::system::languages,
            commands::system::language_set,
            commands::system::log_page,
            commands::system::file_read,
            commands::system::settings_load,
            commands::system::settings_set,
            commands::notices::notices_take,
            commands::clipboard::clipboard_read,
            // What is collected put into the phone's own inbox, from which the page makes documents.
            commands::collected::collected_take,
            commands::notebook::notebook_inbox_take,
            commands::notebook::notebook_inbox_made,
            // A file the page holds, sent piece by piece, and taken in by `collected_take`.
            commands::notebook::notebook_take_piece,
            commands::notebook::notebook_take_dropped,
            // A text written, as the window of a snippet writes one, and put into the inbox by `note_window_send`.
            commands::notewindow::note_window_start,
            commands::notewindow::note_window_keep,
            commands::notewindow::note_window_send,
            commands::notewindow::note_window_add_bytes,
            commands::notewindow::note_window_add_stored,
            commands::notewindow::note_window_file_path,
            // The kinds of paragraph and of words that such a text can be of, with the types that bring them.
            commands::templates::templates_list,
            commands::templates::templates_kinds,
            // The documents and folders of the Inbox, and their changes, as a computer's list makes them.
            commands::projects::project_list,
            commands::projects::project_create,
            commands::projects::project_date,
            commands::projects::project_rename,
            commands::projects::project_delete,
            commands::projects::folders_list,
            commands::projects::folder_create,
            commands::projects::folder_rename,
            commands::projects::folder_move,
            commands::projects::folder_delete,
            commands::projects::project_move_to_folder,
            commands::projects::favourites_list,
            // A document opened, and its changes written.
            commands::projects::project_load,
            commands::projects::project_append,
            commands::projects::project_save_state,
            commands::projects::project_save_view,
            commands::projects::project_kept,
            commands::projects::project_save_kept,
            commands::projects::project_sources,
            commands::projects::project_save_sources,
            // What comes in made a document (`documentsOf`), its files put among the library's.
            commands::notebook::notebook_take_image,
            commands::notebook::notebook_file,
            commands::notebook::notebook_to_library,
            commands::notebook::notebook_device,
            // The files of the library's store, read and added, as a picture is put into a text.
            commands::files::files_list,
            commands::files::file_path,
            commands::files::file_small,
            commands::files::files_add_image,
            // What a text shows of the design of its document, and its numbers.
            commands::design::design_shown,
            commands::design::design_numbers,
            // Of the server, looked at before a home is started or joined.
            commands::sharing::sharing_server,
            // Of the synchronization.
            commands::sync::sync_status,
            commands::sync::sync_device,
            commands::sync::sync_start,
            commands::sync::sync_join,
            commands::sync::sync_home,
            commands::sync::sync_code,
            commands::sync::sync_rename,
            commands::sync::sync_remove,
            commands::sync::sync_stop,
            commands::sync::sync_now,
            commands::sync::sync_front,
            commands::sync::sync_unsent,
        ])
        .build(starting::context());
    match built {
        Ok(app) => app.run(|_, event| {
            if let tauri::RunEvent::Exit = event {
                tracing::info!("Glaukopis on a phone ends")
            }
        }),
        Err(error) => {
            eprintln!("Glaukopis on a phone could not be built: {error}");
            tracing::error!(%error, "Glaukopis on a phone could not be built");
        }
    }
}

/// The data folder in the app's own folder on Android: `files/data`, so that
/// the web view and the system keep theirs beside it.
fn own_folder(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_data_dir().map(|own| own.join("files").join("data")).map_err(|e| e.to_string())
}

/// Makes the phone's window. On a computer it is as narrow as a phone, made
/// hidden and shown by its page as every window there is; on Android a
/// window has no measures to set.
fn make_window(app: &AppHandle) -> tauri::Result<()> {
    let builder = tauri::WebviewWindowBuilder::new(app, WINDOW, tauri::WebviewUrl::default());
    #[cfg(desktop)]
    {
        let mut builder = builder
            .title("Glaukopis")
            .inner_size(412.0, 915.0)
            .min_inner_size(320.0, 480.0)
            .resizable(true)
            .visible(false);
        if starting::testing() {
            builder = builder.initialization_script("window.__glaukopisTesting = true;");
        }
        let window = builder.build()?;
        starting::watch(&window);
        starting::show_late(&window);
    }
    #[cfg(mobile)]
    builder.build()?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn capability(text: &str) -> (Vec<String>, Vec<String>) {
        let value: serde_json::Value = serde_json::from_str(text).unwrap();
        let strings = |key: &str| -> Vec<String> {
            value[key].as_array().unwrap().iter().map(|v| v.as_str().unwrap().to_owned()).collect()
        };
        (strings("windows"), strings("permissions"))
    }

    #[test]
    fn the_phones_window_may_not_close_itself_on_a_computer_or_on_a_phone() {
        let (computer_windows, computer) = capability(include_str!("../capabilities/phone.json"));
        let (phone_windows, phone) = capability(include_str!("../../src-phone/capabilities/phone.json"));
        assert_eq!(computer_windows, vec![WINDOW.to_owned()]);
        assert_eq!(phone_windows, vec![WINDOW.to_owned()]);
        for permission in computer.iter().chain(&phone) {
            assert!(!permission.contains("close") && !permission.contains("destroy"), "{permission}");
        }
        let mut expected = phone.clone();
        expected.push("core:window:allow-show".to_owned());
        assert_eq!(computer, expected, "the computer's has the phone's and leave to show the window, nothing more");
    }

    /// The commands registered for the phone, read from this file's source.
    fn registered() -> Vec<String> {
        let source = include_str!("phone.rs");
        let start = source.find("generate_handler![").unwrap();
        let end = start + source[start..].find("])").unwrap();
        source[start..end]
            .lines()
            .filter_map(|line| line.trim().strip_prefix("commands::"))
            .map(|path| path.trim_end_matches(',').rsplit("::").next().unwrap().to_owned())
            .collect()
    }

    #[test]
    fn the_phone_registers_the_commands_of_its_page_and_no_others() {
        let mut have = registered();
        have.sort();
        let mut want: Vec<String> = [
            "system_info",
            "languages",
            "language_set",
            "log_page",
            "file_read",
            "settings_load",
            "settings_set",
            "notices_take",
            "clipboard_read",
            "collected_take",
            "notebook_inbox_take",
            "notebook_inbox_made",
            "favourites_list",
            "notebook_take_piece",
            "notebook_take_dropped",
            "note_window_start",
            "note_window_keep",
            "note_window_send",
            "note_window_add_bytes",
            "note_window_add_stored",
            "note_window_file_path",
            "templates_list",
            "templates_kinds",
            "sharing_server",
            "sync_status",
            "sync_device",
            "sync_start",
            "sync_join",
            "sync_home",
            "sync_code",
            "sync_rename",
            "sync_remove",
            "sync_stop",
            "sync_now",
            "sync_front",
            "sync_unsent",
            "project_list",
            "project_create",
            "project_date",
            "project_rename",
            "project_delete",
            "folders_list",
            "folder_create",
            "folder_rename",
            "folder_move",
            "folder_delete",
            "project_move_to_folder",
            "project_load",
            "project_append",
            "project_save_state",
            "project_save_view",
            "project_kept",
            "project_save_kept",
            "project_sources",
            "project_save_sources",
            "notebook_take_image",
            "notebook_file",
            "notebook_to_library",
            "notebook_device",
            "files_list",
            "file_path",
            "file_small",
            "files_add_image",
            "design_shown",
            "design_numbers",
        ]
        .map(str::to_owned)
        .to_vec();
        want.sort();
        assert_eq!(have, want);
        for refused in ["notebook_load", "snippets_load"] {
            assert!(!have.iter().any(|c| c == refused), "{refused} is not the phone's: it holds no Snippets");
        }
        assert!(!have.iter().any(|c| c.starts_with("surface_")), "the surfaces are a computer's");
    }

    #[test]
    fn the_phone_is_asked_for_by_its_argument_wherever_it_stands() {
        let args = |list: &[&str]| list.iter().map(OsString::from).collect::<Vec<_>>();
        assert!(asked(&args(&["glaukopis", "--phone"])));
        assert!(asked(&args(&["glaukopis", "-psn_0_1", "--phone"])));
        assert!(!asked(&args(&["glaukopis"])));
        assert!(!asked(&args(&["--phone"])), "the program's own name is not an argument");
    }

    #[test]
    fn a_round_is_asked_for_by_its_argument_wherever_it_stands_after_the_program() {
        let args = |list: &[&str]| list.iter().map(OsString::from).collect::<Vec<_>>();
        assert!(round_asked(&args(&["glaukopis", "--phone", "--round"])));
        assert!(round_asked(&args(&["glaukopis", "--round", "--phone"])));
        assert!(!round_asked(&args(&["glaukopis", "--phone"])));
        assert!(!round_asked(&args(&["--round"])), "the program's own name is not an argument");
    }

    #[test]
    fn a_thing_shared_is_given_by_the_two_arguments_after_its_own() {
        let args = |list: &[&str]| list.iter().map(OsString::from).collect::<Vec<_>>();
        assert_eq!(
            share_asked(&args(&["glaukopis", "--phone", "--share", "{}", "/tmp/from"])),
            Some(("{}".to_owned(), PathBuf::from("/tmp/from")))
        );
        assert_eq!(share_asked(&args(&["glaukopis", "--phone", "--share", "{}"])), None, "the folder is wanted");
        assert_eq!(share_asked(&args(&["glaukopis", "--phone"])), None);
        assert_eq!(share_asked(&args(&["--share", "{}", "/tmp"])), None, "the program's own name is not an argument");
    }
}
