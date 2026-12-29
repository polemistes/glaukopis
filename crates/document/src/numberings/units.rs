//! What the numberings that reach a text may number in it, in the order it is counted.

use std::collections::{HashMap, HashSet};
use std::ops::Range;

use super::written::{is_white, named_in};
use super::{HEADINGS, NumberSaid, Numbering, NumberingsTurned, Numbers, NumbersSaid, TABLES};
use crate::kinds::{OwnKind, facts, is_draft, renamed};
use crate::steps::Step;
use crate::{Block, Inline, Table};

/// Which of the three texts something is of.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash)]
pub enum Lane {
    /// The text itself.
    #[default]
    Text,
    /// The left or the right of two side by side.
    Left,
    Right,
}

impl Lane {
    /// The lane of the text that a way leads to.
    pub(super) fn of(steps: &[Step]) -> Lane {
        let side = steps.iter().rev().find_map(|step| if let Step::Side(side) = step { Some(*side) } else { None });
        side.map_or(Lane::Text, |side| if side == 0 { Lane::Left } else { Lane::Right })
    }
}

/// A numbering that reaches a text, by its number among those of the document.
pub type Reached = usize;

/// How a numbering stands at a place in one of the three texts: whether it is on, which stretch that is, by a number of
/// its own, and whether that stretch has had its number there, where the stretches themselves are numbered.
///
/// One of two texts side by side is a part of the text that it stands in: it begins as that stands there, and what is
/// started and stopped in it holds to its end and no further.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Stands {
    pub on: bool,
    pub stretch: u64,
    pub begun: bool,
    /// How many starts there have been, in any of the three: each gives a stretch its number. Kept of the text itself.
    pub starts: u64,
}

impl Stands {
    /// How a numbering stands where it has reached nothing yet, at the top of the element that it belongs to: started,
    /// but where it is on only from where the writer starts it. The numbers of places stand wherever they were put, but
    /// where they are stopped.
    pub fn first(of: &Numbering) -> Stands {
        Stands { on: of.numbers == Numbers::Places || !of.chosen, stretch: 0, begun: false, starts: 0 }
    }
}

/// Something in the text of an element that one of the numberings may give a number. Its places in the text are letters
/// of its paragraph, in units of UTF-16, where what is no text counts one.
#[derive(Debug, Clone, PartialEq)]
pub struct Unit {
    pub n: Reached,
    /// By which it is told, and what is said of it is changed.
    pub at: u32,
    /// Where what it numbers begins, and the last letter that is in it.
    pub from: u32,
    pub upto: u32,
    /// The letter it stands with: the first thing to read in it or after it in its line, or the end of that.
    pub with: u32,
    /// Up to where there is something to read before it in its line; where the line begins, where there is nothing.
    pub(super) before: u32,
    /// Of a line of the page, by which the pages tell that from the other lines of its paragraph; nothing of anything else.
    pub line: Option<u32>,
    pub said: NumberSaid,
    /// Whether the numbering is on at the paragraph and counts it: a kind that is not ticked is not counted.
    pub holds: bool,
    /// Whether there is nothing in it to read.
    pub blank: bool,
    pub lane: Lane,
    /// Which stretch it is of ([`Stands::stretch`]); of one that the numbering is not on for, the last before it.
    pub(super) run: u64,
}

/// A paragraph of a text, or the name over it.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Stood {
    /// The way to it in its element. They come in the order of these.
    pub steps: Vec<Step>,
    pub lane: Lane,
    /// Its own among the units of the text.
    pub units: Range<usize>,
    /// Of each numbering of the stretches themselves: the stretch that it is of, where that has its number, at this
    /// paragraph or before it.
    pub(super) passages: Vec<(Reached, u64)>,
    /// The numberings of the lines of the page: whether each is on and counts them in it, and which stretch it is of.
    pub(super) lines: Vec<(Reached, bool, u64)>,
    /// What is said of those lines, each by the place that comes to stand in one.
    pub(super) said: Vec<SaidOfLine>,
}

