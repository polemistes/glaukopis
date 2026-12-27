//! Pages laid one by one, by hand.
//!
//! What is done to a page is a change of the design, worked out here and
//! written by the window as the writer's own, by its path: one step of undo.
//! The pages of the document, or of an element that has pages of its own, are
//! a row of designs in `uses`, of which one comes again for as long as there is
//! more to put on it: the last, or those that are said to (`Design::pages_of`).
//! A page that is laid by hand has a place of its own in that row, and a design
//! that is its own alone (`own`): what is said of that page alone is said there,
//! as its boxes and what each carries. Where a page is one of those that come
//! again, the row is first made as long as to reach it, with a place for each of
//! them up to it ([`Run::reached`]). Such a place is passed by where the text
//! does not come so far, and one that was laid by hand is not.
//!
//! - **A page added**, after or before another, is empty: its design is based
//!   on that of the pages that come after all those laid, without what carries
//!   the running text, which goes on after it. One put before another has no box for what begins on that either.
//! - **A page whose boxes are copied** has its boxes, and waits to be told what
//!   each of those that named an element or a picture carries.
//! - **A page taken away** takes its boxes with it, and never a text: what they
//!   named stands among what is not placed yet. Every page can be, also the last one: then there are none (`none` in
//!   `uses`), until one is added. Only one that was added since a text goes on is there for as long as that needs it, and
//!   the only page of an element that has its own, while it has a box for the text of that.
//! - **A page moved**, or two that face each other, stands before another.
//! - **A page comes again** for the boxes on it that have it do so ([`BoxDesign::adds`]), and is as any other where it has
//!   none (`as_made` in `carried.rs`). It is said of a box ([`Laying::Repeat`]).
//! - **A page that comes again** is one page of the row, whichever of those that came of it is asked about: taken away
//!   or moved, it takes them all with it. Of two that come again together one can be taken away, and the other then comes
//!   again alone, or they can change sides. A page put among such two and two is put there with an empty one that faces
//!   it, so that the two go on facing each other.
//! - **A page with a box that is to be on every page like it** comes again from then on, where it does not already
//!   ([`Laying::Again`]): a page is made of it, with its look and without its boxes, that comes again after it; and it is
//!   made on that itself, so that what else is on it stays on it alone. It is the first of those then: one of them that
//!   was changed by hand, as any is that is laid by hand where it comes again ([`Design::stands_for`]).
//! - **A page that follows the text** has no place in the row, but a letter that it stands after (`On::After`), and a
//!   design of its own as a page of the row that is laid by hand has. The window writes the letter, which is worked out
//!   here ([`Laid::follows`]): of the page that is added beside such a one, that is copied, moved, or no longer
//!   has its place in the row.
//! - **Pages of its own** for an element are its first and one that comes again, each made on what the element stands on.
//! - **Another design for a page** is said of it alone, or of every page like it:
//!   where the design comes in what an element of a kind has, of all of those.
//! - **A design made of a page** is its boxes and how they look, without what
//!   they carry, with a name the writer gives it; the page is then made by it,
//!   and keeps what each of its boxes carries.
//!
//! The pages of an element that has something said within it are laid as any others: what is done to them is said in the
//! design of the document, which the one that holds in the element is made of. So a page added there has what is said of
//! the pages of the element, as another head, since its design is made on theirs. Those of an element in a text of its own,
//! which a box shows, are not laid by hand.

use std::collections::BTreeMap;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::read::adjusting::{Follows, Goes, Pin};
use crate::read::carried::Pages;
use crate::read::design::{Design, TEXT, step_of};
use crate::read::reading::{Element, What};
use crate::read::settings::Said;
use crate::read::sheet::{ALL, BASED, BOXES, BoxDesign, CHANGED, Carries, InRow, LEFT, NAME, OWN, Repeats, Use};
use crate::set::book::Book;
use crate::set::flow::{Of, Stands};
use crate::set::paging::{Page, PageBox};
use crate::set::source::Spot;

/// Where a box stands on a page, by any of which it has a place of its own.
const PLACE: [&str; 7] = ["from", "inner", "outer", "top", "foot", "width", "height"];

/// What is done to a page.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "do", rename_all = "camelCase")]
pub enum Laying {
    /// An empty page after it, with a design of its own by this id.
    After { id: String },
    /// The same, after the last of the pages that come again with it, however many they become.
    AfterRun { id: String },
    /// The same, before it.
    Before { id: String },
    /// A page after it with the same boxes, empty.
    Copy { id: String },
    /// It is taken away, with its boxes.
    Away,
    /// It is moved, with the page after it where `count` is two, to stand
    /// before the page `to`, counted from 1, or after the last of them where
    /// `to` is one past that.
    Move { count: usize, to: usize },
    /// It follows the text: it has no place in the row any more, and stands after the last letter before it, with a
    /// design of its own by this id where it has none.
    Follow { id: String },
    /// One that follows the text is always this page: it has the place in the row where it stands.
    Stay,
    /// It comes again for as long as the text in a box of it has more to come, alone or together with the one that faces
    /// it; or it does not for that box. No other box of it has it do so that did not, but on the page that faces it all do.
    Repeat {
        repeats: Repeats,
        /// The box, by its name in the design of the page; none where it is to come again for no box at all.
        #[serde(default)]
        name: String,
        /// What a design is called by that has what was said of the page alone, where anything was.
        #[serde(default)]
        id: String,
    },
    /// A box of it is to be on every page like it, of which there are none: it comes again from now on, with the page
    /// that faces it where that does so already. What it is made on then has its look, by `id`, and nothing of its own
    /// boxes, which stay on this page: the window says the box there.
    Again { id: String },
    /// The element has pages of its own: its first page, made on the one it begins on now, and one that comes again,
    /// made on that which its text goes on on, both by `id`; and what the two are called where one chooses a design.
    PagesOf {
        element: String,
        id: String,
        #[serde(default)]
        names: (String, String),
    },
    /// Another of the designs of the document for it: for it alone, with a
    /// design of its own by `id` where it has none, or for every page like it.
    Design {
        name: String,
        every: bool,
        #[serde(default)]
        id: String,
    },
    /// A design of the document made of it, by `id`, with the name the writer gives it.
    Make { id: String, name: String },
    /// The number and the name of an element on it each by itself (`together: apart`), each in a box of its own on
    /// the first page of the element: of every element like it, or of it alone. That page is given a design of its own
    /// by `id`, made on the one it had, with a box for the number and one for the name where it has none, so that
    /// nothing else with that design is changed. Of it alone, the window says by hand of its name that they stand
    /// apart; of every one, it is said of the level or the other part.
    Apart {
        element: String,
        every: bool,
        #[serde(default)]
        id: String,
        /// Where no element of it is on the pages, of every one: the level or the other part, by its id. Its first
        /// page is then the design that its pages begin with where it says one, or else that of the running text.
        #[serde(default)]
        level: String,
    },
}

/// What is to be said of the design, so that it is done.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Laid {
    /// The designs of pages of which all that the document says is let go
    /// first, by every path under `pages/<name>`: those that are gone, and
    /// those said here anew whole.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub let_go: Vec<String>,
    /// The changes of the design, by their paths.
    pub say: BTreeMap<String, Value>,
    /// The page on which what was done is to be seen, counted from 1.
    pub page: usize,
    /// The pages, counted from 1, of which all that was said of them alone is said in a design now, and is to be let go
    /// of where it was: but for the boxes that were drawn on them, which follow the text.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub alone: Vec<usize>,
    /// The pages, counted from 1, that are taken away: a box that was drawn on one of them and has no text to follow
    /// goes with it.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub gone: Vec<usize>,
    /// A page follows the text, so. One that followed it before and was moved, taken away or put into the row follows
    /// it so no longer.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub follows: Option<Following>,
}

/// How a page of the writer's own is to follow the text, as an adjustment (`On::After`) says it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Following {
    /// The design that is its own.
    pub design: String,
    /// The letter that it stands after, which is in an element.
    pub from: Spot,
    /// Where it stands among those that follow the same letter, the least first.
    pub order: f64,
}

/// What a page is among the pages it is one of, where it can be laid by hand.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageLaid {
    /// The name of its design.
    pub design: String,
    /// What the writer called that, where it was made of a page.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub called: Option<String>,
    /// Its design is its own alone, laid by hand: what is said of it alone is said there.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub own: bool,
    /// The design that its own is made on, where it has one: what is said of every page like it is said there.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub based: Option<String>,
    /// It has a place of its own among its pages, and is not one of those that
    /// come after all of them: it can be taken away and moved.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub once: bool,
    /// It is the first of its pages.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub first: bool,
    /// It comes again, alone or together with the one that faces it.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub repeats: Option<Repeats>,
    /// It was added so, and is not the first of those: it goes when what is on it does.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub added: bool,
    /// There is no page like it, as it was laid by hand and does not come again ([`Laying::Again`]).
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub none_like: bool,
    /// Something goes on from page to page on those that come again with it.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub runs: bool,
    /// It can come again together with the one that faces it.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub faces: bool,
    /// It has no place in a row of pages, but follows the text: the element that has the letter it stands after.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub follows: Option<String>,
    /// It cannot be taken away: it is the only page of an element that has pages of its own, and has a box for the text of
    /// that, which would have no other.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub stays: bool,
    /// It has a place in the row, and there is text before it that it can follow instead.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub can_follow: bool,
    /// Where another design is said for every page like it, and those are of
    /// every element of a division: what that is called in the document's own
    /// words, *chapter*.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub every: Option<String>,
}

