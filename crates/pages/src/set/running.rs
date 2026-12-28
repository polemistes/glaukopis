//! What a page says of itself: its number, and the names it stands under,
//! in the fields of the texts on it.
//!
//! It is worked out when all pages are made, and has no part in how they are
//! made: so a page that only comes to have another number is the same page.
//! So are the numbers of pages that its text says (`leads.rs`).
//!
//! How a page is numbered is `numbered.rs`. A field (`Late` in `fields.rs`) says the number of the page, where it is
//! shown, how many pages there are, or the name or the number of an element: of the one whose pages these are, of that
//! which the page stands under at some depth, or of that which is of a level or an other part by its id, or an other part
//! that is like that level. Where one begins on the page it is the first that does, else the one before.

use std::borrow::Cow;
use std::collections::HashMap;
use std::sync::Arc;

use super::along;
use super::blocks::Single;
use super::flow::{Flow, Of};
use super::leads::Numbers;
use super::lines::{Line, Measured};
use super::numbered::{self, Numbered};
use super::onward;
use super::paging::{Holds, Page, PageBox};
use super::source;
use crate::read::design::Design;
use crate::read::fields::{DEEP, Late, Whose, slots};
use crate::read::reading::{Element, Lane};
use crate::read::shapes::turned;
use crate::read::sheet::Rect;
use glaukopis_document::Says;
use glaukopis_document::numberings::{Numbered as Along, Refers};

/// What stands where words point to a number that is not there.
const ASTRAY: &str = "[?]";

/// What one page says of itself.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Running {
    /// Its number as it is printed: nothing where it is not counted.
    pub page: String,
    /// How it is numbered, and whether the number is shown.
    pub numbered: Numbered,
    pub pages: usize,
    /// The element whose pages it is one of.
    pub on: Option<usize>,
    /// The elements it stands under, by how deep their names are.
    pub under: [Option<usize>; DEEP],
    /// The same by the levels of the document and then its other parts.
    pub divisions: Vec<Option<usize>>,
    /// Of the boxes on it by their names, the numbers of the pages that the next box of the same text and the one before
    /// it are on; of none where nothing says any.
    pub next: Arc<HashMap<Arc<str>, [String; 2]>>,
    /// The first and the last page that the notes at the end which stand on it are called on, `12–30`: nothing where none
    /// does, or nothing says it.
    pub notes: String,
    /// The numbers of pages that the text says, those of the whole document.
    pub numbers: Arc<Numbers>,
    /// The numbers of its numberings, those of the whole document, with what only the pages know (`along.rs`).
    pub along: Arc<Along>,
    /// What the page that faces it has that reaches past the spine onto this one, which is drawn here too.
    pub facing: Option<Arc<Facing>>,
}

/// The boxes of the page that faces another that reach onto that one, with what that page says of itself: drawn so
/// much further to the left there than they stand on their own.
#[derive(Debug, Clone, PartialEq)]
pub struct Facing {
    pub page: Page,
    pub running: Running,
    pub left: f64,
    /// It shows no words, which is asked of all its boxes ([`Page::shows_no_words`]).
    pub wordless: bool,
}

impl Running {
    /// What it says where only the pages can say something, in a box by its name.
    pub fn says<'a>(&'a self, flow: &'a Flow, late: &Late, name: &str) -> Cow<'a, str> {
        let next = |nth: usize| self.next.get(name).map_or("", |next| next[nth].as_str());
        let element = |whose: &Whose| {
            let n = match *whose {
                Whose::Pages => self.on,
                Whose::Deep(deep) => self.under[deep - 1],
                Whose::Division(nth) => self.divisions.get(nth).copied().flatten(),
            };
            flow.read.elements.get(n?)
        };
        match late {
            Late::PageOf(to) => self.numbers.say(to).into(),
            Late::Page if self.numbered.shown => self.page.as_str().into(),
            Late::Page => "".into(),
            Late::Pages => self.pages.to_string().into(),
            Late::Next => next(0).into(),
            Late::Previous => next(1).into(),
            Late::Notes => self.notes.as_str().into(),
            // What stands for a name there, where that is said of it.
            Late::Name(whose) => element(whose)
                .map_or("", |e| {
                    let short = e.heading.as_ref().map(|(_, look)| look.short.trim()).filter(|short| !short.is_empty());
                    short.unwrap_or(&e.name).trim()
                })
                .into(),
            Late::Number(whose) => element(whose).and_then(|e| e.number.as_deref()).unwrap_or_default().trim().into(),
            Late::Told(says) => self.told(flow, *says).into(),
            Late::Count(n) => {
                let usual = || flow.read.counts.get(*n).map_or("", |count| count.number.as_str());
                self.numbers.counted(*n).unwrap_or_else(usual).into()
            }
            Late::Call(n) => self.numbers.of_note(*n).map_or("", |written| written.number.as_str()).into(),
            Late::Sign(n) => self.numbers.of_note(*n).map_or("", |written| written.whole.as_str()).into(),
            Late::Numbered(of) => {
                let numbers = self.along.numbers(of.place.element.as_deref(), &of.place.steps);
                let its = numbers.iter().find(|one| (one.n, one.at) == (of.n, of.at));
                its.and_then(|one| one.number.printed.as_deref()).unwrap_or_default().into()
            }
            Late::Refers(of) => {
                let id = self.along.numberings().get(of.n).map_or("", |numbering| &numbering.id);
                match self.along.refers(of.place.element.as_deref(), &of.place.steps, of.at, id) {
                    Refers::Says(says) => says.into(),
                    Refers::Waits | Refers::Nothing => ASTRAY.into(),
                }
            }
        }
    }

