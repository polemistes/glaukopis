use serde_json::{Value, json};

use super::adjusting::Nearer;
use super::design::Design;
use super::reading::Read;
use super::reading_tests::{over, printed, read_in, read_plain, tree};
use super::ready::To;
use crate::set::flow_tests::with;
use glaukopis_document::fixtures::{count, field, field_of, kind, marked, para, text, with_marks};
use glaukopis_document::{Block, Document, Inline, RefForm, Says};

fn read(doc: &Document, design: &Design) -> Read {
    read_in(doc, design, "chicago-author-date")
}

/// Chapters and sections, whose captions are paragraphs that keep with what stands before them.
fn chapters(more: Value) -> Design {
    let mut design = with(json!({
        "levels": ["chapter", "section"],
        "others": ["preface"],
        "parts": {"chapter": {"numbered": "always"}},
        "styles": {"heading-chapter": {"sign": "1"}, "caption": {"withBefore": true}},
    }));
    over(&mut design, more);
    design
}

fn image(id: &str) -> Block {
    let said = json!({"kind": "figure", "id": id, "file": "00", "extension": "png"});
    serde_json::from_value(said).unwrap()
}

fn caption(label: &str, id: &str, words: &str) -> Block {
    kind("caption", vec![text(label), count(id, "1"), text(words)])
}

fn refers(target: &str, form: RefForm) -> Inline {
    Inline::refers(target, form)
}

#[test]
fn a_field_says_what_is_told_of_the_document_and_nothing_where_that_is_not_there() {
    let mut doc = tree("One", |_| {
        vec![para(vec![
            text("In "),
            field(Says::Title),
            text(" by "),
            field(Says::Author),
            text(", "),
            field(Says::Date),
            text("."),
        ])]
    });
    doc.title = vec![text("The owl")];
    doc.contributors =
        serde_json::from_value(json!([{"name": "A. Scholar"}, {"name": "B. Editor", "role": "editor"}])).unwrap();
    assert_eq!(printed(&read_plain(&doc))[1], "In The owl by A. Scholar, .");
    // So is what it is known by where it is published.
    let mut published = doc.clone();
    published.identifiers = [("publisher", "Ugle"), ("edition", "2nd"), ("isbn", " 978-82 "), ("doi", "10.1/x")]
        .map(|(name, said)| (name.into(), said.into()))
        .into();
    let all = [Says::Publisher, Says::Edition, Says::Isbn, Says::Doi].map(|says| field(says).with_words(["/", ""]));
    published.sections[0].blocks = vec![para(all.to_vec())];
    assert_eq!(printed(&read_plain(&published))[1], "/Ugle/2nd/978-82/10.1/x");
    // All of it is one letter of the writer's text.
    let read = read_plain(&doc);
    let said = read.items.iter().find_map(|item| match &item.what {
        super::reading::What::Text(text) if text.ready.text.starts_with("In ") => Some(&text.ready),
        _ => None,
    });
    let ready = said.unwrap();
    assert_eq!((ready.source(3), ready.source(6), ready.source(ready.text.find(" by").unwrap())), (3, 3, 4));
}

#[test]
fn the_words_that_go_with_a_field_are_printed_only_where_it_says_something() {
    let said = vec![
        field(Says::Author),
        field(Says::Date).with_words([", in ", ""]),
        field(Says::Place).with_words([", ", " (now)"]),
        text(", "),
        count("", "1").with_words(["No. ", ";"]),
    ];
    let mut doc = tree("One", |_| vec![para(said.clone())]);
    doc.contributors = serde_json::from_value(json!([{"name": "Anna Berg"}])).unwrap();
    doc.identifiers.insert("place".into(), "Oslo".into());
    let read = read_plain(&doc);
    assert_eq!(printed(&read)[1], "Anna Berg, Oslo (now), No. 1;");
    // They are of the one letter that the field is: what comes after it is found where it was.
    let ready = read.items.iter().find_map(|item| match &item.what {
        super::reading::What::Text(text) if text.ready.text.starts_with("Anna") => Some(&text.ready),
        _ => None,
    });
    let at = |words: &str| ready.unwrap().source(ready.unwrap().text.find(words).unwrap());
    assert_eq!((at("Anna"), at(", Oslo"), at("now"), at(", No"), at("No"), at(";")), (0, 2, 2, 3, 5, 5));
}

