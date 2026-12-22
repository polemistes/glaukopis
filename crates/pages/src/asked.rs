//! What must be asked of another program before a document is read into
//! paragraphs, and what was answered: what the reference style makes of its
//! citations, with the works each bibliography lists, and its formulas as
//! Typst writes them.
//!
//! The engine asks nobody itself. Whoever has a document read asks for its
//! [`Questions`], and hands over the [`Answers`]; where there is neither a
//! citation nor a formula, there is nothing to ask.
//!
//! Citations are worked out for each bibliography by themselves, which are
//! those under the element that it stands under and under no other
//! bibliography further in: so their numbers, their *ibid.* and the letters
//! after a year begin anew there. One further out lists what
//! is cited under those within it too, without working those citations out.

use std::collections::{HashMap, HashSet};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::design::Design;
use super::made::Details;
use super::order::{Stretch, in_order};
use glaukopis_document::breaks;
use glaukopis_document::kinds;
use glaukopis_document::parts::GeneratedPart;
use glaukopis_document::{Block, Document, Inline, walk};

/// What must be asked before a document is read.
#[derive(Debug, Default)]
pub struct Questions<'a> {
    /// The formulas, each by whether it stands on a line of its own and how it is written, each once.
    pub formulas: Vec<(bool, String)>,
    /// The parts of those that may break, which are set each by itself: what keeps one of them from being read is
    /// nothing to say to the writer, as the formula is then set whole.
    pub parts: Vec<(bool, String)>,
    /// The citations, by the bibliographies that they belong to. What none is over stands first.
    pub ranges: Vec<Range<'a>>,
}

/// The citations that are worked out by themselves, and who lists them.
#[derive(Debug, Default)]
pub struct Range<'a> {
    /// The bibliographies there, by the numbers of their elements: each has the same works.
    pub lists: Vec<usize>,
    /// The citations and the notes, in their order. What a style writes of a work depends
    /// on what was cited before it, on whether that was in the same note, and on
    /// whether words of the note stand before it. Notes that cite nothing are
    /// among them, since they are counted too.
    pub lines: Vec<&'a Inline>,
    /// The works that are listed too, by their ids, as they are cited under a bibliography further in.
    pub also: Vec<&'a str>,
}

/// A work as a bibliography has it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Work {
    pub key: Arc<str>,
    /// What the style writes of it, in Pandoc's tree.
    pub words: Vec<Value>,
}

/// A formula as Typst writes it, and what kept it from being read, where
/// something did.
pub type Turned = (String, Option<String>);

/// What was answered.
#[derive(Debug, Default, PartialEq)]
pub struct Answers {
    /// What the style wrote of a citation, by where the citation stands in
    /// memory, and the bibliography that has its works, by the number of its element.
    citations: HashMap<*const Inline, (Value, Option<usize>)>,
    /// What each bibliography has, by the number of its element.
    lists: HashMap<usize, Arc<[Work]>>,
    /// The formulas that were asked for.
    formulas: HashMap<(bool, String), Turned>,
    /// The works cited that nothing is known of.
    pub missing: Vec<String>,
    /// What there is to say of it to the writer.
    pub said: Vec<String>,
}

impl Answers {
    /// The answers to the formulas, and what there is to say of them to the writer.
    pub fn of(said: Vec<String>, formulas: HashMap<(bool, String), Turned>) -> Answers {
        Answers { said, formulas, ..Answers::default() }
    }

    /// Takes in what the reference style wrote of a citation, in Pandoc's tree, and the bibliography that lists its
    /// works. It is of the citation where that stands: the document is to be read as it was asked of.
    pub fn cites(&mut self, citation: &Inline, made: Value, listed: Option<usize>) {
        self.citations.insert(std::ptr::from_ref(citation), (made, listed));
    }

    /// Takes in the works of the bibliography which an element is, in their order.
    pub fn lists(&mut self, element: usize, works: Arc<[Work]>) {
        self.lists.insert(element, works);
    }

