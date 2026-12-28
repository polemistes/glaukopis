//! The pages of a document written as a PDF, as they are drawn
//! (`drawing.rs`), so that what is printed is what was seen.
//!
//! Besides what is seen there is in the file what words lead to when they are
//! pressed, where a page is cut and what its number is, the elements of the
//! document as bookmarks (`bookmarks.rs`), and what the document says of
//! itself. What is drawn goes straight to the library that writes the file,
//! krilla: letters, shapes and groups by `drawn.rs`, colours and shadings by
//! `paints.rs`, pictures by `pictures.rs`. A font, a picture and a shading are
//! in the file once, however often they are seen.
//!
//! A PDF for a printing press ([`for_press`]) has nothing in it but the inks
//! of the press, by its profile (`press.rs`), and special inks; and what is
//! said to be printed over what is under it is so. It is a file of the
//! standard that presses ask for, PDF/X-4, which says the press's profile of
//! the whole file, with marks for cutting and folding where they are asked
//! for, outside what is printed past the edge. A PDF for archives
//! ([`Made::Archive`]) is of the standard for those, PDF/A-2b. A booklet
//! ([`Made::Booklet`]) is the sheets of one to be printed on one's own printer
//! (`booklet.rs`), in the colours of a screen. What is asked of a file where a
//! document is exported is [`Made`].

mod bookmarks;
#[cfg(test)]
mod copied_tests;
mod drawn;
#[cfg(test)]
mod inks_tests;
mod marks;
#[cfg(test)]
mod marks_tests;
#[cfg(test)]
mod over_tests;
mod paints;
mod pictures;
#[cfg(test)]
mod pictures_in_inks_tests;
pub mod press;
#[cfg(test)]
mod specials_tests;
mod standard;
#[cfg(test)]
mod standard_tests;
#[cfg(test)]
pub(crate) mod tests;

use std::num::{NonZeroU32, NonZeroU64};
use std::sync::Arc;

use krilla::SerializeSettings;
use krilla::destination::XyzDestination;
use krilla::geom::{Point, Rect};
use krilla::metadata::TextDirection;
use krilla::metadata::{DateTime, Metadata};
use krilla::page::{NumberingStyle, PageLabel, PageSettings};
use serde::{Deserialize, Serialize};
use time::OffsetDateTime;
use typst::layout::{Abs, Transform};
use typst::model::Destination;

use super::booklet::{self, Booklet};
use super::drawing;
use crate::set::book::Book;
use crate::set::flow::Flow;
use crate::set::leads::Where;
use crate::set::paging::Page;
use crate::set::running::Running;
use glaukopis_base::error::{Error, Result};
use glaukopis_base::roman;
use glaukopis_base::tr;
use glaukopis_document::Document;
use marks::Laid;
pub use press::{Press, Pressed};

/// What made the file, as it says itself.
const MADE_BY: &str = "Glaukopis";
/// No side of a page is less than this: some that read PDFs show nothing of such.
const LEAST: f64 = 3.0;
/// A reader is shown a place from so much over it.
const OVER: f64 = 10.0;

/// What a PDF is made for, as it is asked where a document is exported.
#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
#[serde(tag = "for", rename_all = "camelCase")]
pub enum Made {
    /// To be read on a screen and printed on one's own printer: the colours of a screen.
    #[default]
    Screen,
    /// To be printed on a press: its inks, PDF/X-4, and the marks asked for.
    Print(ForPrint),
    /// To be kept in an archive: PDF/A-2b.
    Archive,
    /// The sheets of a booklet, each side a page, to be printed on both sides: the colours of a screen.
    Booklet(Booklet),
}

/// What a file for a press is asked with.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ForPrint {
    pub press: Pressed,
    pub marks: Marks,
}

/// The marks printed outside a page, past what is printed past its edge, for those who cut and fold it.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Marks {
    /// At each corner, where the page is cut.
    pub cut: bool,
    /// At each end of every fold of the page (`Page::folds`).
    pub folds: bool,
}

/// What a file is made for, as it is written.
enum Kind<'a> {
    Screen,
    Print { press: &'a Arc<Press>, marks: Marks },
    Archive,
}

