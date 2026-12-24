//! A booklet on one's own printer: the pages as they are made, laid two to a
//! sheet on both sides, in the order in which the sheets are folded once, one
//! inside the other, and stapled through the fold. The last page stands
//! beside the first, the second behind the first; where four does not go into
//! the number of pages, the last are left empty.
//!
//! A sheet lies with its long side across, folded at its middle. Each page
//! stands against the fold, the one at the left with its right edge there and
//! the one at the right with its left edge, and halfway down. Pages that are
//! larger than half the sheet are made smaller until they fit it, all by as
//! much as the largest needs, unasked, and that is said ([`Told::smaller`]).
//!
//! The backs are laid as they are seen when the sheet is turned over by its
//! short edge, as a printer does that prints on both sides and is told to turn
//! on the short edge: what is behind the right half of the front is at the
//! left of the back.
//!
//! **Moved towards the fold**, as a choice that moves nothing unless it is
//! made: a sheet reaches further out at the outer edge than the outermost by
//! the thickness of the sheets that are round it, and loses that where the
//! booklet is cut after it is stapled; so the pages of a sheet with *n* sheets
//! round it are moved *n* times the thickness of the paper towards the fold.
//! The paper is said by its weight, as the pack has it, and its thickness
//! reckoned as for ordinary paper, a tenth of a millimetre at 80 grams a
//! square metre and by the weight from there; or its thickness is said. What
//! a page has past the fold then is not printed.

use serde::{Deserialize, Serialize};
use typst::foundations::Smart;
use typst::layout::{Abs, Frame, FrameItem, GroupItem, Point, Ratio, Sides, Size, Transform};
use typst::visualize::Curve;

use super::drawing;
use crate::set::book::Book;

/// A millimetre in points.
const MM: f64 = 72.0 / 25.4;
/// How thick ordinary paper of [`ORDINARY_GRAMS`] is, in millimetres.
const ORDINARY_THICKNESS: f64 = 0.1;
/// The weight of ordinary paper, in grams a square metre.
const ORDINARY_GRAMS: f64 = 80.0;

/// What a booklet is asked with.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Booklet {
    /// The paper it is printed on, either way round.
    pub paper: Paper,
    /// The pages of the inner sheets moved towards the fold, by the paper's
    /// thickness; nothing is moved where this is not said.
    #[serde(default)]
    pub moved: Option<Thickness>,
}

/// A paper, in points.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Paper {
    pub width: f64,
    pub height: f64,
}

/// How thick the paper is, as it is said.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(tag = "by", rename_all = "camelCase")]
pub enum Thickness {
    /// By its weight, in grams a square metre, as the pack has it.
    Weight { grams: f64 },
    /// As it is known, in millimetres.
    Said { millimetres: f64 },
}

impl Thickness {
    /// In points; nothing where what is said is not more than nothing.
    pub fn points(self) -> f64 {
        let millimetres = match self {
            Thickness::Weight { grams } => ORDINARY_THICKNESS * grams / ORDINARY_GRAMS,
            Thickness::Said { millimetres } => millimetres,
        };
        if millimetres.is_finite() { millimetres.max(0.0) * MM } else { 0.0 }
    }
}

/// What is told of a booklet before it is printed.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Told {
    /// How many sheets it is printed on: each has a front and a back, the
    /// front of the first sheet the side numbered 1 and its back 2.
    pub sheets: usize,
    /// How wide a sheet is as it lies, with its long side across, and how high, in points.
    pub width: f64,
    pub height: f64,
    /// How much the pages are made smaller to fit half a sheet: 1 where they are not.
    pub smaller: f64,
    /// So many empty pages are put at the end, where four did not go into their number.
    pub empty: usize,
    /// How far the pages of the innermost sheet are moved towards the fold, in points.
    pub moved: f64,
}

/// The pages laid on their sheets.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Imposed {
    pub told: Told,
    /// Each side in turn, the front of the first sheet first, then its back:
    /// what stands at its left and at its right.
    pub sides: Vec<[Option<Placed>; 2]>,
}

/// A page as it stands on a side of a sheet.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Placed {
    /// The page, counted from 0.
    pub page: usize,
    /// Where its top left corner is on the sheet.
    pub x: f64,
    pub y: f64,
    /// What is seen of it, in the page's own points: x, y, width, height.
    pub seen: [f64; 4],
}

