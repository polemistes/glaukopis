//! Finding how crooked a scanned page lies (the plan of the pages of a scan,
//! stage 7): the slight turn at which its lines of text are straightest.
//!
//! The picture is made small and grey (its longer side about a thousand
//! dots) and what is dark in it, by a threshold found from the picture
//! itself (Otsu's), is looked at as points. For each turn the points are
//! counted in rows, as if the picture were turned by it: where the lines of
//! text lie straight the points of a line fall into a few rows and the rows
//! between lines are empty, so the counts vary most. A coarse search over
//! the angles, half a degree apart, finds the neighbourhood and a fine one,
//! a tenth of a degree apart, the angle. How much the best stands out from
//! the angles in general is its confidence: a page of lines of text stands
//! out much, a photograph, a blank sheet and noise do not, and where it does
//! not the angle is none and the page is said not to be found crooked.
//!
//! The angle is the turn clockwise, in tenths of a degree, that straightens
//! the picture: where the lines run down to the right it is negative. That
//! is the angle an edit takes (`Edit::angle`).
//!
//! Nothing here reads a file: it is a function of pixels.

use image::imageops::FilterType;
use image::{DynamicImage, GrayImage};
use serde::{Deserialize, Serialize};

use super::rotate::MOST;
use super::{Edit, apply, decode, editable_format};
use crate::error::Result;

/// The longer side of the picture the lines are looked for in, in pixels.
const WORKING: u32 = 1000;

/// The share of the width and of the height, at each edge, that is left out:
/// where a scan has the edge of its glass or a shadow of the lid.
const MARGIN: f64 = 0.03;

/// The step of the coarse search, in tenths of a degree.
const COARSE: usize = 5;

/// The most points that are counted for each angle; more are taken at an
/// even stride, which changes nothing of where the lines lie.
const MOST_POINTS: usize = 250_000;

/// The least that the dark may be of the picture, and the most: below, there
/// is nothing written on it, and above it is no text on paper.
const LEAST_DARK: f64 = 0.0015;
const MOST_DARK: f64 = 0.4;

/// How far apart, on the scale of 255, the dark and the light must be.
const LEAST_CONTRAST: f64 = 40.0;

/// The confidence from which a page is taken to be found crooked.
pub const SURE: f64 = 0.5;

/// How much more the best angle counts than a middling one is, to be taken
/// for certain: the confidence is 0 where it is as much as that, and 1
/// where it is `FULL` times more.
const UNSEEN: f64 = 1.08;
const FULL: f64 = 1.45;

/// How crooked a picture lies.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Skew {
    /// The turn that straightens it, clockwise, in tenths of a degree; none
    /// (0) where it was not found.
    pub angle: i16,
    /// How sure it is that there are lines of text, 0 to 1.
    pub confidence: f64,
    /// Whether it is sure enough for the angle to be used.
    pub sure: bool,
}

impl Skew {
    /// No lines found: no turn, with how little there was to go by.
    fn not_found(confidence: f64) -> Skew {
        Skew { angle: 0, confidence: confidence.clamp(0.0, 1.0), sure: false }
    }
}

/// How crooked a picture of any size lies: made small and grey first.
pub fn find(picture: &DynamicImage) -> Skew {
    find_in(&small_grey(picture))
}

/// How crooked an image lies once it is turned and flipped as the edit
/// says, as the frame shows it before it is straightened: decoded upright,
/// made small, turned and flipped. Neither the crop nor the colours of the
/// edit, nor an angle it already has, change anything here. An error for a
/// drawing and for what is no image.
pub fn find_edited(bytes: &[u8], edit: &Edit) -> Result<Skew> {
    let (picture, _) = decode(bytes, editable_format(bytes)?)?;
    let longer = picture.width().max(picture.height());
    let small = if longer > WORKING { picture.resize(WORKING, WORKING, FilterType::Triangle) } else { picture };
    let shape = Edit { turns: edit.turns, flip_x: edit.flip_x, flip_y: edit.flip_y, ..Edit::default() };
    Ok(find(&apply(small, &shape)))
}

/// The picture made small enough to be looked through quickly, in grey.
fn small_grey(picture: &DynamicImage) -> GrayImage {
    let longer = picture.width().max(picture.height());
    if longer > WORKING {
        picture.resize(WORKING, WORKING, FilterType::Triangle).to_luma8()
    } else {
        picture.to_luma8()
    }
}

/// The threshold between dark and light that Otsu's method finds, and how
/// far apart the two means lie: those at or below the threshold are dark.
fn otsu(grey: &GrayImage) -> (u8, f64) {
    let mut histogram = [0u64; 256];
    for pixel in grey.pixels() {
        histogram[usize::from(pixel.0[0])] += 1;
    }
    let total: u64 = histogram.iter().sum();
    let sum: f64 = histogram.iter().enumerate().map(|(v, &n)| v as f64 * n as f64).sum();
    let (mut below, mut below_sum) = (0u64, 0.0);
    let (mut best, mut at, mut apart) = (-1.0, 127u8, 0.0);
    for (v, &n) in histogram.iter().enumerate() {
        below += n;
        below_sum += v as f64 * n as f64;
        if below == 0 || below == total {
            continue;
        }
        let (dark, light) = (below as f64, (total - below) as f64);
        let (dark_mean, light_mean) = (below_sum / dark, (sum - below_sum) / light);
        let between = dark * light * (dark_mean - light_mean).powi(2);
        if between > best {
            (best, at, apart) = (between, v as u8, light_mean - dark_mean);
        }
    }
    (at, apart)
}

