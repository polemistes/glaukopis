//! The paragraphs that are kept with an image, a table or an equation, and go
//! along with it wherever it stands: a caption, a line with the source.
//!
//! What holds them there is that a kind of paragraph can keep with what is
//! before it or with what comes next (`withBefore`, `withNext`). Right after
//! the thing those go along that keep with what is before them, right before
//! it those that keep with what comes next; only paragraphs of the same text,
//! and never the name of an element.
//!
//! They stand with it, as wide as it is, and are no things of the row
//! themselves ([`Item::kept`]). One before a thing in line with the text, that
//! is no caption, is a paragraph like any other there, as a heading of the
//! writer's own over an image: that it keeps with it is all there is to that.
//!
//! Where several things stand beside each other, all paragraphs among them are
//! of one of them: of the one before, and of the next where they keep with
//! what comes next.

use super::adjusting::On;
use super::cells::TABLE;
use super::fields::is_draft;
use super::reading::{Item, Place, Reader, Set, Stands, Step};
use super::shapes::Around;
use super::standing::FIGURE;
use glaukopis_document::kinds;
use glaukopis_document::{Block, Shown, Side};

/// The style of captions, on which all that are one are based.
const CAPTION: &str = "caption";

/// The numbers of the lines of each paragraph of a text, and the side they stand on.
pub(super) type LineNumbers = [(Vec<Option<Shown>>, Side)];

/// Which paragraphs of a text go along with which thing in it.
#[derive(Debug, Default)]
pub(super) struct Kept {
    /// By the number of the thing: from the first of those before it, up to the place after the last of those after it.
    with: Vec<(usize, usize, usize)>,
}

impl Kept {
    /// Those that go along with a thing, by their numbers: those before it, and those after it.
    pub fn of(&self, thing: usize) -> (std::ops::Range<usize>, std::ops::Range<usize>) {
        let found = self.with.iter().find(|(of, ..)| *of == thing);
        found.map_or((thing..thing, thing + 1..thing + 1), |&(of, from, to)| (from..of, of + 1..to))
    }

    /// A paragraph goes along with a thing.
    pub fn has(&self, n: usize) -> bool {
        self.with.iter().any(|&(of, from, to)| n != of && (from..to).contains(&n))
    }
}

/// What paragraphs can go along with.
fn is_thing(block: &Block) -> bool {
    match block {
        Block::Figure { .. } | Block::Table(_) | Block::Row { .. } => true,
        Block::Equation { tex, .. } => !tex.trim().is_empty(),
        Block::Paragraph { .. } | Block::Break { .. } | Block::Parallel { .. } => false,
    }
}

/// The id by which a box names what can have one of its own.
pub(super) fn id_of(block: &Block) -> Option<&str> {
    match block {
        Block::Figure { id, .. } | Block::Equation { id, .. } => Some(id),
        Block::Table(table) => Some(&table.id),
        _ => None,
    }
}

