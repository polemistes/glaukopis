//! Pictures and shadings made the inks of a press: the colours of a screen
//! and of a picture by its profile, held to what Little CMS makes of them;
//! pictures in the file, each in inks, and a shading whose stops are as near
//! to what a screen mixes as is said.

use krilla::image::CustomImage;
use krilla::inks::Inks;
use lopdf::{Document as File, Object};

use super::inks_tests::{IN_INKS, adobe_rgb, coated, colourful, found};
use super::paints::{NEAR, inked};
use super::pictures::{Read, photograph_in_inks};
use super::press::{Press, Pressed, Profile};
use super::{About, for_press};
use crate::read::reading_tests::{of as of_blocks, read_with_pictures};
use crate::set::book::Book;
use crate::set::flow_tests::small;
use glaukopis_document::fixtures::{kind, para, text};

fn press(name: &str) -> Press {
    Press::asked(&Pressed { profile: Profile::Included(name.into()), black_over: true }).unwrap()
}

/// The colours that the inks are tried with.
const ASKED: [[u8; 3]; 14] = [
    [255, 255, 255],
    [0, 0, 0],
    [255, 0, 0],
    [0, 255, 0],
    [0, 0, 255],
    [0, 255, 255],
    [255, 0, 255],
    [255, 255, 0],
    [128, 64, 32],
    [32, 64, 128],
    [200, 180, 150],
    [10, 10, 30],
    [64, 64, 64],
    [170, 0, 0],
];

/// What Little CMS 2.20 makes of them, by `transicc -t1 -b` (relative
/// colorimetric, with black point compensation), from the web's colours (sRGB)
/// to the press: on coated paper, and on newsprint, whose black is lightest.
const COATED: [[u8; 4]; 14] = [
    [0, 0, 0, 0],
    [202, 178, 136, 249],
    [0, 245, 251, 0],
    [161, 0, 246, 0],
    [249, 188, 0, 0],
    [101, 0, 43, 0],
    [85, 177, 0, 0],
    [10, 0, 243, 0],
    [76, 187, 232, 106],
    [233, 176, 0, 71],
    [65, 72, 111, 3],
    [213, 181, 72, 235],
    [183, 156, 151, 128],
    [3, 245, 230, 75],
];
const NEWSPRINT: [[u8; 4]; 14] = [
    [0, 0, 0, 0],
    [107, 72, 68, 242],
    [0, 246, 237, 1],
    [111, 0, 188, 0],
    [251, 187, 0, 0],
    [84, 0, 27, 0],
    [70, 176, 0, 0],
    [9, 0, 240, 0],
    [0, 134, 199, 154],
    [223, 148, 0, 84],
    [0, 20, 59, 60],
    [117, 80, 52, 237],
    [45, 14, 14, 228],
    [0, 248, 194, 84],
];
/// The same from Adobe RGB (`adobe_rgb`) to the press on coated paper.
const ADOBE_COATED: [[u8; 4]; 14] = [
    [0, 0, 0, 0],
    [202, 178, 136, 249],
    [0, 239, 250, 0],
    [205, 0, 255, 0],
    [249, 186, 0, 0],
    [147, 0, 65, 0],
    [49, 174, 0, 0],
    [10, 0, 255, 0],
    [50, 201, 241, 93],
    [245, 175, 0, 65],
    [55, 75, 111, 2],
    [214, 181, 71, 238],
    [184, 158, 153, 132],
    [0, 252, 254, 37],
];

/// How far each ink is from Little CMS's at the most, and on average, of 255.
fn apart(made: &[[u8; 4]], little: &[[u8; 4]]) -> (u8, f64) {
    let all: Vec<u8> = made.iter().zip(little).flat_map(|(a, b)| (0..4).map(|n| a[n].abs_diff(b[n]))).collect();
    (*all.iter().max().unwrap(), all.iter().map(|of| f64::from(*of)).sum::<f64>() / all.len() as f64)
}

#[test]
fn the_colours_of_a_screen_are_made_inks_as_little_cms_makes_them() {
    for (name, little) in [("FOGRA39L_coated", COATED), ("IFRA26S_2004_newsprint", NEWSPRINT)] {
        let press = press(name);
        let made: Vec<[u8; 4]> = ASKED.iter().map(|rgb| press.of_screen(*rgb)).collect();
        let (most, mean) = apart(&made, &little);
        assert!(most <= 4 && mean <= 1.0, "{name}: {most}, {mean:.2}: {made:?}");
        // The same as the dots of a picture.
        let dots = press.dots(ASKED.as_flattened(), None);
        assert_eq!(dots, made.as_flattened(), "{name}");
    }
}

