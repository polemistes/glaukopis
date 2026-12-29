//! What the pages tell for a file of Word or Writer ([`ForFiles`]), laid to the text as it is written: what a field says
//! that only the pages know, the numbers of the lines as they fell, and where in the text what boxes show has its place.
//!
//! The pages tell of letters in the text. They are found before anything is put into the text, and what is to stand at them
//! is put there with the numbers that the text is counted by (`numbers.rs`), all at once, since each moves the letters
//! after it.

use std::collections::{HashMap, HashSet};

use super::choices::{Boxes, Choices, InLine, Way};
use super::numbers::{each, elements};
use crate::document::numberings::{NumberPosition, NumberSaid};
use crate::document::{Document, Inline, RefForm, Step, walk_ways};
use glaukopis_pages::{ForFiles, Near, Shows, Spot};

/// What is to be put into paragraphs, each with the letter it comes before: by the element and the way to the paragraph.
pub(super) type Puts = HashMap<(Option<String>, Vec<Step>), Vec<(u32, Put)>>;

/// Something that is put before a letter.
#[derive(Debug, Clone, PartialEq)]
pub(super) struct Put {
    pub what: Inline,
    /// It stands between two words: a letter within one is taken as the end of it.
    pub between: Option<InLine>,
}

/// How the numbering of a place begins that is no number, and says where something is hung or comes (`Converter::number`).
pub(super) const MARK: &str = "gk-mark ";

/// Where something comes among what is written.
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
pub(super) enum At {
    /// Before an element, or right after its name.
    Element(String),
    Name(String),
    /// Before or after what a mark with this number stands in.
    Before(usize),
    After(usize),
    /// Where the document ends.
    End,
}

/// What comes there, of the boxes by their numbers among those that the pages tell of.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(super) enum Comes {
    /// They hang on a line that shows nothing.
    Hung(Vec<usize>),
    /// The same on a page of its own, which what is before it has begun already or not, and which has a head and a foot as
    /// the others or none.
    Page { begun: bool, quiet: bool, boxes: Vec<usize> },
    /// What it shows, as text.
    Text(usize),
}

/// What there is of the pages in a file.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct OnPages {
    /// What each field says, by its id; and what refers to something by the number of its page, by the id of that.
    pub said: HashMap<String, String>,
    pub page_of: HashMap<String, String>,
    /// What refers by a numbering of the lines on the page, by what it points to and the id of the numbering.
    pub refers: HashMap<(String, String), String>,
    pub(super) comes: Vec<(At, Comes)>,
    /// The boxes that are in the file, by their numbers: those that hang, and those whose text stands in the text.
    pub(super) hung: Vec<usize>,
    pub(super) as_text: Vec<usize>,
    /// The style of the text of those that hang and say how theirs looks ([`Form::texts`](super::form::Form::texts)).
    pub(super) looks: HashMap<usize, String>,
}

/// What is asked of the form of the document.
pub(super) struct Asked<'a> {
    /// Of a design of pages: that the head of the file's pages has what is alike on them; and that they have no head and no
    /// foot, where others have.
    pub is_alike: &'a dyn Fn(&str) -> bool,
    pub is_quiet: &'a dyn Fn(&str) -> bool,
    /// Of a numbering: that its numbers stand after their lines where nothing is said.
    pub at_the_end: &'a dyn Fn(&str) -> bool,
}

impl OnPages {
    /// What the pages tell of a document, whose fields all have their ids, by what was chosen; and what is to be put into
    /// its text.
    pub(super) fn of(doc: &Document, told: &ForFiles, choices: &Choices, ask: &Asked) -> (OnPages, Puts) {
        let (mut out, mut puts) = (OnPages::default(), Puts::new());
        out.words(doc, told);
        lines(told, choices, ask.at_the_end, &mut puts);
        if choices.boxes != Boxes::Out {
            out.boxes(doc, told, choices.boxes, ask, &mut puts);
        }
        (out, puts)
    }

