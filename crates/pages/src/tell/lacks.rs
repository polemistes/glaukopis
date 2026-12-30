//! What a document lacks to be printed on a press, said where it is exported
//! for one and nowhere before: a picture that is not sharp enough as large as
//! it is printed, something that reaches the edge of a page and is not
//! printed past it, which a page cut a little off where it is to be cut shows
//! as a white edge, and words that stand past the edge or so near it that
//! they may be cut off. Nothing is mended here, and nothing is held back: it is
//! said, and the writer mends it on the pages or leaves it.
//!
//! Found in the pages as they are drawn (`drawing.rs`), as the PDF is
//! written of them, so that what is said is of what is printed.

use std::collections::HashMap;

use serde::{Deserialize, Serialize};
use typst::layout::{Frame, FrameItem, Point, Size, Transform};
use typst::visualize::{Color, Image, ImageKind, Paint, Shape};

use super::drawing;
use crate::read::behind::Behind;
use crate::read::colour;
use crate::read::reading::{Item, What};
use crate::read::shapes::turned;
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::paging::{Page, PageBox};

/// How near to an edge of a page something must come to reach it, and how
/// near to the end of what is printed past the edge to be printed so far:
/// half a point, under a fifth of a millimetre. A measure said in millimetres
/// to a tenth is within that of itself, and so is what is worked out of a
/// design; what stops further in than that leaves paper on purpose, however
/// little, and is no lack for a press.
const NEAR: f64 = 0.5;

/// Words are kept so far within the edge where a page is cut, three millimetres: a press cuts a little off where it
/// is to be cut, or a little within, and those who print ask that nothing that must be read come nearer than that.
pub const SAFE: f64 = 3.0 * 72.0 / 25.4;

/// Words near the edge that stand no further apart than this, about two lines, are said as one.
const TOGETHER: f64 = 24.0;

/// A picture printed with fewer dots to an inch than this is not sharp enough
/// for a press: those who print ask for 300, and under 200 it shows.
pub const SHARP: f64 = 200.0;

/// Something that a page lacks for a press.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Lack {
    /// The page, counted from 1 as `Page::number` is.
    pub page: usize,
    /// Where on the page what lacks it stands, in points from the top left
    /// corner where the page is cut: across, down, width, height. What is
    /// past the edge is below nought, or past the page's width and height.
    pub at: [f64; 4],
    pub what: Lacking,
}

/// What it lacks.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum Lacking {
    /// A picture is printed with so few dots to an inch, the fewer of across
    /// and down, fewer than [`SHARP`]; with the file it is, by its hash, and
    /// what it is called in the document where it is called anything.
    NotSharp { dots: f64, file: Option<String>, name: Option<String> },
    /// Something reaches these edges of the page and is not printed past
    /// them; `past` says whether the page is printed past its edges at all.
    AtTheEdge { sides: Vec<Side>, past: bool },
    /// Words stand past these edges of the page, or nearer to them than [`SAFE`], where they may be cut off.
    Words { sides: Vec<Side> },
}

/// An edge of a page.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Side {
    Top,
    Foot,
    Left,
    Right,
    /// The edge away from the spine, of a page that faces another: the
    /// right of one at the right of the spine, the left of one at its left.
    Outer,
}

/// What the pages of a book lack for a press, page by page, in the order in
/// which each stands on its page from the top.
pub fn of(book: &Book) -> Vec<Lack> {
    let names = names(book);
    let mut out = Vec::new();
    for (page, running) in book.pages.iter().zip(&book.running) {
        let mut found = Vec::new();
        let sheet = [
            -page.past.max(0.0),
            -page.past.max(0.0),
            page.width + page.past.max(0.0),
            page.height + page.past.max(0.0),
        ];
        things(&drawing::draw(&book.flow, page, running), Transform::identity(), sheet, &mut found);
        out.extend(on_page(book, page, found, &names));
    }
    out
}

/// What the pages say of a picture: the file it is, which the same picture
/// in other colours is too, and what that was called where it is known. By
/// what each shows, as a picture is known in the PDF.
type Names = HashMap<u128, (String, Option<String>)>;

