//! The app that collects among a writer's computers: a device that takes
//! the Inbox of its home (`docs/plans/the-inbox-on-the-phone.md`), tried
//! with the application's own engine on each device and the server between
//! them, over HTTP, as `synchronization.rs` and `synchronized_library.rs`
//! try two computers. What it does with the Inbox is tried in
//! `inbox_on_the_phone.rs`; here, what it must not do, and what is left of
//! the way an earlier version of it sent what it collected.
//!
//! What a phone must not do: it lacks everything of the home outside the
//! Inbox, so nothing it lacks may be taken for deleted; it takes no document
//! off the server, says no project to be gone that lies outside the Inbox,
//! and nothing of its own projects outside the Inbox, its settings or its
//! styles reaches the home.
//!
//! What an earlier version sent through the inbox of the home (stage 6 of
//! `docs/plans/a-general-writing-program.md`) a computer still takes in: once,
//! under its own id, its files byte for byte, and its files leave the
//! server; a thing whose files are not all there waits, and nothing of it is
//! taken off meanwhile; of two computers one takes it; a thing withdrawn is
//! taken out of the home. Such a phone is played here by the calls it made
//! (`Device::send_as_before`). And where the form has changed, a computer
//! that meets a document of its home in a later form than its version knows
//! stops (the owner's rule of 2026-11-23), and goes on when it is updated.
//!
//! A device is a folder of data with the stores the application opens in
//! it, and an engine that is told what the device takes: that is the one
//! difference between a computer and the app that collects. What the
//! interface would do is done by hand, and a round of the engine is made by
//! calling it.

use std::collections::{BTreeMap, HashSet};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::Duration;

use glaukopis_core::Error;
use glaukopis_core::files::attachments;
use glaukopis_core::files::{Held, store_paths};
use glaukopis_core::library::Library;
use glaukopis_core::net::Client;
use glaukopis_core::notebook::Notebook;
use glaukopis_core::notebook::inbox::{Collected, Inbox, Mark};
use glaukopis_core::paths::DataDir;
use glaukopis_core::projects::Projects;
use glaukopis_core::projects::history::now_ms;
use glaukopis_core::projects::whole;
use glaukopis_core::references::{Entry, draft_from_source};
use glaukopis_core::sync::collected::{self, INBOX};
use glaukopis_core::sync::home::{HOME_FORM, HomeDoc};
use glaukopis_core::sync::kept::Kept;
use glaukopis_core::sync::library::LIBRARY_FORM;
use glaukopis_core::sync::remote::{Home, Listing};
use glaukopis_core::sync::{self, Hears, Knows, State, Sync, Takes};
use glaukopis_server::{Config, Server, serve};
use serde_json::{Map, Value, json};
use tokio::sync::oneshot;
use yrs::updates::decoder::Decode;
use yrs::{Doc, GetString, Map as _, ReadTxn, Text, Transact, Update};

struct Device {
    tmp: tempfile::TempDir,
    data: DataDir,
    projects: Projects,
    notebook: Arc<Notebook>,
    library: Arc<Mutex<Library>>,
    sync: Sync,
    /// What its engine was told that the device takes.
    takes: Takes,
}

impl Device {
    /// A device that takes everything of its home.
    fn computer() -> Device {
        Self::opened(tempfile::tempdir().unwrap(), Takes::Everything)
    }

    /// A computer with a later version of the application, which knows the forms `knows`.
    fn later_computer(knows: Knows) -> Device {
        Self::of_version(tempfile::tempdir().unwrap(), Takes::Everything, knows)
    }

    /// A device that takes the Inbox: the app that collects.
    fn collector() -> Device {
        Self::opened(tempfile::tempdir().unwrap(), Takes::Inbox)
    }

    /// The stores of a folder opened, and an engine made that is told
    /// `takes`: as when the application is started in a role.
    fn opened(tmp: tempfile::TempDir, takes: Takes) -> Device {
        Self::of_version(tmp, takes, Knows::default())
    }

    /// The same, with the engine of a version of the application that knows the forms `knows`.
    fn of_version(tmp: tempfile::TempDir, takes: Takes, knows: Knows) -> Device {
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let projects = Projects::new(&data);
        let notebook = Arc::new(Notebook::new(&data));
        let library = Arc::new(Mutex::new(Library::open(&data).unwrap()));
        let hears = Hears::default();
        let sync = Sync::of_version(&data, projects.clone(), notebook.clone(), library.clone(), takes, hears, knows);
        Device { tmp, data, projects, notebook, library, sync, takes }
    }

    /// The same folder, with all it holds and the home it is in, started
    /// again: by the version it ran, or, with other `knows`, when the
    /// application has been updated to a version that knows those forms.
    fn started_again(self, knows: Knows) -> Device {
        let Device { tmp, data, projects, notebook, library, sync, takes } = self;
        drop((sync, library, notebook, projects, data));
        Self::of_version(tmp, takes, knows)
    }

    /// A round, in which nothing is to go wrong.
    fn round(&self) {
        let problems = self.sync.round().expect("the round is made");
        assert!(problems.is_empty(), "{problems:?}");
    }

    // ---- the projects ----

    /// The document of a project as a window that opens it would hold it.
    fn open(&self, id: &str) -> Doc {
        let doc = Doc::new();
        if let Some(whole) = whole::read(&self.projects.dir(id).unwrap()).unwrap() {
            doc.transact_mut().apply_update(Update::decode_v1(&whole).unwrap()).unwrap();
        }
        doc
    }

    /// A project with a name in its document and words in its text.
    fn project(&self, name: &str, words: &str) -> String {
        let id = self.projects.create(name).unwrap().id;
        let doc = Doc::new();
        doc.get_or_insert_map("meta").insert(&mut doc.transact_mut(), "name", name);
        doc.get_or_insert_text("text").insert(&mut doc.transact_mut(), 0, words);
        let change = doc.transact().encode_state_as_update_v1(&yrs::StateVector::default());
        self.projects.append(&id, &change).unwrap();
        id
    }

