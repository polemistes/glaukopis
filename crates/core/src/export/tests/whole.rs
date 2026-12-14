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
            Item::Part(p) => format!("{}:{}", p.kind, p.element.as_deref().unwrap_or("")),
        })
        .collect();
    // The article's contents place nothing: no keywords, no table of contents. The second
    // abstract is passed over, the cover is on no page, and what is not there is not printed.
    assert_eq!(
        names,
        [
            "acknowledgements:p-ack".to_owned(),
            "abstract:p-abs".to_owned(),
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
    assert!(matches!(all[0], Item::Part(p) if p.kind == "dedication"));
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
    assert!(xml.contains("w:val=\"Appendix\"") && xml.contains("A The scholia"), "{xml}");
    assert!(xml.contains("w:val=\"Acknowledgements\""), "{xml}");
    assert!(xml.contains("What the wrath of Achilles is."), "{xml}");
    assert!(!xml.contains("Zzsecondzz"), "{xml}");
    let styles = unzip(&docx, "word/styles.xml");
    assert!(styles.contains("w:styleId=\"Dedication\"") && styles.contains("w:styleId=\"Appendix\""), "{styles}");
    assert!(styles.contains("w:styleId=\"EpigraphPage\"") && styles.contains("w:styleId=\"Epigraph\""), "{styles}");
    let body_xml = at(&xml, "Before the first section.");
    assert!(at(&xml, "What the wrath of Achilles is.") < at(&xml, "For the goddess."), "{xml}");
    assert!(at(&xml, "For the goddess.") < body_xml && body_xml < at(&xml, "A The scholia"), "{xml}");
    // The appendix lettered after the text, then the acknowledgements, then the works.
    assert!(at(&xml, "A The scholia") < at(&xml, "Thanks are due to the Muses."), "{xml}");
    assert!(at(&xml, "Thanks are due to the Muses.") < at(&xml, "Johns Hopkins"), "{xml}");

    // Writer: the styles, as in Word.
    let odt = out.join("parts.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let content = unzip(&odt, "content.xml");
    assert!(content.contains("text:style-name=\"Dedication\"") && content.contains("For the goddess."), "{content}");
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
            called: None,
            kind: "cover".into(),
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
                    numbered: Some(false),
                    align: None,
                    wrap: None,
                }],
                element: Some("p-cov".into()),
                kind: Some("cover".into()),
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
        assert!(text.contains("gk-part-dedication") && text.contains("For the goddess."), "{text}");
        assert!(text.contains("gk-part-appendix"), "{text}");
        assert!(!text.contains("Zzsecondzz"), "{text}");
        let opf = unzip(&epub, "EPUB/content.opf");
        assert!(opf.contains("978-0-00-000000-0") && opf.contains("The Press"), "{opf}");
        let css = unzip(&epub, "EPUB/styles/stylesheet1.css");
        assert!(css.contains(".gk-part-dedication {"), "{css}");
    }

    // A page of the web: the identifiers in its metadata, and the parts with their classes.
    let html = out.join("parts.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("class=\"gk-part-dedication gk-own-page\"") && h.contains(".gk-part-dedication {"), "{h}");
    assert!(h.contains("What the wrath of Achilles is."), "{h}");
    assert!(h.contains("id=\"TOC\"") || h.contains("id=\"toc\""), "the contents are listed: {h}");

    // LaTeX: a group around each part.
    let tex = out.join("parts.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\centering\\itshape") && l.contains("For the goddess."), "{l}");
    assert!(l.contains("\\tableofcontents"), "{l}");
    assert!(!l.contains("Zzsecondzz"), "{l}");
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
    let appendix = at(&t, "A The scholia");
    let acknowledgements = at(&t, "Thanks are due to the Muses.");
    assert!(dedication < body && body < refs && refs < appendix && appendix < acknowledgements, "{t}");
    assert!(t.contains("What the wrath of Achilles is."), "the abstract is set as the abstract all the same: {t}");
    assert!(!t.contains("id=\"TOC\""), "{t}");
    // A kind of the cover is printed by no document; one that is not known is a section of the front matter.
    r.document.parts.push(part("blurb", "Blurb", "p-blurb", "Zzblurbzz: a book to read."));
    r.document.parts.push(part("authors-note", "A note", "p-note", "Zznotezz: a word before."));
    let t = written(&r, "unlisted-2.html");
    assert!(!t.contains("Zzblurbzz"), "{t}");
    assert!(at(&t, "Zznotezz") < at(&t, "Before the first section."), "{t}");
    assert!(t.contains("A note"), "{t}");

    // Deeper down, a section made from an element of a kind is set by
    // the kind's look at the level it stands at: the chapter's abstract
    // under the chapter, with its heading unnumbered, in a block of the kind.
    r.document.sections.push(Section {
        level: 2,
        heading: Some(vec![crate::document::fixtures::text("Summary")]),
        blocks: vec![Block::paragraph(vec![crate::document::fixtures::text("Zzsummaryzz of the chapter.")])],
        element: Some("e-sum".into()),
        kind: Some("abstract".into()),
        printed: None,
        depth: 0,
        ..Default::default()
    });
    let t = written(&r, "unlisted-3.html");
    let heading = at(&t, "Summary</h2>");
    let block = at(&t, "class=\"gk-part-abstract\"");
    assert!(at(&t, "Before the first section.") < heading && heading < block, "{t}");
    assert!(t[..heading].ends_with("class=\"unnumbered\">") && t[block..].contains("Zzsummaryzz"), "{t}");
    let docx = out.join("unlisted.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(xml.contains("Summary") && xml.contains("Zzsummaryzz"), "{xml}");
}