    /// What the reference style wrote of a citation, in Pandoc's tree: words,
    /// or a note. Nothing for one whose works are not found.
    pub fn citation(&self, citation: &Inline) -> Option<&[Value]> {
        self.citations.get(&std::ptr::from_ref(citation))?.0.as_array().map(Vec::as_slice)
    }

    /// The bibliography that the works of a citation are listed in, by the number of its element.
    pub(super) fn listed(&self, citation: &Inline) -> Option<usize> {
        self.citations.get(&std::ptr::from_ref(citation))?.1
    }

    /// The works that the bibliography which an element is has, in their order.
    pub fn works(&self, element: usize) -> &[Work] {
        self.lists.get(&element).map_or(&[], |works| works)
    }

    /// What was answered to a formula that was asked for, as it was asked.
    pub fn turned(&self, asked: &(bool, String)) -> Option<&Turned> {
        self.formulas.get(asked)
    }

    /// A formula as Typst writes it; nothing where it could not be read.
    pub(super) fn formula(&self, display: bool, tex: &str) -> Option<&str> {
        let (typst, problem) = self.formulas.get(&(display, asked_as(tex)))?;
        problem.is_none().then_some(typst.as_str())
    }

    /// The parts of a formula between the places where the writer said that
    /// it may break, each as Typst writes it: nothing where it has no such
    /// places, or one of its parts could not be read by itself.
    pub(super) fn parts(&self, display: bool, tex: &str) -> Option<Vec<&str>> {
        let parts = breaks::parts(tex);
        if parts.len() < 2 {
            return None;
        }
        parts.into_iter().map(|part| self.formula(display, part)).collect()
    }
}

/// What is asked of a formula: what was written, without the places where it may break, which Pandoc does not read
/// everywhere and which the formula is set by apart.
fn asked_as(tex: &str) -> String {
    breaks::unmarked(tex).trim().to_owned()
}

/// Goes through what is printed of an element, every line of text and every
/// block, in the order it is read in.
fn through<'a>(s: &Stretch<'a>, doc: &Document, line: &mut dyn FnMut(&'a [Inline]), tex: &mut dyn FnMut(&str)) {
    if let Some(heading) = s.heading {
        line(heading);
    }
    // A note to oneself is in no document.
    let draft = std::cell::Cell::new(false);
    walk(
        s.blocks,
        &mut |block| {
            draft.set(matches!(block, Block::Paragraph { name, .. } if kinds::facts(name, &doc.kinds).base == "draft"));
            if let Block::Equation { tex: written, .. } = block {
                tex(written);
            }
        },
        &mut |content| {
            if !draft.get() {
                line(content);
            }
        },
    );
}

/// All that must be asked of a document before it is read.
pub fn questions<'a>(doc: &'a Document, design: &Design) -> Questions<'a> {
    let stretches = &in_order(doc, design);
    let mut wanted: Vec<(bool, String)> = Vec::new();
    let mut lines: Vec<Vec<&[Inline]>> = Vec::new();
    let mut display = Vec::new();
    fn inline(line: &[Inline], wanted: &mut Vec<(bool, String)>) {
        for i in line {
            match i {
                Inline::Math { tex } => wanted.push((false, tex.trim().to_owned())),
                Inline::Footnote { content, .. } => inline(content, wanted),
                _ => {}
            }
        }
    }
    for stretch in stretches {
        let mut here = Vec::new();
        through(stretch, doc, &mut |line| here.push(line), &mut |tex| display.push((true, tex.trim().to_owned())));
        here.iter().for_each(|line| inline(line, &mut wanted));
        // The title that a title page prints stands nowhere else.
        if stretch.makes {
            inline(Details::of(stretch, doc).title, &mut wanted);
        }
        lines.push(here);
    }
    wanted.extend(display);
    // Those that may break, as they were written; and all as they are asked for.
    let marked: Vec<(bool, String)> = wanted.iter().filter(|(_, tex)| tex.contains(breaks::MARK)).cloned().collect();
    wanted.iter_mut().for_each(|(_, tex)| *tex = asked_as(tex));
    wanted.retain(|(_, tex)| !tex.is_empty());
    let mut seen = HashSet::new();
    wanted.retain(|w| seen.insert(w.clone()));
    let parts = marked.iter().flat_map(|(display, tex)| {
        let parts = breaks::parts(tex);
        let parts = if parts.len() > 1 { parts } else { Vec::new() };
        parts.into_iter().map(|part| (*display, asked_as(part)))
    });
    let parts: Vec<(bool, String)> = parts.filter(|part| seen.insert(part.clone())).collect();
    Questions { formulas: wanted, parts, ranges: ranges(stretches, &lines) }
}

