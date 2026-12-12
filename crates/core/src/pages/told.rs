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

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::Arc;

use serde::{Deserialize, Serialize};

use super::book::Book;
use super::flow::{Aside, Flow, Of, Put, Stands};
use super::lines::Line;
use super::paging::{Holds, Page, PageBox, Piece};
use super::picture::Framed;
use super::reading::{Place, What};
use super::running::Running;
use super::settings::Look;
use super::shapes::Shape;
use super::sheet::{Fit, Rect};

/// What is known of a page before it is drawn. Lengths in points.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageOf {
    /// Another where anything that is seen on the page is another. No more
    /// than JavaScript can hold whole.
    pub stamp: u64,
    pub width: f64,
    pub height: f64,
    /// Its number as it is printed; empty where its pages have none.
    pub label: String,
}

/// Something the writer is to know of the pages.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "lowercase")]
pub enum Trouble {
    /// The file of a picture is not there, or cannot be shown, and its place is left grey.
    Picture { page: usize, name: String, place: Place },
    /// A box has more to carry than it has room for, and nothing after it takes the rest.
    Over {
        page: usize,
        #[serde(rename = "box")]
        name: String,
    },
    /// A work that is cited and nothing is known of, by its id.
    Work { id: String },
    /// What else was said while the document was read.
    Said { words: String },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PagesMade {
    pub pages: Vec<PageOf>,
    /// No page faces another.
    pub single: bool,
    pub trouble: Vec<Trouble>,
}

/// What is told of the pages of a book; `said` is what there is to say of it besides.
pub fn told(book: &Book, said: &[String]) -> PagesMade {
    let numbered = Numbered::of(book);
    let mut looks = Looks::default();
    let one = |(page, running): (&Page, &Running)| PageOf {
        stamp: stamp(&book.flow, page, running, &mut looks),
        width: page.width,
        height: page.height,
        label: if numbered.is(page) { running.page.clone() } else { String::new() },
    };
    let pages = book.pages.iter().zip(&book.running).map(one).collect();
    PagesMade { pages, single: book.design.single, trouble: trouble(book, said) }
}

/// The stamp of one page of a book, by its place among them.
pub fn stamp_of(book: &Book, n: usize) -> u64 {
    stamp(&book.flow, &book.pages[n], &book.running[n], &mut Looks::default())
}

/// Which of the designs of pages print the number of the page.
struct Numbered<'a> {
    book: &'a Book,
    designs: HashMap<&'a str, bool>,
}

