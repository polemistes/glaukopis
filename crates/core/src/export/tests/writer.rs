//! Writer.

use super::*;
use crate::document::fixtures::{cite, kind, lines, mark, marked, para, text};
use std::collections::BTreeMap;

use crate::document::{Numbering, Placed, Role};

/// The design of a type that comes with the program.
fn design_of(id: &str) -> Value {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    crate::templates::Templates::new(&root).design_of(id)
}

fn section(level: u8, name: &str, blocks: Vec<Block>) -> Section {
    Section {
        level,
        depth: level,
        heading: Some(vec![text(name)]),
        blocks: loose(blocks),
        element: Some(format!("el-{}", name.to_lowercase().replace(' ', "-"))),
        ..Section::default()
    }
}

const LONG: &str = "The wrath of Achilles is the first word of the poem and its whole matter, and whoever reads it through \
    finds that everything in it, the embassy and the arms, the death of Patroclus and the body of Hector, stands where it \
    does for the sake of that one word. It is not anger as others are angry, for a day and then no more.";

/// A document with everything in it that a document may have, in the design of a type.
fn whole(s: &Setup, design: &str) -> Request {
    use crate::files::figures::fixtures::{PNG, SVG};
    let mut r = request("chicago-author-date");
    r.key = format!("writer-{design}");
    r.design = Some(design_of(design));
    let drawing = add_picture(&s.pictures, "circle.svg", SVG.as_bytes());
    let vase = add_picture(&s.pictures, "vase.png", &PNG);
    let figure = |id: &str, picture: &crate::library::FileView, extension: &str, said: &str, width: u8| {
        captioned(
            Block::Figure {
                id: id.into(),
                align: None,
                wrap: None,
                file: picture.hash.clone(),
                extension: extension.into(),
                name: picture.name.clone(),
                alt: String::new(),
                width,
            },
            if said.is_empty() { vec![] } else { counted("Figure", said) },
        )
    };
    let verse = lines(
        "line",
        vec![
            (None, "If only the hull of the Argo had never flown"),
            (Some(mark().indent(1).done()), "through the dark Clashing Rocks to Colchis,"),
            (None, "nor the pine been felled in the glens of Pelion"),
            (Some(mark().margin("ia.").done()), "to put oars in the hands of the best of men"),
            (None, "who went for the golden fleece for Pelias."),
        ],
    );
    let of_kind = |name: &str, content: Vec<Inline>, kind: Value| {
        let Inline::Text { text, .. } = &content[0] else { panic!() };
        let _ = name;
        Inline::Text { text: text.clone(), marks: BTreeMap::from([("kind".to_owned(), kind)]) }
    };
    let ground = Inline::Text {
        text: "grounds behind it".into(),
        marks: BTreeMap::from([("ground".to_owned(), json!({"value": "#ffe066"}))]),
    };
    let note = |words: Vec<Inline>| Inline::Footnote { content: words, place: None };
    let d = &mut r.document;
    d.subtitle = Some("On the first word of the Iliad".into());
    d.date = Some("May 2026".into());
    d.contributors[0].affiliation = Some("University of Oslo".into());
    d.contributors.push(crate::document::Contributor {
        role: Role::Editor,
        name: "B. Editor".into(),
        ..Default::default()
    });
    let texts = |words: &str| vec![para(vec![text(words)])];
    d.sections = vec![
        section(
            1,
            "The word",
            vec![
                para(vec![
                    text(LONG),
                    text(" "),
                    cite("r1", Some("73")),
                    note(vec![
                        text("So the scholia, which have "),
                        marked("more", &["em"]),
                        text(" to say of it than most: "),
                        text(LONG),
                    ]),
                ]),
                para(vec![
                    text("The second paragraph has "),
                    marked("stressed", &["em"]),
                    text(", "),
                    marked("strong", &["strong"]),
                    text(" and "),
                    marked("both", &["em", "strong"]),
                    text(" words, "),
                    marked("small capitals", &["smallcaps"]),
                    text(", "),
                    marked("underlined", &["underline"]),
                    text(" and "),
                    marked("struck", &["strike"]),
                    text(", x"),
                    marked("2", &["sup"]),
                    text(" and H"),
                    marked("2", &["sub"]),
                    text("O, "),
                    marked("let x", &["code"]),
                    text(", the word "),
                    of_kind("foreign", vec![text("mênis")], json!({"name": "foreign", "lang": "el"})),
                    text(" and "),
                    ground,
                    text(". "),
                    text(LONG),
                    note(vec![text("Another note.")]),
                ]),
                kind("quote", vec![text("Sing, goddess, the wrath. "), text(LONG)]),
                kind("quote", vec![text("And so it goes on.")]),
                para(vec![text("What comes after a quotation goes on. "), text(LONG)]),
                kind("item", vec![text("an item")]),
                kind(
                    "item",
                    vec![text(
                        "another item, which is so long that it goes on to a second line of the page it is on, and that stands under the first",
                    )],
                ),
                kind("item", vec![text("one under it")]).indented(1),
                kind("numbered", vec![text("numbered under it")]).indented(1),
                kind("numbered", vec![text("the first")]),
                kind("numbered", vec![text("the second")]),
                kind("todo", vec![text("to do")]),
                kind("todo", vec![text("done")]).ticked(true),
                para(vec![text("After the lists. "), text(LONG)]),
            ],
        ),
        section(
            2,
            "What it is not",
            vec![
                para(vec![text(LONG)]),
                kind("speaker", vec![text("Nurse")]).numbered(Numbering::Counted, Some(2), None).counting_from("1"),
                verse.numbered(Numbering::Counted, Some(2), None).counting_from("1"),
                para(vec![
                    text("After the verse, where "),
                    Inline::Math { tex: "x_i \\leq \\frac{\\alpha}{2}".into() },
                    text(" holds in a line. "),
                    text(LONG),
                ]),
                Block::Equation { align: None, id: "eq-1".into(), tex: "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}".into() },
                para(vec![
                    text("As "),
                    Inline::CrossRef { target: "fig-1".into(), form: Default::default() },
                    text(" shows. "),
                    text(LONG),
                ]),
                figure("fig-1", &drawing, "svg", "The shield of Achilles, as the poem has it", 40),
                para(vec![text(LONG)]),
            ],
        ),
        section(3, "A smaller thing", texts(LONG)),
        section(
            1,
            "The matter",
            vec![
                para(vec![text(LONG)]),
                poems_said("tab-1", "The poems and how long they are"),
                para(vec![text(LONG)]),
                Block::Row {
                    items: vec![
                        figure("fig-2", &vase, "png", "A vase", 100),
                        figure("fig-3", &drawing, "svg", "A circle", 100),
                    ],
                },
                kind("code", vec![text("let x = 1;"), Inline::Break, text("  let y = 2;")]),
                kind("headword", vec![text("mênis")]),
                kind("gloss", vec![text("wrath, of gods and of Achilles")]),
                kind("epigraph", vec![text("Rage, goddess, sing.")]),
                kind("attribution", vec![text("Homer")]),
                kind("break", vec![]),
                para(vec![text(LONG)]),
                Block::Parallel {
                    left: texts("μῆνιν ἄειδε θεά, the one text"),
                    right: texts("Sing, goddess, the wrath, the other text"),
                },
                para(vec![text(LONG)]),
            ],
        ),
        section(
            2,
            "And its end",
            vec![para(vec![text(LONG)]), para(vec![text(LONG)]), para(vec![text(LONG)]), para(vec![text(LONG)])],
        ),
    ];
    let made = |kind: &str, name: &str| {
        let mut made = part(kind, name, &format!("p-{kind}"), "");
        made.sections.clear();
        made
    };
    d.parts = vec![
        made("half-title", "Half title"),
        made("title-page", "Title page"),
        part("dedication", "Dedication", "p-ded", "For the goddess."),
        part("abstract", "Abstract", "p-abs", LONG),
        made("keywords", "Keywords"),
        made("contents", "Contents"),
        made("list-of-figures", "Figures"),
        made("list-of-tables", "Tables"),
        part("preface", "Preface", "p-pre", LONG),
        part("appendix", "The scholia", "p-app", LONG),
        made("bibliography", "Works"),
    ];
    d.parts[9].sections.push(section(1, "Of the first", texts(LONG)));
    let n = d.sections.len();
    let mut order: Vec<Placed> = (0..9).map(Placed::Part).collect();
    order.push(Placed::Sections(0, n));
    order.extend([Placed::Part(9), Placed::Part(10)]);
    d.order = Some(order);
    as_chapters(&mut r);
    r
}

