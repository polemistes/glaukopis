//! Which fonts the words of a text are set in, where the font that its look names has not all of their letters.
//!
//! No word is of two fonts: where a letter of it is lacking, all of it is of the first font that has all of it, of those
//! that its look is set in (`Fonts::set_in`) and else of all there are. What stands between words is none: the comma after
//! one and the space are of the font of the look. Only a word that no font has all of is set letter by letter, each in
//! the first font that has it whole (`Fonts::whole`).
//!
//! Letters of a script that a font of its own is said for are of that (`scripts.rs`), and where it lacks one, the word is
//! looked for in the font of the look first. So a word with letters of two scripts may be of two fonts, as the writer said.

use std::ops::Range;
use std::sync::Arc;

use typst::text::{FontFamily, FontList};
use unicode_segmentation::UnicodeSegmentation;

use super::fonts::{Faces, fonts};
use super::ready::{Ready, THING};
use super::scripts::stretches;

/// A part of a text, of one piece of it, and which fonts are asked for its letters.
#[derive(Debug, Clone)]
pub struct Part {
    pub range: Range<usize>,
    pub piece: usize,
    pub asked: Asked,
    /// The font that is said for the script of its letters, beside that of its look.
    pub script: Option<Arc<str>>,
    faces: Arc<Faces>,
}

/// Which of the families that a look is set in are asked: all of them in their order, as for nearly every part; those from
/// one of them on; or another before them.
#[derive(Debug, Clone, PartialEq, Hash)]
pub enum Asked {
    All,
    From(usize),
    Another(FontFamily),
}

impl Part {
    /// Whether only the look that it is in says which fonts are asked.
    pub fn is_plain(&self) -> bool {
        self.asked == Asked::All && self.script.is_none()
    }

    pub fn families(&self) -> FontList {
        let all = &self.faces.set_in.families.0;
        FontList(match &self.asked {
            Asked::All => all.clone(),
            Asked::From(n) => all[*n..].to_vec(),
            Asked::Another(family) => std::iter::once(family).chain(all).cloned().collect(),
        })
    }
}

/// The parts of a stretch of a text. A word that goes over an end of it is seen whole, so that what is of it in the
/// stretch is of the same font as the rest.
pub fn parts(ready: &Ready, range: &Range<usize>) -> Vec<Part> {
    let around = with_whole_words(&ready.text, range);
    let first = ready.pieces.partition_point(|p| p.range.end <= around.start);
    let here = ready.pieces.iter().enumerate().skip(first).take_while(|(_, p)| p.range.start < around.end);
    let mut parts: Vec<Part> = Vec::new();
    // Which script each letter is of, once it is asked for: most fonts have none for one beside them.
    let mut scripts = None;
    for (piece, of) in here {
        let range = of.range.start.max(around.start)..of.range.end.min(around.end);
        let part = |range: Range<usize>, script: Option<&Arc<str>>| {
            let faces = fonts().faces(&of.look, script.map(|family| &**family));
            Part { range, piece, asked: Asked::All, script: script.cloned(), faces }
        };
        let Some(own) = &of.look.font.scripts else {
            parts.push(part(range, None));
            continue;
        };
        for (stretch, script) in scripts.get_or_insert_with(|| stretches(ready, &around)).iter() {
            let here = stretch.start.max(range.start)..stretch.end.min(range.end);
            let font = script.and_then(|script| own.font(script));
            match parts.last_mut().filter(|last| last.piece == piece && last.script.as_ref() == font) {
                _ if here.is_empty() => {}
                Some(last) => last.range.end = here.end,
                None => parts.push(part(here, font)),
            }
        }
    }
    if parts.iter().any(|part| !fonts().has_all(&part.faces, &ready.text[part.range.clone()])) {
        parts = by_words(ready, &around, &parts);
    }
    parts.retain_mut(|part| {
        part.range = part.range.start.max(range.start)..part.range.end.min(range.end);
        !part.range.is_empty()
    });
    parts
}

/// So far out from a stretch that no word goes over its ends.
fn with_whole_words(text: &str, range: &Range<usize>) -> Range<usize> {
    let is_between = |c: char| c.is_whitespace() || c == THING;
    let within = &text[range.clone()];
    let mut out = range.clone();
    if !within.starts_with(is_between) {
        let before = text[..range.start].char_indices().rev().find(|(_, c)| is_between(*c));
        out.start = before.map_or(0, |(at, c)| at + c.len_utf8());
    }
    if !within.ends_with(is_between) {
        out.end += text[range.end..].find(is_between).unwrap_or(text.len() - range.end);
    }
    out
}

/// The parts of a text that has words which their fonts have not all of.
fn by_words(ready: &Ready, around: &Range<usize>, parts: &[Part]) -> Vec<Part> {
    let mut out: Vec<Part> = Vec::new();
    let mut add = |range: Range<usize>, of: &Part, asked: Asked| match out.last_mut() {
        Some(last) if last.piece == of.piece && last.asked == asked && last.script == of.script => {
            last.range.end = range.end;
        }
        _ => out.push(Part { range, asked, ..of.clone() }),
    };
    let mut rest = parts;
    for (at, word) in ready.text[around.clone()].split_word_bound_indices() {
        let word = around.start + at..around.start + at + word.len();
        while rest.first().is_some_and(|part| part.range.end <= word.start) {
            rest = &rest[1..];
        }
        let here = rest.iter().take_while(|part| part.range.start < word.end);
        let here: Vec<(Range<usize>, &Part)> =
            here.map(|part| (part.range.start.max(word.start)..part.range.end.min(word.end), part)).collect();
        for alike in here.chunk_by(|a, b| is_of_one(ready, a, b)) {
            let letters = |range: &Range<usize>| &ready.text[range.clone()];
            let asked = if alike.iter().all(|(range, part)| fonts().has_all(&part.faces, letters(range))) {
                Some(Asked::All)
            } else {
                let words: Vec<(&Faces, &str)> =
                    alike.iter().map(|(range, part)| (&*part.faces, letters(range))).collect();
                let first = fonts().first_with(&words).map(|n| if n == 0 { Asked::All } else { Asked::From(n) });
                first.or_else(|| fonts().beyond(&words).map(Asked::Another))
            };
            for (range, part) in alike {
                match &asked {
                    Some(asked) => add(range.clone(), part, asked.clone()),
                    None => {
                        for (of, passed) in fonts().whole(&part.faces, letters(range)) {
                            let asked = if passed == 0 { Asked::All } else { Asked::From(passed) };
                            add(range.start + of.start..range.start + of.end, part, asked);
                        }
                    }
                }
            }
        }
    }
    out
}

/// Whether two parts of a word that stand beside each other are to be of one font: they name the same, and the one is not
/// the sign of a note after the other, or something else that the program put there.
fn is_of_one(ready: &Ready, (a, first): &(Range<usize>, &Part), (b, second): &(Range<usize>, &Part)) -> bool {
    Arc::ptr_eq(&first.faces.set_in, &second.faces.set_in) && ready.is_written(a.start) == ready.is_written(b.start)
}
