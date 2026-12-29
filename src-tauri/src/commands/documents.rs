//! Commands for export, and for reference styles.

use std::path::Path;

use serde::Serialize;
use tauri::State;

use glaukopis_core::export::choices::Offered;
use glaukopis_core::export::{self, Context, ExportOptions, Exported, Request, Target};
use glaukopis_core::styles::{Found, StyleSummary};
use glaukopis_core::tools::Tools;

use super::work::{self, Work};
use crate::error::CommandResult;
use crate::state::AppState;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ToolsInfo {
    #[serde(flatten)]
    pub tools: Tools,
    pub resources: String,
}

#[tauri::command(async)]
pub fn tools_info(state: State<'_, AppState>, again: Option<bool>) -> CommandResult<ToolsInfo> {
    let tools = if again.unwrap_or(false) { state.discover_tools() } else { state.tools() };
    Ok(ToolsInfo { tools, resources: state.resources.display().to_string() })
}

/// The families of the fonts that pages can be set in, and whose each is. It
/// asks nothing of the application's state: the window of a note alone lists
/// them too. Those that a document carries are the document's to list.
#[tauri::command(async)]
pub fn fonts_list() -> CommandResult<Vec<glaukopis_core::pages::FontFamily>> {
    Ok(glaukopis_core::pages::font_families())
}

/// The scripts that a font can be chosen for, by the four letters that Unicode has for each, where no pages tell which of
/// them a document has letters of.
#[tauri::command(async)]
pub fn fonts_scripts() -> CommandResult<Vec<&'static str>> {
    Ok(glaukopis_core::pages::all_scripts().to_vec())
}

// ---- reference styles ----

#[tauri::command(async)]
pub fn styles_list(state: State<'_, AppState>) -> CommandResult<Vec<StyleSummary>> {
    Ok(state.styles.list())
}

#[tauri::command(async)]
pub fn styles_search(state: State<'_, AppState>, query: String) -> CommandResult<Vec<Found>> {
    Ok(state.styles.search(&query, 60))
}

#[tauri::command(async)]
pub fn styles_fetch(state: State<'_, AppState>, id: String) -> CommandResult<StyleSummary> {
    Ok(state.styles.fetch(&id, &state.client())?)
}

#[tauri::command(async)]
pub fn styles_import(state: State<'_, AppState>, path: String) -> CommandResult<StyleSummary> {
    Ok(state.styles.import(Path::new(&path))?)
}

#[tauri::command(async)]
pub fn styles_read(state: State<'_, AppState>, id: String) -> CommandResult<String> {
    Ok(state.styles.read(&id)?)
}

/// A shape a new style begins from, `author-date`, `numeric` or `note`, as its CSL.
#[tauri::command(async)]
pub fn styles_shape(state: State<'_, AppState>, name: String) -> CommandResult<String> {
    Ok(state.styles.shape(&name)?)
}

#[tauri::command(async)]
pub fn styles_save(state: State<'_, AppState>, id: String, title: String, xml: String) -> CommandResult<StyleSummary> {
    Ok(state.styles.save(&id, &title, &xml)?)
}

#[tauri::command(async)]
pub fn styles_delete(state: State<'_, AppState>, id: String) -> CommandResult<()> {
    Ok(state.styles.delete(&id)?)
}

// ---- documents ----

/// What the making of a document has of the library.
enum Of {
    /// The library itself, held while the work is done: for short work.
    Held,
    /// A copy of it as it is now, so that the library is free while the
    /// work is done, which with a long document takes long.
    Copy,
}

