//! PDFs made smaller: made in the test of a page or two, with lopdf and the
//! image crate, kept small so that the tests are quick.

use image::{GrayImage, Luma, Rgb, RgbImage};
use lopdf::{Dictionary, Document, Object, ObjectId, Stream, dictionary};

use super::super::drawn::Drawn;
use super::*;

/// A number between 0 and 255 that looks random and is the same each time.
fn noise(x: u32, y: u32) -> u8 {
    let n = x.wrapping_mul(73_856_093) ^ y.wrapping_mul(19_349_663);
    (n.wrapping_mul(2_654_435_761) >> 24) as u8
}

/// A picture with a gradient and grain, that a JPEG does not make small.
fn textured(width: u32, height: u32) -> RgbImage {
    RgbImage::from_fn(width, height, |x, y| {
        let grain = noise(x, y) / 8;
        Rgb([
            ((x * 200 / width) as u8).saturating_add(grain),
            ((y * 200 / height) as u8).saturating_add(grain),
            100u8.saturating_add(noise(y, x) / 8),
        ])
    })
}

fn jpeg_of(picture: &RgbImage, quality: u8) -> Vec<u8> {
    let mut out = Vec::new();
    JpegEncoder::new_with_quality(&mut out, quality).encode_image(picture).unwrap();
    out
}

fn packed(data: &[u8]) -> Vec<u8> {
    let mut packer = flate2::write::ZlibEncoder::new(Vec::new(), flate2::Compression::default());
    packer.write_all(data).unwrap();
    packer.finish().unwrap()
}

/// A PDF being made: its images and its pages.
struct Built {
    doc: Document,
    pages: ObjectId,
    kids: Vec<Object>,
}

impl Built {
    fn new() -> Built {
        let mut doc = Document::with_version("1.5");
        let pages = doc.new_object_id();
        Built { doc, pages, kids: Vec::new() }
    }

    /// An image, as the dictionary and the bytes say.
    fn image(&mut self, dict: Dictionary, content: Vec<u8>) -> ObjectId {
        let mut dict = dict;
        dict.set("Type", "XObject");
        dict.set("Subtype", "Image");
        self.doc.add_object(Stream::new(dict, content))
    }

    /// A JPEG, in the colours of a picture.
    fn jpeg(&mut self, picture: &RgbImage, quality: u8) -> ObjectId {
        self.image(
            dictionary! {
                "Width" => i64::from(picture.width()),
                "Height" => i64::from(picture.height()),
                "ColorSpace" => "DeviceRGB",
                "BitsPerComponent" => 8,
                "Filter" => "DCTDecode",
            },
            jpeg_of(picture, quality),
        )
    }

    /// A page of this size in points, whose content says what it says, with
    /// the images by the names it uses.
    fn page(&mut self, size: (f32, f32), content: &str, images: &[(&str, ObjectId)], with_text: bool) -> ObjectId {
        let mut xobjects = Dictionary::new();
        for (name, id) in images {
            xobjects.set(*name, *id);
        }
        let mut resources = dictionary! { "XObject" => xobjects };
        if with_text {
            let font =
                self.doc.add_object(dictionary! { "Type" => "Font", "Subtype" => "Type1", "BaseFont" => "Helvetica" });
            resources.set("Font", dictionary! { "F1" => font });
        }
        let content = self.doc.add_object(Stream::new(dictionary! {}, content.as_bytes().to_vec()));
        let page = self.doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => self.pages,
            "MediaBox" => vec![0.into(), 0.into(), size.0.into(), size.1.into()],
            "Resources" => resources,
            "Contents" => content,
        });
        self.kids.push(page.into());
        page
    }

    /// A page that draws one image over the whole of it.
    fn full_page(&mut self, size: (f32, f32), image: ObjectId) -> ObjectId {
        self.page(size, &format!("q {} 0 0 {} 0 0 cm /Im0 Do Q", size.0, size.1), &[("Im0", image)], false)
    }

    fn finish(mut self) -> Vec<u8> {
        let count = self.kids.len() as i64;
        self.doc.objects.insert(
            self.pages,
            Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => self.kids, "Count" => count }),
        );
        let catalog = self.doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => self.pages });
        self.doc.trailer.set("Root", catalog);
        let mut out = Vec::new();
        self.doc.save_to(&mut out).unwrap();
        out
    }
}

