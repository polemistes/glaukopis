//! A PDF made of images and texts, in their order, with the words read in
//! each image laid unseen under it (`docs/plans/snippets-and-stacks.md`,
//! stage 6: a book from a stack; and stage 6 of
//! `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, the texts).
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
//!
//! A text is set into one page or more by Typst, as any document is, with
//! its name as the heading over it (`texts.rs`), in the size of the image
//! page before it, else of the one after it, else A4; its pages are taken
//! into the book as they are. They carry their own words, so only the pages
//! of images are read by Tesseract.

use std::io::{Cursor, Write as _};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

use image::metadata::Orientation;
use lopdf::{Document, Object, ObjectId, Stream, StringFormat, dictionary};

use super::drawing::Drawn;
use super::searchable::{self, Layer};
use super::{Asked, Progress, Reader, place_in, ready, several, stopped, workers};
use crate::error::{Error, IoContext, Result};
use crate::export::Context;
use crate::export::tools;
use crate::tr;

mod texts;

pub use texts::{A4, Text};

/// The density of an image that says none that can be believed, in dots to the inch.
pub const USUAL_DPI: f32 = 300.0;

/// A density said below this is taken as none: 72 and 96 are what cameras
/// and screens write when they know nothing of print, and a photograph of
/// 4000 dots at 72 to the inch would be a page more than a metre wide.
const LEAST_DPI: f32 = 100.0;
/// A density said above this is taken as none.
const MOST_DPI: f32 = 4800.0;

/// What came of making a PDF of images and texts.
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Book {
    pub pdf: Vec<u8>,
    /// The pages made, of images and of texts together.
    pub pages: usize,
    /// Of those, the pages set from texts, which carry their own words.
    pub texts: usize,
    /// The pages of images whose words were read and laid under them.
    pub read: usize,
    /// Whether the words of the images were read: not where Tesseract is not
    /// installed. A book of texts alone has no image to read, and its words
    /// are all there.
    pub with_words: bool,
    /// The images and the texts that could not be made pages, each counted
    /// from one among the items given, with why. A text with no words is no
    /// page and no fault, and is not among them.
    pub left_out: Vec<(usize, String)>,
    /// The pages of images whose words could not be read, each counted from
    /// one among the pages of the whole PDF, with why.
    pub failed: Vec<(usize, String)>,
}