fn made(s: &Setup, r: &Request) -> PathBuf {
    let path = s.work.join(format!("{}.odt", r.key));
    fs::create_dir_all(&s.work).unwrap();
    export(&s.ctx(), r, Target::Odt, &path, &ExportOptions::default()).unwrap();
    path
}

/// What is rarer, in a textbook with notes at its end, tables with every line, and its lines counted by the page.
fn rest(s: &Setup) -> Request {
    use crate::document::Made;
    use crate::files::figures::fixtures::PNG;
    let mut r = whole(s, "textbook");
    r.key = "writer-rest".into();
    r.says(json!({
        "notes": {"at": "end"},
        "lines": {"pages": true, "every": 5},
        "styles": {
            "table": {"lines": "top head foot rows columns sides", "headGround": "#e8f0f2", "otherGround": "#f6f6f0"},
            "em": {"italic": true}
        }
    }));
    let vase = add_picture(&s.pictures, "vase.png", &PNG);
    let around = |align: crate::document::Stand| {
        captioned(
            Block::Figure {
                id: String::new(),
                align: Some(align),
                wrap: Some(true),
                file: vase.hash.clone(),
                extension: "png".into(),
                name: vase.name.clone(),
                alt: String::new(),
                width: 35,
            },
            vec![text("The text goes round this")],
        )
    };
    let verse = |side: crate::document::Side| {
        lines(
            "line",
            vec![(None, "One line"), (Some(mark().margin("at its side").done()), "two lines"), (None, "three")],
        )
        .numbered(Numbering::Counted, Some(1), Some(side))
        .counting_from("1")
    };
    let texts = |words: &str| vec![para(vec![text(words)])];
    let d = &mut r.document;
    let mut parts = section(1, "The first", texts("A part."));
    parts.as_ = Some("part".into());
    let deeper = |level: u8, name: &str, kind: &str, of: (usize, usize)| Section {
        as_: Some(kind.into()),
        made: Some(Made { of, about: None }),
        blocks: Vec::new(),
        ..section(level, name, vec![])
    };
    let mut many = crate::document::Table { width: 60, ..poems("tab-2") };
    let one = many.rows[1].clone();
    many.rows.extend([one.clone(), one]);
    many.rows[1][0].content.push(para(vec![text("twice")]));
    many.rows[2][0].content = vec![para(vec![text("emphasis "), marked("within", &["em"])])];
    d.sections = vec![
        parts,
        section(
            1,
            "A chapter",
            vec![
                around(crate::document::Stand::Left),
                para(vec![
                    text(LONG),
                    text(LONG),
                    Inline::Footnote { content: vec![text("At the end.")], place: None },
                ]),
                around(crate::document::Stand::Right),
                para(vec![
                    text(LONG),
                    text(LONG),
                    Inline::Footnote { content: vec![text("At the foot.")], place: Some(NotePlace::Foot) },
                ]),
                verse(crate::document::Side::Left),
                verse(crate::document::Side::Right),
                para(vec![text(LONG)]).numbered(Numbering::Counted, Some(1), None).counting_from("1"),
                Block::Table(many),
                Block::Break { what: crate::document::BreakKind::Page },
                para(vec![text("After a break of the page. "), text(LONG)]),
            ],
        ),
        deeper(2, "What is in it", "contents", (1, 6)),
        section(2, "The one", texts(LONG)),
        section(3, "Deeper", texts(LONG)),
        section(2, "The other", texts(LONG)),
    ];
    d.sections[0].level = 1;
    d.parts = vec![part("preface", "Preface", "p-pre", LONG), part("bibliography", "Works", "p-bib", "")];
    d.parts[1].sections.clear();
    d.order = Some(vec![Placed::Part(0), Placed::Sections(0, 6), Placed::Part(1)]);
    r
}

