//! The numberings of a text: what is numbered along it, and how. An element has as many as the writer wants, and each
//! holds for the element and all that is under it; a document type can have some too (`numberings` in its design).
//! `src/lib/api/numberings.ts` has the same.
//!
//! Nothing here is named for a kind of text or made for one: every setting is the same for every numbering.
//!
//! How they count is the same rule as the window has (`src/lib/project/model/numberings.ts`), and both are held to
//! `tests/numberings.json`. A text is gone through once, in its order, with all its numberings at a time. What each of
//! them numbers there is its *unit*: a passage, a paragraph, a line, a place (`units.rs`). For every unit
//! (`count.rs`):
//!
//! - It is counted where the numbering holds for its paragraph, the kind of that is ticked and there is something in it
//!   to read, or where the writer said that it is. A numbering that is turned on for some paragraphs counts no other
//!   kinds among them than those that are ticked.
//! - The count begins again where that is said of the numbering, or by hand of this unit.
//! - What was typed by hand is its number, and the count goes on from the last number in that: 46 after 45a, 1094a2 after
//!   1094a1, 7 after 4-6, -2 after -3 (`written.rs`). Something without a number is printed, and the count goes on as if
//!   the unit was not there.
//! - One that is said to be part of the one before has the number of that.
//! - It is printed where its number can be divided by *Show every*, where it was typed, and where it is said by hand.
//!
//! Two texts side by side are counted each by itself, and the text around them by itself; but what another numbering
//! begins again at in the text around them holds for all three.
//!
//! What stands at one place in the text is counted in the order of what leans on what: a chapter before the verse that
//! begins again at it.
//!
//! **A document is counted once** (`whole.rs`, [`Numbered::of`]), and what is asked after that is looked up. What only the
//! pages know, the lines as they fell and which page each is on, is told by them when they are all made
//! ([`Numbered::on_pages`]): the same is then counted once more by the same rule, with the lines of the pages among it.

mod count;
#[cfg(test)]
mod tests;
mod units;
mod whole;
mod written;

use std::collections::BTreeMap;

use serde::de::DeserializeOwned;
use serde::{Deserialize, Deserializer, Serialize};
use serde_json::{Map, Value};

pub use count::{Counter, Number, Usually};
pub use units::{Lane, Reached, Unit, Units, units_of};
pub use whole::{LineOnPage, NumberAt, Numbered, NumberedText, OnPages, Paragraph, Refers, TextIn, texts_of};
pub use written::{IN_LETTERS, named_in, patterned, read_number, write_number};

/// What stands in [`Numbering::kinds`] for the names of elements that are printed, for what is in tables, and for the
/// notes that stand at the end of the text, whose lines only a numbering of the lines of the page can count.
pub const HEADINGS: &str = "heading";
pub const TABLES: &str = "table";
pub const NOTES: &str = "note";

/// What a numbering numbers: each passage as a whole, each paragraph, each line as the writer broke it, each line as it
/// falls on the page, or the places in the text where the writer puts a number.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum Numbers {
    Passages,
    Paragraphs,
    Lines,
    PageLines,
    Places,
}

/// Where a number stands: in a margin, in the text before what it is of, or on a line of its own above that.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum NumberPosition {
    Left,
    Right,
    Inner,
    Outer,
    Text,
    Above,
}

/// Where the count begins again: nowhere, or at each of these; or at each number of another numbering, by its id.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum NumbersAgain {
    #[default]
    Never,
    Page,
    Element,
    Passage,
    At(String),
}

/// Whether the first number, where the count begins, is printed, whatever *Show every* says.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum FirstNumber {
    Always,
    Never,
}

