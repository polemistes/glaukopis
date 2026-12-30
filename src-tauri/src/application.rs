//! The application on a computer: the data folder found (the one the writer
//! chose, a move under way finished first), its windows made once what
//! their commands ask for is there, a second start that opens another
//! window, and every command of the windows. Its first window's page is
//! `App.svelte` (`src/main.ts`).

use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};

use glaukopis_core::i18n::tr;
use glaukopis_core::paths::{self, default_root};
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};

use crate::{commands, log, starting, state};

/// The application on a computer: its windows, and every command of theirs.
pub fn run() {
    #[cfg(target_os = "linux")]
    let compositor_asked = starting::previous_compositor();
    // Where the data is: the folder the writer chose, where a file in the
    // settings place says so, else the usual one. A move under
    // way is finished first, before anything is open in either folder.
    let place = paths::settings_place();
    let from_environment = paths::data_dir_from_environment();
    let moving = (!from_environment)
        .then(|| paths::location(&place).ok().flatten())
        .flatten()
        .and_then(|location| location.moving_from.map(|from| (from, location.folder)));
    let moved = moving.map(|(from, to)| {
        let finished = paths::finish_move(&place);
        (from, to, finished)
    });
    let root = paths::chosen_root(&place);
    let chosen = !from_environment && matches!(paths::location(&place), Ok(Some(_)));
    // The log is begun in the folder the data is in; a chosen folder that is
    // not there, its disk unplugged, is not made by it, and the log goes to
    // the usual folder.
    let usual = default_root();
    let log_root = root.as_deref().ok().filter(|root| !chosen || root.is_dir()).unwrap_or(usual.as_path());
    let log_file = log::start(log_root);
    match &moved {
        Some((from, to, Ok(_))) => {
            tracing::info!(from = %from.display(), to = %to.display(), "the data folder was moved")
        }
        Some((from, to, Err(error))) => {
            tracing::error!(from = %from.display(), to = %to.display(), %error, "the data folder could not be moved");
            let (from, to, error) = (from.clone(), to.clone(), error.to_string());
            glaukopis_core::notices::tell(move || {
                tr!("core-data-move-failed", from = &from, to = &to, error = error.as_str())
            });
        }
        None => {}
    }
    // PDFs are read in a process of their own, this program started anew, so
    // that one a library loses itself in cannot take the machine's memory.
    match std::env::current_exe() {
        Ok(exe) => glaukopis_core::isolated::set_program(exe),
        Err(error) => tracing::warn!(%error, "PDFs are read within the application"),
    }
    #[cfg(target_os = "linux")]
    starting::say_compositor(compositor_asked);

    // Started again while it runs, Glaukopis opens a new window of the one
    // that runs, first of the plugins, as the plugin asks. Not
    // where GLAUKOPIS_DATA_DIR says where the data is: the scripts set it,
    // and must never reach a Glaukopis someone works in through the session
    // bus they share; and a portable installation keeps to its folder. There
    // the claim on the folder meets a second start, as it does where the
    // plugin cannot work.
    let builder = tauri::Builder::default();
    #[cfg(desktop)]
    let builder = if paths::data_dir_from_environment() {
        builder
    } else {
        builder.plugin(tauri_plugin_single_instance::init(|app, _arguments, _folder| started_again(app)))
    };
    let built = builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .setup(move |app| {
            // Nothing in setup returns an error: Tauri would panic with it, and
            // started from the desktop the program would vanish without a word.
            // What goes wrong is said in a dialog, after which the program ends.
            starting::tell_the_windows(app.handle());
            let start = Start { log: log_file.clone(), resources: app.path().resource_dir().ok() };
            match &root {
                Ok(root) => start.open(app.handle(), root.clone(), chosen),
                Err(error) => start.failed(app.handle(), error),
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::system::system_info,
            commands::system::newer_version,
            commands::system::settings_load,
            commands::system::settings_set,
            commands::system::languages,
            commands::system::language_set,
            commands::system::reveal_path,
            commands::system::file_write,
            commands::system::file_read,
            commands::system::file_text,
            commands::system::zip_read,
            commands::system::zip_write,
            commands::system::log_page,
            commands::system::data_folder_check,
            commands::system::data_folder_move,
            commands::system::data_folder_use,
            commands::system::app_restart,
            commands::system::window_new,
            commands::system::first_converts,
            commands::notices::notices_take,
            commands::clipboard::clipboard_read,
            commands::clipboard::clipboard_files,
            commands::clipboard::clipboard_text,
            commands::library::library_list,
            commands::library::library_refresh,
            commands::library::library_get,
            commands::library::library_get_many,
            commands::library::library_kept,
            commands::library::library_add,
            commands::library::library_update,
            commands::library::library_set_note,
            commands::library::library_add_zotero_keys,
            commands::library::library_remove,
            commands::library::library_source,
            commands::library::library_update_source,
            commands::library::library_draft_source,
            commands::library::library_parse_source,
            commands::library::library_suggest_key,
            commands::library::library_find_matches,
            commands::library::library_duplicates,
            commands::library::library_merge_preview,
            commands::library::library_merge,
            commands::library::library_export,
            commands::library::collection_create,
            commands::library::collection_rename,
            commands::library::collection_move,
            commands::library::collection_delete,
            commands::library::collection_add,
            commands::library::collection_remove,
            commands::library::collection_list,
            commands::library::attachment_add,
            commands::library::attachment_remove,
            commands::library::attachment_remove_all,
            commands::library::attachment_open,
            commands::library::attachment_open_with,
            commands::library::attachment_open_asking,
            commands::library::attachment_reveal,
            commands::files::files_list,
            commands::files::files_folder_create,
            commands::files::files_folder_rename,
            commands::files::files_folder_move,
            commands::files::files_folder_delete,
            commands::files::file_rename,
            commands::files::files_name_by_reference,
            commands::files::files_left_empty,
            commands::files::files_remove,
            commands::files::files_move,
            commands::files::files_assign,
            commands::files::files_unassign,
            commands::files::file_assign,
            commands::files::file_unassign,
            commands::files::file_path,
            commands::files::files_stop,
            commands::files::files_identify,
            commands::files::file_find_reference,
            commands::files::files_take_in,
            commands::files::file_small,
            commands::files::file_set_alt,
            commands::files::file_bookmarks_set,
            commands::files::file_for_figure,
            commands::files::file_edit_facts,
            commands::files::file_edit_preview,
            commands::files::file_edit_keep,
            commands::files::file_edit_fold,
            commands::files::file_edit_skew,
            commands::files::file_edit_split,
            commands::files::file_smaller_copy,
            commands::files::file_without_details,
            commands::files::file_pdf_smaller_estimate,
            commands::files::file_pdf_smaller,
            commands::files::file_pdf_holds,
            commands::files::file_pdf_things,
            commands::files::file_pdf_copy_without,
            commands::files::files_pdf_smaller_estimates,
            commands::files::files_pdf_smaller,
            commands::files::files_pdf_holds,
            commands::files::files_pdf_copy_without,
            commands::files::files_add_image,
            commands::files::files_take_in_for_figure,
            commands::files::files_sync,
            commands::files::files_export,
            commands::import::import_bib_file,
            commands::import::import_bib_text,
            commands::import::import_apply,
            commands::sources::lookup_find,
            commands::sources::lookup_acknowledgements,
            commands::sources::import_pdfs,
            commands::sources::import_pdfs_stop,
            commands::sources::zotero_find,
            commands::sources::zotero_inspect,
            commands::sources::zotero_collections,
            commands::sources::import_zotero,
            commands::sources::zotero_done,
            commands::projects::project_list,
            commands::projects::project_create,
            commands::projects::project_date,
            commands::projects::project_rename,
            commands::projects::project_describe,
            commands::projects::project_delete,
            commands::projects::project_trash,
            commands::projects::project_restore,
            commands::projects::project_purge,
            commands::projects::project_copy_from_history,
            commands::projects::project_duplicate,
            commands::projects::project_load,
            commands::projects::project_append,
            commands::projects::project_keep_version,
            commands::notebook::notebook_load,
            commands::notebook::notebook_take_files,
            commands::notebook::notebook_pdf_pages,
            commands::splitting::notebook_image_folds,
            commands::splitting::notebook_split_images,
            commands::splitting::notebook_edit_images,
            commands::notebook::notebook_take_image,
            commands::notebook::notebook_file,
            commands::notebook::notebook_to_library,
            commands::notebook::snippets_load,
            commands::notebook::notebook_inbox_waiting,
            commands::notebook::notebook_inbox_take,
            commands::notebook::notebook_inbox_made,
            commands::notebook::notebook_device,
            commands::notebook::firefox_setup,
            commands::notebook::firefox_set_up,
            commands::notebook::firefox_remove,
            commands::surfaces::surface_list,
            commands::surfaces::surface_create,
            commands::surfaces::surface_rename,
            commands::surfaces::surface_delete,
            commands::surfaces::surface_trash,
            commands::surfaces::surface_restore,
            commands::surfaces::surface_purge,
            commands::surfaces::surface_load,
            commands::surfaces::surface_append,
            commands::surfaces::surface_save_state,
            commands::notes::notes_look,
            commands::notes::notes_read,
            commands::notes::notes_read_stop,
            commands::projects::project_save_state,
            commands::projects::project_save_view,
            commands::projects::project_sources,
            commands::projects::project_save_sources,
            commands::projects::project_kept,
            commands::projects::project_save_kept,
            commands::projectfile::project_file_write,
            commands::projectfile::project_file_read,
            commands::projectfile::project_file_take_in,
            commands::readable::project_readable_write,
            commands::readable::project_readable_read,
            commands::projectfile::project_file_references,
            commands::projectfile::project_file_settle,
            commands::projects::project_history,
            commands::projects::folders_list,
            commands::projects::folder_create,
            commands::projects::folder_rename,
            commands::projects::folder_move,
            commands::projects::folder_set_open,
            commands::projects::folder_delete,
            commands::projects::project_move_to_folder,
            commands::projects::favourites_list,
            commands::projects::favourite_set,
            commands::history::history_read,
            commands::history::history_room,
            commands::history::history_delete,
            commands::history::history_merge,
            commands::history::history_cut,
            commands::history::history_archive_read,
            commands::math::math_render,
            commands::tables::table_read,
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
            commands::sync::project_apart,
            commands::sync::project_apart_seen,
            commands::sharing::sharing_server,
            commands::sharing::sharing_read_invitation,
            commands::sharing::sharing_publish,
            commands::sharing::sharing_join,
            commands::sharing::sharing_ticket,
            commands::sharing::sharing_room,
            commands::sharing::sharing_invite,
            commands::sharing::sharing_withdraw,
            commands::sharing::sharing_remove_member,
            commands::sharing::sharing_rename,
            commands::sharing::sharing_end,
            commands::sharing::sharing_forget,
            commands::documents::tools_info,
            commands::documents::fonts_list,
            commands::documents::fonts_scripts,
            commands::pages::fonts_carry,
            commands::pages::fonts_of_library,
            commands::pages::fonts_file,
            commands::documents::styles_list,
            commands::documents::styles_search,
            commands::documents::styles_fetch,
            commands::documents::styles_import,
            commands::documents::styles_read,
            commands::documents::styles_shape,
            commands::documents::styles_save,
            commands::documents::styles_delete,
            commands::documents::style_sample,
            commands::documents::style_written,
            commands::documents::style_entries,
            commands::templates::templates_list,
            commands::templates::templates_kinds,
            commands::templates::templates_get,
            commands::templates::templates_design,
            commands::templates::templates_save_own,
            commands::templates::templates_design_with,
            commands::templates::templates_chosen_in,
            commands::templates::templates_delete_own,
            commands::templates::templates_design_for_type,
            commands::templates::templates_write_file,
            commands::templates::templates_take_in,
            commands::design::design_shown,
            commands::design::design_numbers,
            commands::documents::document_export,
            commands::documents::document_export_stop,
            commands::documents::document_offered,
            commands::pages::pages_make,
            commands::pages::pages_drawn,
            commands::pages::pages_maps,
            commands::pages::pages_find,
            commands::pages::pages_letters,
            commands::pages::pages_nearest,
            commands::pages::pages_first_in,
            commands::pages::pages_look,
            commands::pages::pages_boxes,
            commands::pages::pages_lay,
            commands::pages::pages_designs,
            commands::pages::pages_scripts,
            commands::pages::pages_in_step,
            commands::pages::pages_font,
            commands::pages::pages_fonts_with,
            commands::pages::pages_pdf,
            commands::pages::pages_booklet,
            commands::pages::pages_booklet_drawn,
            commands::pages::pages_lacks,
            commands::pages::press_profile_take_in,
            commands::pages::pages_stop,
            commands::pages::pages_window,
            commands::documents::open_path,
            commands::printing::print_pages,
            commands::printing::print_paper,
            commands::found::found_suggest,
            commands::found::found_propose,
            commands::found::found_draft,
            commands::reading::document_read,
            commands::reading::document_read_stop,
            commands::reading::document_forget,
            commands::ocr::ocr_look,
            commands::ocr::ocr_read,
            commands::ocr::ocr_assemble,
            commands::ocr::ocr_forget,
            commands::ocr::ocr_stop,
            commands::ocr::ocr_pages,
            commands::ocr::ocr_searchable,
            commands::ocr::ocr_text,
            commands::ocr::ocr_join_lines,
            commands::ocr::ocr_picture,
            commands::ocr::ocr_book,
            commands::ocr::ocr_try,
            commands::viewer::file_facts,
            commands::viewer::file_page,
            commands::viewer::file_page_lines,
            commands::viewer::file_keep,
            commands::languages::languages_installed,
            commands::words::words_read,
            commands::words::words_write,
            commands::words::words_own,
            commands::words::words_own_write,
            commands::words::words_own_remove,
            commands::words::words_own_use,
            commands::languages::languages_offered,
            commands::languages::languages_install,
            commands::languages::languages_remove,
            commands::spelling::spelling_languages,
            commands::spelling::spelling_prepare,
            commands::spelling::spelling_check,
            commands::spelling::spelling_suggest,
            commands::spelling::spelling_words,
            commands::spelling::spelling_add_word,
            commands::spelling::spelling_remove_word,
        ])
        .build(starting::context());
    // Before the loop of events runs no dialog can be shown: what failed to
    // be built (the webview's runtime, a plugin) is logged, and the program ends.
    let app = match built {
        Ok(app) => app,
        Err(error) => {
            tracing::error!(%error, "the application could not be built");
            std::process::exit(1);
        }
    };
    app.run(|app, event| match event {
        tauri::RunEvent::WindowEvent { label, event: tauri::WindowEvent::CloseRequested { .. }, .. } => {
            tracing::info!(window = label, "the window is asked to close")
        }
        tauri::RunEvent::WindowEvent { label, event: tauri::WindowEvent::Destroyed, .. } => {
            tracing::info!(window = label, "the window is destroyed");
            // The window of the pages is gone, however it was closed: the one it belongs to is told.
            if let Some(of) = label.strip_prefix(PAGES_WINDOW)
                && let Err(error) = app.emit_to(of, "pages-closed", ())
            {
                tracing::warn!(%error, "the window of the pages closed, and its window was not told");
            }
            // And it goes with the one it belongs to, asked to close as any window is: what was
            // adjusted in it is saved by its page first.
            if let Some(pages) = app.get_webview_window(&pages_label(&label))
                && let Err(error) = pages.close()
            {
                tracing::warn!(%error, "the window of the pages was not closed with its window");
            }
        }
        tauri::RunEvent::ExitRequested { code, .. } => {
            tracing::info!(?code, "the application is asked to end");
            let restart = app.try_state::<state::AppState>().is_some_and(|s| s.restart.load(Ordering::SeqCst));
            if restart && code.is_none() {
                // The driver of the scripts cannot reach a program it did not
                // start: there the program ends, and says it would have started.
                if std::env::var_os("GLAUKOPIS_E2E").is_some_and(|v| !v.is_empty()) {
                    tracing::info!("the application would start again, but the harness runs it: it ends");
                    return;
                }
                tracing::info!("the application starts again");
                if let Some(state) = app.try_state::<state::AppState>() {
                    state.zotero_done();
                }
                glaukopis_core::ocr::server::end_all();
                app.restart();
            }
        }
        tauri::RunEvent::Exit => {
            tracing::info!("the application ends");
            if let Some(state) = app.try_state::<state::AppState>() {
                state.zotero_done();
            }
            // The children that keep files open for the views end with it.
            glaukopis_core::ocr::server::end_all();
            // And those that keep the pages of documents.
            glaukopis_core::pages::end_all();
        }
        _ => {}
    });
}

/// What starting needs, past the data folder: where the log of the run is,
/// and where the resources were installed.
#[derive(Clone)]
struct Start {
    log: Option<PathBuf>,
    resources: Option<PathBuf>,
}

impl Start {
    /// Opens the data folder at `root` and makes the windows; says what went
    /// wrong and ends where it cannot. A folder the writer chose that cannot
    /// be opened, a disk not plugged in, is asked about: the usual folder
    /// for this run, or quit.
    fn open(&self, app: &AppHandle, root: PathBuf, chosen: bool) {
        match starting::opening(root.clone(), chosen, self.resources.clone(), starting::speak_as_chosen) {
            starting::Opening::Ready(mut state) => {
                state.data_folder_chosen = chosen;
                // The engine that keeps this computer the same as the
                // writer's others: made with the stores it
                // shares with the commands, and started once the windows are.
                let sync = commands::sync::engine(app, &state, glaukopis_core::sync::Takes::Everything);
                app.manage(*state);
                app.manage(sync.clone());
                // The windows are made only now that what their commands ask
                // for is there (they are not made by Tauri from the
                // configuration, where `create` is false): a page that ran
                // without it had its first command panic on the main thread.
                if let Err(error) = make_windows(app) {
                    self.failed(app, &error);
                    return;
                }
                // What the plugin for Firefox hands over while the
                // application runs is told to a window as it comes.
                commands::notebook::look_at_the_inbox(app.clone());
                if let Err(error) = sync.run() {
                    tracing::error!(%error, "the thread of the synchronization could not be started");
                }
            }
            // Another is at work in the same data: this one says so, and goes.
            starting::Opening::InUse(root) => starting::in_use(app, &root),
            starting::Opening::Failed(error) if chosen => {
                tracing::error!(%error, root = %root.display(), "the data folder chosen could not be opened");
                let (start, handle) = (self.clone(), app.clone());
                app.dialog()
                    .message(tr!("core-data-cannot-open", path = &root, error = error.to_string()))
                    .title(tr!("core-data-cannot-open-title"))
                    .kind(MessageDialogKind::Warning)
                    .buttons(MessageDialogButtons::OkCancelCustom(tr!("core-data-usual"), tr!("core-data-quit")))
                    .show(move |usual| {
                        if usual {
                            tracing::info!("the usual data folder is used for this run");
                            start.open(&handle, default_root(), false);
                        } else {
                            handle.exit(0);
                        }
                    });
            }
            starting::Opening::Failed(error) => self.failed(app, &error),
        }
    }

    /// Says that the application could not start, and why, and ends it.
    fn failed(&self, app: &AppHandle, error: &dyn std::fmt::Display) {
        starting::failed(app, error, self.log.as_deref());
    }
}

/// Whether a new window's page is put in the web process of a window there
/// is already, on Linux, where every web view is otherwise a process of its
/// own with its own copy of the engine. One line, so
/// that the other way is measured as easily.
#[cfg(target_os = "linux")]
const SHARED_WEB_PROCESS: bool = true;

/// Makes the windows of the configuration, which Tauri is told not to make
/// itself, and watches each. A window is shown only once it is watched, so
/// that the log sees it come on the screen.
fn make_windows(app: &AppHandle) -> tauri::Result<()> {
    for config in &app.config().app.windows {
        let window = window_builder(app, config, None)?.build()?;
        starting::watch(&window);
        if config.visible {
            window.show()?;
        } else {
            starting::show_late(&window);
        }
    }
    Ok(())
}

/// A window as the configuration says, hidden until its page shows it.
/// A window made after the first is told so, and where to go (`open`, a
/// route of the page, or the start screen), by a script run before the page.
fn window_builder<'a>(
    app: &'a AppHandle,
    config: &tauri::utils::config::WindowConfig,
    made: Option<&serde_json::Value>,
) -> tauri::Result<tauri::WebviewWindowBuilder<'a, tauri::Wry, AppHandle>> {
    let mut builder = tauri::WebviewWindowBuilder::from_config(app, config)?.visible(false);
    if starting::testing() {
        builder = builder.initialization_script("window.__glaukopisTesting = true;");
    }
    if let Some(made) = made {
        builder = builder.initialization_script(format!("window.__glaukopisWindow = {made};"));
    }
    Ok(builder)
}

