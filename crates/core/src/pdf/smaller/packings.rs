//! The packings of an image that the crate `image` does not read, read here
//! (JBIG2, CCITT fax, JPEG 2000, and one bit to the pixel stored raw or with
//! Flate), and black and white written as fax.
//!
//! The decoders are hayro's own crates, the copies hayro draws pages with;
//! the encoder of fax is the crate `fax`, which `image` brings for TIFF.
//!
//! An image of one bit is given as a grey of eight bits that has two shades,
//! 0 for black and 255 for white, as the PDF draws it: JBIG2 says a black
//! pixel is one, CCITT says so where `BlackIs1` is true, and a gray image of
//! one bit says that one is white; the Decode array that may turn this about
//! is the caller's (`turned`).

use std::io::Write;

use lopdf::{Dictionary, Document, Object, Stream, dictionary};

use super::{Pixels, filter_of, inflate, number, undo_png, value};

/// What a JPEG 2000 says of its colours, without decoding it: how many to a
/// pixel (1 or 3; an alpha it has besides is not counted), where they are
/// grey or RGB.
pub(super) fn jpeg2000_components(bytes: &[u8]) -> Option<usize> {
    let image = std::panic::catch_unwind(|| hayro_jpeg2000::Image::new(bytes, &jpeg2000_settings()).ok())
        .ok()
        .flatten()?;
    match image.color_space().num_channels() {
        n @ (1 | 3) if !matches!(image.color_space(), hayro_jpeg2000::ColorSpace::CMYK) => Some(usize::from(n)),
        _ => None,
    }
}

fn jpeg2000_settings() -> hayro_jpeg2000::DecodeSettings {
    hayro_jpeg2000::DecodeSettings { resolve_palette_indices: true, strict: false, target_resolution: None }
}

/// A JPEG 2000 decoded to eight bits a colour, its alpha left out (a PDF
/// uses it only where `SMaskInData` says, and such an image is not read).
pub(super) fn read_jpeg2000(
    bytes: &[u8],
    components: usize,
    width: u32,
    height: u32,
) -> std::result::Result<Pixels, &'static str> {
    let image = hayro_jpeg2000::Image::new(bytes, &jpeg2000_settings()).map_err(|_| "a JPEG 2000 that cannot be read")?;
    let channels = usize::from(image.color_space().num_channels());
    if channels != components || (image.width(), image.height()) != (width, height) {
        return Err("a JPEG 2000 that is not as the file says");
    }
    let mut data = image.decode().map_err(|_| "a JPEG 2000 that cannot be read")?;
    if image.has_alpha() {
        let step = channels + 1;
        data = data.chunks_exact(step).flat_map(|pixel| pixel[..channels].iter().copied()).collect();
    }
    if data.len() != width as usize * height as usize * components {
        return Err("a JPEG 2000 that is not as the file says");
    }
    Ok(Pixels { width, height, components, data })
}

/// The shade of a pixel of one bit, as it is drawn.
fn shade(white: bool) -> u8 {
    if white { 255 } else { 0 }
}

/// Collects the pixels a decoder of one bit gives, a row after another.
struct Collected {
    data: Vec<u8>,
    rows: u32,
}

impl Collected {
    fn with_room(width: u32, height: u32) -> Collected {
        Collected { data: Vec::with_capacity(width as usize * height as usize), rows: 0 }
    }
}

impl hayro_jbig2::Decoder for Collected {
    fn push_pixel(&mut self, black: bool) {
        self.data.push(shade(!black));
    }

    fn push_pixel_chunk(&mut self, black: bool, chunk_count: u32) {
        self.data.extend(std::iter::repeat_n(shade(!black), chunk_count as usize * 8));
    }

    fn next_line(&mut self) {
        self.rows += 1;
    }
}

impl hayro_ccitt::Decoder for Collected {
    fn push_pixel(&mut self, white: bool) {
        self.data.push(shade(white));
    }

    fn push_pixel_chunk(&mut self, white: bool, chunk_count: u32) {
        self.data.extend(std::iter::repeat_n(shade(white), chunk_count as usize * 8));
    }

    fn next_line(&mut self) {
        self.rows += 1;
    }
}

/// The bytes of a stream the decoder of JBIG2 is given besides the image:
/// its globals, unpacked where they are packed.
fn globals_of(doc: &Document, parms: Option<&Dictionary>) -> std::result::Result<Option<Vec<u8>>, &'static str> {
    let Some(globals) = parms.and_then(|p| value(doc, p, b"JBIG2Globals")) else { return Ok(None) };
    let stream = globals.as_stream().map_err(|_| "JBIG2 globals that are not a stream")?;
    if stream.dict.has(b"Filter") {
        stream.decompressed_content().map(Some).map_err(|_| "JBIG2 globals that cannot be read")
    } else {
        Ok(Some(stream.content.clone()))
    }
}

