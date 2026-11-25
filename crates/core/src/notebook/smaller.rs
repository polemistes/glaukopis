//! Photographs made smaller before they are kept, where the phone's setting
//! says so (stage 5 of `docs/plans/snippets-and-stacks.md`, *Photographs on
//! the phone*). The page does it for the photographs it takes and the ones
//! chosen (`src/lib/phone/smaller.ts`, with the web view's own reading of
//! images and a canvas); this is the same for what another app shares, which
//! is kept with no page running, and so by the core.
//!
//! The rule is the page's: a JPEG of the longest side and the quality the
//! setting says, turned upright as the photograph was to be seen, never
//! larger than it was. It reaches photographs, and a photograph is a JPEG:
//! a PNG, as a screenshot is, is kept as it came, since its letters would
//! blur. What the core cannot read is kept as it came too, and so is a
//! photograph not larger than the setting already, and one the smaller
//! JPEG would be no smaller than.
//!
//! **A HEIC is kept as it came.** The core reads JPEG, PNG, GIF, WebP, TIFF
//! and BMP and cannot decode HEIC, which the page's web view can, where the
//! phone can show it; a HEIC shared from another app is therefore kept in
//! the size it has. Android hands a photograph over as it is kept on the
//! phone, and a phone set to keep HEIC says so there.
//!
//! The photograph as it came is not kept: that is the point of it. What it
//! said of itself, when and where it was taken and with what, which the
//! smaller one says nothing of, is read from the original first (`take_in`).

use std::fs;
use std::io::Read;
use std::path::Path;

use image::ImageFormat;
use serde_json::{Map, Value};

use crate::error::Result;
use crate::library::{attachments, figures};

use super::facts::{Facts, Pixels, facts_of};

/// The longest side, in pixels, where the setting says none.
pub const LONGEST: u32 = 3000;
/// The quality of the JPEG, 1 to 100, where the setting says none.
pub const QUALITY: u8 = 85;
/// The least and the most the longest side may be set to, as the settings of the phone hold it.
const LONGEST_RANGE: (f64, f64) = (640.0, 12000.0);

/// The most pixels a photograph may have to be made smaller: a picture is
/// decoded whole, three bytes to a pixel, and a phone has little memory. The
/// largest a phone's camera makes, 108 megapixels, takes 324 MB; a larger
/// one, or a JPEG made to look larger than it is, is kept as it came.
const MOST_PIXELS: u64 = 150_000_000;

/// What the phone does with a photograph that is to be made smaller.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Setting {
    /// The longest side of the photograph, in pixels.
    pub longest: u32,
    /// The quality of its JPEG, 1 to 100.
    pub quality: u8,
}

impl Setting {
    /// As the setting `phonePhotographs` says it, `{ "smaller": true,
    /// "longest": 640 to 12000, "quality": 1 to 100 }`, read with care and
    /// as the page reads it (`phonePhotographsOf`): none unless `smaller` is
    /// true, each number held to its range, and 3000 and 85 where one is no
    /// number. None where photographs are kept as they are, which is how it
    /// stands until it is changed.
    pub fn of_settings(settings: &Map<String, Value>) -> Option<Setting> {
        let kept = settings.get("phonePhotographs")?;
        if kept.get("smaller").and_then(Value::as_bool) != Some(true) {
            return None;
        }
        let number = |key: &str, least: f64, most: f64, none: f64| {
            kept.get(key)
                .and_then(Value::as_f64)
                .filter(|n| n.is_finite())
                .map_or(none, |n| n.round().clamp(least, most))
        };
        Some(Setting {
            longest: number("longest", LONGEST_RANGE.0, LONGEST_RANGE.1, f64::from(LONGEST)) as u32,
            quality: number("quality", 1.0, 100.0, f64::from(QUALITY)) as u8,
        })
    }
}

/// A photograph made smaller.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Made {
    /// The JPEG.
    pub content: Vec<u8>,
    /// The photograph's name with the ending of a JPEG in the place of its own.
    pub name: String,
    /// How large it is, upright.
    pub pixels: Pixels,
}

/// A name with the ending of a JPEG in the place of its own; `photograph` where it has none but the ending.
pub fn jpeg_name(name: &str) -> String {
    let stem = match name.rsplit_once('.') {
        Some((stem, ending)) if !ending.contains(['/', '\\']) => stem,
        _ => name,
    };
    format!("{}.jpg", if stem.is_empty() { "photograph" } else { stem })
}

