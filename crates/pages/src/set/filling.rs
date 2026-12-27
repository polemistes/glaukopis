//! The boxes of one page filled.
//!
//! First what is known before the text: what is left from pages before, and
//! what the page carries because it is the one it is of its element. Then the
//! running text, through its boxes and their columns, round what is in its
//! way. What is to stand beside its line has its place last of all
//! (`margin.rs`).
//!
//! Every text goes so through its boxes, and not the running text alone: what
//! a box carries goes round what is in its way, and on in the next box that
//! carries it, on the same page or a later one. So those that are in the way
//! of others are filled before them, and once more where what is in their own
//! way came to be another than was thought.
//!
//! Something in the way that leaves too little beside it ends a column over
//! it, or has it begin under it; all else the text goes round (`around.rs`).
//!
//! Text in columns comes in bands: what goes over all of them, and what
//! stands in them, which is brought to one height where something over all
//! comes after it, and at its end where the design says so.

use std::collections::{HashMap, VecDeque};
use std::sync::Arc;

use serde_json::Value;

use super::down::half;
use super::ending::Ending;
use super::figure::Wall;
use super::fitted::{Fitted, fitted};
use super::flow::{At, Called, Filled, Of, Owed, Put, Rest, ShownHere, Space, Stands, State};
use super::onward;
use super::paging::{Draft, Even, Holds, Lead, Left, Maker, Measure, Page, PageBox, Piece, SEEN, Sheet, SheetBox};
use super::rows::{Stop, Way};
use super::same::Same;
use super::shaped::{as_high, notes_of, stood};
use crate::read::adjusting::{Follows, Goes, Pin, boxes_drawn};
use crate::read::carried::{Pages, Unit};
use crate::read::design::{Design, TEXT};
use crate::read::heads::{Mark, headed};
use crate::read::picture::Framed;
use crate::read::reading::{Cargo, Carried, What};
use crate::read::settings::{Begins, Pad, Said};
use crate::read::shapes::{Around, Outline, Shape, free, in_a_shape, parted, turned};
use crate::read::sheet::{BASED, BOXES, BoxDesign, By, Carries, Rect, lay_alone};

/// As high as a box is thought to be where nothing is said of it.
pub(super) const ANY: f64 = 20_000.0;
/// As high as a box that waits for an image or an element is, where nothing is said of its height.
const WAITS: f64 = 72.0;
/// How many lines shorter than it may be a column is made at most, to end with the others.
const SHORTER: f64 = 2.0;
/// So many empty lines under one column, and not under another, are a hole.
const HOLE: f64 = 6.0;
/// A column goes on over something in its way, or under it, where there are so many lines.
const STRIP: f64 = 2.0;
/// How much less high than by their share columns that are not alike are tried.
const UNLIKE: f64 = 0.85;
/// What reaches so far into both of two columns, in points, stands over the line between them.
const ACROSS: f64 = 1.0;
/// What reaches into so many lines at the foot of a column is beside its notes.
const FOOT: f64 = 4.0;

/// How many times the boxes of a page are filled, where what is in the way of one is known only when others are.
const AGAIN: usize = 5;
/// The same of one that is as high as what is in it, and stands elsewhere when that is; and from where on it is no less high again.
const AGAIN_HIGH: usize = 12;
/// How many times at most a page is made again with what is said of it alone, where that brings more to it that something is said by.
const AGAIN_SAID: usize = 6;
/// How far into the text that a page would have with nothing said of it a letter stands at most that is kept there,
/// also where what was said of the page takes its room: what is said goes with the letter in the middle of its page.
const WELL_WITHIN: f64 = 0.6;
const SETTLING: usize = 6;
/// How many lines more a text with its notes right under it is tried with, where something is in its way.
const TIGHT: u32 = 30;

/// Where what has no room in a box goes on.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum GoesOn {
    /// Nowhere: it ends here.
    Not,
    /// In the same box of pages like this one, which come only for that.
    Alike,
    /// In a box that is another.
    There,
}

/// How a box has a text, beside where it stands.
#[derive(Debug, Clone, Copy)]
pub(super) struct Pouring {
    /// Where what has no room in it goes on.
    pub on: GoesOn,
    /// It may be left empty, where the text had a box on the page before it.
    pub pass: bool,
    /// How many lines of the text stand before it on the page, where they are counted.
    pub lines: Option<usize>,
    /// So much of its room is taken at its top and at its foot by the lines that it prints itself (`onward.rs`).
    pub apart: [f64; 2],
}

/// How a page has the running text.
#[derive(Debug, Clone, Copy)]
struct Flowing {
    /// There is any for it.
    flows: bool,
    /// Its notes have a box of their own, and that they are to have it though they are not in it yet.
    later: bool,
    noted: bool,
    /// A page that may come after it has a box for the text.
    goes_on: bool,
    /// None has, by a row that says which of its pages come again: what has no room here is left out.
    ends: bool,
}

/// What a box carries, put into it.
#[derive(Debug, Default)]
struct Loaded {
    pieces: Vec<Piece>,
    lines: Vec<Rect>,
    /// What had no room.
    rest: Vec<Rest>,
    down: f64,
    /// The notes that are called in it, where those stand in a box of their own.
    owed: Option<Owed>,
}

/// Text that was put into a room, in one column or more.
#[derive(Debug, Clone, Default)]
struct Poured {
    pieces: Vec<Piece>,
    next: State,
    /// How far down it goes, from the top of the room; and how much it needs with its notes right under it.
    height: f64,
    needs: f64,
    /// The lines between the columns.
    lines: Vec<Rect>,
}

/// How far the bands of a text had come before one was put in, to have it so again.
#[derive(Debug, Clone)]
struct Then {
    out: Poured,
    even: Even,
    down: f64,
    over: Option<usize>,
    before: Option<(usize, State)>,
}

impl Then {
    /// Has all be as it was then.
    fn back(
        self,
        (out, even, down): (&mut Poured, &mut Even, &mut f64),
        (over, before): (&mut Option<usize>, &mut Option<(usize, State)>),
    ) {
        (*out, *even, *down, *over, *before) = (self.out, self.even, self.down, self.over, self.before);
    }
}

/// Where text is poured, and what it is to keep to.
#[derive(Debug, Clone, Copy)]
struct Into<'b> {
    room: Rect,
    of: &'b BoxDesign,
    measure: Measure,
    /// The same of what goes on in it, for which there is room beside what is in its way and under it, or not: of a text
    /// that begins with a heading, of what stands under that.
    text: Measure,
    /// What stands in its way.
    away: &'b [Outline],
    /// It is the first at the left of the page, or at the right, so that what stands beside its lines has the margin.
    sides: [bool; 2],
    goal: Option<(usize, usize)>,
    /// What has no room in it can stand in another.
    pass: bool,
    /// It is no higher than what is in it, whose last line stands at its foot.
    tight: bool,
    /// Its notes stand in a box of their own.
    later: bool,
    /// How many lines stand before it on the page, where they are counted.
    lines: Option<usize>,
    /// How high a column is, where the room is what is left of it.
    whole: f64,
    /// A picture over all columns is put off when it comes.
    passing: bool,
    /// How high the highest column is on the pages that come after this.
    further: f64,
    /// How wide the narrowest column is of the boxes that it may go on in.
    narrowest: f64,
    /// What the things of elements that say other margins take from its sides, of the running text.
    insets: Insets<'b>,
    /// No picture in it is higher than this, where it is set in a larger room to be made smaller: as high as the room
    /// was, so that a picture is made smaller with the text and not put off.
    pictures: Option<f64>,
}

/// What the things of an element take from the left and the right of the running text, or give, by the design that
/// holds in it ([`Sheet::insets`]), with how wide the box was that they are said of: where it is set in a room made
/// larger, to be made smaller, they are as much larger.
#[derive(Debug, Clone, Copy, Default)]
struct Insets<'b> {
    all: &'b [(f64, f64)],
    width: f64,
}

impl<'b> Into<'b> {
    /// Where text is poured with nothing in its way, and nothing after it.
    fn alone(room: Rect, of: &'b BoxDesign, measure: Measure) -> Into<'b> {
        let (away, sides) = (&[][..], [false; 2]);
        let (pass, tight, later, passing) = (false, false, false, false);
        let (whole, further, narrowest) = (0.0, 0.0, f64::INFINITY);
        let (goal, lines) = (None, None);
        let pictures = None;
        Into {
            room,
            of,
            measure,
            text: measure,
            away,
            sides,
            goal,
            pass,
            tight,
            later,
            lines,
            whole,
            passing,
            further,
            narrowest,
            pictures,
            insets: Insets::default(),
        }
    }

    /// What the things of each design take from the sides of a room in this, as much as the box is narrower or wider
    /// with the margins it says: a column has its share of the box.
    fn insets(&self, room: &Rect) -> Arc<[(f64, f64)]> {
        let Insets { all, width } = self.insets;
        if all.iter().all(|&(left, right)| left == 0.0 && right == 0.0) {
            return Arc::default();
        }
        let whole = self.room;
        let larger = whole.width / width.max(1.0);
        let inset = |&(left, right): &(f64, f64)| {
            let (left, right) = (left * larger, right * larger);
            let part = ((whole.width - left - right) / whole.width.max(1.0)).max(0.05);
            let x = whole.x + left + (room.x - whole.x) * part;
            // What comes of the reckoning alone is nothing.
            let seen = |by: f64| if by.abs() < 1e-6 { 0.0 } else { by };
            (seen(x - room.x), seen(room.x + room.width - x - room.width * part))
        };
        all.iter().map(inset).collect()
    }
}

impl Maker<'_> {
    /// A page from a state on. What was said of one page alone is said of
    /// that which has the letter it goes with: where that is known, the page
    /// is made again with it. Where the letter then has no room left there, it
    /// is the next page that has it, and nothing is said of that. What is said
    /// may bring other letters to the page, as a box that was drawn brings
    /// what it names: so it is looked for again until nothing more is found.
    /// But a letter that stands far down on the page, and that it is something
    /// else that has no room left there for, is one of the next page.
    pub(super) fn page(&self, number: usize, from: &State, even: &mut Even) -> Draft {
        let start = even.clone();
        let draft = self.pinned(number, from, even);
        if !from.between.is_empty() {
            return draft;
        }
        let mut draft = self.kept(number, from, even, start, draft);
        self.tell_asked(&mut draft.page);
        draft
    }

    /// The same, as what is said of single pages has it, before it is made to end where it is to (`keeping.rs`).
    pub(super) fn pinned(&self, number: usize, from: &State, even: &mut Even) -> Draft {
        let start = even.clone();
        let pins = &self.flow.read.pins;
        // What this page is without, and what the next is.
        let tell = |hidden: &Said, shown: &[ShownHere]| {
            let off = shown.iter().filter(|of| !of.is).map(|of| (of.name.clone(), of.later == 0));
            self.off.replace(off.collect());
            self.is_without.set(!hidden.is_empty());
        };
        if let Some(follows) = from.between.first() {
            let said = self.following(|_| true).find(|(there, _)| there == follows).map(|(_, pin)| pin.said.clone());
            let (_, hidden, shown) = said_alone(pins, &[], from);
            tell(&hidden, &shown);
            let mut said = said.unwrap_or_default();
            lay_alone(&mut said, &hidden);
            return self.filled(number, from, even, Some(&said));
        }
        let say = |here: &[usize]| {
            let (mut alone, hidden, shown) = said_alone(pins, here, from);
            lay_alone(&mut alone, &hidden);
            tell(&hidden, &shown);
            (Some(alone).filter(|alone| !alone.is_empty()), shown)
        };
        let (alone, mut shown) = say(&[]);
        let mut draft = self.filled(number, from, even, alone.as_ref());
        if pins.is_empty() {
            return draft;
        }
        let taken = |pin: &Pin| from.pinned.contains(&(pin.item, pin.at));
        // Where something goes with a place and not with a letter, the page is of all that the text passes on it.
        if pins.iter().any(|pin| !matches!(pin.goes, Goes::Letter | Goes::After | Goes::Page(_))) {
            let passed = self.passed(&from.at, &draft.page.next.at);
            if let Some(last) = self.flow.read.items.len().checked_sub(1).filter(|_| passed.start < passed.end) {
                self.look(passed.start.min(last), (passed.end - 1).min(last));
            }
        }
        let mut here: Vec<usize> = Vec::new();
        let mut plain = None;
        for _ in 0..pins.len().min(AGAIN_SAID) {
            let stands =
                |n: &usize| !here.contains(n) && !taken(&pins[*n]) && self.stands(&pins[*n], from, &draft.page);
            let more: Vec<usize> = (0..pins.len()).filter(stands).collect();
            if more.is_empty() {
                break;
            }
            here.extend(more);
            here.sort_unstable();
            let alone;
            (alone, shown) = say(&here);
            *even = start.clone();
            let before = std::mem::replace(&mut draft, self.filled(number, from, even, alone.as_ref()));
            plain.get_or_insert(before.page);
        }
        if let Some(plain) = plain {
            let is_there = |pin: &Pin, page: &Page| pin.goes != Goes::Letter || page.has(pin.item, pin.at);
            let is_far = |pin: &Pin| plain.how_far(pin.item, pin.at).is_some_and(|far| far > WELL_WITHIN);
            let (far, near): (Vec<usize>, Vec<usize>) =
                here.iter().partition(|&&n| !is_there(&pins[n], &draft.page) && is_far(&pins[n]));
            if !far.is_empty() {
                here = near;
                let mut fill = |here: &[usize]| {
                    let (alone, now) = say(here);
                    shown = now;
                    *even = start.clone();
                    self.filled(number, from, even, alone.as_ref())
                };
                draft = fill(&here);
                // One whose letter is there still can take the room of that itself, and of all that go with that.
                for n in far {
                    let with = |&m: &usize| (pins[m].item, pins[m].at) == (pins[n].item, pins[n].at);
                    if is_there(&pins[n], &draft.page) || here.iter().any(with) {
                        here.push(n);
                        here.sort_unstable();
                        draft = fill(&here);
                    }
                }
            }
        }
        draft.page.next.shown = shown;
        // A letter that has had its page is remembered until it has come; a place always. So is what is named, where
        // a box of the design has it begin: of any other the state itself tells that it has begun.
        let gone = pins.iter().filter(|pin| taken(pin)).chain(here.iter().map(|&n| &pins[n]));
        let gone = gone.filter(|pin| match &pin.goes {
            Goes::Letter => !draft.page.has(pin.item, pin.at),
            Goes::Place => true,
            Goes::Named(id) => !draft.page.next.placed.iter().any(|placed| **placed == **id),
            Goes::After | Goes::Page(_) => false,
        });
        let mut gone: Vec<(usize, usize)> = gone.map(|pin| (pin.item, pin.at)).collect();
        gone.dedup();
        draft.page.next.pinned = gone;
        let after = self.following(|pin| draft.page.has(pin.item, pin.at)).map(|(follows, _)| follows);
        draft.page.next.between = after.collect();
        draft
    }

