//! What is told of each page beside its picture (step 20 of the typesetting
//! anew): which of what was adjusted by hand acts on it, how much a box that
//! is full has left over, and where something adjusted by hand has a page
//! break a rule that it keeps otherwise. All of it is read off the pages as
//! they were made: nothing here changes how a page comes out.
//!
//! - **What acts on a page** is found by its place: what was said of a
//!   paragraph, of some words, of a line or of a space where a line of that
//!   stands on the page, and so is half of a tie made at a word (`ties.rs`); of a picture or a table where it stands there; of a
//!   page, or a box on it, where the page was made with it (`Page::alone`)
//!   and has its letter, or the box that was drawn. What was said within an
//!   element or everywhere is no adjustment. What sleeps acts nowhere, and is
//!   told as it is (`PagesMade::asleep`).
//! - **A rule broken** is one of those that `down.rs` weighs where a box ends
//!   (`badly`): a text that is to stand with what follows it, as a heading,
//!   left at the foot with that on the next page; fewer lines of a paragraph at
//!   the foot or at the head than it is to have there; a paragraph that is
//!   kept together, divided; and a picture with no room, put off to a later
//!   page. Only the running text is looked at, only where something adjusted by
//!   hand stands on one of the two pages about the place, and a page is told of
//!   once: the first of those, in that order.
//!
//! It must cost little: it is told at every making, also of a book of
//! hundreds of pages. Where nothing is adjusted nothing is looked at, and else
//! a line is passed over at once where its element has nothing said of it.

use std::collections::HashMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::adjusting::{Adjusted, On, Pin};
use super::book::Book;
use super::flow::{Flow, Of, Stands};
use super::lines::Line;
use super::map::source_of;
use super::paging::{Holds, Page, PageBox};
use super::reading::What;
use super::settings::{Begins, Said};
use super::told::{PagesMade, Trouble};

/// A rule of how pages end, which a page breaks.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Rule {
    /// What is to stand with what follows it, as a heading, stands at the foot with that on the next page.
    Heading,
    /// Fewer lines of a paragraph stand at the foot than it is to have there, the rest on the next page.
    Foot,
    /// Fewer lines of a paragraph stand at the head than it is to have there, the rest on the page before.
    Head,
    /// A paragraph that is kept together is divided between two pages.
    Divided,
    /// A picture or a table had no room where it was written, and stands on a later page.
    Later,
}

/// Fills in what was adjusted by hand and acts on each page, and tells where
/// that has a page break a rule. `adjusted` is all that is said of single places.
pub fn tell(made: &mut PagesMade, book: &Book, adjusted: &[Adjusted]) {
    if adjusted.is_empty() {
        return;
    }
    let asleep: Vec<&str> = made.asleep.iter().map(String::as_str).collect();
    let awake: Vec<&Adjusted> = adjusted.iter().filter(|one| !asleep.contains(&one.id.as_str())).collect();
    let on = acting(book, &awake);
    for (page, of) in made.pages.iter_mut().zip(&on) {
        page.adjusted = of.iter().map(|&n| awake[n].id.clone()).collect();
    }
    let adjusted_near = |n: usize| on.get(n).is_some_and(|of| !of.is_empty());
    made.trouble.extend(broken(book, adjusted_near));
}

// ---------------------------------------------------------------------------
// What acts on each page
// ---------------------------------------------------------------------------

/// Of each page, which of the adjustments act on it, by their numbers among them, in their order.
fn acting(book: &Book, all: &[&Adjusted]) -> Vec<Vec<usize>> {
    let flow = &book.flow;
    let mut in_texts: HashMap<&str, Vec<usize>> = HashMap::new();
    let mut of_pages = Vec::new();
    for (n, one) in all.iter().enumerate() {
        match one.on {
            On::Page | On::Box => {
                if let Some(said) = Pin::said(one) {
                    of_pages.push((n, said, letter_of(flow, one)));
                }
            }
            _ if one.from.is_some() => in_texts.entry(&one.element).or_default().push(n),
            _ => {}
        }
    }
    let mut out = Vec::with_capacity(book.pages.len());
    for page in &book.pages {
        let mut here: Vec<usize> = Vec::new();
        if !in_texts.is_empty() {
            for put in page.boxes.iter().flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things) {
                let Some(candidates) = element_of(flow, put.of).and_then(|element| in_texts.get(element)) else {
                    continue;
                };
                for &n in candidates {
                    if !here.contains(&n) && acts_on(flow, all[n], put.of, &put.what) {
                        here.push(n);
                    }
                }
            }
        }
        for (n, said, letter) in &of_pages {
            if !here.contains(n) && pinned_on(page, all[*n], said, *letter) {
                here.push(*n);
            }
        }
        here.sort_unstable();
        out.push(here);
    }
    out
}

/// The element that something put on a page is of, found without making its place.
fn element_of(flow: &Flow, of: Of) -> Option<&str> {
    let read = &flow.read;
    let note = match of {
        Of::Note { .. } => flow.note(of),
        _ => read.items.get(of.item())?.note,
    };
    let place = match note {
        Some(note) => &read.notes.get(note)?.place,
        None => &read.items.get(of.item())?.place,
    };
    place.element.as_deref()
}

