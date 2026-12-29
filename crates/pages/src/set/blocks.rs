//! What is known of each thing of a document, whatever box it comes to
//! stand in: its letters measured, its sign, the large letters it begins
//! with, how much a line of it takes.
//!
//! Measuring the letters is most of the work, so a thing has a key that
//! tells it from every other that would be set otherwise, and one that was
//! there before a change is the same after it, with the lines it remembers.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};

use typst::layout::Frame;
use unicode_segmentation::UnicodeSegmentation;

use super::lines::{Bit, Kept, Line, Measured};
use super::table::Grid;
use crate::read::picture::Shown;
use crate::read::reading::{self, Above, Item, Text, What};
use crate::read::ready::{InFonts, NumberIn, Ready, THING, Thing};
use crate::read::settings::{Align, Begins, Look, Pad, key_of};
use crate::read::standing::{CaptionAt, OwnWidth, Standing};
use crate::read::{formula, letters};
use glaukopis_document::{BreakKind, Stand};

/// An image in a cell is made no narrower than this for the words in other columns.
const IMAGE: f64 = 24.0;

/// A thing of the row or a note, with what is known of it.
#[derive(Debug)]
pub struct Block {
    /// What tells it from every other that is set otherwise ([`Job::key`]);
    /// nought for what is said of a picture, which is told apart with that.
    pub key: u64,
    pub look: Arc<Look>,
    pub kind: Kind,
    /// How high the letters of its look reach over the line, and how deep under.
    pub reach: (f64, f64),
    /// The same for the whole of what a line takes, up to the next.
    pub band: (f64, f64),
    /// The room within its ground and border: at its top and foot, its start and end.
    pub pad: Pad,
    /// The paragraphs that go along with it (`read/kept.rs`), so many of them before it in the text and so many in all;
    /// and after those the ones of each of several that stand beside each other ([`Shot::kept`]).
    pub kept: Vec<Arc<Block>>,
    pub kept_before: usize,
    pub kept_about: usize,
}

#[derive(Debug)]
pub enum Kind {
    Text(Box<Paragraph>),
    Whole {
        frame: Frame,
        align: Align,
        /// Of a formula that the writer said may break, its parts; none else.
        parts: Vec<Thing>,
        /// Where what goes along with it stands, and how far from it.
        caption: (CaptionAt, f64),
        fonts: Option<Arc<InFonts>>,
    },
    Break(BreakKind),
    /// The pages of an element begin here.
    Opening(Begins),
    /// What is hung in the text: a picture or a table, or several such
    /// beside each other, and formulas among them.
    Hung {
        all: Vec<Shot>,
        stands: Arc<Standing>,
        /// What is in the cells of those that are tables, one after another.
        cells: Vec<Inner>,
    },
    /// Nothing that can be set yet.
    Nothing,
}

/// One of the things that are hung.
#[derive(Debug)]
pub struct Shot {
    pub what: Hanging,
    /// Of a formula that could not be read, how it was written.
    pub caption: Option<Arc<Block>>,
    /// Of one of several beside each other, the paragraphs that go along with it, by their numbers in [`Block::kept`]: from
    /// the first of them, over the place up to which they stand before it in the text, up to that after the last.
    pub kept: (usize, usize, usize),
    /// How much of the width of the text it is to take, where the writer said.
    pub wide: Option<f64>,
    /// How it stands by itself: what is said of a picture alone that stands beside others.
    pub stands: Option<Arc<Standing>>,
    /// How wide it was asked to be on the pages, where it stands beside others.
    pub own: Option<OwnWidth>,
}

#[derive(Debug)]
pub enum Hanging {
    /// None where the file is not there.
    Picture(Option<Shown>),
    Table(Box<Grid>),
    Formula {
        frame: Frame,
        fonts: Option<Arc<InFonts>>,
        /// Where its caption stands, and how far from it; and whether what stands beside it is before it.
        caption: (CaptionAt, f64),
        first: bool,
    },
    /// A formula that could not be read, as it was written.
    Words,
}

/// Something in a cell.
#[derive(Debug)]
pub struct Inner {
    pub block: Arc<Block>,
    /// It is the first in its cell, or comes after something that text begins anew after.
    pub first: bool,
    pub with: With,
}

