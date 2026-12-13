//! Pictures as they are put on a page: read from their files once, made grey
//! or of one ink where that is said (`toned.rs`), cut to what shows them, and
//! turned. Of one that is seen through in places, what is seen of it has an
//! outline, which text can go along.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};

use resvg::tiny_skia;
use typst::foundations::{Bytes, Smart};
use typst::layout::{Abs, Angle, Frame, FrameItem, GroupItem, Point, Size, Transform};
use typst::syntax::Span;
use typst::visualize::{ExchangeFormat, Image, ImageKind, RasterImage};

use super::letters;
use super::shapes::{Shape, turned};
use super::sheet::{Fit, Rect};
use super::toned::Toned;

/// The most pictures remembered.
const REMEMBERED: usize = 400;
/// An outline is found in a small copy of the picture, so many points high or wide.
const SMALL: u32 = 160;
/// What shows less than this of itself is not seen, of 255.
const SEEN: u8 = 24;
/// A picture is made no larger than this, in parts of what fills its room.
const LARGEST: f64 = 100.0;

/// The points that what is seen of a picture lies within, in parts of its
/// width and its height; none of a picture that nothing is seen through.
type Seen = Option<Vec<(f64, f64)>>;

/// A picture that was read.
#[derive(Debug, Clone)]
pub struct Shown {
    pub image: Image,
    /// Its height in parts of its width.
    pub tall: f64,
    /// As it is in its file, whatever colours it was made: that is what it is seen to be.
    own: Image,
    seen: Arc<OnceLock<Seen>>,
}

/// How a picture stands in its room.
#[derive(Debug, Clone, PartialEq)]
pub struct Framed {
    pub fit: Fit,
    pub shape: Shape,
    pub corners: f64,
    /// Turned about its middle by so many degrees.
    pub turn: f64,
    /// Which part of it is seen where not all is: 0 for its left side and its top, 1 for the others.
    pub show: (f64, f64),
    /// So much larger than it is to fill its room, or to be seen whole in it.
    pub enlarged: f64,
}

impl Default for Framed {
    fn default() -> Self {
        Framed { fit: Fit::Fill, shape: Shape::Square, corners: 0.0, turn: 0.0, show: (0.5, 0.5), enlarged: 1.0 }
    }
}

impl PartialEq for Shown {
    fn eq(&self, other: &Self) -> bool {
        self.image == other.image
    }
}

/// Reads a picture from the folder it is kept in, made of other colours where
/// that is said; nothing where there is no such file, or none that can be
/// shown. A file is what its name says, and so it is read once, and made of
/// other colours once for each that it is to have.
pub fn load(folder: &Path, hash: &str, extension: &str, alt: &str, toned: Option<Toned>) -> Option<Shown> {
    type Known = HashMap<(PathBuf, Option<Toned>), Option<(ImageKind, Arc<OnceLock<Seen>>)>>;
    static READ: OnceLock<Mutex<Known>> = OnceLock::new();
    let file = crate::library::figures::file_of(folder, hash)?;
    let known = READ.get_or_init(Default::default);
    let once = |key: (PathBuf, Option<Toned>), make: &dyn Fn() -> Option<(ImageKind, Arc<OnceLock<Seen>>)>| {
        let there = known.lock().unwrap_or_else(|e| e.into_inner()).get(&key).cloned();
        there.unwrap_or_else(|| {
            let made = make();
            let mut known = known.lock().unwrap_or_else(|e| e.into_inner());
            if known.len() >= REMEMBERED {
                known.clear();
            }
            known.insert(key, made.clone());
            made
        })
    };
    let (own, seen) = once((file.clone(), None), &|| {
        let read = std::fs::read(&file).map_err(|e| e.to_string()).and_then(|bytes| kind_of(bytes, extension));
        let kind = read.inspect_err(|e| tracing::warn!("a picture could not be read: {e}")).ok();
        kind.map(|kind| (kind, Arc::default()))
    })?;
    let kind = match toned {
        Some(toned) => once((file, Some(toned)), &|| Some((toned.made(&own), seen.clone())))?.0,
        None => own.clone(),
    };
    let alt = Some(alt.trim()).filter(|a| !a.is_empty()).map(Into::into);
    let (image, own) = (Image::new(kind, alt, Smart::Auto), Image::plain(own));
    let (width, height) = (image.width(), image.height());
    (width > 0.0 && height > 0.0).then(|| Shown { image, tall: height / width, own, seen })
}

