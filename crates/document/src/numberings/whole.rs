//! A document counted once, and what is asked of it after that.

use std::collections::{HashMap, HashSet};
use std::ops::Range;

use super::count::{Counter, Number};
use super::units::{Lane, Reached, SaidOfLine, Stands, Stood, Unit, Units, counts_kind, rank_of, units_of};
use super::written::patterned;
use super::{NOTES, Numbering, NumberingHanded, Numbers, NumbersAgain};
use crate::kinds::{OwnKind, ordinary_kind};
use crate::parts::{Place, place_of};
use crate::steps::Step;
use crate::{Block, Document, Inline, Placed, Section, plain};

/// The text of one element as it is counted.
#[derive(Debug, Clone, Copy, Default)]
pub struct TextIn<'a> {
    pub element: Option<&'a str>,
    pub blocks: &'a [Block],
    /// Its name is printed over it.
    pub heading: bool,
    /// The keys of the numberings of its elements that hold in it, the outermost first.
    pub numbered: &'a [String],
    /// The ids of those of the document type that do not.
    pub numbers_off: &'a [String],
    /// Only a box shows it: it is of a text of its own, which nothing from over it reaches; and it is the first of that.
    pub apart: bool,
    pub begins: bool,
    /// The kinds that it is read by, where they are not those of the document.
    pub kinds: Option<&'a [OwnKind]>,
}

/// The texts of a document in the order they are counted, which is that of the tree; what only boxes show comes last, and
/// a cover is on no page. `is_printed` says of an element with a name whether that is printed.
pub fn texts_of<'a>(doc: &'a Document, is_printed: &dyn Fn(Option<&str>) -> bool) -> Vec<TextIn<'a>> {
    let has_name = |name: &[Inline]| !plain(name).is_empty() || name.iter().any(|i| matches!(i, Inline::Math { .. }));
    let section = |s: &'a Section| TextIn {
        element: s.element.as_deref(),
        blocks: &s.blocks,
        heading: s.level > 0 && s.heading.as_deref().is_some_and(has_name) && is_printed(s.element.as_deref()),
        numbered: &s.numbered,
        numbers_off: &s.numbers_off,
        ..Default::default()
    };
    let mut out = Vec::new();
    let part = |n: usize, out: &mut Vec<TextIn<'a>>| {
        let Some(part) = doc.parts.get(n).filter(|part| place_of(&part.as_) != Place::Cover) else { return };
        // The text of the part itself is the first of its sections, where it has any.
        let own = part.sections.first().filter(|s| s.level == 0 && !s.heading.as_deref().is_some_and(has_name));
        let (numbered, numbers_off) =
            own.map_or((&part.numbered, &part.numbers_off), |s| (&s.numbered, &s.numbers_off));
        out.push(TextIn {
            element: part.element.as_deref(),
            blocks: own.map_or(&[], |s| s.blocks.as_slice()),
            heading: has_name(&part.title) && is_printed(part.element.as_deref()),
            numbered,
            numbers_off,
            ..Default::default()
        });
        out.extend(part.sections.iter().skip(usize::from(own.is_some())).map(section));
    };
    let all = [Placed::Sections(0, doc.sections.len())];
    let is_back = |n: &usize| place_of(&doc.parts[*n].as_) == Place::Back;
    let (back, front): (Vec<usize>, Vec<usize>) = (0..doc.parts.len()).partition(is_back);
    let usual = || front.into_iter().map(Placed::Part).chain(all).chain(back.into_iter().map(Placed::Part)).collect();
    for placed in doc.order.clone().unwrap_or_else(usual) {
        match placed {
            Placed::Part(n) => part(n, &mut out),
            Placed::Sections(from, to) => {
                let to = to.min(doc.sections.len());
                out.extend(doc.sections[from.min(to)..to].iter().map(section));
            }
        }
    }
    out.extend(doc.boxed.iter().map(|s| TextIn { apart: true, begins: s.depth() <= 1, ..section(s) }));
    out
}

