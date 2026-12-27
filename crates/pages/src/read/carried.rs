//! Which element the pages are of, and what of it the boxes on them carry.
//!
//! All of it is said by the design and the tree, and settled before anything
//! is put on a page: so what is carried by a box is no part of the running
//! text, whatever page it comes to stand on.
//!
//! An element whose pages have a design of their own begins them, and what
//! is under it stands on them.
//!
//! A box may name one element of the document, wherever that stands, or one
//! picture ([`Carries::given`]). What it names is out of the text it was
//! written in, with all that is under it, and begins on the first page that
//! has such a box. Only a box that comes on some page names anything: one on
//! pages that are no more, since the element that had them is in a box itself,
//! leaves what it names where it was.

use std::collections::{HashMap, HashSet};

use super::adjusting::Drawn;
use super::design::{Design, DownTo, IsOf, TEXT};
use super::order::Stretch;
use super::settings::{Begins, Said};
use super::sheet::{BoxDesign, By, Carries, InRow, Repeats, Use};
use super::within::Within;
use glaukopis_document::parts::GeneratedPart;

/// How many times it is settled what boxes name, where one that does is on the pages of what another names.
const AGAIN: usize = 12;

/// A box that names something.
#[derive(Debug, Clone, PartialEq)]
pub struct Given {
    pub carries: Carries,
    /// How it carries that.
    pub how: How,
    /// It is there on a page at the left, and on one at the right.
    pub sides: [bool; 2],
}

/// The pages of an element, or of the document itself.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Pages {
    /// Which design they are made by: 0 for that of the document, or one that
    /// holds within the element ([`Within`]).
    pub by: usize,
    /// Its pages in their order, the first and those after it, each with its design. One that is said to come again is
    /// said so here only where a box on it has it do so ([`as_made`]).
    pub row: Vec<InRow>,
    /// There are none, as the writer deleted them ([`Use::none`]): the row has one that is never made.
    pub none: bool,
    /// What each of them is in the row.
    units: Vec<Unit>,
    /// The first of those that the running text goes on on for as long as there is more of it. Where an element in it has
    /// pages of its own those stand in their stead, and what comes after them in the row stands after all of that.
    pub home: usize,
    /// Which of them come again is said of them, and not only that the last does.
    pub marked: bool,
    pub begins: Option<Begins>,
    /// The boxes on each, as they are at either side, and what they are called.
    boxes: Vec<Vec<BoxDesign>>,
    names: Vec<Vec<String>>,
    /// Those of them that name something.
    given: Vec<Vec<Given>>,
    /// What the first box for the running text on them says of its letters.
    pub text: Said,
}

/// What a page is in its row: with which others it comes, and when.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Unit {
    /// Those that come together, itself alone or two that face each other: the first and the last of them.
    pub first: usize,
    pub last: usize,
    /// They come again for as long as anything on them has more to come.
    pub again: bool,
    /// The same have come right before them, so that they come only as they are needed.
    pub came: bool,
    /// They are made though nothing comes to them: a page laid by hand, which has a design of its own (`own` in
    /// `sheet.rs`); and of the document's own pages one that is said to come again, the first time.
    pub always: bool,
}

impl Unit {
    pub fn all(&self) -> std::ops::RangeInclusive<usize> {
        self.first..=self.last
    }

    /// Two pages that face each other, the first of which stands at the left.
    pub fn is_two(&self) -> bool {
        self.last > self.first
    }