/// Makes a new window, like the first, with the start screen or
/// the place `open` names, and the list of projects as `list` says (shown or
/// not, and how wide, as in the window it came from; as the settings say
/// where nothing is said), beside `beside` and a little down and to the
/// right of it. On Linux its page goes in the web process of a window there
/// is already, where `SHARED_WEB_PROCESS` says so.
pub(crate) fn make_window(
    app: &AppHandle,
    open: Option<String>,
    list: Option<serde_json::Value>,
    beside: Option<&tauri::WebviewWindow>,
) -> tauri::Result<tauri::WebviewWindow> {
    let made = serde_json::json!({ "open": open, "list": list });
    let count = app.state::<state::AppState>().windows.fetch_add(1, Ordering::SeqCst);
    let mut config = app.config().app.windows.first().cloned().ok_or(tauri::Error::WindowNotFound)?;
    config.label = format!("window-{count}");
    let place = beside.and_then(|beside| {
        let position = beside.outer_position().ok()?;
        let scale = beside.scale_factor().ok()?;
        Some(position.to_logical::<f64>(scale))
    });
    #[cfg(target_os = "linux")]
    let shared = SHARED_WEB_PROCESS.then(|| app.webview_windows().into_values().next()).flatten();
    #[cfg(not(target_os = "linux"))]
    let shared: Option<tauri::WebviewWindow> = None;
    let is_shared = shared.is_some();
    let window = match shared {
        #[cfg(target_os = "linux")]
        Some(first) => {
            // The view of the first is had on the main thread, and cannot be
            // sent from it: the new window is built there.
            let (sent, received) = std::sync::mpsc::channel();
            let (app, config, made) = (app.clone(), config.clone(), made.clone());
            first.with_webview(move |platform| {
                let built = window_builder(&app, &config, Some(&made))
                    .and_then(|builder| placed(builder, place).with_related_view(platform.inner()).build());
                let _ = sent.send(built);
            })?;
            received.recv().map_err(|_| tauri::Error::WindowNotFound)??
        }
        _ => placed(window_builder(app, &config, Some(&made))?, place).build()?,
    };
    tracing::info!(window = window.label(), shared_web_process = is_shared, "a new window");
    starting::watch(&window);
    starting::show_late(&window);
    Ok(window)
}