/// The pages that a page is one of.
#[derive(Clone)]
struct Run<'a> {
    /// The design that they are made by, which holds within the element where anything is said in that.
    design: &'a Design,
    /// What `uses` says them by: `all`, or `#` and the id of the element.
    key: String,
    element: Option<&'a Element>,
    pages: &'a Pages,
    /// Which page of their row it is, and how many came before it that are the same one.
    nth: usize,
    copy: usize,
    /// So many places before the first of those that come again it stands, where it is seen as one of them ([`Run::whole`]).
    before: usize,
}

impl Run<'_> {
    /// The row of pages, made so long that this page has a place of its own in it, and those of the same run that are
    /// asked for too; and where in it they stand.
    fn reached(&self, others: &[(usize, usize)]) -> (Vec<InRow>, Vec<usize>) {
        let asked: Vec<(usize, usize)> = [(self.nth, self.copy)].iter().chain(others).copied().collect();
        let (list, at, _) = self.placed(&asked);
        (list, at)
    }

    /// The row of pages, made so long that those that are asked for have a place of their own in it: where in it they
    /// stand, and where each page of the row as it is said stands.
    fn placed(&self, asked: &[(usize, usize)]) -> (Vec<InRow>, Vec<usize>, Vec<usize>) {
        let mut list: Vec<InRow> = Vec::new();
        let (mut at, mut said) = (vec![0; asked.len()], Vec::with_capacity(self.pages.row.len()));
        let mut nth = 0;
        while nth < self.pages.row.len() {
            let unit = self.pages.unit(nth);
            let long = unit.last + 1 - unit.first;
            for (at, (of, copy)) in at.iter_mut().zip(asked).filter(|(_, (of, _))| unit.all().contains(of)) {
                *at = list.len() + of - unit.first + if unit.again { copy * long } else { 0 };
            }
            let copies = asked.iter().filter(|(of, _)| unit.again && unit.all().contains(of)).map(|(_, copy)| copy + 1);
            for _ in 0..copies.max().unwrap_or(0) {
                list.extend(self.pages.row[nth..=unit.last].iter().map(|one| one.design.clone().into()));
            }
            said.extend(list.len()..list.len() + long);
            list.extend(self.pages.row[nth..=unit.last].iter().cloned());
            nth = unit.last + 1;
        }
        (list, at, said)
    }

    /// How many pages stand right before one that comes again in the row, by its place there, and are as that, with
    /// nothing said of them: the writer sees one page that comes again, whichever of these the text came to first.
    fn plain(&self, nth: usize) -> usize {
        let (row, unit) = (&self.pages.row, self.pages.unit(nth));
        let is_as = |one: &&InRow| !one.is_marked() && one.design == row[unit.first].design;
        if unit.again && !unit.is_two() { row[..unit.first].iter().rev().take_while(is_as).count() } else { 0 }
    }

    /// Where in the row, before those that come again by the place of one of them, others stand that are of them: as they
    /// are, or changed by hand, while they have a box that has them come. Of two that come together it is where the first of the two is. The writer's own pages
    /// may stand among them.
    fn others(&self, nth: usize) -> Vec<usize> {
        let (row, unit) = (&self.pages.row, self.pages.unit(nth));
        let long = unit.last + 1 - unit.first;
        let mut out = Vec::new();
        let mut at = unit.first;
        while unit.again && at >= long {
            at -= long;
            let those = &row[at..at + long];
            let is_of = |(one, of): (&InRow, &InRow)| self.design.stands_for(&one.design) == of.design;
            let adds = || (at..at + long).any(|nth| self.pages.has_on(nth, BoxDesign::adds));
            if those.iter().any(InRow::is_marked) {
                break;
            } else if those.iter().zip(&row[unit.first..]).all(is_of) && adds() {
                out.push(at);
            } else if !those.iter().all(|one| self.design.is_own(&one.design)) {
                break;
            }
        }
        out.reverse();
        out
    }

    /// How many places the first of them stands before those that come again.
    fn leads(&self, nth: usize) -> usize {
        self.others(nth).first().map_or(0, |first| self.pages.unit(nth).first - first)
    }

    /// The same page, as one of those that come again where it stands before them and is of them.
    fn whole(self) -> Self {
        match self.among(self.nth) {
            Some(nth) => Run { nth, copy: 0, before: nth - self.nth, ..self },
            None => self,
        }
    }

    /// Which of those that come again a page of the row is as, where it stands before them and is of them.
    fn among(&self, of: usize) -> Option<usize> {
        if self.pages.unit(of).again {
            return None;
        }
        let of_them = |nth: usize| {
            let unit = self.pages.unit(nth);
            let long = unit.last + 1 - unit.first;
            let at = self.others(nth).into_iter().find(|&at| (at..at + long).contains(&of))?;
            // Of two that come again together it is the one at the same side.
            Some(unit.first + of - at)
        };
        let after = (of + 1..self.pages.row.len()).find(|&nth| self.pages.unit(nth).again);
        after.and_then(of_them)
    }

    /// The page was changed by hand, as one of those that come again, and no text comes to it any more: it is there for
    /// what was changed, and is a page as any other.
    fn is_spare(&self, page: &Page) -> bool {
        let is_empty = |of: &PageBox| of.holds.pieces().iter().all(|piece| piece.filled.things.is_empty());
        self.design.is_own(self.name()) && self.among(self.nth).is_some() && page.boxes.iter().all(is_empty)
    }

    /// The row without the page, and the designs that go with it: of those that come again all that are of them, but not
    /// the writer's own among them. None of the page that is only there since another comes again.
    fn without(&self, page: &Page) -> Option<(Vec<InRow>, Vec<String>)> {
        let is_once = self.is_spare(page) || self.comes_once(0);
        let whole = if is_once { self.clone() } else { self.clone().whole() };
        let those = whole.pages.unit(whole.nth);
        let (mut list, gone) = if those.again {
            let (mut list, by) = whole.said();
            if those.is_two() {
                list[those.first - by].repeats = None;
                list[those.first + those.last - whole.nth - by].repeats = Some(Repeats::One);
            }
            let mut there: Vec<usize> = left_of(&whole, by);
            there.iter_mut().for_each(|at| *at += whole.nth - those.first);
            there.push(whole.nth - by);
            let gone = there.into_iter().rev().map(|n| list.remove(n).design).collect();
            (list, gone)
        } else if is_once {
            let mut list = whole.pages.row.clone();
            let gone = vec![list.remove(whole.nth).design];
            (list, gone)
        } else {
            return None;
        };
        // One that would only come where it is needed does not stand there in the place of the first.
        let is_hidden = |one: &InRow| {
            let goes_on = || self.design.boxes_of(&one.design).iter().any(|(_, of)| of.goes_on());
            !one.is_marked() && !self.design.is_own(&one.design) && !goes_on()
        };
        if self.nth == 0 && !self.pages.marked && list.iter().all(is_hidden) {
            list.clear();
        }
        // None of those that are left is to come again because it is the last.
        if (those.again || whole.pages.marked)
            && !list.iter().any(InRow::is_marked)
            && let Some(last) = list.last_mut()
        {
            last.repeats = Some(Repeats::Not);
        }
        Some((list, gone))
    }

    /// The pages, counted from 1, that go when the page `n` is taken away: that alone, or all that come again as it does,
    /// but not the writer's own among them.
    fn goes_with(&self, book: &Book, n: usize) -> Vec<usize> {
        let whole = self.clone().whole();
        if self.is_spare(&book.pages[n]) || !whole.pages.unit(whole.nth).again {
            return vec![n + 1];
        }
        let is_of = |of: Run| of.key == whole.key && of.whole().nth == whole.nth;
        (0..book.pages.len()).filter(|&m| run_of(book, m).is_some_and(is_of)).map(|m| m + 1).collect()
    }

    /// The text of an element with pages of its own has this page and no other, so that it is there for as long as it has
    /// a box for that.
    fn stays(&self, page: &Page) -> bool {
        let unit = self.pages.unit(self.nth);
        let has_text = unit.all().any(|nth| self.pages.has_on(nth, |of| of.carries == Carries::Text));
        self.element.is_some() && has_text && self.without(page).is_some_and(|(list, _)| list.is_empty())
    }

    /// How it comes again, where it does.
    fn repeats(&self) -> Option<Repeats> {
        let unit = self.pages.unit(self.nth);
        unit.again.then_some(if unit.is_two() { Repeats::Two } else { Repeats::One })
    }

    /// How it does for one of its boxes, by the name of that; or for any where none is given.
    fn repeats_for(&self, of: &str) -> Option<Repeats> {
        let adds = |(name, box_): (&str, &BoxDesign)| box_.adds() && (of.is_empty() || name == of);
        self.repeats().filter(|_| self.pages.boxes_on(self.nth).any(adds) || of.is_empty())
    }

    /// Whether the pages come again as they do whether one of its boxes has them do so or not: where it is not to, for
    /// another; and where it is to have them come so, in the same way.
    fn repeats_besides(&self, of: &str, how: Repeats) -> bool {
        let others = |nth: usize| {
            let mut boxes = self.pages.boxes_on(nth);
            boxes.any(|(name, box_)| box_.adds() && (nth != self.nth || name != of))
        };
        !of.is_empty()
            && match how {
                Repeats::Not => self.repeats().is_some() && self.pages.unit(self.nth).all().any(others),
                how => self.repeats() == Some(how),
            }
    }

    /// The number of the first of the pages that come again with it, whose own is `number`. What stands among them and
    /// is none of the row, as a page that follows the text, is passed by.
    fn first(&self, book: &Book, number: usize) -> usize {
        let unit = self.pages.unit(self.nth);
        let come = self.copy * (unit.last + 1 - unit.first) + self.nth - unit.first + self.leads(self.nth);
        let is_in_row =
            |n: &usize| book.pages.get(n - 1).is_some_and(|page| page.design.is_some() && !page.follows.is_some());
        let mut before = (1..number).rev().filter(is_in_row);
        come.checked_sub(self.before + 1).and_then(|back| before.nth(back)).unwrap_or(number)
    }

    /// The row as it is said, with it said too of the last that it comes again, where it does because nothing is said,
    /// so that another can be put after it; and without those that stand before the page and are as it is. With how many
    /// places that and all after it stand before where they stood.
    fn said(&self) -> (Vec<InRow>, usize) {
        let mut row = self.pages.row.clone();
        if let Some(last) = row.last_mut().filter(|_| self.pages.last_comes()) {
            last.repeats = Some(Repeats::One);
        }
        let (first, by) = (self.pages.unit(self.nth).first, self.plain(self.nth));
        row.drain(first - by..first);
        (row, by)
    }

    /// The number of the page, counted from 1, that comes after all that come again with it.
    fn after(&self, book: &Book, n: usize) -> usize {
        let unit = self.pages.unit(self.nth);
        let is_past = |m: &usize| match run_of(book, *m) {
            _ if book.pages[*m].follows.is_some() => false,
            Some(other) if other.key == self.key => other.nth > unit.last,
            // Where elements have pages of their own these stand in the place of the pages that the text goes on on.
            _ => self.key != ALL || !unit.all().contains(&self.pages.home),
        };
        (n + 1..book.pages.len()).find(is_past).unwrap_or(book.pages.len()) + 1
    }

    /// The design of the page.
    fn name(&self) -> &str {
        self.pages.design(self.nth)
    }

    /// Whether there is no page like it: it is laid by hand, and does not come again. One that was changed and is one of
    /// those that come again has others like it.
    fn has_none_like(&self) -> bool {
        let row = 0..self.pages.row.len();
        let comes = self.design.stands_for(self.name());
        let mut again = row.filter(|&nth| self.pages.unit(nth).again);
        self.design.is_own(self.name()) && self.comes_once(0) && again.all(|nth| self.pages.design(nth) != comes)
    }

    /// Whether the page, or one so many after it in the row, has a place of its own among its pages, which can be taken
    /// away and moved. One made as those are that come again after it has none.
    fn comes_once(&self, after: usize) -> bool {
        let nth = self.nth + after;
        nth < self.pages.row.len() && !self.pages.unit(nth).again && self.among(nth).is_none()
    }
}