/// The number of something in a text. Its places are letters of its paragraph, in units of UTF-16, where what is no
/// text counts one.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct NumberAt {
    /// Which numbering, by its number among [`Numbered::numberings`].
    pub n: Reached,
    /// By which it is told, and what is said of it is changed.
    pub at: u32,
    /// Where what it numbers begins, and the last letter that is in it.
    pub from: u32,
    pub upto: u32,
    /// The letter it stands with: the first thing to read in that or after it in its line.
    pub with: u32,
    /// Of a line of the page, by which the pages tell that from the other lines of its paragraph ([`LineOnPage::key`]).
    pub line: Option<u32>,
    pub number: Number,
    run: u64,
}

/// The numbers in the text of one element.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct NumberedText {
    pub element: Option<String>,
    /// The numberings that hold in it, those of the document type first and then the outermost.
    pub reaching: Vec<Reached>,
    /// Its paragraphs, and the name over it, in their order; none where no numbering holds in it.
    paragraphs: Vec<Paragraph>,
    /// All that have a number or are counted by none, in the order they were counted.
    numbers: Vec<NumberAt>,
    /// What may have one, kept where some of it is known on the pages alone.
    units: Vec<Unit>,
    /// Those of the numberings of the lines of the page that count what the program makes of it, which is as a paragraph of
    /// the ordinary kind.
    count_made: Vec<Reached>,
    /// It begins a text of its own.
    begins: bool,
    /// What a cross-reference to the last place before it says, in each of the three texts, by the numberings of places.
    before: Vec<(Reached, LastPlace)>,
    /// How each numbering of the lines of the page that reaches it stands as it begins, and after it: whether it is on,
    /// and which stretch that is. By these what the program makes of it is counted, and the notes at its end.
    stood: [Vec<(Reached, bool, u64)>; 2],
}

/// What a cross-reference to the last place in each of the three texts says.
type LastPlace = [Option<String>; 3];

/// A paragraph of a text, or the name over it.
#[derive(Debug, Clone, PartialEq)]
pub struct Paragraph {
    stood: Stood,
    numbers: Range<usize>,
}

/// A line of a paragraph as it fell on the pages.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LineOnPage {
    /// The letter that it begins with.
    pub from: u32,
    /// By which the pages tell it from the other lines of its paragraph: two begin with the same letter where one thing of
    /// the text, as a citation, goes over more lines than one.
    pub key: u32,
    pub page: u32,
    /// There is nothing in it to read.
    pub blank: bool,
    /// It stands on the line of the page where the paragraph before it ended.
    pub on: bool,
}

/// What the pages tell of where a document fell on them, for the numbers that they alone know.
pub trait OnPages {
    /// The text of its own that an element is of, where a box shows it: by any number that tells that from others.
    fn boxed(&self, element: Option<&str>) -> Option<usize>;
    /// The lines of a paragraph, in their order; none of one that is on no page.
    fn lines(&self, element: Option<&str>, steps: &[Step]) -> Vec<LineOnPage>;
    /// The ways to the paragraphs that the program made of an element, as its contents, which stand before its own text.
    fn made(&self, element: Option<&str>) -> Vec<Vec<Step>>;
    /// The paragraphs of the notes that stand at the end after the text of an element, before that of the next: each by the
    /// element that the note is called in, and the way to it there.
    fn notes(&self, element: Option<&str>) -> Vec<(Option<String>, Vec<Step>)>;
}

/// What a cross-reference to a letter says by a numbering.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Refers<'a> {
    Says(&'a str),
    /// The number is there, and only the pages know which it is.
    Waits,
    /// There is no number.
    Nothing,
}

/// A document with its numbers.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Numbered {
    /// Those of the document type first, and then those of its elements.
    numberings: Vec<Numbering>,
    /// By which each of them is told from all others of the document: that of a type has a stroke before its id.
    keys: Vec<String>,
    /// It is counted with the pages: nothing waits for them any more.
    on_pages: bool,
    texts: Vec<NumberedText>,
    /// By the ids of the elements; what is of none is by an empty one.
    by: HashMap<String, usize>,
}

