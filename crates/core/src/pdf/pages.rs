//! The pages of a PDF made pictures, one after another, to be kept as the
//! images of a stack (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 3).
//!
//! A page that is **one image and nothing else** (a scan: the page draws one
//! image, which covers it, and nothing that is seen besides; words laid
//! unseen over it, as a reading lays them, do not count against it) gives
//! **that image as it is**, whatever resolution it has: a JPEG as its own
//! bytes, an image packed with Flate as a PNG of the same pixels. Where the
//! page is shown turned, the picture is turned to be upright: the pixels of a
//! PNG are turned (nothing is lost), and a JPEG, which cannot be turned
//! without being written again, is given the turn as the Exif of a
//! photograph held sideways says it (its image data are not touched), which
//! Snippets already shows upright, as it does a photograph's.
//!
//! **Any other page** (text, drawings, several images, an image that is
//! masked, JPEG 2000, JBIG2 and CCITT fax, which are not read here) is drawn
//! as it shows, in colour, at the dots to the inch asked, as a PNG.
//!
//! The words a page has already, as a searchable scan has them laid under
//! it or a page of text has them, are handed back with it
//! ([`layer`](crate::ocr::layer)), where they read as words: they are the
//! words read in the image, which *Text of images* need not read again.
//!
//! It is done in a process of its own, as making a PDF smaller is
//! ([`isolated`]): a file can lead the libraries that read it into work
//! without end or memory taken without limit. Each page is written as a file
//! in a folder of the caller's and told when it is done; the child is killed
//! where the one who asked stops it, and what it made is not kept.

use std::io::Cursor;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use image::codecs::jpeg::JpegDecoder;
use image::codecs::png::PngEncoder;
use image::metadata::Orientation;
use image::{ColorType, DynamicImage, ExtendedColorType, GrayImage, ImageDecoder, ImageEncoder, RgbImage};
use lopdf::{Document, Object, ObjectId};
use serde::{Deserialize, Serialize};

use super::drawn::{Contents, Matrix, PageContent};
use super::smaller::{self, Stored};
use super::work::{Failure, place_in};
use crate::error::{Error, IoContext, Result};
use crate::export::tools::{STOPPED, Tool};
use crate::isolated::{self, Ended, Limits};
use crate::ocr::drawing::Pages;
use crate::ocr::layer::{self, Verdict};
use crate::ocr::{Progress, searchable};
use crate::tr;

/// The name of the task the child does.
pub const TASK: &str = "pdf-pages";

/// How much of the page the image must cover to be the page: nine tenths of
/// the area of its crop box.
const COVERS: f32 = 0.9;

/// The fewest and the most dots to the inch pages are asked to be drawn at.
const DOTS: (u32, u32) = (72, 600);

/// How the pages are made.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    /// The dots to the inch a page is drawn at, where it has to be drawn.
    pub dpi: u32,
    /// The first and the last page asked for, counted from one; none for the
    /// first page and the last.
    pub first: Option<usize>,
    pub last: Option<usize>,
}

impl Default for Settings {
    fn default() -> Self {
        Settings { dpi: 300, first: None, last: None }
    }
}

impl Settings {
    /// How many pages are asked for, as far as can be told before the file is
    /// open: all of them, which is taken to be a thousand, where either end is
    /// not said.
    fn asked(&self) -> u64 {
        match (self.first, self.last) {
            (Some(first), Some(last)) if last >= first => (last - first + 1) as u64,
            _ => 1000,
        }
    }
}

/// A page made a picture.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Page {
    /// The page, counted from one in the file.
    pub number: usize,
    /// The number it has in print, where the file says one: `iv`, `A-3`, `12`;
    /// none where it does not, and the page is known by its count.
    pub label: Option<String>,
    /// The picture, in the folder it was made in.
    pub file: PathBuf,
    /// What the picture is called where it is kept: the file's name, and the
    /// page, with the ending the picture has.
    pub name: String,
    /// Whether the picture is the one the page is made of, as it is.
    pub own: bool,
    /// The words the page has, a line to each; none where it has none that
    /// read as words.
    pub words: Option<String>,
}

/// The pages made, and those that could not be.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Made {
    pub pages: Vec<Page>,
    /// The pages, counted from one, that could not be drawn, and are not
    /// among those made.
    pub left_out: Vec<usize>,
}

fn unreadable(e: impl std::fmt::Display) -> Error {
    Error::invalid(tr!("core-pdf-pages-unreadable", message = e.to_string()))
}

