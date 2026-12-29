//! How the small things that texts and records are made of are written:
//! the identifiers of works, locators, numbers in Roman letters, the
//! entities of HTML, page ranges, the names of languages, times. Each is read and
//! put in its form here, and only here, wherever it is met: in the library,
//! the lookup, the imports, the reading of PDFs and of documents. The words of a
//! text are counted here too, by the one rule there is; and what files of other
//! kinds ask of the kinds of paragraph and of words by their ids is here.

pub mod entities;
pub mod identifiers;
pub mod kinds;
pub mod languages;
pub mod locators;
pub mod pages;
pub mod times;
pub mod words;
pub use glaukopis_base::roman;
