//! A document as one row of elements, in the order they are printed, and
//! which of the divisions of the document each of them is.
//!
//! The design names the divisions, from the outermost in, and which one an
//! element is follows from what it stands in: under one of them comes the
//! next, and where there is none over it the first. One that is only where the
//! writer says so is passed over. What the writer says of an element always
//! wins, and what stands under it goes on from there. One that is a part of
//! another kind, as a preface is, is none, and so is all under it; but a part
//! of the writer's own that the design has nothing for is a name and a colour,
//! and the element is what it would be without it. And one
//! without a name of which nothing is said is none, but where the design says
//! that such are of that division too; what stands under it is else as if it
//! stood under what is over it. Deeper than the last there is none.
//!
//! A division is named in the design by one word whatever the language of the
//! document, `chapter`; the document has its own word for it, *Kapittel*, by
//! which a part of the writer's own is known to be one, and by which the
//! division is called wherever it is told of.

use std::sync::Arc;

use super::design::Design;
use super::sheet::same_name;
use crate::document::{Block, Document, Inline, Made, Placed, Section, plain};
use crate::i18n;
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
    /// Whether the writer said of it that its name is printed, or that it is not.
    pub printed: Option<bool>,
    /// Which of the divisions of the document it is.
    pub division: Option<Division>,
    /// It is a part of another kind than any division is, or stands in one;
    /// never where the document says no divisions.
    pub apart: bool,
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
    /// The names of its own authors, which its part or division may print of its name.
    pub authors: &'a [String],
}

/// Which of the divisions of a document an element is.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Division {
    /// Its number among them, the outermost first: [`Design::divisions`].
    pub nth: usize,
    /// What it is called there.
    pub name: Arc<str>,
    /// What it is called in the language of the document.
    pub word: Arc<str>,
}

impl<'a> Stretch<'a> {
    /// What the writer said it is as a part: by a name of their own, and by the kind it is of.
    pub fn parts(&self) -> impl Iterator<Item = &'a str> + use<'a> {
        self.called.into_iter().chain(self.part)
    }

    /// It may have a number: it has a name, though that is not printed, or is a division.
    pub fn may_be_numbered(&self) -> bool {
        (self.name.is_some() && self.level > 0) || self.division.is_some()
    }

    /// All that it is called as a part, with the division it is by where it stands.
    pub fn names(&self) -> impl Iterator<Item = &str> {
        self.parts().chain(self.division.as_ref().map(|d| &*d.name))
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
        let own = part.sections.first().filter(|s| s.level == 0 && named(s.heading.as_deref()).is_none());
        out.push(Stretch {
            element: part.element.as_deref(),
            part: Some(kind),
            called,
            name,
            heading: name,
            printed: part.printed,
            level: 1,
            depth: 1,
            blocks: own.map_or(&[], |s| s.blocks.as_slice()),
            makes: GeneratedPart::of_kind(kind).is_some(),
            made: own.and_then(|s| s.made.as_ref()),
            authors: own.map_or(&[], |s| s.authors.as_slice()),
            ..Default::default()
        });
        for s in part.sections.iter().skip(usize::from(own.is_some())) {
            let mut under = section(s);
            // It stands under the part, whose own text is the top of these.
            under.level = under.level.saturating_add(1);
            under.depth = under.depth.saturating_add(1);
            under.within_part = true;
            out.push(under);
        }
    };
    let text = |from: usize, to: usize, out: &mut Vec<Stretch<'a>>| {
        let to = to.min(doc.sections.len());
        out.extend(doc.sections[from.min(to)..to].iter().map(section));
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
    divide(&mut out, design, doc.language.as_deref());
    for stretch in &mut out {
        let shown = stretch.printed.or(design.part(stretch.names()).named).unwrap_or(true);
        stretch.heading = stretch.heading.filter(|_| shown);
    }
    out
}

/// The word that documents have for a division in a language, the one that
/// stands before its number: in English where they have none in that, and the
/// name that the design has for it where it is none of those that have words.
pub fn word_of(division: &str, language: Option<&str>) -> String {
    let id = format!("document-{}", division.trim().to_lowercase());
    let known = i18n::term(language, &id).or_else(|| i18n::term(None, &id));
    known.unwrap_or_else(|| division.to_owned())
}

