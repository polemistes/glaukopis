//! What can be said of things on a page, and what it comes to.
//!
//! Everything that is adjusted is said in one way: a name and a value
//! (`"size": 10.5`). A text style, what a box gives the text in it and an
//! adjustment made by hand are each such a set ([`Said`]), laid over one
//! another, the nearest last; what they come to is read into [`Look`], in
//! which nothing is left unsaid. Lengths are in points, shares in parts of
//! one (a space of `0.8` is four fifths of the font's own), and what belongs
//! to letters in parts of their size.

use std::cell::RefCell;
use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

/// What is said of a thing: names and values, only those that were said.
pub type Said = Map<String, Value>;

/// What is said of the size of words as a part of the size they would have
/// had: `"scale": 0.7`. It is no setting by itself, but changes `size`.
const SCALE: &str = "scale";

/// Lays what is said nearer over what is said further out. A null lets go
/// of what was said further out. A `scale` is of what stands under it: of
/// two, the one is a part of the other, and a size said over it ends it.
pub fn over(under: &mut Said, said: &Said) {
    let scale = |s: &Said| s.get(SCALE).and_then(Value::as_f64);
    let whole = match (scale(under), scale(said)) {
        (Some(a), Some(b)) if !said.contains_key("size") => Some(a * b),
        _ => None,
    };
    if said.contains_key("size") {
        under.remove(SCALE);
    }
    for (name, value) in said {
        if value.is_null() {
            under.remove(name);
        } else {
            under.insert(name.clone(), value.clone());
        }
    }
    if let Some(whole) = whole {
        under.insert(SCALE.into(), whole.into());
    }
}

/// How letters are capitals.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Caps {
    #[default]
    None,
    Small,
    Upper,
}

/// Which figures of a font are used.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Figures {
    /// As the font has them.
    #[default]
    Font,
    Lining,
    Oldstyle,
}

/// How lines stand between the sides.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Align {
    #[default]
    Start,
    Middle,
    End,
    Justified,
}

/// Where a paragraph begins.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Begins {
    #[default]
    Text,
    Column,
    Page,
    /// On a page at the right, or at the left.
    Right,
    Left,
}

/// A place in a line that a tab goes to.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Tab {
    /// From the start of the line.
    pub at: f64,
    /// How what follows stands to it.
    pub align: Align,
    /// What fills the room on the way there: a dot, for a contents.
    pub fill: String,
}

