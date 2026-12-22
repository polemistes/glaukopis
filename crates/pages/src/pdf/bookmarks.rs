//! The elements of a document as the bookmarks of its PDF: in their order,
//! each under the one that it stands in however deep that is, and called as a
//! contents calls it (`made.rs`), whether the document has one or not.

use krilla::outline::{Outline, OutlineNode};

use super::super::drawing;
use super::super::leads::Where;
use super::super::ready::To;

/// Each page so much further in on its sheet than what is printed past its edge (`super::place`).
pub(super) fn of(leads: &Where, further: &[f64]) -> Outline {
    let elements = &leads.flow.read.elements;
    // Each that is listed and is printed somewhere, with those right under it.
    let mark = |n: usize| {
        let place = super::place(&drawing::destination(leads, &To::Element(n))?, further)?;
        Some(OutlineNode::new(elements[n].listed.clone()?, place))
    };
    let marks: Vec<Option<OutlineNode>> = (0..elements.len()).map(mark).collect();
    let mut under: Vec<Vec<usize>> = vec![Vec::new(); elements.len()];
    let mut top = Vec::new();
    for n in (0..elements.len()).filter(|&n| marks[n].is_some()) {
        // What stands in one that is not among them stands under what that is in.
        let over = std::iter::successors(elements[n].over, |&over| elements[over].over);
        match over.into_iter().find(|&over| marks[over].is_some()) {
            Some(over) => under[over].push(n),
            None => top.push(n),
        }
    }
    let mut out = Outline::new();
    top.iter().filter_map(|&n| whole(n, &marks, &under)).for_each(|mark| out.push_child(mark));
    out
}

fn whole(n: usize, marks: &[Option<OutlineNode>], under: &[Vec<usize>]) -> Option<OutlineNode> {
    let mut mark = marks[n].clone()?;
    under[n].iter().filter_map(|&n| whole(n, marks, under)).for_each(|of| mark.push_child(of));
    Some(mark)
}
