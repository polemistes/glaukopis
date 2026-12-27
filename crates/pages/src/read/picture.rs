//! Pictures as they are put on a page: read from their files once, without a
//! colour that is to be seen through (`cleared.rs`), made grey
//! or of one ink where that is said (`toned.rs`), cut to what shows them, and
//! turned. Of one that is seen through in places, what is seen of it has an
//! outline, which text can go along.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};

use image::ImageEncoder;
use resvg::tiny_skia;
use typst::foundations::{Bytes, Label, Smart};
use typst::layout::{Abs, Angle, Frame, FrameItem, GroupItem, Point, Size, Transform};
use typst::syntax::Span;
use typst::utils::PicoStr;
use typst::visualize::{ExchangeFormat, Image, ImageKind, RasterFormat, RasterImage};

use super::cleared::Cleared;
use super::letters;
use super::shapes::{Shape, Side, sides_through, turned};
use super::sheet::{Fit, Rect};
use super::toned::Toned;

/// The most pictures remembered.
const REMEMBERED: usize = 400;
/// An outline is found in a small copy of the picture, so many points high or wide.
const SMALL: u32 = 160;
/// What shows less than this of itself is not seen, of 255.
const SEEN: u8 = 24;
/// So many dots to an inch are enough of a picture that the window shows or
/// prints. One that has more is made smaller for that, where it is wider than
/// this, and in steps of so many dots, so that one whose width is dragged is
/// not made again at every move.
const ENOUGH: f64 = 300.0;
const STEP: f64 = 400.0;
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
    /// As it is in its file, without a colour that is seen through, whatever colours it was made: that is what it is
    /// seen to be.
    own: Arc<Made>,
    /// What `image` is. As long as this is here it is remembered ([`load`]).
    _of: Arc<Made>,
}

/// A picture as it was read, or as it was made of one that was.
#[derive(Debug)]
struct Made {
    image: Image,
    seen: OnceLock<Seen>,
}

impl Made {
    fn seen(&self) -> Option<&Vec<(f64, f64)>> {
        self.seen.get_or_init(|| seen(self.image.kind())).as_ref()
    }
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
    /// How much of it shows, 1 for all.
    pub opacity: f64,
}

impl Default for Framed {
    fn default() -> Self {
        Framed {
            fit: Fit::Fill,
            shape: Shape::Square,
            corners: 0.0,
            turn: 0.0,
            show: (0.5, 0.5),
            enlarged: 1.0,
            opacity: 1.0,
        }
    }
}

impl PartialEq for Shown {
    fn eq(&self, other: &Self) -> bool {
        self.image == other.image
    }
}

/// Reads a picture from the folder it is kept in, without a colour and made of
/// others where that is said; nothing where there is no such file, or none that can be
/// shown. A file is what its name says, and so it is read once, and made of
/// other colours once for each that it is to have. Of many, those are let go of that nobody has any more, and never one
/// that a document shows: it would be read again at every change of that.
pub fn load(
    folder: &Path,
    (hash, extension): (&str, &str),
    alt: &str,
    (cleared, toned): (Option<Cleared>, Option<Toned>),
) -> Option<Shown> {
    type Key = (PathBuf, Option<Cleared>, Option<Toned>);
    type Known = HashMap<Key, Option<Arc<Made>>>;
    static READ: OnceLock<Mutex<Known>> = OnceLock::new();
    let file = glaukopis_base::pictures::file_of(folder, hash)?;
    let known = READ.get_or_init(Default::default);
    let once = |key: Key, make: &dyn Fn() -> Option<ImageKind>| {
        let there = known.lock().unwrap_or_else(|e| e.into_inner()).get(&key).cloned();
        there.unwrap_or_else(|| {
            let made = make().map(|kind| Arc::new(Made { image: Image::plain(kind), seen: OnceLock::new() }));
            let mut known = known.lock().unwrap_or_else(|e| e.into_inner());
            if known.len() >= REMEMBERED {
                known.retain(|_, made| made.as_ref().is_none_or(|made| Arc::strong_count(made) > 1));
            }
            known.insert(key, made.clone());
            made
        })
    };
    let read = || {
        once((file.clone(), None, None), &|| {
            let read = std::fs::read(&file).map_err(|e| e.to_string()).and_then(|bytes| kind_of(bytes, extension));
            read.inspect_err(|e| tracing::warn!("a picture could not be read: {e}")).ok()
        })
    };
    let own = match cleared {
        Some(of) => once((file.clone(), cleared, None), &|| Some(of.made(read()?.image.kind())))?,
        None => read()?,
    };
    let made = match toned {
        Some(toned) => once((file.clone(), cleared, Some(toned)), &|| Some(toned.made(own.image.kind())))?,
        None => own.clone(),
    };
    let alt = Some(alt.trim()).filter(|a| !a.is_empty()).map(Into::into);
    let image = Image::new(made.image.kind().clone(), alt, Smart::Auto);
    let (width, height) = (image.width(), image.height());
    (width > 0.0 && height > 0.0).then(|| Shown { image, tall: height / width, own, _of: made })
}