/// How something in a cell stands to what is about it there.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum With {
    /// By itself.
    Alone,
    /// An image: so many paragraphs right before it go along with it, and so many right after it.
    Image(usize, usize),
    /// One of those.
    Kept,
}

impl Inner {
    /// It is an image of which no width is said, and so is as wide as its cell.
    pub fn fills_its_cell(&self) -> bool {
        matches!(&self.block.kind, Kind::Hung { stands, .. } if stands.width.is_none())
    }

    /// How narrow it can be, and how wide it would be with nothing broken in it; of an image that is as wide as its cell
    /// nothing more than the least.
    pub fn wants(&self) -> (f64, f64) {
        let Block { look, pad, kind, .. } = &*self.block;
        let sides = look.indent_start + look.indent_end + pad.start + pad.end;
        let (least, most) = match kind {
            Kind::Text(paragraph) => paragraph.text.wants(),
            // One that may break is as narrow as its widest part, set in where it is not the first.
            Kind::Whole { frame, parts, .. } => {
                let set_in = formula::SET_IN * look.size;
                let part = |(n, part): (usize, &Thing)| {
                    part.frame.width().to_pt() - part.room[0] - part.room[1] + if n > 0 { set_in } else { 0.0 }
                };
                let least = parts.iter().enumerate().map(part).reduce(f64::max);
                (least.unwrap_or(frame.width().to_pt()), frame.width().to_pt())
            }
            Kind::Hung { stands, .. } => {
                let pad = Pad::of(look);
                let own = stands.width.map_or(IMAGE, |width| width + stands.more.get("width").unwrap_or(&0.0));
                let own = own.max(0.0) + pad.start + pad.end;
                (own.min(IMAGE), own)
            }
            _ => (0.0, 0.0),
        };
        // What goes along with an image is no wider than that, as long as its words have room.
        let most = if self.with == With::Kept { least } else { most };
        // A hair more, or a line that just has room has none.
        (least + sides + 0.1, most + sides + look.indent_first.max(0.0) + 0.1)
    }
}

#[derive(Debug)]
pub struct Paragraph {
    pub text: Measured,
    pub sign: Option<Single>,
    pub initial: Option<Initial>,
    /// The numbers that stand on lines of their own over its lines.
    pub above: Vec<Above>,
}

impl Paragraph {
    /// How much room over a line the numbers have that stand there: those of one numbering are on one line.
    fn above(&self, line: &Line) -> f64 {
        let is_there = |of: &&Above| line.start <= of.at && (of.at < line.next || line.end_of_paragraph);
        let mut there: Vec<&Above> = self.above.iter().filter(is_there).collect();
        there.sort_by_key(|of| of.n);
        there.dedup_by_key(|of| of.n);
        there.iter().map(|of| of.height).sum()
    }
}

/// A few words on one line.
#[derive(Debug)]
pub struct Single {
    pub set: Measured,
    pub line: Line,
    pub width: f64,
}

/// The first letters of a paragraph, made so many lines high.
#[derive(Debug)]
pub struct Initial {
    pub letters: Single,
    /// Where the rest of the text begins.
    pub rest: usize,
    pub lines: usize,
    /// How far the letters are moved, so that what is seen of them begins at the side.
    pub shift: f64,
    /// What the lines beside them do not stand in: what is seen of them, and the room after that.
    pub width: f64,
    pub gap: f64,
}

/// What is to be measured.
#[derive(Debug, Clone, Copy)]
pub enum Job<'a> {
    /// A thing, with the paragraphs that go along with it, so many of them before it in the text.
    What(&'a What, &'a [Item], usize),
    Note(&'a Text),
}

