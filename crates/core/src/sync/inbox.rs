//! What a device that takes the Inbox holds of its home
//! (`docs/plans/the-inbox-on-the-phone.md`): the app *Glaukopis snippets*
//! is a device of the home as a computer is, for the Inbox alone. Its round
//! is a computer's, with each store narrowed so that it speaks only of the
//! Inbox (`OfInbox`):
//!
//! - the folders whose chain of parents reaches the Inbox;
//! - where each document of the Inbox is, and what the list shows of it: a
//!   document a computer moved out of the Inbox is no longer spoken of, and
//!   leaves the phone;
//! - of the settings, the folder that receives (`inboxReceives`) alone;
//! - of the library's records, those of the files the Inbox's documents
//!   show, and of the files the phone added until the home holds them.
//!
//! What lies in the Inbox is told by the home document where it says
//! anything of a folder or a document, and by what is on the phone where it
//! says nothing yet: a folder or a document made on the phone and not yet
//! sent (`Reach`).

use std::cell::RefCell;
use std::collections::{BTreeMap, BTreeSet};

use crate::error::Result;
use crate::projects::{INBOX, Projects};

use super::home::HomeDoc;
use super::mirror::Store;

/// The setting the phone shares with the computers: the folder that receives.
pub const RECEIVES: &str = "inboxReceives";

/// What lies in the Inbox, as the home document says it where it says
/// anything, and as this device holds it where it does not. Worked out
/// again whenever the home document is another than when it was last
/// worked out.
pub struct Reach<'a> {
    doc: &'a HomeDoc,
    projects: &'a Projects,
    worked: RefCell<Option<(Vec<u8>, Lying)>>,
}

/// What lies in the Inbox at one moment.
#[derive(Debug, Clone, Default)]
struct Lying {
    /// The folders whose chain of parents reaches the Inbox, the Inbox among them.
    folders: BTreeSet<String>,
    /// The folder of each document, by its id: the home's where it says one, else this device's.
    places: BTreeMap<String, String>,
}

impl<'a> Reach<'a> {
    pub fn new(doc: &'a HomeDoc, projects: &'a Projects) -> Self {
        Reach { doc, projects, worked: RefCell::new(None) }
    }

    fn lying(&self) -> Lying {
        let vector = self.doc.vector();
        if let Some((at, lying)) = &*self.worked.borrow()
            && *at == vector
        {
            return lying.clone();
        }
        let lying = self.work_out();
        *self.worked.borrow_mut() = Some((vector, lying.clone()));
        lying
    }

    fn work_out(&self) -> Lying {
        // The parent of each folder: the home's where it knows the folder, else this device's.
        let mut parents: BTreeMap<String, String> = BTreeMap::new();
        match self.projects.read_arrangement() {
            Ok(arrangement) => {
                for folder in arrangement.folders {
                    parents.insert(folder.id, folder.parent.unwrap_or_default());
                }
            }
            Err(error) => tracing::warn!(%error, "the folders here could not be read"),
        }
        let map = self.doc.map("folders");
        for name in map.keys() {
            if let Some(id) = name.strip_suffix("/name") {
                let parent = map.get(&format!("{id}/parent")).cloned().unwrap_or_default();
                parents.insert(id.to_owned(), parent);
            }
        }
        parents.remove(INBOX);
        let reaches = |id: &str| {
            let mut at = id;
            for _ in 0..=parents.len() {
                if at == INBOX {
                    return true;
                }
                match parents.get(at) {
                    Some(parent) if !parent.is_empty() => at = parent,
                    _ => return false,
                }
            }
            false
        };
        let mut folders: BTreeSet<String> = parents.keys().filter(|id| reaches(id)).cloned().collect();
        folders.insert(INBOX.to_owned());
        let mut places: BTreeMap<String, String> = BTreeMap::new();
        match self.projects.list() {
            Ok(list) => {
                for info in list {
                    places.insert(info.id, info.folder.unwrap_or_default());
                }
            }
            Err(error) => tracing::warn!(%error, "the documents here could not be listed"),
        }
        places.extend(self.doc.map("places"));
        Lying { folders, places }
    }

    /// Whether a folder lies in the Inbox: the Inbox itself, which no store speaks of, is not.
    pub fn folder(&self, id: &str) -> bool {
        id != INBOX && self.lying().folders.contains(id)
    }

    /// Whether a document lies in the Inbox or one of its folders, as the
    /// home says where it says where the document is, else as it is here.
    /// A document of which neither says anything lies nowhere.
    pub fn document(&self, id: &str) -> bool {
        let lying = self.lying();
        lying.places.get(id).is_some_and(|folder| lying.folders.contains(folder))
    }

    /// The folders here that lie in the Inbox no more: moved out of it, or
    /// under one that was, on another device.
    pub fn folders_gone(&self) -> Result<Vec<String>> {
        let lying = self.lying();
        Ok(self
            .projects
            .read_arrangement()?
            .folders
            .into_iter()
            .map(|folder| folder.id)
            .filter(|id| id != INBOX && !lying.folders.contains(id))
            .collect())
    }
}

/// A store narrowed to what a device that takes the Inbox speaks of: it
/// reads, speaks of and writes only the names `speaks` allows.
pub struct OfInbox<'a> {
    pub store: &'a dyn Store,
    pub speaks: &'a dyn Fn(&str) -> bool,
}

