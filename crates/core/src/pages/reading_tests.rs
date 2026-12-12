use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::OnceLock;
use std::sync::atomic::AtomicBool;

use serde_json::{Value, json};

use super::asking::Means;
use super::design::Design;
use super::letters::Shaped;
use super::lines::{Carry, Measured, Room};
use super::order::{Stretch, in_order};
use super::reading::*;
use super::ready::{Ready, THING};
use crate::document::fixtures::{cite, kind, lines, mark, marked, para, reference, sample, text};
use crate::document::{
    Block, Cell as Written, Document, Inline, Numbering, Part, RefForm, Section, Side, Table as Rows,
};
use crate::export::tools::{Configured, Tools, discover};

fn resources() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources")
}

fn tools() -> &'static Tools {
    static TOOLS: OnceLock<Tools> = OnceLock::new();
    TOOLS.get_or_init(|| discover(&Configured::default()))
}

fn pandoc() -> bool {
    let there = tools().pandoc.is_some();
    if !there {
        crate::testing::passed_over("Pandoc is not installed");
    }
    there
}

fn read_in(doc: &Document, design: &Design, style: &str) -> Read {
    let work = tempfile::tempdir().unwrap();
    let style = resources().join(format!("csl/styles/{style}.csl"));
    assert!(style.exists());
    let stop = AtomicBool::new(false);
    let means =
        Means { tools: tools(), resources: &resources(), library: None, style: &style, work: work.path(), stop: &stop };
    read(doc, design, &means).unwrap()
}

/// The plain design with headings that are numbered.
fn numbered_headings() -> Design {
    let mut design = Design::plain();
    design.styles.get_mut("heading").unwrap().insert("numbered".into(), true.into());
    design
}

fn read_plain(doc: &Document) -> Read {
    read_in(doc, &Design::plain(), "chicago-author-date")
}

/// A document of one section with a name.
fn of(blocks: Vec<Block>) -> Document {
    Document { language: Some("en".into()), sections: vec![section("e1", 1, "First", blocks)], ..Default::default() }
}

fn section(id: &str, level: u8, name: &str, blocks: Vec<Block>) -> Section {
    let heading = (!name.is_empty()).then(|| vec![text(name)]);
    Section { level, heading, blocks, element: Some(id.into()), ..Default::default() }
}

/// What is printed, a line for each paragraph, with the sign that stands apart before it.
fn printed(read: &Read) -> Vec<String> {
    let mut out = Vec::new();
    read.each_text(&mut |_, text| {
        let sign = text.sign.as_ref().map(|s| format!("[{}] ", s.text)).unwrap_or_default();
        out.push(format!("{sign}{}", text.ready.text.replace('\u{a0}', "_")));
    });
    out
}

