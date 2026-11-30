//! How each thing printed looks, in one form (stage 11 of the plan of a
//! general writing program): the record of a kind of paragraph or of words
//! (`kinds::Look`), which the record of each thing takes in beside what is
//! its own. What a thing comes to is the text's look, then what the thing
//! is before anything is said of it (its base), then what the format says.
//! Every kind of document sets a thing from what it comes to here, and Look
//! shows a measure that says nothing as what it comes to.

use std::collections::BTreeMap;

use serde::Serialize;

use super::kinds::{self, KindLook, Look, OwnKind, Resolved};
use super::{Align, DocumentFormat, Length};

const NONE: Length = Length::pt(0.0);

/// The text's look with a thing's base and what the format says over it.
fn over_text(f: &DocumentFormat, base: Look, said: &Look) -> Resolved {
    let mut r = Resolved::text(f);
    r.apply(&base);
    r.apply(said);
    r
}

/// A level of heading (from 1; the last serves for those deeper): single
/// spacing, nothing indented, at the left, kept with what follows.
pub fn heading(f: &DocumentFormat, level: usize) -> Resolved {
    let base = Look {
        line_spacing: Some(1.0),
        align: Some(Align::Left),
        indent_left: Some(NONE),
        indent_right: Some(NONE),
        first_line: Some(NONE),
        space_before: Some(NONE),
        space_after: Some(NONE),
        keep_with_next: Some(true),
        ..Look::default()
    };
    over_text(f, base, &f.heading(level).look)
}

/// The title: close lines, nothing indented, kept with what follows.
pub fn title(f: &DocumentFormat) -> Resolved {
    let base = Look {
        line_spacing: Some(1.05),
        indent_left: Some(NONE),
        indent_right: Some(NONE),
        first_line: Some(NONE),
        space_before: Some(NONE),
        space_after: Some(NONE),
        keep_with_next: Some(true),
        ..Look::default()
    };
    over_text(f, base, &f.title.look)
}

/// The subtitle: in the title's font and colour, where it stands, at four
/// fifths of its size and no smaller than the text, neither bold nor italic.
pub fn subtitle(f: &DocumentFormat) -> Resolved {
    let t = title(f);
    Resolved {
        size: (t.size * 0.8).max(f.font.size),
        bold: false,
        italic: false,
        underline: false,
        case: super::Case::None,
        ..t
    }
}

/// What is said of a figure (`table` false) or of a table: nothing
/// indented, no room of its own about it.
pub fn caption(f: &DocumentFormat, table: bool) -> Resolved {
    let base = Look {
        indent_left: Some(NONE),
        indent_right: Some(NONE),
        first_line: Some(NONE),
        space_before: Some(NONE),
        space_after: Some(NONE),
        ..Look::default()
    };
    over_text(f, base, if table { &f.tables.caption } else { &f.figures.caption })
}

/// The notes: nothing indented of themselves, no room about them but
/// what each kind of document gives notes.
pub fn notes(f: &DocumentFormat) -> Resolved {
    let base = Look { first_line: Some(NONE), space_before: Some(NONE), space_after: Some(NONE), ..Look::default() };
    over_text(f, base, &f.notes.look)
}

/// An entry of the bibliography: at the left, its indent hanging as the
/// bibliography says (`hanging_indent`), not hyphenated.
pub fn bibliography(f: &DocumentFormat) -> Resolved {
    let base = Look {
        align: Some(Align::Left),
        first_line: Some(NONE),
        space_before: Some(NONE),
        space_after: Some(NONE),
        ..Look::default()
    };
    over_text(f, base, &f.bibliography.look)
}

/// What stands in the header or the footer: single spacing, nothing indented.
pub fn margin(f: &DocumentFormat, m: &super::Margin) -> Resolved {
    let base = Look {
        line_spacing: Some(1.0),
        first_line: Some(NONE),
        indent_left: Some(NONE),
        indent_right: Some(NONE),
        space_before: Some(NONE),
        space_after: Some(NONE),
        ..Look::default()
    };
    over_text(f, base, &m.look)
}

/// What each thing comes to, by name, for Look: `heading-1` to the last
/// level of headings the format has, `title`, `figure-caption`,
/// `table-caption`, `notes`, `bibliography`, `header`, `footer`, and
/// `part-` with the id of each kind of part.
pub fn of_things(f: &DocumentFormat) -> BTreeMap<String, Resolved> {
    let mut out = BTreeMap::new();
    for e in crate::templates::kinds::catalogue() {
        out.insert(format!("part-{}", e.id), crate::templates::kinds::resolve(f, e.id).look);
    }
    out.insert("notes".into(), notes(f));
    out.insert("header".into(), margin(f, &f.header));
    out.insert("footer".into(), margin(f, &f.footer));
    out.insert("bibliography".into(), bibliography(f));
    out.insert("title".into(), title(f));
    out.insert("figure-caption".into(), caption(f, false));
    out.insert("table-caption".into(), caption(f, true));
    for level in 1..=f.headings.levels.len().max(1) {
        out.insert(format!("heading-{level}"), heading(f, level));
    }
    out
}

/// What Look shows of how everything looks: every kind, and every thing printed.
#[derive(Debug, Clone, Serialize)]
pub struct Looks {
    pub kinds: BTreeMap<String, KindLook>,
    pub things: BTreeMap<String, Resolved>,
}

pub fn all(f: &DocumentFormat, own: &[OwnKind]) -> Looks {
    Looks { kinds: kinds::looks(f, own), things: of_things(f) }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_heading_is_the_text_with_what_its_level_says() {
        let mut f = DocumentFormat::default();
        f.font.colour = Some("#202020".into());
        let first = heading(&f, 1);
        assert_eq!((first.size, first.bold, first.italic), (14.0, true, false));
        assert_eq!((first.space_before, first.space_after), (Length::pt(24.0), Length::pt(12.0)));
        assert_eq!(first.font, f.font.family, "in the text's font where it says none");
        assert_eq!(first.colour, "#202020");
        assert_eq!((first.line_spacing, first.first_line, first.align), (1.0, NONE, Align::Left));
        assert!(first.keep_with_next);
        f.headings.levels[1].look.font = Some("EB Garamond".into());
        f.headings.levels[1].look.colour = Some("#a02020".into());
        let second = heading(&f, 2);
        assert_eq!((second.font.as_str(), second.colour.as_str()), ("EB Garamond", "#a02020"));
        // Deeper than the levels: as the last.
        assert_eq!(heading(&f, 9), heading(&f, 3));
        assert_eq!(of_things(&f).len(), 10 + crate::templates::kinds::catalogue().len());
    }
}