    /// What each page of a row is, that of the document itself (`whole`) or of an element.
    fn all_of(design: &Design, AsMade { row, single, last_comes }: &AsMade, whole: bool) -> Vec<Unit> {
        let mut out: Vec<Unit> = Vec::with_capacity(row.len());
        // The first after those that came again last.
        let mut since = 0;
        while let Some(one) = row.get(out.len()) {
            let first = out.len();
            let last = first + usize::from(one.repeats == Some(Repeats::Two) && first + 1 < row.len());
            let again = match one.repeats {
                Some(repeats) => repeats != Repeats::Not,
                None => *last_comes && last + 1 == row.len(),
            };
            // One that has come already in the same run comes only as it is needed: also as one that was laid by hand.
            let is = |n: usize| {
                n + last < 2 * first
                    && (first..=last).zip(&row[n..]).all(|(at, came)| {
                        came.design == row[at].design
                            || (design.stands_for(&came.design) == row[at].design && !design.lacks_a_box(&came.design))
                    })
            };
            let came = (since..first).any(is);
            let always = if again {
                whole && one.is_marked() && !came
            } else {
                design.is_own(&one.design) || (whole && single.contains(&first))
            };
            out.extend((first..=last).map(|_| Unit { first, last, again, came, always }));
            if again {
                since = last + 1;
            }
        }
        out
    }
}

/// What a box says of what it carries.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct How {
    /// Of its letters.
    pub style: Said,
    /// What is counted in it is counted from 1, by itself.
    pub anew: bool,
    /// It is the same on every page that has the box, and does not go on.
    pub same: bool,
    /// More pages than one have such a box, or one that may come again has.
    pub many: bool,
    /// Its name is printed over it as a heading.
    pub heading: bool,
    /// What other boxes say of its letters that have the same on every page, where that is another: it is read once for
    /// each of them ([`once_for_each`]).
    pub others: Vec<Said>,
}

impl How {
    /// As a box says it, with the style of the text in it.
    pub(super) fn of(of: &BoxDesign) -> How {
        let (style, same) = (of.of_text(), of.same && of.by == By::Page);
        How { style, anew: of.anew, same, heading: of.heading, ..How::default() }
    }

    /// It is the same on each of many pages, as a header is, and so no part of the text of the book.
    pub fn is_header(&self) -> bool {
        self.same && self.many
    }
}

/// How something is carried by a box.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Taken {
    /// On which of the pages of its element, of its name and its number; none of what a box names.
    pub on: Option<usize>,
    pub how: How,
}

/// What became of an element, by its number in the row.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Settled {
    /// The element right over it.
    pub over: Option<usize>,
    /// The notes are counted from 1 again at it.
    pub again: bool,
    /// The element whose pages it stands on, itself where it has pages of
    /// its own; none where those are the document's.
    pub on: Option<usize>,
    pub pages: Option<Pages>,
    /// A box names it, and carries it with all that is under it.
    pub taken: Option<Taken>,
    /// The element it is carried with, itself or one over it.
    pub within: Option<usize>,
    /// The element at the top of the text of its own that it is in, itself or one over it (`own.rs`); and of that element
    /// the design that holds in that text, by its number.
    pub text: Option<usize>,
    pub text_design: Option<usize>,
    /// Its name is carried by a box of the page it begins on.
    pub name: Option<Taken>,
    /// So is its number, where that stands by itself (`together: apart`).
    pub number: Option<Taken>,
    /// Where it has no pages of its own, the page that its name begins, as its level says.
    pub begins: Option<Begins>,
}

impl Pages {
    /// Those of the document itself.
    pub(crate) fn of_all(design: &Design) -> Pages {
        Pages::made(design, 0, design.uses.get(super::sheet::ALL), true)
    }

    /// Those of an element, by the design that holds in it.
    pub(crate) fn of(design: &Design, by: usize, of: Option<&Use>) -> Pages {
        Pages::made(design, by, of, false)
    }

