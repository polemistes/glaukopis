//! How two texts keep pace that stand beside each other, each in boxes of
//! its own: for every place in the one, how far the other is to have come.
//!
//! What ties them is found in the texts themselves. The two begin and end
//! together, and so do every two that were written beside each other. Within
//! those, marks of reference that both have stand at the same place; where
//! there are none, paragraphs do, where both have as many; and else the one
//! has come as great a part of its way as the other.

use super::flow::{At, Flow, Of};
use super::reading::Lane;

/// Places in two texts, counted in letters from the beginning of each.
#[derive(Debug, Default)]
pub struct Pace {
    /// Where each thing of the first begins, and of the other.
    first: Way,
    other: Way,
    /// Places that are the same in both, in their order.
    ties: Vec<(usize, usize)>,
}

#[derive(Debug, Default)]
struct Way {
    /// Every thing, and how many letters there are before it.
    things: Vec<(usize, usize)>,
    length: usize,
}

impl Way {
    fn add(&mut self, flow: &Flow, item: usize) {
        self.things.push((item, self.length));
        // Even a thing that is no text is something.
        self.length += flow.text(Of::Item(item)).map_or(0, |t| t.ready.text.len()) + 1;
    }

    /// How many letters there are before a place; all of them where it is past the last thing.
    fn letters(&self, at: &At) -> usize {
        match self.things.binary_search_by_key(&at.item, |t| t.0) {
            Ok(n) => self.things[n].1 + at.at,
            Err(n) => self.things.get(n).map_or(self.length, |t| t.1),
        }
    }

    /// The place that has so many letters before it.
    fn place(&self, letters: usize) -> Option<(usize, usize)> {
        if letters >= self.length {
            return None;
        }
        let n = self.things.partition_point(|t| t.1 <= letters).checked_sub(1)?;
        Some((self.things[n].0, letters - self.things[n].1))
    }
}

/// The places tied within two stretches of things.
fn within(flow: &Flow, first: &[(usize, usize)], other: &[(usize, usize)], ties: &mut Vec<(usize, usize)>) {
    let marks = |of: &[(usize, usize)]| {
        let mut out: Vec<(String, usize)> = Vec::new();
        for &(item, before) in of {
            if let Some(text) = flow.text(Of::Item(item)) {
                out.extend(text.ready.marks.iter().map(|(label, at)| (label.clone(), before + at)));
            }
        }
        out
    };
    let (here, there) = (marks(first), marks(other));
    let mut from = 0;
    let before = ties.len();
    for (label, at) in here {
        if let Some(n) = there[from..].iter().position(|m| m.0 == label) {
            ties.push((at, there[from + n].1));
            from += n + 1;
        }
    }
    if ties.len() > before {
        return;
    }
    let paragraphs = |of: &[(usize, usize)]| {
        let written = |item: usize| flow.text(Of::Item(item)).is_some() && !flow.read.items[item].opens;
        of.iter().filter(|t| written(t.0)).map(|t| t.1).collect::<Vec<_>>()
    };
    let (here, there) = (paragraphs(first), paragraphs(other));
    if here.len() == there.len() {
        ties.extend(here.into_iter().zip(there));
    }
}

impl Pace {
    /// The running text of an element and what goes beside it.
    pub fn of(flow: &Flow, on: Option<usize>) -> Pace {
        let mut out = Pace::default();
        let of = |item: &usize| flow.read.elements[flow.read.items[*item].element].on == on;
        for n in (0..flow.read.items.len()).filter(of) {
            match flow.read.items[n].lane {
                Lane::Text => out.first.add(flow, n),
                Lane::Beside => out.other.add(flow, n),
                Lane::Right | Lane::Box(_) => {}
            }
        }
        // What was written side by side, two and two; and the rest of both.
        let runs = |way: &Way| {
            let mut runs: Vec<(Option<usize>, usize, usize)> = Vec::new();
            for (n, (item, _)) in way.things.iter().enumerate() {
                // Those that stand beside each other in the same box are in the one text, both of them.
                let pair = flow.read.items[*item].pair.filter(|&pair| flow.rows.pair(pair).is_none());
                match runs.last_mut() {
                    Some(run) if run.0 == pair => run.2 = n + 1,
                    _ => runs.push((pair, n, n + 1)),
                }
            }
            runs
        };
        let (first, other) = (runs(&out.first), runs(&out.other));
        let alone = other.iter().all(|run| run.0.is_none());
        let mut ties = Vec::new();
        if alone {
            within(flow, &out.first.things, &out.other.things, &mut ties);
            ties.push((0, 0));
            ties.push((out.first.length, out.other.length));
        }
        let before = |way: &Way, n: usize| way.things.get(n).map_or(way.length, |t| t.1);
        for (pair, from, to) in first.iter().filter(|run| run.0.is_some() && !alone) {
            let Some((_, a, b)) = other.iter().find(|run| run.0 == *pair) else { continue };
            ties.push((before(&out.first, *from), before(&out.other, *a)));
            within(flow, &out.first.things[*from..*to], &out.other.things[*a..*b], &mut ties);
            ties.push((before(&out.first, *to), before(&out.other, *b)));
        }
        ties.sort_unstable();
        // Neither goes back.
        let mut come = 0;
        ties.retain(|tie| {
            let on = tie.1 >= come;
            come = come.max(tie.1);
            on
        });
        out.ties = ties;
        out
    }

    /// How far the other text is to have come where the first has come to a
    /// place; none where all of it is to stand before.
    pub fn goal(&self, at: &At) -> Option<(usize, usize)> {
        let here = self.first.letters(at);
        let n = self.ties.partition_point(|tie| tie.0 <= here);
        let before = n.checked_sub(1).map_or((0, 0), |n| self.ties[n]);
        let letters = match self.ties.get(n) {
            None if here >= self.first.length => return None,
            None => before.1,
            Some(after) => {
                let part = (here - before.0) as f64 / (after.0 - before.0).max(1) as f64;
                before.1 + (part * (after.1 - before.1) as f64) as usize
            }
        };
        self.other.place(letters)
    }
}