/// Writes a document of several types as every kind of file where `GLAUKOPIS_LOOK_AT` says, to be opened and looked at.
#[test]
fn documents_to_be_looked_at() {
    let Some(to) = std::env::var_os("GLAUKOPIS_LOOK_AT").map(PathBuf::from) else { return };
    let Some(s) = setup() else { return };
    for design in ["plain", "novel", "textbook", "article", "manuscript"] {
        let r = whole(&s, design);
        fs::write(to.join(format!("{design}.form")), format!("{:#?}", r.form())).unwrap();
        fs::copy(made(&s, &r), to.join(format!("{design}.odt"))).unwrap();
        for target in [Target::Docx, Target::Html, Target::Epub, Target::Latex, Target::Markdown] {
            let path = to.join(format!("{design}.{}", target.extension()));
            export(&s.ctx(), &r, target, &path, &ExportOptions::default()).unwrap();
        }
    }
    fs::copy(made(&s, &rest(&s)), to.join("rest.odt")).unwrap();
}

/// The text and the styles of a file of Writer, as they are read by whoever opens it.
pub(super) struct Read {
    pub(super) content: String,
    pub(super) styles: String,
}

impl Read {
    pub(super) fn of(path: &Path) -> Read {
        Read { content: unzip(path, "content.xml"), styles: unzip(path, "styles.xml") }
    }

    /// What is said of a style of a family, with what it has from those it rests on: without a name, or with one.
    pub(super) fn style(&self, family: &str, name: &str) -> BTreeMap<String, String> {
        let mut out = BTreeMap::new();
        let mut next = Some(name.to_owned());
        while let Some(name) = next.take() {
            let mut found = false;
            for text in [&self.content, &self.styles] {
                let tree = roxmltree::Document::parse(text).unwrap();
                let is = |n: &roxmltree::Node| {
                    n.has_tag_name((STYLE, "style"))
                        && n.attribute((STYLE, "name")) == Some(&name)
                        && n.attribute((STYLE, "family")) == Some(family)
                };
                let Some(style) = tree.descendants().find(is) else { continue };
                found = true;
                next = style.attribute((STYLE, "parent-style-name")).map(str::to_owned);
                for said in style.descendants().filter(|n| n.is_element()) {
                    for a in said.attributes() {
                        out.entry(a.name().to_owned()).or_insert_with(|| a.value().to_owned());
                    }
                }
                break;
            }
            assert!(found, "no style {name} of {family}");
        }
        // What every paragraph begins from.
        let tree = roxmltree::Document::parse(&self.styles).unwrap();
        let usual = |n: &roxmltree::Node| {
            n.has_tag_name((STYLE, "default-style")) && n.attribute((STYLE, "family")) == Some(family)
        };
        for said in tree.descendants().filter(usual).flat_map(|n| n.descendants()) {
            for a in said.attributes() {
                out.entry(a.name().to_owned()).or_insert_with(|| a.value().to_owned());
            }
        }
        out
    }

    /// The name of the style of the paragraph that says this, and all that is said of it.
    pub(super) fn paragraph(&self, words: &str) -> (String, BTreeMap<String, String>) {
        let tree = roxmltree::Document::parse(&self.content).unwrap();
        let says = |n: &roxmltree::Node| {
            let text: String = n.descendants().filter(|n| n.is_text()).filter_map(|n| n.text()).collect();
            matches!(n.tag_name().name(), "p" | "h") && text.contains(words) && !in_index(n)
        };
        let found = tree.descendants().rfind(says).unwrap_or_else(|| panic!("no “{words}” in {}", self.content));
        let name = found.attributes().find(|a| a.name() == "style-name").unwrap().value();
        (name.to_owned(), self.style("paragraph", name))
    }

    /// The text with a sign before every paragraph that begins a page.
    pub(super) fn pages(&self) -> String {
        let mut out = String::new();
        for (n, piece) in self.content.split("<text:").enumerate() {
            if n > 0 {
                let tag = piece.split('>').next().unwrap();
                let style = tag.split("text:style-name=\"").nth(1).and_then(|s| s.split('"').next());
                let begins = (tag.starts_with("p ") || tag.starts_with("h ")) && {
                    let said = self.style("paragraph", style.unwrap());
                    said.get("break-before").is_some_and(|b| b != "auto") || said.contains_key("master-page-name")
                };
                out.push_str(if begins { "<!--page--><text:" } else { "<text:" });
            }
            out.push_str(piece);
        }
        out
    }
}

