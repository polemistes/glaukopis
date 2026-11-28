//! The pages of PDFs made pictures: PDFs made in the test of a page or two,
//! with lopdf and the image crate, kept small so that the tests are quick.

use image::codecs::jpeg::JpegEncoder;
use image::{GenericImageView, GrayImage, Luma, Rgb, RgbImage};
use lopdf::{Dictionary, Stream, dictionary};

use super::*;

/// A number between 0 and 255 that looks random and is the same each time.
fn noise(x: u32, y: u32) -> u8 {
    let n = x.wrapping_mul(73_856_093) ^ y.wrapping_mul(19_349_663);
    (n.wrapping_mul(2_654_435_761) >> 24) as u8
}

/// A picture with a gradient and grain, different at each corner, so that a
/// turned one is not taken for the one it was.
fn textured(width: u32, height: u32, seed: u32) -> RgbImage {
    RgbImage::from_fn(width, height, |x, y| {
        Rgb([
            ((x * 200 / width) as u8).saturating_add(noise(x + seed, y) / 8),
            ((y * 200 / height) as u8).saturating_add(noise(y, x + seed) / 8),
            (100u8.saturating_add((x * y / 7 % 100) as u8)).saturating_add(noise(x, y + seed) / 16),
        ])
    })
}

fn jpeg_of(picture: &RgbImage) -> Vec<u8> {
    let mut out = Vec::new();
    JpegEncoder::new_with_quality(&mut out, 88).encode_image(picture).unwrap();
    out
}

fn packed(data: &[u8]) -> Vec<u8> {
    use std::io::Write;
    let mut packer = flate2::write::ZlibEncoder::new(Vec::new(), flate2::Compression::default());
    packer.write_all(data).unwrap();
    packer.finish().unwrap()
}

/// A PDF being made: its images and its pages.
struct Built {
    doc: Document,
    pages: ObjectId,
    kids: Vec<Object>,
    labels: Option<Object>,
}

/// What a page draws, besides what it says in its content.
#[derive(Default)]
struct Sheet<'a> {
    content: &'a str,
    images: Vec<(&'a str, ObjectId)>,
    with_text: bool,
    rotate: Option<i64>,
}

impl Built {
    fn new() -> Built {
        let mut doc = Document::with_version("1.5");
        let pages = doc.new_object_id();
        Built { doc, pages, kids: Vec::new(), labels: None }
    }

    fn image(&mut self, dict: Dictionary, content: Vec<u8>) -> ObjectId {
        let mut dict = dict;
        dict.set("Type", "XObject");
        dict.set("Subtype", "Image");
        self.doc.add_object(Stream::new(dict, content))
    }

    /// A JPEG, in the colours of a picture.
    fn jpeg(&mut self, picture: &RgbImage) -> ObjectId {
        self.image(
            dictionary! {
                "Width" => i64::from(picture.width()), "Height" => i64::from(picture.height()),
                "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode",
            },
            jpeg_of(picture),
        )
    }

    /// An image packed with Flate, in colour.
    fn flate(&mut self, picture: &RgbImage) -> ObjectId {
        self.image(
            dictionary! {
                "Width" => i64::from(picture.width()), "Height" => i64::from(picture.height()),
                "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "FlateDecode",
            },
            packed(picture.as_raw()),
        )
    }

    /// An image packed with Flate, grey.
    fn flate_grey(&mut self, picture: &GrayImage) -> ObjectId {
        self.image(
            dictionary! {
                "Width" => i64::from(picture.width()), "Height" => i64::from(picture.height()),
                "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8, "Filter" => "FlateDecode",
            },
            packed(picture.as_raw()),
        )
    }

    /// A page of this size in points.
    fn page(&mut self, size: (f32, f32), page: Sheet) -> ObjectId {
        let mut xobjects = Dictionary::new();
        for (name, id) in &page.images {
            xobjects.set(*name, *id);
        }
        let mut resources = dictionary! { "XObject" => xobjects };
        if page.with_text {
            let font =
                self.doc.add_object(dictionary! { "Type" => "Font", "Subtype" => "Type1", "BaseFont" => "Helvetica" });
            resources.set("Font", dictionary! { "F1" => font });
        }
        let content = self.doc.add_object(Stream::new(dictionary! {}, page.content.as_bytes().to_vec()));
        let mut dict = dictionary! {
            "Type" => "Page", "Parent" => self.pages,
            "MediaBox" => vec![0.into(), 0.into(), size.0.into(), size.1.into()],
            "Resources" => resources, "Contents" => content,
        };
        if let Some(rotate) = page.rotate {
            dict.set("Rotate", rotate);
        }
        let id = self.doc.add_object(dict);
        self.kids.push(id.into());
        id
    }

