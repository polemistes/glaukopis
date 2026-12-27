//! How a page is made: its size, its margins, and the boxes on it, each with
//! what it carries.
//!
//! A design of a page is a set that is said ([`Said`]), as a style is, laid
//! over the one it is based on, which is `text` where nothing else is said;
//! what is otherwise at a page at the left is said in `left`. Every design
//! has a box named `text` that carries the running text within the margins,
//! until it is let go of with a null.
//!
//! A box is placed from the edges of the page or from its margins. What is
//! not said of its place follows from the rest, or from how much is in it.
//! One that is said to stand by its line has no place of its own: there is
//! one such box for each thing that it carries, at the height of the line
//! that thing belongs to (`margin.rs`).

use std::collections::BTreeMap;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use super::adjusting::{DESIGN, DRAWN, ORDER};
use super::behind::Behind;
use super::design::{Design, TEXT, step_of};
use super::heads::Head;
use super::settings::{Align, Begins, Edge, Edges, Look, Pad, Said, asked, edges, more, read};
use super::shapes::{Around, Shape};
use glaukopis_document::{Document, Inline};

/// The style that the text in a box is of, by its name, among what the box says of its letters.
pub const TEXT_STYLE: &str = "textStyle";

/// What is said of pages by a set that is not read into [`PageDesign`].
pub(crate) const BASED: &str = "based";
pub const LEFT: &str = "left";
pub(crate) const BOXES: &str = "boxes";
/// A design of pages that is one page's own, laid by hand: what is said of that page alone is said in it (`laying.rs`).
pub const OWN: &str = "own";
/// The same, where that page is one of those that come again, and was only changed by hand: it hangs together with them,
/// and is none that the writer has put among them.
pub const CHANGED: &str = "changed";
/// What the writer calls a design of pages that was made of a page.
pub const NAME: &str = "name";
/// No page is less wide or high than this.
const LEAST: f64 = 10.0;
/// A box has no more columns than this, whatever is said.
const MOST_COLUMNS: u32 = 100;

/// What a box carries.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Carries {
    /// Nothing: it is a ground, or a frame about others.
    #[default]
    Nothing,
    /// The running text, which goes on from a box to the next.
    Text,
    /// The notes of the running text, which then has none at its foot.
    Notes,
    /// The name of the element that the page is of.
    Name,
    /// The number of the element that the page is of, where its number and name stand each by itself.
    Number,
    /// One element, by its id, wherever in the document it stands, with all that is under it.
    Element(String),
    /// One picture, table or formula, by its id, out of the text it was written in.
    Figure(String),
}

/// What a box that has nothing given it waits for.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Waits {
    Image,
    Element,
}

impl Carries {
    /// What it is, as a word.
    pub(crate) fn name(&self) -> &'static str {
        match self {
            Carries::Nothing => "nothing",
            Carries::Text => "text",
            Carries::Notes => "notes",
            Carries::Name => "name",
            Carries::Number => "number",
            Carries::Element(_) => "element",
            Carries::Figure(_) => "figure",
        }
    }

    /// The one element that it names.
    pub(crate) fn element(&self) -> Option<&str> {
        match self {
            Carries::Element(id) if !id.trim().is_empty() => Some(id),
            _ => None,
        }
    }

    /// The one element, picture or table that it names.
    pub(crate) fn given(&self) -> Option<&str> {
        match self {
            Carries::Element(id) | Carries::Figure(id) => Some(id),
            _ => None,
        }
    }

    /// Text, which goes round what is in its way.
    pub(crate) fn flows(&self) -> bool {
        matches!(self, Carries::Text | Carries::Name | Carries::Number | Carries::Element(_))
    }

    /// What it waits for, where it is for an image or an element and none is given it yet: it is then a frame in the
    /// window to drag one into, and prints nothing.
    pub(crate) fn waits(&self) -> Option<Waits> {
        match self {
            Carries::Figure(id) if id.trim().is_empty() => Some(Waits::Image),
            Carries::Element(id) if id.trim().is_empty() => Some(Waits::Element),
            _ => None,
        }
    }
}

/// From where the place of a box is said.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum From {
    /// The margins; what stands in a margin is so much past them, below nought.
    #[default]
    Margins,
    /// The edges of the page; below nought is past the edge, to be cut.
    Page,
}

/// How a picture stands in a box of another shape.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Fit {
    /// It fills the box, and what is too much of it is cut away.
    #[default]
    Fill,
    /// All of it is seen.
    Whole,
}

/// What the height of a box is said by.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum By {
    /// The page: one box, that carries all there is for it.
    #[default]
    Page,
    /// The line a thing belongs to: where a note is called, where an element or
    /// a picture was written. Everything it carries has a box of its own.
    Line,
}

/// On which of two pages that face each other a box is, and how it stands on them.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum OnFacing {
    /// On both, as far from the spine on the one as on the other: each other's mirror image.
    #[default]
    Mirrored,
    /// On both, at the same place: at the left it stands as if that page were at the right.
    Same,
    /// On those at the left alone, or on those at the right. Where no page faces another all count as at the right.
    Left,
    Right,
}

