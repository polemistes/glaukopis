//! A page of the web, and a book for readers of e-books.

use super::*;

/* Of the old form: to be made anew.

#[test]
fn the_title_page_stands_where_the_template_puts_it_on_the_web_and_in_a_book() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    use GeneratedPart::{Bibliography, Body};
    let made = |part| ContentsItem::Part { part };
    // An article: the title page, the abstract and the keywords, then the contents, then the text.
    let mut r = with_parts();
    r.document.date = Some("2026".into());
    let html = out.join("article.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(!h.contains("title-block-header"), "no title block of Pandoc's: {h}");
    assert!(h.contains("<title>Wrath and the hero</title>"), "the page's title in its head: {h}");
    assert!(h.contains("<meta name=\"author\" content=\"A. Scholar\""), "{h}");
    assert!(h.contains("<meta name=\"dcterms.date\" content=\"2026\""), "{h}");
    assert_eq!(h.matches("class=\"gk-title\"").count(), 1, "{h}");
    let front = at(&h, "class=\"gk-front\"");
    let abstract_at = at(&h, "class=\"abstract\"");
    let contents = at(&h, "<nav id=\"TOC\"");
    assert!(front < abstract_at && abstract_at < contents && contents < at(&h, "Before the first section."), "{h}");
    assert!(h.contains(".gk-title p {"), "the title page set as the layout's look of the title says: {h}");
    assert!(!h.contains("<!--gk:"), "{h}");

    let epub = out.join("article.epub");
    export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
    let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
    let names: Vec<String> = archive.file_names().map(str::to_owned).collect();
    let text: String = names.iter().filter(|n| n.starts_with("EPUB/text/")).map(|n| unzip(&epub, n)).collect();
    assert_eq!(text.matches("class=\"gk-title\"").count(), 1, "{text}");
    assert!(at(&text, "class=\"gk-title\"") < at(&text, "class=\"abstract\""), "{text}");
    let opf = unzip(&epub, "EPUB/content.opf");
    assert!(opf.contains("Wrath and the hero</dc:title>") && opf.contains("A. Scholar</dc:creator>"), "{opf}");
    let css: String = names.iter().filter(|n| n.ends_with(".css")).map(|n| unzip(&epub, n)).collect();
    assert!(css.contains(".gk-title p {"), "{css}");

    // Markdown keeps the title as metadata at its head, and writes no title page.
    let md = out.join("article.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.starts_with("---") && m.contains("title: Wrath and the hero") && m.contains("A. Scholar"), "{m}");
    assert!(!m.contains("gk-front"), "{m}");

    // No title page in the template: none on the page or in the book; their titles all the same.
    r.template = Template { contents: vec![made(Body), made(Bibliography)], ..Template::plain() };
    let html = out.join("untitled.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(!h.contains("class=\"gk-title\"") && !h.contains("class=\"gk-front\""), "{h}");
    assert!(h.contains("<title>Wrath and the hero</title>"), "{h}");
    let epub = out.join("untitled.epub");
    export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
    let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
    let names: Vec<String> = archive.file_names().map(str::to_owned).collect();
    let text: String = names.iter().filter(|n| n.starts_with("EPUB/text/")).map(|n| unzip(&epub, n)).collect();
    assert!(!text.contains("gk-title"), "{text}");
    assert!(unzip(&epub, "EPUB/content.opf").contains("Wrath and the hero</dc:title>"));
}

#[test]
fn kinds_of_passage_and_of_words_on_the_web_and_in_writer() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let r = with_kinds("en-GB");
    let html = out.join("kinds.html");
    export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("class=\"gk-kind-epigraph\"") && h.contains("class=\"gk-kind-k1\""), "{h}");
    assert!(h.contains(".gk-kind-k1 { ") && h.contains("span.gk-kind-foreign { font-style: italic; }"), "{h}");
    assert!(h.contains("lang=\"el\""), "{h}");
    assert!(h.contains("<span lang=\"de\">Weltschmerz</span>"), "{h}");
    assert!(h.contains("<span lang=\"la\">Arma virumque cano.</span>"), "{h}");
    assert!(h.contains("<u>underlined</u>") && h.contains("<pre"), "{h}");
    assert!(!h.contains("Zzdraftzz"));

    let odt = out.join("kinds.odt");
    let e = export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let content = unzip(&odt, "content.xml");
    roxmltree::Document::parse(&content).unwrap();
    let styles = unzip(&odt, "styles.xml");
    roxmltree::Document::parse(&styles).unwrap();
    for style in ["Epigraph", "Attribution", "Letter", "Preformatted_20_Text", "Section_20_Break"] {
        assert!(content.contains(&format!("text:style-name=\"{style}\"")), "{style} is not used: {content}");
    }
    assert!(content.contains("<text:span text:style-name=\"Foreign\">"), "{content}");
    for tag in ["de", "la"] {
        assert!(content.contains(&format!("fo:language=\"{tag}\"")), "{tag}: {content}");
    }
    for style in ["Epigraph", "Letter", "Foreign", "Source_20_Code", "Stage_20_Direction"] {
        assert!(styles.contains(&format!("style:name=\"{style}\"")), "{style} is not defined");
    }
    assert!(!content.contains("Zzdraftzz"));
}
*/
