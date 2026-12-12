//! A document as one row of elements, in the order they are printed.

use super::design::Design;
use crate::document::{Block, Document, Inline, Made, Placed, Section, plain};
use crate::templates::GeneratedPart;
use crate::templates::kinds::{self as parts, Place};

/// An element's own text, without that of the elements under it.
#[derive(Debug, Clone, Default)]
pub struct Stretch<'a> {
    /// The id of the element; none for what is of no element.
    pub element: Option<&'a str>,
    /// What part of the document it is, where it is one that has a name.
    pub part: Option<&'a str>,
    /// The name the writer gave the part it is, where it is one of their own.
    pub called: Option<&'a str>,
    /// Its name, as far as the document tells it.
    pub name: Option<&'a [Inline]>,
    /// Its name, where it is printed.
    pub heading: Option<&'a [Inline]>,
    /// How deep its heading is: 1 for the first under the document.
    pub level: u8,
    /// How deep it stands in the tree.
    pub depth: u8,
    /// It stands under a part such as a preface, whose headings are not counted.
    pub within_part: bool,
    pub blocks: &'a [Block],
    /// It is made by the program, as a contents is, its own text after.
    pub makes: bool,
    /// What it is made of, where that is not the document whole.
    pub made: Option<&'a Made>,
}

impl<'a> Stretch<'a> {
    /// What it is called as a part: by the writer's own name, and by the kind it is of.
    pub fn parts(&self) -> impl Iterator<Item = &'a str> + use<'a> {
        self.called.into_iter().chain(self.part)
    }
}

fn named(name: Option<&[Inline]>) -> Option<&[Inline]> {
    name.filter(|n| !plain(n).is_empty() || n.iter().any(|i| matches!(i, Inline::Math { .. })))
}

/// All of a document, in its order. Where it says none, what stands in front
/// comes first, then the text, then the rest.
pub fn in_order<'a>(doc: &'a Document, design: &Design) -> Vec<Stretch<'a>> {
    let mut out = Vec::new();
    let part = |n: usize, out: &mut Vec<Stretch<'a>>| {
        let Some(part) = doc.parts.get(n) else { return };
        let kind = part.kind.as_str();
        let called = part.called.as_deref();
        let name = named(Some(&part.title));
        let shown = part.printed.or(design.part(called.into_iter().chain([kind])).named).unwrap_or(true);
        let own = part.sections.first().filter(|s| s.level == 0 && named(s.heading.as_deref()).is_none());
        out.push(Stretch {
            element: part.element.as_deref(),
            part: Some(kind),
            called,
            name,
            heading: name.filter(|_| shown),
            level: 1,
            depth: 1,
            blocks: own.map_or(&[], |s| s.blocks.as_slice()),
            makes: GeneratedPart::of_kind(kind).is_some(),
            made: own.and_then(|s| s.made.as_ref()),
            ..Default::default()
        });
        for s in part.sections.iter().skip(usize::from(own.is_some())) {
            let mut under = section(s, design);
            under.level = under.level.saturating_add(1);
            under.within_part = true;
            out.push(under);
        }
    };
    let text = |from: usize, to: usize, out: &mut Vec<Stretch<'a>>| {
        let to = to.min(doc.sections.len());
        out.extend(doc.sections[from.min(to)..to].iter().map(|s| section(s, design)));
    };
    match &doc.order {
        Some(order) => {
            for placed in order {
                match placed {
                    Placed::Part(n) => part(*n, &mut out),
                    Placed::Sections(from, to) => text(*from, *to, &mut out),
                }
            }
        }
        None => {
            let back = |n: &usize| matches!(parts::place_of(&doc.parts[*n].kind), Place::Back);
            (0..doc.parts.len()).filter(|n| !back(n)).for_each(|n| part(n, &mut out));
            text(0, doc.sections.len(), &mut out);
            (0..doc.parts.len()).filter(back).for_each(|n| part(n, &mut out));
        }
    }
    out
}

fn section<'a>(s: &'a Section, design: &Design) -> Stretch<'a> {
    let (kind, called) = (s.kind.as_deref(), s.called.as_deref());
    let name = named(s.heading.as_deref());
    let shown = s.printed.or(design.part(called.into_iter().chain(kind)).named).unwrap_or(true);
    Stretch {
        element: s.element.as_deref(),
        part: kind,
        called,
        name,
        heading: name.filter(|_| shown && s.level > 0),
        level: s.level,
        depth: s.depth(),
        within_part: false,
        blocks: &s.blocks,
        makes: s.made.is_some(),
        made: s.made.as_ref(),
    }
}
