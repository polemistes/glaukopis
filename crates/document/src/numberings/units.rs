//! What the numberings that reach a text may number in it, in the order it is counted.

use std::collections::{HashMap, HashSet};
use std::ops::Range;

use super::written::{is_white, named_in};
use super::{HEADINGS, NumberSaid, Numbering, NumberingsHeld, Numbers, NumbersSaid, TABLES};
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
    /// Whether the numbering holds for the paragraph and counts it: a kind that is not ticked is not counted.
    pub holds: bool,
    /// Whether there is nothing in it to read.
    pub blank: bool,
    pub lane: Lane,
    /// Which passage it is of, by its number in the text.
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
    /// What each numbering of passages has it as part of, by the number of that.
    pub(super) passages: Vec<(Reached, u64)>,
    /// The numberings of the lines of the page: whether each counts them in it, and which passage it is of there.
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
    numberings: &'a NumberingsHeld,
    new: bool,
    content: &'a [Inline],
}

/// Whether a numbering holds where a paragraph stands: as was said of the paragraph, or else everywhere, but of one that
/// holds only where it is turned on. Which of the paragraphs there it counts, their kinds say. The numbers of places stand
/// wherever they were put, but where they are turned off.
fn is_on(of: &Numbering, para: Para) -> bool {
    para.numberings.get(&of.id).copied().unwrap_or(!of.chosen || of.numbers == Numbers::Places)
}

/// Whether a numbering counts the paragraphs of a kind, by its ticks, or else as the kind itself says.
pub(super) fn counts_kind(of: &Numbering, kind: &str, own: &[OwnKind]) -> bool {
    let mut seen = HashSet::new();
    let mut at = Some(renamed(kind));
    while let Some(kind) = at.filter(|at| seen.insert(*at)) {
        if let Some(said) = of.kinds.get(kind) {
            return *said;
        }
        let based = own.iter().find(|one| one.id == kind).map(|one| one.based_on.trim());
        at = based.filter(|based| !based.is_empty()).map(renamed);
    }
    // All text that stands together is no passage of its own, as a poem is: where it is to be one, that is said.
    let is_plain = of.numbers == Numbers::Passages && renamed(kind) == "text";
    !is_plain && facts(kind, own).counted
}

/// The kinds that stand among others and part no passage.
fn is_among(kind: &str, own: &[OwnKind]) -> bool {
    matches!(facts(kind, own).base, "speaker" | "direction")
}

struct Finder<'a> {
    numberings: &'a [Numbering],
    /// Those that reach the text, in their order.
    here: &'a [Reached],
    own: &'a [OwnKind],
    /// In which order each is counted where they stand at one place.
    rank: HashMap<Reached, usize>,
    /// The number of the first passage of those paragraphs that stand together.
    run: u64,
    out: Units,
}

