//! A paragraph ready to be set: its text as it is printed, the look of every
//! stretch of it, and where in the writer's own text each letter came from.
//!
//! What is printed is not always what was written: small letters are made
//! capitals, a citation is the words its style makes of it, a formula is a
//! thing in the line. So the text here is made anew, and [`Ready::source`]
//! leads back.

use std::borrow::Cow;
use std::collections::BTreeMap;
use std::hash::{Hash, Hasher};
use std::ops::Range;
use std::sync::Arc;

use typst::layout::{Abs, Frame, Size};
use typst::text::Font;

use super::fields::Late;
use super::settings::{Caps, Look, key_of};

/// What stands for a thing in the text: a formula, a picture in the line.
pub const THING: char = '\u{fffc}';

/// A stretch of the text that is set in one look.
#[derive(Debug, Clone)]
pub struct Piece {
    pub range: Range<usize>,
    pub look: Arc<Look>,
    pub key: u64,
}

/// How a stretch of the text came of the writer's.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Came {
    /// Letter by letter, as it was written.
    Letters,
    /// All of it of one letter, which takes so many units: a small one made capital.
    Letter(u32),
    /// All of it of a thing that counts one: a citation, a formula, the sign of a note.
    Thing,
    /// Of nothing there: the program put it in, as the sign of an item.
    Nothing,
}

/// Where a stretch of the text came from.
#[derive(Debug, Clone, Copy, PartialEq)]
struct Origin {
    at: usize,
    /// The place in the writer's text, counted as the interface counts: in
    /// units of UTF-16, and one for each thing that is no text.
    source: u32,
    came: Came,
}

/// A thing in a line, as wide as its frame, standing on its baseline.
#[derive(Debug, Clone)]
pub struct Thing {
    pub frame: Frame,
    pub key: u64,
    /// The room at its start and at its end that stands outside a line it
    /// begins or ends: of a part of a formula, the room about the sign it is
    /// broken at, which it has from the part beside it in the whole.
    pub room: [f64; 2],
    /// Of a formula, what it is set in.
    pub fonts: Option<Arc<InFonts>>,
}

/// The fonts of a formula: which was asked for, and those its letters are of, each with the letters that are.
#[derive(Debug, Clone, PartialEq)]
pub struct InFonts {
    pub asked: String,
    pub faces: Vec<(Font, String)>,
}

/// What was said of a line of the text by hand, told by the words that stood on it.
#[derive(Debug, Clone, PartialEq)]
pub struct Wish {
    /// From its first letter to the place after its last.
    pub range: Range<usize>,
    pub what: Wished,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Wished {
    /// These words are a line of their own.
    Line,
    /// Its spaces are to be wider than in a line where they are so far from
    /// their best ([`Line::ratio`](crate::set::lines::Line::ratio)), or closer. It
    /// was asked in a room so wide, and in another is of no account.
    Wider {
        than: f64,
        room: f64,
    },
    Closer {
        than: f64,
        room: f64,
    },
    /// So much more room stands over it, or less; asked in a room so wide, where that is known.
    Over {
        more: f64,
        room: Option<f64>,
    },
}

impl Hash for Wish {
    fn hash<H: Hasher>(&self, h: &mut H) {
        let (kind, than, room) = match self.what {
            Wished::Line => (0u8, 0.0, 0.0),
            Wished::Wider { than, room } => (1, than, room),
            Wished::Closer { than, room } => (2, than, room),
            Wished::Over { more, room } => (3, more, room.unwrap_or(f64::INFINITY)),
        };
        (&self.range, kind, than.to_bits(), room.to_bits()).hash(h);
    }
}

/// What was said of places in the text by hand.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Places {
    /// Spaces of a width of their own, by where they begin.
    pub gaps: BTreeMap<usize, f64>,
    /// Spaces that are so much wider than they would be, or closer, by where they begin.
    pub wider: BTreeMap<usize, f64>,
    pub wishes: Vec<Wish>,
    /// Places where a line ends, whatever else is said.
    pub ends: Vec<usize>,
    /// Places after whose line the page ends.
    pub pages: Vec<usize>,
    /// Stretches that stand on one line.
    pub whole: Vec<Range<usize>>,
    /// And those that are to, where a line has room for them.
    pub close: Vec<Range<usize>>,
    /// Stretches in which words may be divided at these places and nowhere else.
    pub divided: Vec<(Range<usize>, Vec<usize>)>,
}