impl<'a> Job<'a> {
    pub fn of(item: &'a Item) -> Job<'a> {
        Job::What(&item.what, &item.kept, item.kept_before)
    }

    /// A thing by itself.
    fn alone(what: &'a What) -> Job<'a> {
        Job::What(what, &[], 0)
    }
}

impl Job<'_> {
    /// What tells it from every other thing that would be set otherwise.
    /// Whatever comes to be set of a thing is to have its part in this.
    pub fn key(&self) -> u64 {
        let mut h = DefaultHasher::new();
        let text = |text: &Text, h: &mut DefaultHasher| {
            (0u8, text.ready.key, text.sign.as_ref().map(|s| s.key)).hash(h);
            for beside in &text.beside {
                (beside.at, beside.side, &beside.margin).hash(h);
            }
            // Which numbers there are is known when the pages are made; that there may be some has its place on them.
            text.numbered.hash(h);
            text.above.iter().for_each(|of| (of.at, of.n, of.height.to_bits()).hash(h));
            if let Some(broken) = &text.broken {
                (key_of(&broken.look), &broken.under, &broken.over, broken.after, broken.on).hash(h);
            }
        };
        let what = match self {
            Job::Note(of) => {
                text(of, &mut h);
                return h.finish();
            }
            Job::What(what, kept, before) => {
                if !kept.is_empty() {
                    (kept.len(), before).hash(&mut h);
                    for item in kept.iter() {
                        (Job::of(item).key(), &item.kind).hash(&mut h);
                    }
                }
                what
            }
        };
        match what {
            What::Text(of) => text(of, &mut h),
            What::Formula(f) => {
                (1u8, key_of(&f.look), f.formula.key).hash(&mut h);
                f.parts.iter().for_each(|part| part.key.hash(&mut h));
                std::mem::discriminant(&formula_stands(f.align, &f.look)).hash(&mut h);
                (f.caption.0 as u8, f.caption.1.to_bits()).hash(&mut h);
            }
            What::Break(kind) => (2u8, *kind == BreakKind::Page).hash(&mut h),
            What::Opening(begins) => (4u8, *begins as u8).hash(&mut h),
            What::Picture(of) => {
                (5u8, &of.file, &of.alt, of.seen.is_some(), key_of(&of.look), of.wide.map(f64::to_bits)).hash(&mut h);
                of.own.map(OwnWidth::key).hash(&mut h);
                serde_json::to_string(&*of.stands).unwrap_or_default().hash(&mut h);
            }
            What::Table(of) => {
                (7u8, key_of(&of.look), of.wide.map(f64::to_bits), of.ruled.told(), of.empty.to_bits()).hash(&mut h);
                of.own.map(OwnWidth::key).hash(&mut h);
                serde_json::to_string(&*of.stands).unwrap_or_default().hash(&mut h);
                for row in &of.rows {
                    row.len().hash(&mut h);
                    for cell in row {
                        (cell.columns, cell.rows, cell.head, cell.own.as_ref().map(|own| own.key)).hash(&mut h);
                        for (item, with) in in_cell(cell) {
                            (Job::alone(&item.what).key(), &item.kind, item.opens, item.paired, with).hash(&mut h);
                        }
                        u8::MAX.hash(&mut h);
                    }
                }
            }
            What::Row(of) => {
                6u8.hash(&mut h);
                of.iter().filter(|of| is_hung(&of.what)).for_each(|of| Job::of(of).key().hash(&mut h));
            }
            What::Empty => 3u8.hash(&mut h),
        }
        h.finish()
    }

    fn measure(&self, kept: &Kept) -> Block {
        match self {
            Job::Note(text) => Block::text(text, kept),
            Job::What(what, with, kept_before) => {
                let set = |item: &Item| Arc::new(Block::of(&item.what, kept));
                let row: &[Item] = if let What::Row(row) = what { row } else { &[] };
                let own = row.iter().filter(|one| is_hung(&one.what)).flat_map(|one| &one.kept);
                let mut block = Block::of(what, kept);
                block.kept = with.iter().chain(own).map(set).collect();
                (block.kept_before, block.kept_about) = (*kept_before, with.len());
                if let (Kind::Hung { all, .. }, false) = (&mut block.kind, row.is_empty()) {
                    let mut from = with.len();
                    for (shot, one) in all.iter_mut().zip(row.iter().filter(|one| is_hung(&one.what))) {
                        shot.kept = (from, from + one.kept_before, from + one.kept.len());
                        from += one.kept.len();
                    }
                }
                block
            }
        }
    }
}

/// What may stand beside others in a row.
pub(crate) fn is_hung(what: &What) -> bool {
    matches!(what, What::Picture(_) | What::Table(_) | What::Formula(_) | What::Text(_))
}

/// Of a thing in the row that is hung, all those that it is.
pub(super) fn hung_in(what: &What) -> Vec<&What> {
    match what {
        What::Picture(_) | What::Table(_) => vec![what],
        What::Row(row) => row.iter().map(|item| &item.what).filter(|what| is_hung(what)).collect(),
        _ => Vec::new(),
    }
}

/// What is set of all that may be read in a cell, one after another: paragraphs, formulas and images, and the paragraphs
/// that go along with an image where they stand in the text, each as a thing in the cell by itself.
pub(super) fn in_cell(cell: &reading::Cell) -> impl Iterator<Item = (&Item, With)> {
    cell.items.iter().filter(|item| matches!(item.what, What::Text(_) | What::Formula(_) | What::Picture(_))).flat_map(
        |item| {
            let (before, after) = item.kept.split_at(item.kept_before.min(item.kept.len()));
            let with = match item.what {
                What::Picture(_) => With::Image(before.len(), after.len()),
                _ => With::Alone,
            };
            before
                .iter()
                .map(|item| (item, With::Kept))
                .chain(std::iter::once((item, with)))
                .chain(after.iter().map(|item| (item, With::Kept)))
        },
    )
}

/// What is in the cells of a thing that is a table or has some, in the order of its rows.
pub(super) fn in_cells(what: &What) -> impl Iterator<Item = &Item> {
    let tables =
        hung_in(what).into_iter().filter_map(|what| if let What::Table(table) = what { Some(table) } else { None });
    tables.flat_map(|table| &table.rows).flatten().flat_map(in_cell).map(|(item, _)| item)
}

/// Measures all of these, on all processors, but those that are known. One
/// that is like another which is no longer there takes what it can from it.
pub fn measure<'a>(
    jobs: impl IntoIterator<Item = (u64, Job<'a>)>,
    known: &HashMap<u64, Arc<Block>>,
) -> HashMap<u64, Arc<Block>> {
    let mut out: HashMap<u64, Arc<Block>> = HashMap::new();
    let mut new: HashMap<u64, Job> = HashMap::new();
    for (key, job) in jobs {
        match known.get(&key) {
            Some(block) => _ = out.insert(key, block.clone()),
            None => _ = new.insert(key, job),
        }
    }
    if new.is_empty() {
        return out;
    }
    let new: Vec<(u64, Job)> = new.into_iter().collect();
    let gone = known.iter().filter(|(key, _)| !out.contains_key(key)).filter_map(|(_, block)| match &block.kind {
        Kind::Text(p) => Some(&p.text),
        _ => None,
    });
    let kept = Kept::of(gone);
    let next = AtomicUsize::new(0);
    let hands = std::thread::available_parallelism().map_or(1, usize::from).min(new.len().div_ceil(8)).max(1);
    let work = || {
        let mut done = Vec::new();
        loop {
            let n = next.fetch_add(1, Ordering::Relaxed);
            let Some((key, job)) = new.get(n) else { break done };
            done.push((*key, Arc::new(Block { key: *key, ..job.measure(&kept) })));
        }
    };
    std::thread::scope(|scope| {
        let others: Vec<_> = (1..hands).map(|_| scope.spawn(work)).collect();
        out.extend(work());
        for other in others {
            out.extend(other.join().unwrap_or_else(|panic| std::panic::resume_unwind(panic)));
        }
    });
    letters::let_go();
    out
}

impl Block {
    /// It stands on a ground of its paragraph; what is hung has its own with it.
    pub fn on_ground(&self) -> bool {
        (self.look.ground.is_some() || self.look.border.is_some()) && !matches!(self.kind, Kind::Hung { .. })
    }

