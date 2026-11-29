//! What a file says of itself, read where it lies before it is copied into
//! the store: the copy loses the file's own time, and a photograph made
//! upright to be shown loses what its Exif says. Nothing is ever an error:
//! where a file says nothing, nothing is known.

use std::fs;
use std::io::BufReader;
use std::path::Path;

use exif::{In, Reader, Tag, Value};
use serde::Serialize;

/// What a file says of itself.
#[derive(Debug, Clone, Default, PartialEq, Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Facts {
    /// When it was last changed, as the library writes times (RFC 3339, in seconds).
    pub time: Option<String>,
    /// Of a photograph, when it was taken, as the camera says it, of no
    /// time zone: `2026-11-15T14:03:22`.
    pub taken: Option<String>,
    /// Of a photograph, where it was taken.
    pub place: Option<Place>,
    /// Of a photograph, the camera it was taken with, as it says.
    pub camera: Option<Camera>,
    /// Of an image, how large it is in its pixels, as it is kept.
    pub pixels: Option<Pixels>,
    /// Of a photograph, which way the camera was held, as Exif says it
    /// (its orientation, 1 to 8): 1 is upright, 6 turned a quarter to the
    /// right to be seen upright, 8 to the left, 3 upside down, and 2, 4, 5
    /// and 7 the same mirrored.
    pub turned: Option<u8>,
}

/// The camera a photograph was taken with: its maker and its model, each
/// where it says.
#[derive(Debug, Clone, Default, PartialEq, Serialize, serde::Deserialize)]
pub struct Camera {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub make: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub model: Option<String>,
}

/// How large an image is, in its pixels.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, serde::Deserialize)]
pub struct Pixels {
    pub width: u32,
    pub height: u32,
}

/// Where on the earth, in degrees: north and east are positive.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, serde::Deserialize)]
pub struct Place {
    pub lat: f64,
    pub lon: f64,
}

/// The endings of the files whose Exif is read: photographs, as cameras and
/// telephones write them.
const WITH_EXIF: [&str; 10] = ["jpg", "jpeg", "jpe", "tif", "tiff", "png", "webp", "heic", "heif", "avif"];

/// The endings of the images whose size is read from their head, by what
/// reads images here, without the picture being decoded.
const MEASURED: [&str; 10] = ["jpg", "jpeg", "jpe", "tif", "tiff", "png", "webp", "gif", "bmp", "avif"];

/// A TIFF is read whole to find its Exif; one larger than this is not read.
const LARGEST_READ: u64 = 256 * 1024 * 1024;

/// What the file at `path` says of itself.
pub fn facts(path: &Path) -> Facts {
    facts_of(path, &path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default())
}

/// What the file at `path` says of itself, its kind told by `name` and not
/// by the ending of the path: a file kept by what it holds has no ending,
/// and asked by its path it would say nothing of when and where it was taken.
pub fn facts_of(path: &Path, name: &str) -> Facts {
    let Ok(meta) = fs::metadata(path) else { return Facts::default() };
    let time = meta.modified().ok().and_then(|t| {
        let t: time::OffsetDateTime = t.into();
        t.replace_nanosecond(0).unwrap_or(t).format(&time::format_description::well_known::Rfc3339).ok()
    });
    let ending = Path::new(name).extension().map(|e| e.to_string_lossy().to_ascii_lowercase()).unwrap_or_default();
    let mut facts = if meta.is_file() && meta.len() <= LARGEST_READ && WITH_EXIF.contains(&ending.as_str()) {
        photograph(path)
    } else {
        Facts::default()
    };
    facts.time = time;
    // What the picture's own head says of its size before what its Exif says, which a program may have left stale.
    let measured = (meta.is_file() && MEASURED.contains(&ending.as_str()))
        .then(|| crate::library::figures::measure(path))
        .flatten()
        .filter(|(w, h)| *w > 0 && *h > 0);
    if let Some((width, height)) = measured {
        facts.pixels = Some(Pixels { width, height });
    }
    facts
}

