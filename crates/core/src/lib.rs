//! The core of Glaukopis: everything that is data and not interface.
//!
//! This crate does not depend on Tauri. The desktop application and the
//! command-line tools both call it.
//!
//! What it stands on are crates of their own: `crates/base/`, `crates/document/`
//! and the page engine, `crates/pages/`. What others need of them is let
//! through here.

pub mod changes;
mod children;
pub mod document;
pub mod duplicates;
pub mod export;
pub mod files;
pub mod found;
pub mod images;
pub mod import;
pub mod isolated;
pub mod languages;
pub mod library;
pub mod lookup;
pub mod net;
pub mod notebook;
pub mod notices;
pub mod ocr;
pub mod onefile;
pub mod pages;
#[cfg(test)]
mod parts_tests;
pub mod paths;
pub mod pdf;
pub mod projectfile;
pub mod projects;
pub mod readable;
pub mod references;
pub mod releases;
pub mod settings;
pub mod sharing;
pub mod sidefile;
pub mod spelling;
pub mod styles;
pub mod surfaces;
pub mod sync;
pub mod tasks;
pub mod templates;
#[cfg(test)]
pub(crate) mod testing;
pub mod tools;
mod unpacking;
pub mod written;

pub use glaukopis_base::{Error, Result, error, fsutil, i18n, tr};
pub use glaukopis_document::bib;