#[test]
fn a_count_is_counted_with_the_words_that_go_with_the_fields_before_it() {
    // The stop after the number of a chapter is there only where the chapter has one, and what is counted goes by that.
    let figure = || {
        let chapter = field_of(Says::Number, "chapter").with_words(["", "."]);
        para(vec![text("Figure "), chapter, count("f", "1").with_words(["", ":"]), text(" An owl.")])
    };
    let doc = tree("-\nTides", |_| vec![figure(), figure()]);
    let read = read(&doc, &chapters(json!({"parts": {"chapter": {"numbered": "named"}}})));
    let said: Vec<String> = printed(&read).into_iter().filter(|said| said.starts_with("Figure")).collect();
    let words = |of: &str| format!("Figure {of}: An owl.");
    assert_eq!(said, ["1", "2", "1.1", "1.2"].map(words));
}

#[test]
fn a_field_has_the_marks_of_the_words_about_it() {
    let bold = [("strong".to_owned(), Value::Bool(true))].into();
    let said = with_marks(field(Says::Title), bold);
    let mut doc = tree("One", |_| vec![para(vec![text("In "), said.clone()])]);
    doc.title = vec![text("The owl")];
    let read = read_plain(&doc);
    let mut weights = Vec::new();
    read.each_text(&mut |_, text| weights.push(text.ready.pieces.iter().map(|p| p.look.weight).collect::<Vec<_>>()));
    assert_eq!(weights[1], [400, 700]);
}

/// So has a cross-reference, whatever it refers to, and the words of a name keep their own besides.
#[test]
fn a_cross_reference_has_the_marks_of_the_words_about_it() {
    let bold = || [("strong".to_owned(), Value::Bool(true))].into();
    let refers = |to: &str, form| with_marks(refers(to, form), bold());
    let mut doc = tree("One\nTwo", |n| match n {
        0 => vec![
            para(vec![
                text("See "),
                refers("f", RefForm::Full),
                text(", "),
                refers("Two", RefForm::Full),
                text(", "),
                refers("Two", RefForm::Page),
                text("."),
            ]),
            image("f"),
            caption("Figure ", "", ". An owl."),
        ],
        _ => vec![],
    });
    doc.sections[1].heading = Some(vec![text("Of "), marked("owls", &["em"])]);
    let read = read(&doc, &chapters(json!({"parts": {"chapter": {"numbered": "never"}}})));
    let mut said = Vec::new();
    read.each_text(&mut |_, text| {
        if text.ready.text.starts_with("See") {
            let look =
                |at: usize| text.ready.pieces.iter().find(|piece| piece.range.contains(&at)).unwrap().look.clone();
            for words in ["See", "Figure", "Of", "owls", ", "] {
                let look = look(text.ready.text.find(words).unwrap());
                said.push((words, look.weight, look.italic));
            }
            let late = text.ready.fields.first().unwrap();
            said.push(("page", look(late.range.start).weight, false));
        }
    });
    let all =
        [("See", 400, false), ("Figure", 700, false), ("Of", 700, false), ("owls", 700, true), (", ", 400, false)];
    assert_eq!(said[..5], all);
    assert_eq!(said[5], ("page", 700, false));
}

#[test]
fn a_field_in_a_text_says_the_name_and_the_number_of_what_that_stands_in() {
    let names = || {
        let name = |level: &str| field_of(Says::Name, level);
        let number = field_of(Says::Number, "chapter");
        vec![para(vec![number, text("/"), name("chapter"), text("/"), name("section"), text("/"), name("gone")])]
    };
    let doc = tree("Before : preface\nWaves\n  High\n    Higher\nTides", |_| names());
    let said: Vec<String> =
        printed(&read(&doc, &chapters(json!({})))).into_iter().filter(|s| s.contains('/')).collect();
    // What stands in no section says as much of one as only the page knows: something as wide is in its place.
    assert_eq!(said, ["2/Tides/Higher/", "1/Waves/Higher/", "1/Waves/High/", "1/Waves/Higher/", "2/Tides/Higher/"]);
    // In a document with no levels, by how deep a name stands.
    let deep = |_| vec![para(vec![field_of(Says::Name, "1"), text("/"), field_of(Says::Name, "2")])];
    let said = printed(&read_plain(&tree("Waves\n  High", deep)));
    assert_eq!(said.last().unwrap(), "Waves/High");
}

