//! The pages of a document, made by Glaukopis itself: read, set, drawn and
//! written as a PDF.
//!
//! `README.md` in the folder over this one says how a document goes through the engine,
//! which file does what, what must be kept when it is changed, and how it is
//! tested.
//!
//! **This file is the engine's one door.** Whoever is outside it uses what is
//! named here and nothing else: every module is private, and so is every
//! function of what is let out that nobody outside asks for (`pub(super)`).
//! Where someone needs to know something more, they are given a function that
//! answers it, not the thing it is worked out from. The core lets through
//! what others use of it (`crates/core/src/pages/mod.rs`), and there the compiler
//! says when nobody uses a thing any more.

// ---------------------------------------------------------------------------
// A document made into pages
// ---------------------------------------------------------------------------

/// What must be asked of another program before a document is read.
pub use asked::questions;

/// The formulas and the citations that are to be asked for.
pub use asked::Questions;

/// The citations that are worked out by themselves, and who lists them.
pub use asked::Range;

/// The citations of one of the lines of those.
pub use asked::citations as citations_of;

/// What was answered, for the reading.
pub use asked::Answers;

/// A work, as a bibliography has it.
pub use asked::Work;

/// Reads a document into what its pages are made of.
pub use reading::read;

/// What came of that.
pub use reading::Read;

/// A document with its pages, which follow it, and are asked by its functions (`telling.rs`).
pub use book::Book;

/// What a document says of itself, for its PDF.
pub use pdf::About;

/// Lets go of what Typst remembers of the letters it was asked for: when pages are made.
pub use letters::let_go as let_go_of_letters;

// ---------------------------------------------------------------------------
// What a book is asked, and what it tells
// ---------------------------------------------------------------------------

/// The list of the pages, and what the writer is to know of them.
pub use told::PagesMade;

/// What stands where on one page: what clicking and marking read.
pub use map::PageMap;

/// A letter of the writer's text, whose place on the pages is asked for.
pub use source::Spot;

/// Where that letter stands.
pub use map::Found;

/// Of what it is asked how it is set: a text, a box, a page or the document.
pub use everything::AskedOf;

/// How that is set, and where the design says it.
pub use map::LookTold;

/// A box that names an element or a picture.
pub use map::BoxOn;

/// Something that is to be done to a page: add one, move it, give it another design.
pub use laying::Laying;

/// What is to be said of the design for that to be done.
pub use laying::Laid;

/// A design of pages that can be chosen for a page, as it is shown.
pub use designs::DesignShown;

/// What there is to keep two texts in step by.
pub use ties::Found as InStep;

/// What a PDF is made for: a screen, a press, an archive.
pub use pdf::Made;

/// The booklet that the pages are to be laid as.
pub use booklet::Booklet;

/// Its sheets, their size, and what was done to the pages.
pub use booklet::Told as BookletTold;

/// One thing that the pages lack to be printed on a press, and where.
pub use lacks::Lack;

// ---------------------------------------------------------------------------
// What the above is made of. The window reads every part of it (`src/lib/api/pages.ts`),
// and the test of the contract makes one of each.
// ---------------------------------------------------------------------------

/// Which text of the document: its element, and the way to it there.
pub use reading::Place;

/// One step of that way.
pub use reading::Step;

/// What is known of a page before it is drawn.
pub use told::PageOf;

/// What the page is among those it is one of, where it can be laid by hand.
pub use laying::PageLaid;

/// A paragraph that was set a line longer or shorter.
pub use told::Given;

/// What the line was given for.
pub use keeping::Why;

/// How the page is numbered.
pub use told::NumbersOf;

/// A place where something is said of the numbers of pages.
pub use told::NumbersTold;

/// What says it: the design, or an adjustment.
pub use numbered::By;

/// What is said there.
pub use design::PageNumbers;

/// Whether it holds on one page, from there on, or in an element.
pub use adjusting::NumbersHold;

