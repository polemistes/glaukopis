//! What stands where on a page, for the window: the boxes, the things in
//! them, their lines and their words, each with where in the writer's text it
//! came from. Clicking, the way to the text and from it, and all that is marked
//! out on a page, read this and nothing else. The other side of it is
//! `src/lib/api/pages.ts`.
//!
//! It is made from the same [`Put`]s as the drawing, and sets each line as that
//! does, so that a word is where it is seen. How the letters are measured is
//! shared by all paragraphs that are printed alike, wherever they are and
//! however they were written: so where a word came from is asked of the
//! paragraph as it was read, never of what was measured.

use std::collections::BTreeMap;
use std::ops::Range;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::Value;
use unicode_segmentation::UnicodeSegmentation;

use super::everything::{of_design, of_element, said_by_name, said_of};
use super::{letters, told};
use crate::read::adjusting::{DRAWN, words_of};
use crate::read::behind;
use crate::read::cells::{self, Own, Parts};
use crate::read::colour;
use crate::read::counting::Sign;
use crate::read::design::{Design, ENTRY_AUTHORS, NUMBER_MARGIN, NUMBER_TEXT, step_of};
use crate::read::letters::reach;
use crate::read::made::AUTHORS;
use crate::read::reading::{Cargo, Item, Lane, Place, Read, Step, Table, What};
use crate::read::ready::{Came, Ready, THING, To};
use crate::read::settings::{Align, Look, OF_A_WHOLE, SIGNS_ABOUT, Said};
use crate::read::shapes::{Shape, turned};
use crate::read::sheet::{BOXES, BoxDesign, By, Carries, LEFT, Rect, Waits};
use crate::read::syllables::rules_of;
use crate::set::along;
use crate::set::blocks::is_hung;
use crate::set::book::Book;
use crate::set::flow::{Aside, CellAt, Flow, Numbers, Of, Put, Stands};
use crate::set::leads::{Where, lead_of};
use crate::set::lines::{Line, Measured, Placed};
use crate::set::paging::{Holds, Page, PageBox, Piece};
use crate::set::quarter;
use crate::set::running::Running;
use crate::set::same::{self, Set};
use crate::set::source::{At, Kind, Source, Spot, all_put, as_read, source_of, texts_of};
use glaukopis_document::numberings::{NumberAt, NumberPosition, Usually};

/// Some letters of a line that stand together: from where on the page and how
/// wide, and the first place in the writer's text that they came from and the
/// one after it.
pub type MapWord = (f64, f64, u32, u32);

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MapLine {
    pub x: f64,
    /// Where its letters stand.
    pub base: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    /// How far its spaces are from their best: 1 the widest they are to be, -1
    /// the closest. Nothing where they are as wide as they are in the font.
    #[serde(default, skip_serializing_if = "is_nought")]
    pub spaces: f64,
    /// How wide the room is that it was set in, where that is another than its own width. This and what is
    /// said of it, as how much more room it has over it, are in the measure of its text ([`MapThing::scale`]).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub room: Option<f64>,
    /// How much more room was asked for over it than it would have, or less,
    /// where that was said of it; at the top of a page there is none over it all the same.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub over: Option<f64>,
    /// From left to right.
    pub words: Vec<MapWord>,
}

/// A cell of a table, or as much of it as stands here: which it is, by its
/// row and its number there, and the room it has between the lines about it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MapCell {
    pub at: (u32, u32),
    /// Its column, counted from nought, and how many it goes over.
    pub column: u32,
    #[serde(default = "one", skip_serializing_if = "is_one")]
    pub columns: u32,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

/// A small sign in a text that has a style of its own ([`SmallSign`]), as much of it as stands here.
///
/// [`SmallSign`]: crate::read::ready::SmallSign
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MapSign {
    /// The name of its style: `note-sign`, `note-call`, `item-sign`, `lead`, `entry-authors`.
    pub style: String,
    /// The first letter that it came from, and the place after the last; nought for both of one that the program puts
    /// before the text.
    pub from: u32,
    pub to: u32,
    /// Where it stands: the number of a line here, the first word of that which is of it, and the place after the last.
    pub on: Vec<(u32, u32, u32)>,
}

/// A number of a numbering at a text, where it stands on the page. One that is counted and not printed is there too, and so
/// is a line that the numbering holds for and does not count, each with the room that a number would have in the margin.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MapNumber {
    /// The id of the numbering, and what tells that from every other of the document (`Numbered::key`).
    pub numbering: String,
    pub key: String,
    /// The letter of the text that something is said of it at: that with which its line begins, or its place.
    pub at: u32,
    /// Nothing where it is not counted.
    pub label: Option<String>,
    /// What is printed; nothing where it is not.
    pub printed: Option<String>,
    pub position: NumberPosition,
    /// Something is said of it by hand.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub set: bool,
    /// It is counted as one with the one before.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub joined: bool,
    /// The count begins at it.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub begins: bool,
    /// How it would be where nothing was said of just that by hand.
    pub usually: Usually,
    /// The line here that it stands at, by its number.
    pub line: u32,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

fn one() -> u32 {
    1
}

fn whole() -> f64 {
    1.0
}

fn is_whole(scale: &f64) -> bool {
    *scale == 1.0
}

fn is_one(n: &u32) -> bool {
    *n == 1
}

/// What stands in a box: a text, or so many of its lines as do, or a thing that stands in one.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MapThing {
    pub kind: Kind,
    pub place: Place,
    /// The name of its style in the design.
    pub style: String,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    /// By how many degrees it is turned about its middle.
    #[serde(default, skip_serializing_if = "is_nought")]
    pub turn: f64,
    /// How large it is on the page of what it is said to be, where its text
    /// was made smaller to have room in its box. A length that is said of it
    /// is so much less there.
    #[serde(default = "whole", skip_serializing_if = "is_whole")]
    pub scale: f64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub lines: Option<Vec<MapLine>>,
    /// Of a text: the small signs in it that stand here.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub signs: Vec<MapSign>,
    /// Of a table: those of its cells that stand here, what is printed again
    /// at the head of a page among them. What is in them comes after the
    /// table, as things of their own.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub cells: Option<Vec<MapCell>>,
    /// The numbers of numberings at it.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub numbers: Vec<MapNumber>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MapBox {
    /// Its name in the design of its page.
    pub name: String,
    /// What it carries, as a word.
    pub carries: String,
    /// Which element or which picture, by its id.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub said: Option<String>,
    /// Where the design says it, for all pages like this, as the path of a change.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub path: Option<String>,
    /// There is one of it for each thing it carries, beside its line.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub by_line: bool,
    /// It was drawn on this page, which alone has it: no design does.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub drawn: bool,
    /// What it shows is the same on each of its pages, as a header.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub same: bool,
    /// Its page comes again for as long as the text in it has more to come, where that may come again (`PageLaid::repeats`).
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub adds: bool,
    /// It is for an image or an element and has none yet: a frame to drag one into, of which nothing is printed.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub waits: Option<Waits>,
    /// Its columns, where it has more than one: where each begins on the page, and how wide it is.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub columns: Vec<(f64, f64)>,
    /// The panel of a folded page that it stands in, which its place is said from as from a page of its own.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub panel: Option<MapPanel>,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    /// By how many degrees it is turned about its middle, with all that is in
    /// it: what is in it is told of as if it were not.
    #[serde(default, skip_serializing_if = "is_nought")]
    pub turn: f64,
    /// Where it comes among the boxes of its page as they are drawn, the higher in front (the `order` of its design).
    #[serde(default, skip_serializing_if = "is_nought")]
    pub order: f64,
    /// The colour of its ground, of one that shades the first, and that of the line about it, as `#rrggbb`; and what it
    /// is cut to, where that is not the whole of its room. So it can be shown small without its page.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub ground: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub border: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub shape: Option<Shape>,
    pub things: Vec<MapThing>,
}

/// A panel of a folded page: where it begins from the left edge of that, how wide it is, and its margins at the side of
/// the spine and at the other.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct MapPanel {
    pub x: f64,
    pub width: f64,
    pub inner: f64,
    pub outer: f64,
}

/// How wide the margins of a page are, the inner being that at the spine.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Margins {
    pub inner: f64,
    pub outer: f64,
    pub top: f64,
    pub foot: f64,
}

/// What stands where on a page, in points from its top left corner, what is in front last.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageMap {
    pub number: usize,
    pub stamp: u64,
    /// It stands at the left of the spine.
    pub left: bool,
    /// The name of its design; none of a page that is left empty.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub design: Option<String>,
    /// Its design is its own alone, laid by hand: what is said of this page alone, a box drawn on it among it, is said
    /// there, `pages/<design>/…`, and not as an adjustment that goes with a letter (`laying.rs`). Not so of one that
    /// comes again: its design is that of all that come of it.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub own: bool,
    /// None of a page that is left empty, which has no design.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub margins: Option<Margins>,
    /// Of a folded page, where the margins at its folds end, from its left edge: one at each side of every fold.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub fold_margins: Vec<f64>,
    /// Where the design says its size and its margins, each by its name, as the paths of changes.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub paths: BTreeMap<String, String>,
    /// The elements that it is a page of, the nearest first: each begins a
    /// page, and nothing of what stands after it is on this one.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub within: Vec<String>,
    /// The elements that its text begins in, the nearest first, which need not begin a page: what one of them says of
    /// the margins holds for its text where it stands, the top and the foot on the pages that begin in it.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub begins_in: Vec<String>,
    /// The first letter of the text that stands on it, with which what is said of this page alone goes.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub from: Option<Spot>,
    pub boxes: Vec<MapBox>,
    /// What of the page that faces it reaches onto it past the spine, which is drawn on it too, under its own.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub facing: Option<FacingMap>,
    /// The boxes that show nothing on it, which `boxes` leaves out: one whose
    /// element or picture has no room here, or is not there, and words that say
    /// nothing on this page. Told so that the window can show where they are.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub empty: Vec<EmptyBox>,
}

