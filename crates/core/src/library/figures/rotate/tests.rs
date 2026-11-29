//! A picture turned by a small angle: what stays, what is filled in and which way it goes.

use image::{DynamicImage, GrayImage, ImageBuffer, Luma, Rgb, RgbImage, Rgba, RgbaImage};

use super::*;

/// A smooth picture inside a plain border: the border ring is `paper`, the inside runs from dark to light.
fn smooth(width: u32, height: u32, paper: [u8; 3]) -> RgbImage {
    RgbImage::from_fn(width, height, |x, y| {
        if x == 0 || y == 0 || x == width - 1 || y == height - 1 {
            Rgb(paper)
        } else {
            let (u, v) = (x as f64 / f64::from(width), y as f64 / f64::from(height));
            Rgb([(40.0 + 160.0 * u) as u8, (40.0 + 160.0 * v) as u8, (80.0 + 60.0 * (u + v)) as u8])
        }
    })
}

#[test]
fn an_angle_of_nothing_gives_the_picture_as_it_is() {
    let picture = DynamicImage::ImageRgb8(smooth(40, 30, [250, 250, 250]));
    assert_eq!(rotated(picture.clone(), 0), picture);
    // And so does a picture with nothing in it.
    assert_eq!(rotated(DynamicImage::new_rgb8(0, 5), 20).width(), 0);
}

#[test]
fn the_picture_keeps_its_size_and_the_kind_of_pixel_it_had() {
    let grey = DynamicImage::ImageLuma8(GrayImage::from_pixel(50, 30, Luma([200])));
    let turned = rotated(grey, 35);
    assert!(matches!(turned, DynamicImage::ImageLuma8(_)), "grey stays grey");
    assert_eq!((turned.width(), turned.height()), (50, 30));
    let rgba = rotated(DynamicImage::ImageRgba8(RgbaImage::from_pixel(31, 47, Rgba([1, 2, 3, 4]))), -100);
    assert!(matches!(rgba, DynamicImage::ImageRgba8(_)));
    assert_eq!((rgba.width(), rgba.height()), (31, 47));
    // What has more than eight bits is made of eight, and keeps its alpha where it had one.
    let deep = DynamicImage::ImageRgb16(ImageBuffer::from_pixel(20, 10, Rgb([65535, 0, 32768])));
    let turned = rotated(deep, 10);
    assert!(matches!(turned, DynamicImage::ImageRgb8(_)));
    let see_through = DynamicImage::ImageRgba32F(ImageBuffer::from_pixel(8, 8, Rgba([1.0, 0.0, 0.0, 0.5])));
    assert!(matches!(rotated(see_through, 10), DynamicImage::ImageRgba8(_)));
}

#[test]
fn what_lies_to_the_right_goes_down_for_a_positive_angle_as_a_turn_clockwise_on_the_screen() {
    // A bright spot to the right of the middle, on a dark ground with a dark border.
    let mut picture = RgbImage::from_pixel(201, 201, Rgb([0, 0, 0]));
    for dy in 0..3 {
        for dx in 0..3 {
            picture.put_pixel(150 + dx, 100 + dy, Rgb([255, 255, 255]));
        }
    }
    let turned = rotated(DynamicImage::ImageRgb8(picture), 100).to_rgb8();
    let (mut sum_x, mut sum_y, mut weight) = (0.0, 0.0, 0.0);
    for (x, y, p) in turned.enumerate_pixels() {
        let w = f64::from(p.0[0]);
        sum_x += w * f64::from(x);
        sum_y += w * f64::from(y);
        weight += w;
    }
    let (x, y) = (sum_x / weight, sum_y / weight);
    // 51 dots from the middle, turned by ten degrees: 50.2 across and 8.9 down.
    assert!((x - (100.0 + 51.0 * 10f64.to_radians().cos())).abs() < 0.3, "x {x}");
    assert!((y - (101.0 + 51.0 * 10f64.to_radians().sin())).abs() < 0.3, "y {y}");
    assert!(y > 105.0, "down, not up");
}