    /// Whether what is said of one page alone is said of a page that was made
    /// from a state: that which has its letter; of a box that goes with what
    /// it names, that on which that begins, which is where the text comes to
    /// where it was written unless another box has had it begin before; and of
    /// one that goes with a place, that on which the text comes there, or is to be written where there is none yet.
    fn stands(&self, pin: &Pin, from: &State, page: &Page) -> bool {
        let comes = || {
            // What was drawn where nothing is written yet stays on that page, whatever is put before it.
            if let Some(sheet) = self.flow.rows.sheet() {
                return page.on.is_none() && page.from.nth == sheet;
            }
            // All has come with the last of the text, but on the first page of what stands in boxes alone.
            if page.number > 1 && self.flow.is_done(&from.at) {
                return false;
            }
            let passed = self.passed(&from.at, &page.next.at);
            // With the last of the text, whatever is still to come has come.
            passed.start <= pin.item && (pin.item < passed.end || passed.end >= self.flow.read.items.len())
        };
        match &pin.goes {
            Goes::Letter => page.has(pin.item, pin.at),
            Goes::Named(id) => page.has(pin.item, 0) || (!from.placed.iter().any(|placed| **placed == **id) && comes()),
            Goes::Place => comes(),
            Goes::Page(there) => *there == page.number,
            Goes::After => false,
        }
    }

    /// The pages of the writer's own that follow a letter, of which this is so, with what is said of each.
    fn following(&self, which: impl Fn(&Pin) -> bool) -> impl Iterator<Item = (Follows, &Pin)> {
        let mut before = (0, 0, 0);
        let pins = self.flow.read.pins.iter().filter(move |pin| pin.goes == Goes::After && which(pin));
        pins.map(move |pin| {
            let nth = if (before.0, before.1) == (pin.item, pin.at) { before.2 } else { 0 };
            before = (pin.item, pin.at, nth + 1);
            ((pin.item, pin.at, nth), pin)
        })
    }

    /// What is said of a page of the writer's own that follows the text, whose boxes are those of the pages about it, or
    /// of the design that its own is made on: but for those with a text that goes on, which it stands between.
    fn of_its_own(&self, pages: &Pages, said: Option<&Said>) -> Said {
        let mut out = said.cloned().unwrap_or_default();
        let design = self.design_of(pages);
        let own = design.own_of(&out).and_then(|own| design.pages.get(own));
        let on = own.map(|own| own.get(BASED).and_then(Value::as_str).unwrap_or(TEXT));
        let boxes_of_its_own = own.and_then(|own| own.get(BOXES)?.as_object());
        let is_own = |name: &str| boxes_of_its_own.is_some_and(|boxes| boxes.contains_key(name));
        let boxes = out.entry("boxes").or_insert_with(|| Value::Object(Default::default()));
        let goes_on = |of: &BoxDesign| match &of.carries {
            Carries::Text | Carries::Notes => true,
            carries => carries.given().is_some() && !of.same,
        };
        let on = on.unwrap_or_else(|| pages.design(pages.home));
        for (name, _) in design.boxes_of(on).iter().filter(|(name, of)| goes_on(of) && !is_own(name)) {
            if let Value::Object(boxes) = boxes {
                boxes.insert(name.clone(), Value::Null);
            }
        }
        out
    }

    /// The same, with what is said of it alone.
    fn filled(&self, number: usize, from: &State, even: &mut Even, alone: Option<&Said>) -> Draft {
        self.making.set(number);
        // A page of the writer's own that stands after a letter is one of those that this is on, and all texts wait.
        let follows = from.between.first().copied();
        let of_letter = follows.and_then(|(item, ..)| self.flow.read.elements.get(self.flow.read.items[item].element));
        let turned = self.turned(from).filter(|_| follows.is_none());
        self.turned_now.set(turned);
        let left = self.at_left(number);
        let held = self.is_held(from) || follows.is_some();
        // The pages of an element of a text of its own: the running text waits, where they have no box for it.
        let on = self.on(from);
        let opens = !held && turned.is_none() && self.flow.opens(&from.at);
        let pages = self.pages_of(on);
        let nth = match follows {
            Some(_) => pages.home,
            None if opens || turned.is_some_and(|(_, begins)| begins) => 0,
            None => from.nth,
        };
        let own = follows.map(|_| self.of_its_own(&pages, alone));
        let alone = own.as_ref().or(alone);
        let within = of_letter.map(|element| element.design).or_else(|| self.design_at(from)).unwrap_or(pages.by);
        let sheet = self.sheet(&pages, nth, left, alone, within);
        self.drawn_later.replace(self.drawn_later(from, alone));
        // The margins where the page begins: of the element that its text begins in, where that says others.
        let [more_left, more_right] = sheet.insets.get(within).map_or([0.0; 2], |&(l, r)| [l, r]);
        let (more_inner, more_outer) = if left { (more_right, more_left) } else { (more_left, more_right) };
        let mut page = Page {
            alone: alone.map(|said| Arc::new(said.clone())),
            number,
            width: sheet.page.width,
            height: sheet.page.height,
            past: sheet.page.past,
            ground: None,
            design: None,
            laid: false,
            margins: [sheet.page.inner + more_inner, sheet.page.outer + more_outer, sheet.page.top, sheet.page.foot],
            folds: sheet.page.folds(left),
            on,
            opens: opens || turned.is_some_and(|(_, begins)| begins),
            from: from.clone(),
            next: from.clone(),
            boxes: Vec::new(),
            looked: [].into(),
            missed: [].into(),
            aimed: None,
            given: Vec::new(),
            ending: Ending::default(),
            boxless: None,
            follows,
        };
        self.look(self.flow.decides(&from.at), from.at.item);
        // What is to begin at the other side leaves this page empty, and so do two pages that face each other; but not one of
        // the writer's own with no box for that, which stands where it is.
        let unit = pages.unit(nth);
        let is_bare = self.design.is_own(&sheet.name) && !sheet.boxes.iter().any(|b| b.of.carries == Carries::Text);
        let astray = match from.begins {
            _ if follows.is_some() => false,
            _ if unit.is_two() => !self.design.single && self.design.opens(number) != (pages.nth(nth) == unit.first),
            Begins::Right => left && !held && !is_bare,
            Begins::Left => !left && !self.design.single && !held && !is_bare,
            _ => false,
        };
        if astray {
            return Draft { page, sheet };
        }
        page.design = Some(sheet.name.clone());
        page.laid = follows.is_some() || self.design.is_own(&sheet.name);
        page.ground.clone_from(&sheet.page.ground);

        // The text as it begins here, and whether there is any for this page.
        let mut text = State { begins: from.begins, ..from.rest().state() };
        let mut flows = true;
        if opens {
            (text.at, text.begins, flows) = self.flow.opened(from.at.item);
            self.look(from.at.item, text.at.item);
        } else if held {
            flows = follows.is_none() && self.holds_text(&text);
        }
        if turned.is_some() && !sheet.boxes.iter().any(|there| there.of.carries == Carries::Text) {
            flows = false;
        }

        // How high the boxes of the running text are that are as high as what is in them, where others give room for them.
        let mut low: HashMap<usize, f64> = HashMap::new();
        // What is known to stand here: what is left, and what this page of its element carries.
        let run = self.run(from).filter(|_| follows.is_none());
        let mut loads: Vec<Rest> = match turned {
            Some(_) => from.waits.iter().map(|rest| self.flow.past_opening(rest.clone())).collect(),
            None => from.waits.clone(),
        };
        self.add_to(&mut loads, |c| c.of == on && c.on == Some(nth));
        let begun = match turned {
            Some(_) => from.begun.clone(),
            None => self.begin_named(&mut loads, &pages, (run, nth), (&from.begun, &from.placed)),
        };
        let mut placed = from.placed.clone();
        if alone.is_some() {
            self.begin_drawn(&sheet, &mut loads, (run, pages.nth(nth)), &mut placed);
        }
        if pages.once_from(nth, is_carrier) {
            // Its name and its number are among the things of the element.
            let all = on.map_or(0..self.flow.read.items.len(), |on| self.flow.rows.under(on));
            self.look(all.start, all.end);
        }
        // The box for the notes, and how high it has come to be where the text gives room for it.
        let for_notes = sheet.boxes.iter().position(|b| b.of.carries == Carries::Notes);
        let beside_lines = for_notes.is_some_and(|n| sheet.boxes[n].of.by == By::Line);
        self.notes_apart.set(for_notes.is_some() && !beside_lines);
        let stays = for_notes.map(|n| &sheet.boxes[n]).filter(|there| there.stays()).map(|there| there.of.pad());
        let mut high = stays.map_or(0.0, |pad| pad.top + pad.foot);
        let (mut boxes, mut left_over, mut next);
        let start = even.clone();
        let at = (run, nth);
        // Whether a page of the element that comes after this has a box for its text, as its design says.
        let is_carried = |rest: &Rest| {
            let cargo = self.flow.left_of(rest).and_then(|item| self.cargo(item));
            cargo.is_some_and(|cargo| sheet.boxes.iter().any(|there| carries(&there.of, cargo)))
        };
        let waits = !self.off.borrow().is_empty() && loads.iter().any(is_carried);
        let has_text =
            |n: usize| pages.boxes_on(n).any(|(name, of)| of.carries == Carries::Text && !self.is_off(name, waits));
        // Of a page that comes again for one box and not for another it is known whether it does when all that it has has
        // been put on it.
        let may_be_last = unit.again && pages.nth(nth) == unit.last && follows.is_none() && turned.is_none();
        let may_be_last = may_be_last && unit.all().any(|n| pages.has_on(n, |of| of.goes_on() && !of.adds()));
        self.comes_no_more.set(false);
        let (mut goes_on, mut ends);
        loop {
            let comes = |n: &usize| !(self.comes_no_more.get() && unit.all().contains(n));
            goes_on = pages.ahead(nth).filter(comes).any(has_text);
            // What has no room where none has, by a row that says which of its pages come again or as the box ends here,
            // is left out.
            ends = !goes_on && (pages.marked || pages.later(nth, |of| of.carries == Carries::Text));
            (boxes, left_over) = self.boxes(&sheet, &loads, &pages, at, (high, &low));
            *even = start.clone();
            let further = || self.further(&pages, nth);
            let how = Flowing { flows, later: for_notes.is_some(), noted: high > 0.0, goes_on, ends };
            next = self.running(&sheet, &mut boxes, &text, how, &further, even);
            let in_one = for_notes.filter(|_| !beside_lines);
            // Those of the texts in other boxes come after those of the running text.
            let own = next.owed.take();
            next.owed = if in_one.is_some() { self.owed_by_all(own) } else { own };
            if let Some((n, owed)) = in_one.and_then(|n| Some((n, next.owed.take()?))) {
                (boxes[n], next.owed) = self.notes_in(&sheet, &sheet.boxes[n], &owed);
                // Where no page after this has a place for them, what has no room is left out, which the box says.
                if next.owed.is_some() && !pages.later(nth, |b| matches!(b.carries, Carries::Notes | Carries::Text)) {
                    (boxes[n].over, next.owed) = (true, None);
                }
                // The more room they take the fewer there are: as high as they came to be is enough.
                let needs = boxes[n].room.height;
                if sheet.boxes[n].of.away.is_some() && needs > high + 0.5 {
                    high = needs;
                    continue;
                }
            }
            // A box of the text that is lower than was thought leaves the others more room.
            if self.come_lower(&sheet, &mut boxes, &mut low) {
                continue;
            }
            if may_be_last && !self.comes_no_more.get() && !self.has_more(&pages, unit, on, &next, &left_over) {
                self.comes_no_more.set(true);
                continue;
            }
            break;
        }
        // What is to stand beside its line, now that every line has its place.
        if sheet.boxes.iter().any(|b| b.of.by == By::Line) {
            // The box for the notes is filled by now: those called in what stands there have no place but in that.
            self.notes_apart.set(false);
            let owed = next.owed.take_if(|_| beside_lines);
            let (there, rest, owed) = self.beside_lines(&sheet, &boxes, left_over, owed, &pages, at);
            boxes.extend(there);
            left_over = rest;
            if beside_lines {
                next.owed = owed;
            }
        }
        // What the pages of an element carry has no place where the writer has taken off the box for it, and no page
        // after this has one: it is not printed, and nothing waits for it.
        if (self.is_without.get() || !self.off.borrow().is_empty()) && turned.is_none() {
            left_over.retain(|rest| {
                let of = self.flow.left_of(rest).and_then(|item| self.flow.carried_by(item));
                let Some(of) = of.map(|of| &self.flow.read.carried[of]).filter(|c| c.of == on && c.on.is_some()) else {
                    return true;
                };
                let has = |(name, there): (&str, &BoxDesign)| carries(there, &of.cargo) && !self.is_off(name, false);
                sheet.boxes.iter().any(|there| carries(&there.of, &of.cargo))
                    || of.on > Some(nth)
                    || pages.ahead(nth).any(|n| pages.boxes_on(n).any(has))
            });
        }
        self.look_at_same(&sheet);
        self.keep_same(&sheet, &mut boxes, for_notes.is_some());
        page.boxes = boxes.into_iter().map(|of| of.placed(self.flow, sheet.left)).collect();
        page.next =
            State { waits: left_over, tied: from.tied.clone(), shown: from.shown.clone(), begun, placed, ..next };
        if follows.is_some() {
            (page.next.held, page.next.nth, page.next.between) = (from.held, from.nth, from.between[1..].to_vec());
            page.next.pinned = from.pinned.clone();
            return Draft { page, sheet };
        }
        // Where neither this page nor any after it of its element has a box for the running text, what of it was to
        // stand here is not printed, and no page is made for it: the text goes on where other pages begin.
        let texts = sheet.boxes.iter().any(|b| b.of.carries == Carries::Text);
        // A text that was to begin on this page, and has come no further on it, has not ended here: it has no box.
        let ended = self.ends(&page.next) && !(page.next.at == text.at && !self.flow.is_done(&text.at));
        // Nor is what was to begin on another where no more of them come.
        let left_out = if texts { ends && !self.is_past(on, &page.next.at) } else { !goes_on && !ended };
        if flows && !held && left_out {
            let first = page.next.at.item;
            let to = self.end_of_run(first);
            page.next.at = to.map_or_else(|| self.flow.end(), At::start);
            page.next.begins = Begins::Page;
            page.boxless = Some(first);
        }
        // Nor what is left of what has come: it would have page after page made for it, and find no place on any.
        if flows && !texts && !goes_on && self.holds_text(&page.next) {
            let has_notes = pages.later(nth, |of| of.carries == Carries::Notes);
            let next = &mut page.next;
            let owed = next.owed.take_if(|_| !has_notes);
            let (beside, put_off) = (next.beside.take(), std::mem::take(&mut next.put_off));
            let left = Rest { at: self.flow.end(), page: false, beside, owed, put_off };
            page.boxless = page.boxless.or(self.flow.left_of(&left));
        }
        // Nor is what was to stand on pages that there are none of.
        page.boxless = self.first_left(page.boxless, self.pass_by(&mut page.next));
        if turned.is_some() {
            // What comes of the pages that this stands among is as it was; those of the document, or of the element whose
            // text has ended, are asked whether more of them come, as after the last that comes once.
            let run = self.run(from);
            let about = self.pages_of(run.and_then(|run| self.flow.rows.on_run(run)));
            if self.flow.is_done(&page.next.at) || from.held.is_some() {
                self.hold_for_named(&mut page.next, &about, (run, about.home));
            }
        } else if self.is_past(on, &page.next.at) {
            self.hold_for_named(&mut page.next, &pages, (run, nth));
            // What waited for the pages before it is passed by now, and those that stand after it come.
            if let Some(first) = self.pass_by(&mut page.next) {
                page.boxless = self.first_left(page.boxless, Some(first));
                self.hold_for_named(&mut page.next, &pages, (run, nth));
            }
        }
        if page.next.held.is_none() {
            page.next.nth = self.nth_after(on, nth, &page.next);
        }
        Draft { page, sheet }
    }

