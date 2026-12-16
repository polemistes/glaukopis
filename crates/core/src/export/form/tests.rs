//! What a design says to the files that have no pages of ours.

use serde_json::{Value, json};

use super::*;
use crate::document::{Block, Document, Inline, Part, Placed, Section};
use crate::pages::adjusting::Nearer;
use crate::pages::design::{Design, laid_over};
use crate::templates::Templates;

fn words(text: &str) -> Vec<Inline> {
    vec![Inline::Text { text: text.into(), marks: Default::default() }]
}

fn section(level: u8, name: &str) -> Section {
    let block = Block::paragraph(words("Some words."));
    Section { level, depth: level, heading: Some(words(name)), blocks: vec![block], ..Section::default() }
}

/// The design of a type that comes with the program.
fn of_type(id: &str) -> Value {
    let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    Templates::new(&root).design_of(id)
}

fn form_of(doc: &mut Document, design: &Value) -> Form {
    let design: Design = serde_json::from_value(design.clone()).unwrap();
    Form::of(doc, &design, &Nearer::default())
}

#[test]
fn the_text_and_the_page_are_as_the_design_says_them() {
    let f = form_of(&mut Document::default(), &of_type("novel"));
    let design: Design = serde_json::from_value(of_type("novel")).unwrap();
    let (page, look) = (design.page("text", false), design.look(&design.paragraph("text", 0, &[])));
    assert_eq!((f.page.width, f.page.top, f.page.inner, f.page.outer), (page.width, page.top, page.inner, page.outer));
    assert_eq!((f.text.set.size, f.text.set.line, &f.text.set.font), (look.size, look.line_spacing, &look.font));
    assert!(f.page.facing, "a novel is bound");
    // The number of the page is at its foot, and a chapter begins without what stands at the head.
    assert!(f.footer.right.items().chain(f.header.right.items()).any(|item| *item == Item::Page));
}

#[test]
fn names_have_the_styles_of_their_levels_and_the_numbers_of_the_pages() {
    let mut doc = Document {
        language: Some("en".into()),
        // The chapters are set as such, which would else be parts as deep as they stand.
        sections: vec![
            Section { as_: Some("chapter".into()), ..section(1, "One") },
            section(2, "Within"),
            Section { as_: Some("chapter".into()), ..section(1, "Two") },
        ],
        parts: vec![Part {
            as_: "appendix".into(),
            title: words("More"),
            sections: vec![Section { level: 0, heading: None, ..section(0, "") }],
            ..Part::default()
        }],
        order: Some(vec![Placed::Sections(0, 3), Placed::Part(0)]),
        ..Document::default()
    };
    let f = form_of(&mut doc, &of_type("textbook"));
    let there = |s: &Section| {
        let number = s.there.number.as_ref().map_or("", |n| n.whole.as_str()).to_owned();
        (s.there.style.clone().unwrap_or_default(), number, s.there.begins)
    };
    // The first chapter begins the text of a textbook, which is at the right.
    assert_eq!(there(&doc.sections[0]), ("heading-chapter".into(), "1".into(), Some(Begins::Right)));
    assert_eq!(there(&doc.sections[1]), ("heading-section".into(), "1.1".into(), None));
    assert_eq!(there(&doc.sections[2]).1, "2");
    assert_eq!(doc.parts[0].there.style.as_deref(), Some("heading-appendix"));
    assert_eq!(doc.parts[0].there.number.as_ref().unwrap().whole, "A");
    // The chapters are in the heading of the second level, as the second of the levels of a textbook; the appendix, which
    // is like no level, as deep as it stands.
    let (chapters, other) = (f.heading(2), f.name("heading-appendix"));
    assert_eq!(
        (chapters.style.as_str(), chapters.word.as_str(), chapters.usual),
        ("heading-chapter", "Heading 2", true)
    );
    assert_eq!(other.level, 1);
    assert_eq!(f.heading(3).style, "heading-section");
    assert_eq!(f.heading(4).word, "Heading 4");
    assert!(!f.plain_numbers, "an appendix is no 3");
    // What stands at the head of the pages says the chapter at the left and the section at the right.
    assert_eq!(f.header.left.items().filter(|i| matches!(i, Item::Name(2))).count(), 1, "{:?}", f.header.left);
    assert_eq!(f.header.right.items().filter(|i| matches!(i, Item::Name(3))).count(), 1, "{:?}", f.header.right);
    assert!(!f.header.opener.items().any(|i| matches!(i, Item::Name(_))), "{:?}", f.header.opener);
}

