//! The pages of a document, as the rest of the program has them. The page
//! engine, which makes them, is a crate of its own (`crates/pages/`). Here
//! is what is beside it: the child process that keeps the pages while the window
//! shows them (`served.rs`), and Pandoc asked for what the engine must know (`asking.rs`).
//!
//! What is let through of the engine is named at the end, `pub` what the window's
//! side uses, and `pub(crate)` what only the core does: the compiler says when
//! nobody uses it any more. What each of them is, is said at the engine's own
//! door, `crates/pages/src/lib.rs`.

mod asking;
#[cfg(test)]
mod asking_tests;
mod served;

/// All that the pages are made of: the document, its design, and the files they need.
pub use served::Wanted;

/// Begins the child that is to make the pages of a key, and gives the folder it works in.
pub use served::begin;

/// Makes the pages, or has those made before follow the document.
pub use served::make;

/// How long each part of the making took.
pub use served::Took;

/// Draws pages.
pub use served::drawn;

/// A page drawn, or a side of a booklet.
pub use served::PageDrawn;

/// What stands where on pages.
pub use served::maps;

/// Finds where a letter of the text stands.
pub use served::find;

/// How something on the pages is set, and where the design says it.
pub use served::look;

/// The boxes that name an element or a picture.
pub use served::boxes;

/// What is to be said of the design for something to be done to a page.
pub use served::lay;

/// The designs of pages that can be chosen for a page.
pub use served::designs;

/// What there is to keep two texts in step by.
pub use served::in_step;

/// Writes the pages as a PDF.
pub use served::pdf;

/// What is told of the pages laid as a booklet.
pub use served::booklet;

/// Draws sides of the sheets of a booklet.
pub use served::sides;

/// What the pages lack to be printed on a press.
pub use served::lacks;

/// Lets go of the pages of a key.
pub use served::stop;

/// Lets go of all pages.
pub use served::end_all;

/// The task of the child, by its name.
pub(crate) use served::{TASK, serve_task};

/// Makes a document into a PDF at once, in the process that asks, and keeps nothing.
pub(crate) use served::pdf_here;

/// How many documents have their pages kept at once.
#[doc(hidden)]
pub use served::MOST_OPEN;

/// Lets go of the pages that nothing was asked of for so long.
#[doc(hidden)]
pub use served::let_go_idle;

/// The number of the process that keeps the pages of a key.
#[doc(hidden)]
pub use served::serving;

// What is let through of the engine.
pub use glaukopis_pages::{
    Adjusted, Asked, AskedOf, Booklet, BookletTold, BoxOn, BoxShown, By, Design, DesignShown, EmptyBox, FacingMap,
    FontFamily, FontHas, FontUsed, ForType, Found, Given, InStep, Lack, Lacking, Laid, Laying, Leads, Look, LookTold,
    Made, MapBox, MapCell, MapKind, MapLine, MapThing, Margins, Nearer, NumbersHold, NumbersOf, NumbersTold, On,
    PageEdge, PageLaid, PageMap, PageNumbers, PageOf, PagesMade, Place, Rule, Spot, Step, There, Thing, Trouble,
    Unheld, Untied, Whose, Why, font_families, font_file, font_has, known, said_of, settle_fonts,
};
pub(crate) use glaukopis_pages::{
    Align, Begins, BoxDesign, Byline, Caps, Carries, Flat, Held, InFiles, Listed, PageDesign, Rect, Said, Sign, TEXT,
    Told, Written, drawing_as_pdf, font_ending, font_families_in, hex_colour, is_font_of_computer, laid_over, reach_of,
    resources, said_of_profile, told,
};
