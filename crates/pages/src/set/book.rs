//! A document with its pages, which follow what is changed in it.
//!
//! Pages that are seen together are decided by the state the first of them
//! begins in and by the things they looked at. So after a change the old ones
//! are right wherever they are to begin in a state in which they began, and
//! nothing they looked at is another; the rest are made again. Pages that were
//! made together for the end of a division (`ending.rs`) are kept together, or
//! not at all. They come out as if all were made from the start, which
//! `book_tests.rs` holds through hundreds of changes.

use super::ending::Made;
use super::flow::{Aside, At, Awaited, Called, Flow, Of, Owed, Rest, Stands, State};
use super::keeping::Why;
use super::paging::{Maker, Page, PageBox, pages};
use super::running::{self, Running};
use crate::read::adjusting::{Goes, Pin};
use crate::read::design::Design;
use crate::read::reading::{Lane, Read};
use crate::read::settings::Said;
use crate::read::sheet::Carries;

/// A document, how it looks, and its pages.
#[derive(Debug)]
pub struct Book {
    pub flow: Flow,
    pub design: Design,
    pub pages: Vec<Page>,
    /// What each page says of itself.
    pub running: Vec<Running>,
}

/// What is alike in two rows of things: so many at their beginning, and so
/// many at their end.
fn alike(old: &[u64], new: &[u64]) -> (usize, usize) {
    let before = old.iter().zip(new).take_while(|(a, b)| a == b).count();
    let (old, new) = (&old[before..], &new[before..]);
    (before, old.iter().rev().zip(new.iter().rev()).take_while(|(a, b)| a == b).count())
}

/// Where the things of a row are after a change in it.
#[derive(Debug, Clone, Copy)]
struct Moved {
    /// The first that is another, and the first after it that is as it was.
    first: usize,
    same: usize,
    /// So many more there are.
    by: isize,
}

impl Moved {
    /// Where a thing is now; none for one that is another.
    fn item(&self, item: usize) -> Option<usize> {
        match item {
            n if n < self.first => Some(n),
            n if n >= self.same => Some(n.saturating_add_signed(self.by)),
            _ => None,
        }
    }

    /// The same of a thing that is known to be as it was.
    fn to(&self, item: usize) -> usize {
        self.item(item).unwrap_or(item)
    }

    /// Nothing in a stretch of the row is another, and nothing was put into it.
    fn keeps(&self, &(first, last): &(usize, usize)) -> bool {
        last < self.first || first >= self.same
    }

    fn at(&self, at: &At) -> Option<At> {
        Some(At { item: self.item(at.item)?, ..*at })
    }

    fn rest(&self, rest: &Rest) -> Option<Rest> {
        let owed = match &rest.owed {
            Some(owed) => {
                let notes = owed.notes.iter().map(|note| Some(Called { item: self.item(note.item)?, ..*note }));
                Some(Owed { notes: notes.collect::<Option<_>>()?, ..*owed })
            }
            None => None,
        };
        let beside = match &rest.beside {
            Some(at) => Some(self.at(at)?),
            None => None,
        };
        let put_off = rest.put_off.iter().map(|at| self.at(at)).collect::<Option<_>>()?;
        Some(Rest { at: self.at(&rest.at)?, page: rest.page, beside, owed, put_off })
    }

    /// The same state after the change; none where something of it is another.
    fn state(&self, state: &State) -> Option<State> {
        let mut out = state.clone();
        let text = self.rest(&state.rest())?;
        (out.at, out.beside, out.owed, out.put_off) = (text.at, text.beside, text.owed, text.put_off);
        out.tied = state.tied.iter().map(|&(item, at)| Some((self.item(item)?, at))).collect::<Option<_>>()?;
        let awaited = state.awaited.iter().map(|of| {
            let [one, other] = of.places.map(|(item, at)| Some((self.item(item)?, at)));
            Some(Awaited { places: [one?, other?], ..*of })
        });
        out.awaited = awaited.collect::<Option<_>>()?;
        out.waits = state.waits.iter().map(|rest| self.rest(rest)).collect::<Option<_>>()?;
        out.pinned = state.pinned.iter().map(|&(item, at)| Some((self.item(item)?, at))).collect::<Option<_>>()?;
        out.between =
            state.between.iter().map(|&(item, at, nth)| Some((self.item(item)?, at, nth))).collect::<Option<_>>()?;
        Some(out)
    }

