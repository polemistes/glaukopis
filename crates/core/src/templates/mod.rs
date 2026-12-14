//! Templates: what a document of a kind consists of.
//!
//! A template says which parts a document has and in what order, which
//! kinds of elements and of passages it puts in hand, which layout and
//! citation style it brings, what it requires, and which files it produces.
//! It is a delta on the template it is based on, as kinds of passage are.
//! They come with the application, in `resources/templates/`: the writer makes
//! none of their own. See ADR 0038.

pub mod chain;
pub mod kinds;

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::error::{Error, IoContext, Result};
use crate::formats::{DocumentFormat, Length, Source};
use crate::pages::design::{Design, TEXT, laid_over};
use crate::tr;

pub use kinds::{PartLook, Place};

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
    /// may still hold one, as it was when it was chosen (record 0184).
    Own,
}

/// The parts of a document the core makes itself, by what the settings and
/// the text hold.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum GeneratedPart {
    HalfTitle,
    TitlePage,
    Keywords,
    Contents,
    ListOfFigures,
    ListOfTables,
    Body,
    Notes,
    Bibliography,
}

impl GeneratedPart {
    /// The part an element of a kind stands for, where the kind is one of
    /// what the core makes: the kind is named as the part is. The text and
    /// the notes are of no kind.
    pub fn of_kind(kind: &str) -> Option<Self> {
        Some(match kind {
            "half-title" => GeneratedPart::HalfTitle,
            "title-page" => GeneratedPart::TitlePage,
            "keywords" => GeneratedPart::Keywords,
            "contents" => GeneratedPart::Contents,
            "list-of-figures" => GeneratedPart::ListOfFigures,
            "list-of-tables" => GeneratedPart::ListOfTables,
            "bibliography" => GeneratedPart::Bibliography,
            _ => return None,
        })
    }

    /// The kind of the elements that stand for the part; nothing for the text and the notes.
    pub fn kind(self) -> Option<&'static str> {
        Some(match self {
            GeneratedPart::HalfTitle => "half-title",
            GeneratedPart::TitlePage => "title-page",
            GeneratedPart::Keywords => "keywords",
            GeneratedPart::Contents => "contents",
            GeneratedPart::ListOfFigures => "list-of-figures",
            GeneratedPart::ListOfTables => "list-of-tables",
            GeneratedPart::Bibliography => "bibliography",
            GeneratedPart::Body | GeneratedPart::Notes => return None,
        })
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
    pub abstract_words: Option<u32>,
    pub keywords: Option<u32>,
    /// The authors are not to be named: for review.
    pub anonymous: bool,
    /// What the limit counts, and anything else to know: "notes included".
    pub note: String,
    /// From how many words, or lines, a quotation is to stand by itself. Not
    /// applied: the writer decides, and is reminded.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub quote_words: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub quote_lines: Option<u32>,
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
    /// The lines of its pages are numbered, as those who read a manuscript may ask.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub line_numbers: bool,
    /// What it calls some parts that the program makes, `bibliography` and
    /// `notes`: the name of the part, and the words.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub called: BTreeMap<String, String>,
    /// What it has otherwise than its base in how it looks, path by path;
    /// the plain document says everything (record 0149).
    /// Nothing where it has nothing otherwise. Never filled in from the base.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub look: Option<serde_json::Value>,
    /// How its text looks and its pages are made, otherwise than its base has
    /// it, name by name, in the form of a `Design` (`pages/design.rs`): the
    /// plain design is under all. Nothing where it has nothing otherwise.
    /// Never filled in from its base: [`Templates::design_of`] lays them
    /// together.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub design: Option<serde_json::Value>,
    /// The order of the document.
    pub contents: Vec<ContentsItem>,
    /// The kinds of elements it puts in hand, by catalogue id.
    pub kinds: Vec<String>,
    /// The kinds of paragraph and of words it puts in hand, by id.
    pub passage_kinds: Vec<String>,
    /// The kinds of paragraph Ctrl+Alt with a digit gives, by the digit, "1"
    /// to "9"; Ctrl+Alt+0 is text, said here or not.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub kind_keys: BTreeMap<String, String>,
    pub requirements: Requirements,
    pub outputs: Vec<Output>,
}

/// The id of the root template.
pub const PLAIN: &str = "plain";

/// The id of the type whose pages are those of everything that is sent in.
pub const MANUSCRIPT: &str = "manuscript";

