//! Where everything stands that words lead to, and what only the pages can say
//! of what is in the text: the numbers of pages, the counts of what stands
//! in several texts, and the numbers of notes that are counted from 1 on every page.
//!
//! None of them is known before all pages are made, and none has any part in
//! how they are made. A number of a page has its noughts in the lines
//! ([`Field`]), and is put in their place as a line is drawn, or its map
//! asked for: what the number is wider than its noughts, or narrower, the
//! spaces of the line take up, or what fills its tab. So of a document that is
//! changed no page is made again for its numbers; one that comes to say
//! another is seen to be another by its stamp. What a page says so is
//! [`Running::says`].
//!
//! An element stands where its name does, or else the first of what is
//! printed of it; one with nothing printed of itself where what is under it
//! begins. A count and words that are made a target stand on the line that they
//! begin on, as the sign of a note does; but a count in a caption stands where the
//! image or the table does that it is of. What is printed nowhere has no page.
//!
//! [`Field`]: crate::read::ready::Field
//! [`Running::says`]: super::running::Running::says

use std::cell::OnceCell;
use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
use std::ops::Range;

use super::blocks::is_hung;
use super::flow::{Flow, Of, Stands};
use super::paging::Page;
use super::same;
use super::source::{self, At, Spot};
use crate::read::counting::Written;
use crate::read::fields::{Count, Late};
use crate::read::reading::{ByPage, Item, Note, Place, Step, What};
use crate::read::ready::{Came, Ready, To};

/// What stands where the number of a page is to be that nothing is printed on.
pub const NOWHERE: &str = "?";

/// What has an id in the document.
#[derive(Debug, Clone, Copy)]
enum Named {
    Element(usize),
    /// A thing of the row, or one of those that stand beside each other there.
    Item(usize, Option<usize>),
    /// An image in a cell of a table: by the thing of the row, and which it is of what is in its cells.
    Cell(usize, usize),
    /// What has a count.
    Count(usize),
}

/// Where everything stands on the pages.
pub(crate) struct Where<'a> {
    pub flow: &'a Flow,
    pub pages: &'a [Page],
    /// Of every thing in the row, and of every note, the first that is seen of it.
    items: Vec<Option<At<'a>>>,
    notes: Vec<Option<At<'a>>>,
    ids: OnceCell<HashMap<&'a str, Named>>,
    within: OnceCell<HashMap<To, Within<'a>>>,
}

/// Where something stands in a text, as the sign of a note does, a count, and words that are made a target: the text,
/// how far into that, and the line it begins on.
struct Within<'a> {
    of: Of,
    letter: usize,
    line: Option<At<'a>>,
    /// The pages after that of the line on which it is printed again, as what is in the head of a table.
    again: Vec<usize>,
}

