//! Linux on Wayland: the desktop portal's door for the screen,
//! `org.freedesktop.portal.Screenshot`, behind which each desktop has its
//! own piece (GNOME's, KDE's, Hyprland's, wlroots'). Asked plainly it gives
//! the whole screen as a file, once the desktop has let the program have it
//! (each asks the user the first time, by its own question); refused, it is
//! asked again interactively, and the desktop's own window gives what the
//! user chose there. Glaukopis says who it is at the portal's registry
//! first, by the name of its desktop file, so that the question names it
//! and the answer is kept for it alone (*Found* in
//! `docs/plans/a-part-of-the-screen-cut.md`).

use std::collections::HashMap;

use glaukopis_core::notebook::cut::Screen;
use glaukopis_core::tr;
use zbus::blocking::{Connection, MessageIterator};
use zbus::zvariant::{OwnedObjectPath, OwnedValue, Value};

const DESKTOP: &str = "org.freedesktop.portal.Desktop";
const PATH: &str = "/org/freedesktop/portal/desktop";
const SCREENSHOT: &str = "org.freedesktop.portal.Screenshot";
const REGISTRY: &str = "org.freedesktop.host.portal.Registry";
const REQUEST: &str = "org.freedesktop.portal.Request";

/// The name Glaukopis is known by to the portal: that of the desktop file
/// the packages install (`org.glaukopis.app.desktop`), the identifier of
/// `tauri.conf.json`. The registry refuses a name of no desktop file.
pub const APP_ID: &str = "org.glaukopis.app";

/// What came of asking the portal.
#[derive(Debug)]
pub enum Asked {
    Given(Screen),
    /// The user gave it up in the desktop's own window.
    GivenUp,
    /// It answered otherwise than with a picture: what it said.
    Failed(String),
    /// There is no portal, or it has no piece for the screen on this desktop.
    NoPiece,
}

/// What the portal answered one asking.
#[derive(Debug, PartialEq)]
enum Answer {
    /// The address of the file it wrote the picture to.
    Given(String),
    /// Its response: 1 given up by the user, 2 refused or ended otherwise.
    Refused(u32),
}

/// Asks the portal on `bus` for the screen: plainly, and interactively
/// where that is refused. Waits for each answer with no time limit, while
/// the desktop's question or window stands: the writer, who began the cut,
/// is there to answer it.
pub fn read(bus: &Connection) -> Asked {
    // Before any other call of a portal on this connection, as the registry asks.
    register(bus);
    if !offers_screenshot(bus) {
        tracing::info!("the portal has no piece for the screen on this desktop");
        return Asked::NoPiece;
    }
    match ask(bus, false) {
        Ok(Answer::Given(uri)) => taken(&uri, false),
        Ok(Answer::Refused(code)) => {
            tracing::info!(code, "the portal refused the screen asked plainly: it is asked interactively");
            match ask(bus, true) {
                Ok(Answer::Given(uri)) => taken(&uri, true),
                Ok(Answer::Refused(1)) => Asked::GivenUp,
                Ok(Answer::Refused(code)) => {
                    tracing::warn!(code, "the portal refused the screen asked interactively");
                    Asked::Failed(tr!("core-cut-portal-ended"))
                }
                Err(error) => Asked::Failed(error.to_string()),
            }
        }
        Err(error) => {
            tracing::warn!(%error, "the portal could not be asked for the screen");
            Asked::Failed(error.to_string())
        }
    }
}

/// Says who Glaukopis is at the portal's registry, where it is there (the
/// portals of 2025 and later). A refusal, as where no desktop file of that
/// name is installed, is no fault: the portal then knows the program by the
/// unit it was started in, or not at all.
fn register(bus: &Connection) {
    let options: HashMap<&str, Value> = HashMap::new();
    match bus.call_method(Some(DESKTOP), PATH, Some(REGISTRY), "Register", &(APP_ID, options)) {
        Ok(_) => tracing::info!(app = APP_ID, "the portal's registry knows Glaukopis"),
        Err(error) => tracing::info!(%error, "the portal's registry does not know Glaukopis: it goes on without"),
    }
}

/// Whether the portal offers its door for the screen: it offers only the
/// doors some piece of the desktop's has behind them.
fn offers_screenshot(bus: &Connection) -> bool {
    let xml = bus
        .call_method(Some(DESKTOP), PATH, Some("org.freedesktop.DBus.Introspectable"), "Introspect", &())
        .and_then(|reply| reply.body().deserialize::<String>());
    match xml {
        Ok(xml) => xml.contains(&format!("<interface name=\"{SCREENSHOT}\"")),
        Err(error) => {
            tracing::info!(%error, "no portal answers on the session's bus");
            false
        }
    }
}

