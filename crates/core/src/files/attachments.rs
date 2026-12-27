//! Files that belong to entries. They are copied into the store and kept by
//! the hash of their content, so the same file is never stored twice.

use std::collections::BTreeMap;
use std::fs;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};

use serde::Serialize;
use sha2::{Digest, Sha256};

use crate::error::{Error, IoContext, Result};
use crate::fsutil::safe_file_name;
use crate::tr;

pub use glaukopis_base::stored::{DIR, absolute, find_by_hash, hash_bytes, hash_of_path, is_hash, path_for};
use glaukopis_base::stored::{hash_dir, hex};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StoredFile {
    /// Relative to the library directory, with forward slashes.
    pub path: String,
    pub name: String,
    pub size: u64,
    pub exists: bool,
    pub hash: String,
    /// What can be done with it, by the ending of its name.
    pub kind: super::FileKind,
}

pub fn hash_file(path: &Path) -> Result<String> {
    let mut file = fs::File::open(path).context(|| tr!("io-opening", path = path))?;
    let mut hasher = Sha256::new();
    let mut buffer = vec![0u8; 1 << 16];
    loop {
        let n = file.read(&mut buffer).context(|| tr!("io-reading", path = path))?;
        if n == 0 {
            break;
        }
        hasher.update(&buffer[..n]);
    }
    Ok(hex(&hasher.finalize()))
}

/// The stores whose files go to the writer's other devices, by the folder
/// of the library, each with the most one file may hold and still go, in
/// bytes. Whoever sends the files says so (`sync`); the store itself sends
/// nothing, and knows only this of it.
static GOES_ELSEWHERE: Mutex<BTreeMap<PathBuf, u64>> = Mutex::new(BTreeMap::new());

/// Says that the files of the store in `library_dir` go to the writer's
/// other devices, those of `at_most` bytes and less; or, with none, that
/// they go nowhere. A file larger than that is told of as it is put in
/// the store (`told_if_stays`).
pub fn goes_elsewhere(library_dir: &Path, at_most: Option<u64>) {
    let mut stores = GOES_ELSEWHERE.lock().unwrap_or_else(PoisonError::into_inner);
    match at_most {
        Some(most) => stores.insert(library_dir.to_owned(), most),
        None => stores.remove(library_dir),
    };
}

/// Tells the writer, as a file of `size` bytes is put in a store whose
/// files go to their other devices, that this one is too large to go:
/// where it is said only among the settings, when it is next looked for
/// on another device it is not there, and nothing said why. Whether it
/// was told.
fn told_if_stays(library_dir: &Path, name: &str, size: u64) -> bool {
    let most = GOES_ELSEWHERE.lock().unwrap_or_else(PoisonError::into_inner).get(library_dir).copied();
    let Some(most) = most.filter(|most| size > *most) else { return false };
    tracing::info!(name, size, most, "a file put in the library is larger than the server takes, and will not be sent");
    let name = name.to_owned();
    crate::notices::tell(move || tr!("core-sync-file-too-large", name = name.as_str(), most = most >> 20));
    true
}

/// Copies a file into the store and returns its stored path. When the content
/// is already there, nothing is copied and the existing path is returned.
pub fn store_file(library_dir: &Path, source: &Path, name: &str) -> Result<String> {
    let meta = fs::metadata(source).context(|| tr!("io-reading", path = source))?;
    if !meta.is_file() {
        return Err(Error::invalid(tr!("core-library-not-a-file", path = source)));
    }
    let hash = hash_file(source)?;
    if let Some(existing) = find_by_hash(library_dir, &hash) {
        return Ok(existing);
    }
    let dir = hash_dir(&hash);
    let target_dir = library_dir.join(&dir);
    fs::create_dir_all(&target_dir).context(|| tr!("io-creating", path = &target_dir))?;
    let name = file_name_for(name, source);
    let target = target_dir.join(&name);
    // Copy to a temporary name first: a crash must not leave half a file under its final name.
    let tmp = target_dir.join(format!(".tmp-{}", uuid::Uuid::new_v4()));
    if let Err(e) = fs::copy(source, &tmp) {
        let _ = fs::remove_file(&tmp);
        return Err(e).context(|| tr!("io-copying", path = source));
    }
    // On disk before the rename, or a crash may leave an empty file under
    // the final name, which the next attach of the same content would find.
    // Opened for writing: Windows flushes only a file it may write.
    if let Err(e) = fs::File::options().write(true).open(&tmp).and_then(|f| f.sync_all()) {
        let _ = fs::remove_file(&tmp);
        return Err(Error::io(tr!("io-flushing", path = &target), e));
    }
    if let Err(e) = fs::rename(&tmp, &target) {
        let _ = fs::remove_file(&tmp);
        return Err(e).context(|| tr!("io-storing", path = &target));
    }
    told_if_stays(library_dir, &name, meta.len());
    Ok(format!("{dir}/{name}"))
}

