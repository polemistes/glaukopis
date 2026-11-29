use std::io::Cursor;

use image::{ImageFormat, Rgb, RgbImage};

use super::*;
use crate::library::figures::{Crop, dimensions, fixtures};

const RED: [u8; 3] = [200, 30, 30];
const BLUE: [u8; 3] = [30, 30, 200];
const GREEN: [u8; 3] = [30, 200, 30];

fn png(picture: &RgbImage) -> Vec<u8> {
    let mut out = Cursor::new(Vec::new());
    DynamicImage::ImageRgb8(picture.clone()).write_to(&mut out, ImageFormat::Png).unwrap();
    out.into_inner()
}

/// 200 by 100: red where x is under 80, green from 80 to 120, blue after: a double page with a fold at 0.4 and a strip of fold at either side.
fn double_page() -> Vec<u8> {
    png(&RgbImage::from_fn(200, 100, |x, _| {
        Rgb(if x < 80 {
            RED
        } else if x < 120 {
            GREEN
        } else {
            BLUE
        })
    }))
}

fn read(prepared: &Prepared) -> RgbImage {
    image::load_from_memory(&prepared.0).unwrap().to_rgb8()
}

fn size(prepared: &Prepared) -> (u32, u32) {
    let image = read(prepared);
    (image.width(), image.height())
}

#[test]
fn two_images_are_made_with_the_sizes_the_line_gives_the_left_first() {
    let [first, second] =
        split_in_two(&double_page(), &Edit::default(), &Split { at: 0.4, ..Split::default() }).unwrap();
    assert_eq!((size(&first), first.1, first.2), ((80, 100), "png", Some((80, 100))));
    assert_eq!((size(&second), second.1, second.2), ((120, 100), "png", Some((120, 100))));
    assert_eq!(read(&first).get_pixel(79, 50).0, RED);
    assert_eq!(read(&second).get_pixel(0, 50).0, GREEN);
    assert_eq!(read(&second).get_pixel(119, 50).0, BLUE);
}

#[test]
fn the_right_page_first_gives_the_right_half_first() {
    let split = Split { at: 0.4, left_first: false, cut: 0.0 };
    let [first, second] = split_in_two(&double_page(), &Edit::default(), &split).unwrap();
    assert_eq!(size(&first), (120, 100));
    assert_eq!(size(&second), (80, 100));
    assert_eq!(read(&first).get_pixel(119, 0).0, BLUE);
    assert_eq!(read(&second).get_pixel(0, 0).0, RED);
}

#[test]
fn a_strip_is_cut_away_on_each_side_of_the_line() {
    // 5 per cent of 200 is ten dots, off each side of the line at 100.
    let split = Split { at: 0.5, left_first: true, cut: 0.05 };
    let [left, right] = split_in_two(&double_page(), &Edit::default(), &split).unwrap();
    assert_eq!((size(&left), size(&right)), ((90, 100), (90, 100)));
    // The right half begins at 110 of the whole, the left ends at 90.
    assert_eq!(read(&left).get_pixel(89, 0).0, GREEN);
    assert_eq!(read(&right).get_pixel(0, 0).0, GREEN);
    assert_eq!(read(&right).get_pixel(10, 0).0, BLUE);
    // And with the right page first they are the same two, the other way round.
    let [first, second] =
        split_in_two(&double_page(), &Edit::default(), &Split { left_first: false, ..split }).unwrap();
    assert_eq!(read(&first), read(&right));
    assert_eq!(read(&second), read(&left));
}