/// What a photograph's Exif says of it: when and where it was taken, with
/// what, how large it is and which way it was held. Its own time is not
/// among it.
fn photograph(path: &Path) -> Facts {
    let Ok(file) = fs::File::open(path) else { return Facts::default() };
    let Ok(exif) = Reader::new().read_from_container(&mut BufReader::new(file)) else { return Facts::default() };
    let taken = [Tag::DateTimeOriginal, Tag::DateTimeDigitized, Tag::DateTime].into_iter().find_map(|tag| {
        let Value::Ascii(ref parts) = exif.get_field(tag, In::PRIMARY)?.value else { return None };
        let t = exif::DateTime::from_ascii(parts.first()?).ok()?;
        let valid = (1..=12).contains(&t.month) && (1..=31).contains(&t.day) && t.hour < 24 && t.minute < 60;
        valid.then(|| {
            format!("{:04}-{:02}-{:02}T{:02}:{:02}:{:02}", t.year, t.month, t.day, t.hour, t.minute, t.second.min(59))
        })
    });
    let degrees = |tag: Tag, reference: Tag, negative: u8| -> Option<f64> {
        let Value::Rational(ref parts) = exif.get_field(tag, In::PRIMARY)?.value else { return None };
        let part = |i: usize| parts.get(i).filter(|r| r.denom != 0).map(|r| r.to_f64());
        let value = part(0)? + part(1).unwrap_or(0.0) / 60.0 + part(2).unwrap_or(0.0) / 3600.0;
        let side = match exif.get_field(reference, In::PRIMARY).map(|f| &f.value) {
            Some(Value::Ascii(said)) => said.first().and_then(|s| s.first()).map(u8::to_ascii_uppercase),
            _ => None,
        };
        Some(if side == Some(negative) { -value } else { value })
    };
    let place = match (
        degrees(Tag::GPSLatitude, Tag::GPSLatitudeRef, b'S'),
        degrees(Tag::GPSLongitude, Tag::GPSLongitudeRef, b'W'),
    ) {
        (Some(lat), Some(lon)) if lat.abs() <= 90.0 && lon.abs() <= 180.0 => Some(Place { lat, lon }),
        _ => None,
    };
    let said = |tag: Tag| -> Option<String> {
        let Value::Ascii(ref parts) = exif.get_field(tag, In::PRIMARY)?.value else { return None };
        let text = String::from_utf8_lossy(parts.first()?);
        let text = text.trim_matches(|c: char| c == '\0' || c.is_whitespace());
        (!text.is_empty()).then(|| text.to_owned())
    };
    let camera = Camera { make: said(Tag::Make), model: said(Tag::Model) };
    let camera = (camera.make.is_some() || camera.model.is_some()).then_some(camera);
    let number = |tag: Tag, ifd: In| exif.get_field(tag, ifd).and_then(|f| f.value.get_uint(0));
    let turned = number(Tag::Orientation, In::PRIMARY).filter(|n| (1..=8).contains(n)).map(|n| n as u8);
    let pixels = match (number(Tag::PixelXDimension, In::PRIMARY), number(Tag::PixelYDimension, In::PRIMARY)) {
        (Some(width), Some(height)) if width > 0 && height > 0 => Some(Pixels { width, height }),
        _ => None,
    };
    Facts { time: None, taken, place, camera, pixels, turned }
}

#[cfg(test)]
mod tests {
    use super::*;
    use exif::experimental::Writer;
    use exif::{Field, Rational};

    /// A JPEG of nothing but its start, an Exif segment and its end: enough
    /// for what reads the Exif, which looks at nothing else.
    fn jpeg_with(fields: &[Field]) -> Vec<u8> {
        let mut writer = Writer::new();
        for field in fields {
            writer.push_field(field);
        }
        let mut tiff = std::io::Cursor::new(Vec::new());
        writer.write(&mut tiff, false).unwrap();
        let tiff = tiff.into_inner();
        let mut out = vec![0xff, 0xd8, 0xff, 0xe1];
        out.extend_from_slice(&((tiff.len() + 8) as u16).to_be_bytes());
        out.extend_from_slice(b"Exif\0\0");
        out.extend_from_slice(&tiff);
        out.extend_from_slice(&[0xff, 0xd9]);
        out
    }