/// An image packed as JBIG2, with the globals its parameters name.
pub(super) fn read_jbig2(
    doc: &Document,
    stream: &Stream,
    width: u32,
    height: u32,
) -> std::result::Result<Pixels, &'static str> {
    let (_, parms) = filter_of(doc, &stream.dict)?;
    let globals = globals_of(doc, parms)?;
    let image = hayro_jbig2::Image::new_embedded(&stream.content, globals.as_deref())
        .map_err(|_| "a JBIG2 that cannot be read")?;
    if (image.width(), image.height()) != (width, height) {
        return Err("a JBIG2 that is not as the file says");
    }
    let mut collected = Collected::with_room(width, height);
    image.decode(&mut collected).map_err(|_| "a JBIG2 that cannot be read")?;
    if collected.data.len() != width as usize * height as usize {
        return Err("a JBIG2 that is not as the file says");
    }
    Ok(Pixels { width, height, components: 1, data: collected.data })
}

/// An image packed as CCITT fax, Group 3 or 4, as its parameters say.
pub(super) fn read_fax(
    doc: &Document,
    stream: &Stream,
    width: u32,
    height: u32,
) -> std::result::Result<Pixels, &'static str> {
    let (_, parms) = filter_of(doc, &stream.dict)?;
    let empty = Dictionary::new();
    let p = parms.unwrap_or(&empty);
    let flag = |key: &[u8], default: bool| value(doc, p, key).and_then(|o| o.as_bool().ok()).unwrap_or(default);
    let k = number(doc, p, b"K").unwrap_or(0);
    let columns = number(doc, p, b"Columns").unwrap_or(1728);
    if columns != i64::from(width) {
        return Err("a fax that is not as the file says");
    }
    let rows = number(doc, p, b"Rows").and_then(|r| u32::try_from(r).ok()).filter(|r| *r > 0).unwrap_or(height);
    let settings = hayro_ccitt::DecodeSettings {
        columns: width,
        rows: rows.min(height),
        end_of_block: flag(b"EndOfBlock", true),
        end_of_line: flag(b"EndOfLine", false),
        rows_are_byte_aligned: flag(b"EncodedByteAlign", false),
        encoding: match k {
            k if k < 0 => hayro_ccitt::EncodingMode::Group4,
            0 => hayro_ccitt::EncodingMode::Group3_1D,
            k => hayro_ccitt::EncodingMode::Group3_2D { k: u32::try_from(k).unwrap_or(u32::MAX) },
        },
        invert_black: flag(b"BlackIs1", false),
    };
    let mut collected = Collected::with_room(width, height);
    let mut context = hayro_ccitt::DecoderContext::new(settings);
    let read = hayro_ccitt::decode(&stream.content, &mut collected, &mut context);
    // What follows the last row may be broken; the rows themselves may not.
    if collected.rows < height || (read.is_err() && collected.data.len() < width as usize * height as usize) {
        return Err("a fax that cannot be read");
    }
    collected.data.truncate(width as usize * height as usize);
    Ok(Pixels { width, height, components: 1, data: collected.data })
}

/// A gray image of one bit to the pixel, stored raw or with Flate, a row to
/// whole bytes, with a predictor of PNG where it has one.
pub(super) fn read_bits(
    doc: &Document,
    stream: &Stream,
    flate: bool,
    width: u32,
    height: u32,
) -> std::result::Result<Pixels, &'static str> {
    let (w, h) = (width as usize, height as usize);
    let stride = w.div_ceil(8);
    let wanted = stride * h;
    let bits = if flate {
        let (_, parms) = filter_of(doc, &stream.dict)?;
        let predictor = parms.and_then(|p| number(doc, p, b"Predictor")).unwrap_or(1);
        let unpacked = inflate(&stream.content, (wanted + h + 16) as u64);
        if predictor <= 1 {
            unpacked
        } else {
            let p = parms.ok_or("no parameters")?;
            let says = |key: &[u8], default: i64| number(doc, p, key).unwrap_or(default);
            if says(b"Colors", 1) != 1 || says(b"BitsPerComponent", 8) != 1 || says(b"Columns", 1) != i64::from(width) {
                return Err("a predictor that does not fit the image");
            }
            match predictor {
                10..=15 => undo_png(&unpacked, stride, 1, h).ok_or("a predictor that cannot be undone")?,
                _ => return Err("a predictor that is not read here"),
            }
        }
    } else {
        stream.content.clone()
    };
    if bits.len() < wanted {
        return Err("fewer colours than the image says");
    }
    let mut data = Vec::with_capacity(w * h);
    for row in bits.chunks(stride).take(h) {
        data.extend((0..w).map(|x| shade(row[x / 8] >> (7 - x % 8) & 1 == 1)));
    }
    Ok(Pixels { width, height, components: 1, data })
}

