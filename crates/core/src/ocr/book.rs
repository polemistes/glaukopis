//! A PDF made of images, one page each, with the words read in each laid
//! unseen under it (`docs/plans/snippets-and-stacks.md`, stage 6: a book
//! from a stack).
//!
//! Each image is a page of its own size: its pixels at the density it says,
//! else at 300 dots to the inch, turned upright where it says it is to be
//! turned. A JPEG is laid in as it is, its bytes the file's own (no new
//! compression); any other image as its pixels, compressed without loss,
//! what is transparent standing on white. The PDF is made with lopdf.
//!
//! The words are read by Tesseract, which makes for each image a page of
//! text alone, unseen, and that is laid over the page as a scanned PDF's
//! pages are laid over when it is made searchable (`searchable::lay_over`).
//! Where Tesseract is not installed, the PDF is made without words.

use std::io::{Cursor, Write as _};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

use image::metadata::Orientation;
use lopdf::{Document, Object, Stream, StringFormat, dictionary};

use super::drawing::Drawn;
use super::searchable::{self, Layer};
use super::{Asked, Progress, Reader, place_in, ready, several, stopped, workers};
use crate::error::{Error, IoContext, Result};
use crate::export::Tools;
use crate::tr;

/// The density of an image that says none that can be believed, in dots to the inch.
pub const USUAL_DPI: f32 = 300.0;

/// A density said below this is taken as none: 72 and 96 are what cameras
/// and screens write when they know nothing of print, and a photograph of
/// 4000 dots at 72 to the inch would be a page more than a metre wide.
const LEAST_DPI: f32 = 100.0;
/// A density said above this is taken as none.
const MOST_DPI: f32 = 4800.0;

/// What came of making a PDF of images.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Book {
    pub pdf: Vec<u8>,
    /// The pages made: one for each image that could be laid in.
    pub pages: usize,
    /// The pages whose words were read and laid under them.
    pub read: usize,
    /// Whether the words were read at all: not where Tesseract is not installed.
    pub with_words: bool,
    /// The images that could not be laid in, counted from one among those
    /// given, with why: they have no page.
    pub left_out: Vec<(usize, String)>,
    /// The pages whose words could not be read, counted from one, with why.
    pub failed: Vec<(usize, String)>,
}

/// An image as it is laid in as a page.
#[derive(Debug)]
struct Page {
    /// The image itself, as an XObject.
    image: Stream,
    /// The size of the page in points, as it is shown.
    size: (f32, f32),
    /// The density said, where one can be believed: what Tesseract is told.
    dpi: Option<f32>,
    /// What takes the image's unit square to the page, turned upright: as the matrix of `cm`.
    matrix: [f32; 6],
    /// How many dots it has.
    dots: u64,
}