/// What a page is among those it is one of; none where it cannot be laid by hand.
pub fn laid_of(book: &Book, n: usize) -> Option<PageLaid> {
    let design = &book.design;
    if let Some(name) = follower(book, n) {
        let (design, based) = (name.to_owned(), Some(based_of(design, name)));
        let of = book.pages[n].follows.and_then(|(item, ..)| book.flow.read.items[item].place.element.as_deref());
        let follows = Some(of.unwrap_or_default().to_owned());
        return Some(PageLaid { design, based, own: true, once: true, follows, ..PageLaid::default() });
    }
    let run = run_of(book, n)?;
    let design = run.design;
    let name = run.name().to_owned();
    let (page_key, then_key) = keys_of(design, &run);
    let key = if run.nth == 0 { page_key } else { then_key };
    let every = run
        .element
        .filter(|e| key == e.like)
        .and_then(|e| e.is.as_ref())
        .map(|is| design.called(&is.id, book.flow.read.about.language.as_deref()));
    let (once, first, none_like, stays) =
        (run.comes_once(0), run.nth == 0, run.has_none_like(), run.stays(&book.pages[n]));
    let is_spare = run.is_spare(&book.pages[n]);
    let once = once || is_spare;
    let run = if is_spare { run } else { run.whole() };
    let unit = run.pages.unit(run.nth);
    Some(PageLaid {
        called: design.pages.get(&name).and_then(|said| said.get(NAME)).and_then(Value::as_str).map(str::to_owned),
        own: design.is_own(&name),
        based: design.is_own(&name).then(|| based_of(design, &name)),
        once,
        first,
        repeats: run.repeats(),
        added: unit.again && (run.copy > 0 || run.leads(run.nth) > run.before),
        none_like,
        runs: unit.again
            && (run.copy > 0
                || unit.all().any(|nth| run.pages.has_on(nth, BoxDesign::adds))
                || run.after(book, n) > n + 2),
        faces: !unit.is_two() && facing(book, &run, n).is_some(),
        follows: None,
        stays,
        can_follow: once && !unit.again && last_before(book, n).is_some(),
        every,
        design: name,
    })
}

