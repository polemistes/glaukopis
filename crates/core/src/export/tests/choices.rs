//! What can be chosen of a file for Word and Writer.

use super::*;
use crate::document::fixtures::{count, field, kind, lines, mark, para, text};
use crate::document::{Says, Section};
use crate::export::choices::{
    Beside, Boxes, Choices, Columns, FieldsAs, InLine, Look, NotesAs, OfPages, Offered, Way, offered,
};

/// A chapter with a verse whose lines are numbered in the left margin, every second, and one of which has words beside it,
/// and a paragraph with a count and the number of its page.
fn numbered() -> Request {
    let mut r = request("chicago-author-date");
    r.key = "choices".into();
    r.document.numberings = serde_json::from_value(json!([
        {"key": "v/l", "id": "l", "numbers": "lines", "name": "Verses", "every": 2, "kinds": {"text": false}},
        {"key": "v/p", "id": "p", "numbers": "page-lines", "position": "outer"},
    ]))
    .unwrap();
    let verse = lines(
        "line",
        vec![
            (None, "Sing, goddess"),
            (Some(mark().margin("ia.").done()), "the wrath"),
            (None, "of Achilles"),
            (None, "son of Peleus"),
        ],
    );
    let prose = para(vec![
        text("As Figure "),
        count("", "1"),
        text(" on page "),
        field(Says::Page),
        text(" of "),
        field(Says::Title),
    ]);
    r.document.sections.push(Section {
        level: 1,
        depth: 1,
        heading: Some(vec![text("The verse")]),
        element: Some("v".into()),
        blocks: vec![verse, prose],
        numbered: vec!["v/l".into(), "v/p".into()],
        ..Section::default()
    });
    r
}

fn made(s: &Setup, r: &Request, target: Target, name: &str, choices: Choices) -> (PathBuf, Vec<String>) {
    fs::create_dir_all(&s.work).unwrap();
    let path = s.work.join(format!("{name}.{}", target.extension()));
    let mut r = r.clone();
    r.key = format!("choices-{name}");
    let e = export(&s.ctx(), &r, target, &path, &ExportOptions { choices, ..Default::default() }).unwrap();
    (path, e.warnings)
}

fn word(s: &Setup, r: &Request, name: &str, choices: Choices) -> (String, Vec<String>) {
    let (path, said) = made(s, r, Target::Docx, name, choices);
    let x = unzip(&path, "word/document.xml");
    roxmltree::Document::parse(&x).unwrap();
    assert!(!x.contains("<!--gk"), "{x}");
    (x, said)
}

fn writer(s: &Setup, r: &Request, name: &str, choices: Choices) -> (String, Vec<String>) {
    let (path, said) = made(s, r, Target::Odt, name, choices);
    let x = unzip(&path, "content.xml");
    roxmltree::Document::parse(&x).unwrap();
    assert!(!x.contains("<!--gk") && !x.contains("gk-says"), "{x}");
    (x, said)
}

fn numbers(way: Way, place: Option<InLine>, spaces: Option<u8>) -> Choices {
    Choices { numberings: [("v/l".to_owned(), Beside { way, place, spaces })].into(), ..Choices::default() }
}

#[test]
fn only_what_the_document_has_can_be_chosen() {
    let all = offered(&numbered());
    assert_eq!((all.annotations, all.fields, all.columns, all.notes, all.breaks), (true, true, false, false, false));
    let names: Vec<(&str, Option<&str>)> = all.numberings.iter().map(|n| (n.key.as_str(), n.name.as_deref())).collect();
    assert_eq!(names, [("v/l", Some("Verses")), ("v/p", None)]);
    let mut plain = request("chicago-author-date");
    plain.says(json!({"pages": {"text": {"boxes": {"text": {"columns": 2}}}}, "uses": {"level-1": {"page": "text"}}}));
    let all = offered(&plain);
    assert_eq!((all.columns, all.breaks, all.annotations, all.numberings.len()), (true, true, false, 0));
    assert_eq!(
        offered(&Request::new(Document::default(), "", None, "")),
        Offered { edges: all.edges, ..Offered::default() }
    );
}

#[test]
fn numbers_in_a_margin_are_left_out_at_first_and_that_is_said_with_how_many() {
    let Some(s) = setup() else { return };
    let (x, said) = word(&s, &numbered(), "first", Choices::default());
    assert!(x.contains(">ia.<") && !x.contains("NumberVerses"), "{x}");
    assert!(said.iter().any(|one| one.contains("2 numbers of Verses")), "{said:?}");
    let none = Choices { annotations: Beside::default(), ..Choices::default() };
    let (x, said) = word(&s, &numbered(), "none", none);
    assert!(!x.contains("ia."), "{x}");
    assert!(said.iter().any(|one| one.contains("annotation")), "{said:?}");
}

