//! The window is held to the same list (`src/lib/project/model/numberings.test.ts`), whose short form is written out
//! here as it is there.

use serde_json::{Value, json};

use super::*;
use crate::fixtures::{all_kinds, field, kind, text};
use crate::{Block, Cell, Document, Inline, Part, Says, Section, Step, Table};

fn numbering(said: Value) -> Numbering {
    serde_json::from_value(said).unwrap()
}

/// Words of the list, with `{V}` for a place of a numbering, and `{V=17}` for one with something typed.
fn words(words: &str) -> Vec<Inline> {
    let mut out = Vec::new();
    for (nth, piece) in words.split('{').enumerate() {
        let (place, after) =
            if nth == 0 { (None, piece) } else { piece.split_once('}').map(|(p, a)| (Some(p), a)).unwrap() };
        if let Some(place) = place {
            let (id, typed) = place.split_once('=').map_or((place, None), |(id, typed)| (id, Some(typed.to_owned())));
            let said = NumberSaid { number: typed, ..Default::default() };
            out.push(Inline::Place { numbering: id.into(), said, marks: Default::default() });
        }
        if !after.is_empty() {
            out.push(text(after));
        }
    }
    out
}

fn mark(numbers: Value) -> Inline {
    serde_json::from_value(json!({"kind": "linemark", "numbers": numbers})).unwrap()
}

fn blocks(short: &Value) -> Vec<Block> {
    short.as_array().unwrap().iter().map(block).collect()
}

fn block(short: &Value) -> Block {
    if let Some(left) = short.get("left") {
        return Block::Parallel { left: blocks(left), right: blocks(&short["right"]) };
    }
    if short.get("figure").is_some() {
        return serde_json::from_value(json!({"kind": "figure", "file": ""})).unwrap();
    }
    if let Some(rows) = short.get("cells") {
        let cell = |cell: &Value| Cell { content: blocks(cell), ..Default::default() };
        let row = |row: &Value| row.as_array().unwrap().iter().map(cell).collect();
        return Block::Table(Table { rows: rows.as_array().unwrap().iter().map(row).collect(), ..Default::default() });
    }
    let mut content = Vec::new();
    for (nth, line) in short["l"].as_array().unwrap().iter().enumerate() {
        content.extend((nth > 0).then_some(Inline::Break));
        content.extend(line.get("s").map(|said| mark(said.clone())));
        content.extend(words(line.as_str().or(line["w"].as_str()).unwrap()));
    }
    let mut out = kind(short.get("k").map_or("text", |kind| kind.as_str().unwrap()), content);
    if let Block::Paragraph { numberings, .. } = &mut out {
        *numberings = short.get("turn").map(|on| serde_json::from_value(on.clone()).unwrap()).unwrap_or_default();
    }
    out
}

/// A number as the list says it: the numbering, the number or `-`, what is printed, and what a cross-reference says where
/// that is another.
fn said(of: &Numbering, number: &Number) -> String {
    let printed = number.printed.as_ref().map(|printed| format!("={printed}")).unwrap_or_default();
    let refers = of.refers.as_ref().and(number.label.as_ref()).map(|_| format!(" ({})", number.refers));
    format!("{} {}{printed}{}", of.id, number.label.as_deref().unwrap_or("-"), refers.unwrap_or_default())
}

