//! Files of the library as figures: what an image holds, how large it is,
//! and the file a figure shows (ADR 0070).
//!
//! A figure names its file by the hash of what it holds. Every kind of
//! document that is made can hold PNG, JPEG and SVG, so a file of those kinds
//! is shown as it is. An image of another kind, GIF, WebP, TIFF or BMP, is
//! made into PNG, and a photograph that says it is to be turned before it is
//! shown is turned; what is made is a file of its own beside the one it was
//! made from, which stays as it was.
//!
//! An image is edited here too (ADR 0071): turned, flipped, cropped and
//! made lighter, darker or paler by the formulas the browser previews it
//! with; what is made is likewise a file of its own.

use std::io::Cursor;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};

use image::metadata::Orientation;
use image::{DynamicImage, ImageDecoder, ImageFormat, ImageReader};
use serde::{Deserialize, Serialize};

use crate::error::{Error, Result};
use crate::tr;

use super::{Library, attachments};

pub mod batch;
mod details;
pub mod fold;
pub mod rotate;
pub mod skew;
mod split;
pub use details::without_details;
pub use split::{Split, halves, split_in_two};

/// An image of the library, as what shows it, sends it or carries it needs it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Image {
    pub hash: String,
    /// What it is called, with its ending.
    pub name: String,
    /// The ending of its name, in small letters: what a figure names it by.
    pub extension: String,
    pub width: Option<u32>,
    pub height: Option<u32>,
    /// What it shows, in words.
    pub alt: String,
}

impl From<&super::FileView> for Image {
    fn from(view: &super::FileView) -> Self {
        Image {
            hash: view.hash.clone(),
            name: view.name.clone(),
            extension: view.name.rsplit_once('.').map(|(_, e)| e.to_ascii_lowercase()).unwrap_or_default(),
            width: view.width,
            height: view.height,
            alt: view.alt.clone(),
        }
    }
}

/// The file of the library with this hash, in the library at `library_dir`,
/// where it is there: what a figure that names it shows. The library need
/// not be held for it.
pub fn file_of(library_dir: &Path, hash: &str) -> Option<PathBuf> {
    let stored = attachments::find_by_hash(library_dir, hash)?;
    attachments::absolute(library_dir, &stored).ok().filter(|p| p.is_file())
}

/// Where the images of figures are found: the library, held or behind its lock.
pub trait Images {
    /// The image with this hash and where its file is, where the library has it there.
    fn image(&self, hash: &str) -> Option<(Image, PathBuf)>;
}

/// Where images that arrive from elsewhere are kept: the library behind its
/// lock, held only while one is kept, so that what fetches them does not
/// hold it meanwhile.
pub trait KeepImages: Images {
    /// Keeps an image that came from elsewhere, as it is, if it holds what
    /// its hash says and is of a kind a figure shows. Whether it is new.
    fn keep(&self, image: &Image, bytes: &[u8]) -> Result<bool>;
}

impl Images for Library {
    fn image(&self, hash: &str) -> Option<(Image, PathBuf)> {
        let record = self.files.get(hash)?;
        let path = attachments::absolute(&self.dir, &record.path).ok().filter(|p| p.is_file())?;
        let extension = record.name.rsplit_once('.').map(|(_, e)| e.to_ascii_lowercase()).unwrap_or_default();
        let image = Image {
            hash: record.hash.clone(),
            name: record.name.clone(),
            extension,
            width: record.width,
            height: record.height,
            alt: record.alt.clone(),
        };
        Some((image, path))
    }
}

impl Images for Mutex<Library> {
    fn image(&self, hash: &str) -> Option<(Image, PathBuf)> {
        self.lock().unwrap_or_else(PoisonError::into_inner).image(hash)
    }
}

impl KeepImages for Mutex<Library> {
    fn keep(&self, image: &Image, bytes: &[u8]) -> Result<bool> {
        self.lock().unwrap_or_else(PoisonError::into_inner).keep_image(image, bytes)
    }
}

/// The most one image may hold: what a server takes, unless it says otherwise.
pub const MAX_BYTES: u64 = 50 * 1024 * 1024;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Kind {
    Png,
    Jpeg,
    Svg,
    /// A kind that is read, and shown as PNG.
    Other(ImageFormat),
}

/// Whether what a file holds is a drawing (SVG).
pub fn is_svg(bytes: &[u8]) -> bool {
    let head = &bytes[..bytes.len().min(8192)];
    let Ok(text) = std::str::from_utf8(head).or_else(|e| std::str::from_utf8(&head[..e.valid_up_to()])) else {
        return false;
    };
    let text = text.trim_start_matches('\u{feff}').trim_start();
    if !text.starts_with('<') {
        return false;
    }
    // What stands before the picture itself: the declaration, remarks, the kind of document.
    let mut rest = text;
    loop {
        rest = rest.trim_start();
        if rest.starts_with("<?") {
            let Some(end) = rest.find("?>") else { return false };
            rest = &rest[end + 2..];
        } else if rest.starts_with("<!--") {
            let Some(end) = rest.find("-->") else { return false };
            rest = &rest[end + 3..];
        } else if rest.starts_with("<!") {
            let Some(end) = rest.find('>') else { return false };
            rest = &rest[end + 1..];
        } else {
            break;
        }
    }
    let Some(tag) = rest.strip_prefix('<') else { return false };
    let name: String = tag.chars().take_while(|c| !c.is_whitespace() && *c != '>' && *c != '/').collect();
    name == "svg" || name.ends_with(":svg")
}

/// What kind of image the bytes are, by what they hold and not by a name.
pub(crate) fn kind_of(bytes: &[u8]) -> Option<Kind> {
    match image::guess_format(bytes) {
        Ok(ImageFormat::Png) => Some(Kind::Png),
        Ok(ImageFormat::Jpeg) => Some(Kind::Jpeg),
        Ok(f @ (ImageFormat::Gif | ImageFormat::WebP | ImageFormat::Tiff | ImageFormat::Bmp)) => Some(Kind::Other(f)),
        _ => is_svg(bytes).then_some(Kind::Svg),
    }
}

pub(crate) fn not_a_picture() -> Error {
    Error::invalid(tr!("core-pictures-not-a-picture"))
}

pub(crate) fn too_large() -> Error {
    Error::invalid(tr!("core-pictures-too-large", most = MAX_BYTES >> 20))
}

fn unreadable(e: image::ImageError) -> Error {
    Error::invalid(tr!("core-pictures-unreadable", error = e.to_string()))
}

pub(crate) fn decode(bytes: &[u8], format: ImageFormat) -> Result<(DynamicImage, bool)> {
    let mut decoder = ImageReader::with_format(Cursor::new(bytes), format).into_decoder().map_err(unreadable)?;
    let orientation = decoder.orientation().unwrap_or(image::metadata::Orientation::NoTransforms);
    let mut picture = DynamicImage::from_decoder(decoder).map_err(unreadable)?;
    let turned = orientation != image::metadata::Orientation::NoTransforms;
    if turned {
        picture.apply_orientation(orientation);
    }
    Ok((picture, turned))
}

/// The quality a JPEG is made at where nothing says another: that of a
/// photograph turned upright and of an image edited.
const ENCODED_QUALITY: u8 = 93;

pub(crate) fn encode(picture: &DynamicImage, format: ImageFormat) -> Result<Vec<u8>> {
    match format {
        ImageFormat::Jpeg => encode_jpeg(picture, ENCODED_QUALITY),
        _ => {
            let mut out = Cursor::new(Vec::new());
            picture.write_to(&mut out, ImageFormat::Png).map_err(unreadable)?;
            Ok(out.into_inner())
        }
    }
}

/// The picture as a JPEG of this quality, 1 to 100.
pub(crate) fn encode_jpeg(picture: &DynamicImage, quality: u8) -> Result<Vec<u8>> {
    let mut out = Cursor::new(Vec::new());
    let encoder = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut out, quality.clamp(1, 100));
    // JPEG has neither transparency nor more than eight bits.
    DynamicImage::ImageRgb8(on_white(picture)).write_with_encoder(encoder).map_err(unreadable)?;
    Ok(out.into_inner())
}

/// The picture without its transparency, as it would look on white paper:
/// what is see-through takes the white, what is half so takes it by half.
fn on_white(picture: &DynamicImage) -> image::RgbImage {
    if !picture.color().has_alpha() {
        return picture.to_rgb8();
    }
    let rgba = picture.to_rgba8();
    image::RgbImage::from_fn(rgba.width(), rgba.height(), |x, y| {
        let [r, g, b, a] = rgba.get_pixel(x, y).0.map(u32::from);
        let over = |c: u32| ((c * a + 255 * (255 - a) + 127) / 255) as u8;
        image::Rgb([over(r), over(g), over(b)])
    })
}

