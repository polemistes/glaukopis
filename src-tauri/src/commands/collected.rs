//! Commands of the app that collects (stage 6 of
//! `docs/plans/a-general-writing-program.md`): what it collected, which lies
//! in the inbox on its disk until it is sent (`glaukopis_core::sync::collected`)
//! and, where the writer keeps it, after: listed, its pictures shown small,
//! deleted; and pictures and files taken in from what the page holds, sent
//! to it in pieces (`notebook_take_piece`), each a thing of its own. A text
//! is written as the window of a snippet writes one (`notewindow`). Mirrors
//! `src/lib/api/collected.ts`.

use std::fs;

use serde::{Deserialize, Serialize};
use tauri::ipc::Response;
use tauri::{AppHandle, Manager, State};

use glaukopis_core::i18n::tr;
use glaukopis_core::library::small;
use glaukopis_core::notebook::inbox::{self, Collected, HeldFile, Mark};
use glaukopis_core::sync::collected::hash_of;

use super::viewer::blocking;
use crate::error::CommandResult;
use crate::state::AppState;

/// A thing collected, as the page lists it.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CollectedThing {
    pub id: String,
    pub kind: inbox::Kind,
    /// The subject it came with, where it came with one.
    pub title: String,
    /// Its words, at most the first thousand signs.
    pub text: String,
    /// When it was collected, where it says: an ISO date-time.
    pub when: String,
    /// Its pictures, by their places in its folder (`image`, `files/<hash>`).
    pub pictures: Vec<String>,
    /// The names of its files that are no pictures.
    pub files: Vec<String>,
    /// Whether it is on its way to the writer's computers: written into the home and its files sent.
    pub sent: bool,
}

/// A file the page sent in pieces, by its ticket, and what it is called.
#[derive(Debug, Deserialize)]
pub struct Sent {
    pub ticket: String,
    pub name: String,
}

