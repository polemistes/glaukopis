//! Where each letter of a text stands, and which letter is nearest a point,
//! for writing on the pages.
//!
//! The map of a page has the words alone (`map.rs`): the letters are asked for
//! of one text at a time, that which the cursor is in ([`letters`]). What is told of
//! a line is where the cursor can stand in it ([`LettersLine::stops`]), by the letters of the
//! writer's text. A text that nothing is written in has a line all the same where the writer is
//! in it (`Nearer::writes`), and a box with no text has a place for the first letter ([`first_in`]).
//! The lines that a box prints itself (`set/onward.rs`) are written in too: they are in no element, and are told of by the
//! page and the box they stand on.
//!
//! Lines are told of upright, and by how much they are turned about which points
//! ([`LettersLine::turns`]), as the things of the map are.

use serde::{Deserialize, Serialize};
use unicode_segmentation::UnicodeSegmentation;

use super::map::{MapThing, MapWord, Standing, alone_on, in_piece, same_of};
use crate::read::letters::reach;
use crate::read::reading::{Place, Step};
use crate::read::ready::{Came, Ready, THING};
use crate::read::shapes::turned;
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::flow::{Flow, Of, Put, Stands};
use crate::set::lines::Placed;
use crate::set::paging::{Holds, PageBox, Piece};
use crate::set::running::Running;
use crate::set::shaped::first_line;
use crate::set::source::{Spot, source_of, texts_of};
use glaukopis_document::kinds::ordinary_in;

/// A line of a text, with the places in it where the cursor can stand.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LettersLine {
    /// The page, counted from 1, and the name of the box on it.
    pub page: usize,
    #[serde(rename = "box")]
    pub of: String,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    /// Where its letters stand.
    pub base: f64,
    /// By how many degrees it is turned to the right about which points, one after another.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub turns: Vec<(f64, f64, f64)>,
    /// How wide a space is, for those at the end of a line that are not printed.
    pub space: f64,
    /// Each place in the writer's text where the cursor can stand on this line, and how far from the left of the page.
    pub stops: Vec<(u32, f64)>,
}

/// The letter of the writer's text that is nearest a point: before it the cursor is to stand.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Nearest {
    #[serde(flatten)]
    pub spot: Spot,
    /// The line that it is on.
    pub line: LettersLine,
}

/// So much of the size of the letters is a space wide.
const SPACE: f64 = 0.25;

/// Where the letters of a text stand, line after line. Of one that is the same on every page, on the page asked for, or
/// the first after that. Of a line that boxes print themselves, in every box of the page asked for that has it.
pub fn letters(book: &Book, place: &Place, page: usize) -> Vec<LettersLine> {
    if let [Step::Onward(_)] = place.steps[..] {
        return of_onward(book, place, page);
    }
    if let Some(id) = same_of(book, place) {
        let mut pages: Vec<usize> = (0..book.pages.len()).collect();
        pages.sort_by_key(|&n| (book.pages[n].number < page, n));
        let there =
            pages.into_iter().map(|n| alone_on(book, n, id).map_or_else(Vec::new, |alone| of_text(&alone, place)));
        return there.into_iter().find(|lines| !lines.is_empty()).unwrap_or_default();
    }
    of_text(book, place)
}

fn of_text(book: &Book, place: &Place) -> Vec<LettersLine> {
    let flow = &book.flow;
    let elements = flow.read.elements.iter().filter(|element| element.id == place.element);
    let all = elements.flat_map(|element| element.items.clone()).flat_map(|item| texts_of(flow, item));
    let is_there = |of: &Of| source_of(flow, *of).is_some_and(|s| s.place == *place && s.made.is_none());
    let all: Vec<Of> = all.filter(is_there).collect();
    let mut out = Vec::new();
    for n in 0..book.pages.len() {
        for of in &book.pages[n].boxes {
            for piece in of.holds.pieces() {
                let is =
                    |put: &Put| all.contains(&put.of) && matches!(put.what, Stands::Line(_) | Stands::Initial { .. });
                if !piece.filled.things.iter().any(is) {
                    continue;
                }
                let about = turned_about(of.turn, &of.room);
                for there in lines_in((flow, &book.running[n]), &of.name, piece, &is, true) {
                    out.extend(lines_of(book, n, &of.name, there, about));
                }
            }
        }
    }
    out
}

/// The lines that a box prints itself as they stand on a page, each a little text of its own.
fn onward_in(book: &Book, n: usize, of: &PageBox) -> impl Iterator<Item = (Flow, Piece)> {
    of.onward.iter().filter_map(move |line| line.set(&book.running[n], &of.name))
}

fn of_onward(book: &Book, place: &Place, page: usize) -> Vec<LettersLine> {
    let mut out = Vec::new();
    let Some(n) = page.checked_sub(1).filter(|n| *n < book.pages.len()) else { return out };
    for of in &book.pages[n].boxes {
        let about = turned_about(of.turn, &of.room);
        for (flow, piece) in onward_in(book, n, of) {
            for there in lines_in((&flow, &book.running[n]), &of.name, &piece, &|_| true, true) {
                if there.place == *place {
                    out.extend(lines_of(book, n, &of.name, there, about));
                }
            }
        }
    }
    out
}

