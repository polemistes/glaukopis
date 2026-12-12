//! What is said of the design within one element of the document: it holds
//! in that and in all that stands under it, whatever kind of division it is
//! and however deep it stands, and nowhere else.
//!
//! Such an element has a design of its own, made of the one that holds where
//! it stands with its changes laid on that. So a length that was asked to be
//! more there is so much more than in what is about it, and one within
//! another has both. Where it says something of its pages, it has pages of its
//! own, and begins one.

use std::collections::BTreeMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use super::design::Design;
use super::order::Stretch;
use super::settings::Said;

/// Where the changes of pages are in a design, and of which pages are used.
const OF_PAGES: [&str; 2] = ["pages/", "uses/"];

/// A design that holds within an element.
#[derive(Debug)]
pub struct Holds {
    pub design: Design,
    /// Tells it from every other.
    pub mark: u64,
}

/// Which design holds in each element of a document.
#[derive(Debug, Default)]
pub struct Within {
    /// Those that hold within some element, counted from 1: 0 is that of the document.
    pub designs: Vec<Arc<Holds>>,
    /// Which holds in each element, by its number in the row; empty where that of the document holds in all.
    of: Vec<usize>,
    /// The elements that say something of their pages themselves.
    paged: Vec<usize>,
    /// The paths of what could not be read.
    pub left_out: Vec<String>,
}

impl Within {
    pub fn of(row: &[Stretch], whole: &Design, said: &BTreeMap<String, Said>) -> Within {
        let mut out = Within::default();
        if !row.iter().any(|stretch| stretch.element.is_some_and(|id| said.contains_key(id))) {
            return out;
        }
        // Those that the next may stand under, the nearest last, each with the design that holds in it.
        let mut open: Vec<(u8, usize)> = Vec::new();
        for (n, stretch) in row.iter().enumerate() {
            while open.last().is_some_and(|over| over.0 >= stretch.depth) {
                open.pop();
            }
            let mut holds = open.last().map_or(0, |over| over.1);
            if let Some(changes) = stretch.element.and_then(|id| said.get(id)).filter(|changes| !changes.is_empty()) {
                let about = serde_json::to_value(out.design(holds).unwrap_or(whole)).unwrap_or_default();
                if let Ok((design, left_out)) = Design::changed(about, changes) {
                    let mut h = DefaultHasher::new();
                    serde_json::to_string(&design).unwrap_or_default().hash(&mut h);
                    out.designs.push(Arc::new(Holds { design, mark: h.finish() }));
                    out.left_out.extend(left_out);
                    holds = out.designs.len();
                }
                if changes.keys().any(|path| OF_PAGES.iter().any(|of| path.starts_with(of))) {
                    out.paged.push(n);
                }
            }
            open.push((stretch.depth, holds));
            out.of.push(holds);
        }
        out
    }

    /// A design by its number; none for that of the document.
    pub fn design(&self, nth: usize) -> Option<&Design> {
        self.designs.get(nth.checked_sub(1)?).map(|holds| &holds.design)
    }

    /// The number of the design that holds in an element.
    pub fn nth(&self, element: usize) -> usize {
        self.of.get(element).copied().unwrap_or(0)
    }

    /// Whether an element says something of its pages, and so has some of its own.
    pub fn has_pages(&self, element: usize) -> bool {
        self.paged.contains(&element)
    }
}
