//! LaTeX.

use super::web::something_of_everything;
use super::*;

/// The LaTeX of a request, as text.
fn latex(s: &Setup, r: &Request) -> String {
    let tex = s.work.join("file.tex");
    export(&s.ctx(), r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    fs::read_to_string(&tex).unwrap()
}

/// What the preamble says of an environment, or of another definition that begins so.
fn defined<'a>(tex: &'a str, begins: &str) -> &'a str {
    let from = at(tex, begins);
    let end = tex[from..].find("}}\n").map_or(tex.len(), |n| from + n + 2);
    &tex[from..end]
}

#[test]
fn the_page_and_its_margins_are_the_designs() {
    let Some(s) = setup() else { return };
    // A novel: a page of its own, at the spine and across from it, and its foot.
    let l = latex(&s, &something_of_everything(&s, "novel"));
    assert!(at(&l, "twoside") < at(&l, "{article}"), "{l}");
    for said in [
        "paperwidth=354.33bp",
        "paperheight=552.76bp",
        "top=51bp",
        "bottom=67.76bp",
        "inner=46bp",
        "outer=49bp",
        "footskip=",
    ] {
        assert!(l.contains(said), "{said}: {l}");
    }
    // From line to line as it says, and not a share of the size.
    assert!(l.contains("\\renewcommand{\\normalsize}{\\fontsize{10.5bp}{14bp}\\selectfont"), "{l}");
    assert!(l.contains("\\setlength{\\parindent}{14bp}\n\\setlength{\\parskip}{0pt}"), "{l}");
    // A manuscript: one page after another, ragged, its lines far apart.
    let l = latex(&s, &something_of_everything(&s, "manuscript"));
    assert!(!l.contains("twoside") && l.contains("top=72bp") && l.contains("inner=72bp"), "{l}");
    assert!(l.contains("\\fontsize{12bp}{28bp}") && l.contains("\\usepackage[document]{ragged2e}"), "{l}");
    assert!(l.contains("\\hyphenpenalty=10000"), "{l}");
}

#[test]
fn names_are_set_as_the_design_says_and_one_in_another_style_alone() {
    let Some(s) = setup() else { return };
    let l = latex(&s, &something_of_everything(&s, "textbook"));
    // The number is in the name, as the pages count it, in a command that says the room after it. A chapter is the
    // second of the levels of a textbook, under the part.
    assert!(l.contains("\\subsection{\\texorpdfstring{{\\headnumber{{1}}} The quarrel}{1 The quarrel}}"), "{l}");
    let usual = &l[at(&l, "\\newcommand{\\HeadingsAsUsual}")..];
    assert!(
        usual.contains("\\titleformat{\\subsection}[block]") && usual.contains("\\fontsize{24bp}{29bp}"),
        "{usual}"
    );
    assert!(usual.contains("\\color[HTML]{1D5C7C}\\bfseries\\raggedright"), "{usual}");
    assert!(usual.contains("\\titlespacing*{\\subsection}{0pt}{0pt}{36bp}"), "{usual}");
    // An appendix, which is like a chapter, is in a style of its own, said before its name, and taken back after it.
    let appendix = at(&l, "\\HeadingAppendixTwo\n\n\\subsection");
    let after = appendix + at(&l[appendix..], "\\HeadingsAsUsual\n");
    assert!(l[appendix..after].contains("The scholia"), "{l}");
    assert!(l.contains("\\newcommand{\\HeadingAppendixTwo}{%"), "{l}");
    // Where the numbers are 1, 1.1 and no others LaTeX counts them itself.
    let mut r = request("chicago-author-date");
    r.document.parts.clear();
    r.says(json!({"styles": {"heading-1": {"numbered": true}}}));
    let l = latex(&s, &r);
    assert!(l.contains("\\section{The word \\emph") || l.contains("\\section{\\texorpdfstring{The word"), "{l}");
    assert!(l.contains("\\thesection}}{8bp}"), "{l}");
}