fn stopped() -> Error {
    Error::Refused { kind: STOPPED, message: tr!("core-pdf-pages-stopped") }
}

// ---------------------------------------------------------------------------
// Which way a page's image is turned
// ---------------------------------------------------------------------------

/// The direction an axis of the image is drawn in, as its signs on the page
/// (x to the right, y up): nothing where it is not along one axis of the page.
fn direction(x: f32, y: f32, scale: f32) -> Option<(i8, i8)> {
    let sign = |n: f32| if n.abs() <= scale * 0.001 { 0 } else { n.signum() as i8 };
    let (sx, sy) = (sign(x), sign(y));
    ((sx == 0) != (sy == 0)).then_some((sx, sy))
}

/// A direction turned clockwise by `degrees`, a multiple of 90.
fn turned((x, y): (i8, i8), degrees: i64) -> Option<(i8, i8)> {
    match degrees.rem_euclid(360) {
        0 => Some((x, y)),
        90 => Some((y, -x)),
        180 => Some((-x, -y)),
        270 => Some((-y, x)),
        _ => None,
    }
}

/// How an image drawn by `matrix` on a page shown turned by `rotate`
/// degrees is turned and mirrored to be seen as the page shows it: as Exif
/// says it of a photograph, 1 for upright and 6 for one to be turned a
/// quarter to the right. Nothing where it is drawn aslant.
///
/// The image's own sides are the unit square's: its right is the matrix's
/// first axis, its top the second. Upright, the first points to the right of
/// the page and the second up.
fn orientation_of(matrix: Matrix, rotate: i64) -> Option<u8> {
    let [a, b, c, d, ..] = matrix;
    let scale = a.abs().max(b.abs()).max(c.abs()).max(d.abs());
    if !scale.is_finite() || scale <= 0.0 {
        return None;
    }
    let right = turned(direction(a, b, scale)?, rotate)?;
    let top = turned(direction(c, d, scale)?, rotate)?;
    Some(match (right, top) {
        ((1, 0), (0, 1)) => 1,
        ((-1, 0), (0, 1)) => 2,
        ((-1, 0), (0, -1)) => 3,
        ((1, 0), (0, -1)) => 4,
        ((0, -1), (-1, 0)) => 5,
        ((0, -1), (1, 0)) => 6,
        ((0, 1), (1, 0)) => 7,
        ((0, 1), (-1, 0)) => 8,
        _ => return None,
    })
}

/// How much of the box of `crop` (left, bottom, right, top) the image drawn
/// by `matrix` covers, as a share of its area.
fn covers(matrix: Matrix, crop: [f32; 4]) -> f32 {
    let [a, b, c, d, e, f] = matrix;
    let xs = [e, a + e, c + e, a + c + e];
    let ys = [f, b + f, d + f, b + d + f];
    let (left, right) = (xs.iter().copied().fold(f32::MAX, f32::min), xs.iter().copied().fold(f32::MIN, f32::max));
    let (bottom, top) = (ys.iter().copied().fold(f32::MAX, f32::min), ys.iter().copied().fold(f32::MIN, f32::max));
    let across = (right.min(crop[2]) - left.max(crop[0])).max(0.0);
    let up = (top.min(crop[3]) - bottom.max(crop[1])).max(0.0);
    let area = (crop[2] - crop[0]) * (crop[3] - crop[1]);
    if area > 0.0 { across * up / area } else { 0.0 }
}

// ---------------------------------------------------------------------------
// A page's own image
// ---------------------------------------------------------------------------

/// The picture a page is made of, as it is.
struct Own {
    content: Vec<u8>,
    ending: &'static str,
}

/// The segments of a JPEG before its scan, as `(marker, start, end)` of each
/// one's whole: marker, length and body. Nothing where it is not a JPEG that
/// is whole in its head.
fn head_of(bytes: &[u8]) -> Option<Vec<(u8, usize, usize)>> {
    if !bytes.starts_with(&[0xFF, 0xD8]) {
        return None;
    }
    let mut at = 2;
    let mut found = Vec::new();
    while at + 4 <= bytes.len() {
        if bytes[at] != 0xFF {
            return None;
        }
        let marker = bytes[at + 1];
        if marker == 0xDA || marker == 0xD9 {
            return Some(found);
        }
        // A marker that stands alone, and the filling bytes before one.
        if marker == 0xFF {
            at += 1;
            continue;
        }
        if marker == 0x01 || (0xD0..=0xD7).contains(&marker) {
            at += 2;
            continue;
        }
        let length = usize::from(u16::from_be_bytes([bytes[at + 2], bytes[at + 3]]));
        if length < 2 || at + 2 + length > bytes.len() {
            return None;
        }
        found.push((marker, at, at + 2 + length));
        at += 2 + length;
    }
    None
}