#[test]
fn white_is_no_ink_and_the_darks_of_a_screen_stay_apart() {
    let press = press("IFRA26S_2004_newsprint");
    assert_eq!(press.of_screen([255, 255, 255]), [0, 0, 0, 0]);
    // Newsprint prints nothing darker than a grey of a screen of about 100: all that is darker would else be one ink.
    let darks: Vec<[u8; 4]> = (0..=96).step_by(16).map(|grey| press.of_screen([grey, grey, grey])).collect();
    for pair in darks.windows(2) {
        assert_ne!(pair[0], pair[1], "{darks:?}");
    }
}

#[test]
fn a_picture_with_a_profile_of_its_own_is_made_inks_by_it() {
    let press = press("FOGRA39L_coated");
    let profile = adobe_rgb();
    let made = press.dots(ASKED.as_flattened(), Some(&profile));
    let made: Vec<[u8; 4]> = made.chunks(4).map(|of| of.try_into().unwrap()).collect();
    let (most, mean) = apart(&made, &ADOBE_COATED);
    assert!(most <= 4 && mean <= 1.0, "{most}, {mean:.2}: {made:?}");
    // The greens of Adobe RGB are further than the web's, and so are their inks.
    assert!(made[3][0] > COATED[3][0] + 30, "{:?}", made[3]);
    // Its way is made once, however many pictures have it; and what is not a profile of a screen is as the web's.
    press.dots(&[1, 2, 3], Some(&profile));
    press.dots(&[1, 2, 3], Some(b"no profile"));
    assert_eq!(press.dots(&[0, 255, 0], Some(b"no profile")), COATED[3]);
    assert_eq!(press.profiles_asked(), 2);
}

/// Every picture of a file, with what it says of itself.
fn pictures(pdf: &[u8]) -> Vec<(lopdf::Dictionary, Vec<u8>)> {
    let file = File::load_mem(pdf).unwrap();
    let mut all = Vec::new();
    for object in file.objects.values() {
        let Object::Stream(stream) = object else { continue };
        if stream.dict.get(b"Subtype").ok().and_then(|of| of.as_name().ok()) != Some(b"Image") {
            continue;
        }
        let jpeg = stream.dict.get(b"Filter").ok().and_then(|of| of.as_name().ok()) == Some(b"DCTDecode");
        let bytes = if jpeg { stream.content.clone() } else { stream.decompressed_content().unwrap() };
        all.push((stream.dict.clone(), bytes));
    }
    all
}

fn number(of: &lopdf::Dictionary, key: &[u8]) -> i64 {
    of.get(key).unwrap().as_i64().unwrap()
}

#[test]
fn every_picture_of_a_press_is_in_its_inks_and_in_the_file_once() {
    let (_folder, book) = colourful();
    let pdf = for_press(&book, &About::default(), &coated()).unwrap();
    let found = found(&pdf);
    // What the drawing has in it is drawn by krilla's own step, which is not of this.
    let screen: Vec<&String> = found.screen.iter().filter(|of| of.contains("a picture")).collect();
    assert!(screen.is_empty(), "{screen:#?}");
    let all = pictures(&pdf);
    // Six pictures with dots, and what shows through one of them; the drawing is drawn, and has none.
    let masks =
        all.iter().filter(|(of, _)| of.get(b"ColorSpace").ok().and_then(|of| of.as_name().ok()) == Some(b"DeviceGray"));
    assert_eq!((all.len(), masks.count()), (7, 1), "{:?}", all.iter().map(|(of, _)| of).collect::<Vec<_>>());

    // A JPEG in inks is in the file byte for byte.
    assert!(all.iter().any(|(_, bytes)| bytes == IN_INKS));
    // The other, of the colours of a screen, is written again in inks; and the same as a PNG is dots.
    let jpegs =
        all.iter().filter(|(of, _)| of.get(b"Filter").ok().and_then(|of| of.as_name().ok()) == Some(b"DCTDecode"));
    assert_eq!(jpegs.count(), 2);

    // The grey picture is black ink alone.
    let (_, grey) = all.iter().find(|(of, _)| number(of, b"Width") == 200 && number(of, b"Height") == 200).unwrap();
    assert_eq!(grey.len(), 200 * 200 * 4);
    assert!(grey.chunks(4).all(|dot| dot[..3] == [0, 0, 0]));
    assert!(grey.chunks(4).any(|dot| dot[3] > 200) && grey.chunks(4).any(|dot| dot[3] < 100));

    // What shows through a picture is kept as its mask.
    let (seen, _) = all
        .iter()
        .find(|(of, _)| number(of, b"Width") == 120 && number(of, b"Height") == 120 && of.get(b"SMask").is_ok())
        .unwrap();
    assert!(seen.get(b"SMask").is_ok());

    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(std::path::Path::new(&to).join("pictures-in-inks.pdf"), &pdf).unwrap();
        let screen = super::written(&book, &About::default()).unwrap();
        std::fs::write(std::path::Path::new(&to).join("pictures-for-a-screen.pdf"), screen).unwrap();
    }
}

