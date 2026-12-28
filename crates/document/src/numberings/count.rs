//! The count: what each unit has for a number, one after another in the order of the text. The whole of a document is
//! counted by this, and the same again, with the lines of the pages among it, when those are made (`whole.rs`).

use std::collections::HashMap;

use serde::{Deserialize, Serialize};

use super::units::{Lane, Reached, Unit};
use super::written::{Count, patterned, read_number, trimmed, write_number};
use super::{FirstNumber, NumberPosition, Numbering, NumbersAgain};

/// How far one numbering has counted in one of the three texts.
#[derive(Debug, Clone, PartialEq)]
struct Counted {
    count: Option<Count>,
    /// The count begins again at the next.
    anew: bool,
    /// The passage of the last that was counted, and its page, where that is known.
    run: Option<u64>,
    page: Option<u32>,
    /// There is one before the next, which that may be part of.
    has_one: bool,
    /// The last number, as it is printed in a pattern and as a cross-reference says it; nothing where only the pages know
    /// it.
    label: Option<String>,
    refers: String,
}

impl Default for Counted {
    fn default() -> Counted {
        let (label, refers) = (None, String::new());
        Counted { count: None, anew: true, run: None, page: None, has_one: false, label, refers }
    }
}

/// The number of a unit.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Number {
    /// Nothing where it is not counted.
    pub label: Option<String>,
    /// What is printed; nothing where it is not.
    pub printed: Option<String>,
    /// What a cross-reference to it says.
    pub refers: String,
    pub position: NumberPosition,
    /// Something is said of it by hand.
    pub set: bool,
    /// It is counted as one with the one before.
    pub joined: bool,
    /// The count begins at it.
    pub begins: bool,
    /// How it would be where nothing was said of just that by hand.
    pub usually: Usually,
}

/// Whether something is counted, whether its number is printed, and whether the count begins at it.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Usually {
    pub counted: bool,
    pub shown: bool,
    pub begins: bool,
}

/// How far all numberings of a document have counted. It is told of each text as that begins ([`Counter::begin`]), and
/// is then handed what may have a number in it, unit by unit ([`Counter::next`]).
pub struct Counter<'a> {
    numberings: &'a [Numbering],
    /// Those that reach the text that is counted, and those of them that only the pages can count.
    here: Vec<Reached>,
    of_pages: Vec<Reached>,
    counted: Vec<[Counted; 3]>,
    /// Of those that begin again on each page, how far each had come on a page that it has gone on from: what stands in a
    /// box may come between two things of another page.
    on_pages: HashMap<(Reached, Lane, u32), Counted>,
}

