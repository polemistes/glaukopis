//! Word.

use roxmltree::{Document as Tree, Node};

use super::*;
use crate::document::fixtures::{cite, kind, lines, mark, marked, text};
use crate::document::{Numbering, Placed, Side};
use crate::templates::Templates;

/// The design of a type that comes with the program.
fn of_type(s: &Setup, id: &str) -> Value {
    Templates::new(&s.resources).design_of(id)
}

/// A document for Word, made and opened: the file, and what is in it.
struct Made {
    path: PathBuf,
    document: String,
    styles: String,
}

fn made(s: &Setup, r: &Request, name: &str) -> Made {
    fs::create_dir_all(s.work.join("out")).unwrap();
    let path = s.work.join("out").join(format!("{name}.docx"));
    let done = export(&s.ctx(), r, Target::Docx, &path, &ExportOptions::default()).unwrap();
    assert!(done.warnings.is_empty(), "{name}: {:?}", done.warnings);
    let (document, styles) = (unzip(&path, "word/document.xml"), unzip(&path, "word/styles.xml"));
    assert!(!document.contains("gk:"), "a remark is left: {document}");
    // Where it is said, it is kept to be looked at.
    if let Some(to) = std::env::var_os("GLAUKOPIS_LOOK") {
        fs::copy(&path, Path::new(&to).join(format!("{name}.docx"))).unwrap();
    }
    Made { path, document, styles }
}

impl Made {
    /// What a style says, all of it.
    fn style(&self, id: &str) -> &str {
        word_style(&self.styles, id)
    }
}

fn is(node: Node, tag: &str) -> bool {
    node.has_tag_name((W, tag))
}

/// The value of an element under a node: `pPr/pStyle`.
fn val<'a>(node: Node<'a, '_>, path: &str, attribute: &str) -> Option<&'a str> {
    let found = path.split('/').try_fold(node, |node, tag| node.children().find(|n| is(*n, tag)))?;
    found.attribute((W, attribute))
}

fn words_in(node: Node) -> String {
    node.descendants().filter(|n| is(*n, "t")).filter_map(|n| n.text()).collect()
}

/// The paragraph of a text that has these words in it, the last of them: a contents has some before.
fn paragraph<'a, 'i>(tree: &'a Tree<'i>, words: &str) -> Node<'a, 'i> {
    let of = tree.descendants().filter(|n| is(*n, "p") && words_in(*n).contains(words));
    of.last().unwrap_or_else(|| panic!("“{words}” is in no paragraph"))
}

const FILLER: &str = "The wrath that the poem names in its first word is not the anger of a man who has been slighted, \
    though he has been slighted, and it does not end when the slight is mended; it is a thing with a will of its own, \
    which goes before him into the battle and is still there when he sits by his tent and will not eat. The scholars of \
    Alexandria saw this and said it in few words, and those who came after them have mostly said the same in many.";

fn filler(n: usize) -> Vec<Block> {
    (0..n).map(|_| Block::paragraph(vec![text(FILLER)])).collect()
}

fn section(level: u8, name: &str, id: &str, blocks: Vec<Block>) -> Section {
    Section {
        level,
        depth: level,
        heading: Some(vec![text(name)]),
        element: Some(id.into()),
        blocks,
        ..Section::default()
    }
}

/// Verse with every fifth line numbered, two stanzas of it, in which some lines are set in and one is long.
fn verse(side: Option<Side>) -> Vec<Block> {
    let numbered = |block: Block| match block {
        Block::Paragraph { name, content, .. } => Block::Paragraph {
            name,
            indent: 0,
            numbering: Numbering::Counted,
            every: Some(2),
            side,
            only: None,
            from: Some("1".into()),
            new: false,
            done: false,
            content,
        },
        other => other,
    };
    vec![
        numbered(kind("speaker", vec![text("Nurse")])),
        numbered(lines(
            "line",
            vec![
                (None, "If only the Argo had never flown"),
                (Some(mark().margin("the ship").done()), "through the dark Clashing Rocks to the Colchian land,"),
                (Some(mark().indent(1).done()), "nor the pine fallen,"),
                (
                    None,
                    "cut in the glens of Pelion, and put oars into the hands of the best of men, who went for the fleece of gold",
                ),
            ],
        )),
        numbered(lines(
            "line",
            vec![(None, "at Pelias' word;"), (None, "for then my mistress"), (None, "had not sailed.")],
        )),
    ]
}