/// The size of a picture of `width` by `height` made smaller to `longest` on
/// its longest side; none where it is not larger than that.
fn smaller_size(width: u32, height: u32, longest: u32) -> Option<(u32, u32)> {
    let now = width.max(height);
    if now <= longest || longest == 0 {
        return None;
    }
    let scale = f64::from(longest) / f64::from(now);
    let side = |n: u32| ((f64::from(n) * scale).round() as u32).max(1);
    Some((side(width), side(height)))
}

/// The photograph in `bytes` made smaller as `setting` says, upright, with
/// the name `name` is given as a JPEG's; none where it is to be kept as it
/// came: where it is no JPEG (a PNG, a HEIC, anything else), cannot be read,
/// has more pixels than a phone can hold, is not larger than the setting
/// already, or where the JPEG made would be no smaller than it is.
pub fn made(bytes: &[u8], name: &str, setting: Setting) -> Option<Made> {
    if figures::kind_of(bytes) != Some(figures::Kind::Jpeg) {
        return None;
    }
    // From the head alone: a photograph that need not be made smaller is not decoded.
    let (width, height) = figures::dimensions(bytes, ImageFormat::Jpeg)?;
    if width.max(height) <= setting.longest {
        return None;
    }
    if u64::from(width) * u64::from(height) > MOST_PIXELS {
        tracing::info!(name, width, height, "a photograph with too many pixels is kept as it came");
        return None;
    }
    // Upright before it is made smaller: the orientation says which way it was held.
    let (picture, _) = figures::decode(bytes, ImageFormat::Jpeg)
        .inspect_err(|error| tracing::warn!(%error, name, "a photograph that cannot be read is kept as it came"))
        .ok()?;
    let (width, height) = smaller_size(picture.width(), picture.height(), setting.longest)?;
    let small = picture.resize_exact(width, height, image::imageops::FilterType::Triangle);
    drop(picture);
    let content = figures::encode_jpeg(&small, setting.quality).ok()?;
    if content.len() >= bytes.len() {
        return None;
    }
    Some(Made { content, name: jpeg_name(name), pixels: Pixels { width, height } })
}

/// The file at `path` as a JPEG made smaller, where it is a JPEG and is to be:
/// the start of it is looked at before the rest is read, so that a file that
/// is no photograph is not read into memory.
fn made_of_file(path: &Path, name: &str, setting: Setting) -> Option<Made> {
    let mut file = fs::File::open(path).ok()?;
    let mut start = [0u8; 3];
    file.read_exact(&mut start).ok()?;
    if start != [0xff, 0xd8, 0xff] || file.metadata().ok()?.len() > figures::MAX_BYTES {
        return None;
    }
    let mut bytes = start.to_vec();
    file.read_to_end(&mut bytes).ok()?;
    made(&bytes, name, setting)
}

/// A file of a thing handed over, which lies at `path` under `name`, taken
/// into the store in `library_dir`: its stored path, as the store gives it,
/// and what it says of itself. Where `setting` is given and the file is a
/// photograph to be made smaller, what is stored is the smaller JPEG under
/// its own name and the photograph as it came is not kept; otherwise it is
/// stored as it came (`attachments::store_file`).
///
/// What the file says of itself is read from the file as it came, first:
/// when and where it was taken, with what camera, which way it was held,
/// which the smaller one says nothing of. Its size is that of what is kept.
pub fn take_in(library_dir: &Path, path: &Path, name: &str, setting: Option<Setting>) -> Result<(String, Facts)> {
    let said = facts_of(path, name);
    if let Some(made) = setting.and_then(|setting| made_of_file(path, name, setting)) {
        let stored = attachments::store_bytes(library_dir, &made.content, &made.name)?;
        tracing::info!(name, to = made.content.len(), "a photograph was made smaller before it was kept");
        return Ok((stored, Facts { pixels: Some(made.pixels), ..said }));
    }
    Ok((attachments::store_file(library_dir, path, name)?, said))
}

#[cfg(test)]
mod tests {
    use super::*;
    use exif::experimental::Writer;
    use exif::{Field, In, Tag, Value as ExifValue};
    use image::DynamicImage;

