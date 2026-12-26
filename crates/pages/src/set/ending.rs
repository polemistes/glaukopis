//! A division that would end with too few lines on a page of their own, mended
//! by paragraphs on pages further back than the one before that.
//!
//! The page before the last is made to hold those lines, or to send more over
//! to them, by its own paragraphs (`keeping.rs`). Where they cannot, those on
//! the pages before it are asked too, the nearest page first: each gives a line
//! at the most, so that all pages between move by a line or two. So what is
//! decided for the end of a division has a part in pages that were made before
//! that end was come to, and three things keep a page made again after a change
//! as one made from the start:
//!
//! - **Pages are made first as if nothing came of it** ([`Maker::opening`]), and
//!   those before an end are made again when the page before the last is there
//!   ([`Maker::settle`]). It is the same whether the pages before it were just
//!   made or are kept from before a change.
//! - **The pages that were made so together are kept together or not at all**
//!   ([`Ending`]): where one of them is another after a change, all of them are
//!   made as if nothing came of it, and what comes of it is found anew
//!   ([`Made::is_broken_off`]).
//! - **Where it was tried in vain that is remembered** on the page before the
//!   last, and it is tried again where any of the pages that were asked is
//!   another.
//!
//! No more than [`FAR`] pages are asked, and none of another division: so a
//! change makes no more pages again than those before the end of its own.

use std::sync::Arc;

use super::flow::{Of, State};
use super::keeping::{Left, Why, lines_of, place};
use super::paging::{Maker, Page, once, together};
use crate::read::settings::Begins;
use crate::read::sheet::Carries;

/// So many pages before the last but one are asked for a line, at the most.
const FAR: usize = 5;
/// So many times the pages before an end are made again for it, at the most.
const TRIES: usize = 8;
/// Where lines were sent over to the last page of a division so that it has enough, it has no more than so many more.
const FEW_MORE: usize = 4;

/// What a page has to do with how its division ends, beside what it says of itself ([`Page::looked`]).
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Ending {
    /// So many pages right before it, and so many right after it, were made together with it.
    pub before: usize,
    pub after: usize,
    /// So many pages before it were asked for a line in vain.
    pub asked: usize,
    /// What of the row had a part in that, and what boxes name and is not there, as a page has them.
    pub looked: Arc<[(usize, usize)]>,
    pub missed: Arc<[Carries]>,
}

/// Pages as they come to be made, one opening after another: of each what number it had, where it is one that was
/// there before a change.
#[derive(Debug, Default)]
pub(super) struct Made {
    pub pages: Vec<Page>,
    was: Vec<Option<usize>>,
}

impl Made {
    pub fn push(&mut self, page: Page, was: Option<usize>) {
        self.pages.push(page);
        self.was.push(was);
    }

    /// Which of them were made, and not kept.
    pub fn anew(&self) -> Vec<usize> {
        (0..self.was.len()).filter(|&n| self.was[n].is_none()).collect()
    }

    /// A page that was there comes right after the last of these, as it did.
    pub fn goes_on_with(&self, page: &Page) -> bool {
        self.was.last().copied().flatten().is_some_and(|was| was + 1 == page.number)
    }

    /// Of pages that were made together the last of these is one, and what comes after it is not the next of them.
    pub fn is_broken_off(&self, next: Option<&Page>) -> bool {
        let goes_on = self.pages.last().is_some_and(|page| page.ending.after > 0);
        goes_on && self.was.last().is_some_and(Option::is_some) && !next.is_some_and(|page| self.goes_on_with(page))
    }

    /// Lets go of the last pages from the first of those that were made together, with what faces it. Gives the state
    /// that it began in.
    pub fn go_back(&mut self, maker: &Maker) -> State {
        let mut to = self.pages.len().saturating_sub(1);
        loop {
            to = maker.opens_at(&self.pages, to - self.pages[to].ending.before.min(to));
            if self.pages[to].ending.before == 0 {
                break;
            }
        }
        let state = self.pages[to].from.clone();
        self.pages.truncate(to);
        self.was.truncate(to);
        state
    }

    /// The pages from one up to another were all there before a change, one after another as they were.
    fn were(&self, first: usize, last: usize) -> bool {
        let was = &self.was[first..=last];
        was.iter().all(Option::is_some) && was.windows(2).all(|two| two[0].map(|n| n + 1) == two[1])
    }

    /// Puts pages in the place of the last ones, from one on, and gives those back.
    fn put(&mut self, from: usize, pages: Vec<Page>) -> Made {
        let was = Made { pages: self.pages.split_off(from), was: self.was.split_off(from) };
        self.was.extend(pages.iter().map(|_| None));
        self.pages.extend(pages);
        was
    }

    /// Puts back what was there from one on.
    fn put_back(&mut self, from: usize, mut were: Made) {
        self.pages.truncate(from);
        self.was.truncate(from);
        self.pages.append(&mut were.pages);
        self.was.append(&mut were.was);
    }
}

