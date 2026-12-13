//! What is set of a part for one element holds for that element, and for
//! no other of its kind, in every kind of file (record 0191).

use std::fs;
use std::path::{Path, PathBuf};

use super::*;
use crate::document::fixtures::{para, text};
use crate::document::{About, ElementLook, Made, Placed};

pub(super) struct Setup {
    _tmp: tempfile::TempDir,
    tools: Tools,
    resources: PathBuf,
    styles: Styles,
    pub(super) work: PathBuf,
}

/// Nothing, when Pandoc is not installed: the tests are then passed over.
pub(super) fn setup() -> Option<Setup> {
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

/// The words of each page that a page of the web is broken into where it is
/// printed: which page a thing stands on, as the parts and the elements have
/// it, is the same in every kind of file.
pub(super) fn pages_of(html: &str) -> Vec<String> {
    let body = &html[at(html, "<body")..];
    let words = |page: &str| {
        let within = page.split('<').skip(1).filter_map(|piece| Some(piece.split_once('>')?.1));
        within.collect::<String>().split_whitespace().collect::<Vec<_>>().join(" ")
    };
    body.split("<div class=\"gk-new-page\"").map(|page| words(&format!("<{page}"))).collect()
}

impl Setup {
    pub(super) fn ctx(&self) -> Context<'_> {
        Context {
            tools: &self.tools,
            resources: &self.resources,
            styles: &self.styles,
            library: None,
            work: self.work.clone(),
            pictures: None,
        }
    }

    /// The words of each page, as a page of the web has them.
    fn pages(&self, r: &mut Request, key: &str) -> Vec<String> {
        r.key = key.into();
        pages_of(&self.file(r, Target::Html, &format!("{key}.html")))
    }

    /// What a file made of it says: of Word and Writer their document, of the e-book all its pages and styles.
    fn file(&self, r: &Request, target: Target, name: &str) -> String {
        use std::io::Read;
        let out = self.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let path = out.join(name);
        export(&self.ctx(), r, target, &path, &ExportOptions::default()).unwrap();
        let inner: &[&str] = match target {
            Target::Docx => &["word/document.xml"],
            Target::Odt => &["content.xml"],
            Target::Epub => &[".xhtml", ".css"],
            _ => return fs::read_to_string(&path).unwrap(),
        };
        let mut archive = zip::ZipArchive::new(fs::File::open(&path).unwrap()).unwrap();
        let names: Vec<String> =
            archive.file_names().filter(|n| inner.iter().any(|i| n.ends_with(i))).map(str::to_owned).collect();
        let mut all = String::new();
        for name in names {
            archive.by_name(&name).unwrap().read_to_string(&mut all).unwrap();
        }
        all
    }
}

fn part(kind: &str, element: &str, words: &str) -> Part {
    let own = Section { blocks: vec![para(vec![text(words)])], element: Some(element.into()), ..Section::default() };
    Part {
        kind: kind.into(),
        element: Some(element.into()),
        title: vec![text("Its name")],
        sections: if words.is_empty() { Vec::new() } else { vec![own] },
        ..Part::default()
    }
}

/// A document of a tree: some parts, then the text.
fn document(parts: Vec<Part>) -> Request {
    let mut document = crate::document::fixtures::sample();
    let order = (0..parts.len()).map(Placed::Part).chain([Placed::Sections(0, document.sections.len())]).collect();
    document.parts = parts;
    document.order = Some(order);
    Request::new(document, "chicago-author-date", DocumentFormat { name: "Test".into(), ..Default::default() }, "there")
}

/// The document's own look with a change, for one element.
fn for_one(r: &mut Request, element: &str, change: impl Fn(&mut DocumentFormat)) {
    let mut format = r.format.clone();
    change(&mut format);
    r.document.looks.push(ElementLook { element: element.into(), format });
}

fn own_page(kind: &'static str, on: bool) -> impl Fn(&mut DocumentFormat) {
    move |f| f.parts.entry(kind.into()).or_default().own_page = Some(on)
}

const BODY: &str = "Before the first section.";

fn at(text: &str, words: &str) -> usize {
    text.find(words).unwrap_or_else(|| panic!("“{words}” is not in the document:\n{text}"))
}