impl Numbered {
    /// The numbers of a document whose type has these numberings. `is_printed` says of an element with a name whether that
    /// is printed, and `kinds_of` by which kinds the text of one is read, where those are not the document's.
    pub fn of<'a>(
        doc: &'a Document,
        of_type: &[Numbering],
        is_printed: &dyn Fn(Option<&str>) -> bool,
        kinds_of: &dyn Fn(Option<&str>) -> Option<&'a [OwnKind]>,
    ) -> Numbered {
        let mut texts = texts_of(doc, is_printed);
        texts.iter_mut().for_each(|text| text.kinds = kinds_of(text.element));
        Numbered::of_texts(&texts, &doc.numberings, of_type, &doc.kinds)
    }

    /// The same of texts that are handed over in the order they are counted. `own` are the kinds of the document.
    pub fn of_texts(texts: &[TextIn], handed: &[NumberingHanded], of_type: &[Numbering], own: &[OwnKind]) -> Numbered {
        if handed.is_empty() && of_type.is_empty() {
            return Numbered::default();
        }
        let mut ids = HashSet::new();
        let mut numberings: Vec<Numbering> = of_type.iter().filter(|of| ids.insert(&of.id)).cloned().collect();
        let types = numberings.len();
        let mut out =
            Numbered { keys: numberings.iter().map(|of| format!("/{}", of.id)).collect(), ..Default::default() };
        let mut keys = HashMap::new();
        for one in handed {
            keys.entry(one.key.as_str()).or_insert(numberings.len());
            numberings.push(one.of.clone());
            out.keys.push(one.key.clone());
        }
        let is_of_pages = numberings.iter().any(is_of_pages_itself);
        let mut counting = Counting::new(&numberings);
        for text in texts {
            let own = text.kinds.unwrap_or(own);
            let off = |n: &Reached| text.apart || text.numbers_off.contains(&numberings[*n].id);
            let mut reaching: Vec<Reached> = (0..types).filter(|n| !off(n)).collect();
            reaching.extend(text.numbered.iter().filter_map(|key| keys.get(key.as_str())));
            let before = counting.begin(&reaching, text.begins);
            let of_lines: Vec<Reached> =
                reaching.iter().copied().filter(|n| numberings[*n].numbers == Numbers::PageLines).collect();
            let stood_now = |stands: &[[Stands; 3]]| -> Vec<(Reached, bool, u64)> {
                of_lines.iter().map(|n| (*n, stands[*n][0].on, stands[*n][0].stretch)).collect()
            };
            let stood_before = stood_now(&counting.stands);
            let found = units_of(text.blocks, text.heading, &numberings, &reaching, own, &mut counting.stands);
            let stood = [stood_before, stood_now(&counting.stands)];
            let counts_made = |n: &Reached| counts_kind(&numberings[*n], ordinary_kind(), own);
            let count_made = of_lines.iter().copied().filter(counts_made).collect();
            let Units { paragraphs, units } = found;
            let mut numbers = Vec::new();
            let paragraph = |stood: Stood| {
                let begins = numbers.len();
                numbers.extend(units[stood.units.clone()].iter().filter_map(|unit| counting.next(unit, None)));
                Paragraph { stood, numbers: begins..numbers.len() }
            };
            let paragraphs = paragraphs.into_iter().map(paragraph).collect();
            out.by.entry(text.element.unwrap_or_default().to_owned()).or_insert(out.texts.len());
            out.texts.push(NumberedText {
                element: text.element.map(str::to_owned),
                reaching,
                paragraphs,
                numbers,
                units: if is_of_pages { units } else { Vec::new() },
                count_made,
                begins: text.begins,
                before,
                stood,
            });
        }
        out.numberings = numberings;
        out
    }

    /// Whether some of what it counts is known on the pages alone, and [`Numbered::on_pages`] has more to say.
    pub fn is_of_pages(&self) -> bool {
        self.numberings.iter().any(is_of_pages_itself)
    }

    /// The same counted once more when the pages are made: with the lines as they fell there, and with the page of each of
    /// them. The lines of the page are counted in what the program makes too, as lines of plain text, and in the notes
    /// at the end, where those are ticked. In what stands in a box they are counted only by a numbering that reaches nothing
    /// else, since the lines of a page are those of its running text.
    pub fn on_pages(&self, pages: &dyn OnPages) -> Numbered {
        let mut counting = Counting::new(&self.numberings);
        let of_lines = |n: &Reached| self.numberings[*n].numbers == Numbers::PageLines;
        let boxed: Vec<Option<usize>> = self.texts.iter().map(|text| pages.boxed(text.element.as_deref())).collect();
        // The one box whose text a numbering of the lines of the page reaches, where it reaches no other text.
        let mut of_box: HashMap<Reached, Option<usize>> = HashMap::new();
        for (text, boxed) in self.texts.iter().zip(&boxed) {
            for n in text.reaching.iter().filter(|n| of_lines(n)) {
                let there = of_box.entry(*n).or_insert(*boxed);
                *there = there.filter(|_| there == boxed);
            }
        }
        // What is no paragraph of the writer's text has the lines of the page alone, where the numbering is on.
        let more = |steps: Vec<Step>, stood: &[(Reached, bool, u64)], holds: &dyn Fn(Reached) -> bool| {
            let line = |&(n, on, stretch): &(Reached, bool, u64)| (n, on && holds(n), stretch);
            Stood { steps, lines: stood.iter().map(line).collect(), ..Default::default() }
        };
        let mut texts: Vec<NumberedText> = Vec::with_capacity(self.texts.len());
        for (text, boxed) in self.texts.iter().zip(&boxed) {
            let element = text.element.as_deref();
            let is_there = |n: &Reached| !of_lines(n) || of_box[n] == *boxed;
            let here: Vec<Reached> = text.reaching.iter().copied().filter(is_there).collect();
            let before = counting.begin(&here, text.begins);
            let rank = rank_of(&self.numberings, &here);
            let mut out = NumberedText {
                element: text.element.clone(),
                reaching: text.reaching.clone(),
                begins: text.begins,
                before,
                count_made: text.count_made.clone(),
                stood: text.stood.clone(),
                ..Default::default()
            };
            // What the program makes of an element stands under its name, and before its own text.
            let names = text.paragraphs.partition_point(|one| one.stood.steps == [Step::Name]);
            let made = pages
                .made(element)
                .into_iter()
                .map(|steps| more(steps, &text.stood[0], &|n| text.count_made.contains(&n)));
            let of_writer = |one: &Paragraph| one.stood.clone();
            let (name, own_text) = text.paragraphs.split_at(names);
            for stood in name.iter().map(of_writer).chain(made).chain(own_text.iter().map(of_writer)) {
                let fell = pages.lines(element, &stood.steps);
                counting.paragraph(&mut out, stood, &text.units, &fell, &rank);
            }
            texts.push(out);
            for (called_in, steps) in pages.notes(element) {
                let Some(&nth) = self.by.get(called_in.as_deref().unwrap_or_default()) else { continue };
                let Some(there) = texts.get_mut(nth) else { continue };
                counting.counter.go_on(&there.reaching);
                let rank = rank_of(&self.numberings, &there.reaching);
                let fell = pages.lines(called_in.as_deref(), &steps);
                // A note is counted as the numbering stands at the end of the text that it is called in.
                let stood = more(steps, &there.stood[1].clone(), &|n| self.numberings[n].ticks(NOTES));
                counting.paragraph(there, stood, &[], &fell, &rank);
            }
        }
        for text in &mut texts {
            text.paragraphs.sort_by(|a, b| a.stood.steps.cmp(&b.stood.steps));
        }
        let Numbered { numberings, keys, by, .. } = self;
        Numbered { numberings: numberings.clone(), keys: keys.clone(), by: by.clone(), on_pages: true, texts }
    }

    /// The numberings, those of the document type first.
    pub fn numberings(&self) -> &[Numbering] {
        &self.numberings
    }

    /// By which a numbering is told from all others of the document: the element it belongs to and its id with a stroke
    /// between them, and nothing before that where it is of the document type.
    pub fn key(&self, n: Reached) -> &str {
        &self.keys[n]
    }

    pub fn texts(&self) -> &[NumberedText] {
        &self.texts
    }

    /// The text of an element, or the first that is of none.
    pub fn text(&self, element: Option<&str>) -> Option<&NumberedText> {
        self.texts.get(*self.by.get(element.unwrap_or_default())?)
    }

    /// The numbers in a paragraph of an element, and of the lines of it that have none, in the order they were counted.
    pub fn numbers(&self, element: Option<&str>, steps: &[Step]) -> &[NumberAt] {
        self.text(element).map_or(&[], |text| text.numbers(steps))
    }

    /// Whether something in a paragraph of an element may have a number: also one that the program makes, or a note at the
    /// end, where only the pages know it.
    pub fn may_number(&self, element: Option<&str>, steps: &[Step]) -> bool {
        let Some(text) = self.text(element) else { return false };
        match text.paragraph(steps) {
            Some(one) => !(one.numbers.is_empty() && one.stood.units.is_empty() && one.stood.lines.is_empty()),
            None => text.reaching.iter().any(|n| self.numberings[*n].numbers == Numbers::PageLines),
        }
    }

    /// The numberings that hold in an element, in the order they stand beside each other.
    pub fn all_reaching(&self, element: Option<&str>) -> &[Reached] {
        self.text(element).map_or(&[], |text| &text.reaching)
    }

    /// What in a paragraph of an element has a number that only the pages know; nothing more where they have told it.
    pub fn waiting(&self, element: Option<&str>, steps: &[Step]) -> impl Iterator<Item = &Unit> {
        let text = self.text(element).filter(|text| !self.on_pages && !text.units.is_empty());
        let units = text.and_then(|text| Some(&text.units[text.paragraph(steps)?.stood.units.clone()]));
        let all = text.map(|text| self.reaching_all(text)).unwrap_or_default();
        let waits = move |unit: &&Unit| self.is_counted(unit) && self.numberings[unit.n].is_of_pages(&all);
        units.unwrap_or_default().iter().filter(waits)
    }

    fn reaching_all(&self, text: &NumberedText) -> Vec<&Numbering> {
        text.reaching.iter().map(|n| &self.numberings[*n]).collect()
    }

    fn is_counted(&self, unit: &Unit) -> bool {
        unit.said.counted.unwrap_or(unit.holds && (!unit.blank || self.numberings[unit.n].empty))
    }

    /// The numbering with this id that holds in an element.
    pub fn reaching(&self, element: Option<&str>, id: &str) -> Option<Reached> {
        self.text(element)?.reaching.iter().copied().find(|n| self.numberings[*n].id == id)
    }

    /// What a cross-reference to a letter of an element says by the numbering with this id. Of places it is what the last
    /// at or before the letter says, also where that stands in an element before; of any other, that of what the letter
    /// is in. Words in a note have what the note is called from.
    pub fn refers(&self, element: Option<&str>, steps: &[Step], at: u32, id: &str) -> Refers<'_> {
        let Some((n, nth)) = self.reaching(element, id).zip(self.by.get(element.unwrap_or_default())) else {
            return Refers::Nothing;
        };
        let text = &self.texts[*nth];
        let called = steps.iter().enumerate().find_map(|(nth, step)| match step {
            Step::Note(called) => Some((&steps[..nth], *called)),
            _ => None,
        });
        let (steps, at) = called.unwrap_or((steps, at));
        let of = &self.numberings[n];
        let all = self.reaching_all(text);
        let found = || match of.numbers {
            Numbers::Places => text.last_place(n, steps, at),
            Numbers::Passages => self.passage(*nth, n, steps)?.number.said(),
            Numbers::Paragraphs | Numbers::Lines | Numbers::PageLines => {
                let its = |one: &&NumberAt| one.n == n && (one.from..=one.upto).contains(&at);
                text.numbers(steps).iter().find(its)?.number.said()
            }
        };
        if self.on_pages || !of.is_referred_on_pages(&all) {
            return found().map_or(Refers::Nothing, Refers::Says);
        }
        // It is counted by the pages, or only what it says of another is.
        let is_there = if of.is_of_pages(&all) { self.is_counted_at(*nth, n, steps, at) } else { found().is_some() };
        if is_there { Refers::Waits } else { Refers::Nothing }
    }

    /// Whether the pages will have a number for a letter, of a numbering that only they can count.
    fn is_counted_at(&self, nth: usize, n: Reached, steps: &[Step], at: u32) -> bool {
        let text = &self.texts[nth];
        let its = |unit: &&Unit| unit.n == n && self.is_counted(unit);
        let paragraph = text.paragraph(steps);
        let units = |one: &Paragraph| &text.units[one.stood.units.clone()];
        match self.numberings[n].numbers {
            Numbers::PageLines => {
                paragraph.is_some_and(|one| one.stood.lines.iter().any(|(of, holds, _)| *of == n && *holds))
            }
            Numbers::Paragraphs | Numbers::Lines => paragraph
                .is_some_and(|one| units(one).iter().filter(its).any(|unit| (unit.from..=unit.upto).contains(&at))),
            Numbers::Passages => paragraph.is_some_and(|one| {
                let run = one.stood.passages.iter().find(|(of, _)| *of == n).map(|(_, run)| *run);
                // The stretch may have its number in an element before, of the same text.
                let begins = self.texts[..=nth].iter().rposition(|text| text.begins).unwrap_or(0);
                let before = self.texts[begins..nth].iter().flat_map(|text| &text.units);
                let here = &text.units[..one.stood.units.end];
                before.chain(here).filter(its).any(|unit| unit.lane == one.stood.lane && Some(unit.run) == run)
            }),
            Numbers::Places => {
                let lane = Lane::of(steps);
                let is_before = |one: &Paragraph, unit: &Unit| {
                    let way = one.stood.steps.as_slice();
                    way < steps || (way == steps && unit.at <= at)
                };
                let is_seen = |unit: &Unit| unit.lane == lane || unit.lane == Lane::Text;
                let mut here = text.paragraphs.iter().flat_map(|one| units(one).iter().map(move |unit| (one, unit)));
                if here.any(|(one, unit)| its(&unit) && is_seen(unit) && is_before(one, unit)) {
                    return true;
                }
                // In an element before, of the same text.
                let begins = self.texts[..=nth].iter().rposition(|text| text.begins).unwrap_or(0);
                let mut before = self.texts[begins..nth].iter().flat_map(|text| &text.units);
                before.any(|unit| its(&unit) && is_seen(unit))
            }
        }
    }

    /// The number of the stretch that a paragraph of a text is of, where the stretches themselves are numbered by a
    /// numbering: it stands in the same of the three texts, in this element or in one before it of the same text.
    fn passage(&self, nth: usize, n: Reached, steps: &[Step]) -> Option<&NumberAt> {
        let text = &self.texts[nth];
        let paragraph = text.paragraph(steps)?;
        let run = paragraph.stood.passages.iter().find(|(of, _)| *of == n)?.1;
        let lane = paragraph.stood.lane;
        fn its(text: &NumberedText, upto: usize, (n, lane, run): (Reached, Lane, u64)) -> Option<&NumberAt> {
            let numbers = text.paragraphs.iter().filter(|one| one.stood.lane == lane && one.numbers.end <= upto);
            numbers.flat_map(|one| &text.numbers[one.numbers.clone()]).find(|one| one.n == n && one.run == run)
        }
        if let Some(found) = its(text, paragraph.numbers.end, (n, lane, run)) {
            return Some(found);
        }
        let begins = self.texts[..=nth].iter().rposition(|text| text.begins).unwrap_or(0);
        self.texts[begins..nth].iter().rev().find_map(|text| its(text, usize::MAX, (n, lane, run)))
    }

    /// What stands in a line in the stead of a number of an element that only the pages know, as wide as that is likely to
    /// be: what is printed of it, or what a cross-reference to it says.
    pub fn instead(&self, element: Option<&str>, n: Reached, is_reference: bool) -> String {
        let likely = |of: &Numbering| match of.form.as_deref() {
            Some("a") => "a",
            Some("A") => "A",
            Some("i") => "xii",
            Some("I") => "XII",
            _ if of.numbers == Numbers::PageLines && *of.again() != NumbersAgain::Page => "000",
            _ => "00",
        };
        let of = &self.numberings[n];
        let pattern = if is_reference { &of.refers } else { &of.text };
        let another = |id: &str| self.reaching(element, id).map_or("", |n| likely(&self.numberings[n]));
        patterned(pattern.as_deref(), likely(of), another)
    }

    /// What a cross-reference to each place in an element says, of all numberings of places, with the way to its paragraph
    /// and the letter it stands with: by these two texts are kept in step.
    pub fn places(&self, element: Option<&str>) -> impl Iterator<Item = (&[Step], u32, &str)> {
        let is_place = |one: &&NumberAt| self.numberings[one.n].numbers == Numbers::Places;
        self.text(element).into_iter().flat_map(move |text| {
            text.paragraphs.iter().flat_map(move |paragraph| {
                let numbers = text.numbers[paragraph.numbers.clone()].iter().filter(is_place);
                numbers.filter_map(|one| Some((&paragraph.stood.steps[..], one.with, one.number.said()?)))
            })
        })
    }
}

