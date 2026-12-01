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
//! ```

use std::ffi::OsString;
use std::fs;
use std::io::Cursor;

use serde::{Deserialize, Serialize};

use super::inbox::{Collected, FromPage, FromScreen, HeldFile, Inbox, Kind};
use crate::error::{Error, IoContext, Result};
use crate::fsutil::write_atomic;
use crate::library::attachments::hash_bytes;
use crate::paths::DataDir;
use crate::tr;

/// The argument by which the application cuts a part of the screen.
pub const FLAG: &str = "--cut";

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
}

impl Screen {
    /// A picture of four bytes a pixel; refused where there are not as many
    /// bytes as pixels.
    pub fn from_rgba(width: u32, height: u32, rgba: Vec<u8>) -> Result<Screen> {
        if rgba.len() != width as usize * height as usize * 4 || width == 0 || height == 0 {
            return Err(Error::invalid(tr!("core-cut-unread")));
        }
        Ok(Screen { width, height, rgba, monitors: Vec::new(), origin: None, chosen: false })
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
/// of a note lie, when it was cut, and nothing else; no source is made, a
/// screen being no page. Of the series of cuts of one part (stage 3 of the
/// plan) and the windows it was cut from (stage 4), nothing yet. Gives its
/// id in the inbox.
pub fn put(data: &DataDir, png: &[u8]) -> Result<String> {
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
            from_page: FromPage::default(),
            from_screen: FromScreen::default(),
            device: String::new(),
            app: String::new(),
        };
        inbox.put_note(&thing, &waiting)
    })();
    let _ = fs::remove_dir_all(&waiting);
    put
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
        let id = put(&data, &png).unwrap();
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
    fn the_role_is_asked_for_by_its_argument_wherever_it_stands() {
        let args = |list: &[&str]| list.iter().map(OsString::from).collect::<Vec<_>>();
        assert!(asked(&args(&["glaukopis", "--cut"])));
        assert!(asked(&args(&["glaukopis", "-psn_0_1", "--cut"])));
        assert!(!asked(&args(&["glaukopis"])));
        assert!(!asked(&args(&["--cut"])), "the program's own name is no argument");
    }
}
