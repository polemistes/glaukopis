//! Texts that are tied: a place in one text that is to stand on the same page
//! as a place in another, or on the two pages that face each other.
//!
//! The writer says a tie as two halves, one in each of the two elements, which
//! are made and let go together (`On::Tie` in `adjusting.rs`, the form in
//! `src/lib/project/model/changing/designs.ts`). A half at a word ties that
//! word to the word of the other half; a half with no place keeps the two
//! elements in step all through, by the ways that are chosen for them: where
//! both have the same number at a place, paragraph by paragraph, and evenly
//! between the ties there are, each having come as great a part of its way as
//! the other. Nothing else ties two texts.
//!
//! What a tie comes to on the pages is `paging.rs`: where one of two places
//! that are tied would stand on what is being made and the other not, the
//! text that is ahead ends before its place there and waits, whichever it is.
//! It waits only where it has a box on the pages that the other comes to its
//! place on. A tie that cannot hold moves nothing: each text goes on in its own
//! box as if it were not tied, and the writer is told. Where the boxes of the
//! design do not say which of the two it is, the pages that come after are made
//! to see ([`After`]), and what was found is remembered in the state
//! ([`Awaited`]), so that it is found once for all the pages that a text waits.

use std::cell::OnceCell;
use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::ops::Range;

use serde::{Deserialize, Serialize};

use super::book::Book;
use super::filling::carries;
use super::flow::{Awaited, Flow, Of, Put, Stands, State};
use super::paging::{Holds, Maker, Page};
use super::rows::{Rows, Way};
use crate::read::adjusting::{Half, Ways};
use crate::read::reading::{Read, What};
use crate::read::sheet::{BoxDesign, Carries};

/// A place in the row: the thing, and how far into its text.
pub type At = (usize, usize);

/// Two places that stand on the same page, or on two that face each other.
#[derive(Debug, Clone, PartialEq)]
pub struct Tie {
    pub a: At,
    pub b: At,
    pub same: bool,
    /// The halves that the writer made it by, by their ids: of a tie at two words, or of the two elements that a way
    /// keeps in step, which made this one.
    pub halves: [String; 2],
    /// It was made by hand, at two words.
    pub by_hand: bool,
}

/// Two elements that are kept evenly in step between the ties there are: the things of each, with all under it.
#[derive(Debug, Clone, PartialEq)]
pub struct Even {
    pub a: Counted,
    pub b: Counted,
    /// The ties between them counted in letters from the beginning of each, in their order, the beginnings and the
    /// ends of both among them.
    ties: Vec<(usize, usize)>,
    /// The halves that keep the two in step, by their ids.
    halves: [String; 2],
}

/// The things of an element with all under it, and how many letters there are before each: even what is no text is
/// one.
#[derive(Debug, Clone, PartialEq)]
pub struct Counted {
    pub things: Range<usize>,
    before: Vec<usize>,
}

impl Counted {
    fn of(read: &Read, things: Range<usize>) -> Counted {
        let mut before = Vec::with_capacity(things.len() + 1);
        let mut letters = 0;
        for item in things.clone() {
            before.push(letters);
            letters += match &read.items[item].what {
                What::Text(text) => text.ready.text.len(),
                _ => 0,
            } + 1;
        }
        before.push(letters);
        Counted { things, before }
    }

    /// How many letters there are before a place: all where it is past the last thing.
    fn letters(&self, (item, at): At) -> usize {
        let n = item.clamp(self.things.start, self.things.end) - self.things.start;
        let after = self.before.get(n + 1).map_or(0, |next| next - self.before[n] - 1);
        self.before[n] + at.min(after)
    }

    /// The place that has so many letters before it.
    fn place(&self, letters: usize) -> At {
        let n =
            self.before.partition_point(|&b| b <= letters).saturating_sub(1).min(self.things.len().saturating_sub(1));
        (self.things.start + n, letters - self.before[n])
    }

    fn all(&self) -> usize {
        self.before.last().copied().unwrap_or(0)
    }
}

impl Even {
    /// Where the other is to have come where one has come so many letters: the one of `a` where `from_a`.
    fn other(&self, letters: usize, from_a: bool) -> usize {
        let pick = |tie: &(usize, usize)| if from_a { *tie } else { (tie.1, tie.0) };
        let n = self.ties.partition_point(|tie| pick(tie).0 <= letters);
        let before = n.checked_sub(1).map_or((0, 0), |n| pick(&self.ties[n]));
        match self.ties.get(n).map(pick) {
            None => before.1,
            Some(after) => {
                let part = (letters - before.0) as f64 / (after.0 - before.0).max(1) as f64;
                before.1 + (part * (after.1 - before.1) as f64) as usize
            }
        }
    }
}

