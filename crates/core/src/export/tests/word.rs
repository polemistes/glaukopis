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

/// With the attributes of every tag in the order of their names: one Pandoc writes them so, and another as it made them.
fn ordered(xml: &str) -> String {
    let tag = |tag: &str| {
        let (inner, end) = tag.strip_suffix('/').map_or((tag, ""), |inner| (inner, "/"));
        let space = if inner.ends_with(' ') { " " } else { "" };
        let Some((name, rest)) = inner.trim_end().split_once(' ') else { return tag.to_owned() };
        // An attribute ends where its second quotation mark does.
        let mut all: Vec<String> = rest.split('"').collect::<Vec<_>>().chunks(2).map(|one| one.join("\"")).collect();
        all.retain(|one| !one.trim().is_empty());
        all.sort_by(|a, b| a.trim().cmp(b.trim()));
        let all: Vec<String> = all.iter().map(|one| format!("{}\"", one.trim())).collect();
        format!("{name} {}{space}{end}", all.join(" "))
    };
    let mut out = String::new();
    let mut rest = xml;
    while let Some((before, after)) = rest.split_once('<') {
        let (inside, left) = after.split_once('>').unwrap_or((after, ""));
        out.push_str(before);
        let as_it_is = inside.starts_with(['?', '!', '/']) || !inside.contains('"');
        out.push_str(&format!("<{}>", if as_it_is { inside.to_owned() } else { tag(inside) }));
        rest = left;
    }
    out + rest
}

fn made(s: &Setup, r: &Request, name: &str) -> Made {
    fs::create_dir_all(s.work.join("out")).unwrap();
    let path = s.work.join("out").join(format!("{name}.docx"));
    let done = export(&s.ctx(), r, Target::Docx, &path, &ExportOptions::default()).unwrap();
    assert!(done.warnings.is_empty(), "{name}: {:?}", done.warnings);
    let read = |name: &str| ordered(&unzip(&path, name));
    let (document, styles) = (read("word/document.xml"), read("word/styles.xml"));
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
    let mut of = tree.descendants().filter(|n| is(*n, "p") && words_in(*n).contains(words));
    of.next_back().unwrap_or_else(|| panic!("“{words}” is in no paragraph"))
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
    // All images are figures and all tables tables, as the writer may say of them all.
    r.says(json!({"labels": {"figure": "figure", "table": "table"}}));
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
        as_: kind.into(),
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
    as_chapters(&mut r);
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

/// Every type that comes with the program, and every part of the file of each that is XML.
#[test]
fn every_type_that_comes_with_the_application_makes_a_document_for_word() {
    let Some(s) = setup() else { return };
    let templates = Templates::new(&s.resources);
    for t in templates.all() {
        let mut r = with_kinds("en");
        r.key = format!("type-{}", t.id);
        r.design = Some(templates.design_of(&t.id));
        let m = made(&s, &r, &format!("type-{}", t.id));
        for part in ["word/document.xml", "word/styles.xml", "word/settings.xml", "word/numbering.xml"] {
            Tree::parse(&unzip(&m.path, part)).unwrap_or_else(|e| panic!("{}, {part}: {e}", t.id));
        }
    }
}

#[test]
fn the_lines_are_as_far_apart_as_the_design_says_and_higher_where_something_higher_is_in_one() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    // Some text with room for its letters, and a quotation set too close for them.
    r.says(json!({"styles": {"text": {"size": 11, "lineSpacing": 14.5}, "quote": {"size": 11, "lineSpacing": 12}}}));
    let formula = Inline::Math { tex: "\\frac{a}{b}".into() };
    r.document.sections[1].blocks.push(kind("quote", vec![text("As high as "), formula.clone()]));
    r.document.sections[1].blocks.push(Block::paragraph(vec![text("And so here: "), formula]));
    let m = made(&s, &r, "lines");
    assert!(m.styles.contains("w:line=\"290\" w:lineRule=\"atLeast\""), "{}", m.styles);
    assert!(m.style("BlockText").contains("w:line=\"240\" w:lineRule=\"exact\""), "{}", m.style("BlockText"));
    let tree = Tree::parse(&m.document).unwrap();
    // Where the lines are fixed, the paragraph with the formula says that its own are not.
    let line = |words: &str| val(paragraph(&tree, words), "pPr/spacing", "lineRule").map(str::to_owned);
    assert_eq!(line("As high as").as_deref(), Some("atLeast"));
    assert_eq!(val(paragraph(&tree, "As high as"), "pPr/spacing", "line"), Some("240"));
    assert_eq!((line("Sing, goddess"), line("And so here")), (None, None));
}