/// The kind Ctrl+Alt+0 gives in every template.
pub const KEY_ZERO: &str = "text";

/// The fields of a file that are its own: every other is inherited from
/// the template it is based on.
const OWN_FIELDS: [&str; 8] = ["id", "name", "group", "description", "source", "basedOn", "look", "design"];

impl Template {
    /// The root template: title page, body, notes, bibliography; no kinds;
    /// no requirements; the document output with every target. The same as
    /// `resources/templates/plain.json`, for where the file is not there.
    pub fn plain() -> Self {
        use GeneratedPart::{Body, Notes};
        Template {
            id: PLAIN.into(),
            name: "Plain document".into(),
            group: Group::Plain,
            // The text and where the notes go: it suggests no part (record 0181).
            contents: [Body, Notes].into_iter().map(|part| ContentsItem::Part { part }).collect(),
            // The kinds most writers reach for, after text, which is 0.
            kind_keys: [
                ("1", "quote"),
                ("2", "line"),
                ("3", "item"),
                ("4", "numbered"),
                ("5", "code"),
                ("6", "epigraph"),
                ("7", "attribution"),
            ]
            .into_iter()
            .map(|(digit, kind)| (digit.to_owned(), kind.to_owned()))
            .collect(),
            outputs: vec![Output::document()],
            style: Some("harvard-cite-them-right".into()),
            ..Default::default()
        }
    }

    /// The kind of paragraph Ctrl+Alt with a digit gives: text for 0, and
    /// for another what the template says; nothing where it says nothing.
    pub fn kind_of_key(&self, digit: char) -> Option<&str> {
        if digit == '0' {
            return Some(KEY_ZERO);
        }
        self.kind_keys.get(digit.to_string().as_str()).map(String::as_str)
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
        for of in [&mut self.look, &mut self.design] {
            if of.as_ref().is_some_and(|said| !said.is_object()) {
                *of = None;
            }
        }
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
        for n in [&mut r.words, &mut r.abstract_words, &mut r.keywords, &mut r.quote_words, &mut r.quote_lines] {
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
    /// What it brings, for a list to say of each: its pages, as what it
    /// comes to has them; its parts in their order; and what it requires.
    pub pages: Pages,
    pub contents: Vec<ContentsItem>,
    pub requirements: Requirements,
}

/// What a list says of the pages of a type: the paper (a4, letter, a5, b5,
/// legal, or custom, with its width and height), the font and its size in
/// points, the line spacing, and the reference style.
#[derive(Debug, Clone, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Pages {
    pub paper: String,
    pub width: Length,
    pub height: Length,
    pub font: String,
    pub size: f32,
    pub line_spacing: f32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub style: Option<String>,
}

impl Pages {
    fn of(format: &DocumentFormat) -> Self {
        Pages {
            paper: format.page.size.clone(),
            width: format.page.width,
            height: format.page.height,
            font: format.font.family.clone(),
            size: format.font.size,
            line_spacing: format.text.line_spacing,
            style: format.style.clone(),
        }
    }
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
    /// The same of a design: of the pages its running text stands on.
    fn of_design(design: &Design) -> Self {
        let page = design.page(TEXT, false);
        let look = design.look(&design.paragraph(TEXT, 0, &[]));
        // As near as a size that was said in whole points comes to one in millimetres.
        let mm = |points: f64| (points * MM_PER_PT * 2.0).round() / 2.0;
        let (width, height) = (mm(page.width), mm(page.height));
        let near = |(_, w, h): &&(&str, f64, f64)| (w - width).abs() < 0.6 && (h - height).abs() < 0.6;
        Pages {
            paper: PAPERS.iter().find(near).map_or("custom", |paper| paper.0).into(),
            width: Length::mm(width as f32),
            height: Length::mm(height as f32),
            font: look.font,
            size: look.size as f32,
            // As a word processor tells it: in parts of what a font asks for, some 1.15 of its size.
            line_spacing: ((look.line_spacing / (look.size * 1.15) * 10.0).round() / 10.0) as f32,
            style: None,
        }
    }
}

/// The document types that come with the application, a file to each in one folder.
pub struct Templates {
    folder: PathBuf,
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
        Templates { folder: resources.join("templates") }
    }

    fn path(&self, id: &str) -> PathBuf {
        self.folder.join(format!("{id}.json"))
    }

