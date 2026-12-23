//! The surfaces on disk (the plan `docs/plans/the-inbox-and-surfaces.md`,
//! stage 2): things of their own, made and named by the writer, on which
//! copies of documents and elements are laid out.
//!
//! A surface is a document of a project's shape, owned by the interface
//! (`src/lib/surfaces/`) and kept here as a project's is, by the same code
//! (`projects`), in a folder of its own beside the projects:
//!
//! ```text
//! surfaces/<id>/project.json   its name and its dates
//! surfaces/<id>/state.bin      the document as one update
//! surfaces/<id>/updates.log    changes since, each in a record (see `projects::history`)
//! surfaces/<id>/history/       earlier states, thinned as they age
//! surfaces/.trash/             those deleted, which can be brought back
//! ```
//!
//! Its top element is the surface and has its name; what is said of it
//! beside its document is that name alone. **It is no document to the
//! writer**: it is in no list of projects and in no folder of them, it is
//! not searched, not shared and not kept as Org, and nobody is told of
//! projects when it is written (`changes::Area::Surfaces`). It is the same
//! on the writer's computers, exchanged as a project is (`sync`).

use std::path::PathBuf;

use serde::{Deserialize, Serialize};

use crate::changes::Area;
use crate::error::{Error, Result};
use crate::paths::DataDir;
use crate::projects::{LoadedProject, ProjectInfo, Projects, Summary};
use crate::tr;

/// What is said of a surface beside its document.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SurfaceInfo {
    pub id: String,
    pub name: String,
    pub created: String,
    pub modified: String,
}

impl From<ProjectInfo> for SurfaceInfo {
    fn from(info: ProjectInfo) -> Self {
        SurfaceInfo { id: info.id, name: info.name, created: info.created, modified: info.modified }
    }
}

/// A surface as it is on disk.
#[derive(Debug)]
pub struct LoadedSurface {
    pub info: SurfaceInfo,
    /// The document as one update, or nothing for a new surface.
    pub state: Option<Vec<u8>>,
    /// Changes made after that state, in order.
    pub updates: Vec<Vec<u8>>,
}

/// The surfaces of a data folder.
#[derive(Debug, Clone)]
pub struct Surfaces {
    /// Where they are kept, as projects are.
    kept: Projects,
}

/// What `projects` says of a project that is not there, said of a surface.
fn of_a_surface(error: Error) -> Error {
    match error {
        Error::NotFound(_) => Error::not_found(tr!("core-surfaces-the-surface")),
        other => other,
    }
}

impl Surfaces {
    pub fn new(data: &DataDir) -> Self {
        Self::at(data.surfaces())
    }

    /// The surfaces kept in `root`, which is made when the first is.
    pub fn at(root: impl Into<PathBuf>) -> Self {
        Surfaces { kept: Projects::at(root).telling(Area::Surfaces) }
    }

    /// The surfaces as what keeps them sees them: for the engine of the
    /// synchronization, which exchanges them as it does projects.
    pub fn kept(&self) -> &Projects {
        &self.kept
    }

    /// A name as it is kept; one of nothing is refused in a surface's own words.
    fn named(name: &str) -> Result<String> {
        let name = name.split_whitespace().collect::<Vec<_>>().join(" ");
        if name.is_empty() {
            return Err(Error::invalid(tr!("core-surfaces-needs-name")));
        }
        Ok(name)
    }

