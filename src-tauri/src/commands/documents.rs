//! Commands for preview and export, reference styles and document formats.

use std::path::Path;
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State};

use glaukopis_core::export::{self, Context, ExportOptions, Exported, Preview, Request, Target, Tools};
use glaukopis_core::formats::DocumentFormat;
use glaukopis_core::styles::{Found, StyleSummary};
use glaukopis_core::templates::{Output, Template};

use super::lean::{LeanDocument, Sent};
use super::viewer::blocking;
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

/// The families of the fonts Typst sets with. It asks nothing of the
/// application's state: the window of a note alone lists them too.
#[tauri::command(async)]
pub fn fonts_list() -> CommandResult<Vec<String>> {
    Ok(glaukopis_core::export::typeset::families())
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

/// A shape a new style begins from, `author-date`, `numeric` or `note`, as its CSL (record 0183).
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
    /// Nothing.
    Nothing,
    /// The library itself, held while the work is done: for short work.
    Held,
    /// A copy of it as it is now, so that the library is free while the
    /// work is done, which with a long document takes long.
    Copy,
}

/// Runs `work` with everything the making of a document needs. One at a
/// time in each lane: the preview and the samples of styles in one, the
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
    let fonts = state.fonts();
    let guard = matches!(library, Of::Held).then(|| state.library());
    let pictures = state.data.library();
    let ctx = Context {
        tools: &tools,
        resources: &state.resources,
        styles: &state.styles,
        library: guard.as_deref().or(copy.as_ref()),
        work: state.data.work(),
        fonts: &fonts,
        pictures: Some(&pictures),
    };
    Ok(work(&ctx)?)
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LeanRequest {
    pub document: LeanDocument,
    pub style: String,
    /// The reference style as the document holds it (record 0183).
    #[serde(default)]
    pub style_xml: Option<String>,
    pub format: DocumentFormat,
    /// The template whole; the plain one where nothing is given.
    #[serde(default = "Template::plain")]
    pub template: Template,
    /// Which of the template's outputs: the document where nothing is given.
    #[serde(default = "document_output")]
    pub output: String,
    #[serde(default)]
    pub key: String,
}

fn document_output() -> String {
    Output::DOCUMENT.into()
}

/// What was sent of the documents whose pages are to be printed.
static PREVIEWS: Sent = Sent::new();

/// The document whole, as it is to be made, and what stops the making of it.
fn whole(request: LeanRequest) -> CommandResult<(Request, Arc<AtomicBool>)> {
    let (mut document, stop) = PREVIEWS.whole(&request.key, request.document)?;
    document.ready_looks();
    let mut format = request.format;
    format.readied(document.language.as_deref());
    let LeanRequest { style, style_xml, template, output, key, .. } = request;
    Ok((Request { document, style, style_xml, format, template, output, key }, stop))
}

/// Sets a document into pages, and tells how many there are and what was
/// said of it; the pages are then fetched (`document_print_pages`). The
/// library is held while what is cited is looked up, and not while the pages
/// are made.
#[tauri::command(async)]
pub fn document_preview(state: State<'_, AppState>, request: LeanRequest) -> CommandResult<Preview> {
    let (request, stop) = whole(request)?;
    let readied = with_context(&state, Of::Held, &state.making, |ctx| export::preview_ready(ctx, &request))?;
    with_context(&state, Of::Nothing, &state.making, |ctx| export::preview_made(ctx, &request, readied, &stop))
}

/// The pages `from` to `to` of the document last set for a key, for printing
/// (record 0075): as SVG, as many as are asked. They may wait for the
/// document to be set by the child that keeps it (record 0087), and so are
/// drawn on the threads for blocking work.
#[tauri::command]
pub async fn document_print_pages(
    app: AppHandle,
    key: String,
    from: u32,
    to: u32,
) -> CommandResult<Vec<glaukopis_core::export::PrintPage>> {
    blocking(move || {
        let state = app.state::<AppState>();
        let tools = state.tools();
        let fonts = state.fonts();
        let ctx = Context {
            tools: &tools,
            resources: &state.resources,
            styles: &state.styles,
            library: None,
            work: state.data.work(),
            fonts: &fonts,
            pictures: None,
        };
        Ok(export::preview_print_pages(&ctx, &key, from, to, &AtomicBool::new(false))?)
    })
    .await
}

/// Stops what is being made for a key, and lets go of what is kept for it:
/// its pages are done with. The child that keeps its document is ended.
#[tauri::command(async)]
pub fn document_preview_stop(state: State<'_, AppState>, key: String) {
    PREVIEWS.done(&key);
    export::preview_stop(&state.data.work(), &key);
}

/// Makes a document into a file. With a ticket, the making can be stopped
/// while it goes on.
#[tauri::command(async)]
pub fn document_export(
    state: State<'_, AppState>,
    mut request: Request,
    target: Target,
    path: String,
    options: Option<ExportOptions>,
    ticket: Option<String>,
) -> CommandResult<Exported> {
    request.format.readied(request.document.language.as_deref());
    request.document.ready_looks();
    let work = Work::begin(ticket);
    with_context(&state, Of::Copy, &state.exporting, |ctx| {
        export::export_until(ctx, &request, target, Path::new(&path), &options.unwrap_or_default(), &work.stop)
    })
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
/// it where `xml` is given (record 0183); the works from the library where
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
/// each told apart by the key it was given (record 0168): for the column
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
