//! What a design says to the files that have no pages of ours.

use serde_json::{Value, json};

use super::*;
use crate::document::fixtures::{all_kinds, boxed, captioned, counted, fields, kinds_said, loose};
use crate::document::{Block, Document, Inline, OwnKind, Part, Placed, Section};
use crate::templates::{Templates, brought};
use glaukopis_pages::{Design, Nearer, laid_over};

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
    let f = form_of(&mut Document { boxed: brought("novel"), ..Document::default() }, &of_type("novel"));
    let design: Design = serde_json::from_value(of_type("novel")).unwrap();
    let (page, look) = (design.page("text", false), design.look(&design.paragraph("text", 0, &[])));
    assert_eq!((f.page.width, f.page.top, f.page.inner, f.page.outer), (page.width, page.top, page.inner, page.outer));
    assert_eq!((f.text.set.size, f.text.set.line, &f.text.set.font), (look.size, look.line_spacing, &look.font.family));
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
        boxed: brought("textbook"),
        ..Document::default()
    };
    let f = form_of(&mut doc, &of_type("textbook"));
    let there = |s: &Section| {
        let number = f.there(s.there).number.as_ref().map_or("", |n| n.whole.as_str()).to_owned();
        (f.there(s.there).style.clone().unwrap_or_default(), number, f.there(s.there).begins)
    };
    // The first chapter begins a page as a chapter of a textbook does: nothing before it is numbered otherwise.
    assert_eq!(there(&doc.sections[0]), ("heading-chapter".into(), "1".into(), Some(Begins::Page)));
    assert_eq!(there(&doc.sections[1]), ("heading-section".into(), "1.1".into(), None));
    assert_eq!(there(&doc.sections[2]).1, "2");
    assert_eq!(f.there(doc.parts[0].there).style.as_deref(), Some("heading-appendix"));
    assert_eq!(f.there(doc.parts[0].there).number.as_ref().unwrap().whole, "A");
    // The chapters are in the heading of the second level, as the second of the levels of a textbook; the appendix, which
    // is like a chapter, there too.
    let (chapters, other) = (f.heading(2), f.name("heading-appendix"));
    assert_eq!(
        (chapters.style.as_str(), chapters.word.as_str(), chapters.usual),
        ("heading-chapter", "Heading 2", true)
    );
    assert_eq!(other.level, 2);
    assert_eq!(f.heading(3).style, "heading-section");
    assert_eq!(f.heading(4).word, "Heading 4");
    assert!(!f.plain_numbers, "an appendix is no 3");
    // What stands at the head of the pages says the chapter at the left and the section at the right.
    assert_eq!(f.header.left.items().filter(|i| matches!(i, Item::Name(2))).count(), 1, "{:?}", f.header.left);
    assert_eq!(f.header.right.items().filter(|i| matches!(i, Item::Name(3))).count(), 1, "{:?}", f.header.right);
    assert!(!f.header.opener.items().any(|i| matches!(i, Item::Name(_))), "{:?}", f.header.opener);
}

/// What a box shows alike on every page: the paragraphs of it one after another, but one whose fields all come to nothing.
#[test]
fn a_head_says_what_is_written_in_its_element() {
    let paragraphs = ["{title}, {page}", "({subtitle})", "{number-chapter}   {name-chapter} {pages}", "Set {date}"];
    let blocks = paragraphs.into_iter().map(|words| Block::paragraph(fields(words))).collect();
    let mut doc = Document {
        title: words("The sea"),
        date: Some("in May".into()),
        sections: vec![section(1, "One")],
        boxed: vec![Section { blocks, ..boxed("head", "") }],
        ..Document::default()
    };
    let head = |more: Value| json!({"levels": ["part", "chapter"], "pages": {"text": {"boxes": {"head": more}}}});
    let head = |same: bool| head(json!({"carries": {"element": "head"}, "same": same, "top": -80, "foot": null}));
    let f = form_of(&mut doc, &laid_over(&of_type("plain"), &head(true)));
    let said = |words: &str| Item::Words(words.into());
    let between = || said("\u{2003}");
    let (sea, may) = (said("The sea, "), said("Set in May"));
    let all = [sea, Item::Page, between(), Item::Name(2), said(" "), Item::Pages, between(), may];
    assert_eq!(f.header.right.left, all);
    // One that goes on from page to page is the text of a box, and none that a head can have.
    let f = form_of(&mut doc, &laid_over(&of_type("plain"), &head(false)));
    assert!(f.header.is_empty());
}