/// What is said by hand of the line of the page that a place in the text comes to stand in.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct SaidOfLine {
    pub(super) n: Reached,
    pub(super) at: u32,
    pub(super) with: u32,
    pub(super) said: NumberSaid,
}

/// All that may have a number in one text.
#[derive(Debug, Clone, Default)]
pub struct Units {
    pub paragraphs: Vec<Stood>,
    pub units: Vec<Unit>,
}

/// A line of a paragraph as the writer broke it: where it begins, what is said of it, whether there is nothing in it to
/// read, or else where that begins, and where the line ends.
struct LineIn<'a> {
    at: u32,
    said: Option<&'a NumbersSaid>,
    reads: Option<u32>,
    to: u32,
    places: Vec<PlaceIn<'a>>,
}

/// A place in a line. All those before something to read stand where the line begins.
struct PlaceIn<'a> {
    at: u32,
    numbering: &'a str,
    said: &'a NumberSaid,
    is_first: bool,
    /// Those with nothing to read between them are of one group.
    group: u32,
    before: u32,
    with: Option<u32>,
}

fn long(words: &str) -> u32 {
    words.chars().map(|c| c.len_utf16() as u32).sum()
}

/// From where in some words up to where there is something to read.
fn read_in(words: &str) -> Option<(u32, u32)> {
    let from = words.find(|c| !is_white(c))?;
    let to = words.trim_end_matches(is_white).len();
    Some((long(&words[..from]), long(&words[..to])))
}

fn lines_in(content: &[Inline]) -> Vec<LineIn<'_>> {
    let begin = |at| LineIn { at, said: None, reads: None, to: at, places: Vec::new() };
    let mut out = Vec::new();
    let (mut at, mut group) = (0, 0);
    let mut line = begin(0);
    // Up to where there is something to read in the line.
    let mut before = 0;
    for inline in content {
        let (goes, read) = match inline {
            Inline::Break => {
                line.to = at;
                at += 1;
                group += 1;
                before = at;
                out.push(std::mem::replace(&mut line, begin(at)));
                continue;
            }
            Inline::LineMark { numbers, .. } => {
                if at == line.at && !numbers.is_empty() {
                    line.said = Some(numbers);
                }
                (1, None)
            }
            Inline::Place { numbering, said, .. } => {
                let is_first = line.reads.is_none();
                line.places.push(PlaceIn { at, numbering, said, is_first, group, before, with: None });
                (1, None)
            }
            Inline::Text { text, .. } => (long(text), read_in(text)),
            _ => (1, Some((0, 1))),
        };
        if let Some((from, to)) = read {
            line.reads.get_or_insert(at + from);
            for place in line.places.iter_mut().rev().take_while(|place| place.with.is_none()) {
                place.with = Some(at + from);
            }
            before = at + to;
            group += 1;
        }
        at += goes;
    }
    line.to = at;
    out.push(line);
    out
}

/// A paragraph as a text has it, as far as it matters here.
#[derive(Clone, Copy)]
struct Para<'a> {
    kind: &'a str,
    numberings: &'a NumberingsTurned,
    content: &'a [Inline],
}

/// Whether a numbering counts the paragraphs of a kind. No kind says that of itself: every kind is ticked where the
/// numbering says nothing of it, or of what it is based on, but a caption, which belongs to what it stands at. What is
/// not printed is never counted.
pub(super) fn counts_kind(of: &Numbering, kind: &str, own: &[OwnKind]) -> bool {
    let facts = facts(kind, own);
    if facts.unprinted {
        return false;
    }
    let mut seen = HashSet::new();
    let mut at = Some(renamed(kind));
    while let Some(kind) = at.filter(|at| seen.insert(*at)) {
        if let Some(said) = of.kinds.get(kind) {
            return *said;
        }
        let based = own.iter().find(|one| one.id == kind).map(|one| one.based_on.trim());
        at = based.filter(|based| !based.is_empty()).map(renamed);
    }
    !facts.is_caption()
}