fn kind_of(bytes: Vec<u8>, extension: &str) -> Result<ImageKind, String> {
    let bytes = Bytes::new(bytes);
    match ExchangeFormat::detect(&bytes) {
        Some(format) => Ok(RasterImage::plain(bytes, format).map_err(|e| e.to_string())?.into()),
        None if extension == "svg" => Ok(letters::drawing(bytes.to_vec())?.into()),
        None => Err(format!("no picture of a kind that can be shown: {extension}")),
    }
}

/// A picture so many dots wide, as a JPEG, or as a PNG where it is seen through; nothing where that cannot be made.
fn smaller(raster: &RasterImage, width: u32) -> Option<ImageKind> {
    let image = raster.dynamic();
    let height = (u64::from(image.height()) * u64::from(width) / u64::from(image.width()).max(1)).max(1) as u32;
    let small = image.resize_exact(width, height, image::imageops::FilterType::Triangle);
    let mut bytes = std::io::Cursor::new(Vec::new());
    let written = if small.color().has_alpha() {
        small.write_to(&mut bytes, image::ImageFormat::Png)
    } else {
        let small = if small.color().has_color() {
            small.to_rgb8().into()
        } else {
            image::DynamicImage::from(small.to_luma8())
        };
        let mut encoder = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut bytes, 88);
        // The colours it was taken in, where they are still those.
        let space: &[u8] = if small.color().has_color() { b"RGB " } else { b"GRAY" };
        if let Some(icc) = raster.icc().filter(|icc| icc.get(16..20) == Some(space)) {
            let _ = encoder.set_icc_profile(icc.to_vec());
        }
        small.write_with_encoder(encoder)
    };
    written.inspect_err(|e| tracing::warn!("a picture could not be made smaller: {e}")).ok()?;
    kind_of(bytes.into_inner(), "").ok()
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

    /// What it is cut to: nothing of a line, which has nothing within it.
    pub fn cut(&self) -> &Shape {
        if self.shape.is_square() { &Shape::Square } else { &self.shape }
    }

    /// Some of a picture may be too much for its room, or its room is another than square.
    fn is_cut(&self) -> bool {
        self.fit == Fit::Fill || !self.shape.is_square() || self.corners > 0.0 || self.larger() > 1.0
    }

    /// The lines about a picture in a room: those of what it is cut to, or of
    /// what is seen of it.
    pub fn sides(&self, shown: Option<&Shown>, room: &Rect) -> Vec<Side> {
        let seen = shown.filter(|_| self.shape.is_square()).and_then(|shown| {
            let seen = shown.own.seen()?;
            let Rect { x, y, width, height } = self.within(shown.tall, room);
            let at = |(a, b): &(f64, f64)| {
                let (a, b) = (x + a * width, y + b * height);
                (a.clamp(room.x, room.x + room.width), b.clamp(room.y, room.foot()))
            };
            Some(sides_through(&seen.iter().map(at).collect::<Vec<_>>()))
        });
        let mut sides = seen.unwrap_or_else(|| self.cut().sides(room));
        turned(sides.as_flattened_mut(), (room.x + room.width / 2.0, room.y + room.height / 2.0), self.turn);
        sides
    }

    /// It takes all of its room, and nothing beside it.
    pub fn is_square(&self, shown: Option<&Shown>) -> bool {
        let seen = || shown.and_then(|shown| shown.own.seen());
        self.shape.is_square() && self.turn == 0.0 && seen().is_none()
    }
}

impl Framed {
    /// How much of it shows, in hundredths.
    fn shows(&self) -> u32 {
        if self.opacity.is_finite() { (self.opacity.clamp(0.0, 1.0) * 100.0).round() as u32 } else { 100 }
    }