/// A JPEG with the Exif that says which way it is to be turned, put in front
/// of its other segments; its image data are the bytes they were. Nothing
/// where the JPEG has Exif of its own, which is not to be said otherwise.
fn with_orientation(jpeg: &[u8], orientation: u8) -> Option<Vec<u8>> {
    let head = head_of(jpeg)?;
    if head.iter().any(|&(marker, from, to)| marker == 0xE1 && jpeg[from + 4..to].starts_with(b"Exif\0\0")) {
        return None;
    }
    // The header of TIFF, big end first, and the one entry of its one directory.
    let mut exif: Vec<u8> = b"Exif\0\0MM\0\x2A\0\0\0\x08".to_vec();
    exif.extend_from_slice(&[0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0]);
    let length = u16::try_from(exif.len() + 2).ok()?;
    let mut out = Vec::with_capacity(jpeg.len() + exif.len() + 4);
    out.extend_from_slice(&[0xFF, 0xD8, 0xFF, 0xE1]);
    out.extend_from_slice(&length.to_be_bytes());
    out.extend_from_slice(&exif);
    out.extend_from_slice(&jpeg[2..]);
    Some(out)
}

/// A JPEG that stands for a page as it is: itself, with the turn of the page
/// said where there is one. Nothing where it has not the colours the file
/// says it has.
fn jpeg_as_it_is(bytes: &[u8], components: usize, orientation: u8) -> Option<Vec<u8>> {
    let decoder = JpegDecoder::new(Cursor::new(bytes)).ok()?;
    let found = match decoder.color_type() {
        ColorType::L8 => 1,
        ColorType::Rgb8 => 3,
        _ => return None,
    };
    if found != components {
        return None;
    }
    if orientation == 1 { Some(bytes.to_vec()) } else { with_orientation(bytes, orientation) }
}

/// The pixels of an image as a PNG, turned to be upright where they are not.
fn png_of(pixels: smaller::Pixels, orientation: u8) -> Option<Vec<u8>> {
    let smaller::Pixels { width, height, components, data } = pixels;
    let mut picture = match components {
        1 => DynamicImage::ImageLuma8(GrayImage::from_raw(width, height, data)?),
        _ => DynamicImage::ImageRgb8(RgbImage::from_raw(width, height, data)?),
    };
    if let Some(turn) = Orientation::from_exif(orientation) {
        picture.apply_orientation(turn);
    }
    let mut out = Vec::new();
    let colours = if components == 1 { ExtendedColorType::L8 } else { ExtendedColorType::Rgb8 };
    PngEncoder::new(&mut out).write_image(picture.as_bytes(), picture.width(), picture.height(), colours).ok()?;
    Some(out)
}

/// The box of a page that is shown: its crop box, else its media box.
fn crop_of(doc: &Document, page: ObjectId) -> Option<[f32; 4]> {
    let dict = doc.get_dictionary(page).ok()?;
    let object =
        searchable::inherited(doc, dict, b"CropBox").or_else(|| searchable::inherited(doc, dict, b"MediaBox"))?;
    searchable::rectangle(doc, object)
}

/// The image a page is made of, as it is, where it is no more than one
/// image that covers it and the image is one that is read here: not a mask
/// or a masked image, nor one of an unusual colour space, of JPEG 2000,
/// JBIG2 or CCITT fax. Where it is not sure, nothing, and the page is drawn.
fn own_image(doc: &Document, page: ObjectId, drawn: &PageContent) -> Option<Own> {
    let [(image, matrix)] = drawn.images.as_slice() else { return None };
    if drawn.other {
        return None;
    }
    let dict = doc.get_dictionary(page).ok()?;
    if covers(*matrix, crop_of(doc, page)?) < COVERS {
        return None;
    }
    let rotate = searchable::inherited(doc, dict, b"Rotate")
        .and_then(|r| doc.dereference(r).ok())
        .and_then(|(_, r)| r.as_i64().ok());
    let orientation = orientation_of(*matrix, rotate.unwrap_or(0))?;
    let candidate = smaller::screen(doc, *image).ok()?;
    let stream = doc.get_object(*image).and_then(Object::as_stream).ok()?;
    match candidate.stored {
        Stored::Jpeg => {
            Some(Own { content: jpeg_as_it_is(&stream.content, candidate.components, orientation)?, ending: "jpg" })
        }
        stored => {
            let pixels = smaller::read_samples(doc, stream, &candidate, stored).ok()?;
            Some(Own { content: png_of(pixels, orientation)?, ending: "png" })
        }
    }
}

