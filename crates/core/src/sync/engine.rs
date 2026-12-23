//! The engine of the synchronization: one thread that brings
//! this computer to be the same as the home, one request at a time.
//!
//! A round:
//!
//! 1. What the home keeps is asked for, by one small call that says whether
//!    anything changed since it was last asked.
//! 2. The home document: what changed here is written into it, it is
//!    exchanged, and what changed elsewhere is written to disk (`mirror`).
//! 3. Each project: one that is on the server and not here is fetched whole
//!    and made; one that is here is exchanged where its files are not what
//!    they were at the last exchange, or the server's document is not the
//!    one last seen; one that was deleted goes to the trash, or is kept
//!    where this computer holds more of it than the deleter saw. Then each
//!    surface, by the same steps (`Shelf`): its document under a kind of
//!    its own in the home, and what is gone of them in a map of their own.
//! 4. Snippets: on a computer the tree of elements Snippets became (stage 5
//!    of `docs/plans/a-general-writing-program.md`), a document of its own,
//!    `snippets/the`; the notebook's document as it was, `notebook/the`,
//!    only while this computer has no tree yet, so that what it is made from
//!    is the latest.
//! 5. The library (`library`): its stores and the library's document, where
//!    either changed; then the files of the store follow their records
//!    (`files`), where they are due.
//!
//! What fails for one document is said and the round goes on with the next;
//! what fails for the server as a whole ends the round, which is tried again.
//!
//! Where the form has changed, the synchronization stops (the owner's rule
//! of 2026-11-23; the addendum of that day to record 0120). A device that
//! meets any document of its home in a later form than its version knows,
//! the home document, the library's, the notebook or a project, ends its
//! round there and makes no other: nothing more is sent, fetched or taken
//! off the server, and it says that an update is needed
//! (`State::Outdated`). It keeps what its version knew
//! (`sync/outdated.json`), and goes on when it is another version. A
//! computer and a phone alike. The form of a project or the notebook is
//! guarded by the server, which sends nothing of one in a later form and
//! takes nothing into it; the form of a document of maps is said within
//! it, so such a document is asked for before anything is sent into it
//! (`exchange_maps`), and nothing of a later one is kept.
//!
//! That is the round of a device that takes everything of its home: a
//! computer. A device that takes the Inbox, the app that collects (`Takes`;
//! the plan `docs/plans/the-inbox-on-the-phone.md`), makes a computer's
//! round narrowed to the Inbox (`inbox_round`, and `sync::inbox`):
//!
//! - of the home document, its stores speak only of the folders of the
//!   Inbox, of where each of its documents is and what the list shows of
//!   it, and of the folder that receives;
//! - step 3 is done for the documents of the Inbox alone: one that comes
//!   into it elsewhere is fetched, one that leaves it, or is deleted
//!   elsewhere, is taken off the device and not into a trash, and one
//!   deleted here is said to be gone, and is in the trash on the computers;
//!   no surface is exchanged;
//! - step 4 is not done: the notebook and Snippets are not exchanged;
//! - of the library, the records of the files the Inbox's documents show,
//!   and of those the device added until the home holds them; the files
//!   follow, none is taken off the server, and a file no document of the
//!   Inbox shows is let go once the home holds it.
//!
//! The role that makes the engine says what it takes, and what the device
//! joined its home as is kept (`kept`): a device does no more than both
//! allow (`Takes::narrower`), so everything by which a round takes a
//! document or a file off the server is done only where both say
//! everything.
//!
//! What the notes hold is kept through all of it (stage 2 of that plan):
//!
//! - whether the notebook was refused at its last exchange is kept from one
//!   run to the next (`sync::notebook_refused`), since a device that lacks
//!   the notes of others must sweep no file out of the store;
//! - what the notes here hold is not taken from this device by what another
//!   said (`library::Records`), and what was kept so is told again by a
//!   round that is asked for at once;
//! - a file of the library that was not on the disk when the library was
//!   read, where this device and its home had agreed on something of it,
//!   was lost and not emptied: its store meets its map as for the first
//!   time. What was agreed on is forgotten on the disk as soon as the
//!   engine is made, and before every round (`heed_amiss`).
//!
//! The thread is woken when something was written here (`touched`), and
//! otherwise asks the server every half minute. A phone's app that is not
//! in front asks nothing at regular times (`front`), but where a file was
//! left to be tried again. What is told of it all (`Status`) says whether
//! what was written here waits for a server that is not reached.

use std::cell::Cell;
use std::collections::{BTreeMap, BTreeSet};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Condvar, Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use base64::Engine as _;
use serde::{Deserialize, Serialize};

use crate::changes::Area;
use crate::error::{Error, Result};
use crate::library::Library;
use crate::net::Client;
use crate::notebook::Notebook;
use crate::notebook::inbox::Inbox;
use crate::notebook::into_document::{self, Zone};
use crate::paths::DataDir;
use crate::projects::history::{Record, now_ms};
use crate::projects::{ProjectInfo, Projects, keep_whole};
use crate::surfaces::Surfaces;
use crate::tr;
use crate::written::times::now;

use super::arrangement::{Favourites, Folders, Places};
use super::collected;
use super::facts::{Facts, SharedProjects};
use super::files;
use super::home::{HOME_FORM, HomeDoc};
use super::inbox::{self as of_inbox, OfInbox, RECEIVES, Reach};
use super::kept::{self, Apart, Cursor, Joined, Kept, Takes};
use super::library::{
    Collections, FileFolders, LIBRARY_FORM, OF_COLLECTIONS, OF_RECORDS, OF_REFERENCES, Records, References, STORED,
    Things, forget_agreed, keys_made_here, put_back, take_back,
};
use super::mirror::{self, Agreed, Store};
use super::remote::{self, Answer, Home, Listing, NewCode, Told};
use super::settings::Settings;
use super::shelves::{Folder, InterfaceWords, SpellingWords};
use super::surfaces::{self, SurfacesShown};
use super::whole::{self, Lies};
use super::wrote;
use super::{FORM, hex, unhex};

/// How often the server is asked whether anything changed.
const EVERY: Duration = Duration::from_secs(30);

/// How long after something was written here it is sent: what is written
/// in the moments after goes with it.
const SOON: Duration = Duration::from_secs(3);

/// What the engine is doing.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum State {
    /// This computer is in no home.
    Off,
    /// Between rounds.
    Idle,
    /// In a round.
    Working,
    /// The server is not reached.
    Offline,
    /// The server lets this computer in no more.
    Refused,
    /// This device met a document of its home in a later form than it
    /// knows: nothing is synchronized on it until the application is updated.
    Outdated,
}

/// The forms this version of the application writes and reads, with the
/// version itself. A device that met a document of its home in a later
/// form keeps what it knew then (`Stopped`), and is stopped for as long as
/// it knows the same: until the application is another version.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Knows {
    /// The version of the application.
    pub version: String,
    /// The form of the texts (`FORM`): of the projects and the notebook.
    pub texts: u32,
    /// The form of the home document (`HOME_FORM`).
    pub home: u32,
    /// The form of the library's document (`LIBRARY_FORM`).
    pub library: u32,
}

impl Default for Knows {
    /// What this version knows.
    fn default() -> Self {
        Knows { version: env!("CARGO_PKG_VERSION").to_owned(), texts: FORM, home: HOME_FORM, library: LIBRARY_FORM }
    }
}

/// Under what name it is kept that the synchronization stopped on this
/// device for a later form (`Stopped`).
const OUTDATED: &str = "outdated";

/// What is kept of the synchronization having stopped on this device,
/// which met a document of its home in a later form than it knew
/// (`sync/outdated.json`). It goes with the home when the device leaves it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct Stopped {
    /// What the version knew that met the later form.
    knew: Knows,
    /// When, in milliseconds since 1970.
    time: i64,
}

/// What is told of the synchronization.
#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Status {
    /// Whether this computer is synchronized.
    pub on: bool,
    pub server: Option<String>,
    /// What this computer is called among the others.
    pub name: Option<String>,
    pub state: State,
    /// When everything was last the same, as RFC 3339.
    pub last: Option<String>,
    /// What is wrong, in words.
    pub problem: Option<String>,
    /// Whether the notebook or the library here holds what the server was
    /// not sent, as far as the disk says without asking it: worked out
    /// where a round could not reach the server, and false where it ended
    /// in any other way. Of the projects it says nothing.
    pub waiting: bool,
}

/// What is done when the status is another.
type HearsStatus = Box<dyn Fn(&Status) + Send + std::marker::Sync>;
/// What is done with a change another computer wrote into a project, by the project's id.
type HearsProject = Box<dyn Fn(&str, &[u8]) + Send + std::marker::Sync>;
/// And with one it wrote into the notebook.
type HearsNotebook = Box<dyn Fn(&[u8]) + Send + std::marker::Sync>;
/// What is done when a project was written in apart: its id and its name.
type HearsApart = Box<dyn Fn(&str, &str) + Send + std::marker::Sync>;

/// What a document here holds beyond a state vector, or all of it where
/// there is none; nothing where there is no document.
type Mine<'a> = &'a dyn Fn(Option<&[u8]>) -> Result<Option<Vec<u8>>>;

/// A document of maps the core makes itself (`home`): what stands for no
/// document on disk, made one for the journey.
#[derive(Clone, Copy)]
struct Maps {
    /// Its kind, as the home keeps it; its id is `the`.
    kind: &'static str,
    /// The form of it a version writes and reads, of the forms it knows.
    form: fn(&Knows) -> u32,
}

impl Maps {
    fn name(&self) -> String {
        format!("{}/the", self.kind)
    }
}

/// The home document: the folders, the settings, what is said of each project.
const HOME: Maps = Maps { kind: "home", form: |knows| knows.home };
/// The note of the things an earlier version of the app that collects
/// wrote into the inbox of the home and had not sent, to be taken out of it.
const WITHDRAWN: &str = "inbox-withdrawn";

/// The library's document: the references, the collections, the record of the files (`library`).
const LIBRARY: Maps = Maps { kind: "library", form: |knows| knows.library };

/// What a round of a document of maps does beyond the mirror (`maps_round`).
trait Meeting {
    /// Before what changed here is written into the maps; `news` says
    /// whether what changed elsewhere was taken in just before.
    fn before(&self, _doc: &HomeDoc, _news: bool) -> Result<()> {
        Ok(())
    }

    /// After the exchange, before what changed elsewhere is written to the
    /// stores. Whether it wrote into the document.
    fn between(&self, _doc: &HomeDoc) -> Result<bool> {
        Ok(false)
    }
}

/// A round of the mirror and nothing more.
struct Plain;

impl Meeting for Plain {}

/// The library's stores whose things are many names each: a thing deleted
/// on one computer while another changed it is kept (`library`).
struct OfLibrary<'a> {
    kept: &'a Kept,
    things: &'a [(&'a dyn Store, Things)],
}

impl Meeting for OfLibrary<'_> {
    fn before(&self, doc: &HomeDoc, news: bool) -> Result<()> {
        // Where nothing came, the maps say what the stores agreed on last.
        if news {
            for (store, things) in self.things {
                take_back(doc, self.kept, *store, *things)?;
            }
        }
        Ok(())
    }

    fn between(&self, doc: &HomeDoc) -> Result<bool> {
        let mut wrote = false;
        for (store, things) in self.things {
            wrote |= put_back(doc, self.kept, *store, *things)?;
        }
        Ok(wrote)
    }
}

/// The notebook's document, as the home keeps it.
const NOTEBOOK: &str = "notebook/the";
/// The tree of Snippets, as the home keeps it: a document of another name
/// than the notebook's, which a version that knows only the notebook never
/// reads or writes.
const SNIPPETS: &str = "snippets/the";

/// Under what name the round keeps whether the notebook was refused at its
/// last exchange (`sync::notebook_refused`).
pub(super) const NOTEBOOK_REFUSED: &str = "notebook-refused";

/// Under what name the round keeps how the library's files lay (`LibraryLies`).
const LIBRARY_LIES: &str = "library-lies";

/// Under what name a device that takes the Inbox keeps the files its
/// records spoke of at its last round (`inbox_files`).
const INBOX_FILES: &str = "inbox-files";
/// The note of the pictures a device that takes the Inbox added, by their
/// hashes, each with when it was first seen here before the home held it,
/// in seconds since 1970.
const ADDED_HERE: &str = "inbox-added";

/// How the files of the library lay when it was last brought to be the
/// same: how much each holds and when it was written. Where all three are
/// as they were, nothing was written to the library since.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct LibraryLies {
    references: (u64, i64),
    collections: (u64, i64),
    files: (u64, i64),
}

impl LibraryLies {
    fn of(dir: &Path) -> Self {
        LibraryLies {
            references: whole::lying(&dir.join("library.bib")),
            collections: whole::lying(&dir.join("collections.json")),
            files: whole::lying(&dir.join(crate::files::FILE)),
        }
    }
}

/// How long a picture added on a device that takes the Inbox is kept there
/// though no document of the Inbox shows it yet: the page enters it in the
/// library before the document that shows it is saved, and a round between
/// the two is not to take it away.
const PUTTING_IN: i64 = 10 * 60;

/// The endings of the files that are taken for pictures (`PICTURE_ENDINGS` of
/// `src/lib/figures/pictures.svelte.ts`).
const PICTURE_ENDINGS: [&str; 9] = ["png", "jpg", "jpeg", "svg", "gif", "webp", "tif", "tiff", "bmp"];

/// Whether a file is a picture, by the ending of its name: one a page may be putting into a
/// document. Any other file added on a phone goes to Files, and is let go once the home holds it.
fn is_picture(name: &str) -> bool {
    name.rsplit_once('.').is_some_and(|(_, ending)| PICTURE_ENDINGS.contains(&ending.to_ascii_lowercase().as_str()))
}