    /// The same page, which looked at nothing that is another.
    fn page(&self, page: &mut Page, number: usize) {
        page.number = number;
        if self.by == 0 {
            return;
        }
        let state = |state: &mut State| {
            if let Some(moved) = self.state(state) {
                *state = moved;
            }
        };
        state(&mut page.from);
        state(&mut page.next);
        let looked = |all: &[(usize, usize)]| all.iter().map(|&(a, b)| (self.to(a), self.to(b))).collect();
        page.looked = looked(&page.looked);
        page.ending.looked = looked(&page.ending.looked);
        if let Some(aim) = &mut page.aimed {
            aim.item = self.to(aim.item);
        }
        page.given.iter_mut().for_each(|given| given.0 = self.to(given.0));
        page.boxless = page.boxless.map(|item| self.to(item));
        page.follows = page.follows.map(|(item, at, nth)| (self.to(item), at, nth));
        for piece in page.boxes.iter_mut().flat_map(|b: &mut PageBox| b.holds.pieces_mut()) {
            let filled = &mut piece.filled;
            state(&mut filled.next);
            filled.seen = self.to(filled.seen);
            filled.last = filled.last.map(|n| self.to(n));
            filled.turned = filled.turned.map(|n| self.to(n));
            piece.space.goal = piece.space.goal.map(|(item, at)| (self.to(item), at));
            for put in &mut filled.things {
                // The words at a break between boxes are said by the style of a thing, which has moved with it.
                if let Stands::Aside { what: Aside::Broken(item), .. } = &mut put.what {
                    *item = self.to(*item);
                }
                put.of = match put.of {
                    Of::Item(item) => Of::Item(self.to(item)),
                    Of::Picture { item, nth } => Of::Picture { item: self.to(item), nth },
                    Of::Caption { item, nth } => Of::Caption { item: self.to(item), nth },
                    Of::Kept { item, nth } => Of::Kept { item: self.to(item), nth },
                    Of::Cell { item, nth } => Of::Cell { item: self.to(item), nth },
                    Of::Note { item, nth } => Of::Note { item: self.to(item), nth },
                };
            }
        }
    }
}

/// What was drawn on single pages and goes with no letter.
fn drawn_alone(read: &Read) -> impl Iterator<Item = (&Said, &Goes)> {
    let all = read.pins.iter().filter(|pin| matches!(pin.goes, Goes::Place | Goes::Named(_)));
    all.map(|pin| (&pin.said, &pin.goes))
}

impl Book {
    /// The design that a page is made by: that of the document, or what
    /// holds within the element whose page it is.
    pub fn design_of(&self, page: &Page) -> &Design {
        let read = &self.flow.read;
        let pages = page.on.and_then(|n| read.elements[n].pages.as_ref());
        pages.and_then(|pages| read.design(pages)).unwrap_or(&self.design)
    }

    /// A page stands at the left of the spine.
    pub fn at_left(&self, page: &Page) -> bool {
        self.design.at_left(page.number)
    }

    /// What is said of a page alone, with which it was made (`filling.rs`).
    pub fn alone(&self, page: &Page) -> Option<Said> {
        page.alone.as_deref().cloned()
    }

    pub fn new(read: Read, design: Design) -> Book {
        Book::after(read, design, None)
    }

    /// The same, of a document that has come to look otherwise: no page of the
    /// book before it is kept, but its letters are, where they are as they were.
    pub fn after(read: Read, design: Design, before: Option<&Book>) -> Book {
        let flow = Flow::after(read, before.map(|book| &book.flow));
        let pages = pages(&flow, &design);
        let running = running::of(&flow, &pages, &design);
        Book { flow, design, pages, running }
    }

