use std::collections::BTreeMap;
use std::path::{Path, PathBuf};

use serde_json::{Value, json};

use super::adjusting::Nearer;
use super::asked::questions;
use super::design::{Design, laid_over};
use super::letters::Shaped;
use super::order::{Stretch, in_order};
use super::reading::*;
use super::ready::{THING, To};
use crate::answers_tests::answered;
use crate::set::flow_tests::with;
use glaukopis_document::fixtures::{
    all_kinds, boxed, captioned, cite, count, counted, kind, kinds_of, lines, loose, mark, marked, para, placed,
    reference, sample, text, with_marks,
};
use glaukopis_document::numberings::NumberPosition;
use glaukopis_document::parts::entry_of;
use glaukopis_document::{
    Block, Cell as Written, Document, Inline, OwnKind, Part, Placed, RefForm, Section, Table as Rows,
};

pub(crate) fn resources() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources")
}

pub(crate) fn read_in(doc: &Document, design: &Design, style: &str) -> Read {
    read_with_pictures(doc, design, style, None)
}

/// The same, with the folder that the files of pictures are in.
pub(crate) fn read_with_pictures(doc: &Document, design: &Design, style: &str, pictures: Option<PathBuf>) -> Read {
    read_whole(doc, design, &Nearer::default(), style, pictures)
}

/// The same, with what is said within elements and of single places.
pub(crate) fn read_whole(
    doc: &Document,
    design: &Design,
    nearer: &Nearer,
    style: &str,
    pictures: Option<PathBuf>,
) -> Read {
    let doc = &with_kinds(doc, design);
    let answers = answered(doc, style, &questions(doc, design, nearer));
    read(doc, design, nearer, answers, pictures.as_deref())
}

/// A document with the kinds that its design says, as the window hands it over: those of its type, and those of the tests
/// where the design says none ([`kinds_said`]). One that it says itself holds.
pub(crate) fn with_kinds(doc: &Document, design: &Design) -> Document {
    let of_type = kinds_of(&serde_json::to_value(design).unwrap());
    let mut doc = doc.clone();
    for kind in if of_type.is_empty() { all_kinds() } else { of_type } {
        if doc.kinds.iter().all(|there| there.id != kind.id) {
            doc.kinds.push(kind);
        }
    }
    doc
}

/// A document with the element that the plain design has a box for on every page, as every document is given it: the
/// number of the page.
pub(crate) fn with_number(doc: &Document) -> Document {
    const NUMBER: &str = "page-number";
    match doc.boxed.iter().any(|of| of.element.as_deref() == Some(NUMBER)) {
        true => doc.clone(),
        false => with_boxed(doc, &[(NUMBER, "{page}")]),
    }
}

/// A document with elements besides that only boxes show, each by its id with the words that are in it.
pub(crate) fn with_boxed(doc: &Document, all: &[(&str, &str)]) -> Document {
    let mut doc = doc.clone();
    doc.boxed.extend(all.iter().map(|(id, words)| boxed(id, words)));
    doc
}

/// A box that shows such an element on every page that has it, as a head does, with what is said of it besides.
pub(crate) fn shows(id: &str, more: Value) -> Value {
    let mut all = json!({"carries": {"element": id}, "same": true, "textStyle": "running"});
    all.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    all
}

/// The plain design with headings that are numbered.
fn numbered_headings() -> Design {
    let mut design = Design::plain();
    design.styles.get_mut("heading").unwrap().insert("numbered".into(), true.into());
    design
}

pub(crate) fn read_plain(doc: &Document) -> Read {
    read_in(doc, &Design::plain(), "chicago-author-date")
}

/// A document of one section with a name.
pub(crate) fn of(blocks: Vec<Block>) -> Document {
    Document { language: Some("en".into()), sections: vec![section("e1", 1, "First", blocks)], ..Default::default() }
}

pub(crate) fn section(id: &str, level: u8, name: &str, blocks: Vec<Block>) -> Section {
    let heading = (!name.is_empty()).then(|| vec![text(name)]);
    Section { level, heading, blocks: loose(blocks), element: Some(id.into()), ..Default::default() }
}

/// A document by its tree: an element on each line, set in by two spaces for
/// each that it stands in, with its name, or `-` for one that has none, and
/// after a colon what the writer says it is. Its blocks are asked for by its
/// number. It is as the interface hands it over (`project/model/document.ts`): what
/// stands after the colon is what the element is set as, by its id, and one that
/// stands at the top as a part of the catalogue is a part of the document.
pub(crate) fn tree(written: &str, blocks: impl Fn(usize) -> Vec<Block>) -> Document {
    let mut doc = Document { language: Some("en".into()), ..Default::default() };
    let mut order: Vec<Placed> = Vec::new();
    // What level the headings have of what stands in each, the nearest last.
    let mut levels: Vec<u8> = vec![1];
    for (n, line) in written.lines().filter(|l| !l.trim().is_empty()).enumerate() {
        let deep = (line.len() - line.trim_start().len()) / 2;
        let (name, what) = line.trim().split_once(" : ").unwrap_or((line.trim(), ""));
        let name = if name == "-" { "" } else { name };
        let id = if name.is_empty() { format!("e{n}") } else { name.to_owned() };
        let of_the_program = entry_of(what).is_some();
        levels.truncate(deep + 1);
        let level = levels[deep];
        if deep == 0 && of_the_program {
            levels.push(1);
            order.push(Placed::Part(doc.parts.len()));
            let sections = vec![Section { blocks: blocks(n), element: Some(id.clone()), ..Default::default() }];
            let title = if name.is_empty() { vec![] } else { vec![text(name)] };
            doc.parts.push(Part { as_: what.into(), element: Some(id), title, sections, ..Default::default() });
            continue;
        }
        levels.push(if name.is_empty() { level } else { level + 1 });
        let as_ = (!what.is_empty()).then(|| what.to_owned());
        let here = Section { as_, depth: deep as u8, ..section(&id, level, name, blocks(n)) };
        match order.last_mut() {
            Some(Placed::Part(part)) if deep > 0 => doc.parts[*part].sections.push(here),
            last => {
                doc.sections.push(Section { depth: here.depth + 1, ..here });
                let end = doc.sections.len();
                match last {
                    Some(Placed::Sections(_, to)) => *to = end,
                    _ => order.push(Placed::Sections(end - 1, end)),
                }
            }
        }
    }
    doc.order = Some(order);
    doc
}

/// What is printed, a line for each paragraph, with the sign that stands apart before it.
pub(crate) fn printed(read: &Read) -> Vec<String> {
    let mut out = Vec::new();
    read.each_text(&mut |_, text| {
        let sign = text.sign.as_ref().map(|s| format!("[{}] ", s.text)).unwrap_or_default();
        out.push(format!("{sign}{}", text.ready.text.replace('\u{a0}', "_")));
    });
    out
}

