//! What the window shows of the design of a document where its text is
//! written: not how it looks, which is on the pages, but the few things that
//! a text cannot be written without, the same as they are there.
//!
//! [`Shown`] is of the design alone. [`Numbers`] is of the document: the
//! number of every heading, figure, table, formula and count, told by the engine of
//! the pages, so that the list, the diagram and the text call a chapter what
//! the pages call it, and nothing is counted by two rules; what each element is,
//! a level or an other part, as the pages have it; and what the fields say
//! that tell of the document and of the element they stand in.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::{ANNOTATIONS_GAP, Form, Hung, NearerSaid, Ruled};
use crate::document::kinds::{self, OwnKind, Point};
use crate::document::numberings::Numbering;
use crate::document::{Document, NotePlace, Stand};
use crate::templates::Pages;
use glaukopis_pages::{Caps, Design, InTexts, Look, MadeLine, Nearer, Said, Sign, TEXT, Written};

/// A design as it is asked with: as the document holds it, the plain one
/// where it holds none, and what is said otherwise, one laid on the other.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DesignSaid {
    pub design: Option<Value>,
    pub changes: Vec<Said>,
    /// The kinds of paragraph and of words of the writer's own, for how each looks.
    pub kinds: Vec<OwnKind>,
}

impl DesignSaid {
    /// What cannot be read is passed over: the pages say it.
    fn read(&self) -> Design {
        let said = self.design.clone().unwrap_or_else(Design::plain_said);
        Design::with(said, &self.changes).map_or_else(|_| Design::plain(), |(design, _)| design)
    }
}

/// What a text shows of the design of its document. Lengths are in points.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Shown {
    /// The pages, as a list tells of them.
    pub pages: Pages,
    /// How far each step of Tab sets a paragraph in.
    pub step: f64,
    pub verse: ShownVerse,
    pub figures: ShownThings,
    pub tables: ShownThings,
    pub lines: ShownLines,
    /// Where a formula on a line of its own stands.
    pub equations: Stand,
    /// The styles of the design that a paragraph can be set in, as the text of
    /// a box is (`Design::text_styles`), by their names.
    pub styles: Vec<String>,
    /// How each kind of paragraph and of words is set on the pages, by its id,
    /// in what a text can show of it and where that is otherwise than the
    /// running text: of those that the document has, and of what every text has.
    pub kinds: BTreeMap<String, ShownKind>,
    /// The numberings of the document type, in their order.
    pub numberings: Vec<Numbering>,
}

/// What a text shows of how a kind is set: only what is otherwise than the running text.
#[derive(Debug, Clone, Default, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShownKind {
    #[serde(skip_serializing_if = "Option::is_none")]
    pub italic: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub bold: Option<bool>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub caps: Option<Caps>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub colour: Option<String>,
    /// What stands before its words and after them, as it is said: `@quotation-mark` is that of the language of the text.
    #[serde(skip_serializing_if = "String::is_empty")]
    pub sign_before: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub sign_after: String,
    /// Of a kind that makes a list, what stands before its points, by how deep they stand: the last holds for those
    /// that stand deeper too.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub signs: Vec<ShownSign>,
}

/// What stands before a point of a list: a sign; or a number as `form` writes one, by an example, and what is about it.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ShownSign {
    pub before: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub form: Option<char>,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub after: String,
}

impl ShownSign {
    /// Those of a kind, as far down as they are another.
    fn of(design: &Design, id: &str, own: &[OwnKind]) -> Vec<Self> {
        if kinds::point_of(id, own).is_none() {
            return Vec::new();
        }
        let at = |depth: u32| {
            let look = design.look(&design.paragraph(id, depth, own));
            if !look.numbered {
                return ShownSign { before: look.sign, form: None, after: String::new() };
            }
            let (before, form, after) = Sign::read(&look.sign, None).parts();
            ShownSign { before, form, after }
        };
        let mut signs: Vec<Self> = (1..=DEEPEST).map(at).collect();
        while signs.len() > 1 && signs[signs.len() - 1] == signs[signs.len() - 2] {
            signs.pop();
        }
        signs
    }
}