    /// Writes words into the text of a project, as a window would: the change goes to the log.
    fn write(&self, id: &str, at: u32, words: &str) {
        let doc = self.open(id);
        let before = doc.transact().state_vector();
        doc.get_or_insert_text("text").insert(&mut doc.transact_mut(), at, words);
        let change = doc.transact().encode_state_as_update_v1(&before);
        self.projects.append(id, &change).unwrap();
        // As the shell marks a project that the writer wrote in.
        sync::wrote::mark(&self.projects.dir(id).unwrap());
    }

    fn text(&self, id: &str) -> String {
        let doc = self.open(id);
        doc.get_or_insert_text("text").get_string(&doc.transact())
    }

    /// Writes into a project as a later version of the application does
    /// that puts something of the form `form` into a text: the document
    /// says its form, in the map `form`, and the words follow.
    fn write_in_form(&self, id: &str, form: u32, words: &str) {
        let doc = self.open(id);
        let before = doc.transact().state_vector();
        doc.get_or_insert_map("form").insert(&mut doc.transact_mut(), form.to_string(), true);
        doc.get_or_insert_text("text").insert(&mut doc.transact_mut(), 0, words);
        self.projects.append(id, &doc.transact().encode_state_as_update_v1(&before)).unwrap();
        sync::wrote::mark(&self.projects.dir(id).unwrap());
    }

    fn has(&self, id: &str) -> bool {
        self.projects.info(id).is_ok()
    }

    /// The name a project has in the trash, where it is there.
    fn trashed(&self, id: &str) -> Option<String> {
        self.projects.trash().unwrap().into_iter().find(|(_, info)| info.id == id).map(|(entry, _)| entry)
    }

    fn in_trash(&self, id: &str) -> bool {
        self.trashed(id).is_some()
    }

    /// Puts a project that another device holds into this one's folder by
    /// hand, under its id, with all it holds and with what the other last
    /// saw of the server's document: as a computer of the home holds it,
    /// and as a phone has no way to come by it.
    fn put_project_of(&self, other: &Device, id: &str) {
        let from = other.projects.dir(id).unwrap();
        let state = whole::read(&from).unwrap().expect("the other holds the project");
        let name = other.projects.info(id).unwrap().name;
        self.projects.create_from(id, &name, &state).unwrap();
        let (joined, _) = Kept::new(&other.data).joined().unwrap().expect("the other is in a home");
        let seen = sync::kept::cursor(&from, &joined.home, &format!("project/{id}")).expect("the other exchanged it");
        let had = sync::kept::had(&from).unwrap_or_default();
        sync::kept::keep_cursor(&self.projects.dir(id).unwrap(), &seen, &had).unwrap();
    }

    // ---- the settings ----

    fn settings(&self) -> Map<String, Value> {
        glaukopis_core::settings::load(&self.data.settings_file()).unwrap()
    }

    fn set(&self, name: &str, value: Value) {
        let mut changed = Map::new();
        changed.insert(name.to_owned(), value);
        glaukopis_core::settings::merge(&self.data.settings_file(), &changed).unwrap();
    }

    /// A reference style of the writer's own, put into its folder.
    fn style(&self, name: &str, text: &str) {
        std::fs::create_dir_all(self.data.styles()).unwrap();
        std::fs::write(self.data.styles().join(name), text).unwrap();
    }

    /// The reference styles of the writer's own that this device holds, by their names.
    fn styles(&self) -> Vec<String> {
        names_in(&self.data.styles())
    }

    // ---- the notebook ----

    /// The notebook's document as its page would hold it.
    fn notebook_open(&self) -> Doc {
        let doc = Doc::new();
        if let Some(whole) = whole::read(self.notebook.dir()).unwrap() {
            doc.transact_mut().apply_update(Update::decode_v1(&whole).unwrap()).unwrap();
        }
        doc
    }

    /// Writes into the notebook, as its page would.
    fn note(&self, words: &str) {
        let doc = self.notebook_open();
        let before = doc.transact().state_vector();
        let notes = doc.get_or_insert_map("notes");
        notes.insert(&mut doc.transact_mut(), uuid(), words);
        self.notebook.append(&doc.transact().encode_state_as_update_v1(&before), now_ms()).unwrap();
    }

    fn notes(&self) -> Vec<String> {
        let doc = self.notebook_open();
        let notes = doc.get_or_insert_map("notes");
        let txn = doc.transact();
        let mut out: Vec<String> = notes.iter(&txn).map(|(_, value)| value.to_string(&txn)).collect();
        out.sort();
        out
    }

    // ---- the library ----