/// What words lead to when they are pressed.
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum To {
    /// An address elsewhere.
    Address(String),
    /// Something of the document by its id: an element, a figure, a table or a formula, or words that are made a target.
    Thing(Arc<str>),
    /// An element by its number in [`Read::elements`], as an entry of a contents leads to its own.
    ///
    /// [`Read::elements`]: super::reading::Read::elements
    Element(usize),
    /// The text of a note by its number in [`Read::notes`], and the place where it is called.
    ///
    /// [`Read::notes`]: super::reading::Read::notes
    Note(usize),
    Call(usize),
    /// A work in a bibliography: the element that has that, by its number, and the key of the work.
    Work(usize, Arc<str>),
    /// What has a count, by its number in [`Read::counts`].
    ///
    /// [`Read::counts`]: super::reading::Read::counts
    Count(usize),
}

/// A place in the text where something is to stand that only the pages can say
/// ([`Late`]), as the number of the page on which something else does. That is
/// known only when all pages are made: so the lines are chosen with something
/// in its stead, of a number as many noughts as a number of the document may
/// have, and what it says is put there as the line is drawn. A page that only
/// comes to have another number changes no line of another.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Field {
    /// Where what is in its stead stands.
    pub range: Range<usize>,
    pub of: Late,
    /// The words that go with it, before it and after it, which are there only where it says something.
    pub words: Option<Arc<[String; 2]>>,
}

impl Field {
    /// What it says with the words that go with it: nothing where it says nothing.
    pub fn with_words<'n>(&self, said: Cow<'n, str>) -> Cow<'n, str> {
        match self.words.as_deref() {
            Some([before, after]) if !said.trim().is_empty() => format!("{before}{said}{after}").into(),
            _ => said,
        }
    }
}

/// The look of what stands as it was written, whatever capitals are about it, as a formula that could not be read.
pub(super) fn without_capitals(look: &Arc<Look>) -> Arc<Look> {
    if look.caps == Caps::None { look.clone() } else { Arc::new(Look { caps: Caps::None, ..(**look).clone() }) }
}

/// Words that were not written there by the writer, as a look has them: in capitals where it says so, and in smaller ones for small letters where
/// their font has no small capitals; each stretch with the look that it then has.
fn dressed(said: &str, look: &Arc<Look>) -> Vec<(String, Arc<Look>)> {
    match look.caps {
        Caps::Upper => vec![(said.chars().flat_map(|c| capital(c, look)).collect(), look.clone())],
        Caps::Small if makes_small_capitals(look) => {
            let less = Arc::new(smaller(look));
            let mut out: Vec<(String, Arc<Look>)> = Vec::new();
            for c in said.chars() {
                let is_made = c.is_lowercase() && !has_small_capitals(look.font.of(c));
                let (own, letters) = if is_made { (&less, capital(c, look).collect()) } else { (look, c.to_string()) };
                match out.last_mut().filter(|last| Arc::ptr_eq(&last.1, own)) {
                    Some(last) => last.0.push_str(&letters),
                    None => out.push((letters, own.clone())),
                }
            }
            out
        }
        _ => vec![(said.to_owned(), look.clone())],
    }
}

/// The capital of a letter in the language of a look, which may be more letters than one. In Turkish and Azerbaijani
/// that of an i keeps its dot, as one without is another letter there.
fn capital(c: char, look: &Look) -> std::char::ToUppercase {
    let code = look.language.as_deref().and_then(|code| code.split(['-', '_']).next());
    let is_dotted = c == 'i' && matches!(code, Some("tr" | "az"));
    if is_dotted { 'İ' } else { c }.to_uppercase()
}

/// The look of small letters printed as capitals, where a font has no small ones.
fn smaller(look: &Look) -> Look {
    Look { size: look.size * 0.8, caps: Caps::None, ..look.clone() }
}

