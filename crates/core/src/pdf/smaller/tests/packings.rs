//! The packings read beyond JPEG and Flate (JBIG2, CCITT fax, JPEG 2000, one
//! bit to the pixel), and black and white written as fax.
//!
//! The JBIG2 and JPEG 2000 streams are fixtures in `tests/fixtures/images`,
//! made for these tests from pictures made for them (record 0134's addendum
//! says how): a stretch of a page of `e2e/fixtures/structure.pdf` drawn at
//! 600 dots to the inch and made black and white, 1600 by 1000, as JBIG2 in
//! one generic region (`text-generic.jb2`), as two pages of its halves that
//! share a dictionary of symbols in globals (`text-shared-*`), and its first
//! 800 by 250 as fax, Group 3 in one dimension, as libtiff writes it
//! (`text-group3.fax`); a picture of a gradient and grain, 240 by 180, as
//! JPEG 2000 in a JP2 (`photo.jp2`), and one in grey as a bare codestream
//! (`grey.j2k`). Each JBIG2 was read back by jbig2dec to the bits it was made of.

use super::*;
use crate::pdf::smaller::packings;

fn fixture(name: &str) -> Vec<u8> {
    let path = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/images").join(name);
    std::fs::read(&path).unwrap_or_else(|e| panic!("{}: {e}", path.display()))
}

const WIDTH: u32 = 1600;
const HEIGHT: u32 = 1000;

/// The page of the fixtures, as its generic region gives it: 0 black and 255 white.
fn the_page() -> Vec<u8> {
    let mut built = Built::new();
    let id = built.jbig2(fixture("text-generic.jb2"), None, WIDTH, HEIGHT);
    let pdf = built.finish();
    let doc = Document::load_mem(&pdf).unwrap();
    pixels_of(&doc, id).data
}

/// A part of a picture of `width` across.
fn part(data: &[u8], width: u32, (left, top, across, down): (u32, u32, u32, u32)) -> Vec<u8> {
    (top..top + down)
        .flat_map(|y| {
            let start = (y * width + left) as usize;
            data[start..start + across as usize].iter().copied()
        })
        .collect()
}

fn share_black(data: &[u8]) -> f64 {
    data.iter().filter(|g| **g < 128).count() as f64 / data.len() as f64
}

/// The bits of a picture of two shades, a row to whole bytes, black 0.
fn bits_of(data: &[u8], width: u32) -> Vec<u8> {
    let stride = (width as usize).div_ceil(8);
    let mut bits = Vec::new();
    for row in data.chunks(width as usize) {
        let mut line = vec![0xFFu8; stride];
        for (x, g) in row.iter().enumerate() {
            if *g < 128 {
                line[x / 8] &= !(0x80 >> (x % 8));
            }
        }
        bits.extend(line);
    }
    bits
}

impl Built {
    /// An image packed as JBIG2, with the globals of another stream where it names them.
    fn jbig2(&mut self, content: Vec<u8>, globals: Option<ObjectId>, width: u32, height: u32) -> ObjectId {
        let mut dict = dictionary! {
            "Width" => i64::from(width),
            "Height" => i64::from(height),
            "ColorSpace" => "DeviceGray",
            "BitsPerComponent" => 1,
            "Filter" => "JBIG2Decode",
        };
        if let Some(globals) = globals {
            dict.set("DecodeParms", dictionary! { "JBIG2Globals" => globals });
        }
        self.image(dict, content)
    }

    /// An image of one bit, packed as `black_and_white` packs it.
    fn written(&mut self, made: packings::BlackAndWhite, width: u32, height: u32, more: Dictionary) -> ObjectId {
        let mut dict = dictionary! {
            "Width" => i64::from(width),
            "Height" => i64::from(height),
            "ColorSpace" => "DeviceGray",
            "BitsPerComponent" => 1,
            "Filter" => made.filter,
        };
        if let Some(parms) = made.parms {
            dict.set("DecodeParms", parms);
        }
        for (key, value) in more.iter() {
            dict.set(key.clone(), value.clone());
        }
        self.image(dict, made.content)
    }
}

