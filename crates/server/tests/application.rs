//! The server as the application meets it: by what the application itself
//! uses to talk to it.

use std::time::Duration;

use glaukopis_core::net::Client;
use std::sync::Mutex;

use glaukopis_core::library::figures::Images;
use glaukopis_core::library::{FileView, Library};
use glaukopis_core::sharing::{Remote, Used};
use glaukopis_server::{Config, Server, serve};
use tokio::sync::oneshot;

#[path = "../../core/tests/common/own_font.rs"]
mod own_font;

const ROOM: &str = "0a1b2c3d-0000-4000-8000-000000000001";

/// A picture of four points by three, in one colour.
const PNG: [u8; 73] = [
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 4, 0, 0, 0, 3, 8, 2, 0, 0, 0, 59, 150, 57,
    145, 0, 0, 0, 16, 73, 68, 65, 84, 120, 218, 99, 56, 17, 160, 1, 71, 12, 56, 57, 0, 44, 54, 15, 1, 74, 169, 232,
    210, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
];

const SVG: &str = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"10\" height=\"10\"><circle r=\"4\"/></svg>";

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_pictures_of_a_project_are_brought_to_be_the_same() {
    let tmp = tempfile::tempdir().unwrap();
    let mut config = Config::new(tmp.path().join("server"));
    // The server takes less than a picture may hold with the application.
    config.max_file_bytes = 300;
    let server = Server::open(config).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    let (stop, stopped) = oneshot::channel::<()>();
    let serving = tokio::spawn(serve(server, listener, async {
        let _ = stopped.await;
    }));

    let root = tmp.path().to_owned();
    tokio::task::spawn_blocking(move || {
        let client = Client::new();
        let remote = Remote::new(&client, &address).unwrap();
        // The server says what it takes, as it was started with.
        assert_eq!(remote.info().unwrap().max_file_bytes, Some(300));
        let owner = remote.publish(ROOM, "Wrath", None).unwrap();
        let code = remote.invite(ROOM, &owner, "", None, None).unwrap().code.unwrap();
        let joined = remote.join(&code, "Another").unwrap();

        // Each has a library, in which there are more images than the project uses.
        let open = |name: &str| Mutex::new(Library::open_at(&root.join(name)).unwrap());
        let add = |library: &Mutex<Library>, name: &str, bytes: &[u8]| -> FileView {
            library.lock().unwrap().add_image(name, bytes, None, None).unwrap().0
        };
        let read = |library: &Mutex<Library>, hash: &str| std::fs::read(library.image(hash).unwrap().1).unwrap();
        let name_in = |library: &Mutex<Library>, hash: &str| library.image(hash).unwrap().0.name;
        let count = |library: &Mutex<Library>| library.lock().unwrap().file_views().len();
        let hers = open("hers");
        let his = open("his");
        let vase = add(&hers, "vase.png", &PNG);
        let circle = add(&his, "circle.svg", SVG.as_bytes());
        let apart = add(&hers, "of another project.svg", SVG.replace("4", "2").as_bytes());
        let used = |files: &[&FileView]| -> Vec<Used> {
            files
                .iter()
                .map(|f| Used {
                    hash: f.hash.clone(),
                    extension: f.name.rsplit_once('.').map(|(_, e)| e.to_owned()).unwrap_or_default(),
                    name: f.name.clone(),
                })
                .collect()
        };

        // Nothing is there: what the project uses of hers is sent, and nothing else.
        assert_eq!(remote.files(ROOM, &owner).unwrap(), (vec![], 300));
        let done = remote.sync_pictures(ROOM, &owner, &hers, &used(&[&vase])).unwrap();
        assert_eq!((done.sent, done.fetched, done.problems.len()), (1, 0, 0), "{:?}", done.problems);
        let there: Vec<String> = remote.files(ROOM, &owner).unwrap().0.into_iter().map(|f| f.hash).collect();
        assert_eq!(there, vec![vase.hash.clone()]);
        assert!(!there.contains(&apart.hash));

        // He sends his, and fetches hers, which is called what the project calls it.
        let done = remote.sync_pictures(ROOM, &joined.token, &his, &used(&[&vase, &circle])).unwrap();
        assert_eq!((done.sent, done.fetched, done.problems.len()), (1, 1, 0), "{:?}", done.problems);
        assert_eq!(read(&his, &vase.hash), PNG);
        assert_eq!(name_in(&his, &vase.hash), "vase.png");

        // She fetches his, and is told what kind it is by what it holds.
        let done = remote.sync_pictures(ROOM, &owner, &hers, &used(&[&vase])).unwrap();
        assert_eq!((done.sent, done.fetched), (0, 1));
        assert_eq!(read(&hers, &circle.hash), SVG.as_bytes());
        assert_eq!(name_in(&hers, &circle.hash), "image.svg");

        // Then there is nothing to do.
        let done = remote.sync_pictures(ROOM, &owner, &hers, &used(&[&vase, &circle])).unwrap();
        assert_eq!((done.sent, done.fetched, done.problems.len()), (0, 0, 0));
        assert_eq!(count(&his), 2);
        assert_eq!(count(&hers), 3);

        // A picture the server keeps damaged is not taken in, and is said to be that.
        fn find(dir: &std::path::Path, name: &str) -> Option<std::path::PathBuf> {
            for entry in std::fs::read_dir(dir).ok()?.flatten() {
                let path = entry.path();
                if path.is_dir() {
                    if let Some(found) = find(&path, name) {
                        return Some(found);
                    }
                } else if entry.file_name() == name {
                    return Some(path);
                }
            }
            None
        }
        let kept = find(&root.join("server"), &vase.hash).unwrap();
        let mut damaged = PNG;
        damaged[40] ^= 0xff;
        std::fs::write(&kept, damaged).unwrap();
        let theirs = open("theirs");
        let done = remote.sync_pictures(ROOM, &joined.token, &theirs, &used(&[&vase])).unwrap();
        assert_eq!(done.fetched, 1, "the circle is fetched");
        assert_eq!(done.problems.len(), 1, "{:?}", done.problems);
        assert!(done.problems[0].contains("is not the one it listed"), "{:?}", done.problems);
        assert!(theirs.image(&vase.hash).is_none());
        std::fs::write(&kept, PNG).unwrap();

        // A picture the server does not take is said to be that, once, and
        // does not keep the rest from being seen to.
        let large = format!("<svg xmlns=\"http://www.w3.org/2000/svg\"><!--{}--></svg>", "x".repeat(400));
        let larger = format!("<svg xmlns=\"http://www.w3.org/2000/svg\"><!--{}--></svg>", "y".repeat(500));
        let a = add(&his, "large.svg", large.as_bytes());
        let b = add(&his, "larger.svg", larger.as_bytes());
        let small = add(&his, "small.svg", SVG.replace("4", "3").as_bytes());
        let done = remote.sync_pictures(ROOM, &joined.token, &his, &used(&[&a, &b, &small, &small])).unwrap();
        assert_eq!(done.sent, 1);
        assert_eq!(done.problems.len(), 1, "{:?}", done.problems);
        assert!(done.problems[0].starts_with("An image is larger than 127.0.0.1"), "{:?}", done.problems);
        assert!(remote.files(ROOM, &owner).unwrap().0.iter().any(|f| f.hash == small.hash));
        // Sent all the same, it is refused in the words of the server.
        let hash = glaukopis_server::files::hash_of(large.as_bytes());
        let refused = remote.send_file(ROOM, &owner, &hash, large.as_bytes()).unwrap_err();
        assert_eq!(refused.kind(), "too-large");
        assert!(refused.to_string().starts_with("The file is larger than this server takes"), "{refused}");

        // One who is not of the project is given nothing, and takes nothing in.
        let refused = remote.sync_pictures(ROOM, "not-a-token", &hers, &used(&[&vase])).unwrap_err();
        assert_eq!(refused.kind(), "not-admitted");
        assert!(remote.fetch_file(ROOM, "not-a-token", &vase.hash).is_err());
        assert!(remote.send_file(ROOM, "not-a-token", &vase.hash, &PNG).is_err());
        // Nor is what is asked for given under another name.
        assert_eq!(remote.fetch_file(ROOM, &owner, &"0".repeat(64)).unwrap_err().kind(), "no-file");
    })
    .await
    .unwrap();

    let _ = stop.send(());
    tokio::time::timeout(Duration::from_secs(10), serving).await.unwrap().unwrap().unwrap();
}

