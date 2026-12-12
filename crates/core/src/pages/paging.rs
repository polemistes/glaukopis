//! Pages made one after another, each from the state the one before it left.
//!
//! Two pages that face each other are made together, as they are seen: where
//! the one must end a line short, so that no line stands alone, the other is
//! to end there too. So what decides a page is the state its opening begins
//! in, and nothing further back.

use super::design::{Design, Notes, PageDesign, TEXT};
use super::flow::{Filled, Flow, Space, State};
use super::letters;
use super::settings::Begins;

/// How many lines shorter than they may be two pages are made at most, to end at one height.
const SHORTER: usize = 2;

/// A page: what stands on it, and the state it begins in.
#[derive(Debug, Clone, PartialEq)]
pub struct Page {
    /// Counted from 1, every page with it. An odd one is at the right.
    pub number: usize,
    pub width: f64,
    pub height: f64,
    pub from: State,
    pub boxes: Vec<PageBox>,
    /// The last thing in the row that had a part in how the pages that are
    /// seen together came out, also where something else was tried first.
    pub seen: usize,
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
pub(super) fn at_left(number: usize) -> bool {
    number.is_multiple_of(2)
}

/// Makes the pages of a document: the running text in one box on each, with
/// its notes at the foot.
pub fn pages(flow: &Flow, design: &Design) -> Vec<Page> {
    let mut out = Vec::new();
    Maker::new(flow, design).go_on(&mut out, flow.start(), |_, _| false);
    out
}

impl Page {
    /// The state the next page begins in.
    pub(super) fn next(&self) -> State {
        self.boxes.last().map_or(self.from, |b| b.filled.next)
    }

    fn depth(&self) -> f64 {
        self.boxes.last().map_or(0.0, |b| b.filled.height)
    }
}

/// How far down the text of a page may go, and where its last line stands where it is full.
#[derive(Debug, Clone, Copy)]
struct Depth {
    height: f64,
    foot: f64,
}

pub(super) struct Maker<'a> {
    flow: &'a Flow,
    page: PageDesign,
    notes: Notes,
    grid: Option<(f64, f64)>,
    /// From one line of the text to the next.
    line: f64,
    /// How deep the letters of the text go under their line.
    deep: f64,
    whole: Depth,
}

impl<'a> Maker<'a> {
    pub fn new(flow: &'a Flow, design: &Design) -> Maker<'a> {
        let page = design.text_page();
        let text = design.look(&design.paragraph(TEXT, 0, &[]));
        // The first line of the grid is where the first line of the text stands.
        let (first, deep) = letters::reach(&text);
        let line = page.grid.unwrap_or(text.line_spacing).max(1.0);
        let height = (page.height - page.top - page.foot).max(1.0);
        let foot = first + ((height - deep - first + 0.01) / line).floor().max(0.0) * line;
        let grid = page.grid.map(|step| (first, step));
        Maker { flow, page, notes: design.foot(), grid, line, deep, whole: Depth { height, foot } }
    }

    /// Makes pages from a state on until the text is done, or until an
    /// opening is to begin that nothing is to be made for any more, by its
    /// number and the state it would begin in.
    pub fn go_on(&self, out: &mut Vec<Page>, from: State, enough: impl Fn(usize, &State) -> bool) {
        let mut next = from;
        while out.is_empty() || !self.is_done(&next) {
            if enough(out.len() + 1, &next) {
                return;
            }
            let before = next;
            out.extend(self.opening(out.len() + 1, next));
            next = out.last().map_or(next, Page::next);
            if next == before && !self.is_done(&before) {
                tracing::error!("pages hold nothing at {before:?}");
                return;
            }
        }
    }

    /// All the text and all the notes stand before this.
    fn is_done(&self, state: &State) -> bool {
        self.flow.is_done(&state.at) && state.owed.is_none()
    }

    /// A page from a state on, its text no deeper than is said.
    fn page(&self, number: usize, from: State, depth: Depth) -> Page {
        let design = &self.page;
        let sides = (design.inner, design.outer);
        let (left, right) = if at_left(number) { (sides.1, sides.0) } else { sides };
        let space = Space {
            width: (design.width - left - right).max(1.0),
            height: depth.height,
            grid: self.grid,
            line: self.line,
            foot: depth.foot,
            deep: self.deep,
        };
        // What is to begin at the right leaves a page at the left empty.
        let filled = if from.begins == Begins::Right && at_left(number) && from.owed.is_none() {
            Filled { next: from, seen: from.at.item, ..Filled::default() }
        } else {
            self.flow.fill(&from, &space, &self.notes)
        };
        let seen = filled.seen;
        let text = PageBox { x: left, y: design.top, space, filled };
        Page { number, width: design.width, height: design.height, from, boxes: vec![text], seen }
    }

    /// Text goes on from a page to the next, so that it is as full as it could be.
    fn goes_on(&self, page: &Page) -> bool {
        let next = page.next();
        next.begins == Begins::Text && !self.flow.is_done(&next.at)
    }

    /// The pages that are seen together from a state on: one at the right
    /// alone, or one at the left and that which faces it.
    fn opening(&self, number: usize, from: State) -> Vec<Page> {
        let first = self.page(number, from, self.whole);
        if !at_left(number) || self.is_done(&first.next()) {
            return vec![first];
        }
        if !self.page.even || !self.goes_on(&first) {
            let right = self.page(number + 1, first.next(), self.whole);
            return vec![first, right];
        }
        let shorter = |lines: usize| {
            let by = lines as f64 * self.line;
            Depth { height: self.whole.height - by, foot: self.whole.foot - by }
        };
        let mut best: Option<(f64, Vec<Page>)> = None;
        let mut seen = 0;
        for less in 0..=SHORTER {
            let left = match less {
                0 => first.clone(),
                _ => self.page(number, from, shorter(less)),
            };
            // One that is shorter than that is so for another reason, and the other need not be.
            let height = left.depth().max(shorter(SHORTER).height);
            let right = self.page(number + 1, left.next(), Depth { height, foot: height - self.deep });
            seen = seen.max(left.seen).max(right.seen);
            let apart = if self.goes_on(&right) { (left.depth() - right.depth()).abs() } else { 0.0 };
            if best.as_ref().is_none_or(|b| apart < b.0 - 0.5) {
                best = Some((apart, vec![left, right]));
            }
            if apart < self.line / 2.0 {
                break;
            }
        }
        let mut pages = best.map_or_else(Vec::new, |b| b.1);
        pages.iter_mut().for_each(|page| page.seen = seen);
        pages
    }
}
