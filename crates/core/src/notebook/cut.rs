//! A part of the screen cut as an image snippet (record 0164; stage 2 of
//! `docs/plans/a-part-of-the-screen-cut.md`): the application in another
//! role, started with `--cut`, reads the whole screen once by the way the
//! system gives every program (the shell's `screen`), shows that picture
//! still over the monitors, and the rectangle marked on it is cut out of
//! the very picture it was marked on. What is the system's is the shell's;
//! this is what is not: the picture held, the part of it a window shows,
//! the part cut out and written as a PNG, and the thing written into the
//! notebook's inbox, which the application takes in as it takes a part of a
//! page the plugin cut (record 0102).
//!
//! Nothing of the picture of the whole screen is kept: it is held in memory
//! until the cut is made or given up, and dropped then. The part cut goes
//! into the inbox as a thing of the kind `screen`, its picture beside it as
//! the files of a note lie:
//!
//! ```text
//! notebook/inbox/<id>/item.json            kind "screen", when, the file
//! notebook/inbox/<id>/files/<hash>         the part cut, as a PNG
//! notebook/cutting/<id>/<hash>             the part, while it is put into the inbox
//! cut.json                                 the part last marked, for the same part again
//! cut.lock                                 held while the screen is read, and while
//!                                          the frame of the same part again is shown
//! ```
//!
//! **The same part again** (stage 3, `--cut-again`): the rectangle last
//! marked is remembered in the data folder (`cut.json`, which stays on this
//! computer), with the size of the picture it was marked on, its monitors,
//! and its series; the screen is read and that rectangle cut from it, with
//! no window, where the screen is still what it was marked on. Every cut of
//! one marking has its series, as the plugin's cuts of one area have, and
//! the application lays them in one stack.
//!
//! **The windows under the part** (stage 4): where the system says what
//! windows there are (Windows, macOS, X11; never Wayland), the shell reads
//! them with the screen, and the part is told the programs and titles of
//! those that show in it, the one in front first.

use std::ffi::OsString;
use std::fs::{self, File};
use std::io::Cursor;

use serde::{Deserialize, Serialize};

use super::inbox::{Collected, FromPage, FromScreen, HeldFile, Inbox, Kind, ScreenWindow};
use crate::error::{Error, IoContext, Result};
use crate::fsutil::write_atomic;
use crate::library::attachments::hash_bytes;
use crate::paths::DataDir;
use crate::tr;

/// The argument by which the application cuts a part of the screen.
pub const FLAG: &str = "--cut";

/// The argument by which it cuts the part last marked again.
pub const FLAG_AGAIN: &str = "--cut-again";

/// The file of the data folder the part last marked is remembered in.
const REMEMBERED: &str = "cut.json";

/// The file held while the screen is read and while the frame of the same
/// part again is shown, so that no cut reads a frame of the one before.
const HELD: &str = "cut.lock";

/// The name the part cut is handed to the inbox under: the snippet is named
/// by its time, as a part of a page is.
pub const PICTURE_NAME: &str = "screen.png";

/// Where the part cut waits, in the notebook's folder, while it is put into
/// the inbox (on the same disk, so that it is moved there whole).
const CUTTING: &str = "cutting";

/// Whether the application is asked to cut a part of the screen: `--cut`
/// among its arguments, wherever it stands (macOS's `open --args` may put
/// something of its own before it).
pub fn asked(args: &[OsString]) -> bool {
    args.iter().skip(1).any(|a| a == FLAG)
}

/// Whether it is asked to cut the part last marked again: `--cut-again`,
/// wherever it stands.
pub fn asked_again(args: &[OsString]) -> bool {
    args.iter().skip(1).any(|a| a == FLAG_AGAIN)
}

/// A rectangle of a picture, in its pixels, from its top left corner.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct Rect {
    pub x: u32,
    pub y: u32,
    pub width: u32,
    pub height: u32,
}

impl Rect {
    pub fn new(x: u32, y: u32, width: u32, height: u32) -> Self {
        Rect { x, y, width, height }
    }

    /// The same, kept within a picture of `width` by `height`: what lies
    /// outside it is taken away. It may be left empty.
    pub fn within(self, width: u32, height: u32) -> Rect {
        let x = self.x.min(width);
        let y = self.y.min(height);
        let right = self.x.saturating_add(self.width).min(width);
        let bottom = self.y.saturating_add(self.height).min(height);
        Rect { x, y, width: right - x, height: bottom - y }
    }