impl<'a> Numbered<'a> {
    fn of(book: &'a Book) -> Numbered<'a> {
        let read = &book.flow.read;
        let all = read.elements.iter().filter_map(|e| e.pages.as_ref()).chain([&read.pages]);
        let mut designs: HashMap<&str, bool> = HashMap::new();
        for name in all.flat_map(|pages| &pages.designs) {
            let says = || book.design.boxes_of(name).iter().any(|(_, of)| of.carries.says_the_number());
            designs.entry(name).or_insert_with(says);
        }
        Numbered { book, designs }
    }

    /// The pages of the element that a page is of have their numbers printed, though not every one of them.
    fn is(&self, page: &Page) -> bool {
        let read = &self.book.flow.read;
        let own = page.on.and_then(|n| read.elements[n].pages.as_ref());
        own.unwrap_or(&read.pages).designs.iter().any(|name| self.designs.get(name.as_str()) == Some(&true))
    }
}

fn trouble(book: &Book, said: &[String]) -> Vec<Trouble> {
    let mut out = Vec::new();
    for page in &book.pages {
        for of in &page.boxes {
            if of.over {
                out.push(Trouble::Over { page: page.number, name: of.name.to_string() });
            }
            for put in of.holds.pieces().iter().flat_map(|piece| &piece.filled.things) {
                if !matches!(put.what, Stands::Picture { .. }) || book.flow.picture_of(put.of).is_some() {
                    continue;
                }
                let Some(item) = book.flow.shown(put.of) else { continue };
                let name = match &item.what {
                    What::Picture(of) if !of.name.trim().is_empty() => of.name.trim().to_owned(),
                    _ => String::new(),
                };
                out.push(Trouble::Picture { page: page.number, name, place: item.place.clone() });
            }
        }
    }
    let read = &book.flow.read;
    out.extend(read.missing.iter().map(|id| Trouble::Work { id: id.clone() }));
    out.extend(read.said.iter().chain(said).map(|words| Trouble::Said { words: words.clone() }));
    out
}

/// The keys of looks that were asked for, by where they are in memory: the
/// boxes of all pages share a few, and to work out a key takes longer than all
/// the rest of a page.
#[derive(Default)]
struct Looks(HashMap<*const Look, u64>);

impl Looks {
    fn key(&mut self, look: &Arc<Look>) -> u64 {
        *self.0.entry(Arc::as_ptr(look)).or_insert_with(|| look.key())
    }
}

/// As many whole numbers as JavaScript can tell apart.
const WHOLE: u64 = (1 << 53) - 1;

/// A number made of all that is drawn on a page.
fn stamp(flow: &Flow, page: &Page, running: &Running, looks: &mut Looks) -> u64 {
    let mut h = DefaultHasher::new();
    numbers(&[page.width, page.height, page.past], &mut h);
    page.ground.hash(&mut h);
    let empty = page.is_empty();
    for of in &page.boxes {
        // What is over in a box is told of, and not seen; nor are its name and what it was to carry.
        let PageBox { name: _, carries: _, room, look, shape, turn, holds, lines, over: _ } = of;
        room_of(room, &mut h);
        looks.key(look).hash(&mut h);
        shape_of(shape, &mut h);
        turn.to_bits().hash(&mut h);
        lines.len().hash(&mut h);
        lines.iter().for_each(|line| room_of(line, &mut h));
        match holds {
            Holds::Nothing => 0u8.hash(&mut h),
            Holds::Words(words) => {
                let said = words.said(flow, page, running).filter(|_| !empty);
                (1u8, looks.key(&words.look), said).hash(&mut h);
            }
            // Nothing is drawn of a box that carries what is not there, and its ground of one for the text.
            Holds::Text(pieces) => (2u8, pieces.len()).hash(&mut h),
            Holds::Beside(pieces) | Holds::Carried(pieces) => (3u8, pieces.len()).hash(&mut h),
        }
        for Piece { x, y, space: _, filled } in holds.pieces() {
            numbers(&[*x, *y], &mut h);
            filled.things.len().hash(&mut h);
            filled.things.iter().for_each(|put| thing(flow, put, looks, &mut h));
        }
    }
    h.finish() & WHOLE
}

/// A thing, by what it is and not by its number in the document.
fn thing(flow: &Flow, put: &Put, looks: &mut Looks, h: &mut DefaultHasher) {
    let Put { of, x, y, what } = put;
    let (kind, nth) = match *of {
        Of::Item(_) => (0u8, 0),
        Of::Picture { nth, .. } => (1, nth),
        Of::Caption { nth, .. } => (2, nth),
        Of::Note { .. } => (3, 0),
    };
    let key = match of {
        Of::Caption { item, .. } => flow.block(Of::Item(*item)).key,
        of => flow.block(*of).key,
    };
    (kind, nth, key).hash(h);
    numbers(&[*x, *y], h);
    match what {
        Stands::Line(line) => {
            // How its spaces are is worked out of its room again as it is drawn.
            let Line { start, end, next: _, hyphen, last, end_of_paragraph: _, room, ratio: _, carry: _ } = line;
            (0u8, start, end, hyphen, last).hash(h);
            numbers(&[room.x, room.width], h);
        }
        Stands::Sign => 1u8.hash(h),
        Stands::Initial => 2u8.hash(h),
        Stands::Whole => 3u8.hash(h),
        Stands::Picture { width, height, framed } => {
            let Framed { fit, shape, corners, turn } = framed;
            (4u8, *fit == Fit::Fill).hash(h);
            numbers(&[*width, *height, *corners, *turn], h);
            shape_of(shape, h);
        }
        Stands::Ground { width, height, begins, ends } => {
            (5u8, begins, ends).hash(h);
            numbers(&[*width, *height], h);
        }
        Stands::Aside { words, what, width, align } => {
            let asides = &flow.read.asides;
            let look = match what {
                Aside::Number => &asides.number,
                Aside::Margin => &asides.margin,
                Aside::Note => &asides.note,
            };
            (6u8, words, looks.key(look), width.map(f64::to_bits), *align as u8).hash(h);
        }
        Stands::Rule { width, height, colour } => {
            (7u8, colour).hash(h);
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

fn shape_of(of: &Shape, h: &mut DefaultHasher) {
    match of {
        Shape::Square => 0u8.hash(h),
        Shape::Round => 1u8.hash(h),
        Shape::Points(points) => {
            (2u8, points.len()).hash(h);
            points.iter().for_each(|(x, y)| numbers(&[*x, *y], h));
        }
    }
}
