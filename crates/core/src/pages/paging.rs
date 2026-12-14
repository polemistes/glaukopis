//! Pages made one after another, each from the state the one before it left.
//!
//! Two pages that face each other are made together, as they are seen: where
//! the one must end a line short, so that no line stands alone, the other is
//! to end there too; and where two texts keep pace with each other, the one
//! is to end where there is room for as much of the other. So what decides a
//! page is the state its opening begins in, and nothing further back.
//!
//! What stands in the boxes of one page is `filling.rs`.

use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;
use std::sync::Arc;

use super::around::LEAST;
use super::carried::Pages;
use super::design::{Design, Notes, TEXT};
use super::flow::{At, Filled, Flow, Of, Put, Rest, Space, Stands, State};
use super::held::Held;
use super::letters;
use super::pace::Pace;
use super::running::Words;
use super::settings::{Begins, Look, Said};
use super::shapes::Shape;
use super::sheet::{BoxDesign, By, Carries, PageDesign, Rect, in_order};

/// How many lines shorter than they may be two pages are made at most, to end at one height.
const SHORTER: usize = 2;
/// How much of its lines a page leaves at most for another text to keep pace.
const CUT: f64 = 0.8;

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
    /// How wide its margins are: the inner, the outer, the top and the foot.
    pub margins: [f64; 4],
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
    pub holds: Holds,
    /// The lines between its columns.
    pub lines: Vec<Rect>,
    /// It has no room for all that it carries, and nothing after it has.
    pub over: bool,
    /// It is there, with its ground and its lines, though nothing stands in it.
    pub stays: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Holds {
    Nothing,
    /// The running text.
    Text(Vec<Piece>),
    /// The other of two texts.
    Beside(Vec<Piece>),
    /// What of the element it carries.
    Carried(Vec<Piece>),
    Words(Arc<Words>),
    /// A picture of the design's own.
    Image(Arc<Held>),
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
}

impl Holds {
    pub fn pieces(&self) -> &[Piece] {
        match self {
            Holds::Text(pieces) | Holds::Beside(pieces) | Holds::Carried(pieces) => pieces,
            Holds::Nothing | Holds::Words(_) | Holds::Image(_) => &[],
        }
    }

    pub(super) fn pieces_mut(&mut self) -> &mut [Piece] {
        match self {
            Holds::Text(pieces) | Holds::Beside(pieces) | Holds::Carried(pieces) => pieces,
            Holds::Nothing | Holds::Words(_) | Holds::Image(_) => &mut [],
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
        let is = |put: &Put| match (&put.what, put.of) {
            (Stands::Line(line), Of::Item(n)) => {
                n == item && line.start <= at && (at < line.next || line.end_of_paragraph)
            }
            (Stands::Picture { .. } | Stands::Whole { .. }, Of::Picture { item: n, .. })
            | (Stands::Whole { .. }, Of::Item(n)) => n == item,
            (Stands::Table { begins, .. }, of) => *begins && of.item() == item,
            // The large letters that a paragraph begins with are before its lines.
            (Stands::Initial, Of::Item(n)) => n == item && at == 0,
            _ => false,
        };
        self.boxes.iter().flat_map(|of| of.holds.pieces()).any(|piece| piece.filled.things.iter().any(is))
    }

    /// Nothing of the document stands on it.
    pub fn is_empty(&self) -> bool {
        self.boxes.iter().all(|b| b.holds.pieces().iter().all(|p| p.filled.things.is_empty()))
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
    let mut out = Vec::new();
    let mut next = flow.start();
    while out.is_empty() || !maker.is_done(&next) {
        let before = next;
        out.extend(maker.opening(out.len() + 1, &before));
        next = out.last().map_or_else(State::default, |p: &Page| p.next.clone());
        if next == before && !maker.is_done(&before) && !out.last().is_some_and(Page::is_left_empty) {
            tracing::error!("pages hold nothing at {before:?}");
            break;
        }
    }
    out
}

/// A design of pages ready to be used at one side.
#[derive(Debug)]
pub(super) struct Sheet {
    pub name: Arc<str>,
    pub page: PageDesign,
    pub left: bool,
    pub boxes: Vec<SheetBox>,
}

#[derive(Debug)]
pub(super) struct SheetBox {
    pub name: Arc<str>,
    /// What it names, where it names one thing.
    pub named: Option<Arc<str>>,
    pub of: BoxDesign,
    pub look: Arc<Look>,
    pub words: Option<Arc<Words>>,
    pub image: Option<Arc<Held>>,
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
            holds,
            lines: Vec::new(),
            over: false,
            stays: self.stays(),
        }
    }