    /// A page that draws one image over the whole of it.
    fn scan(&mut self, size: (f32, f32), image: ObjectId) -> ObjectId {
        let content = format!("q {} 0 0 {} 0 0 cm /Im0 Do Q", size.0, size.1);
        self.page(size, Sheet { content: &content, images: vec![("Im0", image)], ..Sheet::default() })
    }

    /// A page of text, with no image.
    fn text(&mut self, size: (f32, f32), words: &str) -> ObjectId {
        let content = format!("BT /F1 12 Tf 10 {} Td ({words}) Tj ET", size.1 - 30.0);
        self.page(size, Sheet { content: &content, with_text: true, ..Sheet::default() })
    }

    fn finish(mut self) -> Vec<u8> {
        let count = self.kids.len() as i64;
        self.doc.objects.insert(
            self.pages,
            Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => self.kids, "Count" => count }),
        );
        let mut catalog = dictionary! { "Type" => "Catalog", "Pages" => self.pages };
        if let Some(labels) = self.labels {
            catalog.set("PageLabels", labels);
        }
        let catalog = self.doc.add_object(catalog);
        self.doc.trailer.set("Root", catalog);
        let mut out = Vec::new();
        self.doc.save_to(&mut out).unwrap();
        out
    }
}

/// A folder with a PDF in it, and where the pictures are to be made.
struct Kit {
    dir: tempfile::TempDir,
}

impl Kit {
    fn with(pdf: &[u8]) -> Kit {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("Scan.pdf"), pdf).unwrap();
        std::fs::create_dir(dir.path().join("made")).unwrap();
        Kit { dir }
    }

    fn input(&self) -> PathBuf {
        self.dir.path().join("Scan.pdf")
    }

    fn make(&self, settings: &Settings) -> Result<Made> {
        make_here(&self.input(), settings, None, &self.dir.path().join("made"), &mut |_| {}, &AtomicBool::new(false))
    }

    fn all(&self) -> Made {
        self.make(&Settings { dpi: 72, ..Settings::default() }).unwrap()
    }
}

fn bytes_of(page: &super::Page) -> Vec<u8> {
    std::fs::read(&page.file).unwrap()
}

// ---------------------------------------------------------------------------

#[test]
fn a_scanned_page_of_one_jpeg_gives_the_jpeg_byte_for_byte() {
    let mut built = Built::new();
    let picture = built.jpeg(&textured(300, 400, 1));
    built.scan((216.0, 288.0), picture);
    let pdf = built.finish();
    let jpeg = jpeg_of(&textured(300, 400, 1));
    let kit = Kit::with(&pdf);

    let made = kit.all();
    assert_eq!(made.pages.len(), 1);
    let page = &made.pages[0];
    assert_eq!(bytes_of(page), jpeg);
    assert!(page.own);
    assert_eq!((page.number, page.label.as_deref(), page.words.as_deref()), (1, None, None));
    assert_eq!(page.name, "Scan 1.jpg");
    assert!(page.file.ends_with("page-00001.jpg"));
}

#[test]
fn a_scan_of_the_resolution_it_has_is_not_made_smaller_by_the_dots_asked() {
    // 300 by 400 pixels on a page of three inches by four: 100 dots, and the dots asked for are 600.
    let mut built = Built::new();
    let picture = built.jpeg(&textured(300, 400, 2));
    built.scan((216.0, 288.0), picture);
    let kit = Kit::with(&built.finish());
    let made = kit.make(&Settings { dpi: 600, ..Settings::default() }).unwrap();
    assert!(made.pages[0].own);
    assert_eq!(image::open(&made.pages[0].file).unwrap().dimensions(), (300, 400));
}