#[test]
fn the_names_have_the_styles_and_the_numbers_of_the_design() {
    let Some(s) = setup() else { return };
    let m = made(&s, &whole(&s, "textbook"), "names");
    let tree = Tree::parse(&m.document).unwrap();
    let style = |words: &str| val(paragraph(&tree, words), "pPr/pStyle", "val").unwrap_or("").to_owned();
    // A chapter is the second of the levels of a textbook, under the part, and a section the third.
    assert_eq!(style("The return of the hero"), "Heading2");
    assert_eq!(style("At home"), "Heading3");
    // The appendix, and what has no number, are in styles of their own, which stand on that of their level.
    assert_eq!(style("The scholia"), "HeadingAppendix2");
    assert_eq!(style("Works cited"), "HeadingBibliography2");
    let appendix = m.style("HeadingAppendix2");
    assert!(appendix.contains("<w:basedOn w:val=\"Heading2\"") && appendix.contains("<w:outlineLvl w:val=\"1\""));
    let heading = m.style("Heading2");
    assert!(heading.contains("<w:sz w:val=\"48\"") && heading.contains("<w:color w:val=\"1D5C7C\""), "{heading}");
    assert!(heading.contains("w:line=\"580\"") && heading.contains("w:after=\"720\""), "{heading}");
    assert!(heading.contains("<w:keepNext") && heading.contains("<w:b "), "{heading}");
    // The number is in the text of the name, and stands from it by a space as wide as the design has it.
    assert_eq!(words_in(paragraph(&tree, "The return of the hero")), "2\u{2002}The return of the hero");
    assert_eq!(words_in(paragraph(&tree, "The scholia")), "A\u{2002}The scholia");
    // No name is left without a style of its own.
    let mut r = whole(&s, "plain");
    r.says(json!({"styles": {
        "heading-2": {"numbered": true, "sign": "1.1"},
        "heading-2-sign": {"weight": 400, "colour": "#808080"}
    }}));
    let m = made(&s, &r, "numbers");
    let number = m.style("Heading2Number");
    // On and on again is off, to Word.
    assert!(number.contains("<w:b />") && number.contains("<w:color w:val=\"808080\""), "{number}");
    let tree = Tree::parse(&m.document).unwrap();
    let run = paragraph(&tree, "At home").descendants().find(|n| is(*n, "rStyle")).unwrap();
    assert_eq!(run.attribute((W, "val")), Some("Heading2Number"));
}

/// The kinds of place that each section of a document refers to, `default=header1`, and how it begins.
fn sections_of(m: &Made) -> Vec<(String, Vec<String>, bool)> {
    let tree = Tree::parse(&m.document).unwrap();
    let of = tree.descendants().filter(|n| is(*n, "sectPr"));
    of.map(|n| {
        let part = |c: Node| {
            let id = c.attribute((R, "id")).unwrap().trim_start_matches("rIdGk").to_owned();
            format!("{}={id}", c.attribute((W, "type")).unwrap())
        };
        let parts = n.children().filter(|c| c.tag_name().name().ends_with("Reference")).map(part).collect();
        let first = n.children().any(|c| is(c, "titlePg"));
        (val(n, "type", "val").unwrap_or("").to_owned(), parts, first)
    })
    .collect()
}

#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn the_pages_have_the_heads_and_the_feet_of_the_design() {
    let Some(s) = setup() else { return };
    let m = made(&s, &whole(&s, "textbook"), "heads");
    let part = |name: &str| unzip(&m.path, &format!("word/{name}.xml"));
    let sections = sections_of(&m);
    let of = |n: usize, which: &str| {
        // Where a section says nothing, that before it goes on.
        let said = |(_, parts, _): &(String, Vec<String>, bool)| {
            parts.iter().find_map(|p| p.strip_prefix(&format!("{which}=header")).map(|id| format!("header{id}")))
        };
        part(&sections[..=n].iter().rev().find_map(said).unwrap())
    };
    let says = |head: &str, field: &str| head.contains(&format!("> {field} <"));
    // The title has nothing at its head; the page of the dedication its number alone.
    assert!(!of(0, "first").contains("instrText") && sections[0].2);
    assert_eq!(sections[1].0, "nextPage");
    assert!(says(&of(1, "first"), "PAGE") && !of(1, "first").contains("STYLEREF") && sections[1].2);
    // A page of the text at the right has the section, one at the left the chapter, and an opener its number alone:
    // the section is the third of the levels of a textbook, the chapter the second.
    let chapter = 5;
    assert!(says(&of(chapter, "default"), "STYLEREF 3") && says(&of(chapter, "default"), "PAGE"));
    assert!(says(&of(chapter, "even"), "STYLEREF 2"), "{}", of(chapter, "even"));
    assert!(says(&of(chapter, "first"), "PAGE") && !of(chapter, "first").contains("STYLEREF") && sections[chapter].2);
    // The appendix is found by the name of its style.
    let last = sections.len() - 2;
    assert!(says(&of(last, "even"), "STYLEREF &quot;Heading Appendix 2&quot;"), "{}", of(last, "even"));
    let settings = unzip(&m.path, "word/settings.xml");
    assert!(settings.contains("<w:evenAndOddHeaders") && settings.contains("<w:autoHyphenation"), "{settings}");
    // No mark of ours is left, and no paragraph that holds nothing but a break.
    assert!(!m.document.contains("gk=") && !m.document.contains("w:type=\"page\""), "{}", m.document);

    // A chapter that begins at the right does so, and roman numbers are roman.
    let mut r = whole(&s, "novel");
    r.says(
        json!({"uses": {"chapter": {"page": "opening", "then": ["text"], "begins": "right"}}, "numbering": {"all": {"written": "i"}}}),
    );
    let m = made(&s, &r, "right");
    assert!(sections_of(&m).iter().filter(|(begins, ..)| begins == "oddPage").count() >= 3, "{:?}", sections_of(&m));
    assert!(m.document.contains("<w:pgNumType w:fmt=\"lowerRoman\""));
}

#[test]
fn a_new_page_is_begun_by_what_stands_first_on_it() {
    use crate::document::BreakKind;
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.sections[1]
        .blocks
        .extend([Block::Break { what: BreakKind::Page }, Block::paragraph(vec![text("At the top of a page.")])]);
    r.document.sections.push(section(1, "A chapter", "two", filler(1)));
    r.says(json!({"uses": {"level-1": {"page": "text"}}, "styles": {"heading-1": {"before": 40}}}));
    let m = made(&s, &r, "breaks");
    let tree = Tree::parse(&m.document).unwrap();
    let begins = |words: &str| val_of(paragraph(&tree, words), "pageBreakBefore");
    assert!(begins("At the top of a page."));
    // A name with room over it begins a section, as Word leaves the room out where the paragraph begins the page.
    assert!(!begins("A chapter"));
    assert!(val_of(paragraph(&tree, "At the top of a page."), "sectPr"));
}

