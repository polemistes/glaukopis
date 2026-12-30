//! The design of a document: its colours and fonts, by their names, and its
//! styles, one for each kind of paragraph and of words.
//!
//! A style is what is said of one kind ([`Said`]), laid over the style it is
//! based on and so down to `text`. Which that is can be said (`based`); else
//! a name of parts is based on what stands before its last part, where that
//! is a style: `heading-2` on `heading`, `contents-2` on `contents`. Over
//! the style of a thing some steps in is laid that of its depth, where there
//! is one: `item-2`. A paragraph that stands right after another may have
//! more said of it for that: `text-after-heading-1`, whose first letter may
//! be large.
//!
//! How pages are made is said in designs of their own (`sheet.rs`), and which
//! of them an element has in `uses`.
//!
//! A document has its levels, and other parts beside them: each known by an id
//! that is never shown and never read as a word, and called as the writer says (`parts/<id>/called`). An element's level
//! is how deep it stands, and nothing else, but where the writer set it as
//! another level or as an other part (`order.rs`). What is said of a level or a
//! part is said by its id: its pages (`uses`), its lines (`parts`), the styles of
//! its number and name, `heading-<id>-sign` and `heading-<id>`, and of the
//! paragraph after its name, `text-after-heading-<id>`. An other part is like the
//! level it says (`like`) in all that it says nothing of itself.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::cells::TABLE;
use super::colour;
use super::counting::Sign;
use super::fonts;
use super::scripts::{FontSaid, is_font_with_scripts};
use super::settings::{Look, SIGNS_ABOUT, Said, asked, more, over, scale_of};
use super::sheet::Use;
use super::standing::FIGURE;
use glaukopis_document::NotePlace;
use glaukopis_document::kinds::{self, OwnKind};
use glaukopis_document::numberings::Numbering;
use glaukopis_document::parts::GeneratedPart;

/// What a style is based on when nothing else is said.
pub const TEXT: &str = "text";

/// The name of the font that formulas are set in.
const FORMULA: &str = "formula";

/// What a style, or a design of pages, is said to be based on.
const BASED: &str = "based";

/// Takes what is said of the letters of a text, of all of it or of a box, out of what is said of an image or a table in
/// it: `width` is there how wide they are, and here how wide the thing is.
pub(super) fn without_width_of_letters(said: &mut Said, style: &str) {
    if matches!(style, FIGURE | TABLE) {
        said.remove("width");
    }
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Design {
    /// Colours by name, said elsewhere as `@name`.
    pub colours: BTreeMap<String, String>,
    /// Fonts by name, said elsewhere as `@name`, each with those for single scripts that go with it (`scripts.rs`). Formulas
    /// are set in the one named `formula`.
    pub fonts: BTreeMap<String, FontSaid>,
    pub styles: BTreeMap<String, Said>,
    /// The levels of the document by their ids, the outermost first: an
    /// element is the one as deep as it stands, and one deeper than the last is the last.
    pub levels: Vec<String>,
    /// The other parts that a document of the type may have, by their ids, in
    /// the order they are offered: a title block, a contents, a preface, one of the writer's own.
    pub others: Vec<String>,
    /// The designs of pages, by name: what is said of each over `text` (`sheet.rs`).
    pub pages: BTreeMap<String, Said>,
    /// Which designs the pages of an element have, by what it is: the id of
    /// its level or of the other part it is, `level-1` for one that has its name
    /// at that depth in a document with no levels, `#` and the id of one
    /// element; `all` for what is under none of them. One said to be null has none: so an option of a type, or a
    /// change of the writer's, lets go of what is under it.
    #[serde(deserialize_with = "uses_said")]
    pub uses: BTreeMap<String, Use>,
    /// Every page stands alone, and none faces another.
    pub single: bool,
    /// The first page stands at the left, where pages face each other, and not at the right.
    pub first_left: bool,
    /// The book is bound at the right, as seen from its front: its pages run from right to left.
    pub bound_right: bool,
    /// What holds for every element of a level or of an other part, by its id.
    pub parts: BTreeMap<String, PartSaid>,
    /// How pages are numbered (`numbered.rs`): `all` from the first page on, `levels` from the first element that is a
    /// level and stands in no other part on, and the id of a level or an other part in each element of it. One said to
    /// be null says nothing, so a change of the writer's lets go of what a type says.
    #[serde(deserialize_with = "numbering_said")]
    pub numbering: BTreeMap<String, PageNumbers>,
    /// The numberings that all of the text has, by their ids, each as it is written; read by [`Design::numberings`]. One
    /// said to be null is none, so a change of the writer's lets go of one that a type has.
    #[serde(deserialize_with = "numberings_said", skip_serializing_if = "BTreeMap::is_empty")]
    pub numberings: BTreeMap<String, Said>,
    pub notes: Notes,
    pub contents: Contents,
    /// What captions begin with.
    pub captions: Captions,
    /// The kind of paragraph that Ctrl+Alt with a digit gives, by the digit, `1` to `9`. One said to be null gives none, so
    /// a change of the writer's takes a key from a kind that the type gave it to. The window reads it, and nothing here.
    #[serde(deserialize_with = "keys_said", skip_serializing_if = "BTreeMap::is_empty")]
    pub keys: BTreeMap<String, String>,
    /// What is said of each kind of paragraph and of words besides how it looks, by its id. It is the window's to read, and
    /// nothing here asks it.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub kinds: BTreeMap<String, KindSaid>,
    /// The id of the ordinary kind of the document: what a paragraph is where nothing else is said. Where nothing is said
    /// here, or a change of the writer's says null, it is `text`. The window reads it, and says it in the list of kinds that
    /// it hands over (`OwnKind::ordinary`), which is asked here.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ordinary: Option<String>,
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

/// A design as a type of the writer's own holds it, and what of the pages of
/// single elements it has not ([`Design::for_type`]).
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ForType {
    pub design: Value,
    /// Changes by their paths, which give the pages as they were.
    pub kept: Said,
}

/// What is said of a level or an other part; what is not said of an other part is
/// as of the level it is like.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PartSaid {
    /// What the writer calls it, for showing alone: nothing is read of it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub called: Option<String>,
    /// Of an other part: the level it is like, by its id, whose looks, pages
    /// and beginning it has where it says nothing of its own, and under which
    /// what stands under it goes on.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub like: Option<String>,
    /// Where its number is shown.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub numbered: Option<Shown>,
    /// The level over it in each of which it is counted from 1 again, by its id;
    /// never where it is none or empty.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub again: Option<String>,
    /// Whether its name is printed over it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub named: Option<bool>,
    /// How its number and its name stand to each other.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub together: Option<Together>,
    /// What comes after its heading.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub after: Option<After>,
    /// The style of its name, where it is another than that of a heading of its level.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub heading: Option<String>,
    /// The style of its text.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    /// The least room before an element whose name is not printed, which has no style of a name that says any.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub room: Option<f64>,
    /// Where the authors of such an element stand, as its own Document
    /// properties say them: nowhere where nothing is said.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub authors: Option<AuthorsAt>,
    /// The style of the line of its authors, where it is another than `byline`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub byline: Option<String>,
}

/// Where the number of an element is shown.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Shown {
    Always,
    /// Where it has a name: one without has none, and is not counted.
    Named,
    /// Where it has no name.
    Nameless,
    #[default]
    Never,
}

