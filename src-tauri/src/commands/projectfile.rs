//! Commands for a project as one file. The document passes
//! through as bytes, as it does for projects; what is done with it is the
//! interface's.

use std::collections::HashMap;
use std::path::Path;

use serde::{Deserialize, Serialize};
use tauri::ipc::{Request, Response};
use tauri::{AppHandle, State};

use glaukopis_core::onefile::Manifest;
use glaukopis_core::projectfile::{self, Choice, Contents, Found, Record};
use glaukopis_core::references::EntryView;

use super::projects::{put_part, with_head};
use crate::error::CommandResult;
use crate::state::AppState;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct WriteHead {
    path: String,
    name: String,
    #[serde(default)]
    description: String,
    /// The pictures the figures show, by their hash.
    #[serde(default)]
    pictures: Vec<String>,
    /// The files of the fonts that the document carries, by their hash.
    #[serde(default)]
    fonts: Vec<String>,
    /// The works cited, as the document keeps them.
    #[serde(default)]
    records: Vec<Record>,
    /// The form of the texts the document holds, which the file is written in.
    #[serde(default)]
    form: u32,
}

/// Writes a project file: what it is written from says itself before the
/// bytes of the document, as `with_head` reads it.
#[tauri::command(async)]
pub fn project_file_write(app: AppHandle, state: State<'_, AppState>, request: Request<'_>) -> CommandResult<()> {
    let (head, document) = with_head::<WriteHead>(&request)?;
    let manifest = Manifest {
        format: head.form,
        name: head.name,
        description: head.description,
        app: app.package_info().version.to_string(),
        ..Default::default()
    };
    let contents =
        Contents { manifest, state: &document, pictures: &head.pictures, fonts: &head.fonts, records: &head.records };
    // The library is not held while the file is written: a copy of it is enough.
    let library = state.library().clone();
    Ok(projectfile::write(Path::new(&head.path), &contents, &library, Some(&library))?)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReadHead {
    pub manifest: Manifest,
}

/// Reads a project file, and takes nothing of it into the library. Gives what
/// the file says of itself, in JSON, and the document, each with its length
/// before it, as `project_load` gives a project.
#[tauri::command(async)]
pub fn project_file_read(path: String) -> CommandResult<Response> {
    let opened = projectfile::read_document(Path::new(&path))?;
    let head = serde_json::to_vec(&ReadHead { manifest: opened.manifest }).map_err(glaukopis_core::Error::from)?;
    let mut out = Vec::with_capacity(head.len() + opened.state.len() + 8);
    put_part(&mut out, &head);
    put_part(&mut out, &opened.state);
    Ok(Response::new(out))
}

/// Takes the pictures of a project file and its fonts into the library, when a
/// project is made of it, and gives how many pictures the library did not have.
#[tauri::command(async)]
pub fn project_file_take_in(state: State<'_, AppState>, path: String) -> CommandResult<usize> {
    Ok(projectfile::take_in(Path::new(&path), state.library_lock())?)
}

/// What each work a project file cites is to the library.
#[tauri::command(async)]
pub fn project_file_references(state: State<'_, AppState>, records: Vec<Record>) -> CommandResult<Vec<Found>> {
    let mut library = state.library();
    library.refresh()?;
    Ok(projectfile::examine(&library, &records))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SettledWork {
    pub from: String,
    pub to: String,
    /// The library's entry the project is to cite, as the project keeps it.
    pub reference: Option<EntryView>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Settled {
    pub settled: Vec<SettledWork>,
    pub added: Vec<String>,
    pub changed: Vec<String>,
    pub problems: Vec<String>,
}

/// Brings the works of a project file into the library as was chosen, and
/// says by which entry each is to be cited.
#[tauri::command(async)]
pub fn project_file_settle(
    state: State<'_, AppState>,
    records: Vec<Record>,
    choices: HashMap<String, Choice>,
) -> CommandResult<Settled> {
    let mut library = state.library();
    let done = projectfile::settle(&mut library, &records, &choices)?;
    let settled = done
        .settled
        .into_iter()
        .map(|s| {
            let reference = library.kept(std::slice::from_ref(&s.to)).pop();
            SettledWork { from: s.from, to: s.to, reference }
        })
        .collect();
    Ok(Settled { settled, added: done.added, changed: done.changed, problems: done.problems })
}
