//! What the pages tell for Word and Writer (`export/` in the core). Such a file is the text as it is written, and can have
//! something of what is set on the pages beside it: what boxes show that the running text does not hold, and where; the
//! pages that have no running text; the lines as they fell, for a numbering that counts those; and what fields said that
//! only the pages know. It is told of pages that are there, and nothing is set otherwise for it.

use std::collections::{HashMap, HashSet};

use serde::{Deserialize, Serialize};

use super::map::{self, MapBox, MapThing, PageMap};
use crate::read::reading::Step;
use crate::read::settings::Said;
use crate::read::sheet::BoxDesign;
use crate::set::book::Book;
use crate::set::flow::Stands;
use crate::set::paging::Holds;
use crate::set::source::{Kind, Spot, all_put, as_read, place_of};
use glaukopis_document::numberings::{NumberPosition, Numbers};

/// What is told.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct ForFiles {
    /// In the order of the pages, and on each as they are drawn, what is in front last.
    pub boxes: Vec<BoxSeen>,
    pub alone: Vec<PageAlone>,
    pub lines: Vec<LineSeen>,
    pub said: Vec<SaidThere>,
}

/// A box that shows something that the running text does not hold: neither the name nor the number of an element, which
/// the text of a file has, nor what is alike at the head or the foot of the pages.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct BoxSeen {
    /// Counted from 1.
    pub page: usize,
    /// The design of the pages that has it; none of one that this page alone has.
    pub design: Option<String>,
    pub shows: Shows,
    /// It is the same on every page that has it, and on more than this one, which is the first.
    pub same: bool,
    /// Where it stands, from the left and the top of its page, and how wide and high it is.
    pub at: [f64; 4],
    /// The room within it: at the top, the foot, the left and the right.
    pub inset: [f64; 4],
    pub ground: Option<String>,
    /// The colour of the line about it, and how thick that is.
    pub border: Option<(String, f64)>,
    /// The text goes round it, and keeps so far from it.
    pub away: Option<f64>,
    /// The text lies over it.
    pub behind: bool,
    /// Of an element: its name is printed over its text.
    pub heading: bool,
    /// What it says of the text in it, over what holds in the document, with the style that this is of as `textStyle`.
    pub look: Said,
    /// Of what shows an image: how wide that is there.
    pub image: Option<f64>,
    /// What of the running text it stands nearest to; none on a page that has none.
    pub near: Option<Near>,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum Shows {
    /// A ground or a border alone.
    Nothing,
    /// An element with all that is under it, by its id. Of a text that goes on through several boxes the first is told.
    Element(String),
    /// An image, a table or a formula, by its id, out of the text that it was written in.
    Figure(String),
}

/// A paragraph of the running text, or as much of it as stands on a page.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Near {
    /// The first letter of it there.
    pub spot: Spot,
    /// Where the line of that begins on the page.
    pub top: f64,
    /// Where the box of the text begins from the left.
    pub left: f64,
}

/// A page with boxes and no running text.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PageAlone {
    pub page: usize,
    /// The name of its design.
    pub design: String,
    /// The element whose name stands on it.
    pub named: Option<String>,
    /// The first letter of the running text after it; none where no more comes.
    pub before: Option<Spot>,
}

/// A line as it fell on a page, with the number that is printed in the margin beside it, of a numbering of such lines.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LineSeen {
    /// What tells the numbering from every other of the document (`Numbered::key`).
    pub key: String,
    /// The letter that it begins with, and the place after its last.
    pub spot: Spot,
    pub to: u32,
    pub printed: String,
}

/// What a field or a cross-reference said that only the pages know, where it stands in the text; without the words that
/// go with it.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct SaidThere {
    pub spot: Spot,
    pub words: String,
}

