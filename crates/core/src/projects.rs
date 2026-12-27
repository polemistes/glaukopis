//! Projects on disk.
//!
//! A project is a CRDT document owned by the interface. Here it is
//! stored without being interpreted:
//!
//! ```text
//! projects/<id>/project.json   name, dates, what the list of projects shows
//! projects/<id>/state.bin      the document as one update
//! projects/<id>/updates.log    changes since, each in a record (see `history`)
//! projects/<id>/history/       earlier states, thinned as they age
//! projects/<id>/changes.log    the full history, where it is on (see `history`)
//! projects/<id>/kept.json      where things came from, where it does not go to the others
//! ```
//!
//! A deleted project is moved to `projects/.trash/` and can be brought back.
//!
//! How the projects are arranged on this computer, the folders they are put
//! in and which form the page of projects shows, is kept beside them in
//! `projects/folders.json`. A project says which folder it is in
//! in its own `project.json`; the folders themselves are in the one file.

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};

use crate::changes::{self, Area};
use crate::error::{Error, IoContext, Result};
use crate::fsutil::write_atomic;
use crate::paths::DataDir;
use crate::sidefile;
use crate::tr;
use crate::written::times::now;

pub mod history;
pub mod whole;
use history::{Record, append_record, now_ms, read_records};

const INFO: &str = "project.json";
pub(crate) const STATE: &str = "state.bin";
pub(crate) const LOG: &str = "updates.log";
pub(crate) const HISTORY: &str = "history";
const TRASH: &str = ".trash";
const TOKEN: &str = "sharing.key";
/// Where things came from, kept on this computer where it does not follow a
/// shared project to the others. The interface owns its shape.
const KEPT: &str = "kept.json";
const FOLDERS: &str = "folders.json";
/// In the view of a project, the comment that is being begun: see `save_view`.
const COMMENTING: &str = "commenting";

/// The three forms of the page of projects: the last used, as cards; all of
/// them, as a list in folders; all of them, as a map around the owl.
pub const SHOWN: [&str; 2] = ["recent", "list"];

/// One at a time changes the file of folders: it is read, changed and written whole.
static FOLDERS_LOCK: Mutex<()> = Mutex::new(());

/// And one at a time the file of what is kept about a project, project.json,
/// for the same reason: the commands run on threads of their own, and the
/// page asks for two changes of it at once (the state saved and the place
/// kept, as the window loses focus), of which one would otherwise be lost.
/// Taken after `FOLDERS_LOCK` where both are, never before it.
static INFO_LOCK: Mutex<()> = Mutex::new(());

/// And one at a time reads, adds to or saves what a document holds, its state
/// and its log: two windows may have it open. A log is emptied only once the
/// state that holds it is written, so that one who read the old state and then
/// the emptied log would have neither what the log held nor the new state.
/// Taken before the other locks where they are taken too.
static HELD_LOCK: Mutex<()> = Mutex::new(());

/// What `list` read of each project when it last went through a folder of
/// projects, by the folder (`projects/` of a data folder) and the name of
/// each project's folder in it: how its `project.json` lay then (how much it
/// held and when it was written, as `whole::lying` has it), and what
/// it said. A project whose file lies as it did is not read and understood
/// again: the list of a writer's thousands of documents is asked for by
/// every window whenever any of them is saved, and several times by each
/// round of the synchronization.
///
/// What this process writes itself is forgotten as it is written
/// (`write_info`), so that a file written twice within what the disk tells
/// times apart by, and as long as it was, is never taken for what it was.
static LISTED: Mutex<BTreeMap<PathBuf, Listed>> = Mutex::new(BTreeMap::new());

/// How many times this process has written what is kept about a project:
/// a listing during which it did keeps nothing of what it read, since what
/// it read of the project written may be what was there before.
static INFOS_WRITTEN: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

/// The projects of one folder as they were last listed.
type Listed = BTreeMap<std::ffi::OsString, ((u64, i64), ProjectInfo)>;

/// Of how many folders of projects what was listed is held: the
/// application has one, and the tests have many, one after another.
const LISTED_FOLDERS: usize = 4;

/// The most history kept for one project.
const HISTORY_LIMIT: usize = 40;
/// The least time between two states kept in the history, in seconds.
const HISTORY_INTERVAL: i64 = 10 * 60;
/// The longest name of a project, in characters.
const NAME_LIMIT: usize = 200;

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct MapInfo {
    pub id: String,
    pub name: String,
    pub elements: usize,
}

/// How a project is shared, when it is. The token that admits this copy to
/// the room is kept beside this, in a file of its own: what is here is told
/// to the interface, and the token never is.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Sharing {
    pub server: String,
    pub room: String,
    /// Whether this user published the project, and may invite and remove others.
    pub owner: bool,
    /// Who this copy is among the collaborators. Nothing for the owner.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub member: Option<String>,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ProjectInfo {
    pub id: String,
    pub name: String,
    pub description: String,
    pub created: String,
    pub modified: String,
    /// Kept for the list of projects, which does not read the documents.
    pub maps: Vec<MapInfo>,
    pub words: usize,
    pub references: usize,
    /// The pictures the project uses, by the names the store keeps them by:
    /// so that the store can say where a picture is used.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub pictures: Vec<String>,
    /// The files of the fonts that it carries, by their hashes.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub fonts: Vec<String>,
    /// The files of the profiles of printing presses that it carries, by
    /// their hashes: so that the library can say which projects use one.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub profiles: Vec<String>,
    /// The references the project cites, by their ids: so that the library
    /// can say where a work is cited. Nothing for a project last saved
    /// before this was kept.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cited: Option<Vec<String>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub sharing: Option<Sharing>,
    /// The folder the project is in on this computer, by its id; none for
    /// one that is in no folder. See `Folder`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub folder: Option<String>,
    /// What the interface wants to find again: the map that was open, the view.
    #[serde(skip_serializing_if = "serde_json::Value::is_null")]
    pub view: serde_json::Value,
    /// The sources of the project: the tabs of the file side beside it, each
    /// a place in a file of the library, and which of them is active.
    /// On this computer alone, as `view` is; the interface owns their
    /// shape.
    #[serde(skip_serializing_if = "serde_json::Value::is_null")]
    pub sources: serde_json::Value,
}

/// A folder of projects, on this computer alone: a name under which the
/// list of projects gathers some of them. A folder may lie in another.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Folder {
    pub id: String,
    pub name: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub parent: Option<String>,
    /// Sorts among its siblings as a string; new folders are given one after the last.
    pub order: String,
    /// Whether the list of projects shows it open when the application
    /// starts: a folder is closed unless the writer has said so.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub open: bool,
}

/// The id of the Inbox: the folder that is always among the folders, at the
/// top, in which what comes from outside is put as documents
/// (`docs/plans/the-inbox-and-surfaces.md`, stage 4). It is the same on every
/// computer, so that a document says the same folder everywhere.
pub const INBOX: &str = "inbox";

/// What the Inbox is called where nothing better is at hand: the interface
/// shows its own word for it, in the writer's language.
const INBOX_NAME: &str = "Inbox";

/// How the projects are arranged on this computer: `projects/folders.json`.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Arrangement {
    pub folders: Vec<Folder>,
    /// Which form of the page of projects is shown: one of `SHOWN`, or nothing yet.
    #[serde(skip_serializing_if = "String::is_empty")]
    pub shown: String,
    /// Where folders and projects were put by hand on the map of the projects,
    /// each from what holds it, by its key there: `folder:<id>` or `project:<id>`.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub places: BTreeMap<String, Place>,
    /// The favourite projects, by id, in the order they were made favourites.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub favourites: Vec<String>,
}

impl Arrangement {
    /// The arrangement with the Inbox in it: always there, at the top, under
    /// its own name, whatever was read or written. It is made unfolded, and
    /// stands first where the folders are in the order they were made.
    fn with_inbox(mut self) -> Self {
        match self.folders.iter_mut().find(|f| f.id == INBOX) {
            Some(inbox) => {
                inbox.parent = None;
                inbox.name = INBOX_NAME.to_owned();
            }
            None => self.folders.insert(
                0,
                Folder {
                    id: INBOX.to_owned(),
                    name: INBOX_NAME.to_owned(),
                    parent: None,
                    order: "000000".to_owned(),
                    open: true,
                },
            ),
        }
        self
    }
}

/// A place on the map of the projects, from what holds the thing put there.
#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
pub struct Place {
    pub x: f64,
    pub y: f64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LoadedProject {
    pub info: ProjectInfo,
    /// The document as one update, or nothing for a new project.
    pub state: Option<Vec<u8>>,
    /// Changes made after that state, in order.
    pub updates: Vec<Vec<u8>>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryEntry {
    /// The file name, which is the time the state was kept.
    pub id: String,
    pub time: String,
    pub size: u64,
}

#[derive(Debug, Clone)]
pub struct Projects {
    root: PathBuf,
    /// What is said to have changed when something of them is written: the
    /// projects, or what else is kept as projects are (`telling`).
    area: Area,
}

fn held() -> std::sync::MutexGuard<'static, ()> {
    HELD_LOCK.lock().unwrap_or_else(|e| e.into_inner())
}

fn check_id(id: &str) -> Result<()> {
    let ok = !id.is_empty()
        && id.len() <= 64
        && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-')
        && !id.starts_with('-');
    if ok { Ok(()) } else { Err(Error::invalid(tr!("core-projects-bad-id", id = id))) }
}

impl Projects {
    pub fn new(data: &DataDir) -> Self {
        Self::at(data.projects())
    }

    pub fn at(root: impl Into<PathBuf>) -> Self {
        Projects { root: root.into(), area: Area::Projects }
    }

    /// The same, saying another area changed when something is written:
    /// for documents that are kept as projects are and are none, as the
    /// surfaces (`surfaces`), so that the windows read again what did
    /// change and not the list of projects.
    pub(crate) fn telling(mut self, area: Area) -> Self {
        self.area = area;
        self
    }

    pub fn dir(&self, id: &str) -> Result<PathBuf> {
        check_id(id)?;
        Ok(self.root.join(id))
    }

    /// Where projects kept their pictures when each kept its own: the
    /// directories that are still there, of projects and of those that were
    /// deleted. The store of pictures takes in what they hold.
    pub fn picture_directories(&self) -> Vec<PathBuf> {
        let mut out = Vec::new();
        for root in [self.root.clone(), self.root.join(TRASH)] {
            let Ok(entries) = fs::read_dir(&root) else { continue };
            out.extend(entries.flatten().map(|e| e.path().join("files")).filter(|p| p.is_dir()));
        }
        out.sort();
        out
    }

    /// Where the readable copy of a project is kept: its own folder, beside its state.
    pub fn readable_dir(&self, id: &str) -> Result<PathBuf> {
        self.existing_dir(id)
    }

    pub(crate) fn existing_dir(&self, id: &str) -> Result<PathBuf> {
        let dir = self.dir(id)?;
        if dir.join(INFO).is_file() { Ok(dir) } else { Err(Error::not_found(tr!("core-projects-the-project"))) }
    }

    /// The folder to write in what a window has of a project: its own, or, where the project was deleted
    /// while the window had it open, the one it went to the trash in. What was written in it is then saved
    /// with it, and comes back with it.
    fn dir_to_write(&self, id: &str) -> Result<PathBuf> {
        let gone = match self.existing_dir(id) {
            Ok(dir) => return Ok(dir),
            Err(gone) => gone,
        };
        let Ok(trash) = fs::read_dir(self.root.join(TRASH)) else { return Err(gone) };
        trash
            .flatten()
            .filter(|e| e.file_name().to_string_lossy().split_once('_').is_some_and(|(_, of)| of == id))
            .map(|e| e.path())
            .filter(|dir| dir.join(INFO).is_file())
            // The last time it was deleted: the names begin with the time.
            .max()
            .ok_or(gone)
    }

