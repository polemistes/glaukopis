//! What is no document on disk brought to be the same as a map of the home
//! document: the folders, the settings, what the list shows
//! of each project.
//!
//! A store holds names and values, and so does its map. Two computers may
//! each have changed their store since they last met, so a difference
//! between a store and its map says nothing by itself: the name may have
//! changed here, or elsewhere. What tells them apart is what the store and
//! the map agreed on when they last met, kept in `sync/base/<name>.json`.
//!
//! 1. `outward`: what the store says now and did not when they last agreed
//!    changed here, and is written into the map.
//! 2. The home document is exchanged with the server's.
//! 3. `inward`: where the map says another thing than the store, and the
//!    store has not changed since step 1, it changed elsewhere, and is
//!    written to the store. What they then agree on is kept.
//!
//! Where the same name changed on both, the one written into the map last
//! stands on both.
//!
//! What is missing here because the file it stood in was lost or set aside
//! as damaged was taken out by nobody (`Store::stands_in`): such a store and
//! its map meet as for the first time.
//!
//! A store and a map that have never met are not merged so: there, where
//! both say something of the same name, the map's stands, and the store adds
//! only the names the map lacks. A computer that joins a home takes the
//! home's settings, and does not write its own over them.

use std::collections::{BTreeMap, BTreeSet};
use std::path::PathBuf;

use crate::error::Result;
use crate::sidefile;

use super::home::HomeDoc;
use super::kept::Kept;

/// A store that is brought to be the same as a map of the home document.
pub trait Store {
    /// The name of its map, under which what is agreed is kept too.
    fn name(&self) -> &'static str;

    /// What it holds now, as names and values.
    fn read(&self) -> Result<BTreeMap<String, String>>;

    /// Whether the store can say anything of a name now. What is said of a
    /// project is said by no one on a computer where the project is not:
    /// that the name is missing there does not mean it was taken out, and
    /// what the map says of it cannot be written there yet.
    fn speaks_of(&self, _name: &str) -> bool {
        true
    }

    /// The file that a name of the store stands in, where that file stays
    /// though the writer takes the last out of it: one that is gone, or was
    /// set aside as damaged, was then lost, and what it held was not taken out.
    fn stands_in(&self, _name: &str) -> Option<PathBuf> {
        None
    }

    /// Writes what changed elsewhere: a value set, or with none, the name
    /// taken out. What cannot be written now is left as it is, and is tried
    /// again when they next meet.
    fn write(&self, changes: &BTreeMap<String, Option<String>>) -> Result<()>;

    /// What it holds now of some names alone. A store of many names of
    /// which each is read by itself, as what is said of each project is,
    /// reads only those (`adopt`, which is asked for one project at a time
    /// while thousands come); any other reads all it holds.
    fn read_of(&self, names: &[String]) -> Result<BTreeMap<String, String>> {
        let mut all = self.read()?;
        Ok(names.iter().filter_map(|name| all.remove_entry(name)).collect())
    }
}

/// What stores and their maps agreed on (`sync/base/<name>.json`), held in
/// memory while names are adopted one after another (`adopt`): read once
/// for each store, and written when it is kept. A computer that fetches its
/// thousands of projects adopts each as it comes; were what was agreed on
/// read and written for each, a round would read and write it thousands of
/// times, each time all of it.
///
/// What is held and not yet kept is lost where the application is ended
/// before it is: the names adopted since are then not among what was agreed
/// on, and when the store and its map next meet they are taken for changed
/// here, and written into the map as the store has them, which is as the
/// map had them when they were adopted. It is kept every so many names
/// (`KEEP_AFTER`), so that this is said of few.
pub struct Agreed<'a> {
    kept: &'a Kept,
    /// By the name of each store asked for.
    held: BTreeMap<&'static str, Held>,
    /// How many times something was adopted since what is held was kept.
    adopted: usize,
}

/// What one store and its map agreed on, as it is held.
struct Held {
    /// Nothing where they have not met.
    agreed: Option<BTreeMap<String, String>>,
    /// Whether it was changed since it was read or kept.
    changed: bool,
}

/// After how many adoptions what was agreed on is written.
const KEEP_AFTER: usize = 200;