pub(crate) fn dimensions(bytes: &[u8], format: ImageFormat) -> Option<(u32, u32)> {
    ImageReader::with_format(Cursor::new(bytes), format).into_dimensions().ok()
}

/// Whether the file at `path` holds an image a figure can show, of a kind
/// that is read, no larger than an image may be: an error that says why
/// where it does not. Read before the file is taken into the library, so
/// that what only says it is an image is not kept for one.
pub fn check_image_file(path: &Path) -> Result<()> {
    let size = std::fs::metadata(path).map_err(|e| Error::io(tr!("io-reading", path = path), e))?.len();
    if size > MAX_BYTES {
        return Err(too_large());
    }
    let bytes = std::fs::read(path).map_err(|e| Error::io(tr!("io-reading", path = path), e))?;
    kind_of(&bytes).map(|_| ()).ok_or_else(not_a_picture)
}

/// How large the image in a file is, in its pixels, read from its head
/// alone: nothing for a drawing, or for what cannot be read.
pub fn measure(path: &Path) -> Option<(u32, u32)> {
    ImageReader::open(path).ok()?.with_guessed_format().ok()?.into_dimensions().ok()
}

/// How large a drawing says it is: the width and height of its root, in
/// pixels where they are given so or without a unit, else those of its view
/// box. Nothing where neither can be read.
pub fn svg_size(bytes: &[u8]) -> Option<(f32, f32)> {
    let head = &bytes[..bytes.len().min(8192)];
    let text = String::from_utf8_lossy(head);
    let at = text.find("<svg").or_else(|| text.find(":svg"))?;
    let tag = &text[at..];
    let tag = &tag[..tag.find('>')?];
    let attribute = |name: &str| -> Option<&str> {
        let mut rest = tag;
        loop {
            let at = rest.find(name)?;
            let before = rest[..at].chars().last();
            rest = &rest[at + name.len()..];
            if !before.is_some_and(char::is_whitespace) {
                continue;
            }
            let value = rest.trim_start().strip_prefix('=')?.trim_start();
            let quote = value.chars().next()?;
            if quote != '"' && quote != '\'' {
                return None;
            }
            let value = &value[1..];
            return Some(&value[..value.find(quote)?]);
        }
    };
    let length = |value: &str| -> Option<f32> {
        let value = value.trim();
        let number = value.strip_suffix("px").unwrap_or(value);
        number.parse::<f32>().ok().filter(|n| n.is_finite() && *n > 0.0)
    };
    if let (Some(w), Some(h)) = (attribute("width").and_then(length), attribute("height").and_then(length)) {
        return Some((w, h));
    }
    let view: Vec<f32> = attribute("viewBox")?
        .split(|c: char| c.is_whitespace() || c == ',')
        .filter(|s| !s.is_empty())
        .filter_map(|s| s.parse().ok())
        .collect();
    match view[..] {
        [_, _, w, h] if w > 0.0 && h > 0.0 => Some((w, h)),
        _ => None,
    }
}

/// What a figure shows of a file: its content as it is to be stored, the
/// ending that says what kind that is, and how large the picture is.
pub type Prepared = (Vec<u8>, &'static str, Option<(u32, u32)>);

/// How an image Glaukopis makes is kept (the plan of Snippets, decision 13):
/// as it came, or as a JPEG of a quality. What Glaukopis cuts out of a page
/// or of a picture has no original: what it keeps is all there is, so how
/// it is kept is the writer's to say. A file that came as a file is never
/// handed to this: it is kept as it came.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum Keep {
    /// As it came: PNG stays PNG, which loses nothing.
    #[default]
    AsCame,
    /// A PNG, and what is made PNG of another kind, as a JPEG of this
    /// quality, 1 to 100, where that is smaller.
    Jpeg(u8),
}

/// The quality of a JPEG where JPEG is chosen and none is set.
pub const JPEG_QUALITY: u8 = 90;

impl Keep {
    /// The quality of a JPEG, where this is one.
    fn quality(self) -> Option<u8> {
        match self {
            Keep::AsCame => None,
            Keep::Jpeg(quality) => Some(quality),
        }
    }

    /// As the setting `snippetImages` says, `{ "format": "png" | "jpeg",
    /// "quality": 1 to 100 }`, read with care: as it came unless JPEG is
    /// chosen, the quality 90 where none is a number, and held to 1 to 100.
    pub fn of_setting(setting: &serde_json::Value) -> Keep {
        if setting.get("format").and_then(serde_json::Value::as_str) != Some("jpeg") {
            return Keep::AsCame;
        }
        let quality = setting
            .get("quality")
            .and_then(serde_json::Value::as_f64)
            .filter(|q| q.is_finite())
            .map_or(JPEG_QUALITY, |q| q.round().clamp(1.0, 100.0) as u8);
        Keep::Jpeg(quality)
    }

    /// As the settings of the writer say.
    pub fn of_settings(settings: &serde_json::Map<String, serde_json::Value>) -> Keep {
        settings.get("snippetImages").map_or(Keep::AsCame, Keep::of_setting)
    }
}

/// The content a figure shows of these bytes: the same bytes where they are
/// PNG, SVG, or a JPEG that stands upright; else PNG, or a JPEG turned
/// upright. An error where they are no image that can be read.
pub fn prepared(bytes: &[u8]) -> Result<Prepared> {
    prepared_as(bytes, Keep::AsCame)
}

/// What `prepared` gives, where what it makes, the copy of a picture a
/// figure cannot show as it is, is kept as `keep` says: what is made PNG
/// of GIF, WebP, TIFF or BMP is a JPEG of that quality instead, its
/// transparency laid on white, and a JPEG turned upright is made at that
/// quality, not the usual. Never larger than it would have been: where the
/// JPEG is not smaller than the PNG, the PNG is kept. What a figure shows
/// as it is, a PNG, a JPEG that stands upright and a drawing, is as it is:
/// a file that came as a file is not pressed again.
pub fn prepared_as(bytes: &[u8], keep: Keep) -> Result<Prepared> {
    match kind_of(bytes).ok_or_else(not_a_picture)? {
        Kind::Png => Ok((bytes.to_vec(), "png", dimensions(bytes, ImageFormat::Png))),
        Kind::Svg => Ok((bytes.to_vec(), "svg", None)),
        Kind::Jpeg => {
            // A photograph may say that it is to be turned before it is
            // shown. Not everything that sets a page heeds that: the picture
            // is turned here, once and for all.
            let upright = ImageReader::with_format(Cursor::new(bytes), ImageFormat::Jpeg)
                .into_decoder()
                .ok()
                .and_then(|mut d| d.orientation().ok())
                .is_none_or(|o| o == image::metadata::Orientation::NoTransforms);
            if upright {
                return Ok((bytes.to_vec(), "jpg", dimensions(bytes, ImageFormat::Jpeg)));
            }
            let (picture, _) = decode(bytes, ImageFormat::Jpeg)?;
            let size = (picture.width(), picture.height());
            let quality = keep.quality().unwrap_or(ENCODED_QUALITY);
            Ok((encode_jpeg(&picture, quality)?, "jpg", Some(size)))
        }
        Kind::Other(format) => {
            let (picture, _) = decode(bytes, format)?;
            let size = (picture.width(), picture.height());
            let png = encode(&picture, ImageFormat::Png)?;
            let (content, ending) = match keep {
                Keep::AsCame => (png, "png"),
                Keep::Jpeg(quality) => jpeg_unless_larger(&picture, quality, png)?,
            };
            Ok((content, ending, Some(size)))
        }
    }
}

/// What Glaukopis cut out of a page or of a picture, kept as `keep` says:
/// what `prepared_as` makes of it and, with JPEG chosen, a PNG, which has no
/// original but this, as a JPEG of that quality, its transparency laid on
/// white; its ending, `jpg`, says so. Never larger: where the JPEG is not
/// smaller than the PNG, the PNG is kept as it came.
pub fn cut_as(bytes: &[u8], keep: Keep) -> Result<Prepared> {
    match (keep, kind_of(bytes)) {
        (Keep::Jpeg(quality), Some(Kind::Png)) => {
            let size = dimensions(bytes, ImageFormat::Png);
            let (picture, _) = decode(bytes, ImageFormat::Png)?;
            let (content, ending) = jpeg_unless_larger(&picture, quality, bytes.to_vec())?;
            Ok((content, ending, size))
        }
        _ => prepared_as(bytes, keep),
    }
}

