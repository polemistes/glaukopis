//! Firefox set up to start the helper (`host`) for this user: a small file,
//! the native manifest, that names the helper, the program to start, and
//! the plugin that may start it.
//!
//! Where Firefox looks for it, for one user: on Linux in
//! `~/.mozilla/native-messaging-hosts/` (a Firefox in a Snap looks there
//! too), on the Mac in `~/Library/Application Support/Mozilla/NativeMessagingHosts/`;
//! on Windows the file may be anywhere, and a key of the registry,
//! `HKCU\SOFTWARE\Mozilla\NativeMessagingHosts\org.glaukopis.notebook`,
//! holds its path as its default value: the file is kept in a folder of the
//! application's own, beside its settings (`%APPDATA%\glaukopis-native-messaging-hosts`). `GLAUKOPIS_FIREFOX_HOSTS_DIR`,
//! where it is set, is the folder, and nothing else is written or read:
//! no key of the registry either.
//!
//! On Linux Firefox looks in folders of the system as well, for everyone
//! on the computer: `/usr/lib/mozilla/native-messaging-hosts/`, and
//! `/usr/lib64/…` where the system keeps its libraries so. The packages put
//! the file there (`packaging/linux/org.glaukopis.notebook.json`, naming
//! `/usr/bin/glaukopis`), so that nobody who installed one has anything to
//! set up. Those folders are read here and never written: a file of the
//! user's own, where there is one, is the one Firefox takes, and the one
//! that is set up and removed. `GLAUKOPIS_FIREFOX_SYSTEM_HOSTS_DIR` names
//! the folder of the system for the scripts; with the first variable set
//! and not this one, no folder of the system is read.

use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use crate::error::{Error, IoContext, Result};
use crate::fsutil::write_atomic;
use crate::tr;

/// The helper's name to Firefox.
pub const HOST_NAME: &str = "org.glaukopis.notebook";
/// The file that tells Firefox of the helper.
pub const MANIFEST_FILE: &str = "org.glaukopis.notebook.json";
/// The plugin's id, the one plugin that may start the helper.
pub const EXTENSION_ID: &str = "notebook@glaukopis";
/// The variable that says where the file is written and read instead.
pub const HOSTS_DIR_VARIABLE: &str = "GLAUKOPIS_FIREFOX_HOSTS_DIR";
/// The variable that says which folder is read as the system's instead.
pub const SYSTEM_HOSTS_DIR_VARIABLE: &str = "GLAUKOPIS_FIREFOX_SYSTEM_HOSTS_DIR";
/// Where Firefox looks for everyone on a Linux computer: where the packages put the file.
const SYSTEM_DIRS: [&str; 2] = ["/usr/lib/mozilla/native-messaging-hosts", "/usr/lib64/mozilla/native-messaging-hosts"];

/// What is shown of the helper, by Firefox's own question in a Snap: one plain English line.
const DESCRIPTION: &str = "Glaukopis: takes what the Glaukopis plugin collects into Snippets";
/// The key of the registry on Windows, under `HKEY_CURRENT_USER`.
const REGISTRY_KEY: &str = r"SOFTWARE\Mozilla\NativeMessagingHosts\org.glaukopis.notebook";
/// The key as it is said to the writer.
const REGISTRY_KEY_SAID: &str = r"HKCU\SOFTWARE\Mozilla\NativeMessagingHosts\org.glaukopis.notebook";

/// Whether Firefox is set up to start the helper for this user.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Setup {
    /// Whether the file is there and names this program.
    pub installed: bool,
    /// Where the file is, or would be.
    pub manifest: String,
    /// The program it names where it names another than this one.
    pub other: Option<String>,
    /// Whether this is said of a file of the system's, there for everyone
    /// on the computer, as a package puts it: nothing is set up or removed
    /// here then, and Set up writes a file of the user's own, which Firefox
    /// takes before the system's.
    pub system: bool,
}

/// The file as Firefox reads it.
#[derive(Debug, Serialize, Deserialize)]
struct Manifest {
    name: String,
    #[serde(default)]
    description: String,
    path: String,
    #[serde(rename = "type")]
    kind: String,
    #[serde(default)]
    allowed_extensions: Vec<String>,
}

/// The file in `dir`.
pub fn manifest_path(dir: &Path) -> PathBuf {
    dir.join(MANIFEST_FILE)
}