impl<'a> Agreed<'a> {
    pub fn new(kept: &'a Kept) -> Self {
        Agreed { kept, held: BTreeMap::new(), adopted: 0 }
    }

    /// What a store and its map agreed on, read where it is first asked for.
    fn of(&mut self, store: &'static str) -> Result<&mut Held> {
        if !self.held.contains_key(store) {
            self.held.insert(store, Held { agreed: self.kept.base(store)?, changed: false });
        }
        Ok(self.held.get_mut(store).expect("it was put there"))
    }

    /// Writes what was changed of what is held.
    pub fn keep(&mut self) -> Result<()> {
        for (store, held) in &mut self.held {
            if let (Some(agreed), true) = (held.agreed.as_ref(), held.changed) {
                self.kept.keep_base(store, agreed)?;
                held.changed = false;
            }
        }
        self.adopted = 0;
        Ok(())
    }
}

/// What a store held when what changed in it was written into its map.
pub struct Outward {
    here: BTreeMap<String, String>,
}

/// Step 1. Returns what the store held, for `inward`, and whether anything
/// was written into the map.
pub fn outward(home: &HomeDoc, kept: &Kept, store: &dyn Store) -> Result<(Outward, bool)> {
    let here = store.read()?;
    let map = home.map(store.name());
    let mut changes = BTreeMap::new();
    let mut agreed = kept.base(store.name())?;
    let missing = agreed.iter().flatten().map(|(name, _)| name).filter(|name| !here.contains_key(*name));
    let files: BTreeSet<PathBuf> = missing.filter_map(|name| store.stands_in(name)).collect();
    // Each is asked, since asking forgets it.
    if files.iter().filter(|file| sidefile::take_lost(file)).count() > 0 {
        tracing::warn!(store = store.name(), "a file of a store was lost: it meets the home as for the first time");
        kept.forget_base(store.name())?;
        agreed = None;
    }
    match agreed {
        // They have never met: what the map says stands.
        None => {
            for (name, value) in &here {
                if !map.contains_key(name) {
                    changes.insert(name.clone(), Some(value.clone()));
                }
            }
        }
        Some(agreed) => {
            for (name, value) in &here {
                if agreed.get(name) != Some(value) {
                    changes.insert(name.clone(), Some(value.clone()));
                }
            }
            for name in agreed.keys() {
                if !here.contains_key(name) && store.speaks_of(name) {
                    changes.insert(name.clone(), None);
                }
            }
        }
    }
    let wrote = home.set(store.name(), &changes);
    Ok((Outward { here }, wrote))
}

/// Step 3: what changed elsewhere is written to the store, and what the two
/// agree on is kept.
pub fn inward(home: &HomeDoc, kept: &Kept, store: &dyn Store, outward: Outward) -> Result<()> {
    let map = home.map(store.name());
    let now = store.read()?;
    // What changed here while the home document was away is left as it is:
    // it goes into the map when they next meet.
    let unchanged = |name: &String| now.get(name) == outward.here.get(name);
    let mut changes = BTreeMap::new();
    for (name, value) in &map {
        if now.get(name) != Some(value) && store.speaks_of(name) && unchanged(name) {
            changes.insert(name.clone(), Some(value.clone()));
        }
    }
    for name in now.keys() {
        if !map.contains_key(name) && unchanged(name) {
            changes.insert(name.clone(), None);
        }
    }
    let after = if changes.is_empty() {
        now.clone()
    } else {
        store.write(&changes)?;
        store.read()?
    };
    let kept_before = kept.base(store.name())?;
    let none = BTreeMap::new();
    let before = kept_before.as_ref().unwrap_or(&none);
    let mut agreed = BTreeMap::new();
    for name in after.keys().chain(map.keys()) {
        let (says, said) = (after.get(name), map.get(name));
        let keep = if says == said {
            says
        } else if now.get(name) != outward.here.get(name) {
            // Changed here meanwhile: what was agreed before stands, so
            // that the change is seen as one when they next meet.
            before.get(name)
        } else {
            // Could not be written: the store's own stands as agreed, so
            // that it is not taken for a change made here, and the map's
            // is tried again.
            says
        };
        if let Some(value) = keep {
            agreed.insert(name.clone(), value.clone());
        }
    }
    // Written where it is another than was kept, and the first time they
    // meet: a round in which nothing changed, which is nearly every round,
    // writes nothing.
    if kept_before.as_ref() == Some(&agreed) {
        return Ok(());
    }
    kept.keep_base(store.name(), &agreed)
}