/// The boxes of the page that faces another that reach onto that one past the spine, as the map of their own page has
/// them: on that one they stand so much further to the left (`left`) than on their own. So what lies across both is
/// found on either, and is the one thing that it is on its own page.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FacingMap {
    /// The number of their own page.
    pub page: usize,
    pub left: f64,
    pub boxes: Vec<MapBox>,
}

/// A box that shows nothing on a page: by its name, where it stands, and by how many degrees it is turned.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EmptyBox {
    pub name: String,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    #[serde(default, skip_serializing_if = "is_nought")]
    pub turn: f64,
}

/// A text on a page, or a word of it, whose look is asked for.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Asked {
    pub kind: Kind,
    /// The name of its style, as the map has it.
    pub style: String,
    /// The text, and a letter in it.
    #[serde(flatten)]
    pub spot: Spot,
    /// What is asked for is how that letter looks, and not the text.
    #[serde(default)]
    pub letter: bool,
    /// The place after the last letter that is asked about, where the words are to be told.
    #[serde(default)]
    pub to: Option<u32>,
    /// What is asked for is how a cell of a table is, by its row and its number there, and not the table.
    #[serde(default)]
    pub cell: Option<(u32, u32)>,
}

/// How a text is set, or how something else that is taken is, and where the design says it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct LookTold {
    /// Every setting by its name, also what nobody said: of a text a [`Look`],
    /// of a picture and a table with what only those have, and of either what
    /// the design says of notes and the like (`everything.rs`).
    pub look: Said,
    /// Where a setting is said for everything like this: what stands before
    /// its name in the path of a change. None of a word that looks as the
    /// text it stands in.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub path: Option<String>,
    /// The settings that are said elsewhere, nearer than that, each by its whole path.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub paths: BTreeMap<String, String>,
    /// Of a text in a box, and of a style that nothing of the running text is of: the boxes with such text in them, each by
    /// the path of what the design says there of all text in it, `pages/text/boxes/number/style`, with the settings that it
    /// says. What is said of all such texts holds in these too once they say it no more.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub boxes: BTreeMap<String, Vec<String>>,
    /// The settings that the design says by the name of one of its colours or
    /// its fonts, which `look` has as what that is: `@accent`.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub named: BTreeMap<String, String>,
    /// The words that were asked about, as they are printed, but for the
    /// numbers of pages: they have their noughts, so that what was asked of a
    /// line is known again whatever page that comes to be ([`AskedIn`]).
    ///
    /// [`AskedIn`]: crate::read::adjusting::AskedIn
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub words: Option<String>,
    /// The same words with the numbers of pages in them as the page shows
    /// them, where some stand in them, as in a line of a contents: what is
    /// copied of them.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub printed: Option<String>,
    /// Of a paragraph that stands right after something of another kind: where it is said how all such look that stand
    /// after that, `styles/text-after-quote`.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub after: Option<String>,
    /// Of the name of an element: which division of the document that is, by its name.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub division: Option<String>,
    /// Where the letter that is asked about leads when it is pressed.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub leads: Option<Leads>,
    /// Of a picture: how many dots to an inch it has at the size it stands in;
    /// none of a drawing, which has no dots, nor of one that stands nowhere.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub dots: Option<f64>,
    /// The settings that do nothing where it stands, by name, which the panel
    /// shows grey: of a heading on a ground, that the text after it begins on
    /// its line (`runIn`, decided in `runs.rs`).
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub idle: Vec<String>,
}

impl LookTold {
    /// The look of a text that it tells.
    pub fn look(&self) -> Look {
        Look::read(&self.look)
    }
}

/// Where words lead to when they are pressed.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum Leads {
    /// An address elsewhere.
    Address { address: String },
    /// A place in the document: where it is written, and where it stands on the pages.
    There { spot: Spot, at: Found },
}

/// Where something stands on the pages.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct Found {
    pub page: usize,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

/// The style of the writer's words in the margin.
const MARGIN: &str = "line-margin";

fn is_nought(n: &f64) -> bool {
    *n == 0.0
}

/// As near as a hundredth of a point: no nearer is seen, and it is a third as long to send.
fn near(n: f64) -> f64 {
    (n * 100.0).round() / 100.0
}

/// The map of one page of a book, by its place among them, with what the page that faces it has on it.
pub fn map(book: &Book, n: usize) -> PageMap {
    PageMap { facing: facing_of(book, n), ..alone(book, n) }
}

/// What of the page that faces one reaches onto it, as the map of that page has it.
fn facing_of(book: &Book, n: usize) -> Option<FacingMap> {
    let facing = book.running[n].facing.as_ref()?;
    let other = [n + 1, n.wrapping_sub(1)]
        .into_iter()
        .find(|&m| book.pages.get(m).is_some_and(|p| p.number == facing.page.number))?;
    // The boxes that reach, by their names and where they stand: of several of one name, as notes by their lines, those.
    let reaches = |of: &MapBox| {
        facing.page.boxes.iter().any(|there| {
            let at_its_place = || (near(there.room.x) - of.x).abs() < 0.02 && (near(there.room.y) - of.y).abs() < 0.02;
            *there.name == *of.name && (matches!(there.holds, Holds::Same(_)) || at_its_place())
        })
    };
    let boxes: Vec<MapBox> = alone(book, other).boxes.into_iter().filter(reaches).collect();
    (!boxes.is_empty()).then(|| FacingMap { page: facing.page.number, left: facing.left, boxes })
}

/// The map of one page of a book alone.
pub(super) fn alone(book: &Book, n: usize) -> PageMap {
    let page = &book.pages[n];
    let drawn = page.boxes.iter().filter(|of| is_drawn(book, n, page, of));
    let by_line = by_lines(book, page);
    let empty =
        page.boxes.iter().filter(|of| !is_drawn(book, n, page, of) && !by_line.iter().any(|by| **by == *of.name));
    let empty = empty.map(empty_box).collect();
    let left = book.at_left(page);
    let design = book.design_of(page);
    let running = &book.running[n];
    let Some(name) = &page.design else {
        let boxes = drawn.map(|of| of_box(&book.flow, of, running)).collect();
        let (paths, within, begins_in) = Default::default();
        return PageMap {
            number: page.number,
            stamp: told::stamp_of(book, n),
            left,
            design: None,
            own: false,
            margins: None,
            fold_margins: Vec::new(),
            paths,
            within,
            begins_in,
            from: None,
            boxes,
            facing: None,
            empty,
        };
    };
    let alone = page.alone.as_deref();
    let shape = design.page_with(name, left, alone);
    let boxes = &shape.boxes;
    let is_drawn = |of: &str| alone.and_then(|said| said.get(DRAWN)?.get(of)).is_some();
    let of_design = |of: &PageBox| {
        let there = boxes.get(&*of.name);
        let said = there.and_then(|there| match &there.carries {
            Carries::Element(id) | Carries::Figure(id) => Some(id.clone()),
            _ => None,
        });
        let drawn = is_drawn(&of.name);
        // One that was drawn here would be said in the design of this page, for all like it.
        let path = Some(match drawn {
            true => format!("pages/{}/boxes/{}", step_of(name), step_of(&of.name)),
            false => design.where_said(name, left, &["boxes", &of.name]),
        });
        let by_line = there.is_some_and(|there| there.by == By::Line);
        let columns = there.filter(|there| there.columns > 1 && !by_line).map(|there| {
            let room = of.room.less(&there.pad());
            there.columns_in(room.width).into_iter().map(|(x, wide)| (near(room.x + x), near(wide))).collect()
        });
        let columns = columns.unwrap_or_default();
        let order = there.map_or(0.0, |there| there.order);
        let adds = !drawn && there.is_some_and(BoxDesign::adds);
        let panel = there.and_then(|there| there.panel_on(&shape, left));
        let panel = panel.map(|of| of.map(near)).map(|[x, width, inner, outer]| MapPanel { x, width, inner, outer });
        MapBox { said, path, by_line, drawn, adds, columns, panel, order, ..of_box(&book.flow, of, running) }
    };
    let [inner, outer, top, foot] = page.margins.map(near);
    let said = ["width", "height", "inner", "outer", "top", "foot"];
    PageMap {
        number: page.number,
        stamp: told::stamp_of(book, n),
        left,
        design: Some(name.to_string()),
        own: super::laying::is_its_own(book, n),
        margins: Some(Margins { inner, outer, top, foot }),
        fold_margins: shape.fold_margins(left).into_iter().map(near).collect(),
        paths: said.map(|of| (of.to_owned(), design.where_said(name, left, &[of]))).into(),
        within: within(book, n),
        begins_in: begins_in(book, n),
        from: first_on(&book.flow, page),
        boxes: drawn.map(of_design).collect(),
        facing: None,
        empty,
    }
}

/// The boxes of a page that there is one of beside each line, by their names: what the design itself has of such a one is
/// no box of the page, since each thing that it carries has its own.
fn by_lines(book: &Book, page: &Page) -> Vec<String> {
    let Some(name) = &page.design else { return Vec::new() };
    let shape = book.design_of(page).page_with(name, book.at_left(page), page.alone.as_deref());
    shape.boxes.into_iter().filter(|(_, of)| of.by == By::Line).map(|(name, _)| name).collect()
}

fn empty_box(of: &PageBox) -> EmptyBox {
    let Rect { x, y, width, height } = of.room;
    EmptyBox {
        name: of.name.to_string(),
        x: near(x),
        y: near(y),
        width: near(width),
        height: near(height),
        turn: of.turn,
    }
}

/// A box that something named stands in: on which page, counted from 1, by which name, and where there.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BoxOn {
    pub page: usize,
    pub name: String,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    /// It was drawn on that page alone.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub drawn: bool,
    /// Nothing of what it names has room there.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub empty: bool,
}

