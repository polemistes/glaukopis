//! What is collected from outside (see `README.md`).
//!
//! What a file says of itself, read before it is copied into the store, is
//! in `facts`. What the plugin for Firefox collects comes through the helper
//! Firefox starts (`host`, the application in another role) into an inbox
//! (`inbox`), from which the application takes it; Firefox is told of the
//! helper in `firefox`. A note written in a window of its own, the
//! application in yet another role, goes into the same inbox
//! (`note_window`), and so does what another app hands over on a phone
//! (`shared`). A file the page holds is taken in piece by piece (`pieces`).
//! A photograph is made smaller, where the phone's setting says so, before
//! it is kept, by the core for what is handed over with no page running
//! (`smaller`), by the page for what it holds.

pub mod cut;
pub mod facts;
pub mod firefox;
pub mod host;
pub mod inbox;
pub mod into_document;
pub mod note_window;
pub mod pieces;
pub mod shared;
pub mod smaller;

pub use facts::{Camera, Facts, Pixels, Place, facts, facts_of};
