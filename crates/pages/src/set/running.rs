//! What a page says of itself: its number, and the names it stands under,
//! in the words a box has of its own.
//!
//! It is worked out when all pages are made, and has no part in how they are
//! made: so a page that only comes to have another number is the same page.
//! So are the numbers of pages that its text says (`leads.rs`).
//!
//! How a page is numbered is `numbered.rs`. In such words `{page}` is the number of the page, where it is shown,
//! `{pages}` how many
//! there are, `{title}`, `{subtitle}`, `{author}`, `{date}` and `{place}` those of the document,
//! `{affiliation}` and `{email}` those of its first author,
//! `{name}` the element whose pages these are, `{name-1}` the name so deep
//! that the page stands under and `{number-1}` its number, and `{name-scene}`
//! and `{number-scene}` those of the element that is of the level or the other
//! part with that id, or an other part that is like that level. Where one
//! begins on the page it is the first that does, else the one before. `@`
//! and a name is a word of the document's language, as before a figure.
//! Where all the fields in them come to nothing, nothing is printed.

use std::borrow::Cow;
use std::collections::HashMap;
use std::sync::Arc;

use super::filling::part_of;
use super::fitted::fitted;
use super::flow::{Flow, Of};
use super::leads::Numbers;
use super::lines::{Line, Measured, Room, Want};
use super::numbered::{self, Numbered};
use super::onward;
use super::paging::{Holds, Page, PageBox};
use super::source;
use crate::read::counting::Sign;
use crate::read::design::Design;
use crate::read::fields::{DEEP, Late, Whose, slots};
use crate::read::letters;
use crate::read::reading::{About, Element, Lane};
use crate::read::ready::Ready;
use crate::read::settings::{Align, Look, Pad, Said, over};
use crate::read::shapes::turned;
use crate::read::sheet::{BoxDesign, Rect};
use glaukopis_document::Says;
use glaukopis_document::kinds::OwnKind;

/// The style of words in a box of their own.
const STYLE: &str = "running";
/// One piece of some words.
#[derive(Debug, Clone, PartialEq)]
enum Part {
    Words(String),
    /// What is told of the document.
    Told(Says),
    /// What the page says.
    Late(Late),
}

/// The words of a box, as they are said, and how they look.
#[derive(Debug, Clone, PartialEq)]
pub struct Words {
    parts: Vec<Part>,
    pub look: Arc<Look>,
    lines: usize,
    /// The room between them and the edges of their box, and where they stand in what is left.
    pub pad: Pad,
    pub stands: Align,
    /// To so small a part of their size they are made smaller, where they have no room in their box.
    pub shrink: f64,
}

/// The words of a box as they stand on a page.
pub struct SetWords {
    pub set: Measured,
    /// Each with where it stands from the corner, in the measure of the words.
    pub lines: Vec<((f64, f64), Line)>,
    /// Where they stand on the page, and how large they are there of what they are said to be.
    pub corner: (f64, f64),
    pub scale: f64,
}

/// What one page says of itself.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Running {
    /// Its number as it is printed: nothing where it is not counted.
    pub page: String,
    /// How it is numbered, and whether the number is shown.
    pub numbered: Numbered,
    pub pages: usize,
    /// The element whose pages it is one of.
    pub on: Option<usize>,
    /// The elements it stands under, by how deep their names are.
    pub under: [Option<usize>; DEEP],
    /// The same by the levels of the document and then its other parts.
    pub divisions: Vec<Option<usize>>,
    /// Of the boxes on it by their names, the numbers of the pages that the next box of the same text and the one before
    /// it are on; of none where nothing says any.
    pub next: Arc<HashMap<Arc<str>, [String; 2]>>,
    /// The numbers of pages that the text says, those of the whole document.
    pub numbers: Arc<Numbers>,
    /// What the page that faces it has that reaches past the spine onto this one, which is drawn here too.
    pub facing: Option<Arc<Facing>>,
}

/// The boxes of the page that faces another that reach onto that one, with what that page says of itself: drawn so
/// much further to the left there than they stand on their own.
#[derive(Debug, Clone, PartialEq)]
pub struct Facing {
    pub page: Page,
    pub running: Running,
    pub left: f64,
}

impl Design {
    /// What is said of the words of its own that a box has: the style they are in, and what the box says over that.
    pub fn words_in(&self, of: &BoxDesign, own: &[OwnKind]) -> Said {
        let mut said = self.paragraph(STYLE, 0, own);
        over(&mut said, &of.style);
        said
    }
}