// ---------------------------------------------------------------------------
// The words of a page, and its name
// ---------------------------------------------------------------------------

/// The words a page has, a line to each, where they read as words and are
/// not a stamp: what *Text of images* would have read there.
fn words_of(layer: &layer::Layer, index: usize) -> Option<String> {
    if layer.verdict(index) != Verdict::Sound {
        return None;
    }
    let lines = layer.pages.get(index)?.as_ref()?;
    let words: Vec<&str> = lines.iter().map(|l| l.text.trim()).filter(|t| !t.is_empty()).collect();
    (!words.is_empty()).then(|| words.join("\n"))
}

/// What a name of a file may hold of the page: no part of a path, nor what a
/// file system keeps for itself.
fn plain(name: &str) -> String {
    let clean: String =
        name.chars().map(|c| if c.is_control() || "/\\:*?\"<>|".contains(c) { '_' } else { c }).collect();
    clean.trim().to_owned()
}

/// What the pictures of the pages are called: the file's name without its
/// ending, and the page as the file numbers it where it does, else counts it.
fn name_of(stem: &str, page: &str, ending: &str) -> String {
    let stem = plain(stem);
    let page = plain(page);
    format!("{} {page}.{ending}", if stem.is_empty() { "page" } else { stem.as_str() })
}

// ---------------------------------------------------------------------------
// The making
// ---------------------------------------------------------------------------

/// Opens a PDF to have its pages made: a file that asks for a password is
/// refused. Whether it was locked all the same, and opened without one, is
/// told: what its images hold is then not to be had as it is.
fn open(bytes: &[u8]) -> Result<(Document, bool)> {
    let doc = std::panic::catch_unwind(|| Document::load_mem(bytes))
        .map_err(|_| unreadable("the file could not be taken apart"))?
        .map_err(unreadable)?;
    if doc.is_encrypted() {
        return Err(Error::Refused { kind: "locked", message: tr!("core-pdf-pages-locked") });
    }
    let locked = doc.was_encrypted();
    Ok((doc, locked))
}

/// Makes the pages of the PDF at `path` pictures, in `place`, one after
/// another, telling how far it has come; stopped by `stop`. `pdftoppm` is
/// Poppler's, where the application has it, to draw what hayro cannot.
pub fn make_here(
    path: &Path,
    settings: &Settings,
    pdftoppm: Option<&Path>,
    place: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Made> {
    let bytes = Arc::new(std::fs::read(path).context(|| tr!("io-reading", path = path))?);
    let (doc, locked) = open(&bytes)?;
    let numbered = doc.get_pages();
    let count = numbered.len();
    let first = settings.first.unwrap_or(1).max(1);
    let last = settings.last.unwrap_or(count).min(count);
    if first > last {
        return Err(Error::invalid(tr!("core-pdf-pages-none")));
    }
    let total = last - first + 1;
    // What the pages say in words, and what they are called in print.
    let words = layer::read_here(path).unwrap_or_default();
    let labelled = doc.catalog().ok().is_some_and(|catalog| catalog.has(b"PageLabels"));
    let labels = labelled.then(|| layer::labels(&doc, count));
    let stem = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
    let dots = settings.dpi.clamp(DOTS.0, DOTS.1);
    let tool = pdftoppm.map(|p| Tool { path: p.to_owned(), version: String::new(), least: None, data: None });
    let mut drawing: Option<Pages> = None;
    let mut contents = Contents::new(&doc);
    let mut made = Made::default();
    for (done, number) in (first..=last).enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Some(&id) = u32::try_from(number).ok().and_then(|n| numbered.get(&n)) else { continue };
        let index = number - 1;
        // What is locked has its images enciphered, which is not read here.
        let own = if locked { None } else { contents.of_page(id).and_then(|drawn| own_image(&doc, id, &drawn)) };
        let picture = match own {
            Some(own) => Some((own.content, own.ending, true)),
            None => {
                if drawing.is_none() {
                    drawing = Some(Pages::open(path, bytes.clone(), tool.as_ref())?);
                }
                let drawer = drawing.as_ref().ok_or_else(|| unreadable("no page could be drawn"))?;
                match drawer.in_colour(index, dots, place, stop) {
                    Ok(png) => Some((png, "png", false)),
                    Err(e) if e.kind() == STOPPED => return Err(e),
                    Err(e) => {
                        tracing::warn!(%e, page = number, "a page could not be drawn, and is left out");
                        None
                    }
                }
            }
        };
        match picture {
            Some((content, ending, own)) => {
                let file = place.join(format!("page-{number:05}.{ending}"));
                std::fs::write(&file, content).context(|| tr!("io-writing", path = &file))?;
                let label = labels.as_ref().and_then(|l| l.get(index)).cloned();
                let name = name_of(&stem, &label.clone().unwrap_or_else(|| number.to_string()), ending);
                made.pages.push(Page { number, label, file, name, own, words: words_of(&words, index) });
            }
            None => made.left_out.push(number),
        }
        told(Progress { done: done + 1, total, page: number });
    }
    Ok(made)
}