pub(crate) fn for_files(book: &Book) -> ForFiles {
    let mut out = ForFiles { said: said_there(book), ..ForFiles::default() };
    let numberings = book.flow.read.numbered.numberings();
    let of_lines: HashSet<&str> =
        numberings.iter().filter(|of| of.numbers == Numbers::PageLines).map(|of| &*of.id).collect();
    // On how many pages something stands that is the same on each.
    let mut on: HashMap<&str, usize> = HashMap::new();
    for of in book.pages.iter().flat_map(|page| &page.boxes).filter(|of| matches!(of.holds, Holds::Same(_))) {
        *on.entry(of.named.as_deref().unwrap_or_default()).or_default() += 1;
    }
    let mut told: HashSet<Shows> = HashSet::new();
    let mut waiting: Vec<usize> = Vec::new();
    for n in 0..book.pages.len() {
        let map = map::alone(book, n);
        let text = || map.boxes.iter().filter(|of| of.carries == "text");
        let things: Vec<(&MapBox, &MapThing)> = text()
            .flat_map(|of| of.things.iter().map(move |thing| (of, thing)))
            .filter(|(_, thing)| thing.kind != Kind::Note)
            .collect();
        out.lines.extend(map.boxes.iter().flat_map(|of| &of.things).flat_map(|thing| lines(thing, &of_lines)));
        if let Some((_, first)) = things.first() {
            for nth in waiting.drain(..) {
                out.alone[nth].before = Some(first_letter(first));
            }
        }
        let mut here = seen(book, n, &map, &things);
        for of in &mut here {
            of.same &= matches!(&of.shows, Shows::Element(id) if on.get(&**id).is_some_and(|pages| *pages > 1));
        }
        here.retain(|of| match &of.shows {
            Shows::Nothing => true,
            shows => told.insert(shows.clone()),
        });
        if things.is_empty() && here.iter().any(|of| !of.same) {
            waiting.push(out.alone.len());
            let design = map.design.clone().unwrap_or_default();
            out.alone.push(PageAlone { page: map.number, design, named: named(book, n, &map), before: None });
        }
        out.boxes.extend(here);
    }
    out
}

/// The boxes of a page that are told of.
fn seen(book: &Book, n: usize, map: &PageMap, things: &[(&MapBox, &MapThing)]) -> Vec<BoxSeen> {
    let page = &book.pages[n];
    let Some(name) = &page.design else { return Vec::new() };
    let design = book.design_of(page).page_with(name, book.at_left(page), page.alone.as_deref());
    let order_of_text = things.iter().map(|(of, _)| of.order).min_by(f64::total_cmp);
    let mut all: Vec<(f64, BoxSeen)> = Vec::new();
    for of in map.boxes.iter().filter(|of| !of.by_line && of.waits.is_none()) {
        let shows = match (&*of.carries, &of.said) {
            // What is drawn, a shape or a line, is in no file, nor is what nothing is seen of.
            ("nothing", _) if of.shape.is_none() && (of.ground.is_some() || of.border.is_some()) => Shows::Nothing,
            ("element", Some(id)) => Shows::Element(id.clone()),
            ("figure", Some(id)) => Shows::Figure(id.clone()),
            _ => continue,
        };
        let [.., top, foot] = page.margins;
        let at_edge = of.y + of.height <= top + 0.01 || of.y >= page.height - foot - 0.01;
        if of.same && at_edge {
            continue;
        }
        let there = design.boxes.get(&*of.name);
        let pad = there.map(BoxDesign::pad).unwrap_or_default();
        let behind = order_of_text.is_some_and(|order| of.order < order);
        let border = |colour: &String| (colour.clone(), there.map_or(1.0, |there| there.border_width));
        let comes = there.map_or(of.order, BoxDesign::comes);
        let told = BoxSeen {
            page: map.number,
            design: map.design.clone().filter(|_| !of.drawn && !map.own),
            shows,
            same: of.same,
            at: [of.x, of.y, of.width, of.height],
            inset: [pad.top, pad.foot, pad.start, pad.end],
            ground: of.ground.clone(),
            border: of.border.as_ref().map(border),
            away: there.and_then(|there| there.away).filter(|_| !behind),
            behind,
            heading: there.is_some_and(|there| there.heading),
            look: there.map(BoxDesign::of_text).unwrap_or_default(),
            image: of.things.iter().find(|thing| thing.kind == Kind::Picture).map(|thing| thing.width),
            near: near(of, things),
        };
        all.push((comes, told));
    }
    // A text goes through its boxes in an order of its own, and is told of by the first.
    all.sort_by(|a, b| a.0.total_cmp(&b.0));
    all.into_iter().map(|(_, told)| told).collect()
}