/// A small sign in a paragraph that has a style of its own: the number of a note, before it and where it is called, the
/// sign or the number of a point in a list, and the first words of a paragraph.
#[derive(Debug, Clone)]
pub struct SmallSign {
    /// Where it stands; nothing of one that stands apart before the text.
    pub range: Range<usize>,
    pub style: String,
    pub look: Arc<Look>,
}

/// A number of a numbering that stands in the text before what it is of: where, the letter by which it is told, and the
/// numbering, by its number among those of the document.
#[derive(Debug, Clone)]
pub struct NumberIn {
    pub range: Range<usize>,
    pub at: u32,
    pub n: usize,
}

#[derive(Debug, Clone)]
pub struct Ready {
    pub look: Arc<Look>,
    pub text: String,
    pub pieces: Vec<Piece>,
    origins: Vec<Origin>,
    /// The things in the text, by where the sign for them stands.
    pub things: BTreeMap<usize, Thing>,
    /// The notes referred to, each with where its sign begins.
    pub notes: Vec<(usize, usize)>,
    /// The places in it that have a number of a numbering: what a cross-reference to each says, and where it stands. In no
    /// key, since ties have one of their own.
    pub marks: Vec<(String, usize)>,
    /// The numbers of numberings that stand in it.
    pub numbers: Vec<NumberIn>,
    /// What stands in it that words elsewhere may lead to, each with where it begins: its counts, and the words that
    /// are made a target. In no key, as what words lead to is in none.
    pub stands: Vec<(To, usize)>,
    /// What words lead to when they are pressed. Not in the key, as all that
    /// is printed is the same: so it is asked of the paragraph as it was read,
    /// and never of what was measured, which others are set by too.
    pub links: Vec<(Range<usize>, To)>,
    /// What only the pages can say of what is in it, in its order; what each is of is in no key either.
    pub fields: Vec<Field>,
    /// The styles of words that have one of their own.
    pub styles: Vec<(Range<usize>, String)>,
    /// The small signs in it, told to the window. In no key, as their look is in that of the letters.
    pub signs: Vec<SmallSign>,
    /// Whether any of the fields in it says something, of those that were known as it was read: none where it has none.
    /// What the pages say besides is not among it.
    pub says: Option<bool>,
    pub places: Places,
    /// Tells this paragraph from every other that would be set otherwise.
    pub key: u64,
}

impl Ready {
    pub fn new(look: Arc<Look>) -> Self {
        Ready {
            look,
            text: String::new(),
            pieces: Vec::new(),
            origins: Vec::new(),
            things: BTreeMap::new(),
            notes: Vec::new(),
            marks: Vec::new(),
            numbers: Vec::new(),
            stands: Vec::new(),
            links: Vec::new(),
            fields: Vec::new(),
            styles: Vec::new(),
            signs: Vec::new(),
            says: None,
            places: Places::default(),
            key: 0,
        }
    }

    /// Says that a stretch of it is a small sign; the first words of a paragraph are one, whatever stands among them.
    pub fn sign(&mut self, range: Range<usize>, style: &str, look: &Arc<Look>) {
        match self.signs.iter_mut().find(|sign| style == super::reading::LEAD && sign.style == style) {
            Some(lead) => lead.range.end = range.end,
            None => self.signs.push(SmallSign { range, style: style.to_owned(), look: look.clone() }),
        }
    }

    fn origin(&mut self, source: u32, came: Came) {
        let at = self.text.len();
        self.origins.push(Origin { at, source, came });
    }

    fn piece(&mut self, begin: usize, look: &Arc<Look>) {
        let end = self.text.len();
        if begin == end {
            return;
        }
        if let Some(last) = self.pieces.last_mut()
            && last.range.end == begin
            && Arc::ptr_eq(&last.look, look)
        {
            last.range.end = end;
            return;
        }
        let key = key_of(look);
        self.pieces.push(Piece { range: begin..end, look: look.clone(), key });
    }