    pub fn is_empty(&self) -> bool {
        self.width == 0 || self.height == 0
    }

    /// A rectangle of the desktop, from `left`,`top` to `right`,`bottom` in
    /// its pixels, as it lies in a picture of `width` by `height` whose top
    /// left corner is at `origin`: what lies outside the picture taken
    /// away. None where nothing of it lies in the picture.
    pub fn of_desktop(
        (left, top, right, bottom): (i64, i64, i64, i64),
        origin: (i32, i32),
        width: u32,
        height: u32,
    ) -> Option<Rect> {
        let (ox, oy) = (origin.0 as i64, origin.1 as i64);
        let x0 = (left - ox).clamp(0, width as i64);
        let y0 = (top - oy).clamp(0, height as i64);
        let x1 = (right - ox).clamp(0, width as i64);
        let y1 = (bottom - oy).clamp(0, height as i64);
        let rect = Rect::new(x0 as u32, y0 as u32, (x1 - x0).max(0) as u32, (y1 - y0).max(0) as u32);
        (!rect.is_empty()).then_some(rect)
    }

    /// What this one and `other` have in common; it may be empty.
    pub fn and(&self, other: &Rect) -> Rect {
        let x = self.x.max(other.x);
        let y = self.y.max(other.y);
        let right = (self.x + self.width).min(other.x + other.width);
        let bottom = (self.y + self.height).min(other.y + other.height);
        Rect { x, y, width: right.saturating_sub(x), height: bottom.saturating_sub(y) }
    }

    /// Whether `other` lies wholly within this one.
    pub fn holds(&self, other: &Rect) -> bool {
        other.x >= self.x
            && other.y >= self.y
            && other.x + other.width <= self.x + self.width
            && other.y + other.height <= self.y + self.height
    }
}

/// The screen as it was read: a picture of four bytes a pixel (red, green,
/// blue and how opaque, row after row), and where the system says them,
/// the monitors' places in it. Of a picture the user chose in the
/// desktop's own window, where it was on the screen is not known.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Screen {
    pub width: u32,
    pub height: u32,
    pub rgba: Vec<u8>,
    /// The monitors, in the picture's pixels; none where the system does not say them.
    pub monitors: Vec<Rect>,
    /// Where the picture's top left corner is on the desktop, in its pixels,
    /// where the system says it (Windows' virtual screen may begin left of
    /// or above the main monitor): with it, a monitor of the picture is
    /// found among the monitors the windows are placed on.
    pub origin: Option<(i32, i32)>,
    /// Whether the user chose what it shows in the desktop's own window
    /// (the portal asked interactively), so that it is no picture of the
    /// screen in its places.
    pub chosen: bool,
    /// The windows on the screen as it was read, the one in front first,
    /// each where it lies in the picture; none where the system does not
    /// say them (Wayland).
    pub windows: Vec<ShownWindow>,
}

/// A window on the screen as it was read: where it lies in the picture,
/// and its program and title as the system gives them.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ShownWindow {
    pub rect: Rect,
    pub program: String,
    pub title: String,
}

impl Screen {
    /// A picture of four bytes a pixel; refused where there are not as many
    /// bytes as pixels.
    pub fn from_rgba(width: u32, height: u32, rgba: Vec<u8>) -> Result<Screen> {
        if rgba.len() != width as usize * height as usize * 4 || width == 0 || height == 0 {
            return Err(Error::invalid(tr!("core-cut-unread")));
        }
        Ok(Screen { width, height, rgba, monitors: Vec::new(), origin: None, chosen: false, windows: Vec::new() })
    }

    /// The picture a system wrote as a file (a PNG, as the portal and
    /// `grim` give it, or anything `image` reads).
    pub fn from_image(bytes: &[u8]) -> Result<Screen> {
        let image = image::ImageReader::new(Cursor::new(bytes))
            .with_guessed_format()
            .map_err(|_| Error::invalid(tr!("core-cut-unread")))?
            .decode()
            .map_err(|_| Error::invalid(tr!("core-cut-unread")))?
            .into_rgba8();
        let (width, height) = image.dimensions();
        Screen::from_rgba(width, height, image.into_raw())
    }