    fn read_info(dir: &Path) -> Result<ProjectInfo> {
        let path = dir.join(INFO);
        let text = fs::read_to_string(&path).context(|| tr!("io-reading", path = &path))?;
        serde_json::from_str(&text).map_err(|e| Error::Parse { path, message: e.to_string() })
    }

    fn write_info(&self, dir: &Path, info: &ProjectInfo) -> Result<()> {
        let written = write_atomic(&dir.join(INFO), serde_json::to_string_pretty(info)?.as_bytes());
        // What was listed of it is forgotten, also where the writing failed halfway: see `LISTED`.
        INFOS_WRITTEN.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        if let (Some(root), Some(name)) = (dir.parent(), dir.file_name())
            && let Some(listed) = LISTED.lock().unwrap_or_else(|e| e.into_inner()).get_mut(root)
        {
            listed.remove(name);
        }
        written?;
        changes::changed(self.area);
        Ok(())
    }

    /// All projects, the most recently changed first. What is kept about a
    /// project is read from its file where the file does not lie as it did
    /// when the projects were last listed (`LISTED`).
    pub fn list(&self) -> Result<Vec<ProjectInfo>> {
        let mut out = Vec::new();
        let entries = match fs::read_dir(&self.root) {
            Ok(e) => e,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(out),
            Err(e) => return Err(e).context(|| tr!("io-reading", path = &self.root)),
        };
        // Taken out while the folder is gone through, so that nothing waits
        // for a listing: another that lists meanwhile reads every file.
        let written_before = INFOS_WRITTEN.load(std::sync::atomic::Ordering::SeqCst);
        let mut before = LISTED.lock().unwrap_or_else(|e| e.into_inner()).remove(&self.root).unwrap_or_default();
        let mut now = Listed::new();
        for entry in entries.flatten() {
            let dir = entry.path();
            let Ok(meta) = fs::metadata(dir.join(INFO)) else { continue };
            if !meta.is_file() {
                continue;
            }
            let written = meta
                .modified()
                .ok()
                .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                .map_or(0, |d| d.as_nanos() as i64);
            let lies = (meta.len(), written);
            let name = entry.file_name();
            let info = match before.remove(&name) {
                Some((lay, info)) if lay == lies => info,
                _ => match Self::read_info(&dir) {
                    Ok(info) => info,
                    Err(e) => {
                        tracing::warn!(%e, "a project could not be read");
                        continue;
                    }
                },
            };
            out.push(info.clone());
            now.insert(name, (lies, info));
        }
        {
            let mut listed = LISTED.lock().unwrap_or_else(|e| e.into_inner());
            if listed.len() >= LISTED_FOLDERS {
                listed.clear();
            }
            // Under the lock `write_info` forgets under: a project written
            // while the folder was gone through is not kept as it was read.
            if INFOS_WRITTEN.load(std::sync::atomic::Ordering::SeqCst) == written_before {
                listed.insert(self.root.clone(), now);
            }
        }
        out.sort_by(|a, b| b.modified.cmp(&a.modified).then(a.name.cmp(&b.name)));
        Ok(out)
    }

    pub fn info(&self, id: &str) -> Result<ProjectInfo> {
        Self::read_info(&self.existing_dir(id)?)
    }

    fn check_name(name: &str) -> Result<String> {
        let name = name.split_whitespace().collect::<Vec<_>>().join(" ");
        if name.is_empty() {
            return Err(Error::invalid(tr!("core-projects-needs-name")));
        }
        if name.chars().count() > NAME_LIMIT {
            return Err(Error::invalid(tr!("core-projects-name-too-long")));
        }
        Ok(name)
    }

    /// The name a project takes from the title of its top element, which the
    /// user typed as a title and not as a name: one too long for a name is
    /// cut, with an ellipsis, rather than refused. A refusal came after the
    /// state was written, and told the user at every save that the project
    /// could not be saved.
    fn fit_name(title: &str) -> String {
        let name = title.split_whitespace().collect::<Vec<_>>().join(" ");
        if name.chars().count() <= NAME_LIMIT {
            return name;
        }
        let mut cut: String = name.chars().take(NAME_LIMIT - 1).collect();
        cut.truncate(cut.trim_end().len());
        cut.push('…');
        cut
    }

    pub fn create(&self, name: &str) -> Result<ProjectInfo> {
        self.create_in(name, None)
    }

    /// Creates a project in a folder, or in none. The folder must be there.
    pub fn create_in(&self, name: &str, folder: Option<&str>) -> Result<ProjectInfo> {
        self.create_with_id(&uuid::Uuid::new_v4().to_string(), name, folder)
    }

    /// Creates a project under a given id: the copy of a shared project has the
    /// id of the room it belongs to.
    pub fn create_with_id(&self, id: &str, name: &str, folder: Option<&str>) -> Result<ProjectInfo> {
        let name = Self::check_name(name)?;
        if let Some(folder) = folder {
            Self::folder_in(&self.read_arrangement()?, folder)?;
        }
        let dir = self.dir(id)?;
        if dir.exists() {
            return Err(Error::invalid(tr!("core-projects-id-taken")));
        }
        fs::create_dir_all(&dir).context(|| tr!("io-creating", path = &dir))?;
        let stamp = now();
        let info = ProjectInfo {
            id: id.to_owned(),
            name,
            created: stamp.clone(),
            modified: stamp,
            folder: folder.map(str::to_owned),
            ..Default::default()
        };
        self.write_info(&dir, &info)?;
        Ok(info)
    }

    /// Makes a project that another computer of the writer's holds,
    /// under its id, with all it holds: the state is written before
    /// what is known of the project, so that it is never in the list empty,
    /// where opening it would begin it anew. A folder left by a making that
    /// was cut short, with a state and nothing known of it, is made again.
    pub fn create_from(&self, id: &str, name: &str, state: &[u8]) -> Result<ProjectInfo> {
        self.create_from_with(id, name, state, |_| {})
    }

    /// As `create_from`, with what else is known of the project said before
    /// anything about it is written (`known`): what the writer's home says
    /// of a project that is fetched, its folder and what the list shows of
    /// it, is then written with it, once, and not in a writing of its own
    /// for each (a computer that fetches thousands waits for
    /// the disk at every writing). The id and the dates are not `known`'s to say.
    pub fn create_from_with(
        &self,
        id: &str,
        name: &str,
        state: &[u8],
        known: impl FnOnce(&mut ProjectInfo),
    ) -> Result<ProjectInfo> {
        let dir = self.dir(id)?;
        if dir.join(INFO).is_file() {
            return Err(Error::invalid(tr!("core-projects-id-taken")));
        }
        fs::create_dir_all(&dir).context(|| tr!("io-creating", path = &dir))?;
        write_atomic(&dir.join(STATE), state)?;
        let stamp = now();
        let mut info = ProjectInfo { name: name.to_owned(), ..Default::default() };
        known(&mut info);
        info.id = id.to_owned();
        info.name = Self::check_name(&Self::fit_name(&info.name))?;
        info.created = stamp.clone();
        info.modified = stamp;
        self.write_info(&dir, &info)?;
        Ok(info)
    }

    /// Keeps a whole state of the project among its earlier versions: the
    /// project as it stood here before what another computer wrote came
    /// into it. See `keep_whole`.
    pub fn keep_version(&self, id: &str, whole: &[u8], always: bool) -> Result<Option<String>> {
        keep_whole(&self.existing_dir(id)?, whole, always)
    }

    /// The folder of a project in the trash, by the name it has there.
    pub fn trashed_dir(&self, trashed: &str) -> Result<PathBuf> {
        if trashed.contains(['/', '\\']) || trashed.starts_with('.') || trashed.is_empty() {
            return Err(Error::invalid(tr!("core-projects-not-in-trash")));
        }
        Ok(self.root.join(TRASH).join(trashed))
    }

    /// Changes what is kept about a project. The id and the date of creation stay.
    pub fn update_info(&self, id: &str, change: impl FnOnce(&mut ProjectInfo)) -> Result<ProjectInfo> {
        self.update_info_in(&self.existing_dir(id)?, change)
    }

    fn update_info_in(&self, dir: &Path, change: impl FnOnce(&mut ProjectInfo)) -> Result<ProjectInfo> {
        let _held = INFO_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        let mut info = Self::read_info(dir)?;
        let before = info.clone();
        change(&mut info);
        info.id = before.id.clone();
        info.created = before.created.clone();
        info.name = Self::check_name(&info.name)?;
        // What changes nothing is not written, and no window is told that the projects changed.
        if info != before {
            self.write_info(dir, &info)?;
        }
        Ok(info)
    }

    /// Keeps where the writer was in the project, as a window has it. The view is the interface's own; of what
    /// is in it, two things are known here: `drafts`, what is written in fields of the project and not yet
    /// sent, by the field, and `commenting`, the comment that is being begun. Another window that has the project
    /// open may have kept its own there, which this one does not know of. Only what is named in `written` is
    /// taken from `view`: the fields this window has written in, sent or given up, and `commenting` where it
    /// began or ended one. The rest stays as it is kept.
    pub fn save_view(&self, id: &str, mut view: serde_json::Value, written: &[String]) -> Result<()> {
        self.update_info_in(&self.dir_to_write(id)?, |info| {
            if let Some(now) = view.as_object_mut() {
                let fields = |view: &serde_json::Value| view["drafts"].as_object().cloned().unwrap_or_default();
                let mut drafts = fields(&info.view);
                let mine = now.remove("drafts").and_then(|d| d.as_object().cloned()).unwrap_or_default();
                drafts.retain(|field, _| !written.contains(field));
                drafts.extend(mine.into_iter().filter(|(field, _)| written.contains(field)));
                if !drafts.is_empty() {
                    now.insert("drafts".to_owned(), drafts.into());
                }
                if !written.iter().any(|w| w == COMMENTING) {
                    match info.view.get(COMMENTING) {
                        Some(begun) => now.insert(COMMENTING.to_owned(), begun.clone()),
                        None => now.remove(COMMENTING),
                    };
                }
            }
            info.view = view;
        })?;
        Ok(())
    }

    /// Has the tabs beside every project that show the file `from` of the
    /// library show `to` in its stead, each at the place it was read at: a PDF
    /// made searchable is a new file, and the scan it was made of is gone
    /// (`Library::replace_file`). A window that has a project open holds its
    /// tabs itself, and is told by the shell.
    pub fn replace_in_tabs(&self, from: &str, to: &str) -> Result<()> {
        let shows = |tab: &serde_json::Value| tab["file"] == from;
        for info in self.list()? {
            if !info.sources["tabs"].as_array().is_some_and(|tabs| tabs.iter().any(shows)) {
                continue;
            }
            self.update_info(&info.id, |info| {
                let tabs = info.sources.get_mut("tabs").and_then(serde_json::Value::as_array_mut);
                for tab in tabs.into_iter().flatten().filter(|tab| shows(tab)) {
                    tab["file"] = to.into();
                }
            })?;
        }
        Ok(())
    }

