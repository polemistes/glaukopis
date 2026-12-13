//! The kinds of file that a document is made beside its own pages: for Word
//! and Writer, for LaTeX, for the web and for readers of e-books, and as
//! Markdown.
//!
//! The document is made one tree, in the shape of Pandoc's JSON, which Pandoc
//! writes as the kind of file that is asked for. See ADR 0005. Its pages, and
//! the PDF of them, are made elsewhere (`pages/`), where of all this only the
//! citations and the formulas are asked for (`asked`).

pub mod after;
#[cfg(test)]
mod anonymous_tests;
pub(crate) mod asked;
#[cfg(test)]
mod citations_measured;
pub mod latex;
pub(crate) mod made;
#[cfg(test)]
mod made_tests;
pub mod math;
mod ranged;
pub mod reference;
#[cfg(test)]
mod there_tests;
pub mod tools;

use std::borrow::Cow;
use std::fmt::Write as _;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};

use crate::document::bibliography::{Bibliography, gather};
use crate::document::pandoc::{
    Converter, Extras, Flavour, PageBegins, meta_inlines, meta_list, meta_string, meta_text,
};
use crate::document::{Block, Contributor, Document, Inline, NotePlace, OwnKind, Part, Role, Section};
use crate::error::{Error, IoContext, Result};
use crate::formats::particulars::Particulars;
use crate::formats::{DocumentFormat, NoteKind};
use crate::fsutil::write_atomic;
use crate::library::Library;
use crate::styles::Styles;
use crate::templates::kinds::{Place as PartPlace, one_of, place_of};
use crate::templates::{ContentsItem, GeneratedPart, Output, Template};
use crate::tr;

pub use tools::{Tool, Tools};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Target {
    Docx,
    Odt,
    Latex,
    Markdown,
    Html,
    /// A book for readers of e-books.
    Epub,
}

impl Target {
    pub fn extension(self) -> &'static str {
        match self {
            Target::Docx => "docx",
            Target::Odt => "odt",
            Target::Latex => "tex",
            Target::Markdown => "md",
            Target::Html => "html",
            Target::Epub => "epub",
        }
    }

    fn pandoc(self) -> &'static str {
        match self {
            Target::Docx => "docx",
            Target::Odt => "odt",
            Target::Latex => "latex",
            Target::Markdown => "markdown",
            Target::Html => "html",
            Target::Epub => "epub3",
        }
    }

    /// How a new page is begun, where the target knows pages.
    fn page_break(self) -> Option<Value> {
        let raw = |format: &str, text: &str| json!({"t": "RawBlock", "c": [format, text]});
        match self {
            Target::Docx => Some(raw("openxml", "<w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>")),
            Target::Odt => Some(raw("opendocument", "<text:p text:style-name=\"Pagebreak\"/>")),
            Target::Latex => Some(raw("latex", "\\clearpage")),
            Target::Markdown | Target::Html | Target::Epub => None,
        }
    }

    /// Where headings begin a page, and how a target begins one where
    /// something was told to (ADR 0057): Word begins a section, whose first
    /// page takes the opener's header and footer, where the layout leaves
    /// either off the openers or a heading begins on a right-hand page; LaTeX
    /// gives the opener its own style of page; Writer begins a plain new page.
    fn page_begins(self, f: &DocumentFormat) -> PageBegins {
        let raw = |format: &str, text: &str| json!({"t": "RawBlock", "c": [format, text]});
        let levels = f
            .headings
            .levels
            .iter()
            .enumerate()
            .filter(|(_, l)| l.begins_page())
            .map(|(i, l)| (i as u8 + 1, l.begins))
            .collect();
        let off_openers = [&f.header, &f.footer].iter().any(|m| m.is_visible() && !m.openers);
        let section = |kind: &str| {
            raw("openxml", &format!("<w:p><w:pPr><w:sectPr><w:type w:val=\"{kind}\"/></w:sectPr></w:pPr></w:p>"))
        };
        let (opener, right) = match self {
            Target::Docx => (
                vec![if off_openers { section("nextPage") } else { self.page_break().expect("Word has pages") }],
                vec![section("oddPage")],
            ),
            Target::Latex => (
                vec![raw("latex", "\\clearpage\\thispagestyle{opener}")],
                vec![raw(
                    "latex",
                    "\\clearpage\\ifodd\\value{page}\\else\\hbox{}\\thispagestyle{empty}\\newpage\\fi\\thispagestyle{opener}",
                )],
            ),
            Target::Odt => (self.page_break().into_iter().collect(), Vec::new()),
            Target::Markdown | Target::Html | Target::Epub => (Vec::new(), Vec::new()),
        };
        PageBegins { levels, opener, right }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Request {
    pub document: Document,
    /// The id of the reference style.
    pub style: String,
    /// The reference style as the document holds it, its CSL (record 0183):
    /// where it is given, it is used, and the computer's style of the id is
    /// never looked at. Where it is not, the computer's.
    #[serde(default)]
    pub style_xml: Option<String>,
    pub format: DocumentFormat,
    /// The template whole (ADR 0038); the plain one where nothing is given.
    #[serde(default = "Template::plain")]
    pub template: Template,
    /// Which of the template's outputs: the document where nothing is given.
    #[serde(default = "document_output")]
    pub output: String,
    /// Tells apart the work of different projects: the id of the project.
    #[serde(default)]
    pub key: String,
}

fn document_output() -> String {
    Output::DOCUMENT.into()
}

impl Request {
    /// As its document is for readers ([`Document::for_readers`]): what
    /// everything made of it is made of.
    fn for_readers(&self) -> Cow<'_, Request> {
        match self.document.for_readers() {
            Cow::Borrowed(_) => Cow::Borrowed(self),
            Cow::Owned(document) => Cow::Owned(Request { document, ..self.clone() }),
        }
    }

    /// A request of a document, with the plain template and the document output.
    pub fn new(document: Document, style: impl Into<String>, format: DocumentFormat, key: impl Into<String>) -> Self {
        Request {
            document,
            style: style.into(),
            style_xml: None,
            format,
            template: Template::plain(),
            output: document_output(),
            key: key.into(),
        }
    }

    /// What the reference style says of itself: as the document holds it,
    /// else as the computer has it (record 0183).
    fn style_summary(&self, styles: &Styles) -> Option<crate::styles::StyleSummary> {
        styles.summary_for(&self.style, self.style_xml.as_deref())
    }

    /// The file Pandoc reads the reference style from, written into `dir`
    /// where the document holds it.
    fn style_file(&self, styles: &Styles, dir: &Path) -> Result<PathBuf> {
        styles.file_for(&self.style, self.style_xml.as_deref(), dir)
    }

    /// What is wrong with the style the document holds, where it holds one
    /// that is no style: said among the remarks of the document.
    fn style_fault(&self) -> Option<String> {
        let xml = self.style_xml.as_deref()?;
        crate::styles::check_style(xml)
            .err()
            .map(|error| tr!("core-export-style-held-unread", error = error.to_string()))
    }

    /// Only the document output is made in this piece; a request of another
    /// output is refused, and says so.
    pub fn check_output(&self) -> Result<()> {
        let id = self.output.trim();
        if id.is_empty() || id == Output::DOCUMENT {
            return Ok(());
        }
        Err(Error::invalid(if self.template.output(id).is_some() {
            tr!("core-export-output-not-yet", id = id)
        } else {
            tr!("core-export-output-unknown", id = id)
        }))
    }
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ExportOptions {
    /// For LaTeX: citations stay commands of BibLaTeX, and the references go
    /// into a `.bib` file beside the document.
    pub biblatex: bool,
}

#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Exported {
    pub path: String,
    /// Other files written beside it.
    pub also: Vec<String>,
    pub warnings: Vec<String>,
    pub missing: Vec<String>,
}

pub struct Context<'a> {
    pub tools: &'a Tools,
    pub resources: &'a Path,
    pub styles: &'a Styles,
    pub library: Option<&'a Library>,
    /// Where work in progress is kept.
    pub work: PathBuf,
    /// The library's directory, where the files of the figures are kept by
    /// their hashes (ADR 0070).
    pub pictures: Option<&'a Path>,
}

/// The files of the figures of a document, where the program that makes the
/// document finds them.
#[derive(Debug, Default)]
struct Placed {
    /// The directory they are in, as the document names it.
    name: String,
    /// Those that are there, as `<hash>.<extension>`.
    present: std::collections::HashSet<String>,
    /// How many the store has and could not be put there, and why the
    /// first could not: a disk that is full, a folder that cannot be
    /// written. Said apart from the pictures that are not in the store.
    failed: usize,
    error: Option<String>,
}

impl Placed {
    fn failed(&mut self, count: usize, error: String) {
        tracing::warn!(count, %error, "the files of figures could not be placed");
        self.failed += count;
        self.error.get_or_insert(error);
    }

    /// What is said of those that could not be placed.
    fn remark(&self) -> Option<String> {
        let error = self.error.as_ref()?;
        Some(tr!("core-export-files-not-placed", count = self.failed, error = error))
    }
}

/// Puts the files of the figures into a directory beside what is made.
///
/// Where the document is anonymized, every picture is put there without
/// what it says of itself (the plan of Snippets, stage 7): a photograph
/// would otherwise say where it was taken and with what, and a drawing who
/// made it. The store is not touched.
fn place_files(ctx: &Context, request: &Request, into: &Path, name: &str) -> Placed {
    let plain = request.document.anonymous;
    let mut placed = Placed { name: name.to_owned(), ..Default::default() };
    let wanted = request.document.figure_files();
    let Some(pictures) = ctx.pictures else { return placed };
    if wanted.is_empty() {
        return placed;
    }
    let to = into.join(name);
    if let Err(e) = fs::create_dir_all(&to) {
        placed.failed(wanted.len(), Error::io(tr!("io-creating", path = &to), e).to_string());
        return placed;
    }
    for (hash, extension) in wanted {
        let Some(source) = crate::library::figures::file_of(pictures, &hash) else { continue };
        let file = format!("{hash}.{extension}");
        let target = to.join(&file);
        let size = |path: &Path| path.metadata().ok().filter(|m| m.is_file()).map(|m| m.len());
        let Some(whole) = size(&source) else { continue };
        // A file is what its name says: one that is there whole need not be put there
        // again. One without its details is made each time.
        let there = !plain && size(&target) == Some(whole);
        match if there { Ok(()) } else { copy_picture(&source, &target, plain) } {
            Ok(()) => {
                placed.present.insert(file);
            }
            Err(e) => placed.failed(1, e.to_string()),
        }
    }
    placed
}

/// Copies the picture at `source` to `target`; without what it says of
/// itself, where `plain`. A picture that cannot be read then is not copied
/// at all.
fn copy_picture(source: &Path, target: &Path, plain: bool) -> Result<()> {
    if !plain {
        return fs::copy(source, target).map(|_| ()).context(|| tr!("io-copying", path = source));
    }
    let bytes = fs::read(source).context(|| tr!("io-reading", path = source))?;
    write_atomic(target, &crate::library::figures::without_details(&bytes)?)
}

fn safe_key(key: &str) -> String {
    let k: String = key.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(64).collect();
    if k.is_empty() { "document".into() } else { k }
}

fn particulars(doc: &Document, f: &DocumentFormat) -> Particulars {
    let (flows, tables) = doc.flows_and_tables((f.figures.align, f.figures.wrap), (f.tables.align, f.tables.wrap));
    Particulars {
        title: doc.title_plain(),
        subtitle: doc.subtitle.as_deref().map(str::trim).unwrap_or_default().to_owned(),
        authors: doc.authors().map(|a| a.name.trim().to_owned()).collect(),
        editors: doc.editors().map(|a| a.name.trim().to_owned()).collect(),
        translators: doc.translators().map(|a| a.name.trim().to_owned()).collect(),
        date: doc.date.as_deref().map(str::trim).filter(|d| !d.is_empty()).map(str::to_owned),
        language: doc.language.clone(),
        lettered_footnotes: f.notes.kind == NoteKind::Endnotes && doc.placed_notes().contains(&NotePlace::Foot),
        flows,
        tables,
        own_kinds: doc.kinds.clone(),
        grounds: crate::document::grounds::has_grounds(doc),
        // Known when the document has been written for Word or Writer: see `export_until`.
        highlights: Default::default(),
    }
}

/// Whether the notes have to be placed by the filter: the format has them at
/// the end, or single ones have been set to stand there.
fn notes_are_placed(doc: &Document, f: &DocumentFormat) -> bool {
    f.notes.kind == NoteKind::Endnotes || !doc.placed_notes().is_empty()
}

fn div(id: &str, blocks: Vec<Value>) -> Value {
    json!({"t": "Div", "c": [[id, [], []], blocks]})
}

fn para_text(text: &str) -> Value {
    let v = meta_text(text);
    json!({"t": "Para", "c": v["c"]})
}

/// What a file says of itself outside its pages (ADR 0055): its title, and
/// who made it, every author with a name, whether the layout shows them on
/// the title page or not.
fn properties(doc: &Document) -> after::Properties {
    after::Properties { title: doc.title_plain(), creators: doc.authors().map(|a| a.name.trim().to_owned()).collect() }
}

/// A block in the language of one target, as it stands.
fn raw(format: &str, text: impl Into<String>) -> Value {
    json!({"t": "RawBlock", "c": [format, text.into()]})
}

/// Blocks in a paragraph style of the reference document of Word or Writer.
fn styled(style: &str, blocks: Vec<Value>) -> Value {
    json!({"t": "Div", "c": [["", [], [["custom-style", style]]], blocks]})
}

/// The names of the authors on the title page, in one line.
fn names_of(authors: &[&Contributor]) -> String {
    authors.iter().map(|a| a.name.trim()).collect::<Vec<_>>().join(", ")
}

/// The lines under the authors on the title page: each author's
/// affiliation, e-mail and ORCID, in one line, and a line that two authors
/// share once.
pub(crate) fn affiliation_lines(authors: &[&Contributor]) -> Vec<String> {
    let mut lines: Vec<String> = Vec::new();
    for a in authors {
        let line = [a.affiliation.as_deref(), a.email.as_deref()]
            .into_iter()
            .flatten()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .collect::<Vec<_>>()
            .join(", ");
        let line = match a.orcid.as_deref().map(str::trim).filter(|o| !o.is_empty()) {
            Some(o) if line.is_empty() => format!("ORCID {o}"),
            Some(o) => format!("{line}, ORCID {o}"),
            None => line,
        };
        if !line.is_empty() && !lines.contains(&line) {
            lines.push(line);
        }
    }
    lines
}

/// Names in a line, in the language of the document: *A*, *A and B*, *A, B
/// and C*; what stands between them and before the last is the language's,
/// spaces and all, as Japanese has *A・B・C* with none.
pub(crate) fn joined(names: &[String], language: Option<&str>) -> String {
    match names {
        [] => String::new(),
        [one] => one.clone(),
        [rest @ .., last] => {
            let between = crate::document::term(language, "document-names-between");
            let before_last = crate::document::term(language, "document-names-last");
            format!("{}{before_last}{last}", rest.join(&between))
        }
    }
}

/// The lines of the editors and the translators on the title page, in the
/// language of the document: *Edited by …*, then *Translated by …*; or
/// one, *Edited and translated by …*, where they are the same persons in
/// the same order. Nothing where there are neither.
pub(crate) fn role_lines(editors: &[String], translators: &[String], language: Option<&str>) -> Vec<String> {
    let line = |id: &str, names: &[String]| crate::document::term(language, id).replace("{}", &joined(names, language));
    if !editors.is_empty() && editors == translators {
        return vec![line("document-edited-and-translated-by", editors)];
    }
    let mut out = Vec::new();
    if !editors.is_empty() {
        out.push(line("document-edited-by", editors));
    }
    if !translators.is_empty() {
        out.push(line("document-translated-by", translators));
    }
    out
}