/// What the numberings that reach a text may number in it. `heading` where the name of the element is printed.
pub fn units_of(blocks: &[Block], heading: bool, numberings: &[Numbering], here: &[Reached], own: &[OwnKind]) -> Units {
    if here.is_empty() {
        return Units::default();
    }
    // The lines of the page are not among what is counted here.
    let counted: Vec<Reached> = here.iter().copied().filter(|n| numberings[*n].numbers != Numbers::PageLines).collect();
    let rank = rank_of(numberings, &counted);
    let mut finder = Finder { numberings, here, own, rank, run: 0, out: Units::default() };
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
            match of.numbers {
                Numbers::Places | Numbers::Passages => {}
                Numbers::PageLines => stood.lines.push((n, !of.chosen, self.run)),
                Numbers::Paragraphs | Numbers::Lines => units.push(Unit {
                    n,
                    at: 0,
                    from: 0,
                    upto: u32::MAX,
                    with: 0,
                    before: 0,
                    line: None,
                    said: NumberSaid::default(),
                    holds: !of.chosen,
                    blank: false,
                    lane: Lane::Text,
                    run: self.run,
                }),
            }
        }
        self.run += 1;
        self.put(units);
        stood.units = 0..self.out.units.len();
        self.out.paragraphs.push(stood);
    }

    fn holds(&self, of: &Numbering, para: Para, in_table: bool) -> bool {
        is_on(of, para) && (!in_table || of.ticks(TABLES)) && counts_kind(of, para.kind, self.own)
    }

    /// The paragraphs that stand in one text, one after another; what is no paragraph parts them, and a draft note is not
    /// there.
    fn paragraphs(&mut self, mut list: Vec<(Option<Para>, Vec<Step>)>, lane: Lane, in_table: bool) {
        list.retain(|(para, _)| para.is_none_or(|para| !is_draft(para.kind, self.own)));
        let runs = runs_of(list.iter().map(|(para, _)| *para), self.own);
        let count = list.len() as u64;
        // Of each numbering that a run of plain text is parted by, whether it was on for the paragraph before.
        let mut held: HashMap<Reached, (u64, bool, u64)> = HashMap::new();
        // The numberings of passages, by the passage that they have been given a unit for.
        let mut begun: HashMap<Reached, u64> = HashMap::new();
        for (nth, (para, steps)) in list.into_iter().enumerate() {
            let Some(para) = para else { continue };
            let lines = lines_in(para.content);
            let is_blank = lines.iter().all(|line| line.reads.is_none());
            let passage = self.run + runs[nth] * count;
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
                let is = self.holds(of, para, in_table);
                // Plain text is a passage where the numbering is on, and not all of the text that stands together.
                let mut part = passage;
                if renamed(para.kind) == "text" {
                    let on = is_on(of, para);
                    let last = held.get(&n).filter(|(run, held, _)| (*run, *held) == (passage, on));
                    part = last.map_or(passage + nth as u64, |(_, _, part)| *part);
                    held.insert(n, (passage, on, part));
                }
                in_run.insert(n, (part, is));
                match of.numbers {
                    Numbers::Passages => {
                        stood.passages.push((n, part));
                        let by_hand = said(first, of);
                        if begun.get(&n) == Some(&part) || (!is && by_hand.is_none()) || (is_blank && !of.empty) {
                            continue;
                        }
                        begun.insert(n, part);
                        at_start.push(Unit { upto: u32::MAX, ..unit(n, is, part, first, false, by_hand) });
                    }
                    Numbers::Paragraphs => {
                        at_start.push(Unit { upto: u32::MAX, ..unit(n, is, part, first, is_blank, said(first, of)) });
                    }
                    Numbers::PageLines => stood.lines.push((n, is, part)),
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
                    units.push(Unit {
                        n,
                        at: place.at,
                        from: place.at,
                        upto: place.at,
                        with,
                        before: place.before,
                        line: None,
                        said: place.said.clone(),
                        holds: is_on(self.of(n), para),
                        blank: false,
                        lane,
                        run: in_run[&n].0,
                    });
                }
                self.put(units);
            }
            stood.units = begins..self.out.units.len();
            self.out.paragraphs.push(stood);
        }
        self.run += (count + 1) * (count + 1);
    }

    fn texts(&mut self, list: &[Block], steps: &[Step], lane: Lane) {
        let mut together = Vec::new();
        for (nth, block) in list.iter().enumerate() {
            let at = to(steps, Step::Block(nth as u32));
            if let Some(para) = para_of(block) {
                together.push((Some(para), at));
                continue;
            }
            self.settle(&mut together, lane);
            match block {
                Block::Parallel { left, right } => {
                    self.texts(left, &to(&at, Step::Side(0)), Lane::Left);
                    self.texts(right, &to(&at, Step::Side(1)), Lane::Right);
                }
                Block::Table(table) => self.cells(table, &at, lane),
                Block::Row { items } => {
                    for (nth, item) in items.iter().enumerate() {
                        let at = to(&at, Step::Of(nth as u32));
                        if let Block::Table(table) = item {
                            self.cells(table, &at, lane);
                        } else if let Some(para) = para_of(item) {
                            self.paragraphs(vec![(Some(para), at)], lane, false);
                        }
                    }
                }
                Block::Paragraph { .. } | Block::Break { .. } | Block::Equation { .. } | Block::Figure { .. } => {}
            }
        }
        self.settle(&mut together, lane);
    }

    fn settle<'b>(&mut self, together: &mut Vec<(Option<Para<'b>>, Vec<Step>)>, lane: Lane) {
        if !together.is_empty() {
            self.paragraphs(std::mem::take(together), lane, false);
        }
    }

    fn cells(&mut self, table: &Table, at: &[Step], lane: Lane) {
        for (row, cells) in table.rows.iter().enumerate() {
            for (nth, cell) in cells.iter().enumerate() {
                let at = to(at, Step::Cell(row as u32, nth as u32));
                let of = |(nth, block)| (para_of(block), to(&at, Step::Block(nth as u32)));
                let list: Vec<_> = cell.content.iter().enumerate().map(of).collect();
                if list.iter().any(|(para, _)| para.is_some()) {
                    self.paragraphs(list, lane, true);
                }
            }
        }
    }
}

fn to(steps: &[Step], step: Step) -> Vec<Step> {
    steps.iter().copied().chain([step]).collect()
}

fn para_of(block: &Block) -> Option<Para<'_>> {
    let Block::Paragraph { name, numberings, new, content, .. } = block else { return None };
    Some(Para { kind: name, numberings, new: *new, content })
}

/// How far one has come in finding which passage each paragraph is of.
struct Runs<'a> {
    out: Vec<u64>,
    /// How many passages there have been.
    count: u64,
    /// The one that is going on, where there is one: its kind, or nothing where it is of speakers and directions alone.
    current: Option<Option<&'a str>>,
    /// Those that wait for what comes after them.
    waiting: Vec<usize>,
}

impl<'a> Runs<'a> {
    fn begin(&mut self, kind: Option<&'a str>) {
        self.current = Some(kind);
        self.count += 1;
    }

    fn take_waiting(&mut self) {
        for waits in std::mem::take(&mut self.waiting) {
            self.out[waits] = self.count - 1;
        }
    }

    /// Has those that wait be of the passage before them, or of one of their own.
    fn settle(&mut self) {
        if self.waiting.is_empty() {
            return;
        }
        if self.current.flatten().is_none() {
            self.begin(None);
        }
        self.take_waiting();
    }
}

/// Which passage each of some paragraphs that stand together is of, from nought: those of one kind, with the speakers and
/// the directions among them, as the bracket beside them has it in the window (`runsIn` in `editor/base/shape.ts`).
fn runs_of<'a>(list: impl ExactSizeIterator<Item = Option<Para<'a>>>, own: &[OwnKind]) -> Vec<u64> {
    let mut runs = Runs { out: vec![0; list.len()], count: 0, current: None, waiting: Vec::new() };
    let mut is_parted = false;
    for (nth, para) in list.enumerate() {
        let Some(para) = para else {
            runs.settle();
            runs.current = None;
            is_parted = false;
            continue;
        };
        let kind = renamed(para.kind);
        if is_among(kind, own) {
            if para.new && !is_parted {
                runs.settle();
                is_parted = true;
            }
            runs.waiting.push(nth);
            continue;
        }
        if runs.current.flatten() != Some(kind) || para.new || is_parted {
            if kind == "text" {
                runs.settle();
            }
            runs.begin(Some(kind));
        }
        is_parted = false;
        runs.waiting.push(nth);
        runs.take_waiting();
    }
    runs.settle();
    runs.out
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
