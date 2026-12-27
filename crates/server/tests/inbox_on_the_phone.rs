//! The Inbox on the phone (`docs/plans/the-inbox-on-the-phone.md`, part A):
//! the app that collects holds the Inbox of its home, its folders, its
//! documents and the pictures they show, and nothing else, kept the same as
//! on the computers by the application's own engine on each device and the
//! server between them, over HTTP, as `synchronization.rs` tries two
//! computers.
//!
//! What is held here: the phone gets the folders and the documents of the
//! Inbox and the pictures they show, byte for byte, and nothing else; what
//! another app shares with no page running is a document of the folder
//! that receives, on the computer too, saying the phone and the app, its
//! picture among the computer's files, and a file that is no picture in
//! the computer's Files, and off the phone once the home holds it; folders
//! and documents made, renamed, moved and deleted on either side are so on
//! the other, a document deleted on the phone in the trash of the computer;
//! the folder that receives is chosen on either side; a text written on
//! both at once holds what both wrote; a document moved out of the Inbox
//! leaves the phone, with the pictures only it showed; and the phone says
//! which documents wait to be sent. What an earlier version of the phone
//! sent, and a device of an earlier form, are tried in `collecting.rs`.

use std::path::PathBuf;
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::Duration;

use glaukopis_core::files::attachments;
use glaukopis_core::files::store_paths;
use glaukopis_core::library::Library;
use glaukopis_core::notebook::Notebook;
use glaukopis_core::notebook::inbox::Inbox;
use glaukopis_core::notebook::into_document::{self, Came};
use glaukopis_core::notebook::shared::{self, Shared, SharedFile};
use glaukopis_core::paths::DataDir;
use glaukopis_core::projects::whole;
use glaukopis_core::projects::{INBOX, Projects};
use glaukopis_core::references::draft_from_source;
use glaukopis_core::sync::{self, Hears, Sync, Takes};
use glaukopis_server::{Config, Server, serve};
use serde_json::{Map, Value, json};
use tokio::sync::oneshot;
use yrs::updates::decoder::Decode;
use yrs::{Doc, GetString, ReadTxn, Text, Transact, Update};

struct Device {
    tmp: tempfile::TempDir,
    data: DataDir,
    projects: Projects,
    library: Arc<Mutex<Library>>,
    sync: Sync,
}

impl Device {
    fn opened(takes: Takes) -> Device {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let projects = Projects::new(&data);
        let notebook = Arc::new(Notebook::new(&data));
        let library = Arc::new(Mutex::new(Library::open(&data).unwrap()));
        let sync = Sync::new(&data, projects.clone(), notebook, library.clone(), takes, Hears::default());
        Device { tmp, data, projects, library, sync }
    }

    fn round(&self) {
        let problems = self.sync.round().expect("the round is made");
        assert!(problems.is_empty(), "{problems:?}");
    }

    // ---- the documents ----

    fn whole(&self, id: &str) -> Vec<u8> {
        whole::read(&self.projects.dir(id).unwrap()).unwrap().expect("the document is there")
    }

    fn open(&self, id: &str) -> Doc {
        let doc = Doc::new();
        doc.transact_mut().apply_update(Update::decode_v1(&self.whole(id)).unwrap()).unwrap();
        doc
    }

    /// A document with words in its text, in a folder.
    fn document(&self, name: &str, words: &str, folder: &str) -> String {
        let id = self.projects.create_in(name, Some(folder)).unwrap().id;
        let doc = Doc::new();
        doc.get_or_insert_text("text").insert(&mut doc.transact_mut(), 0, words);
        let change = doc.transact().encode_state_as_update_v1(&yrs::StateVector::default());
        self.projects.append(&id, &change).unwrap();
        id
    }

    /// Writes words into the text of a document, as a window would.
    fn write(&self, id: &str, at: u32, words: &str) {
        let doc = self.open(id);
        let before = doc.transact().state_vector();
        doc.get_or_insert_text("text").insert(&mut doc.transact_mut(), at, words);
        self.projects.append(id, &doc.transact().encode_state_as_update_v1(&before)).unwrap();
        sync::wrote::mark(&self.projects.dir(id).unwrap());
    }

    fn text(&self, id: &str) -> String {
        let doc = self.open(id);
        doc.get_or_insert_text("text").get_string(&doc.transact())
    }

