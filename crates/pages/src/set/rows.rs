//! The texts of a document, each a way through the one row of its things:
//! the running text; the other of two texts that stand beside each other in
//! the same box; and what each box carries. A thing
//! keeps its place in the row whatever text it is of, so that a change is
//! found where it was made.
//!
//! What a box names has boxes on pages of any element, and so a way of its
//! own through the document: the pages it stops at ([`Stop`]), in their order.

use std::collections::{HashMap, HashSet};
use std::hash::{Hash, Hasher};
use std::ops::Range;

use crate::read::carried::Pages;
use crate::read::reading::{Cargo, Item, Lane, Read, What};

/// What is before a thing and after it in its own text.
#[derive(Debug, Clone, Copy)]
struct Link {
    before: Option<usize>,
    after: Option<usize>,
}

/// A page that has a box for something that is named: in which of the
/// stretches that stand on the pages of one element, the how manyeth of the
/// designs there, and whether all pages after it there are like it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Stop {
    pub run: usize,
    pub nth: usize,
    pub goes_on: bool,
}

/// The stretch of a thing that a box names, which is no part of the text about it.
const NONE: usize = usize::MAX;

#[derive(Debug, Default)]
pub struct Rows {
    links: Vec<Link>,
    /// The text that each thing is of.
    ways: Vec<Way>,
    /// Of every two texts that stand beside each other, where the first
    /// begins and where the other does.
    pairs: Vec<(Option<usize>, Option<usize>)>,
    /// Where what each box carries begins.
    carried: Vec<Option<usize>>,
    /// The stretches of things that stand on the pages of one element after
    /// one another, and which of them each is in. Those of an element, and of
    /// the document, may be several: where one that stands between has its own.
    runs: Vec<Range<usize>>,
    run: Vec<usize>,
    /// Whether there was one before each on the pages of the same element.
    again: Vec<bool>,
    /// The things of each element with all that is under it.
    under: Vec<Range<usize>>,
    /// Where the running text begins.
    first: Option<usize>,
    /// The first of the stretches is none of the row: the pages of the
    /// document that are laid for what they carry, before all that has others.
    laid: bool,
    /// The element whose pages each stretch stands on, and whether anything of the text is in it that has some.
    on: Vec<Option<usize>>,
    solid: Vec<bool>,
    /// What boxes name, by its number in [`Read::carried`], and the pages that each stops at.
    given: Vec<usize>,
    stops: HashMap<usize, Vec<Stop>>,
    /// How many elements that have pages of their own end right before each thing.
    ended: HashMap<usize, usize>,
}

/// Tells one text from another: the running text, the other of two that
/// stand beside each other in one box, which is put in with it, and what a
/// box carries.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub(super) enum Way {
    Text,
    Right(usize),
    Box(usize),
}

impl Rows {
    pub fn of(read: &Read) -> Rows {
        let mut out = Rows { carried: vec![None; read.carried.len()], ..Rows::default() };
        let mut last: HashMap<Way, usize> = HashMap::new();
        let mut on = None;
        let mut come: HashSet<Option<usize>> = HashSet::new();
        let on_pages_of = |item: &Item| read.elements.get(item.element).and_then(|e| e.on);
        let is_given = |of: usize| read.carried[of].cargo.is_given();
        // What is the same on every page goes no way through the document.
        out.given = (0..read.carried.len()).filter(|&of| is_given(of) && !read.carried[of].same).collect();
        if !out.given.is_empty() {
            let first = read.items.iter().find(|item| item.lane == Lane::Text);
            let last = read.pages.designs.len().saturating_sub(1);
            let names = |nth: usize| out.given.iter().any(|&of| stops_on(&read.pages, nth, &read.carried[of].cargo));
            out.laid = match first {
                Some(item) => on_pages_of(item).is_some() && (0..last).any(names),
                None => true,
            };
            if out.laid {
                out.runs.push(0..0);
                (out.on, out.solid) = (vec![None], vec![true]);
                out.again.push(!come.insert(None));
            }
        }
        // Of two that stand beside each other the other is named with the first.
        let mut named = false;
        for (n, item) in read.items.iter().enumerate() {
            let here = on_pages_of(item);
            named = match item.lane {
                Lane::Right => named,
                Lane::Box(of) => is_given(of),
                Lane::Text => false,
            };
            let run = if named {
                NONE
            } else {
                match out.runs.last_mut().filter(|_| here == on) {
                    Some(run) => run.end = n + 1,
                    None => {
                        out.runs.push(n..n + 1);
                        out.again.push(!come.insert(here));
                        out.on.push(here);
                        out.solid.push(false);
                    }
                }
                on = here;
                let run = out.runs.len() - 1;
                out.solid[run] |= item.lane == Lane::Text && !matches!(item.what, What::Empty | What::Break(_));
                run
            };
            out.run.push(run);
            let way = match (item.lane, item.pair) {
                (Lane::Text, _) => Way::Text,
                (Lane::Right, pair) => Way::Right(pair.unwrap_or(usize::MAX)),
                (Lane::Box(of), _) => Way::Box(of),
            };
            let before = last.insert(way, n);
            out.ways.push(way);
            out.links.push(Link { before, after: None });
            if let Some(before) = before {
                out.links[before].after = Some(n);
            }
            if let Some(pair) = item.pair {
                if out.pairs.len() <= pair {
                    out.pairs.resize(pair + 1, (None, None));
                }
                let of = &mut out.pairs[pair];
                let side = if item.lane == Lane::Right { &mut of.1 } else { &mut of.0 };
                // Where the other has a box of its own there is none beside the first here.
                if side.is_none() {
                    *side = Some(n);
                }
            }
            match way {
                Way::Box(of) if before.is_none() => out.carried[of] = Some(n),
                _ => {}
            }
        }
        out.under = read.elements.iter().map(|e| e.items.clone()).collect();
        for (n, element) in read.elements.iter().enumerate().rev() {
            if let Some(over) = element.over {
                out.under[over].end = out.under[over].end.max(out.under[n].end);
            }
        }
        out.first = read.items.iter().position(|item| item.lane == Lane::Text);
        out.go_through(read, &last);
        for (under, _) in out.under.iter().zip(&read.elements).filter(|(_, e)| e.pages.is_some()) {
            *out.ended.entry(under.end).or_default() += 1;
        }
        out
    }