/// Whether a library holds nothing at all: no reference, no collection, no
/// record of a file and no folder for one.
fn holds_nothing(library: &Library) -> bool {
    library.is_empty()
        && library.collections.list.is_empty()
        && library.files.files().is_empty()
        && library.files.folders().is_empty()
}

/// What the application does when the engine has something to tell.
pub struct Hears {
    /// The status is another.
    pub status: HearsStatus,
    /// Another computer wrote into a project: the change, for the windows
    /// that have it open. It is in the project's log already.
    pub project: HearsProject,
    /// The same of the notebook.
    pub notebook: HearsNotebook,
    /// The same of the tree of Snippets.
    pub snippets: HearsNotebook,
    /// A project was written in on two computers while they were apart: its id and its name.
    pub apart: HearsApart,
}

impl Default for Hears {
    fn default() -> Self {
        Hears {
            status: Box::new(|_| {}),
            project: Box::new(|_, _| {}),
            notebook: Box::new(|_| {}),
            snippets: Box::new(|_| {}),
            apart: Box::new(|_, _| {}),
        }
    }
}

/// The kind of a project's document, as the home keeps it.
const PROJECT: &str = "project";
/// And of a surface's.
const SURFACE: &str = "surface";

/// Documents kept as projects are, each in a folder of its own with what
/// is said of it beside it, and of one kind in the home: the projects, and
/// the surfaces (`surfaces`). A round brings each of them to be the same
/// by the same steps.
struct Shelf<'a> {
    /// The kind of its documents, as the home keeps them.
    kind: &'static str,
    /// Where they are kept.
    kept: &'a Projects,
    /// The map of the home document that says which of them are gone;
    /// which of them this computer knows to be gone is kept under the same name.
    gone: &'static str,
    /// Under what name it is kept which of them this computer has seen in its trash.
    trash: &'static str,
    /// The map of the home document that says what each is called.
    names: &'static str,
    /// What is done with a change another computer wrote into one.
    hears: &'a HearsProject,
    /// On a device that takes the Inbox, what lies in it: only those
    /// documents are fetched and exchanged, one that leaves the Inbox is
    /// let go, and nothing is taken off the server (`docs/plans/the-inbox-on-the-phone.md`).
    inbox: Option<&'a Reach<'a>>,
}

/// What a round keeps in memory from one to the next.
#[derive(Default)]
struct Round {
    /// The home document, of the home whose id is with it.
    home: Option<(String, HomeDoc)>,
    /// The stamp of what the home kept when it was last asked.
    stamp: Option<String>,
    /// The digests of the home's documents, by kind and id.
    docs: BTreeMap<String, String>,
    /// The library's document, of the home whose id is with it.
    library: Option<(String, HomeDoc)>,
    /// What is kept in memory of the files of the store between rounds.
    told: files::Told,
    /// Whether the files of the store were last found the same here and in
    /// the home, with nothing left to try again: until the library's
    /// document changes, they are not looked at. Not at the first round of a run.
    files_settled: bool,
    /// Whether the notebook was refused at its last exchange, as it is
    /// kept (`NOTEBOOK_REFUSED`): written only where it is another than it
    /// was. Nothing before it was read or written in this run.
    notebook_refused: Option<bool>,
}

struct Wake {
    /// Something was written here.
    touched: bool,
    /// A round is asked for at once.
    now: bool,
    /// The thread is to end.
    end: bool,
    /// Whether the app is in front (`Sync::front`): a computer's always is.
    front: bool,
    /// Whether the last round left a file of the store to be tried again:
    /// one that could not be sent, fetched or taken off the server.
    left: bool,
}

impl Default for Wake {
    fn default() -> Self {
        Wake { touched: false, now: false, end: false, front: true, left: false }
    }
}

impl Wake {
    /// How long the thread waits at the most before it asks the server
    /// whether anything changed: the half minute while the app is in front,
    /// and without end while it is not, until something wakes it. Where a
    /// file was left to be tried again it is the half minute in front or
    /// not: a picture that is on this device alone is not left so for as
    /// long as the app stays behind the others. It is not tried at once,
    /// since what failed may fail every time.
    fn at_most(&self) -> Option<Duration> {
        (self.front || self.left).then_some(EVERY)
    }
}

struct Said {
    state: State,
    last: Option<String>,
    problem: Option<String>,
    waiting: bool,
}

pub struct Sync {
    projects: Projects,
    /// The surfaces, kept as the projects are (`DataDir::surfaces`).
    surfaces: Surfaces,
    /// What is done with a change another computer wrote into a surface,
    /// by the surface's id: nothing, until the application says (`with_surfaces`).
    hears_surface: HearsProject,
    notebook: Arc<Notebook>,
    /// The tree of Snippets, kept as the notebook is (`DataDir::snippets`).
    snippets: Arc<Notebook>,
    /// The inbox on this device's disk: on a computer where what the
    /// inbox of the home holds is put, on a device that collects what it
    /// sends (`collected`).
    inbox: Inbox,
    /// The data folder, of which a device that takes the Inbox reads what
    /// a document made of what came into its inbox is made with.
    data: DataDir,
    /// The library: held only while something is looked up or written, never while the network is waited for.
    library: Arc<Mutex<Library>>,
    settings: PathBuf,
    /// The folders of the writer's own reference styles, document types and words.
    styles: PathBuf,
    types: PathBuf,
    words: PathBuf,
    kept: Kept,
    /// What the role that made the engine takes of a home: the application
    /// everything, the phone the notes. What a round does is the narrower
    /// of this and what the device joined as (`Takes::narrower`).
    takes: Takes,
    /// The forms this version writes and reads (`Knows`).
    knows: Knows,
    client: Client,
    hears: Hears,
    round: Mutex<Round>,
    said: Mutex<Said>,
    wake: Mutex<Wake>,
    woken: Condvar,
    /// Why the last round did not reach the server, where it did not: what
    /// the log was last told of it (`log_unreached`).
    unreached: Mutex<Option<String>>,
    /// The stores of the library whose files were found amiss or lost, and
    /// of which what was agreed on is still to be forgotten on the disk
    /// (`heed_amiss`): none, but where the disk refused it.
    amiss: Mutex<BTreeSet<&'static str>>,
}

/// A project that is gone, as the home document says it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
struct Gone {
    /// When it was deleted, in milliseconds since 1970.
    time: i64,
    /// The digest of its document on the server as the deleter last saw it.
    digest: Option<String>,
}

/// What came of exchanging a document: the answer, and the document as it
/// stood here before.
struct Got {
    answer: Answer,
    before: Option<Vec<u8>>,
    /// How the document lay here before it was read.
    lies: Lies,
}

/// What the network said went wrong, as a sentence of its own: it is
/// written to follow other words, and is shown alone here.
pub(super) fn sentence(said: &str) -> String {
    let said = said.trim();
    let mut letters = said.chars();
    let mut out: String = match letters.next() {
        Some(first) => first.to_uppercase().chain(letters).collect(),
        None => String::new(),
    };
    if !out.ends_with(['.', '!', '?']) {
        out.push('.');
    }
    out
}

fn held<T>(lock: &Mutex<T>) -> MutexGuard<'_, T> {
    lock.lock().unwrap_or_else(PoisonError::into_inner)
}

/// What ends a round, where a refusal of one document does not: the server
/// as a whole did not answer, or lets this computer in no more; or a
/// document of the home is in a later form than this version knows, which
/// stops the synchronization on this device as a whole (`Sync::outdate`).
fn ends_the_round(error: &Error) -> bool {
    matches!(error, Error::Network(_)) || refused_entry(error) || of_a_later_form(error)
}

/// A document of the home is in a later form than this version knows: as
/// the server says it of a project or the notebook, which it sends nothing
/// of and takes nothing into, and as the engine says it of a document of
/// maps whose form it reads itself.
fn later() -> Error {
    Error::Refused { kind: "later", message: tr!("core-sync-update-needed") }
}

fn of_a_later_form(error: &Error) -> bool {
    matches!(error, Error::Refused { kind: "later", .. })
}

/// Whether the server lets this computer into its home no more: it was
/// removed, or the home is gone.
fn refused_entry(error: &Error) -> bool {
    matches!(error, Error::Refused { kind, .. } if matches!(*kind, "not-admitted" | "no-room" | "no-home" | "no-server"))
}

impl Sync {
    /// The engine of the device whose data is in `data`. `takes` is what
    /// the role that makes it takes of a home: the application everything,
    /// the phone the notes.
    pub fn new(
        data: &DataDir,
        projects: Projects,
        notebook: Arc<Notebook>,
        library: Arc<Mutex<Library>>,
        takes: Takes,
        hears: Hears,
    ) -> Self {
        Self::of_version(data, projects, notebook, library, takes, hears, Knows::default())
    }

    /// The same, with the tree of Snippets kept where the application keeps
    /// it, so that a change is never added to it while its whole state is
    /// written (`Notebook`, one lock for each document).
    pub fn with_snippets(mut self, snippets: Arc<Notebook>) -> Self {
        self.snippets = snippets;
        self
    }

    /// The same, with what is done when another computer wrote into a
    /// surface: the change, for the windows that have it open. It is in the
    /// surface's log already.
    pub fn with_surfaces(mut self, hears: impl Fn(&str, &[u8]) + Send + std::marker::Sync + 'static) -> Self {
        self.hears_surface = Box::new(hears);
        self
    }

    /// The engine as a version of the application that knows the forms
    /// `knows` would make it: this version's own (`new`), or, for the tests
    /// that try one version against another, those of a version before it
    /// or after it.
    pub fn of_version(
        data: &DataDir,
        projects: Projects,
        notebook: Arc<Notebook>,
        library: Arc<Mutex<Library>>,
        takes: Takes,
        hears: Hears,
        knows: Knows,
    ) -> Self {
        let kept = Kept::new(data);
        let joined = kept.joined().ok().flatten();
        let on = joined.is_some();
        // Stopped for a later form by this very version: it says so from the
        // start, and asks the server nothing. A version that knows anything
        // else was updated since, and its first round goes on (`round`).
        let stopped = on && kept.noted::<Stopped>(OUTDATED).is_some_and(|stopped| stopped.knew == knows);
        if let Some((joined, _)) = &joined
            && joined.takes != takes
        {
            // It does not happen to a device that is used as it was set up, and the writer is told nothing.
            tracing::warn!(
                role = ?takes,
                joined = ?joined.takes,
                "this device joined its home as another kind of device than it runs as: it does no more than both allow"
            );
        }
        let sync = Sync {
            projects,
            surfaces: Surfaces::new(data),
            hears_surface: Box::new(|_, _| {}),
            notebook,
            snippets: Arc::new(Notebook::at(data.snippets())),
            inbox: Inbox::new(data),
            data: data.clone(),
            library,
            settings: data.settings_file(),
            styles: data.styles(),
            types: data.types(),
            words: data.words(),
            kept,
            takes,
            knows,
            client: Client::new(),
            hears,
            round: Mutex::new(Round::default()),
            said: Mutex::new(Said {
                state: match (on, stopped) {
                    (false, _) => State::Off,
                    (true, true) => State::Outdated,
                    (true, false) => State::Idle,
                },
                last: None,
                problem: stopped.then(|| tr!("core-sync-update-needed")),
                waiting: false,
            }),
            wake: Mutex::new(Wake::default()),
            woken: Condvar::new(),
            unreached: Mutex::new(None),
            amiss: Mutex::new(BTreeSet::new()),
        };
        if on {
            sync.files_go(Some(files::TAKEN_UNLESS_SAID));
        }
        // Before any thread runs and anything is asked of a server: see `heed_amiss`.
        if let Err(error) = sync.heed_amiss() {
            tracing::error!(%error, "what was agreed on of a damaged or lost file of the library could not be forgotten: it is tried again before every round");
        }
        sync
    }

    /// Takes from the library what it found amiss in its files, or not on
    /// the disk, when it read them, and forgets on the disk what the
    /// stores of those files and their maps had agreed on: they meet the
    /// next time as for the first time, where what the home says stands
    /// and nothing is taken out of either.
    ///
    /// What was read from a damaged file is no change made here. And a file
    /// that was not on the disk reads as one emptied: where this device and
    /// its home had agreed on something of it, it was lost, since the
    /// writer who empties a library leaves its files written, with nothing
    /// in them.
    ///
    /// It is done when the engine is made, which is as soon as the library
    /// has been read, and again before every round and before the library
    /// is come to in one, for what is found amiss while the application
    /// runs. The library knows of it in memory alone, and writes a file
    /// anew in the run that found it missing: were it left to the round
    /// that comes to the library, a start whose rounds never come there (no
    /// server, a home document in a later form) would leave nothing to
    /// remember it by, and the next start would tell everything that file
    /// held as taken out, on every device. What was agreed on is forgotten
    /// on the disk, so no start can lose it.
    fn heed_amiss(&self) -> Result<()> {
        let (damaged, missing) = {
            let mut library = held(&self.library);
            // The library's file lost while the application runs is missed
            // here, and not first by the round's own reading of the library.
            // Where it cannot be read at all, the round says so when it comes to it.
            if let Err(error) = library.refresh() {
                tracing::warn!(%error, "the library's file could not be looked at before a round");
            }
            (library.take_damaged(), library.take_missing())
        };
        // A device in no home has agreed on nothing.
        if self.kept.joined().ok().flatten().is_none() {
            return Ok(());
        }
        // What cannot be read of what was agreed on counts as something: nothing is to be told by it.
        let agreed_on =
            |store: &str| self.kept.base(store).map_or(true, |agreed| agreed.is_some_and(|names| !names.is_empty()));
        let files = damaged.files || (missing.files && (agreed_on("files") || agreed_on("file-folders")));
        let found = [
            (damaged.references || (missing.references && agreed_on("references")), "references"),
            (damaged.collections || (missing.collections && agreed_on("collections")), "collections"),
            (files, "files"),
            (files, "file-folders"),
        ];
        let mut amiss = held(&self.amiss);
        amiss.extend(found.into_iter().filter(|(found, _)| *found).map(|(_, store)| store));
        if amiss.is_empty() {
            return Ok(());
        }
        for store in amiss.iter() {
            tracing::warn!(
                store,
                "a file of the library was found amiss or lost: its store meets the home as for the first time"
            );
            self.kept.forget_base(store)?;
        }
        // And the round that comes to the library reads it, though its files may lie as they did.
        self.kept.forget_note(LIBRARY_LIES)?;
        amiss.clear();
        Ok(())
    }

