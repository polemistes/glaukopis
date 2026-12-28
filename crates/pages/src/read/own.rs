//! A text of its own: an element that a box shows, with all that is under it.
//!
//! It is as a new document. The element is at the top of it, so that its name
//! is a title and no heading, but where the box says that it is printed
//! (`heading` of [`BoxDesign`](super::sheet::BoxDesign)). Its levels are counted
//! from it, and what stands in it is counted by itself. It has the design of
//! the document whose pages it stands on, without the levels and the other
//! parts of that, and with no numbers; or that of a document type of its own,
//! where the writer gave it one ([`Nearer::types`](super::adjusting::Nearer)). What is
//! said within it is laid over either.
//!
//! What something of it is by where it stands in the tree of the document
//! is kept beside that ([`ByTree`]), for a contents that lists it among the rest.

use std::collections::HashMap;

use super::adjusting::Nearer;
use super::carried::{Pages, Settled, Taken};
use super::design::{Design, DownTo};
use super::order::{ByTree, Stretch, settle_levels};
use super::within::Within;

/// The elements of a text of its own, by their numbers in the row: from the one at the top up to the first after it.
pub(super) fn reach(row: &[Stretch], top: usize) -> std::ops::Range<usize> {
    let under = row[top + 1..].iter().take_while(|stretch| stretch.depth > row[top].depth).count();
    top..top + 1 + under
}

/// The design of a document as a text of its own on its pages has it.
fn without_levels(design: &Design) -> Design {
    let mut own = design.clone();
    (own.levels, own.others) = (Vec::new(), Vec::new());
    own.parts.clear();
    for (_, said) in own.styles.iter_mut().filter(|(name, _)| name.starts_with("heading")) {
        said.remove("numbered");
    }
    // Its pages are those of the document.
    if !matches!(own.notes.again, DownTo::Page(_)) {
        own.notes.again = DownTo::default();
    }
    own.notes.ends = DownTo::default();
    // Those of the document type do not reach it (`Numbered::of`).
    own.numberings.clear();
    own
}

/// Settles what everything is in each text of its own, and which design holds there.
pub(super) fn settle(
    row: &mut [Stretch],
    settled: &mut [Settled],
    within: &mut Within,
    whole: &Design,
    nearer: &Nearer,
) {
    let tops: Vec<usize> = (0..row.len()).filter(|&n| settled[n].taken.is_some()).collect();
    if tops.is_empty() {
        return;
    }
    within.fill(row.len());
    // Many texts stand on the pages of one design, and have the same of it.
    let mut known: HashMap<usize, usize> = HashMap::new();
    for top in tops {
        let reach = reach(row, top);
        let heading = settled[top].taken.as_ref().is_some_and(|taken: &Taken| taken.how.heading);
        let typed = row[top].element.and_then(|id| nearer.types.get(id));
        let place = settled[top].over.map_or(0, |over| within.nth(over));
        let by = match typed {
            Some(design) => within.add(design.clone(), None),
            None => *known.entry(place).or_insert_with(|| {
                let own = without_levels(within.design(place).unwrap_or(whole));
                within.add(own, Some(place))
            }),
        };
        let usual = within.nth(top);
        within.hold(row, reach.clone(), by, whole, &nearer.within);
        settled[top].text_design = Some(within.nth(top));
        // Its name stands where it does in the tree, as a heading there.
        if heading && typed.is_none() {
            within.set(top, usual);
        }
        for n in reach.clone() {
            let there = &row[n];
            let by_tree = ByTree { is: there.is.clone(), level: there.level };
            row[n].by_tree.get_or_insert(by_tree);
            (settled[n].text, settled[n].again) = (Some(top), false);
        }
        let design = within.design(settled[top].text_design.unwrap_or_default()).unwrap_or(whole);
        settle_levels(&mut row[reach.clone()], design, heading);
        // An element of it has pages of its own where the document says so of that one, and they have a box for the text.
        let Some(id) = row[top].element else { continue };
        for n in reach.skip(1) {
            let Some(used) = row[n].element.and_then(|id| whole.uses.get(&format!("#{id}"))) else { continue };
            let pages = Pages::of(whole, 0, Some(used));
            if pages.has_on(0, |of| of.carries.element() == Some(id) && !of.same) {
                settled[n].pages = Some(pages);
            }
        }
    }
}
