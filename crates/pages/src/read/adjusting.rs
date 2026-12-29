//! What the writer has said of one place alone, whatever the design says: of
//! a paragraph or some words of it, of a line, of the space between two
//! words, of a picture, of one page or a box on it. The other side of it is
//! `AdjustedAt` in `src/lib/api/pages.ts`.
//!
//! Each is kept by the element it was made in, with its place in the text,
//! which the window has followed through every change. What is said is a set
//! as a style is ([`Said`]), in which a length is fixed, or asked to be so
//! much more. Of a line, of a space and of how the lines of a paragraph fall
//! ([`MORE_LINES`]), what was asked holds only in the surroundings it was
//! asked in ([`AskedIn`]): else it sleeps, and the window is told that it does.
//!
//! What is said of a text is laid over the rest as the text is read
//! (`reading.rs`); what is said of a page is found when the page is made
//! that has the letter it goes with (`filling.rs`). What is said of the
//! numbers of pages, of one page or of an element, is found when all pages
//! are made (`running.rs`).

use std::collections::{BTreeMap, HashMap};
use std::ops::Range;
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::carried::How;
use super::design::{Design, PageNumbers};
use super::reading::{Place, Step};
use super::ready::{Came, Ready, THING};
use super::settings::{Look, Said, read};
use super::sheet::{BOXES, Carries, lay_alone};
use glaukopis_document::OwnKind;

/// What is said of less than the whole document.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Nearer {
    /// What is said of the design within an element and all that stands under it, by its id (`within.rs`).
    pub within: BTreeMap<String, Said>,
    /// The designs of elements that have a document type of their own, by their ids: each holds where the element is a
    /// text of its own in a box (`own.rs`).
    pub types: BTreeMap<String, Design>,
    /// The kinds of those of them whose kinds are not the document's: each list holds where the design does.
    pub kinds: BTreeMap<String, Vec<OwnKind>>,
    /// What there is within elements of kinds that the document has not, by their ids: it holds under what is said within
    /// them (`within.rs`), in the text of the document, and in no box that shows an element with a type of its own.
    pub kinds_within: BTreeMap<String, KindsWithin>,
    pub adjusted: Vec<Adjusted>,
    /// The paragraph that the writer is in, who writes on the pages: it has its line there though nothing is written in it.
    pub writes: Option<Place>,
}

/// The kinds that the text of an element has besides those of the document that it stands in, since it is of a document of
/// its own too: each is as that one says it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct KindsWithin {
    /// All that the text of the element has so, in the order they are asked in, after the document's own.
    pub kinds: Vec<OwnKind>,
    /// How those look that no element over this one has: changes of the design that holds there.
    pub said: Said,
}

/// What an adjustment is made at.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum On {
    Paragraph,
    Line,
    Words,
    Space,
    Picture,
    Table,
    Box,
    Page,
    /// A page of the writer's own that stands right after the one that has a letter, and so follows the text. What is
    /// said is said of that page alone.
    After,
    /// Half of a tie: a word of one text that stands with one of another, or
    /// all of an element in step with another (`ties.rs`).
    Tie,
    /// Where a page began when the pages were kept: its first letter, and
    /// `page`, the number it had then (`keeping.rs`).
    Kept,
    /// The numbers of pages ([`NumbersSaid`]): with the first letter of a page, from that page; with no place, from
    /// where the element begins.
    Numbers,
}

/// A place in the text of an element.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct There {
    pub steps: Vec<Step>,
    #[serde(default)]
    pub at: u32,
}

/// In what surroundings something was asked for.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct AskedIn {
    /// The words as they were printed ([`words_of`]): of a paragraph all of them.
    pub words: String,
    /// How wide the room of their line was: nought of a paragraph, whose lines may each have another.
    pub width: f64,
    pub font: String,
    pub size: f64,
}