/// Whether a numbering counts what only the pages know, whatever it leans on.
fn is_of_pages_itself(of: &Numbering) -> bool {
    of.is_of_pages(&[])
}

impl Number {
    /// What a cross-reference to it says, where it has a number.
    pub fn said(&self) -> Option<&str> {
        self.label.as_ref().map(|_| self.refers.as_str())
    }
}

impl NumberedText {
    fn paragraph(&self, steps: &[Step]) -> Option<&Paragraph> {
        let found = self.paragraphs.binary_search_by(|one| one.stood.steps.as_slice().cmp(steps));
        Some(&self.paragraphs[found.ok()?])
    }

    /// All that have a number or are counted by none, in the order they were counted.
    #[cfg(test)]
    pub(super) fn all_numbers(&self) -> &[NumberAt] {
        &self.numbers
    }

    /// The way to each paragraph that has numbers, or lines of it that show none, with these in the order they were counted.
    pub fn by_paragraph(&self) -> impl Iterator<Item = (&[Step], &[NumberAt])> {
        let all = self.paragraphs.iter().map(|one| (&one.stood.steps[..], &self.numbers[one.numbers.clone()]));
        all.filter(|(_, numbers)| !numbers.is_empty())
    }

    /// The numbers in a paragraph, and of the lines of it that show none, in the order they were counted.
    pub fn numbers(&self, steps: &[Step]) -> &[NumberAt] {
        self.paragraph(steps).map_or(&[], |paragraph| &self.numbers[paragraph.numbers.clone()])
    }

