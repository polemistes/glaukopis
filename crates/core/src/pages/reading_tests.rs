use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::OnceLock;
use std::sync::atomic::AtomicBool;

use serde_json::{Value, json};

use super::adjusting::Nearer;
use super::asking::Means;
use super::design::{Design, laid_over};
use super::flow_tests::with;
use super::letters::Shaped;
use super::order::{Stretch, in_order};
use super::reading::*;
use super::ready::{THING, To};
use crate::document::fixtures::{cite, kind, lines, mark, marked, para, reference, sample, text};
use crate::document::{
    Block, Cell as Written, Document, Inline, Numbering, Part, Placed, RefForm, Section, Side, Table as Rows,
};
use crate::export::tools::{Configured, Tools, discover};
use crate::templates::kinds::entry_of;

pub(super) fn resources() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources")
}

fn tools() -> &'static Tools {
    static TOOLS: OnceLock<Tools> = OnceLock::new();
    TOOLS.get_or_init(|| discover(&Configured::default()))
}

pub(super) fn pandoc() -> bool {
    let there = tools().pandoc.is_some();
    if !there {
        crate::testing::passed_over("Pandoc is not installed");
    }
    there
}

pub(super) fn read_in(doc: &Document, design: &Design, style: &str) -> Read {
    read_with_pictures(doc, design, style, None)
}

/// The same, with the folder that the files of pictures are in.
pub(super) fn read_with_pictures(doc: &Document, design: &Design, style: &str, pictures: Option<PathBuf>) -> Read {
    read_whole(doc, design, &Nearer::default(), style, pictures)
}

/// The same, with what is said within elements and of single places.
pub(super) fn read_whole(
    doc: &Document,
    design: &Design,
    nearer: &Nearer,
    style: &str,
    pictures: Option<PathBuf>,
) -> Read {
    let work = tempfile::tempdir().unwrap();
    let style = resources().join(format!("csl/styles/{style}.csl"));
    assert!(style.exists());
    let stop = AtomicBool::new(false);
    let means = Means {
        tools: tools(),
        resources: &resources(),
        library: None,
        pictures: pictures.as_deref(),
        style: &style,
        work: work.path(),
        stop: &stop,
    };
    read_nearer(doc, design, nearer, &means).unwrap()
}

/// The plain design with headings that are numbered.
fn numbered_headings() -> Design {
    let mut design = Design::plain();
    design.styles.get_mut("heading").unwrap().insert("numbered".into(), true.into());
    design
}

pub(super) fn read_plain(doc: &Document) -> Read {
    read_in(doc, &Design::plain(), "chicago-author-date")
}

/// A document of one section with a name.
pub(super) fn of(blocks: Vec<Block>) -> Document {
    Document { language: Some("en".into()), sections: vec![section("e1", 1, "First", blocks)], ..Default::default() }
}

pub(super) fn section(id: &str, level: u8, name: &str, blocks: Vec<Block>) -> Section {
    let heading = (!name.is_empty()).then(|| vec![text(name)]);
    Section { level, heading, blocks, element: Some(id.into()), ..Default::default() }
}

/// A document by its tree: an element on each line, set in by two spaces for
/// each that it stands in, with its name, or `-` for one that has none, and
/// after a colon what the writer says it is. Its blocks are asked for by its
/// number. It is as the interface hands it over (`project/model/document.ts`): what
/// stands after the colon is what the element is set as, by its id, and one that
/// stands at the top as a part of the catalogue is a part of the document.
pub(super) fn tree(written: &str, blocks: impl Fn(usize) -> Vec<Block>) -> Document {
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
pub(super) fn printed(read: &Read) -> Vec<String> {
    let mut out = Vec::new();
    read.each_text(&mut |_, text| {
        let sign = text.sign.as_ref().map(|s| format!("[{}] ", s.text)).unwrap_or_default();
        out.push(format!("{sign}{}", text.ready.text.replace('\u{a0}', "_")));
    });
    out
}

/// What was written at a place.
pub(super) fn written_at<'a>(row: &[Stretch<'a>], place: &Place) -> &'a [Inline] {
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
            (Step::Name, _) => At::Line(stretch.heading.unwrap_or_default()),
            (Step::Block(n), At::Blocks(list)) => At::Block(&list[*n as usize]),
            (Step::Side(n), At::Block(Block::Parallel { left, right })) => {
                At::Blocks(if *n == 0 { left } else { right })
            }
            (Step::Of(n), At::Block(Block::Row { items })) => At::Block(&items[*n as usize]),
            (Step::Caption, At::Block(Block::Figure { caption, .. })) => At::Line(caption),
            (Step::Caption, At::Block(Block::Table(t))) => At::Line(&t.caption),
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
pub(super) fn leads_back(doc: &Document, design: &Design, read: &Read) -> usize {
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
    let to = |target: &str, form| Inline::CrossRef { target: target.into(), form };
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
    assert_eq!(styles[..5], ["heading-1", "heading-2", "heading-1", "text", "heading-2"]);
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
}