    /// All of a picture is seen in a room, as it is, and nothing but that.
    pub fn is_whole(&self, shown: &Shown, room: &Rect) -> bool {
        let whole = self.within(shown.tall, room);
        let same = (whole.width - room.width).abs() < 0.5 && (whole.height - room.height).abs() < 0.5;
        same && self.shape.is_square() && self.corners <= 0.0 && self.turn == 0.0 && self.shows() == 100
    }
}

impl Shown {
    /// The picture as a file that any program can read, where it is one of those kinds, and what kind.
    pub fn file(&self) -> Option<(&[u8], &'static str)> {
        let ImageKind::Raster(image) = self.image.kind() else { return None };
        match image.format() {
            RasterFormat::Exchange(ExchangeFormat::Jpg) => Some((image.data(), "jpeg")),
            RasterFormat::Exchange(ExchangeFormat::Png) => Some((image.data(), "png")),
            _ => None,
        }
    }

    /// How many dots to an inch of the page it has in a room; none of a drawing, which has no dots.
    pub fn dots(&self, room: &Rect, framed: &Framed) -> Option<f64> {
        let ImageKind::Raster(image) = self.own.image.kind() else { return None };
        let wide = framed.within(self.tall, room).width;
        (wide > 0.0).then(|| f64::from(image.width()) * 72.0 / wide)
    }

    /// The picture with no more dots than are seen of it where it stands so
    /// wide, in points: a page with a photograph on it would else be some
    /// megabytes, and a book of them more than the window can hold as it
    /// prints. Made once for each size.
    fn lighter(&self, width: f64) -> Image {
        type Made = HashMap<(u128, u32), Option<Image>>;
        static MADE: OnceLock<Mutex<Made>> = OnceLock::new();
        let wanted = ((width / 72.0 * ENOUGH / STEP).ceil() * STEP).clamp(STEP, f64::from(u32::MAX)) as u32;
        let ImageKind::Raster(raster) = self.image.kind() else { return self.image.clone() };
        if f64::from(raster.width()) < f64::from(wanted) * 1.25 {
            return self.image.clone();
        }
        let key = (typst::utils::hash128(&self.image), wanted);
        let made = MADE.get_or_init(Default::default);
        let there = made.lock().unwrap_or_else(|e| e.into_inner()).get(&key).cloned();
        let small = there.unwrap_or_else(|| {
            let small =
                smaller(raster, wanted).map(|kind| Image::new(kind, self.image.alt().map(Into::into), Smart::Auto));
            let mut made = made.lock().unwrap_or_else(|e| e.into_inner());
            if made.len() >= REMEMBERED {
                made.clear();
            }
            made.insert(key, small.clone());
            small
        });
        small.unwrap_or_else(|| self.image.clone())
    }

    /// Puts the picture into a room of a page: `light`, with no more dots than are seen there.
    pub fn onto(&self, frame: &mut Frame, room: &Rect, framed: &Framed, light: bool) {
        let Rect { x, y, width, height } = *room;
        if width <= 0.0 || height <= 0.0 {
            return;
        }
        let size = |w: f64, h: f64| Size::new(Abs::pt(w), Abs::pt(h));
        let point = |x: f64, y: f64| Point::new(Abs::pt(x), Abs::pt(y));
        let whole = framed.within(self.tall, &Rect { x: 0.0, y: 0.0, width, height });
        let mut within = Frame::hard(size(width, height));
        let image = if light { self.lighter(whole.width) } else { self.image.clone() };
        let item = FrameItem::Image(image, size(whole.width, whole.height), Span::detached());
        within.push(point(whole.x, whole.y), item);
        if framed.is_cut() {
            within.clip(framed.cut().curve(width, height, framed.corners));
        }
        if framed.shows() < 100 {
            thinned(&mut within, framed.shows());
        }
        push_turned(frame, (x, y), within, framed.turn);
    }
}

/// What the name of a group begins with of which only so much shows, before how much that is, in parts of one. Typst
/// has no word for it: what writes a page out reads it there (`shows`, `drawn`).
const SHOWS: &str = "glaukopis-shows-";

/// Has so many hundredths of what is in a frame show, all of it as one.
fn thinned(frame: &mut Frame, hundredths: u32) {
    let name = format!("{SHOWS}{}", f64::from(hundredths) / 100.0);
    if let Some(label) = Label::new(PicoStr::intern(&name)) {
        frame.label(label);
    }
}