// ---------------------------------------------------------------------------
// Black and white written
// ---------------------------------------------------------------------------

/// A grey image made black and white, each pixel at or below `threshold`
/// black: how it is packed (the filter and its parameters) and the bytes.
pub(super) struct BlackAndWhite {
    pub(super) filter: &'static str,
    pub(super) parms: Option<Dictionary>,
    pub(super) content: Vec<u8>,
}

/// As fax, Group 4, where the image is no wider than fax can say (65,535
/// pixels); else one bit to the pixel packed with Flate.
pub(super) fn black_and_white(grey: &[u8], width: u32, height: u32, threshold: u8) -> BlackAndWhite {
    match fax(grey, width, height, threshold) {
        Some(content) => BlackAndWhite {
            filter: "CCITTFaxDecode",
            parms: Some(dictionary! {
                "K" => -1,
                "Columns" => i64::from(width),
                "Rows" => i64::from(height),
                "BlackIs1" => false,
            }),
            content,
        },
        None => BlackAndWhite { filter: "FlateDecode", parms: None, content: flate_bits(grey, width, height, threshold) },
    }
}

/// Fax, Group 4 (`K` -1), black written as black, as `BlackIs1` false reads it.
fn fax(grey: &[u8], width: u32, height: u32, threshold: u8) -> Option<Vec<u8>> {
    let across = u16::try_from(width).ok()?;
    let mut encoder = fax::encoder::Encoder::new(fax::VecWriter::new());
    for row in grey.chunks(width as usize).take(height as usize) {
        let pels = row.iter().map(|g| if *g <= threshold { fax::Color::Black } else { fax::Color::White });
        encoder.encode_line(pels, across).ok()?;
    }
    Some(encoder.finish().ok()?.finish())
}

/// One bit to the pixel, a row to whole bytes, black 0 and white 1, packed with Flate.
fn flate_bits(grey: &[u8], width: u32, height: u32, threshold: u8) -> Vec<u8> {
    let across = width as usize;
    let stride = across.div_ceil(8);
    let mut bits = vec![0xFFu8; stride * height as usize];
    for (y, row) in grey.chunks(across).enumerate() {
        for (x, g) in row.iter().enumerate() {
            if *g <= threshold {
                bits[y * stride + x / 8] &= !(0x80 >> (x % 8));
            }
        }
    }
    let mut packer = flate2::write::ZlibEncoder::new(Vec::new(), flate2::Compression::best());
    let _ = packer.write_all(&bits);
    packer.finish().unwrap_or_default()
}

/// The threshold at which a grey image has as large a share of black as
/// `black` (from 0 to 1): an image of one bit made less dense keeps its
/// strokes as heavy as they were.
pub(super) fn keeping_share(grey: &[u8], black: f64) -> u8 {
    let mut histogram = [0u64; 256];
    for g in grey {
        histogram[usize::from(*g)] += 1;
    }
    let wanted = black * grey.len() as f64;
    let mut below = 0u64;
    let mut best = (f64::MAX, 0u8);
    for (level, n) in histogram.iter().enumerate() {
        below += n;
        let off = (below as f64 - wanted).abs();
        if off < best.0 {
            best = (off, level as u8);
        }
    }
    // Never so far that the whole is black or none of it: a page of one shade stays as it was.
    best.1.min(254)
}

/// The share of an image of two shades that is black.
pub(super) fn share_of_black(grey: &[u8]) -> f64 {
    if grey.is_empty() {
        return 0.0;
    }
    grey.iter().filter(|g| **g < 128).count() as f64 / grey.len() as f64
}

/// The stream of globals a JBIG2's parameters name, by its reference.
pub(super) fn globals_named(doc: &Document, dict: &Dictionary) -> Option<lopdf::ObjectId> {
    let (_, parms) = filter_of(doc, dict).ok()?;
    match parms?.get(b"JBIG2Globals").ok()? {
        Object::Reference(id) => Some(*id),
        _ => None,
    }
}
