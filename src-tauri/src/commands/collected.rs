//! What the phone collects (`docs/plans/the-inbox-on-the-phone.md`):
//! pictures and files taken in from what the page holds, sent to it in
//! pieces (`notebook_take_piece`), put into the phone's own inbox as one
//! thing, from which the page makes a document (`src/lib/phone/making.ts`),
//! as it makes one of a text written (`notewindow`). Mirrors
//! `src/lib/api/collected.ts`.

use std::fs;

use serde::Deserialize;
use tauri::{AppHandle, Manager};

use glaukopis_core::i18n::tr;
use glaukopis_core::notebook::inbox::{self, Collected, HeldFile};
use glaukopis_core::sync::collected::hash_of;

use super::viewer::blocking;
use crate::error::CommandResult;
use crate::state::AppState;

/// A file the page sent in pieces, by its ticket, and what it is called.
#[derive(Debug, Deserialize)]
pub struct Sent {
    pub ticket: String,
    pub name: String,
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
            let folder = state.data.root().join(format!(".taking-{}", glaukopis_core::projects::history::now_ms()));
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
                    when: glaukopis_core::written::times::now(),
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
