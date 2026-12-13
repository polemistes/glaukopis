//! The texts of a document, each a way through the one row of its things:
//! the running text; the other of two texts that stand beside each other, in
//! the same box or in one of its own; and what each box carries. A thing
//! keeps its place in the row whatever text it is of, so that a change is
//! found where it was made.

use std::collections::{HashMap, HashSet};
use std::hash::{Hash, Hasher};
use std::ops::Range;

use super::reading::{Cargo, Lane, Read, What};

/// What is before a thing and after it in its own text.
#[derive(Debug, Clone, Copy)]
struct Link {
    before: Option<usize>,
    after: Option<usize>,
}

#[derive(Debug, Default)]
pub struct Rows {
    links: Vec<Link>,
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
    /// Where the text that goes beside the pages of each begins.
    beside: HashMap<usize, usize>,
    /// The things of each element with all that is under it.
    under: Vec<Range<usize>>,
    /// How many elements that have pages of their own end right before each thing.
    ended: HashMap<usize, usize>,
}

/// Tells one text from another.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
enum Way {
    Text,
    Right(usize),
    Beside(usize),
    Box(usize),
}

impl Rows {
    pub fn of(read: &Read) -> Rows {
        let mut out = Rows { carried: vec![None; read.carried.len()], ..Rows::default() };
        let mut last: HashMap<Way, usize> = HashMap::new();
        let mut on = None;
        let mut come: HashSet<Option<usize>> = HashSet::new();
        for (n, item) in read.items.iter().enumerate() {
            let here = read.elements.get(item.element).and_then(|e| e.on);
            match out.runs.last_mut().filter(|_| here == on) {
                Some(run) => run.end = n + 1,
                None => {
                    out.runs.push(n..n + 1);
                    out.again.push(!come.insert(here));
                }
            }
            on = here;
            let run = out.runs.len() - 1;
            out.run.push(run);
            let way = match (item.lane, item.pair) {
                (Lane::Text, _) => Way::Text,
                (Lane::Right, pair) => Way::Right(pair.unwrap_or(usize::MAX)),
                (Lane::Beside, _) => Way::Beside(run),
                (Lane::Box(of), _) => Way::Box(of),
            };
            let before = last.insert(way, n);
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
                Way::Beside(run) if before.is_none() => _ = out.beside.insert(run, n),
                _ => {}
            }
        }
        out.under = read.elements.iter().map(|e| e.items.clone()).collect();
        for (n, element) in read.elements.iter().enumerate().rev() {
            if let Some(over) = element.over {
                out.under[over].end = out.under[over].end.max(out.under[n].end);
            }
        }
        for (under, _) in out.under.iter().zip(&read.elements).filter(|(_, e)| e.pages.is_some()) {
            *out.ended.entry(under.end).or_default() += 1;
        }
        out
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
    pub fn run(&self, item: usize) -> Option<usize> {
        self.run.get(item).copied()
    }

    /// The things of such a stretch, and where the text begins that goes beside its pages.
    pub fn in_run(&self, run: usize) -> Range<usize> {
        self.runs.get(run).cloned().unwrap_or_default()
    }

    /// The text comes back with a thing to the pages of an element that it has been on.
    pub fn comes_back(&self, item: usize) -> bool {
        self.run(item).is_some_and(|run| self.again[run])
    }

    pub fn beside(&self, run: usize) -> Option<usize> {
        self.beside.get(&run).copied()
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
            Lane::Beside => (2u8, first).hash(h),
            Lane::Box(n) => {
                let carried = &read.carried[n];
                (3u8, first, carried.on).hash(h);
                match &carried.cargo {
                    Cargo::Name => 0u8.hash(h),
                    Cargo::Picture => 1u8.hash(h),
                    Cargo::Part(names) => names.hash(h),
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
