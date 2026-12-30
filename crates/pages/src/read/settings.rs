//! What can be said of things on a page, and what it comes to.
//!
//! Everything that is adjusted is said in one way: a name and a value
//! (`"size": 10.5`). A text style, what a box gives the text in it and an
//! adjustment made by hand are each such a set ([`Said`]), laid over one
//! another, the nearest last; what they come to is read into [`Look`], in
//! which nothing is left unsaid. Lengths are in points, shares in parts of
//! one (a space of `0.8` is four fifths of the font's own), and what belongs
//! to letters in parts of their size.
//!
//! A length that was asked to be more or less, and not fixed, is said as so
//! much more than it would be without: `"size": {"by": 0.5}`. So it follows
//! what it is laid over.

use std::cell::RefCell;
use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use super::scripts::FontSaid;

/// What is said of a thing: names and values, only those that were said.
pub type Said = Map<String, Value>;

/// What is said of the size of words as a part of the size they would have
/// had: `"scale": 0.7`; and of how far apart lines are, `"lineScale": 0.9`. So
/// they follow what they are laid over. Neither is a setting by itself: each
/// changes the length it is named with here.
const SCALES: [(&str, &str); 2] = [("size", "scale"), ("lineSpacing", "lineScale")];
/// What is said of a length that is to be so much more than it would be.
const BY: &str = "by";
/// Where what is so much more than follows from something else is put as a set is read.
const MORE: &str = "more";

/// How much more a length was asked to be, where it was asked and not fixed.
pub fn asked(value: &Value) -> Option<f64> {
    value.as_object().filter(|said| said.len() == 1)?.get(BY)?.as_f64()
}

/// What a length comes to that is asked to be so much more than what was said of it before.
pub fn more(before: Option<&Value>, by: f64) -> Value {
    match before.map(|before| (before.as_f64(), asked(before))) {
        Some((Some(length), _)) => (length + by).into(),
        Some((_, Some(before))) => Said::from_iter([(BY.to_owned(), (before + by).into())]).into(),
        _ => Said::from_iter([(BY.to_owned(), by.into())]).into(),
    }
}

/// No letters are smaller, and no lines closer.
const LEAST: f64 = 1.0;

/// What a length is a part of another by, where it can be said so: a length
/// that is fixed in the place where that stands ends it.
pub fn scale_of(length: &str) -> Option<&'static str> {
    SCALES.iter().find(|(name, _)| *name == length).map(|(_, scale)| *scale)
}

/// The length that a name says a part of (`scale` of `size`); of any other the name itself.
pub fn length_of(name: &str) -> &str {
    SCALES.iter().find(|(_, scale)| *scale == name).map_or(name, |(length, _)| length)
}

/// Whether what is said is all of what it comes to, and not how much more it is, or which part, of what it is laid over.
pub fn is_whole(name: &str, value: &Value) -> bool {
    length_of(name) == name && asked(value).is_none()
}

/// What one of the lengths that can be said as a part of another is where nothing is said.
fn usual(length: &str) -> f64 {
    let look = Look::default();
    if length == SCALES[0].0 { look.size } else { look.line_spacing }
}

/// Lays what is said nearer over what is said further out. A null lets go
/// of what was said further out. A `scale` is of what stands under it: of
/// two, the one is a part of the other, and a size said over it ends it;
/// one that is asked to be more is so much more than it comes to with it. So
/// it is with the room from line to line and its `lineScale`.
pub fn over(under: &mut Said, said: &Said) {
    let part = |s: &Said, scale: &str| s.get(scale).and_then(Value::as_f64);
    let more_of = |length: &str| said.get(length).and_then(asked);
    let wholes = SCALES.map(|(length, scale)| {
        let larger = more_of(length).is_some();
        let whole = match (part(under, scale), part(said, scale)) {
            (Some(a), Some(b)) if larger || !said.contains_key(length) => Some(a * b),
            _ => None,
        };
        if said.contains_key(length) && !larger {
            under.remove(scale);
        }
        whole
    });
    for (name, value) in said {
        if value.is_null() {
            under.remove(name);
        } else if let Some(by) = asked(value) {
            if !SCALES.iter().any(|(length, _)| name == length) {
                let more = more(under.get(name), by);
                under.insert(name.clone(), more);
            }
        } else {
            under.insert(name.clone(), value.clone());
        }
    }
    for ((length, scale), whole) in SCALES.into_iter().zip(wholes) {
        if let Some(whole) = whole {
            under.insert(scale.into(), whole.into());
        }
        if let Some(by) = more_of(length) {
            let usual = usual(length);
            let before = under.get(length).map_or(Some(usual), |of| of.as_f64().or(asked(of).map(|by| usual + by)));
            let scale = under.remove(scale).and_then(|scale| scale.as_f64()).unwrap_or(1.0);
            under.insert(length.into(), (before.unwrap_or(usual) * scale + by).into());
        }
    }
}