    /// The monitors as the system said them, each kept within the picture;
    /// one that wholly holds another left out, as Xvfb's monitor of its
    /// whole screen beside those it was divided into (a real display has
    /// none), and one said twice, as a monitor mirrored, said once.
    pub fn with_monitors(mut self, monitors: impl IntoIterator<Item = Rect>) -> Screen {
        let mut kept: Vec<Rect> = Vec::new();
        for m in monitors.into_iter().map(|m| m.within(self.width, self.height)) {
            if !m.is_empty() && !kept.contains(&m) {
                kept.push(m);
            }
        }
        let alone: Vec<Rect> =
            kept.iter().filter(|m| !kept.iter().any(|other| other != *m && m.holds(other))).copied().collect();
        self.monitors = alone;
        self
    }

    /// The pixels of a rectangle of the picture, four bytes each, row after
    /// row: what a window over one monitor shows. The rectangle is kept
    /// within the picture first.
    pub fn part(&self, rect: Rect) -> (Rect, Vec<u8>) {
        let rect = rect.within(self.width, self.height);
        let row = self.width as usize * 4;
        let mut out = Vec::with_capacity(rect.width as usize * rect.height as usize * 4);
        for y in rect.y..rect.y + rect.height {
            let start = y as usize * row + rect.x as usize * 4;
            out.extend_from_slice(&self.rgba[start..start + rect.width as usize * 4]);
        }
        (rect, out)
    }

    /// The windows that show in `rect`, the one in front first: each that
    /// lies in it where no window before it wholly covers what it shows
    /// there. A window with neither a program nor a title said is left out,
    /// and one said just as the one before it is said once.
    pub fn windows_in(&self, rect: Rect) -> Vec<ScreenWindow> {
        let mut above: Vec<Rect> = Vec::new();
        let mut found: Vec<ScreenWindow> = Vec::new();
        for window in &self.windows {
            let shows = window.rect.and(&rect);
            if shows.is_empty() {
                continue;
            }
            let covered = above.iter().any(|a| a.holds(&shows));
            above.push(shows);
            if covered || (window.program.trim().is_empty() && window.title.trim().is_empty()) {
                continue;
            }
            let said =
                ScreenWindow { program: window.program.trim().to_owned(), title: window.title.trim().to_owned() };
            if found.last() != Some(&said) {
                found.push(said);
            }
        }
        found
    }

    /// The part in `rect` cut out and written as a PNG, without the
    /// picture's own opacity (a screen has none). An empty part is refused.
    pub fn cut(&self, rect: Rect) -> Result<Vec<u8>> {
        let (rect, rgba) = self.part(rect);
        if rect.is_empty() {
            return Err(Error::invalid(tr!("core-cut-empty")));
        }
        let rgb: Vec<u8> = rgba.as_chunks::<4>().0.iter().flat_map(|p| [p[0], p[1], p[2]]).collect();
        let image = image::RgbImage::from_raw(rect.width, rect.height, rgb)
            .ok_or_else(|| Error::invalid(tr!("core-cut-empty")))?;
        let mut png = Vec::new();
        image
            .write_to(&mut Cursor::new(&mut png), image::ImageFormat::Png)
            .map_err(|e| Error::invalid(e.to_string()))?;
        Ok(png)
    }
}

/// Puts a part cut into the notebook's inbox of the data folder `data`, as
/// a thing of the kind `screen`: its picture, a PNG, beside it as the files
/// of a note lie, when it was cut, the series of the marking it was cut by
/// (the same for every cut of it), and the windows that showed in it, the
/// one in front first, where the system said them. No source is made, a
/// screen being no page. Gives its id in the inbox.
pub fn put(data: &DataDir, png: &[u8], series: &str, windows: Vec<ScreenWindow>) -> Result<String> {
    let inbox = Inbox::new(data);
    let hash = hash_bytes(png);
    let waiting = data.notebook().join(CUTTING).join(super::inbox::new_id());
    fs::create_dir_all(&waiting).context(|| tr!("io-creating", path = &waiting))?;
    let put = (|| {
        write_atomic(&waiting.join(&hash), png)?;
        let thing = Collected {
            kind: Kind::Screen,
            url: String::new(),
            title: String::new(),
            when: crate::library::now(),
            text: String::new(),
            html: String::new(),
            alt: String::new(),
            name: String::new(),
            doc: serde_json::Value::Null,
            files: vec![HeldFile { hash: hash.clone(), name: PICTURE_NAME.to_owned(), facts: None }],
            from_page: FromPage { series: series.to_owned(), ..FromPage::default() },
            from_screen: FromScreen { windows },
            device: String::new(),
            app: String::new(),
        };
        inbox.put_note(&thing, &waiting)
    })();
    let _ = fs::remove_dir_all(&waiting);
    put
}