    /// Every type there is, whole, in the order of their groups and then of
    /// their names. A file that cannot be read is left out and said in the log.
    pub fn all(&self) -> Vec<Template> {
        let mut all = Vec::new();
        for entry in fs::read_dir(&self.folder).into_iter().flatten().flatten() {
            let path = entry.path();
            if path.extension().is_none_or(|e| e != "json") {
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
        let based_on = value.get("basedOn").and_then(Value::as_str).map(str::to_owned);
        if let Some(base) = based_on.filter(|b| *b != stem(path)) {
            let base = if depth < 8 { self.base(&base, depth + 1) } else { None };
            let base = serde_json::to_value(base.unwrap_or_else(Template::plain))?;
            if let (Some(own), Some(from)) = (value.as_object_mut(), base.as_object()) {
                for (key, v) in from {
                    if !OWN_FIELDS.contains(&key.as_str()) && !own.contains_key(key) {
                        own.insert(key.clone(), v.clone());
                    }
                }
            }
        }
        let mut template: Template = serde_json::from_value(value).map_err(bad)?;
        if template.id.is_empty() {
            template.id = stem(path);
        }
        template.sanitise();
        Ok(template)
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
                Some(b) => Some(self.get(&b).or_else(|_| self.get(PLAIN))?),
                None => None,
            };
        }
        if at.is_some() {
            // A chain that goes round: the plain document under it.
            chain.push(self.get(PLAIN)?);
        }
        Ok(chain)
    }

    /// The design of a type, whole: the plain one, with what every type down
    /// to it says otherwise laid over it, and what it says of the document
    /// that is seen on its pages. What cannot be read is passed over.
    pub fn design_of(&self, id: &str) -> Value {
        let mut design = Design::plain_said();
        let Ok(first) = self.get(id) else { return design };
        let mut own = serde_json::Map::new();
        if first.line_numbers {
            own.insert("lines".into(), serde_json::json!({"pages": true, "every": 1}));
        }
        if let Some(notes) = first.called.get("notes") {
            own.insert("notes".into(), serde_json::json!({"title": notes}));
        }
        let designs = self.designed(first).into_iter().rev().filter_map(|t| Some((t.id, t.design?)));
        for (id, said) in designs.chain((!own.is_empty()).then(|| (id.to_owned(), own.into()))) {
            let with = laid_over(&design, &said);
            match Design::deserialize(&with) {
                Ok(_) => design = with,
                Err(e) => tracing::warn!(%e, id, "the design of a template could not be read"),
            }
        }
        design
    }

    /// A type and those it is based on that say how its pages are made, the
    /// nearest first. One that a document is sent in by, a journal's or a
    /// publisher's, has its parts from the type it is based on, and not its
    /// pages: those who ask for a manuscript do not ask for the pages they
    /// make of it, and it has those of the general manuscript. What the plain
    /// document says is its own alone: it is a blank page, with nothing on it
    /// that the writer did not put there (record 0181), and every other type is something.
    fn designed(&self, first: Template) -> Vec<Template> {
        let sent = |t: &Template| matches!(t.group, Group::Journal | Group::Publisher | Group::StyleGuide);
        let to_be_sent = sent(&first);
        let mut chain = self.chain(first).unwrap_or_default();
        let plain = chain.first().is_some_and(|t| t.id == PLAIN);
        if to_be_sent {
            let own = chain.iter().position(|t| !sent(t)).unwrap_or(chain.len());
            chain.truncate(own);
            chain.extend(self.get(MANUSCRIPT).and_then(|manuscript| self.chain(manuscript)).unwrap_or_default());
        }
        let of_it = |t: &Template| plain || t.id != PLAIN;
        chain.into_iter().filter(|t| t.design.is_some() && of_it(t)).collect()
    }