impl Running {
    /// What it says where only the pages can say something, in a box by its name.
    pub fn says<'a>(&'a self, flow: &'a Flow, late: &Late, name: &str) -> Cow<'a, str> {
        let next = |nth: usize| self.next.get(name).map_or("", |next| next[nth].as_str());
        let element = |whose: &Whose| {
            let n = match *whose {
                Whose::Pages => self.on,
                Whose::Deep(deep) => self.under[deep - 1],
                Whose::Division(nth) => self.divisions.get(nth).copied().flatten(),
            };
            flow.read.elements.get(n?)
        };
        match late {
            Late::PageOf(to) => self.numbers.say(to).into(),
            Late::Page if self.numbered.shown => self.page.as_str().into(),
            Late::Page => "".into(),
            Late::Pages => self.pages.to_string().into(),
            Late::Next => next(0).into(),
            Late::Previous => next(1).into(),
            // What stands for a name there, where that is said of it.
            Late::Name(whose) => element(whose)
                .map_or("", |e| {
                    let short = e.heading.as_ref().map(|(_, look)| look.short.trim()).filter(|short| !short.is_empty());
                    short.unwrap_or(&e.name).trim()
                })
                .into(),
            Late::Number(whose) => element(whose).and_then(|e| e.number.as_deref()).unwrap_or_default().trim().into(),
            Late::Count(n) => {
                let usual = || flow.read.counts.get(*n).map_or("", |count| count.number.as_str());
                self.numbers.counted(*n).unwrap_or_else(usual).into()
            }
        }
    }

    /// What it says in a line of something, in its order: nothing of one in which nothing waits for the pages.
    pub(crate) fn in_line<'a>(
        &'a self,
        flow: &'a Flow,
        of: Of,
        line: &Line,
        name: &'a str,
    ) -> impl Iterator<Item = Cow<'a, str>> + use<'a> {
        // What was measured has the places of all that waits too, and is there at once.
        let has = flow.text(of).is_some_and(|text| !text.ready.fields.is_empty());
        let read = has.then(|| source::as_read(flow, of)).flatten();
        let (from, to) = (line.start, line.end);
        let fields = read.into_iter().flat_map(|text| &text.ready.fields);
        let here = fields.filter(move |f| from <= f.range.start && f.range.end <= to);
        here.map(move |field| self.says(flow, &field.of, name))
    }

    /// A line with what the page says in it: the paragraph as it was read, so that
    /// its letters lead back, with no more of it measured than that line.
    /// Nothing of a line in which nothing waits for the pages.
    pub(crate) fn put_in(&self, flow: &Flow, of: Of, line: &Line, name: &str) -> Option<(Measured, Line)> {
        self.in_line(flow, of, line, name).next()?;
        let read = &source::as_read(flow, of)?.ready;
        let (ready, end) = read.with_said(&(line.start..line.end), |late| self.says(flow, late, name));
        let line = Line { end, next: end + line.next - line.end, ..*line };
        Some((Measured::of_line(ready, &line), line))
    }
}

impl Words {
    pub fn new(said: &str, design: &Design, of: &BoxDesign, about: &About) -> Arc<Words> {
        let mut style = design.words_in(of, &[]);
        if let Some(language) = &about.language {
            style.entry("language").or_insert_with(|| language.as_str().into());
        }
        let mut parts = Vec::new();
        let mut rest = said;
        let words = |of: &str| Part::Words(Sign::words(of, about.language.as_deref()));
        while let Some(begin) = rest.find('{') {
            let Some(end) = rest[begin..].find('}').map(|n| begin + n) else { break };
            let whose =
                |name: &str| Some(name).filter(|name| !name.is_empty()).and_then(|of| Whose::read(design, Some(of)));
            let field = match rest[begin + 1..end].trim() {
                "page" => Some(Part::Late(Late::Page)),
                "pages" => Some(Part::Late(Late::Pages)),
                "title" => Some(Part::Told(Says::Title)),
                "subtitle" => Some(Part::Told(Says::Subtitle)),
                "author" => Some(Part::Told(Says::Author)),
                "date" => Some(Part::Told(Says::Date)),
                "place" => Some(Part::Told(Says::Place)),
                "affiliation" => Some(Part::Told(Says::Affiliation)),
                "email" => Some(Part::Told(Says::Email)),
                "name" => Some(Part::Late(Late::Name(Whose::Pages))),
                "number" => Some(Part::Late(Late::Number(Whose::Pages))),
                said => {
                    let name = || said.strip_prefix("name-").and_then(whose).map(Late::Name);
                    name().or_else(|| said.strip_prefix("number-").and_then(whose).map(Late::Number)).map(Part::Late)
                }
            };
            // What is no field is words.
            let to = if field.is_some() { begin } else { end + 1 };
            if to > 0 {
                parts.push(words(&rest[..to]));
            }
            parts.extend(field);
            rest = &rest[end + 1..];
        }
        if !rest.is_empty() {
            parts.push(words(rest));
        }
        let (look, lines) = (Arc::new(design.look(&style)), said.lines().count().max(1));
        Arc::new(Words { parts, look, lines, pad: of.pad(), stands: of.stands, shrink: of.shrink })
    }