    const RED: [u8; 3] = [255, 0, 0];
    const GREEN: [u8; 3] = [0, 160, 0];
    const BLUE: [u8; 3] = [0, 0, 255];
    const YELLOW: [u8; 3] = [255, 255, 0];

    /// A picture in four blocks of colour, red at the top left, green at the
    /// top right, blue at the bottom left and yellow at the bottom right:
    /// blocks, which a JPEG keeps well, so that where each is can be told.
    fn blocks(width: u32, height: u32) -> DynamicImage {
        DynamicImage::ImageRgb8(image::RgbImage::from_fn(width, height, |x, y| {
            image::Rgb(match (x < width / 2, y < height / 2) {
                (true, true) => RED,
                (false, true) => GREEN,
                (true, false) => BLUE,
                (false, false) => YELLOW,
            })
        }))
    }

    fn jpeg(picture: &DynamicImage, quality: u8) -> Vec<u8> {
        figures::encode_jpeg(picture, quality).unwrap()
    }

    fn field(tag: Tag, value: ExifValue) -> Field {
        Field { tag, ifd_num: In::PRIMARY, value }
    }

    /// A JPEG with an Exif segment of its own put after its start.
    fn with_exif(jpeg: &[u8], fields: &[Field]) -> Vec<u8> {
        let mut writer = Writer::new();
        for field in fields {
            writer.push_field(field);
        }
        let mut tiff = std::io::Cursor::new(Vec::new());
        writer.write(&mut tiff, false).unwrap();
        let tiff = tiff.into_inner();
        let mut segment = vec![0xff, 0xe1];
        segment.extend_from_slice(&((tiff.len() + 8) as u16).to_be_bytes());
        segment.extend_from_slice(b"Exif\0\0");
        segment.extend_from_slice(&tiff);
        [&jpeg[..2], &segment[..], &jpeg[2..]].concat()
    }

    fn orientation(turned: u16) -> Field {
        field(Tag::Orientation, ExifValue::Short(vec![turned]))
    }

    const NOTHING: Setting = Setting { longest: 200, quality: 85 };

    /// Each colour is near what it should be: a JPEG blurs the edges of a block, never its middle.
    fn near(got: [u8; 3], wanted: [u8; 3]) -> bool {
        got.iter().zip(wanted).all(|(g, w)| g.abs_diff(w) < 40)
    }

    fn decoded(bytes: &[u8]) -> (DynamicImage, bool) {
        figures::decode(bytes, ImageFormat::Jpeg).unwrap()
    }

    #[test]
    fn a_photograph_larger_than_the_setting_is_a_jpeg_of_its_longest_side_and_no_more() {
        let original = jpeg(&figures::fixtures::grainy(400, 300, |_, _| 255), 95);
        let made = made(&original, "IMG_0001.jpg", NOTHING).expect("made smaller");
        assert_eq!(made.pixels, Pixels { width: 200, height: 150 });
        assert_eq!(made.name, "IMG_0001.jpg");
        let (picture, turned) = decoded(&made.content);
        assert_eq!((picture.width(), picture.height()), (200, 150), "the pixels it says are the pixels it has");
        assert!(!turned);
        assert!(made.content.len() < original.len());
        // A tall one has its height as the longest side, the width in proportion.
        let tall = jpeg(&figures::fixtures::grainy(300, 400, |_, _| 255), 95);
        assert_eq!(made_pixels(&tall, NOTHING), Some((150, 200)));
        // One side of 1 is never made none.
        let thin = jpeg(&figures::fixtures::grainy(2000, 10, |_, _| 255), 95);
        assert_eq!(made_pixels(&thin, NOTHING), Some((200, 1)));
    }

    fn made_pixels(bytes: &[u8], setting: Setting) -> Option<(u32, u32)> {
        made(bytes, "a.jpg", setting).map(|m| (m.pixels.width, m.pixels.height))
    }

    #[test]
    fn the_quality_of_the_setting_is_the_quality_of_the_jpeg() {
        let original = jpeg(&figures::fixtures::grainy(600, 450, |_, _| 255), 98);
        let at = |quality| made(&original, "a.jpg", Setting { longest: 300, quality }).unwrap().content.len();
        let (low, middle, high) = (at(20), at(60), at(95));
        assert!(low < middle && middle < high, "{low} {middle} {high}");
    }