/// All ties of a document.
#[derive(Debug, Default)]
pub struct Ties {
    /// In the order of their first places, none crossing another between the same two texts.
    pub hard: Vec<Tie>,
    pub even: Vec<Even>,
    /// The ties of each thing, by their numbers in `hard`.
    near: HashMap<usize, Vec<usize>>,
    /// What each thing has of them, for its key.
    marks: HashMap<usize, u64>,
}

/// What each way of keeping two elements in step finds in them, told to the writer before one is chosen.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Found {
    /// How many numbers at places in the text both have, in the same order.
    pub numbers: usize,
    /// How many paragraphs each has.
    pub paragraphs: [usize; 2],
    /// How many ties the writer made by hand between them.
    pub by_hand: usize,
}

/// The number of an element by its id.
fn element(read: &Read, id: &str) -> Option<usize> {
    read.elements.iter().position(|e| e.id.as_deref() == Some(id))
}

/// The numbers at places in some things, with where they stand, in their order.
fn marks(read: &Read, of: Range<usize>) -> Vec<(&str, At)> {
    let mut out = Vec::new();
    for item in of {
        if let What::Text(text) = &read.items[item].what {
            out.extend(text.ready.marks.iter().map(|(label, at)| (label.as_str(), (item, *at))));
        }
    }
    out
}

/// The places where those of one have the same numbers as those of the other: as many as there can be in the
/// order of both. So where the numbers begin again in every chapter, one that the other lacks is not taken for that of
/// a later chapter, by which fewer would be the same.
fn same_numbers(read: &Read, a: Range<usize>, b: Range<usize>) -> Vec<(At, At)> {
    let (a, b) = (marks(read, a), marks(read, b));
    // What only one of them has is the same as nothing.
    let [in_a, in_b] = [&a, &b].map(|of| of.iter().map(|mark| mark.0).collect::<HashSet<&str>>());
    let a: Vec<(&str, At)> = a.into_iter().filter(|mark| in_b.contains(mark.0)).collect();
    let b: Vec<(&str, At)> = b.into_iter().filter(|mark| in_a.contains(mark.0)).collect();
    let mut out = Vec::new();
    let (mut x, mut y) = (0, 0);
    while x < a.len() && y < b.len() {
        let (same, come) = alike(a.len() - x, b.len() - y, &|m, n| a[x + m].0 == b[y + n].0);
        out.extend(same.into_iter().map(|(m, n)| (a[x + m].1, b[y + n].1)));
        (x, y) = (x + come.0, y + come.1);
    }
    out
}

/// So many of two rows are passed by at most in one search for what they have alike.
const PASSED: usize = 500;

/// Where two rows, so long, have the same, by what says so of one of each: what one goes by on the way from their
/// beginnings to their ends on which the fewest of either are passed by (Myers's algorithm). Of the ways with none
/// passed by, with one, with two and so on, only how far each has come in the first row is kept: a way is told by how
/// many it has passed by there, the others being passed by in the second. Where the rows have too little alike, it is
/// the way that has come furthest when so many were passed by. Gives back where it ends as well.
fn alike(first: usize, second: usize, same: &dyn Fn(usize, usize) -> bool) -> (Vec<(usize, usize)>, (usize, usize)) {
    // How far a way has come in the second row that has come so far in the first, and passed by so many, `way` of them there.
    let across = |x: usize, way: usize, passed: usize| x + passed - 2 * way;
    let on = |mut x: usize, way: usize, passed: usize| {
        while x < first && across(x, way, passed) < second && same(x, across(x, way, passed)) {
            x += 1;
        }
        x
    };
    // The way that one goes on from with one more passed by, and how far it is then in the first row.
    let begins = |before: &[Option<usize>], way: usize, passed: usize| {
        let there = |way: usize| before.get(way).copied().flatten();
        let in_second = there(way).filter(|&x| across(x, way, passed - 1) < second).map(|x| (x, way));
        let in_first = way.checked_sub(1).and_then(|way| Some((there(way).filter(|&x| x < first)? + 1, way)));
        in_second.max(in_first)
    };
    let mut ways: Vec<Vec<Option<usize>>> = vec![vec![Some(on(0, 0, 0))]];
    let (mut way, mut x) = loop {
        let passed = ways.len() - 1;
        let come = ways[passed].iter().enumerate().filter_map(|(way, x)| Some((way, (*x)?)));
        let Some((way, x)) = come.max_by_key(|&(way, x)| x + across(x, way, passed)) else {
            return (Vec::new(), (first, second));
        };
        if (x, across(x, way, passed)) == (first, second) || passed == PASSED {
            break (way, x);
        }
        let further = |way: usize| begins(&ways[passed], way, passed + 1).map(|(x, _)| on(x, way, passed + 1));
        let further = (0..=passed + 1).map(further).collect();
        ways.push(further);
    };
    let end = (x, across(x, way, ways.len() - 1));
    // Back along the way.
    let mut out = Vec::new();
    for passed in (0..ways.len()).rev() {
        let begun = passed.checked_sub(1).and_then(|before| begins(&ways[before], way, passed));
        let (from, before) = begun.unwrap_or_default();
        out.extend((from..x).rev().map(|x| (x, across(x, way, passed))));
        if passed > 0 {
            (way, x) = (before, ways[passed - 1][before].unwrap_or_default());
        }
    }
    out.reverse();
    (out, end)
}