/// Where the box of a header has a look of its own, what the writer says within the header is nearer, as on the pages.
#[test]
fn a_head_stands_as_is_said_within_it_over_what_its_box_says() {
    let design = laid_over(
        &of_type("plain"),
        &json!({"pages": {"text": {"boxes": {"head": {
            "carries": {"element": "head"}, "same": true, "top": -40, "foot": null, "textStyle": "running",
            "style": {"align": "middle", "size": 9}
        }}}}}),
    );
    let design: Design = serde_json::from_value(design).unwrap();
    let head = |within: Value| {
        let blocks = vec![Block::paragraph(words("At the head"))];
        let mut doc = Document { boxed: vec![Section { blocks, ..boxed("head", "") }], ..Document::default() };
        let within = serde_json::from_value(json!({"head": within})).unwrap();
        let f = Form::of(&mut doc, &design, &Nearer { within, ..Nearer::default() });
        let sides = [&f.header.right.left, &f.header.right.center, &f.header.right.right].map(|side| side.len());
        (sides, f.header.set.size)
    };
    assert_eq!(head(json!({})), ([0, 1, 0], 9.0));
    assert_eq!(head(json!({"styles/running/align": "end", "styles/running/size": {"by": 1}})), ([0, 0, 1], 10.0));
}

/// How the pages are numbered, as the engine works it out by elements, is what the form is told: from the first, and
/// where an element begins that has them numbered otherwise. Where the design says nothing of it, nothing is told.
#[test]
fn the_form_is_told_how_the_pages_are_numbered_from_an_element_on() {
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
        boxed: brought("textbook"),
        ..Document::default()
    };
    let arabic = |from: Option<u32>| PageNumbering { numbers: Numbers::Arabic, from, shown: true };
    let mut doc = with_preface();
    let f = form_of(&mut doc, &of_type("textbook"));
    assert_eq!(f.page.numbers, PageNumbering { numbers: Numbers::RomanLower, from: None, shown: true });
    let numbers: Vec<_> = doc.sections.iter().map(|s| f.there(s.there).numbers).collect();
    assert_eq!(numbers, [Some(arabic(Some(1))), None, None], "from where the levels begin");
    assert_eq!(f.there(doc.parts[0].there).numbers, None);
    assert_eq!(f.there(doc.sections[0].there).begins, Some(Begins::Right), "the text begins at the right");

    // As said, on the next page where pages do not face each other.
    let said = json!({"single": true, "numbering": {"levels": {"written": "A"}}});
    let mut doc = with_preface();
    let f = form_of(&mut doc, &laid_over(&of_type("textbook"), &said));
    assert_eq!(f.page.numbers.numbers, Numbers::RomanLower);
    let letters = PageNumbering { numbers: Numbers::Letters, from: Some(1), shown: true };
    assert_eq!(f.there(doc.sections[0].there).numbers, Some(letters));
    assert_eq!(f.there(doc.sections[0].there).begins, Some(Begins::Page));

    // A preface numbered by itself and not shown, after which what held before holds again.
    let said = json!({"numbering": {"preface": {"shown": false, "written": "I"}}});
    let mut doc = with_preface();
    let f = form_of(&mut doc, &laid_over(&of_type("textbook"), &said));
    let unshown = PageNumbering { numbers: Numbers::Roman, from: None, shown: false };
    assert_eq!(f.there(doc.parts[0].there).numbers, Some(unshown));
    assert_eq!(f.there(doc.sections[0].there).numbers, Some(arabic(Some(1))));
    assert!(!f.page.uncounted);

    // A design that says nothing of it.
    let mut doc = with_preface();
    let f = form_of(&mut doc, &of_type("novel"));
    assert_eq!(f.page.numbers, PageNumbering::default());
    assert!(doc.sections.iter().all(|s| f.there(s.there).numbers.is_none()));
}