struct Finder<'a> {
    numberings: &'a [Numbering],
    /// Those that reach the text, in their order.
    here: &'a [Reached],
    own: &'a [OwnKind],
    /// In which order each is counted where they stand at one place.
    rank: HashMap<Reached, usize>,
    /// How each numbering of the document stands, where the text has been gone through so far.
    stands: &'a mut [[Stands; 3]],
    out: Units,
}

/// What the numberings that reach a text may number in it. `heading` where the name of the element is printed. `stands`
/// is how each numbering of the document stood before the text, and is how it stands after it once this is done.
pub fn units_of(
    blocks: &[Block],
    heading: bool,
    numberings: &[Numbering],
    here: &[Reached],
    own: &[OwnKind],
    stands: &mut [[Stands; 3]],
) -> Units {
    if here.is_empty() {
        return Units::default();
    }
    // The lines of the page are not among what is counted here.
    let counted: Vec<Reached> = here.iter().copied().filter(|n| numberings[*n].numbers != Numbers::PageLines).collect();
    let rank = rank_of(numberings, &counted);
    let mut finder = Finder { numberings, here, own, rank, stands, out: Units::default() };
    if heading {
        finder.name();
    }
    finder.texts(blocks, &[], Lane::Text);
    finder.out
}

impl<'a> Finder<'a> {
    fn of(&self, n: Reached) -> &'a Numbering {
        &self.numberings[n]
    }

    /// Units that stand at one place are counted in the order of what leans on what.
    fn put(&mut self, mut units: Vec<Unit>) {
        units.sort_by_key(|unit| self.rank[&unit.n]);
        self.out.units.extend(units);
    }

    fn name(&mut self) {
        let mut stood = Stood { steps: vec![Step::Name], ..Default::default() };
        let mut units = Vec::new();
        for &n in self.here {
            let of = self.of(n);
            if !of.ticks(HEADINGS) {
                continue;
            }
            let Stands { on, stretch, .. } = self.stands[n][Lane::Text as usize];
            match of.numbers {
                Numbers::Places | Numbers::Passages => {}
                Numbers::PageLines => stood.lines.push((n, on, stretch)),
                Numbers::Paragraphs | Numbers::Lines => units.push(Unit {
                    n,
                    at: 0,
                    from: 0,
                    upto: u32::MAX,
                    with: 0,
                    before: 0,
                    line: None,
                    said: NumberSaid::default(),
                    holds: on,
                    blank: false,
                    lane: Lane::Text,
                    run: stretch,
                }),
            }
        }
        self.put(units);
        stood.units = 0..self.out.units.len();
        self.out.paragraphs.push(stood);
    }

    /// Whether a numbering counts a paragraph where it is on: a kind that is not ticked is not counted, nor is what
    /// stands in a table where that is not. Of places no kind is asked: they stand wherever they were put.
    fn counts(&self, of: &Numbering, para: Para, in_table: bool) -> bool {
        of.numbers == Numbers::Places || ((!in_table || of.ticks(TABLES)) && counts_kind(of, para.kind, self.own))
    }

    /// Has a numbering be of another stretch in one of the three texts: none of its units there is of that yet.
    fn go_over(&mut self, n: Reached, lane: Lane, stretch: u64) {
        let at = &mut self.stands[n][lane as usize];
        (at.stretch, at.begun) = (stretch, false);
    }

    /// What is said at a paragraph of where the numberings are started and stopped: from it on, or after it.
    fn turned(&mut self, para: Para, lane: Lane, is_after: bool) {
        if para.numberings.is_empty() {
            return;
        }
        for &n in self.here {
            let Some(said) = para.numberings.get(&self.of(n).id) else { continue };
            let Some(on) = (if is_after { said.after } else { said.from }) else { continue };
            self.stands[n][lane as usize].on = on;
            // A start where it is on already begins another stretch.
            if on {
                self.stands[n][Lane::Text as usize].starts += 1;
                let stretch = self.stands[n][Lane::Text as usize].starts;
                self.go_over(n, lane, stretch);
            }
        }
    }

    /// One of two texts side by side begins: each numbering stands in it as in the text where the two are.
    fn enter(&mut self, lane: Lane) {
        for &n in self.here {
            let Stands { on, stretch, .. } = self.stands[n][Lane::Text as usize];
            self.stands[n][lane as usize].on = on;
            if self.stands[n][lane as usize].stretch != stretch {
                self.go_over(n, lane, stretch);
            }
        }
    }

    /// A paragraph of a text. A draft note is nowhere: nothing in it is counted, and it is of no stretch; but what is
    /// said at it of a start or a stop holds.
    fn paragraph(&mut self, para: Para, steps: Vec<Step>, lane: Lane, in_table: bool) {
        self.turned(para, lane, false);
        if !is_draft(para.kind, self.own) {
            self.counted(para, steps, lane, in_table);
        }
        self.turned(para, lane, true);
    }

    fn counted(&mut self, para: Para, steps: Vec<Step>, lane: Lane, in_table: bool) {
        let lines = lines_in(para.content);
        let is_blank = lines.iter().all(|line| line.reads.is_none());
        let mut stood = Stood { steps, lane, ..Default::default() };
        let mut in_run: HashMap<Reached, (u64, bool)> = HashMap::new();
        let first = &lines[0];
        let said = |line: &LineIn, of: &Numbering| line.said.and_then(|said| said.get(&of.id)).cloned();
        let unit = |n, holds, run, line: &LineIn, blank, said: Option<NumberSaid>| Unit {
            n,
            at: line.at,
            from: line.at,
            upto: line.to,
            with: line.reads.unwrap_or(line.to),
            before: line.at,
            line: None,
            said: said.unwrap_or_default(),
            holds,
            blank,
            lane,
            run,
        };
        let mut at_start = Vec::new();
        for &n in self.here {
            let of = self.of(n);
            let Stands { on, stretch, begun, .. } = self.stands[n][lane as usize];
            let is = on && self.counts(of, para, in_table);
            in_run.insert(n, (stretch, is));
            match of.numbers {
                Numbers::Passages => {
                    if on && begun {
                        // It is of the stretch that has its number: in this text, or in one before.
                        stood.passages.push((n, stretch));
                        continue;
                    }
                    let by_hand = said(first, of);
                    if (!is && by_hand.is_none()) || (is_blank && !of.empty) {
                        continue;
                    }
                    // What is counted by hand where the numbering is not on is one by itself.
                    if on {
                        self.stands[n][lane as usize].begun = true;
                        stood.passages.push((n, stretch));
                    }
                    at_start.push(Unit { upto: u32::MAX, ..unit(n, is, stretch, first, false, by_hand) });
                }
                Numbers::Paragraphs => {
                    at_start.push(Unit { upto: u32::MAX, ..unit(n, is, stretch, first, is_blank, said(first, of)) });
                }
                Numbers::PageLines => stood.lines.push((n, is, stretch)),
                Numbers::Lines | Numbers::Places => {}
            }
        }
        let begins = self.out.units.len();
        for line in &lines {
            let mut units = std::mem::take(&mut at_start);
            for &n in self.here {
                let of = self.of(n);
                if of.numbers == Numbers::Lines {
                    let (run, holds) = in_run[&n];
                    units.push(unit(n, holds, run, line, line.reads.is_none(), said(line, of)));
                }
            }
            let mut group = None;
            for place in &line.places {
                let is_of = |numbers| {
                    self.here.iter().copied().find(|&n| {
                        let of = self.of(n);
                        of.id == place.numbering && of.numbers == numbers
                    })
                };
                let with = place.with.unwrap_or(line.to);
                if let Some(n) = is_of(Numbers::PageLines) {
                    stood.said.push(SaidOfLine { n, at: place.at, with, said: place.said.clone() });
                }
                let Some(n) = is_of(Numbers::Places) else { continue };
                if !place.is_first && group != Some(place.group) {
                    self.put(std::mem::take(&mut units));
                }
                group = Some(place.group);
                let (run, holds) = in_run[&n];
                units.push(Unit {
                    n,
                    at: place.at,
                    from: place.at,
                    upto: place.at,
                    with,
                    before: place.before,
                    line: None,
                    said: place.said.clone(),
                    holds,
                    blank: false,
                    lane,
                    run,
                });
            }
            self.put(units);
        }
        stood.units = begins..self.out.units.len();
        self.out.paragraphs.push(stood);
    }

    /// The paragraphs of a text in the order they are counted: those of the text, of two texts side by side, of the
    /// cells of tables, and what stands beside each other.
    fn texts(&mut self, list: &[Block], steps: &[Step], lane: Lane) {
        for (nth, block) in list.iter().enumerate() {
            let at = to(steps, Step::Block(nth as u32));
            match block {
                Block::Paragraph { .. } => {
                    if let Some(para) = para_of(block) {
                        self.paragraph(para, at, lane, false);
                    }
                }
                Block::Parallel { left, right } => {
                    self.enter(Lane::Left);
                    self.texts(left, &to(&at, Step::Side(0)), Lane::Left);
                    self.enter(Lane::Right);
                    self.texts(right, &to(&at, Step::Side(1)), Lane::Right);
                }
                Block::Table(table) => self.cells(table, &at, lane),
                Block::Row { items } => {
                    for (nth, item) in items.iter().enumerate() {
                        let at = to(&at, Step::Of(nth as u32));
                        if let Block::Table(table) = item {
                            self.cells(table, &at, lane);
                        } else if let Some(para) = para_of(item) {
                            self.paragraph(para, at, lane, false);
                        }
                    }
                }
                Block::Break { .. } | Block::Equation { .. } | Block::Figure { .. } => {}
            }
        }
    }

    fn cells(&mut self, table: &Table, at: &[Step], lane: Lane) {
        for (row, cells) in table.rows.iter().enumerate() {
            for (nth, cell) in cells.iter().enumerate() {
                let at = to(at, Step::Cell(row as u32, nth as u32));
                for (nth, block) in cell.content.iter().enumerate() {
                    if let Some(para) = para_of(block) {
                        self.paragraph(para, to(&at, Step::Block(nth as u32)), lane, true);
                    }
                }
            }
        }
    }
}