/// The paragraphs written in some things: not the names of elements, nor what is no text.
fn paragraphs(read: &Read, of: Range<usize>) -> Vec<At> {
    of.filter(|&item| matches!(read.items[item].what, What::Text(_)) && !read.items[item].opens)
        .map(|item| (item, 0))
        .collect()
}

/// Of ties between two texts, in the order of the first, those that go back in the other are left out.
fn onwards(ties: &mut Vec<(At, At)>) {
    ties.sort_unstable();
    ties.dedup();
    let mut come = None;
    ties.retain(|tie| {
        let on = come.is_none_or(|come| tie.1 >= come);
        if on {
            come = Some(tie.1);
        }
        on
    });
}

impl Ties {
    pub fn of(read: &Read, rows: &Rows) -> Ties {
        let mut out = Ties::default();
        if read.halves.is_empty() {
            return out;
        }
        // Each tie by its two halves, which are in two elements.
        let mut by: HashMap<&str, Vec<&Half>> = HashMap::new();
        for half in &read.halves {
            by.entry(&half.tie).or_default().push(half);
        }
        let mut pairs: Vec<[&Half; 2]> = by
            .into_values()
            .filter_map(|halves| match halves[..] {
                [one, other] if one.element != other.element && one.at.is_some() == other.at.is_some() => {
                    Some(if one.element <= other.element { [one, other] } else { [other, one] })
                }
                _ => None,
            })
            .collect();
        pairs.sort_by(|a, b| a[0].tie.cmp(&b[0].tie));
        let mut by_hand: Vec<Tie> = Vec::new();
        for [one, other] in pairs.iter().filter(|pair| pair[0].at.is_some()) {
            let (Some(a), Some(b)) = (one.at, other.at) else { continue };
            let (a, b, halves) = if a <= b { (a, b, [&one.id, &other.id]) } else { (b, a, [&other.id, &one.id]) };
            by_hand.push(Tie { a, b, same: one.same || other.same, halves: halves.map(String::clone), by_hand: true });
        }
        let mut made: Vec<Tie> = Vec::new();
        for [one, other] in pairs.iter().filter(|pair| pair[0].at.is_none()) {
            let (Some(x), Some(y)) = (element(read, &one.element), element(read, &other.element)) else { continue };
            let (mut a, mut b) = (rows.under(x), rows.under(y));
            if a.start > b.start {
                (a, b) = (b, a);
            }
            // One that is under the other is no other text.
            if a.end > b.start || a.is_empty() || b.is_empty() {
                continue;
            }
            let ways = Ways {
                numbers: one.ways.numbers || other.ways.numbers,
                paragraphs: one.ways.paragraphs || other.ways.paragraphs,
                evenly: one.ways.evenly || other.ways.evenly,
            };
            let same = one.same || other.same;
            let halves = [one.id.clone(), other.id.clone()];
            let between = |tie: &Tie| a.contains(&tie.a.0) && b.contains(&tie.b.0);
            let mut ties: Vec<(At, At)> = by_hand.iter().filter(|t| between(t)).map(|t| (t.a, t.b)).collect();
            let hand = ties.clone();
            if ways.numbers {
                ties.extend(same_numbers(read, a.clone(), b.clone()));
            }
            if ways.paragraphs {
                ties.extend(paragraphs(read, a.clone()).into_iter().zip(paragraphs(read, b.clone())));
            }
            onwards(&mut ties);
            let by_way = ties.iter().filter(|tie| !hand.contains(tie));
            made.extend(by_way.map(|&(a, b)| Tie { a, b, same, halves: halves.clone(), by_hand: false }));
            if ways.evenly {
                let (a, b) = (Counted::of(read, a.clone()), Counted::of(read, b.clone()));
                let mut all: Vec<(usize, usize)> = ties.iter().map(|(x, y)| (a.letters(*x), b.letters(*y))).collect();
                all.push((0, 0));
                all.push((a.all(), b.all()));
                all.sort_unstable();
                all.dedup();
                out.even.push(Even { a, b, ties: all, halves });
            }
        }
        out.hard = by_hand.into_iter().chain(made).collect();
        out.hard.sort_by_key(|tie| (tie.a, tie.b));
        for (n, tie) in out.hard.iter().enumerate() {
            out.near.entry(tie.a.0).or_default().push(n);
            out.near.entry(tie.b.0).or_default().push(n);
        }
        out.marks = out.marked(read);
        out
    }