#[test]
fn a_number_in_the_line_stands_before_it_or_after_it_by_a_tab_or_by_spaces() {
    let Some(s) = setup() else { return };
    let r = numbered();
    let run = |x: &str| x[at(x, "w:val=\"NumberVerses\"")..].split("the wrath").next().unwrap().to_owned();
    let (x, said) = word(&s, &r, "before", numbers(Way::Line, None, None));
    assert_eq!(x.matches("<w:rStyle w:val=\"NumberVerses\"").count(), 2, "{x}");
    assert!(run(&x).contains(">2</w:t>") && run(&x).contains("<w:tab/>"), "{x}");
    assert!(!said.iter().any(|one| one.contains("Verses")), "{said:?}");
    let (x, _) = word(&s, &r, "spaces", numbers(Way::Line, Some(InLine::Before), Some(3)));
    assert!(run(&x).contains("\u{a0}\u{a0}\u{a0}") && !run(&x).contains("<w:tab/>"), "{x}");
    let (x, _) = writer(&s, &r, "after", numbers(Way::Line, Some(InLine::After), Some(2)));
    let line = &x[at(&x, "son of Peleus")..];
    assert!(at(line, "\u{a0}\u{a0}") < at(line, "text:style-name=\"Number_20_Verses\">4<"), "{x}");
}

#[test]
fn in_frames_each_number_and_each_annotation_is_a_text_box_hung_on_its_line() {
    let Some(s) = setup() else { return };
    let frames = || {
        let mut choices = numbers(Way::Frames, None, None);
        choices.annotations.way = Way::Frames;
        choices
    };
    let (x, _) = word(&s, &numbered(), "frames", frames());
    assert_eq!(x.matches("<w:txbxContent>").count(), 3, "{x}");
    assert_eq!(x.matches("<wp:positionV relativeFrom=\"line\">").count(), 3, "{x}");
    // The number stands before the text, and the words of the writer across from it.
    let tree = roxmltree::Document::parse(&x).unwrap();
    let offset = |words: &str| -> i64 {
        let of = tree
            .descendants()
            .find(|n| n.tag_name().name() == "anchor" && n.descendants().any(|t| t.text() == Some(words)))
            .unwrap();
        let at = of.descendants().find(|n| n.tag_name().name() == "positionH").unwrap();
        at.descendants().find_map(|n| n.text()?.parse().ok()).unwrap()
    };
    assert!(offset("2") < 0 && offset("ia.") > 0, "{x}");
    let (x, _) = writer(&s, &numbered(), "frames", frames());
    assert_eq!(x.matches("<draw:custom-shape ").count(), 3, "{x}");
    // What stands in one keeps its style where the box has one that rests on that of a frame.
    assert!(x.contains("style:family=\"graphic\" style:parent-style-name=\"Frame\""), "{x}");
}

#[test]
fn word_and_writer_count_the_lines_that_the_numbering_counts_and_no_others() {
    let Some(s) = setup() else { return };
    let (x, _) = word(&s, &numbered(), "counted", numbers(Way::Counted, None, None));
    assert!(x.contains("<w:lnNumType w:countBy=\"2\""), "{x}");
    let tree = roxmltree::Document::parse(&x).unwrap();
    let is_counted = |words: &str| {
        let p = tree.descendants().find(|n| {
            n.tag_name().name() == "p" && n.descendants().any(|t| t.text().is_some_and(|t| t.contains(words)))
        });
        !p.unwrap().descendants().any(|n| n.tag_name().name() == "suppressLineNumbers")
    };
    assert!(is_counted("son of Peleus") && !is_counted("Before the first") && !is_counted("The verse"), "{x}");
    let (path, _) = made(&s, &numbered(), Target::Odt, "counted", numbers(Way::Counted, None, None));
    let styles = unzip(&path, "styles.xml");
    let lines = &styles[at(&styles, "<text:linenumbering-configuration")..];
    let lines = &lines[..at(lines, ">")];
    assert!(lines.contains("text:number-lines=\"true\"") && lines.contains("text:increment=\"2\""), "{lines}");
    assert!(unzip(&path, "content.xml").contains("text:number-lines=\"false\""));
}