/// Where the pages are numbered otherwise from where the levels begin, those before are sections numbered as from the
/// first, and the text begins a section at the right whose pages are numbered from 1 as said; those after it go on.
#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn the_pages_before_the_text_are_numbered_by_themselves_in_word() {
    let Some(s) = setup() else { return };
    let r = whole(&s, "textbook");
    assert_eq!(r.form().page.numbers.numbers, crate::export::form::Numbers::RomanLower);
    let m = made(&s, &r, "front");
    let tree = Tree::parse(&m.document).unwrap();
    let named = |n: &Node| {
        is(*n, "p")
            && words_in(*n).ends_with("The wrath")
            && val(*n, "pPr/pStyle", "val").is_some_and(|style| style.starts_with("Heading"))
    };
    let text = tree.descendants().find(named).expect("the name the text begins with");
    let (before, after): (Vec<Node>, Vec<Node>) =
        tree.descendants().filter(|n| is(*n, "sectPr")).partition(|n| n.range().start < text.range().start);
    assert!(before.len() >= 2, "the title page and the dedication have pages of their own: {}", m.document);
    assert!(before.iter().all(|n| numbered(n) == (Some("lowerRoman"), None)), "{}", m.document);
    // The text begins with a chapter, which begins on the next page as a chapter of a textbook does.
    assert_eq!((val(after[0], "type", "val"), numbered(&after[0])), (Some("nextPage"), (None, Some("1"))));
    assert!(after[1..].iter().all(|n| numbered(n) == (None, None)), "{}", m.document);

    // Where pages do not face each other, the text begins on the next page, in the form said.
    let mut r = whole(&s, "textbook");
    r.says(json!({"single": true, "numbering": {"levels": {"written": "I"}}}));
    let m = made(&s, &r, "front-single");
    let tree = Tree::parse(&m.document).unwrap();
    let text = tree.descendants().find(named).expect("the name the text begins with");
    let after: Vec<Node> =
        tree.descendants().filter(|n| is(*n, "sectPr") && n.range().start > text.range().start).collect();
    assert_eq!(
        (val(after[0], "type", "val"), numbered(&after[0])),
        (Some("nextPage"), (Some("upperRoman"), Some("1")))
    );
    assert!(after[1..].iter().all(|n| numbered(n) == (Some("upperRoman"), None)), "{}", m.document);

    // A document whose design says nothing of it has none.
    let m = made(&s, &whole(&s, "novel"), "no-front");
    assert!(!m.document.contains("w:start="), "{}", m.document);
}

/// How a section numbers its pages, and from what, where it says so.
fn numbered<'a>(n: &Node<'a, '_>) -> (Option<&'a str>, Option<&'a str>) {
    (val(*n, "pgNumType", "fmt"), val(*n, "pgNumType", "start"))
}

/// Something is said of a paragraph, whatever it is.
fn val_of(p: Node, tag: &str) -> bool {
    p.children().find(|n| is(*n, "pPr")).is_some_and(|of| of.children().any(|n| is(n, tag)))
}

#[test]
fn the_contents_stand_where_the_template_puts_them_with_what_is_in_them() {
    let Some(s) = setup() else { return };
    // An article: the title page, the abstract and the keywords, then the contents, then the text.
    let m = made(&s, &with_parts(), "contents");
    let x = &m.document;
    let contents = at(x, "TOC \\o");
    assert!(at(x, "w:val=\"Title\"") < contents && at(x, "What the wrath of Achilles is.") < contents, "{x}");
    assert!(contents < at(x, "Before the first section."), "{x}");
    let tree = Tree::parse(x).unwrap();
    let entries: Vec<(String, String)> = tree
        .descendants()
        .filter(|n| is(*n, "p"))
        .filter_map(|p| Some((val(p, "pPr/pStyle", "val")?.to_owned(), words_in(p))))
        .filter(|(style, _)| style.starts_with("TOC"))
        .collect();
    let names: Vec<&str> = entries.iter().map(|(_, words)| words.as_str()).collect();
    // As many abstracts as there are. The room after the number of an appendix is that of its own style.
    let all =
        ["Abstract", "Abstract again", "The word mênis", "A\u{2003}The scholia", "Acknowledgements", "Bibliography"];
    assert_eq!(names, all);
    // Each leads to its name, and Word fills the list anew when the file is opened.
    assert!(x.contains("w:dirty=\"true\""));
    for link in tree.descendants().filter(|n| is(*n, "hyperlink")) {
        let to = link.attribute((W, "anchor")).unwrap();
        assert_eq!(x.matches(&format!("w:name=\"{to}\"")).count(), 1, "{to}");
    }
    // The name over it is the document's own, once, and in no list.
    assert_eq!(val(paragraph(&tree, "Contents"), "pPr/pStyle", "val"), Some("HeadingContents"));
    assert!(m.style("HeadingContents").contains("<w:outlineLvl w:val=\"9\""));
    assert!(!x.contains("Table of Contents</w:t>"), "{x}");
    // The number of a page stands at the right side of the text, after dots where the design has them.
    let wide = format!("w:pos=\"{}\"", (with_parts().form().page.text_width() * 20.0).round());
    assert!(m.style("TOC1").contains(&wide) && !m.style("TOC1").contains("leader"), "{}", m.style("TOC1"));
    assert!(m.style("TOC2").contains("w:leader=\"dot\""), "{}", m.style("TOC2"));

    // The figures and the tables are found by the field of their label, whichever side they stand at.
    let mut r = whole(&s, "textbook");
    r.says(json!({"styles": {"figure": {"align": "start"}}}));
    let m = made(&s, &r, "figures");
    assert!(m.document.contains("TOC \\h \\z \\c &quot;Figure&quot;"), "{}", m.document);
    let tree = Tree::parse(&m.document).unwrap();
    assert_eq!(val(paragraph(&tree, "A vase"), "pPr/pStyle", "val"), Some("FigureCaption"));
    assert_eq!(m.document.matches("w:val=\"TableofFigures\"").count(), 3, "two figures and a table");
}