/// What the engine settled of pages numbered by themselves before the document's own text is what the form is told: how
/// they are numbered, and which element the text begins with, at the right. Where nothing stands before the text, or
/// the design says nothing of it, nothing is numbered by itself.
#[test]
fn the_form_is_told_where_the_pages_before_the_text_are_numbered_by_themselves() {
    let preface = || Part {
        as_: "preface".into(),
        element: Some("pre".into()),
        title: words("Preface"),
        sections: vec![Section { level: 0, heading: None, element: Some("pre".into()), ..section(0, "") }],
        ..Part::default()
    };
    let with_preface = || Document {
        language: Some("en".into()),
        sections: vec![section(1, "One"), section(2, "Within"), section(1, "Two")],
        parts: vec![preface()],
        order: Some(vec![Placed::Part(0), Placed::Sections(0, 3)]),
        ..Document::default()
    };
    let mut doc = with_preface();
    let f = form_of(&mut doc, &of_type("textbook"));
    assert_eq!((f.page.front, f.page.numbers), (Some(Numbers::RomanLower), Numbers::Arabic));
    let begins_text: Vec<bool> = doc.sections.iter().map(|s| s.there.begins_text).collect();
    assert_eq!(begins_text, [true, false, false]);
    assert!(!doc.parts[0].there.begins_text);
    assert_eq!(doc.sections[0].there.begins, Some(Begins::Right), "the text begins at the right");

    // In the form the document's pages are said in, on the next page where pages do not face each other.
    let design = laid_over(&of_type("textbook"), &json!({"single": true, "uses": {"all": {"numbers": "A"}}}));
    let mut doc = with_preface();
    let f = form_of(&mut doc, &design);
    assert_eq!((f.page.front, f.page.numbers), (Some(Numbers::RomanLower), Numbers::Letters));
    assert_eq!(doc.sections[0].there.begins, Some(Begins::Page));

    // Nothing before the text.
    let mut doc = Document { sections: vec![section(1, "One"), section(1, "Two")], ..Document::default() };
    let f = form_of(&mut doc, &of_type("textbook"));
    assert_eq!(f.page.front, None);
    assert!(doc.sections.iter().all(|s| !s.there.begins_text));
    // A design that says nothing of it.
    let mut doc = with_preface();
    let f = form_of(&mut doc, &of_type("novel"));
    assert_eq!(f.page.front, None);
    assert!(!doc.sections[0].there.begins_text);
}

#[test]
fn a_plain_document_is_a_blank_page() {
    let mut doc = Document { sections: vec![section(1, "One")], ..Document::default() };
    let f = form_of(&mut doc, &of_type("plain"));
    assert!(f.header.is_empty() && f.footer.is_empty());
    assert!(f.figures.labelled.is_empty() && f.tables.labelled.is_empty());
    assert_eq!(doc.sections[0].there.begins, None);
    assert_eq!(f.text.set.size, 10.5);
}

#[test]
fn what_is_counted_is_known_by_its_id_also_where_it_had_none() {
    let figure = |id: &str| Block::Figure {
        id: id.into(),
        file: String::new(),
        extension: "png".into(),
        name: String::new(),
        caption: words("It"),
        alt: String::new(),
        width: 50,
        label: None,
        align: None,
        wrap: None,
    };
    let mut doc = Document {
        sections: vec![Section { blocks: vec![figure("f"), figure("")], ..section(1, "One") }],
        ..Document::default()
    };
    let mut design = of_type("textbook");
    design["labels"] = serde_json::json!({"figure": "figure"});
    let f = form_of(&mut doc, &design);
    let Block::Figure { id, .. } = &doc.sections[0].blocks[1] else { panic!() };
    assert!(!id.is_empty());
    assert_eq!((f.things["f"].whole.as_str(), f.things[id].called.as_str()), ("Figure 1.1.", "Figure 1.2"));
}

#[test]
fn a_kind_is_what_the_design_says_of_it_and_words_only_what_is_other() {
    let design = laid_over(
        &of_type("plain"),
        &json!({"styles": {
            "quote": {"size": 9, "lineSpacing": 12, "indentStart": 20, "ground": "linear(90, #ff0000, #ffffff)"},
            "foreign": {"italic": true, "colour": "#a02020"},
            "em": {"italic": false, "underline": true},
            "reference": {"indentHanging": 18}
        }}),
    );
    let f = form_of(&mut Document::default(), &design);
    let quote = &f.kinds["quote"].set;
    assert_eq!((quote.size, quote.line, quote.start, quote.first), (9.0, 12.0, 20.0, 0.0));
    assert_eq!(quote.ground.as_deref(), Some("#ff0000"));
    let foreign = &f.kinds["foreign"].set;
    assert_eq!((foreign.size, foreign.font.as_str(), foreign.italic), (0.0, "", true));
    assert_eq!(foreign.colour, "#a02020");
    assert!(f.text.underlined);
    assert_eq!((f.bibliography.set.start, f.bibliography.set.first), (18.0, -18.0));
    assert!(f.follows.contains(&Follows { style: "attribution".into(), after: "epigraph".into(), room: 0.0 }));
    assert!(f.texts.contains_key("dedication") && f.texts["dedication"].word == "Dedication");
}