/// Runs `work` with everything the making of a document needs. One at a
/// time in each lane: the samples of styles in one, the
/// making of files in another, since they work in places of their own.
fn with_context<T>(
    state: &AppState,
    library: Of,
    lane: &std::sync::Mutex<()>,
    work: impl FnOnce(&Context) -> glaukopis_core::Result<T>,
) -> CommandResult<T> {
    let copy = matches!(library, Of::Copy).then(|| state.library().clone());
    let _one_at_a_time = lane.lock().unwrap_or_else(|p| p.into_inner());
    let tools = state.tools();
    let guard = matches!(library, Of::Held).then(|| state.library());
    let pictures = state.data.library();
    let ctx = Context {
        tools: &tools,
        resources: &state.resources,
        styles: &state.styles,
        library: guard.as_deref().or(copy.as_ref()),
        work: state.data.work(),
        pictures: Some(&pictures),
    };
    Ok(work(&ctx)?)
}

/// Makes a document into a file of any kind but a PDF, which is its pages as
/// they are shown (`pages.rs`). With a ticket, the making can be stopped
/// while it goes on. With the key of pages that are made of the same document,
/// Word and Writer have what was chosen of what is set on these.
#[tauri::command(async)]
pub fn document_export(
    state: State<'_, AppState>,
    request: Request,
    target: Target,
    path: String,
    options: Option<ExportOptions>,
    ticket: Option<String>,
    pages: Option<String>,
) -> CommandResult<Exported> {
    let work = Work::begin(ticket);
    let mut options = options.unwrap_or_default();
    if let Some(key) = pages {
        options.pages = Some(glaukopis_core::pages::for_files(&state.data.work(), &key)?);
    }
    with_context(&state, Of::Copy, &state.exporting, |ctx| {
        export::export_until(ctx, &request, target, Path::new(&path), &options, &work.stop)
    })
}

/// What of the pages a document has that can be chosen of a file for Word or Writer. Nothing is made for it.
#[tauri::command(async)]
pub fn document_offered(request: Request) -> Offered {
    export::choices::offered(&request)
}

/// Stops the making of a file that goes on.
#[tauri::command(async)]
pub fn document_export_stop(ticket: String) {
    work::stop(&ticket);
}

/// What a reference style makes of some works, as HTML.
#[tauri::command(async)]
pub fn style_sample(
    state: State<'_, AppState>,
    xml: String,
    references: Vec<glaukopis_core::document::CarriedReference>,
    language: Option<String>,
) -> CommandResult<String> {
    with_context(&state, Of::Held, &state.making, |ctx| {
        export::style_sample(ctx, &xml, &references, language.as_deref())
    })
}

/// What a reference style writes of works, or of one citation of them, as
/// HTML: for what is copied. The style by its id, or as the document holds
/// it where `xml` is given; the works from the library where
/// it has them, and from `references` otherwise.
#[tauri::command(async)]
pub fn style_written(
    state: State<'_, AppState>,
    style: String,
    xml: Option<String>,
    references: Vec<glaukopis_core::document::CarriedReference>,
    citation: Option<export::Cited>,
    language: Option<String>,
) -> CommandResult<String> {
    with_context(&state, Of::Held, &state.writing, |ctx| {
        export::style_written(ctx, &style, xml.as_deref(), &references, citation.as_ref(), language.as_deref())
    })
}

/// Works of the library as a reference style writes them in a bibliography,
/// each told apart by the key it was given: for the column
/// Reference of the list of files.
#[tauri::command(async)]
pub fn style_entries(
    state: State<'_, AppState>,
    style: String,
    references: Vec<glaukopis_core::document::CarriedReference>,
    language: Option<String>,
) -> CommandResult<export::StyleEntries> {
    with_context(&state, Of::Held, &state.writing, |ctx| {
        export::style_entries(ctx, &style, &references, language.as_deref())
    })
}

/// Opens a file that was made, in the program the system uses for its kind.
#[tauri::command(async)]
pub fn open_path(app: tauri::AppHandle, path: String, reveal: Option<bool>) -> CommandResult<()> {
    use tauri_plugin_opener::OpenerExt;
    let result = if reveal.unwrap_or(false) {
        app.opener().reveal_item_in_dir(Path::new(&path))
    } else {
        app.opener().open_path(path, None::<&str>)
    };
    result.map_err(|e| crate::error::CommandError { kind: "open", message: e.to_string() })
}
