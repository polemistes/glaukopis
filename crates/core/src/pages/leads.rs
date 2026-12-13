//! Where everything stands that words lead to, and the numbers of pages that
//! are to stand in the text.
//!
//! Neither is known before all pages are made, and neither has any part in
//! how they are made. A number of a page has its noughts in the lines
//! ([`Field`]), and is put in their place as a line is drawn, or its map
//! asked for: what the number is wider than its noughts, or narrower, the
//! spaces of the line take up, or what fills its tab. So of a document that is
//! changed no page is made again for its numbers; one that comes to say
//! another is seen to be another by its stamp.
//!
//! An element stands where its name does, or else the first of what is
//! printed of it; one with nothing printed of itself where what is under it
//! begins. What is printed nowhere has no page.
//!
//! [`Field`]: super::ready::Field

use std::cell::OnceCell;
use std::collections::HashMap;
use std::ops::Range;

use super::blocks::is_hung;
use super::flow::{Flow, Of, Stands};
use super::lines::{Line, Measured};
use super::map::{self, At, Spot};
use super::paging::Page;
use super::reading::{Item, Place, Step, What};
use super::ready::{Came, Ready, To};

/// What stands where the number of a page is to be that nothing is printed on.
pub const NOWHERE: &str = "?";

/// What has an id in the document.
#[derive(Debug, Clone, Copy)]
enum Named {
    Element(usize),
    /// A thing of the row, or one of those that stand beside each other there.
    Item(usize, Option<usize>),
}

/// Where everything stands on the pages.
pub(super) struct Where<'a> {
    pub flow: &'a Flow,
    pub pages: &'a [Page],
    /// Of every thing in the row, and of every note, the first that is seen of it.
    items: Vec<Option<At<'a>>>,
    notes: Vec<Option<At<'a>>>,
    ids: OnceCell<HashMap<&'a str, Named>>,
    calls: OnceCell<HashMap<usize, Called<'a>>>,
}

/// Where a note is called: the text that calls it, how far into that, and the line it is on.
struct Called<'a> {
    by: Of,
    letter: usize,
    line: Option<At<'a>>,
}

