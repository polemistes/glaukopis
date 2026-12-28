//! The numbers of numberings along the lines: which stand beside each and over it, and where.
//!
//! None of them has any part in how lines and pages are made. A page only keeps where a number could stand
//! ([`Numbers`](super::flow::Numbers)), a line above having its room; and which do is asked when all pages are made, as what a page
//! says of itself is (`running.rs`). So a line that is put in has no page after it made again for the numbers there.
//!
//! What only the pages know, the lines as they fell and a count that begins again on each page, is counted then, the
//! whole document at once and by the same rule as the rest ([`Numbered::on_pages`]): [`Fell`] tells it where the text fell.
//!
//! The drawing, the map and the stamp of a page all ask [`along`] and [`placed`], and nothing else.

use std::collections::HashMap;
use std::hash::{Hash, Hasher};
use std::sync::Arc;

use super::flow::{Aside, Flow, Numbers, Of, Put, Stands};
use super::paging::Page;
use super::running::Running;
use super::source;
use crate::read::letters;
use crate::read::reading::{Cargo, Lane, Place, Read, Step};
use crate::read::ready::{Came, Ready};
use crate::read::settings::{Align, key_of};
use glaukopis_document::numberings::{LineOnPage, NumberAt, NumberPosition, Numbered, OnPages, Reached};

/// Between two numbers of one numbering that stand beside each other, in parts of the size of their letters.
const BETWEEN: f64 = 0.4;

/// A number that stands beside a line or over it, or would if it were printed.
#[derive(Debug, Clone)]
pub(crate) struct Along<'a> {
    pub one: &'a NumberAt,
    /// Where its words begin, where they stand, and how wide they are.
    pub x: f64,
    pub y: f64,
    pub width: f64,
}

impl Along<'_> {
    /// What is printed of it, or the number that would be.
    pub fn words(&self) -> &str {
        words_of(self.one)
    }
}

/// Of a line that has none, a number as wide as any.
fn words_of(one: &NumberAt) -> &str {
    one.number.printed.as_deref().or(one.number.label.as_deref()).unwrap_or("0")
}

/// The paragraph that something is of, by its place: of a note at the end its own, as it is counted by.
fn place_in(read: &Read, flow: &Flow, of: Of) -> Option<Place> {
    let note = if let Of::Item(item) = of { read.items.get(item)?.note } else { None };
    note.map_or_else(|| source::place_of(flow, of), |note| Some(read.notes[note].place.clone()))
}

/// The letters of the writer's that a line has: from the first up to that which the next begins with.
fn letters_of(ready: &Ready, line: &Numbers) -> (u32, u32) {
    let from = if line.first { 0 } else { ready.source(line.from) };
    (from, if line.last { u32::MAX } else { ready.source(line.next) })
}

/// By which a line is told from the others of its paragraph: where it begins in the text as that is set.
fn key_of_line(line: &Numbers) -> u32 {
    line.from as u32
}

/// The numbers that a line has beside it or over it, in the order they were counted: those that are printed, and those that
/// are not, each of which has its room in a margin. Those that are printed in the text are among its letters.
pub(crate) fn along<'a>(flow: &Flow, running: &'a Running, put: &Put) -> Vec<&'a NumberAt> {
    let numbers = here(flow, running, put).into_iter();
    numbers.filter(|one| stands(&running.along, one) != NumberPosition::Text).collect()
}

/// All that a line has a number of.
fn here<'a>(flow: &Flow, running: &'a Running, put: &Put) -> Vec<&'a NumberAt> {
    let Stands::Numbers(line) = &put.what else { return Vec::new() };
    let Some((text, place)) = source::as_read(flow, put.of).zip(place_in(&flow.read, flow, put.of)) else {
        return Vec::new();
    };
    let (from, to) = letters_of(&text.ready, line);
    let numbers = running.along.numbers(place.element.as_deref(), &place.steps);
    // That of a line of the page is of this line and no other: the lines within one thing of the text, as a citation that goes
    // over several, all begin with the same letter.
    let is_here = |one: &&NumberAt| one.line.map_or((from..to).contains(&one.with), |key| key == key_of_line(line));
    numbers.iter().filter(is_here).collect()
}

/// Where a number stands: those of the lines of the page can stand in a margin alone.
pub(crate) fn position(numbered: &Numbered, one: &NumberAt) -> NumberPosition {
    let is_in_line = matches!(one.number.position, NumberPosition::Text | NumberPosition::Above);
    let margin = || numbered.numberings()[one.n].margin().unwrap_or(NumberPosition::Left);
    let of_page = numbered.numberings()[one.n].numbers == glaukopis_document::numberings::Numbers::PageLines;
    if is_in_line && of_page { margin() } else { one.number.position }
}