    /// Says when a project was made and last changed, where that is another
    /// day than the one it was written on this computer: a thing collected
    /// then and made a document now (`docs/plans/the-inbox-and-surfaces.md`,
    /// stage 4). It is its day in the list until it is written in. A time
    /// that is none, or lies ahead, changes nothing.
    pub fn date(&self, id: &str, made: &str) -> Result<ProjectInfo> {
        let rfc3339 = &time::format_description::well_known::Rfc3339;
        let Ok(when) = time::OffsetDateTime::parse(made.trim(), rfc3339) else {
            return self.info(id);
        };
        if when > time::OffsetDateTime::now_utc() {
            return self.info(id);
        }
        let stamp = when.to_offset(time::UtcOffset::UTC).replace_nanosecond(0).unwrap_or(when);
        let Ok(stamp) = stamp.format(rfc3339) else { return self.info(id) };
        let dir = self.existing_dir(id)?;
        let _held = INFO_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        let mut info = Self::read_info(&dir)?;
        info.created = stamp.clone();
        info.modified = stamp;
        self.write_info(&dir, &info)?;
        Ok(info)
    }

    pub fn rename(&self, id: &str, name: &str) -> Result<ProjectInfo> {
        let name = Self::check_name(name)?;
        self.update_info(id, |info| {
            info.name = name;
            info.modified = now();
        })
    }

    /// Where things came from that is kept on this computer for a project,
    /// where it does not follow the project to the others:
    /// null where nothing is. A file that cannot be read is set aside, and
    /// said to be, and nothing is kept until it is written again.
    pub fn kept(&self, id: &str) -> Result<serde_json::Value> {
        let dir = self.existing_dir(id)?;
        Ok(sidefile::read_json::<serde_json::Value>(&dir.join(KEPT))?.value().unwrap_or(serde_json::Value::Null))
    }

    /// Keeps where things came from for a project on this computer; null
    /// takes the file away.
    pub fn save_kept(&self, id: &str, kept: &serde_json::Value) -> Result<()> {
        let path = self.dir_to_write(id)?.join(KEPT);
        if kept.is_null() {
            return match fs::remove_file(&path) {
                Err(e) if e.kind() != std::io::ErrorKind::NotFound => {
                    Err(e).context(|| tr!("io-writing", path = &path))
                }
                _ => Ok(()),
            };
        }
        write_atomic(&path, &serde_json::to_vec(kept)?)
    }

    pub fn load(&self, id: &str) -> Result<LoadedProject> {
        let dir = self.existing_dir(id)?;
        let _held = held();
        let info = Self::read_info(&dir)?;
        let state = match fs::read(dir.join(STATE)) {
            Ok(bytes) => Some(bytes),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
            Err(e) => return Err(e).context(|| tr!("core-projects-reading")),
        };
        let updates = read_log(&dir.join(LOG))?;
        Ok(LoadedProject { info, state, updates })
    }

    /// Adds a change made here to the log, written now. It is on disk when this returns.
    pub fn append(&self, id: &str, update: &[u8]) -> Result<()> {
        self.append_change(id, update, true, now_ms())
    }

    /// Adds a change to the log: whether it was made here or came from
    /// another, and when it was written, in milliseconds since 1970. It is
    /// on disk when this returns.
    pub fn append_change(&self, id: &str, update: &[u8], here: bool, time: i64) -> Result<()> {
        if update.is_empty() {
            return Ok(());
        }
        let _held = held();
        let dir = self.dir_to_write(id)?;
        append_record(&dir.join(LOG), &Record::change(update.to_vec(), here, time))
    }

    /// Replaces the stored state by a new one that holds everything, and
    /// empties the log. An earlier state is kept in the history now and then.
    /// What the new one lacks of what is stored is put into it: it is never
    /// written over.
    pub fn save_state(&self, id: &str, state: &[u8], summary: Option<Summary>) -> Result<ProjectInfo> {
        self.save_state_keeping(id, state, summary, false)
    }

