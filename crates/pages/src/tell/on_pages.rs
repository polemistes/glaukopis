//! What is told of each page beside its picture: which of what was adjusted
//! by hand acts on it, how much a box that is full has left over, and where a
//! page breaks a rule of how pages end. All of it is read off the pages as
//! they were made: nothing here changes how a page comes out.
//!
//! - **What acts on a page** is found by its place: what was said of a
//!   paragraph, of some words, of a line or of a space where a line of that
//!   stands on the page, and so is half of a tie made at a word (`ties.rs`); of a picture or a table where it stands there; of a
//!   page, or a box on it, where the page was made with it (`Page::alone`)
//!   and has its letter, or the box that was drawn. What was said within an
//!   element or everywhere is no adjustment. What sleeps acts nowhere, and is
//!   told as it is (`PagesMade::asleep`).
//! - **A rule broken** is one of those that `down.rs` weighs where a box ends
//!   (`badly`): a text that is to stand with what follows it, as a heading,
//!   left at the foot with that on the next page; fewer lines of a paragraph at
//!   the foot or at the head than it is to have there; a paragraph that is
//!   kept together, divided; and a picture with no room, put off to a later
//!   page. Besides, fewer lines on the last page before what begins a page
//!   than may stand alone there (`end_lines`, `keeping.rs`). The running text
//!   is looked at, and then every text of its own that goes on through boxes;
//!   and a page is told of once: the first of those, in that order. The lines at the foot, at the head and on such a last page
//!   are told wherever they are; the rest only where something adjusted by
//!   hand stands on one of the two pages about the place.
//!
//! - **What stands past the page** is what of the running text nothing can
//!   hold, which stands past the foot of its box all the same, and a table
//!   turned a quarter whose head and first row are higher than the page is
//!   wide, which stands past its side (`past`). It is told once, by
//!   the first page it stands so on, with its place.
//! - **An image over the fold** that reaches text of another part on the page that faces its own (`covered`): there
//!   it came to stand as a text before it grew or shrank by a page, since what is placed from the spine stays there.
//!
//! It must cost little: it is told at every making, also of a book of
//! hundreds of pages. The rules are looked at by the lines at the end of a
//! page and the beginning of the next alone; what was adjusted, where nothing
//! is, is not looked for, and else a line is passed over at once where its
//! element has nothing said of it.

use std::collections::{HashMap, HashSet};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::told::{PagesMade, Trouble};
use crate::read::adjusting::{Adjusted, DESIGN, ORDER, On, Pin};
use crate::read::reading::{Cargo, Lane, Place, What};
use crate::read::settings::{Begins, Said};
use crate::read::shapes::turned;
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::flow::{At, Flow, Of, Put, Rest, Stands, State};
use crate::set::lines::Line;
use crate::set::paging::{Holds, Left, Page, PageBox, Piece};
use crate::set::source::source_of;

/// A rule of how pages end, which a page breaks.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Rule {
    /// What is to stand with what follows it, as a heading, stands at the foot with that on the next page.
    Heading,
    /// Fewer lines of a paragraph stand at the foot than it is to have there, the rest on the next page.
    Foot,
    /// Fewer lines of a paragraph stand at the head than it is to have there, the rest on the page before.
    Head,
    /// A paragraph that is kept together is divided between two pages.
    Divided,
    /// A picture or a table had no room where it was written, and stands on a later page.
    Later,
    /// Fewer lines stand on the last page before what begins a page than may stand alone there.
    End,
}

/// What stands past the foot of its page: a line of text, a picture, a table or a formula.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Thing {
    Text,
    Picture,
    Table,
    Formula,
}

