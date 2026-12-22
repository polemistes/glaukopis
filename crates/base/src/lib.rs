//! What every other crate of Glaukopis stands on: errors, files written so
//! that a crash leaves none half, the words that are said to the user and those that
//! documents print, the forms of numbers, and the files of a library: where they lie
//! and what a picture among them is.

pub mod error;
pub mod fsutil;
pub mod i18n;
pub mod pictures;
pub mod roman;
pub mod stored;
#[cfg(any(test, feature = "testing"))]
pub mod testing;

pub use error::{Error, Result};