    /// How high they are, a line for each that was written.
    pub fn height(&self) -> f64 {
        let (up, down) = letters::reach(&self.look);
        up + down + (self.lines - 1) as f64 * self.look.line_spacing
    }

    /// What they say on a page; nothing where its fields do.
    pub(crate) fn said(&self, flow: &Flow, running: &Running) -> Option<String> {
        let mut out = String::new();
        let (mut fields, mut some) = (false, false);
        for part in &self.parts {
            let said = match part {
                Part::Words(words) => {
                    out.push_str(words);
                    continue;
                }
                Part::Told(says) => flow.read.about.says(*says).unwrap_or_default().into(),
                Part::Late(late) => running.says(flow, late, ""),
            };
            fields = true;
            some |= !said.trim().is_empty();
            out.push_str(said.trim());
        }
        (some || !fields).then_some(out)
    }

    /// The words on a page with their lines, each with where it stands in the
    /// box that has that room; made as much smaller as they must be to have
    /// it, where the box says so.
    pub fn set(&self, flow: &Flow, running: &Running, room: &Rect) -> Option<SetWords> {
        let said = self.said(flow, running)?;
        let mut ready = Ready::new(self.look.clone());
        ready.words(&said, &self.look, 0);
        let set = Measured::new(ready.done());
        let room = room.less(&self.pad);
        let (up, down) = letters::reach(&self.look);
        let found = fitted(self.shrink, |scale| {
            let (width, height) = (room.width / scale, room.height / scale);
            let rooms = [Room { x: 0.0, width }];
            let want = Want {
                start: 0,
                first: Some(0.0),
                beside: (0.0, 0.0),
                carry: Default::default(),
                rooms: &rooms,
                whole: &[],
                stop: None,
                more: 0,
            };
            let lines = set.lines(&want);
            let high = up + down + lines.len().saturating_sub(1) as f64 * self.look.line_spacing;
            let fits = high <= height + 0.01 && !lines.iter().any(Line::too_wide);
            let y = up + (height - high).max(0.0) * part_of(self.stands);
            let at = |n: usize, line: &Line| (line.room.x, y + n as f64 * self.look.line_spacing);
            (lines.iter().enumerate().map(|(n, line)| (at(n, line), *line)).collect(), fits)
        });
        Some(SetWords { set, lines: found.made, corner: (room.x, room.y), scale: found.scale })
    }
}

/// The first element with a name that begins in a box of a page, in the order the boxes are filled.
fn begins_in_boxes(flow: &Flow, page: &Page) -> Option<usize> {
    let read = &flow.read;
    let carried = page.boxes.iter().filter(|of| matches!(of.holds, Holds::Carried(_)));
    let mut things = carried.flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things);
    things.find_map(|put| {
        let Of::Item(item) = put.of else { return None };
        let element = read.items.get(item)?.element;
        let of = &read.elements[element];
        (of.items.start == item && of.level > 0 && !of.name.is_empty()).then_some(element)
    })
}