#[test]
fn what_has_the_same_before_it_is_counted_together() {
    let doc = tree("Waves\nTides", |n| {
        let chapter = || field_of(Says::Number, "chapter");
        let of_chapter = vec![text("Map "), chapter(), text("."), count("", "1")];
        // Which space it is and how the words look makes no difference.
        let other = vec![marked("Figure", &["strong"]), text("\u{a0}\u{2009}"), count("", "1"), text(".")];
        vec![
            caption("Figure ", "", ". An owl."),
            kind("caption", of_chapter.clone()),
            caption("Plate ", if n == 0 { "p" } else { "" }, ""),
            kind("caption", other),
            kind("caption", of_chapter),
            para(vec![text("("), count("", "a"), text(")")]),
            para(vec![text("figure "), count("", "I")]),
        ]
    });
    let said: Vec<String> = printed(&read(&doc, &chapters(json!({})))).into_iter().skip(1).collect();
    assert_eq!(
        said[..7],
        ["Figure 1. An owl.", "Map 1.1", "Plate 1", "Figure_\u{2009}2.", "Map 1.2", "(a)", "figure I"]
    );
    assert_eq!(
        said[8..],
        ["Figure 3. An owl.", "Map 2.1", "Plate 2", "Figure_\u{2009}4.", "Map 2.2", "(b)", "figure II"]
    );
}

#[test]
fn words_point_to_a_count_by_the_words_up_to_it() {
    let doc = tree("Waves", |_| {
        vec![
            para(vec![refers("owl", RefForm::Full), text(", "), refers("owl", RefForm::Number)]),
            para(vec![refers("sum", RefForm::Full), text(", "), refers("law", RefForm::Full)]),
            image("before"),
            caption("Figure ", "", ". The first."),
            image("owl"),
            kind("caption", vec![text("An owl, without a number.")]),
            caption("Figure ", "", ". An owl."),
            serde_json::from_value(json!({"kind": "equation", "id": "sum", "tex": ""})).unwrap(),
            para(vec![text("Law "), count("law", "I"), text(". All owls fly.")]),
        ]
    });
    let mut doc = doc;
    // An equation with its number in brackets, which are closed where it is spoken of.
    let blocks = &mut doc.sections[0].blocks;
    blocks[7] = serde_json::from_value(json!({"kind": "table", "id": "sum", "rows": []})).unwrap();
    blocks.insert(8, kind("caption", vec![text("("), count("", "1"), text(")")]));
    let read = read(&doc, &chapters(json!({})));
    let said = printed(&read);
    assert_eq!(said[1..3], ["Figure 2, 2", "(1), Law I"]);
    // It leads to what is pointed to.
    let mut leads = Vec::new();
    read.each_text(&mut |_, text| leads.extend(text.ready.links.iter().map(|(_, to)| to.clone())));
    assert_eq!(leads[..2], [To::Thing("owl".into()), To::Thing("owl".into())]);
}