/// The picture as a JPEG of this quality, with its ending; but where that
/// is not smaller than the PNG it would be kept as, which is given, that,
/// with its own.
fn jpeg_unless_larger(picture: &DynamicImage, quality: u8, png: Vec<u8>) -> Result<(Vec<u8>, &'static str)> {
    let jpeg = encode_jpeg(picture, quality)?;
    Ok(if jpeg.len() < png.len() { (jpeg, "jpg") } else { (png, "png") })
}

/// A picture made smaller, for where it is only looked at: no wider than
/// `widest` points. Nothing, when it is small already, is a drawing, or
/// cannot be read.
pub fn lighter(bytes: &[u8], extension: &str, widest: u32) -> Option<Vec<u8>> {
    let format = match extension {
        "png" => ImageFormat::Png,
        "jpg" | "jpeg" => ImageFormat::Jpeg,
        _ => return None,
    };
    let (width, _) = dimensions(bytes, format)?;
    if width <= widest {
        return None;
    }
    let (picture, _) = decode(bytes, format).ok()?;
    let height = (u64::from(picture.height()) * u64::from(widest) / u64::from(picture.width())).max(1) as u32;
    let small = picture.resize_exact(widest, height, image::imageops::FilterType::Triangle);
    encode(&small, format).ok()
}

/// The name as it is shown: without what leads to the file, and with the
/// ending of what is kept.
pub fn shown_name(name: &str, extension: &str) -> String {
    let name = name.rsplit(['/', '\\']).next().unwrap_or(name).trim();
    let stem = match name.rsplit_once('.') {
        Some((stem, end)) if !stem.is_empty() && end.len() <= 5 => stem,
        _ => name,
    };
    let stem: String = stem.chars().filter(|c| !c.is_control()).take(120).collect();
    if stem.is_empty() {
        format!("{}.{extension}", tr!("core-pictures-unnamed"))
    } else {
        format!("{stem}.{extension}")
    }
}

// ---- an image edited (ADR 0071) ----

/// A rectangle cut out of the frame that shows, the image after its turns
/// and flips: fractions from 0 to 1 of that frame's width and height, so
/// that it means the same on the preview and on the full image.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Crop {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

impl Default for Crop {
    /// The whole frame.
    fn default() -> Self {
        Crop { x: 0.0, y: 0.0, width: 1.0, height: 1.0 }
    }
}

impl Crop {
    /// The pixels it cuts out of a frame of `width` by `height`, which is
    /// not empty: the left, the top, the width and the height, rounded as
    /// the interface rounds them, at least one pixel, and within the frame.
    /// A value that is no number is that of the whole frame.
    fn pixels(&self, width: u32, height: u32) -> (u32, u32, u32, u32) {
        let fraction = |v: f64, or: f64| if v.is_finite() { v.clamp(0.0, 1.0) } else { or };
        let along = |v: f64, size: u32| (v * f64::from(size)).round() as u32;
        let x = along(fraction(self.x, 0.0), width).min(width - 1);
        let y = along(fraction(self.y, 0.0), height).min(height - 1);
        let w = along(fraction(self.width, 1.0), width).clamp(1, width - x);
        let h = along(fraction(self.height, 1.0), height).clamp(1, height - y);
        (x, y, w, h)
    }

    fn is_whole(&self) -> bool {
        *self == Crop::default()
    }
}

/// The settings of one editing: what is done to an image, in this order.
/// Quarter turns clockwise, read modulo four; flips sideways and upside
/// down in the turned frame; a slight turn to straighten it (`angle`); a
/// crop in the frame that shows, which is the straightened one, as large as
/// the image was turned and flipped; brightness, contrast and saturation in
/// percent, 100 being the image as it is.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Edit {
    pub turns: u8,
    pub flip_x: bool,
    pub flip_y: bool,
    /// The slight turn that straightens a crooked scan, in tenths of a
    /// degree clockwise, −100 to 100, about the middle of the image: whole
    /// tenths, so that the same angle is the same number everywhere.
    pub angle: i16,
    pub crop: Option<Crop>,
    pub brightness: u16,
    pub contrast: u16,
    pub saturation: u16,
}

impl Default for Edit {
    /// Nothing changed.
    fn default() -> Self {
        Edit {
            turns: 0,
            flip_x: false,
            flip_y: false,
            angle: 0,
            crop: None,
            brightness: 100,
            contrast: 100,
            saturation: 100,
        }
    }
}

impl Edit {
    /// Whether it changes nothing.
    pub fn is_nothing(&self) -> bool {
        self.turns.is_multiple_of(4)
            && !self.flip_x
            && !self.flip_y
            && self.angle == 0
            && self.crop.is_none_or(|c| c.is_whole())
            && !self.changes_colours()
    }

    fn changes_colours(&self) -> bool {
        (self.brightness, self.contrast, self.saturation) != (100, 100, 100)
    }
}

/// What the interface needs of an image before it is edited.
#[derive(Debug, Clone, Default, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct EditFacts {
    /// How large the whole image is, upright, as it is shown.
    pub width: u32,
    pub height: u32,
    /// The ending of what an edit of it is kept as, `jpg` or `png`; `svg`
    /// for a drawing, which is not edited.
    pub ending: String,
    /// Whether it has pixels to edit: not a drawing.
    pub editable: bool,
    /// Whether it is larger than an image may be, so that it is edited only
    /// through a smaller copy.
    pub too_large: bool,
}

/// The side the preview of an edit is no larger than, in pixels.
pub const PREVIEW_LONGEST: u32 = 2400;
/// The longer side of the copy offered of an image too large to be edited.
pub const SMALLER_LONGEST: u32 = 4000;

fn not_editable() -> Error {
    Error::invalid(tr!("core-pictures-not-editable"))
}

/// What an edit of the file at `path` begins from: how large it is upright,
/// read from its head, what kind an edit of it is kept as, whether it can
/// be edited and whether it is too large to be. The pixels are not read.
pub fn edit_facts(path: &Path) -> Result<EditFacts> {
    use std::io::Read;
    let reading = |e| Error::io(tr!("io-reading", path = path), e);
    let size = std::fs::metadata(path).map_err(reading)?.len();
    let mut head = Vec::new();
    std::fs::File::open(path).map_err(reading)?.take(8192).read_to_end(&mut head).map_err(reading)?;
    let format = match kind_of(&head).ok_or_else(not_a_picture)? {
        Kind::Svg => {
            let (width, height) = svg_size(&head).unwrap_or_default();
            return Ok(EditFacts {
                width: width.round() as u32,
                height: height.round() as u32,
                ending: "svg".into(),
                editable: false,
                too_large: size > MAX_BYTES,
            });
        }
        Kind::Png => ImageFormat::Png,
        Kind::Jpeg => ImageFormat::Jpeg,
        Kind::Other(format) => format,
    };
    let file = std::io::BufReader::new(std::fs::File::open(path).map_err(reading)?);
    let mut decoder = ImageReader::with_format(file, format).into_decoder().map_err(unreadable)?;
    let (width, height) = decoder.dimensions();
    let across = matches!(
        decoder.orientation().unwrap_or(Orientation::NoTransforms),
        Orientation::Rotate90 | Orientation::Rotate270 | Orientation::Rotate90FlipH | Orientation::Rotate270FlipH
    );
    let (width, height) = if across { (height, width) } else { (width, height) };
    Ok(EditFacts { width, height, ending: kept_ending(format).into(), editable: true, too_large: size > MAX_BYTES })
}

/// The kind of image the bytes are, as they are decoded to be edited: an
/// error for a drawing, which has no pixels, and for what is no image.
fn editable_format(bytes: &[u8]) -> Result<ImageFormat> {
    match kind_of(bytes).ok_or_else(not_a_picture)? {
        Kind::Svg => Err(not_editable()),
        Kind::Png => Ok(ImageFormat::Png),
        Kind::Jpeg => Ok(ImageFormat::Jpeg),
        Kind::Other(format) => Ok(format),
    }
}

/// What an image made of one of this kind is kept as: a photograph as a
/// photograph, everything else as PNG, as a figure's copy is.
fn kept_format(format: ImageFormat) -> ImageFormat {
    if format == ImageFormat::Jpeg { ImageFormat::Jpeg } else { ImageFormat::Png }
}

fn kept_ending(format: ImageFormat) -> &'static str {
    if kept_format(format) == ImageFormat::Jpeg { "jpg" } else { "png" }
}

fn kept(picture: &DynamicImage, source: ImageFormat) -> Result<Prepared> {
    let content = encode(picture, kept_format(source))?;
    Ok((content, kept_ending(source), Some((picture.width(), picture.height()))))
}