#[test]
fn every_kind_of_paragraph_is_an_environment_set_as_the_design_says() {
    let Some(s) = setup() else { return };
    let mut r = something_of_everything(&s, "plain");
    r.says(crate::document::fixtures::kinds_said());
    let l = latex(&s, &r);
    for (name, says) in [
        ("Epigraph", "\\fontsize{9.5bp}{13bp}\\selectfont\\raggedright\\leftskip=100bp"),
        ("Attribution", "\\raggedleft\\leftskip=14bp plus 1fil"),
        ("quote", "\\leftskip=14bp\\rightskip=14bp"),
        ("StageDirection", "\\itshape"),
        ("SectionBreak", "\\centering"),
        ("abstract", "\\leftskip=14bp\\rightskip=14bp"),
    ] {
        let of = defined(&l, &format!("\\stylefor{{{name}}}"));
        assert!(of.contains(says), "{name}: {of}");
    }
    assert!(l.contains("\\begin{Epigraph}\nOf arms and the man I sing"), "{l}");
    assert!(l.contains("\\begin{verbatim}\nlet x = 1;\nlet y = x + 2;\n\\end{verbatim}"), "{l}");
    // What the document has nothing of is not in it.
    assert!(!l.contains("\\stylefor{Dialogue}") && !l.contains("\\stylefor{Scene"), "{l}");
    // An attribution stands right under what it is of, as the design says of the two.
    assert!(l.contains("\\roomafter{Epigraph}{Attribution}{0pt}"), "{l}");
    // Lists, deep down too.
    assert!(l.contains("\\setlist[itemize,2]{label={\\textendash}"), "{l}");
    assert!(l.contains("\\setlist[enumerate,2]{label={\\alph*.}"), "{l}");
}

#[test]
fn a_kind_with_a_ground_or_a_border_is_a_box_and_stands_without_it_where_the_package_is_not() {
    let Some(s) = setup() else { return };
    let l = latex(&s, &something_of_everything(&s, "textbook"));
    let code = defined(&l, "\\stylefor{verbatim}");
    assert!(
        code.contains("\\begin{tcolorbox}[plainbox,boxsep=6bp") && code.contains("colback=verbatimGround"),
        "{code}"
    );
    assert!(l.contains("\\definecolor{verbatimGround}{HTML}{E8F0F2}"), "{l}");
    assert!(l.contains("\\newenvironment{tcolorbox}[1][]{}{}"), "no word is lost: {l}");
    assert!(!latex(&s, &something_of_everything(&s, "novel")).contains("tcolorbox"));
}

