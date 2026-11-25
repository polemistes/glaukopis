//! A PDF made of images: made of a JPEG and a PNG made here, and, where
//! Typst and Tesseract are installed, of pictures of printed words, whose
//! words are then found in the PDF's text.

use std::sync::atomic::AtomicBool;

use image::codecs::jpeg::{JpegEncoder, PixelDensity};
use image::{DynamicImage, GenericImageView, Luma, Rgb, RgbImage, Rgba, RgbaImage};
use lopdf::Document;

use super::*;
use crate::export::tools::{self, Configured, discover};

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
    let book =
        make_book(&paths, "The letters", &Tools::default(), tmp.path(), &Asked::default(), &mut |_| {}, &never())
            .unwrap();
    assert_eq!((book.pages, book.read, book.with_words), (2, 0, false));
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
    let book = make_book(&paths, "", &Tools::default(), tmp.path(), &Asked::default(), &mut |_| {}, &never()).unwrap();
    assert_eq!(book.pages, 1);
    assert_eq!(book.left_out.iter().map(|(i, _)| *i).collect::<Vec<_>>(), [1]);
    let only = [write(tmp.path(), "broken.jpg", b"\xFF\xD8 nothing")];
    let err =
        make_book(&only, "", &Tools::default(), tmp.path(), &Asked::default(), &mut |_| {}, &never()).unwrap_err();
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
    let book =
        make_book(&[first, second], "Iliad", &tools, &tmp.path().join("work"), &asked, &mut |p| told.push(p), &never())
            .unwrap();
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
    let err = make_book(&paths, "", &Tools::default(), tmp.path(), &Asked::default(), &mut |_| {}, &stop).unwrap_err();
    assert_eq!(err.kind(), tools::STOPPED);
}