    /// What is said of the element that the page is of, as an author is: by the deepest of those that the page stands under
    /// which says it of itself, and where none does by the document.
    fn told<'a>(&self, flow: &'a Flow, says: Says) -> &'a str {
        let read = &flow.read;
        let of = self.under.iter().rev().chain(&self.divisions).chain([&self.on]).flatten();
        let said = of.filter_map(|&n| read.elements.get(n)).find_map(|element| element.own.says(says));
        said.or_else(|| read.about.says(says)).unwrap_or_default()
    }

    /// What it says in a line of something, in its order: nothing of one in which nothing waits for the pages.
    pub(crate) fn in_line<'a>(
        &'a self,
        flow: &'a Flow,
        of: Of,
        line: &Line,
        name: &'a str,
    ) -> impl Iterator<Item = Cow<'a, str>> + use<'a> {
        // What was measured has the places of all that waits too, and is there at once.
        let has = flow.text(of).is_some_and(|text| !text.ready.fields.is_empty());
        let read = has.then(|| source::as_read(flow, of)).flatten();
        let (from, to) = (line.start, line.end);
        let fields = read.into_iter().flat_map(|text| &text.ready.fields);
        let here = fields.filter(move |f| from <= f.range.start && f.range.end <= to);
        here.map(move |field| field.with_words(self.says(flow, &field.of, name)))
    }

    /// The same in the sign that stands before a text by itself.
    pub(crate) fn in_sign<'a>(
        &'a self,
        flow: &'a Flow,
        of: Of,
        name: &'a str,
    ) -> impl Iterator<Item = Cow<'a, str>> + use<'a> {
        let sign = source::as_read(flow, of).and_then(|text| text.sign.as_ref());
        sign.into_iter()
            .flat_map(|sign| &sign.fields)
            .map(move |field| field.with_words(self.says(flow, &field.of, name)))
    }

    /// The sign that stands before a text by itself, with what the page says in it, and how much further on it then
    /// stands, so as to end where it would. Nothing of one in which nothing waits for the pages.
    pub(crate) fn sign(&self, flow: &Flow, of: Of, name: &str) -> Option<(Single, f64)> {
        let sign = source::as_read(flow, of)?.sign.as_ref().filter(|sign| !sign.fields.is_empty())?;
        let (ready, _) = sign.with_said(&(0..sign.text.len()), |late| self.says(flow, late, name));
        let said = Single::of(ready);
        let on = flow.sign(of).map_or(0.0, |there| there.width - said.width);
        Some((said, on))
    }

    /// A line with what the page says in it: the paragraph as it was read, so that
    /// its letters lead back, with no more of it measured than that line.
    /// Nothing of a line in which nothing waits for the pages.
    pub(crate) fn put_in(&self, flow: &Flow, of: Of, line: &Line, name: &str) -> Option<(Measured, Line)> {
        self.in_line(flow, of, line, name).next()?;
        let read = &source::as_read(flow, of)?.ready;
        let (ready, end) = read.with_said(&(line.start..line.end), |late| self.says(flow, late, name));
        let line = Line { end, next: end + line.next - line.end, ..*line };
        Some((Measured::of_line(ready, &line), line))
    }
}

/// The first element with a name that begins in a box of a page, in the order the boxes are filled.
fn begins_in_boxes(flow: &Flow, page: &Page) -> Option<usize> {
    let read = &flow.read;
    let carried = page.boxes.iter().filter(|of| matches!(of.holds, Holds::Carried(_)));
    let mut things = carried.flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things);
    things.find_map(|put| {
        let Of::Item(item) = put.of else { return None };
        let element = read.items.get(item)?.element;
        let of = &read.elements[element];
        (of.items.start == item && of.level > 0 && !of.name.is_empty()).then_some(element)
    })
}