    /// What the last place at or before a letter says: in the same of the three texts, or in the text around those.
    fn last_place(&self, n: Reached, steps: &[Step], at: u32) -> Option<&str> {
        let lane = Lane::of(steps);
        let upto = self.paragraphs.partition_point(|one| one.stood.steps.as_slice() <= steps);
        for paragraph in self.paragraphs[..upto].iter().rev() {
            let Stood { steps: way, lane: of, .. } = &paragraph.stood;
            if *of != lane && *of != Lane::Text {
                continue;
            }
            let its = |one: &&NumberAt| one.n == n && one.number.label.is_some() && (way != steps || one.at <= at);
            if let Some(found) = self.numbers[paragraph.numbers.clone()].iter().rev().find(its) {
                return found.number.said();
            }
        }
        let before = self.before.iter().find(|(of, _)| *of == n)?;
        before.1[lane as usize].as_deref()
    }
}

/// The count of a document, and of each numbering of places the last that a cross-reference to what comes after it means.
struct Counting<'a> {
    counter: Counter<'a>,
    numberings: &'a [Numbering],
    /// How each numbering stands, where the texts have been gone through so far.
    stands: Vec<[Stands; 3]>,
    last: HashMap<Reached, LastPlace>,
    /// The numberings of the lines of the page that counted the last line there was.
    on_line: HashSet<Reached>,
}