/// Nothing of what a box names is in it.
fn is_empty(of: &PageBox) -> bool {
    of.holds.pieces().is_empty() && !matches!(of.holds, Holds::Same(_))
}

/// The boxes that name an element or a picture by its id, on all pages, in
/// the order in which what they name goes through them.
pub fn boxes_of(book: &Book, id: &str) -> Vec<BoxOn> {
    let mut out = Vec::new();
    for page in &book.pages {
        let mut here: Vec<&PageBox> = page.boxes.iter().filter(|of| of.named.as_deref() == Some(id)).collect();
        if here.iter().any(|of| is_empty(of)) {
            let by_line = by_lines(book, page);
            here.retain(|of| !is_empty(of) || !by_line.iter().any(|by| **by == *of.name));
        }
        here.sort_by(|a, b| a.comes.total_cmp(&b.comes));
        let drawn = |of: &PageBox| page.alone.as_deref().and_then(|said| said.get(DRAWN)?.get(&*of.name)).is_some();
        out.extend(here.into_iter().map(|of| BoxOn {
            page: page.number,
            name: of.name.to_string(),
            x: near(of.room.x),
            y: near(of.room.y),
            width: near(of.room.width),
            height: near(of.room.height),
            drawn: drawn(of),
            empty: is_empty(of),
        }));
    }
    out
}

/// The things of the running text that stand on a page, the first and the last in the row.
fn reach_of(page: &Page) -> Option<(usize, usize)> {
    let items = || page.text().flat_map(|piece| &piece.filled.things).filter(|put| !matches!(put.of, Of::Note { .. }));
    Some((items().map(|put| put.of.item()).min()?, items().map(|put| put.of.item()).max()?))
}

/// The elements that a page is one of: each begins a page, and nothing of
/// what stands after it is on this one.
fn within(book: &Book, n: usize) -> Vec<String> {
    let Read { elements, items, .. } = &book.flow.read;
    let page = &book.pages[n];
    let Some((first, last)) = reach_of(page) else {
        // With no text on it, it is of those whose pages it is.
        let over = std::iter::successors(page.on, |&e| elements[e].over);
        return over.filter_map(|e| Some(elements[e].id.as_deref()?.to_owned())).collect();
    };
    // It is said to begin one: that it stands at the top of one by chance is another thing.
    let begins = |element: usize| {
        let mut all = book.flow.rows.under(element);
        all.contains(&last) && all.find(|&item| book.flow.is_set(item)).is_some_and(|item| book.flow.begins_page(item))
    };
    let over = std::iter::successors(Some(items[first].element), |&e| elements[e].over);
    over.filter(|&e| !elements[e].notes && begins(e))
        .filter_map(|e| Some(elements[e].id.as_deref()?.to_owned()))
        .collect()
}

/// The elements that the text of a page begins in, the nearest first; those whose pages it is, where it has none.
fn begins_in(book: &Book, n: usize) -> Vec<String> {
    let Read { elements, items, .. } = &book.flow.read;
    let page = &book.pages[n];
    let first = reach_of(page).map(|(first, _)| items[first].element).or(page.on);
    let over = std::iter::successors(first, |&e| elements[e].over);
    over.filter(|&e| !elements[e].notes).filter_map(|e| Some(elements[e].id.as_deref()?.to_owned())).collect()
}

/// The first letter of the running text that stands on a page, or of what
/// else does.
fn first_on(flow: &Flow, page: &Page) -> Option<Spot> {
    let others = page.boxes.iter().flat_map(|of| of.holds.pieces());
    let mut all = page.text().chain(others).flat_map(|piece| &piece.filled.things);
    all.find_map(|put| {
        let at = match (&put.what, put.of) {
            // What a citation came to at the end is written in the text, where that is.
            (_, Of::Item(item)) if flow.read.items[item].note.is_some_and(|note| flow.read.notes[note].made) => {
                return None;
            }
            (Stands::Line(line), Of::Item(_)) => flow.text(put.of)?.ready.source(line.start),
            // What stands in a cell is of a table that may have begun before.
            (Stands::Picture { .. }, Of::Cell { .. }) => return None,
            (Stands::Whole { .. }, Of::Item(_)) | (Stands::Picture { .. } | Stands::Table { begins: true, .. }, _) => 0,
            _ => return None,
        };
        // What was measured is shared by all that is printed alike, and came from elsewhere: the paragraph is asked.
        let at = match (&put.what, &flow.read.items[put.of.item()].what) {
            (Stands::Line(line), What::Text(text)) => text.ready.source(line.start),
            _ => at,
        };
        Some(Spot { place: flow.read.items[put.of.item()].place.clone(), at })
    })
}

/// How a text that stands on the pages is set, or a letter of it: all that is
/// said of it, with what nobody said, and where the design says it. Of a
/// picture that is how it stands. Nothing of what is not there, but that of
/// the name of an element though neither that nor its number is printed.
pub fn look(book: &Book, asked: &Asked) -> Option<LookTold> {
    if let Some(told) = look_of_sign(book, asked) {
        return Some(told);
    }
    let told = look_there(book, asked);
    // The number of an element where it stands with its name, which is no thing of its own: as its name has it.
    if asked.spot.place.steps == [Step::Number] && told.is_none() {
        let element = book.flow.read.elements.iter().find(|e| e.id == asked.spot.place.element && !e.notes)?;
        let (style, look) = element.sign.as_ref()?;
        let path = Some(format!("styles/{}-sign", step_of(style)));
        let mut told = LookTold { look: said_of(&**look), path, ..LookTold::default() };
        said_by_name(&mut told, &book.design, &|setting| {
            book.design.styles.get(&format!("{style}-sign"))?.get(setting)
        });
        return Some(told);
    }
    if asked.spot.place.steps != [Step::Name] {
        return told;
    }
    let element = book.flow.read.elements.iter().find(|e| e.id == asked.spot.place.element && !e.notes)?;
    let of_name = || {
        let (style, look) = element.heading.as_ref()?;
        let path = Some(format!("styles/{}", step_of(style)));
        Some(LookTold { look: said_of(&**look), path, ..LookTold::default() })
    };
    let division = element.is.as_ref().map(|is| book.design.called(&is.id, book.flow.read.about.language.as_deref()));
    let told = told.or_else(of_name)?;
    // The window may not know the style of a name that it has not seen.
    let path = of_name().and_then(|of| of.path).filter(|_| !asked.letter).or(told.path);
    // A number is told with the words in it as they are printed, `Kapittel 1` and not `@chapter 1`.
    let sign = told.look.get("sign").and_then(serde_json::Value::as_str).unwrap_or_default();
    let sign = Sign::words(sign, book.flow.read.about.language.as_deref());
    let mut told = LookTold { division, path, ..told };
    told.look.insert("sign".into(), sign.into());
    if !asked.letter {
        of_element(&mut told, element, &book.design);
    }
    Some(told)
}

/// How a small sign of a text looks, where that is asked about by the name of its style, with the place of the text and
/// the letter that it came from. What is said of it is said of all signs of the style.
fn look_of_sign(book: &Book, Asked { kind, style, spot, .. }: &Asked) -> Option<LookTold> {
    let flow = &book.flow;
    if !["lead", "note-call", ENTRY_AUTHORS, NUMBER_TEXT, NUMBER_MARGIN].contains(&style.as_str())
        && !style.ends_with("-sign")
    {
        return None;
    }
    let items = flow.read.elements.iter().filter(|e| e.id == spot.place.element).flat_map(|e| e.items.clone());
    items.flat_map(|item| texts_of(flow, item)).find_map(|of| {
        let source = source_of(flow, of).filter(|source| source.kind == *kind && source.place == spot.place)?;
        if source.made.is_some_and(|at| at != spot.at) {
            return None;
        }
        let ready = &source.text.ready;
        let is_it = |range: &Range<usize>| {
            let (from, _, came) = ready.came(range.clone());
            came == Came::Nothing || from == spot.at
        };
        let sign = ready.signs.iter().find(|sign| sign.style == *style && is_it(&sign.range));
        // A number in a margin is none of its text.
        let in_margin = || {
            let steps = &spot.place.steps;
            let numbers = book.running.first()?.along.numbers(spot.place.element.as_deref(), steps);
            let one = numbers.iter().find(|one| one.at == spot.at || (one.from..=one.upto).contains(&spot.at))?;
            Some(flow.aside_look(Aside::Number(one.n)))
        };
        let look = match sign {
            Some(sign) => &sign.look,
            None if style == NUMBER_MARGIN => in_margin()?,
            None => return None,
        };
        let path = Some(format!("styles/{}", step_of(style)));
        let mut told = LookTold { look: said_of(&**look), path, ..LookTold::default() };
        tell_names(book, of, &mut told);
        Some(told)
    })
}

