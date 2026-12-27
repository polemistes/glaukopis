//! How the pages are numbered. There is no one
//! place for it: what is said of the numbers holds from where it is said, and
//! what is not said goes on as before it.
//!
//! The design says it of all pages (`numbering/all`), from where the levels
//! begin (`numbering/levels`: the first element that is a level and stands in
//! no other part), and in each element of a level or an other part
//! (`numbering/<id>`). The writer says it of one page or from there on, kept
//! with the first letter of that page, or from where an element begins or in
//! it, kept with the element (`On::Numbers` in `adjusting.rs`).
//!
//! What holds from a place on changes what the pages after it have. What holds
//! in an element, or on one page, is laid over that, and when it ends what
//! held before it holds again. What comes later is laid on later, and holds
//! over what was said before it. A number said there counts on from itself;
//! every page that is counted counts on every number that holds, so that the
//! pages after an appendix numbered from 1 go on as if it had said nothing of
//! its numbers. A page that is not counted has no number and counts nothing;
//! one that is not shown has its number all the same, for the contents and
//! the words that point to it.
//!
//! The same is worked out by elements for the kinds of file that number their
//! pages themselves ([`in_files`]), where only what is said of elements and
//! of the design can be had.

use serde::{Deserialize, Serialize};

use super::paging::Page;
use crate::read::adjusting::{NumbersAt, NumbersHold, NumbersSaid};
use crate::read::counting::Sign;
use crate::read::design::{Design, PageNumbers};
use crate::read::reading::{Lane, Read};
use crate::read::sheet::ALL;

/// Of the design: from where the levels begin.
pub const LEVELS: &str = "levels";

/// What says how a page is numbered.
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(tag = "by", rename_all = "camelCase")]
pub enum By {
    /// The design, by what `numbering` has it under: `all`, `levels`, or the id of a level or an other part.
    Design { key: String },
    /// An adjustment, by its id.
    Adjusted { id: String },
}

/// How one page is numbered.
#[derive(Debug, Clone, PartialEq)]
pub struct Numbered {
    /// Its number is printed where a box asks for it.
    pub shown: bool,
    /// It is counted: else it has no number.
    pub counted: bool,
    /// Its number, as a count.
    pub number: u32,
    /// How that is written, by an example: `1`, `i`, `A-1`.
    pub written: String,
    /// The last said of what holds on it.
    pub by: Option<By>,
    /// What begins to hold on it, in the order it was laid on.
    pub begun: Vec<By>,
}

impl Default for Numbered {
    fn default() -> Self {
        Numbered { shown: true, counted: true, number: 1, written: "1".into(), by: None, begun: Vec::new() }
    }
}

impl Numbered {
    /// Its number as it is printed: nothing where it is not counted.
    pub fn label(&self) -> String {
        if self.counted { written(&self.written, self.number) } else { String::new() }
    }
}

/// A number written by an example: of several numbers in it the last is the one, and what stands before it is
/// written as it is (`A-1`: `A-7`).
pub fn written(example: &str, n: u32) -> String {
    let chars: Vec<(usize, char)> = example.char_indices().collect();
    let alone = |i: usize| {
        let beside = |at: Option<&(usize, char)>| at.is_some_and(|(_, c)| c.is_alphanumeric());
        !beside(i.checked_sub(1).and_then(|b| chars.get(b))) && !beside(chars.get(i + 1))
    };
    let last = (0..chars.len()).rev().find(|&i| matches!(chars[i].1, '1' | 'a' | 'A' | 'i' | 'I') && alone(i));
    let at = last.map_or(0, |i| chars[i].0);
    let before = Sign::words(&example[..at], None);
    before + &Sign::read(&example[at..], None).write(&[n]).whole
}

/// Until when what is laid over holds.
#[derive(Debug, Clone, Copy)]
enum Until {
    /// On one page, by its place among them.
    Page(usize),
    /// While what comes begins before this thing of the row: the end of an element.
    Item(usize),
}

/// Something laid over what holds.
#[derive(Debug, Clone)]
struct Layer {
    said: PageNumbers,
    /// Its own count, where it says a number.
    counter: Option<u32>,
    by: By,
    /// When it was laid on, among all that was.
    when: usize,
    until: Until,
}

/// What holds, as one goes through the pages or the elements.
struct Counting {
    shown: bool,
    counted: bool,
    written: String,
    number: u32,
    /// What said the last of it, and when.
    by: Option<(usize, By)>,
    layers: Vec<Layer>,
    when: usize,
}

