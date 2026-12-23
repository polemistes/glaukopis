//! The references of a document as BibLaTeX, and the little document that shows
//! what a reference style does. The document itself, as the interface hands it
//! over, is a crate of its own (`crates/document/`), which is let through here.
//! What other files are made of from it is in `export/`.

pub mod bibliography;
pub(crate) mod samples;

pub use glaukopis_document::*;