/// Something the writer is to know of the pages.
pub use told::Trouble;

/// The rule that a page breaks.
pub use on_pages::Rule;

/// What stands past the foot of a page.
pub use on_pages::Thing;

/// A font that the pages are set in, where it does not come with Glaukopis.
pub use told::FontUsed;

/// A tie made by hand that does not hold.
pub use ties::Untied;

/// Why it does not.
pub use ties::Unheld;

/// A text on a page, or a word of it, that something is asked of.
pub use map::Asked;

/// Where words lead when they are pressed.
pub use map::Leads;

/// The margins of a page.
pub use map::Margins;

/// A box in the map of a page.
pub use map::MapBox;

/// A box that shows nothing.
pub use map::EmptyBox;

/// The boxes that reach over the spine from the page that faces this one.
pub use map::FacingMap;

/// What stands in a box.
pub use map::MapThing;

/// What kind of thing that is.
pub use source::Kind as MapKind;

/// A line of it.
pub use map::MapLine;

/// A cell of it, where it is a table.
pub use map::MapCell;

/// A box of a design of pages, as it is shown.
pub use designs::BoxShown;

/// What is lacking.
pub use lacks::Lacking;

/// The edge of the page it is lacking at.
pub use lacks::Side as PageEdge;

/// All settings there are, with what each is where nobody says it.
pub use everything::known;

/// A set of settings as it is told: all of it, also what nobody said.
pub use everything::said_of;

// ---------------------------------------------------------------------------
// The design of a document, read
// ---------------------------------------------------------------------------

/// A design: how each kind of paragraph, of words, of page and of box is set, asked by its functions.
pub use design::Design;

/// The design of a document as a type of the writer's own holds it.
pub use design::ForType;

/// One design laid over another, both as they are written.
pub use design::laid_over;

/// The name of the running text among the styles, the pages and the boxes.
pub use design::TEXT;

/// What someone said of a thing, by the names of the settings.
pub use settings::Said;

/// What is said of less than the whole document: within an element, and of one place.
pub use adjusting::Nearer;

/// What is said of one place alone.
pub use adjusting::Adjusted;

/// What that is said of: words, a line, a picture, a page.
pub use adjusting::On;

/// Where in the element it stands.
pub use adjusting::There;

/// All that can be said of a paragraph and its words, with nothing left unsaid.
pub use settings::Look;

/// How lines stand between the sides.
pub use settings::Align;

/// Where a paragraph begins: a page, a column.
pub use settings::Begins;

/// How letters are capitals.
pub use settings::Caps;

/// How a page is made, with its boxes.
pub use sheet::PageDesign;

/// A box on a page, and where it stands there.
pub use sheet::BoxDesign;

/// What a box carries.
pub use sheet::Carries;

/// A part of a page.
pub use sheet::Rect;

/// A picture of the design's own, in its box.
pub use held::Held;

/// The same as a file of another program can have it.
pub use held::Flat;

/// A number before something, by its example: `@figure 1.1.`.
pub use counting::Sign;

/// A colour as the web writes it, for what knows no inks.
pub use colour::hex as hex_colour;

// ---------------------------------------------------------------------------
// What the files that have no pages of ours are told of a document
// ---------------------------------------------------------------------------

/// Tells of every element, and the numbers of pictures, tables and formulas, as the pages have them.
pub use in_files::told;

/// What is told of one element: its style, its number, and what it begins on.
pub use in_files::Told;

/// A number as it is printed, and as it is called elsewhere.
pub use counting::Written;

/// The line of an element's authors.
pub use in_files::Byline;

/// An entry of a contents that no other program can make of the names alone.
pub use made::Listed;

/// How the pages are numbered from where an element begins.
pub use numbered::InFiles;

/// How far the letters of a font reach over the line and under it.
pub use letters::reach_of;

/// A drawing as a PDF of one page.
pub use pdf::drawing as drawing_as_pdf;

