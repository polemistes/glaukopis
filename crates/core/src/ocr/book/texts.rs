//! The text snippets of a book, set into pages (`docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
//! stage 6).
//!
//! A text is a document of its own in the plainest look a document has: its
//! name as the heading over it, its paragraphs as they were handed over
//! (bold, italic, lists and the rest come through as they do in any
//! document), set by the same Pandoc and Typst that set every document. No
//! typesetter is made here: this only asks for one document and takes its
//! pages. The pages are the size of the pages beside them in the book, the
//! margins the plain look has, made smaller where the page is small.
//!
//! The pages carry their own words, so the book is searched without
//! Tesseract in them.

use std::collections::BTreeMap;
use std::path::Path;
use std::sync::atomic::AtomicBool;

use serde::Deserialize;

use crate::document::{Block, Document, Inline, Section, walk};
use crate::error::{Error, IoContext, Result};
use crate::export::{self, Context, ExportOptions, Request, Target};
use crate::formats::{DocumentFormat, Length, Margin};
use crate::tr;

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
        | Inline::LineMark { .. } => false,
    }
}

/// The size of a page of A4 in points, which every text is set to where no
/// image is beside it, and which margins are scaled against.
pub const A4: (f32, f32) = (595.28, 841.89);

/// The plain look of a document, on a page of this size (width and height
/// in points): the margins the plain look has, as large as they are on A4
/// and made smaller as the shorter side of the page is smaller than that of
/// A4, to no less than a third; no number at the foot, since the pages of
/// images beside it have none.
fn plain_look(size: (f32, f32)) -> DocumentFormat {
    let mut format = DocumentFormat::default();
    let (width, height) = (size.0.max(72.0), size.1.max(72.0));
    let scale = (width.min(height) / A4.0.min(A4.1)).clamp(1.0 / 3.0, 1.0);
    let margin = |length: Length| Length::pt((length.points() * scale * 10.0).round() / 10.0);
    let page = &mut format.page;
    page.size = "custom".into();
    page.width = Length::pt(width);
    page.height = Length::pt(height);
    page.margin_top = margin(page.margin_top);
    page.margin_bottom = margin(page.margin_bottom);
    page.margin_left = margin(page.margin_left);
    page.margin_right = margin(page.margin_right);
    format.footer = Margin::default();
    format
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
    let key = format!("text-{number}");
    let mine = Context {
        tools: ctx.tools,
        resources: ctx.resources,
        styles: ctx.styles,
        library: ctx.library,
        work: place.to_path_buf(),
        fonts: ctx.fonts,
        pictures: ctx.pictures,
    };
    let mut request = Request::new(document_of(text), "", plain_look(size), key.clone());
    request.format.readied(None);
    let path = place.join(format!("{key}.pdf"));
    let exported = export::export_until(&mine, &request, Target::Pdf, &path, &ExportOptions::default(), stop)?;
    for warning in &exported.warnings {
        tracing::info!(%warning, "a text of a book was set with a warning");
    }
    let bytes = std::fs::read(&path).context(|| tr!("io-reading", path = &path))?;
    let _ = std::fs::remove_file(&path);
    if bytes.is_empty() {
        return Err(Error::invalid("Typst made no pages"));
    }
    Ok(bytes)
}
