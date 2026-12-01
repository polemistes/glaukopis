//! What a PDF holds besides its pages, each kind counted and weighed in
//! bytes (record 0157; stage 2 of
//! `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`).
//!
//! The kinds are those a copy can be made without ([`without`](super::without)),
//! in the order the window lists them. A kind is weighed by taking it out of
//! a light copy of the file, its streams emptied and their sizes kept aside,
//! and adding up what can then no longer be reached from the file's trailer:
//! what it holds and what only it refers to. The words under a scan are
//! weighed by the content of the pages without them, as it would be packed.
//!
//! A picture repeated on the pages is found by structure alone: one image
//! (or images of the same bytes) drawn on at least half the pages and on at
//! least three, each time over less than a quarter of the page. Glaukopis
//! does not decide whether it belongs to the book: it shows it, as the
//! picture it is, with on how many pages, and the writer chooses.

use std::collections::{HashMap, HashSet};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::io::Read;
use std::path::Path;
use std::sync::atomic::AtomicBool;

use base64::Engine;
use image::GrayImage;
use lopdf::{Document, Object, ObjectId, Stream};
use serde::{Deserialize, Serialize};

use super::drawn::Contents;
use super::smaller::{Stored, read_samples, screen};
use super::without::{self, bookkeeping, reachable, same_streams};
use crate::error::{IoContext, Result};
use crate::ocr::searchable::{inherited, rectangle};
use crate::tr;

/// A kind of thing a PDF holds besides its pages.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Kind {
    /// The annotations of the pages that are not links, form fields or
    /// attached files: notes, highlights, lines, drawings by hand, stamps,
    /// with their pop-ups.
    Comments,
    /// The same image drawn on many pages, not covering them.
    Repeated,
    /// Link annotations.
    Links,
    /// The outline.
    Bookmarks,
    /// Embedded files, and the annotations that hold one.
    Attached,
    /// The form's fields, with what is written in them.
    Forms,
    /// JavaScript, and what is done on opening.
    Scripts,
    /// A small picture of each page.
    Thumbnails,
    /// What the file says of itself: the information dictionary and the XMP metadata.
    About,
    /// What programs left for themselves: `PieceInfo`.
    Programs,
    /// Text drawn unseen, as laid under a scan.
    Unseen,
}

impl Kind {
    /// Every kind, in the order the window lists them.
    pub const ALL: [Kind; 11] = [
        Kind::Comments,
        Kind::Repeated,
        Kind::Links,
        Kind::Bookmarks,
        Kind::Attached,
        Kind::Forms,
        Kind::Scripts,
        Kind::Thumbnails,
        Kind::About,
        Kind::Programs,
        Kind::Unseen,
    ];

    /// Whether it is ticked when the window opens: only what cannot be seen
    /// and nobody reads (the owner's word, 2026-11-30).
    pub fn ticked(self) -> bool {
        matches!(self, Kind::Scripts | Kind::Thumbnails | Kind::Programs)
    }
}

/// One kind a file holds: how many, and how many bytes they come to, about.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Held {
    pub kind: Kind,
    /// How many: comments, pictures, links, bookmarks, files, fields,
    /// scripts, pages with a thumbnail, parts that describe the file,
    /// places where programs left something, pages with words under them.
    pub count: usize,
    pub bytes: u64,
    /// Whether it is ticked when the window opens.
    pub ticked: bool,
}

/// A picture repeated on the pages.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Repeated {
    /// What it is chosen by: the number of its first object.
    pub key: String,
    /// On how many pages it is drawn.
    pub pages: usize,
    /// How large it is, in pixels.
    pub width: u32,
    pub height: u32,
    /// What it comes to in the file, about.
    pub bytes: u64,
    /// The picture, small, as a PNG in base64; nothing where it cannot be read here.
    pub picture: Option<String>,
}

/// What a PDF holds besides its pages.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Holds {
    /// What the file is, in bytes.
    pub before: u64,
    pub pages: usize,
    /// The kinds it holds, in the order they are listed; none it does not hold.
    pub kinds: Vec<Held>,
    /// The pictures repeated on its pages, the most pages first.
    pub repeated: Vec<Repeated>,
    /// What the copy is smaller by whatever is chosen, about: what nothing
    /// refers to, and streams that are the same as another.
    pub always: u64,
    /// Whether it is signed, which a copy is not.
    pub signed: bool,
    /// Whether its form was filled in.
    pub filled: bool,
}

/// What the copy is made without.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Chosen {
    /// The kinds; `repeated` among them is every picture repeated.
    pub kinds: Vec<Kind>,
    /// The pictures repeated, by their keys.
    pub pictures: Vec<String>,
}