fn in_index(node: &roxmltree::Node) -> bool {
    node.ancestors().any(|n| n.has_tag_name((TEXT, "table-of-content")))
}

const TEXT: &str = "urn:oasis:names:tc:opendocument:xmlns:text:1.0";

/// A length in points, as it is written.
fn points(said: &BTreeMap<String, String>, name: &str) -> f64 {
    let length = said.get(name).unwrap_or_else(|| panic!("no {name} in {said:?}"));
    length.strip_suffix("pt").and_then(|l| l.parse().ok()).unwrap_or_else(|| panic!("{name} is {length}"))
}

fn near(a: f64, b: f64) -> bool {
    (a - b).abs() < 0.011
}

/// Whether a style has the letters and the lines of a set.
fn set_so(read: &Read, style: &str, set: &crate::export::form::Set) {
    let said = read.style("paragraph", style);
    assert!(near(points(&said, "font-size"), set.size), "{style}: {said:?}");
    assert!(near(points(&said, "line-height"), set.line), "{style}: {said:?}");
    let is = |name: &str, what: &str| said.get(name).is_some_and(|v| v == what);
    assert_eq!(is("font-weight", "bold"), set.bold, "{style}: {said:?}");
    assert_eq!(is("font-style", "italic"), set.italic, "{style}: {said:?}");
    assert_eq!(is("font-name", &set.font), !set.font.is_empty(), "{style}: {said:?}");
}

#[test]
fn a_document_of_a_type_is_set_in_writer_as_its_design_says() {
    let Some(s) = setup() else { return };
    for id in ["plain", "novel", "textbook", "article", "manuscript", "play", "poems", "screenplay", "thesis"] {
        let r = whole(&s, id);
        let (f, read) = (r.form(), Read::of(&made(&s, &r)));
        assert!(!read.content.contains("<!--gk") && !read.content.contains("GkNumber"), "{id}: {}", read.content);
        let content = roxmltree::Document::parse(&read.content).unwrap_or_else(|e| panic!("{id}: {e}"));
        let styles = roxmltree::Document::parse(&read.styles).unwrap_or_else(|e| panic!("{id}: {e}"));

        // Every style that the text names is there.
        let named = |tree: &roxmltree::Document, tag: &str| -> std::collections::HashSet<String> {
            let of = tree.descendants().filter(|n| n.tag_name().name() == tag);
            of.filter_map(|n| n.attribute((STYLE, "name")).map(str::to_owned)).collect()
        };
        for (tags, kind) in
            [(&["p", "h", "span", "table", "table-cell", "table-column"][..], "style"), (&["list"][..], "list-style")]
        {
            let known = &named(&content, kind) | &named(&styles, kind);
            for node in content.descendants().filter(|n| tags.contains(&n.tag_name().name())) {
                let name = node.attributes().find(|a| a.name() == "style-name").map(|a| a.value()).unwrap_or_default();
                assert!(name.is_empty() || known.contains(name), "{id}: no style {name}");
            }
        }

        // The text, the names and the notes.
        set_so(&read, "Text_20_body", &f.text.set);
        assert!(near(points(&read.style("paragraph", "Text_20_body"), "text-indent"), f.text.set.first), "{id}");
        for name in &f.names {
            let style = name.word.replace(' ', "_20_");
            set_so(&read, &style, &name.set);
            assert_eq!(read.style("paragraph", &style)["default-outline-level"], name.level.to_string(), "{id}");
        }
        set_so(&read, "Footnote", &f.notes.foot);
        set_so(&read, "Quotations", &f.kinds["quote"].set);
        set_so(&read, "Title", &f.title_page.title);
        set_so(&read, "Figure_20_Caption", &f.figures.caption);
        set_so(&read, "Table_20_Contents", &f.ruled.cell);

        // The page: what is over the text is the margin of Writer's page, and the head where there is one.
        for layout in styles.descendants().filter(|n| n.has_tag_name((STYLE, "page-layout"))) {
            let of = |tag: &str| -> BTreeMap<String, String> {
                let found = layout.descendants().filter(|n| n.tag_name().name() == tag).flat_map(|n| n.descendants());
                found.flat_map(|n| n.attributes()).map(|a| (a.name().to_owned(), a.value().to_owned())).collect()
            };
            let page = of("page-layout-properties");
            let high = |tag: &str| {
                Some(of(tag)).filter(|said| said.contains_key("height")).map_or(0.0, |s| points(&s, "height"))
            };
            assert!(
                near(points(&page, "page-width"), f.page.width) && near(points(&page, "page-height"), f.page.height)
            );
            assert!(near(points(&page, "margin-top") + high("header-style"), f.page.top), "{id}: {page:?}");
            assert!(near(points(&page, "margin-bottom") + high("footer-style"), f.page.foot), "{id}: {page:?}");
            assert!(
                near(points(&page, "margin-left"), f.page.inner) && near(points(&page, "margin-right"), f.page.outer)
            );
            let usage = layout.attribute((STYLE, "page-usage")).unwrap_or("all");
            assert_eq!(usage == "all", !f.page.facing && usage != "right", "{id}: {usage}");
        }
    }
}