/// What is to be said of the design for something to be done to a page,
/// counted from 1; none where it cannot be done there.
pub fn lay(book: &Book, number: usize, laying: &Laying) -> Option<Laid> {
    if book.pages.is_empty() {
        return first_page(&book.design, laying);
    }
    let n = number.checked_sub(1)?;
    if let Laying::Apart { element, every, id, level } = laying {
        return match element.trim().is_empty() {
            true => apart_of_level(book, number, level, id),
            false => apart(book, number, element, *every, id),
        };
    }
    if let Laying::PagesOf { element, id, names } = laying {
        return pages_of_its_own(book, n, element, id, names);
    }
    if let Some(name) = follower(book, n) {
        return lay_follower(book, n, name, laying);
    }
    let run = run_of(book, n)?;
    let design = run.design;
    let unit = run.pages.unit(run.nth);
    // Those that come again with it, where any do.
    let whole = run_of(book, n)?.whole();
    let those = whole.pages.unit(whole.nth);
    let (mut list, places) = run.reached(&[]);
    let at = places[0];
    let mut out = Laid { page: number, ..Laid::default() };
    let mut page = |name: &str, said: Value| _ = out.say.insert(format!("pages/{}", step_of(name)), said);
    let rows = &book.flow.rows;
    let leads = rows.leads().filter(|_| run.element.is_none() && rows.is_led(book.pages[n].from.at.item));
    match laying {
        // Put in the row before the first page that the text comes to after elements that have others, it would stand
        // before all of those: it follows the text there.
        Laying::Before { id } if leads.is_some_and(|leads| at <= leads) => {
            let (there, follows) = last_before(book, n)?;
            let name = own_name(id)?;
            let empty = empty_page(design, run.pages.design(run.pages.home));
            page(&name, without_what_begins(book, n, empty));
            out.page = there + 2 + followers(book, there);
            out.follows = Some(Following { design: name, ..follows });
            return Some(out);
        }
        Laying::After { id } | Laying::Before { id } | Laying::Copy { id } => {
            let name = own_name(id)?;
            let after = !matches!(laying, Laying::Before { .. });
            let empty = empty_page(design, run.pages.design(run.pages.home));
            let mut those: Vec<InRow> = vec![name.clone().into()];
            // Among pages that come again two and two they are two, the other one empty.
            let (mut place, mut on) = (at + usize::from(after), number + usize::from(after));
            if unit.again && unit.is_two() {
                let other = format!("{name}-2");
                page(&other, empty.clone());
                those.push(other.into());
                let is_last = run.nth == unit.last;
                (place, on) = match after {
                    true => (place + usize::from(!is_last), on + usize::from(!is_last)),
                    false => (place - usize::from(is_last), on - usize::from(is_last)),
                };
            }
            list.splice(place..place, those);
            let said = match laying {
                Laying::Copy { .. } => copy_of(book, n, run.name()),
                Laying::Before { .. } => without_what_begins(book, n, empty),
                _ => empty,
            };
            page(&name, said);
            out.page = on;
        }
        Laying::AfterRun { id } => {
            let name = own_name(id)?;
            let by;
            (list, by) = whole.said();
            list.insert(those.last + 1 - by, name.clone().into());
            page(&name, empty_page(design, run.pages.design(run.pages.home)));
            out.page = whole.after(book, n);
        }
        Laying::Away => {
            if run.stays(&book.pages[n]) {
                return None;
            }
            out.page = match those.again && !run.is_spare(&book.pages[n]) {
                true => whole.first(book, number),
                false => number.min(book.pages.len().saturating_sub(1)).max(1),
            };
            let gone;
            (list, gone) = run.without(&book.pages[n])?;
            out.gone = run.goes_with(book, n);
            let is_left = |gone: &String| list.iter().any(|one| one.design == *gone);
            out.let_go.extend(gone.into_iter().filter(|gone| design.is_own(gone) && !is_left(gone)));
            if list.is_empty() {
                // What the row was is left as it is said: the pages of the elements that say nothing of theirs are as those.
                out.say.insert(format!("uses/{}/none", step_of(&run.key)), true.into());
                return Some(out);
            }
        }
        Laying::Repeat { repeats, name: of, .. } if *repeats == whole.repeats_for(of).unwrap_or(Repeats::Not) => {
            return None;
        }
        // Of a box that is only there within the element the document has nothing to say.
        Laying::Repeat { name: of, .. } if is_only_within(book, &run, of) => return None,
        // The pages come as they did: for another box still, or for one more.
        Laying::Repeat { repeats, name: of, .. } if whole.repeats_besides(of, *repeats) => {
            say_adds(design, (whole.name(), whole.name()), &mut out.say, |name, _| {
                (name == of).then_some(*repeats != Repeats::Not)
            });
            return Some(out);
        }
        Laying::Repeat { repeats, id, name: of } => match repeats {
            Repeats::Not => {
                let by;
                (list, by) = whole.said();
                let first = those.first - by;
                list[first].repeats = None;
                // The first of them is the page that is left, with those that were changed by hand, and the writer's own
                // that stood among them.
                let mut others = left_of(&whole, by);
                others.push(first);
                for &at in others[1..].iter().rev() {
                    let there = at..at + those.last + 1 - those.first;
                    let are_alike = list[there.clone()]
                        .iter()
                        .zip(those.all())
                        .all(|(one, nth)| one.design == whole.pages.design(nth));
                    if are_alike {
                        list.drain(there);
                    }
                }
                if !list.iter().any(InRow::is_marked) {
                    list[others[0]].repeats = Some(Repeats::Not);
                }
                out.page = whole.first(book, number);
            }
            Repeats::One if those.again => {
                let by;
                (list, by) = whole.said();
                list[those.first - by].repeats = None;
                list[whole.nth - by].repeats = Some(Repeats::One);
                // The other of the two stands once, where it was first.
                let others = left_of(&whole, by);
                let other = those.last - whole.nth;
                if !others.is_empty() {
                    let gone = others[1..].iter().copied().chain([those.first - by]);
                    gone.rev().for_each(|at| _ = list.remove(at + other));
                }
            }
            Repeats::One => {
                if let Some((name, said)) = with_what_is_alone(book, n, run.name(), id, &|name| name == of) {
                    page(&name, said);
                    list[at].design = name;
                    out.alone.push(number);
                }
                say_adds(design, (run.name(), &list[at].design), &mut out.say, |name, _| Some(name == of));
                comes_again(&mut list, at..at + 1, Repeats::One, run.pages, &[run.nth]);
            }
            Repeats::Two => {
                let other = facing(book, &run, n)?;
                let (reached, places, said) = run.placed(&[(run.nth, run.copy), (other.nth, other.copy)]);
                list = reached;
                // One of them that came again alone does so no more after the two, where no text would be left for it.
                let mut alone = [run.nth, other.nth].map(|nth| said[nth]);
                alone.sort_unstable();
                for at in alone.into_iter().rev().filter(|at| !places.contains(at)) {
                    if list[at].is_marked() {
                        list.remove(at);
                    }
                }
                let faced = design.faced_by(number)?;
                let mut boxes = BTreeMap::new();
                for (number, run, there) in [(number, &run, places[0]), (faced, &other, places[1])] {
                    let id = if there == places[0] { id.clone() } else { format!("{id}-2") };
                    let is_once = !run.pages.unit(run.nth).again;
                    if let Some((name, said)) =
                        with_what_is_alone(book, number - 1, run.name(), &id, &|name| there != places[0] || name == of)
                            .filter(|_| is_once)
                    {
                        page(&name, said);
                        list[there].design = name;
                        out.alone.push(number);
                    }
                    let is_this = there == places[0];
                    if is_once || is_this {
                        say_adds(design, (run.name(), &list[there].design), &mut boxes, |name, _| match is_this {
                            true if name == of => Some(true),
                            true => is_once.then_some(false),
                            false => Some(true),
                        });
                    }
                }
                let first = places[0].min(places[1]);
                comes_again(&mut list, first..first + 2, Repeats::Two, run.pages, &[run.nth, other.nth]);
                out.say.append(&mut boxes);
            }
        },
        Laying::Again { id } => {
            if !run.has_none_like() {
                return None;
            }
            let now = run.name().to_owned();
            let made = own_name(id)?;
            let (whole, alone) = apart_from_its_boxes(design, &now, &made);
            page(&made, whole);
            page(&now, alone);
            // The page that faces it, where the one right after the two is the same and comes again.
            let faced = facing(book, &run, n).and_then(|other| {
                let (reached, places) = run.reached(&[(other.nth, other.copy)]);
                let (first, next) = (places[0].min(places[1]), places[0].max(places[1]) + 1);
                let is_again = |one: &InRow| match run.pages.marked {
                    true => one.repeats == Some(Repeats::One),
                    false => next + 1 == reached.len(),
                };
                let comes = reached.get(next).is_some_and(|one| one.design == other.name() && is_again(one));
                comes.then_some((reached, places[0], first, next))
            });
            match faced {
                Some((reached, mine, first, next)) => {
                    list = reached;
                    let mut both: Vec<InRow> = vec![list[first].clone(), list[first + 1].clone()];
                    both[mine - first] = made.into();
                    both[0].repeats = Some(Repeats::Two);
                    list.splice(next..=next, both);
                }
                None => {
                    list.insert(at + 1, made.into());
                    comes_again(&mut list, at + 1..at + 2, Repeats::One, run.pages, &[run.nth]);
                }
            }
            out.let_go.push(now);
        }
        Laying::Follow { id } => {
            let (there, follows) = last_before(book, n).filter(|_| run.comes_once(0) && !those.again)?;
            out.page = there + 2 + followers(book, there);
            let gone = list.remove(at);
            // None of those that are left is to come again because it is the last.
            if gone.is_marked() && !list.iter().any(InRow::is_marked) {
                list.last_mut()?.repeats = Some(Repeats::Not);
            }
            let name = match gone.design {
                own if design.is_own(&own) => own,
                on => {
                    let own = own_name(id)?;
                    page(&own, json!({OWN: true, BASED: on}));
                    own
                }
            };
            out.follows = Some(Following { design: name, ..follows });
        }
        Laying::Move { to, .. } if those.again => return moved_whole(book, &whole, number, in_row_from(book, *to)),
        Laying::Move { count, to } => {
            let to = &in_row_from(book, *to);
            let count = (*count).clamp(1, 2);
            if (0..count).any(|n| !run.comes_once(n)) {
                return None;
            }
            // Where it is to stand, among the same pages: before a page of them, or after the last.
            let there = match to.checked_sub(1).and_then(|to| run_of(book, to)) {
                Some(there) if there.key == run.key => Some((there.nth, there.copy)),
                _ if to.checked_sub(1)? == book.pages.len() || is_after(book, &run, to - 1) => None,
                _ => return None,
            };
            let is_before = there.is_some();
            let (at, there) = match there {
                Some(there) => {
                    let (reached, places) = run.reached(&[there]);
                    list = reached;
                    (places[0], places[1])
                }
                // After the last: before the one for all the rest, where none is said to come again.
                None if list.iter().any(|one| one.repeats.is_some()) => (at, list.len()),
                None => (at, list.len() - 1),
            };
            if there >= at && there <= at + count {
                return None;
            }
            let moving: Vec<InRow> = list.drain(at..at + count).collect();
            let there = if there > at { there - count } else { there };
            // Before a page it takes the place of that, however many of those between have one place in the row.
            out.page = match is_before {
                true if *to > number => to - count,
                true => *to,
                false => (number + there).saturating_sub(at).max(1),
            };
            list.splice(there..there, moving);
        }
        Laying::Design { name, every, id } => {
            if !design.pages.contains_key(name) && name != TEXT {
                return None;
            }
            if *every {
                return Some(every_page(design, &run, name, number));
            }
            let now = run.name().to_owned();
            // One of those that come again has its design with the others, and gets one of its own.
            if design.is_own(&now) && !unit.again {
                let said = own_based_on(design, &now, name);
                out.let_go.push(now.clone());
                page(&now, said);
            } else {
                let own = own_name(id)?;
                let is_one_of_them = those.again && design.stands_for(&now) == name;
                page(
                    &own,
                    if is_one_of_them {
                        json!({OWN: true, CHANGED: true, BASED: name})
                    } else {
                        json!({OWN: true, BASED: name})
                    },
                );
                list[at].design = own;
            }
        }
        Laying::Apart { .. } | Laying::PagesOf { .. } | Laying::Stay => return None,
        Laying::Make { id, name } => {
            let made = format!("design-{}", own_id(id)?);
            let now = run.name().to_owned();
            let alone = book.pages[n].alone.as_deref();
            if design.is_own(&now) {
                made_of_own(design, &now, (&made, name), &mut out);
            } else {
                page(&made, json!({NAME: name, BASED: now}));
                let own = own_name(id)?;
                let mut said = json!({OWN: true, BASED: made});
                // What was drawn on the page is of it alone, and comes with it.
                if let Some(drawn) = alone.and_then(|a| a.get(crate::read::adjusting::DRAWN)) {
                    said[BOXES] = drawn.clone();
                }
                page(&own, said);
                list[at].design = own;
            }
        }
    }
    say_list(design, &run, &list, &mut out.say);
    Some(out)
}

