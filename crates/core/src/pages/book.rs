//! A document with its pages, which follow what is changed in it.
//!
//! A page is decided by the state it begins in and by the things it looked
//! at. So after a change the first pages that looked at something that is
//! another are made again, and those after them, until one is to begin in
//! the state an old one began in, past all that was changed: from there on
//! the old ones are right. They come out as if all were made from the start,
//! which `book_tests.rs` holds through hundreds of changes.

use std::ops::Range;

use super::design::Design;
use super::flow::{Flow, Of, State};
use super::paging::{Maker, Page, at_left, pages};
use super::reading::Read;

/// A document, how it looks, and its pages.
#[derive(Debug)]
pub struct Book {
    pub flow: Flow,
    pub design: Design,
    pub pages: Vec<Page>,
}

/// What is alike in two rows of things: so many at their beginning, and so
/// many at their end.
fn alike(old: &[u64], new: &[u64]) -> (usize, usize) {
    let before = old.iter().zip(new).take_while(|(a, b)| a == b).count();
    let (old, new) = (&old[before..], &new[before..]);
    (before, old.iter().rev().zip(new.iter().rev()).take_while(|(a, b)| a == b).count())
}

/// So many things further on in the row.
fn moved(item: usize, by: isize) -> usize {
    item.saturating_add_signed(by)
}

impl State {
    fn moved(mut self, by: isize) -> State {
        self.at.item = moved(self.at.item, by);
        if let Some(owed) = &mut self.owed {
            owed.item = moved(owed.item, by);
        }
        self
    }
}

impl Page {
    /// The same page of a document where so many things more stand before
    /// it, and so many pages.
    fn move_on(&mut self, by: isize, pages: isize) {
        self.number = moved(self.number, pages);
        if by == 0 {
            return;
        }
        self.from = self.from.moved(by);
        self.seen = moved(self.seen, by);
        for filled in self.boxes.iter_mut().map(|b| &mut b.filled) {
            filled.next = filled.next.moved(by);
            filled.seen = moved(filled.seen, by);
            for put in &mut filled.things {
                put.of = match put.of {
                    Of::Item(item) => Of::Item(moved(item, by)),
                    Of::Note { item, nth } => Of::Note { item: moved(item, by), nth },
                };
            }
        }
    }
}

impl Book {
    pub fn new(read: Read, design: Design) -> Book {
        let flow = Flow::new(read);
        let pages = pages(&flow, &design);
        Book { flow, design, pages }
    }

    /// The document as it is after a change. Gives back which of its pages
    /// were made for it: those before are as they were, and those after too,
    /// but for their numbers.
    pub fn follow(&mut self, read: Read) -> Range<usize> {
        let flow = Flow::after(read, Some(&self.flow));
        let before = std::mem::replace(&mut self.flow, flow);
        let (old, new) = (&before.keys, &self.flow.keys);
        let (first, last) = alike(old, new);
        if first == old.len() && first == new.len() {
            return 0..0;
        }
        let by = new.len() as isize - old.len() as isize;
        // From here on all is as it was.
        let same = new.len() - last;
        // The opening whose pages first looked at what is another.
        let from = self.pages.iter().position(|page| page.seen >= first).unwrap_or(self.pages.len());
        let from = if from > 0 && !at_left(from + 1) { from - 1 } else { from }.min(self.pages.len() - 1);
        let state = match from.checked_sub(1) {
            Some(before) => self.pages[before].next(),
            None => self.flow.start(),
        };
        let mut pages = std::mem::take(&mut self.pages);
        let rest = pages.split_off(from);
        // The old page that begins in a state, at the same side.
        let as_before = |number: usize, state: &State| {
            let owed = state.owed.is_none_or(|owed| owed.item >= same);
            if !owed || !self.flow.is_apart(&state.at, same) {
                return None;
            }
            let state = state.moved(-by);
            let place = |state: &State| (state.at.item, state.at.at);
            let n = rest.partition_point(|page| place(&page.from) < place(&state));
            let there = rest[n..].iter().take_while(|page| place(&page.from) == place(&state));
            there.zip(n..).find(|(page, _)| page.from == state && at_left(page.number) == at_left(number)).map(|p| p.1)
        };
        // Of the first there is nothing before it, and it is in no opening.
        let found = |number: usize, state: &State| (number > 1).then(|| as_before(number, state)).flatten();
        Maker::new(&self.flow, &self.design).go_on(&mut pages, state, |number, state| found(number, state).is_some());
        let made = from..pages.len();
        let next = pages.last().map_or(state, Page::next);
        if let Some(n) = found(pages.len() + 1, &next) {
            let further = pages.len() as isize - (from + n) as isize;
            pages.extend(rest.into_iter().skip(n).map(|mut page| {
                page.move_on(by, further);
                page
            }));
        }
        self.pages = pages;
        made
    }
}