#[test]
fn jbig2_with_its_globals_reads_as_the_same_page_coded_otherwise() {
    let page = the_page();
    assert_eq!(page.len(), (WIDTH * HEIGHT) as usize);
    let black = share_black(&page);
    assert!(black > 0.03 && black < 0.15, "{black}");

    let mut built = Built::new();
    // The globals packed with Flate, as some writers keep them.
    let globals =
        built.doc.add_object(Stream::new(dictionary! { "Filter" => "FlateDecode" }, packed(&fixture("text-shared.globals"))));
    let first = built.jbig2(fixture("text-shared-1.jb2"), Some(globals), WIDTH, HEIGHT / 2);
    let second = built.jbig2(fixture("text-shared-2.jb2"), Some(globals), WIDTH, HEIGHT / 2);
    let doc = Document::load_mem(&built.finish()).unwrap();
    assert_eq!(pixels_of(&doc, first).data, part(&page, WIDTH, (0, 0, WIDTH, HEIGHT / 2)));
    assert_eq!(pixels_of(&doc, second).data, part(&page, WIDTH, (0, HEIGHT / 2, WIDTH, HEIGHT / 2)));
}

#[test]
fn fax_written_reads_back_as_the_page_that_went_in_by_its_decoder_and_drawn() {
    let page = the_page();
    let made = packings::black_and_white(&page, WIDTH, HEIGHT, 127);
    assert_eq!(made.filter, "CCITTFaxDecode");
    let mut built = Built::new();
    let id = built.written(made, WIDTH, HEIGHT, Dictionary::new());
    // 1600 by 1000 at 600 to the inch.
    built.full_page((192.0, 120.0), id);
    let pdf = built.finish();
    let doc = Document::load_mem(&pdf).unwrap();
    assert_eq!(pixels_of(&doc, id).data, page);

    // Drawn by hayro, as a reader draws it, at its own resolution.
    let opened = hayro::hayro_syntax::Pdf::new(std::sync::Arc::new(pdf)).unwrap();
    let drawn = crate::ocr::drawing::draw_with_hayro(&opened, 0, crate::ocr::drawing::Quality { dpi: 600, contrast: false })
        .unwrap();
    // A row may be lost to rounding at the foot.
    assert_eq!(drawn.width, WIDTH);
    assert!(drawn.height.abs_diff(HEIGHT) <= 1, "{}", drawn.height);
    let rows = drawn.height.min(HEIGHT);
    let page = part(&page, WIDTH, (0, 0, WIDTH, rows));
    let differ = drawn.grey.iter().zip(&page).filter(|(d, p)| (**d < 128) != (**p < 128)).count();
    assert!(differ * 1000 < page.len(), "{differ} pixels drawn otherwise");
    assert!((share_black(&drawn.grey) - share_black(&page)).abs() < 0.002);
}

#[test]
fn fax_of_group_3_black_is_1_and_a_decode_that_turns_it_about_read_as_the_page() {
    let page = the_page();
    let mut built = Built::new();
    // Group 3 in one dimension, each row after the code at the end of a line, black coded as white.
    let group3 = built.image(
        dictionary! {
            "Width" => 800,
            "Height" => 250,
            "ColorSpace" => "DeviceGray",
            "BitsPerComponent" => 1,
            "Filter" => "CCITTFaxDecode",
            "DecodeParms" => dictionary! { "K" => 0, "Columns" => 800, "Rows" => 250, "EndOfLine" => true, "BlackIs1" => true },
        },
        fixture("text-group3.fax"),
    );
    // Group 4 that says black is one, and a Decode that turns it back.
    let mut made = packings::black_and_white(&page, WIDTH, HEIGHT, 127);
    made.parms.as_mut().unwrap().set("BlackIs1", true);
    let turned = built.written(
        made,
        WIDTH,
        HEIGHT,
        dictionary! { "Decode" => vec![Object::Integer(1), Object::Integer(0)] },
    );
    let doc = Document::load_mem(&built.finish()).unwrap();
    assert_eq!(pixels_of(&doc, group3).data, part(&page, WIDTH, (0, 0, 800, 250)));
    assert!(screen(&doc, turned).unwrap().turned);
    assert_eq!(pixels_of(&doc, turned).data, page);
}