#[test]
fn one_dedication_has_a_page_of_its_own_and_another_not() {
    let Some(s) = setup() else { return };
    let two = || {
        document(vec![part("dedication", "first", "For the goddess."), part("dedication", "second", "For the hero.")])
    };

    // Each on a page of its own, as the kind is; then the second alone without.
    let mut r = two();
    assert_eq!(s.pages(&mut r, "both").len(), 3);
    for_one(&mut r, "second", own_page("dedication", false));
    let pages = s.pages(&mut r, "second-without");
    assert_eq!(pages.len(), 2, "{pages:?}");
    assert!(pages[0].contains("For the goddess.") && !pages[0].contains("For the hero."), "{pages:?}");
    assert!(pages[1].contains("For the hero.") && pages[1].contains(BODY), "{pages:?}");

    // The other way round: neither has one in the document, and the first alone does.
    let mut other = two();
    own_page("dedication", false)(&mut other.format);
    assert_eq!(s.pages(&mut other, "neither").len(), 1);
    for_one(&mut other, "first", own_page("dedication", true));
    let pages = s.pages(&mut other, "first-with");
    assert_eq!(pages.len(), 2, "{pages:?}");
    assert!(pages[0].contains("For the goddess.") && !pages[0].contains("For the hero."), "{pages:?}");
    assert!(pages[1].contains("For the hero.") && pages[1].contains(BODY), "{pages:?}");

    // The same in every other kind of file: a break after the first and none after the second.
    for (name, r) in [("second", &r), ("first", &other)] {
        for (target, ending, page) in [
            (Target::Docx, "docx", "w:br w:type=\"page\""),
            (Target::Odt, "odt", "text:style-name=\"Pagebreak\""),
            (Target::Latex, "tex", "\\clearpage"),
            (Target::Html, "html", "<div class=\"gk-new-page\">"),
        ] {
            let t = s.file(r, target, &format!("{name}.{ending}"));
            let (first, second, body) = (at(&t, "For the goddess."), at(&t, "For the hero."), at(&t, BODY));
            assert_eq!(t[first..second].matches(page).count(), 1, "{name}.{ending}: {t}");
            assert_eq!(t[second..body].matches(page).count(), 0, "{name}.{ending}: {t}");
        }
        // A page of its own begins a way down, where the kind of file sets it so.
        let t = s.file(r, Target::Html, &format!("{name}-down.html"));
        assert_eq!(t.matches("gk-own-page\"").count(), 1, "{t}");
        let t = s.file(r, Target::Latex, &format!("{name}-down.tex"));
        assert_eq!(t.matches("\\vspace*{0.3\\textheight}").count(), 1, "{t}");
    }
}

#[test]
fn a_part_deeper_down_is_what_the_look_it_stands_in_says() {
    let Some(s) = setup() else { return };
    let mut r = document(Vec::new());
    let n = r.document.sections.len();
    let section = |level: u8, element: &str, kind: Option<&str>| Section {
        level,
        depth: level,
        heading: Some(vec![text(element)]),
        blocks: vec![para(vec![text(&format!("Words of {element}."))])],
        element: Some(element.into()),
        kind: kind.map(str::to_owned),
        ..Section::default()
    };
    r.document.sections.extend([
        section(1, "one", None),
        section(2, "inone", Some("dedication")),
        section(1, "two", None),
        section(2, "intwo", Some("dedication")),
        section(2, "after", None),
    ]);
    r.document.order = Some(vec![Placed::Sections(0, n + 5)]);
    // The chapter says it, and the dedication under it is so.
    for_one(&mut r, "one", own_page("dedication", false));
    let pages = s.pages(&mut r, "deeper");
    assert_eq!(pages.len(), 3, "{pages:?}");
    assert!(pages[0].contains("Words of inone.") && pages[0].contains("Words of two."), "{pages:?}");
    assert!(pages[1].contains("Words of intwo.") && !pages[1].contains("Words of after."), "{pages:?}");
}

#[test]
fn a_part_is_set_as_its_element_says_in_the_kinds_of_file_that_can() {
    let Some(s) = setup() else { return };
    let mut r = document(vec![part("preface", "first", "Of the goddess."), part("preface", "second", "Of the hero.")]);
    for_one(&mut r, "second", |f| {
        let look = &mut f.parts.entry("preface".into()).or_default().look;
        look.italic = Some(true);
        look.align = Some(crate::formats::Align::Right);
    });
    let t = s.file(&r, Target::Latex, "set.tex");
    let (first, second) = (at(&t, "Of the goddess."), at(&t, "Of the hero."));
    assert!(t[first..second].contains("\\raggedleft\\itshape"), "{t}");
    assert!(!t[..first].contains("\\raggedleft\\itshape"), "{t}");
    for (target, name) in [(Target::Html, "set.html"), (Target::Epub, "set.epub")] {
        let t = s.file(&r, target, name);
        assert_eq!(t.matches("class=\"gk-part-preface\"").count(), 1, "{t}");
        assert_eq!(t.matches("class=\"gk-part-preface gk-look-0\"").count(), 1, "{t}");
        let rule = at(&t, ".gk-look-0.gk-part-preface {");
        assert!(t[rule..].starts_with(".gk-look-0.gk-part-preface { text-align: right;"), "{t}");
        assert!(t[rule..rule + 200].contains("font-style: italic"), "{t}");
    }
}