/// The image made no larger than `longest` on its longer side, where it is larger.
fn at_most(picture: DynamicImage, longest: u32) -> DynamicImage {
    if picture.width().max(picture.height()) > longest {
        picture.resize(longest, longest, image::imageops::FilterType::Triangle)
    } else {
        picture
    }
}

/// The edit done to an upright image, in the record's order: the turns,
/// the flips in the turned frame, the slight turn that straightens it (the
/// image keeps its size), the crop in the frame that shows, then the
/// colours. The interface previews it with `scale(fx, fy)
/// rotate(turns × 90deg)`, which the browser applies from the right, the
/// turn first and then the flip: the two must agree.
pub fn apply(picture: DynamicImage, edit: &Edit) -> DynamicImage {
    let mut picture = match edit.turns % 4 {
        1 => picture.rotate90(),
        2 => picture.rotate180(),
        3 => picture.rotate270(),
        _ => picture,
    };
    if edit.flip_x {
        picture = picture.fliph();
    }
    if edit.flip_y {
        picture = picture.flipv();
    }
    picture = rotate::rotated(picture, edit.angle);
    if let Some(crop) = &edit.crop
        && picture.width() > 0
        && picture.height() > 0
    {
        let (x, y, w, h) = crop.pixels(picture.width(), picture.height());
        if (x, y, w, h) != (0, 0, picture.width(), picture.height()) {
            picture = picture.crop_imm(x, y, w, h);
        }
    }
    if edit.changes_colours() {
        // What has no transparency is given none.
        picture = if picture.color().has_alpha() {
            let mut rgba = picture.to_rgba8();
            colours(&mut rgba, edit.brightness, edit.contrast, edit.saturation);
            DynamicImage::ImageRgba8(rgba)
        } else {
            let mut rgb = picture.to_rgb8();
            colours(&mut rgb, edit.brightness, edit.contrast, edit.saturation);
            DynamicImage::ImageRgb8(rgb)
        };
    }
    picture
}

/// Brightness, contrast and saturation, in percent, by the formulas of the
/// browser's filter functions (Filter Effects Module Level 1, the shorthand
/// functions), so that what the preview shows is what is kept: on the
/// stored sRGB values as fractions, in this order, each step clamped before
/// the next, the alpha untouched.
fn colours<P>(picture: &mut image::ImageBuffer<P, Vec<u8>>, brightness: u16, contrast: u16, saturation: u16)
where
    P: image::Pixel<Subpixel = u8>,
{
    let b = f32::from(brightness) / 100.0;
    let c = f32::from(contrast) / 100.0;
    let s = f32::from(saturation) / 100.0;
    // Brightness and contrast act on each channel alone: they are worked
    // out once for each of its 256 values.
    let mut table = [0f32; 256];
    for (v, out) in table.iter_mut().enumerate() {
        let v = (v as f32 / 255.0 * b).clamp(0.0, 1.0);
        *out = ((v - 0.5) * c + 0.5).clamp(0.0, 1.0);
    }
    let matrix = [
        [0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
        [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
        [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s],
    ];
    let shade = |v: f32| (v * 255.0).round() as u8;
    for pixel in picture.pixels_mut() {
        let channels = pixel.channels_mut();
        let rgb = [table[usize::from(channels[0])], table[usize::from(channels[1])], table[usize::from(channels[2])]];
        let rgb = if saturation == 100 {
            rgb
        } else {
            matrix.map(|m| (m[0] * rgb[0] + m[1] * rgb[1] + m[2] * rgb[2]).clamp(0.0, 1.0))
        };
        for (channel, v) in channels.iter_mut().zip(rgb) {
            *channel = shade(v);
        }
    }
}

/// The bytes an image edited is kept as: decoded upright, as the browser
/// shows it, the edit applied, and encoded as a JPEG where it was one and
/// as PNG otherwise; an animated GIF by its first frame. An error for a
/// drawing, for what is no image, and for an edit that changes nothing.
pub fn edited(bytes: &[u8], edit: &Edit) -> Result<Prepared> {
    let format = editable_format(bytes)?;
    if edit.is_nothing() {
        return Err(Error::invalid(tr!("core-pictures-nothing-changed")));
    }
    let (picture, _) = decode(bytes, format)?;
    kept(&apply(picture, edit), format)
}

/// The image shown while it is edited: upright, no larger than `longest`
/// on its longer side, a JPEG for a JPEG and PNG for every other kind, so
/// that the browser shows what it does not read. One that is small enough
/// and upright already is as it is. The size given is the whole image's,
/// upright, not the preview's.
pub fn preview(bytes: &[u8], longest: u32) -> Result<Prepared> {
    let format = editable_format(bytes)?;
    let (picture, turned) = decode(bytes, format)?;
    let whole = (picture.width(), picture.height());
    let small = whole.0.max(whole.1) <= longest;
    if small && !turned && matches!(format, ImageFormat::Png | ImageFormat::Jpeg) {
        return Ok((bytes.to_vec(), kept_ending(format), Some(whole)));
    }
    let (content, ending, _) = kept(&at_most(picture, longest), format)?;
    Ok((content, ending, Some(whole)))
}

/// A smaller copy of an image, no larger than `longest` on its longer
/// side, kept as an edit of it would be. The size given is the copy's.
pub fn smaller(bytes: &[u8], longest: u32) -> Result<Prepared> {
    let format = editable_format(bytes)?;
    let (picture, _) = decode(bytes, format)?;
    kept(&at_most(picture, longest), format)
}

/// A copy of an image without what it says of itself (`without_details`),
/// kept as a copy of a file is: of the kind it was, measured.
pub fn without_details_copy(bytes: &[u8]) -> Result<Prepared> {
    let ending = details::ending_of(bytes)?;
    let content = without_details(bytes)?;
    let measured = match image::guess_format(&content) {
        Ok(format) => dimensions(&content, format),
        Err(_) => None,
    };
    Ok((content, ending, measured))
}

/// The name of a copy made of the file `name`: its stem with `word` after
/// it in brackets, and `ending`; counted up, `(word 2)`, `(word 3)`, while
/// `taken` says a name is. A stem that has the word already is counted on
/// from it rather than given it twice: *plate (edited).jpg* edited again
/// is *plate (edited 2).jpg*.
pub fn copy_name(name: &str, word: &str, ending: &str, taken: impl Fn(&str) -> bool) -> String {
    let shown = shown_name(name, ending);
    let stem = shown.strip_suffix(&format!(".{ending}")).unwrap_or(&shown);
    let (stem, mut count) = counted(stem, word).unwrap_or((stem, 0));
    loop {
        count += 1;
        let candidate =
            if count == 1 { format!("{stem} ({word}).{ending}") } else { format!("{stem} ({word} {count}).{ending}") };
        if !taken(&candidate) {
            return candidate;
        }
    }
}

/// The stem without the ` (word)` or ` (word n)` at its end, and the count
/// that was there, 1 for the word alone; nothing where it has none.
fn counted<'a>(stem: &'a str, word: &str) -> Option<(&'a str, u32)> {
    let (before, bracketed) = stem.strip_suffix(')')?.rsplit_once(" (")?;
    let rest = bracketed.strip_prefix(word)?;
    let count = if rest.is_empty() { 1 } else { rest.strip_prefix(' ')?.parse::<u32>().ok().filter(|n| *n >= 2)? };
    (!before.is_empty()).then_some((before, count))
}

#[cfg(test)]
pub(crate) mod fixtures {
    /// A picture of four points by three, in one colour.
    pub const PNG: [u8; 73] = [
        137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 4, 0, 0, 0, 3, 8, 2, 0, 0, 0, 59, 150,
        57, 145, 0, 0, 0, 16, 73, 68, 65, 84, 120, 218, 99, 56, 17, 160, 1, 71, 12, 56, 57, 0, 44, 54, 15, 1, 74, 169,
        232, 210, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
    ];

    pub const SVG: &str = "<?xml version=\"1.0\"?>\n<!-- a circle -->\n<svg xmlns=\"http://www.w3.org/2000/svg\" \
                           width=\"120\" height=\"80\" viewBox=\"0 0 120 80\"><circle cx=\"60\" cy=\"40\" r=\"30\" \
                           fill=\"#a33\"/></svg>";

    /// A picture of colour that does not repeat, as a photograph is: a
    /// PNG of it is large, a JPEG of it much smaller. `alpha` says how
    /// see-through each point is.
    pub fn grainy(width: u32, height: u32, alpha: impl Fn(u32, u32) -> u8) -> image::DynamicImage {
        let mut seed = 0x2545_f491_u32;
        let mut next = move || {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 24) as u8
        };
        image::DynamicImage::ImageRgba8(image::RgbaImage::from_fn(width, height, |x, y| {
            let base = ((x * 255 / width) as u8 / 2).saturating_add((y * 255 / height) as u8 / 2);
            image::Rgba([base.saturating_add(next() / 8), base, base.saturating_add(next() / 8), alpha(x, y)])
        }))
    }

    use exif::experimental::Writer;
    use exif::{Field, In, Rational, Tag, Value};
    use image::ImageEncoder;

    /// What a colour profile holds does not matter here, only that it is kept.
    pub fn profile() -> Vec<u8> {
        b"a profile of colours, as a camera writes one ".repeat(20)
    }

    pub fn ascii(tag: Tag, text: &str) -> Field {
        Field { tag, ifd_num: In::PRIMARY, value: Value::Ascii(vec![text.as_bytes().to_vec()]) }
    }

    pub fn rationals(tag: Tag, parts: &[(u32, u32)]) -> Field {
        let value = Value::Rational(parts.iter().map(|&(num, denom)| Rational { num, denom }).collect());
        Field { tag, ifd_num: In::PRIMARY, value }
    }

    /// What a telephone says of a photograph: where, when, with what, by
    /// whom, and which way it was held.
    pub fn photograph_fields(orientation: u16) -> Vec<Field> {
        vec![
            ascii(Tag::Make, "Samsung"),
            ascii(Tag::Model, "Galaxy S22 Ultra"),
            ascii(Tag::DateTime, "2026:11:15 14:03:22"),
            ascii(Tag::Artist, "Someone"),
            ascii(Tag::GPSLatitudeRef, "N"),
            rationals(Tag::GPSLatitude, &[(59, 1), (54, 1), (3000, 100)]),
            ascii(Tag::GPSLongitudeRef, "E"),
            rationals(Tag::GPSLongitude, &[(10, 1), (45, 1), (0, 1)]),
            Field { tag: Tag::Orientation, ifd_num: In::PRIMARY, value: Value::Short(vec![orientation]) },
        ]
    }

    /// The Exif of those, as a TIFF.
    pub fn photograph_exif(orientation: u16) -> Vec<u8> {
        let fields = photograph_fields(orientation);
        let mut writer = Writer::new();
        for field in &fields {
            writer.push_field(field);
        }
        let mut tiff = std::io::Cursor::new(Vec::new());
        writer.write(&mut tiff, false).unwrap();
        tiff.into_inner()
    }

    /// The fields of the Exif an image holds, where it holds one.
    pub fn exif_tags(bytes: &[u8]) -> Option<Vec<Tag>> {
        let exif = exif::Reader::new().read_from_container(&mut std::io::Cursor::new(bytes)).ok()?;
        Some(exif.fields().map(|f| f.tag).collect())
    }

    /// Fails where the image says anything of where, when, with what or
    /// by whom it was made, as `photograph` and its kin say it.
    pub fn says_nothing_of_where_or_with_what(bytes: &[u8]) {
        let tags = exif_tags(bytes).unwrap_or_default();
        for tag in [Tag::Make, Tag::Model, Tag::DateTime, Tag::Artist, Tag::GPSLatitude, Tag::GPSLongitude] {
            assert!(!tags.contains(&tag), "{tag} is still there: {tags:?}");
        }
        let text = String::from_utf8_lossy(bytes);
        for word in ["Samsung", "Galaxy", "Someone", "2026:11:15", "xmpmeta", "Photoshop", "a remark"] {
            assert!(!text.contains(word), "{word} is still there");
        }
    }

    pub fn segment(marker: u8, contents: &[u8]) -> Vec<u8> {
        let mut out = vec![0xff, marker];
        out.extend_from_slice(&((contents.len() + 2) as u16).to_be_bytes());
        out.extend_from_slice(contents);
        out
    }

    /// A JPEG of a picture with a colour profile, and nothing else said.
    pub fn plain_jpeg() -> Vec<u8> {
        let mut plain = std::io::Cursor::new(Vec::new());
        let mut encoder = image::codecs::jpeg::JpegEncoder::new_with_quality(&mut plain, 90);
        encoder.set_icc_profile(profile()).unwrap();
        image::DynamicImage::ImageRgb8(grainy(48, 32, |_, _| 255).to_rgb8()).write_with_encoder(encoder).unwrap();
        plain.into_inner()
    }

    /// A JPEG as a telephone writes one: its picture with a colour profile,
    /// and before it an Exif of where, when and with what, XMP, IPTC, a
    /// remark and what says another picture follows; after its end that
    /// other picture, with an Exif of its own.
    pub fn photograph(orientation: u16) -> Vec<u8> {
        photograph_of(&plain_jpeg(), orientation)
    }

    /// The JPEG `plain` as `photograph` makes one.
    pub fn photograph_of(plain: &[u8], orientation: u16) -> Vec<u8> {
        let mut said = Vec::new();
        said.extend(segment(0xe1, &[b"Exif\0\0".as_slice(), &photograph_exif(orientation)].concat()));
        said.extend(segment(
            0xe1,
            b"http://ns.adobe.com/xap/1.0/\0<x:xmpmeta><dc:creator>Someone</dc:creator></x:xmpmeta>",
        ));
        said.extend(segment(0xed, b"Photoshop 3.0\08BIM\x04\x04\0\0\0\0\0\x0cSomeone, Oslo"));
        said.extend(segment(0xfe, b"a remark by Someone"));
        said.extend(segment(0xe2, b"MPF\0MM\0\x2a\0\0\0\x08\0\0"));
        let mut out = plain[..2].to_vec();
        out.extend(said);
        out.extend_from_slice(&plain[2..]);
        let mut other = vec![0xff, 0xd8];
        other.extend(segment(0xe1, &[b"Exif\0\0".as_slice(), &photograph_exif(1)].concat()));
        other.extend_from_slice(&plain[2..]);
        out.extend(other);
        out
    }
}