#[test]
fn one_bit_stored_raw_with_flate_and_with_a_predictor_reads_as_the_page_and_comes_back_as_fax() {
    let page = the_page();
    let bits = bits_of(&page, WIDTH);
    let stride = (WIDTH as usize).div_ceil(8);
    let one_bit = |filter: Option<&str>| {
        let mut dict = dictionary! {
            "Width" => i64::from(WIDTH),
            "Height" => i64::from(HEIGHT),
            "ColorSpace" => "DeviceGray",
            "BitsPerComponent" => 1,
        };
        if let Some(filter) = filter {
            dict.set("Filter", filter);
        }
        dict
    };
    let mut built = Built::new();
    let raw = built.image(one_bit(None), bits.clone());
    let flate = built.image(one_bit(Some("FlateDecode")), packed(&bits));
    let mut predicted_dict = one_bit(Some("FlateDecode"));
    predicted_dict.set(
        "DecodeParms",
        dictionary! { "Predictor" => 12, "Colors" => 1, "BitsPerComponent" => 1, "Columns" => i64::from(WIDTH) },
    );
    let predicted = built.image(predicted_dict, packed(&png_predicted(&bits, stride, 1, 2)));
    for id in [raw, flate, predicted] {
        built.full_page((192.0, 120.0), id);
    }
    let kit = Kit::with(&built.finish());
    let doc = Document::load(kit.input()).unwrap();
    for id in [raw, flate, predicted] {
        assert_eq!(pixels_of(&doc, id).data, page, "{id:?}");
    }

    // As it is: each is written again as fax, smaller, and reads back as it was.
    let made = kit.make(&settings(None, 70, Colour::AsItIs)).unwrap();
    assert_eq!((made.images, made.changed), (3, 3));
    let after = kit.made();
    for id in [raw, flate, predicted] {
        let stream = after.get_object(id).unwrap().as_stream().unwrap();
        assert_eq!(name_in(stream, b"Filter"), "CCITTFaxDecode");
        assert!(stream.content.len() < packed(&bits).len());
        assert_eq!(pixels_of(&after, id).data, page, "{id:?}");
    }
}

#[test]
fn jbig2_at_its_own_resolution_is_left_as_it_was_since_fax_is_larger() {
    let mut built = Built::new();
    let id = built.jbig2(fixture("text-generic.jb2"), None, WIDTH, HEIGHT);
    built.full_page((192.0, 120.0), id);
    let kit = Kit::with(&built.finish());
    for dpi in [None, Some(600)] {
        let made = kit.make(&settings(dpi, 70, Colour::BlackAndWhite)).unwrap();
        assert_eq!((made.images, made.changed, made.written), (1, 0, false), "{dpi:?}");
    }
    // What fax would have come to.
    let fax = packings::black_and_white(&the_page(), WIDTH, HEIGHT, 127).content.len();
    assert!(fax > fixture("text-generic.jb2").len(), "{fax}");
}