/// The texts of the list are elements by their numbers there.
#[test]
fn all_is_counted_as_the_window_counts_it() {
    let lists: Value = serde_json::from_str(include_str!("../../../../tests/numberings.json")).unwrap();
    for list in lists.as_array().unwrap() {
        let of = &list["of"];
        let all = list["numberings"].as_array().unwrap().iter();
        let numberings: Vec<NumberingHanded> = all.map(|of| handed(of["id"].as_str().unwrap(), of.clone())).collect();
        let texts = list["texts"].as_array().unwrap();
        let ids: Vec<String> = (0..texts.len()).map(|n| n.to_string()).collect();
        let written: Vec<Vec<Block>> = texts.iter().map(|of| blocks(of.get("text").unwrap_or(of))).collect();
        let keys: Vec<String> = numberings.iter().map(|one| one.key.clone()).collect();
        let reach = |of: &Value| of.get("reach").map(|reach| serde_json::from_value(reach.clone()).unwrap());
        let reach: Vec<Vec<String>> = texts.iter().map(|of| reach(of).unwrap_or(keys.clone())).collect();
        let texts: Vec<TextIn> = (0..texts.len())
            .map(|n| TextIn {
                element: Some(&ids[n]),
                blocks: &written[n],
                heading: texts[n].get("heading").is_some(),
                numbered: &reach[n],
                ..Default::default()
            })
            .collect();
        let numbered = Numbered::of_texts(&texts, &numberings, &[], &all_kinds());
        let number = |one: &NumberAt| said(&numbered.numberings()[one.n], &one.number);
        let got: Vec<Vec<String>> =
            numbered.texts().iter().map(|text| text.all_numbers().iter().map(number).collect()).collect();
        assert_eq!(json!(got), list["numbers"], "{of}");
        for asked in list.get("asked").map(|asked| asked.as_array().unwrap()).into_iter().flatten() {
            let (text, steps, at, id, says): (usize, Vec<Step>, u32, String, Option<String>) =
                serde_json::from_value(asked.clone()).unwrap();
            let refers = numbered.refers(Some(&ids[text]), &steps, at, &id);
            let refers = if let Refers::Says(says) = refers { Some(says) } else { None };
            assert_eq!(refers, says.as_deref(), "{of}: {asked}");
        }
    }
}

#[test]
fn what_cannot_be_read_takes_nothing_else_with_it() {
    let of =
        numbering(json!({"id": "L", "numbers": "page-lines", "every": "x", "position": "under", "again": {"at": "C"},
        "kinds": {"text": false, "line": 3}, "chosen": 1, "form": "a", "look": {"size": 7}, "fromParagraph": true}));
    let kinds = BTreeMap::from([("text".to_owned(), false)]);
    let said = json!({"size": 7}).as_object().cloned().unwrap();
    let is = Numbering {
        kinds,
        form: Some("a".into()),
        look: said,
        from_paragraph: true,
        ..Numbering::new("L", Numbers::PageLines)
    };
    assert_eq!(of, Numbering { again: Some(NumbersAgain::At("C".into())), ..is });
    assert_eq!((of.every(), of.position(), of.step()), (5, NumberPosition::Left, 1));
    // One of which it is not known what it numbers is none, and the others stand.
    let doc: Document = serde_json::from_value(json!({"title": [], "references": [], "sections": [
        {"level": 0, "heading": null, "numbered": ["a/L"], "numbersOff": ["T"], "blocks": [{"kind": "paragraph",
            "numberings": {"L": {"from": true, "after": "x"}, "M": "x", "N": {"from": 3}, "O": true}, "content": [
            {"kind": "linemark", "numbers": {"L": {"number": "4", "shown": "x", "joined": true}, "M": 7}},
            {"kind": "place", "numbering": "V", "said": {"again": false}}, {"kind": "place", "numbering": "V", "said": 5}]}]}],
        "numberings": [{"key": "a/K", "id": "K", "numbers": "words"}, {"key": "a/L", "id": "L", "numbers": "lines", "again": "page"}]}))
    .unwrap();
    assert_eq!(doc.numberings.iter().map(|one| one.key.as_str()).collect::<Vec<_>>(), ["a/L"]);
    assert!(doc.numberings[0].of.is_of_pages(&[]));
    // Written again, all says what it says and nothing more.
    let again = serde_json::to_value(&doc.sections[0]).unwrap();
    assert_eq!((&again["numbered"], &again["numbersOff"]), (&json!(["a/L"]), &json!(["T"])));
    let paragraph = json!({"kind": "paragraph", "name": "text", "indent": 0, "numberings": {"L": {"from": true}}, "content": [
        {"kind": "linemark", "numbers": {"L": {"number": "4", "joined": true}}},
        {"kind": "place", "numbering": "V", "said": {"again": false}}, {"kind": "place", "numbering": "V"}]});
    assert_eq!(again["blocks"][0], paragraph);
    let handed = serde_json::to_value(&doc.numberings[0]).unwrap();
    assert_eq!(handed, json!({"key": "a/L", "id": "L", "numbers": "lines", "again": "page"}));
}