#[test]
fn a_title_block_shows_what_its_element_says_and_nothing_else() {
    let Some(s) = setup() else { return };
    let mut r = document(vec![part("title-page", "title", ""), part("abstract", "abstract", "What it is.")]);
    r.document.date = Some("1 May 2026".into());
    r.format.title.show_date = true;
    let pages = s.pages(&mut r, "title-whole");
    assert!(pages[0].contains("A. Scholar") && pages[0].contains("1 May 2026"), "{pages:?}");
    assert!(pages[0].contains("What it is."), "{pages:?}");

    for_one(&mut r, "title", |f| {
        f.title.show_authors = false;
        f.title.abstract_label = "In short".into();
    });
    let pages = s.pages(&mut r, "title-without");
    assert!(pages[0].contains("Wrath and the hero") && pages[0].contains("1 May 2026"), "{pages:?}");
    assert!(!pages[0].contains("A. Scholar") && pages[0].contains("In short"), "{pages:?}");
    for (target, name, from) in [
        (Target::Docx, "title.docx", "<w:body>"),
        (Target::Odt, "title.odt", "<office:text"),
        (Target::Latex, "title.tex", "\\begin{document}"),
        (Target::Html, "title.html", "<body"),
    ] {
        let t = s.file(&r, target, name);
        let body = &t[at(&t, from)..];
        assert!(body.contains("1 May 2026") && !body.contains("A. Scholar"), "{name}: {body}");
        assert!(body.contains("In short"), "{name}: {body}");
    }

    // The title block is the only one that leaves the abstract out: it is left out.
    r.document.looks.clear();
    for_one(&mut r, "title", |f| f.title.show_abstract = false);
    assert!(!s.pages(&mut r, "title-no-abstract")[0].contains("What it is."));

    // A page of its own for the title block alone, and the abstract on the next.
    r.document.looks.clear();
    for_one(&mut r, "title", |f| f.set_title_own_page(true));
    let pages = s.pages(&mut r, "title-own-page");
    assert_eq!(pages.len(), 2, "{pages:?}");
    assert!(pages[0].contains("A. Scholar") && !pages[0].contains("What it is."), "{pages:?}");
}

#[test]
fn the_title_block_of_one_chapter_goes_without_its_authors() {
    let Some(s) = setup() else { return };
    let mut r = document(Vec::new());
    let n = r.document.sections.len();
    let chapter = |name: &str, writer: &str, at: usize| {
        let about = About {
            title: vec![text(name)],
            contributors: vec![Contributor { name: writer.into(), ..Default::default() }],
            ..Default::default()
        };
        let section = |level: u8| Section { level, depth: level, ..Section::default() };
        vec![
            Section { heading: Some(vec![text(name)]), element: Some(name.into()), ..section(1) },
            Section {
                heading: Some(vec![text("Its title block")]),
                kind: Some("title-page".into()),
                element: Some(format!("{name}-title")),
                made: Some(Made { of: (at, at + 2), about: Some(about) }),
                ..section(2)
            },
        ]
    };
    r.document.sections.extend(chapter("Achilles", "B. Writer", n));
    r.document.sections.extend(chapter("Hector", "C. Writer", n + 2));
    r.document.order = Some(vec![Placed::Sections(0, n + 4)]);
    for_one(&mut r, "Achilles-title", |f| {
        f.title.show_authors = false;
        f.title.look.italic = Some(true);
    });
    let words = s.pages(&mut r, "chapters").join(" ");
    assert!(words.contains("C. Writer") && !words.contains("B. Writer"), "{words}");
    for (target, name) in
        [(Target::Docx, "c.docx"), (Target::Odt, "c.odt"), (Target::Latex, "c.tex"), (Target::Html, "c.html")]
    {
        let t = s.file(&r, target, name);
        assert!(t.contains("C. Writer") && !t.contains("B. Writer"), "{name}: {t}");
    }
    // LaTeX sets the one title as its element says, and the next as the document does.
    let t = s.file(&r, Target::Latex, "c-set.tex");
    let body = &t[at(&t, "\\begin{document}")..];
    assert_eq!(body.matches("\\pretitle{").count(), 2, "{body}");
    assert!(body[at(body, "\\pretitle{")..at(body, "\\title{Achilles}")].contains("\\itshape"), "{body}");
}
