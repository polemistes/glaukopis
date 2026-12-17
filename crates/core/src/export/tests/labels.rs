//! The labels of images, tables and formulas in every kind of file but a PDF: each as the pages have it, each
//! counted by itself, pointed to in the same words, and the lists of figures and of tables with what has that label
//! alone.

use std::collections::HashMap;

use super::*;
use crate::document::fixtures::text;
use crate::document::{Placed, RefForm};

/// A document with images without a label, with *Figure* and with *Map* among each other, a table with *Table* and
/// one without, a formula with a number and one without, each pointed to from the text; with a list of the figures
/// and one of the tables before it.
fn labelled(s: &Setup) -> Request {
    use crate::library::figures::fixtures::PNG;
    let mut r = request("chicago-author-date");
    r.key = "labels".into();
    let picture = add_picture(&s.pictures, "vase.png", &PNG);
    let image = |id: &str, label: &str, said: &str| Block::Figure {
        id: id.into(),
        align: None,
        wrap: None,
        file: picture.hash.clone(),
        extension: "png".into(),
        name: picture.name.clone(),
        caption: vec![text(said)],
        alt: String::new(),
        width: 40,
        label: Some(label.into()),
    };
    let equation = |id: &str, label: &str, tex: &str| Block::Equation {
        id: id.into(),
        tex: tex.into(),
        label: Some(label.into()),
        align: None,
    };
    let to = |target: &str| Inline::CrossRef { target: target.into(), form: RefForm::default() };
    let blocks = &mut r.document.sections[1].blocks;
    blocks.extend([
        image("f-none", "", "An image of nothing in particular"),
        image("f-shield", "figure", "The shield"),
        image("f-coast", "Map", "The coast"),
        image("f-vase", "figure", "The vase"),
        image("f-islands", "Map", "The islands"),
        Block::Table(crate::document::Table { label: Some("table".into()), ..poems("t-poems", "The poems") }),
        Block::Table(crate::document::Table { label: Some(String::new()), ..poems("t-none", "More poems") }),
        equation("e-sum", "equation", "a^2 + b^2 = c^2"),
        equation("e-none", "", "e^{i\\pi} = -1"),
        Block::paragraph(vec![
            text("See "),
            to("f-vase"),
            text(", "),
            to("f-islands"),
            text(", "),
            to("t-poems"),
            text(" and "),
            to("e-sum"),
            text("."),
        ]),
    ]);
    let made = |kind: &str, name: &str| Part {
        as_: kind.into(),
        element: Some(format!("p-{kind}")),
        title: vec![text(name)],
        ..Part::default()
    };
    r.document.parts = vec![made("list-of-figures", "Figures"), made("list-of-tables", "Tables")];
    let sections = r.document.sections.len();
    r.document.order = Some(vec![Placed::Part(0), Placed::Part(1), Placed::Sections(0, sections)]);
    r
}

/// What the pages call each thing: its label with its number, and as it is pointed to.
fn as_on_the_pages(r: &Request) -> HashMap<String, (String, String)> {
    let f = r.form();
    f.things.iter().map(|(id, w)| (id.clone(), (w.whole.trim().to_owned(), w.called.clone()))).collect()
}

fn made(s: &Setup, r: &Request, target: Target) -> PathBuf {
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let path = out.join(format!("labels.{}", target.extension()));
    let done = export(&s.ctx(), r, target, &path, &ExportOptions::default()).unwrap();
    assert!(done.warnings.is_empty(), "{:?}", done.warnings);
    path
}

#[test]
fn the_pages_count_each_label_by_itself() {
    let Some(s) = setup() else { return };
    let on_pages = as_on_the_pages(&labelled(&s));
    let whole = |id: &str| on_pages.get(id).map(|(whole, _)| whole.as_str());
    assert_eq!(
        [whole("f-shield"), whole("f-coast"), whole("f-vase"), whole("f-islands"), whole("t-poems"), whole("e-sum")],
        [Some("Figure 1."), Some("Map 1."), Some("Figure 2."), Some("Map 2."), Some("Table 1."), Some("(1)")]
    );
    // What has no label has no number.
    for id in ["f-none", "t-none", "e-none"] {
        assert!(on_pages.get(id).is_none_or(|(whole, _)| !whole.chars().any(|c| c.is_ascii_digit())), "{id}");
    }
}

