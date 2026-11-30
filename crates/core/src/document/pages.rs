//! What a page of frames holds, and which frame takes it (ADR 0153).
//!
//! A page is begun by an element; what it holds, in order, is the name of
//! that element, the pieces of its own text between the breaks that are
//! column breaks elsewhere, and then each element that follows it and
//! begins no page, with all under that. The name goes to the first frame
//! that holds the heading, and nowhere where none does; the things go one
//! to each frame that holds the next thing, in the order the frames are
//! read, the last taking the rest. In the PDF a page break in what a page
//! holds begins a page of the same frames (`export::arranged`).

use std::ops::Range;

use super::{Block, BreakKind, Section};
use crate::formats::arrangement::{Arrangement, Holds};

/// Where what a page holds goes: the frame of the name, where it has one,
/// and the frame of each thing, each as its place among the frames that
/// hold something (`Frame::leaves`).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Laid {
    pub heading: Option<usize>,
    pub things: Vec<usize>,
}

/// Which frame takes the name, and which each of so many things.
pub fn lay(arrangement: &Arrangement, things: usize) -> Laid {
    let leaves = arrangement.frame.leaves();
    let heading = leaves.iter().position(|f| matches!(f.holds(), Holds::Heading | Holds::HeadingAndNext));
    let next: Vec<usize> = leaves
        .iter()
        .enumerate()
        .filter(|(_, f)| matches!(f.holds(), Holds::Next | Holds::HeadingAndNext))
        .map(|(i, _)| i)
        .collect();
    let things = match next.last() {
        Some(&last) => (0..things).map(|i| next.get(i).copied().unwrap_or(last)).collect(),
        None => Vec::new(),
    };
    Laid { heading, things }
}

/// The pieces of a text between its column breaks, those with nothing in
/// them left out.
pub fn pieces(blocks: &[Block]) -> Vec<Vec<Block>> {
    blocks
        .split(|b| matches!(b, Block::Break { what: BreakKind::Column }))
        .filter(|p| !p.is_empty())
        .map(<[Block]>::to_vec)
        .collect()
}

/// The things that follow the element that begins a page, among the
/// sections after it: each an element with all under it.
pub fn things(followers: &[Section]) -> Vec<Range<usize>> {
    let Some(first) = followers.first() else { return Vec::new() };
    let depth = followers.iter().map(Section::depth).min().unwrap_or(first.depth());
    let mut out: Vec<Range<usize>> = Vec::new();
    for (i, s) in followers.iter().enumerate() {
        match out.last_mut() {
            Some(last) if s.depth() > depth => last.end = i + 1,
            _ => out.push(i..i + 1),
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::document::Inline;
    use crate::formats::arrangement::{Frame, Split};

    fn given(id: &str) -> Arrangement {
        Arrangement::given(id).unwrap()
    }

    #[test]
    fn the_name_goes_to_the_frame_of_the_heading_and_the_things_one_to_a_frame() {
        assert_eq!(lay(&given("heading-over-three"), 2), Laid { heading: Some(0), things: vec![1, 2] });
        // More things than frames: the last takes the rest.
        assert_eq!(lay(&given("heading-over-two"), 4), Laid { heading: Some(0), things: vec![1, 2, 2, 2] });
        // The ordinary page's one frame takes the name and everything.
        assert_eq!(lay(&given("text"), 3), Laid { heading: Some(0), things: vec![0, 0, 0] });
        // No frame for the name: it is not printed.
        assert_eq!(lay(&given("whole-page"), 1), Laid { heading: None, things: vec![0] });
        // Six in two rows, read across and then down.
        assert_eq!(lay(&given("heading-over-six"), 6).things, vec![1, 2, 3, 4, 5, 6]);
        // Columns are one frame.
        assert_eq!(lay(&given("two-columns"), 3), Laid { heading: Some(0), things: vec![1, 1, 1] });
        // A frame of the header's items only takes nothing.
        let items = Arrangement { frame: Frame::holding(Holds::Item), ..Arrangement::default() };
        assert_eq!(lay(&items, 2), Laid { heading: None, things: vec![] });
        // Read across before down, each split before what follows it.
        let odd = Arrangement {
            frame: Frame::split(
                Split::Across,
                vec![
                    Frame::split(Split::Down, vec![Frame::holding(Holds::Heading), Frame::holding(Holds::Next)]),
                    Frame::holding(Holds::Next),
                ],
            ),
            ..Arrangement::default()
        };
        assert_eq!(lay(&odd, 2), Laid { heading: Some(0), things: vec![1, 2] });
    }

    #[test]
    fn a_text_is_divided_by_its_column_breaks() {
        let p = |w: &str| Block::paragraph(vec![Inline::Text { text: w.into(), marks: Default::default() }]);
        let col = Block::Break { what: BreakKind::Column };
        let page = Block::Break { what: BreakKind::Page };
        let got = pieces(&[col.clone(), p("a"), p("b"), col.clone(), col.clone(), p("c"), page.clone()]);
        assert_eq!(got, vec![vec![p("a"), p("b")], vec![p("c"), page]]);
        assert!(pieces(&[]).is_empty());
    }

    #[test]
    fn each_element_that_follows_is_one_thing_with_all_under_it() {
        let at = |depth: u8| Section { level: depth, depth, ..Section::default() };
        assert_eq!(things(&[at(2), at(3), at(3), at(2), at(2), at(4)]), vec![0..3, 3..4, 4..6]);
        assert!(things(&[]).is_empty());
    }
}