/// The whole look of a paragraph and of the words in it, everything said.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Look {
    // Letters.
    /// The family of the font, or one of the document's by its part: `@heading`.
    pub font: String,
    pub size: f64,
    pub weight: u16,
    pub italic: bool,
    /// In parts of the normal width, where the font has others.
    pub width: f64,
    pub caps: Caps,
    pub figures: Figures,
    /// Figures of one width, that stand under each other.
    pub tabular: bool,
    pub ligatures: bool,
    pub rare_ligatures: bool,
    pub old_ligatures: bool,
    /// Other forms the font has, by their four letters: `ss01`, `swsh`.
    pub forms: Vec<String>,
    pub kerning: bool,
    /// Room added between letters, in parts of the size.
    pub tracking: f64,
    /// Lifted from the line, in parts of the size; below nought, lowered.
    pub raise: f64,
    pub underline: bool,
    pub strike: bool,
    pub colour: String,
    /// The colour behind the words.
    pub behind: Option<String>,
    pub language: Option<String>,

    // Lines.
    /// From one line to the next.
    pub line_spacing: f64,
    pub align: Align,
    /// How the last line stands, where the lines are justified.
    pub last_line: Align,
    /// The least, the best and the widest a space between words may be.
    pub space_min: f64,
    pub space_best: f64,
    pub space_max: f64,
    /// How much nearer and further letters may come where a line is justified, in parts of the size.
    pub letter_min: f64,
    pub letter_max: f64,
    /// How much of the signs that may hang past the sides does: 1 for all, 0 for none.
    pub hang: f64,
    /// A last line is not shorter than this, in parts of the size.
    pub shortest_last: f64,

    // Dividing words.
    pub hyphenate: bool,
    pub hyphen_before: u32,
    pub hyphen_after: u32,
    /// The shortest word that is divided.
    pub hyphen_shortest: u32,
    /// The most lines after one another that end with a divided word; 0 for any number.
    pub hyphens_in_row: u32,
    /// Words that begin with a capital too.
    pub hyphen_capitals: bool,
    /// The last word of a page or a column too.
    pub hyphen_last: bool,
    /// How readily words are divided: 1 as usual, 0 as readily as not, more for less.
    pub hyphen_cost: f64,

    // Where it stands.
    pub indent_first: f64,
    /// The first line is indented also after a heading or at the start.
    pub indent_always: bool,
    pub indent_start: f64,
    pub indent_end: f64,
    /// Every line but the first.
    pub indent_hanging: f64,
    /// Each line the writer ended begins anew, as a line of verse does: only
    /// what it has too much for its room stands in as far as `indent_hanging`.
    pub lines_apart: bool,
    /// How far in it stands for each step it was set in with Tab.
    pub indent_step: f64,
    pub before: f64,
    pub after: f64,
    /// The room between two of the same kind, or what is said to stand after
    /// another and that, where it is another than the greater of what is
    /// after the one and before the other.
    pub between: Option<f64>,
    pub tabs: Vec<Tab>,
    /// Its lines stand on the lines of the page's grid, where they are as far apart as those.
    pub grid: bool,
    /// Over all the columns.
    pub across: bool,
    /// A first letter so many lines high; 0 for none.
    pub drop_lines: u32,
    pub drop_letters: u32,
    pub drop_gap: f64,
    pub drop_font: String,
    pub drop_colour: String,
    /// So many words at its beginning are as the style `lead` says.
    pub lead_words: u32,

    // Where it may be divided.
    /// The least lines of it that stand alone at the top of a page, and at the foot.
    pub widows: u32,
    pub orphans: u32,
    pub together: bool,
    pub with_next: bool,
    pub begins: Begins,

    // A sign or number before it.
    /// The sign of an item of a list; where it is numbered, how: `1.`, `a)`,
    /// `§ 1.1`, `@figure 1.` (`counting.rs`).
    pub sign: String,
    /// The room between the sign and the text.
    pub sign_room: f64,
    /// The sign stands apart, before the first line, and is not the first in it.
    pub sign_apart: bool,
    /// The sign has a number in it, which counts. Where it has none, or is
    /// not to be shown, a heading, a figure and a table have no sign.
    pub numbered: bool,

    // What is behind and about it.
    pub ground: Option<String>,
    pub border: Option<String>,
    pub border_width: f64,
    /// The sides that have the border, `top bottom start end`; all where nothing is said.
    pub border_sides: String,
    /// Where it is no whole line: how long its strokes are, and the room between them.
    pub border_dash: Vec<f64>,
    /// How far in its corners begin to be round.
    pub corners: f64,
    /// Between the text and the edge of its ground.
    pub inset: f64,
}

impl Default for Look {
    fn default() -> Self {
        Look {
            font: "@text".into(),
            size: 10.5,
            weight: 400,
            italic: false,
            width: 1.0,
            caps: Caps::None,
            figures: Figures::Font,
            tabular: false,
            ligatures: true,
            rare_ligatures: false,
            old_ligatures: false,
            forms: Vec::new(),
            kerning: true,
            tracking: 0.0,
            raise: 0.0,
            underline: false,
            strike: false,
            colour: "#000000".into(),
            behind: None,
            language: None,
            line_spacing: 14.0,
            align: Align::Justified,
            last_line: Align::Start,
            space_min: 0.75,
            space_best: 1.0,
            space_max: 1.45,
            letter_min: 0.0,
            letter_max: 0.0,
            hang: 1.0,
            shortest_last: 2.0,
            hyphenate: true,
            hyphen_before: 2,
            hyphen_after: 3,
            hyphen_shortest: 5,
            hyphens_in_row: 2,
            hyphen_capitals: true,
            hyphen_last: false,
            hyphen_cost: 1.0,
            indent_first: 0.0,
            indent_always: false,
            indent_start: 0.0,
            indent_end: 0.0,
            indent_hanging: 0.0,
            lines_apart: false,
            indent_step: 14.0,
            before: 0.0,
            after: 0.0,
            between: None,
            tabs: Vec::new(),
            grid: false,
            across: false,
            drop_lines: 0,
            drop_letters: 1,
            drop_gap: 2.0,
            drop_font: String::new(),
            drop_colour: String::new(),
            lead_words: 0,
            widows: 2,
            orphans: 2,
            together: false,
            with_next: false,
            begins: Begins::Text,
            sign: String::new(),
            sign_room: 6.0,
            sign_apart: false,
            numbered: false,
            ground: None,
            border: None,
            border_width: 0.5,
            border_sides: String::new(),
            border_dash: Vec::new(),
            corners: 0.0,
            inset: 0.0,
        }
    }
}

