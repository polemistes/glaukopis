//! Pictures that a design holds of its own: a publisher's mark, a letterhead,
//! what lies behind every page. A box carries one by its file, which is among
//! those of the library as the pictures in the texts are. It is in no text,
//! and so on every page that has the box; it is read and measured once
//! (`picture.rs`), and stands in its box as a picture of an element does.

use std::collections::BTreeSet;
use std::path::{Path, PathBuf};
use std::sync::Arc;

use resvg::tiny_skia;
use serde_json::Value;
use typst::foundations::Smart;
use typst::layout::{Abs, Frame, Sides, Size};

use super::adjusting::Pin;
use super::design::Design;
use super::letters;
use super::picture::{self, Framed, Shown};
use super::settings::Pad;
use super::shapes::{Around, Outline, turned, turned_size};
use super::sheet::{BoxDesign, Carries, OwnPicture, PageDesign, Rect};
use super::standing::TALL;
use super::toned::Toned;
use super::within::Holds;

/// A picture of the design's own, as it stands in a box.
#[derive(Debug, Clone, PartialEq)]
pub struct Held {
    pub(super) of: OwnPicture,
    /// Nothing where its file is not there, or cannot be shown.
    pub(super) seen: Option<Shown>,
    pub(super) toned: Option<Toned>,
    pub(super) framed: Framed,
    /// The room between it and the edges of its box.
    pad: Pad,
}

impl Held {
    /// What a box has of its own, read from the folder that the files of pictures are in.
    pub(super) fn of(there: &BoxDesign, folder: Option<&Path>) -> Option<Arc<Held>> {
        let Carries::Image(of) = &there.carries else { return None };
        if there.carries.waits().is_some() {
            return None;
        }
        let toned = Toned::said(there.tone, &there.ink);
        let extension = of.extension.trim_start_matches('.').to_ascii_lowercase();
        Some(Arc::new(Held {
            seen: folder.and_then(|folder| picture::load(folder, &of.file, &extension, &of.alt, toned)),
            of: of.clone(),
            toned,
            framed: Framed {
                fit: there.fit,
                shape: there.shape.clone(),
                corners: there.corners,
                turn: 0.0,
                show: (there.show_x, there.show_y),
                enlarged: there.enlarged,
            },
            pad: there.pad(),
        }))
    }

    /// What a box of a page has of its own, and the room of that box there: so high as the picture is where nobody says it.
    pub fn on_page(
        there: &BoxDesign,
        page: &PageDesign,
        left: bool,
        folder: Option<&Path>,
    ) -> Option<(Arc<Held>, Rect)> {
        let held = Held::of(there, folder)?;
        let wide = there.place(page, left, None).width;
        let room = there.place(page, left, Some(held.high(wide)));
        Some((held, room))
    }

    /// How high its box is at a width, where nobody says it.
    pub(super) fn high(&self, width: f64) -> f64 {
        let Pad { top, foot, start, end } = self.pad;
        (width - start - end).max(0.0) * self.seen.as_ref().map_or(TALL, |seen| seen.tall) + top + foot
    }

    /// Where it stands in its box.
    pub(super) fn within(&self, room: &Rect) -> Rect {
        room.less(&self.pad)
    }

    /// What it takes of the page, the text going along the shape of it and not of its box, which is turned about a point.
    pub(super) fn outline(&self, room: &Rect, around: Around, away: f64, (about, turn): ((f64, f64), f64)) -> Outline {
        let (room, seen) = (self.within(room), self.seen.as_ref());
        let along = around == Around::Shape && !self.framed.is_square(seen);
        if !along && turn == 0.0 {
            return Outline::square(&room, away);
        }
        let own = if along { &self.framed } else { &Framed::default() };
        let mut points = own.points(seen.filter(|_| along), &room);
        turned(&mut points, about, turn);
        Outline::of(&points, away)
    }
}

/// A picture as a file of another program can have it: what is seen of it where
/// it stands on its page, from the left and the top, in points.
#[derive(Debug, Clone, PartialEq)]
pub struct Flat {
    pub room: Rect,
    pub bytes: Arc<[u8]>,
    /// `png` or `jpeg`.
    pub extension: &'static str,
    pub alt: String,
}