/// A folder with a PDF in it, and where the new one is to be written.
struct Kit {
    dir: tempfile::TempDir,
}

impl Kit {
    fn with(pdf: &[u8]) -> Kit {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("in.pdf"), pdf).unwrap();
        Kit { dir }
    }

    fn input(&self) -> PathBuf {
        self.dir.path().join("in.pdf")
    }

    fn output(&self) -> PathBuf {
        self.dir.path().join("out.pdf")
    }

    fn make(&self, settings: &Settings) -> Result<Made> {
        make_here(&self.input(), settings, &self.output(), &mut |_| {}, &AtomicBool::new(false))
    }

    fn made(&self) -> Document {
        Document::load(self.output()).unwrap()
    }
}

fn settings(dpi: Option<u32>, quality: u8, colour: Colour) -> Settings {
    Settings { dpi, quality, colour }
}

/// The images of a document, by their objects.
fn images(doc: &Document) -> Vec<&Stream> {
    doc.objects
        .values()
        .filter_map(|o| o.as_stream().ok())
        .filter(|s| s.dict.get(b"Subtype").and_then(Object::as_name).ok() == Some(b"Image".as_slice()))
        .collect()
}

fn size_of_image(stream: &Stream) -> (i64, i64) {
    (stream.dict.get(b"Width").unwrap().as_i64().unwrap(), stream.dict.get(b"Height").unwrap().as_i64().unwrap())
}

fn name_in(stream: &Stream, key: &[u8]) -> String {
    String::from_utf8_lossy(stream.dict.get(key).unwrap().as_name().unwrap()).into_owned()
}

fn decoded(stream: &Stream) -> image::DynamicImage {
    image::load_from_memory_with_format(&stream.content, image::ImageFormat::Jpeg).unwrap()
}

// ---------------------------------------------------------------------------

#[test]
fn a_jpeg_of_600_dots_to_the_inch_is_made_smaller_at_200() {
    // A page of an inch and a half by two: 900 by 1200 dots at 600 to the inch.
    let mut built = Built::new();
    let picture = built.jpeg(&textured(900, 1200), 90);
    built.full_page((108.0, 144.0), picture);
    let pdf = built.finish();
    let kit = Kit::with(&pdf);

    let made = kit.make(&settings(Some(200), 70, Colour::AsItIs)).unwrap();
    assert_eq!((made.images, made.changed, made.left_as_they_are, made.written), (1, 1, 0, true));
    assert!(made.after < made.before / 2, "{} of {}", made.after, made.before);
    assert_eq!(made.after, std::fs::metadata(kit.output()).unwrap().len());

    let doc = kit.made();
    let image = images(&doc)[0];
    assert_eq!(size_of_image(image), (300, 400));
    assert_eq!(name_in(image, b"Filter"), "DCTDecode");
    assert_eq!(name_in(image, b"ColorSpace"), "DeviceRGB");
    assert_eq!(decoded(image).width(), 300);
    // Still the one page, still drawing the image.
    assert_eq!(doc.get_pages().len(), 1);
    let drawn = Drawn::of(&doc);
    let (id, _) = images_of(&doc)[0];
    assert!(drawn.of_image(id).is_some());
}

#[test]
fn an_image_is_never_made_larger_than_it_is() {
    // 150 dots to the inch where 300 are asked.
    let mut built = Built::new();
    let picture = built.jpeg(&textured(450, 600), 95);
    built.full_page((216.0, 288.0), picture);
    let kit = Kit::with(&built.finish());

    let made = kit.make(&settings(Some(300), 50, Colour::AsItIs)).unwrap();
    assert_eq!(made.changed, 1);
    assert_eq!(size_of_image(images(&kit.made())[0]), (450, 600));
}

#[test]
fn a_grey_image_stored_as_colour_comes_back_grey() {
    let grey = RgbImage::from_fn(300, 300, |x, y| {
        let g = ((x + y) / 3) as u8 ^ (noise(x, y) / 16);
        Rgb([g, g, g])
    });
    let mut built = Built::new();
    let picture = built.jpeg(&grey, 95);
    built.full_page((216.0, 216.0), picture);
    let kit = Kit::with(&built.finish());

    // As it is, the colours are kept, and one that has none is no exception.
    let made = kit.make(&settings(None, 70, Colour::AsItIs)).unwrap();
    assert_eq!(made.changed, 1);
    let doc = kit.made();
    let image = images(&doc)[0];
    assert_eq!(name_in(image, b"ColorSpace"), "DeviceGray");
    assert_eq!(decoded(image).color(), image::ColorType::L8);
    assert!(made.after < made.before);
}

