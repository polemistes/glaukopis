//! All that can be said of what is taken on the pages, each setting by its
//! name with what it comes to there, and where the design says it for
//! everything like it. The window shows it when everything about one thing is
//! asked for (`src/lib/pages/everything/`), and knows from [`known`] what there
//! is: so that nothing the engine can do is left out there.
//!
//! What is said of the design itself has its place there as its name,
//! `notes/before`; of which pages an element has and whether its name is
//! printed, `uses/page` and `parts/named`, where the path has what the element
//! is like: `uses/chapter/page`.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use super::designs::names_of;
use super::map::{Asked, LookTold, boxes_with, look};
use crate::read::carried::Pages;
use crate::read::cells::{Celled, Ruled};
use crate::read::colour;
use crate::read::design::{
    Captions, Contents, Design, Notes, PageNumbers, PartSaid, Shown, Spine, TEXT, Together, step_of,
};
use crate::read::reading::{Element, Item, Lane};
use crate::read::settings::{Begins, Look, SIGNS_ABOUT, Said};
use crate::read::sheet::{ALL, BoxDesign, Carries, PageDesign, Use};
use crate::read::standing::Standing;
use crate::set::book::Book;
use crate::set::source::Kind;
use glaukopis_document::Step;
use glaukopis_document::kinds::{self, ordinary_in};

/// What all that can be said is asked of.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum AskedOf {
    /// A text, a word of it, or a thing that stands in one.
    Thing(Asked),
    /// A box on a page, by its name in the design; and a page itself, counted from 1.
    Box {
        page: usize,
        #[serde(rename = "box")]
        name: String,
    },
    Page {
        page: usize,
    },
    Document {
        document: bool,
    },
    /// A kind of paragraph or of words by the name of its style, which is its
    /// id: how the design has it, in no place of a text, whether anything is of
    /// it or not.
    Kind {
        style: String,
    },
    /// The number, the name or the first paragraph after the name of a level
    /// or an other part, by its id: how the design has it, whether any element
    /// is of it or not. Each has a style of its own though nothing is said of it,
    /// based on that of the level an other part is like.
    Level {
        level: String,
        look: OfLevel,
    },
}

/// What of a level is asked about.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum OfLevel {
    /// Its number, `heading-<id>-sign`.
    Number,
    /// Its name, `heading-<id>`.
    Name,
    /// The first paragraph after its name, `text-after-heading-<id>`.
    After,
    /// The paragraphs of its text, in the style that `parts/<id>/text` names: the running text's where none is named.
    Text,
    /// Its entry in a contents, `contents-<id>`, laid over that of how deep it stands.
    Entry,
}

impl OfLevel {
    /// The name of the style that is said of it.
    pub fn style(self, id: &str, design: &Design, own: &[glaukopis_document::kinds::OwnKind]) -> String {
        match self {
            OfLevel::Number => format!("heading-{id}-sign"),
            OfLevel::Name => format!("heading-{id}"),
            OfLevel::After => format!("{}-after-heading-{id}", ordinary_in(own)),
            OfLevel::Text => design.part([id]).text.unwrap_or_else(|| ordinary_in(own).into()),
            OfLevel::Entry => format!("contents-{id}"),
        }
    }
}

/// What is said of the columns of a page, of the box that its text stands in.
const COLUMNS: [&str; 6] = ["columns", "widths", "gap", "gapLine", "even", "stands"];
/// What is said of the size and the margins of all pages, which the document is told of too.
const OF_PAGES: [&str; 6] = ["width", "height", "inner", "outer", "top", "foot"];
/// What is said by the name of a colour or a font of the document.
const NAMED: [&str; 15] = [
    "font",
    "dropFont",
    "colour",
    "dropColour",
    "behind",
    "ground",
    "border",
    "borderTop",
    "borderBottom",
    "borderStart",
    "borderEnd",
    "ink",
    "lineColour",
    "headGround",
    "otherGround",
];

/// A set of settings as it is said, with all that nobody said.
pub fn said_of<T: Serialize>(of: &T) -> Said {
    match serde_json::to_value(of) {
        Ok(Value::Object(said)) => said,
        _ => Said::new(),
    }
}

/// What can be said of the thing that is asked about, and what it comes to.
pub fn everything(book: &Book, asked: &AskedOf) -> Option<LookTold> {
    let mut told = told_of(book, asked)?;
    if !has_words_about(book, asked) {
        SIGNS_ABOUT.iter().for_each(|name| _ = told.look.remove(*name));
    }
    Some(told)
}