/// The persons of a title page: the authors, the lines of their
/// affiliations, and the lines of the editors and the translators.
type Persons<'a> = (&'a [&'a Contributor], &'a [String], &'a [String]);

/// The title page, as the core writes it where the template puts it (ADR
/// 0055): the title, the subtitle, the authors in one line, the lines of
/// their affiliations, the lines of the editors and the translators, which
/// stand in the authors' place where there are none, and the date; nothing
/// where there is nothing to say. For Word and Writer, paragraphs in the
/// styles of the reference document.
fn title_page(
    target: Target,
    title: &[Value],
    subtitle: Option<&str>,
    (authors, affiliations, roles): Persons,
    date: Option<&str>,
) -> Vec<Value> {
    if title.is_empty() && subtitle.is_none() && authors.is_empty() && roles.is_empty() && date.is_none() {
        return Vec::new();
    }
    let mut out = Vec::new();
    match target {
        Target::Docx | Target::Odt => {
            if !title.is_empty() {
                out.push(styled("Title", vec![json!({"t": "Para", "c": title})]));
            }
            if let Some(s) = subtitle {
                out.push(styled("Subtitle", vec![para_text(s)]));
            }
            if !authors.is_empty() {
                out.push(styled("Author", vec![para_text(&names_of(authors))]));
                if !affiliations.is_empty() {
                    out.push(styled("Affiliation", affiliations.iter().map(|l| para_text(l)).collect()));
                }
            }
            if !roles.is_empty() {
                out.push(styled("Role", roles.iter().map(|l| para_text(l)).collect()));
            }
            if let Some(d) = date {
                out.push(styled("Date", vec![para_text(d)]));
            }
        }
        // LaTeX's own title, set where the template puts it: the title with the subtitle under
        // it, the authors with the lines of their affiliations, the date, and `\maketitle`.
        Target::Latex => {
            let tex = |s: &str| json!({"t": "RawInline", "c": ["latex", s]});
            let words = |s: &str| meta_text(s)["c"].as_array().cloned().unwrap_or_default();
            let mut line: Vec<Value> = vec![tex("\\title{")];
            line.extend(title.iter().cloned());
            if let Some(s) = subtitle {
                line.push(tex("\\\\[0.35em]{\\large "));
                line.extend(words(s));
                line.push(tex("}"));
            }
            line.push(tex("}\\author{"));
            if !authors.is_empty() {
                line.extend(words(&names_of(authors)));
                for l in affiliations {
                    line.push(tex("\\\\{\\small "));
                    line.extend(words(l));
                    line.push(tex("}"));
                }
            }
            for (i, l) in roles.iter().enumerate() {
                if i > 0 || !authors.is_empty() {
                    line.push(tex("\\\\"));
                }
                line.extend(words(l));
            }
            line.push(tex("}\\date{"));
            if let Some(d) = date {
                line.extend(words(d));
            }
            line.push(tex("}\\maketitle"));
            out.push(json!({"t": "Plain", "c": line}));
        }
        // A page of the web and a book for e-readers: blocks with classes, set by the style
        // sheet as the layout's look of the title says (`front_styles`).
        Target::Html | Target::Epub => {
            let classed = |class: &str, blocks: Vec<Value>| json!({"t": "Div", "c": [["", [class], []], blocks]});
            let mut parts = Vec::new();
            if !title.is_empty() {
                parts.push(classed("gk-title", vec![json!({"t": "Para", "c": title})]));
            }
            if let Some(s) = subtitle {
                parts.push(classed("gk-subtitle", vec![para_text(s)]));
            }
            if !authors.is_empty() {
                parts.push(classed("gk-authors", vec![para_text(&names_of(authors))]));
                if !affiliations.is_empty() {
                    parts.push(classed("gk-affiliations", affiliations.iter().map(|l| para_text(l)).collect()));
                }
            }
            if !roles.is_empty() {
                parts.push(classed("gk-roles", roles.iter().map(|l| para_text(l)).collect()));
            }
            if let Some(d) = date {
                parts.push(classed("gk-date", vec![para_text(d)]));
            }
            out.push(classed("gk-front", parts));
        }
        // Markdown keeps the title as metadata at its head: it has no page to place it on.
        _ => {}
    }
    out
}

/// Where the template places a list that Pandoc makes at the head of the
/// document, the contents (`toc`) or the list of figures (`lof`) or of
/// tables (`lot`): a mark, to which it is moved after Pandoc has written the
/// document (`after::placed_lists`). Nothing where it is not moved.
fn list_mark(target: Target, name: &str) -> Option<Value> {
    let format = match target {
        Target::Docx => "openxml",
        Target::Odt => "opendocument",
        Target::Html => "html",
        _ => return None,
    };
    Some(raw(format, format!("<!--gk:{name}-->")))
}

struct Prepared {
    json: Value,
    /// The parts made deeper down than the parts, by their numbers (record 0182).
    heres: Vec<made::Here>,
    /// The colours behind words, where the document is written for Word or Writer.
    highlights: std::collections::BTreeSet<String>,
    bibliography: Bibliography,
    has_citations: bool,
    /// What there is to say of the document that was prepared.
    remarks: Vec<String>,
    /// The lists the template asks for, which Pandoc makes where its
    /// pattern has them: the contents, the figures, the tables.
    toc: bool,
    lof: bool,
    lot: bool,
}

/// One thing of the order of a document: a part the core makes, with the
/// element that says where, where an element does; an element of a kind; or
/// a run of the sections of the text.
enum Item<'a> {
    Made(GeneratedPart, Option<&'a Part>),
    Part(&'a Part),
    Body(&'a [Section]),
}

impl<'a> Item<'a> {
    /// The kind of the part of the document it is; nothing for the text.
    fn kind(&self) -> Option<&'a str> {
        match self {
            Item::Made(part, _) => part.kind(),
            Item::Part(part) => Some(&part.kind),
            Item::Body(_) => None,
        }
    }

    /// The element it is made of; nothing for the text, and for what stands where the template says.
    fn part(&self) -> Option<&'a Part> {
        match self {
            Item::Made(_, by) => *by,
            Item::Part(part) => Some(part),
            Item::Body(_) => None,
        }
    }
}

/// The order of a document. That of the tree, where the document says it
/// (`order_of_tree`), in which a title page stands where an element of its
/// kind does and nowhere else, whatever the type suggests (record 0181);
/// else that of the template's contents.
fn order<'a>(template: &Template, doc: &'a Document) -> Vec<Item<'a>> {
    match &doc.order {
        Some(placed) => order_of_tree(doc, placed),
        None => order_of_template(template, doc),
    }
}

/// The order of a document as its tree has it (ADR 0118): each part where
/// it stands, the text between them, and what the core makes where an
/// element of its kind stands and nowhere else. Of a kind a document has
/// one of, the first is used; a kind of the cover is on no page. Sections no
/// item names stand at the end, so that the text is never lost.
fn order_of_tree<'a>(doc: &'a Document, placed: &[crate::document::Placed]) -> Vec<Item<'a>> {
    use crate::document::Placed;
    let mut seen: Vec<&str> = Vec::new();
    let mut out: Vec<Item<'a>> = Vec::new();
    let mut printed = 0usize;
    for item in placed {
        match *item {
            Placed::Sections(from, to) => {
                let to = to.min(doc.sections.len());
                let from = from.max(printed);
                if from < to {
                    out.push(Item::Body(&doc.sections[from..to]));
                    printed = to;
                }
            }
            Placed::Part(i) => {
                let Some(part) = doc.parts.get(i) else { continue };
                if matches!(place_of(&part.kind), PartPlace::Cover | PartPlace::None) {
                    continue;
                }
                if one_of(&part.kind) {
                    if seen.contains(&part.kind.as_str()) {
                        continue;
                    }
                    seen.push(&part.kind);
                }
                out.push(match GeneratedPart::of_kind(&part.kind) {
                    Some(made) => Item::Made(made, Some(part)),
                    None => Item::Part(part),
                });
            }
        }
    }
    if printed < doc.sections.len() {
        out.push(Item::Body(&doc.sections[printed..]));
    }
    out
}

/// The order of a document made elsewhere than of a tree, as the template's
/// contents say: the sample pages of a layout, a document of a test. A kind item
/// stands for every element of that kind, in tree order; of a kind a
/// document has one of, the first is used and the rest passed over. A part
/// of a kind the template does not list is printed by its place, after what
/// is listed there: a front kind before the body, a back kind at the end,
/// and one of place `here` with the back matter, since where it stood among
/// its siblings is not known here. A kind of place `cover` is printed only
/// by a cover output, and one of place `none` nowhere. A template that does
/// not list the body has it after what it lists, so that the text is never
/// lost; a part the template lists twice is printed once.
fn order_of_template<'a>(template: &Template, doc: &'a Document) -> Vec<Item<'a>> {
    let parts = &doc.parts;
    let body = |part: GeneratedPart| match part {
        GeneratedPart::Body => Item::Body(&doc.sections),
        made => Item::Made(made, None),
    };
    let mut seen: Vec<&str> = Vec::new();
    let usable: Vec<&'a Part> = parts
        .iter()
        .filter(|p| {
            if one_of(&p.kind) {
                if seen.contains(&p.kind.as_str()) {
                    return false;
                }
                seen.push(&p.kind);
            }
            true
        })
        .collect();
    let mut out: Vec<Item<'a>> = Vec::new();
    let mut made: Vec<GeneratedPart> = Vec::new();
    let mut placed: Vec<usize> = Vec::new();
    for item in &template.contents {
        match item {
            ContentsItem::Part { part } => {
                if !made.contains(part) {
                    made.push(*part);
                    out.push(body(*part));
                }
            }
            ContentsItem::Kind { kind } => {
                for (i, p) in usable.iter().enumerate() {
                    if p.kind == *kind && !placed.contains(&i) {
                        placed.push(i);
                        out.push(Item::Part(p));
                    }
                }
            }
        }
    }
    let rest = |place: PartPlace| -> Vec<Item<'a>> {
        usable
            .iter()
            .enumerate()
            .filter(|(i, p)| !placed.contains(i) && place_of(&p.kind) == place)
            .map(|(_, p)| Item::Part(p))
            .collect()
    };
    let front = rest(PartPlace::Front);
    let mut back = rest(PartPlace::Here);
    back.extend(rest(PartPlace::Back));
    let at = out.iter().position(|i| matches!(i, Item::Body(_))).unwrap_or(out.len());
    let n = front.len();
    out.splice(at..at, front);
    if !made.contains(&GeneratedPart::Body) {
        out.insert(at + n, Item::Body(&doc.sections));
    }
    out.extend(back);
    out
}

/// The letter of the n-th lettered part: A, B, … Z, AA, BB.
fn letter_of(n: u32) -> String {
    let n = n.max(1) - 1;
    let letter = (b'A' + (n % 26) as u8) as char;
    std::iter::repeat_n(letter, (n / 26 + 1) as usize).collect()
}

/// A part as sections, handed to the converter: its own text (the sections
/// at level 0) under a heading of the element's name at level 1, which the
/// kind's look may leave out, and its children a level deeper. Appendices
/// and their like are lettered in the order they are printed.
fn part_sections(part: &Part, letters: &mut u32) -> Vec<Section> {
    let look = part.there.part.as_ref().map(|i| &i.look);
    let mut title = part.title.clone();
    if look.is_some_and(|l| l.lettered && l.heading) && !crate::document::plain(&title).is_empty() {
        *letters += 1;
        title.insert(0, Inline::Text { text: format!("{} ", letter_of(*letters)), marks: Default::default() });
    }
    let own: Vec<Block> =
        part.sections.iter().filter(|s| s.level == 0).flat_map(|s| s.blocks.iter().cloned()).collect();
    // What begins or ends at the part's own text begins or ends at its head (record 0182).
    let mut bounds = crate::document::Bounds::default();
    for s in part.sections.iter().filter(|s| s.level == 0) {
        bounds.opens.extend(&s.bounds.opens);
        bounds.closes.extend(&s.bounds.closes);
    }
    let head = Section {
        level: 1,
        heading: Some(title),
        blocks: own,
        element: part.element.clone(),
        kind: Some(part.kind.clone()),
        called: part.called.clone(),
        printed: part.printed,
        depth: 0,
        made: None,
        bounds,
        there: part.there.clone(),
    };
    let mut out = vec![head];
    out.extend(
        part.sections.iter().filter(|s| s.level > 0).map(|s| Section { level: s.level.saturating_add(1), ..s.clone() }),
    );
    out
}

/// The stretches of the elements that have a look of their own, as the
/// sections are written (ADR 0059): an element's stretch is its section
/// and the deeper ones after it. A stack, since a chapter within a part
/// may have a look within the part's.
#[derive(Clone)]
struct Stretches<'a> {
    looks: std::collections::HashMap<&'a str, &'a DocumentFormat>,
    base: &'a DocumentFormat,
    stack: Vec<(u8, &'a DocumentFormat)>,
    /// The element whose look was entered before what is made of it, so
    /// that its own text after that goes on in it.
    entered: Option<&'a str>,
}

impl<'a> Stretches<'a> {
    fn new(doc: &'a Document, base: &'a DocumentFormat) -> Self {
        let looks = doc.looks.iter().map(|l| (l.element.as_str(), &l.format)).collect();
        Stretches { looks, base, stack: Vec::new(), entered: None }
    }

    fn current(&self) -> &'a DocumentFormat {
        self.stack.last().map(|(_, f)| *f).unwrap_or(self.base)
    }

    /// Where a section begins: the look it leaves, the look it comes to, and
    /// whether it is the beginning of a stretch; nothing where the look
    /// stays.
    fn before(&mut self, section: &Section) -> Option<(&'a DocumentFormat, &'a DocumentFormat, bool)> {
        if section.level == 0 && self.entered.is_some() && self.entered == section.element.as_deref() {
            return None;
        }
        let from = self.current();
        while self.stack.last().is_some_and(|(level, _)| *level >= section.level) {
            self.stack.pop();
        }
        let own = section.element.as_deref().and_then(|e| self.looks.get(e).copied());
        if let Some(f) = own {
            self.stack.push((section.level, f));
        }
        let to = self.current();
        (!std::ptr::eq(from, to) || own.is_some()).then_some((from, to, own.is_some()))
    }

    /// Enters the look of an element, where it has one of its own, before
    /// what is made of it: the look it leaves, and the one it comes to.
    fn enter(&mut self, element: &'a str) -> Option<(&'a DocumentFormat, &'a DocumentFormat)> {
        let to = self.looks.get(element).copied()?;
        let from = self.current();
        self.stack = vec![(0, to)];
        self.entered = Some(element);
        Some((from, to))
    }

    /// Where a run of sections ends: back to the document's look.
    fn end(&mut self) -> Option<(&'a DocumentFormat, &'a DocumentFormat)> {
        let from = self.current();
        self.stack.clear();
        self.entered = None;
        (!std::ptr::eq(from, self.base)).then_some((from, self.base))
    }
}

/// What a target writes where the look changes between two stretches (ADR
/// 0059): in LaTeX, its page, type and paragraphs; in Word and Writer, a new
/// section or master page where their pages differ. The web page and the
/// e-book have no pages, and follow nothing of it.
fn look_switch(
    target: Target,
    from: &DocumentFormat,
    to: &DocumentFormat,
    entering: bool,
    p: &Particulars,
) -> Vec<Value> {
    match target {
        // LaTeX: the page, the type and the paragraphs of the look it comes to.
        Target::Latex => vec![raw("latex", latex::switch(from, to, entering))],
        // Word and Writer follow the pages, where what they can say of them
        // differs or the count begins anew: Word begins a section, Writer a
        // page of the look's master page. Neither can set one stretch in
        // other type: their styles are the document's.
        Target::Docx => {
            let restart = entering && to.page.restart;
            let differs = reference::docx_section_mark(from, false) != reference::docx_section_mark(to, false);
            if differs || restart {
                vec![raw("openxml", reference::docx_section_mark(to, restart))]
            } else {
                Vec::new()
            }
        }
        Target::Odt => {
            let restart = entering && to.page.restart;
            let differs = reference::odt_look_name(from, p) != reference::odt_look_name(to, p);
            if differs || restart {
                vec![raw("opendocument", reference::odt_look_mark(to, p, restart))]
            } else {
                Vec::new()
            }
        }
        _ => Vec::new(),
    }
}

/// Whether a section begins a page where each element begins one (ADR
/// 0153): one directly under the element printed, or one with elements
/// under it; one with nothing under it that stands under another element
/// stands on that one's page.
fn opens_page(sections: &[Section], i: usize) -> bool {
    let depth = sections[i].depth();
    depth == 1 || sections.get(i + 1).is_some_and(|next| next.depth() > depth)
}

/// Writes a run of sections, with the looks of the elements among them, and
/// comes back to the document's look after it.
fn write_sections(
    converter: &Converter,
    sections: &[Section],
    stretches: &mut Stretches,
    target: Target,
    p: &Particulars,
    out: &mut Vec<Value>,
) {
    write_run(converter, sections, stretches, target, p, out);
    leave(stretches, target, p, out);
}

/// Comes back to the document's look, where another holds.
fn leave(stretches: &mut Stretches, target: Target, p: &Particulars, out: &mut Vec<Value>) {
    if let Some((from, to)) = stretches.end() {
        out.extend(look_switch(target, from, to, false, p));
    }
}

/// Writes a run of sections, and stays in the look the last of them has.
fn write_run(
    converter: &Converter,
    sections: &[Section],
    stretches: &mut Stretches,
    target: Target,
    p: &Particulars,
    out: &mut Vec<Value>,
) {
    let mut i = 0;
    while i < sections.len() {
        let s = &sections[i];
        if let Some((from, to, entering)) = stretches.before(s) {
            out.extend(look_switch(target, from, to, entering, p));
        }
        let f = stretches.current();
        converter.extras.opens.set(f.page.each_element && opens_page(sections, i));
        converter.section(s, out);
        i += 1;
    }
    converter.extras.opens.set(false);
}

/// The class by which the style sheet of a page of the web or a book for
/// e-readers knows a part that stands in one of the looks of the elements.
pub(crate) fn own_look(look: usize) -> String {
    format!("gk-look-{look}")
}