    /// What tells the ties of each thing from others, by where the places stand in the writer's text.
    fn marked(&self, read: &Read) -> HashMap<usize, u64> {
        let place = |at: At| {
            let item = &read.items[at.0];
            (item.place.element.as_deref(), &item.place.steps, at.1)
        };
        let mut out: HashMap<usize, DefaultHasher> = HashMap::new();
        for tie in &self.hard {
            for (here, there) in [(tie.a, tie.b), (tie.b, tie.a)] {
                (here.1, place(there), tie.same).hash(out.entry(here.0).or_default());
            }
        }
        for even in &self.even {
            let ends = (even.a.things.len(), even.b.things.len(), &even.ties);
            for item in even.a.things.clone().chain(even.b.things.clone()) {
                ends.hash(out.entry(item).or_default());
            }
        }
        out.into_iter().map(|(item, h)| (item, h.finish())).collect()
    }

    /// Adds what a thing has of ties to what tells it from others.
    pub fn mark<H: Hasher>(&self, item: usize, h: &mut H) {
        if let Some(mark) = self.marks.get(&item) {
            mark.hash(h);
        }
    }

    pub fn is_empty(&self) -> bool {
        self.hard.is_empty() && self.even.is_empty()
    }

    /// What each way finds in two elements, by their ids; none where either is not there, or one is under the other.
    pub fn found(&self, read: &Read, rows: &Rows, a: &str, b: &str) -> Option<Found> {
        let (a, b) = (rows.under(element(read, a)?), rows.under(element(read, b)?));
        if a.start < b.end && b.start < a.end {
            return None;
        }
        let one_way = |tie: &Tie| a.contains(&tie.a.0) && b.contains(&tie.b.0);
        let other_way = |tie: &Tie| b.contains(&tie.a.0) && a.contains(&tie.b.0);
        let by_hand = self.hard.iter().filter(|t| t.by_hand && (one_way(t) || other_way(t))).count();
        Some(Found {
            numbers: same_numbers(read, a.clone(), b.clone()).len(),
            paragraphs: [paragraphs(read, a).len(), paragraphs(read, b).len()],
            by_hand,
        })
    }
}

/// What of each text stands on some pages.
#[derive(Debug, Default)]
struct Standing {
    /// Each thing, and how far into it.
    things: HashMap<usize, usize>,
    /// The texts, with how many letters their longest line there has.
    texts: HashMap<Way, usize>,
}

impl Standing {
    /// How far a text has come on them within some things, where anything of those stands there.
    fn reach(&self, within: &Range<usize>) -> Option<At> {
        let here = self.things.iter().filter(|(item, _)| within.contains(item));
        here.max_by_key(|(item, at)| (**item, **at)).map(|(item, at)| (*item, *at))
    }
}

/// So many times as many letters as its longest line has the one of two texts that are kept evenly in step may be
/// ahead of the other before it waits.
const AHEAD: f64 = 1.5;

/// Why a tie does not hold.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Unheld {
    /// One of the two texts has no box on the pages where the word of the other stands.
    Box,
    /// Both have, and another tie asks for what cannot be at the same time.
    Ties,
}

/// A tie made by hand whose two words do not stand where it says, or two texts that are not in step on some pages, by
/// the ids of the two halves, and why. Two texts in step are told of once for each of the two reasons there is.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Untied {
    pub halves: [String; 2],
    pub why: Unheld,
    /// Of two texts in step: the pages on which they are not, counted from 1.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub pages: Vec<usize>,
}

