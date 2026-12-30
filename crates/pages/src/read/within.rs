//! What is said of the design within one element of the document: it holds
//! in that and in all that stands under it, whatever kind of division it is
//! and however deep it stands, and nowhere else.
//!
//! Such an element has a design of its own, made of the one that holds where
//! it stands with its changes laid on that. So a length that was asked to be
//! more there is so much more than in what is about it, and one within
//! another has both. Under what is said within it lies what it has of kinds
//! that the document has not, where it is typeset by itself too
//! ([`KindsWithin`](super::adjusting::KindsWithin)): the list that its text is
//! read by goes with its design. Where it says something of its pages, it has pages of its
//! own, and begins one: but not where that is only their margins, which hold
//! for its text where it stands, on the pages it stands on (`Sheet::insets`).
//!
//! What is said of a style there is nearer to a text than what a box says of
//! all text in it ([`over_box`]).

use std::collections::BTreeMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use serde_json::Value;

use super::adjusting::{KindsWithin, Nearer};
use super::design::{Design, of_step};
use super::order::Stretch;
use super::settings::{Look, Said, is_whole, length_of, over};
use super::sheet::BoxDesign;
use glaukopis_document::kinds::{OwnKind, ordinary_in, with_more};

/// Where the changes of pages are in a design, and of which pages are used.
const OF_PAGES: [&str; 2] = ["pages/", "uses/"];

/// The margins of a page, which an element may say without having pages of its own.
const MARGINS: [&str; 4] = ["top", "foot", "inner", "outer"];

/// Whether a change makes the pages of an element others than those it stands on: whatever is
/// said of its pages but their margins, at either side (`pages/text/inner`, `pages/text/left/top`).
fn makes_pages(path: &str) -> bool {
    if !OF_PAGES.iter().any(|of| path.starts_with(of)) {
        return false;
    }
    let steps: Vec<&str> = path.split('/').collect();
    let margin = match steps.as_slice() {
        ["pages", _, margin] | ["pages", _, "left", margin] => MARGINS.contains(margin),
        _ => false,
    };
    !margin
}

/// What is said of styles within one element, each by its name.
type OfStyles = BTreeMap<String, Said>;

/// What of some changes is said of a style: `styles/text/size`.
fn of_styles(changes: &Said) -> OfStyles {
    let mut out = OfStyles::new();
    for (path, value) in changes {
        if let ["styles", style, name] = path.split('/').collect::<Vec<_>>().as_slice() {
            out.entry(of_step(style)).or_default().insert(of_step(name), value.clone());
        }
    }
    out
}

/// A design that holds within an element.
#[derive(Debug)]
pub struct Holds {
    pub design: Design,
    /// Tells it from every other.
    pub mark: u64,
    /// What was said of styles in the elements that it is made of, the nearest last. It is in the design already.
    of_styles: Vec<OfStyles>,
    /// The kinds that what stands in it is read by, where they are not those of the document alone: of an element that has a
    /// type of its own.
    kinds: Option<Arc<[OwnKind]>>,
}

impl Holds {
    fn of(design: Design, of_styles: Vec<OfStyles>, kinds: Option<Arc<[OwnKind]>>) -> Arc<Holds> {
        let mut h = DefaultHasher::new();
        serde_json::to_string(&design).unwrap_or_default().hash(&mut h);
        Arc::new(Holds { design, mark: h.finish(), of_styles, kinds })
    }

    /// A design with the changes of one more element laid on it. Gives back what of them could not be read too.
    fn with(
        about: &Design,
        of_styles_about: &[OfStyles],
        kinds: Option<Arc<[OwnKind]>>,
        changes: &Said,
    ) -> Option<(Arc<Holds>, Vec<String>)> {
        let about = serde_json::to_value(about).unwrap_or_default();
        let (design, left_out) = Design::changed(about, changes).ok()?;
        let read = changes.iter().filter(|(path, _)| !left_out.contains(path));
        let said = of_styles(&read.map(|(path, value)| (path.clone(), value.clone())).collect());
        let mut all = of_styles_about.to_vec();
        if !said.is_empty() {
            all.push(said);
        }
        Some((Holds::of(design, all, kinds), left_out))
    }