    /// It stands in a box.
    pub fn is_set(&self) -> bool {
        matches!(self.kind, Kind::Text(_) | Kind::Whole { .. } | Kind::Hung { .. })
    }

    fn text(text: &Text, kept: &Kept) -> Block {
        let initial = Initial::of(&text.ready).filter(|_| text.sign.is_none());
        let sign = text.sign.clone().map(Single::of);
        let (measured, above) = (Measured::with(text.ready.clone(), kept), text.above.clone());
        let paragraph = Paragraph { text: measured, sign, initial, above };
        Block::with(text.ready.look.clone(), Kind::Text(Box::new(paragraph)))
    }

    fn of(what: &What, kept: &Kept) -> Block {
        match what {
            What::Text(text) => Block::text(text, kept),
            What::Formula(formula) => {
                let frame = formula.formula.frame.clone();
                let align = formula_stands(formula.align, &formula.look);
                let (parts, caption) = (formula.parts.clone(), formula.caption);
                let fonts = formula.formula.fonts.clone();
                Block::with(formula.look.clone(), Kind::Whole { frame, align, parts, caption, fonts })
            }
            What::Break(kind) => Block::with(Arc::default(), Kind::Break(*kind)),
            What::Opening(begins) => Block::with(Arc::default(), Kind::Opening(*begins)),
            What::Picture(_) | What::Table(_) | What::Row(_) if !hung_in(what).is_empty() => {
                Block::hung(&hung_in(what), kept)
            }
            _ => Block::with(Arc::default(), Kind::Nothing),
        }
    }

