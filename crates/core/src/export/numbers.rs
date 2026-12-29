//! The numbers of a text (`crates/document/src/numberings.rs`) for the kinds of file that have no pages of ours: counted
//! by the rule that the pages and the window count by, and put into the text where they stand.
//!
//! As a document is prepared, every number that is printed is made a place in the text ([`Inline::Place`]) that says what
//! it says and where it stands, so that whoever writes a paragraph has the numbers among its words. The numbering that
//! such a place names is the key that it has in the document, by which the form knows how its numbers look
//! ([`Form::numbered_by`](super::form::Form::numbered_by)). What only the pages know, the lines as they fall, is not among
//! them.

use std::collections::{HashMap, HashSet};

use serde_json::{Value, json};

use super::choices::{Beside, InLine, Way};
use super::form::{Numbered as Written, Side};
use super::frames::{Frame, about};
use super::on_pages::{MARK, Put, Puts};
use super::pandoc::{Converter, Flavour};
use crate::document::kinds::style_name;
use crate::document::numberings::{NumberAt, NumberPosition, NumberSaid, Numbered, Numbering, Numbers, Refers};
use crate::document::{Document, Inline, RefForm, Section, Step, walk_ways, walk_ways_mut};
use glaukopis_pages::{Design, Told};

/// The style of the words that the writer put in the margin beside a line, in Word and Writer.
pub(super) const ANNOTATION: &str = "Annotation";
/// What stands before words at the end of a line that are to come at a tab, in the same style as they: where that can be in
/// the margin is known when the file is set right.
pub(super) const AT_A_TAB: &str = "\u{a0}\u{a0}";

/// How far from where a line begins its words do, after a number that stands before them by a tab.
pub(super) const BEFORE_WORDS: f64 = 24.0;