/// The part last marked, as it is remembered for the same part again: the
/// rectangle in the pixels of the picture it was marked on, the size of
/// that picture and the monitors in it, and the series every cut of it has.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Marked {
    pub rect: Rect,
    pub width: u32,
    pub height: u32,
    #[serde(default)]
    pub monitors: Vec<Rect>,
    pub series: String,
}

impl Marked {
    /// The rectangle marked on `screen`, as a marking of a new series.
    pub fn new(screen: &Screen, rect: Rect) -> Marked {
        Marked {
            rect: rect.within(screen.width, screen.height),
            width: screen.width,
            height: screen.height,
            monitors: screen.monitors.clone(),
            series: super::inbox::new_id(),
        }
    }

    /// Whether `screen` is still what it was marked on: a picture of the
    /// screen in its places (not one chosen in the desktop's window), of the
    /// same size, with the same monitors.
    pub fn fits(&self, screen: &Screen) -> bool {
        !screen.chosen
            && screen.width == self.width
            && screen.height == self.height
            && screen.monitors == self.monitors
            && !self.rect.within(screen.width, screen.height).is_empty()
    }
}

/// Remembers the part marked, in place of the one before.
pub fn remember(data: &DataDir, marked: &Marked) -> Result<()> {
    let path = data.root().join(REMEMBERED);
    let bytes = serde_json::to_vec_pretty(marked).map_err(|e| Error::invalid(e.to_string()))?;
    write_atomic(&path, &bytes)
}

/// The part last marked; none where none was, or it cannot be read.
pub fn remembered(data: &DataDir) -> Option<Marked> {
    let bytes = fs::read(data.root().join(REMEMBERED)).ok()?;
    serde_json::from_slice(&bytes).ok()
}