/// How the number of an element and its name stand to each other.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Together {
    /// The number before the name, on its line.
    #[default]
    Before,
    /// The number on a line of its own over the name.
    Over,
    Under,
    /// Each in a box by itself on the first page of the element (`carries: "number"` and `"name"`).
    Apart,
}

/// What comes after the heading of an element.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum After {
    /// The text goes on.
    On,
    /// The page of the heading ends, whatever comes next.
    Page,
}

/// How pages are numbered from a place on (`numbering`, and what is said of one
/// page or element): what is not said goes on as before it.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PageNumbers {
    /// The number is printed where a box asks for it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub shown: Option<bool>,
    /// The page is counted: one that is not has no number.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub counted: Option<bool>,
    /// The number of the first page it holds on.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub from: Option<u32>,
    /// How it is written, by an example: `1`, `i`, `I`, `a`, `A`, `A-1`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub written: Option<String>,
}

/// Where the authors of an element stand, of its name.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum AuthorsAt {
    Under,
    Over,
    #[default]
    Nowhere,
}

/// The style of the line of an element's authors where its part says none.
pub const BYLINE: &str = "byline";
/// The styles of the numbers of numberings: of those in a margin and on a line above, and of those in the text.
pub const NUMBER_MARGIN: &str = "number-margin";
pub const NUMBER_TEXT: &str = "number-text";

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
    /// less deep, or of every one of a level or one over it; 0 for the end of
    /// the document.
    pub ends: DownTo,
    /// The words over those at the end, where `@` and a name is a word of the
    /// document's language; none where it is empty.
    pub title: String,
    /// A note at the foot has no sign in the text, and is called by the number that the numbering with this id has where it
    /// is to; one that is to a place without any has its sign.
    pub called_by: Option<String>,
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
/// 1 again, and at the end of what they stand.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum DownTo {
    /// Every element so deep or less deep; 0 for none, but the document itself.
    Depth(u8),
    /// Every page, which only the notes that stand on the page they are called on can be counted by: said as `page`.
    Page(EveryPage),
    /// Every one of this level or of one over it, by its id, and what stands
    /// beside those and is of none, as a preface.
    Division(String),
}

/// The word that says every page, which no id is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum EveryPage {
    #[serde(rename = "page")]
    Page,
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

/// What the caption of an image, of a table and of an equation begins with.
/// What is added to the text gets that as a caption from the window, and from
/// then on it is the writer's own: so no page is made by this.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Captions {
    pub figure: Begins,
    pub table: Begins,
    pub equation: Begins,
}

/// What a caption, or a paragraph of a kind, begins with.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Begins {
    /// Words with fields in them, `@figure {count}.`, where a word after `@` is
    /// one in the language of the document, and a field can have the words that go with it, before it and
    /// after it: `{number-chapter||.}`. Nothing is added where it is empty.
    pub text: String,
    /// The kind of words that they are of, which says how they look; none where it is empty.
    pub kind: String,
}

/// What is said of a kind of paragraph or of words besides how it looks, which its style says. A kind is there in a
/// document where the design says a name of it; something else can be said of one that is not there. What is said to be null
/// is not said. Whether it is printed and kept as written, and how it is grouped, is then as the kind says that it is
/// based on.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct KindSaid {
    /// What it is called.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    /// The id of the kind that it is based on.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub based_on: Option<String>,
    /// What a paragraph that is given the kind begins with.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub begins: Option<Begins>,
    /// Whether it stands in the menu of the kinds of paragraph, where nothing of the document is of it either.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub menu: Option<bool>,
    /// The same of the menu of the kinds of words.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub words_menu: Option<bool>,
    /// Whether it is part of the text that is printed. It is where nobody says it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub printed: Option<bool>,
    /// Whether every space and sign of it stays as it is typed, and nothing typed or pasted in it is made into anything
    /// else. It is not so where nobody says it.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub as_written: Option<bool>,
}