/// Fills in what was adjusted by hand and acts on each page, and tells where
/// a page breaks a rule (`broken`). `adjusted` is all that is said of single places.
pub fn tell(made: &mut PagesMade, book: &Book, adjusted: &[Adjusted]) {
    let mut on = Vec::new();
    if !adjusted.is_empty() {
        let asleep: Vec<&str> = made.asleep.iter().map(String::as_str).collect();
        let awake: Vec<&Adjusted> = adjusted.iter().filter(|one| !asleep.contains(&one.id.as_str())).collect();
        on = acting(book, &awake);
        for (page, of) in made.pages.iter_mut().zip(&on) {
            page.adjusted = of.iter().map(|&n| awake[n].id.clone()).collect();
        }
    }
    let adjusted_near = |n: usize| on.get(n).is_some_and(|of| !of.is_empty());
    made.trouble.extend(broken(book, adjusted_near));
}

// ---------------------------------------------------------------------------
// What acts on each page
// ---------------------------------------------------------------------------

/// Of each page, which of the adjustments act on it, by their numbers among them, in their order.
fn acting(book: &Book, all: &[&Adjusted]) -> Vec<Vec<usize>> {
    let flow = &book.flow;
    let mut in_texts: HashMap<&str, Vec<usize>> = HashMap::new();
    let (mut of_pages, mut after) = (Vec::new(), Vec::new());
    for (n, one) in all.iter().enumerate() {
        match one.on {
            On::Page | On::Box => {
                if let Some(said) = Pin::said(one) {
                    of_pages.push((n, said, letter_of(flow, one)));
                }
            }
            On::After if one.is_page(&book.design) => after.push((n, letter_of(flow, one))),
            On::After => {}
            _ if one.from.is_some() => in_texts.entry(&one.element).or_default().push(n),
            _ => {}
        }
    }
    after.sort_by(|(a, _), (b, _)| all[*a].order().total_cmp(&all[*b].order()));
    let mut out = Vec::with_capacity(book.pages.len());
    for page in &book.pages {
        let mut here: Vec<usize> = Vec::new();
        if !in_texts.is_empty() {
            for put in page.boxes.iter().flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things) {
                let Some(candidates) = element_of(flow, put.of).and_then(|element| in_texts.get(element)) else {
                    continue;
                };
                for &n in candidates {
                    if !here.contains(&n) && acts_on(flow, all[n], put.of, &put.what) {
                        here.push(n);
                    }
                }
            }
        }
        for (n, said, letter) in &of_pages {
            // What says which pages a box is on is told where it begins to be so.
            let is_here = Pin::here(all[*n]).is_some() && letter.is_some_and(|(item, at)| page.has(item, at))
                || Pin::always_on(all[*n]) == Some(page.number);
            if !here.contains(n) && (is_here || pinned_on(page, all[*n], said, *letter)) {
                here.push(*n);
            }
        }
        // One of the pages that follow a letter is made by what is said of it, which is that many of those of the letter.
        if let Some((item, at, nth)) = page.follows {
            let of_letter = after.iter().filter(|(_, letter)| *letter == Some((item, at)));
            // Which design it has, and where it stands, is not told as something that was adjusted on it.
            let adjusts = |n: &usize| all[*n].said.keys().any(|name| name != DESIGN && name != ORDER);
            here.extend(of_letter.map(|(n, _)| *n).nth(nth).filter(adjusts));
        }
        here.sort_unstable();
        out.push(here);
    }
    out
}

/// The element that something put on a page is of, found without making its place.
fn element_of(flow: &Flow, of: Of) -> Option<&str> {
    let read = &flow.read;
    let note = match of {
        Of::Note { .. } => flow.note(of),
        _ => read.items.get(of.item())?.note,
    };
    let place = match note {
        Some(note) => &read.notes.get(note)?.place,
        None => &read.items.get(of.item())?.place,
    };
    place.element.as_deref()
}