/// What was said of one place.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Adjusted {
    pub id: String,
    pub element: Arc<str>,
    pub on: On,
    /// From its first letter up to the place after its last.
    #[serde(default)]
    pub from: Option<There>,
    #[serde(default)]
    pub to: Option<There>,
    /// The name of a box in the design of its page.
    #[serde(default, rename = "box")]
    pub of: Option<String>,
    /// The box is this: one that was drawn on the page, which no design has,
    /// and all that is said of it. Without a place it goes with what it names.
    #[serde(default)]
    pub drawn: bool,
    pub said: Said,
    /// In what surroundings it was asked, where it holds in no others. Of a paragraph only how its lines fall is asked
    /// so ([`MORE_LINES`]), which the window keeps apart from what else is said of it.
    #[serde(default)]
    pub asked: Option<AskedIn>,
}

/// So many lines more than a paragraph would have, or fewer (`Look::more_lines`): what is asked of it for how its lines
/// fall, which is of no account once its words are others.
pub const MORE_LINES: &str = "moreLines";

impl AskedIn {
    /// Whether some letters stand in the surroundings, but for the width, which the page decides.
    pub fn is(&self, ready: &Ready, from: u32, to: u32) -> bool {
        let Look { font, size, .. } = &*ready.look;
        font.family == self.font && (size - self.size).abs() < 0.01 && words_of(ready, from, to) == self.words
    }

    /// The same of all of a paragraph.
    pub fn is_all(&self, ready: &Ready) -> bool {
        self.is(ready, 0, u32::MAX)
    }
}

/// What was said of the places of a document, by the element that each is
/// in, and which of it came to something as the document was read.
#[derive(Debug, Default)]
pub struct Adjusting<'a> {
    all: &'a [Adjusted],
    of: HashMap<&'a str, Vec<usize>>,
    used: Vec<bool>,
}