/// Whether what was said of a place in a text acts on something put on a page.
fn acts_on(flow: &Flow, one: &Adjusted, of: Of, what: &Stands) -> bool {
    let Some(from) = &one.from else { return false };
    match (one.on, what) {
        (On::Paragraph | On::Line | On::Words | On::Space | On::Tie, Stands::Line(line)) => {
            let Some(source) = source_of(flow, of) else { return false };
            let place = &source.place;
            if place.element.as_deref() != Some(&*one.element) {
                return false;
            }
            if one.on == On::Paragraph {
                let to = one.to.as_ref().unwrap_or(from);
                return from.steps <= place.steps && place.steps <= to.steps;
            }
            if from.steps != place.steps {
                return false;
            }
            let ready = &source.text.ready;
            let first = ready.place(from.at);
            let last = match &one.to {
                Some(to) if to.steps == from.steps => ready.place(to.at),
                // What has come to go on into the next paragraph goes to the end of this.
                Some(_) => usize::MAX,
                None => ready.place(from.at + 1),
            };
            let end = if line.end_of_paragraph { usize::MAX } else { line.next };
            if one.on == On::Line {
                // A line is that which has the middle of its words, as what was asked of it is.
                let middle = first.midpoint(last.min(ready.text.len()));
                return line.start <= middle && middle < end;
            }
            first < end && last > line.start
        }
        (On::Picture, Stands::Picture { .. } | Stands::Whole { .. }) | (On::Table, Stands::Table { .. }) => {
            let place = match of {
                Of::Picture { .. } => flow.shown(of).map(|item| &item.place),
                _ => flow.read.items.get(of.item()).map(|item| &item.place),
            };
            place.is_some_and(|place| place.element.as_deref() == Some(&*one.element) && place.steps == from.steps)
        }
        _ => false,
    }
}

/// The letter that what is said of one page goes with: the thing in the row,
/// and how far into its text; found as `reading.rs` finds it for its pin.
fn letter_of(flow: &Flow, one: &Adjusted) -> Option<(usize, usize)> {
    let from = one.from.as_ref()?;
    let items = &flow.read.items;
    let is = |item: &&super::reading::Item| {
        item.place.steps == from.steps && item.place.element.as_deref() == Some(&*one.element)
    };
    let item = items.iter().position(|item| is(&item))?;
    let at = match &items[item].what {
        What::Text(text) => text.ready.place(from.at),
        _ => 0,
    };
    Some((item, at))
}

/// Whether what is said of one page, or of a box on it, was said of this one:
/// the page was made with it, and has its letter or the box that was drawn.
fn pinned_on(page: &Page, one: &Adjusted, said: &Said, letter: Option<(usize, usize)>) -> bool {
    let Some(alone) = &page.alone else { return false };
    if !holds_all(alone, said) {
        return false;
    }
    let drawn = one.drawn && one.of.as_deref().is_some_and(|name| page.boxes.iter().any(|of| *of.name == *name));
    drawn || letter.is_some_and(|(item, at)| page.has(item, at))
}

/// Whether everything that a set says is said in another, whatever it is said to be there.
fn holds_all(all: &Said, said: &Said) -> bool {
    said.iter().all(|(name, value)| match (all.get(name), value) {
        (Some(Value::Object(there)), Value::Object(more)) => holds_all(there, more),
        (there, _) => there.is_some(),
    })
}

// ---------------------------------------------------------------------------
// A box that is full
// ---------------------------------------------------------------------------

/// What is told of a box that has no room for all it carries: what it
/// contains, the element or the picture by its id, and what of that is left
/// over: past its foot, of one that carries a part, and after all text, of one
/// that names something.
pub fn over(book: &Book, page: &Page, of: &PageBox) -> Trouble {
    let flow = &book.flow;
    let things = || of.holds.pieces().iter().flat_map(|piece| piece.filled.things.iter().map(move |put| (piece, put)));
    let contains = of.named.as_deref().map(str::to_owned).or_else(|| {
        let first = things().next()?;
        flow.read.items.get(first.1.of.item())?.place.element.as_deref().map(str::to_owned)
    });
    let foot = of.room.y + of.room.height + 0.5;
    let (mut lines, mut others, mut wide) = (0, 0, false);
    for (piece, put) in things() {
        let (_, y) = piece.at(put);
        let scale = piece.scale();
        match &put.what {
            Stands::Line(line) => {
                lines += usize::from(y > foot);
                wide |= line.too_full();
            }
            Stands::Picture { height, .. } | Stands::Table { height, .. } if y + height * scale > foot => others += 1,
            _ => {}
        }
    }
    // What a box that names something has no room for stands after all text, where no other box takes it.
    if let Some(id) = of.named.as_deref() {
        let read = &flow.read;
        let is_of = |item: usize| {
            let mut at = read.items.get(item).map(|item| item.element);
            while let Some(n) = at {
                if read.elements[n].id.as_deref() == Some(id) {
                    return true;
                }
                at = read.elements[n].over;
            }
            false
        };
        // Its lines are counted as many as they would be in the columns of the box, which may be narrower.
        let column = of.holds.pieces().iter().map(|piece| piece.space.width).fold(0.0, f64::max);
        let mut measured = 0.0;
        let text = book.pages.iter().flat_map(|page| page.text()).flat_map(|piece| &piece.filled.things);
        for put in text.filter(|put| is_of(put.of.item())) {
            match &put.what {
                Stands::Line(line) if column > 0.0 => measured += (line.wide / column).max(1.0),
                Stands::Line(_) => measured += 1.0,
                Stands::Picture { .. } | Stands::Table { .. } => others += 1,
                _ => {}
            }
        }
        lines += measured.ceil() as usize;
    }
    Trouble::Over { page: page.number, name: of.name.to_string(), contains, lines, others, wide }
}