    /// Whether pages that come again do so after one with this left of what is on it, for a box that has them do so.
    fn has_more(&self, pages: &Pages, unit: Unit, on: Option<usize>, next: &State, left: &[Rest]) -> bool {
        let adds = |is: &dyn Fn(&BoxDesign) -> bool| unit.all().any(|n| pages.has_on(n, |of| of.adds() && is(of)));
        let text = !self.is_past(on, &next.at) || self.holds_text(next);
        let cargo = |rest: &Rest| self.cargo(self.flow.left_of(rest)?);
        (text && adds(&|of| of.carries == Carries::Text))
            || left.iter().filter_map(cargo).any(|cargo| adds(&|of| carries(of, cargo)))
    }

    /// Where a box of the running text stands that is so high, and no higher.
    fn lower(&self, sheet: &Sheet, there: &SheetBox, high: f64) -> Rect {
        let of = BoxDesign { height: Some(high), ..(*there.of).clone() };
        // Of one whose top and foot are both said the top holds.
        let foot = of.foot.filter(|_| of.top.is_none());
        BoxDesign { foot, ..of }.place(&sheet.page, sheet.left, None)
    }

    /// Makes the boxes of the running text that are to be as high as what is in them no higher than that. Says whether
    /// any that others give room for came to be lower than was known, so that the page is to be made again.
    fn come_lower(&self, sheet: &Sheet, boxes: &mut [PageBox], low: &mut HashMap<usize, f64>) -> bool {
        let mut again = false;
        for (n, there) in sheet.boxes.iter().enumerate() {
            if there.of.carries != Carries::Text || !there.of.as_content {
                continue;
            }
            let with = &mut boxes[n];
            let pad = there.of.pad();
            // In a shape it was made as high as it must be as the text was put in it.
            let in_shape = !there.of.shape.is_square();
            let usual = if in_shape { there.of.place(&sheet.page, sheet.left, None).height } else { with.room.height };
            let top = with.room.y + pad.top;
            let feet =
                with.holds.pieces().iter().map(Piece::foot).chain(with.onward.iter().map(|line| line.room.foot()));
            let deep = feet.map(|foot| foot - top).fold(0.0, f64::max);
            let high = if with.holds.pieces().iter().all(|piece| piece.filled.things.is_empty()) {
                0.0
            } else if in_shape {
                with.room.height
            } else {
                (deep + pad.top + pad.foot).min(with.room.height)
            };
            let before = low.get(&n).copied();
            if there.of.away.is_some() && before.is_none() && high < usual - 0.5 {
                low.insert(n, high);
                again = true;
                continue;
            }
            let room = self.lower(sheet, there, before.unwrap_or(high));
            let by = room.y - with.room.y;
            with.holds.pieces_mut().iter_mut().for_each(|piece| piece.move_down(by));
            with.lines.iter_mut().for_each(|line| line.y += by);
            with.onward.iter_mut().for_each(|line| line.room.y += by);
            with.room = room;
            if with.holds.pieces().iter().all(|piece| piece.filled.things.is_empty()) {
                with.holds = Holds::Text(Vec::new());
            }
        }
        again
    }

    /// The notes that are owed to the running text, and after them those of the texts in other boxes.
    fn owed_by_all(&self, own: Option<Owed>) -> Option<Owed> {
        let owed = self.owed_by.borrow();
        let others = owed.values().cloned();
        own.into_iter().chain(others).reduce(|mut all, more| {
            all.notes.extend(more.notes);
            all
        })
    }

    /// How high the highest box for the text is on the pages of an element that come after its `nth`, whichever side
    /// they stand at; nought where all that come are as that one.
    fn further(&self, pages: &Pages, nth: usize) -> f64 {
        let highest = |nth: usize, left: bool| {
            let sheet = self.sheet(pages, nth, left, None, pages.by);
            let texts = sheet.boxes.iter().filter(|b| b.of.carries == Carries::Text);
            let high = |b: &SheetBox| {
                let whole = b.of.place(&sheet.page, left, None);
                whole.less(&b.of.pad()).height
            };
            texts.map(high).fold(0.0, f64::max)
        };
        let after = pages.ahead_of_text(nth);
        after.map(|nth| highest(nth, false).min(highest(nth, true))).fold(0.0, f64::max)
    }

    /// Adds what is carried by boxes, of which this is said, to what is to stand in them.
    fn add_to(&self, loads: &mut Vec<Rest>, which: impl Fn(&Carried) -> bool) {
        let carried = self.flow.read.carried.iter().enumerate().filter(|(_, c)| which(c));
        for item in carried.filter_map(|(n, _)| self.flow.rows.carried(n)) {
            if loads.iter().all(|rest| rest.at.item != item) {
                loads.push(Rest::start(item));
            }
        }
    }

    /// What a thing that a box carries is.
    pub(super) fn cargo(&self, item: usize) -> Option<&Cargo> {
        Some(&self.flow.read.carried.get(self.flow.carried_by(item)?)?.cargo)
    }

    /// Adds what boxes name that begins on the `nth` page of a stretch to
    /// what is to stand in them. Gives back what has begun of that where all
    /// the pages after it are alike.
    fn begin_named(
        &self,
        loads: &mut Vec<Rest>,
        pages: &Pages,
        (run, nth): (Option<usize>, usize),
        (before, placed): (&[String], &[String]),
    ) -> Vec<String> {
        let mut begun = before.to_vec();
        let nth = pages.nth(nth);
        self.look_at_named(pages.given(nth).iter().filter(|of| !of.how.same).map(|of| &of.carries));
        let rows = &self.flow.rows;
        for &of in rows.given() {
            let here = rows.first_stop(of).filter(|stop| Some(stop.run) == run && stop.nth == nth);
            let Some((stop, item)) = here.zip(rows.carried(of)) else { continue };
            let id = self.flow.read.carried[of].cargo.id().unwrap_or_default();
            // Nor does it begin again where a box that was drawn has had it.
            if begun.iter().chain(placed).any(|begun| begun == id) {
                continue;
            }
            if stop.goes_on {
                begun.push(id.to_owned());
            }
            if loads.iter().all(|rest| self.named(rest) != Some(of)) {
                loads.push(Rest::start(item));
            }
        }
        begun
    }

    /// Adds what the boxes name that were drawn on this page to what is to
    /// stand in them, where it has not begun in such a box before: what is
    /// left of it then is among what waits.
    fn begin_drawn(
        &self,
        sheet: &Sheet,
        loads: &mut Vec<Rest>,
        (run, nth): (Option<usize>, usize),
        placed: &mut Vec<String>,
    ) {
        let (rows, read) = (&self.flow.rows, &self.flow.read);
        let later = |stop: Stop| run.is_some_and(|run| (stop.run, stop.nth) > (run, nth));
        for there in &sheet.boxes {
            let carries = &there.of.carries;
            // One that shows the same on every page takes nothing of it away from the others.
            let is_drawn = |id: &&str| !there.of.same && read.drawn.contains_key(*id);
            let Some(id) = carries.given().filter(is_drawn) else { continue };
            self.look_at_named([carries].into_iter());
            if placed.iter().any(|placed| placed == id) {
                continue;
            }
            let of = rows.given().iter().copied().find(|&of| read.carried[of].cargo.is_named_by(carries));
            let Some((of, item)) = of.and_then(|of| Some((of, rows.carried(of)?))) else { continue };
            // Where a design has a box for it too, on this page or on one before it, it begins where that says, and this
            // has what is left.
            if rows.first_stop(of).is_some_and(|stop| !later(stop)) {
                continue;
            }
            placed.push(id.to_owned());
            if loads.iter().all(|rest| self.named(rest) != Some(of)) {
                loads.push(Rest::start(item));
            }
        }
    }

    /// What was to begin in a box that was drawn, on a page that never came,
    /// waits from the end of all text on, and so stands after it.
    fn left_of_drawn(&self, next: &mut State) {
        let (rows, read) = (&self.flow.rows, &self.flow.read);
        for &of in rows.given() {
            let Some(id) = read.carried[of].cargo.id().filter(|id| read.drawn.contains_key(*id)) else { continue };
            // That a box is drawn for it has a part in how the page ends, whatever comes of it: the key of its first
            // thing says so (`Rows::mark`), so that the page is made again where the box is let go. Where one comes to
            // be drawn, the page with what it goes with is made again, and those after it with what it begins.
            if let Some(item) = rows.carried(of) {
                self.look(item, item);
            }
            let waits = next.waits.iter().any(|rest| self.named(rest) == Some(of));
            if rows.has_stops(of) || waits || next.placed.iter().any(|placed| placed == id) {
                continue;
            }
            if let Some(item) = rows.carried(of).filter(|_| !read.carried[of].apart) {
                next.placed.push(id.to_owned());
                next.waits.push(Rest::start(item));
            }
        }
    }

    /// What boxes that were drawn name, by its id, for which such a box is still to come on a page after
    /// this one: so many of them go with letters, places or what they name that are still to come as are more than
    /// those drawn on this page. One whose page was made before, and whose letter did not stay there, never comes.
    fn drawn_later(&self, from: &State, alone: Option<&Said>) -> Vec<String> {
        let (rows, read) = (&self.flow.rows, &self.flow.read);
        // The first may be a box of the design, as on a page that was laid by hand.
        let is_first = |id: &str| {
            rows.given()
                .iter()
                .any(|&of| read.carried[of].cargo.id().is_some_and(|its| its == id) && rows.has_stops(of))
        };
        if read.drawn.iter().all(|(id, boxes)| *boxes < 2 && !is_first(id)) {
            return Vec::new();
        }
        let start = self.passed(&from.at, &from.at).start;
        let comes = |pin: &Pin| {
            let at = (pin.item, pin.at);
            !from.pinned.contains(&at)
                && match &pin.goes {
                    Goes::Letter => at >= (from.at.item, from.at.at),
                    Goes::After => {
                        at >= (from.at.item, from.at.at) || from.between.iter().any(|there| (there.0, there.1) == at)
                    }
                    Goes::Place => pin.item >= start,
                    Goes::Page(_) => false,
                    Goes::Named(id) => !from.placed.iter().any(|placed| **placed == **id),
                }
        };
        let mut to_come: HashMap<String, isize> = HashMap::new();
        for pin in read.pins.iter().filter(|pin| comes(pin)) {
            drawn_ids(self.design, &pin.said).for_each(|id| *to_come.entry(id).or_default() += 1);
        }
        alone
            .into_iter()
            .flat_map(|said| drawn_ids(self.design, said))
            .for_each(|id| *to_come.entry(id).or_default() -= 1);
        to_come.into_iter().filter(|(_, more)| *more > 0).map(|(id, _)| id).collect()
    }

    /// Whether another box that was drawn comes on a later page for what is left of something named.
    fn drawn_again(&self, of: usize) -> bool {
        let id = self.flow.read.carried[of].cargo.id();
        id.is_some_and(|id| self.drawn_later.borrow().iter().any(|later| later == id))
    }

    /// The text of a stretch has ended with its `nth` page. Says whether more
    /// of its pages are made for what boxes on them name, with what had not
    /// begun as the text never came so far. What is left when all of the
    /// document has ended, as where a page with a box for it never came,
    /// stands in the running text after it.
    fn hold_for_named(&self, next: &mut State, pages: &Pages, (run, nth): (Option<usize>, usize)) {
        let nth = pages.nth(nth);
        let later = (nth + 1..pages.row.len()).flat_map(|nth| pages.given(nth)).filter(|of| !of.how.same);
        self.look_at_named(later.map(|of| &of.carries));
        let rows = &self.flow.rows;
        next.held = None;
        // The stretch that has ended, and then those of the pages that stand after all text of what ends here.
        let after: Vec<usize> =
            rows.runs_before(next.at.item).take_while(|&n| Some(n) > run && run.is_some()).collect();
        for (back, stretch) in run.into_iter().chain(after.iter().rev().copied()).enumerate() {
            let own;
            let (pages, from) = match back {
                0 => (pages, Some(nth)),
                _ => {
                    own = self.pages_of(rows.on_run(stretch));
                    // What waits for them does so from here on, though it may stand in the row before what this page has.
                    let there = rows.pages_in(stretch, &own).flat_map(|nth| own.given(nth));
                    self.look_at_named(there.filter(|of| !of.how.same).map(|of| &of.carries));
                    (&*own, None)
                }
            };
            for &of in rows.given() {
                let Some(item) = rows.carried(of) else { continue };
                let waits = || next.waits.iter().any(|rest| self.named(rest) == Some(of));
                // One of two pages that come again together may have had it before.
                let id = self.flow.read.carried[of].cargo.id();
                let has_begun = || id.is_some_and(|id| next.begun.iter().chain(&next.placed).any(|begun| begun == id));
                let later = |stop: Stop| stop.run == stretch && from.is_none_or(|nth| stop.nth > nth);
                if rows.first_stop(of).is_some_and(later) && !waits() && !has_begun() {
                    next.waits.push(Rest::start(item));
                }
            }
            if let Some(coming) = self.coming(next, pages, stretch, from) {
                // Notes and pictures of the text that had no room yet have a page of it first.
                let left = self.holds_text(next) && back == 0;
                let is_other = !pages.unit(nth).all().contains(&coming);
                if !(left && is_other && pages.later(nth, |of| of.carries == Carries::Text)) {
                    (next.held, next.nth) = (Some(after.len() - back), coming);
                }
                return;
            }
            if self.holds_text(next) && back == 0 {
                break;
            }
        }
        // A page of the same may come yet, for a note or a picture of the text that had no room.
        if self.run(next) != run {
            next.begun.clear();
        }
        if self.flow.is_done(&next.at) && !self.holds_text(next) {
            self.left_of_drawn(next);
            // What was in no text has no place after it.
            next.waits.retain(|rest| self.named(rest).is_none_or(|of| !self.flow.read.carried[of].apart));
            let first = next.waits.iter().position(|rest| self.named(rest).is_some());
            if let Some(rest) = first.map(|n| next.waits.remove(n)) {
                (next.at, next.beside, next.owed, next.put_off) = (rest.at, rest.beside, rest.owed, rest.put_off);
                next.begins = Begins::Text;
            }
        }
    }

    /// Which page of a stretch comes after one of its pages (`from`), or first of the pages that stand after all text,
    /// where the text of that has ended: one that was laid by hand, or that has a box for something that waits, or that
    /// is there though nothing is written yet ([`Rows::sheet`]). Those that are only there for more of the text are
    /// passed by.
    fn coming(&self, next: &State, pages: &Pages, run: usize, from: Option<usize>) -> Option<usize> {
        let rows = &self.flow.rows;
        let named: Vec<usize> = next.waits.iter().filter_map(|rest| self.named(rest)).collect();
        let is_there = |of: usize, nth: usize| {
            let cargo = &self.flow.read.carried[of].cargo;
            pages.boxes_on(nth).any(|(name, there)| carries(there, cargo) && !self.is_off(name, false))
        };
        let any_off = !self.off.borrow().is_empty();
        let asks = |of: usize, n: usize| rows.asks_for_page(of, run, n) && (!any_off || is_there(of, n));
        let asked = |unit: &Unit| unit.all().any(|n| named.iter().any(|&of| asks(of, n)));
        // The page that the text itself goes on on is there for that, and is made without any where there is none to come.
        let is_past = self.is_past(rows.on_run(run), &next.at);
        let without_text = self.flow.is_done(&next.at) || !(rows.begins_laid() && run == 0);
        let always = |unit: &Unit| unit.always && is_past && (without_text || !unit.all().contains(&pages.home));
        let is_sheet =
            |unit: &Unit| rows.on_run(run).is_none() && rows.sheet().is_some_and(|nth| unit.all().contains(&nth));
        let there = rows.pages_in(run, pages);
        let mut nth = there.start;
        if let Some(from) = from {
            let unit = pages.unit(from);
            if from < unit.last {
                return Some(from + 1);
            }
            let adds = |of: usize, n: usize| {
                let cargo = &self.flow.read.carried[of].cargo;
                pages.has_on(n, |there| there.adds() && carries(there, cargo))
            };
            if unit.again && unit.all().any(|n| named.iter().any(|&of| adds(of, n) && asks(of, n))) {
                return Some(unit.first);
            }
            nth = unit.last + 1;
        }
        while nth < there.end {
            let unit = pages.unit(nth);
            if always(&unit) || asked(&unit) || is_sheet(&unit) {
                return Some(unit.first);
            }
            nth = unit.last + 1;
        }
        None
    }

