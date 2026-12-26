//! Pages that end where they are to, by paragraphs on them set a line shorter
//! or longer than they would be (`more` of [`Want`](super::lines::Want)).
//!
//! Two things are mended so:
//!
//! - **The pages that are kept.** When the writer has the pages kept, where
//!   each page began is remembered by its first letter (`On::Kept` in
//!   `adjusting.rs`, made by the window). A page that no longer ends where the
//!   next began then is made again with paragraphs on it given a line, one
//!   after another from its foot up, until it ends there; where that cannot be
//!   done, it is as it would be, and the pages after it move.
//! - **A division that would end with fewer lines on a page of their own**
//!   than the first of them says may stand alone there (`endLines`), before
//!   what begins a page: the page before is made again so, to hold them; and
//!   where it cannot, so that enough of its lines come over to make them as
//!   many; and where neither can be done, pages further back are asked
//!   (`ending.rs`). This is done whether the pages are kept or not.
//!
//! A paragraph is given a line only where it stands wholly on the page, is
//! justified, and comes to it without its spaces and letters being further
//! from their best than they may be (`lines.rs`). What a page was made so is
//! decided by the state it begins in and the place it was to end at, which it
//! remembers ([`Page::aimed`]): so a page made again after a change comes out
//! as one made from the start.

use std::cmp::Ordering;

use serde::{Deserialize, Serialize};

use super::blocks::Kind;
use super::flow::{At, Of, Stands, State};
use super::lines::{Bounds, Carry};
use super::paging::{Draft, Even, Maker, Page};
use super::rows::Way;
use crate::read::reading::Lane;
use crate::read::settings::{Align, Begins};

/// What a paragraph was given a line for.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Why {
    /// The pages are kept, and the page ends where it ended then.
    Kept,
    /// A division would else end with a line or two on a page of their own.
    End,
    /// Two pages that face each other would else not end at one height.
    Even,
}

/// Where a page is to end: the place in the row where the next is to begin, and why.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Aim {
    pub item: usize,
    pub at: usize,
    pub why: Why,
}

/// What a page made from a state came to where it was to end somewhere: the paragraphs given a line, or none
/// where it could not; by its number, the state, what was known of the height of the pages, and the aim.
pub(super) type Tried = ((usize, State, String, Aim), Option<Vec<(usize, i32)>>);

/// What a page leaves to the next of the division that goes on there.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Left {
    /// The division ends on the page.
    Nothing,
    /// So many lines alone, which are fewer than may stand alone there, before what begins a page: the number of that
    /// in the row, or as many as are asked of beyond those.
    Lines {
        lines: usize,
        least: usize,
        end: usize,
    },
    More,
    /// Something else than lines of text, or notes of the page itself: of that nothing is known.
    Unknown,
}

/// A paragraph of more lines than so many is given a line only for a page that is kept.
const LONGEST: i64 = 24;

/// So many paragraphs of a page are tried at most.
const TRIES: usize = 8;

pub(super) fn place(at: &At) -> (usize, usize) {
    (at.item, at.at)
}

/// How many lines of a paragraph stand on a page.
pub(super) fn lines_of(page: &Page, item: usize) -> usize {
    let lines = page.text().flat_map(|piece| &piece.filled.things);
    lines.filter(|put| put.of == Of::Item(item) && matches!(put.what, Stands::Line(_))).count()
}

/// The last line of a paragraph stands on a page.
pub(super) fn ends_on(page: &Page, item: usize) -> bool {
    let lines = page.text().flat_map(|piece| &piece.filled.things);
    lines
        .into_iter()
        .any(|put| put.of == Of::Item(item) && matches!(&put.what, Stands::Line(line) if line.end_of_paragraph))
}

/// Two pages end at one place.
fn same(a: &Page, b: &Page) -> bool {
    place(&a.next.at) == place(&b.next.at)
}

/// The page came nearer to where it is to end than another.
fn nearer(now: &Page, was: &Page, more: i32) -> bool {
    let (now, was) = (place(&now.next.at), place(&was.next.at));
    if more < 0 { now > was } else { now < was }
}

impl super::flow::Flow {
    /// So many lines more a paragraph is given while the page is made that it is for, or fewer.
    pub(super) fn given_to(&self, item: usize) -> i32 {
        let given = self.given.lock().unwrap_or_else(|p| p.into_inner());
        given.iter().filter(|(n, _)| *n == item).map(|(_, more)| more).sum()
    }

    fn give(&self, all: &[(usize, i32)]) {
        *self.given.lock().unwrap_or_else(|p| p.into_inner()) = all.to_vec();
    }

    /// A page begins at a place: the document ends there, or the pages of an
    /// element begin, or what was said to begin one.
    pub(crate) fn page_begins(&self, at: &At) -> bool {
        self.is_done(at) || at.at == 0 && (self.opens(at) || self.begins_page(at.item))
    }
}