/// A number that was typed is never written out in more letters than anyone could read.
#[test]
fn a_number_too_large_for_letters_is_in_digits() {
    let of = |form: &str| Numbering { form: Some(form.into()), ..Numbering::new("P", Numbers::Paragraphs) };
    let after = |typed: &str, of: &Numbering| read_number(typed, of).map(|read| write_number(&read.raised(1)));
    assert_eq!(after("999999999999", &of("a")).as_deref(), Some("1000000000000"));
    assert_eq!(after("3998", &of("I")).as_deref(), Some("MMMCMXCIX"));
    assert_eq!(after("9007199254740992", &of("1")), None);
    assert_eq!(after("§5", &of("1")).as_deref(), Some("§6"));
}

const B0: &[Step] = &[Step::Block(0)];
const B1: &[Step] = &[Step::Block(1)];

fn section(element: &str, level: u8, name: &str, numbered: &[&str], blocks_: Value) -> Section {
    Section {
        level,
        depth: level,
        heading: (!name.is_empty()).then(|| vec![text(name)]),
        element: Some(element.into()),
        numbered: numbered.iter().map(|key| (*key).to_owned()).collect(),
        blocks: blocks(&blocks_),
        ..Default::default()
    }
}

fn handed(key: &str, said: Value) -> NumberingHanded {
    NumberingHanded { key: key.into(), of: numbering(said) }
}

fn labels(of: &Numbered, element: &str, steps: &[Step]) -> Vec<String> {
    let said = |one: &NumberAt| said(&of.numberings()[one.n], &one.number);
    of.numbers(Some(element), steps).iter().map(said).collect()
}

#[test]
fn a_document_is_counted_through_its_parts_and_its_text_and_what_a_box_shows_by_itself() {
    let mut doc = Document {
        numberings: vec![handed("p/P", json!({"id": "P", "numbers": "paragraphs"}))],
        parts: vec![
            Part {
                as_: "cover".into(),
                element: Some("c".into()),
                sections: vec![section("c", 0, "", &["p/P"], json!([{"l": ["x"]}]))],
                ..Default::default()
            },
            Part {
                as_: "appendix".into(),
                element: Some("a".into()),
                title: vec![text("Winds")],
                // It has no text of its own, and its name is counted all the same.
                numbers_off: vec!["T".into()],
                sections: vec![section("b", 1, "North", &["p/P"], json!([{"l": ["x"]}]))],
                ..Default::default()
            },
        ],
        sections: vec![
            section("d", 0, "", &["p/P"], json!([{"l": ["x"]}, {"l": ["y"]}])),
            section("e", 1, "One", &[], json!([{"l": ["x"]}])),
        ],
        boxed: vec![
            Section { depth: 1, ..section("f", 0, "Head", &["p/P"], json!([{"l": ["x"]}])) },
            Section { depth: 2, ..section("g", 1, "", &["p/P"], json!([{"l": ["x"]}])) },
            Section { depth: 1, ..section("h", 0, "", &["p/P"], json!([{"l": ["x"]}])) },
        ],
        ..Default::default()
    };
    let of_type = [numbering(json!({"id": "T", "numbers": "lines", "every": 1, "kinds": {"heading": true}}))];
    let count = |doc: &Document| Numbered::of(doc, &of_type, &|element| element != Some("e"), &|_| None);
    let of = count(&doc);
    assert_eq!(labels(&of, "d", B1), ["P 2=2", "T 2=2"].map(String::from).into_iter().rev().collect::<Vec<_>>());
    // The numbering of the element does not reach the next, and the name of that is not printed.
    assert_eq!((labels(&of, "e", &[Step::Name]).len(), labels(&of, "e", B0)), (0, vec!["T 3=3".to_owned()]));
    assert_eq!((labels(&of, "a", &[Step::Name]).len(), labels(&of, "b", &[Step::Name])), (0, vec!["T 4=4".to_owned()]));
    assert_eq!(labels(&of, "b", B0), ["T 5=5", "P 3=3"]);
    assert!(labels(&of, "c", B0).is_empty(), "a cover is on no page");
    let boxed = ["f", "g", "h"].map(|element| labels(&of, element, B0).join(" "));
    assert_eq!(boxed, ["P 1=1", "P 2=2", "P 1=1"]);
    assert!(labels(&of, "f", &[Step::Name]).is_empty(), "the name of what a box shows is a title");
    // The order of the tree, where it is said.
    doc.order = Some(vec![crate::Placed::Part(1), crate::Placed::Sections(0, 2)]);
    assert_eq!(labels(&count(&doc), "b", B0), ["T 2=2", "P 1=1"]);
}