impl<'a> Adjusting<'a> {
    pub fn new(all: &'a [Adjusted]) -> Adjusting<'a> {
        let mut of: HashMap<&str, Vec<usize>> = HashMap::new();
        for (n, one) in all.iter().enumerate() {
            of.entry(&one.element).or_default().push(n);
        }
        Adjusting { all, of, used: vec![false; all.len()] }
    }

    fn at(&self, place: &Place) -> impl Iterator<Item = (usize, &'a Adjusted)> + use<'a> {
        let there = place.element.as_deref().and_then(|id| self.of.get(id)).cloned().unwrap_or_default();
        let all = self.all;
        there.into_iter().map(move |n| (n, &all[n]))
    }

    /// All that is said of the paragraph, or of the picture, that stands at a
    /// place, each to be laid over those before it. A paragraph that the writer
    /// has divided is all of those it came to be. What was asked of how its
    /// lines fall is not among it (`of_lines`).
    pub fn whole(&mut self, on: On, place: &Place) -> Vec<&'a Said> {
        let mut out = Vec::new();
        for (n, one) in self.at(place).filter(|(_, one)| one.on == on && one.asked.is_none() && one.is_at(place)) {
            self.used[n] = true;
            out.push(&one.said);
        }
        out
    }

    /// What was asked of how the lines of the paragraph at a place fall, in
    /// some surroundings: whether it stands in these is known only once its
    /// words are read, and it is said of it then (`Reader::ask_lines`).
    pub fn of_lines(&self, place: &Place) -> Vec<(usize, &'a Adjusted)> {
        self.at(place).filter(|(_, one)| one.on == On::Paragraph && one.asked.is_some() && one.is_at(place)).collect()
    }

    /// What is said of places within a text: of words, spaces and lines,
    /// each with its first letter and the one after its last.
    pub fn within(&self, on: On, place: &Place) -> Vec<(u32, u32, usize, &'a Adjusted)> {
        let of = |(n, one): (usize, &'a Adjusted)| {
            let from = one.from.as_ref().filter(|from| one.on == on && from.steps == place.steps)?;
            // What has come to go on into the next paragraph goes to the end of this.
            let to = one.to.as_ref().map_or(from.at + 1, |to| if to.steps == from.steps { to.at } else { u32::MAX });
            Some((from.at, to, n, one))
        };
        self.at(place).filter_map(of).collect()
    }

    pub fn uses(&mut self, n: usize) {
        self.used[n] = true;
    }

    /// What was said of pages, and of boxes on them.
    pub fn of_pages(&self) -> impl Iterator<Item = (usize, &'a Adjusted)> + use<'a> {
        self.all.iter().enumerate().filter(|(_, one)| matches!(one.on, On::Page | On::Box | On::After))
    }

    /// Where pages began when they were kept.
    pub fn of_kept(&self) -> impl Iterator<Item = (usize, &'a Adjusted)> + use<'a> {
        self.all.iter().enumerate().filter(|(_, one)| one.on == On::Kept)
    }

    /// What is said of the numbers of pages.
    pub fn of_numbers(&self) -> impl Iterator<Item = (usize, &'a Adjusted)> + use<'a> {
        self.all.iter().enumerate().filter(|(_, one)| one.on == On::Numbers)
    }

    /// The halves of ties.
    pub fn of_ties(&self) -> impl Iterator<Item = (usize, &'a Adjusted)> + use<'a> {
        self.all.iter().enumerate().filter(|(_, one)| one.on == On::Tie)
    }

    /// Those that came to nothing, by their ids.
    pub fn asleep(&self) -> impl Iterator<Item = String> {
        self.all.iter().zip(&self.used).filter(|(_, used)| !**used).map(|(one, _)| one.id.clone())
    }
}

/// What is said of a page alone, by the letter that it goes with.
#[derive(Debug, Clone, PartialEq)]
pub struct Pin {
    /// The thing in the row, and how far into its text.
    pub item: usize,
    pub at: usize,
    /// What is said, as a design of pages says it; the boxes that are drawn
    /// on the page under [`DRAWN`] in the place of `boxes`.
    pub said: Said,
    pub goes: Goes,
    /// The box of the design that is on the page of this letter, or on those before it or after it, and no others.
    pub here: Option<(Arc<str>, Here)>,
}

/// Which of the pages of a design a box of it is on, by the letter that something is said of it with.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Here {
    /// It begins on the page of the letter, and is on none before.
    Begins,
    /// That is the last page that has it.
    Ends,
    /// It is not on that page any more, nor on any after it.
    Stops,
    /// It is not on that page alone.
    Out,
}

/// What says that of a box, among what is said of it.
const HERE: &str = "here";

/// What says that an image or a table that was taken out of its line goes with the text after it, and not with that
/// before it: `"after"`.
const WITH: &str = "with";

/// What says that something said of a box holds on a page by the number that this has among all, counted from 1, and
/// follows no text: `"onPage": 3`. It has no letter then.
const ON_PAGE: &str = "onPage";

/// What something that is said of one page goes with, and so which page that is.
#[derive(Debug, Clone, PartialEq)]
pub enum Goes {
    /// The page of this number, whatever stands on it.
    Page(usize),
    /// A letter: the page that has it.
    Letter,
    /// What it names, of a box that was drawn, by the id of that: the page
    /// on which that begins, which is where the text comes to the place where
    /// it was written (the thing of the pin), unless another box has had it
    /// begin before. Its letter is none, or one that is in what it names,
    /// which stands where the box does.
    Named(Arc<str>),
    /// A place in the row, of a box that was drawn and has no letter to go
    /// with: the page on which the text comes there.
    Place,
    /// A letter, but of the page that has it: it is a page of its own after that.
    After,
}

/// A page of the writer's own that follows a letter: the thing and how far into its text, and how many others that
/// follow the same letter stand before it.
pub type Follows = (usize, usize, usize);

/// How far into its thing a pin is that goes with no letter.
pub const NO_LETTER: usize = usize::MAX;

/// The boxes of one page alone that no design has, in what is said of that page.
pub const DRAWN: &str = "drawn";

/// The design that is the own of a page that follows the text, in what is said of that page; and where it stands among
/// those that follow the same letter, the least first.
pub const DESIGN: &str = "design";
pub const ORDER: &str = "order";

impl Pin {
    /// What an adjustment of a page, or of a box on it, says of that page.
    pub fn said(one: &Adjusted) -> Option<Said> {
        match (one.on, &one.of) {
            (On::Page | On::After, _) => Some(opened(&one.said)),
            (On::Box, Some(name)) => {
                let mut of = one.said.clone();
                of.remove(HERE);
                of.remove(WITH);
                of.remove(ON_PAGE);
                let boxes = Said::from_iter([(name.clone(), Value::from(of))]);
                let of = if one.drawn { DRAWN } else { "boxes" };
                Some(Said::from_iter([(of.to_owned(), boxes.into())]))
            }
            _ => None,
        }
    }

    /// Where it stands among those of the same letter: of pages of the writer's own, in the order that is said.
    pub fn order(&self) -> f64 {
        if self.goes == Goes::After { order_of(&self.said) } else { 0.0 }
    }

    /// Whether a box that was drawn goes with the text after what it names.
    pub(super) fn is_after(one: &Adjusted) -> bool {
        one.drawn && one.said.get(WITH).and_then(Value::as_str) == Some("after")
    }

    /// The number of the page that something said of a box of a design is always on, where it follows no text.
    pub fn always_on(one: &Adjusted) -> Option<usize> {
        let is_of_design = one.on == On::Box && !one.drawn && one.from.is_none();
        one.said.get(ON_PAGE).filter(|_| is_of_design)?.as_u64().map(|n| n as usize)
    }

    /// Which pages it says that a box of their design is on.
    pub fn here(one: &Adjusted) -> Option<(Arc<str>, Here)> {
        let name = one.of.as_deref().filter(|_| one.on == On::Box && !one.drawn)?;
        Some((name.into(), serde_json::from_value(one.said.get(HERE)?.clone()).ok()?))
    }
}

/// Where what is said of the numbers of pages holds (`numbered.rs`), of a page or of an element.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum NumbersHold {
    /// On that page alone.
    Page,
    /// From there on, until something later says otherwise.
    #[default]
    On,
    /// In the element, from the page it begins on to the one it ends on; after it, what held before it.
    In,
}

/// What is said of the numbers of pages at one place.
#[derive(Debug, Clone, PartialEq)]
pub struct NumbersSaid {
    /// The id of the adjustment.
    pub id: String,
    pub at: NumbersAt,
    pub said: PageNumbers,
    pub holds: NumbersHold,
}

/// Where what is said of the numbers of pages goes.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum NumbersAt {
    /// The page that has a letter: the thing in the row, and how far into its text.
    Letter(usize, usize),
    /// Where an element begins, by its number among the elements of the document.
    Element(usize),
}

impl NumbersSaid {
    /// What an adjustment says of the numbers of pages, and where it holds: what says nothing is from there on. Of
    /// one with a letter, *in* is from there on too, as that is of no element.
    pub fn of(one: &Adjusted) -> (PageNumbers, NumbersHold) {
        let said: PageNumbers = serde_json::from_value(Value::from(one.said.clone())).unwrap_or_default();
        let holds = one.said.get("holds").and_then(|h| serde_json::from_value(h.clone()).ok()).unwrap_or_default();
        (said, holds)
    }
}

/// Where a page began when the pages were kept: the thing in the row, how
/// far into its text, and the number the page had then.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub struct Kept {
    pub item: usize,
    pub at: usize,
    pub page: usize,
}

/// The ways in which two elements are kept in step all through.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub struct Ways {
    pub numbers: bool,
    pub paragraphs: bool,
    pub evenly: bool,
}