    /// The document as it is after a change. Gives back which of its pages
    /// were made for it; the others are as they were, but for their numbers
    /// and what they say of themselves.
    pub fn follow(&mut self, read: Read) -> Vec<usize> {
        // Where the pages came to be kept otherwise, any page may end elsewhere, though nothing is written otherwise.
        let kept = read.kept != self.flow.read.kept;
        let flow = Flow::after(read, Some(&self.flow));
        let before = std::mem::replace(&mut self.flow, flow);
        let (old, new) = (&before.keys, &self.flow.keys);
        let (first, last) = alike(old, new);
        // Where a document comes to have ties of its texts, or has none any more, where pages end is kept, or not, on
        // every page (`keeping.rs`): none is as it was.
        let is_tied = before.ties.is_empty() != self.flow.ties.is_empty();
        // Where nothing is written in the text, what is drawn on a page goes with nothing that stands there: no thing is
        // another where that is.
        let is_written = self.flow.read.items.iter().any(|item| item.lane == Lane::Text);
        let anew = is_tied || (!is_written && !drawn_alone(&before.read).eq(drawn_alone(&self.flow.read)));
        let mut made = Vec::new();
        let moved = Moved { first, same: old.len() - last, by: new.len() as isize - old.len() as isize };
        let maker = Maker::new(&self.flow, &self.design);
        if first < old.len() || first < new.len() || kept || anew {
            let mut now = Made::default();
            let mut rest = std::mem::take(&mut self.pages).into_iter().peekable();
            let mut state = maker.start();
            let place = |at: &At| (at.item, at.at);
            // What is said of a page by its number is of another page where those before it are more or fewer.
            let by_number = |read: &'_ Read, number: usize| -> Vec<Pin> {
                read.pins.iter().filter(|pin| pin.goes == Goes::Page(number)).cloned().collect()
            };
            let (had, has) = (&before.read, &self.flow.read);
            let is_said_so = |was: usize, number: usize| by_number(had, was) == by_number(has, number);
            loop {
                let number = now.pages.len() + 1;
                let is_done = maker.has_all(number - 1, &state);
                // Those that begin before this are passed, and those that begin in what is gone.
                while rest.peek().is_some_and(|p| moved.at(&p.from.at).is_none_or(|at| place(&at) < place(&state.at))) {
                    rest.next();
                }
                // Of those that begin at this place, the one that begins in this state, at the same side.
                let mut kept = None;
                while let Some(page) =
                    rest.next_if(|p| !is_done && moved.at(&p.from.at).is_some_and(|at| place(&at) == place(&state.at)))
                {
                    // A page that was made to end somewhere is to be so still (`keeping.rs`).
                    let aimed = |page: &Page| page.aimed.map(|aim| Some((moved.item(aim.item)?, aim.at, aim.why)));
                    let aims = |page: &Page, number: usize| {
                        let Some(from) = moved.at(&page.from.at) else { return false };
                        let aim = maker.kept_after(number, &from).map(|k| (k.item, k.at));
                        match aimed(page) {
                            None => aim.is_none(),
                            Some(None) => false,
                            Some(Some((item, at, Why::End | Why::Even))) => aim.is_none_or(|aim| aim == (item, at)),
                            Some(Some((item, at, Why::Kept))) => aim == Some((item, at)),
                        }
                    };
                    let is_there = |looked: &[(usize, usize)], missed: &[Carries]| {
                        looked.iter().all(|l| moved.keeps(l)) && missed.iter().all(|of| maker.named_by(of).is_none())
                    };
                    // What faces it was made with it.
                    let facing = rest.peek().filter(|p| self.design.opens(number) && p.number == page.number + 1);
                    let same = !anew
                        && (0..=page.ahead + 1).all(|n| is_said_so(page.number + n, number + n))
                        && (number > 1) == (page.number > 1)
                        && aims(&page, number)
                        && facing.is_none_or(|page| aims(page, number + 1))
                        && maker.at_left(page.number) == maker.at_left(number)
                        && is_there(&page.looked, &page.missed)
                        && [Some(&page), facing]
                            .into_iter()
                            .flatten()
                            .all(|p| is_there(&p.ending.looked, &p.ending.missed))
                        && (page.ending.before == 0 || now.goes_on_with(&page))
                        && moved.state(&page.from).as_ref() == Some(&state);
                    if same {
                        kept = Some(page);
                        break;
                    }
                }
                // Of pages that were made together for the end of a division not all are as they were: none is.
                if now.is_broken_off(kept.as_ref()) {
                    state = now.go_back(&maker);
                    continue;
                }
                if is_done {
                    break;
                }
                let from = now.pages.len();
                match kept {
                    Some(mut page) => {
                        // With the one that faces it, which was made with it.
                        let was = page.number;
                        let facing = self.design.opens(number).then(|| rest.next_if(|p| p.number == was + 1)).flatten();
                        moved.page(&mut page, number);
                        now.push(page, Some(was));
                        if let Some(mut page) = facing {
                            moved.page(&mut page, number + 1);
                            now.push(page, Some(was + 1));
                        }
                    }
                    None => maker.opening(number, &state).into_iter().for_each(|page| now.push(page, None)),
                }
                maker.settle(&mut now, from);
                let last = now.pages.last();
                let next = last.map(|p| p.next.clone()).unwrap_or_default();
                if next == state && !maker.is_done(&state) && !last.is_some_and(Page::is_left_empty) {
                    tracing::error!("pages hold nothing at {state:?}");
                    break;
                }
                state = next;
            }
            made = now.anew();
            self.pages = now.pages;
        }
        // The elements may have come to be more or fewer, or another to have the same pages.
        for page in &mut self.pages {
            page.on = maker.on(&page.from);
        }
        self.running = running::of(&self.flow, &self.pages, &self.design);
        made
    }
}