/// Takes what the map says of some names as agreed at once: for a project
/// that has just come to this computer, or been met here for the first
/// time. What the store happens to say of it is no change made here, and
/// must not be written over what the home says. Where the store and its map
/// have never met, nothing is kept as agreed: that is `outward`'s to begin.
///
/// What is then agreed on is held in `agreed`, and written when that is
/// kept (`Agreed::keep`): now and then by itself, and by the one who holds
/// it when all are adopted. Only what the map says of these names is read
/// from it, and only what the store says of them from the store, so that
/// adopting one project takes no longer where there are thousands.
pub fn adopt(home: &HomeDoc, agreed: &mut Agreed, store: &dyn Store, names: &[String]) -> Result<()> {
    let said: BTreeMap<String, Option<String>> =
        names.iter().filter_map(|name| Some((name.clone(), Some(home.get(store.name(), name)?)))).collect();
    if said.is_empty() {
        return Ok(());
    }
    store.write(&said)?;
    let held = agreed.of(store.name())?;
    let Some(base) = held.agreed.as_mut() else { return Ok(()) };
    let names: Vec<String> = said.into_keys().collect();
    let mut after = store.read_of(&names)?;
    for name in names {
        match after.remove(&name) {
            Some(value) => base.insert(name, value),
            None => base.remove(&name),
        };
    }
    held.changed = true;
    agreed.adopted += 1;
    if agreed.adopted >= KEEP_AFTER {
        agreed.keep()?;
    }
    Ok(())
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;
    use std::cell::RefCell;
    use std::collections::BTreeSet;

    /// A store in memory.
    #[derive(Default)]
    pub(crate) struct Shelf {
        pub holds: RefCell<BTreeMap<String, String>>,
        /// Names it cannot write now.
        pub stuck: RefCell<BTreeSet<String>>,
        /// Names it can say nothing of.
        pub silent: RefCell<BTreeSet<String>>,
    }

    impl Shelf {
        pub fn put(&self, name: &str, value: &str) {
            self.holds.borrow_mut().insert(name.to_owned(), value.to_owned());
        }

        pub fn take(&self, name: &str) {
            self.holds.borrow_mut().remove(name);
        }

        pub fn get(&self, name: &str) -> Option<String> {
            self.holds.borrow().get(name).cloned()
        }
    }

    impl Store for Shelf {
        fn name(&self) -> &'static str {
            "shelf"
        }

        fn read(&self) -> Result<BTreeMap<String, String>> {
            Ok(self.holds.borrow().clone())
        }

        fn speaks_of(&self, name: &str) -> bool {
            !self.silent.borrow().contains(name)
        }

        fn write(&self, changes: &BTreeMap<String, Option<String>>) -> Result<()> {
            for (name, value) in changes {
                if self.stuck.borrow().contains(name) {
                    continue;
                }
                match value {
                    Some(value) => self.holds.borrow_mut().insert(name.clone(), value.clone()),
                    None => self.holds.borrow_mut().remove(name),
                };
            }
            Ok(())
        }
    }

    /// A computer: its store, its copy of the home document, and what it keeps.
    struct Computer {
        shelf: Shelf,
        home: HomeDoc,
        kept: Kept,
        _tmp: tempfile::TempDir,
    }

    impl Computer {
        fn new() -> Self {
            let tmp = tempfile::tempdir().unwrap();
            Computer { shelf: Shelf::default(), home: HomeDoc::new(), kept: Kept::at(tmp.path()), _tmp: tmp }
        }

        /// A round: with `server` standing for the server's home document.
        fn meet(&self, server: &HomeDoc) {
            self.home.take_in(&server.whole()).unwrap();
            let (outward, _) = outward(&self.home, &self.kept, &self.shelf).unwrap();
            server.take_in(&self.home.whole()).unwrap();
            self.home.take_in(&server.whole()).unwrap();
            inward(&self.home, &self.kept, &self.shelf, outward).unwrap();
        }
    }

    #[test]
    fn what_changes_on_one_computer_is_on_the_other() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("theme", "dark");
        a.shelf.put("language", "nb");
        a.meet(&server);
        b.meet(&server);
        assert_eq!(b.shelf.get("theme").as_deref(), Some("dark"));
        b.shelf.put("theme", "light");
        b.shelf.take("language");
        b.meet(&server);
        a.meet(&server);
        assert_eq!(a.shelf.get("theme").as_deref(), Some("light"));
        assert_eq!(a.shelf.get("language"), None, "what was taken out on one is taken out on the other");
    }

    #[test]
    fn changed_on_both_one_stands_on_both() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("theme", "dark");
        a.shelf.put("size", "1");
        a.meet(&server);
        b.meet(&server);
        // Apart: each changes the theme; one changes the size as well.
        a.shelf.put("theme", "sepia");
        b.shelf.put("theme", "light");
        b.shelf.put("size", "2");
        a.meet(&server);
        b.meet(&server);
        a.meet(&server);
        assert_eq!(a.shelf.get("theme"), b.shelf.get("theme"));
        assert_eq!(a.shelf.get("theme").as_deref(), Some("light"), "the one written into the map last");
        assert_eq!(a.shelf.get("size").as_deref(), Some("2"), "what only one changed is that one's");
    }

    #[test]
    fn at_the_first_meeting_the_homes_stands_and_what_it_lacks_is_added() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("theme", "dark");
        a.meet(&server);
        b.shelf.put("theme", "light");
        b.shelf.put("font", "serif");
        b.meet(&server);
        assert_eq!(b.shelf.get("theme").as_deref(), Some("dark"), "the home's stands");
        a.meet(&server);
        assert_eq!(a.shelf.get("theme").as_deref(), Some("dark"));
        assert_eq!(a.shelf.get("font").as_deref(), Some("serif"), "what the home lacked is added");
    }

    #[test]
    fn what_cannot_be_written_is_tried_again_and_not_taken_for_a_change_made_here() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("place", "f1");
        a.meet(&server);
        b.shelf.stuck.borrow_mut().insert("place".to_owned());
        b.meet(&server);
        assert_eq!(b.shelf.get("place"), None, "it could not be written");
        b.meet(&server);
        a.meet(&server);
        assert_eq!(a.shelf.get("place").as_deref(), Some("f1"), "and that was not taken for its removal");
        b.shelf.stuck.borrow_mut().clear();
        b.meet(&server);
        assert_eq!(b.shelf.get("place").as_deref(), Some("f1"), "written when it could be");
    }

    #[test]
    fn what_a_store_cannot_speak_of_is_neither_written_nor_taken_out() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("project", "in a folder");
        a.meet(&server);
        // The other computer does not have the project yet.
        b.shelf.silent.borrow_mut().insert("project".to_owned());
        b.meet(&server);
        assert_eq!(b.shelf.get("project"), None);
        b.meet(&server);
        assert_eq!(server.get("shelf", "project").as_deref(), Some("in a folder"));
        // And one that had it, and has it no more, does not take it out for the others.
        a.shelf.take("project");
        a.shelf.silent.borrow_mut().insert("project".to_owned());
        a.meet(&server);
        assert_eq!(server.get("shelf", "project").as_deref(), Some("in a folder"));
    }

    #[test]
    fn what_the_home_says_of_a_project_that_has_just_come_stands() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("other", "x");
        a.shelf.put("project", "in a folder");
        a.meet(&server);
        // The project is not on the other computer yet.
        b.shelf.silent.borrow_mut().insert("project".to_owned());
        b.meet(&server);
        // It comes, and says of itself what a project just made says.
        b.shelf.silent.borrow_mut().clear();
        b.shelf.put("project", "at the top");
        let mut agreed = Agreed::new(&b.kept);
        adopt(&b.home, &mut agreed, &b.shelf, &["project".to_owned()]).unwrap();
        assert_eq!(b.shelf.get("project").as_deref(), Some("in a folder"));
        // What is agreed on is on the disk once it is kept, and not before.
        assert_eq!(b.kept.base("shelf").unwrap().unwrap().get("project"), None);
        agreed.keep().unwrap();
        assert_eq!(b.kept.base("shelf").unwrap().unwrap().get("project").map(String::as_str), Some("in a folder"));
        b.meet(&server);
        a.meet(&server);
        assert_eq!(a.shelf.get("project").as_deref(), Some("in a folder"), "and was not written over");
    }

    #[test]
    fn what_is_agreed_on_of_many_adopted_one_after_another_is_kept_now_and_then_and_at_the_end() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        let names: Vec<String> = (0..KEEP_AFTER + 5).map(|n| format!("project-{n}")).collect();
        for name in &names {
            a.shelf.put(name, "in a folder");
        }
        a.meet(&server);
        // None of them is on the other computer yet.
        b.shelf.silent.borrow_mut().extend(names.iter().cloned());
        b.meet(&server);
        b.shelf.silent.borrow_mut().clear();
        let mut agreed = Agreed::new(&b.kept);
        for name in &names {
            adopt(&b.home, &mut agreed, &b.shelf, std::slice::from_ref(name)).unwrap();
        }
        let on_disk = || b.kept.base("shelf").unwrap().unwrap().len();
        assert_eq!(on_disk(), KEEP_AFTER, "kept once so many were adopted, without being asked");
        agreed.keep().unwrap();
        assert_eq!(on_disk(), names.len(), "and all of it when it is kept");
        // Nothing of it is taken for a change made here when they next meet.
        let (_, wrote) = outward(&b.home, &b.kept, &b.shelf).unwrap();
        assert!(!wrote);
    }

    #[test]
    fn a_meeting_in_which_nothing_changed_writes_nothing_of_what_was_agreed_on() {
        let server = HomeDoc::new();
        let a = Computer::new();
        let file = a._tmp.path().join("base").join("shelf.json");
        // The first meeting keeps what was agreed on, also where that is nothing.
        a.meet(&server);
        assert_eq!(a.kept.base("shelf").unwrap(), Some(BTreeMap::new()));
        a.shelf.put("theme", "dark");
        a.meet(&server);
        let lay = crate::projects::whole::lying(&file);
        std::thread::sleep(std::time::Duration::from_millis(20));
        a.meet(&server);
        assert_eq!(crate::projects::whole::lying(&file), lay, "not written again");
        a.shelf.put("theme", "light");
        a.meet(&server);
        assert_ne!(crate::projects::whole::lying(&file), lay, "written when it is another");
        assert_eq!(a.kept.base("shelf").unwrap().unwrap()["theme"], "light");
    }

    #[test]
    fn what_a_store_holds_of_some_names_is_what_it_holds_of_them() {
        let shelf = Shelf::default();
        shelf.put("a", "1");
        shelf.put("b", "2");
        let read = shelf.read_of(&["b".to_owned(), "c".to_owned()]).unwrap();
        assert_eq!(read, BTreeMap::from([("b".to_owned(), "2".to_owned())]));
    }

    #[test]
    fn what_changes_here_while_the_home_is_away_is_not_written_over() {
        let server = HomeDoc::new();
        let (a, b) = (Computer::new(), Computer::new());
        a.shelf.put("theme", "dark");
        a.meet(&server);
        b.meet(&server);
        a.shelf.put("theme", "sepia");
        a.meet(&server);
        // The other computer meets the home, and its theme is changed while it does.
        b.home.take_in(&server.whole()).unwrap();
        let (outward, _) = outward(&b.home, &b.kept, &b.shelf).unwrap();
        b.shelf.put("theme", "light");
        inward(&b.home, &b.kept, &b.shelf, outward).unwrap();
        assert_eq!(b.shelf.get("theme").as_deref(), Some("light"), "left as it was changed");
        b.meet(&server);
        a.meet(&server);
        assert_eq!(a.shelf.get("theme").as_deref(), Some("light"), "and it goes into the map the next time");
    }
}
