//! A PDF made smaller by its images (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 2).
//!
//! A scan is made of images, and they are large far beyond what they show:
//! 600 dots to the inch where 200 are enough to read, colour where the page
//! is black on grey. Each image of the file is decoded, made no denser than
//! asked at the largest size it is drawn at anywhere in the file
//! ([`drawn`](super::drawn)), made grey where it has no colour, or where
//! grey or black and white is asked, and written again: JPEG for colour and
//! grey, fax (CCITT, Group 4) for black and white. An image that is black and
//! white already (one bit to the pixel, as JBIG2 and fax always are) stays
//! black and white whatever is asked; made less dense, it is made grey and
//! less dense first, then black and white again at Otsu's threshold, as any
//! grey is. An image that comes out no smaller than it was
//! is left as it was: a page of JBIG2 at its own resolution, since fax is
//! larger than JBIG2.
//!
//! Only the images are written anew. Text, the content of the pages, fonts,
//! links, bookmarks, page labels and the unseen words laid under a scanned
//! page are not touched: the file is read with lopdf, and written again from
//! what it read.
//!
//! What is read: JPEG, Flate and images stored raw, of eight bits to a colour
//! or one bit to the pixel; JBIG2, with its globals; CCITT fax, Group 3 and 4;
//! JPEG 2000 ([`packings`]). What is left as it is, and counted as such:
//! stencils (`ImageMask`), images with a soft mask or a mask (a JPEG 2000 with
//! its mask in itself, `SMaskInData`, too), the masks themselves, colour
//! spaces other than grey and RGB (indexed, CMYK, separation, Lab), images of
//! other bits to a colour than eight or one, those of eight bits with a Decode
//! array that turns their colours about, more than one filter, and those that
//! cannot be read.
//!
//! It is done in a process of its own ([`isolated`]): a file can lead the
//! libraries that read it into work without end or memory taken without
//! limit. The work is told image by image on the child's output, and ended by
//! killing the child where the one who asked stops it.

use std::collections::HashSet;
use std::io::{Cursor, Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use image::codecs::jpeg::{JpegDecoder, JpegEncoder};
use image::imageops::FilterType;
use image::{ColorType, ExtendedColorType, ImageBuffer, ImageDecoder, Luma, Rgb};
use lopdf::{Dictionary, Document, Object, ObjectId, Stream};
use serde::{Deserialize, Serialize};

use super::drawn::Drawn;
use super::work::{Failure, place_in};
use crate::error::{Error, IoContext, Result};
use crate::export::tools::STOPPED;
use crate::isolated::{self, Ended, Limits};
use crate::ocr::Progress;
use crate::tr;

/// The name of the task the child does.
pub const TASK: &str = "pdf-smaller";

/// What colour the images of a file are kept in.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Colour {
    /// As they are; an image that has no colour is made grey all the same.
    #[default]
    AsItIs,
    Grey,
    BlackAndWhite,
}

/// How a PDF is made smaller.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    /// The most dots to the inch an image keeps at the size it is drawn;
    /// nothing, for as it is.
    pub dpi: Option<u32>,
    /// How good a JPEG is made, from 1 to 100: 85, 70 and 50 are offered.
    pub quality: u8,
    pub colour: Colour,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { dpi: Some(300), quality: 70, colour: Colour::AsItIs }
    }
}

/// What making a file smaller will come to, as far as it can be told from a few of its images.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Estimate {
    /// What the file is, in bytes.
    pub before: u64,
    /// What it comes to, about.
    pub about: u64,
    /// How many images it has.
    pub images: usize,
}

/// What came of making a file smaller.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Made {
    pub before: u64,
    /// What the new file is, in bytes; as `before` where none was written.
    pub after: u64,
    /// How many images the file has.
    pub images: usize,
    /// How many of them were made smaller.
    pub changed: usize,
    /// How many were left as they were: those that could not be made smaller, or were not read.
    pub left_as_they_are: usize,
    /// Whether the new file was written: not where no image came out smaller.
    pub written: bool,
}

/// An image stored in more than this many bytes when it is unpacked is left alone.
const MOST_BYTES: u64 = 256 << 20;

/// How many of the largest images the estimate is made from.
const SAMPLE: usize = 8;

/// The differences between the colours of a pixel within which it has no colour.
const NO_COLOUR: i16 = 8;

fn unreadable(e: impl std::fmt::Display) -> Error {
    Error::invalid(tr!("core-pdf-unreadable", message = e.to_string()))
}

fn stopped() -> Error {
    Error::Refused { kind: STOPPED, message: tr!("core-pdf-stopped") }
}