#[test]
fn documents_for_word() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.says(json!({
        "single": true,
        "pages": {"text": {"width": 612, "height": 792, "top": 72, "foot": 60, "inner": 80, "outer": 70, "boxes": {
            "number": null, "head": {"carries": {"words": "{title}, {page}"}, "top": -30, "style": {"align": "end"}}
        }}}
    }));
    r.document.contributors.push(Contributor { role: Role::Editor, name: "C. One".into(), ..Default::default() });
    let m = made(&s, &r, "wrath");
    assert!(m.document.contains("Nagy 1979, 73"));
    let tree = Tree::parse(&m.document).unwrap();
    let section = tree.descendants().find(|n| is(*n, "sectPr")).unwrap();
    let page = |tag: &str, of: &[&str]| of.iter().map(|a| val(section, tag, a).unwrap().to_owned()).collect::<Vec<_>>();
    assert_eq!(page("pgSz", &["w", "h"]), ["12240", "15840"]);
    assert_eq!(page("pgMar", &["top", "right", "bottom", "left"]), ["1440", "1400", "1200", "1600"]);
    let head = unzip(&m.path, "word/header1.xml");
    assert!(
        head.contains("Wrath and the hero, ") && head.contains(" PAGE ") && head.contains("w:val=\"right\""),
        "{head}"
    );
    // The title page, where the template puts it, once; the works in their style.
    assert_eq!(m.document.matches("w:pStyle w:val=\"Title\"").count(), 1, "{}", m.document);
    assert!(at(&m.document, "w:val=\"Title\"") < at(&m.document, "Before the first section."));
    assert!(m.document.contains("w:pStyle w:val=\"Bibliography\""));
    // And the title and the author in the file's properties, which Pandoc was not given them for.
    let core = unzip(&m.path, "docProps/core.xml");
    assert!(core.contains("<dc:title>Wrath and the hero</dc:title>"), "{core}");
    assert!(core.contains("<dc:creator>A. Scholar</dc:creator>"), "{core}");
    // What was said to Pandoc alone is in no property: the path of the style names who uses this computer.
    let custom = unzip(&m.path, "docProps/custom.xml");
    assert!(custom.contains("C. One") && !custom.contains("csl") && !custom.contains("gk-"), "{custom}");
}

#[test]
fn kinds_of_passage_and_of_words_in_word() {
    let Some(s) = setup() else { return };
    let mut r = with_kinds("nb");
    r.says(json!({"styles": {"em": {"italic": false, "underline": true}, "epigraph": {"ground": "#eeeeee", "inset": 6,
        "border": "#336699", "borderWidth": 1, "borderSides": "start"}, "k1": {"italic": true}}}));
    let m = made(&s, &r, "kinds");
    let (document, styles) = (&m.document, &m.styles);
    // Every kind of paragraph is a style that is defined, the writer's own among them.
    for style in ["Epigraph", "Attribution", "Letter", "SourceCode", "SectionBreak"] {
        assert!(document.contains(&format!("<w:pStyle w:val=\"{style}\"")), "{style} is not used: {document}");
        assert!(styles.contains(&format!("w:styleId=\"{style}\"")), "{style} is not defined");
    }
    let letter = m.style("Letter");
    assert!(
        letter.contains("<w:i />") && !m.style("Epigraph").contains("<w:i />"),
        "as an epigraph, in italics: {letter}"
    );
    // A line at its start, and its ground out to its edge; the text as far in as the inset has it.
    let epigraph = m.style("Epigraph");
    assert!(epigraph.contains("w:fill=\"EEEEEE\"") && epigraph.contains("w:left=\"2120\""), "{epigraph}");
    assert!(epigraph.contains("<w:left w:color=\"336699\" w:space=\"6\" w:sz=\"8\""), "{epigraph}");
    // A foreign word carries its language; a word mentioned stands in the marks of the document's.
    assert!(
        document.contains("<w:lang w:val=\"el\"") && document.contains("<w:rStyle w:val=\"Foreign\""),
        "{document}"
    );
    assert!(m.style("Foreign").contains("<w:i />"));
    assert!(document.contains("«wrath»"), "{document}");
    // A passage in a language of its own carries it, and has no look of its own.
    for tag in ["de", "grc", "la"] {
        assert!(document.contains(&format!("<w:lang w:val=\"{tag}\"")), "{tag}: {document}");
    }
    let run = |word: &str| {
        let at = document.find(word).unwrap_or_else(|| panic!("no {word}"));
        &document[document[..at].rfind("<w:r>").unwrap()..at]
    };
    assert!(run("Weltschmerz").contains("w:val=\"de\"") && !run("Weltschmerz").contains("<w:i"), "{document}");
    assert!(run("ἄειδε").contains("w:val=\"grc\"") && !run("ἄειδε").contains("w:val=\"el\""), "{document}");
    // Underlined by the mark, and by the design, which sets what is stressed so: here and in the sample's heading.
    assert_eq!(document.matches("<w:u ").count(), 3, "{document}");
    assert!(document.contains("let x = 1;") && document.contains("let y = 2;"), "{document}");
    assert!(document.contains("* * *"), "{document}");
    assert!(!document.contains("Zzdraftzz"), "a note to oneself goes into no document");
    // A speaker within a line, in the character style beside the paragraph style of a speaker.
    assert!(document.contains("<w:rStyle w:val=\"SpeakerChar\""), "{document}");
    assert!(m.style("SpeakerChar").contains("<w:smallCaps"), "{styles}");
    assert!(styles.contains("w:styleId=\"StageDirectionChar\""), "{styles}");
    // The attribution stands right under its epigraph.
    let tree = Tree::parse(document).unwrap();
    assert_eq!(val(paragraph(&tree, "Sing, goddess, the wrath."), "pPr/spacing", "after"), Some("0"));

    // In English the marks are the English ones, and italics are italics.
    let m = made(&s, &with_kinds("en-GB"), "kinds-en");
    assert!(m.document.contains("“wrath”"), "{}", m.document);
    assert_eq!(m.document.matches("<w:u ").count(), 1, "{}", m.document);
}

