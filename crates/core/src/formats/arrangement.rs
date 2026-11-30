//! An arrangement: how a page is divided into frames (ADR 0153). A frame is
//! split across or down into parts by shares, or it is a frame that holds
//! something: the heading, the next thing of what the element holds, one
//! of what the header and the footer can hold. No arrangement is the
//! ordinary page, one frame that holds the heading and what follows and
//! runs on, which is set exactly as before there were arrangements.
//!
//! Every field of a frame is always written, and a look's changes take an
//! arrangement whole (`templates::chain`, `look/changes.ts`), so that one
//! laid over another never mixes the two.

use serde::{Deserialize, Serialize};

use super::{Item, Length};

/// How a frame is split into its parts.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Split {
    /// Side by side.
    #[default]
    Across,
    /// One over the other.
    Down,
}

/// What a frame holds.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Holds {
    /// The name of the element, where it is printed.
    Heading,
    /// The heading, then the next thing: the one frame of the ordinary page.
    HeadingAndNext,
    /// The next thing of what the element holds: a piece of its own text, or
    /// an element under it with all under that.
    #[default]
    Next,
    /// One of what the header and the footer can hold (`item`).
    Item,
}

/// What happens when a frame is given more than it has room for.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum TooMuch {
    /// The frame grows, and the page goes on to the next.
    #[default]
    RunsOn,
    /// What does not fit is cut at the frame's foot.
    NotShown,
    /// Made smaller until it fits, down to the frame's smallest share, and
    /// then cut.
    Smaller,
}

/// Where what a frame holds stands in its height.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Stands {
    #[default]
    Top,
    Middle,
    Foot,
}

/// A frame: split into parts, or holding something.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Frame {
    /// How it is split, where it has parts.
    pub split: Split,
    /// The share of each part, as many as there are parts; nought for a part
    /// that takes the room what it holds needs.
    pub shares: Vec<f32>,
    /// Its parts; none for a frame that holds something.
    pub parts: Vec<Frame>,
    /// Of a split across whose parts hold the next thing: the text runs from
    /// one part into the next, as columns.
    pub flows: bool,
    pub holds: Holds,
    /// What it holds where it holds an item of the header and the footer.
    pub item: Option<Item>,
    pub too_much: TooMuch,
    /// The smallest share of its size that what it holds is made to.
    pub smallest: f32,
    pub stands: Stands,
}

impl Default for Frame {
    fn default() -> Self {
        Frame {
            split: Split::Across,
            shares: Vec::new(),
            parts: Vec::new(),
            flows: false,
            holds: Holds::Next,
            item: None,
            too_much: TooMuch::RunsOn,
            smallest: 0.5,
            stands: Stands::Top,
        }
    }
}

impl Frame {
    /// A frame that holds something.
    pub fn holding(holds: Holds) -> Self {
        Frame { holds, ..Frame::default() }
    }

    /// A frame split into parts of equal share.
    pub fn split(split: Split, parts: Vec<Frame>) -> Self {
        Frame { split, shares: vec![1.0; parts.len()], parts, ..Frame::default() }
    }

    /// A frame split into parts of the given shares.
    pub fn shared(split: Split, parts: Vec<(f32, Frame)>) -> Self {
        let (shares, parts) = parts.into_iter().unzip();
        Frame { split, shares, parts, ..Frame::default() }
    }

    /// Whether it holds something, rather than being split.
    pub fn is_leaf(&self) -> bool {
        self.parts.is_empty()
    }

    /// The share of each part, made whole: one for each part, nought for one
    /// that takes what it needs.
    pub fn shares(&self) -> Vec<f32> {
        (0..self.parts.len())
            .map(|i| self.shares.get(i).copied().filter(|s| s.is_finite() && *s >= 0.0).unwrap_or(1.0))
            .collect()
    }

    /// Whether its text runs from one part into the next: a split across of
    /// parts that all hold the next thing.
    pub fn runs_across(&self) -> bool {
        self.flows
            && self.split == Split::Across
            && self.parts.len() > 1
            && self.parts.iter().all(|p| p.is_leaf() && p.holds == Holds::Next)
    }

    /// Whether the text runs from part to part in it or in any frame within it.
    pub fn runs_anywhere(&self) -> bool {
        self.runs_across() || self.parts.iter().any(Frame::runs_anywhere)
    }

    /// The frames that hold something, in the order they are read: across
    /// from the left, down from the top, each split before what follows it.
    /// A split whose text runs from one part into the next is one of them.
    pub fn leaves(&self) -> Vec<&Frame> {
        let mut out = Vec::new();
        self.gather(&mut out);
        out
    }