/// What was written at a place.
fn written_at<'a>(row: &[Stretch<'a>], place: &Place) -> &'a [Inline] {
    enum At<'a> {
        Blocks(&'a [Block]),
        Block(&'a Block),
        Line(&'a [Inline]),
    }
    let stretch = row.iter().find(|s| s.element == place.element.as_deref()).unwrap();
    let mut at = At::Blocks(stretch.blocks);
    for step in &place.steps {
        at = match (step, at) {
            (Step::Name, _) => At::Line(stretch.heading.unwrap()),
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
                    here == *offset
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
fn leads_back(doc: &Document, design: &Design, read: &Read) -> usize {
    let row = in_order(doc, design);
    let mut letters = 0;
    let mut texts = 0;
    read.each_text(&mut |place, set| {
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
        kind: kind.into(),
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
    let links: Vec<(&str, &str)> =
        pointing.ready.links.iter().map(|(r, to)| (&pointing.ready.text[r.clone()], to.as_str())).collect();
    assert_eq!(links, [("1.2", "#e3"), ("1.2", "#e3"), ("Third", "#e3"), ("Before all", "#pre")]);
    leads_back(&doc, &Design::plain(), &read);
    // Where headings have no numbers, what points to one has its name.
    assert_eq!(printed(&read_plain(&doc))[3], "See Third, Third, Third, Before all and [?].");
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
fn things_have_their_captions_and_their_numbers() {
    let figure = |id: &str, caption: &str, numbered| Block::Figure {
        id: id.into(),
        file: "00".into(),
        extension: ".PNG".into(),
        name: "owl.png".into(),
        caption: if caption.is_empty() { vec![] } else { vec![text(caption)] },
        alt: String::new(),
        width: 80,
        numbered,
        align: None,
        wrap: None,
    };
    let cell = |words: &str, header| Written { content: vec![para(vec![text(words)])], header, ..Default::default() };
    let to = |target: &str| Inline::CrossRef { target: target.into(), form: RefForm::Full };
    let mut doc = of(vec![
        para(vec![text("In "), to("f2"), text(", "), to("f3"), text(" and "), to("t1"), text(".")]),
        figure("f1", "An owl.", None),
        Block::Row { items: vec![figure("f2", "", None), figure("f3", "Not counted.", Some(false))] },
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
    doc.sections.push(section("e2", 1, "Second", vec![figure("f4", "Another.", None)]));
    let read = read_plain(&doc);
    assert_eq!(
        printed(&read),
        [
            "First",
            "In Figure 2, Figure and Table 1.",
            "Figure 1._An owl.",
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
        ]
    );
    leads_back(&doc, &Design::plain(), &read);

    // Counted under the headings, where the sign says so.
    let mut design = Design::plain();
    design.styles.get_mut("caption-figure").unwrap().insert("sign".into(), "@figure 1.1:".into());
    let read = read_in(&doc, &design, "chicago-author-date");
    let printed = printed(&read);
    assert_eq!(
        (printed[1].as_str(), printed[13].as_str()),
        ("In Figure 1.2, Figure and Table 1.", "Figure 2.1:_Another.")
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
    // The third line is set in by a step, the last by as much as the line before it.
    let inset = |t: &Text| t.ready.things.get(&0).map_or(0.0, |thing| thing.frame.width().to_pt());
    assert_eq!(inset(texts[2]), texts[2].ready.look.indent_step);
    let before = Shaped::of(&texts[4].ready, 0..texts[4].ready.text.len());
    let width: f64 = before.clusters.iter().map(|c| c.width).sum();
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
    let equation =
        |id: &str, tex: &str, numbered| Block::Equation { id: id.into(), tex: tex.into(), numbered, align: None };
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

/// A book for trying it on, as the trial of the engine has it: a chapter, a
/// paragraph or a note on each line. It is not in git.
fn book(name: &str, language: &str) -> Option<Document> {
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

/// Draws a document that has a little of everything, to be looked at, where
/// a folder is given for it. There are no pages yet: everything is put under
/// what is before it, with its notes last.
#[test]
fn a_document_to_look_at() {
    use typst::layout::{Abs, Frame, Point, Size};
    let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) else { return };
    let mut doc = sample();
    doc.sections[1].blocks.extend([
        para(vec![text("A thing of "), marked("weight", &["strong"]), text(" is "), Inline::Math { tex: "\\frac{a}{b}".into() }, text(", said "), cite("r1", None), text(".")]),
        Block::Equation { id: "q".into(), tex: "\\sum_{i=1}^n i = \\frac{n(n+1)}{2}".into(), numbered: true, align: None },
        kind("numbered", vec![text("The first thing that is said of it, which is long enough to fill more lines than one when it is set as narrow as this.")]),
        kind("numbered", vec![text("The second.")]),
        kind("item", vec![text("Under it.")]).indented(1),
        kind("todo", vec![text("Done.")]).ticked(true),
        kind("speaker", vec![text("Agamemnon")]),
        lines("line", vec![(None, "Who goes there in the dark?")]).numbered(Numbering::Counted, Some(1), None),
        lines("line", vec![(Some(mark().continues().margin("sic").done()), "A friend.")]).numbered(Numbering::Counted, Some(1), None),
        kind("break", vec![]),
        kind("code", vec![text("if owl:\n    fly()")]),
    ]);
    for style in ["chicago-author-date", "chicago-notes-bibliography"] {
        let read = read_in(&doc, &Design::plain(), style);
        let mut frame = Frame::soft(Size::new(Abs::pt(420.0), Abs::pt(800.0)));
        let (left, width) = (60.0, 300.0);
        let mut y = 30.0;
        let sign = |ready: &Ready| {
            let m = Measured::new(ready.clone());
            let l = m.lines(0, Carry::default(), &[Room { x: 0.0, width: 1000.0 }], None);
            (Shaped::of(ready, 0..ready.text.len()).clusters.iter().map(|c| c.width).sum::<f64>(), m, l)
        };
        let mut draw = |text: &Text, y: &mut f64| {
            let look = text.ready.look.clone();
            *y += look.before;
            let m = Measured::new((*text.ready).clone());
            let room = Room { x: look.indent_start, width: width - look.indent_start - look.indent_end };
            let lines = m.lines(0, Carry::default(), &[room], None);
            for (n, l) in lines.iter().enumerate() {
                *y += look.line_spacing;
                if n == 0
                    && let Some(ready) = &text.sign
                {
                    let (wide, m, l) = sign(ready);
                    m.set(&l[0]).onto(&mut frame, left + look.indent_start - look.sign_room - wide, *y);
                }
                m.set(l).onto(&mut frame, left + l.room.x, *y);
            }
            *y += look.after;
        };
        for item in &read.items {
            if let What::Text(text) = &item.what {
                draw(text, &mut y);
            }
        }
        y += 20.0;
        for note in &read.notes {
            draw(note.text.as_ref().unwrap(), &mut y);
        }
        for item in &read.items {
            if let What::Formula(f) = &item.what {
                frame.push_frame(Point::new(Abs::pt(left), Abs::pt(y + 20.0)), f.formula.frame.clone());
                let (_, m, l) = sign(f.number.as_ref().unwrap());
                m.set(&l[0]).onto(&mut frame, left + 200.0, y + 20.0 + f.formula.frame.baseline().to_pt());
            }
        }
        let page = typst_layout::Page {
            frame,
            bleed: Default::default(),
            fill: typst::foundations::Smart::Auto,
            numbering: None,
            supplement: Default::default(),
            number: 1,
        };
        let svg = typst_svg::svg(&page, &Default::default());
        std::fs::write(Path::new(&to).join(format!("read-{style}.svg")), svg).unwrap();
    }
}