fn look_there(book: &Book, asked: &Asked) -> Option<LookTold> {
    let Asked { kind, style, spot, letter, to, cell } = asked;
    let flow = &book.flow;
    let items = flow.read.elements.iter().filter(|e| e.id == spot.place.element).flat_map(|e| e.items.clone());
    for of in items.flat_map(|item| texts_of(flow, item)) {
        let there = flow.read.items.get(of.item())?;
        let path = |style: &str| Some(format!("styles/{}", step_of(style)));
        let told_with = |look: &Look, path: Option<String>, more: Vec<Said>| {
            let mut told = LookTold { look: said_of(look), path, ..LookTold::default() };
            more.into_iter().for_each(|more| told.look.extend(more));
            if !letter {
                tell_more(book, of, &mut told);
            }
            // Nothing is divided in a language that no rules are known of.
            if rules_of(look.language.as_deref()).is_none() {
                told.look.insert("hyphenate".into(), false.into());
                told.idle.push("hyphenate".into());
            }
            told
        };
        let told = |look: &Look, path: Option<String>| told_with(look, path, Vec::new());
        let hung = |what: &What, style: &str| match what {
            What::Picture(picture) => Some(told_with(&picture.look, path(style), vec![said_of(&*picture.stands)])),
            What::Table(table) if cell.is_some() => look_of_cell(book, of, (&there.place, style), table, (*cell)?),
            What::Table(table) => {
                let more = vec![said_of(&*table.stands), said_of(&*table.ruled)];
                let mut told = told_with(&table.look, path(style), more);
                told.look.insert("wide".into(), table.wide.into());
                Some(told)
            }
            What::Formula(formula) => Some(told(&formula.look, path(style))),
            _ => None,
        };
        match (of, kind, &there.what) {
            (Of::Item(_), Kind::Formula, What::Formula(_)) if there.place == spot.place => {
                let mut told = hung(&there.what, &there.style)?;
                told.paths.extend(nearer(book, of, there));
                told.boxes = boxes_beside(book, of, there);
                return Some(told);
            }
            (Of::Item(item), Kind::Picture, What::Picture(_)) | (Of::Item(item), Kind::Table, What::Table(_))
                if there.place == spot.place =>
            {
                let told = hung(&there.what, &there.style)?;
                return Some(LookTold { dots: dots(book, Of::Picture { item, nth: 0 }), ..told });
            }
            (Of::Item(item), Kind::Picture | Kind::Table | Kind::Formula, What::Row(all)) => {
                let mut all = all.iter().filter(|one| is_hung(&one.what)).enumerate();
                let Some((nth, one)) = all.find(|(_, one)| one.place == spot.place) else { continue };
                let Some(told) = hung(&one.what, &one.style) else { continue };
                return Some(LookTold { dots: dots(book, Of::Picture { item, nth }), ..told });
            }
            (Of::Cell { .. }, Kind::Picture, _) => {
                let Some(one) = flow.shown(of).filter(|one| one.place == spot.place) else { continue };
                let Some(told) = hung(&one.what, &one.style) else { continue };
                return Some(LookTold { dots: dots(book, of), ..told });
            }
            _ => {}
        }
        let is_it = |source: &Source| {
            source.kind == *kind && source.place == spot.place && source.made.is_none_or(|at| at == spot.at)
        };
        let Some(Source { text, made, .. }) = source_of(flow, of).filter(is_it) else { continue };
        if style == MARGIN {
            let words = text.beside.first().map(|beside| &beside.margin)?;
            return Some(told(&flow.aside(words, Aside::Margin).set.ready.look, path(MARGIN)));
        }
        let ready = &text.ready;
        let words = to.map(|to| words_of(ready, spot.at, to));
        let printed = to.and_then(|to| printed_words(book, of, ready, spot.at, to));
        let leads = || {
            // All of a note that was made of a citation came from that.
            let from = if made.is_some() { 0 } else { spot.at };
            let to = if made.is_some() { Some(u32::MAX) } else { *to };
            leads(book, lead_of(ready, from, to)?)
        };
        let leads = letter.then(leads).flatten();
        if !letter || made.is_some() {
            let mut told = told(&ready.look, path(style));
            told.paths.extend(nearer(book, of, there));
            told.boxes = boxes_beside(book, of, there);
            let after = match of {
                Of::Item(item) if *kind == Kind::Text && there.place == spot.place => after_what(&flow.read, item),
                _ => None,
            };
            let after = after.and_then(|style| path(&style));
            if made.is_some() {
                // What a citation came to has nothing about its words.
                SIGNS_ABOUT.iter().for_each(|name| _ = told.look.remove(*name));
            }
            return Some(LookTold { words, printed, leads, after, ..told });
        }
        let at = ready.place(spot.at);
        let piece = ready.pieces.iter().find(|piece| piece.range.contains(&at));
        let own = ready.styles.iter().rev().find(|(range, _)| range.contains(&at));
        let path = own.and_then(|(_, style)| path(style));
        let look = piece.map_or(&ready.look, |piece| &piece.look);
        let mut told = told(look, path);
        if Arc::ptr_eq(look, &ready.look) {
            let nothing = said_of(&Look::default());
            told.look.extend(OF_A_WHOLE.map(|name| (name.to_owned(), nothing[name].clone())));
        }
        return Some(LookTold { words, printed, leads, ..told });
    }
    None
}

/// The name of the style of a paragraph for what it stands right after, whether anything is said of that or not
/// (`Reader::after`): none where that is of the same kind, or where nothing stands before it.
fn after_what(read: &Read, item: usize) -> Option<String> {
    let one = &read.items[item];
    if !matches!(one.what, What::Text(_)) || one.note.is_some() {
        return None;
    }
    if !one.after.is_empty() {
        return Some(one.after.clone());
    }
    let before = read.items[..item].iter().rev().find(|of| of.lane == one.lane && of.kind != AUTHORS)?;
    if matches!(before.what, What::Opening(_)) || before.kind == one.kind {
        return None;
    }
    let is = read.elements[before.element].is.as_ref().filter(|_| before.place.steps == [Step::Name]);
    let after = is.map_or_else(|| before.kind.clone(), |is| format!("heading-{}", is.id));
    Some(format!("{}-after-{after}", one.style))
}

/// The words of a stretch of a text with what the pages say in it as they do where it first stands, in place of what
/// stands in the stead of that, as the noughts of a number; none where it has nothing of the kind.
fn printed_words(book: &Book, of: Of, ready: &Ready, from: u32, to: u32) -> Option<String> {
    if ready.fields.is_empty() {
        return None;
    }
    let at = all_put(&book.pages).find(|at| at.put.of == of);
    let (page, name) = at.map_or((0, ""), |at| (at.page, &*at.of.name));
    let running = book.running.get(page)?;
    let (with, _) = ready.with_said(&(0..ready.text.len()), |late| running.says(&book.flow, late, name));
    Some(words_of(&with, from, to))
}

/// How a cell of a table is: the text in it, or a text that would stand there,
/// with what the cell has as a whole over that.
fn look_of_cell(
    book: &Book,
    of: Of,
    (place, style): (&Place, &str),
    table: &Table,
    (row, nth): (u32, u32),
) -> Option<LookTold> {
    let cell = table.rows.get(row as usize)?.get(nth as usize)?;
    let at = cells::spread(&table.spans()).get(row as usize)?.get(nth as usize)?.clone();
    let text = cell.items.iter().find_map(|item| match &item.what {
        What::Text(text) => Some((&text.ready.look, item.style.as_str())),
        _ => None,
    });
    let (look, name) = text.unwrap_or((&cell.look, cell.style));
    let path = Some(format!("styles/{}", step_of(name)));
    let mut told = LookTold { look: said_of(&**look), path, ..LookTold::default() };
    tell_more(book, of, &mut told);

    let none = Own::default();
    let own = cell.own.as_deref().unwrap_or(&none);
    let (whole, celled) = (said_of(&own.look), said_of(&own.celled));
    for setting in cells::of_cell() {
        told.named.remove(setting);
        let value = celled.get(setting).or_else(|| whole.get(setting)).cloned().unwrap_or_default();
        told.look.insert(setting.to_owned(), value);
    }
    let stands = own.stands().unwrap_or(table.ruled.cell_stands);
    told.look.insert("stands".into(), serde_json::to_value(stands).unwrap_or_default());
    // The room in it as it comes to, where nobody said it too.
    let shown = (0..book.flow.shots(of.item()).len()).map(|nth| Of::Picture { item: of.item(), nth });
    let grid = shown.filter(|of| book.flow.shown(*of).is_some_and(|there| there.place == *place));
    if let Some(room) = grid.filter_map(|of| book.flow.grid_of(of)).find_map(|grid| grid.room_at((row, nth))) {
        for (side, room) in ["insetTop", "insetBottom", "insetStart", "insetEnd"].into_iter().zip(room) {
            told.look.insert(side.into(), near(room).into());
        }
    }

    let design = design_at(book, of);
    let parts = Parts::read(&design.paragraph(style, 0, &[]));
    let nth = nth as usize;
    let path = |at: cells::At, name: &str| format!("styles/{}/{}:{}", step_of(style), at.name(), step_of(name));
    for setting in cells::of_cell() {
        // What the design says nothing of it would say of the column, the row or the cell, as that is said of.
        let usual = || match setting {
            "columnWidth" => cells::At::Column(at.columns.start),
            "height" => cells::At::Row(at.rows.start),
            _ => cells::At::Cell(at.rows.start, nth),
        };
        told.paths.insert(setting.into(), path(parts.says(&at, nth, setting).unwrap_or_else(usual), setting));
    }
    for (setting, _) in parts.of(&at, nth) {
        let says = parts.says(&at, nth, &setting);
        told.paths.extend(says.map(|at| (setting.clone(), path(at, &setting))));
    }
    said_by_name(&mut told, design, &|name| own.said.get(name));
    Some(told)
}

/// How many dots to an inch of the page a picture has where it stands.
fn dots(book: &Book, of: Of) -> Option<f64> {
    let shown = book.flow.picture_of(of)?;
    all_put(&book.pages).filter(|at| at.put.of == of).find_map(|at| match &at.put.what {
        Stands::Picture { width, height, framed } => {
            let room = Rect { x: 0.0, y: 0.0, width: *width, height: *height }.times(at.piece.scale(), (0.0, 0.0));
            shown.dots(&room, framed).map(f64::round)
        }
        _ => None,
    })
}

/// The design that holds where a thing stands.
fn design_at(book: &Book, of: Of) -> &Design {
    let page = all_put(&book.pages).find(|at| at.put.of.item() == of.item()).map(|at| &book.pages[at.page]);
    page.map_or(&book.design, |page| book.design_of(page))
}

/// What is said of a paragraph among those before and after it, on its page: nothing to what stands in or with something
/// else, as a caption, a note and the words of a cell.
const OF_THE_ROW: [&str; 9] =
    ["begins", "across", "grid", "withNext", "withBefore", "runIn", "breakUnder", "breakOver", "breakStyle"];

