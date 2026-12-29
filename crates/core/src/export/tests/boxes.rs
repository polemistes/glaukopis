//! What is set on the pages in a file for Word and Writer: the boxes and the pages that have no running text, what fields
//! said that the pages alone know, and the lines as they fell. The pages are made here, as the window has them made.

use super::*;
use crate::document::fixtures::{boxed, field, kind, marked, para, text};
use crate::document::{RefForm, Says, Section};
use crate::export::choices::{Beside, Boxes, Choices, FieldsAs, InLine, Way};
use crate::templates::Templates;
use glaukopis_pages::{Answers, Book, ForFiles, read};

/// What the pages of a request tell for a file of it.
fn told(s: &Setup, r: &Request) -> ForFiles {
    let design = Design::with(r.design.clone().unwrap(), &r.changes).unwrap().0.pointed(&r.document);
    let nearer = NearerSaid { within: r.within.clone(), adjusted: r.adjusted.clone(), ..NearerSaid::default() };
    let read = read(&r.document, &design, &nearer.laid(&mut Vec::new()), Answers::default(), Some(&s.pictures));
    Book::new(read, design).for_files()
}

fn made(s: &Setup, r: &Request, target: Target, path: &Path, choices: Choices) -> Vec<String> {
    let pages = Some(told(s, r));
    let mut r = r.clone();
    r.key = path.file_name().unwrap().to_string_lossy().into_owned();
    export(&s.ctx(), &r, target, path, &ExportOptions { choices, pages, ..Default::default() }).unwrap().warnings
}

/// The text of the file, and what is said of it.
fn file(s: &Setup, r: &Request, target: Target, name: &str, choices: Choices) -> (String, Vec<String>) {
    fs::create_dir_all(&s.work).unwrap();
    let path = s.work.join(format!("{name}.{}", target.extension()));
    let said = made(s, r, target, &path, choices);
    let x = unzip(&path, if target == Target::Docx { "word/document.xml" } else { "content.xml" });
    roxmltree::Document::parse(&x).unwrap();
    assert!(!x.contains("<!--gk") && !x.contains("gk-says") && !x.contains("gk-mark"), "{x}");
    (x, said)
}

fn boxes(boxes: Boxes) -> Choices {
    Choices { boxes, ..Choices::default() }
}

const SEA: &str = "The sea was grey that morning, and the boats lay still on the sand with nobody near them. ";