    fn gather<'a>(&'a self, out: &mut Vec<&'a Frame>) {
        if self.is_leaf() || self.runs_across() {
            out.push(self);
        } else {
            for p in &self.parts {
                p.gather(out);
            }
        }
    }

    /// What it holds, where it is one of the frames that are read as one.
    pub fn holds(&self) -> Holds {
        if self.runs_across() { Holds::Next } else { self.holds }
    }
}

/// An arrangement of a page.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Arrangement {
    /// The id of one that comes with the program; empty for one's own.
    pub id: String,
    /// Its name, where it is one's own.
    pub name: String,
    /// The frames take the whole page, past its margins.
    pub whole_page: bool,
    /// The room between two frames.
    pub gap: Length,
    pub frame: Frame,
}

impl Default for Arrangement {
    fn default() -> Self {
        Arrangement {
            id: String::new(),
            name: String::new(),
            whole_page: false,
            gap: Length::cm(0.5),
            frame: Frame::holding(Holds::HeadingAndNext),
        }
    }
}

impl Arrangement {
    /// Whether it is the ordinary page: one frame that holds the heading and
    /// what follows, and runs on, within the margins.
    pub fn is_ordinary(&self) -> bool {
        !self.whole_page
            && self.frame.is_leaf()
            && self.frame.holds == Holds::HeadingAndNext
            && self.frame.too_much == TooMuch::RunsOn
            && self.frame.stands == Stands::Top
    }

    /// Whether a frame of it holds the name of the element.
    pub fn has_heading(&self) -> bool {
        self.frame.leaves().iter().any(|f| matches!(f.holds(), Holds::Heading | Holds::HeadingAndNext))
    }

    /// The ids of those that come with the program, in the order they are offered.
    pub const GIVEN: [&'static str; 9] = [
        "text",
        "two-columns",
        "three-columns",
        "heading-over-one",
        "heading-over-two",
        "heading-over-three",
        "heading-over-six",
        "picture-beside-words",
        "whole-page",
    ];

    /// One that comes with the program, by its id.
    pub fn given(id: &str) -> Option<Arrangement> {
        use Holds::*;
        let next = || Frame::holding(Next);
        let heading = || Frame::holding(Heading);
        let columns = |n: usize| Frame { flows: true, ..Frame::split(Split::Across, (0..n).map(|_| next()).collect()) };
        // The heading over the rest, which takes the room the heading leaves.
        let over = |rest: Frame| Frame::shared(Split::Down, vec![(0.0, heading()), (1.0, rest)]);
        let frame = match id {
            "text" => Frame::holding(HeadingAndNext),
            "two-columns" => Frame::shared(Split::Down, vec![(0.0, heading()), (1.0, columns(2))]),
            "three-columns" => Frame::shared(Split::Down, vec![(0.0, heading()), (1.0, columns(3))]),
            "heading-over-one" => over(next()),
            "heading-over-two" => over(Frame::split(Split::Across, vec![next(), next()])),
            "heading-over-three" => over(Frame::split(Split::Across, vec![next(), next(), next()])),
            "heading-over-six" => over(Frame::split(
                Split::Down,
                vec![
                    Frame::split(Split::Across, vec![next(), next(), next()]),
                    Frame::split(Split::Across, vec![next(), next(), next()]),
                ],
            )),
            "picture-beside-words" => over(Frame::shared(Split::Across, vec![(2.0, next()), (1.0, next())])),
            "whole-page" => Frame::holding(Next),
            _ => return None,
        };
        Some(Arrangement { id: id.to_owned(), whole_page: id == "whole-page", frame, ..Arrangement::default() })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_frames_are_read_across_from_the_left_and_down_from_the_top() {
        let six = Arrangement::given("heading-over-six").unwrap();
        let leaves = six.frame.leaves();
        assert_eq!(leaves.len(), 7);
        assert_eq!(leaves[0].holds(), Holds::Heading);
        assert!(leaves[1..].iter().all(|f| f.holds() == Holds::Next));
        // Columns are one frame for what is given to them.
        let two = Arrangement::given("two-columns").unwrap();
        assert_eq!(two.frame.leaves().len(), 2);
    }

    #[test]
    fn the_ordinary_page_is_the_text_alone() {
        assert!(Arrangement::default().is_ordinary());
        assert!(Arrangement::given("text").unwrap().is_ordinary());
        assert!(!Arrangement::given("heading-over-one").unwrap().is_ordinary());
        assert!(!Arrangement::given("whole-page").unwrap().has_heading());
        for id in Arrangement::GIVEN {
            assert!(Arrangement::given(id).is_some(), "{id}");
        }
    }

    #[test]
    fn every_field_of_a_frame_is_written_so_that_one_is_taken_whole() {
        let written = serde_json::to_value(Frame::default()).unwrap();
        for key in ["split", "shares", "parts", "flows", "holds", "item", "tooMuch", "smallest", "stands"] {
            assert!(written.get(key).is_some(), "{key}: {written}");
        }
    }
}
