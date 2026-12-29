//! Where the lines of a paragraph end, and where every letter of a line
//! stands.
//!
//! The ends are chosen over the whole paragraph, so that no line is bad for
//! the good of one before it: each way of dividing it has a cost, and the
//! cheapest is taken. The costs are of the kind Knuth and Plass described
//! (*Breaking Paragraphs into Lines*, 1981): how far the spaces are from
//! their best width, whether a word is divided, whether one line is open
//! beside one that is close. Each line may have a width of its own, which is
//! how text runs round a shape.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::ops::Range;
use std::sync::{Arc, LazyLock, Mutex};

use icu_segmenter::options::LineBreakOptions;
use icu_segmenter::{LineSegmenter, LineSegmenterBorrowed};
use typst::layout::{Abs, Frame, Point, Size};
use typst::text::TextItem;
use typst::visualize::Paint;
use unicode_segmentation::UnicodeSegmentation;

use glaukopis_document::abbreviations;

use crate::read::colour;
use crate::read::letters::{self, Cluster, Kind, Shaped, Stretches};
use crate::read::ready::{Came, Piece, Ready, Wished};
use crate::read::settings::{Align, Look, Tab, key_of};
use crate::read::syllables::{is_in_a_word, letters_in, rules_of};

/// A place where a line may end.
#[derive(Debug, Clone, Copy, PartialEq)]
struct End {
    /// Where the line ends in the text, without the spaces after it.
    at: usize,
    /// Where the next begins.
    next: usize,
    hyphen: bool,
    /// The line must end here: as the writer said, or at the end of the paragraph.
    must: bool,
    /// It must, and is justified all the same, as it is no end of a thought.
    full: bool,
    /// What it costs to divide the word here, beside what any division costs.
    extra: f64,
    /// How wide the hyphen is that then stands here.
    width: f64,
    /// What it costs to end a line here, where that is had only because a word is wider than its line.
    forced: f64,
}

impl End {
    /// A word is divided here, with a hyphen or without, and not because the writer had the line end here.
    fn divides(&self) -> bool {
        !self.must && (self.hyphen || self.forced >= BY_LANGUAGE)
    }
}

/// A paragraph with its letters measured, and the places where its lines may end.
#[derive(Debug)]
pub struct Measured {
    pub ready: Arc<Ready>,
    pub shaped: Shaped,
    /// The clusters in the order of the text.
    order: Vec<u32>,
    /// Of every cluster before the n-th in that order: the widths, how much
    /// wider and narrower they may be, and how many spaces.
    sums: Vec<Sum>,
    ends: Vec<End>,
    /// Tells it from every other that would be divided otherwise.
    alike: u64,
    known: Arc<Known>,
}

/// The lines a paragraph was divided into, each time with what was wanted.
type Known = Mutex<Vec<(Wanted, Arc<Vec<Line>>)>>;

/// What was found out of paragraphs that are no longer there, for those that are like them.
#[derive(Debug, Default)]
pub struct Kept<'a> {
    stretches: Stretches<'a>,
    /// Where only a number is another, and as wide, the lines are the same.
    lines: HashMap<u64, &'a Arc<Known>>,
}

impl<'a> Kept<'a> {
    pub fn of(gone: impl Iterator<Item = &'a Measured> + Clone) -> Kept<'a> {
        Kept {
            stretches: Stretches::of(gone.clone().map(|m| &m.shaped)),
            lines: gone.map(|m| (m.alike, &m.known)).collect(),
        }
    }
}

/// As many ways of dividing a paragraph are remembered.
const REMEMBERED: usize = 48;

/// What was wanted of lines that are remembered.
#[derive(Debug)]
struct Wanted {
    start: usize,
    first: Option<f64>,
    beside: (f64, f64),
    carry: Carry,
    rooms: Vec<Room>,
    followed: Vec<usize>,
    whole: Vec<usize>,
    stop: Option<usize>,
    more: i32,
}

impl Wanted {
    fn of(want: &Want) -> Wanted {
        let Want { start, first, beside, carry, rooms, followed, whole, stop, more } = *want;
        let (rooms, followed, whole) = (rooms.to_vec(), followed.to_vec(), whole.to_vec());
        Wanted { start, first, beside, carry, rooms, followed, whole, stop, more }
    }
    fn is(&self, want: &Want) -> bool {
        (self.start, self.first, self.beside, self.carry, self.stop, self.more)
            == (want.start, want.first, want.beside, want.carry, want.stop, want.more)
            && self.rooms == want.rooms
            && self.followed == want.followed
            && self.whole == want.whole
    }
}

#[derive(Debug, Clone, Copy, Default)]
struct Sum {
    width: f64,
    wider: f64,
    closer: f64,
    /// The sizes of the letters.
    letters: f64,
    spaces: u32,
    tabs: u32,
}

/// The room of one line: where it begins from the side of the box, and how wide it is.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Room {
    pub x: f64,
    pub width: f64,
}

/// What one line leaves to the next: how close it was, and how many lines
/// on end were ended by a divided word.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Carry {
    pub ratio: f32,
    pub hyphens: u32,
    /// Of a row of a table that is divided: how many of the heights at which
    /// its lines end are before this, and how wide the room of the table was
    /// there and how high an image in it might be (`table.rs`).
    pub heights: u32,
    /// And what was left of the row that they are the heights of, where it went on in a narrower box ([`Cut::begun`]).
    ///
    /// [`Cut::begun`]: super::table::Cut
    pub begun: u32,
    pub width: f64,
    pub most: f64,
}

/// From where a paragraph is divided into lines, and what they are to keep to.
#[derive(Debug, Clone, Copy)]
pub struct Want<'a> {
    pub start: usize,
    /// How far in the line it begins with stands, where that is the first of
    /// the paragraph; none where the paragraph goes on from another box.
    pub first: Option<f64>,
    /// How much wider and how much closer what stands before it on that line
    /// may be, where something does: it gives as the line itself does.
    pub beside: (f64, f64),
    pub carry: Carry,
    /// The rooms of its lines in order, the last being that of all the rest.
    pub rooms: &'a [Room],
    /// Which of its lines, in order, another follows at the same height, on the other side of what is in the way: a
    /// part of a line, at the end of which no word is divided, and which is left empty where no word has room in it.
    pub followed: &'a [usize],
    /// Where no word may be divided though it might.
    pub whole: &'a [usize],
    /// Where the lines end, as if the paragraph ended there: where the next line would begin, at a place
    /// where a line may end. So a paragraph is parted between boxes within a line (`Parted::Sentence`).
    pub stop: Option<usize>,
    /// So many lines more than it would have, or fewer, where it can come to
    /// them with its spaces and letters as far as they may give.
    pub more: i32,
}

/// What is asked of where the lines of a paragraph end, besides their rooms: which of them others follow at the same
/// height (`Want::followed`), where no word may be divided though it might, and where they stop (`Want::stop`).
#[derive(Debug, Clone, Copy, Default)]
pub struct Bounds<'a> {
    pub followed: &'a [usize],
    pub whole: &'a [usize],
    pub stop: Option<usize>,
}

/// A line as it was chosen.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Line {
    pub start: usize,
    /// Where its letters end, and where the next line begins.
    pub end: usize,
    pub next: usize,
    pub hyphen: bool,
    /// The last of its paragraph, or ended by the writer.
    pub last: bool,
    pub end_of_paragraph: bool,
    pub room: Room,
    /// How wide the room was that it was chosen in: another, where what
    /// stands before it on its line came to be wider for it, or closer.
    pub wide: f64,
    /// How far the spaces are from their best: 1 the widest they may be, -1 the closest, beyond that too open.
    pub ratio: f64,
    /// Its spaces are no wider than they are in the font, but that the writer
    /// asked for it: how far they are then from their best.
    pub loose: f64,
    /// How much nearer and further its letters may come than those of other
    /// lines, in parts of their size, as the writer asked something of it.
    pub gives: f64,
    pub carry: Carry,
    /// It ends where it does only because a word was wider than its line: divided though that was not to be, or
    /// broken at the side.
    pub broken: bool,
    /// It stands on a page at the left of the spine, where that is another place for it (`Align::Outer`).
    pub at_left: bool,
}

impl Line {
    /// More than its room, though its spaces are as close as they may be.
    pub fn too_full(&self) -> bool {
        self.ratio < -1.02
    }

    /// A word on it is wider than its room: it is too full, or the word was divided or broken for that. Where text
    /// is made smaller until it has room, it has none yet.
    pub fn too_wide(&self) -> bool {
        self.too_full() || self.broken
    }

    /// The part of a line that no word had room in, and that another follows at its height (`Want::followed`).
    pub fn is_left_empty(&self) -> bool {
        self.next == self.start && !self.end_of_paragraph
    }