/// What is to be said for a page to be added to a document that has none, as the writer deleted them all: it is laid by
/// hand, and alone in the row.
fn first_page(design: &Design, laying: &Laying) -> Option<Laid> {
    let (Laying::After { id } | Laying::Before { id }) = laying else { return None };
    let name = own_name(id)?;
    let row = [InRow { design: name.clone(), repeats: Some(Repeats::Not) }];
    let rest = design.pages_of(None).pop().map(|last| last.design).filter(|last| design.pages.contains_key(last));
    let mut out = Laid { page: 1, ..Laid::default() };
    out.say.insert(format!("pages/{}", step_of(&name)), empty_page(design, rest.as_deref().unwrap_or(TEXT)));
    keep_the_others(design, &row, &mut out.say);
    out.say.insert(format!("uses/{ALL}/page"), row_said(&row)[0].take());
    out.say.insert(format!("uses/{ALL}/then"), row_said(&row[1..]));
    out.say.insert(format!("uses/{ALL}/none"), false.into());
    Some(out)
}

/// Whether a box of a page is there only by what is said within the element whose pages these are.
fn is_only_within(book: &Book, run: &Run, of: &str) -> bool {
    let has = |design: &Design| design.boxes_of(run.name()).iter().any(|(name, _)| name == of);
    run.pages.by != 0 && has(run.design) && !has(&book.design)
}

/// Whether the design of a page is that page's alone, so that what is said of it alone is said there: a design that is a
/// page's own, but not where that page comes again, since it is then of all that came of it.
pub(super) fn is_its_own(book: &Book, n: usize) -> bool {
    let name = book.pages[n].design.as_deref();
    let comes_again = || run_of(book, n).is_some_and(|run| run.pages.unit(run.nth).again);
    name.is_some_and(|name| book.design.is_own(name)) && !comes_again()
}

/// The design that is the own of a page that follows the text, where it is such a page.
fn follower(book: &Book, n: usize) -> Option<&str> {
    let page = book.pages.get(n)?;
    page.follows.and(page.design.as_deref()).filter(|name| book.design.is_own(name))
}

/// How many pages that follow the text stand right after a page.
fn followers(book: &Book, n: usize) -> usize {
    book.pages[n + 1..].iter().take_while(|page| page.follows.is_some()).count()
}

/// What is to be said for something to be done to a page that follows the text, which has a design of its own.
fn lay_follower(book: &Book, n: usize, name: &str, laying: &Laying) -> Option<Laid> {
    let design = &book.design;
    let number = n + 1;
    let mut out = Laid { page: number, ..Laid::default() };
    let mut made = |id: &str, said: Value| {
        let name = own_name(id)?;
        out.say.insert(format!("pages/{}", step_of(&name)), said);
        Some(name)
    };
    match laying {
        Laying::After { id } | Laying::Copy { id } => {
            let is_copy = matches!(laying, Laying::Copy { .. });
            let said = if is_copy { copy_of(book, n, name) } else { empty_page(design, &based_of(design, name)) };
            let own = made(id, said)?;
            out.page = number + 1;
            out.follows = Some(Following { design: own, ..stands_before(book, number + 1, None)? });
        }
        Laying::Before { id } => {
            let own = made(id, empty_page(design, &based_of(design, name)))?;
            out.follows = Some(Following { design: own, ..stands_before(book, number, None)? });
        }
        Laying::Move { to, .. } => {
            if *to == number || *to == number + 1 || !(1..=book.pages.len() + 1).contains(to) {
                return None;
            }
            out.page = if *to > number { to - 1 } else { *to };
            out.follows = Some(Following { design: name.to_owned(), ..stands_before(book, *to, Some(n))? });
        }
        Laying::Away => {
            out.let_go.push(name.to_owned());
            out.gone.push(number);
            out.page = number.min(book.pages.len().saturating_sub(1)).max(1);
        }
        Laying::Stay => {
            // Right after the page of the row that it stands after, and so after the others that follow the same letter.
            let there = (0..n).rev().find(|&n| run_of(book, n).is_some())?;
            let run = run_of(book, there)?;
            let (mut list, places) = run.reached(&[]);
            list.insert(places[0] + 1, name.to_owned().into());
            out.page = there + 1 + followers(book, there);
            say_list(design, &run, &list, &mut out.say);
        }
        Laying::Design { name: on, every: false, .. } if design.pages.contains_key(on) || on == TEXT => {
            out.say.insert(format!("pages/{}", step_of(name)), own_based_on(design, name, on));
            out.let_go.push(name.to_owned());
        }
        Laying::Make { id, name: called } => {
            made_of_own(design, name, (&format!("design-{}", own_id(id)?), called), &mut out);
        }
        _ => return None,
    }
    Some(out)
}

/// What a page is to follow so that it stands before the page `to`, or after the last where `to` is one past that; with
/// a page passed by that is itself moved. No design is said. None where the page before has no text to follow.
fn stands_before(book: &Book, to: usize, moved: Option<usize>) -> Option<Following> {
    let near = |n: usize| book.pages.get(n)?.follows;
    let past = to - 1 + usize::from(moved == Some(to - 1));
    let before = (0..to - 1).rev().find(|&n| Some(n) != moved);
    let (first, second) = (before.and_then(near), near(past));
    let Some((item, at, _)) = first.or(second) else {
        return last_before(book, to - 1).filter(|(n, _)| Some(*n) == before).map(|(_, follows)| follows);
    };
    // Between the two that it is to stand between, of those that follow that letter.
    let orders = orders_at(book, item, at);
    let of = |follows: Option<Follows>| {
        follows.filter(|there| (there.0, there.1) == (item, at)).and_then(|(.., nth)| orders.get(nth).copied())
    };
    let order = match (of(first), of(second)) {
        (Some(a), Some(b)) => a.midpoint(b),
        (Some(a), None) => a + 1.0,
        (None, b) => b.unwrap_or_default() - 1.0,
    };
    let of = &book.flow.read.items[item];
    let at = if let What::Text(text) = &of.what { text.ready.source(at) } else { 0 };
    Some(Following { design: String::new(), from: Spot { place: of.place.clone(), at }, order })
}

/// Where each of the pages stands that follow a letter, in their order.
fn orders_at(book: &Book, item: usize, at: usize) -> Vec<f64> {
    let pins = book.flow.read.pins.iter();
    pins.filter(|pin| pin.goes == Goes::After && (pin.item, pin.at) == (item, at)).map(Pin::order).collect()
}

/// The last letter of the running text that stands before a page, for a page to follow after all that follow it
/// already; and the page that has it. None where the page with the last of the text before it has no letter that a page
/// can be told by, as where that is all within a table.
fn last_before(book: &Book, n: usize) -> Option<(usize, Following)> {
    let read = &book.flow.read;
    let things = |n: usize| {
        let page = Some(&book.pages[n]).filter(|page| page.follows.is_none());
        page.into_iter().flat_map(Page::text).flat_map(|piece| &piece.filled.things)
    };
    let there = (0..n).rev().find(|&n| things(n).next().is_some())?;
    let page = &book.pages[there];
    let all: Vec<_> = things(there).collect();
    all.into_iter().rev().find_map(|put| {
        let Of::Item(n) = put.of else { return None };
        let item = Some(&read.items[n]).filter(|item| item.place.element.is_some() && item.note.is_none())?;
        // The last letter of its last line, which may be of more than one byte, or else the first.
        let letters = match (&put.what, &item.what) {
            (Stands::Line(line), What::Text(text)) => {
                let last = text.ready.text[line.start..line.end].char_indices().next_back().map_or(0, |(n, _)| n);
                [line.start + last, line.start].map(|at| text.ready.source(at))
            }
            _ => [0; 2],
        };
        let place = |at: u32| if let What::Text(text) = &item.what { text.ready.place(at) } else { 0 };
        let at = letters.into_iter().find(|&at| page.has(n, place(at)))?;
        let order = orders_at(book, n, place(at)).last().map_or(0.0, |last| last + 1.0);
        Some((there, Following { design: String::new(), from: Spot { place: item.place.clone(), at }, order }))
    })
}

/// The first page from one on, counted from 1, that has a place in a row, or is left empty in it: what is put before a
/// page that follows the text stands in the row before what comes after that.
fn in_row_from(book: &Book, to: usize) -> usize {
    let is_in_row = |to: &usize| book.pages.get(to.wrapping_sub(1)).is_none_or(|page| page.follows.is_none());
    (to..).find(is_in_row).unwrap_or(to)
}