/// Opens a PDF to have its images made smaller: one that is locked cannot be
/// written again without being locked in the same way.
pub(super) fn open(bytes: &[u8]) -> Result<Document> {
    let doc = std::panic::catch_unwind(|| Document::load_mem(bytes))
        .map_err(|_| unreadable("the file could not be taken apart"))?
        .map_err(unreadable)?;
    if doc.is_encrypted() || doc.was_encrypted() {
        return Err(Error::Refused { kind: "locked", message: tr!("core-pdf-locked") });
    }
    Ok(doc)
}

// ---------------------------------------------------------------------------
// The images of a file, and which can be made smaller
// ---------------------------------------------------------------------------

/// The images of a document, each with the bytes it holds, in the order of
/// their objects. The masks are left out: they are images that belong to
/// others, which are left as they are.
fn images_of(doc: &Document) -> Vec<(ObjectId, u64)> {
    let mut found = Vec::new();
    let mut masks = HashSet::new();
    for (id, object) in &doc.objects {
        let Ok(stream) = object.as_stream() else { continue };
        if stream.dict.get(b"Subtype").and_then(Object::as_name).ok() != Some(b"Image".as_slice()) {
            continue;
        }
        found.push((*id, stream.content.len() as u64));
        for key in [b"SMask".as_slice(), b"Mask".as_slice()] {
            if let Ok(Object::Reference(mask)) = stream.dict.get(key) {
                masks.insert(*mask);
            }
        }
    }
    found.retain(|(id, _)| !masks.contains(id));
    found
}

/// How an image is stored.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Stored {
    /// As JPEG.
    Jpeg,
    /// Packed with Flate.
    Flate,
    /// Not packed.
    Raw,
    /// As JBIG2: black and white.
    Jbig2,
    /// As CCITT fax: black and white.
    Fax,
    /// As JPEG 2000.
    Jpeg2000,
}

/// An image that can be read here.
#[derive(Debug, Clone, Copy)]
pub(super) struct Candidate {
    pub(super) stored: Stored,
    /// How many colours to a pixel the file says it has: 1 or 3.
    pub(super) components: usize,
    pub(super) width: u32,
    pub(super) height: u32,
    /// How many bits a colour has as it is stored: 8, or 1 for an image that
    /// is black and white already. For a JPEG and a JPEG 2000, 8, what they
    /// are decoded to.
    pub(super) bits: u8,
    /// Whether its Decode array turns black and white about: an image of one bit only.
    pub(super) turned: bool,
}

/// The value of a key of an image, by its reference where it has one.
fn value<'a>(doc: &'a Document, dict: &'a Dictionary, key: &[u8]) -> Option<&'a Object> {
    dict.get(key).ok().and_then(|o| doc.dereference(o).ok()).map(|(_, o)| o)
}

fn number(doc: &Document, dict: &Dictionary, key: &[u8]) -> Option<i64> {
    value(doc, dict, key)?.as_i64().ok()
}

/// How many colours to a pixel a colour space has, where it is one this reads:
/// grey and RGB, as the device's or as calibrated or described by a profile.
fn components_of(doc: &Document, space: &Object) -> Option<usize> {
    let (_, space) = doc.dereference(space).ok()?;
    match space {
        Object::Name(name) => match name.as_slice() {
            b"DeviceGray" | b"G" | b"CalGray" => Some(1),
            b"DeviceRGB" | b"RGB" | b"CalRGB" => Some(3),
            _ => None,
        },
        Object::Array(items) => match items.first()?.as_name().ok()? {
            b"CalGray" | b"DeviceGray" | b"G" => Some(1),
            b"CalRGB" | b"DeviceRGB" | b"RGB" => Some(3),
            b"ICCBased" => {
                let (_, profile) = doc.dereference(items.get(1)?).ok()?;
                match profile.as_stream().ok()?.dict.get(b"N").ok()?.as_i64().ok()? {
                    1 => Some(1),
                    3 => Some(3),
                    _ => None,
                }
            }
            _ => None,
        },
        _ => None,
    }
}

/// The one filter an image is packed with, where it has one at the most; its
/// parameters, where it says them.
fn filter_of<'a>(
    doc: &'a Document,
    dict: &'a Dictionary,
) -> std::result::Result<(Option<&'a [u8]>, Option<&'a Dictionary>), &'static str> {
    let filter = match value(doc, dict, b"Filter") {
        None => None,
        Some(Object::Name(name)) => Some(name.as_slice()),
        Some(Object::Array(list)) => match list.as_slice() {
            [] => None,
            [one] => Some(
                doc.dereference(one).ok().and_then(|(_, o)| o.as_name().ok()).ok_or("a filter that is not named")?,
            ),
            _ => return Err("several filters"),
        },
        Some(_) => return Err("a filter that is not named"),
    };
    let parms = match value(doc, dict, b"DecodeParms") {
        None | Some(Object::Null) => None,
        Some(Object::Dictionary(d)) => Some(d),
        Some(Object::Array(list)) => match list.as_slice() {
            [one] => doc.dereference(one).ok().and_then(|(_, o)| o.as_dict().ok()),
            _ => None,
        },
        Some(_) => None,
    };
    Ok((filter, parms))
}