/// What the label of a window of pages begins with: the label of the window it belongs to comes after.
const PAGES_WINDOW: &str = "pages-";

/// The label of the window that the pages of the window `of` are shown in: one for each window.
fn pages_label(of: &str) -> String {
    format!("{PAGES_WINDOW}{of}")
}

/// Makes the window that shows the pages of a document of the window `of`,
/// or brings it to the front where it is there already. Its page is told
/// what to show (`made`) by a script run before it, as that of a new window
/// is; the window is made hidden, and shown by its page once it is drawn
/// where it was last. On Linux its page goes in the web process of the
/// window it belongs to, as a new window's does.
pub(crate) fn make_pages_window(
    app: &AppHandle,
    of: &tauri::WebviewWindow,
    made: &serde_json::Value,
) -> tauri::Result<()> {
    let label = pages_label(of.label());
    if let Some(window) = app.get_webview_window(&label) {
        window.show()?;
        return window.set_focus();
    }
    let script = format!("window.__glaukopisPagesWindow = {made};");
    #[cfg(target_os = "linux")]
    let window = if SHARED_WEB_PROCESS {
        // The view of the window it belongs to is had on the main thread, and cannot be sent from
        // it: the new window is built there.
        let (sent, received) = std::sync::mpsc::channel();
        let (app, label, script) = (app.clone(), label.clone(), script.clone());
        of.with_webview(move |platform| {
            let built = pages_builder(&app, &label, &script).with_related_view(platform.inner()).build();
            let _ = sent.send(built);
        })?;
        received.recv().map_err(|_| tauri::Error::WindowNotFound)??
    } else {
        pages_builder(app, &label, &script).build()?
    };
    #[cfg(not(target_os = "linux"))]
    let window = pages_builder(app, &label, &script).build()?;
    tracing::info!(window = window.label(), "the pages in a window of their own");
    starting::watch(&window);
    starting::show_late(&window);
    Ok(())
}

