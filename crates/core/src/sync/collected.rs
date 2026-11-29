//! What a device that collects sends to the writer's computers (stage 6 of
//! `docs/plans/a-general-writing-program.md`): the app *Glaukopis
//! snippets* holds no Snippets. What it collects is written into its own
//! inbox on its disk (`notebook::inbox`), as on a computer, and sent through
//! the inbox of the home, the map `inbox` of the home document:
//!
//! | Name | Value |
//! | --- | --- |
//! | the thing's id | the thing (`Entry`): what it is, as its `item.json` says, and each file of its folder by its place there and the SHA-256 of what it holds |
//!
//! The device that collects writes the thing into the map and sends the
//! home document, then sends each file by its hash; it marks the thing as
//! written (`Mark::Entered`) and as sent (`Mark::Sent`), or takes it away
//! once sent where the writer keeps nothing collected on it. A thing
//! deleted on it after it was written in is taken out of the map again
//! (`Mark::Withdrawn`).
//!
//! A computer, at its round, takes in each thing of the map whose files the
//! server holds: it fetches them into a thing of its own inbox under the
//! same id, where its page takes it in, takes the thing out of the map, and
//! takes the files off the server where nothing names them any more: no
//! record of the library, no other thing of the map. A thing whose files
//! are not all there yet is left for a later round. A thing taken in on two
//! computers at once is taken in twice, and is the same elements twice, by
//! ids made of the thing's (`src/lib/notebook/inbox.ts`).

use std::collections::{BTreeMap, BTreeSet};
use std::fs::File;
use std::io::Read;
use std::path::Path;

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use crate::error::{Error, IoContext, Result};
use crate::notebook::inbox::{Collected, Inbox, MAX_FILE, Mark, is_hash};
use crate::tr;

use super::home::HomeDoc;
use super::remote::Home;

/// The map of the home document that is the inbox of the home.
pub const INBOX: &str = "inbox";

/// A thing in the inbox of the home.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Entry {
    /// What it is: its `item.json`, as it lies.
    pub item: serde_json::Value,
    /// Each file of its folder, by its place there, and the hash of what it holds.
    pub files: BTreeMap<String, String>,
}

/// The SHA-256 of a file, in small hexadecimal letters, read a piece at a time.
pub fn hash_of(path: &Path) -> Result<String> {
    let mut file = File::open(path).context(|| tr!("io-reading", path = path))?;
    let mut hasher = Sha256::new();
    let mut buffer = vec![0; 64 * 1024];
    loop {
        let read = file.read(&mut buffer).context(|| tr!("io-reading", path = path))?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
    }
    Ok(super::hex(&hasher.finalize()))
}

/// Whether a place in a thing's folder is one a thing may hold a file at:
/// `image`, `image-<n>`, `files/<hash>`. Nothing else is written on a
/// computer, whatever the home says.
fn is_place(place: &str) -> bool {
    place == "image"
        || place.strip_prefix("image-").is_some_and(|n| !n.is_empty() && n.bytes().all(|b| b.is_ascii_digit()))
        || place.strip_prefix("files/").is_some_and(is_hash)
}

/// The thing of the inbox here, as the home is to hold it, saying the
/// device it was collected on where it says none.
fn entry_of(inbox: &Inbox, id: &str, device: &str) -> Result<Entry> {
    let mut item: serde_json::Value = serde_json::from_slice(&inbox.item_bytes(id)?)?;
    if let Some(fields) = item.as_object_mut()
        && !device.is_empty()
        && fields.get("device").and_then(|d| d.as_str()).is_none_or(str::is_empty)
    {
        fields.insert("device".to_owned(), device.into());
    }
    let mut files = BTreeMap::new();
    for (place, path) in inbox.files(id)? {
        let hash = match place.strip_prefix("files/") {
            Some(hash) => hash.to_owned(),
            None => hash_of(&path)?,
        };
        files.insert(place, hash);
    }
    Ok(Entry { item, files })
}

/// The things a device that collects has to send: each of its inbox, not
/// withdrawn, and whether it is written into the home already.
fn own(inbox: &Inbox) -> impl Iterator<Item = String> + '_ {
    inbox.ids().into_iter().filter(|id| !inbox.marked(id, Mark::Withdrawn))
}