fn kind_of(bytes: Vec<u8>, extension: &str) -> Result<ImageKind, String> {
    let bytes = Bytes::new(bytes);
    match ExchangeFormat::detect(&bytes) {
        Some(format) => Ok(RasterImage::plain(bytes, format).map_err(|e| e.to_string())?.into()),
        None if extension == "svg" => Ok(letters::drawing(bytes.to_vec())?.into()),
        None => Err(format!("no picture of a kind that can be shown: {extension}")),
    }
}

/// A small copy of a picture that has places where it is seen through: how
/// wide and high that is, and how much of it shows at every point.
fn small(kind: &ImageKind) -> Option<(u32, u32, Vec<u8>)> {
    match kind {
        ImageKind::Raster(image) => {
            let image = image.dynamic();
            if !image.color().has_alpha() {
                return None;
            }
            let copy = image.thumbnail(SMALL, SMALL).to_rgba8();
            Some((copy.width(), copy.height(), copy.pixels().map(|p| p.0[3]).collect()))
        }
        ImageKind::Svg(image) => {
            let size = image.tree().size();
            let by = SMALL as f32 / size.width().max(size.height()).max(1.0);
            let of = |length: f32| ((length * by).round() as u32).max(1);
            let mut copy = tiny_skia::Pixmap::new(of(size.width()), of(size.height()))?;
            resvg::render(image.tree(), tiny_skia::Transform::from_scale(by, by), &mut copy.as_mut());
            Some((copy.width(), copy.height(), copy.pixels().iter().map(|p| p.alpha()).collect()))
        }
        ImageKind::Pdf(_) => None,
    }
}

/// What is seen of a picture, followed down its left side and up its right.
fn seen(kind: &ImageKind) -> Seen {
    let (width, height, shows) = small(kind)?;
    if shows.iter().all(|s| *s >= SEEN) {
        return None;
    }
    let (wide, high) = (f64::from(width), f64::from(height));
    let (mut left, mut right) = (Vec::new(), Vec::new());
    for (y, row) in shows.chunks(width as usize).enumerate() {
        let first = row.iter().position(|s| *s >= SEEN);
        let last = row.iter().rposition(|s| *s >= SEEN);
        let (Some(first), Some(last)) = (first, last) else { continue };
        for y in [y, y + 1] {
            left.push((first as f64 / wide, y as f64 / high));
            right.push(((last + 1) as f64 / wide, y as f64 / high));
        }
    }
    right.reverse();
    left.extend(right);
    (!left.is_empty()).then_some(left)
}

impl Framed {
    /// How large a picture is in its room, and where it stands there: what is
    /// too much of it goes past the room, and what it leaves is alike at both sides.
    fn within(&self, tall: f64, room: &Rect) -> Rect {
        let Rect { x, y, width, height } = *room;
        let by_width = (width * tall > height) == (self.fit == Fit::Fill);
        let (w, h) = if by_width { (width, width * tall) } else { (height / tall, height) };
        let by = self.larger();
        let (w, h) = (w * by, h * by);
        let at =
            |room: f64, own: f64, show: f64| (room - own) * if own > room + 0.001 { show.clamp(0.0, 1.0) } else { 0.5 };
        Rect { x: x + at(width, w, self.show.0), y: y + at(height, h, self.show.1), width: w, height: h }
    }

    fn larger(&self) -> f64 {
        if self.enlarged.is_finite() { self.enlarged.clamp(1.0, LARGEST) } else { 1.0 }
    }

    /// Some of a picture may be too much for its room, or its room is another than square.
    fn is_cut(&self) -> bool {
        self.fit == Fit::Fill || self.shape != Shape::Square || self.corners > 0.0 || self.larger() > 1.0
    }