impl Maker<'_> {
    /// Where the pages are kept: where the page after one of a number was to
    /// begin, as the page of the number after it began then. None where that
    /// is not after where it begins now, as where pages have come to be more.
    pub(super) fn kept_after(&self, number: usize, from: &At) -> Option<Aim> {
        if self.free.get() {
            return None;
        }
        let kept = self.flow.read.kept.iter().find(|k| k.page == number + 1)?;
        ((kept.item, kept.at) > place(from)).then_some(Aim { item: kept.item, at: kept.at, why: Why::Kept })
    }

    /// A page that was made as if the pages were not kept ends where it did when they were: it is to end there. What it
    /// was given a line for is what it was given it for then.
    pub(super) fn is_kept(&self, page: &mut Page) {
        if let Some(kept) = self.kept_after(page.number, &page.from.at) {
            page.aimed = page.aimed.filter(|aim| (aim.item, aim.at) == (kept.item, kept.at)).or(Some(kept));
        }
    }

    /// So many lines more, or fewer, for paragraphs on the pages that are made from now on, whichever they begin on.
    pub(super) fn ask(&self, all: Vec<(usize, i32, Why)>) {
        self.asked.replace(all);
        self.give(&[]);
    }

    /// So many lines more, or fewer, for paragraphs of the page that is made, beside what is asked for all pages that
    /// are made now.
    fn give(&self, all: &[(usize, i32)]) {
        let asked = self.asked.borrow();
        let all: Vec<(usize, i32)> =
            asked.iter().map(|&(item, more, _)| (item, more)).chain(all.iter().copied()).collect();
        self.flow.give(&all);
    }

    /// Of the paragraphs that are asked for a line, those that begin on a page are given it there.
    pub(super) fn tell_asked(&self, page: &mut Page) {
        let asked = self.asked.borrow();
        let here: Vec<_> = asked.iter().filter(|(item, ..)| page.has(*item, 0)).copied().collect();
        page.given.extend(here);
    }

    /// A page ends where it did when the pages were kept, where that is known of it.
    pub(super) fn ends_as_kept(&self, page: &Page) -> bool {
        self.kept_after(page.number, &page.from.at).is_none_or(|aim| place(&page.next.at) == (aim.item, aim.at))
    }

    /// How far pages that are kept are from how they were kept: how many of them do not end where they did, and how
    /// many lines were given for it.
    pub(super) fn off_kept(&self, drafts: &[Draft]) -> (usize, usize) {
        let given = |page: &Page| page.given.iter().filter(|(.., why)| *why == Why::Kept).count();
        let pages = || drafts.iter().map(|draft| &draft.page);
        (pages().filter(|page| !self.ends_as_kept(page)).count(), pages().map(given).sum())
    }

    /// The page that was made from a state, ending where it is to as far as
    /// paragraphs on it can give a line; `start` is what was known of the
    /// height of the pages before it was made. Where the text is to wait on the page for one that it is tied to, it
    /// ends where that has it. For a division that would end with lines alone it is done at the full height that the
    /// page may have only: two pages made shorter to end at one height are else as they are.
    pub(super) fn kept(&self, number: usize, from: &State, even: &mut Even, start: Even, mut draft: Draft) -> Draft {
        if self.limits.borrow().contains_key(&(number, Way::Text)) {
            return draft;
        }
        let aims = match self.kept_after(number, &from.at) {
            // Where it ended when the pages were kept so that a division would not end with lines alone, that is
            // still why it ends there: nothing was done to it since.
            Some(kept) => {
                let same = |aim: &Aim| (aim.item, aim.at) == (kept.item, kept.at);
                let end = self.end_alone(&draft.page).into_iter().find_map(|(aim, _)| same(&aim).then_some(aim));
                vec![(end.unwrap_or(kept), TRIES)]
            }
            None if start.less > 0 => return draft,
            None => self.end_alone(&draft.page),
        };
        // Each where it is to end is tried in its order, until one can be come to.
        for (aim, tries) in aims {
            if self.toward(number, from, even, &start, &mut draft, (aim, tries)) {
                break;
            }
        }
        draft
    }

    /// The page made again to end at one place, as far as paragraphs on it can
    /// give a line, and whether it does; where that cannot be done, it is as it
    /// was, and remembers where it was to end. So many paragraphs are tried
    /// at most.
    fn toward(
        &self,
        number: usize,
        from: &State,
        even: &mut Even,
        start: &Even,
        draft: &mut Draft,
        (aim, tries): (Aim, usize),
    ) -> bool {
        draft.page.aimed = Some(aim);
        let ends = |page: &Page| place(&page.next.at).cmp(&(aim.item, aim.at));
        let more = match ends(&draft.page) {
            Ordering::Equal => return true,
            // It ends before it is to: what is on it is to take fewer lines.
            Ordering::Less => -1,
            Ordering::Greater => 1,
        };
        // Made already within these pages seen together: it comes to what it came to then, at the cost of one page.
        let key = (number, from.clone(), format!("{start:?} {:?}", self.asked.borrow()), aim);
        let known = self.tried.borrow().iter().find(|(of, _)| *of == key).map(|(_, came)| came.clone());
        match known {
            Some(None) => return false,
            Some(Some(given)) => {
                self.give(&given);
                *even = start.clone();
                let mut tried = self.pinned(number, from, even);
                self.give(&[]);
                tried.page.aimed = Some(aim);
                tried.page.given = given.into_iter().map(|(item, more)| (item, more, aim.why)).collect();
                *draft = tried;
                return true;
            }
            None => {}
        }
        let (was, was_even) = (Draft { page: draft.page.clone(), sheet: draft.sheet.clone() }, even.clone());
        let mut given: Vec<(usize, i32)> = Vec::new();
        let asked = |item: &usize| self.asked.borrow().iter().any(|(of, ..)| of == item);
        let may = self.may_give(&draft.page).into_iter().filter(|item| !asked(item));
        let may = may.filter(|&item| self.gives(&draft.page, item, more, aim.why));
        for item in may.take(tries).collect::<Vec<_>>() {
            given.push((item, more));
            self.give(&given);
            *even = start.clone();
            let mut tried = self.pinned(number, from, even);
            let now = ends(&tried.page);
            // A paragraph that stands wholly on the page is to come to a line more or fewer there, and one that
            // goes on to the next to bring the end of the page nearer to where it is to be; and the page is not to
            // end past that. Where lines may not stand alone, the end may not move for one line, but for two.
            let wholly = ends_on(&draft.page, item);
            let gave = lines_of(&tried.page, item) as i64 - lines_of(&draft.page, item) as i64 == i64::from(more);
            let nearer = nearer(&tried.page, &draft.page, more);
            let past = now != Ordering::Equal && now != ends(&draft.page);
            let comes = now == Ordering::Equal
                || if wholly { gave && (nearer || same(&tried.page, &draft.page)) } else { nearer };
            if past || !comes {
                given.pop();
                continue;
            }
            tried.page.aimed = Some(aim);
            *draft = tried;
            if now == Ordering::Equal {
                break;
            }
        }
        self.give(&[]);
        if ends(&draft.page) == Ordering::Equal {
            self.tried.borrow_mut().push((key, Some(given.clone())));
            draft.page.given = given.into_iter().map(|(item, more)| (item, more, aim.why)).collect();
            return true;
        }
        // It cannot be done: the page is as it would be.
        self.tried.borrow_mut().push((key, None));
        *even = was_even;
        *draft = was;
        false
    }

    /// Whether a paragraph that begins on a page comes to a line more or
    /// fewer where it is given one, as wide as the column it begins in: so a
    /// page is not made again for one that cannot.
    ///
    /// Its lines chosen anew to come to one more or fewer is what costs most
    /// in all of this, and the more so the longer it is: for a division that
    /// would end with lines alone, which is tried wherever a page comes before
    /// one, and for two pages that do not end at one height, a paragraph of more
    /// than so many lines is not asked (`LONGEST`).
    pub(super) fn gives(&self, page: &Page, item: usize, more: i32, why: Why) -> bool {
        let begins = |piece: &&super::paging::Piece| {
            piece.filled.things.iter().any(|put| put.of == Of::Item(item) && matches!(put.what, Stands::Line(_)))
        };
        let Some(piece) = page.text().find(begins) else { return false };
        let count = |given: &[(usize, i32)]| {
            self.give(given);
            self.flow.lines(Of::Item(item), (0, Carry::default()), piece.space.width, Bounds::default()).len() as i64
        };
        let without = count(&[]);
        if why != Why::Kept && without > LONGEST {
            return false;
        }
        let gives = count(&[(item, more)]) - without == i64::from(more);
        self.give(&[]);
        gives
    }

    /// The paragraphs that begin on a page in its running text and are
    /// justified, from its foot up: the last may go on to the next page.
    pub(super) fn may_give(&self, page: &Page) -> Vec<usize> {
        let mut out: Vec<usize> = Vec::new();
        for piece in page.text() {
            for put in &piece.filled.things {
                let (Of::Item(item), Stands::Line(_)) = (put.of, &put.what) else { continue };
                let text = self.flow.read.items.get(item).is_some_and(|it| it.lane == Lane::Text);
                let block = self.flow.block(Of::Item(item));
                let justified = block.look.align == Align::Justified && matches!(block.kind, Kind::Text(_));
                if text && justified && page.has(item, 0) && !out.contains(&item) {
                    out.push(item);
                }
            }
        }
        out.reverse();
        out
    }

    /// Where a page is to end so that the division after it does not end
    /// with fewer lines on a page of their own than the first of them says
    /// may stand alone there (`end_lines`), before what begins a page: where
    /// it holds them all, and else where it leaves as many to the next. None
    /// where the text that the page leaves for the next comes to as many.
    /// Each with how many paragraphs are tried for it.
    fn end_alone(&self, page: &Page) -> Vec<(Aim, usize)> {
        let Left::Lines { lines, least, end } = self.left(page, 0) else { return Vec::new() };
        let holds = Aim { item: end, at: 0, why: Why::End };
        // As many paragraphs are tried as there are lines to be moved, and two more: a page that cannot
        // end there is not made again eight times for each way.
        let tries = |lines: usize| (lines + 2).min(TRIES);
        // Where a page cannot end so that just as many are left, as a line would stand alone there, one more is left.
        let sent = [least - lines, least - lines + 1].into_iter();
        let sent = sent.filter_map(|lines| Some((sent_over(page, lines)?, tries(lines))));
        std::iter::once((holds, tries(lines))).chain(sent).collect()
    }

    /// What a page leaves to the next of the division that goes on there: how many lines, where they are fewer than may
    /// stand alone on its last page, or than so many beyond those. What is looked at for it is remembered.
    pub(super) fn left(&self, page: &Page, beyond: usize) -> Left {
        let next = &page.next;
        let passed = next.owed.is_none()
            && next.put_off.is_empty()
            && next.waits.is_empty()
            && next.beside.is_none()
            && next.held.is_none();
        let Some(piece) = page.text().last().filter(|_| passed) else { return Left::Unknown };
        if self.flow.page_begins(&next.at) {
            return Left::Nothing;
        }
        if next.begins != Begins::Text {
            return Left::Unknown;
        }
        let least = self.flow.look(Of::Item(next.at.item)).end_lines as usize;
        let few = least + beyond;
        let last = self.flow.read.items.len().saturating_sub(1);
        // Each paragraph has a line at least: where a page does not begin after as many as may stand alone,
        // nothing is measured, as at the foot of most pages.
        let near = (next.at.item..next.at.item + few.max(1)).find(|&n| {
            let text = self.flow.read.items.get(n).is_some_and(|there| there.lane == Lane::Text);
            !text
                || !matches!(self.flow.block(Of::Item(n)).kind, Kind::Text(_))
                || self.flow.page_begins(&At::start(n + 1))
        });
        // What follows the page has a part in how it is made: all that this looks at, whatever it comes to, so
        // that a page made again after a change is as one made from the start.
        let reach = near.map_or(next.at.item + few.max(1), |n| n + 1);
        self.look(next.at.item, reach.min(last));
        if least <= 1 || near.is_none() {
            return Left::More;
        }
        let width = piece.space.width;
        let (mut item, mut at, mut carry) = (next.at.item, next.at.at, next.at.carry);
        let mut lines = 0;
        loop {
            let Some(there) = self.flow.read.items.get(item) else { return Left::Unknown };
            if there.lane != Lane::Text || !matches!(self.flow.block(Of::Item(item)).kind, Kind::Text(_)) {
                return Left::Unknown;
            }
            lines += self.flow.lines(Of::Item(item), (at, carry), width, Bounds::default()).len();
            if lines >= few {
                return Left::More;
            }
            if self.flow.page_begins(&At::start(item + 1)) {
                return Left::Lines { lines, least, end: item + 1 };
            }
            (item, at, carry) = (item + 1, 0, Carry::default());
        }
    }
}

/// Where a page is to end so that so many more lines of its running text go
/// to the next: where the first of them begins. None where something else than
/// lines of text stands among them, or they are all that the page has. The
/// notes they call go with them.
fn sent_over(page: &Page, more: usize) -> Option<Aim> {
    let things: Vec<_> = page.text().flat_map(|piece| &piece.filled.things).collect();
    let mut lines = 0;
    for (n, put) in things.iter().enumerate().rev() {
        match (&put.of, &put.what) {
            (Of::Item(item), Stands::Line(line)) => {
                lines += 1;
                if lines < more {
                    continue;
                }
                let before = things[..n].iter().any(|put| matches!(put.what, Stands::Line(_)));
                return before.then_some(Aim { item: *item, at: line.start, why: Why::End });
            }
            // The notes at the foot stand where they are called, wherever the page ends.
            (Of::Note { .. }, _) => {}
            (_, Stands::Picture { .. } | Stands::Table { .. } | Stands::Whole { .. } | Stands::Line(_)) => {
                return None;
            }
            _ => {}
        }
    }
    None
}
