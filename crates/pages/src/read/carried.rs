//! Which element the pages are of, and what of it the boxes on them carry.
//!
//! All of it is said by the design and the tree, and settled before anything
//! is put on a page: so what is carried by a box is no part of the running
//! text, whatever page it comes to stand on.
//!
//! An element whose pages have a design of their own begins them, and what
//! is under it stands on them. What a design has a box for is carried by it.
//! Where the pages that go on have a box for a part, it stands on the page
//! where the text comes to it; where only one that comes once has, as the one
//! the element begins on, that takes it from anywhere in the element. A part
//! that no page of the element has a box for stands in the text.
//!
//! A box may name one element of the document, wherever that stands, or one
//! picture ([`Carries::given`]). What it names is out of the text it was
//! written in, with all that is under it, and begins on the first page that
//! has such a box. Only a box that comes on some page names anything: one on
//! pages that are no more, since the element that had them is in a box itself,
//! leaves what it names where it was.

use std::collections::{HashMap, HashSet};

use super::adjusting::Drawn;
use super::design::{Design, DownTo, IsOf};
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
    /// Its pages in their order, the first and those after it, each with its design.
    pub row: Vec<InRow>,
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
    fn all_of(design: &Design, row: &[InRow], whole: bool) -> Vec<Unit> {
        let marked = row.iter().any(InRow::is_marked);
        let mut out: Vec<Unit> = Vec::with_capacity(row.len());
        // The first after those that came again last.
        let mut since = 0;
        while let Some(one) = row.get(out.len()) {
            let first = out.len();
            let last = first + usize::from(one.repeats == Some(Repeats::Two) && first + 1 < row.len());
            let again = match one.repeats {
                Some(repeats) => repeats != Repeats::Not,
                None => !marked && last + 1 == row.len(),
            };
            let names = |from: usize| (0..=last - first).map(move |n| &row[from + n].design);
            // One that has come already in the same run comes only as it is needed.
            let has_come = (since..first).any(|n| n + last < 2 * first && names(n).eq(names(first)));
            let always = if again { whole && one.is_marked() && !has_come } else { design.is_own(&one.design) };
            out.extend((first..=last).map(|_| Unit { first, last, again, always }));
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
        How { style, anew: of.anew, same, heading: of.heading, others: Vec::new() }
    }
}

/// How something is carried by a box.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Taken {
    /// On which of the pages of its element; none where the text is to come to it.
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
    /// It is carried by a box with all that is under it.
    pub taken: Option<Taken>,
    /// That box names it.
    pub given: bool,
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
        let row = design.pages_of(of);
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
        let units = Unit::all_of(design, &row, whole);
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
        Pages { by, begins: of.and_then(|u| u.begins), row, units, home, marked, boxes, names, given, text }
    }

    /// Which of its pages is one by its number from the first: the last of them for all after it.
    pub fn nth(&self, n: usize) -> usize {
        n.min(self.row.len() - 1)
    }

    /// The design of the `nth` of them.
    pub fn design(&self, nth: usize) -> &str {
        &self.row[self.nth(nth)].design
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

    /// The boxes for a part on the pages that the text does not go on on, and that of those where it does.
    fn for_part(&self, names: &[&str]) -> (Vec<(usize, &BoxDesign)>, Option<&BoxDesign>) {
        let on = |on: usize| self.boxes[on].iter().find(|b| b.carries_part(names));
        let home = self.units[self.home].all();
        let others = (0..self.row.len()).filter(|n| !home.contains(n));
        (others.filter_map(|n| Some((n, on(n)?))).collect(), home.clone().find_map(on))
    }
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

/// What some boxes say of the letters of what they name, the first of those that name it: the
/// document's own pages first, and then those of the elements in their order.
fn named<'a>(settled: &'a [Settled], whole: &'a Pages) -> impl Iterator<Item = (Option<usize>, &'a Given)> {
    let own = settled.iter().enumerate().filter_map(|(n, of)| Some((Some(n), of.pages.as_ref()?)));
    let all = [(None, whole)].into_iter().chain(own);
    all.flat_map(|(on, pages)| pages.given.iter().flatten().map(move |of| (on, of)))
}