#[test]
fn a_scan_packed_with_flate_gives_a_png_of_the_same_pixels() {
    let colour = textured(120, 160, 3);
    let grey = GrayImage::from_fn(90, 120, |x, y| Luma([noise(x, y)]));
    let mut built = Built::new();
    let first = built.flate(&colour);
    let second = built.flate_grey(&grey);
    built.scan((90.0, 120.0), first);
    built.scan((90.0, 120.0), second);
    let kit = Kit::with(&built.finish());

    let made = kit.all();
    assert_eq!(made.pages.len(), 2);
    assert!(made.pages.iter().all(|p| p.own && p.file.extension().unwrap() == "png"));
    assert_eq!(made.pages[0].name, "Scan 1.png");
    assert_eq!(image::open(&made.pages[0].file).unwrap().to_rgb8(), colour);
    assert_eq!(image::open(&made.pages[1].file).unwrap().to_luma8(), grey);
}

#[test]
fn a_page_of_text_is_drawn_at_the_dots_asked() {
    let mut built = Built::new();
    built.text((144.0, 216.0), "Some words on a page of text");
    let kit = Kit::with(&built.finish());

    let low = kit.make(&Settings { dpi: 72, ..Settings::default() }).unwrap();
    let page = &low.pages[0];
    assert!(!page.own);
    assert!(page.file.ends_with("page-00001.png"));
    assert_eq!(image::open(&page.file).unwrap().dimensions(), (144, 216));
    let high = kit.make(&Settings { dpi: 144, ..Settings::default() }).unwrap();
    assert_eq!(image::open(&high.pages[0].file).unwrap().dimensions(), (288, 432));
    // Drawn in colour on white, with something dark where the letters are.
    let drawn = image::open(&high.pages[0].file).unwrap().to_rgb8();
    assert_eq!(drawn.get_pixel(280, 420), &Rgb([255, 255, 255]));
    assert!(drawn.pixels().any(|p| p[0] < 100));
}

#[test]
fn a_page_whose_image_covers_half_of_it_is_drawn() {
    let mut built = Built::new();
    let picture = built.jpeg(&textured(100, 100, 4));
    built.page(
        (200.0, 100.0),
        Sheet { content: "q 100 0 0 100 0 0 cm /Im0 Do Q", images: vec![("Im0", picture)], ..Sheet::default() },
    );
    // An image that covers nine tenths of it is the page.
    let near = built.jpeg(&textured(100, 100, 5));
    built.page(
        (110.0, 100.0),
        Sheet { content: "q 100 0 0 100 5 0 cm /Im0 Do Q", images: vec![("Im0", near)], ..Sheet::default() },
    );
    let kit = Kit::with(&built.finish());

    let made = kit.all();
    assert_eq!(made.pages.iter().map(|p| p.own).collect::<Vec<_>>(), vec![false, true]);
    assert_eq!(image::open(&made.pages[0].file).unwrap().dimensions(), (200, 100));
}

#[test]
fn a_page_with_more_than_the_image_is_drawn() {
    let mut built = Built::new();
    let picture = built.jpeg(&textured(100, 100, 6));
    // Text that is seen over it.
    built.page(
        (100.0, 100.0),
        Sheet {
            content: "q 100 0 0 100 0 0 cm /Im0 Do Q BT /F1 12 Tf 10 10 Td (Seen) Tj ET",
            images: vec![("Im0", picture)],
            with_text: true,
            ..Sheet::default()
        },
    );
    // A line drawn over it.
    built.page(
        (100.0, 100.0),
        Sheet {
            content: "q 100 0 0 100 0 0 cm /Im0 Do Q 0 0 m 100 100 l S",
            images: vec![("Im0", picture)],
            ..Sheet::default()
        },
    );
    // The same image drawn twice.
    built.page(
        (100.0, 100.0),
        Sheet {
            content: "q 100 0 0 100 0 0 cm /Im0 Do Q q 100 0 0 100 0 0 cm /Im0 Do Q",
            images: vec![("Im0", picture)],
            ..Sheet::default()
        },
    );
    // Words that are unseen are no more than the image (render mode 3), and so are a clip and a state set aside.
    built.page(
        (100.0, 100.0),
        Sheet {
            content: "q 0 0 100 100 re W n 100 0 0 100 0 0 cm /Im0 Do Q BT /F1 12 Tf 3 Tr 10 10 Td (Unseen) Tj ET",
            images: vec![("Im0", picture)],
            with_text: true,
            ..Sheet::default()
        },
    );
    // Text shown after a mode set within a state that was put aside is seen again.
    built.page(
        (100.0, 100.0),
        Sheet {
            content: "q BT /F1 12 Tf 3 Tr ET Q q 100 0 0 100 0 0 cm /Im0 Do Q BT /F1 12 Tf 10 10 Td (Seen) Tj ET",
            images: vec![("Im0", picture)],
            with_text: true,
            ..Sheet::default()
        },
    );
    let kit = Kit::with(&built.finish());

    let made = kit.all();
    assert_eq!(made.pages.iter().map(|p| p.own).collect::<Vec<_>>(), vec![false, false, false, true, false]);
}