impl<'a> Where<'a> {
    pub fn of(flow: &'a Flow, pages: &'a [Page]) -> Where<'a> {
        let mut items = vec![None; flow.read.items.len()];
        let mut notes = vec![None; flow.read.notes.len()];
        for at in map::all_put(pages).filter(|at| is_seen(&at.put.what)) {
            let there = match flow.note(at.put.of) {
                Some(note) => &mut notes[note],
                None => &mut items[at.put.of.item()],
            };
            there.get_or_insert(at);
        }
        Where { flow, pages, items, notes, ids: OnceCell::new(), calls: OnceCell::new() }
    }

    /// The first that is seen of what words lead to; none of an address, and
    /// none of what is printed nowhere.
    pub fn find(&self, to: &To) -> Option<At<'a>> {
        match to {
            To::Address(_) => None,
            To::Thing(id) => match self.named(id)? {
                Named::Element(n) => self.element(n),
                Named::Item(item, nth) => self.item(item, nth),
            },
            To::Element(n) => self.element(*n),
            To::Note(n) => match self.flow.read.notes.get(*n)?.at_end {
                Some(item) => self.item(item, None),
                None => self.notes[*n],
            },
            To::Call(n) => self.calls().get(n)?.line,
            To::Work(element, key) => self.item(*self.flow.read.works.get(&(*element, key.clone()))?, None),
        }
    }

    /// On which page something stands, by its place among them. An element
    /// with nothing on its pages is on the first that it has of its own.
    pub fn page(&self, to: &To) -> Option<usize> {
        self.find(to).map(|at| at.page).or_else(|| {
            let element = match to {
                To::Element(n) => *n,
                To::Thing(id) => match self.named(id)? {
                    Named::Element(n) => n,
                    Named::Item(..) => return None,
                },
                _ => return None,
            };
            self.pages.iter().position(|page| page.opens && page.on == Some(element))
        })
    }

    /// Where something is written, and where it stands, with the letter there that is meant.
    pub fn written(&self, to: &To) -> Option<(Spot, At<'a>, Option<u32>)> {
        let at = self.find(to)?;
        let read = &self.flow.read;
        let of = at.put.of;
        // A citation that the style made a note of is written where it stands in the text.
        let spot_of = |of: Of, at: u32| {
            let source = map::source_of(self.flow, of)?;
            Some(Spot { place: source.place, at: source.made.unwrap_or(at) })
        };
        let of_element = |n: usize| Place { element: read.elements[n].id.clone(), steps: vec![Step::Name] };
        let start = |place: Place| Some(Spot { place, at: 0 });
        let spot = match to {
            To::Address(_) => None,
            To::Element(n) => start(of_element(*n)),
            To::Thing(id) => match self.named(id)? {
                Named::Element(n) => start(of_element(n)),
                Named::Item(item, None) => start(read.items[item].place.clone()),
                Named::Item(item, Some(nth)) => {
                    start(self.flow.shown(Of::Picture { item, nth }).unwrap_or(&read.items[item]).place.clone())
                }
            },
            To::Note(_) => spot_of(of, 0),
            To::Call(n) => {
                let call = self.calls().get(n)?;
                let source = map::as_read(self.flow, call.by)?.ready.source(call.letter);
                return Some((spot_of(call.by, source)?, at, Some(source)));
            }
            To::Work(..) => start(read.items[of.item()].place.clone()),
        };
        Some((spot?, at, None))
    }

    fn item(&self, item: usize, nth: Option<usize>) -> Option<At<'a>> {
        let first = (*self.items.get(item)?)?;
        let Some(nth) = nth else { return Some(first) };
        // Those beside each other stand in one box.
        let of = Of::Picture { item, nth };
        first.piece.filled.things.iter().find(|put| put.of == of).map(|put| At { put, ..first })
    }

    fn element(&self, n: usize) -> Option<At<'a>> {
        let read = &self.flow.read;
        let own = read.elements.get(n)?.items.clone();
        let name = own.clone().find(|&item| read.items[item].place.steps == [Step::Name]);
        // What was put off, or is carried by a box, may stand after what was written after it.
        let first = |of: Range<usize>| {
            let all = of.filter_map(|item| Some((item, self.items[item]?)));
            all.min_by_key(|(item, at)| (at.page, *item)).map(|(_, at)| at)
        };
        name.and_then(|item| self.items[item]).or_else(|| first(own)).or_else(|| first(self.flow.rows.under(n)))
    }

    fn named(&self, id: &str) -> Option<Named> {
        let ids = self.ids.get_or_init(|| {
            let mut out = HashMap::new();
            let read = &self.flow.read;
            for (n, element) in read.elements.iter().enumerate() {
                if let Some(id) = element.id.as_deref() {
                    out.entry(id).or_insert(Named::Element(n));
                }
            }
            for (n, item) in read.items.iter().enumerate() {
                if let What::Row(all) = &item.what {
                    for (nth, one) in all.iter().filter(|one| is_hung(&one.what)).enumerate() {
                        ids_in(one, &mut |id| _ = out.entry(id).or_insert(Named::Item(n, Some(nth))));
                    }
                }
                ids_in(item, &mut |id| _ = out.entry(id).or_insert(Named::Item(n, None)));
            }
            out
        });
        ids.get(id).copied()
    }

    fn calls(&self) -> &HashMap<usize, Called<'a>> {
        self.calls.get_or_init(|| {
            let mut out: HashMap<usize, Called> = HashMap::new();
            let mut callers: HashMap<Of, Vec<(usize, usize)>> = HashMap::new();
            for of in (0..self.flow.read.items.len()).flat_map(|item| map::texts_of(self.flow, item)) {
                let Some(text) = map::as_read(self.flow, of).filter(|text| !text.ready.notes.is_empty()) else {
                    continue;
                };
                for &(note, at) in &text.ready.notes {
                    // Those of a note at the end are come to where that is called, and where it stands.
                    if out.contains_key(&note) {
                        continue;
                    }
                    out.insert(note, Called { by: of, letter: at, line: None });
                    callers.entry(of).or_default().push((note, at));
                }
            }
            for at in map::all_put(self.pages) {
                let Stands::Line(line) = &at.put.what else { continue };
                for (note, letter) in callers.get(&at.put.of).into_iter().flatten() {
                    // What is called by the large letters that a paragraph begins with is in none of its lines.
                    if *letter < line.next
                        && let Some(call) = out.get_mut(note)
                    {
                        call.line.get_or_insert(at);
                    }
                }
            }
            out
        })
    }
}

/// Something is seen of a thing, and not only what is about it.
fn is_seen(what: &Stands) -> bool {
    matches!(what, Stands::Line(_) | Stands::Picture { .. } | Stands::Table { .. } | Stands::Whole { .. })
}