/// Two chapters of plain words: the first has an image that a box shows, and another element that one shows stands
/// between the two. Beside the text there is a box of its own on the first page, and a band along every page.
fn with_boxes(s: &Setup) -> Request {
    use crate::files::figures::fixtures::PNG;
    let image = add_picture(&s.pictures, "boat.png", &PNG);
    let figure = Block::Figure {
        id: "boat".into(),
        file: image.hash,
        extension: "png".into(),
        name: "boat.png".into(),
        alt: "A boat".into(),
        width: 60,
        align: None,
        wrap: None,
    };
    let prose = |n: usize| para(vec![text(&format!("Paragraph {n}. {}", SEA.repeat(4)))]);
    let section = |id: &str, name: &str, blocks: Vec<Block>| Section {
        level: 1,
        depth: 1,
        heading: Some(vec![text(name)]),
        element: Some(id.into()),
        blocks,
        ..Section::default()
    };
    let mut first: Vec<Block> = (1..9).map(prose).collect();
    first.splice(2..2, [figure, kind("caption", vec![text("The boat at rest.")])]);
    let note = Inline::Footnote { content: vec![text("So it is told.")], place: None };
    let aside = vec![para(vec![marked("Beside it.", &["strong"]), note]), para(vec![text("And a second.")])];
    let mut document = Document {
        kinds: all_kinds(),
        language: Some("en".into()),
        sections: vec![
            section("e1", "The shore", first),
            section("tale", "The tale", vec![para(vec![text("A tale of its own.")])]),
            section("e2", "The hills", (9..14).map(prose).collect()),
        ],
        boxed: vec![Section { blocks: aside, ..boxed("aside", "") }, boxed("band", "Alike")],
        ..Document::default()
    };
    document.title = vec![text("Of the sea")];
    let mut r = Request::new(document, "chicago-author-date", None, "boxes");
    r.template = Template { contents: vec![ContentsItem::Part { part: GeneratedPart::Body }], ..Template::plain() };
    r.says(json!({
        "uses": {"level-1": null, "all": {"page": "first", "then": ["text"]}},
        "pages": {
            "text": {"width": 420, "height": 595, "top": 60, "foot": 60, "inner": 60, "outer": 140, "boxes": {
                "band": {"carries": {"element": "band"}, "same": true, "from": "page", "inner": 380, "width": 36,
                    "top": 200, "height": 40, "ground": "#dde6ee"},
            }},
            "first": {"boxes": {
                "aside": {"carries": {"element": "aside"}, "style": {"colour": "#803010"}, "from": "page", "inner": 290, "width": 110, "top": 250,
                    "ground": "#f3ead8", "border": "#a06a20", "borderWidth": 1, "inset": 6},
                "boat": {"carries": {"figure": "boat"}, "from": "page", "inner": 200, "width": 200, "top": 400, "height": 130,
                    "away": 8, "order": 3},
                "tale": {"carries": {"element": "tale"}, "heading": true, "from": "page", "inner": 290, "width": 110, "top": 70},
                "ground": {"carries": "nothing", "empty": true, "from": "page", "inner": 0, "width": 40, "top": 0,
                    "height": 595, "ground": "#7a9ab0", "order": -1},
            }},
        },
    }));
    r
}

/// The words of a file, without what is said of them.
fn words_of(x: &str) -> String {
    let tree = roxmltree::Document::parse(x).unwrap();
    tree.descendants().filter(|n| n.is_text()).filter_map(|n| n.text()).collect()
}

/// Where each of some words is in a text, in their order.
fn in_order(text: &str, words: &[&str]) -> bool {
    let all: Vec<usize> = words.iter().map(|one| at(text, one)).collect();
    all.is_sorted()
}

#[test]
fn a_box_is_left_out_at_first_and_what_stands_in_the_tree_stays_in_the_text() {
    let Some(s) = setup() else { return };
    let (x, said) = file(&s, &with_boxes(&s), Target::Docx, "out", Choices::default());
    assert!(!x.contains("Beside it.") && !x.contains("wps:wsp"), "{x}");
    assert!(in_order(&x, &["Paragraph 2.", "The boat at rest.", "Paragraph 3.", "The tale", "A tale of", "The hills"]));
    assert!(said.iter().any(|one| one.contains("What 2 boxes show")), "{said:?}");
}

#[test]
fn near_the_text_a_box_hangs_on_the_paragraph_it_stood_beside() {
    let Some(s) = setup() else { return };
    for target in [Target::Docx, Target::Odt] {
        let (x, said) = file(&s, &with_boxes(&s), target, "near", boxes(Boxes::Near));
        let (open, close) = match target {
            Target::Docx => ("<wps:txbx>", "</wps:txbx>"),
            _ => ("<draw:text-box", "</draw:text-box>"),
        };
        let frame = |words: &str| {
            let to = at(&x, words);
            let from = x[..to].rfind(open).unwrap_or_else(|| panic!("no frame about {words}: {x}"));
            assert!(!x[from..to].contains(close), "{words} is in no frame: {x}");
            from
        };
        let aside = frame("Beside it.");
        // It is in the midst of the text, before the words of its paragraph, with its note as words.
        assert!(at(&x, "Paragraph 1.") < aside && aside < at(&x, "Paragraph 8."), "{x}");
        assert!(x[aside..].split(close).next().unwrap().contains("So it is told."), "{x}");
        assert!(!x.contains("footnoteReference") && !x.contains("<text:note "), "{x}");
        assert!(x.to_lowercase().contains("f3ead8"), "its ground: {x}");
        assert!(x.contains(if target == Target::Docx { "BoxText" } else { "Box_20_Text" }), "its letters: {x}");
        // An image goes with its caption, and an element with its name; both are out of the text that they stood in.
        frame("The boat at rest.");
        frame("The tale");
        frame("A tale of its own.");
        assert_eq!(["The boat at rest.", "A tale of its own."].map(|one| x.matches(one).count()), [1, 1]);
        assert!(!said.iter().any(|one| one.contains("boxes show")), "{said:?}");
        // What is alike on every page hangs on the head of each.
        assert!(!x.contains("Alike"), "{x}");
        let path = s.work.join(format!("near.{}", target.extension()));
        let heads = if target == Target::Docx { unzip(&path, "word/header1.xml") } else { unzip(&path, "styles.xml") };
        assert!(heads.contains("Alike") && heads.to_lowercase().contains("dde6ee"), "{heads}");
    }
}

