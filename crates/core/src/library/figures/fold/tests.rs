//! Double pages drawn here, as a scanner might see them: paper, lines of
//! something like text in blocks, and where the fold is, either a white
//! gutter or the shadow of the spine.

use image::{DynamicImage, GrayImage, Luma};

use super::*;

/// What draws a page: where the blocks of text stand, as fractions of the width, and the shadow of the fold.
pub(crate) struct Pages {
    pub(crate) width: u32,
    pub(crate) height: u32,
    /// The blocks of text, from and to, as fractions of the width.
    blocks: Vec<(f64, f64)>,
    /// The shadow of a fold: where, how wide it is on each side, and how much of the paper's brightness it takes.
    shadow: Option<(f64, f64, f64)>,
    pub(crate) seed: u32,
}

impl Pages {
    pub(crate) fn new(blocks: &[(f64, f64)]) -> Pages {
        Pages { width: 1200, height: 800, blocks: blocks.to_vec(), shadow: None, seed: 7 }
    }

    pub(crate) fn shadow(mut self, at: f64, half: f64, depth: f64) -> Pages {
        self.shadow = Some((at, half, depth));
        self
    }

    /// The picture: paper, lines of ink in the blocks (words of two to six dots, spaces between), a little noise.
    pub(crate) fn draw(&self) -> GrayImage {
        let mut seed = self.seed;
        let mut next = move |most: u32| {
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            (seed >> 16) % most
        };
        let (w, h) = (self.width, self.height);
        let mut picture = GrayImage::from_fn(w, h, |_, _| Luma([236]));
        for &(from, to) in &self.blocks {
            let (left, right) = ((from * f64::from(w)) as u32, (to * f64::from(w)) as u32);
            let mut y = (f64::from(h) * 0.1) as u32;
            while y + 9 < (f64::from(h) * 0.9) as u32 {
                let mut x = left;
                while x < right {
                    let word = 2 + next(5);
                    let ink = 30 + next(40) as u8;
                    for dx in 0..word.min(right - x) {
                        for dy in 0..9 {
                            picture.put_pixel(x + dx, y + dy, Luma([ink]));
                        }
                    }
                    x += word + 2 + next(4);
                }
                y += 18;
            }
        }
        if let Some((at, half, depth)) = self.shadow {
            let centre = at * f64::from(w);
            let reach = half * f64::from(w);
            for x in 0..w {
                let d = (f64::from(x) - centre) / reach;
                let dim = 1.0 - depth * (-d * d).exp();
                for y in 0..h {
                    let v = f64::from(picture.get_pixel(x, y).0[0]) * dim;
                    picture.put_pixel(x, y, Luma([v as u8]));
                }
            }
        }
        for pixel in picture.pixels_mut() {
            let noise = next(7) as i32 - 3;
            pixel.0[0] = (i32::from(pixel.0[0]) + noise).clamp(0, 255) as u8;
        }
        picture
    }
}

fn shown(name: &str, fold: Fold) -> Fold {
    println!("{name}: at {:.3}, confidence {:.2}, sure {}", fold.at, fold.confidence, fold.sure);
    fold
}

#[test]
fn a_white_gutter_between_two_pages_of_text() {
    let fold = shown("white gutter", find_in(&Pages::new(&[(0.08, 0.45), (0.55, 0.92)]).draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.5).abs() < 0.01, "{fold:?}");
    assert!(fold.confidence > 0.8);
}

#[test]
fn a_white_gutter_off_the_middle() {
    // The pages have unequal margins: the fold is where the gutter is, at 0.46.
    let fold = shown("off centre", find_in(&Pages::new(&[(0.05, 0.41), (0.51, 0.95)]).draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.46).abs() < 0.01, "{fold:?}");
}

#[test]
fn a_narrow_white_gutter() {
    let fold = shown("narrow gutter", find_in(&Pages::new(&[(0.06, 0.48), (0.52, 0.94)]).draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.5).abs() < 0.015, "{fold:?}");
}

#[test]
fn the_shadow_of_the_fold_where_the_text_runs_up_to_it() {
    let pages = Pages::new(&[(0.06, 0.485), (0.515, 0.94)]).shadow(0.5, 0.03, 0.45);
    let fold = shown("dark gutter", find_in(&pages.draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.5).abs() < 0.01, "{fold:?}");
}

#[test]
fn the_shadow_of_a_fold_off_the_middle() {
    let pages = Pages::new(&[(0.04, 0.445), (0.475, 0.96)]).shadow(0.46, 0.025, 0.4);
    let fold = shown("dark off centre", find_in(&pages.draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.46).abs() < 0.01, "{fold:?}");
}

#[test]
fn a_light_shadow_over_text_is_still_a_fold() {
    let pages = Pages::new(&[(0.06, 0.49), (0.51, 0.94)]).shadow(0.5, 0.03, 0.2);
    let fold = shown("light shadow", find_in(&pages.draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.5).abs() < 0.015, "{fold:?}");
}

