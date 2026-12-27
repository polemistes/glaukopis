//! A page of the web, and a book for readers of e-books.

use super::*;

/// A document with something of everything in it, in the design of a type:
/// the files that are looked at, and measured.
pub(super) fn something_of_everything(s: &Setup, of: &str) -> Request {
    use crate::document::Placed;
    use crate::document::fixtures::{mark, reference, text};
    use crate::document::{Cell, Numbering};
    use crate::files::figures::fixtures::{PNG, SVG};
    use crate::templates::Templates;
    let drawing = add_picture(&s.pictures, "circle.svg", SVG.as_bytes());
    let picture = add_picture(&s.pictures, "vase.png", &PNG);
    let prose = "It is the anger of Achilles that the poem has for its subject, and what follows from it, for the \
        Greeks and for himself: the quarrel over the girl, the embassy that is sent back, the death of a friend and \
        the ransom of a body. None of it is told in the order in which it came. ";
    let para = |times: usize| Block::paragraph(vec![text(prose.repeat(times).trim_end())]);
    let said = |words: &str, mark: &str, value: Value| Inline::Text {
        text: words.into(),
        marks: [(mark.to_owned(), value)].into(),
    };
    let kind = |name: &str, words: &str| Block::of_kind(name, vec![text(words)]);
    let note = |content: Vec<Inline>| Inline::Footnote { content, place: None };
    let section = |level: u8, name: &str, kind: Option<&str>, blocks: Vec<Block>| Section {
        level,
        depth: level,
        heading: Some(vec![text(name)]),
        element: Some(format!("e-{}", name.to_lowercase().replace(' ', "-"))),
        as_: kind.map(Into::into),
        blocks,
        ..Section::default()
    };
    let figure = |id: &str, file: &crate::library::FileView, extension: &str, words: &str, width: u8| {
        captioned(
            Block::Figure {
                id: id.into(),
                file: file.hash.clone(),
                extension: extension.into(),
                name: file.name.clone(),
                alt: "A picture".into(),
                width,
                align: None,
                wrap: None,
            },
            counted("Figure", words),
        )
    };
    let verse = vec![
        (None, "Sing, goddess, the wrath of Achilles the son of Peleus"),
        (None, "that brought the Greeks so many sorrows"),
        (Some(mark().indent(2).done()), "and sent so many brave souls"),
        (None, "down to the house of Hades, and left their bodies"),
        (
            Some(mark().margin("prey").done()),
            "to be a prey of dogs and all the birds, and what was said by Zeus came to be in the end",
        ),
        (None, "from the day the two first stood apart."),
    ];
    let numbered = |block: Block| block.numbered(Numbering::Counted, Some(5), None).counting_from("1");
    let mut table = poems("t-poems");
    table.rows.push(vec![
        Cell { content: vec![kind("text", "Hymns")], ..Cell::default() },
        Cell { content: vec![kind("text", "2 342")], align: Some(crate::document::Stand::Right), ..Cell::default() },
    ]);
    let chapter = (of != "article" && of != "manuscript" && of != "plain").then_some("chapter");
    let mut kinds = vec![
        kind("epigraph", "Of arms and the man I sing, who first from the shores of Troy."),
        kind("attribution", "Virgil"),
        para(1),
        Block::of_kind("quote", vec![text(prose.trim_end())]),
        Block::of_kind("quote", vec![text("And a second paragraph of the same quotation.")]),
        para(1),
        kind(
            "item",
            "A first point, which is so long that it goes on over more than one line of the column that it stands in, wherever that is.",
        ),
        kind("item", "A second point."),
        kind("item", "One within it.").indented(1),
        kind("numbered", "Counted first."),
        kind("numbered", "Counted second."),
        kind("numbered", "Counted within.").indented(1),
        para(1).indented(1),
        numbered(kind("speaker", "Chorus")),
    ];
    kinds.push(numbered(crate::document::fixtures::lines("line", verse)));
    kinds.push(numbered(crate::document::fixtures::lines(
        "line",
        vec![(None, "A second stanza begins"), (None, "and is soon at its end.")],
    )));
    kinds.extend([
        kind("direction", "They go out."),
        kind("headword", "menis"),
        kind("gloss", "Wrath, of gods and of Achilles."),
        Block::of_kind("code", vec![text("let x = 1;"), Inline::Break, text("let y = x + 2;")]),
        kind("break", ""),
        Block::paragraph(vec![
            text("Words that are "),
            said("stressed", "em", json!(true)),
            text(", "),
            said("strong", "strong", json!(true)),
            text(", "),
            said("underlined", "underline", json!(true)),
            text(", "),
            said("struck", "strike", json!(true)),
            text(", in "),
            said("small capitals", "smallcaps", json!(true)),
            text(", as "),
            said("code_of", "code", json!(true)),
            text(", raised"),
            said("2", "sup", json!(true)),
            text(", foreign as "),
            said("Weltschmerz", "kind", json!({"name": "foreign", "lang": "de"})),
            text(", and on a ground "),
            said("of yellow", "ground", json!({"value": "#ffe066"})),
            text("."),
        ]),
    ]);
    let things = loose(vec![
        para(1),
        figure("f-circle", &drawing, "svg", "A circle, as drawn by hand", 40),
        Block::paragraph(vec![
            text("See "),
            Inline::refers("f-circle", Default::default()),
            text(" and "),
            Inline::refers("t-poems", Default::default()),
            text(", of "),
            Inline::refers("e-kinds", Default::default()),
            text("."),
        ]),
        captioned(Block::Table(table), counted("Table", "The poems and how long they are")),
        para(1),
        Block::Equation { id: "eq".into(), tex: "a^2 + b^2 = c^2".into(), align: None },
        Block::paragraph(vec![text("Where "), Inline::math("x_i \\leq \\alpha"), text(" holds.")]),
        match figure("f-vase", &picture, "png", "A vase, with the text around it", 40) {
            Block::Row { mut items } => {
                if let Block::Figure { align, wrap, .. } = &mut items[0] {
                    (*align, *wrap) = (Some(crate::document::Stand::Right), Some(true));
                }
                Block::Row { items }
            }
            other => other,
        },
        para(3),
    ]);
    let cite = |id: &str| cite_of(id);
    let mut document = sample();
    document.title = vec![text("The anger of Achilles")];
    document.subtitle = Some("A study of the Iliad".into());
    document.contributors[0].affiliation = Some("University of Oslo".into());
    document.date = Some("2026".into());
    document.keywords = vec!["Homer".into(), "wrath".into()];
    document.references.push(reference(
        "r3",
        "lord1960",
        "@book{lord1960, author={Lord, Albert B.}, title={The Singer of Tales, and of Those Who Sang Them Before Him in the Villages}, publisher={Harvard University Press}, location={Cambridge}, date={1960}}",
    ));
    document.sections = vec![
        section(
            1,
            "The quarrel",
            chapter,
            vec![
                Block::paragraph(vec![
                    text(prose.trim_end()),
                    note(vec![
                        text(
                            "So the scholia, which go on for long enough about it to fill more than one line at the foot of the page; ",
                        ),
                        cite("r2"),
                        text("."),
                    ]),
                    text(" And it goes on"),
                    note(vec![text("A second note.")]),
                    text(" from there, as some have said "),
                    cite("r1"),
                    text(" and others "),
                    cite("r3"),
                    text("."),
                ]),
                para(3),
                para(2),
            ],
        ),
        section(2, "Kinds", chapter.map(|_| "section"), kinds),
        section(3, "Deeper down", None, vec![para(1)]),
        section(1, "The embassy", chapter, things),
        section(2, "Who was sent", chapter.map(|_| "section"), vec![para(4), para(4)]),
    ];
    let made = |kind: &str, name: &str, words: &str| {
        let mut p = part(kind, name, &format!("p-{kind}"), words);
        if words.is_empty() {
            p.sections.clear();
        }
        p
    };
    document.parts = vec![
        made("title-page", "Title page", ""),
        made("dedication", "Dedication", "For the goddess."),
        made("abstract", "Abstract", prose.trim_end()),
        made("keywords", "Keywords", ""),
        made("contents", "Contents", ""),
        made("list-of-figures", "Figures", ""),
        made("appendix", "The scholia", prose.trim_end()),
        made("bibliography", "Works cited", ""),
    ];
    let sections = document.sections.len();
    let front: &[usize] = if chapter.is_some() { &[0, 1, 4, 5] } else { &[0, 2, 3, 4] };
    let mut order: Vec<Placed> = front.iter().map(|n| Placed::Part(*n)).collect();
    order.push(Placed::Sections(0, sections));
    order.extend([Placed::Part(6), Placed::Part(7)]);
    document.order = Some(order);
    document.boxed = crate::templates::brought(of);
    let design = Templates::new(&s.resources).design_of(of);
    let mut r = Request::new(document, "chicago-author-date", Some(design), of);
    // All images are figures and all tables tables, as the writer may say of them all.
    as_chapters(&mut r);
    r
}

