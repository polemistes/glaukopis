//! From what stands on the pages back to the writer's text: which paragraph some lines are of, as it was read, and
//! where in the document that is.
//!
//! How the letters are measured is shared by all paragraphs that are printed alike, wherever they are and however they
//! were written: so this is asked of the paragraph as it was read, never of what was measured.

use serde::{Deserialize, Serialize};

use super::flow::{Flow, Of, Put};
use super::paging::{Page, PageBox, Piece};
use crate::read::reading::{Place, Step, Text, What};

/// What kind of text or thing something is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Kind {
    Text,
    Note,
    Caption,
    Picture,
    Formula,
    Table,
}

/// A letter of a text of the writer's, as far into it as the positions of an editor count.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct Spot {
    #[serde(flatten)]
    pub place: Place,
    #[serde(default)]
    pub at: u32,
}

/// The paragraph that some lines are of, as it was read, with its place and its style.
pub(crate) struct Source<'a> {
    pub text: &'a Text,
    pub kind: Kind,
    pub place: Place,
    pub style: &'a str,
    /// All of it was made of the citation that stands there in the text of its place.
    pub made: Option<u32>,
}

/// The same without its place: the paragraph itself, where something is one.
pub(crate) fn as_read(flow: &Flow, of: Of) -> Option<&Text> {
    match of {
        Of::Item(item) => match &flow.read.items.get(item)?.what {
            What::Text(text) => Some(text),
            _ => None,
        },
        Of::Caption { .. } => match &flow.shown(of)?.what {
            What::Picture(picture) => picture.caption.as_ref(),
            What::Table(table) => table.caption.as_ref(),
            What::Text(text) => Some(text),
            _ => None,
        },
        Of::Cell { .. } => match &flow.in_cell_of(of)?.what {
            What::Text(text) => Some(text),
            _ => None,
        },
        Of::Kept { .. } => match &flow.kept_of(of)?.what {
            What::Text(text) => Some(text),
            _ => None,
        },
        Of::Note { .. } => flow.read.notes.get(flow.note(of)?)?.text.as_ref(),
        Of::Picture { .. } => None,
    }
}

/// Which paragraph some lines are of, with its place and its style.
pub(crate) fn source_of(flow: &Flow, of: Of) -> Option<Source<'_>> {
    let text = as_read(flow, of)?;
    Some(match of {
        Of::Item(item) => {
            let item = flow.read.items.get(item)?;
            if let Some(note) = item.note {
                return Some(source_of_note(flow, note, text));
            }
            // A formula that could not be read stands as it was written, and is one thing all the same.
            let kind = if item.style == "equation" { Kind::Formula } else { Kind::Text };
            Source { text, kind, place: item.place.clone(), style: &item.style, made: None }
        }
        Of::Caption { .. } => {
            let item = flow.shown(of)?;
            match &item.what {
                // A formula beside others that could not be read.
                What::Text(_) => {
                    let (place, style) = (item.place.clone(), item.style.as_str());
                    Source { text, kind: Kind::Formula, place, style, made: None }
                }
                what => {
                    let style = if matches!(what, What::Table(_)) { "caption-table" } else { "caption-figure" };
                    Source { text, kind: Kind::Caption, place: item.place.to(Step::Caption), style, made: None }
                }
            }
        }
        Of::Cell { .. } => {
            let item = flow.in_cell_of(of)?;
            Source { text, kind: Kind::Text, place: item.place.clone(), style: &item.style, made: None }
        }
        Of::Kept { .. } => {
            let item = flow.kept_of(of)?;
            Source { text, kind: Kind::Text, place: item.place.clone(), style: &item.style, made: None }
        }
        Of::Note { .. } => source_of_note(flow, flow.note(of)?, text),
        Of::Picture { .. } => return None,
    })
}

/// The same of a note, wherever it stands.
fn source_of_note<'a>(flow: &'a Flow, note: usize, text: &'a Text) -> Source<'a> {
    let note = &flow.read.notes[note];
    let mut place = note.place.clone();
    let called = || place.steps.pop().and_then(|step| if let Step::Note(at) = step { Some(at) } else { None });
    let made = note.made.then(called).flatten();
    Source { text, kind: Kind::Note, place, style: note.style, made }
}

/// The place of the text that some lines are of.
pub(crate) fn place_of(flow: &Flow, of: Of) -> Option<Place> {
    source_of(flow, of).map(|source| source.place)
}

/// Something that is put on a page: on which, by its place among them, in
/// which box and which piece of what that holds, and what it is of.
#[derive(Clone, Copy)]
pub(crate) struct At<'a> {
    pub page: usize,
    pub of: &'a PageBox,
    pub piece: &'a Piece,
    pub put: &'a Put,
}

/// All that is put on the pages.
pub(crate) fn all_put(pages: &[Page]) -> impl Iterator<Item = At<'_>> {
    pages.iter().enumerate().flat_map(|(page, there)| {
        let pieces = there.boxes.iter().flat_map(|of| of.holds.pieces().iter().map(move |piece| (of, piece)));
        pieces.flat_map(move |(of, piece)| piece.filled.things.iter().map(move |put| At { page, of, piece, put }))
    })
}

/// The texts that a thing has: its own, what is said of its pictures, and the
/// notes called in it, also those that stand at the end.
pub(crate) fn texts_of(flow: &Flow, item: usize) -> impl Iterator<Item = Of> {
    let captions = (0..flow.shots(item).len()).map(move |nth| Of::Caption { item, nth });
    let kept = flow.read.items.get(item).map_or(0, |item| item.kept.len());
    let captions = captions.chain((0..kept).map(move |nth| Of::Kept { item, nth }));
    let cells = (0..flow.cells(item)).map(move |nth| Of::Cell { item, nth });
    let notes = (0..flow.calls(item).len()).map(move |nth| Of::Note { item, nth });
    let at_end = flow.ended(item).iter().map(|&note| Of::Item(note));
    std::iter::once(Of::Item(item)).chain(captions).chain(cells).chain(notes).chain(at_end)
}
