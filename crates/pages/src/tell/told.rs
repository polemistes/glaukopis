//! What the window is told of the pages of a document before they are
//! drawn: how many there are and how large, what number each has in print, a
//! stamp for each, and what the writer is to know of them. The other side of
//! it is `src/lib/api/pages.ts`.
//!
//! A stamp is made of all that is drawn on a page and of nothing else: not of
//! which page it is, nor of where in the document its things are. So a page
//! that has only been moved keeps its stamp, one that was made again and came
//! out as it was has it too, and a child that was ended and begun anew gives
//! the same ones. **Whatever `drawing.rs` comes to draw is to have its part in
//! [`stamp`]**; what is said of a box or of a thing is taken apart there name
//! by name, so that something new there cannot be forgotten.

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use typst::text::Font;

use super::laying::{PageLaid, laid_of};
use crate::read::adjusting::{NumbersAt, NumbersHold};
use crate::read::behind::Behind;
use crate::read::design::PageNumbers;
use crate::read::fonts::{Carrying, FOR_FORMULAS, Whose, fonts};
use crate::read::order::Is;
use crate::read::picture::Framed;
use crate::read::reading::{Element, Item, Place, Step, Text, What};
use crate::read::ready::InFonts;
use crate::read::scripts;
use crate::read::settings::{Look, key_of};
use crate::read::shapes::{Node, Run, Shape};
use crate::read::sheet::{ALL, BoxDesign, Fit, Rect, Waits};
use crate::set::along;
use crate::set::book::Book;
use crate::set::flow::{Flow, Numbers, Of, Put, Stands};
use crate::set::keeping::Why;
use crate::set::lines::{Line, SAME_ROOM};
use crate::set::numbered::{self, By, LEVELS, first_level};
use crate::set::paging::{Holds, Page, PageBox, is_left, passed_before_all};
use crate::set::running::Running;
use crate::set::same::{self, Set};
use crate::set::source::{self, Spot};
use glaukopis_base::tr;
use glaukopis_document::numberings::{NumberPosition, patterned};

/// What is known of a page before it is drawn. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageOf {
    /// Another where anything that is seen on the page is another. No more
    /// than JavaScript can hold whole.
    pub stamp: u64,
    pub width: f64,
    pub height: f64,
    /// Where it is folded, from its left edge.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub folds: Vec<f64>,
    /// So far past its edges it is printed, to be cut; nothing where it is not.
    #[serde(default, skip_serializing_if = "is_nought")]
    pub past: f64,
    /// Its number as it is printed; empty where its pages have none.
    pub label: String,
    /// The element whose pages these are, where that has pages of its own.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub on: Option<String>,
    /// What it is among the pages it is one of, where it can be laid by hand (`laying.rs`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub laid: Option<PageLaid>,
    /// What was adjusted by hand and acts on it, by the ids of the adjustments.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub adjusted: Vec<String>,
    /// Where its running text begins, where it has any: what the pages are
    /// kept by, when the writer has them kept (`keeping.rs`).
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub begins: Option<Spot>,
    /// Paragraphs on it set a line shorter or longer than they would be, so
    /// that it ends where it is to.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub given: Vec<Given>,
    /// The pages are kept, and this one does not begin where a page began
    /// then, or that page had another number.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub moved: bool,
    /// The boxes on it of which nothing is seen on paper, which the window shows as frames.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub waits: Vec<Waiting>,
    /// How it is numbered (`numbered.rs`).
    pub numbers: NumbersOf,
}

/// How a page is numbered, as the window shows it where its number is taken.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NumbersOf {
    pub shown: bool,
    pub counted: bool,
    /// Its number as a count, which it has though it is not counted.
    pub number: u32,
    /// How that is written, by an example.
    pub written: String,
    /// The last said of what holds on it.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub by: Option<By>,
    /// The outermost element over its first letter that is a level or an other part, by its id, and what that is.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub within: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub is: Option<String>,
}

/// A place where something is said of the numbers of pages.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NumbersTold {
    pub by: By,
    /// The first page it holds on, counted from 1.
    pub page: usize,
    /// The element that begins there, where it is said of one or of what one is.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub element: Option<String>,
    pub said: PageNumbers,
    /// Of an adjustment, where it holds.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub holds: Option<NumbersHold>,
    /// How the pages it begins on and the two after it are numbered there: `i, ii, iii`.
    pub shows: String,
}

/// A box that is there and of which nothing is seen on paper: by its name, where it stands, and how far it is turned.
/// It waits for an image or an element, or there is nothing in it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Waiting {
    pub name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub waits: Option<Waits>,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    #[serde(default, skip_serializing_if = "is_nought")]
    pub turn: f64,
}

/// A paragraph set a line shorter or longer than it would be.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Given {
    /// Its first letter.
    pub at: Spot,
    /// So many lines more, or fewer.
    pub lines: i32,
    pub why: Why,
}

