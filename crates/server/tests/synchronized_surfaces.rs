//! The surfaces of a writer kept the same on their computers through a home
//! on the server (the plan `docs/plans/the-inbox-and-surfaces.md`, stage 2),
//! tried as `synchronization.rs` tries the projects: the application's own
//! engine on each computer, and the server between them, over HTTP.
//!
//! A computer here is a folder of data with the stores the application
//! opens in it. What the interface would write into a surface is written by
//! hand, as elements of a map; a round of the engine is made by calling it.

use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use glaukopis_core::library::Library;
use glaukopis_core::notebook::Notebook;
use glaukopis_core::paths::DataDir;
use glaukopis_core::projects::Projects;
use glaukopis_core::projects::history::now_ms;
use glaukopis_core::projects::whole;
use glaukopis_core::surfaces::Surfaces;
use glaukopis_core::sync::{self, Hears, Sync, Takes};
use glaukopis_server::{Config, Server, serve};
use tokio::sync::oneshot;
use yrs::updates::decoder::Decode;
use yrs::{Doc, Map as _, ReadTxn, Transact, Update};

/// The surfaces another computer wrote into, with what it wrote.
type Heard = Arc<Mutex<Vec<(String, Vec<u8>)>>>;

struct Computer {
    _tmp: tempfile::TempDir,
    data: DataDir,
    surfaces: Surfaces,
    sync: Sync,
    heard: Heard,
    /// The projects written in apart, as the engine told them.
    apart: Arc<Mutex<Vec<String>>>,
}

impl Computer {
    fn new() -> Computer {
        Self::that_takes(Takes::Everything)
    }

    /// A device whose role takes `takes` of its home: everything on a computer, nothing on the app that collects.
    fn that_takes(takes: Takes) -> Computer {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let heard = Heard::default();
        let apart = Arc::new(Mutex::new(Vec::new()));
        let (of_surfaces, of_apart) = (heard.clone(), apart.clone());
        let hears =
            Hears { apart: Box::new(move |id, _| of_apart.lock().unwrap().push(id.to_owned())), ..Hears::default() };
        let sync = Sync::new(
            &data,
            Projects::new(&data),
            Arc::new(Notebook::new(&data)),
            Arc::new(Mutex::new(Library::open(&data).unwrap())),
            takes,
            hears,
        )
        .with_surfaces(move |id, update| of_surfaces.lock().unwrap().push((id.to_owned(), update.to_vec())));
        Computer { _tmp: tmp, surfaces: Surfaces::new(&data), data, sync, heard, apart }
    }

    /// A round, in which nothing is to go wrong.
    fn round(&self) {
        let problems = self.sync.round().expect("the round is made");
        assert!(problems.is_empty(), "{problems:?}");
    }

    /// The document of a surface as a window that opens it would hold it.
    fn open(&self, id: &str) -> Doc {
        let doc = Doc::new();
        if let Some(whole) = whole::read(&self.surfaces.kept().dir(id).unwrap()).unwrap() {
            doc.transact_mut().apply_update(Update::decode_v1(&whole).unwrap()).unwrap();
        }
        doc
    }

    /// Lays a thing on a surface, as its page would: the change goes to the log.
    fn lay(&self, id: &str, thing: &str) {
        let doc = self.open(id);
        let before = doc.transact().state_vector();
        doc.get_or_insert_map("nodes").insert(&mut doc.transact_mut(), thing, thing);
        let change = doc.transact().encode_state_as_update_v1(&before);
        self.surfaces.append_change(id, &change, true, now_ms()).unwrap();
    }

    /// What lies on a surface, sorted.
    fn lying(&self, id: &str) -> Vec<String> {
        let doc = self.open(id);
        let nodes = doc.get_or_insert_map("nodes");
        let txn = doc.transact();
        let mut out: Vec<String> = nodes.keys(&txn).map(str::to_owned).collect();
        out.sort();
        out
    }

    /// A surface with a thing on it.
    fn surface(&self, name: &str, thing: &str) -> String {
        let id = self.surfaces.create(name).unwrap().id;
        self.lay(&id, thing);
        id
    }

    /// The names of the surfaces listed.
    fn names(&self) -> Vec<String> {
        self.surfaces.list().unwrap().into_iter().map(|s| s.name).collect()
    }