#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn a_textbook_for_writer_has_its_heads_its_openers_and_its_quiet_pages() {
    let Some(s) = setup() else { return };
    let read = Read::of(&made(&s, &whole(&s, "textbook")));
    let tree = roxmltree::Document::parse(&read.styles).unwrap();
    let master = |name: &str| {
        let is =
            |n: &roxmltree::Node| n.has_tag_name((STYLE, "master-page")) && n.attribute((STYLE, "name")) == Some(name);
        let found = tree.descendants().find(is).unwrap_or_else(|| panic!("no page {name}"));
        read.styles[found.range()].to_owned()
    };
    // The number is outermost: first at the left, after the name of the section; and the other way at the right.
    let usual = master("Standard");
    let (right, left) = usual.split_once("<style:header-left").unwrap();
    // The section is the third of the levels of a textbook, under the part and the chapter.
    assert!(at(right, "outline-level=\"3\"") < at(right, "<text:page-number"), "{usual}");
    assert!(at(left, "<text:page-number") < at(left, "outline-level=\"2\""), "{usual}");
    // A chapter begins without the name, and its number is outermost there too.
    let opener = master("Opener");
    assert!(!opener.contains("<text:chapter") && opener.contains("style:next-style-name=\"Standard\""), "{opener}");
    let (right, left) = opener.split_once("<style:header-left").unwrap();
    assert!(right.matches("<text:tab").count() == 2 && !left.contains("<text:tab"), "{opener}");
    let quiet = master("Quiet_20_Page");
    assert!(!quiet.contains("<text:p"), "{quiet}");

    let begins = |words: &str| read.paragraph(words).1.get("master-page-name").cloned().unwrap_or_default();
    // The text begins at the right, and its pages before are numbered by themselves (below).
    // A chapter begins on its opener, the first of them where its pages are numbered from 1.
    assert_eq!(begins("The word"), "Numbers_20_Arabic_20_Opener");
    assert_eq!(begins("The matter"), "Numbers_20_Arabic_20_Opener");
    assert_eq!(begins("On the first word of the Iliad"), "", "the title begins the page, not what is under it");
    // The dedication of a textbook has no page of its own.
    assert_eq!(begins("For the goddess."), "");
    assert_eq!(begins("What it is not"), "");
    // No empty paragraph stands for a new page.
    assert!(!read.content.contains("Pagebreak"), "{}", read.content);

    // The names are names, with their numbers in the style of those.
    let (style, said) = read.paragraph("What it is not");
    // A section is the third of the levels of a textbook, and the appendix is like a chapter, the second.
    assert_eq!(style, "Heading_20_3");
    assert_eq!(said["default-outline-level"], "3");
    assert!(read.content.contains("text:outline-level=\"2\""), "{}", read.content);
    let (_, appendix) = read.paragraph("The scholia");
    assert_eq!(appendix["default-outline-level"], "2");
    assert_eq!(appendix["display-name"], "Heading Appendix 2");
}

/// Where the pages are numbered otherwise from the levels on, each page has another such, numbered so, which the usual
/// one of them follows; and the text begins those pages, from 1.
#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn the_pages_before_the_text_are_numbered_by_themselves_in_writer() {
    let Some(s) = setup() else { return };
    let r = whole(&s, "textbook");
    assert_eq!(r.form().page.numbers.numbers, crate::export::form::Numbers::RomanLower);
    let read = Read::of(&made(&s, &r));
    let tree = roxmltree::Document::parse(&read.styles).unwrap();
    let masters: Vec<roxmltree::Node> = tree.descendants().filter(|n| n.has_tag_name((STYLE, "master-page"))).collect();
    let layout = |name: &str| {
        let is =
            |n: &roxmltree::Node| n.has_tag_name((STYLE, "page-layout")) && n.attribute((STYLE, "name")) == Some(name);
        let found = tree.descendants().find(is).unwrap_or_else(|| panic!("no layout {name}"));
        let properties = found.children().find(|n| n.tag_name().name() == "page-layout-properties").unwrap();
        properties.attribute((STYLE, "num-format")).unwrap().to_owned()
    };
    const TEXT_PAGES: &str = "Numbers_20_Arabic_20_";
    let fronts = masters.iter().filter(|n| n.attribute((STYLE, "name")).unwrap().starts_with(TEXT_PAGES)).count();
    assert!(fronts >= 4 && fronts * 2 == masters.len(), "every page has one numbered so: {}", read.styles);
    for master in &masters {
        let name = master.attribute((STYLE, "name")).unwrap();
        let front = !name.starts_with(TEXT_PAGES);
        let numbers = if front { "i" } else { "1" };
        assert_eq!(layout(master.attribute((STYLE, "page-layout-name")).unwrap()), numbers, "{name}");
        let shown = master.descendants().filter(|n| n.tag_name().name() == "page-number");
        let usual = name == "Standard" || name == "Numbers_20_Arabic_20_Standard";
        assert!(shown.clone().count() > 0 || !usual, "the usual pages have their numbers: {name}");
        assert!(shown.into_iter().all(|n| n.attribute((STYLE, "num-format")) == Some(numbers)), "{name}");
        let next = master.attribute((STYLE, "next-style-name"));
        let then = if front { "Standard" } else { "Numbers_20_Arabic_20_Standard" };
        assert!(next.is_none_or(|next| next == then), "{name} is followed by {next:?}");
    }

    let begins = |words: &str| read.paragraph(words).1;
    let page = |said: &BTreeMap<String, String>| said.get("master-page-name").cloned().unwrap_or_default();
    // The first page of the document, and every page that is begun before the text, is one of those before it.
    let pages = read.pages();
    let first = pages.split("<!--page-->").nth(1).unwrap();
    let style = first.split("text:style-name=\"").nth(1).unwrap().split('"').next().unwrap();
    assert!(!page(&read.style("paragraph", style)).starts_with(TEXT_PAGES), "{first}");
    // The dedication of a textbook has no page of its own. A textbook has no abstract: what is set as one is a part by
    // where it stands, the first element of a level, from which the pages are numbered, on a quiet page at the right.
    assert_eq!(page(&begins("For the goddess.")), "");
    let text = begins("Abstract");
    let right = format!("{TEXT_PAGES}Quiet_20_Right_20_Page");
    assert_eq!((page(&text), text.get("page-number").map(String::as_str)), (right, Some("1")));
    let after = begins("The scholia");
    let page_after = page(&after);
    assert!(page_after.is_empty() || page_after.starts_with(TEXT_PAGES), "{after:?}");
    assert!(!after.contains_key("page-number"), "{after:?}");
    assert_eq!(read.content.matches("style:page-number=").count(), 1, "{}", read.content);
}