/// A numbering. What is not said is as the functions below have it. One that says neither its id nor what it numbers is
/// none; anything else that cannot be read is as if it was not said.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Numbering {
    /// By which the text says what is said of it. The nearest over a text with an id is the one that is meant.
    pub id: String,
    /// What the writer calls it; nothing where that is what it numbers.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    pub numbers: Numbers,
    /// A number is printed where it can be divided by this: 5 of lines and 1 of the others where nothing is said.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub every: Option<f64>,
    /// The left margin where nothing is said, and in the text for places.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub position: Option<NumberPosition>,
    /// It holds only for the paragraphs where it is turned on, and of these counts those of its kinds.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "std::ops::Not::not")]
    pub chosen: bool,
    /// The kinds of paragraph that are counted or not where that is otherwise than the kinds themselves say, by their
    /// ids; and [`HEADINGS`], [`TABLES`] and [`NOTES`], which are not. So it is also for a paragraph that the numbering
    /// is turned on for.
    #[serde(default, deserialize_with = "sound_each", skip_serializing_if = "BTreeMap::is_empty")]
    pub kinds: BTreeMap<String, bool>,
    /// Empty lines are counted too.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "std::ops::Not::not")]
    pub empty: bool,
    /// How a number is written, by an example of it: `1` where nothing is said.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub form: Option<String>,
    /// What is printed, with `%n` for the number and `%{id}` for that of another numbering: `%n` where nothing is said.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    /// The same for a cross-reference to it.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub refers: Option<String>,
    /// What the count begins with: 1 where nothing is said.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub begin: Option<String>,
    /// How much each number is raised by: 1 where nothing is said.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub step: Option<f64>,
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub again: Option<NumbersAgain>,
    /// Nothing where the first number is as the others.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub first: Option<FirstNumber>,
    /// From the number to the text, in points; nothing where that is as the style of numbers has it.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub distance: Option<f64>,
    /// The distance is from the paragraph, and not from the column it stands in.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "std::ops::Not::not")]
    pub from_paragraph: bool,
    /// How its characters look otherwise than the style of numbers: what can be said of words in a design.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Map::is_empty")]
    pub look: Map<String, Value>,
}

/// A whole number as the window rounds one.
fn rounded(n: f64) -> i64 {
    (n + 0.5).floor() as i64
}

impl Numbering {
    /// A numbering of which nothing more is said.
    pub fn new(id: impl Into<String>, numbers: Numbers) -> Numbering {
        Numbering {
            id: id.into(),
            name: None,
            numbers,
            every: None,
            position: None,
            chosen: false,
            kinds: BTreeMap::new(),
            empty: false,
            form: None,
            text: None,
            refers: None,
            begin: None,
            step: None,
            again: None,
            first: None,
            distance: None,
            from_paragraph: false,
            look: Map::new(),
        }
    }

    pub fn every(&self) -> i64 {
        let usual = if matches!(self.numbers, Numbers::Lines | Numbers::PageLines) { 5 } else { 1 };
        self.every.filter(|every| *every > 0.0).map_or(usual, rounded)
    }

    pub fn position(&self) -> NumberPosition {
        let usual = if self.numbers == Numbers::Places { NumberPosition::Text } else { NumberPosition::Left };
        self.position.unwrap_or(usual)
    }

    /// The margin that its numbers stand in, where they do. The lines of the page are not known as the text is set, so theirs
    /// can stand nowhere else.
    pub fn margin(&self) -> Option<NumberPosition> {
        match self.position() {
            NumberPosition::Text | NumberPosition::Above if self.numbers == Numbers::PageLines => {
                Some(NumberPosition::Left)
            }
            NumberPosition::Text | NumberPosition::Above => None,
            margin => Some(margin),
        }
    }

    pub fn step(&self) -> i64 {
        Some(self.step.map_or(1, rounded)).filter(|step| *step != 0).unwrap_or(1)
    }

    /// Where its count begins again.
    pub fn again(&self) -> &NumbersAgain {
        self.again.as_ref().unwrap_or(&NumbersAgain::Never)
    }

    /// The id of the numbering at whose numbers it begins again.
    pub fn again_at(&self) -> Option<&str> {
        if let Some(NumbersAgain::At(id)) = &self.again { Some(id) } else { None }
    }

