//! Whether the name of an element is printed as a heading (ADR 0153): as
//! the element says, else as its level says in the look that holds where it
//! stands. A name not printed is no heading in any kind of document: it is
//! not in the contents and counts no number, and its element keeps its
//! level, so that what is under it stands as deep as it would.

use std::collections::HashMap;

use super::Document;
use crate::formats::DocumentFormat;

/// Whether the names of a level are printed, in a look.
fn level_printed(f: &DocumentFormat, level: u8) -> bool {
    f.headings.levels.is_empty() || f.heading(usize::from(level)).printed
}

/// Takes the heading away from every section whose name is not printed.
pub fn leave_out(doc: &mut Document, base: &DocumentFormat) {
    // What each look with a stretch of its own says of its levels (ADR 0059).
    let by_element: HashMap<String, Vec<bool>> = doc
        .looks
        .iter()
        .map(|l| {
            let levels = (1..=l.format.headings.levels.len().max(1) as u8).map(|n| level_printed(&l.format, n));
            (l.element.clone(), levels.collect())
        })
        .collect();
    let at = |levels: &[bool], level: u8| levels.get(usize::from(level.max(1)) - 1).or(levels.last()).copied();
    let base_levels: Vec<bool> =
        (1..=base.headings.levels.len().max(1) as u8).map(|n| level_printed(base, n)).collect();
    let mut stack: Vec<(u8, &Vec<bool>)> = Vec::new();
    for section in &mut doc.sections {
        while stack.last().is_some_and(|(level, _)| *level >= section.level) {
            stack.pop();
        }
        if let Some(levels) = section.element.as_deref().and_then(|e| by_element.get(e)) {
            stack.push((section.level, levels));
        }
        // The name over what Glaukopis makes deeper down is printed as the name of a part that it makes is (record 0182).
        if section.level == 0 || section.made.is_some() {
            continue;
        }
        let levels = stack.last().map(|(_, l)| l.as_slice()).unwrap_or(&base_levels);
        if !section.printed.unwrap_or_else(|| at(levels, section.level).unwrap_or(true)) {
            section.heading = None;
        }
    }
    // The sections under a part stand a level deeper than they say: under the part's own heading.
    for section in doc.parts.iter_mut().flat_map(|p| p.sections.iter_mut()).filter(|s| s.level > 0 && s.made.is_none())
    {
        if !section.printed.unwrap_or_else(|| at(&base_levels, section.level.saturating_add(1)).unwrap_or(true)) {
            section.heading = None;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::document::{ElementLook, Inline, Section};

    fn named(level: u8, id: &str, printed: Option<bool>) -> Section {
        Section {
            level,
            heading: Some(vec![Inline::Text { text: id.into(), marks: Default::default() }]),
            element: Some(id.into()),
            printed,
            ..Section::default()
        }
    }

    fn headings(doc: &Document) -> Vec<bool> {
        doc.sections.iter().map(|s| s.heading.is_some()).collect()
    }

    #[test]
    fn a_name_is_printed_unless_its_level_or_its_element_says_otherwise() {
        let mut f = DocumentFormat::default();
        while f.headings.levels.len() < 3 {
            f.headings.levels.push(Default::default());
        }
        f.headings.levels[1].printed = false;
        let mut doc = Document {
            sections: vec![
                named(1, "a", None),
                named(2, "b", None),
                named(2, "c", Some(true)),
                named(1, "d", Some(false)),
                named(3, "e", None),
            ],
            ..Document::default()
        };
        leave_out(&mut doc, &f);
        assert_eq!(headings(&doc), [true, false, true, false, true]);
    }

    #[test]
    fn an_element_with_a_look_of_its_own_is_read_by_its_look() {
        let f = DocumentFormat::default();
        let mut own = DocumentFormat::default();
        own.headings.levels = vec![Default::default(), Default::default()];
        own.headings.levels[1].printed = false;
        let mut doc = Document {
            sections: vec![named(1, "a", None), named(2, "b", None), named(1, "c", None), named(2, "d", None)],
            looks: vec![ElementLook { element: "a".into(), format: own }],
            ..Document::default()
        };
        leave_out(&mut doc, &f);
        assert_eq!(headings(&doc), [true, false, true, true]);
    }
}