/// Settles which of the divisions that the design names each element is.
fn divide(row: &mut [Stretch], design: &Design, language: Option<&str>) {
    let all = &design.divisions;
    if all.is_empty() {
        return;
    }
    let names: Vec<[Arc<str>; 2]> =
        all.iter().map(|d| [d.name.as_str().into(), word_of(&d.name, language).into()]).collect();
    let by_name = |name: &str| names.iter().position(|of| of.iter().any(|of| same_name(of, name)));
    let next = |over: Option<usize>| (over.map_or(0, |n| n + 1)..all.len()).find(|&n| !all[n].said);
    // Those that the next may stand under, the nearest last: how deep each
    // stands, the nearest division there, and whether that is past a part of another kind.
    let mut open: Vec<(u8, Option<usize>, bool)> = Vec::new();
    for stretch in row {
        while open.last().is_some_and(|over| over.0 >= stretch.depth) {
            open.pop();
        }
        let (over, apart) = open.last().map_or((None, false), |&(_, over, apart)| (over, apart));
        let said = stretch.parts().find_map(by_name);
        let another = || stretch.part.is_some() || stretch.called.is_some_and(|called| design.speaks_of(called));
        let apart = said.is_none() && (apart || another());
        // The text that stands in the document itself, over all that is in it, is no element of it.
        let own = stretch.depth == 0 && stretch.level == 0;
        let by_place = || next(over).filter(|&n| !apart && !own && (stretch.name.is_some() || all[n].nameless));
        let here = said.or_else(by_place);
        stretch.division = here.map(|nth| {
            let [name, word] = names[nth].clone();
            Division { nth, name, word }
        });
        stretch.apart = apart;
        open.push((stretch.depth, here.or(over), apart));
    }
}

fn section(s: &Section) -> Stretch<'_> {
    let name = named(s.heading.as_deref());
    Stretch {
        element: s.element.as_deref(),
        part: s.kind.as_deref(),
        called: s.called.as_deref(),
        name,
        heading: name.filter(|_| s.level > 0),
        printed: s.printed,
        division: None,
        apart: false,
        level: s.level,
        depth: s.depth(),
        within_part: false,
        blocks: &s.blocks,
        makes: s.made.is_some(),
        made: s.made.as_ref(),
        authors: &s.authors,
    }
}

#[cfg(test)]
mod tests {
    use serde_json::{Value, json};

    use super::super::reading_tests::{IN_PARTS, tree};
    use super::*;

    /// What each element of a document is: its name, or a dash, with the division it is.
    fn divided(written: &str, divisions: Value) -> Vec<String> {
        let design: Design = serde_json::from_value(json!({"divisions": divisions})).unwrap();
        let doc = tree(written, |_| vec![]);
        let row = in_order(&doc, &design);
        let of = |s: &Stretch| {
            let name = s.name.map_or("-".into(), plain);
            assert_eq!(s.division.as_ref().map(|d| design.division(&d.name)), s.division.as_ref().map(|d| Some(d.nth)));
            match &s.division {
                Some(division) => format!("{name}: {}", division.name),
                None => name,
            }
        };
        row.iter().map(of).collect()
    }

    #[test]
    fn an_element_is_the_division_that_comes_next_under_what_it_stands_in() {
        let written = "
The persons : cast
  Who they are
The storm
  On the deck
    To himself
      Deeper
  -
    On the shore
  - : scene
    Under it
-
  The calm
    In a cave
After all : Scene
  Nothing
";
        assert_eq!(
            divided(written, json!(["act", "scene"])),
            [
                // A part of another kind is none, and so is what it holds.
                "The persons",
                "Who they are",
                "The storm: act",
                "On the deck: scene",
                // Deeper than the last there is none.
                "To himself",
                "Deeper",
                // One without a name is passed over, where the writer does not say what it is.
                "-",
                "On the shore: scene",
                "-: scene",
                "Under it",
                "-",
                "The calm: act",
                "In a cave: scene",
                // What the writer says wins, wherever it stands.
                "After all: scene",
                "Nothing",
            ]
        );
    }

    #[test]
    fn what_is_written_in_the_document_itself_is_no_division_of_it() {
        let divisions = json!([{"name": "chapter", "nameless": true}]);
        let design: Design = serde_json::from_value(json!({"divisions": divisions})).unwrap();
        let mut doc = tree("-\n-\nThe sea", |_| vec![]);
        (doc.sections[0].level, doc.sections[0].depth) = (0, 0);
        let row = in_order(&doc, &design);
        assert_eq!(row.iter().map(|s| s.division.is_some()).collect::<Vec<_>>(), [false, true, true]);
    }

