//! What is of every kind of file, or of none.

use super::*;

/// A document of a tree is printed in the order of the tree: every part
/// where its element stands, the text between them, and what the core
/// makes where an element of its kind stands and nowhere else, the title
/// page among it, whatever the type suggests (record 0181).
#[test]
fn the_order_of_a_tree_is_the_documents() {
    use crate::document::Placed;
    let mut r = with_parts();
    r.document.parts.push(part("title-page", "Title page", "p-title", ""));
    r.document.parts.push(part("bibliography", "Works", "p-bib", ""));
    r.document.parts.push(part("cover", "Cover", "p-cover", ""));
    let sections = r.document.sections.len();
    assert!(sections >= 1, "the fixture has text");
    // The acknowledgements first, the title page after the text, the dedication last: as the tree has them.
    r.document.order = Some(vec![
        Placed::Part(4),
        Placed::Part(1),
        Placed::Part(2),
        Placed::Sections(0, sections),
        Placed::Part(5),
        Placed::Part(7),
        Placed::Part(6),
        Placed::Part(0),
        Placed::Part(99),
    ]);
    let names: Vec<String> = order(&r.template, &r.document)
        .iter()
        .map(|i| match i {
            Item::Made(p, by) => format!("{p:?}:{}", by.and_then(|b| b.element.as_deref()).unwrap_or("")),
            Item::Body(s) => format!("Body:{}", s.len()),
            Item::Part(p) => format!("{}:{}", p.as_, p.element.as_deref().unwrap_or("")),
        })
        .collect();
    // The article's contents place nothing: no keywords, no table of contents. The second
    // abstract is printed as the first is, the cover is on no page, and what is not there is not printed.
    assert_eq!(
        names,
        [
            "acknowledgements:p-ack".to_owned(),
            "abstract:p-abs".to_owned(),
            "abstract:p-abs2".to_owned(),
            format!("Body:{sections}"),
            "TitlePage:p-title".to_owned(),
            "Bibliography:p-bib".to_owned(),
            "dedication:p-ded".to_owned(),
        ]
    );
    // Text no item names is never lost: it stands at the end. Where no element
    // places it, there is no title page, though the type has one (record 0181).
    r.document.order = Some(vec![Placed::Part(0)]);
    assert!(r.template.contents.contains(&ContentsItem::Part { part: GeneratedPart::TitlePage }));
    let all = order(&r.template, &r.document);
    assert_eq!(all.len(), 2, "the dedication, then the text");
    assert!(matches!(all[0], Item::Part(p) if p.as_ == "dedication"));
    assert!(matches!(all[1], Item::Body(_)));
    // Nor where nothing is placed at all: the text alone.
    r.document.order = Some(Vec::new());
    let all = order(&r.template, &r.document);
    assert!(matches!(all[..], [Item::Body(_)]));
}

#[test]
fn another_output_than_the_document_is_refused() {
    let mut r = with_parts();
    r.output = "cover".into();
    let e = r.check_output().unwrap_err();
    assert!(e.to_string().contains("cover"), "{e}");
    r.template.outputs.push(crate::templates::Output { id: "cover".into(), ..Default::default() });
    let e = r.check_output().unwrap_err();
    assert!(e.to_string().contains("cannot be made yet"), "{e}");
    r.output = Output::DOCUMENT.into();
    r.check_output().unwrap();
    r.output = String::new();
    r.check_output().unwrap();
}

#[test]
fn the_parts_of_a_document_are_placed_as_the_template_says() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let r = with_parts();

    // Word: each part in a style of its name, which the pattern defines;
    // the abstract as Word's; the second abstract nowhere.
    let docx = out.join("parts.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(xml.contains("w:val=\"Dedication\"") && xml.contains("For the goddess."), "{xml}");
    assert!(xml.contains("w:val=\"HeadingAppendix\"") && xml.contains("The scholia"), "{xml}");
    assert!(xml.contains("What the wrath of Achilles is."), "{xml}");
    assert!(xml.contains("Zzsecondzz"), "as many abstracts as the writer has are printed: {xml}");
    let styles = unzip(&docx, "word/styles.xml");
    assert!(
        styles.contains("w:styleId=\"Dedication\"") && styles.contains("w:styleId=\"HeadingAppendix\""),
        "{styles}"
    );
    // The contents, which is filled, has the names before the text: where an element stands is where its name comes last.
    let stands = |words: &str| xml.rfind(words).unwrap_or_else(|| panic!("“{words}” is not in the document: {xml}"));
    let body_xml = stands("Before the first section.");
    assert!(stands("What the wrath of Achilles is.") < stands("For the goddess."), "{xml}");
    assert!(stands("For the goddess.") < body_xml && body_xml < stands("The scholia"), "{xml}");
    // The appendix lettered after the text, then the acknowledgements, then the works.
    assert!(stands("The scholia") < stands("Thanks are due to the Muses."), "{xml}");
    assert!(stands("Thanks are due to the Muses.") < stands("Johns Hopkins"), "{xml}");

    // Writer: the styles, as in Word.
    let odt = out.join("parts.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let content = unzip(&odt, "content.xml");
    assert!(content.contains("style-name=\"Dedication\"") && content.contains("For the goddess."), "{content}");
    assert!(unzip(&odt, "styles.xml").contains("style:name=\"Dedication\""));

    // The e-book: the parts with their classes, and the cover the
    // first picture of the cover part.
    {
        use crate::library::figures::fixtures::PNG;
        let picture = add_picture(&s.pictures, "cover.png", &PNG);
        let mut with_cover = r.clone();
        with_cover.document.identifiers.insert("isbn".into(), "978-0-00-000000-0".into());
        with_cover.document.identifiers.insert("publisher".into(), "The Press".into());
        with_cover.document.parts.push(Part {
            as_: "cover".into(),
            element: Some("p-cov".into()),
            title: vec![crate::document::fixtures::text("Cover")],
            sections: vec![Section {
                level: 0,
                blocks: vec![Block::Figure {
                    id: String::new(),
                    file: picture.hash.clone(),
                    extension: "png".into(),
                    name: "cover.png".into(),
                    caption: vec![],
                    alt: String::new(),
                    width: 100,
                    label: Some(String::new()),
                    align: None,
                    wrap: None,
                }],
                element: Some("p-cov".into()),
                as_: Some("cover".into()),
                ..Default::default()
            }],
            printed: None,
            there: Default::default(),
        });
        let epub = out.join("parts.epub");
        export(&s.ctx(), &with_cover, Target::Epub, &epub, &ExportOptions::default()).unwrap();
        let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
        let names: Vec<String> = archive.file_names().map(str::to_owned).collect();
        assert!(names.iter().any(|n| n.contains("cover")), "{names:?}");
        let text: String = names.iter().filter(|n| n.starts_with("EPUB/text/")).map(|n| unzip(&epub, n)).collect();
        assert!(text.contains("gk-text-dedication") && text.contains("For the goddess."), "{text}");
        assert!(text.contains("gk-name-heading-appendix"), "{text}");
        assert!(text.contains("Zzsecondzz"), "{text}");
        let opf = unzip(&epub, "EPUB/content.opf");
        assert!(opf.contains("978-0-00-000000-0") && opf.contains("The Press"), "{opf}");
        let css = unzip(&epub, "EPUB/styles/stylesheet1.css");
        assert!(css.contains(".gk-text-dedication"), "{css}");
    }

    // A page of the web: the identifiers in its metadata, and the parts with their classes.
    let html = out.join("parts.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("class=\"gk-text-dedication\"") && h.contains(".gk-text-dedication"), "{h}");
    assert!(h.contains("What the wrath of Achilles is."), "{h}");
    assert!(h.contains("id=\"TOC\"") || h.contains("id=\"toc\""), "the contents are listed: {h}");

    // LaTeX: an environment around the text of a part, which the preamble says the look of.
    let tex = out.join("parts.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    let dedication = &l[at(&l, "\\stylefor{Dedication}")..];
    assert!(dedication.lines().nth(1).unwrap().contains("\\itshape\\centering"), "{l}");
    assert!(l.contains("\\begin{Dedication}\n\nFor the goddess."), "{l}");
    assert!(l.contains("\\tableofcontents"), "{l}");
    assert!(l.contains("Zzsecondzz"), "{l}");
}

#[test]
fn a_part_the_template_does_not_list_is_printed_by_its_place() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_parts();
    // The plain template lists no kind: the dedication goes before the
    // body, the appendix and the acknowledgements after the bibliography.
    r.template = with_title_page();
    let written = |r: &Request, name: &str| {
        let html = out.join(name);
        export(&s.ctx(), r, Target::Html, &html, &ExportOptions::default()).unwrap();
        fs::read_to_string(&html).unwrap()
    };
    let t = written(&r, "unlisted.html");
    let dedication = at(&t, "For the goddess.");
    let body = at(&t, "Before the first section.");
    let refs = at(&t, "id=\"refs\"");
    let appendix = at(&t, "The scholia");
    let acknowledgements = at(&t, "Thanks are due to the Muses.");
    assert!(dedication < body && body < refs && refs < appendix && appendix < acknowledgements, "{t}");
    assert!(t.contains("What the wrath of Achilles is."), "the abstract is set as the abstract all the same: {t}");
    assert!(!t.contains("id=\"TOC\""), "{t}");
    // A kind of the cover is printed by no document; one that is not known is a section of the front matter.
    r.document.parts.push(part("cover", "Cover", "p-cover", "Zzblurbzz: a book to read."));
    r.document.parts.push(part("authors-note", "A note", "p-note", "Zznotezz: a word before."));
    let t = written(&r, "unlisted-2.html");
    assert!(!t.contains("Zzblurbzz"), "{t}");
    assert!(at(&t, "Zznotezz") < at(&t, "Before the first section."), "{t}");
    assert!(t.contains("A note"), "{t}");

    // Deeper down, a section made from an element of a kind is set by
    // what the design says of the kind, at the level it stands at: the chapter's
    // abstract under the chapter, in the style of an abstract.
    r.document.sections.push(Section {
        level: 2,
        heading: Some(vec![crate::document::fixtures::text("Summary")]),
        blocks: vec![Block::paragraph(vec![crate::document::fixtures::text("Zzsummaryzz of the chapter.")])],
        element: Some("e-sum".into()),
        as_: Some("abstract".into()),
        printed: None,
        depth: 0,
        ..Default::default()
    });
    let t = written(&r, "unlisted-3.html");
    let heading = at(&t, "Summary</h2>");
    let block = heading + at(&t[heading..], "class=\"gk-text-abstract\"");
    assert!(at(&t, "Before the first section.") < heading && heading < block, "{t}");
    assert!(t[block..].contains("Zzsummaryzz"), "{t}");
    let docx = out.join("unlisted.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(xml.contains("Summary") && xml.contains("Zzsummaryzz"), "{xml}");
}