    /// The points a picture goes through in a room: those of what it is cut
    /// to, or of what is seen of it.
    pub fn points(&self, shown: Option<&Shown>, room: &Rect) -> Vec<(f64, f64)> {
        let seen = shown.filter(|_| self.shape == Shape::Square).and_then(|shown| {
            let seen = shown.seen.get_or_init(|| seen(shown.own.kind())).as_ref()?;
            let Rect { x, y, width, height } = self.within(shown.tall, room);
            let at = |(a, b): &(f64, f64)| {
                let (a, b) = (x + a * width, y + b * height);
                (a.clamp(room.x, room.x + room.width), b.clamp(room.y, room.foot()))
            };
            Some(seen.iter().map(at).collect())
        });
        let mut points = seen.unwrap_or_else(|| self.shape.points(room));
        turned(&mut points, (room.x + room.width / 2.0, room.y + room.height / 2.0), self.turn);
        points
    }

    /// It takes all of its room, and nothing beside it.
    pub fn is_square(&self, shown: Option<&Shown>) -> bool {
        let seen = || shown.and_then(|shown| shown.seen.get_or_init(|| seen(shown.own.kind())).as_ref());
        self.shape == Shape::Square && self.turn == 0.0 && seen().is_none()
    }
}

impl Shown {
    /// How many dots to an inch of the page it has in a room; none of a drawing, which has no dots.
    pub fn dots(&self, room: &Rect, framed: &Framed) -> Option<f64> {
        let ImageKind::Raster(image) = self.own.kind() else { return None };
        let wide = framed.within(self.tall, room).width;
        (wide > 0.0).then(|| f64::from(image.width()) * 72.0 / wide)
    }

    /// Puts the picture into a room of a page.
    pub fn onto(&self, frame: &mut Frame, room: &Rect, framed: &Framed) {
        let Rect { x, y, width, height } = *room;
        if width <= 0.0 || height <= 0.0 {
            return;
        }
        let size = |w: f64, h: f64| Size::new(Abs::pt(w), Abs::pt(h));
        let point = |x: f64, y: f64| Point::new(Abs::pt(x), Abs::pt(y));
        let whole = framed.within(self.tall, &Rect { x: 0.0, y: 0.0, width, height });
        let mut within = Frame::hard(size(width, height));
        let item = FrameItem::Image(self.image.clone(), size(whole.width, whole.height), Span::detached());
        within.push(point(whole.x, whole.y), item);
        if framed.is_cut() {
            within.clip(framed.shape.curve(width, height, framed.corners));
        }
        push_turned(frame, (x, y), within, framed.turn);
    }
}

/// Puts a frame onto another, turned about its middle by so many degrees.
pub fn push_turned(frame: &mut Frame, (x, y): (f64, f64), of: Frame, turn: f64) {
    let at = Point::new(Abs::pt(x), Abs::pt(y));
    if turn == 0.0 {
        frame.push_frame(at, of);
        return;
    }
    let (across, down) = (of.width() / 2.0, of.height() / 2.0);
    let mut group = GroupItem::new(of);
    group.transform = Transform::rotate_at(Angle::deg(turn), across, down);
    frame.push(at, FrameItem::Group(group));
}

#[cfg(test)]
mod tests {
    use super::super::shapes::Outline;
    use super::*;

    const ROOM: Rect = Rect { x: 10.0, y: 20.0, width: 100.0, height: 100.0 };

    fn shown(own: ImageKind, tall: f64) -> Shown {
        Shown { image: Image::plain(own.clone()), tall, own: Image::plain(own), seen: Arc::default() }
    }

    /// A round sun on nothing, or on a ground.
    fn sun(ground: &str) -> Shown {
        let svg = format!(
            r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">{ground}<circle cx="150" cy="150" r="90" fill="#c2543a"/></svg>"##
        );
        shown(kind_of(svg.into_bytes(), "svg").unwrap(), 1.0)
    }