    /// It is there though there is nothing for it. Of those that stand by their lines there is one for each thing, and
    /// none for nothing.
    pub fn stays(&self) -> bool {
        self.of.empty && self.of.by == By::Page
    }

    /// It carries a text that keeps pace with the running text.
    pub fn is_beside(&self) -> bool {
        is_beside(&self.of)
    }
}

fn is_beside(of: &BoxDesign) -> bool {
    of.carries == Carries::Beside || (of.pace && matches!(of.carries, Carries::Part(_)))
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
    /// All of them are made so much shorter, for another text to keep pace.
    pub cut: f64,
    /// How much shorter the first came out, where it goes on to the next: what
    /// the others take from their height and from where their last line stands.
    pub lead: Option<Lead>,
    /// How much another that goes on came out otherwise.
    pub apart: f64,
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
    pub nth: usize,
}

/// What a sheet is of: the design by its number and the name in it, whether it
/// stands at the left, whether all the rest are made as it, and what is said of
/// the one page alone that it is for.
type SheetKey = (usize, String, bool, bool, String);

pub(super) struct Maker<'a> {
    pub flow: &'a Flow,
    pub design: &'a Design,
    pub notes: Notes,
    /// The lines of the running text.
    pub text: Measure,
    sheets: RefCell<HashMap<SheetKey, Rc<Sheet>>>,
    /// By the stretch of the row that each is of.
    paces: RefCell<HashMap<usize, Rc<Pace>>>,
    /// What the pages that are being made looked at.
    looked: RefCell<Vec<(usize, usize)>>,
    missed: RefCell<Vec<Carries>>,
    /// How wide the narrowest column is of the boxes that carry something.
    pub narrowest: RefCell<Vec<(Carries, f64)>>,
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
            paces: RefCell::default(),
            looked: RefCell::default(),
            missed: RefCell::default(),
            narrowest: RefCell::default(),
        }
    }

    /// Whether a page stands at the left of two that face each other.
    pub fn at_left(&self, number: usize) -> bool {
        !self.design.single && number.is_multiple_of(2)
    }

    /// Something that came before a place is still to be printed.
    fn holds(&self, state: &State) -> bool {
        self.holds_text(state) || !state.waits.is_empty() || self.holds_parts(state)
    }

    /// Notes of the text, pictures it has passed, or the other of two texts in the same box.
    pub fn holds_text(&self, state: &State) -> bool {
        let beside = state.beside.is_some_and(|at| !self.flow.is_done(&at));
        state.owed.is_some() || !state.put_off.is_empty() || beside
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
        self.flow.is_done(&state.at) && !self.holds(state) && !state.held
    }

    /// The page that begins so is left to what is still to be printed from
    /// before it: what comes next is to begin another, or is of another
    /// element, on whose pages there is no place for it.
    pub fn is_held(&self, state: &State) -> bool {
        let done = self.flow.is_done(&state.at);
        state.held
            || ((done || state.begins != Begins::Text) && self.holds_text(state))
            || (self.holds_parts(state) && self.is_past(self.left_more(state).and_then(|n| self.of(n)), &state.at))
    }

    /// The first of what boxes are still to carry.
    fn left_more(&self, state: &State) -> Option<usize> {
        let parts = state.waits.iter().filter(|rest| self.named(rest).is_none());
        state.pace.iter().chain(parts).find_map(|rest| self.flow.left_of(rest))
    }

    /// The element on whose pages the one stands that begins so.
    pub fn on(&self, state: &State) -> Option<usize> {
        if state.held {
            return self.run(state).and_then(|run| self.flow.rows.on_run(run));
        }
        self.of(self.begins_with(state))
    }

    /// The stretch of the text on whose pages the one stands that begins so:
    /// where it is held, that which has ended. None of what stands after all text.
    pub fn run(&self, state: &State) -> Option<usize> {
        if state.held || (self.flow.is_done(&state.at) && !self.is_held(state)) {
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
    /// with what is said of the one page alone that is made.
    pub fn sheet(&self, pages: &Pages, nth: usize, left: bool, alone: Option<&Said>) -> Rc<Sheet> {
        let nth = pages.nth(nth);
        let last = nth + 1 == pages.designs.len();
        let name = &pages.designs[nth];
        let alone_key = alone.map(|said| serde_json::to_string(said).unwrap_or_default()).unwrap_or_default();
        let key = (pages.by, name.clone(), left, last, alone_key);
        if let Some(sheet) = self.sheets.borrow().get(&key) {
            return sheet.clone();
        }
        let design = self.design_of(pages);
        let mut page = design.page_with(name, left, alone);
        // The text must have somewhere to go on: a page that all the rest are made as has a box for it.
        if last && !design.boxes_of(name).iter().any(|b| b.1.carries == Carries::Text) {
            page.boxes.insert(TEXT.into(), BoxDesign { carries: Carries::Text, ..BoxDesign::default() });
        }
        let boxes = in_order(std::mem::take(&mut page.boxes)).into_iter().map(|(name, of)| {
            let words = match &of.carries {
                Carries::Words(words) => Some(Words::new(words, design, &of, &self.flow.read.about)),
                _ => None,
            };
            let image = Held::of(&of, self.flow.read.pictures.folder.as_deref());
            let named = of.carries.given().map(Arc::from);
            SheetBox { name: name.into(), named, look: Design::box_look(&of), words, image, of }
        });
        let sheet = Rc::new(Sheet { name: name.as_str().into(), boxes: boxes.collect(), page, left });
        self.sheets.borrow_mut().insert(key, sheet.clone());
        sheet
    }

    /// Remembers that things of the row had a part in what is being made.
    pub fn look(&self, first: usize, last: usize) {
        self.looked.borrow_mut().push((first, last));
    }

    /// What a box names, by its first thing in the row; none where it is not there.
    pub fn named_by(&self, carries: &Carries) -> Option<usize> {
        let (rows, read) = (&self.flow.rows, &self.flow.read);
        let of = rows.given().iter().find(|&&of| read.carried[of].cargo.is_named_by(carries))?;
        rows.carried(*of)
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
        let (mut pages, kept) = self.evened(number, from, 0.0);
        let most = pages.iter().flat_map(Page::text).filter(|p| !p.filled.things.is_empty());
        let most = most.map(|p| p.space.height).fold(0.0, f64::max);
        if !kept && most > 0.0 {
            // The least that the text is cut by for the other to keep up with it; but not to nothing, or it would
            // come no further.
            let line = self.text.line;
            let comes = |pages: &[Page]| pages.last().is_some_and(|page| page.next.rest() != from.rest());
            let (mut low, mut high) = (0usize, ((most * CUT) / line) as usize);
            let mut best = None;
            while low + 1 < high {
                let middle = low.midpoint(high);
                let (pages, kept) = self.evened(number, from, middle as f64 * line);
                if kept && comes(&pages) {
                    (high, best) = (middle, Some(pages));
                } else {
                    low = middle;
                }
            }
            let most = || Some(self.evened(number, from, high as f64 * line).0).filter(|pages| comes(pages));
            pages = best.or_else(most).unwrap_or(pages);
        }
        let looked: Arc<[(usize, usize)]> = together(&self.looked.borrow()).into();
        let mut missed = std::mem::take(&mut *self.missed.borrow_mut());
        missed.sort_by(|a, b| a.given().cmp(&b.given()));
        missed.dedup();
        let missed: Arc<[Carries]> = missed.into();
        for page in &mut pages {
            (page.looked, page.missed) = (looked.clone(), missed.clone());
        }
        pages
    }

    /// Text goes on from a page to the next, so that it is as full as it could be.
    fn goes_on(&self, page: &Page) -> bool {
        page.next.begins == Begins::Text && !self.flow.is_done(&page.next.at)
    }

    /// The pages seen together, at one height where they are to be, with the
    /// text cut by so much; and whether another text kept pace with them.
    fn evened(&self, number: usize, from: &State, cut: f64) -> (Vec<Page>, bool) {
        let alone = |number: usize, from: &State| {
            let make = |less: usize| {
                let mut even = Even { less, cut, ..Even::default() };
                let draft = self.page(number, from, &mut even);
                (vec![draft], even.apart)
            };
            self.best(&make)
        };
        if !self.at_left(number) {
            let (page, kept) = self.accompanied(&alone(number, from)[0], None);
            return (vec![page], kept);
        }
        let facing = |less: usize| {
            let mut even = Even { less, cut, ..Even::default() };
            let left = self.page(number, from, &mut even);
            // Only where each has one box for the text are the two alike.
            let both = left.sheet.page.even && left.sheet.texts() == 1 && self.goes_on(&left.page);
            let lefts = if both || even.apart < self.text.line / 2.0 { vec![left] } else { alone(number, from) };
            let next = self.accompanied(&lefts[0], None).0.next;
            if self.is_done(&next) {
                return (lefts, 0.0);
            }
            if !both {
                return (lefts.into_iter().chain(alone(number + 1, &next)).collect(), 0.0);
            }
            let right = self.page(number + 1, &next, &mut even);
            (lefts.into_iter().chain([right]).collect(), even.apart)
        };
        let drafts = self.best(&facing);
        // A page that has the other text alone has as much of it as is beside the one that faces it.
        let [left, right] = &drafts[..] else {
            let (page, kept) = self.accompanied(&drafts[0], None);
            return (vec![page], kept);
        };
        let waits = left.sheet.texts() == 0 && left.page.on == right.page.on && !self.is_held(&left.page.from);
        let (left, kept) = self.accompanied(left, waits.then_some(&right.page.next));
        let mut right = Draft { page: right.page.clone(), sheet: right.sheet.clone(), nth: right.nth };
        right.page.from.pace.clone_from(&left.next.pace);
        let (right, also) = self.accompanied(&right, None);
        (vec![left, right], kept && also)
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

    /// A page with as much of the other text in its boxes as is to keep pace
    /// with the running text, which has come to the state it ends in, or to
    /// another that is given. Says whether there was room for it.
    fn accompanied(&self, draft: &Draft, come: Option<&State>) -> (Page, bool) {
        let Draft { page, sheet, nth } = draft;
        let mut page = page.clone();
        let pages = self.pages_of(page.on);
        let run = self.run(&page.from);
        let Some(run) = run.filter(|_| page.design.is_some() && pages.any(is_beside)) else { return (page, true) };
        let come = come.unwrap_or(&page.next);
        let done = |rest: &Rest| self.flow.left_of(rest).is_none();
        let mut rest = page.from.pace.clone().filter(|_| !page.opens).unwrap_or_else(|| {
            // Whether there is any is found in all that stands on its pages from here on.
            self.look_at(run);
            self.flow.rows.beside(run).map_or_else(|| Rest { at: self.flow.end(), ..Rest::default() }, Rest::start)
        });
        // All of it, where the running text goes on to what has other pages.
        let further = !self.flow.opens(&come.at) && self.flow.rows.run(come.at.item) == Some(run);
        let goal = if further && !done(&rest) { self.pace(run).goal(&come.at) } else { None };
        let reached = |rest: &Rest| {
            let whole =
                rest.owed.is_none() && rest.put_off.is_empty() && rest.beside.is_none_or(|at| self.flow.is_done(&at));
            done(rest) || (whole && goal.is_some_and(|goal| (rest.at.item, rest.at.at) >= goal))
        };
        let last = !pages.later(*nth, is_beside);
        for n in sheet.in_turn(SheetBox::is_beside) {
            if reached(&rest) {
                continue;
            }
            let away = self.in_its_way(sheet, &page.boxes, n, false);
            let (filled, next) = self.beside(sheet, &sheet.boxes[n], &rest, goal, last && !further, &away);
            rest = next;
            page.boxes[n] = filled;
        }
        // A page that has no box for it leaves it to the one that faces it.
        let kept = reached(&rest) || !sheet.boxes.iter().any(SheetBox::is_beside);
        if done(&rest) {
            rest = Rest { at: self.flow.end(), ..Rest::default() };
        }
        let all = done(&rest);
        page.next.pace = Some(rest);
        // Beside the pages of another element stands another text.
        if all && self.run(&page.next) != Some(run) {
            page.next.pace = None;
        }
        page.next.nth = self.nth_after(page.on, *nth, &page.next);
        (page, kept)
    }

    fn pace(&self, run: usize) -> Rc<Pace> {
        // Which places are the same is found in all of both texts.
        self.look_at(run);
        let pace = || Rc::new(Pace::of(self.flow, self.flow.rows.in_run(run)));
        self.paces.borrow_mut().entry(run).or_insert_with(pace).clone()
    }

    /// Remembers that all that stands on the pages of an element after one
    /// another had a part in what is being made, with what is right before
    /// and after it: more may be put in there.
    fn look_at(&self, run: usize) {
        let all = self.flow.rows.in_run(run);
        self.look(all.start.saturating_sub(1), all.end);
    }

    /// How many pages of its element came before the one that begins so,
    /// where the one before it was the `nth` of another. Where the text comes
    /// back to an element, all have come that come once.
    pub fn nth_after(&self, on: Option<usize>, nth: usize, next: &State) -> usize {
        if self.flow.opens(&next.at) && !self.is_held(next) {
            return 0;
        }
        let there = self.on(next);
        let last = self.pages_of(there).designs.len() - 1;
        match there == on {
            true => (nth + 1).min(last),
            false if self.flow.rows.comes_back(next.at.item) => last,
            // What a box was to carry stands after all text on pages as the last are.
            false if self.flow.carried_by(next.at.item).is_some() => last,
            false => 0,
        }
    }
}

/// Stretches of the row put together where they meet.
fn together(looked: &[(usize, usize)]) -> Vec<(usize, usize)> {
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
