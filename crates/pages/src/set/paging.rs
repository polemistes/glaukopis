//! Pages made one after another, each from the state the one before it left.
//!
//! Two pages that face each other are made together, as they are seen: where
//! the one must end a line short, so that no line stands alone, the other is
//! to end there too; and where two places are tied, the text that is ahead of
//! the other ends before its place and waits (`ties.rs`). So what decides a
//! page is the state its opening begins in, and nothing further back; and where
//! a division would end with too few lines alone, that end (`ending.rs`).
//!
//! What stands in the boxes of one page is `filling.rs`.

use std::cell::{Cell, OnceCell, RefCell};
use std::collections::{BTreeMap, HashMap};
use std::rc::Rc;
use std::sync::Arc;

use super::around::LEAST;
use super::ending::{Ending, Made};
use super::filling::carries;
use super::flow::{At, Filled, Flow, Owed, Put, Rest, Space, Stands, State};
use super::keeping::{self, Aim, Why};
use super::onward::{self, Onward, Words};
use super::rows::Way;
use super::same::{self, Same};
use crate::read::adjusting::DRAWN;
use crate::read::adjusting::Follows;
use crate::read::adjusting::Kept;
use crate::read::carried::{Pages, Unit};
use crate::read::design::{Design, Notes, TEXT};
use crate::read::heads::Head;
use crate::read::letters;
use crate::read::settings::{Align, Begins, Look, Said};
use crate::read::shapes::{Outline, Shape};
use crate::read::sheet::{BoxDesign, By, Carries, PageDesign, Rect, Waits, in_order};

/// How many lines shorter than they may be two pages are made at most, to end at one height.
const SHORTER: usize = 2;
/// Two heights that are no further from each other than this are seen as one.
pub(super) const SEEN: f64 = 0.5;

/// A page: what stands on it, and the state it begins in.
#[derive(Debug, Clone, PartialEq)]
pub struct Page {
    /// Counted from 1, every page with it. An odd one is at the right.
    pub number: usize,
    pub width: f64,
    pub height: f64,
    /// So far past its edges it is printed.
    pub past: f64,
    pub ground: Option<String>,
    /// The name of its design; none of a page that is left empty.
    pub design: Option<Arc<str>>,
    /// That design is its own, laid by hand.
    pub laid: bool,
    /// How wide its margins are: the inner, the outer, the top and the foot.
    pub margins: [f64; 4],
    /// Where it is folded, from its left edge.
    pub folds: Vec<f64>,
    /// The element whose pages these are.
    pub on: Option<usize>,
    /// That element begins here.
    pub opens: bool,
    pub from: State,
    pub next: State,
    pub boxes: Vec<PageBox>,
    /// The stretches of the row that had a part in how the pages that are
    /// seen together came out, also where something else was tried first:
    /// the first and the last of each.
    pub looked: Arc<[(usize, usize)]>,
    /// What boxes of theirs name, and is not there.
    pub missed: Arc<[Carries]>,
    /// What was said of this page alone, with which it was made.
    pub alone: Option<Arc<Said>>,
    /// Where it was to end, where it was made to end somewhere (`keeping.rs`).
    pub aimed: Option<Aim>,
    /// Paragraphs on it set so many lines longer than they would be, or
    /// shorter, by their things in the row, for that.
    pub given: Vec<(usize, i32, Why)>,
    /// What it has to do with how the division on it ends (`ending.rs`).
    pub ending: Ending,
    /// The first thing of the running text that has no box to stand in on this page nor on any that comes after it
    /// for that text, where the design has none: from there it is not printed, up to where other pages begin.
    pub boxless: Option<usize>,
    /// So many pages after those that are seen together with it were made to see whether a text on it that is tied to
    /// another has something to wait for (`ties.rs`).
    pub ahead: usize,
    /// It is a page of the writer's own that follows the text: the letter that stands on the page before it.
    pub follows: Option<Follows>,
}

/// A box of a page.
#[derive(Debug, Clone, PartialEq)]
pub struct PageBox {
    pub name: Arc<str>,
    /// What its design says that it carries, as a word ([`Carries::name`]).
    pub carries: &'static str,
    /// The one element or picture that it names, by its id, where it names one.
    pub named: Option<Arc<str>>,
    /// Where it comes among those that the text goes through.
    pub comes: f64,
    pub room: Rect,
    /// Its ground and the lines about it.
    pub look: Arc<Look>,
    /// What that is cut to, and by how many degrees it is turned with all that is in it.
    pub shape: Shape,
    pub turn: f64,
    /// What a line that it is has at its ends.
    pub heads: [Head; 2],
    pub holds: Holds,
    /// The lines between its columns.
    pub lines: Vec<Rect>,
    /// It has no room for all that it carries, and nothing after it has.
    pub over: bool,
    /// What it had no room for, which is not printed: nothing is printed past a box.
    pub left: Left,
    /// It is there, with its ground and its lines, though nothing stands in it.
    pub stays: bool,
    /// It is for an image or an element and has none: a frame in the window, of which nothing is printed.
    pub waits: Option<Waits>,
    /// The lines that it prints itself, as its text goes on on another page or comes from one (`onward.rs`).
    pub onward: Vec<Onward>,
}

/// What a box had no room for and leaves out: so many lines, and so many pictures, tables or parts of them.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Left {
    pub lines: usize,
    pub others: usize,
}

impl Left {
    /// What there is of lines and of other things among what was put in boxes.
    pub fn of(pieces: &[Piece]) -> Left {
        Left::of_things(pieces.iter().flat_map(|piece| &piece.filled.things))
    }