/// The ties whose two places came to stand neither on one page nor, where that is enough, on two that face each other,
/// read off the pages as they were made; and why: the text of one place has no box on the pages where the other stands,
/// or both have, and other ties asked for what cannot be at the same time. One whose place stands on no page has no box
/// for it either. Of two texts in step, what the ways that are chosen tie is told so all together, with its pages. A
/// place that a way would tie on the other side of a tie made by hand is none: that goes before the ways.
pub fn untied(book: &Book) -> Vec<Untied> {
    let (flow, pages) = (&book.flow, &book.pages);
    if flow.ties.is_empty() {
        return Vec::new();
    }
    // What is tied, by where it stands: a text in step has as many ties as it has paragraphs.
    let mut stands: HashMap<usize, Vec<(usize, &Put)>> = HashMap::new();
    for (n, page) in pages.iter().enumerate() {
        for put in page.boxes.iter().flat_map(|b| b.holds.pieces()).flat_map(|piece| &piece.filled.things) {
            if flow.ties.near.contains_key(&put.of.item()) {
                stands.entry(put.of.item()).or_default().push((n, put));
            }
        }
    }
    let page_of = |(item, at): At| stands.get(&item)?.iter().find(|(_, put)| put.has(item, at)).map(|(n, _)| *n);
    // The pages that are seen with one: itself, and the page that faces it, where a tie may hold on that.
    let seen = |n: usize, same: bool| {
        let mut out = vec![n];
        if !same {
            let other = book.design.faced_by(pages[n].number).map(|number| number - 1);
            out.extend(other.filter(|&m| m < pages.len()));
        }
        out
    };
    let mut out = Vec::new();
    let mut in_step: BTreeMap<(&[String; 2], Unheld), BTreeSet<usize>> = BTreeMap::new();
    for tie in &flow.ties.hard {
        let (a, b) = (page_of(tie.a), page_of(tie.b));
        let why = match (a, b) {
            (Some(a), Some(b)) if seen(a, tie.same).contains(&b) => continue,
            (Some(a), Some(b)) => {
                // The text of the later place did not come to it where the earlier stands, and that of the earlier did
                // not wait for it.
                let has_box = |n: usize, other: At| {
                    let there = standing(flow, seen(n, tie.same).into_iter().map(|n| &pages[n]));
                    there.texts.contains_key(&flow.rows.text_of(other.0))
                };
                if has_box(a, tie.b) && has_box(b, tie.a) { Unheld::Ties } else { Unheld::Box }
            }
            (None, None) => continue,
            _ => Unheld::Box,
        };
        if tie.by_hand {
            out.push(Untied { halves: tie.halves.clone(), why, pages: Vec::new() });
        } else {
            in_step.entry((&tie.halves, why)).or_default().extend([a, b].into_iter().flatten().map(|n| n + 1));
        }
    }
    for even in &flow.ties.even {
        for (why, n) in uneven(book, even) {
            in_step.entry((&even.halves, why)).or_default().insert(n + 1);
        }
    }
    let told = in_step.into_iter().map(|((halves, why), pages)| Untied {
        halves: halves.clone(),
        why,
        pages: pages.into_iter().collect(),
    });
    out.extend(told);
    out
}

/// The pages on which two texts that are to come evenly do not, by their places in the row of pages: one has come
/// further than the other is to be ahead there, and the other has no box on the pages seen with that, or the one has
/// none where the other ends, and so did not wait for it; or both have, and one is tied to a third.
fn uneven(book: &Book, even: &Even) -> Vec<(Unheld, usize)> {
    let (flow, pages) = (&book.flow, &book.pages);
    let (one, other) = (flow.rows.text_of(even.a.things.start), flow.rows.text_of(even.b.things.start));
    // One of the two is tied to what is in neither.
    let is_in = |item: usize| even.a.things.contains(&item) || even.b.things.contains(&item);
    let thirds = flow.ties.hard.iter().any(|tie| is_in(tie.a.0) != is_in(tie.b.0))
        || flow.ties.even.iter().any(|of| is_in(of.a.things.start) != is_in(of.b.things.start));
    let seen_from = |n: usize| {
        let faced = book.design.faced_by(pages[n].number) == Some(pages[n].number + 1);
        n..(n + 1 + usize::from(faced)).min(pages.len())
    };
    // Whether one of them has a box where the other ends.
    let has_box_at_end = |of: Way, other: &Counted| {
        let (item, at) = flow.end_of(&other.things);
        let mut from = 0;
        while from < pages.len() {
            let here = seen_from(from);
            from = here.end;
            if pages[here.clone()].iter().any(|page| page.has(item, at)) {
                return standing(flow, &pages[here]).texts.contains_key(&of);
            }
        }
        false
    };
    let has_boxes = OnceCell::new();
    let has_boxes = || *has_boxes.get_or_init(|| [has_box_at_end(one, &even.b), has_box_at_end(other, &even.a)]);
    let mut out = Vec::new();
    let mut come = (0, 0);
    let mut n = 0;
    while n < pages.len() {
        let here = seen_from(n);
        n = here.end;
        let there = standing(flow, pages[here.clone()].iter());
        let (a, b) = (there.reach(&even.a.things), there.reach(&even.b.things));
        if a.is_none() && b.is_none() {
            continue;
        }
        come.0 = a.map_or(come.0, |a| even.a.letters(a).max(come.0));
        come.1 = b.map_or(come.1, |b| even.b.letters(b).max(come.1));
        let lines = [one, other].map(|text| there.texts.get(&text).copied().unwrap_or(0));
        let ahead = lines[0].max(lines[1]) as f64 * AHEAD;
        let behind = if come.1 as f64 > even.other(come.0, true) as f64 + ahead {
            one
        } else if come.0 as f64 > even.other(come.1, false) as f64 + ahead {
            other
        } else {
            continue;
        };
        let waits = has_boxes()[usize::from(behind == one)];
        let why = match there.texts.contains_key(&behind) && waits {
            false => Unheld::Box,
            true if thirds => Unheld::Ties,
            true => continue,
        };
        let has = |&n: &usize| {
            let here = standing(flow, [&pages[n]]);
            here.reach(&even.a.things).is_some() || here.reach(&even.b.things).is_some()
        };
        out.extend(here.filter(has).map(|n| (why, n)));
    }
    out
}