#[test]
fn a_list_has_what_has_its_label() {
    let written = "Figures : list-of-figures\nMaps : list-of-figures\nWaves\nTides";
    let doc = tree(written, |n| match n {
        0 | 1 => vec![],
        _ => vec![
            image(""),
            kind(
                "caption",
                vec![
                    text("Figure "),
                    field_of(Says::Number, "chapter"),
                    text("."),
                    count("", "1"),
                    text(": An owl "),
                    marked("and", &["em"]),
                    text(" more."),
                ],
            ),
            caption("Map ", "", " – The sea."),
            caption("Supplementary figure ", "", ". Not here."),
        ],
    });
    let design = chapters(json!({}));
    let within = [("Maps".to_owned(), json!({"contents/label": "Map"}).as_object().cloned().unwrap())];
    let nearer = super::adjusting::Nearer { within: within.into_iter().collect(), ..Default::default() };
    let answers = crate::answers_tests::answered(
        &doc,
        "chicago-author-date",
        &super::asked::questions(&doc, &design, &Nearer::default()),
    );
    let read = super::reading::read(&doc, &design, &nearer, answers, None);
    let of = |id: &str| -> Vec<String> {
        let is = |e: &&super::reading::Element| e.id.as_deref() == Some(id);
        let own = read.elements.iter().find(is).unwrap().items.clone();
        let text = |n: usize| match &read.items[n].what {
            super::reading::What::Text(text) => text.ready.text.replace('\t', ">"),
            _ => String::new(),
        };
        own.map(text).skip(1).collect()
    };
    assert_eq!(of("Figures"), ["Figure 1.1\u{2002}An owl and more.>00", "Figure 2.1\u{2002}An owl and more.>00"]);
    assert_eq!(of("Maps"), ["Map 1\u{2002}The sea.>00", "Map 2\u{2002}The sea.>00"]);
}

#[test]
fn a_count_in_a_note_is_counted_where_the_note_is_called() {
    let note = |content| Inline::Footnote { content, place: None };
    let doc = tree("One", |_| {
        vec![
            para(vec![text("So"), note(vec![text("Table "), count("", "1")])]),
            para(vec![text("Table "), count("", "1")]),
        ]
    });
    let said = printed(&read_plain(&doc));
    assert_eq!(said[1..], ["So1", "Table 2", "1_Table 1"]);
}

/// The number of a caption is a count among its words: a sign that is said of every caption is printed by none, also not by
/// one in which nothing is written, nor by one of a kind of the writer's own that is based on a caption.
#[test]
fn a_sign_is_nothing_to_a_caption() {
    let mut doc = tree("Waves", |_| {
        vec![
            image("a"),
            kind("caption", vec![]),
            image("b"),
            kind("small", vec![]),
            image("c"),
            caption("Figure ", "", ". Storms"),
            kind("quote", vec![]),
        ]
    });
    doc.kinds = serde_json::from_value(json!([
        {"id": "small", "name": "Small", "family": "paragraph", "basedOn": "caption"}
    ]))
    .unwrap();
    let sign = json!({"sign": "1."});
    let design = chapters(json!({"styles": {"caption": sign, "small": sign, "quote": sign}}));
    let mut said = Vec::new();
    read(&doc, &design).each_text(&mut |_, text| said.push(text.ready.text.clone()));
    assert_eq!(said[1..], ["Figure 1. Storms", "1."]);
}

/// What refers to an image without a number has the word for such things, but where it is to show the number alone, which is
/// told of as something that is gone is.
#[test]
fn the_number_alone_of_what_has_none_is_not_there() {
    let doc = tree("Waves", |_| {
        let to = |id: &str| [refers(id, RefForm::Full), text(", "), refers(id, RefForm::Number), text("; ")];
        vec![
            para([to("a"), to("b"), to("t")].concat()),
            image("a"),
            kind("caption", vec![text("Harbour")]),
            image("b"),
            caption("Figure ", "", ". Storms"),
            serde_json::from_value(json!({"kind": "table", "id": "t", "rows": [[{"content": []}]]})).unwrap(),
        ]
    });
    let read = read(&doc, &chapters(json!({})));
    assert_eq!(printed(&read)[1], "Figure, [?]; Figure 1, 1; Table, [?]; ");
    assert_eq!(read.said.len(), 1, "{:?}", read.said);
    // Each leads to what it refers to but the two that say nothing.
    let mut leads = Vec::new();
    read.each_text(&mut |_, text| leads.extend(text.ready.links.iter().map(|(_, to)| to.clone())));
    assert_eq!(leads, ["a", "b", "b", "t"].map(|id| To::Thing(id.into())));
}