/// A book that has parts, with what stands beside them.
/// The tree of the examples of `levels.md`.
pub(super) const THE_SEA: &str = "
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

pub(super) fn the_sea() -> Value {
    json!({
        "levels": ["part", "chapter", "section"],
        "others": ["preface", "appendix"],
        "parts": {"preface": {"like": "chapter"}, "appendix": {"like": "chapter"}}
    })
}

/// The examples of `levels.md`, read with the design that they are of: what each element's number is.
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

pub(super) const IN_PARTS: &str = "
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
pub(super) fn in_parts(more: Value) -> Design {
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
            "heading-section": {"based": "heading-2", "numbered": true, "sign": "1.1"},
            "caption-figure": {"sign": "@figure 1.1:"}
        },
        "labels": {"figure": "figure"},
        "notes": {"again": "chapter"}
    }));
    over(&mut design, more);
    design
}

/// More said over a design.
pub(super) fn over(design: &mut Design, more: Value) {
    let all = laid_over(&serde_json::to_value(&*design).unwrap(), &more);
    *design = serde_json::from_value(all).unwrap();
}

fn owl(caption: &str) -> Block {
    Block::Figure {
        id: String::new(),
        file: "00".into(),
        extension: "png".into(),
        name: "owl.png".into(),
        caption: vec![text(caption)],
        alt: String::new(),
        width: 80,
        label: None,
        align: None,
        wrap: None,
    }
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
            _ => said.push(line.replace(":_An owl.", "")),
        }
    }
    let said: Vec<[&str; 3]> = said.as_chunks::<3>().0.iter().map(|of| [0, 1, 2].map(|n| of[n].as_str())).collect();
    let (first, next) = ("It is1 so2", "It is3 so4");
    assert_eq!(
        said,
        [
            // What is in no chapter has no number of one, and is counted through them.
            ["Before all", first, "Figure 1"],
            ["Who helped", next, "Figure 2"],
            ["1._Introduction", first, "Figure 1.1"],
            ["1.1_Why", next, "Figure 1.2"],
            ["Part I:_The sea", first, "Figure 3"],
            ["2._Waves", first, "Figure 2.1"],
            ["3._Tides", first, "Figure 3.1"],
            ["3.1_Of the moon", next, "Figure 3.2"],
            ["3.2_Of the wind", "It is5 so6", "Figure 3.3"],
            ["Storms", "It is7 so8", "Figure 3.4"],
            ["Part II:_The land", first, "Figure 4"],
            // One without a name stands beside the chapters, and what is in it are chapters.
            ["-", first, "Figure 5"],
            ["4._Shores", first, "Figure 4.1"],
            ["4.1_Sand", next, "Figure 4.2"],
            ["What to know", first, "Figure 6"],
            ["Dunes", next, "Figure 7"],
            ["5._Hills", first, "Figure 5.1"],
            ["6._In the end", first, "Figure 6.1"],
            ["A_The tables", first, "Figure 8"],
            ["More of them", next, "Figure 9"],
        ]
    );
    leads_back(&doc, &in_parts(json!({})), &read);
    // A sign that asks for more has the part too, and where there is none nothing in its place.
    let styles = json!({"heading-section": {"sign": "I.1.1"}, "caption-figure": {"sign": "@figure 1.1.1"}});
    let read = read_in(&doc, &in_parts(json!({"styles": styles})), "chicago-author-date");
    let numbers = |read: &Read| {
        let of = |e: &&Element| e.is.as_ref().and_then(|is| is.level) == Some(2);
        read.elements.iter().filter(of).map(|e| e.number.clone().unwrap()).collect::<Vec<_>>().join(" ")
    };
    assert_eq!(numbers(&read), "1.1 I.3.1 I.3.2 II.4.1");
    let figures: Vec<String> =
        printed(&read).iter().filter_map(|l| Some(l.strip_suffix("_An owl.")?.to_owned())).collect();
    assert_eq!(figures[5..10], ["Figure 2.1", "Figure 3.1", "Figure 3.1.1", "Figure 3.2.1", "Figure 3.2.2"]);
}