#[test]
fn plain_has_every_style_by_its_name_and_says_nothing_of_how_it_looks() {
    let Some(s) = setup() else { return };
    let mut r = with_kinds("en-GB");
    r.says(json!({"styles": {"em": {"italic": false, "underline": true}, "text": {"font": "EB Garamond"}}}));
    let plain = Choices { look: Look::Plain, ..Choices::default() };
    let (path, _) = made(&s, &r, Target::Docx, "plain", plain.clone());
    let (x, styles) = (unzip(&path, "word/document.xml"), unzip(&path, "word/styles.xml"));
    let tree = roxmltree::Document::parse(&styles).unwrap();
    let ids: Vec<&str> = tree.descendants().filter_map(|n| n.attribute((W, "styleId"))).collect();
    for id in ["Text", "Epigraph", "Letter", "Code", "Heading1", "Foreign"] {
        assert_eq!(ids.iter().filter(|other| **other == id).count(), 1, "{id}: {ids:?}");
        let of = word_style(&styles, id);
        assert!(
            id == "Heading1" || !of.contains("<w:ind") && !of.contains("<w:rFonts") && !of.contains("<w:sz"),
            "{of}"
        );
    }
    assert!(!styles.contains("EB Garamond") && !x.contains("<w:spacing w:before") && !x.contains("<w:ind"), "{x}");
    // What is stressed is text, and slanted as Word has it.
    assert!(x.contains("<w:i />") && x.contains("w:pgSz"), "{x}");
    let (path, _) = made(&s, &r, Target::Odt, "plain", plain);
    let (x, styles) = (unzip(&path, "content.xml"), unzip(&path, "styles.xml"));
    roxmltree::Document::parse(&styles).unwrap();
    assert!(!styles.contains("EB Garamond") && styles.contains("style:name=\"Letter\""), "{styles}");
    assert!(!x.contains("fo:text-indent=\"0"), "{x}");
}

#[test]
fn the_pages_can_be_left_to_word_and_writer() {
    let Some(s) = setup() else { return };
    let mut r = with_parts();
    r.document.boxed.push(crate::document::fixtures::boxed("head", "{title}, {page}"));
    r.says(json!({"uses": {"level-1": {"page": "text"}}, "pages": {"text": {"boxes": {
        "number": null,
        "head": {"carries": {"element": "head"}, "same": true, "top": -30, "height": 14},
        "text": {"columns": 2, "gap": 20}
    }}}}));
    let (x, _) = word(&s, &r, "pages", Choices::default());
    assert!(
        x.contains("<w:pgSz") && x.contains("headerReference") && x.contains("pageBreakBefore")
            || x.matches("<w:sectPr").count() > 1,
        "{x}"
    );
    assert!(!x.contains("w:num=\"2\""), "one column at first: {x}");
    let none = Choices {
        page: OfPages::None,
        edges: OfPages::None,
        breaks: OfPages::None,
        columns: Columns::Pages,
        ..Choices::default()
    };
    let (x, _) = word(&s, &r, "no-pages", none.clone());
    assert!(!x.contains("<w:pgSz") && !x.contains("headerReference"), "{x}");
    assert!(!x.contains("pageBreakBefore") && x.matches("<w:sectPr").count() == 1, "{x}");
    assert!(x.contains("<w:cols w:num=\"2\" w:space=\"400\"/>"), "{x}");
    let (path, _) = made(&s, &r, Target::Odt, "no-pages", none);
    let (x, styles) = (unzip(&path, "content.xml"), unzip(&path, "styles.xml"));
    roxmltree::Document::parse(&styles).unwrap();
    assert!(
        !styles.contains("fo:page-width")
            && !styles.contains("<style:header>")
            && !x.contains("fo:break-before=\"page\"")
    );
    assert!(styles.contains("<style:columns fo:column-count=\"2\" fo:column-gap=\"20pt\""), "{styles}");
}

#[test]
fn as_words_a_field_is_what_it_says() {
    let Some(s) = setup() else { return };
    let words = Choices { fields: FieldsAs::Words, ..Choices::default() };
    let (x, _) = word(&s, &numbered(), "words", words.clone());
    assert!(!x.contains(" SEQ ") && !x.contains(" TITLE "), "{x}");
    let (x, _) = writer(&s, &numbered(), "words", words);
    assert!(!x.contains("<text:sequence ") && !x.contains("<text:title>") && x.contains("Wrath and the hero"), "{x}");
}