/// Whether the file in `dir` is there and names `exe`; and the program it
/// names where that is another.
pub fn state(dir: &Path, exe: &Path) -> Setup {
    let path = manifest_path(dir);
    let manifest = path.display().to_string();
    let named = fs::read(&path).ok().and_then(|bytes| serde_json::from_slice::<Manifest>(&bytes).ok());
    match named {
        Some(named) if named.name == HOST_NAME => {
            let this = same_program(Path::new(&named.path), exe)
                && named.allowed_extensions.iter().any(|id| id == EXTENSION_ID);
            Setup { installed: this, manifest, other: (!this).then_some(named.path), system: false }
        }
        _ => Setup { installed: false, manifest, other: None, system: false },
    }
}

/// Whether two paths are of one program.
fn same_program(a: &Path, b: &Path) -> bool {
    a == b || matches!((a.canonicalize(), b.canonicalize()), (Ok(a), Ok(b)) if a == b)
}

/// Writes the file into `dir`, made where it is not there, naming `exe`.
pub fn set_up(dir: &Path, exe: &Path) -> Result<Setup> {
    let manifest = Manifest {
        name: HOST_NAME.into(),
        description: DESCRIPTION.into(),
        path: exe.display().to_string(),
        kind: "stdio".into(),
        allowed_extensions: vec![EXTENSION_ID.into()],
    };
    let bytes = serde_json::to_vec_pretty(&manifest)?;
    fs::create_dir_all(dir).context(|| tr!("io-creating", path = dir))?;
    write_atomic(&manifest_path(dir), &bytes)?;
    Ok(state(dir, exe))
}

/// Removes the file from `dir`; one not there is gone already.
pub fn remove(dir: &Path) -> Result<()> {
    let path = manifest_path(dir);
    match fs::remove_file(&path) {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(Error::io(tr!("io-removing", path = &path), e)),
        _ => Ok(()),
    }
}

/// Where the file is for this user, whether a key of the registry points
/// to it (on Windows, where the variable does not say the folder), and the
/// folders of the system where Firefox looks as well (on Linux).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Place {
    pub dir: PathBuf,
    pub registry: bool,
    pub system: Vec<PathBuf>,
}

impl Place {
    /// The place of this user on this system, or the folder the variable names.
    pub fn of_this_user() -> Place {
        let named = |variable: &str| std::env::var_os(variable).filter(|v| !v.is_empty()).map(PathBuf::from);
        let system = named(SYSTEM_HOSTS_DIR_VARIABLE);
        if let Some(dir) = named(HOSTS_DIR_VARIABLE) {
            return Place { dir, registry: false, system: system.into_iter().collect() };
        }
        let mut place = Place::of_the_system();
        if let Some(system) = system {
            place.system = vec![system];
        }
        place
    }

    /// Where Firefox looks on this system.
    fn of_the_system() -> Place {
        if cfg!(target_os = "windows") {
            // Beside the settings, not in their folder: on Windows that is
            // the usual data folder, which a move of the data takes away.
            let dir = crate::paths::settings_place().with_file_name("glaukopis-native-messaging-hosts");
            Place { dir, registry: true, system: Vec::new() }
        } else if cfg!(target_os = "macos") {
            let dir = home().join("Library").join("Application Support").join("Mozilla").join("NativeMessagingHosts");
            Place { dir, registry: false, system: Vec::new() }
        } else {
            Place {
                dir: home().join(".mozilla").join("native-messaging-hosts"),
                registry: false,
                system: SYSTEM_DIRS.iter().map(PathBuf::from).collect(),
            }
        }
    }

    /// Whether Firefox is set up here to start `exe`. On Windows the key
    /// must point to the file as well. Where the user has no file of their
    /// own for the helper, a file of the system's says it: Firefox takes the
    /// user's before the system's.
    pub fn state(&self, exe: &Path) -> Setup {
        let mut setup = state(&self.dir, exe);
        if self.registry && setup.installed {
            let pointed = registered().is_some_and(|path| same_program(&path, &manifest_path(&self.dir)));
            setup.installed = pointed;
        }
        if setup.installed || setup.other.is_some() {
            return setup;
        }
        let of_the_system: Vec<Setup> = self.system.iter().map(|dir| state(dir, exe)).collect();
        // One that names this program before one that names another.
        let found = of_the_system
            .iter()
            .find(|found| found.installed)
            .or_else(|| of_the_system.iter().find(|found| found.other.is_some()));
        match found {
            Some(found) => Setup { system: true, ..found.clone() },
            None => setup,
        }
    }

