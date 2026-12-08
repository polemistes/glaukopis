//! A part of the screen cut (record 0164): the application in another role,
//! `glaukopis --cut`, beside the application and never through it, whether
//! it runs or not. The whole screen is read once, before any window of
//! Glaukopis shows (`screen`); then over each monitor a window with no
//! frame shows that monitor's part of the picture, one pixel to one, so that
//! the screen seems to have stopped, and the rectangle marked on it is cut
//! from that very picture. The part goes into the notebook's inbox, which
//! the application takes in as it takes a part of a page; the rest of the
//! picture is dropped, and the process ends.
//!
//! The rectangle marked is remembered, with the picture's size and
//! monitors and a series of its own, and `glaukopis --cut-again` cuts it
//! again from the screen as it is now, with no window to mark in, where the
//! screen is still what it was marked on; else it marks anew, as `--cut`.
//! That it was cut is shown by a frame drawn round the part for a quarter
//! of a second, in a window that takes no press and no focus, where windows
//! can be placed (not on Wayland). Every cut of one marking has its series,
//! and the application lays them in one stack.

use std::collections::HashMap;
use std::fs::File;
use std::sync::{Arc, Mutex, PoisonError};
use std::time::{Duration, Instant};

use glaukopis_core::notebook::cut::{self as cutting, Marked, Rect, Screen};
use glaukopis_core::notebook::note_window;
use glaukopis_core::paths::{self, DataDir};
use glaukopis_core::tr;
use serde::Serialize;
use tauri::{AppHandle, Manager};
use tauri_plugin_dialog::MessageDialogKind;

use crate::screen::{self, Unread};
use crate::{commands, starting};

/// What every window that marks is labelled by, with its number after it:
/// the page mounts the page that marks, and nothing of the application, in
/// a window so labelled (`src/main.ts`); and the window is allowed what it
/// does by it (`capabilities/cut.json`).
pub const CUT_WINDOW: &str = "cut";

/// The label of the window that frames the part cut again for a moment.
pub const FRAME_WINDOW: &str = "cut-frame";

/// How long the frame is shown: a quarter of a second, and longer for the
/// e2e scripts, which take a picture of it.
fn frame_shown() -> Duration {
    Duration::from_millis(if starting::testing() { 1500 } else { 250 })
}

/// How long the frame's window is waited for at most: past it, the role
/// ends without it, the part being in the inbox already.
const FRAME_AWAITED: Duration = Duration::from_secs(3);

/// A monitor as the windows are placed on it: its place and size in its own
/// pixels, as Tauri gives them, and its scale.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Place {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub scale: f64,
}

impl Place {
    fn holds(&self, other: &Place) -> bool {
        other.x >= self.x
            && other.y >= self.y
            && other.x as i64 + other.width as i64 <= self.x as i64 + self.width as i64
            && other.y as i64 + other.height as i64 <= self.y as i64 + self.height as i64
    }

    fn holds_point(&self, (x, y): (i32, i32)) -> bool {
        x >= self.x && y >= self.y && (x - self.x) < self.width as i32 && (y - self.y) < self.height as i32
    }
}

/// A window that marks: the part of the picture it shows, the monitor it
/// fills, and whether it shows that part fitted into itself rather than one
/// pixel to one (where the picture could not be laid on the monitors).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Laid {
    pub region: Rect,
    pub on: Place,
    pub fitted: bool,
}