    /// How far in the row the running text has come; to its end where it has
    /// come to something that stands after all of it, wherever that was written.
    fn reached(&self, at: &At) -> usize {
        if self.flow.carried_by(at.item).is_some() { self.flow.read.items.len() } else { at.item }
    }

    /// The things of the row that the running text passes between two places, wherever they stand themselves.
    fn passed(&self, from: &At, to: &At) -> std::ops::Range<usize> {
        // What stands before all text is come to with the first of it.
        let first = self.flow.rows.before(from.item).map_or(0, |_| self.reached(from));
        first..self.reached(to)
    }

    /// The boxes of a page, those filled for which something is there; and
    /// what had no room and goes on after it. A box for which nothing is
    /// there is not seen, but where it stands for itself or is said to be
    /// there though it is empty. The notes of the text are `noted` to be so
    /// high, where they have a box and that is known.
    fn boxes(
        &self,
        sheet: &Sheet,
        loads: &[Rest],
        pages: &Pages,
        (run, nth): (Option<usize>, usize),
        (noted, low): (f64, &HashMap<usize, f64>),
    ) -> (Vec<PageBox>, Vec<Rest>) {
        let empty = |there: &SheetBox| {
            let of = &there.of;
            let holding =
                |high: Option<f64>, holds: Holds| there.holding(of.place(&sheet.page, sheet.left, high), holds);
            let pad = of.pad();
            // One that nothing is there for has no height, but where it is there all the same.
            let nothing = Some(if there.stays() { pad.top + pad.foot } else { 0.0 });
            match &of.carries {
                _ if of.by == By::Line => holding(Some(0.0), Holds::Carried(Vec::new())),
                _ if there.same.is_some() => holding(nothing, self.same(sheet, there, Vec::new())),
                // A frame to drag an image or an element into, as high as is said, or as a few lines where nothing is.
                _ if of.carries.waits().is_some() => holding(Some(WAITS + pad.top + pad.foot), Holds::Nothing),
                Carries::Text => {
                    let known = sheet.boxes.iter().position(|b| std::ptr::eq(b, there)).and_then(|n| low.get(&n));
                    match known {
                        Some(high) => there.holding(self.lower(sheet, there, *high), Holds::Text(Vec::new())),
                        None => holding(None, Holds::Text(Vec::new())),
                    }
                }
                Carries::Nothing => holding(None, Holds::Nothing),
                Carries::Notes => holding(Some(noted), Holds::Carried(Vec::new())),
                _ => holding(nothing, Holds::Carried(Vec::new())),
            }
        };
        let mut carriers = self.in_filling_order(sheet);
        // What is the same on every page is set when that is drawn, but where others must know how high it is.
        carriers.retain(|&n| sheet.boxes[n].same.is_none() || self.is_heeded(sheet, n));
        let mut out: Vec<PageBox> = sheet.boxes.iter().map(empty).collect();
        let mut left = Vec::new();
        for _ in 0..AGAIN {
            let mut loads = loads.to_vec();
            let mut after = Vec::new();
            // What was in the way of each when it was filled.
            let mut there: Vec<(usize, Vec<Outline>)> = Vec::new();
            // What had a box on this page before.
            let mut begun: Vec<usize> = Vec::new();
            // How many lines of each text stand on the page already, where they are counted.
            let mut lines: HashMap<usize, usize> = HashMap::new();
            self.owed_by.borrow_mut().clear();
            for (turn, &n) in carriers.iter().enumerate() {
                self.filling.set(n);
                let of = &sheet.boxes[n].of;
                let mut mine = Vec::new();
                if sheet.boxes[n].same.is_some() {
                    let Some(item) = self.named_by(&of.carries) else { continue };
                    let away = self.in_its_way(sheet, &out, n, noted > 0.0);
                    let how = Pouring { on: GoesOn::Not, pass: false, lines: None, apart: [0.0; 2] };
                    out[n] = self.carried(sheet, &sheet.boxes[n], &[Rest::start(item)], how, &away).0;
                    there.push((n, away));
                    continue;
                }
                loads.retain(|rest| {
                    let cargo = self.flow.left_of(rest).and_then(|item| self.cargo(item));
                    let takes = cargo.is_some_and(|cargo| carries(of, cargo));
                    if takes {
                        mine.push(rest.clone());
                    }
                    !takes
                });
                let first = mine.first().and_then(|rest| self.flow.left_of(rest));
                let Some((item, cargo)) = first.and_then(|item| Some((item, self.cargo(item)?))) else {
                    out[n] = empty(&sheet.boxes[n]);
                    continue;
                };
                let away = self.in_its_way(sheet, &out, n, noted > 0.0);
                let here = carriers[turn + 1..].iter().any(|&m| carries(&sheet.boxes[m].of, cargo));
                let later = if here { GoesOn::There } else { self.goes_on_where(cargo, &mine[0], pages, (run, nth)) };
                let pass = begun.contains(&item);
                let of_text = self.flow.carried_by(item).filter(|_| self.flow.lines_counted(item).is_some());
                let before = of_text.map(|of| lines.get(&of).copied().unwrap_or(0));
                let how = Pouring { on: later, pass, lines: before, apart: [0.0; 2] };
                let (filled, rest) = self.carried_onward(sheet, &sheet.boxes[n], &mine, how, &away, here);
                if let Some(of) = of_text {
                    let here = filled.holds.pieces().iter().map(|piece| piece.filled.lines).sum::<usize>();
                    *lines.entry(of).or_default() += here;
                }
                // It goes on in the next box for it, here or on a page that comes.
                let of_rest = |rest: &Rest| self.flow.left_of(rest);
                begun.extend(rest.iter().filter_map(of_rest));
                // What is to go on on another page goes on there, though another box for it is here.
                let page = rest.first().is_some_and(|rest| rest.page);
                let rest = rest.into_iter().map(|rest| Rest { page: false, ..rest });
                if here && !page { &mut loads } else { &mut after }.extend(rest);
                out[n] = filled;
                there.push((n, away));
            }
            // What has no box here goes on to a page that has one.
            after.extend(loads);
            left = after;
            if there.iter().all(|(n, away)| self.in_its_way(sheet, &out, *n, noted > 0.0) == *away) {
                break;
            }
        }
        (out, left)
    }

    /// Remembers what is the same on every page and had a part in how this one came out, or that it is not there.
    fn look_at_same(&self, sheet: &Sheet) {
        let heeded = (0..sheet.boxes.len()).filter(|&n| sheet.boxes[n].same.is_some() && self.is_heeded(sheet, n));
        self.look_at_named(heeded.map(|n| &sheet.boxes[n].of.carries));
    }

    /// Whether how high a box is has a part in where others stand: the texts give room for it, or what stands by its
    /// line is to stand clear of it.
    fn is_heeded(&self, sheet: &Sheet, n: usize) -> bool {
        sheet.boxes[n].of.away.is_some() || sheet.boxes.iter().any(|there| there.of.by == By::Line)
    }

    /// A text that is the same on every page, with what stands in its way on one.
    fn same(&self, sheet: &Sheet, there: &SheetBox, away: Vec<Outline>) -> Holds {
        Holds::Same(Arc::new(Same {
            id: there.named.clone().unwrap_or_else(|| "".into()),
            of: there.of.clone(),
            page: sheet.page.clone(),
            left: sheet.left,
            away: away.into(),
            design: self.small().clone(),
            mark: there.same.unwrap_or_default(),
        }))
    }

    /// Has the boxes of a page whose text is the same on every one keep no more than how that is to be set, when all
    /// others stand where they do.
    fn keep_same(&self, sheet: &Sheet, boxes: &mut [PageBox], noted: bool) {
        let same: Vec<usize> = (0..sheet.boxes.len()).filter(|&n| sheet.boxes[n].same.is_some()).collect();
        let away: Vec<Vec<Outline>> = same.iter().map(|&n| self.in_its_way(sheet, boxes, n, noted)).collect();
        for (n, away) in same.into_iter().zip(away) {
            let there = &sheet.boxes[n];
            boxes[n] = there.holding(boxes[n].room, self.same(sheet, there, away));
        }
    }

    /// The boxes of a page that carry something of the document and stand at
    /// a place of their own, in the order that they are filled: what others go
    /// round before those, but always as the text in them goes through them.
    fn in_filling_order(&self, sheet: &Sheet) -> Vec<usize> {
        let boxes = &sheet.boxes;
        let is = |there: &SheetBox| {
            let carries = is_carrier(&there.of) || there.of.carries.given().is_some();
            carries && there.of.by == By::Page
        };
        let mut all: Vec<usize> = (0..boxes.len()).filter(|&n| is(&boxes[n])).collect();
        all.sort_by_key(|&n| match &boxes[n].of {
            of if !of.carries.flows() => (0, n),
            of if of.away.is_some() => (1, boxes.len() - n),
            _ => (2, n),
        });
        let mut settled = vec![false; all.len()];
        for first in 0..all.len() {
            if settled[first] {
                continue;
            }
            let same = |&at: &usize| boxes[all[at]].of.carries == boxes[all[first]].of.carries;
            let places: Vec<usize> = (first..all.len()).filter(same).collect();
            let mut those: Vec<usize> = places.iter().map(|&at| all[at]).collect();
            those.sort_by(|&a, &b| boxes[a].of.comes().total_cmp(&boxes[b].of.comes()).then(a.cmp(&b)));
            for (at, n) in places.into_iter().zip(those) {
                (all[at], settled[at]) = (n, true);
            }
        }
        all
    }

    /// Whether a page after the `nth` of a stretch has a box for what is left of something that boxes carry, and whether
    /// that is on a page of another design.
    pub(super) fn goes_on_where(
        &self,
        cargo: &Cargo,
        rest: &Rest,
        pages: &Pages,
        (run, nth): (Option<usize>, usize),
    ) -> GoesOn {
        let nth = pages.nth(nth);
        // Those that this is one of come again no more.
        let unit = pages.unit(nth);
        let is_gone = |later: usize| self.comes_no_more.get() && unit.all().contains(&later);
        // On the pages of an element of a text of its own that goes on on those, or on the pages after them.
        if let (Some(of), Some((_, _))) = (self.named(rest), self.turned_now.get()) {
            let more = pages.later(nth, |there| carries(there, cargo)) || self.flow.rows.has_stops(of);
            return if more { GoesOn::There } else { GoesOn::Not };
        }
        let alike = |later: usize| pages.design(later) == pages.design(nth);
        let further = |later: Vec<bool>| match &later[..] {
            [] => GoesOn::Not,
            all if all.iter().all(|alike| *alike) => GoesOn::Alike,
            _ => GoesOn::There,
        };
        // The next box that was drawn for it has what is left, on whichever page that comes to be.
        let or_drawn = |later: GoesOn, of: usize| match later {
            GoesOn::Not if self.drawn_again(of) => GoesOn::There,
            later => later,
        };
        let is_there = |pages: &Pages, nth: usize| {
            pages.boxes_on(nth).any(|(name, of)| carries(of, cargo) && !self.is_off(name, true))
        };
        match (self.named(rest), run) {
            (Some(of), Some(run)) => {
                let any_off = !self.off.borrow().is_empty();
                let stops = self
                    .flow
                    .rows
                    .stops_after(of, run, nth)
                    .filter(|stop| !(stop.run == run && is_gone(stop.nth)))
                    .filter(|stop| !any_off || is_there(&self.pages_of(self.flow.rows.on_run(stop.run)), stop.nth));
                or_drawn(further(stops.map(|stop| stop.run == run && alike(stop.nth)).collect()), of)
            }
            (Some(of), None) => or_drawn(GoesOn::Not, of),
            (None, _) => {
                let later = pages.ahead(nth).filter(|&nth| !is_gone(nth) && is_there(pages, nth));
                further(later.map(alike).collect())
            }
        }
    }

    /// What the text in a box gives room for, of the other boxes on the page as they stand there: what lies in front of
    /// it. What lies behind it the text stands on. `noted` where the notes are to have a box though they are not in it yet.
    pub(super) fn in_its_way(&self, sheet: &Sheet, boxes: &[PageBox], n: usize, noted: bool) -> Vec<Outline> {
        let there = |(m, (of, b)): &(usize, (&SheetBox, &PageBox))| {
            *m > n
                && of.of.away.is_some()
                && of.of.by == By::Page
                && match &of.of.carries {
                    // What waits to be given something is no more than a frame in the window.
                    _ if of.of.carries.waits().is_some() => false,
                    _ if of.stays() => true,
                    Carries::Notes if noted => true,
                    // One that shows nothing yet, or that no text gives room for.
                    _ if matches!(b.holds, Holds::Same(_)) => false,
                    _ => !matches!(&b.holds, Holds::Carried(pieces) if pieces.is_empty()),
                }
        };
        let all = sheet.boxes.iter().zip(boxes).enumerate().filter(there);
        all.flat_map(|(_, (of, b))| self.outlines(&of.of, b, of.of.away.unwrap_or_default())).collect()
    }