// ---------------------------------------------------------------------------
// Pictures repeated on the pages
// ---------------------------------------------------------------------------

/// A picture is repeated where it is drawn on at least this many pages …
const LEAST_PAGES: usize = 3;

/// … and on at least this share of them …
const LEAST_SHARE_OF_PAGES: f32 = 0.5;

/// … each time over less than this share of the page.
const MOST_SHARE_OF_PAGE: f32 = 0.25;

/// How many repeated pictures are shown at the most.
const MOST_PICTURES: usize = 50;

/// The longest side of a picture shown, in pixels, across and up.
const SHOWN: (u32, u32) = (240, 96);

/// A picture found repeated: the images that are it, the same bytes each.
#[derive(Debug, Clone)]
pub(super) struct Picture {
    pub(super) images: Vec<ObjectId>,
    pub(super) pages: usize,
    width: u32,
    height: u32,
}

impl Picture {
    pub(super) fn key(&self) -> String {
        let (number, generation) = self.images[0];
        format!("{number} {generation}")
    }
}

fn number(doc: &Document, stream: &Stream, key: &[u8]) -> Option<i64> {
    let value = stream.dict.get(key).ok()?;
    doc.dereference(value).ok()?.1.as_i64().ok()
}

/// What an image is, for finding images of the same bytes.
fn image_key(doc: &Document, stream: &Stream) -> (u64, usize, i64, i64) {
    let mut hasher = DefaultHasher::new();
    stream.content.hash(&mut hasher);
    (
        hasher.finish(),
        stream.content.len(),
        number(doc, stream, b"Width").unwrap_or(0),
        number(doc, stream, b"Height").unwrap_or(0),
    )
}

/// The pictures drawn on many pages, not covering them, the most pages first.
pub(super) fn repeated(doc: &Document) -> Vec<Picture> {
    let pages: Vec<ObjectId> = doc.page_iter().collect();
    if pages.len() < LEAST_PAGES {
        return Vec::new();
    }
    // For each image, the pages it is drawn on, and the largest share of a page it covers.
    let mut drawn: HashMap<ObjectId, (HashSet<usize>, f32)> = HashMap::new();
    let mut contents = Contents::new(doc);
    for (index, page) in pages.iter().enumerate() {
        let Ok(dict) = doc.get_dictionary(*page) else { continue };
        let area = inherited(doc, dict, b"MediaBox")
            .and_then(|m| rectangle(doc, m))
            .map(|[left, bottom, right, top]| (right - left) * (top - bottom))
            .filter(|a| a.is_finite() && *a > 1.0)
            .unwrap_or(612.0 * 792.0);
        let Some(content) = contents.of_page(*page) else { continue };
        for (image, [a, b, c, d, _, _]) in content.images {
            let share = (a * d - b * c).abs() / area;
            let seen = drawn.entry(image).or_insert_with(|| (HashSet::new(), 0.0));
            seen.0.insert(index);
            seen.1 = if share.is_finite() { seen.1.max(share) } else { f32::INFINITY };
        }
    }
    // Images of the same bytes are one picture.
    let mut groups: HashMap<(u64, usize, i64, i64), Vec<ObjectId>> = HashMap::new();
    for id in drawn.keys() {
        let Ok(stream) = doc.get_object(*id).and_then(Object::as_stream) else { continue };
        groups.entry(image_key(doc, stream)).or_default().push(*id);
    }
    let least = LEAST_PAGES.max((pages.len() as f32 * LEAST_SHARE_OF_PAGES).ceil() as usize);
    let mut found: Vec<Picture> = groups
        .into_iter()
        .filter_map(|((_, _, width, height), mut images)| {
            images.sort();
            let mut on = HashSet::new();
            let mut largest = 0.0f32;
            for image in &images {
                let (pages, share) = &drawn[image];
                on.extend(pages.iter().copied());
                largest = largest.max(*share);
            }
            (on.len() >= least && largest < MOST_SHARE_OF_PAGE).then(|| Picture {
                images,
                pages: on.len(),
                width: u32::try_from(width).unwrap_or(0),
                height: u32::try_from(height).unwrap_or(0),
            })
        })
        .collect();
    found.sort_by(|a, b| b.pages.cmp(&a.pages).then(a.images.cmp(&b.images)));
    found.truncate(MOST_PICTURES);
    found
}