/// Whether what was said of a place in a text acts on something put on a page.
fn acts_on(flow: &Flow, one: &Adjusted, of: Of, what: &Stands) -> bool {
    let Some(from) = &one.from else { return false };
    match (one.on, what) {
        (On::Paragraph | On::Line | On::Words | On::Space | On::Tie, Stands::Line(line)) => {
            let Some(source) = source_of(flow, of) else { return false };
            let place = &source.place;
            if place.element.as_deref() != Some(&*one.element) {
                return false;
            }
            if one.on == On::Paragraph {
                let to = one.to.as_ref().unwrap_or(from);
                let is_it = from.steps <= place.steps && place.steps <= to.steps;
                // Of a paragraph that the writer has divided, what was asked in its words holds only where they are.
                return is_it && one.asked.as_ref().is_none_or(|asked| asked.is_all(&source.text.ready));
            }
            if from.steps != place.steps {
                return false;
            }
            let ready = &source.text.ready;
            let first = ready.place(from.at);
            let last = match &one.to {
                Some(to) if to.steps == from.steps => ready.place(to.at),
                // What has come to go on into the next paragraph goes to the end of this.
                Some(_) => usize::MAX,
                None => ready.place(from.at + 1),
            };
            let end = if line.end_of_paragraph { usize::MAX } else { line.next };
            if one.on == On::Line {
                // A line is that which has the middle of its words, as what was asked of it is.
                let middle = first.midpoint(last.min(ready.text.len()));
                return line.start <= middle && middle < end;
            }
            first < end && last > line.start
        }
        (On::Picture, Stands::Picture { .. } | Stands::Whole { .. }) | (On::Table, Stands::Table { .. }) => {
            let place = match of {
                // One beside others, or in a cell, has a place of its own within that of the thing in the row.
                Of::Picture { .. } | Of::Cell { .. } => flow.shown(of).map(|item| &item.place),
                _ => flow.read.items.get(of.item()).map(|item| &item.place),
            };
            place.is_some_and(|place| place.element.as_deref() == Some(&*one.element) && place.steps == from.steps)
        }
        _ => false,
    }
}

/// The letter that what is said of one page goes with: the thing in the row,
/// and how far into its text; found as `reading.rs` finds it for its pin.
fn letter_of(flow: &Flow, one: &Adjusted) -> Option<(usize, usize)> {
    let from = one.from.as_ref()?;
    let items = &flow.read.items;
    let is = |item: &&crate::read::reading::Item| {
        item.place.steps == from.steps && item.place.element.as_deref() == Some(&*one.element)
    };
    let item = items.iter().position(|item| is(&item))?;
    let at = match &items[item].what {
        What::Text(text) => text.ready.place(from.at),
        _ => 0,
    };
    Some((item, at))
}

/// Whether what is said of one page, or of a box on it, was said of this one:
/// the page was made with it, and has its letter or the box that was drawn.
fn pinned_on(page: &Page, one: &Adjusted, said: &Said, letter: Option<(usize, usize)>) -> bool {
    let Some(alone) = &page.alone else { return false };
    if !holds_all(alone, said) {
        return false;
    }
    let drawn = one.drawn && one.of.as_deref().is_some_and(|name| page.boxes.iter().any(|of| *of.name == *name));
    drawn || letter.is_some_and(|(item, at)| page.has(item, at))
}

/// Whether everything that a set says is said in another, whatever it is said to be there.
fn holds_all(all: &Said, said: &Said) -> bool {
    said.iter().all(|(name, value)| match (all.get(name), value) {
        (Some(Value::Object(there)), Value::Object(more)) => holds_all(there, more),
        (there, _) => there.is_some(),
    })
}

// ---------------------------------------------------------------------------
// A box that is full
// ---------------------------------------------------------------------------

/// What is told of a box that has no room for all it carries: what it
/// contains, the element or the picture by its id, and what of that is left
/// over, which is not printed.
pub fn over(flow: &Flow, page: &Page, of: &PageBox) -> Trouble {
    let things = || of.holds.pieces().iter().flat_map(|piece| &piece.filled.things);
    let contains = of.named.as_deref().map(str::to_owned).or_else(|| {
        let first = things().next()?;
        flow.read.items.get(first.of.item())?.place.element.as_deref().map(str::to_owned)
    });
    let wide = things().any(|put| matches!(&put.what, Stands::Line(line) if line.too_wide()));
    let Left { lines, others } = of.left;
    Trouble::Over { page: page.number, name: of.name.to_string(), contains, lines, others, wide }
}

// ---------------------------------------------------------------------------
// What stands past the page
// ---------------------------------------------------------------------------