    /// A box with what it carries. Where there is too little room, the rest
    /// goes on in a box after it, where one comes; and where there
    /// will be none, it is made as much smaller as the box lets it be, and
    /// what has no room even so stands in this all the same, past its end, and
    /// the box says so. It may be left empty where what it carries can `pass` it.
    pub(super) fn carried(
        &self,
        sheet: &Sheet,
        there: &SheetBox,
        loads: &[Rest],
        Pouring { on: goes_on, pass, lines, apart }: Pouring,
        away: &[Outline],
    ) -> (PageBox, Vec<Rest>) {
        let of = &there.of;
        let (page, at_left) = (&sheet.page, sheet.left);
        let pad = pad_with(of, apart);
        let placed = |high: f64| of.place(page, at_left, Some(high + pad.top + pad.foot));
        // The lines of a text in a shape go along that; an image that the box shows is cut to it.
        let pictures = || loads.iter().filter_map(|rest| self.flow.left_of(rest)).any(|item| self.is_picture(item));
        let in_shape = !of.shape.is_square() && !pictures();
        // A table in it may be divided within a row, which is to have room where it goes on.
        let has_tables = || loads.iter().filter_map(|rest| self.flow.left_of(rest)).any(|item| self.has_tables(item));
        let narrowest = if has_tables() { self.narrowest(&of.carries) } else { f64::INFINITY };
        // Put into a room at a size: into one that is larger by as much, with what is in its way, and then made smaller.
        let put = |room: &Rect, away: &[Outline], (pass, scale): (bool, f64)| {
            let corner = (room.x, room.y);
            let larger: Vec<Outline>;
            let (room, away) = if scale == 1.0 {
                (*room, away)
            } else {
                larger = away.iter().map(|o| o.times(1.0 / scale, corner)).collect();
                (room.times(1.0 / scale, corner), &larger[..])
            };
            let mut out = Loaded::default();
            let mut loads: VecDeque<Rest> = loads.iter().cloned().collect();
            let mut n = 0;
            while let Some(load) = loads.pop_front() {
                let load = self.flow.without_a_break(load);
                let Some(item) = self.flow.left_of(&load) else { continue };
                let apart = match out.pieces.last().and_then(|p| p.filled.last) {
                    Some(last) => self.flow.between(Of::Item(last), Of::Item(item)).max(self.text.line / 2.0),
                    None => 0.0,
                };
                let left = Rect { y: room.y + out.down + apart, height: room.height - out.down - apart, ..room };
                if n > 0 && left.height < self.text.line {
                    out.rest.push(load);
                    out.rest.extend(loads);
                    break;
                }
                let alone = Into::alone(left, of, self.text);
                let goal = self.limit_of(item);
                // Of a text of its own the notes go to the box for notes, where the page has one.
                let later = self.notes_apart.get() && self.flow.goes_on(item);
                let before = lines.map(|lines| lines + out.pieces.iter().map(|p| p.filled.lines).sum::<usize>());
                // In a shape it is tried how far down it can stand, and how high that must be: so its notes stand at
                // the foot of the room itself, and not where a line of the text would.
                let (pass, tight) = (pass || n > 0, in_shape);
                let into = Into { pass, away, narrowest, goal, later, tight, lines: before, ..alone };
                let mut poured = self.load(sheet, item, &load, into);
                if later && let Some(owed) = poured.next.owed.take() {
                    match &mut out.owed {
                        Some(all) => all.notes.extend(owed.notes),
                        none => *none = Some(owed),
                    }
                }
                n += 1;
                out.down += apart + poured.height;
                out.lines.extend(poured.lines);
                out.pieces.extend(poured.pieces);
                let left = Rest { page: poured.next.begins >= Begins::Page, ..poured.next.rest() };
                if self.flow.left_of(&left).is_some() {
                    // A page or a column that ends here ends nothing where there is no other for the text to go on in.
                    if goes_on == GoesOn::Not && poured.next.begins > Begins::Text && left.at != load.at {
                        loads.push_front(Rest { page: false, ..left });
                        continue;
                    }
                    out.rest.push(left);
                    out.rest.extend(loads);
                    break;
                }
            }
            if scale != 1.0 {
                out.pieces = out.pieces.into_iter().map(|piece| piece.times(scale, corner)).collect();
                out.lines.iter_mut().for_each(|line| *line = line.times(scale, corner));
                out.down *= scale;
            }
            out
        };
        // Where the box stands when what is in it goes so far down, and where that stands in it.
        let at = |down: f64| {
            let whole = placed(down);
            let inner = whole.less(&pad);
            let by = (inner.height - down).max(0.0) * of.stands.part();
            (whole, Rect { y: inner.y + by, height: inner.height - by, ..inner })
        };
        let room = of.place(page, at_left, None).less(&pad);
        let most =
            if of.is_high() { Some(room.height) } else { of.highest(page).map(|most| most - pad.top - pad.foot) };
        // What stands in the shape of a box, from so far down in it, with what is outside that in its way.
        let within = |(whole, away): (&Rect, &[Outline]), over: f64, most: f64, how: (bool, f64)| {
            let inner = whole.less(&pad);
            put(&Rect { y: inner.y + over, height: most - over, ..inner }, away, how)
        };
        let all_in =
            |out: &Loaded, most: f64| (out.rest.is_empty() || self.waits(&out.rest)) && out.down <= most + 0.01;
        let fill = |most: f64, how: (bool, f64)| {
            if in_shape && of.is_high() {
                let whole = of.place(page, at_left, None);
                return (within((&whole, &self.with_outside(away, of, &whole)), 0.0, most, how), whole);
            }
            let mut out = put(&Rect { height: most, ..room }, &[], how);
            if in_shape {
                return as_high(out.down, most, |high| {
                    let whole = placed(high);
                    let out = within((&whole, &self.with_outside(away, of, &whole)), 0.0, high, how);
                    let fits = all_in(&out, high);
                    ((out, whole), fits)
                });
            }
            let (whole, inner) = at(out.down);
            // It is known how high it is when nothing is in its way, and so what is.
            if !away.iter().any(|o| o.meets(&whole.less(&pad))) {
                let by = inner.y - room.y;
                out.pieces.iter_mut().for_each(|piece| piece.move_down(by));
                out.lines.iter_mut().for_each(|line| line.y += by);
                return (out, whole);
            }
            let mut down = out.down;
            for again in 0..AGAIN_HIGH {
                let (whole, inner) = at(down);
                // What is moved down in a box so high has the less of it.
                let left = if of.is_high() { most - (inner.y - whole.y - pad.top) } else { most };
                out = put(&Rect { height: left, ..inner }, away, how);
                let stands = at(out.down);
                if (stands.1.y - inner.y).abs() < 0.5 || again + 1 == AGAIN_HIGH {
                    let whole = if out.down < down && again > SETTLING { whole } else { stands.0 };
                    return (out, whole);
                }
                // Where it does not come to rest it is as high as it ever was.
                down = if again < SETTLING { out.down } else { out.down.max(down) };
            }
            unreachable!("the last of them is taken")
        };
        // How high a picture is follows from how wide its box is, where nobody says how high that is to be: it comes to
        // the same however much larger a room it is put into.
        let free = !of.is_high() && pictures();
        let later = goes_on != GoesOn::Not;
        // A text that has gone on from a page like this is as large here as it was there.
        let begins = |rest: &Rest| rest.at.at == 0 && self.flow.rows.before(rest.at.item).is_none();
        let may = match goes_on {
            GoesOn::Not => !free,
            GoesOn::Alike => !free && loads.iter().all(begins),
            GoesOn::There => false,
        };
        let shrink = if may { of.shrink } else { 1.0 };
        let most = most.unwrap_or(ANY);
        let at_least = |shrink: f64| {
            fitted(shrink, |scale| {
                let made = fill(most, (pass && scale == 1.0, scale));
                // Of what is not to be made smaller it is the same whether it fits.
                let fits = shrink >= 1.0 || self.has_room(&made.0, most);
                (made, fits)
            })
        };
        let mut found = at_least(shrink);
        if later && !found.fits {
            // It goes on where it would if nothing were said, as large as it is.
            found = at_least(1.0);
        }
        let Fitted { made: (mut out, mut whole), scale, fits } = found;
        if in_shape && all_in(&out, whole.less(&pad).height) {
            // It begins further down, where it is to stand in the middle or at the foot.
            let inner = whole.less(&pad);
            let free = |out: &Loaded, over: f64| {
                (self.top_of(&out.pieces) - inner.y, inner.foot() - inner.y - over - out.down)
            };
            let (rest, wide) = (out.rest.clone(), too_wide(&out.pieces));
            let (first, around) = (free(&out, 0.0), self.with_outside(away, of, &whole));
            out = stood(of.stands, (out, first), |over| {
                let now = within((&whole, &around), over, inner.height, (pass && scale == 1.0, scale));
                let has_room = now.rest == rest && all_in(&now, inner.height - over) && too_wide(&now.pieces) <= wide;
                let free = free(&now, over);
                has_room.then_some((now, free))
            });
        }
        let waits = self.waits(&out.rest);
        let mut left = Left::default();
        // Where nothing of it has room, as in a box whose words are kept off the edge it lies at, nothing may be counted.
        let dropped = !out.rest.is_empty() && !later && !waits;
        if dropped {
            // What has no room is not printed, nor does it go on anywhere: it is counted as all of it would be set.
            let (all, _) = fill(ANY, (false, scale));
            left = Left::of(&all.pieces).less(Left::of(&out.pieces));
            out.rest.clear();
        }
        // No higher than it may be, and what stands past its foot, as a picture higher than that, is left out whole:
        // where nothing of it goes on, for where something does, that begins after what is in this box.
        if out.rest.is_empty() {
            if most < ANY && out.down > most + 0.01 && !in_shape {
                whole = at(most).0;
            }
            left = left.and(cut(&mut out.pieces, whole.less(&pad).foot()));
        }
        let over = dropped || left != Left::default() || !fits;
        match out.owed.take() {
            Some(owed) => _ = self.owed_by.borrow_mut().insert(self.filling.get(), owed),
            None => _ = self.owed_by.borrow_mut().remove(&self.filling.get()),
        }
        (PageBox { lines: out.lines, over, left, ..there.holding(whole, Holds::Carried(out.pieces)) }, out.rest)
    }

    /// The same with the lines that the box prints where its text comes from another page, or goes on on one: that is
    /// known when it is filled, and it is then filled again with so much less room. Another box on the page may be `here`
    /// for what has no room.
    fn carried_onward(
        &self,
        sheet: &Sheet,
        there: &SheetBox,
        loads: &[Rest],
        how: Pouring,
        away: &[Outline],
        here: bool,
    ) -> (PageBox, Vec<Rest>) {
        let [foot, top] = &there.onward;
        let of = &there.of;
        let first = of.place(&sheet.page, sheet.left, None);
        // How much of the room of the text such lines take at its top and its foot, in a box that stands so.
        let takes = |lines: [Option<&onward::Words>; 2], whole: &Rect| {
            [0, 1].map(|n| lines[n].map_or(0.0, |words| self.line_in(of, whole, words, n == 1).1))
        };
        let high = first.less(&of.pad()).height;
        let has_line_beside = |lines: [Option<&onward::Words>; 2]| self.has_line_beside(high, &takes(lines, &first));
        let fill = |lines: [Option<&onward::Words>; 2]| {
            let mut apart = takes(lines, &first);
            let mut out = self.carried(sheet, there, loads, Pouring { apart, ..how }, away);
            // In a shape that is as high as its text they stand where that has room for them, and take the more of it.
            for _ in 0..AGAIN {
                let now = takes(lines, &out.0.room);
                if of.shape.is_square() || (0..2).all(|n| now[n] <= apart[n] + 0.01) {
                    break;
                }
                apart = now;
                out = self.carried(sheet, there, loads, Pouring { apart, ..how }, away);
            }
            out
        };
        let comes = loads.first().is_some_and(|rest| !how.pass && self.flow.goes_on_from(&rest.at));
        let top = top.as_ref().filter(|top| comes && has_line_beside([Some(top), None]));
        let usual = match top {
            Some(_) => fill([top, None]),
            None => self.carried(sheet, there, loads, how, away),
        };
        let goes_on = usual.1.first().is_some_and(|rest| (!here || rest.page) && self.flow.goes_on_from(&rest.at));
        let foot = foot.as_ref().filter(|foot| goes_on && has_line_beside([top, Some(foot)]));
        let (mut out, rest) = match foot {
            Some(_) => fill([top, foot]),
            None => usual,
        };
        let room = out.room;
        out.onward.extend(foot.map(|words| self.line_in(of, &room, words, true).0));
        out.onward.extend(top.map(|words| self.line_in(of, &room, words, false).0));
        (out, rest)
    }

    /// A line of the text has room beside the lines that a box prints, which take so much of its room. Where it has not
    /// they are not printed: the text comes first.
    fn has_line_beside(&self, high: f64, taken: &[f64]) -> bool {
        high - taken.iter().sum::<f64>() >= self.text.first + self.text.deep
    }

    /// All that a box carries has room in it, where it may be so high, and no word is wider than its line.
    fn has_room(&self, there: &Loaded, most: f64) -> bool {
        let too_full = |put: &Put| matches!(&put.what, Stands::Line(line) if line.too_wide());
        let things = || there.pieces.iter().flat_map(|piece| &piece.filled.things);
        (there.rest.is_empty() || self.waits(&there.rest)) && there.down <= most + 0.01 && !things().any(too_full)
    }

    /// What a box had no room for begins where its text is to end on this page, for a place that is tied to stand on
    /// another: it waits, and is no more than the box can hold.
    fn waits(&self, rest: &[Rest]) -> bool {
        let first = rest.first().and_then(|rest| Some((rest, self.flow.left_of(rest)?)));
        first.is_some_and(|(rest, item)| self.limit_of(item).is_some_and(|goal| rest.at.item >= goal.0))
    }

    /// One thing that a box carries, or what is left of it, put into the room that it has there.
    fn load(&self, sheet: &Sheet, item: usize, load: &Rest, into: Into) -> Poured {
        let room = into.room;
        if self.is_picture(item) {
            let filled = self.picture(item, into.of, &room);
            let (next, height) = (filled.next.clone(), filled.height);
            self.look(item, filled.seen);
            let space = Space { width: room.width, height, ..Space::default() };
            let pieces = vec![Piece::new((room.x, room.y), space, filled)];
            return Poured { pieces, next, height, needs: height, lines: Vec::new() };
        }
        let of = |n: usize| self.flow.look(Of::Item(n));
        let text =
            std::iter::successors(Some(item), |&n| self.flow.next(n)).find(|&n| !of(n).with_next).unwrap_or(item);
        self.look(item, text);
        let into = Into { measure: Measure::of(of(item)), text: Measure::of(of(text)), ..into };
        let usual = self.poured(sheet, &into, load.state(), &mut Even::default());
        if usual.needs > usual.height - 0.01 {
            return usual;
        }
        // Its notes stand right under it, and not at the foot of the box. What is in the way there may take more of it.
        let steps = if into.away.is_empty() { 1 } else { TIGHT };
        let tight = (0..steps).map(|step| usual.needs + 0.5 + f64::from(step) * into.measure.line);
        let mut tight = tight.take_while(|height| *height < usual.height).map(|height| {
            let into = Into { room: Rect { height, ..room }, tight: true, ..into };
            self.poured(sheet, &into, load.state(), &mut Even::default())
        });
        tight.find(|tight| tight.next == usual.next).unwrap_or(usual)
    }

    /// What a box carries is a picture, with what is said of it: one that it names, or that is all there is in the
    /// element that it does.
    pub(super) fn is_picture(&self, item: usize) -> bool {
        let is_one = || matches!(self.flow.read.items[item].what, What::Picture(_));
        match self.cargo(item) {
            Some(Cargo::Figure(_)) => is_one(),
            Some(Cargo::Element(_)) => {
                let rows = &self.flow.rows;
                is_one() && rows.before(item).is_none() && rows.after(item).is_none()
            }
            _ => false,
        }
    }

    /// A box shows an image that stands in no text, as a mark at the head of a letter or what lies behind a page.
    pub(super) fn is_mark(&self, carries: &Carries) -> bool {
        let read = &self.flow.read;
        let of = read.carried.iter().position(|of| of.apart && of.cargo.is_named_by(carries));
        of.and_then(|of| self.flow.rows.carried(of)).is_some_and(|item| self.is_picture(item))
    }

    /// A picture in a box, with the notes that are called in what is said of it under that.
    fn picture(&self, item: usize, of: &BoxDesign, room: &Rect) -> Filled {
        let notes = (0..self.flow.calls(item).len()).map(|nth| Called { item, nth, line: None }).collect::<Vec<_>>();
        let notes = (!notes.is_empty()).then(|| {
            let width = room.width.max(1.0);
            let space = Space { width, height: ANY, ..Space::default() };
            self.flow.notes_alone(&Owed { notes, ..Owed::default() }, &space, &self.notes).0
        });
        let under = notes.as_ref().map_or(0.0, |notes| self.notes.before + notes.height);
        let framed = Framed { fit: of.fit, shape: of.shape.clone(), corners: of.corners, ..Framed::default() };
        let high = of.is_high().then_some((room.height - under).max(0.0));
        let wall = |high| Wall {
            width: room.width,
            most: ANY,
            boxed: Some(high),
            framed: framed.clone(),
            part: None,
            only: None,
        };
        let mut hung = self.flow.hung(item, &wall(high));
        let mut height = hung.height;
        // Asked to be so much higher than the image is, or lower, the box has the image fill it all the same: how high
        // that is without is what the box is so much more than (`BoxDesign::place`).
        if let (None, Some(by)) = (high, of.more.get("height")) {
            hung = self.flow.hung(item, &wall(Some((height + by).max(0.0))));
        }
        let mut things = hung.things;
        if let Some(notes) = notes {
            let y = hung.height + self.notes.before;
            things.extend(notes.things.into_iter().map(|put| Put { y: put.y + y, ..put }));
            height += under;
        }
        let next = State { at: self.flow.end(), ..State::default() };
        let (end, needs, last) = (height, height, Some(item));
        Filled { things, next, height, end, needs, seen: item + 1, last, lines: 0, turned: None, places: 0 }
    }

