//! Templates: what a document of a kind consists of.
//!
//! A template says which parts a document has and in what order, which
//! kinds of elements and of passages it puts in hand, which design and
//! reference style it brings, what it requires, and which files it produces.
//! It is a delta on the template it is based on, as kinds of passage are.
//! They come with the application, in `resources/templates/`; and the writer's
//! own, saved of a document, are in `types/` of the data folder, each whole.

pub mod file;

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::changes::{self, Area};
use crate::document::kinds::{Point, ordinary_kind};
use crate::error::{Error, IoContext, Result};
use crate::tr;
use glaukopis_pages::{Design, TEXT, laid_over};

pub use glaukopis_document::parts as kinds;
pub use glaukopis_document::parts::{GeneratedPart, Place};

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Group {
    #[default]
    Plain,
    Article,
    Book,
    Fiction,
    Stage,
    Poetry,
    Other,
    Journal,
    Publisher,
    StyleGuide,
    /// Made by the writer, when they could be: none is listed, and a document
    /// may still hold one, as it was when it was chosen.
    Own,
}

impl Group {
    /// A document of its types is sent in by it: to a journal, a publisher, or one who asks for the pages of a style guide.
    fn is_sent(self) -> bool {
        matches!(self, Group::Journal | Group::Publisher | Group::StyleGuide)
    }
}

/// One item of the order of a document: a generated part, or every element
/// of a kind.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum ContentsItem {
    Part { part: GeneratedPart },
    Kind { kind: String },
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Requirements {
    pub words: Option<u32>,
    /// Whether the words of the notes are counted in the limit of words.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub with_notes: bool,
    pub abstract_words: Option<u32>,
    pub keywords: Option<u32>,
    /// The authors are not to be named: for review.
    pub anonymous: bool,
    /// What the limit counts, and anything else to know: "notes included".
    pub note: String,
}

/// A file a document can be made into, as the template names it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum OutputTarget {
    Pdf,
    Docx,
    Odt,
    Latex,
    Markdown,
    Html,
    Epub,
}

impl OutputTarget {
    pub const ALL: [OutputTarget; 7] = [
        OutputTarget::Pdf,
        OutputTarget::Docx,
        OutputTarget::Odt,
        OutputTarget::Latex,
        OutputTarget::Markdown,
        OutputTarget::Html,
        OutputTarget::Epub,
    ];
}

/// The files a template names, as it was written. One a document holds from
/// before may name a text for Typst, of which none is made any more: it is
/// read, and that one is passed over.
fn targets_there_are<'de, D: serde::Deserializer<'de>>(read: D) -> std::result::Result<Vec<OutputTarget>, D::Error> {
    let named = Vec::<Value>::deserialize(read)?;
    let there_are = named.into_iter().filter(|target| target != "typst");
    there_are.map(|target| serde_json::from_value(target).map_err(serde::de::Error::custom)).collect()
}

/// A file the template makes: the document itself, or a cover, which is a
/// later piece and keeps this shape.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Output {
    pub id: String,
    /// Nothing for the document itself, which is named by the interface.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    #[serde(deserialize_with = "targets_there_are")]
    pub targets: Vec<OutputTarget>,
    /// The places it prints: nothing for front, body and back.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub places: Option<Vec<Place>>,
}

impl Output {
    /// The id of the output that is the document itself.
    pub const DOCUMENT: &str = "document";

    /// The document itself, in every target.
    pub fn document() -> Self {
        Output { id: Output::DOCUMENT.into(), targets: OutputTarget::ALL.to_vec(), ..Default::default() }
    }
}

/// Where a template has from what it asks: the requirements of a journal, a
/// publisher or a style guide.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Source {
    /// Whose requirements these are, and in which document.
    pub name: String,
    pub url: String,
    /// The day the requirements were read: 2026-09-27.
    pub checked: String,
    /// high, medium or low: how sure the values are.
    pub confidence: String,
    /// What the source leaves open, and what was chosen for it here.
    pub notes: String,
}

/// One of the few choices a type names for itself, which make sense for it
/// and are offered where it is chosen: *Page*, *Chapters begin*. Each option is
/// a piece of design, laid over the type's own when it is taken, in the form of
/// what a type says otherwise than its base. What it and its options are called
/// the writer says (`name`), of one that they made or named; else it is words
/// of the interface, `type-choice-<id>` and `type-choice-<id>-<option>`. Which
/// option a document has is the one whose design it has whole, and none where
/// it has none.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Choice {
    pub id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    pub options: Vec<ChoiceOption>,
}

/// An option of a choice: what is laid over the design where it is taken.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ChoiceOption {
    pub id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    pub design: Value,
    /// What the design does not have where it is taken, by the paths of that: a box, say, which another option has.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub without: Vec<String>,
}

impl ChoiceOption {
    /// The design it makes of another.
    fn laid(&self, under: &Value) -> Value {
        let mut with = laid_over(under, &self.design);
        for path in &self.without {
            let mut names = path.split('/').map(name_of).collect::<Vec<_>>();
            let last = names.pop().unwrap_or_default();
            let over = names.iter().try_fold(&mut with, |at, name| at.get_mut(name));
            if let Some(Value::Object(there)) = over {
                there.remove(&last);
            }
        }
        with
    }

    /// Whether a design has all of it.
    fn is_in(&self, design: &Value) -> bool {
        let there = |path: &String| path.split('/').map(name_of).try_fold(design, |at, name| at.get(name));
        holds(design, &self.design) && self.without.iter().all(|path| there(path).is_none_or(Value::is_null))
    }
}

/// A name in a path of a design, as it is.
fn name_of(step: &str) -> String {
    step.replace("~1", "/").replace("~0", "~")
}

/// A template whole: what a built-in one leaves to its base is filled in on
/// reading.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Template {
    pub id: String,
    pub name: String,
    pub group: Group,
    pub description: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub source: Option<Source>,
    /// What it was made from.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub based_on: Option<String>,
    /// The reference style, by its id.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub style: Option<String>,
    /// What it calls some parts that the program makes, `bibliography` and
    /// `notes`: the name of the part, and the words.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub called: BTreeMap<String, String>,
    /// How its text looks and its pages are made, otherwise than its base has
    /// it, name by name, in the form of a `Design` (`crates/pages/src/read/design.rs`): the
    /// plain design is under all. Nothing where it has nothing otherwise.
    /// Never filled in from its base: [`Templates::design_of`] lays them
    /// together.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub design: Option<serde_json::Value>,
    /// The elements that the boxes of its design show, each by an id that the design names it by: a document that is given the
    /// type is given them, among those that stand in its boxes. With those of the types whose designs lie under its own.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub elements: Vec<ElementOfType>,
    /// The order of the document.
    pub contents: Vec<ContentsItem>,
    /// The kinds of elements it puts in hand, by catalogue id.
    pub kinds: Vec<String>,
    /// The kinds that stand in its menu of paragraphs, by id. What each kind that it brings is, its design says.
    pub passage_kinds: Vec<String>,
    /// The kinds of paragraph Ctrl+Alt with a digit gives, by the digit, "1"
    /// to "9"; Ctrl+Alt+0 is text, said here or not.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub kind_keys: BTreeMap<String, String>,
    pub requirements: Requirements,
    pub outputs: Vec<Output>,
    /// The few choices it names for itself, offered where it is chosen.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub choices: Vec<Choice>,
    /// The files of the fonts it carries, by their hashes among the library's
    /// files: those of a type of one's own that its design is set in and that
    /// do not come with Glaukopis. Its images are in the elements that it brings.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub fonts: Vec<String>,
    /// The writer's own kinds of paragraph and of words that the document it
    /// was saved of had, which a document that is given it is given too where
    /// it has none of the same id: those of a type of one's own.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub own_kinds: Vec<KindOfOwn>,
}

/// An element that a document type brings with it, for a box of its design.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ElementOfType {
    /// The boxes of the design name it so.
    pub id: String,
    /// What it is called in the document: words, or `@` and one of the words of documents, in the language of that.
    pub name: String,
    /// What is written in it, with fields; nothing where that is the writer's to write.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub blocks: Vec<crate::document::Block>,
    /// What stands under it, each as an element of its own, whose `id` says nothing.
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub under: Vec<ElementOfType>,
}

impl ElementOfType {
    /// The number of the page.
    fn page_number() -> ElementOfType {
        use crate::document::{Block, Inline, Says};
        let blocks = vec![Block::of_kind("text", vec![Inline::field(Says::Page)])];
        ElementOfType { id: "page-number".into(), name: "@page-number".into(), blocks, under: Vec::new() }
    }
}

/// What a document has for its boxes that was given a type that comes with the program: the elements that this brings.
#[cfg(test)]
pub(crate) fn brought(id: &str) -> Vec<crate::document::Section> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let one = |of: ElementOfType| crate::document::Section {
        depth: 1,
        element: Some(of.id),
        blocks: of.blocks,
        ..Default::default()
    };
    Templates::new(&root).get(id).unwrap().elements.into_iter().map(one).collect()
}

/// A kind of paragraph or of words of the writer's own, as a type carries it:
/// as the project has it (`OwnKind` in `src/lib/api/documents.ts`), with how
/// it looks in the window, which the core does not read. What the document says
/// of it, as whether it is printed, is in the design of the type (`kinds/<id>`).
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct KindOfOwn {
    pub id: String,
    pub name: String,
    pub family: crate::document::kinds::Family,
    /// The id of the kind it is based on: one that the type brings, one of what every text has, or another of the writer's own.
    pub based_on: String,
    pub look: serde_json::Map<String, Value>,
}

