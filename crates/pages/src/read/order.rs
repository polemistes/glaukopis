//! A document as one row of elements, in the order they are printed, and
//! what each of them is: one of the levels of the document, or an other part.
//!
//! An element's level is how deep it stands, and nothing else: one without a
//! name is as deep as any other, and one deeper than the last level is the
//! last. Where the writer set it as another level or as an other part (*Set
//! as*, `as`), it is that, and what stands under it goes on from there: under
//! one set as a chapter come sections, and under an other part what comes
//! under the level it is like, or else under where it stands. An id the design
//! has not does nothing. A level is known by its id alone, which is never read
//! as a word: what the writer calls it, and the language of the document,
//! change nothing here.

use std::sync::Arc;

use super::design::{Design, IsOf, PartSaid};
use super::within::Within;
use glaukopis_document::parts::GeneratedPart;
use glaukopis_document::parts::{self as parts, Place};
use glaukopis_document::{Block, Document, Inline, Made, Placed, Section, plain};

/// An element's own text, without that of the elements under it.
#[derive(Debug, Clone, Default)]
pub struct Stretch<'a> {
    /// The id of the element; none for what is of no element.
    pub element: Option<&'a str>,
    /// What the writer set it as, by an id, whether the design has that or not.
    pub as_: Option<&'a str>,
    /// Its name, as far as the document tells it.
    pub name: Option<&'a [Inline]>,
    /// Its name, where it is printed.
    pub heading: Option<&'a [Inline]>,
    /// Whether the writer said of it that its name is printed, or that it is not.
    pub printed: Option<bool>,
    /// The level or the other part it is; none in a document with no levels, but of an other part.
    pub is: Option<Is>,
    /// How deep its heading is: 1 for the first under the document.
    pub level: u8,
    /// How deep it stands in the tree.
    pub depth: u8,
    /// It is the text of what stands in the place of a clone, the one over it, and no element beside what stands under it.
    pub in_place: bool,
    /// How many it stands under that are so, which are none among those that it is so deep in.
    pub clones: u8,
    pub blocks: &'a [Block],
    /// It is made by the program, as a contents is, its own text after.
    pub makes: bool,
    /// What it is made of, where that is not the document whole.
    pub made: Option<&'a Made>,
    /// The names of its own authors, which its level may print of its name.
    pub authors: &'a [String],
    /// Where the first of them is, and its own subtitle, as fields say them.
    pub affiliation: Option<&'a str>,
    pub subtitle: Option<&'a str>,
    /// It is in none of the document's texts, and printed only where a box shows it.
    pub apart: bool,
    /// What it is by the tree of the document, where it stands in a text of its own (`own.rs`).
    pub by_tree: Option<ByTree>,
}

/// What an element is by where it stands in the tree of the document.
#[derive(Debug, Clone, PartialEq)]
pub struct ByTree {
    pub is: Option<Is>,
    pub level: u8,
}

/// The level or the other part that an element is.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Is {
    /// Its id in the design.
    pub id: Arc<str>,
    /// Its place among the levels, the outermost 0; none of an other part.
    pub level: Option<usize>,
    /// Of an other part, the level it is like, where it says one.
    pub like: Option<usize>,
}

impl Is {
    /// It is an other part, and no level.
    pub fn is_other(&self) -> bool {
        self.level.is_none()
    }
}

impl<'a> Stretch<'a> {
    /// The ids by which the design says what holds of it, the nearest first: of
    /// what it is, then of the level that is like, where it is an other part.
    pub fn names(&self) -> impl Iterator<Item = &str> {
        self.is.iter().map(|is| &*is.id)
    }

    /// What the design says of all that are what it is; in a document with no levels, of all whose names are as deep.
    pub(crate) fn said(&self, design: &Design) -> PartSaid {
        let deep = self.is.is_none().then(|| format!("level-{}", self.level));
        design.part(self.names().chain(deep.as_deref()))
    }