pub fn store_bytes(library_dir: &Path, bytes: &[u8], name: &str) -> Result<String> {
    let hash = hash_bytes(bytes);
    if let Some(existing) = find_by_hash(library_dir, &hash) {
        return Ok(existing);
    }
    let dir = hash_dir(&hash);
    let target_dir = library_dir.join(&dir);
    let name = safe_file_name(name, "file");
    crate::fsutil::write_atomic(&target_dir.join(&name), bytes)?;
    told_if_stays(library_dir, &name, bytes.len() as u64);
    Ok(format!("{dir}/{name}"))
}

/// Where a file with this hash that is arriving from elsewhere is written
/// until it is whole: in the folder where it is to stand, under a name the
/// store takes for a copy being made, so that what is left of one cut short
/// is cleared away as such a copy is (`find_by_hash`). The folder is made.
pub fn arriving(library_dir: &Path, hash: &str) -> Result<PathBuf> {
    if !is_hash(hash) {
        return Err(Error::invalid(tr!("core-pictures-not-as-asked")));
    }
    let dir = library_dir.join(hash_dir(hash));
    fs::create_dir_all(&dir).context(|| tr!("io-creating", path = &dir))?;
    Ok(dir.join(format!(".tmp-{}", uuid::Uuid::new_v4())))
}

/// The name to store under: the one asked for, with the extension of the source.
fn file_name_for(name: &str, source: &Path) -> String {
    let ext = source.extension().map(|e| e.to_string_lossy().to_lowercase()).filter(|e| !e.is_empty() && e.len() <= 8);
    let source_name = source.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    let base = if name.trim().is_empty() { source_name.clone() } else { name.to_owned() };
    let mut safe = safe_file_name(&base, "file");
    if let Some(ext) = ext {
        let suffix = format!(".{ext}");
        if !safe.to_lowercase().ends_with(&suffix) {
            safe.push_str(&suffix);
        }
    }
    safe
}

pub fn describe(library_dir: &Path, relative: &str) -> StoredFile {
    let name = relative.rsplit('/').next().unwrap_or(relative).to_owned();
    let meta = absolute(library_dir, relative).ok().and_then(|p| fs::metadata(p).ok());
    StoredFile {
        path: relative.to_owned(),
        name,
        size: meta.as_ref().map(|m| m.len()).unwrap_or(0),
        exists: meta.is_some_and(|m| m.is_file()),
        hash: hash_of_path(relative).unwrap_or_default().to_owned(),
        kind: super::kind_of(relative),
    }
}