/// A box on a page. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct BoxDesign {
    pub carries: Carries,

    pub by: By,
    pub from: From,
    pub on_facing: OnFacing,
    /// The panel of the page it stands in, counted from the inner edge, which its place is then said from as from a
    /// page of its own; the whole page where it is nought, or where the page has no such panel.
    pub panel: u32,
    /// How far its sides are from those: the inner at the spine.
    pub inner: Option<f64>,
    pub outer: Option<f64>,
    pub top: Option<f64>,
    pub foot: Option<f64>,
    /// Where both sides are said and the width too, the width holds, from the inner side.
    pub width: Option<f64>,
    pub height: Option<f64>,
    /// Where its height follows from what is in it, it is no more than so
    /// great a part of what it is placed from, and the rest goes on in the next.
    pub most: f64,
    /// How much more each of these is than it follows from the rest, by its name.
    pub more: BTreeMap<String, f64>,
    /// Boxes are drawn in this order, the last in front, and by their names where it is alike.
    pub order: f64,
    /// A text goes through its boxes on a page in this order; in that in
    /// which they are drawn where nothing is said.
    pub text_order: Option<f64>,

    /// The room within it, at every side; and at one, where it is another
    /// there. Start and end are the left and the right, as those of a paragraph
    /// in it are, at whichever side of the spine it stands.
    pub inset: f64,
    pub inset_top: Option<f64>,
    pub inset_bottom: Option<f64>,
    pub inset_start: Option<f64>,
    pub inset_end: Option<f64>,
    /// Where what it carries stands in it, when there is room over.
    pub stands: Align,
    pub columns: u32,
    /// How wide each of them is, as a part of the others: `[2, 1]` is one
    /// twice as wide as the other; alike where nothing is said.
    pub widths: Vec<f64>,
    /// The room between its columns, and how thick a line stands in that.
    pub gap: f64,
    pub gap_line: f64,
    /// Its columns end at one height.
    pub even: bool,
    /// It is there, with its ground and its lines, though there is nothing for it.
    pub empty: bool,
    /// Of an element: what is counted in its text is counted from 1, and not with the rest of the document.
    pub anew: bool,
    /// Of an element: it is the same on every page that has the box, from its beginning, as a header is; else it goes on
    /// from one of them to the next.
    pub same: bool,
    /// Where its page may come again, that does so for as long as the text in the box has more to come; or not, and what has
    /// no room is left out when nothing else has the page come.
    pub adds: bool,
    /// It prints a line at its foot where the text in it goes on on another page, and one at its top where that comes from
    /// another: so long as it does.
    pub continued_on: bool,
    pub continued_from: bool,
    /// What those lines say, in the writer's words, with fields in them; as the language of the document has it where
    /// there are none.
    pub continued_on_says: Vec<Inline>,
    pub continued_from_says: Vec<Inline>,
    /// Of the running text: the box is as high as what stands in it, as any other is of which nobody says how high it is,
    /// and is not there where nothing does. Else it goes down to the foot of what it is placed from.
    pub as_content: bool,
    /// Of an element: its name is printed over its text as a heading, as where it stands in the tree of the document,
    /// and is in a contents of that; else it is a title, and is not printed.
    pub heading: bool,
    /// Where what it carries is to end in it and has no room, all of that is
    /// made smaller until it has: to so small a part of its size at most, and
    /// no smaller than it must be. 1 where it is not made smaller.
    pub shrink: f64,
    /// What is said of all text in it, over its styles.
    pub style: Said,
    /// The style that the text in it is of, by its name, in the place of
    /// `text`: a quotation, small print. None where it is as in the document.
    pub text_style: Option<String>,
    pub fit: Fit,

    /// The texts in the boxes behind it give room for it, and keep so far from it; none where they take no heed of it.
    /// Those in front of it stand on it, whatever it says.
    pub away: Option<f64>,
    /// How the text goes about it, where it does.
    pub around: Around,
    pub ground: Option<String>,
    pub border: Option<String>,
    pub border_width: f64,
    pub border_sides: String,
    pub border_dash: Vec<f64>,
    /// What is said of the line at one side alone, over what is said of all: its colour, and how thick it is.
    /// Of a box that is cut to a shape these are nothing: the line about that is one, as is said of all sides.
    pub border_top: Option<String>,
    pub border_bottom: Option<String>,
    pub border_start: Option<String>,
    pub border_end: Option<String>,
    pub border_width_top: Option<f64>,
    pub border_width_bottom: Option<f64>,
    pub border_width_start: Option<f64>,
    pub border_width_end: Option<f64>,
    pub corners: f64,
    /// What its ground, or the picture in it, is cut to.
    pub shape: Shape,
    /// What the line has at its ends, where that is an open one.
    pub arrow_start: Head,
    pub arrow_end: Head,
    /// It is turned about its middle, by so many degrees to the right, with all that is in it.
    pub turn: f64,
}

impl Default for BoxDesign {
    fn default() -> Self {
        BoxDesign {
            carries: Carries::Nothing,
            by: By::Page,
            from: From::Margins,
            on_facing: OnFacing::Mirrored,
            panel: 0,
            inner: None,
            outer: None,
            top: None,
            foot: None,
            width: None,
            height: None,
            most: 1.0,
            more: BTreeMap::new(),
            order: 0.0,
            text_order: None,
            inset: 0.0,
            inset_top: None,
            inset_bottom: None,
            inset_start: None,
            inset_end: None,
            stands: Align::Start,
            columns: 1,
            widths: Vec::new(),
            gap: 14.0,
            gap_line: 0.0,
            even: true,
            empty: false,
            anew: true,
            same: false,
            adds: true,
            continued_on: false,
            continued_from: false,
            continued_on_says: Vec::new(),
            continued_from_says: Vec::new(),
            as_content: false,
            heading: false,
            shrink: 1.0,
            style: Said::new(),
            text_style: None,
            fit: Fit::Fill,
            away: None,
            around: Around::Shape,
            ground: None,
            border: None,
            border_width: 0.5,
            border_sides: String::new(),
            border_dash: Vec::new(),
            border_top: None,
            border_bottom: None,
            border_start: None,
            border_end: None,
            border_width_top: None,
            border_width_bottom: None,
            border_width_start: None,
            border_width_end: None,
            corners: 0.0,
            shape: Shape::Square,
            arrow_start: Head::None,
            arrow_end: Head::None,
            turn: 0.0,
        }
    }
}

/// How a page is made. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PageDesign {
    pub width: f64,
    pub height: f64,
    /// The margins, the inner being that at the spine.
    pub top: f64,
    pub foot: f64,
    pub inner: f64,
    pub outer: f64,
    /// So far past the edge it is printed, to be cut.
    pub past: f64,
    /// From one line of its grid to the next, the first where the first line
    /// of the text stands; none where it has no grid.
    pub grid: Option<f64>,
    /// The text of two pages that face each other ends at one height, a
    /// line or two higher than it might where it must.
    pub even: bool,
    pub ground: Option<String>,
    /// Where it is folded: the parts between its edges and its folds, each by its width, from its inner edge. The page
    /// is as wide as they are together, where any is said.
    pub panels: Vec<Panel>,
    /// The margin at each side of a fold; as the outer where nothing is said.
    pub fold: Option<f64>,
    pub boxes: BTreeMap<String, BoxDesign>,
    /// How wide a panel that is the spine is, as the design's spine comes to: of the design, not of the page.
    #[serde(skip)]
    pub spine: f64,
    /// It faces another page across the spine, as the design's pages do where they do not stand alone.
    #[serde(skip)]
    pub facing: bool,
}

/// A part of a page between its edges and its folds: so wide, or the spine of a book, as wide as the design's
/// [`Spine`](super::design::Spine) comes to.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum Panel {
    Wide(f64),
    Spine(SpineWord),
}

/// The word that says a panel is the spine.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum SpineWord {
    Spine,
}

impl Default for PageDesign {
    /// A sheet of A4.
    fn default() -> Self {
        PageDesign {
            width: 595.28,
            height: 841.89,
            top: 85.0,
            foot: 99.0,
            inner: 113.0,
            outer: 113.0,
            past: 0.0,
            grid: None,
            even: false,
            ground: None,
            panels: Vec::new(),
            fold: None,
            boxes: BTreeMap::new(),
            spine: 0.0,
            facing: false,
        }
    }
}

impl PageDesign {
    /// Its boxes by their names, in the order they are filled and drawn in.
    pub fn in_order(&self) -> Vec<(String, BoxDesign)> {
        in_order(self.boxes.clone())
    }

    /// How wide each of its panels is, from its inner edge.
    pub(super) fn panel_widths(&self) -> Vec<f64> {
        let wide = |panel: &Panel| match *panel {
            Panel::Wide(wide) if wide.is_finite() => wide.max(0.0),
            Panel::Wide(_) => 0.0,
            Panel::Spine(_) => self.spine,
        };
        self.panels.iter().map(wide).collect()
    }

    /// Where a panel stands, counted from 1 at the inner edge, on a page at either side: from the left edge, and how
    /// wide it is. None where the page has no such panel.
    pub(super) fn panel(&self, nth: u32, left: bool) -> Option<(f64, f64)> {
        let widths = self.panel_widths();
        let n = (nth as usize).checked_sub(1).filter(|n| *n < widths.len())?;
        let before: f64 = widths[..n].iter().sum();
        // At the left of the spine the inner edge is the right one.
        let x = if left { self.width - before - widths[n] } else { before };
        Some((x, widths[n]))
    }