    fn words(&mut self, doc: &Document, told: &ForFiles) {
        type Way<'a> = (Option<&'a str>, &'a [Step], u32);
        let of = |spot: &'_ Spot| -> (Option<String>, Vec<Step>, u32) {
            (spot.place.element.as_deref().map(str::to_owned), spot.place.steps.clone(), spot.at)
        };
        let said: HashMap<_, &str> = told.said.iter().map(|one| (of(&one.spot), &*one.words)).collect();
        if said.is_empty() {
            return;
        }
        let says = |(element, steps, at): Way| {
            said.get(&(element.map(str::to_owned), steps.to_vec(), at)).map(|words| (*words).to_owned())
        };
        for section in elements(doc) {
            let element = section.element.as_deref();
            let mut show = |steps: &[Step], line: &[Inline]| {
                each(line, steps, &mut |inline, steps, at| match inline {
                    Inline::Field { id, .. } => {
                        self.said.extend(says((element, steps, at)).map(|words| (id.clone(), words)));
                    }
                    Inline::CrossRef { target, form: RefForm::Numbering, numbering: Some(by), .. } => {
                        let words = says((element, steps, at));
                        self.refers.extend(words.map(|words| ((target.clone(), by.clone()), words)));
                    }
                    Inline::CrossRef { target, .. } => {
                        self.page_of.extend(says((element, steps, at)).map(|words| (target.clone(), words)));
                    }
                    _ => {}
                });
            };
            show(&[Step::Name], section.heading.as_deref().unwrap_or_default());
            walk_ways(&section.blocks, &mut Vec::new(), &mut show);
        }
    }

    /// Where each box has its place. One that the pages have at a paragraph is marked there; one that is not of such, as at
    /// a name or at what the program makes, comes after the name of its element.
    fn boxes(&mut self, doc: &Document, told: &ForFiles, way: Boxes, ask: &Asked, puts: &mut Puts) {
        let mut paragraphs: HashSet<(Option<&str>, Vec<Step>)> = HashSet::new();
        for section in elements(doc) {
            let element = section.element.as_deref();
            walk_ways(&section.blocks, &mut Vec::new(), &mut |steps, _| {
                paragraphs.insert((element, steps.to_vec()));
            });
        }
        let is_there = |spot: &Spot| {
            let place = &spot.place;
            paragraphs.contains(&(place.element.as_deref(), place.steps.clone()))
        };
        let mut put = |spot: &Spot, at: u32, said: String| {
            let what = mark(said);
            let there = (spot.place.element.as_deref().map(str::to_owned), spot.place.steps.clone());
            puts.entry(there).or_default().push((at, Put { what, between: None }));
        };
        let element = |spot: &Spot| spot.place.element.as_deref().map(str::to_owned);

        // The pages that have no running text, each with its boxes where they stand on it, whichever way was chosen.
        for (nth, page) in told.alone.iter().enumerate() {
            let is_its = |(n, of): (usize, &glaukopis_pages::BoxSeen)| (of.page == page.page && !of.same).then_some(n);
            let boxes: Vec<usize> = told.boxes.iter().enumerate().filter_map(is_its).collect();
            self.hung.extend(&boxes);
            let (at, begun) = match (&page.named, &page.before) {
                (Some(name), _) => (At::Name(name.clone()), true),
                (None, Some(spot)) if is_there(spot) && !(spot.at == 0 && is_first(&spot.place.steps)) => {
                    let before = spot.at == 0;
                    put(spot, spot.at, format!("{} {nth}", if before { "before" } else { "after" }));
                    (if before { At::Before(nth) } else { At::After(nth) }, false)
                }
                (None, Some(spot)) => (element(spot).map_or(At::End, At::Element), false),
                (None, None) => (At::End, false),
            };
            self.comes.push((at, Comes::Page { begun, quiet: (ask.is_quiet)(&page.design), boxes }));
        }
        let beside = told.boxes.iter().enumerate().filter_map(|(n, of)| Some((n, of, of.near.as_ref()?)));
        for (n, of, near) in beside {
            // What is alike on every page is at the head of the pages.
            if of.same || of.shows == Shows::Nothing && of.design.as_deref().is_some_and(ask.is_alike) {
                continue;
            }
            let Near { spot, .. } = near;
            let after_name = || element(spot).map_or(At::End, At::Name);
            match way {
                Boxes::Near => {
                    self.hung.push(n);
                    match is_there(spot) {
                        true => put(spot, spot.at, format!("hung {n}")),
                        false => self.comes.push((after_name(), Comes::Hung(vec![n]))),
                    }
                }
                Boxes::Text if of.shows != Shows::Nothing => {
                    self.as_text.push(n);
                    let nth = told.alone.len() + n;
                    let at = match is_there(spot) {
                        true => {
                            put(spot, u32::MAX, format!("after {nth}"));
                            At::After(nth)
                        }
                        false => after_name(),
                    };
                    self.comes.push((at, Comes::Text(n)));
                }
                _ => {}
            }
        }
    }
}

/// The first of what an element has in it.
fn is_first(steps: &[Step]) -> bool {
    matches!(steps, [Step::Block(0)] | [Step::Name])
}

/// A place in the text that says something, as [`MARK`] has it.
fn mark(said: String) -> Inline {
    Inline::Place { numbering: format!("{MARK}{said}"), said: NumberSaid::default(), marks: Default::default() }
}

/// The numbers of the lines as they fell, each at the head of its line or at its end, or at its head where it hangs there.
fn lines(told: &ForFiles, choices: &Choices, at_the_end: &dyn Fn(&str) -> bool, puts: &mut Puts) {
    for line in &told.lines {
        let chosen = choices.numbering(&line.key);
        let is_after = chosen.place.map_or_else(|| at_the_end(&line.key), |place| place == InLine::After);
        let (at, between) = match chosen.way == Way::Line && is_after {
            true => (line.to, InLine::After),
            false => (line.spot.at, InLine::Before),
        };
        let what = Inline::Place {
            numbering: line.key.clone(),
            said: NumberSaid {
                number: Some(line.printed.clone()),
                // Which of the margins it is in is said by the numbering.
                position: Some(NumberPosition::Left),
                ..NumberSaid::default()
            },
            marks: Default::default(),
        };
        let there = (line.spot.place.element.as_deref().map(str::to_owned), line.spot.place.steps.clone());
        puts.entry(there).or_default().push((at, Put { what, between: Some(between) }));
    }
}