/// A title block (`title_page`) as the look has it that holds where its
/// element stands (`f`), where that is another than the document's
/// (`base`): LaTeX is told how the title is set for this one, and the style
/// sheet knows it by its class. Word and Writer set it in the document's
/// styles.
fn titled(
    target: Target,
    mut made: Vec<Value>,
    there: &crate::document::there::There,
    f: &DocumentFormat,
    base: &DocumentFormat,
) -> Vec<Value> {
    let Some(look) = there.look.filter(|_| !made.is_empty()) else { return made };
    match target {
        Target::Latex => {
            made.insert(0, raw("latex", latex::title_commands(f, base)));
            made.push(raw("latex", latex::title_commands(base, base)));
        }
        Target::Html | Target::Epub => {
            if let Some(classes) = made[0]["c"][0][1].as_array_mut() {
                classes.push(json!(own_look(look)));
            }
        }
        _ => {}
    }
    made
}

/// The metadata that Pandoc reads from the identifiers of a document, by
/// their names: `isbn`, `doi`, `publisher`, `edition`, `place`, and the
/// like. For a book of EPUB, an ISBN or a DOI is also the identifier of the
/// book, with its scheme. Names that the document's own metadata uses are
/// not overwritten.
fn identifier_meta(meta: &mut Map<String, Value>, doc: &Document, target: Target) {
    const TAKEN: [&str; 12] = [
        "title",
        "subtitle",
        "author",
        "date",
        "abstract",
        "abstract-title",
        "keywords",
        "lang",
        "toc-title",
        "bibliography",
        "csl",
        "identifier",
    ];
    for (name, value) in &doc.identifiers {
        let name: String = name
            .trim()
            .chars()
            .map(|c| c.to_ascii_lowercase())
            .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
            .take(40)
            .collect();
        let value = value.trim();
        if name.is_empty() || value.is_empty() || TAKEN.contains(&name.as_str()) || name.starts_with("gk-") {
            continue;
        }
        if target == Target::Epub {
            let scheme = match name.as_str() {
                "isbn" if value.chars().filter(char::is_ascii_digit).count() == 10 => Some("ISBN-10"),
                "isbn" => Some("ISBN-13"),
                "doi" => Some("DOI"),
                _ => None,
            };
            if let Some(scheme) = scheme
                && !meta.contains_key("identifier")
            {
                meta.insert(
                    "identifier".into(),
                    json!({"t": "MetaMap", "c": {"text": meta_text(value), "scheme": meta_text(scheme)}}),
                );
            }
        }
        meta.insert(name, meta_text(value));
    }
}

/// Makes the document that Pandoc reads: the parts in the order the
/// template says (ADR 0038), the body among them, and the bibliography
/// where it is listed.
fn prepare(ctx: &Context, request: &Request, target: Target, keep_citations: bool, placed: Placed) -> Result<Prepared> {
    request.check_output()?;
    // Where a citation stands beside punctuation is the style's to say
    // (`document/beside.rs`): after it in a style of notes, before it
    // otherwise. Where the citations are kept as they are, for another
    // program to set, they stand as they were written.
    let mut document = request.document.clone();
    // What holds where each section and each part stands, its look and what its part is there (`document/there.rs`).
    crate::document::there::settle(&mut document, &request.format);
    // A name its element or its level says is not printed is no heading, in any kind of document (ADR 0153).
    crate::document::printed::leave_out(&mut document, &request.format);
    // What Glaukopis makes deeper down than the parts is numbered, and the bounds of what each is about marked.
    let heres = made::number(&mut document);
    let style = request.style_summary(ctx.styles);
    if !keep_citations {
        let notes = style.as_ref().is_some_and(|s| s.kind == "note");
        crate::document::beside::place_citations(&mut document, notes);
    }
    let doc = &document;
    let f = &request.format;
    let not_placed = placed.remark();
    let bibliography = gather(doc, ctx.library);
    let has_citations = !bibliography.keys.is_empty();
    let style_has_bibliography = style.as_ref().map(|s| s.bibliography).unwrap_or(true) || keep_citations;
    // A style the document holds that is no style is said where the document cites.
    let style_fault = if has_citations && !keep_citations { request.style_fault() } else { None };

    let mut converter = Converter {
        keys: &bibliography.keys,
        language: doc.language.as_deref(),
        run_in: f
            .headings
            .levels
            .iter()
            .enumerate()
            .filter(|(_, l)| l.run_in)
            .map(|(i, _)| {
                let look = crate::formats::looks::heading(f, i + 1);
                crate::document::pandoc::RunIn { level: i as u8 + 1, bold: look.bold, italic: look.italic }
            })
            .collect(),
        begins: target.page_begins(f),
        page_break: target.page_break(),
        deepest: f.headings.levels.len().clamp(1, 6) as u8,
        extras: Extras::new(
            match target {
                Target::Latex => Flavour::Latex,
                Target::Docx => Flavour::Docx,
                Target::Odt => Flavour::Odt,
                Target::Markdown | Target::Html | Target::Epub => Flavour::Plain,
            },
            f.figures.clone(),
            f.tables.clone(),
            f.equations.clone(),
            placed.name,
            placed.present,
        ),
    };
    converter.extras.first_indented = f.text.indent_first;
    converter.extras.flows = particulars(doc, f).flows;
    converter.extras.text_width =
        f64::from(f.page.dimensions().0 - f.page.margin_left.points() - f.page.margin_right.points()).max(72.0);
    // The numbers of the headings: the core writes them where the levels are numbered
    // otherwise than 1, 1.1, 1.1.1, which the program that sets the file does itself (ADR 0058).
    converter.extras.numbering = f.headings.resolved_numbering();
    converter.extras.through = f.headings.through();
    converter.extras.written_numbers = !f.headings.plain_numbering();
    converter.extras.targets = converter.targets(doc, &converter.extras.numbering, &converter.extras.through);
    converter.extras.format = Some(Box::new(f.clone()));
    converter.extras.kinds = crate::formats::kinds::table(f, &doc.kinds);
    converter.extras.italics_underlined = f.text.italics == crate::formats::Italics::Underline;
    converter.extras.refmarks = f.text.refmarks;
    converter.extras.verse = f.verse.clone();
    converter.extras.step = f.text.indent_step;
    converter.extras.classes = matches!(target, Target::Html | Target::Epub);

    let mut meta = Map::new();
    if let Some(lang) = doc.language.as_deref().filter(|l| !l.trim().is_empty()) {
        meta.insert("lang".into(), meta_string(lang.trim()));
    }
    meta.insert("gk-notes-title".into(), meta_string(&f.notes.title));
    meta.insert(
        "gk-notes-kind".into(),
        meta_string(if f.notes.kind == NoteKind::Endnotes { "endnotes" } else { "footnotes" }),
    );

    let title = converter.inlines(&doc.title);
    // What the title block shows is said by the look that holds where its element stands.
    let there = |kind: &str| doc.parts.iter().find(|p| p.kind == kind).map_or(f, |p| p.there.format(doc, f));
    let of_title = &there("title-page").title;
    // The abstract and the keywords are elements of their own, and what is shown of them is said with the
    // title block: theirs where their own look says otherwise than the document's, else the title block's.
    let set_with_title = |kind: &str| {
        let own = &there(kind).title;
        (
            if own.show_abstract != f.title.show_abstract { own.show_abstract } else { of_title.show_abstract },
            if own.abstract_label != f.title.abstract_label { &own.abstract_label } else { &of_title.abstract_label },
            if own.keywords_label != f.title.keywords_label { &own.keywords_label } else { &of_title.keywords_label },
        )
    };
    let (abstract_shown, abstract_label, _) = set_with_title("abstract");
    let (keywords_shown, _, keywords_label) = set_with_title("keywords");
    let authors: Vec<&Contributor> = if !of_title.show_authors { Vec::new() } else { doc.authors().collect() };
    // The editors and the translators on the title page: in lines of their
    // own after the authors, in the language of the document.
    let named = |role| doc.in_role(role).map(|c| c.name.trim().to_owned()).collect::<Vec<_>>();
    let (editors, translators) =
        if !of_title.show_roles { (Vec::new(), Vec::new()) } else { (named(Role::Editor), named(Role::Translator)) };
    let roles = role_lines(&editors, &translators, doc.language.as_deref());
    let keywords: Vec<&str> = doc.keywords.iter().map(|k| k.trim()).filter(|k| !k.is_empty()).collect();
    let date = doc.date.as_deref().map(str::trim).filter(|d| !d.is_empty() && of_title.show_date);
    let keywords_para = (!keywords.is_empty() && keywords_shown).then(|| {
        let mut inlines = vec![json!({"t": "Strong", "c": meta_text(&format!("{keywords_label}:"))["c"]})];
        inlines.push(json!({"t": "Space"}));
        inlines.extend(meta_text(&keywords.join(", "))["c"].as_array().cloned().unwrap_or_default());
        json!({"t": "Para", "c": inlines})
    });
    // The abstract is the element of that kind: its blocks, set as the
    // format sets the abstract, under the format's label.
    let abstract_blocks: Option<Vec<Value>> = doc
        .parts
        .iter()
        .find(|p| p.kind == "abstract")
        .filter(|_| abstract_shown)
        .map(|p| {
            let mut out = Vec::new();
            converter.blocks(&p.blocks(), &mut out);
            out
        })
        .filter(|b| !b.is_empty());
    let latex = target == Target::Latex;
    let words = |id: &str| crate::document::term(doc.language.as_deref(), id);

    let mut blocks: Vec<Value> = Vec::new();
    let (mut toc, mut lof, mut lot) = (false, false, false);
    // The looks of the elements that have their own, and what their rules are made with.
    let mut stretches = Stretches::new(doc, f);
    let looked = particulars(doc, f);
    let mut letters = 0u32;
    let mut bibliography_placed = false;
    let wants_bibliography = has_citations && style_has_bibliography && !keep_citations;
    // What is made deeper down, written in the places of its sections.
    let mut made_said: Vec<String> = Vec::new();
    {
        let making = made::Making {
            target,
            f,
            doc,
            converter: &converter,
            wants_bibliography,
            keep_citations,
            keys: &bibliography.keys,
        };
        for here in &heres {
            let (blocks, said) = made::render(here, &making);
            converter.extras.made.borrow_mut().insert(here.n, blocks);
            made_said.extend(said);
        }
    }
    let bibliography_blocks = |blocks: &mut Vec<Value>, named: &str, f: &DocumentFormat| {
        if f.bibliography.new_page()
            && let Some(b) = target.page_break()
        {
            blocks.push(b);
        }
        if !named.trim().is_empty() {
            blocks.push(json!({
                "t": "Header",
                "c": [1, ["bibliography", ["unnumbered"], []], meta_text(named.trim())["c"]],
            }));
        }
        blocks.push(div("refs", vec![]));
    };
    // What stands over a list or the bibliography: the name of the element
    // that places it, nothing where it has none; where no element places it,
    // the words it has had.
    let headed = |by: Option<&Part>, usual: &str| -> String {
        match by {
            Some(part) => crate::document::plain(&part.title).trim().to_owned(),
            None => usual.trim().to_owned(),
        }
    };
    let of_tree = doc.order.is_some();
    for item in order(&request.template, doc) {
        // The element that places what the core makes, for its own text after it.
        let placing = match &item {
            Item::Made(_, by) => *by,
            _ => None,
        };
        // A part on a page of its own: what the core makes of it and the
        // element's own text, after which the page ends (record 0190). The
        // other parts end theirs as their section is written
        // (`Converter::part_section`); one that is not printed has none.
        let own_page = item.part().map_or_else(
            || item.kind().and_then(|k| crate::templates::kinds::info_of(f, k)).is_some_and(|info| info.own_page),
            |part| part.there.part.as_ref().is_some_and(|info| info.own_page),
        );
        let alone = own_page
            && match item.kind() {
                Some("abstract") => abstract_shown,
                Some("keywords") => keywords_shown,
                _ => matches!(item, Item::Made(..)),
            };
        // The look that holds where it stands, entered before what is made of it and not only before its
        // text. The other parts enter theirs as their section is written.
        let here = item.part().map_or(f, |p| p.there.format(doc, f));
        let written_here = match &item {
            Item::Made(..) => true,
            Item::Part(p) => p.kind == "abstract" && abstract_blocks.is_some(),
            Item::Body(_) => false,
        };
        let mut entered = None;
        if written_here
            && let Some(element) = item.part().and_then(|p| p.element.as_deref())
            && let Some((from, to)) = stretches.enter(element)
        {
            let before = blocks.len();
            blocks.extend(look_switch(target, from, to, true, &looked));
            entered = Some((before, blocks.len()));
        }
        if alone {
            converter.own_page_begins(&mut blocks);
        }
        let begun = blocks.len();
        'item: {
            match item {
                Item::Made(GeneratedPart::HalfTitle, _) => {
                    if !title.is_empty() {
                        let para = json!({"t": "Para", "c": title.clone()});
                        blocks.push(
                            json!({"t": "Div", "c": [["", ["gk-half-title"], [["custom-style", "Title"]]], [para]]}),
                        );
                    }
                }
                Item::Made(GeneratedPart::TitlePage, by) => {
                    let subtitle = doc.subtitle.as_deref().map(str::trim).filter(|s| !s.is_empty());
                    let affiliations =
                        if of_title.show_affiliations { affiliation_lines(&authors) } else { Vec::new() };
                    // The title page where the template puts it, and nowhere where it puts none:
                    // Pandoc is given no title to set a block of its own from (ADR 0055).
                    let made = title_page(target, &title, subtitle, (&authors, &affiliations, &roles), date);
                    blocks.extend(match by {
                        Some(part) => titled(target, made, &part.there, here, f),
                        None => made,
                    });
                }
                Item::Made(GeneratedPart::Keywords, _) => {
                    blocks.extend(keywords_para.clone());
                }
                // The lists, where the template places them (ADR 0055): LaTeX is given
                // its commands there; Pandoc makes them for Word, Writer and the web at
                // the head, whatever the template's order says, whence they are moved to
                // the mark left here (`after::placed_lists`).
                Item::Made(GeneratedPart::Contents, by) => {
                    let named = headed(by, &words("document-contents"));
                    if latex {
                        blocks.push(raw(
                            "latex",
                            format!(
                                "\\renewcommand*\\contentsname{{{}}}{{\\setcounter{{tocdepth}}{{3}}\\tableofcontents}}",
                                latex::escape(&named)
                            ),
                        ));
                    } else {
                        toc = true;
                        meta.insert("toc-title".into(), meta_text(&named));
                        blocks.extend(list_mark(target, "toc"));
                    }
                }
                Item::Made(GeneratedPart::ListOfFigures, by) => {
                    let named = headed(by, &f.figures.end_title);
                    if latex {
                        blocks.push(raw(
                            "latex",
                            format!("\\renewcommand*\\listfigurename{{{}}}\\listoffigures", latex::escape(&named)),
                        ));
                    } else {
                        lof = true;
                        blocks.extend(list_mark(target, "lof"));
                    }
                }
                Item::Made(GeneratedPart::ListOfTables, by) => {
                    let named = headed(by, &f.tables.end_title);
                    if latex {
                        blocks.push(raw(
                            "latex",
                            format!("\\renewcommand*\\listtablename{{{}}}\\listoftables", latex::escape(&named)),
                        ));
                    } else {
                        lot = true;
                        blocks.extend(list_mark(target, "lot"));
                    }
                }
                Item::Body(sections) => {
                    write_sections(&converter, sections, &mut stretches, target, &looked, &mut blocks);
                }
                // The notes are placed by the filter (`resources/pandoc/notes.lua`),
                // before the bibliography or at the end, as before: the item
                // has no place of its own in this piece.
                // The text has its runs (`Item::Body`): as a part the core makes it is not in the order.
                Item::Made(GeneratedPart::Notes | GeneratedPart::Body, _) => {}
                Item::Made(GeneratedPart::Bibliography, by) => {
                    if wants_bibliography {
                        bibliography_blocks(&mut blocks, &headed(by, &f.bibliography.title), here);
                    }
                    bibliography_placed = true;
                }
                Item::Part(p) if p.kind == "abstract" => {
                    let Some(a) = &abstract_blocks else { break 'item };
                    if matches!(target, Target::Docx | Target::Odt) {
                        // In its place, as paragraphs with the styles the reference document defines, where
                        // the template puts it: not as metadata, which Pandoc sets at the head (ADR 0055).
                        blocks.push(styled("AbstractTitle", vec![para_text(abstract_label)]));
                        blocks.push(styled("Abstract", a.clone()));
                    } else if latex {
                        // The environment of the class, under the layout's label.
                        blocks.push(raw(
                            "latex",
                            format!(
                                "\\renewcommand*\\abstractname{{{}}}\\begin{{abstract}}",
                                latex::escape(abstract_label)
                            ),
                        ));
                        blocks.extend(a.iter().cloned());
                        blocks.push(raw("latex", "\\end{abstract}"));
                    } else if matches!(target, Target::Html | Target::Epub) {
                        let mut inner =
                            vec![json!({"t": "Div", "c": [["", ["abstract-title"], []], [para_text(abstract_label)]]})];
                        inner.extend(a.iter().cloned());
                        blocks.push(json!({"t": "Div", "c": [["", ["abstract"], []], inner]}));
                    } else {
                        meta.insert("abstract".into(), json!({"t": "MetaBlocks", "c": a}));
                        meta.insert("abstract-title".into(), meta_text(abstract_label));
                    }
                }
                Item::Part(p) => {
                    let sections = part_sections(p, &mut letters);
                    write_sections(&converter, &sections, &mut stretches, target, &looked, &mut blocks);
                }
            }
        }
        // The text an element that places what the core makes has of its own, after what is made, and what stands under it.
        let mut sections = placing.map_or(&[][..], |part| &part.sections);
        if alone {
            let own = sections.iter().take_while(|s| s.level == 0).count();
            write_run(&converter, &sections[..own], &mut stretches, target, &looked, &mut blocks);
            sections = &sections[own..];
            converter.own_page_ends(blocks.len() == begun, &mut blocks);
        }
        if entered.is_some() || sections.iter().any(|s| !s.blocks.is_empty() || s.heading.is_some()) {
            write_run(&converter, sections, &mut stretches, target, &looked, &mut blocks);
            match entered {
                // Nothing was made and nothing written: nothing is said of a look either.
                Some((before, after)) if blocks.len() == after => {
                    blocks.truncate(before);
                    stretches.end();
                }
                _ => leave(&mut stretches, target, &looked, &mut blocks),
            }
        }
    }
    if wants_bibliography && !bibliography_placed {
        if of_tree {
            // A document of a tree has a bibliography where an element of that kind stands, and none
            // where there is none (ADR 0118): Pandoc is told to add none at the end of its own.
            meta.insert("suppress-bibliography".into(), json!({"t": "MetaBool", "c": true}));
        } else {
            // Elsewhere it is never lost: where the template has no place for it, it stands at the end.
            bibliography_blocks(&mut blocks, &f.bibliography.title, f);
        }
    }

    // The title, the subtitle, the authors and the date as metadata only where
    // the core writes no title page of its own: elsewhere a writer of Pandoc's
    // would set a title block of its own from them, at the head, whatever the
    // template says (ADR 0055). Word and Writer have them in their properties,
    // written after (`after::Properties`).
    let title_as_meta = matches!(target, Target::Markdown | Target::Epub);
    // What a page of the web says of itself in its head: its title, its authors, its date.
    if target == Target::Html {
        let p = properties(doc);
        if !p.title.is_empty() {
            meta.insert("pagetitle".into(), meta_text(&p.title));
        }
        if !p.creators.is_empty() {
            meta.insert("author-meta".into(), meta_list(p.creators.iter().map(|c| meta_text(c)).collect()));
        }
        if let Some(d) = doc.date.as_deref().map(str::trim).filter(|d| !d.is_empty()) {
            meta.insert("date-meta".into(), meta_text(d));
        }
    }
    // What the PDF says of itself, from the variables that set `\hypersetup` and nothing on a page.
    if latex {
        let p = properties(doc);
        if !p.title.is_empty() {
            meta.insert("title-meta".into(), meta_text(&p.title));
        }
        if !p.creators.is_empty() {
            meta.insert("author-meta".into(), meta_list(p.creators.iter().map(|c| meta_text(c)).collect()));
        }
    }
    if title_as_meta {
        if !title.is_empty() {
            meta.insert("title".into(), meta_inlines(title));
        }
        if let Some(s) = doc.subtitle.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            meta.insert("subtitle".into(), meta_text(s));
        }
        // The e-book's are its properties, in its package, printed nowhere: every author with a
        // name, and the date the document has. Markdown's stand at its head
        // as its title block, as the page shows them.
        let names: Vec<String> = if target == Target::Epub {
            properties(doc).creators
        } else {
            authors.iter().map(|a| a.name.trim().to_owned()).collect()
        };
        if !names.is_empty() {
            meta.insert("author".into(), meta_list(names.iter().map(|n| meta_text(n)).collect()));
        }
        // The editors and the translators: the e-book's in its package, each
        // with the role the package names them by; those at
        // the head of Markdown as the page shows them.
        if target == Target::Epub {
            let roles = doc.editors().map(|c| (c, "edt")).chain(doc.translators().map(|c| (c, "trl")));
            let list: Vec<Value> = roles
                .map(|(c, role)| {
                    json!({"t": "MetaMap", "c": {"text": meta_text(c.name.trim()), "role": meta_string(role)}})
                })
                .collect();
            if !list.is_empty() {
                meta.insert("contributor".into(), meta_list(list));
            }
        } else {
            for (key, list) in [("editor", &editors), ("translator", &translators)] {
                if !list.is_empty() {
                    meta.insert(key.into(), meta_list(list.iter().map(|n| meta_text(n)).collect()));
                }
            }
        }
        let day =
            if target == Target::Epub { doc.date.as_deref().map(str::trim).filter(|d| !d.is_empty()) } else { date };
        if let Some(d) = day {
            meta.insert("date".into(), meta_text(d));
        }
    }
    // The editors and the translators of a file of Word or Writer, in its
    // properties: Pandoc writes what it is given and does
    // not know of as properties of the file's own, custom properties in
    // Word and user-defined ones in Writer, and sets nothing of it on a page.
    if matches!(target, Target::Docx | Target::Odt) {
        for (key, list) in [("editor", &looked.editors), ("translator", &looked.translators)] {
            if !list.is_empty() {
                meta.insert(key.into(), meta_text(&list.join("; ")));
            }
        }
    }
    if !keywords.is_empty() {
        meta.insert("keywords".into(), meta_list(keywords.iter().map(|k| meta_text(k)).collect()));
    }
    identifier_meta(&mut meta, doc, target);

    crate::document::pandoc::settle_pages(&mut blocks, converter.extras.flavour, &converter.begins);
    let mut json = json!({ "pandoc-api-version": ctx.tools.pandoc_api, "meta": meta, "blocks": blocks });
    let blocks = json["blocks"].as_array_mut().expect("a document has blocks");

    // The figures, where the format has them at the end.
    let held = converter.extras.held();
    if !held.is_empty() {
        if let Some(b) = target.page_break() {
            blocks.push(b);
        }
        if !f.figures.end_title.trim().is_empty() {
            blocks.push(json!({
                "t": "Header",
                "c": [1, ["figures", ["unnumbered"], []], meta_text(f.figures.end_title.trim())["c"]],
            }));
        }
        blocks.extend(held);
    }
    // And the tables.
    let held = converter.extras.held_tables();
    if !held.is_empty() {
        if let Some(b) = target.page_break() {
            blocks.push(b);
        }
        if !f.tables.end_title.trim().is_empty() {
            blocks.push(json!({
                "t": "Header",
                "c": [1, ["tables", ["unnumbered"], []], meta_text(f.tables.end_title.trim())["c"]],
            }));
        }
        blocks.extend(held);
    }
    let remarks: Vec<String> = not_placed
        .into_iter()
        .chain(style_fault)
        .chain(made_said)
        .chain(converter.extras.absent().into_iter().map(|name| tr!("core-export-picture-missing", name = name)))
        .chain(match converter.extras.astray() {
            0 => None,
            n => Some(tr!("core-export-astray", count = n)),
        })
        .collect();

    let highlights = converter.extras.highlights.take();
    Ok(Prepared { json, heres, highlights, bibliography, has_citations, remarks, toc, lof, lot })
}