/// Writes the files that a person looks at, into `GLAUKOPIS_LOOK_AT`.
#[test]
#[ignore = "writes files for a person to look at; needs Pandoc"]
fn files_to_look_at() {
    let (Some(s), Some(out)) = (setup(), std::env::var_os("GLAUKOPIS_LOOK_AT").map(PathBuf::from)) else { return };
    fs::create_dir_all(&out).unwrap();
    for of in ["novel", "textbook", "article", "plain", "manuscript"] {
        let r = something_of_everything(&s, of);
        for target in [Target::Html, Target::Epub, Target::Latex, Target::Markdown] {
            let path = out.join(format!("{of}.{}", target.extension()));
            let e = export(&s.ctx(), &r, target, &path, &ExportOptions::default()).unwrap();
            println!("{} {:?}", e.path, e.warnings);
        }
        // The pages of the same, which the others are held against.
        let wanted = crate::pages::Wanted {
            document: r.document.clone(),
            design: r.design.clone(),
            changes: Vec::new(),
            nearer: Default::default(),
            tools: s.tools.clone(),
            resources: s.resources.clone(),
            style: s.styles.file_for(&r.style, None, &s.work).unwrap(),
            pictures: Some(s.pictures.clone()),
        };
        let (pdf, said) = crate::pages::pdf_here(&wanted, &s.work, &AtomicBool::new(false)).unwrap();
        fs::write(out.join(format!("{of}.pdf")), pdf).unwrap();
        println!("{of}.pdf {}", said.len());
    }
}