    /// Its name is printed where it stands: as its menu says, or else as the design does.
    fn is_printed(&self, design: &Design) -> bool {
        self.printed.or(self.said(design).named).unwrap_or(true)
    }

    /// It is an other part, a preface, a contents.
    pub fn is_other(&self) -> bool {
        self.is.as_ref().is_some_and(Is::is_other)
    }

    /// How deep it stands among the elements that there are for the reader.
    pub fn deep(&self) -> u8 {
        self.depth.saturating_sub(self.clones)
    }

    /// It may have a number: it has a name, though that is not printed, or is of a level or an other part.
    pub fn may_be_numbered(&self) -> bool {
        (self.name.is_some() && self.level > 0) || self.is.is_some()
    }
}

fn named(name: Option<&[Inline]>) -> Option<&[Inline]> {
    name.filter(|n| !plain(n).is_empty() || n.iter().any(|i| matches!(i, Inline::Math { .. })))
}

/// All of a document, in its order. Where it says none, what stands in front
/// comes first, then the text, then the rest. What only boxes show comes last.
pub fn in_order<'a>(doc: &'a Document, design: &Design) -> Vec<Stretch<'a>> {
    let mut out = Vec::new();
    let part = |n: usize, out: &mut Vec<Stretch<'a>>| {
        // A cover is on no page: an e-book takes its own from it.
        let Some(part) = doc.parts.get(n).filter(|part| parts::place_of(&part.as_) != Place::Cover) else { return };
        let as_ = part.as_.as_str();
        let name = named(Some(&part.title));
        let own = part.sections.first().filter(|s| s.level == 0 && named(s.heading.as_deref()).is_none());
        out.push(Stretch {
            element: part.element.as_deref(),
            as_: Some(as_),
            name,
            heading: name,
            printed: part.printed,
            level: 1,
            depth: 1,
            blocks: own.map_or(&[], |s| s.blocks.as_slice()),
            makes: GeneratedPart::of_kind(as_).is_some(),
            made: own.and_then(|s| s.made.as_ref()),
            authors: own.map_or(&[], |s| s.authors.as_slice()),
            affiliation: own.and_then(|s| s.affiliation.as_deref()),
            subtitle: own.and_then(|s| s.subtitle.as_deref()),
            ..Default::default()
        });
        for s in part.sections.iter().skip(usize::from(own.is_some())) {
            let mut under = section(s);
            // It stands under the part, whose own text is the top of these.
            under.level = under.level.saturating_add(1);
            under.depth = under.depth.saturating_add(1);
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
            let back = |n: &usize| matches!(parts::place_of(&doc.parts[*n].as_), Place::Back);
            (0..doc.parts.len()).filter(|n| !back(n)).for_each(|n| part(n, &mut out));
            text(0, doc.sections.len(), &mut out);
            (0..doc.parts.len()).filter(back).for_each(|n| part(n, &mut out));
        }
    }
    out.extend(doc.boxed.iter().map(|s| Stretch { apart: true, ..section(s) }));
    settle(&mut out, design);
    for stretch in &mut out {
        stretch.heading = stretch.heading.filter(|_| stretch.is_printed(design));
    }
    out
}

/// Has the names printed that are to be by the design that holds within each element, where that is not the one of the
/// document.
pub(crate) fn print_names(row: &mut [Stretch], within: &Within) {
    for (n, stretch) in row.iter_mut().enumerate() {
        if let Some(design) = within.design(within.nth(n)).filter(|_| stretch.level > 0) {
            stretch.heading = stretch.name.filter(|_| stretch.is_printed(design));
        }
    }
}