    /// Every text that is set in it: its own, the sign before it, what goes along with it, and those in its cells.
    pub fn texts<'a>(&'a self, each: &mut dyn FnMut(&'a Measured)) {
        self.kept.iter().for_each(|kept| kept.texts(each));
        match &self.kind {
            Kind::Text(paragraph) => {
                let Paragraph { text, sign, initial, .. } = &**paragraph;
                each(text);
                sign.iter().chain(initial.as_ref().map(|initial| &initial.letters)).for_each(|of| each(&of.set));
            }
            Kind::Hung { all, cells, stands: _ } => {
                all.iter().filter_map(|shot| shot.caption.as_ref()).for_each(|caption| caption.texts(each));
                cells.iter().for_each(|cell| cell.block.texts(each));
            }
            Kind::Whole { .. } | Kind::Break(_) | Kind::Opening(_) | Kind::Nothing => {}
        }
    }

    /// What each formula in it is set in, in its texts and on lines of their own.
    pub fn formulas<'a>(&'a self, each: &mut dyn FnMut(&'a InFonts)) {
        self.texts(&mut |text| text.ready.things.values().filter_map(|of| of.fonts.as_deref()).for_each(&mut *each));
        self.alone(each);
    }

    /// The same of those on lines of their own.
    fn alone<'a>(&'a self, each: &mut dyn FnMut(&'a InFonts)) {
        match &self.kind {
            Kind::Whole { fonts, .. } => fonts.iter().for_each(|of| each(of)),
            Kind::Hung { all, cells, stands: _ } => {
                let those = all.iter().filter_map(|shot| match &shot.what {
                    Hanging::Formula { fonts, .. } => fonts.as_deref(),
                    _ => None,
                });
                those.for_each(&mut *each);
                cells.iter().for_each(|cell| cell.block.alone(each));
            }
            _ => {}
        }
    }

    /// What is hung, with the look and the standing of the first that has one.
    fn hung(of: &[&What], kept: &Kept) -> Block {
        let mut cells: Vec<Inner> = Vec::new();
        let bare = |what: Hanging| Shot { what, caption: None, kept: (0, 0, 0), wide: None, stands: None, own: None };
        let shot = |what: &&What| match what {
            What::Picture(of) => {
                let stands = Some(of.stands.clone());
                Shot { wide: of.wide, stands, own: of.own, ..bare(Hanging::Picture(of.seen.clone())) }
            }
            What::Table(of) => {
                let from = cells.len();
                for cell in of.rows.iter().flatten() {
                    cells.extend(Inner::of_cell(cell, kept));
                }
                let grid = Grid::of(of, &cells, from);
                Shot { wide: of.wide, own: of.own, ..bare(Hanging::Table(Box::new(grid))) }
            }
            What::Formula(of) => {
                let (frame, fonts) = (of.formula.frame.clone(), of.formula.fonts.clone());
                bare(Hanging::Formula { frame, fonts, caption: of.caption, first: of.look.sign_first })
            }
            What::Text(of) => Shot { caption: Some(Arc::new(Block::text(of, kept))), ..bare(Hanging::Words) },
            _ => bare(Hanging::Words),
        };
        let all = of.iter().map(shot).collect();
        let stands = of.iter().find_map(|what| match what {
            What::Picture(of) => Some((of.look.clone(), of.stands.clone())),
            What::Table(of) => Some((of.look.clone(), of.stands.clone())),
            _ => None,
        });
        let usual =
            || of.iter().find_map(|what| if let What::Formula(of) = what { Some(of.look.clone()) } else { None });
        let (look, stands) = stands.unwrap_or_else(|| (usual().unwrap_or_default(), Arc::default()));
        // The room within its ground is its own.
        Block { pad: Pad::default(), ..Block::with(look, Kind::Hung { all, stands, cells }) }
    }