    /// Finds the pages that what is named stops at. What has none, though it
    /// is out of the text it was written in, stands after the last of the text;
    /// but what was in no text is on no page.
    fn go_through(&mut self, read: &Read, last: &HashMap<Way, usize>) {
        let mut end = last.get(&Way::Text).copied();
        for &of in &self.given {
            let Some(first) = self.carried[of] else { continue };
            let mut stops = Vec::new();
            for run in (0..self.runs.len()).filter(|&run| self.solid[run]) {
                let own = self.on[run].and_then(|n| read.elements[n].pages.as_deref());
                let pages = own.unwrap_or(&read.pages);
                let last = pages.designs.len().saturating_sub(1);
                // Where the text comes back to the pages of an element, those that come once have come.
                let from = if self.again[run] { last } else { 0 };
                let there = (from..=last).filter(|&nth| stops_on(pages, nth, &read.carried[of].cargo));
                stops.extend(there.map(|nth| Stop { run, nth, goes_on: nth == last }));
            }
            // What a box names that was drawn on one page waits for that page, wherever it comes.
            let drawn = read.carried[of].cargo.id().is_some_and(|id| read.drawn.contains_key(id));
            // What is in no text stands in none either.
            if stops.is_empty() && !drawn && !read.carried[of].apart {
                match end {
                    Some(before) => (self.links[before].after, self.links[first].before) = (Some(first), Some(before)),
                    None => self.first = Some(first),
                }
                end = last.get(&Way::Box(of)).copied();
            }
            self.stops.insert(of, stops);
        }
    }

    /// The text that a thing is of, where texts are tied: the other of two that stand beside each other in one box
    /// is of that which the first is of, with which it is put in.
    pub(super) fn text_of(&self, item: usize) -> Way {
        match self.ways.get(item) {
            Some(Way::Right(pair)) => {
                let first = self.pairs.get(*pair).and_then(|p| p.0);
                first.and_then(|n| self.ways.get(n)).copied().unwrap_or(Way::Text)
            }
            Some(way) => *way,
            None => Way::Text,
        }
    }

    /// Where the running text begins.
    pub fn first(&self) -> Option<usize> {
        self.first
    }

    /// Pages of the document that are laid for what they carry stand before the first of the text.
    pub fn begins_laid(&self) -> bool {
        self.laid
    }

    /// What boxes name, by its number in [`Read::carried`].
    pub fn given(&self) -> &[usize] {
        &self.given
    }

    /// Whether the design has a page with a box for something that is named.
    pub fn has_stops(&self, of: usize) -> bool {
        self.stops.get(&of).is_some_and(|stops| !stops.is_empty())
    }

    /// The first page that something named stops at.
    pub fn first_stop(&self, of: usize) -> Option<Stop> {
        self.stops.get(&of)?.first().copied()
    }

    /// The pages that have a box for something named and come after the `nth` of a stretch.
    pub fn stops_after(&self, of: usize, run: usize, nth: usize) -> impl Iterator<Item = &Stop> {
        let after = move |stop: &&Stop| (stop.run, stop.nth) > (run, nth) || (stop.run == run && stop.goes_on);
        self.stops.get(&of).into_iter().flatten().filter(after)
    }