    // ---- what is told ----

    pub fn status(&self) -> Status {
        let joined = self.kept.joined().ok().flatten().map(|(joined, _)| joined);
        let said = held(&self.said);
        Status {
            on: joined.is_some(),
            server: joined.as_ref().map(|j| j.server.clone()),
            name: joined.as_ref().map(|j| j.name.clone()),
            state: if joined.is_some() { said.state } else { State::Off },
            last: said.last.clone(),
            problem: said.problem.clone(),
            waiting: joined.is_some() && said.waiting,
        }
    }

    /// Says what the engine is doing. `waiting` is whether what was written
    /// here waits to be sent, where that was worked out; with none it is
    /// left as it was said, as while a round is under way, so that it does
    /// not go and come with every try.
    fn say(&self, state: State, problem: Option<String>, done: bool, waiting: Option<bool>) {
        let before = self.status();
        {
            let mut said = held(&self.said);
            said.state = state;
            said.problem = problem;
            if done {
                said.last = Some(now());
            }
            if let Some(waiting) = waiting {
                said.waiting = waiting;
            }
        }
        let after = self.status();
        if after != before {
            (self.hears.status)(&after);
        }
    }

    // ---- entering and leaving ----

    fn joined(&self) -> Result<(Joined, String)> {
        self.kept.joined()?.ok_or_else(|| Error::invalid(tr!("core-sync-not-on")))
    }

    /// Tells the store of the library whether its files go to the writer's
    /// other devices, and how large one may be and still go: while this
    /// device is in a home, and sends the files of its library there. The
    /// store tells the writer of a file too large as it is put in it.
    fn files_go(&self, at_most: Option<u64>) {
        crate::files::attachments::goes_elsewhere(held(&self.library).dir(), at_most);
    }

    fn enter(&self, server: String, entered: remote::Entered, name: &str) -> Result<Status> {
        let joined =
            Joined { server, home: entered.home, device: entered.device, name: name.to_owned(), takes: self.takes };
        self.kept.join(&joined, &entered.token)?;
        self.files_go(Some(files::TAKEN_UNLESS_SAID));
        *held(&self.round) = Round::default();
        {
            let mut said = held(&self.said);
            said.last = None;
        }
        self.say(State::Idle, None, false, Some(false));
        self.now();
        Ok(self.status())
    }

    fn name(name: &str) -> Result<String> {
        let name = name.split_whitespace().collect::<Vec<_>>().join(" ");
        if name.is_empty() {
            return Err(Error::invalid(tr!("core-sync-needs-name")));
        }
        Ok(name.chars().take(100).collect())
    }

    /// Makes a home on a server, with this computer as its first.
    pub fn start(&self, server: &str, name: &str, password: Option<&str>) -> Result<Status> {
        if self.kept.joined()?.is_some() {
            return Err(Error::invalid(tr!("core-sync-already")));
        }
        let name = Self::name(name)?;
        let (server, entered) = remote::start(&self.client, server, &name, password)?;
        self.enter(server, entered, &name)
    }

    /// Enters a home by a code made on a computer that is in it.
    pub fn join(&self, server: &str, code: &str, name: &str) -> Result<Status> {
        if self.kept.joined()?.is_some() {
            return Err(Error::invalid(tr!("core-sync-already")));
        }
        let name = Self::name(name)?;
        let (server, entered) = remote::join(&self.client, server, code, &name)?;
        self.enter(server, entered, &name)
    }