/// Waits until no other cut reads the screen or shows its frame, and holds
/// it so until what is given is dropped: a cut that reads the screen while
/// the frame of the one before is shown would cut that frame. None where
/// the file cannot be held, which keeps no cut from being made.
pub fn hold(data: &DataDir) -> Option<File> {
    let file = fs::OpenOptions::new().create(true).truncate(false).write(true).open(data.root().join(HELD)).ok()?;
    file.lock().ok()?;
    Some(file)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A picture of `width` by `height` in which each pixel says where it is:
    /// red its column, green its row, blue the number of the monitor.
    fn picture(width: u32, height: u32, blue: impl Fn(u32, u32) -> u8) -> Screen {
        let mut rgba = Vec::new();
        for y in 0..height {
            for x in 0..width {
                rgba.extend_from_slice(&[(x % 256) as u8, (y % 256) as u8, blue(x, y), 255]);
            }
        }
        Screen::from_rgba(width, height, rgba).unwrap()
    }

    fn decoded(png: &[u8]) -> image::RgbaImage {
        image::load_from_memory(png).unwrap().into_rgba8()
    }

    #[test]
    fn the_rectangle_cut_from_a_picture_of_two_monitors_is_that_part_exactly() {
        // Two monitors side by side, as RandR says them, the second smaller:
        // the picture is the whole of them, the part below the second black.
        let screen = picture(320, 108, |x, _| if x < 192 { 1 } else { 2 })
            .with_monitors([Rect::new(0, 0, 192, 108), Rect::new(192, 0, 128, 102)]);
        assert_eq!(screen.monitors.len(), 2);
        // A rectangle on the second monitor, as its window says it, put in the picture's pixels.
        let png = screen.cut(Rect::new(200, 10, 50, 30)).unwrap();
        let cut = decoded(&png);
        assert_eq!(cut.dimensions(), (50, 30));
        for (x, y, p) in cut.enumerate_pixels() {
            assert_eq!(p.0, [(200 + x) as u8, (10 + y) as u8, 2, 255], "at {x},{y}");
        }
    }

    #[test]
    fn a_rectangle_reaching_past_the_picture_is_cut_where_it_lies_within_it() {
        let screen = picture(40, 30, |_, _| 0);
        let cut = decoded(&screen.cut(Rect::new(30, 20, 50, 50)).unwrap());
        assert_eq!(cut.dimensions(), (10, 10));
        assert_eq!(cut.get_pixel(0, 0).0, [30, 20, 0, 255]);
        assert!(screen.cut(Rect::new(40, 0, 5, 5)).is_err(), "nothing of the picture is no cut");
        assert!(screen.cut(Rect::new(3, 3, 0, 5)).is_err());
    }

    #[test]
    fn the_part_a_window_shows_is_its_monitor_row_by_row() {
        let screen = picture(6, 4, |_, _| 7);
        let (rect, part) = screen.part(Rect::new(4, 1, 5, 2));
        assert_eq!(rect, Rect::new(4, 1, 2, 2));
        assert_eq!(part, vec![4, 1, 7, 255, 5, 1, 7, 255, 4, 2, 7, 255, 5, 2, 7, 255]);
    }

    #[test]
    fn a_monitor_that_holds_the_others_is_no_monitor_of_its_own() {
        let screen = picture(320, 108, |_, _| 0).with_monitors([
            Rect::new(0, 0, 192, 108),
            Rect::new(192, 0, 128, 102),
            Rect::new(0, 0, 320, 108),
            Rect::new(0, 0, 192, 108),
        ]);
        assert_eq!(screen.monitors, vec![Rect::new(0, 0, 192, 108), Rect::new(192, 0, 128, 102)]);
        let one = picture(320, 108, |_, _| 0).with_monitors([Rect::new(0, 0, 320, 108)]);
        assert_eq!(one.monitors, vec![Rect::new(0, 0, 320, 108)], "one monitor alone is kept");
    }

    #[test]
    fn a_picture_is_read_from_the_file_a_system_wrote() {
        let screen = picture(5, 3, |_, _| 9);
        let png = screen.cut(Rect::new(0, 0, 5, 3)).unwrap();
        let read = Screen::from_image(&png).unwrap();
        assert_eq!((read.width, read.height), (5, 3));
        assert_eq!(read.rgba, screen.rgba);
        assert!(Screen::from_image(b"no picture").is_err());
        assert!(Screen::from_rgba(2, 2, vec![0; 15]).is_err());
    }

    #[test]
    fn the_part_cut_goes_into_the_inbox_as_a_thing_of_the_screen_with_its_picture_beside_it() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let png = picture(8, 8, |_, _| 3).cut(Rect::new(2, 2, 4, 4)).unwrap();
        let id = put(&data, &png, "", Vec::new()).unwrap();
        let inbox = Inbox::new(&data);
        assert_eq!(inbox.ids(), vec![id.clone()]);
        let (thing, picture) = inbox.read(&id).unwrap();
        assert_eq!(thing.kind, Kind::Screen);
        assert!(picture.is_none(), "the picture lies as a note's files do, not as a page's");
        assert!(thing.url.is_empty() && thing.title.is_empty(), "a screen is no page");
        assert!(!thing.when.is_empty());
        assert_eq!(thing.files.len(), 1);
        assert_eq!(thing.files[0].name, PICTURE_NAME);
        assert_eq!(fs::read(inbox.file_of(&id, &thing.files[0].hash).unwrap()).unwrap(), png);
        assert!(thing.from_page.series.is_empty() && thing.from_screen.windows.is_empty());
        let item: serde_json::Value = serde_json::from_slice(&inbox.item_bytes(&id).unwrap()).unwrap();
        assert_eq!(item["kind"], "screen");
        assert!(
            fs::read_dir(data.notebook().join(CUTTING)).unwrap().next().is_none(),
            "nothing is left where it waited"
        );
    }

    #[test]
    fn a_cut_of_a_marking_keeps_its_series_and_the_windows_that_showed_in_it() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let png = picture(8, 8, |_, _| 3).cut(Rect::new(0, 0, 2, 2)).unwrap();
        let windows = vec![ScreenWindow { program: "okular".into(), title: "Iliad.pdf – Okular".into() }];
        let id = put(&data, &png, "s-1", windows.clone()).unwrap();
        let (thing, _) = Inbox::new(&data).read(&id).unwrap();
        assert_eq!(thing.from_page.series, "s-1");
        assert_eq!(thing.from_screen.windows, windows);
        assert!(thing.title.is_empty(), "a window's title is no page's");
    }

    fn shown(x: u32, y: u32, width: u32, height: u32, program: &str, title: &str) -> ShownWindow {
        ShownWindow { rect: Rect::new(x, y, width, height), program: program.into(), title: title.into() }
    }

    #[test]
    fn the_windows_in_a_part_are_those_that_show_in_it_the_one_in_front_first() {
        let mut screen = picture(100, 100, |_, _| 0);
        screen.windows = vec![
            shown(0, 0, 40, 40, "viewer", "Iliad.pdf"),
            // Wholly under the viewer where the part is: it shows nothing there.
            shown(5, 5, 20, 20, "hidden", "Under"),
            shown(30, 30, 70, 70, "terminal", "~"),
            shown(0, 0, 30, 30, "", ""),
            shown(0, 0, 100, 100, "desktop", "Desktop"),
            shown(60, 60, 10, 10, "away", "Away"),
        ];
        let said: Vec<(String, String)> =
            screen.windows_in(Rect::new(20, 20, 30, 30)).into_iter().map(|w| (w.program, w.title)).collect();
        assert_eq!(
            said,
            vec![
                ("viewer".into(), "Iliad.pdf".into()),
                ("terminal".into(), "~".into()),
                ("desktop".into(), "Desktop".into())
            ]
        );
        assert!(
            screen.windows_in(Rect::new(1, 1, 10, 10)).iter().all(|w| w.program != "desktop"),
            "covered by the viewer"
        );
        assert!(picture(4, 4, |_, _| 0).windows_in(Rect::new(0, 0, 4, 4)).is_empty(), "none said, none told");
    }

    #[test]
    fn a_rectangle_of_the_desktop_is_laid_in_the_picture_by_its_origin() {
        assert_eq!(Rect::of_desktop((-50, 10, 70, 30), (-100, 0), 300, 100), Some(Rect::new(50, 10, 120, 20)));
        assert_eq!(Rect::of_desktop((250, -20, 400, 50), (0, 0), 300, 100), Some(Rect::new(250, 0, 50, 50)));
        assert_eq!(Rect::of_desktop((-32000, -32000, -31800, -31900), (0, 0), 300, 100), None, "a window put away");
        assert_eq!(Rect::new(0, 0, 10, 10).and(&Rect::new(20, 0, 5, 5)), Rect::new(20, 0, 0, 5));
    }

    #[test]
    fn the_part_marked_is_remembered_and_fits_only_the_screen_it_was_marked_on() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        assert!(remembered(&data).is_none());
        let screen =
            picture(320, 108, |_, _| 0).with_monitors([Rect::new(0, 0, 192, 108), Rect::new(192, 0, 128, 102)]);
        let marked = Marked::new(&screen, Rect::new(10, 20, 30, 40));
        assert!(!marked.series.is_empty());
        assert_ne!(Marked::new(&screen, marked.rect).series, marked.series, "each marking a series of its own");
        remember(&data, &marked).unwrap();
        let again = remembered(&data).unwrap();
        assert_eq!(again, marked);
        assert!(again.fits(&screen));
        assert!(!again.fits(&picture(320, 108, |_, _| 0)), "other monitors");
        assert!(!again.fits(&picture(1920, 1080, |_, _| 0).with_monitors(screen.monitors.clone())), "another size");
        let mut chosen = screen.clone();
        chosen.chosen = true;
        assert!(!again.fits(&chosen), "a picture chosen in the desktop's window lies nowhere");
        fs::write(data.root().join(REMEMBERED), b"{").unwrap();
        assert!(remembered(&data).is_none(), "what cannot be read is no part remembered");
    }

    #[test]
    fn a_cut_waits_while_another_holds_the_screen() {
        let tmp = tempfile::tempdir().unwrap();
        let data = DataDir::open(tmp.path().join("data")).unwrap();
        let held = hold(&data).unwrap();
        let other = fs::OpenOptions::new().write(true).open(data.root().join(HELD)).unwrap();
        assert!(other.try_lock().is_err(), "held");
        drop(held);
        assert!(other.try_lock().is_ok(), "and let go");
    }

    #[test]
    fn the_role_is_asked_for_by_its_argument_wherever_it_stands() {
        let args = |list: &[&str]| list.iter().map(OsString::from).collect::<Vec<_>>();
        assert!(asked_again(&args(&["glaukopis", "--cut-again"])));
        assert!(!asked(&args(&["glaukopis", "--cut-again"])), "the one is not the other");
        assert!(!asked_again(&args(&["glaukopis", "--cut"])));
        assert!(asked(&args(&["glaukopis", "--cut"])));
        assert!(asked(&args(&["glaukopis", "-psn_0_1", "--cut"])));
        assert!(!asked(&args(&["glaukopis"])));
        assert!(!asked(&args(&["--cut"])), "the program's own name is no argument");
    }
}