#[test]
fn an_image_with_colour_is_kept_in_colour_unless_grey_is_asked() {
    let mut built = Built::new();
    let picture = built.jpeg(&textured(300, 300), 95);
    built.full_page((216.0, 216.0), picture);
    let kit = Kit::with(&built.finish());

    kit.make(&settings(None, 70, Colour::AsItIs)).unwrap();
    assert_eq!(name_in(images(&kit.made())[0], b"ColorSpace"), "DeviceRGB");
    kit.make(&settings(None, 70, Colour::Grey)).unwrap();
    let doc = kit.made();
    assert_eq!(name_in(images(&doc)[0], b"ColorSpace"), "DeviceGray");
    assert_eq!(decoded(images(&doc)[0]).color(), image::ColorType::L8);
}

#[test]
fn an_image_packed_with_flate_is_read_made_smaller_and_written_as_a_jpeg() {
    let (width, height) = (400u32, 400u32);
    let picture = textured(width, height);
    let mut built = Built::new();
    let image = built.image(
        dictionary! {
            "Width" => i64::from(width),
            "Height" => i64::from(height),
            "ColorSpace" => "DeviceRGB",
            "BitsPerComponent" => 8,
            "Filter" => "FlateDecode",
        },
        packed(picture.as_raw()),
    );
    built.full_page((144.0, 144.0), image);
    let kit = Kit::with(&built.finish());

    let made = kit.make(&settings(Some(150), 70, Colour::AsItIs)).unwrap();
    assert_eq!(made.changed, 1);
    let doc = kit.made();
    let image = images(&doc)[0];
    assert_eq!(size_of_image(image), (300, 300));
    assert_eq!(name_in(image, b"Filter"), "DCTDecode");
    assert!(image.dict.get(b"DecodeParms").is_err());
    assert!(made.after < made.before / 3);
}

/// What a PNG's predictor makes of rows of pixels: each the difference from the one before it (type 1), or from the one above (type 2).
fn png_predicted(raw: &[u8], row: usize, step: usize, filter: u8) -> Vec<u8> {
    let mut out = Vec::new();
    for (y, line) in raw.chunks(row).enumerate() {
        out.push(filter);
        for x in 0..row {
            let before = match filter {
                1 if x >= step => line[x - step],
                2 if y > 0 => raw[(y - 1) * row + x],
                _ => 0,
            };
            out.push(line[x].wrapping_sub(before));
        }
    }
    out
}

#[test]
fn an_image_with_a_predictor_is_read_as_the_picture_it_is() {
    // Smooth with a little grain, so that what comes back can be compared with
    // what went in, and a JPEG of it is smaller than the Flate of it.
    let (width, height) = (200u32, 200u32);
    let picture = RgbImage::from_fn(width, height, |x, y| {
        let grain = noise(x, y) / 32;
        Rgb([((x * 200 / width) as u8) + grain, ((y * 200 / height) as u8) + grain, 90 + grain])
    });
    for (predictor, filter) in [(15, 1u8), (15, 2u8)] {
        let mut built = Built::new();
        let image = built.image(
            dictionary! {
                "Width" => i64::from(width),
                "Height" => i64::from(height),
                "ColorSpace" => "DeviceRGB",
                "BitsPerComponent" => 8,
                "Filter" => "FlateDecode",
                "DecodeParms" => dictionary! { "Predictor" => predictor, "Colors" => 3, "BitsPerComponent" => 8, "Columns" => i64::from(width) },
            },
            packed(&png_predicted(picture.as_raw(), width as usize * 3, 3, filter)),
        );
        built.full_page((144.0, 144.0), image);
        let kit = Kit::with(&built.finish());

        // Only the way it is stored is asked to change: the pixels are to come back as they were.
        let made = kit.make(&settings(None, 95, Colour::AsItIs)).unwrap();
        assert_eq!(made.changed, 1, "the filter {filter}");
        let doc = kit.made();
        let back = decoded(images(&doc)[0]).to_rgb8();
        let wrong: u64 = back
            .pixels()
            .zip(picture.pixels())
            .map(|(a, b)| (0..3).map(|i| u64::from(a[i].abs_diff(b[i]))).sum::<u64>())
            .sum();
        assert!(
            wrong / u64::from(width * height) < 12,
            "the picture came back different with the filter {filter}: {wrong}"
        );
    }
}