fn to(steps: &[Step], step: Step) -> Vec<Step> {
    steps.iter().copied().chain([step]).collect()
}

fn para_of(block: &Block) -> Option<Para<'_>> {
    let Block::Paragraph { name, numberings, content, .. } = block else { return None };
    Some(Para { kind: name, numberings, content })
}

/// The order in which numberings are counted at one place: each after those that it leans on, and else as they stand.
pub(super) fn rank_of(numberings: &[Numbering], here: &[Reached]) -> HashMap<Reached, usize> {
    fn visit(
        n: Reached,
        numberings: &[Numbering],
        here: &[Reached],
        going: &mut HashSet<Reached>,
        out: &mut HashMap<Reached, usize>,
    ) {
        if out.contains_key(&n) || !going.insert(n) {
            return;
        }
        let of = &numberings[n];
        let mut leans_on = named_in(of.text.as_deref());
        leans_on.extend(named_in(of.refers.as_deref()));
        leans_on.extend(of.again_at());
        for &other in here {
            if leans_on.contains(&numberings[other].id.as_str()) {
                visit(other, numberings, here, going, out);
            }
        }
        out.insert(n, out.len());
    }
    let (mut going, mut out) = (HashSet::new(), HashMap::new());
    for &n in here {
        visit(n, numberings, here, &mut going, &mut out);
    }
    out
}