/// What every page says of itself.
pub fn of(flow: &Flow, pages: &[Page], design: &Design) -> Vec<Running> {
    let read = &flow.read;
    let mut numbered = numbered::of(read, pages, design).into_iter();
    // The elements with a name that stand in the running text, and those that are a division, by where they begin.
    let named = |e: &Element| e.level > 0 && !e.name.is_empty();
    let mut coming: Vec<(usize, &Element)> = read
        .elements
        .iter()
        .enumerate()
        .filter(|(_, e)| !e.apart && !e.in_own)
        .filter(|(_, e)| named(e) || e.is.as_ref().is_some_and(|is| slots(design, is).next().is_some()))
        .filter(|(_, e)| read.items.get(e.items.start).is_none_or(|i| i.lane == Lane::Text || e.pages.is_some()))
        .collect();
    // Notes at the end are elements too, which come last whatever they stand before.
    coming.sort_by_key(|(_, e)| e.items.start);
    let mut coming = coming.into_iter().peekable();
    let mut under = [None; DEEP];
    let mut divisions = vec![None; design.levels.len() + design.others.len()];
    let mut out = Vec::with_capacity(pages.len());
    for page in pages {
        // The first so deep that begins here holds for the page, the last for those after it.
        let mut here = under;
        let mut begun = [false; DEEP];
        let mut here_divisions = divisions.clone();
        let mut begun_divisions = vec![false; divisions.len()];
        while let Some((n, element)) = coming.next_if(|(_, e)| page.next.at.is_past(e.items.start)) {
            // What it stands in is found in the tree, and not by what came before it.
            divisions.fill(None);
            for n in std::iter::successors(Some(n), |&n| read.elements[n].over) {
                for slot in read.elements[n].is.iter().flat_map(|is| slots(design, is)) {
                    if let Some(of) = divisions.get_mut(slot) {
                        of.get_or_insert(n);
                    }
                }
            }
            for ((here, begun), now) in here_divisions.iter_mut().zip(&mut begun_divisions).zip(&divisions) {
                if !*begun {
                    *here = *now;
                    *begun = *now == Some(n);
                }
            }
            if !named(element) {
                continue;
            }
            let deep = usize::from(element.level).min(DEEP) - 1;
            under[deep] = Some(n);
            under[deep + 1..].fill(None);
            if !begun[deep] {
                here[deep] = Some(n);
                for further in deep + 1..DEEP {
                    if !begun[further] {
                        here[further] = None;
                    }
                }
                begun[deep] = true;
            }
        }
        // A page that has nothing of the running text, but boxes that carry elements, as one laid by hand, stands under
        // the first of those that begins there.
        if page.text().all(|piece| piece.filled.things.is_empty())
            && let Some(first) = begins_in_boxes(flow, page)
        {
            here = [None; DEEP];
            for n in std::iter::successors(Some(first), |&n| read.elements[n].over) {
                let element = &read.elements[n];
                if named(element) {
                    here[usize::from(element.level).min(DEEP) - 1].get_or_insert(n);
                }
            }
        }
        let numbered = numbered.next().unwrap_or_default();
        let on = page.on;
        let page = numbered.label();
        let (numbers, next, notes, along) = Default::default();
        let (under, divisions) = (here, here_divisions);
        let pages = pages.len();
        out.push(Running { page, numbered, pages, on, under, divisions, next, notes, numbers, along, facing: None });
    }
    let (numbers, notes) = Numbers::of(flow, pages, |page| &out[page].page);
    let numbers = Arc::new(numbers);
    let along = along::counted(flow, pages);
    for (page, notes) in notes {
        out[page].notes = notes;
    }
    for running in &mut out {
        (running.numbers, running.along) = (numbers.clone(), along.clone());
    }
    let next = onward::next_to(flow, pages, |page| out[page].page.clone());
    out.iter_mut().zip(next).for_each(|(running, next)| running.next = Arc::new(next));
    if !design.single {
        let facing: Vec<_> = (0..pages.len()).map(|n| facing(design, pages, &out, n)).collect();
        out.iter_mut().zip(facing).for_each(|(running, facing)| running.facing = facing);
    }
    out
}

/// What of the page that faces one reaches onto it past the spine, where pages face each other: a page at the left
/// faces the one after it, and one at the right the one before.
fn facing(design: &Design, pages: &[Page], running: &[Running], n: usize) -> Option<Arc<Facing>> {
    const NEAR: f64 = 0.01;
    let page = &pages[n];
    let left = design.at_left(page.number);
    let other = design.faced_by(page.number)? - 1;
    let there = pages.get(other)?;
    let reaches = |of: &&PageBox| {
        let (from, to) = across(of);
        if left { from < -NEAR } else { to > there.width + NEAR }
    };
    let boxes: Vec<PageBox> = there.boxes.iter().filter(reaches).cloned().collect();
    if boxes.is_empty() {
        return None;
    }
    let shown = Page { boxes, ..there.clone() };
    let running = Running { facing: None, ..running[other].clone() };
    let (left, wordless) = (if left { -page.width } else { there.width }, there.shows_no_words());
    Some(Arc::new(Facing { page: shown, running, left, wordless }))
}

/// How far a box reaches to the left and the right on its page, turned as it is.
fn across(of: &PageBox) -> (f64, f64) {
    let Rect { x, y, width, height } = of.room;
    let mut points = vec![(x, y), (x + width, y), (x, y + height), (x + width, y + height)];
    if of.turn != 0.0 {
        turned(&mut points, (x + width / 2.0, y + height / 2.0), of.turn);
    }
    let xs = points.iter().map(|p| p.0);
    (xs.clone().fold(f64::INFINITY, f64::min), xs.fold(f64::NEG_INFINITY, f64::max))
}