fn names(book: &Book) -> Names {
    fn items(of: &[Item], out: &mut Names) {
        for item in of {
            match &item.what {
                What::Picture(picture) => {
                    if let Some(seen) = &picture.seen {
                        let name = Some(picture.name.trim().to_owned()).filter(|name| !name.is_empty());
                        out.entry(typst::utils::hash128(&seen.image)).or_insert((picture.file.clone(), name));
                    }
                }
                What::Row(row) => items(row, out),
                What::Table(table) => table.rows.iter().flatten().for_each(|cell| items(&cell.items, out)),
                _ => {}
            }
        }
    }
    let mut out = Names::new();
    items(&book.flow.read.items, &mut out);
    let grounds = book
        .pages
        .iter()
        .flat_map(|page| page.boxes.iter().filter_map(|of| of.look.ground.as_deref()).chain(page.ground.as_deref()));
    for of in grounds.filter_map(Behind::read) {
        if let Some(seen) = of.shown(book.flow.read.pictures.as_deref()) {
            let name = Some(of.name).filter(|name| !name.is_empty());
            out.entry(typst::utils::hash128(&seen.image)).or_insert((of.file, name));
        }
    }
    out
}

/// Something that prints on a page, where it stands there as its four sides
/// (left, top, right, foot), cut to what is seen of it and to the sheet.
struct Found {
    sides: [f64; 4],
    picture: Option<Pictured>,
    /// It is words, as wide and high as their letters are.
    words: bool,
}

/// A picture as it is printed.
struct Pictured {
    image: u128,
    /// Dots to an inch, the fewer of across and down; none of a drawing.
    dots: Option<f64>,
}

/// Everything in a frame that prints ink, from the top left corner where the
/// page is cut, turned and cut as it is drawn; words by their letters.
fn things(frame: &Frame, by: Transform, cut: [f64; 4], out: &mut Vec<Found>) {
    for (place, item) in frame.items() {
        let by = by.pre_concat(Transform::translate(place.x, place.y));
        match item {
            FrameItem::Group(group) => {
                let by = by.pre_concat(group.transform);
                let cut = match &group.clip {
                    Some(clip) => {
                        let room = clip.bbox(None);
                        within(cut, around(by, room.min, room.size()))
                    }
                    None => Some(cut),
                };
                if let Some(cut) = cut {
                    things(&group.frame, by, cut, out);
                }
            }
            FrameItem::Shape(shape, _) => {
                let (fill, line) = inked(shape);
                if !fill && !line {
                    continue;
                }
                let room = shape.bbox(line);
                if let Some(sides) = within(cut, around(by, room.min, room.size())) {
                    out.push(Found { sides, picture: None, words: false });
                }
            }
            FrameItem::Image(image, size, _) => {
                let Some(sides) = within(cut, around(by, Point::zero(), *size)) else { continue };
                let picture = Pictured { image: typst::utils::hash128(image), dots: dots(image, *size, by) };
                out.push(Found { sides, picture: Some(picture), words: false });
            }
            FrameItem::Text(text) => {
                // Up is less in a frame than in a font.
                let room = text.bbox();
                let (top, foot) = (room.min.y.min(room.max.y), room.min.y.max(room.max.y));
                let from = Point::new(room.min.x, top);
                let size = Size::new(room.max.x - room.min.x, foot - top);
                if !size.x.to_pt().is_finite() || !size.y.to_pt().is_finite() || !is_seen(&text.fill) {
                    continue;
                }
                let Some(sides) = within(cut, around(by, from, size)) else { continue };
                // White words are seen where they stand on something that prints.
                let is_on = |of: &Found| !of.words && within(of.sides, sides).is_some();
                if prints(&text.fill) || out.iter().any(is_on) {
                    out.push(Found { sides, picture: None, words: true });
                }
            }
            FrameItem::Link(..) | FrameItem::Tag(_) => {}
        }
    }
}

/// How many dots to an inch a picture has as large as it is printed, the
/// fewer of across and down: its dots over the length that each of its sides
/// has on the page, however it is turned. A drawing has none.
fn dots(image: &Image, size: Size, by: Transform) -> Option<f64> {
    let ImageKind::Raster(raster) = image.kind() else { return None };
    let long = |x: f64, y: f64| {
        let (x, y) = (by.sx.get() * x + by.kx.get() * y, by.ky.get() * x + by.sy.get() * y);
        x.hypot(y)
    };
    let (wide, high) = (long(size.x.to_pt(), 0.0), long(0.0, size.y.to_pt()));
    if wide <= 0.0 || high <= 0.0 {
        return None;
    }
    let across = f64::from(raster.width()) * 72.0 / wide;
    let down = f64::from(raster.height()) * 72.0 / high;
    Some(across.min(down))
}