/// Shows the ids of a thing and of all that stands in it.
fn ids_in<'a>(item: &'a Item, show: &mut dyn FnMut(&'a str)) {
    match &item.what {
        What::Formula(of) => show(&of.id),
        What::Picture(of) => show(&of.id),
        What::Row(all) => all.iter().for_each(|item| ids_in(item, show)),
        What::Table(of) => {
            show(&of.id);
            of.rows.iter().flatten().flat_map(|cell| &cell.items).for_each(|item| ids_in(item, show));
        }
        _ => {}
    }
}

// ---------------------------------------------------------------------------
// The numbers of pages
// ---------------------------------------------------------------------------

/// What the numbers of pages in a text are, by what each is the page of.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Numbers {
    said: HashMap<To, String>,
    /// How many of them are of what is printed nowhere.
    pub astray: usize,
}

impl Numbers {
    /// Those of a document, where `label` says how a page is numbered.
    pub fn of<'l>(flow: &Flow, pages: &[Page], label: impl Fn(usize) -> &'l str) -> Numbers {
        let mut asked: Vec<&To> = Vec::new();
        flow.read.each_text(&mut |_, text| asked.extend(text.ready.fields.iter().map(|field| &field.of)));
        if asked.is_empty() {
            return Numbers::default();
        }
        let stands = Where::of(flow, pages);
        let mut out = Numbers::default();
        for to in asked {
            let known = out.said.contains_key(to);
            if known && out.said[to] != NOWHERE {
                continue;
            }
            let page = if known { None } else { stands.page(to) };
            out.astray += usize::from(page.is_none());
            if !known {
                out.said.insert(to.clone(), page.map_or(NOWHERE, &label).to_owned());
            }
        }
        out
    }

    /// How many things there are whose pages are said.
    #[cfg(test)]
    pub fn count(&self) -> usize {
        self.said.len()
    }

    /// The number of the page that something is on, as that page has it.
    pub fn say(&self, to: &To) -> &str {
        self.said.get(to).map_or(NOWHERE, String::as_str)
    }

    /// The numbers that stand in a line of something, in their order: nothing of one that has none.
    pub(super) fn in_line<'a>(
        &'a self,
        flow: &'a Flow,
        of: Of,
        line: &Line,
    ) -> impl Iterator<Item = &'a str> + use<'a> {
        // What was measured has the places of all its numbers too, and is there at once.
        let has = flow.text(of).is_some_and(|text| !text.ready.fields.is_empty());
        let read = has.then(|| map::as_read(flow, of)).flatten();
        let (from, to) = (line.start, line.end);
        let fields = read.into_iter().flat_map(|text| &text.ready.fields);
        fields.filter(move |f| from <= f.range.start && f.range.end <= to).map(|field| self.say(&field.of))
    }

    /// A line with its numbers in it: the paragraph as it was read, so that
    /// its letters lead back, with no more of it measured than that line.
    /// Nothing of a line that has none.
    pub(super) fn put_in(&self, flow: &Flow, of: Of, line: &Line) -> Option<(Measured, Line)> {
        self.in_line(flow, of, line).next()?;
        let read = &map::as_read(flow, of)?.ready;
        let (ready, end) = read.with_numbers(&(line.start..line.end), |to| self.say(to));
        let line = Line { end, next: end + line.next - line.end, ..*line };
        Some((Measured::of_line(ready, &line), line))
    }
}

// ---------------------------------------------------------------------------
// What a letter leads to
// ---------------------------------------------------------------------------

/// Where the letters lead that came from a place in the writer's text, up to
/// another where one is given. Of a place with nothing in it, or that no
/// letter came from, it is asked of what the program put in there, as the sign
/// before a note.
pub(super) fn lead_of(ready: &Ready, from: u32, to: Option<u32>) -> Option<&To> {
    let upto = to.unwrap_or(from + 1);
    let mut given = None;
    let mut written = false;
    for (at, c) in ready.text.char_indices() {
        let (first, last, came) = ready.came(at..at + c.len_utf8());
        let is_given = came == Came::Nothing;
        if if is_given { first != from } else { last <= from || upto <= first } {
            continue;
        }
        written |= !is_given;
        let Some((_, to)) = ready.links.iter().find(|(range, _)| range.contains(&at)) else { continue };
        if !is_given {
            return Some(to);
        }
        given = given.or(Some(to));
    }
    given.filter(|_| !written)
}
