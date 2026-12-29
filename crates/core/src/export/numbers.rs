//! The numbers of a text (`crates/document/src/numberings.rs`) for the kinds of file that have no pages of ours: counted
//! by the rule that the pages and the window count by, and put into the text where they stand.
//!
//! As a document is prepared, every number that is printed is made a place in the text ([`Inline::Place`]) that says what
//! it says and where it stands, so that whoever writes a paragraph has the numbers among its words. The numbering that
//! such a place names is the key that it has in the document, by which the form knows how its numbers look
//! ([`Form::numbered_by`](super::form::Form::numbered_by)). What only the pages know, the lines as they fall, is not among
//! them.

use std::collections::{HashMap, HashSet};

use serde_json::Value;

use super::form::Numbered as Written;
use super::pandoc::Converter;
use crate::document::kinds::style_name;
use crate::document::numberings::{NumberAt, NumberPosition, NumberSaid, Numbered, Numbering, Numbers, Refers};
use crate::document::{Document, Inline, RefForm, Section, Step, walk_ways, walk_ways_mut};
use glaukopis_pages::{Design, Told};

/// The document counted, as its pages count it before they are made.
pub(super) fn counted(doc: &Document, design: &Design, told: &[Told]) -> Numbered {
    let printed: HashSet<Option<&str>> = told.iter().filter(|t| t.printed).map(|t| t.element.as_deref()).collect();
    Numbered::of(doc, &design.numberings(), &|element| printed.contains(&element), &|_| None)
}

/// What the style of the numbers of each numbering is called in Word and Writer, by its name or by what it numbers; one
/// that is there already has a number after it.
pub(super) fn styles(numbered: &Numbered) -> Vec<String> {
    let mut taken: Vec<String> = Vec::new();
    for of in numbered.numberings() {
        let named = of.name.as_deref().map(str::trim).filter(|name| !name.is_empty());
        let name = format!("Number {}", named.map_or_else(|| numbers(of).to_owned(), style_name));
        let again = (2..).map(|n| format!("{name} {n}"));
        let is_free = |name: &String| !taken.iter().any(|other| other.eq_ignore_ascii_case(name));
        taken.push(std::iter::once(name.clone()).chain(again).find(is_free).expect("there is always another"));
    }
    taken
}

fn numbers(of: &Numbering) -> &'static str {
    match of.numbers {
        Numbers::Passages => "Passages",
        Numbers::Paragraphs => "Paragraphs",
        Numbers::Lines => "Lines",
        Numbers::PageLines => "Lines On The Page",
        Numbers::Places => "Places",
    }
}

/// Every element of a document with the name over it and its text.
fn elements(doc: &Document) -> impl Iterator<Item = &Section> {
    doc.parts.iter().flat_map(|part| &part.sections).chain(&doc.sections)
}

/// How many letters something takes in a line, as places in a text are counted: units of UTF-16, and one for what is no
/// text.
fn letters(inline: &Inline) -> u32 {
    match inline {
        Inline::Text { text, .. } => text.encode_utf16().count() as u32,
        _ => 1,
    }
}

/// Puts the numbers into the text. Gives back what every cross-reference by a numbering says, by what it points to and by
/// the id of the numbering.
pub(super) fn written_into(doc: &mut Document, numbered: &Numbered) -> HashMap<(String, String), String> {
    let refers = refers(doc, numbered);
    for part in &mut doc.parts {
        written(&mut part.title, numbered, part.element.as_deref(), &[Step::Name]);
    }
    for section in doc.parts.iter_mut().flat_map(|part| &mut part.sections).chain(&mut doc.sections) {
        let element = section.element.clone();
        if let Some(name) = &mut section.heading {
            written(name, numbered, element.as_deref(), &[Step::Name]);
        }
        walk_ways_mut(&mut section.blocks, &mut Vec::new(), &mut |steps, content| {
            written(content, numbered, element.as_deref(), steps);
        });
    }
    refers
}

