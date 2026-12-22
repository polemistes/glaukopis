//! The pages of a document, made by Glaukopis itself: read, set, drawn and
//! written as a PDF.
//!
//! `README.md` beside this file says how a document goes through the engine,
//! which file does what, what must be kept when it is changed, and how it is
//! tested.

mod abbreviations;
pub mod adjusting;
#[cfg(test)]
mod adjusting_tests;
mod around;
#[cfg(test)]
mod as_before_tests;
pub mod asking;
pub mod blocks;
pub mod book;
#[cfg(test)]
mod book_tests;
pub mod booklet;
#[cfg(test)]
mod booklet_tests;
#[cfg(test)]
mod boxes_tests;
#[cfg(test)]
mod breaks_tests;
pub mod carried;
pub mod cells;
#[cfg(test)]
mod cells_tests;
pub mod colour;
pub mod counting;
pub mod design;
pub mod designs;
#[cfg(test)]
mod designs_tests;
mod down;
pub mod drawing;
#[cfg(test)]
mod drawn_tests;
#[cfg(test)]
mod edge_tests;
mod ends;
#[cfg(test)]
mod ends_tests;
pub mod everything;
mod feet;
#[cfg(test)]
mod feet_tests;
pub mod figure;
#[cfg(test)]
mod figure_tests;
mod filling;
mod fitted;
#[cfg(test)]
mod fitted_tests;
pub mod flow;
#[cfg(test)]
mod flow_tests;
pub mod fonts;
pub mod formula;
pub mod held;
#[cfg(test)]
mod held_tests;
pub mod keeping;
#[cfg(test)]
mod keeping_tests;
pub mod lacks;
#[cfg(test)]
mod lacks_tests;
#[cfg(test)]
mod laid_tests;
pub mod laying;
#[cfg(test)]
mod laying_tests;
pub mod leads;
#[cfg(test)]
mod leads_tests;
pub mod letters;
pub mod lines;
#[cfg(test)]
mod lines_tests;
#[cfg(test)]
pub(crate) mod listing_tests;
mod made;
#[cfg(test)]
mod made_tests;
pub mod map;
#[cfg(test)]
mod map_tests;
mod margin;
#[cfg(test)]
mod memory_tests;
pub mod numbered;
pub mod on_pages;
#[cfg(test)]
mod on_pages_tests;
pub mod order;
#[cfg(test)]
mod page_tests;
pub mod paging;
pub mod pdf;
pub mod picture;
#[cfg(test)]
mod pictures_tests;
#[cfg(test)]
mod printed_tests;
mod putting;
pub mod quarter;
pub mod reading;
#[cfg(test)]
mod reading_tests;
pub mod ready;
pub mod rows;
pub mod running;
mod runs;
#[cfg(test)]
mod runs_tests;
pub mod served;
pub mod settings;
pub mod shapes;
pub mod sheet;
pub mod table;
#[cfg(test)]
mod table_tests;
pub mod ties;
#[cfg(test)]
mod ties_tests;
pub mod told;
mod toned;
#[cfg(test)]
mod types_books_tests;
#[cfg(test)]
mod types_covers_tests;
#[cfg(test)]
mod types_handed_tests;
#[cfg(test)]
mod types_pictures_tests;
#[cfg(test)]
mod types_sheets_tests;
#[cfg(test)]
mod types_stage_tests;
#[cfg(test)]
mod types_tests;
#[cfg(test)]
mod whole_tests;
pub mod within;
#[cfg(test)]
mod words_tests;