    fn lib(&self) -> MutexGuard<'_, Library> {
        self.library.lock().unwrap()
    }

    fn add(&self, source: &str) -> Entry {
        self.lib().add(&draft_from_source(source).unwrap()).unwrap()
    }

    /// A file on this device's disk, outside the library, to be taken in.
    fn file(&self, name: &str, bytes: &[u8]) -> PathBuf {
        let path = self.tmp.path().join(name);
        std::fs::write(&path, bytes).unwrap();
        path
    }

    /// Gives a reference a file, as the pane of a reference does. Its hash.
    fn attach(&self, id: &str, name: &str, bytes: &[u8]) -> String {
        let path = self.file(name, bytes);
        self.lib().attach(id, &path).unwrap();
        attachments::hash_bytes(bytes)
    }

    /// Takes a file into the library alone, of no reference. Its hash.
    fn take_in(&self, name: &str, bytes: &[u8]) -> String {
        let path = self.file(name, bytes);
        let dir = self.lib().dir().to_owned();
        let (taken, problems) = store_paths(&dir, &[path], false, &mut |_, _, _| {}, &Default::default());
        assert!(problems.is_empty(), "{problems:?}");
        self.lib().enter_taken(&taken, None).unwrap();
        attachments::hash_bytes(bytes)
    }

    /// Takes a picture as one pasted into a note is taken: a file the notes hold alone. Its hash.
    fn take_picture(&self, name: &str, bytes: &[u8]) -> String {
        self.lib().notebook_take_image(name, bytes).unwrap().hash
    }

    /// What the store here holds of a file, where it holds it.
    fn bytes(&self, hash: &str) -> Option<Vec<u8>> {
        let path = self.lib().stored_path(hash)?;
        Some(std::fs::read(path).unwrap())
    }

    /// The library as it reads alike on every device that holds the same:
    /// every reference with its fields in order of their names and its files
    /// by their hashes, every collection, every record but where its file
    /// lies on this disk, every folder of the files.
    fn library_as_said(&self) -> Vec<String> {
        let lib = self.lib();
        let mut out = Vec::new();
        for e in lib.entries() {
            let mut fields: Vec<(String, String)> = e.fields.iter().filter(|(n, _)| n != "file").cloned().collect();
            fields.sort();
            let files: Vec<String> =
                e.attachments().iter().filter_map(|p| attachments::hash_of_path(p).map(str::to_owned)).collect();
            out.push(format!(
                "reference {} {} {} {fields:?} {} {} {:?} {:?} {files:?}",
                e.id, e.key, e.entry_type, e.added, e.modified, e.merged, e.zotero
            ));
        }
        for c in &lib.collections.list {
            out.push(format!("collection {} {} {:?} {:?} {}", c.id, c.name, c.parent, c.entries, c.created));
        }
        for r in lib.files.files() {
            out.push(format!(
                "file {} {} {:?} {:?} {} {:?} {:?} {} {:?} {:?} {:?}",
                r.hash,
                r.name,
                r.folder,
                // A folder is of the computer the file was fetched on, and stays there.
                r.origin.as_ref().filter(|origin| origin.contains("://")),
                r.added,
                r.width,
                r.height,
                r.alt,
                r.made_from,
                r.bookmarks,
                r.notebook
            ));
        }
        for f in lib.files.folders() {
            out.push(format!("folder {} {} {:?} {}", f.id, f.name, f.parent, f.order));
        }
        out.sort();
        out
    }

    // ---- the home, asked of the server and as it is kept here ----

    /// The home this device is in, as the engine reaches it, handed to `ask`.
    fn asked<T>(&self, ask: impl FnOnce(&Home) -> T) -> T {
        let (joined, token) = Kept::new(&self.data).joined().unwrap().expect("the device is in a home");
        let client = Client::new();
        let home = Home::new(&client, &joined.server, &joined.home, &token).unwrap();
        ask(&home)
    }

    /// The documents the home keeps, as the server lists them: each by its
    /// kind and id, with its digest.
    fn listed(&self) -> BTreeMap<String, String> {
        self.asked(|home| match home.list(None).unwrap() {
            Listing::Docs { docs, .. } => {
                docs.into_iter().map(|doc| (format!("{}/{}", doc.kind, doc.id), doc.digest)).collect()
            }
            Listing::Same => panic!("the home lists its documents"),
        })
    }

    /// The inbox on its disk: what it collected, or what it took in.
    fn inbox(&self) -> Inbox {
        Inbox::new(&self.data)
    }

    /// Something shared on it: words, and a picture where one is given. Its id.
    fn collect(&self, words: &str, picture: Option<&[u8]>) -> String {
        let thing: Collected = serde_json::from_value(json!({ "kind": "shared", "text": words })).unwrap();
        self.inbox().put(&thing, picture).unwrap()
    }

    /// Sends what lies in its inbox as the app that collects sent it before
    /// it held the Inbox: each thing written into the inbox of the home, as
    /// collected on `name`, and its files sent; a thing withdrawn taken out.
    /// With no round of this version, which would make documents of them.
    fn send_as_before(&self, name: &str) {
        let inbox = self.inbox();
        let doc = self.maps_of_the_home("home");
        let before = doc.vector();
        let (written, withdrawn) = collected::enter(&doc, &inbox, name).unwrap();
        let change = doc.beyond(Some(&before)).unwrap();
        self.asked(|home| home.exchange("home", "the", None, None, &[change.as_slice()], sync::FORM, false).unwrap());
        for id in &written {
            inbox.mark(id, Mark::Entered).unwrap();
        }
        self.asked(|home| collected::send(home, &inbox, true, &withdrawn).unwrap());
    }

    /// A thing of its inbox: its words, and its picture where it has one.
    fn thing(&self, id: &str) -> Option<(String, Option<Vec<u8>>)> {
        self.inbox().read(id).ok().map(|(thing, picture)| (thing.text, picture))
    }

    /// The files the home holds, by their hashes.
    fn home_files(&self) -> Vec<String> {
        self.asked(|home| home.files().unwrap().0.into_iter().map(|f| f.hash).collect())
    }

    /// A document of maps as the server holds it, by its kind (`home`,
    /// `library`): all of it asked for, and nothing sent.
    fn maps_of_the_home(&self, kind: &str) -> HomeDoc {
        self.asked(|home| {
            let answer = home.exchange(kind, "the", None, None, &[], sync::FORM, true).unwrap();
            HomeDoc::load(Some(&answer.news)).unwrap()
        })
    }

    /// Says in a document of maps of the home (`home`, `library`) that it
    /// is of the form `form`, and sets one more name of one of its maps, as
    /// a later version of the application does that keeps it otherwise:
    /// written into the server's document by hand.
    fn raise_form_of_maps(&self, kind: &str, form: u32, map: &str, name: &str, value: &str) {
        let doc = self.maps_of_the_home(kind);
        let before = doc.vector();
        doc.put("meta", "form", Some(&form.to_string()));
        doc.put(map, name, Some(value));
        let change = doc.beyond(Some(&before)).unwrap();
        self.asked(|home| home.exchange(kind, "the", None, None, &[change.as_slice()], sync::FORM, false).unwrap());
    }

    /// That the synchronization has stopped on this device for a later
    /// form: asked as the thread asks, it says so in the owner's words, and
    /// that nothing waits. The device looks for its home where nothing
    /// answers while it is asked: one that asked the server anything would
    /// say that the server is not reached.
    fn is_stopped(&self) {
        let nowhere = {
            let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
            format!("http://{}", listener.local_addr().unwrap())
        };
        let server = self.looks_at(&nowhere);
        for hurried in [true, false] {
            self.sync.once(hurried);
            let status = self.sync.status();
            assert_eq!(status.state, State::Outdated, "{:?}", status.problem);
            assert_eq!(status.problem.as_deref(), Some("Update is needed for synchronization."));
            assert!(status.on && !status.waiting);
        }
        self.looks_at(&server);
        assert!(sync::notebook_refused(&self.data), "a device that is stopped sweeps no file out of its store");
    }

    /// The home document as this device keeps it.
    fn home_kept(&self) -> HomeDoc {
        HomeDoc::load(Kept::new(&self.data).doc("home").unwrap().as_deref()).unwrap()
    }

    /// Has the device look for its home at another address from its next
    /// round on, by what it keeps of the home, written by hand. The address
    /// it looked at before.
    fn looks_at(&self, server: &str) -> String {
        let path = self.data.sync().join("sync.json");
        let mut joined: Value = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
        let before = joined["server"].as_str().expect("the device is in a home").to_owned();
        joined["server"] = json!(server);
        std::fs::write(&path, serde_json::to_string_pretty(&joined).unwrap()).unwrap();
        before
    }
}