impl Counting {
    fn new() -> Counting {
        let Numbered { shown, counted, number, written, .. } = Numbered::default();
        Counting { shown, counted, written, number, by: None, layers: Vec::new(), when: 0 }
    }

    /// Lays on what is said, from there on, or until something.
    fn lay(&mut self, said: &PageNumbers, by: By, until: Option<Until>) {
        self.when += 1;
        let Some(until) = until else {
            self.shown = said.shown.unwrap_or(self.shown);
            self.counted = said.counted.unwrap_or(self.counted);
            self.written = said.written.clone().filter(|w| !w.trim().is_empty()).unwrap_or(self.written.clone());
            self.number = said.from.unwrap_or(self.number);
            // It is later than anything laid over, which says no more of what it says.
            for layer in &mut self.layers {
                let of = &mut layer.said;
                of.shown = of.shown.filter(|_| said.shown.is_none());
                of.counted = of.counted.filter(|_| said.counted.is_none());
                of.written = of.written.take().filter(|_| said.written.is_none());
                layer.counter = layer.counter.filter(|_| said.from.is_none());
            }
            self.by = Some((self.when, by));
            return;
        };
        let mut said = said.clone();
        said.written = said.written.filter(|w| !w.trim().is_empty());
        self.layers.push(Layer { counter: said.from, said, by, when: self.when, until });
    }

    /// Lets go of what holds no more where a page, or an element, begins with a thing of the row.
    fn ends(&mut self, page: Option<usize>, first: usize) {
        self.layers.retain(|layer| match layer.until {
            Until::Page(on) => page == Some(on),
            Until::Item(end) => first < end,
        });
    }

    fn now(&self, begun: Vec<By>) -> Numbered {
        let over = self.layers.iter().rev();
        let last_by = over.clone().map(|l| (l.when, &l.by)).chain(self.by.as_ref().map(|(when, by)| (*when, by)));
        Numbered {
            shown: over.clone().find_map(|l| l.said.shown).unwrap_or(self.shown),
            counted: over.clone().find_map(|l| l.said.counted).unwrap_or(self.counted),
            number: over.clone().find_map(|l| l.counter).unwrap_or(self.number),
            written: over.clone().find_map(|l| l.said.written.clone()).unwrap_or_else(|| self.written.clone()),
            by: last_by.max_by_key(|(when, _)| *when).map(|(_, by)| by.clone()),
            begun,
        }
    }

    /// A page was counted: every number that holds goes on.
    fn count(&mut self) {
        self.number += 1;
        for counter in self.layers.iter_mut().filter_map(|l| l.counter.as_mut()) {
            *counter += 1;
        }
    }
}

/// Where each element ends in the row, with all that is under it.
fn ends_of(read: &Read) -> Vec<usize> {
    let mut ends: Vec<usize> = read.elements.iter().map(|e| e.items.end).collect();
    for n in (0..read.elements.len()).rev() {
        let element = &read.elements[n];
        if let Some(over) = element.over.filter(|over| *over < n && !element.notes) {
            ends[over] = ends[over].max(ends[n]);
        }
    }
    ends
}

/// The first element that is a level and stands in no other part.
pub(crate) fn first_level(read: &Read) -> Option<usize> {
    let other = |n: usize| read.elements[n].is.as_ref().is_some_and(|is| is.is_other());
    (0..read.elements.len()).find(|&n| {
        let is_level = read.elements[n].is.as_ref().is_some_and(|is| is.level.is_some());
        is_level && !std::iter::successors(Some(n), |&n| read.elements[n].over).any(other)
    })
}

/// What is said where an element begins, of the design and then of the element itself, each with until when it holds:
/// none for from there on. What is said of the page that it begins on alone is left out where that is not told.
fn at_element(
    design: &Design,
    read: &Read,
    n: usize,
    ends: &[usize],
    levels: Option<usize>,
    page: Option<usize>,
) -> Vec<(PageNumbers, By, Option<Until>)> {
    let mut out = Vec::new();
    let design_said = |key: &str| design.numbering.get(key).cloned();
    if levels == Some(n)
        && let Some(said) = design_said(LEVELS)
    {
        out.push((said, By::Design { key: LEVELS.into() }, None));
    }
    let id = read.elements[n].is.as_ref().map(|is| is.id.to_string()).filter(|id| id != ALL && id != LEVELS);
    if let Some((id, said)) = id.and_then(|id| Some((id.clone(), design_said(&id)?))) {
        out.push((said, By::Design { key: id }, Some(Until::Item(ends[n]))));
    }
    for one in read.numbering.iter().filter(|one| one.at == NumbersAt::Element(n)) {
        let until = match (one.holds, page) {
            (NumbersHold::Page, None) => continue,
            (NumbersHold::Page, Some(page)) => Some(Until::Page(page)),
            (NumbersHold::On, _) => None,
            (NumbersHold::In, _) => Some(Until::Item(ends[n])),
        };
        out.push((one.said.clone(), By::Adjusted { id: one.id.clone() }, until));
    }
    out
}