    /// Puts words in, from the place `source` in the writer's text on.
    pub fn words(&mut self, text: &str, look: &Arc<Look>, source: u32) {
        if text.is_empty() {
            return;
        }
        let mut small: Option<Arc<Look>> = None;
        let caps = match look.caps {
            Caps::Small if makes_small_capitals(look) => {
                small = Some(Arc::new(smaller(look)));
                Caps::Small
            }
            Caps::Small => Caps::None,
            c => c,
        };
        if caps == Caps::None {
            let begin = self.text.len();
            // In stretches, so that finding one letter does not go through all.
            let (mut at, mut within) = (source, 0);
            for c in text.chars() {
                if within == 0 {
                    self.origin(at, Came::Letters);
                }
                within = (within + 1) % 64;
                at += c.len_utf16() as u32;
                self.text.push(c);
            }
            self.piece(begin, look);
            return;
        }
        // Letter by letter, as a capital may be more letters than one.
        let mut at = source;
        for c in text.chars() {
            let begin = self.text.len();
            self.origin(at, Came::Letter(c.len_utf16() as u32));
            // A small letter whose font has small capitals of its own is printed as one by that.
            let small = small.as_ref().filter(|_| c.is_lowercase() && !has_small_capitals(look.font.of(c)));
            if small.is_some() || caps == Caps::Upper {
                self.text.extend(capital(c, look));
            } else {
                self.text.push(c);
            }
            let look = small.unwrap_or(look);
            self.piece(begin, look);
            at += c.len_utf16() as u32;
        }
    }

    /// Puts in words that were made of a thing in the writer's text, and so all came from its place: in capitals, where
    /// the look has it so, as any words.
    pub fn made(&mut self, text: &str, look: &Arc<Look>, source: u32) {
        self.put(text, look, source, Came::Thing);
    }

    /// Puts in words that came of nothing in the writer's text, at a place there.
    pub fn given(&mut self, text: &str, look: &Arc<Look>, source: u32) {
        self.put(text, look, source, Came::Nothing);
    }

    fn put(&mut self, text: &str, look: &Arc<Look>, source: u32, came: Came) {
        self.origin(source, came);
        for (text, look) in dressed(text, look) {
            let begin = self.text.len();
            self.text.push_str(&text);
            self.piece(begin, &look);
        }
    }

    /// Puts in the place of what only the pages can say, which stands for one thing in the writer's text, or for nothing there.
    pub fn field(&mut self, instead: &str, of: Late, look: &Arc<Look>, source: u32, came: Came) {
        let begin = self.text.len();
        self.origin(source, came);
        // All in one look: what it says is given that of its own letters (`with_said`).
        self.text.extend(dressed(instead, look).into_iter().map(|part| part.0));
        self.piece(begin, look);
        self.fields.push(Field { range: begin..self.text.len(), of, words: None });
    }

    pub fn thing(&mut self, thing: Thing, look: &Arc<Look>, source: u32) {
        self.things.insert(self.text.len(), thing);
        self.made("\u{fffc}", look, source);
    }

    /// Room in the line, so wide, which nothing in the writer's text stands for.
    pub fn room(&mut self, width: f64, look: &Arc<Look>, source: u32) {
        let frame = Frame::soft(Size::new(Abs::pt(width), Abs::zero()));
        self.things.insert(self.text.len(), Thing { frame, key: width.to_bits(), room: [0.0; 2], fonts: None });
        self.given("\u{fffc}", look, source);
    }

    /// Asks for so many lines more than it would have, or fewer: of the paragraph as a whole, whose letters are as they were.
    pub fn ask_lines(&mut self, more_lines: i32) {
        let look = Arc::new(Look { more_lines, ..(*self.look).clone() });
        let key = key_of(&look);
        for piece in self.pieces.iter_mut().filter(|piece| Arc::ptr_eq(&piece.look, &self.look)) {
            (piece.look, piece.key) = (look.clone(), key);
        }
        self.look = look;
    }

    /// Takes away a space it ends with, for what is to stand close to the word before.
    pub fn close_up(&mut self) {
        if !self.text.ends_with(' ') {
            return;
        }
        self.text.pop();
        let end = self.text.len();
        if let Some(last) = self.pieces.last_mut() {
            last.range.end = end;
            if last.range.is_empty() {
                self.pieces.pop();
            }
        }
        while self.origins.last().is_some_and(|o| o.at >= end) {
            self.origins.pop();
        }
    }