/// So far past the foot of its box something may reach, in points, and stand within it all the same.
const PAST: f64 = 0.6;

/// What of the running text stands past the foot of its box all the same, since nothing can hold it, and a table
/// turned a quarter whose head and first row are higher than the page is wide, which stands past its side. In any box,
/// a formula that is wider than its room, where it is not to be made smaller to fit. Each is
/// told once, by the first page it stands so on. A box that is full is told of by itself (`over`), and what another
/// box carries has what it has no room for left out.
pub fn past(flow: &Flow, pages: &[Page]) -> Vec<Trouble> {
    let mut out = Vec::new();
    let mut told: HashSet<Place> = HashSet::new();
    let running = |of: &PageBox| matches!(of.holds, Holds::Text(_)) && !of.over && of.left == Left::default();
    // How wide a formula is, with what stands beside it, against the room it stands in.
    let is_wide = |put: &Put, room: f64| {
        let Stands::Whole { scale, broken } = put.what else { return false };
        let look = flow.look(put.of);
        let frame = flow.whole_as(put.of, broken);
        let width = frame.map_or(0.0, |frame| frame.width().to_pt() * scale);
        width + flow.beside_formula(put.of) + look.indent_start + look.indent_end > room + PAST
    };
    for page in pages {
        for of in &page.boxes {
            let running = running(of);
            let foot = of.room.foot() + PAST;
            for piece in of.holds.pieces() {
                for put in &piece.filled.things {
                    let turned = piece.filled.is_turned(put);
                    let wide = is_wide(put, piece.space.width);
                    let beyond = match &put.what {
                        _ if wide => true,
                        _ if !running => false,
                        Stands::Table { height, .. } if turned => *height > piece.space.width + 0.01,
                        _ if turned => false,
                        Stands::Picture { height, .. } | Stands::Table { height, .. } => {
                            piece.at(put).1 + height * piece.scale() > foot
                        }
                        Stands::Line(_) | Stands::Whole { .. } => piece.at(put).1 > foot,
                        _ => false,
                    };
                    let Some((thing, place)) = beyond.then(|| thing_of(flow, put)).flatten() else { continue };
                    if told.insert(place.clone()) {
                        out.push(Trouble::Past { page: page.number, thing, place, turned, wide });
                    }
                }
            }
        }
    }
    out
}

/// What something put on a page is, and its place, as the map of the page has it: a line by its paragraph, what is
/// said of a picture or a table by that, and nothing of a line in a cell, whose table is put too, or of a note.
pub(crate) fn thing_of(flow: &Flow, put: &Put) -> Option<(Thing, Place)> {
    let hung = |item: usize, nth: usize| {
        let of = Of::Picture { item, nth };
        let thing = match flow.grid_of(of) {
            Some(_) => Thing::Table,
            None if flow.whole(of).is_some() => Thing::Formula,
            None => Thing::Picture,
        };
        Some((thing, flow.shown(of)?.place.clone()))
    };
    match (&put.what, put.of) {
        (Stands::Line(_), Of::Caption { item, nth }) => hung(item, nth),
        (Stands::Line(_), of @ Of::Item(_)) => Some((Thing::Text, source_of(flow, of)?.place)),
        (Stands::Line(_), _) => None,
        (_, Of::Picture { item, nth }) => hung(item, nth),
        (Stands::Table { .. }, Of::Item(item)) => Some((Thing::Table, flow.read.items.get(item)?.place.clone())),
        (Stands::Whole { .. }, Of::Item(item)) => Some((Thing::Formula, flow.read.items.get(item)?.place.clone())),
        (Stands::Picture { .. }, Of::Item(item)) => Some((Thing::Picture, flow.read.items.get(item)?.place.clone())),
        _ => None,
    }
}

// ---------------------------------------------------------------------------
// An image over the fold
// ---------------------------------------------------------------------------

/// So far onto a line of text an image reaches, in points, that it is said to: less is seen of neither.
const ONTO: f64 = 1.0;