    /// Where it is folded, from its left edge, at either side.
    pub(crate) fn folds(&self, left: bool) -> Vec<f64> {
        let widths = self.panel_widths();
        let mut at = 0.0;
        let mut folds: Vec<f64> = widths
            .iter()
            .take(widths.len().saturating_sub(1))
            .map(|wide| {
                at += wide;
                if left { self.width - at } else { at }
            })
            .collect();
        folds.sort_by(f64::total_cmp);
        folds
    }

    /// Where the margins at its folds end, from its left edge: one at each side of every fold.
    pub(crate) fn fold_margins(&self, left: bool) -> Vec<f64> {
        let count = self.panels.len();
        let mut at: Vec<f64> = (1..=count as u32)
            .filter_map(|nth| self.panel(nth, left))
            .flat_map(|panel| {
                let (x, wide) = panel;
                let (from, to) = self.margins_across(left, Some(panel));
                let is_edge = |at: f64| at <= Self::NEAR || at >= self.width - Self::NEAR;
                [(x, x + from), (x + wide, x + wide - to)]
                    .into_iter()
                    .filter(move |&(side, _)| !is_edge(side))
                    .map(|(_, at)| at)
                    .collect::<Vec<_>>()
            })
            .collect();
        at.sort_by(f64::total_cmp);
        at
    }

    /// So near an edge of the page is at that.
    const NEAR: f64 = 0.01;

    /// The margins at the left and the right of what is placed in a panel, or on the whole page where that is none:
    /// at an edge of the page that edge's own, at a fold the margin there.
    fn margins_across(&self, left: bool, panel: Option<(f64, f64)>) -> (f64, f64) {
        let (at_left, at_right) = if left { (self.outer, self.inner) } else { (self.inner, self.outer) };
        let Some((x, wide)) = panel else { return (at_left, at_right) };
        let fold = self.fold.unwrap_or(self.outer);
        let sides = (
            if x <= Self::NEAR { at_left } else { fold },
            if x + wide >= self.width - Self::NEAR { at_right } else { fold },
        );
        // A panel narrower than its margins keeps what is placed in it within itself, its margins as much less.
        let both = sides.0 + sides.1;
        if both <= wide || both <= 0.0 { sides } else { (sides.0 * wide / both, sides.1 * wide / both) }
    }
}

/// Which designs the pages of an element have.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Use {
    /// That of the page it begins on.
    pub page: InRow,
    /// Those of the pages after it, one for each, the last for all the rest where none of them is said to come again;
    /// as the document where nothing is said.
    pub then: Vec<InRow>,
    /// Where it begins: on a page, or on one at the left or the right.
    pub begins: Option<Begins>,
    /// There are none of them: the writer deleted the last. What was to stand on them is on no page.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub none: bool,
}

impl Use {
    /// What is said here, and where nothing is, what is said there.
    pub fn over(&self, there: &Use) -> Use {
        Use {
            page: if self.page.is_none() { there.page.clone() } else { self.page.clone() },
            then: if self.then.is_empty() { there.then.clone() } else { self.then.clone() },
            begins: self.begins.or(there.begins),
            none: self.none || there.none,
        }
    }
}

/// A page of a row: its design, and whether it comes again before the next one. Where nothing is said of that it is the
/// name of the design alone.
#[derive(Debug, Clone, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(from = "InRowSaid", into = "InRowSaid")]
pub struct InRow {
    pub design: String,
    pub repeats: Option<Repeats>,
}

impl InRow {
    /// No design is said.
    pub fn is_none(&self) -> bool {
        self.design.trim().is_empty()
    }

    pub fn is_marked(&self) -> bool {
        self.repeats.is_some()
    }
}

/// A page of which nothing is said but the design is that name.
#[cfg(test)]
impl PartialEq<&str> for InRow {
    fn eq(&self, name: &&str) -> bool {
        self.design == *name && !self.is_marked()
    }
}

/// Whether a page of a row comes again for as long as anything on it has more to come.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Repeats {
    /// It does not, though it is the last of them.
    Not,
    One,
    /// It does together with the one after it, which it faces.
    Two,
}

#[derive(Serialize, Deserialize)]
#[serde(untagged)]
enum InRowSaid {
    Design(String),
    Whole {
        design: String,
        #[serde(default)]
        repeats: Option<Repeats>,
    },
}

impl std::convert::From<InRowSaid> for InRow {
    fn from(said: InRowSaid) -> InRow {
        match said {
            InRowSaid::Design(design) => design.into(),
            InRowSaid::Whole { design, repeats } => InRow { design, repeats },
        }
    }
}

impl std::convert::From<InRow> for InRowSaid {
    fn from(of: InRow) -> InRowSaid {
        match of.repeats {
            None => InRowSaid::Design(of.design),
            repeats => InRowSaid::Whole { design: of.design, repeats },
        }
    }
}

impl std::convert::From<String> for InRow {
    fn from(design: String) -> InRow {
        InRow { design, repeats: None }
    }
}

/// A part of a page: from its top left corner, and how large.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Rect {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

impl Rect {
    pub fn foot(&self) -> f64 {
        self.y + self.height
    }

    /// What is left of it within so much room at its sides.
    pub(crate) fn less(&self, pad: &Pad) -> Rect {
        let Rect { x, y, width, height } = *self;
        let (width, height) = (width - pad.start - pad.end, height - pad.top - pad.foot);
        Rect { x: x + pad.start, y: y + pad.top, width: width.max(0.0), height: height.max(0.0) }
    }

    /// The same, so much larger at every side.
    pub(crate) fn grown(&self, by: f64) -> Rect {
        let Rect { x, y, width, height } = *self;
        Rect { x: x - by, y: y - by, width: (width + 2.0 * by).max(0.0), height: (height + 2.0 * by).max(0.0) }
    }

    /// The same, so many times as large about a point.
    pub(crate) fn times(&self, by: f64, (x, y): (f64, f64)) -> Rect {
        Rect { x: x + (self.x - x) * by, y: y + (self.y - y) * by, width: self.width * by, height: self.height * by }
    }

    /// The least that holds this and another.
    pub(crate) fn with(&self, other: &Rect) -> Rect {
        let (x, y) = (self.x.min(other.x), self.y.min(other.y));
        let right = (self.x + self.width).max(other.x + other.width);
        Rect { x, y, width: right - x, height: self.foot().max(other.foot()) - y }
    }
}

/// Lays what is said of one page alone over something else that is.
pub(crate) fn lay_alone(under: &mut Said, said: &Said) {
    lay(under, said, true);
}

/// Lays a set over another, also what is in them. What is otherwise at the
/// left is laid over the rest later, and so keeps what it lets go of.
fn lay(under: &mut Said, said: &Said, keep: bool) {
    for (name, value) in said {
        let keep = keep || name == LEFT;
        if let Some(by) = asked(value) {
            let more = more(under.get(name), by);
            under.insert(name.clone(), more);
            continue;
        }
        match (under.get_mut(name), value) {
            (_, Value::Null) if !keep => _ = under.remove(name),
            // What a box carries is one thing or another, and no mixture of them.
            (Some(Value::Object(there)), Value::Object(said)) if name != "carries" => lay(there, said, keep),
            (_, Value::Object(said)) => {
                let mut there = Said::new();
                lay(&mut there, said, keep);
                under.insert(name.clone(), there.into());
            }
            (_, value) => _ = under.insert(name.clone(), value.clone()),
        }
    }
}