/// Of a paragraph of an element, the letters its lines begin with and their pages.
type Lines<'a> = (&'a str, Vec<Step>, Vec<(u32, u32)>);

/// Where a text fell on pages.
#[derive(Default)]
struct Fell<'a> {
    lines: Vec<Lines<'a>>,
    /// How many paragraphs the program made of each element.
    made: Vec<(&'a str, u32)>,
    /// The notes at the end after the text of an element: where each is called.
    notes: Vec<(&'a str, &'a str, Vec<Step>)>,
    boxed: Vec<&'a str>,
}

impl OnPages for Fell<'_> {
    fn boxed(&self, element: Option<&str>) -> Option<usize> {
        self.boxed.iter().position(|id| Some(*id) == element)
    }

    fn lines(&self, element: Option<&str>, steps: &[Step]) -> Vec<LineOnPage> {
        let its = self.lines.iter().find(|(id, way, _)| element == Some(*id) && way == steps);
        let line = |&(from, page): &(u32, u32)| LineOnPage { from, key: from, page, blank: false, on: false };
        its.map(|(.., lines)| lines.iter().map(line).collect()).unwrap_or_default()
    }

    fn made(&self, element: Option<&str>) -> Vec<Vec<Step>> {
        let made = self.made.iter().find(|(id, _)| Some(*id) == element);
        (0..made.map_or(0, |of| of.1)).map(|n| vec![Step::Made(n)]).collect()
    }

    fn notes(&self, element: Option<&str>) -> Vec<(Option<String>, Vec<Step>)> {
        let here = self.notes.iter().filter(|(after, ..)| Some(*after) == element);
        here.map(|(_, called_in, steps)| (Some((*called_in).to_owned()), steps.clone())).collect()
    }
}

fn paragraphs(of: &Numbered, element: &str, count: u32) -> Vec<String> {
    (0..count).flat_map(|n| labels(of, element, &[Step::Block(n)])).collect()
}

/// A document of two elements, each with this text, whose type has these numberings.
fn twice(of_type: Value, blocks: &Value) -> Numbered {
    let of_type: Vec<Numbering> = serde_json::from_value(of_type).unwrap();
    let sections = ["a", "b"].map(|id| section(id, 1, "", &[], blocks.clone())).to_vec();
    Numbered::of(&Document { sections, ..Default::default() }, &of_type, &|_| true, &|_| None)
}

#[test]
fn the_lines_of_the_page_are_counted_when_the_pages_are_made() {
    let numbered = |again: Value, blocks: Value| {
        let lines = json!({"id": "G", "numbers": "page-lines", "every": 1, "again": again, "refers": "%{C} %n"});
        twice(json!([lines, {"id": "C", "numbers": "places"}]), &blocks)
    };
    // Its letters, and where its lines begin: *One line*, *and another,* and *and more*.
    let lines = |id| (id, B0.to_vec(), vec![(0, 1), (10, 1), (24, 2)]);
    let all = Fell { lines: vec![lines("a"), lines("b")], ..Default::default() };
    let of = numbered(json!("never"), json!([{"l": ["One line {C}and {G=9}another, and {G}more"]}]));
    assert!(of.is_of_pages());
    assert_eq!(labels(&of, "a", B0), ["C 1=1"], "nothing is said of them before that");
    assert_eq!(of.refers(Some("a"), B0, 12, "G"), Refers::Waits);
    assert_eq!(of.instead(Some("a"), 0, true), "00 000");
    let on = of.on_pages(&all);
    assert_eq!(labels(&on, "a", B0), ["G 1=1 ( 1)", "C 1=1", "G 9=9 (1 9)", "G 10=10 (1 10)"]);
    assert_eq!(labels(&on, "b", B0), ["G 11=11 (1 11)", "C 2=2", "G 9=9 (2 9)", "G 10=10 (2 10)"]);
    // By the place, what is said of the line is changed; where there is none, by the letter that it begins with.
    let at = |nth: usize| (on.numbers(Some("a"), B0)[nth].at, on.numbers(Some("a"), B0)[nth].from);
    assert_eq!((at(0), at(2)), ((0, 0), (14, 10)));
    let refers = |at| on.refers(Some("a"), B0, at, "G");
    assert_eq!((refers(12), refers(9)), (Refers::Says("1 9"), Refers::Says(" 1")));
    // It begins again at the place, which stands where the second line begins.
    let on = numbered(json!({"at": "C"}), json!([{"l": ["One line {C}and another, and more"]}])).on_pages(&all);
    assert_eq!(labels(&on, "b", B0), ["G 3=3 (1 3)", "C 2=2", "G 1=1 (2 1)", "G 2=2 (2 2)"]);
    // On each page, though another text of the page comes between.
    let lines = |id| (id, B0.to_vec(), vec![(0, 1), (9, 2)]);
    let all = Fell { lines: vec![lines("a"), lines("b")], ..Default::default() };
    let on = numbered(json!("page"), json!([{"l": ["One line and another, and more"]}])).on_pages(&all);
    let both = ["a", "b"].map(|element| labels(&on, element, B0).concat());
    assert_eq!(both, ["G 1=1 ( 1)G 1=1 ( 1)", "G 2=2 ( 2)G 2=2 ( 2)"]);
}