    fn made(design: &Design, by: usize, of: Option<&Use>, whole: bool) -> Pages {
        if of.is_some_and(|of| of.none) {
            return Pages::none(by, of.and_then(|of| of.begins));
        }
        let made = as_made(design, design.pages_of(of));
        let units = Unit::all_of(design, &made, whole);
        let row = made.row;
        let designs: Vec<&str> = row.iter().map(|one| one.design.as_str()).collect();
        let mut known: HashMap<&str, (Vec<String>, Vec<BoxDesign>)> = HashMap::new();
        for &name in &designs {
            known.entry(name).or_insert_with(|| design.boxes_of(name).into_iter().unzip());
        }
        let mut named: HashMap<&str, Vec<Given>> = HashMap::new();
        for &name in &designs {
            named.entry(name).or_insert_with(|| given_on(design, name));
        }
        let given = designs.iter().map(|name| named[name].clone()).collect();
        let (names, boxes): (Vec<Vec<String>>, Vec<Vec<BoxDesign>>) =
            designs.iter().map(|name| known[name].clone()).unzip();
        let has_text = |n: usize| boxes[n].iter().any(|of| of.carries == Carries::Text);
        let last = row.len() - 1;
        let marked = row.iter().any(InRow::is_marked);
        let home = match marked {
            true => {
                let again = units.iter().find(|unit| unit.again && unit.all().any(has_text)).map(|unit| unit.first);
                again.or_else(|| (0..=last).rfind(|&n| has_text(n))).unwrap_or(last)
            }
            false => last,
        };
        let text = boxes.iter().flatten().find(|of| of.carries == Carries::Text).map(BoxDesign::of_text);
        let text = text.unwrap_or_default();
        let (begins, none) = (of.and_then(|u| u.begins), false);
        Pages { by, begins, none, row, units, home, marked, boxes, names, given, text }
    }

    /// Where there are none.
    fn none(by: usize, begins: Option<Begins>) -> Pages {
        let row = vec![InRow { design: TEXT.to_owned(), repeats: Some(Repeats::Not) }];
        let units = vec![Unit { first: 0, last: 0, again: false, came: false, always: false }];
        let (boxes, names, given) = (vec![Vec::new()], vec![Vec::new()], vec![Vec::new()]);
        Pages { by, begins, none: true, row, units, marked: true, boxes, names, given, ..Pages::default() }
    }

    /// Which of its pages is one by its number from the first: the last of them for all after it.
    pub fn nth(&self, n: usize) -> usize {
        n.min(self.row.len() - 1)
    }

    /// The design of the `nth` of them.
    pub fn design(&self, nth: usize) -> &str {
        &self.row[self.nth(nth)].design
    }

    /// The last of them comes again, though nothing is said of that.
    pub fn last_comes(&self) -> bool {
        !self.marked && self.units.last().is_some_and(|unit| unit.again)
    }

    /// What the `nth` of them is in the row.
    pub fn unit(&self, nth: usize) -> Unit {
        self.units[self.nth(nth)]
    }

    pub fn units(&self) -> &[Unit] {
        &self.units
    }

    /// The first of those that stand after all that the running text goes on on; past the last where there are none.
    pub fn tail(&self) -> usize {
        self.units.get(self.home).map_or(self.row.len(), |unit| unit.last + 1)
    }

    /// Those that may come after the `nth`: it is among them itself where it comes again.
    pub fn ahead(&self, nth: usize) -> std::ops::Range<usize> {
        let unit = self.unit(nth);
        (if unit.again { unit.first } else { self.nth(nth) + 1 })..self.row.len()
    }

    /// Those that the running text may come to after the `nth`, but for others as that is.
    pub fn ahead_of_text(&self, nth: usize) -> impl Iterator<Item = usize> {
        let nth = self.nth(nth);
        let ends = |unit: &Unit| unit.again && unit.all().any(|n| self.has_on(n, |of| of.carries == Carries::Text));
        let unit = self.unit(nth);
        let to = match ends(&unit) {
            true => unit.last,
            false => self.units[nth..].iter().find(|unit| ends(unit)).map_or(self.row.len() - 1, |unit| unit.last),
        };
        let from = if ends(&unit) { unit.first } else { nth };
        (from..=to).filter(move |&n| n != nth)
    }

    /// Whether a page after the `on`th has a box for something; after one that comes again come others like it.
    pub fn later(&self, on: usize, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        self.boxes[self.ahead(on)].iter().flatten().any(carries)
    }

    /// The boxes of the `nth` of them, each with what it is called.
    pub fn boxes_on(&self, nth: usize) -> impl Iterator<Item = (&str, &BoxDesign)> {
        let names = self.names.get(nth).into_iter().flatten().map(String::as_str);
        names.zip(self.boxes.get(nth).into_iter().flatten())
    }

    /// Whether the `nth` of them has a box for something.
    pub fn has_on(&self, nth: usize, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        self.boxes.get(nth).into_iter().flatten().any(carries)
    }