    /// How much more room the writer asked for over it, or less; nothing
    /// where that was not said of it. It is of the line that has the middle of
    /// the words it was said of, in a room as wide as it was said in.
    pub fn over(&self, ready: &Ready) -> Option<f64> {
        let wishes = ready.places.wishes.iter();
        let of_it = wishes.filter_map(|wish| {
            let Wished::Over { more, room } = wish.what else { return None };
            let middle = wish.range.start.midpoint(wish.range.end);
            let is_it = self.start <= middle && (middle < self.next || self.end_of_paragraph);
            (is_it && room.is_none_or(|room| (self.wide - room).abs() < SAME_ROOM)).then_some(more)
        });
        of_it.reduce(|a, b| a + b)
    }
}

static SEGMENTER: LazyLock<LineSegmenterBorrowed<'static>> =
    LazyLock::new(|| LineSegmenter::new_auto(LineBreakOptions::default()));

/// What dividing a word costs. Knuth and Plass had 50; that divides too readily for a narrow column of most languages.
const HYPHEN: f64 = 90.0;
/// What it costs that the line before the last ends with a divided word, and that the rest of the word is all there is on the last.
const LAST_DIVIDED: f64 = 15_000.0;
const LAST_A_PART: f64 = 150_000.0;
/// What it costs that two lines after one another are unlike.
const UNLIKE: f64 = 6_000.0;
/// What it costs that a line is not as the writer asked: no line beside it is to be more than about twice as open as it
/// should for that.
const NOT_AS_ASKED: f64 = 1_000.0;
/// What it costs that words do not make a line of their own that the writer
/// said are one: more than anything but that they have no room there.
const NOT_KEPT: f64 = 1.0e6;
/// And that a line ends between words that are to stand together: the same, and more than a word divided too much.
const NOT_TOGETHER: f64 = 3.0e6;
/// So much further from their best are the spaces of a line that was asked to
/// be more open, or less, at the least; and of one that is not justified, always.
const FURTHER: f64 = 0.05;
/// How much the letters of such a line may give, in parts of their size, and
/// what that costs: where the words cannot be divided otherwise but to make it
/// too open for one that was too close, what its spaces gain or lose is taken
/// from its letters, a little of each.
const GIVES: [(f64, f64); 3] = [(0.0, 0.0), (0.012, 120.0), (0.024, 240.0)];
/// As much of that as a paragraph may give to come to a line more or fewer: about one part in a hundred of the size
/// of its letters, which is not seen.
const GIVES_A_LINE: usize = 2;
const LOOSER: f64 = 0.25;
/// What it costs to end a line where that is had only because a word is wider than its line: between words that were
/// to stand on one line, where its language divides it, at the side of the line, and there before a sign that is no
/// letter, as a full stop. A line too full costs more than 2.0e7 ([`Line::too_full`]), and nothing else more than about
/// 3.0e6; and a word divided by its language is always better than one broken at the side, however its spaces then are.
const BETWEEN_WORDS: f64 = 4.0e6;
const BY_LANGUAGE: f64 = 5.0e6;
const AT_THE_SIDE: f64 = 7.0e6;
const BEFORE_A_SIGN: f64 = 9.0e6;
/// What it costs that a part of a line is left empty, as no word has room in it: more than that words which were to
/// stand together do not, and less than that a word is divided which was not to be.
const LEFT_EMPTY: f64 = 4.5e6;

impl Measured {
    pub fn new(ready: impl Into<Arc<Ready>>) -> Measured {
        Measured::with(ready.into(), &Kept::default())
    }

    /// The same, where some of it may have been set before.
    pub fn with(ready: Arc<Ready>, kept: &Kept) -> Measured {
        let shaped = Shaped::with(&ready, 0..ready.text.len(), &kept.stretches);
        let order = in_order(&shaped);
        let mut sums = Vec::with_capacity(order.len() + 1);
        let mut sum = Sum::default();
        sums.push(sum);
        for &n in &order {
            let c = &shaped.clusters[n as usize];
            let look = ready.pieces.get(c.piece as usize).map_or(&ready.look, |p| &p.look);
            let size = look.size;
            sum.width += c.width;
            match c.kind {
                Kind::Space => {
                    let natural = (c.width - look.tracking * size) / look.space_best.max(0.01);
                    sum.wider += natural * (look.space_max - look.space_best).max(0.0);
                    sum.closer += natural * (look.space_best - look.space_min).max(0.0);
                    sum.spaces += 1;
                }
                Kind::Letter => {
                    sum.wider += look.letter_max.max(0.0) * size;
                    sum.closer += look.letter_min.max(0.0) * size;
                    sum.letters += size;
                }
                Kind::Tab => sum.tabs += 1,
                _ => {}
            }
            sums.push(sum);
        }
        let mut ends = ends(&ready);
        // Kept as long as the pages are shown, and no larger than they are: of a long book they are most of it.
        let mut shaped = shaped;
        shaped.fit();
        ends.shrink_to_fit();
        let mut new = Measured { ready, shaped, order, sums, ends: Vec::new(), alike: 0, known: Arc::default() };
        // The hyphen is as wide after every word of one look and one font.
        let mut hyphens: Vec<((usize, Option<u16>), f64)> = Vec::new();
        for end in ends.iter_mut().filter(|e| e.hyphen) {
            let n = new.ready.pieces.partition_point(|p| p.range.end <= end.at.saturating_sub(1));
            let of = (n, new.face_before(end.at));
            let known = hyphens.iter().rev().find(|(known, _)| *known == of).map(|(_, width)| *width);
            end.width = known.unwrap_or_else(|| new.hyphen(end.at).2);
            if known.is_none() {
                hyphens.push((of, end.width));
            }
        }
        new.ends = ends;
        new.alike = new.told_apart();
        if let Some(known) = kept.lines.get(&new.alike) {
            new.known = Arc::clone(known);
        }
        new
    }

    /// No more of it than a line that has been chosen, to be set.
    pub fn of_line(ready: Ready, line: &Line) -> Measured {
        let shaped = Shaped::of(&ready, line.start..line.end);
        let order = in_order(&shaped);
        Measured {
            ready: ready.into(),
            shaped,
            order,
            sums: Vec::new(),
            ends: Vec::new(),
            alike: 0,
            known: Arc::default(),
        }
    }

    /// A number made of all that has a part in how lines are chosen.
    fn told_apart(&self) -> u64 {
        let mut h = DefaultHasher::new();
        key_of(&self.ready.look).hash(&mut h);
        for p in &self.ready.pieces {
            (p.range.start, p.range.end, p.key).hash(&mut h);
        }
        for n in 0..self.order.len() {
            let c = self.cluster(n);
            let hangs = [true, false].map(|before| self.hangs(c, before).to_bits());
            (c.start, c.end, c.kind, c.width.to_bits(), hangs).hash(&mut h);
        }
        for e in &self.ends {
            (e.at, e.next, e.hyphen, e.must, e.full, e.extra.to_bits(), e.width.to_bits()).hash(&mut h);
        }
        self.ready.places.wishes.iter().for_each(|wish| wish.hash(&mut h));
        self.ready.places.close.hash(&mut h);
        h.finish()
    }

    /// How much of a sign hangs outside the line it begins or ends; of a
    /// thing, the room at that side that stands outside a line.
    fn hangs(&self, c: &Cluster, before: bool) -> f64 {
        if c.kind == Kind::Thing {
            return self.ready.things.get(&c.start).map_or(0.0, |t| t.room[usize::from(!before)]);
        }
        let look = self.look(c);
        let mut chars = self.ready.text.get(c.start..c.end).unwrap_or("").chars();
        match (chars.next(), chars.next()) {
            (Some(sign), None) if look.hang > 0.0 => hang(sign, before) * look.hang * c.width,
            _ => 0.0,
        }
    }

    fn cluster(&self, n: usize) -> &Cluster {
        &self.shaped.clusters[self.order[n] as usize]
    }

    /// The first cluster, in the order of the text, that begins at a place or after it.
    fn first_at(&self, at: usize) -> usize {
        self.order.partition_point(|&n| self.shaped.clusters[n as usize].start < at)
    }

    /// The hyphen that stands where a word is divided at a place: of the font of the word, also where that is another than
    /// its look names.
    fn hyphen(&self, at: usize) -> Arc<(Ready, Shaped, f64)> {
        let n = self.ready.pieces.partition_point(|p| p.range.end <= at.saturating_sub(1));
        let piece = self.ready.pieces.get(n).or(self.ready.pieces.last());
        let (look, key) = piece.map_or_else(|| (&self.ready.look, key_of(&self.ready.look)), |p| (&p.look, p.key));
        match self.face_before(at) {
            Some(face) => letters::sign_of(&self.shaped.faces[usize::from(face)].font.info().family, "-", look, key),
            None => letters::sign("-", look, key),
        }
    }