/// The pages of the sizes given laid on sheets as a booklet is asked. Where the first of them stands beside another as the
/// first of two that face each other (`opens`), an empty page comes before it, as the front of the booklet; and one that
/// is bound at the right has all of them at the other side of the fold.
pub(super) fn impose(sizes: &[(f64, f64)], asked: &Booklet, (opens, bound_right): (bool, bool)) -> Imposed {
    let (long, short) = {
        let Paper { width, height } = asked.paper;
        (width.max(height), width.min(height))
    };
    let half = long / 2.0;
    let widest = sizes.iter().map(|(width, _)| *width).fold(0.0, f64::max);
    let highest = sizes.iter().map(|(_, height)| *height).fold(0.0, f64::max);
    let mut scale = 1.0f64;
    if widest > 0.0 {
        scale = scale.min(half / widest);
    }
    if highest > 0.0 {
        scale = scale.min(short / highest);
    }
    let before = usize::from(opens && !sizes.is_empty());
    let count = sizes.len() + before;
    let all = count.div_ceil(4) * 4;
    let sheets = all / 4;
    let thickness = asked.moved.map_or(0.0, Thickness::points);
    let place = |page: usize, left: bool, moved: f64| -> Option<Placed> {
        let page = page.checked_sub(before)?;
        let left = left != bound_right;
        let &(width, height) = sizes.get(page)?;
        let (wide, high) = (width * scale, height * scale);
        let x = if left { half - wide + moved } else { half - moved };
        let y = (short - high) / 2.0;
        // The half of the sheet that is its own, in the page's points.
        let (from, to) = if left { (0.0, half) } else { (half, long) };
        let seen_from = ((from - x) / scale).clamp(0.0, width);
        let seen_to = ((to - x) / scale).clamp(0.0, width);
        Some(Placed { page, x, y, seen: [seen_from, 0.0, seen_to - seen_from, height] })
    };
    let mut sides = Vec::with_capacity(2 * sheets);
    for sheet in 0..sheets {
        let moved = sheet as f64 * thickness;
        let (first, last) = (2 * sheet, all - 1 - 2 * sheet);
        let mut push = |at_left: usize, at_right: usize| {
            let [a, b] = [place(at_left, true, moved), place(at_right, false, moved)];
            sides.push(if bound_right { [b, a] } else { [a, b] });
        };
        push(last, first);
        push(first + 1, last - 1);
    }
    let told = Told {
        sheets,
        width: long,
        height: short,
        smaller: scale,
        empty: all - count,
        moved: sheets.saturating_sub(1) as f64 * thickness,
    };
    Imposed { told, sides }
}

impl Book {
    /// Its pages laid as a booklet is asked.
    pub(super) fn imposed(&self, asked: &Booklet) -> Imposed {
        let sizes: Vec<(f64, f64)> = self.pages.iter().map(|page| (page.width, page.height)).collect();
        impose(&sizes, asked, (self.design.opens(1), self.design.bound_right))
    }
}

/// A side of a sheet drawn, with its pages as they stand on it; `light` for
/// the window, whose pictures have no more dots than are seen.
pub(super) fn side(book: &Book, imposed: &Imposed, side: &[Option<Placed>; 2], light: bool) -> Frame {
    let Told { width, height, smaller, .. } = imposed.told;
    let mut frame = Frame::hard(Size::new(Abs::pt(width), Abs::pt(height)));
    for placed in side.iter().flatten() {
        let (Some(page), Some(running)) = (book.pages.get(placed.page), book.running.get(placed.page)) else {
            continue;
        };
        let drawn = drawing::page_drawn(&book.flow, page, running, light);
        let [x, y, wide, high] = placed.seen;
        if wide <= 0.0 || high <= 0.0 {
            continue;
        }
        let mut group = GroupItem::new(drawn);
        group.transform = Transform::scale(Ratio::new(smaller), Ratio::new(smaller));
        let (from, to) = (Point::new(Abs::pt(x), Abs::pt(y)), Point::new(Abs::pt(x + wide), Abs::pt(y + high)));
        let mut seen = Curve::new();
        seen.move_(from);
        seen.line(Point::new(to.x, from.y));
        seen.line(to);
        seen.line(Point::new(from.x, to.y));
        seen.close();
        group.clip = Some(seen);
        frame.push(Point::new(Abs::pt(placed.x), Abs::pt(placed.y)), FrameItem::Group(group));
    }
    frame
}

/// A side of a sheet as a picture for the window, to be printed.
pub(super) fn svg(book: &Book, imposed: &Imposed, nth: usize) -> Option<String> {
    let on = imposed.sides.get(nth)?;
    let page = typst_layout::Page {
        frame: side(book, imposed, on, true),
        bleed: Sides::splat(Abs::zero()),
        fill: Smart::Auto,
        numbering: None,
        supplement: Default::default(),
        number: nth as u64 + 1,
    };
    Some(typst_svg::svg(&page, &typst_svg::SvgOptions::default()))
}