    /// As `save_state`; with `keep`, where the project's full history is on,
    /// what the log held is kept in it rather than thrown away, and a history
    /// that is not there begins with this state (see `history`). Without it,
    /// a history that is there is deleted: it has been turned off, here or on
    /// another copy of the project.
    pub fn save_state_keeping(
        &self,
        id: &str,
        state: &[u8],
        summary: Option<Summary>,
        keep: bool,
    ) -> Result<ProjectInfo> {
        let _held = held();
        let dir = self.dir_to_write(id)?;
        let whole = whole::with_what_lies(&dir, state);
        let state = whole.as_ref();
        keep_history(&dir)?;
        write_atomic(&dir.join(STATE), state)?;
        remove_copies(&dir);
        if keep {
            self.keep_changes(&dir, &dir.join(LOG), state)?;
        } else {
            history::forget_changes_in(&dir)?;
        }
        // Only now may the log go: the state holds what it held.
        match fs::remove_file(dir.join(LOG)) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e).context(|| tr!("core-projects-emptying-log")),
        }
        self.update_info_in(&dir, |info| {
            info.modified = now();
            if let Some(s) = summary {
                info.maps = s.maps;
                info.words = s.words;
                info.references = s.references;
                info.pictures = s.pictures;
                info.fonts = s.fonts;
                info.profiles = s.profiles;
                info.cited = s.cited;
                if let Some(name) = s.name.filter(|n| !n.trim().is_empty()) {
                    info.name = Self::fit_name(&name);
                }
                if let Some(description) = s.description {
                    info.description = description;
                }
            }
        })
    }

    pub fn history(&self, id: &str) -> Result<Vec<HistoryEntry>> {
        let dir = self.existing_dir(id)?;
        let mut list = list_history(&dir.join(HISTORY));
        list.reverse();
        Ok(list)
    }

    pub fn history_state(&self, id: &str, entry: &str) -> Result<Vec<u8>> {
        let dir = self.existing_dir(id)?;
        if parse_stamp(entry).is_none() || entry.contains(['/', '\\']) {
            return Err(Error::invalid(tr!("core-projects-not-in-history")));
        }
        let path = dir.join(HISTORY).join(entry);
        fs::read(&path).context(|| tr!("io-reading", path = &path))
    }

    /// Notes that the project is shared, and keeps the token that admits this copy.
    pub fn share(&self, id: &str, sharing: Sharing, token: &str) -> Result<ProjectInfo> {
        let dir = self.existing_dir(id)?;
        let token = token.trim();
        if token.is_empty() {
            return Err(Error::invalid(tr!("core-projects-no-token")));
        }
        let path = dir.join(TOKEN);
        write_atomic(&path, token.as_bytes())?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            fs::set_permissions(&path, fs::Permissions::from_mode(0o600))
                .context(|| tr!("core-projects-closing", path = &path))?;
        }
        self.update_info(id, |info| info.sharing = Some(sharing))
    }

    /// The project is this user's alone again. What it holds stays.
    pub fn unshare(&self, id: &str) -> Result<ProjectInfo> {
        let dir = self.existing_dir(id)?;
        match fs::remove_file(dir.join(TOKEN)) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e).context(|| tr!("core-projects-forgetting-token")),
        }
        self.update_info(id, |info| info.sharing = None)
    }

    /// How the project is shared, with the token that admits this copy.
    pub fn shared(&self, id: &str) -> Result<(Sharing, String)> {
        let dir = self.existing_dir(id)?;
        let not_shared = || Error::invalid(tr!("core-projects-not-shared"));
        let sharing = Self::read_info(&dir)?.sharing.ok_or_else(not_shared)?;
        let token = match fs::read_to_string(dir.join(TOKEN)) {
            Ok(text) => text.trim().to_owned(),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Err(not_shared()),
            Err(e) => return Err(e).context(|| tr!("core-projects-reading-token")),
        };
        if token.is_empty() {
            return Err(not_shared());
        }
        Ok((sharing, token))
    }

    /// Moves the project to the trash.
    pub fn delete(&self, id: &str) -> Result<()> {
        // Nothing of it is being saved meanwhile: another window may have it open.
        let _held = held();
        let dir = self.existing_dir(id)?;
        let trash = self.root.join(TRASH);
        fs::create_dir_all(&trash).context(|| tr!("io-creating", path = &trash))?;
        let target = trash.join(format!("{}_{}", stamp_name(time::OffsetDateTime::now_utc().unix_timestamp()), id));
        fs::rename(&dir, &target).context(|| tr!("core-projects-to-trash"))?;
        changes::changed(self.area);
        // A project deleted is no longer a favourite, nor again when it is brought back.
        if self.read_arrangement().is_ok_and(|a| a.favourites.iter().any(|f| f == id)) {
            let left = self.change_arrangement(|a| {
                a.favourites.retain(|f| f != id);
                Ok(())
            });
            if let Err(e) = left {
                tracing::warn!(%e, "a deleted project could not be taken off the favourites");
            }
        }
        Ok(())
    }

    /// Projects in the trash, the most recently deleted first. One whose
    /// project.json cannot be read is said in the log, and given by the
    /// name of its folder, so that it can at least be removed for good.
    pub fn trash(&self) -> Result<Vec<(String, ProjectInfo)>> {
        let mut out = Vec::new();
        let Ok(entries) = fs::read_dir(self.root.join(TRASH)) else { return Ok(out) };
        for entry in entries.flatten() {
            let path = entry.path();
            if !path.is_dir() {
                continue;
            }
            let name = entry.file_name().to_string_lossy().into_owned();
            let info = match Self::read_info(&path) {
                Ok(info) => info,
                Err(e) => {
                    tracing::warn!(%e, trashed = %name, "a project in the trash could not be read");
                    let id = name.split_once('_').map_or(name.as_str(), |(_, id)| id).to_owned();
                    ProjectInfo { id, name: name.clone(), ..Default::default() }
                }
            };
            out.push((name, info));
        }
        out.sort_by(|a, b| b.0.cmp(&a.0));
        Ok(out)
    }

    /// Brings a project back from the trash, under its own id. Where a
    /// project of that id is there already, as when a shared project was
    /// deleted and joined again, it comes back as a project of its own under
    /// a new id, with all it held, its history among it, and not shared: the
    /// room it was shared in is the other one's. The user is told so.
    pub fn restore(&self, trashed: &str) -> Result<ProjectInfo> {
        if trashed.contains(['/', '\\']) || trashed.starts_with('.') {
            return Err(Error::invalid(tr!("core-projects-not-in-trash")));
        }
        let from = self.root.join(TRASH).join(trashed);
        let mut info = Self::read_info(&from)?;
        let to = self.dir(&info.id)?;
        if !to.exists() {
            fs::rename(&from, &to).context(|| tr!("core-projects-bringing-back"))?;
            // Also where it is brought back by a round of the synchronization, which no window asked for.
            changes::changed(self.area);
            return Ok(info);
        }
        let taken = std::mem::replace(&mut info.id, uuid::Uuid::new_v4().to_string());
        let to = self.dir(&info.id)?;
        fs::rename(&from, &to).context(|| tr!("core-projects-bringing-back"))?;
        info.sharing = None;
        match fs::remove_file(to.join(TOKEN)) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e).context(|| tr!("core-projects-forgetting-token")),
        }
        self.write_info(&to, &info)?;
        tracing::info!(taken, id = %info.id, "a project brought back from the trash had an id that is taken; it has a new one");
        let name = info.name.clone();
        crate::notices::tell(move || tr!("core-projects-restored-anew", name = name.as_str()));
        Ok(info)
    }

    /// Takes a project off this device wholly, not into the trash: a
    /// document of a phone's Inbox that left it on another device, or was
    /// deleted there (`docs/plans/the-inbox-on-the-phone.md`). It is kept
    /// in the home, and on the computers. One that is not here is let be.
    pub fn let_go(&self, id: &str) -> Result<()> {
        let dir = self.dir(id)?;
        match fs::remove_dir_all(&dir) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(()),
            Err(e) => return Err(e).context(|| tr!("io-removing", path = &dir)),
        }
        changes::changed(self.area);
        Ok(())
    }

    /// Takes folders off this device, with no document moved: those of a
    /// phone's Inbox that left it on another device, whose documents leave
    /// with them. The Inbox stays.
    pub fn let_go_folders(&self, ids: &[String]) -> Result<()> {
        if ids.is_empty() {
            return Ok(());
        }
        self.change_arrangement(|a| {
            a.folders.retain(|f| f.id == INBOX || !ids.contains(&f.id));
            for f in a.folders.iter_mut() {
                if f.parent.as_ref().is_some_and(|p| ids.contains(p)) {
                    f.parent = None;
                }
            }
            Ok(())
        })
    }

    /// Removes a project in the trash for good.
    pub fn purge(&self, trashed: &str) -> Result<()> {
        if trashed.contains(['/', '\\']) || trashed.starts_with('.') || trashed.is_empty() {
            return Err(Error::invalid(tr!("core-projects-not-in-trash")));
        }
        let dir = self.root.join(TRASH).join(trashed);
        if !dir.is_dir() {
            return Err(Error::not_found(tr!("core-projects-the-project-in-trash")));
        }
        fs::remove_dir_all(&dir).context(|| tr!("io-removing", path = &dir))?;
        changes::changed(self.area);
        Ok(())
    }

    /// A new project that holds what another held at an earlier time. The
    /// project itself is left as it is: in a document that several may have
    /// changed, going back is not something that can be done to everyone.
    pub fn copy_from_history(&self, id: &str, entry: &str, name: &str) -> Result<ProjectInfo> {
        let state = self.history_state(id, entry)?;
        let source = self.info(id)?;
        let mut copy = self.create(name)?;
        let to = self.dir(&copy.id)?;
        write_atomic(&to.join(STATE), &state)?;
        copy.description = source.description;
        copy.folder = source.folder;
        self.write_info(&to, &copy)?;
        Ok(copy)
    }

    /// A copy of a project under a new id.
    pub fn duplicate(&self, id: &str, name: &str) -> Result<ProjectInfo> {
        let from = self.existing_dir(id)?;
        let source = Self::read_info(&from)?;
        let mut copy = self.create(name)?;
        let to = self.dir(&copy.id)?;
        let _held = held();
        for file in [STATE, LOG, KEPT] {
            let path = from.join(file);
            if path.is_file() {
                fs::copy(&path, to.join(file)).context(|| tr!("io-copying", path = &path))?;
            }
        }
        copy.description = source.description;
        copy.maps = source.maps;
        copy.words = source.words;
        copy.references = source.references;
        copy.pictures = source.pictures;
        copy.fonts = source.fonts;
        copy.profiles = source.profiles;
        copy.cited = source.cited;
        copy.folder = source.folder;
        // The files read beside the text go with it; where it was left does not.
        copy.sources = source.sources;
        self.write_info(&to, &copy)?;
        Ok(copy)
    }

    // ---- folders: see `Folder` ----

    /// The folders and the places of the map. A file that cannot be read
    /// is set aside (see `sidefile`), and the projects stand in no folder
    /// until they are put in one again.
    pub(crate) fn read_arrangement(&self) -> Result<Arrangement> {
        let arrangement: Arrangement = sidefile::read_json(&self.root.join(FOLDERS))?.or_default();
        Ok(arrangement.with_inbox())
    }

    /// The file they are kept in, which stays also where nothing is in it.
    pub(crate) fn arrangement_file(&self) -> PathBuf {
        self.root.join(FOLDERS)
    }

    fn write_arrangement(&self, arrangement: &Arrangement) -> Result<()> {
        write_atomic(&self.root.join(FOLDERS), serde_json::to_string_pretty(arrangement)?.as_bytes())?;
        changes::changed(self.area);
        Ok(())
    }

    /// Reads the arrangement, changes it, and writes it back, one at a time.
    pub(crate) fn change_arrangement<T>(&self, change: impl FnOnce(&mut Arrangement) -> Result<T>) -> Result<T> {
        let _held = FOLDERS_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        let mut arrangement = self.read_arrangement()?;
        let out = change(&mut arrangement)?;
        // Whatever the change did, the Inbox is there, at the top, as it is.
        let arrangement = arrangement.with_inbox();
        self.write_arrangement(&arrangement)?;
        Ok(out)
    }

    /// The folders, in the order they were made.
    pub fn folders(&self) -> Result<Vec<Folder>> {
        let mut folders = self.read_arrangement()?.folders;
        folders.sort_by(|a, b| a.order.cmp(&b.order).then(a.name.cmp(&b.name)));
        Ok(folders)
    }

    /// Where folders and projects were put by hand on the map of the projects.
    pub fn places(&self) -> Result<BTreeMap<String, Place>> {
        Ok(self.read_arrangement()?.places)
    }

    /// Puts things on the map of the projects, or (with none) lets them be placed
    /// by themselves again; several at once, as one change. Returns all the places.
    pub fn set_places(&self, changes: &BTreeMap<String, Option<Place>>) -> Result<BTreeMap<String, Place>> {
        for (key, place) in changes {
            let known = key.strip_prefix("folder:").or_else(|| key.strip_prefix("project:"));
            if known.is_none_or(|id| id.is_empty()) || key.len() > 200 {
                return Err(Error::invalid(tr!("core-projects-not-a-place", key = key.as_str())));
            }
            if place.is_some_and(|p| !p.x.is_finite() || !p.y.is_finite()) {
                return Err(Error::invalid(tr!("core-projects-not-a-place", key = key.as_str())));
            }
        }
        self.change_arrangement(|a| {
            for (key, place) in changes {
                match place {
                    Some(p) => a.places.insert(key.clone(), Place { x: p.x.round(), y: p.y.round() }),
                    None => a.places.remove(key),
                };
            }
            Ok(a.places.clone())
        })
    }

    /// The favourite projects, by id, in the order they were made favourites.
    pub fn favourites(&self) -> Result<Vec<String>> {
        Ok(self.read_arrangement()?.favourites)
    }

    /// Makes a project a favourite, after the others, or takes it off the
    /// favourites; the order of the rest is kept. Returns the favourites.
    pub fn set_favourite(&self, id: &str, on: bool) -> Result<Vec<String>> {
        check_id(id)?;
        if on {
            self.existing_dir(id)?;
        }
        self.change_arrangement(|a| {
            let there = a.favourites.iter().any(|f| f == id);
            if on && !there {
                a.favourites.push(id.to_owned());
            } else if !on {
                a.favourites.retain(|f| f != id);
            }
            Ok(a.favourites.clone())
        })
    }

    /// Which form of the page of projects is shown: one of `SHOWN`, or an empty string where none was chosen.
    pub fn shown(&self) -> Result<String> {
        let shown = self.read_arrangement()?.shown;
        // The map was once a form of the page; it is a place of its own now.
        Ok(if shown == "map" { "recent".to_owned() } else { shown })
    }

    pub fn set_shown(&self, kind: &str) -> Result<()> {
        if !SHOWN.contains(&kind) {
            return Err(Error::invalid(tr!("core-projects-not-a-form", kind = kind)));
        }
        self.change_arrangement(|a| {
            a.shown = kind.to_owned();
            Ok(())
        })
    }

    /// The Inbox is not renamed, moved or deleted: refused, where that is asked of it.
    fn not_the_inbox(id: &str) -> Result<()> {
        if id == INBOX {
            return Err(Error::invalid(tr!("core-projects-inbox-stays")));
        }
        Ok(())
    }

    fn folder_in<'a>(arrangement: &'a Arrangement, id: &str) -> Result<&'a Folder> {
        arrangement.folders.iter().find(|f| f.id == id).ok_or_else(|| Error::not_found(tr!("core-projects-the-folder")))
    }

    /// Whether `folder` is `ancestor`, or lies under it.
    fn folder_under(arrangement: &Arrangement, folder: &str, ancestor: &str) -> bool {
        let mut at = Some(folder.to_owned());
        let mut steps = 0;
        while let Some(id) = at {
            if id == ancestor {
                return true;
            }
            steps += 1;
            if steps > arrangement.folders.len() {
                return false;
            }
            at = arrangement.folders.iter().find(|f| f.id == id).and_then(|f| f.parent.clone());
        }
        false
    }

    pub fn folder_create(&self, name: &str, parent: Option<&str>) -> Result<Folder> {
        self.folder_create_with_id(&uuid::Uuid::new_v4().to_string(), name, parent)
    }

    /// Makes a folder under a given id: one that was deleted is made again as
    /// it was, when that is undone, so that what named it finds it.
    pub fn folder_create_with_id(&self, id: &str, name: &str, parent: Option<&str>) -> Result<Folder> {
        let name = Self::check_name(name)?;
        if id.trim().is_empty() {
            return Err(Error::invalid(tr!("core-projects-folder-id-taken")));
        }
        self.change_arrangement(|a| {
            if a.folders.iter().any(|f| f.id == id) {
                return Err(Error::invalid(tr!("core-projects-folder-id-taken")));
            }
            if let Some(parent) = parent {
                Self::folder_in(a, parent)?;
            }
            let last = a.folders.iter().map(|f| f.order.as_str()).max();
            let folder = Folder {
                id: id.to_owned(),
                name,
                parent: parent.map(str::to_owned),
                order: next_order(last),
                open: false,
            };
            a.folders.push(folder.clone());
            Ok(folder)
        })
    }

    pub fn folder_rename(&self, id: &str, name: &str) -> Result<Folder> {
        Self::not_the_inbox(id)?;
        let name = Self::check_name(name)?;
        self.change_arrangement(|a| {
            Self::folder_in(a, id)?;
            let folder = a.folders.iter_mut().find(|f| f.id == id).expect("found above");
            folder.name = name;
            Ok(folder.clone())
        })
    }

    /// Whether the list of projects shows a folder open when the application starts.
    pub fn folder_set_open(&self, id: &str, open: bool) -> Result<Folder> {
        self.change_arrangement(|a| {
            Self::folder_in(a, id)?;
            let folder = a.folders.iter_mut().find(|f| f.id == id).expect("found above");
            folder.open = open;
            Ok(folder.clone())
        })
    }

    /// Puts a folder in another, or at the top. A folder cannot be put in
    /// itself or in one that lies under it.
    pub fn folder_move(&self, id: &str, parent: Option<&str>) -> Result<Folder> {
        Self::not_the_inbox(id)?;
        self.change_arrangement(|a| {
            Self::folder_in(a, id)?;
            if let Some(parent) = parent {
                Self::folder_in(a, parent)?;
                if Self::folder_under(a, parent, id) {
                    return Err(Error::invalid(tr!("core-projects-folder-in-itself")));
                }
            }
            let folder = a.folders.iter_mut().find(|f| f.id == id).expect("found above");
            folder.parent = parent.map(str::to_owned);
            Ok(folder.clone())
        })
    }

    /// Deletes a folder. The folders and projects in it move up to where it was.
    pub fn folder_delete(&self, id: &str) -> Result<()> {
        Self::not_the_inbox(id)?;
        let parent = self.change_arrangement(|a| {
            let parent = Self::folder_in(a, id)?.parent.clone();
            for f in a.folders.iter_mut() {
                if f.parent.as_deref() == Some(id) {
                    f.parent = parent.clone();
                }
            }
            a.folders.retain(|f| f.id != id);
            Ok(parent)
        })?;
        for info in self.list()? {
            if info.folder.as_deref() == Some(id) {
                self.update_info(&info.id, |i| i.folder = parent.clone())?;
            }
        }
        Ok(())
    }

    /// Puts a project in a folder, or in none. The project is not changed by it: the date stays.
    pub fn move_to_folder(&self, id: &str, folder: Option<&str>) -> Result<ProjectInfo> {
        if let Some(folder) = folder {
            Self::folder_in(&self.read_arrangement()?, folder)?;
        }
        self.update_info(id, |info| info.folder = folder.map(str::to_owned))
    }
}