/// A design of the document made of one that is a page's own, by its name and what the writer calls it: its boxes and how
/// they look. The page keeps what each of them carries.
fn made_of_own(design: &Design, own: &str, (made, called): (&str, &str), out: &mut Laid) {
    let said = design.pages.get(own).cloned().unwrap_or_default();
    let mut of: serde_json::Map<String, Value> = said.clone();
    of.remove(OWN);
    of.insert(NAME.into(), called.into());
    emptied(&mut of);
    let carried = carried_only(&said);
    out.say.insert(format!("pages/{}", step_of(made)), of.into());
    out.say.insert(format!("pages/{}", step_of(own)), json!({OWN: true, BASED: made, BOXES: carried}));
    out.let_go.push(own.to_owned());
}

/// Says of the boxes of a design whether they have their page come again, those with a text that goes on, where it is
/// otherwise than they do now: in the design that is `made` of it, or in that itself.
fn say_adds(
    design: &Design,
    (of, made): (&str, &str),
    say: &mut BTreeMap<String, Value>,
    adds: impl Fn(&str, &BoxDesign) -> Option<bool>,
) {
    let at_right = |name: &str| name == TEXT || design.said_of_page(of, false, &["boxes", name]).is_some();
    for (name, there) in design.boxes_of(of).iter().filter(|(_, there)| there.goes_on()) {
        let Some(is) = adds(name, there).filter(|is| *is != there.adds()) else { continue };
        let side = if at_right(name) { "" } else { "left/" };
        say.insert(format!("pages/{}/{side}boxes/{}/adds", step_of(made), step_of(name)), is.into());
    }
}

/// The design of a page with what was said of that page alone, as one of its own, by which it comes again so: what was said
/// of it then holds for all that come of it. None where nothing was, or where its design is its own already, in which
/// that is said. The boxes that were drawn on it follow the text, and stay with that; but one with a text that is to come
/// again (`comes`) is put in that design by the window, since the pages that are made as this one was are not to have it.
fn with_what_is_alone(
    book: &Book,
    n: usize,
    now: &str,
    id: &str,
    comes: &dyn Fn(&str) -> bool,
) -> Option<(String, Value)> {
    let mut said = book.pages[n].alone.as_deref()?.clone();
    let drawn = said.remove(crate::read::adjusting::DRAWN);
    let goes_on = |of: &Value| {
        let of: Option<BoxDesign> = serde_json::from_value(of.clone()).ok();
        of.is_some_and(|of| of.goes_on() && of.carries.waits().is_none())
    };
    let has = drawn
        .as_ref()
        .and_then(Value::as_object)
        .is_some_and(|all| all.iter().any(|(name, of)| comes(name) && goes_on(of)));
    if (said.is_empty() && !has) || book.design.is_own(now) {
        return None;
    }
    said.extend([(OWN.to_owned(), true.into()), (BASED.to_owned(), now.into())]);
    Some((own_name(id)?, said.into()))
}

/// Where the others stand that are of those that come again, in the row as [`Run::said`] gives it, which has `by` fewer
/// right before those: the ones that are as they are.
fn left_of(run: &Run, by: usize) -> Vec<usize> {
    let to = run.pages.unit(run.nth).first - by;
    run.others(run.nth).into_iter().filter(|at| *at < to).collect()
}

/// What a page says for itself, in two: its look, and what it says of the boxes of the design it is made on, as a page to
/// be made of it says; and its own boxes, as it says itself then, made on that.
fn apart_from_its_boxes(design: &Design, now: &str, made: &str) -> (Value, Value) {
    let there: Vec<String> = design.boxes_of(&based_of(design, now)).into_iter().map(|b| b.0).collect();
    let mut whole = design.pages.get(now).cloned().unwrap_or_default();
    let own = |said: &mut Said| match said.get_mut(BOXES) {
        Some(Value::Object(boxes)) => {
            let own: Vec<String> = boxes.keys().filter(|name| !there.contains(name)).cloned().collect();
            Value::Object(own.into_iter().filter_map(|name| boxes.remove_entry(&name)).collect())
        }
        _ => json!({}),
    };
    let mut alone = json!({OWN: true, CHANGED: true, BASED: made, BOXES: own(&mut whole)});
    if let Some(Value::Object(left)) = whole.get_mut(LEFT) {
        alone[LEFT] = json!({BOXES: own(left)});
    }
    (whole.into(), alone)
}

/// The page that faces one, of the same pages, where the two can come again together: they stand beside each other in
/// the row, and neither does so already with another.
fn facing<'a>(book: &'a Book, run: &Run, n: usize) -> Option<Run<'a>> {
    let faced = book.design.faced_by(n + 1)?.checked_sub(1)?;
    let other = run_of(book, faced).filter(|other| other.key == run.key)?;
    let is_two = |nth: usize| run.pages.unit(nth).again && run.pages.unit(nth).is_two();
    if is_two(run.nth) || is_two(other.nth) || (other.nth == run.nth && run.pages.unit(run.nth).again) {
        return None;
    }
    let (_, places) = run.reached(&[(other.nth, other.copy)]);
    let beside = if faced > n { places[1] == places[0] + 1 } else { places[0] == places[1] + 1 };
    beside.then_some(other)
}

/// Says of pages of a row, those `there`, that they come again. Where nothing was said of which do the last did, and
/// goes on doing so where none of `these` has a box for the running text: that would else end with the first page that
/// has one.
fn comes_again(list: &mut [InRow], there: std::ops::Range<usize>, how: Repeats, pages: &Pages, these: &[usize]) {
    let last = list.len() - 1;
    if pages.last_comes() && !there.contains(&last) {
        let has_text = these.iter().any(|&nth| pages.has_on(nth, |of| of.carries == Carries::Text));
        list[last].repeats = (!has_text).then_some(Repeats::One);
    }
    for one in &mut list[there.clone()] {
        one.repeats = None;
    }
    list[there.start].repeats = Some(how);
}

/// Pages that come again moved, all that came of them with them, to stand before the page `to`; or, of two that come
/// again together, the one of them put at the side of the other, where `to` is there.
fn moved_whole(book: &Book, run: &Run, number: usize, to: usize) -> Option<Laid> {
    let unit = run.pages.unit(run.nth);
    let long = unit.last + 1 - unit.first;
    let is_first = run.nth == unit.first;
    let mut out = Laid { page: number, ..Laid::default() };
    if unit.is_two() && to == if is_first { number + 2 } else { number - 1 } {
        let mut list = run.pages.row.clone();
        let first = std::mem::replace(&mut list[unit.first].design, run.pages.row[unit.last].design.clone());
        list[unit.last].design = first;
        out.page = if is_first { number + 1 } else { number - 1 };
        say_list(&book.design, run, &list, &mut out.say);
        return Some(out);
    }
    let there = match to.checked_sub(1).and_then(|to| run_of(book, to)) {
        Some(there) if there.key == run.key => Some((there.nth, there.copy)),
        _ if to.checked_sub(1)? == book.pages.len() || is_after(book, run, to - 1) => None,
        _ => return None,
    };
    if there.is_some_and(|(nth, _)| unit.all().contains(&nth)) {
        return None;
    }
    let (mut list, places, said) = run.placed(&there.map_or(Vec::new(), |there| vec![there]));
    if let Some(last) = said.last().filter(|_| run.pages.last_comes()) {
        list[*last].repeats = Some(Repeats::One);
    }
    // All that are of them go along, and the writer's own among those; but none that is as those that come again.
    let (by, leads) = (run.plain(run.nth), run.leads(run.nth));
    let from = said[unit.first] - leads;
    let there = places.first().copied().unwrap_or(list.len());
    if (from..from + leads).contains(&there) {
        return None;
    }
    let long = long + leads - by;
    list.drain(from + leads - by..from + leads);
    let there = if there > from { there - by } else { there };
    if (from..=from + long).contains(&there) {
        return None;
    }
    let first = run.first(book, number);
    out.page = if there < from { to } else { to + first - run.after(book, number - 1) };
    let moving: Vec<InRow> = list.drain(from..from + long).collect();
    let there = if there > from { there - long } else { there };
    list.splice(there..there, moving);
    say_list(&book.design, run, &list, &mut out.say);
    Some(out)
}

/// What gives an element pages of its own: the first of them, made on the page that it begins on, `n`, or on the first of
/// those it has as every element like it, and one that comes again. What is to be seen is the first of them, which is
/// the next page where anything stands before it on the one that it begins on. None where it is not in the document.
fn pages_of_its_own(book: &Book, n: usize, element: &str, id: &str, names: &(String, String)) -> Option<Laid> {
    let design = &book.design;
    let of = book.flow.read.elements.iter().find(|e| e.id.as_deref() == Some(element) && !e.notes)?;
    let (first, home) = match of.pages.as_deref() {
        Some(pages) => (pages.design(0).to_owned(), pages.design(pages.home).to_owned()),
        None => (book.pages.get(n)?.design.as_deref()?.to_owned(), read_home(design)),
    };
    let made = format!("design-{}", own_id(id)?);
    let on = |name: String| if design.is_own(&name) { based_of(design, &name) } else { name };
    let then = InRow { design: format!("{made}-2"), repeats: Some(Repeats::One) };
    let made_on = |name: String, called: &str| match called.trim() {
        "" => json!({BASED: on(name)}),
        called => json!({BASED: on(name), NAME: called}),
    };
    let say = [
        (format!("pages/{}", step_of(&made)), made_on(first, &names.0)),
        (format!("pages/{}", step_of(&then.design)), made_on(home, &names.1)),
        (format!("uses/{}/page", step_of(&format!("#{element}"))), made.into()),
        (format!("uses/{}/then", step_of(&format!("#{element}"))), row_said(&[then])),
    ];
    let begins = book.pages.iter().position(|page| page.has(of.items.start, 0));
    let page = begins.map_or(n + 1, |on| {
        let is_first = on == 0 || book.pages[on - 1].next.at.item >= of.items.start;
        on + 1 + usize::from(!is_first)
    });
    Some(Laid { page, say: say.into(), ..Laid::default() })
}