/// What the program makes is counted as text, a note at the end where notes are ticked, and what stands in a box by a
/// numbering that reaches nothing else.
#[test]
fn the_lines_of_the_page_are_those_of_its_running_text() {
    let mut doc = Document {
        numberings: vec![handed("b/H", json!({"id": "H", "numbers": "page-lines", "every": 1}))],
        sections: ["a", "b", "c"].map(|id| section(id, 1, "", &[], json!([{"l": ["words"]}]))).to_vec(),
        ..Default::default()
    };
    doc.sections[1].numbered = vec!["b/H".into()];
    let line = |id, steps: &[Step]| (id, steps.to_vec(), vec![(0, 1)]);
    let note = vec![Step::Block(0), Step::Note(2)];
    let fell = Fell {
        lines: vec![line("a", B0), line("b", B0), line("c", B0), line("c", &[Step::Made(0)]), line("a", &note)],
        made: vec![("c", 1)],
        notes: vec![("c", "a", note.clone())],
        boxed: vec!["b"],
    };
    for (kinds, of_note) in [(json!({}), vec![]), (json!({"note": true}), vec!["G 4=4".to_owned()])] {
        let of_type = numbering(json!({"id": "G", "numbers": "page-lines", "every": 1, "kinds": kinds}));
        let on = Numbered::of(&doc, &[of_type], &|_| true, &|_| None).on_pages(&fell);
        assert_eq!([labels(&on, "a", B0), labels(&on, "b", B0)], [["G 1=1"], ["H 1=1"]]);
        assert_eq!([labels(&on, "c", &[Step::Made(0)]), labels(&on, "c", B0)], [["G 2=2"], ["G 3=3"]]);
        assert_eq!(labels(&on, "a", &note), of_note);
    }
}

/// What the program makes of an element is counted as the numbering stands where the text of the element begins, and a
/// note at the end as it stands at the end of the text that the note is called in.
#[test]
fn the_lines_of_the_page_are_counted_where_their_numbering_is_on() {
    let lines = json!({"id": "G", "numbers": "page-lines", "every": 1, "again": "start", "kinds": {"note": true}});
    let stop = json!([{"l": ["x"]}, {"l": ["y"], "turn": {"G": {"from": false}}}]);
    let start = json!([{"l": ["x"]}, {"l": ["y"], "turn": {"G": {"from": true}}}]);
    let sections = vec![
        section("a", 1, "", &[], stop),
        section("b", 1, "", &[], start),
        section("c", 1, "", &[], json!([{"l": ["x"]}])),
    ];
    let of = Numbered::of(&Document { sections, ..Default::default() }, &[numbering(lines)], &|_| true, &|_| None);
    let line = |id, steps: &[Step]| (id, steps.to_vec(), vec![(0, 1)]);
    let made = &[Step::Made(0)];
    let note = vec![Step::Block(0), Step::Note(0)];
    let fell = Fell {
        lines: [
            ("a", B0),
            ("a", B1),
            ("b", made),
            ("b", B0),
            ("b", B1),
            ("c", made),
            ("c", B0),
            ("a", &note),
            ("b", &note),
        ]
        .map(|(id, steps)| line(id, steps))
        .to_vec(),
        made: vec![("b", 1), ("c", 1)],
        notes: vec![("c", "a", note.clone()), ("c", "b", note.clone())],
        ..Default::default()
    };
    let on = of.on_pages(&fell);
    let numbers = |id, steps: &[Step]| labels(&on, id, steps).concat();
    assert_eq!([numbers("a", B0), numbers("a", B1)], ["G 1=1", ""], "it is stopped at the second paragraph");
    assert_eq!([numbers("b", made), numbers("b", B0)], ["", ""], "and is not on in the next element");
    assert_eq!(numbers("b", B1), "G 1=1", "the count begins again where it is started");
    assert_eq!([numbers("c", made), numbers("c", B0)], ["G 2=2", "G 3=3"]);
    assert_eq!([numbers("a", &note), numbers("b", &note)], ["", "G 4=4"]);
}

