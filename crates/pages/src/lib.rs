//! The pages of a document, made by Glaukopis itself: read, set, drawn and
//! written as a PDF.
//!
//! `README.md` in the folder over this one says how a document goes through the engine,
//! which file does what, what must be kept when it is changed, and how it is
//! tested.
//!
//! **This file is the engine's one door.** Whoever is outside it uses what is
//! named here and nothing else: every module is private, and so is every
//! function of what is let out that nobody outside asks for (`pub(crate)`, or
//! `pub(super)` where only its own part does).
//! Where someone needs to know something more, they are given a function that
//! answers it, not the thing it is worked out from. The core lets through
//! what others use of it (`crates/core/src/pages/mod.rs`), and there the compiler
//! says when nobody uses a thing any more.

// ---------------------------------------------------------------------------
// A document made into pages
// ---------------------------------------------------------------------------

/// What must be asked of another program before a document is read.
pub use read::asked::questions;

/// The formulas and the citations that are to be asked for.
pub use read::asked::Questions;

/// The citations that are worked out by themselves, and who lists them.
pub use read::asked::Range;

/// The citations of one of the lines of those.
pub use read::asked::citations as citations_of;

/// What was answered, for the reading.
pub use read::asked::Answers;

/// A work, as a bibliography has it.
pub use read::asked::Work;

/// Reads a document into what its pages are made of.
pub use read::reading::read;

/// What came of that.
pub use read::reading::Read;

/// A document with its pages, which follow it, and are asked by its functions (`telling.rs`).
pub use set::book::Book;

/// What a document says of itself, for its PDF.
pub use tell::pdf::About;

/// Lets go of what Typst remembers of the letters it was asked for: when pages are made.
pub use read::letters::let_go as let_go_of_letters;

// ---------------------------------------------------------------------------
// What a book is asked, and what it tells
// ---------------------------------------------------------------------------

/// The list of the pages, and what the writer is to know of them.
pub use tell::told::PagesMade;

/// What stands where on one page: what clicking and marking read.
pub use tell::map::PageMap;

/// A letter of the writer's text, whose place on the pages is asked for.
pub use set::source::Spot;

/// Where that letter stands.
pub use tell::map::Found;

/// Of what it is asked how it is set: a text, a box, a page or the document.
pub use tell::everything::AskedOf;

/// How that is set, and where the design says it.
pub use tell::map::LookTold;

/// A box that names an element or a picture.
pub use tell::map::BoxOn;

/// Something that is to be done to a page: add one, move it, give it another design.
pub use tell::laying::Laying;

/// What is to be said of the design for that to be done.
pub use tell::laying::{Following, Laid};

/// A design of pages that can be chosen for a page, as it is shown.
pub use tell::designs::DesignShown;

/// What there is to keep two texts in step by.
pub use set::ties::Found as InStep;

/// What a PDF is made for: a screen, a press, an archive.
pub use tell::pdf::Made;

/// The booklet that the pages are to be laid as.
pub use tell::booklet::Booklet;

/// Its sheets, their size, and what was done to the pages.
pub use tell::booklet::Told as BookletTold;

/// One thing that the pages lack to be printed on a press, and where.
pub use tell::lacks::Lack;

// ---------------------------------------------------------------------------
// What the above is made of. The window reads every part of it (`src/lib/api/pages.ts`),
// and the test of the contract makes one of each.
// ---------------------------------------------------------------------------

/// Which text of the document: its element, and the way to it there.
pub use read::reading::Place;

/// One step of that way.
pub use read::reading::Step;

/// What a box or an image is cut to, and what one that was drawn is made of.
pub use read::shapes::{Handle, Node, Run, Shape};

/// What is known of a page before it is drawn.
pub use tell::told::PageOf;

/// What the page is among those it is one of, where it can be laid by hand.
pub use tell::laying::PageLaid;

/// A paragraph that was set a line longer or shorter.
pub use tell::told::Given;

/// What the line was given for.
pub use set::keeping::Why;

/// How the page is numbered.
pub use tell::told::NumbersOf;

/// A place where something is said of the numbers of pages.
pub use tell::told::NumbersTold;

/// What says it: the design, or an adjustment.
pub use set::numbered::By;

/// What is said there.
pub use read::design::PageNumbers;