/// Whether a shape's fill and its line print any ink.
fn inked(shape: &Shape) -> (bool, bool) {
    let fill = shape.fill.as_ref().is_some_and(prints);
    let line = shape.stroke.as_ref().is_some_and(|stroke| stroke.thickness.to_pt() > 0.0 && prints(&stroke.paint));
    (fill, line)
}

/// A paint prints ink where it is anything but white or nothing.
fn prints(paint: &Paint) -> bool {
    match paint {
        Paint::Solid(colour) => inks(colour),
        Paint::Gradient(gradient) => gradient.stops().iter().any(|stop| inks(&stop.color)),
        Paint::Tiling(_) => true,
    }
}

/// Anything of a paint is there, though it be white.
fn is_seen(paint: &Paint) -> bool {
    !matches!(paint, Paint::Solid(colour) if colour::printed_as(colour).0.alpha().is_some_and(|alpha| alpha <= 0.0))
}

/// A colour is ink unless it is white or seen through wholly. A special ink
/// is ink however light it looks: it may be a white ink.
fn inks(colour: &Color) -> bool {
    let (colour, _) = colour::printed_as(colour);
    if colour.alpha().is_some_and(|alpha| alpha <= 0.0) {
        return false;
    }
    match &colour {
        Color::Spot(ink) => ink.tint.get() > 0.0,
        Color::Process(_) => {
            let rgb = colour.to_rgb();
            [rgb.red, rgb.green, rgb.blue].iter().any(|of| *of < 0.999)
        }
    }
}

/// The four sides of a rectangle placed so on the page, as wide and high as all of it is.
fn around(by: Transform, from: Point, size: Size) -> [f64; 4] {
    let corners = [from, from + Point::with_x(size.x), from + Point::with_y(size.y), from + size.to_point()];
    let corners = corners.map(|corner| corner.transform(by)).map(|p| (p.x.to_pt(), p.y.to_pt()));
    let least = |of: fn(&(f64, f64)) -> f64| corners.iter().map(of).fold(f64::INFINITY, f64::min);
    let most = |of: fn(&(f64, f64)) -> f64| corners.iter().map(of).fold(f64::NEG_INFINITY, f64::max);
    [least(|p| p.0), least(|p| p.1), most(|p| p.0), most(|p| p.1)]
}

/// What of a rectangle is within another; none where nothing is.
fn within(cut: [f64; 4], of: [f64; 4]) -> Option<[f64; 4]> {
    let sides = [of[0].max(cut[0]), of[1].max(cut[1]), of[2].min(cut[2]), of[3].min(cut[3])];
    (sides[0] < sides[2] && sides[1] < sides[3]).then_some(sides)
}