impl<'a> Where<'a> {
    pub fn of(flow: &'a Flow, pages: &'a [Page]) -> Where<'a> {
        let mut items = vec![None; flow.read.items.len()];
        let mut notes = vec![None; flow.read.notes.len()];
        for at in source::all_put(pages).filter(|at| is_seen(&at.put.what)) {
            let there = match flow.note(at.put.of) {
                Some(note) => &mut notes[note],
                None => &mut items[at.put.of.item()],
            };
            // The first line of a text that goes from a box to one that is drawn before it comes after others of it.
            let is_later = |of: &At| match (&of.put.what, &at.put.what) {
                (Stands::Line(of_it), Stands::Line(line)) => of.put.of == at.put.of && of_it.start > line.start,
                _ => false,
            };
            if there.as_ref().is_none_or(is_later) {
                *there = Some(at);
            }
        }
        Where { flow, pages, items, notes, ids: OnceCell::new(), within: OnceCell::new() }
    }

    /// The first that is seen of what words lead to; none of an address, and
    /// none of what is printed nowhere.
    pub fn find(&self, to: &To) -> Option<At<'a>> {
        match to {
            To::Address(_) => None,
            To::Thing(id) => match self.named(id) {
                Some(Named::Element(n)) => self.element(n),
                Some(Named::Item(item, nth)) => self.item(item, nth),
                Some(Named::Cell(item, nth)) => {
                    let mut all = source::all_put(self.pages);
                    all.find(|at| at.put.of == Of::Cell { item, nth }).or_else(|| self.item(item, None))
                }
                Some(Named::Count(n)) => self.find(&To::Count(n)),
                None => self.within(to)?.line,
            },
            To::Element(n) => self.element(*n),
            To::Count(n) => self.count_in_text(*n).and_then(|within| within.line).or_else(|| self.count(*n)),
            To::Note(n) => match self.flow.read.notes.get(*n)?.at_end {
                Some(item) => self.item(item, None),
                None => self.notes[*n],
            },
            To::Call(_) => self.within(to)?.line,
            To::Work(element, key) => self.item(*self.flow.read.works.get(&(*element, key.clone()))?, None),
        }
    }

    /// On which page something stands, by its place among them. An element
    /// with nothing on its pages is on the first that it has of its own.
    pub fn page(&self, to: &To) -> Option<usize> {
        self.find(to).map(|at| at.page).or_else(|| {
            let element = match to {
                To::Element(n) => *n,
                To::Thing(id) => match self.named(id)? {
                    Named::Element(n) => n,
                    Named::Item(..) | Named::Cell(..) | Named::Count(_) => return None,
                },
                _ => return None,
            };
            self.pages.iter().position(|page| page.opens && page.on == Some(element))
        })
    }

    /// Where something is written, and where it stands, with the letter there that is meant.
    pub fn written(&self, to: &To) -> Option<(Spot, At<'a>, Option<u32>)> {
        let at = self.find(to)?;
        let read = &self.flow.read;
        let of = at.put.of;
        // A citation that the style made a note of is written where it stands in the text.
        let spot_of = |of: Of, at: u32| {
            let source = source::source_of(self.flow, of)?;
            Some(Spot { place: source.place, at: source.made.unwrap_or(at) })
        };
        let of_element = |n: usize| Place { element: read.elements[n].id.clone(), steps: vec![Step::Name] };
        let start = |place: Place| Some(Spot { place, at: 0 });
        // What stands in a text is there where it begins.
        let in_text = |to: &To| {
            let within = self.within(to)?;
            let source = source::as_read(self.flow, within.of)?.ready.source(within.letter);
            Some((spot_of(within.of, source)?, at, Some(source)))
        };
        let of_count = |n: usize| {
            let start = || Some((start(read.counts.get(n)?.place.clone())?, at, None));
            self.count_in_text(n).and_then(|_| in_text(&To::Count(n))).or_else(start)
        };
        let spot = match to {
            To::Address(_) => None,
            To::Element(n) => start(of_element(*n)),
            To::Count(n) => return of_count(*n),
            To::Thing(id) => match self.named(id) {
                None => return in_text(to),
                Some(Named::Count(n)) => return of_count(n),
                Some(Named::Element(n)) => start(of_element(n)),
                Some(Named::Item(item, None)) => start(read.items[item].place.clone()),
                Some(Named::Item(item, Some(nth))) => {
                    start(self.flow.shown(Of::Picture { item, nth }).unwrap_or(&read.items[item]).place.clone())
                }
                Some(Named::Cell(item, nth)) => {
                    start(self.flow.shown(Of::Cell { item, nth }).unwrap_or(&read.items[item]).place.clone())
                }
            },
            To::Note(_) => spot_of(of, 0),
            To::Call(_) => return in_text(to),
            To::Work(..) => start(read.items[of.item()].place.clone()),
        };
        Some((spot?, at, None))
    }

    fn item(&self, item: usize, nth: Option<usize>) -> Option<At<'a>> {
        let first = (*self.items.get(item)?)?;
        let Some(nth) = nth else { return Some(first) };
        // Those beside each other stand in one box, but where they are higher together than a page: then they are set
        // under each other, and may stand on several.
        let of = Of::Picture { item, nth };
        let beside = first.piece.filled.things.iter().find(|put| put.of == of).map(|put| At { put, ..first });
        beside.or_else(|| source::all_put(self.pages).find(|at| at.put.of == of))
    }

    /// Where a count stands in a text: nothing of one in a caption, which is shown with what that is of.
    fn count_in_text(&self, n: usize) -> Option<&Within<'a>> {
        self.within(&To::Count(n)).filter(|within| !matches!(within.of, Of::Kept { .. } | Of::Caption { .. }))
    }

    /// The first that is seen of the thing of the row, or of the note, that has a count: where that stands on no line
    /// of its own.
    fn count(&self, n: usize) -> Option<At<'a>> {
        let read = &self.flow.read;
        let count = read.counts.get(n)?;
        let place = &count.place;
        if let Some(note) = read.notes.iter().position(|note| note.place == *place) {
            return self.find(&To::Note(note));
        }
        let steps = |item: &Item| !item.place.steps.is_empty() && place.steps.starts_with(&item.place.steps);
        let has = |item: &Item| steps(item) || item.all_kept().any(steps);
        let is_there = |item: &usize| has(&read.items[*item]);
        let item = read.elements.get(count.element)?.items.clone().find(is_there)?;
        // Of those beside each other it is that which has it, where it is not said of all of them.
        let nth = match &read.items[item].what {
            What::Row(all) => all.iter().filter(|one| is_hung(&one.what)).position(has),
            _ => None,
        };
        nth.and_then(|nth| self.item(item, Some(nth))).or_else(|| self.item(item, None))
    }

    fn element(&self, n: usize) -> Option<At<'a>> {
        let read = &self.flow.read;
        let own = read.elements.get(n)?.items.clone();
        let name = own.clone().find(|&item| read.items[item].place.steps == [Step::Name]);
        // What was put off, or is carried by a box, may stand after what was written after it.
        let first = |of: Range<usize>| {
            let all = of.filter_map(|item| Some((item, self.items[item]?)));
            all.min_by_key(|(item, at)| (at.page, *item)).map(|(_, at)| at)
        };
        name.and_then(|item| self.items[item]).or_else(|| first(own)).or_else(|| first(self.flow.rows.under(n)))
    }

    fn named(&self, id: &str) -> Option<Named> {
        let ids = self.ids.get_or_init(|| {
            let mut out = HashMap::new();
            let read = &self.flow.read;
            for (n, element) in read.elements.iter().enumerate() {
                if let Some(id) = element.id.as_deref() {
                    out.entry(id).or_insert(Named::Element(n));
                }
            }
            for (n, item) in read.items.iter().enumerate() {
                if let What::Row(all) = &item.what {
                    for (nth, one) in all.iter().filter(|one| is_hung(&one.what)).enumerate() {
                        ids_in(one, &mut |id| _ = out.entry(id).or_insert(Named::Item(n, Some(nth))));
                    }
                }
                for nth in 0..self.flow.cells(n) {
                    if let Some(What::Picture(of)) = self.flow.shown(Of::Cell { item: n, nth }).map(|one| &one.what) {
                        out.entry(&*of.id).or_insert(Named::Cell(n, nth));
                    }
                }
                ids_in(item, &mut |id| _ = out.entry(id).or_insert(Named::Item(n, None)));
            }
            for (n, count) in read.counts.iter().enumerate().filter(|(_, count)| !count.id.is_empty()) {
                out.entry(&*count.id).or_insert(Named::Count(n));
            }
            out
        });
        ids.get(id).copied()
    }

    /// Where something stands in a text: the first of it, where that is in several.
    fn within(&self, to: &To) -> Option<&Within<'a>> {
        let all = self.within.get_or_init(|| {
            let mut out: HashMap<To, Within> = HashMap::new();
            let mut held: HashMap<Of, Vec<(To, usize)>> = HashMap::new();
            for of in (0..self.flow.read.items.len()).flat_map(|item| source::texts_of(self.flow, item)) {
                let Some(text) = source::as_read(self.flow, of) else { continue };
                let notes = text.ready.notes.iter().map(|&(note, at)| (To::Call(note), at));
                for (to, letter) in notes.chain(text.ready.stands.iter().cloned()) {
                    // Those of a note at the end are come to where that is called, and where it stands.
                    if out.contains_key(&to) {
                        continue;
                    }
                    out.insert(to.clone(), Within { of, letter, line: None, again: Vec::new() });
                    held.entry(of).or_default().push((to, letter));
                }
            }
            for at in source::all_put(self.pages) {
                let Stands::Line(line) = &at.put.what else { continue };
                for (to, letter) in held.get(&at.put.of).into_iter().flatten() {
                    let Some(within) = out.get_mut(to) else { continue };
                    if *letter >= line.next {
                        continue;
                    }
                    // The first of its lines that does not end before it, which need not come first of them: the text may go
                    // from a box to one that is drawn before it. What stands in the large letters that a paragraph begins
                    // with is in none.
                    let is_later = |of: &At| matches!(&of.put.what, Stands::Line(of) if of.next > line.next);
                    match &within.line {
                        Some(of) if !is_later(of) => {
                            if at.page > of.page && line.start <= *letter {
                                within.again.push(at.page);
                            }
                        }
                        _ => within.line = Some(at),
                    }
                }
            }
            out
        });
        all.get(to)
    }
}