#[test]
fn what_leans_on_a_count_that_begins_again_on_each_page_is_told_by_the_pages() {
    let of_type = json!([
        {"id": "P", "numbers": "paragraphs", "again": "page", "kinds": {"item": false}},
        {"id": "Q", "numbers": "paragraphs", "form": "a", "again": {"at": "P"}, "text": "%{P}%n", "kinds": {"text": false}},
        {"id": "V", "numbers": "places", "refers": "%{P}%n"}
    ]);
    let of = twice(
        of_type,
        &json!([
            {"l": ["a{V}"]}, {"k": "item", "l": ["b"]}, {"l": [{"w": "c", "s": {"P": {"joined": true}}}]},
            {"k": "item", "l": ["d"]}, {"l": ["e"]}
        ]),
    );
    assert_eq!(paragraphs(&of, "a", 5), ["V 1=1 (1)"]);
    let waits = |n: u32| of.waiting(Some("a"), &[Step::Block(n)]).map(|unit| unit.n).collect::<Vec<_>>();
    assert_eq!((waits(0), waits(1)), (vec![0], vec![1]));
    let refers = |n: u32, at, id| of.refers(Some("a"), &[Step::Block(n)], at, id);
    assert_eq!([refers(0, 0, "P"), refers(1, 0, "P"), refers(0, 1, "V"), refers(0, 0, "V")], {
        [Refers::Waits, Refers::Nothing, Refers::Waits, Refers::Nothing]
    });
    let page = |n| if n < 4 { 1 } else { 2 };
    let lines = (0..5).map(|n| ("a", vec![Step::Block(n)], vec![(0, page(n))])).collect();
    let on = of.on_pages(&Fell { lines, ..Default::default() });
    // What is a part of the one before is no number that anything begins again at.
    assert_eq!(paragraphs(&on, "a", 5), ["P 1=1", "V 1=1 (11)", "Q a=1a", "P 1", "Q b=1b", "P 1=1"]);
}

/// What stands beside a line stands beside the first of its words, though the line begins with something else.
#[test]
fn a_number_stands_with_the_first_that_is_read_after_it() {
    let of_type = [json!({"id": "L", "numbers": "lines"}), json!({"id": "V", "numbers": "places"})].map(numbering);
    let content = vec![
        mark(json!({"L": {"number": "3"}})),
        text(" ab "),
        Inline::place("V"),
        text(" c"),
        field(Says::Page),
        Inline::Break,
        text("\u{feff} "),
    ];
    let blocks = vec![Block::paragraph(content)];
    let doc = Document { sections: vec![Section { blocks, ..Default::default() }], ..Default::default() };
    let of = Numbered::of(&doc, &of_type, &|_| true, &|_| None);
    let at = |one: &NumberAt| (one.at, one.with, one.number.set, one.number.label.is_some());
    let at: Vec<_> = of.numbers(None, B0).iter().map(at).collect();
    assert_eq!(at, [(0, 2, true, true), (5, 7, false, true), (10, 12, false, false)]);
    assert_eq!(of.places(None).collect::<Vec<_>>(), [(B0, 7, "1")]);
}