    /// Whether the `nth` of its pages, or one after it that comes once, has a box for something.
    pub fn once_from(&self, nth: usize, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        let once = (nth..self.row.len()).filter(|&n| !self.units[n].again);
        once.flat_map(|n| &self.boxes[n]).any(carries)
    }

    /// The boxes on the `nth` of its pages that name something.
    pub fn given(&self, nth: usize) -> &[Given] {
        self.given.get(nth).map_or(&[], Vec::as_slice)
    }
}

/// A row of pages as it is made.
struct AsMade {
    row: Vec<InRow>,
    /// Those that are there once though they are not laid by hand: which no box has come again, while it is said of them
    /// whether they come again.
    single: HashSet<usize>,
    /// The last comes again since nothing says that any does.
    last_comes: bool,
}

/// A row where a page comes again only for a box that has it do so ([`BoxDesign::adds`]), whatever is said of it. Of those that are as one
/// that comes again no more, and stood right before it only since it did, there is none left.
fn as_made(design: &Design, mut row: Vec<InRow>) -> AsMade {
    let mut single = HashSet::new();
    let is_marked = row.iter().any(InRow::is_marked);
    let adds = |of: &InRow| design.boxes_of(&of.design).iter().any(|(_, of)| of.adds());
    let mut nth = 0;
    while nth < row.len() {
        let said = row[nth].repeats;
        let is_two = said == Some(Repeats::Two) && nth + 1 < row.len();
        let next = nth + 1 + usize::from(is_two);
        let again = said.map_or(!is_marked && next == row.len(), |said| said != Repeats::Not);
        if !(again || said.is_some()) || row[nth..next].iter().any(adds) {
            nth = next;
            continue;
        }
        let is_as = |&n: &usize| !single.contains(&n) && !row[n].is_marked() && row[n].design == row[nth].design;
        let plain = if again && !is_two { (0..nth).rev().take_while(is_as).count() } else { 0 };
        if again {
            row[nth].repeats = None;
        }
        row.drain(nth - plain..nth);
        nth = next - plain;
        if said.is_some() {
            single.extend(next - plain - (1 + usize::from(is_two))..nth);
        }
    }
    let last_comes = !is_marked && row.last().is_some_and(adds);
    // Else the last would come again since nothing says any more that any does.
    if is_marked && !row.iter().any(InRow::is_marked) {
        row.last_mut().expect("a page of it is there once").repeats = Some(Repeats::Not);
    }
    AsMade { row, single, last_comes }
}

/// The boxes of a design of pages that name something, at either side.
fn given_on(design: &Design, name: &str) -> Vec<Given> {
    let mut out: Vec<Given> = Vec::new();
    for left in [false, true].into_iter().filter(|left| !left || !design.single) {
        let mut boxes: Vec<BoxDesign> = design.page(name, left).boxes.into_values().collect();
        boxes.retain(|of| of.carries.given().is_some_and(|id| !id.is_empty()));
        boxes.sort_by(|a, b| a.comes().total_cmp(&b.comes()));
        for of in boxes {
            let how = How::of(&of);
            let is = |there: &&mut Given| {
                there.carries == of.carries && there.how.same == how.same && (!how.same || there.how.style == how.style)
            };
            let there = match out.iter_mut().find(is) {
                Some(there) => there,
                None => {
                    out.push(Given { how: How::of(&of), carries: of.carries, sides: [false; 2] });
                    out.last_mut().expect("it was just put in")
                }
            };
            there.sides[usize::from(!left)] = true;
        }
    }
    out
}

/// What boxes name, each with the element whose page that is, and whether the page may come again: the
/// document's own pages first, and then those of the elements in their order.
fn named<'a>(settled: &'a [Settled], whole: &'a Pages) -> impl Iterator<Item = (Option<usize>, bool, &'a Given)> {
    let own = settled.iter().enumerate().filter_map(|(n, of)| Some((Some(n), of.pages.as_ref()?)));
    let all = [(None, whole)].into_iter().chain(own);
    all.flat_map(|(on, pages)| {
        let each = pages.given.iter().zip(&pages.units);
        each.flat_map(move |(given, unit)| given.iter().map(move |of| (on, unit.again, of)))
    })
}