/// Writes into the home document each thing of the inbox here that is not
/// in it yet, as collected on `device` (this device's name in the home), and takes out of it each thing withdrawn here. Gives the ids
/// written, which the caller marks once the document is kept; whether
/// anything changed is whether that, or what was taken out, is not empty.
pub fn enter(doc: &HomeDoc, inbox: &Inbox, device: &str) -> Result<(Vec<String>, Vec<String>)> {
    let mut written = Vec::new();
    for id in own(inbox).filter(|id| !inbox.marked(id, Mark::Entered)) {
        match entry_of(inbox, &id, device) {
            Ok(entry) => {
                doc.put(INBOX, &id, Some(&serde_json::to_string(&entry)?));
                written.push(id);
            }
            // Left as it is, and said: it is tried again at the next round.
            Err(error) => tracing::warn!(%error, id, "a thing collected could not be read to be sent"),
        }
    }
    let mut withdrawn = Vec::new();
    for id in inbox.ids().into_iter().filter(|id| inbox.marked(id, Mark::Withdrawn)) {
        doc.put(INBOX, &id, None);
        withdrawn.push(id);
    }
    Ok((written, withdrawn))
}

/// Sends the files of each thing written into the home and not yet sent,
/// and marks it sent; takes away what is sent where `keep` is false, and a
/// thing withdrawn once it is out of the home document (`gone`). What
/// fails for a file is said, and the thing waits for the next round; what
/// fails for the server ends it.
pub fn send(home: &Home, inbox: &Inbox, keep: bool, gone: &[String]) -> Result<Vec<String>> {
    let mut problems = Vec::new();
    for id in gone {
        if let Err(error) = inbox.remove(id) {
            tracing::warn!(%error, id, "a thing withdrawn could not be taken away");
        }
    }
    for id in own(inbox).filter(|id| inbox.marked(id, Mark::Entered)) {
        if !inbox.marked(&id, Mark::Sent) {
            let files = inbox.files(&id)?;
            let mut all = true;
            for (place, path) in &files {
                let hash = match place.strip_prefix("files/") {
                    Some(hash) => hash.to_owned(),
                    None => hash_of(path)?,
                };
                match home.send_file(&hash, path) {
                    Ok(()) => {}
                    Err(error) if of_the_server(&error) => return Err(error),
                    Err(error) => {
                        tracing::warn!(%error, id, place, "a file of a thing collected could not be sent");
                        problems.push(error.to_string());
                        all = false;
                        break;
                    }
                }
            }
            if !all {
                continue;
            }
            inbox.mark(&id, Mark::Sent)?;
        }
        if !keep {
            inbox.remove(&id)?;
        }
    }
    Ok(problems)
}

/// What a computer took in of the inbox of the home.
#[derive(Debug, Default)]
pub struct Taken {
    /// The things, by their ids.
    pub ids: Vec<String>,
    /// The files they held, by their hashes.
    pub hashes: BTreeSet<String>,
}

/// Takes into the inbox here each thing of the inbox of the home whose
/// files the server holds, and takes it out of the home document. A thing
/// that is here already is only taken out. One whose files are not all
/// there is left for a later round; one that cannot be read as a thing is
/// left as it is and said in the log.
pub fn take(home: &Home, doc: &HomeDoc, inbox: &Inbox) -> Result<Taken> {
    let mut taken = Taken::default();
    for (id, value) in doc.map(INBOX) {
        if inbox.has(&id) {
            doc.put(INBOX, &id, None);
            taken.ids.push(id);
            continue;
        }
        let entry = match serde_json::from_str::<Entry>(&value) {
            Ok(entry) if serde_json::from_value::<Collected>(entry.item.clone()).is_ok() => entry,
            Ok(_) | Err(_) => {
                tracing::warn!(id, "a thing of the inbox of the home is no thing this version reads");
                continue;
            }
        };
        if entry.files.iter().any(|(place, hash)| !is_place(place) || !is_hash(hash)) {
            tracing::warn!(id, "a thing of the inbox of the home names a file where none may be");
            continue;
        }
        let dir = match inbox.receiving(&id) {
            Ok(dir) => dir,
            Err(error) => {
                tracing::warn!(%error, id, "a thing of the inbox of the home is not of an id this version takes");
                continue;
            }
        };
        let fetched = (|| -> Result<bool> {
            for (place, hash) in &entry.files {
                let path = dir.join(place);
                let mut file = File::create(&path).context(|| tr!("io-creating", path = &path))?;
                match home.fetch_file(hash, &mut file, &path, MAX_FILE as u64) {
                    Ok(()) => {}
                    // Not sent yet: the thing waits for a later round.
                    Err(Error::Refused { kind: "no-file", .. }) => return Ok(false),
                    Err(error) => return Err(error),
                }
                drop(file);
                if hash_of(&path)? != *hash {
                    return Err(Error::invalid(tr!("core-sync-file-not-as-named")));
                }
            }
            let item = dir.join("item.json");
            std::fs::write(&item, serde_json::to_vec(&entry.item)?).context(|| tr!("io-writing", path = &item))?;
            Ok(true)
        })();
        match fetched {
            Ok(true) => {
                inbox.received(&id)?;
                doc.put(INBOX, &id, None);
                taken.hashes.extend(entry.files.into_values());
                taken.ids.push(id);
            }
            Ok(false) => inbox.not_received(&id),
            Err(error) => {
                inbox.not_received(&id);
                if of_the_server(&error) {
                    return Err(error);
                }
                tracing::warn!(%error, id, "a thing of the inbox of the home could not be taken in: it waits");
            }
        }
    }
    Ok(taken)
}