impl Look {
    /// What is said, read: a name that is not known, or a value that is none
    /// of its kind, is as if it were not said.
    pub fn read(said: &Said) -> Look {
        let mut look: Look = read(said);
        if let Some(scale) = said.get(SCALE).and_then(Value::as_f64) {
            look.size *= scale;
        }
        look
    }

    /// A number that tells this look from every other.
    pub fn key(&self) -> u64 {
        let mut h = DefaultHasher::new();
        serde_json::to_string(self).unwrap_or_default().hash(&mut h);
        h.finish()
    }
}

/// As many looks are remembered with their numbers by each thread.
const REMEMBERED: usize = 2000;

/// The number of a look ([`Look::key`]), worked out once for each: it is asked
/// for with every few words of a document, which have a few looks among them.
/// One that is remembered is held, so that no other can come to stand in its
/// place in memory, or be changed there.
pub fn key_of(look: &Arc<Look>) -> u64 {
    type Known = HashMap<*const Look, (Arc<Look>, u64)>;
    thread_local!(static KNOWN: RefCell<Known> = RefCell::default());
    KNOWN.with_borrow_mut(|known| {
        if let Some((_, key)) = known.get(&Arc::as_ptr(look)) {
            return *key;
        }
        if known.len() >= REMEMBERED {
            known.clear();
        }
        let key = look.key();
        known.insert(Arc::as_ptr(look), (look.clone(), key));
        key
    })
}

/// Reads a set of what was said into what holds all of it. Where a value
/// cannot be read, that one is left out, and the rest stands.
pub fn read<T: Default + for<'a> Deserialize<'a>>(said: &Said) -> T {
    if let Ok(all) = T::deserialize(&Value::Object(said.clone())) {
        return all;
    }
    let mut sound = Said::new();
    for (name, value) in said {
        let one = Said::from_iter([(name.clone(), value.clone())]);
        if T::deserialize(&Value::Object(one)).is_ok() {
            sound.insert(name.clone(), value.clone());
        }
    }
    T::deserialize(&Value::Object(sound)).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn said(v: Value) -> Said {
        v.as_object().cloned().unwrap()
    }

    #[test]
    fn what_is_nearer_holds_and_a_null_lets_go() {
        let mut s = said(json!({"size": 10, "italic": true}));
        over(&mut s, &said(json!({"size": 12, "italic": null, "hang": 0})));
        let look = Look::read(&s);
        assert_eq!((look.size, look.italic, look.hang), (12.0, false, 0.0));
        assert_eq!(look.line_spacing, Look::default().line_spacing);
    }

    #[test]
    fn a_size_may_be_said_as_a_part_of_what_it_would_have_been() {
        let mut s = said(json!({"size": 10}));
        over(&mut s, &said(json!({"scale": 0.8})));
        over(&mut s, &said(json!({"scale": 0.5})));
        assert_eq!(Look::read(&s).size, 4.0);
        over(&mut s, &said(json!({"size": 12})));
        assert_eq!(Look::read(&s).size, 12.0);
    }

    #[test]
    fn a_value_that_cannot_be_read_takes_nothing_else_with_it() {
        let look = Look::read(&said(json!({"size": "large", "weight": 700, "align": "sideways"})));
        assert_eq!((look.size, look.weight, look.align), (Look::default().size, 700, Align::Justified));
    }
}