/// The pictures and tables that boxes name, by their ids, with what those say of the letters in them:
/// the boxes of the designs first, and then those that were drawn on single pages.
pub fn figures(settled: &[Settled], whole: &Pages, drawn: &[Drawn]) -> HashMap<String, Said> {
    let mut out = HashMap::new();
    let of_designs = named(settled, whole).map(|(.., of)| (&of.carries, &of.how.style));
    for (carries, style) in of_designs.chain(drawn.iter().map(|of| (&of.carries, &of.how.style))) {
        if let Carries::Figure(id) = carries {
            out.entry(id.clone()).or_insert_with(|| style.clone());
        }
    }
    out
}

/// Settles what becomes of every element of a document, and the pages of
/// the document itself. What a box names that was `drawn` on one page is out
/// of the text as what the designs name is, wherever that page comes to be.
pub fn settle(row: &[Stretch], design: &Design, within: &Within, drawn: &[Drawn]) -> (Vec<Settled>, Pages) {
    let mut given: HashMap<usize, How> = HashMap::new();
    // What was named by a box that went when what had it was put into another.
    let mut barred: HashSet<usize> = HashSet::new();
    let mut at: Option<HashMap<&str, usize>> = None;
    for again in 0.. {
        let (settled, whole) = settle_with(row, design, within, &given);
        let mut found: HashMap<usize, How> = HashMap::new();
        let of_designs = named(&settled, &whole).map(|(on, again, of)| (on, again, &of.carries, &of.how));
        let of_pages = drawn.iter().map(|of| (None, false, &of.carries, &of.how));
        for (on, again, carries, how) in of_designs.chain(of_pages) {
            let Carries::Element(id) = carries else { continue };
            let at = at.get_or_insert_with(|| {
                let ids = row.iter().enumerate().rev();
                ids.filter_map(|(n, stretch)| Some((stretch.element?, n))).collect()
            });
            let Some(&n) = at.get(id.as_str()) else { continue };
            // No element stands in a box on its own pages, nor one that has those in it. Of a
            // box that was drawn it is not known before the pages are made whose page it is on.
            let holds_them = std::iter::successors(on, |&on| settled[on].over).any(|on| on == n);
            if !holds_them && !barred.contains(&n) {
                let is_first = !found.contains_key(&n);
                let there = found.entry(n).or_insert_with(|| how.clone());
                there.many |= again || !is_first;
                // It goes on where any box has it go on.
                there.same &= how.same;
                if there.style != how.style && !there.others.contains(&how.style) {
                    there.others.push(how.style.clone());
                }
            }
        }
        // The boxes that a text goes on through have it as the first of them does.
        found.values_mut().filter(|how| !how.same).for_each(|how| how.others.clear());
        if found == given {
            return (settled, whole);
        }
        barred.extend(given.keys().filter(|n| !found.contains_key(n)));
        if again >= AGAIN {
            // What is named still, and has been all the time.
            found.retain(|n, _| given.contains_key(n) && !barred.contains(n));
        }
        given = found;
    }
    unreachable!("it comes to an end, as fewer and fewer are named")
}

/// Has what is the same on every page, and whose letters boxes say otherwise of, stand in the row once for each of those
/// boxes: it is read again after all else, with all that is under it.
pub(super) fn once_for_each(row: &mut Vec<Stretch>, settled: &mut Vec<Settled>, within: &mut Within) {
    for top in 0..row.len() {
        let is_so = |taken: &Taken| !taken.how.others.is_empty();
        let Some(taken) = settled[top].taken.clone().filter(is_so) else { continue };
        let under = |n: usize| std::iter::successors(Some(n), |&n| settled[n].over).any(|n| n == top);
        let all: Vec<usize> = (top..row.len()).take_while(|&n| under(n)).collect();
        for style in &taken.how.others {
            let by = row.len() - top;
            for &n in &all {
                let to = |of: Option<usize>| of.map(|of| if of >= top { of + by } else { of });
                let mut again =
                    Settled { within: to(settled[n].within), text: to(settled[n].text), ..settled[n].clone() };
                again.over = settled[n].over.map(|over| if over >= top { over + by } else { over });
                if n == top {
                    let how = How { style: style.clone(), others: Vec::new(), ..taken.how.clone() };
                    again.taken = Some(Taken { how, ..taken.clone() });
                }
                let there = Stretch { apart: true, ..row[n].clone() };
                row.push(there);
                settled.push(again);
                within.fill(row.len());
                within.set(row.len() - 1, within.nth(n));
            }
        }
    }
}