    /// The box for the notes with as many of them as have room, and the rest.
    pub(super) fn notes_in(&self, sheet: &Sheet, there: &SheetBox, owed: &Owed) -> (PageBox, Option<Owed>) {
        let of = &there.of;
        let (page, left) = (&sheet.page, sheet.left);
        let whole = of.place(page, left, None);
        let room = whole.less(&of.pad());
        let first = owed.notes[0];
        let measure = Measure::of(self.flow.look(Of::Note { item: first.item, nth: first.nth }));
        if !of.shape.is_square() {
            let put = |room: &Rect| {
                let space = self.space(sheet, room, &Into::alone(*room, of, measure), &[]);
                self.flow.notes_alone(owed, &space, &self.notes)
            };
            let (whole, room, filled, rest) = self.notes_in_shape(of, (page, left), measure, put);
            let space = self.space(sheet, &room, &Into::alone(room, of, measure), &[]);
            return (there.holding(whole, Holds::Carried(vec![Piece::new((room.x, room.y), space, filled)])), rest);
        }
        let into = Into::alone(room, of, measure);
        let space = self.space(sheet, &room, &into, &[]);
        let (filled, rest) = self.flow.notes_alone(owed, &space, &self.notes);
        let (room, pad) = of.placed(page, left, filled.height);
        let within = room.less(&pad);
        let y = within.y + of.stands.part() * (within.height - filled.height).max(0.0);
        (there.holding(room, Holds::Carried(vec![Piece::new((within.x, y), space, filled)])), rest)
    }

    /// The running text put into the boxes for it, where it goes on here:
    /// its notes at its foot, or left for a box of their own, which may take
    /// room from it. Gives back the state it ends in.
    fn running(
        &self,
        sheet: &Sheet,
        boxes: &mut [PageBox],
        from: &State,
        Flowing { flows, later, noted, goes_on, ends }: Flowing,
        further: &dyn Fn() -> f64,
        even: &mut Even,
    ) -> State {
        let mut state = from.clone();
        let mut first = true;
        let asides = &self.flow.read.asides;
        let counted = asides.notes || asides.lines.is_some();
        let mut lines_before = 0;
        let goal = self.limit(Way::Text);
        let turns = sheet.in_turn(|there| there.of.carries == Carries::Text);
        for (turn, &n) in turns.iter().enumerate() {
            if !flows || (!first && self.has_ended(&state, later)) {
                continue;
            }
            let others = self.in_its_way(sheet, boxes, n, noted);
            let (there, with) = (&sheet.boxes[n], &mut boxes[n]);
            let of = &there.of;
            let in_shape = !of.shape.is_square();
            let away = if in_shape { self.with_outside(&others, of, &with.room) } else { others.clone() };
            let whole = with.room.less(&of.pad());
            // The line that it prints where the text comes from another page.
            let [onward, back] = &there.onward;
            let comes = first && self.flow.goes_on_from(&state.at);
            let line = |words: &onward::Words, foot: bool| self.line_in(of, &with.room, words, foot);
            let back = back.as_ref().filter(|_| comes);
            let back = back.filter(|words| self.has_line_beside(whole.height, &[line(words, false).1]));
            let over = back.map_or(0.0, |words| line(words, false).1);
            let room = Rect { y: whole.y + over, height: whole.height - over, ..whole };
            let lines = counted.then_some(lines_before);
            let pass = !first;
            let further = further();
            let into = Into {
                away: &away,
                sides: [true; 2],
                pass,
                later,
                lines,
                further,
                goal,
                insets: Insets { all: &sheet.insets, width: room.width },
                ..Into::alone(room, of, self.text)
            };
            if !first {
                // Boxes of their own are not brought to one height.
                even.lead = None;
            }
            let from = state.clone();
            let before = even.clone();
            let mut poured = self.poured(sheet, &into, state, even);
            // And that where it goes on on another, for which the text has the less room.
            let goes = turn + 1 == turns.len() && self.flow.goes_on_from(&poured.next.at);
            let onward = onward.as_ref().map(|words| line(words, true));
            let onward = onward.filter(|(_, takes)| goes && self.has_line_beside(room.height, &[*takes]));
            let (mut into, mut room) = (into, room);
            if let Some((_, takes)) = &onward {
                room.height -= takes;
                (into.room, *even) = (room, before);
                poured = self.poured(sheet, &into, from.clone(), even);
            }
            // Where no box comes after this for the text of the element, what has no room is made smaller here.
            let mut left = None;
            let last = turn + 1 == turns.len() && !goes_on;
            if last && (of.shrink < 1.0 || ends) && !self.ends_in(&poured, later) {
                (poured, left) = self.made_smaller(sheet, &into, &from, of.shrink.min(1.0), even);
            }
            // Where the text ends in it, it may stand in the middle of what it has, or at its foot, also where an image
            // waits for another page.
            let by_itself = poured.pieces.iter().any(|piece| piece.filled.turned.is_some());
            let mut stands = with.room;
            let ended = self.ends(&poured.next) && !self.has_other(&poured.next);
            if in_shape && ended && left.is_none() && !by_itself {
                (poured, stands) =
                    self.settled_in_shape(sheet, there, (&into, &others), &from, (with.room, poured, back));
            } else if ended && poured.needs <= poured.height && !by_itself {
                let over = there.of.stands.part() * (room.height - poured.height).max(0.0);
                let lower = |over: f64| Rect { y: room.y + over, height: room.height - over, ..room };
                if over > 0.0 && away.iter().any(|o| o.meets(&lower(over))) {
                    // What is in its way there takes more of the height: so it begins as much further up as it must.
                    let further = |n: u32| over - f64::from(n) * into.measure.line;
                    let tried = (0..TIGHT).map(further).take_while(|over| *over > 0.0).map(|over| {
                        self.poured(sheet, &Into { room: lower(over), ..into }, from.clone(), &mut Even::default())
                    });
                    let mut fits = tried.filter(|again| again.next == poured.next && again.needs <= again.height);
                    if let Some(again) = fits.next() {
                        poured = again;
                    }
                } else {
                    poured.pieces.iter_mut().for_each(|piece| piece.move_down(over));
                    poured.lines.iter_mut().for_each(|line| line.y += over);
                }
            }
            lines_before += poured.pieces.iter().map(|p| p.filled.lines).sum::<usize>();
            (state, with.holds, with.lines) = (poured.next, Holds::Text(poured.pieces), poured.lines);
            (with.over, with.left, with.room) = (left.is_some(), left.unwrap_or_default(), stands);
            let back = back.map(|words| self.line_in(of, &with.room, words, false).0);
            with.onward = onward.map(|(line, _)| line).into_iter().chain(back).collect();
            first = false;
            if by_itself {
                // It has the page, whatever other boxes there are for the text.
                break;
            }
        }
        state
    }

    /// The running text of a box that has a shape, where it ends in it: with the box as high as it must be for that,
    /// where it is no higher than what is in it, and as far down as it is to stand there. `back` is the line at its top,
    /// where the text comes from another page. Gives back where the box stands with it.
    fn settled_in_shape(
        &self,
        sheet: &Sheet,
        there: &SheetBox,
        (into, others): (&Into, &[Outline]),
        from: &State,
        (stands, usual, back): (Rect, Poured, Option<&onward::Words>),
    ) -> (Poured, Rect) {
        let of = &there.of;
        let pad = of.pad();
        let wide = too_wide(&usual.pieces);
        // Where it was made smaller to have room, it is so here.
        let scale = usual.pieces.first().map_or(1.0, Piece::scale);
        let pictures = (scale != 1.0).then_some(into.room.height);
        // How much the line at its top takes of a box that stands so.
        let top = |whole: &Rect| back.map_or(0.0, |words| self.line_in(of, whole, words, false).1);
        // The text in that, from so far down in it: where that is on the page, and whether all of it has room there.
        let put = |whole: &Rect, away: &[Outline], over: f64| {
            let (inner, taken) = (whole.less(&pad), top(whole) + over);
            let room = Rect { y: inner.y + taken, height: (inner.height - taken).max(0.0), ..inner };
            let into = Into { room, away, pictures, ..*into };
            let poured = match scale {
                1.0 => self.poured(sheet, &into, from.clone(), &mut Even::default()),
                _ => self.poured_at(sheet, &into, from, scale, &mut Even::default()),
            };
            let fits = poured.next == usual.next
                && poured.needs <= poured.height + 0.01
                && poured.height <= room.height + 0.01
                && too_wide(&poured.pieces) <= wide;
            (poured, room.y, fits)
        };
        // One that others give room for is known to be so high when they have been filled.
        let is_known = stands.height < of.place(&sheet.page, sheet.left, None).height - 0.5;
        let whole = if of.as_content && !is_known {
            as_high(usual.height, stands.height - pad.top - pad.foot, |high| {
                let whole = self.lower(sheet, there, high + pad.top + pad.foot);
                (whole, put(&whole, &self.with_outside(others, of, &whole), 0.0).2)
            })
        } else {
            stands
        };
        let away = self.with_outside(others, of, &whole);
        let (first, from_top, fits) = put(&whole, &away, 0.0);
        if !fits {
            return (usual, stands);
        }
        let foot = whole.less(&pad).foot();
        let free = |poured: &Poured, y: f64| (self.top_of(&poured.pieces) - from_top, foot - y - poured.height);
        let about = free(&first, from_top);
        let poured = stood(of.stands, (first, about), |over| {
            let (poured, y, fits) = put(&whole, &away, over);
            let free = free(&poured, y);
            fits.then_some((poured, free))
        });
        (poured, whole)
    }

    /// The running text put into a room as if that were as much larger as the text is to be smaller, and drawn so much
    /// smaller.
    fn poured_at(&self, sheet: &Sheet, into: &Into, from: &State, scale: f64, even: &mut Even) -> Poured {
        let corner = (into.room.x, into.room.y);
        let larger: Vec<Outline> = into.away.iter().map(|o| o.times(1.0 / scale, corner)).collect();
        let into = Into { room: into.room.times(1.0 / scale, corner), away: &larger, ..*into };
        let mut poured = self.poured(sheet, &into, from.clone(), even);
        poured.pieces = poured.pieces.into_iter().map(|piece| piece.times(scale, corner)).collect();
        poured.lines.iter_mut().for_each(|line| *line = line.times(scale, corner));
        (poured.height, poured.needs) = (poured.height * scale, poured.needs * scale);
        poured
    }

    /// All of the text that was to stand in a box has room there, and no word is wider than its line. Its notes may stand
    /// in a box of their own (`later`).
    fn ends_in(&self, poured: &Poured, later: bool) -> bool {
        let too_full = |put: &Put| matches!(&put.what, Stands::Line(line) if line.too_wide());
        let things = || poured.pieces.iter().flat_map(|piece| &piece.filled.things);
        self.has_ended(&poured.next, later) && poured.needs <= poured.height + 0.01 && !things().any(too_full)
    }

    /// The running text of a box, made as much smaller as it must be to end in it, and no smaller than `least` of its
    /// size: set in a room as much larger, and what came of that drawn so much smaller. What has no room even so is
    /// left out at the least size, and what that is is said; it is never sent on, and what comes after it begins
    /// where it would have if all had been set.
    fn made_smaller(
        &self,
        sheet: &Sheet,
        into: &Into,
        from: &State,
        least: f64,
        even: &mut Even,
    ) -> (Poured, Option<Left>) {
        let start = even.clone();
        let at = |scale: f64, room: Rect| {
            let into = Into { room, pictures: Some(into.room.height), ..*into };
            let mut even = start.clone();
            (self.poured_at(sheet, &into, from, scale, &mut even), even)
        };
        let found = fitted(least, |scale| {
            let made = at(scale, into.room);
            let fits = self.ends_in(&made.0, into.later);
            (made, fits)
        });
        let ((mut poured, then), fits) = (found.made, found.fits);
        *even = then;
        if fits {
            return (poured, None);
        }
        let (all, _) = at(found.scale, Rect { height: ANY, ..into.room });
        let mut left = Left::of(&all.pieces).less(Left::of(&poured.pieces));
        left = left.and(cut(&mut poured.pieces, into.room.foot()));
        poured.next = all.next;
        (poured, Some(left))
    }

    /// What comes next of the text, where there is more, is to begin on another page. Something of what has come may
    /// still be left: whether the text has ended on the page is asked of [`Maker::has_ended`].
    fn ends(&self, state: &State) -> bool {
        state.begins >= Begins::Page || self.flow.is_done(&state.at)
    }

    /// The text has ended on the page: nothing more of it begins there, and nothing of what has come is left, be it the
    /// other of two texts beside each other, an image that waits or the rest of a note. Its notes are none of what is
    /// left where they stand `later`, in a box of their own.
    fn has_ended(&self, state: &State, later: bool) -> bool {
        self.ends(state) && !self.holds_lines(state) && (later || state.owed.is_none())
    }

    /// What the text gives room for about a box, as that stands on the page.
    fn outlines(&self, of: &BoxDesign, there: &PageBox, away: f64) -> Vec<Outline> {
        let room = &there.room;
        let about = ((room.x + room.width / 2.0, room.y + room.height / 2.0), of.turn);
        let pieces = there.holds.pieces();
        let shows = |put: &Put| matches!(put.what, Stands::Picture { .. }) && self.is_picture(put.of.item());
        let is_picture = pieces.iter().any(|p| p.filled.things.iter().any(shows));
        if is_picture && of.ground.is_none() && of.border.is_none() && !pieces.is_empty() {
            // The shape of the picture itself, and not of the room it is in.
            let of = |p: &Piece| {
                let (corner, scale) = (p.corner(), p.scale());
                let told = |away: f64, about| self.flow.outlines(&p.filled.things, corner, (of.around, away), about);
                if scale == 1.0 {
                    return told(away, about);
                }
                // In the measure of the piece, and from there on the page.
                let middle = Rect { x: about.0.0, y: about.0.1, ..Rect::default() }.times(1.0 / scale, corner);
                let all = told(away / scale, ((middle.x, middle.y), of.turn)).into_iter();
                all.map(|o| o.times(scale, corner)).collect()
            };
            return pieces.iter().flat_map(of).collect();
        }
        let shape = if of.around == Around::Shape { of.shape.clone() } else { Shape::Square };
        let whole = if shape == Shape::Square && of.turn == 0.0 {
            Outline::square(room, away)
        } else {
            // A line is drawn along the middle of itself, within the room.
            let half = if shape.is_open() { there.look.border_width / 2.0 } else { 0.0 };
            let along = room.grown(-half);
            let mut sides = shape.sides(&along);
            if half > 0.0 {
                let (_, marks) = headed(&shape, (along.width, along.height), 2.0 * half, there.heads);
                let by = |(x, y): (f64, f64)| (x + along.x, y + along.y);
                sides.extend(marks.iter().flat_map(Mark::sides).map(|[a, b]| [by(a), by(b)]));
            }
            turned(sides.as_flattened_mut(), about.0, about.1);
            Outline::of(&sides, away + half)
        };
        vec![match of.around {
            Around::Shape => whole,
            Around::Square => Outline::square(&whole.room, 0.0),
            Around::None => Outline::across(&whole.room, 0.0),
        }]
    }