    fn ascii(tag: Tag, text: &str) -> Field {
        Field { tag, ifd_num: In::PRIMARY, value: Value::Ascii(vec![text.as_bytes().to_vec()]) }
    }

    fn rationals(tag: Tag, parts: &[(u32, u32)]) -> Field {
        let value = Value::Rational(parts.iter().map(|&(num, denom)| Rational { num, denom }).collect());
        Field { tag, ifd_num: In::PRIMARY, value }
    }

    #[test]
    fn a_photograph_says_when_and_where_it_was_taken() {
        let tmp = tempfile::tempdir().unwrap();
        let path = tmp.path().join("IMG_0001.JPG");
        let fields = [
            ascii(Tag::DateTime, "2026:11:16 09:00:00"),
            ascii(Tag::DateTimeOriginal, "2026:11:15 14:03:22"),
            ascii(Tag::GPSLatitudeRef, "N"),
            rationals(Tag::GPSLatitude, &[(59, 1), (54, 1), (3600, 100)]),
            ascii(Tag::GPSLongitudeRef, "W"),
            rationals(Tag::GPSLongitude, &[(10, 1), (45, 1), (0, 1)]),
        ];
        fs::write(&path, jpeg_with(&fields)).unwrap();
        let facts = facts(&path);
        assert_eq!(facts.taken.as_deref(), Some("2026-11-15T14:03:22"), "the original time before the others");
        let place = facts.place.unwrap();
        assert!((place.lat - (59.0 + 54.0 / 60.0 + 36.0 / 3600.0)).abs() < 1e-9, "{place:?}");
        assert!((place.lon + 10.75).abs() < 1e-9, "west is negative: {place:?}");
        let time = facts.time.unwrap();
        assert!(time.starts_with("20") && time.ends_with('Z') && !time.contains('.'), "{time}");
    }

    #[test]
    fn a_photograph_kept_under_a_name_with_no_ending_says_when_and_where_by_its_real_name() {
        let tmp = tempfile::tempdir().unwrap();
        let path = tmp.path().join("a".repeat(64));
        let fields = [
            ascii(Tag::DateTimeOriginal, "2026:11:15 14:03:22"),
            ascii(Tag::GPSLatitudeRef, "N"),
            rationals(Tag::GPSLatitude, &[(59, 1), (54, 1), (0, 1)]),
            ascii(Tag::GPSLongitudeRef, "E"),
            rationals(Tag::GPSLongitude, &[(10, 1), (45, 1), (0, 1)]),
        ];
        fs::write(&path, jpeg_with(&fields)).unwrap();
        let by_path = facts(&path);
        assert_eq!((by_path.taken, by_path.place), (None, None), "its path has no ending to say what it is");
        assert!(by_path.time.is_some());
        let by_name = facts_of(&path, "JPEG_20261115_140322.jpg");
        assert_eq!(by_name.taken.as_deref(), Some("2026-11-15T14:03:22"));
        assert!((by_name.place.unwrap().lon - 10.75).abs() < 1e-9);
        // A name that is no picture's says nothing of it, however the file reads.
        let text = facts_of(&path, "notes.txt");
        assert_eq!((text.taken, text.place), (None, None));
        assert_eq!(facts_of(&tmp.path().join("not there"), "x.jpg"), Facts::default());
    }

    fn short(tag: Tag, n: u16) -> Field {
        Field { tag, ifd_num: In::PRIMARY, value: Value::Short(vec![n]) }
    }

    fn long(tag: Tag, n: u32) -> Field {
        Field { tag, ifd_num: In::PRIMARY, value: Value::Long(vec![n]) }
    }