impl BoxDesign {
    /// Where it stands on a page, when what it carries is so high. Where its
    /// height is not said, and is not known either, it goes down to the foot
    /// of what it is placed from.
    pub fn place(&self, page: &PageDesign, left: bool, high: Option<f64>) -> Rect {
        let left = left && self.on_facing != OnFacing::Same;
        // A panel is placed in as a page of its own.
        let panel = page.panel(self.panel, left);
        let (from, wide) = panel.unwrap_or((0.0, page.width));
        let within = match self.from {
            From::Page => Rect { x: from, y: 0.0, width: wide, height: page.height },
            From::Margins => {
                let (at_left, at_right) = page.margins_across(left, panel);
                Rect {
                    x: from + at_left,
                    y: page.top,
                    width: (wide - at_left - at_right).max(0.0),
                    height: (page.height - page.top - page.foot).max(0.0),
                }
            }
        };
        let (at_left, at_right) = if left { (self.outer, self.inner) } else { (self.inner, self.outer) };
        // From the start or the end, where both are said and how large it is too.
        let along = |[start, end]: [Option<f64>; 2], size: f64, (from, whole): (f64, f64), last: bool| {
            let at = match (start, end) {
                (Some(_), Some(b)) if last => whole - b - size,
                (Some(a), _) => a,
                (None, Some(b)) => whole - b - size,
                (None, None) if last => whole - size,
                (None, None) => 0.0,
            };
            from + at
        };
        // As it is said, or as it follows from its sides or from what is in it.
        let large = |name: &str, said: Option<f64>, [start, end]: [Option<f64>; 2], high: Option<f64>, whole: f64| {
            let between = whole - start.unwrap_or(0.0) - end.unwrap_or(0.0);
            let follows = if start.is_some() && end.is_some() { between } else { high.unwrap_or(between) };
            (said.unwrap_or(follows) + self.more.get(name).unwrap_or(&0.0)).max(0.0)
        };
        // What only its width is said of stands at the spine.
        let (across, down) = ([at_left, at_right], [self.top, self.foot]);
        let width = large("width", self.width, across, None, within.width);
        let height = large("height", self.height, down, high, within.height);
        let x = along(across, width, (within.x, within.width), left);
        let y = along(down, height, (within.y, within.height), false);
        let room = Rect { x, y, width, height };
        if !(self.is_quarter() && self.is_high()) {
            return room;
        }
        // Turned a quarter about its middle, it stands in the room said for it.
        let (x, y) = (x + width / 2.0, y + height / 2.0);
        Rect { x: x - height / 2.0, y: y - width / 2.0, width: height, height: width }
    }

    /// The panel of its page that it stands in, where it stands in one: from the left edge of the page, how wide it is,
    /// and the margins there at the side of the spine and at the other.
    pub(crate) fn panel_on(&self, page: &PageDesign, left: bool) -> Option<[f64; 4]> {
        let left = left && self.on_facing != OnFacing::Same;
        let panel = page.panel(self.panel, left)?;
        let (at_left, at_right) = page.margins_across(left, Some(panel));
        let [inner, outer] = if left { [at_right, at_left] } else { [at_left, at_right] };
        Some([panel.0, panel.1, inner, outer])
    }

    /// Whether pages at that side of the spine have it.
    fn is_at(&self, left: bool) -> bool {
        match self.on_facing {
            OnFacing::Mirrored | OnFacing::Same => true,
            OnFacing::Left => left,
            OnFacing::Right => !left,
        }
    }

    /// It is turned a quarter, to either side.
    pub(super) fn is_quarter(&self) -> bool {
        let turn = self.turn.rem_euclid(180.0);
        (turn - 90.0).abs() < 0.01
    }

    /// The most that it may be high on a page, where that is said.
    pub(crate) fn highest(&self, page: &PageDesign) -> Option<f64> {
        let of = match self.from {
            From::Page => page.height,
            From::Margins => page.height - page.top - page.foot,
        };
        (self.most > 0.0 && self.most < 1.0).then_some(of * self.most)
    }

    /// Its height is said, and does not follow from what is in it.
    pub(crate) fn is_high(&self) -> bool {
        self.height.is_some() || (self.top.is_some() && self.foot.is_some())
    }

    /// Between its edges and what it carries, with the lines that stand there.
    pub(crate) fn pad(&self) -> Pad {
        let widths = self.edges().map(|line| line.map_or(0.0, |line| line.width));
        let own = [self.inset_top, self.inset_bottom, self.inset_start, self.inset_end];
        let [top, foot, start, end] = std::array::from_fn(|n| own[n].unwrap_or(self.inset) + widths[n]);
        Pad { top, foot, start, end }
    }

    /// The lines about it.
    fn edges(&self) -> Edges<'_> {
        let all = (self.border.as_deref(), self.border_width, &*self.border_sides);
        if self.shape != Shape::Square {
            return edges(all, [&None; 4], [None; 4]);
        }
        let colours = [&self.border_top, &self.border_bottom, &self.border_start, &self.border_end];
        let widths = [self.border_width_top, self.border_width_bottom, self.border_width_start, self.border_width_end];
        edges(all, colours, widths)
    }

    /// Where it stands on a page with what it carries so high, and the room between its edges and that.
    pub(crate) fn placed(&self, page: &PageDesign, left: bool, high: f64) -> (Rect, Pad) {
        let pad = self.pad();
        (self.place(page, left, Some(high + pad.top + pad.foot)), pad)
    }

    /// Where each of its columns begins in a room so wide, and how wide it is.
    /// One of which nothing is said, or nothing that is a width, is as wide as
    /// one that is said to be one part.
    pub(crate) fn columns_in(&self, width: f64) -> Vec<(f64, f64)> {
        let count = self.columns.clamp(1, MOST_COLUMNS) as usize;
        let part = |n: usize| self.widths.get(n).copied().filter(|of| *of > 0.0 && of.is_finite()).unwrap_or(1.0);
        let all: f64 = (0..count).map(part).sum();
        let free = width - self.gap * (count - 1) as f64;
        let mut x = 0.0;
        let column = |n: usize| {
            let (from, wide) = (x, (free * part(n) / all).max(1.0));
            x += wide + self.gap;
            (from, wide)
        };
        (0..count).map(column).collect()
    }

    /// What it says of the text in it: its settings, and with them the name
    /// of the style that its text is of, where it says one ([`TEXT_STYLE`]).
    pub(crate) fn of_text(&self) -> Said {
        let mut said = self.style.clone();
        if let Some(name) = self.text_style.as_deref().map(str::trim).filter(|name| !name.is_empty()) {
            said.insert(TEXT_STYLE.into(), name.into());
        }
        said
    }

    /// A text goes on from it to the next page that has it: the running text, or what it names where that is not the same
    /// on every page. One that waits to be given something is there for that.
    pub(crate) fn goes_on(&self) -> bool {
        self.carries == Carries::Text || (self.carries.given().is_some() && !self.same)
    }

    /// Its page comes again for the text in it.
    pub(crate) fn adds(&self) -> bool {
        self.goes_on() && self.adds
    }

    /// The element that it shows alike on every page that has it, as a head does.
    pub fn repeats(&self) -> Option<&str> {
        self.carries.element().filter(|_| self.same && self.by == By::Page)
    }

    /// Where it comes among the boxes that one text goes through on a page.
    pub(crate) fn comes(&self) -> f64 {
        self.text_order.unwrap_or(self.order)
    }
}