/// The same in the other kinds of file (of Writer see `writer.rs`): one break of the page after the
/// text of the part, none before it at the head, and one where two such
/// parts follow each other.
#[test]
fn a_part_on_a_page_of_its_own_is_the_same_in_every_kind_of_file() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let written = |r: &Request, target: Target, name: &str, inner: &str| {
        let path = out.join(name);
        export(&s.ctx(), r, target, &path, &ExportOptions::default()).unwrap();
        match (target, inner) {
            (Target::Odt, _) => writer::Read::of(&path).pages(),
            (_, "") => fs::read_to_string(&path).unwrap(),
            _ => unzip(&path, inner),
        }
    };
    let r = alone("title-page", "For the defence.", Some("dedication"));
    let empty = alone("dedication", "", None);
    let title = "Wrath and the hero";
    for (target, name, inner, page, nothing) in [
        (Target::Docx, "alone.docx", "word/document.xml", "<w:pageBreakBefore", "<w:p"),
        (Target::Odt, "alone.odt", "content.xml", "<!--page-->", "<text:p"),
        (Target::Latex, "alone.tex", "", "\\clearpage", "\\null"),
        (Target::Html, "alone.html", "", "<div class=\"gk-new-page\">", ""),
    ] {
        let t = written(&r, target, name, inner);
        let last = if target == Target::Latex { "\\maketitle" } else { title };
        let from = t.rfind(last).unwrap_or(0);
        let (defence, goddess, body) =
            (at(&t, "For the defence."), at(&t, "Next words."), at(&t, "Before the first section."));
        assert!(from < defence && defence < goddess && goddess < body, "{t}");
        assert_eq!(t[from..defence].matches(page).count(), 0, "the text on the page of the title: {t}");
        let between = t[defence..goddess].matches(page).count();
        // LaTeX makes one page of breaks beside each other.
        assert!(between == 1 || (target == Target::Latex && between == 2), "{name}: {between} in {t}");
        assert_eq!(t[goddess..body].matches(page).count(), 1, "{t}");

        // A part with nothing to print is a page all the same.
        if !nothing.is_empty() {
            let t = written(&empty, target, name, inner);
            let body = at(&t, "Before the first section.");
            let last = t[..body].rfind(page).unwrap_or_else(|| panic!("{t}"));
            assert!(t[..last].contains(nothing), "{t}");
        }
    }
    // LaTeX says where the page of nothing is.
    assert!(written(&empty, Target::Latex, "empty.tex", "").contains("\\null\n\n\\clearpage"));
    // The e-book: its style sheet breaks the page where the part ends.
    let epub = out.join("alone.epub");
    export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
    let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
    let css: String = archive.file_names().filter(|n| n.ends_with(".css")).map(|n| unzip(&epub, n)).collect();
    assert!(css.contains(".gk-new-page { break-before: page; page-break-before: always"), "{css}");
}

#[test]
fn a_reference_that_is_nowhere() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.references.remove(0);
    let html = s.work.join("nowhere.html");
    let e = export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    assert_eq!(e.missing, vec!["r1"]);
    assert!(fs::read_to_string(&html).unwrap().contains("reference not found"));
}