    pub fn of_things<'a>(things: impl Iterator<Item = &'a Put>) -> Left {
        let mut left = Left::default();
        for put in things {
            match put.what {
                Stands::Line(_) => left.lines += 1,
                Stands::Picture { .. } | Stands::Table { .. } => left.others += 1,
                _ => {}
            }
        }
        left
    }

    /// So much less, and never less than nothing.
    pub fn less(self, than: Left) -> Left {
        Left { lines: self.lines.saturating_sub(than.lines), others: self.others.saturating_sub(than.others) }
    }

    pub fn and(self, more: Left) -> Left {
        Left { lines: self.lines + more.lines, others: self.others + more.others }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum Holds {
    Nothing,
    /// The running text.
    Text(Vec<Piece>),
    /// What of the element it carries.
    Carried(Vec<Piece>),
    /// A text that is the same on every page that has the box, which is set when it is drawn.
    Same(Arc<Same>),
}

/// Text in a column, from its top left corner on the page. What is in it has
/// its place from there in a measure of its own: where the text was made
/// smaller to have room in its box (`fitted.rs`), that of the page is so much
/// less. So where something stands on the page is asked of the piece, and
/// never put together by anyone else.
#[derive(Debug, Clone, PartialEq)]
pub struct Piece {
    x: f64,
    y: f64,
    scale: f64,
    /// The room that it was set in, and what stands there, both in its own measure.
    pub space: Space,
    pub filled: Filled,
}

impl Piece {
    /// Text as large as it is said to be.
    pub(super) fn new((x, y): (f64, f64), space: Space, filled: Filled) -> Piece {
        Piece { x, y, scale: 1.0, space, filled }
    }

    /// Its top left corner on the page.
    pub fn corner(&self) -> (f64, f64) {
        (self.x, self.y)
    }

    /// How large it is on the page, of what its text is said to be.
    pub fn scale(&self) -> f64 {
        self.scale
    }

    /// Where something that was put in it stands on the page.
    pub fn at(&self, put: &Put) -> (f64, f64) {
        self.on_page((put.x, put.y))
    }

    /// Where a point in it is on the page.
    pub fn on_page(&self, (x, y): (f64, f64)) -> (f64, f64) {
        (self.x + x * self.scale, self.y + y * self.scale)
    }

    /// How far down the page its last line reaches.
    pub fn foot(&self) -> f64 {
        self.on_page((0.0, self.filled.height)).1
    }

    pub(super) fn move_down(&mut self, by: f64) {
        self.y += by;
    }

    /// The same, drawn so many times as large about a point of the page.
    pub(super) fn times(self, by: f64, (x, y): (f64, f64)) -> Piece {
        Piece { x: x + (self.x - x) * by, y: y + (self.y - y) * by, scale: self.scale * by, ..self }
    }

    /// It, and each table in it that was made smaller to fit as a piece of its own after it, which is how what is
    /// made smaller is drawn, mapped and written (`Stands::Scaled`).
    pub(super) fn scaled(mut self) -> Vec<Piece> {
        if !self.filled.things.iter().any(|put| matches!(put.what, Stands::Scaled { .. })) {
            return vec![self];
        }
        let mut tables = Vec::new();
        for put in std::mem::take(&mut self.filled.things) {
            let Stands::Scaled { scale, width, height, things } = &put.what else {
                self.filled.things.push(put);
                continue;
            };
            let (x, y) = self.on_page((put.x, put.y));
            let (width, height) = (width / scale, height / scale);
            let filled = Filled { things: things.to_vec(), height, end: height, needs: height, ..Filled::default() };
            let space = Space { width, height, ..Space::default() };
            tables.push(Piece { x, y, scale: self.scale * scale, space, filled });
        }
        [self].into_iter().chain(tables).collect()
    }
}

impl PageBox {
    /// The same as it stands on a page at the left of the spine, or on any other, where its place is known: with the
    /// tables in it that were made smaller to fit each a piece of its own, and the lines that are to stand at the outer
    /// side at that.
    pub(super) fn placed(mut self, flow: &Flow, left: bool) -> PageBox {
        let placed = |pieces: Vec<Piece>| {
            let mut pieces: Vec<Piece> = pieces.into_iter().flat_map(Piece::scaled).collect();
            pieces.iter_mut().for_each(|piece| at_the_outer_side(flow, left, &mut piece.filled.things));
            pieces
        };
        self.holds = match self.holds {
            Holds::Text(pieces) => Holds::Text(placed(pieces)),
            Holds::Carried(pieces) => Holds::Carried(placed(pieces)),
            holds => holds,
        };
        self.onward.iter_mut().for_each(|line| line.at_left = left);
        self
    }
}

/// Says of the lines that are to stand at the outer side which that is.
pub(super) fn at_the_outer_side(flow: &Flow, left: bool, things: &mut [Put]) {
    for put in things {
        match &mut put.what {
            Stands::Line(line) => {
                let look = flow.look(put.of);
                line.at_left = left && (look.align == Align::Outer || look.last_line == Align::Outer);
            }
            Stands::Aside { align, .. } => *align = align.on(left),
            Stands::Numbers(line) => line.at_left = left,
            _ => {}
        }
    }
}

impl Holds {
    pub fn pieces(&self) -> &[Piece] {
        match self {
            Holds::Text(pieces) | Holds::Carried(pieces) => pieces,
            Holds::Nothing | Holds::Same(_) => &[],
        }
    }

    pub(super) fn pieces_mut(&mut self) -> &mut [Piece] {
        match self {
            Holds::Text(pieces) | Holds::Carried(pieces) => pieces,
            Holds::Nothing | Holds::Same(_) => &mut [],
        }
    }
}

impl Page {
    /// The running text on it, a piece for each column, in the order that it goes through them.
    pub fn text(&self) -> impl Iterator<Item = &Piece> + Clone {
        text_in(&self.boxes)
    }

    /// It is left empty, as what comes is to begin at the other side.
    pub fn is_left_empty(&self) -> bool {
        self.design.is_none()
    }

    /// A letter of the row stands on it, or the thing that has no letters.
    pub fn has(&self, item: usize, at: usize) -> bool {
        self.boxes
            .iter()
            .flat_map(|of| of.holds.pieces())
            .flat_map(|piece| &piece.filled.things)
            .any(|put| put.has(item, at))
    }

    /// How far into what its box holds a letter of the row stands, or the thing that has no letters: from nought to
    /// one, by the lines and the things in it. Nothing where it is not on the page.
    pub fn how_far(&self, item: usize, at: usize) -> Option<f64> {
        self.boxes.iter().find_map(|of| {
            let all: Vec<&Put> = of.holds.pieces().iter().flat_map(|piece| &piece.filled.things).collect();
            all.iter().position(|put| put.has(item, at)).map(|n| n as f64 / all.len() as f64)
        })
    }

    /// Nothing of the document stands on it.
    pub fn holds_nothing(&self) -> bool {
        self.boxes.iter().all(|b| b.holds.pieces().iter().all(|p| p.filled.things.is_empty()))
    }

    /// No words of its design are printed on it, as on a page left empty before what is to begin on the page after
    /// it: nothing of the document stands on it, and it is neither the first page nor one with a box of its own,
    /// drawn on it or of a design that is its own, laid by hand.
    pub fn shows_no_words(&self) -> bool {
        let drawn = self.alone.as_deref().and_then(|said| said.get(DRAWN)?.as_object()).is_some_and(|b| !b.is_empty());
        self.number > 1 && !self.laid && !drawn && self.holds_nothing()
    }

    /// What is the same on every page that has its box is printed on this one: words, or an image alone, which is there
    /// though no words are.
    pub fn shows(&self, same: &Same, flow: &Flow) -> bool {
        !self.shows_no_words() || same.is_image(flow)
    }
}

/// The running text in some boxes, a piece for each column, in the order that it goes through them.
pub(super) fn text_in(boxes: &[PageBox]) -> impl Iterator<Item = &Piece> + Clone {
    let mut all: Vec<&PageBox> = boxes.iter().filter(|b| matches!(b.holds, Holds::Text(_))).collect();
    all.sort_by(|a, b| a.comes.total_cmp(&b.comes));
    all.into_iter().flat_map(|b| b.holds.pieces())
}

/// Makes the pages of a document.
pub fn pages(flow: &Flow, design: &Design) -> Vec<Page> {
    let maker = Maker::new(flow, design);
    let mut out = Made::default();
    let mut next = maker.start();
    while !maker.has_all(out.pages.len(), &next) {
        let (before, from) = (next, out.pages.len());
        maker.opening(from + 1, &before).into_iter().for_each(|page| out.push(page, None));
        maker.settle(&mut out, from);
        next = out.pages.last().map_or_else(State::default, |p| p.next.clone());
        if next == before && !maker.is_done(&before) && !out.pages.last().is_some_and(Page::is_left_empty) {
            tracing::error!("pages hold nothing at {before:?}");
            break;
        }
    }
    out.pages
}

/// The first thing of a text that is on no page, as there are none for it, before all that is on some; nothing where the
/// first page has the first of the text.
pub fn passed_before_all(flow: &Flow, design: &Design) -> Option<usize> {
    Maker::new(flow, design).pass_by(&mut flow.start())
}

/// Whether the writer is told that the text has no box from a thing on ([`Page::boxless`]).
pub fn is_left(flow: &Flow, design: &Design, first: usize) -> bool {
    Maker::new(flow, design).is_left(first)
}

/// A design of pages ready to be used at one side.
#[derive(Debug)]
pub(super) struct Sheet {
    pub name: Arc<str>,
    pub page: Arc<PageDesign>,
    pub left: bool,
    pub boxes: Vec<SheetBox>,
    /// What the things of an element take from the left and the right of the running text, or give, where the design
    /// that holds in it says other margins of this page than the design of the page does (`within.rs`): by the number
    /// of that design, 0 being the document's. Its top and foot hold where the page begins in it (`Maker::sheet`).
    pub insets: Arc<[(f64, f64)]>,
}

#[derive(Debug)]
pub(super) struct SheetBox {
    pub name: Arc<str>,
    /// What it names, where it names one thing.
    pub named: Option<Arc<str>>,
    pub of: Arc<BoxDesign>,
    pub look: Arc<Look>,
    /// It shows an element that is the same on every page (`same.rs`), and tells it from every other box of the kind.
    pub same: Option<u64>,
    /// The line that it prints where its text goes on on another page, and where it comes from one (`onward.rs`).
    pub onward: [Option<Words>; 2],
}

impl SheetBox {
    /// The box on a page, with what it holds.
    pub fn holding(&self, room: Rect, holds: Holds) -> PageBox {
        let (name, look, shape) = (self.name.clone(), self.look.clone(), self.of.shape.clone());
        PageBox {
            name,
            carries: self.of.carries.name(),
            named: self.named.clone(),
            comes: self.of.comes(),
            room,
            look,
            shape,
            turn: self.of.turn,
            heads: [self.of.arrow_start, self.of.arrow_end],
            holds,
            lines: Vec::new(),
            over: false,
            left: Left::default(),
            stays: self.stays(),
            waits: self.of.carries.waits(),
            onward: Vec::new(),
        }
    }

    /// It is there though there is nothing for it. Of those that stand by their lines there is one for each thing, and
    /// none for nothing.
    pub fn stays(&self) -> bool {
        self.of.empty && self.of.by == By::Page
    }
}

impl Sheet {
    /// How many of its boxes carry the running text.
    pub fn texts(&self) -> usize {
        self.boxes.iter().filter(|b| b.of.carries == Carries::Text).count()
    }

    /// Some of its boxes, in the order that a text goes through them.
    pub fn in_turn(&self, which: impl Fn(&SheetBox) -> bool) -> Vec<usize> {
        let mut all: Vec<usize> = (0..self.boxes.len()).filter(|&n| which(&self.boxes[n])).collect();
        all.sort_by(|&a, &b| self.boxes[a].of.comes().total_cmp(&self.boxes[b].of.comes()));
        all
    }
}

/// How lines stand: how high the letters of the first are over it, how deep
/// those of the last go, from one to the next, and how narrow one may be.
#[derive(Debug, Clone, Copy)]
pub(super) struct Measure {
    pub first: f64,
    pub deep: f64,
    pub line: f64,
    pub least: f64,
}

impl Measure {
    pub fn of(look: &Look) -> Measure {
        let (first, deep) = letters::reach(look);
        Measure { first, deep, line: look.line_spacing.max(1.0), least: look.size * LEAST }
    }
}

/// What keeps columns, and two pages that face each other, at one height.
#[derive(Debug, Clone, Default)]
pub(super) struct Even {
    /// The first of them is made so many lines shorter than it might be.
    pub less: usize,
    /// How much shorter the first came out, where it goes on to the next: what
    /// the others take from their height and from where their last line stands.
    pub lead: Option<Lead>,
    /// How much another that goes on came out otherwise.
    pub apart: f64,
    /// How much shorter that of the others came out that goes the furthest down.
    pub least: f64,
    /// The room about headings and what is hung may grow for one that is shorter to go as far down as the first, and
    /// for the first to go so far as is said.
    pub grows: bool,
    pub first: Option<f64>,
}

/// How two pages that face each other are made, for them to end at one height.
#[derive(Debug, Clone, Copy, Default)]
struct How {
    /// So many lines shorter than they may be.
    less: usize,
    /// A paragraph on one of them is set so many lines longer, or shorter.
    given: Option<(usize, i32)>,
    /// The room about headings and what is hung grows, and on the first of them for it to be so much shorter.
    grows: bool,
    first: Option<f64>,
}

/// What they came to.
struct Came {
    how: How,
    drafts: Vec<Draft>,
    /// Both are to end at one height, and end so far from each other.
    both: bool,
    apart: f64,
    /// How much shorter the second is than it may be, where the first is shorter still.
    least: Option<f64>,
    /// How many of them have a division end after them with fewer lines than may stand alone.
    alone: usize,
}

impl Came {
    /// Nearer to one height than others, and with no more divisions that end with too few lines.
    fn is_better(&self, than: &Came) -> bool {
        self.alone < than.alone || self.alone == than.alone && self.apart < than.apart - SEEN
    }
}

#[derive(Debug, Clone, Copy)]
pub(super) struct Lead {
    pub height: f64,
    pub foot: f64,
    pub short: f64,
}

/// A page as it is being made.
pub(super) struct Draft {
    pub page: Page,
    pub sheet: Rc<Sheet>,
}

/// What a sheet is of: the design by its number and the name in it, whether it
/// stands at the left, whether all the rest are made as it, and what is said of
/// the one page alone that it is for.
type SheetKey = (usize, String, bool, bool, String, Option<[u64; 2]>);

pub(super) struct Maker<'a> {
    pub flow: &'a Flow,
    pub design: &'a Design,
    pub notes: Notes,
    /// The lines of the running text.
    pub text: Measure,
    sheets: RefCell<HashMap<SheetKey, Rc<Sheet>>>,
    /// The margins of each page design by each design that holds within an element, with nothing said of a page alone.
    margins: RefCell<HashMap<(usize, String, bool), [f64; 4]>>,
    /// Where a text is to end on a page, for a place that is tied to stand on another: by the number of the page.
    pub(super) limits: RefCell<HashMap<(usize, Way), (usize, usize)>>,
    /// The number of the page that is being made.
    pub(super) making: Cell<usize>,
    /// What the pages that are being made looked at.
    pub(super) looked: RefCell<Vec<(usize, usize)>>,
    missed: RefCell<Vec<Carries>>,
    /// The paragraphs that are asked for a line more or fewer on the pages that are being made, whichever of them they
    /// begin on (`ending.rs`).
    pub(super) asked: RefCell<Vec<(usize, i32, Why)>>,
    /// The pages that are being made are made as if none were kept.
    pub(super) free: Cell<bool>,
    /// What boxes that were drawn name, for which another such box comes after the page that is being made.
    pub(super) drawn_later: RefCell<Vec<String>>,
    /// How wide the narrowest column is of the boxes that carry something.
    pub narrowest: RefCell<Vec<(Carries, f64)>>,
    /// What is outside the shapes of the boxes that were filled last, each with where that stands and what its text
    /// keeps from it: every page is filled several times over (`shaped.rs`).
    pub(super) outsides: RefCell<Vec<(super::shaped::Stood, Outline)>>,
    /// The pages seen together are made several times over: what each page that was to end somewhere came to
    /// the first time (`keeping.rs`).
    pub(super) tried: RefCell<Vec<super::keeping::Tried>>,
    /// What of the design has a part in how a text is set that is the same on every page.
    small: OnceCell<Arc<Design>>,
    /// The notes of the texts in boxes stand in the box for notes that the page has: those that each box calls, by its
    /// number there, and which box is being filled.
    pub(super) notes_apart: Cell<bool>,
    pub(super) owed_by: RefCell<BTreeMap<usize, Owed>>,
    pub(super) filling: Cell<usize>,
    /// The boxes that are not on the page after the one that is being made, and whether they never come again.
    pub(super) off: RefCell<Vec<(Arc<str>, bool)>>,
    /// The page that is being made is without a box that the writer has taken off it, be it off that page alone.
    pub(super) is_without: Cell<bool>,
    /// The page that is being made is the last of those that come again, though a box on it has more: none has them come.
    pub(super) comes_no_more: Cell<bool>,
    /// The page that is being made is one of those of an element of a text of its own.
    pub(super) turned_now: Cell<Option<(usize, bool)>>,
}

