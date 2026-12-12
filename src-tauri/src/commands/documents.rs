//! Commands for preview and export, reference styles and document formats.

use std::collections::HashMap;
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State};

use glaukopis_core::document::{
    Block, CarriedReference, Contributor, Document, ElementLook, Inline, OwnKind, Part, Section,
};
use glaukopis_core::export::{self, Context, ExportOptions, Exported, Page, Preview, Request, Target, Tools};
use glaukopis_core::formats::DocumentFormat;
use glaukopis_core::formats::looks;
use glaukopis_core::styles::{Found, StyleSummary};
use glaukopis_core::templates::{Output, Template};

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

/// The look of every kind as a format resolves it, with the writer's own
/// kinds, and of every thing printed: what Look shows each measure that
/// says nothing as (ADR 0040, stage 11 of the plan of a general writing program).
#[tauri::command(async)]
pub fn format_looks(mut format: DocumentFormat, own: Vec<OwnKind>) -> CommandResult<looks::Looks> {
    format.sanitise();
    Ok(looks::all(&format, &own))
}

// ---- documents ----

/// What the making of a document has of the library.
enum Of {
    /// Nothing.
    Nothing,
    /// The library itself, held while the work is done: for short work.
    Held,
    /// A copy of it as it is now, so that the library is free while the
    /// work is done, which with a long document or LaTeX takes long.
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

/// A part of a document as it is sent for the preview: with its text, or
/// without it where the same text was sent before, which the stamp says.
///
/// A long document is sent anew every time something in it is changed.
/// Sent whole, it is megabytes that the window must write and this side
/// read, for a change of one letter; so the text of a part is sent once,
/// and named by its stamp from then on.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LeanSection {
    #[serde(default)]
    pub level: u8,
    #[serde(default)]
    pub heading: Option<Vec<Inline>>,
    #[serde(default)]
    pub element: Option<String>,
    /// The kind of element it was made from, where that is a kind of the
    /// catalogue of parts (ADR 0038).
    #[serde(default)]
    pub kind: Option<String>,
    /// The name of the part it is, where it is one the writer made.
    #[serde(default)]
    pub called: Option<String>,
    /// Whether the element says its name is printed (ADR 0153).
    #[serde(default)]
    pub printed: Option<bool>,
    /// How deep the element stands in the tree of the document (ADR 0153).
    #[serde(default)]
    pub depth: u8,
    /// Of a kind Glaukopis makes, deeper down than the parts: what it is about (record 0182).
    #[serde(default)]
    pub made: Option<glaukopis_core::document::Made>,
    /// Tells this text from every other, and from itself as it was before
    /// it was changed.
    pub stamp: String,
    /// The text. Nothing, where it was sent before.
    #[serde(default)]
    pub blocks: Option<Vec<Block>>,
}

/// A document as it is sent for the preview: as `Document`, with its parts lean.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LeanDocument {
    pub title: Vec<Inline>,
    pub subtitle: Option<String>,
    pub contributors: Vec<Contributor>,
    /// Anonymized (record 0191): nothing made of it names a contributor.
    #[serde(default)]
    pub anonymous: bool,
    pub date: Option<String>,
    pub keywords: Vec<String>,
    pub language: Option<String>,
    pub identifiers: std::collections::BTreeMap<String, String>,
    /// The parts of the document, sent whole: they are short.
    pub parts: Vec<Part>,
    pub sections: Vec<LeanSection>,
    /// Where the parts stand among the runs of the text, as the tree has them (ADR 0118).
    pub order: Option<Vec<glaukopis_core::document::Placed>>,
    pub references: Vec<CarriedReference>,
    /// The kinds of paragraph and of words that are the writer's own.
    pub kinds: Vec<OwnKind>,
    /// The looks of the elements under the one printed that have their own (ADR 0059).
    #[serde(default)]
    pub looks: Vec<ElementLook>,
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

/// What is kept of the previews, for each key: the texts that were sent,
/// by their stamps, and what stops the making that goes on.
#[derive(Default)]
struct Kept {
    texts: HashMap<String, Arc<Vec<Block>>>,
    stop: Arc<AtomicBool>,
}

static PREVIEWS: Mutex<Option<HashMap<String, Kept>>> = Mutex::new(None);

fn previews() -> std::sync::MutexGuard<'static, Option<HashMap<String, Kept>>> {
    PREVIEWS.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