    fn with(look: Arc<Look>, kind: Kind) -> Block {
        let reach = letters::reach(&look);
        // The room between lines is half over the letters and half under.
        let up = reach.0 + (look.line_spacing - reach.0 - reach.1) / 2.0;
        let band = (up, look.line_spacing - up);
        let (kept, kept_before, kept_about) = (Vec::new(), 0, 0);
        Block { key: 0, kind, reach, band, pad: Pad::of(&look), look, kept, kept_before, kept_about }
    }

    /// How high over where it stands a line reaches that is the first of a box, where no room is to be over it.
    pub fn top(&self, line: Option<&Line>) -> f64 {
        match (&self.kind, line) {
            (Kind::Whole { frame, .. }, _) => frame.ascent().to_pt(),
            (Kind::Text(paragraph), Some(line)) => {
                paragraph.text.reach(line).0.max(self.reach.0) + paragraph.above(line)
            }
            _ => self.reach.0,
        }
    }

    /// How far over where a line stands the numbers begin that stand above it.
    pub fn under_numbers(&self, line: &Line) -> f64 {
        let Kind::Text(paragraph) = &self.kind else { return 0.0 };
        self.takes(Some(line)).0 - paragraph.above(line) - line.over(&paragraph.text.ready).unwrap_or(0.0).max(0.0)
    }

    /// What a line takes over where it stands and under that, and how deep its
    /// letters go; with the room over it that was asked for of that line alone.
    pub fn takes(&self, line: Option<&Line>) -> (f64, f64, f64) {
        match (&self.kind, line) {
            (Kind::Whole { frame, .. }, _) => {
                let (up, down) = (frame.ascent().to_pt(), frame.descent().to_pt());
                (up, down, down)
            }
            (Kind::Text(paragraph), Some(line)) => {
                // What is higher than the letters moves the lines apart.
                let (up, down) = paragraph.text.reach(line);
                let more = |by: f64| if by > 0.01 { by } else { 0.0 };
                let (over, under) = (more(up - self.reach.0), more(down - self.reach.1));
                // Where lines may stand closer than the letters are high, only what is higher than those moves them apart.
                let apart = |band: f64, reach: f64, over: f64| match self.look.closer && over <= 0.0 {
                    true => band,
                    false => band.max(reach + over.min(1.0)),
                };
                let more = line.over(&paragraph.text.ready).unwrap_or(0.0) + paragraph.above(line);
                let band = apart(self.band.0, up, over) + more;
                (band.max(0.0), apart(self.band.1, down, under), down)
            }
            _ => (self.band.0, self.band.1, self.reach.1),
        }
    }
}

/// How a formula stands between the sides.
fn formula_stands(said: Option<Stand>, look: &Look) -> Align {
    match said {
        Some(Stand::Left) => Align::Start,
        Some(Stand::Right) => Align::End,
        Some(Stand::Center) => Align::Middle,
        None => look.align,
    }
}

impl Inner {
    fn of_cell(cell: &reading::Cell, kept: &Kept) -> Vec<Inner> {
        let mut first = true;
        let of = in_cell(cell).map(|(item, with)| {
            // What goes along with an image stands apart from the text, which begins anew after it.
            let opens = item.opens || !matches!(item.what, What::Text(_)) || with == With::Kept;
            let here = std::mem::replace(&mut first, opens);
            Inner { block: Arc::new(Block::of(&item.what, kept)), first: here || with == With::Kept, with }
        });
        of.collect()
    }
}

impl Single {
    pub fn of(ready: impl Into<Arc<Ready>>) -> Single {
        let set = Measured::new(ready);
        let line = Line { end: set.ready.text.len(), next: set.ready.text.len(), last: true, ..Line::default() };
        let width = set.set(&line).width;
        Single { set, line, width }
    }
}

impl Initial {
    /// So much larger they are to be, where the lines beside them stand so far apart.
    pub fn scale_for(&self, look: &Look, apart: f64) -> f64 {
        let high = |apart: f64| (self.lines - 1) as f64 * apart + letters::capital(look);
        high(apart) / high(look.line_spacing)
    }