/// The windows that mark, laid on the monitors: one over each monitor,
/// showing its part of the picture, where the picture can be laid on them
/// exactly; else one, on the monitor the pointer is on (else the first),
/// with the whole picture fitted in it, as a picture the user chose in the
/// desktop's own window always is.
///
/// The picture lies on the monitors exactly where the system said the
/// monitors' places in it and each is one of those the windows are placed
/// on (X11, Windows, macOS); or, where it said none (Wayland), where the
/// monitors are of one scale and the picture is the whole of them, as the
/// portal and `grim` give it.
pub fn lay(screen: &Screen, places: &[Place], pointer: Option<(i32, i32)>) -> Vec<Laid> {
    // A monitor that wholly holds another is none of its own (Xvfb's whole screen beside its parts).
    let places: Vec<Place> = places.iter().filter(|p| !places.iter().any(|o| o != *p && p.holds(o))).copied().collect();
    let whole = Rect::new(0, 0, screen.width, screen.height);
    if !screen.chosen {
        if let (false, Some((ox, oy))) = (screen.monitors.is_empty(), screen.origin) {
            let found: Option<Vec<Laid>> = screen
                .monitors
                .iter()
                .map(|m| {
                    let (x, y) = (ox + m.x as i32, oy + m.y as i32);
                    places
                        .iter()
                        .find(|p| p.x == x && p.y == y && p.width == m.width && p.height == m.height)
                        .map(|p| Laid { region: *m, on: *p, fitted: false })
                })
                .collect();
            if let Some(found) = found {
                return found;
            }
        } else if screen.monitors.is_empty() && !places.is_empty() {
            let one_scale = places.iter().all(|p| (p.scale - places[0].scale).abs() < 1e-6);
            let left = places.iter().map(|p| p.x).min().unwrap_or(0);
            let top = places.iter().map(|p| p.y).min().unwrap_or(0);
            let right = places.iter().map(|p| p.x as i64 + p.width as i64).max().unwrap_or(0);
            let bottom = places.iter().map(|p| p.y as i64 + p.height as i64).max().unwrap_or(0);
            if one_scale && right - left as i64 == screen.width as i64 && bottom - top as i64 == screen.height as i64 {
                return places
                    .iter()
                    .map(|p| Laid {
                        region: Rect::new((p.x - left) as u32, (p.y - top) as u32, p.width, p.height),
                        on: *p,
                        fitted: false,
                    })
                    .collect();
            }
        }
    }
    let on = pointer
        .and_then(|at| places.iter().find(|p| p.holds_point(at)))
        .or(places.first())
        .copied()
        .unwrap_or(Place { x: 0, y: 0, width: screen.width, height: screen.height, scale: 1.0 });
    vec![Laid { region: whole, on, fitted: true }]
}

/// What a window that marks shows, as its page asks for it.
#[derive(Debug, Clone, Copy, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct View {
    /// The size of its part of the picture, in the picture's pixels.
    pub width: u32,
    pub height: u32,
    /// Whether it shows the part fitted into itself, rather than one pixel to one.
    pub fitted: bool,
    /// Whether the picture is what the user chose in the desktop's own
    /// window: Enter then takes it whole.
    pub chosen: bool,
    /// Whether the window only frames the part cut again, for a moment:
    /// nothing is marked in it.
    pub frame: bool,
}

/// The cut while it is being made: the picture of the screen, held until
/// the cut is made or given up and dropped then, the windows that show it,
/// and where the part goes.
pub struct Cutting {
    screen: Mutex<Option<Arc<Screen>>>,
    laid: HashMap<String, Laid>,
    data: Result<DataDir, String>,
    started: Instant,
    shown: Mutex<usize>,
}

impl Cutting {
    /// The part of the picture a window shows, and how.
    pub fn view(&self, label: &str) -> Option<View> {
        let laid = self.laid.get(label)?;
        let chosen = self.screen().is_some_and(|s| s.chosen);
        let frame = label == FRAME_WINDOW;
        Some(View { width: laid.region.width, height: laid.region.height, fitted: laid.fitted, chosen, frame })
    }

    fn screen(&self) -> Option<Arc<Screen>> {
        self.screen.lock().unwrap_or_else(PoisonError::into_inner).clone()
    }

    /// The pixels a window shows, four bytes each, row after row.
    pub fn pixels(&self, label: &str) -> Option<Vec<u8>> {
        let laid = self.laid.get(label)?;
        Some(self.screen()?.part(laid.region).1)
    }