/// What is said of a paragraph as a whole by these names is another thing
/// than what is said of some words by them, or is of no words at all: so a
/// word has it only where it is said of that.
pub const OF_A_WHOLE: [&str; 5] = ["together", "withNext", "divided", SIGNS_ABOUT[0], SIGNS_ABOUT[1]];

/// The settings for what stands about the words of a paragraph, or of a stretch of words of one kind: before, and after.
pub const SIGNS_ABOUT: [&str; 2] = ["signBefore", "signAfter"];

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
    /// At the side away from the spine: at the left on a page at the left of it, and else at the right.
    Outer,
}

impl Align {
    /// The side it comes to on a page at the left of the spine, or on any other.
    pub fn on(self, left: bool) -> Align {
        match self {
            Align::Outer if left => Align::Start,
            Align::Outer => Align::End,
            other => other,
        }
    }

    /// How much of the room that is over stands before what is in it.
    pub(crate) fn part(self) -> f64 {
        match self {
            Align::Middle => 0.5,
            // Where it is not known which side the page is at, it is as at the right.
            Align::End | Align::Outer => 1.0,
            Align::Start | Align::Justified => 0.0,
        }
    }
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

/// Where a paragraph may be parted between boxes.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Parted {
    /// After any of its lines.
    #[default]
    Line,
    /// Only where a sentence ends: where that is within a line, the line ends there.
    Sentence,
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
    /// It is told from the side of what the paragraph stands in, and not from
    /// where its lines end: so the number of a page stands at the side, and
    /// the lines before it keep clear of it by `indent_end`.
    pub past: bool,
}