#[cfg(test)]
mod tests {
    use super::fixtures::{PNG, SVG, grainy};
    use super::*;

    #[test]
    fn what_is_a_drawing() {
        assert!(is_svg(SVG.as_bytes()));
        assert!(is_svg(b"\xef\xbb\xbf<svg xmlns=\"http://www.w3.org/2000/svg\"/>"));
        assert!(is_svg(b"<!DOCTYPE svg PUBLIC \"-//W3C//DTD SVG 1.1//EN\" \"x\"><svg:svg/>"));
        assert!(!is_svg(b"<svgx/>"));
        assert!(!is_svg(b"svg"));
        assert!(!is_svg(b"<?xml version=\"1.0\"?><html/>"));
    }

    #[test]
    fn what_a_figure_shows_of_an_image() {
        assert_eq!(prepared(&PNG).unwrap(), (PNG.to_vec(), "png", Some((4, 3))));
        assert_eq!(prepared(SVG.as_bytes()).unwrap(), (SVG.as_bytes().to_vec(), "svg", None));
        let picture = DynamicImage::ImageRgb8(image::RgbImage::from_pixel(6, 5, image::Rgb([10, 120, 200])));
        for format in [ImageFormat::Gif, ImageFormat::Bmp, ImageFormat::Tiff, ImageFormat::WebP] {
            let mut bytes = Cursor::new(Vec::new());
            picture.write_to(&mut bytes, format).unwrap();
            let (made, ending, size) = prepared(bytes.get_ref()).unwrap();
            assert_eq!((ending, size), ("png", Some((6, 5))), "{format:?}");
            let read = image::load_from_memory(&made).unwrap();
            assert_eq!(read.to_rgb8().get_pixel(3, 3).0, [10, 120, 200], "{format:?}");
        }
        // A photograph stays what it is.
        let mut bytes = Cursor::new(Vec::new());
        picture.write_to(&mut bytes, ImageFormat::Jpeg).unwrap();
        assert_eq!(prepared(bytes.get_ref()).unwrap().0, *bytes.get_ref());
        assert!(prepared(b"not a picture at all").is_err());
        assert!(prepared(b"<html><body><svg/></body></html>").is_err());
        assert!(prepared(b"").is_err());
    }