/// Something is seen of a thing, and not only what is about it.
fn is_seen(what: &Stands) -> bool {
    matches!(what, Stands::Line(_) | Stands::Picture { .. } | Stands::Table { .. } | Stands::Whole { .. })
}

/// Shows the ids of a thing and of all that stands in it.
fn ids_in<'a>(item: &'a Item, show: &mut dyn FnMut(&'a str)) {
    match &item.what {
        What::Formula(of) => show(&of.id),
        What::Picture(of) => show(&of.id),
        What::Row(all) => all.iter().for_each(|item| ids_in(item, show)),
        What::Table(of) => {
            show(&of.id);
            of.rows.iter().flatten().flat_map(|cell| &cell.items).for_each(|item| ids_in(item, show));
        }
        _ => {}
    }
}

// ---------------------------------------------------------------------------
// The numbers of pages, the counts, and the numbers of notes
// ---------------------------------------------------------------------------

/// What the numbers of pages in the texts of a document are, by what each is the page of, and what those of its counts
/// and of its notes come to that are known only by the pages.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Numbers {
    said: HashMap<To, String>,
    counts: HashMap<usize, String>,
    notes: HashMap<usize, Written>,
    /// How many of them are of what is printed nowhere.
    pub astray: usize,
}

impl Numbers {
    /// Those of a document, where `label` says how a page is numbered; and what the pages with notes at the end say of
    /// where these are called, by their places among the pages, where anything says it.
    pub fn of<'l>(flow: &Flow, pages: &[Page], label: impl Fn(usize) -> &'l str) -> (Numbers, BTreeMap<usize, String>) {
        let mut asked: Vec<&To> = Vec::new();
        let mut of_notes = false;
        flow.read.each_text(&mut |_, text| {
            asked.extend(text.ready.fields.iter().filter_map(|field| match &field.of {
                Late::PageOf(to) => Some(to),
                _ => None,
            }));
            of_notes |= text.ready.fields.iter().any(|field| field.of == Late::Notes);
        });
        let counted = flow.read.counts.iter().any(|count| count.late);
        let noted = flow.read.notes.iter().any(|note| note.by_page.is_some());
        if asked.is_empty() && !counted && !noted && !of_notes {
            return Default::default();
        }
        let stands = Where::of(flow, pages);
        let mut out = Numbers::default();
        for to in asked {
            let known = out.said.contains_key(to);
            if known && out.said[to] != NOWHERE {
                continue;
            }
            let page = if known { None } else { stands.page(to) };
            out.astray += usize::from(page.is_none());
            if !known {
                out.said.insert(to.clone(), page.map_or(NOWHERE, &label).to_owned());
            }
        }
        if counted {
            out.counts = in_order_of_pages(&flow.read.counts, &stands);
        }
        if noted {
            out.notes = by_page(&flow.read.notes, &stands);
        }
        (out, if of_notes { pages_of_notes(&stands, label) } else { BTreeMap::new() })
    }

    /// How many things there are whose pages are said.
    #[cfg(test)]
    pub fn count(&self) -> usize {
        self.said.len()
    }

    /// The number of the page that something is on, as that page has it.
    pub fn say(&self, to: &To) -> &str {
        self.said.get(to).map_or(NOWHERE, String::as_str)
    }

    /// What a count comes to, where that is known only by the pages.
    pub fn counted(&self, n: usize) -> Option<&str> {
        self.counts.get(&n).map(String::as_str)
    }

    /// The number of a note, where it is known only by the pages.
    pub fn of_note(&self, n: usize) -> Option<&Written> {
        self.notes.get(&n)
    }
}

