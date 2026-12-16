//! The design of a document: its colours and fonts, by their names, and its
//! styles, one for each kind of paragraph and of words.
//!
//! A style is what is said of one kind ([`Said`]), laid over the style it is
//! based on and so down to `text`. Which that is can be said (`based`); else
//! a name of parts is based on what stands before its last part, where that
//! is a style: `heading-2` on `heading`, `caption-figure` on `caption`. Over
//! the style of a thing some steps in is laid that of its depth, where there
//! is one: `item-2`. A paragraph that stands right after another may have
//! more said of it for that: `text-after-heading-1`, whose first letter may
//! be large.
//!
//! How pages are made is said in designs of their own (`sheet.rs`), and which
//! of them an element has in `uses`.
//!
//! What a document is divided into is the document's, and has no name here:
//! the design says its divisions, as many as there are, and which of them an
//! element is follows from what it stands in (`order.rs`). All that goes by how
//! deep an element stands can go by its division too, and what is said of the
//! division wins: its pages (`uses`), the style of its name and of its text
//! (`parts`), where notes are counted anew (`again`), and what stands right
//! after its name, `text-after-heading-` and the name of the division.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::colour;
use super::settings::{Look, Said, asked, more, over, scale_of};
use super::sheet::{Use, same_name};
use crate::document::kinds::{self, OwnKind};
use crate::document::{NotePlace, Side};
use crate::templates::kinds as parts;

/// What a style is based on when nothing else is said.
pub const TEXT: &str = "text";

/// What a style, or a design of pages, is said to be based on.
const BASED: &str = "based";

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Design {
    /// Colours by name, said elsewhere as `@name`.
    pub colours: BTreeMap<String, String>,
    /// Families of fonts by name, said elsewhere as `@name`.
    pub fonts: BTreeMap<String, String>,
    pub styles: BTreeMap<String, Said>,
    /// What the document is divided into, from the outermost in, each by the
    /// name of a part that an element can be.
    pub divisions: Vec<DivisionSaid>,
    /// The designs of pages, by name: what is said of each over `text` (`sheet.rs`).
    pub pages: BTreeMap<String, Said>,
    /// Which designs the pages of an element have, by what it is: `level-1`
    /// for one that has its name at that depth, the name of a part or of a
    /// division, `#` and the id of one element; `all` for what is under none
    /// of them. One said to be null has none: so an option of a type, or a
    /// change of the writer's, lets go of what is under it.
    #[serde(deserialize_with = "uses_said")]
    pub uses: BTreeMap<String, Use>,
    /// Every page stands alone, and none faces another.
    pub single: bool,
    /// What holds for an element that is a part of a kind, a dedication, an
    /// appendix, or a part of the writer's own, or a division, by its name.
    pub parts: BTreeMap<String, PartSaid>,
    /// The numbers of lines, where the text does not say.
    pub lines: LineNumbers,
    pub notes: Notes,
    pub contents: Contents,
    /// The labels of what has none said of its own.
    pub labels: Labels,
    /// The spine of the book that a cover is for, which a panel of its pages can be.
    pub spine: Spine,
}

/// How wide the spine of a book is: as said, or of the leaves of its pages, each as thick as said or as paper of its
/// weight is. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Spine {
    /// How many pages the book has.
    pub pages: u32,
    /// The weight of its paper, in grams to a square metre.
    pub paper: f64,
    /// How thick one leaf is, where that is known.
    pub thickness: Option<f64>,
    /// How wide the spine is, whatever the pages come to.
    pub width: Option<f64>,
}

impl Default for Spine {
    fn default() -> Self {
        Spine { pages: 0, paper: 80.0, thickness: None, width: None }
    }
}

/// How thick a leaf of paper of 80 grams to the square metre is: a tenth of a millimetre, in points.
const LEAF_OF_80: f64 = 72.0 / 25.4 / 10.0;

impl Spine {
    /// How wide it is: as said, or as thick as the leaves of the book are together.
    pub fn width(&self) -> f64 {
        if let Some(width) = self.width.filter(|l| l.is_finite() && *l >= 0.0) {
            return width;
        }
        self.pages.div_ceil(2) as f64 * self.leaf()
    }

    /// How thick a leaf is: as said, or as paper of its weight is.
    pub fn leaf(&self) -> f64 {
        let paper = if self.paper.is_finite() { self.paper.max(0.0) } else { 0.0 };
        self.thickness.filter(|l| l.is_finite() && *l >= 0.0).unwrap_or(LEAF_OF_80 * paper / 80.0)
    }
}

/// A design as a type of the writer's own holds it, and what of the
/// document's pages alone it has not ([`Design::for_type`]).
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ForType {
    pub design: Value,
    /// Changes by their paths, which give the pages as they were.
    pub kept: Said,
}

/// One of the divisions of a document, said by its name alone or with more.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(from = "DivisionRead")]
pub struct DivisionSaid {
    /// The name of a part, one that comes with the program or the writer's own.
    pub name: String,
    /// An element is one only where the writer says so, and none is by where it stands.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub said: bool,
    /// They are counted on through what they stand in, and do not begin again there.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub through: bool,
    /// An element without a name is one too by where it stands, as a chapter
    /// that has no more than its number.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub nameless: bool,
}

/// The same as it is written.
#[derive(Deserialize)]
#[serde(untagged)]
enum DivisionRead {
    Name(String),
    More {
        name: String,
        #[serde(default)]
        said: bool,
        #[serde(default)]
        through: bool,
        #[serde(default)]
        nameless: bool,
    },
}

