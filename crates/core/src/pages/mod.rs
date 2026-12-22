//! The pages of a document, made by Glaukopis itself.
//!
//! The plan is `docs/plans/typesetting-anew/plan.md`, and how far it has come
//! `progress.md` beside it. A document is read ([`reading`]) into paragraphs
//! that are ready for their lines ([`ready`]), each in the look that the
//! design ([`design`]) says, and with what the program makes of it, a contents
//! or a bibliography (`made.rs`), with what is said within one element of it
//! ([`within`]) and of one place alone ([`adjusting`]). Typst is asked for letters ([`letters`]); where
//! the lines end is chosen here ([`lines`]). How pages are made, and what the
//! boxes on them carry, is said in the design too ([`sheet`]); which part of
//! the document goes into a box is settled first ([`carried`]), so that each
//! text has its own way through the row of things ([`rows`], [`blocks`]).
//! Each is put into its boxes ([`flow`], `down.rs`, `filling.rs`), round what is in its
//! way (`around.rs`, [`shapes`]), as small as they must be where a box says so (`fitted.rs`), or on the line where what is before it ends (`runs.rs`), with its pictures ([`figure`]), the notes at
//! their foot (`feet.rs`), beside their lines (`margin.rs`) or at the end (`ends.rs`), page after page
//! ([`paging`]), and drawn ([`drawing`]) for the window and written as a PDF ([`pdf`]), with what
//! a page says of itself ([`running`]), with the numbers of pages that the text says, and what words lead to
//! ([`leads`]). A design may hold pictures of its own ([`held`]). A [`book`] has its pages follow what
//! is changed. What the window is told of pages is in [`told`] and [`map`], and
//! the child that keeps them for it is [`served`]; and what a font has that can be chosen in [`fonts`].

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