#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn the_contents_of_writer_are_filled_and_writer_can_fill_them_again() {
    let Some(s) = setup() else { return };
    let read = Read::of(&made(&s, &whole(&s, "textbook")));
    let c = &read.content;
    assert_eq!(c.matches("<text:table-of-content ").count(), 1, "{c}");
    assert_eq!(c.matches("<text:illustration-index ").count() + c.matches("<text:table-index ").count(), 2, "{c}");
    let tree = roxmltree::Document::parse(c).unwrap();
    let mut lists = tree.descendants().filter(|n| {
        ["table-of-content", "illustration-index", "table-index"].iter().any(|of| n.has_tag_name((TEXT, *of)))
    });
    let lines = |list: &roxmltree::Node| -> Vec<(String, String)> {
        let body = list.children().find(|n| n.has_tag_name((TEXT, "index-body"))).unwrap();
        let of = |n: roxmltree::Node| -> String {
            n.descendants().filter(|n| n.is_text()).filter_map(|n| n.text()).collect()
        };
        let style = |n: &roxmltree::Node| n.attribute((TEXT, "style-name")).unwrap().to_owned();
        body.descendants().filter(|n| n.has_tag_name((TEXT, "p"))).map(|n| (style(&n), of(n))).collect()
    };
    let contents = lists.next().unwrap();
    let said = lines(&contents);
    let words: Vec<&str> = said.iter().map(|(_, words)| words.trim_end_matches('1')).collect();
    assert_eq!(
        words,
        [
            "Contents",
            // A textbook has no abstract: an element set as one is what it is by where it stands, a part.
            "Part\u{a0}I Abstract",
            "Preface",
            "1\u{2002}The word",
            "1.1\u{2002}What it is not",
            "A smaller thing",
            "2\u{2002}The matter",
            "2.1\u{2002}And its end",
            "A\u{2002}The scholia",
            "A.1\u{2002}Of the first",
            "Works"
        ]
    );
    assert_eq!(said[4].0, "Contents_20_3");
    // How deep it goes is said to Writer, and each number is that of the page its name is on.
    let source = contents.children().find(|n| n.has_tag_name((TEXT, "table-of-content-source"))).unwrap();
    // As deep as the deepest level in it: a textbook's contents has every level, to the subsection.
    assert_eq!(source.attribute((TEXT, "outline-level")), Some("4"));
    for at in contents.descendants().filter(|n| n.has_tag_name((TEXT, "bookmark-ref"))) {
        let name = at.attribute((TEXT, "ref-name")).unwrap();
        // In the form that the page's style numbers it, v before the text and 5 in it, and not always in figures.
        assert_eq!(at.attribute((TEXT, "reference-format")), None, "{name}");
        let starts =
            [format!("<text:bookmark-start text:name=\"{name}\""), format!("<text:bookmark text:name=\"{name}\"")];
        assert_eq!(starts.iter().map(|start| c.matches(start.as_str()).count()).sum::<usize>(), 1, "{name}");
    }
    // Its name is in it, looks as a name of its level, and is none.
    let title = read.style("paragraph", "Contents_20_Heading");
    assert_eq!((title["default-outline-level"].as_str(), title["font-weight"].as_str()), ("", "bold"));
    assert!(!tree.descendants().any(|n| n.has_tag_name((TEXT, "h")) && c[n.range()].contains(">Contents<")), "{c}");
    let figures = lines(&lists.next().unwrap());
    assert_eq!(figures[1].1.trim_end_matches('1'), "Figure\u{a0}1.1. The shield of Achilles, as the poem has it");
    // The lists of figures and of tables are Writer's own, of the sequence of the label.
    assert!(
        c.contains("<text:table-index-source text:use-caption=\"true\" text:caption-sequence-name=\"Table\""),
        "{c}"
    );
}