/// What every page says of itself.
pub fn of(flow: &Flow, pages: &[Page], design: &Design) -> Vec<Running> {
    let read = &flow.read;
    let mut numbered = numbered::of(read, pages, design).into_iter();
    // The elements with a name that stand in the running text, and those that are a division, by where they begin.
    let named = |e: &Element| e.level > 0 && !e.name.is_empty();
    let mut coming: Vec<(usize, &Element)> = read
        .elements
        .iter()
        .enumerate()
        .filter(|(_, e)| !e.apart && !e.in_own)
        .filter(|(_, e)| named(e) || e.is.as_ref().is_some_and(|is| slots(design, is).next().is_some()))
        .filter(|(_, e)| read.items.get(e.items.start).is_none_or(|i| i.lane == Lane::Text || e.pages.is_some()))
        .collect();
    // Notes at the end are elements too, which come last whatever they stand before.
    coming.sort_by_key(|(_, e)| e.items.start);
    let mut coming = coming.into_iter().peekable();
    let mut under = [None; DEEP];
    let mut divisions = vec![None; design.levels.len() + design.others.len()];
    let mut out = Vec::with_capacity(pages.len());
    for page in pages {
        // The first so deep that begins here holds for the page, the last for those after it.
        let mut here = under;
        let mut begun = [false; DEEP];
        let mut here_divisions = divisions.clone();
        let mut begun_divisions = vec![false; divisions.len()];
        while let Some((n, element)) = coming.next_if(|(_, e)| e.items.start < page.next.at.item) {
            // What it stands in is found in the tree, and not by what came before it.
            divisions.fill(None);
            for n in std::iter::successors(Some(n), |&n| read.elements[n].over) {
                for slot in read.elements[n].is.iter().flat_map(|is| slots(design, is)) {
                    if let Some(of) = divisions.get_mut(slot) {
                        of.get_or_insert(n);
                    }
                }
            }
            for ((here, begun), now) in here_divisions.iter_mut().zip(&mut begun_divisions).zip(&divisions) {
                if !*begun {
                    *here = *now;
                    *begun = *now == Some(n);
                }
            }
            if !named(element) {
                continue;
            }
            let deep = usize::from(element.level).min(DEEP) - 1;
            under[deep] = Some(n);
            under[deep + 1..].fill(None);
            if !begun[deep] {
                here[deep] = Some(n);
                for further in deep + 1..DEEP {
                    if !begun[further] {
                        here[further] = None;
                    }
                }
                begun[deep] = true;
            }
        }
        // A page that has nothing of the running text, but boxes that carry elements, as one laid by hand, stands under
        // the first of those that begins there.
        if page.text().all(|piece| piece.filled.things.is_empty())
            && let Some(first) = begins_in_boxes(flow, page)
        {
            here = [None; DEEP];
            for n in std::iter::successors(Some(first), |&n| read.elements[n].over) {
                let element = &read.elements[n];
                if named(element) {
                    here[usize::from(element.level).min(DEEP) - 1].get_or_insert(n);
                }
            }
        }
        let numbered = numbered.next().unwrap_or_default();
        let on = page.on;
        let page = numbered.label();
        let (numbers, next) = Default::default();
        let (under, divisions) = (here, here_divisions);
        out.push(Running { page, numbered, pages: pages.len(), on, under, divisions, next, numbers, facing: None });
    }
    let numbers = Arc::new(Numbers::of(flow, pages, |page| &out[page].page));
    out.iter_mut().for_each(|running| running.numbers = numbers.clone());
    let next = onward::next_to(flow, pages, |page| out[page].page.clone());
    out.iter_mut().zip(next).for_each(|(running, next)| running.next = Arc::new(next));
    if !design.single {
        let facing: Vec<_> = (0..pages.len()).map(|n| facing(pages, &out, n)).collect();
        out.iter_mut().zip(facing).for_each(|(running, facing)| running.facing = facing);
    }
    out
}

/// What of the page that faces one reaches onto it past the spine, where pages face each other: a page at the left
/// faces the one after it, and one at the right the one before.
fn facing(pages: &[Page], running: &[Running], n: usize) -> Option<Arc<Facing>> {
    const NEAR: f64 = 0.01;
    let (page, left) = (&pages[n], pages[n].number.is_multiple_of(2));
    let other = if left { n + 1 } else { n.checked_sub(1)? };
    let there = pages.get(other).filter(|there| there.number.is_multiple_of(2) != left)?;
    let reaches = |of: &&PageBox| {
        let (from, to) = across(of);
        if left { from < -NEAR } else { to > there.width + NEAR }
    };
    let boxes: Vec<PageBox> = there.boxes.iter().filter(reaches).cloned().collect();
    if boxes.is_empty() {
        return None;
    }
    let shown = Page { boxes, ..there.clone() };
    let running = Running { facing: None, ..running[other].clone() };
    Some(Arc::new(Facing { page: shown, running, left: if left { -page.width } else { there.width } }))
}

/// How far a box reaches to the left and the right on its page, turned as it is.
fn across(of: &PageBox) -> (f64, f64) {
    let Rect { x, y, width, height } = of.room;
    let mut points = vec![(x, y), (x + width, y), (x, y + height), (x + width, y + height)];
    if of.turn != 0.0 {
        turned(&mut points, (x + width / 2.0, y + height / 2.0), of.turn);
    }
    let xs = points.iter().map(|p| p.0);
    (xs.clone().fold(f64::INFINITY, f64::min), xs.fold(f64::NEG_INFINITY, f64::max))
}