    #[test]
    fn one_that_only_some_have_is_taken_where_the_writer_says_so() {
        let divisions = json!([{"name": "Part", "said": true}, "chapter", "section"]);
        let chapters = [
            "Before all",
            "Who helped",
            "Introduction: chapter",
            "Why: section",
            "The sea: Part",
            "Waves: chapter",
            "Tides: chapter",
            "Of the moon: section",
            "Of the wind: section",
            "Storms",
            "The land: Part",
            "-",
            "Shores: chapter",
            "Sand: section",
            // A part of the writer's own that this design has nothing for.
            "What to know: chapter",
            "Dunes: section",
            "Hills: chapter",
            // Beside the parts and under none, as the introduction is, though nothing is said of it.
            "In the end: chapter",
            "The tables",
            "More of them",
        ];
        assert_eq!(divided(IN_PARTS, divisions), chapters);
        // The same where nobody said that the introduction is a chapter.
        let unsaid = IN_PARTS.replace(" : chapter", "");
        assert_eq!(divided(&unsaid, json!([{"name": "Part", "said": true}, "chapter", "section"])), chapters);
        // Where every division is to be said, nothing else is one.
        let said = divided(IN_PARTS, json!([{"name": "part", "said": true}]));
        assert_eq!(said.iter().filter(|of| of.contains(": ")).count(), 2);
        // What the writer says wins within a part of another kind too, and what stands under it goes on from there.
        let within = "
Before all : preface
  Who
  As it was : chapter
    Then
";
        let divisions = json!(["chapter", "section"]);
        assert_eq!(divided(within, divisions), ["Before all", "Who", "As it was: chapter", "Then: section"]);
        // A kind that comes with the program may be one.
        let divisions = json!(["chapter", {"name": "appendix", "said": true}, "section"]);
        let found = divided(IN_PARTS, divisions);
        assert_eq!(found[18..], ["The tables: appendix", "More of them: section"]);
    }

    #[test]
    fn a_part_of_the_writers_own_is_one_of_another_kind_where_the_design_has_something_for_it() {
        let written = "Waves\n  Of the wind : Idea\n    Deeper\n  Words : Key terms\n    Dunes\nTides : idea";
        let doc = tree(written, |_| vec![]);
        let of = |more: Value| -> String {
            let mut said = json!({"divisions": ["chapter", "section"]});
            said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
            let design: Design = serde_json::from_value(said).unwrap();
            let one = |s: &Stretch| s.division.as_ref().map_or('-', |d| d.name.chars().next().unwrap());
            in_order(&doc, &design).iter().map(one).collect()
        };
        // As it is printed: an ordinary section, with a name and a colour for the writer.
        assert_eq!(of(json!({})), "cs-s-c");
        let boxes = json!({"terms": {"carries": {"part": "key Terms"}}});
        for pages in [json!({"opening": {"boxes": boxes}}), json!({"text": {"left": {"boxes": boxes}}})] {
            assert_eq!(of(json!({"pages": pages})), "cs---c", "a box carries it, with what is under it");
        }
        assert_eq!(of(json!({"parts": {"Idea": {"named": false}}})), "c--s--");
        assert_eq!(of(json!({"uses": {"idea": {"page": "text"}}})), "c--s--");
    }

    #[test]
    fn a_part_of_the_document_that_the_writer_calls_a_division_is_one() {
        // A part of the writer's own that is based on one that comes with the program.
        let mut doc = tree("Before all : preface\n  Who\n    Why\nThen", |_| vec![]);
        doc.parts[0].called = Some("CHAPTER".into());
        let design: Design = serde_json::from_value(json!({"divisions": ["chapter", "section"]})).unwrap();
        let row = in_order(&doc, &design);
        let of: Vec<Option<usize>> = row.iter().map(|s| s.division.as_ref().map(|d| d.nth)).collect();
        assert_eq!(of, [Some(0), Some(1), None, Some(0)]);
        assert!(row.iter().all(|s| !s.apart));
    }

    #[test]
    fn a_division_is_known_by_the_word_for_it_in_the_language_of_the_document() {
        let written = "Havet : DEL\n  Bølger\nEtter alt : chapter\n  Til slutt : avsnitt\nMer : akt";
        let mut doc = tree(written, |_| vec![]);
        let said = json!({"divisions": [{"name": "part", "said": true}, "chapter", {"name": "section", "said": true}]});
        let design: Design = serde_json::from_value(said).unwrap();
        let of = |doc: &Document| -> Vec<Option<String>> {
            let row = in_order(doc, &design);
            row.iter().map(|s| s.division.as_ref().map(|d| format!("{} {}", d.name, d.word))).collect()
        };
        doc.language = Some("nb-NO".into());
        let word = |of: &str| Some(of.to_owned());
        let (part, chapter) = (word("part Del"), word("chapter Kapittel"));
        assert_eq!(of(&doc), [part, chapter.clone(), chapter.clone(), word("section Avsnitt"), chapter]);
        // In another language a part called so is a name of the writer's own, and the element what it is by its place.
        doc.language = Some("en".into());
        let chapter = word("chapter Chapter");
        assert_eq!(of(&doc), [chapter.clone(), None, chapter.clone(), None, chapter]);
        assert_eq!(word_of("Canto", Some("nb")), "Canto");
    }

    #[test]
    fn what_stands_under_a_part_of_the_document_is_deeper_than_it() {
        let doc = tree(IN_PARTS, |_| vec![]);
        let row = in_order(&doc, &Design::plain());
        let deep: Vec<(u8, u8)> = row[..3].iter().map(|s| (s.level, s.depth)).collect();
        assert_eq!(deep, [(1, 1), (2, 2), (1, 1)]);
    }
}