/// As deep as a paragraph can be set in, and the one that is not set in at all.
const DEEPEST: u32 = 9;

impl ShownKind {
    /// How a kind is set, against how the running text is.
    fn of(look: &Look, text: &Look, [before, after]: [&str; 2], signs: Vec<ShownSign>) -> Option<Self> {
        let bold = |look: &Look| look.weight >= 600;
        let other = |differs: bool| differs.then_some(());
        let shown = ShownKind {
            italic: other(look.italic != text.italic).map(|()| look.italic),
            bold: other(bold(look) != bold(text)).map(|()| bold(look)),
            caps: other(look.caps != text.caps).map(|()| look.caps),
            colour: other(!same_colour(&look.colour, &text.colour)).map(|()| look.colour.clone()),
            sign_before: before.to_owned(),
            sign_after: after.to_owned(),
            signs,
        };
        (shown != ShownKind::default()).then_some(shown)
    }
}

/// Whether two colours as a look has them are the same, however they are written.
fn same_colour(a: &str, b: &str) -> bool {
    a.trim().eq_ignore_ascii_case(b.trim())
}

/// What every text can have, whatever kinds its document has.
const OF_EVERY_TEXT: [&str; 6] = [
    Point::Sign.kind(),
    Point::Number.kind(),
    Point::Tick.kind(),
    kinds::CAPTION,
    kinds::TABLE_CAPTION,
    kinds::CAPTION_NUMBER,
];

/// How every kind is set, of those that are otherwise than the running text.
fn kinds_shown(design: &Design, own: &[OwnKind]) -> BTreeMap<String, ShownKind> {
    let text = design.look(&design.paragraph(TEXT, 0, own));
    let ids = OF_EVERY_TEXT.into_iter().chain([TEXT]).chain(own.iter().map(|kind| kind.id.as_str()));
    let shown = |id: &str| {
        let look = design.look(&design.of_kind(id, own));
        let is_of_words = kinds::is_of_words(id, own);
        // Words have what is said of their kind, and nothing that is said of the text about them.
        let about = if is_of_words {
            design.about_words(id, own)
        } else {
            [look.sign_before.as_str(), look.sign_after.as_str()]
        };
        ShownKind::of(&look, &text, about, ShownSign::of(design, id, own))
    };
    ids.filter_map(|id| Some((id.to_owned(), shown(id)?))).collect()
}

/// How far the writer's words in the margin are from the text on the side of the numbers: outside them.
const BESIDE_NUMBERS: f64 = 42.5;

/// How far from the text its numbers in a margin stand where it is shown without its pages, and the writer's words there.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShownVerse {
    /// The numbers, and the words: across from the numbers, and at their side, outside them.
    pub numbers_gap: f64,
    pub across_gap: f64,
    pub beside_gap: f64,
}

/// How pictures stand, or tables, of which nothing is said.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShownThings {
    pub stand: Stand,
    pub around: bool,
}

/// Which lines a table has, and whether its headings are bold.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ShownLines {
    pub top: bool,
    pub head: bool,
    pub foot: bool,
    pub rows: bool,
    pub columns: bool,
    pub sides: bool,
    pub bold: bool,
}

impl From<&Hung> for ShownThings {
    fn from(of: &Hung) -> Self {
        ShownThings { stand: of.stand, around: of.around }
    }
}

impl From<&Ruled> for ShownLines {
    fn from(of: &Ruled) -> Self {
        let Ruled { top, head, foot, rows, columns, sides, .. } = *of;
        ShownLines { top, head, foot, rows, columns, sides, bold: of.head_cell.bold }
    }
}

/// What a text shows of a design.
pub fn shown(said: DesignSaid) -> Shown {
    let design = said.read();
    let form = Form::of(&mut Document::default(), &design, &Nearer::default());
    Shown {
        pages: Pages::of_design(&design),
        step: form.text.step,
        verse: ShownVerse { numbers_gap: ANNOTATIONS_GAP, across_gap: ANNOTATIONS_GAP, beside_gap: BESIDE_NUMBERS },
        figures: (&form.figures).into(),
        tables: (&form.tables).into(),
        lines: (&form.ruled).into(),
        equations: form.equations,
        styles: design.text_styles(&said.kinds),
        kinds: kinds_shown(&design, &said.kinds),
        numberings: design.numberings(),
    }
}