/// Whether what stands about words is anything to what is asked about: to a paragraph as a whole, and to a kind; not to
/// some words where they stand, which have it from their kind.
fn has_words_about(book: &Book, asked: &AskedOf) -> bool {
    let (design, own) = (&book.design, &book.flow.read.own);
    match asked {
        AskedOf::Thing(Asked { kind, style, spot, letter, cell, .. }) => {
            let is_made = spot.place.steps.iter().any(|step| matches!(step, Step::Made(_) | Step::Number));
            let is_text = matches!(kind, Kind::Text | Kind::Note) && design.has_words_about(style, own);
            !letter && !is_made && (is_text || cell.is_some())
        }
        AskedOf::Kind { style } => design.has_words_about(style, own),
        AskedOf::Level { look, .. } => !matches!(look, OfLevel::Number | OfLevel::Entry),
        AskedOf::Page { .. } | AskedOf::Box { .. } | AskedOf::Document { .. } => true,
    }
}

fn told_of(book: &Book, asked: &AskedOf) -> Option<LookTold> {
    match asked {
        AskedOf::Thing(asked) => look(book, asked),
        AskedOf::Page { page } => of_page(book, *page),
        AskedOf::Box { page, name } => of_box(book, *page, name),
        AskedOf::Document { .. } => Some(of_document(book)),
        AskedOf::Kind { style } => Some(of_kind(book, style)),
        AskedOf::Level { level, look } => Some(of_level(book, level, *look)),
    }
}

/// Tells what is said of one part of the design itself.
struct Part<'a> {
    told: &'a mut LookTold,
    /// What its settings are called, and where the design has them.
    name: &'a str,
    path: String,
}

impl Part<'_> {
    fn tell(&mut self, name: &str, value: Value) {
        let (named, path) = (format!("{}/{name}", self.name), format!("{}/{}", self.path, step_of(name)));
        self.told.look.insert(named.clone(), value);
        self.told.paths.insert(named, path);
    }

    fn tell_all(&mut self, said: Said) {
        said.into_iter().for_each(|(name, value)| self.tell(&name, value));
    }
}

/// What the design says of notes, of a contents and of what captions begin with, which is of no one of them alone.
pub(super) fn of_design(told: &mut LookTold, design: &Design) {
    let all = [
        ("notes", said_of(&design.notes)),
        ("contents", said_of(&design.contents)),
        ("spine", said_of(&design.spine)),
        ("captions", said_of(&design.captions)),
    ];
    for (name, said) in all {
        Part { told, name, path: name.to_owned() }.tell_all(said);
    }
    name_it(told, "notes/lineColour", &design.notes.line_colour, design);
    // What the spine comes to where its width or the thickness of a leaf is not said, which are no settings.
    told.look.insert("spine/comes".into(), design.spine.width().into());
    told.look.insert("spine/leaf".into(), design.spine.leaf().into());
    // Where they stand is said of the pages too, by a box that has them: beside their lines, say.
    let page = design.page(TEXT, false);
    let notes = page.boxes.iter().find(|(_, of)| of.carries == Carries::Notes).map(|(name, _)| name.as_str());
    let path = design.where_said(TEXT, false, &["boxes", notes.unwrap_or("notes")]);
    told.look.insert("boxes/notes".into(), notes.into());
    told.paths.insert("boxes/notes".into(), path);
}

/// Which pages an element has, whether its name is printed, and where its authors stand.
pub(super) fn of_element(told: &mut LookTold, element: &Element, design: &Design) {
    // Where it has no pages of its own, its name begins where its level, or it alone, says; where nothing is said,
    // where it comes. With pages of its own it begins a page.
    let begins = match &element.pages {
        Some(pages) => Some(pages.begins.unwrap_or_default().max(Begins::Page)),
        None => design.use_of(element.id.as_deref(), [element.like.as_str()], None).and_then(|used| used.begins),
    };
    used(told, element.pages.as_deref(), &element.like, Some(begins.unwrap_or_default()));
    let path = format!("parts/{}", step_of(&element.like));
    let mut part = Part { told, name: "parts", path };
    part.tell("named", element.printed.into());
    part.tell("authors", serde_json::to_value(element.authors).unwrap_or_default());
    if element.is.is_some() {
        of_number(told, &element.like, element.number.is_some(), element.numbered, element.together);
    }
}

/// Whether the name of a level or an other part has a number there, where such a number is shown, and how it stands to
/// the name: said of the level or the part, which the style of its name has no say in.
fn of_number(told: &mut LookTold, id: &str, there: bool, numbered: Shown, together: Together) {
    let path = format!("parts/{}", step_of(id));
    told.look.insert("numbered".into(), there.into());
    told.paths.insert("numbered".into(), format!("{path}/numbered"));
    let mut part = Part { told, name: "parts", path };
    part.tell("numbered", serde_json::to_value(numbered).unwrap_or_default());
    part.tell("together", serde_json::to_value(together).unwrap_or_default());
}