/// What is told of in a contents. Said within the element of one contents, it
/// holds for that alone (`within.rs`): so a book of songs has one of titles and
/// one of first lines.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Contents {
    /// Whether the elements of a level or an other part are in it, by its id;
    /// what is not said is, and an other part as the level it is like. A contents
    /// itself, and a list of figures or of tables, is in it only where that is said.
    #[serde(skip_serializing_if = "BTreeMap::is_empty")]
    pub has: BTreeMap<String, bool>,
    /// What it says of each.
    pub lists: Lists,
    /// In which order they stand.
    pub order: Order,
    /// Only the elements of this level or other part, by its id, however deep
    /// they stand; all that it has where it is empty.
    pub of: String,
    /// Of a list of figures or of tables: the label that what it lists has, as
    /// the writer writes it before the count; the word for a figure or a table
    /// in the language of the document where it is empty.
    pub label: String,
    /// Where the authors of an element stand in its entry, as its own Document
    /// properties say them, in the style [`ENTRY_AUTHORS`].
    pub authors: AuthorsIn,
    /// What is printed between them and its name, where both are on one line.
    pub between: String,
}

impl Default for Contents {
    fn default() -> Self {
        Contents {
            has: BTreeMap::new(),
            lists: Lists::default(),
            order: Order::default(),
            of: String::new(),
            label: String::new(),
            authors: AuthorsIn::default(),
            between: ", ".into(),
        }
    }
}

/// Where the authors of an element stand in its entry in a contents.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum AuthorsIn {
    #[default]
    Nowhere,
    /// Right before its name.
    Before,
    /// Right after it.
    After,
    /// On a line of their own under the entry.
    Under,
}

/// The style of the authors in an entry of a contents, laid over that of the entry.
pub const ENTRY_AUTHORS: &str = "entry-authors";

impl Contents {
    /// It asks what a program that makes a contents of the names of a document
    /// by itself cannot do, as Word and Writer do, which list the names down to
    /// a depth: so it is written out as it stands on the pages.
    pub fn is_own(&self, levels: &[String]) -> bool {
        let depth = self.depth(levels);
        let deeper = levels.iter().skip(depth).any(|level| self.has(level));
        let others = self.has.iter().any(|(id, has)| *has == Contents::is_list(id) && !levels.contains(id));
        self.lists != Lists::Names || self.order != Order::Document || !self.of.trim().is_empty() || deeper || others
    }

    /// Whether it has the elements of a level or an other part, by its id, where nothing else is said of it.
    pub fn has(&self, id: &str) -> bool {
        self.has.get(id).copied().unwrap_or(!Contents::is_list(id))
    }

    /// Whether what an id stands for lists something else: a contents, or the figures or the tables.
    pub fn is_list(id: &str) -> bool {
        use GeneratedPart::{Contents, ListOfFigures, ListOfTables};
        matches!(GeneratedPart::of_kind(id), Some(Contents | ListOfFigures | ListOfTables))
    }

    /// How many of the levels it has, one after another from the first.
    pub fn depth(&self, levels: &[String]) -> usize {
        levels.iter().position(|level| !self.has(level)).unwrap_or(levels.len())
    }
}