    /// The place in the writer's text of a place in this one.
    pub fn source(&self, at: usize) -> u32 {
        let n = self.origins.partition_point(|o| o.at <= at);
        let Some(o) = n.checked_sub(1).map(|n| self.origins[n]) else { return 0 };
        let end = self.origins.get(n).map_or(self.text.len(), |next| next.at);
        let takes = match o.came {
            Came::Letters => {
                return o.source + self.text[o.at..at.min(end)].chars().map(|c| c.len_utf16() as u32).sum::<u32>();
            }
            Came::Letter(units) => units,
            Came::Thing => 1,
            Came::Nothing => 0,
        };
        // Past the last of it is after what it came from.
        if at >= end && at > o.at { o.source + takes } else { o.source }
    }

    /// Where in the writer's text a stretch of this one came from: from its
    /// first place there to the one after its last, and how it came of it.
    pub fn came(&self, range: Range<usize>) -> (u32, u32, Came) {
        let origin = |at: usize| self.origins.partition_point(|o| o.at <= at).checked_sub(1).map(|n| self.origins[n]);
        let last = self.text[range.clone()].char_indices().next_back();
        let Some((first, (at, last))) = origin(range.start).zip(last) else { return (0, 0, Came::Nothing) };
        let at = range.start + at;
        let to = match origin(at).map_or(first.came, |o| o.came) {
            Came::Letters => self.source(at) + last.len_utf16() as u32,
            Came::Letter(units) => self.source(at) + units,
            Came::Thing => self.source(at) + 1,
            Came::Nothing => self.source(at),
        };
        (self.source(range.start), to, first.came)
    }

    /// Whether what stands at a place is of the writer's own letters, and not of a thing in the text or of the program.
    pub(super) fn is_written(&self, at: usize) -> bool {
        let n = self.origins.partition_point(|o| o.at <= at);
        n.checked_sub(1).is_some_and(|n| matches!(self.origins[n].came, Came::Letters | Came::Letter(_)))
    }

    /// Where the numbers stand that the program counts, of notes and of numberings.
    pub(super) fn counted(&self) -> impl Iterator<Item = Range<usize>> {
        let notes = self.notes.iter().map(|(_, at)| {
            let piece = self.pieces.get(self.pieces.partition_point(|p| p.range.end <= *at));
            *at..piece.map_or(*at, |p| p.range.end)
        });
        notes.chain(self.numbers.iter().map(|of| of.range.clone()))
    }

    /// Where every letter of this text came from, one after another: the
    /// place in this text where it begins, and what `came` says of it. All
    /// are gone through once, where `came` counts from the beginning of its
    /// stretch for each.
    pub fn each_came(&self) -> impl Iterator<Item = (usize, (u32, u32, Came))> {
        let (mut next, mut source, mut came) = (0, 0, Came::Nothing);
        self.text.char_indices().map(move |(at, c)| {
            while let Some(o) = self.origins.get(next).filter(|o| o.at <= at) {
                (next, source, came) = (next + 1, o.source, o.came);
            }
            let from = source;
            let to = match came {
                Came::Letters => {
                    source += c.len_utf16() as u32;
                    source
                }
                Came::Letter(units) => from + units,
                Came::Thing => from + 1,
                Came::Nothing => from,
            };
            (at, (from, to, came))
        })
    }

    /// The place in this text of a place in the writer's: the letter that
    /// came from there, or else the first that came from later, never what
    /// the program put in. What is
    /// printed may stand in another order than it was written in, as the
    /// sign of a note does after a full stop written after it.
    pub fn place(&self, source: u32) -> usize {
        let mut best: Option<(u32, usize)> = None;
        for (n, o) in self.origins.iter().enumerate() {
            let end = self.origins.get(n + 1).map_or(self.text.len(), |next| next.at);
            let found = if o.came == Came::Letters {
                // Past all of it: no letter has fewer bytes than units of UTF-16.
                if o.source as usize + (end - o.at) <= source as usize {
                    continue;
                }
                let mut at = o.source;
                self.text[o.at..end].char_indices().find_map(|(i, c)| {
                    let here = at;
                    at += c.len_utf16() as u32;
                    (here >= source).then_some((here, o.at + i))
                })
            } else {
                (o.source >= source && o.at < end && o.came != Came::Nothing).then_some((o.source, o.at))
            };
            if let Some(found) = found
                && best.is_none_or(|b| found.0 < b.0)
            {
                if found.0 == source {
                    return found.1;
                }
                best = Some(found);
            }
        }
        best.map_or(self.text.len(), |b| b.1)
    }