/// The same where it is known which elements boxes name.
fn settle_with(
    row: &[Stretch],
    design: &Design,
    within: &Within,
    given: &HashMap<usize, How>,
) -> (Vec<Settled>, Pages) {
    let whole = Pages::of_all(design);
    let mut out: Vec<Settled> = Vec::with_capacity(row.len());
    // Those that the next may stand under, the nearest last.
    let mut open: Vec<usize> = Vec::new();
    let mut deep = AsDeep::of(&design.notes.again, design);
    for (n, stretch) in row.iter().enumerate() {
        while open.last().is_some_and(|&m| row[m].depth >= stretch.depth) {
            open.pop();
        }
        let over = open.last().copied();
        open.push(n);
        let carried_with = over.and_then(|m| out[m].within);
        let again = deep.at(stretch, over);
        let mut here = Settled { over, again, on: over.and_then(|m| out[m].on), ..Settled::default() };
        if let Some(how) = given.get(&n) {
            here.taken = Some(Taken { on: None, how: how.clone() });
            here.within = Some(n);
            out.push(here);
            continue;
        }
        here.within = carried_with;
        if carried_with.is_some() || stretch.apart {
            out.push(Settled { again: again && !stretch.apart, ..here });
            continue;
        }
        let level = (stretch.is.is_none() && stretch.name.is_some()).then_some(stretch.level);
        let by = within.nth(n);
        let holds = within.design(by).unwrap_or(design);
        // What says something of its pages has some of its own: as those that go on where it stands.
        let as_there = || {
            let about = here.on.and_then(|m| out[m].pages.as_ref()).unwrap_or(&whole);
            let page = about.row[about.home].clone();
            // One that is said to come again does so by itself, or with the one that it faces.
            let from = about.home + usize::from(page.is_marked());
            Use { then: about.row[from..about.tail()].to_vec(), page, ..Use::default() }
        };
        let own = within.has_pages(n).then(as_there);
        // The pages after its first are those that the text goes on on in any case.
        let as_the_rest = |used: &Use| {
            let there = as_there();
            used.then.iter().all(|one| !one.is_marked() && one.design == there.page.design)
        };
        // A title page or a half title about an element, as one under a chapter that says who wrote it, is none of the
        // document's, and has not the pages that those have.
        let one_of = |part: &str| {
            matches!(GeneratedPart::of_kind(part), Some(GeneratedPart::TitlePage | GeneratedPart::HalfTitle))
        };
        let about_one = stretch.made.is_some_and(|made| made.about.is_some());
        let names: Vec<&str> = match about_one && stretch.as_.is_some_and(one_of) {
            true => Vec::new(),
            false => stretch.names().collect(),
        };
        let used = match (holds.use_of(stretch.element, names.iter().copied(), level), own) {
            // What nobody says of them is as where it stands.
            (Some(used), Some(own)) if used.page.is_none() => Some(used.over(&own)),
            // Where its level says where it begins and nothing of its pages, it has none of its own, and its name begins there.
            // One whose name is not printed, as a title page, has no name that could: it has pages as those where it stands.
            (Some(used), None) if only_begins(&used) && as_the_rest(&used) => {
                here.begins = used.begins.filter(|begins| *begins > Begins::Text);
                let is_nameless = here.begins.is_some_and(|b| b >= Begins::Page) && stretch.heading.is_none();
                is_nameless.then(|| Use { then: Vec::new(), ..used }.over(&as_there()))
            }
            (used, own) => used.or(own),
        };
        if let Some(used) = used {
            let pages = Pages::of(holds, by, Some(&used));
            if stretch.may_be_numbered() {
                let first = |carries: Carries| {
                    let of = pages.boxes[0].iter().find(|b| b.carries == carries);
                    of.map(|b| Taken { on: Some(0), how: How { style: b.style.clone(), ..How::default() } })
                };
                (here.name, here.number) = (first(Carries::Name), first(Carries::Number));
            }
            (here.on, here.pages) = (Some(n), Some(pages));
            out.push(here);
            continue;
        }
        out.push(here);
    }
    (out, whole)
}