    /// How much of the width they take when they are so much larger, with the room after them.
    pub fn width_at(&self, scale: f64) -> f64 {
        self.width * scale + self.gap
    }

    fn of(ready: &Ready) -> Option<Initial> {
        let look = &ready.look;
        let lines = look.drop_lines as usize;
        if lines < 2 || look.drop_letters == 0 {
            return None;
        }
        // The number of a numbering is no letter of the text, and stands as small before them as it does before any word,
        // with the space that comes after it.
        let number_at = |at: usize| ready.numbers.iter().find(|number| number.range.contains(&at));
        let is_after_number = |at: usize| {
            let words = |number: &NumberIn| ready.text.get(number.range.end..at);
            ready.numbers.iter().filter_map(words).any(|words| words.chars().all(char::is_whitespace))
        };
        // So many letters, with the signs that open before them.
        let (mut end, mut letters) = (0, 0);
        for (at, letter) in ready.text.grapheme_indices(true) {
            let is_of_number = number_at(at).is_some() || (letters == 0 && is_after_number(at));
            if letter.chars().all(|c| (c.is_whitespace() && !is_of_number) || c == THING) {
                break;
            }
            // The number of a page is not known yet, and is put into a line.
            if ready.fields.iter().any(|field| field.range.contains(&at)) {
                break;
            }
            end = at + letter.len();
            letters += u32::from(number_at(at).is_none() && letter.chars().any(char::is_alphanumeric));
            if letters == look.drop_letters {
                break;
            }
        }
        if letters == 0 {
            return None;
        }
        let mut large =
            Look { hang: 0.0, raise: 0.0, underline: false, strike: false, behind: None, ..(**look).clone() };
        if !look.drop_font.family.is_empty() {
            large.font.clone_from(&look.drop_font);
        }
        if !look.drop_colour.is_empty() {
            large.colour.clone_from(&look.drop_colour);
        }
        large.size = 1.0;
        let high = (lines - 1) as f64 * look.line_spacing + letters::capital(look);
        large.size = high / letters::capital(&large);
        let large = Arc::new(large);
        let mut of = Ready::new(large.clone());
        let mut from = 0;
        while from < end {
            let number = number_at(from);
            let next = ready.numbers.iter().map(|number| number.range.start).filter(|&at| at > from);
            let to = number.map_or_else(|| next.min().unwrap_or(end), |number| number.range.end).min(end);
            let words = &ready.text[from..to];
            if number.is_some() {
                // As high as it is over the first of the lines, which stands so much over the foot of the letters.
                let look = ready.look_at(from);
                let raise = look.raise + (lines - 1) as f64 * ready.look.line_spacing / look.size;
                of.given(words, &Arc::new(Look { raise, ..(**look).clone() }), ready.source(from));
            } else {
                let letters = words.trim_start();
                let at = to - letters.len();
                of.words(&ready.text[from..at], ready.look_at(from), ready.source(from));
                of.words(letters, &large, ready.source(at));
            }
            from = to;
        }
        let letters = Single::of(of.done());
        let (mut from, mut to) = (f64::INFINITY, f64::NEG_INFINITY);
        for bit in letters.set.set(&letters.line).bits {
            if let Bit::Text { x, item, .. } = bit {
                let seen = item.bbox();
                from = from.min(x + seen.min.x.to_pt());
                to = to.max(x + seen.max.x.to_pt());
            }
        }
        if from >= to {
            (from, to) = (0.0, letters.width);
        }
        let after = ready.text[end..].trim_start_matches(' ');
        let apart = if after.len() < ready.text.len() - end { look.size * 0.25 } else { 0.0 };
        let rest = ready.text.len() - after.len();
        Some(Initial { letters, rest, lines, shift: -from, width: to - from, gap: look.drop_gap + apart })
    }
}