/// A document of which the numbers are asked for. Its texts need not be in
/// it: the elements are, each with a name where it has one, and of what
/// stands in their texts whatever may be numbered, with an id, the words that
/// stand before a count, and the fields, each with an id too.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct NumbersAsked {
    pub document: Document,
    #[serde(flatten)]
    pub said: DesignSaid,
    /// What is said within elements of it; of one place alone, what is said of the name of an element, that it is to
    /// have no number, or how it is written, and what boxes of single pages show; and the designs of the elements that have
    /// a type of their own, which count by that where a box shows them.
    #[serde(flatten)]
    pub nearer: NearerSaid,
}

/// The numbers of a document as its pages print them.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Numbers {
    /// Of every element that has one, by its id.
    pub elements: BTreeMap<String, Written>,
    /// Of every figure, table, formula and count, by its id. One without a number
    /// has what such things are called.
    pub things: BTreeMap<String, Written>,
    /// What every other field says that has an id, by that. One that only the pages can tell of is not there.
    pub fields: BTreeMap<String, String>,
    /// What every element is that is of a level or an other part, by the id of that: `chapter`.
    pub is: BTreeMap<String, String>,
    pub notes: NotesCounted,
    /// What the program prints in every half title, title block and contents, line by line, by its id.
    pub made: BTreeMap<String, Vec<MadeLine>>,
    /// The elements that have a name which is not printed, by their ids.
    pub unprinted: Vec<String>,
}

/// How the pages count the notes, which the window adds up as they are written.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct NotesCounted {
    /// Where they stand of which nothing is said. Those that are said to stand at the other place are counted by themselves.
    pub at: NotePlace,
    /// The elements that they are counted from 1 again in, by their ids. Where that is on every page none is told: only
    /// the pages know it.
    pub anew: Vec<String>,
}