/// Looks at an image to see whether it can be made smaller here: nothing
/// is decoded. Why not, where it cannot.
pub(super) fn screen(doc: &Document, id: ObjectId) -> std::result::Result<Candidate, &'static str> {
    let stream = doc.get_object(id).and_then(Object::as_stream).map_err(|_| "not an image")?;
    let dict = &stream.dict;
    if value(doc, dict, b"ImageMask").and_then(|o| o.as_bool().ok()) == Some(true) {
        return Err("a stencil");
    }
    if dict.has(b"SMask") || dict.has(b"Mask") {
        return Err("an image with a mask");
    }
    let (filter, parms) = filter_of(doc, dict)?;
    let stored = match filter {
        None => Stored::Raw,
        Some(b"FlateDecode") => Stored::Flate,
        Some(b"DCTDecode") => Stored::Jpeg,
        Some(b"JBIG2Decode") => Stored::Jbig2,
        Some(b"CCITTFaxDecode") => Stored::Fax,
        Some(b"JPXDecode") => Stored::Jpeg2000,
        Some(_) => return Err("a format that is not read here"),
    };
    let width = number(doc, dict, b"Width").and_then(|n| u32::try_from(n).ok()).filter(|n| *n > 0).ok_or("no width")?;
    let height =
        number(doc, dict, b"Height").and_then(|n| u32::try_from(n).ok()).filter(|n| *n > 0).ok_or("no height")?;
    let components = match value(doc, dict, b"ColorSpace") {
        Some(space) => components_of(doc, space),
        // A JPEG 2000 may say its colours in itself alone.
        None if stored == Stored::Jpeg2000 => packings::jpeg2000_components(&stream.content),
        None => None,
    }
    .ok_or("a colour space that is not read here")?;
    let bits = match (stored, number(doc, dict, b"BitsPerComponent")) {
        (Stored::Jpeg | Stored::Jpeg2000, _) => 8,
        (Stored::Jbig2 | Stored::Fax, None | Some(1)) | (Stored::Raw | Stored::Flate, Some(1)) => 1,
        (Stored::Raw | Stored::Flate, Some(8)) => 8,
        _ => return Err("not eight bits to a colour"),
    };
    if bits == 1 && components != 1 {
        return Err("a colour space that is not read here");
    }
    match stored {
        // The colours of a JPEG may be given other than as the file says, which the decoder does not know.
        Stored::Jpeg if parms.is_some_and(|p| p.has(b"ColorTransform")) => {
            return Err("a JPEG with a transform of its colours");
        }
        Stored::Jpeg2000 if number(doc, dict, b"SMaskInData").is_some_and(|n| n != 0) => {
            return Err("an image with a mask");
        }
        _ => {}
    }
    let mut turned = false;
    // The Decode of a JPEG 2000 is not read by a reader, unless it is a stencil.
    if let Some(Object::Array(decode)) = value(doc, dict, b"Decode").filter(|_| stored != Stored::Jpeg2000) {
        let numbers: Vec<f32> =
            decode.iter().filter_map(|n| doc.dereference(n).ok().and_then(|(_, n)| n.as_float().ok())).collect();
        let plain = numbers.len() == components * 2 && numbers.chunks(2).all(|pair| pair == [0.0, 1.0]);
        turned = bits == 1 && numbers == [1.0, 0.0];
        if !plain && !turned {
            return Err("colours turned about by Decode");
        }
    }
    if u64::from(width) * u64::from(height) * components as u64 > MOST_BYTES {
        return Err("too large to be read");
    }
    Ok(Candidate { stored, components, width, height, bits, turned })
}

// ---------------------------------------------------------------------------
// Reading an image
// ---------------------------------------------------------------------------

/// The pixels of an image: its size, how many colours to a pixel, and the
/// colours of each pixel after another.
pub(super) struct Pixels {
    pub(super) width: u32,
    pub(super) height: u32,
    pub(super) components: usize,
    pub(super) data: Vec<u8>,
}

fn read_jpeg(bytes: &[u8], components: usize) -> std::result::Result<Pixels, &'static str> {
    let decoder = JpegDecoder::new(Cursor::new(bytes)).map_err(|_| "a JPEG that cannot be read")?;
    let found = match decoder.color_type() {
        ColorType::L8 => 1,
        ColorType::Rgb8 => 3,
        _ => return Err("a JPEG of colours that are not read here"),
    };
    if found != components || decoder.total_bytes() > MOST_BYTES {
        return Err("a JPEG that is not as the file says");
    }
    let (width, height) = decoder.dimensions();
    let mut data = vec![0u8; usize::try_from(decoder.total_bytes()).map_err(|_| "too large to be read")?];
    decoder.read_image(&mut data).map_err(|_| "a JPEG that cannot be read")?;
    Ok(Pixels { width, height, components, data })
}