/// Half of a tie, as the document says it.
#[derive(Debug, Clone, PartialEq)]
pub struct Half {
    /// The id of the adjustment.
    pub id: String,
    /// What tells the two halves of one tie from those of another.
    pub tie: String,
    pub element: Arc<str>,
    /// The element of the other half.
    pub with: Arc<str>,
    /// The word it is at, where it is made at one.
    pub at: Option<(usize, usize)>,
    /// The two stand on the same page, and not only on two that face each other.
    pub same: bool,
    pub ways: Ways,
}

impl Half {
    /// What a half says, without its place.
    pub fn said(one: &Adjusted) -> Option<Half> {
        let said = &one.said;
        let text = |name: &str| said.get(name).and_then(Value::as_str).filter(|s| !s.is_empty());
        let ways = said.get("ways").and_then(Value::as_array);
        let has = |way: &str| ways.is_some_and(|all| all.iter().any(|w| w.as_str() == Some(way)));
        Some(Half {
            id: one.id.clone(),
            tie: text("tie")?.to_owned(),
            element: one.element.clone(),
            with: text("with")?.into(),
            at: None,
            same: text("pages") == Some("same"),
            ways: Ways { numbers: has("numbers"), paragraphs: has("paragraphs"), evenly: has("evenly") },
        })
    }
}

