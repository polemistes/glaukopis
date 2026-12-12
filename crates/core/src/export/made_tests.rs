//! The tests of what Glaukopis makes deeper down than the parts (record
//! 0182): printed where it stands, about the element directly over it, in
//! every kind of document.

use std::fs;
use std::path::{Path, PathBuf};

use super::*;
use crate::document::fixtures::{cite, para, reference, text};
use crate::document::{About, Made, Placed};

struct Setup {
    _tmp: tempfile::TempDir,
    tools: Tools,
    resources: PathBuf,
    styles: Styles,
    work: PathBuf,
}

/// Nothing, when Pandoc is not installed: the tests are then passed over.
fn setup() -> Option<Setup> {
    let tools = tools::discover(&tools::Configured::default());
    if tools.pandoc.is_none() {
        crate::testing::passed_over("Pandoc is not installed");
        return None;
    }
    let tmp = tempfile::tempdir().unwrap();
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let styles = Styles::new(&resources, &tmp.path().join("styles"));
    let work = tmp.path().join("work");
    Some(Setup { _tmp: tmp, tools, resources, styles, work })
}

impl Setup {
    fn ctx(&self) -> Context<'_> {
        Context {
            tools: &self.tools,
            resources: &self.resources,
            styles: &self.styles,
            library: None,
            work: self.work.clone(),
            fonts: &[],
            pictures: None,
        }
    }
}

/// An element's section: its name, how deep it stands, its text.
fn section(depth: u8, name: &str, blocks: Vec<Block>) -> Section {
    Section {
        level: depth,
        depth,
        heading: Some(vec![text(name)]),
        blocks,
        element: Some(name.to_lowercase().replace(' ', "-")),
        ..Default::default()
    }
}

/// An element of a kind Glaukopis makes, about the sections `of`.
fn made(depth: u8, name: &str, kind: &str, of: (usize, usize), about: Option<About>) -> Section {
    Section { kind: Some(kind.into()), made: Some(Made { of, about }), ..section(depth, name, Vec::new()) }
}

/// A book of two chapters as a tree hands it over: the first with its
/// contents, two sections and its bibliography; the second with its own.
fn book(style: &str) -> Request {
    let words = |w: &str| para(vec![text(w)]);
    let sections = vec![
        section(
            1,
            "Achilles",
            vec![
                para(vec![text("The first chapter cites "), cite("r1", Some("12")), text(".")]),
                para(vec![text("And again "), cite("r1", Some("14")), text(".")]),
            ],
        ),
        made(2, "In this chapter", "contents", (0, 5), None),
        section(2, "Alpha", vec![para(vec![text("Alpha cites "), cite("r2", None), text(".")])]),
        section(2, "Beta", vec![words("Beta says nothing of its own.")]),
        made(2, "Works of the first", "bibliography", (0, 5), None),
        section(
            1,
            "Zephyr",
            vec![para(vec![text("The second chapter cites "), cite("r2", None), text(" and "), cite("r1", None)])],
        ),
        made(2, "Works of the second", "bibliography", (5, 7), None),
    ];
    let document = Document {
        title: vec![text("Wrath")],
        language: Some("en-GB".into()),
        order: Some(vec![Placed::Sections(0, sections.len())]),
        sections,
        references: vec![
            reference(
                "r1",
                "nagy1979",
                "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the {Achaeans}}, publisher={Johns Hopkins University Press}, location={Baltimore}, date={1979}}",
            ),
            reference(
                "r2",
                "west1988",
                "@article{west1988, author={West, M. L.}, title={The Rise of the {Greek} Epic}, journaltitle={Journal of Hellenic Studies}, volume={108}, date={1988}, pages={151--172}}",
            ),
        ],
        ..Default::default()
    };
    Request::new(document, style, DocumentFormat { name: "Test".into(), ..Default::default() }, "made")
}

fn page_words(p: &Preview) -> String {
    (0..p.count)
        .map(|n| p.pages[n].texts.iter().map(|t| t.text.trim().to_owned()).collect::<Vec<_>>().join(" "))
        .collect::<Vec<_>>()
        .join(" ")
}

fn count(text: &str, words: &str) -> usize {
    text.matches(words).count()
}