/// The arguments for Pandoc that are the same for every target.
fn arguments(
    ctx: &Context,
    request: &Request,
    target: Target,
    prepared: &Prepared,
    bib: &Path,
    keep_citations: bool,
) -> Result<Vec<String>> {
    let mut args: Vec<String> =
        vec!["-f".into(), "json".into(), "-t".into(), target.pandoc().into(), "--wrap=none".into()];
    if prepared.has_citations && !keep_citations {
        let style = request.style_file(ctx.styles, bib.parent().unwrap_or(ctx.work.as_path()))?;
        args.push("--citeproc".into());
        args.push("--csl".into());
        args.push(style.display().to_string());
        args.push("--bibliography".into());
        args.push(bib.display().to_string());
    }
    let filters = ctx.resources.join("pandoc");
    if notes_are_placed(&request.document, &request.format) {
        args.push("--lua-filter".into());
        args.push(filters.join("notes.lua").display().to_string());
    }
    if matches!(target, Target::Docx | Target::Odt) {
        args.push("--lua-filter".into());
        args.push(filters.join("styles.lua").display().to_string());
    }
    if target == Target::Latex {
        args.push("--lua-filter".into());
        args.push(filters.join("tables.lua").display().to_string());
    }
    if request.format.headings.plain_numbering() && target != Target::Latex {
        args.push("--number-sections".into());
    }
    // The lists, where Pandoc makes them. Those of figures and tables came with Pandoc 3.1.11.
    if prepared.toc {
        args.push("--toc".into());
    }
    let has_lists = ctx.tools.pandoc.as_ref().is_some_and(|p| !tools::older(&p.version, "3.1.11"));
    if prepared.lof && has_lists {
        args.push("--list-of-figures".into());
    }
    if prepared.lot && has_lists {
        args.push("--list-of-tables".into());
    }
    Ok(args)
}

fn warnings_of(messages: &str) -> Vec<String> {
    messages
        .lines()
        .map(str::trim)
        .filter(|l| !l.is_empty())
        .map(|l| l.trim_start_matches("[WARNING]").trim().to_owned())
        .collect()
}

fn work_dir(ctx: &Context, key: &str, what: &str) -> Result<PathBuf> {
    let dir = ctx.work.join(safe_key(key)).join(what);
    fs::create_dir_all(&dir).context(|| tr!("io-creating", path = &dir))?;
    Ok(dir)
}

/// The name of the directory for the files of the figures: `files` where
/// the document is made here, and a name after the document where they go
/// beside one that is given away as it is written.
fn files_name(target: Target, path: Option<&Path>) -> String {
    match (target, path) {
        (Target::Latex | Target::Markdown, Some(path)) => {
            let stem = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
            let stem: String =
                stem.chars().map(|c| if c.is_alphanumeric() || c == '-' || c == '_' { c } else { '-' }).collect();
            if stem.is_empty() { "files".into() } else { format!("{stem}-files") }
        }
        _ => "files".into(),
    }
}

/// The files of the figures, put beside a document that names them.
fn files_beside(ctx: &Context, request: &Request, path: &Path, name: &str, exported: &mut Exported) {
    let Some(parent) = path.parent() else { return };
    let placed = place_files(ctx, request, parent, name);
    if !placed.present.is_empty() {
        exported.also.push(parent.join(name).display().to_string());
    }
    exported.warnings.extend(placed.remark());
}

/// What is done to the tree of a document that Pandoc writes, for the parts
/// made deeper down than the parts (record 0182): where Pandoc makes the
/// citations, those under each bibliography made deeper down are worked out
/// by themselves before (`ranged`), the run of the whole document, which
/// Pandoc makes as it writes the document, is told of what they cite, and
/// each list is set as a bibliography is; where BibLaTeX does, the list of
/// the document is told of what the sections of BibLaTeX cite. Then the
/// marks of what each part is about are made what the kind of document
/// reads, and the lists that are written out are written (`made::finish`).
#[allow(clippy::too_many_arguments)]
fn beneath(
    ctx: &Context,
    request: &Request,
    target: Target,
    prepared: &mut Prepared,
    bib: &Path,
    keep_citations: bool,
    biblatex: bool,
    dir: &Path,
    exported: &mut Exported,
    stop: &AtomicBool,
) -> Result<()> {
    let ranges = prepared.heres.iter().any(|h| h.part == GeneratedPart::Bibliography);
    if ranges && prepared.has_citations && !keep_citations {
        let style = request.style_file(ctx.styles, dir)?;
        let args = asked::citation_arguments(&style, bib);
        let worked = ranged::citations(ctx.tools, &args, &mut prepared.json, &prepared.heres, dir, stop)?;
        exported.warnings.extend(worked.said);
        ranged::tell(&mut prepared.json["meta"], &worked.keys);
        if let Some(blocks) = prepared.json["blocks"].as_array_mut() {
            ranged::lists_styled(blocks, target == Target::Docx);
        }
    }
    let whole = request.document.parts.iter().any(|p| p.kind == "bibliography");
    if biblatex && whole && prepared.has_citations {
        // The bibliography Pandoc prints at the end is of the document's own section of BibLaTeX: what is cited
        // in the sections of the bibliographies deeper down is cited there too, so that it lists everything.
        let keys: std::collections::BTreeSet<&String> = prepared
            .heres
            .iter()
            .filter(|h| h.part == GeneratedPart::Bibliography)
            .flat_map(|h| h.cited.iter())
            .filter_map(|id| prepared.bibliography.keys.get(id))
            .collect();
        if !keys.is_empty()
            && let Some(blocks) = prepared.json["blocks"].as_array_mut()
        {
            let keys: Vec<&str> = keys.into_iter().map(String::as_str).collect();
            blocks.push(raw("latex", format!("\\nocite{{{}}}", keys.join(","))));
        }
    }
    if let Some(blocks) = prepared.json["blocks"].as_array_mut() {
        made::finish(blocks, target, &prepared.heres, biblatex);
    }
    Ok(())
}

pub fn export(
    ctx: &Context,
    request: &Request,
    target: Target,
    path: &Path,
    options: &ExportOptions,
) -> Result<Exported> {
    export_until(ctx, request, target, path, options, &AtomicBool::new(false))
}

/// As [`export`], until `stop` is set: the program that is at work is then
/// ended, and it fails with the kind `stopped`. Nothing is written where the
/// file was to go.
pub fn export_until(
    ctx: &Context,
    request: &Request,
    target: Target,
    path: &Path,
    options: &ExportOptions,
    stop: &AtomicBool,
) -> Result<Exported> {
    let request = &*request.for_readers();
    let dir = work_dir(ctx, &request.key, "export")?;
    let mut exported = Exported { path: path.display().to_string(), ..Default::default() };
    let p = particulars(&request.document, &request.format);

    let pandoc = ctx.tools.pandoc()?;
    let keep_citations = target == Target::Latex && options.biblatex || target == Target::Markdown;
    let files = files_name(target, Some(path));
    let placed = place_files(ctx, request, &dir, &files);
    let mut prepared = prepare(ctx, request, target, keep_citations, placed)?;
    exported.warnings.extend(prepared.remarks.iter().cloned());
    let bib = dir.join("references.bib");
    write_atomic(&bib, prepared.bibliography.text.as_bytes())?;
    let biblatex = target == Target::Latex && options.biblatex;
    beneath(ctx, request, target, &mut prepared, &bib, keep_citations, biblatex, &dir, &mut exported, stop)?;
    let mut args = arguments(ctx, request, target, &prepared, &bib, keep_citations)?;
    args.push("--standalone".into());

    // The references go beside the document when the citations stay what they are.
    let beside_bib = || -> PathBuf {
        let stem = path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_else(|| "document".into());
        path.with_file_name(format!("{stem}.bib"))
    };

    match target {
        Target::Docx | Target::Odt => {
            let name = if target == Target::Docx { "reference.docx" } else { "reference.odt" };
            let default = tools::run(&pandoc.path, "Pandoc", ["--print-default-data-file", name], None, None)?.stdout;
            // The pattern is given a style for each colour behind words, which the writing of the document found.
            let p = Particulars { highlights: prepared.highlights.clone(), ..p.clone() };
            let pattern = if target == Target::Docx {
                reference::docx(&default, &request.format, &p)?
            } else {
                // A style for beginning a new page, which the pattern of Writer lacks.
                // The master pages of the elements with a look of their own, which their stretches bring.
                let looks: Vec<&DocumentFormat> = request.document.looks.iter().map(|l| &l.format).collect();
                let with_break = reference::odt_with_looks(&default, &request.format, &p, &looks)?;
                add_odt_break(&with_break)?
            };
            let pattern_path = dir.join(name);
            write_atomic(&pattern_path, &pattern)?;
            args.push("--reference-doc".into());
            args.push(pattern_path.display().to_string());
        }
        Target::Latex => {
            let looks: Vec<&DocumentFormat> = request.document.looks.iter().map(|l| &l.format).collect();
            let settings = latex::settings(&request.format, &looks, &p);
            for (name, value) in &settings.variables {
                args.push("-V".into());
                args.push(format!("{name}={value}"));
            }
            let header = dir.join("header.tex");
            let mut said = settings.header;
            // What the parts made deeper down need of the preamble (record 0182).
            said.push_str(&made::latex_preamble(&prepared.heres, &prepared.bibliography.keys, biblatex));
            write_atomic(&header, said.as_bytes())?;
            args.push("--include-in-header".into());
            args.push(header.display().to_string());
            if settings.number_sections {
                args.push("--number-sections".into());
            }
            if biblatex && prepared.has_citations {
                let kind = request.style_summary(ctx.styles).map(|s| s.kind).unwrap_or_default();
                let target_bib = beside_bib();
                args.push("--biblatex".into());
                args.push("--bibliography".into());
                args.push(target_bib.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default());
                args.push("-V".into());
                args.push(format!("biblatexoptions=style={}", latex::biblatex_style(&request.style, &kind)));
                args.push("-V".into());
                // Pandoc puts it into the source as it stands: `\printbibliography[title=…]`.
                args.push(format!("biblio-title={{{}}}", latex::escape(&request.format.bibliography.title)));
                write_atomic(&target_bib, prepared.bibliography.text.as_bytes())?;
                exported.also.push(target_bib.display().to_string());
            }
        }
        Target::Markdown => {
            if prepared.has_citations {
                let target_bib = beside_bib();
                write_atomic(&target_bib, prepared.bibliography.text.as_bytes())?;
                exported.also.push(target_bib.display().to_string());
                args.push("-M".into());
                args.push(format!(
                    "bibliography={}",
                    target_bib.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default()
                ));
            }
        }
        Target::Html => {
            args.push("--embed-resources".into());
            // How what stands by itself is set on a page of the web.
            let header = dir.join("header.html");
            write_atomic(
                &header,
                format!("<style>\n{}</style>\n", html_styles(&request.format, &request.document)).as_bytes(),
            )?;
            args.push("--include-in-header".into());
            args.push(header.display().to_string());
        }
        Target::Epub => {
            // A reader sets the text; the book says of the parts what the
            // format says, and begins each chapter on a page of its own.
            let css = dir.join("book.css");
            write_atomic(&css, epub_styles(&request.format, &request.document).as_bytes())?;
            args.push("--css".into());
            args.push(css.display().to_string());
            args.push("--epub-chapter-level=1".into());
            args.push("--epub-title-page=false".into());
            // The cover: the first picture of the cover part, where the
            // document has one and the store has the picture.
            let cover = request
                .document
                .parts
                .iter()
                .filter(|p| place_of(&p.kind) == PartPlace::Cover)
                .find_map(|p| p.first_figure());
            // A cover that cannot be put there is said, not left out quietly.
            if let (Some((hash, extension)), Some(pictures)) = (cover, ctx.pictures) {
                let target = dir.join(format!("cover.{extension}"));
                let copied = crate::library::figures::file_of(pictures, &hash)
                    .ok_or_else(|| Error::not_found(tr!("core-pictures-the-picture")))
                    .and_then(|source| copy_picture(&source, &target, request.document.anonymous));
                match copied {
                    Ok(()) => {
                        args.push("--epub-cover-image".into());
                        args.push(target.display().to_string());
                    }
                    Err(error) => {
                        tracing::warn!(%error, "the cover of the book could not be placed");
                        exported.warnings.push(tr!("core-export-cover-left-out", error = error.to_string()));
                    }
                }
            }
        }
    }

    let made = dir.join(format!("document.{}", target.extension()));
    args.push("-o".into());
    args.push(made.display().to_string());
    let input = serde_json::to_vec(&prepared.json)?;
    let out = tools::run_until(&pandoc.path, "Pandoc", &args, Some(&input), Some(&dir), stop)?;
    exported.warnings.extend(warnings_of(&out.messages));
    exported.missing = prepared.bibliography.missing;
    let bytes = fs::read(&made).context(|| tr!("core-export-reading-made"))?;
    // What Pandoc cannot be told, of a document for a word processor, is set right after.
    let bytes = match target {
        Target::Docx => after::docx(&bytes, &properties(&request.document))?,
        Target::Odt => after::odt(&bytes, &request.format, &properties(&request.document))?,
        // The contents where the template places them.
        Target::Html => after::html_lists(&String::from_utf8_lossy(&bytes)).into_bytes(),
        _ => bytes,
    };
    write_atomic(path, &bytes)?;
    if matches!(target, Target::Latex | Target::Markdown) {
        files_beside(ctx, request, path, &files, &mut exported);
    }
    Ok(exported)
}

