//! Pictures as they are put on a page: read from their files once, cut to
//! what shows them, and turned. Of one that is seen through in places, what is
//! seen of it has an outline, which text can go along.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};

use resvg::tiny_skia;
use typst::foundations::{Bytes, Smart};
use typst::layout::{Abs, Angle, Frame, FrameItem, GroupItem, Point, Size, Transform};
use typst::syntax::Span;
use typst::visualize::{ExchangeFormat, Image, ImageKind, RasterImage, SvgImage};

use super::shapes::{Shape, turned};
use super::sheet::{Fit, Rect};

/// The most pictures remembered.
const REMEMBERED: usize = 400;
/// An outline is found in a small copy of the picture, so many points high or wide.
const SMALL: u32 = 160;
/// What shows less than this of itself is not seen, of 255.
const SEEN: u8 = 24;

/// The points that what is seen of a picture lies within, in parts of its
/// width and its height; none of a picture that nothing is seen through.
type Seen = Option<Vec<(f64, f64)>>;

/// A picture that was read.
#[derive(Debug, Clone)]
pub struct Shown {
    pub image: Image,
    /// Its height in parts of its width.
    pub tall: f64,
    seen: Arc<OnceLock<Seen>>,
}

/// How a picture stands in its room.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Framed {
    pub fit: Fit,
    pub shape: Shape,
    pub corners: f64,
    /// Turned about its middle by so many degrees.
    pub turn: f64,
}

impl PartialEq for Shown {
    fn eq(&self, other: &Self) -> bool {
        self.image == other.image
    }
}

/// Reads a picture from the folder it is kept in; nothing where there is no
/// such file, or none that can be shown. A file is what its name says, and
/// so it is read once.
pub fn load(folder: &Path, hash: &str, extension: &str, alt: &str) -> Option<Shown> {
    type Known = HashMap<PathBuf, Option<(ImageKind, Arc<OnceLock<Seen>>)>>;
    static READ: OnceLock<Mutex<Known>> = OnceLock::new();
    let file = crate::library::figures::file_of(folder, hash)?;
    let known = READ.get_or_init(Default::default);
    let there = known.lock().unwrap_or_else(|e| e.into_inner()).get(&file).cloned();
    let (kind, seen) = there.unwrap_or_else(|| {
        let read = std::fs::read(&file).map_err(|e| e.to_string()).and_then(|bytes| kind_of(bytes, extension));
        let kind = read.inspect_err(|e| tracing::warn!("a picture could not be read: {e}")).ok();
        let kind = kind.map(|kind| (kind, Arc::default()));
        let mut known = known.lock().unwrap_or_else(|e| e.into_inner());
        if known.len() >= REMEMBERED {
            known.clear();
        }
        known.insert(file, kind.clone());
        kind
    })?;
    let alt = Some(alt.trim()).filter(|a| !a.is_empty()).map(Into::into);
    let image = Image::new(kind, alt, Smart::Auto);
    let (width, height) = (image.width(), image.height());
    (width > 0.0 && height > 0.0).then(|| Shown { image, tall: height / width, seen })
}

fn kind_of(bytes: Vec<u8>, extension: &str) -> Result<ImageKind, String> {
    let bytes = Bytes::new(bytes);
    match ExchangeFormat::detect(&bytes) {
        Some(format) => Ok(RasterImage::plain(bytes, format).map_err(|e| e.to_string())?.into()),
        None if extension == "svg" => Ok(SvgImage::new(bytes).map_err(|e| format!("{e:?}"))?.into()),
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

/// How large a picture is in its room, where it stands in the middle of it.
fn within(tall: f64, room: &Rect, fit: Fit) -> Rect {
    let Rect { x, y, width, height } = *room;
    let by_width = (width * tall > height) == (fit == Fit::Fill);
    let (w, h) = if by_width { (width, width * tall) } else { (height / tall, height) };
    Rect { x: x + (width - w) / 2.0, y: y + (height - h) / 2.0, width: w, height: h }
}

impl Framed {
    /// The points a picture goes through in a room: those of what it is cut
    /// to, or of what is seen of it.
    pub fn points(&self, shown: Option<&Shown>, room: &Rect) -> Vec<(f64, f64)> {
        let seen = shown.filter(|_| self.shape == Shape::Square).and_then(|shown| {
            let seen = shown.seen.get_or_init(|| seen(shown.image.kind())).as_ref()?;
            let Rect { x, y, width, height } = within(shown.tall, room, self.fit);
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
        let seen = || shown.and_then(|shown| shown.seen.get_or_init(|| seen(shown.image.kind())).as_ref());
        self.shape == Shape::Square && self.turn == 0.0 && seen().is_none()
    }
}

impl Shown {
    /// Puts the picture into a room of a page.
    pub fn onto(&self, frame: &mut Frame, room: &Rect, framed: &Framed) {
        let Rect { x, y, width, height } = *room;
        if width <= 0.0 || height <= 0.0 {
            return;
        }
        let size = |w: f64, h: f64| Size::new(Abs::pt(w), Abs::pt(h));
        let point = |x: f64, y: f64| Point::new(Abs::pt(x), Abs::pt(y));
        let whole = within(self.tall, &Rect { x: 0.0, y: 0.0, width, height }, framed.fit);
        let mut within = Frame::hard(size(width, height));
        let item = FrameItem::Image(self.image.clone(), size(whole.width, whole.height), Span::detached());
        within.push(point(whole.x, whole.y), item);
        if framed.fit == Fit::Fill || framed.shape != Shape::Square || framed.corners > 0.0 {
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

    /// A round sun on nothing, or on a ground.
    fn sun(ground: &str) -> Shown {
        let svg = format!(
            r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">{ground}<circle cx="150" cy="150" r="90" fill="#c2543a"/></svg>"##
        );
        let kind = kind_of(svg.into_bytes(), "svg").unwrap();
        Shown { image: Image::new(kind, None, Smart::Auto), tall: 1.0, seen: Arc::default() }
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
        let kind = kind_of(bytes.into_inner(), "png").unwrap();
        let shown = Shown { image: Image::new(kind, None, Smart::Auto), tall: 0.5, seen: Arc::default() };
        let room = Rect { height: 50.0, ..ROOM };
        let o = Outline::of(&Framed::default().points(Some(&shown), &room), 0.0);
        assert!((o.room.width - 25.0).abs() < 1.0 && (o.room.height - 50.0).abs() < 0.01, "{:?}", o.room);
    }
}