impl From<DivisionRead> for DivisionSaid {
    fn from(read: DivisionRead) -> Self {
        match read {
            DivisionRead::Name(name) => DivisionSaid { name, ..DivisionSaid::default() },
            DivisionRead::More { name, said, through, nameless } => DivisionSaid { name, said, through, nameless },
        }
    }
}

/// What is said of a part of a kind; what is not said is as in the kind it is based on.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PartSaid {
    /// Whether its name is printed over it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub named: Option<bool>,
    /// The style of its name, where it is another than that of a heading of its level.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub heading: Option<String>,
    /// The style of its text.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    /// Where the authors of such an element stand, as its own Document
    /// properties say them: nowhere where nothing is said.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub authors: Option<AuthorsAt>,
    /// The style of the line of its authors, where it is another than `byline`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub byline: Option<String>,
}

/// Where the authors of an element stand, of its name.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum AuthorsAt {
    Under,
    Over,
    Nowhere,
}

/// The style of the line of an element's authors where its part says none.
pub const BYLINE: &str = "byline";

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LineNumbers {
    pub every: u32,
    pub side: Side,
    /// Every line of the running text is counted, anew on each page, whatever the text says of itself.
    pub pages: bool,
}

impl Default for LineNumbers {
    fn default() -> Self {
        LineNumbers { every: 5, side: Side::Left, pages: false }
    }
}

/// How the notes are counted, where they stand, and how they do at the foot of
/// a page: what a note looks like itself is said by its style, `note` at the
/// foot and `endnote` at the end. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Notes {
    /// Where they are counted from 1 again.
    pub again: DownTo,
    /// At the foot of the page, or at the end. What the writer says of one
    /// note holds over it: such a one is counted by itself, and has a style of
    /// its own, `note-apart` or `endnote-apart`.
    pub at: NotePlace,
    /// At the end of what those at the end stand: of every element so deep or
    /// less deep, or of every one that is a division or one over it; 0 for the
    /// end of the document.
    pub ends: DownTo,
    /// The words over those at the end, where `@` and a name is a word of the
    /// document's language; none where it is empty.
    pub title: String,
    /// A note at the foot has no sign in the text, and is called by the number
    /// of the line it is to, as the lines of the page are counted.
    pub lines: bool,
    /// The least room between the text and the line over the notes.
    pub before: f64,
    /// The line over them: how long it is, and how thick; nought for none.
    pub line: f64,
    pub line_width: f64,
    pub line_colour: String,
    /// Between that line and the first of them.
    pub after: f64,
    /// Those at the foot stand after one another, each on the line where the one before it ends,
    /// so far from that as the style of notes says of what comes after one (`runRoom`).
    pub together: bool,
    /// The most of the height of the page that notes are given which can be
    /// divided, where there is text to stand over them; in parts of one.
    pub most: f64,
}

/// How far down in the document something goes: where notes are counted from
/// 1 again, at the end of what they stand, and what a contents has.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum DownTo {
    /// Every element so deep or less deep; 0 for none, but the document itself.
    Depth(u8),
    /// Every one that is this division or one over it, by its name, and what
    /// stands beside those and is none, as a preface.
    Division(String),
}

impl Default for DownTo {
    fn default() -> Self {
        DownTo::Depth(0)
    }
}

impl From<u8> for DownTo {
    fn from(depth: u8) -> Self {
        DownTo::Depth(depth)
    }
}

impl From<&str> for DownTo {
    fn from(division: &str) -> Self {
        DownTo::Division(division.to_owned())
    }
}

/// The label that every image, table and formula has of which nothing else is
/// said: `figure`, `table`, `equation`, a label of the writer's own by its name,
/// or none where it is empty, as it is in every type.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Labels {
    pub figure: String,
    pub table: String,
    pub equation: String,
}

/// What is told of in a contents. Said within the element of one contents, it
/// holds for that alone (`within.rs`): so a book of songs has one of titles and
/// one of first lines.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Contents {
    /// The elements whose names are in it.
    pub upto: DownTo,
    /// What it says of each.
    pub lists: Lists,
    /// In which order they stand.
    pub order: Order,
    /// Only the elements that are this part or this division, by its name,
    /// however deep they stand; all as deep as `upto` says where it is empty.
    pub of: String,
}

impl Default for Contents {
    fn default() -> Self {
        Contents { upto: DownTo::Depth(3), lists: Lists::default(), order: Order::default(), of: String::new() }
    }
}

impl Contents {
    /// It asks what a program that makes a contents of the names of a document
    /// by itself cannot do, as Word and Writer do: so it is written out as it
    /// stands on the pages.
    pub fn is_own(&self) -> bool {
        self.lists != Lists::Names || self.order != Order::Document || !self.of.trim().is_empty()
    }
}

/// What a contents says of an element.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Lists {
    /// Its name.
    #[default]
    Names,
    /// Its first words: the first line of verse, or as many words as have room
    /// in one line of the entry.
    Words,
    /// Its name, or its first words where it has none.
    Both,
}

/// The order of the entries of a contents.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Order {
    /// That of the document.
    #[default]
    Document,
    /// That of the alphabet of the document's language.
    Alphabet,
}

impl Default for Notes {
    fn default() -> Self {
        Notes {
            again: DownTo::default(),
            at: NotePlace::Foot,
            ends: DownTo::default(),
            title: "@notes".into(),
            lines: false,
            before: 7.0,
            line: 56.0,
            line_width: 0.4,
            line_colour: "@text".into(),
            after: 5.0,
            together: false,
            most: 0.75,
        }
    }
}