#[test]
fn the_line_is_in_the_frame_after_the_turns_and_the_flips() {
    // A page on its side: 100 wide and 200 high, red above the middle and blue under it.
    let sideways = png(&RgbImage::from_fn(100, 200, |_, y| Rgb(if y < 100 { RED } else { BLUE })));
    // Turned a quarter to the right, the top is at the right: blue at the left, red at the right.
    let turned = Edit { turns: 1, ..Edit::default() };
    let [first, second] = split_in_two(&sideways, &turned, &Split::default()).unwrap();
    assert_eq!((size(&first), size(&second)), ((100, 100), (100, 100)));
    assert_eq!(read(&first).get_pixel(50, 50).0, BLUE);
    assert_eq!(read(&second).get_pixel(50, 50).0, RED);
    // Flipped sideways as well, the red is at the left.
    let flipped = Edit { turns: 1, flip_x: true, ..Edit::default() };
    let [first, second] = split_in_two(&sideways, &flipped, &Split::default()).unwrap();
    assert_eq!(read(&first).get_pixel(50, 50).0, RED);
    assert_eq!(read(&second).get_pixel(50, 50).0, BLUE);
    // Without the turn the frame is the image as it lies: split down the middle it is tall and thin.
    let [left, _] = split_in_two(&sideways, &Edit::default(), &Split::default()).unwrap();
    assert_eq!(size(&left), (50, 200));
}

#[test]
fn a_crop_is_made_before_the_line_is_drawn_in_what_is_left() {
    // The middle half of the width, from 50 to 150, split at its middle: 50 and 50, the one red then green, the other green then blue.
    let crop = Edit { crop: Some(Crop { x: 0.25, y: 0.0, width: 0.5, height: 1.0 }), ..Edit::default() };
    let [left, right] = split_in_two(&double_page(), &crop, &Split::default()).unwrap();
    assert_eq!((size(&left), size(&right)), ((50, 100), (50, 100)));
    assert_eq!(read(&left).get_pixel(0, 0).0, RED);
    assert_eq!(read(&left).get_pixel(49, 0).0, GREEN);
    assert_eq!(read(&right).get_pixel(0, 0).0, GREEN);
    assert_eq!(read(&right).get_pixel(49, 0).0, BLUE);
}

#[test]
fn the_other_settings_of_the_edit_apply_to_both_halves() {
    let darker = Edit { brightness: 50, ..Edit::default() };
    let [left, right] = split_in_two(&double_page(), &darker, &Split { at: 0.4, ..Split::default() }).unwrap();
    // Red 200 at half the brightness is 100 and blue likewise; both halves have it.
    assert_eq!(read(&left).get_pixel(10, 10).0, [100, 15, 15]);
    assert_eq!(read(&right).get_pixel(110, 10).0, [15, 15, 100]);
}

#[test]
fn a_line_at_the_edge_or_a_strip_too_wide_leaves_a_column_to_each() {
    let page = double_page();
    for split in [
        Split { at: 0.0, ..Split::default() },
        Split { at: 1.0, ..Split::default() },
        Split { at: -3.0, ..Split::default() },
        Split { at: 7.0, ..Split::default() },
        Split { at: f64::NAN, cut: f64::NAN, ..Split::default() },
        Split { at: 0.02, cut: 0.5, ..Split::default() },
        Split { at: 0.98, cut: 0.5, ..Split::default() },
    ] {
        let [first, second] = split_in_two(&page, &Edit::default(), &split).unwrap();
        let (a, b) = (size(&first), size(&second));
        assert!(a.0 >= 1 && b.0 >= 1 && a.0 + b.0 <= 200, "{split:?}: {a:?} {b:?}");
    }
    // Not a number is the middle with nothing cut.
    let nothing = Split { at: f64::NAN, cut: f64::NAN, ..Split::default() };
    let [first, second] = split_in_two(&page, &Edit::default(), &nothing).unwrap();
    assert_eq!((size(&first).0, size(&second).0), (100, 100));
    // At the edge the two are one column and a hundred and ninety-nine.
    let [first, second] = split_in_two(&page, &Edit::default(), &Split { at: 0.0, ..Split::default() }).unwrap();
    assert_eq!((size(&first).0, size(&second).0), (1, 199));
}

#[test]
fn what_is_too_narrow_or_no_picture_is_refused() {
    let one = png(&RgbImage::from_pixel(1, 5, Rgb(RED)));
    assert_eq!(split_in_two(&one, &Edit::default(), &Split::default()).unwrap_err().kind(), "invalid");
    assert_eq!(split_in_two(b"not a picture", &Edit::default(), &Split::default()).unwrap_err().kind(), "invalid");
    let drawing = fixtures::SVG.as_bytes();
    assert_eq!(split_in_two(drawing, &Edit::default(), &Split::default()).unwrap_err().kind(), "invalid");
}