    /// Pages of a stretch are made for something named when the text of that
    /// has ended, from the `nth` on: where one of them has a box for it that
    /// comes once, or all do and nothing after the stretch has one.
    pub fn asks_for_pages(&self, of: usize, run: usize, nth: usize) -> bool {
        let Some(all) = self.stops.get(&of) else { return false };
        let further = all.iter().any(|stop| stop.run > run);
        all.iter().any(|stop| stop.run == run && if stop.goes_on { !further } else { stop.nth >= nth })
    }

    /// The last stretch before a thing that has text on pages of its own, or that is laid.
    pub fn run_before(&self, item: usize) -> Option<usize> {
        let to = self.run(item).unwrap_or(self.runs.len());
        (0..to).rev().find(|&run| self.solid[run])
    }

    /// The element whose pages a stretch stands on.
    pub fn on_run(&self, run: usize) -> Option<usize> {
        self.on.get(run).copied().flatten()
    }

    pub fn before(&self, item: usize) -> Option<usize> {
        self.links.get(item)?.before
    }

    pub fn after(&self, item: usize) -> Option<usize> {
        self.links.get(item)?.after
    }

    /// Where two texts that stand beside each other in one box begin, where they do.
    pub fn pair(&self, pair: usize) -> Option<(usize, usize)> {
        let (left, right) = *self.pairs.get(pair)?;
        Some((left?, right?))
    }

    /// Where what a box carries begins.
    pub fn carried(&self, of: usize) -> Option<usize> {
        self.carried.get(of).copied().flatten()
    }

    /// Which of the stretches a thing is in that stand on the pages of one element after one another.
    /// None of what a box names.
    pub fn run(&self, item: usize) -> Option<usize> {
        self.run.get(item).copied().filter(|&run| run != NONE)
    }

    /// The text comes back with a thing to the pages of an element that it has been on.
    pub fn comes_back(&self, item: usize) -> bool {
        self.run(item).is_some_and(|run| self.again[run])
    }

    /// The things of an element with all that is under it.
    pub fn under(&self, element: usize) -> Range<usize> {
        self.under.get(element).cloned().unwrap_or_default()
    }

    /// What of a thing's place among the texts tells it from another: which
    /// text it is of, whether that begins with it, which pages it is on, and
    /// whether some end before it or the text comes back to them. An element may come to hold more or less
    /// than it did with nothing in it being another, and a page that was made
    /// of all that it holds is then to be made again.
    pub fn mark<H: Hasher>(&self, read: &Read, item: usize, h: &mut H) {
        let of = &read.items[item];
        let first = self.before(item).is_none();
        match of.lane {
            Lane::Text => (0u8, matches!(of.what, What::Opening(_))).hash(h),
            Lane::Right => (1u8, first).hash(h),
            Lane::Box(n) => {
                let carried = &read.carried[n];
                (3u8, first, carried.on).hash(h);
                match &carried.cargo {
                    Cargo::Name => 0u8.hash(h),
                    Cargo::Number => 1u8.hash(h),
                    Cargo::Part(names) => names.hash(h),
                    // How many boxes are drawn for it, of which the first has it begin and the next what is left:
                    // whatever has a part in where it goes on looks at its first thing (`look_at_named`).
                    Cargo::Element(id) => (2u8, id, read.drawn.get(id)).hash(h),
                    Cargo::Figure(id) => (3u8, id, read.drawn.get(id)).hash(h),
                }
                // Where else it stops is told by whose pages those are, and not by how many come before.
                for stop in self.stops.get(&n).into_iter().flatten() {
                    let on = self.on_run(stop.run).and_then(|on| read.elements[on].id.as_deref());
                    (on, stop.nth, stop.goes_on).hash(h);
                }
            }
        }
        let begins =
            of.pair.and_then(|pair| self.pairs.get(pair)).is_some_and(|p| p.0 == Some(item) || p.1 == Some(item));
        (of.pair.is_some(), begins).hash(h);
        let pages = read.elements.get(of.element).and_then(|e| e.on).and_then(|n| read.elements[n].pages.as_ref());
        pages.map(|p| &p.designs).hash(h);
        // A design that holds within an element is another where anything in it is.
        if let Some(by) = pages.and_then(|p| read.designs.get(p.by.checked_sub(1)?)) {
            by.mark.hash(h);
        }
        (self.ended.get(&item), self.comes_back(item)).hash(h);
    }
}

/// The `nth` of some pages has a box that names this.
fn stops_on(pages: &Pages, nth: usize, cargo: &Cargo) -> bool {
    pages.given(nth).iter().any(|of| !of.how.same && cargo.is_named_by(&of.carries))
}