impl Design {
    /// A plain design, for a document that has none.
    pub fn plain() -> Design {
        Design::deserialize(&Design::plain_said()).expect("the plain design is a design")
    }

    /// The same, as it is said.
    pub fn plain_said() -> Value {
        serde_json::from_str(include_str!("plain.json")).expect("the plain design is JSON")
    }

    /// A design with changes laid on it, each at its path in it:
    /// `styles/text/size`, where `~1` in a name is a `/` and `~0` a `~`. A
    /// null is a value like another: it lets go of a box, or of what a style
    /// is based on says. One that cannot be read is left out, and the rest
    /// hold. Gives back the paths of those that were left out.
    pub fn changed(mut said: Value, changes: &Said) -> serde_json::Result<(Design, Vec<String>)> {
        if changes.is_empty() {
            return Ok((Design::deserialize(&said)?, Vec::new()));
        }
        let mut all = said.clone();
        if changes.iter().all(|(path, value)| put_at(&mut all, path, value))
            && let Ok(design) = Design::deserialize(&all)
        {
            return Ok((design, Vec::new()));
        }
        // Some of them cannot be read: one after another, those that can.
        let mut design = Design::deserialize(&said)?;
        let mut left_out = Vec::new();
        for (path, value) in changes {
            let mut with = said.clone();
            match put_at(&mut with, path, value).then(|| Design::deserialize(&with)) {
                Some(Ok(read)) => (said, design) = (with, read),
                _ => left_out.push(path.clone()),
            }
        }
        Ok((design, left_out))
    }

    /// A design with several sets of changes, each laid on what those before it came to.
    pub fn with(said: Value, changes: &[Said]) -> serde_json::Result<(Design, Vec<String>)> {
        let mut design = Design::deserialize(&said)?;
        let (mut said, mut left_out) = (said, Vec::new());
        for changes in changes.iter().filter(|changes| !changes.is_empty()) {
            let (now, left) = Design::changed(said, changes)?;
            said = serde_json::to_value(&now)?;
            design = now;
            left_out.extend(left);
        }
        Ok((design, left_out))
    }

    /// A design with what a document says otherwise laid in, as a type of the
    /// writer's own holds it whole (step 22 of the typesetting): all that is
    /// said of the document, without what is of this document's pages alone.
    /// The designs of pages that are one page's own, laid by hand, go, and
    /// with them their places in the lists of pages, where the first page
    /// keeps the design its own was made on; so goes what is said of the pages
    /// of one element by its id (`uses` by `#`), which another document has
    /// not. The designs made of a page by a name are kept. What went is given
    /// back too, as changes by their paths, for the document to keep: laid
    /// over the design of the type, they give its pages as they were.
    pub fn for_type(said: Value, changes: &[Said]) -> serde_json::Result<ForType> {
        let (mut design, _) = Design::with(said, changes)?;
        let own: Vec<String> = design.pages.keys().filter(|name| design.is_own(name)).cloned().collect();
        let based = |name: &str| {
            let said = design.pages.get(name).and_then(|said| said.get(BASED)).and_then(Value::as_str);
            let made_on = said.filter(|based| !based.trim().is_empty() && !own.iter().any(|o| o == based));
            made_on.unwrap_or(TEXT).to_owned()
        };
        let mut uses = design.uses.clone();
        uses.retain(|key, _| !key.starts_with('#'));
        for one in uses.values_mut() {
            if own.contains(&one.page) {
                one.page = based(&one.page);
            }
            let last = one.then.last().filter(|name| own.contains(name)).map(|name| based(name));
            one.then.retain(|name| !own.contains(name));
            if one.then.is_empty()
                && let Some(last) = last
            {
                one.then.push(last);
            }
        }
        let mut kept = Said::new();
        for name in &own {
            kept.insert(format!("pages/{}", step_of(name)), design.pages[name].clone().into());
        }
        for (key, was) in &design.uses {
            if uses.get(key) != Some(was) {
                kept.insert(format!("uses/{}", step_of(key)), serde_json::to_value(was)?);
            }
        }
        design.uses = uses;
        design.pages.retain(|name, _| !own.contains(name));
        Ok(ForType { design: serde_json::to_value(&design)?, kept })
    }

    /// The name of the style of a kind at a depth: that of the depth, or of
    /// the nearest above it, or the kind's own. A heading one level down is
    /// `heading-1`.
    pub fn at_depth(&self, kind: &str, depth: u32) -> String {
        (1..=depth.min(99))
            .rev()
            .map(|n| format!("{kind}-{n}"))
            .find(|name| self.styles.contains_key(name))
            .unwrap_or_else(|| kind.to_owned())
    }

    /// The style another is based on; none of `text`, and none that comes back to itself.
    fn base(&self, style: &str, own: &[OwnKind]) -> Option<String> {
        if style == TEXT {
            return None;
        }
        if let Some(based) = self.styles.get(style).and_then(|s| s.get(BASED)).and_then(Value::as_str) {
            return Some(based.to_owned());
        }
        if let Some(kind) = own.iter().find(|k| k.id == style) {
            return Some(if kind.based_on.is_empty() { TEXT.into() } else { kinds::renamed(&kind.based_on).into() });
        }
        if let Some(entry) = kinds::entry_of(style) {
            return Some(entry.based_on.unwrap_or(TEXT).into());
        }
        let before = style.rsplit_once('-').map(|(before, _)| before);
        Some(before.filter(|b| self.styles.contains_key(*b)).unwrap_or(TEXT).to_owned())
    }