impl Design {
    /// The design of pages by a name, for a page at the left or at the
    /// right, with all that it is based on. What has no design of that name
    /// is as `text`.
    pub fn page(&self, name: &str, left: bool) -> PageDesign {
        self.page_with(name, left, None)
    }

    /// A design of pages and those it is based on, the nearest first, by their names.
    fn based<'a>(&'a self, name: &'a str) -> Vec<&'a str> {
        let mut names: Vec<&str> = Vec::new();
        let mut at = Some(name);
        while let Some(name) = at.filter(|n| !names.contains(n)) {
            names.push(name);
            at = match self.pages.get(name).and_then(|s| s.get(BASED)).and_then(Value::as_str) {
                Some(based) => Some(based),
                None => (name != TEXT).then_some(TEXT),
            };
        }
        names
    }

    /// Where the design says something of a page, or of a box on it, as the
    /// path of a change: in the nearest design that says it, or in `text`.
    pub(crate) fn where_said(&self, name: &str, left: bool, of: &[&str]) -> String {
        let says = |said: Option<&Said>| {
            let first = said.and_then(|said| said.get(of[0]));
            first
                .and_then(|first| of[1..].iter().try_fold(first, |at, name| at.get(*name)))
                .is_some_and(|v| !v.is_null())
        };
        let path = |of: &mut dyn Iterator<Item = &str>| of.map(step_of).collect::<Vec<_>>().join("/");
        for name in self.based(name) {
            let said = self.pages.get(name);
            let of = || of.iter().copied();
            if left && says(said.and_then(|s| s.get(LEFT)).and_then(Value::as_object)) {
                return path(&mut ["pages", name, LEFT].into_iter().chain(of()));
            }
            if says(said) {
                return path(&mut ["pages", name].into_iter().chain(of()));
            }
        }
        path(&mut ["pages", TEXT].into_iter().chain(of.iter().copied()))
    }