/// Takes off the server the files of what was taken in, where nothing names
/// them any more: no record of the library's document (`library`), no
/// thing of the inbox of the home. What fails is said in the log: the file
/// lies there until a later taking names it.
pub fn clear(home: &Home, doc: &HomeDoc, library: &HomeDoc, hashes: &BTreeSet<String>) -> Result<()> {
    let records = library.map("files");
    let mut named: BTreeSet<String> =
        records.keys().filter_map(|name| name.split_once('/').map(|(hash, _)| hash.to_owned())).collect();
    named.extend(library.map(super::library::STORED).into_keys());
    for value in doc.map(INBOX).into_values() {
        if let Ok(entry) = serde_json::from_str::<Entry>(&value) {
            named.extend(entry.files.into_values());
        }
    }
    for hash in hashes.iter().filter(|hash| !named.contains(*hash)) {
        match home.delete_file(hash) {
            Ok(()) => {}
            Err(error) if of_the_server(&error) => return Err(error),
            Err(error) => tracing::warn!(%error, hash, "a file of a thing taken in could not be taken off the server"),
        }
    }
    Ok(())
}

/// Whether an error is the server's as a whole: not reached, or this device let in no more.
fn of_the_server(error: &Error) -> bool {
    matches!(error, Error::Network(_))
        || matches!(error, Error::Refused { kind, .. } if matches!(*kind, "not-admitted" | "no-room" | "no-home" | "no-server"))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::notebook::inbox::Kind;

    fn note(words: &str) -> Collected {
        serde_json::from_value(serde_json::json!({ "kind": "shared", "text": words })).unwrap()
    }

    #[test]
    fn a_thing_is_entered_with_each_file_by_its_place_and_hash_and_withdrawn_again() {
        let tmp = tempfile::tempdir().unwrap();
        let inbox = Inbox::at(tmp.path().join("inbox"));
        let id = inbox.put(&note("An owl"), Some(b"a picture")).unwrap();
        let doc = HomeDoc::new();
        let (written, withdrawn) = enter(&doc, &inbox, "The phone").unwrap();
        assert_eq!(written, vec![id.clone()]);
        assert!(withdrawn.is_empty());
        let entry: Entry = serde_json::from_str(&doc.get(INBOX, &id).unwrap()).unwrap();
        assert_eq!(entry.item["text"], "An owl");
        assert_eq!(entry.item["device"], "The phone", "said by the device that collected it");
        assert_eq!(entry.files.keys().collect::<Vec<_>>(), vec!["image"]);
        assert_eq!(entry.files["image"], super::super::hex(&Sha256::digest(b"a picture")));
        inbox.mark(&id, Mark::Entered).unwrap();
        assert_eq!(enter(&doc, &inbox, "The phone").unwrap().0, Vec::<String>::new(), "entered once");
        inbox.mark(&id, Mark::Withdrawn).unwrap();
        assert_eq!(enter(&doc, &inbox, "The phone").unwrap().1, vec![id.clone()]);
        assert_eq!(doc.get(INBOX, &id), None);
        assert_eq!(serde_json::from_value::<Collected>(entry.item).unwrap().kind, Kind::Shared);
    }

    #[test]
    fn only_the_places_of_a_thing_are_taken_from_the_home() {
        assert!(is_place("image") && is_place("image-12") && is_place(&format!("files/{}", "a".repeat(64))));
        for place in ["item.json", "image-", "image-x", "files/../x", "../image", "files/abc", "sent"] {
            assert!(!is_place(place), "{place}");
        }
    }
}