    /// The style and those it is based on, the nearest first, `text` not among them.
    fn chain(&self, style: &str, own: &[OwnKind]) -> Vec<String> {
        let mut out: Vec<String> = Vec::new();
        let mut at = Some(style.to_owned());
        while let Some(name) = at.filter(|n| n != TEXT && !out.contains(n)) {
            at = self.base(&name, own);
            out.push(name);
        }
        out
    }

    /// Lays what one style says itself, and nothing of what it is based on.
    pub fn lay(&self, under: &mut Said, style: &str) {
        if let Some(said) = self.styles.get(style) {
            over(under, said);
            under.remove(BASED);
        }
    }

    /// All that is said of a paragraph of a style, so deep: 0 for one whose depth is nothing to it.
    pub fn paragraph(&self, style: &str, depth: u32, own: &[OwnKind]) -> Said {
        let mut said = Said::new();
        self.lay(&mut said, TEXT);
        for name in self.chain(style, own).iter().rev() {
            self.lay(&mut said, name);
            let deeper = self.at_depth(name, depth);
            if deeper != *name {
                self.lay(&mut said, &deeper);
            }
        }
        said
    }

    /// Lays the style of some words over what they stand in: what the style
    /// says itself, and nothing of the text it is at last based on.
    pub fn words(&self, under: &mut Said, style: &str, own: &[OwnKind]) {
        for name in self.chain(style, own).iter().rev() {
            self.lay(under, name);
        }
    }

    /// All that is said of a kind by itself: a kind of paragraph as a paragraph
    /// of it, and a kind of words as words of it in the running text.
    pub fn of_kind(&self, style: &str, own: &[OwnKind]) -> Said {
        let words = own.iter().find(|k| k.id == style).map_or_else(
            || kinds::entry_of(style).is_some_and(|e| e.family == kinds::Family::Words),
            |k| k.family == kinds::Family::Words,
        );
        if !words {
            return self.paragraph(style, 0, own);
        }
        let mut said = self.paragraph(TEXT, 0, own);
        self.words(&mut said, style, own);
        said
    }

    /// Lays what is said of the sign before a paragraph of a style: what
    /// stands under its name and `-sign`, or under that of a style it is
    /// based on.
    pub fn sign(&self, under: &mut Said, style: &str, own: &[OwnKind]) {
        for name in self.chain(style, own).iter().rev() {
            self.lay(under, &format!("{name}-sign"));
        }
    }

    /// What was said as a look, with the names of fonts and colours looked up.
    pub fn look(&self, said: &Said) -> Look {
        let mut look = Look::read(said);
        for font in [&mut look.font, &mut look.drop_font] {
            named(font, &self.fonts);
        }
        for colour in [&mut look.colour, &mut look.drop_colour] {
            named(colour, &self.colours);
        }
        self.name_colours(&mut look.border);
        self.name_colours(&mut look.behind);
        // What is behind words is of one colour, as they are.
        look.behind = look.behind.filter(|behind| colour::read(behind).is_some());
        self.name_ground(&mut look.ground);
        look
    }

    pub(crate) fn name_colour(&self, colour: &mut String) {
        named(colour, &self.colours);
    }

    /// A colour that is said by its name, looked up.
    pub(super) fn name_colours(&self, colour: &mut Option<String>) {
        if let Some(colour) = colour {
            named(colour, &self.colours);
        }
    }

    /// The same of a ground, which may name several and shade between them. What is none is as if nothing were said.
    pub(crate) fn name_ground(&self, ground: &mut Option<String>) {
        *ground = ground.take().and_then(|said| colour::named(&said, &self.colours));
    }

    /// How the notes stand, with the name of the colour looked up.
    pub fn foot(&self) -> Notes {
        let mut notes = self.notes.clone();
        named(&mut notes.line_colour, &self.colours);
        notes
    }

    /// Which of the divisions has a name, however that is written.
    pub fn division(&self, name: &str) -> Option<usize> {
        self.divisions.iter().position(|d| same_name(&d.name, name))
    }

    /// Whether something is said of a part by its name: how its name or its
    /// text looks, its pages, or that a box carries it.
    pub fn speaks_of(&self, part: &str) -> bool {
        let boxes = |of: Option<&Value>| {
            of.and_then(Value::as_object).is_some_and(|all| {
                let carried = all.values().filter_map(|of| of.get("carries")?.get("part")?.as_str());
                carried.into_iter().any(|name| same_name(name, part))
            })
        };
        self.parts.keys().chain(self.uses.keys()).any(|name| same_name(name, part))
            || self
                .pages
                .values()
                .any(|page| boxes(page.get("boxes")) || boxes(page.get("left").and_then(|left| left.get("boxes"))))
    }

    /// The styles of the design that a paragraph can be set in, as a box sets
    /// the text it carries in one (`textStyle`): every style it says, but those
    /// that are of words, or based on one that is, and the signs before a
    /// paragraph (`sign`); in the order of their names. Known by what the engine
    /// does with each, and never by what a style is called.
    pub fn text_styles(&self, own: &[OwnKind]) -> Vec<String> {
        let of_words = |name: &str| {
            OF_WORDS.contains(&name)
                || kinds::entry_of(name).is_some_and(|e| e.family == kinds::Family::Words)
                || own.iter().any(|k| k.id == name && k.family == kinds::Family::Words)
        };
        let sign = |name: &str| {
            name.strip_suffix("-sign").is_some_and(|of| self.styles.contains_key(of) || kinds::entry_of(of).is_some())
        };
        let words = |name: &str| self.chain(name, own).iter().any(|n| of_words(n));
        self.styles.keys().filter(|name| !sign(name) && !words(name)).cloned().collect()
    }

