use std::io::{Read, Write};
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::ipc::{Request, Response};
use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};
use tauri_plugin_opener::OpenerExt;

use glaukopis_core::error::{Error, IoContext};
use glaukopis_core::import::decoding::decode_text;
use glaukopis_core::{i18n, paths, tr};

use super::viewer::blocking;
use crate::error::{CommandError, CommandResult};
use crate::state::AppState;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemInfo {
    pub version: &'static str,
    pub data_dir: String,
    /// The folder of the logs of the last runs (`log.rs`).
    pub logs: String,
    pub platform: &'static str,
    /// The name the system gives the user: the history of a project names
    /// them so where they have not given a name of their own.
    pub user: String,
    /// Whether the data folder is the one the writer chose, not the usual one.
    pub data_folder_chosen: bool,
}

#[tauri::command(async)]
pub fn system_info(state: State<'_, AppState>) -> CommandResult<SystemInfo> {
    Ok(SystemInfo {
        version: env!("CARGO_PKG_VERSION"),
        data_dir: state.data.root().display().to_string(),
        logs: state.data.root().join(crate::log::DIR).display().to_string(),
        platform: std::env::consts::OS,
        user: user_name(),
        data_folder_chosen: state.data_folder_chosen,
    })
}

/// The newest version of Glaukopis, where the project's site names one newer
/// than this; `server` is another place to ask, for the tests.
/// The page asks only on Windows and macOS.
#[tauri::command]
pub async fn newer_version(server: Option<String>) -> CommandResult<Option<String>> {
    blocking(move || {
        let server = server.as_deref().unwrap_or(glaukopis_core::releases::DEFAULT_SERVER);
        Ok(glaukopis_core::releases::newer(server, env!("CARGO_PKG_VERSION"))?)
    })
    .await
}

/// The user's full name where the system keeps one, and their login otherwise.
fn user_name() -> String {
    let login = std::env::var("USER").or_else(|_| std::env::var("USERNAME")).unwrap_or_default();
    #[cfg(unix)]
    if let Ok(passwd) = std::fs::read_to_string("/etc/passwd") {
        let full = passwd
            .lines()
            .map(|line| line.split(':').collect::<Vec<_>>())
            .find(|fields| fields.first() == Some(&login.as_str()))
            .and_then(|fields| fields.get(4).map(|gecos| gecos.split(',').next().unwrap_or("").trim().to_owned()))
            .filter(|name| !name.is_empty());
        if let Some(full) = full {
            return full;
        }
    }
    login
}

/// The settings, as the page reads them at the start: a damaged file is set
/// aside, and the page is told so, to say it (`settings::load_or_set_aside`).
#[tauri::command]
pub fn settings_load(state: State<'_, AppState>) -> CommandResult<glaukopis_core::settings::Loaded> {
    Ok(glaukopis_core::settings::load_or_set_aside(&state.data.settings_file())?)
}

/// Writes the settings a window changed, merged into the file: the rest
/// as it is, written by whichever window changed it.
#[tauri::command(async)]
pub fn settings_set(
    state: State<'_, AppState>,
    changed: serde_json::Map<String, serde_json::Value>,
) -> CommandResult<()> {
    Ok(glaukopis_core::settings::merge(&state.data.settings_file(), &changed)?)
}

/// A language the interface is in: its tag, and its name in itself.
#[derive(Serialize)]
pub struct Language {
    pub tag: &'static str,
    pub name: &'static str,
}

/// The languages of the application, and what the system says.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Languages {
    /// What the system says its language is: `nb-NO`.
    pub system: String,
    /// The languages the interface is in.
    pub interface: Vec<Language>,
    /// The language the interface has when none is chosen.
    pub interface_default: &'static str,
    /// The languages documents have words of their own in.
    pub texts: Vec<&'static str>,
    /// The language new texts are given when none is chosen.
    pub text_default: String,
}

