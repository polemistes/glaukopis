//! LaTeX.

use super::*;

/* Of the old form: to be made anew.

#[test]
fn latex_follows_the_look_of_an_element() {
    use crate::document::fixtures::text;
    use crate::document::{Block, ElementLook, Section};
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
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
    // Two in larger type, on a page in landscape without its footer, its pages counted anew in roman.
    let mut two = r.format.clone();
    two.font.size = 14.0;
    two.footer.shown = false;
    two.header.shown = true;
    two.header.places.right = vec![crate::formats::Item::PageNumber];
    two.page.size = "custom".into();
    two.page.width = crate::formats::Length::mm(297.0);
    two.page.height = crate::formats::Length::mm(210.0);
    two.page.numbering = crate::formats::NumberStyle::RomanLower;
    two.page.restart = true;
    r.document.looks = vec![ElementLook { element: "two".into(), format: two }];

    let tex = out.join("looks.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    let at = |w: &str| l.find(w).unwrap_or_else(|| panic!("{w} in {l}"));
    assert!(l.contains("\\fancypagestyle{gklook") && l.contains("\\newcommand{\\gkopener}"), "{l}");
    let into = &l[at("\\section{One}")..at("\\section{Two}")];
    assert!(into.contains("\\clearpage") && into.contains("\\newgeometry{layoutwidth=841.89"), "{into}");
    assert!(into.contains("\\pagenumbering{roman}") && into.contains("\\gktype{14}{16.8}"), "{into}");
    // Back to the document's look after Within, which is Two's.
    let back = &l[at("\\subsection{Within}")..at("\\section{Three}")];
    assert!(back.contains("\\newgeometry{layoutwidth=595.28bp,layoutheight=841.89bp"), "{back}");
    assert!(back.contains("\\gdef\\thepage{\\arabic{page}}") && !back.contains("\\pagenumbering"), "{back}");
    assert!(back.contains("\\gktype{12}{14.4}"), "{back}");
    assert_eq!(l.matches("\\newgeometry").count(), 2, "no look elsewhere: {l}");
}

#[test]
fn chapters_begin_on_right_hand_pages_with_bare_openers() {
    use crate::document::fixtures::text;
    use crate::document::{Block, Section};
    use crate::formats::{Begins, Item, Margin, Sides};
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    // Three chapters, the second long enough for pages that are no openers.
    let para = |w: &str| Block::paragraph(vec![text(&w.repeat(40))]);
    r.document.sections = (1..=3)
        .map(|n| Section {
            level: 1,
            heading: Some(vec![text(&format!("Chapter {n}"))]),
            blocks: if n == 2 {
                (0..30).map(|_| para("Many words follow. ")).collect()
            } else {
                vec![para("One. ")]
            },
            element: Some(format!("c{n}")),
            kind: None,
            printed: None,
            depth: 0,
            ..Default::default()
        })
        .collect();
    r.format.headings.levels[0].begins = Begins::RightPage;
    r.format.footer.openers = false;
    r.format.header = Margin {
        shown: true,
        openers: false,
        places: Sides { right: vec![Item::Text { text: "Running".into() }], ..Default::default() },
        ..Default::default()
    };
    r.key = "right-hand".into();
    // Word: the chapters begin sections on odd pages, whose first page has the openers' header.
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let docx = out.join("right-hand.docx");
    export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
    let document = unzip(&docx, "word/document.xml");
    roxmltree::Document::parse(&document).unwrap();
    assert_eq!(document.matches("<w:type w:val=\"oddPage\"/>").count(), 3, "{document}");
    assert!(document.contains("<w:headerReference w:type=\"first\" r:id=\"rIdGkheaderOpenerxml\"/>"), "{document}");
    assert!(unzip(&docx, "word/headerOpener.xml").contains("<w:tab/>"));
    assert!(!unzip(&docx, "word/headerOpener.xml").contains("Running"));
    assert!(unzip(&docx, "word/header1.xml").contains("Running"));
    // LaTeX: a right-hand page before each, and the openers' style of page.
    let tex = out.join("right-hand.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert_eq!(
        l.matches("\\ifodd\\value{page}\\else\\hbox{}\\thispagestyle{empty}\\newpage\\fi\\thispagestyle{opener}")
            .count(),
        3,
        "{l}"
    );
}

#[test]
fn the_title_page_and_the_lists_stand_where_the_template_puts_them_in_latex() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    use GeneratedPart::{Bibliography, Body, HalfTitle, TitlePage};
    let made = |part| ContentsItem::Part { part };
    // An article: the title page, the abstract and the keywords, the contents, then the text.
    let mut r = with_parts();
    r.document.subtitle = Some("A study of the Iliad".into());
    r.document.contributors[0].affiliation = Some("The University".into());
    let tex = out.join("article.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    let begin = at(&l, "\\begin{document}");
    let title = at(&l, "\\title{Wrath and the hero");
    let made_title = at(&l, "\\maketitle");
    let abstract_at = at(&l, "\\begin{abstract}");
    let contents = at(&l, "\\tableofcontents");
    let body = at(&l, "Before the first section.");
    assert!(begin < title && title < made_title && made_title < abstract_at, "{l}");
    assert!(abstract_at < at(&l, "What the wrath of Achilles is.") && at(&l, "\\end{abstract}") < contents, "{l}");
    assert!(contents < body, "{l}");
    assert!(
        l[title..made_title].contains("A study of the Iliad") && l[title..made_title].contains("The University"),
        "{l}"
    );
    // The PDF says what it is, from the preamble, without printing it again.
    assert!(
        l[..begin].contains("pdftitle={Wrath and the hero}") && l[..begin].contains("pdfauthor={A. Scholar}"),
        "{l}"
    );
    assert_eq!(l.matches("\\maketitle").count(), 1, "{l}");
    assert_eq!(l.matches("\\tableofcontents").count(), 1, "{l}");

    // No title page in the template: none in the document, and the PDF's title all the same.
    r.template = Template { contents: vec![made(Body), made(Bibliography)], ..Template::plain() };
    let tex = out.join("untitled.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(!l.contains("\\maketitle") && !l.contains("\\title{"), "{l}");
    assert!(l.contains("pdftitle={Wrath and the hero}"), "{l}");

    // A book's order: the half title, a page, then the title.
    r.template = Template { contents: vec![made(HalfTitle), made(TitlePage), made(Body)], ..Template::plain() };
    let tex = out.join("book.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    let begin = at(&l, "\\begin{document}");
    let half = begin + at(&l[begin..], "Wrath and the hero");
    let after = half + at(&l[half..], "\\clearpage");
    assert!(after < at(&l, "\\maketitle"), "{l}");
}

#[test]
fn latex_and_markdown() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = request("chicago-author-date");

    let tex = out.join("wrath.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("\\documentclass"));
    assert!(text.contains("Nagy 1979, 73"));
    assert!(text.contains("\\titleformat{\\section}"));
    assert!(text.contains("\\setstretch{2}"));

    // A title with what LaTeX and the options of biblatex take as signs of their own.
    r.format.bibliography.title = "Works & Days, 100% [cited]".into();
    let e = export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions { biblatex: true }).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("\\printbibliography[title={Works \\& Days, 100\\% [cited]}]"), "{text}");
    assert!(text.contains("\\autocite[73]{nagy1979}") || text.contains("\\autocite[\\pno~73]{nagy1979}"), "{text}");
    assert!(text.contains("\\addbibresource{wrath.bib}"));
    assert!(text.contains("style=chicago-authordate"));
    assert_eq!(e.also.len(), 1);
    assert!(fs::read_to_string(out.join("wrath.bib")).unwrap().contains("@book{nagy1979,"));

    let md = out.join("wrath.md");
    export(&s.ctx(), &r, Target::Markdown, &md, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&md).unwrap();
    assert!(text.contains("# The word *mênis*"));
    assert!(text.contains("@nagy1979"));
    assert!(text.contains("\\*more\\*"), "what looks like markup in the text is text");
}

#[test]
fn kinds_of_passage_and_of_words_in_latex() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let r = with_kinds("en-GB");
    let tex = out.join("kinds.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let l = fs::read_to_string(&tex).unwrap();
    assert!(l.contains("\\foreignlanguage{greek}{\\emph{μῆνις}}"), "{l}");
    assert!(l.contains("\\foreignlanguage{ngerman}{Weltschmerz}"), "{l}");
    assert!(l.contains("\\foreignlanguage{latin}{Arma virumque cano.}"), "{l}");
    assert!(l.contains("\\ul{underlined}"), "{l}");
    assert!(l.contains("\\begin{verbatim}\nlet x = 1;\nlet y = 2;\n\\end{verbatim}"), "{l}");
    assert!(l.contains("\\leftskip=4cm") && l.contains("\\itshape\\raggedright\\noindent Dear friend"), "{l}");
    assert!(!l.contains("Zzdraftzz"));
}
*/