impl<'a> Maker<'a> {
    pub fn new(flow: &'a Flow, design: &'a Design) -> Maker<'a> {
        let text = Measure::of(&design.look(&design.paragraph(TEXT, 0, &[])));
        Maker {
            flow,
            design,
            notes: design.foot(),
            text,
            sheets: RefCell::default(),
            margins: RefCell::default(),
            limits: RefCell::default(),
            making: Cell::default(),
            looked: RefCell::default(),
            missed: RefCell::default(),
            asked: RefCell::default(),
            free: Cell::default(),
            drawn_later: RefCell::default(),
            narrowest: RefCell::default(),
            outsides: RefCell::default(),
            tried: RefCell::default(),
            small: OnceCell::new(),
            notes_apart: Cell::default(),
            owed_by: RefCell::default(),
            filling: Cell::default(),
            off: RefCell::default(),
            is_without: Cell::default(),
            comes_no_more: Cell::default(),
            turned_now: Cell::default(),
        }
    }

    /// What of the design has a part in how a text is set that is the same on every page.
    pub(super) fn small(&self) -> &Arc<Design> {
        self.small.get_or_init(|| Arc::new(same::design_for(self.design)))
    }

    /// Whether a page stands at the left of two that face each other.
    pub fn at_left(&self, number: usize) -> bool {
        self.design.at_left(number)
    }

    /// Something that came before a place is still to be printed.
    fn holds(&self, state: &State) -> bool {
        self.holds_text(state) || !state.waits.is_empty() || self.holds_parts(state)
    }

    /// Notes of the text, pictures it has passed, or the other of two texts in the same box.
    pub fn holds_text(&self, state: &State) -> bool {
        state.owed.is_some() || self.holds_lines(state)
    }

    /// The same but for its notes.
    pub(super) fn holds_lines(&self, state: &State) -> bool {
        !state.put_off.is_empty() || self.has_other(state)
    }

    /// The other of two texts beside each other has more to come where the first has ended, or goes on with it.
    pub(super) fn has_other(&self, state: &State) -> bool {
        state.beside.is_some_and(|at| !self.flow.is_done(&at))
    }

    /// What other boxes carry of the element: not what they name, which may go on elsewhere.
    fn holds_parts(&self, state: &State) -> bool {
        self.left_more(state).is_some()
    }

    /// What a box names that some rest is of, by its number in the row of what boxes carry.
    pub fn named(&self, rest: &Rest) -> Option<usize> {
        let of = self.flow.left_of(rest).and_then(|item| self.flow.carried_by(item))?;
        self.flow.read.carried[of].cargo.is_given().then_some(of)
    }

    /// What stands on the pages of an element ends before a place.
    pub fn is_past(&self, on: Option<usize>, at: &At) -> bool {
        self.flow.is_done(at) || self.flow.opens(at) || self.of(at.item) != on
    }

    /// The element whose pages a thing is to stand on; none of one that stands on those of the document.
    fn of(&self, item: usize) -> Option<usize> {
        let read = &self.flow.read;
        read.items.get(item).and_then(|item| read.elements[item.element].on)
    }

    /// All of the document stands before this.
    pub fn is_done(&self, state: &State) -> bool {
        self.flow.is_done(&state.at) && !self.holds(state) && state.held.is_none() && state.between.is_empty()
    }

    /// The pages are all there, of which so many are made: the document has one in any case, but where the writer deleted
    /// them all.
    pub fn has_all(&self, made: usize, state: &State) -> bool {
        self.is_done(state) && (made > 0 || self.flow.read.pages.none)
    }

    /// How the first page begins.
    pub fn start(&self) -> State {
        let mut state = self.flow.start();
        self.pass_by(&mut state);
        state
    }

    /// Has the text go on after what is to stand on pages that there are none of ([`Pages::none`]). Gives the first
    /// thing that is passed by.
    pub(super) fn pass_by(&self, state: &mut State) -> Option<usize> {
        let mut passed = None;
        while !self.flow.is_done(&state.at) && !self.is_held(state) && self.pages_of(self.of(state.at.item)).none {
            let first = state.at.item;
            let to = self.end_of_run(first);
            state.at = to.map_or_else(|| self.flow.end(), At::start);
            state.begins = Begins::Page;
            passed = self.first_left(passed, Some(first));
        }
        passed
    }

    /// Something of the stretch that a thing is in is text, from that on, and not only names of elements whose texts are
    /// in boxes.
    pub(super) fn is_left(&self, first: usize) -> bool {
        let to = self.end_of_run(first);
        let stretch = std::iter::successors(Some(first), |&n| self.flow.next(n)).take_while(|&n| Some(n) != to);
        stretch.into_iter().any(|n| !self.flow.is_name_over_boxes(n))
    }

    /// Of two stretches that have no box, by the first thing of each, the one that is told of: the first that has text.
    pub(super) fn first_left(&self, one: Option<usize>, other: Option<usize>) -> Option<usize> {
        one.filter(|&n| other.is_none() || self.is_left(n)).or(other)
    }

    /// Where the text goes on after the stretch that a thing is in; nothing where it ends with that. That has a part in
    /// what is being made.
    pub(super) fn end_of_run(&self, item: usize) -> Option<usize> {
        let run = self.flow.rows.run(item);
        let ends = |n: &usize| self.flow.rows.run(*n) != run || self.flow.opens(&At::start(*n));
        let to = std::iter::successors(Some(item), |&n| self.flow.next(n)).skip(1).find(ends);
        self.look(item, to.unwrap_or(self.flow.read.items.len() - 1));
        to
    }

    /// The page that begins so is left to what is still to be printed from
    /// before it: what comes next is to begin another, or is of another
    /// element, on whose pages there is no place for it.
    pub fn is_held(&self, state: &State) -> bool {
        let done = self.flow.is_done(&state.at);
        state.held.is_some()
            || ((done || state.begins != Begins::Text) && self.holds_text(state))
            || (self.holds_parts(state) && self.is_past(self.left_more(state).and_then(|n| self.of(n)), &state.at))
    }

    /// The first of what boxes are still to carry.
    fn left_more(&self, state: &State) -> Option<usize> {
        let parts = state.waits.iter().filter(|rest| self.named(rest).is_none());
        parts.into_iter().find_map(|rest| self.flow.left_of(rest))
    }

    /// The element of a text of its own that has pages of its own, where such a text is to go on in it: the page that
    /// begins so is one of those, whatever the running text is at. And whether the text begins it there.
    pub fn turned(&self, state: &State) -> Option<(usize, bool)> {
        let read = &self.flow.read;
        state.waits.iter().find_map(|rest| {
            let item = self.flow.left_of(rest).filter(|&item| self.flow.goes_on(item))?;
            self.flow.carried_by(item)?;
            let over = std::iter::successors(Some(read.items[item].element), |&n| read.elements[n].over);
            let element = over.take_while(|&n| read.elements[n].in_own).find(|&n| read.elements[n].pages.is_some())?;
            Some((element, rest.at.at == 0 && self.flow.opens(&rest.at)))
        })
    }

    /// The element on whose pages the one stands that begins so: one of the writer's own that follows a letter is among
    /// those that this is on.
    pub fn on(&self, state: &State) -> Option<usize> {
        match state.between.first() {
            Some(&(item, ..)) => self.of(item),
            None => self.on_with_text(state),
        }
    }

    /// The same of the page that the texts go on on.
    fn on_with_text(&self, state: &State) -> Option<usize> {
        if let Some((element, _)) = self.turned(state) {
            return Some(element);
        }
        if state.held.is_some() {
            return self.run(state).and_then(|run| self.flow.rows.on_run(run));
        }
        self.of(self.begins_with(state))
    }

    /// The stretch of the text on whose pages the one stands that begins so:
    /// where it is held, that which has ended. None of what stands after all text.
    pub fn run(&self, state: &State) -> Option<usize> {
        if let Some(back) = state.held {
            return self.flow.rows.runs_before(state.at.item).nth(back);
        }
        if self.flow.is_done(&state.at) && !self.is_held(state) {
            return self.flow.rows.run_before(state.at.item);
        }
        self.flow.rows.run(self.begins_with(state))
    }

    /// The thing that says on whose pages the one stands that begins so: what
    /// the text goes on with, or what is left from before it.
    fn begins_with(&self, state: &State) -> usize {
        // What is left from before it is of the element that it was of there.
        let left = || {
            let text = Rest { at: self.flow.end(), ..state.rest() };
            self.flow.left_of(&text).or_else(|| self.left_more(state))
        };
        Some(state).filter(|s| self.is_held(s)).and_then(|_| left()).unwrap_or(state.at.item)
    }

    /// The pages of an element, or of the document.
    pub fn pages_of(&self, on: Option<usize>) -> Arc<Pages> {
        let own = on.and_then(|n| self.flow.read.elements[n].pages.clone());
        own.unwrap_or_else(|| self.flow.read.pages.clone())
    }

    /// The design that some pages are made by.
    pub fn design_of(&self, pages: &Pages) -> &'a Design {
        self.flow.read.design(pages).unwrap_or(self.design)
    }

    /// The design of the `nth` page of an element, at the left or the right,
    /// with what is said of the one page alone that is made. A page that
    /// begins in an element whose design (`within`, by its number) says other
    /// margins than that of its pages has the top and the foot that it says,
    /// and what is said of the page alone over them.
    pub fn sheet(&self, pages: &Pages, nth: usize, left: bool, alone: Option<&Said>, within: usize) -> Rc<Sheet> {
        let again = pages.unit(nth).again;
        let own = alone.and_then(|said| self.design.own_of(said));
        let name = own.unwrap_or_else(|| pages.design(nth));
        let ends = self.ends_within(pages, name, left, within);
        let alone_key = alone.map(|said| serde_json::to_string(said).unwrap_or_default()).unwrap_or_default();
        let key = (pages.by, name.to_owned(), left, again, alone_key, ends.map(|ends| ends.map(f64::to_bits)));
        if let Some(sheet) = self.sheets.borrow().get(&key) {
            return sheet.clone();
        }
        let design = self.design_of(pages);
        let alone = match ends {
            Some([top, foot]) => {
                let mut said = Said::from_iter([("top".to_owned(), top.into()), ("foot".to_owned(), foot.into())]);
                alone.inspect(|alone| crate::read::sheet::lay_alone(&mut said, alone));
                Some(said)
            }
            None => alone.cloned(),
        };
        let mut page = design.page_with(name, left, alone.as_ref());
        let boxes = in_order(std::mem::take(&mut page.boxes));
        let page = Arc::new(page);
        let boxes = boxes.into_iter().map(|(name, of)| {
            let named = of.carries.given().map(Arc::from);
            let same = of.repeats().map(|_| same::mark_of(&of, &page, left, self.small()));
            let onward = onward::words_of(&of, design, &self.flow.read);
            let (look, of) = (Design::box_look(&of), Arc::new(of));
            SheetBox { name: name.into(), named, look, of, same, onward }
        });
        let boxes = boxes.collect();
        let insets = self.insets(pages, name, left);
        let sheet = Rc::new(Sheet { name: name.into(), boxes, page, left, insets });
        self.sheets.borrow_mut().insert(key, sheet.clone());
        sheet
    }

    /// The margins of a page by a design that holds within some element (0 for the document's), with nothing said of
    /// the page alone.
    fn margins_by(&self, design: usize, name: &str, left: bool) -> [f64; 4] {
        let key = (design, name.to_owned(), left);
        if let Some(known) = self.margins.borrow().get(&key) {
            return *known;
        }
        let read = &self.flow.read;
        let of = read.designs.get(design.wrapping_sub(1)).map_or(self.design, |holds| &holds.design);
        let page = of.page_with(name, left, None);
        let margins = [page.inner, page.outer, page.top, page.foot];
        self.margins.borrow_mut().insert(key, margins);
        margins
    }

    /// The top and the foot of a page that begins in an element by a design (`within`), where they are other than
    /// those of the design that its pages are made by.
    fn ends_within(&self, pages: &Pages, name: &str, left: bool, within: usize) -> Option<[f64; 2]> {
        // What stands on pages of an element's own and by no design within it, as the notes at its end, is as they are.
        if within == pages.by || within == 0 {
            return None;
        }
        let [.., top, foot] = self.margins_by(within, name, left);
        let [.., usual_top, usual_foot] = self.margins_by(pages.by, name, left);
        (top != usual_top || foot != usual_foot).then_some([top, foot])
    }

    /// What the things of an element by each design take from the left and the right of the running text of a page,
    /// or give, as the design says other inner and outer margins than that of its pages: the inner is at the left of a
    /// page at the right.
    fn insets(&self, pages: &Pages, name: &str, left: bool) -> Arc<[(f64, f64)]> {
        let [inner, outer, ..] = self.margins_by(pages.by, name, left);
        let all = (0..=self.flow.read.designs.len()).map(|design| {
            let [their_inner, their_outer, ..] = self.margins_by(design, name, left);
            let (more_inner, more_outer) = (their_inner - inner, their_outer - outer);
            if left { (more_outer, more_inner) } else { (more_inner, more_outer) }
        });
        let all: Vec<(f64, f64)> = all.collect();
        match all.iter().all(|&(left, right)| left == 0.0 && right == 0.0) {
            true => Arc::default(),
            false => all.into(),
        }
    }

    /// The number of the design that holds where a state is in the text, by the element of the thing it is at; none
    /// after all things.
    pub fn design_at(&self, from: &State) -> Option<usize> {
        let read = &self.flow.read;
        let item = read.items.get(from.at.item)?;
        read.elements.get(item.element).map(|element| element.design)
    }

    /// Remembers that things of the row had a part in what is being made.
    pub fn look(&self, first: usize, last: usize) {
        self.looked.borrow_mut().push((first, last));
    }

    /// What a box names, by its first thing in the row; none where it is not there.
    pub fn named_by(&self, carries: &Carries) -> Option<usize> {
        let of = self.flow.read.carried.iter().position(|of| of.cargo.is_named_by(carries))?;
        self.flow.rows.carried(of)
    }

    /// Remembers that what some boxes name had a part in what is being made,
    /// or that it is not there.
    pub fn look_at_named<'b>(&self, all: impl Iterator<Item = &'b Carries>) {
        for carries in all {
            match self.named_by(carries) {
                Some(item) => self.look(item, item),
                None => self.missed.borrow_mut().push(carries.clone()),
            }
        }
    }

    /// The pages that are seen together from a state on: one at the right
    /// alone, or one at the left and that which faces it.
    pub fn opening(&self, number: usize, from: &State) -> Vec<Page> {
        self.looked.borrow_mut().clear();
        self.missed.borrow_mut().clear();
        self.limits.borrow_mut().clear();
        self.tried.borrow_mut().clear();
        let mut pages = self.evened(number, from);
        if !self.flow.ties.is_empty() {
            pages = self.tied(number, from, pages);
        }
        let looked: Arc<[(usize, usize)]> = together(&self.looked.borrow()).into();
        let missed = once(self.missed.take());
        for page in &mut pages {
            (page.looked, page.missed) = (looked.clone(), missed.clone());
        }
        pages
    }

    /// Where a text is to end on the page that is being made, for a place that is tied to stand on another.
    pub(super) fn limit(&self, text: Way) -> Option<(usize, usize)> {
        self.limits.borrow().get(&(self.making.get(), text)).copied()
    }

    /// Where the text of a thing is to end on the page that is being made.
    pub(super) fn limit_of(&self, item: usize) -> Option<(usize, usize)> {
        self.limit(self.flow.rows.text_of(item))
    }

    /// Text goes on from a page to the next, so that it is as full as it could be.
    pub(super) fn goes_on(&self, page: &Page) -> bool {
        page.next.begins == Begins::Text && !self.flow.is_done(&page.next.at)
    }

    /// The pages seen together, at one height where they are to be.
    pub(super) fn evened(&self, number: usize, from: &State) -> Vec<Page> {
        if !self.design.opens(number) {
            return vec![self.after(&self.alone(number, from)[0])];
        }
        // Where the pages are kept, those are taken that end where they did: as they would come out if they were not
        // kept, and else by themselves before any that lines were given for.
        let kept = |kept: &Kept| kept.page == number + 1 || kept.page == number + 2;
        if self.free.get() || !self.flow.read.kept.iter().any(kept) {
            return self.levelled(number, from).iter().map(|draft| self.after(draft)).collect();
        }
        self.free.set(true);
        let free = self.levelled(number, from);
        self.free.set(false);
        if self.off_kept(&free).0 == 0 {
            let mut pages: Vec<Page> = free.iter().map(|draft| self.after(draft)).collect();
            pages.iter_mut().for_each(|page| self.is_kept(page));
            return pages;
        }
        self.best_kept(number, from).iter().map(|draft| self.after(draft)).collect()
    }

    /// A page by itself, or one of two that are not made as high as each other.
    fn alone(&self, number: usize, from: &State) -> Vec<Draft> {
        self.best(&|less: usize| {
            let mut even = Even { less, ..Even::default() };
            let draft = self.page(number, from, &mut even);
            (vec![draft], even.apart)
        })
    }

    /// Two pages that face each other, made in some way.
    fn facing(&self, number: usize, from: &State, how: How) -> Came {
        let asked = self.asked.borrow().clone();
        if let Some((item, more)) = how.given {
            self.ask(asked.iter().copied().chain([(item, more, Why::Even)]).collect());
        }
        let mut came = self.facing_so(number, from, how);
        if how.given.is_some() {
            self.ask(asked);
        }
        if came.both {
            let ends_alone = |draft: &&Draft| matches!(self.left(&draft.page, 0), keeping::Left::Lines { .. });
            came.alone = came.drafts.iter().filter(ends_alone).count();
        }
        came
    }

    fn facing_so(&self, number: usize, from: &State, how: How) -> Came {
        let How { less, grows, first, .. } = how;
        let mut even = Even { less, grows, first, least: f64::INFINITY, ..Even::default() };
        let left = self.page(number, from, &mut even);
        // Only where each has one box for the text are the two alike.
        let both = left.sheet.page.even && left.sheet.texts() == 1 && self.goes_on(&left.page);
        let both = both && left.page.next.between.is_empty();
        let mut came = Came { how, drafts: Vec::new(), both, apart: 0.0, least: None, alone: 0 };
        came.drafts = if both || even.apart < self.text.line / 2.0 { vec![left] } else { self.alone(number, from) };
        let next = self.after(&came.drafts[0]).next;
        if self.is_done(&next) {
            came.both = false;
            return came;
        }
        if !both {
            came.drafts.extend(self.alone(number + 1, &next));
            return came;
        }
        came.drafts.push(self.page(number + 1, &next, &mut even));
        came.apart = even.apart;
        came.least = even.lead.map(|lead| lead.short).filter(|short| even.least < *short).map(|_| even.least);
        came
    }

    /// A page as it was made.
    fn after(&self, draft: &Draft) -> Page {
        draft.page.clone()
    }

    /// Two pages that face each other, at one height where they are to be and can: as high as they may be, or a line or
    /// two less; else with a paragraph on one of them set a line longer or shorter; else with more room about what
    /// stands between the paragraphs on the shorter. Where nothing of that brings them there, they are those that come
    /// nearest.
    fn levelled(&self, number: usize, from: &State) -> Vec<Draft> {
        let near = self.text.line / 2.0;
        let mut made: Vec<Came> = Vec::new();
        for less in 0..=SHORTER {
            made.push(self.facing(number, from, How { less, ..How::default() }));
            if made[less].apart < near && made[less].alone == 0 {
                break;
            }
        }
        let best = (1..made.len()).fold(0, |best, n| if made[n].is_better(&made[best]) { n } else { best });
        if !made[best].both || made[best].apart <= SEEN || !self.flow.ties.is_empty() {
            return made.swap_remove(best).drafts;
        }
        let mut given: Option<Came> = None;
        if made[best].apart >= near {
            let ways =
                made.iter().flat_map(|came| self.may_level(&came.drafts).map(move |paragraph| (came, paragraph)));
            for (came, paragraph) in ways {
                let now = self.facing(number, from, How { given: Some(paragraph), ..came.how });
                let better = now.both && now.is_better(given.as_ref().unwrap_or(&made[best]));
                if better && gave_a_line(&came.drafts, &now.drafts, paragraph) {
                    let is_level = now.apart < near;
                    given = Some(now);
                    if is_level {
                        break;
                    }
                }
            }
        }
        let best = given.unwrap_or_else(|| made.swap_remove(best));
        if best.apart <= SEEN {
            return best.drafts;
        }
        self.grown_to_one_height(number, from, &best, &made).unwrap_or(best).drafts
    }

    /// Two pages that end at one height by more room about headings and about images, tables and equations on the
    /// shorter: so as they came nearest to it, or where that is not near, in one of the other ways.
    fn grown_to_one_height(&self, number: usize, from: &State, best: &Came, others: &[Came]) -> Option<Came> {
        let near = best.apart < self.text.line / 2.0;
        let others = others.iter().filter(|_| !near).map(|came| came.how);
        [best.how].into_iter().chain(others).find_map(|how| {
            let mut came = self.facing(number, from, How { grows: true, ..how });
            if let Some(least) = came.least.filter(|_| came.apart > SEEN) {
                came = self.facing(number, from, How { grows: true, first: Some(least), ..how });
            }
            (came.both && came.apart <= SEEN && came.alone <= best.alone).then_some(came)
        })
    }

    /// The paragraphs that may be set a line longer or shorter for two pages to end at one height, and by how much: on
    /// the second of them, which leaves the first as it is, and then on the first; of each page one that stands wholly
    /// on it each way, as all others of it have its foot come to the same.
    fn may_level<'b>(&'b self, drafts: &'b [Draft]) -> impl Iterator<Item = (usize, i32)> + 'b {
        let ways = drafts.iter().rev().flat_map(|draft| [(&draft.page, 1), (&draft.page, -1)]);
        ways.filter_map(|(page, more)| {
            let asked = |item: &usize| self.asked.borrow().iter().any(|(of, ..)| of == item);
            let may = |item: &usize| keeping::ends_on(page, *item) && !asked(item) && self.is_free(page, *item);
            let gives = |item: &usize| may(item) && self.gives(page, *item, more, Why::Even);
            self.may_give(page).into_iter().find(gives).map(|item| (item, more))
        })
    }

    /// The pages that come nearest to one height: as high as they may be, or
    /// a line or two less.
    fn best(&self, make: &dyn Fn(usize) -> (Vec<Draft>, f64)) -> Vec<Draft> {
        let mut best: Option<(f64, Vec<Draft>)> = None;
        for less in 0..=SHORTER {
            let (drafts, apart) = make(less);
            if best.as_ref().is_none_or(|b| apart < b.0 - 0.5) {
                best = Some((apart, drafts));
            }
            if apart < self.text.line / 2.0 {
                break;
            }
        }
        best.map_or_else(Vec::new, |b| b.1)
    }

    /// Of two pages that are kept, those that are nearest to how they were, and then to one height.
    fn best_kept(&self, number: usize, from: &State) -> Vec<Draft> {
        let mut best: Option<((usize, usize), Came)> = None;
        for less in 0..=SHORTER {
            let came = self.facing(number, from, How { less, ..How::default() });
            let off = self.off_kept(&came.drafts);
            let nearer = |b: &((usize, usize), Came)| off < b.0 || off == b.0 && came.apart < b.1.apart - SEEN;
            let level = came.apart < self.text.line / 2.0;
            if best.as_ref().is_none_or(nearer) {
                best = Some((off, came));
            }
            if off == (0, 0) && level {
                break;
            }
        }
        let Some((off, best)) = best else { return Vec::new() };
        let grown = Some(&best).filter(|best| best.both && best.apart > SEEN && self.flow.ties.is_empty());
        let grown = grown.and_then(|best| self.grown_to_one_height(number, from, best, &[]));
        grown.filter(|grown| self.off_kept(&grown.drafts) == off).unwrap_or(best).drafts
    }

    /// Which of the pages of its element the one is that begins so, where the one before it was the `nth` of another.
    /// Where the text comes back to an element, it goes on on those where there is more of it.
    pub fn nth_after(&self, on: Option<usize>, nth: usize, next: &State) -> usize {
        if self.flow.opens(&next.at) && !self.is_held(next) {
            return 0;
        }
        let there = self.on_with_text(next);
        let pages = self.pages_of(there);
        // A text of its own begins an element that has pages of its own, or comes out of one.
        if let Some((_, begins)) = self.turned(next) {
            return if begins || there != on { 0 } else { self.nth_on(there, &pages, nth, next) };
        }
        if on.is_some_and(|on| self.flow.read.elements[on].in_own) {
            return pages.home;
        }
        match there == on {
            true => self.nth_on(there, &pages, nth, next),
            false if self.flow.rows.comes_back(next.at.item) => self.flow.rows.comes_to(next.at.item, &pages),
            // What a box was to carry stands after all text on pages as those that it goes on on.
            false if self.flow.carried_by(next.at.item).is_some() => pages.home,
            false => 0,
        }
    }

    /// A box is on no page after the one that is being made; or on none before one that is still to come, where nothing
    /// that is on its way there is to be waited for (`waits`).
    pub(super) fn is_off(&self, name: &str, waits: bool) -> bool {
        self.off.borrow().iter().any(|(off, for_good)| **off == *name && (*for_good || !waits))
    }

    /// Which page of an element comes after its `nth`, where something goes on on them: the one after it in the row, or
    /// the same again where that comes again and has a box for what goes on. One that comes again and has come already,
    /// as the page before it was changed by hand, is passed by where nothing that goes on has a box on it.
    fn nth_on(&self, on: Option<usize>, pages: &Pages, nth: usize, next: &State) -> usize {
        let (nth, unit) = (pages.nth(nth), pages.unit(nth));
        if nth < unit.last {
            return nth + 1;
        }
        let goes_on = |unit: &Unit| {
            // One that is not to have the page come again has what it has only on those that come.
            let has = |carries: &dyn Fn(&BoxDesign) -> bool| {
                unit.all().any(|n| pages.has_on(n, |of| (of.adds() || !unit.again) && carries(of)))
            };
            let text = !self.is_past(on, &next.at) || self.holds_text(next);
            let cargo = |rest: &Rest| {
                let of = self.flow.carried_by(self.flow.left_of(rest)?)?;
                Some(&self.flow.read.carried[of].cargo)
            };
            (text && has(&|of| of.carries == Carries::Text))
                || next.waits.iter().filter_map(cargo).any(|cargo| has(&|of| !of.same && carries(of, cargo)))
        };
        let is_last = |unit: &Unit| unit.last + 1 == pages.row.len();
        if unit.again && (is_last(&unit) || goes_on(&unit)) {
            return unit.first;
        }
        let mut next = pages.unit(pages.nth(nth + 1));
        while next.again && next.came && !is_last(&next) && !goes_on(&next) {
            next = pages.unit(next.last + 1);
        }
        next.first
    }
}

/// A paragraph came to so many lines more, or fewer, on two pages than on those before.
fn gave_a_line(was: &[Draft], now: &[Draft], (item, more): (usize, i32)) -> bool {
    let lines =
        |drafts: &[Draft]| drafts.iter().map(|draft| keeping::lines_of(&draft.page, item)).sum::<usize>() as i64;
    lines(now) - lines(was) == i64::from(more)
}

/// What boxes name, each once.
pub(super) fn once(mut all: Vec<Carries>) -> Arc<[Carries]> {
    all.sort_by(|a, b| a.given().cmp(&b.given()));
    all.dedup();
    all.into()
}

/// Stretches of the row put together where they meet.
pub(super) fn together(looked: &[(usize, usize)]) -> Vec<(usize, usize)> {
    let mut all = looked.to_vec();
    all.sort_unstable();
    let mut out: Vec<(usize, usize)> = Vec::new();
    for (first, last) in all {
        match out.last_mut() {
            Some(before) if first <= before.1 => before.1 = before.1.max(last),
            _ => out.push((first, last)),
        }
    }
    out
}
