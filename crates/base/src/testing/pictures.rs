//! Little pictures for the tests, and a photograph with all that a telephone says of one.

use exif::experimental::Writer;
use exif::{Field, In, Rational, Tag, Value};
use image::ImageEncoder;

/// A picture of four points by three, in one colour.
pub const PNG: [u8; 73] = [
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 4, 0, 0, 0, 3, 8, 2, 0, 0, 0, 59, 150, 57,
    145, 0, 0, 0, 16, 73, 68, 65, 84, 120, 218, 99, 56, 17, 160, 1, 71, 12, 56, 57, 0, 44, 54, 15, 1, 74, 169, 232,
    210, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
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
