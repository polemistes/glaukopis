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
use super::sheet::{BoxDesign, Carries, Use};
use super::within::Within;
use crate::templates::GeneratedPart;

/// How many times it is settled what boxes name, where one that does is on the pages of what another names.
const AGAIN: usize = 12;

/// A box that names something.
#[derive(Debug, Clone, PartialEq)]
pub struct Given {
    pub carries: Carries,
    /// What it says of the letters in it.
    style: Said,
    /// It is there on a page at the left, and on one at the right.
    pub sides: [bool; 2],
}

/// The pages of an element, or of the document itself.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Pages {
    /// Which design they are made by: 0 for that of the document, or one that
    /// holds within the element ([`Within`]).
    pub by: usize,
    /// The design of its first page, and of those after it, the last for all the rest.
    pub designs: Vec<String>,
    pub begins: Option<Begins>,
    /// The number its first page has, and how its pages are numbered.
    pub count: Option<u32>,
    pub numbers: Option<String>,
    /// Of the document's own: where its text begins on pages of its own, and how the pages before it are numbered.
    pub front: Option<Front>,
    /// The boxes for pictures on those of its pages that come once, each with
    /// which page that is; and that of the rest.
    pub pictures: Vec<(usize, Said)>,
    pub pictures_after: Option<Said>,
    /// The boxes on each, as they are at either side.
    boxes: Vec<Vec<BoxDesign>>,
    /// Those of them that name something.
    given: Vec<Vec<Given>>,
    /// How many of them come before the last that was laid by hand, with it: a design of
    /// one page's own (`own` in `sheet.rs`), which is made though nothing is put on it.
    pub kept: usize,
}

/// The pages before the text of a document, numbered by themselves.
#[derive(Debug, Clone, PartialEq)]
pub struct Front {
    /// The element the text begins with, by its number in the row.
    pub text: usize,
    /// How the pages before it are numbered, by an example: `i`.
    pub numbers: String,
}

/// How something is carried by a box.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Taken {
    /// On which of the pages of its element; none where the text is to come to it.
    pub on: Option<usize>,
    /// What the box says of its letters.
    pub style: Said,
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
    /// Its name is carried by a box of the page it begins on.
    pub name: Option<Taken>,
    /// Where it has no pages of its own, the page that its name begins, as its level says.
    pub begins: Option<Begins>,
}

impl Pages {
    pub(super) fn of(design: &Design, by: usize, of: Option<&Use>) -> Pages {
        let designs = design.pages_of(of);
        let mut known: HashMap<&str, Vec<BoxDesign>> = HashMap::new();
        for name in &designs {
            let boxes = || design.boxes_of(name).into_iter().map(|b| b.1).collect();
            known.entry(name).or_insert_with(boxes);
        }
        let mut named: HashMap<&str, Vec<Given>> = HashMap::new();
        for name in &designs {
            named.entry(name).or_insert_with(|| given_on(design, name));
        }
        let given = designs.iter().map(|name| named[name.as_str()].clone()).collect();
        let boxes: Vec<Vec<BoxDesign>> = designs.iter().map(|name| known[name.as_str()].clone()).collect();
        let pictures = |on: usize| boxes[on].iter().filter(|b| b.carries == Carries::Picture).map(|b| b.style.clone());
        let last = designs.len() - 1;
        let kept = designs[..last].iter().rposition(|name| design.is_own(name)).map_or(0, |n| n + 1);
        Pages {
            by,
            kept,
            begins: of.and_then(|u| u.begins),
            count: of.and_then(|u| u.count),
            numbers: of.and_then(|u| u.numbers.clone()),
            front: None,
            pictures: (0..last).flat_map(|on| pictures(on).map(move |style| (on, style))).collect(),
            pictures_after: pictures(last).next(),
            designs,
            boxes,
            given,
        }
    }

    /// Which of its pages has a design by its number from the first: the last of them for all after it.
    pub fn nth(&self, n: usize) -> usize {
        n.min(self.designs.len() - 1)
    }

    /// Whether a page after the `on`th has a box for something; after the last of them come others like it.
    pub fn later(&self, on: usize, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        self.boxes.iter().skip((on + 1).min(self.boxes.len() - 1)).flatten().any(carries)
    }

    /// Whether the `nth` of them has a box for something.
    pub fn has_on(&self, nth: usize, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        self.boxes.get(nth).into_iter().flatten().any(carries)
    }

    /// Whether any of them has a box for something.
    pub fn any(&self, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        self.boxes.iter().flatten().any(carries)
    }

    /// Whether the `nth` of its pages, or one after it that comes once, has a box for something.
    pub fn once_from(&self, nth: usize, carries: impl Fn(&BoxDesign) -> bool) -> bool {
        self.boxes[..self.boxes.len() - 1].iter().skip(nth).flatten().any(carries)
    }

    /// The boxes on the `nth` of its pages that name something.
    pub fn given(&self, nth: usize) -> &[Given] {
        self.given.get(nth).map_or(&[], Vec::as_slice)
    }