/// Makes a PDF of the images at `paths`, in their order, a page each, with
/// the words read by Tesseract laid unseen under each where it is
/// installed, in the languages `asked` says. `title` is what the PDF says
/// it is called. Tells how far the reading has come; stopped by `stop`.
pub fn make_book(
    paths: &[PathBuf],
    title: &str,
    tools: &Tools,
    work: &Path,
    asked: &Asked,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Book> {
    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let mut kids = Vec::new();
    // The pages made, with the image each was made of, and the density it said.
    let mut made: Vec<(usize, Option<f32>, u64)> = Vec::new();
    let mut left_out = Vec::new();
    for (index, path) in paths.iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let page = std::fs::read(path).context(|| tr!("io-reading", path = path)).and_then(|bytes| page_of(&bytes));
        let page = match page {
            Ok(page) => page,
            Err(e) => {
                tracing::warn!(path = %path.display(), %e, "an image could not be laid in as a page");
                left_out.push((index + 1, e.to_string()));
                continue;
            }
        };
        let image = doc.add_object(page.image);
        let (width, height) = page.size;
        let matrix = page.matrix.iter().map(|n| number(*n)).collect::<Vec<_>>().join(" ");
        let content = format!("q {matrix} cm /Im0 Do Q\n");
        let content = doc.add_object(Stream::new(dictionary! {}, content.into_bytes()));
        let kid = doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => pages_id,
            "MediaBox" => vec![0.into(), 0.into(), width.into(), height.into()],
            "Resources" => dictionary! { "XObject" => dictionary! { "Im0" => image } },
            "Contents" => content,
        });
        kids.push(Object::Reference(kid));
        made.push((index, page.dpi, page.dots));
    }
    if made.is_empty() {
        return Err(Error::invalid(tr!("ocr-book-no-pages")));
    }
    let count = kids.len();
    doc.objects.insert(
        pages_id,
        Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => kids, "Count" => count as i64 }),
    );
    let catalog = doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => pages_id });
    doc.trailer.set("Root", catalog);
    let info = doc.add_object(dictionary! { "Title" => text_string(title), "Producer" => text_string("Glaukopis") });
    doc.trailer.set("Info", info);
    let mut pdf = Vec::new();
    doc.save_to(&mut pdf).map_err(|e| Error::invalid(e.to_string()))?;
    drop(doc);

    let reader = match ready(tools, asked) {
        Ok(reader) => reader,
        Err(Error::MissingProgram { .. }) => {
            tracing::info!(pages = count, "a PDF of images was made without words: Tesseract is not installed");
            return Ok(Book { pdf, pages: count, read: 0, with_words: false, left_out, failed: Vec::new() });
        }
        Err(e) => return Err(e),
    };
    let place = place_in(work)?;
    let dots = made.iter().map(|(_, _, dots)| *dots).max().unwrap_or(0);
    let numbers: Vec<usize> = (0..count).collect();
    let one = |page: usize| {
        let (index, dpi, _) = made[page];
        layer_of(&reader, &paths[index], dpi, &place.path().join(format!("page-{page}.pgm")), stop)
    };
    let done = several(&numbers, workers(dots), &one, told, stop);
    if stop.load(Ordering::Relaxed) {
        return Err(stopped());
    }
    let mut layers = Vec::new();
    let mut failed = Vec::new();
    for (page, result) in done {
        match result {
            Ok(pdf) => layers.push(Layer { page, pdf }),
            Err(e) => failed.push((page + 1, e.to_string())),
        }
    }
    let read = layers.len();
    if !layers.is_empty() {
        let doc = searchable::open(&pdf)?;
        pdf = searchable::lay_over(pdf, doc, &layers, &[])?;
    }
    tracing::info!(pages = count, read, failed = failed.len(), "a PDF of images was made");
    Ok(Book { pdf, pages: count, read, with_words: true, left_out, failed })
}

/// Has Tesseract read an image, turned upright and grey on white as an
/// image is read, and gives its page of text alone. `picture` is where the
/// picture is written for it, gone afterwards with what is made beside it.
fn layer_of(reader: &Reader, path: &Path, dpi: Option<f32>, picture: &Path, stop: &AtomicBool) -> Result<Vec<u8>> {
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let drawn = Drawn::of_picture(&bytes)?.as_asked(reader.quality);
    drop(bytes);
    drawn.write(picture)?;
    drop(drawn);
    let dpi = dpi.map_or(0, |d| d.round() as u32);
    let read = reader.read(&reader.with, picture, dpi, (false, true), stop);
    for made in [picture.to_path_buf(), picture.with_extension("pdf")] {
        let _ = std::fs::remove_file(made);
    }
    read?.layer.ok_or_else(|| Error::invalid("Tesseract made no page of text"))
}