#[test]
fn labels_in_word() {
    let Some(s) = setup() else { return };
    let r = labelled(&s);
    let path = made(&s, &r, Target::Docx);
    let x = unzip(&path, "word/document.xml");
    // Each label is counted by a field of its own, as Word counts what the writer gives a caption there.
    assert_eq!(x.matches(" SEQ Figure \\* ARABIC ").count(), 2, "{x}");
    assert_eq!(x.matches(" SEQ Map \\* ARABIC ").count(), 2, "{x}");
    assert_eq!(x.matches(" SEQ Table \\* ARABIC ").count(), 1, "{x}");
    // With what the pages have before it, in it and after it.
    let words = |within: &str| {
        let tree = roxmltree::Document::parse(within).unwrap();
        tree.descendants()
            .filter(|n| n.has_tag_name("p"))
            .map(|p| p.descendants().filter(|t| t.has_tag_name("t")).filter_map(|t| t.text()).collect::<String>())
            .collect::<Vec<_>>()
    };
    let said = words(&x);
    let has = |line: &str| said.iter().any(|said| said == line);
    assert!(has("Figure\u{a0}1. The shield") && has("Map\u{a0}2. The islands"), "{said:?}");
    assert!(has("Table\u{a0}1. The poems") && has("More poems"), "{said:?}");
    assert!(has("An image of nothing in particular"), "an image without a label has no word before it: {said:?}");
    assert!(has("See Figure\u{a0}2, Map\u{a0}2, Table\u{a0}1 and (1)."), "{said:?}");
    // The lists are Word's own, of the field of their label: the figures, and the tables, alone.
    assert!(x.contains("TOC \\h \\z \\c &quot;Figure&quot;"), "{x}");
    assert!(x.contains("TOC \\h \\z \\c &quot;Table&quot;"), "{x}");
    // The paragraphs of a list: from that which begins its field to that which ends it.
    let tree = roxmltree::Document::parse(&x).unwrap();
    let paragraphs: Vec<roxmltree::Node> = tree.descendants().filter(|n| n.has_tag_name("p")).collect();
    let listed = |of: &str| {
        let field = format!("\\c \"{of}\"");
        let begins = |p: &roxmltree::Node| {
            p.descendants().any(|n| n.has_tag_name("instrText") && n.text().is_some_and(|t| t.contains(&field)))
        };
        let ends = |p: &roxmltree::Node| {
            p.descendants().any(|n| n.has_tag_name("fldChar") && n.attributes().any(|a| a.value() == "end"))
        };
        let from = paragraphs.iter().position(begins).unwrap_or_else(|| panic!("no list of {of}: {x}"));
        let mut said = String::new();
        for p in &paragraphs[from..] {
            said.extend(p.descendants().filter(|t| t.has_tag_name("t")).filter_map(|t| t.text()));
            said.push('\n');
            if ends(p) {
                break;
            }
        }
        said
    };
    let figures = listed("Figure");
    assert!(figures.contains("Figure\u{a0}1. The shield") && figures.contains("Figure\u{a0}2. The vase"), "{figures}");
    assert!(!figures.contains("coast") && !figures.contains("nothing in particular"), "{figures}");
    let tables = listed("Table");
    assert!(tables.contains("The poems") && !tables.contains("More poems"), "{tables}");
}