/// What is found on a page that it lacks, from the top.
fn on_page(book: &Book, page: &Page, found: Vec<Found>, names: &Names) -> Vec<Lack> {
    let (width, height, past) = (page.width, page.height, page.past.max(0.0));
    // The edge at the spine is bound and not cut, where pages face each other.
    let spine = (!book.design.single).then(|| if book.at_left(page) { Side::Right } else { Side::Left });
    let at = |[left, top, right, foot]: [f64; 4]| [left, top, right - left, foot - top];
    let mut lacks: Vec<Lack> = Vec::new();
    // Where each thing that reaches an edge stands, the edges, and whether it is a picture.
    let mut edges: Vec<([f64; 4], Vec<Side>, bool)> = Vec::new();
    let mut pictures: HashMap<String, usize> = HashMap::new();
    // Where words stand near an edge, and which.
    let mut words: Vec<([f64; 4], Vec<Side>)> = Vec::new();
    let outer =
        |side: Side| if spine.is_some() && matches!(side, Side::Left | Side::Right) { Side::Outer } else { side };
    for of in &found {
        let [left, top, right, foot] = of.sides;
        if of.words {
            // Words printed past the edge are cut off however far past it they are.
            let reach =
                [(Side::Top, -top), (Side::Foot, foot - height), (Side::Left, -left), (Side::Right, right - width)];
            let near = reach.into_iter().filter(|&(side, past_it)| Some(side) != spine && past_it > -SAFE + NEAR);
            let sides: Vec<Side> = near.map(|(side, _)| outer(side)).collect();
            if !sides.is_empty() {
                let close =
                    |(at, theirs): &&mut ([f64; 4], Vec<Side>)| *theirs == sides && apart(at, &of.sides) < TOGETHER;
                match words.iter_mut().find(|there| close(there)) {
                    Some((at, _)) => *at = [at[0].min(left), at[1].min(top), at[2].max(right), at[3].max(foot)],
                    None => words.push((of.sides, sides)),
                }
            }
            continue;
        }
        // Only what is seen on the page as it is cut can be cut off.
        if right <= 0.0 || left >= width || foot <= 0.0 || top >= height {
            continue;
        }
        // How far past each edge it goes, where it reaches that edge.
        let reach = [(Side::Top, -top), (Side::Foot, foot - height), (Side::Left, -left), (Side::Right, right - width)];
        let sides: Vec<Side> = reach
            .into_iter()
            .filter(|&(side, past_it)| Some(side) != spine && past_it > -NEAR && (past == 0.0 || past_it < past - NEAR))
            .map(|(side, _)| outer(side))
            .collect();
        if !sides.is_empty() {
            edges.push((of.sides, sides, of.picture.is_some()));
        }
        let Some(picture) = &of.picture else { continue };
        let Some(dots) = picture.dots.filter(|dots| *dots < SHARP) else { continue };
        let (file, name) =
            names.get(&picture.image).map_or((None, None), |(file, name)| (Some(file.as_str()), name.clone()));
        let key = file.map_or_else(|| picture.image.to_string(), str::to_owned);
        let what = Lacking::NotSharp { dots, file: file.map(str::to_owned), name };
        let lack = Lack { page: page.number, at: at(of.sides), what };
        match pictures.get(key.as_str()).copied() {
            // Said once on a page, where it has the fewest dots.
            Some(n) => {
                if let Lacking::NotSharp { dots: there, .. } = lacks[n].what
                    && dots < there
                {
                    lacks[n] = lack;
                }
            }
            None => {
                pictures.insert(key, lacks.len());
                lacks.push(lack);
            }
        }
    }
    // A shape that lies within another of the same box that reaches the same edges, as the lines about a ground
    // do, is said with it; a picture is said by itself, and so is a box within the ground of the page.
    let rooms = rooms(page);
    let inside = |inner: &[f64; 4], outer: &[f64; 4]| {
        outer[0] <= inner[0] + NEAR
            && outer[1] <= inner[1] + NEAR
            && outer[2] >= inner[2] - NEAR
            && outer[3] >= inner[3] - NEAR
    };
    let said = |n: usize, (sides, edges_of, picture): &([f64; 4], Vec<Side>, bool)| {
        let holds = |(other, theirs, _): &([f64; 4], Vec<Side>, bool)| {
            inside(sides, other)
                && edges_of.iter().all(|side| theirs.contains(side))
                && rooms.iter().any(|room| inside(other, room))
        };
        *picture || !edges.iter().enumerate().any(|(m, other)| m != n && holds(other) && (other.0 != *sides || m < n))
    };
    for (n, edge) in edges.iter().enumerate() {
        if said(n, edge) {
            let what = Lacking::AtTheEdge { sides: edge.1.clone(), past: past > 0.0 };
            lacks.push(Lack { page: page.number, at: at(edge.0), what });
        }
    }
    for (sides_of, sides) in words {
        lacks.push(Lack { page: page.number, at: at(sides_of), what: Lacking::Words { sides } });
    }
    // Nought is nought: which sign it has is another on one processor than on the next, and the order went by it.
    let from = |lack: &Lack, side: usize| lack.at[side] + 0.0;
    lacks.sort_by(|a, b| from(a, 1).total_cmp(&from(b, 1)).then(from(a, 0).total_cmp(&from(b, 0))));
    lacks
}

/// How far apart two rectangles are, given by their sides: nought where they meet.
fn apart(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    let across = (a[0] - b[2]).max(b[0] - a[2]).max(0.0);
    let down = (a[1] - b[3]).max(b[1] - a[3]).max(0.0);
    across.max(down)
}

/// Where the boxes of a page stand on it, turned as they are: as wide and high as all of each is.
fn rooms(page: &Page) -> Vec<[f64; 4]> {
    let room = |of: &PageBox| {
        let Rect { x, y, width, height } = of.room;
        let mut corners = [(x, y), (x + width, y), (x, y + height), (x + width, y + height)];
        turned(&mut corners, (x + width / 2.0, y + height / 2.0), of.turn);
        let least = |of: fn(&(f64, f64)) -> f64| corners.iter().map(of).fold(f64::INFINITY, f64::min);
        let most = |of: fn(&(f64, f64)) -> f64| corners.iter().map(of).fold(f64::NEG_INFINITY, f64::max);
        [least(|p| p.0), least(|p| p.1), most(|p| p.0), most(|p| p.1)]
    };
    page.boxes.iter().map(room).collect()
}
