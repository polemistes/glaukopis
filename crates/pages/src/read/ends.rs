//! The notes that stand at the end: of the document, or of each of its
//! divisions, as the design says (`ends` of [`Notes`]).
//!
//! They are paragraphs in the row as any others, with the words over them,
//! and where notes of more than one counting stand together, as those of all
//! chapters do at the end of a book, the name of the element where each was
//! counted anew over its own. So they go through columns, boxes and pages as
//! the text does, and the pages know nothing of them. What is printed of them
//! keeps its place in the note that the writer wrote; what stands over them
//! the program made.
//!
//! They come after the last of what they are the notes of, but before what
//! closes it and calls none of them: what the program makes, as a
//! bibliography, and the parts that stand at the back, as an index.
//!
//! [`Notes`]: super::design::Notes

use std::sync::Arc;

use super::carried::{AsDeep, Pages, Settled};
use super::counting::{Sign, Written};
use super::design::Design;
use super::fields::walk_printed;
use super::made::text_of;
use super::order::Stretch;
use super::own;
use super::reading::{Element, Here, Item, Place, Reader, Stands, Step, Text, What};
use super::ready::Ready;
use super::settings::Begins;
use glaukopis_document::parts::{Place as Where, place_of};
use glaukopis_document::{Inline, NotePlace};

/// The style of the words over them, and of the names within them.
const TITLE: &str = "notes-title";
const NAME: &str = "notes-name";
/// What they are called as a part, by which the design gives them pages and a contents its style for them.
pub(super) const NOTES: &str = "notes";

/// Where some of the notes stand.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct End {
    /// The element they come before, by its number in the row; past the last where they end the document.
    pub at: usize,
    /// The element that they are the notes of, with what is in it; none where
    /// they are those of the document, or of what stands before the first such.
    pub of: Option<usize>,
    /// That is a text of its own.
    pub own: bool,
}

/// A note that is to stand at the end, and which element it was counted from 1 in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) struct Ending {
    pub note: usize,
    pub counted: Option<usize>,
}

/// Where the notes stand, in the order of the row: `calls` says whether an
/// element calls any of them.
pub(super) fn ends(
    row: &[Stretch],
    settled: &[Settled],
    design: &Design,
    calls: &dyn Fn(&Stretch) -> bool,
) -> Vec<End> {
    let mut deep = AsDeep::of(&design.notes.ends, design);
    let begins = |(n, stretch): (usize, &Stretch)| deep.at(stretch, settled[n].over).then_some(n);
    let mut heads: Vec<Option<usize>> = row.iter().enumerate().filter_map(begins).map(Some).collect();
    if heads.first() != Some(&Some(0)) {
        heads.insert(0, None);
    }
    let end = |(k, of): (usize, &Option<usize>)| {
        let from = of.unwrap_or(0);
        let mut at = heads.get(k + 1).copied().flatten().unwrap_or(row.len());
        // What closes it, one after another from the last on, each with all that stands under it.
        while at > from + usize::from(of.is_some()) {
            let over = |n: &usize| settled[*n].over.filter(|over| *over >= from && Some(*over) != *of);
            let last = std::iter::successors(Some(at - 1), over).last().unwrap_or(at - 1);
            let is_back = row[last].makes || row[last].as_.is_some_and(|part| place_of(part) == Where::Back);
            if !is_back || Some(last) == *of || row[last..at].iter().any(calls) {
                break;
            }
            at = last;
        }
        End { at, of: *of, own: false }
    };
    heads.iter().enumerate().map(end).collect()
}