/// Tells what of the settings of a text is said by the name of a colour or a font, and what the design says besides of notes and the like.
fn tell_more(book: &Book, of: Of, told: &mut LookTold) {
    tell_names(book, of, told);
    of_design(told, design_at(book, of));
    let across = all_put(&book.pages).find(|at| at.put.of == of).and_then(|at| at.piece.space.across);
    let mut idle = book.flow.idle(of, across);
    match of {
        // No page begins within a box.
        Of::Item(item) if matches!(book.flow.read.items[item].lane, Lane::Box(_)) => {
            idle.extend(["begins", "uses/begins"]);
        }
        Of::Caption { .. } | Of::Kept { .. } | Of::Cell { .. } | Of::Note { .. } if book.flow.text(of).is_some() => {
            idle.extend(OF_THE_ROW);
            if matches!(of, Of::Cell { .. }) {
                idle.extend(cells::WHOLE);
            }
            // Notes that stand after one another have that room between them.
            if !matches!(of, Of::Note { .. }) || !design_at(book, of).notes.together {
                idle.push("runRoom");
            }
        }
        _ => {}
    }
    told.idle = idle.into_iter().map(String::from).collect();
}

fn tell_names(book: &Book, of: Of, told: &mut LookTold) {
    let design = design_at(book, of);
    if let Some(style) = told.path.as_deref().and_then(|path| path.strip_prefix("styles/")) {
        let style = style.replace("~1", "/").replace("~0", "~");
        let said = design.paragraph(&style, 0, &[]);
        // The ink of a picture is that of the text where nobody said it.
        let usual = said_of(&crate::read::standing::Standing::default());
        said_by_name(told, design, &|name| said.get(name).or_else(|| usual.get(name).filter(|_| name == "ink")));
    }
}

/// Where words lead to, as the window is told of it; nothing where that is printed nowhere.
fn leads(book: &Book, to: &To) -> Option<Leads> {
    if let To::Address(address) = to {
        return Some(Leads::Address { address: address.clone() });
    }
    let (spot, at, letter) = Where::of(&book.flow, &book.pages).written(to)?;
    Some(Leads::There { spot, at: found_at(book, &at, letter)? })
}

/// The settings of a text that are said of it nearer than by its style: by
/// the box that carries it, or for what it stands after.
fn nearer(book: &Book, of: Of, item: &Item) -> BTreeMap<String, String> {
    let mut out = BTreeMap::new();
    let Of::Item(n) = of else { return out };
    let found = || all_put(&book.pages).find(|at| at.put.of == Of::Item(n)).map(|at| (at.page, at.of));
    let page = found().or_else(|| same::first_with(&book.flow, &book.pages, n));
    let page = page.map(|(page, of)| (&book.pages[page], of));
    let design = page.map_or(&book.design, |(page, _)| book.design_of(page));
    if let Some(said) = design.styles.get(&item.after) {
        let path = |name: &String| format!("styles/{}/{}", step_of(&item.after), step_of(name));
        out.extend(said.keys().map(|name| (name.clone(), path(name))));
    }
    if item.lane != Lane::Text
        && let Some((page, of)) = page
        && let Some(name) = &page.design
    {
        let left = book.at_left(page);
        if let Some(there) = design.page(name, left).boxes.get(&*of.name) {
            let path = design.where_said(name, left, &["boxes", &of.name]);
            let path = |name: &String| format!("{path}/style/{}", step_of(name));
            out.extend(there.style.keys().map(|name| (name.clone(), path(name))));
        }
    }
    out
}

/// The boxes that a text in a box is told with ([`LookTold::boxes`]); none of what stands in the running text, or in a text.
fn boxes_beside(book: &Book, of: Of, item: &Item) -> BTreeMap<String, Vec<String>> {
    match of {
        Of::Item(_) if matches!(item.lane, Lane::Box(_)) => boxes_with(book, &item.style),
        _ => BTreeMap::new(),
    }
}

/// The boxes of the document's design that have text of a style in them ([`LookTold::boxes`]).
pub(super) fn boxes_with(book: &Book, style: &str) -> BTreeMap<String, Vec<String>> {
    let (flow, design) = (&book.flow, &book.design);
    let has = |of: usize| {
        let all = std::iter::successors(flow.rows.carried(of), |&n| flow.rows.after(n));
        all.map(|n| &flow.read.items[n]).take_while(|item| item.lane == Lane::Box(of)).any(|item| item.style == *style)
    };
    let having: Vec<bool> = (0..flow.read.carried.len()).map(has).collect();
    let has_such = |there: &BoxDesign| {
        let is = |cargo: &Cargo| match there.carries {
            Carries::Name => *cargo == Cargo::Name,
            Carries::Number => *cargo == Cargo::Number,
            _ => cargo.is_named_by(&there.carries),
        };
        let all = || flow.read.carried.iter().enumerate().filter(|(_, carried)| is(&carried.cargo));
        // What it shows is read by itself for each box that says otherwise of its letters.
        let says = there.of_text();
        let mut own = all().filter(|(_, carried)| carried.style == says).peekable();
        if own.peek().is_some() {
            return own.any(|(n, _)| having[n]);
        }
        // Of one that is on no page yet what is said of its text is all that is known.
        all().any(|(n, _)| having[n]) || there.text_style.as_deref() == Some(style)
    };
    let mut out = BTreeMap::new();
    for (name, said) in &design.pages {
        // One that is on the pages at one side alone is not on those at the other.
        let there = [false, true].map(|left| design.page(name, left).boxes);
        for left in [false, true] {
            let said = if left { said.get(LEFT).and_then(Value::as_object) } else { Some(said) };
            let Some(boxes) = said.and_then(|said| said.get(BOXES)?.as_object()) else { continue };
            for (of, said) in boxes {
                let Some(says) = said.get("style").and_then(Value::as_object) else { continue };
                if !there.iter().filter_map(|boxes| boxes.get(of)).any(has_such) {
                    continue;
                }
                let steps = ["pages", name].into_iter().chain(left.then_some(LEFT)).chain([BOXES, of, "style"]);
                let path = steps.map(step_of).collect::<Vec<_>>().join("/");
                out.insert(path, says.iter().filter(|(_, of)| !of.is_null()).map(|(name, _)| name.clone()).collect());
            }
        }
    }
    out
}

/// Something is seen of a box, if only its ground; or it is that of the number of the page, which is not shown.
fn is_drawn(book: &Book, n: usize, page: &Page, of: &PageBox) -> bool {
    match &of.holds {
        _ if of.stays => true,
        Holds::Carried(pieces) => !pieces.is_empty(),
        Holds::Same(same) => {
            let (flow, running) = (&book.flow, &book.running[n]);
            page.shows(same, flow) && (same.lacks_number(flow, of, running) || same.set(flow, of, running).is_some())
        }
        // One that is as high as what is in it is not there where nothing is.
        Holds::Text(_) if of.room.height <= 0.0 => false,
        Holds::Text(_) | Holds::Nothing => true,
    }
}

fn of_box(flow: &Flow, of: &PageBox, running: &Running) -> MapBox {
    // A text that is the same on every page is told as it stands on this one.
    if let Holds::Same(same) = &of.holds
        && let Some(Set { flow, of }) = same.set(flow, of, running)
    {
        return MapBox { same: true, ..of_box(&flow, &of, running) };
    }
    if let Holds::Same(same) = &of.holds
        && let Some(of) = same.without_number(flow, of, running)
    {
        return MapBox { same: true, ..of_box(flow, &of, running) };
    }
    let mut things = Vec::new();
    for piece in of.holds.pieces() {
        // What goes on in another column is another thing there.
        things.extend(
            in_piece(flow, (running, &of.name, false), piece, &|_| true).into_iter().filter_map(Standing::told),
        );
    }
    // The lines that the box prints itself are told after what is in it.
    for (flow, piece) in of.onward.iter().filter_map(|line| line.set(running, &of.name)) {
        things.extend(
            in_piece(&flow, (running, &of.name, false), &piece, &|_| true).into_iter().filter_map(Standing::told),
        );
    }
    let Rect { x, y, width, height } = of.room;
    MapBox {
        name: of.name.to_string(),
        carries: of.carries.to_owned(),
        said: None,
        path: None,
        by_line: false,
        drawn: false,
        same: matches!(of.holds, Holds::Same(_)),
        adds: false,
        waits: of.waits,
        columns: Vec::new(),
        panel: None,
        x: near(x),
        y: near(y),
        width: near(width),
        height: near(height),
        turn: of.turn,
        order: 0.0,
        ground: of.look.ground.as_deref().and_then(behind::hex),
        border: of.look.border.as_deref().filter(|_| of.look.border_width > 0.0).and_then(colour::hex),
        shape: Some(of.shape.clone()).filter(|shape| *shape != Shape::Square),
        things,
    }
}

/// What some of all that is put in a piece comes to be, on a page and in a box by its name, and whether each letter is
/// told and not the words. What stands sideways is put together as if it were upright, and then turned where it stands:
/// each thing about its own middle, as any that is turned is told of.
pub(super) fn in_piece<'a>(
    flow: &'a Flow,
    says: (&Running, &str, bool),
    piece: &Piece,
    which: &dyn Fn(&Put) -> bool,
) -> Vec<Standing<'a>> {
    let (mut sideways, mut here) = (Vec::new(), Vec::new());
    let (corner, scale) = (piece.corner(), piece.scale());
    // What was made smaller is told of as it is said to be, and that is then made as much smaller as it is on the page.
    let (left, top) = if scale == 1.0 { corner } else { (0.0, 0.0) };
    for put in piece.filled.things.iter().filter(|put| which(put)) {
        let (x, y) = (left + put.x, top + put.y);
        if piece.filled.is_turned(put) {
            let (x, y) = quarter::upright((x, y));
            thing(flow, says, put, x, y, &mut sideways);
        } else {
            thing(flow, says, put, x, y, &mut here);
        }
    }
    for all in [&mut sideways, &mut here] {
        settle(all);
    }
    sideways.iter_mut().for_each(Standing::turn);
    sideways.extend(here);
    if scale != 1.0 {
        sideways.iter_mut().for_each(|there| there.made_smaller(scale, corner));
    }
    sideways
}

