//! The design of a document as a style sheet: for a page of the web, and for
//! a book that a reader of e-books sets.

use super::form::Form;

/// The styles of a page of the web.
pub fn page_styles(_f: &Form) -> String {
    String::new()
}

/// The styles of a book for readers of e-books.
pub fn book_styles(_f: &Form) -> String {
    String::new()
}