#[test]
fn what_is_deeper_than_the_last_division_goes_on_from_there() {
    let written = "
One
  First
    - : Aside
      Within it
    Deeper
      Deeper still
    And again
  Second
    Here too
Two
  Third
    At last
";
    let sign = json!({"numbered": true, "sign": "1.1.1.1"});
    let said = json!({"divisions": ["book", "title"], "parts": {"Aside": {}}, "styles": {"heading": sign, "heading-1": {"sign": "1"}, "heading-2": {"sign": "1.1"}, "heading-3": {"sign": "1.1.1"}, "heading-4": {"sign": "1.1.1.1"}}});
    let read = read_in(&tree(written, |_| vec![]), &with(said), "chicago-author-date");
    assert_eq!(
        printed(&read),
        [
            "1_One",
            "1.1_First",
            "Within it",
            "1.1.1_Deeper",
            "1.1.1.1_Deeper still",
            "1.1.2_And again",
            "1.2_Second",
            "1.2.1_Here too",
            "2_Two",
            "2.1_Third",
            "2.1.1_At last",
        ]
    );
}

/// A play, whose second scene has no name.
const PLAY: &str = "
The persons : cast
The storm
  On the deck
  - : Scene
  On the shore
    To himself
The calm
  In a cave
What came of it : Scene
";

fn play(more: Value) -> Design {
    let mut design = with(json!({
        "divisions": ["act", "scene"],
        "parts": {"act": {"heading": "heading-act"}, "scene": {"heading": "heading-scene", "text": "quote"}},
        "styles": {
            "heading-act": {"based": "heading-1", "numbered": true, "sign": "Act I."},
            "heading-scene": {"based": "heading-2", "numbered": true, "sign": "Scene 1."}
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
    assert_eq!(told, ["", "0 act I", "1 scene 1", "1 scene 2", "1 scene 3", "", "0 act II", "1 scene 1", "1 scene 1"]);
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
    let to = Inline::CrossRef { target: "On the shore".into(), form: RefForm::Full };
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
    neither.styles.get_mut("heading-scene").unwrap().insert("numbered".into(), false.into());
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
            "parts": {"appendix": {"heading": "heading-last"}},
            "styles": {
                "text": {"size": 10}, "heading-1": {"scale": 2}, "heading-2": {"scale": 1.5},
                "heading-last": {"based": "heading", "scale": 1.2, "numbered": true, "sign": "A", "signOver": true},
            }
        }));
        over(&mut design, more);
        let read = read_in(&doc, &design, "chicago-author-date");
        let of =
            |i: &Item| if let What::Text(t) = &i.what { (t.ready.look.size, t.ready.text.clone()) } else { panic!() };
        read.items.iter().filter(|i| i.style.starts_with("heading-last")).map(of).collect()
    };
    // Its number is on a line of its own, and it has nothing of how names so deep look.
    let of = |size: f64, letter: &str| (size, format!("{letter}\nThe rest"));
    assert_eq!(looks(json!({})), [of(12.0, "A"), of(12.0, "B")]);
    assert_eq!(looks(json!({"styles": {"heading-last-2": {"size": 9}}})), [of(12.0, "A"), of(9.0, "B")]);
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
    let novel = |nameless: bool| {
        with(json!({
            "divisions": [{"name": "chapter", "nameless": nameless}, "section"],
            "parts": {"chapter": {"heading": "heading-chapter"}, "section": {"heading": "heading-section"}},
            "styles": {
                "heading-chapter": {"based": "heading-1", "numbered": true, "sign": "1"},
                "heading-section": {"based": "heading-2", "numbered": true, "sign": "1.1"}
            }
        }))
    };
    let names = |design: &Design| {
        let read = read_in(&doc, design, "chicago-author-date");
        printed(&read).into_iter().filter(|line| !line.starts_with("Words")).collect::<Vec<_>>()
    };
    assert_eq!(names(&novel(true)), ["1", "2_Setting out", "3", "3.1_A part of it"]);
    // A style of its own may hold for those without one: they have a number, which tells how many there have been.
    let mut either = novel(true);
    either.styles.get_mut("heading-chapter").unwrap().insert("numbered".into(), false.into());
    let nameless = json!({"numbered": true, "sign": "I"});
    either.styles.insert("heading-chapter-nameless".into(), nameless.as_object().unwrap().clone());
    assert_eq!(names(&either), ["I", "Setting out", "III", "3.1_A part of it"]);
    // Where the design does not say it, what stands in one without a name is as if it stood beside it.
    assert_eq!(names(&novel(false)), ["1_Setting out", "2_A part of it"]);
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
        "divisions": ["chapter", "section"],
        "parts": {"chapter": {"heading": "heading-chapter"}, "section": {"heading": "heading-section"}},
        "styles": {
            "heading-chapter": {"based": "heading-1", "numbered": true, "sign": "1."},
            "heading-section": {"based": "heading-2", "numbered": true, "sign": "1.1"},
            "caption-figure": {"sign": "@figure 1.1"}
        },
        "labels": {"figure": "figure"}
    }));
    let said = json!({"adjusted": [{
        "id": "n", "element": "Introduction", "on": "paragraph", "from": {"steps": ["name"], "at": 0}, "said": {"numbered": false}
    }]});
    let nearer: Nearer = serde_json::from_value(said).unwrap();
    let all =
        |design: &Design, nearer: &Nearer| printed(&read_whole(&doc, design, nearer, "chicago-author-date", None));
    let expected = [
        ["Introduction", "Figure 1_An owl."],
        ["Why", "Figure 2_An owl."],
        ["1._One", "Figure 1.1_An owl."],
        ["1.1_First", "Figure 1.2_An owl."],
        ["2._Two", "Figure 2.1_An owl."],
        ["2.1_Second", "Figure 2.2_An owl."],
    ];
    assert_eq!(all(&design, &nearer), expected.concat());
    // The same by depth, where no divisions are said.
    design.levels.clear();
    design.parts.clear();
    for (style, sign) in [("heading-1", "1."), ("heading-2", "1.1")] {
        let said = design.styles.get_mut(style).unwrap();
        said.extend(json!({"numbered": true, "sign": sign}).as_object().unwrap().clone());
    }
    assert_eq!(all(&design, &nearer), expected.concat());
    // Where none of them is numbered, what stands in them is counted in them all the same.
    design.styles.get_mut("heading-1").unwrap().insert("numbered".into(), false.into());
    let named: Vec<String> =
        all(&design, &Nearer::default()).into_iter().filter(|l| !l.starts_with("Figure")).collect();
    assert_eq!(named, ["Introduction", "1.1_Why", "One", "2.1_First", "Two", "3.1_Second"]);
}