/// What a contents says of an element.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Lists {
    /// Its name.
    #[default]
    Names,
    /// Its first words, of whatever kind they are: the first line of verse and of
    /// what the writer broke into lines, or as many words as have room in one
    /// line of the entry.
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
            called_by: None,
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

    /// The numberings that all of the text has, in their order: as each says of itself (`order`), and else by their ids.
    /// One that cannot be read, or that does not say what it numbers, is none.
    pub fn numberings(&self) -> Vec<Numbering> {
        let order = |said: &Said| said.get("order").and_then(Value::as_f64).unwrap_or(f64::INFINITY);
        let mut all: Vec<(&String, &Said)> = self.numberings.iter().collect();
        all.sort_by(|a, b| order(a.1).total_cmp(&order(b.1)));
        let read = |(id, said): (&String, &Said)| {
            let mut said = said.clone();
            said.insert("id".into(), id.as_str().into());
            Numbering::deserialize(&Value::Object(said)).ok()
        };
        all.into_iter().filter_map(read).collect()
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
    pub(crate) fn changed(mut said: Value, changes: &Said) -> serde_json::Result<(Design, Vec<String>)> {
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
    /// writer's own holds it whole: all that is said of the document, with its row
    /// of pages, those that were laid by hand among them. What is said of the pages
    /// of one element by its id (`uses` by `#`), which another document has not,
    /// goes, and with it the pages laid by hand that nothing else has. What went
    /// is given back too, as changes by their paths, for the document to keep:
    /// laid over the design of the type, they give its pages as they were.
    pub fn for_type(said: Value, changes: &[Said]) -> serde_json::Result<ForType> {
        let (mut design, _) = Design::with(said, changes)?;
        let mut kept = Said::new();
        for (key, of) in design.uses.iter().filter(|(key, _)| key.starts_with('#')) {
            kept.insert(format!("uses/{}", step_of(key)), serde_json::to_value(of)?);
        }
        design.uses.retain(|key, _| !key.starts_with('#'));
        let has = |name: &str| {
            let rows = design.uses.values().flat_map(|of| std::iter::once(&of.page).chain(&of.then));
            rows.into_iter().any(|one| one.design == name)
        };
        let gone: Vec<String> = design.pages.keys().filter(|name| design.is_own(name) && !has(name)).cloned().collect();
        for name in gone {
            if let Some(said) = design.pages.remove(&name) {
                kept.insert(format!("pages/{}", step_of(&name)), said.into());
            }
        }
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

    /// The style another is based on, as the window tells it among everything about a style; none of `text`.
    pub(crate) fn based_on(&self, style: &str, own: &[OwnKind]) -> Option<String> {
        self.base(style, own)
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
            return Some(if kind.based_on.is_empty() { TEXT.into() } else { kind.based_on.clone() });
        }
        // The name of a level or an other part is based on that of the level it is like, and on `heading`.
        if let Some(id) = style.strip_prefix("heading-")
            && (self.levels.iter().any(|l| l == id)
                || self.others.iter().any(|o| o == id)
                || self.parts.contains_key(id))
        {
            return Some(
                self.like_of(id).map_or_else(|| "heading".into(), |like| format!("heading-{}", self.levels[like])),
            );
        }
        // The entry of a level or an other part in a contents is laid over that of how deep it stands, which a contents
        // asks for with it (`made.rs`): so it is based on what all entries are.
        if let Some(id) = style.strip_prefix("contents-")
            && (self.levels.iter().any(|l| l == id)
                || self.others.iter().any(|o| o == id)
                || self.parts.contains_key(id))
        {
            return Some("contents".into());
        }
        // What is said of the first paragraph after the name of an other part is based on that of the level it is like.
        if let Some((before, id)) = style.split_once("-after-heading-")
            && let Some(like) = self.like_of(id)
        {
            return Some(format!("{before}-after-heading-{}", self.levels[like]));
        }
        let before = style.rsplit_once('-').map(|(before, _)| before);
        Some(before.filter(|b| self.styles.contains_key(*b)).unwrap_or(TEXT).to_owned())
    }

    /// The style and those it is based on, the nearest first, `text` not among them.
    pub(super) fn chain(&self, style: &str, own: &[OwnKind]) -> Vec<String> {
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
        without_width_of_letters(&mut said, style);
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

    /// What stands about the words of a kind, before them and after, as the style of the kind says it or one that it is based
    /// on: nothing of the text that they stand in.
    pub fn about_words(&self, style: &str, own: &[OwnKind]) -> [&str; 2] {
        let chain = self.chain(style, own);
        let said =
            |name: &str| chain.iter().find_map(|style| self.styles.get(style)?.get(name)).and_then(Value::as_str);
        SIGNS_ABOUT.map(|name| said(name).unwrap_or_default())
    }

    /// Whether what a look says stands about words (`signBefore`) is anything to a style: to every kind, and to every other
    /// style that a paragraph can be of, but for the lines that the program makes itself, as those of a contents and of a
    /// title page; and not to a mark, a sign, or a thing that has no words.
    pub fn has_words_about(&self, style: &str, own: &[OwnKind]) -> bool {
        const NOT: [&str; 11] = [
            "contents",
            "list-of-figures",
            "list-of-tables",
            "half-title",
            BYLINE,
            "keywords",
            "reference",
            "notes-title",
            "notes-name",
            "figure",
            "table",
        ];
        let of = style.split_once("-after-").map_or(style, |(of, _)| of);
        let is_of = |name: &str| of.strip_prefix(name).is_some_and(|rest| rest.is_empty() || rest.starts_with('-'));
        // *Table caption* is a kind of its own, whatever its id begins with.
        let is_kind = kinds::is_there(of, own);
        let is_made = NOT.into_iter().any(is_of) || of == "equation" || is_of("title-page") && of != "title-page";
        is_kind || !(is_made || of.ends_with("-sign") || OF_WORDS.contains(&of))
    }

    /// All that is said of a kind by itself: a kind of paragraph as a paragraph
    /// of it, and a kind of words as words of it in the running text.
    pub fn of_kind(&self, style: &str, own: &[OwnKind]) -> Said {
        if !kinds::is_of_words(style, own) {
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
            if let Some(name) = font.family.strip_prefix('@') {
                *font = self.font_named(name).cloned().unwrap_or_default();
            }
        }
        for colour in [&mut look.colour, &mut look.drop_colour] {
            named(colour, &self.colours);
        }
        look.line_colours().into_iter().for_each(|colour| self.name_colours(colour));
        self.name_colours(&mut look.behind);
        // What is behind words is of one colour, as they are.
        look.behind = look.behind.filter(|behind| colour::read(behind).is_some());
        self.name_ground(&mut look.ground);
        look
    }

    /// The font of the document that has a name, or that of the text where none has.
    pub(crate) fn font_named(&self, name: &str) -> Option<&FontSaid> {
        self.fonts.get(name).or_else(|| self.fonts.get(TEXT))
    }

    pub(super) fn name_colour(&self, colour: &mut String) {
        named(colour, &self.colours);
    }

    /// A colour that is said by its name, looked up.
    pub(super) fn name_colours(&self, colour: &mut Option<String>) {
        if let Some(colour) = colour {
            named(colour, &self.colours);
        }
    }

    /// The same of a ground, which may name several and shade between them. What is none is as if nothing were said.
    pub(super) fn name_ground(&self, ground: &mut Option<String>) {
        *ground = ground.take().and_then(|said| colour::named(&said, &self.colours));
    }

    /// What is said of the numbers of all pages.
    pub fn numbers_of_all(&self) -> PageNumbers {
        self.numbering.get(super::sheet::ALL).cloned().unwrap_or_default()
    }

    /// The family of fonts that formulas are set in.
    pub(super) fn formulas(&self) -> &str {
        self.fonts.get(FORMULA).map_or(fonts::FOR_FORMULAS, |font| &font.family)
    }

    /// How the notes stand, with the name of the colour looked up.
    pub fn foot(&self) -> Notes {
        let mut notes = self.notes.clone();
        named(&mut notes.line_colour, &self.colours);
        notes
    }

    /// What an element set as this id is: a level, by its place among them;
    /// an other part, with the level it is like; none where the design has no
    /// such id. A part that the program makes is one wherever it stands.
    pub(crate) fn is_of(&self, id: &str) -> Option<IsOf> {
        if let Some(level) = self.levels.iter().position(|l| l == id) {
            return Some(IsOf::Level(level));
        }
        let made = GeneratedPart::of_kind(id).is_some();
        (made || self.others.iter().any(|o| o == id)).then(|| IsOf::Other(self.like_of(id)))
    }

    /// The level an other part is like, by its place among the levels.
    pub(crate) fn like_of(&self, id: &str) -> Option<usize> {
        let like = self.parts.get(id)?.like.as_deref()?;
        self.levels.iter().position(|l| l == like)
    }

    /// What the writer calls a level or an other part, for showing, where a word after `@` is one of the language of
    /// the document: else the word that comes with its id in the
    /// language of the document (`document-<id>`, *Kapittel*), or in English; its id where there is none.
    pub(crate) fn called(&self, id: &str, language: Option<&str>) -> String {
        let called = self.parts.get(id).and_then(|said| said.called.as_deref()).filter(|c| !c.trim().is_empty());
        let word = || {
            let message = format!("document-{id}");
            glaukopis_base::i18n::term(language, &message).or_else(|| glaukopis_base::i18n::term(None, &message))
        };
        called.map(|called| Sign::words(called, language)).or_else(word).unwrap_or_else(|| id.to_owned())
    }

    /// An id, and the id of the level it is like where it is an other part that is like one.
    pub(crate) fn with_like<'a>(&'a self, id: &'a str) -> impl Iterator<Item = &'a str> {
        let like =
            self.parts.get(id).and_then(|p| p.like.as_deref()).filter(|like| self.levels.iter().any(|l| l == like));
        std::iter::once(id).chain(like)
    }

    /// The styles of the design that a paragraph can be set in, as a box sets
    /// the text it carries in one (`textStyle`): every style it says, but those
    /// that are of words, or based on one that is, and the signs before a
    /// paragraph (`sign`); in the order of their names. Known by what the engine
    /// does with each, and never by what a style is called.
    pub fn text_styles(&self, own: &[OwnKind]) -> Vec<String> {
        // One that a mark has too, as `code`, is of paragraphs where the document has a kind of paragraphs so called.
        let of_words = |name: &str| match own.iter().find(|kind| kind.id == name) {
            Some(kind) => kind.family == kinds::Family::Words,
            None => OF_WORDS.contains(&name) || kinds::is_of_words(name, own),
        };
        let sign = |name: &str| {
            name.strip_suffix("-sign").is_some_and(|of| self.styles.contains_key(of) || kinds::is_there(of, own))
        };
        let words = |name: &str| self.chain(name, own).iter().any(|n| of_words(n));
        self.styles.keys().filter(|name| !sign(name) && !words(name)).cloned().collect()
    }

    /// The name of a style as the design has it, however it is written here;
    /// none where nothing is said of it.
    pub(super) fn style_named(&self, name: &str) -> Option<&str> {
        let small = |name: &str| name.trim().to_lowercase();
        let same = || self.styles.keys().find(|n| small(n) == small(name));
        self.styles.get_key_value(name).map(|s| s.0).or_else(same).map(String::as_str)
    }

    /// What holds for an element, by the ids it is of, the nearest first: what
    /// is not said of the first is as the next says, and an other part as the
    /// level it is like.
    pub(crate) fn part<'a>(&'a self, names: impl IntoIterator<Item = &'a str>) -> PartSaid {
        let mut out = PartSaid::default();
        for name in self.with_likes(names) {
            if let Some(said) = self.parts.get(name) {
                out.called = out.called.or_else(|| said.called.clone());
                out.like = out.like.or_else(|| said.like.clone());
                out.numbered = out.numbered.or(said.numbered);
                out.again = out.again.or_else(|| said.again.clone());
                out.together = out.together.or(said.together);
                out.after = out.after.or(said.after);
                out.named = out.named.or(said.named);
                out.heading = out.heading.or_else(|| said.heading.clone());
                out.text = out.text.or_else(|| said.text.clone());
                out.room = out.room.or(said.room);
                out.authors = out.authors.or(said.authors);
                out.byline = out.byline.or_else(|| said.byline.clone());
            }
        }
        out
    }

    /// Which pages an element has, where something is said of that: of the
    /// level or the other part it is, or of those whose names are so deep in a
    /// document with no levels; with what is said of it alone over that.
    pub(crate) fn use_of<'a>(
        &'a self,
        id: Option<&str>,
        names: impl IntoIterator<Item = &'a str>,
        level: Option<u8>,
    ) -> Option<Use> {
        let one = id.and_then(|id| self.uses.get(&format!("#{id}")));
        let part = self.with_likes(names).into_iter().find_map(|name| self.uses.get(name));
        let all = part.or_else(|| self.uses.get(&format!("level-{}", level?)));
        match (one, all) {
            (Some(one), Some(all)) => Some(one.over(all)),
            (one, all) => one.or(all).cloned(),
        }
    }
}