    fn has(&self, id: &str) -> bool {
        self.projects.info(id).is_ok()
    }

    fn folder_of(&self, id: &str) -> Option<String> {
        self.projects.info(id).unwrap().folder
    }

    fn name_of(&self, id: &str) -> String {
        self.projects.info(id).unwrap().name
    }

    fn in_trash(&self, id: &str) -> bool {
        self.projects.trash().unwrap().iter().any(|(_, info)| info.id == id)
    }

    /// The folders, by their names, each with its parent's name ("" for none), the Inbox left out.
    fn folders(&self) -> Vec<(String, String)> {
        let folders = self.projects.folders().unwrap();
        let name = |id: &Option<String>| {
            id.as_deref()
                .and_then(|id| folders.iter().find(|f| f.id == id))
                .map(|f| if f.id == INBOX { "Inbox".to_owned() } else { f.name.clone() })
                .unwrap_or_default()
        };
        let mut out: Vec<(String, String)> =
            folders.iter().filter(|f| f.id != INBOX).map(|f| (f.name.clone(), name(&f.parent))).collect();
        out.sort();
        out
    }

    fn folder_named(&self, name: &str) -> String {
        self.projects.folders().unwrap().into_iter().find(|f| f.name == name).expect("the folder is there").id
    }

    // ---- the settings ----

    fn setting(&self, name: &str) -> Option<Value> {
        glaukopis_core::settings::load(&self.data.settings_file()).unwrap().get(name).cloned()
    }

    fn set(&self, name: &str, value: Value) {
        let mut changed = Map::new();
        changed.insert(name.to_owned(), value);
        glaukopis_core::settings::merge(&self.data.settings_file(), &changed).unwrap();
    }

    // ---- the library ----

    fn lib(&self) -> MutexGuard<'_, Library> {
        self.library.lock().unwrap()
    }

    fn file(&self, name: &str, bytes: &[u8]) -> PathBuf {
        let path = self.tmp.path().join(name);
        std::fs::write(&path, bytes).unwrap();
        path
    }

    /// Takes a file into the library alone. Its hash.
    fn take_in(&self, name: &str, bytes: &[u8]) -> String {
        let path = self.file(name, bytes);
        let dir = self.lib().dir().to_owned();
        let (taken, problems) = store_paths(&dir, &[path], false, &mut |_, _, _| {}, &Default::default());
        assert!(problems.is_empty(), "{problems:?}");
        self.lib().enter_taken(&taken, None).unwrap();
        attachments::hash_bytes(bytes)
    }

    /// A document of the Inbox that shows a picture of the library, as the page says it does.
    fn document_showing(&self, name: &str, picture: &str, folder: &str) -> String {
        let id = self.document(name, name, folder);
        self.projects.update_info(&id, |info| info.pictures = vec![picture.to_owned()]).unwrap();
        id
    }

    fn bytes(&self, hash: &str) -> Option<Vec<u8>> {
        let path = self.lib().stored_path(hash)?;
        Some(std::fs::read(path).unwrap())
    }

    fn recorded(&self, hash: &str) -> bool {
        self.lib().files.get(hash).is_some()
    }

    // ---- what another app shares ----

    /// What another app shares, put into the inbox as the door puts it,
    /// and made a document by the core, as with no page running. The document.
    fn share(&self, text: &str, app: &str, files: &[(&str, &[u8])]) -> String {
        let from = self.tmp.path().join(format!("sharing-{}", files.len()));
        std::fs::create_dir_all(&from).unwrap();
        let mut shared = Shared { text: text.to_owned(), app: app.to_owned(), ..Shared::default() };
        for (n, (name, bytes)) in files.iter().enumerate() {
            let at = format!("file{n}");
            std::fs::write(from.join(&at), bytes).unwrap();
            shared.files.push(SharedFile { at, name: (*name).to_owned() });
        }
        let put = shared::put(&Inbox::new(&self.data), shared, &from).unwrap();
        assert!(put.problems.is_empty(), "{:?}", put.problems);
        match self.sync.take_in_shared(&put.id).unwrap() {
            Came::Document(id) => id,
            other => panic!("no document was made: {other:?}"),
        }
    }
}