/// What was written at a place.
pub(crate) fn written_at<'a>(row: &[Stretch<'a>], place: &Place) -> &'a [Inline] {
    enum At<'a> {
        Blocks(&'a [Block]),
        Block(&'a Block),
        Line(&'a [Inline]),
    }
    let stretch = row.iter().find(|s| s.element == place.element.as_deref()).unwrap();
    let mut at = At::Blocks(stretch.blocks);
    for step in &place.steps {
        at = match (step, at) {
            // Of one whose name is not printed, or is not there, only its number stands.
            // That of what only a box shows is printed where the box says so.
            (Step::Name, _) => At::Line(stretch.heading.or(stretch.name.filter(|_| stretch.apart)).unwrap_or_default()),
            (Step::Block(n), At::Blocks(list)) => At::Block(&list[*n as usize]),
            (Step::Side(n), At::Block(Block::Parallel { left, right })) => {
                At::Blocks(if *n == 0 { left } else { right })
            }
            (Step::Of(n), At::Block(Block::Row { items })) => At::Block(&items[*n as usize]),
            (Step::Cell(r, c), At::Block(Block::Table(t))) => At::Blocks(&t.rows[*r as usize][*c as usize].content),
            (Step::Note(offset), at) => {
                let line = match at {
                    At::Line(line) => line,
                    At::Block(Block::Paragraph { content, .. }) => content,
                    _ => panic!("{place:?}"),
                };
                let mut source = 0;
                let found = line.iter().find(|i| {
                    let here = source;
                    source += match i {
                        Inline::Text { text, .. } => text.encode_utf16().count() as u32,
                        _ => 1,
                    };
                    // A text of no letters may stand there too.
                    here == *offset && !matches!(i, Inline::Text { .. })
                });
                match found {
                    Some(Inline::Footnote { content, .. }) => At::Line(content),
                    // The note of a citation: all in it is of the citation.
                    Some(Inline::Citation { .. }) => At::Line(&[]),
                    _ => panic!("{place:?}"),
                }
            }
            _ => panic!("{place:?}"),
        };
    }
    match at {
        At::Line(line) => line,
        At::Block(Block::Paragraph { content, .. }) => content,
        _ => panic!("{place:?}"),
    }
}

/// Holds that every letter the writer wrote is printed and leads back to
/// where it was written, and that every letter printed came from somewhere.
/// Gives back how many letters there were.
pub(crate) fn leads_back(doc: &Document, design: &Design, read: &Read) -> usize {
    let row = in_order(doc, design);
    let mut letters = 0;
    let mut texts = 0;
    read.each_text(&mut |place, set| {
        // What the program makes is no text of the writer's.
        if matches!(place.steps[..], [Step::Made(_)]) {
            return;
        }
        texts += 1;
        let ready = &set.ready;
        let line = written_at(&row, place);
        // Every place of the printed text by where it came from, and the letter there.
        let mut from: BTreeMap<u32, Vec<(usize, char)>> = BTreeMap::new();
        for (at, c) in ready.text.char_indices() {
            from.entry(ready.source(at)).or_default().push((at, c));
        }
        let mut source = 0u32;
        for inline in line {
            let Inline::Text { text, .. } = inline else {
                if !matches!(inline, Inline::LineMark { .. }) {
                    assert!(from.contains_key(&source), "nothing is printed of {inline:?} at {place:?}");
                }
                source += 1;
                continue;
            };
            for c in text.chars() {
                if !c.is_whitespace() {
                    letters += 1;
                    let printed = from.get(&source).map(Vec::as_slice).unwrap_or_default();
                    let same = |p: char| p == c || p == c.to_uppercase().next().unwrap_or(c);
                    let there = printed.iter().any(|(_, p)| same(*p));
                    assert!(there, "{c:?} at {source} of {place:?} leads to {printed:?}");
                    let at = ready.place(source);
                    assert_eq!(ready.source(at), source, "{c:?} at {source} of {place:?}");
                }
                source += c.len_utf16() as u32;
            }
        }
        // What is made of a citation comes from where it stands, and nothing from beyond the end.
        let last = from.keys().next_back().copied().unwrap_or_default();
        assert!(last <= source, "{last} of {source} at {place:?}");
    });
    assert!(texts > 0);
    letters
}

#[test]
fn headings_have_their_numbers_and_words_point_to_them() {
    let to = |target: &str, form| Inline::refers(target, form);
    let mut doc = of(vec![para(vec![
        text("See "),
        to("e3", RefForm::Full),
        text(", "),
        to("e3", RefForm::Number),
        text(", "),
        to("e3", RefForm::Name),
        text(", "),
        to("pre", RefForm::Full),
        text(" and "),
        to("gone", RefForm::Full),
        text("."),
    ])]);
    doc.sections.push(section("e2", 2, "Second", vec![]));
    doc.sections.push(section("e3", 2, "Third", vec![]));
    doc.sections.push(section("e4", 1, "Fourth", vec![]));
    let under = section("p1", 1, "Under the preface", vec![]);
    let part = |kind: &str, id: &str, title: &str, sections| Part {
        as_: kind.into(),
        title: vec![text(title)],
        element: Some(id.into()),
        sections,
        ..Default::default()
    };
    doc.parts.push(part("preface", "pre", "Before all", vec![under]));
    doc.parts.push(part("appendix", "a1", "The tables", vec![]));
    doc.parts.push(part("appendix", "a2", "The letters", vec![]));
    let read = read_in(&doc, &numbered_headings(), "chicago-author-date");
    assert_eq!(
        printed(&read),
        [
            "Before all",
            "Under the preface",
            "1_First",
            "See 1.2, 1.2, Third, Before all and [?].",
            "1.1_Second",
            "1.2_Third",
            "2_Fourth",
            "A_The tables",
            "B_The letters",
        ]
    );
    let styles: Vec<&str> = read.items.iter().map(|i| i.style.as_str()).collect();
    // The name of an other part has the style of its id, wherever it stands.
    assert_eq!(styles[..5], ["heading-preface", "heading-2", "heading-1", "text", "heading-2"]);
    assert_eq!(styles[7], "heading-appendix");
    let numbers: Vec<Option<&str>> = read.elements.iter().map(|e| e.number.as_deref()).collect();
    assert_eq!(numbers, [None, None, Some("1"), Some("1.1"), Some("1.2"), Some("2"), Some("A"), Some("B")]);
    assert_eq!(read.elements[2].items, 2..4);
    assert_eq!(read.said.len(), 1, "{:?}", read.said);
    let What::Text(pointing) = &read.items[3].what else { panic!() };
    let links = pointing.ready.links.iter().map(|(r, to)| (&pointing.ready.text[r.clone()], to.clone()));
    let to = |id: &str| To::Thing(id.into());
    assert_eq!(
        links.collect::<Vec<_>>(),
        [("1.2", to("e3")), ("1.2", to("e3")), ("Third", to("e3")), ("Before all", to("pre"))]
    );
    leads_back(&doc, &Design::plain(), &read);
    // Where headings have no numbers, what points to one has its name.
    assert_eq!(printed(&read_plain(&doc))[3], "See Third, Third, Third, Before all and [?].");
    // So also where they are to have numbers and nothing is written as these, or a word alone.
    for sign in ["", "@part"] {
        let mut design = numbered_headings();
        design.styles.entry("heading-2".into()).or_default().insert("sign".into(), sign.into());
        let read = read_in(&doc, &design, "chicago-author-date");
        assert_eq!(printed(&read)[3], "See Third, Third, Third, Before all and [?].", "{sign:?}");
        assert_eq!(read.said.len(), 1, "{:?}", read.said);
    }
}

/// A book that has parts, with what stands beside them: elements that are set as a level or an other part, what stands
/// under those, and one without a name.
pub(crate) const THE_SEA: &str = "
Before all : preface
  Who helped
Introduction : chapter
  Why
Northern waters
  The tides
    High water
  -
Southern waters
  The shores
In the end : chapter
Winds by name : appendix
  In the north
";

pub(crate) fn the_sea() -> Value {
    json!({
        "levels": ["part", "chapter", "section"],
        "others": ["preface", "appendix"],
        "parts": {"preface": {"like": "chapter"}, "appendix": {"like": "chapter"}}
    })
}

/// What the number of each element is by what the design says of its level: where it is shown, how it is written, and
/// where it is counted anew.
#[test]
fn the_examples_of_the_levels_have_their_numbers() {
    let numbers = |more: Value| -> Vec<String> {
        let mut said = the_sea();
        let usual = json!({
            "parts": {
                "part": {"numbered": "always"},
                "chapter": {"numbered": "named"},
                "section": {"numbered": "always", "again": "chapter"},
                "preface": {"numbered": "never"},
                "appendix": {"numbered": "always"}
            },
            "styles": {
                "heading-part": {"sign": "@part I"},
                "heading-chapter": {"sign": "1"},
                "heading-section": {"sign": "1.1"},
                "heading-appendix": {"sign": "A"}
            }
        });
        said = laid_over(&laid_over(&said, &usual), &more);
        let design = with(said);
        let read = read_in(&tree(THE_SEA, |_| vec![]), &design, "chicago-author-date");
        read.elements.iter().filter(|e| !e.notes).map(|e| e.number.clone().unwrap_or("-".into())).collect()
    };
    // Before all, Who helped, Introduction, Why, Northern waters, The tides, High water, (no name), Southern waters,
    // The shores, In the end, Winds by name, In the north.
    let usual = ["-", "-", "1", "1.1", "I", "2", "2.1", "-", "II", "3", "4", "A", "A.1"];
    assert_eq!(numbers(json!({})), usual);
    let always = ["-", "-", "1", "1.1", "I", "2", "2.1", "3", "II", "4", "5", "A", "A.1"];
    assert_eq!(numbers(json!({"parts": {"chapter": {"numbered": "always"}}})), always);
    assert_eq!(numbers(json!({"parts": {"chapter": {"numbered": "nameless"}}}))[7], "3");
    let again = ["-", "-", "1", "1.1", "I", "1", "1.1", "-", "II", "1", "2", "A", "A.1"];
    assert_eq!(numbers(json!({"parts": {"chapter": {"again": "part"}}})), again);
    // The same where the levels are called otherwise.
    let called = json!({"parts": {"chapter": {"called": "Kapittel"}, "part": {"called": "Bok"}}});
    assert_eq!(numbers(called), usual);
}

pub(crate) const IN_PARTS: &str = "
Before all : preface
  Who helped
Introduction : chapter
  Why
The sea : part
  Waves
  Tides
    Of the moon
    Of the wind
      Storms
The land : Part
  -
    Shores
      Sand
    What to know : Key terms
      Dunes
  Hills
In the end
The tables : appendix
  More of them
";

/// How such a book is divided, and how it looks: its chapters go on through
/// the parts, and its notes begin again in each of them.
pub(crate) fn in_parts(more: Value) -> Design {
    let mut design = with(json!({
        "levels": ["part", "chapter", "section"],
        "others": ["preface", "appendix", "Key terms"],
        "parts": {
            "part": {"numbered": "always"},
            "chapter": {"called": "Chapter", "numbered": "always"},
            "section": {"numbered": "always", "again": "chapter"},
            "preface": {"like": "chapter", "numbered": "never"},
            "appendix": {"like": "chapter", "numbered": "always"},
            "Key terms": {"like": "section", "numbered": "never"}
        },
        "styles": {
            "heading-part": {"based": "heading-1", "numbered": true, "sign": "Part I:"},
            "heading-chapter": {"based": "heading-1", "numbered": true, "sign": "1."},
            "heading-section": {"based": "heading-2", "numbered": true, "sign": "1.1"}
        },
        "notes": {"again": "chapter"}
    }));
    over(&mut design, more);
    design
}

/// More said over a design.
pub(crate) fn over(design: &mut Design, more: Value) {
    let all = laid_over(&serde_json::to_value(&*design).unwrap(), &more);
    *design = serde_json::from_value(all).unwrap();
}

/// Gives a design a numbering with this id.
pub(crate) fn number_by(design: &mut Design, id: &str, said: Value) {
    design.numberings.insert(id.into(), said.as_object().cloned().unwrap());
}

/// Has the notes at the foot called by the lines of the page they are to, every so many of which has its number beside it.
pub(crate) fn call_by_lines(design: &mut Design, every: u32) {
    number_by(design, "lines", json!({"numbers": "page-lines", "every": every, "again": "page"}));
    design.notes.called_by = Some("lines".into());
}

/// A picture whose caption counts.
fn owl(caption: &str) -> Block {
    let owl = Block::Figure {
        id: String::new(),
        file: "00".into(),
        extension: "png".into(),
        name: "owl.png".into(),
        alt: String::new(),
        width: 80,
        align: None,
        wrap: None,
    };
    captioned(owl, counted("Figure", caption))
}

#[test]
fn chapters_go_on_through_the_parts_and_what_is_in_them_has_their_numbers() {
    let note = || Inline::Footnote { content: vec![text("So it is said.")], place: None };
    let doc = tree(IN_PARTS, |_| vec![para(vec![text("It is"), note(), text(" so"), note()]), owl("An owl.")]);
    let read = read_in(&doc, &in_parts(json!({})), "chicago-author-date");
    // The name, the numbers of the notes in the text, and that of the figure.
    let mut said: Vec<String> = Vec::new();
    for line in printed(&read).iter().filter(|line| !line.contains("said.")) {
        match line.strip_prefix("It is") {
            Some(_) if said.len().is_multiple_of(3) => said.extend([String::from("-"), line.clone()]),
            _ => said.push(line.replace(". An owl.", "")),
        }
    }
    let said: Vec<[&str; 3]> = said.as_chunks::<3>().0.iter().map(|of| [0, 1, 2].map(|n| of[n].as_str())).collect();
    let (first, next) = ("It is1 so2", "It is3 so4");
    assert_eq!(
        said,
        [
            // A preface is like a chapter, and what is in it begins again there; its figures are counted with all others.
            ["Before all", first, "Figure 1"],
            ["Who helped", next, "Figure 2"],
            ["1._Introduction", first, "Figure 3"],
            ["1.1_Why", next, "Figure 4"],
            ["Part I:_The sea", first, "Figure 5"],
            ["2._Waves", first, "Figure 6"],
            ["3._Tides", first, "Figure 7"],
            ["3.1_Of the moon", next, "Figure 8"],
            ["3.2_Of the wind", "It is5 so6", "Figure 9"],
            // What is deeper than the last level is of that, and counted with the others of its chapter.
            ["3.3_Storms", "It is7 so8", "Figure 10"],
            ["Part II:_The land", first, "Figure 11"],
            // One without a name is a chapter as deep as any other, and what is in it are sections.
            ["4.", first, "Figure 12"],
            ["4.1_Shores", next, "Figure 13"],
            ["4.2_Sand", "It is5 so6", "Figure 14"],
            ["What to know", "It is7 so8", "Figure 15"],
            ["4.3_Dunes", "It is9 so10", "Figure 16"],
            ["5._Hills", first, "Figure 17"],
            ["Part III:_In the end", first, "Figure 18"],
            ["A_The tables", first, "Figure 19"],
            ["A.1_More of them", next, "Figure 20"],
        ]
    );
    leads_back(&doc, &in_parts(json!({})), &read);
    // A sign that asks for more has the part too, and where there is none nothing in its place.
    let styles = json!({"heading-section": {"sign": "I.1.1"}});
    let read = read_in(&doc, &in_parts(json!({"styles": styles})), "chicago-author-date");
    let numbers = |read: &Read| {
        let of = |e: &&Element| e.is.as_ref().and_then(|is| is.level) == Some(2);
        read.elements.iter().filter(of).filter_map(|e| e.number.clone()).collect::<Vec<_>>().join(" ")
    };
    assert_eq!(numbers(&read), "1.1 I.3.1 I.3.2 I.3.3 II.4.1 II.4.2 II.4.3 A.1");
}

/// A play, whose second scene has no name, with an aside in a scene, and a scene that stands in no act.
const PLAY: &str = "
The persons : cast
The storm
  On the deck
  -
  On the shore
    To himself : aside
The calm
  In a cave
What came of it : scene
";

fn play(more: Value) -> Design {
    let mut design = with(json!({
        "levels": ["act", "scene"],
        "others": ["cast", "aside"],
        "parts": {
            "act": {"numbered": "always"},
            "scene": {"numbered": "always", "again": "act", "text": "quote"}
        },
        "styles": {
            "heading-act": {"based": "heading-1", "sign": "Act I."},
            "heading-scene": {"based": "heading-2", "sign": "Scene 1."}
        }
    }));
    over(&mut design, more);
    design
}

#[test]
fn the_scenes_of_a_play_begin_again_in_every_act_whether_they_have_a_name_or_not() {
    let doc = tree(PLAY, |n| vec![para(vec![text(&format!("Words {n}."))]), para(vec![text("More.")])]);
    let read = read_in(&doc, &play(json!({})), "chicago-author-date");
    let names: Vec<String> =
        printed(&read).into_iter().filter(|line| !line.starts_with("Words") && line != "More.").collect();
    assert_eq!(
        names,
        [
            "The persons",
            "Act I._The storm",
            "Scene 1._On the deck",
            "Scene 2.",
            "Scene 3._On the shore",
            "To himself",
            "Act II._The calm",
            "Scene 1._In a cave",
            "Scene 1._What came of it"
        ]
    );
    let told = |e: &Element| {
        let division =
            e.is.as_ref()
                .map(|is| format!("{} {}", is.level.map_or("-".into(), |l| l.to_string()), is.id))
                .unwrap_or_default();
        format!("{division} {}", e.number.as_deref().unwrap_or_default()).trim().to_owned()
    };
    let told: Vec<String> = read.elements.iter().map(told).collect();
    assert_eq!(
        told,
        ["- cast", "0 act I", "1 scene 1", "1 scene 2", "1 scene 3", "- aside", "0 act II", "1 scene 1", "1 scene 1"]
    );
    // The text of a scene has the style that is said of it, and not that of what stands deeper.
    let styles = |read: &Read, what: &str| {
        let of = |i: &&Item| matches!(&i.what, What::Text(t) if t.ready.text.starts_with(what));
        read.items.iter().filter(of).map(|i| i.style.clone()).collect::<Vec<_>>().join(" ")
    };
    assert_eq!(styles(&read, "Words"), "text text quote quote quote text text quote quote");
    assert_eq!(styles(&read, "Scene"), ["heading-scene"; 5].join(" "));
    // The name of a scene at the top is as that of any other, and a look that is said by depth has no part in it.
    let looks: Vec<_> = read.items.iter().filter(|i| i.style == "heading-scene").collect();
    let look = |i: &Item| if let What::Text(t) = &i.what { t.ready.look.clone() } else { panic!() };
    assert!(looks.iter().all(|i| look(i) == look(looks[0])));
    leads_back(&doc, &play(json!({})), &read);

    // Where no name of a scene is printed its number is, and what points to one says that.
    let to = Inline::refers("On the shore", RefForm::Full);
    let mut doc = tree(PLAY, |_| vec![]);
    doc.parts[0].sections[0].blocks.push(para(vec![text("See "), to, text(".")]));
    let unnamed = play(json!({"parts": {"scene": {"named": false}}}));
    let read = read_in(&doc, &unnamed, "chicago-author-date");
    let numbers = ["Scene 1.", "Scene 2.", "Scene 3."];
    let all = [&["The persons", "See Scene 3.", "Act I._The storm"], &numbers[..], &["To himself", "Act II._The calm"]];
    assert_eq!(printed(&read), [&all.concat()[..], &["Scene 1.", "Scene 1."]].concat());
    // But the writer may say of one that it is.
    doc.sections[3].printed = Some(true);
    let read = read_in(&doc, &unnamed, "chicago-author-date");
    assert_eq!(printed(&read)[5], "Scene 3._On the shore");
    // Where they have no number either nothing is printed, and what points to one says its name.
    doc.sections[3].printed = None;
    let mut neither = unnamed;
    over(&mut neither, json!({"parts": {"scene": {"numbered": "never"}}}));
    let read = read_in(&doc, &neither, "chicago-author-date");
    assert_eq!(
        printed(&read),
        ["The persons", "See On the shore.", "Act I._The storm", "To himself", "Act II._The calm"]
    );
}

#[test]
fn a_part_with_a_style_of_its_own_for_its_name_has_that_however_deep_it_stands() {
    let doc = tree("The rest : appendix\nWhat is said\n  The rest : appendix", |_| vec![]);
    let looks = |more: Value| -> Vec<(f64, String)> {
        let mut design = with(json!({
            "parts": {"appendix": {"numbered": "always", "together": "over"}},
            "styles": {
                "text": {"size": 10}, "heading-1": {"scale": 2}, "heading-2": {"scale": 1.5},
                "heading-appendix": {"based": "heading", "scale": 1.2, "sign": "A"},
            }
        }));
        over(&mut design, more);
        let read = read_in(&doc, &design, "chicago-author-date");
        let of =
            |i: &Item| if let What::Text(t) = &i.what { (t.ready.look.size, t.ready.text.clone()) } else { panic!() };
        read.items.iter().filter(|i| i.style.starts_with("heading-appendix")).map(of).collect()
    };
    // Its number is on a line of its own, and it has nothing of how names so deep look.
    let of = |size: f64, letter: &str| (size, format!("{letter}\nThe rest"));
    assert_eq!(looks(json!({})), [of(12.0, "A"), of(12.0, "B")]);
}

#[test]
fn elements_without_a_name_are_what_the_design_says_and_have_their_numbers() {
    let written = "
- 
Setting out
  -
- 
  A part of it
";
    let doc = tree(written, |n| vec![para(vec![text(&format!("Words {n}."))])]);
    let novel = |chapters: &str, sign: &str| {
        with(json!({
            "levels": ["chapter", "section"],
            "parts": {"chapter": {"numbered": chapters}, "section": {"numbered": "named", "again": "chapter"}},
            "styles": {
                "heading-chapter": {"based": "heading-1", "sign": sign},
                "heading-section": {"based": "heading-2", "sign": "1.1"}
            }
        }))
    };
    let names = |design: &Design| {
        let read = read_in(&doc, design, "chicago-author-date");
        printed(&read).into_iter().filter(|line| !line.starts_with("Words")).collect::<Vec<_>>()
    };
    // A section without a name has no number where only those with one have.
    assert_eq!(names(&novel("always", "1")), ["1", "2_Setting out", "3", "3.1_A part of it"]);
    // Where only those without a name have one, they have the number that tells how many there have been, and what
    // stands in one has its number as it is written there.
    assert_eq!(names(&novel("nameless", "I")), ["I", "Setting out", "III", "III.1_A part of it"]);
}

#[test]
fn what_has_no_number_where_others_like_it_have_is_not_counted() {
    let written = "
Introduction
  Why
One
  First
Two
  Second
";
    let doc = tree(written, |_| vec![owl("An owl.")]);
    let mut design = with(json!({
        "levels": ["chapter", "section"],
        "parts": {"chapter": {"numbered": "always"}, "section": {"numbered": "always", "again": "chapter"}},
        "styles": {
            "heading-chapter": {"based": "heading-1", "sign": "1."},
            "heading-section": {"based": "heading-2", "sign": "1.1"}
        }
    }));
    let said = json!({"adjusted": [{
        "id": "n", "element": "Introduction", "on": "paragraph", "from": {"steps": ["name"], "at": 0}, "said": {"numbered": false}
    }]});
    let nearer: Nearer = serde_json::from_value(said).unwrap();
    let all =
        |design: &Design, nearer: &Nearer| printed(&read_whole(&doc, design, nearer, "chicago-author-date", None));
    let expected = [
        ["Introduction", "Figure 1. An owl."],
        ["Why", "Figure 2. An owl."],
        ["1._One", "Figure 3. An owl."],
        ["1.1_First", "Figure 4. An owl."],
        ["2._Two", "Figure 5. An owl."],
        ["2.1_Second", "Figure 6. An owl."],
    ];
    assert_eq!(all(&design, &nearer), expected.concat());
    // The same of the names by depth, where no levels are said.
    design.levels.clear();
    design.parts.clear();
    for (style, sign) in [("heading-1", "1."), ("heading-2", "1.1")] {
        let said = design.styles.get_mut(style).unwrap();
        said.extend(json!({"numbered": true, "sign": sign}).as_object().unwrap().clone());
    }
    let names = |all: Vec<String>| all.into_iter().filter(|l| !l.starts_with("Figure")).collect::<Vec<_>>();
    assert_eq!(names(all(&design, &nearer)), expected.map(|[name, _]| name));
    // Where none of them is numbered, what stands in them is counted in them all the same.
    design.styles.get_mut("heading-1").unwrap().insert("numbered".into(), false.into());
    let named: Vec<String> =
        all(&design, &Nearer::default()).into_iter().filter(|l| !l.starts_with("Figure")).collect();
    assert_eq!(named, ["Introduction", "1.1_Why", "One", "2.1_First", "Two", "3.1_Second"]);
}

#[test]
fn what_stands_after_a_name_goes_by_the_level_or_the_other_part_it_is_the_name_of() {
    let said = json!({"styles": {
        "quote-after-heading-scene": {"dropLines": 3},
        "text-after-heading-act": {"dropLines": 5},
        "text-after-heading": {"dropLines": 2}
    }});
    let doc = tree(PLAY, |_| vec![para(vec![text("Words.")]), para(vec![text("More.")])]);
    let read = read_in(&doc, &play(said), "chicago-author-date");
    let of = |item: &Item| match &item.what {
        What::Text(t) if t.ready.text == "Words." => Some((t.ready.look.drop_lines, item.paired)),
        What::Text(t) if t.ready.text == "More." => {
            assert!(t.ready.look.drop_lines < 2 && !item.paired);
            None
        }
        _ => None,
    };
    let drops: Vec<(u32, bool)> = read.items.iter().filter_map(of).collect();
    // The persons and the aside, whose first paragraphs have a style of their own based on that of any name; an act;
    // the scenes, one of which has its number alone, whose text is a quotation.
    let (other, act, scene) = ((2, true), (5, true), (3, true));
    assert_eq!(drops, [other, act, scene, scene, scene, other, act, scene, scene]);
}

/// The first thing of an element whose name is not printed has the room before it that its level says, instead of that
/// between two of a kind: a stanza, a table with its caption, or the name of the first under it, where nothing else
/// comes of it. What has a name has the room of that, and what is said of one place alone is over all of it.
#[test]
fn an_element_without_a_name_has_the_room_before_it_that_its_level_says() {
    let doc = tree("The first\n-\n-\n-\n  Within\nThe last", |n| {
        let stanza = |words: &str| kind("line", vec![text(words)]);
        match n {
            2 => {
                let cell = Written { content: vec![para(vec![text("In a cell")])], ..Default::default() };
                let table = Block::Table(Rows { rows: vec![vec![cell]], ..Default::default() });
                loose(vec![captioned(table, vec![text("Over it")]), stanza("Under it")])
            }
            3 => vec![],
            _ => vec![stanza(&format!("{n}, one")), stanza(&format!("{n}, two"))],
        }
    });
    let design = |more: Value| {
        with(json!({"levels": ["poem", "section"], "parts": {"poem": more}, "styles": {"line": {"between": 7}}}))
    };
    let rooms = |read: &Read| -> Vec<(f64, Option<f64>)> {
        let look = |item: &Item| match &item.what {
            What::Text(text) => Some(text.ready.look.clone()),
            What::Table(table) => Some(table.look.clone()),
            _ => None,
        };
        read.items.iter().filter_map(look).map(|look| (look.before, look.between)).collect()
    };
    let read = |design: &Design| read_in(&doc, design, "chicago-author-date");
    let (usual, now) = (rooms(&read(&design(json!({})))), rooms(&read(&design(json!({"room": 45})))));
    // The name and two stanzas; two stanzas; a table and a stanza; the name of what stands under the next, and the rest.
    assert_eq!(usual[1..5], [(7.0, Some(7.0)); 4]);
    let differs: Vec<usize> = (0..usual.len()).filter(|&n| usual[n] != now[n]).collect();
    assert_eq!(differs, [3, 5, 7]);
    assert!(differs.iter().all(|&n| now[n] == (45.0, None)));
    assert_eq!(rooms(&read(&design(json!({"room": 0})))), usual);
    // A room that the thing has of its own stands where it is more.
    let less = rooms(&read(&design(json!({"room": 9}))));
    assert_eq!((less[3], less[5]), ((9.0, None), (usual[5].0, None)));
}

#[test]
fn a_document_that_says_no_divisions_has_none() {
    // A poster: a few words at the top, and what stands under them.
    let written = "
Come and see
  Where
  - : Small print
    Who
The owls : appendix
";
    let doc = tree(written, |_| vec![para(vec![text("Words.")]), owl("An owl.")]);
    let row = in_order(&doc, &Design::plain());
    assert!(row.iter().all(|s| s.is.as_ref().is_none_or(|is| is.is_other())));
    let read = read_in(&doc, &numbered_headings(), "chicago-author-date");
    assert!(read.elements.iter().all(|e| e.is.as_ref().is_none_or(|is| is.is_other())));
    let names: Vec<String> = printed(&read).into_iter().filter(|l| !l.contains("owl.") && l != "Words.").collect();
    assert_eq!(names, ["1_Come and see", "1.1_Where", "1.2_Who", "A_The owls"]);
}

/// How far in the words of each paragraph stand, by its first words.
fn set_in(read: &Read) -> Vec<(&str, f64)> {
    let texts = read.items.iter().filter_map(|item| match &item.what {
        What::Text(text) => Some((text.ready.text.as_str(), text.ready.look.indent_start)),
        _ => None,
    });
    texts.collect()
}

#[test]
fn what_is_set_in_under_a_point_stands_under_its_words() {
    let more = |words: &str, steps: u32| para(vec![text(words)]).indented(steps);
    let doc = of(vec![
        kind("numbered", vec![text("one")]),
        more("under one", 1),
        more("further in", 2),
        kind("item", vec![text("a point")]),
        more("under a point", 1),
        kind("numbered", vec![text("deeper")]).indented(1),
        more("under deeper", 2),
        more("no more of a list", 0),
        more("nor this", 1),
    ]);
    let read = read_plain(&doc);
    let all = set_in(&read);
    let of = |words: &str| all.iter().find(|(there, _)| *there == words).unwrap().1;
    assert_eq!((of("one"), of("under one"), of("further in")), (18.0, 18.0, 32.0));
    assert_eq!((of("a point"), of("under a point")), (14.0, 14.0));
    assert_eq!((of("deeper"), of("under deeper")), (32.0, 32.0));
    assert_eq!((of("no more of a list"), of("nor this")), (0.0, 14.0));
}

#[test]
fn a_list_with_numbers_in_one_with_dots_begins_as_the_first_of_its_kind() {
    let numbered = |words: &str, steps: u32| kind("numbered", vec![text(words)]).indented(steps);
    let doc = of(vec![
        kind("item", vec![text("a point")]),
        numbered("one", 1),
        numbered("two", 1),
        numbered("under two", 2),
        kind("item", vec![text("in it")]).indented(1),
    ]);
    let all = ["[•] a point", "[1.] one", "[2.] two", "[a.] under two", "[–] in it"];
    assert_eq!(printed(&read_plain(&doc))[1..], all);
}

/// The window counts them by the same where one writes (`src/lib/project/model/points.ts`).
#[test]
fn the_points_of_lists_have_the_numbers_that_the_window_shows() {
    #[derive(serde::Deserialize)]
    struct Said {
        of: String,
        text: Vec<Value>,
        numbers: Vec<Option<String>>,
    }
    let said = include_str!("../../../../tests/points-of-lists.json");
    for Said { of: what, text: points, numbers } in serde_json::from_str::<Vec<Said>>(said).unwrap() {
        let blocks = points.iter().enumerate().map(|(n, point)| {
            let mut content = vec![text(&format!("at {n}"))];
            if let Some(given) = point[2]["given"].as_str() {
                content.insert(0, mark().number(given.to_owned().leak()).done());
            }
            let block = kind(point[0].as_str().unwrap(), content).indented(point[1].as_u64().unwrap() as u32);
            if point[2]["isNew"] == true { block.begins_run() } else { block }
        });
        let printed = printed(&read_plain(&of(blocks.collect())));
        for (n, number) in numbers.iter().enumerate() {
            let line = printed.iter().find(|line| line.ends_with(&format!("at {n}")));
            let of = |number: &String| line.is_some_and(|line| *line == format!("[{number}.] at {n}"));
            assert!(number.as_ref().is_none_or(of), "{what}: {number:?} is not that of {line:?}");
        }
    }
}

#[test]
fn lists_count_by_their_depths() {
    let doc = of(vec![
        kind("numbered", vec![text("one")]),
        kind("numbered", vec![text("two")]),
        kind("numbered", vec![text("under")]).indented(1),
        kind("numbered", vec![text("under too")]).indented(1),
        kind("item", vec![text("a point")]).indented(2),
        kind("numbered", vec![text("three")]),
        kind("numbered", vec![text("again")]).indented(1),
        kind("numbered", vec![text("new")]).begins_run(),
        para(vec![text("between")]),
        kind("numbered", vec![mark().number("7.").done(), text("seven")]),
        kind("numbered", vec![text("eight")]),
        kind("item", vec![text("a point")]),
        kind("todo", vec![text("to do")]),
        kind("todo", vec![text("done")]).ticked(true),
    ]);
    let read = read_plain(&doc);
    assert_eq!(
        printed(&read)[1..],
        [
            "[1.] one",
            "[2.] two",
            "[a.] under",
            "[b.] under too",
            "[–] a point",
            "[3.] three",
            "[a.] again",
            "[1.] new",
            "between",
            "[7.] seven",
            "[8.] eight",
            "[•] a point",
            "[☐] to do",
            "[☑] done",
        ]
    );
    let What::Text(deep) = &read.items[5].what else { panic!() };
    let What::Text(first) = &read.items[1].what else { panic!() };
    assert!(deep.ready.look.indent_start > first.ready.look.indent_start);
    leads_back(&doc, &Design::plain(), &read);
}

#[test]
fn things_have_their_captions_and_are_called_by_the_counts_in_them() {
    let figure = |id: &str, caption: Vec<Inline>| {
        let figure = Block::Figure {
            id: id.into(),
            file: "00".into(),
            extension: ".PNG".into(),
            name: "owl.png".into(),
            alt: String::new(),
            width: 80,
            align: None,
            wrap: None,
        };
        captioned(figure, caption)
    };
    let cell = |words: &str, header| Written { content: vec![para(vec![text(words)])], header, ..Default::default() };
    let to = |target: &str| Inline::refers(target, RefForm::Full);
    let alone = |word: &str| vec![text(word), count("", "1")];
    let table = Block::Table(Rows {
        id: "t1".into(),
        rows: vec![vec![cell("Kind", true), cell("Length", true)], vec![cell("Little", false), cell("23 cm", false)]],
        ..Default::default()
    });
    let mut doc = of(vec![
        para(vec![text("In "), to("f2"), text(", "), to("f3"), text(" and "), to("t1"), text(".")]),
        figure("f1", counted("Figure", "An owl.")),
        figure("m1", counted("Map", "A map.")),
        Block::Row { items: vec![figure("f2", alone("Figure ")), figure("f3", vec![text("Not counted.")])] },
        captioned(table, counted("Table", "Of owls.")),
        Block::Parallel { left: vec![para(vec![text("μῆνιν")])], right: vec![para(vec![text("wrath")])] },
    ]);
    let more = vec![figure("f4", counted("Figure", "Another.")), figure("m2", alone("Map "))];
    doc.sections.push(section("e2", 1, "Second", more));
    let read = read_plain(&doc);
    assert_eq!(
        printed(&read),
        [
            "First",
            // One that no count calls is called what such things are.
            "In Figure 2, Figure and Table 1.",
            "Figure 1. An owl.",
            "Map 1. A map.",
            "Figure 2",
            "Not counted.",
            "Table 1. Of owls.",
            "Kind",
            "Length",
            "Little",
            "23 cm",
            "μῆνιν",
            "wrath",
            "Second",
            "Figure 3. Another.",
            "Map 2",
        ]
    );
    leads_back(&doc, &Design::plain(), &read);
}

#[test]
fn lines_of_verse_have_the_words_beside_them_and_begin_where_they_should() {
    let doc = of(vec![
        lines("line", vec![(None, "Sing, goddess, the wrath"), (None, "of Achilles son of Peleus,")]),
        lines("line", vec![(Some(mark().indent(1).margin("sic").done()), "the ruinous wrath"), (None, "that")]),
        kind("speaker", vec![text("Agamemnon")]),
        lines("line", vec![(None, "Who goes?")]),
        kind("speaker", vec![text("Odysseus")]),
        lines("line", vec![(Some(mark().continues().done()), "A friend.")]),
    ]);
    let read = read_plain(&doc);
    let texts: Vec<&Text> =
        read.items.iter().filter_map(|i| if let What::Text(t) = &i.what { Some(t) } else { None }).collect();
    assert_eq!(texts[1].ready.text, "Sing, goddess, the wrath\nof Achilles son of Peleus,");
    assert!(texts[1].beside.is_empty() && !texts[1].numbered);
    let [Beside { at: 0, margin, side: NumberPosition::Right }] = &texts[2].beside[..] else { panic!() };
    assert_eq!(margin, "sic");
    // They stand across from the numbers of the text.
    let mut design = Design::plain();
    number_by(&mut design, "l", json!({"numbers": "lines", "position": "outer"}));
    let numbered = read_in(&doc, &design, "chicago-author-date");
    let mut beside =
        numbered.items.iter().filter_map(|i| if let What::Text(t) = &i.what { Some(&t.beside) } else { None });
    assert_eq!(beside.find(|all| !all.is_empty()).unwrap()[0].side, NumberPosition::Inner);
    // The third line is set in by a step, the last by as much as the line before it and an em.
    let inset = |t: &Text| t.ready.things.get(&0).map_or(0.0, |thing| thing.frame.width().to_pt());
    assert_eq!(inset(texts[2]), texts[2].ready.look.indent_step);
    let before = Shaped::of(&texts[4].ready, 0..texts[4].ready.text.len());
    let width = before.clusters.iter().map(|c| c.width).sum::<f64>() + texts[6].ready.look.size;
    assert!(width > 20.0 && (inset(texts[6]) - width).abs() < 0.001, "{} and {width}", inset(texts[6]));
    leads_back(&doc, &Design::plain(), &read);
}

/// The one before is the last with words in it that stands in a paragraph of its own kind, in the same text: what stands
/// between the two is passed over, whatever it is.
#[test]
fn a_line_of_any_kind_begins_where_the_last_line_of_its_own_kind_ended() {
    let goes_on = |name: &str, words| lines(name, vec![(Some(mark().continues().done()), words)]);
    let cell = Written { content: vec![kind("dialogue", vec![text("In a cell")])], ..Default::default() };
    let mut doc = of(vec![
        kind("dialogue", vec![text("Who goes there?")]),
        kind("character", vec![text("The keeper")]),
        lines("line", vec![(None, "A verse between the two, and longer than either")]),
        Block::Table(Rows { rows: vec![vec![cell]], ..Default::default() }),
        lines("dialogue", vec![(None, " "), (Some(mark().continues().done()), "A friend.")]),
        goes_on("dialogue", "Pass."),
        // One of the writer's own goes on from none of the kind that it is based on.
        goes_on("k1", "Alone"),
        lines("k1", vec![(None, "Two"), (Some(mark().continues().done()), "in one")]),
    ]);
    doc.kinds = vec![OwnKind { id: "k1".into(), based_on: "line".into(), ..Default::default() }];
    let read = read_plain(&doc);
    let texts: Vec<&Text> =
        read.items.iter().filter_map(|i| if let What::Text(t) = &i.what { Some(t) } else { None }).collect();
    // Of the line with these words, how far in it begins and where it ends.
    let line = |words: &str| {
        let text = texts.iter().find(|text| text.ready.text.contains(words)).unwrap();
        let (ready, at) = (&text.ready, text.ready.text.find(words).unwrap());
        let room = at.checked_sub(THING.len_utf8()).and_then(|at| ready.things.get(&at));
        let inset = room.map_or(0.0, |thing| thing.frame.width().to_pt());
        let width = Shaped::of(ready, at..at + words.len()).clusters.iter().map(|c| c.width).sum::<f64>();
        (inset, inset + width, ready.look.size)
    };
    for (words, before) in
        [("A friend.", "Who goes there?"), ("Pass.", "A friend."), ("in one", "Two")].map(|(a, b)| (line(a), line(b)))
    {
        assert!(before.1 > 5.0 && (words.0 - before.1 - words.2).abs() < 0.001, "{words:?} after {before:?}");
    }
    // The first of its kind is set in by an em alone.
    let first = line("Alone");
    assert_eq!(first.0, first.2);
}

/// As the editor shows them (`passageKindsCss`): it is all that a mention is.
#[test]
fn a_kind_of_ones_own_that_is_based_on_mention_stands_in_quotation_marks() {
    let words = |words: &str, kind: &str| Inline::Text {
        text: words.into(),
        marks: [("kind".to_owned(), json!({"name": kind}))].into(),
    };
    let mut doc = of(vec![para(vec![text("Of "), words("ship", "k1"), text(" and "), words("sail", "k2")])]);
    let own = |id: &str, based_on: &str| OwnKind {
        id: id.into(),
        name: id.into(),
        family: glaukopis_document::kinds::Family::Words,
        based_on: based_on.into(),
        ..Default::default()
    };
    doc.kinds = vec![own("k1", "mention"), own("k2", "term")];
    doc.language = Some("da".into());
    let read = read_in(&doc, &crate::set::flow_tests::with(json!({})), "chicago-author-date");
    assert_eq!(printed(&read)[1..], ["Of »ship« and sail"]);
}

#[test]
fn what_is_of_a_kind_that_the_document_does_not_have_is_as_the_text_about_it() {
    let mut title = marked("a title", &[]);
    if let Inline::Text { marks, .. } = &mut title {
        marks.insert("kind".into(), json!({"name": "title"}));
    }
    let draft = kind("draft", vec![text("To do.")]);
    let doc = of(vec![kind("quote", vec![text("Of "), title]), kind("item", vec![text("One.")]), draft]);
    let items = |design: &Design| {
        let read = read_in(&doc, design, "chicago-author-date");
        let one = |item: &Item| match &item.what {
            What::Text(text) => format!("{} {}", item.style, text.ready.look_at(text.ready.text.len() - 1).italic),
            _ => String::new(),
        };
        read.items.iter().skip(1).map(one).collect::<Vec<_>>()
    };
    assert_eq!(items(&crate::set::flow_tests::with(json!({}))), ["quote true", "item false"]);
    // Only what every text has is there: a note to oneself is no longer known as one, and is printed.
    let mut bare = crate::set::flow_tests::with(json!({}));
    bare.kinds.retain(|id, _| id == "text");
    assert_eq!(items(&bare), ["text false", "item false", "text false"]);
}

/// Every text of a document that is read, each by its style.
fn texts_by_style(read: &Read) -> Vec<String> {
    let one = |item: &Item| match &item.what {
        What::Text(text) => format!("{}: {}", item.style, text.ready.text),
        _ => String::new(),
    };
    read.items.iter().skip(1).map(one).collect()
}

#[test]
fn what_the_look_of_a_kind_says_stands_about_its_words_and_about_none_where_there_are_none() {
    let of = |words: &str, name: &str, more: &[&str]| {
        let mut out = marked(words, more);
        if let Inline::Text { marks, .. } = &mut out {
            marks.insert("kind".into(), json!({"name": name}));
        }
        out
    };
    let design = crate::set::flow_tests::with(json!({"styles": {
        "quote": {"signBefore": "@quotation-mark", "signAfter": "@quotation-mark"},
        "item": {"signBefore": "[", "signApart": false},
        "title": {"signAfter": "*"},
        "term": {"based": "title", "signAfter": null},
    }}));
    let blocks = vec![
        // About the words and not about the line, one stretch for each kind, and what the paragraph says is not theirs.
        kind("quote", vec![text("Of "), of("a", "title", &[]), of(" b", "title", &["em"]), of("c", "mention", &[])]),
        kind("quote", vec![of("term", "term", &[]), text(" "), of("no kind", "gone", &[])]),
        kind("item", vec![text("One")]),
        // What a line is set in by stands before it, and a line that the writer ended is no end of the words.
        lines("quote", vec![(Some(mark().indent(1).done()), "in"), (None, "on")]),
        kind("quote", vec![text(" ")]),
        kind("item", vec![]),
        kind("parenthetical", vec![text("low")]),
    ];
    let doc = Document { language: Some("nb".into()), ..self::of(blocks) };
    assert_eq!(
        texts_by_style(&read_in(&doc, &design, "chicago-author-date")),
        [
            "quote: «Of a b*«c»»",
            "quote: «term no kind»",
            "item: •\u{a0}[One",
            "quote: \u{fffc}«in\non»",
            "item: •",
            "parenthetical: (low)",
        ]
    );
}

#[test]
fn a_document_has_the_ordinary_kind_that_it_says() {
    let speech = OwnKind { id: "speech".into(), ordinary: true, ..Default::default() };
    let one = |name: &str| kind(name, vec![text(name)]);
    let mut doc = of(vec![one("text"), one("nothing"), one("speech"), one("caption")]);
    doc.sections
        .push(Section { as_: Some("abstract".into()), ..section("b", 1, "B", vec![one("text"), one("speech")]) });
    let design = {
        let mut design = Design::plain();
        design.styles.insert("speech".into(), serde_json::from_value(json!({"size": 8})).unwrap());
        design.kinds.insert("speech".into(), serde_json::from_value(json!({"name": "Speech"})).unwrap());
        design
    };
    doc.kinds = vec![speech.clone()];
    let styles = |doc: &Document| -> Vec<String> {
        let read = read_in(doc, &design, "chicago-author-date");
        let is_text = |item: &&Item| matches!(item.what, What::Text(_)) && item.place.steps != [Step::Name];
        read.items.iter().filter(is_text).map(|item| item.style.clone()).collect()
    };
    // In a text that has a style of its own the ordinary kind has that, as before.
    assert_eq!(styles(&doc), ["speech", "speech", "speech", "caption", "abstract", "abstract"]);
    // Where the document has `text` too, that is a kind as any other.
    doc.kinds.push(OwnKind { id: "text".into(), ..Default::default() });
    assert_eq!(styles(&doc), ["text", "speech", "speech", "caption", "text", "abstract"]);
    doc.kinds.remove(0);
    assert_eq!(styles(&doc), ["text", "text", "speech", "caption", "abstract", "speech"], "none is said to be it");
}

#[test]
fn words_have_the_looks_of_their_marks() {
    let with =
        |words: &str, marks: Value| Inline::Text { text: words.into(), marks: serde_json::from_value(marks).unwrap() };
    let doc = of(vec![
        para(vec![
            text("  Two  spaces\nand a line, "),
            marked("leaning", &["em"]),
            with(" a title", json!({"kind": {"name": "title"}})),
            with(" a word", json!({"kind": {"name": "title"}, "em": true})),
            text(" of "),
            with("mênis", json!({"kind": {"name": "mention"}})),
            with(" itself", json!({"kind": {"name": "mention"}, "strong": true})),
            text(", "),
            with("Grieche", json!({"lang": {"tag": "de"}})),
            with(" here", json!({"link": {"href": "https://example.org/"}})),
            with(" there", json!({"link": {"href": "javascript:x"}})),
            text(", "),
            marked("small", &["smallcaps"]),
            text(" "),
            with("lit", json!({"ground": {"value": "#FFE066"}})),
            text("."),
        ]),
        kind("code", vec![text("if x:\n  go()\n\tend")]),
    ]);
    let read = read_in(&doc, &crate::set::flow_tests::with(json!({})), "chicago-author-date");
    let What::Text(t) = &read.items[1].what else { panic!() };
    let r = &t.ready;
    assert!(
        r.text.starts_with("Two spaces and a line, leaning a title a word of “mênis itself”, Grieche here there, "),
        "{}",
        r.text
    );
    let look = |words: &str| r.look_at(r.text.find(words).unwrap()).clone();
    assert!(look("leaning").italic && look("a title").italic && !look("a word").italic);
    assert_eq!((look("itself").weight, look("mênis").weight), (700, 400));
    assert_eq!((look("Grieche").language.as_deref(), look("Two").language.as_deref()), (Some("de"), Some("en")));
    assert_eq!(r.links.len(), 1);
    assert_eq!(&r.text[r.links[0].0.clone()], " here");
    assert_eq!(look("lit").behind.as_deref(), Some("#ffe066"));
    // The same look is the same one, so that pieces of it are set as one.
    assert!(std::sync::Arc::ptr_eq(&look("Two"), &look(" of ")));
    let What::Text(code) = &read.items[2].what else { panic!() };
    assert_eq!(code.ready.text.replace('\u{a0}', "_"), "if x:\n__go()\n____end");
    leads_back(&doc, &Design::plain(), &read);
}

#[test]
fn notes_are_counted_and_stand_by_themselves() {
    let note = |words: &str| Inline::Footnote { content: vec![text(words)], place: None };
    let doc = of(vec![
        para(vec![text("One"), note("The first."), text(" and two"), note("The second."), text(".")]),
        kind("draft", vec![text("Not this"), note("nor this")]),
        para(vec![]),
        para(vec![text("Three."), note("The third.")]),
    ]);
    let read = read_plain(&doc);
    assert_eq!(printed(&read), ["First", "One1 and two2.", "Three.3", "1_The first.", "2_The second.", "3_The third."]);
    let What::Text(t) = &read.items[2].what else { panic!() };
    assert_eq!(t.ready.notes, [(2, 6)]);
    assert_eq!(read.items[2].place.steps, [Step::Block(3)]);
    assert_eq!(read.notes[2].place.steps, [Step::Block(3), Step::Note(6)]);
    assert_eq!(
        serde_json::to_value(&read.notes[2].place).unwrap(),
        json!({"element": "e1", "steps": [{"block": 3}, {"note": 6}]})
    );
    leads_back(&doc, &Design::plain(), &read);
}

/// The number of a note that is called in a name stands before the note as before any other, however the number of the
/// name stands to that.
#[test]
fn a_note_in_a_name_has_its_number_before_it() {
    let mut doc = of(vec![para(vec![text("The owl.")])]);
    let note = Inline::Footnote { content: vec![text("Of owls.")], place: None };
    doc.sections[0].heading = Some(vec![text("First"), note]);
    for (together, name) in [("over", "1\nFirst1"), ("under", "First1\n1"), ("before", "1_First1")] {
        let design = with(json!({
            "levels": ["chapter"],
            "parts": {"chapter": {"numbered": "always", "together": together}},
            "styles": {"heading-chapter": {"sign": "1"}}
        }));
        let read = read_in(&doc, &design, "chicago-author-date");
        assert_eq!(printed(&read), [name, "The owl.", "1_Of owls."], "{together}");
    }
}

#[test]
fn citations_are_what_the_style_makes_of_them() {
    let mut doc = sample();
    doc.references.push(reference("r3", "x", "@book{x, author={Dodds, E. R.}, title={Greeks}, date={1951}}"));
    doc.sections[1].blocks.push(para(vec![
        text("Said before "),
        cite("r1", Some("80")),
        text(", and "),
        cite("none", None),
        text("."),
    ]));
    let read = read_plain(&doc);
    let lines = printed(&read);
    assert_eq!(lines[2], "A wrath that is *more* than anger (Nagy 1979, 73). It belongs to gods.1");
    assert_eq!(lines[4], "Said before (Nagy 1979, 80), and [reference not found].");
    assert_eq!(lines[5], "1_So the scholia; (West 1988).");
    assert_eq!(read.missing, ["none"]);
    leads_back(&doc, &Design::plain(), &read);
    // In capitals where the words about them are.
    let upper = with(json!({"styles": {"text": {"caps": "upper"}}}));
    let capitals = read_in(&doc, &upper, "chicago-author-date");
    assert_eq!(printed(&capitals)[4], "SAID BEFORE (NAGY 1979, 80), AND [REFERENCE NOT FOUND].");
    leads_back(&doc, &upper, &capitals);

    // In a style of notes the sign stands after the stop, close to the word before.
    let read = read_in(&doc, &Design::plain(), "chicago-notes-bibliography");
    let lines = printed(&read);
    assert_eq!(lines[2], "A wrath that is *more* than anger.1 It belongs to gods.2");
    assert_eq!(lines[4], "Said before,3 and [reference not found].");
    assert_eq!(read.notes.len(), 3);
    assert_eq!(read.notes.iter().map(|n| n.made).collect::<Vec<_>>(), [true, false, true]);
    assert!(lines[5].starts_with("1_Gregory Nagy, The Best of the Achaeans"), "{}", lines[5]);
    assert!(lines[6].starts_with("2_So the scholia; ") && lines[6].contains("West"), "{}", lines[6]);
    assert_eq!(lines[7], "3_Nagy, The Best of the Achaeans, 80.");
    let made = read.notes[0].text.as_ref().unwrap();
    assert!(made.ready.look_at(made.ready.text.find("The Best").unwrap()).italic);
    leads_back(&doc, &Design::plain(), &read);
}

/// What stands among words and is none has the marks that they have, and a title that the style has in italics stands
/// upright in a citation that is in italics itself.
#[test]
fn a_citation_a_formula_and_a_number_in_the_text_have_the_marks_of_the_words_about_them() {
    let marks = |names: &[&str]| names.iter().map(|name| ((*name).to_owned(), Value::Bool(true))).collect();
    let mut doc = sample();
    doc.references.push(reference("r3", "x", "@book{x, title={Greeks}, date={1951}}"));
    let with = |names: &[&str]| {
        let marked = |thing| with_marks(thing, marks(names));
        para(vec![
            text("See "),
            marked(cite("r3", None)),
            text(" and "),
            marked(Inline::math("x_1")),
            text(" at "),
            marked(placed("v", "3:16")),
            text("."),
        ])
    };
    doc.sections[1].blocks = vec![with(&[]), with(&["em"]), with(&["strong", "underline"])];
    let mut design = Design::plain();
    number_by(&mut design, "v", json!({"numbers": "places"}));
    // Sections with no ids are one text to what is counted.
    doc.sections.iter_mut().enumerate().for_each(|(n, section)| section.element = Some(format!("e{n}")));
    let read = read_in(&doc, &design, "chicago-author-date");
    let looks: Vec<_> = (read.items.iter())
        .filter_map(|item| if let What::Text(t) = &item.what { Some(&t.ready) } else { None })
        .filter(|ready| ready.text.starts_with("See (Greeks"))
        .map(|ready| {
            ["See", "(", "Greeks", "1951", &THING.to_string(), "3:16"].map(|words| {
                let look = ready.look_at(ready.text.find(words).unwrap());
                (look.italic, look.weight, look.underline)
            })
        })
        .collect();
    let [plain, slanted, bold] = looks[..] else { panic!("{}", looks.len()) };
    let usual = (false, 400, false);
    assert_eq!(plain[..4], [usual, usual, (true, 400, false), usual]);
    assert_eq!(slanted[..4], [usual, (true, 400, false), usual, (true, 400, false)]);
    assert!(slanted[5].0 && !plain[5].0);
    let all = (false, 700, true);
    assert_eq!(bold, [usual, all, (true, 700, true), all, all, all]);
    leads_back(&doc, &Design::plain(), &read);
}

#[test]
fn formulas_stand_in_the_line_and_on_lines_of_their_own() {
    let equation = |id: &str, tex: &str, numbered: bool| {
        let number = if numbered { vec![text("("), count("", "1"), text(")")] } else { vec![] };
        captioned(Block::Equation { id: id.into(), tex: tex.into(), align: None }, number)
    };
    let doc = of(vec![
        para(vec![
            text("Let "),
            Inline::math("x_1"),
            text(" be as in "),
            Inline::refers("q", RefForm::Full),
            text("."),
        ]),
        equation("q", "a^2 + b^2 = c^2", true),
        equation("", "\\sum_{i=1}^n i", false),
        equation("", "\\frac{1}{", false),
    ]);
    let read = read_plain(&doc);
    let What::Text(t) = &read.items[1].what else { panic!() };
    assert_eq!(t.ready.text, format!("Let {THING} be as in (1)."));
    assert_eq!(t.ready.things.len(), 1);
    let What::Formula(q) = &read.items[2].what else { panic!("{:?}", read.items[2].what) };
    let What::Text(number) = &read.items[2].kept[0].what else { panic!() };
    assert_eq!(number.ready.text, "(1)");
    assert!(q.formula.frame.width().to_pt() > 40.0);
    assert!(matches!(&read.items[3].what, What::Formula(_)) && read.items[3].kept.is_empty());
    assert!(matches!(&read.items[4].what, What::Text(t) if t.ready.text == "\\frac{1}{"));
    assert_eq!(read.said.len(), 1);
}

#[test]
fn formulas_are_set_in_the_font_of_the_document_for_them_and_in_its_bold_in_bold_words() {
    let math = || Inline::math("x_1");
    let mut doc = of(vec![
        para(vec![text("Let "), math(), text(" be.")]),
        Block::Equation { id: "q".into(), tex: "a^2 + b^2 = c^2".into(), align: None },
    ]);
    doc.sections[0].heading = Some(vec![text("Where "), math()]);
    // The family and the weight that the formula of the name, of the paragraph and on a line of its own are set in.
    let set_in = |fonts: Value| {
        let design = with(json!({"styles": {"heading-1": {"weight": 700}}, "fonts": fonts}));
        let read = read_in(&doc, &design, "chicago-author-date");
        let one = |item: &Item| {
            let thing = match &item.what {
                What::Text(t) => t.ready.things.values().next().unwrap(),
                What::Formula(q) => &q.formula,
                other => panic!("{other:?}"),
            };
            let faces = &thing.fonts.as_ref().unwrap().faces;
            assert_eq!(faces.len(), 1);
            let info = faces[0].0.info();
            (info.family.clone(), info.variant.weight.to_number())
        };
        read.items.iter().map(one).collect::<Vec<_>>()
    };
    let all = |family: &str, weights: [u16; 3]| weights.map(|weight| (family.to_owned(), weight));
    let usual = all("New Computer Modern Math", [700, 450, 450]);
    assert_eq!(set_in(json!({})), usual);
    assert_eq!(set_in(json!({"formula": "Libertinus Math"})), all("Libertinus Math", [400, 400, 400]));
    // What is not there, and what is made for words, is set in what formulas are set in where nothing is said.
    assert_eq!(set_in(json!({"formula": "No Such Font"})), usual);
    assert_eq!(set_in(json!({"formula": "Andika"})), usual);
}

#[test]
fn a_formula_that_may_break_is_read_in_its_parts() {
    let equation = |tex: &str| Block::Equation { id: "q".into(), tex: tex.into(), align: None };
    let doc = of(vec![
        para(vec![text("So "), Inline::math("a + b \\allowbreak = c \\allowbreak + d"), text(".")]),
        equation("x^2 + y^2 \\allowbreak = \\frac{1 \\allowbreak + z}{2}"),
        // A part that cannot be read by itself: it is set whole, and nothing is said of it.
        para(vec![Inline::math("a ^ \\allowbreak b")]),
        equation("a = b"),
    ]);
    let read = read_plain(&doc);
    let What::Text(t) = &read.items[1].what else { panic!() };
    assert_eq!(t.ready.text, format!("So {THING}{THING}{THING}."));
    assert_eq!(t.ready.places.close.first(), Some(&(3..3 + 3 * THING.len_utf8())));
    assert_eq!(t.ready.places.close.len(), 1);
    let rooms: Vec<[f64; 2]> = t.ready.things.values().map(|thing| thing.room).collect();
    assert!(rooms[0][0] == 0.0 && rooms[1][0] > 2.0 && rooms[2][0] > 1.5 && rooms[2][1] == 0.0, "{rooms:?}");
    // Every part is of the place of the formula.
    assert!(t.ready.things.keys().all(|&at| t.ready.source(at) == 3));
    let What::Formula(q) = &read.items[2].what else { panic!() };
    // Not within a fraction.
    assert_eq!(q.parts.len(), 2);
    let wide: f64 = q.parts.iter().map(|part| part.frame.width().to_pt()).sum();
    assert!((wide - q.formula.frame.width().to_pt()).abs() < 0.01);
    let What::Text(t) = &read.items[3].what else { panic!() };
    assert_eq!((t.ready.things.len(), t.ready.places.close.len()), (1, 0));
    assert!(matches!(&read.items[4].what, What::Formula(f) if f.parts.is_empty()));
    assert!(read.said.is_empty(), "{:?}", read.said);
}

/// A book for trying it on, of those in `tests/books/`: a chapter, a paragraph, a break or a note on each line.
pub(crate) fn book(name: &str, language: &str) -> Option<Document> {
    let file = Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/books").join(name);
    let Ok(written) = std::fs::read_to_string(&file) else {
        glaukopis_base::testing::passed_over(&format!("{} is not here", file.display()));
        return None;
    };
    let notes: BTreeMap<&str, &str> = written.lines().filter_map(|l| l.strip_prefix("N\t")?.split_once('\t')).collect();
    let mut sections: Vec<Section> = Vec::new();
    for line in written.lines() {
        let (what, rest) = line.split_once('\t').unwrap_or_default();
        match what {
            "C" => {
                let title = rest.split_once('\t').map_or(rest, |(_, title)| title);
                sections.push(section(&format!("c{}", sections.len()), 1, title, vec![]));
            }
            "P" => {
                let mut content = Vec::new();
                for (n, piece) in rest.split('{').enumerate() {
                    let words = match piece.split_once('}') {
                        Some((said, words)) if n > 0 => {
                            let (what, said) = said.split_once(':').unwrap();
                            content.push(match what {
                                "n" => Inline::Footnote {
                                    content: vec![text(notes.get(said).copied().unwrap_or("(missing)"))],
                                    place: None,
                                },
                                "i" => marked(said, &["em"]),
                                _ => placed("v", said),
                            });
                            words
                        }
                        _ => piece,
                    };
                    if !words.is_empty() {
                        content.push(text(words));
                    }
                }
                if sections.is_empty() {
                    sections.push(section("c0", 0, "", vec![]));
                }
                sections.last_mut().unwrap().blocks.push(para(content));
            }
            "B" => sections.last_mut().unwrap().blocks.push(kind("break", vec![])),
            _ => {}
        }
    }
    Some(Document { language: Some(language.into()), sections, ..Default::default() })
}

#[test]
fn a_real_book_is_read_whole_and_every_letter_of_it_leads_back() {
    for (name, language, least) in
        [("gibbon.txt", "en", 1_000_000), ("greek.txt", "grc", 20_000), ("english.txt", "en", 20_000)]
    {
        let Some(doc) = book(name, language) else { return };
        let mut design = Design::plain();
        // The numbers in the one of the texts are of this.
        number_by(&mut design, "v", json!({"numbers": "places"}));
        let begun = std::time::Instant::now();
        let read = read_in(&doc, &design, "chicago-author-date");
        eprintln!("{name}: read in {:?}, {} things and {} notes", begun.elapsed(), read.items.len(), read.notes.len());
        let written: usize = doc.sections.iter().map(|s| s.blocks.len() + usize::from(s.heading.is_some())).sum();
        assert_eq!(read.items.len(), written);
        let letters = leads_back(&doc, &design, &read);
        eprintln!("{name}: {letters} letters");
        assert!(letters > least, "{letters}");
    }
}

/// Capitals are of all that is printed in a look that has them: of the number before a name, of what points elsewhere
/// and of a count, as of the words that were written. A formula that cannot be read stands as it was written.
#[test]
fn capitals_are_of_the_numbers_and_of_what_is_made_too() {
    let upper = with(json!({
        "styles": {"heading-1": {"numbered": true, "sign": "Chapter 1", "caps": "upper"}, "text": {"caps": "upper"}}
    }));
    let refers = |target: &str| Inline::refers(target, RefForm::Full);
    let figure = Block::Equation { id: "q".into(), tex: "a^2 + b^2 = c^2".into(), align: None };
    let doc = of(vec![
        para(vec![text("As in "), refers("q"), text(" of "), refers("e1"), text(".")]),
        captioned(figure, vec![text("Fig. "), count("", "a")]),
        Block::Equation { id: String::new(), tex: "\\frac{1}{".into(), align: None },
    ]);
    let read = read_in(&doc, &upper, "chicago-author-date");
    assert_eq!(printed(&read), ["CHAPTER 1_FIRST", "AS IN FIG. A OF CHAPTER 1.", "FIG. A", "\\frac{1}{"]);
}

/// A tab that the writer has put in goes to the next place that the paragraph has, and where nothing is said of any to
/// the next half inch, as after the last of those that are said. In a name, and where that is printed again, it is a
/// space; and what the program sets together has none where its style has no tabs.
#[test]
fn a_tab_is_one_in_any_text_and_a_space_in_a_name() {
    let mut doc = tree("Lunch\n", |_| vec![para(vec![text("Soup\t90")])]);
    doc.sections[0].heading = Some(vec![text("Lunch\tat noon")]);
    let read = read_in(&doc, &with(json!({"contents": {"on": true}})), "chicago-author-date");
    let printed = printed(&read);
    assert!(printed.contains(&"Soup\t90".to_owned()), "{printed:?}");
    assert!(printed.contains(&"Lunch at noon".to_owned()), "{printed:?}");
}
