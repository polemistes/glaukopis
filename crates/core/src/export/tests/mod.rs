//! Documents made as every kind of file but a PDF, and looked into. What is
//! of all of them, or of none, is in `whole.rs`.

mod boxes;
mod choices;
mod latex;
mod web;
mod whole;
mod word;
mod writer;

use std::fs;
use std::path::{Path, PathBuf};

use super::*;
use crate::document::OwnKind;
use crate::document::fixtures::{all_kinds, captioned, counted, kinds_said, loose, sample};
use glaukopis_pages::laid_over;

/// An image taken into the library at `dir`, as a figure finds it.
fn add_picture(dir: &Path, name: &str, bytes: &[u8]) -> crate::library::FileView {
    crate::library::Library::open_at(dir).unwrap().add_image(name, bytes, None, None).unwrap().0
}

pub(super) struct Setup {
    _tmp: tempfile::TempDir,
    tools: Tools,
    resources: PathBuf,
    styles: Styles,
    pub(super) work: PathBuf,
    pictures: PathBuf,
}

/// Nothing, when Pandoc is not installed: the tests that need it are
/// then passed over.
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
    let pictures = tmp.path().join("library");
    Some(Setup { _tmp: tmp, tools, resources, styles, work, pictures })
}

impl Setup {
    pub(super) fn ctx(&self) -> Context<'_> {
        Context {
            tools: &self.tools,
            resources: &self.resources,
            styles: &self.styles,
            library: None,
            work: self.work.clone(),
            pictures: Some(&self.pictures),
        }
    }
}

/// A part of a document: an element of a kind, with its text at level 0.
fn part(kind: &str, name: &str, element: &str, words: &str) -> Part {
    use crate::document::fixtures::text;
    Part {
        as_: kind.into(),
        element: Some(element.into()),
        title: vec![text(name)],
        sections: vec![Section {
            level: 0,
            blocks: vec![Block::paragraph(vec![text(words)])],
            element: Some(element.into()),
            as_: Some(kind.into()),
            ..Default::default()
        }],
        ..Part::default()
    }
}

impl Request {
    /// The document in a design that says this otherwise than it did: than the plain one with the kinds of the tests, where
    /// it had none.
    fn says(&mut self, said: Value) {
        let design = self.design.take().unwrap_or_else(|| laid_over(&Design::plain_said(), &kinds_said()));
        self.design = Some(laid_over(&design, &said));
    }

    /// The document as it is written, and its form.
    fn form(&self) -> Form {
        self.formed(MadeFor::default()).1
    }
}

/// The words of each page that a page of the web is broken into where it is
/// printed: which page a thing stands on is the same in every kind of file.
pub(super) fn pages_of(html: &str) -> Vec<String> {
    let body = &html[at(html, "<body")..];
    let words = |page: &str| {
        let within = page.split('<').skip(1).filter_map(|piece| Some(piece.split_once('>')?.1));
        within.collect::<String>().split_whitespace().collect::<Vec<_>>().join(" ")
    };
    body.split("<div class=\"gk-new-page\"").map(|page| words(&format!("<{page}"))).collect()
}

/// The elements at the top of a document set as chapters, as the writer sets them where the first level of the type
/// is the part and they are none: an id that the type has not does nothing.
fn as_chapters(r: &mut Request) {
    let top = r.document.sections.iter_mut().filter(|s| s.depth() == 1 && s.as_.is_none());
    top.for_each(|s| s.as_ = Some("chapter".into()));
}

fn request(style: &str) -> Request {
    let mut document = Document { kinds: all_kinds(), ..sample() };
    document.parts = vec![part("abstract", "Abstract", "p-abs", "What the wrath of Achilles is.")];
    document.keywords = vec!["Homer".into(), "wrath".into()];
    let mut r = Request::new(document, style, None, "test");
    r.template = with_title_page();
    // A name begins no page, and a dedication has one of its own.
    r.says(json!({"uses": {"level-1": null, "dedication": {"page": "text", "then": ["text"]}}}));
    r
}