#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn verse_formulas_lists_and_captions_in_writer() {
    let Some(s) = setup() else { return };
    let path = made(&s, &whole(&s, "textbook"));
    let read = Read::of(&path);
    let c = &read.content;
    // The lines of the verse are those of one paragraph, all beginning at one place, with the numbers before it.
    let (_, verse) = read.paragraph("If only the hull");
    assert_eq!(verse["parent-style-name"], "Line");
    let room = points(&verse, "position");
    assert!(near(points(&verse, "margin-left") + room, 28.0), "{verse:?}");
    let from = at(c, "If only the hull");
    let lines: Vec<&str> = c[from..from + c[from..].find("</text:p>").unwrap()].split("<text:line-break").collect();
    assert_eq!(lines.len(), 5);
    assert!(at(lines[1], "\"Verse_20_Number\">2<") < at(lines[1], "<text:tab/>"), "{}", lines[1]);
    assert!(at(lines[2], "<text:tab/>") < at(lines[2], "nor the pine"), "{}", lines[2]);
    assert!(at(lines[3], "best of men<text:tab/>") < at(lines[3], "Verse_20_Margin"), "{}", lines[3]);

    // A formula in a line is not cut off, and the number of one by itself stands at the side and not in it.
    let (_, around) = read.paragraph("After the verse, where");
    assert!(near(points(&around, "line-height-at-least"), 13.0), "{around:?}");
    let from = at(c, "Numbered_20_Equation");
    assert!(c[from..].starts_with("Numbered_20_Equation\"") && c[from..from + 600].contains("<text:tab/>(1.1)"), "{c}");
    let names: Vec<String> = {
        let archive = zip::ZipArchive::new(fs::File::open(&path).unwrap()).unwrap();
        archive
            .file_names()
            .filter(|n| n.starts_with("Formula-") && n.ends_with("content.xml"))
            .map(str::to_owned)
            .collect()
    };
    assert_eq!(names.len(), 2);
    assert!(names.iter().all(|name| !unzip(&path, name).contains("(1.1)")));

    // Lists: the items of a list within a list as those of the one around it, and a box in place of a dot.
    assert!(c.contains("text:style-name=\"List_20_Tick\""), "{c}");
    assert!(c.contains("\u{2610}<text:tab/>to do") && c.contains("\u{2611}<text:tab/>done"), "{c}");
    assert!(read.styles.contains("text:bullet-char=\"–\""), "{}", read.styles);

    // What is said of a picture is as wide as it, or as it can be read in.
    let (_, caption) = read.paragraph("The shield of Achilles, as");
    let f = whole(&s, "textbook").form();
    let wide = (f.page.text_width() * 0.4).max(12.0 * f.figures.caption.size);
    assert!(near(points(&caption, "margin-left") * 2.0, f.page.text_width() - wide), "{caption:?}");
    assert!(c.contains("<text:span text:style-name=\"Figure_20_Label\">"), "{c}");
    let picture = format!("svg:width=\"{}pt\"", (f.page.text_width() * 40.0).round() / 100.0);
    assert!(c.contains(&picture), "{picture} in {c}");
    assert_eq!(read.style("text", "Figure_20_Label")["color"], f.figures.label.colour);

    // After a name, a formula and a picture the text begins anew, and not after a quotation or a list.
    let first = |words: &str| points(&read.paragraph(words).1, "text-indent");
    assert_eq!(first("shows. "), 0.0);
    assert_eq!(first("What comes after a quotation goes on."), f.text.set.first);
    assert_eq!(first("After the lists."), f.text.set.first);
    // Who said it stands right under it.
    assert_eq!(points(&read.paragraph("Homer").1, "margin-top"), 0.0);
}

#[test]
fn a_page_is_begun_by_what_begins_it_in_writer() {
    use crate::document::BreakKind;
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.key = "writer-breaks".into();
    let blocks = &mut r.document.sections[1].blocks;
    blocks.push(para(vec![text("At the foot of a column.")]));
    blocks.push(Block::Break { what: BreakKind::Column });
    blocks.push(Block::Break { what: BreakKind::Page });
    blocks.push(para(vec![text("At the top of a page.")]));
    blocks.push(Block::Break { what: BreakKind::Column });
    blocks.push(Block::Table(poems("t")));
    blocks.push(Block::Break { what: BreakKind::Page });
    let read = Read::of(&made(&s, &r));
    let top = read.paragraph("At the top of a page.").1;
    assert_eq!(top.get("break-before").map(String::as_str), Some("page"), "{}", read.content);
    assert!(!read.paragraph("At the foot of a column.").1.contains_key("break-before"));
    // A table begins one itself.
    let from = at(&read.content, "<table:table ");
    let name = read.content[from..].split("table:style-name=\"").nth(1).unwrap().split('"').next().unwrap();
    assert_eq!(read.style("table", name)["break-before"], "column");
    // And so does the name of what comes after it, and no paragraph stands for any of them.
    let pages = read.pages();
    assert_eq!(pages.matches("<!--page-->").count(), 2, "{pages}");
    assert!(!pages.contains("_20_Break"), "{pages}");
}