    /// A column without what is at its head or its foot and leaves too little
    /// beside it, and what else is in its way. One that is `noted` has notes
    /// at its foot, which go along no shape and need more room there.
    fn clear(&self, room: Rect, into: &Into, noted: bool) -> (Rect, Vec<Outline>) {
        let least = into.text.least.min(room.width * 0.9);
        let strip = into.text.line * STRIP;
        let low = into.text.line * if noted { FOOT } else { STRIP };
        let mut room = room;
        let there = |o: &&Outline, room: &Rect| {
            let beside = o.room.x + o.room.width <= room.x + 0.01 || o.room.x + 0.01 >= room.x + room.width;
            !beside && room.height > 0.01 && o.room.foot() > room.y + 0.01 && o.room.y + 0.01 < room.foot()
        };
        loop {
            let mut ends = None;
            for o in into.away.iter().filter(|o| there(o, &room) && !o.is_about()) {
                let of = std::slice::from_ref(o);
                let (over, under) = (o.room.y - room.y, room.foot() - o.room.foot());
                let side = free(of, (room.x, room.width), o.room.y.max(room.y), o.room.foot().min(room.foot()));
                if side.1 >= least {
                    continue;
                }
                if under < low && over > under && (o.is_square() || noted) {
                    ends = Some(Rect { height: over.max(0.0), ..room });
                } else if over < strip && o.is_square() {
                    ends = Some(Rect { y: o.room.foot(), height: under.max(0.0), ..room });
                }
            }
            match ends {
                Some(less) => room = less,
                None => break,
            }
        }
        let away = into.away.iter().filter(|o| there(o, &room)).cloned().collect();
        (room, away)
    }

    /// Fills a column round what is in its way; and where notes came to its
    /// foot that have too little room beside something there, once more with
    /// the column ended over that.
    fn round(
        &self,
        sheet: &Sheet,
        room: Rect,
        into: &Into,
        mut fill: impl FnMut(&Rect, Space) -> (Space, Filled),
    ) -> (Rect, Space, Filled) {
        let mut filled = |noted: bool| {
            let (room, away) = self.clear(room, into, noted);
            let (space, filled) = fill(&room, self.space(sheet, &room, into, &away));
            (room, space, filled)
        };
        let usual = filled(false);
        let (_, space, there) = &usual;
        let noted = there.next.owed.is_some() || there.things.iter().any(|p| matches!(p.of, Of::Note { .. }));
        if noted && !space.later && in_a_shape(&space.away) {
            return self.noted_in_shape(sheet, (room, into), usual, &mut fill);
        }
        if space.narrow && noted && !space.later { filled(true) } else { usual }
    }

    /// The same in a shape, where notes came to the foot of the column: they have one room there, as wide as is free at
    /// their height, and the column ends with them. Where more of them come in it so, it is filled again for those.
    fn noted_in_shape(
        &self,
        sheet: &Sheet,
        (room, into): (Rect, &Into),
        usual: (Rect, Space, Filled),
        fill: &mut dyn FnMut(&Rect, Space) -> (Space, Filled),
    ) -> (Rect, Space, Filled) {
        let (room, away) = self.clear(room, into, false);
        let whole = self.space(sheet, &room, into, &away);
        let mut out = usual;
        let mut known: Vec<Called> = Vec::new();
        for _ in 0..AGAIN {
            let owed = notes_of(&out.2);
            let is_known = |note: &Called| known.iter().any(|there| (there.item, there.nth) == (note.item, note.nth));
            if owed.notes.iter().all(is_known) {
                break;
            }
            let Some((up, notes)) = self.flow.notes_within(&owed, &whole, &self.notes, into.measure.least) else {
                break;
            };
            let room = Rect { height: whole.foot + whole.deep - up, ..room };
            let space = Space { notes: Some(notes), narrow: false, ..self.space(sheet, &room, into, &away) };
            let (space, filled) = fill(&room, space);
            (out, known) = ((room, space, filled), owed.notes);
        }
        out
    }

    /// A room for lines, with the lines of the page's grid in it, and what is in their way.
    fn space(&self, sheet: &Sheet, room: &Rect, into: &Into, away: &[Outline]) -> Space {
        let Measure { first, deep, line, least } = into.measure;
        let line = sheet.page.grid.unwrap_or(line).max(1.0);
        // The first line of the grid is where the first line of the text stands.
        let grid = sheet.page.grid.map(|step| {
            let from = sheet.page.top + self.text.first - room.y;
            (from + ((first - from) / step - 0.001).ceil() * step, step)
        });
        let first = grid.map_or(first, |g| g.0);
        let full = first + ((room.height - deep - first + 0.01) / line).floor().max(0.0) * line;
        let away: Vec<Outline> = away.iter().map(|o| o.moved(-room.x, -room.y)).collect();
        // Notes stand beside what reaches down to them, and under all else.
        let foot = room.height - FOOT * line;
        let others = away.iter().filter(|o| !o.is_about());
        let (beside, over): (Vec<&Outline>, Vec<&Outline>) = others.partition(|o| o.room.foot() > foot);
        let notes = (!beside.is_empty()).then(|| {
            let top = beside.iter().map(|o| o.room.y).fold(foot, f64::min);
            free(&away, (0.0, room.width), top.max(room.height - 2.0 * FOOT * line), room.height)
        });
        let margins = [room.x, sheet.page.width - room.x - room.width];
        let narrow = notes.is_some_and(|n| n.1 < least.min(room.width * 0.9));
        Space {
            notes: notes.filter(|n| !narrow && n.1 < room.width - 0.01),
            narrow,
            notes_under: over.iter().map(|o| o.room.foot()).fold(0.0, f64::max),
            margins: [0, 1].map(|n| if into.sides[n] { margins[n].max(0.0) } else { 0.0 }),
            away: away.into(),
            insets: into.insets(room),
            whole: into.whole,
            further: into.further,
            passing: into.passing,
            width: room.width.max(1.0),
            height: room.height,
            limit: room.height,
            grid,
            gap: into.of.gap,
            line,
            foot: if into.tight { room.height - deep } else { full },
            deep,
            goal: into.goal,
            pass: into.pass,
            later: into.later,
            lines: into.lines,
            pictures: into.pictures,
            ..Space::default()
        }
    }

    /// Fills a column, and remembers what was looked at.
    fn fill(&self, from: &State, space: &Space) -> Filled {
        let filled = self.flow.fill(from, space, &self.notes);
        for at in [Some(&from.at), from.beside.as_ref()].into_iter().flatten().filter(|at| !self.flow.is_done(at)) {
            self.look(self.flow.decides(at), filled.seen.max(at.item));
        }
        if let Some(owed) = &from.owed {
            owed.notes.iter().for_each(|n| self.look(n.item, n.item));
        }
        from.put_off.iter().for_each(|at| self.look(at.item, at.item));
        filled
    }

    /// Fills a column that may go to the foot of its room, as high as those
    /// before it where the text goes on from one to another.
    fn column(&self, from: &State, space: &Space, even: &mut Even) -> (Space, Filled) {
        let line = self.text.line;
        let usual = even.less as f64 * line;
        let (height, foot) = even.lead.map_or((usual, usual), |lead| (lead.height, lead.foot));
        let room = space.height;
        let mut shorter = Space {
            height: (room - height).max(1.0),
            limit: (room - height).max(1.0),
            foot: space.foot - foot,
            ..space.clone()
        };
        let mut filled = self.fill(from, &shorter);
        // A text that ends where it is to wait for another is no shorter than those beside it for that.
        let waits = space.goal.is_some_and(|goal| filled.next.at.item >= goal.0);
        let goes_on = filled.next.begins == Begins::Text && !self.flow.is_done(&filled.next.at) && !waits;
        if goes_on {
            let mut short = room - filled.height;
            let to = even.lead.map(|lead| lead.short).or(even.first).filter(|_| even.grows);
            if let Some(grown) = to.and_then(|to| self.grown(from, &shorter, &filled, short - to)) {
                (shorter, filled) = grown;
                short = room - filled.height;
            }
            match even.lead {
                Some(lead) => {
                    even.apart = even.apart.max((lead.short - short).abs());
                    even.least = even.least.min(short);
                }
                None => {
                    // One that is shorter than that is so for another reason, and the others need not be.
                    let height = short.min(SHORTER * line);
                    let foot = space.foot - (room - height - space.deep);
                    even.lead = Some(Lead { height, foot, short });
                }
            }
        }
        (shorter, filled)
    }

    /// The same column, going so much further down by more room about its headings, and about its images, tables and
    /// equations: as much in each place, and half a line at the most. None where that is not enough, where its lines
    /// stand on the grid of the page, or where it would not end at the same place.
    fn grown(&self, from: &State, space: &Space, filled: &Filled, by: f64) -> Option<(Space, Filled)> {
        let each = by / filled.places as f64;
        let on_grid = |put: &Put| matches!(put.what, Stands::Line(_)) && self.flow.look(put.of).grid;
        if by <= SEEN || filled.places == 0 || each > self.text.line / 2.0 + 0.01 {
            return None;
        }
        if space.grid.is_some() && filled.things.iter().any(on_grid) {
            return None;
        }
        let space = Space { grows: each, ..space.clone() };
        let again = self.fill(from, &space);
        (again.next == filled.next && (again.height - filled.height - by).abs() < SEEN / 2.0).then_some((space, again))
    }

    /// Puts text into a room, in as many columns as are said.
    fn poured(&self, sheet: &Sheet, into: &Into, from: State, even: &mut Even) -> Poured {
        if into.of.columns <= 1 {
            let before = even.clone();
            let mut put = |tables: Option<f64>| {
                self.round(sheet, into.room, into, |_, space| {
                    *even = before.clone();
                    self.column(&from, &Space { tables, ..space }, even)
                })
            };
            let mut usual = put(None);
            if self.leaves_a_row(&usual.2.next, into.narrowest, into.of.gap) {
                usual = put(Some(into.narrowest));
            }
            let (room, space, filled) = usual;
            let height = room.y - into.room.y + filled.height;
            let needs = room.y - into.room.y + filled.needs;
            let next = filled.next.clone();
            return Poured {
                pieces: vec![Piece::new((room.x, room.y), space, filled)],
                next,
                height,
                needs,
                lines: vec![],
            };
        }
        let (room, _) = self.clear(into.room, into, false);
        let mut out = Poured { next: from, ..Poured::default() };
        // How far down the bands go, and the last thing over the one that comes.
        let mut down = 0.0;
        let mut over: Option<usize> = None;
        // The band over all columns that came last with nothing under it yet, and the state before it.
        let mut before: Option<(usize, State)> = None;
        // The band in columns that came last, whose notes are to stand under what comes after it.
        let mut owing: Option<(usize, Rect, State, bool)> = None;
        // What waits was found to have no room on the rest of the page.
        let mut passed_by = false;
        // A picture over all columns that comes is put off, and the band in columns before it, with how all was then.
        let mut passing = false;
        let mut last: Option<Then> = None;
        // The same of what goes over all columns, with nothing under it yet.
        let mut last_over: Option<Then> = None;
        let before_all = into.lines;
        loop {
            let under = over.is_some();
            let state = out.next.clone();
            // The bands over this one are counted before it.
            let here: usize = out.pieces.iter().map(|p| p.filled.lines).sum();
            let into = &Into { lines: before_all.map(|lines| lines + here), whole: room.height, passing, ..*into };
            let waits = state.put_off.first().map(|at| at.item);
            let all = self.flow.is_done(&state.at) && self.has_ended(&state, false);
            if all || (under && self.has_ended(&state, into.later)) {
                break;
            }
            let late = waits.filter(|_| !passed_by);
            // What is left of what has come is before what comes next, and has the page to itself where that is to begin
            // another: nothing of the row comes where only notes are left.
            let beside = state.beside.filter(|_| self.has_other(&state)).map(|at| at.item);
            let is_next = !self.flow.is_done(&state.at) && !(self.ends(&state) && self.holds_text(&state));
            let item = late.or(beside).or(is_next.then_some(state.at.item));
            let apart = over.zip(item).map_or(0.0, |(a, b)| self.flow.between(Of::Item(a), Of::Item(b)));
            let rest = Rect { y: room.y + down + apart, height: room.height - down - apart, ..room };
            // Notes that wait are to have room under a picture over all columns, or it waits for the next page, as one in
            // a column does.
            let gives_way = |over: Option<usize>| {
                let may_wait = over.and_then(|item| self.flow.standing(item)).is_some_and(|stands| stands.put_off);
                may_wait && !passing && !into.later && state.owed.is_some() && waits.is_none() && state.at.at == 0
            };
            if under && rest.height < into.text.line {
                let Some(then) = last_over.take().filter(|_| gives_way(over)) else { break };
                then.back((&mut out, even, &mut down), (&mut over, &mut before));
                (passing, owing) = (true, None);
                continue;
            }
            if item.is_some_and(|item| self.flow.is_across(item)) {
                let (rest, away) = self.clear(rest, into, false);
                let usual = self.space(sheet, &rest, into, &away);
                // What stands sideways has nothing under it that its notes might go to the foot of.
                let sideways = !under && item.is_some_and(|item| self.flow.is_sideways(item));
                let (later, pass) = (into.later || !sideways, under || into.pass);
                let space = Space { across: Some(true), under, later, pass, ..usual };
                let filled = self.fill(&state, &space);

                if filled.last.is_none() {
                    if filled.next.rest() == state.rest() {
                        // Under a part of a table that goes on in the next box stands nothing.
                        if late.is_none() || state.put_off.first().is_some_and(|at| at.at > 0) {
                            break;
                        }
                        passed_by = true;
                        continue;
                    }
                    // A picture over all columns that had no room: the text goes on as if it were not there, also in
                    // the columns over it, which ended for it.
                    let put_off = filled.next.put_off.len() > state.put_off.len();
                    passed_by |= put_off;
                    match last.take().filter(|_| put_off && !passing) {
                        Some(then) => {
                            then.back((&mut out, even, &mut down), (&mut over, &mut before));
                            (passing, owing) = (true, None);
                        }
                        None => out.next = filled.next,
                    }
                    continue;
                }
                (before, last_over) = (Some((out.pieces.len(), state)), last.take());
                (over, out.next) = (filled.last, filled.next.clone());
                down = rest.y - room.y + filled.end;
                let by_itself = filled.turned.is_some();
                out.pieces.push(Piece::new((rest.x, rest.y), space, filled));
                if by_itself {
                    break;
                }
                continue;
            }
            let then = Then { out: out.clone(), even: even.clone(), down, over, before: before.clone() };
            let mut band = self.columns(sheet, into, &rest, &state, (None, under, into.later), even);

            let across = self.comes_across(&band.next);
            if (across || self.ends(&band.next)) && (across || into.of.even) {
                band = self.balanced(sheet, into, &rest, &state, (under, across || into.later), band);
            }
            if across && !passing && self.leaves_a_hole(into, &band) {
                // What comes over all columns would leave one of them all but empty over it: it waits,
                // and the text goes on before it.
                *even = then.even;
                passing = true;
                continue;
            }
            if !passed_by && waits.is_some() && band.next.rest() == state.rest() && self.comes_across(&state) {
                // A picture that waits has no room in the columns here either: what is over them all goes on before it.
                passed_by = true;
                continue;
            }
            // None of the notes that waited came to stand under it.
            let first = |state: &State| state.owed.as_ref().map(|owed| (owed.notes[0], owed.at));
            let is_waiting = !across && first(&state).is_some() && first(&state) == first(&band.next);
            if let Some(then) = last_over.take().filter(|_| is_waiting && gives_way(over)) {
                then.back((&mut out, even, &mut down), (&mut over, &mut before));
                (passing, owing) = (true, None);
                continue;
            }
            if band.pieces.iter().all(|p| p.filled.last.is_none()) && before.is_some() {
                // Under what goes over all columns has nothing room but notes, which stand there where that stays.
                let has_notes = band.pieces.iter().any(|p| !p.filled.things.is_empty());
                let is_parted = !self.ends(&state) && over.is_some_and(|n| self.flow.look(Of::Item(n)).with_next);
                if has_notes && !is_parted {
                    out.next = band.next;
                    out.lines.extend(band.lines);
                    out.pieces.extend(band.pieces);
                }
                break;
            }
            (before, last) = (None, Some(then));
            let deep = band.pieces.iter().map(|p| p.filled.end).fold(0.0, f64::max);
            over = band.pieces.iter().rev().find_map(|p| p.filled.last).or(over);
            owing = across.then_some((out.pieces.len(), rest, state, under));
            down = rest.y - room.y + deep;
            out.next = band.next;
            out.lines.extend(band.lines);
            out.pieces.extend(band.pieces);
            if !across {
                break;
            }
        }
        // What goes over all columns is not parted from what it is over.
        if let Some((pieces, state)) = before.filter(|_| !self.ends(&out.next)) {
            let parted = out.pieces.last().and_then(|p| p.filled.last);
            let parted = parted.is_some_and(|last| self.flow.look(Of::Item(last)).with_next);
            if parted && (pieces > 0 || into.pass) {
                out.pieces.truncate(pieces);
                out.next = state;
            }
        }
        // Where nothing came after a band in columns, its notes stand under it.
        if let Some((pieces, rest, state, under)) =
            owing.filter(|o| !into.later && o.0 < out.pieces.len() && out.next.owed.is_some())
            && out.pieces[pieces..].iter().all(|p| p.space.across == Some(false))
        {
            let usual = self.columns(sheet, into, &rest, &state, (None, under, false), &mut Even::default());
            let band = self.balanced(sheet, into, &rest, &state, (under, false), usual);
            out.pieces.truncate(pieces);
            out.next = band.next;
            out.pieces.extend(band.pieces);
        }
        out.height = out.pieces.iter().map(|p| p.foot() - room.y).fold(0.0, f64::max);
        out.needs = out.height;
        out
    }