/// Settles what each element is: the level as deep as it stands under what it
/// stands in, or what the writer set it as.
fn settle(row: &mut [Stretch], design: &Design) {
    // Those that the next may stand under, the nearest last: how deep each
    // stands, the level of what stands right under it, and how many clones that is in.
    let mut open: Vec<(u8, usize, u8)> = Vec::new();
    for stretch in row {
        while open.last().is_some_and(|over| over.0 >= stretch.depth) {
            open.pop();
        }
        // The text that stands in the document itself, over all that is in it, is no element of it.
        if stretch.depth == 0 && stretch.level == 0 {
            continue;
        }
        let (by_place, clones) = open.last().map_or((0, 0), |over| (over.1, over.2));
        stretch.clones = clones;
        if stretch.in_place {
            open.push((stretch.depth, by_place, clones + 1));
            continue;
        }
        let (is, under) = is_at(stretch.as_, by_place, design);
        // The levels are those of the document's own text.
        stretch.is = is.filter(|is| !stretch.apart || is.is_other());
        open.push((stretch.depth, under, clones));
    }
}

/// What an element is that stands under something whose own have this level, and the level of what stands under it.
fn is_at(set_as: Option<&str>, by_place: usize, design: &Design) -> (Option<Is>, usize) {
    match set_as.and_then(|id| design.is_of(id).map(|of| (id, of))) {
        Some((id, IsOf::Level(level))) => (Some(Is { id: id.into(), level: Some(level), like: None }), level + 1),
        Some((id, IsOf::Other(like))) => (Some(Is { id: id.into(), level: None, like }), like.unwrap_or(by_place) + 1),
        None => {
            let level = design.levels.len().checked_sub(1).map(|last| by_place.min(last));
            let id = |level: usize| design.levels[level].as_str().into();
            (level.map(|level| Is { id: id(level), level: Some(level), like: None }), by_place + 1)
        }
    }
}

/// The same of a text of its own (`own.rs`), the element at its top the first: its levels are counted from that, which
/// is itself of none and has no heading, but where its name is printed over it as where it stands in the tree.
pub(super) fn settle_levels(row: &mut [Stretch], design: &Design, heading: bool) {
    let Some((top, under)) = row.split_first_mut() else { return };
    if !heading {
        (top.level, top.heading) = (0, None);
        // One that the program makes is still that.
        top.is = top.is.take().filter(Is::is_other);
    } else if top.level == 0 {
        // What only boxes show is handed over at no level, with its name.
        top.level = 1;
        top.heading = top.name.filter(|_| top.is_printed(design));
    }
    // The first headings in it are as those of the first level.
    let least = under.iter().map(|stretch| stretch.level).min().unwrap_or(1);
    let mut open: Vec<(u8, usize)> = vec![(top.depth, 0)];
    for stretch in under {
        while open.len() > 1 && open.last().is_some_and(|over| over.0 >= stretch.depth) {
            open.pop();
        }
        let by_place = open.last().map_or(0, |over| over.1);
        let (is, below) = if stretch.in_place { (None, by_place) } else { is_at(stretch.as_, by_place, design) };
        open.push((stretch.depth, below));
        (stretch.is, stretch.level) = (is, stretch.level.saturating_sub(least) + 1);
        stretch.heading = stretch.name.filter(|_| stretch.is_printed(design));
    }
}

fn section(s: &Section) -> Stretch<'_> {
    let name = named(s.heading.as_deref());
    Stretch {
        element: s.element.as_deref(),
        as_: s.as_.as_deref(),
        name,
        heading: name.filter(|_| s.level > 0),
        printed: s.printed,
        is: None,
        level: s.level,
        depth: s.depth(),
        in_place: s.in_place,
        clones: 0,
        blocks: &s.blocks,
        makes: s.made.is_some(),
        made: s.made.as_ref(),
        authors: &s.authors,
        affiliation: s.affiliation.as_deref(),
        subtitle: s.subtitle.as_deref(),
        apart: false,
        by_tree: None,
    }
}

#[cfg(test)]
mod tests {
    use serde_json::{Value, json};

    use super::super::reading_tests::{THE_SEA, the_sea, tree};
    use super::*;

