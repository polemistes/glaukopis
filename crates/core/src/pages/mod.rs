//! The pages of a document, made by Glaukopis itself.
//!
//! The plan is `docs/plans/typesetting-anew/plan.md`, and how far it has come
//! `progress.md` beside it. A document is read ([`reading`]) into paragraphs
//! that are ready for their lines ([`ready`]), each in the look that the
//! design ([`design`]) says. Typst is asked for letters ([`letters`]); where
//! the lines end is chosen here ([`lines`]). The row of paragraphs
//! ([`blocks`]) is put into boxes ([`flow`]), the notes at their foot
//! (`feet.rs`), page after page ([`paging`]), and drawn ([`drawing`]) for the
//! window and as a PDF. A [`book`] has its pages follow what is changed.

pub mod asking;
pub mod blocks;
pub mod book;
#[cfg(test)]
mod book_tests;
pub mod colour;
pub mod counting;
pub mod design;
pub mod drawing;
mod feet;
#[cfg(test)]
mod feet_tests;
pub mod flow;
#[cfg(test)]
mod flow_tests;
pub mod formula;
pub mod letters;
pub mod lines;
#[cfg(test)]
mod lines_tests;
pub mod order;
pub mod paging;
pub mod reading;
#[cfg(test)]
mod reading_tests;
pub mod ready;
pub mod settings;