    /// Columns that end for something over all of them, which may wait, are
    /// so unlike each other that there is a hole over it, as beside a high
    /// picture; and there is text after it that could stand there.
    fn leaves_a_hole(&self, into: &Into, band: &Poured) -> bool {
        let item = band.next.at.item;
        let flow = self.flow;
        let may_wait = flow.standing(item).is_some_and(|s| s.put_off);
        let goes_on = |n: usize| !flow.is_hung(n) && flow.is_set(n) && !flow.begins_page(n);
        if !may_wait || !flow.next(item).is_some_and(goes_on) {
            return false;
        }
        let ends = band.pieces.iter().map(|piece| piece.on_page((0.0, piece.filled.end)).1 - into.room.y);
        let (least, most) = ends.fold((f64::INFINITY, 0.0), |a: (f64, f64), end| (a.0.min(end), a.1.max(end)));
        let least = if band.pieces.len() < into.of.columns_in(into.room.width).len() { 0.0 } else { least };
        most - least > into.measure.line * HOLE
    }

    /// What comes next goes over all columns, and not the other of two texts, which goes on in them.
    fn comes_across(&self, next: &State) -> bool {
        let comes = !self.ends(next) && next.begins == Begins::Text && next.at.at == 0 && !self.has_other(next);
        comes && self.flow.is_across(next.at.item)
    }

    /// Fills columns one after another, no further down than is said where
    /// something is: how far, whether text stands over them, and whether
    /// their notes are to stand in what comes after them.
    fn columns(
        &self,
        sheet: &Sheet,
        into: &Into,
        rest: &Rect,
        from: &State,
        (limit, under, later): (Option<f64>, bool, bool),
        even: &mut Even,
    ) -> Poured {
        let all = into.of.columns_in(rest.width);
        let count = all.len();
        let narrowest = all.iter().map(|column| column.1).fold(into.narrowest, f64::min);
        let mut out = Poured { next: from.clone(), ..Poured::default() };
        let mut lines = into.lines;
        for (n, &(x, width)) in all.iter().enumerate() {
            let room = Rect { x: rest.x + x, width, ..*rest };
            let into = &Into { sides: [into.sides[0] && n == 0, into.sides[1] && n + 1 == count], ..*into };
            let pass = into.pass || under || n + 1 < count;
            if limit.is_none() && !into.of.even {
                even.lead = None;
            }
            let before = even.clone();
            let mut put = |tables: Option<f64>| {
                self.round(sheet, room, into, |room, usual| {
                    let space = Space { across: Some(false), under, later, pass, lines, tables, ..usual };
                    let Some(limit) = limit else {
                        *even = before.clone();
                        return self.column(&out.next, &space, even);
                    };
                    // They end at one height on the page, also where one begins further down than the others, under what
                    // stands over it; and that has nothing where it begins under where they end.
                    let limit = limit - (room.y - rest.y);
                    let space = Space { limit: limit.clamp(0.0, space.height), pass: pass || limit <= 0.0, ..space };
                    let filled = self.fill(&out.next, &space);
                    (space, filled)
                })
            };
            let mut usual = put(None);
            // A row that goes on in a column where there is less room would stand past its side.
            if self.leaves_a_row(&usual.2.next, narrowest, into.of.gap) {
                usual = put(Some(narrowest));
            }
            let (room, space, filled) = usual;
            lines = lines.map(|before| before + filled.lines);
            out.next = filled.next.clone();
            out.height = out.height.max(room.y - rest.y + filled.height);
            out.pieces.push(Piece::new((room.x, room.y), space, filled));
            let next = &out.next;
            // A page that begins after a break has not ended in a column that passed on what came first: it goes on
            // to the next column, which may not.
            let done = self.has_ended(next, false) && (self.flow.is_done(&next.at) || next != from);
            if done || self.comes_across(next) {
                break;
            }
        }
        let thick = into.of.gap_line;
        if thick > 0.0 {
            let foot = out.pieces.iter().map(Piece::foot).fold(rest.y, f64::max);
            for (two, there) in all.windows(2).zip(out.pieces.windows(2)) {
                let (left, right) = (rest.x + two[0].0 + two[0].1, rest.x + two[1].0);
                let x = right - (into.of.gap + thick) / 2.0;
                // From where the text of the higher of the two begins, and not through what stands over them both.
                let top = f64::min(there[0].corner().1, there[1].corner().1).min(foot);
                let parts = parted(into.away, (left - ACROSS, right + ACROSS), top, foot);
                // What is left of it no higher than a line of the text is none.
                let is_part = |&(from, to): &(f64, f64)| to - from > into.text.line || to - from > foot - top - 0.01;
                for (top, foot) in parts.into_iter().filter(is_part) {
                    out.lines.push(Rect { x, y: top, width: thick, height: foot - top });
                }
            }
        }
        out
    }

    /// How wide the narrowest column is of all boxes that carry the same as one.
    fn narrowest(&self, carries: &Carries) -> f64 {
        let known = self.narrowest.borrow().iter().find(|known| known.0 == *carries).map(|known| known.1);
        if let Some(known) = known {
            return known;
        }
        let read = &self.flow.read;
        let mut least = f64::INFINITY;
        for pages in [&read.pages].into_iter().chain(read.elements.iter().filter_map(|of| of.pages.as_ref())) {
            for nth in (0..pages.row.len()).filter(|&nth| pages.has_on(nth, |of| of.carries == *carries)) {
                for left in [false, true] {
                    let sheet = self.sheet(pages, nth, left, None, pages.by);
                    for of in sheet.boxes.iter().map(|there| &there.of).filter(|of| of.carries == *carries) {
                        let whole = of.place(&sheet.page, left, None);
                        let wide = whole.less(&of.pad()).width;
                        least = of.columns_in(wide).iter().map(|column| column.1).fold(least, f64::min);
                    }
                }
            }
        }
        self.narrowest.borrow_mut().push((carries.clone(), least));
        least
    }

    /// Something from a thing on, in its own text, is a table.
    fn has_tables(&self, item: usize) -> bool {
        std::iter::successors(Some(item), |&n| self.flow.rows.after(n)).any(|n| self.flow.grid(n).is_some())
    }

    /// A table was divided within a row, and is wider than the narrowest of the columns that it may go on in.
    fn leaves_a_row(&self, next: &State, narrowest: f64, gap: f64) -> bool {
        next.put_off.iter().chain([&next.at]).chain(&next.beside).any(|at| {
            let paired = self.flow.read.items.get(at.item).is_some_and(|item| item.pair.is_some());
            let room = if paired { half(narrowest, gap) } else { narrowest };
            at.carry.heights > 0 && at.carry.width > room + 0.01
        })
    }

    /// The same text in columns that are no higher than they need to be, as
    /// it ends in them: the least height that holds all of it.
    fn balanced(
        &self,
        sheet: &Sheet,
        into: &Into,
        rest: &Rect,
        from: &State,
        (under, later): (bool, bool),
        usual: Poured,
    ) -> Poured {
        let step = self.text.line / 2.0;
        let columns = into.of.columns_in(rest.width);
        let whole: f64 = columns.iter().map(|column| column.1).sum();
        // What it takes of the page, shared by all of them. Where they are not alike, some of it comes from one that it
        // fits better into: so it is tried from a little less.
        let all: f64 = usual.pieces.iter().zip(&columns).map(|(p, (_, width))| p.filled.end * width).sum();
        let alike = columns.windows(2).all(|two| (two[0].1 - two[1].1).abs() < 0.01);
        let least = all / whole * if alike { 1.0 } else { UNLIKE };
        let mut limit = least.max(into.measure.first + into.measure.deep);
        while limit < rest.height {
            let tried = self.columns(sheet, into, rest, from, (Some(limit), under, later), &mut Even::default());
            let (a, b) = (&tried.next, &usual.next);
            let alike = (a.at, a.begins, a.beside) == (b.at, b.begins, b.beside) && a.put_off == b.put_off;
            if alike && (later || a.owed == b.owed) {
                return tried;
            }
            limit += step;
        }
        if later {
            // As high as they may be, but with their notes in what comes after.
            let limit = Some(rest.height);
            return self.columns(sheet, into, rest, from, (limit, under, later), &mut Even::default());
        }
        usual
    }
}

/// Between the edges of a box and its text, where the lines that it prints itself take so much at its top and its foot.
fn pad_with(of: &BoxDesign, [top, foot]: [f64; 2]) -> Pad {
    if [top, foot] == [0.0; 2] {
        return of.pad();
    }
    let less = BoxDesign {
        inset_top: Some(of.inset_top.unwrap_or(of.inset) + top),
        inset_bottom: Some(of.inset_bottom.unwrap_or(of.inset) + foot),
        ..of.clone()
    };
    less.pad()
}

/// How many lines have a word that is wider than they are.
fn too_wide(pieces: &[Piece]) -> usize {
    let is_too_wide = |put: &&Put| matches!(&put.what, Stands::Line(line) if line.too_wide());
    pieces.iter().flat_map(|piece| &piece.filled.things).filter(is_too_wide).count()
}

/// A box that carries something of an element.
fn is_carrier(of: &BoxDesign) -> bool {
    matches!(of.carries, Carries::Name | Carries::Number)
}

/// Whether a box carries this.
pub(super) fn carries(of: &BoxDesign, cargo: &Cargo) -> bool {
    match cargo {
        Cargo::Name => of.carries == Carries::Name,
        Cargo::Number => of.carries == Carries::Number,
        Cargo::Element(_) | Cargo::Figure(_) => cargo.is_named_by(&of.carries),
    }
}

/// The ids of what the boxes name that are drawn in what is said of one page.
fn drawn_ids<'a>(design: &'a Design, said: &'a Said) -> impl Iterator<Item = String> + 'a {
    boxes_drawn(design, said).filter_map(|of| {
        let carries: Carries = serde_json::from_value(of.get("carries")?.clone()).ok()?;
        carries.given().filter(|id| !id.is_empty()).map(str::to_owned)
    })
}

/// What is said of a page alone that has these letters of those that something is said with, and which boxes are then not
/// on it; and what is so of those boxes after it.
fn said_alone(pins: &[Pin], here: &[usize], from: &State) -> (Said, Said, Vec<ShownHere>) {
    let mut alone = Said::new();
    // Of two that have come to one page, as where it holds more than it did, the first on it wins.
    here.iter().rev().for_each(|&n| lay_alone(&mut alone, &pins[n].said));
    let mut shown = from.shown.clone();
    let mut is_on: Vec<bool> = shown.iter().map(|of| of.is).collect();
    for (name, mark) in here.iter().filter_map(|&n| pins[n].here.as_ref()) {
        if let Some(n) = shown.iter().position(|of| of.name == *name) {
            is_on[n] = shown[n].come(*mark);
        }
    }
    let off = shown.iter().zip(is_on).filter(|(_, is_on)| !is_on).map(|(of, _)| (of.name.to_string(), Value::Null));
    let off: Said = off.collect();
    let hidden = if off.is_empty() { Said::new() } else { Said::from_iter([("boxes".to_owned(), off.into())]) };
    (alone, hidden, shown)
}

/// Leaves out what stands past the foot of a box: a line, or what stands with it, where its letters stand past it;
/// a picture, a table or a part of one where its foot does. A ground, or what is behind a cell or the lines of a
/// table, ends at the foot. Gives back what was left out.
fn cut(pieces: &mut [Piece], foot: f64) -> Left {
    let foot = foot + 0.5;
    let mut left = Left::default();
    for piece in pieces.iter_mut() {
        let (top, scale) = (piece.on_page((0.0, 0.0)).1, piece.scale());
        let y = |put: &Put| top + put.y * scale;
        let past = |put: &Put| match &put.what {
            Stands::Table { height, .. } | Stands::Picture { height, .. } | Stands::Scaled { height, .. } => {
                y(put) + height * scale > foot
            }
            _ => y(put) > foot,
        };
        // What stands in the cells of a table that is left out, and what is behind them, goes with it.
        let tables: Vec<(usize, f64)> = piece
            .filled
            .things
            .iter()
            .filter(|put| past(put))
            .filter_map(|put| match put.what {
                Stands::Table { .. } => Some((put.of.item(), put.y)),
                _ => None,
            })
            .collect();
        let gone =
            |put: &Put| past(put) || tables.iter().any(|&(item, top)| put.of.item() == item && put.y >= top - 0.01);
        left = left.and(Left::of_things(piece.filled.things.iter().filter(|put| gone(put))));
        piece.filled.things.retain(|put| !gone(put));
        for put in &mut piece.filled.things {
            let room = (foot - y(put)) / scale;
            match &mut put.what {
                Stands::Ground { height, ends, .. } | Stands::Panel { height, ends, .. } if *height > room => {
                    (*height, *ends) = (room, false);
                }
                Stands::Rule { height, .. } if *height > room => *height = room,
                _ => {}
            }
        }
    }
    left
}
