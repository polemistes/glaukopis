//! Pages made one after another, each from the place where the one before
//! it ended.
//!
//! Two pages that face each other are made together, as they are seen: where
//! the one must end a line short, so that no line stands alone, the other is
//! to end there too. So what decides a page is the place its opening begins
//! at, and nothing further back.

use super::design::{Design, PageDesign, TEXT};
use super::flow::{At, Filled, Flow, Space};
use super::letters;
use super::settings::Begins;

/// How many lines shorter than they may be two pages are made at most, to end at one height.
const SHORTER: usize = 2;

/// A page: what stands on it, and where in the row it begins.
#[derive(Debug, Clone, PartialEq)]
pub struct Page {
    /// Counted from 1, every page with it. An odd one is at the right.
    pub number: usize,
    pub width: f64,
    pub height: f64,
    pub from: At,
    pub boxes: Vec<PageBox>,
}

/// A box of a page, from its top left corner.
#[derive(Debug, Clone, PartialEq)]
pub struct PageBox {
    pub x: f64,
    pub y: f64,
    pub space: Space,
    pub filled: Filled,
}

/// Whether a page stands at the left of two that face each other.
fn at_left(number: usize) -> bool {
    number.is_multiple_of(2)
}

/// Makes the pages of a document: the running text in one box on each.
pub fn pages(flow: &Flow, design: &Design) -> Vec<Page> {
    let page = design.text_page();
    let text = design.look(&design.paragraph(TEXT, 0, &[]));
    // The first line of the grid is where the first line of the text stands.
    let grid = page.grid.map(|step| (letters::reach(&text).0, step));
    let line = page.grid.unwrap_or(text.line_spacing);
    let maker = Maker { flow, page, grid, line };
    let mut out: Vec<Page> = Vec::new();
    let mut next = flow.start();
    while out.is_empty() || !flow.is_done(&next.0) {
        let before = next.0;
        out.extend(maker.opening(out.len() + 1, next));
        next = out.last().map_or(next, Page::next);
        if next.0 == before && !flow.is_done(&before) {
            tracing::error!("pages hold nothing at {before:?}");
            break;
        }
    }
    out
}

impl Page {
    /// Where the next page begins, and how what comes there is to begin.
    fn next(&self) -> (At, Begins) {
        self.boxes.last().map_or((self.from, Begins::Text), |b| (b.filled.next, b.filled.begins))
    }

    fn depth(&self) -> f64 {
        self.boxes.last().map_or(0.0, |b| b.filled.height)
    }
}

struct Maker<'a> {
    flow: &'a Flow,
    page: PageDesign,
    grid: Option<(f64, f64)>,
    /// From one line of the text to the next.
    line: f64,
}

impl Maker<'_> {
    fn height(&self) -> f64 {
        (self.page.height - self.page.top - self.page.foot).max(1.0)
    }

    /// A page from a place on, its text no deeper than is said.
    fn page(&self, number: usize, (from, begins): (At, Begins), depth: f64) -> Page {
        let design = &self.page;
        let sides = (design.inner, design.outer);
        let (left, right) = if at_left(number) { (sides.1, sides.0) } else { sides };
        let space = Space { width: (design.width - left - right).max(1.0), height: depth, grid: self.grid };
        // What is to begin at the right leaves a page at the left empty.
        let filled = if begins == Begins::Right && at_left(number) {
            Filled { next: from, begins, ..Filled::default() }
        } else {
            self.flow.fill(from, &space)
        };
        let text = PageBox { x: left, y: design.top, space, filled };
        Page { number, width: design.width, height: design.height, from, boxes: vec![text] }
    }

    /// Text goes on from a page to the next, so that it is as full as it could be.
    fn goes_on(&self, page: &Page) -> bool {
        let (at, begins) = page.next();
        begins == Begins::Text && !self.flow.is_done(&at)
    }

    /// The pages that are seen together from a place on: one at the right
    /// alone, or one at the left and that which faces it.
    fn opening(&self, number: usize, from: (At, Begins)) -> Vec<Page> {
        let whole = self.height();
        let first = self.page(number, from, whole);
        if !at_left(number) || self.flow.is_done(&first.next().0) {
            return vec![first];
        }
        if !self.page.even || !self.goes_on(&first) {
            let right = self.page(number + 1, first.next(), whole);
            return vec![first, right];
        }
        let mut best: Option<(f64, Vec<Page>)> = None;
        for less in 0..=SHORTER {
            let left = match less {
                0 => first.clone(),
                _ => self.page(number, from, whole - less as f64 * self.line),
            };
            // One that is shorter than that is so for another reason, and the other need not be.
            let depth = left.depth().max(whole - SHORTER as f64 * self.line);
            let right = self.page(number + 1, left.next(), depth);
            let apart = if self.goes_on(&right) { (left.depth() - right.depth()).abs() } else { 0.0 };
            if best.as_ref().is_none_or(|b| apart < b.0 - 0.5) {
                best = Some((apart, vec![left, right]));
            }
            if apart < self.line / 2.0 {
                break;
            }
        }
        best.map_or_else(Vec::new, |b| b.1)
    }
}