/// The numbers of one paragraph, each put before what it is of; and those of places, where they are.
fn written(content: &mut Vec<Inline>, numbered: &Numbered, element: Option<&str>, steps: &[Step]) {
    let printed = |one: &&NumberAt| one.number.printed.is_some();
    let all: Vec<&NumberAt> = numbered.numbers(element, steps).iter().filter(printed).collect();
    if all.is_empty() && !content.iter().any(|inline| matches!(inline, Inline::Place { .. })) {
        return;
    }
    let is_place = |one: &NumberAt| numbered.numberings()[one.n].numbers == Numbers::Places;
    let place = |one: &NumberAt, marks| Inline::Place {
        numbering: numbered.key(one.n).to_owned(),
        said: NumberSaid {
            number: one.number.printed.clone(),
            position: Some(one.number.position),
            ..NumberSaid::default()
        },
        marks,
    };
    let order = numbered.all_reaching(element);
    let mut out = Vec::with_capacity(content.len() + all.len());
    let mut at = 0;
    // Where a line begins, the numbers of what begins there stand first in it, after what is said of the line.
    let begin = |at: u32, mark: Option<Inline>, out: &mut Vec<Inline>| {
        let mut here: Vec<&&NumberAt> = all.iter().filter(|one| !is_place(one) && one.at == at).collect();
        here.sort_by_key(|one| order.iter().position(|n| *n == one.n));
        let (above, beside): (Vec<_>, Vec<_>) =
            here.into_iter().partition(|one| one.number.position == NumberPosition::Above);
        for one in above {
            out.extend([place(one, Default::default()), Inline::Break]);
        }
        out.extend(mark);
        out.extend(beside.into_iter().map(|one| place(one, Default::default())));
    };
    let mut all_of = std::mem::take(content).into_iter().peekable();
    let first = all_of.next_if(|inline| matches!(inline, Inline::LineMark { .. }));
    begin(at, first.clone(), &mut out);
    at += u32::from(first.is_some());
    while let Some(inline) = all_of.next() {
        let long = letters(&inline);
        match inline {
            // One that has no number, or none that is printed, says nothing.
            Inline::Place { marks, .. } => {
                if let Some(one) = all.iter().find(|one| is_place(one) && one.at == at) {
                    out.push(place(one, marks));
                }
            }
            Inline::Break => {
                out.push(Inline::Break);
                let mark = all_of.next_if(|inline| matches!(inline, Inline::LineMark { .. }));
                let begins = at + 1;
                at += u32::from(mark.is_some());
                begin(begins, mark, &mut out);
            }
            other => out.push(other),
        }
        at += long;
    }
    *content = out;
}

