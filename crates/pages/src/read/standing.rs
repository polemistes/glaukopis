//! How a picture or a table is to stand, by what is said of it: in the style `figure` or `table`, and in the text.
//! What it comes to in the room there is, is `figure.rs`.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use super::design::Design;
use super::settings::{self, Said};
use super::shapes::{Around, Shape};

/// The style of pictures in the text.
pub const FIGURE: &str = "figure";
/// The ink of one that is printed in one, where nobody says which: that of the text.
pub(crate) const INK: &str = "@text";
/// As high in parts of its width as a picture is thought to be that is not there.
pub(crate) const TALL: f64 = 0.66;

/// Where what is said of a picture stands.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CaptionAt {
    #[default]
    Under,
    Over,
    Beside,
    /// On the picture itself, at its foot.
    On,
}

/// In which colours a picture is printed.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Tone {
    /// Its own.
    #[default]
    Own,
    Grey,
    /// One, from that to the paper: `ink`.
    Ink,
}

/// How a picture stands in the text, beside what is said of a paragraph.
/// Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Standing {
    /// How much of the width of the text it takes, where the writer has not said; in parts of one.
    pub wide: f64,
    /// So wide, however wide the text is; and how much more than it would be, by the same name.
    pub width: Option<f64>,
    /// So high, whatever its own shape is: what is too much of it is cut away.
    pub height: Option<f64>,
    pub more: BTreeMap<String, f64>,
    /// Which part of it is seen where not all is: 0 for its left side and its top, 1 for its right
    /// side and its foot; and how much larger it is than it must be to fill its room.
    pub show_x: f64,
    pub show_y: f64,
    pub enlarged: f64,
    pub tone: Tone,
    /// The colour it is printed in, where that is one.
    pub ink: String,
    /// How much of it shows, 1 for all; through the rest what is behind it is seen.
    pub opacity: f64,
    /// A colour in it that is seen through, from its edges inwards (`cleared.rs`), and how near to that another may be
    /// to go with it, in parts of how far black is from white.
    pub transparent: Option<String>,
    pub tolerance: f64,
    /// It is turned a quarter, and stands by itself on a page: a table or a picture that is wider
    /// than the text is.
    pub sideways: bool,
    /// The text goes beside it, and how.
    pub around: Around,
    /// How far from it the text then keeps.
    pub away: f64,
    pub shape: Shape,
    /// It is turned about its middle, by so many degrees to the right.
    pub turn: f64,
    pub caption_at: CaptionAt,
    /// Between it and what is said of it.
    pub caption_room: f64,
    /// Between those that stand beside each other.
    pub apart: f64,
    /// Where it has no room the text goes on, and it stands at the top of
    /// the next column or page; else the text ends before it.
    pub put_off: bool,
}

impl Default for Standing {
    fn default() -> Self {
        Standing {
            wide: 1.0,
            width: None,
            height: None,
            more: BTreeMap::new(),
            show_x: 0.5,
            show_y: 0.5,
            enlarged: 1.0,
            tone: Tone::Own,
            ink: INK.into(),
            opacity: 1.0,
            transparent: None,
            tolerance: 0.1,
            sideways: false,
            around: Around::None,
            away: 12.0,
            shape: Shape::Square,
            turn: 0.0,
            caption_at: CaptionAt::Under,
            caption_room: 6.0,
            apart: 12.0,
            put_off: true,
        }
    }
}

impl Design {
    /// How a picture or a table stands of which this is said.
    pub fn standing(&self, said: &Said) -> Standing {
        let mut stands: Standing = settings::read(said);
        self.name_colour(&mut stands.ink);
        stands.transparent.iter_mut().for_each(|of| self.name_colour(of));
        stands
    }
}

/// How wide one of several that stand beside each other was asked to be on the
/// pages, by itself: so wide, or so much of the width of the text, and so much
/// more than that, or than it would else be. What the text says of its width
/// holds where nothing was asked there.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct OwnWidth {
    pub width: Option<f64>,
    pub wide: Option<f64>,
    pub more: f64,
}

impl OwnWidth {
    /// What was asked of the width of a picture or a table on the pages, by
    /// what was said there by hand, and what it came to with all else said of it.
    pub(super) fn of(by_hand: &[&Said], stands: &Standing) -> Option<OwnWidth> {
        let says = |name: &str| by_hand.iter().any(|said| said.get(name).is_some_and(|value| !value.is_null()));
        if !says("width") && !says("wide") {
            return None;
        }
        let more = stands.more.get("width").copied().unwrap_or(0.0);
        Some(OwnWidth { width: stands.width, wide: says("wide").then_some(stands.wide), more })
    }

    pub(crate) fn key(self) -> (Option<u64>, Option<u64>, u64) {
        (self.width.map(f64::to_bits), self.wide.map(f64::to_bits), self.more.to_bits())
    }
}