#[test]
fn an_image_that_is_masked_or_not_read_here_is_drawn_and_not_taken() {
    let mut built = Built::new();
    let mask = built.image(
        dictionary! { "Width" => 4, "Height" => 4, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8 },
        vec![255; 16],
    );
    let mut with_mask = jpeg_dict(60, 80);
    with_mask.set("SMask", mask);
    let masked = built.image(with_mask, jpeg_of(&textured(60, 80, 7)));
    let jpx = built.image(
        dictionary! {
            "Width" => 60, "Height" => 80, "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "JPXDecode",
        },
        b"not a JPEG 2000 at all".to_vec(),
    );
    let indexed = built.image(
        dictionary! {
            "Width" => 4, "Height" => 4, "BitsPerComponent" => 8, "Filter" => "FlateDecode",
            "ColorSpace" => vec![
                Object::from("Indexed"), Object::from("DeviceRGB"), 1.into(), Object::string_literal(vec![0, 0, 0, 255, 255, 255]),
            ],
        },
        packed(&[0u8; 16]),
    );
    for image in [masked, jpx, indexed] {
        built.scan((60.0, 80.0), image);
    }
    let kit = Kit::with(&built.finish());

    let made = kit.all();
    assert_eq!(made.pages.iter().map(|p| p.own).collect::<Vec<_>>(), vec![false, false, false]);
    assert!(made.pages.iter().all(|p| p.file.extension().unwrap() == "png"));
}

fn jpeg_dict(width: i64, height: i64) -> Dictionary {
    dictionary! {
        "Width" => width, "Height" => height,
        "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode",
    }
}

#[test]
fn the_words_of_a_page_with_an_unseen_text_layer_come_back_with_it() {
    let words = "The quick brown fox jumps over the lazy dog while the others look on\
        and the morning goes by in a quiet way for everyone who is there to see it";
    let mut built = Built::new();
    let picture = built.jpeg(&textured(60, 80, 8));
    let content = format!("q 60 0 0 80 0 0 cm /Im0 Do Q BT /F1 6 Tf 3 Tr 2 70 Td ({words}) Tj ET");
    built.page(
        (60.0, 80.0),
        Sheet { content: &content, images: vec![("Im0", picture)], with_text: true, ..Sheet::default() },
    );
    // A page with a stamp and no more has no words that count.
    let other = built.jpeg(&textured(60, 80, 9));
    built.page(
        (60.0, 80.0),
        Sheet {
            content: "q 60 0 0 80 0 0 cm /Im0 Do Q BT /F1 6 Tf 3 Tr 2 70 Td (Scanned) Tj ET",
            images: vec![("Im0", other)],
            with_text: true,
            ..Sheet::default()
        },
    );
    built.text((300.0, 100.0), words);
    let kit = Kit::with(&built.finish());

    let made = kit.all();
    assert!(made.pages[0].own && !made.pages[2].own);
    let found = made.pages[0].words.as_deref().unwrap();
    assert_eq!(found.split_whitespace().collect::<Vec<_>>(), words.split_whitespace().collect::<Vec<_>>());
    assert_eq!(made.pages[1].words, None);
    assert!(made.pages[2].words.as_deref().unwrap().starts_with("The quick brown fox"));
}