/// The window of the pages as it is built: hidden, with room for a page and
/// more where it was never placed, and told by `script` what to show.
fn pages_builder<'a>(
    app: &'a AppHandle,
    label: &str,
    script: &str,
) -> tauri::WebviewWindowBuilder<'a, tauri::Wry, AppHandle> {
    let mut builder = tauri::WebviewWindowBuilder::new(app, label, tauri::WebviewUrl::default())
        .title("Glaukopis")
        .inner_size(1000.0, 900.0)
        .min_inner_size(480.0, 400.0)
        .resizable(true)
        .visible(false)
        .initialization_script(script);
    if starting::testing() {
        builder = builder.initialization_script("window.__glaukopisTesting = true;");
    }
    builder
}

/// Whether the first window is at what comes before anything is opened: documents of an earlier version looked through,
/// asked about and converted. The page says when it begins, and when it is done.
static FIRST_CONVERTS: AtomicBool = AtomicBool::new(false);

pub(crate) fn first_converts(on: bool) {
    FIRST_CONVERTS.store(on, Ordering::SeqCst);
}

/// Glaukopis was started again while it runs: a new window of this one,
/// beside the window that has the focus, or the first. Its page brings it to
/// the front once it is shown. Made on a thread of its own, since the new
/// window is built on the main thread, where this is called. While the first
/// window converts what earlier versions wrote it is brought to the front
/// instead: another window would open documents before that is answered.
fn started_again(app: &AppHandle) {
    if app.try_state::<state::AppState>().is_none() {
        tracing::info!("Glaukopis was started again, and the one that runs has no window yet: nothing is made");
        return;
    }
    if FIRST_CONVERTS.load(Ordering::SeqCst) {
        tracing::info!("Glaukopis was started again while the first window converts: that comes to the front");
        if let Some(first) = app.get_webview_window("main")
            && first.is_visible().unwrap_or(false)
        {
            let _ = first.unminimize();
            let _ = first.set_focus();
        }
        return;
    }
    tracing::info!("Glaukopis was started again: a new window of the one that runs");
    let app = app.clone();
    std::thread::spawn(move || {
        let windows = app.webview_windows();
        let beside = windows
            .values()
            .find(|w| w.is_focused().unwrap_or(false))
            .or_else(|| windows.get("main"))
            .or_else(|| windows.values().next());
        if let Err(error) = make_window(&app, None, None, beside) {
            tracing::error!(%error, "no new window was made for the second start");
        }
    });
}

/// A new window down and to the right of the window it came from.
fn placed(
    builder: tauri::WebviewWindowBuilder<'_, tauri::Wry, AppHandle>,
    place: Option<tauri::LogicalPosition<f64>>,
) -> tauri::WebviewWindowBuilder<'_, tauri::Wry, AppHandle> {
    match place {
        Some(place) => builder.position(place.x + 40.0, place.y + 40.0),
        None => builder,
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn the_windows_are_made_by_the_application_not_by_tauri() {
        let config: serde_json::Value = serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        let windows = config["app"]["windows"].as_array().unwrap();
        assert!(!windows.is_empty());
        for window in windows {
            assert_eq!(window["create"], false, "{window}: a page made before the state is managed asks for it");
        }
    }
}