/// Unpacks Flate as far as `most` bytes and no further.
fn inflate(packed: &[u8], most: u64) -> Vec<u8> {
    let mut out = Vec::new();
    let read = flate2::read::ZlibDecoder::new(packed).take(most).read_to_end(&mut out);
    if read.is_err() && packed.len() > 2 {
        // A broken checksum: as raw deflate after the header, as the readers of PDF do.
        out.clear();
        let _ = flate2::read::DeflateDecoder::new(&packed[2..]).take(most).read_to_end(&mut out);
    }
    out
}

fn paeth(a: u8, b: u8, c: u8) -> u8 {
    let (ia, ib, ic) = (i16::from(a), i16::from(b), i16::from(c));
    let p = ia + ib - ic;
    let (pa, pb, pc) = ((p - ia).abs(), (p - ib).abs(), (p - ic).abs());
    if pa <= pb && pa <= pc {
        a
    } else if pb <= pc {
        b
    } else {
        c
    }
}

/// The rows of `data` as they were before the predictor of PNG made each
/// of them out of the one above and the pixel before. `row` is the bytes of
/// a row, `step` the bytes of a pixel.
fn undo_png(data: &[u8], row: usize, step: usize, height: usize) -> Option<Vec<u8>> {
    if data.len() < (row + 1) * height {
        return None;
    }
    let mut out = vec![0u8; row * height];
    for y in 0..height {
        let filter = data[y * (row + 1)];
        let line = &data[y * (row + 1) + 1..(y + 1) * (row + 1)];
        for x in 0..row {
            let a = if x >= step { out[y * row + x - step] } else { 0 };
            let b = if y > 0 { out[(y - 1) * row + x] } else { 0 };
            let c = if y > 0 && x >= step { out[(y - 1) * row + x - step] } else { 0 };
            out[y * row + x] = match filter {
                0 => line[x],
                1 => line[x].wrapping_add(a),
                2 => line[x].wrapping_add(b),
                3 => line[x].wrapping_add(((u16::from(a) + u16::from(b)) / 2) as u8),
                4 => line[x].wrapping_add(paeth(a, b, c)),
                _ => return None,
            };
        }
    }
    Some(out)
}

/// The rows of `data` as they were before the predictor of TIFF made each
/// pixel the difference from the one before.
fn undo_tiff(mut data: Vec<u8>, row: usize, step: usize) -> Vec<u8> {
    for line in data.chunks_mut(row) {
        for x in step..line.len() {
            line[x] = line[x].wrapping_add(line[x - step]);
        }
    }
    data
}

/// The samples of an image of eight bits to a colour, stored raw or with
/// Flate; an error for any other ([`read_pixels`] reads them all).
pub(super) fn read_samples(
    doc: &Document,
    stream: &Stream,
    candidate: &Candidate,
    stored: Stored,
) -> std::result::Result<Pixels, &'static str> {
    if candidate.bits != 8 || !matches!(stored, Stored::Raw | Stored::Flate) {
        return Err("not eight bits to a colour stored raw or with Flate");
    }
    let Candidate { width, height, components, .. } = *candidate;
    let (w, h) = (width as usize, height as usize);
    let wanted = w * h * components;
    let mut data = match stored {
        Stored::Raw => stream.content.clone(),
        _ => {
            let (_, parms) = filter_of(doc, &stream.dict)?;
            let predictor = parms.and_then(|p| number(doc, p, b"Predictor")).unwrap_or(1);
            let unpacked = inflate(&stream.content, (wanted + h + 16) as u64);
            if predictor <= 1 {
                unpacked
            } else {
                let p = parms.ok_or("no parameters")?;
                let says = |key: &[u8], default: i64| number(doc, p, key).unwrap_or(default);
                if says(b"Colors", 1) != components as i64
                    || says(b"BitsPerComponent", 8) != 8
                    || says(b"Columns", 1) != i64::from(width)
                {
                    return Err("a predictor that does not fit the image");
                }
                match predictor {
                    2 => undo_tiff(unpacked, w * components, components),
                    10..=15 => {
                        undo_png(&unpacked, w * components, components, h).ok_or("a predictor that cannot be undone")?
                    }
                    _ => return Err("a predictor that is not read here"),
                }
            }
        }
    };
    if data.len() < wanted {
        return Err("fewer colours than the image says");
    }
    data.truncate(wanted);
    Ok(Pixels { width, height, components, data })
}