#[test]
fn page_labels_are_read_roman_and_with_a_prefix() {
    let mut built = Built::new();
    for seed in 0..5 {
        let picture = built.jpeg(&textured(40, 40, seed + 10));
        built.scan((40.0, 40.0), picture);
    }
    built.labels = Some(
        dictionary! { "Nums" => vec![
            Object::from(0), dictionary! { "S" => "r" }.into(),
            Object::from(2), dictionary! { "S" => "D", "P" => Object::string_literal("A-") }.into(),
        ] }
        .into(),
    );
    let kit = Kit::with(&built.finish());

    let made = kit.all();
    let labels: Vec<_> = made.pages.iter().map(|p| p.label.clone().unwrap()).collect();
    assert_eq!(labels, ["i", "ii", "A-1", "A-2", "A-3"]);
    assert_eq!(made.pages[0].name, "Scan i.jpg");
    assert_eq!(made.pages[3].name, "Scan A-2.jpg");
    // The count of a page is its number, whatever its label.
    assert_eq!(made.pages.iter().map(|p| p.number).collect::<Vec<_>>(), [1, 2, 3, 4, 5]);
}

#[test]
fn the_pages_asked_for_are_made_and_no_others() {
    let mut built = Built::new();
    for seed in 0..6 {
        let picture = built.jpeg(&textured(40, 40, seed + 20));
        built.scan((40.0, 40.0), picture);
    }
    let kit = Kit::with(&built.finish());
    let mut told = Vec::new();
    let made = make_here(
        &kit.input(),
        &Settings { dpi: 72, first: Some(3), last: Some(5) },
        None,
        &kit.dir.path().join("made"),
        &mut |p| told.push((p.done, p.total, p.page)),
        &AtomicBool::new(false),
    )
    .unwrap();
    assert_eq!(made.pages.iter().map(|p| p.number).collect::<Vec<_>>(), [3, 4, 5]);
    assert_eq!(told, [(1, 3, 3), (2, 3, 4), (3, 3, 5)]);
    // From past the end, or from after the last, there are none.
    let none = kit.make(&Settings { dpi: 72, first: Some(9), last: None });
    assert_eq!(none.unwrap_err().kind(), "invalid");
    // A last page past the end is the end.
    let to_end = kit.make(&Settings { dpi: 72, first: Some(5), last: Some(99) }).unwrap();
    assert_eq!(to_end.pages.iter().map(|p| p.number).collect::<Vec<_>>(), [5, 6]);
}

#[test]
fn a_stop_ends_it_and_a_damaged_file_gives_an_error() {
    let mut built = Built::new();
    let picture = built.jpeg(&textured(40, 40, 30));
    built.scan((40.0, 40.0), picture);
    let kit = Kit::with(&built.finish());
    let stopped = make_here(
        &kit.input(),
        &Settings::default(),
        None,
        &kit.dir.path().join("made"),
        &mut |_| {},
        &AtomicBool::new(true),
    );
    assert_eq!(stopped.unwrap_err().kind(), STOPPED);

    let damaged = Kit::with(b"%PDF-1.4 this is not a PDF");
    assert!(damaged.make(&Settings::default()).is_err());
    let empty = Kit::with(b"");
    assert!(empty.make(&Settings::default()).is_err());
}

// ---------------------------------------------------------------------------
// Turned
// ---------------------------------------------------------------------------

#[test]
fn which_way_an_image_is_turned_is_told_by_its_matrix_and_the_pages_turn() {
    // Drawn upright on an upright page.
    assert_eq!(orientation_of([100.0, 0.0, 0.0, 150.0, 0.0, 0.0], 0), Some(1));
    // The page shown a quarter to the right, a half, three quarters.
    assert_eq!(orientation_of([100.0, 0.0, 0.0, 150.0, 0.0, 0.0], 90), Some(6));
    assert_eq!(orientation_of([100.0, 0.0, 0.0, 150.0, 0.0, 0.0], 180), Some(3));
    assert_eq!(orientation_of([100.0, 0.0, 0.0, 150.0, 0.0, 0.0], 270), Some(8));
    assert_eq!(orientation_of([100.0, 0.0, 0.0, 150.0, 0.0, 0.0], -90), Some(8));
    // Drawn by the matrix itself a quarter to the right, on an upright page.
    assert_eq!(orientation_of([0.0, -150.0, 100.0, 0.0, 0.0, 150.0], 0), Some(6));
    // Turned by the matrix and by the page, which put it upright again.
    assert_eq!(orientation_of([0.0, 150.0, -100.0, 0.0, 100.0, 0.0], 90), Some(1));
    // Mirrored, as Exif says it.
    assert_eq!(orientation_of([-100.0, 0.0, 0.0, 150.0, 100.0, 0.0], 0), Some(2));
    assert_eq!(orientation_of([100.0, 0.0, 0.0, -150.0, 0.0, 150.0], 0), Some(4));
    // Aslant, or a page turned otherwise than by quarters: not told.
    assert_eq!(orientation_of([100.0, 30.0, -30.0, 100.0, 0.0, 0.0], 0), None);
    assert_eq!(orientation_of([100.0, 0.0, 0.0, 150.0, 0.0, 0.0], 45), None);
    assert_eq!(orientation_of([0.0; 6], 0), None);
}