/// Tells the numbers of a document.
pub fn numbers(asked: NumbersAsked) -> Numbers {
    // What cannot be read of a design is passed over: the pages say it.
    let nearer = asked.nearer.laid(&mut Vec::new());
    let design = asked.said.read();
    let (told, InTexts { things, fields, made, unprinted }) =
        glaukopis_pages::told_where_written(&asked.document.for_readers(), &design, &nearer);
    let (mut elements, mut is, mut anew) = (BTreeMap::new(), BTreeMap::new(), Vec::new());
    for of in told {
        let Some(id) = of.element else { continue };
        if of.notes_anew {
            anew.push(id.clone());
        }
        if let Some(of_id) = of.is {
            is.entry(id.clone()).or_insert(of_id);
        }
        if let Some(number) = of.number {
            elements.entry(id).or_insert(number);
        }
    }
    let notes = NotesCounted { at: design.notes.at, anew };
    let (things, fields, made) =
        (things.into_iter().collect(), fields.into_iter().collect(), made.into_iter().collect());
    Numbers { elements, things, fields, is, notes, made, unprinted }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn asked(value: Value) -> NumbersAsked {
        serde_json::from_value(value).unwrap()
    }

    fn called(of: &BTreeMap<String, Written>) -> Vec<(&str, &str, &str)> {
        of.iter().map(|(id, w)| (id.as_str(), w.called.as_str(), w.number.as_str())).collect()
    }

    /// The example of the numbers: two chapters, the second with a figure
    /// in a section of it, a table whose caption has none and a formula, and an appendix.
    fn document() -> Value {
        let named = |element: &str, level: u8, blocks: Value| json!({"element": element, "level": level, "heading": [{"kind": "text", "text": "x"}], "blocks": blocks});
        let text = |text: &str| json!({"kind": "text", "text": text});
        let caption = |name: &str, content: Value| json!({"kind": "paragraph", "name": name, "content": content});
        let count = || json!({"kind": "field", "says": "count"});
        let picture = |id: &str| json!({"kind": "figure", "id": id, "file": ""});
        let said = || caption("caption", json!([text("Figur "), count(), text(". Skjoldet")]));
        let table = json!({"kind": "table", "id": "t"});
        let equation = |id: &str| json!({"kind": "equation", "id": id, "tex": "x"});
        json!({
            "language": "nb",
            "sections": [
                named("one", 1, json!([picture("f1"), said()])),
                named("two", 1, json!([])),
                named("deep", 2, json!([
                    picture("f2"), said(),
                    caption("table-caption", json!([text("Diktene")])), table,
                    equation("e"), caption("caption", json!([text("("), count(), text(")")])), equation("e0"),
                ])),
            ],
            "parts": [{"as": "appendix", "element": "last", "title": [{"kind": "text", "text": "x"}], "sections": []}],
            "order": [{"sections": [0, 3]}, {"part": 0}],
        })
    }

    #[test]
    fn the_numbers_are_those_of_the_pages() {
        let changes = json!([{"styles/heading/numbered": true}]);
        let now = numbers(asked(json!({"document": document(), "changes": changes})));
        assert_eq!(
            called(&now.elements),
            [("deep", "2.1", "2.1"), ("last", "A", "A"), ("one", "1", "1"), ("two", "2", "2")]
        );
        assert_eq!(
            called(&now.things),
            [("e", "(1)", "1"), ("e0", "", ""), ("f1", "Figur 1", "1"), ("f2", "Figur 2", "2"), ("t", "Tabell", "")]
        );
        // The words stand in the caption, and not before the image.
        assert_eq!(now.things["f2"].whole, "");
    }

    /// As the pages have it, where one name alone was said to have no number: the next has the number that it would have had.
    #[test]
    fn what_is_said_of_one_name_alone_is_in_the_numbers() {
        let changes = json!([{"styles/heading/numbered": true}]);
        let one = json!([{"id": "a", "element": "one", "on": "paragraph", "from": {"steps": ["name"], "at": 0}, "said": {"numbered": false}}]);
        let now = numbers(asked(json!({"document": document(), "changes": changes, "adjusted": one})));
        assert_eq!(called(&now.elements), [("deep", "1.1", "1.1"), ("last", "A", "A"), ("two", "1", "1")]);
    }

    /// Given a number by hand, a name has one where the document numbers none, the one of its place. Where
    /// what it stands under was given none, and in a preface, where nothing is counted, it has its own alone.
    #[test]
    fn a_name_alone_is_given_a_number() {
        let mut document = document();
        let under = json!({"element": "in", "level": 1, "heading": [{"kind": "text", "text": "x"}], "blocks": []});
        document["parts"] = json!([{"as": "preface", "element": "front", "title": [{"kind": "text", "text": "x"}], "sections": [under]}]);
        let told = |all: bool, said: &[(&str, bool)]| {
            let one = |(id, numbered): &(&str, bool)| json!({"id": id, "element": id, "on": "paragraph", "from": {"steps": ["name"], "at": 0}, "said": {"numbered": numbered}});
            let adjusted: Value = said.iter().map(one).collect();
            let changes = json!([{"styles/heading/numbered": all}]);
            let now = numbers(asked(json!({"document": document, "changes": changes, "adjusted": adjusted})));
            let written: Vec<_> = now.elements.iter().map(|(id, written)| format!("{id} {}", written.number)).collect();
            written.join(", ")
        };
        assert_eq!(told(false, &[]), "");
        assert_eq!(told(false, &[("two", true)]), "two 2");
        assert_eq!(told(false, &[("deep", true)]), "deep 2.1");
        assert_eq!(told(true, &[("two", false)]), "one 1");
        assert_eq!(told(true, &[("two", false), ("deep", true)]), "deep 1, one 1");
        assert_eq!(told(false, &[("in", true)]), "in 1");
    }

    /// What a cross-reference says in the text, held to what it says on the pages: `src/lib/figures/cross-references.test.ts`
    /// writes the document, as it is handed over for its numbers and for its pages, and holds what the text says to what
    /// is told of it here. Run with `CROSS_REFERENCES_WRITE=1` to write that anew, and look at it.
    #[test]
    fn a_cross_reference_says_the_same_on_the_pages_as_in_the_text() {
        let folder = concat!(env!("CARGO_MANIFEST_DIR"), "/../../tests/cross-references");
        let read = |name: &str| -> Value {
            serde_json::from_slice(&std::fs::read(format!("{folder}/{name}.json")).unwrap()).unwrap()
        };
        let mut written = read("written");
        let last = written["last"].take();
        let pages = asked(written["pages"].take());
        let nearer = pages.nearer.laid(&mut Vec::new());
        let set = glaukopis_pages::read(&pages.document, &pages.said.read(), &nearer, Default::default(), None);
        let mut said = Vec::new();
        set.each_text(&mut |place, text| {
            // Each of them is a paragraph by itself.
            let of_text = matches!(place.steps[..], [glaukopis_pages::Step::Block(_)]);
            if place.element.as_deref() == last.as_str() && of_text {
                let ready = &text.ready;
                let words = if ready.links.is_empty() { "?" } else { ready.text.as_str() };
                // The number of a page is known when the pages are made.
                let words = if ready.fields.is_empty() { words } else { "a page" };
                said.push(words.replace('\u{a0}', " "));
            }
        });
        let now = json!({"numbers": numbers(asked(written["asked"].take())), "said": said});
        if std::env::var_os("CROSS_REFERENCES_WRITE").is_some() {
            let text = serde_json::to_string_pretty(&now).unwrap();
            return std::fs::write(format!("{folder}/told.json"), text + "\n").unwrap();
        }
        assert_eq!(now, read("told"));
    }

    /// As the notes of the pages are counted: anew in each chapter, or in each element so deep, and nowhere where that
    /// is on every page, which only the pages know.
    #[test]
    fn it_is_told_where_the_notes_begin_again() {
        let told = |said: Value| {
            let levels = json!({"levels": ["chapter", "section"]});
            numbers(asked(json!({"document": document(), "changes": [levels, said]}))).notes
        };
        let of = |anew: &[&str]| anew.iter().map(|id| (*id).to_owned()).collect::<Vec<_>>();
        assert_eq!(told(json!({})), NotesCounted { at: NotePlace::Foot, anew: vec![] });
        assert_eq!(told(json!({"notes/again": "chapter"})).anew, of(&["one", "two", "last"]));
        assert_eq!(told(json!({"notes/again": "section"})).anew, of(&["one", "two", "deep", "last"]));
        assert_eq!(told(json!({"notes/again": "page"})).anew, of(&[]));
        assert_eq!(told(json!({"notes/at": "end"})).at, NotePlace::End);
    }

    #[test]
    fn it_is_told_what_each_element_is() {
        let now = numbers(asked(json!({"document": document(), "changes": [{"levels": ["chapter", "section"]}]})));
        let told: Vec<_> = now.is.iter().map(|(id, of)| (id.as_str(), of.as_str())).collect();
        for one in [("deep", "section"), ("one", "chapter"), ("two", "chapter")] {
            assert!(told.contains(&one), "{told:?}");
        }
        assert!(told.iter().any(|(_, of)| *of == "appendix"), "{told:?}");
        let plain = numbers(asked(json!({"document": document()})));
        assert!(plain.is.values().all(|of| of != "chapter"), "the plain design has no levels");
    }

    /// A count is told by its id as a figure is, an image that has no label by the count in what is kept with it, and
    /// any other field by what it says; one that asks for the page is told of nowhere.
    #[test]
    fn the_counts_and_what_fields_say_are_told() {
        let text = |text: &str| json!({"kind": "text", "text": text});
        let field = |id: &str, said: Value| {
            let mut field = json!({"kind": "field", "id": id});
            field.as_object_mut().unwrap().extend(said.as_object().unwrap().clone());
            field
        };
        let count = |id: &str| field(id, json!({"says": "count"}));
        let caption = |content: Value| json!({"kind": "paragraph", "name": "caption", "content": content});
        let of = |says: &str| json!({"says": says, "of": "chapter"});
        let blocks = |n: usize| {
            json!([
                {"kind": "figure", "id": format!("f{n}"), "file": ""},
                caption(json!([text("Figure "), field("", of("number")), text("."), count(&format!("c{n}"))])),
                {"kind": "paragraph", "content": [
                    text("("), field(&format!("r{n}"), json!({"says": "count", "written": "i"})),
                    field(&format!("name{n}"), of("name")), field(&format!("title{n}"), json!({"says": "title"})),
                    field(&format!("author{n}"), json!({"says": "author"})), field(&format!("page{n}"), json!({"says": "page"})),
                ]},
            ])
        };
        let chapter = |n: usize, name: &str| json!({"element": format!("e{n}"), "level": 1, "heading": [text(name)], "blocks": blocks(n)});
        let changes = json!([{
            "levels": ["chapter"],
            "parts/chapter/numbered": "always",
            "styles/heading-chapter/sign": "1",
            "styles/caption/withBefore": true,
        }]);
        let mut document = json!({
            "title": [text("The owl")],
            "contributors": [{"name": "A. Scholar"}],
            "sections": [chapter(1, "Waves"), chapter(2, "Tides")],
        });
        let now = numbers(asked(json!({"document": document, "changes": changes})));
        let figure = |n: &str| (format!("Figure {n}.1"), "1".to_owned());
        let told = |id: &str| (now.things[id].called.clone(), now.things[id].number.clone());
        assert_eq!((told("c1"), told("c2")), (figure("1"), figure("2")));
        assert_eq!((told("f1"), told("f2")), (figure("1"), figure("2")));
        // The image itself has nothing before it.
        assert_eq!((now.things["f1"].whole.as_str(), now.things["c1"].whole.as_str()), ("", "Figure 1.1"));
        assert_eq!((told("r1").0, told("r2").0), ("(i)".to_owned(), "(ii)".to_owned()));
        let said = |id: &str| now.fields.get(id).map(String::as_str);
        assert_eq!((said("name1"), said("name2")), (Some("Waves"), Some("Tides")));
        assert_eq!((said("title2"), said("author2"), said("page2")), (Some("The owl"), Some("A. Scholar"), None));
        // Of an anonymous document nobody is told.
        document["anonymous"] = true.into();
        let now = numbers(asked(json!({"document": document, "changes": changes})));
        assert_eq!(now.fields["author2"], "");
    }

    /// Where a text is written it is seen what the program prints in the elements that are there for that, without the
    /// numbers of pages.
    #[test]
    fn what_a_title_block_and_a_contents_print_is_told_line_by_line() {
        let part = |id: &str| json!({"as": id, "element": id, "title": [{"kind": "text", "text": "Its own name"}]});
        let named = |id: &str, level: u8| {
            json!({"element": id, "level": level, "depth": level,
                "heading": [{"kind": "text", "text": format!("Of {id}")}]})
        };
        let mut document = json!({
            "language": "en", "title": [{"kind": "text", "text": "The owl"}], "subtitle": "Essays",
            "contributors": [{"name": "A. Scholar", "affiliation": "Oslo"}, {"name": "B. Editor", "role": "editor"}],
            "parts": [part("half-title"), part("title-page"), part("contents"), part("preface")],
            "sections": [named("one", 1), named("in", 2), named("two", 1)],
            "order": [{"part": 0}, {"part": 1}, {"part": 2}, {"part": 3}, {"sections": [0, 3]}],
        });
        let told = |document: &Value| {
            let changes = json!([{"styles/heading/numbered": true}]);
            numbers(asked(json!({"document": document, "changes": changes}))).made
        };
        let made = told(&document);
        let words = |id: &str| made[id].iter().map(|line| line.words.as_str()).collect::<Vec<_>>();
        assert_eq!(words("half-title"), ["The owl"]);
        assert_eq!(words("title-page"), ["The owl", "Essays", "A. Scholar", "Oslo", "Edited by B. Editor"]);
        let entries: Vec<_> =
            made["contents"].iter().map(|line| (line.words.as_str(), line.level, line.element.as_deref())).collect();
        assert_eq!(
            entries,
            [
                ("Its own name", 1, Some("preface")),
                ("1 Of one", 1, Some("one")),
                ("1.1 Of in", 2, Some("in")),
                ("2 Of two", 1, Some("two")),
            ]
        );
        assert!(!made.contains_key("preface") && !made.contains_key("one"));
        // Of an anonymous document nobody is told here either.
        document["anonymous"] = true.into();
        let now: Vec<String> = told(&document)["title-page"].iter().map(|line| line.words.clone()).collect();
        assert_eq!(now, ["The owl", "Essays"]);
    }

    #[test]
    fn the_plain_design_numbers_no_names() {
        let now = numbers(asked(json!({"document": document()})));
        assert!(!now.elements.contains_key("one"), "the names of the plain design have no numbers");
    }

    #[test]
    fn a_text_is_shown_how_each_kind_is_set_where_that_is_otherwise_than_the_text() {
        let said = json!({
            "changes": [{"colours/accent": "#aa0000", "styles/quote/italic": true, "styles/k1/colour": "@accent", "styles/k2/weight": 700}],
            "kinds": [
                {"id": "quote", "name": "Quotation", "family": "paragraph", "basedOn": ""},
                {"id": "k1", "name": "Letter", "family": "paragraph", "basedOn": "quote"},
                {"id": "k2", "name": "Ship", "family": "words", "basedOn": ""},
                {"id": "k3", "name": "Plain", "family": "paragraph", "basedOn": "text"},
            ],
        });
        let first = shown(serde_json::from_value(said.clone()).unwrap());
        let now = &first;
        let (quote, letter) = (&now.kinds["quote"], &now.kinds["k1"]);
        // What it is based on, and its own over that.
        assert_eq!((quote.italic, quote.colour.as_deref()), (Some(true), None));
        assert_eq!((letter.italic, letter.colour.as_deref()), (quote.italic, Some("#aa0000")));
        assert_eq!((now.kinds["k2"].bold, now.kinds["k2"].italic), (Some(true), None));
        // As the text is, it is not told at all.
        assert!(!now.kinds.contains_key("k3") && !now.kinds.contains_key("text"));
        // What stands about its words, as it is said.
        let about =
            json!({"styles/k1/signAfter": "@quotation-mark", "styles/k2/based": "k1", "styles/text/signBefore": "("});
        let said = json!({"changes": [about], "kinds": said["kinds"]});
        let now = shown(serde_json::from_value(said).unwrap());
        let told = |id: &str| now.kinds.get(id).map(|kind| [kind.sign_before.as_str(), &kind.sign_after]);
        assert_eq!(told("k1"), Some(["(", "@quotation-mark"]), "a paragraph has what is said of the text");
        assert_eq!([told("k2"), told("k3")], [Some(["", "@quotation-mark"]), Some(["(", ""])]);
        assert_eq!(told("text"), Some(["(", ""]));
        let now = first;
        // Of what every text has it is told as well, and of a kind that the document does not have nothing.
        assert!(now.kinds.contains_key("caption-number") && !now.kinds.contains_key("epigraph"));
    }

    #[test]
    fn a_text_is_shown_what_it_is_written_with() {
        let plain = shown(DesignSaid::default());
        assert_eq!(plain.equations, Stand::Center);
        let said = json!([
            {"styles/table/lines": "rows columns", "numberings/l": {"numbers": "lines", "every": 10}},
            {"styles/figure/align": "end", "styles/figure/around": "square"},
        ]);
        let now = shown(serde_json::from_value(json!({"changes": said})).unwrap());
        assert_eq!(now.numberings.iter().map(|of| (of.id.as_str(), of.every())).collect::<Vec<_>>(), [("l", 10)]);
        assert!(now.verse.beside_gap > now.verse.across_gap && now.verse.across_gap == now.verse.numbers_gap);
        assert!(now.lines.rows && now.lines.columns && !now.lines.top);
        assert!(now.figures.stand == Stand::Right && now.figures.around);
    }
}