#[test]
fn a_plain_document_is_a_blank_page() {
    let mut doc = Document { sections: vec![section(1, "One")], ..Document::default() };
    let f = form_of(&mut doc, &of_type("plain"));
    assert!(f.header.is_empty() && f.footer.is_empty());
    assert_eq!(f.there(doc.sections[0].there).begins, None);
    assert_eq!(f.text.set.size, 10.5);
}

#[test]
fn what_is_counted_is_known_by_its_id_also_where_it_had_none() {
    let figure = |id: &str| {
        captioned(
            Block::Figure {
                id: id.into(),
                file: String::new(),
                extension: "png".into(),
                name: String::new(),
                alt: String::new(),
                width: 50,
                align: None,
                wrap: None,
            },
            counted("Figure", "It"),
        )
    };
    let mut doc = Document {
        // A chapter, which it would else not be in a textbook, whose first level is the part.
        sections: vec![Section {
            as_: Some("chapter".into()),
            blocks: loose(vec![figure("f"), figure("")]),
            ..section(1, "One")
        }],
        ..Document::default()
    };
    let f = form_of(&mut doc, &of_type("textbook"));
    let Block::Figure { id, .. } = &doc.sections[0].blocks[2] else { panic!() };
    assert!(!id.is_empty());
    assert_eq!((f.things["f"].called.as_str(), f.things[id].called.as_str()), ("Figure 1", "Figure 2"));
}

#[test]
fn a_kind_is_what_the_design_says_of_it_and_words_only_what_is_other() {
    let design = laid_over(
        &laid_over(&of_type("plain"), &kinds_said()),
        &json!({"styles": {
            "quote": {"size": 9, "lineSpacing": 12, "indentStart": 20, "ground": "linear(90, #ff0000, #ffffff)"},
            "foreign": {"italic": true, "colour": "#a02020"},
            "em": {"italic": false, "underline": true},
            "reference": {"indentHanging": 18}
        }}),
    );
    let f = form_of(&mut Document { kinds: all_kinds(), ..Document::default() }, &design);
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

/// The kinds that a type brings are in the list of the document, each with a sign for its name.
#[test]
fn a_kind_that_the_program_knows_has_its_own_style_whatever_the_document_calls_it() {
    let kind = |id: &str, name: &str| OwnKind { id: id.into(), name: name.into(), ..Default::default() };
    let kinds = vec![kind("line", "@editor-verse"), kind("k1", "Line")];
    let f = form_of(&mut Document { kinds, ..Document::default() }, &of_type("poems"));
    assert_eq!((f.kinds["line"].style.as_str(), f.kinds["k1"].style.as_str()), ("Line", "Line 2"));
}

#[test]
fn a_text_is_told_what_stands_before_the_points_of_a_list_at_each_depth_also_of_ones_own_kind() {
    let signs = |styles: Value, kind: &str| {
        let design = laid_over(&of_type("plain"), &json!({"styles": styles}));
        let kinds = json!([{"id": "own-1", "name": "Steps", "family": "paragraph", "basedOn": "numbered"}]);
        let said: window::DesignSaid = serde_json::from_value(json!({"design": design, "kinds": kinds})).unwrap();
        serde_json::to_value(&window::shown(said).kinds[kind].signs).unwrap()
    };
    let plain = json!([{"before": "", "form": "1", "after": "."}, {"before": "", "form": "a", "after": "."}, {"before": "", "form": "i", "after": "."}]);
    assert_eq!(signs(json!({}), "item"), json!([{"before": "•"}, {"before": "–"}]));
    assert_eq!(signs(json!({}), "numbered"), plain);
    assert_eq!(signs(json!({}), "own-1"), plain);
    let changed = json!({"item": {"sign": "‣"}, "own-1": {"sign": "(A)"}});
    assert_eq!(signs(changed.clone(), "item"), json!([{"before": "‣"}, {"before": "–"}]));
    assert_eq!(signs(changed, "own-1")[0], json!({"before": "(", "form": "A", "after": ")"}));
}
