//! What other files are made of from a document: Pandoc's tree of it, with
//! its kinds of paragraph, its pictures and its tables; and its references as BibLaTeX.
//! The document itself, as the interface hands it over, is a crate of its
//! own (`crates/document/`), which is let through here.

pub mod bibliography;
pub mod pandoc;
mod passages;
pub(crate) mod placing;
pub(crate) mod samples;

pub use glaukopis_document::*;