/// What a book is made of: an image or a text, each a page or more.
#[derive(Debug, Clone)]
pub enum Item {
    /// An image, by where its file is: one page of its own size.
    Image(PathBuf),
    /// A text snippet: its name and its words, set into pages by Typst.
    Text(Text),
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

/// A page of an image that was made, with what reading it needs.
#[derive(Debug, Clone, Copy)]
struct Laid {
    /// The item it was made of, counted from nought.
    item: usize,
    /// Where it stands among the pages of the whole PDF, counted from nought.
    page: usize,
    /// The density the image said, where one can be believed.
    dpi: Option<f32>,
    dots: u64,
}

/// The size a text is set to, for each item that is a text: that of the
/// image page before it, else of the one after it, else A4. An image that
/// could not be made a page is no page before or after anything.
fn sizes_for_texts(items: &[Item], pages: &[Option<Page>]) -> Vec<(f32, f32)> {
    let size_of = |i: usize| pages[i].as_ref().map(|p| p.size);
    let mut before = Vec::with_capacity(items.len());
    let mut last = None;
    for i in 0..items.len() {
        last = size_of(i).or(last);
        before.push(last);
    }
    let mut after = vec![None; items.len()];
    let mut next = None;
    for i in (0..items.len()).rev() {
        after[i] = next;
        next = size_of(i).or(next);
    }
    (0..items.len()).map(|i| before[i].or(after[i]).unwrap_or(A4)).collect()
}

/// Makes a PDF of the images and texts in `items`, in their order: a page
/// for each image, with the words read by Tesseract laid unseen under it
/// where it is installed, in the languages `asked` says; a page or more for
/// each text that has words, set by Typst, as a document is, under its name.
/// `title` is what the PDF says it is called. Tells how far the reading of
/// the images has come; stopped by `stop`. The texts are set with `ctx`;
/// `ctx.work` is where what is made on the way is kept.
pub fn make_book(
    items: &[Item],
    title: &str,
    ctx: &Context,
    asked: &Asked,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Book> {
    let mut left_out = Vec::new();
    // Each image as a page, or why it is none.
    let mut laid_in: Vec<Option<Page>> = Vec::with_capacity(items.len());
    for (index, item) in items.iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        laid_in.push(match item {
            Item::Image(path) => {
                let page =
                    std::fs::read(path).context(|| tr!("io-reading", path = path)).and_then(|bytes| page_of(&bytes));
                match page {
                    Ok(page) => Some(page),
                    Err(e) => {
                        tracing::warn!(path = %path.display(), %e, "an image could not be laid in as a page");
                        left_out.push((index + 1, e.to_string()));
                        None
                    }
                }
            }
            Item::Text(_) => None,
        });
    }
    let sizes = sizes_for_texts(items, &laid_in);

    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let mut kids: Vec<Object> = Vec::new();
    let mut images: Vec<Laid> = Vec::new();
    let mut texts = 0;
    // A directory for what is made on the way, made when something is first made in it.
    let mut place: Option<tempfile::TempDir> = None;
    for (index, (item, page)) in items.iter().zip(laid_in).enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        match (item, page) {
            (Item::Image(_), Some(page)) => {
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
                images.push(Laid { item: index, page: kids.len(), dpi: page.dpi, dots: page.dots });
                kids.push(Object::Reference(kid));
            }
            (Item::Text(text), _) if text.has_words() => {
                let made = match &place {
                    Some(place) => Ok(place),
                    None => place_in(&ctx.work).map(|made| &*place.insert(made)),
                }
                .and_then(|place| texts::pdf_of(ctx, text, sizes[index], place.path(), index, stop))
                .and_then(|pdf| take_pages(&mut doc, pages_id, &pdf));
                match made {
                    Ok(taken) => {
                        texts += taken.len();
                        kids.extend(taken.into_iter().map(Object::Reference));
                    }
                    Err(e) if e.kind() == tools::STOPPED => return Err(e),
                    Err(e) => {
                        tracing::warn!(name = %text.name, %e, "a text could not be set into pages");
                        left_out.push((index + 1, e.to_string()));
                    }
                }
            }
            _ => {}
        }
    }
    if kids.is_empty() {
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
    // What came with the pages of a text and is no page's own: its catalog, its page tree.
    doc.prune_objects();
    let mut pdf = Vec::new();
    doc.save_to(&mut pdf).map_err(|e| Error::invalid(e.to_string()))?;
    drop(doc);

    if images.is_empty() {
        tracing::info!(pages = count, "a PDF of texts was made");
        return Ok(Book { pdf, pages: count, texts, read: 0, with_words: true, left_out, failed: Vec::new() });
    }
    let reader = match ready(ctx.tools, asked) {
        Ok(reader) => reader,
        Err(Error::MissingProgram { .. }) => {
            tracing::info!(pages = count, "a PDF was made without words under its images: Tesseract is not installed");
            return Ok(Book { pdf, pages: count, texts, read: 0, with_words: false, left_out, failed: Vec::new() });
        }
        Err(e) => return Err(e),
    };
    let place = match place {
        Some(place) => place,
        None => place_in(&ctx.work)?,
    };
    let dots = images.iter().map(|laid| laid.dots).max().unwrap_or(0);
    let numbers: Vec<usize> = (0..images.len()).collect();
    let one = |image: usize| {
        let Laid { item, dpi, .. } = images[image];
        let Item::Image(path) = &items[item] else { return Err(Error::invalid("an item that is no image")) };
        layer_of(&reader, path, dpi, &place.path().join(format!("page-{image}.pgm")), stop)
    };
    let done = several(&numbers, workers(dots), &one, told, stop);
    if stop.load(Ordering::Relaxed) {
        return Err(stopped());
    }
    let mut layers = Vec::new();
    let mut failed = Vec::new();
    for (image, result) in done {
        let page = images[image].page;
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
    tracing::info!(pages = count, texts, read, failed = failed.len(), "a PDF was made");
    Ok(Book { pdf, pages: count, texts, read, with_words: true, left_out, failed })
}

/// Takes the pages of a PDF made elsewhere into `doc`, under the page tree
/// `pages_id`, which is not yet told of them: what the pages need goes with
/// them (fonts, content), renumbered not to meet what `doc` has. Gives the
/// pages, in their order. What the PDF kept apart from its pages is left
/// in `doc` unreferenced, for its owner to prune.
fn take_pages(doc: &mut Document, pages_id: ObjectId, pdf: &[u8]) -> Result<Vec<ObjectId>> {
    let unreadable = |e: lopdf::Error| Error::invalid(tr!("ocr-picture-unreadable", message = e.to_string()));
    let mut other = Document::load_mem(pdf).map_err(unreadable)?;
    // What a page has from the page tree above it must be on the page itself, which is all that is taken.
    let mut given = Vec::new();
    for id in other.page_iter() {
        let Ok(page) = other.get_dictionary(id) else { continue };
        for key in [&b"Resources"[..], b"MediaBox", b"CropBox", b"Rotate"] {
            if !page.has(key)
                && let Some(value) = searchable::inherited(&other, page, key)
            {
                given.push((id, key.to_vec(), value.clone()));
            }
        }
    }
    for (id, key, value) in given {
        if let Ok(page) = other.get_dictionary_mut(id) {
            page.set(key, value);
        }
    }
    other.renumber_objects_with(doc.max_id + 1);
    let pages: Vec<ObjectId> = other.page_iter().collect();
    for id in &pages {
        if let Ok(page) = other.get_dictionary_mut(*id) {
            page.set("Parent", pages_id);
            // It stood in the structure of the document it came from, which is not taken.
            page.remove(b"StructParents");
        }
    }
    doc.max_id = doc.max_id.max(other.max_id);
    if other.version.as_str() > doc.version.as_str() {
        doc.version = other.version.clone();
    }
    doc.objects.extend(other.objects);
    Ok(pages)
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