impl Flat {
    /// What its file is called among others: the same for the same picture.
    pub fn name(&self) -> String {
        format!("mark-{:016x}.{}", typst::utils::hash128(&self.bytes) as u64, self.extension)
    }
}

/// So many dots there are to an inch of one that is drawn anew for that.
const DOTS: f64 = 300.0;

impl Held {
    /// The picture as it stands in a box so large, which is turned by so many degrees: as it is in its file where that
    /// shows it, and else drawn, cut and coloured and turned as it is. Nothing where it is not there.
    pub fn flat(&self, room: &Rect, turn: f64) -> Option<Flat> {
        let seen = self.seen.as_ref()?;
        let room = self.within(room);
        if room.width <= 0.0 || room.height <= 0.0 {
            return None;
        }
        let alt = self.of.alt.trim().to_owned();
        let whole = turn == 0.0 && self.framed.is_whole(seen, &room);
        if let Some((bytes, extension)) = seen.file().filter(|_| whole) {
            return Some(Flat { room, bytes: bytes.into(), extension, alt });
        }
        let (width, height) = turned_size(room.width, room.height, turn);
        let mut frame = Frame::hard(Size::new(Abs::pt(width), Abs::pt(height)));
        let at = Rect { x: (width - room.width) / 2.0, y: (height - room.height) / 2.0, ..room };
        seen.onto(&mut frame, &at, &Framed { turn, ..self.framed.clone() }, false);
        let page = typst_layout::Page {
            frame,
            bleed: Sides::splat(Abs::zero()),
            // What is behind it on its page is seen through it.
            fill: Smart::Custom(None),
            numbering: None,
            supplement: Default::default(),
            number: 1,
        };
        let drawn = typst_svg::svg(&page, &typst_svg::SvgOptions::default());
        let drawn = letters::drawing(drawn.into_bytes()).ok()?;
        let dots = |points: f64| ((points * DOTS / 72.0).round() as u32).max(1);
        let mut all = tiny_skia::Pixmap::new(dots(width), dots(height))?;
        // A drawing has its size in units of its own.
        let own = drawn.tree().size();
        let by = |dots: u32, own: f32| dots as f32 / own;
        let by = tiny_skia::Transform::from_scale(by(all.width(), own.width()), by(all.height(), own.height()));
        resvg::render(drawn.tree(), by, &mut all.as_mut());
        let bytes = all.encode_png().ok()?.into();
        let room =
            Rect { x: room.x - (width - room.width) / 2.0, y: room.y - (height - room.height) / 2.0, width, height };
        Some(Flat { room, bytes, extension: "png", alt })
    }
}

/// The folder that the files of pictures are in, and which of those that the
/// design names are there: where one has come, or is gone, the pages are others.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Pictures {
    pub folder: Option<PathBuf>,
    there: BTreeSet<String>,
}

impl Pictures {
    /// Those that are named anywhere in the designs of a document, or of one of its pages alone.
    pub(super) fn named(folder: Option<&Path>, design: &Design, within: &[Arc<Holds>], pins: &[Pin]) -> Pictures {
        let mut names = BTreeSet::new();
        let designs = std::iter::once(design).chain(within.iter().map(|holds| &holds.design));
        let said = designs.flat_map(|design| design.pages.values()).chain(pins.iter().map(|pin| &pin.said));
        said.flat_map(|said| said.values()).for_each(|said| named(said, &mut names));
        let is_there = |name: &String| folder.is_some_and(|of| glaukopis_base::pictures::file_of(of, name).is_some());
        names.retain(is_there);
        Pictures { folder: folder.map(Path::to_owned), there: names }
    }
}

/// The files of the pictures that are carried anywhere in what is said of pages.
fn named(said: &Value, names: &mut BTreeSet<String>) {
    let Value::Object(said) = said else { return };
    for (name, value) in said {
        if name != "carries" {
            named(value, names);
        } else if let Some(file) = value.pointer("/image/file").and_then(Value::as_str) {
            names.insert(file.to_owned());
        }
    }
}