/// The dark points of the picture, from its middle, leaving out the margins.
fn dark_points(grey: &GrayImage, threshold: u8) -> Vec<(f32, f32)> {
    let (w, h) = grey.dimensions();
    let (left, top) = ((f64::from(w) * MARGIN) as u32, (f64::from(h) * MARGIN) as u32);
    let (cx, cy) = (f64::from(w) / 2.0, f64::from(h) / 2.0);
    let mut points = Vec::new();
    for y in top..h - top {
        for x in left..w - left {
            if grey.get_pixel(x, y).0[0] <= threshold {
                points.push(((f64::from(x) + 0.5 - cx) as f32, (f64::from(y) + 0.5 - cy) as f32));
            }
        }
    }
    if points.len() > MOST_POINTS {
        let stride = points.len().div_ceil(MOST_POINTS);
        points = points.into_iter().step_by(stride).collect();
    }
    points
}

/// How much the rows vary in their count of the points, for the picture
/// turned by `tenths` of a degree clockwise: the sum of the squares of the
/// counts, which for a given number of points is greater the more they lie
/// together. `rows` is of room for the points of any turn.
fn variation(points: &[(f32, f32)], tenths: i32, rows: &mut [u32], half: f32) -> f64 {
    let (sin, cos) = (f64::from(tenths) / 10.0).to_radians().sin_cos();
    let (sin, cos) = (sin as f32, cos as f32);
    rows.fill(0);
    for &(x, y) in points {
        // The row of a point once the picture is turned clockwise.
        rows[(x * sin + y * cos + half) as usize] += 1;
    }
    rows.iter().map(|&n| f64::from(n) * f64::from(n)).sum()
}

/// The angle at which the lines are straightest, in tenths of a degree, and
/// how much more it counts than a middling angle does, as a ratio: none
/// where there is nothing written to go by.
fn best_angle(grey: &GrayImage) -> Option<(i32, f64)> {
    let (w, h) = grey.dimensions();
    if w < 48 || h < 48 {
        return None;
    }
    let (threshold, apart) = otsu(grey);
    let dark = grey.pixels().filter(|p| p.0[0] <= threshold).count() as f64 / (f64::from(w) * f64::from(h));
    if apart < LEAST_CONTRAST || !(LEAST_DARK..=MOST_DARK).contains(&dark) {
        return None;
    }
    let points = dark_points(grey, threshold);
    if points.len() < 32 {
        return None;
    }
    // Rows enough for any point of any turn: from the middle, no further than the corner.
    let half = ((f64::from(w) / 2.0).hypot(f64::from(h) / 2.0).ceil() + 2.0) as f32;
    let mut rows = vec![0u32; (2.0 * half) as usize + 2];
    let most = i32::from(MOST);
    let coarse: Vec<(i32, f64)> =
        (-most..=most).step_by(COARSE).map(|t| (t, variation(&points, t, &mut rows, half))).collect();
    let around = coarse.iter().copied().max_by(|a, b| a.1.total_cmp(&b.1)).map_or(0, |c| c.0);
    // The best of the angles a tenth apart near it; the one nearest to none where they count as much.
    let (mut best, mut at) = (f64::MIN, around);
    for t in (around - COARSE as i32).max(-most)..=(around + COARSE as i32).min(most) {
        let v = variation(&points, t, &mut rows, half);
        if v > best || (v == best && t.abs() < at.abs()) {
            (best, at) = (v, t);
        }
    }
    // What a middling angle counts: the middle of the coarse ones.
    let mut scores: Vec<f64> = coarse.iter().map(|c| c.1).collect();
    scores.sort_by(f64::total_cmp);
    let usual = scores[scores.len() / 2].max(1.0);
    Some((at, best / usual))
}

/// How crooked a picture that is small and grey already lies.
pub fn find_in(grey: &GrayImage) -> Skew {
    let Some((at, ratio)) = best_angle(grey) else { return Skew::not_found(0.0) };
    let mut confidence = ((ratio - UNSEEN) / (FULL - UNSEEN)).clamp(0.0, 1.0);
    // Lines that lie at the very edge of what is looked for may lie beyond it.
    if at.abs() >= i32::from(MOST) {
        confidence *= 0.5;
    }
    if confidence < SURE {
        return Skew::not_found(confidence);
    }
    Skew { angle: at as i16, confidence, sure: true }
}

#[cfg(test)]
pub(crate) mod tests;