/// Runs `work` with a server that takes files of so many bytes: its address.
async fn with_server(most: u64, work: impl FnOnce(String) + Send + 'static) {
    let tmp = tempfile::tempdir().unwrap();
    let mut config = Config::new(tmp.path().join("server"));
    config.max_file_bytes = most;
    let server = Server::open(config).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    let (stop, stopped) = oneshot::channel::<()>();
    let serving = tokio::spawn(serve(server, listener, async {
        let _ = stopped.await;
    }));
    tokio::task::spawn_blocking(move || work(address)).await.unwrap();
    let _ = stop.send(());
    tokio::time::timeout(Duration::from_secs(10), serving).await.unwrap().unwrap().unwrap();
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_fonts_a_project_carries_go_to_the_others_with_its_pictures() {
    with_server(100_000, |address| {
        let root = tempfile::tempdir().unwrap();
        let client = Client::new();
        let remote = Remote::new(&client, &address).unwrap();
        let owner = remote.publish(ROOM, "Wrath", None).unwrap();
        let code = remote.invite(ROOM, &owner, "", None, None).unwrap().code.unwrap();
        let joined = remote.join(&code, "Another").unwrap();
        let open = |name: &str| Mutex::new(Library::open_at(&root.path().join(name)).unwrap());
        let (hers, his) = (open("hers"), open("his"));
        let fonts = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources/fonts");
        let own = own_font::renamed(&fonts.join("courier-prime/CourierPrime-Regular.ttf"));
        let large = std::fs::read(fonts.join("andika/Andika-Regular.ttf")).unwrap();
        // One that only says that it is a font is sent as it is, and is nothing to whoever is given it.
        let none = b"#!/bin/sh".to_vec();
        let used: Vec<Used> = [(&own, "Own.ttf"), (&large, "Large.ttf"), (&none, "None.ttf")]
            .into_iter()
            .map(|(bytes, name)| {
                let hash = hers.lock().unwrap().keep_file(name, bytes, None).unwrap().hash;
                Used { hash, extension: "ttf".into(), name: name.into() }
            })
            .collect();

        // Where what files say of themselves does not go to the others, a font goes all the same: it says nothing of the writer.
        let done = remote.sync_plain_pictures(ROOM, &owner, &hers, &used).unwrap();
        assert_eq!((done.sent, done.fetched), (2, 0));
        let [problem] = &done.problems[..] else { panic!("{:?}", done.problems) };
        assert!(problem.starts_with("The font Large.ttf is larger than 127.0.0.1"), "{problem}");

        let done = remote.sync_pictures(ROOM, &joined.token, &his, &used).unwrap();
        assert_eq!((done.sent, done.fetched, done.problems.len()), (0, 1, 0), "{:?}", done.problems);
        let (kept, file) = his.image(&used[0].hash).unwrap();
        assert_eq!((kept.name.as_str(), std::fs::read(file).unwrap()), ("Own.ttf", own));
        assert!(his.image(&used[2].hash).is_none());
    })
    .await;
}

/// The PNG of four points by three with a text in it that says who made it, before its end.
fn png_that_says(who: &str) -> Vec<u8> {
    fn crc(bytes: &[u8]) -> u32 {
        let mut c = 0xffff_ffffu32;
        for b in bytes {
            c ^= u32::from(*b);
            for _ in 0..8 {
                c = if c & 1 == 1 { 0xedb8_8320 ^ (c >> 1) } else { c >> 1 };
            }
        }
        !c
    }
    let text = [b"tEXt".as_slice(), b"Author\0", who.as_bytes()].concat();
    let mut chunk = ((text.len() - 4) as u32).to_be_bytes().to_vec();
    chunk.extend_from_slice(&text);
    chunk.extend_from_slice(&crc(&text).to_be_bytes());
    let end = PNG.len() - 12;
    [&PNG[..end], &chunk, &PNG[end..]].concat()
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_picture_that_says_something_of_itself_is_not_sent_where_that_does_not_follow() {
    let tmp = tempfile::tempdir().unwrap();
    let server = Server::open(Config::new(tmp.path().join("server"))).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = format!("http://{}", listener.local_addr().unwrap());
    let (stop, stopped) = oneshot::channel::<()>();
    let serving = tokio::spawn(serve(server, listener, async {
        let _ = stopped.await;
    }));

    let root = tmp.path().to_owned();
    tokio::task::spawn_blocking(move || {
        let client = Client::new();
        let remote = Remote::new(&client, &address).unwrap();
        let owner = remote.publish(ROOM, "Wrath", None).unwrap();
        let hers = Mutex::new(Library::open_at(&root.join("hers")).unwrap());
        let add = |name: &str, bytes: &[u8]| -> FileView {
            hers.lock().unwrap().add_image(name, bytes, None, None).unwrap().0
        };
        let says = add("says.png", &png_that_says("Ada Lovelace"));
        let plain = add("plain.png", &PNG);
        let used = [&says, &plain]
            .map(|f| Used { hash: f.hash.clone(), extension: "png".into(), name: f.name.clone() })
            .to_vec();

        let done = remote.sync_plain_pictures(ROOM, &owner, &hers, &used).unwrap();
        assert_eq!(done.sent, 1, "{:?}", done.problems);
        assert!(done.problems.iter().any(|p| p.contains("says.png")), "{:?}", done.problems);
        let (there, _) = remote.files(ROOM, &owner).unwrap();
        assert_eq!(there.iter().map(|f| f.hash.as_str()).collect::<Vec<_>>(), [plain.hash.as_str()]);

        // Its copy without what it says is the picture that says nothing, and is with the others.
        let copy = glaukopis_core::library::without_details_copy(&hers, &says.hash).unwrap();
        assert_eq!(copy.hash, plain.hash);
        let sent = remote.fetch_file(ROOM, &owner, &copy.hash).unwrap();
        assert!(!sent.windows(12).any(|w| w == b"Ada Lovelace"));
    })
    .await
    .unwrap();

    let _ = stop.send(());
    tokio::time::timeout(Duration::from_secs(10), serving).await.unwrap().unwrap().unwrap();
}
