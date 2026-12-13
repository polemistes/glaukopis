//! The pages of a document written as a PDF, as they are drawn
//! (`drawing.rs`), so that what is printed is what was seen. There is
//! besides what words lead to when they are pressed, and what the document
//! says of itself.

use typst::foundations::{Datetime, Smart};
use typst::model::DocumentInfo;

use super::book::Book;
use super::drawing;
use crate::document::Document;
use crate::error::Result;

/// What a file says of itself outside its pages.
#[derive(Debug, Clone, Default)]
pub struct About {
    pub title: String,
    /// Every author with a name, whether the pages name them or not.
    pub authors: Vec<String>,
    pub keywords: Vec<String>,
    pub language: Option<String>,
    /// The document names nobody, and no picture in it says anything of itself.
    pub anonymous: bool,
}

impl About {
    /// What a document says of itself, as it is for readers
    /// ([`Document::for_readers`]).
    pub fn of(document: &Document) -> About {
        let named = |of: String| Some(of.trim().to_owned()).filter(|of| !of.is_empty());
        About {
            title: document.title_plain(),
            authors: document.authors().filter_map(|of| named(of.name.clone())).collect(),
            keywords: document.keywords.iter().cloned().filter_map(named).collect(),
            language: document.language.clone().and_then(named),
            anonymous: document.anonymous,
        }
    }
}

/// The pages of a book as a PDF, with what is told of the document in it.
pub fn written(book: &Book, about: &About) -> Result<Vec<u8>> {
    let info = DocumentInfo {
        title: Some(about.title.as_str().into()).filter(|_| !about.title.is_empty()),
        author: about.authors.iter().map(|of| of.as_str().into()).collect(),
        keywords: about.keywords.iter().map(|of| of.as_str().into()).collect(),
        date: Smart::Custom(None::<Datetime>),
        ..DocumentInfo::default()
    };
    drawing::pdf(&book.flow, &book.pages, &book.running, info)
}
