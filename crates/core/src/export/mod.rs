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
pub mod form;
pub mod latex;
pub(crate) mod made;
#[cfg(test)]
mod made_tests;
pub mod math;
pub(crate) mod package;
mod ranged;
#[cfg(test)]
mod tests;
pub mod tools;
pub mod web;
pub mod word;
pub mod writer;

use std::borrow::Cow;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::AtomicBool;

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};

use crate::document::bibliography::{Bibliography, gather};
use crate::document::pandoc::{
    Converter, Extras, Flavour, PageBegins, meta_inlines, meta_list, meta_string, meta_text,
};
use crate::document::{Block, Contributor, Document, Inline, NotePlace, Part, Role, Section};
use crate::error::{Error, IoContext, Result};
use crate::fsutil::write_atomic;
use crate::library::Library;
use crate::pages::adjusting::{Adjusted, Nearer};
use crate::pages::design::Design;
use crate::pages::settings::Said;
use crate::styles::Styles;
use crate::templates::kinds::{Place as PartPlace, one_of, place_of};
use crate::templates::{ContentsItem, GeneratedPart, Output, Template};
use crate::tr;

use form::{Form, There};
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

    /// What the target writes to begin a page (ADR 0057): Word begins a
    /// section, whose first page takes the opener's head and foot, where
    /// those are others than the rest have or the page is one at the right;
    /// LaTeX gives the opener its own style of page.
    fn page_begins(self, f: &Form) -> PageBegins {
        let page = self.page_break().into_iter().collect();
        let other = [&f.header, &f.footer].iter().any(|m| m.opener != m.right);
        match self {
            Target::Docx => PageBegins {
                page: vec![word::page()],
                opener: if other { vec![word::section("nextPage")] } else { Vec::new() },
                right: vec![word::section("oddPage")],
                quiet: vec![word::quiet("nextPage")],
                quiet_right: vec![word::quiet("oddPage")],
                text: f.page.front.map(|_| word::text()).into_iter().collect(),
            },
            // With what keeps the room over a name at the head of its page.
            Target::Latex => {
                let begin = |how: &str| vec![raw("latex", format!("{how}{}", latex::PAGE_HEAD))];
                PageBegins {
                    page: begin("\\clearpage"),
                    opener: begin("\\clearpage\\thispagestyle{opener}"),
                    right: begin("\\cleardoublepage\\thispagestyle{opener}"),
                    quiet: begin("\\clearpage\\thispagestyle{empty}"),
                    quiet_right: begin("\\cleardoublepage\\thispagestyle{empty}"),
                    text: f.page.front.map(|_| latex::text_begins(f)).into_iter().collect(),
                }
            }
            Target::Odt => PageBegins {
                page,
                opener: writer::opener(f),
                right: writer::right(f),
                quiet: writer::quiet(f),
                quiet_right: writer::quiet_right(f),
                text: writer::text(f),
            },
            Target::Markdown | Target::Html | Target::Epub => PageBegins::default(),
        }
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
    /// The design the document holds; the plain one where it holds none. With
    /// it what is said otherwise, for the document, within an element and of
    /// one place alone, as its pages are asked for with (`pages/served.rs`).
    #[serde(default)]
    pub design: Option<Value>,
    #[serde(default)]
    pub changes: Vec<Said>,
    #[serde(default)]
    pub within: BTreeMap<String, Said>,
    #[serde(default)]
    pub adjusted: Vec<Adjusted>,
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

    /// A request of a document in a design, with the plain template and the document output.
    pub fn new(document: Document, style: impl Into<String>, design: Option<Value>, key: impl Into<String>) -> Self {
        Request {
            document,
            style: style.into(),
            style_xml: None,
            design,
            changes: Vec::new(),
            within: BTreeMap::new(),
            adjusted: Vec::new(),
            template: Template::plain(),
            output: document_output(),
            key: key.into(),
        }
    }

    /// The document as it is written, with what is told of each element in
    /// it, and the form it has; and what there is to say of its design.
    /// `pictures` is the folder of those that the design holds, where the file can have them at its head and its foot.
    fn formed(&self, pictures: Option<&Path>) -> (Document, Form, Vec<String>) {
        let mut said = Vec::new();
        let design = self.design.clone().unwrap_or_else(Design::plain_said);
        let (design, left_out) = Design::with(design, &self.changes).unwrap_or_else(|e| {
            said.push(tr!("core-pages-design-unread", message = e.to_string()));
            (Design::plain(), Vec::new())
        });
        said.extend(left_out.iter().map(|path| tr!("core-pages-change-unread", path = path.as_str())));
        let nearer = Nearer { within: self.within.clone(), adjusted: self.adjusted.clone() };
        let mut document = self.document.clone();
        let form = Form::with_pictures(&mut document, &design, &nearer, pictures);
        (document, form, said)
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
///
/// With `drawings_as_pdf`, for LaTeX, a drawing is put there as a PDF of one
/// page, drawn as the pages draw it, under its own name with the ending
/// `pdf`, which the document names it by too (`Document::figure_file_name`):
/// Pandoc would write `\includesvg`, which asks for Inkscape and for leave
/// for LaTeX to start it.
fn place_files(ctx: &Context, request: &Request, into: &Path, name: &str, drawings_as_pdf: bool) -> Placed {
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
        let file = crate::document::Document::figure_file_name(&hash, &extension, drawings_as_pdf);
        let target = to.join(&file);
        let size = |path: &Path| path.metadata().ok().filter(|m| m.is_file()).map(|m| m.len());
        let Some(whole) = size(&source) else { continue };
        let drawn = drawings_as_pdf && extension == "svg";
        // A file is what its name says: one that is there whole need not be put there
        // again. One without its details, and a drawing made a PDF, is made each time.
        let there = !plain && !drawn && size(&target) == Some(whole);
        let put = if there {
            Ok(())
        } else if drawn {
            drawing_as_pdf(&source, &target, plain)
        } else {
            copy_picture(&source, &target, plain)
        };
        match put {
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

/// Writes the drawing at `source` to `target` as a PDF of one page; without what it says of itself, where `plain`.
fn drawing_as_pdf(source: &Path, target: &Path, plain: bool) -> Result<()> {
    let bytes = fs::read(source).context(|| tr!("io-reading", path = source))?;
    write_atomic(target, &crate::pages::pdf::drawing(&bytes, plain)?)
}

fn safe_key(key: &str) -> String {
    let k: String = key.chars().filter(|c| c.is_ascii_alphanumeric() || *c == '-').take(64).collect();
    if k.is_empty() { "document".into() } else { k }
}

/// What the writers of the kinds of file must know of a document beside its form.
#[derive(Debug, Clone, Default)]
pub struct Particulars {
    pub title: String,
    pub language: Option<String>,
    pub editors: Vec<String>,
    pub translators: Vec<String>,
    /// The notes at the foot are those that were set against the rest, which
    /// stand at the end: they are lettered, to be told from the numbered ones.
    pub lettered_footnotes: bool,
    /// The text goes round something in it.
    pub flows: bool,
    pub tables: bool,
    /// Words of it have a ground that is set in it (ADR 0116): LaTeX is given a command for it.
    pub grounds: bool,
    /// The colours behind words, each with a style of its own, where the document is written for Word or Writer.
    pub highlights: std::collections::BTreeSet<String>,
}

fn particulars(doc: &Document, f: &Form) -> Particulars {
    let hung = |hung: &form::Hung| (hung.stand, hung.around);
    let (flows, tables) = doc.flows_and_tables(hung(&f.figures), hung(&f.tables));
    Particulars {
        title: doc.title_plain(),
        language: doc.language.clone(),
        editors: doc.editors().map(|a| a.name.trim().to_owned()).collect(),
        translators: doc.translators().map(|a| a.name.trim().to_owned()).collect(),
        lettered_footnotes: f.notes.at_end && doc.placed_notes().contains(&NotePlace::Foot),
        flows,
        tables,
        grounds: crate::document::grounds::has_grounds(doc),
        // Known when the document has been written for Word or Writer: see `export_until`.
        highlights: Default::default(),
    }
}

/// Whether the notes have to be placed by the filter: the document has them
/// at the end, or single ones have been set to stand there.
fn notes_are_placed(doc: &Document, f: &Form) -> bool {
    f.notes.at_end || !doc.placed_notes().is_empty()
}

fn div(id: &str, blocks: Vec<Value>) -> Value {
    json!({"t": "Div", "c": [[id, [], []], blocks]})
}

fn para_text(text: &str) -> Value {
    let v = meta_text(text);
    json!({"t": "Para", "c": v["c"]})
}

/// What a file says of itself outside its pages (ADR 0055): its title, and
/// who made it, every author with a name, whether a title page names them or not.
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

/// A title page, as it is on the pages (`pages/made.rs`): the title, the
/// subtitle, the authors in one line, the lines of their affiliations, the
/// lines of the editors and the translators, and the date; nothing where
/// there is nothing to say. For Word and Writer each is a paragraph in a style of its own.
fn title_page(target: Target, converter: &Converter, of: made::Details) -> Vec<Value> {
    let language = converter.language;
    let title = converter.inlines(of.title);
    let authors = of.in_role(Role::Author);
    let names = |role: Role| of.in_role(role).iter().map(|c| c.name.trim().to_owned()).collect::<Vec<_>>();
    let line = |words: Option<&str>| {
        words.map(str::trim).filter(|words| !words.is_empty()).map(|words| vec![words.to_owned()]).unwrap_or_default()
    };
    let lines = [
        ("Subtitle", line(of.subtitle)),
        ("Author", line(Some(&joined(&names(Role::Author), language)))),
        ("Affiliation", affiliation_lines(&authors)),
        ("Role", role_lines(&names(Role::Editor), &names(Role::Translator), language)),
        ("Date", line(of.date)),
    ];
    if title.is_empty() && lines.iter().all(|(_, lines)| lines.is_empty()) {
        return Vec::new();
    }
    let paragraphs = |lines: &[String]| lines.iter().map(|l| para_text(l)).collect::<Vec<_>>();
    let mut out = Vec::new();
    match target {
        Target::Docx | Target::Odt => {
            if !title.is_empty() {
                out.push(styled("Title", vec![json!({"t": "Para", "c": title})]));
            }
            for (style, lines) in lines.iter().filter(|(_, lines)| !lines.is_empty()) {
                out.push(styled(style, paragraphs(lines)));
            }
        }
        Target::Latex => out.push(latex::title_page(&title, &lines)),
        // A page of the web and a book for e-readers: blocks with classes, set by the style sheet (`export/web.rs`).
        Target::Html | Target::Epub => {
            let classed = |class: &str, blocks: Vec<Value>| json!({"t": "Div", "c": [["", [class], []], blocks]});
            let mut parts = Vec::new();
            if !title.is_empty() {
                parts.push(classed("gk-title", vec![json!({"t": "Para", "c": title})]));
            }
            for (style, lines) in lines.iter().filter(|(_, lines)| !lines.is_empty()) {
                parts.push(classed(&format!("gk-{}", style.to_lowercase()), paragraphs(lines)));
            }
            out.push(classed("gk-front", parts));
        }
        // Markdown keeps the title as metadata at its head: it has no page to place it on.
        Target::Markdown => {}
    }
    out
}

/// The title by itself, as a half title has it.
fn half_title(converter: &Converter, title: &[Inline]) -> Option<Value> {
    let title = converter.inlines(title);
    (!title.is_empty()).then(|| {
        let mut blocks = vec![json!({"t": "Para", "c": title})];
        if converter.extras.flavour == Flavour::Latex {
            let (open, close) = latex::around("Half Title");
            blocks.insert(0, raw("latex", open));
            blocks.push(raw("latex", close));
        }
        json!({"t": "Div", "c": [["", ["gk-half-title"], [["custom-style", "Half Title"]]], blocks]})
    })
}

/// The keywords in a line, after the word for them, in the style that the design has for it.
fn keywords(converter: &Converter, words: &[String]) -> Vec<Value> {
    let words: Vec<&str> = words.iter().map(|k| k.trim()).filter(|k| !k.is_empty()).collect();
    if words.is_empty() {
        return Vec::new();
    }
    let style = "keywords";
    let sign = converter.extras.form.texts.get(style).map(|text| text.set.sign.trim()).unwrap_or_default();
    let mut inlines = Vec::new();
    if !sign.is_empty() {
        inlines.push(json!({"t": "Strong", "c": meta_text(sign)["c"]}));
        inlines.push(json!({"t": "Space"}));
    }
    let words = words.join(&crate::document::term(converter.language, "document-names-between"));
    inlines.extend(meta_text(&words)["c"].as_array().cloned().unwrap_or_default());
    let there = There { text: Some(style.into()), ..There::default() };
    converter.in_text_style(&there, vec![json!({"t": "Para", "c": inlines})])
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
    /// How the document is set, and what else its writer must know of it.
    form: Arc<Form>,
    particulars: Particulars,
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
/// contents say: a document of a test. A kind item stands for every element
/// of that kind, in tree order; of a kind a document has one of, the first
/// is used and the rest passed over. A part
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

/// A part as sections, handed to the converter: its own text (the sections
/// at level 0) under the element's name at level 1, and its children a level deeper.
fn part_sections(part: &Part) -> Vec<Section> {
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
        heading: Some(part.title.clone()).filter(|title| !title.is_empty()),
        blocks: own,
        element: part.element.clone(),
        kind: Some(part.kind.clone()),
        called: part.called.clone(),
        printed: part.printed,
        depth: 0,
        made: None,
        authors: part.sections.iter().find(|s| s.level == 0).map(|s| s.authors.clone()).unwrap_or_default(),
        bounds,
        there: part.there.clone(),
    };
    let mut out = vec![head];
    out.extend(
        part.sections.iter().filter(|s| s.level > 0).map(|s| Section { level: s.level.saturating_add(1), ..s.clone() }),
    );
    out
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
    let formed = request.formed(ctx.pictures.filter(|_| matches!(target, Target::Docx | Target::Odt)));
    let (mut document, f) = (formed.0, Arc::new(formed.1));
    // What Glaukopis makes deeper down than the parts is numbered, and the bounds of what each is about marked.
    let heres = made::number(&mut document);
    let style = request.style_summary(ctx.styles);
    // Where a citation stands beside punctuation is the style's to say
    // (`document/beside.rs`): after it in a style of notes, before it
    // otherwise. Where the citations are kept as they are, for another
    // program to set, they stand as they were written.
    if !keep_citations {
        let notes = style.as_ref().is_some_and(|s| s.kind == "note");
        crate::document::beside::place_citations(&mut document, notes);
    }
    let doc = &document;
    let not_placed = placed.remark();
    let bibliography = gather(doc, ctx.library);
    let has_citations = !bibliography.keys.is_empty();
    let style_has_bibliography = style.as_ref().map(|s| s.bibliography).unwrap_or(true) || keep_citations;
    // A style the document holds that is no style is said where the document cites.
    let style_fault = if has_citations && !keep_citations { request.style_fault() } else { None };

    let flavour = match target {
        Target::Latex => Flavour::Latex,
        Target::Docx => Flavour::Docx,
        Target::Odt => Flavour::Odt,
        Target::Markdown | Target::Html | Target::Epub => Flavour::Plain,
    };
    let mut converter = Converter {
        keys: &bibliography.keys,
        language: doc.language.as_deref(),
        begins: target.page_begins(&f),
        extras: Extras::new(flavour, f.clone(), placed.name, placed.present),
    };
    let about = particulars(doc, &f);
    converter.extras.flows = about.flows;
    // LaTeX numbers the names itself where their numbers are 1, 1.1, 1.1.1: so whoever goes on with the file has it.
    converter.extras.written_numbers = !(target == Target::Latex && f.plain_numbers);
    converter.extras.targets = converter.targets(doc);
    converter.extras.classes = matches!(target, Target::Html | Target::Epub);

    let mut meta = Map::new();
    if let Some(lang) = doc.language.as_deref().filter(|l| !l.trim().is_empty()) {
        meta.insert("lang".into(), meta_string(lang.trim()));
    }
    meta.insert("gk-notes-title".into(), meta_string(&f.notes.title));
    meta.insert("gk-notes-kind".into(), meta_string(if f.notes.at_end { "endnotes" } else { "footnotes" }));

    let title = converter.inlines(&doc.title);
    let named = |role| doc.in_role(role).map(|c| c.name.trim().to_owned()).collect::<Vec<_>>();
    let keywords_said: Vec<&str> = doc.keywords.iter().map(|k| k.trim()).filter(|k| !k.is_empty()).collect();
    let latex = target == Target::Latex;
    let words = |id: &str| crate::document::term(doc.language.as_deref(), id);

    let mut blocks: Vec<Value> = Vec::new();
    let (mut toc, mut lof, mut lot) = (false, false, false);
    // Those that are written out here, as Pandoc makes none of the kind where they are to stand.
    let mut whole_lists: Vec<&str> = Vec::new();
    let mut bibliography_placed = false;
    let wants_bibliography = has_citations && style_has_bibliography && !keep_citations;
    // What is made deeper down, written in the places of its sections.
    let mut made_said: Vec<String> = Vec::new();
    {
        let making = made::Making {
            target,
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
    // A name over what is made where no element says one.
    let usual_name = |blocks: &mut Vec<Value>, id: &str, name: &str| {
        if !name.trim().is_empty() {
            blocks.push(json!({"t": "Header", "c": [1, [id, ["unnumbered"], []], meta_text(name.trim())["c"]]}));
        }
    };
    // What stands over a list: the name of the element that places it,
    // nothing where it has none; where no element places it, the words it has had.
    let headed = |by: Option<&Part>, usual: &str| -> String {
        match by {
            Some(part) => crate::document::plain(&part.title).trim().to_owned(),
            None => usual.trim().to_owned(),
        }
    };
    // That is a heading of the document's own, in the style of its element and in no contents: whether it
    // was written so.
    let over_list = |by: Option<&Part>, named: &str, blocks: &mut Vec<Value>| -> bool {
        if target == Target::Markdown {
            return false;
        }
        match by {
            Some(part) => {
                let name = Section { blocks: Vec::new(), ..part_sections(part).swap_remove(0) };
                converter.named(&name, true, blocks);
            }
            None => {
                usual_name(blocks, "", named);
                // Elsewhere than in Word and Writer it is in the contents where nothing else is said.
                let told = !matches!(target, Target::Docx | Target::Odt) && !named.is_empty();
                if let Some(classes) = blocks.last_mut().filter(|_| told).and_then(|h| h["c"][1][1].as_array_mut()) {
                    classes.push("unlisted".into());
                }
            }
        }
        true
    };
    let of_tree = doc.order.is_some();
    for item in order(&request.template, doc) {
        // The element that places what the core makes, for its own text after it.
        let placing = match &item {
            Item::Made(_, by) => *by,
            _ => None,
        };
        if let Some(part) = placing {
            converter.begin(&part.there, &mut blocks);
        }
        let begun = blocks.len();
        match item {
            Item::Made(GeneratedPart::HalfTitle, _) => blocks.extend(half_title(&converter, &doc.title)),
            // The title page where the order puts it, and nowhere where it puts none:
            // Pandoc is given no title to set a block of its own from (ADR 0055).
            Item::Made(GeneratedPart::TitlePage, _) => {
                blocks.extend(title_page(target, &converter, made::Details::of(None, doc)));
            }
            Item::Made(GeneratedPart::Keywords, _) => blocks.extend(keywords(&converter, &doc.keywords)),
            // The lists, where the order places them (ADR 0055): LaTeX is given
            // its commands there; Pandoc makes them for Word, Writer and the web at
            // the head, whatever the order says, whence they are moved to
            // the mark left here (`after::placed_lists`).
            Item::Made(GeneratedPart::Contents, by) => {
                let named = headed(by, &words("document-contents"));
                // One that lists what no program makes of the names alone is written out as it stands on the pages.
                if let Some(listed) = by.and_then(|part| part.there.listed.as_ref()) {
                    over_list(by, &named, &mut blocks);
                    blocks.extend(made::written_contents(listed, target, &converter));
                } else if latex {
                    over_list(by, &named, &mut blocks);
                    blocks.push(raw("latex", "\\tableofcontents"));
                } else if target == Target::Epub {
                    over_list(by, &named, &mut blocks);
                    blocks.push(made::whole_list("toc"));
                    whole_lists.push("toc");
                } else {
                    toc = true;
                    if !over_list(by, &named, &mut blocks) {
                        meta.insert("toc-title".into(), meta_text(&named));
                    }
                    blocks.extend(list_mark(target, "toc"));
                }
            }
            Item::Made(GeneratedPart::ListOfFigures, by) => {
                let named = headed(by, &f.figures.gathered_title);
                if latex {
                    over_list(by, &named, &mut blocks);
                    blocks.push(raw("latex", "\\listoffigures"));
                } else if matches!(target, Target::Html | Target::Epub) {
                    over_list(by, &named, &mut blocks);
                    blocks.push(made::whole_list("lof"));
                    whole_lists.push("lof");
                } else {
                    lof = true;
                    over_list(by, &named, &mut blocks);
                    blocks.extend(list_mark(target, "lof"));
                }
            }
            Item::Made(GeneratedPart::ListOfTables, by) => {
                let named = headed(by, &f.tables.gathered_title);
                if latex {
                    over_list(by, &named, &mut blocks);
                    blocks.push(raw("latex", "\\listoftables"));
                } else if matches!(target, Target::Html | Target::Epub) {
                    over_list(by, &named, &mut blocks);
                    blocks.push(made::whole_list("lot"));
                    whole_lists.push("lot");
                } else {
                    lot = true;
                    over_list(by, &named, &mut blocks);
                    blocks.extend(list_mark(target, "lot"));
                }
            }
            Item::Body(sections) => sections.iter().for_each(|section| converter.section(section, &mut blocks)),
            // The notes are placed by the filter (`resources/pandoc/notes.lua`),
            // before the bibliography or at the end: the item has no place of its own.
            // The text has its runs (`Item::Body`): as a part the core makes it is not in the order.
            Item::Made(GeneratedPart::Notes | GeneratedPart::Body, _) => {}
            Item::Made(GeneratedPart::Bibliography, by) => {
                if wants_bibliography {
                    match by {
                        Some(part) => {
                            let name = Section { blocks: Vec::new(), ..part_sections(part).swap_remove(0) };
                            converter.named(&name, false, &mut blocks);
                            // Who reads the file finds it by this name, where nothing points to it by another.
                            if let Some(id) = blocks.last_mut().filter(|b| b["t"] == "Header" && b["c"][1][0] == "") {
                                id["c"][1][0] = "bibliography".into();
                            }
                        }
                        None => usual_name(&mut blocks, "bibliography", &f.bibliography.title),
                    }
                    blocks.push(div("refs", vec![]));
                }
                bibliography_placed = true;
            }
            // An abstract has a place of its own at the head of Markdown.
            Item::Part(p) if p.kind == "abstract" && target == Target::Markdown => {
                let mut said = Vec::new();
                converter.blocks(&p.blocks(), &mut said);
                if said.is_empty() {
                    continue;
                }
                let name = crate::document::plain(&p.title);
                meta.insert("abstract".into(), json!({"t": "MetaBlocks", "c": said}));
                meta.insert("abstract-title".into(), meta_text(name.trim()));
            }
            Item::Part(p) => part_sections(p).iter().for_each(|section| converter.section(section, &mut blocks)),
        }
        // The text an element that places what the core makes has of its own, after what is made, and what stands under it.
        if let Some(part) = placing {
            let made = matches!(GeneratedPart::of_kind(&part.kind), Some(GeneratedPart::Body | GeneratedPart::Notes));
            for (n, section) in part_sections(part).into_iter().enumerate() {
                match n {
                    0 if !made => {
                        let mut own = Vec::new();
                        converter.blocks(&section.blocks, &mut own);
                        blocks.extend(converter.in_text_style(&section.there, own));
                    }
                    _ => converter.section(&section, &mut blocks),
                }
            }
            if part.there.begins.is_some() && blocks.len() == begun {
                converter.blank(&mut blocks);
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
            usual_name(&mut blocks, "bibliography", &f.bibliography.title);
            blocks.push(div("refs", vec![]));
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
            meta.insert("title".into(), meta_inlines(title.clone()));
        }
        if let Some(s) = doc.subtitle.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            meta.insert("subtitle".into(), meta_text(s));
        }
        // The e-book's are its properties, in its package, printed nowhere: every author with a
        // name, and the date the document has. Markdown's stand at its head
        // as its title block, as the page shows them.
        let names: Vec<String> = if target == Target::Epub { properties(doc).creators } else { named(Role::Author) };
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
            for (key, list) in [("editor", named(Role::Editor)), ("translator", named(Role::Translator))] {
                if !list.is_empty() {
                    meta.insert(key.into(), meta_list(list.iter().map(|n| meta_text(n)).collect()));
                }
            }
        }
        if let Some(d) = doc.date.as_deref().map(str::trim).filter(|d| !d.is_empty()) {
            meta.insert("date".into(), meta_text(d));
        }
    }
    // The editors and the translators of a file of Word or Writer, in its
    // properties: Pandoc writes what it is given and does
    // not know of as properties of the file's own, custom properties in
    // Word and user-defined ones in Writer, and sets nothing of it on a page.
    if matches!(target, Target::Docx | Target::Odt) {
        for (key, list) in [("editor", &about.editors), ("translator", &about.translators)] {
            if !list.is_empty() {
                meta.insert(key.into(), meta_text(&list.join("; ")));
            }
        }
    }
    if !keywords_said.is_empty() {
        meta.insert("keywords".into(), meta_list(keywords_said.iter().map(|k| meta_text(k)).collect()));
    }
    identifier_meta(&mut meta, doc, target);

    crate::document::pandoc::settle_pages(&mut blocks, flavour);
    whole_lists.iter().for_each(|of| made::write_whole_list(&mut blocks, of, f.contents_depth));
    if target == Target::Epub && blocks.first().is_some_and(|first| first["t"] != "Header") && !title.is_empty() {
        // Pandoc gives what stands before the first name the title of the book for one, and shows it: here it is
        // not shown, and is in the list of the reader's own all the same.
        let unseen = [web::UNSEEN, "unnumbered"];
        blocks.insert(0, json!({"t": "Header", "c": [1, ["gk-front", unseen, []], title]}));
    }
    let mut json = json!({ "pandoc-api-version": ctx.tools.pandoc_api, "meta": meta, "blocks": blocks });
    let blocks = json["blocks"].as_array_mut().expect("a document has blocks");

    // The figures, where the design has them at the end.
    let held = converter.extras.held();
    if !held.is_empty() {
        if let Some(b) = target.page_break() {
            blocks.push(b);
        }
        if !f.figures.gathered_title.trim().is_empty() {
            blocks.push(json!({
                "t": "Header",
                "c": [1, ["figures", ["unnumbered"], []], meta_text(f.figures.gathered_title.trim())["c"]],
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
        if !f.tables.gathered_title.trim().is_empty() {
            blocks.push(json!({
                "t": "Header",
                "c": [1, ["tables", ["unnumbered"], []], meta_text(f.tables.gathered_title.trim())["c"]],
            }));
        }
        blocks.extend(held);
    }
    let remarks: Vec<String> = formed
        .2
        .into_iter()
        .chain(not_placed)
        .chain(style_fault)
        .chain(made_said)
        .chain(converter.extras.absent().into_iter().map(|name| tr!("core-export-picture-missing", name = name)))
        .chain(match converter.extras.astray() {
            0 => None,
            n => Some(tr!("core-export-astray", count = n)),
        })
        .collect();

    let highlights = converter.extras.highlights.take();
    drop(converter);
    Ok(Prepared {
        json,
        form: f,
        particulars: Particulars { highlights, ..about },
        heres,
        bibliography,
        has_citations,
        remarks,
        toc,
        lof,
        lot,
    })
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
    if notes_are_placed(&request.document, &prepared.form) {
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
    // The lists, where Pandoc makes them. Those of figures and tables came with Pandoc 3.1.11.
    if prepared.toc {
        args.push("--toc".into());
        args.push(format!("--toc-depth={}", prepared.form.contents_depth));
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
fn files_beside(ctx: &Context, request: &Request, target: Target, path: &Path, name: &str, exported: &mut Exported) {
    let Some(parent) = path.parent() else { return };
    let placed = place_files(ctx, request, parent, name, target == Target::Latex);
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
    let pandoc = ctx.tools.pandoc()?;
    let keep_citations = target == Target::Latex && options.biblatex || target == Target::Markdown;
    let files = files_name(target, Some(path));
    let placed = place_files(ctx, request, &dir, &files, target == Target::Latex);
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

    let (f, p) = (&*prepared.form, &prepared.particulars);
    match target {
        Target::Docx | Target::Odt => {
            let name = if target == Target::Docx { "reference.docx" } else { "reference.odt" };
            let default = tools::run(&pandoc.path, "Pandoc", ["--print-default-data-file", name], None, None)?.stdout;
            let pattern = match target {
                Target::Docx => word::pattern(&default, f, p)?,
                _ => writer::pattern(&default, f, p)?,
            };
            let pattern_path = dir.join(name);
            write_atomic(&pattern_path, &pattern)?;
            args.push("--reference-doc".into());
            args.push(pattern_path.display().to_string());
        }
        Target::Latex => {
            let settings = latex::settings(f, p, &prepared.json["blocks"].to_string());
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
                args.push(format!("biblio-title={{{}}}", latex::escape(&f.bibliography.title)));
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
            // With a style sheet of its own the page is set as that says, and not as Pandoc would set one.
            let css = dir.join("page.css");
            write_atomic(&css, web::page_styles(f).as_bytes())?;
            args.push("--css".into());
            args.push(css.display().to_string());
        }
        Target::Epub => {
            // A reader sets the text; the book says of the parts what the
            // design says, and begins each chapter on a page of its own.
            let css = dir.join("book.css");
            write_atomic(&css, web::book_styles(f).as_bytes())?;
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
        Target::Docx => word::finished(&bytes, f, &properties(&request.document), p)?,
        Target::Odt => writer::finished(&bytes, f, &properties(&request.document))?,
        // The contents where the template places them.
        Target::Html => after::html_lists(&String::from_utf8_lossy(&bytes)).into_bytes(),
        _ => bytes,
    };
    write_atomic(path, &bytes)?;
    if matches!(target, Target::Latex | Target::Markdown) {
        files_beside(ctx, request, target, path, &files, &mut exported);
    }
    Ok(exported)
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

    let converter =
        Converter { keys: &bibliography.keys, language, begins: Default::default(), extras: Default::default() };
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