/// The numbers of the notes that are counted from 1 on every page: each on the page where it is called, those of a page in
/// the order that they are read in, which is that in which they stand there. What is in none of the lines of the pages is
/// in a text that is the same on every page, which has the same notes on each. One that is called in the head of a table
/// is printed with its number on every page that the table goes on to: none that is called there has that number too.
fn by_page(notes: &[Note], stands: &Where) -> HashMap<usize, Written> {
    let called = |n: usize| stands.find(&To::Call(n)).map(|at| at.page);
    let of_pages = notes.iter().enumerate().filter_map(|(n, note)| Some((called(n), n, note.by_page.as_ref()?)));
    // Page after page, so that the numbers of those on the pages before are there.
    let mut all: Vec<(Option<usize>, usize, &ByPage)> = of_pages.collect();
    all.sort_by_key(|&(page, n, _)| (page, n));
    let mut counted: HashMap<_, u32> = HashMap::new();
    let mut again: HashSet<_> = HashSet::new();
    let mut out = HashMap::new();
    for (page, n, ByPage { with, sign }) in all {
        let number = counted.entry((with, page)).or_default();
        *number += 1;
        while again.contains(&(with, page, *number)) {
            *number += 1;
        }
        out.insert(n, sign.write(&[*number]));
        let pages = stands.within(&To::Call(n)).into_iter().flat_map(|within| &within.again);
        again.extend(pages.map(|&page| (with, Some(page), *number)));
    }
    out
}