    fn home<'a>(&'a self, joined: &Joined, token: &str) -> Result<Home<'a>> {
        Home::new(&self.client, &joined.server, &joined.home, token)
    }

    /// The computers of the home and the codes that are open, asked of the server.
    pub fn told(&self) -> Result<Told> {
        let (joined, token) = self.joined()?;
        self.home(&joined, &token)?.told()
    }

    /// Makes a code by which one more computer may enter.
    pub fn code(&self) -> Result<NewCode> {
        let (joined, token) = self.joined()?;
        self.home(&joined, &token)?.code()
    }

    pub fn rename(&self, device: &str, name: &str) -> Result<Told> {
        let (joined, token) = self.joined()?;
        let name = Self::name(name)?;
        let told = self.home(&joined, &token)?.rename(device, &name)?;
        if device == joined.device {
            self.kept.rename(&name)?;
            // The name is part of what is told.
            let (state, problem) = {
                let said = held(&self.said);
                (said.state, said.problem.clone())
            };
            self.say(state, problem, false, None);
        }
        Ok(told)
    }

    /// Removes a computer from the home. This one is removed by `stop`.
    pub fn remove(&self, device: &str) -> Result<Told> {
        let (joined, token) = self.joined()?;
        if device == joined.device {
            return Err(Error::invalid(tr!("core-sync-remove-self")));
        }
        let home = self.home(&joined, &token)?;
        home.remove(device)?;
        home.told()
    }

    /// This computer leaves its home. What it holds stays as it is. The
    /// server is told where it can be reached; where it cannot, or it lets
    /// this computer in no more, the computer leaves all the same, and is
    /// removed from another where it still stands in the home.
    pub fn stop(&self) -> Result<Status> {
        if let Some((joined, token)) = self.kept.joined()? {
            // The round under way, if one is, is let finish first.
            let _round = held(&self.round);
            if let Err(error) = self.home(&joined, &token).and_then(|home| home.remove(&joined.device)) {
                tracing::warn!(%error, "the server was not told that this computer leaves its home");
            }
            self.kept.leave()?;
        }
        self.files_go(None);
        *held(&self.round) = Round::default();
        {
            let mut said = held(&self.said);
            said.last = None;
        }
        self.say(State::Off, None, false, Some(false));
        Ok(self.status())
    }

    // ---- the thread ----

    /// Something was written here: it is sent in a moment.
    pub fn touched(&self) {
        held(&self.wake).touched = true;
        self.woken.notify_all();
    }

    /// A round is made at once.
    pub fn now(&self) {
        held(&self.wake).now = true;
        self.woken.notify_all();
    }

    /// Whether a round is asked for at once and not yet begun: by `now`, by
    /// `front`, by entering a home, or by a round that kept something for
    /// the notes that the next is to tell again.
    pub fn asked(&self) -> bool {
        held(&self.wake).now
    }

    /// Whether the thread asks the server nothing at regular times now, and
    /// waits until it is woken: the app is not in front, and no file was
    /// left that is tried again in the half minute (`Wake::at_most`).
    pub fn rests(&self) -> bool {
        held(&self.wake).at_most().is_none()
    }

    /// Ends the thread.
    pub fn end(&self) {
        held(&self.wake).end = true;
        self.woken.notify_all();
    }

    /// Says whether the app is in front. Either way a round is made at
    /// once: what was written before the app left the front is sent, and
    /// what was written elsewhere is fetched when it comes back. While it
    /// is not in front the thread asks nothing at regular times
    /// (`Wake::at_most`); it is woken as ever by what is written here, by
    /// `now` and by `end`. A computer never says it, and is always in front.
    pub fn front(&self, front: bool) {
        {
            let mut wake = held(&self.wake);
            if wake.front != front {
                if front {
                    tracing::info!("the app is in front again");
                } else {
                    tracing::info!("the app is not in front, and nothing is asked at regular times");
                }
            }
            wake.front = front;
            wake.now = true;
        }
        self.woken.notify_all();
    }

    /// Starts the thread that makes the rounds.
    pub fn run(self: &Arc<Self>) -> std::io::Result<std::thread::JoinHandle<()>> {
        let this = self.clone();
        std::thread::Builder::new().name("synchronization".into()).spawn(move || this.turn())
    }

    fn turn(&self) {
        // The first round is made at once: what was written elsewhere while this computer was off.
        let mut hurried = true;
        loop {
            if !hurried {
                let wake = held(&self.wake);
                let asleep = |w: &mut Wake| !w.touched && !w.now && !w.end;
                let mut wake = match wake.at_most() {
                    Some(most) => {
                        self.woken.wait_timeout_while(wake, most, asleep).unwrap_or_else(PoisonError::into_inner).0
                    }
                    // Not in front: until something wakes it.
                    None => self.woken.wait_while(wake, asleep).unwrap_or_else(PoisonError::into_inner),
                };
                if wake.end {
                    return;
                }
                hurried = wake.now;
                let touched = wake.touched;
                wake.now = false;
                wake.touched = false;
                drop(wake);
                if touched && !hurried {
                    // What is written in the moments after goes with it.
                    std::thread::sleep(SOON);
                    held(&self.wake).touched = false;
                }
            }
            self.once(hurried);
            hurried = false;
        }
    }

    /// One round, with what came of it said.
    pub fn once(&self, hurried: bool) {
        let Ok(Some(_)) = self.kept.joined() else {
            return;
        };
        let state = held(&self.said).state;
        // A computer the server lets in no more does not ask again: it stops, or joins anew.
        if state == State::Refused {
            return;
        }
        // Nor does one that is stopped for a later form, until the
        // application is updated, which is another run of it. What the
        // library found amiss meanwhile is heeded as before every round,
        // since no round comes to it.
        if state == State::Outdated {
            if let Err(error) = self.heed_amiss() {
                tracing::error!(%error, "what was agreed on of a damaged or lost file of the library could not be forgotten: it is tried again");
            }
            return;
        }
        if hurried || state != State::Idle {
            let problem = held(&self.said).problem.clone();
            self.say(State::Working, problem, false, None);
        }
        // What the writer asks for, or the app coming to the front, looks at
        // the files again, also where nothing changed: a home that was full
        // may have been given more room.
        if hurried {
            held(&self.round).files_settled = false;
        }
        let done = self.round();
        self.log_unreached(done.as_ref().err());
        match done {
            Ok(problems) if problems.is_empty() => self.say(State::Idle, None, true, Some(false)),
            Ok(problems) => self.say(State::Idle, Some(problems.join("\n")), false, Some(false)),
            Err(error) if refused_entry(&error) => {
                tracing::warn!(%error, "the server lets this computer into its home no more");
                self.say(State::Refused, Some(tr!("core-sync-refused")), false, Some(false));
            }
            // A document of the home is in a later form than this version
            // knows: the round stopped the synchronization here (`outdate`).
            Err(error) if of_a_later_form(&error) => {
                self.say(State::Outdated, Some(tr!("core-sync-update-needed")), false, Some(false));
            }
            // The server was not reached: whether what was written here waits for it is looked at on the disk.
            Err(Error::Network(why)) => {
                let waiting = self.waits();
                self.say(State::Offline, Some(sentence(&why)), false, Some(waiting));
            }
            Err(error) => {
                tracing::warn!(%error, "a round of the synchronization failed");
                self.say(State::Idle, Some(error.to_string()), false, Some(false));
            }
        }
    }

    /// Writes in the log that a round ended because the server was not
    /// reached, and why: once each time the reason is another, and once
    /// when it is reached again. Not at every round, which would be every
    /// half minute for as long as the network is away; and never not at
    /// all, as it was, when the log could not say whether rounds had failed.
    /// Whether anything was written.
    fn log_unreached(&self, failed: Option<&Error>) -> bool {
        let why = match failed {
            Some(Error::Network(why)) => Some(why.clone()),
            _ => None,
        };
        let mut unreached = held(&self.unreached);
        if *unreached == why {
            return false;
        }
        match &why {
            Some(why) => tracing::warn!(%why, "a round ended because the server was not reached"),
            None => tracing::info!("the server is reached again"),
        }
        *unreached = why;
        true
    }

    // ---- what waits to be sent ----

    /// Whether the notebook or the library here holds what the server was
    /// not sent, as far as the disk says without asking it. Of the projects
    /// it says nothing: it is the phone's page that shows it, and a phone
    /// has none.
    fn waits(&self) -> bool {
        let Ok(Some((joined, _))) = self.kept.joined() else { return false };
        self.notebook_waits(&joined) || self.library_waits(&joined)
    }

    /// Whether the notebook's files lie otherwise than at its last
    /// exchange, and the document here holds more than it held at the
    /// moment kept then (`sync.had`, kept with what was last seen of the
    /// server's document): a change, or a deletion, made since. All it held
    /// at that moment the server holds: what it had was sent, and what came
    /// was taken in. The document is read only where the files lie
    /// otherwise.
    ///
    /// It is not asked what the document holds beyond the state vector the
    /// server was last seen at (`whole::beyond`): what was deleted is in
    /// that always, so a notebook in which anything was ever deleted would
    /// be said to wait whenever its files were written since, as when its
    /// page saves the whole with nothing new in it.
    fn notebook_waits(&self, joined: &Joined) -> bool {
        let dir = self.notebook.dir();
        let cursor = kept::cursor(dir, &joined.home, NOTEBOOK);
        // As they lay then, or never written to and never exchanged: nothing was written since.
        if whole::lies(dir) == cursor.as_ref().map(|c| c.lies).unwrap_or_default() {
            return false;
        }
        // The moment is of the exchange with this home, as what was seen then is; of a notebook never exchanged there is none.
        let then = cursor.and_then(|_| kept::had(dir)).filter(|moment| !moment.is_empty());
        match (whole::read(dir), then) {
            // A moment that cannot be read says nothing of what was sent.
            (Ok(Some(here)), Some(then)) => whole::holds_more(&here, &then).unwrap_or(true),
            (Ok(Some(here)), None) => !whole::nothing(&here),
            (Ok(None), _) => false,
            // Written to since, and not readable: what it holds cannot be said to have been sent.
            (Err(_), _) => true,
        }
    }

    /// Whether the library's files lie otherwise than when it was last
    /// brought to be the same as the home. A library that holds nothing and
    /// was never exchanged is nobody's to send (`library_round`).
    fn library_waits(&self, joined: &Joined) -> bool {
        let (dir, empty) = {
            let library = held(&self.library);
            (library.dir().to_owned(), holds_nothing(&library))
        };
        let exchanged =
            self.kept.of_doc(LIBRARY.kind).is_ok_and(|of| kept::cursor(&of, &joined.home, &LIBRARY.name()).is_some());
        if empty && !exchanged {
            return false;
        }
        self.kept.noted::<LibraryLies>(LIBRARY_LIES) != Some(LibraryLies::of(&dir))
    }

    /// The projects here that hold something the server was not sent, by
    /// their ids: one never exchanged with this home, or one whose document
    /// holds more than it held at the moment kept at its last exchange, as
    /// the notebook is told of in `notebook_waits`. A document is read only
    /// where its files lie otherwise than then. Nothing, on a device in no
    /// home: nothing there is for a server.
    ///
    /// The phone colours each document of its Inbox by it, so it is asked
    /// of the projects on the device, every one of them. On a device that
    /// takes the Inbox a document waits too where a picture it shows is
    /// not yet held by the home, and where where it lies or its name is not
    /// yet what the home document here says of it, as it was last sent.
    pub fn unsent(&self) -> Result<Vec<String>> {
        let Some((joined, _)) = self.kept.joined()? else { return Ok(Vec::new()) };
        // What the home holds, as this device last exchanged it: read once.
        let kept_home = |maps: Maps| -> Result<Option<HomeDoc>> {
            if self.takes == Takes::Everything {
                return Ok(None);
            }
            Ok(Some(HomeDoc::load(self.kept.doc(maps.kind)?.as_deref())?))
        };
        let (home, library) = (kept_home(HOME)?, kept_home(LIBRARY)?);
        let stored = library.as_ref().map(|library| library.map(STORED));
        let said = |info: &ProjectInfo| -> bool {
            let Some(home) = &home else { return true };
            let place = home.get("places", &info.id);
            let name = home
                .get("facts", &info.id)
                .and_then(|facts| serde_json::from_str::<serde_json::Value>(&facts).ok())
                .and_then(|facts| facts.get("name").and_then(serde_json::Value::as_str).map(str::to_owned));
            place.as_deref() == Some(info.folder.as_deref().unwrap_or(""))
                && name.as_deref().is_none_or(|name| name == info.name)
        };
        let held = |info: &ProjectInfo| stored.as_ref().is_none_or(|s| info.pictures.iter().all(|p| s.contains_key(p)));
        let mut unsent = Vec::new();
        for info in self.projects.list()? {
            let dir = self.projects.dir(&info.id)?;
            let Some(cursor) = kept::cursor(&dir, &joined.home, &format!("{PROJECT}/{}", info.id)) else {
                unsent.push(info.id);
                continue;
            };
            if !said(&info) || !held(&info) {
                unsent.push(info.id);
                continue;
            }
            if whole::lies(&dir) == cursor.lies {
                continue;
            }
            let then = kept::had(&dir).filter(|moment| !moment.is_empty());
            let waits = match (whole::read(&dir), then) {
                (Ok(Some(here)), Some(then)) => whole::holds_more(&here, &then).unwrap_or(true),
                (Ok(Some(here)), None) => !whole::nothing(&here),
                (Ok(None), _) => false,
                (Err(_), _) => true,
            };
            if waits {
                unsent.push(info.id);
            }
        }
        Ok(unsent)
    }

    // ---- a round ----

    /// Brings this computer and its home to be the same. Returns what could
    /// not be done for single documents, in words. A phone does of it what
    /// a device that takes the notes does: see the head of this file.
    ///
    /// Where a document of the home proves to be in a later form than this
    /// version knows, the round ends there and the synchronization stops on
    /// this device as a whole (`outdate`): every round after it ends before
    /// anything is asked of the server, until the application is updated.
    pub fn round(&self) -> Result<Vec<String>> {
        let Some((joined, token)) = self.kept.joined()? else { return Ok(Vec::new()) };
        // No more than the role and what the device joined as both allow: asked here, once, and handed down.
        let takes = self.takes.narrower(joined.takes);
        let mut round = held(&self.round);
        // Before anything is asked of the server, and so before anything can end the round.
        self.heed_amiss()?;
        if let Some(stopped) = self.kept.noted::<Stopped>(OUTDATED) {
            // Stopped for a later form, and this version knows what the one that stopped knew.
            if stopped.knew == self.knows {
                return Err(later());
            }
            tracing::info!(
                stopped = %stopped.knew.version,
                now = %self.knows.version,
                "the application was updated since the synchronization stopped for a later form: it goes on"
            );
            self.kept.forget_note(OUTDATED)?;
        }
        let done = self.round_with(&mut round, &joined, &token, takes);
        if done.as_ref().is_err_and(of_a_later_form) {
            // A document of maps may have taken the later form into memory, of
            // which nothing was kept: what a round holds is read from the disk anew.
            *round = Round::default();
            self.outdate()?;
        }
        done
    }

    /// Stops the synchronization on this device as a whole, which met a
    /// document of its home in a later form than this version knows (the
    /// owner's rule of 2026-11-23): what this version knows is kept, and
    /// while the device knows the same, no round asks anything of the
    /// server. Nothing more is sent, fetched or taken off the server, and
    /// nothing on this device is touched: what was written here stays, and
    /// is brought along when the application has been updated.
    ///
    /// What the round exchanged before it met the later form stands: each
    /// was a document in a form this version knows, brought to be the same
    /// by an exchange that is whole in itself, as when a round ends because
    /// the network went. Of the document in the later form nothing was
    /// sent and nothing kept.
    ///
    /// A device that is stopped lacks the notes others write from now on,
    /// and is to sweep no file out of its store by what its own notes
    /// hold: it is kept as one whose notebook was refused
    /// (`sync::notebook_refused`), until its notebook is next exchanged.
    fn outdate(&self) -> Result<()> {
        tracing::warn!(
            version = %self.knows.version,
            "a document of the home is in a later form than this version knows: the synchronization stops on this device until the application is updated"
        );
        self.kept.note(NOTEBOOK_REFUSED, &true)?;
        self.kept.note(OUTDATED, &Stopped { knew: self.knows.clone(), time: now_ms() })
    }

    fn round_with(&self, round: &mut Round, joined: &Joined, token: &str, takes: Takes) -> Result<Vec<String>> {
        let home = self.home(joined, token)?;
        let mut problems = Vec::new();

        match home.list(round.stamp.as_deref())? {
            Listing::Same => {}
            Listing::Docs { stamp, docs } => {
                round.stamp = Some(stamp);
                round.docs = docs.into_iter().map(|doc| (format!("{}/{}", doc.kind, doc.id), doc.digest)).collect();
            }
        }
        if round.home.as_ref().map(|(id, _)| id.as_str()) != Some(joined.home.as_str()) {
            round.home = Some((joined.home.clone(), HomeDoc::load(self.kept.doc(HOME.kind)?.as_deref())?));
        }
        if round.library.as_ref().map(|(id, _)| id.as_str()) != Some(joined.home.as_str()) {
            round.library = Some((joined.home.clone(), HomeDoc::load(self.kept.doc(LIBRARY.kind)?.as_deref())?));
        }
        let Round {
            home: Some((_, doc)),
            library: Some((_, library)),
            docs,
            told,
            files_settled,
            notebook_refused,
            ..
        } = round
        else {
            unreachable!("the documents of maps were read above")
        };
        // The documents of maps as they are kept here: one of a later form
        // than this version knows, as after the application was put back to
        // an earlier version, is read by nothing in the round. What comes
        // from the server is looked at where it comes (`take_maps`).
        self.known(HOME, doc)?;
        self.known(LIBRARY, library)?;

        let taken = match takes {
            Takes::Everything => {
                let (projects, surfaces) = (self.of_projects(), self.of_surfaces());
                let met = self.met(&projects, joined, docs)?;
                let surfaces_met = self.met(&surfaces, joined, docs)?;
                self.home_round(&home, joined, doc, docs, &met, &surfaces_met)?;
                self.projects_round(&projects, &home, joined, doc, docs, &mut problems)?;
                self.projects_round(&surfaces, &home, joined, doc, docs, &mut problems)?;
                self.take_collected(&home, doc)?
            }
            // The app that collects holds the Inbox and the files its documents show, and nothing else of the home.
            Takes::Inbox => {
                self.inbox_round(&home, joined, doc, library, docs, told, files_settled, &mut problems)?;
                return Ok(problems);
            }
        };
        // Where the round ends here for the server's sake, or ended before,
        // whether the notebook was refused is left as it is kept. Where it
        // ends for a later form, here or anywhere, the device is kept as
        // one whose notebook was refused (`outdate`).
        // A computer exchanges the notebook only while it has no tree of
        // Snippets: until then the tree is made from it, after a round.
        let tree = matches!(takes, Takes::Everything);
        let notebook = !tree || whole::lies(self.snippets.dir()) == Lies::default();
        let mut refused = false;
        for (exchanged, name) in [(notebook, NOTEBOOK), (tree, SNIPPETS)] {
            if !exchanged {
                continue;
            }
            match self.notebook_round(&home, joined, docs, name) {
                Ok(()) => {}
                Err(error) if ends_the_round(&error) => return Err(error),
                // Too large, not readable here: the notes of others are not on this device.
                Err(error) => {
                    problems.push(tr!("core-sync-problem-notebook", why = error.to_string()));
                    refused = true;
                }
            }
        }
        let was = notebook_refused.unwrap_or_else(|| self.kept.noted::<bool>(NOTEBOOK_REFUSED).unwrap_or(false));
        if refused != was {
            self.kept.note(NOTEBOOK_REFUSED, &refused)?;
        }
        *notebook_refused = Some(refused);
        // After the notebook, whose notes hold files of the store.
        if let Err(error) = self.library_round(&home, joined, library, docs, told, files_settled, None, &mut problems) {
            if ends_the_round(&error) {
                return Err(error);
            }
            tracing::warn!(%error, "the library could not be synchronized");
            problems.push(tr!("core-sync-problem-library", why = error.to_string()));
        }
        // What the projects wrote into the home document, that one is gone or
        // is not, and the things taken out of its inbox, are sent.
        if self.kept.unsent(HOME.kind) {
            self.exchange_maps(&home, joined, HOME, doc, docs, true)?;
        }
        // The files of what was taken in, once the home says it was.
        if !taken.hashes.is_empty() {
            collected::clear(&home, doc, library, &taken.hashes)?;
        }
        Ok(problems)
    }

    /// The projects, as a round brings them to be the same.
    fn of_projects(&self) -> Shelf<'_> {
        Shelf {
            kind: PROJECT,
            kept: &self.projects,
            gone: "gone",
            trash: "trash",
            names: "facts",
            hears: &self.hears.project,
            inbox: None,
        }
    }

    /// The surfaces, as a round brings them to be the same.
    fn of_surfaces(&self) -> Shelf<'_> {
        Shelf {
            kind: SURFACE,
            kept: self.surfaces.kept(),
            gone: surfaces::GONE,
            trash: "surfaces-trash",
            names: surfaces::SHOWN,
            hears: &self.hears_surface,
            inbox: None,
        }
    }

    /// The projects this computer may speak of in the home document: those
    /// it has exchanged, and those the home does not have, which it is the
    /// one to tell of. A project that is here and on the server and was
    /// never exchanged has not been met: what the home says of it stands.
    /// The same of the surfaces.
    fn met(&self, shelf: &Shelf, joined: &Joined, docs: &BTreeMap<String, String>) -> Result<BTreeSet<String>> {
        let mut met = BTreeSet::new();
        for info in shelf.kept.list()? {
            let name = format!("{}/{}", shelf.kind, info.id);
            let exchanged = shelf.kept.dir(&info.id).is_ok_and(|dir| kept::cursor(&dir, &joined.home, &name).is_some());
            if exchanged || !docs.contains_key(&name) {
                met.insert(info.id);
            }
        }
        Ok(met)
    }

    /// One exchange. Where the server proves to hold less than it was
    /// thought to (it was put back as it was earlier, or lost a document),
    /// everything is sent again and everything asked for.
    #[allow(clippy::too_many_arguments, reason = "what an exchange says, each a thing of its own")]
    fn ask(
        &self,
        home: &Home,
        kind: &str,
        id: &str,
        seen: Option<&str>,
        since: Option<&[u8]>,
        mine: Mine,
        quiet: bool,
    ) -> Result<Answer> {
        let changes = mine(since)?;
        let changes: Vec<&[u8]> = changes.iter().map(Vec::as_slice).collect();
        let answer = home.exchange(kind, id, seen, since, &changes, self.knows.texts, quiet).inspect_err(|error| {
            if of_a_later_form(error) {
                tracing::warn!(kind, id, "the server holds a document in a later form than this version knows");
            }
        })?;
        match since {
            Some(since) if !whole::covers(&answer.now, since)? => {
                tracing::warn!(kind, id, "the server holds less of a document than it did: everything is sent again");
                let all = mine(None)?;
                let all: Vec<&[u8]> = all.iter().map(Vec::as_slice).collect();
                home.exchange(kind, id, None, None, &all, self.knows.texts, quiet)
            }
            _ => Ok(answer),
        }
    }

    // ---- the documents of maps: the home document, the library's ----

    /// Brings a document of maps and the server's to be the same. What the
    /// server's holds beyond what was last seen of it is asked for first,
    /// with nothing sent, and taken in and kept (`take_maps`); then what
    /// the document here holds that the server's lacks is sent. Whether
    /// anything came. Without `send` nothing is sent, whatever the document
    /// holds, and the mark that it holds something unsent is left as it is:
    /// so a phone reads the home document (`home_read`).
    ///
    /// It is asked before it is sent into, each time, because the form of
    /// such a document is said within it, where the server does not read
    /// it: what the server's holds must be seen before this device knows
    /// whether it may write into it. Where it proves to be of a later form,
    /// nothing is sent and nothing of it is kept. What another device
    /// writes between the two calls is not seen before the second: a later
    /// form that comes in that moment is met by its answer, after what was
    /// unsent here went into it.
    fn exchange_maps(
        &self,
        home: &Home,
        joined: &Joined,
        maps: Maps,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        send: bool,
    ) -> Result<bool> {
        let name = maps.name();
        let of = self.kept.of_doc(maps.kind)?;
        let mut cursor = kept::cursor(&of, &joined.home, &name);
        // A document here that holds less than it was said to have had, lost
        // or put back as it was earlier, asks for all of the server's: asked
        // only for what lies beyond, it would never be given what it lost,
        // and what its stores hold would be taken for what was taken out
        // elsewhere.
        if let Some(since) = cursor.as_ref().and_then(|c| c.since.as_deref()).and_then(unhex)
            && !whole::covers(&doc.vector(), &since)?
        {
            tracing::warn!(document = %name, "a document of maps holds less than it did at the last exchange: all of it is asked for");
            cursor = None;
        }
        let seen = cursor.as_ref().and_then(|c| c.seen.clone());
        let since = cursor.as_ref().and_then(|c| c.since.as_deref()).and_then(unhex);
        // The document gives nothing of its own whatever it is asked, so that
        // no change goes with this call: also where `ask` asks a second
        // time, the server holding less than it did.
        let theirs = self.ask(home, maps.kind, "the", seen.as_deref(), since.as_deref(), &|_| Ok(None), false)?;
        let mut news = self.take_maps(joined, maps, doc, docs, &of, &theirs)?;
        if !send {
            return Ok(news);
        }
        // Then what the document here holds beyond the server's, each time
        // and not only where it is marked as holding something unsent: a
        // name taken out of a map shows in no state vector, and the mark is
        // written after the document, so that an application that ended
        // between the two keeps a document that holds what was never sent
        // and nothing that says so. What was deleted is in what is sent
        // always, and the server takes it as often as it comes.
        let sent = self.ask(
            home,
            maps.kind,
            "the",
            Some(&theirs.digest),
            Some(&theirs.now),
            &|since| doc.beyond(since).map(Some),
            false,
        )?;
        news |= self.take_maps(joined, maps, doc, docs, &of, &sent)?;
        self.kept.mark_unsent(maps.kind, false)?;
        Ok(news)
    }

    /// Takes in what an exchange of a document of maps brought, and keeps
    /// the document and what was seen of the server's. Whether anything
    /// came. Where what came makes the document one of a later form than
    /// this version knows, nothing is kept of it, on the disk or of what
    /// was seen: the device is as it was before it asked, but for the
    /// document in memory, which the round that stops for it reads anew.
    fn take_maps(
        &self,
        joined: &Joined,
        maps: Maps,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        of: &Path,
        answer: &Answer,
    ) -> Result<bool> {
        let name = maps.name();
        let news = !whole::nothing(&answer.news);
        if news {
            doc.take_in(&answer.news)?;
            self.known(maps, doc)?;
        }
        self.kept.keep_doc(maps.kind, &doc.whole())?;
        let seen = Cursor {
            home: joined.home.clone(),
            doc: name.clone(),
            seen: Some(answer.digest.clone()),
            since: Some(hex(&answer.now)),
            lies: Lies::default(),
        };
        kept::keep_cursor(of, &seen, &[])?;
        docs.insert(name, answer.digest.clone());
        Ok(news)
    }

    /// That a document of maps is in a form this version knows; where it is
    /// in a later one, what stops the synchronization on this device.
    fn known(&self, maps: Maps, doc: &HomeDoc) -> Result<()> {
        let (form, known) = (doc.form(), (maps.form)(&self.knows));
        if form > known {
            tracing::warn!(document = %maps.name(), form, known, "a document of the home is in a later form than this version knows");
            return Err(later());
        }
        Ok(())
    }

    /// Brings the stores of a document of maps and their maps to be the
    /// same, and the document and the server's (`mirror`): what changed
    /// elsewhere is taken in first, so that a store is compared with what
    /// the map says now; what changed here is written into it; it is
    /// exchanged; and what changed elsewhere is written to the stores, in
    /// their order. What a `meeting` does beyond that is done at its two
    /// moments. Whether the document changed in the round, here or elsewhere.
    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn maps_round(
        &self,
        home: &Home,
        joined: &Joined,
        maps: Maps,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        stores: &[&dyn Store],
        meeting: &dyn Meeting,
    ) -> Result<bool> {
        let name = maps.name();
        let cursor = kept::cursor(&self.kept.of_doc(maps.kind)?, &joined.home, &name);
        let theirs = docs.get(&name).cloned();
        let mut changed = false;
        let mut news = false;
        if theirs.is_some() && theirs != cursor.as_ref().and_then(|c| c.seen.clone()) {
            news = self.exchange_maps(home, joined, maps, doc, docs, true)?;
            changed |= news;
        }
        // Also where nothing was asked: before anything is written into the
        // document here, or from it to the stores.
        self.known(maps, doc)?;
        // The computer that makes the document says its form; one of this
        // version that meets it in an earlier form raises it.
        let form = (maps.form)(&self.knows);
        if theirs.is_none() && cursor.is_none() && doc.begin(form) {
            self.kept.mark_unsent(maps.kind, true)?;
        } else if self.raise(maps, doc)? {
            changed = true;
        }
        meeting.before(doc, news)?;
        let mut outwards = Vec::with_capacity(stores.len());
        let mut wrote = false;
        for store in stores {
            let (outward, written) = mirror::outward(doc, &self.kept, *store)?;
            wrote |= written;
            outwards.push(outward);
        }
        if wrote {
            self.kept.keep_doc(maps.kind, &doc.whole())?;
            self.kept.mark_unsent(maps.kind, true)?;
            changed = true;
        }
        if self.kept.unsent(maps.kind) {
            changed |= self.exchange_maps(home, joined, maps, doc, docs, true)?;
        }
        if meeting.between(doc)? {
            self.kept.keep_doc(maps.kind, &doc.whole())?;
            self.kept.mark_unsent(maps.kind, true)?;
            changed = true;
        }
        for (store, outward) in stores.iter().zip(outwards) {
            mirror::inward(doc, &self.kept, *store, outward)?;
        }
        Ok(changed)
    }

    fn home_round(
        &self,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        met: &BTreeSet<String>,
        surfaces_met: &BTreeSet<String>,
    ) -> Result<()> {
        let folders = Folders { projects: &self.projects };
        let places = Places { projects: &self.projects, met };
        let favourites = Favourites { projects: &self.projects, met };
        let facts = Facts { projects: &self.projects, met };
        let shared = SharedProjects { projects: &self.projects, met };
        let surfaces = SurfacesShown { surfaces: self.surfaces.kept(), met: surfaces_met };
        let settings = Settings { path: self.settings.clone() };
        // What the writer made their own: reference styles, document types and
        // words. The types are a map of a name of their own: what an earlier
        // version kept in `templates` were types of another form.
        let styles = Folder { map: "styles", dir: self.styles.clone(), ending: ".csl", told: None };
        let types = Folder { map: "types", dir: self.types.clone(), ending: ".json", told: Some(Area::Types) };
        let spelling = SpellingWords { own: crate::spelling::own::OwnWords::new(&self.words) };
        let interface = InterfaceWords { dir: self.words.clone() };
        // The folders before what is put in them; the styles before the
        // types and the settings that name one.
        let stores: [&dyn Store; 11] = [
            &folders,
            &places,
            &favourites,
            &facts,
            &shared,
            &surfaces,
            &styles,
            &types,
            &spelling,
            &interface,
            &settings,
        ];
        self.maps_round(home, joined, HOME, doc, docs, &stores, &Plain)?;
        Ok(())
    }

    /// Raises the form a document of maps says to the one this version
    /// writes, where it says an earlier one, and keeps it to be sent.
    /// Whether it was raised.
    fn raise(&self, maps: Maps, doc: &HomeDoc) -> Result<bool> {
        let form = (maps.form)(&self.knows);
        if doc.get("meta", "form").is_none() || doc.form() >= form {
            return Ok(false);
        }
        doc.put("meta", "form", Some(&form.to_string()));
        self.kept.keep_doc(maps.kind, &doc.whole())?;
        self.kept.mark_unsent(maps.kind, true)?;
        Ok(true)
    }

    // ---- the inbox of the home (`collected`) ----

    /// Takes into this computer's inbox what the inbox of the home holds,
    /// and keeps the home document, which holds it no more, to be sent.
    fn take_collected(&self, home: &Home, doc: &HomeDoc) -> Result<collected::Taken> {
        let taken = collected::take(home, doc, &self.inbox)?;
        if !taken.ids.is_empty() {
            tracing::info!(count = taken.ids.len(), "taken in from the inbox of the home");
            self.kept.keep_doc(HOME.kind, &doc.whole())?;
            self.kept.mark_unsent(HOME.kind, true)?;
        }
        Ok(taken)
    }

    // ---- the round of a device that takes the Inbox ----

    /// The round of the app that collects, *Glaukopis snippets*, which
    /// holds the Inbox (`docs/plans/the-inbox-on-the-phone.md`): a
    /// computer's round, narrowed to the Inbox. The home document is brought
    /// to be the same through the stores of the folders, of where each
    /// document is, of what the list shows of each and of the folder that
    /// receives, each speaking only of the Inbox (`sync::inbox`); the
    /// folders that left the Inbox elsewhere are let go here; the documents
    /// of the Inbox are exchanged as a computer exchanges them, and those
    /// that left it are let go; and the library's records of the files they
    /// show follow, with the files. Nothing of the notebook, Snippets, the
    /// surfaces, the favourites, the styles or the references is read or
    /// written, and nothing is taken off the server.
    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn inbox_round(
        &self,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        library: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        told: &mut files::Told,
        files_settled: &mut bool,
        problems: &mut Vec<String>,
    ) -> Result<()> {
        // What an earlier version wrote into the inbox of the home and never sent is taken out of it.
        self.withdraw_from_home(doc)?;
        let reach = Reach::new(doc, &self.projects);
        let shelf = Shelf { inbox: Some(&reach), ..self.of_projects() };
        let met = self.met(&shelf, joined, docs)?;
        let folders = Folders { projects: &self.projects };
        let places = Places { projects: &self.projects, met: &met };
        let facts = Facts { projects: &self.projects, met: &met };
        let settings = Settings { path: self.settings.clone() };
        let of_folders = |name: &str| reach.folder(of_inbox::folder_of(name));
        let of_documents = |id: &str| reach.document(id);
        let receives = |name: &str| name == RECEIVES;
        let stores: [&dyn Store; 4] = [
            &OfInbox { store: &folders, speaks: &of_folders },
            &OfInbox { store: &places, speaks: &of_documents },
            &OfInbox { store: &facts, speaks: &of_documents },
            &OfInbox { store: &settings, speaks: &receives },
        ];
        self.maps_round(home, joined, HOME, doc, docs, &stores, &Plain)?;
        // A folder moved out of the Inbox on another device leaves this one, with what is in it.
        self.projects.let_go_folders(&reach.folders_gone()?)?;
        self.projects_round(&shelf, home, joined, doc, docs, problems)?;
        if let Err(error) = self.library_round(home, joined, library, docs, told, files_settled, Some(&reach), problems)
        {
            if ends_the_round(&error) {
                return Err(error);
            }
            tracing::warn!(%error, "the library could not be synchronized");
            problems.push(tr!("core-sync-problem-library", why = error.to_string()));
        }
        // That a document was deleted here, said in the home document by the round of the documents.
        if self.kept.unsent(HOME.kind) {
            self.exchange_maps(home, joined, HOME, doc, docs, true)?;
        }
        Ok(())
    }

    /// What the app that collects did with its inbox before it held the
    /// Inbox, undone, on a device that takes the Inbox: there its inbox is
    /// a queue of its own, which its page empties, making documents of
    /// what it collected (`documentsOf`). What an earlier version sent
    /// through the inbox of the home is taken away, for the computers have
    /// it; what it wrote into the home and had not sent is left for the
    /// page, and taken out of the inbox of the home at the next round, so
    /// that no computer takes it in as well. To be done before the page
    /// takes anything; nothing on a device that takes everything.
    pub fn clear_sent_before(&self) -> Result<()> {
        if self.takes == Takes::Everything {
            return Ok(());
        }
        // No round touches the inbox: nothing waits for one under way.
        let entered = into_document::clear_sent(&self.inbox);
        if !entered.is_empty() {
            let mut noted: BTreeSet<String> = self.kept.noted(WITHDRAWN).unwrap_or_default();
            noted.extend(entered);
            self.kept.note(WITHDRAWN, &noted)?;
        }
        Ok(())
    }

    /// Takes out of the inbox of the home what `clear_sent_before` noted.
    fn withdraw_from_home(&self, doc: &HomeDoc) -> Result<()> {
        let Some(noted) = self.kept.noted::<BTreeSet<String>>(WITHDRAWN) else { return Ok(()) };
        for id in &noted {
            self.note(HOME, doc, collected::INBOX, id, None)?;
        }
        self.kept.forget_note(WITHDRAWN)
    }

    /// Makes a document of one thing of the inbox, on a device that takes
    /// the Inbox, as its page would (`notebook::into_document::take_in`):
    /// what another app shared while no page runs. The next round sends it.
    pub fn take_in_shared(&self, id: &str) -> Result<into_document::Came> {
        if self.takes == Takes::Everything {
            return Ok(into_document::Came::Left);
        }
        // Not one at a time with a round under way, which the one who shared would wait for: a
        // project is made whole before it is listed, and a round that does not see it yet sends it next.
        let came = into_document::take_in(
            &self.data,
            &self.inbox,
            &self.projects,
            &self.library,
            id,
            Zone::Here,
            super::device_of,
        )?;
        if matches!(came, into_document::Came::Document(_)) {
            self.touched();
        }
        Ok(came)
    }

    /// The files a device that takes the Inbox speaks of in the library's
    /// records: those the documents of the Inbox here show, and those whose
    /// file is here and the home does not hold, which this device added.
    /// And the files it lets go: those no document of the Inbox shows,
    /// whose file the home holds or that are not here at all; but a picture
    /// this device added is kept for the while a page takes to put it into
    /// a document (`PUTTING_IN`), from when it was first seen here before
    /// the home held it (noted in `ADDED_HERE`).
    fn inbox_files(&self, reach: &Reach, library: &HomeDoc) -> Result<(BTreeSet<String>, Vec<String>)> {
        let shown: BTreeSet<String> = self
            .projects
            .list()?
            .into_iter()
            .filter(|info| reach.document(&info.id))
            .flat_map(|info| info.pictures)
            .collect();
        let stored = library.map(STORED);
        let library = held(&self.library);
        let mut wanted = shown.clone();
        let mut gone = Vec::new();
        let now = time::OffsetDateTime::now_utc();
        let had: BTreeMap<String, i64> = self.kept.noted(ADDED_HERE).unwrap_or_default();
        let mut added = BTreeMap::new();
        for record in library.files.files() {
            if shown.contains(&record.hash) {
                continue;
            }
            let here = library.stored_path(&record.hash).is_some();
            let seen = had.get(&record.hash).copied();
            if here && !stored.contains_key(&record.hash) {
                wanted.insert(record.hash.clone());
                added.insert(record.hash.clone(), seen.unwrap_or_else(|| now.unix_timestamp()));
            } else if here && is_picture(&record.name) && seen.is_some_and(|at| now.unix_timestamp() - at < PUTTING_IN)
            {
                added.insert(record.hash.clone(), seen.unwrap_or_default());
            } else {
                gone.push(record.hash.clone());
            }
        }
        if added != had {
            self.kept.note(ADDED_HERE, &added)?;
        }
        Ok((wanted, gone))
    }

    // ---- the library ----

    /// The library: its stores and the library's document, where either
    /// changed; then its files, where they are due. Where the files of the
    /// library lie as they did when it was last brought to be the same, and
    /// the server's document is the one last seen, nothing of it is read.
    /// The same on a phone, its stores mirrored both ways as on a computer:
    /// `takes` is for the files alone (`files::bring`).
    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn library_round(
        &self,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        told: &mut files::Told,
        files_settled: &mut bool,
        inbox: Option<&Reach>,
        problems: &mut Vec<String>,
    ) -> Result<()> {
        // Before anything is read from the document as it is kept: a round
        // in which nothing changed asks for nothing of it, and still looks
        // at the files by what it says.
        self.known(LIBRARY, doc)?;
        let name = LIBRARY.name();
        let cursor = kept::cursor(&self.kept.of_doc(LIBRARY.kind)?, &joined.home, &name);
        // What the library found amiss or lost since the round began: the
        // stores of such files meet their maps as for the first time, and
        // how the library's files lay is forgotten, so that this round
        // reads them.
        self.heed_amiss()?;
        // How its files lie, with how often the library wrote them, under one hold of it.
        let (dir, empty, lies, writes) = {
            let library = held(&self.library);
            let empty = holds_nothing(&library);
            let dir = library.dir().to_owned();
            let lies = LibraryLies::of(&dir);
            (dir, empty, lies, library.writes())
        };
        // A library that holds nothing, of a home that has none, is nobody's to send.
        if empty && cursor.is_none() && !docs.contains_key(&name) {
            return Ok(());
        }
        // On a device that takes the Inbox, the files it speaks of, and
        // those it lets go: another set than at the last round, as when a
        // document came or left, is a change as much as the library's own.
        let of_inbox = match inbox {
            Some(reach) => Some(self.inbox_files(reach, doc)?),
            None => None,
        };
        let wanted = of_inbox.as_ref().map(|(wanted, _)| wanted);
        let wanted_changed =
            wanted.is_some_and(|wanted| self.kept.noted::<BTreeSet<String>>(INBOX_FILES).as_ref() != Some(wanted));
        // How often the round wrote the library's files itself.
        let own = Cell::new(0);
        let quiet = !self.kept.unsent(LIBRARY.kind)
            && !wanted_changed
            && cursor.is_some_and(|c| c.seen.as_ref() == docs.get(&name))
            && self.kept.noted::<LibraryLies>(LIBRARY_LIES).as_ref() == Some(&lies);
        let mut changed = wanted_changed;
        // Whether something stays here for the notes that is to be told again at the next round.
        let mut again = false;
        if !quiet && let Some(wanted) = wanted {
            // Only the records of the files the Inbox shows, and of those added here, with nothing of the notes.
            let none = BTreeSet::new();
            let records = Records {
                library: &self.library,
                doc,
                held: &none,
                kept_for_notes: Default::default(),
                marks_kept_for_notes: Default::default(),
                written: Cell::new(0),
            };
            let speaks = |name: &str| wanted.contains(of_inbox::file_of(name));
            let narrowed = OfInbox { store: &records, speaks: &speaks };
            let stores: [&dyn Store; 1] = [&narrowed];
            let things: [(&dyn Store, Things); 1] = [(&narrowed, OF_RECORDS)];
            let meeting = OfLibrary { kept: &self.kept, things: &things };
            changed |= self.maps_round(home, joined, LIBRARY, doc, docs, &stores, &meeting)?;
            own.set(records.written.get());
        } else if !quiet {
            let held_by_notes: BTreeSet<String> =
                self.notebook.held().into_iter().chain(self.snippets.held()).collect();
            let folders = FileFolders { library: &self.library, written: Cell::new(0) };
            let records = Records {
                library: &self.library,
                doc,
                held: &held_by_notes,
                kept_for_notes: Default::default(),
                marks_kept_for_notes: Default::default(),
                written: Cell::new(0),
            };
            let references = References { library: &self.library, doc, written: Cell::new(0) };
            let collections = Collections { library: &self.library, doc, written: Cell::new(0) };
            // A folder before what is put in it, a record before the reference that names its file, a reference before its collection.
            let stores: [&dyn Store; 4] = [&folders, &records, &references, &collections];
            let things: [(&dyn Store, Things); 3] =
                [(&records, OF_RECORDS), (&references, OF_REFERENCES), (&collections, OF_COLLECTIONS)];
            let meeting = OfLibrary { kept: &self.kept, things: &things };
            changed = self.maps_round(home, joined, LIBRARY, doc, docs, &stores, &meeting)?;
            // What the library's rules made otherwise than the map said is told at the next round.
            let keys = keys_made_here(&self.library, doc);
            forget_agreed(&self.kept, references.name(), |name| keys.contains(name))?;
            // What stays here for the notes, though another device took it
            // out, is told again when the records next meet their map: at
            // the next round, which must read the library for it also
            // where nothing else has changed by then. So how the library's
            // files lay is forgotten, and that first: a round that finds
            // nothing kept of it is never one in which nothing changed.
            again = records.keeps_for_notes();
            if again {
                self.kept.forget_note(LIBRARY_LIES)?;
            }
            records.tell_again(&self.kept)?;
            if again {
                // And that round is asked for at once: until it is made the
                // file may be on this device alone, and where the app is not
                // in front the thread would wait for it without end.
                self.now();
            }
            own.set(
                folders.written.get() + records.written.get() + references.written.get() + collections.written.get(),
            );
        }
        if changed || !*files_settled {
            let note = |hash: &str, size: Option<&str>| self.note(LIBRARY, doc, STORED, hash, size);
            let done = files::bring(home, &self.library, doc, told, &note, &own, wanted)?;
            problems.extend(done.problems);
            *files_settled = !done.again;
            // A file left to be tried again for its own sake is tried within
            // the half minute, in front or not (`Wake::at_most`); one that
            // failed as the network fails is not (`files::Done::left`).
            held(&self.wake).left = done.left;
        }
        // A device that takes the Inbox lets go of the files no document of
        // it shows, once the home holds them: written as the round's own.
        if let Some(reach) = inbox {
            let (wanted, gone) = self.inbox_files(reach, doc)?;
            if !gone.is_empty() {
                let mut library = held(&self.library);
                let before = library.writes();
                // Nothing of Snippets is kept here: a file the inbox's thing
                // held as it was taken in is let go as any other.
                for hash in &gone {
                    library.files.unheld(hash);
                }
                library.remove_files(&gone, false)?;
                own.set(own.get() + library.writes().saturating_sub(before));
                tracing::info!(count = gone.len(), "files no document of the Inbox shows are let go here");
            }
            if wanted_changed || !gone.is_empty() {
                self.kept.note(INBOX_FILES, &wanted)?;
            }
        }
        // That the home has not room for every file is one of the problems
        // of every round for as long as it is so, whether the files were
        // looked at in this one or not.
        problems.extend(told.full());
        // Where only the round wrote the library's files since they were
        // looked at, they lie as it left them, and that is what is kept:
        // nothing was changed here that the next round must read. Where
        // anything else wrote them meanwhile, how they lay before is kept,
        // and the next round reads them.
        let (now, written) = {
            let library = held(&self.library);
            (LibraryLies::of(&dir), library.writes() - writes)
        };
        // And where something is to be told again, nothing is kept of how
        // they lie: it was forgotten above, for the next round to read them.
        if !again {
            if written == own.get() {
                if written > 0 || !quiet {
                    self.kept.note(LIBRARY_LIES, &now)?;
                }
            } else if !quiet {
                self.kept.note(LIBRARY_LIES, &lies)?;
            }
        }
        if self.kept.unsent(LIBRARY.kind) {
            self.exchange_maps(home, joined, LIBRARY, doc, docs, true)?;
        }
        Ok(())
    }

    /// Writes into a document of maps, to be sent at the end of the round.
    fn note(&self, maps: Maps, doc: &HomeDoc, map: &str, name: &str, value: Option<&str>) -> Result<()> {
        if doc.put(map, name, value) {
            self.kept.keep_doc(maps.kind, &doc.whole())?;
            self.kept.mark_unsent(maps.kind, true)?;
        }
        Ok(())
    }

    // ---- documents kept as a state and a log ----

    /// Exchanges the document kept in `dir`. Nothing is written by it: see `settle`.
    fn exchange_doc(&self, home: &Home, joined: &Joined, kind: &str, id: &str, dir: &Path) -> Result<Got> {
        let name = format!("{kind}/{id}");
        // Whether the writer wrote in a project since it was last exchanged
        // (`wrote`): the mark is taken before the project is read, so that
        // what is written meanwhile marks it anew. Of what is no project,
        // all that is written is the writer's.
        let marked = kind == PROJECT && wrote::take(dir);
        let wrote = marked || kind != PROJECT;
        // How it lies is looked at before it is read: what is written
        // meanwhile makes it lie otherwise, and is sent the next time.
        let lies = whole::lies(dir);
        let before = match whole::read(dir) {
            Ok(before) => before,
            Err(error) => {
                if marked {
                    wrote::mark(dir);
                }
                return Err(error);
            }
        };
        let mut cursor = kept::cursor(dir, &joined.home, &name);
        if let (Some(_), Some(here)) = (&cursor, &before)
            && let Some(had) = kept::had(dir).filter(|had| !had.is_empty())
            && !whole::holds(here, &had)?
        {
            // The document here lost something on its way to the disk: all of the server's is asked for.
            tracing::warn!(document = %name, "a document holds less than it did at the last exchange: all of it is asked for");
            cursor = None;
        }
        if before.is_none() {
            cursor = None;
        }
        let seen = cursor.as_ref().and_then(|c| c.seen.clone());
        let since = cursor.as_ref().and_then(|c| c.since.as_deref()).and_then(unhex);
        let mine: Mine = &|since| match (&before, since) {
            (Some(here), Some(since)) => whole::beyond(here, since).map(Some),
            (Some(here), None) => Ok(Some(here.clone())),
            (None, _) => Ok(None),
        };
        match self.ask(home, kind, id, seen.as_deref(), since.as_deref(), mine, !wrote) {
            Ok(answer) => Ok(Got { answer, before, lies }),
            Err(error) => {
                // Not told to the server: the mark stands for the next time.
                if marked {
                    wrote::mark(dir);
                }
                Err(error)
            }
        }
    }

    /// Keeps what was seen of the server's document, once what it sent is
    /// in the log. `appended` is how much the log grew by that: where the
    /// files are otherwise as they were, they are kept as they lie now, so
    /// that what the engine wrote itself is not taken for a change to send.
    fn settle(&self, joined: &Joined, name: &str, dir: &Path, got: &Got, appended: u64) -> Result<()> {
        let news = Some(got.answer.news.as_slice()).filter(|news| !whole::nothing(news));
        let after = match (&got.before, news) {
            (Some(before), Some(news)) => Some(whole::merged([before.as_slice(), news])?),
            (Some(before), None) => Some(before.clone()),
            (None, Some(news)) => Some(news.to_vec()),
            (None, None) => None,
        };
        let had = match &after {
            Some(after) => whole::moment(after)?,
            None => Vec::new(),
        };
        let now = whole::lies(dir);
        let own = appended > 0 && now.state == got.lies.state && now.log.0 == got.lies.log.0 + appended;
        let cursor = Cursor {
            home: joined.home.clone(),
            doc: name.to_owned(),
            seen: Some(got.answer.digest.clone()),
            since: Some(hex(&got.answer.now)),
            lies: if own { now } else { got.lies },
        };
        kept::keep_cursor(dir, &cursor, &had)
    }

    /// Whether the document in `dir` is to be exchanged: its files are not
    /// what they were at the last exchange, or the server's document is not
    /// the one last seen.
    fn needs(&self, joined: &Joined, name: &str, dir: &Path, docs: &BTreeMap<String, String>) -> bool {
        match kept::cursor(dir, &joined.home, name) {
            None => true,
            Some(cursor) => cursor.lies != whole::lies(dir) || cursor.seen.as_ref() != docs.get(name),
        }
    }

    // ---- the projects, and the surfaces ----

    /// Brings the documents of a shelf to be the same: the projects, or the surfaces.
    fn projects_round(
        &self,
        shelf: &Shelf,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        problems: &mut Vec<String>,
    ) -> Result<()> {
        let here: BTreeMap<String, String> = shelf.kept.list()?.into_iter().map(|i| (i.id, i.name)).collect();
        // The trash, by the id of each project: the one deleted last, where one was deleted twice.
        let mut trash: BTreeMap<String, String> = BTreeMap::new();
        for (entry, info) in shelf.kept.trash()? {
            trash.entry(info.id).or_insert(entry);
        }
        let gone: BTreeMap<String, Gone> = doc
            .map(shelf.gone)
            .into_iter()
            .map(|(id, said)| (id, serde_json::from_str(&said).unwrap_or_default()))
            .collect();
        // What this computer knows to be gone, and what it has seen in its trash.
        let mut known = self.kept.base(shelf.gone)?.unwrap_or_default();
        let mut trashed = self.kept.base(shelf.trash)?.unwrap_or_default();
        // As they were kept: they are written where the round made them another, not at every round.
        let (known_kept, trashed_kept) = (known.clone(), trashed.clone());
        let keep = |known: &BTreeMap<String, String>, trashed: &BTreeMap<String, String>| -> Result<()> {
            if *known != known_kept {
                self.kept.keep_base(shelf.gone, known)?;
            }
            if *trashed != trashed_kept {
                self.kept.keep_base(shelf.trash, trashed)?;
            }
            Ok(())
        };

        let mut ids: BTreeSet<String> = here.keys().cloned().collect();
        ids.extend(trash.keys().cloned());
        ids.extend(gone.keys().cloned());
        ids.extend(trashed.keys().cloned());
        let of_the_kind = format!("{}/", shelf.kind);
        ids.extend(docs.keys().filter_map(|name| name.strip_prefix(of_the_kind.as_str())).map(str::to_owned));

        // What the home says of each project that comes, or is met for the
        // first time, is taken as agreed as it comes (`adopt`), and what is
        // agreed on is written now and then and when the round has gone
        // through the projects, not once for each of thousands.
        let mut agreed = Agreed::new(&self.kept);
        for id in ids {
            let project = Project { id: &id, here: here.get(&id), trash: trash.get(&id), gone: gone.get(&id) };
            let done = self.project(shelf, home, joined, doc, docs, &project, &mut known, &mut trashed, &mut agreed);
            if let Err(error) = done {
                if ends_the_round(&error) {
                    // The round ends for what the server said: what was agreed on until here is kept all the same.
                    if let Err(error) = agreed.keep() {
                        tracing::warn!(%error, "what was agreed on of the projects that came could not be kept");
                    }
                    keep(&known, &trashed)?;
                    return Err(error);
                }
                let name = here.get(&id).cloned().unwrap_or_else(|| id.clone());
                tracing::warn!(%error, kind = shelf.kind, id = %id, "a document could not be synchronized");
                problems.push(tr!("core-sync-problem-project", name = name, why = error.to_string()));
            }
        }
        agreed.keep()?;
        keep(&known, &trashed)
    }

    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn project(
        &self,
        shelf: &Shelf,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        project: &Project,
        known: &mut BTreeMap<String, String>,
        trashed: &mut BTreeMap<String, String>,
        agreed: &mut Agreed,
    ) -> Result<()> {
        let id = project.id;
        let name = format!("{}/{id}", shelf.kind);
        // On a device that takes the Inbox: whether the document lies in it.
        let of_inbox = shelf.inbox.map(|reach| reach.document(id));
        if project.here.is_some() {
            let dir = shelf.kept.dir(id)?;
            if of_inbox == Some(false) {
                // Out of the Inbox, as the home says where it says where the
                // document is: what was written in it here is sent, and it
                // leaves this device. One the home says nothing of lies
                // outside it as it was made here, and is left as it is.
                if doc.get("places", id).is_none() {
                    return Ok(());
                }
                if project.gone.is_none() {
                    self.exchange_project(shelf, home, joined, doc, docs, id, agreed)?;
                }
                tracing::info!(id, "a document left the Inbox elsewhere, and leaves this device");
                return shelf.kept.let_go(id);
            }
            if let Some(gone) = project.gone {
                let untouched = !known.contains_key(id)
                    && kept::cursor(&dir, &joined.home, &name).is_some_and(|cursor| {
                        cursor.lies == whole::lies(&dir)
                            && cursor.seen == gone.digest
                            && docs.get(&name) == gone.digest.as_ref()
                    });
                if untouched {
                    // Deleted elsewhere, and nothing was written in it that the deleter did not see.
                    known.insert(id.to_owned(), String::new());
                    if shelf.inbox.is_some() {
                        // A phone keeps no trash: it is in the trash on the computers.
                        return shelf.kept.let_go(id);
                    }
                    shelf.kept.delete(id)?;
                    trashed.insert(id.to_owned(), String::new());
                    return Ok(());
                }
                // Written in since, here or elsewhere, or brought back here: it is kept, and not gone.
                self.note(HOME, doc, shelf.gone, id, None)?;
                known.remove(id);
            }
            return self.exchange_project(shelf, home, joined, doc, docs, id, agreed);
        }
        if let Some(entry) = project.trash {
            if shelf.inbox.is_some() {
                return self.trashed_on_a_phone(shelf, joined, doc, docs, project, entry, known, agreed, home);
            }
            trashed.insert(id.to_owned(), String::new());
            match (project.gone, known.contains_key(id)) {
                (Some(_), _) => {
                    known.insert(id.to_owned(), String::new());
                }
                // Known to be gone, and gone no more: it was kept elsewhere, and comes back here.
                (None, true) => {
                    let back = shelf.kept.restore(entry)?;
                    known.remove(id);
                    trashed.remove(id);
                    if back.id == id {
                        return self.exchange_project(shelf, home, joined, doc, docs, id, agreed);
                    }
                }
                // Deleted here. One that the home never had is told to no one.
                (None, false) => {
                    let dir = shelf.kept.trashed_dir(entry)?;
                    if let Some(cursor) = kept::cursor(&dir, &joined.home, &name) {
                        let gone = Gone { time: now_ms(), digest: cursor.seen };
                        self.note(HOME, doc, shelf.gone, id, Some(&serde_json::to_string(&gone)?))?;
                        known.insert(id.to_owned(), String::new());
                    }
                }
            }
            return Ok(());
        }
        // Neither here nor in the trash.
        if trashed.remove(id).is_some() {
            // Removed from the trash for good, here: the server's copy goes
            // with it. Never by a phone, which keeps no trash of its own.
            if shelf.inbox.is_none() && project.gone.is_some() && docs.contains_key(&name) {
                home.delete(shelf.kind, id)?;
                docs.remove(&name);
            }
            return Ok(());
        }
        if project.gone.is_none() {
            known.remove(id);
            if docs.contains_key(&name) && of_inbox != Some(false) {
                return self.fetch_project(shelf, home, joined, doc, docs, id, agreed);
            }
        }
        Ok(())
    }

    /// A document in the trash of a device that takes the Inbox, which
    /// keeps no trash: deleted here, it is said to be gone in the home, as
    /// a computer says it, and is in the trash on the computers; then it is
    /// taken off this device. One the home never had, or has outside the
    /// Inbox, is told to no one. One known to be gone and gone no more,
    /// kept elsewhere, comes back.
    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn trashed_on_a_phone(
        &self,
        shelf: &Shelf,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        project: &Project,
        entry: &str,
        known: &mut BTreeMap<String, String>,
        agreed: &mut Agreed,
        home: &Home,
    ) -> Result<()> {
        let id = project.id;
        let name = format!("{}/{id}", shelf.kind);
        match (project.gone, known.contains_key(id)) {
            (Some(_), _) => {
                known.insert(id.to_owned(), String::new());
            }
            (None, true) => {
                let back = shelf.kept.restore(entry)?;
                known.remove(id);
                if back.id == id {
                    return self.exchange_project(shelf, home, joined, doc, docs, id, agreed);
                }
                return Ok(());
            }
            // Deleted here: told where the home has it in the Inbox. One the
            // home never had, or has outside the Inbox, is told to no one.
            (None, false) => {
                let dir = shelf.kept.trashed_dir(entry)?;
                let of_inbox = shelf.inbox.is_some_and(|reach| reach.document(id));
                if let Some(cursor) = kept::cursor(&dir, &joined.home, &name).filter(|_| of_inbox) {
                    let gone = Gone { time: now_ms(), digest: cursor.seen };
                    self.note(HOME, doc, shelf.gone, id, Some(&serde_json::to_string(&gone)?))?;
                    known.insert(id.to_owned(), String::new());
                }
            }
        }
        shelf.kept.purge(entry)
    }

    /// What the home says of one project, or of one surface, is taken as
    /// agreed: see `mirror::adopt`. What is then agreed on is held in
    /// `agreed`, which the round keeps.
    fn adopt(&self, shelf: &Shelf, doc: &HomeDoc, id: &str, agreed: &mut Agreed) -> Result<()> {
        let met: BTreeSet<String> = [id.to_owned()].into();
        let names = [id.to_owned()];
        if shelf.kind == SURFACE {
            let shown = SurfacesShown { surfaces: shelf.kept, met: &met };
            return mirror::adopt(doc, agreed, &shown, &names);
        }
        let places = Places { projects: &self.projects, met: &met };
        let favourites = Favourites { projects: &self.projects, met: &met };
        let facts = Facts { projects: &self.projects, met: &met };
        let shared = SharedProjects { projects: &self.projects, met: &met };
        // A device that takes the Inbox holds of a document where it is and what the list shows of it.
        let stores: &[&dyn Store] =
            if shelf.inbox.is_some() { &[&places, &facts] } else { &[&places, &favourites, &facts, &shared] };
        for store in stores {
            mirror::adopt(doc, agreed, *store, &names)?;
        }
        Ok(())
    }

    /// A project that the home has and this computer does not is made here, whole.
    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn fetch_project(
        &self,
        shelf: &Shelf,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        id: &str,
        agreed: &mut Agreed,
    ) -> Result<()> {
        let name = format!("{}/{id}", shelf.kind);
        let answer = home.exchange(shelf.kind, id, None, None, &[], self.knows.texts, true)?;
        if whole::nothing(&answer.news) {
            return Ok(());
        }
        #[derive(Deserialize)]
        struct Named {
            name: String,
        }
        let said = doc.get(shelf.names, id);
        let called = said
            .as_deref()
            .and_then(|said| serde_json::from_str::<Named>(said).ok())
            .map(|named| named.name)
            .filter(|name| !name.trim().is_empty())
            .or_else(|| whole::name(&answer.news))
            .unwrap_or_else(|| tr!("core-sync-unnamed"));
        if shelf.kind == PROJECT {
            // What the home says of a project is written with it, in the one
            // writing: what the list shows of it, and its folder where that
            // is here. `adopt` then finds it said already, and writes nothing more.
            let folder = doc
                .get("places", id)
                .filter(|folder| !folder.is_empty())
                .filter(|folder| self.projects.folders().is_ok_and(|all| all.iter().any(|f| f.id == *folder)));
            shelf.kept.create_from_with(id, &called, &answer.news, |info| {
                if let Some(said) = &said {
                    super::facts::shown_into(info, said);
                }
                info.folder = folder;
            })?;
        } else {
            shelf.kept.create_from(id, &called, &answer.news)?;
        }
        let dir = shelf.kept.dir(id)?;
        let seen = Cursor {
            home: joined.home.clone(),
            doc: name.clone(),
            seen: Some(answer.digest.clone()),
            since: Some(hex(&answer.now)),
            lies: whole::lies(&dir),
        };
        kept::keep_cursor(&dir, &seen, &whole::moment(&answer.news)?)?;
        docs.insert(name, answer.digest);
        self.adopt(shelf, doc, id, agreed)
    }

    #[allow(clippy::too_many_arguments, reason = "what a round holds, handed on as it is")]
    fn exchange_project(
        &self,
        shelf: &Shelf,
        home: &Home,
        joined: &Joined,
        doc: &HomeDoc,
        docs: &mut BTreeMap<String, String>,
        id: &str,
        agreed: &mut Agreed,
    ) -> Result<()> {
        let name = format!("{}/{id}", shelf.kind);
        let dir = shelf.kept.dir(id)?;
        if !self.needs(joined, &name, &dir, docs) {
            return Ok(());
        }
        let first = kept::cursor(&dir, &joined.home, &name).is_none();
        let got = self.exchange_doc(home, joined, shelf.kind, id, &dir)?;
        let mut appended = 0;
        if !whole::nothing(&got.answer.news) {
            let news = &got.answer.news;
            // The project as it stood here is kept before what another
            // computer wrote comes into it: now and then, and always where
            // the two wrote apart. Of a project the writer is told that
            // they did, and shown what came; a surface holds copies alone,
            // and is only kept as it stood.
            let apart = got.answer.apart && got.before.is_some();
            let told = apart && shelf.kind == PROJECT;
            if let Some(before) = &got.before {
                let version = shelf.kept.keep_version(id, before, apart)?;
                if told {
                    let moment = base64::engine::general_purpose::STANDARD.encode(whole::moment(before)?);
                    kept::keep_apart(&dir, &Apart { time: now_ms(), moment, kept: version })?;
                }
            }
            let time = now_ms();
            appended = Record::change(news.clone(), false, time).encode().len() as u64;
            shelf.kept.append_change(id, news, false, time)?;
            (shelf.hears)(id, news);
            let info = shelf.kept.update_info(id, |info| info.modified = now())?;
            if told {
                (self.hears.apart)(id, &info.name);
            }
        }
        self.settle(joined, &name, &dir, &got, appended)?;
        docs.insert(name, got.answer.digest.clone());
        if first {
            // Met for the first time: what the home says of it stands.
            self.adopt(shelf, doc, id, agreed)?;
        }
        Ok(())
    }

    // ---- the notebook ----

    /// Exchanges the notebook (`NOTEBOOK`) or the tree of Snippets
    /// (`SNIPPETS`), each a document kept as the notebook is.
    fn notebook_round(
        &self,
        home: &Home,
        joined: &Joined,
        docs: &mut BTreeMap<String, String>,
        name: &str,
    ) -> Result<()> {
        let (notebook, hears) = if name == SNIPPETS {
            (&self.snippets, &self.hears.snippets)
        } else {
            (&self.notebook, &self.hears.notebook)
        };
        let (kind, id) = name.split_once('/').expect("a document's name is its kind and its id");
        let dir = notebook.dir().to_owned();
        // A notebook that nothing was written in, on a server that has none, is nobody's to send.
        if !docs.contains_key(name) && whole::lies(&dir) == Lies::default() {
            return Ok(());
        }
        if !self.needs(joined, name, &dir, docs) {
            return Ok(());
        }
        let got = self.exchange_doc(home, joined, kind, id, &dir)?;
        let mut appended = 0;
        if !whole::nothing(&got.answer.news) {
            let news = &got.answer.news;
            if let Some(before) = &got.before {
                keep_whole(&dir, before, got.answer.apart)?;
            }
            let time = now_ms();
            appended = Record::change(news.clone(), false, time).encode().len() as u64;
            notebook.append_change(news, false, time)?;
            hears(news);
        }
        self.settle(joined, name, &dir, &got, appended)?;
        docs.insert(name.to_owned(), got.answer.digest.clone());
        Ok(())
    }

    // ---- what was written apart ----

    /// What is kept of a project having been written in on two computers
    /// apart, until the writer has seen it.
    pub fn apart(&self, id: &str) -> Result<Option<Apart>> {
        Ok(kept::apart(&self.projects.dir(id)?))
    }

    /// The writer has seen it.
    pub fn apart_seen(&self, id: &str) -> Result<()> {
        kept::forget_apart(&self.projects.dir(id)?)
    }
}