/// A box that was drawn on one page, by what it names there.
#[derive(Debug, Clone, PartialEq)]
pub struct Drawn {
    pub carries: Carries,
    /// How it carries that.
    pub how: How,
}

impl Adjusted {
    /// Whether it is said of the paragraph, or of the picture, that stands at a place.
    fn is_at(&self, place: &Place) -> bool {
        let Some(from) = &self.from else { return false };
        let to = self.to.as_ref().filter(|_| self.on == On::Paragraph).unwrap_or(from);
        from.steps <= place.steps && place.steps <= to.steps
    }

    /// What a box that was drawn names, an element or a picture, where it names one.
    pub(super) fn names(&self) -> Option<Drawn> {
        if !self.drawn || self.on != On::Box {
            return None;
        }
        Drawn::of(&self.said)
    }

    /// All that boxes name on one page alone: this, which was drawn or shows something else there than on the others; or
    /// those on this page of the writer's own.
    pub(super) fn all_named(&self, design: &Design) -> Vec<Drawn> {
        if self.on != On::After {
            return Drawn::of(&self.said).filter(|_| self.on == On::Box).into_iter().collect();
        }
        let said = opened(&self.said);
        boxes_drawn(design, &said).filter_map(|of| Drawn::of(of.as_object()?)).collect()
    }

    /// Whether it is a page of the writer's own that follows the text: one that names a design and has lost it, as where
    /// another document type was chosen, is none.
    pub fn is_page(&self, design: &Design) -> bool {
        self.on == On::After && (!self.said.contains_key(DESIGN) || design.own_of(&self.said).is_some())
    }

    /// Where a page of the writer's own stands among those that follow the same letter.
    pub fn order(&self) -> f64 {
        order_of(&self.said)
    }
}

/// The same, by what is said of the page.
pub(crate) fn order_of(said: &Said) -> f64 {
    said.get(ORDER).and_then(Value::as_f64).unwrap_or(0.0)
}

/// The boxes of a page that no other page has, as what is said of it alone has them: those that were drawn on it, and
/// those that its own design says, where it follows the text and has one.
pub(crate) fn boxes_drawn<'a>(design: &'a Design, said: &'a Said) -> impl Iterator<Item = &'a Value> {
    let own = design.own_of(said).and_then(|own| design.pages.get(own)?.get(BOXES));
    let drawn = [said.get(DRAWN), own].into_iter().flatten().filter_map(Value::as_object);
    drawn.flat_map(|boxes| boxes.values())
}

impl Drawn {
    /// What a box names by what is said of it.
    fn of(said: &Said) -> Option<Drawn> {
        let carries: Carries = serde_json::from_value(said.get("carries")?.clone()).ok()?;
        carries.given().filter(|id| !id.is_empty())?;
        Some(Drawn { carries, how: How::of(&read(said)) })
    }
}

/// What is said of a page with what it says of its boxes, `boxes/text/columns`,
/// in the place that the design of a page has that in.
fn opened(said: &Said) -> Said {
    let mut out = Said::new();
    for (name, value) in said {
        let mut names = name.split('/').rev();
        let last = names.next().unwrap_or_default();
        let of = names.fold(Said::from_iter([(last.to_owned(), value.clone())]), |of, name| {
            Said::from_iter([(name.to_owned(), of.into())])
        });
        lay_alone(&mut out, &of);
    }
    out
}

/// A line of which something was asked in a room of some width, by the place
/// of its text and a letter in the middle of it.
#[derive(Debug, Clone, PartialEq)]
pub struct AskedLine {
    pub id: String,
    pub place: Place,
    pub middle: usize,
    pub width: f64,
}

/// What is said of where a word is divided.
pub const DIVIDED: &str = "divided";