    #[test]
    fn a_photograph_that_is_not_larger_than_the_setting_is_kept_as_it_came() {
        let small = jpeg(&blocks(200, 150), 95);
        assert_eq!(made(&small, "a.jpg", NOTHING), None, "exactly as long as the setting says");
        assert_eq!(made(&small, "a.jpg", Setting { longest: 640, ..NOTHING }), None);
        // One that is turned a quarter is as long as it is upright.
        let turned = with_exif(&jpeg(&blocks(150, 200), 95), &[orientation(6)]);
        assert_eq!(made(&turned, "a.jpg", NOTHING), None);
    }

    #[test]
    fn a_photograph_is_turned_upright_by_its_orientation_before_it_is_made_smaller() {
        // The photograph as it was to be seen, 400 by 300; the camera held on its side kept it 300 by 400
        // turned a quarter to the left, and says in its Exif that it is to be turned a quarter to the right.
        let upright = blocks(400, 300);
        let kept = with_exif(&jpeg(&upright.rotate270(), 95), &[orientation(6)]);
        assert_eq!(decoded(&kept).0.width(), 400, "the photograph says it is to be turned");
        let made = made(&kept, "IMG_0002.jpg", NOTHING).expect("made smaller");
        assert_eq!(made.pixels, Pixels { width: 200, height: 150 });
        let (picture, turned) = decoded(&made.content);
        assert!(!turned, "what is made says nothing of a turn: it is upright as it stands");
        let rgb = picture.to_rgb8();
        assert_eq!(rgb.dimensions(), (200, 150));
        assert!(near(rgb.get_pixel(5, 5).0, RED), "{:?}", rgb.get_pixel(5, 5));
        assert!(near(rgb.get_pixel(194, 5).0, GREEN), "{:?}", rgb.get_pixel(194, 5));
        assert!(near(rgb.get_pixel(5, 144).0, BLUE), "{:?}", rgb.get_pixel(5, 144));
        assert!(near(rgb.get_pixel(194, 144).0, YELLOW), "{:?}", rgb.get_pixel(194, 144));
    }

    #[test]
    fn a_picture_that_is_no_jpeg_is_kept_as_it_came() {
        let picture = blocks(400, 300);
        let mut png = std::io::Cursor::new(Vec::new());
        picture.write_to(&mut png, ImageFormat::Png).unwrap();
        assert_eq!(made(png.get_ref(), "screen.png", NOTHING), None, "its letters would blur");
        // A JPEG called a PNG is a JPEG still: what a file holds says what it is, not its name.
        assert!(made(&jpeg(&figures::fixtures::grainy(400, 300, |_, _| 255), 95), "screen.png", NOTHING).is_some());
        // A HEIC cannot be decoded here: its box of the kind, `ftyp`, and the brand, then whatever follows.
        let mut heic = b"\0\0\0\x18ftypheic\0\0\0\0mif1heic".to_vec();
        heic.extend(std::iter::repeat_n(7u8, 5000));
        assert_eq!(made(&heic, "IMG_0003.HEIC", NOTHING), None);
        assert_eq!(made(b"not a picture at all", "a.jpg", NOTHING), None);
        assert_eq!(made(&[], "a.jpg", NOTHING), None);
    }

    #[test]
    fn a_photograph_that_cannot_be_read_is_kept_as_it_came() {
        let whole = jpeg(&figures::fixtures::grainy(400, 300, |_, _| 255), 95);
        // Its head reads, so its size is known; the picture after it is not there.
        let cut = &whole[..300];
        assert_eq!(made(cut, "a.jpg", NOTHING), None);
        // Only its start.
        assert_eq!(made(&whole[..3], "a.jpg", NOTHING), None);
    }

    #[test]
    fn a_jpeg_that_would_be_no_smaller_is_kept_as_it_came() {
        // Pressed hard already, and the setting asks for the best there is.
        let pressed = jpeg(&figures::fixtures::grainy(400, 300, |_, _| 255), 5);
        assert_eq!(made(&pressed, "a.jpg", Setting { longest: 399, quality: 100 }), None);
    }