/// The kinds that a type brings, with how they look, so that a document of another type can be given one of them: as much
/// of its design as says that. A type of the writer's own has kinds beside its design, which says how they look.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct KindsOfType {
    pub id: String,
    /// `kinds` and `ordinary`, the `styles` of the kinds and those that these are based on, and the `colours` and the
    /// `fonts` that a look can name.
    pub design: Value,
    pub own_kinds: Vec<KindOfOwn>,
}

/// Whether a style is that of a kind or is named from it, as that of a point so deep, of one that is ticked, of a sign or of
/// what stands after something: as `isStyleOf` has it in the window.
fn is_style_of(style: &str, kind: &str) -> bool {
    let Some(rest) = style.strip_prefix(kind) else { return false };
    let deep = rest.strip_prefix('-').map(|rest| rest.trim_start_matches(|c: char| c.is_ascii_digit()));
    let deep = deep.filter(|after| rest.len() > after.len() + 1);
    let rest = rest.strip_prefix("-done").or(deep).unwrap_or(rest);
    rest.is_empty() || rest == "-sign" || rest.strip_prefix("-after-").is_some_and(|of| !of.is_empty())
}

/// The id of the root template.
pub const PLAIN: &str = "plain";

/// The id of the type whose pages are those of everything that is sent in.
pub const MANUSCRIPT: &str = "manuscript";

/// The kind Ctrl+Alt+0 gives in every template.
pub const KEY_ZERO: &str = "text";

/// The fields of a file that are its own: every other is inherited from
/// the template it is based on.
const OWN_FIELDS: [&str; 9] =
    ["id", "name", "group", "description", "source", "basedOn", "design", "fonts", "ownKinds"];

impl Template {
    /// The root template: the text and its notes; no kinds of elements, and of
    /// paragraphs the ordinary one alone; no requirements; the document output
    /// with every target. The same as `resources/templates/plain.json`, for
    /// where the file is not there, but for its design.
    pub fn plain() -> Self {
        use GeneratedPart::{Body, Notes};
        Template {
            id: PLAIN.into(),
            name: "Plain document".into(),
            group: Group::Plain,
            // The text and where the notes go: it suggests no part.
            contents: [Body, Notes].into_iter().map(|part| ContentsItem::Part { part }).collect(),
            passage_kinds: vec![ordinary_kind().into()],
            // The points of lists, which every text has, after text, which is 0.
            kind_keys: [("3", Point::Sign), ("4", Point::Number)]
                .into_iter()
                .map(|(digit, point)| (digit.to_owned(), point.kind().to_owned()))
                .collect(),
            outputs: vec![Output::document()],
            style: Some("harvard-cite-them-right".into()),
            // The number of the page, for which the design that lies under all others has a box.
            elements: vec![ElementOfType::page_number()],
            ..Default::default()
        }
    }

    /// The output with an id; nothing where the template has none such.
    pub fn output(&self, id: &str) -> Option<&Output> {
        self.outputs.iter().find(|o| o.id == id)
    }

    /// Puts values that make no sense back within bounds, so that a template
    /// made by hand cannot break the making of a document.
    pub fn sanitise(&mut self) {
        let id_ok = |id: &String| !id.trim().is_empty() && id.len() <= 80;
        self.name = self.name.split_whitespace().collect::<Vec<_>>().join(" ");
        self.design = self.design.take().filter(Value::is_object);
        self.contents.retain(|item| match item {
            ContentsItem::Part { .. } => true,
            ContentsItem::Kind { kind } => id_ok(kind),
        });
        self.contents.truncate(60);
        for list in [&mut self.kinds, &mut self.passage_kinds] {
            list.retain(id_ok);
            list.dedup();
            list.truncate(40);
        }
        // A digit each, and 0 only for text.
        self.kind_keys.retain(|digit, kind| {
            let one = digit.len() == 1 && digit.as_bytes()[0].is_ascii_digit();
            one && id_ok(kind) && (digit != "0" || kind == KEY_ZERO)
        });
        let r = &mut self.requirements;
        for n in [&mut r.words, &mut r.abstract_words, &mut r.keywords] {
            if n.is_some_and(|v| v == 0 || v > 10_000_000) {
                *n = None;
            }
        }
        if r.note.chars().count() > 2000 {
            r.note = r.note.chars().take(2000).collect();
        }
        self.outputs.retain(|o| id_ok(&o.id));
        self.outputs.truncate(10);
        for o in &mut self.outputs {
            o.targets.dedup();
            if o.name.as_deref().is_some_and(|n| n.trim().is_empty()) {
                o.name = None;
            }
        }
        if self.output(Output::DOCUMENT).is_none() {
            self.outputs.insert(0, Output::document());
        }
        self.choices.retain(|c| id_ok(&c.id) && !c.options.is_empty());
        self.choices.truncate(60);
        for c in &mut self.choices {
            c.options.retain(|o| id_ok(&o.id) && o.design.is_object());
            c.options.truncate(60);
        }
        self.choices.retain(|c| !c.options.is_empty());
        let hash = |h: &String| h.len() == 64 && h.chars().all(|c| c.is_ascii_hexdigit());
        self.fonts.retain(hash);
        self.fonts.sort();
        self.fonts.dedup();
        let mut seen = std::collections::BTreeSet::new();
        // All of them, however many: the design says things of each, and the texts of the document are of them.
        self.own_kinds.retain(|k| !k.id.trim().is_empty() && !k.name.trim().is_empty() && seen.insert(k.id.clone()));
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TemplateSummary {
    pub id: String,
    pub name: String,
    pub group: Group,
    pub description: String,
    pub confidence: String,
    pub checked: String,
    /// What it was made from: the template it is based on, for offering the
    /// templates of journals, publishers and style guides by what they are
    /// made for.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub based_on: Option<String>,
    /// What it brings, for a list to say of each: its pages, as its design
    /// has them; its parts in their order; and what it requires.
    pub pages: Pages,
    pub contents: Vec<ContentsItem>,
    pub requirements: Requirements,
}

/// What a list says of the pages of a type: the paper (a4, letter, a5, b5,
/// legal, or custom) with its width and height in millimetres, the font and
/// its size in points, the line spacing, and the reference style.
#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Pages {
    pub paper: String,
    pub width: f64,
    pub height: f64,
    pub font: String,
    pub size: f64,
    pub line_spacing: f64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub style: Option<String>,
}

/// The papers that have a name, in millimetres.
const PAPERS: [(&str, f64, f64); 5] = [
    ("a4", 210.0, 297.0),
    ("a5", 148.0, 210.0),
    ("b5", 176.0, 250.0),
    ("letter", 215.9, 279.4),
    ("legal", 215.9, 355.6),
];
const MM_PER_PT: f64 = 25.4 / 72.0;

impl Pages {
    /// Those of a design: the pages its running text stands on.
    pub(crate) fn of_design(design: &Design) -> Self {
        let page = design.page(TEXT, false);
        let look = design.look(&design.paragraph(TEXT, 0, &[]));
        // As near as a size that was said in whole points comes to one in millimetres.
        let mm = |points: f64| (points * MM_PER_PT * 2.0).round() / 2.0;
        let (width, height) = (mm(page.width), mm(page.height));
        let near = |(_, w, h): &&(&str, f64, f64)| (w - width).abs() < 0.6 && (h - height).abs() < 0.6;
        Pages {
            paper: PAPERS.iter().find(near).map_or("custom", |paper| paper.0).into(),
            width,
            height,
            font: look.font.family,
            size: look.size,
            // As a word processor tells it: in parts of what a font asks for, some 1.15 of its size.
            line_spacing: (look.line_spacing / (look.size * 1.15) * 10.0).round() / 10.0,
            style: None,
        }
    }
}

/// Whether a design holds all that a piece of one says, name by name: a null
/// is held where the name is not there or is null; numbers are the same where
/// they are near.
fn holds(whole: &Value, part: &Value) -> bool {
    match (whole, part) {
        (Value::Object(whole), Value::Object(part)) => part.iter().all(|(name, said)| match whole.get(name) {
            Some(there) => holds(there, said),
            None => said.is_null(),
        }),
        (Value::Number(a), Value::Number(b)) => a.as_f64().zip(b.as_f64()).is_some_and(|(a, b)| (a - b).abs() < 1e-6),
        _ => whole == part,
    }
}

/// How many things a piece of design says, each at the end of its names.
fn said(value: &Value) -> usize {
    match value {
        Value::Object(names) => names.values().map(said).sum(),
        _ => 1,
    }
}

/// The document types: those that come with the application, a file to each
/// in one folder; and the writer's own, in another, where there is one.
pub struct Templates {
    folder: PathBuf,
    own: Option<PathBuf>,
}

/// The id a file gives what it holds when that does not say: its name
/// without `.json`.
fn stem(path: &Path) -> String {
    path.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default()
}

/// An id is a name of a file in one directory: letters, digits, `-` and
/// `_`, not beginning with `-`, so that nothing reaches outside it.
fn id_is_good(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 80
        && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
        && !id.starts_with('-')
}

/// Where a type stands in a list, before its name.
fn rank(group: Group) -> u8 {
    match group {
        Group::Own => 0,
        Group::Plain => 1,
        Group::Article => 2,
        Group::Book => 3,
        Group::Fiction => 4,
        Group::Stage => 5,
        Group::Poetry => 6,
        Group::Other => 7,
        Group::Journal => 8,
        Group::Publisher => 9,
        Group::StyleGuide => 10,
    }
}

impl Templates {
    pub fn new(resources: &Path) -> Self {
        Templates { folder: resources.join("templates"), own: None }
    }

