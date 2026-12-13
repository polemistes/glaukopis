//! A PDF made of images and texts: made of a JPEG and a PNG made here, and,
//! where Pandoc is installed, of texts set into pages beside them, whose
//! words are then found in the PDF's text, and, where Typst and Tesseract
//! are installed, of pictures of printed words, whose words are then found
//! in the PDF's text.

use std::sync::atomic::AtomicBool;

use image::codecs::jpeg::{JpegEncoder, PixelDensity};
use image::{DynamicImage, GenericImageView, Luma, Rgb, RgbImage, Rgba, RgbaImage};
use lopdf::Document;

use super::*;
use crate::document::{Block, Inline, fixtures};
use crate::export::tools::{self, Configured, discover};
use crate::export::{Context, Tools};
use crate::styles::Styles;

/// What a book is made with: the tools it is given, and what the making of a document needs besides.
struct Kit {
    tools: Tools,
    resources: PathBuf,
    styles: Styles,
    work: PathBuf,
    pictures: PathBuf,
}

impl Kit {
    fn new(dir: &Path, tools: Tools) -> Kit {
        let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let styles = Styles::new(&resources, &dir.join("styles"));
        Kit { tools, resources, styles, work: dir.join("work"), pictures: dir.join("library") }
    }

    /// With none of the programs, which is enough for images.
    fn bare(dir: &Path) -> Kit {
        Kit::new(dir, Tools::default())
    }

    fn ctx(&self) -> Context<'_> {
        Context {
            tools: &self.tools,
            resources: &self.resources,
            styles: &self.styles,
            library: None,
            work: self.work.clone(),
            fonts: &[],
            pictures: Some(&self.pictures),
        }
    }
}

/// The images at these paths, as items of a book.
fn images(paths: &[PathBuf]) -> Vec<Item> {
    paths.iter().cloned().map(Item::Image).collect()
}

/// A JPEG of this size, that says it has this many dots to the inch.
fn jpeg(width: u32, height: u32, dpi: u16) -> Vec<u8> {
    let picture = RgbImage::from_fn(width, height, |x, y| Rgb([(x % 256) as u8, (y % 256) as u8, 120]));
    let mut out = Vec::new();
    let mut encoder = JpegEncoder::new_with_quality(&mut out, 85);
    encoder.set_pixel_density(PixelDensity::dpi(dpi));
    encoder.encode_image(&picture).unwrap();
    out
}

/// A PNG of a picture, which says nothing of its density.
fn png(picture: &DynamicImage) -> Vec<u8> {
    let mut out = Vec::new();
    picture.write_to(&mut Cursor::new(&mut out), image::ImageFormat::Png).unwrap();
    out
}

/// A PNG with a `pHYs` that says this many dots to the inch, put after its header.
fn png_at(picture: &DynamicImage, dpi: f32) -> Vec<u8> {
    let plain = png(picture);
    let per_metre = (dpi / 0.0254).round() as u32;
    let mut data = Vec::new();
    data.extend(per_metre.to_be_bytes());
    data.extend(per_metre.to_be_bytes());
    data.push(1);
    let mut crc = flate2::Crc::new();
    crc.update(b"pHYs");
    crc.update(&data);
    let mut chunk = 9u32.to_be_bytes().to_vec();
    chunk.extend(b"pHYs");
    chunk.extend(&data);
    chunk.extend(crc.sum().to_be_bytes());
    // The signature (8) and the header (4 + 4 + 13 + 4).
    let mut out = plain[..33].to_vec();
    out.extend(chunk);
    out.extend(&plain[33..]);
    out
}

fn never() -> AtomicBool {
    AtomicBool::new(false)
}

/// The sizes of the pages of a PDF, in points, rounded to the hundredth.
fn page_sizes(pdf: &[u8]) -> Vec<(f32, f32)> {
    let doc = Document::load_mem(pdf).unwrap();
    doc.get_pages()
        .values()
        .map(|id| {
            let page = doc.get_dictionary(*id).unwrap();
            let media = page.get(b"MediaBox").unwrap().as_array().unwrap();
            let n = |i: usize| (media[i].as_float().unwrap() * 100.0).round() / 100.0;
            (n(2) - n(0), n(3) - n(1))
        })
        .collect()
}