/// Removes a stored file and the directories left empty by it.
pub fn delete(library_dir: &Path, relative: &str) -> Result<()> {
    let path = absolute(library_dir, relative)?;
    match fs::remove_file(&path) {
        Ok(()) => {}
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
        Err(e) => return Err(e).context(|| tr!("io-removing", path = &path)),
    }
    let root = library_dir.join(DIR);
    let mut dir = path.parent().map(Path::to_owned);
    while let Some(d) = dir {
        if d == root || !d.starts_with(&root) {
            break;
        }
        if fs::remove_dir(&d).is_err() {
            break; // not empty
        }
        dir = d.parent().map(Path::to_owned);
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_same_content_is_stored_once() {
        let tmp = tempfile::tempdir().unwrap();
        let lib = tmp.path().join("library");
        fs::create_dir_all(&lib).unwrap();
        let a = tmp.path().join("scan 1.PDF");
        let b = tmp.path().join("copy.pdf");
        fs::write(&a, b"%PDF-1.4 one").unwrap();
        fs::write(&b, b"%PDF-1.4 one").unwrap();

        let first = store_file(&lib, &a, "Nagy 1979 - The Best of the Achaeans").unwrap();
        assert!(first.ends_with("/Nagy 1979 - The Best of the Achaeans.pdf"), "{first}");
        assert_eq!(store_file(&lib, &b, "Other name").unwrap(), first);

        let info = describe(&lib, &first);
        assert!(info.exists);
        assert_eq!(info.size, 12);
        assert_eq!(info.hash.len(), 64);
        assert_eq!(find_by_hash(&lib, &info.hash).as_deref(), Some(first.as_str()));

        delete(&lib, &first).unwrap();
        assert!(!describe(&lib, &first).exists);
        assert!(fs::read_dir(lib.join(DIR)).unwrap().next().is_none());
    }

    /// What is told is not taken here: the test of `notices` takes it at
    /// the same time, and must find its own. That it reaches the writer as
    /// a file is taken in is tried with a server (`full_home.rs`).
    #[test]
    fn a_file_is_told_of_where_it_is_too_large_to_go_to_the_other_devices() {
        let tmp = tempfile::tempdir().unwrap();
        let lib = tmp.path().join("library");
        // A store whose files go nowhere says nothing of any file.
        assert!(!told_if_stays(&lib, "large-scan.pdf", 700));
        // One whose files go elsewhere says it of a file larger than goes, and of no other.
        goes_elsewhere(&lib, Some(600));
        assert!(!told_if_stays(&lib, "small-scan.pdf", 600), "a file as large as may go is not told of");
        assert!(told_if_stays(&lib, "large-scan.pdf", 601));
        assert!(!told_if_stays(&tmp.path().join("another library"), "large-scan.pdf", 700), "each store by itself");
        // And nothing once they go nowhere any more.
        goes_elsewhere(&lib, None);
        assert!(!told_if_stays(&lib, "large-scan.pdf", 700));
    }

    /// A letter of Devanagari is three bytes, and a file system takes 255 of them.
    #[test]
    fn a_name_is_no_longer_than_a_file_system_takes() {
        let tmp = tempfile::tempdir().unwrap();
        let lib = tmp.path().join("library");
        let pdf = tmp.path().join("scan.pdf");
        fs::write(&pdf, b"%PDF-1.4 one").unwrap();
        let name = |stored: &str| stored.rsplit('/').next().unwrap().to_owned();
        let long = format!("{} 1979 - {}", "क".repeat(10), "क".repeat(80));
        let stored = name(&store_file(&lib, &pdf, &long).unwrap());
        assert!(stored.len() <= 255 && stored.ends_with("क.pdf"), "{stored}");
        let stored = name(&store_bytes(&lib, b"a picture", &format!("{}.png", "क".repeat(100))).unwrap());
        assert!(stored.len() <= 255 && stored.ends_with("क.png"), "{stored}");
    }

    #[test]
    fn a_hash_that_is_none_finds_nothing() {
        let tmp = tempfile::tempdir().unwrap();
        for hash in ["", "a", "€uro", "../../etc", &"g".repeat(64)] {
            assert_eq!(find_by_hash(tmp.path(), hash), None, "{hash:?}");
        }
    }

    #[test]
    fn a_copy_cut_short_is_not_the_stored_file() {
        let tmp = tempfile::tempdir().unwrap();
        let lib = tmp.path().join("library");
        let source = tmp.path().join("scan.pdf");
        fs::write(&source, b"%PDF-1.4 the whole of it").unwrap();
        let hash = hash_file(&source).unwrap();

        // What a crash in the middle of a copy leaves in the hash's directory.
        let dir = lib.join(hash_dir(&hash));
        fs::create_dir_all(&dir).unwrap();
        let left = dir.join(".tmp-0000");
        fs::write(&left, b"%PDF-1.4 the wh").unwrap();
        let old = std::time::SystemTime::now() - std::time::Duration::from_secs(2 * 3600);
        fs::File::options().write(true).open(&left).unwrap().set_modified(old).unwrap();
        // And one that another copy is writing just now.
        fs::write(dir.join(".tmp-1111"), b"%PDF").unwrap();

        assert_eq!(find_by_hash(&lib, &hash), None);
        let stored = store_file(&lib, &source, "scan").unwrap();
        assert!(stored.ends_with("/scan.pdf"), "{stored}");
        assert_eq!(fs::read(lib.join(&stored)).unwrap(), b"%PDF-1.4 the whole of it");
        assert_eq!(find_by_hash(&lib, &hash).as_deref(), Some(stored.as_str()));
        assert!(!left.exists(), "a leftover of long ago is cleared away");
        assert!(dir.join(".tmp-1111").exists(), "a copy being made is left alone");
    }

    #[test]
    fn paths_cannot_leave_the_library() {
        let lib = Path::new("/data/library");
        assert!(absolute(lib, "attachments/ab/x/file.pdf").is_ok());
        assert!(absolute(lib, "../secrets").is_err());
        assert!(absolute(lib, "/etc/passwd").is_err());
        assert!(absolute(lib, "a/../../b").is_err());
        assert!(absolute(lib, "").is_err());
    }
}