#[test]
fn an_image_with_a_soft_mask_comes_back_to_the_byte_as_it_was() {
    let mut built = Built::new();
    let mask = built.image(
        dictionary! { "Width" => 100, "Height" => 100, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8, "Filter" => "FlateDecode" },
        packed(&vec![200u8; 100 * 100]),
    );
    let jpeg = jpeg_of(&textured(600, 600), 95);
    let masked = built.image(
        dictionary! {
            "Width" => 600,
            "Height" => 600,
            "ColorSpace" => "DeviceRGB",
            "BitsPerComponent" => 8,
            "Filter" => "DCTDecode",
            "SMask" => mask,
        },
        jpeg.clone(),
    );
    // Beside an image that can be made smaller, so that a new file is made.
    let plain = built.jpeg(&textured(600, 600), 95);
    built.page(
        (72.0, 72.0),
        "q 72 0 0 72 0 0 cm /Im0 Do Q q 72 0 0 72 0 0 cm /Im1 Do Q",
        &[("Im0", masked), ("Im1", plain)],
        false,
    );
    let kit = Kit::with(&built.finish());
    let before = Document::load(kit.input()).unwrap();
    let dict_before = before.get_object(masked).unwrap().as_stream().unwrap().dict.clone();
    let mask_before = before.get_object(mask).unwrap().as_stream().unwrap().clone();

    let made = kit.make(&settings(Some(150), 50, Colour::Grey)).unwrap();
    assert_eq!((made.images, made.changed, made.left_as_they_are, made.written), (2, 1, 1, true));

    let after = kit.made();
    let kept = after.get_object(masked).unwrap().as_stream().unwrap();
    assert_eq!(kept.content, jpeg);
    assert_eq!(kept.dict, dict_before);
    // The mask is no image to be made smaller: it stays as it was, and so does its size.
    let kept_mask = after.get_object(mask).unwrap().as_stream().unwrap();
    assert_eq!(kept_mask.content, mask_before.content);
    assert_eq!(kept_mask.dict, mask_before.dict);
}

#[test]
fn nothing_is_written_where_no_image_comes_out_smaller() {
    let mut built = Built::new();
    let mask = built.image(
        dictionary! { "Width" => 8, "Height" => 8, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8, "Filter" => "FlateDecode" },
        packed(&[255u8; 64]),
    );
    let masked = built.image(
        dictionary! {
            "Width" => 600,
            "Height" => 600,
            "ColorSpace" => "DeviceRGB",
            "BitsPerComponent" => 8,
            "Filter" => "DCTDecode",
            "SMask" => mask,
        },
        jpeg_of(&textured(600, 600), 95),
    );
    built.full_page((72.0, 72.0), masked);
    let kit = Kit::with(&built.finish());
    let made = kit.make(&settings(Some(150), 50, Colour::Grey)).unwrap();
    assert_eq!((made.images, made.changed, made.left_as_they_are, made.written), (1, 0, 1, false));
    assert_eq!(made.after, made.before);
    assert!(!kit.output().exists());
}