/// Whether what is said of the pages of an element says nothing of its first, but where it begins.
fn only_begins(used: &Use) -> bool {
    let Use { page, then: _, begins: _, none } = used;
    page.is_none() && !none
}

/// Which elements are as deep as something goes, as one goes through them.
pub(crate) struct AsDeep<'a> {
    to: &'a DownTo,
    /// The division that is said, where it is one.
    division: Option<usize>,
    /// Of each element, whether what stands in it is too deep.
    whole: Vec<bool>,
}

impl<'a> AsDeep<'a> {
    /// By depth, or by the id of a level or of an other part: one that is like a level is as that level.
    pub(crate) fn of(to: &'a DownTo, design: &Design) -> AsDeep<'a> {
        let division = match to {
            DownTo::Depth(_) | DownTo::Page(_) => None,
            DownTo::Division(id) => match design.is_of(id) {
                Some(IsOf::Level(level) | IsOf::Other(Some(level))) => Some(level),
                Some(IsOf::Other(None)) | None => None,
            },
        };
        AsDeep { to, division, whole: Vec::new() }
    }

    /// Whether the next element is one of them, that stands under one before
    /// it: one that is the division or one over it, and everything that
    /// stands beside such, and so in none of them, nor in another thing that
    /// does.
    pub(crate) fn at(&mut self, stretch: &Stretch, over: Option<usize>) -> bool {
        let last = match (self.to, self.division) {
            (DownTo::Depth(depth), _) => return (1..=*depth).contains(&stretch.level),
            (_, None) => return false,
            (_, Some(last)) => last,
        };
        let within = over.is_some_and(|m| self.whole[m]);
        let nth = stretch.is.as_ref().and_then(|is| is.level);
        let whole = match nth {
            Some(nth) => nth >= last,
            None => stretch.is_other() || stretch.name.is_some(),
        };
        self.whole.push(within || whole);
        !within || nth.is_some_and(|nth| nth <= last)
    }
}

#[cfg(test)]
mod tests {
    use serde_json::{Value, json};

    use super::super::order::{Is, in_order};
    use super::super::reading_tests::{IN_PARTS, tree};
    use super::*;

    fn design() -> Design {
        serde_json::from_value(json!({
            "pages": {
                "text": {},
                "opening": {"boxes": {"title": {"carries": "name"}}},
                "slide": {"width": 400}
            },
            "uses": {
                "level-1": {"page": "opening", "then": ["text"]},
                "appendix": {"page": "text"},
                "#one": {"page": "slide"}
            }
        }))
        .unwrap()
    }

    /// An element so deep, called something, with the other part it is set as, which it is.
    fn at<'a>(depth: u8, id: &'a str, as_: Option<&'a str>) -> Stretch<'a> {
        static NAME: std::sync::OnceLock<Vec<glaukopis_document::Inline>> = std::sync::OnceLock::new();
        let name = NAME.get_or_init(|| vec![glaukopis_document::fixtures::text("A name")]).as_slice();
        Stretch {
            element: Some(id),
            as_,
            is: as_.map(|id| Is { id: id.into(), level: None, like: None }),
            name: Some(name),
            heading: Some(name),
            level: depth,
            depth,
            ..Default::default()
        }
    }

