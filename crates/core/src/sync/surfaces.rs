//! What is said of a surface beside its document, as a store that is
//! brought to be the same as a map of the home document (`mirror`): which
//! surfaces there are, and what the list shows of each, which is its name.
//! As `facts` has it for the projects.
//!
//! The documents of the surfaces are exchanged as those of the projects are,
//! by the same steps of the engine (`engine`), under a kind of their own in
//! the home, `surface/<id>`; one that was deleted is said to be gone in a
//! map of their own, `surfaces-gone`. A version of the application that
//! knows nothing of surfaces reads neither map and asks for no such
//! document, so the form of the home document is as it was.

use std::collections::{BTreeMap, BTreeSet};

use serde::{Deserialize, Serialize};

use crate::error::Result;
use crate::projects::Projects;

use super::mirror::Store;

/// The map of the home document that says what the list shows of each surface.
pub const SHOWN: &str = "surfaces";
/// The map that says which surfaces are gone, as `gone` says it of the projects.
pub const GONE: &str = "surfaces-gone";

/// What the list shows of a surface: on a computer where it has not been
/// opened since it was renamed, nobody else could say it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct Shown {
    name: String,
}

/// The name the home says a surface has, where it says one.
pub fn name_said(said: &str) -> Option<String> {
    serde_json::from_str::<Shown>(said).ok().map(|shown| shown.name).filter(|name| !name.trim().is_empty())
}

pub struct SurfacesShown<'a> {
    /// The surfaces, as what keeps them sees them (`Surfaces::kept`).
    pub surfaces: &'a Projects,
    /// The surfaces this computer may speak of: see `Store::speaks_of`.
    pub met: &'a BTreeSet<String>,
}

impl Store for SurfacesShown<'_> {
    fn name(&self) -> &'static str {
        SHOWN
    }

    fn read(&self) -> Result<BTreeMap<String, String>> {
        let mut out = BTreeMap::new();
        for info in self.surfaces.list()? {
            if self.met.contains(&info.id) {
                out.insert(info.id, serde_json::to_string(&Shown { name: info.name })?);
            }
        }
        Ok(out)
    }

    fn speaks_of(&self, name: &str) -> bool {
        self.met.contains(name)
    }

    fn write(&self, changes: &BTreeMap<String, Option<String>>) -> Result<()> {
        for (id, value) in changes {
            // Nothing said of a surface that is here takes nothing from it.
            let Some(name) = value.as_deref().and_then(name_said) else { continue };
            if let Err(error) = self.surfaces.update_info(id, |info| info.name = name) {
                tracing::warn!(%error, surface = %id, "the name of a surface could not be written");
            }
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::surfaces::Surfaces;

    #[test]
    fn the_name_of_a_surface_is_read_and_written() {
        let tmp = tempfile::tempdir().unwrap();
        let surfaces = Surfaces::at(tmp.path().join("surfaces"));
        let a = surfaces.create("Letters to sort").unwrap();
        let b = surfaces.create("Not met").unwrap();
        let met: BTreeSet<String> = [a.id.clone()].into();
        let store = SurfacesShown { surfaces: surfaces.kept(), met: &met };
        let read = store.read().unwrap();
        assert_eq!(read, BTreeMap::from([(a.id.clone(), r#"{"name":"Letters to sort"}"#.to_owned())]));
        assert!(!store.speaks_of(&b.id));

        let elsewhere = r#"{"name":"Letters, sorted"}"#;
        store
            .write(&BTreeMap::from([
                (a.id.clone(), Some(elsewhere.to_owned())),
                ("gone".to_owned(), Some(elsewhere.to_owned())),
            ]))
            .unwrap();
        assert_eq!(surfaces.info(&a.id).unwrap().name, "Letters, sorted");
        assert_eq!(store.read().unwrap()[&a.id], elsewhere, "written as it is read");
        // Nothing said, a name of nothing, and what is no name take nothing away.
        for said in [None, Some(r#"{"name":"  "}"#), Some("not json")] {
            store.write(&BTreeMap::from([(a.id.clone(), said.map(str::to_owned))])).unwrap();
            assert_eq!(surfaces.info(&a.id).unwrap().name, "Letters, sorted");
        }
        assert_eq!(name_said(elsewhere).as_deref(), Some("Letters, sorted"));
        assert_eq!(name_said(r#"{"name":""}"#), None);
    }
}