/// The languages, with the system's: `system` is what the page knows the
/// system speaks, where it says one (a phone's page says `navigator.language`).
#[tauri::command]
pub fn languages(system: Option<String>) -> Languages {
    let system = i18n::system_tag_as(system.as_deref());
    Languages {
        interface: i18n::interface().iter().map(|&(tag, name)| Language { tag, name }).collect(),
        interface_default: i18n::interface_language(&system),
        texts: i18n::text_languages(),
        text_default: i18n::text_language(&system),
        system,
    }
}

/// Sets the language the core speaks in, which is that of the interface.
#[tauri::command]
pub fn language_set(tag: String) {
    i18n::set_language(&tag);
}

/// Shows a file or a folder anywhere on this computer in the file manager:
/// what was exported, say. A file of the library is shown by
/// `attachment_reveal`, which takes its stored path.
#[tauri::command(async)]
pub fn reveal_path(app: AppHandle, path: String) -> CommandResult<()> {
    app.opener()
        .reveal_item_in_dir(std::path::Path::new(&path))
        .map_err(|e| CommandError { kind: "open", message: e.to_string() })
}

/// Where bytes the page has made are written: a path the user chose.
#[derive(Deserialize)]
struct WriteHead {
    path: String,
}

/// Writes bytes the page has made, a picture of the diagram, to a path the
/// user chose, as `with_head` reads them: never half a file, and what went
/// wrong said.
#[tauri::command(async)]
pub fn file_write(request: Request<'_>) -> CommandResult<()> {
    let (head, bytes) = super::projects::with_head::<WriteHead>(&request)?;
    Ok(glaukopis_core::fsutil::write_given(std::path::Path::new(&head.path), &bytes)?)
}

/// The most a file read for the page may hold: as much as a document brought in.
const MOST_READ: u64 = 50 * 1024 * 1024;

/// The most a zip archive read for the page may hold, and each text in it.
const MOST_ARCHIVE: u64 = 200 * 1024 * 1024;
const MOST_ENTRY: u64 = 50 * 1024 * 1024;

/// Reads at most `most` bytes from `from`, saying of `path` that it is too large where there are more.
fn read_bounded(from: impl Read, most: u64, path: &Path) -> glaukopis_core::Result<Vec<u8>> {
    let mut bytes = Vec::new();
    from.take(most + 1).read_to_end(&mut bytes).context(|| tr!("io-reading", path = path))?;
    if bytes.len() as u64 > most {
        return Err(Error::invalid(tr!("io-too-large", path = path, most = most / (1024 * 1024))));
    }
    Ok(bytes)
}

/// Reads a file the user chose, for the page to read: a mind map, say. No
/// more than 50 MB of it, and what went wrong said.
#[tauri::command(async)]
pub fn file_read(path: String) -> CommandResult<Response> {
    let path = Path::new(&path);
    let file = std::fs::File::open(path).context(|| tr!("io-opening", path = path))?;
    Ok(Response::new(read_bounded(file, MOST_READ, path)?))
}

/// Reads a file of text as the core reads every file of text that is
/// brought in, whatever encoding it is in (`import::decoding`). No more than
/// 50 MB of it.
#[tauri::command(async)]
pub fn file_text(path: String) -> CommandResult<String> {
    let path = Path::new(&path);
    let file = std::fs::File::open(path).context(|| tr!("io-opening", path = path))?;
    Ok(decode_text(&read_bounded(file, MOST_READ, path)?).text)
}

/// A text kept in a zip archive, by its name there.
#[derive(Serialize, Deserialize)]
pub struct ZipEntry {
    pub name: String,
    pub text: String,
}

/// Whether an entry of an archive is a text the page reads: JSON or XML.
fn is_text_entry(name: &str) -> bool {
    let name = name.to_ascii_lowercase();
    name.ends_with(".json") || name.ends_with(".xml")
}