    /// Says in the log how long it was from the start to this window
    /// showing the still screen.
    pub fn shown(&self, label: &str) {
        let mut shown = self.shown.lock().unwrap_or_else(PoisonError::into_inner);
        *shown += 1;
        tracing::info!(
            window = label,
            ms = self.started.elapsed().as_millis() as u64,
            shown = *shown,
            of = self.laid.len(),
            "the still screen is shown"
        );
    }

    /// Cuts the rectangle marked in a window, in the pixels of its part of
    /// the picture, and puts it into the inbox, with the windows that showed
    /// in it; the rectangle is remembered for the same part again, as a
    /// marking of a new series (not of a picture the user chose in the
    /// desktop's own window, which lies nowhere). The picture is dropped,
    /// whatever comes of it. Gives the id in the inbox.
    pub fn make(&self, label: &str, rect: Rect) -> Result<String, String> {
        let laid = self.laid.get(label).ok_or_else(|| tr!("core-cut-empty"))?;
        let screen =
            self.screen.lock().unwrap_or_else(PoisonError::into_inner).take().ok_or_else(|| tr!("core-cut-empty"))?;
        let within = rect.within(laid.region.width, laid.region.height);
        let rect = Rect::new(laid.region.x + within.x, laid.region.y + within.y, within.width, within.height);
        let png = screen.cut(rect).map_err(|e| e.to_string())?;
        let windows = screen.windows_in(rect);
        let marked = (!screen.chosen).then(|| Marked::new(&screen, rect));
        drop(screen);
        let data = self.data.as_ref().map_err(Clone::clone)?;
        let series = marked.as_ref().map(|m| m.series.as_str()).unwrap_or_default();
        let id = cutting::put(data, &png, series, windows).map_err(|e| e.to_string())?;
        if let Some(marked) = &marked
            && let Err(error) = cutting::remember(data, marked)
        {
            tracing::warn!(%error, "the part marked could not be remembered for the same part again");
        }
        tracing::info!(
            id,
            width = rect.width,
            height = rect.height,
            series,
            "a part of the screen went into the notebook's inbox"
        );
        Ok(id)
    }

    /// Gives the cut up: the picture is dropped.
    pub fn give_up(&self) {
        self.screen.lock().unwrap_or_else(PoisonError::into_inner).take();
        tracing::info!("the cut was given up");
    }
}