/// The kind of the error that says that texts were not sent and are not
/// kept: the document is then to be sent whole.
const LACKING: &str = "lacking";

/// The document whole, its texts taken from what was sent before where they
/// are not sent now; and what stops the making of it. What is kept from
/// then on is what this document holds, and nothing else.
fn whole(request: LeanRequest) -> CommandResult<(Request, Arc<AtomicBool>)> {
    let mut all = previews();
    let kept = all.get_or_insert_with(HashMap::new).entry(request.key.clone()).or_default();
    let mut texts: HashMap<String, Arc<Vec<Block>>> = HashMap::with_capacity(request.document.sections.len());
    let mut sections = Vec::with_capacity(request.document.sections.len());
    let mut lacking = 0usize;
    for section in request.document.sections {
        let blocks = match section.blocks {
            Some(blocks) => Arc::new(blocks),
            None => match texts.get(&section.stamp).or_else(|| kept.texts.get(&section.stamp)) {
                Some(blocks) => blocks.clone(),
                None => {
                    lacking += 1;
                    continue;
                }
            },
        };
        texts.insert(section.stamp, blocks.clone());
        sections.push(Section {
            level: section.level,
            heading: section.heading,
            blocks: blocks.as_ref().clone(),
            element: section.element,
            kind: section.kind,
            called: section.called,
            printed: section.printed,
            depth: section.depth,
            made: section.made,
            bounds: Default::default(),
            there: Default::default(),
        });
    }
    if lacking > 0 {
        return Err(glaukopis_core::Error::Refused {
            kind: LACKING,
            message: glaukopis_core::i18n::tr!("core-export-lacking", count = lacking),
        }
        .into());
    }
    kept.texts = texts;
    // What is being made for this key is no longer wanted.
    kept.stop.store(true, Ordering::Relaxed);
    kept.stop = Arc::new(AtomicBool::new(false));
    let document = Document {
        title: request.document.title,
        subtitle: request.document.subtitle,
        contributors: request.document.contributors,
        anonymous: request.document.anonymous,
        date: request.document.date,
        keywords: request.document.keywords,
        language: request.document.language,
        identifiers: request.document.identifiers,
        parts: request.document.parts,
        sections,
        order: request.document.order,
        references: request.document.references,
        kinds: request.document.kinds,
        looks: request.document.looks,
    };
    let mut document = document;
    document.ready_looks();
    let mut format = request.format;
    format.readied(document.language.as_deref());
    Ok((
        Request {
            document,
            style: request.style,
            style_xml: request.style_xml,
            format,
            template: request.template,
            output: request.output,
            key: request.key,
        },
        kept.stop.clone(),
    ))
}

/// The pages of a document: how many there are, and those that are asked
/// for. The library is held while what is cited is looked up, and not while
/// the pages are made.
#[tauri::command(async)]
pub fn document_preview(state: State<'_, AppState>, request: LeanRequest, pages: Vec<u32>) -> CommandResult<Preview> {
    let (request, stop) = whole(request)?;
    let readied = with_context(&state, Of::Held, &state.making, |ctx| export::preview_ready(ctx, &request))?;
    with_context(&state, Of::Nothing, &state.making, |ctx| export::preview_made(ctx, &request, readied, &pages, &stop))
}

/// Pages of the document that was made last for a key, as they come into
/// view, each with the runs of its text. They may wait for the document to
/// be set by the child that keeps it (record 0087), and so are drawn on the
/// threads for blocking work.
#[tauri::command]
pub async fn document_preview_pages(app: AppHandle, key: String, pages: Vec<u32>) -> CommandResult<PagesOf> {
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
        let (count, pages) = export::preview_pages(&ctx, &key, &pages, &AtomicBool::new(false))?;
        Ok(PagesOf { count, pages })
    })
    .await
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PagesOf {
    pub count: usize,
    pub pages: Vec<Page>,
}

/// The pages `from` to `to` of the document last set for the preview of a
/// key, for printing (record 0075): as SVG, as many as are asked.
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
/// the preview was closed. The child that keeps its document is ended.
#[tauri::command(async)]
pub fn document_preview_stop(state: State<'_, AppState>, key: String) {
    if let Some(kept) = previews().as_mut().and_then(|all| all.remove(&key)) {
        kept.stop.store(true, Ordering::Relaxed);
    }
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