#[test]
fn the_notes_and_the_tables_of_writer_are_as_the_design_says() {
    let Some(s) = setup() else { return };
    let r = rest(&s);
    let read = Read::of(&made(&s, &r));
    let c = &read.content;
    // Notes at the end, and one at the foot, which is lettered and a note to Writer.
    assert_eq!(c.matches("<text:note ").count(), 1, "{c}");
    assert_eq!(read.paragraph("At the foot.").0, "Footnote");
    assert_eq!(read.paragraph("At the end.").0, "Endnotes");
    let notes = read.styles.split("<text:notes-configuration").find(|n| n.contains("\"footnote\"")).unwrap();
    assert!(notes.contains("style:num-format=\"a\""), "{notes}");

    // Every line of a table once, and the grounds of its head and of every other row.
    let tree = roxmltree::Document::parse(c).unwrap();
    let table = tree.descendants().find(|n| n.tag_name().name() == "table" && c[n.range()].contains("twice")).unwrap();
    let cells: Vec<BTreeMap<String, String>> = table
        .descendants()
        .filter(|n| n.tag_name().name() == "table-cell")
        .map(|n| read.style("table-cell", n.attributes().find(|a| a.name() == "style-name").unwrap().value()))
        .collect();
    let has = |n: usize, side: &str| cells[n][&format!("border-{side}")] != "none";
    assert!(has(0, "top") && !has(2, "top"), "{cells:?}");
    assert!(has(0, "left") && !has(1, "left") && has(0, "right") && has(1, "right"));
    assert!(has(0, "bottom") && has(2, "bottom") && has(8, "bottom"));
    let ground = |n: usize| cells[n].get("background-color").cloned().unwrap_or_default();
    assert_eq!([ground(0), ground(2), ground(4), ground(6)], ["#e8f0f2", "", "#f6f6f0", ""]);
    // Between two paragraphs of a cell, and not under the last.
    let room = r.form().ruled.cell.between.unwrap();
    assert!(room > 0.0 && near(points(&read.paragraph("twice").1, "margin-top"), room));

    // Every line of a page is counted, but not the names.
    assert!(read.styles.contains("text:number-lines=\"true\""), "{}", read.styles);
    assert_eq!(read.style("paragraph", "Heading_20_2")["number-lines"], "false");
    assert!(!read.style("paragraph", "Text_20_body").contains_key("number-lines"));

    // A contents of what is under a chapter: its entries are as those of the other, with the page of each.
    let from = at(c, "#gk-made-1\"");
    let line = &c[c[..from].rfind("<text:p ").unwrap()..];
    let line = &line[..line.find("</text:p>").unwrap()];
    assert!(line.contains("\"Contents_20_2\"") && line.contains("<text:bookmark-ref"), "{line}");
    assert!(!line.contains("reference-format"), "{line}");
    let (style, title) = read.paragraph("What is in it");
    assert_eq!(title["default-outline-level"], "", "{style}");
    assert!(title["display-name"].ends_with(" Not Listed"), "{title:?}");
}

#[test]
fn kinds_and_words_in_writer() {
    let Some(s) = setup() else { return };
    let mut r = with_kinds("nb");
    r.key = "writer-kinds".into();
    r.says(json!({"styles": {
        "epigraph": {"italic": true, "font": "EB Garamond", "colour": "#203040"},
        "foreign": {"italic": true, "colour": "#a02020"},
        "quote": {"size": 9, "lineSpacing": 12}
    }}));
    r.document.sections.last_mut().unwrap().blocks.push(kind(
        "epigraph",
        vec![text("Slanted, and "), marked("not so", &["em"]), text(", and "), marked("this", &["em", "strong"])],
    ));
    let read = Read::of(&made(&s, &r));
    let letter = read.paragraph("Dear friend").1;
    assert_eq!((letter["name"].as_str(), letter["font-style"].as_str()), ("Letter", "italic"));
    let epigraph = read.paragraph("Slanted, and").1;
    assert_eq!((epigraph["font-name"].as_str(), epigraph["color"].as_str()), ("EB Garamond", "#203040"));
    let fonts = &read.styles[..at(&read.styles, "<office:styles>")];
    assert!(fonts.contains("style:name=\"EB Garamond\""), "a font is told of before it is used: {fonts}");
    assert_eq!((points(&epigraph, "font-size"), points(&epigraph, "line-height")), (9.0, 12.0));
    // What is stressed in slanted text stands upright.
    assert!(read.content.contains("<text:span text:style-name=\"Upright_20_Emphasis\">not so<"), "{}", read.content);
    let from = read.content[..at(&read.content, ">this<")].rfind("text:style-name=\"").unwrap() + 17;
    let name = read.content[from..].split('"').next().unwrap();
    let said = read.style("text", name);
    assert_eq!((said["font-style"].as_str(), said["font-weight"].as_str()), ("normal", "bold"));
    let foreign = read.style("text", "Foreign");
    assert_eq!(foreign["color"], "#a02020");
    assert!(!foreign.contains_key("font-size"), "only what is other than the text: {foreign:?}");
    let speaker = read.style("text", "Speaker_20_Char");
    assert!(speaker["font-variant"] == "small-caps" && !speaker.contains_key("text-transform"), "{speaker:?}");
    // The language of the document, with its land, by which Writer divides words.
    let said = read.style("paragraph", "Text_20_body");
    assert_eq!((said["language"].as_str(), said["country"].as_str()), ("nb", "NO"));
    assert!(!read.content.contains("Zzdraftzz"));
}

#[test]
fn a_file_of_writer_says_of_itself_what_the_writer_said_and_nothing_of_the_computer() {
    let Some(s) = setup() else { return };
    let mut r = whole(&s, "article");
    r.document.identifiers.insert("doi".into(), "10.1000/1".into());
    let path = made(&s, &r);
    let meta = unzip(&path, "meta.xml");
    roxmltree::Document::parse(&meta).unwrap();
    assert!(meta.contains("<dc:title>Wrath and the hero</dc:title>"), "{meta}");
    assert!(meta.contains("<meta:initial-creator>A. Scholar</meta:initial-creator>"), "{meta}");
    assert!(meta.contains("<dc:creator>A. Scholar</dc:creator>"), "{meta}");
    assert!(meta.contains("meta:name=\"editor\"") && meta.contains("10.1000/1"), "{meta}");
    for told in ["csl", "bibliography", "gk-"] {
        assert!(!meta.contains(&format!("meta:name=\"{told}")), "{told}: {meta}");
    }
    let archive = zip::ZipArchive::new(fs::File::open(&path).unwrap()).unwrap();
    let names: Vec<String> = archive.file_names().filter(|n| n.ends_with(".xml")).map(str::to_owned).collect();
    let here = env!("CARGO_MANIFEST_DIR");
    let of_the_work = s.work.display().to_string();
    for name in names {
        let text = unzip(&path, &name);
        assert!(!text.contains(here) && !text.contains(&of_the_work), "{name} says where it was made: {text}");
    }
}