/// The application in the role of the cut: the screen read, then the
/// windows that mark, or the small window that says why it could not be
/// read; nothing of the application, no part in the single instance, the
/// data folder found as the window of a snippet finds it, with nothing
/// moved, made or claimed. `again`: the part last marked is cut again from
/// the screen with no window to mark in, where the screen is still what it
/// was marked on; else it is marked anew.
pub fn run(again: bool) {
    let started = Instant::now();
    #[cfg(target_os = "linux")]
    let compositor_asked = starting::previous_compositor();
    let filter = tracing_subscriber::EnvFilter::try_from_env("GLAUKOPIS_LOG").unwrap_or_else(|_| "info".into());
    let _ = tracing_subscriber::fmt().with_env_filter(filter).with_writer(std::io::stderr).try_init();
    #[cfg(target_os = "linux")]
    starting::say_compositor(compositor_asked);
    let data = match note_window::data_root(&paths::settings_place()) {
        Ok(root) => {
            tracing::info!(data = %root.display(), again, "the cut of a part of the screen");
            let data = DataDir::at(root);
            starting::speak_as_chosen(Some(&data));
            Ok(data)
        }
        Err(error) => {
            starting::speak_as_chosen(None);
            tracing::error!(%error, "the data folder of the cut is not there");
            Err(error.to_string())
        }
    };
    // No other cut reads the screen meanwhile, nor shows the frame of the
    // same part again, which would be cut with it.
    let held = data.as_ref().ok().and_then(cutting::hold);
    // Nothing of Glaukopis shows until the screen is read: whatever the
    // system asks the user is asked first, and may take as long as it takes.
    let read = screen::read();
    tracing::info!(ms = started.elapsed().as_millis() as u64, "the screen was asked for");
    let screen = match read {
        Ok(screen) => screen,
        Err(Unread::GivenUp) => {
            tracing::info!("the cut was given up in the desktop's own window");
            return;
        }
        Err(Unread::NoWay(message) | Unread::Failed(message)) => {
            tracing::warn!(message, "the screen could not be read");
            return say(message);
        }
    };
    tracing::info!(
        width = screen.width,
        height = screen.height,
        monitors = screen.monitors.len(),
        chosen = screen.chosen,
        "the screen was read"
    );
    if again {
        let marked = data.as_ref().ok().and_then(cutting::remembered);
        match (&data, marked) {
            (Ok(data), Some(marked)) if marked.fits(&screen) => return cut_again(data, screen, marked, held),
            (_, marked) => tracing::info!(
                remembered = marked.is_some(),
                "no part was marked on the screen as it is now: it is marked anew"
            ),
        }
    }
    drop(held);
    let screen = Arc::new(screen);
    let built = tauri::Builder::default()
        .setup(move |app| {
            // As in `run`, nothing in setup returns an error, lest Tauri panic with it.
            let places: Vec<Place> = app
                .available_monitors()
                .unwrap_or_default()
                .iter()
                .map(|m| Place {
                    x: m.position().x,
                    y: m.position().y,
                    width: m.size().width,
                    height: m.size().height,
                    scale: m.scale_factor(),
                })
                .collect();
            let pointer = app.cursor_position().ok().map(|p| (p.x as i32, p.y as i32));
            let laid = lay(&screen, &places, pointer);
            tracing::info!(?places, ?laid, "the windows that mark are laid");
            let labels: HashMap<String, Laid> =
                laid.iter().enumerate().map(|(n, l)| (format!("{CUT_WINDOW}-{n}"), *l)).collect();
            app.manage(Cutting {
                screen: Mutex::new(Some(screen.clone())),
                laid: labels.clone(),
                data: data.clone(),
                started,
                shown: Mutex::new(0),
            });
            // In their order, the first the one the e2e harness's driver holds.
            for (n, laid) in laid.iter().enumerate() {
                if let Err(error) = make_window(app.handle(), &format!("{CUT_WINDOW}-{n}"), laid) {
                    tracing::error!(%error, "a window that marks could not be made");
                    app.handle().exit(1);
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::cut::cut_view,
            commands::cut::cut_pixels,
            commands::cut::cut_shown,
            commands::cut::cut_make,
            commands::cut::cut_give_up,
            commands::system::log_page,
        ])
        .build(starting::context());
    let app = match built {
        Ok(app) => app,
        Err(error) => {
            tracing::error!(%error, "the windows that mark could not be built");
            std::process::exit(1);
        }
    };
    app.run(|_, event| {
        if let tauri::RunEvent::Exit = event {
            tracing::info!("the cut ends")
        }
    });
}

/// Cuts the part last marked from the screen as it is now and puts it into
/// the inbox, of the same series; then frames it for a moment, where the
/// system says where the picture lies on the desktop and windows can be
/// placed there (not on Wayland). The screen is held, so that no other cut
/// reads it, until the frame is gone.
fn cut_again(data: &DataDir, screen: Screen, marked: Marked, held: Option<File>) {
    let rect = marked.rect.within(screen.width, screen.height);
    let made = screen
        .cut(rect)
        .and_then(|png| cutting::put(data, &png, &marked.series, screen.windows_in(rect)))
        .map_err(|e| e.to_string());
    match made {
        Ok(id) => tracing::info!(id, series = marked.series, "the same part again went into the notebook's inbox"),
        Err(error) => {
            tracing::error!(error, "the same part again could not be put into the inbox");
            return say(error);
        }
    }
    let Some((ox, oy)) = screen.origin else {
        tracing::info!("where the picture lies on the desktop is not said: no frame is shown");
        return;
    };
    let screen = Arc::new(screen);
    let started = Instant::now();
    let built = tauri::Builder::default()
        .setup(move |app| {
            let (x, y) = (ox + rect.x as i32, oy + rect.y as i32);
            let scale = app
                .available_monitors()
                .unwrap_or_default()
                .iter()
                .find(|m| {
                    let (p, s) = (m.position(), m.size());
                    x >= p.x && y >= p.y && x - p.x < s.width as i32 && y - p.y < s.height as i32
                })
                .map(|m| m.scale_factor())
                .unwrap_or(1.0);
            let laid =
                Laid { region: rect, on: Place { x, y, width: rect.width, height: rect.height, scale }, fitted: false };
            app.manage(Cutting {
                screen: Mutex::new(Some(screen.clone())),
                laid: HashMap::from([(FRAME_WINDOW.to_owned(), laid)]),
                data: Err(String::new()),
                started,
                shown: Mutex::new(0),
            });
            if let Err(error) = make_frame(app.handle(), &laid) {
                tracing::warn!(%error, "the frame could not be made");
                app.handle().exit(0);
            }
            // Whatever comes of the frame, it is not waited for long.
            let app = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(FRAME_AWAITED);
                tracing::info!("the frame was not shown in time");
                app.exit(0);
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::cut::cut_view,
            commands::cut::cut_pixels,
            commands::cut::cut_shown,
            commands::cut::cut_give_up,
            commands::system::log_page,
        ])
        .build(starting::context());
    match built {
        Ok(app) => app.run(move |_, event| {
            if let tauri::RunEvent::Exit = event {
                // Held until the frame is gone.
                let _ = &held;
                tracing::info!("the cut ends");
            }
        }),
        Err(error) => tracing::warn!(%error, "the frame could not be built"),
    }
}

/// Ends the role a moment after the frame was shown; meanwhile a press goes
/// through it, to what lies under it. (Not asked before it is shown: on
/// Linux a window not yet shown has nothing for it to be asked of.)
pub fn end_after_frame(app: AppHandle, window: &tauri::WebviewWindow) {
    if let Err(error) = window.set_ignore_cursor_events(true) {
        tracing::info!(%error, "the frame takes presses");
    }
    std::thread::spawn(move || {
        std::thread::sleep(frame_shown());
        app.exit(0);
    });
}

/// Says why the screen could not be read, in a small window of the
/// system's, and ends when it is read.
fn say(message: String) {
    let built = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(move |app| {
            starting::say_and_end(app.handle(), tr!("core-cut-title"), message.clone(), MessageDialogKind::Warning, 1);
            Ok(())
        })
        .build(starting::context());
    match built {
        Ok(app) => app.run(|_, _| {}),
        Err(error) => {
            tracing::error!(%error, "the message could not be shown");
            std::process::exit(1);
        }
    }
}

/// The title of the windows of a cut, their own: no one reads it on the
/// screen, since they have no frame and stand in no list of windows, but a
/// desktop that lets the user say how windows of a name are treated, as a
/// compositor that animates every new window does, can be told of these by
/// it (the addendum of 2026-12-08 to record 0164).
const WINDOW_TITLE: &str = "Glaukopis, a part of the screen";

/// Makes a window that marks over its monitor: no frame, filling it, above
/// the rest, in no list of windows, hidden until its page has drawn the
/// still screen and shows it; and with no ground of its own, since a
/// desktop puts a window on the screen before the page's first frame is
/// there, and a window with a ground then lies over the monitor as a dark
/// or a light sheet for a moment: without one, what is seen until the still
/// screen is there is the screen itself (the addendum of 2026-12-08 to
/// record 0164). Not on macOS, where a window without a ground is had only
/// by an interface that is not the one the system gives programs. Placed and sized as the monitor is, and asked
/// to be fullscreen there: what places it on X11 and Windows, where a
/// program places its windows, and on Wayland, where it can only ask to be
/// fullscreen on a monitor (which Tauri asks of the monitor its place lies on).
fn make_window(app: &AppHandle, label: &str, laid: &Laid) -> tauri::Result<()> {
    let place = laid.on;
    let scale = if place.scale > 0.0 { place.scale } else { 1.0 };
    let mut builder = tauri::WebviewWindowBuilder::new(app, label, tauri::WebviewUrl::default())
        .title(WINDOW_TITLE)
        .decorations(false)
        .resizable(false)
        .skip_taskbar(true)
        .always_on_top(true)
        .shadow(false)
        .position(place.x as f64 / scale, place.y as f64 / scale)
        .inner_size(place.width as f64 / scale, place.height as f64 / scale)
        .fullscreen(true)
        .visible(false);
    #[cfg(not(target_os = "macos"))]
    {
        builder = builder.transparent(true);
    }
    if starting::testing() {
        builder = builder.initialization_script("window.__glaukopisTesting = true;");
    }
    let window = builder.build()?;
    starting::watch(&window);
    starting::show_late(&window);
    Ok(())
}

/// Makes the window that frames the part cut again: no frame of its own,
/// over the part exactly, above the rest, in no list of windows, taking
/// neither the focus nor a press, so that the viewer whose pages are turned
/// keeps the keys; hidden until its page has drawn the part. It may be
/// resized, though nothing resizes it: GTK makes a window that may not be
/// resized no smaller than what it holds would be of itself, 200 by 200
/// pixels for the web view, larger than a small part.
fn make_frame(app: &AppHandle, laid: &Laid) -> tauri::Result<()> {
    let place = laid.on;
    let scale = if place.scale > 0.0 { place.scale } else { 1.0 };
    let mut builder = tauri::WebviewWindowBuilder::new(app, FRAME_WINDOW, tauri::WebviewUrl::default())
        .title(WINDOW_TITLE)
        .decorations(false)
        .resizable(true)
        .skip_taskbar(true)
        .always_on_top(true)
        .shadow(false)
        .focused(false)
        .focusable(false)
        .position(place.x as f64 / scale, place.y as f64 / scale)
        .inner_size(place.width as f64 / scale, place.height as f64 / scale)
        .visible(false);
    if starting::testing() {
        builder = builder.initialization_script("window.__glaukopisTesting = true;");
    }
    let window = builder.build()?;
    starting::watch(&window);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn screen(width: u32, height: u32, monitors: &[Rect], origin: Option<(i32, i32)>) -> Screen {
        let mut s = Screen::from_rgba(width, height, vec![0; (width * height * 4) as usize]).unwrap();
        s = s.with_monitors(monitors.iter().copied());
        s.origin = origin;
        s
    }

    fn place(x: i32, y: i32, width: u32, height: u32) -> Place {
        Place { x, y, width, height, scale: 1.0 }
    }

    #[test]
    fn a_window_lies_over_each_monitor_the_system_said_with_its_part_of_the_picture() {
        // X11 with two monitors, and Xvfb's whole screen among those Tauri is told of.
        let s = screen(320, 108, &[Rect::new(0, 0, 192, 108), Rect::new(192, 0, 128, 102)], Some((0, 0)));
        let places = [place(0, 0, 192, 108), place(192, 0, 128, 102), place(0, 0, 320, 108)];
        let laid = lay(&s, &places, None);
        assert_eq!(laid.len(), 2);
        assert_eq!(laid[1], Laid { region: Rect::new(192, 0, 128, 102), on: places[1], fitted: false });
        assert!(laid.iter().all(|l| !l.fitted));
    }

    #[test]
    fn a_virtual_screen_that_begins_left_of_the_main_monitor_is_laid_by_its_origin() {
        // Windows: a monitor to the left of the main one.
        let s = screen(300, 100, &[Rect::new(0, 0, 100, 100), Rect::new(100, 0, 200, 100)], Some((-100, 0)));
        let places = [place(0, 0, 200, 100), place(-100, 0, 100, 100)];
        let laid = lay(&s, &places, None);
        assert_eq!(laid.iter().map(|l| l.on.x).collect::<Vec<_>>(), vec![-100, 0]);
        assert_eq!(laid[1].region, Rect::new(100, 0, 200, 100));
    }

    #[test]
    fn a_picture_with_no_monitors_said_is_laid_on_monitors_of_one_scale_that_it_is_the_whole_of() {
        // Hyprland's three, with the stretch where no monitor is, as the portal and grim give it.
        let s = screen(7680, 1200, &[], None);
        let places = [place(0, 0, 1920, 1080), place(1920, 0, 1920, 1080), place(5760, 0, 1920, 1200)];
        let laid = lay(&s, &places, None);
        assert_eq!(laid.len(), 3);
        assert_eq!(laid[2].region, Rect::new(5760, 0, 1920, 1200));
        // Of two scales, where the picture lies is not known: one window, the whole fitted.
        let mixed = [place(0, 0, 3840, 2160), Place { scale: 2.0, ..place(3840, 0, 3840, 2160) }];
        let fitted = lay(&screen(7680, 2160, &[], None), &mixed, Some((4000, 10)));
        assert_eq!(fitted, vec![Laid { region: Rect::new(0, 0, 7680, 2160), on: mixed[1], fitted: true }]);
    }

    #[test]
    fn where_the_picture_cannot_be_laid_one_window_fits_it_on_the_monitor_of_the_pointer() {
        let s = screen(320, 108, &[Rect::new(0, 0, 192, 108), Rect::new(192, 0, 128, 102)], Some((0, 0)));
        let places = [place(0, 0, 160, 108), place(160, 0, 160, 108)];
        let laid = lay(&s, &places, Some((200, 50)));
        assert_eq!(laid, vec![Laid { region: Rect::new(0, 0, 320, 108), on: places[1], fitted: true }]);
        assert_eq!(lay(&s, &places, None)[0].on, places[0], "else the first");
        assert_eq!(lay(&s, &[], None)[0].on.width, 320, "with no monitor told, the picture's size");
    }

    #[test]
    fn a_picture_chosen_in_the_desktops_own_window_is_shown_fitted() {
        let mut s = screen(400, 300, &[], None);
        s.chosen = true;
        let laid = lay(&s, &[place(0, 0, 400, 300)], None);
        assert_eq!(laid.len(), 1);
        assert!(laid[0].fitted);
    }

    #[test]
    fn the_part_marked_in_a_window_is_cut_from_its_monitors_part_of_the_picture() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let mut rgba = Vec::new();
        for y in 0..10u32 {
            for x in 0..20u32 {
                rgba.extend_from_slice(&[x as u8, y as u8, 0, 255]);
            }
        }
        let s = Screen::from_rgba(20, 10, rgba).unwrap();
        let laid = Laid { region: Rect::new(10, 0, 10, 10), on: place(10, 0, 10, 10), fitted: false };
        let cutting = Cutting {
            screen: Mutex::new(Some(Arc::new(s))),
            laid: HashMap::from([("cut-1".to_owned(), laid)]),
            data: Ok(data.clone()),
            started: Instant::now(),
            shown: Mutex::new(0),
        };
        assert_eq!(cutting.pixels("cut-1").unwrap().len(), 10 * 10 * 4);
        let id = cutting.make("cut-1", Rect::new(2, 3, 4, 50)).unwrap();
        assert!(cutting.screen().is_none(), "the picture is dropped once the cut is made");
        assert!(cutting.make("cut-1", Rect::new(0, 0, 1, 1)).is_err(), "and nothing is cut twice");
        let inbox = glaukopis_core::notebook::inbox::Inbox::new(&data);
        let (thing, _) = inbox.read(&id).unwrap();
        let png = std::fs::read(inbox.file_of(&id, &thing.files[0].hash).unwrap()).unwrap();
        let cut = Screen::from_image(&png).unwrap();
        assert_eq!((cut.width, cut.height), (4, 7));
        assert_eq!(cut.rgba[..4], [12, 3, 0, 255]);
        // Remembered for the same part again, in the picture's pixels, of the series the part has.
        let marked = cutting::remembered(&data).unwrap();
        assert_eq!((marked.rect, marked.width, marked.height), (Rect::new(12, 3, 4, 7), 20, 10));
        assert!(!marked.series.is_empty());
        assert_eq!(thing.from_page.series, marked.series);
    }
}