/// What a file says of itself outside its pages.
#[derive(Debug, Clone, Default)]
pub struct About {
    pub title: String,
    /// Every author with a name, whether the pages name them or not.
    pub authors: Vec<String>,
    pub keywords: Vec<String>,
    pub language: Option<String>,
    /// The document names nobody, and no picture in it says anything of itself.
    pub anonymous: bool,
    /// Its pages run from right to left, as those of a book that is bound at the right.
    pub from_right: bool,
}

impl About {
    /// What a document says of itself, as it is for readers
    /// ([`Document::for_readers`]).
    pub fn of(document: &Document) -> About {
        let named = |of: String| Some(of.trim().to_owned()).filter(|of| !of.is_empty());
        About {
            title: document.title_plain(),
            authors: document.authors().filter_map(|of| named(of.name.clone())).collect(),
            keywords: document.keywords.iter().cloned().filter_map(named).collect(),
            language: document.language.clone().and_then(named),
            anonymous: document.anonymous,
            from_right: false,
        }
    }

    /// The same as the file has it. When it was made is said by the time of
    /// Greenwich, so that it tells nothing of where that was.
    fn told(&self, when: OffsetDateTime) -> Metadata {
        let when = when.to_offset(time::UtcOffset::UTC);
        let when = DateTime::new(when.year().try_into().unwrap_or_default())
            .month(when.month().into())
            .day(when.day())
            .hour(when.hour())
            .minute(when.minute())
            .second(when.second())
            .utc_offset_hour(0)
            .utc_offset_minute(0);
        let told = Metadata::new()
            .title(self.title.clone())
            .authors(self.authors.clone())
            .keywords(self.keywords.clone())
            .creator(MADE_BY.into())
            .producer(MADE_BY.into())
            .creation_date(when);
        let told = if self.from_right { told.text_direction(TextDirection::RightToLeft) } else { told };
        match &self.language {
            Some(language) => told.language(language.replace('_', "-")),
            None => told,
        }
    }
}

/// The pages of a book as a PDF, with what is told of the document in it.
#[cfg(test)]
pub fn written(book: &Book, about: &About) -> Result<Vec<u8>> {
    of(&book.flow, &book.pages, &book.running, about)
}

/// The pages of a book as a PDF for a printing press, in its inks, with no marks.
#[cfg(test)]
pub fn for_press(book: &Book, about: &About, press: &Arc<Press>) -> Result<Vec<u8>> {
    let kind = Kind::Print { press, marks: Marks::default() };
    made(&book.flow, &book.pages, &book.running, about, &kind)
}

/// The pages of a book as a PDF made for what is asked.
pub fn asked(book: &Book, about: &About, asked: &Made) -> Result<Vec<u8>> {
    if book.pages.is_empty() {
        return Err(Error::Invalid(tr!("core-pages-none")));
    }
    let about = &About { from_right: book.design.bound_right, ..about.clone() };
    let press;
    let kind = match asked {
        Made::Screen => Kind::Screen,
        Made::Print(print) => {
            press = Arc::new(Press::asked(&print.press)?);
            Kind::Print { press: &press, marks: print.marks }
        }
        Made::Archive => Kind::Archive,
        Made::Booklet(asked) => return sheets(book, about, asked),
    };
    made(&book.flow, &book.pages, &book.running, about, &kind)
}

/// The same of pages that are in no book.
#[cfg(test)]
pub(crate) fn of(flow: &Flow, pages: &[Page], running: &[Running], about: &About) -> Result<Vec<u8>> {
    made(flow, pages, running, about, &Kind::Screen)
}

/// The same as if it were made at some time, so that the same pages are the same file.
#[cfg(test)]
pub(crate) fn made_when(
    (flow, pages, running): (&Flow, &[Page], &[Running]),
    about: &About,
    when: OffsetDateTime,
) -> Result<Vec<u8>> {
    made_at(flow, pages, running, about, &Kind::Screen, when)
}

fn made(flow: &Flow, pages: &[Page], running: &[Running], about: &About, kind: &Kind) -> Result<Vec<u8>> {
    made_at(flow, pages, running, about, kind, OffsetDateTime::now_utc())
}