/// Takes up what was said of some words that is of no letter of them:
/// whether lines end in them and after them, and where they are divided. Of
/// two things said of one place the last holds. Gives back those that say
/// where a word is divided which is still there, by their numbers.
pub fn said_of_words(ready: &mut Ready, all: &[(u32, u32, usize, &Adjusted)]) -> Vec<usize> {
    let mut used = Vec::new();
    let apart = |a: &Range<usize>, b: &Range<usize>| a.end <= b.start || b.end <= a.start;
    for &(from, to, n, one) in all {
        let there = stretch_of(ready, from, to);
        if there.is_empty() {
            continue;
        }
        let said = |name: &str| one.said.get(name).and_then(Value::as_bool);
        if let Some(together) = said("together") {
            ready.places.close.retain(|other| apart(other, &there));
            ready.places.close.extend(together.then(|| there.clone()));
        }
        if said("withNext") == Some(true) {
            ready.places.close.extend(to_the_next(&ready.text, there.end));
        }
        let divided = one.said.get(DIVIDED).and_then(Value::as_str).map(str::trim);
        let places = match (divided, said("hyphenate")) {
            (Some(said), _) if !said.is_empty() => match places_in(ready, from, to, said) {
                Some(places) => Some(places),
                None => continue,
            },
            (_, Some(false)) => Some(Vec::new()),
            (None, None) => continue,
            // As the rest of the text is.
            _ => None,
        };
        ready.places.divided.retain(|(other, _)| apart(other, &there));
        ready.places.divided.extend(places.map(|places| (there, places)));
        used.push(n);
    }
    used
}

/// Where the letters stand in a text as it is printed that came from a
/// stretch of the writer's, without the spaces about them.
fn stretch_of(ready: &Ready, from: u32, to: u32) -> Range<usize> {
    let (a, b) = (ready.place(from), ready.place(to));
    let there = &ready.text[a.min(b)..a.max(b)];
    let begin = a.min(b) + there.len() - there.trim_start().len();
    begin..begin + there.trim().len()
}

/// From the last letter before a place up to and with the first of the next
/// word on its line; nothing where no word comes.
fn to_the_next(text: &str, at: usize) -> Option<Range<usize>> {
    let last = text[..at].chars().next_back()?;
    let line = text[at..].split('\n').next().unwrap_or_default();
    let (next, letter) = line.char_indices().find(|(_, c)| c.is_alphanumeric() || *c == THING)?;
    Some(at - last.len_utf8()..at + next + letter.len_utf8())
}

/// Where in a text as it is printed the words are divided that came from a
/// stretch of the writer's, by how they were said with a hyphen at each of
/// those places; nothing where these are other words now. The signs about
/// them need not be said.
fn places_in(ready: &Ready, from: u32, to: u32, said: &str) -> Option<Vec<usize>> {
    let there = stretch_of(ready, from, to);
    let alike = |a: char, b: char| a.to_lowercase().eq(b.to_lowercase()) || (a, b) == ('S', 'ß');
    // Each letter of the writer's, which may have come to be more than one: the capital of ß is two.
    let mut letters: Vec<(usize, char, u32)> = Vec::new();
    for (at, c) in ready.text[there.clone()].char_indices() {
        let at = there.start + at;
        let source = ready.came(at..at + c.len_utf8()).0;
        if c != '\u{ad}' && letters.last().is_none_or(|last| last.2 != source) {
            letters.push((at, c, source));
        }
    }
    let first = said.chars().find(|c| *c != '-')?;
    let begin = letters.iter().position(|&(_, c, _)| alike(c, first) || c.is_alphanumeric())?;
    let mut letters = letters[begin..].iter().copied().peekable();
    let mut out = Vec::new();
    for c in said.chars() {
        match letters.peek() {
            // So a hyphen of the word's own is none of those.
            Some(&(_, letter, _)) if alike(letter, c) => _ = letters.next(),
            Some(&(at, ..)) if c == '-' => out.push(at),
            None if c == '-' => {}
            _ => return None,
        }
    }
    letters.all(|(_, c, _)| !c.is_alphanumeric()).then_some(out)
}

/// Where the word begins that a text ends in: after its last space, which may be a wide one and is then more than a byte.
pub(crate) fn word_begins(text: &str) -> usize {
    text.char_indices().rfind(|(_, c)| c.is_whitespace()).map_or(0, |(at, c)| at + c.len_utf8())
}

