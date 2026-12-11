//! What holds where each section and each part of a document stands: the
//! look of its element, or of the nearest over it that has one (ADR 0059),
//! and what its kind of part is in that look, whether it has a page of its
//! own among the rest. Settled once for the whole document, before anything
//! is written of it, so that what is set of a part for one element holds in
//! every kind of file (record 0191), and nothing that writes asks the
//! document's look of what another may say.

use std::collections::HashMap;
use std::sync::Arc;

use super::{Document, Section};
use crate::formats::DocumentFormat;
use crate::templates::kinds::{PartInfo, info_of};

/// What holds where a section or a part stands.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct There {
    /// The look that holds, by where it stands among the looks of the
    /// document; nothing where the document's own holds.
    pub look: Option<usize>,
    /// What its kind is there, where it is a kind of the catalogue of parts.
    pub part: Option<Arc<PartInfo>>,
}

impl There {
    /// The look that holds there, in a document whose own is `base`.
    pub fn format<'a>(&self, doc: &'a Document, base: &'a DocumentFormat) -> &'a DocumentFormat {
        self.look.and_then(|i| doc.looks.get(i)).map_or(base, |l| &l.format)
    }
}

/// Settles what holds for every section and every part of a document.
pub fn settle(doc: &mut Document, base: &DocumentFormat) {
    let looks = std::mem::take(&mut doc.looks);
    {
        let own: HashMap<&str, usize> = looks.iter().enumerate().map(|(i, l)| (l.element.as_str(), i)).collect();
        let own = |element: &Option<String>| element.as_deref().and_then(|e| own.get(e).copied());
        let mut known: HashMap<(Option<usize>, String), Option<Arc<PartInfo>>> = HashMap::new();
        let mut there = |look: Option<usize>, kind: Option<&str>| {
            let part = kind.and_then(|kind| {
                known
                    .entry((look, kind.to_owned()))
                    .or_insert_with(|| info_of(look.map_or(base, |i| &looks[i].format), kind).map(Arc::new))
                    .clone()
            });
            There { look, part }
        };
        // The stretches of the elements with a look of their own: a stack, as a chapter in a part may have one within the part's.
        let mut run = |sections: &mut [Section], outer: Option<usize>| {
            let mut stack: Vec<(u8, usize)> = Vec::new();
            for section in sections {
                while stack.last().is_some_and(|(level, _)| *level >= section.level) {
                    stack.pop();
                }
                if let Some(look) = own(&section.element) {
                    stack.push((section.level, look));
                }
                section.there = there(stack.last().map(|(_, l)| *l).or(outer), section.kind.as_deref());
            }
        };
        run(&mut doc.sections, None);
        for part in &mut doc.parts {
            run(&mut part.sections, own(&part.element));
        }
        for part in &mut doc.parts {
            part.there = there(own(&part.element), Some(&part.kind));
        }
    }
    doc.looks = looks;
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::document::{ElementLook, Part};

    fn section(level: u8, element: &str, kind: Option<&str>) -> Section {
        Section { level, element: Some(element.into()), kind: kind.map(Into::into), ..Section::default() }
    }

    fn own_page(s: &Section) -> Option<bool> {
        s.there.part.as_ref().map(|p| p.own_page)
    }

    #[test]
    fn a_part_is_what_the_nearest_look_over_it_says() {
        let base = DocumentFormat::default();
        let mut without = DocumentFormat::default();
        without.parts.entry("dedication".into()).or_default().own_page = Some(false);
        let look =
            |element: &str, format: &DocumentFormat| ElementLook { element: element.into(), format: format.clone() };
        let mut doc = Document {
            sections: vec![
                section(1, "a", Some("dedication")),
                section(1, "b", None),
                section(2, "c", Some("dedication")),
                section(1, "d", Some("dedication")),
            ],
            parts: vec![Part {
                kind: "dedication".into(),
                element: Some("e".into()),
                sections: vec![section(0, "e", None), section(1, "f", Some("dedication"))],
                ..Part::default()
            }],
            looks: vec![look("b", &without), look("e", &without)],
            ..Document::default()
        };
        settle(&mut doc, &base);
        assert_eq!(doc.sections.iter().map(own_page).collect::<Vec<_>>(), [Some(true), None, Some(false), Some(true)]);
        assert_eq!(doc.parts[0].there.part.as_ref().map(|p| p.own_page), Some(false));
        assert_eq!(doc.parts[0].sections.iter().map(own_page).collect::<Vec<_>>(), [None, Some(false)]);
        assert_eq!(doc.sections[2].there.look, Some(0), "the look of what it stands under");
        assert_eq!(doc.looks.len(), 2, "the looks are the document's still");
    }
}