/// The names of what lies in a folder, in their order; none where there is no such folder.
fn names_in(dir: &Path) -> Vec<String> {
    let Ok(entries) = std::fs::read_dir(dir) else { return Vec::new() };
    let mut out: Vec<String> = entries.flatten().map(|e| e.file_name().to_string_lossy().into_owned()).collect();
    out.sort();
    out
}

/// A name that no other has, of the letters an id may have.
fn uuid() -> String {
    static NEXT: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(1);
    format!("n-{}-{}", now_ms(), NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed))
}

/// Runs `work` with a server that is taken down after it: its address, and
/// the folder it keeps its data in. What the engine asks waits for its
/// answers, so it is done on a thread for such work.
async fn with_server<T: Send + 'static>(work: impl FnOnce(String, PathBuf) -> T + Send + 'static) -> T {
    let tmp = tempfile::tempdir().unwrap();
    let kept = tmp.path().join("server");
    let server = Server::open(Config::new(&kept)).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    let (stop, stopped) = oneshot::channel::<()>();
    let serving = tokio::spawn(serve(server, listener, async {
        let _ = stopped.await;
    }));
    let done = tokio::task::spawn_blocking(move || work(address, kept)).await.expect("the work was done");
    let _ = stop.send(());
    tokio::time::timeout(Duration::from_secs(10), serving).await.expect("the server stops").unwrap().unwrap();
    done
}

/// Rounds of each in turn, as many as it takes what one wrote to reach the
/// others and what they then say of it to come back.
fn settle(devices: &[&Device]) {
    for _ in 0..2 {
        for device in devices {
            device.round();
        }
    }
}

/// A device enters the home another is in, by a code made there.
fn join(device: &Device, home: &Device, address: &str, name: &str) {
    assert!(device.sync.join(address, &home.sync.code().unwrap().code, name).unwrap().on);
}

/// A computer and the app that collects, of one writer: the computer makes
/// the home, the app enters it by a code, and each has made its first round.
fn a_computer_and_a_phone(address: &str) -> (Device, Device) {
    let (computer, phone) = (Device::computer(), Device::collector());
    assert!(computer.sync.start(address, "The desk", None).unwrap().on);
    computer.round();
    join(&phone, &computer, address, "The phone");
    phone.round();
    (computer, phone)
}

/// What the computer of `desk` holds, by its ids and hashes.
struct Desk {
    project: String,
    folder: String,
    reference: String,
    /// The file the reference has.
    scan: String,
    /// The file of the library alone.
    letter: String,
}

const WORDS: &str = "Sing, goddess";
const STYLE: (&str, &str) = ("my-style.csl", "<style>mine</style>");
const SCAN: &[u8] = b"%PDF the scan of a book";
const LETTER: &[u8] = b"Dear Albert";

/// A computer that makes a home and holds something of every kind a home
/// keeps: a project in a folder, a favourite; a setting changed; a style of
/// its own; a reference with a file; a file of the library alone. It has
/// made its first round.
fn desk(address: &str) -> (Device, Desk) {
    let computer = Device::computer();
    assert!(computer.sync.start(address, "The desk", None).unwrap().on);
    let folder = computer.projects.folder_create("Drafts", None).unwrap().id;
    let project = computer.project("The Iliad", WORDS);
    computer.projects.move_to_folder(&project, Some(&folder)).unwrap();
    computer.projects.set_favourite(&project, true).unwrap();
    computer.set("theme", json!("dark"));
    computer.style(STYLE.0, STYLE.1);
    let nagy = computer.add("@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}");
    let scan = computer.attach(&nagy.id, "scan.pdf", SCAN);
    let letter = computer.take_in("letter.txt", LETTER);
    computer.round();
    (computer, Desk { project, folder, reference: nagy.id, scan, letter })
}

/// What a later version of the application than this one knows: one more form of the texts.
fn later_texts() -> Knows {
    Knows { version: "later".into(), texts: sync::FORM + 1, ..Knows::default() }
}