/// Reads the texts of a zip archive the user chose, the JSON and the XML
/// in it, for the page to read: an XMind file. The rest, pictures say, is
/// not read. No more than 200 MB of archive, and 50 MB of each text.
#[tauri::command(async)]
pub fn zip_read(path: String) -> CommandResult<Vec<ZipEntry>> {
    let path = Path::new(&path);
    let file = std::fs::File::open(path).context(|| tr!("io-opening", path = path))?;
    let size = file.metadata().context(|| tr!("io-reading", path = path))?.len();
    if size > MOST_ARCHIVE {
        return Err(Error::invalid(tr!("io-too-large", path = path, most = MOST_ARCHIVE / (1024 * 1024))).into());
    }
    let not_one =
        |e: zip::result::ZipError| Error::invalid(tr!("io-not-an-archive", path = path, error = e.to_string()));
    let mut archive = zip::ZipArchive::new(std::io::BufReader::new(file)).map_err(not_one)?;
    let mut entries = Vec::new();
    for i in 0..archive.len() {
        let entry = archive.by_index(i).map_err(not_one)?;
        if !entry.is_file() || !is_text_entry(entry.name()) {
            continue;
        }
        let name = entry.name().to_owned();
        let bytes = read_bounded(entry, MOST_ENTRY, &path.join(&name))?;
        entries.push(ZipEntry { name, text: String::from_utf8_lossy(&bytes).into_owned() });
    }
    Ok(entries)
}

/// Writes texts the page has made as a zip archive at a path the user
/// chose, each packed: an XMind file. Never half a file.
#[tauri::command(async)]
pub fn zip_write(path: String, entries: Vec<ZipEntry>) -> CommandResult<()> {
    let path = Path::new(&path);
    let failed = |e: zip::result::ZipError| Error::invalid(format!("{}: {e}", tr!("io-writing", path = path)));
    let mut zip = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
    let packed = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
    for entry in &entries {
        zip.start_file(entry.name.as_str(), packed).map_err(failed)?;
        zip.write_all(entry.text.as_bytes()).context(|| tr!("io-writing", path = path))?;
    }
    let bytes = zip.finish().map_err(failed)?.into_inner();
    Ok(glaukopis_core::fsutil::write_given(path, &bytes)?)
}

/// What went wrong in the page, for the log of the run: a warning or an
/// error the page wrote to its console, an error that was not caught, or a
/// promise that failed with no one to hear it. The page sends a few a
/// second at most (`util/page-log.ts`); a line is cut at 4000 characters.
/// And what the page has of the window it is drawn in (`shell/as-drawn.ts`),
/// which is nothing gone wrong.
#[tauri::command(async)]
pub fn log_page(level: String, message: String) {
    let message: String = message.chars().take(4000).collect();
    match level.as_str() {
        "error" => tracing::error!(target: "page", "{message}"),
        "info" => tracing::info!(target: "page", "{message}"),
        _ => tracing::warn!(target: "page", "{message}"),
    }
}

/// What a folder chosen for the data holds: `empty`, where
/// everything can be moved; `glaukopis`, data of Glaukopis to be used as it
/// is; `other`, refused. A folder inside the data folder is `other`; the
/// folder in use is `current`, which there is nothing to do with.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DataFolderCheck {
    pub holds: String,
    pub current: bool,
}

#[tauri::command]
pub async fn data_folder_check(app: AppHandle, path: String) -> CommandResult<DataFolderCheck> {
    blocking(move || {
        let state = app.state::<AppState>();
        let path = Path::new(&path);
        let root = state.data.root();
        let canonical = |p: &Path| std::fs::canonicalize(p).unwrap_or_else(|_| p.to_owned());
        let current = canonical(path) == canonical(root);
        let inside = !current && canonical(path).starts_with(canonical(root));
        let holds = match paths::what_holds(path) {
            _ if inside => paths::Holds::Other,
            holds => holds,
        };
        let holds = serde_json::to_value(holds).ok().and_then(|v| v.as_str().map(str::to_owned)).unwrap_or_default();
        Ok(DataFolderCheck { holds, current })
    })
    .await
}

/// How many files of how many are copied, told to the window that asked.
#[derive(Clone, Serialize)]
pub struct DataFolderProgress {
    pub done: usize,
    pub count: usize,
}

/// The event by which the progress of a copy is told.
pub const DATA_FOLDER_PROGRESS: &str = "data-folder-progress";