/// The inks of each dot of a JPEG, read as whoever prints it reads them.
fn inks_of(jpeg: &[u8]) -> Vec<u8> {
    use zune_jpeg::zune_core::{bytestream::ZCursor, colorspace::ColorSpace, options::DecoderOptions};
    let read = |space: ColorSpace| {
        let options = DecoderOptions::default().jpeg_set_out_colorspace(space);
        zune_jpeg::JpegDecoder::new_with_options(ZCursor::new(jpeg), options).decode()
    };
    // Each by itself they are turned about: 255 is no ink.
    if let Ok(dots) = read(ColorSpace::CMYK) {
        return dots.into_iter().map(|of| 255 - of).collect();
    }
    // Else three of them are told as how light they are and how far from grey, as the colours of a screen are.
    let dots = read(ColorSpace::YCCK).unwrap();
    let each = dots.chunks(4).flat_map(|dot| {
        let [light, blue, red] = [f64::from(dot[0]), f64::from(dot[1]) - 128.0, f64::from(dot[2]) - 128.0];
        let inks = [light + 1.402 * red, light - 0.344_136 * blue - 0.714_136 * red, light + 1.772 * blue];
        let [cyan, magenta, yellow] = inks.map(|of| of.round().clamp(0.0, 255.0) as u8);
        [cyan, magenta, yellow, 255 - dot[3]]
    });
    each.collect()
}

/// A photograph in the inks of a press is a JPEG again, near to what its dots are and much smaller than they are.
#[test]
fn a_photograph_is_written_as_one_in_its_inks() {
    use typst::foundations::Bytes;
    use typst::visualize::{ExchangeFormat, RasterImage};
    let press = std::sync::Arc::new(press("FOGRA39L_coated"));
    // Grain, as a camera has, which is the same each time.
    let grain = |x: u32, y: u32| ((x * 7919 + y * 104_729) ^ (x * y * 31)) % 23;
    let of = |picture: image::DynamicImage| {
        let mut bytes = std::io::Cursor::new(Vec::new());
        picture.write_to(&mut bytes, image::ImageFormat::Jpeg).unwrap();
        let picture = RasterImage::plain(Bytes::new(bytes.into_inner()), ExchangeFormat::Jpg).unwrap();
        let read = Read::of(&picture, Some(&press));
        (read.color_channel().to_vec(), photograph_in_inks(&read).unwrap())
    };
    let (dots, jpeg) = of(image::RgbImage::from_fn(400, 300, |x, y| {
        let more = grain(x, y) as u8;
        image::Rgb([(x / 2) as u8 + more, (y / 2) as u8 + more, 120 + more])
    })
    .into());
    let made = inks_of(&jpeg);
    assert_eq!(made.len(), dots.len());
    let apart: u64 = made.iter().zip(&dots).map(|(a, b)| u64::from(a.abs_diff(*b))).sum();
    let mean = apart as f64 / dots.len() as f64;
    assert!(mean < 2.5, "{mean}");
    // Packed as dots are in a PDF.
    let mut packed = flate2::write::ZlibEncoder::new(Vec::new(), flate2::Compression::default());
    std::io::Write::write_all(&mut packed, &dots).unwrap();
    let packed = packed.finish().unwrap().len();
    assert!(jpeg.len() * 2 < packed, "{} against {packed}", jpeg.len());
    // Of a grey one, black ink alone.
    let (_, grey) =
        of(image::GrayImage::from_fn(200, 200, |x, y| image::Luma([((x + y) / 2 + grain(x, y)) as u8])).into());
    let grey = inks_of(&grey);
    assert!(grey.chunks(4).all(|dot| dot[..3] == [0, 0, 0]) && grey.chunks(4).any(|dot| dot[3] > 150));
}