/// The whole look of a paragraph and of the words in it, everything said.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Look {
    // Letters.
    /// The family of the font, with the fonts for single scripts that are said with it; or one of the document's by its
    /// name, `@heading`, with those that are said there.
    pub font: FontSaid,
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
    /// So many lines more than the paragraph would have, or fewer: it is set
    /// wider or closer to come to them, as far as its spaces and letters may
    /// give, and else as it would be (`lines.rs`).
    pub more_lines: i32,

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
    /// Its lines stand on the lines of the page's grid, one step of that apart or as many as their distance needs.
    pub grid: bool,
    /// Over all the columns.
    pub across: bool,
    /// A first letter so many lines high; 0 for none.
    pub drop_lines: u32,
    pub drop_letters: u32,
    pub drop_gap: f64,
    pub drop_font: FontSaid,
    pub drop_colour: String,
    /// So many words at its beginning are as the style `lead` says.
    pub lead_words: u32,
    /// What comes after it begins on its last line, so far from where that ends: a
    /// heading that is run into its text.
    pub run_in: bool,
    pub run_room: f64,
    /// Of the name of an element: what stands for it at the top of the pages, where that is
    /// another than the name.
    pub short: String,

    // Where it may be divided.
    /// The least lines of it that stand alone at the top of a page, and at the foot.
    pub widows: u32,
    pub orphans: u32,
    /// The least lines that stand alone on the last page before what begins
    /// a page, of which it is the first there (`keeping.rs`).
    pub end_lines: u32,
    /// It is not parted; said of some words, no line ends between them.
    pub together: bool,
    /// It stands with what comes after it; said of some words, no line ends after them.
    pub with_next: bool,
    /// It stands with what comes before it.
    pub with_before: bool,
    /// Where it may be parted between boxes.
    pub parted_at: Parted,
    pub begins: Begins,
    /// Said of a word: where it may be divided, with a hyphen at each of those
    /// places, `hy-phen-ation`, and nowhere else.
    pub divided: String,

    // Words at a break between boxes: the program's, said of a style, as a speech of a screenplay has them.
    /// What stands under the part of it before a break, where it goes on in the next box, or where what comes
    /// next says the same words and goes on there: `(@more)`, `@` naming a word in the language of the document.
    pub break_under: String,
    /// What stands over what goes on after such a break: `{character} (@continued)`, where `{character}` is the
    /// words of the nearest paragraph before it of that style.
    pub break_over: String,
    /// The style those words are set in; its own where nothing is said.
    pub break_style: String,

    // A sign or number before it.
    /// The sign of an item of a list; where it is numbered, how: `1.`, `a)`,
    /// `§ 1.1`, `@figure 1.` (`counting.rs`).
    pub sign: String,
    /// The room between the sign and the text.
    pub sign_room: f64,
    /// The sign stands apart, before the first line, and is not the first in it.
    pub sign_apart: bool,
    /// The sign stands on a line of its own over the text, *Part I* over its name.
    pub sign_over: bool,
    /// Of a formula: the caption that stands beside it is where the line begins, and not where it ends.
    pub sign_first: bool,
    /// Its lines stand as close as is said also where that is closer than the letters are high, as in what is the same on
    /// every page. It is no setting.
    #[serde(skip)]
    pub closer: bool,
    /// What stands before the first of its words, after any sign or number, and after the last of them: drawn, and no part of
    /// the text. `@quotation-mark` is that of the language of the text for the side ([`SIGNS_ABOUT`]).
    pub sign_before: String,
    pub sign_after: String,
    /// The sign has a number in it, which counts. Where it has none, or is
    /// not to be shown, a heading has no sign.
    pub numbered: bool,
    /// Of an image, a table or a formula: it is made smaller to the room where
    /// it stands, where it is larger (*Make smaller to fit*).
    pub fits: bool,

    /// What an entry of a contents, or of a list of figures, says: an example,
    /// with `{number}`, `{name}` and `{page}` where each of those is to stand
    /// (`made.rs`). Of no account to any other paragraph.
    pub entry: String,

    // What is behind and about it.
    pub ground: Option<String>,
    pub border: Option<String>,
    pub border_width: f64,
    /// The sides that have the border, `top bottom start end`; all where nothing is said.
    pub border_sides: String,
    /// Where it is no whole line: how long its strokes are, and the room between them.
    pub border_dash: Vec<f64>,
    /// What is said of the line at one side alone, over what is said of all: its colour, and how thick it is.
    pub border_top: Option<String>,
    pub border_bottom: Option<String>,
    pub border_start: Option<String>,
    pub border_end: Option<String>,
    pub border_width_top: Option<f64>,
    pub border_width_bottom: Option<f64>,
    pub border_width_start: Option<f64>,
    pub border_width_end: Option<f64>,
    /// How far in its corners begin to be round.
    pub corners: f64,
    /// Between the text and the edge of its ground.
    pub inset: f64,
    /// The same at one side, where it is another there.
    pub inset_top: Option<f64>,
    pub inset_bottom: Option<f64>,
    pub inset_start: Option<f64>,
    pub inset_end: Option<f64>,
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
            more_lines: 0,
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
            drop_font: FontSaid::default(),
            drop_colour: String::new(),
            lead_words: 0,
            run_in: false,
            run_room: 8.0,
            short: String::new(),
            widows: 2,
            orphans: 2,
            end_lines: 3,
            together: false,
            with_next: false,
            with_before: false,
            parted_at: Parted::Line,
            begins: Begins::Text,
            divided: String::new(),
            break_under: String::new(),
            break_over: String::new(),
            break_style: String::new(),
            sign: String::new(),
            sign_room: 6.0,
            sign_apart: false,
            sign_over: false,
            sign_first: false,
            sign_before: String::new(),
            sign_after: String::new(),
            closer: false,
            numbered: false,
            fits: false,
            entry: "{number} {name}\t{page}".into(),
            ground: None,
            border: None,
            border_width: 0.5,
            border_sides: String::new(),
            border_dash: Vec::new(),
            border_top: None,
            border_bottom: None,
            border_start: None,
            border_end: None,
            border_width_top: None,
            border_width_bottom: None,
            border_width_start: None,
            border_width_end: None,
            corners: 0.0,
            inset: 0.0,
            inset_top: None,
            inset_bottom: None,
            inset_start: None,
            inset_end: None,
        }
    }
}

