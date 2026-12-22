//! Where a page stands on its sheet in the file, and the marks round it in a
//! file for a printing press: at each corner where it is cut, and at each end
//! of every fold, outside what is printed past its edge, so that the one who
//! cuts and folds it finds where, and none of them is on what is kept.
//!
//! A mark for cutting is a whole line along an edge of the page, out from its
//! corner; a mark for folding is a broken one across the edge where it is
//! folded, as printers draw them, so that the one is not mistaken for the
//! other. Both are printed in every ink of the press, as a PDF says that
//! (a special ink named `All`), so that every plate has them. What is drawn of
//! the page in such a file is cut at the edge of what is printed past it, so
//! that nothing of it is drawn over the marks.

use krilla::color::cmyk;
use krilla::color::separation::{self, SeparationColorant, SeparationSpace};
use krilla::geom::{Path, PathBuilder, Rect};
use krilla::paint::{FillRule, LineCap, Stroke, StrokeDash};
use krilla::surface::Surface;

use super::super::paging::Page;
use super::Marks;

/// A millimetre in points.
const MM: f64 = 72.0 / 25.4;
/// How long a mark is: about what programs that lay out pages for print
/// draw, long enough to lay a ruler on.
pub(super) const LENGTH: f64 = 5.0 * MM;
/// How thick a mark is: the hairline that those programs draw, and the
/// thinnest that every press prints.
pub(super) const WEIGHT: f64 = 0.25;
/// The nearest a mark begins to where the page is cut: as far as a page is
/// usually printed past its edge, so that a cut a little off does not take a
/// mark into the page.
pub(super) const CLEAR: f64 = 3.0 * MM;
/// How far past what is printed past the edge a mark begins at the nearest,
/// so that the two do not touch however the plates stand to each other.
pub(super) const APART: f64 = 2.0;
/// A mark for folding is drawn so long and left out so long, again and again,
/// beginning at the page.
pub(super) const BROKEN: [f32; 2] = [3.0, 2.0];

/// A page as it stands on its sheet in the file.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Laid {
    /// How far in from the top left corner of the sheet the page's own corner
    /// is, where it is cut: across and down alike.
    pub at: f64,
    pub width: f64,
    pub height: f64,
    /// So far past its edges it is printed.
    pub past: f64,
    /// It has marks for cutting.
    cut: bool,
    /// Where it has marks for folding, from its left edge.
    folds: Vec<f64>,
}

impl Laid {
    /// A page with the marks asked for, none where none are: on a sheet as
    /// large as what is printed past its edges, and as large as the marks
    /// need where it has any.
    pub fn of(page: &Page, marks: Option<Marks>) -> Laid {
        let marks = marks.unwrap_or_default();
        let past = page.past.max(0.0);
        let folds = if marks.folds { page.folds.clone() } else { Vec::new() };
        let mut laid = Laid { at: past, width: page.width, height: page.height, past, cut: marks.cut, folds };
        if laid.is_marked() {
            laid.at = laid.begins() + LENGTH;
        }
        laid
    }

    /// Something is marked on it.
    pub fn is_marked(&self) -> bool {
        self.cut || !self.folds.is_empty()
    }

    /// How far out from where the page is cut its marks begin.
    pub fn begins(&self) -> f64 {
        (self.past + APART).max(CLEAR)
    }

    /// How wide and how high the sheet is.
    pub fn sheet(&self) -> (f64, f64) {
        (self.width + 2.0 * self.at, self.height + 2.0 * self.at)
    }

    /// Where it is cut on its sheet: x, y, width, height from the sheet's top left corner.
    pub fn trim(&self) -> [f64; 4] {
        [self.at, self.at, self.width, self.height]
    }

    /// What is printed of it, past its edges too.
    pub fn bleed(&self) -> [f64; 4] {
        let from = self.at - self.past;
        [from, from, self.width + 2.0 * self.past, self.height + 2.0 * self.past]
    }

    /// Lets nothing drawn after it be seen outside what is printed of the page
    /// where it has marks, until the surface is popped, and says whether it
    /// did so. Where it has none, the sheet ends there.
    pub fn clip(&self, on: &mut Surface) -> bool {
        if !self.is_marked() {
            return false;
        }
        let [x, y, width, height] = self.bleed().map(|of| of as f32);
        let mut path = PathBuilder::new();
        let Some(room) = Rect::from_xywh(x, y, width, height) else { return false };
        path.push_rect(room);
        let Some(path) = path.finish() else { return false };
        on.push_clip_path(&path, &FillRule::NonZero);
        true
    }

    /// Draws its marks on its sheet, in every ink.
    pub fn draw(&self, on: &mut Surface) {
        if self.cut {
            mark(on, self.cutting(), None);
        }
        if !self.folds.is_empty() {
            mark(on, self.folding(), Some(BROKEN));
        }
    }

    /// The marks for cutting, each from where it begins outwards: at each
    /// corner one along the top or the foot and one along the side.
    pub(super) fn cutting(&self) -> Vec<[(f64, f64); 2]> {
        let (begins, ends) = (self.begins(), self.begins() + LENGTH);
        let [left, top, width, height] = self.trim();
        let (right, foot) = (left + width, top + height);
        let mut lines = Vec::new();
        for (x, outwards) in [(left, -1.0), (right, 1.0)] {
            for (y, downwards) in [(top, -1.0), (foot, 1.0)] {
                lines.push([(x + outwards * begins, y), (x + outwards * ends, y)]);
                lines.push([(x, y + downwards * begins), (x, y + downwards * ends)]);
            }
        }
        lines
    }

    /// The marks for folding, each from where it begins outwards: at the top
    /// and at the foot of every fold.
    pub(super) fn folding(&self) -> Vec<[(f64, f64); 2]> {
        let (begins, ends) = (self.begins(), self.begins() + LENGTH);
        let [left, top, _, height] = self.trim();
        let foot = top + height;
        let mut lines = Vec::new();
        for fold in &self.folds {
            let x = left + fold;
            lines.push([(x, top - begins), (x, top - ends)]);
            lines.push([(x, foot + begins), (x, foot + ends)]);
        }
        lines
    }
}

/// Lines in every ink, whole or broken.
fn mark(on: &mut Surface, lines: Vec<[(f64, f64); 2]>, broken: Option<[f32; 2]>) {
    let Some(path) = lines_of(&lines) else { return };
    let every = SeparationSpace::new(SeparationColorant::AllColorants, cmyk::Color::new(255, 255, 255, 255).into());
    let stroke = Stroke {
        paint: krilla::color::Color::from(separation::Color::new(255, every)).into(),
        width: WEIGHT as f32,
        line_cap: LineCap::Butt,
        dash: broken.map(|array| StrokeDash { array: array.to_vec(), offset: 0.0 }),
        ..Default::default()
    };
    on.set_fill(None);
    on.set_stroke(Some(stroke));
    on.draw_path(&path);
    on.set_stroke(None);
}

fn lines_of(lines: &[[(f64, f64); 2]]) -> Option<Path> {
    let mut path = PathBuilder::new();
    for [(x, y), (to_x, to_y)] in lines {
        path.move_to(*x as f32, *y as f32);
        path.line_to(*to_x as f32, *to_y as f32);
    }
    path.finish()
}