/// Whether a file is a picture, by its name: what the page shows small.
fn is_picture(name: &str) -> bool {
    let lower = name.to_lowercase();
    [".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".heif", ".tif", ".tiff", ".bmp"]
        .iter()
        .any(|ending| lower.ends_with(ending))
}

/// What was collected, the newest first; what is withdrawn is no longer there.
#[tauri::command(async)]
pub fn collected_list(state: State<'_, AppState>) -> Vec<CollectedThing> {
    let inbox = &state.inbox;
    let mut out: Vec<CollectedThing> = inbox
        .ids()
        .into_iter()
        .filter(|id| !inbox.marked(id, Mark::Withdrawn))
        .filter_map(|id| {
            let (thing, picture) = inbox
                .read(&id)
                .map_err(|error| tracing::warn!(%error, id, "a thing collected could not be read"))
                .ok()?;
            let mut pictures: Vec<String> = picture.map(|_| "image".to_owned()).into_iter().collect();
            let mut files = Vec::new();
            for file in &thing.files {
                if is_picture(&file.name) {
                    pictures.push(format!("files/{}", file.hash));
                } else {
                    files.push(file.name.clone());
                }
            }
            let mut text = thing.text;
            if let Some((at, _)) = text.char_indices().nth(1000) {
                text.truncate(at);
            }
            Some(CollectedThing {
                sent: inbox.marked(&id, Mark::Sent),
                id,
                kind: thing.kind,
                title: thing.title,
                text,
                when: thing.when,
                pictures,
                files,
            })
        })
        .collect();
    out.reverse();
    out
}

/// Deletes a thing collected. One written into the home and not yet sent
/// whole is withdrawn, and taken out of the home at the next round; any
/// other is taken away at once: what was sent is on its way all the same.
#[tauri::command(async)]
pub fn collected_delete(app: AppHandle, id: String) -> CommandResult<()> {
    let state = app.state::<AppState>();
    let inbox = &state.inbox;
    if inbox.marked(&id, Mark::Entered) && !inbox.marked(&id, Mark::Sent) {
        inbox.mark(&id, Mark::Withdrawn)?;
        super::sync::touched(&app);
    } else {
        inbox.remove(&id)?;
    }
    Ok(())
}

/// A picture of a thing collected, small, as the list shows it.
#[tauri::command(async)]
pub fn collected_small(state: State<'_, AppState>, id: String, place: String) -> CommandResult<Response> {
    let dir = state.inbox.of(&id)?;
    let hash = match place.strip_prefix("files/") {
        Some(hash) if inbox::is_hash(hash) => hash.to_owned(),
        None if place == "image" => hash_of(&dir.join("image"))?,
        _ => return Err(glaukopis_core::Error::invalid(tr!("core-library-no-small")).into()),
    };
    // Judged a picture by the name it is given: its bytes say which kind.
    let bytes = small::small(&dir, &hash, &place, "picture.png", &state.tools(), &state.data.work())?;
    Ok(Response::new(bytes))
}

/// Takes files the page sent in pieces into one thing collected, beside
/// words where there are any: photographs of the app's camera (`camera`),
/// or pictures and files chosen (`files`). The pieces are taken away
/// whether it went well or not. A round is asked for, so that it is sent.
/// Gives the thing's id.
#[tauri::command]
pub async fn collected_take(app: AppHandle, files: Vec<Sent>, camera: bool) -> CommandResult<String> {
    blocking(move || {
        let state = app.state::<AppState>();
        let taken = (|| {
            let folder = state.data.root().join(format!(".taking-{}", glaukopis_core::history::now_ms()));
            fs::create_dir_all(&folder)
                .map_err(|e| glaukopis_core::Error::io(tr!("io-creating", path = &folder), e))?;
            let made = (|| {
                let mut held = Vec::new();
                let setting = state.phone_photographs();
                for file in &files {
                    let path = state.pieces.whole(&file.ticket)?;
                    // What it says of itself, read from it as it came; then, a
                    // photograph made smaller where the setting says so, the
                    // smaller one in its place, saying nothing of itself.
                    let facts = glaukopis_core::notebook::facts_of(&path, &file.name);
                    let mut name = file.name.clone();
                    let made = setting.and_then(|setting| {
                        let bytes = fs::read(&path).ok()?;
                        glaukopis_core::notebook::smaller::made(&bytes, &file.name, setting)
                    });
                    if let Some(made) = &made {
                        fs::write(&path, &made.content)
                            .map_err(|e| glaukopis_core::Error::io(tr!("io-writing", path = &path), e))?;
                        name = made.name.clone();
                    }
                    let hash = hash_of(&path)?;
                    let there = folder.join(&hash);
                    fs::rename(&path, &there)
                        .or_else(|_| fs::copy(&path, &there).map(|_| ()))
                        .map_err(|e| glaukopis_core::Error::io(tr!("io-writing", path = &there), e))?;
                    let facts = made.map(|made| glaukopis_core::notebook::Facts { pixels: Some(made.pixels), ..facts });
                    held.push(HeldFile { hash, name, facts });
                }
                let thing = Collected {
                    kind: if camera { inbox::Kind::Camera } else { inbox::Kind::Shared },
                    url: String::new(),
                    title: String::new(),
                    when: glaukopis_core::library::now(),
                    text: String::new(),
                    html: String::new(),
                    alt: String::new(),
                    name: String::new(),
                    doc: serde_json::Value::Null,
                    files: held,
                    from_page: Default::default(),
                    from_screen: Default::default(),
                    device: String::new(),
                    app: String::new(),
                };
                state.inbox.put_note(&thing, &folder)
            })();
            let _ = fs::remove_dir_all(&folder);
            made
        })();
        for file in &files {
            let _ = state.pieces.drop(&file.ticket);
        }
        let id = taken?;
        super::sync::touched(&app);
        Ok(id)
    })
    .await
}
