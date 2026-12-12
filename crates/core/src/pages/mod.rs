//! The pages of a document, made by Glaukopis itself.
//!
//! The plan is `docs/plans/typesetting-anew/plan.md`, and how far it has come
//! `progress.md` beside it. Typst is asked for letters ([`letters`]);
//! where the lines end is chosen here ([`lines`]).

pub mod colour;
pub mod letters;
pub mod lines;
#[cfg(test)]
mod lines_tests;
pub mod ready;
pub mod settings;