/// The plain document as it was before it suggested no part:
/// a title page, the text, the notes and the bibliography. The
/// documents of the tests are made elsewhere than of a tree, and are
/// printed in the order of the template they are given.
fn with_title_page() -> Template {
    use GeneratedPart::{Bibliography, Body, Notes, TitlePage};
    Template {
        contents: [TitlePage, Body, Notes, Bibliography].into_iter().map(|part| ContentsItem::Part { part }).collect(),
        ..Template::plain()
    }
}

/// The order of a document of the kind a journal asks for, with the
/// abstract, an appendix and the acknowledgements in their places.
fn article() -> Template {
    use GeneratedPart::{Bibliography, Body, Contents, Keywords, Notes, TitlePage};
    let made = |part| ContentsItem::Part { part };
    let kind = |kind: &str| ContentsItem::Kind { kind: kind.into() };
    Template {
        contents: vec![
            made(TitlePage),
            kind("abstract"),
            made(Keywords),
            made(Contents),
            made(Body),
            kind("appendix"),
            kind("acknowledgements"),
            made(Notes),
            made(Bibliography),
        ],
        ..Template::plain()
    }
}

/// A document with the parts of an article and of a book: an abstract,
/// a dedication, an appendix, the acknowledgements; and a second
/// abstract, which is printed as the first is.
fn with_parts() -> Request {
    let mut r = request("chicago-author-date");
    r.document.parts = vec![
        part("dedication", "Dedication", "p-ded", "For the goddess."),
        part("abstract", "Abstract", "p-abs", "What the wrath of Achilles is."),
        part("abstract", "Abstract again", "p-abs2", "Zzsecondzz abstract, printed too."),
        part("appendix", "The scholia", "p-app", "Notes of the scholiasts."),
        part("acknowledgements", "Acknowledgements", "p-ack", "Thanks are due to the Muses."),
    ];
    r.template = article();
    r
}

/// Where the first of some words stands in a text; the test fails where they are not there.
fn at(text: &str, words: &str) -> usize {
    text.find(words).unwrap_or_else(|| panic!("“{words}” is not in the document:\n{text}"))
}

/// The words of each page, as a page of the web breaks them.
fn pages_in(s: &Setup, r: &Request) -> Vec<String> {
    let html = s.work.join("pages.html");
    export(&s.ctx(), r, Target::Html, &html, &ExportOptions::default()).unwrap();
    pages_of(&fs::read_to_string(&html).unwrap())
}

/// A document of a tree of one part and what follows it, the part on a page of its own.
fn alone(kind: &str, words: &str, next: Option<&str>) -> Request {
    use crate::document::Placed;
    let mut r = request("chicago-author-date");
    let mut first = part(kind, "Its name", "alone", words);
    if words.is_empty() {
        first.sections.clear();
    }
    // As the interface hands it over: the text of the part says nothing of its kind.
    first.sections.iter_mut().for_each(|s| s.as_ = None);
    r.document.parts = vec![first];
    let mut order = vec![Placed::Part(0)];
    if let Some(next) = next {
        r.document.parts.push(part(next, "Next", "next", "Next words."));
        order.push(Placed::Part(1));
    }
    order.push(Placed::Sections(0, r.document.sections.len()));
    r.document.order = Some(order);
    r.says(json!({"uses": {kind: {"page": "text", "then": ["text"]}}}));
    r.key = format!("alone-{kind}-{}-{}", next.unwrap_or("body"), words.len());
    r
}

const W: &str = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

const R: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

const STYLE: &str = "urn:oasis:names:tc:opendocument:xmlns:style:1.0";

/// The first note written by hand in the sample, set to a place.
fn place_first_note(r: &mut Request, place: NotePlace) {
    for section in &mut r.document.sections {
        for block in &mut section.blocks {
            if let crate::document::Block::Paragraph { content, .. } = block {
                for inline in content.iter_mut() {
                    if let Inline::Footnote { place: p, .. } = inline {
                        *p = Some(place);
                        return;
                    }
                }
            }
        }
    }
    panic!("the sample has no note");
}