/// The images that reach over the fold onto running text of another part, on the page that faces their own: where a page
/// begins between the two, as with a chapter or an article. Each is told once, by the first line that it reaches. What is
/// the same on every page is there for all of them, and is no such image.
pub fn covered(book: &Book) -> Vec<Trouble> {
    let flow = &book.flow;
    let read = &flow.read;
    let item_of = |put: &Put| match (&put.what, put.of) {
        (Stands::Line(_), Of::Item(item)) => Some(item),
        _ => None,
    };
    let items =
        |page: &Page| page.text().flat_map(|piece| &piece.filled.things).filter_map(item_of).collect::<Vec<_>>();
    // Where the part begins that something of the running text is of: at the last before it that begins a page.
    let part = |item: usize| {
        let mut before = (0..=item).rev().filter(|&n| read.items[n].lane == Lane::Text);
        before.find(|&n| flow.page_begins(&At::start(n)))
    };
    // What a page without any of it is of: the element that it is the first page of, or the text before it.
    let of_page = |n: usize| {
        let page = &book.pages[n];
        let opened = || page.on.filter(|_| page.opens).map(|element| read.elements[element].items.start);
        let before = || book.pages[..n].iter().rev().find_map(|page| items(page).last().copied());
        items(page).first().copied().or_else(opened).or_else(before)
    };
    let mut out = Vec::new();
    for (page, running) in book.pages.iter().zip(&book.running) {
        let Some(facing) = &running.facing else { continue };
        let by = facing.page.number;
        let Some(other) = book.pages.iter().position(|page| page.number == by) else { continue };
        let own = of_page(other).and_then(part);
        for image in facing.page.boxes.iter().flat_map(|of| images_in(of, facing.left)) {
            let reached = page.text().find_map(|piece| {
                let is_reached = |put: &&Put| {
                    let is_other = item_of(put).is_some_and(|item| part(item) != own);
                    is_other && line_at(flow, piece, put).is_some_and(|line| lies_on(&image, &line))
                };
                piece.filled.things.iter().find(is_reached)
            });
            if let Some((_, place)) = reached.and_then(|put| thing_of(flow, put)) {
                out.push(Trouble::Covered { page: page.number, by, place });
                break;
            }
        }
    }
    out
}

/// Where the images in a box stand, so much further to the left than on its own page, turned as it is.
fn images_in(of: &PageBox, left: f64) -> impl Iterator<Item = Rect> {
    let pieces = of.holds.pieces().iter();
    let images = pieces.flat_map(|piece| piece.filled.things.iter().map(move |put| (piece, put)));
    images.filter_map(move |(piece, put)| {
        let Stands::Picture { width, height, .. } = put.what else { return None };
        let ((x, y), scale) = (piece.at(put), piece.scale());
        let (right, foot) = (x + width * scale, y + height * scale);
        let mut corners = [(x, y), (right, y), (right, foot), (x, foot)];
        turned(&mut corners, (of.room.x + of.room.width / 2.0, of.room.y + of.room.height / 2.0), of.turn);
        let at = |(x, y): (f64, f64)| Rect { x: x - left, y, ..Rect::default() };
        corners.into_iter().map(at).reduce(|all, one| all.with(&one))
    })
}

/// Where the letters of a line stand on its page; nothing of one that stands sideways, or has none.
fn line_at(flow: &Flow, piece: &Piece, put: &Put) -> Option<Rect> {
    let Stands::Line(line) = &put.what else { return None };
    let text = flow.text(put.of).filter(|_| !piece.filled.is_turned(put))?;
    let ((x, y), scale) = (piece.at(put), piece.scale());
    let (up, down) = text.reach(line);
    let letters = text.set(line).places.into_iter().map(|of| (of.x, of.x + of.width));
    let (from, to) = letters.reduce(|all, one| (all.0.min(one.0), all.1.max(one.1)))?;
    Some(Rect { x: x + from * scale, y: y - up * scale, width: (to - from) * scale, height: (up + down) * scale })
}

