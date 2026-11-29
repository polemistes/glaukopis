//! Finding the fold of a double page (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 4): where a scan of two facing pages is to be cut in two.
//!
//! The image is made small and grey, and in its middle third each column is
//! measured: how bright it is on the average and how much it varies from top
//! to bottom. Both are smoothed over about one per cent of the width. A fold
//! shows in one of two ways, and the one that stands out more from its
//! surroundings is the fold:
//!
//! - **a shadow**: the fold is a valley of brightness, darker than the
//!   columns on both sides of it, where the paper bends into the spine;
//! - **a gutter**: the fold is the middle of a band where the page is even,
//!   with no ink across it, between the blocks of text of the two pages.
//!
//! Where neither stands out enough, the image is not sure to hold a fold at
//! all (a single page, a cover, a blank sheet): the fold is then said to
//! stand in the middle, and not to be sure. How sure it is, from nought to
//! one, is given as well.
//!
//! Nothing here reads a file: it is a function of pixels.

use image::imageops::FilterType;
use image::{DynamicImage, GrayImage};
use serde::{Deserialize, Serialize};

use super::rotate::rotated;
use super::{Edit, apply, decode, editable_format};
use crate::error::Result;

/// The longer side of the picture the fold is looked for in, in pixels.
const WORKING: u32 = 800;

/// The part of the width the brightness and the variation are smoothed over.
const SMOOTHING: f64 = 0.01;

/// The part of the height, at the top and at the bottom, that is left out:
/// where a scan has the edge of the book, or a table, in it.
const MARGIN: f64 = 0.1;

/// The confidence from which a fold is taken to be one.
pub const SURE: f64 = 0.5;

/// How much brighter than the valley of a shadow the columns on both sides
/// of it must be, as a share of the full scale, for the shadow to be a fold
/// beyond doubt.
const SHADOW_FULL: f64 = 0.12;

/// How much less the columns of a gutter vary than those beside it, as a
/// share of theirs, for the gutter to be a fold beyond doubt.
const GUTTER_FULL: f64 = 0.6;

/// Where the fold of an image is.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Fold {
    /// Where it is, as a fraction of the width from the left, 0 to 1: the
    /// middle where it was not found.
    pub at: f64,
    /// How sure it is that there is one, 0 to 1.
    pub confidence: f64,
    /// Whether it is sure enough to be taken for a fold.
    pub sure: bool,
}

impl Fold {
    /// No fold found: the middle, with how little there was to go by.
    fn not_found(confidence: f64) -> Fold {
        Fold { at: 0.5, confidence: confidence.clamp(0.0, 1.0), sure: false }
    }
}

/// The fold of a picture of any size: made small and grey first.
pub fn find(picture: &DynamicImage) -> Fold {
    find_in(&small_grey(picture))
}

/// The fold of a picture of any size once it is turned clockwise by `angle`
/// tenths of a degree (the slight turn that straightens a crooked scan, stage
/// 7): made small first, then turned, as the image is. Where the angle is
/// none, the fold of the picture as it is.
pub fn find_straightened(picture: &DynamicImage, angle: i16) -> Fold {
    let longer = picture.width().max(picture.height());
    let small = if longer > WORKING { picture.resize(WORKING, WORKING, FilterType::Triangle) } else { picture.clone() };
    find(&rotated(small, angle))
}

/// The fold of an image as it shows once it is edited: decoded upright,
/// made small, turned and flipped as the edit says (and cropped, where it
/// is), so that the fold is where the line is to stand in the frame that
/// shows. The colours of the edit change nothing here. An error for a
/// drawing and for what is no image.
pub fn find_edited(bytes: &[u8], edit: &Edit) -> Result<Fold> {
    let (picture, _) = decode(bytes, editable_format(bytes)?)?;
    let longer = picture.width().max(picture.height());
    let small = if longer > WORKING { picture.resize(WORKING, WORKING, FilterType::Triangle) } else { picture };
    let shape = Edit { brightness: 100, contrast: 100, saturation: 100, ..edit.clone() };
    Ok(find(&apply(small, &shape)))
}

/// The picture made small enough to be looked through quickly, in grey.
pub fn small_grey(picture: &DynamicImage) -> GrayImage {
    let longer = picture.width().max(picture.height());
    if longer > WORKING {
        picture.resize(WORKING, WORKING, FilterType::Triangle).to_luma8()
    } else {
        picture.to_luma8()
    }
}

/// The columns of a picture, one number each.
struct Profile {
    /// How bright a column is on the average, 0 to 1.
    bright: Vec<f64>,
    /// How much it varies from the top of it to the bottom, as a standard deviation, 0 to 1.
    varies: Vec<f64>,
}

/// A running mean over `width` columns (odd), the ends reflecting what is nearest to them.
fn smoothed(values: &[f64], width: usize) -> Vec<f64> {
    let n = values.len();
    let half = (width / 2) as isize;
    let at = |i: isize| values[i.clamp(0, n as isize - 1) as usize];
    (0..n as isize).map(|i| (-half..=half).map(|d| at(i + d)).sum::<f64>() / (2 * half + 1) as f64).collect()
}