#[test]
fn what_is_left_as_it_is_is_told_and_what_can_be_changed_is() {
    let mut built = Built::new();
    let mask = built.image(
        dictionary! { "Width" => 8, "Height" => 8, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8, "Filter" => "FlateDecode" },
        packed(&[255u8; 64]),
    );
    let masked = built.image(
        dictionary! { "Width" => 600, "Height" => 600, "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode", "SMask" => mask },
        jpeg_of(&textured(600, 600), 90),
    );
    let stencil = built.image(
        dictionary! { "Width" => 64, "Height" => 64, "ImageMask" => true, "BitsPerComponent" => 1, "Filter" => "FlateDecode" },
        packed(&[0u8; 8 * 64]),
    );
    let indexed = built.image(
        dictionary! {
            "Width" => 64,
            "Height" => 64,
            "ColorSpace" => vec![Object::from("Indexed"), "DeviceRGB".into(), 1.into(), Object::string_literal(vec![0u8; 6])],
            "BitsPerComponent" => 8,
            "Filter" => "FlateDecode",
        },
        packed(&[0u8; 64 * 64]),
    );
    let cmyk = built.image(
        dictionary! { "Width" => 64, "Height" => 64, "ColorSpace" => "DeviceCMYK", "BitsPerComponent" => 8, "Filter" => "FlateDecode" },
        packed(&vec![7u8; 64 * 64 * 4]),
    );
    let jpx = built.image(
        dictionary! { "Width" => 64, "Height" => 64, "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "JPXDecode" },
        vec![1u8; 500],
    );
    let inverted = built.image(
        dictionary! {
            "Width" => 64,
            "Height" => 64,
            "ColorSpace" => "DeviceGray",
            "BitsPerComponent" => 8,
            "Filter" => "FlateDecode",
            "Decode" => vec![Object::Integer(1), Object::Integer(0)],
        },
        packed(&[100u8; 64 * 64]),
    );
    let sixteen = built.image(
        dictionary! { "Width" => 64, "Height" => 64, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 16, "Filter" => "FlateDecode" },
        packed(&vec![3u8; 64 * 64 * 2]),
    );
    let broken = built.image(
        dictionary! { "Width" => 600, "Height" => 600, "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode" },
        vec![0xFF, 0xD8, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    );
    let plain = built.jpeg(&textured(600, 600), 90);
    let all = [masked, stencil, indexed, cmyk, jpx, inverted, sixteen, broken, plain];
    let names: Vec<String> = (0..all.len()).map(|n| format!("Im{n}")).collect();
    let used: Vec<(&str, ObjectId)> = names.iter().map(String::as_str).zip(all).collect();
    let content: String = names.iter().map(|n| format!("q 72 0 0 72 0 0 cm /{n} Do Q ")).collect();
    built.page((72.0, 72.0), &content, &used, false);
    let kit = Kit::with(&built.finish());

    let made = kit.make(&settings(Some(150), 50, Colour::AsItIs)).unwrap();
    // The mask of the first is no image of its own, and is not counted.
    assert_eq!(made.images, 9);
    assert_eq!(made.changed, 1);
    assert_eq!(made.left_as_they_are, 8);
    assert!(made.written);
}

#[test]
fn a_page_with_text_keeps_its_words_and_its_content() {
    let mut built = Built::new();
    let picture = built.jpeg(&textured(900, 1200), 90);
    built.page(
        (108.0, 144.0),
        "q 108 0 0 144 0 0 cm /Im0 Do Q BT /F1 12 Tf 10 100 Td (Glaukopis keeps its words) Tj ET",
        &[("Im0", picture)],
        true,
    );
    let pdf = built.finish();
    let kit = Kit::with(&pdf);
    let before = Document::load(kit.input()).unwrap();
    let page_before = before.get_page_content(*before.get_pages().get(&1).unwrap()).unwrap();

    let made = kit.make(&settings(Some(200), 70, Colour::AsItIs)).unwrap();
    assert!(made.written && made.changed == 1);

    let after = kit.made();
    let page_after = after.get_page_content(*after.get_pages().get(&1).unwrap()).unwrap();
    assert_eq!(page_after, page_before);
    let layer = crate::ocr::layer::read_here(&kit.output()).unwrap();
    let words: String = layer.pages[0].as_ref().unwrap().iter().map(|l| l.text.as_str()).collect::<Vec<_>>().join(" ");
    assert!(words.contains("Glaukopis keeps its words"), "{words}");
}

#[test]
fn black_and_white_is_one_bit_to_the_pixel() {
    // A white page with a black bar across the top and a black square.
    let page = RgbImage::from_fn(800, 1000, |x, y| {
        let ink = y < 100 || (x > 400 && x < 600 && y > 500 && y < 700);
        let shade = if ink { 20 } else { 235 };
        let grain = noise(x, y) / 16;
        Rgb([shade + grain / 2, shade + grain / 2, shade + grain / 2])
    });
    let mut built = Built::new();
    let image = built.jpeg(&page, 90);
    built.full_page((192.0, 240.0), image);
    let kit = Kit::with(&built.finish());

    let made = kit.make(&settings(Some(200), 70, Colour::BlackAndWhite)).unwrap();
    assert_eq!(made.changed, 1);
    let doc = kit.made();
    let image = images(&doc)[0];
    // 192 by 240 points at 200 to the inch: 533 by 667.
    assert_eq!(size_of_image(image), (534, 667));
    assert_eq!(image.dict.get(b"BitsPerComponent").unwrap().as_i64().unwrap(), 1);
    assert_eq!(name_in(image, b"ColorSpace"), "DeviceGray");
    // Written as fax, Group 4, black as black.
    assert_eq!(name_in(image, b"Filter"), "CCITTFaxDecode");
    let parms = image.dict.get(b"DecodeParms").unwrap().as_dict().unwrap();
    assert_eq!(parms.get(b"K").unwrap().as_i64().unwrap(), -1);
    assert_eq!(parms.get(b"Columns").unwrap().as_i64().unwrap(), 534);
    assert_eq!(parms.get(b"Rows").unwrap().as_i64().unwrap(), 667);
    assert!(!parms.get(b"BlackIs1").unwrap().as_bool().unwrap());
    let shades = pixels_of(&doc, images_with_ids(&doc)[0]);
    let shade = |x: usize, y: usize| shades.data[y * 534 + x];
    assert_eq!(shade(100, 20), 0, "the bar");
    assert_eq!(shade(100, 300), 255, "the page");
    assert_eq!(shade(350, 400), 0, "the square");
    assert!(made.after < made.before / 4, "{} of {}", made.after, made.before);
}

#[test]
fn an_image_that_would_come_out_larger_is_left_as_it_was() {
    // Written at the lowest quality already; asked for the highest it is larger.
    let picture = textured(64, 64);
    let jpeg = jpeg_of(&picture, 20);
    let mut built = Built::new();
    let image = built.image(
        dictionary! { "Width" => 64, "Height" => 64, "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode" },
        jpeg.clone(),
    );
    built.full_page((72.0, 72.0), image);
    let kit = Kit::with(&built.finish());

    let made = kit.make(&settings(None, 100, Colour::AsItIs)).unwrap();
    assert_eq!((made.changed, made.left_as_they_are, made.written), (0, 1, false));
    assert!(!kit.output().exists());
    let doc = Document::load(kit.input()).unwrap();
    assert_eq!(images(&doc)[0].content, jpeg);
}

#[test]
fn the_estimate_comes_near_what_is_made() {
    let mut built = Built::new();
    for seed in 0..3u32 {
        let image = built.jpeg(&textured(600 + seed * 40, 800), 92);
        built.full_page((108.0, 144.0), image);
    }
    let kit = Kit::with(&built.finish());
    let ask = settings(Some(150), 60, Colour::AsItIs);

    let told = estimate_here(&kit.input(), &ask, &AtomicBool::new(false)).unwrap();
    let made = kit.make(&ask).unwrap();
    assert_eq!((told.before, told.images), (made.before, 3));
    let (about, after) = (told.about as f64, made.after as f64);
    assert!((about - after).abs() / after < 0.1, "about {about}, made {after}");
    assert!(told.about < told.before / 2);
}

#[test]
fn the_estimate_of_a_file_with_nothing_to_change_is_the_file() {
    let mut built = Built::new();
    built.page((72.0, 72.0), "", &[], false);
    let kit = Kit::with(&built.finish());
    let told = estimate_here(&kit.input(), &Settings::default(), &AtomicBool::new(false)).unwrap();
    assert_eq!((told.about, told.images), (told.before, 0));
}

#[test]
fn how_far_it_has_come_is_told_for_each_image_and_a_stop_ends_it() {
    let mut built = Built::new();
    for _ in 0..3 {
        let image = built.jpeg(&textured(300, 300), 90);
        built.full_page((72.0, 72.0), image);
    }
    let kit = Kit::with(&built.finish());
    let mut told = Vec::new();
    let made = make_here(
        &kit.input(),
        &settings(Some(100), 50, Colour::AsItIs),
        &kit.output(),
        &mut |p| told.push((p.done, p.total)),
        &AtomicBool::new(false),
    )
    .unwrap();
    assert_eq!(made.changed, 3);
    assert_eq!(told, vec![(1, 3), (2, 3), (3, 3)]);

    let stopped = AtomicBool::new(true);
    let kit = Kit::with(&std::fs::read(kit.input()).unwrap());
    let err = make_here(&kit.input(), &Settings::default(), &kit.output(), &mut |_| {}, &stopped).unwrap_err();
    assert_eq!(err.kind(), STOPPED);
    assert!(!kit.output().exists());
}

#[test]
fn a_damaged_file_gives_an_error_and_no_panic() {
    let mut built = Built::new();
    let image = built.jpeg(&textured(200, 200), 90);
    built.full_page((72.0, 72.0), image);
    let good = built.finish();
    for bytes in [b"this is not a PDF".to_vec(), good[..good.len() / 2].to_vec(), Vec::new(), vec![0u8; 4000]] {
        let kit = Kit::with(&bytes);
        assert!(kit.make(&Settings::default()).is_err(), "a damaged file was taken for a PDF");
        assert!(estimate_here(&kit.input(), &Settings::default(), &AtomicBool::new(false)).is_err());
    }
}

#[test]
fn a_locked_file_is_refused() {
    let mut doc = Document::with_version("1.7");
    let pages = doc.new_object_id();
    let page = doc.add_object(dictionary! { "Type" => "Page", "Parent" => pages, "MediaBox" => vec![0.into(), 0.into(), 100.into(), 100.into()] });
    doc.objects.insert(
        pages,
        Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => vec![page.into()], "Count" => 1 }),
    );
    let catalog = doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => pages });
    doc.trailer.set("Root", catalog);
    let encrypt = doc.add_object(dictionary! { "Filter" => "Standard", "V" => 99, "R" => 99 });
    doc.trailer.set("Encrypt", encrypt);
    let mut bytes = Vec::new();
    doc.save_to(&mut bytes).unwrap();
    let err = Kit::with(&bytes).make(&Settings::default()).unwrap_err();
    assert!(["locked", "invalid"].contains(&err.kind()), "{err}");
}