    #[test]
    fn what_is_seen_of_a_picture_has_an_outline() {
        let framed = Framed::default();
        let sun_alone = sun("");
        assert!(!framed.is_square(Some(&sun_alone)));
        let o = Outline::of(&framed.points(Some(&sun_alone), &ROOM), 0.0);
        // Sixty wide in the middle of the hundred, and nothing over it.
        assert!((o.room.width - 60.0).abs() < 2.0 && (o.room.y - 40.0).abs() < 1.5, "{:?}", o.room);
        let (left, right) = o.between(69.0, 71.0).unwrap();
        assert!((left - 30.0).abs() < 1.5 && (right - 90.0).abs() < 1.5, "{left} {right}");
        // One that nothing is seen through is as its room.
        let whole = sun(r##"<rect width="300" height="300" fill="#f3ead8"/>"##);
        assert!(framed.is_square(Some(&whole)) && framed.is_square(None));
        assert_eq!(framed.points(Some(&whole), &ROOM), Shape::Square.points(&ROOM));
        let round = Framed { shape: Shape::Round, ..Framed::default() };
        assert!(!round.is_square(Some(&whole)));
    }

    #[test]
    fn the_outline_of_a_picture_with_places_that_are_seen_through_is_found_in_its_points() {
        let mut image = image::RgbaImage::new(400, 200);
        for (x, _, p) in image.enumerate_pixels_mut() {
            *p = image::Rgba([0, 90, 60, if x < 100 { 255 } else { 0 }]);
        }
        let mut bytes = std::io::Cursor::new(Vec::new());
        image.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
        let shown = shown(kind_of(bytes.into_inner(), "png").unwrap(), 0.5);
        let room = Rect { height: 50.0, ..ROOM };
        let o = Outline::of(&Framed::default().points(Some(&shown), &room), 0.0);
        assert!((o.room.width - 25.0).abs() < 1.0 && (o.room.height - 50.0).abs() < 0.01, "{:?}", o.room);
    }

    #[test]
    fn the_part_of_a_picture_that_is_seen_is_the_one_that_is_said() {
        // Twice as high as it is wide, in a square.
        let within = |show: (f64, f64), enlarged: f64, fit: Fit| {
            let Rect { x, y, width, height } = Framed { show, enlarged, fit, ..Framed::default() }.within(2.0, &ROOM);
            (x - ROOM.x, y - ROOM.y, width, height)
        };
        assert_eq!(within((0.5, 0.5), 1.0, Fit::Fill), (0.0, -50.0, 100.0, 200.0));
        assert_eq!(within((0.0, 0.0), 1.0, Fit::Fill), (0.0, 0.0, 100.0, 200.0));
        assert_eq!(within((0.0, 1.0), 1.0, Fit::Fill), (0.0, -100.0, 100.0, 200.0));
        assert_eq!(within((1.0, 1.0), 1.5, Fit::Fill), (-50.0, -200.0, 150.0, 300.0));
        // It always fills its room, however small it is said to be.
        assert_eq!(within((1.0, 0.0), 0.2, Fit::Fill), (0.0, 0.0, 100.0, 200.0));
        // Seen whole, what is left is alike at both sides, until it is so large that it has none.
        assert_eq!(within((0.0, 0.0), 1.0, Fit::Whole), (25.0, 0.0, 50.0, 100.0));
        assert_eq!(within((0.0, 1.0), 1.5, Fit::Whole), (12.5, -50.0, 75.0, 150.0));
    }

    #[test]
    fn a_picture_has_so_many_dots_to_an_inch_as_it_is_large() {
        let mut bytes = std::io::Cursor::new(Vec::new());
        image::RgbImage::new(600, 300).write_to(&mut bytes, image::ImageFormat::Png).unwrap();
        let picture = shown(kind_of(bytes.into_inner(), "png").unwrap(), 0.5);
        let room = Rect { width: 144.0, height: 72.0, ..ROOM };
        let dots = |framed: Framed| picture.dots(&room, &framed).unwrap().round();
        assert_eq!(dots(Framed::default()), 300.0);
        assert_eq!(dots(Framed { enlarged: 2.0, ..Framed::default() }), 150.0);
        assert_eq!(picture.dots(&Rect { width: 72.0, ..room }, &Framed::default()).unwrap().round(), 300.0);
        assert_eq!(sun("").dots(&room, &Framed::default()), None);
    }
}