fn profile(grey: &GrayImage) -> Profile {
    let (w, h) = grey.dimensions();
    let top = ((f64::from(h) * MARGIN) as u32).min(h.saturating_sub(1) / 2);
    let rows = (h - 2 * top).max(1);
    let mut bright = Vec::with_capacity(w as usize);
    let mut varies = Vec::with_capacity(w as usize);
    for x in 0..w {
        let (mut sum, mut squares) = (0.0f64, 0.0f64);
        for y in top..top + rows {
            let v = f64::from(grey.get_pixel(x, y).0[0]) / 255.0;
            sum += v;
            squares += v * v;
        }
        let mean = sum / f64::from(rows);
        bright.push(mean);
        varies.push((squares / f64::from(rows) - mean * mean).max(0.0).sqrt());
    }
    let width = (((f64::from(w) * SMOOTHING).round() as usize).max(3)) | 1;
    Profile { bright: smoothed(&bright, width), varies: smoothed(&varies, width) }
}

/// The mean of `values` from `from` to `to`, both ends kept within them.
fn mean_of(values: &[f64], from: isize, to: isize) -> f64 {
    let last = values.len() as isize - 1;
    let (from, to) = (from.clamp(0, last), to.clamp(0, last));
    if to < from {
        return values[from as usize];
    }
    values[from as usize..=to as usize].iter().sum::<f64>() / (to - from + 1) as f64
}

/// A fold of one kind, as far as it stands out.
struct Candidate {
    at: f64,
    confidence: f64,
}

/// A valley of brightness in the middle third, darker than both its sides.
/// The brightness is smoothed more broadly here than elsewhere: a shadow is
/// broad, and the ragged ends of the lines beside it are not to move it.
fn shadow(profile: &Profile, width: usize) -> Candidate {
    let w = width as f64;
    let broad = smoothed(&profile.bright, (((w * 0.03).round() as usize).max(3)) | 1);
    let (from, to) = (width / 3, (2 * width / 3).max(width / 3 + 1).min(width));
    let valley = (from..to).min_by(|&a, &b| broad[a].total_cmp(&broad[b])).unwrap_or(width / 2);
    let at = valley as isize;
    let near = (w * 0.04).round() as isize;
    let far = (w * 0.09).round() as isize;
    let left = mean_of(&broad, at - far, at - near);
    let right = mean_of(&broad, at + near, at + far);
    let level = left.min(right);
    let depth = level - broad[valley];
    // The middle of the valley, weighted by how far it is below its sides.
    let (mut weights, mut moments) = (0.0, 0.0);
    for x in (at - near).max(0)..=(at + near).min(width as isize - 1) {
        let weight = (level - broad[x as usize]).max(0.0);
        weights += weight;
        moments += weight * (x as f64 + 0.5);
    }
    let centre = if weights > 0.0 { moments / weights } else { at as f64 + 0.5 };
    Candidate { at: centre / w, confidence: (depth / SHADOW_FULL).clamp(0.0, 1.0) }
}

/// The middle of a band in the middle third where the columns vary least, between columns that vary much more.
fn gutter(profile: &Profile, width: usize) -> Candidate {
    let w = width as f64;
    let varies = &profile.varies;
    let (from, to) = (width / 3, (2 * width / 3).max(width / 3 + 1).min(width));
    let least = (from..to).min_by(|&a, &b| varies[a].total_cmp(&varies[b])).unwrap_or(width / 2);
    // What the page varies by where it is written on: the middle of the columns it has.
    let mut sorted: Vec<f64> = varies[width / 20..width - width / 20].to_vec();
    sorted.sort_by(f64::total_cmp);
    let usual = sorted.get(sorted.len() / 2).copied().unwrap_or(0.0);
    let low = varies[least];
    // The band: as far on both sides as the columns vary by less than half-way to the usual.
    let bar = low + (usual - low) / 2.0;
    let (mut a, mut b) = (least, least);
    while a > 0 && varies[a - 1] < bar {
        a -= 1;
    }
    while b + 1 < width && varies[b + 1] < bar {
        b += 1;
    }
    let (a, b) = (a as isize, b as isize);
    let reach = (w * 0.08).round() as isize;
    let gap = (w * 0.01).round() as isize;
    let left = mean_of(varies, a - reach, a - gap);
    let right = mean_of(varies, b + gap, b + reach);
    let beside = left.min(right);
    let band = mean_of(varies, a, b);
    // Too wide a band is a page with nothing on it; too little to go by is no page.
    let wide = (b - a + 1) as f64 / w;
    let confidence =
        if beside < 0.03 || wide > 0.3 { 0.0 } else { ((1.0 - band / beside) / GUTTER_FULL).clamp(0.0, 1.0) };
    Candidate { at: (a + b + 1) as f64 / 2.0 / w, confidence }
}

/// The fold of a picture that is small and grey already.
pub fn find_in(grey: &GrayImage) -> Fold {
    let width = grey.width() as usize;
    if width < 48 || grey.height() < 16 {
        return Fold::not_found(0.0);
    }
    let profile = profile(grey);
    let (dark, even) = (shadow(&profile, width), gutter(&profile, width));
    // Where the two stand out and agree, the shadow gives the finer place.
    let chosen = if dark.confidence >= SURE && even.confidence >= SURE && (dark.at - even.at).abs() < 0.04 {
        Candidate { at: dark.at, confidence: dark.confidence.max(even.confidence) }
    } else if dark.confidence >= even.confidence {
        dark
    } else {
        even
    };
    if chosen.confidence < SURE { Fold::not_found(chosen.confidence) } else { Fold { sure: true, ..chosen.into() } }
}

impl From<Candidate> for Fold {
    fn from(c: Candidate) -> Fold {
        Fold { at: c.at.clamp(0.0, 1.0), confidence: c.confidence, sure: c.confidence >= SURE }
    }
}

#[cfg(test)]
pub(crate) mod tests;