// ---- how large each image is drawn ----

#[test]
fn an_image_is_found_at_the_largest_size_it_is_drawn_through_forms_and_pages() {
    let mut built = Built::new();
    let image = built.jpeg(&textured(40, 40), 90);
    built.jpeg(&textured(40, 40), 90);
    // A form that draws the image 10 points wide, and is itself drawn scaled to three times.
    let form = built.doc.add_object(Stream::new(
        dictionary! {
            "Type" => "XObject",
            "Subtype" => "Form",
            "BBox" => vec![0.into(), 0.into(), 100.into(), 100.into()],
            "Resources" => dictionary! { "XObject" => dictionary! { "Im0" => image } },
        },
        b"q 10 0 0 20 5 5 cm /Im0 Do Q".to_vec(),
    ));
    built.page((200.0, 300.0), "q 3 0 0 3 0 0 cm /Fm0 Do Q", &[("Fm0", form)], false);
    // A page that draws it 50 points wide, turned a quarter, within a pair of save and restore.
    built.page((400.0, 500.0), "q q 0 50 -80 0 10 10 cm /Im0 Do Q Q", &[("Im0", image)], false);
    let doc = Document::load_mem(&built.finish()).unwrap();

    let drawn = Drawn::of(&doc);
    let (w, h) = drawn.of_image(images_with_ids(&doc)[0]).unwrap();
    // The form: 30 by 60 at the most on the first page; 50 across and 80 up, turned, on the second.
    assert!((w - 50.0).abs() < 0.01 && (h - 80.0).abs() < 0.01, "{w} by {h}");
    assert!(drawn.of_image(images_with_ids(&doc)[1]).is_none(), "an image never drawn has no size");
    assert_eq!(drawn.page, (400.0, 500.0));
    // And an image that is never found drawn is taken to fill the page, by its longer side.
    assert_eq!(target(40, 40, None, drawn.page, Some(72)), (40, 40));
    assert_eq!(target(4000, 2000, None, (400.0, 500.0), Some(72)), (500, 250));
}