#[test]
fn jbig2_made_less_dense_comes_back_as_fax_smaller_and_as_heavy_as_it_was_whatever_colour_is_asked() {
    let page = the_page();
    let mut built = Built::new();
    let id = built.jbig2(fixture("text-generic.jb2"), None, WIDTH, HEIGHT);
    built.full_page((192.0, 120.0), id);
    let kit = Kit::with(&built.finish());
    for colour in [Colour::AsItIs, Colour::Grey, Colour::BlackAndWhite] {
        let made = kit.make(&settings(Some(300), 70, colour)).unwrap();
        assert_eq!((made.changed, made.written), (1, true), "{colour:?}");
        let doc = kit.made();
        let stream = images(&doc)[0];
        assert_eq!(size_of_image(stream), (800, 500));
        assert_eq!(name_in(stream, b"Filter"), "CCITTFaxDecode");
        assert_eq!(stream.dict.get(b"BitsPerComponent").unwrap().as_i64().unwrap(), 1);
        assert!(stream.content.len() < fixture("text-generic.jb2").len(), "{}", stream.content.len());
        let less = pixels_of(&doc, images_with_ids(&doc)[0]).data;
        let (was, is) = (share_black(&page), share_black(&less));
        assert!((is - was).abs() / was < 0.05, "black was {was}, is {is}");
    }
}

#[test]
fn globals_that_no_image_names_any_more_are_not_written() {
    let mut built = Built::new();
    let globals = built.doc.add_object(Stream::new(dictionary! {}, fixture("text-shared.globals")));
    let first = built.jbig2(fixture("text-shared-1.jb2"), Some(globals), WIDTH, HEIGHT / 2);
    let second = built.jbig2(fixture("text-shared-2.jb2"), Some(globals), WIDTH, HEIGHT / 2);
    // Drawn small: at 150 to the inch each comes to 40 by 13, far smaller as fax.
    for id in [first, second] {
        built.page((19.2, 6.0), "q 19.2 0 0 6 0 0 cm /Im0 Do Q", &[("Im0", id)], false);
    }
    let kit = Kit::with(&built.finish());
    let made = kit.make(&settings(Some(150), 70, Colour::AsItIs)).unwrap();
    assert_eq!(made.changed, 2);
    assert!(kit.made().get_object(globals).is_err());

    // Where one page is left as JBIG2, its globals stay.
    let mut built = Built::new();
    let globals = built.doc.add_object(Stream::new(dictionary! {}, fixture("text-shared.globals")));
    let small = built.jbig2(fixture("text-shared-1.jb2"), Some(globals), WIDTH, HEIGHT / 2);
    let large = built.jbig2(fixture("text-shared-2.jb2"), Some(globals), WIDTH, HEIGHT / 2);
    built.page((19.2, 6.0), "q 19.2 0 0 6 0 0 cm /Im0 Do Q", &[("Im0", small)], false);
    built.page((192.0, 60.0), "q 192 0 0 60 0 0 cm /Im0 Do Q", &[("Im0", large)], false);
    let kit = Kit::with(&built.finish());
    let made = kit.make(&settings(Some(150), 70, Colour::AsItIs)).unwrap();
    assert_eq!(made.changed, 1);
    let after = kit.made();
    assert!(after.get_object(globals).is_ok());
    assert_eq!(
        pixels_of(&after, large).data,
        part(&the_page(), WIDTH, (0, HEIGHT / 2, WIDTH, HEIGHT / 2)),
        "the page left reads as it did"
    );
}

/// The picture `photo.jp2` was made of.
fn the_photo() -> Vec<u8> {
    let (w, h) = (240u64, 180u64);
    let mut rgb = Vec::new();
    for y in 0..h {
        for x in 0..w {
            let n = ((x.wrapping_mul(73_856_093) ^ y.wrapping_mul(19_349_663)).wrapping_mul(2_654_435_761) >> 24) & 255;
            rgb.push((x * 200 / w + n / 8).min(255) as u8);
            rgb.push((y * 200 / h + n / 8).min(255) as u8);
            rgb.push((100 + n / 16) as u8);
        }
    }
    rgb
}