impl Look {
    /// What is said, read: a name that is not known, or a value that is none
    /// of its kind, is as if it were not said.
    pub(crate) fn read(said: &Said) -> Look {
        let mut look: Look = read(said);
        for (length, (_, scale)) in [&mut look.size, &mut look.line_spacing].into_iter().zip(SCALES) {
            if let Some(scale) = said.get(scale).and_then(Value::as_f64) {
                // A part that was written with a few decimals is to come to the length that was meant.
                *length = (*length * scale * 100.0).round() / 100.0;
            }
        }
        // However much less it was asked to be, there is something left of it.
        look.size = look.size.max(LEAST);
        look.line_spacing = look.line_spacing.max(LEAST);
        look
    }

    /// A number that tells this look from every other.
    pub(super) fn key(&self) -> u64 {
        let mut h = DefaultHasher::new();
        (serde_json::to_string(self).unwrap_or_default(), self.closer).hash(&mut h);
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

/// The room within the ground and the border of something: at its top and foot, its start and end.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Pad {
    pub top: f64,
    pub foot: f64,
    pub start: f64,
    pub end: f64,
}

impl Pad {
    /// A side has room within it where it has a ground or a line.
    pub fn of(look: &Look) -> Pad {
        let [top, foot, start, end] = look.edges();
        let side = |line: Option<Edge>, own: Option<f64>| match line {
            None if look.ground.is_none() => 0.0,
            line => own.unwrap_or(look.inset) + line.map_or(0.0, |line| line.width),
        };
        Pad {
            top: side(top, look.inset_top),
            foot: side(foot, look.inset_bottom),
            start: side(start, look.inset_start),
            end: side(end, look.inset_end),
        }
    }
}

/// The line at one side of something: its colour, and how thick it is.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Edge<'a> {
    pub colour: &'a str,
    pub width: f64,
}

/// The lines about something: at its top and foot, its start and end, in the order of [`Pad`].
pub type Edges<'a> = [Option<Edge<'a>>; 4];
/// The words that those sides are said by.
pub const SIDES: [&str; 4] = ["top", "bottom", "start", "end"];

/// The lines about something of which this is said: what is said of one side alone holds over what is said of all.
pub(super) fn edges<'a>(
    (colour, width, sides): (Option<&'a str>, f64, &str),
    colours: [&'a Option<String>; 4],
    widths: [Option<f64>; 4],
) -> Edges<'a> {
    let is_there = |side: &str| sides.trim().is_empty() || sides.split_whitespace().any(|one| one == side);
    std::array::from_fn(|n| {
        let all = colour.filter(|_| is_there(SIDES[n]))?;
        Some(Edge { colour: colours[n].as_deref().unwrap_or(all), width: widths[n].unwrap_or(width).max(0.0) })
    })
}

impl Look {
    /// The lines about a paragraph or a cell.
    pub fn edges(&self) -> Edges<'_> {
        let colours = [&self.border_top, &self.border_bottom, &self.border_start, &self.border_end];
        let widths = [self.border_width_top, self.border_width_bottom, self.border_width_start, self.border_width_end];
        edges((self.border.as_deref(), self.border_width, &self.border_sides), colours, widths)
    }

    /// The colours that are said of its lines.
    pub(super) fn line_colours(&mut self) -> [&mut Option<String>; 5] {
        let Look { border, border_top, border_bottom, border_start, border_end, .. } = self;
        [border, border_top, border_bottom, border_start, border_end]
    }
}