/// Whether it holds on one page, from there on, or in an element.
pub use read::adjusting::NumbersHold;

/// Something the writer is to know of the pages.
pub use tell::told::Trouble;

/// The rule that a page breaks.
pub use tell::on_pages::Rule;

/// What stands past the foot of a page.
pub use tell::on_pages::Thing;

/// A font that the pages are set in, where it does not come with Glaukopis.
pub use tell::told::FontUsed;

/// A tie made by hand that does not hold.
pub use set::ties::Untied;

/// Why it does not.
pub use set::ties::Unheld;

/// A text on a page, or a word of it, that something is asked of.
pub use tell::map::Asked;

/// Where words lead when they are pressed.
pub use tell::map::Leads;

/// The margins of a page.
pub use tell::map::Margins;

/// A box in the map of a page.
pub use tell::map::MapBox;

/// The panel of a folded page that a box stands in.
pub use tell::map::MapPanel;

/// A box that shows nothing.
pub use tell::map::EmptyBox;

/// The boxes that reach over the spine from the page that faces this one.
pub use tell::map::FacingMap;

/// What stands in a box.
pub use tell::map::MapThing;

/// What kind of thing that is.
pub use set::source::Kind as MapKind;

/// A line of it.
pub use tell::map::MapLine;

/// A small sign in it that has a style of its own, as the number of a note.
pub use tell::map::MapSign;

/// A number of a numbering that it has, printed or not.
pub use tell::map::MapNumber;

/// A line of a text with the places in it where the cursor can stand.
pub use tell::letters::LettersLine;

/// A font as it is said, with those for single scripts beside it.
pub use read::scripts::FontSaid;

/// The scripts that a document has letters of, and all there are.
pub use tell::scripts::Scripts;

/// All the scripts that a font can be chosen for, whatever a document has letters of.
pub use read::scripts::all as all_scripts;

/// One that it has letters of, with these.
pub use tell::scripts::ScriptUsed;

/// The letter that is nearest a point.
pub use tell::letters::Nearest;

/// A cell of it, where it is a table.
pub use tell::map::MapCell;

/// A box of a design of pages, as it is shown.
pub use tell::designs::BoxShown;

/// What is lacking.
pub use tell::lacks::Lacking;

/// The edge of the page it is lacking at.
pub use tell::lacks::Side as PageEdge;

/// All settings there are, with what each is where nobody says it.
pub use tell::everything::known;

/// A set of settings as it is told: all of it, also what nobody said.
pub use tell::everything::said_of;

// ---------------------------------------------------------------------------
// The design of a document, read
// ---------------------------------------------------------------------------

/// A design: how each kind of paragraph, of words, of page and of box is set, asked by its functions.
pub use read::design::Design;

/// The design of a document as a type of the writer's own holds it.
pub use read::design::ForType;

/// A page in the row of pages of a document or an element, and whether it comes again.
pub use read::sheet::{InRow, Repeats};

/// One design laid over another, both as they are written.
pub use read::design::laid_over;

/// The name of the running text among the styles, the pages and the boxes.
pub use read::design::TEXT;

/// What someone said of a thing, by the names of the settings.
pub use read::settings::Said;

/// What is said of less than the whole document: within an element, and of one place.
pub use read::adjusting::Nearer;

/// What an element that has a type of its own has of kinds besides those of the document it stands in.
pub use read::adjusting::KindsWithin;

/// What is said of one place alone.
pub use read::adjusting::Adjusted;

/// What that is said of: words, a line, a picture, a page.
pub use read::adjusting::On;

/// Where in the element it stands.
pub use read::adjusting::There;

/// All that can be said of a paragraph and its words, with nothing left unsaid.
pub use read::settings::Look;

/// How lines stand between the sides.
pub use read::settings::Align;

/// Where a paragraph begins: a page, a column.
pub use read::settings::Begins;

/// How letters are capitals.
pub use read::settings::Caps;

/// How a page is made, with its boxes.
pub use read::sheet::PageDesign;

/// A box on a page, and where it stands there.
pub use read::sheet::BoxDesign;

/// What a box carries.
pub use read::sheet::Carries;

/// A part of a page.
pub use read::sheet::Rect;

/// A number before something, by its example: `@figure 1.1.`.
pub use read::counting::Sign;

/// An image as the ground of a page or a box, as a design says it.
pub use read::behind::Behind;