#[test]
fn lines_of_verse_are_paragraphs_with_their_numbers_in_the_margin() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.sections[1].blocks = verse(None);
    let m = made(&s, &r, "verse");
    let tree = Tree::parse(&m.document).unwrap();
    let style = |words: &str| val(paragraph(&tree, words), "pPr/pStyle", "val").unwrap().to_owned();
    assert_eq!(style("Nurse"), "Speaker");
    let line = paragraph(&tree, "the dark Clashing Rocks");
    assert_eq!(style("the dark Clashing Rocks"), "Line");
    // Its number hangs over the edge of the text, ending as far from it as the design says, at a tab; the words in
    // the margin begin as far from it at the other side.
    let tabs: Vec<(&str, &str)> = line
        .descendants()
        .filter(|n| is(*n, "tab") && n.parent().is_some_and(|of| is(of, "tabs")))
        .map(|n| (n.attribute((W, "val")).unwrap(), n.attribute((W, "pos")).unwrap()))
        .collect();
    let f = r.form();
    let (set, wide) = (&f.kinds["line"].set, f.page.text_width());
    let twips = |points: f64| (points * 20.0).round().to_string();
    let expected = [twips(-f.verse.numbers_gap), twips(set.start + set.first), twips(wide + f.verse.numbers_gap)];
    assert_eq!(tabs, [("right", &*expected[0]), ("left", &*expected[1]), ("left", &*expected[2])]);
    assert_eq!(words_in(line), "2through the dark Clashing Rocks to the Colchian land,the ship");
    assert!(val(line, "pPr/ind", "hanging").unwrap().parse::<f64>().unwrap() > set.start * 20.0);
    // Lines stand close in a stanza, and two stanzas apart.
    assert!(m.style("Line").contains("<w:contextualSpacing"));
    assert_eq!(val(paragraph(&tree, "at Pelias"), "pPr/contextualSpacing", "val"), Some("0"));
    assert!(!val_of(paragraph(&tree, "had not sailed"), "contextualSpacing"));
    // A line is close under who says it.
    let spoken = paragraph(&tree, "If only the Argo");
    assert_eq!(val(spoken, "pPr/spacing", "before"), Some("0"));

    // At the other side, and beside a paragraph of prose.
    r.document.sections[1].blocks = verse(Some(Side::Right));
    r.document.sections[1].blocks.push(
        lines("text", vec![(Some(mark().number("327a").done()), "I went down yesterday to the Piraeus.")]).numbered(
            Numbering::Counted,
            Some(1),
            None,
        ),
    );
    let m = made(&s, &r, "verse-right");
    let tree = Tree::parse(&m.document).unwrap();
    assert_eq!(words_in(paragraph(&tree, "for then my mistress")), "for then my mistress6");
    assert_eq!(words_in(paragraph(&tree, "the Piraeus")), "327aI went down yesterday to the Piraeus.");
    assert!(val_of(paragraph(&tree, "the Piraeus"), "tabs"));
}

#[test]
fn lists_have_the_signs_and_the_room_of_the_design() {
    let Some(s) = setup() else { return };
    let mut r = whole(&s, "plain");
    r.says(json!({"styles": {"item": {"sign": "‣", "indentStart": 20, "signRoom": 5}, "numbered": {"sign": "(1)"}, "numbered-2": {"sign": "i)"}}}));
    let m = made(&s, &r, "lists");
    let tree = Tree::parse(&m.document).unwrap();
    let item = paragraph(&tree, "An item of a list");
    assert_eq!(val(item, "pPr/pStyle", "val"), Some("ListParagraph"));
    let numbering = unzip(&m.path, "word/numbering.xml");
    let tree = Tree::parse(&numbering).unwrap();
    let levels: Vec<String> = tree
        .descendants()
        .filter(|n| is(*n, "lvl"))
        .filter(|n| n.attribute((W, "ilvl")).is_some_and(|l| l == "0" || l == "1"))
        .map(|n| {
            let of = |path: &str, what: &str| val(n, path, what).unwrap_or("").to_owned();
            format!(
                "{} {} {} {}",
                of("numFmt", "val"),
                of("lvlText", "val"),
                of("pPr/ind", "left"),
                of("pPr/ind", "hanging")
            )
        })
        .collect();
    for level in ["bullet ‣ 400 100", "decimal (%1) 360 100", "lowerRoman %2) 640 100"] {
        assert!(levels.iter().any(|l| l == level), "{level}: {levels:?}");
    }
    assert!(levels.iter().any(|l| l.contains("☐")) && levels.iter().any(|l| l.contains("☑")), "{levels:?}");

    // What comes after a list follows on text, and is indented as on the pages; what comes after a name is not.
    r.document.sections = vec![section(
        1,
        "One",
        "after",
        vec![
            Block::paragraph(vec![text("The first of all.")]),
            Block::of_kind("item", vec![text("A point.")]),
            Block::paragraph(vec![text("After the list.")]),
            Block::of_kind("break", vec![]),
            Block::paragraph(vec![text("Another scene.")]),
        ],
    )];
    r.document.order = None;
    let m = made(&s, &r, "after-a-list");
    let tree = Tree::parse(&m.document).unwrap();
    let style = |words: &str| val(paragraph(&tree, words), "pPr/pStyle", "val").map(str::to_owned);
    assert_eq!(style("The first of all.").as_deref(), Some("FirstParagraph"));
    assert_eq!(style("After the list.").as_deref(), Some("BodyText"));
    assert_eq!(style("Another scene.").as_deref(), Some("FirstParagraph"));
}