    #[test]
    fn a_photograph_says_its_camera_its_size_and_which_way_it_was_held() {
        let tmp = tempfile::tempdir().unwrap();
        let path = tmp.path().join("IMG_0002.jpg");
        let fields = [
            ascii(Tag::Make, "Samsung"),
            ascii(Tag::Model, "SM-S908B "),
            short(Tag::Orientation, 6),
            long(Tag::PixelXDimension, 4000),
            long(Tag::PixelYDimension, 3000),
        ];
        fs::write(&path, jpeg_with(&fields)).unwrap();
        let facts = facts(&path);
        assert_eq!(
            facts.camera,
            Some(Camera { make: Some("Samsung".into()), model: Some("SM-S908B".into()) }),
            "the space at its end taken away"
        );
        assert_eq!(facts.turned, Some(6));
        // The file is no picture its head can be read of: the size is what the Exif says.
        assert_eq!(facts.pixels, Some(Pixels { width: 4000, height: 3000 }));
    }

    #[test]
    fn a_camera_that_says_only_its_model_and_a_way_held_that_is_none_of_the_eight() {
        let tmp = tempfile::tempdir().unwrap();
        let path = tmp.path().join("scan.jpg");
        fs::write(&path, jpeg_with(&[ascii(Tag::Model, "Scanner"), short(Tag::Orientation, 9)])).unwrap();
        let facts = facts(&path);
        assert_eq!(facts.camera, Some(Camera { make: None, model: Some("Scanner".into()) }));
        assert_eq!(facts.turned, None);
        assert_eq!(facts.pixels, None);
        let json = serde_json::to_value(&facts).unwrap();
        assert_eq!(json["camera"], serde_json::json!({ "model": "Scanner" }), "what it does not say is not there");
    }

    #[test]
    fn an_image_says_its_size_from_its_head_whatever_its_kind() {
        let tmp = tempfile::tempdir().unwrap();
        let png = tmp.path().join("plate.png");
        image::RgbImage::new(3, 2).save(&png).unwrap();
        let of_png = facts(&png);
        assert_eq!(of_png.pixels, Some(Pixels { width: 3, height: 2 }));
        assert_eq!((of_png.camera, of_png.turned, of_png.taken), (None, None, None));
        // Kept by what it holds, it is measured by its name.
        let kept = tmp.path().join("b".repeat(64));
        fs::copy(&png, &kept).unwrap();
        assert_eq!(facts_of(&kept, "plate.png").pixels, Some(Pixels { width: 3, height: 2 }));
        assert_eq!(facts_of(&kept, "plate.txt").pixels, None, "a name that is no image's is not measured");
        let gif = tmp.path().join("small.gif");
        image::RgbaImage::new(5, 7).save(&gif).unwrap();
        assert_eq!(facts(&gif).pixels, Some(Pixels { width: 5, height: 7 }));
    }

    #[test]
    fn the_time_of_a_photograph_is_the_next_that_it_says_where_the_first_is_not_there() {
        let tmp = tempfile::tempdir().unwrap();
        let path = tmp.path().join("scan.jpeg");
        fs::write(&path, jpeg_with(&[ascii(Tag::DateTime, "2001:02:03 04:05:06")])).unwrap();
        let facts = facts(&path);
        assert_eq!(facts.taken.as_deref(), Some("2001-02-03T04:05:06"));
        assert_eq!(facts.place, None);
    }

    #[test]
    fn a_file_that_says_nothing_has_its_time_alone() {
        let tmp = tempfile::tempdir().unwrap();
        let text = tmp.path().join("notes.txt");
        fs::write(&text, "nothing").unwrap();
        let facts_of_text = facts(&text);
        assert!(facts_of_text.time.is_some());
        assert_eq!((facts_of_text.taken, facts_of_text.place), (None, None));

        // A picture without Exif, and one that is no picture at all though its name says so.
        let bare = tmp.path().join("bare.jpg");
        fs::write(&bare, [0xff, 0xd8, 0xff, 0xd9]).unwrap();
        assert_eq!(facts(&bare).taken, None);
        let false_name = tmp.path().join("false.jpg");
        fs::write(&false_name, "not a picture").unwrap();
        assert_eq!(facts(&false_name).taken, None);
        assert_eq!(facts(&tmp.path().join("not there.jpg")), Facts::default());
    }
}