    /// The same, with the writer's own types in a folder of their own: `types/`
    /// of the data folder (`DataDir::types`).
    pub fn with_own(self, own: &Path) -> Self {
        Templates { own: Some(own.to_owned()), ..self }
    }

    /// The folder of the writer's own types, where there is one.
    pub fn own_folder(&self) -> Option<&Path> {
        self.own.as_deref()
    }

    /// Where the type of an id is: among those that come with the application,
    /// and else among the writer's own. An id that is both is the application's.
    fn path(&self, id: &str) -> PathBuf {
        let there = self.folder.join(format!("{id}.json"));
        match &self.own {
            Some(own) if !there.is_file() => own.join(format!("{id}.json")),
            _ => there,
        }
    }

    /// Every type there is, whole, in the order of their groups and then of
    /// their names: the writer's own first. A file that cannot be read is left
    /// out and said in the log.
    pub fn all(&self) -> Vec<Template> {
        let mut all = Vec::new();
        let folders = std::iter::once(&self.folder).chain(self.own.as_ref());
        for entry in folders.flat_map(fs::read_dir).flatten().flatten() {
            let path = entry.path();
            if path.extension().is_none_or(|e| e != "json") || !id_is_good(&stem(&path)) {
                continue;
            }
            match self.read_whole(&path, 0) {
                Ok(t) => all.push(t),
                Err(e) => tracing::warn!(%e, path = %path.display(), "a template could not be read"),
            }
        }
        all.sort_by(|a, b| rank(a.group).cmp(&rank(b.group)).then(a.name.to_lowercase().cmp(&b.name.to_lowercase())));
        all
    }

    /// A type, whole: what its file does not say is as the template it is
    /// based on has it, down to the root.
    fn read_whole(&self, path: &Path, depth: u8) -> Result<Template> {
        let text = fs::read_to_string(path).context(|| tr!("io-reading", path = path))?;
        let bad = |e: serde_json::Error| Error::Parse { path: path.to_owned(), message: e.to_string() };
        let mut value: Value = serde_json::from_str(&text).map_err(bad)?;
        // One of the writer's own is kept whole, and has nothing of what it was made from.
        let based_on = value.get("basedOn").and_then(Value::as_str).map(str::to_owned).filter(|_| !self.is_own(path));
        if let Some(base) = based_on.filter(|b| *b != stem(path)) {
            let base = if depth < 8 { self.base(&base, depth + 1) } else { None };
            let mut base = base.unwrap_or_else(Template::plain);
            // It has the pages of the manuscript ([`Templates::designed`]), and what there is to choose is of the pages.
            let group = value.get("group").and_then(|group| Group::deserialize(group).ok()).unwrap_or_default();
            if group.is_sent() && !base.group.is_sent() {
                base.choices =
                    self.base(MANUSCRIPT, depth + 1).map(|manuscript| manuscript.choices).unwrap_or_default();
            }
            let base = serde_json::to_value(base)?;
            if let (Some(own), Some(from)) = (value.as_object_mut(), base.as_object()) {
                for (key, v) in from {
                    if !OWN_FIELDS.contains(&key.as_str()) && !own.contains_key(key) {
                        own.insert(key.clone(), v.clone());
                    }
                }
            }
        }
        let mut template: Template = serde_json::from_value(value).map_err(bad)?;
        if template.id.is_empty() || self.is_own(path) {
            template.id = stem(path);
        }
        if self.is_own(path) {
            template.group = Group::Own;
        }
        template.sanitise();
        Ok(template)
    }

    /// Whether a file is one of the writer's own types.
    fn is_own(&self, path: &Path) -> bool {
        self.own.as_deref().is_some_and(|own| path.parent() == Some(own))
    }

    /// An id for a type of the writer's own that no other type has, made of
    /// its name: `own-` and its letters, with a number after where that is taken.
    pub fn free_id(&self, name: &str) -> String {
        let mut stem = String::new();
        for c in name.chars().flat_map(char::to_lowercase) {
            if c.is_ascii_alphanumeric() {
                stem.push(c);
            } else if !stem.ends_with('-') {
                stem.push('-');
            }
        }
        let stem: String = stem.trim_matches('-').chars().take(60).collect();
        let stem = if stem.is_empty() { "own".to_owned() } else { format!("own-{stem}") };
        let taken = |id: &str| self.folder.join(format!("{id}.json")).is_file() || self.path(id).is_file();
        (1..).map(|n| if n == 1 { stem.clone() } else { format!("{stem}-{n}") }).find(|id| !taken(id)).unwrap()
    }

    /// Saves a type of the writer's own, whole, as it is given: under its id
    /// where that is one of their own, else under a new one made of its name;
    /// and returns it as a list has it. Nothing is filled in from a base when
    /// it is read again but what it does not say.
    pub fn save_own(&self, template: Template) -> Result<TemplateSummary> {
        let template = self.as_own(template)?;
        let ours = self.own_file(&template.id).is_some_and(|path| path.is_file());
        self.write_own(template, ours)
    }

    /// The folder of the writer's own types, or what is said where there is none.
    fn own_or_said(&self) -> Result<&Path> {
        self.own.as_deref().ok_or_else(|| Error::invalid(tr!("core-types-no-folder")))
    }

    /// Where a type of the writer's own of an id is, or would be.
    fn own_file(&self, id: &str) -> Option<PathBuf> {
        let own = self.own.as_deref()?;
        id_is_good(id).then(|| own.join(format!("{id}.json")))
    }

    /// A type as one of the writer's own is written: of their own group,
    /// from no source, within bounds, and with a name.
    fn as_own(&self, mut template: Template) -> Result<Template> {
        template.group = Group::Own;
        template.source = None;
        template.sanitise();
        if template.name.is_empty() {
            return Err(Error::invalid(tr!("core-types-no-name")));
        }
        Ok(template)
    }

    /// Writes a type of the writer's own, as [`Templates::as_own`] made it:
    /// under its id where `keep_id`, else under a new one made of its name.
    /// The windows are told.
    fn write_own(&self, mut template: Template, keep_id: bool) -> Result<TemplateSummary> {
        let own = self.own_or_said()?;
        if !keep_id || !id_is_good(&template.id) {
            template.id = self.free_id(&template.name);
        }
        fs::create_dir_all(own).context(|| tr!("io-creating", path = own))?;
        let path = own.join(format!("{}.json", template.id));
        let text = serde_json::to_string_pretty(&template)?;
        crate::fsutil::write_atomic(&path, text.as_bytes())?;
        changes::changed(Area::Types);
        let whole = self.read_whole(&path, 0)?;
        Ok(self.summary(whole))
    }