    /// The name of a style as the design has it, however it is written here;
    /// none where nothing is said of it.
    pub fn style_named(&self, name: &str) -> Option<&str> {
        let same = || self.styles.keys().find(|n| same_name(n, name));
        self.styles.get_key_value(name).map(|s| s.0).or_else(same).map(String::as_str)
    }

    /// What holds for a part, by the names it has: that which the writer gave
    /// it, the kind it is of and the division it is, with what the kind that
    /// is based on says.
    pub fn part<'a>(&self, names: impl IntoIterator<Item = &'a str>) -> PartSaid {
        let mut out = PartSaid::default();
        for name in with_bases(names) {
            if let Some(said) = by_name(&self.parts, name) {
                out.named = out.named.or(said.named);
                out.heading = out.heading.or_else(|| said.heading.clone());
                out.text = out.text.or_else(|| said.text.clone());
                out.authors = out.authors.or(said.authors);
                out.byline = out.byline.or_else(|| said.byline.clone());
            }
        }
        out
    }

    /// Which pages an element has, where something is said of that: of the
    /// part or the division it is, or of those whose names are so deep; with
    /// what is said of it alone over that.
    pub fn use_of<'a>(
        &self,
        id: Option<&str>,
        names: impl IntoIterator<Item = &'a str>,
        level: Option<u8>,
    ) -> Option<Use> {
        let one = id.and_then(|id| self.uses.get(&format!("#{id}")));
        let part = with_bases(names).into_iter().find_map(|name| by_name(&self.uses, name));
        let all = part.or_else(|| self.uses.get(&format!("level-{}", level?)));
        match (one, all) {
            (Some(one), Some(all)) => Some(one.over(all)),
            (one, all) => one.or(all).cloned(),
        }
    }
}

/// Names of parts, each kind followed by those it is based on.
fn with_bases<'a>(names: impl IntoIterator<Item = &'a str>) -> Vec<&'a str> {
    let mut out = Vec::new();
    for name in names {
        let mut at = Some(name);
        while let Some(name) = at.filter(|n| !out.contains(n)) {
            out.push(name);
            at = parts::entry_of(name).and_then(|e| e.based_on);
        }
    }
    out
}

fn by_name<'a, T>(of: &'a BTreeMap<String, T>, name: &str) -> Option<&'a T> {
    of.get(name).or_else(|| of.iter().find(|(n, _)| same_name(n, name)).map(|(_, said)| said))
}

/// A name as it stands in the path of a change.
pub fn step_of(name: &str) -> String {
    name.replace('~', "~0").replace('/', "~1")
}

/// Puts a value at a path, with what is not there yet on the way to it: what
/// was asked to be more is so much more than what is there, and a size that is
/// fixed is that, and no part of another. Says whether it could: not where
/// there is something else on the way.
fn put_at(of: &mut Value, path: &str, value: &Value) -> bool {
    let mut at = of;
    let mut names = path.split('/').map(|name| name.replace("~1", "/").replace("~0", "~")).peekable();
    while let Some(name) = names.next() {
        let Value::Object(there) = at else { return false };
        if names.peek().is_none() {
            if let Some(scale) = scale_of(&name).filter(|_| value.is_number()) {
                there.remove(scale);
            }
            let value = asked(value).map_or_else(|| value.clone(), |by| more(there.get(&name), by));
            there.insert(name, value);
            return true;
        }
        at = there.entry(name).or_insert_with(|| Said::new().into());
    }
    false
}

/// The styles the engine lays over words it sets or marks, and never over a
/// paragraph by itself: the marks of words (`MARKS` in `reading.rs`, but for
/// `code`, which is a kind of paragraph too), and what it puts among words of
/// its own, the numbers of lines and notes, the words beside a line, a formula
/// and a mark of where a page of an edition begins.
pub(crate) const OF_WORDS: [&str; 14] = [
    "lead",
    "link",
    "smallcaps",
    "underline",
    "strike",
    "sup",
    "sub",
    "strong",
    "em",
    "line-number",
    "line-margin",
    "formula",
    "refmark",
    "note-call",
];

/// What one design says otherwise laid over another, name by name, both as
/// they are written. A null is a value like another: it lets go of a box, or
/// of what a style is based on says. What a box carries, and what a row of
/// things says, is one thing or another, and no mixture of them; and a size
/// that is said is that, and no part of another.
pub fn laid_over(under: &Value, said: &Value) -> Value {
    let (Value::Object(under), Value::Object(said)) = (under, said) else { return said.clone() };
    let mut out = under.clone();
    for (name, value) in said {
        if let Some(scale) = scale_of(name).filter(|scale| value.is_number() && !said.contains_key(*scale)) {
            out.remove(scale);
        }
        let with = match out.get(name) {
            Some(there) if name != "carries" => laid_over(there, value),
            _ => value.clone(),
        };
        out.insert(name.clone(), with);
    }
    out.into()
}

/// The pages that elements have by what they are, without those said to be none.
fn uses_said<'de, D: serde::Deserializer<'de>>(read: D) -> Result<BTreeMap<String, Use>, D::Error> {
    let said: BTreeMap<String, Option<Use>> = Deserialize::deserialize(read)?;
    Ok(said.into_iter().filter_map(|(name, used)| Some((name, used?))).collect())
}

/// What is said by a name is what stands under it.
fn named(value: &mut String, of: &BTreeMap<String, String>) {
    if let Some(name) = value.strip_prefix('@') {
        *value = of.get(name).or_else(|| of.get(TEXT)).cloned().unwrap_or_default();
    }
}