#[test]
fn the_contents_under_a_chapter_are_the_chapters_in_the_pages() {
    let Some(s) = setup() else { return };
    let mut r = book("chicago-author-date");
    r.key = "made-contents".into();
    let p = preview(&s.ctx(), &r).unwrap();
    let words = page_words(&p);
    let t = fs::read_to_string(s.work.join("made-contents/preview/document.typ")).unwrap();
    assert!(
        t.contains("#outline(title: none, indent: auto, target: selector(heading.where(outlined: true)).after(<gk-from-1>).before(<gk-to-1>))"),
        "{t}"
    );
    // The sections of the first chapter in its contents and as headings; the second chapter only as its heading.
    assert_eq!(count(&words, "Alpha"), 3, "the heading, the contents, the words: {words}");
    assert_eq!(count(&words, "Beta"), 3, "{words}");
    assert_eq!(count(&words, "Zephyr"), 1, "{words}");
    // Its name over it, which is in no contents.
    assert_eq!(count(&words, "In this chapter"), 1, "{words}");
}

#[test]
fn a_title_page_under_an_element_prints_its_details() {
    let Some(s) = setup() else { return };
    let mut r = book("chicago-author-date");
    let about = About {
        title: vec![text("The second book")],
        subtitle: Some("Of the sea".into()),
        contributors: vec![Contributor { name: "B. Writer".into(), ..Default::default() }],
        ..Default::default()
    };
    r.document.sections.insert(6, made(2, "Its title page", "title-page", (5, 8), Some(about)));
    let n = r.document.sections.len();
    r.document.sections[7].made.as_mut().unwrap().of = (5, 8);
    r.document.order = Some(vec![Placed::Sections(0, n)]);
    r.key = "made-title".into();
    let words = page_words(&preview(&s.ctx(), &r).unwrap());
    assert!(at(&words, "Zephyr") < at(&words, "The second book"), "{words}");
    assert!(words.contains("Of the sea") && words.contains("B. Writer"), "{words}");
    // Nothing of the document's own title: no element places a title page for it.
    assert!(!words.contains("Wrath"), "{words}");
}

fn at(text: &str, words: &str) -> usize {
    text.find(words).unwrap_or_else(|| panic!("“{words}” is not in the document:\n{text}"))
}

/// The words of the pages from where some words first stand up to where others do, or to the end.
fn between<'a>(text: &'a str, from: &str, to: Option<&str>) -> &'a str {
    let start = at(text, from);
    let end = to.map_or(text.len(), |to| start + at(&text[start..], to));
    &text[start..end]
}

#[test]
fn each_chapter_numbers_its_citations_anew_and_lists_its_own_works() {
    let Some(s) = setup() else { return };
    let mut r = book("ieee");
    r.key = "made-numbers".into();
    let p = preview(&s.ctx(), &r).unwrap();
    assert!(p.warnings.is_empty(), "{:?}", p.warnings);
    let words = page_words(&p);
    // The first chapter cites Nagy first, the second West: each is [1] in its own chapter.
    assert!(between(&words, "The first chapter cites", Some("And")).contains("[1, p. 12]"), "{words}");
    assert!(between(&words, "The second chapter cites", Some("and")).contains("[1]"), "{words}");
    let first = between(&words, "Works of the first", Some("Zephyr"));
    let second = between(&words, "Works of the second", None);
    assert!(at(first, "Nagy") < at(first, "West"), "{first}");
    assert!(at(second, "West") < at(second, "Nagy"), "{second}");
}

#[test]
fn notes_begin_anew_in_each_chapter_and_a_bibliography_of_the_book_lists_all() {
    let Some(s) = setup() else { return };
    let mut r = book("chicago-notes-bibliography-17th-edition");
    // A bibliography of the whole book at its end, a part of it.
    r.document.parts = vec![Part {
        called: None,
        kind: "bibliography".into(),
        element: Some("works".into()),
        title: vec![text("Works of the book")],
        sections: Vec::new(),
        printed: None,
        there: Default::default(),
    }];
    let n = r.document.sections.len();
    r.document.order = Some(vec![Placed::Sections(0, n), Placed::Part(0)]);
    r.key = "made-notes".into();
    let p = preview(&s.ctx(), &r).unwrap();
    assert!(p.warnings.is_empty(), "{:?}", p.warnings);
    let words = page_words(&p);
    // Nagy in full in the first note of each chapter, the second time in the first chapter short, and in each
    // of the three lists: the second chapter's note is the first of its own.
    assert_eq!(count(&words, "Nagy, 14."), 1, "{words}");
    assert_eq!(count(&words, "Johns Hopkins"), 5, "two notes in full and three lists: {words}");
    let book = between(&words, "Works of the book", None);
    assert!(book.contains("Nagy") && book.contains("West"), "{book}");
}