    #[test]
    fn a_picture_of_more_pixels_than_a_phone_can_hold_is_kept_as_it_came() {
        // The size a JPEG says it is, in its head, is what is looked at before anything is decoded.
        let mut bomb = jpeg(&blocks(64, 64), 80);
        let at = bomb.windows(2).position(|w| w == [0xff, 0xc0]).expect("a baseline frame");
        // The frame: marker, length, precision, then the height and the width.
        bomb[at + 5..at + 7].copy_from_slice(&60_000u16.to_be_bytes());
        bomb[at + 7..at + 9].copy_from_slice(&60_000u16.to_be_bytes());
        assert_eq!(figures::dimensions(&bomb, ImageFormat::Jpeg), Some((60_000, 60_000)), "its head says so");
        assert_eq!(made(&bomb, "a.jpg", NOTHING), None);
    }

    #[test]
    fn a_name_gets_the_ending_of_a_jpeg() {
        assert_eq!(jpeg_name("IMG_1.HEIC"), "IMG_1.jpg");
        assert_eq!(jpeg_name("IMG_1.jpeg"), "IMG_1.jpg");
        assert_eq!(jpeg_name("holiday.2026.jpg"), "holiday.2026.jpg");
        assert_eq!(jpeg_name("noending"), "noending.jpg");
        assert_eq!(jpeg_name("DCIM/x.d/noending"), "DCIM/x.d/noending.jpg");
        assert_eq!(jpeg_name(".jpg"), "photograph.jpg");
        assert_eq!(jpeg_name(""), "photograph.jpg");
    }

    #[test]
    fn the_setting_is_read_from_the_settings_as_the_page_reads_it() {
        let read = |said: serde_json::Value| Setting::of_settings(said.as_object().unwrap());
        let phone = |kept: serde_json::Value| serde_json::json!({ "phonePhotographs": kept, "language": "nb" });
        assert_eq!(read(serde_json::json!({})), None, "nothing set: as they are");
        assert_eq!(read(phone(serde_json::json!({ "smaller": false, "longest": 2000 }))), None);
        assert_eq!(read(phone(serde_json::json!({ "longest": 2000 }))), None);
        assert_eq!(read(phone(serde_json::json!({ "smaller": "yes" }))), None, "only true is yes");
        assert_eq!(read(phone(serde_json::json!("smaller"))), None);
        assert_eq!(read(phone(serde_json::json!({ "smaller": true }))), Some(Setting { longest: 3000, quality: 85 }));
        assert_eq!(
            read(phone(serde_json::json!({ "smaller": true, "longest": 1600, "quality": 70 }))),
            Some(Setting { longest: 1600, quality: 70 })
        );
        // Held to the ranges the settings page holds them to, rounded; what is no number is not there.
        assert_eq!(
            read(phone(serde_json::json!({ "smaller": true, "longest": 100, "quality": 0 }))),
            Some(Setting { longest: 640, quality: 1 })
        );
        assert_eq!(
            read(phone(serde_json::json!({ "smaller": true, "longest": 99999.4, "quality": 250 }))),
            Some(Setting { longest: 12000, quality: 100 })
        );
        assert_eq!(
            read(phone(serde_json::json!({ "smaller": true, "longest": 1600.6, "quality": "high" }))),
            Some(Setting { longest: 1601, quality: 85 })
        );
        assert_eq!(
            read(phone(serde_json::json!({ "smaller": true, "longest": null, "quality": null }))),
            Some(Setting { longest: 3000, quality: 85 })
        );
    }

    /// A photograph as a camera writes it: held on its side, with when it was taken and with what.
    fn camera_photograph() -> Vec<u8> {
        let ascii = |tag, text: &str| field(tag, ExifValue::Ascii(vec![text.as_bytes().to_vec()]));
        let fields = [
            orientation(6),
            ascii(Tag::Make, "Samsung"),
            ascii(Tag::Model, "SM-S908B"),
            ascii(Tag::DateTimeOriginal, "2026:11:15 14:03:22"),
        ];
        with_exif(&jpeg(&figures::fixtures::grainy(300, 400, |_, _| 255), 95), &fields)
    }

    /// A library's folder, and the folder where what was handed over lies.
    fn place() -> (tempfile::TempDir, std::path::PathBuf, std::path::PathBuf) {
        let tmp = tempfile::tempdir().unwrap();
        let library = tmp.path().join("library");
        let held = tmp.path().join("inbox").join("files");
        fs::create_dir_all(&library).unwrap();
        fs::create_dir_all(&held).unwrap();
        (tmp, library, held)
    }