#[test]
fn what_stands_after_a_name_may_go_by_the_division_it_is_the_name_of() {
    let said = json!({"styles": {
        "quote-after-heading-Scene": {"dropLines": 3},
        "quote-after-heading-scene-2": {"dropLines": 9},
        "quote-after-heading-2": {"dropLines": 4},
        "text-after-heading": {"dropLines": 2},
        "text-after-heading-1": {"dropLines": 5}
    }});
    let drops = |design: &Design| {
        let doc = tree(PLAY, |_| vec![para(vec![text("Words.")]), para(vec![text("More.")])]);
        let read = read_in(&doc, design, "chicago-author-date");
        let of = |item: &Item| match &item.what {
            What::Text(t) if t.ready.text == "Words." => Some((t.ready.look.drop_lines, item.paired)),
            What::Text(t) if t.ready.text == "More." => {
                assert!(t.ready.look.drop_lines < 2 && !item.paired);
                None
            }
            _ => None,
        };
        read.items.iter().filter_map(of).collect::<Vec<_>>()
    };
    // The persons, an act, two scenes of which one has its number alone, the last of them, an aside, and so on.
    let (none, scene) = ((0, false), (3, true));
    let all = drops(&play(said.clone()));
    assert_eq!(all, [(5, true), none, scene, scene, scene, (2, true), none, scene, scene]);
    // Whatever style the name has: here that of its depth.
    let mut by_depth = play(said);
    by_depth.parts.get_mut("scene").unwrap().heading = None;
    // The names there have no numbers, so that nothing stands before the text of the scene without one.
    assert_eq!(drops(&by_depth), [&all[..3], &[none], &all[4..]].concat());
    // Where nothing is said of the division the depth says it.
    by_depth.styles.remove("quote-after-heading-Scene");
    assert_eq!(drops(&by_depth)[2], (4, true));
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
fn things_have_their_captions_and_their_labels() {
    let figure = |id: &str, caption: &str, label: Option<&str>| Block::Figure {
        id: id.into(),
        file: "00".into(),
        extension: ".PNG".into(),
        name: "owl.png".into(),
        caption: if caption.is_empty() { vec![] } else { vec![text(caption)] },
        alt: String::new(),
        width: 80,
        label: label.map(str::to_owned),
        align: None,
        wrap: None,
    };
    let cell = |words: &str, header| Written { content: vec![para(vec![text(words)])], header, ..Default::default() };
    let to = |target: &str| Inline::CrossRef { target: target.into(), form: RefForm::Full };
    let mut doc = of(vec![
        para(vec![text("In "), to("f2"), text(", "), to("f3"), text(" and "), to("t1"), text(".")]),
        figure("f1", "An owl.", None),
        figure("m1", "A map.", Some("Map")),
        Block::Row { items: vec![figure("f2", "", None), figure("f3", "Not counted.", Some(""))] },
        Block::Table(Rows {
            id: "t1".into(),
            caption: vec![text("Of owls.")],
            rows: vec![
                vec![cell("Kind", true), cell("Length", true)],
                vec![cell("Little", false), cell("23 cm", false)],
            ],
            ..Default::default()
        }),
        Block::Parallel { left: vec![para(vec![text("μῆνιν")])], right: vec![para(vec![text("wrath")])] },
    ]);
    doc.sections.push(section("e2", 1, "Second", vec![figure("f4", "Another.", None), figure("m2", "", Some("Map"))]));
    // What has no label of its own has none until one is said for all of them.
    let none = printed(&read_plain(&doc));
    assert_eq!(none[1], "In Figure, Figure and Table.");
    assert!(
        ["An owl.", "Map 1._A map.", "Of owls.", "Map 2."].iter().all(|line| none.iter().any(|l| l == line)),
        "{none:?}"
    );
    assert!(!none.iter().any(|line| line.starts_with("Figure") || line.starts_with("Table")), "{none:?}");

    let mut all = Design::plain();
    all.labels.figure = "figure".into();
    all.labels.table = "table".into();
    let read = read_in(&doc, &all, "chicago-author-date");
    assert_eq!(
        printed(&read),
        [
            "First",
            "In Figure 2, Figure and Table 1.",
            "Figure 1._An owl.",
            // Each label is counted by itself.
            "Map 1._A map.",
            "Figure 2.",
            "Not counted.",
            "Table 1._Of owls.",
            "Kind",
            "Length",
            "Little",
            "23 cm",
            "μῆνιν",
            "wrath",
            "Second",
            "Figure 3._Another.",
            "Map 2.",
        ]
    );
    leads_back(&doc, &all, &read);

    // Counted under the headings, where the sign says so; a label of one's own as the style of its kind.
    let mut design = all;
    design.styles.get_mut("caption-figure").unwrap().insert("sign".into(), "@figure 1.1:".into());
    let read = read_in(&doc, &design, "chicago-author-date");
    let printed = printed(&read);
    assert_eq!(
        (printed[1].as_str(), printed[14].as_str(), printed[15].as_str()),
        ("In Figure 1.2, Figure and Table 1.", "Figure 2.1:_Another.", "Map 2.1:")
    );
}

#[test]
fn lines_of_verse_have_their_numbers_and_begin_where_they_should() {
    let doc = of(vec![
        lines("line", vec![(None, "Sing, goddess, the wrath"), (None, "of Achilles son of Peleus,")])
            .numbered(Numbering::Counted, Some(2), Some(Side::Right))
            .counting_from("1"),
        lines("line", vec![(Some(mark().indent(1).margin("sic").done()), "the ruinous wrath"), (None, "that")])
            .numbered(Numbering::Counted, Some(2), Some(Side::Right))
            .counting_from("1"),
        kind("speaker", vec![text("Agamemnon")]),
        lines("line", vec![(None, "Who goes?")]),
        kind("speaker", vec![text("Odysseus")]),
        lines("line", vec![(Some(mark().continues().done()), "A friend.")]),
    ]);
    let read = read_plain(&doc);
    let texts: Vec<&Text> =
        read.items.iter().filter_map(|i| if let What::Text(t) = &i.what { Some(t) } else { None }).collect();
    assert_eq!(texts[1].ready.text, "Sing, goddess, the wrath\nof Achilles son of Peleus,");
    let beside = |t: &Text| {
        let words = |b: &Beside| (t.ready.text[b.at..].chars().take(3).collect(), b.number.clone(), b.margin.clone());
        t.beside.iter().map(words).collect::<Vec<(String, Option<String>, Option<String>)>>()
    };
    assert_eq!(beside(texts[1]), [("of ".into(), Some("2".into()), None)]);
    assert_eq!(texts[1].beside[0].side, Side::Right);
    let third = beside(texts[2]);
    assert_eq!(third.len(), 2);
    assert_eq!((third[0].1.as_deref(), third[0].2.as_deref(), third[1].1.as_deref()), (None, Some("sic"), Some("4")));
    // The third line is set in by a step, the last by as much as the line before it and an em.
    let inset = |t: &Text| t.ready.things.get(&0).map_or(0.0, |thing| thing.frame.width().to_pt());
    assert_eq!(inset(texts[2]), texts[2].ready.look.indent_step);
    let before = Shaped::of(&texts[4].ready, 0..texts[4].ready.text.len());
    let width = before.clusters.iter().map(|c| c.width).sum::<f64>() + texts[6].ready.look.size;
    assert!(width > 20.0 && (inset(texts[6]) - width).abs() < 0.001, "{} and {width}", inset(texts[6]));
    leads_back(&doc, &Design::plain(), &read);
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
    let read = read_plain(&doc);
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

#[test]
fn citations_are_what_the_style_makes_of_them() {
    if !pandoc() {
        return;
    }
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

#[test]
fn formulas_stand_in_the_line_and_on_lines_of_their_own() {
    if !pandoc() {
        return;
    }
    let equation = |id: &str, tex: &str, numbered: bool| Block::Equation {
        id: id.into(),
        tex: tex.into(),
        label: numbered.then(|| "equation".into()),
        align: None,
    };
    let doc = of(vec![
        para(vec![
            text("Let "),
            Inline::Math { tex: "x_1".into() },
            text(" be as in "),
            Inline::CrossRef { target: "q".into(), form: RefForm::Full },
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
    assert_eq!(q.number.as_ref().map(|n| n.text.as_str()), Some("(1)"));
    assert!(q.formula.frame.width().to_pt() > 40.0);
    assert!(matches!(&read.items[3].what, What::Formula(f) if f.number.is_none()));
    assert!(matches!(&read.items[4].what, What::Text(t) if t.ready.text == "\\frac{1}{"));
    assert_eq!(read.said.len(), 1);
}

#[test]
fn a_formula_that_may_break_is_read_in_its_parts() {
    if !pandoc() {
        return;
    }
    let equation =
        |tex: &str| Block::Equation { id: "q".into(), tex: tex.into(), label: Some("equation".into()), align: None };
    let doc = of(vec![
        para(vec![text("So "), Inline::Math { tex: "a + b \\allowbreak = c \\allowbreak + d".into() }, text(".")]),
        equation("x^2 + y^2 \\allowbreak = \\frac{1 \\allowbreak + z}{2}"),
        // A part that cannot be read by itself: it is set whole, and nothing is said of it.
        para(vec![Inline::Math { tex: "a ^ \\allowbreak b".into() }]),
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

/// A book for trying it on, as the trial of the engine has it: a chapter, a
/// paragraph, a break or a note on each line. It is not in git.
pub(super) fn book(name: &str, language: &str) -> Option<Document> {
    let file = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../docs/plans/typesetting-anew/trial/text").join(name);
    let Ok(written) = std::fs::read_to_string(&file) else {
        eprintln!("{} is not here; the test is passed over", file.display());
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
                                _ => Inline::RefMark { label: said.into() },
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
        let design = Design::plain();
        let begun = std::time::Instant::now();
        let read = read_plain(&doc);
        eprintln!("{name}: read in {:?}, {} things and {} notes", begun.elapsed(), read.items.len(), read.notes.len());
        let written: usize = doc.sections.iter().map(|s| s.blocks.len() + usize::from(s.heading.is_some())).sum();
        assert_eq!(read.items.len(), written);
        let letters = leads_back(&doc, &design, &read);
        eprintln!("{name}: {letters} letters");
        assert!(letters > least, "{letters}");
    }
}