/// A line, and what stands beside it: before its words, and after them.
#[derive(Default)]
pub(super) struct WithBeside<'l> {
    pub before: Vec<Value>,
    pub content: &'l [Inline],
    pub after: Vec<Value>,
}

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
pub(super) fn elements(doc: &Document) -> impl Iterator<Item = &Section> {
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

/// Puts the numbers into the text, and with them what the pages have to put there. Gives back what every cross-reference by a
/// numbering says, by what it points to and by the id of the numbering.
pub(super) fn written_into(doc: &mut Document, numbered: &Numbered, puts: &Puts) -> HashMap<(String, String), String> {
    let refers = refers(doc, numbered);
    let more = |element: Option<&str>, steps: &[Step]| -> &[(u32, Put)] {
        if puts.is_empty() {
            return &[];
        }
        puts.get(&(element.map(str::to_owned), steps.to_vec())).map_or(&[], Vec::as_slice)
    };
    let written = |content: &mut Vec<Inline>, element: Option<&str>, steps: &[Step]| {
        written(content, numbered, (element, steps), more(element, steps));
    };
    for part in &mut doc.parts {
        written(&mut part.title, part.element.as_deref(), &[Step::Name]);
    }
    for section in doc.parts.iter_mut().flat_map(|part| &mut part.sections).chain(&mut doc.sections) {
        let element = section.element.clone();
        if let Some(name) = &mut section.heading {
            written(name, element.as_deref(), &[Step::Name]);
        }
        walk_ways_mut(&mut section.blocks, &mut Vec::new(), &mut |steps, content| {
            written(content, element.as_deref(), steps);
        });
    }
    refers
}

/// The numbers of one paragraph, each put before what it is of; those of places, where they are; and what more there is to
/// put before letters of it.
fn written(
    content: &mut Vec<Inline>,
    numbered: &Numbered,
    (element, steps): (Option<&str>, &[Step]),
    more: &[(u32, Put)],
) {
    let printed = |one: &&NumberAt| one.number.printed.is_some();
    let every = numbered.numbers(element, steps);
    let all: Vec<&NumberAt> = every.iter().filter(printed).collect();
    // The lines that a numbering of lines counts, whether their numbers are printed or not: Word and Writer can be asked to
    // count them themselves. Those of the page are counted in a paragraph or not.
    let of_lines = |n: usize| {
        let of = &numbered.numberings()[n];
        (of.numbers == Numbers::PageLines && numbered.refers(element, steps, 0, &of.id) != Refers::Nothing).then_some(n)
    };
    let of_page: Vec<usize> = numbered.all_reaching(element).iter().filter_map(|n| of_lines(*n)).collect();
    let counts = |at: u32| -> Vec<usize> {
        let of_writer = every.iter().filter(|one| {
            one.at == at && one.number.label.is_some() && numbered.numberings()[one.n].numbers == Numbers::Lines
        });
        of_writer.map(|one| one.n).chain(of_page.iter().copied()).collect()
    };
    if more.is_empty()
        && all.is_empty()
        && of_page.is_empty()
        && every.is_empty()
        && !content.iter().any(|inline| matches!(inline, Inline::Place { .. }))
    {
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
        out.extend(counts(at).into_iter().map(|n| Inline::Place {
            numbering: numbered.key(n).to_owned(),
            said: NumberSaid { counted: Some(true), ..NumberSaid::default() },
            marks: Default::default(),
        }));
        out.extend(beside.into_iter().map(|one| place(one, Default::default())));
    };
    let mut more: Vec<(u32, Inline)> =
        more.iter().map(|(at, put)| (put.settled(content, *at), put.what.clone())).collect();
    more.sort_by_key(|(at, _)| *at);
    let mut more = more.into_iter().peekable();
    let mut all_of = std::mem::take(content).into_iter().peekable();
    let first = all_of.next_if(|inline| matches!(inline, Inline::LineMark { .. }));
    begin(at, first.clone(), &mut out);
    at += u32::from(first.is_some());
    while let Some(mut inline) = all_of.next() {
        let mut long = letters(&inline);
        while let Some((before, what)) = more.next_if(|(before, _)| *before < at + long) {
            if let Some(first) = before.checked_sub(at).and_then(|so_far| parted(&mut inline, so_far)) {
                long -= before - at;
                at = before;
                out.push(first);
            }
            out.push(what);
        }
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
    out.extend(more.map(|(_, what)| what));
    *content = out;
}

/// Parts some words after so many letters: gives back the first of them, and leaves the rest. Nothing where they do not
/// part there.
fn parted(inline: &mut Inline, after: u32) -> Option<Inline> {
    let Inline::Text { text, marks } = inline else { return None };
    let mut so_far = 0;
    let (at, _) = text.char_indices().find(|(_, c)| {
        so_far += c.len_utf16() as u32;
        so_far > after
    })?;
    if at == 0 {
        return None;
    }
    let rest = text.split_off(at);
    Some(Inline::Text { text: std::mem::replace(text, rest), marks: marks.clone() })
}

impl Put {
    /// The letter of a paragraph that it comes before: between two words where it is to stand there, before the next word or
    /// right after the last.
    fn settled(&self, content: &[Inline], at: u32) -> u32 {
        let Some(between) = self.between else { return at };
        // What is no text is neither a word nor a space.
        let letters: Vec<Option<char>> = content
            .iter()
            .flat_map(|inline| match inline {
                Inline::Text { text, .. } => {
                    text.chars().flat_map(|c| std::iter::repeat_n(Some(c), c.len_utf16())).collect()
                }
                _ => vec![None],
            })
            .collect();
        let of = |at: usize| letters.get(at).copied().flatten();
        let is_space = |at: usize| of(at).is_some_and(char::is_whitespace);
        let in_word = |c: Option<char>| c.is_some_and(|c| !c.is_whitespace());
        let mut at = at as usize;
        while at > 0 && in_word(of(at - 1)) && in_word(of(at)) {
            at += 1;
        }
        match between {
            InLine::Before => {
                while is_space(at) {
                    at += 1
                }
            }
            InLine::After => {
                while at > 0 && is_space(at - 1) {
                    at -= 1
                }
            }
        }
        at as u32
    }
}

/// Where what words may point to stands: the element, the way to the paragraph and the letter there. Of an element it is
/// its name.
type Stands<'a> = HashMap<&'a str, (Option<&'a str>, Vec<Step>, u32)>;

/// Shows each thing in a line, and in the notes in it, with the way to its paragraph and where it stands there.
pub(super) fn each<'a>(line: &'a [Inline], steps: &[Step], show: &mut dyn FnMut(&'a Inline, &[Step], u32)) {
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
    /// numbers. One that stands in a margin is as was chosen for its numbering in Word and Writer, and in no other file yet.
    pub(super) fn number(
        &self,
        key: &str,
        said: &NumberSaid,
        marks: &std::collections::BTreeMap<String, Value>,
    ) -> Vec<Value> {
        if let Some(mark) = key.strip_prefix(MARK) {
            return self.marked(mark);
        }
        let Some(number) = said.number.as_deref().filter(|number| !number.trim().is_empty()) else { return Vec::new() };
        if !matches!(said.position, Some(NumberPosition::Text | NumberPosition::Above)) {
            // One at a place in the midst of a line has its words there, whichever side of the line was chosen.
            let (before, after) = self.in_margin(key, number);
            return [before, after].concat();
        }
        let mut words = Vec::new();
        super::pandoc::tokens(&number.replace(' ', "\u{a0}"), &mut words);
        self.wrap(self.in_style_of_numbers(self.extras.form.numbered_by.get(key), words), marks)
    }

    /// A number that stands in a margin, as was chosen for its numbering: what of it comes before its line, and after it.
    fn in_margin(&self, key: &str, number: &str) -> (Vec<Value>, Vec<Value>) {
        let x = &self.extras;
        let nothing = Default::default;
        let Some(of) = x.form.numbered_by.get(key).filter(|_| x.has_styles() && !x.is_apart()) else {
            return nothing();
        };
        let Some(side) = of.side() else { return nothing() };
        let chosen = x.choices.numbering(key);
        match chosen.way {
            Way::Out => {
                *x.left_out.borrow_mut().numbers.entry(key.to_owned()).or_default() += 1;
                nothing()
            }
            Way::Counted => nothing(),
            Way::Line => self.set_off_in_line(number, &of.style, chosen, side),
            Way::Frames => (self.framed(number, &of.style, &of.margin_set, (side, of.gap)), Vec::new()),
        }
    }

    /// Words that stand before or after the words of their line, set off from these by a tab or by spaces. By a tab at
    /// the end of a line they come to stand in the margin, where they can (`word/right.rs`, `writer/content.rs`).
    fn set_off_in_line(&self, words: &str, style: &str, chosen: Beside, side: Side) -> (Vec<Value>, Vec<Value>) {
        let styled = |words: String| json!({"t": "Span", "c": [["", [], [["custom-style", style]]], [{"t": "Str", "c": words}]]});
        let usual = if matches!(side, Side::Left | Side::Inner) { InLine::Before } else { InLine::After };
        let spaces = |n: u8| json!({"t": "Str", "c": "\u{a0}".repeat(n.max(1).into())});
        let words = words.trim().to_owned();
        match (chosen.place.unwrap_or(usual), chosen.spaces) {
            (InLine::Before, None) => (vec![styled(words), self.tab()], Vec::new()),
            (InLine::Before, Some(n)) => (vec![styled(words), spaces(n)], Vec::new()),
            (InLine::After, None) => (Vec::new(), vec![styled(format!("{AT_A_TAB}{words}"))]),
            (InLine::After, Some(n)) => (Vec::new(), vec![spaces(n), styled(words)]),
        }
    }

    /// Words in a small text box in the margin, hung on the letter that comes next.
    fn framed(&self, words: &str, style: &str, set: &super::form::Set, (side, gap): (Side, f64)) -> Vec<Value> {
        let x = &self.extras;
        let text = &x.form.text.set;
        let size = if set.size > 0.0 { set.size } else { text.size };
        let frame = Frame::in_margin(side, gap, about(words.trim(), size), text.line.max(size * 1.2));
        x.frames.set(x.frames.get() + 1);
        let nth = x.frames.get();
        let (format, [open, close], paragraph, ends) = match x.flavour {
            Flavour::Docx => (
                "openxml",
                frame.word(nth, &x.form),
                format!("<w:p><w:pPr><w:pStyle w:val=\"Normal\"/><w:jc w:val=\"{}\"/></w:pPr>", frame.stands()),
                "</w:p>",
            ),
            _ => (
                "opendocument",
                frame.writer(nth, &x.form),
                format!("<text:p text:style-name=\"GkBox_{}\">", frame.stands()),
                "</text:p>",
            ),
        };
        let inner =
            vec![json!({"t": "Span", "c": [["", [], [["custom-style", style]]], [{"t": "Str", "c": words.trim()}]]})];
        super::pandoc::within(format, open + &paragraph, inner, &format!("{ends}{close}"))
    }

    /// A line with what stands beside it in Word and Writer: the numbers of the numberings that stand in a margin, which are
    /// first in it, and the words that the writer put there, each as was chosen.
    pub(super) fn beside_line<'l>(&self, content: &'l [Inline], margin: Option<&str>) -> WithBeside<'l> {
        let x = &self.extras;
        let mut out = WithBeside { content, ..WithBeside::default() };
        if !x.has_styles() {
            return out;
        }
        let is_beside = |inline: &&Inline| match inline {
            Inline::Place { said, .. } => said.counted.is_some() || said.position.and_then(Side::of).is_some(),
            _ => false,
        };
        let first = content.iter().take_while(is_beside).count();
        out.content = &content[first..];
        for inline in &content[..first] {
            let Inline::Place { numbering, said, .. } = inline else { continue };
            if said.counted.is_some() {
                // Told of a line that Word or Writer is to count: all others are told that they are not.
                if x.form.counted_by.as_ref() == Some(numbering) && !x.is_apart() {
                    let format = if x.flavour == Flavour::Docx { "openxml" } else { "opendocument" };
                    out.before.insert(0, json!({"t": "RawInline", "c": [format, "<!--gk:counted-->"]}));
                }
                continue;
            }
            let Some(number) = said.number.as_deref().filter(|number| !number.trim().is_empty()) else { continue };
            let (before, after) = self.in_margin(numbering, number);
            out.before.extend(before);
            out.after.extend(after);
        }
        let Some(margin) = margin.filter(|_| !x.is_apart()) else { return out };
        let (chosen, of) = (x.choices.annotations, &x.form.annotations);
        match chosen.way {
            Way::Out | Way::Counted => x.left_out.borrow_mut().annotations += 1,
            Way::Line => {
                // Words that the writer put beside a line come after it where nothing else is said.
                let chosen = Beside { place: chosen.place.or(Some(InLine::After)), ..chosen };
                let (before, after) = self.set_off_in_line(margin, ANNOTATION, chosen, of.side);
                out.before.extend(before);
                out.after.extend(after);
            }
            Way::Frames => out.before.extend(self.framed(margin, ANNOTATION, &of.set, (of.side, of.gap))),
        }
        out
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
        let refers = written_into(&mut doc, &numbered, &Puts::default());
        (doc, refers)
    }

    /// The lines of a paragraph, each number in brackets.
    fn said(block: &crate::document::Block) -> String {
        let crate::document::Block::Paragraph { content, .. } = block else { return String::new() };
        let one = |inline: &Inline| match inline {
            Inline::Text { text, .. } => text.clone(),
            Inline::Break => "/".into(),
            Inline::Place { said, .. } => said.number.as_ref().map(|n| format!("[{n}]")).unwrap_or_default(),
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
    fn what_the_pages_put_into_a_paragraph_stands_before_its_letter_or_between_two_words() {
        let of = |at: u32, sign: &str, between: Option<InLine>| {
            let said = NumberSaid { number: Some(sign.into()), ..NumberSaid::default() };
            (at, Put { what: Inline::Place { numbering: "x".into(), said, marks: Default::default() }, between })
        };
        let put = |more: &[(u32, Put)]| {
            let mut content = vec![text("One 😀 two"), Inline::Break, text("three")];
            let nothing = Numbered::of(&Document::default(), &[], &|_| true, &|_| None);
            written(&mut content, &nothing, (None, &[]), more);
            said(&para(content))
        };
        // The emoji counts two, and the break one.
        let all = [of(0, "a", None), of(6, "b", None), of(11, "c", None), of(u32::MAX, "d", None)];
        assert_eq!(put(&all), "[a]One 😀[b] two/[c]three[d]");
        // Within a word it comes after that: before the next, or right after its own.
        assert_eq!(put(&[of(1, "5", Some(InLine::Before))]), "One [5]😀 two/three");
        assert_eq!(put(&[of(1, "5", Some(InLine::After)), of(7, "6", Some(InLine::After))]), "One[5] 😀[6] two/three");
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