    /// Whether what it counts is known on the pages alone: the lines of these, and a count that begins again on each; and
    /// so one that begins again at such a one among `all`, or prints the number of it.
    pub fn is_of_pages(&self, all: &[&Numbering]) -> bool {
        fn is<'a>(of: &'a Numbering, all: &[&'a Numbering], seen: &mut Vec<&'a str>) -> bool {
            if of.numbers == Numbers::PageLines || *of.again() == NumbersAgain::Page {
                return true;
            }
            if seen.contains(&of.id.as_str()) {
                return false;
            }
            seen.push(&of.id);
            let leans_on = named_in(of.text.as_deref()).into_iter().chain(of.again_at()).collect::<Vec<_>>();
            all.iter().any(|other| leans_on.contains(&other.id.as_str()) && is(other, all, seen))
        }
        is(self, all, &mut Vec::new())
    }

    /// Whether what a cross-reference to it says is known on the pages alone, as where that has the number of such a one.
    pub fn is_referred_on_pages(&self, all: &[&Numbering]) -> bool {
        let names = named_in(self.refers.as_deref());
        self.is_of_pages(all) || all.iter().any(|other| names.contains(&other.id.as_str()) && other.is_of_pages(all))
    }

    /// The names of elements, or what is in tables, is ticked among its kinds.
    fn ticks(&self, what: &str) -> bool {
        self.kinds.get(what).copied().unwrap_or_default()
    }
}

/// A numbering as it is handed over with a document.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct NumberingHanded {
    /// Its own in the document: a copy of an element has numberings of the same ids.
    pub key: String,
    #[serde(flatten)]
    pub of: Numbering,
}

/// What the writer said by hand of one number, or of a line that has none. For a passage and a paragraph it stands at
/// the first line of it.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NumberSaid {
    /// What was typed in its place, from which the count goes on.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub number: Option<String>,
    /// Whether it is numbered, whatever else says.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub counted: Option<bool>,
    /// Whether it is printed, whatever else says.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub shown: Option<bool>,
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub position: Option<NumberPosition>,
    /// Whether the count begins again here, whatever else says.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub again: Option<bool>,
    /// Counted together with the one before, as one.
    #[serde(default, deserialize_with = "sound", skip_serializing_if = "std::ops::Not::not")]
    pub joined: bool,
}

impl NumberSaid {
    pub fn is_nothing(&self) -> bool {
        *self == NumberSaid::default()
    }
}

/// What is said by hand at a line, by the ids of the numberings.
pub type NumbersSaid = BTreeMap<String, NumberSaid>;

/// Which numberings are turned on and off for a paragraph alone, by their ids: where they hold, while its kind says whether
/// it is counted there.
pub type NumberingsHeld = BTreeMap<String, bool>;

/// A value that cannot be read is as if it was not said, and takes nothing else with it.
pub(crate) fn sound<'de, D: Deserializer<'de>, T: DeserializeOwned + Default>(from: D) -> Result<T, D::Error> {
    Ok(serde_json::from_value(Value::deserialize(from)?).unwrap_or_default())
}

/// The same of what is said by names: only the names whose value cannot be read are left out.
pub(crate) fn sound_each<'de, D: Deserializer<'de>, T: DeserializeOwned>(
    from: D,
) -> Result<BTreeMap<String, T>, D::Error> {
    let Value::Object(said) = Value::deserialize(from)? else { return Ok(BTreeMap::new()) };
    Ok(said.into_iter().filter_map(|(name, value)| Some((name, serde_json::from_value(value).ok()?))).collect())
}

/// The same of a list, as that of the numberings of a document or of a design (`numberings`).
pub fn sound_list<'de, D: Deserializer<'de>, T: DeserializeOwned>(from: D) -> Result<Vec<T>, D::Error> {
    let Value::Array(said) = Value::deserialize(from)? else { return Ok(Vec::new()) };
    Ok(said.into_iter().filter_map(|value| serde_json::from_value(value).ok()).collect())
}