/// The pixels of an image that [`screen`] found can be read, however it is
/// stored: eight bits to a colour, and an image of one bit as two shades, 0
/// for black and 255 for white, as the file draws it.
pub(super) fn read_pixels(
    doc: &Document,
    stream: &Stream,
    candidate: &Candidate,
) -> std::result::Result<Pixels, &'static str> {
    let Candidate { stored, width, height, components, bits, turned } = *candidate;
    let mut pixels = match stored {
        Stored::Jpeg => read_jpeg(&stream.content, components)?,
        Stored::Jpeg2000 => packings::read_jpeg2000(&stream.content, components, width, height)?,
        Stored::Jbig2 => packings::read_jbig2(doc, stream, width, height)?,
        Stored::Fax => packings::read_fax(doc, stream, width, height)?,
        Stored::Raw | Stored::Flate if bits == 1 => {
            packings::read_bits(doc, stream, stored == Stored::Flate, width, height)?
        }
        Stored::Raw | Stored::Flate => read_samples(doc, stream, candidate, stored)?,
    };
    if turned {
        for shade in &mut pixels.data {
            *shade = 255 - *shade;
        }
    }
    Ok(pixels)
}

// ---------------------------------------------------------------------------
// Making an image smaller
// ---------------------------------------------------------------------------

/// What an image is made, where it comes out smaller.
struct Rewrite {
    dict: Dictionary,
    content: Vec<u8>,
}