/// What stands on some pages, by the things and the texts they are of.
fn standing<'a>(flow: &Flow, pages: impl IntoIterator<Item = &'a Page> + Clone) -> Standing {
    let mut out = Standing::default();
    // A text that has a box there is there, though nothing of it stands in that.
    let read = &flow.read;
    for there in pages.clone().into_iter().flat_map(|p| &p.boxes) {
        let text = match (&there.holds, &there.named) {
            (Holds::Text(_), _) => Some(Way::Text),
            (_, Some(id)) => read.carried.iter().position(|c| c.cargo.id() == Some(&**id)).map(Way::Box),
            _ => None,
        };
        if let Some(text) = text {
            out.texts.entry(text).or_default();
        }
    }
    let things = pages.into_iter().flat_map(|p| &p.boxes).flat_map(|b| b.holds.pieces()).flat_map(|p| &p.filled.things);
    for put in things {
        let (item, at, letters) = match (&put.what, put.of) {
            (_, Of::Note { .. }) => continue,
            (Stands::Line(line), Of::Item(item)) => (item, line.next, line.next - line.start),
            (_, of) => (of.item(), usize::MAX, 0),
        };
        let far = out.things.entry(item).or_default();
        *far = (*far).max(at);
        let text = out.texts.entry(flow.rows.text_of(item)).or_default();
        *text = (*text).max(letters);
    }
    out
}

/// So many times at most the pages seen together are made again for their ties.
const AGAIN_TIED: usize = 12;

/// That a text is to end on some pages for a tie: the numbers of those, the text, and the place it is to end before.
#[derive(Debug)]
struct Wanted {
    on: Vec<usize>,
    text: Way,
    at: At,
    /// What it is to wait for, where that is not on these pages: a place of its own, and that of another text which is to
    /// stand beside it.
    waits: Option<[At; 2]>,
}

/// The pages after one, made as far as it is asked what comes on them, as they come where no text waits for another.
#[derive(Debug)]
struct After {
    /// Those that are seen together, one after another; before them the one that they come after.
    openings: Vec<Vec<Page>>,
    /// There are no more.
    all: bool,
}

/// A page of the design that has a box for a text: in which stretch of the text it is, and by the first of those that it
/// comes with which of the pages there; and whether it comes again for as long as there is more of that text.
#[derive(Debug, Clone, Copy)]
struct Stop {
    run: usize,
    unit: usize,
    again: bool,
}

impl Flow {
    /// The end of the last thing that is seen of an element with all that is under it, in the text that this begins in.
    fn end_of(&self, things: &Range<usize>) -> At {
        let text = self.rows.text_of(things.start);
        let last = things.clone().rev().find(|&n| self.is_set(n) && self.rows.text_of(n) == text);
        let last = last.unwrap_or(things.start);
        (last, self.text(Of::Item(last)).map_or(0, |text| text.ready.text.len()))
    }
}