#[test]
fn a_table_has_the_lines_and_the_grounds_of_the_design() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.says(json!({"styles": {
        "table": {"lines": "top head foot rows", "outerWidth": 1, "lineWidth": 0.5, "lineColour": "#336699",
            "headGround": "#dddddd", "otherGround": "#f4f4f4", "cellRoom": 4, "cellSides": 7},
        "cell": {"size": 8}, "cell-head": {"italic": true}
    }}));
    let mut table = poems("t", "The poems");
    table.align = Some(crate::document::Stand::Right);
    r.document.sections[1].blocks.push(Block::Table(table));
    r.document.sections[1].blocks.push(Block::Parallel { left: filler(1), right: filler(1) });
    let m = made(&s, &r, "table");
    let style = m.style("Table");
    for said in [
        "<w:top w:color=\"336699\" w:space=\"0\" w:sz=\"8\" w:val=\"single\"",
        "<w:insideH w:color=\"336699\" w:space=\"0\" w:sz=\"4\"",
        "w:fill=\"DDDDDD\"",
        "w:type=\"band2Horz\"",
        "w:fill=\"F4F4F4\"",
        "<w:top w:type=\"dxa\" w:w=\"80\"",
        "<w:left w:type=\"dxa\" w:w=\"140\"",
    ] {
        assert!(style.contains(said), "{said}: {style}");
    }
    assert!(!style.contains("insideV"), "{style}");
    let tree = Tree::parse(&m.document).unwrap();
    let of = |words: &str| val(paragraph(&tree, words), "pPr/pStyle", "val").unwrap().to_owned();
    assert_eq!((of("Poem").as_str(), of("Odyssey").as_str()), ("TableHeading", "TableText"));
    assert!(m.style("TableText").contains("<w:sz w:val=\"16\"") && m.style("TableHeading").contains("<w:i />"));
    let tables: Vec<Node> = tree.descendants().filter(|n| is(*n, "tbl")).collect();
    assert_eq!(val(tables[0], "tblPr/jc", "val"), Some("right"));
    // Two texts beside each other are no table of text, and have no lines.
    assert_eq!(val(tables[1], "tblPr/tblStyle", "val"), Some("Layout"));
}

#[test]
fn the_notes_are_as_the_design_has_them() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.says(json!({
        "notes": {"line": 100, "lineWidth": 1, "lineColour": "#808080", "before": 10, "after": 6},
        "styles": {"note": {"size": 8, "lineSpacing": 10}}
    }));
    let m = made(&s, &r, "notes");
    assert!(
        m.style("FootnoteText").contains("w:line=\"200\"") && m.style("FootnoteText").contains("<w:sz w:val=\"16\"")
    );
    let notes = unzip(&m.path, "word/footnotes.xml");
    let tree = Tree::parse(&notes).unwrap();
    let line = tree.descendants().find(|n| n.attribute((W, "type")) == Some("separator")).unwrap();
    let line = line.children().find(|n| is(*n, "p")).unwrap();
    assert_eq!(val(line, "pPr/pBdr/bottom", "color"), Some("808080"));
    let room = ((r.form().page.text_width() - 100.0) * 20.0).round().to_string();
    assert_eq!(val(line, "pPr/ind", "right"), Some(room.as_str()));
    assert_eq!(val(line, "pPr/spacing", "after"), Some("120"));

    // At the end, under their name and in their style; one that was set to the foot is lettered there.
    r.says(json!({"notes": {"at": "end", "title": "Remarks"}}));
    place_first_note(&mut r, NotePlace::Foot);
    r.document.sections[1].blocks.push(Block::paragraph(vec![
        text("Another"),
        Inline::Footnote { content: vec![text("Said at the end.")], place: None },
    ]));
    let m = made(&s, &r, "notes-at-the-end");
    let tree = Tree::parse(&m.document).unwrap();
    assert_eq!(val(paragraph(&tree, "Said at the end."), "pPr/pStyle", "val"), Some("Endnotes"));
    assert_eq!(val(paragraph(&tree, "Remarks"), "pPr/pStyle", "val"), Some("Heading1"));
    assert!(m.document.contains("<w:numFmt w:val=\"lowerLetter\"/>"), "{}", m.document);
}