fn made_at(
    flow: &Flow,
    pages: &[Page],
    running: &[Running],
    about: &About,
    kind: &Kind,
    when: OffsetDateTime,
) -> Result<Vec<u8>> {
    let press = match kind {
        Kind::Print { press, .. } => Some(*press),
        Kind::Screen | Kind::Archive => None,
    };
    let mut settings = settings();
    standard::settle(&mut settings, kind);
    let mut file = krilla::Document::new_with(settings);
    if let Some(press) = press {
        file.set_inks(press.clone());
        file.set_pdfx(standard::pdfx(press)?);
    }
    let leads = Where::of(flow, pages);
    let marks = match kind {
        Kind::Print { marks, .. } => Some(*marks),
        Kind::Screen | Kind::Archive => None,
    };
    // On a screen a page is seen as it is once it is cut.
    let past = |page: &Page| if matches!(kind, Kind::Screen) { 0.0 } else { page.past.max(0.0) };
    let laid: Vec<Laid> = pages.iter().map(|page| Laid::of(page, past(page), marks)).collect();
    let mut drawing = drawn::Drawing::new(about.anonymous, press.cloned());
    drawing.further = laid.iter().zip(pages).map(|(laid, page)| laid.at - page.past).collect();
    // A reader numbers pages from 1 by itself.
    let numbered = running.iter().enumerate().any(|(n, running)| running.page != (n + 1).to_string());
    for (n, ((page, running), laid)) in pages.iter().zip(running).zip(&laid).enumerate() {
        let mut sheet = sheet(laid, press.is_some())?;
        if numbered {
            sheet = sheet.with_page_label(label(&running.page));
        }
        let mut sheet = file.start_page_with(sheet);
        let frame = drawing::leading(page, running, &leads);
        let at = Abs::pt(laid.at);
        let mut surface = sheet.surface();
        // What cannot be in the file says on which page it is.
        surface.set_location(NonZeroU64::new(n as u64 + 1).unwrap_or(NonZeroU64::MIN));
        let clipped = laid.clip(&mut surface);
        let pressed = drawing.page(&frame, Transform::translate(at, at), &mut surface);
        if clipped {
            surface.pop();
        }
        let pressed = pressed?;
        laid.draw(&mut surface);
        surface.finish();
        if standard::links(kind) {
            pressed.into_iter().for_each(|of| sheet.add_annotation(of));
        }
        sheet.finish();
    }
    file.set_outline(bookmarks::of(&leads, &drawing.further));
    file.set_metadata(standard::about(about, kind).told(when));
    file.finish().map_err(|why| standard::refused(why, kind))
}

/// What every file is written with, before its standard says more.
fn settings() -> SerializeSettings {
    SerializeSettings {
        // A colour says which red it means, and not only so much red.
        no_device_cs: true,
        // Inks are written as they are, the amount of each, as a file for print says them: what is printed over
        // keeps what is under it where an ink is nought only so (`OPM` 1). The profile they are for is said of
        // the file as a whole, by its standard (`standard.rs`).
        cmyk_profile: None,
        // The marks that let it be read aloud are to be made.
        enable_tagging: false,
        // A letter may be a drawing of its own, as an emoji is.
        render_svg_glyph_fn: krilla_svg::render_svg_glyph,
        ..Default::default()
    }
}

/// The sheets of a booklet as a PDF, each side of a sheet a page of the file,
/// the front of the first sheet first, then its back; in the colours of a
/// screen, and with what the document says of itself. Words lead nowhere in
/// it, and it has no bookmarks: its pages are not those of the document.
fn sheets(book: &Book, about: &About, asked: &Booklet) -> Result<Vec<u8>> {
    let imposed = book.imposed(asked);
    let mut settings = settings();
    standard::settle(&mut settings, &Kind::Screen);
    let mut file = krilla::Document::new_with(settings);
    let mut drawing = drawn::Drawing::new(about.anonymous, None);
    let (width, height) = (imposed.told.width.max(LEAST) as f32, imposed.told.height.max(LEAST) as f32);
    for (n, on) in imposed.sides.iter().enumerate() {
        let size =
            PageSettings::from_wh(width, height).ok_or_else(|| failed(format!("a sheet of {width} by {height}")))?;
        let mut sheet = file.start_page_with(size);
        let frame = booklet::side(book, &imposed, on, false);
        let mut surface = sheet.surface();
        surface.set_location(NonZeroU64::new(n as u64 + 1).unwrap_or(NonZeroU64::MIN));
        let drawn = drawing.page(&frame, Transform::identity(), &mut surface);
        surface.finish();
        drawn?;
        sheet.finish();
    }
    file.set_metadata(standard::about(about, &Kind::Screen).told(OffsetDateTime::now_utc()));
    file.finish().map_err(|why| standard::refused(why, &Kind::Screen))
}