impl Maker<'_> {
    /// The pages seen together, made again where a place on them is tied to one that is not, and the text of that
    /// stands on them too: the text that is ahead ends before its place there, and waits, whichever it is. Of a tie of
    /// one page whose places stand on two of these, the text on the earlier ends there, where it can stand on the
    /// later too. What cannot be so is left as it comes, and waits for nothing after them.
    pub(super) fn tied(&self, number: usize, from: &State, mut pages: Vec<Page>) -> Vec<Page> {
        let first = standing(self.flow, &pages);
        let mut after = After { openings: vec![pages.last().cloned().into_iter().collect()], all: pages.is_empty() };
        let mut awaited = from.awaited.clone();
        for _ in 0..AGAIN_TIED {
            let mut wanted = self.untied(&pages, &first, from);
            wanted.sort_by_key(|wanted| wanted.at);
            // Of the places that a text might end before only the first at which it has something to wait for counts.
            let mut ends: Vec<Way> = Vec::new();
            wanted.retain(|wanted| {
                let waits = |waits| self.can_wait(waits, &pages, &mut after, &mut awaited);
                let ends_there = !ends.contains(&wanted.text) && wanted.waits.is_none_or(waits);
                ends.extend(ends_there.then_some(wanted.text));
                ends_there
            });
            if std::env::var_os("GLAUKOPIS_TELL_TIES").is_some() {
                eprintln!("{number}: {wanted:?} of {:?}", first.texts);
            }
            let mut changed = false;
            {
                let mut limits = self.limits.borrow_mut();
                for Wanted { on, text, at, .. } in wanted {
                    for number in on {
                        let limit = limits.entry((number, text));
                        let before = match &limit {
                            std::collections::hash_map::Entry::Occupied(was) => Some(*was.get()),
                            std::collections::hash_map::Entry::Vacant(_) => None,
                        };
                        if before.is_none_or(|before| at < before) {
                            *limit.or_insert(at) = at;
                            changed = true;
                        }
                    }
                }
            }
            if !changed {
                break;
            }
            // What could be done for a page to end where it is to was found without these.
            self.tried.borrow_mut().clear();
            let again = self.evened(number, from);
            // Where nothing comes further all would wait for ever.
            if !again.last().is_some_and(|page| comes(&page.next, from)) {
                break;
            }
            pages = again;
        }
        // The ties that have come, which nothing is to wait for after these pages.
        let here = standing(self.flow, &pages);
        let ties = &self.flow.ties;
        let mut tied = from.tied.clone();
        for &n in here.things.keys().filter_map(|item| ties.near.get(item)).flatten() {
            let tie = &ties.hard[n];
            if tied.binary_search(&tie.a).is_err()
                && pages.iter().any(|p| p.has(tie.a.0, tie.a.1) || p.has(tie.b.0, tie.b.1))
            {
                let at = tied.partition_point(|t| *t < tie.a);
                tied.insert(at, tie.a);
            }
        }
        let has_come = |(item, at): At| pages.iter().any(|page| page.has(item, at));
        awaited.retain(|of| !of.places.into_iter().any(has_come));
        let ahead = after.openings[1..].iter().map(Vec::len).sum();
        for page in &mut pages {
            page.next.tied.clone_from(&tied);
            page.next.awaited.clone_from(&awaited);
            page.ahead = ahead;
        }
        pages
    }

    /// Whether a text that ends early on some pages for a place of its own that is tied to one of another has a box on
    /// those that the other comes to that on. What the boxes of the design do not say is found on the pages `after` them
    /// as they come where nothing waits, and is known from there on.
    fn can_wait(&self, places: [At; 2], pages: &[Page], after: &mut After, awaited: &mut Vec<Awaited>) -> bool {
        let Some(last) = pages.last() else { return false };
        let stops = self.stops_after(last, places[0].0);
        let text = self.flow.rows.text_of(places[0].0);
        if stops.as_ref().is_some_and(Vec::is_empty) && !self.is_drawn_after(last, text) {
            return false;
        }
        if let Some(known) = awaited.iter().find(|of| of.places == places) {
            return known.comes;
        }
        let others = self.stops_after(last, places[1].0);
        if stops.zip(others).is_some_and(|(stops, others)| self.is_beside(&stops, &others)) {
            return true;
        }
        let comes = self.comes_beside(text, places[1], after);
        awaited.push(Awaited { places, comes });
        comes
    }

    /// The pages after one that have a box for the text of a thing, as the design has them. Not known of the running
    /// text where the thing stands on pages of another stretch, nor after a page of an element in a text of its own.
    fn stops_after(&self, page: &Page, item: usize) -> Option<Vec<Stop>> {
        let rows = &self.flow.rows;
        let run = self.run(&page.from).filter(|&run| rows.on_run(run) == page.on)?;
        let stop = |run: usize, nth: usize, has: &dyn Fn(&BoxDesign) -> bool| {
            let pages = self.pages_of(rows.on_run(run));
            let unit = pages.unit(nth);
            let again = unit.again && pages.has_on(nth, |of| of.adds() && has(of));
            pages.has_on(nth, has).then_some(Stop { run, unit: unit.first, again })
        };
        let pages = self.pages_of(page.on);
        let nth = pages.nth(if page.opens { 0 } else { page.from.nth });
        match rows.text_of(item) {
            Way::Box(of) => {
                rows.carried(of).into_iter().for_each(|first| self.look(first, first));
                let cargo = &self.flow.read.carried[of].cargo;
                let has = |of: &BoxDesign| !of.same && carries(of, cargo);
                Some(rows.stops_after(of, run, nth).filter_map(|there| stop(there.run, there.nth, &has)).collect())
            }
            _ => {
                self.look(page.from.at.item.min(item), item);
                let has = |of: &BoxDesign| of.carries == Carries::Text;
                let is_there = rows.run(item) == Some(run);
                is_there.then(|| pages.ahead(nth).filter_map(|nth| stop(run, nth, &has)).collect())
            }
        }
    }

    /// A box that was drawn for a text is on a page after one.
    fn is_drawn_after(&self, page: &Page, text: Way) -> bool {
        let Way::Box(of) = text else { return false };
        let id = self.flow.read.carried[of].cargo.id();
        id.is_some_and(|id| self.drawn_later(&page.next, None).iter().any(|later| later == id))
    }

    /// A text has a box wherever another has one from here on, and there are pages for as long as there is more of that:
    /// so it has one where the other comes to any place.
    fn is_beside(&self, stops: &[Stop], others: &[Stop]) -> bool {
        let has_one = |other: &Stop| stops.iter().any(|stop| (stop.run, stop.unit) == (other.run, other.unit));
        // The writer took boxes off some of the pages of a design.
        let some_off = self.flow.read.pins.iter().any(|pin| pin.here.is_some());
        !some_off && others.iter().any(|other| other.again) && others.iter().all(has_one)
    }

    /// Whether a text has a box on the pages where another comes to a place, as they come after some.
    fn comes_beside(&self, text: Way, (item, at): At, after: &mut After) -> bool {
        let mut n = 1;
        while n < after.openings.len() || self.made_next(after) {
            let there = &after.openings[n];
            if there.iter().any(|page| page.has(item, at)) {
                return standing(self.flow, there).texts.contains_key(&text);
            }
            n += 1;
        }
        false
    }

    /// Makes the next of the pages after one, where there are more: as if none were kept, since those are kept by their
    /// numbers.
    fn made_next(&self, after: &mut After) -> bool {
        let last = after.openings.last().and_then(|there| there.last());
        let Some(last) = last.filter(|last| !after.all && !self.has_all(last.number, &last.next)) else { return false };
        let (limits, tried, free) = (self.limits.take(), self.tried.take(), self.free.replace(true));
        let next = self.evened(last.number + 1, &last.next);
        self.free.set(free);
        self.limits.replace(limits);
        self.tried.replace(tried);
        after.all = next.last().is_none_or(|page| page.next == last.next && !page.is_left_empty());
        after.openings.push(next);
        true
    }

    /// Where texts are to end on which of some pages for the ties there to hold. Of the texts, those that stood on them
    /// before any was told to end earlier are there: a place is tied to another that has not come only where the text of
    /// that is there too.
    fn untied(&self, pages: &[Page], first: &Standing, from: &State) -> Vec<Wanted> {
        let (ties, rows) = (&self.flow.ties, &self.flow.rows);
        let all: Vec<usize> = pages.iter().map(|p| p.number).collect();
        let page_of = |at: At| pages.iter().position(|p| p.has(at.0, at.1));
        let here = standing(self.flow, pages);
        let mut out = Vec::new();
        let mut near: Vec<usize> =
            here.things.keys().filter_map(|item| ties.near.get(item)).flatten().copied().collect();
        near.sort_unstable();
        near.dedup();
        for n in near {
            let tie = &ties.hard[n];
            if from.tied.binary_search(&tie.a).is_ok() {
                continue;
            }
            let (one, other) = (rows.text_of(tie.a.0), rows.text_of(tie.b.0));
            if one == other {
                continue;
            }
            self.look(tie.a.0, tie.a.0);
            self.look(tie.b.0, tie.b.0);
            let on = |n: usize| if tie.same { vec![all[n]] } else { all.clone() };
            match (page_of(tie.a), page_of(tie.b)) {
                (Some(n), None) if first.texts.contains_key(&other) => {
                    out.push(Wanted { on: on(n), text: one, at: tie.a, waits: Some([tie.a, tie.b]) });
                }
                (None, Some(n)) if first.texts.contains_key(&one) => {
                    out.push(Wanted { on: on(n), text: other, at: tie.b, waits: Some([tie.b, tie.a]) });
                }
                // Of one page, where the text on the earlier can stand on the later too: else they are on two that
                // face each other, which is all there can be.
                (Some(a), Some(b)) if tie.same && a != b => {
                    let (early, late, text, at) = if a < b { (a, b, one, tie.a) } else { (b, a, other, tie.b) };
                    if standing(self.flow, &pages[late..=late]).texts.contains_key(&text) {
                        out.push(Wanted { on: vec![all[early]], text, at, waits: None });
                    }
                }
                _ => {}
            }
        }
        for even in &ties.even {
            let (one, other) = (rows.text_of(even.a.things.start), rows.text_of(even.b.things.start));
            let (Some(a), Some(b)) = (here.reach(&even.a.things), here.reach(&even.b.things)) else { continue };
            if !first.texts.contains_key(&one) || !first.texts.contains_key(&other) {
                continue;
            }
            // Which places are the same is found in all of both.
            self.look(even.a.things.start, even.a.things.end.saturating_sub(1));
            self.look(even.b.things.start, even.b.things.end.saturating_sub(1));
            let (a, b) = (even.a.letters(a), even.b.letters(b));
            let line = |text: &Way| here.texts.get(text).copied().unwrap_or(0).max(1) as f64 * AHEAD;
            let (to_b, to_a) = (even.other(a, true), even.other(b, false));
            // The one that is ahead waits for the other from here on to the end of that, where both are to end.
            let ends = [&even.a, &even.b].map(|of| self.flow.end_of(&of.things));
            if b as f64 > to_b as f64 + line(&other) {
                let waits = Some([ends[1], ends[0]]);
                out.push(Wanted { on: all.clone(), text: other, at: even.b.place(to_b), waits });
            } else if a as f64 > to_a as f64 + line(&one) {
                out.push(Wanted { on: all.clone(), text: one, at: even.a.place(to_a), waits: Some(ends) });
            }
        }
        out
    }
}

/// Something has come further than it was: of the running text, or of what boxes carry.
fn comes(next: &State, from: &State) -> bool {
    next.rest() != from.rest() || next.waits != from.waits || next.placed != from.placed || next.begun != from.begun
}