#[test]
fn a_screenplay_is_set_as_scripts_are() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-notes-bibliography");
    r.design = Some(of_type(&s, "screenplay"));
    let part = |part: &str, words: &str| kind(part, vec![text(words)]);
    r.document.sections.push(section(
        1,
        "Act one",
        "act",
        vec![
            part("scene", "Int. Palace – night"),
            part("action", "Medea paces. The nurse watches."),
            part("character", "Nurse"),
            part("parenthetical", "quietly"),
            part("dialogue", "If only the Argo had never flown."),
            part("transition", "Cut to:"),
        ],
    ));
    let m = made(&s, &r, "script");
    for style in ["SceneHeading", "Action", "Character", "Parenthetical", "Dialogue", "Transition"] {
        assert!(m.document.contains(&format!("<w:pStyle w:val=\"{style}\"")), "{style}: {}", m.document);
    }
    assert!(m.style("Character").contains("<w:caps") && m.style("Character").contains("<w:keepNext"));
    let set = &r.form().kinds["dialogue"].set;
    assert!(m.style("Dialogue").contains(&format!("w:left=\"{}\"", (set.start * 20.0).round())));
}

#[test]
fn an_anonymized_document_for_word_and_for_e_readers_holds_its_pictures_without_their_details() {
    use crate::files::figures::fixtures::{exif_tags, photograph, says_nothing_of_where_or_with_what};
    let Some(s) = setup() else { return };
    let photo = add_picture(&s.pictures, "photo.jpg", &photograph(1));
    let mut r = request("chicago-author-date");
    r.document.sections[1].blocks.push(figure_of(&photo, "jpg"));
    r.document.identifiers.insert("isbn".into(), "978-0-00-000000-0".into());
    let mut cover = part("cover", "Cover", "p-cov", "");
    cover.sections[0].blocks = vec![figure_of(&photo, "jpg")];
    r.document.parts.push(cover);
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let tells = |bytes: &Vec<u8>| exif_tags(bytes).is_some_and(|tags| tags.contains(&exif::Tag::GPSLatitude));

    for anonymous in [true, false] {
        r.document.anonymous = anonymous;
        let docx = out.join(format!("{anonymous}.docx"));
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let epub = out.join(format!("{anonymous}.epub"));
        export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
        let pictures = [pictures_in(&docx, "word/media/"), pictures_in(&epub, "EPUB/")].concat();
        // The picture in the text of both, and the cover of the book.
        assert!(pictures.len() >= 3, "{}", pictures.len());
        for picture in &pictures {
            if anonymous {
                says_nothing_of_where_or_with_what(picture);
            } else {
                assert!(tells(picture), "a document not anonymized holds its pictures as they are");
            }
        }
    }
}

#[test]
fn pictures_and_formulas_have_the_room_and_the_width_that_is_said_of_them() {
    let Some(s) = setup() else { return };
    let mut r = whole(&s, "novel");
    r.says(json!({"styles": {"equation": {"before": 9, "after": 8}, "figure": {"before": 20, "after": 18, "captionRoom": 4}}}));
    let m = made(&s, &r, "pictures");
    let tree = Tree::parse(&m.document).unwrap();
    // The first is two fifths as wide as the text of this page, to the thousandth of an inch.
    let wide = tree.descendants().find(|n| n.tag_name().name() == "extent").unwrap();
    let wide = wide.attribute("cx").unwrap().parse::<f64>().unwrap() / 12_700.0;
    assert!((wide - r.form().page.text_width() * 0.4).abs() < 0.1, "{wide}");
    // Nothing is left to what other programs think is usual.
    assert!(m.document.contains("distL=\"0\""), "{}", m.document);
    assert!(m.style("Figure").contains("w:after=\"80\" w:before=\"400\""), "{}", m.style("Figure"));
    assert!(m.style("FigureCaption").contains("w:after=\"360\" w:before=\"80\""), "{}", m.style("FigureCaption"));
    assert!(m.style("Equation").contains("w:after=\"160\" w:before=\"180\""), "{}", m.style("Equation"));
    assert_eq!(m.document.matches("<w:pStyle w:val=\"Equation\"").count(), 3);
}

#[test]
fn the_lines_of_the_pages_are_numbered_by_word_itself() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.sections[1].blocks = verse(None);
    r.says(json!({"lines": {"pages": true, "every": 10}}));
    let m = made(&s, &r, "page-lines");
    assert!(m.document.contains("<w:lnNumType w:countBy=\"10\" w:restart=\"newPage\"/>"), "{}", m.document);
    // Verse has no numbers of its own beside those, and what stands in its margin stands there.
    assert!(!m.document.contains("VerseNumber") && m.document.contains("VerseMargin"), "{}", m.document);
}

#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn the_name_over_a_contents_is_in_the_style_of_its_element_and_in_no_list() {
    let Some(s) = setup() else { return };
    let mut r = whole(&s, "textbook");
    // With a part over the chapters, that of a part is the usual name of the first level.
    for section in &mut r.document.sections {
        section.level += 1;
        section.depth += 1;
    }
    r.document.sections.insert(0, Section { as_: Some("part".into()), ..section(1, "The first part", "part", vec![]) });
    let n = r.document.sections.len();
    r.document.order = Some(vec![Placed::Part(0), Placed::Part(4), Placed::Sections(0, n)]);
    let m = made(&s, &r, "parts");
    let tree = Tree::parse(&m.document).unwrap();
    // The name of an other part has the style of its id.
    assert_eq!(val(paragraph(&tree, "Contents"), "pPr/pStyle", "val"), Some("HeadingContents2"));
    assert_eq!(val(paragraph(&tree, "Contents"), "pPr/outlineLvl", "val"), Some("9"));
    let entries = tree.descendants().filter(|n| is(*n, "hyperlink")).map(words_in).collect::<Vec<_>>();
    assert_eq!(entries[..2], ["Part\u{a0}I The first part", "1\u{2002}The wrath"]);
    // A chapter under a part opens its page as one that stands first does, after the quiet page of the part.
    let sections = sections_of(&m);
    let part = sections.iter().position(|(begins, ..)| begins == "oddPage").unwrap();
    let (_, parts, first) = &sections[part + 1];
    assert!(*first && parts.iter().any(|p| p.starts_with("first=")), "{sections:?}");
}