#[test]
fn a_shadow_between_white_margins_is_found_where_it_is() {
    // Margins on both sides of the shadow, as a well-set book has: the middle of all of it is the fold.
    let pages = Pages::new(&[(0.06, 0.43), (0.57, 0.94)]).shadow(0.5, 0.025, 0.35);
    let fold = shown("margins and shadow", find_in(&pages.draw()));
    assert!(fold.sure);
    assert!((fold.at - 0.5).abs() < 0.01, "{fold:?}");
}

#[test]
fn a_single_page_is_not_sure_of_a_fold_and_the_fold_stands_in_the_middle() {
    for blocks in [[(0.1, 0.9)], [(0.2, 0.8)]] {
        let fold = shown("single page", find_in(&Pages::new(&blocks).draw()));
        assert!(!fold.sure, "{fold:?}");
        assert_eq!(fold.at, 0.5);
        assert!(fold.confidence < SURE);
    }
}

#[test]
fn a_single_tall_page_is_not_sure() {
    let mut page = Pages::new(&[(0.12, 0.88)]);
    page.width = 600;
    page.height = 900;
    let fold = shown("tall page", find_in(&page.draw()));
    assert!(!fold.sure, "{fold:?}");
    assert_eq!(fold.at, 0.5);
}

#[test]
fn noise_and_blank_paper_are_not_sure() {
    let mut seed = 99u32;
    let noise = GrayImage::from_fn(900, 600, |_, _| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        Luma([(seed >> 24) as u8])
    });
    let fold = shown("noise", find_in(&noise));
    assert!(!fold.sure, "{fold:?}");
    assert_eq!(fold.at, 0.5);
    let blank = GrayImage::from_pixel(900, 600, Luma([240]));
    let fold = shown("blank", find_in(&blank));
    assert!(!fold.sure, "{fold:?}");
    assert_eq!(fold.at, 0.5);
}

#[test]
fn an_image_too_small_to_look_through_is_not_sure() {
    let fold = find_in(&GrayImage::from_pixel(20, 10, Luma([200])));
    assert!(!fold.sure);
    assert_eq!(fold.at, 0.5);
}

#[test]
fn a_large_colour_picture_is_made_small_and_found_the_same() {
    let drawn = Pages { width: 3600, height: 2400, ..Pages::new(&[(0.08, 0.45), (0.55, 0.92)]) };
    let colour = DynamicImage::ImageLuma8(drawn.draw()).to_rgb8();
    let fold = shown("large", find(&DynamicImage::ImageRgb8(colour)));
    assert!(fold.sure);
    assert!((fold.at - 0.5).abs() < 0.01, "{fold:?}");
}

#[test]
fn the_fold_is_found_as_far_to_the_side_as_the_middle_third_goes() {
    let near_left = shown("left of third", find_in(&Pages::new(&[(0.04, 0.33), (0.39, 0.96)]).draw()));
    assert!(near_left.sure);
    assert!((near_left.at - 0.36).abs() < 0.02, "{near_left:?}");
    let near_right = shown("right of third", find_in(&Pages::new(&[(0.04, 0.61), (0.67, 0.96)]).draw()));
    assert!(near_right.sure);
    assert!((near_right.at - 0.64).abs() < 0.02, "{near_right:?}");
}

#[test]
fn the_fold_is_looked_for_in_the_frame_the_edit_turns_the_image_into() {
    // A double page scanned lying on its side: 800 wide and 1200 high, the fold across the middle.
    let upright = DynamicImage::ImageLuma8(Pages::new(&[(0.45, 0.92), (0.05, 0.4)]).draw());
    let lying = upright.rotate270();
    let mut bytes = std::io::Cursor::new(Vec::new());
    lying.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
    let turned = Edit { turns: 1, ..Edit::default() };
    let fold = shown("turned", find_edited(bytes.get_ref(), &turned).unwrap());
    assert!(fold.sure, "{fold:?}");
    assert!((fold.at - 0.425).abs() < 0.01, "{fold:?}");
    // A drawing has no pixels to look through.
    assert!(find_edited(crate::library::figures::fixtures::SVG.as_bytes(), &Edit::default()).is_err());
}

#[test]
fn the_fold_of_a_crooked_page_is_looked_for_in_the_image_straightened_by_the_edit() {
    use crate::library::figures::skew::tests::Lines;
    // A double page lying two degrees clockwise: its gutter leans, and is upright once the edit has turned the page back.
    let page = Lines::new(&[(0.06, 0.45), (0.55, 0.94)]).size(600, 400).pitch(12.0, 6.0);
    let mut png = std::io::Cursor::new(Vec::new());
    DynamicImage::ImageLuma8(page.drawn_turned(2.0)).write_to(&mut png, image::ImageFormat::Png).unwrap();
    let straightened = find_edited(png.get_ref(), &Edit { angle: -20, ..Edit::default() }).unwrap();
    assert!(straightened.sure && (straightened.at - 0.5).abs() < 0.03, "{straightened:?}");
    // The same by a picture and an angle, as the batch looks.
    let picture = image::load_from_memory(png.get_ref()).unwrap();
    assert_eq!(find_straightened(&picture, -20), straightened);
    assert_eq!(find_straightened(&picture, 0), find(&picture));
}