    /// Takes a type of the writer's own away; one that comes with the
    /// application, or none of that id, is left as it is.
    pub fn delete_own(&self, id: &str) -> Result<()> {
        let Some(path) = self.own_file(id) else { return Ok(()) };
        match fs::remove_file(&path) {
            Ok(()) => {
                changes::changed(Area::Types);
                Ok(())
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
            Err(e) => Err(e).context(|| tr!("io-removing", path = &path)),
        }
    }

    /// What a type is based on, whole; nothing where it cannot be read.
    fn base(&self, id: &str, depth: u8) -> Option<Template> {
        let path = self.path(id);
        if !id_is_good(id) || !path.is_file() {
            return None;
        }
        self.read_whole(&path, depth)
            .inspect_err(|e| tracing::warn!(%e, path = %path.display(), "a template could not be read"))
            .ok()
    }

    /// The template with an id, whole.
    pub fn get(&self, id: &str) -> Result<Template> {
        let mut t = self.read(id)?;
        if t.group != Group::Own {
            t.elements = self.elements_of(&t);
        }
        Ok(t)
    }

    /// The elements that the boxes of a type show: its own, and those of the types whose designs lie under its own, where
    /// it has none of the same id. The number of the page is among what every design is laid over.
    fn elements_of(&self, t: &Template) -> Vec<ElementOfType> {
        let mut out: Vec<ElementOfType> = Vec::new();
        let plain = self.read(PLAIN).into_iter();
        for one in self.designed(t.clone()).into_iter().chain(plain).flat_map(|t| t.elements) {
            if out.iter().all(|there| there.id != one.id) {
                out.push(one);
            }
        }
        out
    }

    /// The same as its file has it, with no elements but its own.
    fn read(&self, id: &str) -> Result<Template> {
        if !id_is_good(id) {
            return Err(Error::invalid(tr!("core-export-template-bad-id", id = id)));
        }
        let path = self.path(id);
        if path.is_file() {
            return self.read_whole(&path, 0);
        }
        if id == PLAIN {
            let mut t = Template::plain();
            t.sanitise();
            return Ok(t);
        }
        Err(Error::not_found(tr!("core-export-the-template", id = id)))
    }

    /// The template with an id, or the plain one when it is not there.
    pub fn get_or_default(&self, id: &str) -> Template {
        self.get(id).or_else(|_| self.get(PLAIN)).unwrap_or_else(|_| {
            let mut t = Template::plain();
            t.sanitise();
            t
        })
    }

    /// A type and those it is based on, down to the plain document. A base that
    /// cannot be found is the plain document.
    fn chain(&self, first: Template) -> Result<Vec<Template>> {
        let mut chain = Vec::new();
        let mut at = Some(first);
        for _ in 0..16 {
            let Some(t) = at.take() else { break };
            let base = (t.id != PLAIN).then(|| t.based_on.clone().filter(|b| *b != t.id).unwrap_or(PLAIN.into()));
            chain.push(t);
            at = match base {
                Some(b) => Some(self.read(&b).or_else(|_| self.read(PLAIN))?),
                None => None,
            };
        }
        if at.is_some() {
            // A chain that goes round: the plain document under it.
            chain.push(self.read(PLAIN)?);
        }
        Ok(chain)
    }

    /// The design of a type, whole: the plain one, with what every type down
    /// to it says otherwise laid over it, and what it says of the document
    /// that is seen on its pages. What cannot be read is passed over.
    pub fn design_of(&self, id: &str) -> Value {
        let mut design = Design::plain_said();
        let Ok(first) = self.get(id) else { return design };
        // One of the writer's own holds its design whole, as the document it
        // was saved of had it, the notes among it: nothing is
        // under it but the plain design.
        if first.group == Group::Own
            && let Some(whole) = &first.design
        {
            let with = laid_over(&design, whole);
            match Design::deserialize(&with) {
                Ok(_) => return with,
                Err(e) => tracing::warn!(%e, id, "the design of a type of one's own could not be read"),
            }
            return design;
        }
        let mut own = serde_json::Map::new();
        if let Some(notes) = first.called.get("notes") {
            own.insert("notes".into(), serde_json::json!({"title": notes}));
        }
        // Which kinds of paragraph it puts in hand, and their keys, are the design's in a document, where they can be said otherwise.
        if !first.kind_keys.is_empty() {
            own.insert("keys".into(), serde_json::json!(first.kind_keys));
        }
        if !first.passage_kinds.is_empty() {
            let in_menu = first.passage_kinds.iter().map(|kind| (kind.clone(), serde_json::json!({"menu": true})));
            own.insert("kinds".into(), Value::Object(in_menu.collect()));
        }
        let kept = self.kept_of_base(&first);
        let mut designed = self.designed(first);
        let of_itself = designed.iter().position(|t| !t.group.is_sent()).unwrap_or(designed.len());
        kept.into_iter().for_each(|kept| designed.insert(of_itself, kept));
        let designs = designed.into_iter().rev().filter_map(|t| Some((t.id, t.design?)));
        for (id, said) in designs.chain((!own.is_empty()).then(|| (id.to_owned(), own.into()))) {
            let with = laid_over(&design, &said);
            match Design::deserialize(&with) {
                Ok(_) => design = with,
                Err(e) => tracing::warn!(%e, id, "the design of a template could not be read"),
            }
        }
        design
    }

    /// The design of a type with options of its choices taken, by the ids of
    /// the choices: each laid over it in the order the type names its choices.
    /// What names no choice or option of the type is passed over.
    pub fn design_with(&self, id: &str, chosen: &BTreeMap<String, String>) -> Value {
        let mut design = self.design_of(id);
        let Ok(t) = self.get(id) else { return design };
        for choice in &t.choices {
            let option = chosen.get(&choice.id).and_then(|o| choice.options.iter().find(|x| &x.id == o));
            if let Some(option) = option {
                let with = option.laid(&design);
                match Design::deserialize(&with) {
                    Ok(_) => design = with,
                    Err(e) => tracing::warn!(%e, id, choice = choice.id, "an option of a type could not be read"),
                }
            }
        }
        design
    }

    /// Which option of each of the type's choices a design has: of those
    /// whose design it holds whole, the one that says the most, and the first
    /// of those that say as much. A choice of which it has none is not named.
    pub fn chosen_in(&self, id: &str, design: &Value) -> BTreeMap<String, String> {
        let Ok(t) = self.get(id) else { return BTreeMap::new() };
        let has = |choice: &Choice| {
            let held = choice.options.iter().filter(|o| o.is_in(design));
            // `max_by_key` takes the last of equals: the first is wanted.
            held.rev().max_by_key(|o| said(&o.design) + o.without.len()).map(|o| o.id.clone())
        };
        t.choices.iter().filter_map(|choice| Some((choice.id.clone(), has(choice)?))).collect()
    }

    /// A type and those it is based on that say how its pages are made, the
    /// nearest first. One that a document is sent in by, a journal's or a
    /// publisher's, has its parts from the type it is based on, and not its
    /// pages: those who ask for a manuscript do not ask for the pages they
    /// make of it, and it has those of the general manuscript. What the plain
    /// document says is its own alone: it is a blank page, with nothing on it
    /// that the writer did not put there, and every other type is something.
    fn designed(&self, first: Template) -> Vec<Template> {
        let to_be_sent = first.group.is_sent();
        let mut chain = self.chain(first).unwrap_or_default();
        let plain = chain.first().is_some_and(|t| t.id == PLAIN);
        if to_be_sent {
            let own = chain.iter().position(|t| !t.group.is_sent()).unwrap_or(chain.len());
            chain.truncate(own);
            chain.extend(self.read(MANUSCRIPT).and_then(|manuscript| self.chain(manuscript)).unwrap_or_default());
        }
        let of_it = |t: &Template| plain || t.id != PLAIN;
        chain.into_iter().filter(|t| t.design.is_some() && of_it(t)).collect()
    }

    /// What a type that something is sent in by has of the design of the type it is based on, with the pages of the
    /// manuscript ([`Templates::designed`]): what captions begin with, and that the names of those who wrote an
    /// element stand by its name. They are of what is written, and not of the pages. The manuscript has levels of its
    /// own: a chapter is of its first, or of its second where there are parts, so that all of them have the names;
    /// and it numbers none, so that what is counted by chapter is counted through the whole.
    fn kept_of_base(&self, first: &Template) -> Option<Template> {
        if !first.group.is_sent() {
            return None;
        }
        let mut base = self.chain(first.clone()).ok()?.into_iter().find(|t| !t.group.is_sent())?;
        let of = self.design_of(&base.id);
        let mut captions = of["captions"].clone();
        for text in captions.as_object_mut()?.values_mut().filter_map(|said| said.get_mut("text")) {
            *text = text.as_str().unwrap_or_default().replace("{number-chapter||.}", "").into();
        }
        let mut kept = serde_json::json!({"captions": captions});
        if let Some(authors) = of["parts"].as_object().and_then(|parts| parts.values().find_map(|p| p.get("authors"))) {
            let levels = self.design_of(MANUSCRIPT)["levels"].clone();
            for level in levels.as_array().into_iter().flatten().filter_map(Value::as_str) {
                kept["parts"][level] = serde_json::json!({"authors": authors});
            }
        }
        base.design = Some(kept);
        Some(base)
    }

    /// What a list says of the pages of a type, as its design has them.
    fn pages_of(&self, t: &Template) -> Pages {
        let design = Design::deserialize(&self.design_of(&t.id)).unwrap_or_else(|_| Design::plain());
        Pages { style: t.style.clone(), ..Pages::of_design(&design) }
    }

    /// The kinds of every type there is, in the order of the list.
    pub fn kinds(&self) -> Vec<KindsOfType> {
        self.all().into_iter().map(|t| self.kinds_of(t)).collect()
    }

    fn kinds_of(&self, t: Template) -> KindsOfType {
        let whole = self.design_of(&t.id);
        let mut design = serde_json::Map::new();
        for name in ["kinds", "ordinary", "colours", "fonts"] {
            design.extend(whole.get(name).map(|said| (name.to_owned(), said.clone())));
        }
        let said = whole["kinds"].as_object().into_iter().flatten().filter(|(_, kind)| kind["name"].is_string());
        // How the ordinary text looks is how the document does, whatever it has of kinds.
        let kinds: Vec<&str> =
            said.map(|(id, _)| id).chain(t.own_kinds.iter().map(|kind| &kind.id)).map(String::as_str).collect();
        let is_of_kinds = |style: &&String| kinds.iter().any(|kind| *kind != TEXT && is_style_of(style, kind));
        let mut styles = serde_json::Map::new();
        if let Some(all) = whole["styles"].as_object() {
            let mut queue: Vec<&str> = all.keys().filter(is_of_kinds).map(String::as_str).collect();
            while let Some(name) = queue.pop() {
                let Some(style) = all.get(name).filter(|_| name != TEXT && !styles.contains_key(name)) else {
                    continue;
                };
                styles.insert(name.to_owned(), style.clone());
                queue.extend(style["based"].as_str());
            }
        }
        design.insert("styles".into(), styles.into());
        KindsOfType { id: t.id, design: design.into(), own_kinds: t.own_kinds }
    }

    pub fn list(&self) -> Vec<TemplateSummary> {
        self.all().into_iter().map(|t| self.summary(t)).collect()
    }

    /// What a list says of a type.
    fn summary(&self, t: Template) -> TemplateSummary {
        TemplateSummary {
            pages: self.pages_of(&t),
            id: t.id,
            name: t.name,
            group: t.group,
            description: t.description,
            confidence: t.source.as_ref().map(|s| s.confidence.clone()).unwrap_or_default(),
            checked: t.source.as_ref().map(|s| s.checked.clone()).unwrap_or_default(),
            based_on: t.based_on,
            contents: t.contents,
            requirements: t.requirements,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use glaukopis_pages::Carries;

    /// One that a document held when its type still named it.
    #[test]
    fn a_template_that_names_a_text_for_typst_is_read_without_it() {
        let read = |targets: &str| {
            let json = format!(r#"{{"id":"x","name":"X","outputs":[{{"id":"document","targets":{targets}}}]}}"#);
            serde_json::from_str::<Template>(&json)
        };
        let t = read(r#"["pdf","latex","typst","epub"]"#).unwrap();
        assert_eq!(t.outputs[0].targets, [OutputTarget::Pdf, OutputTarget::Latex, OutputTarget::Epub]);
        assert!(read(r#"["pdf","tpyst"]"#).is_err(), "what was never a kind of file is an error as before");
    }

    /// A type of the writer's own from when a type could say from how many words or lines a quotation stands by itself.
    #[test]
    fn a_template_that_says_when_a_quotation_is_long_is_read_without_it() {
        let json = r#"{"id":"x","name":"X","requirements":{"words":8000,"quoteWords":40,"quoteLines":4,"note":"All"}}"#;
        let t: Template = serde_json::from_str(json).unwrap();
        assert_eq!(t.requirements, Requirements { words: Some(8000), note: "All".into(), ..Requirements::default() });
    }

    #[test]
    fn a_template_read_and_written() {
        let json = r#"{"id":"x","name":"X","group":"journal","layout":"manuscript",
            "contents":[{"part":"title-page"},{"kind":"abstract"},{"part":"body"}],
            "requirements":{"words":8000,"anonymous":true},
            "outputs":[{"id":"document","targets":["pdf","docx"]},{"id":"cover","name":"Cover","targets":["pdf"],"layout":"cover-a5","places":["cover"]}]}"#;
        let t: Template = serde_json::from_str(json).unwrap();
        assert_eq!(t.group, Group::Journal);
        assert_eq!(t.contents[1], ContentsItem::Kind { kind: "abstract".into() });
        assert_eq!(t.contents[2], ContentsItem::Part { part: GeneratedPart::Body });
        assert_eq!(t.requirements.words, Some(8000));
        assert!(t.requirements.anonymous);
        assert_eq!(t.outputs[0].targets, [OutputTarget::Pdf, OutputTarget::Docx]);
        assert_eq!(t.outputs[1].places, Some(vec![Place::Cover]));
        let back: Value = serde_json::to_value(&t).unwrap();
        assert_eq!(back["contents"][1], serde_json::json!({"kind": "abstract"}));
        assert_eq!(back["outputs"][0]["targets"][1], "docx");
        assert!(back.get("source").is_none() && back["outputs"][0].get("name").is_none());
        assert_eq!(back["passageKinds"], serde_json::json!([]));
        assert!(back.get("kindKeys").is_none(), "no keys, nothing said of them");
        // Nothing said is the plain template's shape, less its contents.
        let mut bare: Template = serde_json::from_str(r#"{"id":"y","name":"Y"}"#).unwrap();
        assert!(bare.contents.is_empty());
        bare.sanitise();
        assert_eq!(bare.outputs, vec![Output::document()], "the document is always made");
    }

    /// Of each type what a document of another needs to be given a kind of it: what the kind is, its look with what that is
    /// based on, and what the look names.
    #[test]
    fn the_kinds_of_every_type_are_told_with_their_looks_and_nothing_else_of_it() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let templates = Templates::new(&resources).with_own(tmp.path());
        let design = laid_over(
            &templates.design_of("play"),
            &serde_json::json!({"styles": {"k1": {"based": "k2", "colour": "@mine"}, "k2": {"italic": true}}, "colours": {"mine": "#aa0000"}}),
        );
        let k1 = KindOfOwn { id: "k1".into(), name: "Chorus".into(), ..Default::default() };
        let own = Template {
            name: "Ode".into(),
            design: Some(design),
            own_kinds: vec![k1],
            ..templates.get("play").unwrap()
        };
        let own = templates.save_own(own).unwrap().id;
        let all = templates.kinds();
        assert_eq!(all.len(), templates.list().len());
        let styles = |id: &str| -> Vec<String> {
            let of = all.iter().find(|of| of.id == id).unwrap();
            of.design["styles"].as_object().unwrap().keys().cloned().collect()
        };
        assert!(styles("plain").is_empty(), "the ordinary text looks as the document does");
        assert_eq!(styles("play"), ["direction", "line", "line-after-speaker", "speaker"]);
        assert_eq!(styles(&own), ["direction", "k1", "k2", "line", "line-after-speaker", "speaker"]);
        let own = all.iter().find(|of| of.id == own).unwrap();
        assert_eq!((own.own_kinds[0].name.as_str(), &own.design["colours"]["mine"]), ("Chorus", &"#aa0000".into()));
        assert_eq!((&own.design["ordinary"], own.design["kinds"]["line"]["name"].is_string()), (&"text".into(), true));
        assert!(own.design.get("pages").is_none());
    }

    #[test]
    fn a_style_of_a_kind_is_told_from_another_by_what_comes_after_its_name() {
        for of in ["line", "line-2", "line-done", "line-sign", "line-3-sign", "line-after-speaker", "line-done-after-x"]
        {
            assert!(is_style_of(of, "line"), "{of}");
        }
        for none in ["lines", "line-margin", "line-", "line-after-", "aline", "line-2x"] {
            assert!(!is_style_of(none, "line"), "{none}");
        }
    }

    #[test]
    fn the_keys_of_the_kinds_are_digits_other_than_zero() {
        let mut t: Template = serde_json::from_str(
            r#"{"id":"x","name":"X","kindKeys":{"1":"speaker","2":"line","0":"quote","12":"scene","x":"code","3":""}}"#,
        )
        .unwrap();
        t.sanitise();
        assert_eq!(t.kind_keys.len(), 2, "{:?}", t.kind_keys);
        assert_eq!(serde_json::to_value(&t).unwrap()["kindKeys"], serde_json::json!({"1": "speaker", "2": "line"}));
    }

    #[test]
    fn the_design_of_a_type_is_what_each_down_to_it_says_otherwise() {
        let tmp = tempfile::tempdir().unwrap();
        fs::create_dir_all(tmp.path().join("templates")).unwrap();
        let write = |id: &str, said: Value| {
            fs::write(tmp.path().join(format!("templates/{id}.json")), said.to_string()).unwrap();
        };
        let novel = serde_json::json!({
            "levels": ["part", "chapter"],
            "styles": {"text": {"size": 11}},
            "pages": {"text": {"width": 354.33, "height": 552.76, "boxes": {
                "head": {"carries": {"element": "title"}, "same": true, "top": -20},
            }}},
        });
        write("plain", serde_json::json!({"id": "plain", "name": "Plain"}));
        write("novel", serde_json::json!({"id": "novel", "name": "Novel", "basedOn": "plain", "design": novel}));
        let letters = serde_json::json!({
            "levels": ["letter"],
            "pages": {"text": {"height": 595, "boxes": {"number": null, "head": {"carries": "name"}}}},
        });
        write(
            "letters",
            serde_json::json!({"id": "letters", "name": "Letters", "basedOn": "novel", "design": letters}),
        );
        write(
            "broken",
            serde_json::json!({"id": "broken", "name": "B", "basedOn": "letters", "design": {"styles": 3}}),
        );
        write("a", serde_json::json!({"id": "a", "name": "A", "basedOn": "b"}));
        write("b", serde_json::json!({"id": "b", "name": "B", "basedOn": "a"}));
        let templates = Templates::new(tmp.path());
        let of = |id: &str| Design::deserialize(&templates.design_of(id)).unwrap();
        let (plain, novel, letters) = (Design::plain(), of("novel"), of("letters"));
        assert_eq!(
            (&novel.styles["figure"], novel.styles["text"]["size"].as_f64()),
            (&plain.styles["figure"], Some(11.0))
        );
        assert_eq!(novel.styles["text"]["font"], plain.styles["text"]["font"]);
        assert_eq!(novel.page("text", false).boxes.len(), 3, "the text, its number as it was, and what stands over it");
        let boxes = letters.page("text", false).boxes;
        assert_eq!((letters.levels.len(), boxes.len()), (1, 2), "{boxes:?}");
        assert_eq!((&boxes["head"].carries, boxes["head"].top), (&Carries::Name, Some(-20.0)));
        assert_eq!((letters.page("text", false).width, letters.styles["text"]["size"].as_f64()), (354.33, Some(11.0)));
        assert_eq!(of("broken"), letters, "what cannot be read is as if it were not said");
        // What is sent to a journal has nothing of the pages of what it is based on.
        let journal = |more: Value| {
            let mut all = serde_json::json!({"name": "J", "group": "journal"});
            all.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
            all
        };
        let manuscript = serde_json::json!({"styles": {"text": {"indentFirst": 36}}});
        write(
            "manuscript",
            serde_json::json!({"id": "manuscript", "name": "M", "basedOn": "plain", "design": manuscript}),
        );
        let lines = serde_json::json!({"numberings": {"lines": {"numbers": "page-lines"}}});
        write("sent", journal(serde_json::json!({"basedOn": "novel", "design": lines})));
        let own = serde_json::json!({"basedOn": "novel", "design": {"styles": {"text": {"lineSpacing": 28}}}});
        write("sent-so", journal(own));
        let text = of("sent-so").styles["text"].clone();
        assert_eq!((&text["size"], text["lineSpacing"].as_f64()), (&plain.styles["text"]["size"], Some(28.0)));
        // It has those of the general manuscript, and its lines are numbered where it says so.
        let sent = of("sent");
        assert_eq!((text["indentFirst"].as_f64(), &sent.styles), (Some(36.0), &of("manuscript").styles));
        assert!(sent.numberings().len() == 1 && of("manuscript").numberings().is_empty());
        for id in ["plain", "a", "gone", "../x"] {
            let mut design = templates.design_of(id);
            // Of a chain that goes round the kinds in the menu and their keys are those of the plain document, which no pages read.
            for of_the_window in ["keys", "kinds"] {
                design.as_object_mut().unwrap().remove(of_the_window);
            }
            assert_eq!(design, Design::plain_said(), "{id}");
        }
        // A list tells of the pages by the design, where there is one.
        let listed = templates.list();
        let pages = |id: &str| &listed.iter().find(|t| t.id == id).unwrap().pages;
        let (p, l) = (pages("novel"), pages("letters"));
        assert_eq!((p.paper.as_str(), p.width, p.height), ("custom", 125.0, 195.0));
        assert_eq!((p.size, p.line_spacing, l.height), (11.0, 1.1, 210.0));
        assert_eq!(pages("plain").size, 10.5, "that of the plain design");
        // Every type there is has one that can be read.
        let there = Templates::new(&Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources"));
        for t in there.all() {
            let said = t.design.clone().unwrap_or_else(|| serde_json::json!({}));
            let whole = laid_over(&Design::plain_said(), &said);
            assert!(Design::deserialize(&whole).is_ok(), "{}: {:?}", t.id, Design::deserialize(&whole));
        }
    }

    /// The tests of the pages know no types: they have the designs of those that come with the application laid together
    /// as `crates/pages/src/tried/types.json` says (`types_tests.rs` there). That file is held to what a document is given of
    /// its type, and written anew with `GLAUKOPIS_TYPES_ANEW=1`.
    #[test]
    fn the_tests_of_the_pages_lay_the_types_together_as_they_are() {
        let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let templates = Templates::new(&resources);
        let file = |id: &str| -> Value {
            serde_json::from_slice(&fs::read(resources.join(format!("templates/{id}.json"))).unwrap()).unwrap()
        };
        let mut laid = BTreeMap::new();
        for t in templates.all() {
            let mut designs: Vec<String> = templates.designed(t.clone()).into_iter().map(|t| t.id).collect();
            designs.reverse();
            let under = designs.iter().fold(Design::plain_said(), |d, id| laid_over(&d, &file(id)["design"]));
            let mut whole = templates.design_of(&t.id);
            // Which kinds of paragraph stand in the menu, and their keys, are beside the design in the file of a type, and
            // are the window's to read.
            whole.as_object_mut().unwrap().remove("keys");
            let kinds = whole["kinds"].as_object_mut().unwrap();
            for said in kinds.values_mut() {
                said.as_object_mut().unwrap().remove("menu");
            }
            kinds.retain(|_, said| *said != serde_json::json!({}));
            let besides: serde_json::Map<String, Value> = ["notes", "captions", "parts"]
                .into_iter()
                .filter(|name| under[*name] != whole[*name])
                .map(|name| (name.to_owned(), whole[name].clone()))
                .collect();
            let besides = (!besides.is_empty()).then_some(Value::Object(besides));
            assert_eq!(besides.iter().fold(under, |d, said| laid_over(&d, said)), whole, "{}", t.id);
            // The nearest whose design it has that names choices has them.
            let choices = designs.iter().rev().find(|id| file(id)["choices"].is_array()).cloned();
            let as_there = choices.as_ref().map_or(Value::Null, |id| file(id)["choices"].clone());
            let offered: Vec<Choice> = serde_json::from_value(as_there).unwrap_or_default();
            assert_eq!(offered, t.choices, "{}", t.id);
            let of = serde_json::json!({"designs": designs, "besides": besides, "choices": choices, "style": t.style});
            laid.insert(t.id, of);
        }
        let now = serde_json::to_value(&laid).unwrap();
        let kept = Path::new(env!("CARGO_MANIFEST_DIR")).join("../pages/src/tried/types.json");
        if std::env::var_os("GLAUKOPIS_TYPES_ANEW").is_some_and(|anew| anew == "1") {
            return fs::write(&kept, serde_json::to_string_pretty(&now).unwrap() + "\n").unwrap();
        }
        let kept: Value = serde_json::from_slice(&fs::read(&kept).unwrap()).unwrap();
        assert!(kept == now, "a type stands on others than it did: see over this test");
    }

    /// Its pages are the manuscript's, but what captions begin with and that the names of its authors stand under that
    /// of a chapter are said by the article, the paper or the book.
    #[test]
    fn what_is_sent_in_has_the_captions_and_the_authors_of_the_type_it_is_based_on() {
        let there = Templates::new(&Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources"));
        let begins = |id: &str, of: &str| there.design_of(id)["captions"][of]["text"].clone();
        for of in ["figure", "table", "equation"] {
            assert_eq!(begins("classical-quarterly", of), begins("article", of));
            assert_eq!(begins("apa-7-student", of), begins("paper", of));
        }
        // The manuscript numbers no chapters.
        assert_eq!(begins("brill-books", "figure"), "@figure {count}\u{2002}");
        assert_eq!(begins("brill-books", "equation"), "({count})");
        for t in there.all().into_iter().filter(|t| t.group.is_sent()) {
            let (of, its) = (there.chain(t.clone()).unwrap(), there.design_of(&t.id));
            let base = there.design_of(&of.iter().find(|t| !t.group.is_sent()).unwrap().id);
            for of in ["figure", "table", "equation"] {
                let said = its["captions"][of]["text"].as_str().unwrap_or_default();
                assert!(!said.is_empty() && !said.contains("{number"), "{}: {said}", t.id);
            }
            let authors = |of: &Value| {
                let parts = of["parts"].as_object().unwrap().values();
                parts.filter_map(|part| part["authors"].as_str().map(str::to_owned)).next()
            };
            assert_eq!(authors(&its), authors(&base), "{}", t.id);
        }
    }

    #[test]
    fn a_built_in_delta_is_read_whole() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = tmp.path().join("resources");
        fs::create_dir_all(resources.join("templates")).unwrap();
        fs::write(resources.join("templates/plain.json"), serde_json::to_string(&Template::plain()).unwrap()).unwrap();
        fs::write(
            resources.join("templates/article.json"),
            r#"{"id":"article","name":"Article","group":"article","basedOn":"plain",
                "contents":[{"part":"title-page"},{"kind":"abstract"},{"part":"body"},{"part":"bibliography"}],
                "kinds":["abstract"],"requirements":{"abstractWords":250}}"#,
        )
        .unwrap();
        fs::write(
            resources.join("templates/journal.json"),
            r#"{"id":"journal","name":"A Journal","group":"journal","basedOn":"article","design":{"styles":{"text":{"size":13}}},
                "source":{"name":"The journal","url":"https://example.org","checked":"2026-10-11","confidence":"high","notes":""},
                "requirements":{"words":8000}}"#,
        )
        .unwrap();
        fs::write(resources.join("templates/lost.json"), r#"{"id":"lost","name":"Lost","basedOn":"gone"}"#).unwrap();
        fs::write(resources.join("templates/broken.json"), "{").unwrap();
        let templates = Templates::new(&resources);

        let journal = templates.get("journal").unwrap();
        assert_eq!(
            journal.design,
            Some(serde_json::json!({"styles": {"text": {"size": 13}}})),
            "its own design, not filled in"
        );
        assert_eq!(journal.contents.len(), 4, "the contents of the article");
        assert_eq!(journal.kinds, vec!["abstract"]);
        assert_eq!(journal.requirements.words, Some(8000), "its own");
        assert_eq!(
            journal.requirements.abstract_words, None,
            "requirements are one field: the article's are not merged in"
        );
        assert_eq!(journal.outputs, vec![Output::document()], "the plain template's, through the article");
        assert_eq!(journal.kind_keys, Template::plain().kind_keys, "the keys of the kinds are inherited too");
        assert_eq!(journal.based_on.as_deref(), Some("article"), "what it was made from is its own");
        assert_eq!(journal.source.as_ref().map(|s| s.confidence.as_str()), Some("high"));
        assert!(templates.get("article").unwrap().source.is_none(), "the source is not inherited");
        // A base that is not there is the plain template.
        assert_eq!(templates.get("lost").unwrap().contents, Template::plain().contents);

        // By group, then by name: one that names no group is plain.
        let list = templates.list();
        assert_eq!(list.iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["lost", "plain", "article", "journal"]);
        assert_eq!(list[3].confidence, "high");
        // One that is not there is the plain template, also where no file says what that is.
        assert!(templates.get("gone").is_err() && templates.get("../templates/plain").is_err());
        assert_eq!(templates.get_or_default("gone").id, "plain");
        assert_eq!(Templates::new(&tmp.path().join("nowhere")).get_or_default("gone").id, "plain");
    }

    /// A type of the writer's own is kept whole in a folder of its own, listed
    /// first, read as it was saved, and never one that comes with Glaukopis.
    #[test]
    fn a_type_of_ones_own_is_saved_listed_and_taken_away() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = tmp.path().join("resources");
        fs::create_dir_all(resources.join("templates")).unwrap();
        fs::write(
            resources.join("templates/novel.json"),
            r#"{"id":"novel","name":"Novel","group":"fiction","basedOn":"plain","contents":[{"part":"body"}],
                "choices":[{"id":"page","options":[{"id":"small","design":{"pages":{"text":{"width":300}}}}]}]}"#,
        )
        .unwrap();
        let own = tmp.path().join("types");
        let templates = Templates::new(&resources).with_own(&own);
        let fonts = vec!["a".repeat(64), "b".repeat(64), "not a hash".into()];
        let mut mine = templates.get("novel").unwrap();
        mine.id = "novel".into();
        mine.name = "  My   memoir ".into();
        mine.based_on = Some("novel".into());
        mine.design = Some(serde_json::json!({"styles": {"text": {"size": 12}}}));
        mine.fonts = fonts.clone();
        let saved = templates.save_own(mine).unwrap();
        assert_eq!((saved.id.as_str(), saved.name.as_str(), saved.group), ("own-my-memoir", "My memoir", Group::Own));
        assert!(own.join("own-my-memoir.json").is_file() && templates.get("novel").unwrap().group == Group::Fiction);
        let back = templates.get("own-my-memoir").unwrap();
        assert_eq!(back.fonts, fonts[..2], "only hashes are kept");
        assert_eq!(back.choices.len(), 1, "it has the choices of what it was made from");
        assert_eq!(templates.design_of("own-my-memoir")["styles"]["text"]["size"], 12);
        // Saved again under its own id it stays where it is; another of the same name has an id of its own.
        let again = templates.save_own(Template { name: "Memoir".into(), ..back.clone() }).unwrap();
        assert_eq!(again.id, "own-my-memoir");
        let other = templates.save_own(Template { id: String::new(), ..back }).unwrap();
        assert_eq!(other.id, "own-my-memoir-2");
        let listed: Vec<_> = templates.list().into_iter().map(|t| (t.id, t.group)).collect();
        assert_eq!(listed[0].1, Group::Own, "the writer's own first: {listed:?}");
        assert_eq!(listed.len(), 3);
        // One that comes with Glaukopis is never taken away, nor anything outside the folder.
        templates.delete_own("novel").unwrap();
        templates.delete_own("../resources/templates/novel").unwrap();
        templates.delete_own("own-my-memoir").unwrap();
        assert_eq!(templates.list().len(), 2);
        assert!(resources.join("templates/novel.json").is_file());
        // A file put into the folder from elsewhere is the writer's own, whatever it says it is.
        fs::write(own.join("own-x.json"), r#"{"id":"novel","name":"X","group":"journal"}"#).unwrap();
        let x = templates.get("own-x").unwrap();
        assert_eq!((x.id.as_str(), x.group), ("own-x", Group::Own));
        assert!(Templates::new(&resources).save_own(x).is_err(), "no folder, nothing saved");
    }

    /// A type of one's own saved of a document has the design the document
    /// had, whole, whatever the type it was made from says; and nothing of
    /// that type comes into it where it says nothing.
    #[test]
    fn a_type_of_ones_own_has_the_design_it_was_saved_with() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = tmp.path().join("resources");
        fs::create_dir_all(resources.join("templates")).unwrap();
        let manuscript = serde_json::json!({"id": "manuscript", "name": "Manuscript", "group": "other",
            "called": {"notes": "Endnotes"}, "kindKeys": {"1": "quote"},
            "design": {"styles": {"text": {"size": 12, "scale": 0.5}}, "numberings": {"l": {"numbers": "lines"}},
                "pages": {"text": {"boxes": {"head": {"carries": {"element": "title"}}}}}}});
        fs::write(resources.join("templates/manuscript.json"), manuscript.to_string()).unwrap();
        let templates = Templates::new(&resources).with_own(&tmp.path().join("types"));
        // The document let the numbering of lines go and the head, and said the notes otherwise.
        let changes: Vec<glaukopis_pages::Said> =
            [serde_json::json!({"numberings/l": null, "pages/text/boxes/head": null, "notes/title": "Notes", "styles/text/size": 11})]
                .iter()
                .map(|c| c.as_object().unwrap().clone())
                .collect();
        let whole = Design::for_type(templates.design_of("manuscript"), &changes).unwrap().design;
        let mut mine = templates.get("manuscript").unwrap();
        mine.id = String::new();
        mine.name = "The Journal of Northern Studies".into();
        mine.based_on = Some("manuscript".into());
        mine.kind_keys.clear();
        mine.design = Some(whole.clone());
        mine.own_kinds = vec![
            KindOfOwn { id: "k1".into(), name: "Verse".into(), based_on: "quote".into(), ..Default::default() },
            KindOfOwn { id: "k1".into(), name: "Again".into(), ..Default::default() },
            KindOfOwn { id: "k2".into(), name: " ".into(), ..Default::default() },
        ];
        let more = |n| KindOfOwn { id: format!("own-{n}"), name: format!("Kind {n}"), ..Default::default() };
        mine.own_kinds.extend((1..=90).map(more));
        let saved = templates.save_own(mine).unwrap();
        assert_eq!(saved.id, "own-the-journal-of-northern-studies");
        let back = templates.get(&saved.id).unwrap();
        assert!(back.kind_keys.is_empty(), "nothing of what it was made from: {back:?}");
        let kinds: Vec<_> = back.own_kinds.iter().map(|k| k.name.as_str()).collect();
        assert_eq!((kinds.len(), &kinds[..2]), (91, &["Verse", "Kind 1"][..]), "each once, and all of them");
        let design = templates.design_of(&saved.id);
        assert_eq!(design, whole, "the design it was saved with, and nothing laid over it");
        let d = Design::deserialize(&design).unwrap();
        assert!(
            d.numberings().is_empty()
                && d.notes.title == "Notes"
                && !d.page(glaukopis_pages::TEXT, false).boxes.contains_key("head")
        );
        assert_eq!(d.styles["text"]["size"], 11);
        assert!(d.styles["text"].get("scale").is_none(), "a size said is no part of another");
    }

    /// The options a type names are laid over its design, and the one a
    /// design has is told by what it holds.
    #[test]
    fn the_choices_of_a_type_are_laid_over_it_and_told() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = tmp.path().join("resources");
        fs::create_dir_all(resources.join("templates")).unwrap();
        let novel = serde_json::json!({"id": "novel", "name": "Novel", "group": "fiction",
            "design": {"pages": {"text": {"width": 354.33}}},
            "choices": [
                {"id": "page", "options": [
                    {"id": "small", "design": {"pages": {"text": {"width": 300, "height": 500}}}},
                    {"id": "large", "design": {"pages": {"text": {"width": 400}}}}]},
                {"id": "numbers", "options": [
                    {"id": "foot", "design": {}},
                    {"id": "none", "design": {"pages": {"text": {"boxes": {"number": null}}}}}]}]});
        fs::write(resources.join("templates/novel.json"), novel.to_string()).unwrap();
        let templates = Templates::new(&resources);
        let chosen = |pairs: &[(&str, &str)]| pairs.iter().map(|(c, o)| (c.to_string(), o.to_string())).collect();
        let small = templates.design_with("novel", &chosen(&[("page", "small"), ("numbers", "none"), ("gone", "x")]));
        assert_eq!(small["pages"]["text"]["width"], 300);
        assert!(small["pages"]["text"]["boxes"]["number"].is_null());
        assert_eq!(templates.design_with("novel", &chosen(&[("page", "nowhere")])), templates.design_of("novel"));
        let told = templates.chosen_in("novel", &small);
        assert_eq!(told, chosen(&[("page", "small"), ("numbers", "none")]));
        // A design that has neither page has none of that choice; an empty option is had by every design.
        let told = templates.chosen_in("novel", &templates.design_of("novel"));
        assert_eq!(told, chosen(&[("numbers", "foot")]));
        assert!(templates.chosen_in("gone", &small).is_empty());
    }

    /// An option that the writer made says also what is not there with it, as a box that another option has.
    #[test]
    fn an_option_takes_away_what_is_not_there_with_it() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = tmp.path().join("resources");
        fs::create_dir_all(resources.join("templates")).unwrap();
        let mark = serde_json::json!({"carries": {"element": "mark"}, "top": 10});
        let mine = serde_json::json!({"id": "mine", "name": "Mine",
            "design": {"pages": {"text": {"boxes": {"mark/1": mark}}}},
            "choices": [{"id": "c1", "name": "Mark", "options": [
                {"id": "o1", "name": "With", "design": {"pages": {"text": {"boxes": {"mark/1": mark}}}}},
                {"id": "o2", "name": "Without", "design": {}, "without": ["pages/text/boxes/mark~11"]}]}]});
        fs::write(resources.join("templates/mine.json"), mine.to_string()).unwrap();
        let templates = Templates::new(&resources);
        let with = |option: &str| templates.design_with("mine", &BTreeMap::from([("c1".into(), option.into())]));
        let boxes = |design: &Value| design["pages"]["text"]["boxes"].as_object().unwrap().contains_key("mark/1");
        let (there, gone) = (with("o1"), with("o2"));
        assert!(boxes(&there) && !boxes(&gone));
        assert_eq!(templates.chosen_in("mine", &there)["c1"], "o1");
        assert_eq!(templates.chosen_in("mine", &gone)["c1"], "o2");
        let back = serde_json::to_value(&templates.get("mine").unwrap().choices).unwrap();
        assert_eq!(back, mine["choices"], "read and written as it was");
    }

    /// The kinds of paragraph that a type puts in hand, and their keys, are in the design that a document holds, also those
    /// that it has from the type it is based on; and one of the writer's own has them of its design alone.
    #[test]
    fn the_kinds_in_hand_and_their_keys_are_in_the_design() {
        let tmp = tempfile::tempdir().unwrap();
        let resources = tmp.path().join("resources");
        fs::create_dir_all(resources.join("templates")).unwrap();
        let write = |said: Value| {
            fs::write(resources.join(format!("templates/{}.json", said["id"].as_str().unwrap())), said.to_string())
                .unwrap()
        };
        write(
            serde_json::json!({"id": "play", "name": "Play", "kindKeys": {"1": "speaker"}, "passageKinds": ["speaker"]}),
        );
        write(serde_json::json!({"id": "sent", "name": "Sent", "group": "journal", "basedOn": "play"}));
        let templates = Templates::new(&resources).with_own(&tmp.path().join("types"));
        for id in ["play", "sent"] {
            let design = templates.design_of(id);
            assert_eq!(design["keys"], serde_json::json!({"1": "speaker"}), "{id}");
            assert_eq!(design["kinds"], serde_json::json!({"speaker": {"menu": true}}), "{id}");
        }
        // A key taken from a kind, and what a paragraph of one begins with, go with the design into a type of one's own.
        let begins = serde_json::json!({"text": "Theorem {count}.", "kind": ""});
        let changes = serde_json::json!({"keys/1": null, "keys/2": "line", "kinds/line/begins": begins});
        let whole =
            Design::for_type(templates.design_of("play"), &[changes.as_object().unwrap().clone()]).unwrap().design;
        assert_eq!(whole["keys"], serde_json::json!({"2": "line"}));
        assert_eq!(whole["kinds"], serde_json::json!({"line": {"begins": begins}, "speaker": {"menu": true}}));
        let mine = Template {
            id: String::new(),
            name: "Mine".into(),
            design: Some(whole.clone()),
            ..templates.get("play").unwrap()
        };
        let saved = templates.save_own(mine).unwrap();
        assert_eq!(templates.design_of(&saved.id)["keys"], whole["keys"]);
    }

    #[test]
    fn ids_stay_in_their_directory() {
        assert!(id_is_good("manuscript_2-b"));
        for bad in ["", "-x", "../x", "a/b", "a.b", "a b", "ø", &"x".repeat(81)] {
            assert!(!id_is_good(bad), "{bad}");
        }
    }
}

#[cfg(test)]
mod bundled {
    use super::*;

    /// Every template that comes with the application must be readable, be
    /// named as its file is, name only kinds that are known, and ask for a
    /// reference style that exists.
    #[test]
    fn the_templates_that_come_with_the_application() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let templates = Templates::new(&root);
        let styles: Vec<Value> =
            serde_json::from_str(&fs::read_to_string(root.join("csl/index.json")).unwrap()).unwrap();
        let mut count = 0;
        for entry in fs::read_dir(root.join("templates")).unwrap().flatten() {
            let path = entry.path();
            if path.extension().is_none_or(|e| e != "json") {
                continue;
            }
            count += 1;
            let name = path.file_stem().unwrap().to_string_lossy().into_owned();
            let raw: Value =
                serde_json::from_str(&fs::read_to_string(&path).unwrap()).unwrap_or_else(|e| panic!("{name}: {e}"));
            assert_eq!(raw["id"], name, "{name}: the id must be the name of the file");
            let t = templates.get(&name).unwrap_or_else(|e| panic!("{name}: {e}"));
            assert!(!t.name.trim().is_empty(), "{name}: no name");
            assert_ne!(t.group, Group::Own, "{name}");
            if let Some(base) = &t.based_on {
                assert!(
                    root.join(format!("templates/{base}.json")).is_file(),
                    "{name}: based on “{base}”, which is not there"
                );
            }
            let kinds = t.contents.iter().filter_map(|i| match i {
                ContentsItem::Kind { kind } => Some(kind),
                ContentsItem::Part { .. } => None,
            });
            for kind in kinds.chain(t.kinds.iter()) {
                assert!(kinds::entry_of(kind).is_some(), "{name}: there is no kind of element “{kind}”");
            }
            // Every kind that it brings is based on one that it brings too; those in its menu and by its keys are of these, or
            // what every text has. A type that something is sent in by has the kinds of the manuscript, and the menu and the
            // keys of what it is based on.
            let design = Design::deserialize(&templates.design_of(&name)).unwrap();
            let brought: Vec<&String> =
                design.kinds.iter().filter(|(_, said)| said.name.is_some()).map(|(kind, _)| kind).collect();
            assert!(design.ordinary.as_ref().is_some_and(|kind| brought.contains(&kind)), "{name}: no ordinary kind");
            for kind in &brought {
                let based = design.kinds[*kind].based_on.as_ref();
                assert!(based.is_none_or(|based| brought.contains(&based)), "{name}: “{kind}” is based on {based:?}");
            }
            let has = |kind: &String| brought.contains(&kind) || crate::document::kinds::is_of_any_text(kind, &[]);
            for kind in t.passage_kinds.iter().chain(t.kind_keys.values()).filter(|_| !t.group.is_sent()) {
                assert!(has(kind), "{name}: “{kind}” is in its menu or has a key, and it has no such kind");
            }
            assert!(t.output(Output::DOCUMENT).is_some(), "{name}: no document output");
            assert!(!t.contents.is_empty(), "{name}: no contents");
            let style = t.style.as_deref().unwrap_or_else(|| panic!("{name}: no reference style"));
            assert!(styles.iter().any(|listed| listed["i"] == style), "{name}: there is no reference style “{style}”");
            // Nothing in it is changed by being put within bounds.
            let mut clean = t.clone();
            clean.sanitise();
            assert_eq!(clean, t, "{name}: holds values out of bounds");
            // No key is misspelt: what is written is what is read.
            if let (Some(x), Some(y)) = (raw.as_object(), serde_json::to_value(&t).unwrap().as_object()) {
                for k in x.keys() {
                    assert!(y.contains_key(k), "{name}: “{k}” is not a field of a template");
                }
            }
        }
        assert!(count >= 1);
        assert_eq!(
            Template { design: None, ..templates.get(PLAIN).unwrap() },
            Template::plain(),
            "plain.json is the root template as the code has it"
        );
    }

    /// Every option of every choice that a type which comes with Glaukopis
    /// names, its own or of the type it is based on, is a piece of design that
    /// can be read, laid over the type's: its pages and its boxes say only what
    /// a page and a box have, the fonts it names come with Glaukopis, and the
    /// option is told again of the design it makes. The first option of each
    /// choice is what the type has, since a type that is not yet in use is
    /// offered with its first options.
    #[test]
    fn every_option_of_the_types_that_come_with_glaukopis_can_be_read() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let templates = Templates::new(&root);
        let fonts = fs::read_to_string(root.join("fonts/README.md")).unwrap();
        let page_said = serde_json::to_value(glaukopis_pages::BoxDesign::default()).unwrap();
        let mut named = 0;
        for t in templates.all() {
            let whole = templates.design_of(&t.id);
            let inherited =
                !fs::read_to_string(root.join(format!("templates/{}.json", t.id))).unwrap().contains("\"choices\"");
            for choice in &t.choices {
                assert!(choice.options.len() >= 2, "{}: {} has nothing to choose between", t.id, choice.id);
                for (n, option) in choice.options.iter().enumerate() {
                    let at = format!("{}: {} {}", t.id, choice.id, option.id);
                    let with = laid_over(&whole, &option.design);
                    let design = Design::deserialize(&with).unwrap_or_else(|e| panic!("{at}: {e}"));
                    let chosen = BTreeMap::from([(choice.id.clone(), option.id.clone())]);
                    assert_eq!(templates.design_with(&t.id, &chosen), with, "{at}: passed over");
                    for family in design.fonts.values().flat_map(|font| font.all()) {
                        assert!(fonts.contains(family), "{at}: {family} does not come with Glaukopis");
                    }
                    for (name, said) in &design.pages {
                        let known = serde_json::to_value(design.page(name, false)).unwrap();
                        let left = said.get("left").and_then(Value::as_object).cloned().unwrap_or_default();
                        for said in [said, &left] {
                            let fine = |s: &String| known.get(s).is_some() || ["based", "left"].contains(&s.as_str());
                            assert!(said.keys().all(fine), "{at}: the page {name}");
                            let boxes =
                                said.get("boxes").and_then(Value::as_object).into_iter().flat_map(|b| b.values());
                            for said in boxes.filter_map(Value::as_object) {
                                assert!(said.keys().all(|s| page_said.get(s).is_some()), "{at}: {said:?}");
                            }
                        }
                    }
                    // What the type names itself is told again of the design an option makes.
                    if !inherited {
                        let told = templates.chosen_in(&t.id, &with);
                        assert_eq!(told.get(&choice.id), Some(&option.id), "{at}: told as {told:?}");
                        if n == 0 {
                            let told = templates.chosen_in(&t.id, &whole);
                            assert_eq!(told.get(&choice.id), Some(&option.id), "{at}: the type has another");
                        }
                    }
                }
                named += 1;
            }
            assert!(t.choices.len() <= 5, "{}: more than five choices", t.id);
        }
        assert!(named >= 4 * 4, "the novel, the textbook, the article and the manuscript name their choices");
    }

    /// A presentation is a type among the others, based on the plain document.
    #[test]
    fn a_presentation_is_a_type_among_the_others() {
        let templates = Templates::new(&Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources"));
        let t = templates.list().into_iter().find(|t| t.id == "presentation").unwrap();
        assert_eq!(t.based_on.as_deref(), Some(PLAIN));
        assert!(!t.contents.is_empty());
    }
}