/// Why an image is left as it is, or what it is made.
enum Outcome {
    Smaller(Rewrite),
    AsItIs(&'static str),
}

/// How many pixels an image is made to have along each side, the most the
/// file draws it at: its own size where that is already no more, or where the
/// saving is too small to be worth the blur of making it so.
fn target(width: u32, height: u32, drawn: Option<(f32, f32)>, page: (f32, f32), dpi: Option<u32>) -> (u32, u32) {
    let Some(dpi) = dpi.filter(|d| *d > 0) else { return (width, height) };
    let dpi = dpi as f32;
    let (wanted_width, wanted_height) = match drawn {
        Some((across, up)) => (across / 72.0 * dpi, up / 72.0 * dpi),
        // Never found drawn: as if its longer side filled the longer side of the largest page.
        None => {
            let longest = page.0.max(page.1);
            let longest = if longest > 0.0 { longest } else { 842.0 };
            let scale = longest / 72.0 * dpi / width.max(height) as f32;
            (width as f32 * scale, height as f32 * scale)
        }
    };
    let across = (wanted_width.ceil() as u32).clamp(1, width);
    let up = (wanted_height.ceil() as u32).clamp(1, height);
    if u64::from(across) * u64::from(up) * 10 < u64::from(width) * u64::from(height) * 9 {
        (across, up)
    } else {
        (width, height)
    }
}

/// Whether an image of three colours to the pixel has none: each pixel's
/// colours lie within a few of one another.
fn has_no_colour(rgb: &[u8]) -> bool {
    rgb.as_chunks::<3>().0.iter().all(|p| {
        (i16::from(p[0]) - i16::from(p[1])).abs() <= NO_COLOUR && (i16::from(p[1]) - i16::from(p[2])).abs() <= NO_COLOUR
    })
}

/// Grey, by the weights the eye gives the three colours.
fn grey_of(rgb: &[u8]) -> Vec<u8> {
    rgb.as_chunks::<3>()
        .0
        .iter()
        .map(|p| ((299 * u32::from(p[0]) + 587 * u32::from(p[1]) + 114 * u32::from(p[2])) / 1000) as u8)
        .collect()
}

/// The pixels made fewer, by `filter`: Lanczos for a picture, the plainer
/// triangle for black and white, which reads the same made black and white
/// again and takes half the time.
fn resized(pixels: Pixels, (width, height): (u32, u32), filter: FilterType) -> Pixels {
    if (width, height) == (pixels.width, pixels.height) {
        return pixels;
    }
    let Pixels { width: from_width, height: from_height, components, data } = pixels;
    let data = match components {
        1 => ImageBuffer::<Luma<u8>, _>::from_raw(from_width, from_height, data)
            .map(|picture| image::imageops::resize(&picture, width, height, filter).into_raw()),
        _ => ImageBuffer::<Rgb<u8>, _>::from_raw(from_width, from_height, data)
            .map(|picture| image::imageops::resize(&picture, width, height, filter).into_raw()),
    };
    Pixels { width, height, components, data: data.unwrap_or_default() }
}

/// The threshold that parts the greys into dark and light so that each
/// part is as even as it can be (Otsu's method): a grey above it is white.
fn otsu(grey: &[u8]) -> u8 {
    let mut histogram = [0u64; 256];
    for g in grey {
        histogram[usize::from(*g)] += 1;
    }
    let total = grey.len() as f64;
    let sum: f64 = histogram.iter().enumerate().map(|(level, n)| level as f64 * *n as f64).sum();
    let (mut below, mut below_sum, mut best, mut at) = (0f64, 0f64, -1f64, 127u8);
    for (level, n) in histogram.iter().enumerate() {
        below += *n as f64;
        if below == 0.0 {
            continue;
        }
        let above = total - below;
        if above == 0.0 {
            break;
        }
        below_sum += level as f64 * *n as f64;
        let (mean_below, mean_above) = (below_sum / below, (sum - below_sum) / above);
        let between = below * above * (mean_below - mean_above) * (mean_below - mean_above);
        if between > best {
            best = between;
            at = level as u8;
        }
    }
    at
}

fn jpeg(pixels: &Pixels, quality: u8) -> Option<Vec<u8>> {
    let mut out = Vec::new();
    let colours = if pixels.components == 1 { ExtendedColorType::L8 } else { ExtendedColorType::Rgb8 };
    JpegEncoder::new_with_quality(&mut out, quality.clamp(1, 100))
        .encode(&pixels.data, pixels.width, pixels.height, colours)
        .ok()?;
    Some(out)
}

/// Makes the image smaller, where it comes out smaller than it is.
fn shrink(doc: &Document, id: ObjectId, drawn: &Drawn, settings: &Settings) -> Outcome {
    let candidate = match screen(doc, id) {
        Ok(candidate) => candidate,
        Err(why) => return Outcome::AsItIs(why),
    };
    let Ok(stream) = doc.get_object(id).and_then(Object::as_stream) else { return Outcome::AsItIs("not an image") };
    let mut pixels = match read_pixels(doc, stream, &candidate) {
        Ok(pixels) => pixels,
        Err(why) => return Outcome::AsItIs(why),
    };
    let was = pixels.components;
    let size = target(pixels.width, pixels.height, drawn.of_image(id), drawn.page, settings.dpi);
    // An image of one bit is black and white already, and stays so.
    let two_shades = candidate.bits == 1;
    let less_dense = size != (pixels.width, pixels.height);
    // The colours are lost before the pixels are made fewer: grey is a third of the work.
    if pixels.components == 3 && (settings.colour != Colour::AsItIs || has_no_colour(&pixels.data)) {
        pixels = Pixels { components: 1, data: grey_of(&pixels.data), ..pixels };
    }
    let pixels = resized(pixels, size, if two_shades { FilterType::Triangle } else { FilterType::Lanczos3 });
    if pixels.data.is_empty() {
        return Outcome::AsItIs("it could not be made smaller");
    }
    let mut dict = stream.dict.clone();
    dict.set("Width", i64::from(pixels.width));
    dict.set("Height", i64::from(pixels.height));
    dict.remove(b"DecodeParms");
    dict.remove(b"Decode");
    dict.remove(b"SMaskInData");
    let content = if two_shades || settings.colour == Colour::BlackAndWhite {
        // Made less dense, an image of one bit is grey, and made black and white again as any grey is: Otsu's
        // threshold keeps the thinnest strokes, which one that keeps the share of black loses (record 0134).
        let threshold = if two_shades && !less_dense { 127 } else { otsu(&pixels.data) };
        let made = packings::black_and_white(&pixels.data, pixels.width, pixels.height, threshold);
        dict.set("BitsPerComponent", 1);
        dict.set("ColorSpace", "DeviceGray");
        dict.set("Filter", made.filter);
        if let Some(parms) = made.parms {
            dict.set("DecodeParms", parms);
        }
        made.content
    } else {
        dict.set("BitsPerComponent", 8);
        // What it was is kept, a profile with it, where the colours are as they were; a JPEG 2000
        // that says its colours in itself alone is given them.
        if pixels.components != was || !dict.has(b"ColorSpace") {
            dict.set("ColorSpace", if pixels.components == 1 { "DeviceGray" } else { "DeviceRGB" });
        }
        dict.set("Filter", "DCTDecode");
        match jpeg(&pixels, settings.quality) {
            Some(bytes) => bytes,
            None => return Outcome::AsItIs("it could not be written again"),
        }
    };
    if content.is_empty() || content.len() >= stream.content.len() {
        return Outcome::AsItIs("it would be no smaller");
    }
    Outcome::Smaller(Rewrite { dict, content })
}

/// `shrink`, where what it does with an image it cannot read is no more than that image left as it is.
fn shrunk(doc: &Document, id: ObjectId, drawn: &Drawn, settings: &Settings) -> Outcome {
    std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| shrink(doc, id, drawn, settings)))
        .unwrap_or(Outcome::AsItIs("it could not be read"))
}

// ---------------------------------------------------------------------------
// The estimate, and the making
// ---------------------------------------------------------------------------