    /// The same with what the pages say in a stretch of it in the place of
    /// what stood there in its stead, and where that stretch then ends. It is for that stretch
    /// to be set: of what was said of places there is only what has a part in
    /// how letters are set, and it has no key.
    pub fn with_said<'n>(&self, stretch: &Range<usize>, says: impl Fn(&Late) -> Cow<'n, str>) -> (Ready, usize) {
        let here = |field: &&Field| stretch.start <= field.range.start && field.range.end <= stretch.end;
        let fields: Vec<(&Range<usize>, Cow<str>)> =
            self.fields.iter().filter(here).map(|field| (&field.range, field.with_words(says(&field.of)))).collect();
        let printed: Vec<(&Range<usize>, Cow<str>)> =
            fields.iter().map(|(range, said)| (*range, self.as_there(range, said))).collect();
        let to = |at: usize| moved_by(&printed, at);
        let moved = |range: &Range<usize>| to(range.start)..to(range.end);
        let mut text = String::with_capacity(self.text.len() + 8);
        let mut from = 0;
        for (range, said) in &printed {
            text.push_str(&self.text[from..range.start]);
            text.push_str(said);
            from = range.end;
        }
        text.push_str(&self.text[from..]);
        let mut pieces: Vec<Piece> = Vec::with_capacity(self.pieces.len());
        for piece in &self.pieces {
            let whole = moved(&piece.range);
            let mut from = whole.start;
            // Where a font has no small capitals, those that a field says are letters of two sizes.
            let small = piece.look.caps == Caps::Small && makes_small_capitals(&piece.look);
            for (of, said) in fields.iter().filter(|(of, _)| small && piece.range.contains(&of.start)) {
                let at = to(of.start);
                pieces.push(Piece { range: from..at, ..piece.clone() });
                from = at;
                for (text, look) in dressed(said, &piece.look) {
                    pieces.push(Piece { range: from..from + text.len(), key: key_of(&look), look });
                    from += text.len();
                }
            }
            pieces.push(Piece { range: from..whole.end, ..piece.clone() });
        }
        let gaps = |of: &BTreeMap<usize, f64>| of.iter().map(|(at, gap)| (to(*at), *gap)).collect();
        let Places { gaps: of_a_width, wider, .. } = &self.places;
        let ready = Ready {
            look: self.look.clone(),
            text,
            pieces: pieces.into_iter().filter(|p| !p.range.is_empty()).collect(),
            origins: self.origins.iter().map(|o| Origin { at: to(o.at), ..*o }).collect(),
            things: self.things.iter().map(|(at, thing)| (to(*at), thing.clone())).collect(),
            notes: self.notes.iter().map(|(note, at)| (*note, to(*at))).collect(),
            marks: Vec::new(),
            numbers: self.numbers.iter().map(|of| NumberIn { range: moved(&of.range), ..*of }).collect(),
            stands: self.stands.iter().map(|(of, at)| (of.clone(), to(*at))).collect(),
            links: self.links.iter().map(|(range, of)| (moved(range), of.clone())).collect(),
            fields: Vec::new(),
            styles: Vec::new(),
            signs: self.signs.iter().map(|of| SmallSign { range: moved(&of.range), ..of.clone() }).collect(),
            says: None,
            places: Places { gaps: gaps(of_a_width), wider: gaps(wider), ..Places::default() },
            key: 0,
        };
        (ready, to(stretch.end))
    }

    /// What a field says that stands there, as its letters are.
    fn as_there<'n>(&self, range: &Range<usize>, said: &'n str) -> Cow<'n, str> {
        let there = self.pieces.iter().find(|piece| piece.range.contains(&range.start));
        match there.filter(|piece| piece.look.caps != Caps::None) {
            Some(piece) => dressed(said, &piece.look).into_iter().map(|part| part.0).collect::<String>().into(),
            None => said.into(),
        }
    }

    /// The same of all of it, to be set as if the words had been written: with all that was said of places in it, and
    /// a key of its own.
    pub fn with_all_said<'n>(&self, says: impl Fn(&Late) -> Cow<'n, str>) -> Ready {
        let said: Vec<(&Range<usize>, Cow<str>)> =
            self.fields.iter().map(|field| (&field.range, field.with_words(says(&field.of)))).collect();
        let fields: Vec<(&Range<usize>, Cow<str>)> =
            said.iter().map(|(range, said)| (*range, self.as_there(range, said))).collect();
        let to = |at: usize| moved_by(&fields, at);
        let moved = |range: &Range<usize>| to(range.start)..to(range.end);
        let (with, _) = self.with_said(&(0..self.text.len()), &says);
        let Places { wishes, ends, pages, whole, close, divided, .. } = &self.places;
        let places = Places {
            wishes: wishes.iter().map(|wish| Wish { range: moved(&wish.range), ..wish.clone() }).collect(),
            ends: ends.iter().map(|at| to(*at)).collect(),
            pages: pages.iter().map(|at| to(*at)).collect(),
            whole: whole.iter().map(moved).collect(),
            close: close.iter().map(moved).collect(),
            divided: divided.iter().map(|(range, at)| (moved(range), at.iter().map(|at| to(*at)).collect())).collect(),
            ..with.places.clone()
        };
        let marks = self.marks.iter().map(|(label, at)| (label.clone(), to(*at))).collect();
        let styles = self.styles.iter().map(|(range, style)| (moved(range), style.clone())).collect();
        Ready { places, marks, styles, says: self.says, ..with }.done()
    }

    /// Says that nothing more is put in.
    pub fn done(mut self) -> Self {
        self.key = self.told_apart();
        self
    }

    fn told_apart(&self) -> u64 {
        let mut h = std::collections::hash_map::DefaultHasher::new();
        self.text.hash(&mut h);
        key_of(&self.look).hash(&mut h);
        for p in &self.pieces {
            p.range.hash(&mut h);
            p.key.hash(&mut h);
        }
        for (at, t) in &self.things {
            (at, t.key).hash(&mut h);
        }
        for field in &self.fields {
            field.range.hash(&mut h);
        }
        for (at, gap) in self.places.gaps.iter().chain(&self.places.wider) {
            (at, gap.to_bits()).hash(&mut h);
        }
        (self.places.gaps.len(), self.places.wishes.len()).hash(&mut h);
        self.places.wishes.iter().for_each(|wish| wish.hash(&mut h));
        for (_, at) in &self.notes {
            at.hash(&mut h);
        }
        self.places.ends.hash(&mut h);
        self.places.pages.hash(&mut h);
        self.places.whole.hash(&mut h);
        self.places.close.hash(&mut h);
        self.places.divided.hash(&mut h);
        h.finish()
    }

    /// The look of the letter at a place.
    pub fn look_at(&self, at: usize) -> &Arc<Look> {
        let n = self.pieces.partition_point(|p| p.range.end <= at);
        self.pieces.get(n).or(self.pieces.last()).map_or(&self.look, |p| &p.look)
    }
}