/// An image of one bit to the pixel, stored as it is or packed with Flate:
/// a stencil, or black and white.
fn one_bit(doc: &Document, stream: &Stream) -> Option<GrayImage> {
    let width = u32::try_from(number(doc, stream, b"Width")?).ok().filter(|w| *w > 0 && *w <= 20_000)?;
    let height = u32::try_from(number(doc, stream, b"Height")?).ok().filter(|h| *h > 0 && *h <= 20_000)?;
    let stride = width.div_ceil(8) as usize;
    let wanted = stride * height as usize;
    let data = match stream.dict.get(b"Filter").ok().and_then(|f| doc.dereference(f).ok()).map(|(_, f)| f) {
        None => stream.content.clone(),
        Some(Object::Name(name)) if name == b"FlateDecode" && !stream.dict.has(b"DecodeParms") => {
            let mut out = Vec::new();
            flate2::read::ZlibDecoder::new(stream.content.as_slice())
                .take(wanted as u64 + 16)
                .read_to_end(&mut out)
                .ok()?;
            out
        }
        Some(_) => return None,
    };
    if data.len() < wanted {
        return None;
    }
    // A sample of nought is black, in a stencil as in black and white, unless Decode turns it about.
    let turned = stream
        .dict
        .get(b"Decode")
        .ok()
        .and_then(|d| d.as_array().ok())
        .and_then(|d| d.first())
        .and_then(|n| n.as_float().ok())
        .is_some_and(|first| first > 0.5);
    Some(GrayImage::from_fn(width, height, |x, y| {
        let bit = data[y as usize * stride + x as usize / 8] >> (7 - x % 8) & 1;
        image::Luma([if (bit == 1) != turned { 255 } else { 0 }])
    }))
}

/// The image as a picture to be shown, small; nothing where it cannot be
/// read here. A mask it has is not read: the picture is shown as it is
/// without it. The document is changed (the mask is forgotten), and is not
/// to be written after.
pub(super) fn picture_of(doc: &mut Document, id: ObjectId) -> Option<String> {
    let picture: image::DynamicImage = {
        if let Ok(stream) = doc.get_object_mut(id).and_then(Object::as_stream_mut) {
            stream.dict.remove(b"SMask");
            stream.dict.remove(b"Mask");
        }
        let doc = &*doc;
        let stream = doc.get_object(id).and_then(Object::as_stream).ok()?;
        let filter = stream.dict.get(b"Filter").ok().and_then(|f| f.as_name().ok());
        let stencil = stream.dict.get(b"ImageMask").and_then(Object::as_bool).unwrap_or(false);
        if stencil || number(doc, stream, b"BitsPerComponent") == Some(1) {
            image::DynamicImage::ImageLuma8(one_bit(doc, stream)?)
        } else if filter == Some(b"DCTDecode".as_slice()) {
            image::load_from_memory_with_format(&stream.content, image::ImageFormat::Jpeg).ok()?
        } else {
            let candidate = screen(doc, id).ok()?;
            if candidate.stored == Stored::Jpeg {
                // A JPEG named in a list of one filter.
                return picture_png(
                    image::load_from_memory_with_format(&stream.content, image::ImageFormat::Jpeg).ok()?,
                );
            }
            let pixels = read_samples(doc, stream, &candidate, candidate.stored).ok()?;
            match pixels.components {
                1 => image::DynamicImage::ImageLuma8(GrayImage::from_raw(pixels.width, pixels.height, pixels.data)?),
                _ => {
                    image::DynamicImage::ImageRgb8(image::RgbImage::from_raw(pixels.width, pixels.height, pixels.data)?)
                }
            }
        }
    };
    picture_png(picture)
}

/// A picture made small enough to be shown, as a PNG in base64.
fn picture_png(picture: image::DynamicImage) -> Option<String> {
    let scale = (SHOWN.0 as f32 / picture.width() as f32).min(SHOWN.1 as f32 / picture.height() as f32).min(1.0);
    let across = ((picture.width() as f32 * scale).round() as u32).max(1);
    let up = ((picture.height() as f32 * scale).round() as u32).max(1);
    let small = picture.resize_exact(across, up, image::imageops::FilterType::Triangle);
    let mut png = Vec::new();
    small.write_to(&mut std::io::Cursor::new(&mut png), image::ImageFormat::Png).ok()?;
    Some(base64::engine::general_purpose::STANDARD.encode(png))
}

// ---------------------------------------------------------------------------
// Weighing
// ---------------------------------------------------------------------------