fn used(told: &mut LookTold, pages: Option<&Pages>, like: &str, begins: Option<Begins>) {
    let used = pages.map(|pages| Use {
        page: pages.row[0].clone(),
        then: pages.row[1..].to_vec(),
        begins: begins.or(pages.begins),
        none: pages.none,
    });
    let path = format!("uses/{}", step_of(like));
    Part { told, name: "uses", path }.tell_all(said_of(&used.unwrap_or(Use { begins, ..Use::default() })));
}

fn of_document(book: &Book) -> LookTold {
    let design = &book.design;
    let mut told = LookTold::default();
    of_design(&mut told, design);
    used(&mut told, None, ALL, None);
    if let Some(all) = design.uses.get(ALL) {
        for (name, value) in said_of(all) {
            told.look.insert(format!("uses/{name}"), value);
        }
    }
    for (path, value) in OF_PAGES.iter().flat_map(|name| of_all_pages(design, name)) {
        told.look.insert(path.clone(), value);
        told.paths.insert(path.clone(), path);
    }
    let designs = names_of(design);
    let more = [
        ("single", json!(design.single)),
        ("firstLeft", json!(design.first_left)),
        ("boundRight", json!(design.bound_right)),
        ("levels", json!(design.levels)),
        ("others", json!(design.others)),
        ("colours", json!(design.colours)),
        ("fonts", json!(design.fonts)),
        // Those of pages that there are to choose from, and what the writer called those that they made.
        ("designs", designs.iter().map(|(name, _)| *name).collect()),
        ("designsCalled", designs.iter().filter_map(|(name, called)| Some((*name, (*called)?))).collect()),
    ];
    for (name, value) in more {
        told.look.insert(name.to_owned(), value);
        told.paths.insert(name.to_owned(), name.to_owned());
    }
    told
}

/// What holds of the size or a margin of all pages of a document, with where that is said: in the design that all others
/// are based on; but where none of its own pages has it from there, in each of those that they have it from. What a page of
/// another kind says of itself stands. One that is folded is as wide as its panels, and has its width from nowhere.
fn of_all_pages(design: &Design, name: &str) -> BTreeMap<String, Value> {
    let at = |of: &str| {
        let value = said_of(&design.page(of, false)).remove(name).unwrap_or_default();
        (design.where_said(of, false, &[name]), value)
    };
    let row = Pages::of_all(design).row;
    let has = row.iter().filter(|page| name != "width" || design.page(&page.design, false).panels.is_empty());
    let mut out: BTreeMap<String, Value> = has.map(|page| at(&page.design)).collect();
    let (of_text, _) = at(TEXT);
    if out.contains_key(&of_text) {
        out.retain(|path, _| *path == of_text);
    }
    out
}

/// How a kind looks as the design has it, by itself: a kind of paragraph as a
/// paragraph of it, and a kind of words as words of it in the running text.
/// What is said of it is said of its style, for the whole document.
fn of_kind(book: &Book, style: &str) -> LookTold {
    let design = &book.design;
    let own = &book.flow.read.own;
    let mut said = design.of_kind(style, own);
    if kinds::is_of_words(style, own) {
        // Of the text about them they have nothing that stands about words.
        let about = SIGNS_ABOUT.into_iter().zip(design.about_words(style, own));
        said.extend(about.map(|(name, sign)| (name.to_owned(), sign.into())));
    }
    let mut told = LookTold {
        look: said_of(&design.look(&said)),
        path: Some(format!("styles/{}", step_of(style))),
        ..LookTold::default()
    };
    said_by_name(&mut told, design, &|setting| said.get(setting));
    tell_of_style(&mut told, design, style, &said, &book.flow.read.own);
    told.boxes = boxes_alone_with(book, style);
    told
}

/// The boxes that have text of a style in them, where the running text has none.
fn boxes_alone_with(book: &Book, style: &str) -> BTreeMap<String, Vec<String>> {
    let is_in_text = |item: &Item| item.style == *style && !matches!(item.lane, Lane::Box(_));
    if book.flow.read.items.iter().any(is_in_text) { BTreeMap::new() } else { boxes_with(book, style) }
}