/// What a design of pages that was made for the number and the name of a level or an element to stand each by itself
/// says of that: for which key of `uses` it was made, and the first page that key had before, where it said one; and
/// those after it, where the first came again and does so after this one now. Nothing else reads it.
pub const APART_OF: &str = "apart";

/// The room between the number and the name of an element each by itself in a box, and about either for the text.
const APART: f64 = 12.0;

/// What is to be said for the number and the name of an element to stand each by itself, on the first page of its own
/// that it has, or else on that its name is on, counted from 1. Its first page is given a design of its own made on the
/// one it has, with the boxes that it lacks: the number at the top of the margins, and the name under it, the text
/// going round both. Nothing where the element is no level or other part, or has no such page.
fn apart(book: &Book, number: usize, element: &str, every: bool, id: &str) -> Option<Laid> {
    let design = &book.design;
    let read = &book.flow.read;
    let at = read.elements.iter().position(|e| e.id.as_deref() == Some(element) && !e.notes)?;
    let of = &read.elements[at];
    let is = of.is.as_ref()?;
    let first = match of.pages.as_deref() {
        Some(pages) => pages.design(0).to_owned(),
        None => book.pages.get(number - 1)?.design.as_deref()?.to_owned(),
    };
    // Of every one like it where its pages are said, or else of what it is; of it alone, by its id.
    let key = match every {
        true => [of.like.clone(), format!("level-{}", of.level)]
            .into_iter()
            .find(|key| design.uses.get(key).is_some_and(|u| !u.page.is_none()))
            .unwrap_or_else(|| is.id.to_string()),
        false => format!("#{element}"),
    };
    let row = of.pages.as_deref().filter(|_| !every).map(|pages| pages.row.clone());
    apart_on(design, number, (&is.id, every), &first, (&key, row), id)
}

/// The same of a level or an other part of which no element is on the pages: its first page is the design that its
/// pages begin with where it says one, or else that of the running text, on which its name would stand.
fn apart_of_level(book: &Book, number: usize, level: &str, id: &str) -> Option<Laid> {
    let design = &book.design;
    design.is_of(level)?;
    let used = design.uses.get(level).filter(|u| !u.page.is_none());
    let first = match used {
        Some(used) => design.pages_of(Some(used)).first()?.design.clone(),
        None => read_home(design),
    };
    apart_on(design, number, (level, true), &first, (level, None), id)
}

/// What makes the number and the name of what is `of` stand each by itself on a first page of the design `first`:
/// said of it where `every`, and a design of its own for that page by `id`, said for `key` in `uses`, where it has no
/// box for the number. The row that those pages have is known, or is what is said by that key.
fn apart_on(
    design: &Design,
    number: usize,
    (of, every): (&str, bool),
    first: &str,
    (key, row): (&str, Option<Vec<InRow>>),
    id: &str,
) -> Option<Laid> {
    let mut out = Laid { page: number, ..Laid::default() };
    if every {
        out.say.insert(format!("parts/{}/together", step_of(of)), "apart".into());
    }
    let has = |carries: Carries| design.boxes_of(first).iter().any(|(_, box_)| box_.carries == carries);
    if !has(Carries::Number) {
        let made = format!("design-{}", own_id(id)?);
        let style = format!("heading-{of}");
        let mut sign = design.paragraph(&style, 0, &[]);
        design.sign(&mut sign, &style, &[]);
        let high = design.look(&sign).line_spacing.max(1.0);
        // By names that no box of that page has: where `number` is the box with the number of the page, one by that name
        // would be that box, standing where it does, and the page would have no number.
        let free = |name: &str| {
            let named = |n: u32| if n == 1 { name.to_owned() } else { format!("{name}-{n}") };
            let taken = |name: &String| {
                [false, true].into_iter().any(|left| design.said_of_page(first, left, &["boxes", name]).is_some())
            };
            (1..).map(named).find(|name| !taken(name)).unwrap_or_default()
        };
        let mut boxes = serde_json::Map::new();
        boxes.insert(free("number"), json!({"carries": "number", "top": 0, "away": APART, "order": 1}));
        if !has(Carries::Name) {
            boxes.insert(free("name"), json!({"carries": "name", "top": high + APART, "away": APART, "order": 1}));
        }
        let based = if design.is_own(first) { based_of(design, first) } else { first.to_owned() };
        // What it was made for, so that Back to the name can leave the pages as they were before it.
        let used = design.uses.get(key);
        let was = used.filter(|used| !used.page.is_none());
        let mut made_for = json!({"key": key, "was": was.map(|used| &used.page)});
        // The name stands on the first page alone: where that comes again, it does so after this one.
        let row = row.or_else(|| was.map(|used| design.pages_of(Some(used)))).unwrap_or_default();
        let two = match row.first().and_then(|first| first.repeats) {
            Some(Repeats::Two) => row.get(1),
            _ => None,
        };
        if row.first().is_some_and(|first| matches!(first.repeats, Some(Repeats::One | Repeats::Two))) {
            let then: Vec<InRow> = two.cloned().into_iter().chain(row.iter().cloned()).collect();
            made_for["then"] = row_said(used.map_or(&[], |used| &used.then));
            out.say.insert(format!("uses/{}/then", step_of(key)), row_said(&then));
        }
        out.say.insert(format!("pages/{}", step_of(&made)), json!({BASED: based, BOXES: boxes, APART_OF: made_for}));
        out.say.insert(format!("uses/{}/page", step_of(key)), made.into());
    }
    Some(out)
}

/// The pages a page is one of, and where it stands among them; none of one
/// left empty, of one of pages that the text comes back to after those of
/// another element, and of one of an element in a text of its own. Of those of the document that the text comes to
/// first it is known also after elements that have others.
fn run_of(book: &Book, n: usize) -> Option<Run<'_>> {
    let page = book.pages.get(n).filter(|page| page.follows.is_none())?;
    page.design.as_ref()?;
    let read = &book.flow.read;
    let (key, element, pages) = match page.on {
        None => (ALL.to_owned(), None, &*read.pages),
        Some(e) => {
            let element = read.elements.get(e)?;
            (format!("#{}", element.id.as_deref()?), Some(element), element.pages.as_deref()?)
        }
    };
    if element.is_some_and(|element| element.in_own) {
        return None;
    }
    let nth = pages.nth(if page.opens { 0 } else { page.from.nth });
    let mut copy = 0;
    // Of those that the text goes on on it is known which it is where they all stand together from the first of them.
    if pages.unit(nth).again {
        let in_row = book.pages[..=n].iter().enumerate().rev().filter(|(_, page)| page.follows.is_none());
        for (start, here) in in_row {
            if here.on != page.on {
                // Also from the first that stand on those of the document, after elements that have others.
                if page.on.is_none() && book.flow.rows.is_led(page.from.at.item) {
                    break;
                }
                return None;
            }
            let of = pages.nth(if here.opens { 0 } else { here.from.nth });
            if of < pages.unit(nth).first {
                break;
            }
            copy += usize::from(start < n && of == nth && here.design.is_some());
            if here.opens && page.on.is_some() {
                break;
            }
        }
    }
    Some(Run { design: book.design_of(page), key, element, pages, nth, copy, before: 0 })
}

/// Whether a page is the first after all of some pages.
fn is_after(book: &Book, run: &Run, n: usize) -> bool {
    let Some(before) = n.checked_sub(1).and_then(|before| run_of(book, before)) else { return false };
    before.key == run.key && book.pages.get(n).is_none_or(|_| run_of(book, n).is_none_or(|r| r.key != run.key))
}

/// The design that another is made on: `text` where it says none.
fn based_of(design: &Design, name: &str) -> String {
    let said = design.pages.get(name).and_then(|said| said.get(BASED)).and_then(Value::as_str);
    said.filter(|based| !based.trim().is_empty()).unwrap_or(TEXT).to_owned()
}

/// The name of a design that is one page's own.
fn own_name(id: &str) -> Option<String> {
    Some(format!("page-{}", own_id(id)?))
}

