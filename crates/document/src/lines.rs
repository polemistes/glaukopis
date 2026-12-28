//! The lines of a paragraph, parted by its line breaks, and what is said of each at its start.

use super::Inline;

/// What a line mark says, read from it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct Mark<'a> {
    /// The number that a point of a list was given, trimmed; nothing where none was.
    pub number: Option<&'a str>,
    /// The words in the margin, trimmed; nothing where there are none.
    pub margin: Option<&'a str>,
    pub indent: u32,
    /// The line begins where the line before ended.
    pub continues: bool,
}

impl<'a> Mark<'a> {
    /// What a line mark says; nothing of anything else.
    pub fn of(inline: &'a Inline) -> Option<Mark<'a>> {
        let Inline::LineMark { number, margin, indent, continues, .. } = inline else {
            return None;
        };
        let given = |s: &'a Option<String>| s.as_deref().map(str::trim).filter(|s| !s.is_empty());
        Some(Mark { number: given(number), margin: given(margin), indent: *indent, continues: *continues })
    }
}

/// A line of a paragraph: the mark that begins it, if any, what stands in
/// it after the mark, and whether it holds nothing to read.
#[derive(Debug, Clone, PartialEq)]
pub struct Line<'a> {
    pub mark: Option<Mark<'a>>,
    pub content: &'a [Inline],
    pub blank: bool,
}

/// Whether inline content holds nothing to read: no words, or only spaces
/// and marks of lines.
fn blank_of(content: &[Inline]) -> bool {
    content.iter().all(|i| match i {
        Inline::Text { text, .. } => text.trim().is_empty(),
        Inline::LineMark { .. } | Inline::Place { .. } | Inline::Break => true,
        _ => false,
    })
}

/// The lines of a paragraph's content, parted by its line breaks; a
/// paragraph without one is one line, and an empty paragraph one blank line.
pub fn lines_of(content: &[Inline]) -> Vec<Line<'_>> {
    content
        .split(|i| matches!(i, Inline::Break))
        .map(|line| {
            let mark = line.first().and_then(Mark::of);
            let rest = if mark.is_some() { &line[1..] } else { line };
            Line { mark, content: rest, blank: blank_of(rest) }
        })
        .collect()
}