/// Each bibliography with what it is about, and the citations of each. What none is over stands first.
fn ranges<'a>(stretches: &[Stretch<'a>], lines: &[Vec<&'a [Inline]>]) -> Vec<Range<'a>> {
    let over = over(stretches);
    let about = |n: usize| std::iter::successors(Some(n), |&n| over[n]);
    // The element that each is cited in or under; none for the document.
    let mut of: Vec<Option<usize>> = vec![None];
    let mut out = vec![Range::default()];
    for (n, stretch) in stretches.iter().enumerate() {
        if GeneratedPart::of_kind(stretch.as_.unwrap_or_default()) != Some(GeneratedPart::Bibliography) {
            continue;
        }
        match of.iter().position(|of| *of == over[n]) {
            Some(at) => out[at].lists.push(n),
            None => {
                of.push(over[n]);
                out.push(Range { lists: vec![n], ..Range::default() });
            }
        }
    }
    for (n, lines) in lines.iter().enumerate() {
        // The nearest bibliography over it is the one they belong to.
        let range = about(n).find_map(|at| of.iter().position(|of| *of == Some(at))).unwrap_or(0);
        out[range].lines.extend(lines.iter().copied().flatten().filter(|inline| match inline {
            Inline::Citation { .. } => true,
            Inline::Footnote { content, .. } => !content.is_empty(),
            _ => false,
        }));
    }
    for n in 0..out.len() {
        if out[n].lists.is_empty() {
            continue;
        }
        let is_within =
            |m: usize| of[m] != of[n] && (of[n].is_none() || of[m].is_some_and(|m| about(m).any(|m| Some(m) == of[n])));
        let within: Vec<usize> = (0..out.len()).filter(|&m| is_within(m)).collect();
        out[n].also = within.iter().flat_map(|&m| out[m].lines.iter().copied()).flat_map(cited).collect();
    }
    out
}

/// The works that a citation or a note cites, by their ids.
fn cited(inline: &Inline) -> Vec<&str> {
    let mut out = Vec::new();
    for inline in citations(inline) {
        if let Inline::Citation { items, .. } = inline {
            out.extend(items.iter().map(|item| item.id.as_str()));
        }
    }
    out
}

/// The citations of one of the lines of a [`Range`]: itself, or those of the note.
pub fn citations(line: &Inline) -> impl Iterator<Item = &Inline> {
    let within = match line {
        Inline::Footnote { content, .. } => content,
        _ => std::slice::from_ref(line),
    };
    within.iter().filter(|inline| matches!(inline, Inline::Citation { .. }))
}

/// The element right over each in the row.
fn over(stretches: &[Stretch]) -> Vec<Option<usize>> {
    let mut open: Vec<usize> = Vec::new();
    let one = |(n, stretch): (usize, &Stretch)| {
        while open.last().is_some_and(|&m| stretches[m].depth >= stretch.depth) {
            open.pop();
        }
        let over = open.last().copied();
        open.push(n);
        over
    };
    stretches.iter().enumerate().map(one).collect()
}