fn own_id(id: &str) -> Option<&str> {
    let id = id.trim();
    (!id.is_empty() && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')).then_some(id)
}

/// The design of the pages of the document that the text goes on on.
fn read_home(design: &Design) -> String {
    let pages = Pages::of_all(design);
    pages.design(pages.home).to_owned()
}

/// A page with nothing on it, as the pages after all those laid are, but for the running text; where those are laid by
/// hand too, as what they are made on.
fn empty_page(design: &Design, rest: &str) -> Value {
    let on = if design.is_own(rest) { based_of(design, rest) } else { rest.to_owned() };
    let rest = on.as_str();
    let mut boxes = serde_json::Map::new();
    for (name, of) in design.boxes_of(rest) {
        if of.carries == Carries::Text {
            boxes.insert(name, Value::Null);
        }
    }
    json!({OWN: true, BASED: rest, BOXES: boxes})
}

/// An empty page that is put before another, without the boxes for what begins on that, which stays there.
fn without_what_begins(book: &Book, n: usize, mut said: Value) -> Value {
    let stands = |of: &&PageBox| of.named.is_some() && !of.holds.pieces().is_empty();
    let has_begun = |named: &Option<Arc<str>>| {
        book.pages[..n].iter().flat_map(|page| &page.boxes).filter(stands).any(|of| of.named == *named)
    };
    for of in book.pages[n].boxes.iter().filter(stands).filter(|of| !has_begun(&of.named)) {
        said[BOXES][&*of.name] = Value::Null;
    }
    said
}

/// A page's boxes on a page of their own, each that named something waiting to be told what it carries.
fn copy_of(book: &Book, n: usize, now: &str) -> Value {
    let design = &book.design;
    let mut said = if design.is_own(now) {
        design.pages.get(now).cloned().unwrap_or_default()
    } else {
        serde_json::Map::from_iter([(BASED.to_owned(), Value::from(now))])
    };
    said.insert(OWN.into(), true.into());
    said.remove(CHANGED);
    said.remove(NAME);
    if let Some(Value::Object(drawn)) =
        book.pages[n].alone.as_deref().and_then(|a| a.get(crate::read::adjusting::DRAWN))
    {
        let boxes = said.entry(BOXES).or_insert_with(|| json!({}));
        if let Value::Object(boxes) = boxes {
            for (name, of) in drawn {
                boxes.insert(name.clone(), of.clone());
            }
        }
    }
    // What the page has from the design that it is made on, or is said of it alone, waits too, but for what is the same on
    // every page: else the two pages would name the same, and its text go on from the one to the other.
    let same: Vec<String> = design.boxes_of(now).into_iter().filter(|(_, of)| of.same).map(|(name, _)| name).collect();
    let naming = |of: &&PageBox| ["element", "figure"].contains(&of.carries) && of.waits.is_none();
    for of in book.pages[n].boxes.iter().filter(naming).filter(|of| !same.iter().any(|name| **name == *of.name)) {
        let Some(boxes) = said.entry(BOXES).or_insert_with(|| json!({})).as_object_mut() else { continue };
        if let Value::Object(own) = boxes.entry(&*of.name).or_insert_with(|| json!({})) {
            own.entry("carries").or_insert_with(|| json!({of.carries: ""}));
        }
    }
    emptied(&mut said);
    said.into()
}

/// Of the boxes said in a design of pages, those that name something name nothing, and wait for it.
fn emptied(said: &mut serde_json::Map<String, Value>) {
    let Some(Value::Object(boxes)) = said.get_mut(BOXES) else { return };
    for of in boxes.values_mut() {
        let Value::Object(of) = of else { continue };
        let carries = of.get("carries").and_then(Value::as_object);
        let kind = ["element", "figure"].into_iter().find(|kind| carries.is_some_and(|c| c.contains_key(*kind)));
        if let Some(kind) = kind {
            of.insert("carries".into(), json!({kind: ""}));
            of.insert("empty".into(), true.into());
        }
    }
}

/// What the boxes of a design of a page carry, where they name something.
fn carried_only(said: &serde_json::Map<String, Value>) -> Value {
    let mut out = serde_json::Map::new();
    for (name, of) in said.get(BOXES).and_then(Value::as_object).into_iter().flatten() {
        let carries = of
            .get("carries")
            .filter(|c| c.as_object().is_some_and(|c| c.contains_key("element") || c.contains_key("figure")));
        if let Some(carries) = carries {
            // It is no box that stands empty, as the design made of it has it.
            let empty = of.get("empty").cloned().unwrap_or(false.into());
            out.insert(name.clone(), json!({"carries": carries, "empty": empty}));
        }
    }
    out.into()
}

/// A page's own design made on another: what it says of a box that the other
/// has not and that has no place of its own is let go.
fn own_based_on(design: &Design, own: &str, on: &str) -> Value {
    let mut said = design.pages.get(own).cloned().unwrap_or_default();
    said.insert(BASED.into(), on.into());
    let there: Vec<String> = design.boxes_of(on).into_iter().map(|b| b.0).collect();
    if let Some(Value::Object(boxes)) = said.get_mut(BOXES) {
        boxes.retain(|name, of| {
            there.contains(name) || of.as_object().is_some_and(|of| PLACE.iter().any(|p| of.contains_key(*p)))
        });
    }
    said.into()
}

/// Where `uses` says the design of the first page of some pages, and where those after it: where nothing is said of
/// these, with the first.
fn keys_of(design: &Design, run: &Run) -> (String, String) {
    let Some(element) = run.element else { return (ALL.to_owned(), ALL.to_owned()) };
    let level = format!("level-{}", element.level);
    let kind = [element.like.as_str(), level.as_str()].into_iter().find(|key| design.uses.contains_key(*key));
    let found = |has: &dyn Fn(&Use) -> bool| {
        let mut all = [run.key.as_str()].into_iter().chain(kind);
        all.find(|key| design.uses.get(*key).is_some_and(has)).map(str::to_owned)
    };
    let page = found(&|u| !u.page.is_none()).unwrap_or_else(|| run.key.clone());
    let then = found(&|u| !u.then.is_empty()).unwrap_or_else(|| page.clone());
    (page, then)
}

/// Another design said of every page like one, of those in the same place of their rows: in what is said of every element
/// of its kind where the page is of one that has its pages from there. That a page comes again is said of it still.
fn every_page(design: &Design, run: &Run, name: &str, number: usize) -> Laid {
    let (page_key, then_key) = keys_of(design, run);
    let mut out = Laid { page: number, ..Laid::default() };
    let used = run.element.and_then(|of| design.use_of(of.id.as_deref(), [of.like.as_str()], Some(of.level)));
    let said = design.pages_of(used.as_ref());
    // The row may have fewer than are said, where the last of them does not come again.
    let is_as_said = said.iter().map(|one| &one.design).eq(run.pages.row.iter().map(|one| &one.design));
    let mut list = if is_as_said { said } else { run.pages.row.clone() };
    list[run.nth].design = name.to_owned();
    if run.element.is_none() && !is_as_said {
        say_list(design, run, &list, &mut out.say);
    } else if run.nth == 0 {
        out.say.insert(format!("uses/{}/page", step_of(&page_key)), row_said(&list[..1])[0].take());
    } else {
        // Of a row that says which of them come again elements have those, by whatever design.
        if run.element.is_none() && !list.iter().any(InRow::is_marked) {
            keep_the_others(design, &list, &mut out.say);
        }
        out.say.insert(format!("uses/{}/then", step_of(&then_key)), row_said(&list[1..]));
    }
    out
}

/// Says the list of designs of some pages.
fn say_list(design: &Design, run: &Run, list: &[InRow], say: &mut BTreeMap<String, Value>) {
    let key = step_of(&run.key);
    if run.key == ALL {
        keep_the_others(design, list, say);
    }
    say.insert(format!("uses/{key}/page"), row_said(&list[..1])[0].take());
    say.insert(format!("uses/{key}/then"), row_said(&list[1..]));
}

/// An element that has a first page of its own and says nothing of those after it goes on on those that the text of the
/// document does: where that is on others in the `row` that the document is to have, with the designs that are said for
/// it, it is said what it had. One that says only where it begins has none of its own, and is not to have any for this.
fn keep_the_others(design: &Design, row: &[InRow], say: &mut BTreeMap<String, Value>) {
    let mut then = design.clone();
    for one in row {
        if let Some(Value::Object(said)) = say.get(&format!("pages/{}", step_of(&one.design))) {
            then.pages.insert(one.design.clone(), said.clone());
        }
    }
    then.uses.insert(ALL.to_owned(), Use { page: row[0].clone(), then: row[1..].to_vec(), ..Use::default() });
    let goes_on = |design: &Design, used: &Use| {
        let mut row = design.pages_of(Some(used)).split_off(1);
        // The last comes again where it is said of none of them.
        if !row.iter().any(InRow::is_marked)
            && let Some(last) = row.last_mut()
        {
            last.repeats = Some(Repeats::One);
        }
        row
    };
    for (key, used) in &design.uses {
        let says_nothing = key != ALL && !used.page.is_none() && used.then.is_empty();
        if says_nothing && goes_on(design, used) != goes_on(&then, used) {
            say.insert(format!("uses/{}/then", step_of(key)), row_said(&design.pages_of(Some(used))[1..]));
        }
    }
}

/// A row of pages as a design says it.
fn row_said(row: &[InRow]) -> Value {
    serde_json::to_value(row).unwrap_or_default()
}