    #[test]
    fn a_large_picture_is_made_lighter_for_looking_at() {
        let picture = DynamicImage::ImageRgb8(image::RgbImage::from_fn(900, 600, |x, y| {
            image::Rgb([(x % 256) as u8, (y % 256) as u8, ((x + y) % 256) as u8])
        }));
        for (format, extension) in [(ImageFormat::Png, "png"), (ImageFormat::Jpeg, "jpg")] {
            let mut bytes = Cursor::new(Vec::new());
            picture.write_to(&mut bytes, format).unwrap();
            let small = lighter(bytes.get_ref(), extension, 300).unwrap();
            assert_eq!(dimensions(&small, format), Some((300, 200)), "{extension}");
            assert!(small.len() < bytes.get_ref().len());
            assert_eq!(lighter(bytes.get_ref(), extension, 900), None, "it is small enough as it is");
        }
        assert_eq!(lighter(SVG.as_bytes(), "svg", 10), None);
        assert_eq!(lighter(b"nothing", "png", 10), None);
    }

    #[test]
    fn the_size_of_an_image_is_read_from_its_head() {
        let tmp = tempfile::tempdir().unwrap();
        let png = tmp.path().join("a.png");
        std::fs::write(&png, PNG).unwrap();
        assert_eq!(measure(&png), Some((4, 3)));
        // A name that lies about the kind is not believed.
        let named = tmp.path().join("b.jpg");
        std::fs::write(&named, PNG).unwrap();
        assert_eq!(measure(&named), Some((4, 3)));
        let svg = tmp.path().join("c.svg");
        std::fs::write(&svg, SVG).unwrap();
        assert_eq!(measure(&svg), None);
        assert_eq!(measure(&tmp.path().join("none.png")), None);
    }

    #[test]
    fn what_only_says_it_is_an_image_is_not_one() {
        let tmp = tempfile::tempdir().unwrap();
        let fake = tmp.path().join("not a picture.png");
        std::fs::write(&fake, "This only says that it is one.").unwrap();
        assert_eq!(check_image_file(&fake).unwrap_err().kind(), "invalid");
        let real = tmp.path().join("vase.png");
        std::fs::write(&real, PNG).unwrap();
        assert!(check_image_file(&real).is_ok());
        assert!(check_image_file(&tmp.path().join("none.png")).is_err());
    }

    #[test]
    fn a_drawing_says_how_large_it_is() {
        assert_eq!(svg_size(SVG.as_bytes()), Some((120.0, 80.0)));
        assert_eq!(svg_size(b"<svg viewBox='0 0 300 150' xmlns='http://www.w3.org/2000/svg'/>"), Some((300.0, 150.0)));
        assert_eq!(svg_size(b"<svg width=\"100%\" viewBox=\"0,0,40,20\"/>"), Some((40.0, 20.0)));
        assert_eq!(svg_size(b"<svg stroke-width=\"2\" width=\"64px\" height=\"32\"/>"), Some((64.0, 32.0)));
        assert_eq!(svg_size(b"<svg/>"), None);
        assert_eq!(svg_size(b"not a drawing"), None);
    }

    #[test]
    fn a_name_is_shown_with_the_ending_of_what_is_kept() {
        assert_eq!(shown_name("/home/someone/A vase.PNG", "png"), "A vase.png");
        assert_eq!(shown_name("C:\\pictures\\photo.jpeg", "jpg"), "photo.jpg");
        assert_eq!(shown_name("  ", "svg"), "image.svg");
    }

    const RED: [u8; 3] = [255, 0, 0];
    const GREEN: [u8; 3] = [0, 255, 0];
    const BLUE: [u8; 3] = [0, 0, 255];
    const WHITE: [u8; 3] = [255, 255, 255];

    /// Four points by three, black, with red at the top left, green at the
    /// top right, blue at the bottom left and white at the bottom right.
    fn corners() -> DynamicImage {
        DynamicImage::ImageRgb8(image::RgbImage::from_fn(4, 3, |x, y| {
            image::Rgb(match (x, y) {
                (0, 0) => RED,
                (3, 0) => GREEN,
                (0, 2) => BLUE,
                (3, 2) => WHITE,
                _ => [0, 0, 0],
            })
        }))
    }

    /// The four corners of a picture, top left, top right, bottom right,
    /// bottom left, and its size.
    fn corners_of(picture: &DynamicImage) -> ([[u8; 3]; 4], (u32, u32)) {
        let rgb = picture.to_rgb8();
        let (w, h) = rgb.dimensions();
        let at = |x, y| rgb.get_pixel(x, y).0;
        ([at(0, 0), at(w - 1, 0), at(w - 1, h - 1), at(0, h - 1)], (w, h))
    }

    fn encoded(picture: &DynamicImage, format: ImageFormat) -> Vec<u8> {
        let mut bytes = Cursor::new(Vec::new());
        picture.write_to(&mut bytes, format).unwrap();
        bytes.into_inner()
    }

    /// A JPEG that says it is to be turned a quarter clockwise before it is
    /// shown: an Exif segment with the orientation 6 put after its start.
    fn lying_jpeg(picture: &DynamicImage) -> Vec<u8> {
        let jpeg = encoded(picture, ImageFormat::Jpeg);
        let mut exif = vec![0xff, 0xe1, 0x00, 0x22];
        exif.extend_from_slice(b"Exif\0\0MM\0\x2a\0\0\0\x08");
        exif.extend_from_slice(&[0x00, 0x01, 0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, 0x06, 0x00, 0x00]);
        exif.extend_from_slice(&[0, 0, 0, 0]);
        [&jpeg[..2], &exif[..], &jpeg[2..]].concat()
    }

    #[test]
    fn an_image_is_turned_clockwise_by_quarters() {
        let turned = |turns| corners_of(&apply(corners(), &Edit { turns, ..Edit::default() }));
        // The top left goes to the top right, and the picture stands on its side.
        assert_eq!(turned(1), ([BLUE, RED, GREEN, WHITE], (3, 4)));
        assert_eq!(turned(2), ([WHITE, BLUE, RED, GREEN], (4, 3)));
        assert_eq!(turned(3), ([GREEN, WHITE, BLUE, RED], (3, 4)));
        assert_eq!(turned(4), turned(0), "four quarters are none");
        assert_eq!(turned(0), ([RED, GREEN, WHITE, BLUE], (4, 3)));
    }

    #[test]
    fn a_flip_acts_in_the_turned_frame_and_the_crop_in_the_frame_that_shows() {
        // Turned a quarter, the corners are blue, red, green, white; flipped
        // sideways after that, what was at the right is at the left.
        let flipped = Edit { turns: 1, flip_x: true, ..Edit::default() };
        assert_eq!(corners_of(&apply(corners(), &flipped)), ([RED, BLUE, WHITE, GREEN], (3, 4)));
        // Flipped sideways first and turned after, it would be white, green,
        // red, blue: what flipping upside down after the turn gives.
        let over = Edit { turns: 1, flip_y: true, ..Edit::default() };
        assert_eq!(corners_of(&apply(corners(), &over)), ([WHITE, GREEN, RED, BLUE], (3, 4)));
        // The right half of three points is the last one: its first point
        // is at 1.5, rounded to 2.
        let right = Edit { crop: Some(Crop { x: 0.5, y: 0.0, width: 0.5, height: 1.0 }), ..flipped.clone() };
        assert_eq!(corners_of(&apply(corners(), &right)), ([BLUE, BLUE, WHITE, WHITE], (1, 4)));
        let top_right = Edit { crop: Some(Crop { x: 1.0 / 3.0, y: 0.0, width: 2.0 / 3.0, height: 0.5 }), ..flipped };
        assert_eq!(corners_of(&apply(corners(), &top_right)), ([[0, 0, 0], BLUE, [0, 0, 0], [0, 0, 0]], (2, 2)));
    }

    #[test]
    fn a_crop_cuts_whole_points_and_at_least_one() {
        let cut = |crop| apply(corners(), &Edit { crop: Some(crop), ..Edit::default() });
        let left = cut(Crop { x: 0.0, y: 0.0, width: 0.5, height: 1.0 });
        assert_eq!(corners_of(&left), ([RED, [0, 0, 0], [0, 0, 0], BLUE], (2, 3)));
        assert_eq!(cut(Crop::default()), corners(), "the whole frame is no crop");
        let speck = cut(Crop { x: 0.9, y: 0.0, width: 0.01, height: 0.01 });
        assert_eq!(corners_of(&speck), ([GREEN; 4], (1, 1)), "less than a point is one point");
        let past = cut(Crop { x: 0.75, y: 0.5, width: 2.0, height: f64::NAN });
        assert_eq!((past.width(), past.height()), (1, 1), "what goes past the edge ends at it");
        assert!(Edit { crop: Some(Crop::default()), ..Edit::default() }.is_nothing());
        assert!(!Edit { crop: Some(Crop { width: 0.5, ..Crop::default() }), ..Edit::default() }.is_nothing());
    }