// ---------------------------------------------------------------------------
// In a process of its own
// ---------------------------------------------------------------------------

/// What the child is asked.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct Job {
    pdf: PathBuf,
    settings: Settings,
    /// Poppler's program for drawing pages, where the application has one.
    pdftoppm: Option<PathBuf>,
    /// Where the pictures are written.
    place: PathBuf,
    /// The language the child speaks in, as the application does.
    language: String,
}

fn do_here(job: &Job, told: &mut dyn FnMut(Progress), stop: &AtomicBool) -> std::result::Result<Made, Failure> {
    make_here(&job.pdf, &job.settings, job.pdftoppm.as_deref(), &job.place, told, stop).map_err(|e| Failure::of(&e))
}

/// The task of the child: the job at `input`, told page by page on its output.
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

/// How long the work may take: two minutes, twelve seconds for each page
/// asked for, which is many times what a page takes, and four for each
/// megabyte of the file.
fn time_for(bytes: u64, pages: u64) -> Duration {
    Duration::from_secs(120u64.saturating_add(pages.saturating_mul(12)).saturating_add((bytes >> 20).saturating_mul(4)))
}

/// The pages of a PDF made pictures: what they are, and where the pictures
/// lie, which is where they are until this is let go.
#[derive(Debug)]
pub struct MadePages {
    pub made: Made,
    _place: tempfile::TempDir,
}

/// Makes the pages of the PDF at `path` pictures, in a child, one after
/// another, telling how far it has come; stopped by `stop`. The pictures are
/// written in a folder of their own in `work`, and are gone when the result
/// is let go.
pub fn make(
    path: &Path,
    settings: &Settings,
    pdftoppm: Option<&Tool>,
    work: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<MadePages> {
    let bytes = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    let place = place_in(work)?;
    let job = Job {
        pdf: path.to_owned(),
        settings: *settings,
        pdftoppm: pdftoppm.map(|t| t.path.clone()),
        place: place.path().to_owned(),
        language: crate::i18n::language().to_owned(),
    };
    let limits = Limits::for_file(bytes, time_for(bytes, settings.asked()));
    let input = place.path().join("pdf-pages.json");
    std::fs::write(&input, serde_json::to_vec(&job).map_err(|e| Error::invalid(e.to_string()))?)
        .context(|| tr!("io-writing", path = &input))?;
    let mut lines = |line: &str| match serde_json::from_str::<Progress>(line) {
        Ok(progress) => told(progress),
        Err(_) => tracing::debug!(line, "the process said this on its output"),
    };
    let file = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    let made = match isolated::run_watched::<std::result::Result<Made, Failure>>(TASK, &input, limits, &mut lines, stop)
    {
        None => do_here(&job, told, stop).map_err(Failure::error)?,
        Some(Ok(done)) => done.map_err(Failure::error)?,
        Some(Err(Ended::Stopped)) => return Err(stopped()),
        Some(Err(ended)) => {
            tracing::warn!(%ended, path = %path.display(), "making pictures of the pages of the PDF was given up");
            return Err(match ended {
                Ended::Time => Error::invalid(tr!("core-pdf-pages-time", file = &file)),
                Ended::Memory => Error::invalid(tr!("core-pdf-pages-memory", file = &file)),
                Ended::Failed(why) => {
                    Error::invalid(tr!("core-pdf-pages-failed", file = &file, message = why.as_str()))
                }
                Ended::NotStarted(why) => {
                    Error::invalid(tr!("core-pdf-pages-not-started", file = &file, message = why.as_str()))
                }
                Ended::Stopped => stopped(),
            });
        }
    };
    Ok(MadePages { made, _place: place })
}

#[cfg(test)]
mod tests;