#[test]
fn the_corners_it_uncovers_have_the_colour_of_the_border() {
    let paper = [233, 224, 190];
    let turned = rotated(DynamicImage::ImageRgb8(smooth(120, 80, paper)), 60).to_rgb8();
    for (x, y) in [(0, 0), (119, 0), (0, 79), (119, 79), (3, 1), (116, 78)] {
        assert_eq!(turned.get_pixel(x, y).0, paper, "the corner at {x}, {y}");
    }
    // The middle is the picture, not the paper.
    assert_ne!(turned.get_pixel(60, 40).0, paper);
}

#[test]
fn a_few_dark_dots_on_the_border_do_not_change_the_colour_it_is_filled_with() {
    let mut picture = smooth(100, 100, [220, 220, 220]);
    for x in 0..30 {
        picture.put_pixel(x, 0, Rgb([0, 0, 0]));
    }
    let turned = rotated(DynamicImage::ImageRgb8(picture), -30).to_rgb8();
    assert_eq!(turned.get_pixel(99, 0).0, [220, 220, 220], "the median is the paper");
    assert_eq!(turned.get_pixel(0, 99).0, [220, 220, 220]);
}

#[test]
fn a_picture_that_is_see_through_at_its_border_is_see_through_in_its_corners() {
    // Transparent all round, a solid disc in the middle.
    let see_through = RgbaImage::from_fn(100, 100, |x, y| {
        let (dx, dy) = (f64::from(x) - 49.5, f64::from(y) - 49.5);
        if dx * dx + dy * dy < 30.0 * 30.0 { Rgba([200, 0, 0, 255]) } else { Rgba([0, 0, 0, 0]) }
    });
    let turned = rotated(DynamicImage::ImageRgba8(see_through), 80).to_rgba8();
    for (x, y) in [(0, 0), (99, 0), (0, 99), (99, 99)] {
        assert_eq!(turned.get_pixel(x, y).0[3], 0, "the corner at {x}, {y}");
    }
    assert_eq!(turned.get_pixel(50, 50).0, [200, 0, 0, 255]);
    // An opaque picture that has a channel of alpha is opaque in its corners as well.
    let solid = RgbaImage::from_pixel(60, 40, Rgba([240, 240, 230, 255]));
    let turned = rotated(DynamicImage::ImageRgba8(solid), 50).to_rgba8();
    assert!(turned.pixels().all(|p| p.0 == [240, 240, 230, 255]));
}

#[test]
fn a_turn_and_the_same_turn_back_leave_the_middle_close_to_what_it_was() {
    let picture = DynamicImage::ImageRgb8(smooth(200, 140, [250, 250, 250]));
    let back = rotated(rotated(picture.clone(), 37), -37);
    let (before, after) = (picture.to_rgb8(), back.to_rgb8());
    let (mut worst, mut sum, mut n) = (0u8, 0u64, 0u64);
    for y in 30..110 {
        for x in 30..170 {
            for c in 0..3 {
                let d = before.get_pixel(x, y).0[c].abs_diff(after.get_pixel(x, y).0[c]);
                worst = worst.max(d);
                sum += u64::from(d);
                n += 1;
            }
        }
    }
    assert!(worst <= 4, "no point in the middle is off by more than four of 255: {worst}");
    assert!(sum as f64 / n as f64 <= 1.0, "the mean is within one: {}", sum as f64 / n as f64);
}

#[test]
fn a_turn_of_ten_degrees_is_worked_out_for_a_large_picture_quickly() {
    let picture =
        DynamicImage::ImageRgb8(RgbImage::from_fn(4000, 3000, |x, y| Rgb([(x % 251) as u8, (y % 241) as u8, 128])));
    let started = std::time::Instant::now();
    let turned = rotated(picture, -100);
    let took = started.elapsed();
    println!("a turn of 4000 by 3000 took {took:?}");
    assert_eq!((turned.width(), turned.height()), (4000, 3000));
    assert!(took.as_secs_f64() < 10.0, "{took:?}");
}