fn unzip(path: &Path, name: &str) -> String {
    use std::io::Read;
    let mut archive = zip::ZipArchive::new(fs::File::open(path).unwrap()).unwrap();
    let mut file = archive.by_name(name).unwrap();
    let mut s = String::new();
    file.read_to_string(&mut s).unwrap();
    s
}

/// The sample, with a drawing, a photograph that is not there, and mathematics.
fn with_figures(s: &Setup) -> Request {
    use crate::document::Block;
    use crate::document::fixtures::{count, text};
    use crate::files::figures::fixtures::{PNG, SVG};
    let mut r = request("chicago-author-date");
    r.key = "p1".into();
    let drawing = add_picture(&s.pictures, "circle.svg", SVG.as_bytes());
    let picture = add_picture(&s.pictures, "vase.png", &PNG);
    let blocks = &mut r.document.sections[1].blocks;
    let shield = Block::Figure {
        id: "fig-shield".into(),
        align: None,
        wrap: None,
        file: drawing.hash,
        extension: "svg".into(),
        name: drawing.name,
        alt: "A circle".into(),
        width: 40,
    };
    let mut said = counted("Figure", "The shield, as ");
    said.extend([cite_of("r2"), text(" has it")]);
    blocks.extend(loose(vec![captioned(shield, said)]));
    blocks.push(Block::paragraph(vec![text("Where "), Inline::math("x_i \\leq \\alpha"), text(" holds:")]));
    let equation = |id: &str, tex: &str| Block::Equation { align: None, id: id.into(), tex: tex.into() };
    let number = || vec![text("("), count("", "1"), text(")")];
    blocks.extend(loose(vec![
        captioned(equation("eq-sum", "a^2 + b^2 = c^2"), number()),
        equation("", "e^{i\\pi} = -1"),
        captioned(equation("eq-series", "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}"), number()),
    ]));
    let vase = Block::Figure {
        id: "fig-vase".into(),
        align: None,
        wrap: None,
        file: picture.hash,
        extension: "png".into(),
        name: picture.name,
        alt: String::new(),
        width: 100,
    };
    blocks.extend(loose(vec![captioned(vase, counted("Figure", "A vase"))]));
    blocks.push(Block::Figure {
        id: "".into(),
        align: None,
        wrap: None,
        file: "c".repeat(64),
        extension: "jpg".into(),
        name: "lost.jpg".into(),
        alt: String::new(),
        width: 100,
    });
    r
}

fn cite_of(id: &str) -> Inline {
    Inline::Citation {
        items: vec![crate::document::CiteItem { id: id.into(), ..Default::default() }],
        mode: Default::default(),
        marks: Default::default(),
    }
}

/// A table of poems with a caption, in a row of the one: [`loose`] has the two one after the other.
fn poems_said(id: &str, said: &str) -> Block {
    captioned(Block::Table(poems(id)), counted("Table", said))
}

/// A table of poems.
fn poems(id: &str) -> crate::document::Table {
    use crate::document::fixtures::text;
    use crate::document::{Block, Cell, Stand, Table};
    let cell = |words: &str, header: bool, to: Option<Stand>| Cell {
        content: vec![Block::paragraph(vec![text(words)])],
        header,
        align: to,
        ..Default::default()
    };
    let right = Some(Stand::Right);
    Table {
        id: id.into(),
        rows: vec![
            vec![cell("Poem", true, None), cell("Lines", true, right)],
            vec![cell("Iliad", false, None), cell("15 693", false, right)],
            vec![cell("Odyssey", false, None), cell("12 109", false, right)],
        ],
        ..Default::default()
    }
}

