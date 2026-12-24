//! The text snippets of a book, set into pages (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 6).
//!
//! A text is a document of its own in the plainest look a document has: its
//! name as the heading over it, its paragraphs as they were handed over
//! (bold, italic, lists and the rest come through as they do in any
//! document), on pages made as those of every document are (`pages/`), in the
//! plain design. The pages are the size of the pages beside them in the book,
//! and their margins smaller where the page is small.
//!
//! The pages carry their own words, so the book is searched without
//! Tesseract in them.

use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;

use serde::Deserialize;
use serde_json::json;

use crate::document::{Block, Document, Inline, Section, walk};
use crate::error::{IoContext, Result};
use crate::export::Context;
use crate::export::form::NearerSaid;
use crate::pages::{self, Wanted};
use crate::tr;
use glaukopis_pages::Said;

/// A text snippet as a book is made of it: its name and its text.
#[derive(Debug, Clone, Default, Deserialize)]
pub struct Text {
    /// Printed as a heading over the text; nothing is printed where it is empty.
    #[serde(default)]
    pub name: String,
    /// The text, in the form a document's text is handed over in.
    #[serde(default)]
    pub blocks: Vec<Block>,
}

impl Text {
    /// Whether it has anything to set: a snippet with no words has no page.
    /// A picture, a table or a formula is something to set, and so are the
    /// words of a note at the foot of a page.
    pub fn has_words(&self) -> bool {
        let found = std::cell::Cell::new(false);
        walk(
            &self.blocks,
            &mut |block| {
                if matches!(block, Block::Figure { .. } | Block::Table(_) | Block::Equation { .. }) {
                    found.set(true);
                }
            },
            &mut |line| {
                if line.iter().any(says_something) {
                    found.set(true);
                }
            },
        );
        found.get()
    }
}

/// Whether an inline stands for words: not a break, a mark, a space, or what
/// points out of the text (`without_pointers`), which is not set.
fn says_something(inline: &Inline) -> bool {
    match inline {
        Inline::Text { text, .. } => !text.trim().is_empty(),
        Inline::Math { .. } => true,
        Inline::Footnote { content, .. } => content.iter().any(says_something),
        Inline::Citation { .. }
        | Inline::CrossRef { .. }
        | Inline::Break
        | Inline::RefMark { .. }
        | Inline::LineMark { .. }
        | Inline::Field { .. } => false,
    }
}

/// The size of a page of A4 in points, which every text is set to where no
/// image is beside it, and which margins are scaled against.
pub const A4: (f32, f32) = (595.28, 841.89);

/// What the plain design has otherwise, on a page of this size (width and
/// height in points): the margins 2.5 cm on A4 and made smaller as the shorter side
/// of the page is smaller than that of A4, to no less than a third; no
/// number at the foot, since the pages of images beside it have none; and
/// the name no further down than the text of any page begins.
fn plain_look(size: (f32, f32)) -> Said {
    let (width, height) = (f64::from(size.0.max(72.0)), f64::from(size.1.max(72.0)));
    let scale = (width.min(height) / f64::from(A4.0)).clamp(1.0 / 3.0, 1.0);
    let margin = (70.87 * scale * 10.0).round() / 10.0;
    let said = json!({
        "single": true,
        "pages/text/width": width,
        "pages/text/height": height,
        "pages/text/top": margin,
        "pages/text/foot": margin,
        "pages/text/inner": margin,
        "pages/text/outer": margin,
        "pages/text/boxes/number": null,
        "styles/heading-1/before": 0,
    });
    said.as_object().cloned().unwrap_or_default()
}

/// Takes away what points out of the text, to a reference of the library or
/// to something in a project: in a document of its own, with no library and
/// no project, it would print that the reference was not found.
fn without_pointers(blocks: &mut [Block]) {
    fn inlines(list: &mut Vec<Inline>) {
        list.retain(|i| !matches!(i, Inline::Citation { .. } | Inline::CrossRef { .. }));
        for inline in list.iter_mut() {
            if let Inline::Footnote { content, .. } = inline {
                inlines(content);
            }
        }
    }
    for block in blocks {
        match block {
            Block::Paragraph { content, .. } => inlines(content),
            Block::Parallel { left, right } => {
                without_pointers(left);
                without_pointers(right);
            }
            Block::Figure { caption, .. } => inlines(caption),
            Block::Table(table) => {
                inlines(&mut table.caption);
                for cell in table.rows.iter_mut().flatten() {
                    without_pointers(&mut cell.content);
                }
            }
            Block::Row { items } => without_pointers(items),
            Block::Equation { .. } | Block::Break { .. } => {}
        }
    }
}

/// The text as a document of its own: its name the one heading, its words under it.
fn document_of(text: &Text) -> Document {
    let heading = (!text.name.trim().is_empty())
        .then(|| vec![Inline::Text { text: text.name.trim().to_owned(), marks: BTreeMap::new() }]);
    let mut blocks = text.blocks.clone();
    without_pointers(&mut blocks);
    Document { sections: vec![Section { level: 1, heading, blocks, ..Default::default() }], ..Default::default() }
}

/// Sets a text into pages the size given, as a PDF, in the directory `place`
/// (which is made, and is the caller's to remove). `number` tells this
/// text's work from the others'.
pub fn pdf_of(
    ctx: &Context,
    text: &Text,
    size: (f32, f32),
    place: &Path,
    number: usize,
    stop: &AtomicBool,
) -> Result<Vec<u8>> {
    let dir = place.join(format!("text-{number}"));
    std::fs::create_dir_all(&dir).context(|| tr!("io-creating", path = &dir))?;
    let wanted = Wanted {
        document: document_of(text),
        design: None,
        changes: vec![plain_look(size)],
        nearer: NearerSaid::default(),
        tools: ctx.tools.clone(),
        resources: ctx.resources.to_path_buf(),
        // It cites nothing, so that no style is ever read.
        style: PathBuf::new(),
        pictures: ctx.pictures.map(Path::to_path_buf),
    };
    let (bytes, trouble) = pages::pdf_here(&wanted, &dir, stop)?;
    if !trouble.is_empty() {
        tracing::info!(?trouble, "a text of a book was set with something to say of it");
    }
    Ok(bytes)
}