#[test]
fn in_the_text_what_a_box_shows_comes_after_that_paragraph() {
    let Some(s) = setup() else { return };
    for target in [Target::Docx, Target::Odt] {
        let (x, said) = file(&s, &with_boxes(&s), target, "text", boxes(Boxes::Text));
        assert!(!x.contains("wps:wsp") && !x.contains("draw:text-box"), "{x}");
        assert!(in_order(&x, &["Paragraph 1.", "Beside it.", "And a second.", "Paragraph 8.", "The hills"]), "{x}");
        assert!(at(&x, "A tale of its own.") < at(&x, "Paragraph 8."), "{x}");
        let note = if target == Target::Docx { "footnoteReference" } else { "<text:note " };
        assert!(x.contains(note), "its note is one: {x}");
        // The band belongs to no paragraph.
        assert!(said.iter().any(|one| one.contains("What one box shows")), "{said:?}");
    }
}

/// The same with a page before the text on which boxes alone stand.
fn with_cover(s: &Setup) -> Request {
    let mut r = with_boxes(s);
    r.document.sections.insert(
        0,
        Section { level: 1, depth: 1, element: Some("front".into()), blocks: Vec::new(), ..Section::default() },
    );
    r.document.boxed.push(boxed("words", "On the cover"));
    // An image that is all there is in an element of its own, as one that is chosen for a box is.
    let boat = r.document.sections[1].blocks.iter().find(|block| matches!(block, Block::Figure { .. })).cloned();
    let mut emblem = boat.unwrap();
    if let Block::Figure { id, .. } = &mut emblem {
        *id = "emblem-image".into();
    }
    r.document.boxed.push(Section { blocks: vec![emblem], ..boxed("emblem", "") });
    r.says(json!({
        "uses": {"#front": {"page": "cover"}},
        "pages": {"cover": {"boxes": {
            "text": null, "band": null, "name": null,
            "sky": {"carries": "nothing", "empty": true, "from": "page", "inner": 0, "outer": 0, "top": 0, "height": 300,
                "ground": "#27485f", "order": -2},
            "words": {"carries": {"element": "words"}, "from": "page", "inner": 60, "width": 200, "top": 330},
            "emblem": {"carries": {"element": "emblem"}, "from": "page", "inner": 60, "width": 80, "top": 380, "height": 60},
        }}},
    }));
    r
}

#[test]
fn a_page_with_no_running_text_is_a_page_of_its_own_by_both_ways() {
    let Some(s) = setup() else { return };
    let r = with_cover(&s);
    assert_eq!(told(&s, &r).alone.len(), 1);
    for (name, way) in [("cover-near", Boxes::Near), ("cover-text", Boxes::Text)] {
        let (x, _) = file(&s, &r, Target::Docx, name, boxes(way));
        assert!(in_order(&x, &["27485F", "On the cover", "Paragraph 1."]), "{x}");
        let before = &x[..at(&x, "The shore")];
        // The next begins a section, for the room over its name.
        assert_eq!(before.matches("<w:sectPr>").count(), 1, "{x}");
        assert!(before.contains("relativeFrom=\"page\""), "{x}");
        assert_eq!(before.matches("<pic:pic").count(), 1, "{x}");
        let (x, _) = file(&s, &r, Target::Odt, name, boxes(way));
        assert!(in_order(&x, &["On the cover", "The shore"]), "{x}");
        let shore = &x[..at(&x, "The shore")];
        let style = &shore[shore.rfind("text:style-name=\"").unwrap() + 17..];
        let of = &x[at(&x, &format!("<style:style style:name=\"{}\"", style.split('"').next().unwrap()))..];
        let of = &of[..at(of, ">")];
        assert!(x.contains("fo:break-before=\"page\"") || of.contains("master-page-name"), "{x}");
    }
}