    #[test]
    fn what_stands_under_an_element_stands_on_its_pages() {
        let row = [
            at(1, "a", None),
            at(2, "b", None),
            at(3, "c", Some("Key terms")),
            at(2, "one", None),
            at(1, "d", None),
            at(1, "e", Some("appendix")),
            at(2, "f", Some("Key terms")),
        ];
        let (settled, whole) = settle(&row, &design(), &Within::default(), &[]);
        let on: Vec<Option<usize>> = settled.iter().map(|s| s.on).collect();
        assert_eq!(on, [0, 0, 0, 3, 4, 5, 5].map(Some));
        // Its name is in the box for it on the page that it begins, where that has one.
        assert!(settled[0].name.is_some() && settled[5].name.is_none());
        assert!(settled.iter().all(|of| of.taken.is_none() && of.within.is_none()));
        assert_eq!((whole.design(0), whole.design(1), whole.row.len()), ("text", "text", 2));
    }

    #[test]
    fn the_pages_of_an_element_go_by_its_level_before_its_depth() {
        let said = json!({
            "levels": ["part", "chapter", "section"],
            "others": ["preface", "Key terms"],
            "parts": {"preface": {"like": "chapter"}, "Key terms": {"like": "section"}},
            "uses": {
                "chapter": {"page": "of a chapter"},
                "level-1": {"page": "at the top"},
                "Key terms": {"page": "of terms"},
                "#Hills": {"page": "of hills"}
            }
        });
        let design: Design = serde_json::from_value(said).unwrap();
        let doc = tree(IN_PARTS, |_| vec![]);
        let row = in_order(&doc, &design);
        let (settled, _) = settle(&row, &design, &Within::default(), &[]);
        let of = |name: &str| row.iter().position(|s| s.element == Some(name)).unwrap();
        let page = |name: &str| settled[of(name)].pages.as_ref().map_or("", |p| p.design(0));
        // A chapter has its pages wherever it stands, and so has a preface, which is like one; `level-1` is of a
        // document with no levels, and what has its own pages by its id has those.
        let names = ["Introduction", "Waves", "Hills", "Before all", "The sea", "What to know"];
        assert_eq!(names.map(page), ["of a chapter", "of a chapter", "of hills", "of a chapter", "", "of terms"]);
        // What stands under an element with pages of its own stands on them.
        let (why, introduction) = (of("Why"), of("Introduction"));
        assert_eq!((settled[why].over, settled[why].on), (Some(introduction), Some(introduction)));
    }

    #[test]
    fn notes_are_counted_anew_at_a_level_and_at_what_stands_beside_it() {
        let doc = tree(IN_PARTS, |_| vec![]);
        let again = |at: Value| {
            let said = json!({
                "levels": ["part", "chapter", "section"],
                "others": ["preface", "appendix", "Key terms"],
                "parts": {"preface": {"like": "chapter"}, "appendix": {"like": "chapter"}},
                "notes": {"again": at}
            });
            let design = serde_json::from_value(said).unwrap();
            let row = in_order(&doc, &design);
            let (settled, _) = settle(&row, &design, &Within::default(), &[]);
            let at = row.iter().zip(&settled).filter(|(_, s)| s.again);
            at.map(|(s, _)| s.element.unwrap()).collect::<Vec<_>>().join(", ")
        };
        assert_eq!(again(json!("part")), "Before all, Introduction, The sea, The land, In the end, The tables");
        // A chapter without a name is one, and what is deeper than the last level is of that.
        assert_eq!(
            again(json!("chapter")),
            "Before all, Introduction, The sea, Waves, Tides, The land, e11, Hills, In the end, The tables"
        );
        assert_eq!(
            again(json!("section")),
            "Before all, Who helped, Introduction, Why, The sea, Waves, Tides, Of the moon, Of the wind, Storms, The \
             land, e11, Shores, Sand, What to know, Dunes, Hills, In the end, The tables, More of them"
        );
        // By depth, and through the whole, as where no levels are said; and an id that is none of them, as one that is
        // written otherwise.
        assert_eq!(again(json!(1)), "Before all, Introduction, The sea, The land, In the end, The tables");
        assert_eq!(
            (again(json!(0)), again(json!("act")), again(json!("Chapter"))),
            (String::new(), String::new(), String::new())
        );
    }
}
