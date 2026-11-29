//! Pages drawn here with lines of something like text, and turned by an
//! angle: the angle that straightens them is found to within two tenths of
//! a degree, and where there are no lines of text none is.

use image::{DynamicImage, GrayImage, Luma};

use super::*;

/// What draws a page: the columns of text across it as fractions of the width, how far apart the lines are and how thick.
pub(crate) struct Lines {
    pub(crate) width: u32,
    pub(crate) height: u32,
    columns: Vec<(f64, f64)>,
    pitch: f64,
    thick: f64,
    /// A dark frame of this many dots round the picture, where a scanner shows the edge of its glass.
    frame: u32,
}

impl Lines {
    pub(crate) fn new(columns: &[(f64, f64)]) -> Lines {
        Lines { width: 1000, height: 700, columns: columns.to_vec(), pitch: 16.0, thick: 8.0, frame: 0 }
    }

    pub(crate) fn pitch(mut self, pitch: f64, thick: f64) -> Lines {
        (self.pitch, self.thick) = (pitch, thick);
        self
    }

    pub(crate) fn size(mut self, width: u32, height: u32) -> Lines {
        (self.width, self.height) = (width, height);
        self
    }

    fn framed(mut self, dots: u32) -> Lines {
        self.frame = dots;
        self
    }

    /// Whether the page is inked at a point of the page itself: lines in
    /// columns, words of six dots with gaps, each word a dot higher or lower
    /// than its line or on it, as printing and a scanner have it.
    fn inked(&self, x: f64, y: f64) -> bool {
        let (w, h) = (f64::from(self.width), f64::from(self.height));
        if y < 0.08 * h || y > 0.92 * h || !self.columns.iter().any(|&(a, b)| x >= a * w && x < b * w) {
            return false;
        }
        let line = (y / self.pitch).floor();
        // A word is a cell of six dots that is inked or left, by a number made of its place.
        let cell = (x / 6.0).floor() as i64;
        let mut seed = (cell as u32).wrapping_mul(2_654_435_761) ^ (line as u32).wrapping_mul(40_503);
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let jitter = f64::from((seed >> 20) % 3) - 1.0;
        let along = y - jitter - line * self.pitch;
        (0.0..self.thick).contains(&along) && !(seed >> 16).is_multiple_of(7)
    }

    /// The page turned clockwise by `degrees`, as a scanner would have it laid askew: paper, ink, a little noise.
    pub(crate) fn drawn_turned(&self, degrees: f64) -> GrayImage {
        let (w, h) = (self.width, self.height);
        let (sin, cos) = degrees.to_radians().sin_cos();
        let (cx, cy) = (f64::from(w) / 2.0, f64::from(h) / 2.0);
        let mut seed = 99u32;
        GrayImage::from_fn(w, h, |x, y| {
            let (dx, dy) = (f64::from(x) + 0.5 - cx, f64::from(y) + 0.5 - cy);
            // Where on the page this point of the picture lies: turned the other way.
            let (px, py) = (cx + dx * cos + dy * sin, cy - dx * sin + dy * cos);
            seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
            let noise = ((seed >> 16) % 7) as i32 - 3;
            let edge = x < self.frame || y < self.frame || x >= w - self.frame || y >= h - self.frame;
            let base = if edge {
                20
            } else if self.inked(px, py) {
                45
            } else {
                232
            };
            Luma([(base + noise).clamp(0, 255) as u8])
        })
    }
}

fn found(name: &str, grey: &GrayImage) -> Skew {
    let ratio = best_angle(grey).map(|b| b.1);
    let skew = find_in(grey);
    println!(
        "{name}: angle {:+.1}, confidence {:.2}, sure {}, ratio {ratio:?}",
        f64::from(skew.angle) / 10.0,
        skew.confidence,
        skew.sure
    );
    skew
}