/// Whether one reaches onto another, by more than nobody sees.
fn lies_on(one: &Rect, other: &Rect) -> bool {
    let across = (one.x + one.width).min(other.x + other.width) - one.x.max(other.x);
    across > ONTO && one.foot().min(other.foot()) - one.y.max(other.y) > ONTO
}

// ---------------------------------------------------------------------------
// A rule broken
// ---------------------------------------------------------------------------

/// A text that goes on from page to page: the running text, or one of its own that boxes show, by its id.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Which<'a> {
    Running,
    Own(&'a str),
}

/// Where a text goes on after a page.
struct Further<'a> {
    at: At,
    begins: Begins,
    put_off: &'a [At],
}

impl Which<'_> {
    fn is_in(self, of: &PageBox) -> bool {
        match self {
            Which::Running => matches!(of.holds, Holds::Text(_)),
            Which::Own(id) => matches!(of.holds, Holds::Carried(_)) && of.named.as_deref() == Some(id),
        }
    }

    /// The boxes on a page that have it, in the order that it goes through them.
    fn boxes(self, page: &Page) -> Vec<&PageBox> {
        let mut all: Vec<&PageBox> = page.boxes.iter().filter(|of| self.is_in(of)).collect();
        if self != Which::Running {
            all.sort_by(|a, b| a.comes.total_cmp(&b.comes));
        }
        all
    }

    fn things(self, page: &Page) -> impl DoubleEndedIterator<Item = &Put> {
        self.boxes(page).into_iter().flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things)
    }

    /// Its lines on a page, in their order, with what each is of.
    fn lines(self, page: &Page) -> Vec<(Of, &Line)> {
        self.things(page)
            .filter_map(|put| if let Stands::Line(line) = &put.what { Some((put.of, line)) } else { None })
            .collect()
    }

    /// The last thing of it on a page is a line, and not a picture after it.
    fn ends_with_a_line(self, page: &Page) -> bool {
        self.things(page).next_back().is_some_and(|put| matches!(put.what, Stands::Line(_)))
    }

    /// Whether a page has text and nothing else in it that is hung, a picture or a table.
    fn has_only_lines(self, page: &Page) -> bool {
        !self
            .things(page)
            .any(|put| matches!(put.what, Stands::Picture { .. } | Stands::Table { .. } | Stands::Whole { .. }))
    }

    /// Where it goes on after a page; nothing where it has ended.
    fn further<'p>(self, flow: &Flow, page: &'p Page) -> Option<Further<'p>> {
        let id = match self {
            Which::Running => {
                let State { at, begins, put_off, .. } = &page.next;
                return Some(Further { at: *at, begins: *begins, put_off });
            }
            Which::Own(id) => id,
        };
        let is_it = |rest: &&Rest| {
            let of = flow.left_of(rest).and_then(|item| flow.carried_by(item));
            of.is_some_and(|of| flow.read.carried[of].cargo.id() == Some(id))
        };
        page.next.waits.iter().find(is_it).map(|rest| {
            let begins = if rest.page { Begins::Page } else { Begins::Text };
            Further { at: rest.at, begins, put_off: &rest.put_off }
        })
    }
}

/// Where pages break the rules of how they end: the least lines of a paragraph and of the last
/// page before what begins a page everywhere, the rest where something adjusted by hand is near.
fn broken(book: &Book, adjusted_near: impl Fn(usize) -> bool) -> Vec<Trouble> {
    let mut told: Vec<Option<Trouble>> = vec![None; book.pages.len()];
    broken_in(book, Which::Running, &adjusted_near, &mut told);
    for carried in &book.flow.read.carried {
        if let Cargo::Element(id) = &carried.cargo
            && !carried.same
        {
            broken_in(book, Which::Own(id), &adjusted_near, &mut told);
        }
    }
    told.into_iter().flatten().collect()
}

