//! Texts that are tied: a place in one text that is to stand on the same page
//! as a place in another, or on the two pages that face each other.
//!
//! The writer says a tie as two halves, one in each of the two elements, which
//! are made and let go together (`On::Tie` in `adjusting.rs`, the form in
//! `src/lib/project/model/changing/designs.ts`). A half at a word ties that
//! word to the word of the other half; a half with no place keeps the two
//! elements in step all through, by the ways that are chosen for them: where
//! both have the same inline number, paragraph by paragraph, and evenly
//! between the ties there are, each having come as great a part of its way as
//! the other. Nothing else ties two texts.
//!
//! What a tie comes to on the pages is `paging.rs`: where one of two places
//! that are tied would stand on what is being made and the other not, the
//! text that is ahead ends before its place there and waits, whichever it is.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::ops::Range;
use std::sync::Arc;

use serde::Serialize;
use serde_json::Value;

use super::adjusting::Adjusted;
use super::reading::{Read, What};
use super::rows::Rows;

/// A place in the row: the thing, and how far into its text.
pub type At = (usize, usize);

/// The ways in which two elements are kept in step all through.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub struct Ways {
    pub numbers: bool,
    pub paragraphs: bool,
    pub evenly: bool,
}

/// Half of a tie, as the document says it.
#[derive(Debug, Clone, PartialEq)]
pub struct Half {
    /// The id of the adjustment.
    pub id: String,
    /// What tells the two halves of one tie from those of another.
    pub tie: String,
    pub element: Arc<str>,
    /// The element of the other half.
    pub with: Arc<str>,
    /// The word it is at, where it is made at one.
    pub at: Option<At>,
    /// The two stand on the same page, and not only on two that face each other.
    pub same: bool,
    pub ways: Ways,
}

impl Half {
    /// What a half says, without its place.
    pub fn said(one: &Adjusted) -> Option<Half> {
        let said = &one.said;
        let text = |name: &str| said.get(name).and_then(Value::as_str).filter(|s| !s.is_empty());
        let ways = said.get("ways").and_then(Value::as_array);
        let has = |way: &str| ways.is_some_and(|all| all.iter().any(|w| w.as_str() == Some(way)));
        Some(Half {
            id: one.id.clone(),
            tie: text("tie")?.to_owned(),
            element: one.element.clone(),
            with: text("with")?.into(),
            at: None,
            same: text("pages") == Some("same"),
            ways: Ways { numbers: has("numbers"), paragraphs: has("paragraphs"), evenly: has("evenly") },
        })
    }
}

/// Two places that stand on the same page, or on two that face each other.
#[derive(Debug, Clone, PartialEq)]
pub struct Tie {
    pub a: At,
    pub b: At,
    pub same: bool,
    /// The halves that the writer made it by; none where a way of keeping two in step made it.
    pub halves: Option<[String; 2]>,
}

/// Two elements that are kept evenly in step between the ties there are: the things of each, with all under it.
#[derive(Debug, Clone, PartialEq)]
pub struct Even {
    pub a: Range<usize>,
    pub b: Range<usize>,
    pub same: bool,
    /// The places of the ties between them, in their order, the beginnings and the ends of both among them.
    pub ties: Vec<(At, At)>,
}

/// All ties of a document.
#[derive(Debug, Default)]
pub struct Ties {
    /// In the order of their first places, none crossing another between the same two texts.
    pub hard: Vec<Tie>,
    pub even: Vec<Even>,
    /// What each thing has of them, for its key.
    marks: HashMap<usize, u64>,
}

/// What each way of keeping two elements in step finds in them, told to the writer before one is chosen.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Found {
    /// How many inline numbers both have, in the same order.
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

/// The inline numbers of some things, with their places, in their order.
fn marks(read: &Read, of: Range<usize>) -> Vec<(&str, At)> {
    let mut out = Vec::new();
    for item in of {
        if let What::Text(text) = &read.items[item].what {
            out.extend(text.ready.marks.iter().map(|(label, at)| (label.as_str(), (item, *at))));
        }
    }
    out
}

/// The places where those of one have the same inline numbers as those of the other: each taken in its order.
fn same_numbers(read: &Read, a: Range<usize>, b: Range<usize>) -> Vec<(At, At)> {
    let there = marks(read, b);
    let mut from = 0;
    let mut out = Vec::new();
    for (label, at) in marks(read, a) {
        if let Some(n) = there[from..].iter().position(|m| m.0 == label) {
            out.push((at, there[from + n].1));
            from += n + 1;
        }
    }
    out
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
            by_hand.push(Tie { a, b, same: one.same || other.same, halves: Some(halves.map(String::clone)) });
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
            made.extend(ties.iter().filter(|tie| !hand.contains(tie)).map(|&(a, b)| Tie { a, b, same, halves: None }));
            if ways.evenly {
                let mut all = ties.clone();
                all.push(((a.start, 0), (b.start, 0)));
                all.push(((a.end, 0), (b.end, 0)));
                onwards(&mut all);
                out.even.push(Even { a: a.clone(), b: b.clone(), same, ties: all });
            }
        }
        out.hard = by_hand.into_iter().chain(made).collect();
        out.hard.sort_by_key(|tie| (tie.a, tie.b));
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
            let ends = (even.a.len(), even.b.len(), even.same, even.ties.len());
            for item in even.a.clone().chain(even.b.clone()) {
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
        let by_hand = self.hard.iter().filter(|t| t.halves.is_some() && (one_way(t) || other_way(t))).count();
        Some(Found {
            numbers: same_numbers(read, a.clone(), b.clone()).len(),
            paragraphs: [paragraphs(read, a).len(), paragraphs(read, b).len()],
            by_hand,
        })
    }
}