#[cfg(test)]
mod tests {
    use super::super::counting::Sign;
    use super::super::figure::Standing;
    use super::super::sheet::BoxDesign;
    use super::super::table::Ruled;
    use super::*;
    use serde_json::json;

    fn design(v: Value) -> Design {
        serde_json::from_value(v).unwrap()
    }

    #[test]
    fn a_style_is_laid_over_what_it_is_based_on() {
        let d = design(json!({
            "fonts": {"text": "Alpha", "heading": "Beta"},
            "colours": {"red": "#aa0000"},
            "styles": {
                "text": {"font": "@text", "size": 10, "indentFirst": 12},
                "heading": {"font": "@heading", "weight": 700, "indentFirst": 0},
                "heading-2": {"size": 14},
                "aside": {"based": "quote", "colour": "@red", "scale": 0.5},
                "quote": {"size": 8, "italic": true},
            }
        }));
        let look = |style: &str| d.look(&d.paragraph(style, 0, &[]));
        assert_eq!((look("text").font.as_str(), look("text").size), ("Alpha", 10.0));
        let h = look("heading-2");
        assert_eq!((h.font.as_str(), h.size, h.weight, h.indent_first), ("Beta", 14.0, 700, 0.0));
        let a = look("aside");
        assert_eq!((a.size, a.italic, a.colour.as_str(), a.indent_first), (4.0, true, "#aa0000", 12.0));
        // What is not known is text, and what is based on itself ends.
        assert_eq!(look("nothing"), look("text"));
        let round = design(json!({"styles": {"a": {"based": "b", "size": 3}, "b": {"based": "a", "weight": 300}}}));
        assert_eq!(round.look(&round.paragraph("a", 0, &[])).size, 3.0);
    }

    #[test]
    fn pages_of_their_own_are_let_go_by_a_null() {
        let under = json!({"uses": {"poem": {"page": "opening", "then": ["text"]}, "part": {"page": "quiet"}}});
        let none = laid_over(&under, &json!({"uses": {"poem": null}}));
        let d = design(none.clone());
        assert!(!d.uses.contains_key("poem") && d.uses["part"].page == "quiet");
        let changes = json!({"uses/part": null}).as_object().cloned().unwrap();
        let (d, left_out) = Design::changed(none, &changes).unwrap();
        assert!(d.uses.is_empty() && left_out.is_empty());
        // A box said to be null is still let go of on that page, and nowhere else.
        let quiet = json!({"pages": {"quiet": {"boxes": {"number": null}}}});
        let d = design(laid_over(&json!({"pages": {"text": {"boxes": {"number": {"top": -20}}}}}), &quiet));
        assert!(d.pages["quiet"]["boxes"]["number"].is_null() && d.pages["text"]["boxes"]["number"].is_object());
    }

    #[test]
    fn changes_are_laid_on_a_design_by_their_paths() {
        let said = json!({
            "colours": {"a/b": "#111111"},
            "styles": {"text": {"size": 10}, "quote": {"size": 9}},
            "pages": {"text": {"boxes": {"number": {"carries": {"words": "{page}"}}}}}
        });
        let changes = |v: Value| v.as_object().cloned().unwrap();
        let (d, left_out) = Design::changed(
            said.clone(),
            &changes(json!({
                "styles/text/size": 11,
                "styles/new one/italic": true,
                "colours/a~1b": "#222222",
                "colours/a~01b": "#333333",
                "pages/text/boxes/number": null,
                "single": true,
            })),
        )
        .unwrap();
        assert!(left_out.is_empty(), "{left_out:?}");
        assert_eq!((&d.styles["text"]["size"], &d.styles["new one"]["italic"]), (&json!(11), &json!(true)));
        assert_eq!((d.colours["a/b"].as_str(), d.colours["a~1b"].as_str()), ("#222222", "#333333"));
        assert!(d.single && !d.page(TEXT, false).boxes.contains_key("number"));
        // What cannot be read is left out, and nothing else with it.
        let (d, left_out) = Design::changed(
            said.clone(),
            &changes(
                json!({"lines/every": "often", "notes": 3, "styles/text/size/x": 1, "": 1, "styles/quote/size": 8}),
            ),
        )
        .unwrap();
        assert_eq!((&d.styles["text"]["size"], &d.styles["quote"]["size"]), (&json!(10), &json!(8)));
        assert_eq!((d.lines.every, d.notes), (5, Notes::default()));
        assert_eq!(left_out.len(), 3, "{left_out:?}");
        assert!(Design::changed(json!({"styles": 3}), &Said::new()).is_err());
    }

    #[test]
    fn a_size_that_is_fixed_is_no_part_of_another() {
        let said = json!({"styles": {
            "text": {"size": 10, "lineSpacing": 14},
            "quote": {"scale": 0.9, "lineScale": 0.5},
        }});
        let of = |changes: &[Value]| {
            let changes: Vec<Said> = changes.iter().map(|c| c.as_object().unwrap().clone()).collect();
            let (d, left_out) = Design::with(said.clone(), &changes).unwrap();
            assert!(left_out.is_empty());
            let look = d.look(&d.paragraph("quote", 0, &[]));
            (look.size, look.line_spacing)
        };
        assert_eq!(of(&[]), (9.0, 7.0));
        assert_eq!(of(&[json!({"styles/text/size": 20, "styles/text/lineSpacing": {"by": 2}})]), (18.0, 8.0));
        assert_eq!(of(&[json!({"styles/quote/size": {"by": 0.5}, "styles/quote/lineSpacing": 12})]), (9.5, 12.0));
        let more = json!({"styles/quote/size": {"by": 0.5}});
        assert_eq!(of(&[json!({"styles/quote/size": 12, "styles/text/size": 20}), more]), (12.5, 7.0));
    }

