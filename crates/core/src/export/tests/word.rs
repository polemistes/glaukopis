//! Word and Writer.

use super::*;

/* Of the old form: to be made anew.

#[test]
fn word_and_writer_follow_the_pages_of_an_element_with_a_look_of_its_own() {
    use crate::document::fixtures::text;
    use crate::document::{Block, ElementLook, Section};
    use crate::formats::NumberStyle;
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    let section = |level: u8, heading: &str| Section {
        level,
        heading: Some(vec![text(heading)]),
        blocks: vec![Block::paragraph(vec![text(&format!("Words of {heading}."))])],
        element: Some(heading.to_lowercase()),
        kind: None,
        printed: None,
        depth: 0,
        ..Default::default()
    };
    r.document.sections = vec![section(1, "One"), section(1, "Two"), section(2, "Within"), section(1, "Three")];
    // Two in larger type, without its footer, its pages counted anew in small roman numbers.
    let mut two = r.format.clone();
    two.font.size = 14.0;
    two.footer.shown = false;
    two.page.restart = true;
    two.page.numbering = NumberStyle::RomanLower;
    r.document.looks = vec![ElementLook { element: "two".into(), format: two }];
    r.key = "looks-word".into();
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();

    // Word: a section ends before Two with the document's settings; Two's
    // ends before Three, numbered anew in roman, its footer the empty
    // one; the last is the document's again.
    let docx = out.join("looks.docx");
    let e = export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let d = unzip(&docx, "word/document.xml");
    let tree = roxmltree::Document::parse(&d).unwrap();
    let sections: Vec<roxmltree::Node> = tree.descendants().filter(|n| n.has_tag_name((W, "sectPr"))).collect();
    assert_eq!(sections.len(), 3, "{d}");
    let starts: Vec<usize> = sections.iter().map(|n| n.range().start).collect();
    assert!(at(&d, "Words of One.") < starts[0] && starts[0] < at(&d, ">Two<"), "{d}");
    assert!(at(&d, "Words of Within.") < starts[1] && starts[1] < at(&d, ">Three<"), "{d}");
    // What a section says: its footers, how it begins, how its pages are numbered.
    let child = |n: &roxmltree::Node, tag: &str, attribute: &str| {
        n.children().find(|c| c.has_tag_name((W, tag))).and_then(|c| c.attribute((W, attribute))).map(str::to_owned)
    };
    let footers = |n: &roxmltree::Node| {
        n.children()
            .filter(|c| c.has_tag_name((W, "footerReference")))
            .map(|c| format!("{}={}", c.attribute((W, "type")).unwrap(), c.attribute((R, "id")).unwrap()))
            .collect::<Vec<_>>()
    };
    let ours = vec!["default=rIdGkfooter1xml".to_owned()];
    assert_eq!(footers(&sections[0]), ours);
    assert_eq!(child(&sections[0], "pgNumType", "fmt"), None);
    assert_eq!(child(&sections[1], "type", "val").as_deref(), Some("nextPage"));
    assert_eq!(child(&sections[1], "pgNumType", "fmt").as_deref(), Some("lowerRoman"));
    assert_eq!(child(&sections[1], "pgNumType", "start").as_deref(), Some("1"));
    assert_eq!(
        footers(&sections[1]),
        ["default", "even", "first"].map(|t| format!("{t}=rIdGkfooterEmptyxml")),
        "{d}"
    );
    assert_eq!(footers(&sections[2]), ours);
    assert_eq!(child(&sections[2], "type", "val").as_deref(), Some("nextPage"));
    assert_eq!(child(&sections[2], "pgNumType", "fmt"), None);
    assert!(unzip(&docx, "word/_rels/document.xml.rels").contains("Target=\"footerEmpty.xml\""));
    assert!(!unzip(&docx, "word/footerEmpty.xml").contains("PAGE"));

    // Writer: the look's master page, without the footer, numbered in
    // roman; a paragraph that brings it before Two, counting anew, and
    // one that brings the document's back before Three.
    let odt = out.join("looks.odt");
    let e = export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let styles = unzip(&odt, "styles.xml");
    let content = unzip(&odt, "content.xml");
    roxmltree::Document::parse(&styles).unwrap();
    roxmltree::Document::parse(&content).unwrap();
    let p = particulars(&r.document, &r.format);
    let name = reference::odt_look_name(&r.document.looks[0].format, &p);
    let own = reference::odt_look_name(&r.format, &p);
    let tree = roxmltree::Document::parse(&styles).unwrap();
    let named = |tag: &str, n: &str| {
        tree.descendants()
            .find(|e| e.has_tag_name((STYLE, tag)) && e.attribute((STYLE, "name")) == Some(n))
            .unwrap_or_else(|| panic!("{tag} {n} in {styles}"))
    };
    let master = named("master-page", &name);
    assert_eq!(master.attribute((STYLE, "page-layout-name")), Some(format!("{name}Layout").as_str()));
    assert!(!master.children().any(|c| c.has_tag_name((STYLE, "footer"))), "{styles}");
    assert!(named("master-page", "Standard").children().any(|c| c.has_tag_name((STYLE, "footer"))));
    let layout = named("page-layout", &format!("{name}Layout"));
    let properties = layout.first_element_child().unwrap();
    assert_eq!(properties.attribute((STYLE, "num-format")), Some("i"));
    let restart = named("style", &format!("{name}Restart"));
    assert_eq!(restart.attribute((STYLE, "master-page-name")), Some(name.as_str()));
    assert_eq!(restart.first_element_child().unwrap().attribute((STYLE, "page-number")), Some("1"));
    assert_eq!(named("style", &own).attribute((STYLE, "master-page-name")), Some("Standard"));
    let into = at(&content, &format!("<text:p text:style-name=\"{name}Restart\"/>"));
    let back = at(&content, &format!("<text:p text:style-name=\"{own}\"/>"));
    assert!(at(&content, "Words of One.") < into && into < at(&content, ">Two<"), "{content}");
    assert!(at(&content, "Words of Within.") < back && back < at(&content, ">Three<"), "{content}");

    // Where the chapters begin a page anyway, the new section or page is
    // that page: no empty page beside it.
    r.format.headings.levels[0].begins = crate::formats::Begins::Page;
    r.document.looks[0].format.headings.levels[0].begins = crate::formats::Begins::Page;
    r.key = "looks-pages".into();
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let d = unzip(&docx, "word/document.xml");
    assert_eq!(d.matches("<w:sectPr").count(), 3, "{d}");
    assert_eq!(d.matches("w:type=\"page\"").count(), 1, "only One's: {d}");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let content = unzip(&odt, "content.xml");
    assert_eq!(content.matches("text:style-name=\"Pagebreak\"").count(), 1, "only One's: {content}");
    assert_eq!(content.matches("text:style-name=\"GkLook").count(), 2, "{content}");
}

#[test]
fn every_type_that_comes_with_the_application_makes_a_document_for_word() {
    let Some(s) = setup() else { return };
    let templates = crate::templates::Templates::new(&s.resources);
    for t in templates.all() {
        let format = templates.comes_to(&t.id).unwrap();
        let mut r = request(format.style.as_deref().unwrap_or(crate::styles::FALLBACK));
        r.key = format!("format-{}", format.id);
        r.format = format.clone();
        let docx = s.work.join(format!("{}.docx", format.id));
        let e = export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default())
            .unwrap_or_else(|e| panic!("{}: {e}", format.id));
        assert!(e.warnings.is_empty(), "{}: {:?}", format.id, e.warnings);
        for part in ["word/document.xml", "word/styles.xml"] {
            roxmltree::Document::parse(&unzip(&docx, part))
                .unwrap_or_else(|e| panic!("{}, {part}: {e}", format.id));
        }
    }
}

#[test]
fn a_screenplay_is_set_as_scripts_are() {
    use crate::document::fixtures::text;
    use crate::document::{Block, Section};
    let Some(s) = setup() else { return };
    let templates = crate::templates::Templates::new(&s.resources);
    let screenplay = templates.comes_to("screenplay").unwrap();
    let mut r = request("chicago-notes-bibliography");
    r.format = screenplay;
    let part = |part: &str, words: &str| Block::of_kind(part, vec![text(words)]);
    r.document.sections.push(Section {
        level: 1,
        heading: Some(vec![text("Act one")]),
        blocks: vec![
            part("scene", "Int. Palace – night"),
            part("action", "Medea paces. The nurse watches."),
            part("character", "Nurse"),
            part("parenthetical", "quietly"),
            part("dialogue", "If only the Argo had never flown."),
            part("transition", "Cut to:"),
        ],
        element: Some("act".into()),
        kind: None,
        printed: None,
        depth: 0,
        ..Default::default()
    });
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let tex = out.join("script.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\leftskip=5.6cm") && l.contains("NURSE"), "{l}");
    assert!(l.contains("\\noindent (quietly)"), "{l}");
    let docx = out.join("script.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let xml = unzip(&docx, "word/document.xml");
    assert!(xml.contains("SceneHeading") && xml.contains("Dialogue"), "{xml}");
}

#[test]
fn the_contents_stand_where_the_template_puts_them_in_word_and_writer() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    // An article: the title page, the abstract and the keywords, then the contents, then the text.
    let r = with_parts();
    let docx = out.join("contents.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let x = unzip(&docx, "word/document.xml");
    roxmltree::Document::parse(&x).unwrap();
    let contents = at(&x, "TOC \\o");
    assert!(at(&x, "w:val=\"Title\"") < contents, "the contents after the title page: {x}");
    assert!(at(&x, "What the wrath of Achilles is.") < contents, "and after the abstract: {x}");
    assert!(contents < at(&x, "Before the first section."), "{x}");
    assert!(!x.contains("<!--gk:"), "{x}");
    let odt = out.join("contents.odt");
    export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    let c = unzip(&odt, "content.xml");
    roxmltree::Document::parse(&c).unwrap();
    let contents = at(&c, "<text:table-of-content>");
    assert!(at(&c, "text:style-name=\"Title\"") < contents, "{c}");
    assert!(at(&c, "What the wrath of Achilles is.") < contents, "{c}");
    assert!(contents < at(&c, "Before the first section."), "{c}");
    assert!(!c.contains("<!--gk:"), "{c}");
}

#[test]
fn documents_for_word_processors() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = request("chicago-author-date");
    r.format.page.size = "letter".into();
    r.format.footer.shown = false;
    r.format.header.shown = true;
    r.format.header.places.right = vec![crate::formats::Item::PageNumber];
    r.format.set_title_own_page(true);
    r.format.bibliography.look.new_page = Some(true);

    let docx = out.join("wrath.docx");
    let e = export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let document = unzip(&docx, "word/document.xml");
    roxmltree::Document::parse(&document).unwrap();
    assert!(document.contains("Nagy 1979, 73"));
    // Pandoc writes the attributes in an order of its own.
    let section = &document[document.rfind("<w:sectPr").unwrap_or(0)..];
    assert!(section.contains("w:w=\"12240\"") && section.contains("w:h=\"15840\""), "{section}");
    assert!(document.contains("w:headerReference"));
    assert!(document.contains("w:br w:type=\"page\""));
    assert!(document.contains("w:pStyle w:val=\"Bibliography\""));
    // The title page, written where the template puts it, in the styles of the reference
    // document, before the text; the abstract in its place after it, in its styles.
    assert_eq!(document.matches("w:pStyle w:val=\"Title\"").count(), 1, "{document}");
    assert_eq!(document.matches("w:pStyle w:val=\"Author\"").count(), 1, "{document}");
    assert!(at(&document, "w:val=\"Title\"") < at(&document, "w:val=\"AbstractTitle\""), "{document}");
    assert!(at(&document, "What the wrath of Achilles is.") < at(&document, "Before the first section."));
    // And the title and the author in the file's properties, which Pandoc was not given them for.
    let core = unzip(&docx, "docProps/core.xml");
    roxmltree::Document::parse(&core).unwrap();
    assert!(core.contains("<dc:title>Wrath and the hero</dc:title>"), "{core}");
    assert!(core.contains("<dc:creator>A. Scholar</dc:creator>"), "{core}");
    let styles = unzip(&docx, "word/styles.xml");
    assert!(styles.contains("w:line=\"480\""));
    assert!(styles.contains("w:styleId=\"Affiliation\""));
    assert!(unzip(&docx, "word/header1.xml").contains(" PAGE "));

    let odt = out.join("wrath.odt");
    let e = export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let content = unzip(&odt, "content.xml");
    roxmltree::Document::parse(&content).unwrap();
    assert!(content.contains("Nagy 1979, 73"));
    assert!(
        content.contains("text:style-name=\"Bibliography\""),
        "the entries of the bibliography have their style"
    );
    assert!(
        content.contains("<text:p text:style-name=\"Abstract\">What the wrath of Achilles is.</text:p>"),
        "{content}"
    );
    assert!(content.contains("<text:p text:style-name=\"AbstractTitle\">Abstract</text:p>"));
    assert_eq!(content.matches("text:style-name=\"Title\"").count(), 1, "{content}");
    assert!(at(&content, "text:style-name=\"Title\"") < at(&content, "AbstractTitle"), "{content}");
    let meta = unzip(&odt, "meta.xml");
    roxmltree::Document::parse(&meta).unwrap();
    assert!(meta.contains("<dc:title>Wrath and the hero</dc:title>"), "{meta}");
    assert!(meta.contains("<meta:initial-creator>A. Scholar</meta:initial-creator>"), "{meta}");
    let styles = unzip(&odt, "styles.xml");
    roxmltree::Document::parse(&styles).unwrap();
    assert!(styles.contains("style:name=\"Affiliation\""));
    assert!(styles.contains("fo:page-width=\"8.5000in\""));
    assert!(styles.contains("style:name=\"Bibliography\""));
    assert!(styles.contains("fo:line-height=\"200%\""));
}

#[test]
fn kinds_of_passage_and_of_words_in_word() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = with_kinds("nb");
    r.format.text.italics = crate::formats::Italics::Underline;
    let docx = out.join("kinds.docx");
    let e = export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let document = unzip(&docx, "word/document.xml");
    roxmltree::Document::parse(&document).unwrap();
    let styles = unzip(&docx, "word/styles.xml");
    roxmltree::Document::parse(&styles).unwrap();
    // Every kind of paragraph is a style that is defined, the writer's own among them.
    for style in ["Epigraph", "Attribution", "Letter", "SourceCode", "SectionBreak"] {
        assert!(document.contains(&format!("<w:pStyle w:val=\"{style}\"")), "{style} is not used: {document}");
        assert!(styles.contains(&format!("w:styleId=\"{style}\"")), "{style} is not defined");
    }
    // Pandoc writes the styles anew, with a space before the end of a tag.
    let letter = word_style(&styles, "Letter");
    assert!(
        letter.contains("w:left=\"2268\"") && letter.contains("<w:i />"),
        "as an epigraph, in italics: {letter}"
    );
    // A foreign word carries its language; a word mentioned stands in the marks of the document's.
    assert!(document.contains("<w:lang w:val=\"el\""), "{document}");
    assert!(document.contains("<w:rStyle w:val=\"Foreign\""), "{document}");
    assert!(word_style(&styles, "Foreign").contains("<w:i />"));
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
    assert!(run("ἄειδε").contains("<w:rStyle w:val=\"Foreign\""), "{document}");
    // Underlined by the mark, and by the format, which sets italics so: here and in the sample's heading.
    assert_eq!(document.matches("<w:u ").count(), 3, "{document}");
    assert!(document.contains("let x = 1;") && document.contains("let y = 2;"), "{document}");
    assert!(document.contains("* * *"), "{document}");
    assert!(!document.contains("Zzdraftzz"), "a note to oneself goes into no document");
    // A speaker within a line, in the character style beside the paragraph style of a speaker.
    assert!(document.contains("<w:rStyle w:val=\"SpeakerChar\""), "{document}");
    assert!(word_style(&styles, "SpeakerChar").contains("<w:smallCaps"), "{styles}");
    assert!(styles.contains("w:styleId=\"StageDirectionChar\""), "{styles}");

    // In English the marks are the English ones, and italics are italics.
    let r = with_kinds("en-GB");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    assert!(document.contains("“wrath”"), "{document}");
    assert_eq!(document.matches("<w:u ").count(), 1, "{document}");
}

#[test]
fn an_anonymized_document_for_word_and_for_e_readers_holds_its_pictures_without_their_details() {
    use crate::library::figures::fixtures::{exif_tags, photograph, says_nothing_of_where_or_with_what};
    let Some(s) = setup() else { return };
    let photo = add_picture(&s.pictures, "photo.jpg", &photograph(1));
    let mut r = request("chicago-author-date");
    r.document.sections[1].blocks.push(figure_of(&photo, "jpg"));
    r.document.identifiers.insert("isbn".into(), "978-0-00-000000-0".into());
    r.document.parts.push(Part {
        called: None,
        kind: "cover".into(),
        element: Some("p-cov".into()),
        title: vec![crate::document::fixtures::text("Cover")],
        sections: vec![Section {
            level: 0,
            blocks: vec![figure_of(&photo, "jpg")],
            element: Some("p-cov".into()),
            kind: Some("cover".into()),
            ..Default::default()
        }],
        printed: None,
        there: Default::default(),
    });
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
*/