/// Gives every text the room of its lines: all of it, whatever stands in
/// them, but of a line that another text goes on in no more than its own words.
fn settle(all: &mut [Standing]) {
    for n in 0..all.len() {
        let rooms = std::mem::take(&mut all[n].rooms);
        for (line, mut room) in rooms {
            let MapLine { x, base, width, .. } = all[n].lines[line];
            let goes_on = |next: &MapLine| (next.base - base).abs() < 0.02 && next.x >= x + width - 0.02;
            if all.get(n + 1).and_then(|next| next.lines.first()).is_some_and(goes_on) {
                room.width = (x + width - room.x).max(0.0);
            }
            all[n].takes(room);
        }
    }
}

/// A thing as it is put together of all that is put on the page of it.
pub(super) struct Standing<'a> {
    of: Of,
    kind: Kind,
    place: Place,
    style: &'a str,
    /// What it takes, as far as that is known.
    room: Option<Rect>,
    /// The rooms of its lines, each by its number among them, until they are settled ([`settle`]).
    rooms: Vec<(usize, Rect)>,
    turn: f64,
    scale: f64,
    lines: Vec<MapLine>,
    signs: Vec<MapSign>,
    /// What stands before its first line, and is put on the page before that.
    sign: Option<MapWord>,
    initial: Vec<Placed>,
    cells: Option<Vec<MapCell>>,
    numbers: Vec<MapNumber>,
}

impl<'a> Standing<'a> {
    fn new(of: Of, kind: Kind, place: Place, style: &'a str) -> Standing<'a> {
        let (lines, initial) = (Vec::new(), Vec::new());
        let (rooms, turn, scale) = (Vec::new(), 0.0, 1.0);
        let (room, signs, sign, cells, numbers) = (None, Vec::new(), None, None, Vec::new());
        Standing { of, kind, place, style, room, rooms, turn, scale, lines, signs, sign, initial, cells, numbers }
    }

    /// Some words of a line, by their numbers there, are a small sign of it.
    fn signed(&mut self, style: &str, (from, to): (u32, u32), on: (usize, Range<usize>)) {
        let on = (on.0 as u32, on.1.start as u32, on.1.end as u32);
        match self.signs.iter_mut().find(|sign| sign.style == style && sign.from == from) {
            Some(sign) => sign.on.push(on),
            None => self.signs.push(MapSign { style: style.to_owned(), from, to, on: vec![on] }),
        }
    }

    fn takes(&mut self, room: Rect) {
        self.room = Some(self.room.map_or(room, |before| before.with(&room)));
    }

    /// Turns it a quarter, with all that the page has of its kind, and tells of it as if it were turned about its middle.
    fn turn(&mut self) {
        let Some(room) = &mut self.room else { return };
        let middle = (room.x + room.width / 2.0, room.y + room.height / 2.0);
        let there = quarter::turned(middle);
        let (x, y) = (there.0 - middle.0, there.1 - middle.1);
        (room.x, room.y) = (room.x + x, room.y + y);
        self.turn += quarter::QUARTER;
        for line in &mut self.lines {
            (line.x, line.y, line.base) = (near(line.x + x), near(line.y + y), near(line.base + y));
            line.words.iter_mut().for_each(|word| word.0 = near(word.0 + x));
        }
        for cell in self.cells.iter_mut().flatten() {
            (cell.x, cell.y) = (near(cell.x + x), near(cell.y + y));
        }
        for number in &mut self.numbers {
            (number.x, number.y) = (near(number.x + x), near(number.y + y));
        }
    }

    /// Puts it on the page from a corner on, where it is so much smaller than it is said to be.
    fn made_smaller(&mut self, scale: f64, (x, y): (f64, f64)) {
        let (across, down) = (|at: f64| near(x + at * scale), |at: f64| near(y + at * scale));
        let long = |of: f64| near(of * scale);
        self.scale = scale;
        self.room = self.room.map(|room| {
            let room = room.times(scale, (0.0, 0.0));
            Rect { x: x + room.x, y: y + room.y, ..room }
        });
        for line in &mut self.lines {
            // What is asked of a line goes by the room that it was set in, which is told as that was.
            line.room.get_or_insert(line.width);
            (line.x, line.base, line.y) = (across(line.x), down(line.base), down(line.y));
            (line.width, line.height) = (long(line.width), long(line.height));
            line.words.iter_mut().for_each(|word| (word.0, word.1) = (across(word.0), long(word.1)));
        }
        for cell in self.cells.iter_mut().flatten() {
            (cell.x, cell.y) = (across(cell.x), down(cell.y));
            (cell.width, cell.height) = (long(cell.width), long(cell.height));
        }
        for number in &mut self.numbers {
            (number.x, number.y) = (across(number.x), down(number.y));
            (number.width, number.height) = (long(number.width), long(number.height));
        }
    }

    pub(super) fn told(self) -> Option<MapThing> {
        let Standing { kind, place, style, room, turn, scale, lines, signs, cells, numbers, .. } = self;
        let Rect { x, y, width, height } = room?;
        let lines = matches!(kind, Kind::Text | Kind::Note).then_some(lines);
        let (x, y, width, height) = (near(x), near(y), near(width), near(height));
        let style = style.to_owned();
        Some(MapThing { kind, place, style, x, y, width, height, turn, scale, lines, signs, cells, numbers })
    }
}

/// Puts into the map what is put on the page.
fn thing<'a>(
    flow: &'a Flow,
    (running, name, each): (&Running, &str, bool),
    put: &Put,
    x: f64,
    y: f64,
    out: &mut Vec<Standing<'a>>,
) {
    let of = put.of;
    match &put.what {
        Stands::Line(line) => {
            let Some((measured, source)) = flow.text(of).zip(source_of(flow, of)) else { return };
            let (up, down) = measured.reach(line);
            let room = Rect { x, y: y - up, width: line.room.width, height: up + down };
            let standing = text(of, &source, out);
            let initial = std::mem::take(&mut standing.initial);
            let sign = standing.sign.take();
            let (mut told, signs) = match running.put_in(flow, of, line, name) {
                Some((set, line)) => of_line((&set.ready, each), &set, &line, (x, y), initial, sign),
                None => of_line((&source.text.ready, each), measured, line, (x, y), initial, sign),
            };
            told.over = line.over(&source.text.ready);
            if let Some(at) = source.made {
                told.words.iter_mut().for_each(|word| (word.2, word.3) = (at, at + 1));
            }
            let room = room.with(&Rect { x: told.x, y: room.y, width: told.width, height: room.height });
            let ready = &source.text.ready;
            for (nth, words) in signs {
                let sign = &ready.signs[nth];
                let (from, to, _) = ready.came(sign.range.clone());
                standing.signed(&sign.style, (from, to), (standing.lines.len(), words));
            }
            standing.rooms.push((standing.lines.len(), room));
            standing.lines.push(told);
        }
        Stands::Sign => {
            let Some(sign) = flow.sign(of) else { return };
            match source_of(flow, of) {
                Some(source) => {
                    let said = running.sign(flow, of, name).map(|(said, on)| (x + on, said.width));
                    let (x, width) = said.unwrap_or((x, sign.width));
                    text(of, &source, out).sign = Some((x, width, 0, 0));
                }
                // The number of a formula.
                None => {
                    let Some(formula) = out.iter_mut().rev().find(|there| there.of == of) else { return };
                    let (up, down) = sign.set.reach(&sign.line);
                    formula.takes(Rect { x, y: y - up, width: sign.width, height: up + down });
                }
            }
        }
        Stands::Initial { scale } => {
            let Some((initial, source)) = flow.initial(of).zip(source_of(flow, of)) else { return };
            let letters = initial.letters.set.set(&initial.letters.line).places;
            let standing = text(of, &source, out);
            let at = |of: Placed| Placed { x: x + of.x * scale, width: of.width * scale, ..of };
            standing.initial = letters.into_iter().map(at).collect();
        }
        Stands::Whole { scale, broken } => {
            let item = flow.shown(of).or_else(|| flow.in_cell_of(of)).or_else(|| flow.read.items.get(of.item()));
            let Some((frame, item)) = flow.whole_as(of, *broken).zip(item) else { return };
            let mut standing = Standing::new(of, Kind::Formula, item.place.clone(), &item.style);
            let (width, height) = (frame.width().to_pt() * scale, frame.height().to_pt() * scale);
            standing.takes(Rect { x, y: y - frame.ascent().to_pt() * scale, width, height });
            out.push(standing);
        }
        Stands::Picture { width, height, framed } => {
            let Some(Item { place, style, .. }) = flow.shown(of) else { return };
            let mut standing = Standing::new(of, Kind::Picture, place.clone(), style);
            standing.takes(Rect { x, y, width: *width, height: *height });
            standing.turn = framed.turn;
            out.push(standing);
        }
        Stands::Aside { words, what, width, align } => {
            let Some(source) = source_of(flow, of) else { return };
            match what {
                // The words at a break between boxes are the program's, and a number is told with its line.
                Aside::Number(_) | Aside::Broken(_) => {}
                // What the writer put in the margin leads to the line that it stands beside.
                Aside::Margin => {
                    let Some(line) = out.iter().rev().find(|there| there.of == of).and_then(|there| there.lines.last())
                    else {
                        return;
                    };
                    let at = line.words.iter().map(|word| word.2).min().unwrap_or_default();
                    let mut standing = Standing::new(of, source.kind, source.place.clone(), MARGIN);
                    let (set, lines) = match width {
                        Some(width) => flow.aside_in(words, *what, *width, *align),
                        None => {
                            let single = flow.aside(words, *what);
                            (single.set, vec![single.line])
                        }
                    };
                    for (n, line) in lines.iter().enumerate() {
                        let base = y + n as f64 * set.ready.look.line_spacing;
                        let (mut told, _) = of_line((&set.ready, false), &set, line, (x, base), Vec::new(), None);
                        told.words.iter_mut().for_each(|word| (word.2, word.3) = (at, at));
                        standing.takes(Rect { x: told.x, y: told.y, width: told.width, height: told.height });
                        standing.lines.push(told);
                    }
                    // Not where the next line of the paragraph looks for its own.
                    out.insert(0, standing);
                }
            }
        }
        // The letters are told of one line, without what stands at that.
        Stands::Numbers(line) if !each => {
            let Some(standing) = out.iter_mut().rev().find(|there| there.of == of && there.style != MARGIN) else {
                return;
            };
            numbers_at(flow, running, (put, line), (x, y), standing);
        }
        Stands::Numbers(_) => {}
        Stands::Table { width, height, cells, .. } => {
            let Some((Item { place, style, .. }, grid)) = flow.shown(of).zip(flow.grid_of(of)) else { return };
            let mut standing = Standing::new(of, Kind::Table, place.clone(), style);
            standing.takes(Rect { x, y, width: *width, height: *height });
            let told = |at: &CellAt| {
                let cell = &grid.cells[at.cell];
                MapCell {
                    at: cell.at,
                    column: cell.columns.start as u32,
                    columns: cell.columns.len() as u32,
                    x: near(x + at.x),
                    y: near(y + at.y),
                    width: near(at.width),
                    height: near(at.height),
                }
            };
            standing.cells = Some(cells.iter().map(told).collect());
            out.push(standing);
        }
        // A table made smaller to fit is a piece of its own by the time a page is mapped (`Piece::scaled`).
        Stands::Ground { .. } | Stands::Panel { .. } | Stands::Rule { .. } | Stands::Scaled { .. } => {}
    }
}