    fn in_trash(&self, id: &str) -> Option<String> {
        self.surfaces.trash().unwrap().into_iter().find(|(_, info)| info.id == id).map(|(entry, _)| entry)
    }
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

/// Two computers of one writer: the first makes the home, the second enters
/// it by a code, and each has made its first round.
fn two(address: &str) -> (Computer, Computer) {
    let (a, b) = (Computer::new(), Computer::new());
    assert!(a.sync.start(address, "The desk", None).unwrap().on);
    a.round();
    let code = a.sync.code().unwrap().code;
    assert!(b.sync.join(address, &code, "The laptop").unwrap().on);
    b.round();
    (a, b)
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_surface_made_named_and_filled_on_one_computer_is_on_the_other() {
    with_server(|address, _| {
        let a = Computer::new();
        a.sync.start(&address, "The desk", None).unwrap();
        let letters = a.surface("Letters to sort", "a letter");
        a.round();

        // A computer that enters the home has the surface, by its name, with what lies on it.
        let b = Computer::new();
        b.sync.join(&address, &a.sync.code().unwrap().code, "The laptop").unwrap();
        b.round();
        assert_eq!(b.names(), ["Letters to sort"]);
        assert_eq!(b.surfaces.info(&letters).unwrap().id, letters, "under its own id");
        assert_eq!(b.lying(&letters), ["a letter"]);
        // It is a surface there too, and no project: nothing of it stands among the projects, here or in the home.
        for computer in [&a, &b] {
            assert!(Projects::new(&computer.data).list().unwrap().is_empty());
        }
        let (joined, token) = sync::kept::Kept::new(&a.data).joined().unwrap().expect("the first is in the home");
        let client = glaukopis_core::net::Client::new();
        let home = sync::remote::Home::new(&client, &joined.server, &joined.home, &token).unwrap();
        let sync::remote::Listing::Docs { docs, .. } = home.list(None).unwrap() else {
            panic!("the home says what it keeps")
        };
        assert!(
            docs.iter().any(|doc| doc.kind == "surface" && doc.id == letters),
            "the home keeps it as a document of a kind of its own"
        );
        assert!(!docs.iter().any(|doc| doc.kind == "project"));

        // What is laid on it on the second is on the first after a round of each, and handed to its windows.
        b.lay(&letters, "a postcard");
        b.round();
        a.round();
        assert_eq!(a.lying(&letters), ["a letter", "a postcard"]);
        let heard = a.heard.lock().unwrap();
        assert_eq!(heard.len(), 1, "the windows of the first are handed the change");
        assert_eq!(heard[0].0, letters);
        drop(heard);
        // A round in which nothing changed hands over nothing more.
        a.round();
        b.round();
        assert_eq!(a.heard.lock().unwrap().len(), 1);
        assert!(b.heard.lock().unwrap().is_empty(), "what the second wrote itself is not handed back to it");

        // Renamed on one, it has the new name on the other; and a second surface made there comes back.
        a.surfaces.rename(&letters, "Letters, sorted").unwrap();
        let order = b.surface("The order of part two", "a chapter");
        a.round();
        b.round();
        a.round();
        for computer in [&a, &b] {
            assert_eq!(computer.names(), ["Letters, sorted", "The order of part two"]);
            assert_eq!(computer.lying(&order), ["a chapter"]);
        }
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_surface_deleted_on_one_computer_is_deleted_on_the_other_and_brought_back_on_both() {
    with_server(|address, _| {
        let (a, b) = two(&address);
        let letters = a.surface("Letters to sort", "a letter");
        let kept = a.surface("Kept", "a note");
        a.round();
        b.round();
        assert_eq!(b.names(), ["Kept", "Letters to sort"]);

        // Deleted on the first: after a round of each it is in the trash of the second, with what it held.
        a.surfaces.delete(&letters).unwrap();
        a.round();
        b.round();
        assert_eq!(b.names(), ["Kept"], "listed no more on the other");
        let entry = b.in_trash(&letters).expect("in the trash there, to be brought back");
        assert!(a.in_trash(&letters).is_some());
        // And it stays so, round after round.
        a.round();
        b.round();
        assert_eq!((a.names(), b.names()), (vec!["Kept".to_owned()], vec!["Kept".to_owned()]));

        // Brought back on the second, it comes back on the first.
        b.surfaces.restore(&entry).unwrap();
        b.round();
        a.round();
        for computer in [&a, &b] {
            assert_eq!(computer.names(), ["Kept", "Letters to sort"]);
            assert_eq!(computer.lying(&letters), ["a letter"]);
            assert!(computer.in_trash(&letters).is_none());
        }
        assert_eq!(a.lying(&kept), ["a note"]);

        // One that another computer laid something on while it was deleted here is kept, on both.
        a.surfaces.delete(&letters).unwrap();
        b.lay(&letters, "a postcard");
        a.round();
        b.round();
        a.round();
        for computer in [&a, &b] {
            assert_eq!(computer.names(), ["Kept", "Letters to sort"], "written in since: kept, and not gone");
            assert_eq!(computer.lying(&letters), ["a letter", "a postcard"]);
        }
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn what_is_laid_on_a_surface_on_two_computers_apart_is_all_there_and_nobody_is_told() {
    with_server(|address, _| {
        let (a, b) = two(&address);
        let letters = a.surface("Letters to sort", "a letter");
        a.round();
        b.round();

        // Each lays something on it while the other does not know of it.
        a.lay(&letters, "from the desk");
        b.lay(&letters, "from the laptop");
        a.round();
        b.round();
        a.round();
        for computer in [&a, &b] {
            assert_eq!(computer.lying(&letters), ["a letter", "from the desk", "from the laptop"]);
            // A surface holds copies: it is no project written in apart, which the writer is told of and shown.
            assert!(computer.apart.lock().unwrap().is_empty());
            let dir = computer.surfaces.kept().dir(&letters).unwrap();
            assert!(sync::kept::apart(&dir).is_none());
        }
        // But the surface as it stood on the second before the other's came into it is among its earlier states.
        let history = b.surfaces.kept().dir(&letters).unwrap().join("history");
        assert_eq!(std::fs::read_dir(history).unwrap().count(), 1);
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_app_that_collects_takes_nothing_of_the_surfaces() {
    with_server(|address, _| {
        let a = Computer::new();
        a.sync.start(&address, "The desk", None).unwrap();
        let letters = a.surface("Letters to sort", "a letter");
        a.round();

        let phone = Computer::that_takes(Takes::Inbox);
        phone.sync.join(&address, &a.sync.code().unwrap().code, "The phone").unwrap();
        phone.round();
        phone.round();
        assert!(phone.names().is_empty(), "no surface is fetched to it");
        assert!(!phone.data.surfaces().exists(), "and no folder for them is made");
        assert!(phone.heard.lock().unwrap().is_empty());

        // Nor does it take one off the home, or say that one is gone.
        a.round();
        assert_eq!(a.names(), ["Letters to sort"]);
        assert_eq!(a.lying(&letters), ["a letter"]);
    })
    .await;
}