/// What is told of a style itself besides how it looks: the style it is based on, where it is based on one, and a
/// size or the room from line to line that is said as a part of what it would be, as it was said (`scale`).
fn tell_of_style(
    told: &mut LookTold,
    design: &Design,
    style: &str,
    said: &Said,
    own: &[glaukopis_document::kinds::OwnKind],
) {
    if let Some(based) = design.based_on(style, own) {
        told.look.insert("based".into(), based.into());
    }
    for scale in ["scale", "lineScale"] {
        if let Some(part) = said.get(scale).filter(|part| part.is_number()) {
            told.look.insert(scale.into(), part.clone());
        }
    }
}

/// How the number, the name or the first paragraph after the name of a level
/// looks as the design has it, by itself; what is said of it is said of its own
/// style, which is there whether anything was said of it before or not.
fn of_level(book: &Book, id: &str, of: OfLevel) -> LookTold {
    let design = &book.design;
    let own = &book.flow.read.own;
    let name = OfLevel::Name.style(id, design, own);
    let style = of.style(id, design, own);
    let said = match of {
        OfLevel::Name => design.paragraph(&name, 0, own),
        OfLevel::Text => design.paragraph(&style, 0, own),
        // As deep as the level stands, or the level an other part is like: an other part at the top is listed as the first.
        OfLevel::Entry => {
            let deep = design.levels.iter().position(|l| l == id).or_else(|| design.like_of(id)).unwrap_or(0);
            design.paragraph(&style, u32::try_from(deep + 1).unwrap_or(1), own)
        }
        OfLevel::Number => {
            let mut said = design.paragraph(&name, 0, own);
            design.sign(&mut said, &name, own);
            said
        }
        OfLevel::After => {
            let mut said = design.paragraph(ordinary_in(own), 0, own);
            design.words(&mut said, &style, own);
            said
        }
    };
    let mut look = said_of(&design.look(&said));
    // A number is told with the words in it as they are printed, as that of a name is.
    if let Some(sign) = look.get("sign").and_then(Value::as_str) {
        let sign = crate::read::counting::Sign::words(sign, book.flow.read.about.language.as_deref());
        look.insert("sign".into(), sign.into());
    }
    let mut told = LookTold { look, path: Some(format!("styles/{}", step_of(&style))), ..LookTold::default() };
    said_by_name(&mut told, design, &|setting| said.get(setting));
    if of != OfLevel::Number {
        tell_of_style(&mut told, design, &style, &said, own);
    }
    if matches!(of, OfLevel::Number | OfLevel::Name) {
        let part = design.part([id]);
        let numbered = part.numbered.unwrap_or_default();
        let over = told.look.get("signOver") == Some(&true.into());
        let together = part.together.unwrap_or(if over { Together::Over } else { Together::Before });
        of_number(&mut told, id, numbered != Shown::Never, numbered, together);
        // Its number and how it stands before the name are said of the style of the name, also where its own look is asked.
        for setting in ["sign", "signRoom", "signApart"] {
            told.paths.insert(setting.into(), format!("styles/{}/{setting}", step_of(&name)));
        }
    }
    told.boxes = boxes_alone_with(book, &style);
    told
}

fn of_page(book: &Book, number: usize) -> Option<LookTold> {
    let page = book.pages.get(number.checked_sub(1)?)?;
    let name = page.design.as_deref()?;
    let design = book.design_of(page);
    let left = book.at_left(page);
    let all = design.page_with(name, left, book.alone(page).as_ref());
    let mut told = LookTold::default();
    let mut said = said_of(&all);
    said.remove("boxes");
    for (name_, value) in said {
        told.paths.insert(name_.clone(), design.where_said(name, left, &[&name_]));
        told.look.insert(name_, value);
    }
    if let Some(text) = all.boxes.get(TEXT) {
        let said = said_of(text);
        for of in COLUMNS {
            let name_ = format!("boxes/{TEXT}/{of}");
            told.paths.insert(name_.clone(), design.where_said(name, left, &["boxes", TEXT, of]));
            told.look.insert(name_, said.get(of).cloned().unwrap_or_default());
        }
    }
    // How far apart the lines of the text stand, which a page that has no grid gets one of.
    told.look.insert("grid/text".into(), book.flow.read.asides.text.line_spacing.into());
    said_by_name(&mut told, design, &|of| design.said_of_page(name, left, &[of]));
    Some(told)
}

fn of_box(book: &Book, number: usize, of: &str) -> Option<LookTold> {
    let page = book.pages.get(number.checked_sub(1)?)?;
    let name = page.design.as_deref()?;
    let design = book.design_of(page);
    let left = book.at_left(page);
    let there = design.page_with(name, left, book.alone(page).as_ref()).boxes.remove(of)?;
    let mut told = LookTold { path: Some(design.where_said(name, left, &["boxes", of])), ..LookTold::default() };
    for (setting, value) in said_of(&there) {
        told.paths.insert(setting.clone(), design.where_of_box(name, left, of, &setting));
        told.look.insert(setting, value);
    }
    said_by_name(&mut told, design, &|setting| design.said_of_page(name, left, &["boxes", of, setting]));
    Some(told)
}