/// Tells of the numbers that the last line of a text has: in it, beside it and over it.
fn numbers_at(
    flow: &Flow,
    running: &Running,
    (put, line): (&Put, &Numbers),
    (x, y): (f64, f64),
    standing: &mut Standing,
) {
    let Some(nth) = standing.lines.len().checked_sub(1) else { return };
    let along = &running.along;
    let told = |one: &NumberAt, room: Rect| {
        let NumberAt { n, at, number, .. } = one;
        MapNumber {
            numbering: along.numberings()[*n].id.clone(),
            key: along.key(*n).to_owned(),
            at: *at,
            label: number.label.clone(),
            printed: number.printed.clone(),
            position: along::position(along, one),
            set: number.set,
            joined: number.joined,
            begins: number.begins,
            usually: number.usually,
            line: nth as u32,
            x: near(room.x),
            y: near(room.y),
            width: near(room.width),
            height: near(room.height),
        }
    };
    let room_of = |n: usize, x: f64, y: f64, width: f64| {
        let (up, down) = reach(flow.aside_look(Aside::Number(n)));
        Rect { x, y: y - up, width, height: up + down }
    };
    // Those in the text are small signs of it, in the order that they stand in.
    if let Some(text) = as_read(flow, put.of) {
        let here = standing.signs.iter().filter(|sign| sign.style == NUMBER_TEXT);
        let mut here: Vec<(u32, u32)> =
            here.flat_map(|sign| &sign.on).filter(|on| on.0 == nth as u32).map(|on| (on.1, on.2)).collect();
        here.sort_unstable();
        let words = &standing.lines[nth].words;
        // The first has those before a large letter as well.
        let from = if line.first { 0 } else { line.from };
        let within = text.ready.numbers.iter().filter(|of| (from..line.next).contains(&of.range.start));
        let numbers = along.numbers(standing.place.element.as_deref(), &standing.place.steps);
        let mut in_text = Vec::new();
        for (of, (from, to)) in within.zip(here) {
            let Some(one) = numbers.iter().find(|one| (one.n, one.at) == (of.n, of.at)) else { continue };
            let Some((first, last)) = words.get(from as usize).zip(words.get((to as usize).max(1) - 1)) else {
                continue;
            };
            let (from, to) = (first.0.min(last.0), (first.0 + first.1).max(last.0 + last.1));
            // As high as its own letters, and raised as they are.
            let sign = text.ready.signs.iter().find(|sign| sign.style == NUMBER_TEXT && sign.range == of.range);
            let Some(look) = sign.map(|sign| &sign.look) else { continue };
            let (up, down) = reach(look);
            let base = y - look.raise * look.size;
            in_text.push(told(one, Rect { x: from, y: base - up, width: to - from, height: up + down }));
        }
        standing.numbers.extend(in_text);
    }
    for of in along::placed(flow, running, put) {
        let (left, base) = (x - put.x + of.x, y - put.y + of.y);
        standing.numbers.push(told(of.one, room_of(of.one.n, left, base, of.width)));
    }
}

/// The text that some lines are of, as far as it stands in the map already.
fn text<'a, 'b>(of: Of, source: &Source<'a>, out: &'b mut Vec<Standing<'a>>) -> &'b mut Standing<'a> {
    let there = out.iter().rposition(|there| there.of == of && there.style != MARGIN);
    let n = there.unwrap_or_else(|| {
        out.push(Standing::new(of, source.kind, source.place.clone(), source.style));
        out.len() - 1
    });
    &mut out[n]
}

/// A line whose room begins at a place and whose letters stand there, with
/// the large letters and the sign that stand before it. Where that is asked, `each` letter is told as a word is else.
/// With the small signs that are on it, each by its number among those of the paragraph, and which of the words it is.
fn of_line(
    (ready, each): (&Ready, bool),
    measured: &Measured,
    line: &Line,
    (x, base): (f64, f64),
    initial: Vec<Placed>,
    sign: Option<MapWord>,
) -> (MapLine, Vec<(usize, Range<usize>)>) {
    let set = measured.set(line);
    let (up, down) = measured.reach(line);
    let (mut from, mut to) = (x + set.start, x + set.start + set.width);
    let last = set.places.iter().map(|of| of.x + of.width).fold(set.start, f64::max);
    let letters = set.places.iter().map(|of| Placed { x: x + of.x, ..*of });
    let all = initial.into_iter().chain(letters).collect();
    let mut words = match each {
        true => letters::each(ready, all).into_iter().map(|word| (word, 0..0)).collect(),
        false => words(ready, all),
    };
    // The hyphen belongs to the word that is divided.
    let hyphen = set.start + set.width - last;
    if line.hyphen && hyphen > 0.0 && !each {
        let ends = words.iter_mut().max_by(|(a, _), (b, _)| (a.0 + a.1).total_cmp(&(b.0 + b.1)));
        ends.into_iter().for_each(|(word, _)| word.1 += hyphen);
    }
    // What stands apart before the text is of no letters of it.
    words.extend(sign.map(|sign| (sign, 0..0)));
    words.sort_by(|(a, _), (b, _)| a.0.total_cmp(&b.0));
    let is_of = |sign: &Range<usize>, of: &Range<usize>| match sign.is_empty() {
        true => of.is_empty(),
        false => sign.start < of.end && of.start < sign.end,
    };
    let signs = ready.signs.iter().enumerate().filter(|_| !each).filter_map(|(nth, sign)| {
        let first = words.iter().position(|(_, of)| is_of(&sign.range, of))?;
        let last = words.iter().rposition(|(_, of)| is_of(&sign.range, of))?;
        Some((nth, first..last + 1))
    });
    let signs = signs.collect();
    let mut words: Vec<MapWord> = words.into_iter().map(|(word, _)| word).collect();
    for word in &mut words {
        (from, to) = (from.min(word.0), to.max(word.0 + word.1));
        (word.0, word.1) = (near(word.0), near(word.1));
    }
    let (y, width, height) = (near(base - up), near(to - from), near(up + down));
    let (spaces, room) = (spaces(&ready.look, line), near(line.wide));
    let room = (room != width).then_some(room);
    (MapLine { x: near(from), base: near(base), y, width, height, spaces, room, over: None, words }, signs)
}

/// How far the spaces of a line are from their best, where they were made wider or closer at all.
fn spaces(look: &Look, line: &Line) -> f64 {
    if line.loose != 0.0 {
        return near(line.loose);
    }
    let align = if line.last && look.align == Align::Justified { look.last_line } else { look.align };
    if align == Align::Justified || line.ratio < 0.0 { near(line.ratio) } else { 0.0 }
}

/// The words that some letters of a paragraph are, each where it stands, and from which of its letters to which.
fn words(ready: &Ready, mut letters: Vec<Placed>) -> Vec<(MapWord, Range<usize>)> {
    // A text that runs from right to left has its words in the order it is read in.
    letters.sort_by_key(|of| of.start);
    let Some((first, last)) = letters.first().zip(letters.last()) else { return Vec::new() };
    let all = first.start..last.end;
    let is_word = |of: &str| of.chars().any(char::is_alphanumeric);
    let begins = ready.text[all.clone()].split_word_bound_indices().filter(|(_, word)| is_word(word));
    let begins: Vec<usize> = begins.map(|(at, _)| all.start + at).collect();

    struct Word {
        left: f64,
        right: f64,
        from: u32,
        to: u32,
        /// The thing it was made of, by its place.
        thing: Option<u32>,
        /// There are letters in it, and not signs alone.
        is_word: bool,
        start: usize,
        end: usize,
    }
    // So is the number of a numbering, whatever comes after it.
    let ends_number = |at: usize| ready.numbers.iter().any(|number| number.range.end == at);
    // The number of a note is a word by itself, also after words that were made of the same citation.
    let begins_sign = |at: usize| ready.signs.iter().any(|sign| !sign.range.is_empty() && sign.range.start == at);
    // Where the things printed in the line were written: a word never reaches over one, as a full stop that a note
    // style moved before the sign of a note would reach from the word before it.
    let things: Vec<u32> = letters
        .iter()
        .map(|of| ready.came(of.start..of.end))
        .filter(|(.., came)| *came == Came::Thing)
        .map(|(from, ..)| from)
        .collect();
    let mut out: Vec<Word> = Vec::new();
    for of in &letters {
        let text = &ready.text[of.start..of.end];
        let (from, to, came) = ready.came(of.start..of.end);
        // How far in a line begins is nothing that can be taken.
        let nothing = came == Came::Nothing && text.starts_with(THING);
        if nothing || text.chars().all(|c| c.is_whitespace() || c == '\u{ad}' || c == '\u{200b}') {
            continue;
        }
        let thing = (came == Came::Thing).then_some(from);
        let (left, right) = (of.x, of.x + of.width);
        let goes_on = out.last_mut().filter(|word| {
            !ready.text[word.end.min(of.start)..of.start].contains(char::is_whitespace)
                && (word.thing == thing || (came == Came::Nothing && word.thing.is_none()))
                && (thing.is_none() || !begins_sign(of.start))
                && !ends_number(of.start)
                && !(word.is_word && begins.binary_search(&of.start).is_ok())
                && (thing.is_some() || !things.iter().any(|&at| at < word.from.max(from) && at >= word.to.min(to)))
        });
        match goes_on {
            Some(word) => {
                (word.left, word.right) = (word.left.min(left), word.right.max(right));
                (word.from, word.to) = (word.from.min(from), word.to.max(to));
                (word.is_word, word.end) = (word.is_word || is_word(text), of.end);
            }
            None => {
                let (is_word, start, end) = (is_word(text), of.start, of.end);
                out.push(Word { left, right, from, to, thing, is_word, start, end });
            }
        }
    }
    let told = |word: Word| ((word.left, word.right - word.left, word.from, word.to), word.start..word.end);
    out.into_iter().map(told).collect()
}