    /// A design with the kinds that an element has besides those of the document, `own`. How they look is said by a design,
    /// and so no nearer to a text than what a box says.
    fn with_kinds(
        about: &Design,
        of_styles: &[OfStyles],
        own: &[OwnKind],
        more: &KindsWithin,
    ) -> Option<(Arc<Holds>, Vec<String>)> {
        let about = serde_json::to_value(about).unwrap_or_default();
        let (design, left_out) = Design::changed(about, &more.said).ok()?;
        let kinds = with_more(own, &more.kinds);
        Some((Holds::of(design, of_styles.to_vec(), Some(kinds.into())), left_out))
    }
}

/// Lays over what a box says of all text in it what is said of the very styles that a paragraph there is of, within the
/// elements that it stands in, the nearest last: that is nearer to it than the box. What the box says nothing of the
/// paragraph has already; and also what is only so much more, or a part, of what it is laid over, where the box says no
/// more than that itself. No page begins within a box, whatever is said.
fn over_box(within: &[OfStyles], under: &mut Said, of_box: &Said, styles: &[&str]) {
    let is_hidden = |name: &str, value: &Value| {
        let mut by_box = of_box.iter().filter(|(other, _)| length_of(other) == length_of(name));
        name != "begins" && by_box.any(|(other, there)| is_whole(name, value) || is_whole(other, there))
    };
    for said in within {
        for said in styles.iter().filter_map(|style| said.get(*style)) {
            let hidden = said.iter().filter(|(name, value)| is_hidden(name, value));
            over(under, &hidden.map(|(name, value)| (name.clone(), value.clone())).collect());
        }
    }
}

impl Design {
    /// How a paragraph of a kind looks in a box: running text is of the style that the box says it is, and what the box says
    /// of its letters holds over that; and `within`, what is said within the element that it stands in, over both.
    pub fn in_box(&self, of: &BoxDesign, kind: &str, own: &[OwnKind], within: Option<&Said>) -> Look {
        let holds = within.and_then(|within| Some(Holds::with(self, &[], None, within)?.0));
        let design = holds.as_ref().map_or(self, |holds| &holds.design);
        let style = of.text_style.as_deref().filter(|_| kind == ordinary_in(own)).unwrap_or(kind);
        let mut said = design.paragraph(style, 0, own);
        over(&mut said, &of.style);
        if let Some(holds) = &holds {
            over_box(&holds.of_styles, &mut said, &of.style, &[style]);
        }
        design.look(&said)
    }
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
    /// `own` are the kinds of the document.
    pub fn of(row: &[Stretch], whole: &Design, own: &[OwnKind], nearer: &Nearer) -> Within {
        let mut out = Within::default();
        let Nearer { within: said, kinds_within: kinds, .. } = nearer;
        if !row.iter().any(|of| of.element.is_some_and(|id| said.contains_key(id) || kinds.contains_key(id))) {
            return out;
        }
        // Those that the next may stand under, the nearest last, each with the design that holds in it.
        let mut open: Vec<(u8, usize)> = Vec::new();
        for (n, stretch) in row.iter().enumerate() {
            while open.last().is_some_and(|over| over.0 >= stretch.depth) {
                open.pop();
            }
            let over = open.last().map_or(0, |over| over.1);
            let (holds, left_out) = out.laid(over, stretch, whole, Some(own), nearer);
            out.left_out.extend(left_out);
            let changes = stretch.element.and_then(|id| said.get(id));
            if changes.is_some_and(|changes| changes.keys().any(|path| makes_pages(path))) {
                out.paged.push(n);
            }
            open.push((stretch.depth, holds));
            out.of.push(holds);
        }
        out
    }

    /// The number of the design that holds in an element, where another does in what it stands in, by its number: that one
    /// with what the element has of kinds besides those of the document, `own`, laid on it where these are given, and then
    /// with what is said within the element. Gives back what of it could not be read too.
    fn laid(
        &mut self,
        over: usize,
        stretch: &Stretch,
        whole: &Design,
        own: Option<&[OwnKind]>,
        nearer: &Nearer,
    ) -> (usize, Vec<String>) {
        let (mut holds, mut unread) = (over, Vec::new());
        let Some(id) = stretch.element else { return (holds, unread) };
        if let Some((own, more)) = own.zip(nearer.kinds_within.get(id)) {
            let about = self.design(holds).unwrap_or(whole);
            if let Some((with, left_out)) = Holds::with_kinds(about, self.of_styles(holds), own, more) {
                self.designs.push(with);
                unread.extend(left_out);
                holds = self.designs.len();
            }
        }
        if let Some(changes) = nearer.within.get(id).filter(|changes| !changes.is_empty()) {
            let about = self.design(holds).unwrap_or(whole);
            if let Some((with, left_out)) = Holds::with(about, self.of_styles(holds), self.kinds_of(holds), changes) {
                self.designs.push(with);
                unread.extend(left_out);
                holds = self.designs.len();
            }
        }
        (holds, unread)
    }

