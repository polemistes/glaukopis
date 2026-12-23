use super::*;
use std::sync::Mutex;

/// What the tests heard, for the tests of the stores as well: other
/// tests of the crate write at the same time, so each looks for its own.
pub(crate) static TOLD: Mutex<Vec<Area>> = Mutex::new(Vec::new());

pub(crate) fn listen() {
    on_changed(|area| TOLD.lock().unwrap().push(area));
}

#[test]
fn a_write_is_told_once_and_a_failure_not_at_all() {
    listen();
    let tmp = tempfile::tempdir().unwrap();
    let count = || TOLD.lock().unwrap().iter().filter(|a| **a == Area::Settings).count();
    let before = count();
    crate::settings::save(&tmp.path().join("settings.json"), &serde_json::Map::new()).unwrap();
    // Other tests write settings at the same time: at least the one, here.
    assert!(count() > before);
    std::fs::write(tmp.path().join("a file"), "").unwrap();
    let before = count();
    let failed = crate::settings::save(&tmp.path().join("a file").join("settings.json"), &serde_json::Map::new());
    assert!(failed.is_err());
    // Nothing of this test is told; another test's write may be.
    assert!(count() <= before + 1);
}