/// Asks for the screen once and waits for the answer, however long the
/// desktop takes to give it.
fn ask(bus: &Connection, interactive: bool) -> zbus::Result<Answer> {
    let token = format!("glaukopis_cut_{}_{}", std::process::id(), if interactive { "chosen" } else { "plain" });
    let sender = bus.unique_name().map(|n| n.as_str().trim_start_matches(':').replace('.', "_")).unwrap_or_default();
    let expected = format!("{PATH}/request/{sender}/{token}");
    // The answer is listened for before asking, so that it cannot come first;
    // at every request, since a portal older than the handle's token names
    // its request otherwise.
    let rule = zbus::MatchRule::builder()
        .msg_type(zbus::message::Type::Signal)
        .interface(REQUEST)?
        .member("Response")?
        .build();
    let answers = MessageIterator::for_match_rule(rule, bus, Some(16))?;
    let mut options: HashMap<&str, Value> = HashMap::new();
    options.insert("handle_token", Value::from(token.as_str()));
    options.insert("interactive", Value::from(interactive));
    options.insert("modal", Value::from(false));
    let reply = bus.call_method(Some(DESKTOP), PATH, Some(SCREENSHOT), "Screenshot", &("", options))?;
    let request: OwnedObjectPath = reply.body().deserialize()?;
    tracing::info!(interactive, "the portal is asked for the screen, and its answer awaited");
    for message in answers {
        let message = message?;
        let at = message.header().path().map(|p| p.as_str().to_owned());
        if at.as_deref() != Some(expected.as_str()) && at.as_deref() != Some(request.as_str()) {
            continue;
        }
        let (code, results): (u32, HashMap<String, OwnedValue>) = message.body().deserialize()?;
        let uri = results.get("uri").and_then(|v| <&str>::try_from(v).ok()).map(str::to_owned);
        return Ok(match (code, uri) {
            (0, Some(uri)) => Answer::Given(uri),
            (0, None) => Answer::Refused(2),
            (code, _) => Answer::Refused(code),
        });
    }
    Err(zbus::Error::Failure("the bus closed before the portal answered".into()))
}

/// The picture in the file the portal wrote, which is deleted as soon as it
/// is read: nothing of the screen is kept.
fn taken(uri: &str, chosen: bool) -> Asked {
    let Some(path) = uri.strip_prefix("file://").map(unescape) else {
        return Asked::Failed(tr!("core-cut-unread"));
    };
    let bytes = std::fs::read(&path);
    if let Err(error) = std::fs::remove_file(&path) {
        tracing::warn!(%error, path, "the portal's picture of the screen could not be deleted");
    }
    let picture = bytes.map_err(|e| e.to_string()).and_then(|b| Screen::from_image(&b).map_err(|e| e.to_string()));
    match picture {
        Ok(mut screen) => {
            screen.chosen = chosen;
            tracing::info!(width = screen.width, height = screen.height, chosen, "the screen was given by the portal");
            Asked::Given(screen)
        }
        Err(error) => Asked::Failed(error),
    }
}

/// The path of a file address, its `%XX` made bytes again.
fn unescape(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        let hex = (bytes[i] == b'%' && i + 2 < bytes.len())
            .then(|| std::str::from_utf8(&bytes[i + 1..i + 3]).ok().and_then(|h| u8::from_str_radix(h, 16).ok()))
            .flatten();
        match hex {
            Some(b) => {
                out.push(b);
                i += 3;
            }
            None => {
                out.push(bytes[i]);
                i += 1;
            }
        }
    }
    String::from_utf8_lossy(&out).into_owned()
}

#[cfg(test)]
mod tests {
    //! The portal played on a bus of the test's own, never the session's: a
    //! `dbus-daemon` started by the test, with no services it could start of
    //! itself, and nothing of the session in its environment.

    use super::*;
    use std::io::{BufRead, BufReader};
    use std::path::{Path, PathBuf};
    use std::process::{Child, Command, Stdio};
    use std::sync::{Arc, Mutex};

    /// A bus of the test's own: the daemon, and its address.
    struct Bus {
        daemon: Child,
        address: String,
        _dir: tempfile::TempDir,
    }

    impl Drop for Bus {
        fn drop(&mut self) {
            let _ = self.daemon.kill();
            let _ = self.daemon.wait();
        }
    }