/// What some of all that is put in a piece comes to be in the map, by its letters or by its words.
fn lines_in(
    (flow, running): (&Flow, &Running),
    name: &str,
    piece: &Piece,
    which: &dyn Fn(&Put) -> bool,
    each: bool,
) -> Vec<MapThing> {
    let there = in_piece(flow, (running, name, each), piece, which);
    there.into_iter().filter_map(Standing::told).collect()
}

/// Something turned about the middle of its room; nothing where it is not turned.
fn turned_about(turn: f64, room: &Rect) -> Option<(f64, f64, f64)> {
    (turn != 0.0).then_some((room.x + room.width / 2.0, room.y + room.height / 2.0, turn))
}

/// The lines of a text whose letters are told, each with the places in it.
fn lines_of(
    book: &Book,
    n: usize,
    name: &str,
    of: MapThing,
    about: Option<(f64, f64, f64)>,
) -> impl Iterator<Item = LettersLine> {
    let room = Rect { x: of.x, y: of.y, width: of.width, height: of.height };
    let turns: Vec<(f64, f64, f64)> = turned_about(of.turn, &room).into_iter().chain(about).collect();
    let (page, scale) = (book.pages[n].number, of.scale);
    let name = name.to_owned();
    of.lines.into_iter().flatten().map(move |line| {
        let stops = stops(&line.words, line.x);
        LettersLine {
            page,
            of: name.clone(),
            x: line.x,
            y: line.y,
            width: line.width,
            height: line.height,
            base: line.base,
            turns: turns.clone(),
            space: line.height * SPACE * if scale > 0.0 { 1.0 } else { scale },
            stops,
        }
    })
}

/// Each letter as a word of the map: how far from the left it stands and how wide it is, and where it was written. What
/// was put in by the program from something of the writer's, as a field, is that one letter; and where several letters are
/// drawn as one each has its part of that.
pub(super) fn each(ready: &Ready, letters: Vec<Placed>) -> Vec<MapWord> {
    let mut out: Vec<MapWord> = Vec::with_capacity(letters.len());
    for of in letters {
        let text = &ready.text[of.start..of.end];
        let (from, to, came) = ready.came(of.start..of.end);
        if came == Came::Nothing && (text.starts_with(THING) || to == from) {
            continue;
        }
        let parts: Vec<&str> = text.graphemes(true).collect();
        if came != Came::Letters || parts.len() < 2 {
            // The rest of what was printed for one thing goes on from what of it stands here already.
            match out.last_mut().filter(|last| (last.2, last.3) == (from, to)) {
                Some(last) => {
                    let right = (last.0 + last.1).max(of.x + of.width);
                    last.0 = last.0.min(of.x);
                    last.1 = right - last.0;
                }
                None => out.push((of.x, of.width, from, to)),
            }
            continue;
        }
        let wide = of.width / parts.len() as f64;
        let from_right = text.chars().next().is_some_and(is_from_right);
        let mut at = from;
        for (n, part) in parts.iter().enumerate() {
            let n = if from_right { parts.len() - 1 - n } else { n };
            let units = part.encode_utf16().count() as u32;
            out.push((of.x + n as f64 * wide, wide, at, at + units));
            at += units;
        }
    }
    out
}

/// A letter of a script that is written from right to left.
fn is_from_right(c: char) -> bool {
    matches!(c, '\u{590}'..='\u{8ff}' | '\u{fb1d}'..='\u{fdff}' | '\u{fe70}'..='\u{feff}' | '\u{10800}'..='\u{10fff}')
}

/// Where the cursor can stand among some letters: before each as it is read, and after the last. In a line with none, at
/// its beginning.
fn stops(letters: &[MapWord], x: f64) -> Vec<(u32, f64)> {
    let mut all: Vec<MapWord> = letters.iter().filter(|of| of.3 > of.2).copied().collect();
    if all.is_empty() {
        let at = letters.iter().map(|of| of.2).min().unwrap_or_default();
        return vec![(at, x)];
    }
    all.sort_by_key(|of| of.2);
    // A letter is read from its right where the one after it in the text stands at the left of it.
    let from_right = |n: usize| {
        let beside = all.get(n + 1).map(|next| next.0 < all[n].0);
        beside.or_else(|| Some(all[n].0 < all[n.checked_sub(1)?].0)).unwrap_or(false)
    };
    let mut out: Vec<(u32, f64)> = Vec::with_capacity(all.len() + 1);
    for (n, &(x, wide, from, to)) in all.iter().enumerate() {
        let (before, after) = if from_right(n) { (x + wide, x) } else { (x, x + wide) };
        if out.last().is_none_or(|last| last.0 < from) {
            out.push((from, before));
        }
        if all.get(n + 1).is_none_or(|next| next.2 > to) {
            out.push((to, after));
        }
    }
    out
}