fn images_with_ids(doc: &Document) -> Vec<ObjectId> {
    images_of(doc).into_iter().map(|(id, _)| id).collect()
}

/// The pixels of an image of a document, as Make smaller reads them.
fn pixels_of(doc: &Document, id: ObjectId) -> Pixels {
    let candidate = screen(doc, id).unwrap();
    read_pixels(doc, doc.get_object(id).unwrap().as_stream().unwrap(), &candidate).unwrap()
}

#[test]
fn a_form_that_draws_itself_does_not_make_the_walk_go_on_for_ever() {
    let mut built = Built::new();
    let image = built.jpeg(&textured(40, 40), 90);
    let form = built.doc.new_object_id();
    built.doc.objects.insert(
        form,
        Object::Stream(Stream::new(
            dictionary! {
                "Type" => "XObject",
                "Subtype" => "Form",
                "Resources" => dictionary! { "XObject" => dictionary! { "Self" => form, "Im0" => image } },
            },
            b"q 10 0 0 10 0 0 cm /Im0 Do /Self Do Q".to_vec(),
        )),
    );
    built.page((100.0, 100.0), "/Fm0 Do", &[("Fm0", form)], false);
    let doc = Document::load_mem(&built.finish()).unwrap();
    let drawn = Drawn::of(&doc);
    assert!(drawn.of_image(images_with_ids(&doc)[0]).is_some());
}