/// A colour as the web writes it, for what knows no inks.
pub use read::colour::hex as hex_colour;

// ---------------------------------------------------------------------------
// What the files that have no pages of ours are told of a document
// ---------------------------------------------------------------------------

/// Tells of every element, and the numbers of pictures, tables, formulas and counts, as the pages have them.
pub use tell::in_files::{told, told_with_kinds};

/// The same for a text where it is written: also of what only boxes show.
pub use tell::in_files::told_where_written;

/// What Word and Writer can have of what is set on the pages, told of pages that are there (`Book::for_files`).
pub use tell::for_files::ForFiles;

/// What that is made of: a box that shows something the running text does not hold, what it shows, the paragraph that
/// it stands nearest to, a page with no running text, a numbered line as it fell, and what a field said.
pub use tell::for_files::{BoxSeen, LineSeen, Near, PageAlone, SaidThere, Shows};

/// The images that boxes show on every page, as a mark at the head of a letter.
pub use tell::repeated::Repeated;

/// One of them as a file of another program can have it.
pub use tell::repeated::Flat;

/// These numbers, what the fields say that is known without the pages, and what the program prints in some elements.
pub use tell::in_files::{InTexts, MadeLine};

/// What is told of one element: its style, its number, and what it begins on.
pub use tell::in_files::Told;

/// A number as it is printed, and as it is called elsewhere.
pub use read::counting::Written;

/// The line of an element's authors.
pub use tell::in_files::Byline;

/// An entry of a contents that no other program can make of the names alone.
pub use read::made::Listed;

/// How the pages are numbered from where an element begins.
pub use set::numbered::InFiles;

/// How far the letters of a font reach over the line and under it.
pub use read::letters::reach_of;

/// A drawing as a PDF of one page.
pub use tell::pdf::drawing as drawing_as_pdf;

/// What the profile of a printing press says of itself, or what is wrong with it.
pub use tell::pdf::press::said_of as said_of_profile;

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

/// Says where the fonts are that come with Glaukopis, and those that the document carries: before any is asked for.
pub use read::fonts::settle as settle_fonts;

/// The families there are.
pub use read::fonts::families as font_families;

/// One of them.
pub use read::fonts::Family as FontFamily;

/// Whose it is: Glaukopis', the document's or the computer's.
pub use read::fonts::Whose;

/// What a family has that can be chosen.
pub use read::fonts::has_with as font_has;

/// The families that have every one of some letters.
pub use read::fonts::families_with as font_families_with;

/// Its weights, its widths, its italic, and the features of its letters.
pub use read::fonts::FontHas;

/// The file of a family that is so bold, upright or italic.
pub use read::fonts::file_with as font_file;

/// The families that a file holds.
pub use read::fonts::families_in as font_families_in;

/// The ending that the file of a font has, by what is in it; nothing of what is no font.
pub use read::fonts::ending_of as font_ending;

/// Whether a file is of a font of this computer.
pub use read::fonts::is_of_computer as is_font_of_computer;

/// The folder of what comes with Glaukopis, as it was settled on.
pub use read::fonts::resources;

// ---------------------------------------------------------------------------
// The engine
// ---------------------------------------------------------------------------

mod read;
mod set;
mod tell;

#[cfg(test)]
mod answers_tests;
#[cfg(test)]
mod as_before_tests;
#[cfg(test)]
mod boxes_tests;
#[cfg(test)]
mod breaks_tests;
#[cfg(test)]
mod cell_images_tests;
#[cfg(test)]
mod choices_tests;
#[cfg(test)]
mod drawn_tests;
#[cfg(test)]
mod edge_tests;
#[cfg(test)]
mod grounds_tests;
#[cfg(test)]
mod laid_tests;
#[cfg(test)]
mod listing_tests;
#[cfg(test)]
mod memory_tests;
#[cfg(test)]
mod own_texts_tests;
#[cfg(test)]
mod page_tests;
#[cfg(test)]
mod parts_tests;
#[cfg(test)]
mod pictures_tests;
#[cfg(test)]
mod printed_tests;
#[cfg(test)]
mod row_tests;
#[cfg(any(test, feature = "testing"))]
pub mod testing;
#[cfg(test)]
mod two_fonts_tests;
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
#[cfg(test)]
mod words_tests;