/// Something the writer is to know of the pages.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "lowercase")]
pub enum Trouble {
    /// The file of a picture is not there, or cannot be shown, and its place
    /// is left grey. One that the design holds has no place in a text, and is
    /// told of once, by the first page that has it.
    Picture {
        page: usize,
        name: String,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        place: Option<Place>,
    },
    /// A box has more to carry than it has room for, and nothing after it takes the rest. Of the running text where
    /// a page has no box for it, nor any that comes after it, the box has no name: from there it is not printed.
    Over {
        page: usize,
        #[serde(rename = "box")]
        name: String,
        /// What it contains, the element or the picture, by its id (`on_pages.rs`).
        #[serde(default, skip_serializing_if = "Option::is_none")]
        contains: Option<String>,
        /// So many lines of that are left over, and so many pictures and tables; a word is wider than its line.
        #[serde(default)]
        lines: usize,
        #[serde(default)]
        others: usize,
        #[serde(default)]
        wide: bool,
    },
    /// A page breaks a rule of how pages end, at a place in the text: one of the least lines anywhere, the
    /// others where something adjusted by hand on it, or on the one before or after it, has it do so; `room`
    /// is how much more the page would need for it to be kept, where that is known (`on_pages.rs`).
    Broken {
        page: usize,
        rule: super::on_pages::Rule,
        place: Place,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        room: Option<f64>,
    },
    /// Something of the running text that nothing can hold stands past the foot of its page all the same, or a table
    /// turned a quarter whose head and first row are higher than the page is wide stands past its side, or a formula
    /// that is not to be made smaller is wider than its box, whichever that is: what it is, and its place
    /// (`on_pages.rs`).
    Past {
        page: usize,
        thing: super::on_pages::Thing,
        place: Place,
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        turned: bool,
        /// It is a formula that is wider than its box, and stands past the side of that.
        #[serde(default, skip_serializing_if = "std::ops::Not::not")]
        wide: bool,
    },
    /// An image on the page `by` reaches over the fold onto text of another part on the page that faces it: the page of
    /// that text, and the place of the first of it (`on_pages.rs`).
    Covered { page: usize, by: usize, place: Place },
    /// A font that is not there, and what is set in its place.
    Font { family: String, instead: String },
    /// Letters that a font has not, the first of them, and the fonts they are set in; and the scripts that all of them are
    /// of, each by the four letters that Unicode has for it, for which another font can be chosen. A sign of no script has
    /// none, and nor have the letters of a formula, which no font for a script is for.
    Letters {
        family: String,
        letters: String,
        set_in: Vec<String>,
        #[serde(default, skip_serializing_if = "Vec::is_empty")]
        scripts: Vec<String>,
    },
    /// A work that is cited and nothing is known of, by its id.
    Work { id: String },
    /// What else was said while the document was read.
    Said { words: String },
}

/// A font that pages are set in, or that letters which another has not are
/// set in, where it does not come with Glaukopis.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct FontUsed {
    pub family: String,
    pub whose: Whose,
    /// The files of it that the document lacks, and is to carry: of a font of the computer.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub files: Vec<PathBuf>,
    /// Its maker does not let it be handed on: it is carried only where the writer says so.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub restricted: bool,
    /// The size of its largest file, carried or not, in bytes; nothing of one that comes with Glaukopis.
    #[serde(default, skip_serializing_if = "is_no_bytes")]
    pub largest: u64,
}