/// The same in every other kind of file: one break of the page after the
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
        if inner.is_empty() { fs::read_to_string(&path).unwrap() } else { unzip(&path, inner) }
    };
    let r = alone("title-page", "For the defence.", Some("dedication"));
    let empty = alone("dedication", "", None);
    let title = "Wrath and the hero";
    for (target, name, inner, page, nothing) in [
        (Target::Docx, "alone.docx", "word/document.xml", "w:br w:type=\"page\"", "<w:p"),
        (Target::Odt, "alone.odt", "content.xml", "text:style-name=\"Pagebreak\"", "<text:p"),
        (Target::Latex, "alone.tex", "", "\\clearpage", "\\null"),
        (Target::Html, "alone.html", "", "<div class=\"gk-new-page\">", ""),
    ] {
        let t = written(&r, target, name, inner);
        let from = if target == Target::Latex { at(&t, "\\maketitle") } else { t.rfind(title).unwrap_or(0) };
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
    assert!(css.contains(".gk-new-page { page-break-after: always"), "{css}");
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
    assert!(document.contains("w:br w:type=\"column\"") && document.contains("w:br w:type=\"page\""), "{document}");

    // Writer: the breaks are paragraphs in styles that break.
    let odt = out.join("breaks.odt");
    let e = export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let content = unzip(&odt, "content.xml");
    roxmltree::Document::parse(&content).unwrap();
    let styles = unzip(&odt, "styles.xml");
    roxmltree::Document::parse(&styles).unwrap();
    for (name, what) in [("Page_20_Break", "page"), ("Column_20_Break", "column")] {
        assert!(content.contains(&format!("text:style-name=\"{name}\"")), "{name}: {content}");
        let at = styles.find(&format!("style:name=\"{name}\"")).unwrap_or_else(|| panic!("no {name}"));
        assert!(styles[at..].contains(&format!("fo:break-before=\"{what}\"")), "{styles}");
    }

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
    assert!(l.contains("\\llap{{\\footnotesize 7}\\hspace{0.25cm}}what evil is there of all"), "{l}");
    assert_eq!(l.matches("\\llap{").count(), 1, "{l}");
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
    assert!(numbering.contains("w:val=\"☐\"") && numbering.contains("w:val=\"☒\""), "{numbering}");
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
        numbered: Some(true),
    });
    d.sections[1].blocks.push(crate::document::Block::Equation {
        align: None,
        id: String::new(),
        tex: "a = b".into(),
        numbered: true,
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
        numbered: Some(true),
    });
    let into = tmp.path().join("made");
    fs::create_dir_all(&into).unwrap();
    let placed = place_files(&ctx, &request, &into, "files");
    assert_eq!(placed.present.len(), 1);
    assert!(placed.remark().is_none());

    // Where the folder of the files cannot be made, that is said, and why.
    fs::write(into.join("blocked"), "a file where the folder would be").unwrap();
    let placed = place_files(&ctx, &request, &into, "blocked");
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
    let placed = place_files(&ctx, &request, &into, "files");
    assert_eq!((placed.present.len(), placed.name.as_str()), (3, "files"));
    says_nothing("files");
    request.document.anonymous = false;
    place_files(&ctx, &request, &into, "files");
    as_stored("files");
    request.document.anonymous = true;
    place_files(&ctx, &request, &into, "files");
    says_nothing("files");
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