/// Of each page on which notes at the end stand, by its place among the pages, the first and the last page that they are
/// called on, as those are numbered, or the one: a note that goes on from the page before is on both. What is called on no
/// page that has a number says none.
fn pages_of_notes<'l>(stands: &Where, label: impl Fn(usize) -> &'l str) -> BTreeMap<usize, String> {
    let mut called: BTreeMap<usize, (usize, usize)> = BTreeMap::new();
    for at in source::all_put(stands.pages).filter(|at| is_seen(&at.put.what)) {
        let Of::Item(item) = at.put.of else { continue };
        let Some(note) = stands.flow.read.items[item].note else { continue };
        let on = stands.find(&To::Call(note)).map(|call| call.page).filter(|&page| !label(page).is_empty());
        if let Some(on) = on {
            let (first, last) = called.entry(at.page).or_insert((on, on));
            (*first, *last) = ((*first).min(on), (*last).max(on));
        }
    }
    let said = |(first, last): (usize, usize)| match (label(first), label(last)) {
        (first, last) if first == last => first.to_owned(),
        (first, last) => format!("{first}–{last}"),
    };
    called.into_iter().map(|(page, on)| (page, said(on))).collect()
}

/// The numbers of what is counted together and stands in several texts. What stands in one text comes in the order of
/// that, and the texts go with each other as they stand on the pages: the one whose next is on the first page, and there
/// the furthest up, has the next. What is printed nowhere comes after all that is.
fn in_order_of_pages(counts: &[Count], stands: &Where) -> HashMap<usize, String> {
    let mut together: BTreeMap<usize, BTreeMap<Option<usize>, VecDeque<usize>>> = BTreeMap::new();
    for (n, count) in counts.iter().enumerate().filter(|(_, count)| count.late) {
        together.entry(count.with).or_default().entry(count.text).or_default().push_back(n);
    }
    let place = |n: usize| {
        let Some(at) = stands.count(n) else {
            // What is the same on every page is counted on the first that has it.
            let first = stands.flow.read.elements.get(counts[n].element).map(|element| element.items.start);
            let first = first.and_then(|item| same::first_with(stands.flow, stands.pages, item));
            return first.map_or((usize::MAX, 0.0, 0.0), |(page, of)| (page, of.room.y, of.room.x));
        };
        let (x, y) = at.piece.at(at.put);
        (at.page, y, x)
    };
    let places: Vec<_> =
        (0..counts.len()).map(|n| if counts[n].late { place(n) } else { Default::default() }).collect();
    let before = |a: &(usize, f64, f64), b: &(usize, f64, f64)| {
        a.0.cmp(&b.0).then(a.1.total_cmp(&b.1)).then(a.2.total_cmp(&b.2))
    };
    let mut out = HashMap::new();
    for mut texts in together.into_values() {
        let mut next = 1;
        loop {
            let first = texts.values().filter_map(|text| text.front().copied());
            let Some(n) = first.min_by(|a, b| before(&places[*a], &places[*b]).then(a.cmp(b))) else { break };
            texts.get_mut(&counts[n].text).and_then(VecDeque::pop_front);
            out.insert(n, counts[n].write(next));
            next += 1;
        }
    }
    out
}

// ---------------------------------------------------------------------------
// What a letter leads to
// ---------------------------------------------------------------------------

/// Where the letters lead that came from a place in the writer's text, up to
/// another where one is given. Of a place with nothing in it, or that no
/// letter came from, it is asked of what the program put in there, as the sign
/// before a note.
pub(crate) fn lead_of(ready: &Ready, from: u32, to: Option<u32>) -> Option<&To> {
    let upto = to.unwrap_or(from + 1);
    let mut given = None;
    let mut written = false;
    for (at, (first, last, came)) in ready.each_came() {
        let is_given = came == Came::Nothing;
        if if is_given { first != from } else { last <= from || upto <= first } {
            continue;
        }
        written |= !is_given;
        let Some((_, to)) = ready.links.iter().find(|(range, _)| range.contains(&at)) else { continue };
        if !is_given {
            return Some(to);
        }
        given = given.or(Some(to));
    }
    given.filter(|_| !written)
}