#[test]
fn a_jpeg_is_split_into_jpegs_and_the_rest_into_pngs() {
    let picture = DynamicImage::ImageRgb8(RgbImage::from_fn(200, 100, |x, _| Rgb(if x < 100 { RED } else { BLUE })));
    let mut jpeg = Cursor::new(Vec::new());
    picture.write_to(&mut jpeg, ImageFormat::Jpeg).unwrap();
    let [first, second] = split_in_two(jpeg.get_ref(), &Edit::default(), &Split::default()).unwrap();
    assert_eq!((first.1, second.1), ("jpg", "jpg"));
    assert_eq!(dimensions(&first.0, ImageFormat::Jpeg), Some((100, 100)));
    let mut gif = Cursor::new(Vec::new());
    picture.write_to(&mut gif, ImageFormat::Gif).unwrap();
    let [first, _] = split_in_two(gif.get_ref(), &Edit::default(), &Split::default()).unwrap();
    assert_eq!(first.1, "png");
}

#[test]
fn the_halves_of_a_picture_are_cut_where_the_line_is() {
    let picture = DynamicImage::ImageRgb8(RgbImage::from_pixel(10, 4, Rgb(RED)));
    let (left, right) = halves(&picture, &Split { at: 0.3, left_first: true, cut: 0.1 }).unwrap();
    assert_eq!((left.width(), right.width()), (2, 6));
}

#[test]
fn the_slight_turn_comes_before_the_line_and_the_halves_keep_the_size_of_the_frame() {
    let straightened = Edit { angle: -35, ..Edit::default() };
    let split = Split { at: 0.4, ..Split::default() };
    let [first, second] = split_in_two(&double_page(), &straightened, &split).unwrap();
    // The image keeps its size when it is turned, so the line cuts it where it would have.
    assert_eq!((size(&first), size(&second)), ((80, 100), (120, 100)));
    // The halves are those of the image turned, with the corners it uncovers in the colour of its border.
    let turned = crate::library::figures::rotate::rotated(image::load_from_memory(&double_page()).unwrap(), -35);
    let (left, right) = halves(&turned, &split).unwrap();
    assert_eq!(read(&first), left.to_rgb8());
    assert_eq!(read(&second), right.to_rgb8());
    assert_ne!(read(&first), read(&split_in_two(&double_page(), &Edit::default(), &split).unwrap()[0]), "it is turned");
}

#[test]
fn the_slight_turn_comes_before_the_crop_and_the_crop_is_of_the_frame_it_keeps() {
    use crate::library::figures::rotate::rotated;
    let turned =
        Edit { turns: 1, angle: 25, crop: Some(Crop { x: 0.25, y: 0.25, width: 0.5, height: 0.5 }), ..Edit::default() };
    let made = apply(image::load_from_memory(&double_page()).unwrap(), &turned);
    // The frame after the quarter turn is 100 by 200, turned a little and cropped from its middle.
    assert_eq!((made.width(), made.height()), (50, 100));
    let by_hand = rotated(image::load_from_memory(&double_page()).unwrap().rotate90(), 25).crop_imm(25, 50, 50, 100);
    assert_eq!(made.to_rgb8(), by_hand.to_rgb8());
    // And a crop with a split after it, in the frame the crop made.
    let [first, second] = split_in_two(&double_page(), &turned, &Split::default()).unwrap();
    assert_eq!((size(&first), size(&second)), ((25, 100), (25, 100)));
    assert!(!turned.is_nothing());
    assert!(!Edit { angle: 1, ..Edit::default() }.is_nothing());
    assert!(Edit { angle: 0, ..Edit::default() }.is_nothing());
}

#[test]
fn an_edit_of_the_angle_alone_is_kept_as_an_image_of_the_same_size() {
    let made = crate::library::figures::edited(&double_page(), &Edit { angle: 12, ..Edit::default() }).unwrap();
    assert_eq!((size(&made), made.1), ((200, 100), "png"));
}