/// How the title page stands on a page of the web and in a book for
/// e-readers, as the layout's look of the title has it:
/// its size against the text's, its weight, its slant, its letters, and
/// where it stands (ADR 0055). `base` is the document's look, whose text
/// it is told against; `within` the class of the title blocks meant, where
/// they stand in a look of their element's own: nothing for the rest.
fn front_styles(f: &DocumentFormat, base: &DocumentFormat, within: &str) -> String {
    use crate::formats::{Align, Case};
    let t = crate::formats::looks::title(f);
    let align = match t.align {
        Align::Left | Align::Justified => "left",
        Align::Center => "center",
        Align::Right => "right",
    };
    let text = base.font.size.max(1.0);
    let mut letters = match t.case {
        Case::Upper => "text-transform: uppercase; ",
        Case::Smallcaps => "font-variant: small-caps; ",
        Case::None if within.is_empty() => "",
        Case::None => "text-transform: none; font-variant: normal; ",
    }
    .to_owned();
    if t.underline {
        letters.push_str("text-decoration: underline; ");
    } else if !within.is_empty() {
        letters.push_str("text-decoration: none; ");
    }
    // The title's font and colour, which the subtitle has too.
    let mut own = String::new();
    match t.own_font(base) {
        Some(family) => own.push_str(&format!("font-family: '{family}'; ")),
        None if within.is_empty() => {}
        None => own.push_str("font-family: inherit; "),
    }
    match t.own_colour(base) {
        Some(hex) => own.push_str(&format!("color: #{hex}; ")),
        None if within.is_empty() => {}
        None => own.push_str("color: inherit; "),
    }
    let sub = crate::formats::looks::subtitle(f).size / text;
    if !within.is_empty() {
        return format!(
            ".{within}.gk-front {{ text-align: {align}; }}\n\
             .{within} .gk-title p {{ font-size: {title:.2}em; font-weight: {weight}; font-style: {slant}; {letters}{own}}}\n\
             .{within} .gk-subtitle p {{ font-size: {sub:.2}em; {own}}}\n",
            title = t.size / text,
            weight = if t.bold { "bold" } else { "normal" },
            slant = if t.italic { "italic" } else { "normal" },
        );
    }
    format!(
        ".gk-front {{ margin: 2em 0 2.5em; text-align: {align}; }}\n\
         .gk-front p {{ text-indent: 0; }}\n\
         .gk-title p {{ font-size: {title:.2}em; font-weight: {weight}; font-style: {slant}; {letters}{own}line-height: 1.2; margin: 0 0 0.4em; }}\n\
         .gk-subtitle p {{ font-size: {sub:.2}em; {own}margin: 0 0 0.6em; }}\n\
         .gk-authors p {{ margin: 0.8em 0 0.2em; }}\n\
         .gk-affiliations p {{ font-size: 0.85em; margin: 0; }}\n\
         .gk-roles p {{ margin: 0.6em 0 0; }}\n\
         .gk-date p {{ margin: 0.6em 0 0; }}\n",
        title = t.size / text,
        weight = if t.bold { "bold" } else { "normal" },
        slant = if t.italic { "italic" } else { "normal" },
    )
}

/// What a book for e-readers says of its parts: little, as the reader sets
/// the text; what the format says of headings, quotations and verse.
fn epub_styles(f: &DocumentFormat, doc: &Document) -> String {
    use crate::formats::Align;
    let to = |a: Align| match a {
        Align::Left => "left",
        Align::Center => "center",
        Align::Right => "right",
        Align::Justified => "justify",
    };
    let h1 = crate::formats::looks::heading(f, 1);
    let h2 = crate::formats::looks::heading(f, 2);
    let indent = if f.text.indent.is_zero() { "0" } else { "1.2em" };
    let between = if f.text.space_between.is_zero() { "0" } else { "0.8em" };
    let mut css = format!(
        "body {{ text-align: {align}; {hyphens}{colour} }}
p {{ margin: 0 0 {between} 0; text-indent: {indent}; }}
h1 {{ text-align: {h1_align}; font-weight: {h1_weight}; font-style: {h1_style}; margin: 2em 0 1em; }}
h2 {{ text-align: {h2_align}; font-weight: {h2_weight}; font-style: {h2_style}; margin: 1.5em 0 0.8em; }}
h1 + p, h2 + p, h3 + p {{ text-indent: 0; }}
blockquote {{ margin: 1em 1.5em; }}
.line-block {{ margin-left: 1.5em; white-space: pre-wrap; }}
.line-block p {{ text-indent: 0; margin: 0; }}
.gk-after {{ visibility: hidden; margin-right: 1em; }}
table.gk-parallel {{ width: 100%; border: none; }}
table.gk-parallel td {{ vertical-align: top; width: 50%; padding: 0 0.5em; border: none; }}
.footnotes {{ font-size: 0.9em; }}
",
        align = to(f.text.align),
        hyphens = if f.text.hyphenate { "hyphens: auto;" } else { "hyphens: manual;" },
        colour = f.font.colour.as_deref().map(|c| format!(" color: {c};")).unwrap_or_default(),
        h1_align = to(h1.align),
        h1_weight = if h1.bold { "bold" } else { "normal" },
        h1_style = if h1.italic { "italic" } else { "normal" },
        h2_align = to(h2.align),
        h2_weight = if h2.bold { "bold" } else { "normal" },
        h2_style = if h2.italic { "italic" } else { "normal" },
    );
    css.push_str(&heading_letters(f));
    css.push_str(&kind_styles(f, &doc.kinds));
    css.push_str(&part_styles(f));
    css.push_str(&front_styles(f, f, ""));
    css.push_str(&own_look_styles(doc, f));
    css
}

/// The styles of the kinds of elements that make a document, for a page of
/// the web and for an e-book: a rule on the class of each kind
/// (`gk-part-<id>`), with the look as the format resolves it. Where the
/// look begins a page, or has one of its own, the text of the part has a
/// class that says so, by the look that holds where it stands.
fn part_styles(f: &DocumentFormat) -> String {
    use crate::document::pandoc::{BEGINS_PAGE, NEW_PAGE, OWN_PAGE};
    let mut css = String::new();
    for (id, info) in crate::templates::kinds::styled(f) {
        let rules = part_rules(&info.look, f, false);
        if !rules.is_empty() {
            let _ = writeln!(css, ".gk-part-{} {{ {}; }}", crate::document::pandoc::label(&id), rules.join("; "));
        }
    }
    // A page of its own begins a way down the page.
    let _ = writeln!(css, ".{BEGINS_PAGE} {{ page-break-before: always; }}\n.{OWN_PAGE} {{ margin-top: 25vh; }}");
    // Between a part on a page of its own and what stands before and after it.
    let _ = writeln!(css, ".{NEW_PAGE} {{ page-break-after: always; break-after: page; }}");
    css
}

/// The rules of a part's look, told against the text of the document: what
/// is as the text has it is left unsaid, unless the `whole` look is asked
/// for, which is set over the rules of the same part elsewhere.
fn part_rules(part: &crate::templates::kinds::Resolved, f: &DocumentFormat, whole: bool) -> Vec<String> {
    use crate::formats::Align;
    let look = &part.look;
    let mut rules: Vec<String> = Vec::new();
    let mut rule = |name: &str, value: Option<String>, usual: &str| match value {
        Some(value) => rules.push(format!("{name}: {value}")),
        None if whole => rules.push(format!("{name}: {usual}")),
        None => {}
    };
    let aligned = match look.align {
        Align::Left => None,
        Align::Center => Some("center"),
        Align::Right => Some("right"),
        Align::Justified => Some("justify"),
    };
    rule("text-align", aligned.map(Into::into), "left");
    rule("text-indent", aligned.map(|_| "0".into()), "inherit");
    rule("font-weight", look.bold.then(|| "bold".into()), "normal");
    rule("font-style", look.italic.then(|| "italic".into()), "normal");
    rule("font-size", part.own_size(f).map(|size| format!("{size}pt")), "inherit");
    rule("font-family", look.own_font(f).map(|family| format!("'{family}'")), "inherit");
    rule("color", look.own_colour(f).map(|hex| format!("#{hex}")), "inherit");
    rules
}

/// The styles of the parts and the title blocks that stand in a look of an
/// element's own, for a page of the web and for an e-book: the only thing
/// either follows of such a look (record 0191).
fn own_look_styles(doc: &Document, f: &DocumentFormat) -> String {
    let sections = doc.sections.iter().chain(doc.parts.iter().flat_map(|p| p.sections.iter()));
    let kinds: std::collections::BTreeSet<&str> =
        sections.filter_map(|s| s.kind.as_deref()).chain(doc.parts.iter().map(|p| p.kind.as_str())).collect();
    let mut css = String::new();
    for (i, own) in doc.looks.iter().enumerate().filter(|_| !kinds.is_empty()) {
        let within = own_look(i);
        for kind in &kinds {
            let Some(info) = crate::templates::kinds::info_of(&own.format, kind) else { continue };
            let class = crate::document::pandoc::label(kind);
            let _ = writeln!(css, ".{within}.gk-part-{class} {{ {}; }}", part_rules(&info.look, f, true).join("; "));
        }
        if kinds.contains("title-page") {
            css.push_str(&front_styles(&own.format, f, &within));
        }
    }
    css
}

/// The styles of figures, tables and rows for a page of the web.
fn html_styles(f: &DocumentFormat, doc: &Document) -> String {
    use crate::formats::{Align, CaptionPosition, Rules};
    let to = |a: Align| match a {
        Align::Left => "left",
        Align::Center => "center",
        Align::Right => "right",
        Align::Justified => "justify",
    };
    let line = match f.tables.rules {
        Rules::Horizontal => {
            "table { border-collapse: collapse; border-top: 1.5px solid; border-bottom: 1.5px solid; }\n\
             thead th, thead td { border-bottom: 1px solid; }\n"
        }
        Rules::Grid => "table { border-collapse: collapse; }\nth, td { border: 1px solid; }\n",
        Rules::None => "table { border-collapse: collapse; }\nthead th, thead td { border: none; }\n",
    };
    let above = |c: CaptionPosition| if c == CaptionPosition::Above { "0.2em" } else { "0.6em" };
    let mut css = format!(
        ".gk-figure, .gk-table {{ margin: 1.5em 0; }}\n\
         .gk-figure img {{ max-width: 100%; height: auto; }}\n\
         .gk-figure.gk-center, .gk-table.gk-center {{ text-align: center; }}\n\
         .gk-figure.gk-right, .gk-table.gk-right {{ text-align: right; }}\n\
         .gk-table table {{ display: inline-table; width: auto; margin: 0; text-align: left; }}\n\
         .gk-around {{ width: var(--gk-share, 40%); margin-top: 0.3em; margin-bottom: 0.6em; text-align: center; }}\n\
         .gk-around.gk-left {{ float: left; margin-right: 1.4em; }}\n\
         .gk-around.gk-right {{ float: right; margin-left: 1.4em; }}\n\
         .gk-around img {{ width: 100% !important; }}\n\
         .gk-figure-caption {{ text-align: {figure}; margin-top: {figure_above};{figure_letters} }}\n\
         .gk-table-caption {{ text-align: {table}; margin-top: {table_above};{table_letters} }}\n\
         .gk-figure-caption p, .gk-table-caption p {{ margin: 0.3em 0; }}\n\
         .gk-row {{ display: grid; grid-template-columns: repeat(var(--gk-columns, 2), 1fr); gap: 0.5em 4%; \
         margin: 1.5em 0; text-align: center; clear: both; }}\n\
         .gk-row .gk-above, .gk-row .gk-body {{ align-self: end; }}\n\
         .gk-row .gk-below {{ align-self: start; }}\n\
         .gk-equation.gk-left {{ text-align: left; padding-left: 2em; }}\n\
         .gk-equation.gk-right {{ text-align: right; }}\n\
         .gk-equation .math.display {{ display: inline-block; }}\n\
         th, td {{ padding: 0.25em 0.6em; vertical-align: top; }}\n\
         {line}",
        figure = to(crate::formats::looks::caption(f, false).align),
        table = to(crate::formats::looks::caption(f, true).align),
        figure_letters = letters_css(&crate::formats::looks::caption(f, false), f),
        table_letters = letters_css(&crate::formats::looks::caption(f, true), f),
        figure_above = above(f.figures.caption_position),
        table_above = above(f.tables.caption_position),
    );
    if let Some(colour) = &f.font.colour {
        let _ = writeln!(css, "body {{ color: {colour}; }}");
    }
    css.push_str(&heading_letters(f));
    css.push_str(&kind_styles(f, &doc.kinds));
    css.push_str(&part_styles(f));
    css.push_str(&front_styles(f, f, ""));
    css.push_str(&own_look_styles(doc, f));
    css
}

/// The font and the colour of a look where they are not the text's, as
/// rules of a style that follow others: ` font-family: '…'; color: #…;`.
fn letters_css(look: &crate::formats::kinds::Resolved, f: &DocumentFormat) -> String {
    let mut out = String::new();
    if let Some(family) = look.own_font(f) {
        let _ = write!(out, " font-family: '{family}';");
    }
    if let Some(hex) = look.own_colour(f) {
        let _ = write!(out, " color: #{hex};");
    }
    out
}