/// The sample with the kinds of passage and of words in it: an epigraph
/// with its attribution, a kind of the writer's own based on it, a
/// break, a note to oneself, a passage of code, and words of every kind.
fn with_kinds(language: &str) -> Request {
    use crate::document::fixtures::text;
    use crate::document::kinds::Family;
    use crate::document::{Block, Section};
    use std::collections::BTreeMap;
    let mut r = request("chicago-author-date");
    r.document.language = Some(language.into());
    r.document.kinds.push(OwnKind {
        id: "k1".into(),
        name: "Letter".into(),
        family: Family::Paragraph,
        based_on: "epigraph".into(),
        ..Default::default()
    });
    let kind = |name: &str, words: &str| Block::of_kind(name, vec![text(words)]);
    let marked = |words: &str, mark: &str, value: Value| Inline::Text {
        text: words.into(),
        marks: BTreeMap::from([(mark.to_owned(), value)]),
    };
    r.document.sections.push(Section {
        level: 1,
        heading: Some(vec![text("Kinds")]),
        blocks: vec![
            kind("epigraph", "Sing, goddess, the wrath."),
            kind("attribution", "Homer"),
            kind("k1", "Dear friend, I write of wrath."),
            kind("break", ""),
            kind("draft", "Zzdraftzz: look this up again."),
            Block::of_kind("code", vec![text("let x = 1;"), Inline::Break, text("let y = 2;")]),
            Block::paragraph(vec![
                marked("Me.", "kind", json!({"name": "speaker"})),
                text(" The word "),
                marked("μῆνις", "kind", json!({"name": "foreign", "lang": "el"})),
                text(" is "),
                marked("wrath", "kind", json!({"name": "mention"})),
                text(", "),
                marked("underlined", "underline", json!(true)),
                text(", "),
                marked("x_1", "code", json!(true)),
                text(" and "),
                marked("stressed", "em", json!(true)),
                text("."),
            ]),
            // Words and a whole paragraph in a language of their own; where foreign words
            // say another, the language of the passage holds.
            Block::paragraph(vec![
                text("Of longing, "),
                marked("Weltschmerz", "lang", json!({"tag": "de"})),
                text("; of song, "),
                Inline::Text {
                    text: "ἄειδε".into(),
                    marks: BTreeMap::from([
                        ("kind".to_owned(), json!({"name": "foreign", "lang": "el"})),
                        ("lang".to_owned(), json!({"tag": "grc"})),
                    ]),
                },
                text("."),
            ]),
            Block::paragraph(vec![marked("Arma virumque cano.", "lang", json!({"tag": "la"}))]),
        ],
        element: Some("kinds".into()),
        as_: None,
        printed: None,
        depth: 0,
        ..Default::default()
    });
    r
}

/// The style of an id in Word's styles, as written.
fn word_style<'a>(styles: &'a str, id: &str) -> &'a str {
    let at = styles.find(&format!("w:styleId=\"{id}\"")).unwrap_or_else(|| panic!("no style {id}"));
    let end = styles[at..].find("</w:style>").unwrap();
    &styles[at..at + end]
}

fn figure_of(picture: &crate::library::FileView, extension: &str) -> Block {
    Block::Figure {
        id: String::new(),
        align: None,
        wrap: None,
        file: picture.hash.clone(),
        extension: extension.into(),
        name: picture.name.clone(),
        alt: String::new(),
        width: 100,
    }
}

/// A large photograph, with all that `fixtures::photograph` says of itself.
fn large_photograph() -> Vec<u8> {
    let mut plain = std::io::Cursor::new(Vec::new());
    let picture = crate::files::figures::fixtures::grainy(1800, 1200, |_, _| 255).to_rgb8();
    image::DynamicImage::ImageRgb8(picture)
        .write_with_encoder(image::codecs::jpeg::JpegEncoder::new_with_quality(&mut plain, 95))
        .unwrap();
    crate::files::figures::fixtures::photograph_of(plain.get_ref(), 1)
}

/// The pictures in an archive (a document for Word, a book for
/// e-readers) whose names begin with `folder`.
fn pictures_in(path: &Path, folder: &str) -> Vec<Vec<u8>> {
    use std::io::Read;
    let mut archive = zip::ZipArchive::new(fs::File::open(path).unwrap()).unwrap();
    let names: Vec<String> = archive.file_names().filter(|n| n.starts_with(folder)).map(str::to_owned).collect();
    names
        .iter()
        .filter(|name| name.ends_with(".jpg") || name.ends_with(".jpeg"))
        .map(|name| {
            let mut bytes = Vec::new();
            archive.by_name(name).unwrap().read_to_end(&mut bytes).unwrap();
            bytes
        })
        .collect()
}