/// Where one has its room: one that would stand in the text or over it and is not printed, in the left margin.
fn stands(numbered: &Numbered, one: &NumberAt) -> NumberPosition {
    match position(numbered, one) {
        NumberPosition::Text | NumberPosition::Above if one.number.printed.is_none() => NumberPosition::Left,
        position => position,
    }
}

/// The same with where each stands: in its margin as far from the text as its numbering says, those of one numbering beside
/// each other in the order of the text; or over the line, each numbering on a line of its own. Where a numbering says nothing
/// of that, its number stands clear of what is there already: of two at one line the first numbering stands nearest to the text.
pub(crate) fn placed<'a>(flow: &Flow, running: &'a Running, put: &Put) -> Vec<Along<'a>> {
    let Stands::Numbers(line) = &put.what else { return Vec::new() };
    let numbered = &running.along;
    let all = along(flow, running, put);
    let mut groups: Vec<(Reached, NumberPosition, bool, Vec<&NumberAt>)> = Vec::new();
    for one in all {
        // One that is not printed stands where it would by itself.
        let (position, printed) = (stands(numbered, one), one.number.printed.is_some());
        match groups.iter_mut().find(|of| printed && (of.0, of.1, of.2) == (one.n, position, true)) {
            Some(group) => group.3.push(one),
            None => groups.push((one.n, position, printed, vec![one])),
        }
    }
    // Over a line, the last of the numberings stands nearest to it, and beside it the first. What is not printed gives room
    // for what is.
    let mut over = 0.0;
    let mut out = Vec::new();
    // How far out each margin is taken at the line: from where at the left, and up to where at the right.
    let mut taken: [Option<f64>; 2] = [None, None];
    groups.sort_by_key(|(n, position, printed, _)| match position {
        NumberPosition::Above => (false, false, usize::MAX - n),
        _ => (true, !printed, *n),
    });
    for (n, position, _, ones) in groups {
        let (of, look) = (&numbered.numberings()[n], flow.aside_look(Aside::Number(n)).clone());
        let widths: Vec<f64> = ones.iter().map(|one| flow.aside(words_of(one), Aside::Number(n)).width).collect();
        let gap = look.size * BETWEEN;
        let whole = widths.iter().sum::<f64>() + gap * (ones.len() - 1) as f64;
        let (from, wide) = if of.from_paragraph { line.paragraph } else { line.column };
        let distance = of.distance.unwrap_or(look.sign_room);
        let is_right = match position {
            NumberPosition::Right => true,
            NumberPosition::Inner => line.at_left,
            NumberPosition::Outer => !line.at_left,
            NumberPosition::Left | NumberPosition::Text | NumberPosition::Above => false,
        };
        let (mut x, y) = match position {
            NumberPosition::Above => {
                let (from, wide) = line.paragraph;
                let left = match look.align.on(line.at_left) {
                    Align::Middle => (wide - whole) / 2.0,
                    Align::End | Align::Outer => wide - whole,
                    Align::Start | Align::Justified => 0.0,
                };
                let height = flow.height_above(put.of, n).unwrap_or(look.line_spacing);
                over += height;
                // At the top of its line, with the room under it left.
                let band = look.line_spacing - letters::reach(&look).1;
                (from + left, put.y - line.up - over + band)
            }
            _ if is_right => {
                let clear = taken[1].filter(|_| of.distance.is_none()).map_or(f64::MIN, |to| to + gap);
                ((from + wide + distance).max(clear), put.y)
            }
            _ => {
                let clear = taken[0].filter(|_| of.distance.is_none()).map_or(f64::MAX, |to| to - gap);
                ((from - distance).min(clear) - whole, put.y)
            }
        };
        if position != NumberPosition::Above {
            let side = &mut taken[usize::from(is_right)];
            let to = if is_right { x + whole } else { x };
            *side = Some(side.map_or(to, |was| if is_right { was.max(to) } else { was.min(to) }));
        }
        for (one, width) in ones.into_iter().zip(widths) {
            out.push(Along { one, x: put.x + x, y, width });
            x += width + gap;
        }
    }
    out
}

/// What is seen of some numbers, into the stamp of a page: what is printed of them, how that looks and from where it stands.
pub(crate) fn seen<'a>(
    flow: &Flow,
    running: &Running,
    all: impl IntoIterator<Item = &'a NumberAt>,
    h: &mut impl Hasher,
) {
    for one in all {
        let Some(printed) = &one.number.printed else { continue };
        let of = &running.along.numberings()[one.n];
        (printed, one.number.position, key_of(flow.aside_look(Aside::Number(one.n)))).hash(h);
        (of.distance.map(f64::to_bits), of.from_paragraph).hash(h);
    }
}