/// Where what words may point to stands: the element, the way to the paragraph and the letter there. Of an element it is
/// its name.
type Stands<'a> = HashMap<&'a str, (Option<&'a str>, Vec<Step>, u32)>;

/// Shows each thing in a line, and in the notes in it, with the way to its paragraph and where it stands there.
fn each<'a>(line: &'a [Inline], steps: &[Step], show: &mut dyn FnMut(&'a Inline, &[Step], u32)) {
    let mut at = 0;
    for inline in line {
        show(inline, steps, at);
        if let Inline::Footnote { content, .. } = inline {
            let within: Vec<Step> = steps.iter().copied().chain([Step::Note(at)]).collect();
            each(content, &within, show);
        }
        at += letters(inline);
    }
}

fn refers(doc: &Document, numbered: &Numbered) -> HashMap<(String, String), String> {
    let mut stands: Stands = HashMap::new();
    let mut asked: HashSet<(&str, &str)> = HashSet::new();
    for section in elements(doc) {
        let element = section.element.as_deref();
        let mut show = |steps: &[Step], line| {
            each(line, steps, &mut |inline, steps, at| {
                if let Inline::CrossRef { target, form: RefForm::Numbering, numbering: Some(numbering), .. } = inline {
                    asked.insert((target, numbering));
                }
                if let Some(id) = target_of(inline) {
                    stands.entry(id).or_insert_with(|| (element, steps.to_vec(), at));
                }
            });
        };
        show(&[Step::Name], section.heading.as_deref().unwrap_or_default());
        walk_ways(&section.blocks, &mut Vec::new(), &mut show);
    }
    for id in elements(doc).filter_map(|section| section.element.as_deref()) {
        stands.entry(id).or_insert_with(|| (Some(id), vec![Step::Name], 0));
    }
    let says = |(target, numbering): (&str, &str)| {
        let (element, steps, at) = stands.get(target)?;
        let Refers::Says(said) = numbered.refers(*element, steps, *at, numbering) else { return None };
        Some(((target.to_owned(), numbering.to_owned()), said.to_owned()))
    };
    asked.into_iter().filter_map(says).collect()
}

/// The id by which words elsewhere point to some words, or to what stands among them, where that is made a target.
pub(super) fn target_of(inline: &Inline) -> Option<&str> {
    let marks = match inline {
        Inline::Text { marks, .. }
        | Inline::Field { marks, .. }
        | Inline::CrossRef { marks, .. }
        | Inline::Citation { marks, .. }
        | Inline::Math { marks, .. }
        | Inline::Place { marks, .. } => marks,
        _ => return None,
    };
    target_in(marks)
}

/// The same of the marks of some words.
pub(super) fn target_in(marks: &std::collections::BTreeMap<String, Value>) -> Option<&str> {
    marks.get("target")?.get("id")?.as_str().filter(|id| !id.is_empty())
}

impl Converter<'_> {
    /// A number of a numbering that stands in the text, or on a line of its own above it: words, in the style of its
    /// numbers. One that stands in a margin is in no file yet.
    pub(super) fn number(
        &self,
        key: &str,
        said: &NumberSaid,
        marks: &std::collections::BTreeMap<String, Value>,
    ) -> Vec<Value> {
        let Some(number) = said.number.as_deref().filter(|number| !number.trim().is_empty()) else { return Vec::new() };
        if !matches!(said.position, Some(NumberPosition::Text | NumberPosition::Above)) {
            return Vec::new();
        }
        let mut words = Vec::new();
        super::pandoc::tokens(&number.replace(' ', "\u{a0}"), &mut words);
        self.wrap(self.in_style_of_numbers(self.extras.form.numbered_by.get(key), words), marks)
    }

    fn in_style_of_numbers(&self, of: Option<&Written>, words: Vec<Value>) -> Vec<Value> {
        let Some(of) = of else { return words };
        self.styled_words(&of.style, &of.set, words)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::document::fixtures::{kind, lines, mark, para, text};
    use crate::document::numberings::NumberingHanded;
    use serde_json::json;

    /// A document of these blocks with these numberings, with its numbers put into its text.
    fn put(numberings: Value, blocks: Vec<crate::document::Block>) -> (Document, HashMap<(String, String), String>) {
        let handed: Vec<NumberingHanded> = serde_json::from_value(numberings).unwrap();
        let section = Section {
            level: 1,
            element: Some("a".into()),
            blocks,
            numbered: handed.iter().map(|one| one.key.clone()).collect(),
            ..Section::default()
        };
        let mut doc = Document { sections: vec![section], numberings: handed, ..Document::default() };
        let numbered = counted(&doc, &Design::plain(), &[]);
        let refers = written_into(&mut doc, &numbered);
        (doc, refers)
    }

    /// The lines of a paragraph, each number in brackets.
    fn said(block: &crate::document::Block) -> String {
        let crate::document::Block::Paragraph { content, .. } = block else { return String::new() };
        let one = |inline: &Inline| match inline {
            Inline::Text { text, .. } => text.clone(),
            Inline::Break => "/".into(),
            Inline::Place { said, .. } => format!("[{}]", said.number.clone().unwrap_or_default()),
            Inline::LineMark { .. } => "|".into(),
            _ => "?".into(),
        };
        content.iter().map(one).collect()
    }

    #[test]
    fn each_number_stands_first_in_its_line_and_that_of_a_place_where_it_was_put() {
        let numberings = json!([
            {"key": "a/l", "id": "l", "numbers": "lines", "every": 2, "position": "text"},
            {"key": "a/p", "id": "p", "numbers": "paragraphs", "position": "above"},
            {"key": "a/v", "id": "v", "numbers": "places"},
        ]);
        let blocks = vec![
            lines("line", vec![(None, "one"), (Some(mark().indent(1).done()), "two"), (None, "three")]),
            para(vec![text("In the "), Inline::place("v"), text("beginning, "), Inline::place("v"), text("and")]),
        ];
        let (doc, _) = put(numberings, blocks);
        let all: Vec<String> = doc.sections[0].blocks.iter().map(said).collect();
        assert_eq!(all, ["[1]/one/|[2]two/three", "[2]/[4]In the [1]beginning, [2]and"]);
    }

    #[test]
    fn a_cross_reference_by_a_numbering_says_the_number_of_where_its_target_stands() {
        let target = |words: &str| Inline::Text {
            text: words.into(),
            marks: [("target".to_owned(), json!({"id": "t"}))].into(),
        };
        let points = Inline::CrossRef {
            target: "t".into(),
            form: RefForm::Numbering,
            numbering: Some("p".into()),
            marks: Default::default(),
        };
        let blocks = vec![para(vec![text("One "), points]), kind("quote", vec![text("Two "), target("the wrath")])];
        let (_, refers) = put(json!([{"key": "a/p", "id": "p", "numbers": "paragraphs"}]), blocks);
        assert_eq!(refers[&("t".to_owned(), "p".to_owned())], "2");
    }
}