/// What making the file at `path` smaller will come to, found by making a
/// few of its largest images smaller and taking the rest to follow them.
pub fn estimate_here(path: &Path, settings: &Settings, stop: &AtomicBool) -> Result<Estimate> {
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let before = bytes.len() as u64;
    let doc = open(&bytes)?;
    drop(bytes);
    let images = images_of(&doc);
    let mut candidates: Vec<(ObjectId, u64)> =
        images.iter().copied().filter(|(id, _)| screen(&doc, *id).is_ok()).collect();
    if candidates.is_empty() {
        return Ok(Estimate { before, about: before, images: images.len() });
    }
    candidates.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    let kept_in_all: u64 = candidates.iter().map(|(_, size)| *size).sum();
    candidates.truncate(SAMPLE);
    let drawn = Drawn::of(&doc);
    let (mut was, mut comes_to) = (0u64, 0u64);
    for (id, size) in candidates {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        was += size;
        comes_to += match shrunk(&doc, id, &drawn, settings) {
            Outcome::Smaller(made) => made.content.len() as u64,
            Outcome::AsItIs(_) => size,
        };
    }
    // What they come to, taken over all the images that can be read.
    let share = if was == 0 { 1.0 } else { comes_to as f64 / was as f64 };
    let saved = (kept_in_all as f64 * (1.0 - share)).round() as u64;
    Ok(Estimate { before, about: before.saturating_sub(saved).max(1), images: images.len() })
}

/// Takes out the streams of JBIG2 globals among `globals` that no image names
/// any more, now that the images that named them are written otherwise.
fn drop_unused_globals(doc: &mut Document, mut globals: HashSet<ObjectId>) {
    if globals.is_empty() {
        return;
    }
    for object in doc.objects.values() {
        if let Ok(stream) = object.as_stream()
            && let Some(named) = packings::globals_named(doc, &stream.dict)
        {
            globals.remove(&named);
        }
    }
    for id in globals {
        doc.objects.remove(&id);
    }
}

/// Makes the PDF at `path` smaller and writes it at `out`, one image after
/// another, telling how far it has come; stopped by `stop`. Nothing is
/// written where no image came out smaller.
pub fn make_here(
    path: &Path,
    settings: &Settings,
    out: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Made> {
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let before = bytes.len() as u64;
    let mut doc = open(&bytes)?;
    drop(bytes);
    let images = images_of(&doc);
    let drawn = Drawn::of(&doc);
    let total = images.len();
    let mut changed = 0;
    let mut globals = HashSet::new();
    for (index, (id, _)) in images.iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        match shrunk(&doc, *id, &drawn, settings) {
            Outcome::Smaller(made) => {
                if let Some(named) = doc.get_object(*id).ok().and_then(|o| o.as_stream().ok()) {
                    globals.extend(packings::globals_named(&doc, &named.dict));
                }
                if let Some(stream) = doc.objects.get_mut(id).and_then(|o| o.as_stream_mut().ok()) {
                    stream.dict = made.dict;
                    stream.set_content(made.content);
                    changed += 1;
                }
            }
            Outcome::AsItIs(why) => tracing::debug!(object = ?id, why, "an image was left as it was"),
        }
        told(Progress { done: index + 1, total, page: index + 1 });
    }
    if changed == 0 {
        return Ok(Made { before, after: before, images: total, changed, left_as_they_are: total, written: false });
    }
    drop_unused_globals(&mut doc, globals);
    let file = std::fs::File::create(out).context(|| tr!("io-writing", path = out))?;
    let mut writer = std::io::BufWriter::new(file);
    doc.save_to(&mut writer).map_err(|e| unreadable(e.to_string()))?;
    writer.flush().context(|| tr!("io-writing", path = out))?;
    drop(writer);
    let after = std::fs::metadata(out).context(|| tr!("io-reading", path = out))?.len();
    Ok(Made { before, after, images: total, changed, left_as_they_are: total - changed, written: true })
}

// ---------------------------------------------------------------------------
// In a process of its own
// ---------------------------------------------------------------------------

/// What the child is asked.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct Job {
    pdf: PathBuf,
    settings: Settings,
    /// The language the child speaks in, as the application does.
    language: String,
    task: Asked,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
enum Asked {
    Estimate,
    Make { out: PathBuf },
}

/// What the child gives.
#[derive(Debug, Clone, Serialize, Deserialize)]
enum Done {
    Estimated(Estimate),
    Made(Made),
}

fn do_here(job: &Job, told: &mut dyn FnMut(Progress), stop: &AtomicBool) -> std::result::Result<Done, Failure> {
    match &job.task {
        Asked::Estimate => estimate_here(&job.pdf, &job.settings, stop).map(Done::Estimated),
        Asked::Make { out } => make_here(&job.pdf, &job.settings, out, told, stop).map(Done::Made),
    }
    .map_err(|e| Failure::of(&e))
}