impl Store for OfInbox<'_> {
    fn name(&self) -> &'static str {
        self.store.name()
    }

    fn read(&self) -> Result<BTreeMap<String, String>> {
        let mut all = self.store.read()?;
        all.retain(|name, _| (self.speaks)(name));
        Ok(all)
    }

    fn read_of(&self, names: &[String]) -> Result<BTreeMap<String, String>> {
        let names: Vec<String> = names.iter().filter(|name| (self.speaks)(name)).cloned().collect();
        self.store.read_of(&names)
    }

    fn speaks_of(&self, name: &str) -> bool {
        (self.speaks)(name) && self.store.speaks_of(name)
    }

    fn write(&self, changes: &BTreeMap<String, Option<String>>) -> Result<()> {
        let changes: BTreeMap<String, Option<String>> =
            changes.iter().filter(|(name, _)| (self.speaks)(name)).map(|(n, v)| (n.clone(), v.clone())).collect();
        if changes.is_empty() {
            return Ok(());
        }
        self.store.write(&changes)
    }
}

/// The folder a name of the map of the folders is of: `<folder>/<field>`.
pub fn folder_of(name: &str) -> &str {
    name.rsplit_once('/').map_or(name, |(id, _)| id)
}

/// The file a name of the map of the records is of: `<hash>/<part>`.
pub fn file_of(name: &str) -> &str {
    name.split_once('/').map_or(name, |(hash, _)| hash)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sync::arrangement::Folders;

    fn projects() -> (tempfile::TempDir, Projects) {
        let tmp = tempfile::tempdir().unwrap();
        let root = tmp.path().join("projects");
        std::fs::create_dir_all(&root).unwrap();
        (tmp, Projects::at(root))
    }

    #[test]
    fn what_lies_in_the_inbox_is_as_the_home_says_and_as_it_is_here_where_the_home_says_nothing() {
        let (_tmp, projects) = projects();
        let letters = projects.folder_create("Letters", Some(INBOX)).unwrap();
        let elsewhere = projects.folder_create("Elsewhere", None).unwrap();
        let made_here = projects.create_in("Made here", Some(&letters.id)).unwrap();
        let outside = projects.create_in("Outside", Some(&elsewhere.id)).unwrap();
        let doc = HomeDoc::new();
        // The home knows of a folder of the Inbox made elsewhere, with one under it, and a document in it.
        doc.put("folders", "recipes/name", Some("Recipes"));
        doc.put("folders", "recipes/parent", Some(INBOX));
        doc.put("folders", "cakes/name", Some("Cakes"));
        doc.put("folders", "cakes/parent", Some("recipes"));
        doc.put("places", "a-cake", Some("cakes"));
        doc.put("places", "at-the-top", Some(""));
        let reach = Reach::new(&doc, &projects);
        assert!(reach.folder(&letters.id) && reach.folder("recipes") && reach.folder("cakes"));
        assert!(!reach.folder(&elsewhere.id) && !reach.folder(INBOX), "the Inbox is no store's to speak of");
        assert!(reach.document(&made_here.id) && reach.document("a-cake"));
        assert!(!reach.document(&outside.id) && !reach.document("at-the-top") && !reach.document("unknown"));

        // A computer moves the folder of the recipes out of the Inbox, and a document made here elsewhere.
        doc.put("folders", "recipes/parent", Some(""));
        doc.put("places", &made_here.id, Some(&elsewhere.id));
        assert!(!reach.folder("recipes") && !reach.folder("cakes"), "worked out anew");
        assert!(!reach.document("a-cake") && !reach.document(&made_here.id));
        assert_eq!(reach.folders_gone().unwrap(), vec![elsewhere.id.clone()]);
    }

    #[test]
    fn a_store_narrowed_to_the_inbox_reads_speaks_of_and_writes_only_what_it_allows() {
        let (_tmp, projects) = projects();
        let letters = projects.folder_create("Letters", Some(INBOX)).unwrap();
        let elsewhere = projects.folder_create("Elsewhere", None).unwrap();
        let doc = HomeDoc::new();
        let reach = Reach::new(&doc, &projects);
        let folders = Folders { projects: &projects };
        let speaks = |name: &str| reach.folder(folder_of(name));
        let narrowed = OfInbox { store: &folders, speaks: &speaks };
        let read = narrowed.read().unwrap();
        assert!(read.keys().all(|name| name.starts_with(&letters.id)), "{read:?}");
        assert!(narrowed.speaks_of(&format!("{}/name", letters.id)));
        assert!(!narrowed.speaks_of(&format!("{}/name", elsewhere.id)));
        narrowed
            .write(&BTreeMap::from([
                (format!("{}/name", letters.id), Some("Post".to_owned())),
                (format!("{}/name", elsewhere.id), Some("Not here".to_owned())),
            ]))
            .unwrap();
        let names: BTreeMap<String, String> =
            projects.folders().unwrap().into_iter().map(|folder| (folder.id, folder.name)).collect();
        assert_eq!(names[&letters.id], "Post");
        assert_eq!(names[&elsewhere.id], "Elsewhere", "what it does not speak of is not written");
    }
}