    #[test]
    fn what_a_design_says_otherwise_is_laid_over_another_name_by_name() {
        let under = json!({"styles": {"note": {"scale": 0.8, "align": "start"}}, "divisions": ["act", "scene"]});
        let said =
            json!({"styles": {"note": {"size": 8, "align": null}, "quote": {"scale": 0.9}}, "divisions": ["poem"]});
        let both =
            json!({"styles": {"note": {"size": 8, "align": null}, "quote": {"scale": 0.9}}, "divisions": ["poem"]});
        assert_eq!(laid_over(&under, &said), both);
        let part = json!({"styles": {"note": {"size": 8, "scale": 0.5}}});
        assert_eq!(laid_over(&under, &part)["styles"]["note"], json!({"size": 8, "scale": 0.5, "align": "start"}));
        let of = |carries: Value| json!({"boxes": {"head": {"carries": carries, "top": 3}}});
        assert_eq!(laid_over(&of(json!({"part": "x"})), &of(json!({"words": "y"}))), of(json!({"words": "y"})));
    }

    #[test]
    fn divisions_are_said_by_their_names_alone_or_with_more() {
        let said = json!({
            "divisions": [{"name": "Part", "said": true}, "Chapter", {"name": "section", "through": true}],
            "notes": {"again": "chapter"},
            "styles": {"text-after-heading-Chapter": {"dropLines": 3}}
        });
        let d = design(said);
        let of = |name: &str, said, through| DivisionSaid { name: name.into(), said, through, nameless: false };
        assert_eq!(d.divisions, [of("Part", true, false), of("Chapter", false, false), of("section", false, true)]);
        assert_eq!([" chapter", "SECTION", "act"].map(|name| d.division(name)), [Some(1), Some(2), None]);
        assert_eq!(d.style_named("text-after-heading-chapter"), Some("text-after-heading-Chapter"));
        assert_eq!((&d.notes.again, design(json!({"notes": {"again": 2}})).notes.again), (&"chapter".into(), 2.into()));
        // It is the same when it is written and read again.
        assert_eq!(design(serde_json::to_value(&d).unwrap()), d);
        // It is changed by its path as anything else, whole.
        let changes = json!({"divisions": ["act", "scene"], "notes/again": "scene"});
        let (d, left_out) = Design::changed(json!({}), changes.as_object().unwrap()).unwrap();
        assert!(left_out.is_empty() && d.divisions.len() == 2 && d.notes.again == "scene".into());
        assert!(Design::plain().divisions.is_empty());
    }

    #[test]
    fn a_kind_of_the_writers_own_is_as_what_it_is_based_on() {
        let d = Design::plain();
        let own = [OwnKind { id: "k1".into(), based_on: "quote".into(), ..Default::default() }];
        assert_eq!(d.paragraph("k1", 0, &own), d.paragraph("quote", 0, &own));
        // Words of a kind take nothing of the text at the foot of it.
        let mut said = d.paragraph("heading-1", 0, &[]);
        d.words(&mut said, "title", &[]);
        let look = d.look(&said);
        assert_eq!((look.size, look.italic), (18.0, true));
    }

    #[test]
    fn a_depth_has_its_own_style_or_the_nearest_above() {
        let d = Design::plain();
        assert_eq!(d.at_depth("item", 1), "item");
        assert_eq!(d.at_depth("item", 4), "item-2");
        assert_eq!(d.at_depth("heading", 6), "heading-4");
        assert_eq!(d.at_depth("quote", 3), "quote");
        let sign = |kind: &str, depth: u32| d.look(&d.paragraph(kind, depth, &[])).sign;
        assert_eq!((sign("item", 2).as_str(), sign("numbered", 2).as_str()), ("–", "a."));
        assert_eq!((sign("heading", 2).as_str(), sign("numbered", 9).as_str()), ("1.1", "i."));
        assert_eq!(d.part(["epigraph"]).named, Some(false), "as the page of its own it is based on");
    }