impl Reader<'_> {
    /// Where the notes at the end of the document or of its divisions stand.
    /// Each with the element its notes will be, by its number among all, where any are called before it: so a
    /// contents, made before they are, can list them.
    pub(super) fn ends(&self) -> Vec<(End, Option<usize>)> {
        let calls_with = |stretch: &Stretch, usual: NotePlace| {
            let mut found = false;
            let mut look = |line: &[Inline]| found |= line.iter().any(|inline| self.calls_at_end(inline, usual));
            stretch.heading.into_iter().for_each(&mut look);
            walk_printed(stretch.blocks, self.own, &mut |_| {}, &mut look);
            found
        };
        let calls = |stretch: &Stretch| calls_with(stretch, self.whole.notes.at);
        // What only boxes show comes after all of the document; and every text of its own has its notes at its end.
        let upto = self.row.iter().position(|stretch| stretch.apart).unwrap_or(self.row.len());
        let mut all = ends(&self.row[..upto], &self.settled, self.whole, &calls);
        let own = (0..self.row.len()).filter(|&n| self.settled[n].text == Some(n));
        all.extend(own.map(|n| End { at: own::reach(self.row, n).end, of: Some(n), own: true }));
        // Of several that end together the innermost first, and that of the document last.
        all.sort_by_key(|end| (end.at, !end.own, end.of.map(|of| self.row.len() - of)));
        let (mut from, mut made) = (0, self.row.len());
        let mut out = Vec::with_capacity(all.len());
        for end in all {
            // The notes called since the last end stand at this one, but for those of a text of its own.
            let (since, text) = if end.own { (end.of.unwrap_or(0), end.of) } else { (from.min(end.at), None) };
            let usual = self.of_text_at(since.min(self.row.len().saturating_sub(1))).notes.at;
            let called = (since..end.at).any(|n| self.settled[n].text == text && calls_with(&self.row[n], usual));
            if !end.own {
                from = from.max(end.at);
            }
            out.push((end, called.then(|| (made, made += 1).0)));
        }
        out
    }

    /// Some words call a note that stands at the end: one that was written there, or one in it, or what the
    /// reference style made of a citation.
    fn calls_at_end(&self, inline: &Inline, usual: NotePlace) -> bool {
        match inline {
            Inline::Footnote { content, place } => {
                !content.is_empty() && place.unwrap_or(usual) == NotePlace::End
                    || content.iter().any(|inline| self.calls_at_end(inline, usual))
            }
            Inline::Citation { .. } if usual == NotePlace::End => {
                self.asked.citation(inline).is_some_and(|made| made.iter().any(|of| of["t"] == "Note"))
            }
            _ => false,
        }
    }

    /// Whether what stands at the end of what an element is in stands in the
    /// box that this carries, and not in the running text.
    pub(super) fn ends_in_box(&self, of: Option<usize>, element: usize) -> bool {
        let within = |n: usize| self.settled.get(n).and_then(|of| of.within);
        of.and_then(within).is_some_and(|by| within(element) == Some(by))
    }

    /// Puts into the row the notes that are to stand here, with what stands
    /// over them; nothing where there are none. They are an element of their
    /// own, by its number among all, under that which they are the notes of.
    pub(super) fn end(&mut self, end: &End, element: usize) -> Option<Element> {
        let made = self.end_of(end, element);
        // What the text stands in goes on as it was.
        if end.own {
            self.leave();
        }
        made
    }

    fn end_of(&mut self, end: &End, element: usize) -> Option<Element> {
        let mut notes = std::mem::take(&mut self.ending);
        notes.retain(|of| self.out.notes[of.note].text.is_some());
        if notes.is_empty() {
            return None;
        }
        // Where what they end is in a box, they go on in that.
        let there = (self.box_, self.lane);
        let of = end.of.and_then(|n| self.settled.get(n));
        self.go_home(of.and_then(|of| of.within), of.and_then(|of| of.on));
        match end.of {
            Some(n) => self.hold(n),
            None => self.hold_whole(),
        }
        let from = self.out.items.len();
        self.element = element;
        let over = end.of.map(|n| &self.out.elements[n]);
        let place = Place { element: over.and_then(|over| over.id.clone()), steps: Vec::new() };
        let (level, depth) = over.map_or((1, 1), |over| (over.level.max(1) + 1, over.depth + 1));
        let mut on = over.and_then(|over| over.on);
        // They have pages of their own where the design says which, as a part named `notes`.
        let whole = self.whole;
        let used = whole.use_of(None, [NOTES], None).filter(|_| !end.own);
        let pages = used.map(|used| {
            let begins = used.begins.unwrap_or_default().max(Begins::Page);
            let item = self.item(place.clone(), "opening".into(), What::Opening(begins));
            self.out.items.push(item);
            on = Some(element);
            Arc::new(Pages::of(whole, 0, Some(&used)))
        });
        let words = Sign::words(&self.whole.notes.title, self.language);
        // One that is as the name of a level has the size of that, and is not made larger for how deep it stands besides.
        let as_name = self.design.chain(TITLE, self.own).iter().any(|style| style.starts_with("heading-"));
        let deep = if as_name { 0 } else { u32::from(level.min(9)) };
        let mut made = 0;
        if !words.trim().is_empty() {
            let title = [Inline::Text { text: words.clone(), marks: Default::default() }];
            made += self.over_notes(place.to(Step::Made(made)), TITLE, &title, None, deep);
        }
        let several = notes.iter().any(|of| of.counted != notes[0].counted);
        let mut counted = None;
        for Ending { note, counted: of } in notes {
            if several && let Some(n) = of.filter(|_| of != counted) {
                counted = of;
                let number = self.headings[n].clone();
                let name = self.row[n].name.unwrap_or_default();
                made += self.over_notes(place.to(Step::Made(made)), NAME, name, number.as_ref(), 0);
            }
            let there = &mut self.out.notes[note];
            let Some(text) = there.text.take() else { continue };
            there.at_end = Some(self.out.items.len());
            let (place, style) = (there.place.clone(), there.style.to_owned());
            let item = self.item(place, style, What::Text(text));
            self.out.items.push(Item { note: Some(note), ..item });
        }
        (self.box_, self.lane) = there;
        let items = from..self.out.items.len();
        let name = words.trim().to_owned();
        Some(Element {
            id: place.element,
            name,
            level,
            depth,
            items,
            over: end.of,
            on,
            pages,
            notes: true,
            ..Element::default()
        })
    }

    /// Puts in what stands over some notes. Says how many paragraphs that came to.
    fn over_notes(&mut self, place: Place, style: &str, words: &[Inline], sign: Option<&Written>, depth: u32) -> u32 {
        let mut stands = Stands::of(style);
        stands.depth = depth;
        let under = self.under(stands);
        let mut ready = Ready::new(under.look.clone());
        let apart = sign.and_then(|sign| self.signed(&mut ready, (&under, None), style, sign, !words.is_empty()));
        self.name(&mut ready, &under, words, &mut Here::made(&place));
        if ready.text.trim().is_empty() && apart.is_none() {
            return 0;
        }
        let text = Text { sign: apart, ..text_of(ready) };
        let at_depth = self.design.at_depth(style, depth);
        let item = self.item(place, style.to_owned(), What::Text(text));
        self.out.items.push(Item { style: at_depth, opens: true, ..item });
        1
    }
}