    /// What a type comes to: the bare look with the looks of its chain laid
    /// over it, from the plain document down to it (record 0149). A base
    /// that cannot be found is the plain document; the type itself must be
    /// there.
    pub fn comes_to(&self, id: &str) -> Result<DocumentFormat> {
        let first = self.get(id)?;
        let whole = first.clone();
        let (id, name) = (first.id.clone(), first.name.clone());
        let chain: Vec<Option<Value>> = self.chain(first)?.into_iter().map(|t| t.look).collect();
        let mut look = serde_json::to_value(DocumentFormat::default())?;
        for over in chain.iter().rev().flatten() {
            chain::laid_over(&mut look, over);
        }
        let mut format: DocumentFormat = serde_json::from_value(look).map_err(|e| {
            Error::invalid(tr!("core-export-template-bad-look", id = id.as_str(), message = e.to_string()))
        })?;
        format.id = id;
        format.name = name;
        // What the type says of the document, under names of its own.
        format.style = whole.style;
        format.line_numbers = whole.line_numbers;
        (format.quote.from_words, format.quote.from_lines) =
            (whole.requirements.quote_words, whole.requirements.quote_lines);
        for (part, title) in [("bibliography", &mut format.bibliography.title), ("notes", &mut format.notes.title)] {
            if let Some(called) = whole.called.get(part) {
                title.clone_from(called);
            }
        }
        format.sanitise();
        Ok(format)
    }

    /// What a list says of the pages of a type: as its design has them, where
    /// it has one, and else as its look has.
    fn pages_of(&self, t: &Template) -> Pages {
        let look = Pages::of(&self.comes_to(&t.id).unwrap_or_default());
        match (!self.designed(t.clone()).is_empty()).then(|| Design::deserialize(&self.design_of(&t.id))) {
            Some(Ok(design)) => Pages { style: look.style, ..Pages::of_design(&design) },
            _ => look,
        }
    }