/// The same of one text, each page told of once.
fn broken_in(book: &Book, which: Which, adjusted_near: &dyn Fn(usize) -> bool, told: &mut [Option<Trouble>]) {
    let (flow, pages) = (&book.flow, &book.pages);
    let place = |of: Of| source_of(flow, of).map(|source| source.place);
    let has = |n: &usize| which == Which::Running || pages[*n].boxes.iter().any(|of| which.is_in(of));
    let all: Vec<usize> = (0..pages.len()).filter(has).collect();
    for two in all.windows(2) {
        let (n, after) = (two[0], two[1]);
        let (page, next) = (&pages[n], &pages[after]);
        let near = adjusted_near(n) || adjusted_near(after);
        let here = which.lines(page);
        let Some(&(last, line)) = here.last() else { continue };
        let Some(further) = which.further(flow, page) else { continue };
        let goes_on = !flow.is_done(&further.at) && further.begins == Begins::Text;
        let mut tell = |at: usize, rule: Rule, of: Of, room: Option<f64>| {
            if told[at].is_none()
                && let Some(place) = place(of)
            {
                told[at] = Some(Trouble::Broken { page: at + 1, rule, place, room });
            }
        };
        if which.ends_with_a_line(page) && goes_on {
            let look = flow.look(last);
            if line.end_of_paragraph {
                let there = flow.read.items.get(further.at.item).filter(|_| further.at.at == 0);
                if near && look.with_next && !look.run_in && there.is_some() {
                    // As many lines of what follows as may begin a page, with the room between the two, and
                    // half a line more for what keeps the text from what is in its way.
                    let next = flow.look(Of::Item(further.at.item));
                    let lines = (f64::from(next.orphans.max(1)) + 0.5) * next.line_spacing;
                    tell(n, Rule::Heading, last, Some(lines + look.after.max(next.before)));
                }
            } else {
                let of_it = |lines: &[(Of, &Line)]| lines.iter().filter(|(of, _)| *of == last).count();
                let there = which.lines(next);
                let (on_this, on_next) = (of_it(&here), of_it(&there));
                let begun = here.iter().find(|(of, _)| *of == last).is_some_and(|(_, line)| line.start == 0);
                let ends =
                    there.iter().rev().find(|(of, _)| *of == last).is_some_and(|(_, line)| line.end_of_paragraph);
                let spacing = look.line_spacing;
                if look.together {
                    if near {
                        tell(n, Rule::Divided, last, Some(on_next as f64 * spacing));
                    }
                } else if begun && on_this < look.orphans as usize {
                    tell(n, Rule::Foot, last, Some((look.orphans as usize - on_this) as f64 * spacing));
                } else if ends && on_next > 0 && on_next < look.widows as usize {
                    tell(after, Rule::Head, last, Some(on_next as f64 * spacing));
                }
            }
        }
        // The next page is the last before what begins a page, and has fewer lines than may stand alone there.
        let there: Vec<_> = which.lines(next).into_iter().filter(|(of, _)| matches!(of, Of::Item(_))).collect();
        if goes_on
            && !flow.page_begins(&further.at)
            && which.further(flow, next).is_some_and(|further| flow.page_begins(&further.at))
            && let Some(&(first, _)) = there.first()
            && there.len() < flow.look(first).end_lines as usize
            && which.has_only_lines(next)
        {
            tell(after, Rule::End, first, Some(there.len() as f64 * flow.look(first).line_spacing));
        }
        // What was put off on this page, and not on one before it.
        let later = if near { further.put_off } else { &[] };
        let before = match which {
            Which::Running => page.from.put_off.clone(),
            Which::Own(_) => page.from.waits.iter().flat_map(|rest| rest.put_off.iter().copied()).collect(),
        };
        for at in later.iter().filter(|at| !before.contains(at)) {
            if let Some(item) = flow.read.items.get(at.item) {
                let of = match item.what {
                    What::Table(_) => Of::Item(at.item),
                    _ => Of::Picture { item: at.item, nth: 0 },
                };
                let place = match of {
                    Of::Picture { .. } => flow.shown(of).map(|item| item.place.clone()),
                    _ => Some(item.place.clone()),
                };
                if told[n].is_none()
                    && let Some(place) = place
                {
                    told[n] = Some(Trouble::Broken { page: n + 1, rule: Rule::Later, place, room: None });
                }
            }
        }
    }
}