/// How much of a group shows, where that is not all of it.
pub fn shows(group: &GroupItem) -> Option<f32> {
    group.label?.resolve().strip_prefix(SHOWS)?.parse().ok()
}

/// A page as a drawing, with as much of each thing on it as shows.
pub fn drawn(page: &typst_layout::Page) -> String {
    let svg = typst_svg::svg(page, &typst_svg::SvgOptions::default());
    let named = format!("data-typst-label=\"{SHOWS}");
    if svg.contains(&named) { svg.replace(&named, "opacity=\"") } else { svg }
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
    use super::super::standing::Standing;
    use super::*;

    const ROOM: Rect = Rect { x: 10.0, y: 20.0, width: 100.0, height: 100.0 };

    fn shown(own: ImageKind, tall: f64) -> Shown {
        let own = Arc::new(Made { image: Image::plain(own), seen: OnceLock::new() });
        Shown { image: own.image.clone(), tall, _of: own.clone(), own }
    }

    #[test]
    fn a_picture_for_the_window_has_no_more_dots_than_are_seen_of_it() {
        let photograph = image::DynamicImage::ImageRgb8(image::RgbImage::from_fn(3000, 1500, |x, y| {
            image::Rgb([(x % 251) as u8, (y % 241) as u8, 90])
        }));
        let mut bytes = std::io::Cursor::new(Vec::new());
        photograph.write_to(&mut bytes, image::ImageFormat::Jpeg).unwrap();
        let shown = shown(kind_of(bytes.into_inner(), "jpg").unwrap(), 0.5);
        // Two inches wide: six hundred dots, and the next step over that.
        let small = shown.lighter(144.0);
        assert_eq!((small.width(), small.height()), (800.0, 400.0));
        assert_eq!(shown.lighter(140.0), small, "the same for nearly as wide a one");
        assert_eq!(shown.lighter(700.0), shown.image, "one that has no more than that is as it is");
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
        let o = Outline::of(&framed.sides(Some(&sun_alone), &ROOM), 0.0);
        // Sixty wide in the middle of the hundred, and nothing over it.
        assert!((o.room.width - 60.0).abs() < 2.0 && (o.room.y - 40.0).abs() < 1.5, "{:?}", o.room);
        let (left, right) = o.between(69.0, 71.0).unwrap();
        assert!((left - 30.0).abs() < 1.5 && (right - 90.0).abs() < 1.5, "{left} {right}");
        // One that nothing is seen through is as its room.
        let whole = sun(r##"<rect width="300" height="300" fill="#f3ead8"/>"##);
        assert!(framed.is_square(Some(&whole)) && framed.is_square(None));
        assert_eq!(framed.sides(Some(&whole), &ROOM), Shape::Square.sides(&ROOM));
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
        let o = Outline::of(&Framed::default().sides(Some(&shown), &room), 0.0);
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

    /// Images that a document has are read once, however many there are, and those that none has any more are let go of.
    #[test]
    fn an_image_in_use_is_not_read_again() {
        let folder = tempfile::tempdir().unwrap();
        let written = |n: usize| {
            let dots = image::RgbImage::from_pixel(2, 2, image::Rgb([(n % 251) as u8, (n / 251) as u8, 90]));
            let mut bytes = std::io::Cursor::new(Vec::new());
            dots.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
            crate::page_tests::keep(folder.path(), bytes.into_inner(), "png")
        };
        let files: Vec<_> = (0..=REMEMBERED).map(written).collect();
        let cleared = Standing { transparent: Some("#ffffff".into()), ..Standing::default() };
        for made in [(None, None), (None, Some(Toned::Grey)), (Cleared::of(&cleared), None)] {
            let all = || -> Vec<Shown> {
                files.iter().map(|(hash, kind)| load(folder.path(), (hash, kind), "", made).unwrap()).collect()
            };
            let before = all();
            let again = all();
            let other = before
                .iter()
                .zip(&again)
                .filter(|(a, b)| !Arc::ptr_eq(&a.own, &b.own) || !Arc::ptr_eq(&a._of, &b._of))
                .count();
            assert_eq!(other, 0, "{made:?}");
            let gone = Arc::downgrade(&before[0].own);
            drop((before, again));
            let more = [REMEMBERED + 1, REMEMBERED + 2].map(written);
            let _more = more.map(|(hash, kind)| load(folder.path(), (&hash, kind), "", made).unwrap());
            assert!(gone.upgrade().is_none(), "{made:?}");
        }
    }
}