/// The paragraph of the running text that a box stands nearest to: a paragraph of the writer's own where there is one, and
/// of several that are as near, as beside a box in the margin, the one that begins nearest to its top.
fn near(of: &MapBox, things: &[(&MapBox, &MapThing)]) -> Option<Near> {
    let away = |thing: &MapThing| {
        let between = |a: f64, wide: f64, b: f64, other: f64| (b - a - wide).max(a - b - other).max(0.0);
        let across = between(of.x, of.width, thing.x, thing.width);
        across.hypot(between(of.y, of.height, thing.y, thing.height)).round()
    };
    let is_written = |thing: &MapThing| matches!(thing.place.steps[..], [Step::Block(_)]);
    let texts = things.iter().filter(|(_, thing)| thing.kind == Kind::Text && thing.lines.is_some());
    let nearest = texts.min_by(|(_, a), (_, b)| {
        let by = |thing: &MapThing| (!is_written(thing), away(thing), (thing.y - of.y).abs());
        by(a).partial_cmp(&by(b)).unwrap_or(std::cmp::Ordering::Equal)
    });
    // A page of a table or an image alone.
    let (text, thing) = nearest.or_else(|| things.first())?;
    let top = thing.lines.iter().flatten().next().map_or(thing.y, |line| line.y);
    Some(Near { spot: first_letter(thing), top, left: text.x })
}

/// The first letter that stands on its page of something.
fn first_letter(thing: &MapThing) -> Spot {
    let first = thing.lines.iter().flatten().next().and_then(|line| line.words.first());
    Spot { place: thing.place.clone(), at: first.map_or(0, |word| word.2) }
}

/// The element whose name stands in a box of a page.
fn named(book: &Book, n: usize, map: &PageMap) -> Option<String> {
    let has_name = map.boxes.iter().any(|of| of.carries == "name" && !of.things.is_empty());
    book.pages[n].on.filter(|_| has_name).and_then(|e| book.flow.read.elements[e].id.as_deref().map(str::to_owned))
}

/// The lines of a text that have a number in the margin, of the numberings of lines on the page.
fn lines(thing: &MapThing, of_lines: &HashSet<&str>) -> Vec<LineSeen> {
    let margin = |at: &NumberPosition| !matches!(at, NumberPosition::Text | NumberPosition::Above);
    let numbers = thing.numbers.iter().filter(|one| of_lines.contains(&*one.numbering) && margin(&one.position));
    let told = numbers.filter_map(|one| {
        let line = thing.lines.as_ref()?.get(one.line as usize)?;
        let from = line.words.iter().map(|word| word.2).min().unwrap_or(one.at);
        let to = line.words.iter().map(|word| word.3).max().unwrap_or(from);
        let spot = Spot { place: thing.place.clone(), at: from };
        Some(LineSeen { key: one.key.clone(), spot, to, printed: one.printed.clone()? })
    });
    told.collect()
}

/// What only the pages know of what the fields in the texts say.
fn said_there(book: &Book) -> Vec<SaidThere> {
    let flow = &book.flow;
    let mut out = Vec::new();
    for at in all_put(&book.pages) {
        let Stands::Line(line) = &at.put.what else { continue };
        let Some(ready) = as_read(flow, at.put.of).map(|text| &text.ready).filter(|ready| !ready.fields.is_empty())
        else {
            continue;
        };
        let here = ready.fields.iter().filter(|field| field.of.is_field());
        let mut here = here.filter(|field| line.start <= field.range.start && field.range.end <= line.end).peekable();
        if here.peek().is_none() {
            continue;
        }
        // What the program makes, as the entries of a contents, no file has from here.
        let Some(place) = place_of(flow, at.put.of).filter(|place| !place.steps.iter().any(is_made)) else { continue };
        out.extend(here.map(|field| SaidThere {
            spot: Spot { place: place.clone(), at: ready.came(field.range.clone()).0 },
            words: book.running[at.page].says(flow, &field.of, &at.of.name).into_owned(),
        }));
    }
    out
}

fn is_made(step: &Step) -> bool {
    matches!(step, Step::Made(_) | Step::Onward(_))
}