/// Makes a document in every type that comes with the program, with what that has in boxes, and holds the words of the file
/// against those that are written: none is lost, and none is there twice.
fn no_word_is_lost(target: Target, way: Boxes) {
    let Some(s) = setup() else { return };
    let templates = Templates::new(&s.resources);
    for t in templates.all() {
        let mut r = with_boxes(&s);
        r.document.boxed = crate::templates::brought(&t.id);
        r.design = Some(templates.design_of(&t.id));
        r.says(json!({"pages": {"text": {"boxes": {
            "tale": {"carries": {"element": "tale"}, "from": "page", "inner": 200, "width": 110, "top": 70, "away": 6},
        }}}}));
        let (x, _) = file(&s, &r, target, &format!("type-{}", t.id), boxes(way));
        let words = words_of(&x);
        for one in
            ["Paragraph 1.", "Paragraph 8.", "Paragraph 13.", "The boat at rest.", "A tale of its own.", "The hills"]
        {
            let count = words.matches(one).count();
            // A name is not printed by every type.
            assert!(count == 1 || count == 0 && one == "The hills", "{}: {one}: {words}", t.id);
        }
    }
}

#[test]
fn no_word_is_lost_near_the_text_in_word_whatever_the_type() {
    no_word_is_lost(Target::Docx, Boxes::Near);
}

#[test]
fn no_word_is_lost_near_the_text_in_writer_whatever_the_type() {
    no_word_is_lost(Target::Odt, Boxes::Near);
}

#[test]
fn no_word_is_lost_in_the_text_whatever_the_type() {
    no_word_is_lost(Target::Docx, Boxes::Text);
}

#[test]
fn a_page_of_its_own_in_the_midst_of_the_text_has_no_head_where_it_has_none_on_the_pages() {
    let Some(s) = setup() else { return };
    let mut r = with_cover(&s);
    // The page comes between the two chapters, and the pages of the text have a head.
    let front = r.document.sections.remove(0);
    r.document.sections.insert(2, front);
    r.document.boxed.push(boxed("head", "Of the sea"));
    r.says(json!({"pages": {
        "text": {"boxes": {"head": {"carries": {"element": "head"}, "same": true, "from": "page", "inner": 60, "width": 200, "top": 30}}},
        "cover": {"boxes": {"head": null}},
    }}));
    let (x, _) = file(&s, &r, Target::Docx, "midst", boxes(Boxes::Near));
    assert!(in_order(&x, &["Paragraph 8.", "On the cover", "The hills", "Paragraph 13."]), "{x}");
    // What ends the section of the page itself, on the line that its boxes hang on.
    let page = &x[..at(&x, "On the cover")];
    let own = &page[page.rfind("<w:sectPr").unwrap()..];
    // Word goes on with the head of the section before, where a section has none: so it has one with nothing in it.
    let head_of = |section: &str| {
        let id = section[at(section, "rIdGkheader") + "rIdGk".len()..].split('"').next().unwrap();
        unzip(&s.work.join("midst.docx"), &format!("word/{id}.xml"))
    };
    assert!(!head_of(own).contains("Of the sea"), "{own}");
    assert!(head_of(&x[at(&x, "Paragraph 13.")..]).contains("Of the sea"), "{x}");
    let (x, _) = file(&s, &r, Target::Odt, "midst", boxes(Boxes::Near));
    assert!(x.contains("style:master-page-name=\"Quiet_20_Page\""), "{x}");
}