    /// The boxes for a part on the pages that come once, and that of the rest.
    fn for_part(&self, names: &[&str]) -> (Vec<(usize, &BoxDesign)>, Option<&BoxDesign>) {
        let on = |on: usize| self.boxes[on].iter().find(|b| b.carries_part(names));
        let last = self.designs.len() - 1;
        ((0..last).filter_map(|n| Some((n, on(n)?))).collect(), on(last))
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
            let there = match out.iter_mut().find(|there| there.carries == of.carries) {
                Some(there) => there,
                None => {
                    out.push(Given { style: of.of_text(), carries: of.carries, sides: [false; 2] });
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
    let of_designs = named(settled, whole).map(|(_, of)| (&of.carries, &of.style));
    for (carries, style) in of_designs.chain(drawn.iter().map(|of| (&of.carries, &of.style))) {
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
    let mut given: HashMap<usize, Said> = HashMap::new();
    // What was named by a box that went when what had it was put into another.
    let mut barred: HashSet<usize> = HashSet::new();
    let mut at: Option<HashMap<&str, usize>> = None;
    for again in 0.. {
        let (settled, whole) = settle_with(row, design, within, &given);
        let mut found: HashMap<usize, Said> = HashMap::new();
        let of_designs = named(&settled, &whole).map(|(on, of)| (on, &of.carries, &of.style));
        let of_pages = drawn.iter().map(|of| (None, &of.carries, &of.style));
        for (on, carries, style) in of_designs.chain(of_pages) {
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
                found.entry(n).or_insert_with(|| style.clone());
            }
        }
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

/// The same where it is known which elements boxes name.
fn settle_with(
    row: &[Stretch],
    design: &Design,
    within: &Within,
    given: &HashMap<usize, Said>,
) -> (Vec<Settled>, Pages) {
    let all = design.uses.get(super::sheet::ALL);
    let mut whole = Pages::of(design, 0, all);
    // Where the pages before the text are numbered by themselves, the text begins on pages of its own.
    let front = all.and_then(|u| u.front.as_deref()).filter(|form| !form.trim().is_empty());
    let text = front.and_then(|_| row.iter().position(begins_the_text));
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
        if let Some(style) = given.get(&n) {
            here.taken = Some(Taken { on: None, style: style.clone() });
            (here.given, here.within) = (true, Some(n));
            out.push(here);
            continue;
        }
        here.within = carried_with;
        if carried_with.is_some() {
            out.push(here);
            continue;
        }
        let level = (stretch.is.is_none() && stretch.name.is_some()).then_some(stretch.level);
        let by = within.nth(n);
        let holds = within.design(by).unwrap_or(design);
        // What says something of its pages has some of its own: as those that go on where it stands.
        let own = (within.has_pages(n) || text == Some(n)).then(|| {
            let about = here.on.and_then(|m| out[m].pages.as_ref()).unwrap_or(&whole);
            let last = about.designs.last().cloned().unwrap_or_default();
            Use { page: last.clone(), then: vec![last], ..Use::default() }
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
            (Some(used), Some(own)) if used.page.trim().is_empty() => Some(used.over(&own)),
            // Where its level says where it begins and nothing of its pages, it has none of its own, and its name begins there.
            (Some(used), None) if only_begins(&used) => {
                here.begins = used.begins.filter(|begins| *begins >= Begins::Page);
                None
            }
            (used, own) => used.or(own),
        };
        // It is numbered from 1, as the document's pages are, and begins as a book's text does where nothing else is said.
        let used = used.map(|used| match text == Some(n) {
            true => Use {
                count: used.count.or(Some(1)),
                numbers: used.numbers.or_else(|| all.and_then(|u| u.numbers.clone())).or_else(|| Some("1".into())),
                begins: used.begins.or(Some(if design.single { Begins::Page } else { Begins::Right })),
                ..used
            },
            false => used,
        });
        if let Some(used) = used {
            let pages = Pages::of(holds, by, Some(&used));
            if stretch.may_be_numbered() {
                here.name = pages.boxes[0]
                    .iter()
                    .find(|b| b.carries == Carries::Name)
                    .map(|b| Taken { on: Some(0), style: b.style.clone() });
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
            here.taken = taken.map(|(on, of)| Taken { on, style: of.of_text() });
            here.within = here.taken.is_some().then_some(n);
        }
        out.push(here);
    }
    // Where nothing stands before the text, nothing is numbered by itself.
    whole.front = text
        .filter(|&n| n > 0 && out[n].on == Some(n))
        .zip(front)
        .map(|(text, numbers)| Front { text, numbers: numbers.to_owned() });
    (out, whole)
}

/// Whether what is said of the pages of an element says nothing but where it begins.
fn only_begins(used: &Use) -> bool {
    let Use { page, then, begins: _, count, numbers, front } = used;
    page.trim().is_empty() && then.is_empty() && count.is_none() && numbers.is_none() && front.is_none()
}

/// Whether the document's own text begins with an element: it is no part of another kind than the text, as a preface or
/// a contents is, nor stands in one, and has something to print. A chapter that is one by its kind is of the text.
fn begins_the_text(stretch: &Stretch) -> bool {
    !stretch.is_other() && (stretch.name.is_some() || !stretch.blocks.is_empty())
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
                "slide": {"boxes": {"picture": {"carries": "picture"}}}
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
        static NAME: std::sync::OnceLock<Vec<crate::document::Inline>> = std::sync::OnceLock::new();
        let name = NAME.get_or_init(|| vec![crate::document::fixtures::text("A name")]).as_slice();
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
        assert_eq!(settled[2].taken.as_ref().unwrap().style["size"], 8);
        // Where the text comes to it, on the page that comes once, and in the text.
        assert_eq!([4, 5, 6].map(taken), [Some(None), Some(Some(1)), None]);
        assert!(settled[0].name.is_some() && settled[9].name.is_none());
        assert_eq!(settled[7].pages.as_ref().unwrap().pictures.len(), 1);
        // An appendix has its own pages, which have no box for terms.
        assert_eq!([10, 11].map(taken), [None, Some(None)]);
        assert_eq!(whole.designs, ["text", "text"]);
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
        let page = |name: &str| settled[of(name)].pages.as_ref().map_or("", |p| p.designs[0].as_str());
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