// ---------------------------------------------------------------------------
// Finding
// ---------------------------------------------------------------------------

/// Where a letter of the writer's text stands: the word it is in, or the
/// nearest that is printed of the same text, or else the nearest thing of its
/// element. Where it is printed more than once, the first at a page or after
/// it. Only the one paragraph that is found is set.
pub fn find(book: &Book, spot: &Spot, from: usize) -> Option<Found> {
    if let Some(found) = find_in_same(book, spot, from) {
        return Some(found);
    }
    let flow = &book.flow;
    let elements = &flow.read.elements;
    let is_own = |n: &usize| elements[*n].id == spot.place.element;
    let own: Vec<usize> = (0..elements.len()).filter(is_own).collect();
    let mut found = Vec::new();
    for of in own.iter().flat_map(|n| elements[*n].items.clone()).flat_map(|item| texts_of(flow, item)) {
        // An image in a cell is on the page that has its row.
        if flow.shown(of).is_some_and(|item| item.place == spot.place) && matches!(of, Of::Cell { .. }) {
            let there = all_put(&book.pages).find(|at| at.put.of == of);
            found.extend(there.and_then(|at| found_at(book, &at, None)));
            continue;
        }
        let is_there = |source: &Source| source.place == spot.place && source.made.is_none();
        let Some(source) = source_of(flow, of).filter(is_there) else { continue };
        let letter = source.text.ready.place(spot.at);
        // The first of its lines that does not end before the letter has it. They do not come in their order where the text
        // goes from a box to one that is drawn before it.
        let there = all_put(&book.pages).filter(|at| at.put.of == of).filter_map(|at| match &at.put.what {
            Stands::Line(line) if letter < line.next || line.end_of_paragraph => Some((line.next, at)),
            _ => None,
        });
        let there = there.min_by_key(|(next, _)| *next).map(|(_, at)| at);
        found.extend(there.and_then(|at| found_at(book, &at, Some(spot.at))));
    }
    if !found.is_empty() {
        return first_from(found, from);
    }
    // What is in a note that is not printed is where the note is called.
    let mut place = spot.place.clone();
    if let Some(Step::Note(at)) = place.steps.pop() {
        return find(book, &Spot { place, at }, from);
    }
    // What is written in an element is not near its notes, which are of other places.
    let of_document = |n: &&usize| !elements[**n].notes;
    let near = |n: &usize| nearest(book, &elements[*n].items, &spot.place);
    let mut near: Vec<At> = own.iter().filter(of_document).filter_map(near).collect();
    if near.is_empty() {
        // An element with nothing printed of itself is where what is under it begins.
        let is_under = |n: usize| std::iter::successors(Some(n), |&n| elements[n].over).any(|n| own.contains(&n));
        let under = (0..elements.len()).filter(|&n| is_under(n));
        near.extend(under.filter_map(|n| nearest(book, &elements[n].items, &spot.place)).next());
    }
    first_from(near.iter().filter_map(|at| found_at(book, at, None)).collect(), from)
}

/// The same of a text that is the same on every page: where it stands on the page asked for, or on the first after it
/// that has it, or the first of all.
fn find_in_same(book: &Book, spot: &Spot, from: usize) -> Option<Found> {
    let id = same_of(book, &spot.place)?;
    let mut pages: Vec<usize> = (0..book.pages.len()).collect();
    pages.sort_by_key(|&n| (book.pages[n].number < from, n));
    pages.into_iter().find_map(|n| find(&alone_on(book, n, id)?, spot, from))
}

/// The element of a text that is the same on every page, where a place is in one.
pub(super) fn same_of<'a>(book: &'a Book, place: &Place) -> Option<&'a str> {
    let flow = &book.flow;
    let of_it = |(_, item): &(usize, &Item)| item.place.element == place.element;
    let carried = |(n, _): (usize, &Item)| flow.read.carried.get(flow.carried_by(n)?).filter(|of| of.same);
    // What stands first in it may be in a box of its own, as an image that was taken out of its line.
    flow.read.items.iter().enumerate().filter(of_it).find_map(carried)?.cargo.id()
}

/// A text that is the same on every page, by its element, as a document that has nothing but this page, with nothing on
/// it but that.
pub(super) fn alone_on(book: &Book, n: usize, id: &str) -> Option<Book> {
    let page = &book.pages[n];
    let of = |of: &&PageBox| matches!(&of.holds, Holds::Same(same) if *same.id == *id);
    let of = page.boxes.iter().find(of)?;
    let Holds::Same(same) = &of.holds else { return None };
    if !page.shows(same, &book.flow) {
        return None;
    }
    let Set { flow, of } = same.set(&book.flow, of, &book.running[n])?;
    let pages = vec![Page { boxes: vec![of], ..page.clone() }];
    Some(Book { flow, design: book.design.clone(), pages, running: vec![book.running[n].clone()] })
}

/// Of some places the first at a page or after it, or else the first of all.
fn first_from(mut found: Vec<Found>, from: usize) -> Option<Found> {
    found.sort_by_key(|found| (found.page < from, found.page));
    found.first().copied()
}

/// Of some things of the document that are printed, the one that a place is
/// in, where that begins; or the last before it, where that ends; or else the
/// first.
fn nearest<'a>(book: &'a Book, items: &Range<usize>, place: &Place) -> Option<At<'a>> {
    let (mut before, mut after): (Option<At>, Option<At>) = (None, None);
    let is_seen = |what: &Stands| {
        matches!(what, Stands::Line(_) | Stands::Picture { .. } | Stands::Table { .. } | Stands::Whole { .. })
    };
    for at in all_put(&book.pages) {
        let item = at.put.of.item();
        if !items.contains(&item) || !is_seen(&at.put.what) || matches!(at.put.of, Of::Note { .. }) {
            continue;
        }
        let is = |other: At| other.put.of.item();
        let there = &book.flow.read.items[item].place.steps;
        if !there.is_empty() && place.steps.starts_with(there) {
            return Some(at);
        }
        if *there <= place.steps {
            if before.is_none_or(|last| is(last) <= item) {
                before = Some(at);
            }
        } else if after.is_none_or(|first| item < is(first)) {
            after = Some(at);
        }
    }
    before.or(after)
}

/// Where something stands that is put on a page: of a paragraph the word
/// that a letter is in, or the nearest to it, or else the line.
fn found_at(book: &Book, at: &At, letter: Option<u32>) -> Option<Found> {
    let put = at.put;
    let running = &book.running[at.page];
    let here = in_piece(&book.flow, (running, &at.of.name, false), at.piece, &|there| there.of == put.of);
    let there = here.into_iter().find(|there| there.style != MARGIN)?;
    let apart = |letter: u32, word: &MapWord| match letter {
        n if n < word.2 => word.2 - n,
        // A word that came from nothing in the text is no nearer than what did.
        n if n >= word.3 => n - word.3 + 1,
        _ => 0,
    };
    let word = letter.and_then(|letter| {
        let words = there.lines.iter().flat_map(|line| line.words.iter().map(move |word| (line, word)));
        words.min_by_key(|(_, word)| apart(letter, word))
    });
    // Which of its lines it is: so many of them were put there before it.
    let line = || {
        let before = at.piece.filled.things.iter().take_while(|there| !std::ptr::eq(*there, put));
        let lines = before.filter(|there| there.of == put.of && matches!(there.what, Stands::Line(_)));
        there.lines.get(lines.count())
    };
    let room = match (word, line()) {
        (Some((line, word)), _) => Rect { x: word.0, y: line.y, width: word.1, height: line.height },
        (None, Some(line)) => Rect { x: line.x, y: line.y, width: line.width, height: line.height },
        (None, None) => there.room?,
    };
    // What is turned takes what it is seen to take.
    let mut points =
        [(room.x, room.y), (room.x + room.width, room.y), (room.x + room.width, room.foot()), (room.x, room.foot())];
    for (about, turn) in [(there.room.unwrap_or(room), there.turn), (at.of.room, at.of.turn)] {
        turned(&mut points, (about.x + about.width / 2.0, about.y + about.height / 2.0), turn);
    }
    let corner = Rect { x: points[0].0, y: points[0].1, ..Rect::default() };
    let room = points.iter().fold(corner, |all, (x, y)| all.with(&Rect { x: *x, y: *y, ..Rect::default() }));
    let Rect { x, y, width, height } = room;
    let page = book.pages[at.page].number;
    Some(Found { page, x: near(x), y: near(y), width: near(width), height: near(height) })
}