    /// What the letter before a place is set in, where that is another font than its look names.
    fn face_before(&self, at: usize) -> Option<u16> {
        // No letter of nearly every text is: that is seen at once.
        let has_scripts = || self.ready.pieces.iter().any(|p| p.look.font.has_scripts());
        if self.shaped.faces.iter().all(|face| face.asked.is_none()) && !has_scripts() {
            return None;
        }
        let before = self.cluster(self.first_at(at).checked_sub(1)?);
        let family = &self.shaped.faces.get(usize::from(before.face))?.font.info().family;
        (!self.look(before).font.family.trim().eq_ignore_ascii_case(family)).then_some(before.face)
    }

    fn look(&self, c: &Cluster) -> &Arc<Look> {
        self.ready.pieces.get(c.piece as usize).map_or(&self.ready.look, |p| &p.look)
    }

    /// How much of the first and the last sign of a line hangs outside it,
    /// with the room between letters that would come after the last.
    fn hanging(&self, from: usize, to: usize, hyphen: Option<f64>) -> (f64, f64) {
        if from >= to {
            return (0.0, 0.0);
        }
        let after = match hyphen {
            Some(width) => hang('-', false) * self.ready.look.hang * width,
            None => self.hangs(self.cluster(to - 1), false),
        };
        let last = self.look(self.cluster(to - 1));
        let after = after + last.tracking * last.size;
        (self.hangs(self.cluster(from), true), after)
    }

    /// How far in a line stands that begins at a place.
    fn indent(&self, at: usize, want: &Want) -> f64 {
        let look = &self.ready.look;
        match want.first {
            Some(first) if at == want.start => first,
            _ if look.lines_apart && self.ready.text[..at].ends_with('\n') => 0.0,
            _ => look.indent_hanging,
        }
    }

    /// Where a sentence ends at a place where a line may end, after one place and no further than another, each by
    /// where the next line would begin: so a paragraph may be parted there (`Parted::Sentence`).
    pub fn sentence_ends(&self, after: usize, to: usize) -> Vec<usize> {
        let text = &self.ready.text;
        let ends = self.ends.iter().filter(|e| !e.hyphen && e.at > after && e.at <= to && e.next < text.len());
        let ends = ends.filter(|e| text.get(..e.at).is_some_and(ends_a_sentence));
        // A full stop after a shortened word ends none, by the language of that word.
        let language = |at: usize| self.ready.look_at(at.saturating_sub(1)).language.as_deref();
        let shortened =
            |at: usize| text.get(..at).is_some_and(|words| abbreviations::is_shortened(words, language(at)));
        ends.filter(|e| !shortened(e.at)).map(|e| e.next).collect()
    }

    /// How narrow it can be with no word divided, and how wide it is with nothing broken that the writer did not break.
    pub fn wants(&self) -> (f64, f64) {
        let (mut least, mut most): (f64, f64) = (0.0, 0.0);
        let (mut word, mut line) = (0, 0);
        for end in self.ends.iter().filter(|end| !end.hyphen) {
            let to = self.first_at(end.at);
            let wide = |from: usize| self.sums[to.max(from)].width - self.sums[from].width;
            (least, most) = (least.max(wide(word)), most.max(wide(line)));
            word = self.first_at(end.next);
            if end.must {
                line = word;
            }
        }
        (least, most)
    }

    /// The lines of the paragraph from a place in it on. They are remembered:
    /// the same is asked for again and again as pages are made.
    pub fn lines(&self, want: &Want) -> Arc<Vec<Line>> {
        let known = || self.known.lock().unwrap_or_else(|p| p.into_inner());
        if let Some((_, lines)) = known().iter().rev().find(|(wanted, _)| wanted.is(want)) {
            return lines.clone();
        }
        let lines = Arc::new(self.choose(want));
        let mut known = known();
        if known.len() >= REMEMBERED {
            known.drain(..REMEMBERED / 2);
        }
        known.push((Wanted::of(want), lines.clone()));
        lines
    }

    /// Chooses the lines: those that cost least, or where more or fewer are
    /// asked for, those that cost least of so many, unless the spaces of one
    /// of them then come to be further from their best than they may be, and
    /// further than in any of the lines it would have.
    fn choose(&self, want: &Want) -> Vec<Line> {
        if want.more == 0 {
            return self.chosen(want, None);
        }
        let as_it_is = self.lines(&Want { more: 0, ..*want });
        let Some(count) = as_it_is.len().checked_add_signed(want.more as isize).filter(|&n| n > 0) else {
            return as_it_is.to_vec();
        };
        let given = self.chosen(want, Some(count));
        // A part of a line that is left empty is no line more.
        let empty = |lines: &[Line]| lines.iter().filter(|line| line.is_left_empty()).count();
        let worst = |lines: &[Line]| {
            let open = lines.iter().filter(|line| !line.last).map(|line| line.ratio.abs());
            open.fold(0.0, f64::max)
        };
        let fits = given.len() == count
            && empty(&given) <= empty(&as_it_is)
            && !given.iter().any(Line::too_full)
            && worst(&given) <= worst(&as_it_is).max(1.0) + 1e-6;
        if fits { given } else { as_it_is.to_vec() }
    }