    /// What the design says of a page, or of a box on it, at that side: that
    /// of the nearest of those it is based on that says something.
    pub(crate) fn said_of_page<'a>(&'a self, name: &'a str, left: bool, of: &[&str]) -> Option<&'a Value> {
        let (first, rest) = of.split_first()?;
        let within = |said: &'a Value, of: &[&str]| {
            of.iter().try_fold(said, |at, name| at.get(*name)).filter(|value| !value.is_null())
        };
        self.based(name).into_iter().filter_map(|name| self.pages.get(name)).find_map(|said| {
            let at_left = || within(said.get(LEFT)?, of);
            let at_both = || within(said.get(*first)?, rest);
            if left { at_left().or_else(at_both) } else { at_both() }
        })
    }

    /// Where something is said of a box on all pages like one, as the path of
    /// a change: where the design says that of it already; else with what else
    /// it says of the box, at both sides.
    pub(crate) fn where_of_box(&self, page: &str, left: bool, name: &str, setting: &str) -> String {
        let of = ["boxes", name, setting];
        if self.said_of_page(page, left, &of).is_some() {
            return self.where_said(page, left, &of);
        }
        format!("{}/{}", self.where_said(page, false, &of[..2]), step_of(setting))
    }

    /// The same as [`Design::page`], with what was said of one page alone.
    pub(crate) fn page_with(&self, name: &str, left: bool, alone: Option<&Said>) -> PageDesign {
        let chain = self.based(name).into_iter().filter_map(|name| self.pages.get(name));
        let chain: Vec<&Said> = chain.collect();
        let start = json!({"boxes": {TEXT: {"carries": "text"}}});
        let mut all = start.as_object().cloned().unwrap_or_default();
        for said in chain.into_iter().rev() {
            // A box that is let go of is so on both sides, also where what it is based on has it otherwise at the left.
            let gone = said.get(BOXES).and_then(Value::as_object).into_iter().flatten();
            for (name, _) in gone.filter(|(_, of)| of.is_null()) {
                let left = all.get_mut(LEFT).and_then(|left| left.get_mut(BOXES)).and_then(Value::as_object_mut);
                left.and_then(|boxes| boxes.remove(name));
            }
            lay(&mut all, said, false);
        }
        all.remove(BASED);
        if let Some(Value::Object(said)) = all.remove(LEFT).filter(|_| left) {
            lay(&mut all, &said, false);
        }
        if let Some(alone) = alone {
            let mut alone = alone.clone();
            // Which design it is made by, and where it stands, is no part of how it looks.
            alone.retain(|name, _| name != DESIGN && name != ORDER);
            // The boxes that were drawn on this page are there, whatever the design has.
            if let Some(Value::Object(drawn)) = alone.remove(DRAWN) {
                lay(&mut all, &Said::from_iter([(BOXES.to_owned(), drawn.into())]), false);
            }
            // Of a box that is no more on it there is nothing to say.
            if let Some(Value::Object(said)) = alone.get_mut(BOXES) {
                let there = all.get(BOXES).and_then(Value::as_object);
                said.retain(|name, _| there.is_some_and(|boxes| boxes.contains_key(name)));
            }
            lay(&mut all, &alone, false);
        }
        let boxes = match all.remove(BOXES) {
            Some(Value::Object(boxes)) => boxes,
            _ => Said::new(),
        };
        let mut page: PageDesign = read(&all);
        page.spine = self.spine.width();
        page.facing = !self.single;
        if !page.panels.is_empty() {
            page.width = page.panel_widths().iter().sum();
        }
        (page.width, page.height) = (page.width.max(LEAST), page.height.max(LEAST));
        let of = |said: &Value| read::<BoxDesign>(said.as_object().unwrap_or(&Said::new()));
        page.boxes = boxes.iter().map(|(name, said)| (name.clone(), of(said))).collect();
        page.boxes.retain(|_, of| of.is_at(left));
        self.name_behind(&mut page.ground);
        for of in page.boxes.values_mut() {
            self.name_behind(&mut of.ground);
            for colour in
                [&mut of.border, &mut of.border_top, &mut of.border_bottom, &mut of.border_start, &mut of.border_end]
            {
                self.name_colours(colour);
            }
        }
        page
    }

    /// The ground of a page or a box, which may be an image.
    fn name_behind(&self, ground: &mut Option<String>) {
        if ground.as_deref().and_then(Behind::read).is_none() {
            self.name_ground(ground);
        }
    }

    /// The design that is the own of a page that follows the text, by what is said of that page alone.
    pub(crate) fn own_of<'a>(&self, alone: &'a Said) -> Option<&'a str> {
        alone.get(DESIGN)?.as_str().filter(|name| self.is_own(name))
    }

    /// Whether a design of pages is one page's own, laid by hand.
    pub(crate) fn is_own(&self, name: &str) -> bool {
        self.pages.get(name).and_then(|said| said.get(OWN)).and_then(Value::as_bool).unwrap_or(false)
    }

    /// The design that a page comes for: of one of those that come again that was changed by hand, that which they
    /// have; else its own.
    pub(crate) fn stands_for<'a>(&'a self, name: &'a str) -> &'a str {
        let changed = |said: &&Said| said.get(CHANGED).and_then(Value::as_bool).unwrap_or(false);
        let Some(said) = self.pages.get(name).filter(|_| self.is_own(name)).filter(changed) else { return name };
        said.get(BASED).and_then(Value::as_str).filter(|on| !on.trim().is_empty()).unwrap_or(TEXT)
    }

    /// Whether a design lets go of a box of that which it is made on, at either side.
    pub(crate) fn lacks_a_box(&self, name: &str) -> bool {
        let lacks = |said: &Said| {
            said.get(BOXES).and_then(Value::as_object).is_some_and(|boxes| boxes.values().any(Value::is_null))
        };
        let Some(said) = self.pages.get(name) else { return false };
        lacks(said) || said.get(LEFT).and_then(Value::as_object).is_some_and(lacks)
    }

    /// The boxes of a design in their order, as they are at either side.
    pub fn boxes_of(&self, name: &str) -> Vec<(String, BoxDesign)> {
        let mut all = self.page(name, false).boxes;
        for (name, of) in self.page(name, true).boxes {
            all.entry(name).or_insert(of);
        }
        in_order(all)
    }

    /// The row of pages of an element, or of the document itself where none
    /// is given: its first page, and those after it. Where none of them is said to come again the last does, for all the
    /// rest, and there are always two.
    pub fn pages_of(&self, of: Option<&Use>) -> Vec<InRow> {
        let all = self.uses.get(ALL);
        let first = |of: &Use| match of.page.is_none() {
            true => InRow { design: TEXT.to_owned(), ..of.page.clone() },
            false => of.page.clone(),
        };
        let Some(used) = of.or(all) else { return vec![TEXT.to_owned().into(); 2] };
        let begins = first(used);
        let then = match all {
            _ if !used.then.is_empty() => used.then.clone(),
            _ if begins.is_marked() => Vec::new(),
            Some(all) if all.page.is_marked() || all.then.iter().any(InRow::is_marked) => {
                let whole: Vec<InRow> = [first(all)].into_iter().chain(all.then.clone()).collect();
                self.goes_on_on(&whole)
            }
            Some(all) if !all.then.is_empty() => all.then.clone(),
            Some(all) => vec![first(all)],
            None => vec![TEXT.to_owned().into()],
        };
        [begins].into_iter().chain(then).collect()
    }

    /// Of a row that says which of its pages come again those that the text goes on on. An element that says nothing of
    /// its own has these, and not what stands before them or after them.
    fn goes_on_on(&self, row: &[InRow]) -> Vec<InRow> {
        let of = |n: usize| match row[n].repeats {
            Some(Repeats::One) => Some(n..n + 1),
            Some(Repeats::Two) => Some(n..(n + 2).min(row.len())),
            _ => None,
        };
        let has_text = |name: &str| self.boxes_of(name).iter().any(|(_, of)| of.carries == Carries::Text);
        let mut again = (0..row.len()).filter_map(of);
        let any = again.clone().next();
        let there = again.find(|there| row[there.clone()].iter().any(|one| has_text(&one.design)));
        row[there.or(any).unwrap_or(row.len() - 1..row.len())].to_vec()
    }

    /// The same where the boxes that name an element as the document type that it came with calls it (`Section::given`)
    /// name it by its own id.
    pub fn pointed(mut self, doc: &Document) -> Design {
        let all = doc.sections.iter().chain(&doc.boxed);
        let given: BTreeMap<&str, &str> =
            all.filter_map(|of| Some((of.given.as_deref()?, of.element.as_deref()?))).collect();
        if given.is_empty() {
            return self;
        }
        for said in self.pages.values_mut() {
            point(said, &given);
            if let Some(Value::Object(left)) = said.get_mut(LEFT) {
                point(left, &given);
            }
        }
        self
    }

    /// Whether the page of a number, counted from 1, stands at the left of two that face each other.
    pub fn at_left(&self, number: usize) -> bool {
        !self.single && number.is_multiple_of(2) != self.first_left
    }

    /// Whether it is the first of two that face each other, as they are read: the one at the left, or that at the right
    /// where the book is bound there.
    pub fn opens(&self, number: usize) -> bool {
        !self.single && self.at_left(number) != self.bound_right
    }

    /// The page that faces it, by its number, whether or not there is one; none before the first.
    pub fn faced_by(&self, number: usize) -> Option<usize> {
        match (self.single, self.opens(number)) {
            (true, _) => None,
            (_, true) => Some(number + 1),
            _ => (number > 1).then(|| number - 1),
        }
    }

    /// The ground and the lines of a box, as those of a paragraph are said.
    pub(crate) fn box_look(of: &BoxDesign) -> Arc<Look> {
        let colour =
            |line: Option<Edge>| line.map(|line| line.colour.to_owned()).filter(|c| Some(c) != of.border.as_ref());
        let width = |line: Option<Edge>| line.map(|line| line.width).filter(|width| *width != of.border_width);
        let [top, foot, start, end] = of.edges();
        Arc::new(Look {
            ground: of.ground.clone(),
            border: of.border.clone(),
            border_width: of.border_width,
            border_sides: of.border_sides.clone(),
            border_dash: of.border_dash.clone(),
            border_top: colour(top),
            border_bottom: colour(foot),
            border_start: colour(start),
            border_end: colour(end),
            border_width_top: width(top),
            border_width_bottom: width(foot),
            border_width_start: width(start),
            border_width_end: width(end),
            corners: of.corners,
            ..Look::default()
        })
    }
}

/// Has the boxes of a design of pages that name an element so name it by its id.
fn point(page: &mut Said, given: &BTreeMap<&str, &str>) {
    let boxes = page.get_mut(BOXES).and_then(Value::as_object_mut).into_iter().flatten();
    for (_, of) in boxes {
        if let Some(Value::String(id)) = of.get_mut("carries").and_then(|carries| carries.get_mut("element"))
            && let Some(there) = given.get(id.as_str())
        {
            *id = (*there).to_owned();
        }
    }
}

/// The pages of what is under no element that has a design of its own.
pub const ALL: &str = "all";

/// Boxes in the order they are filled and drawn in.
pub fn in_order(boxes: BTreeMap<String, BoxDesign>) -> Vec<(String, BoxDesign)> {
    let mut all: Vec<(String, BoxDesign)> = boxes.into_iter().collect();
    all.sort_by(|a, b| a.1.order.total_cmp(&b.1.order));
    all
}

#[cfg(test)]
mod tests {
    use super::*;

    fn design(v: Value) -> Design {
        serde_json::from_value(v).unwrap()
    }