/// An order after the last: the keys count up as decimal numbers of six
/// places, so that comparing them as strings is comparing them as numbers.
fn next_order(last: Option<&str>) -> String {
    let n = last.and_then(|s| s.trim().parse::<u64>().ok()).unwrap_or(0);
    format!("{:06}", n + 1)
}

/// What the interface reports about the document when it saves its state.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Summary {
    pub name: Option<String>,
    /// The first words of the project's text, shown on its card.
    pub description: Option<String>,
    pub maps: Vec<MapInfo>,
    pub words: usize,
    pub references: usize,
    /// The pictures of the figures, each by the name it is kept by.
    pub pictures: Vec<String>,
    /// The files of the fonts that it carries, each by its hash.
    pub fonts: Vec<String>,
    /// The files of the profiles of presses that it carries, each by its hash.
    pub profiles: Vec<String>,
    /// The references cited, each by its id.
    pub cited: Option<Vec<String>>,
}

/// Earlier versions wrote every map as Markdown beside the project. Those
/// copies are no longer written, and one that is left would show the project
/// as it once was: they are removed, and nothing else.
fn remove_copies(dir: &Path) {
    let copies = dir.join("maps");
    let Ok(entries) = fs::read_dir(&copies) else { return };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_file() && path.extension().is_some_and(|e| e == "md") {
            let _ = fs::remove_file(path);
        }
    }
    // Goes only if nothing else was in it.
    let _ = fs::remove_dir(&copies);
}

/// Keeps the state in `dir` (`state.bin`) in its `history/` before it is
/// replaced, now and then: not within ten minutes of the newest kept, and
/// the history thinned to forty, the old sparse and the recent dense. A
/// project's document and the notebook's are kept so.
pub(crate) fn keep_history(dir: &Path) -> Result<()> {
    let state = dir.join(STATE);
    if !state.is_file() {
        return Ok(());
    }
    let history = dir.join(HISTORY);
    let kept = list_history(&history);
    let now_unix = time::OffsetDateTime::now_utc().unix_timestamp();
    let newest = kept.last().and_then(|h| parse_stamp(&h.id));
    if newest.is_some_and(|t| now_unix - t < HISTORY_INTERVAL) {
        return Ok(());
    }
    fs::create_dir_all(&history).context(|| tr!("io-creating", path = &history))?;
    let name = format!("{}.bin", stamp_name(now_unix));
    // Whole or not at all: one cut short would be taken for the newest, and nothing kept after it.
    let whole = fs::read(&state).context(|| tr!("core-projects-keeping-state"))?;
    write_atomic(&history.join(&name), &whole)?;
    thin(&history, now_unix);
    Ok(())
}

/// Thins the kept states: when over the limit, the entry closest in time to
/// its neighbours goes, so that recent history is dense and old history
/// sparse but present.
fn thin(history: &Path, now_unix: i64) {
    let mut kept = list_history(history);
    while kept.len() > HISTORY_LIMIT {
        let times: Vec<i64> = kept.iter().map(|h| parse_stamp(&h.id).unwrap_or(0)).collect();
        let drop = which_to_thin(&times, now_unix);
        let _ = fs::remove_file(history.join(&kept[drop].id));
        kept.remove(drop);
    }
}

/// Keeps `whole`, a document as one update, among the earlier states in
/// `dir`: what it held before something came into it from another computer
/// of the writer's. As `keep_history`, not within ten minutes
/// of the newest kept, unless `always`: where two computers wrote apart,
/// the document as it stood here is kept whatever was kept before. Returns
/// the name of what was kept.
pub(crate) fn keep_whole(dir: &Path, whole: &[u8], always: bool) -> Result<Option<String>> {
    let history = dir.join(HISTORY);
    let now_unix = time::OffsetDateTime::now_utc().unix_timestamp();
    let newest = list_history(&history).last().and_then(|h| parse_stamp(&h.id));
    if !always && newest.is_some_and(|t| now_unix - t < HISTORY_INTERVAL) {
        return Ok(None);
    }
    fs::create_dir_all(&history).context(|| tr!("io-creating", path = &history))?;
    let name = format!("{}.bin", stamp_name(now_unix));
    write_atomic(&history.join(&name), whole)?;
    thin(&history, now_unix);
    Ok(Some(name))
}

/// Reads the changes of the log. A record cut short by a crash, and anything
/// after it, is left out.
pub(crate) fn read_log(path: &Path) -> Result<Vec<Vec<u8>>> {
    Ok(read_records(path)?.into_iter().map(|r| r.update).collect())
}

/// Which of the kept states, by their times from the oldest, goes when the
/// history is over its limit: the one closest in time to its neighbours,
/// weighed by age, so that old entries go before new ones. The first and
/// the last are never chosen. Wants three times or more.
fn which_to_thin(times: &[i64], now: i64) -> usize {
    let mut drop = 1;
    let mut smallest = f64::INFINITY;
    for i in 1..times.len() - 1 {
        let gap = (times[i + 1] - times[i - 1]) as f64;
        // In fractions, not whole numbers: the span over the age, small for
        // the dense and for the old. A state younger than an hour is weighed
        // as an hour old.
        let age = ((now - times[i]) as f64).max(3600.0);
        let score = gap / age;
        if score < smallest {
            smallest = score;
            drop = i;
        }
    }
    drop
}

fn stamp_name(unix: i64) -> String {
    let t = time::OffsetDateTime::from_unix_timestamp(unix).unwrap_or(time::OffsetDateTime::UNIX_EPOCH);
    format!(
        "{:04}{:02}{:02}T{:02}{:02}{:02}Z",
        t.year(),
        u8::from(t.month()),
        t.day(),
        t.hour(),
        t.minute(),
        t.second()
    )
}

fn parse_stamp(name: &str) -> Option<i64> {
    let s = name.strip_suffix(".bin").unwrap_or(name);
    if s.len() != 16 || !s.ends_with('Z') || s.as_bytes()[8] != b'T' {
        return None;
    }
    let n = |r: std::ops::Range<usize>| s.get(r)?.parse::<u32>().ok();
    let date =
        time::Date::from_calendar_date(n(0..4)? as i32, time::Month::try_from(n(4..6)? as u8).ok()?, n(6..8)? as u8)
            .ok()?;
    let t = time::Time::from_hms(n(9..11)? as u8, n(11..13)? as u8, n(13..15)? as u8).ok()?;
    Some(time::PrimitiveDateTime::new(date, t).assume_utc().unix_timestamp())
}