/// The letter that is nearest a point of a page, in the writer's own texts and in the lines that boxes print themselves: of
/// the box that the point is in, where there are any in that.
pub fn nearest(book: &Book, page: usize, (x, y): (f64, f64)) -> Option<Nearest> {
    let n = page.checked_sub(1).filter(|n| *n < book.pages.len())?;
    let mut best: Option<((bool, f64), Place)> = None;
    let here = &book.pages[n];
    let mut look = |book: &Book, n: usize| {
        for of in &book.pages[n].boxes {
            let room = &of.room;
            let own = turned_back((x, y), turned_about(of.turn, room));
            let is_out = own.0 < room.x || own.0 > room.x + room.width || own.1 < room.y || own.1 > room.foot();
            let here = |flow: &Flow, piece: &Piece, which: &dyn Fn(&Put) -> bool| {
                lines_in((flow, &book.running[n]), &of.name, piece, which, false)
            };
            let own_texts = of.holds.pieces().iter().map(|piece| here(&book.flow, piece, &|put| is_written(book, put)));
            let printed = onward_in(book, n, of).map(|(flow, piece)| here(&flow, &piece, &|_| true));
            for thing in own_texts.chain(printed).flatten() {
                let whole = Rect { x: thing.x, y: thing.y, width: thing.width, height: thing.height };
                let at = turned_back(own, turned_about(thing.turn, &whole));
                for line in thing.lines.iter().flatten() {
                    let across = (line.x - at.0).max(at.0 - line.x - line.width).max(0.0);
                    let down = (line.y - at.1).max(at.1 - line.y - line.height).max(0.0);
                    // A line at the height of the point comes before one that is nearer over it or under it.
                    let far = (is_out, across.hypot(down * 8.0));
                    if best.as_ref().is_none_or(|(there, _)| far <= *there) {
                        best = Some((far, thing.place.clone()));
                    }
                }
            }
        }
    };
    look(book, n);
    for of in &here.boxes {
        if let Holds::Same(same) = &of.holds
            && let Some(alone) = alone_on(book, n, &same.id)
        {
            look(&alone, 0);
        }
    }
    let (_, place) = best?;
    let lines = letters(book, &place, page).into_iter().filter(|line| line.page == page);
    let far = |line: &LettersLine| {
        let (x, y) = line.turns.iter().rev().fold((x, y), |at, &about| turned_back(at, Some(about)));
        let down = (line.y - y).max(y - line.y - line.height).max(0.0);
        let across = (line.x - x).max(x - line.x - line.width).max(0.0);
        (across.hypot(down * 8.0), x)
    };
    let line = lines.min_by(|a, b| far(a).0.total_cmp(&far(b).0))?;
    let (_, x) = far(&line);
    let at = line.stops.iter().min_by(|a, b| (a.1 - x).abs().total_cmp(&(b.1 - x).abs()))?.0;
    Some(Nearest { spot: Spot { place, at }, line })
}

/// A line put on a page is of a text that the writer wrote.
fn is_written(book: &Book, put: &Put) -> bool {
    matches!(put.what, Stands::Line(_)) && source_of(&book.flow, put.of).is_some_and(|source| source.made.is_none())
}

/// Where a point is before something was turned.
fn turned_back(at: (f64, f64), about: Option<(f64, f64, f64)>) -> (f64, f64) {
    let Some((x, y, turn)) = about else { return at };
    let mut points = [at];
    turned(&mut points, (x, y), -turn);
    points[0]
}

/// Where the first letter would stand of a text written in a box of a page that has none.
pub fn first_in(book: &Book, page: usize, name: &str) -> Option<LettersLine> {
    let there = book.pages.get(page.checked_sub(1)?)?;
    let of = there.boxes.iter().find(|of| *of.name == *name)?;
    let design = book.design_of(there);
    let said = design.page_with(there.design.as_deref()?, book.at_left(there), there.alone.as_deref());
    let said = said.boxes.get(name)?;
    let own = &book.flow.read.own;
    let style = said.text_style.as_deref().unwrap_or(ordinary_in(own));
    let look = design.look(&design.paragraph(style, 0, own));
    let (up, down) = reach(&look);
    let room = of.room.less(&said.pad());
    let (x, width) = said.columns_in(room.width).first().copied()?;
    let (y, x) = (room.y + said.stands.part() * (room.height - up - down).max(0.0), room.x + x);
    // In a shape it stands where that has room for it.
    let (y, (x, width)) = match said.shape.is_square() {
        true => (y, (x, width)),
        false => first_line(said, &of.room, (x, width), &look, up + down),
    };
    let stops = vec![(0, x)];
    let turns = turned_about(of.turn, &of.room).into_iter().collect();
    let (of, space) = (name.to_owned(), look.size * SPACE);
    Some(LettersLine { page, of, x, y, width, height: up + down, base: y + up, turns, space, stops })
}