    /// All surfaces, by name.
    pub fn list(&self) -> Result<Vec<SurfaceInfo>> {
        let mut out: Vec<SurfaceInfo> = self.kept.list()?.into_iter().map(SurfaceInfo::from).collect();
        out.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()).then(a.id.cmp(&b.id)));
        Ok(out)
    }

    pub fn info(&self, id: &str) -> Result<SurfaceInfo> {
        self.kept.info(id).map(SurfaceInfo::from).map_err(of_a_surface)
    }

    /// Makes a surface, which holds nothing yet: its document begins when
    /// the interface first opens it.
    pub fn create(&self, name: &str) -> Result<SurfaceInfo> {
        Ok(self.kept.create(&Self::named(name)?)?.into())
    }

    /// Names a surface, as its list shows it. Its top element is named by the interface.
    pub fn rename(&self, id: &str, name: &str) -> Result<SurfaceInfo> {
        self.kept.rename(id, &Self::named(name)?).map(SurfaceInfo::from).map_err(of_a_surface)
    }

    pub fn load(&self, id: &str) -> Result<LoadedSurface> {
        let LoadedProject { info, state, updates } = self.kept.load(id).map_err(of_a_surface)?;
        Ok(LoadedSurface { info: info.into(), state, updates })
    }

    /// Adds a change to the log: whether it was made here or came from
    /// another, and when it was written, in milliseconds since 1970. It is
    /// on disk when this returns.
    pub fn append_change(&self, id: &str, update: &[u8], here: bool, time: i64) -> Result<()> {
        self.kept.append_change(id, update, here, time).map_err(of_a_surface)
    }

    /// Replaces the stored state by a new one that holds everything, and
    /// empties the log; an earlier state is kept in the history now and
    /// then. `name` is the name of its top element, which is the surface's.
    pub fn save_state(&self, id: &str, state: &[u8], name: Option<&str>) -> Result<SurfaceInfo> {
        let summary = name.map(|name| Summary { name: Some(name.to_owned()), ..Default::default() });
        self.kept.save_state(id, state, summary).map(SurfaceInfo::from).map_err(of_a_surface)
    }

    /// Moves a surface to the trash of the surfaces.
    pub fn delete(&self, id: &str) -> Result<()> {
        self.kept.delete(id).map_err(of_a_surface)
    }

    /// The surfaces in the trash, the most recently deleted first, each by its name there.
    pub fn trash(&self) -> Result<Vec<(String, SurfaceInfo)>> {
        Ok(self.kept.trash()?.into_iter().map(|(entry, info)| (entry, info.into())).collect())
    }

    /// Brings a surface back from the trash.
    pub fn restore(&self, trashed: &str) -> Result<SurfaceInfo> {
        Ok(self.kept.restore(trashed)?.into())
    }

    /// Removes a surface in the trash for good.
    pub fn purge(&self, trashed: &str) -> Result<()> {
        self.kept.purge(trashed).map_err(|error| match error {
            Error::NotFound(_) => Error::not_found(tr!("core-surfaces-the-surface-in-trash")),
            other => other,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn surfaces() -> (tempfile::TempDir, DataDir, Surfaces) {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let surfaces = Surfaces::new(&data);
        (tmp, data, surfaces)
    }

    #[test]
    fn a_surface_is_made_named_and_listed_by_name_and_is_no_project() {
        let (_tmp, data, surfaces) = surfaces();
        assert!(surfaces.list().unwrap().is_empty(), "none before the first is made");
        assert!(!data.surfaces().exists(), "and no folder for them");
        let letters = surfaces.create("  Letters   to sort ").unwrap();
        let order = surfaces.create("the order of part two").unwrap();
        assert_eq!(letters.name, "Letters to sort", "a name is kept as a project's is");
        let names: Vec<String> = surfaces.list().unwrap().into_iter().map(|s| s.name).collect();
        assert_eq!(names, ["Letters to sort", "the order of part two"], "by name, whatever the case");
        assert!(data.surfaces().join(&letters.id).join("project.json").is_file(), "kept as a project is");
        assert!(Projects::new(&data).list().unwrap().is_empty(), "and it is no project of the list");

        let renamed = surfaces.rename(&order.id, "Part two").unwrap();
        assert_eq!((renamed.id.as_str(), renamed.name.as_str()), (order.id.as_str(), "Part two"));
        assert_eq!(surfaces.info(&order.id).unwrap().name, "Part two");
        assert!(surfaces.create("   ").is_err_and(|e| e.kind() == "invalid"), "a surface needs a name");
        assert!(surfaces.rename(&order.id, "").is_err());
        let missing = surfaces.info("not-there").unwrap_err();
        assert_eq!(missing.kind(), "not-found");
        assert!(missing.to_string().contains(&tr!("core-surfaces-the-surface")), "{missing}");
    }

    #[test]
    fn its_document_is_kept_as_a_state_and_the_changes_after_it() {
        let (_tmp, _data, surfaces) = surfaces();
        let id = surfaces.create("Letters").unwrap().id;
        let loaded = surfaces.load(&id).unwrap();
        assert_eq!((loaded.state, loaded.updates.len()), (None, 0), "it holds nothing yet");
        surfaces.append_change(&id, b"one", true, 1).unwrap();
        surfaces.append_change(&id, b"two", false, 2).unwrap();
        assert_eq!(surfaces.load(&id).unwrap().updates, vec![b"one".to_vec(), b"two".to_vec()]);

        // Saved whole, with the name of its top element, which is its own.
        let saved = surfaces.save_state(&id, b"STATE", Some("Letters to sort")).unwrap();
        assert_eq!(saved.name, "Letters to sort");
        let loaded = surfaces.load(&id).unwrap();
        assert_eq!(loaded.state.as_deref(), Some(&b"STATE"[..]));
        assert!(loaded.updates.is_empty(), "the log was emptied");
        assert_eq!(loaded.info.name, "Letters to sort");
        // No name said, or one of nothing, leaves it as it was.
        assert_eq!(surfaces.save_state(&id, b"STATE 2", None).unwrap().name, "Letters to sort");
        assert_eq!(surfaces.save_state(&id, b"STATE 3", Some("  ")).unwrap().name, "Letters to sort");
    }

    #[test]
    fn a_deleted_surface_is_in_the_trash_and_comes_back_with_what_it_held() {
        let (_tmp, data, surfaces) = surfaces();
        let id = surfaces.create("Letters").unwrap().id;
        let other = surfaces.create("Kept").unwrap().id;
        surfaces.save_state(&id, b"STATE", None).unwrap();
        surfaces.delete(&id).unwrap();
        let listed: Vec<String> = surfaces.list().unwrap().into_iter().map(|s| s.id).collect();
        assert_eq!(listed, [other.as_str()], "the deleted one is listed no more");
        assert!(surfaces.load(&id).is_err());
        let trash = surfaces.trash().unwrap();
        assert_eq!(trash.len(), 1);
        assert_eq!((trash[0].1.id.as_str(), trash[0].1.name.as_str()), (id.as_str(), "Letters"));
        assert!(Projects::new(&data).trash().unwrap().is_empty(), "the trash of the projects is another");

        let back = surfaces.restore(&trash[0].0).unwrap();
        assert_eq!(back.id, id);
        assert_eq!(surfaces.load(&id).unwrap().state.as_deref(), Some(&b"STATE"[..]));
        assert!(surfaces.trash().unwrap().is_empty());

        surfaces.delete(&id).unwrap();
        let entry = surfaces.trash().unwrap().remove(0).0;
        surfaces.purge(&entry).unwrap();
        assert!(surfaces.trash().unwrap().is_empty(), "removed for good");
        assert!(surfaces.purge(&entry).is_err_and(|e| e.kind() == "not-found"));
    }

    #[test]
    fn what_is_written_of_a_surface_is_told_as_the_surfaces_and_not_as_the_projects() {
        crate::changes::tests::listen();
        let told = |area: Area| crate::changes::tests::TOLD.lock().unwrap().iter().filter(|a| **a == area).count();
        let (_tmp, _data, surfaces) = surfaces();
        let before = told(Area::Surfaces);
        let id = surfaces.create("Letters").unwrap().id;
        surfaces.rename(&id, "Letters to sort").unwrap();
        surfaces.delete(&id).unwrap();
        let entry = surfaces.trash().unwrap().remove(0).0;
        surfaces.restore(&entry).unwrap();
        // Other tests write surfaces at the same time: at least these four.
        assert!(told(Area::Surfaces) - before >= 4, "made, renamed, deleted and brought back");
    }
}