/// A paragraph that is to give a line, by its thing in the row.
type Giver = usize;

/// What the pages that were tried looked at, and what boxes on them name and is not there.
#[derive(Debug, Default)]
struct Seen {
    looked: Vec<(usize, usize)>,
    missed: Vec<Carries>,
}

impl Seen {
    fn add(&mut self, pages: &[Page]) {
        self.looked.extend(pages.iter().flat_map(|page| page.looked.iter().copied()));
        self.missed.extend(pages.iter().flat_map(|page| page.missed.iter().cloned()));
    }

    fn add_of(&mut self, ending: &Ending) {
        self.looked.extend(ending.looked.iter().copied());
        self.missed.extend(ending.missed.iter().cloned());
    }

    fn on(self, ending: &mut Ending) {
        (ending.looked, ending.missed) = (together(&self.looked).into(), once(self.missed));
    }
}

impl Maker<'_> {
    /// Where the pages begin that are seen together with one.
    fn opens_at(&self, pages: &[Page], n: usize) -> usize {
        if n > 0 && self.design.opens(pages[n - 1].number) { n - 1 } else { n }
    }

    /// Pages were made or kept from one on, which are seen together: where one of them is the last but one of a
    /// division that ends with too few lines, that is mended, as far as pages before it can.
    ///
    /// Not where texts are tied to each other, since what one of them gives has the other wait.
    pub(super) fn settle(&self, made: &mut Made, from: usize) {
        if !self.flow.ties.is_empty() {
            return;
        }
        let mut n = from;
        while n < made.pages.len() {
            // What was tried in vain before a change is not known to be so still.
            let page = &mut made.pages[n];
            let vain = if page.ending.asked > 0 { std::mem::take(&mut page.ending) } else { Ending::default() };
            let is_kept = self.kept_after(page.number, &page.from.at).is_some();
            if !self.mend_kept(made, n, &vain) && !is_kept {
                self.mend(made, n, &vain);
            }
            n += 1;
        }
    }

    /// The first of the pages before one that can be asked for a line: in the same stretch of the running text, and
    /// none that is to end where it did, as the pages are kept.
    fn asked_from(&self, pages: &[Page], n: usize) -> usize {
        let begins = |page: &Page| page.from.begins != Begins::Text || self.flow.page_begins(&page.from.at);
        let stands = |page: &Page| {
            page.follows.is_none()
                && page.from.held.is_none()
                && page.from.between.is_empty()
                && !page.is_left_empty()
                && self.kept_after(page.number, &page.from.at).is_none()
        };
        let mut first = n;
        while first > 0 && n - first < FAR && !begins(&pages[first]) && stands(&pages[first - 1]) {
            first -= 1;
        }
        first
    }

    /// Mends the end of the division that comes after a page, where it would have too few lines on the next.
    fn mend(&self, made: &mut Made, n: usize, vain: &Ending) {
        let (left, mut seen) = self.seen_left(&made.pages[n], 0);
        let first = self.asked_from(&made.pages, n);
        let Left::Lines { lines, least, end } = left else { return };
        if first == n {
            return;
        }
        // It was tried with these very pages.
        if vain.asked == n - first && made.were(first, n) {
            made.pages[n].ending = vain.clone();
            return;
        }
        // Fewer lines, so that the page holds what is left; or more, so that as many come over as may stand alone.
        let mut ways: [(i32, usize, Vec<Giver>); 2] = [(-1, lines, Vec::new()), (1, least - lines, Vec::new())];
        let mut tries = 0;
        for page in (first..n).rev() {
            for (more, needs, givers) in &mut ways {
                for item in self.may_give(&made.pages[page]) {
                    // Where lines may not stand alone, the end may not move for one line, but for two.
                    if givers.len() > *needs || tries == TRIES {
                        break;
                    }
                    if !self.is_free(&made.pages[page], item) || !self.gives(&made.pages[page], item, *more, Why::End) {
                        continue;
                    }
                    tries += 1;
                    givers.push(item);
                    let head = self.made_from(&made.pages, page);
                    let mut tried = |givers: &[Giver]| {
                        let again = self.made_again(&made.pages, (head, n), givers, *more);
                        seen.add(&again);
                        let gave = gave(&made.pages[head..], &again, givers, *more);
                        let ends = again.get(n - head).is_some_and(|page| match self.left(page, 0) {
                            Left::Nothing => place(&page.next.at) == (end, 0),
                            left => left == Left::More,
                        });
                        (again, gave, ends)
                    };
                    let (mut again, gave, ends) = tried(givers);
                    if !gave {
                        givers.pop();
                    } else if ends {
                        // One that was tried before the last may have been in vain, as where its page ends for a rule.
                        for nth in (0..givers.len() - 1).rev() {
                            let less: Vec<Giver> = [&givers[..nth], &givers[nth + 1..]].concat();
                            let (without, gave, ends) = tried(&less);
                            if gave && ends {
                                (again, *givers) = (without, less);
                            }
                        }
                        made.put(head, again);
                        return self.together(made, (head, n), seen);
                    }
                }
            }
        }
        // It cannot be done: the pages are as they would be.
        made.pages[n].ending = Ending { asked: n - first, ..Ending::default() };
        seen.on(&mut made.pages[n].ending);
    }

    /// A paragraph was given no line on its page, and was not asked for one by the writer.
    pub(super) fn is_free(&self, page: &Page, item: usize) -> bool {
        self.flow.look(Of::Item(item)).more_lines == 0 && !page.given.iter().any(|(given, ..)| *given == item)
    }

    /// Where pages are made again from, for one of them to be another: with the one that it faces, but where that is
    /// the last of a text that ends on it, and has no part in it.
    fn made_from(&self, pages: &[Page], page: usize) -> usize {
        let opens = self.opens_at(pages, page);
        if self.goes_on(&pages[opens]) { opens } else { page }
    }

    /// The pages from one up to another made again, with some paragraphs given a line, and what faces the last of them.
    fn made_again(&self, pages: &[Page], (head, n): (usize, usize), givers: &[Giver], more: i32) -> Vec<Page> {
        self.ask(givers.iter().map(|&item| (item, more, Why::End)).collect());
        let mut out: Vec<Page> = Vec::new();
        while head + out.len() <= n {
            let from = out.last().map_or(&pages[head].from, |page| &page.next).clone();
            if self.has_all(head + out.len(), &from) {
                break;
            }
            out.extend(self.opening(head + out.len() + 1, &from));
        }
        self.ask(Vec::new());
        out
    }

    /// The pages from one up to the last but one of a division were made together.
    fn together(&self, made: &mut Made, (head, n): (usize, usize), seen: Seen) {
        for (before, page) in made.pages[head..=n].iter_mut().enumerate() {
            page.ending = Ending { before, after: n - head - before, ..Ending::default() };
        }
        seen.on(&mut made.pages[n].ending);
        // What faces the first of them is kept with it after a change, by what both looked at.
        let opens = self.opens_at(&made.pages, head);
        if let [left, right] = &mut made.pages[opens..=head] {
            left.looked = together(&[&left.looked[..], &right.looked].concat()).into();
            left.missed = once([&left.missed[..], &right.missed].concat());
            (right.looked, right.missed) = (left.looked.clone(), left.missed.clone());
        }
    }

    /// What a page leaves to the next of its division, and what was looked at for that.
    fn seen_left(&self, page: &Page, beyond: usize) -> (Left, Seen) {
        self.looked.borrow_mut().clear();
        let left = if page.follows.is_none() { self.left(page, beyond) } else { Left::Unknown };
        (left, Seen { looked: self.looked.take(), missed: Vec::new() })
    }

    /// The pages are kept, and some of those before the end of a division were given a line for it then: that is still
    /// what it was given for, and the paragraphs that have it are the same. Known by this, that the pages would end at
    /// the same places if they were not kept. Says whether it is so.
    fn mend_kept(&self, made: &mut Made, n: usize, vain: &Ending) -> bool {
        if self.flow.read.kept.is_empty() || made.pages[n].ending != Ending::default() {
            return false;
        }
        // As many lines are left as came over then, or a few more.
        let (left, mut seen) = self.seen_left(&made.pages[n], FEW_MORE);
        if !matches!(left, Left::Nothing | Left::Lines { .. }) {
            return false;
        }
        self.free.set(true);
        let first = self.asked_from(&made.pages, n);
        let head = self.made_from(&made.pages, first);
        if first == n || (vain.asked == n - head && made.were(head, n)) {
            self.free.set(false);
            made.pages[n].ending = vain.clone();
            return false;
        }
        let plain = self.made_again(&made.pages, (head, n), &[], 0);
        seen.add(&plain);
        let kept = made.put(head, plain);
        if made.pages.len() > n {
            self.mend(made, n, &Ending::default());
        }
        self.free.set(false);
        let now = &made.pages[head..];
        let is_mended = now.get(n - head).is_some_and(|page| page.ending.before > 0);
        seen.add_of(now.get(n - head).map_or(&Ending::default(), |page| &page.ending));
        let is_so = is_mended && now.iter().all(|page| self.ends_as_kept(page));
        if is_so {
            made.pages[head..].iter_mut().for_each(|page| self.is_kept(page));
            self.together(made, (head, n), seen);
        } else {
            made.put_back(head, kept);
            made.pages[n].ending = Ending { asked: n - head, ..Ending::default() };
            seen.on(&mut made.pages[n].ending);
        }
        is_so
    }
}

/// Paragraphs came to a line more or fewer on some pages than on those that were there before.
fn gave(was: &[Page], now: &[Page], givers: &[Giver], more: i32) -> bool {
    let lines = |pages: &[Page], item: usize| pages.iter().map(|page| lines_of(page, item)).sum::<usize>() as i64;
    givers.iter().all(|&item| lines(now, item) - lines(was, item) == i64::from(more))
}