/// The element that a paragraph is of, and the way to it there.
type Stood = (Option<String>, Vec<Step>);

/// Where the text fell on the pages, for the count of what they alone know.
struct Fell<'a> {
    lines: HashMap<(Option<&'a str>, Vec<Step>), Vec<LineOnPage>>,
    made: HashMap<Option<&'a str>, Vec<Vec<Step>>>,
    notes: HashMap<Option<&'a str>, Vec<Stood>>,
    boxed: HashMap<&'a str, usize>,
}

impl<'a> Fell<'a> {
    fn of(flow: &'a Flow, pages: &[Page]) -> Fell<'a> {
        let read = &flow.read;
        let mut out =
            Fell { lines: HashMap::new(), made: HashMap::new(), notes: HashMap::new(), boxed: HashMap::new() };
        let mut element = None;
        for item in &read.items {
            let id = item.place.element.as_deref();
            if let Lane::Box(of) = item.lane
                && matches!(read.carried[of].cargo, Cargo::Element(_))
                && let Some(id) = read.elements[item.element].id.as_deref()
            {
                out.boxed.insert(id, of);
            }
            if let Some(note) = item.note {
                let place = &read.notes[note].place;
                let of_note = (place.element.as_deref().map(str::to_owned), place.steps.clone());
                out.notes.entry(element).or_default().push(of_note);
                continue;
            }
            if read.elements[item.element].notes {
                continue;
            }
            element = id;
            // The names that the program puts over something are no lines of a text, as those of the elements are not.
            if matches!(item.place.steps[..], [Step::Made(_)]) && !item.opens {
                out.made.entry(id).or_default().push(item.place.steps.clone());
            }
        }
        let ids: HashMap<&str, &str> =
            read.elements.iter().filter_map(|of| Some((of.id.as_deref()?, of.id.as_deref()?))).collect();
        for at in source::all_put(pages) {
            let Stands::Numbers(line) = &at.put.what else { continue };
            let Some((text, place)) = source::as_read(flow, at.put.of).zip(place_in(read, flow, at.put.of)) else {
                continue;
            };
            let (from, _) = letters_of(&text.ready, line);
            let to = line.next.min(text.ready.text.len());
            let blank = text.ready.is_blank(line.from.min(to)..to);
            let element = place.element.as_deref().and_then(|id| ids.get(id).copied());
            let one = LineOnPage { from, key: key_of_line(line), page: at.page as u32 + 1, blank, on: line.on };
            out.lines.entry((element, place.steps)).or_default().push(one);
        }
        for lines in out.lines.values_mut() {
            lines.sort_by_key(|line| line.key);
            // What is printed again, as the head of a table, is counted where it stands first.
            lines.dedup_by_key(|line| line.key);
        }
        out
    }
}

impl OnPages for Fell<'_> {
    fn boxed(&self, element: Option<&str>) -> Option<usize> {
        self.boxed.get(element?).copied()
    }

    fn lines(&self, element: Option<&str>, steps: &[Step]) -> Vec<LineOnPage> {
        self.lines.get(&(element, steps.to_vec())).cloned().unwrap_or_default()
    }

    fn made(&self, element: Option<&str>) -> Vec<Vec<Step>> {
        self.made.get(&element).cloned().unwrap_or_default()
    }

    fn notes(&self, element: Option<&str>) -> Vec<Stood> {
        self.notes.get(&element).cloned().unwrap_or_default()
    }
}

/// The numbers of a document whose pages are made, with what only these know.
pub(super) fn counted(flow: &Flow, pages: &[Page]) -> Arc<Numbered> {
    let numbered = &flow.read.numbered;
    if !numbered.is_of_pages() {
        return numbered.clone();
    }
    Arc::new(numbered.on_pages(&Fell::of(flow, pages), &flow.read.own))
}

impl Ready {
    /// There is nothing to read in a stretch of it: spaces, what the program put in, and numbers.
    fn is_blank(&self, range: std::ops::Range<usize>) -> bool {
        let is_number = |at: usize| self.numbers.iter().any(|number| number.range.contains(&at));
        let is_read = |(at, c): (usize, char)| {
            let at = range.start + at;
            !c.is_whitespace() && !is_number(at) && self.came(at..at + c.len_utf8()).2 != Came::Nothing
        };
        !self.text[range.clone()].char_indices().any(is_read)
    }
}