/// About how many bytes an object takes as it is written in a file.
pub(super) fn weight(object: &Object) -> u64 {
    match object {
        Object::Null => 4,
        Object::Boolean(_) => 5,
        Object::Integer(n) => n.to_string().len() as u64 + 1,
        Object::Real(_) => 8,
        Object::Name(name) => name.len() as u64 + 2,
        Object::String(s, _) => s.len() as u64 + 2,
        Object::Array(items) => 2 + items.iter().map(weight).sum::<u64>(),
        Object::Dictionary(dict) => 4 + dict.iter().map(|(k, v)| k.len() as u64 + 2 + weight(v)).sum::<u64>(),
        Object::Stream(stream) => {
            20 + stream.content.len() as u64
                + stream.dict.iter().map(|(k, v)| k.len() as u64 + 2 + weight(v)).sum::<u64>()
        }
        Object::Reference(_) => 8,
    }
}

/// The file as a light copy, every stream emptied: what is taken out of it
/// to weigh a kind need not carry what the pictures are.
fn skeleton(doc: &Document) -> Document {
    let mut light = Document::new();
    light.version = doc.version.clone();
    light.max_id = doc.max_id;
    light.trailer = doc.trailer.clone();
    light.objects = doc
        .objects
        .iter()
        .map(|(id, object)| {
            let object = match object {
                Object::Stream(stream) => Object::Stream(Stream::new(stream.dict.clone(), Vec::new())),
                other => other.clone(),
            };
            (*id, object)
        })
        .collect();
    light
}

/// What a file holds: read here, in the process that asks.
pub fn holds_here(path: &Path, stop: &AtomicBool) -> Result<Holds> {
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let before = bytes.len() as u64;
    let mut doc = without::open(&bytes)?;
    drop(bytes);
    let pages = doc.get_pages().len();
    // What each stream holds, kept aside: the light copy of the file has its streams emptied.
    let held: HashMap<ObjectId, u64> =
        doc.objects.iter().filter_map(|(id, o)| o.as_stream().ok().map(|s| (*id, s.content.len() as u64))).collect();
    let light = skeleton(&doc);
    let reached = reachable(&light);
    // What the file comes to: each object that can be reached, as it is written.
    let weigh_all = |d: &Document, reached: &HashSet<ObjectId>| -> u64 {
        let trailer = weight(&Object::Dictionary(d.trailer.clone()));
        trailer
            + reached
                .iter()
                .filter_map(|id| d.objects.get(id).map(|o| weight(o) + 20 + held.get(id).copied().unwrap_or(0)))
                .sum::<u64>()
    };
    let all = weigh_all(&light, &reached);
    let weigh = |take: &dyn Fn(&mut Document) -> usize| -> (usize, u64) {
        let mut less = light.clone();
        let count = take(&mut less);
        let reached = reachable(&less);
        (count, all.saturating_sub(weigh_all(&less, &reached)))
    };
    let sizes: HashMap<ObjectId, u64> = doc.objects.iter().map(|(id, o)| (*id, weight(o) + 20)).collect();

    let pictures = repeated(&doc);
    let mut kinds = Vec::new();
    let mut repeated_found = Vec::new();
    for kind in Kind::ALL {
        let (count, bytes) = match kind {
            Kind::Repeated => {
                let mut sum = 0;
                for picture in &pictures {
                    let images: HashSet<ObjectId> = picture.images.iter().copied().collect();
                    let (_, bytes) = weigh(&|d| {
                        without::forget_images(d, &images);
                        0
                    });
                    sum += bytes;
                    repeated_found.push(Repeated {
                        key: picture.key(),
                        pages: picture.pages,
                        width: picture.width,
                        height: picture.height,
                        bytes,
                        picture: None,
                    });
                }
                (pictures.len(), sum)
            }
            Kind::Unseen => {
                let found = without::take_from_contents(&mut doc, true, &HashSet::new(), false, &mut |_| {}, stop)?;
                (found.places, found.bytes)
            }
            kind => weigh(&|d| without::take(d, kind)),
        };
        if count > 0 {
            kinds.push(Held { kind, count, bytes, ticked: kind.ticked() });
        }
    }

    // What goes whatever is chosen: what nothing refers to, and the second of two streams that are the same.
    let unreached: u64 = doc
        .objects
        .iter()
        .filter(|(id, o)| !reached.contains(id) && !bookkeeping(o))
        .filter_map(|(id, _)| sizes.get(id))
        .sum();
    let twice: u64 = same_streams(&doc, Some(&reached)).keys().filter_map(|id| sizes.get(id)).sum();
    let fields = without::fields(&doc);
    let signed = without::is_signed(&doc);

    // The pictures last: reading them forgets their masks.
    for (found, picture) in repeated_found.iter_mut().zip(&pictures) {
        let id = picture.images[0];
        found.picture =
            std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| picture_of(&mut doc, id))).ok().flatten();
    }
    Ok(Holds {
        before,
        pages,
        kinds,
        repeated: repeated_found,
        always: unreached + twice,
        signed,
        filled: fields.filled,
    })
}