#[test]
fn a_page_of_lines_turned_by_an_angle_is_straightened_by_the_angle_the_other_way_to_within_two_tenths() {
    let page = Lines::new(&[(0.1, 0.9)]);
    for degrees in [-9.7, -7.0, -3.2, -0.6, 0.0, 0.4, 1.5, 3.0, 5.4, 7.0, 9.9] {
        let skew = found(&format!("turned by {degrees:+.1}"), &page.drawn_turned(degrees));
        assert!(skew.sure, "turned by {degrees}: {skew:?}");
        let error = (f64::from(skew.angle) / 10.0 + degrees).abs();
        assert!(
            error <= 0.2 + 1e-9,
            "turned by {degrees}, found {:+.1}: off by {error:.1}",
            f64::from(skew.angle) / 10.0
        );
    }
}

#[test]
fn lines_close_together_and_a_page_of_two_columns_are_found_too() {
    // Small type: eleven dots from line to line and five thick.
    let small = Lines::new(&[(0.1, 0.9)]).pitch(11.0, 5.0);
    for degrees in [-4.1, 2.3] {
        let skew = found(&format!("small type, turned by {degrees:+.1}"), &small.drawn_turned(degrees));
        assert!(skew.sure && (f64::from(skew.angle) / 10.0 + degrees).abs() <= 0.2 + 1e-9, "{degrees}: {skew:?}");
    }
    // A double page, a column on each leaf with the gutter between, turned by two degrees.
    let double = Lines::new(&[(0.06, 0.45), (0.55, 0.94)]);
    let skew = found("a double page, turned by +2.0", &double.drawn_turned(2.0));
    assert!(skew.sure && (f64::from(skew.angle) / 10.0 + 2.0).abs() <= 0.2 + 1e-9, "{skew:?}");
    // A narrow page of a tall shape.
    let tall = Lines::new(&[(0.12, 0.88)]).size(600, 900);
    let skew = found("a tall page, turned by -1.8", &tall.drawn_turned(-1.8));
    assert!(skew.sure && (f64::from(skew.angle) / 10.0 - 1.8).abs() <= 0.2 + 1e-9, "{skew:?}");
}

#[test]
fn the_edge_of_the_scanner_does_not_pull_the_angle_to_nothing() {
    let page = Lines::new(&[(0.1, 0.9)]).framed(12);
    let skew = found("framed, turned by +2.5", &page.drawn_turned(2.5));
    assert!(skew.sure && (f64::from(skew.angle) / 10.0 + 2.5).abs() <= 0.2 + 1e-9, "{skew:?}");
}

#[test]
fn where_there_are_no_lines_of_text_no_angle_is_found() {
    // Blank paper, with the little noise a scan has.
    let blank = Lines::new(&[]).drawn_turned(0.0);
    let skew = found("blank paper", &blank);
    assert!(!skew.sure && skew.angle == 0, "{skew:?}");
    // Pure noise, as grain: any light and dark with no order.
    let mut seed = 5u32;
    let noise = GrayImage::from_fn(1000, 700, |_, _| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        Luma([(seed >> 24) as u8])
    });
    let skew = found("noise", &noise);
    assert!(!skew.sure && skew.angle == 0, "{skew:?}");
    // Specks of dust on paper, an eighth of a per cent of the dots.
    let mut seed = 11u32;
    let dust = GrayImage::from_fn(1000, 700, |_, _| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        Luma([if (seed >> 16).is_multiple_of(40) { 30 } else { 230 }])
    });
    let skew = found("dust", &dust);
    assert!(!skew.sure && skew.angle == 0, "{skew:?}");
    // A photograph: a smooth light ground with a large dark soft shape in it, and a gradient.
    let photograph = GrayImage::from_fn(1000, 700, |x, y| {
        let (dx, dy) = (f64::from(x) - 420.0, f64::from(y) - 300.0);
        let blob = (-(dx * dx / 40_000.0 + dy * dy / 20_000.0)).exp();
        Luma([(220.0 - 150.0 * blob - f64::from(x) / 20.0) as u8])
    });
    let skew = found("a photograph", &photograph);
    assert!(!skew.sure && skew.angle == 0, "{skew:?}");
    // Too small to look through.
    assert!(!find_in(&GrayImage::from_pixel(30, 30, Luma([128]))).sure);
}