/// A whole document in a design: everything that a design says something of.
fn whole(s: &Setup, of: &str) -> Request {
    let mut r = with_figures(s);
    r.key = format!("whole-{of}");
    r.design = Some(of_type(s, of));
    let figures = std::mem::take(&mut r.document.sections[1].blocks);
    // The photograph that is not there is said to be missing.
    let figures: Vec<Block> =
        figures.into_iter().filter(|b| !matches!(b, Block::Figure { name, .. } if name == "lost.jpg")).collect();
    r.document.subtitle = Some("On the first word of the Iliad".into());
    r.document.date = Some("December 2026".into());
    r.document.contributors[0].affiliation = Some("University of Oslo".into());
    let note = |words: &str| Inline::Footnote { content: vec![text(words)], place: None };
    let mut first = filler(1);
    first.push(Block::paragraph(vec![
        text("A "),
        marked("stressed", &["em"]),
        text(" and a "),
        marked("strong", &["strong"]),
        text(" word, one in "),
        marked("small capitals", &["smallcaps"]),
        text(", a foreign "),
        Inline::Text { text: "mênis".into(), marks: [("kind".to_owned(), json!({"name": "foreign"}))].into() },
        text(", some "),
        marked("code", &["code"]),
        text(", a formula "),
        Inline::Math { tex: "\\frac{x_i}{2} \\leq \\alpha".into() },
        text(" and a note"),
        note("The first of the notes, with enough words in it that it must go on to another line of the page where it stands at the foot."),
        text(". More of it, "),
        Inline::CrossRef { target: "table-poems".into(), form: Default::default() },
        text(", and so on, as before. The scholars of Alexandria saw this and said it in few words"),
        note("And a second."),
        text("."),
    ]));
    first.push(kind("quote", vec![text("Sing, goddess, the wrath of Achilles son of Peleus, the ruinous wrath that brought on the Achaeans woes past counting, and hurled down to Hades many strong souls of heroes.")]));
    first.push(kind("quote", vec![text("And gave their bodies to be a prey to dogs and all the birds.")]));
    first.extend(filler(1));
    for (n, words) in [
        (0, "An item of a list"),
        (0, "Another, that is so long that it has to go on to a second line of the page, further in than its sign"),
        (1, "One within it"),
    ] {
        first.push(kind("item", vec![text(words)]).indented(n));
    }
    for (n, words) in [(0, "The first in a count"), (1, "Within the first"), (0, "The second")] {
        first.push(kind("numbered", vec![text(words)]).indented(n));
    }
    first.push(kind("todo", vec![text("Still to do")]));
    first.push(kind("todo", vec![text("Done")]).ticked(true));
    first.extend(filler(3));
    let mut second = verse(None);
    second.extend(filler(1));
    second.push(Block::of_kind("code", vec![text("let x = 1;"), Inline::Break, text("let y = 2;")]));
    second.push(kind("break", vec![]));
    second.extend(filler(2));
    let mut third = vec![Block::Table(poems("table-poems", "The poems and their lines"))];
    third.extend(filler(1));
    third.extend(figures);
    third.extend(filler(2));
    let named = |name: &str| name.to_owned();
    r.document.sections = vec![
        section(1, "The wrath", "one", first),
        section(2, "In the first book", "one-a", filler(3)),
        section(3, "And its scholia", "one-b", filler(1)),
        section(2, "In verse", "one-c", second),
        section(1, "The return of the hero", "two", third),
        section(2, "At home", "two-a", filler(4)),
        section(1, "The end", "three", filler(2)),
    ];
    let made = |kind: &str, name: &str| Part {
        kind: kind.into(),
        element: Some(format!("p-{kind}")),
        title: if name.is_empty() { Vec::new() } else { vec![text(name)] },
        ..Part::default()
    };
    r.document.parts = vec![
        made("title-page", ""),
        part("dedication", "Dedication", "p-ded", "For the goddess."),
        part("abstract", "Abstract", "p-abs", FILLER),
        made("keywords", ""),
        made("contents", "Contents"),
        made("list-of-figures", "Figures"),
        made("list-of-tables", "Tables"),
        part("appendix", "The scholia", "p-app", FILLER),
        made("bibliography", &named("Works cited")),
    ];
    r.document.parts[7].sections.push(section(1, "Of the first book", "app-a", filler(2)));
    let front = if matches!(of, "novel" | "textbook") { vec![0, 1, 4, 5, 6] } else { vec![0, 2, 3, 4] };
    r.document.order = Some(
        front.into_iter().map(Placed::Part).chain([Placed::Sections(0, 7), Placed::Part(7), Placed::Part(8)]).collect(),
    );
    if let Some(Block::Paragraph { content, .. }) = r.document.sections[6].blocks.first_mut() {
        content.push(text(" "));
        content.push(cite("r1", Some("73")));
    }
    r
}

#[test]
fn every_type_makes_a_whole_document_for_word() {
    let Some(s) = setup() else { return };
    for of in ["novel", "textbook", "article", "plain", "manuscript"] {
        let r = whole(&s, of);
        let f = r.form();
        let m = made(&s, &r, &format!("whole-{of}"));
        let tree = Tree::parse(&m.document).unwrap();
        // Every style that is used is there.
        let parts: Vec<String> = {
            let archive = zip::ZipArchive::new(fs::File::open(&m.path).unwrap()).unwrap();
            archive.file_names().filter(|n| n.ends_with(".xml")).map(str::to_owned).collect()
        };
        for part in &parts {
            let text = unzip(&m.path, part);
            let part_tree = Tree::parse(&text).unwrap_or_else(|e| panic!("{of}, {part}: {e}"));
            for n in part_tree.descendants().filter(|n| ["pStyle", "rStyle", "tblStyle"].iter().any(|tag| is(*n, tag)))
            {
                let id = n.attribute((W, "val")).unwrap();
                assert!(m.styles.contains(&format!("w:styleId=\"{id}\"")), "{of}, {part}: no style {id}");
            }
        }
        // The text as the design has it, to the twentieth of a point.
        let line = format!("w:line=\"{}\"", (f.text.set.line * 20.0).round());
        assert!(m.style("BodyText").contains(&line), "{of}: {}", m.style("BodyText"));
        // Every section has the page of the design.
        let sections: Vec<Node> = tree.descendants().filter(|n| is(*n, "sectPr")).collect();
        for section in &sections {
            let inner = val(*section, "pgMar", "left").unwrap().parse::<f64>().unwrap() / 20.0;
            let width = val(*section, "pgSz", "w").unwrap().parse::<f64>().unwrap() / 20.0;
            assert!((inner - f.page.inner).abs() < 0.05 && (width - f.page.width).abs() < 0.05, "{of}");
        }
        assert_eq!(unzip(&m.path, "word/settings.xml").contains("<w:mirrorMargins"), f.page.facing, "{of}");
    }
}