#[test]
fn breaks_of_the_page_and_the_column_in_every_kind_of_document() {
    use crate::document::fixtures::text;
    use crate::document::{Block, BreakKind};
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = request("chicago-author-date");
    let blocks = &mut r.document.sections[1].blocks;
    blocks.push(Block::paragraph(vec![text("At the foot of a column.")]));
    blocks.push(Block::Break { what: BreakKind::Column });
    blocks.push(Block::paragraph(vec![text("At the top of a column.")]));
    blocks.push(Block::Break { what: BreakKind::Page });
    blocks.push(Block::paragraph(vec![text("At the top of a page.")]));

    // LaTeX: both begin a page.
    let tex = out.join("breaks.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    let between = &l[at(&l, "At the foot of a column.")..at(&l, "At the top of a page.")];
    assert_eq!(between.matches("\\newpage").count(), 2, "{l}");

    // Word has a break of each.
    let docx = out.join("breaks.docx");
    let e = export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let document = unzip(&docx, "word/document.xml");
    roxmltree::Document::parse(&document).unwrap();
    assert!(document.contains("w:br w:type=\"column\"") && document.contains("<w:pageBreakBefore"), "{document}");

    // Writer: what comes after breaks it (`writer.rs`).
    let odt = out.join("breaks.odt");
    let e = export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let content = unzip(&odt, "content.xml");
    assert!(
        ["page", "column"].iter().all(|what| content.contains(&format!("fo:break-before=\"{what}\""))),
        "{content}"
    );

    // A page of the web is told by its style; Markdown as TeX writes it.
    let html = out.join("breaks.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("break-before: page") && h.contains("break-before: column"), "{h}");
    let md = out.join("breaks.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.contains("\\newpage") && !m.contains("break-before"), "{m}");
}

#[test]
fn the_ground_of_words_is_set_in_every_kind_of_document_wherever_it_stands() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = request("chicago-author-date");
    let marked: Vec<crate::document::Block> = serde_json::from_value(serde_json::json!([
        { "kind": "paragraph", "name": "text", "content": [
            { "kind": "text", "text": "Marked in the text", "marks": { "ground": { "value": "#a5d8ff" } } }
        ] },
        { "kind": "paragraph", "name": "text", "content": [
            { "kind": "text", "text": "And ", "marks": {} },
            { "kind": "text", "text": "this stands on yellow", "marks": { "ground": { "value": "#FFE066" } } },
            { "kind": "text", "text": " and ", "marks": {} },
            { "kind": "text", "text": "this bold on green", "marks": {
                "ground": { "value": "#b7eb8f" }, "strong": true
            } },
            { "kind": "text", "text": ".", "marks": {} }
        ] }
    ]))
    .unwrap();
    r.document.sections[1].blocks.extend(marked);

    // LaTeX: by the document's own command, which the header has only where it is needed.
    let tex = out.join("ground.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\newcommand{\\gkground}[2]"), "{l}");
    assert!(l.contains("\\gkground{FFE066}{this stands on yellow}"), "{l}");
    assert!(l.contains("\\gkground{B7EB8F}{\\textbf{this bold on green}}"), "{l}");
    assert!(l.contains("\\gkground{A5D8FF}{Marked in the text}"), "{l}");
    let plain = out.join("plain.tex");
    export(&s.ctx(), &request("chicago-author-date"), Target::Latex, &plain, &ExportOptions::default()).unwrap();
    assert!(!fs::read_to_string(&plain).unwrap().contains("gkground"));

    // A page of the web.
    let html = out.join("ground.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("<span style=\"background-color: #ffe066\">this stands on yellow</span>"), "{h}");
    assert!(h.contains("<span style=\"background-color: #b7eb8f\"><strong>this bold on green</strong></span>"), "{h}");
    assert!(h.contains("<span style=\"background-color: #a5d8ff\">Marked in the text</span>"), "{h}");

    // Word and Writer: in a style made for it.
    let docx = out.join("ground.docx");
    let e = export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let styles = unzip(&docx, "word/styles.xml");
    roxmltree::Document::parse(&styles).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(document.contains("<w:rStyle w:val=\"HighlightFFE066\""), "{document}");
    assert!(styles.contains("w:val=\"Highlight FFE066\"") && styles.contains("w:fill=\"FFE066\""), "{styles}");
    assert!(styles.contains("w:val=\"Highlight B7EB8F\""), "{styles}");
    assert!(styles.contains("w:val=\"Highlight A5D8FF\"") && document.contains("HighlightA5D8FF"), "{styles}");
    let odt = out.join("ground.odt");
    let e = export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let styles = unzip(&odt, "styles.xml");
    roxmltree::Document::parse(&styles).unwrap();
    assert!(styles.contains("fo:background-color=\"#ffe066\""), "{styles}");

    // Markdown has the words alone.
    let md = out.join("ground.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.contains("this stands on yellow") && !m.contains("ffe066"), "{m}");
}

#[test]
fn an_anonymous_document_leaves_the_authors_out_of_what_latex_and_html_say_of_themselves() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_parts();
    // Named: the PDF's properties and the page's head name the author.
    let tex = out.join("named.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    assert!(fs::read_to_string(&tex).unwrap().contains("pdfauthor={A. Scholar}"));
    let html = out.join("named.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let page = fs::read_to_string(&html).unwrap();
    assert!(page.contains("<meta name=\"author\" content=\"A. Scholar\""), "{page}");

    // Anonymous: neither says who wrote it, on the page or off it.
    r.document.anonymous = true;
    let tex = out.join("anonymous.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(!l.contains("pdfauthor"), "{l}");
    assert!(!l.contains("A. Scholar"), "{l}");
    assert!(l.contains("pdftitle={Wrath and the hero}"), "the title is still said: {l}");
    let html = out.join("anonymous.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let page = fs::read_to_string(&html).unwrap();
    assert!(!page.contains("A. Scholar"), "{page}");
    assert!(!page.contains("name=\"author\""), "{page}");
}

/// A document of a tree with no element of the kind title page has no
/// title at its head in any kind of file, though its type has a title
/// page among its parts; and every kind of file still carries the title
/// as its own, where it has a place for it outside its pages (record 0181).
#[test]
fn a_document_without_a_title_page_carries_its_title_and_prints_none() {
    use crate::document::Placed;
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_parts();
    r.document.parts.clear();
    r.document.order = Some(vec![Placed::Sections(0, r.document.sections.len())]);
    r.key = "untitled-tree".into();
    let title = "Wrath and the hero";
    let file = |target: Target, name: &str| {
        let path = out.join(name);
        export(&s.ctx(), &r, target, &path, &ExportOptions::default()).unwrap();
        path
    };
    // LaTeX: the PDF's properties, and no title of the class's own.
    let l = fs::read_to_string(file(Target::Latex, "plain.tex")).unwrap();
    assert!(l.contains(&format!("pdftitle={{{title}}}")), "{l}");
    assert!(!l.contains("\\maketitle"), "{l}");
    // Word and Writer: in the file's properties, in no style of the title.
    let docx = file(Target::Docx, "plain.docx");
    assert!(!unzip(&docx, "word/document.xml").contains("w:val=\"Title\""));
    assert!(unzip(&docx, "docProps/core.xml").contains(&format!("<dc:title>{title}</dc:title>")));
    let odt = file(Target::Odt, "plain.odt");
    assert!(!unzip(&odt, "content.xml").contains("text:style-name=\"Title\""));
    assert!(unzip(&odt, "meta.xml").contains(&format!("<dc:title>{title}</dc:title>")));
    // The web: in the page's head, with no title block of Pandoc's own.
    let h = fs::read_to_string(file(Target::Html, "plain.html")).unwrap();
    assert!(h.contains(&format!("<title>{title}</title>")), "{h}");
    assert!(!h.contains("title-block-header") && !h.contains("class=\"gk-title\""), "{h}");
    assert!(!h.contains("class=\"gk-front\""), "{h}");
    // The e-book: in its package, and on no page of it.
    let epub = file(Target::Epub, "plain.epub");
    let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
    let names: Vec<String> = archive.file_names().map(str::to_owned).collect();
    let text: String = names.iter().filter(|n| n.starts_with("EPUB/text/")).map(|n| unzip(&epub, n)).collect();
    assert!(!text.contains("class=\"gk-title\"") && !text.contains("title-block"), "{text}");
    assert!(unzip(&epub, "EPUB/content.opf").contains(&format!("{title}</dc:title>")));
    // Markdown: as metadata at its head, which is no page.
    let m = fs::read_to_string(file(Target::Markdown, "plain.md")).unwrap();
    assert!(m.starts_with("---") && m.contains(&format!("title: {title}")), "{m}");
    assert!(!m.contains("gk-front"), "{m}");
}

#[test]
fn a_making_that_is_stopped_writes_nothing() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let r = request("chicago-author-date");
    let path = out.join("stopped.docx");
    let stop = AtomicBool::new(true);
    let stopped = export_until(&s.ctx(), &r, Target::Docx, &path, &ExportOptions::default(), &stop);
    assert!(matches!(stopped, Err(Error::Refused { kind, .. }) if kind == tools::STOPPED), "{stopped:?}");
    assert!(!path.exists());
}

#[test]
fn a_number_given_on_a_later_line_of_a_paragraph_stands_beside_that_line() {
    use crate::document::Numbering;
    use crate::document::fixtures::{lines, mark};
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    // A text paragraph of three lines, as a play's lines are often
    // written: a number given by hand on the second only.
    r.document.sections[1].blocks = vec![
        lines(
            "text",
            vec![
                (None, "Ismene, my sister, true child of my mother,"),
                (Some(mark().number("7").shown().done()), "what evil is there of all"),
                (None, "that Zeus does not bring to pass for us two?"),
            ],
        )
        .numbered(Numbering::Counted, Some(5), None),
    ];
    let tex = s.work.join("later.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\linenumberleft{7}what evil is there of all"), "{l}");
    assert_eq!(l.matches("\\linenumberleft{").count(), 1, "{l}");
}

#[test]
fn a_sample_of_a_style() {
    let Some(s) = setup() else { return };
    let references = sample().references;
    let author_date = s.styles.read("chicago-author-date").unwrap();
    let html = style_sample(&s.ctx(), &author_date, &references, Some("en-GB")).unwrap();
    assert!(html.contains("id=\"gk-sample-1\""), "{html}");
    assert!(html.contains("(Nagy 1979)"), "{html}");
    assert!(html.contains("(Nagy 1979, 45)"));
    assert!(html.contains("id=\"refs\""));
    assert!(html.contains("csl-entry"));

    // A style with notes: the notes stand where they are made.
    let notes = s.styles.read("chicago-notes-bibliography").unwrap();
    let html = style_sample(&s.ctx(), &notes, &references, None).unwrap();
    assert!(html.contains("class=\"gk-note\""), "{html}");
    assert!(!html.contains("footnote-ref"));

    // A style that is broken says so.
    let broken = author_date.replace("</style>", "");
    assert!(style_sample(&s.ctx(), &broken, &references, None).is_err());
}

#[test]
fn works_and_a_citation_as_a_style_writes_them() {
    use crate::document::{CiteItem, CiteMode};
    let Some(s) = setup() else { return };
    let references = sample().references;
    let first = references[0].id.clone();
    let item = |locator: Option<&str>| CiteItem {
        id: first.clone(),
        locator: locator.map(str::to_owned),
        ..Default::default()
    };

    // The works alone: the entries of the bibliography, one for each, and no more.
    let html = style_written(&s.ctx(), "chicago-author-date", None, &references, None, Some("en-GB")).unwrap();
    assert_eq!(html.matches("class=\"csl-entry\"").count(), references.len(), "{html}");
    assert!(html.contains("Nagy, Gregory. 1979."), "{html}");
    assert!(html.contains("<em>The Best of the"), "{html}");
    let one = style_written(&s.ctx(), "chicago-author-date", None, &references[..1], None, None).unwrap();
    assert_eq!(one.matches("class=\"csl-entry\"").count(), 1, "{one}");

    // A citation alone, as the first of a document: in the line, and with the author in the sentence.
    let cited = Cited { items: vec![item(Some("45"))], mode: CiteMode::Normal };
    let html = style_written(&s.ctx(), "chicago-author-date", None, &references, Some(&cited), Some("en-GB")).unwrap();
    assert!(html.contains("id=\"gk-sample-1\""), "{html}");
    assert!(html.contains("(Nagy 1979, 45)"), "{html}");
    assert!(!html.contains("id=\"gk-sample-2\""), "{html}");
    let intext = Cited { items: vec![item(None)], mode: CiteMode::Intext };
    let html = style_written(&s.ctx(), "chicago-author-date", None, &references, Some(&intext), None).unwrap();
    assert!(html.contains("Nagy (1979)"), "{html}");

    // In a style with notes, the citation is the note, whole as a first one is.
    let html = style_written(&s.ctx(), "chicago-notes-bibliography", None, &references, Some(&cited), None).unwrap();
    assert!(html.contains("class=\"gk-note\""), "{html}");
    assert!(html.contains("Gregory Nagy, <em>The Best of the"), "{html}");
    assert!(html.contains("45."), "{html}");

    // A work that nothing has is said to be lacking, not written as a question mark.
    let gone = Cited { items: vec![CiteItem { id: "nowhere".into(), ..Default::default() }], mode: CiteMode::Normal };
    let e = style_written(&s.ctx(), "chicago-author-date", None, &references, Some(&gone), None).unwrap_err();
    assert_eq!(e.kind(), "not-found", "{e}");
    let bare = [crate::document::CarriedReference { id: "nowhere".into(), ..Default::default() }];
    let e = style_written(&s.ctx(), "chicago-author-date", None, &bare, None, None).unwrap_err();
    assert_eq!(e.kind(), "not-found", "{e}");
}

/// A document is set with the style it holds, never with the computer's
/// style of the same id; a text that is no style is set aside for the
/// style used where none can be read, and said (record 0183).
#[test]
fn a_document_is_set_with_the_style_it_holds() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let html = |r: &Request, name: &str| {
        let path = out.join(format!("{name}.html"));
        let made = export(&s.ctx(), r, Target::Html, &path, &ExportOptions::default()).unwrap();
        (fs::read_to_string(&path).unwrap(), made.warnings)
    };
    // As the computer has the style of the id: in notes.
    let mut r = request("chicago-notes-bibliography");
    let (computer, _) = html(&r, "computer");
    assert!(computer.contains("Gregory Nagy, <em>The Best"), "{computer}");
    // As the document holds it, under the same id: by author and date.
    r.style_xml = Some(s.styles.shape("author-date").unwrap());
    let (held, said) = html(&r, "held");
    assert!(held.contains("(Nagy 1979, 73)"), "{held}");
    assert!(!held.contains("Gregory Nagy, <em>The Best"), "{held}");
    assert!(said.is_empty(), "{said:?}");
    // What a style says of itself is the held text's: the citation stands before the stop.
    assert_eq!(r.style_summary(&s.styles).unwrap().kind, "author-date");
    // A text that is no style: the style used where none can be read, and a word of it.
    r.style_xml = Some("<html/>".into());
    let (fallen, said) = html(&r, "fallen");
    assert!(fallen.contains("(Nagy, 1979, p. 73)"), "{fallen}");
    assert_eq!(said.len(), 1, "{said:?}");
    assert_eq!(r.style_summary(&s.styles).unwrap().id, crate::styles::FALLBACK);
    // What is copied of a citation is written by the held text too.
    let cited = Cited {
        items: vec![crate::document::CiteItem { id: "r1".into(), locator: Some("45".into()), ..Default::default() }],
        mode: crate::document::CiteMode::Normal,
    };
    let numbers = s.styles.shape("numeric").unwrap();
    let written =
        style_written(&s.ctx(), "chicago-notes-bibliography", Some(&numbers), &sample().references, Some(&cited), None)
            .unwrap();
    assert!(written.contains("[1, p. 45]"), "{written}");
}

/// The three shapes a new style begins from (record 0183) each set a
/// book, a chapter in an edited book, an article, a thesis, a web page,
/// and a book with an editor or a translator, with et al., the letters
/// after a year of one author, and a locator.
#[test]
fn the_shapes_set_the_usual_kinds_of_work() {
    use crate::document::fixtures::reference;
    use crate::document::{CiteItem, CiteMode};
    let Some(s) = setup() else { return };
    let works = vec![
        reference(
            "b1",
            "nagy1979",
            "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the {Achaeans}}, publisher={Johns Hopkins University Press}, location={Baltimore}, date={1979}}",
        ),
        reference(
            "b2",
            "nagy1979b",
            "@book{nagy1979b, author={Nagy, Gregory}, title={Comparative Studies in {Greek} and {Indic} Meter}, publisher={Harvard University Press}, location={Cambridge, MA}, date={1979}}",
        ),
        reference(
            "c1",
            "west2001",
            "@incollection{west2001, author={West, M. L.}, title={The Fragmentary Homeric Hymn to {Dionysus}}, booktitle={Homeric Hymns}, editor={Faulkner, Andrew and Smith, Jane}, publisher={Oxford University Press}, location={Oxford}, date={2001}, pages={12--34}}",
        ),
        reference(
            "a1",
            "west1988",
            "@article{west1988, author={West, M. L. and Janko, Richard and Kirk, G. S. and Hainsworth, Bryan}, title={The Rise of the {Greek} Epic}, journaltitle={Journal of Hellenic Studies}, volume={108}, number={2}, date={1988}, pages={151--172}, doi={10.2307/632637}}",
        ),
        reference(
            "t1",
            "berge2010",
            "@thesis{berge2010, author={Berge, Robert}, title={Wrath and the Hero}, type={phdthesis}, institution={University of Oslo}, date={2010}}",
        ),
        reference(
            "w1",
            "perseus",
            "@online{perseus, author={Crane, Gregory}, title={The {Perseus} Digital Library}, organization={Tufts University}, url={https://www.perseus.tufts.edu}, date={2020}}",
        ),
        reference(
            "e1",
            "faulkner2011",
            "@collection{faulkner2011, editor={Faulkner, Andrew}, title={The {Homeric} Hymns}, publisher={Oxford University Press}, location={Oxford}, date={2011}}",
        ),
        reference(
            "h1",
            "lattimore1951",
            "@book{lattimore1951, translator={Lattimore, Richmond}, title={The {Iliad} of {Homer}}, publisher={University of Chicago Press}, location={Chicago}, date={1951}}",
        ),
    ];
    let at = |id: &str, locator: Option<&str>| Cited {
        items: vec![CiteItem { id: id.into(), locator: locator.map(str::to_owned), ..Default::default() }],
        mode: CiteMode::Normal,
    };
    // The words of what was written, without its tags: italics are said as `_…_`.
    let words = |html: &str| {
        let html = html.replace("<em>", "_").replace("</em>", "_");
        let mut out = String::new();
        let mut inside = false;
        for c in html.chars() {
            match c {
                '<' => inside = true,
                '>' => inside = false,
                c if !inside => out.push(c),
                _ => {}
            }
        }
        out.replace("&amp;", "&")
    };
    let written = |shape: &str, cited: Option<&Cited>| {
        let xml = s.styles.shape(shape).unwrap();
        assert!(crate::styles::check_style(&xml).is_ok(), "{shape}");
        words(&style_written(&s.ctx(), shape, Some(&xml), &works, cited, Some("en-US")).unwrap())
    };

    // By author and date.
    let all = written("author-date", None);
    for said in [
        "(Nagy 1979a)",
        "(Nagy 1979b)",
        "(West et al. 1988)",
        "Nagy, Gregory. 1979a.",
        "Baltimore: Johns Hopkins University Press",
        "“The Fragmentary Homeric Hymn to Dionysus.” In _Homeric Hymns_, edited by Andrew Faulkner and Jane Smith, 12–34. Oxford: Oxford University Press.",
        "_Journal of Hellenic Studies_ 108 (2): 151–172. https://doi.org/10.2307/632637",
        "_Wrath and the Hero_. PhD thesis, University of Oslo.",
        "“The Perseus Digital Library.” Tufts University. https://www.perseus.tufts.edu",
        "Faulkner, Andrew, ed. 2011.",
        "Lattimore, Richmond, trans. 1951.",
    ] {
        assert!(all.contains(said), "{said}\n{all}");
    }
    assert!(written("author-date", Some(&at("b1", Some("45")))).contains("(Nagy 1979, 45)"));

    // By numbers.
    let all = written("numeric", None);
    for said in [
        "[1]",
        "[8]",
        "Gregory Nagy. _The Best of the Achaeans_. Baltimore: Johns Hopkins University Press, 1979.",
        "_Journal of Hellenic Studies_ 108, no. 2 (1988): 151–172.",
        "Andrew Faulkner, ed.",
    ] {
        assert!(all.contains(said), "{said}\n{all}");
    }
    assert!(written("numeric", Some(&at("b1", Some("45")))).contains("[1, p. 45]"));

    // In notes: the note whole, and the bibliography.
    let all = written("note", None);
    for said in [
        "Gregory Nagy, _The Best of the Achaeans_ (Baltimore: Johns Hopkins University Press, 1979)",
        "M. L. West et al., “The Rise of the Greek Epic,” _Journal of Hellenic Studies_ 108, no. 2 (1988)",
        "in _Homeric Hymns_, edited by Andrew Faulkner and Jane Smith (Oxford: Oxford University Press, 2001)",
        "Robert Berge, _Wrath and the Hero_ (PhD thesis, University of Oslo, 2010)",
        "Nagy, Gregory. _The Best of the Achaeans_. Baltimore: Johns Hopkins University Press, 1979.",
    ] {
        assert!(all.contains(said), "{said}\n{all}");
    }
    let one = written("note", Some(&at("a1", Some("160"))));
    assert!(one.contains("(1988): 160, https://doi.org/10.2307/632637."), "{one}");
}

#[test]
fn works_as_entries_each_told_apart_by_its_key() {
    let Some(s) = setup() else { return };
    let mut references = sample().references;
    references.push(crate::document::CarriedReference { id: "nowhere".into(), ..Default::default() });
    let entries = style_entries(&s.ctx(), "chicago-author-date", &references, Some("en-GB")).unwrap();
    // Each work that something has, by the key that names its block; the one nothing has, left out.
    assert_eq!(entries.keys.len(), references.len() - 1, "{:?}", entries.keys);
    assert!(!entries.keys.contains_key("nowhere"));
    for (id, key) in &entries.keys {
        assert!(entries.html.contains(&format!("id=\"ref-{key}\"")), "{id} as {key}: {}", entries.html);
    }
    let nagy = &entries.keys[&references[0].id];
    let at = entries.html.find(&format!("id=\"ref-{nagy}\"")).unwrap();
    assert!(entries.html[at..].contains("Nagy, Gregory. 1979."), "{}", entries.html);
}

#[test]
fn a_list_to_tick_in_every_kind_of_document() {
    use crate::document::Block;
    use crate::document::fixtures::text;
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = request("chicago-author-date");
    let blocks = &mut r.document.sections[1].blocks;
    blocks.push(Block::of_kind("todo", vec![text("Zzopenzz")]));
    blocks.push(Block::of_kind("todo", vec![text("Zzticked")]).ticked(true));
    blocks.push(Block::of_kind("todo", vec![text("Zzwithinzz")]).indented(1));

    let tex = out.join("todo.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("Zzopenzz") && l.contains("Zzticked"), "{l}");
    assert!(!l.contains("☐ Zzopenzz"), "LaTeX is given a box it can set, not the sign: {l}");

    let md = out.join("todo.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.contains("[ ] Zzopenzz") && m.contains("[x] Zzticked"), "{m}");

    let docx = out.join("todo.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    // Word is given the box as the sign of the point, as Pandoc writes a list to tick.
    let document = unzip(&docx, "word/document.xml");
    assert!(document.contains(">Zzopenzz<") && !document.contains("☐"), "{document}");
    let numbering = unzip(&docx, "word/numbering.xml");
    assert!(numbering.contains("w:val=\"☐\"") && numbering.contains("w:val=\"☑\""), "{numbering}");
}

#[test]
fn counting_words() {
    let d = sample();
    assert_eq!(count_words(&d, false), 22);
    assert_eq!(count_words(&d, true), 25);

    // What is said of a figure is counted, and a formula in the line is a word.
    let mut d = d;
    d.sections[1].blocks.push(crate::document::Block::Figure {
        id: String::new(),
        align: None,
        wrap: None,
        file: "a".repeat(64),
        extension: "png".into(),
        name: "vase.png".into(),
        caption: vec![crate::document::fixtures::text("A vase, seen from above")],
        alt: "not counted".into(),
        width: 100,
        label: Some("figure".into()),
    });
    d.sections[1].blocks.push(crate::document::Block::Equation {
        align: None,
        id: String::new(),
        tex: "a = b".into(),
        label: Some("equation".into()),
    });
    d.sections[1].blocks.push(crate::document::Block::paragraph(vec![
        crate::document::fixtures::text("where"),
        Inline::Math { tex: "x".into() },
    ]));
    assert_eq!(count_words(&d, false), 22 + 5 + 2);
}

#[test]
fn files_of_figures_that_cannot_be_placed_are_said_to_be_that() {
    let tmp = tempfile::tempdir().unwrap();
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let styles = Styles::new(&resources, &tmp.path().join("styles"));
    let tools = Tools::default();
    let store = tmp.path().join("library");
    let vase = add_picture(&store, "vase.png", &crate::library::figures::fixtures::PNG);
    let ctx = Context {
        tools: &tools,
        resources: &resources,
        styles: &styles,
        library: None,
        work: tmp.path().join("w"),
        pictures: Some(&store),
    };
    let mut request = request("apa");
    request.document.sections[1].blocks.push(Block::Figure {
        id: String::new(),
        align: None,
        wrap: None,
        file: vase.hash.clone(),
        extension: "png".into(),
        name: "vase.png".into(),
        caption: Vec::new(),
        alt: String::new(),
        width: 100,
        label: Some("figure".into()),
    });
    let into = tmp.path().join("made");
    fs::create_dir_all(&into).unwrap();
    let placed = place_files(&ctx, &request, &into, "files", false);
    assert_eq!(placed.present.len(), 1);
    assert!(placed.remark().is_none());

    // Where the folder of the files cannot be made, that is said, and why.
    fs::write(into.join("blocked"), "a file where the folder would be").unwrap();
    let placed = place_files(&ctx, &request, &into, "blocked", false);
    assert!(placed.present.is_empty());
    let remark = placed.remark().unwrap();
    assert!(remark.starts_with("The file of an image could not be put where the document is made"), "{remark}");
    assert!(remark.contains("blocked"), "{remark}");
}

#[test]
fn an_anonymized_document_places_its_pictures_without_what_they_say_of_themselves() {
    use crate::library::figures::fixtures::{exif_tags, photograph, says_nothing_of_where_or_with_what};
    let tmp = tempfile::tempdir().unwrap();
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let styles = Styles::new(&resources, &tmp.path().join("styles"));
    let tools = Tools::default();
    let store = tmp.path().join("library");
    let photo = add_picture(&store, "photo.jpg", &photograph(1));
    let large = add_picture(&store, "large.jpg", &large_photograph());
    let drawing = add_picture(
        &store,
        "drawing.svg",
        b"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"10\" height=\"10\"><!-- by Someone --><metadata>\
          <dc:creator>Someone</dc:creator></metadata><rect width=\"10\" height=\"10\"/></svg>",
    );
    let ctx = Context {
        tools: &tools,
        resources: &resources,
        styles: &styles,
        library: None,
        work: tmp.path().join("w"),
        pictures: Some(&store),
    };
    let mut request = request("apa");
    request.document.sections[1].blocks.extend([
        figure_of(&photo, "jpg"),
        figure_of(&large, "jpg"),
        figure_of(&drawing, "svg"),
    ]);
    let stored = |view: &crate::library::FileView| {
        fs::read(crate::library::figures::file_of(&store, &view.hash).unwrap()).unwrap()
    };
    assert!(exif_tags(&stored(&photo)).unwrap().contains(&exif::Tag::GPSLatitude));
    let into = tmp.path().join("made");
    fs::create_dir_all(&into).unwrap();
    let placed_file = |folder: &str, view: &crate::library::FileView, extension: &str| {
        fs::read(into.join(folder).join(format!("{}.{extension}", view.hash))).unwrap()
    };
    let says_nothing = |folder: &str| {
        for (view, extension) in [(&photo, "jpg"), (&large, "jpg"), (&drawing, "svg")] {
            says_nothing_of_where_or_with_what(&placed_file(folder, view, extension));
        }
    };
    let as_stored = |folder: &str| {
        for (view, extension) in [(&photo, "jpg"), (&large, "jpg"), (&drawing, "svg")] {
            assert_eq!(placed_file(folder, view, extension), stored(view), "{}", view.name);
        }
    };

    // What is given away: without, then as they are, then without again,
    // in the same folder, as a document is exported again and again.
    request.document.anonymous = true;
    let placed = place_files(&ctx, &request, &into, "files", false);
    assert_eq!((placed.present.len(), placed.name.as_str()), (3, "files"));
    says_nothing("files");
    request.document.anonymous = false;
    place_files(&ctx, &request, &into, "files", false);
    as_stored("files");
    request.document.anonymous = true;
    place_files(&ctx, &request, &into, "files", false);
    says_nothing("files");

    // For LaTeX the drawing is a PDF of one page, drawn as the pages draw it, and says nothing of who made it either.
    let placed = place_files(&ctx, &request, &into, "latex", true);
    assert!(placed.present.contains(&format!("{}.pdf", drawing.hash)), "{:?}", placed.present);
    assert!(!into.join("latex").join(format!("{}.svg", drawing.hash)).exists());
    let pdf = placed_file("latex", &drawing, "pdf");
    assert!(pdf.starts_with(b"%PDF-"));
    assert!(!String::from_utf8_lossy(&pdf).contains("Someone"));
    says_nothing_of_where_or_with_what(&placed_file("latex", &photo, "jpg"));
}

#[test]
fn a_missing_program_is_named() {
    let tmp = tempfile::tempdir().unwrap();
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let styles = Styles::new(&resources, &tmp.path().join("styles"));
    let tools = Tools::default();
    let ctx = Context {
        tools: &tools,
        resources: &resources,
        styles: &styles,
        library: None,
        work: tmp.path().join("w"),
        pictures: None,
    };
    let to = tmp.path().join("missing.docx");
    let e = export(&ctx, &request("apa"), Target::Docx, &to, &ExportOptions::default()).unwrap_err();
    assert_eq!(e.kind(), "missing-program");
    assert_eq!(e.to_string(), "Pandoc is not installed or could not be found");
}

#[test]
fn the_order_of_the_parts_is_the_templates() {
    let r = with_parts();
    let names = |template: &Template| -> Vec<String> {
        order(template, &r.document)
            .iter()
            .map(|i| match i {
                Item::Made(p, _) => format!("{p:?}"),
                Item::Body(_) => "Body".to_owned(),
                Item::Part(p) => format!("{}:{}", p.as_, p.element.as_deref().unwrap_or("")),
            })
            .collect()
    };
    // The second abstract is printed as the first; the dedication, which the
    // template does not list, is printed by its place, before the body.
    assert_eq!(
        names(&r.template),
        [
            "TitlePage",
            "abstract:p-abs",
            "abstract:p-abs2",
            "Keywords",
            "Contents",
            "dedication:p-ded",
            "Body",
            "appendix:p-app",
            "acknowledgements:p-ack",
            "Notes",
            "Bibliography"
        ]
    );
    // A template that lists no kind: the front matter before the body,
    // the back matter after what is listed.
    assert_eq!(
        names(&with_title_page()),
        [
            "TitlePage",
            "dedication:p-ded",
            "abstract:p-abs",
            "abstract:p-abs2",
            "Body",
            "Notes",
            "Bibliography",
            "appendix:p-app",
            "acknowledgements:p-ack"
        ]
    );
    // The plain document lists the text and the notes, and suggests no part.
    assert_eq!(
        names(&Template::plain()),
        [
            "dedication:p-ded",
            "abstract:p-abs",
            "abstract:p-abs2",
            "Body",
            "Notes",
            "appendix:p-app",
            "acknowledgements:p-ack"
        ]
    );
    // A template that lists no body has it after what it lists; a part listed twice is printed once.
    let odd = Template {
        contents: vec![
            ContentsItem::Kind { kind: "appendix".into() },
            ContentsItem::Kind { kind: "appendix".into() },
            ContentsItem::Part { part: GeneratedPart::TitlePage },
        ],
        ..Template::plain()
    };
    assert_eq!(
        names(&odd),
        [
            "appendix:p-app",
            "TitlePage",
            "dedication:p-ded",
            "abstract:p-abs",
            "abstract:p-abs2",
            "Body",
            "acknowledgements:p-ack"
        ]
    );
}

/// A part on a page of its own holds what is made of it and then its
/// text, and what follows begins on the next page, whatever it is and
/// whether the part has a text or not (record 0190).
#[test]
fn a_part_on_a_page_of_its_own_holds_what_it_makes_and_its_text_and_nothing_more() {
    let Some(s) = setup() else { return };
    let body = "Before the first section.";
    for (kind, words, next, first) in [
        ("title-page", "", None, vec!["Wrath and the hero"]),
        ("title-page", "For the defence.", None, vec!["Wrath and the hero", "For the defence."]),
        ("title-page", "", Some("abstract"), vec!["Wrath and the hero"]),
        ("title-page", "For the defence.", Some("keywords"), vec!["Wrath and the hero", "For the defence."]),
        ("title-page", "For the defence.", Some("dedication"), vec!["Wrath and the hero", "For the defence."]),
        ("half-title", "The first volume.", None, vec!["Wrath and the hero", "The first volume."]),
        ("dedication", "", None, vec![]),
        ("dedication", "For the goddess.", Some("abstract"), vec!["For the goddess."]),
        ("contents", "Where things are.", None, vec!["Its name", "Where things are."]),
        ("abstract", "What it is.", None, vec!["What it is."]),
    ] {
        let pages = pages_in(&s, &alone(kind, words, next));
        let told = format!("{kind}, {words:?}, then {next:?}: {pages:?}");
        assert_eq!(pages.len(), if next == Some("dedication") { 3 } else { 2 }, "{told}");
        assert!(first.iter().all(|w| pages[0].contains(w)), "{told}");
        assert!(!pages[0].contains("Next words.") && !pages[0].contains("Keywords"), "{told}");
        assert!(!pages[0].contains("Abstract") || kind == "abstract", "{told}");
        assert!(!pages[0].contains(body) && pages[pages.len() - 1].contains(body), "{told}");
        if next.is_some() {
            assert!(pages[1].contains("Next words."), "{told}");
        }
    }

    // In the middle of a document it begins its page too.
    use crate::document::Placed;
    let mut r = alone("title-page", "For the defence.", Some("acknowledgements"));
    let n = r.document.sections.len();
    r.document.order = Some(vec![Placed::Sections(0, n), Placed::Part(0), Placed::Part(1)]);
    let pages = pages_in(&s, &r);
    assert_eq!(pages.len(), 3, "{pages:?}");
    assert!(pages[1].contains("Wrath and the hero") && pages[1].contains("For the defence."), "{pages:?}");
    assert!(!pages[1].contains(body) && pages[2].contains("Next words."), "{pages:?}");

    // Deeper down, under an element of the text: the same.
    let mut r = alone("title-page", "", None);
    r.document.parts.clear();
    let deep = |element: &str, kind: Option<&str>, words: &str| Section {
        level: 2,
        depth: 2,
        heading: Some(vec![crate::document::fixtures::text(element)]),
        blocks: vec![crate::document::Block::paragraph(vec![crate::document::fixtures::text(words)])],
        element: Some(element.into()),
        as_: kind.map(str::to_owned),
        made: kind.map(|_| crate::document::Made { of: (0, n + 2), about: None }),
        ..Section::default()
    };
    r.document.sections.push(deep("second-title", Some("title-page"), "For the defence."));
    r.document.sections.push(deep("After", None, "After it."));
    r.document.order = Some(vec![Placed::Sections(0, n + 2)]);
    r.key = "alone-deeper".into();
    let pages = pages_in(&s, &r);
    assert_eq!(pages.len(), 3, "{pages:?}");
    assert!(pages[1].contains("Wrath and the hero") && pages[1].contains("For the defence."), "{pages:?}");
    assert!(!pages[1].contains("After it.") && pages[2].contains("After it."), "{pages:?}");
}

/// In a document of a tree the title page stands where its element does, and
/// nowhere where none does, whatever the type suggests (record 0181).
#[test]
fn the_title_page_stands_where_its_element_does() {
    use crate::document::Placed;
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    let title = r.document.title_plain();
    let n = r.document.sections.len();
    r.template = article();
    r.document.parts = vec![part("title-page", "Title page", "tp", "")];
    r.document.order = Some(vec![Placed::Sections(0, n), Placed::Part(0)]);
    r.key = "title-after".into();
    let words = pages_in(&s, &r).join(" ");
    assert!(at(&words, "Before the first section.") < at(&words, &title), "{words}");
    r.document.order = Some(vec![Placed::Sections(0, n)]);
    r.key = "title-none".into();
    let words = pages_in(&s, &r).join(" ");
    assert!(!words.contains(&title), "{words}");
}

#[test]
fn headings_are_numbered_level_by_level_in_every_document() {
    use crate::document::fixtures::text;
    use crate::document::{Block, Section};
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    let section = |level: u8, heading: &str| Section {
        level,
        heading: Some(vec![text(heading)]),
        blocks: vec![Block::paragraph(vec![text("Words.")])],
        element: Some(heading.to_lowercase()),
        as_: None,
        printed: None,
        depth: 0,
        ..Default::default()
    };
    r.document.sections = vec![section(1, "One"), section(2, "Inner"), section(1, "Two")];
    r.says(json!({"styles": {"heading-1": {"numbered": true, "sign": "I"}}}));
    r.key = "numbered-levels".into();
    // Word and LaTeX: the numbers written into the headings by the core.
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let docx = out.join("numbered.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(at(&document, ">II<") < at(&document, "Two"), "{document}");
    assert!(!document.contains(">1<"), "{document}");
    let tex = out.join("numbered.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("I One") && l.contains("II Two"), "{l}");
    assert!(l.contains("\\subsection{Inner}"), "the second level is not numbered: {l}");
    assert!(!l.contains("\\thesection"), "LaTeX numbers nothing itself: {l}");
}

#[test]
fn chapters_counted_through_the_parts_in_every_document() {
    // Three parts in roman, their chapters 1 to 6 counted on through the
    // document, the sections under them 4.1 (ADR 0078): written into the headings.
    use crate::document::fixtures::text;
    use crate::document::{Block, Section};
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    let section = |level: u8, heading: &str| Section {
        level,
        heading: Some(vec![text(heading)]),
        blocks: vec![Block::paragraph(vec![text("Words.")])],
        element: Some(heading.to_lowercase()),
        as_: None,
        printed: None,
        depth: 0,
        ..Default::default()
    };
    r.document.sections = vec![
        section(1, "One"),
        section(2, "Alpha"),
        section(3, "Deep"),
        section(2, "Beta"),
        section(1, "Two"),
        section(2, "Gamma"),
        section(3, "Deeper"),
        section(2, "Delta"),
        section(1, "Three"),
        section(2, "Epsilon"),
        section(2, "Zeta"),
    ];
    r.says(json!({
        "levels": ["part", "chapter", "section"],
        "styles": {
            "heading-part": {"based": "heading", "sign": "I"},
            "heading-chapter": {"based": "heading", "sign": "1"},
            "heading-section": {"based": "heading", "sign": "1.1"},
        },
        "parts": {
            "part": {"numbered": "always"},
            "chapter": {"numbered": "always"},
            "section": {"numbered": "always", "again": "chapter"},
        },
    }));
    r.key = "counted-through".into();
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let tex = out.join("counted-through.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    for heading in [
        "I One",
        "1 Alpha",
        "1.1 Deep",
        "2 Beta",
        "II Two",
        "3 Gamma",
        "3.1 Deeper",
        "4 Delta",
        "III Three",
        "5 Epsilon",
        "6 Zeta",
    ] {
        assert!(l.contains(&format!("{{{heading}}}")), "{heading}: {l}");
    }
    let docx = out.join("counted-through.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(
        at(&document, ">4<") < at(&document, "Delta") && at(&document, "Delta") < at(&document, ">III<"),
        "{document}"
    );
    assert!(!document.contains(">II.3<") && !document.contains(">2.1<"), "{document}");
}

#[test]
fn a_chapter_begins_a_new_page_where_the_design_says() {
    let Some(s) = setup() else { return };
    let templates = crate::templates::Templates::new(&s.resources);
    let mut r = request("chicago-notes-bibliography");
    r.design = Some(templates.design_of("novel"));
    as_chapters(&mut r);
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let tex = out.join("novel.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    // A chapter is the second of the levels of a novel, under the part.
    assert!(l.contains("\\clearpage\\thispagestyle{opener}\\pagehead\n\n\\subsection"), "{l}");
}

#[test]
fn notes_at_the_end_and_a_style_with_notes() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-notes-bibliography");
    r.says(json!({"notes": {"at": "end", "title": "Endnotes"}}));
    let html = s.work.join("endnotes.html");
    let e = export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let h = fs::read_to_string(&html).unwrap();
    assert!(!h.contains("class=\"footnote-ref\""), "{h}");
    // The note made by the citation and the note written by hand are both there, before the works.
    assert!(h.contains("<sup>1</sup>") && h.contains("<sup>2</sup>"), "{h}");
    let title = at(&h, "Endnotes</h1>");
    assert!(title < title + at(&h[title..], "So the scholia") && title < at(&h, "id=\"refs\""), "{h}");
}

#[test]
fn a_note_set_against_the_rest() {
    let Some(s) = setup() else { return };

    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let on_the_web = |r: &Request| {
        let html = out.join("mixed.html");
        let e = export(&s.ctx(), r, Target::Html, &html, &ExportOptions::default()).unwrap();
        assert!(e.warnings.is_empty(), "{:?}", e.warnings);
        fs::read_to_string(&html).unwrap()
    };

    // The document has its notes at the foot; one is set to stand at the end, lettered.
    let mut r = request("chicago-author-date");
    place_first_note(&mut r, NotePlace::End);
    let h = on_the_web(&r);
    let sign = at(&h, "<sup>a</sup>");
    assert!(h[sign..].contains("So the scholia"), "{h}");

    // The document has its notes at the end; one is set to stand at the foot.
    let mut r = request("chicago-notes-bibliography");
    r.says(json!({"notes": {"at": "end"}}));
    place_first_note(&mut r, NotePlace::Foot);
    let h = on_the_web(&r);
    assert_eq!(h.matches("class=\"footnote-ref\"").count(), 1, "{h}");
    assert!(h.contains("<sup>1</sup>"), "the notes of the reference style are at the end, numbered: {h}");

    // The notes at the foot are lettered as well, where the kind of file numbers its own.
    let docx = out.join("mixed.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(unzip(&docx, "word/document.xml").contains("w:numFmt w:val=\"lowerLetter\""));
    assert!(unzip(&docx, "word/footnotes.xml").contains("So the scholia"));
    let odt = out.join("mixed.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let styles = unzip(&odt, "styles.xml");
    let settings: Vec<&str> = styles
        .split("<text:notes-configuration")
        .skip(1)
        .map(|rest| rest.split('>').next().unwrap_or(""))
        .filter(|tag| tag.contains("text:note-class=\"footnote\""))
        .collect();
    assert_eq!(settings.len(), 1, "{settings:?}");
    assert!(settings[0].contains("style:num-format=\"a\""), "{settings:?}");
    let tex = out.join("mixed.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    assert!(fs::read_to_string(&tex).unwrap().contains("\\alph{footnote}"));

    // A note set to where the document has its notes anyway changes nothing.
    let mut r = request("chicago-author-date");
    place_first_note(&mut r, NotePlace::Foot);
    let h = on_the_web(&r);
    assert!(h.contains("class=\"footnote-ref\"") && !h.contains("<sup>a</sup>"), "{h}");
}

#[test]
fn the_title_page_stands_where_the_template_puts_it_or_nowhere() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    use GeneratedPart::{Bibliography, Body, HalfTitle, TitlePage};
    let made = |part| ContentsItem::Part { part };
    let styles = ["Title", "Subtitle", "Author", "Affiliation", "Date"];
    let mut r = request("chicago-author-date");
    r.document.subtitle = Some("A study of the Iliad".into());
    r.document.date = Some("2026".into());
    r.document.contributors[0].affiliation = Some("The University".into());

    // A book's order: the half title, then the title page with all that stands on
    // it, then the text; and not the title block at the head.
    r.template = Template {
        contents: vec![made(HalfTitle), made(TitlePage), made(Body), made(Bibliography)],
        ..Template::plain()
    };
    let docx = out.join("book.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let x = unzip(&docx, "word/document.xml");
    roxmltree::Document::parse(&x).unwrap();
    assert_eq!(x.matches("w:val=\"Title\"").count(), 1, "{x}");
    let (half, title) = (at(&x, "w:val=\"HalfTitle\""), at(&x, "w:val=\"Title\""));
    assert!(half < title, "{x}");
    for style in &styles[1..] {
        let found = at(&x, &format!("w:val=\"{style}\""));
        assert!(title < found && found < at(&x, "Before the first section."), "{style}: {x}");
    }
    assert!(x.contains("A study of the Iliad") && x.contains("The University") && x.contains(">2026<"), "{x}");
    let odt = out.join("book.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let c = unzip(&odt, "content.xml");
    assert_eq!(c.matches("text:style-name=\"Title\"").count(), 1, "{c}");
    assert!(at(&c, "text:style-name=\"Affiliation\"") < at(&c, "Before the first section."), "{c}");

    // No title page in the template: none in the document, and the title and the
    // author in the file's properties all the same.
    r.template = Template { contents: vec![made(Body), made(Bibliography)], ..Template::plain() };
    let docx = out.join("none.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let x = unzip(&docx, "word/document.xml");
    for style in styles {
        assert!(!x.contains(&format!("w:val=\"{style}\"")), "{style}: {x}");
    }
    assert!(!x.contains("A study of the Iliad"), "{x}");
    let core = unzip(&docx, "docProps/core.xml");
    assert!(core.contains("<dc:title>Wrath and the hero</dc:title>"), "{core}");
    assert!(core.contains("<dc:creator>A. Scholar</dc:creator>"), "{core}");
    let odt = out.join("none.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let c = unzip(&odt, "content.xml");
    for style in styles {
        assert!(!c.contains(&format!("text:style-name=\"{style}\"")), "{style}: {c}");
    }
    let meta = unzip(&odt, "meta.xml");
    assert!(meta.contains("<dc:title>Wrath and the hero</dc:title>"), "{meta}");
    assert!(meta.contains("<dc:creator>A. Scholar</dc:creator>"), "{meta}");

    // Anonymous, for review: the author neither on the page nor in the properties.
    r.template = with_title_page();
    r.document.anonymous = true;
    let docx = out.join("anonymous.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(!unzip(&docx, "word/document.xml").contains("w:val=\"Author\""));
    let core = unzip(&docx, "docProps/core.xml");
    assert!(!core.contains("A. Scholar"), "{core}");
}

#[test]
fn the_editors_and_the_translators_stand_on_the_title_page_in_lines_of_their_own() {
    use crate::document::{Contributor, Role};
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let person = |role, name: &str| Contributor { role, name: name.into(), ..Default::default() };
    let mut r = request("chicago-author-date");
    r.document.contributors = vec![
        person(Role::Author, "A. Scholar"),
        person(Role::Editor, "B. Editor"),
        person(Role::Translator, "C. One"),
        person(Role::Translator, "D. Other"),
    ];
    r.document.date = Some("2026".into());
    let (edited, translated) = ("Edited by B. Editor", "Translated by C. One and D. Other");

    // Word: the authors, then a paragraph of the style Role for each role, then the date;
    // the editors and the translators named in the file's own properties.
    let docx = out.join("roles.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let x = unzip(&docx, "word/document.xml");
    let role = at(&x, "w:val=\"Role\"");
    assert!(at(&x, "w:val=\"Author\"") < role && role < at(&x, edited), "{x}");
    assert!(at(&x, edited) < at(&x, translated) && at(&x, translated) < at(&x, "w:val=\"Date\""), "{x}");
    let custom = unzip(&docx, "docProps/custom.xml");
    assert!(custom.contains("name=\"editor\"") && custom.contains("B. Editor"), "{custom}");
    assert!(custom.contains("name=\"translator\"") && custom.contains("C. One; D. Other"), "{custom}");
    assert!(unzip(&docx, "docProps/core.xml").contains("<dc:creator>A. Scholar</dc:creator>"));
    // Writer: the same, and its properties.
    let odt = out.join("roles.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let c = unzip(&odt, "content.xml");
    assert!(at(&c, "text:style-name=\"Role\"") < at(&c, translated), "{c}");
    let meta = unzip(&odt, "meta.xml");
    assert!(meta.contains("meta:name=\"translator\"") && meta.contains("C. One; D. Other"), "{meta}");
    // LaTeX: by a command of their own, each a line.
    let tex = out.join("roles.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains(&format!("\\author{{A. Scholar}}\n\\role{{{edited}\\\\{translated}}}")), "{l}");
    // A page of the web.
    let html = out.join("roles.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(at(&h, "class=\"gk-author\"") < at(&h, "class=\"gk-role\""), "{h}");
    assert!(at(&h, translated) < at(&h, "class=\"gk-date\""), "{h}");
    assert!(h.contains(".gk-role p {"), "{h}");
    // Markdown at its head, the e-book in its package with their roles.
    let md = out.join("roles.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.contains("editor:") && m.contains("translator:") && m.contains("D. Other"), "{m}");
    let epub = out.join("roles.epub");
    export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
    let opf = unzip(&epub, "EPUB/content.opf");
    assert!(opf.contains("B. Editor</dc:contributor>") && opf.contains("D. Other</dc:contributor>"), "{opf}");
    assert!(opf.contains(">edt</meta>") && opf.contains(">trl</meta>"), "{opf}");

    // No author: the translator's line stands where the authors would.
    r.document.contributors = vec![person(Role::Translator, "C. One")];
    let tex = out.join("translated.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\role{Translated by C. One}") && !l.contains("\\author{A. Scholar}"), "{l}");
    let docx = out.join("translated.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let x = unzip(&docx, "word/document.xml");
    assert!(!x.contains("w:val=\"Author\"") && at(&x, "w:val=\"Title\"") < at(&x, "w:val=\"Role\""), "{x}");

    // The same person edited and translated: one line.
    r.document.contributors =
        vec![person(Role::Author, "A. Scholar"), person(Role::Editor, "B. E"), person(Role::Translator, "B. E")];
    let html = out.join("both.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("Edited and translated by B. E") && !h.contains("Edited by"), "{h}");
}

#[test]
fn a_picture_is_no_figure_where_the_design_gives_pictures_no_label() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_figures(&s);
    let tex = out.join("unnumbered.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(!text.contains("figurelabel{Figure~1") && !text.contains("figurelabel{Figure~2"), "{text}");
    assert!(text.contains("The shield, as"), "what is said under it stays: {text}");
    // All images said to be figures: those that say nothing of themselves are.
    r.says(json!({"labels": {"figure": "figure"}}));
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("\\figurelabel{Figure~1.} The shield, as"), "{text}");
}

#[test]
fn a_table_is_numbered_as_the_design_says_where_it_says_nothing() {
    use crate::document::Block;
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_figures(&s);
    let blocks = &mut r.document.sections[1].blocks;
    blocks.push(Block::Table(crate::document::Table { label: None, ..poems("t-a", "As the document says") }));
    blocks.push(Block::Table(crate::document::Table { label: Some("table".into()), ..poems("t-b", "Numbered") }));
    let latex = |r: &Request, name: &str| {
        let tex = out.join(name);
        export(&s.ctx(), r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        fs::read_to_string(&tex).unwrap()
    };
    r.says(json!({"labels": {"table": ""}}));
    let text = latex(&r, "tables-unnumbered.tex");
    assert!(!text.contains("\\tablelabel{Table~1.} As the document says"), "{text}");
    assert!(text.contains("As the document says"), "what is said of it stays: {text}");
    assert!(text.contains("\\tablelabel{Table~1.} Numbered"), "one that says so is counted alone: {text}");
    r.says(json!({"labels": {"table": "table"}}));
    let text = latex(&r, "tables-numbered.tex");
    assert!(text.contains("\\tablelabel{Table~1.} As the document says"), "{text}");
    assert!(text.contains("\\tablelabel{Table~2.} Numbered"), "{text}");
}

#[test]
fn figures_and_equations() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_figures(&s);
    // All images are figures, as the writer may say of them all: the design gives them no label of its own.
    r.says(json!({"labels": {"figure": "figure"}}));
    let drawing = r.document.figure_files()[0].0.clone();
    assert_eq!(r.document.figure_files().len(), 3);

    // For LaTeX, with its pictures beside it.
    let tex = out.join("with figures.tex");
    let e = export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    assert_eq!(e.warnings.iter().filter(|w| w.contains("lost.jpg")).count(), 1, "{:?}", e.warnings);
    assert!(e.missing.is_empty());
    // A drawing is a PDF of one page beside it, which LaTeX shows without Inkscape.
    let beside = out.join("with-figures-files").join(format!("{drawing}.pdf"));
    assert!(fs::read(&beside).unwrap().starts_with(b"%PDF-"));
    assert!(!out.join("with-figures-files").join(format!("{drawing}.svg")).exists());
    assert_eq!(e.also, vec![out.join("with-figures-files").display().to_string()]);
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("\\usepackage{float}"));
    assert!(text.contains("\\begin{figure}[H]"));
    assert!(text.contains(&format!("{{with-figures-files/{drawing}.pdf}}")), "{text}");
    assert!(!text.contains("includesvg") && !text.contains(".svg"), "{text}");
    assert!(text.contains("\\figurelabel{Figure~1.} The shield, as (West 1988) has it"), "{text}");
    assert!(text.contains("\\figurelabel{Figure~2.} A vase"), "{text}");
    // A list of the figures says the words, and no work or note a second time.
    assert!(text.contains("\\figurelisted{Figure~1\\enspace The shield, as has it}"), "{text}");
    assert!(text.contains("The image is not here: lost.jpg"), "{text}");
    assert!(text.contains("\\begin{equation*}\na^2 + b^2 = c^2\n\\tag*{(1)}"), "{text}");
    assert!(text.contains("\\[e^{i\\pi} = -1\\]"));
    assert!(text.contains("\\(x_i \\leq \\alpha\\)"));
    // What is said of a figure in a colour of its own, and in italics.
    let mut coloured = with_figures(&s);
    coloured.says(json!({"styles": {"caption": {"colour": "#2f7a3e", "italic": true}}}));
    export(&s.ctx(), &coloured, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("\\color[HTML]{2F7A3E}"), "{text}");

    // For word processors.
    let docx = out.join("figures.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(document.contains("<w:pStyle w:val=\"FigureCaption\""), "{document}");
    assert!(document.contains("<w:pStyle w:val=\"Figure\""));
    assert!(document.contains("<m:oMath"));
    assert!(document.contains("<pic:pic"));
    assert!(unzip(&docx, "word/styles.xml").contains("w:styleId=\"FigureCaption\""));

    let odt = out.join("figures.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let content = unzip(&odt, "content.xml");
    assert!(content.contains("text:style-name=\"Figure_20_Caption\""), "{content}");
    assert!(content.contains("<draw:image"));
    assert!(unzip(&odt, "styles.xml").contains("style:name=\"Figure_20_Caption\""));

    let html = out.join("figures.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&html).unwrap();
    assert!(text.contains("class=\"gk-figure gk-center\""), "{text}");
    assert!(text.contains("data:image/png;base64,") || text.contains("<svg"), "the pictures are in the document");
}

#[test]
fn tables_and_where_things_stand() {
    use crate::document::fixtures::text;
    use crate::document::{Block, RefForm, Stand, Table};
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_figures(&s);
    let para = |words: &str| Block::paragraph(vec![text(words)]);
    let long = "The wrath of Achilles is the first word of the poem and its subject. ".repeat(6);
    {
        let blocks = &mut r.document.sections[1].blocks;
        // The first figure to the left; the second to the right, with the text flowing around it.
        for block in blocks.iter_mut() {
            match block {
                Block::Figure { id, align, .. } if id == "fig-shield" => *align = Some(Stand::Left),
                Block::Figure { id, align, wrap, width, .. } if id == "fig-vase" => {
                    *align = Some(Stand::Right);
                    *wrap = Some(true);
                    *width = 40;
                }
                Block::Equation { id, align, .. } if id == "eq-sum" => *align = Some(Stand::Left),
                _ => {}
            }
        }
        blocks.push(para(&long));
        blocks.push(Block::paragraph(vec![
            text("See "),
            Inline::CrossRef { target: "t-poems".into(), form: RefForm::Full },
            text("."),
        ]));
        blocks.push(Block::Table(poems("t-poems", "The poems")));
        blocks.push(para(&long));
        blocks.push(Block::Table(Table {
            align: Some(Stand::Left),
            wrap: Some(true),
            ..poems("t-left", "The poems again")
        }));
        blocks.push(para(&long));
        blocks.push(Block::Row {
            items: vec![
                Block::Table(poems("t-row", "In a row")),
                Block::Equation {
                    align: None,
                    id: "eq-row".into(),
                    tex: "x = 1".into(),
                    label: Some("equation".into()),
                },
            ],
        });
        blocks.push(para("After."));
    }

    // For LaTeX.
    let tex = out.join("stands.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let t = fs::read_to_string(&tex).unwrap();
    assert!(
        t.contains("\\tablelabel{Table~1.} The poems")
            && t.contains("\\tablelabel{Table~2.} The poems again")
            && t.contains("\\tablelabel{Table~3.} In a row"),
        "{t}"
    );
    assert!(t.contains("See \\hyperref[gk-to-t-poems]{Table~1}."), "{t}");
    assert!(t.contains("\\usepackage{wrapfig}") && t.contains("\\usepackage{longtable,booktabs,array,"));
    assert!(t.contains("\\begin{figure}[H]\n\\raggedright"), "{t}");
    assert!(t.contains("\\needspace{9\\baselineskip}\n\\begin{wrapfigure}{r}{0.400\\linewidth}"), "{t}");
    assert!(t.contains("\\begin{wrapfigure}{l}{0.450\\linewidth}"));
    assert!(t.contains("\\begin{flalign*}"));
    // A table by itself may go over pages; within something it may not.
    assert_eq!(t.matches("\\begin{longtable}").count(), 1, "{t}");
    assert_eq!(t.matches("\\begin{tabular}{").count(), 2, "{t}");
    assert_eq!(t.matches("\\bottomrule").count(), 3);
    assert!(!t.contains("{@{}"), "the room beside the words is at the sides of a table too: {t}");
    assert!(t.contains("\\begin{longtable}[]{lr}"), "a column stands where its cells do: {t}");
    assert!(!t.contains("\\endlastfoot\n\\end{tabular}") && !t.contains("endhead\nIliad"), "{t}");
    assert!(t.contains("\\begin{minipage}[b]{0.4800\\linewidth}\\centering"), "{t}");
    assert!(t.contains("\\end{minipage}%\n\\hfill\\begin{minipage}"), "{t}");

    // For word processors.
    let docx = out.join("stands.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(!document.contains("<!--gk"), "{document}");
    // What is said of one at the left is in the one style there is for that, and set left where that is not.
    assert!(
        document.contains("<w:pStyle w:val=\"FigureLeft\"") && document.contains("<w:pStyle w:val=\"FigureCaption\"")
    );
    assert!(document.contains("w:tblpXSpec=\"right\"") && document.contains("w:tblpXSpec=\"left\""));
    assert!(document.contains("<w:pStyle w:val=\"TableCaption\""));
    assert!(document.contains("<w:jc w:val=\"center\"/>"));
    assert!(document.contains("<m:jc m:val=\"left\""));
    assert!(document.contains("<w:pStyle w:val=\"TableText\""));
    let styles = unzip(&docx, "word/styles.xml");
    assert_eq!(styles.matches("w:styleId=\"TableCaption\"").count(), 1);
    assert!(styles.contains("w:styleId=\"Layout\"") && styles.contains("<w:tblStylePr w:type=\"firstRow\">"));

    let odt = out.join("stands.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let content = unzip(&odt, "content.xml");
    assert!(!content.contains("<!--gk"), "{content}");
    assert!(
        content.contains("draw:style-name=\"GkAroundRight\"") && content.contains("draw:style-name=\"GkAroundLeft\"")
    );
    assert!(content.contains("text:style-name=\"Figure_20_Left\""));
    // The table and the formula in a row are in one without lines; a formula at a side is a paragraph there.
    let read = writer::Read::of(&odt);
    assert!(content.contains("table:name=\"GkRow"), "{content}");
    assert_eq!(read.paragraph("15 693").1["parent-style-name"], "Table_20_Contents");
    assert!(
        content.contains("style:parent-style-name=\"Equation\"><style:paragraph-properties fo:text-align=\"start\""),
        "{content}"
    );
    assert!(unzip(&odt, "styles.xml").contains("style:name=\"GkAroundRight\""));

    let html = out.join("stands.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&html).unwrap();
    assert!(text.contains("gk-around") && text.contains("class=\"gk-row\""), "{text}");
    assert!(text.contains(".gk-around"), "the page says how they are set");

    // The design says where things stand when nothing is said of them, and what lines a table has.
    let mut f = with_figures(&s);
    f.says(json!({"styles": {
        "figure": {"align": "end", "around": "square"},
        "table": {"lines": "top head foot rows columns sides"},
        "caption-table": {"sign": "Tab. 1."},
        "equation": {"align": "start"},
    }}));
    f.document.sections[1].blocks.push(Block::Table(poems("t", "Poems")));
    f.document.sections[1].blocks.push(para(&long));
    let tex = out.join("format.tex");
    export(&s.ctx(), &f, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let t = fs::read_to_string(&tex).unwrap();
    assert!(t.contains("\\begin{wrapfigure}{r}{0.400\\linewidth}"), "{t}");
    assert!(t.contains("\\hline") && t.contains("{|l|r|}"), "{t}");
    assert!(t.contains("\\tablelabel{Tab.~1.} Poems"), "{t}");
    assert_eq!(t.matches("\\begin{flalign*}").count(), 3, "{t}");
}

#[test]
fn verse_and_texts_side_by_side() {
    use crate::document::fixtures::text;
    use crate::document::{Block, Numbering, Section};
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = request("chicago-author-date");
    use crate::document::fixtures::{lines, mark};
    let counted = |b: Block| b.numbered(Numbering::Counted, None, None).counting_from("1");
    // A speaker, two stanzas with a direction between them, counted from 1, and a third
    // with a number given by hand, a line not counted, and words in the margin.
    let mut blocks = vec![
        counted(Block::of_kind("speaker", vec![text("Nurse")])),
        counted(lines(
            "line",
            vec![
                (None, "If only the Argo had never flown"),
                (Some(mark().indent(1).done()), "through the dark Clashing Rocks"),
            ],
        )),
        counted(Block::of_kind("direction", vec![text("She weeps.")])),
        counted(lines(
            "line",
            vec![
                (None, "to the land of Colchis,"),
                (None, "nor the pine been felled"),
                (None, "in the glens of Pelion."),
            ],
        )),
        counted(lines(
            "line",
            vec![
                (Some(mark().number("1094a1").done()), "Nor had the heroes rowed"),
                (Some(mark().indent(2).uncounted().done()), "for Pelias"),
                (Some(mark().margin("ia. trim.").done()), "the golden fleece."),
            ],
        )),
    ];
    blocks.push(Block::Parallel {
        left: vec![Block::of_kind("line", vec![text("Εἴθ᾽ ὤφελ᾽ Ἀργοῦς μὴ διαπτάσθαι σκάφος")])],
        right: vec![Block::paragraph(vec![text("If only the Argo had never flown.")])],
    });
    r.document.sections.push(Section {
        level: 1,
        heading: Some(vec![text("The nurse")]),
        blocks,
        element: Some("nurse".into()),
        as_: None,
        printed: None,
        depth: 0,
        ..Default::default()
    });

    // LaTeX: each line a paragraph in the environment of its kind, which says how it looks; the numbers in the margin.
    let tex = out.join("verse.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    let within = |name: &str| {
        let from = at(&l, &format!("\\stylefor{{{name}}}"));
        l[from..].split("\n\\stylefor").next().unwrap_or("").to_owned()
    };
    assert!(l.contains("\\begin{Speaker}\n\nNurse") && within("Speaker").contains("\\scshape"), "{l}");
    assert!(within("Line").contains("\\leftskip=56bp") && within("Line").contains("\\parindent=-28bp"), "{l}");
    assert!(l.contains("\n\nIf only the Argo had never flown"), "the 1 given is not printed: {l}");
    assert!(l.contains("\\linenumberleft{5}in the glens"), "{l}");
    assert!(l.contains("\\hspace*{14bp}through the dark"), "a step of the design: {l}");
    assert!(l.contains("\\linenumberleft{1094a1}Nor had"), "{l}");
    assert!(l.contains("the golden fleece.\\linemarginright{ia. trim.}"), "{l}");
    assert!(l.contains("\\begin{minipage}[t]{0.48\\textwidth}"), "{l}");

    // An e-book: the chapters are its parts, and the lines stay lines.
    let epub = out.join("verse.epub");
    export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
    let bytes = fs::read(&epub).unwrap();
    assert!(bytes.starts_with(b"PK"), "an EPUB is a zip");
    let opf = unzip(&epub, "EPUB/content.opf");
    assert!(opf.contains("<dc:title"), "{opf}");
    // The verse is in the last chapter, whichever number that has.
    let text: String = {
        let mut archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
        let names: Vec<String> =
            archive.file_names().filter(|n| n.starts_with("EPUB/text/")).map(str::to_owned).collect();
        names
            .iter()
            .map(|n| {
                use std::io::Read;
                let mut s = String::new();
                archive.by_name(n).unwrap().read_to_string(&mut s).unwrap();
                s
            })
            .collect()
    };
    assert!(text.contains("If only the Argo had never flown"), "{text}");
    assert!(text.contains("line-block"), "{text}");

    // With a cover: a picture of the store, which the book carries.
    {
        use crate::library::figures::fixtures::PNG;
        let picture = add_picture(&s.pictures, "cover.png", &PNG);
        let mut with_cover = r.clone();
        with_cover.document.parts.push(Part {
            as_: "cover".into(),
            element: Some("p-cov".into()),
            title: vec![crate::document::fixtures::text("Cover")],
            sections: vec![Section {
                level: 0,
                blocks: vec![Block::Figure {
                    id: String::new(),
                    file: picture.hash.clone(),
                    extension: "png".into(),
                    name: "cover.png".into(),
                    caption: vec![],
                    alt: String::new(),
                    width: 100,
                    label: Some(String::new()),
                    align: None,
                    wrap: None,
                }],
                element: Some("p-cov".into()),
                as_: Some("cover".into()),
                ..Default::default()
            }],
            printed: None,
            there: Default::default(),
        });
        let epub = out.join("covered.epub");
        export(&s.ctx(), &with_cover, Target::Epub, &epub, &ExportOptions::default()).unwrap();
        let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
        assert!(archive.file_names().any(|n| n.contains("cover")), "{:?}", archive.file_names().collect::<Vec<_>>());
    }

    // Word: the lines stay lines, and the texts side by side are a table.
    let docx = out.join("verse.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(xml.contains("If only the Argo had never flown"), "no verse in Word");
    assert!(xml.contains("VerseNumber") && xml.contains(">5<"), "the numbers stand beside their lines: {xml}");
    assert!(xml.contains("<w:pStyle w:val=\"Line\""), "the lines are in the style of a line: {xml}");
    assert!(xml.contains("<w:pStyle w:val=\"Speaker\""), "a speaker alone on a line in its own style: {xml}");
    let styles = unzip(&docx, "word/styles.xml");
    assert!(styles.contains("w:styleId=\"SpeakerChar\"") && styles.contains("w:styleId=\"Line\""), "{styles}");
    assert!(xml.contains("<w:tbl>"), "no table for the texts side by side");

    // With the numbers at the right, as the design says: at the end of their lines in Word.
    let mut right = r.clone();
    right.says(json!({"lines": {"side": "right"}}));
    export(&s.ctx(), &right, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(at(&xml, "in the glens of Pelion.") < at(&xml, ">5<"), "the numbers stand after their lines: {xml}");

    // A numbered passage of prose: the numbers beside the paragraphs, in every kind of document.
    let mut prose = r.clone();
    prose.document.sections[0].blocks = vec![
        lines("quote", vec![(Some(mark().number("327a").done()), "I went down yesterday to the Piraeus.")]),
        lines("quote", vec![(None, "Polemarchus saw us from a distance.")]),
    ]
    .into_iter()
    .map(|b| b.numbered(Numbering::Counted, Some(1), None))
    .collect();
    export(&s.ctx(), &prose, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\linenumberleft{327a}I went down"), "{l}");
    export(&s.ctx(), &prose, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(xml.contains("VerseNumber") && xml.contains(">328<"), "{xml}");
}

#[test]
fn words_that_point() {
    use crate::document::fixtures::text;
    use crate::document::{Block, RefForm, Section};
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_figures(&s);
    r.says(json!({"styles": {"heading": {"numbered": true}}, "labels": {"figure": "figure"}}));
    let to = |target: &str, form: RefForm| Inline::CrossRef { target: target.into(), form };
    r.document.sections.push(Section {
        level: 2,
        heading: Some(vec![text("Under the word")]),
        blocks: vec![Block::paragraph(vec![
            text("See "),
            to("fig-vase", RefForm::Full),
            text(", and "),
            to("fig-shield", RefForm::Number),
            text("; by "),
            to("eq-series", RefForm::Full),
            text(" and "),
            to("eq-sum", RefForm::Number),
            text("; in "),
            to("e1", RefForm::Full),
            text(", that is “"),
            to("e1", RefForm::Name),
            text("”, and here in "),
            to("e2", RefForm::Full),
            text("; and "),
            to("gone", RefForm::Full),
            text("."),
        ])],
        element: Some("e2".into()),
        as_: None,
        printed: None,
        depth: 0,
        ..Default::default()
    });

    let tex = out.join("points-numbered.tex");
    let e = export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let t = fs::read_to_string(&tex).unwrap();
    assert!(t.contains("See \\hyperref[gk-to-fig-vase]{Figure~2}, and \\hyperref[gk-to-fig-shield]{1}; by"), "{t}");
    assert!(t.contains("by \\hyperref[gk-to-eq-series]{(2)} and \\hyperref[gk-to-eq-sum]{1}; in"), "{t}");
    assert!(t.contains("in \\hyperref[gk-to-e1]{1}, that is ``\\hyperref[gk-to-e1]{The word \\emph{mênis}}''"), "{t}");
    assert!(t.contains("and here in \\hyperref[gk-to-e2]{1.1}; and \\textbf{{[}?{]}}."), "{t}");
    // What is pointed to has a place, and one.
    for place in ["fig-vase", "fig-shield", "eq-series", "eq-sum", "e1", "e2"] {
        assert_eq!(t.matches(&format!("\\label{{gk-to-{place}}}")).count(), 1, "{place}: {t}");
    }
    assert_eq!(e.warnings.iter().filter(|w| w.contains("refers to something that is not typeset")).count(), 1);

    // The design says what a figure is called where it is pointed to.
    r.says(json!({"styles": {
        "heading": {"numbered": false},
        "caption-figure": {"sign": "fig. 1"},
        "equation": {"sign": "[1]"},
    }}));
    let tex = out.join("points.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let t = fs::read_to_string(&tex).unwrap();
    assert!(t.contains("\\hyperref[gk-to-fig-vase]{fig.~2}"), "{t}");
    assert!(
        t.contains("\\hyperref[gk-to-eq-series]{{[}2{]}}") || t.contains("\\hyperref[gk-to-eq-series]{[2]}"),
        "{t}"
    );
    assert!(t.contains("here in \\hyperref[gk-to-e2]{Under the word}"), "{t}");
    assert!(t.contains("\\label{gk-to-eq-sum}%\n\\begin{equation*}"), "{t}");
    assert!(t.contains("\\label{gk-to-e1}"), "{t}");

    // In a document for a word processor they are words, and not links.
    let docx = out.join("points.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(!document.contains("w:anchor=\"gk-to-"), "{document}");
    assert!(document.contains("fig.\u{a0}2") || document.contains("fig. 2"), "{document}");
}

/// A letter whose pages have a mark at their head, another at the foot of all but the first, one that is cut round, and
/// something behind it all, which no other file has.
fn a_letter(s: &Setup) -> Request {
    let moon = r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="150" r="148" fill="#39506b"/><circle cx="105" cy="110" r="26" fill="#a0b4c8"/></svg>"##;
    let mut wide = std::io::Cursor::new(Vec::new());
    let sea = image::RgbImage::from_fn(400, 100, |x, y| image::Rgb([(x / 2) as u8, 90, (y * 2) as u8]));
    sea.write_to(&mut wide, image::ImageFormat::Png).unwrap();
    let keep = |name: &str, bytes: &[u8]| {
        let hash = add_picture(&s.pictures, name, bytes).hash;
        let extension = name.rsplit('.').next().unwrap().to_owned();
        move |alt: &str| json!({"image": {"file": hash, "extension": extension, "alt": alt}})
    };
    let (moon, sea) = (keep("moon.svg", moon.as_bytes()), keep("sea.png", wide.get_ref()));
    let mut r = request("chicago-author-date");
    r.template = Template::plain();
    r.document.parts.clear();
    let words = "It says no more than that of the sea, which nobody has seen. ".repeat(12);
    let more = (0..9).map(|_| Block::paragraph(vec![crate::document::fixtures::text(&words)]));
    r.document.sections[0].blocks.extend(more);
    r.says(json!({
        "single": false,
        "pages": {
            "text": {"width": 420, "height": 595, "top": 100, "foot": 70, "inner": 60, "outer": 80, "boxes": {
                "number": null,
                "mark": {"carries": moon("The moon"), "from": "page", "inner": 60, "width": 40, "top": 30},
                "house": {"carries": {"words": "The House"}, "top": -50, "style": {"align": "end"}},
                "foot": {"carries": sea("The sea"), "from": "page", "outer": 80, "width": 100, "foot": 20},
                "behind": {"carries": sea("Behind"), "from": "page", "inner": 0, "outer": 0, "top": 0, "foot": 0, "order": -1}
            }},
            "first": {"boxes": {"foot": null, "round": {
                "carries": sea("Round"), "from": "page", "outer": 80, "width": 60, "height": 60, "top": 20, "shape": "round", "turn": 45
            }}}
        },
        "uses": {"all": {"page": "first", "then": ["text"]}}
    }));
    r
}

#[test]
fn a_mark_at_the_head_of_a_letter_is_there_in_word_and_writer() {
    let Some(s) = setup() else { return };
    let r = a_letter(&s);
    let to = |target: Target, name: &str| {
        let path = s.work.join(name);
        export(&s.ctx(), &r, target, &path, &ExportOptions::default()).unwrap();
        if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
            fs::copy(&path, Path::new(&to).join(name)).unwrap();
        }
        path
    };
    let names = |path: &Path| {
        let archive = zip::ZipArchive::new(fs::File::open(path).unwrap()).unwrap();
        archive.file_names().map(str::to_owned).collect::<Vec<_>>()
    };

    let word = to(Target::Docx, "letter.docx");
    let all = names(&word);
    let heads: Vec<String> =
        all.iter().filter(|n| n.starts_with("word/header")).map(|name| unzip(&word, name)).collect();
    let describes = |text: &str, alt: &str| text.contains(&format!("descr=\"{alt}\""));
    assert_eq!(heads.iter().filter(|head| describes(head, "The moon")).count(), 3, "the first, the left and the right");
    assert_eq!(heads.iter().filter(|head| describes(head, "Round")).count(), 1);
    assert!(heads.iter().all(|head| head.contains("The House") && !describes(head, "Behind")));
    // Sixty points from the left at the right, and as far from the right at the left.
    let at = |x: i64| format!("<wp:posOffset>{}</wp:posOffset></wp:positionH>", x * 12_700);
    assert!(heads.iter().any(|head| head.contains(&at(60))) && heads.iter().any(|head| head.contains(&at(320))));
    // What is drawn is made into dots, one file for each, however many heads have it; what is as it is in its file is that.
    assert_eq!(all.iter().filter(|n| n.starts_with("word/media/mark-")).count(), 3, "{all:?}");
    assert!(unzip(&word, "[Content_Types].xml").contains("<Default Extension=\"png\""));
    let feet = all.iter().filter(|n| n.starts_with("word/footer")).map(|name| unzip(&word, name));
    assert_eq!(feet.filter(|foot| describes(foot, "The sea")).count(), 2);

    let writer = to(Target::Odt, "letter.odt");
    let styles = unzip(&writer, "styles.xml");
    assert!(styles.contains("<svg:desc>The moon</svg:desc>") && !styles.contains("<svg:desc>Behind</svg:desc>"));
    let all = names(&writer);
    let marks: Vec<&String> = all.iter().filter(|n| n.starts_with("Pictures/mark-")).collect();
    assert_eq!(marks.len(), 3, "{all:?}");
    let listed = unzip(&writer, "META-INF/manifest.xml");
    assert!(marks.iter().all(|name| listed.contains(name.as_str()) && styles.contains(name.as_str())));

    // No other file has it, and what it has besides is as it was.
    let latex = fs::read_to_string(to(Target::Latex, "letter.tex")).unwrap();
    assert!(latex.contains("The House") && !latex.contains("mark-"));
}