/// The task of the child: the job at `input`, told image by image on its output.
pub(crate) fn task(input: &Path) -> std::result::Result<Vec<u8>, String> {
    let bytes = std::fs::read(input).map_err(|e| e.to_string())?;
    let job: Job = serde_json::from_slice(&bytes).map_err(|e| e.to_string())?;
    crate::i18n::set_language(&job.language);
    let mut tell = |progress: Progress| {
        if let Ok(line) = serde_json::to_string(&progress) {
            isolated::tell(&line);
        }
    };
    // It is stopped by being killed.
    let done = do_here(&job, &mut tell, &AtomicBool::new(false));
    serde_json::to_vec(&done).map_err(|e| e.to_string())
}

/// How long the work on a file of `bytes` may take: a minute, and some
/// seconds for each megabyte, many times what an image takes. A megabyte of
/// JBIG2 is some eight pages of 600 dots to the inch, each decoded, made
/// fewer and written as fax: eight seconds to it, for making.
fn time_for(bytes: u64, per_megabyte: u64) -> Duration {
    Duration::from_secs(60 + (bytes >> 20).saturating_mul(per_megabyte))
}

fn in_child(
    job: Job,
    bytes: u64,
    time: Duration,
    place: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Done> {
    let limits = Limits::for_file(bytes, time);
    let input = place.join("pdf-smaller.json");
    std::fs::write(&input, serde_json::to_vec(&job).map_err(|e| Error::invalid(e.to_string()))?)
        .context(|| tr!("io-writing", path = &input))?;
    let mut lines = |line: &str| match serde_json::from_str::<Progress>(line) {
        Ok(progress) => told(progress),
        Err(_) => tracing::debug!(line, "the process said this on its output"),
    };
    let file = job.pdf.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    match isolated::run_watched::<std::result::Result<Done, Failure>>(TASK, &input, limits, &mut lines, stop) {
        None => do_here(&job, told, stop).map_err(Failure::error),
        Some(Ok(done)) => done.map_err(Failure::error),
        Some(Err(Ended::Stopped)) => Err(stopped()),
        Some(Err(ended)) => {
            tracing::warn!(%ended, path = %job.pdf.display(), "making the PDF smaller was given up");
            Err(match ended {
                Ended::Time => Error::invalid(tr!("core-pdf-time", file = &file)),
                Ended::Memory => Error::invalid(tr!("core-pdf-memory", file = &file)),
                Ended::Failed(why) => Error::invalid(tr!("core-pdf-failed", file = &file, message = why.as_str())),
                Ended::NotStarted(why) => {
                    Error::invalid(tr!("core-pdf-not-started", file = &file, message = why.as_str()))
                }
                Ended::Stopped => stopped(),
            })
        }
    }
}

/// What making the PDF at `path` smaller comes to, asked of a child, which
/// reads the file and makes a few of its largest images smaller. `work` is
/// a folder of the application's for what is made on the way.
pub fn estimate(path: &Path, settings: &Settings, work: &Path, stop: &AtomicBool) -> Result<Estimate> {
    let bytes = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    let place = place_in(work)?;
    let job = Job {
        pdf: path.to_owned(),
        settings: *settings,
        language: crate::i18n::language().to_owned(),
        task: Asked::Estimate,
    };
    match in_child(job, bytes, time_for(bytes, 1), place.path(), &mut |_| {}, stop)? {
        Done::Estimated(estimate) => Ok(estimate),
        Done::Made(_) => Err(Error::invalid("the work was not what was asked")),
    }
}

/// A PDF made smaller: what came of it, and where the new file lies, which
/// is where it is until this is let go.
#[derive(Debug)]
pub struct Smaller {
    pub made: Made,
    /// The new file; nothing where no image came out smaller, or where the file is no smaller.
    pub file: Option<PathBuf>,
    _place: tempfile::TempDir,
}

/// Makes the PDF at `path` smaller, in a child, an image after another,
/// telling how far it has come; stopped by `stop`. The new file is written
/// in a folder of its own in `work`, and is gone when the result is let go.
pub fn make(
    path: &Path,
    settings: &Settings,
    work: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Smaller> {
    let bytes = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    let place = place_in(work)?;
    let out = place.path().join("smaller.pdf");
    let job = Job {
        pdf: path.to_owned(),
        settings: *settings,
        language: crate::i18n::language().to_owned(),
        task: Asked::Make { out: out.clone() },
    };
    match in_child(job, bytes, time_for(bytes, 8), place.path(), told, stop)? {
        Done::Made(made) => {
            let file = (made.written && made.after < made.before && out.is_file()).then_some(out);
            Ok(Smaller { made, file, _place: place })
        }
        Done::Estimated(_) => Err(Error::invalid("the work was not what was asked")),
    }
}

mod packings;

#[cfg(test)]
mod tests;