    #[test]
    fn the_colours_follow_the_formulas_of_the_browser() {
        let one = |rgba: [u8; 4], edit: Edit| {
            let picture = DynamicImage::ImageRgba8(image::RgbaImage::from_pixel(1, 1, image::Rgba(rgba)));
            apply(picture, &edit).to_rgba8().get_pixel(0, 0).0
        };
        let colours = |brightness, contrast, saturation| Edit { brightness, contrast, saturation, ..Edit::default() };
        // Brightness multiplies: a quarter made twice as bright is a half.
        assert_eq!(one([64, 64, 64, 255], colours(200, 100, 100)), [128, 128, 128, 255]);
        // No contrast is the middle everywhere, 127.5 rounded up.
        assert_eq!(one([0, 90, 255, 255], colours(100, 0, 100)), [128, 128, 128, 255]);
        // No saturation of a pure red is 0.213 of white, 54.3 of 255.
        assert_eq!(one([255, 0, 0, 255], colours(100, 100, 0)), [54, 54, 54, 255]);
        // Brightness before contrast: 100 made 150, then halved about 127.5, is 138.75.
        assert_eq!(one([100, 100, 100, 255], colours(150, 50, 100)), [139, 139, 139, 255]);
        // Clamped between: 200 made 400 is 255, then halved about the middle 191.25.
        assert_eq!(one([200, 200, 200, 255], colours(200, 50, 100)), [191, 191, 191, 255]);
        // Saturation doubled, by the matrix: (0.213 + 1.574) · 0.6 − 0.715 · 0.4 − 0.072 · 0.2 of red.
        let [r, g, b, _] = one([153, 102, 51, 255], colours(100, 100, 200));
        let red = (1.787 * 0.6 - 0.715 * 0.4 - 0.072 * 0.2f32) * 255.0;
        let green = (-0.213 * 0.6 + 1.285 * 0.4 - 0.072 * 0.2f32) * 255.0;
        let blue = (-0.213 * 0.6 - 0.715 * 0.4 + 1.928 * 0.2f32) * 255.0;
        assert_eq!([r, g, b], [red.round() as u8, green.round() as u8, blue.clamp(0.0, 255.0).round() as u8]);
        // The alpha is left as it is, and 100 everywhere is nothing.
        assert_eq!(one([255, 0, 0, 77], colours(150, 120, 30))[3], 77);
        assert_eq!(one([12, 34, 56, 78], Edit::default()), [12, 34, 56, 78]);
        // What has no transparency is given none.
        assert_eq!(apply(corners(), &colours(120, 100, 100)).color(), image::ColorType::Rgb8);
    }

    #[test]
    fn an_image_edited_is_kept_as_a_photograph_or_as_png() {
        let turn = Edit { turns: 1, ..Edit::default() };
        let (jpeg, ending, size) = edited(&encoded(&corners(), ImageFormat::Jpeg), &turn).unwrap();
        assert_eq!((image::guess_format(&jpeg).unwrap(), ending, size), (ImageFormat::Jpeg, "jpg", Some((3, 4))));
        let (png, ending, size) = edited(&encoded(&corners(), ImageFormat::Bmp), &turn).unwrap();
        assert_eq!((image::guess_format(&png).unwrap(), ending, size), (ImageFormat::Png, "png", Some((3, 4))));
        assert_eq!(corners_of(&image::load_from_memory(&png).unwrap()).0, [BLUE, RED, GREEN, WHITE]);
        // A photograph that says it lies on its side is set upright first,
        // as the browser shows it, and then turned.
        let (upright, _, size) = edited(&lying_jpeg(&corners()), &turn).unwrap();
        assert_eq!(size, Some((4, 3)));
        assert_eq!(dimensions(&upright, ImageFormat::Jpeg), Some((4, 3)));

        let drawing = edited(SVG.as_bytes(), &turn).unwrap_err();
        assert_eq!(drawing.kind(), "invalid");
        assert!(drawing.to_string().contains("drawing"), "{drawing}");
        let nothing = edited(&PNG, &Edit::default()).unwrap_err();
        assert!(nothing.to_string().contains("nothing was changed"), "{nothing}");
        assert!(edited(b"no picture", &turn).is_err());
    }

    #[test]
    fn the_preview_is_upright_and_no_larger_than_asked() {
        let large = DynamicImage::ImageRgb8(image::RgbImage::from_pixel(5000, 2000, image::Rgb([90, 60, 30])));
        let (shown, ending, size) = preview(&encoded(&large, ImageFormat::Png), PREVIEW_LONGEST).unwrap();
        assert_eq!((dimensions(&shown, ImageFormat::Png), ending), (Some((2400, 960)), "png"));
        assert_eq!(size, Some((5000, 2000)), "the size is the whole image's");
        // Small enough, it is as it is.
        let small = encoded(&DynamicImage::ImageRgb8(image::RgbImage::new(100, 100)), ImageFormat::Png);
        assert_eq!(preview(&small, PREVIEW_LONGEST).unwrap(), (small.clone(), "png", Some((100, 100))));
        // Of a kind the browser may not show, PNG; of a photograph lying on its side, upright.
        let (shown, ending, _) = preview(&encoded(&corners(), ImageFormat::Tiff), PREVIEW_LONGEST).unwrap();
        assert_eq!((image::guess_format(&shown).unwrap(), ending), (ImageFormat::Png, "png"));
        let (shown, ending, size) = preview(&lying_jpeg(&corners()), PREVIEW_LONGEST).unwrap();
        assert_eq!((dimensions(&shown, ImageFormat::Jpeg), ending, size), (Some((3, 4)), "jpg", Some((3, 4))));
    }

    #[test]
    fn a_smaller_copy_is_as_large_as_asked() {
        let long = DynamicImage::ImageRgb8(image::RgbImage::from_pixel(5000, 100, image::Rgb([90, 60, 30])));
        let (copy, ending, size) = smaller(&encoded(&long, ImageFormat::Bmp), SMALLER_LONGEST).unwrap();
        assert_eq!((dimensions(&copy, ImageFormat::Png), ending, size), (Some((4000, 80)), "png", Some((4000, 80))));
        assert!(smaller(SVG.as_bytes(), SMALLER_LONGEST).is_err());
    }

    #[test]
    fn what_an_edit_begins_from_is_read_from_the_head() {
        let tmp = tempfile::tempdir().unwrap();
        let write = |name: &str, bytes: &[u8]| {
            let path = tmp.path().join(name);
            std::fs::write(&path, bytes).unwrap();
            path
        };
        let facts = edit_facts(&write("vase.png", &PNG)).unwrap();
        let expected = EditFacts { width: 4, height: 3, ending: "png".into(), editable: true, too_large: false };
        assert_eq!(facts, expected);
        let lying = edit_facts(&write("lying.jpg", &lying_jpeg(&corners()))).unwrap();
        assert_eq!((lying.width, lying.height, lying.ending.as_str()), (3, 4, "jpg"), "upright");
        let gif = edit_facts(&write("a.gif", &encoded(&corners(), ImageFormat::Gif))).unwrap();
        assert_eq!((gif.width, gif.ending.as_str()), (4, "png"));
        let drawing = edit_facts(&write("circle.svg", SVG.as_bytes())).unwrap();
        assert_eq!((drawing.editable, drawing.width, drawing.height), (false, 120, 80));
        assert!(edit_facts(&write("words.txt", b"plain words")).is_err());
        // Over the limit by its size, whatever it holds after its head.
        let large = write("large.png", &PNG);
        std::fs::File::options().write(true).open(&large).unwrap().set_len(MAX_BYTES + 1).unwrap();
        assert!(edit_facts(&large).unwrap().too_large);
    }

    #[test]
    fn what_images_are_kept_as_is_read_from_the_setting_with_care() {
        let of = |setting: serde_json::Value| Keep::of_setting(&setting);
        assert_eq!(of(serde_json::json!({ "format": "png", "quality": 40 })), Keep::AsCame);
        assert_eq!(of(serde_json::json!({ "format": "jpeg", "quality": 40 })), Keep::Jpeg(40));
        assert_eq!(of(serde_json::json!({ "format": "jpeg" })), Keep::Jpeg(90), "90 where none is set");
        assert_eq!(of(serde_json::json!({ "format": "jpeg", "quality": "high" })), Keep::Jpeg(90));
        assert_eq!(of(serde_json::json!({ "format": "jpeg", "quality": 250 })), Keep::Jpeg(100));
        assert_eq!(of(serde_json::json!({ "format": "jpeg", "quality": 0 })), Keep::Jpeg(1));
        assert_eq!(of(serde_json::json!({ "format": "jpeg", "quality": 72.6 })), Keep::Jpeg(73));
        for other in [serde_json::json!({}), serde_json::json!("jpeg"), serde_json::json!(null), serde_json::json!(7)] {
            assert_eq!(of(other), Keep::AsCame);
        }
        let none = serde_json::Map::new();
        assert_eq!(Keep::of_settings(&none), Keep::AsCame, "PNG where nothing is set");
        let set = serde_json::json!({ "snippetImages": { "format": "jpeg", "quality": 80 } });
        assert_eq!(Keep::of_settings(set.as_object().unwrap()), Keep::Jpeg(80));
    }

