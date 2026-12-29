//! The lines that a box prints itself where the text in it goes on on another
//! page, or comes from one: *Continued on page 5*.
//!
//! They stand at the foot of the box and at its top, in the style `continued`,
//! and take their room from the text only where they are printed. What they
//! say is in the design, in the writer's words, with fields as any text has
//! them: the number of a page is known when all pages are made, and is put in
//! as the line is drawn. So they are read by themselves, as a little document.
//!
//! What a page is to a text that goes through boxes, for the fields that say
//! it, is worked out here too ([`next_to`]).

use std::collections::HashMap;
use std::sync::Arc;

use super::flow::{At, Flow, Of, Space, State};
use super::paging::{Holds, Page, PageBox, Piece, at_the_outer_side};
use super::running::Running;
use super::same;
use crate::read::adjusting::Nearer;
use crate::read::asked::Answers;
use crate::read::design::{Design, Notes};
use crate::read::fields::Late;
use crate::read::reading::{About, Item, Place, Read, Step, What, read};
use crate::read::sheet::{BoxDesign, Rect};
use glaukopis_document::{Block, Contributor, Document, Inline, OwnKind, Says, Section, term};

/// The style that they are in.
const STYLE: &str = "continued";
/// Between one of them and the text, as a part of how far its lines are apart.
const APART: f64 = 0.5;

/// Such a line of a box, read and measured.
#[derive(Debug, Clone)]
pub struct Words {
    flow: Arc<Flow>,
    /// Tells it from every other.
    mark: u64,
}

impl PartialEq for Words {
    fn eq(&self, other: &Words) -> bool {
        self.mark == other.mark
    }
}

/// The same where it stands on a page.
#[derive(Debug, Clone, PartialEq)]
pub struct Onward {
    pub words: Words,
    pub room: Rect,
    /// On a page at the left of the spine.
    pub at_left: bool,
}

/// What a box prints so, where it goes on and where it comes from another page.
pub(super) fn words_of(of: &BoxDesign, design: &Design, there: &Read) -> [Option<Words>; 2] {
    let own = |on: bool, said: &[Inline], usual: &str, says: Says, nth: u32| {
        on.then(|| {
            let content = match said {
                [] => {
                    let words = format!("{} ", term(there.about.language.as_deref(), usual));
                    let text = Inline::Text { text: words, marks: Default::default() };
                    vec![text, Inline::field(says)]
                }
                said => said.to_vec(),
            };
            Words::new(content, design, there, nth)
        })
    };
    [
        own(of.continued_on, &of.continued_on_says, "document-continued-on", Says::Next, 0),
        own(of.continued_from, &of.continued_from_says, "document-continued-from", Says::Previous, 1),
    ]
}

impl Words {
    fn new(content: Vec<Inline>, design: &Design, there: &Read, nth: u32) -> Words {
        let About { title, subtitle, authors, date, place, affiliation, email, language, .. } = &there.about;
        let About { publisher, edition, isbn, doi, .. } = &there.about;
        let known = |said: &String| Some(said.clone()).filter(|said| !said.is_empty());
        let author = Contributor {
            name: authors.clone(),
            affiliation: known(affiliation),
            email: known(email),
            ..Contributor::default()
        };
        let doc = Document {
            title: vec![Inline::Text { text: title.clone(), marks: Default::default() }],
            subtitle: known(subtitle),
            contributors: vec![author],
            date: known(date),
            language: language.clone(),
            identifiers: [
                ("place", place),
                ("publisher", publisher),
                ("edition", edition),
                ("isbn", isbn),
                ("doi", doi),
            ]
            .map(|(name, said)| (name.to_owned(), said.clone()))
            .into(),
            // The line is a paragraph in a style of the program's own, which it is here called as.
            kinds: there.own.iter().cloned().chain([OwnKind { id: STYLE.into(), ..OwnKind::default() }]).collect(),
            sections: vec![Section { blocks: vec![Block::of_kind(STYLE, content)], ..Section::default() }],
            ..Document::default()
        };
        // One that the writer has nothing in is a line all the same, to write in.
        let writes = Some(Place { element: None, steps: vec![Step::Block(0)] });
        let nearer = Nearer { writes, ..Nearer::default() };
        let mut read = read(&doc, design, &nearer, Answers::default(), None);
        for item in &mut read.items {
            item.place = Place { element: None, steps: vec![Step::Onward(nth)] };
        }
        let flow = Flow::after(read, None);
        let mark = flow.keys.iter().fold(u64::from(nth), |mark, key| mark.rotate_left(7) ^ key);
        Words { flow: Arc::new(flow), mark }
    }