/// A book whose words are its own, so that nothing kept of another test's runs serves it.
fn kept_book(word: &str) -> Request {
    let mut r = book("ieee");
    for s in &mut r.document.sections {
        if let Some(Block::Paragraph { content, .. }) = s.blocks.first_mut() {
            content.insert(0, text(&format!("{word} ")));
        }
    }
    // A bibliography of the section Alpha within the first chapter's.
    r.document.sections.insert(3, made(3, "Works of Alpha", "bibliography", (2, 4), None));
    r.document.sections[1].made.as_mut().unwrap().of = (0, 6);
    r.document.sections[5].made.as_mut().unwrap().of = (0, 6);
    r.document.sections[7].made.as_mut().unwrap().of = (6, 8);
    r.document.order = Some(vec![Placed::Sections(0, 8)]);
    r.key = format!("made-kept-{word}");
    r
}

/// How many runs the ranges of a document ask of citeproc, as the pages are made.
fn asked_for(s: &Setup, r: &Request) -> usize {
    let ctx = s.ctx();
    let dir = work_dir(&ctx, &r.key, "preview").unwrap();
    let placed = place_files(&ctx, r, &dir, "files", true);
    let mut prepared = prepare(&ctx, r, Target::Typst, false, placed).unwrap();
    let args = citing(&ctx, r, &prepared, &dir).unwrap().unwrap();
    let stop = std::sync::atomic::AtomicBool::new(false);
    let worked = ranged::citations(ctx.tools, &args, &mut prepared.json, &prepared.heres, &dir, &stop).unwrap();
    assert!(worked.unplaced.is_empty());
    worked.asked
}

/// The first paragraph of a section, to be changed.
fn first_words(r: &mut Request, section: usize) -> &mut Vec<Inline> {
    match &mut r.document.sections[section].blocks[0] {
        Block::Paragraph { content, .. } => content,
        other => panic!("not a paragraph: {other:?}"),
    }
}

#[test]
fn a_range_that_did_not_change_is_not_asked_for_again() {
    let Some(s) = setup() else { return };
    let word = format!("Kept{}", std::process::id());
    let r = kept_book(&word);
    assert_eq!(asked_for(&s, &r), 3, "Alpha, the first chapter, the second");
    assert_eq!(asked_for(&s, &r), 0, "nothing changed");
    // A word changed in the second chapter: that chapter alone.
    let mut changed = r.clone();
    first_words(&mut changed, 6).push(text(" More."));
    assert_eq!(asked_for(&s, &changed), 1);
    // A word changed in Alpha: Alpha, and the chapter around it.
    let mut changed = r.clone();
    first_words(&mut changed, 2).push(text(" More."));
    assert_eq!(asked_for(&s, &changed), 2);
}

/// A table with a caption, of one cell.
fn table(caption: &str) -> Block {
    Block::Table(crate::document::Table {
        id: caption.to_lowercase(),
        caption: vec![text(caption)],
        rows: vec![vec![crate::document::Cell { content: vec![para(vec![text("x")])], ..Default::default() }]],
        ..Default::default()
    })
}

/// The book with a table in Alpha and one in the second chapter, a list of
/// the tables under the first chapter, and a bibliography of the whole book
/// at its end.
fn book_with_all(style: &str) -> Request {
    let mut r = book(style);
    r.document.sections[2].blocks.push(table("Zztablezz"));
    r.document.sections[5].blocks.push(table("Qqtableqq"));
    r.document.sections.insert(2, made(2, "Tables of the chapter", "list-of-tables", (0, 6), None));
    r.document.sections[1].made.as_mut().unwrap().of = (0, 6);
    r.document.sections[5].made.as_mut().unwrap().of = (0, 6);
    r.document.sections[7].made.as_mut().unwrap().of = (6, 8);
    r.document.parts = vec![Part {
        called: None,
        kind: "bibliography".into(),
        element: Some("works".into()),
        title: vec![text("Works of the book")],
        sections: Vec::new(),
        printed: None,
        there: Default::default(),
    }];
    r.document.order = Some(vec![Placed::Sections(0, 8), Placed::Part(0)]);
    r
}

/// Reads a file inside a file of zip.
fn unzip(path: &Path, name: &str) -> String {
    let mut zip = zip::ZipArchive::new(fs::File::open(path).unwrap()).unwrap();
    let mut out = String::new();
    std::io::Read::read_to_string(&mut zip.by_name(name).unwrap(), &mut out).unwrap();
    out
}