#[test]
fn jpeg_2000_is_read_and_written_as_jpeg_or_fax_where_it_comes_out_smaller() {
    let mut built = Built::new();
    // A JP2 that says its colours in itself alone, as a PDF may leave it.
    let photo = built.image(
        dictionary! { "Width" => 240, "Height" => 180, "Filter" => "JPXDecode" },
        fixture("photo.jp2"),
    );
    let grey = built.image(
        dictionary! { "Width" => 240, "Height" => 180, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8, "Filter" => "JPXDecode" },
        fixture("grey.j2k"),
    );
    let masked = built.image(
        dictionary! { "Width" => 240, "Height" => 180, "Filter" => "JPXDecode", "SMaskInData" => 1 },
        fixture("photo.jp2"),
    );
    for id in [photo, grey, masked] {
        built.full_page((72.0, 54.0), id);
    }
    let kit = Kit::with(&built.finish());
    let doc = Document::load(kit.input()).unwrap();
    let read = pixels_of(&doc, photo);
    assert_eq!((read.width, read.height, read.components), (240, 180, 3));
    let off: u64 = read.data.iter().zip(the_photo()).map(|(a, b)| u64::from(a.abs_diff(b))).sum();
    let mean = off as f64 / read.data.len() as f64;
    assert!(mean < 8.0, "the JPEG 2000 reads {mean} off the picture it was made of");
    assert_eq!(pixels_of(&doc, grey).components, 1);
    assert_eq!(screen(&doc, masked).unwrap_err(), "an image with a mask");

    let made = kit.make(&settings(Some(150), 50, Colour::AsItIs)).unwrap();
    assert_eq!((made.images, made.changed, made.left_as_they_are), (3, 2, 1));
    let after = kit.made();
    let photo_after = after.get_object(photo).unwrap().as_stream().unwrap();
    assert_eq!(name_in(photo_after, b"Filter"), "DCTDecode");
    assert_eq!(name_in(photo_after, b"ColorSpace"), "DeviceRGB");
    assert_eq!(size_of_image(photo_after), (150, 113));
    assert!(photo_after.content.len() < fixture("photo.jp2").len());
    let grey_after = after.get_object(grey).unwrap().as_stream().unwrap();
    assert_eq!(name_in(grey_after, b"Filter"), "DCTDecode");
    assert_eq!(name_in(grey_after, b"ColorSpace"), "DeviceGray");

    let made = kit.make(&settings(Some(150), 50, Colour::BlackAndWhite)).unwrap();
    assert_eq!(made.changed, 2);
    let after = kit.made();
    for id in [photo, grey] {
        let stream = after.get_object(id).unwrap().as_stream().unwrap();
        assert_eq!(name_in(stream, b"Filter"), "CCITTFaxDecode");
    }
}

#[test]
fn the_estimate_takes_in_jbig2_and_comes_near_what_is_made() {
    let mut built = Built::new();
    for _ in 0..3 {
        let id = built.jbig2(fixture("text-generic.jb2"), None, WIDTH, HEIGHT);
        built.full_page((192.0, 120.0), id);
    }
    let kit = Kit::with(&built.finish());
    let ask = settings(Some(200), 70, Colour::AsItIs);
    let told = estimate_here(&kit.input(), &ask, &AtomicBool::new(false)).unwrap();
    let made = kit.make(&ask).unwrap();
    assert_eq!((made.images, made.changed), (3, 3));
    assert!(told.about < told.before, "{told:?}");
    let (about, after) = (told.about as f64, made.after as f64);
    assert!((about - after).abs() / after < 0.1, "about {about}, made {after}");
}

#[test]
fn a_threshold_that_keeps_the_share_of_black_keeps_it() {
    let grey: Vec<u8> = (0..=255u8).cycle().take(256 * 40).collect();
    let at = packings::keeping_share(&grey, 0.25);
    let black = grey.iter().filter(|g| **g <= at).count() as f64 / grey.len() as f64;
    assert!((black - 0.25).abs() < 0.01, "{at}: {black}");
    // A page of one shade is never made all black.
    assert!(packings::keeping_share(&[255u8; 100], 0.0) < 255);
    assert!(packings::keeping_share(&[0u8; 100], 1.0) < 255);
}