// ---------------------------------------------------------------------------
// A rule broken
// ---------------------------------------------------------------------------

/// The lines of the running text on a page, in their order, with what each is of.
fn running_lines(page: &Page) -> Vec<(Of, &Line)> {
    let text = page.boxes.iter().filter(|of| matches!(of.holds, Holds::Text(_)));
    let things = text.flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things);
    things.filter_map(|put| if let Stands::Line(line) = &put.what { Some((put.of, line)) } else { None }).collect()
}

/// The last thing of the running text on a page is a line, and not a picture after it.
fn ends_with_a_line(page: &Page) -> bool {
    let text = page.boxes.iter().rev().find(|of| matches!(of.holds, Holds::Text(_)) && !of.holds.pieces().is_empty());
    let last = text.and_then(|of| of.holds.pieces().iter().rev().find_map(|piece| piece.filled.things.last()));
    last.is_some_and(|put| matches!(put.what, Stands::Line(_)))
}

/// Where pages break the rules of how they end, of those near something adjusted by hand.
fn broken(book: &Book, adjusted_near: impl Fn(usize) -> bool) -> Vec<Trouble> {
    let (flow, pages) = (&book.flow, &book.pages);
    let mut told: Vec<Option<Trouble>> = vec![None; pages.len()];
    let place = |of: Of| source_of(flow, of).map(|source| source.place);
    for (n, page) in pages.iter().enumerate() {
        let Some(next) = pages.get(n + 1) else { continue };
        if !adjusted_near(n) && !adjusted_near(n + 1) {
            continue;
        }
        let here = running_lines(page);
        let Some(&(last, line)) = here.last() else { continue };
        let goes_on = !flow.is_done(&page.next.at) && page.next.begins == Begins::Text;
        let mut tell = |at: usize, rule: Rule, of: Of, room: Option<f64>| {
            if told[at].is_none()
                && let Some(place) = place(of)
            {
                told[at] = Some(Trouble::Broken { page: at + 1, rule, place, room });
            }
        };
        if ends_with_a_line(page) && goes_on {
            let look = flow.look(last);
            if line.end_of_paragraph {
                let after = flow.read.items.get(page.next.at.item).filter(|_| page.next.at.at == 0);
                if look.with_next && !look.run_in && after.is_some() {
                    // As many lines of what follows as may begin a page, with the room between the two, and
                    // half a line more for what keeps the text from what is in its way.
                    let next = flow.look(Of::Item(page.next.at.item));
                    let lines = (f64::from(next.orphans.max(1)) + 0.5) * next.line_spacing;
                    tell(n, Rule::Heading, last, Some(lines + look.after.max(next.before)));
                }
            } else {
                let of_it = |lines: &[(Of, &Line)]| lines.iter().filter(|(of, _)| *of == last).count();
                let there = running_lines(next);
                let (on_this, on_next) = (of_it(&here), of_it(&there));
                let begun = here.iter().find(|(of, _)| *of == last).is_some_and(|(_, line)| line.start == 0);
                let ends =
                    there.iter().rev().find(|(of, _)| *of == last).is_some_and(|(_, line)| line.end_of_paragraph);
                let spacing = look.line_spacing;
                if look.together {
                    tell(n, Rule::Divided, last, Some(on_next as f64 * spacing));
                } else if begun && on_this < look.orphans as usize {
                    tell(n, Rule::Foot, last, Some((look.orphans as usize - on_this) as f64 * spacing));
                } else if ends && on_next > 0 && on_next < look.widows as usize {
                    tell(n + 1, Rule::Head, last, Some(on_next as f64 * spacing));
                }
            }
        }
        // What was put off on this page, and not on one before it.
        for at in page.next.put_off.iter().filter(|at| !page.from.put_off.contains(at)) {
            if let Some(item) = flow.read.items.get(at.item) {
                let of = match item.what {
                    What::Table(_) => Of::Item(at.item),
                    _ => Of::Picture { item: at.item, nth: 0 },
                };
                let place = match of {
                    Of::Picture { .. } => flow.shown(of).map(|item| item.place.clone()),
                    _ => Some(item.place.clone()),
                };
                if told[n].is_none()
                    && let Some(place) = place
                {
                    told[n] = Some(Trouble::Broken { page: n + 1, rule: Rule::Later, place, room: None });
                }
            }
        }
    }
    told.into_iter().flatten().collect()
}