fn list_history(dir: &Path) -> Vec<HistoryEntry> {
    let mut out = Vec::new();
    let Ok(entries) = fs::read_dir(dir) else { return out };
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().into_owned();
        let Some(unix) = parse_stamp(&name) else { continue };
        let time = time::OffsetDateTime::from_unix_timestamp(unix)
            .ok()
            .and_then(|t| t.format(&time::format_description::well_known::Rfc3339).ok())
            .unwrap_or_default();
        out.push(HistoryEntry { id: name, time, size: entry.metadata().map(|m| m.len()).unwrap_or(0) });
    }
    out.sort_by(|a, b| a.id.cmp(&b.id));
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn projects() -> (tempfile::TempDir, Projects) {
        let tmp = tempfile::tempdir().unwrap();
        let p = Projects::at(tmp.path().join("projects"));
        (tmp, p)
    }

    #[test]
    fn the_projects_are_listed_as_they_are_now_whatever_was_listed_before() {
        let (_tmp, p) = projects();
        let a = p.create("Alpha").unwrap().id;
        let b = p.create("Beta").unwrap().id;
        let names = |p: &Projects| {
            let mut names: Vec<String> = p.list().unwrap().into_iter().map(|i| i.name).collect();
            names.sort();
            names
        };
        assert_eq!(names(&p), ["Alpha", "Beta"]);
        // Listed again with nothing written: the same, from what was read.
        assert_eq!(names(&p), ["Alpha", "Beta"]);
        // Written by this process: a name of the same length, within what the disk tells times apart by.
        p.rename(&a, "Aleph").unwrap();
        assert_eq!(names(&p), ["Aleph", "Beta"]);
        // Written from outside, as another program would: longer, so that it lies otherwise.
        let file = p.dir(&b).unwrap().join(INFO);
        let written = fs::read_to_string(&file).unwrap().replace("Beta", "Beta, written elsewhere");
        fs::write(&file, written).unwrap();
        assert_eq!(names(&p), ["Aleph", "Beta, written elsewhere"]);
        // Deleted, made, and one whose file cannot be read: listed as they are.
        p.delete(&a).unwrap();
        p.create("Gamma").unwrap();
        assert_eq!(names(&p), ["Beta, written elsewhere", "Gamma"]);
        fs::write(&file, "{ damaged").unwrap();
        assert_eq!(names(&p), ["Gamma"]);
        // Another folder of projects has its own.
        let (_other_tmp, other) = projects();
        other.create("Elsewhere").unwrap();
        assert_eq!(names(&other), ["Elsewhere"]);
        assert_eq!(names(&p), ["Gamma"]);
    }

    #[test]
    fn a_project_made_from_a_state_is_written_with_what_else_is_known_of_it() {
        let (_tmp, p) = projects();
        fs::create_dir_all(&p.root).unwrap();
        let made = p
            .create_from_with("fetched", "As the document calls itself", b"state", |info| {
                info.name = "As the home calls it".into();
                info.words = 31;
                info.folder = Some("a-folder".into());
                info.id = "another".into();
            })
            .unwrap();
        assert_eq!((made.id.as_str(), made.name.as_str(), made.words), ("fetched", "As the home calls it", 31));
        assert_eq!(p.info("fetched").unwrap(), made);
        assert!(!made.created.is_empty() && made.created == made.modified);
        // With nothing else known, as `create_from` makes it.
        assert_eq!(p.create_from("plain", "Plain", b"state").unwrap().name, "Plain");
    }

    #[test]
    fn what_changes_nothing_of_a_project_is_not_written() {
        let (_tmp, p) = projects();
        let id = p.create("Still").unwrap().id;
        let file = p.dir(&id).unwrap().join(INFO);
        let lay = || whole::lying(&file);
        let before = lay();
        std::thread::sleep(std::time::Duration::from_millis(20));
        p.update_info(&id, |info| info.words = 0).unwrap();
        assert_eq!(lay(), before, "not written again");
        p.update_info(&id, |info| info.words = 7).unwrap();
        assert_ne!(lay(), before);
        assert_eq!(p.info(&id).unwrap().words, 7);
    }

    /// Two writers of project.json at once, as the page has them when the
    /// window loses focus: neither change is lost.
    #[test]
    fn two_writers_of_a_project_at_once() {
        let (_tmp, p) = projects();
        let id = p.create("Busy").unwrap().id;
        std::thread::scope(|scope| {
            for writer in 0..8 {
                let (p, id) = (&p, &id);
                scope.spawn(move || {
                    for _ in 0..25 {
                        p.update_info(id, |info| {
                            info.words += 1;
                            if writer % 2 == 0 {
                                info.view = serde_json::json!({ "writer": writer });
                            }
                        })
                        .unwrap();
                    }
                });
            }
        });
        assert_eq!(p.info(&id).unwrap().words, 8 * 25);
    }

    #[test]
    fn the_sources_of_a_project_are_kept_and_go_with_a_copy() {
        let (_tmp, p) = projects();
        let id = p.create("Read").unwrap().id;
        assert!(p.info(&id).unwrap().sources.is_null());
        let sources = serde_json::json!({
            "tabs": [{ "id": "t1", "file": "abc", "place": { "page": 3, "at": 0.5 }, "zoom": null }],
            "active": "t1",
        });
        p.update_info(&id, |info| info.sources = sources.clone()).unwrap();
        assert_eq!(p.info(&id).unwrap().sources, sources);
        let copy = p.duplicate(&id, "Copy").unwrap();
        assert_eq!(p.info(&copy.id).unwrap().sources, sources);

        // The file made searchable, which is another file: every tab of it follows, at its place.
        let other = p.create("Other").unwrap().id;
        p.replace_in_tabs("abc", "def").unwrap();
        for id in [&id, &copy.id] {
            let now = p.info(id).unwrap().sources;
            assert_eq!((&now["tabs"][0]["file"], &now["tabs"][0]["place"]["page"]), (&"def".into(), &3.into()));
            assert_eq!(now["active"], "t1");
        }
        assert!(p.info(&other).unwrap().sources.is_null());
    }

    #[test]
    fn create_list_rename() {
        let (_tmp, p) = projects();
        assert!(p.list().unwrap().is_empty());
        let a = p.create("  Homer   and the   heroes ").unwrap();
        assert_eq!(a.name, "Homer and the heroes");
        assert!(p.create("   ").is_err());
        let b = p.create("Second").unwrap();
        p.rename(&a.id, "Renamed").unwrap();
        let list = p.list().unwrap();
        assert_eq!(list.len(), 2);
        assert!(list.iter().any(|i| i.name == "Renamed" && i.id == a.id && i.created == a.created));
        assert!(p.info("../etc").is_err());
        assert!(p.info("nonexistent").is_err());
        let _ = b;
    }

    #[test]
    fn where_projects_kept_pictures_of_their_own() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        let b = p.create("B").unwrap();
        p.create("C").unwrap();
        assert!(p.picture_directories().is_empty());
        for id in [&a.id, &b.id] {
            fs::create_dir_all(p.dir(id).unwrap().join("files")).unwrap();
        }
        p.delete(&b.id).unwrap();
        let found = p.picture_directories();
        assert_eq!(found.len(), 2, "{found:?}");
        assert!(found.iter().any(|d| d.starts_with(p.dir(&a.id).unwrap())));
        assert!(found.iter().any(|d| d.to_string_lossy().contains(".trash")));
    }

    #[test]
    fn changes_and_states() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        let loaded = p.load(&a.id).unwrap();
        assert!(loaded.state.is_none() && loaded.updates.is_empty());

        p.append(&a.id, b"one").unwrap();
        p.append(&a.id, b"").unwrap();
        p.append(&a.id, &[0u8; 5000]).unwrap();
        let loaded = p.load(&a.id).unwrap();
        assert_eq!(loaded.updates.len(), 2);
        assert_eq!(loaded.updates[0], b"one");
        assert_eq!(loaded.updates[1].len(), 5000);

        let summary = Summary {
            name: Some("A better name".into()),
            maps: vec![MapInfo { id: "m".into(), name: "Map".into(), elements: 3 }],
            words: 120,
            references: 2,
            fonts: vec!["f".repeat(64)],
            profiles: vec!["c".repeat(64)],
            cited: Some(vec!["r1".into(), "r2".into()]),
            ..Default::default()
        };
        assert_eq!(a.cited, None, "what a project cites is not known before it is saved");
        let info = p.save_state(&a.id, b"STATE", Some(summary)).unwrap();
        assert_eq!(info.name, "A better name");
        assert_eq!(info.maps[0].elements, 3);
        assert_eq!(info.cited.as_deref(), Some(&["r1".to_owned(), "r2".to_owned()][..]));
        assert_eq!((info.fonts.len(), info.profiles.len()), (1, 1), "what it carries is kept");
        assert_eq!(p.info(&a.id).unwrap().profiles, info.profiles, "and read again");
        let copy = p.duplicate(&a.id, "B").unwrap();
        assert_eq!(copy.cited, info.cited, "a copy cites what the project did");
        assert_eq!((copy.fonts, copy.profiles), (info.fonts.clone(), info.profiles.clone()), "and carries what it did");
        let loaded = p.load(&a.id).unwrap();
        assert_eq!(loaded.state.as_deref(), Some(&b"STATE"[..]));
        assert!(loaded.updates.is_empty());

        p.append(&a.id, b"after").unwrap();
        assert_eq!(p.load(&a.id).unwrap().updates, vec![b"after".to_vec()]);
    }

    #[test]
    fn a_long_title_is_cut_for_the_card_and_the_save_succeeds() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        let title = format!("Of a long title: {}", "and its subtitle, ".repeat(20));
        let summary = Summary { name: Some(title.clone()), words: 7, ..Default::default() };
        let info = p.save_state(&a.id, b"STATE", Some(summary)).unwrap();
        assert_eq!(info.words, 7);
        assert!(info.name.chars().count() <= 200, "{}", info.name);
        assert!(info.name.starts_with("Of a long title: and its subtitle"), "{}", info.name);
        assert!(info.name.ends_with('…'), "{}", info.name);
        assert_eq!(p.info(&a.id).unwrap().name, info.name);
        // A name the user gives the project is still refused when too long.
        assert!(p.rename(&a.id, &title).is_err());
    }

    #[test]
    fn a_log_cut_short_loses_only_its_tail() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        p.append(&a.id, b"first").unwrap();
        p.append(&a.id, b"second").unwrap();
        let log = p.dir(&a.id).unwrap().join(LOG);
        let mut bytes = fs::read(&log).unwrap();
        let whole = bytes.len();

        // Half of a third record.
        bytes.extend_from_slice(&100u32.to_le_bytes());
        bytes.extend_from_slice(&[1, 2, 3]);
        fs::write(&log, &bytes).unwrap();
        assert_eq!(p.load(&a.id).unwrap().updates.len(), 2);

        // A flipped bit in the second record.
        bytes.truncate(whole);
        let last = bytes.len() - 1;
        bytes[last] ^= 1;
        fs::write(&log, &bytes).unwrap();
        assert_eq!(p.load(&a.id).unwrap().updates, vec![b"first".to_vec()]);
    }

    /// What a window writes in it is in what another reads, also where the
    /// whole is saved, and the log emptied, in the middle of the reading.
    #[test]
    fn a_document_read_while_it_is_saved_lacks_nothing() {
        let (_tmp, p) = projects();
        let id = p.create("Busy").unwrap().id;
        let written = std::sync::atomic::AtomicU32::new(0);
        std::thread::scope(|scope| {
            scope.spawn(|| {
                for n in 1..=400u32 {
                    p.append(&id, &n.to_le_bytes()).unwrap();
                    written.store(n, std::sync::atomic::Ordering::SeqCst);
                    // The state holds all that was written until then.
                    p.save_state(&id, &n.to_le_bytes(), None).unwrap();
                }
            });
            while written.load(std::sync::atomic::Ordering::SeqCst) < 400 {
                let before = written.load(std::sync::atomic::Ordering::SeqCst);
                let loaded = p.load(&id).unwrap();
                let last =
                    loaded.state.iter().chain(&loaded.updates).map(|n| u32::from_le_bytes(n[..].try_into().unwrap()));
                assert!(last.max().unwrap_or(0) >= before, "what was on disk is read");
            }
        });
    }

    #[test]
    fn a_window_that_lacks_what_another_wrote_does_not_save_over_it() {
        use whole::tests::{Written, text_of};
        let (_tmp, p) = projects();
        let id = p.create("Open twice").unwrap().id;
        let one = Written::new();
        p.append(&id, &one.write(0, "Sing, goddess")).unwrap();
        let other = Written::new();
        other.take_in(&one.whole());
        // One writes, and both save the whole before the other has heard of it.
        p.append(&id, &one.write(13, ", the wrath")).unwrap();
        p.save_state(&id, &one.whole(), None).unwrap();
        p.save_state(&id, &other.whole(), None).unwrap();
        let on_disk = || text_of(&whole::read(&p.dir(&id).unwrap()).unwrap().unwrap());
        assert_eq!(on_disk(), "Sing, goddess, the wrath");
        // So with a change that is only in the log, and with a deletion.
        p.append(&id, &one.take_away(0, 6)).unwrap();
        p.save_state(&id, &other.whole(), None).unwrap();
        assert_eq!(on_disk(), "goddess, the wrath");
        // One that holds it all is written as it is.
        let state = one.whole();
        p.save_state(&id, &state, None).unwrap();
        assert_eq!(p.load(&id).unwrap().state.unwrap(), state);
    }

    #[test]
    fn a_version_that_could_not_be_kept_whole_is_not_among_the_versions() {
        let tmp = tempfile::tempdir().unwrap();
        // A file that is there and cannot be read to its end, as a copy is cut short on a full disk.
        #[cfg(target_os = "linux")]
        {
            std::os::unix::fs::symlink("/proc/self/mem", tmp.path().join(STATE)).unwrap();
            assert!(keep_history(tmp.path()).is_err());
            assert!(list_history(&tmp.path().join(HISTORY)).is_empty());
            fs::remove_file(tmp.path().join(STATE)).unwrap();
        }
        fs::write(tmp.path().join(STATE), b"STATE").unwrap();
        keep_history(tmp.path()).unwrap();
        assert_eq!(list_history(&tmp.path().join(HISTORY)).len(), 1, "the next is kept");
    }

    #[test]
    fn history_is_kept_and_thinned() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        p.save_state(&a.id, b"1", None).unwrap();
        p.save_state(&a.id, b"2", None).unwrap();
        // The first state went to the history when the second was saved.
        let h = p.history(&a.id).unwrap();
        assert_eq!(h.len(), 1);
        assert_eq!(p.history_state(&a.id, &h[0].id).unwrap(), b"1");
        // A third save within the interval keeps nothing more.
        p.save_state(&a.id, b"3", None).unwrap();
        assert_eq!(p.history(&a.id).unwrap().len(), 1);
        assert!(p.history_state(&a.id, "../state.bin").is_err());

        // Many old entries are thinned to the limit.
        let dir = p.dir(&a.id).unwrap().join(HISTORY);
        let base = time::OffsetDateTime::now_utc().unix_timestamp() - 400 * 86400;
        for i in 0..60 {
            fs::write(dir.join(format!("{}.bin", stamp_name(base + i * 3600))), b"x").unwrap();
        }
        // Make the newest old enough for another to be kept.
        for e in p.history(&a.id).unwrap() {
            if parse_stamp(&e.id).unwrap() > base + 100 * 3600 {
                fs::remove_file(dir.join(&e.id)).unwrap();
            }
        }
        p.save_state(&a.id, b"4", None).unwrap();
        let kept = p.history(&a.id).unwrap();
        assert_eq!(kept.len(), HISTORY_LIMIT);
        // Thinned over the whole stretch, not cut from its front: the oldest
        // is there, and no two kept states of it lie more than two hours apart.
        let mut times: Vec<i64> =
            kept.iter().filter_map(|e| parse_stamp(&e.id)).filter(|&t| t <= base + 100 * 3600).collect();
        times.sort();
        assert_eq!(times[0], base);
        assert!(times.windows(2).all(|w| w[1] - w[0] <= 2 * 3600), "{times:?}");
    }

    #[test]
    fn the_state_that_goes_is_the_densest_weighed_by_age() {
        let now = 400 * 86400;
        // The second's neighbours are 3,599 s apart, the third's 3,601 s,
        // at much the same age: the second goes, being the denser.
        assert_eq!(which_to_thin(&[0, 1000, 3599, 4601], now), 1);
        assert_eq!(which_to_thin(&[0, 1000, 3601, 4599], now), 2);
        // Of two as dense, the older goes.
        let hour = 3600;
        assert_eq!(which_to_thin(&[0, 2 * hour, 4 * hour, now - 4 * hour, now - 2 * hour, now], now), 1);
        // Density is weighed by age: states a day apart a year ago lie closer
        // for their age (two days in a year) than states a minute apart an
        // hour ago (two minutes in an hour), and go first.
        let year = 365 * 86400;
        let times = [now - year - 86400, now - year, now - year + 86400, now - 3660, now - 3600, now - 3540, now];
        assert_eq!(which_to_thin(&times, now), 1);
        // Three a minute apart an hour ago, against two a week apart a year
        // ago: now the recent ones are the denser.
        let week = 7 * 86400;
        let times = [now - year - week, now - year, now - year + week, now - 3660, now - 3600, now - 3540, now];
        assert_eq!(which_to_thin(&times, now), 4);
    }

    #[test]
    fn trash_and_duplicate() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        p.save_state(&a.id, b"STATE", None).unwrap();
        p.append(&a.id, b"more").unwrap();

        let copy = p.duplicate(&a.id, "Copy of A").unwrap();
        assert_ne!(copy.id, a.id);
        let loaded = p.load(&copy.id).unwrap();
        assert_eq!(loaded.state.as_deref(), Some(&b"STATE"[..]));
        assert_eq!(loaded.updates.len(), 1);

        p.delete(&a.id).unwrap();
        assert_eq!(p.list().unwrap().len(), 1);
        let trash = p.trash().unwrap();
        assert_eq!(trash.len(), 1);
        let back = p.restore(&trash[0].0).unwrap();
        assert_eq!(back.id, a.id);
        assert_eq!(p.list().unwrap().len(), 2);
    }

    #[test]
    fn what_a_window_still_writes_in_a_project_that_was_deleted_goes_with_it_into_the_trash() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        p.append(&a.id, b"before").unwrap();
        p.delete(&a.id).unwrap();
        // Another window has it open yet: what is written there, and its saving as it is closed.
        p.append(&a.id, b"after").unwrap();
        p.save_view(&a.id, serde_json::json!({ "at": "chapter" }), &[]).unwrap();
        let trashed = p.trash().unwrap().remove(0).0;
        assert!(p.load(&a.id).is_err(), "it is not opened from the trash");
        let back = p.restore(&trashed).unwrap();
        assert_eq!(p.load(&back.id).unwrap().updates, [b"before".to_vec(), b"after".to_vec()]);
        assert_eq!(p.info(&back.id).unwrap().view["at"], "chapter");

        // The state too, in the last one it was deleted as; and nothing of it comes back among the projects.
        p.delete(&a.id).unwrap();
        let saved = p.save_state_keeping(&a.id, b"STATE", None, true).unwrap();
        assert_eq!(saved.id, a.id);
        assert!(p.list().unwrap().is_empty());
        let trashed = p.trash().unwrap().remove(0).0;
        p.restore(&trashed).unwrap();
        assert_eq!(p.load(&a.id).unwrap().state.as_deref(), Some(&b"STATE"[..]));
        assert_eq!(p.changes(&a.id).unwrap().len(), 1, "with the history that is kept of it");

        // Removed for good, there is nowhere to write it.
        p.delete(&a.id).unwrap();
        let trashed = p.trash().unwrap().remove(0).0;
        p.purge(&trashed).unwrap();
        assert!(p.append(&a.id, b"last").is_err());
    }

    #[test]
    fn a_view_that_is_kept_leaves_what_another_window_wrote_and_did_not_send() {
        let (_tmp, p) = projects();
        let id = p.create("A").unwrap().id;
        let written = |names: &[&str]| names.iter().map(|n| (*n).to_string()).collect::<Vec<_>>();
        let view = || p.info(&id).unwrap().view;
        // One window begins a comment.
        let begun = serde_json::json!({ "at": "a", "drafts": { "comment": "Half" }, "commenting": { "element": "a" } });
        p.save_view(&id, begun, &written(&["comment", "commenting"])).unwrap();
        // Another, which read the project before, writes in the chat, and later leaves it.
        let chat = serde_json::json!({ "at": "b", "drafts": { "chat": "Shall we" } });
        p.save_view(&id, chat, &written(&["chat"])).unwrap();
        assert_eq!(
            view(),
            serde_json::json!({
                "at": "b", "drafts": { "chat": "Shall we", "comment": "Half" }, "commenting": { "element": "a" }
            })
        );
        // It sends the message, and the first gives up the comment.
        p.save_view(&id, serde_json::json!({ "at": "b" }), &written(&["chat"])).unwrap();
        assert_eq!(view()["drafts"], serde_json::json!({ "comment": "Half" }));
        p.save_view(&id, serde_json::json!({ "at": "a" }), &written(&["comment", "commenting"])).unwrap();
        assert_eq!(view(), serde_json::json!({ "at": "a" }));
        // What a window has of the others and did not write in is not brought back by it.
        p.save_view(&id, serde_json::json!({ "at": "a", "drafts": { "chat": "Shall we" } }), &[]).unwrap();
        assert_eq!(view(), serde_json::json!({ "at": "a" }));
    }

    #[test]
    fn purging_and_copies_of_earlier_states() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        p.save_state(&a.id, b"first", None).unwrap();
        p.save_state(&a.id, b"second", None).unwrap();
        let history = p.history(&a.id).unwrap();
        assert_eq!(history.len(), 1);
        let copy = p.copy_from_history(&a.id, &history[0].id, "A, as it was").unwrap();
        assert_ne!(copy.id, a.id);
        assert_eq!(p.load(&copy.id).unwrap().state.as_deref(), Some(&b"first"[..]));
        assert_eq!(p.load(&a.id).unwrap().state.as_deref(), Some(&b"second"[..]));
        assert!(p.copy_from_history(&a.id, "../x", "B").is_err());

        p.delete(&a.id).unwrap();
        let trash = p.trash().unwrap();
        assert_eq!(trash.len(), 1);
        assert!(p.purge("../projects").is_err());
        assert!(p.purge("nothing").is_err());
        p.purge(&trash[0].0).unwrap();
        assert!(p.trash().unwrap().is_empty());
        assert_eq!(p.list().unwrap().len(), 1);
    }

    #[test]
    fn a_project_whose_id_is_taken_comes_back_from_the_trash_under_a_new_one() {
        let (_tmp, p) = projects();
        let a = p.create("Shared").unwrap();
        let sharing = Sharing { server: "wss://example.org".into(), room: a.id.clone(), owner: false, member: None };
        p.share(&a.id, sharing, "secret").unwrap();
        p.append(&a.id, b"mine").unwrap();
        p.delete(&a.id).unwrap();
        // Joined again: the room's project is made anew under its id.
        p.create_with_id(&a.id, "Shared", None).unwrap();

        let trashed = p.trash().unwrap()[0].0.clone();
        let back = p.restore(&trashed).unwrap();
        assert_ne!(back.id, a.id);
        assert_eq!(back.name, "Shared");
        assert!(back.sharing.is_none());
        assert!(p.shared(&back.id).is_err(), "the token is gone with the sharing");
        assert_eq!(p.load(&back.id).unwrap().updates.len(), 1, "what it held came back with it");
        assert_eq!(p.info(&back.id).unwrap().id, back.id);
        assert!(p.info(&a.id).is_ok(), "the other is left as it was");
        assert!(p.trash().unwrap().is_empty());
    }

    #[test]
    fn a_project_in_the_trash_that_cannot_be_read_is_shown_and_can_be_purged() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        p.delete(&a.id).unwrap();
        let trashed = p.trash().unwrap()[0].0.clone();
        fs::write(p.root.join(TRASH).join(&trashed).join(INFO), "{ damaged").unwrap();
        let trash = p.trash().unwrap();
        assert_eq!(trash.len(), 1);
        assert_eq!((trash[0].1.id.as_str(), trash[0].1.name.as_str()), (a.id.as_str(), trashed.as_str()));
        assert!(p.restore(&trashed).is_err());
        p.purge(&trashed).unwrap();
        assert!(p.trash().unwrap().is_empty());
    }

    #[test]
    fn folders_that_cannot_be_read_are_set_aside() {
        let (_tmp, p) = projects();
        let folder = p.folder_create("Homer", None).unwrap();
        fs::write(p.root.join(FOLDERS), "{ \"folders\": [ ").unwrap();
        assert_eq!(p.folders().unwrap().len(), 1, "none but the Inbox, which is always there");
        let aside = fs::read_dir(&p.root)
            .unwrap()
            .flatten()
            .filter(|e| e.file_name().to_string_lossy().starts_with("folders.json.broken-"))
            .count();
        assert_eq!(aside, 1);
        // And the work goes on: a folder can be made again.
        p.folder_create("Homer", None).unwrap();
        assert_eq!(p.folders().unwrap().len(), 2);
        let _ = folder;
    }

    #[test]
    fn sharing_is_noted_and_the_token_kept_apart() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        assert!(p.shared(&a.id).is_err());
        let sharing = Sharing { server: "https://example.org".into(), room: a.id.clone(), owner: true, member: None };
        let info = p.share(&a.id, sharing.clone(), " abc123 \n").unwrap();
        assert_eq!(info.sharing.as_ref(), Some(&sharing));
        assert_eq!(p.shared(&a.id).unwrap(), (sharing, "abc123".to_owned()));
        let told = serde_json::to_string(&p.list().unwrap()).unwrap();
        assert!(!told.contains("abc123"), "the token is not among what is told of a project");
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let mode = fs::metadata(p.dir(&a.id).unwrap().join(TOKEN)).unwrap().permissions().mode();
            assert_eq!(mode & 0o777, 0o600);
        }
        // A copy is not shared.
        let copy = p.duplicate(&a.id, "B").unwrap();
        assert!(copy.sharing.is_none() && p.shared(&copy.id).is_err());
        let info = p.unshare(&a.id).unwrap();
        assert!(info.sharing.is_none());
        assert!(p.shared(&a.id).is_err());
        assert!(!p.dir(&a.id).unwrap().join(TOKEN).exists());
    }

    #[test]
    fn copies_written_by_earlier_versions_are_removed() {
        let (_tmp, p) = projects();
        let a = p.create("A").unwrap();
        let b = p.create("B").unwrap();
        for (id, other) in [(&a.id, false), (&b.id, true)] {
            let maps = p.dir(id).unwrap().join("maps");
            fs::create_dir_all(&maps).unwrap();
            fs::write(maps.join("Book.md"), "# Book").unwrap();
            if other {
                fs::write(maps.join("mine.txt"), "put here by the user").unwrap();
            }
            p.save_state(id, b"state", None).unwrap();
        }
        assert!(!p.dir(&a.id).unwrap().join("maps").exists());
        let kept = p.dir(&b.id).unwrap().join("maps");
        assert!(!kept.join("Book.md").exists());
        assert_eq!(fs::read_to_string(kept.join("mine.txt")).unwrap(), "put here by the user");
    }

    #[test]
    fn favourites_are_added_in_order_and_taken_off() {
        let (_tmp, p) = projects();
        let a = p.create("Iliad").unwrap();
        let b = p.create("Odyssey").unwrap();
        let c = p.create("Aeneid").unwrap();
        assert!(p.favourites().unwrap().is_empty());
        assert_eq!(p.set_favourite(&b.id, true).unwrap(), vec![b.id.clone()]);
        assert_eq!(p.set_favourite(&a.id, true).unwrap(), vec![b.id.clone(), a.id.clone()], "in the order added");
        assert_eq!(p.set_favourite(&b.id, true).unwrap(), vec![b.id.clone(), a.id.clone()], "not added twice");
        p.set_favourite(&c.id, true).unwrap();
        assert_eq!(
            p.set_favourite(&a.id, false).unwrap(),
            vec![b.id.clone(), c.id.clone()],
            "the rest keep their order"
        );
        assert_eq!(p.set_favourite(&a.id, false).unwrap(), vec![b.id.clone(), c.id.clone()], "off again is nothing");
        assert!(p.set_favourite("not-there", true).is_err(), "a project that is not there is refused");
        assert!(p.set_favourite("../x", true).is_err());
        assert_eq!(
            Projects::at(p.root.clone()).favourites().unwrap(),
            vec![b.id.clone(), c.id.clone()],
            "kept on disk"
        );

        // Deleted, it is no longer a favourite, nor when it is brought back.
        p.delete(&b.id).unwrap();
        assert_eq!(p.favourites().unwrap(), vec![c.id.clone()]);
        let (entry, _) = p.trash().unwrap().into_iter().next().unwrap();
        p.restore(&entry).unwrap();
        assert_eq!(p.favourites().unwrap(), vec![c.id.clone()]);
        // The project itself knows nothing of it.
        assert!(!fs::read_to_string(p.dir(&c.id).unwrap().join(INFO)).unwrap().contains("favourite"));
    }

    #[test]
    fn an_arrangement_without_favourites_is_written_as_before() {
        let (_tmp, p) = projects();
        p.set_shown("list").unwrap();
        let text = fs::read_to_string(p.root.join(FOLDERS)).unwrap();
        assert!(!text.contains("favourites"), "{text}");
    }

    #[test]
    fn a_project_is_given_the_day_its_thing_was_collected() {
        let (_tmp, p) = projects();
        let page = p.create("A page").unwrap();
        let dated = p.date(&page.id, "2026-03-04T05:06:07.890Z").unwrap();
        assert_eq!((dated.created.as_str(), dated.modified.as_str()), ("2026-03-04T05:06:07Z", "2026-03-04T05:06:07Z"));
        assert_eq!(p.info(&page.id).unwrap().created, "2026-03-04T05:06:07Z", "kept");
        // With its place said, it is the same moment as the core writes its own.
        assert_eq!(p.date(&page.id, "2026-03-04T07:06:07+02:00").unwrap().created, "2026-03-04T05:06:07Z");
        // What is no time, and a time that lies ahead, change nothing.
        assert_eq!(p.date(&page.id, "yesterday").unwrap().created, "2026-03-04T05:06:07Z");
        assert_eq!(p.date(&page.id, "2999-01-01T00:00:00Z").unwrap().created, "2026-03-04T05:06:07Z");
        assert!(p.date("nowhere", "2026-03-04T05:06:07Z").is_err());
    }

    #[test]
    fn the_inbox_is_always_among_the_folders_and_stays_as_it_is() {
        let (_tmp, p) = projects();
        let folders = p.folders().unwrap();
        assert_eq!(folders.len(), 1, "there from the start, with nothing written");
        assert_eq!((folders[0].id.as_str(), folders[0].parent.as_deref(), folders[0].open), (INBOX, None, true));

        // Not renamed, moved or deleted, and no second one made.
        let greek = p.folder_create("Greek", None).unwrap();
        assert!(p.folder_rename(INBOX, "Post").is_err());
        assert!(p.folder_move(INBOX, Some(&greek.id)).is_err());
        assert!(p.folder_delete(INBOX).is_err());
        assert!(p.folder_create_with_id(INBOX, "Another", None).is_err());

        // A folder in everything else: folded, and holding folders and projects.
        assert!(!p.folder_set_open(INBOX, false).unwrap().open);
        let phone = p.folder_create("From the phone", Some(INBOX)).unwrap();
        assert_eq!(phone.parent.as_deref(), Some(INBOX));
        p.folder_move(&greek.id, Some(INBOX)).unwrap();
        let page = p.create_in("A page", Some(INBOX)).unwrap();
        assert_eq!(page.folder.as_deref(), Some(INBOX));
        let first = p.folders().unwrap().remove(0);
        assert_eq!(first.id, INBOX, "first where the folders are in the order they were made");
        assert!(!first.open, "and folded as it was left");

        // An arrangement written by hand that moved or renamed it is read with it as it is.
        p.change_arrangement(|a| {
            let inbox = a.folders.iter_mut().find(|f| f.id == INBOX).unwrap();
            inbox.parent = Some(greek.id.clone());
            inbox.name = "Elsewhere".into();
            Ok(())
        })
        .unwrap();
        let inbox = p.folders().unwrap().into_iter().find(|f| f.id == INBOX).unwrap();
        assert_eq!((inbox.parent, inbox.name.as_str()), (None, "Inbox"));
    }

    #[test]
    fn folders_are_made_moved_and_deleted() {
        let (_tmp, p) = projects();
        assert_eq!(p.folders().unwrap().len(), 1, "none but the Inbox");
        assert_eq!(p.shown().unwrap(), "");
        let greek = p.folder_create("Greek", None).unwrap();
        let epic = p.folder_create("  Epic ", Some(&greek.id)).unwrap();
        assert_eq!(epic.name, "Epic");
        assert_eq!(epic.parent.as_deref(), Some(greek.id.as_str()));
        assert!(greek.order < epic.order, "a new folder comes after the last");
        assert!(p.folder_create("Lost", Some("nowhere")).is_err());
        assert!(p.folder_create("  ", None).is_err());
        let again = p.folder_create_with_id("made-again", "Again", Some(&greek.id)).unwrap();
        assert_eq!(again.id, "made-again");
        assert!(p.folder_create_with_id("made-again", "Twice", None).is_err(), "an id is not taken twice");
        p.folder_delete("made-again").unwrap();

        // Not in itself, nor in what lies under it.
        assert!(p.folder_move(&greek.id, Some(&greek.id)).is_err());
        assert!(p.folder_move(&greek.id, Some(&epic.id)).is_err());
        let latin = p.folder_create("Latin", None).unwrap();
        let moved = p.folder_move(&epic.id, Some(&latin.id)).unwrap();
        assert_eq!(moved.parent.as_deref(), Some(latin.id.as_str()));
        let back = p.folder_move(&epic.id, None).unwrap();
        assert_eq!(back.parent, None);
        p.folder_move(&epic.id, Some(&greek.id)).unwrap();
        assert_eq!(p.folder_rename(&epic.id, "Epic poetry").unwrap().name, "Epic poetry");
        assert!(p.folder_rename("nowhere", "X").is_err());

        // Projects in folders.
        let a = p.create("Iliad").unwrap();
        let b = p.create("Aeneid").unwrap();
        assert_eq!(a.folder, None);
        let a = p.move_to_folder(&a.id, Some(&epic.id)).unwrap();
        assert_eq!(a.folder.as_deref(), Some(epic.id.as_str()));
        assert_eq!(a.modified, p.info(&a.id).unwrap().modified, "moving does not change the project");
        assert!(p.move_to_folder(&b.id, Some("nowhere")).is_err());
        p.move_to_folder(&b.id, Some(&latin.id)).unwrap();
        let made = p.create_in("Odyssey", Some(&epic.id)).unwrap();
        assert_eq!(made.folder.as_deref(), Some(epic.id.as_str()), "made in a folder");
        assert_eq!(p.info(&made.id).unwrap().folder, made.folder);
        assert!(p.create_in("Lost", Some("nowhere")).is_err(), "not in a folder that is not there");
        let copy = p.duplicate(&a.id, "Iliad, copy").unwrap();
        assert_eq!(copy.folder, a.folder, "a copy lies where the original does");

        // Read back from disk by another.
        let again = Projects::at(p.root.clone());
        let names: Vec<_> = again.folders().unwrap().into_iter().map(|f| f.name).collect();
        assert_eq!(names, ["Inbox", "Greek", "Epic poetry", "Latin"]);

        // Deleting a folder moves what is in it up to where it was.
        let deep = p.folder_create("Homer", Some(&epic.id)).unwrap();
        p.folder_delete(&epic.id).unwrap();
        let folders = p.folders().unwrap();
        assert!(!folders.iter().any(|f| f.id == epic.id));
        assert_eq!(folders.iter().find(|f| f.id == deep.id).unwrap().parent.as_deref(), Some(greek.id.as_str()));
        assert_eq!(p.info(&a.id).unwrap().folder.as_deref(), Some(greek.id.as_str()));
        assert_eq!(p.info(&copy.id).unwrap().folder.as_deref(), Some(greek.id.as_str()));
        p.folder_delete(&greek.id).unwrap();
        assert_eq!(p.info(&a.id).unwrap().folder, None);
        assert_eq!(p.info(&b.id).unwrap().folder.as_deref(), Some(latin.id.as_str()), "the other was not touched");
        assert!(p.folder_delete(&greek.id).is_err());
        let a = p.move_to_folder(&a.id, None).unwrap();
        assert_eq!(a.folder, None);

        // Which form is shown.
        p.set_shown("list").unwrap();
        assert_eq!(p.shown().unwrap(), "list");
        assert!(p.set_shown("map").is_err(), "the map is a place of its own, not a form of the page");
        // Places put by hand on the map: set, let go, and kept beside the form shown.
        let put = BTreeMap::from([
            ("project:a".to_owned(), Some(Place { x: 120.4, y: -30.0 })),
            ("folder:g".to_owned(), Some(Place { x: -80.0, y: 10.0 })),
        ]);
        assert_eq!(p.set_places(&put).unwrap().get("project:a"), Some(&Place { x: 120.0, y: -30.0 }));
        let places = p.set_places(&BTreeMap::from([("folder:g".to_owned(), None)])).unwrap();
        assert_eq!(places.len(), 1);
        assert_eq!(p.places().unwrap(), places);
        assert_eq!(p.shown().unwrap(), "list");
        assert!(p.set_places(&BTreeMap::from([("owl".to_owned(), None)])).is_err());
        assert!(
            p.set_places(&BTreeMap::from([("project:a".to_owned(), Some(Place { x: f64::NAN, y: 0.0 }))])).is_err()
        );
        // One remembered from before is read as the last used.
        p.change_arrangement(|a| {
            a.shown = "map".into();
            Ok(())
        })
        .unwrap();
        assert_eq!(p.shown().unwrap(), "recent");
        assert!(p.set_shown("cards").is_err());
        assert_eq!(next_order(None), "000001");
        assert_eq!(next_order(Some("000009")), "000010");
        assert!(next_order(Some("000009")).as_str() > "000009");
    }

    #[test]
    fn stamps() {
        assert_eq!(stamp_name(0), "19700101T000000Z");
        assert_eq!(parse_stamp("19700101T000010Z.bin"), Some(10));
        assert_eq!(parse_stamp("nonsense.bin"), None);
    }
}