/// The words of a stretch of a text as they are printed, with one space
/// between each, by the places in the writer's text that they came from. Of
/// a stretch with nothing but the space between two words, those two with it.
pub fn words_of(ready: &Ready, from: u32, to: u32) -> String {
    let text = &ready.text;
    let (mut a, mut b) = (ready.place(from), ready.place(to));
    if a > b {
        (a, b) = (b, a);
    }
    if text[a..b].trim().is_empty() {
        a = word_begins(text[..a].trim_end());
        let next = b + text[b..].len() - text[b..].trim_start().len();
        b = text[next..].find(char::is_whitespace).map_or(text.len(), |n| next + n);
    }
    let seen = |c: &char| !matches!(c, '\u{ad}' | '\u{200b}' | &THING);
    let words: Vec<String> = text[a..b].split_whitespace().map(|word| word.chars().filter(seen).collect()).collect();
    words.join(" ")
}

/// Where the letters of a line stand in the text as it is printed: from the
/// first, with what the program has put before that at the beginning of the
/// paragraph, to the place after the last.
pub fn line_of(ready: &Ready, from: u32, to: u32) -> Range<usize> {
    let (a, b) = (ready.place(from), ready.place(to));
    let own =
        |at: usize| ready.text[..at].char_indices().any(|(n, c)| ready.came(n..n + c.len_utf8()).2 != Came::Nothing);
    let a = if own(a) { a } else { 0 };
    a..ready.text[..b.max(a)].trim_end_matches(' ').len().max(a)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn ready(text: &str) -> Ready {
        let look = Arc::new(Look::default());
        let mut r = Ready::new(look.clone());
        r.given("1. ", &look, 0);
        r.words(text, &look, 0);
        r.done()
    }

    #[test]
    fn a_word_begins_after_a_wide_space_as_after_any_other() {
        assert_eq!(word_begins("Figure 1.\u{2002}Harbour"), "Figure 1.\u{2002}".len());
        assert_eq!((word_begins("The harbour"), word_begins("Harbour"), word_begins("")), (4, 0, 0));
    }

    #[test]
    fn the_words_that_stood_there_are_told_as_they_are_printed() {
        let r = ready("likely that he may fall in\u{ad}to love");
        assert_eq!(words_of(&r, 0, 14), "likely that he");
        // Of a space, the words at its sides.
        assert_eq!(words_of(&r, 6, 7), "likely that");
        assert_eq!(words_of(&r, 29, 30), "into love");
        assert_eq!(words_of(&r, 30, 99), "love");
        // A line at the beginning has the sign that stands there.
        assert_eq!((line_of(&r, 0, 11), line_of(&r, 7, 12)), (0..14, 10..14));
    }

    #[test]
    fn what_is_said_of_a_paragraph_is_said_of_all_that_it_became() {
        let one = |id: &str, on: &str, from: serde_json::Value, to: serde_json::Value, said: serde_json::Value| {
            serde_json::from_value::<Adjusted>(
                json!({"id": id, "element": "a", "on": on, "from": from, "to": to, "said": said}),
            )
            .unwrap()
        };
        let at = |n: u32, at: u32| json!({"steps": [{"block": n}], "at": at});
        let all = [
            one("1", "paragraph", at(2, 0), at(3, 9), json!({"size": {"by": 1}})),
            one("2", "paragraph", at(3, 0), at(3, 9), json!({"size": {"by": 1}, "font": "X"})),
            one("3", "words", at(3, 2), at(3, 5), json!({"size": 4})),
            one("4", "picture", at(5, 0), serde_json::Value::Null, json!({"width": 40})),
        ];
        let mut a = Adjusting::new(&all);
        let place = |step: Step| Place { element: Some("a".into()), steps: vec![step] };
        let mut whole = |place: &Place| a.whole(On::Paragraph, place).len();
        assert_eq!([1, 2, 3].map(|n| whole(&place(Step::Block(n)))), [0, 1, 2]);
        // A note in it is another text.
        assert_eq!(whole(&place(Step::Block(3)).to(Step::Note(4))), 0);
        assert_eq!(a.within(On::Words, &place(Step::Block(3))).len(), 1);
        assert_eq!(a.asleep().collect::<Vec<_>>(), ["3", "4"]);
        assert_eq!(a.whole(On::Picture, &place(Step::Block(5))).len(), 1);
        assert!(a.whole(On::Paragraph, &Place { element: None, ..place(Step::Block(2)) }).is_empty());
    }
}