fn is_no_bytes(bytes: &u64) -> bool {
    *bytes == 0
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PagesMade {
    pub pages: Vec<PageOf>,
    /// No page faces another.
    pub single: bool,
    /// The first page stands at the left, and the book is bound at the right (`Design`).
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub first_left: bool,
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub bound_right: bool,
    pub trouble: Vec<Trouble>,
    /// The fonts they are set in, by name, and those of the computer or the
    /// document that letters which a font has not are set in; not what
    /// stands in for one that is not there.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub fonts: Vec<FontUsed>,
    /// What was asked for in surroundings that are no more, or of what is gone, by its id: it does nothing now.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub asleep: Vec<String>,
    /// What elements without a name are called, by their ids: the division that each is, or what is said by the fields
    /// that stand in it, as the title in a box.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub called: BTreeMap<String, String>,
    /// The elements and the pictures that boxes name, by their ids: the first
    /// and the last page that each stands on in such a box, counted from 1.
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub boxed: BTreeMap<String, (usize, usize)>,
    /// The ties made by hand that do not hold (`ties.rs`).
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub untied: Vec<crate::set::ties::Untied>,
    /// Every place where something is said of the numbers of pages that holds on some page, in the order of the pages.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub numbering: Vec<NumbersTold>,
}

fn is_nought(length: &f64) -> bool {
    *length == 0.0
}

/// The boxes of a page of which nothing is seen on paper: those that wait; that are to be there though nothing is in them;
/// that a page laid by hand has for a text that does not come so far; and that of the number of the page, where this is not
/// shown. Where one of a number stands is asked for once for all pages where it stands alike (`known`).
fn waiting(book: &Book, page: &Page, running: &Running, known: &mut HashMap<u64, Option<Rect>>) -> Vec<Waiting> {
    let flow = &book.flow;
    let own = page.design.as_deref().is_some_and(|name| book.design_of(page).is_own(name));
    let mut numberless = |of: &PageBox| match &of.holds {
        Holds::Same(same) if page.shows(same, flow) && same.lacks_number(flow, of, running) => {
            let mut h = DefaultHasher::new();
            (same.mark, format!("{:?}", same.away)).hash(&mut h);
            room_of(&of.room, &mut h);
            let room = || same.without_number(flow, of, running).map(|of| of.room);
            *known.entry(h.finish()).or_insert_with(room)
        }
        _ => None,
    };
    page.boxes.iter().filter_map(|of| waits(of, own, numberless(of))).collect()
}

/// Neither a ground nor a line about it is seen of a box.
fn is_bare(of: &Look) -> bool {
    of.ground.is_none() && of.border.is_none()
}

/// One of them; `numberless` is where that of a number stands which is not shown.
fn waits(of: &PageBox, own: bool, numberless: Option<Rect>) -> Option<Waiting> {
    let Rect { x, y, width, height } = numberless.unwrap_or(of.room);
    // Of a text that is the same on every page the ground is printed only with that, or where the box is to be there.
    let bare = match of.holds {
        Holds::Same(_) => numberless.is_some() && (!of.stays || is_bare(&of.look)),
        _ => of.holds.pieces().is_empty() && is_bare(&of.look),
    };
    let bare = bare && width > 0.0 && height > 0.0;
    let is_there = of.waits.is_some() || bare && (of.stays || numberless.is_some() || own && of.named.is_some());
    is_there.then(|| Waiting { name: of.name.to_string(), waits: of.waits, x, y, width, height, turn: of.turn })
}

/// The words of an element that is one paragraph with fields, of which any says something: nothing of one that has what
/// only the pages can say, since that is another on each.
fn said_in(book: &Book, element: &Element) -> Option<String> {
    let [Item { what: What::Text(Text { ready, .. }), .. }] = book.flow.read.items.get(element.items.clone())? else {
        return None;
    };
    (ready.says == Some(true) && ready.fields.is_empty()).then(|| ready.text.trim().to_owned())
}

/// What is told of the pages of a book; `said` is what there is to say of it besides.
pub fn told(book: &Book, said: &[String]) -> PagesMade {
    let numbered = Numbered::of(book);
    let mut known = HashMap::new();
    let one = |(n, (page, running)): (usize, (&Page, &Running))| PageOf {
        stamp: stamp(&book.flow, page, running),
        width: page.width,
        height: page.height,
        folds: page.folds.clone(),
        past: page.past,
        label: if numbered.is(page) { running.page.clone() } else { String::new() },
        on: page.on.and_then(|n| book.flow.read.elements[n].id.as_deref().map(str::to_owned)),
        laid: laid_of(book, n),
        adjusted: Vec::new(),
        begins: begins(book, page),
        given: given(book, page),
        moved: moved(book, page),
        waits: waiting(book, page, running, &mut known),
        numbers: numbers_of(book, page, running),
    };
    let pages = book.pages.iter().zip(&book.running).enumerate().map(one).collect();
    let nameless = book.flow.read.elements.iter().filter(|e| e.name.trim().is_empty());
    let called = nameless.filter_map(|e| {
        let division = |is: &Is| book.design.called(&is.id, book.flow.read.about.language.as_deref());
        Some((e.id.as_deref()?.to_owned(), e.is.as_ref().map(division).or_else(|| said_in(book, e))?))
    });
    let (fonts, of_fonts) = fonts_of(book);
    PagesMade {
        pages,
        single: book.design.single,
        first_left: book.design.first_left,
        bound_right: book.design.bound_right,
        trouble: trouble(book, of_fonts, said),
        fonts,
        asleep: asleep(book),
        called: called.collect(),
        boxed: boxed(book),
        untied: crate::set::ties::untied(book),
        numbering: numbering(book),
    }
}

/// How a page is numbered, for the window.
fn numbers_of(book: &Book, page: &Page, running: &Running) -> NumbersOf {
    let read = &book.flow.read;
    let numbered::Numbered { shown, counted, number, written, by, .. } = running.numbered.clone();
    let first = read.items.get(page.from.at.item).map(|item| item.element);
    let over = std::iter::successors(first, |&n| read.elements[n].over);
    let within = over.filter(|&n| read.elements[n].is.is_some()).last().map(|n| &read.elements[n]);
    NumbersOf {
        shown,
        counted,
        number,
        written,
        by,
        within: within.and_then(|e| e.id.as_deref().map(str::to_owned)),
        is: within.and_then(|e| e.is.as_ref()).map(|is| is.id.to_string()),
    }
}

/// Where something is said of the numbers of pages, by the first page each holds on.
fn numbering(book: &Book) -> Vec<NumbersTold> {
    let read = &book.flow.read;
    let mut out: Vec<NumbersTold> = Vec::new();
    for (n, running) in book.running.iter().enumerate() {
        let here = &running.numbered;
        for by in &here.begun {
            if out.iter().any(|told| told.by == *by) {
                continue;
            }
            let (said, holds, element) = match by {
                By::Design { key } => {
                    let is = |e: &crate::read::reading::Element| e.is.as_ref().is_some_and(|is| *is.id == **key);
                    let element = match key.as_str() {
                        ALL => None,
                        LEVELS => first_level(read),
                        _ => read.elements.iter().position(is),
                    };
                    (book.design.numbering.get(key).cloned().unwrap_or_default(), None, element)
                }
                By::Adjusted { id } => {
                    let Some(one) = read.numbering.iter().find(|one| one.id == *id) else { continue };
                    let element = match one.at {
                        NumbersAt::Element(element) => Some(element),
                        NumbersAt::Letter(..) => None,
                    };
                    (one.said.clone(), Some(one.holds), element)
                }
            };
            let from = said.from.unwrap_or(here.number);
            let shows: Vec<String> = (from..from + 3).map(|k| numbered::written(&here.written, k)).collect();
            out.push(NumbersTold {
                by: by.clone(),
                page: n + 1,
                element: element.and_then(|e| read.elements[e].id.as_deref().map(str::to_owned)),
                said,
                holds,
                shows: shows.join(", "),
            });
        }
    }
    out
}

/// A place in the writer's text, of a thing in the row and how far into its
/// text: none of what the program made, which the window cannot follow.
fn spot_of(book: &Book, item: usize, at: usize) -> Option<Spot> {
    let there = book.flow.read.items.get(item)?;
    let place = &there.place;
    if there.note.is_some() || place.element.is_none() || place.steps.iter().any(|s| matches!(s, Step::Made(_))) {
        return None;
    }
    let at = match &there.what {
        What::Text(text) => text.ready.source(at),
        _ => 0,
    };
    Some(Spot { place: place.clone(), at })
}

/// Where the running text of a page begins.
fn begins(book: &Book, page: &Page) -> Option<Spot> {
    let from = &page.from;
    if page.is_left_empty() || page.follows.is_some() || from.held.is_some() || book.flow.is_done(&from.at) {
        return None;
    }
    spot_of(book, from.at.item, from.at.at)
}

/// The paragraphs on a page that were given a line.
fn given(book: &Book, page: &Page) -> Vec<Given> {
    let one = |&(item, lines, why): &(usize, i32, Why)| Some(Given { at: spot_of(book, item, 0)?, lines, why });
    page.given.iter().filter_map(one).collect()
}

/// The pages are kept, and a page does not begin where a page of its number began then.
fn moved(book: &Book, page: &Page) -> bool {
    let kept = &book.flow.read.kept;
    let (at, number) = ((page.from.at.item, page.from.at.at), page.number);
    !kept.is_empty() && begins(book, page).is_some() && !kept.iter().any(|k| (k.item, k.at) == at && k.page == number)
}

/// On which pages each thing stands that boxes name.
fn boxed(book: &Book) -> BTreeMap<String, (usize, usize)> {
    let mut out: BTreeMap<String, (usize, usize)> = BTreeMap::new();
    for page in &book.pages {
        let holding = page.boxes.iter().filter(|of| match &of.holds {
            Holds::Same(same) => same.items(&book.flow).next().is_some(),
            holds => !holds.pieces().is_empty(),
        });
        for id in holding.filter_map(|of| of.named.as_deref()) {
            out.entry(id.to_owned()).or_insert((page.number, page.number)).1 = page.number;
        }
    }
    out
}

/// What was said of places and does nothing: what came to nothing as the
/// document was read, and what was asked of lines in a room of another width
/// than theirs is now.
fn asleep(book: &Book) -> Vec<String> {
    let read = &book.flow.read;
    let mut out = read.asleep.clone();
    if read.asked.is_empty() {
        return out;
    }
    let mut awake = vec![false; read.asked.len()];
    let things = book.pages.iter().flat_map(|page| &page.boxes).flat_map(|of| of.holds.pieces());
    for put in things.flat_map(|piece| &piece.filled.things) {
        let Stands::Line(line) = &put.what else { continue };
        let element = &read.items[put.of.item()].place.element;
        for (asked, awake) in read.asked.iter().zip(&mut awake) {
            let has = line.start <= asked.middle && (asked.middle < line.next || line.end_of_paragraph);
            if !*awake && has && asked.place.element == *element {
                let is = source::place_of(&book.flow, put.of).is_some_and(|place| place == asked.place);
                *awake = is && (line.wide - asked.width).abs() < SAME_ROOM;
            }
        }
    }
    out.extend(read.asked.iter().zip(awake).filter(|(_, awake)| !awake).map(|(asked, _)| asked.id.clone()));
    out
}

/// The stamp of one page of a book, by its place among them.
pub fn stamp_of(book: &Book, n: usize) -> u64 {
    stamp(&book.flow, &book.pages[n], &book.running[n])
}

/// Which of the designs of pages print the number of the page.
struct Numbered<'a> {
    book: &'a Book,
    designs: HashMap<(usize, &'a str), bool>,
}

impl<'a> Numbered<'a> {
    fn of(book: &'a Book) -> Numbered<'a> {
        let read = &book.flow.read;
        let all = read.elements.iter().filter_map(|e| e.pages.as_ref()).chain([&read.pages]);
        let mut designs: HashMap<(usize, &str), bool> = HashMap::new();
        // Of the elements that boxes show, those that say it.
        let saying = same::saying_the_number(&book.flow);
        let is_saying = |of: &BoxDesign| of.carries.element().is_some_and(|id| saying.contains(id));
        for pages in all {
            let design = read.design(pages).unwrap_or(&book.design);
            for name in pages.row.iter().map(|one| &one.design) {
                let boxes = || design.boxes_of(name).into_iter();
                let says = || boxes().any(|(_, of)| is_saying(&of));
                designs.entry((pages.by, name)).or_insert_with(says);
            }
        }
        Numbered { book, designs }
    }

    /// The pages of the element that a page is of have their numbers printed, though not every one of them.
    fn is(&self, page: &Page) -> bool {
        let read = &self.book.flow.read;
        let own = page.on.and_then(|n| read.elements[n].pages.as_ref()).unwrap_or(&read.pages);
        own.row.iter().any(|one| self.designs.get(&(own.by, one.design.as_str())) == Some(&true))
    }
}

/// So many letters are told of those that a font has not: one more than the
/// window shows, so that it knows whether there are more.
const LETTERS: usize = 13;

/// What was asked for of the fonts of a book, by its name in small letters: the
/// faces it was set in, and the letters it has not with the fonts that they are
/// set in. Those fonts are there too, as asked for or not, with the faces of them
/// that the letters were set in, so that the document carries them.
#[derive(Default)]
struct Asked {
    name: String,
    asked: bool,
    /// It was asked for by formulas, and is not there, or is not made for them.
    not_for_formulas: bool,
    faces: Vec<Font>,
    letters: BTreeSet<char>,
    set_in: BTreeSet<String>,
    scripts: BTreeSet<&'static str>,
}

#[derive(Default)]
struct AllAsked(BTreeMap<String, Asked>);

impl AllAsked {
    fn of(&mut self, family: &str) -> &mut Asked {
        let name = family.trim();
        self.0.entry(name.to_lowercase()).or_insert_with(|| Asked { name: name.to_owned(), ..Asked::default() })
    }

    /// Takes in letters of a font, which may stand in for those of another that was asked for.
    fn add(&mut self, font: &Font, asked: Option<&str>, letters: impl Iterator<Item = char>) {
        let set_in = font.info().family.as_str();
        let set = self.of(set_in);
        set.asked |= asked.is_none();
        if !set.faces.contains(font) {
            set.faces.push(font.clone());
        }
        let Some(asked) = asked else { return };
        let asked = self.of(asked);
        asked.asked = true;
        for letter in letters.filter(|letter| !letter.is_whitespace()) {
            asked.letters.insert(letter);
            asked.set_in.insert(set_in.to_owned());
        }
    }
}

/// The fonts that a book is set in, and what there is to say of them.
fn fonts_of(book: &Book) -> (Vec<FontUsed>, Vec<Trouble>) {
    let there = fonts();
    let mut all = AllAsked::default();
    book.flow.texts(&mut |text| {
        for (n, face) in text.shaped.faces.iter().enumerate() {
            let clusters = text.shaped.clusters.iter().filter(|cluster| usize::from(cluster.face) == n);
            let variant = clusters.clone().next().map(|of| text.ready.pieces[usize::from(of.piece)].look.variant());
            let letters = clusters.filter_map(|of| text.ready.text.get(of.start..of.end));
            // Nothing is asked of those that are of the font itself, which are the most.
            let borrowed: BTreeSet<&str> = letters.filter(|_| face.asked.is_some()).collect();
            // A letter is of another font for the rest of its word, or for an accent over it: what the font has not is
            // told alone, and the script of the accent is that of its letter.
            let asked = face.asked.as_deref().zip(variant);
            let lacks = |letter: &char| {
                asked.is_some_and(|(family, variant)| !letter.is_whitespace() && there.lacks(family, variant, *letter))
            };
            let lacking = borrowed.iter().flat_map(|of| of.chars()).filter(lacks);
            all.add(face.font.font(), face.asked.as_deref(), lacking);
            if let Some(asked) = &face.asked {
                let of = borrowed.iter().filter(|of| of.chars().any(|letter| lacks(&letter)));
                all.of(asked).scripts.extend(of.filter_map(|of| scripts::code_of(of)));
            }
        }
    });
    book.flow.formulas(&mut |InFonts { asked, faces }| {
        let is_there = there.is_for_formulas(asked);
        all.of(asked).not_for_formulas |= !is_there;
        let family = if is_there { asked } else { FOR_FORMULAS };
        for (font, letters) in faces {
            let other = !font.info().family.eq_ignore_ascii_case(family);
            all.add(font, other.then_some(family), letters.chars());
        }
    });
    let asides = &book.flow.read.asides;
    // Of the numbers in a margin and over a line, which are not among what is measured: the font of their look, and that for
    // the script of what is printed with them.
    let numberings = book.flow.read.numbered.numberings();
    for (of, look) in numberings.iter().zip(&asides.numbers).filter(|(of, _)| of.position() != NumberPosition::Text) {
        let printed = patterned(of.text.as_deref(), of.form.as_deref().unwrap_or_default(), |_| "");
        all.of(&look.font.family).asked = true;
        printed.chars().for_each(|letter| all.of(look.font.of(letter)).asked = true);
    }
    let (mut used, mut said) = (Vec::new(), Vec::new());
    for Asked { name: family, asked, not_for_formulas, faces, letters, set_in, scripts } in all.0.into_values() {
        if not_for_formulas {
            said.push(Trouble::Font { family: family.clone(), instead: FOR_FORMULAS.to_owned() });
        }
        if !asked && faces.is_empty() {
            continue;
        }
        let Some(whose) = there.whose(&family) else {
            let instead = there.set_in(&family).first.clone();
            said.push(Trouble::Font { family, instead });
            continue;
        };
        // What only stands in for letters is told of by what it stands in for.
        if !asked && whose == Whose::Glaukopis {
            continue;
        }
        let carrying = there.files_of(&family, &faces, asked);
        if !letters.is_empty() {
            let letters = letters.iter().take(LETTERS).collect();
            let scripts = scripts.into_iter().map(str::to_owned).collect();
            let set_in = set_in.into_iter().collect();
            said.push(Trouble::Letters { family: family.clone(), letters, set_in, scripts });
        }
        let Carrying { files, restricted, largest } = carrying;
        used.push(FontUsed { family, whose, files, restricted, largest });
    }
    (used, said)
}

fn trouble(book: &Book, of_fonts: Vec<Trouble>, said: &[String]) -> Vec<Trouble> {
    let mut out = Vec::new();
    // What is the same on every page is told of once, by the first page where it has no room; what is in it, by the first
    // that has it.
    let mut rooms = same::Rooms::new(&book.flow);
    let (mut full, mut looked_at): (BTreeSet<&str>, BTreeSet<&str>) = Default::default();
    let mut gone: HashSet<String> = HashSet::new();
    for (page, running) in book.pages.iter().zip(&book.running) {
        for of in &page.boxes {
            if let Holds::Same(there) = &of.holds
                && !full.contains(&*there.id)
                && page.shows(there, &book.flow)
                && let Some(Set { flow, of }) = rooms.set(there, of, running, looked_at.contains(&*there.id))
            {
                if of.over {
                    full.insert(&there.id);
                    out.push(super::on_pages::over(&flow, page, &of));
                }
                if looked_at.insert(&there.id) {
                    out.extend(pictures_gone(&flow, page, &of));
                }
            }
            if of.over {
                out.push(super::on_pages::over(&book.flow, page, of));
            }
        }
        let before = || passed_before_all(&book.flow, &book.design).filter(|_| page.number == 1);
        let is_told = |&first: &usize| is_left(&book.flow, &book.design, first);
        if let Some(first) = page.boxless.or_else(before).filter(is_told) {
            let contains =
                book.flow.read.items.get(first).and_then(|item| item.place.element.as_deref().map(str::to_owned));
            let (name, lines, others, wide) = (String::new(), 0, 0, false);
            out.push(Trouble::Over { page: page.number, name, contains, lines, others, wide });
        }
        out.extend(page.boxes.iter().flat_map(|of| pictures_gone(&book.flow, page, of)));
        out.extend(grounds_gone(&book.flow, page, &mut gone));
    }
    out.extend(super::on_pages::past(&book.flow, &book.pages));
    out.extend(super::on_pages::covered(book));
    out.extend(of_fonts);
    let read = &book.flow.read;
    out.extend(read.missing.iter().map(|id| Trouble::Work { id: id.clone() }));
    out.extend(read.said.iter().chain(said).map(|words| Trouble::Said { words: words.clone() }));
    // Known only when all pages are made.
    let astray = book.running.first().map_or(0, |running| running.numbers.astray);
    if astray > 0 {
        out.push(Trouble::Said { words: tr!("core-pages-nowhere", count = astray) });
    }
    out
}

/// The pictures in a box whose files are not there, or cannot be shown.
fn pictures_gone(flow: &Flow, page: &Page, of: &PageBox) -> Vec<Trouble> {
    let things = of.holds.pieces().iter().flat_map(|piece| &piece.filled.things);
    let gone = things
        .filter(|put| matches!(put.what, Stands::Picture { .. }) && flow.picture_of(put.of).is_none())
        .filter_map(|put| flow.shown(put.of));
    let told = |item: &Item| {
        let name = match &item.what {
            What::Picture(of) => of.name.trim().to_owned(),
            _ => String::new(),
        };
        Trouble::Picture { page: page.number, name, place: Some(item.place.clone()) }
    };
    gone.map(told).collect()
}

/// Whether the image of a ground is there; true of any other ground.
fn is_here(flow: &Flow, ground: Option<&str>) -> bool {
    let Some(of) = ground.and_then(Behind::read) else { return true };
    of.shown(flow.read.pictures.as_deref()).is_some()
}

/// The images behind a page and its boxes whose files are not there, or cannot be shown, each once.
fn grounds_gone(flow: &Flow, page: &Page, known: &mut HashSet<String>) -> Vec<Trouble> {
    let grounds = page.boxes.iter().filter_map(|of| of.look.ground.as_deref()).chain(page.ground.as_deref());
    let gone = grounds.filter(|ground| !is_here(flow, Some(ground))).filter_map(Behind::read);
    let new = gone.filter(|of| known.insert(of.file.clone()));
    new.map(|of| Trouble::Picture { page: page.number, name: of.name, place: None }).collect()
}

/// As many whole numbers as JavaScript can tell apart.
const WHOLE: u64 = (1 << 53) - 1;

/// A number made of all that is drawn on a page.
fn stamp(flow: &Flow, page: &Page, running: &Running) -> u64 {
    let mut h = DefaultHasher::new();
    numbers(&[page.width, page.height, page.past], &mut h);
    numbers(&page.folds, &mut h);
    page.ground.hash(&mut h);
    is_here(flow, page.ground.as_deref()).hash(&mut h);
    // What the page that faces it has past the spine, and so is drawn on this one too, under its own.
    if let Some(facing) = &running.facing {
        numbers(&[facing.left], &mut h);
        facing.page.boxes.iter().for_each(|of| box_stamp(flow, &facing.running, of, facing.wordless, &mut h));
    }
    let empty = page.shows_no_words();
    page.boxes.iter().for_each(|of| box_stamp(flow, running, of, empty, &mut h));
    h.finish() & WHOLE
}

/// What is drawn of a box, into the stamp of a page.
fn box_stamp(flow: &Flow, running: &Running, of: &PageBox, empty: bool, h: &mut DefaultHasher) {
    // What is over in a box is told of, and not seen; nor are its name and what it was to carry. What
    // it names is told with its map, which is asked for with this.
    let PageBox {
        name,
        carries: _,
        named,
        comes: _,
        room,
        look,
        shape,
        turn,
        heads,
        holds,
        lines,
        over: _,
        left: _,
        stays,
        waits,
        onward,
    } = of;
    named.hash(h);
    room_of(room, h);
    key_of(look).hash(h);
    is_here(flow, look.ground.as_deref()).hash(h);
    shape_of(shape, h);
    (turn.to_bits(), stays, waits, heads).hash(h);
    lines.len().hash(h);
    lines.iter().for_each(|line| room_of(line, h));
    match holds {
        Holds::Nothing => 0u8.hash(h),
        // Nothing is drawn of a box that carries what is not there, and its ground of one for the text.
        Holds::Text(pieces) => (2u8, pieces.len()).hash(h),
        Holds::Carried(pieces) => (3u8, pieces.len()).hash(h),
        Holds::Same(same) => {
            let empty = empty && !same.is_image(flow);
            (5u8, empty).hash(h);
            if !empty {
                same.stamp(flow, running, h);
            }
        }
    }
    for line in onward {
        room_of(&line.room, h);
        line.seen(running, name).hash(h);
    }
    for piece in holds.pieces() {
        let filled = &piece.filled;
        numbers(&[piece.corner().0, piece.corner().1, piece.scale()], h);
        // Where a number could stand and none is printed there is nothing to see.
        let has_one = |put: &Put| along::along(flow, running, put).iter().any(|one| one.number.printed.is_some());
        let is_seen = |put: &&Put| !matches!(put.what, Stands::Numbers(_)) || has_one(put);
        let things = filled.things.iter().filter(is_seen).map(|put| {
            filled.is_turned(put).hash(h);
            thing(flow, running, put, name, h);
        });
        things.count().hash(h);
    }
}

/// A thing, by what it is and not by its number in the document.
fn thing(flow: &Flow, running: &Running, put: &Put, name: &str, h: &mut DefaultHasher) {
    let Put { of, x, y, what } = put;
    let (kind, nth) = match *of {
        Of::Item(_) => (0u8, 0),
        Of::Picture { nth, .. } => (1, nth),
        Of::Caption { nth, .. } => (2, nth),
        Of::Note { .. } => (3, 0),
        Of::Cell { nth, .. } => (4, nth),
        Of::Kept { nth, .. } => (5, nth),
    };
    let key = match of {
        Of::Caption { item, .. } | Of::Cell { item, .. } | Of::Kept { item, .. } => flow.block(Of::Item(*item)).key,
        of => flow.block(*of).key,
    };
    (kind, nth, key).hash(h);
    numbers(&[*x, *y], h);
    match what {
        Stands::Line(line) => {
            // How its spaces are is worked out of its room again as it is drawn.
            let Line {
                start,
                end,
                next: _,
                hyphen,
                last,
                end_of_paragraph: _,
                room,
                wide: _,
                ratio: _,
                at_left,
                loose,
                gives,
                carry: _,
                broken: _,
            } = line;
            (0u8, start, end, hyphen, last, at_left).hash(h);
            numbers(&[room.x, room.width, *loose, *gives], h);
            // What the page says in it, which has no part in its key.
            running.in_line(flow, put.of, line, name).for_each(|said| said.hash(h));
        }
        Stands::Sign => {
            1u8.hash(h);
            running.in_sign(flow, put.of, name).for_each(|said| said.hash(h));
        }
        Stands::Initial { scale } => (2u8, scale.to_bits()).hash(h),
        Stands::Whole { scale, broken } => (3u8, scale.to_bits(), broken.map(f64::to_bits)).hash(h),
        Stands::Picture { width, height, framed } => {
            4u8.hash(h);
            numbers(&[*width, *height], h);
            framed_of(framed, h);
        }
        Stands::Ground { width, height, begins, ends } => {
            (5u8, begins, ends).hash(h);
            numbers(&[*width, *height], h);
        }
        Stands::Aside { words, what, width, align } => {
            let look = flow.aside_look(*what);
            (6u8, words, key_of(look), width.map(f64::to_bits), *align as u8).hash(h);
        }
        Stands::Numbers(line) => {
            let Numbers { column, paragraph, from: _, next: _, first: _, last: _, on: _, up, at_left } = line;
            (11u8, at_left).hash(h);
            along::seen(flow, running, along::along(flow, running, put), h);
            numbers(&[column.0, column.1, paragraph.0, paragraph.1, *up], h);
        }
        Stands::Rule { width, height, colour } => {
            (7u8, colour).hash(h);
            numbers(&[*width, *height], h);
        }
        // What is seen of it is put by itself.
        Stands::Table { .. } => 8u8.hash(h),
        Stands::Scaled { scale, width, height, things } => {
            10u8.hash(h);
            numbers(&[*scale, *width, *height], h);
            things.iter().for_each(|put| thing(flow, running, put, name, h));
        }
        Stands::Panel { width, height, look, begins, ends } => {
            (9u8, key_of(look), begins, ends).hash(h);
            numbers(&[*width, *height], h);
        }
    }
}

fn numbers(of: &[f64], h: &mut DefaultHasher) {
    of.iter().for_each(|n| n.to_bits().hash(h));
}

fn room_of(of: &Rect, h: &mut DefaultHasher) {
    let Rect { x, y, width, height } = *of;
    numbers(&[x, y, width, height], h);
}

fn framed_of(of: &Framed, h: &mut DefaultHasher) {
    let Framed { fit, shape, corners, turn, show, enlarged, opacity } = of;
    (*fit == Fit::Fill).hash(h);
    numbers(&[*corners, *turn, show.0, show.1, *enlarged, *opacity], h);
    shape_of(shape, h);
}

fn shape_of(of: &Shape, h: &mut DefaultHasher) {
    match of {
        Shape::Square => 0u8.hash(h),
        Shape::Round => 1u8.hash(h),
        Shape::Runs(runs) => {
            (2u8, runs.len()).hash(h);
            for Run { open, points } in runs {
                (*open, points.len()).hash(h);
                for Node { x, y, before, after } in points {
                    numbers(&[*x, *y], h);
                    for handle in [before, after] {
                        handle.is_some().hash(h);
                        handle.iter().for_each(|of| numbers(&[of.x, of.y], h));
                    }
                }
            }
        }
    }
}