/// The way up of the picture a JPEG says it has, as Exif.
fn exif_turn(jpeg: &[u8]) -> Orientation {
    let mut decoder = JpegDecoder::new(Cursor::new(jpeg)).unwrap();
    decoder.orientation().unwrap()
}

/// The bytes of a JPEG from its scan on, which are the picture.
fn scan_of(jpeg: &[u8]) -> &[u8] {
    let at = jpeg.windows(2).position(|w| w == [0xFF, 0xDA]).unwrap();
    &jpeg[at..]
}

#[test]
fn a_jpeg_scan_shown_turned_keeps_its_bytes_and_says_how_it_is_turned() {
    let jpeg = jpeg_of(&textured(60, 80, 40));
    assert_eq!(exif_turn(&jpeg), Orientation::NoTransforms);
    for (rotate, exif, turn) in
        [(90, 6, Orientation::Rotate90), (180, 3, Orientation::Rotate180), (270, 8, Orientation::Rotate270)]
    {
        let mut built = Built::new();
        let picture = built.jpeg(&textured(60, 80, 40));
        let content = "q 60 0 0 80 0 0 cm /Im0 Do Q";
        // The page is as large as the image is drawn, before it is turned.
        built.page(
            (60.0, 80.0),
            Sheet { content, images: vec![("Im0", picture)], rotate: Some(rotate), ..Sheet::default() },
        );
        let kit = Kit::with(&built.finish());
        let made = kit.all();
        let page = &made.pages[0];
        assert!(page.own, "rotate {rotate}");
        let kept = bytes_of(page);
        assert_eq!(exif_turn(&kept), turn, "rotate {rotate}");
        assert_eq!(scan_of(&kept), scan_of(&jpeg), "rotate {rotate}: the picture itself is not written again");
        // What says it is a photograph held sideways says the number of Exif.
        let facts = crate::notebook::facts_of(&page.file, &page.name);
        assert_eq!(facts.turned, Some(exif), "rotate {rotate}");
    }
}

#[test]
fn the_turn_is_said_once_and_the_picture_of_a_jpeg_is_not_touched() {
    let jpeg = jpeg_of(&textured(60, 80, 41));
    let with = with_orientation(&jpeg, 8).unwrap();
    // Said already: it is not said again, nor otherwise.
    assert!(with_orientation(&with, 6).is_none());
    assert!(with_orientation(b"not a jpeg", 6).is_none());
    assert_eq!(scan_of(&with), scan_of(&jpeg));
    assert!(with.len() > jpeg.len());
}

#[test]
fn a_flate_scan_shown_turned_is_a_png_with_its_pixels_turned() {
    let picture = textured(60, 80, 42);
    for (rotate, turn) in [(90, Orientation::Rotate90), (180, Orientation::Rotate180), (270, Orientation::Rotate270)] {
        let mut built = Built::new();
        let image = built.flate(&picture);
        built.page(
            (60.0, 80.0),
            Sheet {
                content: "q 60 0 0 80 0 0 cm /Im0 Do Q",
                images: vec![("Im0", image)],
                rotate: Some(rotate),
                ..Sheet::default()
            },
        );
        let kit = Kit::with(&built.finish());
        let made = kit.all();
        let mut expected = DynamicImage::ImageRgb8(picture.clone());
        expected.apply_orientation(turn);
        assert_eq!(image::open(&made.pages[0].file).unwrap().to_rgb8(), expected.to_rgb8(), "rotate {rotate}");
    }
}