#[test]
fn as_words_a_field_says_what_it_said_on_the_pages() {
    let Some(s) = setup() else { return };
    let mut r = with_boxes(&s);
    let points =
        Inline::CrossRef { target: "e1".into(), form: RefForm::Page, numbering: None, marks: Default::default() };
    let words =
        vec![text("Here is page "), field(Says::Page), text(" of "), field(Says::Pages), text(", after "), points];
    r.document.sections[2].blocks.push(para(words));
    let pages = told(&s, &r).said;
    let choices = Choices { fields: FieldsAs::Words, ..Choices::default() };
    let (x, _) = file(&s, &r, Target::Docx, "words", choices);
    assert!(!x.contains("PAGE "), "{x}");
    let plain = words_of(&x);
    let said = format!("Here is page {0} of {0}, after 1", pages[0].words);
    assert!(pages[0].words != "1" && plain.contains(&said), "{said}: {plain}");
}

#[test]
fn the_lines_of_the_page_have_their_numbers_where_they_fell() {
    let Some(s) = setup() else { return };
    let mut r = with_boxes(&s);
    r.document.numberings = serde_json::from_value(json!([
        {"key": "l", "id": "l", "numbers": "page-lines", "every": 5, "position": "left"},
    ]))
    .unwrap();
    r.document.sections.iter_mut().for_each(|section| section.numbered = vec!["l".into()]);
    let of = |way, place| Choices {
        numberings: [("l".to_owned(), Beside { way, place, spaces: Some(1) })].into(),
        ..Choices::default()
    };
    let lines = told(&s, &r).lines;
    assert!(lines.len() > 5, "{lines:?}");
    let (x, _) = file(&s, &r, Target::Docx, "lines", of(Way::Line, None));
    let numbers = x.matches("<w:rStyle w:val=\"NumberLinesOnThePage\"").count();
    assert_eq!(numbers, lines.len(), "{x}");
    // They stand between words, and none in one.
    let plain = words_of(&x);
    assert!(plain.contains(" 10\u{a0}") && !plain.contains("  10"), "{plain}");
    let (x, _) = file(&s, &r, Target::Odt, "lines-after", of(Way::Line, Some(InLine::After)));
    assert_eq!(x.matches("Number_20_Lines_20_On_20_The_20_Page\">").count(), lines.len(), "{x}");
    let (x, _) = file(&s, &r, Target::Docx, "lines-frames", of(Way::Frames, None));
    assert_eq!(x.matches("<wps:wsp>").count(), lines.len(), "{x}");
    // Left out, they are counted where the pages are asked, and said without a count where they are not.
    let (_, said) = file(&s, &r, Target::Docx, "lines-out", Choices::default());
    assert!(said.iter().any(|one| one.contains(&format!("{} numbers", lines.len()))), "{said:?}");
    let path = s.work.join("lines-unasked.docx");
    let said = export(&s.ctx(), &r, Target::Docx, &path, &ExportOptions::default()).unwrap().warnings;
    assert!(said.iter().any(|one| one.contains("The numbers of")), "{said:?}");
}

/// Writes the documents with boxes by both ways, for a person to look at (`GLAUKOPIS_LOOK_AT`), with the pages as a PDF.
#[test]
#[ignore = "writes files for a person to look at; needs Pandoc"]
fn boxes_to_look_at() {
    let (Some(s), Some(out)) = (setup(), std::env::var_os("GLAUKOPIS_LOOK_AT").map(PathBuf::from)) else { return };
    fs::create_dir_all(&out).unwrap();
    let r = with_cover(&s);
    for (name, way) in [("near", Boxes::Near), ("text", Boxes::Text)] {
        for target in [Target::Docx, Target::Odt] {
            let path = out.join(format!("{name}.{}", target.extension()));
            println!("{name} {:?}", made(&s, &r, target, &path, boxes(way)));
        }
    }
}