/// The elements in the order they begin in the running text: not the notes at the end, nor what a box carries.
fn in_text(read: &Read) -> Vec<usize> {
    let mut out: Vec<usize> = (0..read.elements.len())
        .filter(|&n| {
            let e = &read.elements[n];
            let item = read.items.get(e.items.start);
            !e.notes && !e.apart && !e.in_own && item.is_none_or(|i| i.lane == Lane::Text || e.pages.is_some())
        })
        .collect();
    out.sort_by_key(|&n| read.elements[n].items.start);
    out
}

/// How every page is numbered.
pub fn of(read: &Read, pages: &[Page], design: &Design) -> Vec<Numbered> {
    let (ends, levels) = (ends_of(read), first_level(read));
    let mut coming = in_text(read).into_iter().peekable();
    let mut lettered: Vec<Vec<&NumbersSaid>> = vec![Vec::new(); pages.len()];
    for one in &read.numbering {
        if let NumbersAt::Letter(item, at) = one.at
            && let Some(page) = pages.iter().position(|page| page.has(item, at))
        {
            lettered[page].push(one);
        }
    }
    let mut counting = Counting::new();
    let mut out = Vec::with_capacity(pages.len());
    for (n, page) in pages.iter().enumerate() {
        counting.ends(Some(n), page.from.at.item);
        let mut begun = Vec::new();
        let mut lay = |said: &PageNumbers, by: By, until: Option<Until>| {
            begun.push(by.clone());
            counting.lay(said, by, until);
        };
        if n == 0
            && let Some(all) = design.numbering.get(ALL)
        {
            lay(all, By::Design { key: ALL.into() }, None);
        }
        // A page left empty so that an element begins at the other side is still of what came before.
        if !page.is_left_empty() {
            while let Some(element) = coming.next_if(|&e| page.next.at.is_past(read.elements[e].items.start)) {
                for (said, by, until) in at_element(design, read, element, &ends, levels, Some(n)) {
                    lay(&said, by, until);
                }
            }
        }
        for one in &lettered[n] {
            let until = (one.holds == NumbersHold::Page).then_some(Until::Page(n));
            lay(&one.said, By::Adjusted { id: one.id.clone() }, until);
        }
        let now = counting.now(begun);
        if now.counted {
            counting.count();
        }
        out.push(now);
    }
    out
}

/// How the pages are numbered where an element begins, for a kind of file that numbers them itself.
#[derive(Debug, Clone, PartialEq)]
pub struct InFiles {
    /// How it is written, by an example.
    pub written: String,
    /// The number of its first page, where that is said there.
    pub from: Option<u32>,
    pub shown: bool,
    /// Its pages are counted: where they are not, the file counts them all the same.
    pub counted: bool,
}

/// Where the numbers of pages are another than before an element, how they are there, by the number of each element:
/// all that the design and the elements say, worked out as for the pages, with nothing that is said of one page.
pub fn in_files(read: &Read, design: &Design) -> Vec<Option<InFiles>> {
    let (ends, levels) = (ends_of(read), first_level(read));
    let mut counting = Counting::new();
    if let Some(all) = design.numbering.get(ALL) {
        counting.lay(all, By::Design { key: ALL.into() }, None);
    }
    let first = counting.now(Vec::new());
    let mut was = (first.written, first.shown, first.counted);
    let mut out = vec![None; read.elements.len()];
    for n in in_text(read) {
        counting.ends(None, read.elements[n].items.start);
        let said = at_element(design, read, n, &ends, levels, None);
        let from = said.iter().rev().find_map(|(said, ..)| said.from);
        for (said, by, until) in said {
            counting.lay(&said, by, until);
        }
        let now = counting.now(Vec::new());
        let is = (now.written, now.shown, now.counted);
        if is != was || from.is_some() {
            out[n] = Some(InFiles { written: is.0.clone(), from, shown: is.1, counted: is.2 });
        }
        was = is;
    }
    out
}