#[test]
fn the_target_is_what_the_picture_is_drawn_at_and_never_more_than_it_has() {
    // 3 inches across at 200 dots, 2 high at 100 where it is stretched.
    assert_eq!(target(3000, 2000, Some((216.0, 144.0)), (0.0, 0.0), Some(200)), (600, 400));
    // Already no more than asked.
    assert_eq!(target(500, 400, Some((216.0, 144.0)), (0.0, 0.0), Some(200)), (500, 400));
    // As it is.
    assert_eq!(target(3000, 2000, Some((216.0, 144.0)), (0.0, 0.0), None), (3000, 2000));
    // A saving of a few in a hundred is not worth resampling for.
    assert_eq!(target(630, 400, Some((216.0, 144.0)), (0.0, 0.0), Some(200)), (630, 400));
}

#[test]
fn otsu_parts_dark_from_light() {
    let mut grey = vec![30u8; 500];
    grey.extend(vec![220u8; 500]);
    let at = otsu(&grey);
    assert!((30..220).contains(&at), "{at}");
    let flat = GrayImage::from_pixel(10, 10, Luma([128]));
    let _ = otsu(flat.as_raw());
}

/// The text of every page of a PDF, a line each.
fn words_of(path: &Path) -> Vec<Vec<String>> {
    let layer = crate::ocr::layer::read_here(path).unwrap();
    layer.pages.iter().map(|p| p.iter().flatten().map(|l| l.text.clone()).collect()).collect()
}

#[test]
fn a_pdf_set_by_typst_keeps_its_pages_and_words_when_an_image_in_it_is_made_smaller() {
    // A PDF as Typst writes them, with its objects packed in streams, a cross-reference stream and a
    // description of itself; an image added to its first page.
    let fixture = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../e2e/fixtures/structure.pdf");
    let mut doc = Document::load(&fixture).unwrap();
    let image = doc.add_object(Stream::new(
        dictionary! {
            "Type" => "XObject",
            "Subtype" => "Image",
            "Width" => 900,
            "Height" => 1200,
            "ColorSpace" => "DeviceRGB",
            "BitsPerComponent" => 8,
            "Filter" => "DCTDecode",
        },
        jpeg_of(&textured(900, 1200), 92),
    ));
    let page = *doc.get_pages().get(&1).unwrap();
    let in_xobjects = |resources: &mut Dictionary| {
        let mut xobjects = match resources.get(b"XObject") {
            Ok(Object::Dictionary(d)) => d.clone(),
            _ => Dictionary::new(),
        };
        xobjects.set("Pic", image);
        resources.set("XObject", xobjects);
    };
    match doc.get_dictionary(page).unwrap().get(b"Resources").unwrap().clone() {
        Object::Reference(id) => in_xobjects(doc.get_dictionary_mut(id).unwrap()),
        Object::Dictionary(mut resources) => {
            in_xobjects(&mut resources);
            doc.get_dictionary_mut(page).unwrap().set("Resources", resources);
        }
        other => panic!("the resources of the page are {other:?}"),
    }
    doc.add_page_contents(page, b"q 100 0 0 130 50 50 cm /Pic Do Q".to_vec()).unwrap();
    let dir = tempfile::tempdir().unwrap();
    let with = dir.path().join("with-image.pdf");
    doc.save(&with).unwrap();

    let out = dir.path().join("smaller.pdf");
    let made =
        make_here(&with, &settings(Some(150), 60, Colour::AsItIs), &out, &mut |_| {}, &AtomicBool::new(false)).unwrap();
    assert_eq!((made.images, made.changed, made.written), (1, 1, true));
    assert!(made.after < made.before / 4, "{} of {}", made.after, made.before);
    assert_eq!(Document::load(&out).unwrap().get_pages().len(), 2);
    let words = words_of(&with);
    assert!(words[0].iter().any(|l| l.contains("A Short Treatise")), "{words:?}");
    assert_eq!(words_of(&out), words);
}

mod packings;