    #[test]
    fn a_page_is_laid_over_what_it_is_based_on_and_is_otherwise_at_the_left() {
        let d = design(json!({
            "colours": {"soft": "#eeeeee"},
            "pages": {
                "text": {
                    "width": 400, "top": 50,
                    "boxes": {
                        "head": {"carries": {"element": "chapter"}, "top": -20},
                        "number": {"carries": {"element": "page-number"}, "foot": -20},
                    },
                    "left": {"boxes": {"head": {"carries": {"element": "title"}}, "number": null}},
                },
                "opening": {"top": 150, "ground": "@soft", "boxes": {"head": null, "text": {"columns": 2}}},
                "picture": {"based": "opening", "boxes": {"text": null}},
                "round": {"based": "about"},
                "about": {"based": "round", "width": 10},
            }
        }));
        let names = |p: &PageDesign| p.boxes.keys().cloned().collect::<Vec<_>>().join(" ");
        let text = d.page("text", false);
        assert_eq!((text.width, text.top, names(&text).as_str()), (400.0, 50.0, "head number text"));
        assert_eq!(text.boxes["text"].carries, Carries::Text);
        assert_eq!(text.boxes["head"].carries, Carries::Element("chapter".into()));
        let left = d.page("text", true);
        assert_eq!(left.boxes["head"].carries, Carries::Element("title".into()));
        assert_eq!((left.boxes["head"].top, names(&left).as_str()), (Some(-20.0), "head text"));
        let opening = d.page("opening", false);
        assert_eq!((opening.width, opening.top, names(&opening).as_str()), (400.0, 150.0, "number text"));
        assert_eq!((opening.boxes["text"].columns, opening.ground.as_deref()), (2, Some("#eeeeee")));
        assert_eq!(names(&d.page("picture", false)), "number");
        // The head is let go of on both sides, and the number is otherwise at the left still.
        assert_eq!(names(&d.page("opening", true)), "text");
        assert_eq!(d.page("gone", false), text);
        assert_eq!(d.page("round", false).width, 10.0);
        // What is let go of at one side only is there at the other.
        assert_eq!(d.boxes_of("text").len(), 3);
    }

    #[test]
    fn it_is_told_where_the_design_says_something_of_a_page() {
        let d = design(json!({"pages": {
            "text": {"inner": 40, "left": {"top": 9}, "boxes": {"a/b": {"width": 80}}},
            "opening": {"top": 90, "boxes": {"a/b": null, "text": {"columns": 2}}},
            "last": {"based": "opening", "boxes": {"a/b": {"width": 8}}},
        }}));
        assert_eq!(d.where_said("opening", false, &["inner"]), "pages/text/inner");
        assert_eq!(d.where_said("last", true, &["top"]), "pages/opening/top");
        assert_eq!(d.where_said("text", true, &["top"]), "pages/text/left/top");
        assert_eq!(d.where_said("text", false, &["top"]), "pages/text/top");
        assert_eq!(d.where_said("last", false, &["boxes", "text"]), "pages/opening/boxes/text");
        assert_eq!(d.where_said("last", false, &["boxes", "a/b"]), "pages/last/boxes/a~1b");
        assert_eq!(d.where_said("text", false, &["boxes", "text"]), "pages/text/boxes/text");
        // What is said of one page alone is laid over all that, where there is something to say it of.
        let alone = json!({"inner": {"by": 2}, "boxes": {"text": {"width": 70}, "gone": {"width": 3}}});
        let page = d.page_with("opening", false, alone.as_object());
        assert_eq!((page.inner, page.boxes["text"].width, page.boxes.len()), (42.0, Some(70.0), 1));
    }

    #[test]
    fn a_box_is_on_the_pages_at_one_side_of_the_spine_where_that_is_said_whatever_their_design() {
        let d = design(json!({"pages": {
            "text": {"boxes": {"title": {"onFacing": "left", "top": 1}, "chapter": {"onFacing": "right"}}},
            "opening": {"boxes": {"title": {"top": 2}}},
            "both": {"boxes": {"title": {"onFacing": "mirrored"}, "chapter": null}},
        }}));
        let names = |page: &str, left: bool| d.page(page, left).boxes.into_keys().collect::<Vec<_>>();
        assert_eq!((names("text", true), names("text", false)), (names("opening", true), names("opening", false)));
        assert_eq!(
            (names("text", true), names("text", false)),
            (vec!["text".into(), "title".into()], vec!["chapter".into(), "text".into()])
        );
        assert_eq!(
            (names("both", true), names("both", false)),
            (vec!["text".into(), "title".into()], vec!["text".into(), "title".into()])
        );
        assert_eq!(d.page("opening", true).boxes["title"].top, Some(2.0));
        assert_eq!(d.boxes_of("text").len(), 3);
    }

    #[test]
    fn what_was_asked_to_be_more_of_a_page_is_more_than_what_that_is_based_on() {
        let d = design(json!({"pages": {
            "text": {"inner": 40, "top": {"by": 5}, "boxes": {"side": {"width": 80, "style": {"size": 8}}}},
            "opening": {
                "inner": {"by": 6}, "foot": {"by": -9},
                "boxes": {"side": {"width": {"by": -10}, "style": {"size": {"by": 1}}}},
                "left": {"inner": {"by": 1}}
            },
        }}));
        let usual = PageDesign::default();
        let opening = d.page("opening", false);
        assert_eq!((opening.inner, opening.top, opening.foot), (46.0, usual.top + 5.0, usual.foot - 9.0));
        assert_eq!((opening.boxes["side"].width, &opening.boxes["side"].style["size"]), (Some(70.0), &json!(9.0)));
        assert_eq!(d.page("opening", true).inner, 47.0);
    }

    #[test]
    fn a_box_stands_where_it_is_said_and_mirrored_on_the_page_that_faces_it() {
        let page = PageDesign {
            width: 400.0,
            height: 600.0,
            top: 50.0,
            foot: 70.0,
            inner: 40.0,
            outer: 100.0,
            ..Default::default()
        };
        let of = |v: Value| read::<BoxDesign>(v.as_object().unwrap());
        let at = |v: Value, left: bool, high: Option<f64>| {
            let r = of(v).place(&page, left, high);
            (r.x, r.y, r.width, r.height)
        };
        // Within the margins, where nothing is said.
        assert_eq!(at(json!({}), false, None), (40.0, 50.0, 260.0, 480.0));
        assert_eq!(at(json!({}), true, None), (100.0, 50.0, 260.0, 480.0));
        // In the outer margin, as high as what is in it.
        let beside = json!({"outer": -90, "width": 80, "top": 30});
        assert_eq!(at(beside.clone(), false, Some(44.0)), (310.0, 80.0, 80.0, 44.0));
        assert_eq!(at(beside, true, Some(44.0)), (10.0, 80.0, 80.0, 44.0));
        // At the same place on both: at the left as at the right.
        let same = json!({"onFacing": "same", "outer": -90, "width": 80, "top": 30});
        assert_eq!(at(same.clone(), false, Some(44.0)), (310.0, 80.0, 80.0, 44.0));
        assert_eq!(at(same, true, Some(44.0)), (310.0, 80.0, 80.0, 44.0));
        // Over the edges of the page.
        let past = json!({"from": "page", "inner": -9, "outer": -9, "top": -9, "height": 200});
        assert_eq!(at(past, false, None), (-9.0, -9.0, 418.0, 200.0));
        // Standing on the foot.
        assert_eq!(at(json!({"foot": 0}), false, Some(20.0)), (40.0, 510.0, 260.0, 20.0));
        assert_eq!(at(json!({"foot": -30}), false, Some(20.0)), (40.0, 540.0, 260.0, 20.0));
        // Only a width stands at the spine.
        assert_eq!(at(json!({"width": 100}), true, Some(20.0)), (260.0, 50.0, 100.0, 20.0));
        // So much more than follows from its sides or from what is in it, and from the inner side.
        let more = json!({"inner": 20, "outer": 20, "width": {"by": 10}, "height": {"by": 5}});
        assert_eq!(at(more.clone(), false, Some(20.0)), (60.0, 50.0, 230.0, 25.0));
        assert_eq!(at(more, true, Some(20.0)), (110.0, 50.0, 230.0, 25.0));
        let both = json!({"inner": 20, "outer": 20, "width": 100, "top": 0, "foot": 0, "height": {"by": -80}});
        assert_eq!(at(both, true, Some(20.0)), (240.0, 50.0, 100.0, 400.0));
    }