    /// What each element of a document is: its name, or a dash, with the id of what it is.
    fn settled(written: &str, design: Value) -> Vec<String> {
        let design: Design = serde_json::from_value(design).unwrap();
        let doc = tree(written, |_| vec![]);
        let of = |s: &Stretch| {
            let name = s.name.map_or("-".into(), plain);
            s.is.as_ref().map_or(name.clone(), |is| format!("{name}: {}", is.id))
        };
        in_order(&doc, &design).iter().map(of).collect()
    }

    #[test]
    fn an_element_is_the_level_as_deep_as_it_stands_or_what_it_is_set_as() {
        assert_eq!(
            settled(THE_SEA, the_sea()),
            [
                "Before all: preface",
                // What stands under an other part goes on from the level it is like.
                "Who helped: section",
                "Introduction: chapter",
                "Why: section",
                "Northern waters: part",
                "The tides: chapter",
                "High water: section",
                // One without a name is as deep as any other.
                "-: chapter",
                "Southern waters: part",
                "The shores: chapter",
                "In the end: chapter",
                "Winds by name: appendix",
                "In the north: section",
            ]
        );
    }

    #[test]
    fn deeper_than_the_last_level_is_the_last_and_an_id_that_is_not_there_does_nothing() {
        let written = "One\n  Two\n    Three : interlude\n      Four\nFive : Chapter\nSix : appendix\n  Seven";
        let found = settled(written, json!({"levels": ["chapter", "section"]}));
        assert_eq!(
            found,
            [
                "One: chapter",
                "Two: section",
                "Three: section",
                "Four: section",
                "Five: chapter",
                "Six: chapter",
                "Seven: section"
            ]
        );
        // An other part that is like no level: what is under it goes on from where it stands.
        let found = settled(written, json!({"levels": ["chapter", "section"], "others": ["appendix", "interlude"]}));
        assert_eq!(found[2..4], ["Three: interlude", "Four: section"]);
        assert_eq!(found[5..], ["Six: appendix", "Seven: section"]);
        // With no levels, only an other part is something.
        let found = settled(written, json!({"others": ["appendix"]}));
        assert_eq!(found, ["One", "Two", "Three", "Four", "Five", "Six: appendix", "Seven"]);
    }

    #[test]
    fn what_the_program_makes_is_an_other_part_wherever_it_stands() {
        let found = settled("Contents : contents\nThe sea\n  Its contents : contents", json!({"levels": ["chapter"]}));
        assert_eq!(found, ["Contents: contents", "The sea: chapter", "Its contents: contents"]);
    }

    /// An e-book takes its cover from one that is set as that, and it is on no page.
    #[test]
    fn a_cover_is_not_in_the_row_with_what_stands_under_it() {
        let found = settled("Outside : cover\n  Its back\nThe sea", json!({"levels": ["chapter", "section"]}));
        assert_eq!(found, ["The sea: chapter"]);
    }

    #[test]
    fn nothing_is_otherwise_when_the_levels_are_called_otherwise_or_the_language_is_another() {
        let mut design = the_sea();
        let before = settled(THE_SEA, design.clone());
        design["parts"]["chapter"] = json!({"called": "Kapittel"});
        design["parts"]["part"] = json!({"called": "Del"});
        assert_eq!(settled(THE_SEA, design.clone()), before);
        let design: Design = serde_json::from_value(design).unwrap();
        let mut doc = tree(&THE_SEA.replace("Northern waters", "Northern waters : Del"), |_| vec![]);
        doc.language = Some("nb".into());
        let row = in_order(&doc, &design);
        assert_eq!(row[4].is.as_ref().map(|is| &*is.id), Some("part"));
    }

    #[test]
    fn what_is_written_in_the_document_itself_is_no_element_of_a_level() {
        let design: Design = serde_json::from_value(json!({"levels": ["chapter"]})).unwrap();
        let mut doc = tree("-\n-\nThe sea", |_| vec![]);
        (doc.sections[0].level, doc.sections[0].depth) = (0, 0);
        let row = in_order(&doc, &design);
        assert_eq!(row.iter().map(|s| s.is.is_some()).collect::<Vec<_>>(), [false, true, true]);
    }
}