    #[test]
    fn every_name_and_every_setting_of_the_plain_design_is_one() {
        let d = Design::plain();
        let mut known = serde_json::to_value(Look { between: Some(0.0), ..Look::default() }).unwrap();
        // What only a picture and a table have.
        for more in [serde_json::to_value(Standing::default()), serde_json::to_value(Ruled::default())] {
            known.as_object_mut().unwrap().extend(more.unwrap().as_object().unwrap().clone());
        }
        for (name, said) in &d.styles {
            for (setting, value) in said {
                let known = known.get(setting).is_some() || ["based", "scale", "lineScale"].contains(&setting.as_str());
                assert!(known, "{name}: {setting}");
                for of in [&d.fonts, &d.colours] {
                    let at = value.as_str().and_then(|v| v.strip_prefix('@')).filter(|_| setting != "sign");
                    if let Some(at) = at.filter(|_| (setting == "font") == std::ptr::eq(of, &d.fonts)) {
                        assert!(of.contains_key(at), "{name}: {at}");
                    }
                }
            }
            // A word in a sign is one the program has.
            if let Some(sign) = said.get("sign").and_then(Value::as_str) {
                let whole = Sign::read(sign, Some("en")).write(&[1]).whole;
                assert!(!whole.contains("document-") && !whole.contains('@'), "{name}: {whole}");
            }
            if let Some(based) = said.get("based").and_then(Value::as_str) {
                assert!(d.styles.contains_key(based), "{name}: {based}");
            }
        }
        let said: Value = serde_json::from_str(include_str!("plain.json")).unwrap();
        let notes = serde_json::to_value(&d.notes).unwrap();
        assert!(said["notes"].as_object().unwrap().keys().all(|name| notes.get(name).is_some()));
        assert_eq!(d.foot().line_colour, "#000000");
        for name in d.pages.keys() {
            let known = serde_json::to_value(d.page(name, false)).unwrap();
            let box_ = serde_json::to_value(BoxDesign::default()).unwrap();
            for said in [&d.pages[name], d.pages[name].get("left").and_then(Value::as_object).unwrap_or(&Said::new())] {
                assert!(
                    said.keys().all(|s| known.get(s).is_some() || ["based", "left"].contains(&s.as_str())),
                    "{name}"
                );
                let boxes = said.get("boxes").and_then(Value::as_object).into_iter().flat_map(|b| b.values());
                for said in boxes.filter_map(Value::as_object) {
                    assert!(said.keys().all(|s| box_.get(s).is_some()), "{name}: {said:?}");
                }
            }
        }
        for (kind, part) in &d.parts {
            assert!(parts::entry_of(kind).is_some(), "{kind}");
            for style in [&part.heading, &part.text].into_iter().flatten() {
                assert!(d.styles.contains_key(style), "{kind}: {style}");
            }
        }
        // Every kind that comes with the program is told apart from the text, but those that say nothing.
        for entry in kinds::CATALOGUE.iter().filter(|e| !matches!(e.id, "text" | "draft" | "mention" | "highlight")) {
            assert!(d.styles.contains_key(entry.id), "{}", entry.id);
        }
    }
    /// What a type of one's own is saved with: the design and all that the
    /// document says otherwise, without the pages laid by hand and what is
    /// said of one element by its id.
    #[test]
    fn a_design_as_a_type_holds_it_whole() {
        let said = laid_over(
            &Design::plain_said(),
            &json!({
                "pages": {
                    "opening": {"boxes": {"head": {"carries": {"words": "{title}"}}}},
                    "page-a": {"own": true, "based": "opening", "boxes": {"x": {"top": 3}}},
                    "page-b": {"own": true, "based": "text"},
                    "design-mine": {"name": "Mine", "based": "text"},
                },
                "uses": {
                    "all": {"page": "page-a", "then": ["page-b", "design-mine", "text"]},
                    "chapter": {"page": "opening", "then": ["page-b"]},
                    "#e1": {"page": "design-mine"},
                },
            }),
        );
        let changes: Vec<Said> = [json!({"styles/text/size": 12, "pages/text/boxes/number": null}), json!({})]
            .iter()
            .map(|c| c.as_object().unwrap().clone())
            .collect();
        let ForType { design: whole, kept } = Design::for_type(said.clone(), &changes).unwrap();
        let d = Design::deserialize(&whole).unwrap();
        assert_eq!(d.styles["text"]["size"], json!(12));
        assert!(!d.page(TEXT, false).boxes.contains_key("number"), "what was let go stays gone");
        let mut pages: Vec<&str> = d.pages.keys().map(String::as_str).collect();
        pages.sort();
        assert!(pages.contains(&"opening") && pages.contains(&"design-mine"), "{pages:?}");
        assert!(!pages.iter().any(|name| name.starts_with("page-")), "{pages:?}");
        assert_eq!(
            (d.uses["all"].page.as_str(), &d.uses["all"].then),
            ("opening", &vec!["design-mine".into(), "text".into()])
        );
        assert_eq!(d.uses["chapter"].then, ["text"], "the last of the list keeps the design its own was made on");
        assert!(!d.uses.contains_key("#e1"));
        // Laid again over the plain design, it is itself.
        assert_eq!(laid_over(&Design::plain_said(), &whole), whole);
        // What went, kept by the document, gives its pages as they were.
        let (was, _) = Design::with(said, &changes).unwrap();
        let (now, left_out) = Design::with(whole, &[kept]).unwrap();
        assert!(left_out.is_empty(), "{left_out:?}");
        assert_eq!(now, was);
    }

    /// A box can be given a style of the design for its text where that is a
    /// style of a paragraph: not one of words, nor one based on such, nor a sign.
    #[test]
    fn the_styles_a_paragraph_can_be_set_in() {
        let mut d = Design::plain();
        d.styles.insert("pull".into(), Said::from_iter([("based".into(), json!("strong"))]));
        d.styles.insert("kicker".into(), Said::from_iter([("based".into(), json!("standfirst"))]));
        let own =
            [OwnKind { id: "k1".into(), name: "Letter".into(), family: kinds::Family::Words, based_on: "text".into() }];
        d.styles.insert("k1".into(), Said::new());
        let styles = d.text_styles(&own);
        for can in ["text", "standfirst", "abstract", "quote", "code", "title-page", "title-page-title", "kicker"] {
            assert!(styles.iter().any(|s| s == can), "{can}: {styles:?}");
        }
        for cannot in ["em", "strong", "foreign", "term", "caption-sign", "note-call", "refmark", "pull", "k1", "lead"]
        {
            assert!(!styles.iter().any(|s| s == cannot), "{cannot}: {styles:?}");
        }
        // The marks of words the engine reads are all among them.
        for mark in super::super::reading::MARKS.iter().filter(|m| **m != "code") {
            assert!(OF_WORDS.contains(mark), "{mark}");
        }
    }
}
