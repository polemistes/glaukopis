//! The designs of pages that a document has, as the window shows them to be
//! chosen for a page: each by its name, what the writer called it where it was
//! made of a page, its size, and its boxes at a page at the right, where each
//! stands and what it carries, with its columns. So the window draws a small
//! page of boxes with lines in them, and no text is set for it.
//!
//! It reads the design alone: no page is made. A box whose height follows from
//! what is in it is given the height of a line where it carries words or a
//! name, and else goes down to the foot of what it is placed from, as
//! [`BoxDesign::place`] has it where nothing is known. One that stands by its
//! line has no place of its own, and is not shown. The designs that are one
//! page's own, laid by hand (`laying.rs`), are not among them.

use serde::{Deserialize, Serialize};

use crate::read::colour;
use crate::read::design::{Design, TEXT};
use crate::read::sheet::{BoxDesign, By, Carries, NAME, PageDesign};

/// So high a line is on a small page, where the design has no grid, in points.
const LINE: f64 = 14.0;

/// A design of pages, as it is shown to be chosen.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DesignShown {
    /// Its name in the design, by which a page is given it.
    pub name: String,
    /// What the writer called it, where it was made of a page.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub called: Option<String>,
    pub width: f64,
    pub height: f64,
    /// The colour of its ground, as the web writes it; of one that shades, the first.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ground: Option<String>,
    /// Its boxes, in the order they are drawn in, the last in front.
    pub boxes: Vec<BoxShown>,
}

/// A box of a design of pages, as it is shown on a small page. Lengths in
/// points from the top left corner of the page.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BoxShown {
    pub name: String,
    /// What it carries, as a word: as `MapBox.carries` says it.
    pub carries: String,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    /// Its columns: where each begins on the page, and how wide it is.
    pub columns: Vec<(f64, f64)>,
    /// The colour of its ground, as the web writes it; of one that shades, the first.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ground: Option<String>,
    /// It has a line about it, or at some of its sides.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub border: bool,
    /// It is there though there is nothing for it.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub empty: bool,
}

/// The names of the designs of pages that a document has, but for those that are one page's own, each with what the
/// writer called it: `text` first, then those of its type by their names, then those that the writer made of a page by
/// what they are called.
pub fn names_of(design: &Design) -> Vec<(&str, Option<&str>)> {
    let named = |name: &str| design.pages.get(name).and_then(|said| said.get(NAME)).and_then(|n| n.as_str());
    let names = design.pages.keys().map(String::as_str).filter(|name| *name != TEXT && !design.is_own(name));
    let mut all: Vec<_> = std::iter::once(TEXT).chain(names).map(|name| (name, named(name))).collect();
    all.sort_by_key(|(name, called)| (*name != TEXT, called.map(str::to_lowercase), *name));
    all
}

/// Those designs, each as it is shown.
pub fn designs_of(design: &Design) -> Vec<DesignShown> {
    names_of(design).into_iter().map(|(name, called)| shown(design, name, called)).collect()
}

/// A design of pages, as it is at a page at the right.
fn shown(design: &Design, name: &str, called: Option<&str>) -> DesignShown {
    let page = design.page(name, false);
    let boxes = page.in_order().into_iter().filter(|(_, of)| of.by != By::Line);
    DesignShown {
        name: name.to_owned(),
        called: called.map(str::to_owned),
        width: page.width,
        height: page.height,
        ground: page.ground.as_deref().and_then(colour::hex),
        boxes: boxes.map(|(name, of)| box_shown(&page, &name, &of)).collect(),
    }
}

/// A box, where it stands at a page at the right, and its columns there.
fn box_shown(page: &PageDesign, name: &str, of: &BoxDesign) -> BoxShown {
    // A name, a number and what is the same on every page are a line high, where their height follows from them.
    let is_line = matches!(of.carries, Carries::Name | Carries::Number) || of.repeats().is_some();
    let line = is_line.then(|| page.grid.unwrap_or(LINE));
    let high = if of.is_high() { None } else { line };
    let rect = of.place(page, false, high);
    let within = rect.less(&of.pad());
    let columns = of.columns_in(within.width).into_iter().map(|(x, width)| (within.x + x, width)).collect();
    BoxShown {
        name: name.to_owned(),
        carries: of.carries.name().to_owned(),
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        columns,
        ground: of.ground.as_deref().and_then(colour::hex),
        border: of.border.is_some() && of.border_width > 0.0,
        empty: of.empty,
    }
}