/// That a round ended because it met a later form, and stopped the synchronization.
fn stops(device: &Device) {
    let error = device.sync.round().expect_err("the round ends where it meets the later form");
    assert!(matches!(error, Error::Refused { kind: "later", .. }), "{error}");
    device.is_stopped();
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_computer_that_meets_a_project_in_a_later_form_stops_as_a_whole_and_goes_on_when_it_is_updated() {
    with_server(|address, _| {
        let (desk, laptop) = (Device::later_computer(later_texts()), Device::computer());
        assert!(desk.sync.start(&address, "The desk", None).unwrap().on);
        desk.round();
        join(&laptop, &desk, &address, "The laptop");
        laptop.round();
        let iliad = desk.project("The Iliad", WORDS);
        let odyssey = laptop.project("The Odyssey", "Tell me, Muse");
        settle(&[&desk, &laptop]);
        assert!(laptop.has(&iliad) && desk.has(&odyssey));

        // The later version puts something of its form into a text of the first project.
        desk.write_in_form(&iliad, sync::FORM + 1, "Of a later form. ");
        desk.round();

        // On the laptop meanwhile: words in both projects, a note, a reference with a file, a setting.
        laptop.write(&iliad, 0, "Written on the old laptop. ");
        laptop.write(&odyssey, 0, "And here. ");
        laptop.note("from the laptop");
        let work = laptop.add("@book{w, title={A Work}}");
        let scan = laptop.attach(&work.id, "scan.pdf", SCAN);
        laptop.set("theme", json!("dark"));
        stops(&laptop);

        // What the round exchanged before it met the later form stands: the
        // home document comes before the projects. What comes after them
        // was not sent, and nothing went into the project of the later form.
        desk.round();
        assert_eq!(desk.settings().get("theme"), Some(&json!("dark")), "exchanged before the later form was met");
        assert!(desk.notes().is_empty(), "the note was not sent");
        assert!(desk.lib().get(&work.id).is_none() && !desk.home_files().contains(&scan), "nor the library");
        assert!(!desk.text(&iliad).contains("old laptop"), "nothing was written into the project of a later form");
        assert!(!laptop.text(&iliad).contains("later form"), "and nothing of it was taken");
        // What the laptop holds is as it was written, and goes on being written.
        assert!(laptop.text(&iliad).starts_with("Written on the old laptop. "));
        assert_eq!(laptop.bytes(&scan).as_deref(), Some(SCAN));
        laptop.note("and one more");
        let listed = desk.listed();
        laptop.is_stopped();
        for _ in 0..2 {
            assert!(laptop.sync.round().is_err());
        }
        assert_eq!(laptop.listed(), listed, "nothing more is sent");

        // The application is updated on the laptop: it goes on with everything.
        let laptop = laptop.started_again(later_texts());
        settle(&[&laptop, &desk]);
        assert_eq!(laptop.text(&iliad), desk.text(&iliad));
        assert!(desk.text(&iliad).contains("Written on the old laptop. ") && desk.text(&iliad).contains("later form"));
        assert!(desk.text(&odyssey).starts_with("And here. "));
        assert_eq!(desk.notes(), vec!["and one more".to_owned(), "from the laptop".to_owned()]);
        assert_eq!(desk.bytes(&scan).as_deref(), Some(SCAN));
        assert_eq!(desk.library_as_said(), laptop.library_as_said());
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_computer_that_meets_the_librarys_document_in_a_later_form_stops_and_keeps_nothing_of_it() {
    with_server(|address, _| {
        let (desk, laptop) = (Device::computer(), Device::computer());
        assert!(desk.sync.start(&address, "The desk", None).unwrap().on);
        desk.round();
        join(&laptop, &desk, &address, "The laptop");
        laptop.round();
        let nagy = desk.add("@book{nagy1979, title={The Best of the Achaeans}}");
        settle(&[&desk, &laptop]);
        assert!(laptop.lib().get(&nagy.id).is_some());

        // The application is updated on the desk to a version that keeps
        // the library's document otherwise: the document says its form,
        // and something this version does not know is written in it.
        let later = Knows { version: "later".into(), library: LIBRARY_FORM + 1, ..Knows::default() };
        let desk = desk.started_again(later.clone());
        desk.raise_form_of_maps("library", LIBRARY_FORM + 1, "later", "thing", "of a later form");
        let singer = desk.add("@book{lord1960, title={The Singer of Tales}}");
        desk.round();
        let listed = desk.listed();

        // The laptop, with a reference added meanwhile.
        let parry = laptop.add("@book{parry1971, title={The Making of Homeric Verse}}");
        stops(&laptop);
        assert_eq!(laptop.listed(), listed, "nothing of the laptop's was sent into the later document");
        // Nothing of the later document is kept here, or written to the library.
        let kept = HomeDoc::load(Kept::new(&laptop.data).doc("library").unwrap().as_deref()).unwrap();
        assert_eq!((kept.form(), kept.get("later", "thing")), (LIBRARY_FORM, None));
        assert!(laptop.lib().get(&singer.id).is_none(), "what it says is not written to the library here");
        assert!(laptop.lib().get(&parry.id).is_some() && laptop.lib().get(&nagy.id).is_some(), "which is as it was");

        // Updated, it goes on.
        let laptop = laptop.started_again(later);
        settle(&[&laptop, &desk]);
        assert!(desk.lib().get(&parry.id).is_some() && laptop.lib().get(&singer.id).is_some());
        assert_eq!(desk.library_as_said(), laptop.library_as_said());
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_computer_whose_kept_document_of_the_library_is_of_a_later_form_stops_before_it_touches_the_files() {
    with_server(|address, _| {
        let desk = Device::computer();
        assert!(desk.sync.start(&address, "The desk", None).unwrap().on);
        let scan = desk.take_in("scan.pdf", SCAN);
        settle(&[&desk]);
        assert!(desk.home_files().contains(&scan));

        // The application was a later version here for a while, and is this
        // one again. The later one kept the library's document otherwise:
        // the document says its form, and the record of the file is not
        // where this version reads it. Nothing has changed on the server
        // or in the library's files since, so this version asks for nothing
        // of the document; but its first round looks at the files.
        let kept = Kept::new(&desk.data);
        let doc = HomeDoc::load(kept.doc("library").unwrap().as_deref()).unwrap();
        doc.put("meta", "form", Some(&(LIBRARY_FORM + 1).to_string()));
        let of_the_file: Vec<String> = doc.map("files").into_keys().filter(|name| name.starts_with(&scan)).collect();
        assert!(!of_the_file.is_empty());
        for name in of_the_file {
            doc.put("files", &name, None);
        }
        kept.keep_doc("library", &doc.whole()).unwrap();
        let desk = desk.started_again(Knows::default());

        stops(&desk);
        assert!(desk.home_files().contains(&scan), "the file is not taken off the server by a record read wrongly");
        assert_eq!(desk.bytes(&scan).as_deref(), Some(SCAN));
    })
    .await;
}

/// Writes a name into the home document as the device keeps it, by hand,
/// or takes it out, in a map no store reads; with `marked`, the document
/// is marked as holding something unsent, as the engine marks it.
fn write_into_the_kept_home_document(device: &Device, value: Option<&str>, marked: bool) {
    let kept = Kept::new(&device.data);
    let doc = HomeDoc::load(kept.doc("home").unwrap().as_deref()).unwrap();
    assert!(doc.put("by-hand", "name", value));
    kept.keep_doc("home", &doc.whole()).unwrap();
    if marked {
        kept.mark_unsent("home", true).unwrap();
    }
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_name_taken_out_of_the_home_document_goes_with_its_next_exchange_though_nothing_marked_it_unsent() {
    with_server(|address, _| {
        let (desk, laptop) = (Device::computer(), Device::computer());
        assert!(desk.sync.start(&address, "The desk", None).unwrap().on);
        desk.round();
        join(&laptop, &desk, &address, "The laptop");
        settle(&[&laptop, &desk]);
        let said = |device: &Device| device.maps_of_the_home("home").get("by-hand", "name");

        // A name is written into the home document on the laptop, and sent.
        write_into_the_kept_home_document(&laptop, Some("value"), true);
        let laptop = laptop.started_again(Knows::default());
        laptop.round();
        assert_eq!(said(&laptop).as_deref(), Some("value"));

        // It is taken out, and the document kept; the application ends
        // before it has marked the document as holding something unsent.
        // A name taken out shows in no state vector either.
        write_into_the_kept_home_document(&laptop, None, false);
        let laptop = laptop.started_again(Knows::default());
        // The desk changes something, and the laptop exchanges the document for that.
        desk.set("theme", json!("dark"));
        desk.round();
        laptop.round();
        assert_eq!(laptop.settings().get("theme"), Some(&json!("dark")));
        assert_eq!(said(&laptop), None, "what the document here held beyond the server's went with the exchange");
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_computer_never_learns_of_deletion_from_what_a_device_that_collects_lacks() {
    with_server(|address, _| {
        let (first, desk) = desk(&address);
        let phone = Device::collector();
        join(&phone, &first, &address, "The phone");
        settle(&[&first, &phone]);
        settle(&[&first, &phone]);
        let second = Device::computer();
        join(&second, &first, &address, "The laptop");
        settle(&[&first, &phone, &second]);

        for computer in [&first, &second] {
            assert!(computer.has(&desk.project), "the project is on both computers");
            assert!(!computer.in_trash(&desk.project), "and not in the trash");
            assert_eq!(computer.text(&desk.project), WORDS);
            assert_eq!(computer.projects.info(&desk.project).unwrap().folder.as_deref(), Some(desk.folder.as_str()));
            let folders = computer.projects.folders().unwrap();
            // Beside the Inbox, which every computer has by itself.
            let made: Vec<_> = folders.iter().filter(|f| f.id != "inbox").map(|f| f.name.as_str()).collect();
            assert_eq!(made, ["Drafts"], "the folder");
            assert_eq!(computer.projects.favourites().unwrap(), vec![desk.project.clone()]);
            assert_eq!(computer.settings()["theme"], json!("dark"), "the setting");
            assert_eq!(std::fs::read_to_string(computer.data.styles().join(STYLE.0)).unwrap(), STYLE.1, "the style");
            assert_eq!(computer.bytes(&desk.scan).as_deref(), Some(SCAN), "the file of the reference, byte for byte");
            assert_eq!(computer.bytes(&desk.letter).as_deref(), Some(LETTER), "and the file of the library alone");
            let lib = computer.lib();
            let named = lib.get(&desk.reference).expect("the reference").attachments();
            let files: Vec<&str> = named.iter().filter_map(|p| attachments::hash_of_path(p)).collect();
            assert_eq!(files, [desk.scan.as_str()], "which the reference names");
        }
        assert_eq!(first.library_as_said(), second.library_as_said());

        assert!(first.listed().contains_key(&format!("project/{}", desk.project)), "the server lists the project");
        let files = first.home_files();
        assert!(files.contains(&desk.scan) && files.contains(&desk.letter), "and holds both files");
        assert!(first.home_kept().map("gone").is_empty(), "nothing was said to be gone");
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn nothing_of_a_collecting_devices_own_projects_settings_or_styles_reaches_the_home() {
    with_server(|address, _| {
        let computer = Device::computer();
        assert!(computer.sync.start(&address, "The desk", None).unwrap().on);
        computer.set("theme", json!("dark"));
        computer.round();
        let phone = Device::collector();
        join(&phone, &computer, &address, "The phone");
        settle(&[&phone, &computer]);
        let before = computer.listed();
        assert!(before.contains_key("home/the"));

        // Put into the phone's folder by hand: what a phone has no way to make.
        let own = phone.project("Made on a phone", "never sent");
        phone.set("theme", json!("sepia"));
        phone.style("a-phones.csl", "<style>a phone's</style>");
        for _ in 0..3 {
            phone.round();
        }
        let after = computer.listed();
        assert!(!after.contains_key(&format!("project/{own}")), "the server lists no such project");
        assert_eq!(after["home/the"], before["home/the"], "and the home document is what it was");
        assert_eq!(after, before, "as is all the home keeps");
        assert!(!phone.data.sync().join("home.unsent").exists());

        // The computer learns nothing of them, and the phone keeps them as they are.
        computer.round();
        assert!(!computer.has(&own));
        assert_eq!(computer.settings()["theme"], json!("dark"));
        assert!(computer.styles().is_empty());
        assert_eq!(computer.listed(), before);
        phone.round();
        assert_eq!(phone.text(&own), "never sent");
        assert_eq!(phone.settings()["theme"], json!("sepia"));
        assert_eq!(phone.styles(), ["a-phones.csl"]);
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_phone_takes_no_document_off_the_server_and_says_none_gone_that_lies_outside_the_inbox() {
    with_server(|address, _| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let in_the_trash = computer.project("Left in the trash", WORDS);
        let brought_back = computer.project("Brought back from the trash", WORDS);
        let removed = computer.project("Removed from the trash", WORDS);
        let all = [&in_the_trash, &brought_back, &removed];
        settle(&[&computer, &phone]);
        assert!(phone.projects.list().unwrap().is_empty(), "a phone fetches none of them: they lie outside the Inbox");

        // Put into the phone's folder by hand: the computer's projects, each
        // as a computer of the home holds it. Then, by the core's own calls,
        // one goes to the trash; one goes there and is brought back; and one
        // goes there and is removed from it for good.
        for id in all {
            phone.put_project_of(&computer, id);
        }
        let before = phone.listed();
        phone.projects.delete(&in_the_trash).unwrap();
        phone.projects.delete(&brought_back).unwrap();
        let back = phone.projects.restore(&phone.trashed(&brought_back).expect("it is in the trash")).unwrap();
        assert_eq!(back.id, brought_back, "under its own id");
        phone.projects.delete(&removed).unwrap();
        phone.projects.purge(&phone.trashed(&removed).expect("it is in the trash")).unwrap();
        for _ in 0..3 {
            phone.round();
        }

        let listed = phone.listed();
        for id in all {
            assert!(listed.contains_key(&format!("project/{id}")), "the server lists every project the computer made");
        }
        assert_eq!(listed, before, "each as it was, and the home document as it was");
        assert!(phone.maps_of_the_home("home").map("gone").is_empty(), "no project is said to be gone");

        // The computer holds them all as it did; the phone none, which lie outside its Inbox.
        for _ in 0..2 {
            computer.round();
        }
        for id in all {
            assert!(computer.has(id) && !computer.in_trash(id), "none went to the computer's trash");
            assert_eq!(computer.text(id), WORDS);
            assert!(!phone.has(id) && !phone.in_trash(id), "and none is left on the phone");
        }
        assert!(computer.home_kept().map("gone").is_empty());
        assert_eq!(computer.listed(), before);
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_picture_that_became_the_librarys_is_not_taken_out_of_its_lists_by_a_device_whose_notes_held_it_alone() {
    with_server(|address, _| {
        // Two computers suffice.
        let (a, b) = (Device::computer(), Device::computer());
        assert!(a.sync.start(&address, "The desk", None).unwrap().on);
        a.round();
        join(&b, &a, &address, "The laptop");
        // A picture pasted into a note: on both the notebook holds it alone, and both have said that their notes hold it.
        let picture = a.take_picture("pasted", &PNG);
        a.note("with a picture");
        a.notebook.say_held(std::slice::from_ref(&picture)).unwrap();
        settle(&[&a, &b]);
        b.notebook.say_held(std::slice::from_ref(&picture)).unwrap();
        for device in [&a, &b] {
            assert_eq!(device.bytes(&picture).as_deref(), Some(&PNG[..]));
            assert_eq!(device.lib().files.get(&picture).expect("its record").notebook, Some(Held::Only));
        }

        // On the second the note goes into a document, and the picture is
        // the library's too. Then the note is deleted there, and the sweep
        // of its next start leaves the picture to the library alone.
        b.lib().to_library(&picture, None).unwrap();
        assert_eq!(b.lib().files.get(&picture).unwrap().notebook, Some(Held::Also));
        b.notebook.say_held(&[]).unwrap();
        assert_eq!(b.lib().notebook_sweep(&HashSet::new()).unwrap(), 0);
        assert_eq!(b.lib().files.get(&picture).unwrap().notebook, None);
        b.round();

        // The first was not running meanwhile, and starts with what its
        // notes held when it last said so: the picture, held alone.
        settle(&[&a, &b]);
        // The second's next sweep, its notes holding nothing.
        assert_eq!(
            b.lib().notebook_sweep(&HashSet::new()).unwrap(),
            0,
            "the picture is the library's: no sweep takes it"
        );
        b.round();
        assert_eq!(b.bytes(&picture).as_deref(), Some(&PNG[..]), "it is on the second still");
        assert!(b.home_files().contains(&picture), "and on the server");
        for _ in 0..2 {
            settle(&[&a, &b]);
        }
        for device in [&a, &b] {
            assert_eq!(device.bytes(&picture).as_deref(), Some(&PNG[..]), "the picture is on both");
            let lib = device.lib();
            assert!(lib.files.get(&picture).expect("with its record").own(), "which is the library's own");
            assert!(lib.file_views().iter().any(|file| file.hash == picture), "among its files");
        }
        assert!(a.home_files().contains(&picture), "and the server holds it");

        // When the first has learnt that its notes hold the picture no more, it is the library's alone on both.
        a.notebook.say_held(&[]).unwrap();
        assert_eq!(a.lib().notebook_sweep(&HashSet::new()).unwrap(), 0);
        assert_eq!(b.lib().notebook_sweep(&HashSet::new()).unwrap(), 0);
        for _ in 0..2 {
            settle(&[&a, &b]);
        }
        for device in [&a, &b] {
            assert_eq!(device.lib().files.get(&picture).expect("its record").notebook, None);
            assert_eq!(device.bytes(&picture).as_deref(), Some(&PNG[..]));
        }
    })
    .await;
}

/// A picture of four points by three, in one colour.
const PNG: [u8; 73] = [
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 4, 0, 0, 0, 3, 8, 2, 0, 0, 0, 59, 150, 57,
    145, 0, 0, 0, 16, 73, 68, 65, 84, 120, 218, 99, 56, 17, 160, 1, 71, 12, 56, 57, 0, 44, 54, 15, 1, 74, 169, 232,
    210, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
];

// ---- the inbox of the home (stage 6 of `docs/plans/a-general-writing-program.md`) ----

/// A picture, as a phone's camera would give one.
const PICTURE: &[u8] = b"\x89PNG a photograph";

/// The hash a file is kept under on the server.
fn hash(bytes: &[u8]) -> String {
    use sha2::Digest;
    sync::hex(&sha2::Sha256::digest(bytes))
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_thing_collected_is_taken_in_by_a_computer_once_with_its_picture_and_its_file_leaves_the_server() {
    with_server(|address, _| {
        let (computer, collector) = a_computer_and_a_phone(&address);
        let id = collector.collect("An owl on the roof", Some(PICTURE));
        collector.send_as_before("The phone");
        assert!(collector.inbox().marked(&id, Mark::Sent), "sent, and kept on the device");
        assert!(collector.home_files().contains(&hash(PICTURE)), "its picture is on the server");
        assert!(collector.maps_of_the_home("home").get(INBOX, &id).is_some(), "and the thing in the inbox of the home");
        assert_eq!(computer.thing(&id), None);

        computer.round();
        assert_eq!(
            computer.thing(&id),
            Some(("An owl on the roof".to_owned(), Some(PICTURE.to_vec()))),
            "the thing is in the computer's inbox, under its own id, its picture byte for byte"
        );
        assert_eq!(computer.maps_of_the_home("home").get(INBOX, &id), None, "and out of the inbox of the home");
        assert!(!computer.home_files().contains(&hash(PICTURE)), "its picture is taken off the server");
        // Taken once: the page takes it out of the inbox, and nothing brings it back.
        computer.inbox().remove(&id).unwrap();
        collector.send_as_before("The phone");
        computer.round();
        assert_eq!(computer.thing(&id), None);
        assert!(collector.inbox().marked(&id, Mark::Sent), "the device keeps what it sent");
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_thing_whose_picture_is_not_on_the_server_waits_and_nothing_of_it_is_taken_off_meanwhile() {
    with_server(|address, _| {
        let (computer, collector) = a_computer_and_a_phone(&address);
        let id = collector.collect("A heron", Some(PICTURE));
        let words = collector.collect("Words alone", None);
        collector.send_as_before("The phone");
        // The picture is not there, as where the device lost its network after the thing was written in.
        collector.asked(|home| home.delete_file(&hash(PICTURE)).unwrap());
        computer.round();
        assert_eq!(computer.thing(&id), None, "it waits");
        assert!(computer.maps_of_the_home("home").get(INBOX, &id).is_some(), "in the inbox of the home");
        assert!(computer.thing(&words).is_some(), "what has all it holds is taken in all the same");
        // The picture comes, and the thing with it.
        collector.asked(|home| home.send_file(&hash(PICTURE), &collector.file("picture", PICTURE)).unwrap());
        computer.round();
        assert_eq!(computer.thing(&id).and_then(|(_, picture)| picture).as_deref(), Some(PICTURE));
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn of_two_computers_the_first_takes_a_thing_in_and_the_second_does_not() {
    with_server(|address, _| {
        let (desk, collector) = a_computer_and_a_phone(&address);
        let laptop = Device::computer();
        join(&laptop, &desk, &address, "The laptop");
        laptop.round();
        let id = collector.collect("A kestrel", Some(PICTURE));
        collector.send_as_before("The phone");
        desk.round();
        laptop.round();
        assert!(desk.thing(&id).is_some());
        assert_eq!(laptop.thing(&id), None, "taken in once");
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_thing_withdrawn_on_the_device_after_it_was_written_in_is_taken_out_of_the_home() {
    with_server(|address, _| {
        let (computer, collector) = a_computer_and_a_phone(&address);
        let id = collector.collect("Not this one", None);
        collector.send_as_before("The phone");
        collector.inbox().mark(&id, Mark::Withdrawn).unwrap();
        collector.send_as_before("The phone");
        assert_eq!(collector.thing(&id), None, "gone from the device");
        assert_eq!(collector.maps_of_the_home("home").get(INBOX, &id), None, "and from the home");
        computer.round();
        assert_eq!(computer.thing(&id), None);
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_home_is_raised_to_the_form_of_its_inbox_and_a_computer_of_the_earlier_form_stops() {
    with_server(|address, _| {
        let earlier = Knows { version: "earlier".into(), home: HOME_FORM - 1, ..Knows::default() };
        let (desk, collector) = a_computer_and_a_phone(&address);
        assert_eq!(desk.maps_of_the_home("home").form(), HOME_FORM, "raised by a device of this version");
        let old = Device::later_computer(earlier);
        join(&old, &desk, &address, "The old laptop");
        stops(&old);
        collector.collect("Still sent", None);
        collector.round();
        desk.round();
    })
    .await;
}