#[test]
fn every_ground_of_a_press_that_shades_is_in_its_inks() {
    let styles = serde_json::json!({
        "heading-1": {"ground": "linear(90, #aa0000, #ffffff)"},
        "heading-2": {"ground": "round(#ffffff, #224488)"},
        "quote": {"ground": "linear(0, #0000ff, #ffff00 40%, #000000)"},
        "text": {"ground": "linear(45, cmyk(0, 100, 80, 10), cmyk(60, 0, 0, 0))"},
    });
    let blocks = vec![
        kind("heading-1", vec![text("Red to white")]),
        kind("heading-2", vec![text("White to blue, outwards")]),
        kind("quote", vec![text("Blue to yellow to black")]),
        para(vec![text("In inks already")]),
    ];
    let design = small(500.0, 600.0, styles);
    let book = Book::new(read_with_pictures(&of_blocks(blocks), &design, "chicago-author-date", None), design);
    let found = found(&for_press(&book, &About::default(), &coated()).unwrap());
    let screen: Vec<&String> = found.screen.iter().filter(|of| of.contains("a shading")).collect();
    assert!(screen.is_empty(), "{screen:#?}");
    assert!(found.shadings >= 4, "{found:?}");
}

/// What a reader prints of stops in inks at a place, mixing the two round it.
fn printed(stops: &[(f64, f64, [u8; 4])], at: f64) -> [f64; 4] {
    let after = stops.iter().position(|(of, _, _)| *of >= at).unwrap_or(stops.len() - 1).max(1);
    let ((from, _, a), (to, _, b)) = (stops[after - 1], stops[after]);
    let part = if to > from { (at - from) / (to - from) } else { 0.0 };
    [0, 1, 2, 3].map(|n| f64::from(a[n]) + (f64::from(b[n]) - f64::from(a[n])) * part)
}

/// How far, at the most, what is printed of a shading is from what a screen
/// mixes made inks, looked at in a thousand places; and how many stops it took.
fn furthest(press: &Press, rgb: &[[f64; 3]]) -> (f64, usize) {
    let last = (rgb.len() - 1) as f64;
    let stops: Vec<_> = rgb.iter().enumerate().map(|(n, of)| (*of, 1.0, n as f64 / last)).collect();
    let made = inked(&stops, press);
    let mut furthest: f64 = 0.0;
    for n in 0..=1000 {
        let at = f64::from(n) / 1000.0;
        let part = at * last;
        let (from, to) =
            (rgb[(part.floor() as usize).min(rgb.len() - 2)], rgb[(part.floor() as usize + 1).min(rgb.len() - 1)]);
        let within = part - part.floor().min(last - 1.0);
        let mixed = [0, 1, 2].map(|c| ((from[c] + (to[c] - from[c]) * within) * 255.0).round() as u8);
        let screen = press.of_screen(mixed);
        let printed = printed(&made, at);
        for c in 0..4 {
            furthest = furthest.max((printed[c] - f64::from(screen[c])).abs());
        }
    }
    (furthest, made.len())
}

#[test]
fn a_shading_in_inks_is_near_what_a_screen_mixes() {
    let press = press("FOGRA39L_coated");
    let shadings: [&[[f64; 3]]; 4] = [
        &[[0.667, 0.0, 0.0], [1.0, 1.0, 1.0]],
        &[[1.0, 1.0, 1.0], [0.133, 0.267, 0.533]],
        &[[0.0, 0.667, 0.4], [1.0, 0.8, 0.0]],
        &[[0.0, 0.0, 1.0], [1.0, 1.0, 0.0], [1.0, 0.0, 0.0]],
    ];
    for shading in shadings {
        let (furthest, stops) = furthest(&press, shading);
        eprintln!("{shading:?}: {stops} stops, at the most {furthest:.1} of 255 from the screen's");
        // What a screen mixes is itself made inks of colours of whole steps, which the profile's tables make uneven by a step or two.
        assert!(furthest <= f64::from(NEAR) + 3.0 && stops <= 40, "{shading:?}: {furthest}, {stops}");
    }
    // A shading of greys is black ink alone.
    let greys = inked(&[([0.0; 3], 1.0, 0.0), ([1.0; 3], 1.0, 1.0)], &press);
    assert!(greys.iter().all(|(_, _, inks)| inks[..3] == [0, 0, 0]), "{greys:?}");
}