    /// Has it known of every element which design holds in it, of so many as there are.
    pub(super) fn fill(&mut self, elements: usize) {
        if self.of.len() < elements {
            self.of.resize(elements, 0);
        }
    }

    /// Takes in one more design, and gives back its number. `made_of` is the number of the one that it was made of, in
    /// whose elements it holds too: what stands in it is read by the same kinds.
    pub(super) fn add(&mut self, design: Design, made_of: usize) -> usize {
        self.designs.push(Holds::of(design, self.of_styles(made_of).to_vec(), self.kinds_of(made_of)));
        self.designs.len()
    }

    /// The same of the design of an element that has a type of its own, which is made of no other, with the kinds of that
    /// element where those are not the document's.
    pub(super) fn add_typed(&mut self, design: Design, kinds: Option<&[OwnKind]>) -> usize {
        self.designs.push(Holds::of(design, Vec::new(), kinds.map(Arc::from)));
        self.designs.len()
    }

    /// Says which design holds in an element.
    pub(super) fn set(&mut self, element: usize, by: usize) {
        self.of[element] = by;
    }

    /// Has a design hold in some elements, the first of which all the others stand under, with what is said within any
    /// of them laid over it; and with what they have of kinds besides those of the document, where these are given.
    pub(super) fn hold(
        &mut self,
        row: &[Stretch],
        which: std::ops::Range<usize>,
        by: usize,
        whole: &Design,
        own: Option<&[OwnKind]>,
        nearer: &Nearer,
    ) {
        let mut open: Vec<(u8, usize)> = Vec::new();
        for n in which {
            while open.last().is_some_and(|over| over.0 >= row[n].depth) {
                open.pop();
            }
            let over = open.last().map_or(by, |over| over.1);
            // What could not be read was told of already.
            let (holds, _) = self.laid(over, &row[n], whole, own, nearer);
            open.push((row[n].depth, holds));
            self.of[n] = holds;
        }
    }

    /// A design by its number; none for that of the document.
    pub fn design(&self, nth: usize) -> Option<&Design> {
        self.designs.get(nth.checked_sub(1)?).map(|holds| &holds.design)
    }

    /// The kinds that go with a design, by its number, where they are not those of the document.
    pub(super) fn kinds_of(&self, nth: usize) -> Option<Arc<[OwnKind]>> {
        self.designs.get(nth.checked_sub(1)?)?.kinds.clone()
    }

    /// The kinds that an element is read by, where they are not those of the document.
    pub(super) fn kinds_in(&self, element: usize) -> Option<&[OwnKind]> {
        self.designs.get(self.nth(element).checked_sub(1)?)?.kinds.as_deref()
    }

    /// What was said of styles in the elements that a design is made of, by its number, the nearest last.
    fn of_styles(&self, nth: usize) -> &[OfStyles] {
        nth.checked_sub(1).and_then(|nth| self.designs.get(nth)).map_or(&[], |holds| &holds.of_styles)
    }

    /// Lays what is said within the elements that a design holds in, by its number, over what a box says of all text in it
    /// ([`over_box`]): of a paragraph of these styles.
    pub(super) fn over_box(&self, nth: usize, under: &mut Said, of_box: &Said, styles: &[&str]) {
        over_box(self.of_styles(nth), under, of_box, styles);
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

#[cfg(test)]
mod tests {
    use super::makes_pages;

    #[test]
    fn only_the_margins_of_pages_are_said_without_pages_of_ones_own() {
        for path in ["pages/text/inner", "pages/opening/top", "pages/text/left/outer", "styles/text/size"] {
            assert!(!makes_pages(path), "{path}");
        }
        for path in ["pages/text/width", "pages/text/boxes/text/columns", "pages/text/left/ground", "uses/level-1/page"]
        {
            assert!(makes_pages(path), "{path}");
        }
    }
}