impl<'a> Counting<'a> {
    fn new(numberings: &'a [Numbering]) -> Counting<'a> {
        let stands = numberings.iter().map(|of| [Stands::first(of); 3]).collect();
        Counting {
            counter: Counter::new(numberings),
            numberings,
            stands,
            last: HashMap::new(),
            on_line: HashSet::new(),
        }
    }

    /// The text of the next element begins, which may be the first of a text of its own. What the last places before it are.
    fn begin(&mut self, reaching: &[Reached], is_new: bool) -> Vec<(Reached, LastPlace)> {
        if is_new {
            self.counter.forget();
            self.last.clear();
            self.stands = self.numberings.iter().map(|of| [Stands::first(of); 3]).collect();
        }
        self.counter.begin(reaching);
        reaching.iter().filter_map(|n| Some((*n, self.last.get(n)?.clone()))).collect()
    }

    fn next(&mut self, unit: &Unit, page: Option<u32>) -> Option<NumberAt> {
        let number = self.counter.next(unit, page)?;
        if self.numberings[unit.n].numbers == Numbers::Places
            && let Some(said) = number.said()
        {
            let last = self.last.entry(unit.n).or_default();
            match unit.lane {
                Lane::Text => last.fill(Some(said.to_owned())),
                lane => last[lane as usize] = Some(said.to_owned()),
            }
        }
        let &Unit { n, at, from, upto, with, line, run, .. } = unit;
        Some(NumberAt { n, at, from, upto, with, line, number, run })
    }

    /// Counts a paragraph with its lines as they fell on the pages, last in a text.
    fn paragraph(
        &mut self,
        text: &mut NumberedText,
        stood: Stood,
        units: &[Unit],
        fell: &[LineOnPage],
        rank: &HashMap<Reached, usize>,
    ) {
        let begins = text.numbers.len();
        let is_on = |unit: &Unit| fell.iter().any(|line| line.on && line.from == unit.from);
        for (mut unit, page) in among(&stood, &units[stood.units.clone()], fell, rank) {
            let is_of_page = self.numberings[unit.n].numbers == Numbers::PageLines;
            // Two paragraphs on one line are one line of the page.
            let set = !unit.said.is_nothing();
            unit.said.joined |= is_of_page && is_on(&unit) && self.on_line.contains(&unit.n);
            let mut number = self.next(&unit, page);
            if let Some(one) = &mut number {
                one.number.set = set;
            }
            if is_of_page && number.as_ref().is_some_and(|one| one.number.label.is_some()) {
                self.on_line.insert(unit.n);
            } else if is_of_page {
                self.on_line.remove(&unit.n);
            }
            text.numbers.extend(number);
        }
        text.paragraphs.push(Paragraph { stood, numbers: begins..text.numbers.len() });
    }
}

/// The units of a paragraph with the lines of the page among them, in the order they are counted there, each with its
/// page. A line of the page is counted with what stands where it begins, and after all that comes before it.
fn among(
    stood: &Stood,
    units: &[Unit],
    lines: &[LineOnPage],
    rank: &HashMap<Reached, usize>,
) -> Vec<(Unit, Option<u32>)> {
    if lines.is_empty() {
        return units.iter().map(|unit| (unit.clone(), None)).collect();
    }
    let line_of = |with: u32| lines.partition_point(|line| line.from <= with).saturating_sub(1);
    let mut out = Vec::new();
    for (nth, line) in lines.iter().enumerate() {
        let its = units.iter().filter(|unit| line_of(unit.with) == nth);
        let (mut first, after): (Vec<Unit>, Vec<Unit>) = its.cloned().partition(|unit| unit.before <= line.from);
        let upto = lines.get(nth + 1).map_or(u32::MAX, |next| next.from.saturating_sub(1));
        for &(n, holds, run) in stood.lines.iter().filter(|(n, ..)| rank.contains_key(n)) {
            // Where two fall in one line, the last holds.
            let said = stood.said.iter().rev().find(|said| said.n == n && line_of(said.with) == nth);
            let &LineOnPage { from, key, blank, .. } = line;
            let at = said.map_or(from, |said| said.at);
            let said = said.map(|SaidOfLine { said, .. }| said.clone()).unwrap_or_default();
            let (lane, line) = (stood.lane, Some(key));
            first.push(Unit { n, at, from, upto, with: from, before: from, line, said, holds, blank, lane, run });
        }
        first.sort_by_key(|unit| rank[&unit.n]);
        out.extend(first.into_iter().chain(after).map(|unit| (unit, Some(line.page))));
    }
    out
}