#[test]
fn the_pages_list_the_tables_of_the_chapter_alone() {
    let Some(s) = setup() else { return };
    let mut r = book_with_all("ieee");
    r.key = "made-tables".into();
    let p = preview(&s.ctx(), &r).unwrap();
    assert!(p.warnings.is_empty(), "{:?}", p.warnings);
    let words = page_words(&p);
    // The list names the table of the chapter as Typst names a table, and not that of the second chapter.
    let list = between(&words, "Tables of the chapter", Some("Alpha"));
    assert_eq!(count(&list["Tables of the chapter".len()..], "Table"), 1, "{words}");
    let book = between(&words, "Works of the book", None);
    assert!(book.contains("Nagy") && book.contains("West"), "{book}");
}

#[test]
fn every_kind_of_file_makes_what_is_made_under_a_chapter_the_chapters() {
    let Some(s) = setup() else { return };
    let ctx = s.ctx();
    let out = s.work.join("out");
    fs::create_dir_all(&out).unwrap();
    let mut r = book_with_all("ieee");
    r.key = "made-kinds".into();
    let made = |target: Target, name: &str, options: &ExportOptions| -> (PathBuf, Exported) {
        let path = out.join(name);
        let e = export(&ctx, &r, target, &path, options).unwrap();
        (path, e)
    };
    let plain = ExportOptions::default();

    // Word: a field of contents and of tables bounded by bookmarks; each list its own, numbered anew.
    let (docx, e) = made(Target::Docx, "made.docx", &plain);
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let d = unzip(&docx, "word/document.xml");
    assert!(d.contains("TOC \\o &quot;1-9&quot; \\h \\z \\u \\b gk_made_1"), "{d}");
    assert!(d.contains("TOC \\h \\z \\t &quot;Table Caption&quot; \\c \\b gk_made_2"), "{d}");
    let (open, close) = (at(&d, "w:name=\"gk_made_1\""), at(&d, "<w:bookmarkEnd w:id=\"900001\""));
    assert!(open < at(&d, "Alpha cites") && at(&d, "Beta says") < close && close < at(&d, "Zephyr"), "{d}");
    assert_eq!(count(&d, "Johns Hopkins"), 3, "three lists: {d}");

    // Writer: the lists written out, with what stands under the chapter alone.
    let (odt, e) = made(Target::Odt, "made.odt", &plain);
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let c = unzip(&odt, "content.xml");
    assert_eq!(count(&c, "Johns Hopkins"), 3, "{c}");
    assert_eq!(count(&c, "Zztablezz"), 2, "the table and the list: {c}");
    assert_eq!(count(&c, "Qqtableqq"), 1, "{c}");

    // The web: lists of links, and every entry of every bibliography an id of its own.
    let (html, e) = made(Target::Html, "made.html", &plain);
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let h = fs::read_to_string(&html).unwrap();
    assert!(h.contains("href=\"#gk-made-1\""), "{h}");
    for id in ["ref-nagy1979", "ref-3-nagy1979", "ref-4-nagy1979"] {
        assert_eq!(count(&h, &format!("id=\"{id}\"")), 1, "{id}: {h}");
    }
    assert!(between(&h, "The second chapter cites", Some("</p>")).contains("[1]"), "{h}");

    // The e-book: the same, in its chapters.
    let (epub, e) = made(Target::Epub, "made.epub", &plain);
    assert!(e.warnings.iter().all(|w| w.contains("Deprecated")), "{:?}", e.warnings);
    assert!(fs::metadata(&epub).unwrap().len() > 0);

    // Markdown keeps the citations, and says that the bibliographies under the chapters are not made.
    let (md, e) = made(Target::Markdown, "made.md", &plain);
    let m = fs::read_to_string(&md).unwrap();
    assert!(m.contains("(#gk-made-1)") && m.contains("[@nagy1979"), "{m}");
    assert_eq!(e.warnings.len(), 2, "{:?}", e.warnings);

    // LaTeX: the partial contents and lists of titletoc, and the citations numbered anew.
    let (tex, e) = made(Target::Latex, "made.tex", &plain);
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let t = fs::read_to_string(&tex).unwrap();
    assert!(t.contains("\\usepackage{titletoc}"), "{t}");
    assert!(at(&t, "\\startcontents[gk_made_1]") < at(&t, "\\printcontents[gk_made_1]{}{2}"), "{t}");
    assert!(at(&t, "\\printlist[gk_made_2]{lot}") < at(&t, "\\stoplist[gk_made_2]{lot}"), "{t}");
    assert_eq!(count(&t, "Johns Hopkins"), 3, "{t}");

    // LaTeX of BibLaTeX: a section of its own for each chapter's bibliography, and the book's lists all.
    let biblatex = ExportOptions { biblatex: true };
    let (tex, e) = made(Target::Latex, "made-biblatex.tex", &biblatex);
    assert!(e.warnings.is_empty(), "{:?}", e.warnings);
    let t = fs::read_to_string(&tex).unwrap();
    assert_eq!(count(&t, "\\begin{refsection}"), 2, "{t}");
    assert_eq!(count(&t, "\\printbibliography[heading=none]"), 2, "{t}");
    assert!(at(&t, "\\end{refsection}") < at(&t, "Zephyr"), "{t}");
    assert!(t.contains("\\nocite{nagy1979,west1988}"), "{t}");

    // The PDF of LaTeX, where there is LaTeX: the chapter's contents list its sections, not the second chapter.
    if s.tools.latex_engine().is_ok() {
        let (pdf, e) = made(Target::PdfLatex, "made.pdf", &plain);
        assert!(fs::read(&pdf).unwrap().starts_with(b"%PDF"), "{:?}", e.warnings);
        let text = std::process::Command::new("pdftotext").arg(&pdf).arg("-").output();
        if let Some(text) = text.ok().filter(|t| t.status.success()) {
            let text = String::from_utf8_lossy(&text.stdout).split_whitespace().collect::<Vec<_>>().join(" ");
            assert_eq!(count(&text, "Beta"), 3, "the heading, the contents, the words: {text}");
            assert_eq!(count(&text, "Zephyr"), 1, "{text}");
        }
    }
}