/// The font and the colour of each level of heading where they are not the
/// text's, for a page of the web and a book for e-readers; and those of the
/// entries of the bibliography, with their size where it is said.
fn heading_letters(f: &DocumentFormat) -> String {
    let mut css = String::new();
    let entries = crate::formats::looks::bibliography(f);
    let mut rules = letters_css(&entries, f);
    if let Some(size) = f.bibliography.look.size {
        let _ = write!(rules, " font-size: {size}pt;");
    }
    if !rules.is_empty() {
        let _ = writeln!(css, "#refs .csl-entry, [id^=\"gk-refs-\"] .csl-entry {{{rules} }}");
    }
    for level in 1..=6 {
        let look = crate::formats::looks::heading(f, level);
        let mut rules = Vec::new();
        if let Some(family) = look.own_font(f) {
            rules.push(format!("font-family: '{family}'"));
        }
        if let Some(hex) = look.own_colour(f) {
            rules.push(format!("color: #{hex}"));
        }
        if !rules.is_empty() {
            let _ = writeln!(css, "h{level} {{ {}; }}", rules.join("; "));
        }
    }
    css
}

/// The styles of the kinds of paragraph and of words, for a page of the web
/// and for an e-book: a rule on the class of each kind that has a look of
/// its own (`gk-kind-<id>`), with the look as the format resolves it. A
/// paragraph of a kind is a block with the class, holding its text as a
/// paragraph that is given no room of its own; words of a kind are a span
/// with the class. What is as the text has it is left unsaid.
fn kind_styles(f: &DocumentFormat, own: &[OwnKind]) -> String {
    use crate::formats::kinds::{self, Family};
    use crate::formats::{Align, Case, Length};
    let to = |a: Align| match a {
        Align::Left => "left",
        Align::Center => "center",
        Align::Right => "right",
        Align::Justified => "justify",
    };
    let pt = |l: Length| format!("{}pt", (l.points() * 100.0).round() / 100.0);
    let text = kinds::resolve(f, "text", own);
    let mut css = String::new();
    for (id, info) in kinds::styled(f, own) {
        let look = &info.look;
        let class = format!("gk-kind-{}", crate::document::pandoc::label(&id));
        let mut rules: Vec<String> = Vec::new();
        if info.family == Family::Paragraph {
            rules.push(format!("text-align: {}", to(look.align)));
            rules.push(format!("margin: {} 0 {}", pt(look.space_before), pt(look.space_after)));
            if !look.indent_left.is_zero() {
                rules.push(format!("padding-left: {}", pt(look.indent_left)));
            }
            if !look.indent_right.is_zero() {
                rules.push(format!("padding-right: {}", pt(look.indent_right)));
            }
            rules.push(format!("text-indent: {}", pt(look.first_line)));
            if look.keep_with_next {
                rules.push("page-break-after: avoid".into());
            }
            if look.new_page {
                rules.push("page-break-before: always".into());
            }
        }
        if look.bold {
            rules.push("font-weight: bold".into());
        }
        if look.italic {
            rules.push("font-style: italic".into());
        }
        match look.case {
            Case::Upper => rules.push("text-transform: uppercase".into()),
            Case::Smallcaps => rules.push("font-variant: small-caps".into()),
            Case::None => {}
        }
        if look.underline {
            rules.push("text-decoration: underline".into());
        }
        if look.monospace {
            rules.push("font-family: monospace".into());
        } else if let Some(family) = look.font_beside(&text.font) {
            rules.push(format!("font-family: '{family}'"));
        }
        if let Some(hex) = look.colour_beside(&text.colour) {
            rules.push(format!("color: #{hex}"));
        }
        if look.size > 0.0 && (look.size - text.size).abs() > 0.01 {
            rules.push(format!("font-size: {}pt", look.size));
        }
        if rules.is_empty() {
            continue;
        }
        let rules = rules.join("; ");
        match info.family {
            Family::Paragraph => {
                let _ = writeln!(css, ".{class} {{ {rules}; }}\n.{class} p {{ margin: 0; text-indent: inherit; }}");
            }
            Family::Words => {
                let _ = writeln!(css, "span.{class} {{ {rules}; }}");
            }
        }
    }
    css
}

fn add_odt_break(odt: &[u8]) -> Result<Vec<u8>> {
    use std::io::{Cursor, Read, Write};
    let mut archive = zip::ZipArchive::new(Cursor::new(odt))
        .map_err(|e| Error::invalid(tr!("core-export-pattern-unreadable", error = e.to_string())))?;
    let mut out = zip::ZipWriter::new(Cursor::new(Vec::new()));
    let names: Vec<String> =
        (0..archive.len()).filter_map(|i| archive.by_index(i).ok().map(|f| f.name().to_owned())).collect();
    let mut ordered = names.clone();
    ordered.sort_by_key(|n| n != "mimetype");
    for name in ordered {
        let mut file = archive.by_name(&name).map_err(|e| Error::invalid(e.to_string()))?;
        if file.is_dir() {
            continue;
        }
        let mut bytes = Vec::new();
        file.read_to_end(&mut bytes).map_err(|e| Error::io(tr!("core-export-pattern-reading"), e))?;
        if name == "styles.xml" {
            let mut text = String::from_utf8_lossy(&bytes).into_owned();
            let style = "<style:style style:name=\"Pagebreak\" style:family=\"paragraph\" style:parent-style-name=\"Standard\">\
                         <style:paragraph-properties fo:break-before=\"page\"/></style:style>";
            if !text.contains("style:name=\"Pagebreak\"")
                && let Some(at) = text.find("</office:styles>")
            {
                text.insert_str(at, style);
            }
            bytes = text.into_bytes();
        }
        let method = if name == "mimetype" { zip::CompressionMethod::Stored } else { zip::CompressionMethod::Deflated };
        out.start_file(name.as_str(), zip::write::SimpleFileOptions::default().compression_method(method))
            .map_err(|e| Error::invalid(e.to_string()))?;
        out.write_all(&bytes).map_err(|e| Error::io(tr!("core-export-pattern-writing"), e))?;
    }
    Ok(out.finish().map_err(|e| Error::invalid(e.to_string()))?.into_inner())
}

/// What a reference style does with some works: citations of several kinds,
/// and the bibliography, as HTML. The interface takes the parts it shows from
/// the blocks named `gk-sample-…` and `refs`.
///
/// `xml` is the style itself, which need not have been saved.
pub fn style_sample(
    ctx: &Context,
    xml: &str,
    references: &[crate::document::CarriedReference],
    language: Option<&str>,
) -> Result<String> {
    use crate::document::fixtures_for_samples as samples;
    let dir = work_dir(ctx, "style-sample", "sample")?;
    let style = dir.join("style.csl");
    write_atomic(&style, xml.as_bytes())?;
    let html = written_by(ctx, &style, &dir, &samples::document(references, language))?.html;
    Ok(html)
}

/// A citation as the interface says it, to be written by a style.
#[derive(Debug, Clone, Default, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Cited {
    pub items: Vec<crate::document::CiteItem>,
    pub mode: crate::document::CiteMode,
}

/// What a reference style writes of works, or of one citation of them, for
/// what is copied (record 0090): as HTML. A citation stands alone in the
/// block `gk-sample-1`, written as the first of a document is, a note where
/// it is made; without one, the works are the entries of `refs`, as the
/// bibliography has them, in its order.
///
/// `style` is the id of a style, and `held` the style as a document holds
/// it, which is used where it is given (record 0183). The works are read from the library where
/// it has them, and from `references` otherwise, as a document's are; one
/// that neither has, or that is given by its id alone and is not the
/// library's, is an error, since what was written of it would be a question
/// mark.
pub fn style_written(
    ctx: &Context,
    style: &str,
    held: Option<&str>,
    references: &[crate::document::CarriedReference],
    citation: Option<&Cited>,
    language: Option<&str>,
) -> Result<String> {
    use crate::document::{CiteItem, CiteMode};
    let cite = |items: Vec<CiteItem>, mode: CiteMode| Section {
        level: 0,
        heading: None,
        blocks: vec![Block::paragraph(vec![Inline::Citation { items, mode }])],
        ..Default::default()
    };
    let sections = match citation {
        Some(c) => vec![cite(c.items.clone(), c.mode)],
        None => references
            .iter()
            .map(|r| cite(vec![CiteItem { id: r.id.clone(), ..Default::default() }], CiteMode::Normal))
            .collect(),
    };
    let document = Document {
        language: language.map(str::to_owned),
        sections,
        // A work given by its id alone is carried by no project: it is the library's, or lacking.
        references: references.iter().filter(|r| !r.entry_type.is_empty()).cloned().collect(),
        ..Default::default()
    };
    let dir = work_dir(ctx, "style-written", "written")?;
    let csl = ctx.styles.file_for(style, held, &dir)?;
    let written = written_by(ctx, &csl, &dir, &document)?;
    if !written.missing.is_empty() {
        return Err(Error::not_found(tr!("core-export-a-reference-cited")));
    }
    Ok(written.html)
}

/// Works as a reference style writes them in a bibliography, each told
/// apart: the HTML Pandoc makes, in which each entry is the block
/// `ref-<key>`, and the key each work was given there, by its id. A work by
/// its id alone is the library's; one nothing has is left out, with no key
/// (record 0168: the column Reference of the list of files).
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StyleEntries {
    pub html: String,
    pub keys: std::collections::HashMap<String, String>,
}

pub fn style_entries(
    ctx: &Context,
    style: &str,
    references: &[crate::document::CarriedReference],
    language: Option<&str>,
) -> Result<StyleEntries> {
    use crate::document::{CiteItem, CiteMode};
    let sections = references
        .iter()
        .map(|r| &r.id)
        .map(|id| Section {
            level: 0,
            heading: None,
            blocks: vec![Block::paragraph(vec![Inline::Citation {
                items: vec![CiteItem { id: id.clone(), ..Default::default() }],
                mode: CiteMode::Normal,
            }])],
            ..Default::default()
        })
        .collect();
    let document = Document {
        language: language.map(str::to_owned),
        sections,
        // A work given by its id alone is the library's, or lacking.
        references: references.iter().filter(|r| !r.entry_type.is_empty()).cloned().collect(),
        ..Default::default()
    };
    let csl = ctx.styles.path_or_default(style)?;
    let dir = work_dir(ctx, "style-written", "entries")?;
    let written = written_by(ctx, &csl, &dir, &document)?;
    let mut keys = written.keys;
    for id in &written.missing {
        keys.remove(id);
    }
    Ok(StyleEntries { html: written.html, keys })
}

/// What a reference style made of a document: the HTML, the works cited
/// that were not found, and the key each work cited was given, by its id.
struct WrittenBy {
    html: String,
    missing: Vec<String>,
    keys: std::collections::HashMap<String, String>,
}

/// What a reference style makes of a document: each of its sections in a
/// block named `gk-sample-…`, the notes shown where they are made, and its
/// works in `refs`, as HTML; and the works cited that were not found.
fn written_by(ctx: &Context, csl: &Path, dir: &Path, document: &Document) -> Result<WrittenBy> {
    let pandoc = ctx.tools.pandoc()?;
    let language = document.language.as_deref();
    let bibliography = gather(document, ctx.library);
    let bib = dir.join("references.bib");
    write_atomic(&bib, bibliography.text.as_bytes())?;

    let converter = Converter {
        keys: &bibliography.keys,
        language,
        run_in: Vec::new(),
        begins: Default::default(),
        page_break: None,
        deepest: 6,
        extras: Default::default(),
    };
    let mut meta = Map::new();
    if let Some(l) = language.filter(|l| !l.trim().is_empty()) {
        meta.insert("lang".into(), meta_string(l.trim()));
    }
    meta.insert("link-citations".into(), crate::document::pandoc::meta_bool(false));
    let mut blocks: Vec<Value> = Vec::new();
    for (i, section) in document.sections.iter().enumerate() {
        let mut inner = Vec::new();
        converter.blocks(&section.blocks, &mut inner);
        blocks.push(div(&format!("gk-sample-{}", i + 1), inner));
    }
    blocks.push(div("refs", vec![]));
    let json = json!({ "pandoc-api-version": ctx.tools.pandoc_api, "meta": meta, "blocks": blocks });

    let args: Vec<String> = vec![
        "-f".into(),
        "json".into(),
        "-t".into(),
        "html".into(),
        "--wrap=none".into(),
        "--citeproc".into(),
        "--csl".into(),
        csl.display().to_string(),
        "--bibliography".into(),
        bib.display().to_string(),
        "--lua-filter".into(),
        ctx.resources.join("pandoc").join("inline-notes.lua").display().to_string(),
    ];
    let out = tools::run(&pandoc.path, "Pandoc", &args, Some(&serde_json::to_vec(&json)?), Some(dir))?;
    Ok(WrittenBy {
        html: String::from_utf8_lossy(&out.stdout).into_owned(),
        missing: bibliography.missing,
        keys: bibliography.keys,
    })
}

/// Counts the words of a document as it would be printed: the text, with
/// notes or without.
pub fn count_words(document: &Document, with_notes: bool) -> usize {
    fn inlines(list: &[Inline], with_notes: bool, out: &mut String) {
        for i in list {
            match i {
                Inline::Text { text, .. } => out.push_str(text),
                Inline::Break => out.push(' '),
                Inline::Footnote { content, .. } if with_notes => {
                    out.push(' ');
                    inlines(content, with_notes, out);
                    out.push(' ');
                }
                // A formula in the line stands for a word, and so do words that point;
                // what is said of a line by hand is no word.
                Inline::Math { .. } | Inline::CrossRef { .. } => out.push_str(" x "),
                _ => {}
            }
        }
    }
    fn blocks(list: &[crate::document::Block], with_notes: bool, out: &mut String) {
        use crate::document::Block;
        for b in list {
            match b {
                Block::Paragraph { name, content, .. } => {
                    // A note to oneself is in no document.
                    if name != "draft" {
                        inlines(content, with_notes, out);
                    }
                }
                Block::Figure { caption, .. } => inlines(caption, with_notes, out),
                Block::Equation { .. } | Block::Break { .. } => {}
                Block::Row { items } => blocks(items, with_notes, out),
                Block::Table(table) => {
                    inlines(&table.caption, with_notes, out);
                    for row in &table.rows {
                        for cell in row {
                            out.push('\n');
                            blocks(&cell.content, with_notes, out);
                        }
                    }
                }
                Block::Parallel { left, right } => {
                    blocks(left, with_notes, out);
                    blocks(right, with_notes, out);
                }
            }
            out.push('\n');
        }
    }
    let mut text = String::new();
    for s in &document.sections {
        if let Some(h) = &s.heading {
            inlines(h, with_notes, &mut text);
            text.push('\n');
        }
        blocks(&s.blocks, with_notes, &mut text);
    }
    // By the one rule of words the application has, which the page keeps too.
    crate::import::document::count_words(&text)
}

#[cfg(test)]
mod tests {
    use super::there_tests::pages_of;
    use super::*;
    use crate::document::fixtures::sample;

    /// An image taken into the library at `dir`, as a figure finds it.
    fn add_picture(dir: &Path, name: &str, bytes: &[u8]) -> crate::library::FileView {
        crate::library::Library::open_at(dir).unwrap().add_image(name, bytes, None, None).unwrap().0
    }

    struct Setup {
        _tmp: tempfile::TempDir,
        tools: Tools,
        resources: PathBuf,
        styles: Styles,
        work: PathBuf,
        pictures: PathBuf,
    }