/// A picture of four points by three, in one colour.
const PNG: [u8; 73] = [
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 4, 0, 0, 0, 3, 8, 2, 0, 0, 0, 59, 150, 57,
    145, 0, 0, 0, 16, 73, 68, 65, 84, 120, 218, 99, 56, 17, 160, 1, 71, 12, 56, 57, 0, 44, 54, 15, 1, 74, 169, 232,
    210, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
];

/// Another picture: the same with one more byte after its end, which a reader of PNG passes over.
fn another_png() -> Vec<u8> {
    let mut bytes = PNG.to_vec();
    bytes.push(0);
    bytes
}

async fn with_server<T: Send + 'static>(work: impl FnOnce(String) -> T + Send + 'static) -> T {
    let tmp = tempfile::tempdir().unwrap();
    let server = Server::open(Config::new(tmp.path().join("server"))).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    let (stop, stopped) = oneshot::channel::<()>();
    let serving = tokio::spawn(serve(server, listener, async {
        let _ = stopped.await;
    }));
    let done = tokio::task::spawn_blocking(move || work(address)).await.expect("the work was done");
    let _ = stop.send(());
    tokio::time::timeout(Duration::from_secs(10), serving).await.expect("the server stops").unwrap().unwrap();
    done
}

fn settle(devices: &[&Device]) {
    for _ in 0..3 {
        for device in devices {
            device.round();
        }
    }
}