impl Design {
    /// Ids, each followed by that of the level it is like, where it is an other part that is like one.
    fn with_likes<'a>(&'a self, names: impl IntoIterator<Item = &'a str>) -> Vec<&'a str> {
        let mut out = Vec::new();
        for name in names {
            for name in self.with_like(name) {
                if !out.contains(&name) {
                    out.push(name);
                }
            }
        }
        out
    }
}

/// What an element set as an id is ([`Design::is_of`]).
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum IsOf {
    /// A level, by its place among the levels.
    Level(usize),
    /// An other part, with the level it is like.
    Other(Option<usize>),
}

/// A name as it stands in the path of a change.
pub fn step_of(name: &str) -> String {
    name.replace('~', "~0").replace('/', "~1")
}

/// The name that a step of a path says ([`step_of`]).
pub(super) fn of_step(step: &str) -> String {
    step.replace("~1", "/").replace("~0", "~")
}

/// Puts a value at a path, with what is not there yet on the way to it: what
/// was asked to be more is so much more than what is there, and a size that is
/// fixed is that, and no part of another. Says whether it could: not where
/// there is something else on the way.
fn put_at(of: &mut Value, path: &str, value: &Value) -> bool {
    let mut at = of;
    let mut names = path.split('/').map(of_step).peekable();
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
/// paragraph by itself: the marks of words (`MARKS` in `reading.rs`), of which a
/// document can have a kind of paragraph called `code` too, and what it puts among words of
/// its own, the numbers of numberings and of notes, the words beside a line, a formula
/// and the authors in a contents.
pub const OF_WORDS: [&str; 16] = [
    "lead",
    "link",
    "code",
    "smallcaps",
    "underline",
    "strike",
    "sup",
    "sub",
    "strong",
    "em",
    NUMBER_MARGIN,
    "line-margin",
    "formula",
    NUMBER_TEXT,
    "note-call",
    ENTRY_AUTHORS,
];

/// What one design says otherwise laid over another, name by name, both as
/// they are written. A null is a value like another: it lets go of a box, or
/// of what a style is based on says. What a box carries, what a row of
/// things says, and a font with those for scripts beside it, is one thing or
/// another, and no mixture of them; and a size that is said is that, and no
/// part of another.
pub fn laid_over(under: &Value, said: &Value) -> Value {
    let (Value::Object(under), Value::Object(said)) = (under, said) else { return said.clone() };
    let mut out = under.clone();
    for (name, value) in said {
        if let Some(scale) = scale_of(name).filter(|scale| value.is_number() && !said.contains_key(*scale)) {
            out.remove(scale);
        }
        let with = match out.get(name) {
            Some(there) if name != "carries" && !is_font_with_scripts(value) => laid_over(there, value),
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

/// How pages are numbered, without what is said to be nothing.
fn numbering_said<'de, D: serde::Deserializer<'de>>(read: D) -> Result<BTreeMap<String, PageNumbers>, D::Error> {
    let said: BTreeMap<String, Option<PageNumbers>> = Deserialize::deserialize(read)?;
    Ok(said.into_iter().filter_map(|(key, numbers)| Some((key, numbers?))).collect())
}

/// The numberings, without those that are said to be none.
fn numberings_said<'de, D: serde::Deserializer<'de>>(read: D) -> Result<BTreeMap<String, Said>, D::Error> {
    let said: BTreeMap<String, Value> = Deserialize::deserialize(read)?;
    Ok(said.into_iter().filter_map(|(id, of)| Some((id, of.as_object()?.clone()))).collect())
}

/// The kinds that digits give, without the digits that are said to give none.
fn keys_said<'de, D: serde::Deserializer<'de>>(read: D) -> Result<BTreeMap<String, String>, D::Error> {
    let said: BTreeMap<String, Option<String>> = Deserialize::deserialize(read)?;
    Ok(said.into_iter().filter_map(|(digit, kind)| Some((digit, kind?))).collect())
}

/// What is said by a name is what stands under it.
fn named(value: &mut String, of: &BTreeMap<String, String>) {
    if let Some(name) = value.strip_prefix('@') {
        *value = of.get(name).or_else(|| of.get(TEXT)).cloned().unwrap_or_default();
    }
}

#[cfg(test)]
mod tests {
    use super::super::cells::Ruled;
    use super::super::sheet::BoxDesign;
    use super::super::standing::Standing;
    use super::*;
    use glaukopis_document::fixtures::{all_kinds, kinds_said};
    use glaukopis_document::kinds::{CAPTION, CAPTION_NUMBER, TABLE_CAPTION};
    use serde_json::json;

    /// The plain design with the kinds of the tests.
    fn with_kinds() -> Design {
        design(laid_over(&Design::plain_said(), &kinds_said()))
    }

    fn design(v: Value) -> Design {
        serde_json::from_value(v).unwrap()
    }

    #[test]
    fn what_a_level_is_called_has_words_in_the_language_of_the_document() {
        let d = design(json!({"levels": ["a", "b"], "parts": {"a": {"called": "@chapter"}, "b": {"called": "Song"}}}));
        let called = |id: &str| [Some("en"), Some("nb")].map(|language| d.called(id, language));
        assert_eq!(called("a"), ["Chapter", "Kapittel"]);
        assert_eq!(called("b"), ["Song", "Song"]);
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
        assert_eq!((look("text").font.family.as_str(), look("text").size), ("Alpha", 10.0));
        let h = look("heading-2");
        assert_eq!((h.font.family.as_str(), h.size, h.weight, h.indent_first), ("Beta", 14.0, 700, 0.0));
        let a = look("aside");
        assert_eq!((a.size, a.italic, a.colour.as_str(), a.indent_first), (4.0, true, "#aa0000", 12.0));
        // What is not known is text, and what is based on itself ends.
        assert_eq!(look("nothing"), look("text"));
        let round = design(json!({"styles": {"a": {"based": "b", "size": 3}, "b": {"based": "a", "weight": 300}}}));
        assert_eq!(round.look(&round.paragraph("a", 0, &[])).size, 3.0);
    }

    #[test]
    fn a_font_and_those_for_scripts_beside_it_are_laid_over_another_as_one_thing() {
        let of = |font: Value| json!({"fonts": {"text": font}, "styles": {"quote": {"font": font}}});
        let greek = json!({"family": "Andika", "scripts": {"Grek": "Literata"}});
        let hebrew = json!({"family": "Inter", "scripts": {"Hebr": "Liberation Sans"}});
        for over in [json!("Inter"), hebrew.clone()] {
            assert_eq!(laid_over(&of(greek.clone()), &of(over.clone())), of(over.clone()));
            assert_eq!(laid_over(&of(over.clone()), &of(greek.clone())), of(greek.clone()));
            // The same where it is said by its path, for the document or within an element.
            let changes =
                Said::from_iter(["fonts/text", "styles/quote/font"].map(|path| (path.to_owned(), over.clone())));
            let (changed, left_out) = Design::changed(of(greek.clone()), &changes).unwrap();
            assert_eq!((json!(changed.fonts["text"]), &changed.styles["quote"]["font"]), (over.clone(), &over));
            assert!(left_out.is_empty());
        }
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
            "pages": {"text": {"boxes": {"number": {"carries": {"element": "page-number"}}}}}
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
                json!({"notes/most": "often", "notes": 3, "styles/text/size/x": 1, "": 1, "styles/quote/size": 8}),
            ),
        )
        .unwrap();
        assert_eq!((&d.styles["text"]["size"], &d.styles["quote"]["size"]), (&json!(10), &json!(8)));
        assert_eq!(d.notes, Notes::default());
        assert_eq!(left_out.len(), 3, "{left_out:?}");
        assert!(Design::changed(json!({"styles": 3}), &Said::new()).is_err());
    }

    #[test]
    fn its_numberings_stand_in_the_order_they_say_and_a_null_lets_one_go() {
        let said = laid_over(
            &Design::plain_said(),
            &json!({"numberings": {
                "a": {"numbers": "lines", "every": 3, "text": "%n."}, "b": {"numbers": "places", "order": 2},
                "c": {"numbers": "places", "order": 1}, "d": {"numbers": "lines"}, "e": {"every": 2}
            }}),
        );
        let changes = json!({"numberings/d": null, "numberings/a/every": 2, "numberings/a/text": null});
        let (d, left_out) = Design::changed(said, changes.as_object().unwrap()).unwrap();
        assert!(left_out.is_empty(), "{left_out:?}");
        let all = d.numberings();
        assert_eq!(all.iter().map(|of| of.id.as_str()).collect::<Vec<_>>(), ["c", "b", "a"]);
        assert_eq!((all[2].every(), &all[2].text), (2, &None));
    }

    #[test]
    fn what_is_said_of_a_kind_is_kept_through_types_and_changes_and_a_null_lets_it_go() {
        let of_type = json!({"ordinary": "speech", "kinds": {
            "quote": {"name": "Quotation", "menu": true, "wordsMenu": false, "begins": {"text": "“", "kind": "term"}},
            "epigraph": {"name": "Epigraph", "basedOn": "quote", "printed": true, "asWritten": true},
        }});
        let said = laid_over(&Design::plain_said(), &of_type);
        let first = json!({"kinds/quote/printed": false, "kinds/quote/asWritten": true, "kinds/epigraph/name": null});
        let then = json!({"ordinary": "verse", "kinds/epigraph/asWritten": false, "kinds/quote/wordsMenu": "often"});
        let changes = [first, then].map(|c| c.as_object().unwrap().clone());
        let kinds = json!({
            "quote": {"name": "Quotation", "menu": true, "wordsMenu": false, "begins": {"text": "“", "kind": "term"},
                "printed": false, "asWritten": true},
            // One whose name is let go is not there, whatever else is said of it.
            "epigraph": {"basedOn": "quote", "printed": true, "asWritten": false},
        });
        let (d, left_out) = Design::with(said.clone(), &changes).unwrap();
        assert_eq!(left_out, ["kinds/quote/wordsMenu"]);
        assert_eq!((json!(d.kinds), d.ordinary.as_deref()), (kinds.clone(), Some("verse")));
        let whole = Design::for_type(said.clone(), &changes).unwrap().design;
        assert_eq!((&whole["kinds"], &whole["ordinary"]), (&kinds, &json!("verse")));
        // Which kind is the ordinary one is as the type says, until a change says another or that none is said.
        assert_eq!(design(said.clone()).ordinary.as_deref(), Some("speech"));
        let none = Said::from_iter([("ordinary".to_owned(), Value::Null)]);
        let (d, left_out) = Design::changed(said, &none).unwrap();
        assert!(d.ordinary.is_none() && left_out.is_empty());
    }

    #[test]
    fn every_length_of_the_plain_design_can_be_asked_to_be_more() {
        let of_page =
            ["width", "height", "inner", "outer", "top", "foot", "past", "boxes/text/gap", "boxes/text/gapLine"];
        let of_page = of_page.map(|name| format!("pages/text/{name}"));
        let of_notes = ["before", "line", "lineWidth", "after"].map(|name| format!("notes/{name}"));
        let left_out = |path: &String| {
            let changes = Said::from_iter([(path.clone(), json!({"by": 0.5}))]);
            !Design::changed(Design::plain_said(), &changes).unwrap().1.is_empty()
        };
        let all: Vec<String> = of_page.into_iter().chain(of_notes).filter(left_out).collect();
        assert_eq!(all, Vec::<String>::new());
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
        let under = json!({"styles": {"note": {"scale": 0.8, "align": "start"}}, "levels": ["act", "scene"]});
        let said = json!({"styles": {"note": {"size": 8, "align": null}, "quote": {"scale": 0.9}}, "levels": ["poem"]});
        let both = json!({"styles": {"note": {"size": 8, "align": null}, "quote": {"scale": 0.9}}, "levels": ["poem"]});
        assert_eq!(laid_over(&under, &said), both);
        let part = json!({"styles": {"note": {"size": 8, "scale": 0.5}}});
        assert_eq!(laid_over(&under, &part)["styles"]["note"], json!({"size": 8, "scale": 0.5, "align": "start"}));
        let of = |carries: Value| json!({"boxes": {"head": {"carries": carries, "top": 3}}});
        assert_eq!(laid_over(&of(json!({"element": "x"})), &of(json!({"figure": "y"}))), of(json!({"figure": "y"})));
    }

    #[test]
    fn levels_and_other_parts_are_known_by_their_ids_and_an_other_part_is_like_a_level() {
        let said = json!({
            "levels": ["part", "chapter", "section"],
            "others": ["preface", "k3x9"],
            "parts": {
                "chapter": {"called": "Kapittel", "numbered": "named", "again": "part", "together": "over", "after": "page"},
                "preface": {"like": "chapter", "numbered": "never"},
                "k3x9": {"called": "Interlude", "like": "gone"}
            },
            "uses": {"chapter": {"page": "opening"}},
            "contents": {"has": {"section": false}},
            "numbering": {"levels": {"from": 1, "written": "1"}, "preface": {"written": "i"}}
        });
        let d = design(said);
        assert_eq!(
            ["part", "section", "preface", "k3x9", "contents", "Chapter", "kapittel"].map(|id| d.is_of(id)),
            [
                Some(IsOf::Level(0)),
                Some(IsOf::Level(2)),
                Some(IsOf::Other(Some(1))),
                // A level that is not there is none.
                Some(IsOf::Other(None)),
                // What the program makes is an other part wherever it stands.
                Some(IsOf::Other(None)),
                // An id is no word: it is the same or another.
                None,
                None,
            ]
        );
        // What a preface does not say is as its level says.
        let preface = d.part(["preface"]);
        assert_eq!(
            (preface.numbered, preface.again.as_deref(), preface.after),
            (Some(Shown::Never), Some("part"), Some(After::Page))
        );
        assert_eq!(d.use_of(None, ["preface"], Some(1)).map(|u| u.page.design), Some("opening".into()));
        assert_eq!(d.part(["k3x9"]).called.as_deref(), Some("Interlude"));
        // Its styles are based on those of the level it is like, and a level's on `heading`.
        assert_eq!(d.base("heading-preface", &[]).as_deref(), Some("heading-chapter"));
        assert_eq!(d.base("heading-chapter", &[]).as_deref(), Some("heading"));
        assert_eq!(d.contents.has.get("section"), Some(&false));
        assert_eq!(d.numbering["preface"].written.as_deref(), Some("i"));
        // It is the same when it is written and read again.
        assert_eq!(design(serde_json::to_value(&d).unwrap()), d);
        let changes = json!({"levels": ["act", "scene"], "parts/scene/again": "act"});
        let (d, left_out) = Design::changed(json!({}), changes.as_object().unwrap()).unwrap();
        assert!(left_out.is_empty() && d.levels.len() == 2 && d.parts["scene"].again.as_deref() == Some("act"));
    }

    #[test]
    fn a_kind_of_the_writers_own_is_as_what_it_is_based_on() {
        let d = with_kinds();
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
                if let Some(at) = value.as_str().and_then(|v| v.strip_prefix('@')).filter(|_| setting != "sign") {
                    let is_there =
                        if setting == "font" { d.fonts.contains_key(at) } else { d.colours.contains_key(at) };
                    assert!(is_there, "{name}: {at}");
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
            assert!(d.is_of(kind).is_some(), "{kind}");
            for style in [&part.heading, &part.text].into_iter().flatten() {
                assert!(d.styles.contains_key(style), "{kind}: {style}");
            }
        }
        // It says how what every text has looks, and nothing of any kind: those are of the types that bring them.
        for every in [CAPTION, TABLE_CAPTION, CAPTION_NUMBER, "item", "numbered", "todo"] {
            assert!(d.styles.contains_key(every), "{every}");
        }
        for kind in all_kinds().iter().filter(|kind| !matches!(kind.id.as_str(), "text" | "code")) {
            assert!(!d.styles.contains_key(&kind.id), "{}", kind.id);
        }
    }
    /// What a type of one's own is saved with: the design and all that the
    /// document says otherwise, its row of pages with those laid by hand, without
    /// what is said of one element by its id.
    #[test]
    fn a_design_as_a_type_holds_it_whole() {
        let said = laid_over(
            &Design::plain_said(),
            &json!({
                "pages": {
                    "opening": {"boxes": {"head": {"carries": {"element": "title"}}}},
                    "page-a": {"own": true, "based": "opening", "boxes": {"x": {"top": 3}}},
                    "page-b": {"own": true, "based": "text"},
                    "page-c": {"own": true, "based": "text"},
                    "page-d": {"own": true, "based": "text"},
                    "design-mine": {"name": "Mine", "based": "text"},
                },
                "uses": {
                    "all": {"page": "page-a", "then": ["page-b", "design-mine", "text"]},
                    "chapter": {"page": "opening", "then": ["page-b"]},
                    "#e1": {"page": "page-c", "then": ["page-b"]},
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
        for has in ["opening", "design-mine", "page-a", "page-b"] {
            assert!(d.pages.contains_key(has), "{has}");
        }
        assert!(d.is_own("page-a"), "it is laid by hand in a document of the type too");
        assert_eq!(d.uses["all"].then, ["page-b", "design-mine", "text"]);
        // What is of one element, and what no page is made by, is the document's own.
        let mut keeps: Vec<&str> = kept.keys().map(String::as_str).collect();
        keeps.sort();
        assert_eq!(keeps, ["pages/page-c", "pages/page-d", "uses/#e1"]);
        assert!(!d.uses.contains_key("#e1") && !d.pages.contains_key("page-c"));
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
        let mut d = with_kinds();
        d.styles.insert("pull".into(), Said::from_iter([("based".into(), json!("strong"))]));
        d.styles.insert("kicker".into(), Said::from_iter([("based".into(), json!("standfirst"))]));
        let k1 =
            OwnKind { id: "k1".into(), family: kinds::Family::Words, based_on: "text".into(), ..Default::default() };
        let own: Vec<OwnKind> = all_kinds().into_iter().chain([k1]).collect();
        d.styles.insert("k1".into(), Said::new());
        let styles = d.text_styles(&own);
        for can in ["text", "standfirst", "abstract", "quote", "code", "title-page", "title-page-title", "kicker"] {
            assert!(styles.iter().any(|s| s == can), "{can}: {styles:?}");
        }
        for cannot in
            ["em", "strong", "foreign", "term", "heading-sign", "note-call", "number-text", "pull", "k1", "lead"]
        {
            assert!(!styles.iter().any(|s| s == cannot), "{cannot}: {styles:?}");
        }
        // The marks of words the engine reads are all among them; `code` is a mark alone where no kind is called so.
        assert!(super::super::reading::MARKS.iter().all(|mark| OF_WORDS.contains(mark)));
        assert!(!d.text_styles(&[]).contains(&"code".to_owned()));
    }
}