    /// Writes the file naming `exe`, and on Windows the key that points to
    /// it. Where what was written is not read back so, that is an error, and
    /// says what was found: never a Set up that does nothing.
    pub fn set_up(&self, exe: &Path) -> Result<Setup> {
        set_up(&self.dir, exe)?;
        let manifest = manifest_path(&self.dir);
        if self.registry {
            register(&manifest)?;
        }
        let setup = self.state(exe);
        if setup.installed {
            return Ok(setup);
        }
        let file = state(&self.dir, exe);
        let found = if !file.installed {
            file.other.unwrap_or_else(|| manifest.display().to_string())
        } else {
            registered().map_or_else(|| REGISTRY_KEY_SAID.to_owned(), |path| path.display().to_string())
        };
        Err(Error::invalid(tr!("core-notebook-firefox-not-read-back", found = found)))
    }

    /// Removes the file, and on Windows the key.
    pub fn remove(&self, exe: &Path) -> Result<Setup> {
        if self.registry {
            unregister()?;
        }
        remove(&self.dir)?;
        Ok(self.state(exe))
    }
}

/// The program as Firefox is to start it: this one, or, in an AppImage,
/// the AppImage itself, since the program inside is mounted at another
/// place each time it runs.
pub fn this_program(exe: PathBuf) -> PathBuf {
    std::env::var_os("APPIMAGE")
        .filter(|v| !v.is_empty())
        .map(PathBuf::from)
        .filter(|image| image.is_absolute() && image.is_file())
        .unwrap_or(exe)
}

fn home() -> PathBuf {
    let var = if cfg!(target_os = "windows") { "USERPROFILE" } else { "HOME" };
    std::env::var_os(var).map(PathBuf::from).unwrap_or_else(|| PathBuf::from("."))
}

/// Writes the key of the registry that points to the file (Windows).
fn register(manifest: &Path) -> Result<()> {
    registry::set(REGISTRY_KEY, manifest).map_err(|e| Error::io(tr!("io-writing", path = REGISTRY_KEY_SAID), e))
}

/// Removes the key (Windows); one not there is gone already.
fn unregister() -> Result<()> {
    registry::delete(REGISTRY_KEY).map_err(|e| Error::io(tr!("io-removing", path = REGISTRY_KEY_SAID), e))
}

/// The path the key holds, where it is there (Windows).
fn registered() -> Option<PathBuf> {
    registry::get(REGISTRY_KEY)
}

/// The default value of a key under `HKEY_CURRENT_USER`, through the
/// registry's own calls: the program `reg` was asked before, whose words are
/// printed in the code page of the console, so that a path with a letter
/// outside ASCII, as in the name of a user, came back otherwise than it was
/// written, and Firefox was never said to be set up.
#[cfg(windows)]
mod registry {
    use std::ffi::{OsStr, OsString};
    use std::io;
    use std::os::windows::ffi::{OsStrExt, OsStringExt};
    use std::path::{Path, PathBuf};
    use std::ptr::{null, null_mut};

    use windows_sys::Win32::Foundation::{ERROR_FILE_NOT_FOUND, ERROR_SUCCESS};
    use windows_sys::Win32::System::Registry::{
        HKEY_CURRENT_USER, REG_SZ, RRF_RT_REG_SZ, RegDeleteKeyW, RegGetValueW, RegSetKeyValueW,
    };

    fn wide(s: &OsStr) -> Vec<u16> {
        s.encode_wide().chain(Some(0)).collect()
    }

    fn done(code: u32) -> io::Result<()> {
        if code == ERROR_SUCCESS { Ok(()) } else { Err(io::Error::from_raw_os_error(code as i32)) }
    }

    /// Sets the key's default value to `value`, the key made where it is not there.
    pub fn set(key: &str, value: &Path) -> io::Result<()> {
        let key = wide(OsStr::new(key));
        let data = wide(value.as_os_str());
        let bytes = u32::try_from(data.len() * 2).map_err(|_| io::Error::from(io::ErrorKind::InvalidInput))?;
        // SAFETY: both strings end with a nought, and `bytes` is the length of `data` in bytes.
        done(unsafe { RegSetKeyValueW(HKEY_CURRENT_USER, key.as_ptr(), null(), REG_SZ, data.as_ptr().cast(), bytes) })
    }