#[test]
fn the_title_page_and_the_lists_stand_where_the_tree_has_them_in_latex() {
    let Some(s) = setup() else { return };
    let l = latex(&s, &something_of_everything(&s, "novel"));
    let begin = at(&l, "\\begin{document}");
    let written = &l[begin..];
    for said in [
        "\\title{The anger of Achilles}\n\\subtitle{A study of the Iliad}\n\\author{A. Scholar}\n\\affiliation{University of Oslo}\n\\date{2026}\n\\maketitle",
        "\\begin{Dedication}",
        // The contents of a novel is like a chapter, the second of its levels.
        "\\subsection*{Contents}",
        "\\tableofcontents",
        "\\section*{Figures}",
        "\\listoffigures",
    ] {
        assert!(written.contains(said), "{said}: {written}");
    }
    assert!(at(written, "\\maketitle") < at(written, "\\tableofcontents"), "{written}");
    assert!(at(written, "\\listoffigures") < at(written, "The quarrel}"), "{written}");
    // The title as large as the design has it, with the room over it at the head of its page.
    let title = defined(&l, "\\stylefor{Title}");
    assert!(title.contains("{112bp}") && title.contains("\\fontsize{24bp}{30bp}"), "{title}");
    assert!(written.trim_start_matches("\\begin{document}").trim_start().starts_with("\\pagehead"), "{written}");
    // An entry of the contents, with what fills the room before the number of its page.
    assert!(l.contains("\\titlecontents{section}[14bp]"), "{l}");
    assert!(defined(&l, "\\titlecontents{subsection}").contains("\\titlerule*[0.6em]{.}\\contentspage"), "{l}");
    // The PDF says what it is.
    assert!(l[..begin].contains("pdftitle={The anger of Achilles}") && l[..begin].contains("pdfauthor={A. Scholar}"));

    // Without an element of the kind, none.
    let mut r = something_of_everything(&s, "novel");
    r.document.order = Some(vec![crate::document::Placed::Sections(0, r.document.sections.len())]);
    let l = latex(&s, &r);
    assert!(!l.contains("\\maketitle") && !l.contains("\\title{") && !l.contains("\\tableofcontents"), "{l}");
    assert!(l.contains("pdftitle={The anger of Achilles}"), "{l}");

    // A half title is set as one.
    use GeneratedPart::{Body, HalfTitle, TitlePage};
    let mut r = request("chicago-author-date");
    r.template = Template {
        contents: [HalfTitle, TitlePage, Body].into_iter().map(|part| ContentsItem::Part { part }).collect(),
        ..Template::plain()
    };
    let l = latex(&s, &r);
    assert!(at(&l, "\\begin{HalfTitle}") < at(&l, "\\title{Wrath and the hero}"), "{l}");
    assert!(l.contains("\\stylefor{HalfTitle}"), "{l}");
}

#[test]
fn heads_and_feet_follow_the_names_of_the_pages() {
    let Some(s) = setup() else { return };
    let l = latex(&s, &something_of_everything(&s, "textbook"));
    // The chapter at the left, the section at the right, each with its number: the second and the third level.
    assert!(l.contains("\\renewcommand{\\subsectionmark}[1]{\\markboth{#1}{}}"), "{l}");
    assert!(l.contains("\\renewcommand{\\subsubsectionmark}[1]{\\markright{#1}}"), "{l}");
    // The number of the page as the pages count it.
    assert!(l.contains("\\fancyhead[RO]") && l.contains("\\rightmark{}\\quad \\gkpage{}"), "{l}");
    assert!(l.contains("\\fancyhead[LE]") && l.contains("\\leftmark{}"), "{l}");
    // A page that a chapter begins has the number alone.
    let opener = &l[at(&l, "\\fancypagestyle{opener}")..];
    let opener = &opener[..at(opener, "\\AtBeginDocument")];
    assert!(opener.contains("\\gkpage{}") && !opener.contains("mark{}"), "{opener}");
    // An article: its title in the head, and the number at the foot of its first page alone.
    let l = latex(&s, &something_of_everything(&s, "article"));
    let plain = &l[at(&l, "\\fancypagestyle{plain}")..at(&l, "\\fancypagestyle{opener}")];
    assert!(plain.contains("\\fancyfoot[C]") && !plain.contains("The anger of Achilles"), "{plain}");
    assert!(l[..at(&l, "\\fancypagestyle{plain}")].contains("The anger of Achilles}}"), "{l}");
}