    /// Nothing, when Pandoc is not installed: the tests that need it are
    /// then passed over.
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
        let pictures = tmp.path().join("library");
        Some(Setup { _tmp: tmp, tools, resources, styles, work, pictures })
    }

    impl Setup {
        fn ctx(&self) -> Context<'_> {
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
            kind: kind.into(),
            element: Some(element.into()),
            title: vec![text(name)],
            sections: vec![Section {
                level: 0,
                blocks: vec![Block::paragraph(vec![text(words)])],
                element: Some(element.into()),
                kind: Some(kind.into()),
                ..Default::default()
            }],
            ..Part::default()
        }
    }

    fn request(style: &str) -> Request {
        let mut document = sample();
        document.parts = vec![part("abstract", "Abstract", "p-abs", "What the wrath of Achilles is.")];
        document.keywords = vec!["Homer".into(), "wrath".into()];
        let mut r = Request::new(document, style, DocumentFormat { name: "Test".into(), ..Default::default() }, "test");
        r.template = with_title_page();
        r
    }

    /// The plain document as it was before it suggested no part (record
    /// 0181): a title page, the text, the notes and the bibliography. The
    /// documents of the tests are made elsewhere than of a tree, and are
    /// printed in the order of the template they are given.
    fn with_title_page() -> Template {
        use GeneratedPart::{Bibliography, Body, Notes, TitlePage};
        Template {
            contents: [TitlePage, Body, Notes, Bibliography]
                .into_iter()
                .map(|part| ContentsItem::Part { part })
                .collect(),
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
    /// abstract, which is passed over.
    fn with_parts() -> Request {
        let mut r = request("chicago-author-date");
        r.document.parts = vec![
            part("dedication", "Dedication", "p-ded", "For the goddess."),
            part("abstract", "Abstract", "p-abs", "What the wrath of Achilles is."),
            part("abstract", "Abstract again", "p-abs2", "Zzsecondzz abstract, passed over."),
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
    fn the_order_of_the_parts_is_the_templates() {
        let r = with_parts();
        let names = |template: &Template| -> Vec<String> {
            order(template, &r.document)
                .iter()
                .map(|i| match i {
                    Item::Made(p, _) => format!("{p:?}"),
                    Item::Body(_) => "Body".to_owned(),
                    Item::Part(p) => format!("{}:{}", p.kind, p.element.as_deref().unwrap_or("")),
                })
                .collect()
        };
        // The second abstract is passed over; the dedication, which the
        // template does not list, is printed by its place, before the body.
        assert_eq!(
            names(&r.template),
            [
                "TitlePage",
                "abstract:p-abs",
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
            ["dedication:p-ded", "abstract:p-abs", "Body", "Notes", "appendix:p-app", "acknowledgements:p-ack"]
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
            ["appendix:p-app", "TitlePage", "dedication:p-ded", "abstract:p-abs", "Body", "acknowledgements:p-ack"]
        );
        assert_eq!(letter_of(1), "A");
        assert_eq!(letter_of(26), "Z");
        assert_eq!(letter_of(27), "AA");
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
        assert!(
            content.contains("text:style-name=\"Dedication\"") && content.contains("For the goddess."),
            "{content}"
        );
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

    #[test]
    fn where_each_element_begins_a_page_what_has_nothing_under_it_stands_on_the_page_above() {
        use crate::document::fixtures::text;
        use crate::document::{Block, Section};
        let Some(s) = setup() else { return };
        let mut r = request("chicago-author-date");
        // Rome, with two pictures under it, which have nothing under them; a page alone; an
        // element without a name and with no text, which makes no page, holding a page.
        let section = |depth: u8, heading: Option<&str>, words: Option<&str>| Section {
            level: depth,
            heading: heading.map(|h| vec![text(h)]),
            blocks: words.map(|w| vec![Block::paragraph(vec![text(w)])]).unwrap_or_default(),
            element: Some(format!("e{depth}{}", heading.or(words).unwrap_or("none"))),
            depth,
            ..Section::default()
        };
        r.document.sections = vec![
            section(1, Some("Rome"), None),
            section(2, Some("Forum"), Some("A picture.")),
            section(2, None, Some("Another picture.")),
            section(1, Some("Alone"), Some("Words.")),
            section(1, None, None),
            section(2, Some("Held"), None),
            section(3, None, Some("Under held.")),
        ];
        r.format.page.each_element = true;
        let tex = s.work.join("each.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let t = fs::read_to_string(&tex).unwrap();
        let pages: Vec<&str> = t[at(&t, "\\begin{document}")..].split("\\clearpage").collect();
        // The title, then each page.
        assert_eq!(pages.len(), 4, "{pages:?}");
        assert!(!pages[0].contains("Rome"), "{pages:?}");
        assert!(pages[1].contains("Rome") && pages[1].contains("Another picture."), "{pages:?}");
        assert!(pages[2].contains("Alone") && !pages[2].contains("Held"), "{pages:?}");
        assert!(pages[3].contains("Held") && pages[3].contains("Under held."), "{pages:?}");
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
        first.sections.iter_mut().for_each(|s| s.kind = None);
        r.document.parts = vec![first];
        let mut order = vec![Placed::Part(0)];
        if let Some(next) = next {
            r.document.parts.push(part(next, "Next", "next", "Next words."));
            order.push(Placed::Part(1));
        }
        order.push(Placed::Sections(0, r.document.sections.len()));
        r.document.order = Some(order);
        r.format.parts.entry(kind.into()).or_default().own_page = Some(true);
        r.key = format!("alone-{kind}-{}-{}", next.unwrap_or("body"), words.len());
        r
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

        // What its own look says of the page is said of what is made of it too, not of its text alone.
        let mut r = alone("title-page", "For the defence.", None);
        let mut own = r.format.clone();
        own.page.size = "a5".into();
        own.page.restart = true;
        r.document.looks = vec![crate::document::ElementLook { element: "alone".into(), format: own }];
        let pages = pages_in(&s, &r);
        assert_eq!(pages.len(), 2, "{pages:?}");
        assert!(pages[0].contains("Wrath and the hero") && pages[0].contains("For the defence."), "{pages:?}");

        // Deeper down, under an element of the text: the same.
        let mut r = alone("title-page", "", None);
        r.document.parts.clear();
        let deep = |element: &str, kind: Option<&str>, words: &str| Section {
            level: 2,
            depth: 2,
            heading: Some(vec![crate::document::fixtures::text(element)]),
            blocks: vec![crate::document::Block::paragraph(vec![crate::document::fixtures::text(words)])],
            element: Some(element.into()),
            kind: kind.map(str::to_owned),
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

    const W: &str = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    const R: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const STYLE: &str = "urn:oasis:names:tc:opendocument:xmlns:style:1.0";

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
    fn headings_are_numbered_level_by_level_in_every_document() {
        use crate::document::fixtures::text;
        use crate::document::{Block, Section};
        use crate::formats::LevelNumbering;
        let Some(s) = setup() else { return };
        let mut r = request("chicago-author-date");
        let section = |level: u8, heading: &str| Section {
            level,
            heading: Some(vec![text(heading)]),
            blocks: vec![Block::paragraph(vec![text("Words.")])],
            element: Some(heading.to_lowercase()),
            kind: None,
            printed: None,
            depth: 0,
            ..Default::default()
        };
        r.document.sections = vec![section(1, "One"), section(2, "Inner"), section(1, "Two")];
        r.format.headings.numbered = true;
        r.format.headings.levels[0].numbering = LevelNumbering::Roman;
        r.format.headings.levels[1].numbering = LevelNumbering::None;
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
        use crate::formats::{Counted, LevelNumbering};
        let Some(s) = setup() else { return };
        let mut r = request("chicago-author-date");
        let section = |level: u8, heading: &str| Section {
            level,
            heading: Some(vec![text(heading)]),
            blocks: vec![Block::paragraph(vec![text("Words.")])],
            element: Some(heading.to_lowercase()),
            kind: None,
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
        r.format.headings.numbered = true;
        r.format.headings.levels[0].numbering = LevelNumbering::Roman;
        r.format.headings.levels[1].numbering = LevelNumbering::Arabic;
        r.format.headings.levels[1].counted = Counted::Through;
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
    fn a_chapter_begins_a_new_page_where_the_format_says() {
        let Some(s) = setup() else { return };
        let templates = crate::templates::Templates::new(&s.resources);
        let novel = templates.comes_to("novel-manuscript").unwrap();
        assert_eq!(novel.headings.levels[0].begins, crate::formats::Begins::Page);
        let mut r = request("chicago-notes-bibliography");
        r.format = novel;
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let tex = out.join("novel.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let l = fs::read_to_string(&tex).unwrap();
        assert!(l.contains("\\clearpage\\thispagestyle{opener}\n\n\\section"), "{l}");
    }

    #[test]
    fn notes_at_the_end_and_a_style_with_notes() {
        let Some(s) = setup() else { return };
        let mut r = request("chicago-notes-bibliography");
        r.format.notes.kind = NoteKind::Endnotes;
        r.format.notes.title = "Endnotes".into();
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

    #[test]
    fn a_note_set_against_the_format() {
        let Some(s) = setup() else { return };

        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let on_the_web = |r: &Request| {
            let html = out.join("mixed.html");
            let e = export(&s.ctx(), r, Target::Html, &html, &ExportOptions::default()).unwrap();
            assert!(e.warnings.is_empty(), "{:?}", e.warnings);
            fs::read_to_string(&html).unwrap()
        };

        // The format has its notes at the foot; one is set to stand at the end, lettered.
        let mut r = request("chicago-author-date");
        place_first_note(&mut r, NotePlace::End);
        let h = on_the_web(&r);
        let sign = at(&h, "<sup>a</sup>");
        assert!(h[sign..].contains("So the scholia"), "{h}");

        // The format has its notes at the end; one is set to stand at the foot.
        let mut r = request("chicago-notes-bibliography");
        r.format.notes.kind = NoteKind::Endnotes;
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

        // A note set to where the format has its notes anyway changes nothing.
        let mut r = request("chicago-author-date");
        place_first_note(&mut r, NotePlace::Foot);
        let h = on_the_web(&r);
        assert!(h.contains("class=\"footnote-ref\"") && !h.contains("<sup>a</sup>"), "{h}");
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

    fn unzip(path: &Path, name: &str) -> String {
        use std::io::Read;
        let mut archive = zip::ZipArchive::new(fs::File::open(path).unwrap()).unwrap();
        let mut file = archive.by_name(name).unwrap();
        let mut s = String::new();
        file.read_to_string(&mut s).unwrap();
        s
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
        assert!(
            h.contains("<span style=\"background-color: #b7eb8f\"><strong>this bold on green</strong></span>"),
            "{h}"
        );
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
        r.format.title.show_date = true;

        // A book's order: the half title, a page, then the title page with all that stands on
        // it, then the text; and not the title block at the head.
        r.template = Template {
            contents: vec![made(HalfTitle), made(TitlePage), made(Body), made(Bibliography)],
            ..Template::plain()
        };
        let docx = out.join("book.docx");
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let x = unzip(&docx, "word/document.xml");
        roxmltree::Document::parse(&x).unwrap();
        assert_eq!(x.matches("w:val=\"Title\"").count(), 2, "the half title and the title: {x}");
        let half = at(&x, "w:val=\"Title\"");
        let title = half + 1 + at(&x[half + 1..], "w:val=\"Title\"");
        let page = at(&x, "w:br w:type=\"page\"");
        assert!(half < page && page < title, "{x}");
        for style in &styles[1..] {
            let found = at(&x, &format!("w:val=\"{style}\""));
            assert!(title < found && found < at(&x, "Before the first section."), "{style}: {x}");
        }
        assert!(x.contains("A study of the Iliad") && x.contains("The University") && x.contains(">2026<"), "{x}");
        let odt = out.join("book.odt");
        export(&s.ctx(), &r, Target::Odt, &odt, &ExportOptions::default()).unwrap();
        let c = unzip(&odt, "content.xml");
        assert_eq!(c.matches("text:style-name=\"Title\"").count(), 2, "{c}");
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
        // The authors not shown on the page: still named in the properties, which are no page.
        r.document.anonymous = false;
        r.format.title.show_authors = false;
        let docx = out.join("unnamed.docx");
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        assert!(!unzip(&docx, "word/document.xml").contains("w:val=\"Author\""));
        assert!(unzip(&docx, "docProps/core.xml").contains("<dc:creator>A. Scholar</dc:creator>"));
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
        r.format.title.show_date = true;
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
        // LaTeX: within the author, each a line of its own.
        let tex = out.join("roles.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let l = fs::read_to_string(&tex).unwrap();
        assert!(l.contains(&format!("\\author{{A. Scholar\\\\{edited}\\\\{translated}}}")), "{l}");
        // A page of the web.
        let html = out.join("roles.html");
        export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
        let h = fs::read_to_string(&html).unwrap();
        assert!(at(&h, "class=\"gk-authors\"") < at(&h, "class=\"gk-roles\""), "{h}");
        assert!(at(&h, translated) < at(&h, "class=\"gk-date\""), "{h}");
        assert!(h.contains(".gk-roles p {"), "{h}");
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

        // The header names the translators where it is told to.
        let mut headed = r.clone();
        headed.format.header.shown = true;
        headed.format.header.places.left = vec![crate::formats::Item::Translator];
        let docx = out.join("headed.docx");
        export(&s.ctx(), &headed, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        assert!(unzip(&docx, "word/header1.xml").contains("C. One, D. Other"));

        // No author: the translator's line stands where the authors would.
        r.document.contributors = vec![person(Role::Translator, "C. One")];
        let tex = out.join("translated.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let l = fs::read_to_string(&tex).unwrap();
        assert!(l.contains("\\author{Translated by C. One}"), "{l}");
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

        // In the language of the document; three names with the word for and.
        r.document.language = Some("nb".into());
        r.document.contributors = ["C", "D", "E"].map(|n| person(Role::Translator, n)).to_vec();
        let html = out.join("norsk.html");
        export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
        assert!(fs::read_to_string(&html).unwrap().contains("Oversatt av C, D og E"));
        r.document.language = None;

        // Without the switch of the roles: no lines on the page; the properties still name them.
        r.document.contributors = vec![person(Role::Author, "A. Scholar"), person(Role::Translator, "C. One")];
        r.format.title.show_roles = false;
        let docx = out.join("unroled.docx");
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let x = unzip(&docx, "word/document.xml");
        assert!(!x.contains("w:val=\"Role\"") && !x.contains("C. One"), "{x}");
        assert!(unzip(&docx, "docProps/custom.xml").contains("C. One"));

        // Anonymous: nobody, on the page or off it.
        r.format.title.show_roles = true;
        r.document.anonymous = true;
        let docx = out.join("anonymous.docx");
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let x = unzip(&docx, "word/document.xml");
        assert!(!x.contains("w:val=\"Role\"") && !x.contains("C. One"), "{x}");
        let archive = zip::ZipArchive::new(fs::File::open(&docx).unwrap()).unwrap();
        let names: Vec<String> = archive.file_names().map(str::to_owned).collect();
        assert!(names.iter().all(|n| !n.ends_with(".xml") || !unzip(&docx, n).contains("C. One")), "{names:?}");
        let epub = out.join("anonymous.epub");
        export(&s.ctx(), &r, Target::Epub, &epub, &ExportOptions::default()).unwrap();
        assert!(!unzip(&epub, "EPUB/content.opf").contains("C. One"));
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

    /// The sample, with a drawing, a photograph that is not there, and mathematics.
    fn with_figures(s: &Setup) -> Request {
        use crate::document::Block;
        use crate::document::fixtures::text;
        use crate::library::figures::fixtures::{PNG, SVG};
        let mut r = request("chicago-author-date");
        r.key = "p1".into();
        // Numbered as figures, as a scholarly format numbers its pictures.
        r.format.figures.numbered = true;
        let drawing = add_picture(&s.pictures, "circle.svg", SVG.as_bytes());
        let picture = add_picture(&s.pictures, "vase.png", &PNG);
        let blocks = &mut r.document.sections[1].blocks;
        blocks.push(Block::Figure {
            id: "fig-shield".into(),
            align: None,
            wrap: None,
            file: drawing.hash,
            extension: "svg".into(),
            name: drawing.name,
            caption: vec![text("The shield, as "), cite_of("r2"), text(" has it")],
            alt: "A circle".into(),
            width: 40,
            numbered: None,
        });
        blocks.push(Block::paragraph(vec![
            text("Where "),
            Inline::Math { tex: "x_i \\leq \\alpha".into() },
            text(" holds:"),
        ]));
        blocks.push(Block::Equation {
            align: None,
            id: "eq-sum".into(),
            tex: "a^2 + b^2 = c^2".into(),
            numbered: true,
        });
        blocks.push(Block::Equation { align: None, id: "".into(), tex: "e^{i\\pi} = -1".into(), numbered: false });
        blocks.push(Block::Equation {
            align: None,
            id: "eq-series".into(),
            tex: "\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}".into(),
            numbered: true,
        });
        blocks.push(Block::Figure {
            id: "fig-vase".into(),
            align: None,
            wrap: None,
            file: picture.hash,
            extension: "png".into(),
            name: picture.name,
            caption: vec![text("A vase")],
            alt: String::new(),
            width: 100,
            numbered: None,
        });
        blocks.push(Block::Figure {
            id: "".into(),
            align: None,
            wrap: None,
            file: "c".repeat(64),
            extension: "jpg".into(),
            name: "lost.jpg".into(),
            caption: vec![],
            alt: String::new(),
            width: 100,
            numbered: Some(false),
        });
        r
    }

    fn cite_of(id: &str) -> Inline {
        Inline::Citation {
            items: vec![crate::document::CiteItem { id: id.into(), ..Default::default() }],
            mode: Default::default(),
        }
    }

    #[test]
    fn a_picture_is_no_figure_where_the_format_does_not_number_pictures() {
        let Some(s) = setup() else { return };
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let mut r = with_figures(&s);
        r.format.figures.numbered = false;
        let tex = out.join("unnumbered.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let text = fs::read_to_string(&tex).unwrap();
        assert!(!text.contains("Figure~"), "{text}");
        assert!(text.contains("The shield, as"), "what is said under it stays: {text}");
    }

    #[test]
    fn a_table_is_numbered_as_the_format_says_where_it_says_nothing() {
        use crate::document::Block;
        let Some(s) = setup() else { return };
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let mut r = with_figures(&s);
        let blocks = &mut r.document.sections[1].blocks;
        blocks.push(Block::Table(crate::document::Table { numbered: None, ..poems("t-a", "As the document says") }));
        blocks.push(Block::Table(crate::document::Table { numbered: Some(true), ..poems("t-b", "Numbered") }));
        let latex = |r: &Request, name: &str| {
            let tex = out.join(name);
            export(&s.ctx(), r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
            fs::read_to_string(&tex).unwrap()
        };
        r.format.tables.numbered = false;
        let text = latex(&r, "tables-unnumbered.tex");
        assert!(!text.contains("Table~1. As the document says"), "{text}");
        assert!(text.contains("As the document says"), "what is said of it stays: {text}");
        assert!(text.contains("Table~1. Numbered"), "one that says so is counted alone: {text}");
        r.format.tables.numbered = true;
        let text = latex(&r, "tables-numbered.tex");
        assert!(text.contains("Table~1. As the document says"), "{text}");
        assert!(text.contains("Table~2. Numbered"), "{text}");
    }

    #[test]
    fn figures_and_equations() {
        let Some(s) = setup() else { return };
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let r = with_figures(&s);
        let drawing = r.document.figure_files()[0].0.clone();
        assert_eq!(r.document.figure_files().len(), 3);

        // For LaTeX, with its pictures beside it.
        let tex = out.join("with figures.tex");
        let e = export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        assert_eq!(e.warnings.iter().filter(|w| w.contains("lost.jpg")).count(), 1, "{:?}", e.warnings);
        assert!(e.missing.is_empty());
        assert!(out.join("with-figures-files").join(format!("{drawing}.svg")).is_file());
        assert_eq!(e.also, vec![out.join("with-figures-files").display().to_string()]);
        let text = fs::read_to_string(&tex).unwrap();
        assert!(text.contains("\\usepackage{float}"));
        assert!(text.contains("\\begin{figure}[H]"));
        assert!(text.contains(&format!("with-figures-files/{drawing}.svg")), "{text}");
        assert!(text.contains("Figure~1. The shield, as (West 1988) has it"), "{text}");
        assert!(text.contains("Figure~2. A vase"), "{text}");
        assert!(text.contains("The image is not here: lost.jpg"), "{text}");
        assert!(text.contains("\\begin{equation*}\na^2 + b^2 = c^2\n\\tag*{(1)}"), "{text}");
        assert!(text.contains("\\[e^{i\\pi} = -1\\]"));
        assert!(text.contains("\\(x_i \\leq \\alpha\\)"));
        // What is said of a figure in a colour of its own, and in italics.
        let mut coloured = with_figures(&s);
        coloured.format.figures.caption.colour = Some("#2f7a3e".into());
        coloured.format.figures.caption.italic = Some(true);
        export(&s.ctx(), &coloured, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let text = fs::read_to_string(&tex).unwrap();
        assert!(text.contains("\\color[HTML]{2F7A3E}"), "{text}");
        assert!(text.contains("\\emph{A vase}"), "{text}");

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

    /// A table of poems.
    fn poems(id: &str, said: &str) -> crate::document::Table {
        use crate::document::fixtures::text;
        use crate::document::{Block, Cell, Table};
        use crate::formats::Stand;
        let cell = |words: &str, header: bool, to: Option<Stand>| Cell {
            content: vec![Block::paragraph(vec![text(words)])],
            header,
            align: to,
            ..Default::default()
        };
        let right = Some(Stand::Right);
        Table {
            id: id.into(),
            caption: if said.is_empty() { vec![] } else { vec![text(said)] },
            rows: vec![
                vec![cell("Poem", true, None), cell("Lines", true, right)],
                vec![cell("Iliad", false, None), cell("15 693", false, right)],
                vec![cell("Odyssey", false, None), cell("12 109", false, right)],
            ],
            numbered: Some(true),
            ..Default::default()
        }
    }

    #[test]
    fn tables_and_where_things_stand() {
        use crate::document::fixtures::text;
        use crate::document::{Block, RefForm, Table};
        use crate::formats::{Rules, Stand};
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
                    Block::Equation { align: None, id: "eq-row".into(), tex: "x = 1".into(), numbered: true },
                ],
            });
            blocks.push(para("After."));
        }

        // For LaTeX.
        let tex = out.join("stands.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let t = fs::read_to_string(&tex).unwrap();
        assert!(
            t.contains("Table~1. The poems")
                && t.contains("Table~2. The poems again")
                && t.contains("Table~3. In a row"),
            "{t}"
        );
        assert!(t.contains("See \\hyperref[gk-to-t-poems]{Table~1}."), "{t}");
        assert!(t.contains("\\usepackage{wrapfig}") && t.contains("\\usepackage{longtable,booktabs,array}"));
        assert!(t.contains("\\begin{figure}[H]\n\\raggedright"), "{t}");
        assert!(t.contains("\\needspace{9\\baselineskip}\n\\begin{wrapfigure}{r}{0.400\\linewidth}"), "{t}");
        assert!(t.contains("\\begin{wrapfigure}{l}{0.450\\linewidth}"));
        assert!(t.contains("\\begin{flalign*}"));
        // A table by itself may go over pages; within something it may not.
        assert_eq!(t.matches("\\begin{longtable}").count(), 1, "{t}");
        assert_eq!(t.matches("\\begin{tabular}{@{}").count(), 2, "{t}");
        assert_eq!(t.matches("\\bottomrule").count(), 3);
        assert!(!t.contains("\\endlastfoot\n\\end{tabular}") && !t.contains("endhead\nIliad"), "{t}");
        assert!(t.contains("\\begin{minipage}[b]{0.4800\\linewidth}\\centering"), "{t}");
        assert!(t.contains("\\end{minipage}%\n\\hfill\\begin{minipage}"), "{t}");

        // For word processors.
        let docx = out.join("stands.docx");
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let document = unzip(&docx, "word/document.xml");
        assert!(!document.contains("<!--gk"), "{document}");
        assert!(
            document.contains("<w:pStyle w:val=\"FigureLeft\"")
                && document.contains("<w:pStyle w:val=\"FigureCaptionLeft\"")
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
            content.contains("draw:style-name=\"GkAroundRight\"")
                && content.contains("draw:style-name=\"GkAroundLeft\"")
        );
        assert!(content.contains("text:style-name=\"Figure_20_Left\""));
        assert!(
            content.contains("table:style-name=\"GkCellHead\"") && content.contains("table:style-name=\"GkCellLast\"")
        );
        assert!(
            content.contains("table:style-name=\"GkRow\"") && content.contains("draw:style-name=\"GkFormulaLeft\"")
        );
        assert!(unzip(&odt, "styles.xml").contains("style:name=\"GkAroundRight\""));

        let html = out.join("stands.html");
        export(&s.ctx(), &r, Target::Html, &html, &ExportOptions::default()).unwrap();
        let text = fs::read_to_string(&html).unwrap();
        assert!(text.contains("gk-around") && text.contains("class=\"gk-row\""), "{text}");
        assert!(text.contains(".gk-around"), "the page says how they are set");

        // The format says where things stand when nothing is said of them, and what lines a table has.
        let mut f = with_figures(&s);
        f.format.figures.align = Stand::Right;
        f.format.figures.wrap = true;
        f.format.tables.rules = Rules::Grid;
        f.format.tables.label = "Tab.".into();
        f.format.equations.align = Stand::Left;
        f.document.sections[1].blocks.push(Block::Table(poems("t", "Poems")));
        f.document.sections[1].blocks.push(para(&long));
        let tex = out.join("format.tex");
        export(&s.ctx(), &f, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let t = fs::read_to_string(&tex).unwrap();
        assert!(t.contains("\\begin{wrapfigure}{r}{0.400\\linewidth}"), "{t}");
        assert!(t.contains("\\hline"), "{t}");
        assert!(t.contains("Tab.~1. Poems"), "{t}");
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
            kind: None,
            printed: None,
            depth: 0,
            ..Default::default()
        });

        // LaTeX: each line a paragraph, the speaker in small capitals, the numbers in the margin.
        let tex = out.join("verse.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let l = fs::read_to_string(&tex).unwrap();
        assert!(l.contains("\\textsc{Nurse}"), "{l}");
        assert!(l.contains("{\\par\\leftskip=1cm\\relax"), "the lines stand in as far as a line looks: {l}");
        assert!(l.contains("\\noindent If only the Argo had never flown"), "the 1 given is not printed: {l}");
        assert!(l.contains("\\llap{{\\footnotesize 5}\\hspace{0.25cm}}in the glens"), "{l}");
        assert!(l.contains("\\hspace*{0.6cm}through the dark"), "a step of the layout: {l}");
        assert!(l.contains("\\llap{{\\footnotesize 1094a1}\\hspace{0.25cm}}Nor had"), "{l}");
        assert!(l.contains("\\rlap{\\hspace{0.25cm}\\footnotesize\\itshape ia. trim.}"), "{l}");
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
            let epub = out.join("covered.epub");
            export(&s.ctx(), &with_cover, Target::Epub, &epub, &ExportOptions::default()).unwrap();
            let archive = zip::ZipArchive::new(fs::File::open(&epub).unwrap()).unwrap();
            assert!(
                archive.file_names().any(|n| n.contains("cover")),
                "{:?}",
                archive.file_names().collect::<Vec<_>>()
            );
        }

        // Word: the lines stay lines, and the texts side by side are a table.
        let docx = out.join("verse.docx");
        export(&s.ctx(), &r, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let xml = unzip(&docx, "word/document.xml");
        assert!(xml.contains("If only the Argo had never flown"), "no verse in Word");
        assert!(
            xml.contains("VerseNumber") && xml.contains(">5\u{a0}\u{a0}<"),
            "the numbers stand at the head of their lines: {xml}"
        );
        assert!(xml.contains("<w:pStyle w:val=\"Line\""), "the lines are in the style of a line: {xml}");
        assert!(xml.contains("<w:rStyle w:val=\"SpeakerChar\""), "the speaker in its character style: {xml}");
        let styles = unzip(&docx, "word/styles.xml");
        assert!(styles.contains("w:styleId=\"SpeakerChar\"") && styles.contains("w:styleId=\"Line\""), "{styles}");
        assert!(xml.contains("<w:tbl>"), "no table for the texts side by side");

        // With the numbers at the right, as the layout says: at the end of their lines in Word.
        let mut right = r.clone();
        right.format.verse.side = crate::document::Side::Right;
        export(&s.ctx(), &right, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let xml = unzip(&docx, "word/document.xml");
        assert!(xml.contains(">\u{a0}\u{a0}5<"), "the numbers stand at the end of their lines: {xml}");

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
        assert!(l.contains("\\llap{{\\footnotesize 327a}\\hspace{0.25cm}}I went down"), "{l}");
        export(&s.ctx(), &prose, Target::Docx, &docx, &ExportOptions::default()).unwrap();
        let xml = unzip(&docx, "word/document.xml");
        assert!(xml.contains("VerseNumber") && xml.contains(">328\u{a0}\u{a0}<"), "{xml}");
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
    fn tables_at_the_end() {
        use crate::document::Block;
        let Some(s) = setup() else { return };
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let mut r = request("chicago-author-date");
        r.format.tables.placement = crate::formats::FigurePlacement::AtEnd;
        r.document.sections[1]
            .blocks
            .push(Block::Row { items: vec![Block::Table(poems("a", "One")), Block::Table(poems("b", "Another"))] });
        let tex = out.join("tables-end.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let t = fs::read_to_string(&tex).unwrap();
        let here = at(&t, "Table~1 about here");
        assert!(t.contains("Table~2 about here"), "{t}");
        let heading = at(&t, "{Tables}");
        let table = at(&t, "\\begin{longtable}");
        assert!(here < heading && heading < table, "{t}");
        assert!(!t.contains("\\begin{minipage}"), "what stands at the end stands by itself: {t}");
        assert_eq!(t.matches("\\begin{longtable}").count(), 2, "{t}");
    }

    #[test]
    fn words_that_point() {
        use crate::document::fixtures::text;
        use crate::document::{Block, RefForm, Section};
        let Some(s) = setup() else { return };
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let mut r = with_figures(&s);
        r.format.headings.numbered = true;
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
            kind: None,
            printed: None,
            depth: 0,
            ..Default::default()
        });

        let tex = out.join("points-numbered.tex");
        let e = export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let t = fs::read_to_string(&tex).unwrap();
        assert!(t.contains("See \\hyperref[gk-to-fig-vase]{Figure~2}, and \\hyperref[gk-to-fig-shield]{1}; by"), "{t}");
        assert!(t.contains("by \\hyperref[gk-to-eq-series]{(2)} and \\hyperref[gk-to-eq-sum]{1}; in"), "{t}");
        assert!(
            t.contains("in \\hyperref[gk-to-e1]{1}, that is ``\\hyperref[gk-to-e1]{The word \\emph{mênis}}''"),
            "{t}"
        );
        assert!(t.contains("and here in \\hyperref[gk-to-e2]{1.1}; and \\textbf{{[}?{]}}."), "{t}");
        // What is pointed to has a place, and one.
        for place in ["fig-vase", "fig-shield", "eq-series", "eq-sum", "e1", "e2"] {
            assert_eq!(t.matches(&format!("\\label{{gk-to-{place}}}")).count(), 1, "{place}: {t}");
        }
        assert_eq!(e.warnings.iter().filter(|w| w.contains("refers to something that is not typeset")).count(), 1);

        // The format says what a figure is called where it is pointed to.
        r.format.figures.reference = "fig.".into();
        r.format.headings.numbered = false;
        r.format.equations.before_number = "[".into();
        r.format.equations.after_number = "]".into();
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

    #[test]
    fn figures_at_the_end() {
        let Some(s) = setup() else { return };
        let out = s.work.join("out");
        fs::create_dir_all(&out).unwrap();
        let mut r = with_figures(&s);
        r.format.figures.placement = crate::formats::FigurePlacement::AtEnd;
        r.format.figures.caption_position = crate::formats::CaptionPosition::Above;
        r.format.figures.label = "Fig.".into();
        r.format.figures.separator = ": ".into();
        r.format.figures.label_bold = true;
        let tex = out.join("end.tex");
        export(&s.ctx(), &r, Target::Latex, &tex, &ExportOptions::default()).unwrap();
        let text = fs::read_to_string(&tex).unwrap();
        let place = at(&text, "about here");
        let refs = at(&text, "\\phantomsection\\label{refs}");
        let picture = at(&text, "\\begin{figure}");
        let caption = at(&text, "\\textbf{Fig.~1}: The shield");
        assert!(place < refs && refs < picture && picture < caption, "{text}");
        assert!(caption < caption + at(&text[caption..], "includegraphics") && text.contains("{Figures}"), "{text}");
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
        let html =
            style_written(&s.ctx(), "chicago-author-date", None, &references, Some(&cited), Some("en-GB")).unwrap();
        assert!(html.contains("id=\"gk-sample-1\""), "{html}");
        assert!(html.contains("(Nagy 1979, 45)"), "{html}");
        assert!(!html.contains("id=\"gk-sample-2\""), "{html}");
        let intext = Cited { items: vec![item(None)], mode: CiteMode::Intext };
        let html = style_written(&s.ctx(), "chicago-author-date", None, &references, Some(&intext), None).unwrap();
        assert!(html.contains("Nagy (1979)"), "{html}");

        // In a style with notes, the citation is the note, whole as a first one is.
        let html =
            style_written(&s.ctx(), "chicago-notes-bibliography", None, &references, Some(&cited), None).unwrap();
        assert!(html.contains("class=\"gk-note\""), "{html}");
        assert!(html.contains("Gregory Nagy, <em>The Best of the"), "{html}");
        assert!(html.contains("45."), "{html}");

        // A work that nothing has is said to be lacking, not written as a question mark.
        let gone =
            Cited { items: vec![CiteItem { id: "nowhere".into(), ..Default::default() }], mode: CiteMode::Normal };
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
            items: vec![crate::document::CiteItem {
                id: "r1".into(),
                locator: Some("45".into()),
                ..Default::default()
            }],
            mode: crate::document::CiteMode::Normal,
        };
        let numbers = s.styles.shape("numeric").unwrap();
        let written = style_written(
            &s.ctx(),
            "chicago-notes-bibliography",
            Some(&numbers),
            &sample().references,
            Some(&cited),
            None,
        )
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

    /// The sample with the kinds of passage and of words in it: an epigraph
    /// with its attribution, a kind of the writer's own based on it, a
    /// break, a note to oneself, a passage of code, and words of every kind.
    fn with_kinds(language: &str) -> Request {
        use crate::document::fixtures::text;
        use crate::document::{Block, Section};
        use crate::formats::kinds::{Family, Look};
        use std::collections::BTreeMap;
        let mut r = request("chicago-author-date");
        r.document.language = Some(language.into());
        r.document.kinds = vec![OwnKind {
            id: "k1".into(),
            name: "Letter".into(),
            family: Family::Paragraph,
            based_on: "epigraph".into(),
            look: Look { italic: Some(true), ..Default::default() },
        }];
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
            kind: None,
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

    fn figure_of(picture: &crate::library::FileView, extension: &str) -> Block {
        Block::Figure {
            id: String::new(),
            align: None,
            wrap: None,
            file: picture.hash.clone(),
            extension: extension.into(),
            name: picture.name.clone(),
            caption: Vec::new(),
            alt: String::new(),
            width: 100,
            numbered: Some(true),
        }
    }

    /// A large photograph, with all that `fixtures::photograph` says of itself.
    fn large_photograph() -> Vec<u8> {
        let mut plain = std::io::Cursor::new(Vec::new());
        let picture = crate::library::figures::fixtures::grainy(1800, 1200, |_, _| 255).to_rgb8();
        image::DynamicImage::ImageRgb8(picture)
            .write_with_encoder(image::codecs::jpeg::JpegEncoder::new_with_quality(&mut plain, 95))
            .unwrap();
        crate::library::figures::fixtures::photograph_of(plain.get_ref(), 1)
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
}