    /// The key's default value, where the key is there and holds a string.
    pub fn get(key: &str) -> Option<PathBuf> {
        let key = wide(OsStr::new(key));
        let mut bytes = 0u32;
        // SAFETY: asked for the size alone, with no buffer.
        let found = unsafe {
            RegGetValueW(HKEY_CURRENT_USER, key.as_ptr(), null(), RRF_RT_REG_SZ, null_mut(), null_mut(), &mut bytes)
        };
        if found != ERROR_SUCCESS || bytes == 0 {
            return None;
        }
        let mut data = vec![0u16; (bytes as usize).div_ceil(2)];
        // SAFETY: `data` holds `bytes` bytes, as the registry said it needs.
        let found = unsafe {
            RegGetValueW(
                HKEY_CURRENT_USER,
                key.as_ptr(),
                null(),
                RRF_RT_REG_SZ,
                null_mut(),
                data.as_mut_ptr().cast(),
                &mut bytes,
            )
        };
        if found != ERROR_SUCCESS {
            return None;
        }
        let end = data.iter().position(|&c| c == 0).unwrap_or(data.len());
        Some(PathBuf::from(OsString::from_wide(&data[..end]))).filter(|path| !path.as_os_str().is_empty())
    }

    /// Removes the key; one not there is gone already.
    pub fn delete(key: &str) -> io::Result<()> {
        let key = wide(OsStr::new(key));
        // SAFETY: the string ends with a nought.
        let code = unsafe { RegDeleteKeyW(HKEY_CURRENT_USER, key.as_ptr()) };
        if code == ERROR_FILE_NOT_FOUND { Ok(()) } else { done(code) }
    }
}

/// No registry but Windows'.
#[cfg(not(windows))]
mod registry {
    use std::io;
    use std::path::{Path, PathBuf};

    pub fn set(_key: &str, _value: &Path) -> io::Result<()> {
        Err(io::Error::from(io::ErrorKind::Unsupported))
    }

    pub fn get(_key: &str) -> Option<PathBuf> {
        None
    }