/// A book of thirty chapters, each of ten paragraphs that cite two of forty
/// works, each chapter with its bibliography where `each`, else one
/// bibliography of the book at its end; `word` makes its words its own.
fn thirty_chapters(each: bool, word: &str) -> Request {
    let references: Vec<_> = (0..40)
        .map(|i| {
            reference(
                &format!("w{i}"),
                &format!("author{i}"),
                &format!(
                    "@book{{author{i}, author={{Writer{i}, Anne}}, title={{A Book of the Number {i}}}, publisher={{Press}}, location={{Bergen}}, date={{{}}}}}",
                    1900 + i
                ),
            )
        })
        .collect();
    let mut sections = Vec::new();
    for c in 0..30 {
        let from = sections.len();
        let paragraphs = (0..10)
            .map(|p| {
                para(vec![
                    text(&format!("{word} chapter {c}, paragraph {p}, cites ")),
                    cite(&format!("w{}", (c + p) % 40), Some(&format!("{}", p + 1))),
                    text(" and "),
                    cite(&format!("w{}", (c * 3 + p) % 40), None),
                    text("."),
                ])
            })
            .collect();
        sections.push(section(1, &format!("Chapter {c}"), paragraphs));
        if each {
            sections.push(made(2, &format!("Works of chapter {c}"), "bibliography", (from, from + 2), None));
        }
    }
    let n = sections.len();
    let document = Document {
        title: vec![text("Thirty")],
        language: Some("en-GB".into()),
        order: Some(vec![Placed::Sections(0, n), Placed::Part(0)]),
        parts: if each {
            Vec::new()
        } else {
            vec![Part { kind: "bibliography".into(), title: vec![text("Works")], ..Default::default() }]
        },
        sections,
        references,
        ..Default::default()
    };
    let mut r =
        Request::new(document, "chicago-author-date", DocumentFormat { name: "Test".into(), ..Default::default() }, "");
    r.key = format!("thirty-{each}-{word}");
    r
}

/// The time the pages of a book of thirty chapters take, with a bibliography
/// for each chapter and with one for the book; and again after a change in
/// one chapter. For the record (0182): run with `cargo test -p
/// glaukopis-core --lib thirty_chapters_measured -- --ignored --nocapture`.
#[test]
#[ignore]
fn thirty_chapters_measured() {
    let Some(s) = setup() else { return };
    let word = format!("M{}", std::process::id());
    for each in [false, true] {
        let mut r = thirty_chapters(each, &word);
        let began = std::time::Instant::now();
        let p = preview(&s.ctx(), &r).unwrap();
        let first = began.elapsed();
        first_words(&mut r, if each { 20 } else { 10 }).push(text(" Changed."));
        let began = std::time::Instant::now();
        preview(&s.ctx(), &r).unwrap();
        let again = began.elapsed();
        println!(
            "{}: {} pages, the first time {first:?}, after a change in one chapter {again:?}",
            if each { "a bibliography for each chapter" } else { "one bibliography for the book" },
            p.count
        );
    }
}