/// Where the pages are numbered otherwise from where the levels begin, they are numbered as from the first before, and
/// the text begins on a page at the right numbered from 1 as said.
#[test]
fn the_pages_before_the_text_are_numbered_by_themselves_in_latex() {
    let Some(s) = setup() else { return };
    let mut r = something_of_everything(&s, "textbook");
    let first = r.document.sections[0].heading.clone().unwrap();
    let first = crate::document::plain(&first);
    assert_eq!(r.form().page.numbers.numbers, crate::export::form::Numbers::RomanLower);
    let l = latex(&s, &r);
    let begin = at(&l, "\\begin{document}");
    assert!(l[..begin].contains("\\renewcommand{\\thepage}{\\roman{page}}\\def\\gkpage{\\thepage}"), "{l}");
    let text = at(&l, &format!("{first}}}"));
    let anew = at(&l, "\\renewcommand{\\thepage}{\\arabic{page}}\\setcounter{page}{1}");
    assert!(begin < anew && anew < text && l.matches("\\setcounter{page}{1}").count() == 1, "{l}");
    assert!(
        l[..anew]
            .trim_end()
            .ends_with(&format!("\\clearpage\\thispagestyle{{opener}}{}", crate::export::latex::PAGE_HEAD)),
        "{}",
        &l[..anew]
    );

    // Where no page faces another, on the next page, in the form said.
    r.says(json!({"single": true, "numbering": {"levels": {"written": "a"}}}));
    let l = latex(&s, &r);
    let anew = at(&l, "\\renewcommand{\\thepage}{\\alph{page}}");
    assert!(
        l[..anew]
            .trim_end()
            .ends_with(&format!("\\clearpage\\thispagestyle{{opener}}{}", crate::export::latex::PAGE_HEAD)),
        "{}",
        &l[..anew]
    );

    // A design that says nothing of it numbers the pages as ever.
    let l = latex(&s, &something_of_everything(&s, "novel"));
    assert!(!l.contains("\\setcounter{page}"), "{l}");
}

#[test]
fn the_lines_and_the_grounds_of_a_table_are_the_designs() {
    let Some(s) = setup() else { return };
    let mut r = request("chicago-author-date");
    r.document.sections[1].blocks.extend(loose(vec![poems_said("t", "Poems")]));
    let l = latex(&s, &r);
    assert!(l.contains("\\setlength{\\heavyrulewidth}{0.8bp}\n\\setlength{\\lightrulewidth}{0.4bp}"), "{l}");
    assert!(l.contains("\\setlength{\\tabcolsep}{6bp}"), "{l}");
    assert!(l.contains("\\tablehead{Poem} & \\tablehead{Lines}"), "{l}");
    assert!(l.contains("\\toprule") && l.contains("\\midrule\\noalign") && !l.contains("\\hline"), "{l}");
    r.says(json!({"styles": {"table": {
        "lines": "rows sides", "headGround": "#dde6ee", "otherGround": "#f4f4f4", "lineWidth": 1
    }}}));
    let l = latex(&s, &r);
    let table = &l[at(&l, "\\begin{longtable}")..];
    assert!(table.starts_with("\\begin{longtable}[]{|lr|}"), "{table}");
    assert!(!table.contains("\\toprule") && !table.contains("\\midrule"), "{table}");
    let (head, body) = (at(table, "\\rowcolor[HTML]{DDE6EE}"), at(table, "Iliad"));
    assert!(head < at(table, "\\tablehead{Poem}") && at(table, "\\tablehead{Poem}") < body, "{table}");
    assert!(table[body..].contains("\\hline\n\\rowcolor[HTML]{F4F4F4}\nOdyssey"), "{table}");
}

#[test]
fn latex_keeps_the_citations_for_biblatex_where_that_is_asked() {
    let Some(s) = setup() else { return };
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let r = request("chicago-author-date");
    let tex = out.join("wrath.tex");
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("Nagy 1979, 73"));
    let e = export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions { biblatex: true, ..Default::default() }).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(text.contains("\\printbibliography[title={Bibliography}]"), "{text}");
    assert!(text.contains("\\autocite[73]{nagy1979}") || text.contains("\\autocite[\\pno~73]{nagy1979}"), "{text}");
    assert!(text.contains("\\addbibresource{wrath.bib}") && text.contains("style=chicago-authordate"));
    assert_eq!(e.also.len(), 1);
    assert!(fs::read_to_string(out.join("wrath.bib")).unwrap().contains("@book{nagy1979,"));

    // Of a tree the bibliography stands where its element does and is called as that is, and is not where there is none.
    let mut r = r;
    r.document.parts =
        vec![part("bibliography", "Works cited", "e-works", ""), part("appendix", "Tables", "e-tables", "Rows.")];
    let body = crate::document::Placed::Sections(0, r.document.sections.len());
    r.document.order = Some(vec![body, crate::document::Placed::Part(0), crate::document::Placed::Part(1)]);
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions { biblatex: true, ..Default::default() }).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert_eq!(text.matches("\\printbibliography").count(), 1, "{text}");
    let printed = at(&text, "\\printbibliography[heading=none]");
    assert!(at(&text, "{Works cited}") < printed && printed < at(&text, " Tables}"), "{text}");
    r.document.parts.remove(0);
    r.document.order.as_mut().unwrap().truncate(2);
    export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions { biblatex: true, ..Default::default() }).unwrap();
    let text = fs::read_to_string(&tex).unwrap();
    assert!(!text.contains("\\printbibliography") && text.contains("\\end{document}"), "{text}");
    assert!(text.contains("\\autocite"), "{text}");
}