    pub fn delete(_key: &str) -> io::Result<()> {
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_file_is_written_read_back_as_installed_and_removed() {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("mozilla").join("native-messaging-hosts");
        let exe = tmp.path().join("bin").join("glaukopis");
        let before = state(&dir, &exe);
        assert_eq!(
            before,
            Setup { installed: false, manifest: manifest_path(&dir).display().to_string(), other: None, system: false }
        );

        let setup = set_up(&dir, &exe).unwrap();
        assert!(setup.installed);
        assert_eq!(setup.other, None);
        assert!(dir.join(MANIFEST_FILE).is_file(), "the folder was made");

        remove(&dir).unwrap();
        assert!(!state(&dir, &exe).installed);
        assert!(!dir.join(MANIFEST_FILE).exists());
        remove(&dir).unwrap();
    }

    #[test]
    fn the_file_is_as_firefox_wants_it() {
        let tmp = tempfile::tempdir().unwrap();
        let exe = tmp.path().join("glaukopis");
        set_up(tmp.path(), &exe).unwrap();
        let written: serde_json::Value =
            serde_json::from_slice(&fs::read(tmp.path().join("org.glaukopis.notebook.json")).unwrap()).unwrap();
        assert_eq!(
            written,
            serde_json::json!({
                "name": "org.glaukopis.notebook",
                "description": DESCRIPTION,
                "path": exe.display().to_string(),
                "type": "stdio",
                "allowed_extensions": ["notebook@glaukopis"],
            })
        );
        assert!(Path::new(written["path"].as_str().unwrap()).is_absolute());
        assert!(!DESCRIPTION.contains('\n'));
    }

    #[test]
    fn another_program_named_is_told() {
        let tmp = tempfile::tempdir().unwrap();
        let older = tmp.path().join("old").join("glaukopis");
        let this = tmp.path().join("new").join("glaukopis");
        set_up(tmp.path(), &older).unwrap();
        let setup = state(tmp.path(), &this);
        assert!(!setup.installed);
        assert_eq!(setup.other.as_deref(), Some(older.display().to_string().as_str()));
        let setup = set_up(tmp.path(), &this).unwrap();
        assert!(setup.installed && setup.other.is_none(), "written again, it names this one");
    }

    #[test]
    fn a_file_of_another_helper_or_none_that_can_be_read_is_not_installed() {
        let tmp = tempfile::tempdir().unwrap();
        let exe = tmp.path().join("glaukopis");
        fs::write(manifest_path(tmp.path()), "{ not json").unwrap();
        assert!(!state(tmp.path(), &exe).installed);
        let other = serde_json::json!({"name": "org.other", "path": exe, "type": "stdio", "allowed_extensions": [EXTENSION_ID]});
        fs::write(manifest_path(tmp.path()), other.to_string()).unwrap();
        assert_eq!(
            state(tmp.path(), &exe),
            Setup {
                installed: false,
                manifest: manifest_path(tmp.path()).display().to_string(),
                other: None,
                system: false
            }
        );
    }

    /// A place with a folder of the user's and one of the system's, both in a folder of the test.
    fn place_in(tmp: &Path) -> Place {
        Place { dir: tmp.join("user"), registry: false, system: vec![tmp.join("none"), tmp.join("system")] }
    }

    #[test]
    fn a_file_of_the_system_sets_firefox_up_for_everyone() {
        let tmp = tempfile::tempdir().unwrap();
        let place = place_in(tmp.path());
        let exe = tmp.path().join("bin").join("glaukopis");
        assert!(!place.state(&exe).installed, "nothing anywhere yet");

        set_up(&tmp.path().join("system"), &exe).unwrap();
        let setup = place.state(&exe);
        assert!(setup.installed && setup.system && setup.other.is_none());
        assert_eq!(setup.manifest, manifest_path(&tmp.path().join("system")).display().to_string());
        assert!(!tmp.path().join("user").exists(), "the user's folder is not made by looking");
    }

    #[test]
    fn the_users_own_file_is_said_before_the_systems() {
        let tmp = tempfile::tempdir().unwrap();
        let place = place_in(tmp.path());
        let packaged = tmp.path().join("usr").join("glaukopis");
        let built = tmp.path().join("built").join("glaukopis");
        set_up(&tmp.path().join("system"), &packaged).unwrap();

        // Another program than the system's file names: said, as of the system's.
        let setup = place.state(&built);
        assert!(!setup.installed && setup.system);
        assert_eq!(setup.other.as_deref(), Some(packaged.display().to_string().as_str()));

        // Set up writes the user's own, which is then what is said, and Remove takes it away again.
        let setup = place.set_up(&built).unwrap();
        assert!(setup.installed && !setup.system);
        assert_eq!(setup.manifest, manifest_path(&tmp.path().join("user")).display().to_string());
        let setup = place.remove(&built).unwrap();
        assert!(!setup.installed && setup.system, "the system's file is left where it is");
        assert!(tmp.path().join("system").join(MANIFEST_FILE).is_file());
    }

    #[test]
    fn the_file_the_packages_install_is_the_one_set_up_writes() {
        let packaged = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../packaging/linux").join(MANIFEST_FILE);
        let packaged: serde_json::Value = serde_json::from_slice(&fs::read(&packaged).unwrap()).unwrap();
        let tmp = tempfile::tempdir().unwrap();
        set_up(tmp.path(), Path::new("/usr/bin/glaukopis")).unwrap();
        let written: serde_json::Value = serde_json::from_slice(&fs::read(manifest_path(tmp.path())).unwrap()).unwrap();
        assert_eq!(packaged, written, "the packages' file names /usr/bin/glaukopis as Set up would");
    }

    #[test]
    fn the_variable_says_the_folder_and_no_key() {
        // Read as the scripts set it; not set by a test, which would reach
        // the others running at the same time.
        let place = Place::of_this_user();
        let system = std::env::var_os(SYSTEM_HOSTS_DIR_VARIABLE).filter(|v| !v.is_empty()).map(PathBuf::from);
        if let Some(dir) = std::env::var_os(HOSTS_DIR_VARIABLE).filter(|v| !v.is_empty()) {
            assert_eq!(
                place,
                Place { dir: PathBuf::from(dir), registry: false, system: system.into_iter().collect() },
                "with the folder named, no folder of the system is read but one that is named too"
            );
        } else if cfg!(target_os = "linux") {
            assert!(place.dir.ends_with(".mozilla/native-messaging-hosts"));
            assert!(!place.registry);
            if system.is_none() {
                assert!(
                    place.system.iter().all(|dir| dir.starts_with("/usr") && dir.ends_with("native-messaging-hosts"))
                );
                assert_eq!(place.system.len(), 2);
            }
        }
    }

    /// On Windows, a key of the test's own: written, read back as it was
    /// written with letters outside ASCII in it, and removed.
    #[cfg(windows)]
    #[test]
    fn the_registry_gives_back_what_was_written() {
        let key = format!(r"SOFTWARE\Glaukopis-test-{}", std::process::id());
        let path = PathBuf::from(r"C:\Users\Åse Ødegård\AppData\Roaming\glaukopis-native-messaging-hosts\x.json");
        registry::set(&key, &path).unwrap();
        assert_eq!(registry::get(&key), Some(path));
        registry::delete(&key).unwrap();
        assert_eq!(registry::get(&key), None);
        registry::delete(&key).unwrap();
    }
}
