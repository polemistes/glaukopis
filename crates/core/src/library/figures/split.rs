//! An image split in two (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 4): a scan of two facing pages cut along a vertical line into the
//! two pages.
//!
//! The line is given in the frame that shows, the image after its turns,
//! its flips and its crop, as a fraction of that frame's width, so that it
//! means the same on the preview and on the full image. A strip may be cut
//! away on each side of it for the shadow of the fold. What is made is two
//! images, each of the edit's other settings applied, in the order they are
//! to be read: the left page first, or the right page first, as a book that
//! is read from right to left has it.

use image::DynamicImage;
use serde::{Deserialize, Serialize};

use super::{Edit, Prepared, apply, decode, editable_format, kept};
use crate::error::{Error, Result};
use crate::tr;

/// The most that may be cut away on each side of the line, as a fraction of the width.
const MOST_CUT: f64 = 0.1;

/// How an image is split in two.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Split {
    /// Where the line stands, as a fraction of the width of the frame that shows, from the left.
    pub at: f64,
    /// Whether the page at the left is the first of the two: not where the book is read from right to left.
    pub left_first: bool,
    /// What is cut away on each side of the line, as a fraction of the width.
    pub cut: f64,
}

impl Default for Split {
    /// In the middle, the left page first, nothing cut away.
    fn default() -> Self {
        Split { at: 0.5, left_first: true, cut: 0.0 }
    }
}

impl Split {
    /// The columns of a frame `width` pixels wide that the two halves are,
    /// as `(left end, right start)`: the left half is the columns before
    /// the first, the right half those from the second. Each is at least a
    /// column wide. A value that is no number is the middle, or no cut.
    fn columns(&self, width: u32) -> (u32, u32) {
        let at = if self.at.is_finite() { self.at.clamp(0.0, 1.0) } else { 0.5 };
        let cut = if self.cut.is_finite() { self.cut.clamp(0.0, MOST_CUT) } else { 0.0 };
        let across = i64::from(width);
        let along = |v: f64| (v * f64::from(width)).round() as i64;
        let (line, strip) = (along(at), along(cut));
        // The left half ends where the strip begins, and leaves a column for the right.
        let left = (line - strip).clamp(1, across - 1);
        // The right half begins where the strip ends, no earlier than the left ends.
        let right = (line + strip).clamp(left, across - 1);
        (left as u32, right as u32)
    }
}

/// The two halves of a picture, left and right, cut as `split` says.
pub fn halves(picture: &DynamicImage, split: &Split) -> Result<(DynamicImage, DynamicImage)> {
    let (width, height) = (picture.width(), picture.height());
    if width < 2 || height == 0 {
        return Err(Error::invalid(tr!("core-pictures-split-too-narrow")));
    }
    let (left_end, right_start) = split.columns(width);
    Ok((picture.crop_imm(0, 0, left_end, height), picture.crop_imm(right_start, 0, width - right_start, height)))
}

/// The images an image is split into, as an edit is kept: decoded upright,
/// the edit applied, then cut along the line in the frame that shows. Given
/// in the order they are to be read. An error for a drawing, for what is no
/// image, and for one too narrow to be cut.
pub fn split_in_two(bytes: &[u8], edit: &Edit, split: &Split) -> Result<[Prepared; 2]> {
    let format = editable_format(bytes)?;
    let (picture, _) = decode(bytes, format)?;
    let (left, right) = halves(&apply(picture, edit), split)?;
    let (first, second) = if split.left_first { (left, right) } else { (right, left) };
    Ok([kept(&first, format)?, kept(&second, format)?])
}

#[cfg(test)]
mod tests;