    pub fn list(&self) -> Vec<TemplateSummary> {
        self.all()
            .into_iter()
            .map(|t| TemplateSummary {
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
            })
            .collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::pages::sheet::Carries;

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

    #[test]
    fn the_keys_of_the_kinds_are_digits_and_zero_is_text() {
        let mut t: Template = serde_json::from_str(
            r#"{"id":"x","name":"X","kindKeys":{"1":"speaker","2":"line","0":"quote","12":"scene","x":"code","3":""}}"#,
        )
        .unwrap();
        t.sanitise();
        assert_eq!(t.kind_keys.len(), 2, "{:?}", t.kind_keys);
        assert_eq!(t.kind_of_key('1'), Some("speaker"));
        assert_eq!(t.kind_of_key('2'), Some("line"));
        assert_eq!(t.kind_of_key('0'), Some("text"), "0 is text whatever is said");
        assert_eq!(t.kind_of_key('4'), None);
        assert_eq!(serde_json::to_value(&t).unwrap()["kindKeys"], serde_json::json!({"1": "speaker", "2": "line"}));
        // The plain template's keys: the kinds most writers reach for.
        let plain = Template::plain();
        assert_eq!(plain.kind_of_key('1'), Some("quote"));
        assert_eq!(plain.kind_of_key('5'), Some("code"));
        assert_eq!(plain.kind_of_key('9'), None);
    }

    #[test]
    fn the_design_of_a_type_is_what_each_down_to_it_says_otherwise() {
        let tmp = tempfile::tempdir().unwrap();
        fs::create_dir_all(tmp.path().join("templates")).unwrap();
        let write = |id: &str, said: Value| {
            fs::write(tmp.path().join(format!("templates/{id}.json")), said.to_string()).unwrap();
        };
        let novel = serde_json::json!({
            "divisions": ["part", "chapter"],
            "styles": {"text": {"size": 11}},
            "pages": {"text": {"width": 354.33, "height": 552.76, "boxes": {
                "head": {"carries": {"words": "{title}"}, "top": -20},
            }}},
        });
        write("plain", serde_json::json!({"id": "plain", "name": "Plain"}));
        write("novel", serde_json::json!({"id": "novel", "name": "Novel", "basedOn": "plain", "design": novel}));
        let letters = serde_json::json!({
            "divisions": ["letter"],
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
            (&novel.styles["quote"], novel.styles["text"]["size"].as_f64()),
            (&plain.styles["quote"], Some(11.0))
        );
        assert_eq!(novel.styles["text"]["font"], plain.styles["text"]["font"]);
        assert_eq!(novel.page("text", false).boxes.len(), 3, "the text, its number as it was, and what stands over it");
        let boxes = letters.page("text", false).boxes;
        assert_eq!((letters.divisions.len(), boxes.len()), (1, 2), "{boxes:?}");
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
        write("sent", journal(serde_json::json!({"basedOn": "novel", "lineNumbers": true})));
        let own = serde_json::json!({"basedOn": "novel", "design": {"styles": {"text": {"lineSpacing": 28}}}});
        write("sent-so", journal(own));
        let text = of("sent-so").styles["text"].clone();
        assert_eq!((&text["size"], text["lineSpacing"].as_f64()), (&plain.styles["text"]["size"], Some(28.0)));
        // It has those of the general manuscript, and its lines are numbered where it says so.
        let sent = of("sent");
        assert_eq!((text["indentFirst"].as_f64(), &sent.styles), (Some(36.0), &of("manuscript").styles));
        assert!(sent.lines.pages && !of("manuscript").lines.pages);
        for id in ["plain", "a", "gone", "../x"] {
            assert_eq!(templates.design_of(id), Design::plain_said(), "{id}");
        }
        // A list tells of the pages by the design, where there is one.
        let listed = templates.list();
        let pages = |id: &str| &listed.iter().find(|t| t.id == id).unwrap().pages;
        let (p, l) = (pages("novel"), pages("letters"));
        assert_eq!(
            (p.paper.as_str(), p.width.to_string(), p.height.to_string()),
            ("custom", "125mm".into(), "195mm".into())
        );
        assert_eq!((p.size, p.line_spacing, l.height.to_string()), (11.0, 1.1, "210mm".into()));
        assert_eq!(pages("plain").size, DocumentFormat::default().font.size, "by its look, where it says no design");
        // Every type there is has one that can be read.
        let there = Templates::new(&Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources"));
        for t in there.all() {
            let said = t.design.clone().unwrap_or_else(|| serde_json::json!({}));
            let whole = laid_over(&Design::plain_said(), &said);
            assert!(Design::deserialize(&whole).is_ok(), "{}: {:?}", t.id, Design::deserialize(&whole));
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
            r#"{"id":"journal","name":"A Journal","group":"journal","basedOn":"article","look":{"font":{"size":13}},
                "source":{"name":"The journal","url":"https://example.org","checked":"2026-10-11","confidence":"high","notes":""},
                "requirements":{"words":8000}}"#,
        )
        .unwrap();
        fs::write(resources.join("templates/lost.json"), r#"{"id":"lost","name":"Lost","basedOn":"gone"}"#).unwrap();
        fs::write(resources.join("templates/broken.json"), "{").unwrap();
        let templates = Templates::new(&resources);

        let journal = templates.get("journal").unwrap();
        assert_eq!(journal.look, Some(serde_json::json!({"font": {"size": 13}})), "its own look, not filled in");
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

    /// A thesis numbers its pictures in whatever layout it is written, and
    /// a type based on another takes what that says of it (record 0133).
    #[test]
    fn a_thesis_numbers_its_pictures_and_its_tables() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let templates = Templates::new(&root);
        let thesis = templates.get("thesis").unwrap();
        assert_eq!(
            thesis.look,
            Some(serde_json::json!({
                "figures": { "numbered": true },
                "footer": { "center": [{ "kind": "page-number" }], "shown": true },
                "tables": { "numbered": true }
            }))
        );
        assert_eq!(
            templates.get("article").unwrap().look,
            Some(serde_json::json!({
                "footer": { "center": [{ "kind": "page-number" }], "shown": true }
            })),
            "a look is not filled in from the base: the article says only its page number"
        );
    }

    /// Every template that comes with the application must be readable, be
    /// named as its file is, name only kinds that are known, and ask for a
    /// layout and a reference style that exist.
    #[test]
    fn the_templates_that_come_with_the_application() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let templates = Templates::new(&root);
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
            for kind in &t.passage_kinds {
                assert!(
                    crate::formats::kinds::entry_of(kind).is_some(),
                    "{name}: there is no kind of passage “{kind}”"
                );
            }
            for (digit, kind) in &t.kind_keys {
                let entry = crate::formats::kinds::entry_of(kind);
                assert!(
                    entry.is_some_and(|e| e.family == crate::formats::kinds::Family::Paragraph),
                    "{name}: Ctrl+Alt+{digit} gives “{kind}”, which is no kind of paragraph"
                );
            }
            assert!(t.output(Output::DOCUMENT).is_some(), "{name}: no document output");
            assert!(!t.contents.is_empty(), "{name}: no contents");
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
            Template { look: None, design: None, ..templates.get(PLAIN).unwrap() },
            Template::plain(),
            "plain.json is the root template as the code has it"
        );
    }
}
