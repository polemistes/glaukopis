//! What a document lacks to be printed on a press, said where it is exported
//! for one and nowhere before: a picture that is not sharp enough as large as
//! it is printed, and something that reaches the edge of a page and is not
//! printed past it, which a page cut a little off where it is to be cut shows
//! as a white edge. Nothing is mended here, and nothing is held back: it is
//! said, and the writer mends it on the pages or leaves it.
//!
//! Found in the pages as they are drawn (`drawing.rs`), as the PDF is
//! written of them, so that what is said is of what is printed.

use serde::{Deserialize, Serialize};

use super::book::Book;

/// A picture printed with fewer dots to an inch than this is not sharp enough
/// for a press: those who print ask for 300, and under 200 it shows.
pub const SHARP: f64 = 200.0;

/// Something that a page lacks for a press.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Lack {
    /// The page, counted from 1 as `Page::number` is.
    pub page: usize,
    /// Where on the page what lacks it stands, in points from the top left
    /// corner where the page is cut: across, down, width, height. What is
    /// past the edge is below nought, or past the page's width and height.
    pub at: [f64; 4],
    pub what: Lacking,
}

/// What it lacks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Lacking {
    /// A picture is printed with so few dots to an inch, the fewer of across
    /// and down, fewer than [`SHARP`]; with the name of its file where it has one.
    NotSharp { dots: f64, name: Option<String> },
    /// Something reaches these edges of the page and is not printed past
    /// them; `past` says whether the page is printed past its edges at all.
    AtTheEdge { sides: Vec<Side>, past: bool },
}

/// An edge of a page.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Side {
    Top,
    Foot,
    Left,
    Right,
}

/// What the pages of a book lack for a press, page by page, in the order in
/// which each stands on its page from the top.
pub fn of(book: &Book) -> Vec<Lack> {
    // Step 26 is making it.
    let _ = book;
    Vec::new()
}