/// An image as a page: its size as it is shown, the image as an XObject,
/// and how it is turned upright.
fn page_of(bytes: &[u8]) -> Result<Page> {
    use image::ImageDecoder;
    let unreadable = |e: image::ImageError| Error::invalid(tr!("ocr-picture-unreadable", message = e.to_string()));
    let reader = image::ImageReader::new(Cursor::new(bytes))
        .with_guessed_format()
        .map_err(|e| Error::invalid(tr!("ocr-picture-unreadable", message = e.to_string())))?;
    let jpeg = reader.format() == Some(image::ImageFormat::Jpeg);
    let mut decoder = reader.into_decoder().map_err(unreadable)?;
    let orientation = decoder.orientation().unwrap_or(Orientation::NoTransforms);
    let (width, height) = decoder.dimensions();
    let said = density(bytes);
    let image = match jpeg.then(|| jpeg_facts(bytes)).flatten() {
        Some(facts) if facts.width == width && facts.height == height => jpeg_image(bytes, &facts),
        _ => pixels_image(image::DynamicImage::from_decoder(decoder).map_err(unreadable)?)?,
    };
    let (dpi_x, dpi_y) = said.unwrap_or((USUAL_DPI, USUAL_DPI));
    // Its size in points as it is stored, then as it is shown.
    let stored = (width as f32 * 72.0 / dpi_x, height as f32 * 72.0 / dpi_y);
    let size = if turned_on_its_side(orientation) { (stored.1, stored.0) } else { stored };
    Ok(Page {
        image,
        size,
        dpi: said.map(|(x, y)| x.max(y)),
        matrix: upright(orientation, size),
        dots: u64::from(width) * u64::from(height),
    })
}

/// Whether an image turned as it says it is to be is as wide as it was high.
fn turned_on_its_side(orientation: Orientation) -> bool {
    matches!(
        orientation,
        Orientation::Rotate90 | Orientation::Rotate270 | Orientation::Rotate90FlipH | Orientation::Rotate270FlipH
    )
}

/// What takes the unit square of an image to a page of `size` (width and
/// height in points), the image turned as it says it is to be (as the
/// image library turns it, `apply_orientation`): as the matrix of `cm`.
///
/// Where a point of the image stands, `u` across from the left and `t` down
/// from the top, both from nought to one, it stands when turned at
/// `x = ax·u + bx·t + cx` across and `y = ay·u + by·t + cy` down. In the
/// image's space in a PDF, `v = 1 − t` counts up from the bottom, and so
/// does the page.
pub fn upright(orientation: Orientation, (width, height): (f32, f32)) -> [f32; 6] {
    let (ax, bx, cx, ay, by, cy) = match orientation {
        Orientation::NoTransforms => (1.0, 0.0, 0.0, 0.0, 1.0, 0.0),
        Orientation::Rotate90 => (0.0, -1.0, 1.0, 1.0, 0.0, 0.0),
        Orientation::Rotate180 => (-1.0, 0.0, 1.0, 0.0, -1.0, 1.0),
        Orientation::Rotate270 => (0.0, 1.0, 0.0, -1.0, 0.0, 1.0),
        Orientation::FlipHorizontal => (-1.0, 0.0, 1.0, 0.0, 1.0, 0.0),
        Orientation::FlipVertical => (1.0, 0.0, 0.0, 0.0, -1.0, 1.0),
        Orientation::Rotate90FlipH => (0.0, 1.0, 0.0, 1.0, 0.0, 0.0),
        Orientation::Rotate270FlipH => (0.0, -1.0, 1.0, -1.0, 0.0, 1.0),
    };
    // x = ax·u − bx·v + (bx + cx); y, counted up, = 1 − (ay·u − by·v + by + cy).
    [ax * width, -ay * height, -bx * width, by * height, (bx + cx) * width, (1.0 - by - cy) * height]
}

/// What a JPEG says of itself that it is laid in by: its size, its colours,
/// and whether Adobe wrote it, whose four colours are kept turned about.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct JpegFacts {
    width: u32,
    height: u32,
    components: u8,
    adobe: bool,
}