/// A project as a round finds it.
struct Project<'a> {
    id: &'a str,
    /// Its name, where it is here.
    here: Option<&'a String>,
    /// Its name in the trash, where it is there.
    trash: Option<&'a String>,
    /// What the home document says of its being gone.
    gone: Option<&'a Gone>,
}

#[cfg(test)]
mod tests {
    use super::*;

    /// An engine of a device that is in no home, in a folder of its own.
    fn engine() -> (tempfile::TempDir, Sync) {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let sync = Sync::new(
            &data,
            Projects::new(&data),
            Arc::new(Notebook::new(&data)),
            Arc::new(Mutex::new(Library::open(&data).unwrap())),
            Takes::Inbox,
            Hears::default(),
        );
        (tmp, sync)
    }

    #[test]
    fn in_front_the_thread_waits_half_a_minute_at_the_most_and_not_in_front_until_it_is_woken() {
        let wake = Wake::default();
        assert!(wake.front, "a device is in front until it says otherwise, and a computer never says it");
        assert_eq!(wake.at_most(), Some(EVERY));
        let behind = Wake { front: false, ..Wake::default() };
        assert_eq!(behind.at_most(), None, "nothing is asked at regular times");
        // But where a file was left to be tried again: within the half minute, in front or not, and never at once.
        let left = Wake { front: false, left: true, ..Wake::default() };
        assert_eq!(left.at_most(), Some(EVERY));
        assert_eq!(Wake { left: true, ..Wake::default() }.at_most(), Some(EVERY));
    }