    /// How wide it is on one line.
    pub(super) fn width(&self) -> f64 {
        if self.flow.read.items.is_empty() { 0.0 } else { self.flow.width_of(Of::Item(0)) }
    }

    /// How high it is in a box so wide, and how much room there is between it and the text.
    pub fn takes(&self, width: f64) -> (f64, f64) {
        let apart = self.look().map_or(0.0, |look| look.line_spacing * APART);
        let high = put(&self.flow, (0.0, 0.0), width).map_or(0.0, |piece| piece.filled.height);
        if high > 0.0 { (high, apart) } else { (0.0, 0.0) }
    }

    /// The same where it stands in a box, whose text has this room without it: at its foot, or at its top.
    pub fn at(&self, room: &Rect, foot: bool) -> Onward {
        let (high, _) = self.takes(room.width);
        let y = if foot { room.foot() - high } else { room.y };
        Onward { words: self.clone(), room: Rect { y, height: high, ..*room }, at_left: false }
    }

    fn look(&self) -> Option<&crate::read::settings::Look> {
        self.flow.read.items.first().and_then(|item| match &item.what {
            What::Text(text) => Some(&*text.ready.look),
            _ => None,
        })
    }
}

impl Onward {
    /// The line as it stands on a page, with what that says of the box by its name.
    pub fn set(&self, running: &Running, name: &str) -> Option<(Flow, Piece)> {
        let there = &self.words.flow;
        let read = same::alone(&there.read, &|_: &Item| true, &|late| running.says(there, late, name));
        let flow = Flow::after(read, Some(there));
        let mut piece = put(&flow, (self.room.x, self.room.y), self.room.width)?;
        at_the_outer_side(&flow, self.at_left, &mut piece.filled.things);
        Some((flow, piece))
    }

    /// What tells it from another that is seen otherwise: which it is, and what the page says in it.
    pub fn seen(&self, running: &Running, name: &str) -> (u64, Vec<String>) {
        let mut said = Vec::new();
        self.words.flow.read.each_text(&mut |_, text| {
            said.extend(
                text.ready
                    .fields
                    .iter()
                    .map(|f| f.with_words(running.says(&self.words.flow, &f.of, name)).into_owned()),
            );
        });
        (self.words.mark ^ u64::from(self.at_left), said)
    }
}

/// Such a line put into a room so wide, from its top left corner.
fn put(flow: &Flow, corner: (f64, f64), width: f64) -> Option<Piece> {
    if flow.read.items.is_empty() {
        return None;
    }
    let space = Space { width: width.max(1.0), height: HIGH, limit: HIGH, foot: HIGH, ..Space::default() };
    let from = State { at: At::start(0), ..State::default() };
    let filled = flow.fill(&from, &space, &Notes::default());
    Some(Piece::new(corner, space, filled))
}

/// As high as such a line may come to be.
const HIGH: f64 = 2_000.0;

/// The numbers of the pages that the next box of its text and the one before it are on, of every box on each page by its
/// name: nothing where there is none. Nothing at all where nothing in the document says any.
pub(super) fn next_to(
    flow: &Flow,
    pages: &[Page],
    label: impl Fn(usize) -> String,
) -> Vec<HashMap<Arc<str>, [String; 2]>> {
    let mut asked = pages.iter().flat_map(|page| &page.boxes).any(|of| !of.onward.is_empty());
    flow.read.each_text(&mut |_, text| {
        asked |= text.ready.fields.iter().any(|field| matches!(field.of, Late::Next | Late::Previous));
    });
    if !asked {
        return Vec::new();
    }
    let mut out: Vec<HashMap<Arc<str>, [String; 2]>> = vec![HashMap::new(); pages.len()];
    // The last box of each text that was come to; the running text has no name.
    let mut last: HashMap<Option<&str>, (usize, &PageBox)> = HashMap::new();
    for (n, page) in pages.iter().enumerate() {
        let has = |of: &&PageBox| {
            matches!(of.holds, Holds::Text(_) | Holds::Carried(_))
                && of.holds.pieces().iter().any(|piece| !piece.filled.things.is_empty())
        };
        let mut boxes: Vec<&PageBox> = page.boxes.iter().filter(has).collect();
        boxes.sort_by(|a, b| a.comes.total_cmp(&b.comes));
        for of in boxes {
            let text = match of.holds {
                Holds::Text(_) => None,
                _ => match of.named.as_deref() {
                    Some(id) => Some(id),
                    None => continue,
                },
            };
            let mut here = [String::new(), String::new()];
            if let Some((before, there)) = last.insert(text, (n, of)) {
                here[1] = label(before);
                if let Some(two) = out[before].get_mut(&there.name) {
                    two[0] = label(n);
                }
            }
            out[n].insert(of.name.clone(), here);
        }
    }
    out
}