/// A computer that makes a home, and a phone that enters it, each having made its first round.
fn a_computer_and_a_phone(address: &str) -> (Device, Device) {
    let (computer, phone) = (Device::opened(Takes::Everything), Device::opened(Takes::Inbox));
    assert!(computer.sync.start(address, "The desk", None).unwrap().on);
    computer.round();
    assert!(phone.sync.join(address, &computer.sync.code().unwrap().code, "The phone").unwrap().on);
    phone.round();
    (computer, phone)
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_phone_holds_the_inbox_its_folders_documents_and_pictures_and_nothing_else() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let owls = computer.projects.folder_create("Owls", Some(INBOX)).unwrap().id;
        let drafts = computer.projects.folder_create("Drafts", None).unwrap().id;
        let picture = computer.take_in("owl.png", &PNG);
        let in_the_inbox = computer.document_showing("Seen at night", &picture, INBOX);
        let in_a_folder = computer.document("Heard at dawn", "Hoo", &owls);
        let outside = computer.document("A chapter", "Not for the phone", &drafts);
        let nagy = computer
            .lib()
            .add(&draft_from_source("@book{nagy1979, title={The Best of the Achaeans}}").unwrap())
            .unwrap();
        let scan = attachments::hash_bytes(b"%PDF the scan");
        computer.lib().attach(&nagy.id, &computer.file("scan.pdf", b"%PDF the scan")).unwrap();
        let letter = computer.take_in("letter.txt", b"Dear Albert");
        computer.set("theme", json!("dark"));
        settle(&[&computer, &phone]);

        assert_eq!(phone.text(&in_the_inbox), "Seen at night");
        assert_eq!(phone.text(&in_a_folder), "Hoo");
        assert_eq!(phone.folder_of(&in_the_inbox).as_deref(), Some(INBOX));
        assert_eq!(phone.folder_of(&in_a_folder).as_deref(), Some(owls.as_str()));
        assert_eq!(phone.folders(), [("Owls".to_owned(), "Inbox".to_owned())], "the folders of the Inbox alone");
        assert!(!phone.has(&outside), "nothing outside the Inbox");
        assert_eq!(phone.bytes(&picture).as_deref(), Some(&PNG[..]), "the picture, byte for byte");
        assert!(phone.lib().entries().is_empty(), "no reference");
        assert!(phone.bytes(&scan).is_none() && phone.bytes(&letter).is_none(), "no other file");
        assert!(!phone.recorded(&letter));
        assert_eq!(phone.setting("theme"), None, "no setting of the computer's");
        // And the computer has lost nothing for what the phone lacks.
        assert!(computer.has(&outside) && !computer.in_trash(&outside));
        assert_eq!(computer.bytes(&letter).as_deref(), Some(&b"Dear Albert"[..]));
        assert!(computer.lib().get(&nagy.id).is_some());
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn what_is_shared_on_the_phone_with_no_page_is_a_document_of_the_folder_that_receives_on_the_computer() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let owls = computer.projects.folder_create("Owls", Some(INBOX)).unwrap().id;
        computer.set("inboxReceives", json!(owls));
        settle(&[&computer, &phone]);
        assert_eq!(phone.setting("inboxReceives"), Some(json!(owls)));

        let document =
            phone.share("An owl on the roof", "Gallery", &[("owl.png", &PNG), ("paper.pdf", b"%PDF a paper")]);
        let picture = attachments::hash_bytes(&PNG);
        let paper = attachments::hash_bytes(b"%PDF a paper");
        assert_eq!(phone.folder_of(&document).as_deref(), Some(owls.as_str()), "in the folder that receives");
        assert!(Inbox::new(&phone.data).ids().is_empty(), "and nothing waits in the inbox");
        assert!(phone.sync.unsent().unwrap().contains(&document), "it waits to be sent");
        settle(&[&phone, &computer]);
        assert!(!phone.sync.unsent().unwrap().contains(&document), "and is sent");

        assert_eq!(computer.folder_of(&document).as_deref(), Some(owls.as_str()));
        assert_eq!(computer.name_of(&document), phone.name_of(&document));
        // Several things, one under the top for each: the words first, then the picture; each says
        // the phone and the app, and the top, which was made of none of them, the app.
        let form = into_document::normal_form(&computer.whole(&document)).unwrap();
        assert_eq!(form["top"]["facts"]["about"], json!({ "app": "Gallery" }));
        for part in form["top"]["children"].as_array().unwrap() {
            let about = &part["facts"]["about"];
            assert_eq!((&about["device"], &about["app"]), (&json!("The phone"), &json!("Gallery")), "{about}");
        }
        assert_eq!(form["top"]["children"].as_array().unwrap().len(), 2, "{form}");
        let as_said = |device: &Device| into_document::normal_form(&device.whole(&document)).unwrap();
        assert_eq!(as_said(&computer), as_said(&phone), "the same document on both");
        assert_eq!(computer.bytes(&picture).as_deref(), Some(&PNG[..]), "its picture among the computer's files");
        assert!(computer.lib().files.get(&picture).is_some_and(|r| r.own()));
        let record = computer.lib().files.get(&paper).cloned().expect("the file that is no picture, in Files");
        assert_eq!(record.origin.as_deref(), Some("paper.pdf"));
        assert_eq!(computer.bytes(&paper).as_deref(), Some(&b"%PDF a paper"[..]));
        // The phone keeps the picture its document shows, and lets the other go now that the home holds it.
        assert_eq!(phone.bytes(&picture).as_deref(), Some(&PNG[..]));
        assert!(phone.bytes(&paper).is_none() && !phone.recorded(&paper), "the file is off the phone");
        assert_eq!(computer.bytes(&paper).as_deref(), Some(&b"%PDF a paper"[..]), "and stays on the computer");
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn folders_and_documents_changed_on_either_side_are_so_on_the_other() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let first = computer.document("First", "One", INBOX);
        let second = computer.document("Second", "Two", INBOX);
        let third = computer.document("Third", "Three", INBOX);
        settle(&[&computer, &phone]);

        // On the phone: a folder made, two documents moved into it, one renamed, one deleted.
        let night = phone.projects.folder_create("Night", Some(INBOX)).unwrap().id;
        phone.projects.move_to_folder(&first, Some(&night)).unwrap();
        phone.projects.move_to_folder(&second, Some(&night)).unwrap();
        phone.projects.rename(&second, "The second").unwrap();
        phone.projects.delete(&third).unwrap();
        settle(&[&phone, &computer]);
        assert_eq!(computer.folders(), [("Night".to_owned(), "Inbox".to_owned())]);
        assert_eq!(computer.folder_of(&first).as_deref(), Some(night.as_str()));
        assert_eq!(computer.folder_of(&second).as_deref(), Some(night.as_str()));
        assert_eq!(computer.name_of(&second), "The second");
        assert!(computer.in_trash(&third), "deleted on the phone, in the computer's trash");
        assert!(!phone.has(&third) && !phone.in_trash(&third), "and gone from the phone, which keeps no trash");

        // On the computer: the folder renamed, a document moved back, the other renamed.
        computer.projects.folder_rename(&night, "Nights").unwrap();
        computer.projects.move_to_folder(&first, Some(INBOX)).unwrap();
        computer.projects.rename(&second, "Second again").unwrap();
        settle(&[&computer, &phone]);
        assert_eq!(phone.folders(), [("Nights".to_owned(), "Inbox".to_owned())]);
        assert_eq!(phone.folder_of(&first).as_deref(), Some(INBOX));
        assert_eq!(phone.name_of(&second), "Second again");

        // The folder emptied and deleted on the phone is gone on the computer.
        phone.projects.move_to_folder(&second, Some(INBOX)).unwrap();
        phone.projects.folder_delete(&phone.folder_named("Nights")).unwrap();
        settle(&[&phone, &computer]);
        assert!(computer.folders().is_empty(), "{:?}", computer.folders());
        assert_eq!(computer.folder_of(&second).as_deref(), Some(INBOX));
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_folder_that_receives_is_chosen_on_either_side() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let owls = computer.projects.folder_create("Owls", Some(INBOX)).unwrap().id;
        settle(&[&computer, &phone]);
        phone.set("inboxReceives", json!(owls));
        settle(&[&phone, &computer]);
        assert_eq!(computer.setting("inboxReceives"), Some(json!(owls)), "chosen on the phone");
        computer.set("inboxReceives", json!(""));
        settle(&[&computer, &phone]);
        assert_eq!(phone.setting("inboxReceives"), Some(json!("")), "and on the computer");
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_text_written_on_both_at_once_holds_what_both_wrote() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let id = computer.document("Owls", "Owls hunt.", INBOX);
        settle(&[&computer, &phone]);
        phone.write(&id, 0, "On the phone. ");
        computer.write(&id, 0, "On the desk. ");
        settle(&[&phone, &computer]);
        let (here, there) = (computer.text(&id), phone.text(&id));
        assert_eq!(here, there);
        assert!(
            here.contains("On the phone. ") && here.contains("On the desk. ") && here.contains("Owls hunt."),
            "{here}"
        );
    })
    .await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_document_moved_out_of_the_inbox_leaves_the_phone_with_the_pictures_only_it_showed() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let drafts = computer.projects.folder_create("Drafts", None).unwrap().id;
        let (alone, kept) = (computer.take_in("alone.png", &PNG), computer.take_in("kept.png", &another_png()));
        let leaving = computer.document_showing("Leaving", &alone, INBOX);
        let staying = computer.document_showing("Staying", &kept, INBOX);
        settle(&[&computer, &phone]);
        assert!(phone.has(&leaving) && phone.bytes(&alone).is_some());

        // Written in on the phone meanwhile, then moved out on the computer.
        phone.write(&leaving, 0, "Last words. ");
        computer.projects.move_to_folder(&leaving, Some(&drafts)).unwrap();
        settle(&[&computer, &phone]);
        assert!(!phone.has(&leaving) && !phone.in_trash(&leaving), "it leaves the phone, and is in no trash");
        assert!(phone.bytes(&alone).is_none() && !phone.recorded(&alone), "with the picture only it showed");
        assert!(phone.has(&staying) && phone.bytes(&kept).is_some(), "the other stays, with its picture");
        assert!(computer.text(&leaving).starts_with("Last words. "), "what was written on the phone is not lost");
        assert_eq!(computer.folder_of(&leaving).as_deref(), Some(drafts.as_str()));
        assert_eq!(computer.bytes(&alone).as_deref(), Some(&PNG[..]), "the computer keeps the picture");
        assert!(!computer.in_trash(&leaving));
    })
    .await;
}

/// The phone never takes what is not its own off the server: a file the
/// home holds that no document of the Inbox shows is not deleted there.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_phone_takes_no_file_off_the_server() {
    with_server(|address| {
        let (computer, phone) = a_computer_and_a_phone(&address);
        let letter = computer.take_in("letter.txt", b"Dear Albert");
        settle(&[&computer, &phone]);
        let held = |device: &Device| -> Vec<String> {
            let (joined, token) =
                glaukopis_core::sync::kept::Kept::new(&device.data).joined().unwrap().expect("in a home");
            let client = glaukopis_core::net::Client::new();
            let home = glaukopis_core::sync::remote::Home::new(&client, &joined.server, &joined.home, &token).unwrap();
            home.files().unwrap().0.into_iter().map(|f| f.hash).collect()
        };
        assert!(held(&phone).contains(&letter));
        settle(&[&phone, &phone]);
        assert!(held(&phone).contains(&letter), "the server still holds it");
    })
    .await;
}