#[test]
fn labels_in_writer() {
    let Some(s) = setup() else { return };
    let r = labelled(&s);
    let path = made(&s, &r, Target::Odt);
    let c = unzip(&path, "content.xml");
    // Each label is a sequence of its own, declared as Writer declares one.
    for name in ["Figure", "Map", "Table"] {
        assert!(
            c.contains(&format!("<text:sequence-decl text:display-outline-level=\"0\" text:name=\"{name}\"/>")),
            "{c}"
        );
    }
    assert_eq!(c.matches("text:name=\"Map\" text:formula=\"ooow:Map+1\"").count(), 2, "{c}");
    assert!(
        c.contains("text:name=\"Figure\" text:formula=\"ooow:Figure+1\" style:num-format=\"1\">2</text:sequence>"),
        "{c}"
    );
    let tree = roxmltree::Document::parse(&c).unwrap();
    let said: Vec<String> = tree
        .descendants()
        .filter(|n| n.tag_name().name() == "p" && !n.ancestors().any(|a| a.tag_name().name().ends_with("index")))
        .map(|p| p.descendants().filter(|n| n.is_text()).filter_map(|n| n.text()).collect())
        .collect();
    let has = |line: &str| said.iter().any(|said| said == line);
    assert!(has("Figure\u{a0}1. The shield") && has("Map\u{a0}2. The islands"), "{said:?}");
    assert!(has("An image of nothing in particular") && has("More poems"), "{said:?}");
    assert!(has("See Figure\u{a0}2, Map\u{a0}2, Table\u{a0}1 and (1)."), "{said:?}");
    // The lists are Writer's own, of the sequence of their label.
    let index = |name: &str| {
        let node = tree.descendants().find(|n| n.tag_name().name() == name).unwrap_or_else(|| panic!("no {name}: {c}"));
        let source = node.children().find(|n| n.tag_name().name().ends_with("-source")).unwrap();
        let counted = source.attributes().find(|a| a.name() == "caption-sequence-name").map(|a| a.value().to_owned());
        let body = node.children().find(|n| n.tag_name().name() == "index-body").unwrap();
        (counted, body.descendants().filter(|n| n.is_text()).filter_map(|n| n.text()).collect::<String>())
    };
    let (counted, figures) = index("illustration-index");
    assert_eq!(counted.as_deref(), Some("Figure"));
    assert!(figures.contains("The shield") && figures.contains("The vase"), "{figures}");
    assert!(!figures.contains("coast") && !figures.contains("nothing in particular"), "{figures}");
    let (counted, tables) = index("table-index");
    assert_eq!(counted.as_deref(), Some("Table"));
    assert!(tables.contains("The poems") && !tables.contains("More poems"), "{tables}");
}

#[test]
fn labels_in_latex() {
    let Some(s) = setup() else { return };
    let r = labelled(&s);
    let text = fs::read_to_string(made(&s, &r, Target::Latex)).unwrap();
    assert!(text.contains("\\figurelabel{Figure~1.} The shield"), "{text}");
    assert!(text.contains("\\figurelabel{Map~2.} The islands"), "{text}");
    assert!(text.contains("\\tablelabel{Table~1.} The poems"), "{text}");
    assert!(!text.contains("label{Figure~3") && !text.contains("label{Table~2"), "{text}");
    // A formula with its number as it is, one without none.
    assert_eq!(text.matches("\\tag*{").count(), 1, "{text}");
    assert!(text.contains("\\tag*{(1)}"), "{text}");
    // The list of figures has those with the label Figure alone; one of the writer's own is a float of its own.
    assert_eq!(text.matches("\\figurelisted{").count(), 2, "{text}");
    assert!(text.contains("\\figurelisted{Figure~2\\enspace The vase}"), "{text}");
    assert_eq!(text.matches("\\tablelisted{").count(), 1, "{text}");
    assert!(text.contains("\\newfloat{gkmap}{htbp}{lgkmap}\\floatname{gkmap}{Map}"), "{text}");
    assert!(text.contains("\\addcontentsline{lgkmap}{gkmap}{Map~2\\enspace The islands}"), "{text}");
    assert!(
        text.contains("See \\hyperref[gk-to-f-vase]{Figure~2}, \\hyperref[gk-to-f-islands]{Map~2}, \\hyperref[gk-to-t-poems]{Table~1} and"),
        "{text}"
    );
}