/// Moves everything to an empty folder, as far as can be done while the
/// application runs: on another disk the files are copied, with progress,
/// and checked; then the file of the location says the folder and where the
/// data is moved from, and the next start brings over what was written
/// after the copy, or renames the folder where it is on the same disk, and
/// removes the old one (`paths::finish_move`). What fails writes nothing.
#[tauri::command]
pub async fn data_folder_move(app: AppHandle, window: WebviewWindow, path: String) -> CommandResult<()> {
    blocking(move || {
        let state = app.state::<AppState>();
        let from = state.data.root().to_owned();
        let to = PathBuf::from(&path);
        if paths::what_holds(&to) != paths::Holds::Empty {
            return Err(Error::invalid(tr!("core-data-move-failed", from = &from, to = &to, error = "")).into());
        }
        if !paths::same_disk(&from, &to) {
            let mut last = std::time::Instant::now() - std::time::Duration::from_secs(1);
            paths::copy_tree(&from, &to, false, &mut |done, count| {
                // Every file or every 200 ms, whichever is rarer.
                if done == 0 || done == count || last.elapsed() >= std::time::Duration::from_millis(200) {
                    last = std::time::Instant::now();
                    let _ = window.emit_to(window.label(), DATA_FOLDER_PROGRESS, DataFolderProgress { done, count });
                }
            })?;
            paths::check_copy(&from, &to)?;
            tracing::info!(from = %from.display(), to = %to.display(), "the data folder is copied, and checked");
        }
        paths::set_location(
            &paths::settings_place(),
            &paths::Location { folder: to.clone(), moving_from: Some(from.clone()) },
        )?;
        tracing::info!(from = %from.display(), to = %to.display(), "the data folder is to be moved at the next start");
        Ok(())
    })
    .await
}

/// Uses a folder that holds data of Glaukopis already, from the next start;
/// what is in the folder used till now stays there.
#[tauri::command]
pub async fn data_folder_use(path: String) -> CommandResult<()> {
    blocking(move || {
        let to = PathBuf::from(&path);
        paths::set_location(&paths::settings_place(), &paths::Location { folder: to.clone(), moving_from: None })?;
        tracing::info!(folder = %to.display(), "the data folder is to be used from the next start");
        Ok(())
    })
    .await
}

/// Closes every window, each saving what it has as it does when it is
/// closed, and starts the application again when the last has closed
/// (`run`'s `ExitRequested`).
#[tauri::command]
pub fn app_restart(app: AppHandle, state: State<'_, AppState>) {
    state.restart.store(true, std::sync::atomic::Ordering::SeqCst);
    tracing::info!("the application closes, to start again");
    for window in app.webview_windows().values() {
        if let Err(error) = window.close() {
            tracing::warn!(%error, window = window.label(), "a window could not be asked to close");
        }
    }
}

/// A new window, beside the one that asked: the start screen, or
/// the place `open` names, a route of the page; its list of projects as
/// `list` says, which is how the asking window has it.
#[cfg(desktop)]
#[tauri::command]
pub async fn window_new(
    app: AppHandle,
    window: WebviewWindow,
    open: Option<String>,
    list: Option<serde_json::Value>,
) -> CommandResult<()> {
    blocking(move || {
        crate::application::make_window(&app, open, list, Some(&window))
            .map(|_| ())
            .map_err(|error| Error::invalid(error.to_string()).into())
    })
    .await
}

/// The first window begins to convert what earlier versions wrote, or is done with it: until then no other window is made
/// where the application is started again. A phone converts nothing.
#[cfg(desktop)]
#[tauri::command]
pub fn first_converts(on: bool) {
    crate::application::first_converts(on);
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_text_is_read_in_the_encoding_it_is_in() {
        let tmp = tempfile::tempdir().unwrap();
        let read = |bytes: &[u8]| {
            let path = tmp.path().join("notes.txt");
            std::fs::write(&path, bytes).unwrap();
            super::file_text(path.display().to_string()).unwrap()
        };
        assert_eq!(read("blåbær".as_bytes()), "blåbær");
        assert_eq!(read(b"bl\xe5b\xe6r"), "blåbær", "Windows-1252");
        let utf16: Vec<u8> = "\u{feff}blåbær".encode_utf16().flat_map(u16::to_le_bytes).collect();
        assert_eq!(read(&utf16), "blåbær");
    }
}