/// Where a place is when what the pages say stands where something did in its stead: what stands after one is moved by
/// what that is longer than what stood there, or shorter.
fn moved_by(fields: &[(&Range<usize>, Cow<str>)], at: usize) -> usize {
    let before = fields.iter().take_while(|(range, _)| range.end <= at);
    before.fold(at, |at, (range, said)| at + said.len() - range.len())
}

/// Whether small capitals of a look are made of its capitals: one of the fonts that its letters are set in has none of its
/// own.
fn makes_small_capitals(look: &Look) -> bool {
    look.font.all().any(|family| !has_small_capitals(family))
}

fn has_small_capitals(family: &str) -> bool {
    super::fonts::has_small_caps(family).unwrap_or(true)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_letter_leads_back_to_where_it_came_from() {
        let look = Arc::new(Look::default());
        let upper = Arc::new(Look { caps: Caps::Upper, ..Look::default() });
        let mut r = Ready::new(look.clone());
        r.words("På ", &look, 0);
        r.words("straße", &upper, 3);
        r.made(" (Nagy 1979)", &look, 9);
        r.words(" 𝔸b", &look, 10);
        r.given("”", &look, 14);
        let r = r.done();
        assert_eq!(r.text, "På STRASSE (Nagy 1979) 𝔸b”");
        let source = |s: &str| r.source(r.text.find(s).unwrap());
        assert_eq!((source("På"), source("å"), source("T"), source("E (")), (0, 1, 4, 8));
        assert_eq!((source("Nagy"), source(" 𝔸"), source("b")), (9, 10, 13));
        assert_eq!(r.source(r.text.len()), 14);
        let came = |s: &str| {
            let at = r.text.find(s).unwrap();
            r.came(at..at + s.len())
        };
        assert_eq!((came("På"), came("SS")), ((0, 2, Came::Letters), (7, 8, Came::Letter(1))));
        assert_eq!((came("1979"), came("𝔸")), ((9, 10, Came::Thing), (11, 13, Came::Letters)));
        assert_eq!((came("b”"), came("”")), ((13, 14, Came::Letters), (14, 14, Came::Nothing)));
        // The same where all are gone through at once.
        let each = r.text.char_indices().map(|(at, c)| (at, r.came(at..at + c.len_utf8())));
        assert!(r.each_came().eq(each));
        assert_eq!(&r.text[r.place(8)..][..3], "E (");
        assert_eq!(&r.text[r.place(9)..][..3], " (N");
        assert_eq!(&r.text[r.place(13)..], "b”");
        assert_eq!(r.place(14), r.text.len());
    }

    #[test]
    fn a_number_stands_where_its_noughts_did_and_moves_what_is_after_it() {
        let look = Arc::new(Look::default());
        let of = |id: &str| To::Thing(id.into());
        let mut r = Ready::new(look.clone());
        r.words("On ", &look, 0);
        r.field("000", Late::PageOf(of("a")), &look, 3, Came::Thing);
        r.words(" and ", &look, 4);
        r.field("000", Late::PageOf(of("b")), &look, 9, Came::Thing);
        r.words(", see", &look, 10);
        r.places.gaps.insert(r.text.find(" see").unwrap(), 9.0);
        r.links.push((15..19, of("c")));
        let r = r.done();
        let number = |of: &Late| Cow::from(if *of == Late::PageOf(To::Thing("a".into())) { "7" } else { "1024" });
        let (all, end) = r.with_said(&(0..r.text.len()), number);
        assert_eq!((all.text.as_str(), end), ("On 7 and 1024, see", 18));
        let source = |s: &str| all.source(all.text.find(s).unwrap());
        assert_eq!([source("7"), source(" and"), source("1024"), source("24"), source("see")], [3, 4, 9, 9, 12]);
        assert_eq!((all.came(9..13), &all.text[all.links[0].0.clone()]), ((9, 10, Came::Thing), " see"));
        assert_eq!(all.places.gaps.keys().copied().collect::<Vec<_>>(), [14]);
        assert_eq!(all.pieces.last().unwrap().range.end, all.text.len());
        // Only in the stretch that is asked for.
        let (second, end) = r.with_said(&(7..18), number);
        assert_eq!((second.text.as_str(), end), ("On 000 and 1024, see", 19));
    }

    /// A capital is that of the language of the words.
    #[test]
    fn capitals_are_those_of_the_language() {
        let said = |language: &str, caps: Caps| {
            // A font without small capitals of its own.
            let look =
                Look { font: "DejaVu Sans Mono".into(), caps, language: Some(language.into()), ..Look::default() };
            let look = Arc::new(look);
            let mut r = Ready::new(look.clone());
            r.words("istanbul ışık ", &look, 0);
            r.given("istanbul", &look, 14);
            r.made(" iki", &look, 15);
            let r = r.done();
            assert_eq!(r.source(r.text.rfind('K').unwrap()), 15);
            r.text
        };
        for caps in [Caps::Upper, Caps::Small] {
            assert_eq!(said("tr", caps), "İSTANBUL IŞIK İSTANBUL İKİ");
            assert_eq!(said("az-Latn", caps), "İSTANBUL IŞIK İSTANBUL İKİ");
            assert_eq!(said("en", caps), "ISTANBUL IŞIK ISTANBUL IKI");
        }
    }
}