/// What the profile of a printing press says of itself, or what is wrong with it.
pub use pdf::press::said_of as said_of_profile;

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

/// Says where the fonts are that come with Glaukopis, and those that the document carries: before any is asked for.
pub use fonts::settle as settle_fonts;

/// The families there are.
pub use fonts::families as font_families;

/// One of them.
pub use fonts::Family as FontFamily;

/// Whose it is: Glaukopis', the document's or the computer's.
pub use fonts::Whose;

/// What a family has that can be chosen.
pub use fonts::has_with as font_has;

/// Its weights, its widths, its italic, and the features of its letters.
pub use fonts::FontHas;

/// The file of a family that is so bold, upright or italic.
pub use fonts::file_with as font_file;

/// The families that a file holds.
pub use fonts::families_in as font_families_in;

/// The ending that the file of a font has, by what is in it; nothing of what is no font.
pub use fonts::ending_of as font_ending;

/// Whether a file is of a font of this computer.
pub use fonts::is_of_computer as is_font_of_computer;

/// The folder of what comes with Glaukopis, as it was settled on.
pub use fonts::resources;

// ---------------------------------------------------------------------------
// The engine
// ---------------------------------------------------------------------------

mod abbreviations;
mod adjusting;
#[cfg(test)]
mod adjusting_tests;
#[cfg(test)]
mod answers_tests;
mod around;
#[cfg(test)]
mod as_before_tests;
mod asked;
mod blocks;
mod book;
#[cfg(test)]
mod book_tests;
mod booklet;
#[cfg(test)]
mod booklet_tests;
#[cfg(test)]
mod boxes_tests;
#[cfg(test)]
mod breaks_tests;
mod carried;
mod cells;
#[cfg(test)]
mod cells_tests;
mod colour;
mod counting;
mod design;
mod designs;
#[cfg(test)]
mod designs_tests;
mod down;
mod drawing;
#[cfg(test)]
mod drawn_tests;
#[cfg(test)]
mod edge_tests;
mod ends;
#[cfg(test)]
mod ends_tests;
mod everything;
mod feet;
#[cfg(test)]
mod feet_tests;
mod figure;
#[cfg(test)]
mod figure_tests;
mod filling;
mod fitted;
#[cfg(test)]
mod fitted_tests;
mod flow;
#[cfg(test)]
mod flow_tests;
mod fonts;
mod formula;
mod held;
#[cfg(test)]
mod held_tests;
mod in_files;
mod keeping;
#[cfg(test)]
mod keeping_tests;
mod lacks;
#[cfg(test)]
mod lacks_tests;
#[cfg(test)]
mod laid_tests;
mod laying;
#[cfg(test)]
mod laying_tests;
mod leads;
#[cfg(test)]
mod leads_tests;
mod letters;
mod lines;
#[cfg(test)]
mod lines_tests;
#[cfg(test)]
mod listing_tests;
mod made;
#[cfg(test)]
mod made_tests;
mod map;
#[cfg(test)]
mod map_tests;
mod margin;
#[cfg(test)]
mod memory_tests;
mod numbered;
mod on_pages;
#[cfg(test)]
mod on_pages_tests;
mod order;
#[cfg(test)]
mod page_tests;
mod paging;
#[cfg(test)]
mod parts_tests;
mod pdf;
mod picture;
#[cfg(test)]
mod pictures_tests;
#[cfg(test)]
mod printed_tests;
mod putting;
mod quarter;
mod reading;
#[cfg(test)]
mod reading_tests;
mod ready;
mod rows;
mod running;
mod runs;
#[cfg(test)]
mod runs_tests;
mod settings;
mod shapes;
mod sheet;
mod source;
mod standing;
mod table;
#[cfg(test)]
mod table_tests;
mod telling;
#[cfg(any(test, feature = "testing"))]
pub mod testing;
mod ties;
#[cfg(test)]
mod ties_tests;
mod told;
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
mod within;
#[cfg(test)]
mod words_tests;