/// The images laid in a PDF, each with its filter.
fn images_in(pdf: &[u8]) -> Vec<(String, Vec<u8>)> {
    let doc = Document::load_mem(pdf).unwrap();
    let mut out = Vec::new();
    for object in doc.objects.values() {
        if let Ok(stream) = object.as_stream()
            && stream.dict.get(b"Subtype").and_then(Object::as_name).ok() == Some(b"Image".as_slice())
        {
            let filter =
                stream.dict.get(b"Filter").and_then(Object::as_name).map(|n| String::from_utf8_lossy(n).into_owned());
            out.push((filter.unwrap_or_default(), stream.content.clone()));
        }
    }
    out
}

fn write(dir: &Path, name: &str, bytes: &[u8]) -> PathBuf {
    let path = dir.join(name);
    std::fs::write(&path, bytes).unwrap();
    path
}

#[test]
fn a_jpeg_and_a_png_are_two_pages_of_their_sizes_the_jpeg_laid_in_as_it_is() {
    let tmp = tempfile::tempdir().unwrap();
    let photo = jpeg(400, 300, 200);
    let drawing = DynamicImage::ImageRgba8(RgbaImage::from_fn(600, 300, |x, _| Rgba([0, 0, 0, (x % 256) as u8])));
    let paths = [write(tmp.path(), "a.jpg", &photo), write(tmp.path(), "b.png", &png(&drawing))];
    let kit = Kit::bare(tmp.path());
    let book = make_book(&images(&paths), "The letters", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!((book.pages, book.texts, book.read, book.with_words), (2, 0, 0, false));
    assert!(book.left_out.is_empty());
    // 400 by 300 dots at 200 to the inch; 600 by 300 at 300, which the PNG does not say.
    assert_eq!(page_sizes(&book.pdf), [(144.0, 108.0), (144.0, 72.0)]);
    assert!(
        book.pdf.windows(photo.len()).any(|w| w == photo.as_slice()),
        "the JPEG's bytes are in the file as they are"
    );
    let images = images_in(&book.pdf);
    assert_eq!(images.len(), 2);
    assert!(images.iter().any(|(filter, content)| filter == "DCTDecode" && *content == photo));
    // The PNG as its pixels, without loss: what is transparent on white, grey where it has no colour.
    let (filter, packed) = images.iter().find(|(filter, _)| filter == "FlateDecode").unwrap();
    assert_eq!(filter, "FlateDecode");
    let mut raw = Vec::new();
    std::io::Read::read_to_end(&mut flate2::read::ZlibDecoder::new(packed.as_slice()), &mut raw).unwrap();
    assert_eq!(raw.len(), 600 * 300 * 3);
    assert_eq!(&raw[..3], &[255, 255, 255], "transparent is white");
    let at = 255 * 3;
    assert_eq!(&raw[at..at + 3], &[0, 0, 0], "black that is not transparent stays black");
}

#[test]
fn an_image_that_cannot_be_read_has_no_page_and_is_said() {
    let tmp = tempfile::tempdir().unwrap();
    let grey = DynamicImage::ImageLuma8(image::GrayImage::from_pixel(30, 20, Luma([90])));
    let paths = [write(tmp.path(), "broken.png", b"not a picture"), write(tmp.path(), "grey.png", &png(&grey))];
    let kit = Kit::bare(tmp.path());
    let book = make_book(&images(&paths), "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!(book.pages, 1);
    assert_eq!(book.left_out.iter().map(|(i, _)| *i).collect::<Vec<_>>(), [1]);
    let only = [write(tmp.path(), "broken.jpg", b"\xFF\xD8 nothing")];
    let err = make_book(&images(&only), "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap_err();
    assert_eq!(err.to_string(), tr!("ocr-book-no-pages"));
}

#[test]
fn the_density_an_image_says_is_believed_within_bounds() {
    let small = DynamicImage::ImageRgb8(RgbImage::new(10, 10));
    assert_eq!(density(&jpeg(10, 10, 600)), Some((600.0, 600.0)));
    let png_150 = density(&png_at(&small, 150.0)).unwrap();
    assert!((png_150.0 - 150.0).abs() < 0.1, "{png_150:?}");
    // What cameras and screens write when they know nothing of print.
    assert_eq!(density(&jpeg(10, 10, 72)), None);
    assert_eq!(density(&png_at(&small, 96.0)), None);
    assert_eq!(density(&png(&small)), None);
}

/// Each way an image says it is to be turned takes each of its dots to
/// where the image library puts it when it turns the image so.
#[test]
fn an_image_is_turned_upright_on_its_page_as_the_image_library_turns_it() {
    let (width, height) = (3u32, 2u32);
    let stored = image::GrayImage::from_fn(width, height, |x, y| Luma([(y * width + x) as u8 * 10]));
    for orientation in [
        Orientation::NoTransforms,
        Orientation::Rotate90,
        Orientation::Rotate180,
        Orientation::Rotate270,
        Orientation::FlipHorizontal,
        Orientation::FlipVertical,
        Orientation::Rotate90FlipH,
        Orientation::Rotate270FlipH,
    ] {
        let mut turned = DynamicImage::ImageLuma8(stored.clone());
        turned.apply_orientation(orientation);
        let (w, h) = (turned.width() as f32, turned.height() as f32);
        assert_eq!(turned_on_its_side(orientation), turned.width() != width, "{orientation:?}");
        let [a, b, c, d, e, f] = upright(orientation, (w, h));
        for (x, y, Luma([value])) in stored.enumerate_pixels() {
            // The middle of the dot, across from the left and up from the bottom of the unit square.
            let u = (x as f32 + 0.5) / width as f32;
            let v = 1.0 - (y as f32 + 0.5) / height as f32;
            let (px, py) = (a * u + c * v + e, b * u + d * v + f);
            // Where that is on the turned picture, counted down from its top.
            let (col, row) = ((px - 0.5).round() as u32, (h - py - 0.5).round() as u32);
            assert_eq!(turned.get_pixel(col, row).0[0], *value, "{orientation:?}: the dot at {x}, {y}");
        }
    }
}

/// Typst and Tesseract with English, where they are installed.
fn reading_kit() -> Option<(Tools, PathBuf)> {
    let tools = discover(&Configured::default());
    let Some(typst) = tools::find("typst", None, &[]) else {
        crate::testing::passed_over("The program Typst is not installed");
        return None;
    };
    if tools.tesseract.is_none() || !tools.ocr_languages.iter().any(|l| l == "eng") {
        crate::testing::passed_over("Tesseract with English is not installed");
        return None;
    }
    Some((tools, typst))
}

/// A picture of a page of printed words, at 300 dots to the inch.
fn printed(typst: &Path, dir: &Path, name: &str, words: &str) -> PathBuf {
    let source = dir.join(format!("{name}.typ"));
    std::fs::write(
        &source,
        format!("#set page(width: 120mm, height: 60mm, margin: 12mm)\n#set text(size: 16pt)\n{words}\n"),
    )
    .unwrap();
    let output = dir.join(format!("{name}.png"));
    let args = [
        "compile".to_owned(),
        source.display().to_string(),
        output.display().to_string(),
        "--ppi".into(),
        "300".into(),
    ];
    tools::run(typst, "Typst", &args, None, None).unwrap();
    output
}

#[test]
fn the_words_printed_in_the_images_are_found_in_the_text_of_the_pdf() {
    let Some((tools, typst)) = reading_kit() else { return };
    let tmp = tempfile::tempdir().unwrap();
    let first = printed(&typst, tmp.path(), "first", "The wrath of Achilles is the subject of the Iliad.");
    // The second as a JPEG, which is laid in as it is.
    let second_png = printed(&typst, tmp.path(), "second", "Homer sings of the quarrel between the king and the hero.");
    let picture = image::open(&second_png).unwrap().to_rgb8();
    let mut bytes = Vec::new();
    JpegEncoder::new_with_quality(&mut bytes, 90).encode_image(&picture).unwrap();
    let second = write(tmp.path(), "second.jpg", &bytes);

    let asked = Asked { languages: vec!["eng".into()], ..Asked::default() };
    let mut told = Vec::new();
    let kit = Kit::new(tmp.path(), tools);
    let book =
        make_book(&images(&[first, second]), "Iliad", &kit.ctx(), &asked, &mut |p| told.push(p), &never()).unwrap();
    assert_eq!((book.pages, book.read, book.with_words), (2, 2, true));
    assert!(book.failed.is_empty(), "{:?}", book.failed);
    assert_eq!(told.len(), 2);
    assert_eq!(told.last().unwrap().done, 2);
    // A page of 120 by 60 millimetres, as Typst drew it.
    for (width, height) in page_sizes(&book.pdf) {
        assert!((width - 340.16).abs() < 1.0 && (height - 170.08).abs() < 1.0, "{width} by {height}");
    }
    assert!(book.pdf.windows(bytes.len()).any(|w| w == bytes.as_slice()), "the JPEG stays as it was");
    let text = pdf_text::extract_text_from_mem(&book.pdf).unwrap();
    assert!(text.contains("Achilles"), "{text}");
    assert!(text.contains("quarrel"), "{text}");
    // Laid under the pages, as a PDF made searchable has it.
    let doc = Document::load_mem(&book.pdf).unwrap();
    for id in doc.get_pages().values() {
        assert!(searchable::has_laid(&doc, doc.get_dictionary(*id).unwrap()));
    }
}

#[test]
fn a_book_is_stopped() {
    let tmp = tempfile::tempdir().unwrap();
    let paths = [write(tmp.path(), "a.jpg", &jpeg(20, 20, 300))];
    let stop = AtomicBool::new(true);
    let kit = Kit::bare(tmp.path());
    let err = make_book(&images(&paths), "", &kit.ctx(), &Asked::default(), &mut |_| {}, &stop).unwrap_err();
    assert_eq!(err.kind(), tools::STOPPED);
}

// ---------------------------------------------------------------------------
// The texts
// ---------------------------------------------------------------------------

/// What a book of texts is made with: Pandoc as this computer has it, and no
/// Tesseract, so that the pages of images beside the texts are laid in and
/// not read. Nothing where Pandoc is not installed, which passes the test over.
fn with_pandoc(dir: &Path) -> Option<Kit> {
    let mut tools = discover(&Configured::default());
    if tools.pandoc.is_none() {
        crate::testing::passed_over("Pandoc is not installed");
        return None;
    }
    tools.tesseract = None;
    Some(Kit::new(dir, tools))
}

/// A text snippet of paragraphs of plain words.
fn text(name: &str, paragraphs: &[&str]) -> Item {
    Item::Text(Text {
        name: name.into(),
        blocks: paragraphs.iter().map(|p| Block::paragraph(vec![fixtures::text(p)])).collect(),
    })
}

/// What a PDF has of words on each page, in their order, however wide the spaces between them are set.
fn words_by_page(pdf: &[u8]) -> Vec<String> {
    let pages = pdf_text::extract_text_from_mem_by_pages(pdf).unwrap();
    pages.iter().map(|page| page.split_whitespace().collect::<Vec<_>>().join(" ")).collect()
}

fn near((width, height): (f32, f32), (w, h): (f32, f32)) -> bool {
    (width - w).abs() < 0.5 && (height - h).abs() < 0.5
}

#[test]
fn a_text_between_two_images_is_pages_in_its_place_in_the_size_of_the_image_before_it() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    // 1200 by 1500 dots at 300 to the inch is 288 by 360 points; the PNG, which says nothing, 144 by 72.
    let first = write(tmp.path(), "a.jpg", &jpeg(1200, 1500, 300));
    let last = write(tmp.path(), "b.png", &png(&DynamicImage::ImageRgb8(RgbImage::new(600, 300))));
    let items = [
        Item::Image(first),
        text("The quarrel", &["The wrath of Achilles is the subject of the Iliad."]),
        Item::Image(last),
    ];
    let book = make_book(&items, "Iliad", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!((book.pages, book.texts, book.read), (3, 1, 0));
    assert!(book.left_out.is_empty(), "{:?}", book.left_out);
    let sizes = page_sizes(&book.pdf);
    assert!(near(sizes[0], (288.0, 360.0)), "{sizes:?}");
    assert!(near(sizes[1], (288.0, 360.0)), "the text takes the size of the image before it: {sizes:?}");
    assert!(near(sizes[2], (144.0, 72.0)), "{sizes:?}");
    // The words are on the page of the text and on no other, the name first, as a heading.
    let words = words_by_page(&book.pdf);
    assert_eq!(words.len(), 3);
    assert!(words[1].contains("The quarrel") && words[1].contains("Achilles"), "{words:?}");
    assert!(words[1].find("The quarrel") < words[1].find("Achilles"), "{words:?}");
    assert!(words[0].trim().is_empty() && words[2].trim().is_empty(), "{words:?}");
    // The images are as they were laid in, the JPEG's bytes among them.
    assert!(images_in(&book.pdf).iter().any(|(filter, _)| filter == "DCTDecode"));
}

#[test]
fn a_text_before_every_image_takes_the_size_of_the_one_after_it_and_a_text_alone_is_a4() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    let image = write(tmp.path(), "a.jpg", &jpeg(1200, 1500, 300));
    // Texts come first, and one more after an image that cannot be a page, which is no size to take.
    let broken = write(tmp.path(), "broken.png", b"not a picture");
    let items =
        [text("One", &["First words."]), text("Two", &["Second words."]), Item::Image(image), Item::Image(broken)];
    let book = make_book(&items, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!((book.pages, book.texts), (3, 2));
    assert_eq!(book.left_out.iter().map(|(i, _)| *i).collect::<Vec<_>>(), [4]);
    let sizes = page_sizes(&book.pdf);
    assert!(sizes.iter().all(|s| near(*s, (288.0, 360.0))), "{sizes:?}");

    let alone = [text("Only", &["Words and no image."])];
    let book = make_book(&alone, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    let sizes = page_sizes(&book.pdf);
    assert_eq!(sizes.len(), 1);
    assert!(near(sizes[0], A4), "{sizes:?}");
}

#[test]
fn a_book_of_texts_alone_is_made_without_tesseract_and_says_its_words_are_there() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    let items =
        [text("Wrath", &["Sing, goddess, the wrath."]), text("Quarrel", &["The quarrel of the king and the hero."])];
    let book = make_book(&items, "Iliad", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    // Each text begins a page of its own.
    assert_eq!((book.pages, book.texts, book.read, book.with_words), (2, 2, 0, true));
    assert!(book.failed.is_empty() && book.left_out.is_empty());
    let words = words_by_page(&book.pdf);
    assert!(words[0].contains("Wrath") && words[0].contains("goddess") && !words[0].contains("Quarrel"), "{words:?}");
    assert!(words[1].contains("Quarrel") && words[1].contains("king") && !words[1].contains("goddess"), "{words:?}");
    let doc = Document::load_mem(&book.pdf).unwrap();
    assert_eq!(doc.get_pages().len(), 2);
}

#[test]
fn a_long_text_runs_on_over_several_pages_and_the_next_begins_a_new_one() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    let image = write(tmp.path(), "a.png", &png(&DynamicImage::ImageRgb8(RgbImage::new(900, 1200))));
    let paragraphs: Vec<String> =
        (1..=40).map(|n| format!("Paragraph number {n} says that the wrath goes on.")).collect();
    let long = paragraphs.iter().map(String::as_str).collect::<Vec<_>>();
    let items = [Item::Image(image), text("Long", &long), text("After", &["The last words."])];
    let book = make_book(&items, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert!(book.texts > 2, "{} pages of text", book.texts);
    assert_eq!(book.pages, 1 + book.texts);
    let words = words_by_page(&book.pdf);
    assert!(words[1].contains("Long") && words[1].contains("Paragraph number 1 "), "{:?}", words[1]);
    assert!(words[words.len() - 2].contains("Paragraph number 40"), "{words:?}");
    assert!(words[words.len() - 1].contains("After") && words[words.len() - 1].contains("last words"), "{words:?}");
    assert!(!words[words.len() - 1].contains("Paragraph"), "the next text begins a page of its own");
}

#[test]
fn a_text_with_no_words_has_no_page() {
    let tmp = tempfile::tempdir().unwrap();
    // Nothing needs Pandoc here: nothing is set.
    let kit = Kit::bare(tmp.path());
    let grey = DynamicImage::ImageLuma8(image::GrayImage::from_pixel(30, 20, Luma([90])));
    let image = write(tmp.path(), "grey.png", &png(&grey));
    let empty = [
        text("Empty", &[""]),
        Item::Image(image),
        text("Spaces", &["  ", "\u{a0}"]),
        Item::Text(Text { name: "Nothing at all".into(), blocks: Vec::new() }),
        // What points out of a text is not set, and a text of nothing else has no words.
        Item::Text(Text {
            name: "Pointer".into(),
            blocks: vec![Block::paragraph(vec![fixtures::cite("nagy1979", None)])],
        }),
    ];
    let book = make_book(&empty, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!((book.pages, book.texts), (1, 0));
    assert!(book.left_out.is_empty(), "no words is no fault: {:?}", book.left_out);
    // A book of nothing else has no page at all.
    let err =
        make_book(&[empty[0].clone(), empty[3].clone()], "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never())
            .unwrap_err();
    assert_eq!(err.to_string(), tr!("ocr-book-no-pages"));
}

#[test]
fn a_text_that_cannot_be_set_is_left_out_and_counted_among_the_items() {
    let tmp = tempfile::tempdir().unwrap();
    // No Pandoc, which a text with a formula asks for (and each formula here is asked for nowhere else, so
    // that none was turned before): the texts cannot be set, and the image is a page all the same.
    let kit = Kit::bare(tmp.path());
    let grey = DynamicImage::ImageLuma8(image::GrayImage::from_pixel(30, 20, Luma([90])));
    let image = write(tmp.path(), "grey.png", &png(&grey));
    let with_formula = |name: &str, tex: &str| {
        Item::Text(Text {
            name: name.into(),
            blocks: vec![Block::paragraph(vec![fixtures::text("Some words."), Inline::Math { tex: tex.into() }])],
        })
    };
    let items = [with_formula("One", "l_{eft} + o_{ut}"), Item::Image(image), with_formula("Two", "o_{ut} + l_{eft}")];
    let book = make_book(&items, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!((book.pages, book.texts), (1, 0));
    assert_eq!(book.left_out.iter().map(|(i, _)| *i).collect::<Vec<_>>(), [1, 3]);
    // With nothing else to make a page of, it fails.
    let err = make_book(&items[..1], "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap_err();
    assert_eq!(err.to_string(), tr!("ocr-book-no-pages"));
}

#[test]
fn a_text_is_stopped_while_it_is_set() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    let stop = AtomicBool::new(true);
    let err =
        make_book(&[text("One", &["Words."])], "", &kit.ctx(), &Asked::default(), &mut |_| {}, &stop).unwrap_err();
    assert_eq!(err.kind(), tools::STOPPED);
}

#[test]
fn bold_italic_lists_and_a_picture_in_a_text_are_set_as_they_are_in_any_document() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    let vase = crate::library::Library::open_at(&kit.pictures)
        .unwrap()
        .add_image("vase.png", &crate::library::figures::fixtures::PNG, None, None)
        .unwrap()
        .0;
    let blocks = vec![
        Block::paragraph(vec![
            fixtures::marked("Strong words", &["strong"]),
            fixtures::text(" and "),
            fixtures::marked("slanted words", &["em"]),
            fixtures::text("."),
        ]),
        Block::of_kind("list", vec![fixtures::text("First of the points")]),
        Block::of_kind("list", vec![fixtures::text("Second of the points")]),
        Block::Figure {
            id: String::new(),
            file: vase.hash.clone(),
            extension: "png".into(),
            name: "vase.png".into(),
            caption: Vec::new(),
            alt: String::new(),
            width: 50,
            numbered: None,
            align: None,
            wrap: None,
        },
    ];
    let items = [Item::Text(Text { name: "Marks".into(), blocks })];
    let book = make_book(&items, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!((book.pages, book.texts), (1, 1));
    let words = words_by_page(&book.pdf);
    for wanted in ["Marks", "Strong words", "slanted words", "First of the points", "Second of the points"] {
        assert!(words[0].contains(wanted), "{wanted}: {words:?}");
    }
    assert!(!images_in(&book.pdf).is_empty(), "the picture is among the pages");
}

#[test]
fn texts_among_printed_images_leave_the_words_of_the_images_under_the_images_pages_alone() {
    let Some((tools, typst)) = reading_kit() else { return };
    if tools.pandoc.is_none() {
        crate::testing::passed_over("Pandoc is not installed");
        return;
    }
    let tmp = tempfile::tempdir().unwrap();
    let first = printed(&typst, tmp.path(), "first", "The wrath of Achilles is the subject of the Iliad.");
    let second = printed(&typst, tmp.path(), "second", "Homer sings of the quarrel between the king and the hero.");
    let items =
        [Item::Image(first), text("Marginal note", &["A scholar remarks upon the epithet."]), Item::Image(second)];
    let asked = Asked { languages: vec!["eng".into()], ..Asked::default() };
    let kit = Kit::new(tmp.path(), tools);
    let mut told = Vec::new();
    let book = make_book(&items, "Iliad", &kit.ctx(), &asked, &mut |p| told.push(p), &never()).unwrap();
    // The images are read and the text is not: the count of the reading is of images, the pages those of all.
    assert_eq!((book.pages, book.texts, book.read, book.with_words), (3, 1, 2, true));
    assert!(book.failed.is_empty(), "{:?}", book.failed);
    assert_eq!(told.last().map(|p| (p.done, p.total)), Some((2, 2)));
    let words = words_by_page(&book.pdf);
    assert!(words[0].contains("Achilles"), "{words:?}");
    assert!(words[1].contains("Marginal note") && words[1].contains("epithet"), "{words:?}");
    assert!(words[2].contains("quarrel"), "{words:?}");
    // What Tesseract read is laid under the pages of the images, by where they stand among all the pages.
    let doc = Document::load_mem(&book.pdf).unwrap();
    let laid: Vec<bool> =
        doc.get_pages().values().map(|id| searchable::has_laid(&doc, doc.get_dictionary(*id).unwrap())).collect();
    assert_eq!(laid, [true, false, true]);
}

#[test]
fn what_points_out_of_a_text_is_left_out_and_does_not_print_that_it_was_not_found() {
    let tmp = tempfile::tempdir().unwrap();
    let Some(kit) = with_pandoc(tmp.path()) else { return };
    let note = Inline::Footnote {
        content: vec![fixtures::text("Words of the note"), fixtures::cite("nagy1979", None)],
        place: None,
    };
    let blocks = vec![Block::paragraph(vec![
        fixtures::text("As said"),
        fixtures::cite("nagy1979", Some("12")),
        fixtures::text(" before, see"),
        Inline::CrossRef { target: "fig-1".into(), form: Default::default() },
        note,
    ])];
    let items = [Item::Text(Text { name: "Pointers".into(), blocks })];
    let book = make_book(&items, "", &kit.ctx(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    let words = words_by_page(&book.pdf).concat();
    assert!(words.contains("As said") && words.contains("before") && words.contains("Words of the note"), "{words}");
    assert!(!words.contains("not found") && !words.contains('?'), "{words}");
}