    /// Starts a bus of the test's own, where `dbus-daemon` is installed. Its
    /// configuration lists no folders of services, so that nothing asked
    /// for on it that is not there is started (no portal of the computer's).
    fn own_bus() -> Option<Bus> {
        let dir = tempfile::tempdir().unwrap();
        let config = dir.path().join("bus.conf");
        std::fs::write(
            &config,
            format!(
                "<!DOCTYPE busconfig PUBLIC \"-//freedesktop//DTD D-Bus Bus Configuration 1.0//EN\" \
                 \"http://www.freedesktop.org/standards/dbus/1.0/busconfig.dtd\">\n\
                 <busconfig><type>session</type><listen>unix:dir={}</listen><auth>EXTERNAL</auth>\
                 <policy context=\"default\"><allow send_destination=\"*\" eavesdrop=\"true\"/>\
                 <allow eavesdrop=\"true\"/><allow own=\"*\"/></policy></busconfig>\n",
                dir.path().display()
            ),
        )
        .unwrap();
        let started = Command::new("dbus-daemon")
            .env_clear()
            .env("PATH", "/usr/bin:/bin")
            .arg(format!("--config-file={}", config.display()))
            .args(["--nofork", "--print-address"])
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .spawn();
        let Ok(mut daemon) = started else {
            eprintln!("dbus-daemon is not installed: the portal is not played");
            return None;
        };
        let mut address = String::new();
        BufReader::new(daemon.stdout.take().unwrap()).read_line(&mut address).unwrap();
        Some(Bus { daemon, address: address.trim().to_owned(), _dir: dir })
    }

    /// How the played portal answers, and what it was asked.
    #[derive(Default)]
    struct Playing {
        /// The response to the plain asking, and to the interactive.
        plain: u32,
        interactive: u32,
        /// Where it writes its picture.
        dir: PathBuf,
        /// What it was asked, in order.
        asked: Mutex<Vec<String>>,
    }

    struct Screenshot(Arc<Playing>);