    #[test]
    fn a_png_is_kept_as_it_came_where_that_is_what_is_asked() {
        let picture = grainy(160, 120, |_, _| 255);
        let png = encoded(&picture, ImageFormat::Png);
        assert_eq!(cut_as(&png, Keep::AsCame).unwrap(), (png.clone(), "png", Some((160, 120))));
        assert_eq!(cut_as(&png, Keep::AsCame).unwrap(), prepared(&png).unwrap());
    }

    #[test]
    fn a_png_kept_as_a_jpeg_is_the_smaller_the_lower_the_quality() {
        let picture = grainy(160, 120, |_, _| 255);
        let png = encoded(&picture, ImageFormat::Png);
        let at = |quality| cut_as(&png, Keep::Jpeg(quality)).unwrap();
        let (low, ending, size) = at(50);
        assert_eq!((ending, size), ("jpg", Some((160, 120))));
        let (high, ending, _) = at(95);
        assert_eq!(ending, "jpg");
        assert!(low.len() < high.len(), "50 gives {} bytes, 95 gives {}", low.len(), high.len());
        assert!(high.len() < png.len(), "a JPEG of a photograph is smaller than its PNG");
        assert_eq!(image::guess_format(&low).unwrap(), ImageFormat::Jpeg);
        let read = image::load_from_memory(&high).unwrap().to_rgb8();
        assert_eq!(read.dimensions(), (160, 120));
        // Of the same picture, within what a JPEG of 95 changes.
        let before = picture.to_rgb8();
        let (x, y) = (80, 60);
        for (a, b) in read.get_pixel(x, y).0.iter().zip(before.get_pixel(x, y).0) {
            assert!(a.abs_diff(b) < 24, "{a} against {b}");
        }
    }

    #[test]
    fn what_is_see_through_in_a_png_is_laid_on_white_in_the_jpeg() {
        // The left half is see-through, with colour under it; the right is not; the middle is half.
        let picture = grainy(160, 120, |x, _| {
            if x < 60 {
                0
            } else if x < 100 {
                128
            } else {
                255
            }
        });
        let png = encoded(&picture, ImageFormat::Png);
        let (jpeg, ending, _) = cut_as(&png, Keep::Jpeg(90)).unwrap();
        assert_eq!(ending, "jpg");
        let read = image::load_from_memory(&jpeg).unwrap().to_rgb8();
        let see_through = read.get_pixel(20, 60).0;
        assert!(see_through.iter().all(|c| *c > 245), "white, not the colour under it: {see_through:?}");
        let half = read.get_pixel(80, 60).0;
        let colour = picture.to_rgba8().get_pixel(80, 60).0;
        for (made, under) in half.iter().zip(colour) {
            let expected = (u32::from(under) + 255) / 2;
            assert!(u32::from(*made).abs_diff(expected) < 24, "{made} of half {under} on white: {expected}");
        }
        let solid = read.get_pixel(140, 60).0;
        assert!(solid.iter().any(|c| *c < 200), "what is not see-through keeps its colour: {solid:?}");
    }

    #[test]
    fn a_png_is_never_kept_as_a_jpeg_that_is_larger() {
        // Four points by three in one colour: its PNG is 73 bytes, a JPEG of it is not.
        assert_eq!(cut_as(&PNG, Keep::Jpeg(90)).unwrap(), (PNG.to_vec(), "png", Some((4, 3))));
        let flat = encoded(
            &DynamicImage::ImageRgb8(image::RgbImage::from_pixel(64, 64, image::Rgb([10, 120, 200]))),
            ImageFormat::Png,
        );
        assert_eq!(cut_as(&flat, Keep::Jpeg(1)).unwrap().0, flat);
        // And the same of what is made PNG of another kind.
        let small = DynamicImage::ImageRgb8(image::RgbImage::from_pixel(6, 5, image::Rgb([10, 120, 200])));
        let (made, ending, _) = cut_as(&encoded(&small, ImageFormat::Gif), Keep::Jpeg(90)).unwrap();
        assert_eq!(ending, "png");
        assert_eq!(image::guess_format(&made).unwrap(), ImageFormat::Png);
    }

    #[test]
    fn what_is_made_png_of_another_kind_is_a_jpeg_where_that_is_chosen_and_smaller() {
        let picture = grainy(160, 120, |_, _| 255);
        for format in [ImageFormat::Bmp, ImageFormat::Tiff, ImageFormat::WebP] {
            let bytes = encoded(&DynamicImage::ImageRgb8(picture.to_rgb8()), format);
            let (png, ending, size) = prepared_as(&bytes, Keep::AsCame).unwrap();
            assert_eq!((ending, size), ("png", Some((160, 120))), "{format:?}");
            assert_eq!(png, prepared(&bytes).unwrap().0);
            let (jpeg, ending, size) = prepared_as(&bytes, Keep::Jpeg(70)).unwrap();
            assert_eq!((ending, size), ("jpg", Some((160, 120))), "{format:?}");
            assert_eq!(image::guess_format(&jpeg).unwrap(), ImageFormat::Jpeg, "{format:?}");
            assert!(jpeg.len() < png.len(), "{format:?}");
        }
    }

    #[test]
    fn a_photograph_turned_upright_and_a_drawing_follow_the_setting_as_far_as_they_can() {
        let picture = DynamicImage::ImageRgb8(grainy(160, 120, |_, _| 255).to_rgb8());
        let lying = lying_jpeg(&picture);
        let (usual, ending, size) = prepared_as(&lying, Keep::AsCame).unwrap();
        assert_eq!((ending, size), ("jpg", Some((120, 160))), "turned upright");
        assert_eq!(usual, prepared(&lying).unwrap().0);
        let (low, _, _) = prepared_as(&lying, Keep::Jpeg(40)).unwrap();
        assert!(low.len() < usual.len(), "made at 40, not at the usual");
        // One that stands upright is as it is: it came as it is.
        let upright = encoded(&picture, ImageFormat::Jpeg);
        assert_eq!(prepared_as(&upright, Keep::Jpeg(10)).unwrap().0, upright);
        assert_eq!(prepared_as(SVG.as_bytes(), Keep::Jpeg(10)).unwrap().0, SVG.as_bytes());
        // So is a PNG that came as a file: only a cut is pressed, never what a figure shows as it is.
        assert_eq!(prepared_as(&PNG, Keep::Jpeg(10)).unwrap(), (PNG.to_vec(), "png", Some((4, 3))));
        let grainy_png = encoded(&picture, ImageFormat::Png);
        assert_eq!(prepared_as(&grainy_png, Keep::Jpeg(10)).unwrap().0, grainy_png);
        assert!(prepared_as(b"not a picture", Keep::Jpeg(90)).is_err());
    }

    #[test]
    fn a_copy_is_named_after_its_source_and_counted_up() {
        let none = |_: &str| false;
        assert_eq!(copy_name("plate.jpg", "edited", "jpg", none), "plate (edited).jpg");
        assert_eq!(copy_name("plate.jpg", "edited", "jpg", |n| n == "plate (edited).jpg"), "plate (edited 2).jpg");
        assert_eq!(copy_name("plate (edited).jpg", "edited", "jpg", none), "plate (edited 2).jpg");
        assert_eq!(copy_name("plate (edited 2).jpg", "edited", "jpg", none), "plate (edited 3).jpg");
        assert_eq!(
            copy_name("plate (edited 2).jpg", "edited", "jpg", |n| n == "plate (edited 3).jpg"),
            "plate (edited 4).jpg"
        );
        assert_eq!(copy_name("plate", "edited", "png", none), "plate (edited).png");
        assert_eq!(copy_name("Plate 3.bmp", "smaller", "png", none), "Plate 3 (smaller).png");
        assert_eq!(copy_name("plate (smaller).png", "edited", "png", none), "plate (smaller) (edited).png");
        assert_eq!(copy_name("(edited).png", "edited", "png", none), "(edited) (edited).png");
    }
}