/// Reads a set of what was said into what holds all of it. Where a value
/// cannot be read, that one is left out, and the rest stands. What was asked
/// to be more is so much more than it is where nobody says anything; where
/// that is nothing, as it follows from something else, how much more is put
/// in `more` by its name, for those that have that.
pub fn read<T: Default + Serialize + for<'a> Deserialize<'a>>(said: &Said) -> T {
    if said.values().any(|value| asked(value).is_some()) {
        let usual = serde_json::to_value(T::default()).unwrap_or_default();
        let (mut all, mut rest) = (said.clone(), Said::new());
        for (name, value) in said {
            let Some(by) = asked(value) else { continue };
            if let Some(length) = usual.get(name).and_then(Value::as_f64) {
                all.insert(name.clone(), (length + by).into());
            } else {
                all.remove(name);
                rest.insert(name.clone(), by.into());
            }
        }
        if !rest.is_empty() {
            all.insert(MORE.into(), rest.into());
        }
        return read(&all);
    }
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
    fn lines_may_be_so_much_closer_than_those_they_stand_among() {
        let mut s = said(json!({"lineSpacing": 14}));
        over(&mut s, &said(json!({"lineSpacing": {"by": 2}})));
        over(&mut s, &said(json!({"lineScale": 0.75, "scale": 0.8})));
        assert_eq!((Look::read(&s).line_spacing, Look::read(&s).size), (12.0, 0.8 * Look::default().size));
        over(&mut s, &said(json!({"lineScale": 0.5, "lineSpacing": {"by": 1}})));
        assert_eq!(Look::read(&s).line_spacing, 7.0);
        over(&mut s, &said(json!({"lineScale": 0.5})));
        over(&mut s, &said(json!({"lineSpacing": 11})));
        assert_eq!(Look::read(&s).line_spacing, 11.0);
    }

    #[test]
    fn what_was_asked_to_be_more_is_more_than_what_it_is_laid_over() {
        let by = |by: f64| json!({ "by": by });
        let look = |sets: &[Value]| {
            let mut all = Said::new();
            sets.iter().for_each(|set| over(&mut all, &said(set.clone())));
            Look::read(&all)
        };
        assert_eq!(look(&[json!({"size": 10}), json!({"size": by(1.5)}), json!({"size": by(-0.5)})]).size, 11.0);
        // What nobody has said is as it is where nothing is said.
        let usual = Look::default();
        assert_eq!(look(&[json!({"size": by(1.0), "before": by(3.0)})]).before, 3.0);
        assert_eq!(look(&[json!({"size": by(1.0)})]).size, usual.size + 1.0);
        assert_eq!(look(&[json!({"lineSpacing": by(1.0)}), json!({"lineSpacing": by(1.0)})]).line_spacing, 16.0);
        // Fixed over it, it is that; and so much more than it comes to as a part of something.
        assert_eq!(look(&[json!({"size": 10}), json!({"size": by(1.0)}), json!({"size": 9})]).size, 9.0);
        assert_eq!(look(&[json!({"size": 10, "scale": 0.5}), json!({"size": by(1.0)})]).size, 6.0);
        assert_eq!(look(&[json!({"size": 10}), json!({"scale": 0.5, "size": by(1.0)})]).size, 6.0);
        assert_eq!(look(&[json!({"size": 10}), json!({"size": by(2.0)}), json!({"scale": 0.5})]).size, 6.0);
        // There is always something left of it.
        assert_eq!(look(&[json!({"size": 10}), json!({"size": by(-20.0)})]).size, 1.0);
    }

    #[test]
    fn a_value_that_cannot_be_read_takes_nothing_else_with_it() {
        let look = Look::read(&said(json!({"size": "large", "weight": 700, "align": "sideways"})));
        assert_eq!((look.size, look.weight, look.align), (Look::default().size, 700, Align::Justified));
    }
}