/// The authors of a chapter stand under its name in a style of their own, as on the pages, where the academic book puts
/// them; of an anonymized document they are not written.
#[test]
fn the_authors_of_a_chapter_stand_under_its_name_in_word() {
    let Some(s) = setup() else { return };
    let mut r = whole(&s, "book");
    r.document.sections[4].authors = vec!["Ann Owl".into(), "Bo Wren".into()];
    let m = made(&s, &r, "authors");
    let tree = Tree::parse(&m.document).unwrap();
    let line = paragraph(&tree, "Ann Owl and Bo Wren");
    // The siblings before it begin with itself.
    let before = line.prev_siblings().skip(1).filter(|n| is(*n, "p")).find(|n| !words_in(*n).is_empty()).unwrap();
    // A chapter, the second of the levels of a book.
    assert_eq!(val(before, "pPr/pStyle", "val"), Some("Heading2"));
    assert!(words_in(before).ends_with("The return of the hero"), "{}", words_in(before));
    let style = val(line, "pPr/pStyle", "val").unwrap();
    assert!(["<w:i/>", "<w:i />"].iter().any(|i| m.style(style).contains(i)), "{}", m.style(style));
    // A chapter that says no one has no line.
    let lines = tree.descendants().filter(|n| is(*n, "p") && val(*n, "pPr/pStyle", "val") == Some(style));
    assert_eq!(lines.count(), 1);
    r.document.anonymous = true;
    let m = made(&s, &r, "authors-anonymous");
    assert!(!m.document.contains("Ann Owl"));
}

/// A book of songs whose registers list the first lines of the songs, in the order of the Norwegian alphabet, and the
/// songs alone, which a field of Word or an index of Writer cannot do: written out as they stand on the pages, each
/// entry leading to its song and with the number of its page as Word and Writer count their pages.
#[test]
fn a_contents_that_no_field_can_make_is_written_as_it_stands_on_the_pages_in_word_and_writer() {
    use glaukopis_pages::testing::{FIRST_LINES, TITLES, songbook};
    let Some(s) = setup() else { return };
    let (document, within) = songbook();
    let mut r = Request::new(document, "chicago-notes-bibliography", Some(of_type(&s, "poems")), "songbook");
    r.within = within;
    let m = made(&s, &r, "songbook");
    let x = &m.document;
    let tree = Tree::parse(x).unwrap();
    let entries: Vec<String> = tree
        .descendants()
        .filter(|n| is(*n, "p") && val(*n, "pPr/pStyle", "val").is_some_and(|style| style.starts_with("TOC")))
        .map(words_in)
        .collect();
    let all: Vec<&str> = TITLES.iter().chain(&FIRST_LINES).copied().collect();
    assert_eq!(entries, all, "{x}");
    assert!(!x.contains("TOC \\o"), "no field of Word makes them: {x}");
    // Each leads to its song, and the number of its page is that of a place Word knows, which is at the song.
    let fields: Vec<&str> =
        x.match_indices("PAGEREF ").map(|(at, _)| x[at + 8..].split_whitespace().next().unwrap()).collect();
    assert_eq!(fields.len(), all.len(), "{x}");
    for name in fields {
        assert!(name.starts_with("_Toc8") && name.len() <= 40, "{name}");
        assert_eq!(x.matches(&format!("w:name=\"{name}\"")).count(), 1, "{name}");
    }
    for link in tree.descendants().filter(|n| is(*n, "hyperlink")) {
        let to = link.attribute((W, "anchor")).unwrap();
        assert_eq!(x.matches(&format!("w:name=\"{to}\"")).count(), 1, "{to}");
    }

    // Writer has the same, each with the number of the page of the place it leads to.
    fs::create_dir_all(s.work.join("out")).unwrap();
    let path = s.work.join("out").join("songbook.odt");
    export(&s.ctx(), &r, Target::Odt, &path, &ExportOptions::default()).unwrap();
    if let Some(to) = std::env::var_os("GLAUKOPIS_LOOK") {
        fs::copy(&path, Path::new(&to).join("songbook.odt")).unwrap();
    }
    let content = unzip(&path, "content.xml");
    let tree = Tree::parse(&content).unwrap();
    let said = |n: Node| -> String { n.descendants().filter(|n| n.is_text()).filter_map(|n| n.text()).collect() };
    let entries: Vec<Node> = tree
        .descendants()
        .filter(|n| n.tag_name().name() == "p")
        .filter(|n| n.attributes().any(|a| a.name() == "style-name" && a.value().starts_with("Contents_20_")))
        .collect();
    let words: Vec<String> = entries.iter().map(|n| said(*n).trim_end_matches(char::is_numeric).to_owned()).collect();
    assert_eq!(words, all, "{content}");
    for entry in entries {
        let page = entry.descendants().find(|n| n.tag_name().name() == "bookmark-ref").unwrap();
        let name = page.attributes().find(|a| a.name() == "ref-name").unwrap().value();
        assert!(content.contains(&format!("text:name=\"{name}\"")), "{name}: {content}");
    }
}