    #[test]
    fn a_page_is_as_wide_as_its_panels_and_folded_between_them_mirrored_at_the_left() {
        let d = design(json!({"pages": {"text": {
            "width": 999, "height": 450, "inner": 30, "outer": 20, "top": 40, "foot": 50, "fold": 12,
            "panels": [100, 200, 150],
        }}}));
        let (right, left) = (d.page("text", false), d.page("text", true));
        assert_eq!(
            (right.width, right.folds(false), left.folds(true)),
            (450.0, vec![100.0, 300.0], vec![150.0, 350.0])
        );
        assert_eq!(
            (right.panel(2, false), left.panel(1, true), right.panel(4, false)),
            (Some((100.0, 200.0)), Some((350.0, 100.0)), None)
        );
        let of = |v: Value| read::<BoxDesign>(v.as_object().unwrap());
        let at = |v: Value, page: &PageDesign, left: bool| {
            let r = of(v).place(page, left, None);
            (r.x, r.y, r.width, r.height)
        };
        // Within its margins: the page's own at the edges, that of a fold at a fold.
        assert_eq!(at(json!({"panel": 1}), &right, false), (30.0, 40.0, 58.0, 360.0));
        assert_eq!(at(json!({"panel": 2}), &right, false), (112.0, 40.0, 176.0, 360.0));
        assert_eq!(at(json!({"panel": 3}), &right, false), (312.0, 40.0, 118.0, 360.0));
        assert_eq!(at(json!({"panel": 1}), &left, true), (362.0, 40.0, 58.0, 360.0));
        // From its edges, and as from a page of its own, with the inner side at the spine.
        assert_eq!(
            at(json!({"panel": 2, "from": "page", "inner": 10, "width": 50}), &right, false),
            (110.0, 0.0, 50.0, 450.0)
        );
        assert_eq!(
            at(json!({"panel": 2, "from": "page", "inner": 10, "width": 50}), &left, true),
            (290.0, 0.0, 50.0, 450.0)
        );
        // A panel that is not there is the whole page.
        assert_eq!(at(json!({"panel": 9}), &right, false), at(json!({}), &right, false));
        // In a panel narrower than its margins it stands within the panel.
        let narrow =
            design(json!({"pages": {"text": {"inner": 30, "outer": 20, "fold": 30, "panels": [200, 40, 200]}}}));
        let r = of(json!({"panel": 2})).place(&narrow.page("text", false), false, None);
        assert_eq!((r.x, r.width), (220.0, 0.0));
        // Without a fold's own margin, it is the outer.
        let d = design(json!({"pages": {"text": {"outer": 20, "panels": [100, 100]}}}));
        assert_eq!(at(json!({"panel": 2, "inner": 0, "outer": 0}), &d.page("text", false), false).0, 120.0);
    }

    #[test]
    fn a_spine_is_as_wide_as_the_leaves_of_the_book_and_the_cover_with_it() {
        let cover = |spine: Value| {
            let d = design(json!({"spine": spine, "pages": {"text": {"panels": [400, "spine", 400]}}}));
            let page = d.page("text", false);
            ((page.width - 800.0) * 1000.0).round() / 1000.0
        };
        // A tenth of a millimetre a leaf at 80 grams, half the pages rounded up.
        let leaf = 72.0 / 25.4 / 10.0;
        assert_eq!(cover(json!({"pages": 240})), (120.0 * leaf * 1000.0_f64).round() / 1000.0);
        assert_eq!(cover(json!({"pages": 241, "paper": 120})), (121.0 * leaf * 1.5 * 1000.0_f64).round() / 1000.0);
        assert_eq!(cover(json!({"pages": 240, "thickness": 0.5})), 60.0);
        assert_eq!(cover(json!({"pages": 240, "width": 33})), 33.0);
        assert_eq!(cover(json!({})), 0.0);
        let d = design(json!({"spine": {"width": 30}, "pages": {"text": {"panels": [400, "spine", 400]}}}));
        assert_eq!(d.page("text", false).folds(false), vec![400.0, 430.0]);
        // What is said is told as it was said.
        let said = crate::tell::everything::said_of(&d.page("text", false));
        assert_eq!(said["panels"], json!([400.0, "spine", 400.0]));
    }

    #[test]
    fn a_box_turned_a_quarter_stands_in_the_room_said_for_it() {
        let page = PageDesign { width: 400.0, height: 600.0, panels: vec![], ..Default::default() };
        let of = |v: Value| read::<BoxDesign>(v.as_object().unwrap()).place(&page, false, Some(20.0));
        let said = json!({"from": "page", "inner": 100, "width": 40, "top": 50, "foot": 50});
        let at = |turn: f64| {
            let mut said = said.clone();
            said["turn"] = turn.into();
            let r = of(said);
            (r.x, r.y, r.width, r.height)
        };
        // Its text is set as wide as the room is high, and turned about the middle it stands in the room.
        assert_eq!(at(90.0), (-130.0, 280.0, 500.0, 40.0));
        assert_eq!(at(-90.0), at(90.0));
        assert_eq!(at(270.0), at(90.0));
        assert_eq!(at(0.0), (100.0, 50.0, 40.0, 500.0));
        assert_eq!(at(45.0), at(0.0));
        // As high as what is in it, it is as it was.
        let r = of(json!({"inner": 0, "width": 80, "top": 0, "turn": 90}));
        assert_eq!((r.width, r.height), (80.0, 20.0));
    }

    #[test]
    fn an_element_has_the_pages_that_are_said_and_then_those_of_the_document() {
        let d = design(json!({"uses": {
            "all": {"page": "text", "then": ["text", "more"]},
            "level-1": {"page": "opening"},
            "cover": {"page": "cover", "then": ["cover"]},
        }}));
        let names = |row: Vec<InRow>| row.into_iter().map(|one| one.design).collect::<Vec<_>>().join(" ");
        let of = |name: &str| names(d.pages_of(d.uses.get(name)));
        assert_eq!((of("level-1").as_str(), of("cover").as_str()), ("opening text more", "cover cover"));
        assert_eq!(names(d.pages_of(None)), "text text more");
        assert_eq!(names(Design::default().pages_of(None)), "text text");
    }
}