/// The rule of a style sheet that begins so.
fn rule<'a>(css: &'a str, of: &str) -> &'a str {
    let from = at(css, &format!("\n{of} {{")) + 1;
    &css[from..from + css[from..].find('}').unwrap()]
}

/// A page of the web made of a request, as text.
fn page(s: &Setup, r: &Request) -> String {
    let html = s.work.join("page.html");
    let e = export(&s.ctx(), r, Target::Html, &html, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    fs::read_to_string(&html).unwrap()
}

/// The style sheet of a book, and all that is written in it.
fn book(s: &Setup, r: &Request) -> (String, String) {
    let epub = s.work.join("book.epub");
    let e = export(&s.ctx(), r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "nothing that Pandoc says to those who call it: {:?}", e.warnings);
    let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
    let mut names: Vec<String> = archive.file_names().map(str::to_owned).collect();
    names.sort();
    let all = |of: &dyn Fn(&String) -> bool| names.iter().filter(|n| of(n)).map(|n| unzip(&epub, n)).collect();
    (all(&|n| n.ends_with(".css")), all(&|n| n.starts_with("EPUB/text/")))
}

#[test]
fn a_page_of_the_web_is_one_column_of_the_text_of_the_design() {
    let Some(s) = setup() else { return };
    let h = page(&s, &something_of_everything(&s, "novel"));
    let body = rule(&h, "body");
    for said in [
        "max-width: 34em",
        "font-family: 'Libertinus Serif', serif",
        "font-size: max(10.5pt, 1rem)",
        "line-height: 1.333",
        "text-align: justify",
        "hyphens: auto",
    ] {
        assert!(body.contains(said), "{said}: {body}");
    }
    assert!(rule(&h, "p").contains("text-indent: 1.333em"), "{h}");
    // Nothing of how Pandoc would set a page.
    assert!(!h.contains("border-left: 2px solid #e6e6e6") && !h.contains("max-width: 36em"), "{h}");
    let h = page(&s, &something_of_everything(&s, "manuscript"));
    let body = rule(&h, "body");
    assert!(body.contains("line-height: 2.333") && body.contains("text-align: start"), "{body}");
    assert!(body.contains("hyphens: manual"), "{body}");
}

#[test]
fn a_book_leaves_the_size_and_the_font_of_the_text_to_the_reader() {
    let Some(s) = setup() else { return };
    let (css, text) = book(&s, &something_of_everything(&s, "textbook"));
    let css = format!("\n{css}");
    let body = rule(&css, "body");
    assert!(!body.contains("font") && !body.contains("line-height") && body.contains("text-align: justify"), "{body}");
    // All else in parts of it: a chapter is the second of the levels of a textbook.
    let h2 = rule(&css, "h2");
    assert!(
        h2.contains("font-size: 2.4em") && h2.contains("color: #1d5c7c") && h2.contains("font-weight: bold"),
        "{h2}"
    );
    assert!(!css.replace("pt solid", "").contains("pt;"), "no length is fixed but that of a line: {css}");
    // The contents stand where their element does, and go to the names.
    assert!(text.contains("class=\"gk-made-list\"") && text.contains("#gk-to-e-the-quarrel\""), "{text}");
    // The number of a note is raised, though Pandoc writes nothing about it but the link; and the note is set as notes are.
    let call = rule(&css, "a.footnote-ref");
    assert!(text.contains("class=\"footnote-ref\"") && !text.contains("<sup>1</sup>"), "{text}");
    assert!(call.contains("vertical-align: ") && call.contains("font-size: "), "{call}");
    assert!(rule(&css, ".footnotes aside > p").contains("font-size: "), "{css}");
    // What stands before the first name is called by the title in the reader's own list, and shown once.
    assert!(css.contains(".gk-unseen { display: none; }"), "{css}");
    assert_eq!(text.matches("<h1").count(), text.matches("<section id=").count().min(text.matches("<h1").count()));
    assert_eq!(text.matches("class=\"gk-title\"").count(), 1, "{text}");
}

#[test]
fn names_kinds_and_texts_are_set_by_their_classes() {
    let Some(s) = setup() else { return };
    let h = page(&s, &something_of_everything(&s, "textbook"));
    // A chapter is the second of the levels of a textbook, a section the third.
    assert!(h.contains("<h2 class=\"gk-name-heading-chapter\""), "{h}");
    assert!(h.contains("<span class=\"header-section-number\">1</span>") || h.contains("header-section-number\">1<"));
    assert!(rule(&h, "h3").contains("font-size: 1.3em"), "{h}");
    assert!(rule(&h, "h2.gk-name-heading-appendix").contains("font-size: 2.4em"), "{h}");
    let epigraph = rule(&h, ".gk-kind-epigraph");
    assert!(epigraph.contains("font-size: 0.905em") && epigraph.contains("11.05em"), "{epigraph}");
    // The room between two of one kind, and between an epigraph and its attribution, is what the design says.
    let close = rule(&h, ".gk-kind-epigraph + .gk-kind-attribution");
    assert!(close.contains("margin-top: -"), "{close}");
    assert!(rule(&h, "blockquote > p").contains("margin: 0.773em 1.547em"), "{h}");
    assert!(rule(&h, "pre").contains("background-color: #e8f0f2"), "{h}");
    assert!(rule(&h, "span.gk-kind-foreign").contains("font-style: italic"), "{h}");
    assert!(rule(&h, "li ul").contains("list-style-type: \"–\\2002\""), "{h}");
    assert!(rule(&h, "ol ol").contains("list-style-type: lower-alpha"), "{h}");
    // The numbers of lines hang before them, and take no room from the words.
    assert!(h.contains("<span class=\"verse-number gk-left\""), "{h}");
    assert!(h.contains(".verse-number.gk-left { display: inline-block;"), "{h}");
}

#[test]
#[ignore = "waits for the other kinds of file: docs/plans/the-rest-of-the-program.md"]
fn tables_figures_and_notes_are_the_designs_on_the_web() {
    let Some(s) = setup() else { return };
    let mut r = something_of_everything(&s, "textbook");
    let h = page(&s, &r);
    assert!(h.contains(".gk-table table { border-top: 0.8pt solid #000000; }"), "{h}");
    assert!(h.contains("thead tr:last-child { border-bottom: 0.5pt solid #000000; }"), "{h}");
    assert!(!h.contains("tbody tr + tr { border-top"), "{h}");
    assert!(rule(&h, "th").contains("color: #1d5c7c"), "{h}");
    assert!(rule(&h, ".gk-figure-label").contains("font-weight: bold"), "{h}");
    assert!(h.contains("<span class=\"gk-figure-label\">Figure\u{a0}2.1.</span> A circle"), "{h}");
    assert!(rule(&h, ".footnotes li > p").contains("font-size: 0.8em"), "{h}");
    assert!(h.contains(".hanging-indent div.csl-entry { margin-left: 0; text-indent: -1.547em; }"), "{h}");
    // The figures are listed where the list of them stands.
    let list = &h[at(&h, "data-of=\"lof\"")..];
    assert!(at(list, "A circle, as drawn by hand") < at(list, "A vase, with the text around it"), "{list}");
    r.says(json!({"styles": {"table": {"lines": "rows columns sides", "otherGround": "#f4f4f4"}}}));
    let h = page(&s, &r);
    assert!(h.contains("tbody tr + tr { border-top") && h.contains("th + *, td + * { border-left"), "{h}");
    assert!(h.contains("tbody tr:nth-child(even) { background-color: #f4f4f4; }"), "{h}");
    assert!(!h.contains(".gk-table table { border-top"), "{h}");
}

#[test]
fn the_title_page_stands_where_the_tree_has_it_on_the_web_and_in_a_book() {
    let Some(s) = setup() else { return };
    let mut r = with_parts();
    r.document.date = Some("2026".into());
    let h = page(&s, &r);
    assert!(!h.contains("title-block-header"), "no title block of Pandoc's: {h}");
    assert!(h.contains("<title>Wrath and the hero</title>"), "the page's title in its head: {h}");
    assert!(h.contains("<meta name=\"author\" content=\"A. Scholar\""), "{h}");
    assert!(h.contains("<meta name=\"dcterms.date\" content=\"2026\""), "{h}");
    assert_eq!(h.matches("class=\"gk-title\"").count(), 1, "{h}");
    let front = at(&h, "class=\"gk-front\"");
    let abstract_at = at(&h, "class=\"gk-text-abstract\"");
    let contents = at(&h, "<nav id=\"TOC\"");
    assert!(front < abstract_at && abstract_at < contents && contents < at(&h, "Before the first section."), "{h}");
    let title = rule(&h, ".gk-title p");
    assert!(title.contains("font-size: 2.286em") && title.contains("text-align: center"), "{title}");
    assert!(!h.contains("<!--gk:"), "{h}");

    let (css, text) = book(&s, &r);
    assert_eq!(text.matches("class=\"gk-title\"").count(), 1, "{text}");
    assert!(at(&text, "class=\"gk-title\"") < at(&text, "class=\"gk-text-abstract\""), "{text}");
    assert!(css.contains(".gk-title p {"), "{css}");

    // Markdown keeps the title as metadata at its head, and writes no title page.
    let md = s.work.join("article.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.starts_with("---") && m.contains("title: Wrath and the hero") && m.contains("A. Scholar"), "{m}");
    assert!(!m.contains("gk-front"), "{m}");
}

#[test]
fn markdown_is_the_words_and_keeps_the_citations() {
    let Some(s) = setup() else { return };
    let md = s.work.join("wrath.md");
    export(&s.ctx(), &request("chicago-author-date"), Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&md).unwrap();
    assert!(text.contains("# The word *mênis*"), "{text}");
    assert!(text.contains("@nagy1979"), "{text}");
    assert!(text.contains("\\*more\\*"), "what looks like markup in the text is text: {text}");
    // Of a figure and a table it has the image and the words, and nothing of how wide they are and where they stand.
    export(&s.ctx(), &with_figures(&s), Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&md).unwrap();
    assert!(text.contains("![") && !text.contains("--gk-") && !text.contains("gk-center"), "{text}");
    assert!(!text.contains("gk-row") && !text.contains("gk-cell"), "{text}");
}

#[test]
fn kinds_of_words_on_the_web() {
    let Some(s) = setup() else { return };
    let h = page(&s, &with_kinds("en-GB"));
    assert!(h.contains("class=\"gk-kind-epigraph\"") && h.contains("class=\"gk-kind-k1\""), "{h}");
    assert!(rule(&h, ".gk-kind-k1").contains("10.526em"), "{h}");
    assert!(h.contains("lang=\"el\"") && h.contains("<span lang=\"de\">Weltschmerz</span>"), "{h}");
    assert!(h.contains("<span lang=\"la\">Arma virumque cano.</span>"), "{h}");
    assert!(h.contains("<u>underlined</u>") && h.contains("<pre"), "{h}");
    assert!(!h.contains("Zzdraftzz"));
}

/// A citation, a formula and an inline number have the marks of the words about them, and a title that the style has in
/// italics stands upright in a citation that is in italics itself.
#[test]
fn what_stands_among_marked_words_is_marked_as_they_are() {
    use crate::document::fixtures::{reference, text, with_marks};
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.references.push(reference("r9", "greeks", "@book{greeks, title={Greeks}, date={1951}}"));
    let em = |thing| with_marks(thing, [("em".to_owned(), Value::Bool(true))].into());
    let strong = |thing| with_marks(thing, [("strong".to_owned(), Value::Bool(true))].into());
    r.document.sections[1].blocks = vec![Block::paragraph(vec![
        text("Plain "),
        cite_of("r9"),
        text(", slanted "),
        em(cite_of("r9")),
        text(", bold "),
        strong(cite_of("r9")),
        strong(Inline::math("x")),
        strong(Inline::refmark("3:16")),
        text("."),
    ])];
    let h = page(&s, &r);
    let line = &h[h.find("Plain ").unwrap()..];
    let line = &line[..line.find("</p>").unwrap()];
    assert!(line.contains(">(<em>Greeks</em> 1951)</span>"), "{line}");
    assert!(line.contains("<em>(</em>Greeks<em> 1951)</em>"), "{line}");
    assert!(line.contains("<strong><span class=\"citation\""), "{line}");
    assert!(line.contains("<strong><span class=\"refmark\">"), "{line}");
    assert!(!line.contains("gk-cited"), "{line}");
    let md = s.work.join("marked.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let said = fs::read_to_string(&md).unwrap();
    // What stands together is in one pair of signs.
    assert!(said.contains("*[@greeks]*") && said.contains("**[@greeks]$x$[^3:16^]{.refmark}**"), "{said}");
    // Word takes nothing from the words about a formula, and LaTeX no bold: the formula says it itself. A citation
    // among words that are code is still one.
    r.document.sections[1].blocks.push(Block::paragraph(vec![
        text("And "),
        with_marks(
            cite_of("r9"),
            [("code".to_owned(), Value::Bool(true)), ("underline".to_owned(), Value::Bool(true))].into(),
        ),
    ]));
    let tex = s.work.join("marked.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let said = fs::read_to_string(&tex).unwrap();
    assert!(said.contains("{\\boldmath \\textbf{\\(x\\)}}"), "{said}");
    assert!(said.contains("\\ul{\\mbox{") && said.matches("Greeks").count() >= 4, "{said}");
    let word = s.work.join("marked.docx");
    export(&s.ctx(), &r, Target::Docx, &word, &ExportOptions::default()).unwrap();
    assert!(unzip(&word, "word/document.xml").contains("<m:sty m:val=\"bi\""));
}