#[test]
fn kinds_of_passage_and_of_words_in_latex() {
    let Some(s) = setup() else { return };
    let l = latex(&s, &with_kinds("en-GB"));
    assert!(l.contains("\\foreignlanguage{greek}{\\emph{μῆνις}}"), "{l}");
    assert!(l.contains("\\foreignlanguage{ngerman}{Weltschmerz}"), "{l}");
    assert!(l.contains("\\foreignlanguage{latin}{Arma virumque cano.}"), "{l}");
    assert!(l.contains("\\ul{underlined}"), "{l}");
    assert!(l.contains("\\begin{verbatim}\nlet x = 1;\nlet y = 2;\n\\end{verbatim}"), "{l}");
    // A kind of the writer's own is called as they called it.
    assert!(l.contains("\\begin{Letter}\nDear friend"), "{l}");
    assert!(defined(&l, "\\stylefor{Letter}").contains("\\leftskip=100bp"), "{l}");
    assert!(!l.contains("Zzdraftzz"));
}

/// The document of every one of these types, set by both engines that can be
/// asked to; passed over where they are not installed.
#[test]
#[ignore = "sets whole documents by LaTeX, which takes a minute; needs Pandoc and LaTeX"]
fn latex_sets_what_it_is_given() {
    let Some(s) = setup() else { return };
    for engine in ["lualatex", "pdflatex"] {
        for of in ["novel", "textbook", "article", "plain", "manuscript"] {
            let mut r = something_of_everything(&s, of);
            // A note in what is said of each picture, to be found in what is set. A drawing is a PDF beside the file,
            // which both engines show without Inkscape.
            for block in r.document.sections[3].blocks.iter_mut() {
                if let Block::Paragraph { name, content, .. } = block
                    && name == crate::document::kinds::CAPTION
                {
                    let note = vec![crate::document::fixtures::text("Zzsaidzz of a picture.")];
                    content.push(Inline::Footnote { content: note, place: None });
                }
            }
            let tex = s.work.join(format!("{of}.tex"));
            export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
            let run = std::process::Command::new(engine)
                .args(["-interaction=nonstopmode", "-halt-on-error"])
                .arg(tex.file_name().unwrap())
                .current_dir(&s.work)
                .output();
            let _ = std::process::Command::new("pdftotext").arg(format!("{of}.pdf")).current_dir(&s.work).output();
            let words = fs::read_to_string(s.work.join(format!("{of}.txt"))).ok();
            let Ok(run) = run else {
                crate::testing::passed_over("LaTeX is not installed");
                return;
            };
            let said = String::from_utf8_lossy(&run.stdout);
            let wrong: Vec<&str> = said.lines().filter(|line| line.starts_with('!')).collect();
            assert!(run.status.success() && wrong.is_empty(), "{engine} and {of}: {wrong:?}");
            assert!(words.is_none_or(|words| words.contains("Zzsaidzz")), "{engine} and {of}: the note is lost");
        }
    }
}