/// The pictures and tables that boxes name, by their ids, with what those say of the letters in them:
/// the boxes of the designs first, and then those that were drawn on single pages.
pub fn figures(settled: &[Settled], whole: &Pages, drawn: &[Drawn]) -> HashMap<String, Said> {
    let mut out = HashMap::new();
    let of_designs = named(settled, whole).map(|(_, of)| (&of.carries, &of.how.style));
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
        let of_designs = named(&settled, &whole).map(|(on, of)| (on, &of.carries, &of.how));
        let of_pages = drawn.iter().map(|of| (None, &of.carries, &of.how));
        for (on, carries, how) in of_designs.chain(of_pages) {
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
                let there = found.entry(n).or_insert_with(|| how.clone());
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
        let Some(taken) = settled[top].taken.clone().filter(|taken| settled[top].given && is_so(taken)) else {
            continue;
        };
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
    // How many parts of a name were carried for each element.
    let mut carried: HashMap<(Option<usize>, String), usize> = HashMap::new();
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
            (here.given, here.within) = (true, Some(n));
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
        let own = within.has_pages(n).then(|| {
            let about = here.on.and_then(|m| out[m].pages.as_ref()).unwrap_or(&whole);
            let page = about.row[about.home].clone();
            // One that is said to come again does so by itself, or with the one that it faces.
            let from = about.home + usize::from(page.is_marked());
            Use { then: about.row[from..about.tail()].to_vec(), page, ..Use::default() }
        });
        // A title page or a half title about an element, as one under a chapter that says who wrote it, is none of the
        // document's: it has neither the pages nor the boxes that those have.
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
            (Some(used), None) if only_begins(&used) => {
                here.begins = used.begins.filter(|begins| *begins >= Begins::Page);
                None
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
        if !names.is_empty() {
            let pages = here.on.and_then(|m| out[m].pages.as_ref()).unwrap_or(&whole);
            let (once, after) = pages.for_part(&names);
            let taken = match after {
                Some(of) => Some((None, of)),
                None => {
                    // Where several pages that come once have a box for it, the first has the first of them.
                    let count = carried.entry((here.on, names[0].to_lowercase())).or_default();
                    *count += 1;
                    once.get((*count).min(once.len()).saturating_sub(1)).map(|(on, of)| (Some(*on), *of))
                }
            };
            here.taken = taken.map(|(on, of)| Taken { on, how: How { style: of.of_text(), ..How::default() } });
            here.within = here.taken.is_some().then_some(n);
        }
        out.push(here);
    }
    (out, whole)
}

/// Whether what is said of the pages of an element says nothing but where it begins.
fn only_begins(used: &Use) -> bool {
    let Use { page, then, begins: _ } = used;
    page.is_none() && then.is_empty()
}

/// Which elements are as deep as something goes, as one goes through them.
pub(super) struct AsDeep<'a> {
    to: &'a DownTo,
    /// The division that is said, where it is one.
    division: Option<usize>,
    /// Of each element, whether what stands in it is too deep.
    whole: Vec<bool>,
}

impl<'a> AsDeep<'a> {
    /// By depth, or by the id of a level or of an other part: one that is like a level is as that level.
    pub(super) fn of(to: &'a DownTo, design: &Design) -> AsDeep<'a> {
        let division = match to {
            DownTo::Depth(_) => None,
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
    pub(super) fn at(&mut self, stretch: &Stretch, over: Option<usize>) -> bool {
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
                "text": {"boxes": {"aside": {"carries": {"part": "Did you know"}, "outer": -90, "width": 80}}},
                "opening": {"boxes": {
                    "title": {"carries": "name"},
                    "terms": {"carries": {"part": "key terms"}, "style": {"size": 8}},
                    "aside": null
                }},
                "spread": {"boxes": {"other": {"carries": {"part": "Interview"}}}},
                "slide": {"width": 400}
            },
            "uses": {
                "level-1": {"page": "opening", "then": ["spread", "text"]},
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
    fn a_part_is_carried_where_a_page_of_its_element_has_a_box_for_it() {
        let row = [
            at(1, "a", None),
            at(2, "b", None),
            at(3, "c", Some("Key terms")),
            at(4, "d", None),
            at(2, "e", Some("did you know")),
            at(2, "f", Some("Interview")),
            at(2, "g", Some("Something else")),
            at(2, "one", None),
            at(1, "h", None),
            at(1, "i", Some("appendix")),
            at(2, "j", Some("Key terms")),
            at(2, "k", Some("Did you know")),
        ];
        let (settled, whole) = settle(&row, &design(), &Within::default(), &[]);
        let on: Vec<Option<usize>> = settled.iter().map(|s| s.on).collect();
        assert_eq!(on, [0, 0, 0, 0, 0, 0, 0, 7, 8, 9, 9, 9].map(Some));
        // The terms stand on the first page wherever they are, with what is under them.
        let taken = |n: usize| settled[n].taken.as_ref().map(|t| t.on);
        assert_eq!((taken(2), settled[3].within, taken(3)), (Some(Some(0)), Some(2), None));
        assert_eq!(settled[2].taken.as_ref().unwrap().how.style["size"], 8);
        // Where the text comes to it, on the page that comes once, and in the text.
        assert_eq!([4, 5, 6].map(taken), [Some(None), Some(Some(1)), None]);
        assert!(settled[0].name.is_some() && settled[9].name.is_none());
        // An appendix has its own pages, which have no box for terms.
        assert_eq!([10, 11].map(taken), [None, Some(None)]);
        assert_eq!((whole.design(0), whole.design(1), whole.row.len()), ("text", "text", 2));
    }

    #[test]
    fn the_pages_of_an_element_go_by_its_level_before_its_depth() {
        let said = json!({
            "levels": ["part", "chapter", "section"],
            "others": ["preface", "Key terms"],
            "parts": {"preface": {"like": "chapter"}, "Key terms": {"like": "section"}},
            "pages": {"text": {"boxes": {"beside": {"carries": {"part": "Key terms"}, "outer": -90, "width": 80}}}},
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

    #[test]
    fn several_pages_that_come_once_share_the_parts_they_have_boxes_for() {
        let mut d = design();
        let then = json!({"page": "spread", "then": ["opening", "spread", "slide"]});
        d.uses.insert("level-1".into(), serde_json::from_value(then).unwrap());
        let interview = |n: &'static str| at(2, n, Some("Interview"));
        let (settled, _) =
            settle(&[at(1, "a", None), interview("b"), interview("c"), interview("d")], &d, &Within::default(), &[]);
        let on: Vec<_> = settled[1..].iter().map(|s| s.taken.as_ref().unwrap().on).collect();
        assert_eq!(on, [Some(0), Some(2), Some(2)]);
    }
}