    /// The lines that cost least; of so many, where that is said.
    fn chosen(&self, want: &Want, count: Option<usize>) -> Vec<Line> {
        let look = &self.ready.look;
        let Want { start, carry, rooms, .. } = *want;
        // Letters that give a little, so that one line more or fewer is found where spaces alone would be too far
        // from their best.
        let gives = if count.is_some() { &GIVES[..GIVES_A_LINE] } else { &GIVES[..] };
        let stopped = |e: &&End| want.stop.is_none_or(|stop| e.next <= stop);
        let mut ends: Vec<End> =
            self.ends.iter().filter(|e| e.next > start && !(e.hyphen && want.whole.contains(&e.at))).copied().collect();
        self.last_resort(want, &mut ends);
        // The line that the lines stop at ends there, as a last line does.
        let ends: Vec<End> = ends
            .iter()
            .filter(stopped)
            .map(|e| if want.stop == Some(e.next) { End { must: true, full: false, ..*e } } else { *e })
            .collect();
        let Some(&whole) = rooms.last() else { return Vec::new() };
        let room = |line: usize| rooms.get(line).copied().unwrap_or(whole);
        let close = self.close(rooms);
        // Where all the rooms that come are alike, it is of no account which line it is: unless so many are wanted.
        let last = if count.is_some() { usize::MAX } else { rooms.len() - 1 };
        // Where so many lines are wanted, how much the first of them hold, with what may hang outside each: a line that
        // leaves more to those after it than they can hold is on no way to that. Else every number of lines that there
        // are words for would be looked at up to every place, which took fifty times as long.
        let outside = look.size - want.first.unwrap_or(0.0).min(look.indent_hanging).min(0.0);
        let mut held = vec![want.beside.1];
        for line in 0..count.unwrap_or(0) {
            held.push(held[line] + room(line).width + outside);
        }
        let all = self.sums[want.stop.map_or(self.sums.len() - 1, |stop| self.first_at(stop))];
        let leads_on = |line: usize, from: usize| {
            let Some(count) = count else { return true };
            let from = self.sums[from];
            let closer = all.closer - from.closer + gives[gives.len() - 1].0 * (all.letters - from.letters);
            line <= count && (all.tabs > 0 || all.width - from.width - closer <= held[count] - held[line] + 0.01)
        };
        struct Node {
            at: usize,
            line: usize,
            cost: f64,
            from: usize,
            carry: Carry,
            made: Option<Line>,
        }
        let is_followed = |line: usize| want.followed.binary_search(&line).is_ok();
        // Whether no word has room in the line from a node on, where another follows that: the n-th of the ends is the
        // first after it.
        let none_fits = |node: &Node, n: usize| {
            if !is_followed(node.line) {
                return false;
            }
            let Some(end) = ends[n..].iter().find(|end| end.next > node.at && !end.divides()) else { return false };
            let from = self.first_at(node.at);
            let to = self.first_at(end.at).max(from);
            let (a, b) = (self.sums[from], self.sums[to]);
            let (hung, wide) = (self.hanging(from, to, None), room(node.line).width - self.indent(node.at, want));
            let (left, closer) = match b.tabs > a.tabs {
                true => (self.left_by_tabs(from, to, wide), 0.0),
                false if look.align == Align::Justified => (wide - (b.width - a.width), b.closer - a.closer),
                false => (wide - (b.width - a.width), 0.0),
            };
            left + hung.0 + hung.1 < -closer.max(0.01)
        };
        // The node after one that has its line left empty: the text goes on from the same place on the line that follows.
        let left_empty = |nodes: &[Node], from: usize| {
            let node = &nodes[from];
            let (at, carry, room) = (node.at, node.carry, room(node.line));
            let made = Line { start: at, end: at, next: at, room, wide: room.width, carry, ..Line::default() };
            let cost = node.cost + (1.0 + LEFT_EMPTY).powi(2);
            Node { at, line: (node.line + 1).min(last), cost, from, carry, made: Some(made) }
        };
        let first = self.first_at(start);
        let mut nodes = vec![Node { at: start, line: 0, cost: 0.0, from: usize::MAX, carry, made: None }];
        while none_fits(&nodes[nodes.len() - 1], 0) {
            nodes.push(left_empty(&nodes, nodes.len() - 1));
        }
        // The nodes a line may still begin from.
        let mut live: Vec<usize> = (0..nodes.len()).collect();
        let mut firsts = vec![first; nodes.len()];
        for (n, end) in ends.iter().enumerate() {
            let to = self.first_at(end.at);
            let hyphen = end.hyphen.then_some(end.width);
            let begins_next = self.first_at(end.next);
            // The best for each number of lines so far.
            let mut best: Vec<(usize, f64, usize, Line)> = Vec::new();
            let mut gone = Vec::new();
            for (k, &from) in live.iter().enumerate() {
                let node = &nodes[from];
                if node.at >= end.next && !(end.must && node.at == end.at) || !leads_on(node.line + 1, begins_next) {
                    continue;
                }
                // No word is divided across what is in the way.
                if end.divides() && is_followed(node.line) {
                    continue;
                }
                let begin = firsts[from];
                // A line with nothing on it begins after where it would end: that is without the spaces and the breaks
                // before it, among them the one that ended the line before.
                let to = to.max(begin);
                let room = room(node.line);
                let (a, b) = (self.sums[begin], self.sums[to]);
                let hung = self.hanging(begin, to, hyphen);
                let begins = node.at == start && want.first.is_some();
                let indent = self.indent(node.at, want);
                let width = b.width - a.width + hyphen.unwrap_or(0.0) - hung.0 - hung.1;
                let left = if b.tabs > a.tabs {
                    self.left_by_tabs(begin, to, room.width - indent) + hung.0 + hung.1 - hyphen.unwrap_or(0.0)
                } else {
                    room.width - indent - width
                };
                let (mut wider, mut closer, letters) = (b.wider - a.wider, b.closer - a.closer, b.letters - a.letters);
                if begins {
                    (wider, closer) = (wider + want.beside.0, closer + want.beside.1);
                }
                let spaces = f64::from(b.spaces - a.spaces);
                let tabbed = b.tabs > a.tabs;
                let justified = look.align == Align::Justified && !tabbed;
                let closing = end.must && !end.full;
                // With letters that give so much.
                let ratio_of = |gives: f64| {
                    let (wider, closer) = (wider + gives * letters, closer + gives * letters);
                    if left >= 0.0 {
                        if !justified {
                            0.0
                        } else if wider > 0.0 {
                            left / wider
                        } else {
                            // Nothing in it may be wider, and it is open at its end.
                            1.0 + left / (look.size * 0.5)
                        }
                    } else if closer > 0.0 && justified {
                        left / closer
                    } else if left > -0.01 {
                        0.0
                    } else {
                        -1.0 + left / look.size.max(1.0) * 4.0
                    }
                };
                let badness_of = |ratio: f64| {
                    if ratio < -1.0 - 1e-6 {
                        // It has to be some way: the least of what is too much.
                        1.0e7 * (1.0 - ratio)
                    } else if closing {
                        let short = width < look.shortest_last * look.size && !begins;
                        let under = if ratio < 0.0 { 100.0 * ratio.abs().powi(3) } else { 0.0 };
                        under + if short { 600.0 } else { 0.0 }
                    } else if justified {
                        100.0 * ratio.abs().min(12.0).powi(3)
                    } else {
                        100.0 * (left / (look.size * 7.0)).min(6.0).powi(2)
                    }
                };
                let wide = room.width - indent;
                let (mut ratio, mut given) = (ratio_of(0.0), 0.0);
                let most = if count.is_some() && justified { ratio_of(gives[gives.len() - 1].0) } else { ratio };
                if most < -1.0 - 1e-6 {
                    // Nothing that comes after can be on this line either.
                    gone.push(k);
                }
                let mut badness = badness_of(ratio);
                let asked = self.asked(node.at, end, wide);
                let may_give = asked.is_any() || count.is_some();
                if may_give && justified && !closing && most >= -1.0 - 1e-6 {
                    let ways = gives.iter().map(|&(gives, costs)| {
                        let ratio = ratio_of(gives);
                        (badness_of(ratio) + costs + asked.lacks(ratio), ratio, gives)
                    });
                    (badness, ratio, given) =
                        ways.min_by(|a, b| a.0.total_cmp(&b.0)).unwrap_or((badness, ratio, given));
                }
                // What is not stretched to its sides is made wider as far as there is room, and closer.
                let loose = match asked.loose() {
                    _ if tabbed || ratio < 0.0 || (justified && !closing) => 0.0,
                    loose if loose > 0.0 && wider > 0.0 => loose.min(left / wider),
                    loose => loose.max(-1.0),
                };
                let mut penalty = end.forced + if asked.divided { NOT_KEPT } else { 0.0 };
                if !end.must && close.iter().any(|stretch| stretch.start < end.next && end.next < stretch.end) {
                    penalty += NOT_TOGETHER;
                }
                let hyphens = if end.hyphen { node.carry.hyphens + 1 } else { 0 };
                if end.hyphen {
                    penalty += (HYPHEN + end.extra) * look.hyphen_cost;
                    if hyphens > 1 {
                        penalty += HYPHEN * look.hyphen_cost;
                    }
                    if look.hyphens_in_row > 0 && hyphens > look.hyphens_in_row {
                        // Worse than any open line, better than one too full.
                        penalty += 1.0e6;
                    }
                }
                let mut cost = (1.0 + badness + penalty).powi(2);
                let settled = if closing && ratio > 0.0 { 0.0 } else { ratio };
                let apart = (class(settled) - class(f64::from(node.carry.ratio))).abs();
                if justified && !begins && apart > 1 {
                    cost += UNLIKE * f64::from(apart - 1);
                }
                if closing && !begins && node.carry.hyphens > 0 {
                    cost += if spaces > 0.0 { LAST_DIVIDED } else { LAST_A_PART };
                }
                let total = node.cost + cost;
                let line = (node.line + 1).min(last);
                let made = Line {
                    start: node.at,
                    end: end.at.max(node.at),
                    next: end.next,
                    hyphen: end.hyphen,
                    last: closing,
                    end_of_paragraph: end.must && end.next >= self.ready.text.len() && n + 1 == ends.len(),
                    room: Room { x: room.x + indent, width: wide },
                    wide,
                    ratio,
                    loose,
                    gives: given,
                    carry: Carry { ratio: settled as f32, hyphens, ..Carry::default() },
                    at_left: false,
                    broken: end.forced > 0.0,
                };
                match best.iter_mut().find(|b| b.0 == line) {
                    Some(b) if b.1 <= total => {}
                    Some(b) => *b = (line, total, from, made),
                    None => best.push((line, total, from, made)),
                }
            }
            if end.must {
                live.clear();
            } else {
                for k in gone.into_iter().rev() {
                    live.remove(k);
                }
            }
            for (line, cost, from, made) in best {
                live.push(nodes.len());
                firsts.push(begins_next);
                nodes.push(Node { at: end.next, line, cost, from, carry: made.carry, made: Some(made) });
                while none_fits(&nodes[nodes.len() - 1], n + 1) {
                    live.push(nodes.len());
                    firsts.push(begins_next);
                    nodes.push(left_empty(&nodes, nodes.len() - 1));
                }
            }
        }
        // The last of the nodes are those of the end of the paragraph.
        let ending = live.iter().copied().filter(|&n| count.is_none_or(|count| nodes[n].line == count));
        let mut at = match ending.min_by(|&a, &b| nodes[a].cost.total_cmp(&nodes[b].cost)) {
            Some(n) => n,
            None => return Vec::new(),
        };
        let mut out = Vec::new();
        while let Some(line) = nodes[at].made {
            out.push(line);
            at = nodes[at].from;
        }
        out.reverse();
        out
    }

    /// The stretches that are to stand on one line, but for those that none of these rooms is wide enough for.
    fn close(&self, rooms: &[Room]) -> Vec<&Range<usize>> {
        let close = &self.ready.places.close;
        let widest = rooms.iter().map(|room| room.width).fold(0.0, f64::max);
        let has_room = |stretch: &&Range<usize>| {
            let [from, to] = [stretch.start, stretch.end].map(|at| self.sums[self.first_at(at)]);
            to.width - from.width - (to.closer - from.closer) <= widest
        };
        close.iter().filter(has_room).collect()
    }

