//! The pages of a document, as the rest of the program has them. The page
//! engine, which makes them, is a crate of its own (`crates/pages/`). Here
//! is what is beside it: the child process that keeps the pages while the window
//! shows them (`served.rs`), and Pandoc asked for what the engine must know (`asking.rs`).
//!
//! What the window's side uses of the engine is let through at the end. The core
//! itself names the engine: only what is asked of the kept pages is asked here.
//! What each of them is, is said at the engine's own door,
//! `crates/pages/src/lib.rs`.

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

/// Where the letters of a text stand, which letter is nearest a point, and where the first of a box would stand.
pub use served::{first_in, letters, nearest};

/// How something on the pages is set, and where the design says it.
pub use served::look;

/// The boxes that name an element or a picture.
pub use served::boxes;

/// What is to be said of the design for something to be done to a page.
pub use served::lay;

/// The designs of pages that can be chosen for a page.
pub use served::designs;

/// The scripts that a document has letters of, for a font to be chosen for one.
pub use served::scripts;

/// What there is to keep two texts in step by.
pub use served::in_step;

/// Writes the pages as a PDF.
pub use served::pdf;

/// What is told of the pages laid as a booklet.
pub use served::booklet;

/// Draws sides of the sheets of a booklet.
pub use served::sides;

/// What Word and Writer can have of what is set on the pages.
pub use served::for_files;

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

// What is let through of the engine, for the window's side.
pub use glaukopis_pages::{
    Adjusted, Asked, AskedOf, Booklet, BookletTold, BoxOn, BoxShown, By, Design, DesignShown, EmptyBox, FacingMap,
    Following, FontFamily, FontHas, FontUsed, ForType, Found, Given, Handle, InStep, Lack, Lacking, Laid, Laying,
    Leads, LettersLine, Look, LookTold, Made, MapBox, MapCell, MapKind, MapLine, MapNumber, MapPanel, MapSign,
    MapThing, Margins, Nearer, Nearest, Node, NumbersHold, NumbersOf, NumbersTold, On, PageEdge, PageLaid, PageMap,
    PageNumbers, PageOf, PagesMade, Place, Repeats, Rule, Run, ScriptUsed, Scripts, Shape, Spot, Step, There, Thing,
    Trouble, Unheld, Untied, Whose, Why, all_scripts, font_families, font_families_with, font_file, font_has, known,
    said_of, settle_fonts,
};