/// The facts of a JPEG that every reader of PDF can show as it is: one of
/// eight bits, coded as baseline, extended or progressive, of one, three
/// or four colours. None for any other, which is laid in as its pixels.
fn jpeg_facts(bytes: &[u8]) -> Option<JpegFacts> {
    if !bytes.starts_with(&[0xFF, 0xD8]) {
        return None;
    }
    let mut adobe = false;
    let mut at = 2;
    while at + 4 <= bytes.len() {
        if bytes[at] != 0xFF {
            return None;
        }
        let marker = bytes[at + 1];
        if marker == 0xFF {
            at += 1;
            continue;
        }
        if matches!(marker, 0x01 | 0xD0..=0xD7) {
            at += 2;
            continue;
        }
        let length = usize::from(u16::from_be_bytes([bytes[at + 2], bytes[at + 3]]));
        let segment = bytes.get(at + 4..at + 2 + length)?;
        match marker {
            0xEE if segment.starts_with(b"Adobe") => adobe = true,
            0xC0..=0xC2 => {
                let [precision, h0, h1, w0, w1, components, ..] = *segment else { return None };
                let (width, height) =
                    (u32::from(u16::from_be_bytes([w0, w1])), u32::from(u16::from_be_bytes([h0, h1])));
                return (precision == 8 && width > 0 && height > 0 && matches!(components, 1 | 3 | 4))
                    .then_some(JpegFacts { width, height, components, adobe });
            }
            // Coded otherwise (lossless, arithmetic), or the picture begun before its size was said.
            0xC3 | 0xC5..=0xC7 | 0xC9..=0xCB | 0xCD..=0xCF | 0xDA => return None,
            _ => {}
        }
        at += 2 + length;
    }
    None
}

/// A JPEG as an image XObject, its bytes as they are.
fn jpeg_image(bytes: &[u8], facts: &JpegFacts) -> Stream {
    let space = match facts.components {
        1 => "DeviceGray",
        4 => "DeviceCMYK",
        _ => "DeviceRGB",
    };
    let mut dict = dictionary! {
        "Type" => "XObject",
        "Subtype" => "Image",
        "Width" => i64::from(facts.width),
        "Height" => i64::from(facts.height),
        "ColorSpace" => space,
        "BitsPerComponent" => 8,
        "Filter" => "DCTDecode",
    };
    // Adobe's programs keep the four colours of a JPEG turned about.
    if facts.components == 4 && facts.adobe {
        dict.set("Decode", [1, 0, 1, 0, 1, 0, 1, 0].map(Object::Integer).to_vec());
    }
    let mut stream = Stream::new(dict, bytes.to_vec());
    stream.allows_compression = false;
    stream
}

/// An image as its pixels, eight bits to a colour, compressed without
/// loss: grey where it has no colour, what is transparent laid on white.
fn pixels_image(picture: image::DynamicImage) -> Result<Stream> {
    let (width, height) = (picture.width(), picture.height());
    let over_white = |value: u8, alpha: u8| -> u8 {
        let a = u32::from(alpha);
        ((u32::from(value) * a + 255 * (255 - a)) / 255) as u8
    };
    let colour = picture.color();
    let (space, raw): (&str, Vec<u8>) = match (colour.has_color(), colour.has_alpha()) {
        (false, false) => ("DeviceGray", picture.into_luma8().into_raw()),
        (false, true) => {
            ("DeviceGray", picture.into_luma_alpha8().pixels().map(|p| over_white(p.0[0], p.0[1])).collect())
        }
        (true, false) => ("DeviceRGB", picture.into_rgb8().into_raw()),
        (true, true) => (
            "DeviceRGB",
            picture
                .into_rgba8()
                .pixels()
                .flat_map(|p| {
                    let [r, g, b, a] = p.0;
                    [over_white(r, a), over_white(g, a), over_white(b, a)]
                })
                .collect(),
        ),
    };
    let mut packed = flate2::write::ZlibEncoder::new(Vec::with_capacity(raw.len() / 2), flate2::Compression::default());
    packed.write_all(&raw).map_err(|e| Error::invalid(e.to_string()))?;
    let packed = packed.finish().map_err(|e| Error::invalid(e.to_string()))?;
    let mut stream = Stream::new(
        dictionary! {
            "Type" => "XObject",
            "Subtype" => "Image",
            "Width" => i64::from(width),
            "Height" => i64::from(height),
            "ColorSpace" => space,
            "BitsPerComponent" => 8,
            "Filter" => "FlateDecode",
        },
        packed,
    );
    stream.allows_compression = false;
    Ok(stream)
}