    /// A file of a thing handed over, named by what it holds and with no ending, as the inbox keeps it.
    fn lay(held: &Path, bytes: &[u8]) -> std::path::PathBuf {
        let path = held.join(attachments::hash_bytes(bytes));
        fs::write(&path, bytes).unwrap();
        path
    }

    #[test]
    fn a_photograph_is_kept_smaller_and_says_of_itself_what_the_photograph_as_it_came_said() {
        let (_tmp, library, held) = place();
        let original = camera_photograph();
        let path = lay(&held, &original);
        let (stored, said) = take_in(&library, &path, "IMG_0001.jpg", Some(NOTHING)).unwrap();
        let kept = fs::read(library.join(&stored)).unwrap();
        assert!(stored.ends_with("/IMG_0001.jpg"), "{stored}");
        assert_eq!(attachments::hash_bytes(&kept), attachments::hash_of_path(&stored).unwrap());
        let (picture, turned) = decoded(&kept);
        assert_eq!((picture.width(), picture.height()), (200, 150), "upright, and 200 on its longest side");
        assert!(!turned);
        // The photograph as it came is not kept.
        assert_eq!(attachments::find_by_hash(&library, &attachments::hash_bytes(&original)), None);
        // What it said of itself is kept, with the size of what is kept.
        assert_eq!(said.taken.as_deref(), Some("2026-11-15T14:03:22"));
        let camera = said.camera.expect("the camera");
        assert_eq!((camera.make.as_deref(), camera.model.as_deref()), (Some("Samsung"), Some("SM-S908B")));
        assert_eq!(said.turned, Some(6), "which way it was held, as it said");
        assert_eq!(said.pixels, Some(Pixels { width: 200, height: 150 }));
    }

    #[test]
    fn a_photograph_made_smaller_twice_is_one_file() {
        let (_tmp, library, held) = place();
        let path = lay(&held, &camera_photograph());
        let first = take_in(&library, &path, "IMG_0001.jpg", Some(NOTHING)).unwrap().0;
        let again = take_in(&library, &path, "IMG_0001 (1).jpg", Some(NOTHING)).unwrap().0;
        assert_eq!(first, again);
    }

    #[test]
    fn a_photograph_is_kept_as_it_came_where_no_setting_says_otherwise() {
        let (_tmp, library, held) = place();
        let original = camera_photograph();
        let path = lay(&held, &original);
        let (stored, said) = take_in(&library, &path, "IMG_0001.jpg", None).unwrap();
        assert_eq!(fs::read(library.join(&stored)).unwrap(), original);
        assert_eq!(said.taken.as_deref(), Some("2026-11-15T14:03:22"));
        assert_eq!(said.pixels, Some(Pixels { width: 300, height: 400 }), "as the file says, which is its own");
    }

    #[test]
    fn what_is_no_photograph_is_kept_as_it_came_whatever_the_setting() {
        let (_tmp, library, held) = place();
        let mut png = std::io::Cursor::new(Vec::new());
        blocks(400, 300).write_to(&mut png, ImageFormat::Png).unwrap();
        let mut heic = b"\0\0\0\x18ftypheic\0\0\0\0mif1heic".to_vec();
        heic.extend(std::iter::repeat_n(7u8, 5000));
        let kept = [
            ("screen.png", png.into_inner()),
            ("IMG_2.HEIC", heic),
            ("letter.pdf", b"%PDF-1.4 a letter".to_vec()),
            ("short.jpg", jpeg(&blocks(100, 80), 90)),
            ("tiny.jpg", vec![0xff, 0xd8]),
        ];
        for (name, bytes) in kept {
            let path = lay(&held, &bytes);
            let (stored, _) = take_in(&library, &path, name, Some(NOTHING)).unwrap();
            assert_eq!(fs::read(library.join(&stored)).unwrap(), bytes, "{name}");
        }
    }

    #[test]
    fn a_file_that_is_not_there_is_an_error_of_taking_it_in() {
        let (_tmp, library, held) = place();
        assert!(take_in(&library, &held.join("gone"), "gone.jpg", Some(NOTHING)).is_err());
    }
}