    #[test]
    fn what_the_library_found_amiss_is_taken_when_the_engine_is_made() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let library = Arc::new(Mutex::new(Library::open(&data).unwrap()));
        let made = |library: &Arc<Mutex<Library>>| {
            Sync::new(
                &data,
                Projects::new(&data),
                Arc::new(Notebook::new(&data)),
                library.clone(),
                Takes::Inbox,
                Hears::default(),
            )
        };
        // A device in a home, which had agreed with it on a reference and a record, and on no collection.
        let kept = Kept::new(&data);
        let joined = Joined { server: "http://127.0.0.1:1".into(), home: "h".into(), ..Default::default() };
        kept.join(&joined, "t").unwrap();
        let agreed = BTreeMap::from([("r/=added".to_owned(), "then".to_owned())]);
        for store in ["references", "files", "file-folders"] {
            kept.keep_base(store, &agreed).unwrap();
        }
        kept.keep_base("collections", &BTreeMap::new()).unwrap();
        kept.note(LIBRARY_LIES, &LibraryLies::of(&data.library())).unwrap();
        // The library, never written to, had none of its files when it was read.
        let sync = made(&library);
        for store in ["references", "files", "file-folders"] {
            assert_eq!(kept.base(store).unwrap(), None, "{store}: what was agreed on is forgotten on the disk");
        }
        assert_eq!(kept.base("collections").unwrap(), Some(BTreeMap::new()), "nothing was agreed on of it");
        assert_eq!(kept.noted::<LibraryLies>(LIBRARY_LIES), None, "and the library is read at the next round");
        assert!(held(&sync.amiss).is_empty());
        let mut library = held(&library);
        assert!(!library.take_missing().references && !library.take_damaged().any(), "taken from the library");
    }

    #[test]
    fn leaving_the_front_and_coming_back_each_ask_for_a_round_at_once() {
        let (_tmp, sync) = engine();
        assert_eq!(held(&sync.wake).at_most(), Some(EVERY));
        sync.front(false);
        {
            let mut wake = held(&sync.wake);
            assert!(wake.now, "a round is made at once, with what was written before the app left");
            assert_eq!(wake.at_most(), None);
            wake.now = false;
        }
        // What is written here wakes it as ever.
        sync.touched();
        assert!(held(&sync.wake).touched);
        sync.front(true);
        let wake = held(&sync.wake);
        assert!(wake.now, "and one when it comes back");
        assert_eq!(wake.at_most(), Some(EVERY));
    }

    #[test]
    fn a_device_in_no_home_says_that_nothing_waits() {
        let (_tmp, sync) = engine();
        sync.notebook.append(b"written here", 1).unwrap();
        assert!(!sync.waits());
        let status = sync.status();
        assert_eq!((status.state, status.waiting), (State::Off, false));
    }

    #[test]
    fn a_project_is_unsent_until_it_was_exchanged_and_again_once_it_holds_more_than_then() {
        use yrs::{Doc, GetString as _, ReadTxn as _, Text as _, Transact as _};
        let (_tmp, sync) = engine();
        let project = sync.projects.create("Letters").unwrap();
        assert!(sync.unsent().unwrap().is_empty(), "a device in no home has nothing for a server");
        let joined = Joined {
            server: "https://server".into(),
            home: "home".into(),
            device: "phone".into(),
            ..Joined::default()
        };
        sync.kept.join(&joined, "token").unwrap();
        assert_eq!(sync.unsent().unwrap(), vec![project.id.clone()], "never exchanged");
        // Exchanged: what it holds now is what the server was sent.
        let dir = sync.projects.dir(&project.id).unwrap();
        let had = whole::read(&dir).unwrap().unwrap_or_default();
        let cursor = Cursor {
            home: "home".into(),
            doc: format!("{PROJECT}/{}", project.id),
            lies: whole::lies(&dir),
            ..Cursor::default()
        };
        kept::keep_cursor(&dir, &cursor, &had).unwrap();
        assert_eq!(sync.unsent().unwrap(), vec![project.id.clone()], "where it lies is not yet said in the home");
        let home = HomeDoc::new();
        home.put("places", &project.id, Some(""));
        sync.kept.keep_doc(HOME.kind, &home.whole()).unwrap();
        assert!(sync.unsent().unwrap().is_empty());
        // A picture it shows that the home does not hold yet.
        sync.projects.update_info(&project.id, |info| info.pictures = vec!["a".repeat(64)]).unwrap();
        assert_eq!(sync.unsent().unwrap(), vec![project.id.clone()], "its picture is not on the server");
        let library = HomeDoc::new();
        library.put(STORED, &"a".repeat(64), Some("10"));
        sync.kept.keep_doc(LIBRARY.kind, &library.whole()).unwrap();
        assert!(sync.unsent().unwrap().is_empty());
        // Renamed here, and not yet said.
        home.put("facts", &project.id, Some(r#"{"name": "Letters"}"#));
        sync.kept.keep_doc(HOME.kind, &home.whole()).unwrap();
        sync.projects.rename(&project.id, "Letters home").unwrap();
        assert_eq!(sync.unsent().unwrap(), vec![project.id.clone()], "its new name is not yet sent");
        sync.projects.rename(&project.id, "Letters").unwrap();
        assert!(sync.unsent().unwrap().is_empty());
        // Written in since.
        let doc = Doc::new();
        let text = doc.get_or_insert_text("t");
        text.insert(&mut doc.transact_mut(), 0, "a word");
        assert_eq!(text.get_string(&doc.transact()), "a word");
        let update = doc.transact().encode_state_as_update_v1(&yrs::StateVector::default());
        sync.projects.append(&project.id, &update).unwrap();
        assert_eq!(sync.unsent().unwrap(), vec![project.id]);
    }

    #[test]
    fn a_server_that_is_not_reached_is_written_in_the_log_when_the_reason_is_another_and_not_at_every_round() {
        let (_tmp, sync) = engine();
        let away = Error::Network("no route to the host".into());
        let behind = Error::Network("the proxy answered 502".into());
        assert!(!sync.log_unreached(None), "nothing to say of a round that reached it");
        assert!(sync.log_unreached(Some(&away)), "the first round that does not reach it");
        for _ in 0..3 {
            assert!(!sync.log_unreached(Some(&away)), "not again every half minute");
        }
        assert!(sync.log_unreached(Some(&behind)), "another reason is said");
        assert!(!sync.log_unreached(Some(&behind)));
        // A round that ends in any other way reached the server.
        assert!(sync.log_unreached(Some(&Error::invalid("a document cannot be read"))), "reached again, said once");
        assert!(!sync.log_unreached(None));
        assert!(sync.log_unreached(Some(&away)), "and away again");
    }

    #[test]
    fn a_device_stopped_for_a_later_form_says_so_from_its_start_until_it_is_another_version() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let made = |knows: Knows| {
            Sync::of_version(
                &data,
                Projects::new(&data),
                Arc::new(Notebook::new(&data)),
                Arc::new(Mutex::new(Library::open(&data).unwrap())),
                Takes::Inbox,
                Hears::default(),
                knows,
            )
        };
        let kept = Kept::new(&data);
        // A device in a home, at an address where nothing answers.
        let joined = Joined { server: "http://127.0.0.1:1".into(), home: "h".into(), ..Default::default() };
        kept.join(&joined, "t").unwrap();
        assert_eq!(made(Knows::default()).status().state, State::Idle);

        // It met a later form, and stopped.
        let sync = made(Knows::default());
        sync.outdate().unwrap();
        assert!(super::super::notebook_refused(&data), "it lacks the notes of others from now on, and sweeps nothing");
        // The same version, started again: stopped from the start, and it asks the server nothing.
        let sync = made(Knows::default());
        let status = sync.status();
        assert_eq!(status.state, State::Outdated);
        assert_eq!(status.problem, Some(tr!("core-sync-update-needed")));
        assert!(sync.round().is_err_and(|error| of_a_later_form(&error)), "a round ends before it asks");
        sync.once(true);
        assert_eq!(sync.status().state, State::Outdated, "not taken for a server that is not reached");

        // Another version, which knows a later form of the texts or is only
        // a later version: it is not stopped, and its round asks the server.
        for knows in
            [Knows { texts: FORM + 1, ..Knows::default() }, Knows { version: "99.0.0".into(), ..Knows::default() }]
        {
            let sync = made(knows);
            assert_eq!(sync.status().state, State::Idle);
            assert!(
                sync.round().is_err_and(|error| matches!(error, Error::Network(_))),
                "it asks, and nothing answers"
            );
            assert_eq!(kept.noted::<Stopped>(OUTDATED), None, "what was kept of the stop is forgotten");
            // Until it meets a later form again.
            sync.outdate().unwrap();
        }
        // Leaving the home forgets it with everything else.
        kept.leave().unwrap();
        assert_eq!(made(Knows::default()).status().state, State::Off);
    }
}