/// A drawing (an SVG) as a PDF of one page as large as it is, drawn as the pages draw it, with the words in it in the
/// fonts that there are: for a file that names it, as a LaTeX file does, which shows a PDF by itself where a drawing
/// asks for Inkscape and for leave to start it. Of an anonymous document it says nothing of itself, nor who made it.
pub fn drawing(svg: &[u8], anonymous: bool) -> Result<Vec<u8>> {
    use krilla_svg::{SurfaceExt, SvgSettings};
    let svg = if anonymous { glaukopis_base::pictures::without_details(svg)? } else { svg.to_vec() };
    let drawing = crate::read::letters::drawing(svg).map_err(failed)?;
    let tree = drawing.tree();
    let (width, height) = (tree.size().width().max(LEAST as f32), tree.size().height().max(LEAST as f32));
    let size = krilla::geom::Size::from_wh(width, height)
        .ok_or_else(|| failed(format!("a drawing of {width} by {height}")))?;
    let mut file = krilla::Document::new_with(settings());
    let sheet =
        PageSettings::from_wh(width, height).ok_or_else(|| failed(format!("a drawing of {width} by {height}")))?;
    let mut page = file.start_page_with(sheet);
    let mut surface = page.surface();
    surface.draw_svg(tree, size, SvgSettings::default());
    surface.finish();
    page.finish();
    file.finish().map_err(|why| standard::refused(why, &Kind::Screen))
}

fn failed(why: impl std::fmt::Display) -> Error {
    Error::Program { program: "krilla".into(), message: why.to_string() }
}

/// A page as the file has it: as large as what is printed of it, past the
/// edges too but on a screen, and as its marks need where it has any; with where
/// it is cut, and how far past that it is printed. In a file for a press every page
/// says where it is cut, and how far past that it is printed where it is.
fn sheet(laid: &Laid, for_press: bool) -> Result<PageSettings> {
    let (width, height) = laid.sheet();
    let (width, height) = (width.max(LEAST) as f32, height.max(LEAST) as f32);
    let mut sheet =
        PageSettings::from_wh(width, height).ok_or_else(|| failed(format!("a page of {width} by {height}")))?;
    let room = |[x, y, width, height]: [f64; 4]| Rect::from_xywh(x as f32, y as f32, width as f32, height as f32);
    if laid.past > 0.0 || for_press {
        sheet = sheet.with_trim_box(room(laid.trim()));
    }
    if laid.past > 0.0 {
        sheet = sheet.with_bleed_box(room(laid.bleed()));
    }
    Ok(sheet)
}

/// The number of a page as it is printed, for the reader to show and to find
/// the page by: as a number in a form that a PDF knows, or else as it is.
fn label(number: &str) -> PageLabel {
    let is = |of: u32, form: &dyn Fn(u32) -> String| (form(of) == number).then(|| NonZeroU32::new(of)).flatten();
    let romans: Vec<char> = number.chars().collect();
    let counted = || number.parse().ok().and_then(|n| is(n, &|n| n.to_string()));
    let roman = |form: &dyn Fn(u32) -> String| roman::value(&romans).and_then(|n| is(n, form));
    let known = counted()
        .map(|n| (NumberingStyle::Arabic, n))
        .or_else(|| Some((NumberingStyle::LowerRoman, roman(&roman::of)?)))
        .or_else(|| Some((NumberingStyle::UpperRoman, roman(&|n| roman::of(n).to_uppercase())?)));
    match known {
        Some((form, n)) => PageLabel::new(Some(form), None, Some(n)),
        None => PageLabel::new(None, Some(number.to_owned()).filter(|of| !of.is_empty()), None),
    }
}

/// A place on a page as the file has it, each page so much further in on its
/// sheet than what is printed past its edge (`further`), or less far where the
/// sheet ends at that; none of an address.
fn place(to: &Destination, further: &[f64]) -> Option<XyzDestination> {
    let Destination::Position(at) = to else { return None };
    let further = further.get(at.page.get() - 1).copied().unwrap_or_default();
    let (x, y) = (at.point.x.to_pt() + further, at.point.y.to_pt() + further);
    let point = Point::from_xy(x as f32, (y - OVER).max(0.0) as f32);
    Some(XyzDestination::new(at.page.get() - 1, point))
}