impl<'a> Counter<'a> {
    pub fn new(numberings: &'a [Numbering]) -> Counter<'a> {
        let counted = numberings.iter().map(|_| Default::default()).collect();
        Counter { numberings, here: Vec::new(), of_pages: Vec::new(), counted, on_pages: HashMap::new() }
    }

    /// Lets go of all that was counted, where a text of its own begins, which only a box shows.
    pub fn forget(&mut self) {
        *self = Counter::new(self.numberings);
    }

    /// The text of the next element begins, which these numberings reach.
    pub fn begin(&mut self, here: &[Reached]) {
        for &n in here {
            let is_anew = *self.numberings[n].again() == NumbersAgain::Element;
            for one in &mut self.counted[n] {
                // A passage does not go over from one element to the next.
                one.run = None;
                one.anew |= is_anew;
            }
        }
        let all: Vec<&Numbering> = here.iter().map(|n| &self.numberings[*n]).collect();
        self.of_pages = here.iter().copied().filter(|n| self.numberings[*n].is_of_pages(&all)).collect();
        self.here = here.to_vec();
    }

    /// The numberings of the lines of the page go on in what is no text of an element: these reach it.
    pub(super) fn go_on(&mut self, here: &[Reached]) {
        self.here = here.to_vec();
        self.of_pages = here.to_vec();
    }

    /// The number that another numbering has come to, for one that names it: in the same of the three texts.
    fn another(&self, lane: Lane, id: &str) -> &str {
        let found = self.here.iter().find(|n| self.numberings[**n].id == id);
        found.and_then(|n| self.counted[*n][lane as usize].label.as_deref()).unwrap_or_default()
    }

    fn patterned(&self, pattern: Option<&str>, label: &str, lane: Lane) -> String {
        patterned(pattern, label, |id| self.another(lane, id))
    }

    /// Has those that begin again at the numbers of one do so.
    fn begin_again(&mut self, id: &str, lane: Lane) {
        for &n in &self.here {
            if self.numberings[n].again_at() == Some(id) {
                for (nth, one) in self.counted[n].iter_mut().enumerate() {
                    one.anew |= lane == Lane::Text || nth == lane as usize;
                }
            }
        }
    }

    /// Goes over to a page, where the count begins again on each. Whether it is one on which nothing was counted before.
    fn turn_to(&mut self, n: Reached, lane: Lane, page: Option<u32>) -> bool {
        let at = &mut self.counted[n][lane as usize];
        if *self.numberings[n].again() != NumbersAgain::Page || page.is_none() || at.page == page {
            return false;
        }
        if let Some(before) = at.page {
            self.on_pages.insert((n, lane, before), at.clone());
        }
        let kept = page.and_then(|page| self.on_pages.remove(&(n, lane, page)));
        let is_first = kept.is_none();
        *at = Counted { page, ..kept.unwrap_or_else(|| at.clone()) };
        is_first
    }

    /// The number of the next unit, on this page where that is known. Nothing where there is nothing to say of it: it is
    /// not counted and nothing was said of it, or only the pages know what number it has and it is not known which it is on.
    pub fn next(&mut self, unit: &Unit, page: Option<u32>) -> Option<Number> {
        let &Unit { n, ref said, holds, blank, lane, run, .. } = unit;
        if !self.here.contains(&n) {
            return None;
        }
        let of = &self.numberings[n];
        let nth = lane as usize;
        let number = Number {
            label: None,
            printed: None,
            refers: String::new(),
            position: said.position.unwrap_or(of.position()),
            set: !said.is_nothing(),
            joined: false,
            begins: false,
            usually: Usually { counted: holds && (!blank || of.empty), ..Default::default() },
        };
        if !said.counted.unwrap_or(number.usually.counted) {
            return (holds || number.set).then_some(number);
        }
        let typed = said.number.as_deref().map(trimmed).unwrap_or_default();
        // Only the pages know which number it is.
        let waits = page.is_none() && self.of_pages.contains(&n);
        if said.joined && typed.is_empty() && self.counted[n][nth].has_one {
            let at = &mut self.counted[n][nth];
            (at.run, at.anew) = (Some(run), false);
            let at = &self.counted[n][nth];
            let label = at.label.clone().filter(|_| !waits)?;
            let printed = (said.shown == Some(true)).then(|| self.patterned(of.text.as_deref(), &label, lane));
            return Some(Number { printed, refers: at.refers.clone(), label: Some(label), joined: true, ..number });
        }
        let read = Some(typed).filter(|typed| !typed.is_empty()).map(|typed| read_number(typed, of));
        if read == Some(None) {
            let [printed, refers] = [&of.text, &of.refers].map(|as_| self.patterned(as_.as_deref(), typed, lane));
            let printed = (said.shown != Some(false)).then_some(printed);
            let usually = Usually { shown: true, ..number.usually };
            return Some(Number { label: Some(typed.to_owned()), printed, refers, usually, ..number });
        }
        let is_first_there = self.turn_to(n, lane, page);
        let at = &self.counted[n][nth];
        let is_another = *of.again() == NumbersAgain::Passage && at.run != Some(run);
        let begins = at.count.is_none() || at.anew || is_another || is_first_there;
        let is_first = at.count.is_none() || said.again.unwrap_or(begins);
        let goes_on = || at.count.clone().filter(|_| !is_first).unwrap_or_else(|| Count::beginning(of));
        let count = read.flatten().unwrap_or_else(goes_on);
        let label = if typed.is_empty() { write_number(&count) } else { typed.to_owned() };
        let by_first = of.first.filter(|_| is_first).map(|first| first == FirstNumber::Always);
        let by_count = || count.n.checked_rem(of.every()) == Some(0);
        let usually =
            Usually { shown: !typed.is_empty() || by_first.unwrap_or_else(by_count), begins, ..number.usually };
        let is_shown = said.shown.unwrap_or(usually.shown);
        let refers = self.patterned(of.refers.as_deref(), &label, lane);
        let printed = is_shown.then(|| self.patterned(of.text.as_deref(), &label, lane));
        let at = &mut self.counted[n][nth];
        // How far it has come is not known where the pages alone know it.
        let next = if waits { count } else { count.raised(of.step()) };
        (at.count, at.anew, at.run) = (Some(next), false, Some(run));
        // What stands in the text around two that stand side by side is said in those too.
        let told = if lane == Lane::Text { 0..3 } else { nth..nth + 1 };
        for one in &mut self.counted[n][told] {
            one.has_one = true;
            if !waits {
                (one.label, one.refers) = (Some(label.clone()), refers.clone());
            }
        }
        self.begin_again(&of.id, lane);
        (!waits).then_some(Number { label: Some(label), printed, refers, begins: is_first, usually, ..number })
    }
}