    /// Puts among the places where lines may end those where a word that is
    /// wider than the narrowest of the rooms may be divided all the same: where
    /// its language allows it, also where dividing is turned off or the
    /// writer's rules of it forbid it, and between any two of its letters, with
    /// no hyphen. They cost more than anything but a line that is too full, so
    /// that they are had only where nothing else has room; and only such words
    /// are looked at, so that a paragraph with none costs nothing more.
    fn last_resort(&self, want: &Want, ends: &mut Vec<End>) {
        // Not less what a line is set in by: a word that has room without that goes to a line that is not.
        let narrowest = want.rooms.iter().map(|room| room.width).fold(f64::INFINITY, f64::min);
        // A room narrower than half the size of the letters holds none of them, and a line for each would gain nothing.
        if !narrowest.is_finite() || narrowest < self.ready.look.size * 0.5 {
            return;
        }
        let wide = |from: usize, to: usize| self.sums[self.first_at(to)].width - self.sums[self.first_at(from)].width;
        // But the first word has no other line to go to than the first, and is measured by that as it is set in.
        let first = want.rooms.first().map_or(narrowest, |room| room.width) - self.indent(want.start, want);
        let first = if first < self.ready.look.size * 0.5 { narrowest } else { narrowest.min(first) };
        let (mut words, mut from) = (Vec::new(), want.start);
        for end in ends.iter().filter(|end| !end.hyphen) {
            let room = if from == want.start { first } else { narrowest };
            if end.at > from && wide(from, end.at) > room {
                words.push(from..end.at);
            }
            from = from.max(end.next);
        }
        if words.is_empty() {
            return;
        }
        let text = &self.ready.text;
        let plain =
            End { at: 0, next: 0, hyphen: false, must: false, full: false, extra: 0.0, width: 0.0, forced: 0.0 };
        let divided =
            |at: usize| self.ready.places.divided.iter().any(|(there, _)| there.start <= at && at < there.end);
        // A word is parted only between letters that the writer wrote as such: never within a number of a page, which
        // has its noughts until it is drawn, nor within what counts as one, as a citation or the sign of a note, nor
        // within what the program put in.
        let own = |at: usize| {
            let in_field = self.ready.fields.iter().any(|field| field.range.start < at && at < field.range.end);
            let before = text[..at].chars().next_back().map(|c| at - c.len_utf8()..at);
            let after = text[at..].chars().next().map(|c| at..at + c.len_utf8());
            let letters = |range: Range<usize>| self.ready.came(range).2 == Came::Letters;
            !in_field && before.is_some_and(letters) && after.is_some_and(letters)
        };
        for word in words {
            // One word of letters between spaces, with no more than signs before and after it: an address or the like
            // is no word of a language, and has no hyphen put into it.
            let from = crate::read::adjusting::word_begins(&text[..word.start]);
            let to = text[word.end..].find(char::is_whitespace).map_or(text.len(), |at| word.end + at);
            let mut parts =
                text[from..to].split_word_bound_indices().filter(|(_, w)| w.chars().any(char::is_alphanumeric));
            let one_word = match (parts.next(), parts.next()) {
                (Some((begin, one)), None) if word.start <= from + begin && from + begin + one.len() <= word.end => {
                    Some((from + begin - word.start, one))
                }
                _ => None,
            };
            if let Some((begin, one)) = one_word
                && let Some(rules) = rules_of(self.ready.look_at(word.start + begin).language.as_deref())
                && letters_in(one) >= 4
                && one.chars().all(is_in_a_word)
                && !divided(word.start + begin)
            {
                let begin = word.start + begin;
                for at in rules.places(one, &text[begin + one.len()..]).into_iter().map(|at| begin + at) {
                    if !own(at) {
                        continue;
                    }
                    let width = self.hyphen(at).2;
                    ends.push(End { at, next: at, hyphen: true, width, forced: BY_LANGUAGE, ..plain });
                }
            }
            for n in self.first_at(word.start) + 1..self.first_at(word.end) {
                let (before, c) = (self.cluster(n - 1), self.cluster(n));
                if c.start >= word.end || matches!(c.kind, Kind::Space | Kind::Fixed) {
                    continue;
                }
                if !own(c.start) {
                    continue;
                }
                // A line begins with a full stop or the like only where it cannot begin otherwise.
                let sign = text[c.start..].chars().next().is_some_and(|first| !first.is_alphanumeric());
                // After a space in words that were to stand on one line, the line ends at the word.
                let after_space = matches!(before.kind, Kind::Space | Kind::Fixed);
                let at = if after_space { text[..c.start].trim_end().len() } else { c.start };
                let forced = match () {
                    () if after_space => BETWEEN_WORDS,
                    () if sign => BEFORE_A_SIGN,
                    () => AT_THE_SIDE,
                };
                ends.push(End { at, next: c.start, forced, ..plain });
            }
        }
        // Where an end that is had anyway is at the same place, that is the one.
        ends.sort_by(|a, b| a.next.cmp(&b.next).then(a.forced.total_cmp(&b.forced)).then(a.at.cmp(&b.at)));
        ends.dedup_by_key(|end| end.next);
    }

    /// How much wider the spaces of a line may be than they are best, and how
    /// much closer: what it gives to another that stands beside it.
    pub fn gives(&self, line: &Line) -> (f64, f64) {
        let there = self.first_at(line.start)..self.first_at(line.end);
        let spaces = there.map(|n| self.cluster(n)).filter(|c| c.kind == Kind::Space);
        spaces.fold((0.0, 0.0), |(wider, closer), c| {
            let look = self.look(c);
            (wider + room_of(look, c, true), closer + room_of(look, c, false))
        })
    }

    /// What the writer asked of the lines comes to for one that goes from a
    /// place to an end, in a room so wide.
    fn asked(&self, at: usize, end: &End, wide: f64) -> AskedOf {
        let mut out = AskedOf::default();
        for wish in &self.ready.places.wishes {
            let (from, to) = (wish.range.start, wish.range.end);
            if wish.what == Wished::Line {
                let is = at == from && end.at == to;
                out.divided |= !is && at < to && from < end.at;
                continue;
            }
            // The line that has the middle of those words is the one that is meant, however it ends now.
            let middle = from.midpoint(to);
            if !(at <= middle && middle < end.next) {
                continue;
            }
            match wish.what {
                Wished::Wider { than, room } if (wide - room).abs() < SAME_ROOM => {
                    out.over = Some(out.over.map_or(than, |over| over.max(than)));
                }
                Wished::Closer { than, room } if (wide - room).abs() < SAME_ROOM => {
                    out.under = Some(out.under.map_or(than, |under| under.min(than)));
                }
                _ => {}
            }
        }
        out
    }

    /// How high a line reaches over where it stands, and how deep under:
    /// as the letters of its paragraph do, or what is larger in it.
    pub fn reach(&self, line: &Line) -> (f64, f64) {
        let look = &self.ready.look;
        let mut out = letters::reach(look);
        let from = self.ready.pieces.partition_point(|p| p.range.end <= line.start);
        for p in self.ready.pieces[from..].iter().take_while(|p| p.range.start < line.end) {
            if p.look.size > look.size {
                let (up, down) = letters::reach(&p.look);
                out = (out.0.max(up), out.1.max(down));
            }
        }
        for (at, thing) in self.ready.things.range(line.start..line.end) {
            let look = self.ready.look_at(*at);
            let raise = look.raise * look.size;
            let f = &thing.frame;
            out.0 = out.0.max(f.ascent().to_pt() + raise);
            out.1 = out.1.max(f.descent().to_pt() - raise);
        }
        out
    }

    /// Sets a line: every letter in its place, from the start of its room.
    pub fn set(&self, line: &Line) -> SetLine {
        let clean = |at: usize| {
            let n = self.first_at(at);
            n == 0 || self.cluster(n - 1).end <= at
        };
        // A word divided within a ligature, or a text that runs both ways, has its line asked of Typst.
        let own = (self.shaped.mixed || !clean(line.start) || !clean(line.end))
            .then(|| Shaped::of(&self.ready, line.start..line.end));
        let (shaped, clusters): (&Shaped, Vec<&Cluster>) = match &own {
            Some(own) => (own, own.clusters.iter().collect()),
            None => {
                let (a, b) = (self.first_at(line.start), self.first_at(line.end));
                (&self.shaped, (a..b).map(|n| self.cluster(n)).collect())
            }
        };
        self.placed(line, shaped, &clusters)
    }