#[test]
fn lines_lying_beyond_what_is_looked_for_are_not_taken_for_certain() {
    // Fifteen degrees, which a turn of ten cannot straighten: the best is at the edge and counts half.
    let skew = found("turned by +15", &Lines::new(&[(0.1, 0.9)]).drawn_turned(15.0));
    assert!(skew.angle == 0 || skew.angle.abs() >= 100 - 5, "{skew:?}");
    assert!(skew.confidence <= 0.5 + 1e-9 || skew.angle.abs() < 100, "{skew:?}");
}

#[test]
fn a_page_is_straightened_by_the_angle_found_and_the_lines_come_out_straight() {
    let page = Lines::new(&[(0.1, 0.9)]);
    let crooked = DynamicImage::ImageLuma8(page.drawn_turned(-3.2));
    let skew = find(&crooked);
    assert!(skew.sure);
    let straight = apply(crooked, &Edit { angle: skew.angle, ..Edit::default() });
    let again = find(&straight);
    println!("after it: {again:?}");
    assert!(!again.sure || again.angle.abs() <= 2, "what is left is within two tenths: {again:?}");
}

#[test]
fn an_edited_image_is_looked_at_in_the_frame_the_turns_have_made() {
    // A page on its side, turned a quarter, lies crooked by what it was crooked by.
    let page = Lines::new(&[(0.1, 0.9)]).drawn_turned(2.0);
    let on_its_side = DynamicImage::ImageLuma8(page).rotate270();
    let mut png = std::io::Cursor::new(Vec::new());
    on_its_side.write_to(&mut png, image::ImageFormat::Png).unwrap();
    let upright = Edit { turns: 1, ..Edit::default() };
    let skew = find_edited(png.get_ref(), &upright).unwrap();
    assert!(skew.sure && (f64::from(skew.angle) / 10.0 + 2.0).abs() <= 0.2 + 1e-9, "{skew:?}");
    // The crop and the colours of the edit change nothing of what is looked at, nor does an angle it has.
    let more = Edit { turns: 1, angle: 40, brightness: 150, ..Edit::default() };
    assert_eq!(find_edited(png.get_ref(), &more).unwrap(), skew);
    // A drawing has no pixels to look at.
    assert!(find_edited(crate::library::figures::fixtures::SVG.as_bytes(), &upright).is_err());
}

#[test]
fn the_angle_of_a_large_scan_is_found_quickly_and_to_within_two_tenths() {
    // 3600 by 2400, as a flat bed scan of an A4 at 300 dots to the inch is, drawn at a larger scale than the rest.
    let page = Lines::new(&[(0.1, 0.9)]).size(2400, 3300).pitch(48.0, 22.0);
    let scan = DynamicImage::ImageLuma8(page.drawn_turned(-2.7));
    let started = std::time::Instant::now();
    let skew = find(&scan);
    let took = started.elapsed();
    println!("a scan of 2400 by 3300: {skew:?} in {took:?}");
    assert!(skew.sure && (f64::from(skew.angle) / 10.0 - 2.7).abs() <= 0.2 + 1e-9, "{skew:?}");
    assert!(took.as_secs_f64() < 5.0, "{took:?}");
}

#[test]
fn the_error_over_the_whole_range_is_within_two_tenths() {
    let page = Lines::new(&[(0.1, 0.9)]).size(800, 560);
    let (mut worst, mut sum, mut n) = (0.0f64, 0.0f64, 0);
    let mut degrees = -10.0;
    while degrees <= 10.0 + 1e-9 {
        let skew = find_in(&page.drawn_turned(degrees));
        let error = (f64::from(skew.angle) / 10.0 + degrees).abs();
        assert!(skew.sure, "turned by {degrees:+.1}: {skew:?}");
        (worst, sum, n) = (worst.max(error), sum + error, n + 1);
        degrees += 0.73;
    }
    println!(
        "{n} pages from -10 to +10 degrees: the worst error {worst:.2} degrees, the mean {:.3}",
        sum / f64::from(n)
    );
    assert!(worst <= 0.2 + 1e-9, "{worst}");
}