/// The density an image says it has, across and down, in dots to the
/// inch, where it says one that can be believed: from a JPEG's JFIF or a
/// PNG's `pHYs`, else from its Exif.
pub fn density(bytes: &[u8]) -> Option<(f32, f32)> {
    let believed = |(x, y): (f32, f32)| {
        let fits = |d: f32| (LEAST_DPI..=MOST_DPI).contains(&d);
        (fits(x) && fits(y)).then_some((x, y))
    };
    jfif_density(bytes)
        .or_else(|| png_density(bytes))
        .and_then(believed)
        .or_else(|| exif_density(bytes).and_then(believed))
}

/// The density a JPEG's JFIF segment says, where it says it in inches or centimetres.
fn jfif_density(bytes: &[u8]) -> Option<(f32, f32)> {
    let segment = bytes.strip_prefix(&[0xFF, 0xD8, 0xFF, 0xE0])?;
    let body = segment.get(2..16)?;
    if !body.starts_with(b"JFIF\0") {
        return None;
    }
    let x = f32::from(u16::from_be_bytes([body[8], body[9]]));
    let y = f32::from(u16::from_be_bytes([body[10], body[11]]));
    match body[7] {
        1 => Some((x, y)),
        2 => Some((x * 2.54, y * 2.54)),
        _ => None,
    }
}

/// The density a PNG's `pHYs` says, where it says it in metres.
fn png_density(bytes: &[u8]) -> Option<(f32, f32)> {
    let mut rest = bytes.strip_prefix(b"\x89PNG\r\n\x1a\n")?;
    while rest.len() >= 12 {
        let length = u32::from_be_bytes(rest[..4].try_into().ok()?) as usize;
        let kind = &rest[4..8];
        let data = rest.get(8..8 + length)?;
        if kind == b"pHYs" && length == 9 {
            if data[8] != 1 {
                return None;
            }
            let per_metre = |at: usize| u32::from_be_bytes([data[at], data[at + 1], data[at + 2], data[at + 3]]) as f32;
            return Some((per_metre(0) * 0.0254, per_metre(4) * 0.0254));
        }
        if kind == b"IDAT" || kind == b"IEND" {
            return None;
        }
        rest = rest.get(12 + length..)?;
    }
    None
}

/// The density an image's Exif says, in inches or centimetres.
fn exif_density(bytes: &[u8]) -> Option<(f32, f32)> {
    use exif::{In, Tag, Value};
    let exif = exif::Reader::new().read_from_container(&mut Cursor::new(bytes)).ok()?;
    let rational = |tag: Tag| match exif.get_field(tag, In::PRIMARY)?.value {
        Value::Rational(ref parts) => parts.first().filter(|r| r.denom != 0).map(|r| r.to_f64() as f32),
        _ => None,
    };
    let (x, y) = (rational(Tag::XResolution)?, rational(Tag::YResolution)?);
    match exif.get_field(Tag::ResolutionUnit, In::PRIMARY).and_then(|f| f.value.get_uint(0)) {
        Some(3) => Some((x * 2.54, y * 2.54)),
        Some(2) | None => Some((x, y)),
        _ => None,
    }
}

/// A string of the PDF's own as it is read anywhere: in UTF-16, high byte first, after its mark.
fn text_string(text: &str) -> Object {
    let mut bytes = vec![0xFE, 0xFF];
    bytes.extend(text.encode_utf16().flat_map(u16::to_be_bytes));
    Object::String(bytes, StringFormat::Hexadecimal)
}

/// A number as a PDF's content writes it, to the thousandth.
fn number(n: f32) -> String {
    let n = (n * 1000.0).round() / 1000.0;
    if n == n.trunc() { format!("{}", n as i64) } else { format!("{n}") }
}

#[cfg(test)]
mod tests;