    fn placed(&self, line: &Line, shaped: &Shaped, clusters: &[&Cluster]) -> SetLine {
        let look = &self.ready.look;
        let hyphen = line.hyphen.then(|| self.hyphen(line.end));
        let (from, to) = (self.first_at(line.start), self.first_at(line.end));
        let hung = self.hanging(from, to, hyphen.as_ref().map(|h| h.2));
        let mut natural: f64 = clusters.iter().map(|c| c.width).sum();
        natural += hyphen.as_ref().map_or(0.0, |h| h.2);
        let left = line.room.width - (natural - hung.0 - hung.1);
        let tabs = clusters.iter().any(|c| c.kind == Kind::Tab);
        let align = if look.align == Align::Justified && line.last { look.last_line } else { look.align };
        let align = align.on(line.at_left);
        // How much each space and each letter is made wider.
        let spread = match line.loose {
            0.0 => Spread::of(self, clusters, left, line.gives, (align == Align::Justified || left < 0.0) && !tabs),
            loose => Spread { space: loose.abs(), beyond: 0.0, letter: 0.0, wider: loose > 0.0 },
        };
        let wider = if line.loose == 0.0 {
            0.0
        } else {
            let spaces = clusters.iter().filter(|c| c.kind == Kind::Space);
            spaces.map(|c| spread.space(self.look(c), c)).sum()
        };
        let left = left - wider;
        let mut x = match align {
            _ if tabs => -hung.0,
            Align::Middle => -hung.0 + left.max(0.0) / 2.0,
            Align::End => -hung.0 + left.max(0.0),
            _ => -hung.0,
        };
        let begin = x;
        let mut out = SetLine::default();
        for (n, c) in clusters.iter().enumerate() {
            let piece = self.ready.pieces.get(c.piece as usize);
            let look = piece.map_or(look, |p| &p.look);
            let mut width = c.width
                + match c.kind {
                    Kind::Space => spread.space(look, c),
                    Kind::Letter if n + 1 < clusters.len() => spread.letter * look.size,
                    _ => 0.0,
                };
            if c.kind == Kind::Tab {
                // What comes after it stands by itself, and not right after the letters before it.
                out.last = None;
                width = self.tab(x, begin + hung.0, &clusters[n..], line, &mut out, look);
            }
            match c.kind {
                Kind::Thing => {
                    if let Some(t) = self.ready.things.get(&c.start) {
                        let top = -t.frame.ascent().to_pt() - look.raise * look.size;
                        out.bits.push(Bit::Thing { x, y: top, frame: t.frame.clone() });
                    }
                }
                Kind::Letter | Kind::Space | Kind::Fixed => {
                    out.letters(shaped, c, x, width, &self.ready.text[c.start..c.end], look, piece);
                }
                _ => {}
            }
            out.places.push(Placed { start: c.start, end: c.end, x, width });
            x += width;
        }
        if let Some(h) = hyphen {
            for c in &h.1.clusters {
                out.letters(&h.1, c, x, c.width, &h.0.text[c.start..c.end], &h.0.look, h.0.pieces.first());
                x += c.width;
            }
        }
        out.start = begin;
        out.width = x - begin;
        out.lines_of(&self.ready);
        out
    }

    /// Where a tab leads that stands so far into its line, with so much after
    /// it up to the next: what it goes to, if that is said, where from the
    /// start of the line that is, and how wide the tab is. One that came down
    /// from the line before with what stands at it (`ends`) goes on to where
    /// that ends or has its middle, as it did there.
    fn stop(&self, x: f64, rest: f64, room: f64, look: &Look, down: bool) -> (Option<&Tab>, f64, f64) {
        // A tab at nought from the start, or past the room, is at the end of the line.
        let end = |t: &Tab| room + if t.past { self.ready.look.indent_end } else { 0.0 };
        let at = |t: &Tab| if t.at <= 0.0 || t.at > end(t) { end(t) } else { t.at };
        let tab = self.ready.look.tabs.iter().find(|t| at(t) > x + 0.5 && (!down || takes_before(t)));
        let at = tab.map_or_else(|| (x / 36.0).floor() * 36.0 + 36.0, at);
        let until = match tab.map(|t| t.align) {
            Some(Align::End) => at - rest,
            Some(Align::Middle) => at - rest / 2.0,
            _ => at,
        };
        (tab, at, (until - x).max(look.size * 0.25))
    }

    /// How much a line with tabs in it leaves of a room so wide, from one
    /// cluster up to another: what stands at the last of them may stand past
    /// that room, and what stands before it may not.
    fn left_by_tabs(&self, from: usize, to: usize, room: f64) -> f64 {
        let width = |from: usize, to: usize| self.sums[to].width - self.sums[from].width;
        let mut tabs = (from..to).filter(|&n| self.cluster(n).kind == Kind::Tab).peekable();
        let (mut x, mut at, mut left, mut end) = (0.0, from, f64::INFINITY, room);
        while let Some(n) = tabs.next() {
            x += width(at, n);
            left = left.min(room - x);
            let rest = width(n + 1, tabs.peek().copied().unwrap_or(to));
            let tab = self.cluster(n);
            let (tab, _, wide) = self.stop(x, rest, room, self.look(tab), n == from && self.came_down(tab));
            end = room + if tab.is_some_and(|t| t.past) { self.ready.look.indent_end } else { 0.0 };
            (x, at) = (x + wide, n + 1);
        }
        left.min(end - x - width(at, to))
    }

    /// Whether a tab that a line begins with stands after something in the line before.
    fn came_down(&self, tab: &Cluster) -> bool {
        self.ready.text[..tab.start].trim_end_matches(' ').chars().next_back().is_some_and(|c| c != '\n')
    }

    /// How wide a tab is that begins at `x`, the first of so many clusters, with what fills it.
    fn tab(&self, x: f64, from: f64, all: &[&Cluster], line: &Line, out: &mut SetLine, look: &Arc<Look>) -> f64 {
        let (tab, after) = (all[0], &all[1..]);
        let down = tab.start == line.start && self.came_down(tab);
        let rest: f64 = after.iter().take_while(|c| c.kind != Kind::Tab).map(|c| c.width).sum();
        let (tab, at, width) = self.stop(x - from, rest, line.room.width, look, down);
        let Some(fill) = tab.map(|t| &t.fill).filter(|fill| !fill.is_empty()) else { return width };
        let sign = letters::sign(fill, look, key_of(look));
        let step = sign.2.max(1.0) * if fill.trim() == "." { 2.0 } else { 1.0 };
        // The dots of all lines stand under each other: counted from where the tab leads, whatever stands there.
        let nth = |x: f64| (from + at - x) / step;
        let (first, last) = ((nth(x + look.size * 0.5)).floor(), nth(x + width).ceil() + 1.0);
        let mut dot = from + at - first * step;
        for _ in 0..(first - last + 1.0).max(0.0) as usize {
            let clusters = &sign.1.clusters;
            for (n, c) in clusters.iter().enumerate() {
                let wide = c.width + if n + 1 == clusters.len() { step - sign.2 } else { 0.0 };
                out.letters(&sign.1, c, dot, wide, &sign.0.text[c.start..c.end], look, None);
                dot += wide;
            }
        }
        width
    }
}

/// The clusters of a text in the order it is read in.
fn in_order(shaped: &Shaped) -> Vec<u32> {
    let mut order: Vec<u32> = (0..shaped.clusters.len() as u32).collect();
    if shaped.mixed {
        order.sort_by_key(|&n| shaped.clusters[n as usize].start);
    }
    order
}

/// Two rooms are as wide as each other, as the window is told of them.
pub(crate) const SAME_ROOM: f64 = 0.02;

/// What the writer asked of the lines, for one that might be chosen.
#[derive(Debug, Clone, Copy, Default)]
struct AskedOf {
    /// It has some words of those that are to be a line of their own, and is not that line.
    divided: bool,
    /// Its spaces are to be further from their best than so much, and less far than so much.
    over: Option<f64>,
    under: Option<f64>,
}

impl AskedOf {
    fn is_any(&self) -> bool {
        self.over.is_some() || self.under.is_some()
    }

    /// What it costs that the spaces of a line that is stretched to its sides are not so.
    fn lacks(&self, ratio: f64) -> f64 {
        let over = self.over.map_or(0.0, |than| than + FURTHER - ratio);
        let under = self.under.map_or(0.0, |than| ratio - than + FURTHER);
        let cost = |lacks: f64| if lacks > 0.0 { NOT_AS_ASKED * (1.0 + lacks.min(1.0)) } else { 0.0 };
        cost(over) + cost(under)
    }

    /// How far the spaces are to be from their best where it is not stretched.
    fn loose(&self) -> f64 {
        self.over.map(|than| than + LOOSER).or(self.under.map(|than| than - LOOSER)).unwrap_or(0.0)
    }
}

/// What each space and each letter of a line is given or loses.
struct Spread {
    /// In parts of what a space may be wider, or closer where it is below nought.
    space: f64,
    /// To every space alike, beyond what it may be.
    beyond: f64,
    /// In parts of the size.
    letter: f64,
    wider: bool,
}