/// Tells which of the settings are said by the name of a colour or of a font,
/// where `said` is how the design has them.
pub(super) fn said_by_name<'a>(told: &mut LookTold, design: &Design, said: &dyn Fn(&str) -> Option<&'a Value>) {
    for name in NAMED {
        if let Some(of) = said(name).and_then(Value::as_str) {
            name_it(told, name, of, design);
        }
    }
}

/// The same of one, where that name comes to what is there. A ground may have
/// several names in it, and is told as it was said, with all of them.
fn name_it(told: &mut LookTold, setting: &str, said: &str, design: &Design) {
    let kind = setting.to_lowercase();
    let comes_to = if kind.ends_with("ground") {
        Some(said)
            .filter(|said| said.contains('@'))
            .and_then(|said| colour::named(said, &design.colours))
            .map(Value::from)
    } else if kind.ends_with("font") {
        said.strip_prefix('@').and_then(|name| design.font_named(name)).map(|font| json!(font))
    } else {
        let of = &design.colours;
        said.strip_prefix('@').and_then(|name| of.get(name).or_else(|| of.get(TEXT))).map(|of| json!(of))
    };
    let Some(there) = told.look.get(setting) else { return };
    if said.contains('@') && (comes_to.as_ref() == Some(there) || there.as_str() == Some(said)) {
        told.named.insert(setting.to_owned(), said.to_owned());
    }
}

/// All settings that there are, by what they are said of, each with what it
/// is where nobody says it; and of those that are one of some things, which those are.
pub fn known() -> Value {
    let options = |of: &dyn Fn(&str) -> Vec<String>, all: &Said| {
        all.keys().map(|name| (name.clone(), of(name))).filter(|(_, all)| !all.is_empty()).collect::<BTreeMap<_, _>>()
    };
    macro_rules! of {
        ($kind:ty) => {{
            let all = said_of(&<$kind>::default());
            let options = options(&one_of::<$kind>, &all);
            json!({ "usual": all, "options": options })
        }};
    }
    // What is left out where it is nothing is there all the same.
    let mut parts = of!(PartSaid);
    parts["usual"] = json!({
        "called": "", "like": "", "numbered": "never", "again": "", "named": true, "together": "before", "after": "on",
        "heading": "", "text": "", "room": 0, "authors": "nowhere", "byline": ""
    });
    json!({
        "text": of!(Look),
        "picture": of!(Standing),
        "table": of!(Ruled),
        "cell": of!(Celled),
        "page": of!(PageDesign),
        "box": of!(BoxDesign),
        "notes": of!(Notes),
        "contents": of!(Contents),
        "uses": of!(Use),
        "spine": of!(Spine),
        "captions": of!(Captions),
        "parts": parts,
        "numbering": of!(PageNumbers),
    })
}

/// What a setting can be, where it is one of some words: told by what is said where it is none of them.
fn one_of<T: for<'a> Deserialize<'a>>(setting: &str) -> Vec<String> {
    let said = Said::from_iter([(setting.to_owned(), Value::from("?"))]);
    let Err(error) = serde_json::from_value::<T>(Value::Object(said)) else { return Vec::new() };
    let error = error.to_string();
    let Some((_, all)) = error.split_once("expected ") else { return Vec::new() };
    if !error.starts_with("unknown variant") {
        return Vec::new();
    }
    all.split('`').skip(1).step_by(2).map(str::to_owned).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_that_can_be_said_is_known_with_what_it_can_be() {
        let known = known();
        assert_eq!(known["text"]["usual"]["size"], 10.5);
        assert_eq!(known["text"]["options"]["caps"], json!(["none", "small", "upper"]));
        assert_eq!(known["box"]["options"]["carries"].as_array().unwrap().len(), 7);
        assert_eq!(known["picture"]["options"]["tone"], json!(["own", "grey", "ink"]));
        assert!(known["text"]["options"].get("size").is_none());
        assert_eq!(
            known["cell"]["usual"],
            json!({"columnWidth": null, "height": null, "stands": "start", "point": ""})
        );
        assert_eq!(known["cell"]["options"]["stands"], json!(["start", "middle", "end", "justified", "outer"]));
        assert_eq!(known["notes"]["options"]["at"], json!(["foot", "end"]));
    }
}