impl Reader<'_> {
    /// The paragraphs that keep with a thing: right after it those that keep with what is before them, right before it
    /// those that keep with what comes next. From the first of them, or the thing itself, up to the place after the last.
    pub(super) fn keeping_with(&mut self, list: &[Block], i: usize, within: &Place) -> (usize, usize) {
        let mut to = i + 1;
        while to < list.len() && self.keeps(&list[to], &within.to(Step::Block(to as u32)), false) {
            to += 1;
        }
        let mut from = i;
        while from > 0 && self.keeps(&list[from - 1], &within.to(Step::Block(from as u32 - 1)), true) {
            from -= 1;
        }
        (from, to)
    }

    /// The things that stand beside each other in a row, by their numbers there, each with those that are of it: from the
    /// first of them, or the thing itself, up to the place after the last.
    pub(super) fn beside_in_row(&mut self, list: &[Block], within: &Place) -> Vec<(usize, usize, usize)> {
        let things: Vec<usize> = (0..list.len()).filter(|&i| is_thing(&list[i])).collect();
        let mut from = 0;
        let mut out = Vec::new();
        for (k, &i) in things.iter().enumerate() {
            let mut to = things.get(k + 1).copied().unwrap_or(list.len());
            while k + 1 < things.len()
                && to > i + 1
                && self.keeps(&list[to - 1], &within.to(Step::Of(to as u32 - 1)), true)
            {
                to -= 1;
            }
            out.push((i, from, to));
            from = to;
        }
        out
    }

    /// A paragraph keeps with what comes next, or with what is before it. A note to oneself stands between no two.
    fn keeps(&mut self, block: &Block, place: &Place, next: bool) -> bool {
        let Block::Paragraph { name, indent, .. } = block else { return false };
        if is_draft(name, &self.doc.kinds) {
            return true;
        }
        let stands = Stands { depth: *indent + 1, ..Stands::of(kinds::renamed(name)) };
        let mut under = self.under(stands);
        let by_hand = self.adjusting.whole(On::Paragraph, place);
        if !by_hand.is_empty() {
            under = self.laid(&under, &by_hand);
        }
        if next { under.look.with_next } else { under.look.with_before }
    }

    /// Which paragraphs of a text go along with what. In a cell of a table they do with an image, and with what has a box
    /// of its own.
    pub(super) fn all_kept(&mut self, list: &[Block], within: &Place) -> Kept {
        let mut out = Kept::default();
        let mut taken = 0;
        for i in (0..list.len()).filter(|&i| is_thing(&list[i])) {
            let is_image = matches!(list[i], Block::Figure { .. });
            if within.is_in_cell() && !is_image && !id_of(&list[i]).is_some_and(|id| self.is_boxed(id)) {
                continue;
            }
            let (from, to) = self.keeping_with(list, i, within);
            let from = from.max(taken);
            // In line with the text, one before it goes along only where it is a caption, and all between them are.
            let from = match self.stands_in_line(&list[i], &within.to(Step::Block(i as u32))) {
                true => (from..i).rev().take_while(|&k| self.is_caption(&list[k])).last().unwrap_or(i),
                false => from,
            };
            if from < i || to > i + 1 {
                out.with.push((i, from, to));
            }
            taken = to;
        }
        out
    }

    /// A thing stands in line with the text, which goes on under it, and in no box of its own.
    fn stands_in_line(&mut self, block: &Block, place: &Place) -> bool {
        if id_of(block).is_some_and(|id| self.is_boxed(id)) {
            return false;
        }
        let (style, align, wrap) = match block {
            // In a cell no text goes round it.
            Block::Figure { .. } if place.is_in_cell() => return true,
            Block::Figure { align, wrap, .. } => (FIGURE, *align, *wrap),
            Block::Table(table) => (TABLE, table.align, table.wrap),
            _ => return true,
        };
        let on = if style == TABLE { On::Table } else { On::Picture };
        let by_hand = self.adjusting.whole(on, place);
        self.standing(style, (align, wrap, &mut None), &by_hand).1.around == Around::None
    }

    /// A paragraph is a caption: of that style, or one that is based on it.
    fn is_caption(&self, block: &Block) -> bool {
        let Block::Paragraph { name, .. } = block else { return false };
        let own = &self.doc.kinds;
        is_draft(name, own) || self.design.chain(kinds::renamed(name), own).iter().any(|style| style == CAPTION)
    }

    /// The style of what goes along after an equation, where the design has one for that: the number of an equation is a
    /// caption, and is as large as the text all the same (`caption-after-equation`).
    fn after_equation(&self, block: &Block) -> Option<String> {
        let Block::Paragraph { name, .. } = block else { return None };
        let own = format!("{}-after-equation", kinds::renamed(name));
        self.design.styles.contains_key(&own).then_some(own)
    }

    /// Reads the paragraphs that go along with a thing, each as any other; `step` is that from what holds them to each.
    pub(super) fn read_kept(
        &mut self,
        list: &[Block],
        which: std::ops::Range<usize>,
        (within, step): (&Place, fn(u32) -> Step),
        shown: &LineNumbers,
    ) -> Vec<Item> {
        // What goes along after an equation begins right after it.
        let equation = which.start > 0 && matches!(list[which.start - 1], Block::Equation { .. });
        let read = |n: usize| {
            let place = within.to(step(n as u32));
            let style = equation.then(|| self.after_equation(&list[n])).flatten();
            self.one_paragraph(&list[n], place, &shown[n], Set::default(), (style, String::new()))
        };
        which.filter_map(read).collect()
    }
}