impl Spread {
    fn of(m: &Measured, clusters: &[&Cluster], left: f64, gives: f64, justified: bool) -> Spread {
        let mut none = Spread { space: 0.0, beyond: 0.0, letter: 0.0, wider: left > 0.0 };
        if !justified || left.abs() < 1e-9 {
            return none;
        }
        let wider = left > 0.0;
        let (mut by_spaces, mut by_letters, mut spaces) = (0.0, 0.0, 0usize);
        for (n, c) in clusters.iter().enumerate() {
            let look = m.look(c);
            match c.kind {
                Kind::Space => {
                    spaces += 1;
                    by_spaces += room_of(look, c, wider);
                }
                Kind::Letter if n + 1 < clusters.len() => {
                    let usual = if wider { look.letter_max } else { look.letter_min };
                    by_letters += (usual.max(0.0) + gives) * look.size;
                }
                _ => {}
            }
        }
        let all = by_spaces + by_letters;
        let part = if all > 0.0 { (left.abs() / all).min(1.0) } else { 0.0 };
        none.space = part;
        let look = &m.ready.look;
        none.letter = if wider { look.letter_max.max(0.0) + gives } else { -look.letter_min.max(0.0) - gives } * part;
        let rest = left.abs() - all * part;
        if wider && rest > 0.0 && spaces > 0 {
            none.beyond = rest / spaces as f64;
        }
        none
    }

    fn space(&self, look: &Look, c: &Cluster) -> f64 {
        let given = self.space * room_of(look, c, self.wider);
        if self.wider { given + self.beyond } else { -given }
    }
}

/// How much wider a space may be, or closer.
fn room_of(look: &Look, c: &Cluster, wider: bool) -> f64 {
    let natural = (c.width - look.tracking * look.size) / look.space_best.max(0.01);
    natural * if wider { look.space_max - look.space_best } else { look.space_best - look.space_min }.max(0.0)
}

fn class(ratio: f64) -> i32 {
    if ratio < -0.5 {
        0
    } else if ratio <= 0.5 {
        1
    } else if ratio <= 1.0 {
        2
    } else {
        3
    }
}

/// How much of a sign hangs outside the line at its side, in parts of its width.
fn hang(sign: char, before: bool) -> f64 {
    if before {
        match sign {
            '“' | '„' | '"' | '‘' | '‚' | '\'' => 0.5,
            '«' | '»' => 0.25,
            '(' | '[' => 0.1,
            'A' | 'V' | 'W' | 'Y' | 'T' => 0.05,
            _ => 0.0,
        }
    } else {
        match sign {
            '.' | ',' => 0.7,
            '-' | '\u{2010}' => 0.6,
            '”' | '“' | '"' | '’' | '‘' | '\'' => 0.5,
            ';' | ':' => 0.4,
            '»' | '«' | '–' | '—' => 0.25,
            ')' | ']' | '!' | '?' => 0.1,
            'A' | 'V' | 'W' | 'Y' | 'T' | 'r' => 0.05,
            _ => 0.0,
        }
    }
}

/// A letter's place on its line, from the start of the line's room.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Placed {
    pub start: usize,
    pub end: usize,
    pub x: f64,
    pub width: f64,
}

/// What stands on a line.
#[derive(Debug, Clone)]
pub enum Bit {
    Text {
        x: f64,
        y: f64,
        item: TextItem,
    },
    Thing {
        x: f64,
        y: f64,
        frame: Frame,
    },
    /// A line under or through words, or the ground behind them.
    Rule {
        x: f64,
        y: f64,
        width: f64,
        height: f64,
        colour: String,
        behind: bool,
    },
}

/// The letter of words that are not written: nobody's, and in no font. Where a type is shown by a page of a document
/// that has no text yet, the window has it stand where text would (`choosing/standing-in.ts`), and it is drawn as
/// grey lines, each as long as the words would be and about as high.
pub(crate) const UNWRITTEN: char = '\u{10E6E0}';

/// A line that is set: what stands on it, from the start of its room and from where the letters stand.
#[derive(Debug, Clone, Default)]
pub struct SetLine {
    pub bits: Vec<Bit>,
    pub places: Vec<Placed>,
    pub start: f64,
    pub width: f64,
    last: Option<(u16, usize, u64, f64)>,
}

impl SetLine {
    #[allow(clippy::too_many_arguments)]
    fn letters(
        &mut self,
        shaped: &Shaped,
        c: &Cluster,
        x: f64,
        width: f64,
        text: &str,
        look: &Look,
        piece: Option<&Piece>,
    ) {
        let face = &shaped.faces[c.face as usize];
        let glyphs = shaped.glyphs(c);
        let natural: f64 = glyphs.iter().map(|g| g.advance()).sum::<f64>() * face.size;
        let lifted = shaped.lift(c);
        let lift = lifted + look.raise * look.size;
        let source = shaped as *const Shaped as usize;
        let same = (c.face, source, piece.map_or(0, |p| p.range.start as u64), lift);
        // Words that are written and words that are not stand apart, since those are drawn otherwise.
        let goes_on = |item: &TextItem| item.text.starts_with(UNWRITTEN) == text.starts_with(UNWRITTEN) || text == " ";
        let at_end = matches!(self.bits.last(), Some(Bit::Text { item, .. }) if goes_on(item));
        if !(at_end && self.last == Some(same)) {
            let fill: Paint = colour::paint(&look.colour);
            let item = TextItem {
                font: face.font.clone(),
                size: Abs::pt(face.size),
                fill,
                stroke: None,
                lang: face.lang,
                region: None,
                text: Default::default(),
                glyphs: Vec::new(),
            };
            self.bits.push(Bit::Text { x, y: -lift, item });
            self.last = Some(same);
        }
        let Some(Bit::Text { item, .. }) = self.bits.last_mut() else { return };
        let begin = item.text.len() as u16;
        item.text.push_str(text);
        let end = item.text.len() as u16;
        let count = glyphs.len();
        for (n, g) in glyphs.iter().enumerate() {
            let more = if n + 1 == count { width - natural } else { 0.0 };
            item.glyphs.push(g.glyph(more, lifted, face.size, begin..end));
        }
    }

    /// The lines under and through words, and the grounds behind them.
    fn lines_of(&mut self, ready: &Ready) {
        let mut add: Vec<Bit> = Vec::new();
        for p in ready.pieces.iter().filter(|p| p.look.underline || p.look.strike || p.look.behind.is_some()) {
            let here = |l: &&Placed| l.start >= p.range.start && l.end <= p.range.end;
            let (mut a, mut b) = (f64::INFINITY, f64::NEG_INFINITY);
            for l in self.places.iter().filter(here) {
                a = a.min(l.x);
                b = b.max(l.x + l.width);
            }
            if a >= b {
                continue;
            }
            let (size, y) = (p.look.size, -p.look.raise * p.look.size);
            let mut rule = |y: f64, height: f64, colour: &str, behind: bool| {
                // What goes on from the stretch before is one with it.
                if let Some(Bit::Rule { x, y: y0, width, height: h0, colour: c0, behind: b0 }) = add.last_mut()
                    && (*y0, *h0, &**c0, *b0) == (y, height, colour, behind)
                    && (*x + *width - a).abs() < 0.01
                {
                    *width = b - *x;
                    return;
                }
                add.push(Bit::Rule { x: a, y, width: b - a, height, colour: colour.to_owned(), behind });
            };
            if let Some(behind) = &p.look.behind {
                let (up, down) = letters::reach(&p.look);
                rule(y - up, up + down, behind, true);
            }
            if p.look.underline {
                rule(y + size * 0.11, size * 0.05, &p.look.colour, false);
            }
            if p.look.strike {
                rule(y - size * 0.27, size * 0.05, &p.look.colour, false);
            }
        }
        self.bits.extend(add);
    }

    /// The grey lines for words that are not written: one for all that follow each other, with the spaces between them.
    fn unwritten(&self) -> Vec<Bit> {
        let mut out: Vec<Bit> = Vec::new();
        let mut goes_on = false;
        for b in &self.bits {
            let Bit::Text { x, y, item } = b else {
                goes_on = false;
                continue;
            };
            if !item.text.starts_with(UNWRITTEN) {
                goes_on = goes_on && item.text.trim().is_empty();
                continue;
            }
            let upto = x + item.width().to_pt();
            match out.last_mut() {
                Some(Bit::Rule { x, width, .. }) if goes_on => *width = upto - *x,
                _ => {
                    let height = item.size.to_pt() * 0.5;
                    let colour = "#c8c8c8".to_owned();
                    out.push(Bit::Rule { x: *x, y: y - height, width: upto - x, height, colour, behind: false });
                }
            }
            goes_on = true;
        }
        out
    }