#[test]
fn notes_beside_the_text_are_footnotes_or_stand_there_in_frames() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.sections[1]
        .blocks
        .push(kind("text", vec![text("Another"), Inline::Footnote { content: vec![text("A second.")], place: None }]));
    r.says(json!({"pages": {"text": {"boxes": {
        "text": {"outer": 150},
        "notes": {"carries": "notes", "by": "line", "outer": 20, "width": 110}
    }}}}));
    assert!(offered(&r).notes);
    let (x, _) = word(&s, &r, "footnotes", Choices::default());
    assert!(x.contains("<w:footnoteReference") && !x.contains("txbxContent"), "{x}");
    let frames = Choices { notes: NotesAs::Frames, ..Choices::default() };
    let (path, _) = made(&s, &r, Target::Docx, "margin-notes", frames.clone());
    let x = unzip(&path, "word/document.xml");
    roxmltree::Document::parse(&x).unwrap();
    assert!(!x.contains("<w:footnoteReference") && x.matches("<w:txbxContent>").count() == 2, "{x}");
    assert!(x.contains("A second.") && x.contains("So the scholia;"), "{x}");
    assert!(!unzip(&path, "word/footnotes.xml").contains("A second."));
    let (x, _) = writer(&s, &r, "margin-notes", frames);
    assert!(!x.contains("<text:note ") && x.matches("<draw:custom-shape ").count() == 2, "{x}");
    // Its number is where it is called, and in it.
    let from = &x[at(&x, ">Another<").min(at(&x, "Another"))..];
    assert_eq!(from[..at(from, "A second.")].matches(">2<").count(), 2, "{from}");
}

/// Writes the document with its numbers and its notes by each way, for a person to look at (`GLAUKOPIS_LOOK_AT`).
#[test]
#[ignore = "writes files for a person to look at; needs Pandoc"]
fn choices_to_look_at() {
    let (Some(s), Some(out)) = (setup(), std::env::var_os("GLAUKOPIS_LOOK_AT").map(PathBuf::from)) else { return };
    fs::create_dir_all(&out).unwrap();
    let mut r = numbered();
    r.says(json!({"pages": {"text": {"boxes": {
        "text": {"outer": 150},
        "notes": {"carries": "notes", "by": "line", "outer": 20, "width": 110}
    }}}}));
    r.document.numberings[1].of.numbers = crate::document::numberings::Numbers::Paragraphs;
    let prose = "It is the anger of Achilles that the poem has for its subject, and what follows from it. ".repeat(6);
    let last = r.document.sections.last_mut().unwrap();
    for _ in 0..14 {
        last.blocks.push(para(vec![text(&prose)]));
    }
    let both = |way| Choices {
        annotations: Beside { way, ..Beside::default() },
        numberings: ["v/l", "v/p"].map(|key| (key.to_owned(), Beside { way, ..Beside::default() })).into(),
        ..Choices::default()
    };
    let columns = Choices { columns: Columns::Pages, ..Choices::default() };
    let plain = Choices { look: Look::Plain, ..both(Way::Line) };
    for (name, choices) in [
        ("line", both(Way::Line)),
        ("frames", Choices { notes: NotesAs::Frames, ..both(Way::Frames) }),
        ("counted", numbers(Way::Counted, None, None)),
        ("plain", plain),
        ("columns", columns),
    ] {
        if name == "columns" {
            r.says(json!({"pages": {"text": {"boxes": {"text": {"columns": 2, "gap": 18}}}}}));
        }
        for target in [Target::Docx, Target::Odt] {
            let path = out.join(format!("{name}.{}", target.extension()));
            let e =
                export(&s.ctx(), &r, target, &path, &ExportOptions { choices: choices.clone(), ..Default::default() });
            println!("{name} {:?}", e.unwrap().warnings);
        }
    }
}

#[test]
fn boxes_are_among_what_can_be_chosen_where_there_are_any() {
    let mut r = request("chicago-author-date");
    assert!(!offered(&r).boxes);
    r.document.boxed.push(crate::document::fixtures::boxed("aside", "Of its own."));
    r.says(json!({"pages": {"text": {"boxes": {"aside": {"carries": {"element": "aside"}, "top": 100, "outer": 10, "width": 60}}}}}));
    assert!(offered(&r).boxes);
    assert_eq!(Choices::default().boxes, Boxes::Out);
    // What is not said is as at first, and what is said is read as it is written.
    let read: Choices =
        serde_json::from_value(json!({"look": "plain", "numberings": {"a": {"way": "counted"}}})).unwrap();
    assert_eq!((read.look, read.annotations.way, read.counted()), (Look::Plain, Way::Line, Some("a")));
}