#[test]
fn labels_on_the_web() {
    let Some(s) = setup() else { return };
    let r = labelled(&s);
    let h = fs::read_to_string(made(&s, &r, Target::Html)).unwrap();
    assert!(h.contains("<span class=\"gk-figure-label\">Map\u{a0}2.</span> The islands"), "{h}");
    assert!(h.contains("<span class=\"gk-figure-label\">Figure\u{a0}1.</span> The shield"), "{h}");
    assert!(h.contains("<span class=\"gk-table-label\">Table\u{a0}1.</span> The poems"), "{h}");
    assert!(!h.contains("label\">Figure\u{a0}3"), "{h}");
    let lists = &h[at(&h, "data-of=\"lof\"")..at(&h, "data-of=\"lot\"")];
    assert!(lists.contains("The shield") && lists.contains("The vase"), "{lists}");
    assert!(!lists.contains("coast") && !lists.contains("nothing in particular"), "{lists}");
    let tables = &h[at(&h, "data-of=\"lot\"")..];
    let tables = &tables[..tables.find("</div>").unwrap_or(tables.len())];
    assert!(tables.contains("The poems") && !tables.contains("More poems"), "{tables}");
    for words in ["Figure\u{a0}2</a>", "Map\u{a0}2</a>", "Table\u{a0}1</a>"] {
        assert!(h.contains(words), "{words}: {h}");
    }
}

#[test]
fn what_is_counted_follows_on_in_a_word_processor_or_begins_anew() {
    let Some(s) = setup() else { return };
    let mut r = labelled(&s);
    // Counted anew in each chapter, `Figure 2.1`: the first of the second chapter begins the count anew from its number.
    r.says(json!({
        "levels": ["chapter"],
        "parts": {"chapter": {"numbered": "always"}},
        "styles": {"heading-chapter": {"sign": "1"}, "caption-figure": {"sign": "@figure 1.1.", "again": "chapter"}}
    }));
    let image = r.document.sections[1].blocks.iter().find(|b| matches!(b, Block::Figure { .. })).cloned();
    let later = match image.expect("the document has an image") {
        Block::Figure { file, extension, name, width, .. } => Block::Figure {
            id: "f-later".into(),
            align: None,
            wrap: None,
            file,
            extension,
            name,
            caption: vec![text("The wall")],
            alt: String::new(),
            width,
            label: Some("figure".into()),
        },
        _ => unreachable!(),
    };
    r.document.sections.push(Section {
        level: 1,
        heading: Some(vec![text("The second")]),
        blocks: vec![later],
        element: Some("e2".into()),
        ..Default::default()
    });
    let sections = r.document.sections.len();
    r.document.order = Some(vec![Placed::Part(0), Placed::Part(1), Placed::Sections(0, sections)]);
    let on_pages = as_on_the_pages(&r);
    let whole = |id: &str| on_pages[id].0.as_str();
    assert_eq!([whole("f-shield"), whole("f-vase"), whole("f-later")], ["Figure 1.1.", "Figure 1.2.", "Figure 2.1."]);
    let x = unzip(&made(&s, &r, Target::Docx), "word/document.xml");
    let c = unzip(&made(&s, &r, Target::Odt), "content.xml");
    // Word is told where it begins anew, and from what; the rest follow on.
    assert_eq!(x.matches(" SEQ Figure \\* ARABIC \\r 1 ").count(), 1, "{x}");
    assert_eq!(x.matches(" SEQ Figure \\* ARABIC \"").count(), 2, "{x}");
    assert!(x.contains("Figure\u{a0}2.</w:t>"), "the number of the chapter is words: {x}");
    // And Writer.
    assert_eq!(c.matches("text:name=\"Figure\" text:formula=\"ooow:1\"").count(), 1, "{c}");
    assert_eq!(c.matches("text:name=\"Figure\" text:formula=\"ooow:Figure+1\"").count(), 2, "{c}");
}