    /// Puts what stands on the line into a frame, its room beginning at `x` and its letters standing at `y`.
    pub fn onto(&self, frame: &mut Frame, x: f64, y: f64) {
        use typst::layout::FrameItem;
        use typst::visualize::Geometry;
        let at = |dx: f64, dy: f64| Point::new(Abs::pt(x + dx), Abs::pt(y + dy));
        let rule = |frame: &mut Frame, b: &Bit| {
            if let Bit::Rule { x, y, width, height, colour, .. } = b {
                let shape = Geometry::Rect(Size::new(Abs::pt(*width), Abs::pt(*height))).filled(colour::paint(colour));
                frame.push(at(*x, *y), FrameItem::Shape(shape, typst::syntax::Span::detached()));
            }
        };
        for b in self.bits.iter().filter(|b| matches!(b, Bit::Rule { behind: true, .. })) {
            rule(frame, b);
        }
        self.unwritten().iter().for_each(|b| rule(frame, b));
        for b in &self.bits {
            match b {
                Bit::Text { item, .. } if item.text.starts_with(UNWRITTEN) => {}
                Bit::Text { x, y, item } => frame.push(at(*x, *y), FrameItem::Text(item.clone())),
                Bit::Thing { x, y, frame: f } => frame.push_frame(at(*x, *y), f.clone()),
                Bit::Rule { behind: false, .. } => rule(frame, b),
                Bit::Rule { .. } => {}
            }
        }
    }
}

/// Whether something of what stands at a tab stands before the place that it leads to.
fn takes_before(tab: &Tab) -> bool {
    matches!(tab.align, Align::End | Align::Middle)
}

/// The places where the lines of a paragraph may end.
fn ends(ready: &Ready) -> Vec<End> {
    let text = &ready.text;
    let mut out: Vec<End> = Vec::new();
    // What waits for the pages stands on one line, whatever stands in its stead.
    let fields = || ready.fields.iter().map(|field| &field.range);
    let whole = |at: usize| ready.places.whole.iter().chain(fields()).any(|w| w.start < at && at < w.end);
    let takes_down = ready.look.tabs.iter().any(takes_before);
    let plain = |at: usize, next: usize| End {
        at,
        next,
        hyphen: false,
        must: false,
        full: false,
        extra: 0.0,
        width: 0.0,
        forced: 0.0,
    };
    for next in SEGMENTER.segment_str(text) {
        if next == 0 || next >= text.len() {
            continue;
        }
        let before = text[..next].chars().next_back();
        if before == Some('\n') {
            out.push(End { must: true, ..plain(next - 1, next) });
            continue;
        }
        if whole(next) {
            continue;
        }
        if before == Some('\u{ad}') {
            out.push(End { hyphen: true, ..plain(next - '\u{ad}'.len_utf8(), next) });
            continue;
        }
        let at = text[..next].trim_end_matches([' ', '\t', '\u{200b}']).len();
        // What ends at a place, or has its middle there, goes down to the next line with the tab that leads to it.
        let tab = if takes_down { text[at..next].rfind('\t') } else { None };
        if at > 0 {
            out.push(plain(at, tab.map_or(next, |tab| at + tab)));
        }
    }
    for (begin, word) in text.split_word_bound_indices() {
        // The sign of a note is no part of the word it stands after.
        let sign = ready.notes.iter().find(|n| begin < n.1 && n.1 < begin + word.len());
        let word = sign.map_or(word, |n| &word[..n.1 - begin]);
        if word.len() >= 4 && !whole(begin + 1) {
            divide(begin, (word, &text[begin + word.len()..]), ready.look_at(begin), &whole, &mut out);
        }
    }
    // Where it was said of some words how they are divided, that holds, whatever their language has.
    for (there, places) in &ready.places.divided {
        out.retain(|e| !e.hyphen || e.next <= there.start || there.end <= e.next);
        let within = places.iter().filter(|&&at| there.start < at && at < there.end && !whole(at));
        out.extend(within.map(|&at| End { hyphen: true, ..plain(at, at) }));
    }
    for &at in &ready.places.ends {
        // The line ends here, and is as wide as the others.
        let next = at + text[at..].len() - text[at..].trim_start_matches(' ').len();
        out.retain(|e| e.next != next && e.at != at);
        let before = text[..at].chars().next_back();
        let in_word = next == at && before.is_some_and(char::is_alphabetic);
        out.push(End {
            must: true,
            full: true,
            hyphen: in_word,
            ..plain(text[..at].trim_end_matches(' ').len(), next)
        });
    }
    out.sort_by_key(|e| (e.next, e.at));
    out.dedup_by_key(|e| e.next);
    let end = text.trim_end_matches([' ', '\n']).len();
    out.retain(|e| e.next < text.len() && (e.must || e.at < end));
    out.push(End { must: true, ..plain(end, text.len()) });
    out
}

/// The places where a word may be divided, by the rules of its language and the look's own, but for those that are within
/// something `whole`; with what stands after it.
fn divide(begin: usize, (word, then): (&str, &str), look: &Look, whole: &impl Fn(usize) -> bool, out: &mut Vec<End>) {
    if !look.hyphenate || !word.chars().all(is_in_a_word) {
        return;
    }
    let count = letters_in(word);
    if (count as u32) < look.hyphen_shortest || count as u32 > 200 {
        return;
    }
    if !look.hyphen_capitals && word.chars().next().is_some_and(char::is_uppercase) {
        return;
    }
    let Some(rules) = rules_of(look.language.as_deref()) else { return };
    for place in rules.places(word, then) {
        let (at, before) = (begin + place, letters_in(&word[..place]));
        let after = count - before;
        if before >= look.hyphen_before as usize && after >= look.hyphen_after as usize && !whole(at) {
            // Near the ends of a word it is worse.
            let extra = 15.0 * (4usize.saturating_sub(before) + 4usize.saturating_sub(after)) as f64;
            out.push(End { at, next: at, hyphen: true, must: false, full: false, extra, width: 0.0, forced: 0.0 });
        }
    }
}

/// Some words end with the end of a sentence: a full stop, a question or an exclamation mark, or an ellipsis, also those
/// of Chinese and Japanese and the question mark of Greek, which is written as a semicolon after a Greek letter; and
/// whatever closes a quotation or a bracket after it.
pub(super) fn ends_a_sentence(words: &str) -> bool {
    const CLOSERS: [char; 16] = ['"', '\'', '”', '’', '»', '›', '«', ')', ']', '}', '」', '』', '）', '】', '》', '〉'];
    let closed = words.trim_end().trim_end_matches(CLOSERS);
    let is_greek = |c: char| matches!(c, '\u{370}'..='\u{3FF}' | '\u{1F00}'..='\u{1FFF}');
    closed.ends_with(['.', '!', '?', '…', '‽', '。', '！', '？', '\u{37E}'])
        || closed.strip_suffix(';').is_some_and(|before| before.ends_with(is_greek))
}

/// What a measured text holds, in bytes, as `memory_tests.rs` counts it.
#[cfg(test)]
#[derive(Debug, Default, Clone, Copy)]
pub(crate) struct Held {
    pub glyphs: usize,
    pub clusters: usize,
    pub order: usize,
    pub sums: usize,
    pub ends: usize,
    /// The lines it was divided into, each time it was asked.
    pub lines: usize,
    /// Its text, with what is said of its pieces, counted once for each text that holds it.
    pub text: usize,
    pub rest: usize,
}

#[cfg(test)]
impl Held {
    pub fn add(&mut self, other: Held) {
        self.glyphs += other.glyphs;
        self.clusters += other.clusters;
        self.order += other.order;
        self.sums += other.sums;
        self.ends += other.ends;
        self.lines += other.lines;
        self.text += other.text;
        self.rest += other.rest;
    }

    pub fn all(&self) -> usize {
        self.glyphs + self.clusters + self.order + self.sums + self.ends + self.lines + self.text + self.rest
    }
}

#[cfg(test)]
impl Measured {
    pub(crate) fn held(&self) -> Held {
        use std::mem::size_of;
        let [glyphs, clusters, rest] = self.shaped.held();
        let known = self.known.lock().unwrap_or_else(|p| p.into_inner());
        let lines = known.capacity() * size_of::<(Wanted, Arc<Vec<Line>>)>()
            + known
                .iter()
                .map(|(wanted, lines)| {
                    wanted.rooms.capacity() * size_of::<Room>() + lines.capacity() * size_of::<Line>()
                })
                .sum::<usize>();
        let ready = &self.ready;
        Held {
            glyphs,
            clusters,
            order: self.order.capacity() * size_of::<u32>(),
            sums: self.sums.capacity() * size_of::<Sum>(),
            ends: self.ends.capacity() * size_of::<End>(),
            lines,
            text: ready.text.capacity() + ready.pieces.capacity() * size_of::<crate::read::ready::Piece>(),
            rest,
        }
    }
}