    #[zbus::interface(name = "org.freedesktop.portal.Screenshot")]
    impl Screenshot {
        fn screenshot(
            &self,
            _parent: &str,
            options: HashMap<String, OwnedValue>,
            #[zbus(header)] header: zbus::message::Header<'_>,
            #[zbus(connection)] connection: &zbus::Connection,
        ) -> OwnedObjectPath {
            let interactive = options.get("interactive").and_then(|v| bool::try_from(v).ok()).unwrap_or(false);
            let token = options.get("handle_token").and_then(|v| <&str>::try_from(v).ok()).unwrap_or("").to_owned();
            let sender = header.sender().map(|s| s.as_str().trim_start_matches(':').replace('.', "_")).unwrap();
            let path = format!("{PATH}/request/{sender}/{token}");
            let playing = self.0.clone();
            playing.asked.lock().unwrap().push(if interactive { "interactive" } else { "plain" }.into());
            let code = if interactive { playing.interactive } else { playing.plain };
            let mut results: HashMap<&str, Value> = HashMap::new();
            if code == 0 {
                // A name with a space, as an address writes it.
                let file = playing.dir.join(format!("Screenshot {}.png", if interactive { "chosen" } else { "whole" }));
                std::fs::write(&file, picture(if interactive { 2 } else { 4 }, 3)).unwrap();
                results.insert("uri", Value::from(format!("file://{}", file.display()).replace(' ', "%20")));
            }
            let results: HashMap<String, OwnedValue> =
                results.into_iter().map(|(k, v)| (k.to_owned(), v.try_to_owned().unwrap())).collect();
            // The answer comes after the call is answered, as the desktop's would.
            let bus = zbus::blocking::Connection::from(connection.clone());
            let answer_at = path.clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_millis(50));
                bus.emit_signal(None::<&str>, answer_at.as_str(), REQUEST, "Response", &(code, results)).unwrap();
            });
            OwnedObjectPath::try_from(path).unwrap()
        }
    }

    struct Registry {
        refuse: bool,
        playing: Arc<Playing>,
    }

    #[zbus::interface(name = "org.freedesktop.host.portal.Registry")]
    impl Registry {
        fn register(&self, app_id: &str, _options: HashMap<String, OwnedValue>) -> zbus::fdo::Result<()> {
            self.playing.asked.lock().unwrap().push(format!("register {app_id}"));
            if self.refuse {
                Err(zbus::fdo::Error::Failed(format!("App info not found for '{app_id}'")))
            } else {
                Ok(())
            }
        }
    }

    /// A PNG of `width` by `height`, every pixel the same.
    fn picture(width: u32, height: u32) -> Vec<u8> {
        let screen = Screen::from_rgba(width, height, [10, 20, 30, 255].repeat((width * height) as usize)).unwrap();
        screen.cut(glaukopis_core::notebook::cut::Rect::new(0, 0, width, height)).unwrap()
    }

    /// Plays the portal on a bus of its own, with a door for the screen
    /// where `screenshot`, and a registry that refuses where `refuse`; gives
    /// the bus, the portal's connection (kept while it plays), what it was
    /// asked, and a connection of the asker's.
    fn play(
        screenshot: bool,
        refuse: bool,
        plain: u32,
        interactive: u32,
    ) -> Option<(Bus, Connection, Arc<Playing>, Connection, tempfile::TempDir)> {
        let bus = own_bus()?;
        let files = tempfile::tempdir().unwrap();
        let playing = Arc::new(Playing { plain, interactive, dir: files.path().to_owned(), ..Playing::default() });
        let mut builder = zbus::blocking::connection::Builder::address(bus.address.as_str())
            .unwrap()
            .name(DESKTOP)
            .unwrap()
            .serve_at(PATH, Registry { refuse, playing: playing.clone() })
            .unwrap();
        if screenshot {
            builder = builder.serve_at(PATH, Screenshot(playing.clone())).unwrap();
        }
        let portal = builder.build().unwrap();
        let asker = zbus::blocking::connection::Builder::address(bus.address.as_str()).unwrap().build().unwrap();
        Some((bus, portal, playing, asker, files))
    }

    fn left(dir: &Path) -> usize {
        std::fs::read_dir(dir).unwrap().count()
    }

    #[test]
    fn given_plainly_the_screen_is_read_and_its_file_deleted() {
        let Some((_bus, _portal, playing, asker, files)) = play(true, false, 0, 0) else { return };
        match read(&asker) {
            Asked::Given(screen) => {
                assert_eq!((screen.width, screen.height), (4, 3));
                assert!(!screen.chosen);
                assert_eq!(&screen.rgba[..4], &[10, 20, 30, 255]);
            }
            other => panic!("not given: {other:?}"),
        }
        assert_eq!(*playing.asked.lock().unwrap(), vec![format!("register {APP_ID}"), "plain".to_owned()]);
        assert_eq!(left(files.path()), 0, "the portal's file is deleted once read");
    }

    #[test]
    fn refused_plainly_it_is_asked_interactively_and_what_was_chosen_is_given() {
        let Some((_bus, _portal, playing, asker, files)) = play(true, false, 2, 0) else { return };
        match read(&asker) {
            Asked::Given(screen) => {
                assert_eq!((screen.width, screen.height), (2, 3));
                assert!(screen.chosen, "where it was on the screen is not known");
            }
            other => panic!("not given: {other:?}"),
        }
        assert_eq!(playing.asked.lock().unwrap()[1..], ["plain".to_owned(), "interactive".to_owned()]);
        assert_eq!(left(files.path()), 0);
    }

    #[test]
    fn given_up_in_the_desktops_own_window_is_given_up_and_a_refusal_there_a_failure() {
        let Some((_bus, _portal, _playing, asker, _files)) = play(true, false, 1, 1) else { return };
        assert!(matches!(read(&asker), Asked::GivenUp));
        let Some((_bus, _portal, _playing, asker, _files)) = play(true, false, 2, 2) else { return };
        assert!(matches!(read(&asker), Asked::Failed(_)));
    }

    #[test]
    fn a_portal_with_no_piece_for_the_screen_is_none() {
        let Some((_bus, _portal, playing, asker, _files)) = play(false, false, 0, 0) else { return };
        assert!(matches!(read(&asker), Asked::NoPiece));
        assert_eq!(*playing.asked.lock().unwrap(), vec![format!("register {APP_ID}")], "nothing else is asked");
    }

    #[test]
    fn no_portal_at_all_is_none() {
        let Some(bus) = own_bus() else { return };
        let asker = zbus::blocking::connection::Builder::address(bus.address.as_str()).unwrap().build().unwrap();
        assert!(matches!(read(&asker), Asked::NoPiece));
    }

    #[test]
    fn a_registry_that_refuses_is_no_fault() {
        let Some((_bus, _portal, playing, asker, _files)) = play(true, true, 0, 0) else { return };
        assert!(matches!(read(&asker), Asked::Given(_)));
        assert_eq!(playing.asked.lock().unwrap().last().map(String::as_str), Some("plain"));
    }

    #[test]
    fn a_file_address_is_read_back_to_its_path() {
        assert_eq!(
            unescape("/run/user/1000/hypr/Screenshot%20one%C3%A6.png"),
            "/run/user/1000/hypr/Screenshot oneæ.png"
        );
        assert_eq!(unescape("/a%2"), "/a%2");
        assert_eq!(unescape("/100%"), "/100%");
    }
}
