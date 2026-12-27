//! A PDF for a printing press, read in the file: where each page is cut and
//! how far past that it is printed, the marks for cutting and folding where
//! they are asked and none where not, all in every ink and outside what is
//! printed past the edge; and what is said to stand past the edge of a page
//! drawn out to where it is printed, on a page of each of the types laid page
//! by page, in a file for a press and in one for a screen.
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-pages pdf::marks_tests` writes the files for a press
//! of those types there, `press-<type>.pdf`, to be looked at with their marks (`pdftoppm` draws the whole sheet).

use std::path::Path;
use std::sync::Arc;

use hayro::hayro_interpret::InterpreterSettings;
use hayro::hayro_syntax::Pdf;
use hayro::vello_cpu::color::palette::css::WHITE;
use hayro::{RenderCache, RenderSettings};
use lopdf::content::Content;
use lopdf::{Dictionary, Document as File, Object};
use resvg::tiny_skia;
use serde_json::json;

use super::super::drawing;
use super::marks::{APART, CLEAR, LENGTH, WEIGHT};
use super::press::{Pressed, Profile};
use super::{About, ForPrint, Made, Marks, asked};
use crate::page_tests::{gallery, made_of};
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::letters;
use crate::read::reading_tests::{IN_PARTS, in_parts, of as of_blocks, read_whole, read_with_pictures, tree};
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::flow::{Flow, Stands};
use crate::set::flow_tests::{prose, say, small};
use crate::set::paging::{Holds, Page, PageBox};
use crate::set::running::{self, Running};
use crate::types_tests::{images_of, of_type};
use crate::{types_covers_tests, types_pictures_tests, types_sheets_tests};
use glaukopis_document::Document;

const NONE: Marks = Marks { cut: false, folds: false };
const CUT: Marks = Marks { cut: true, folds: false };
const FOLDS: Marks = Marks { cut: false, folds: true };
const BOTH: Marks = Marks { cut: true, folds: true };

/// A sheet is drawn so many dots to a point.
const DOTS: f32 = 1.5;

fn for_press(marks: Marks) -> Made {
    let press = Pressed { profile: Profile::Included("FOGRA39L_coated".into()), black_over: true };
    Made::Print(ForPrint { press, marks })
}

fn file_of(book: &Book, made: &Made) -> Vec<u8> {
    asked(book, &About::default(), made).unwrap()
}

/// A box of a page as the file says it, from the lower left corner of the sheet: left, bottom, right, top.
fn room(file: &File, page: u32, name: &str) -> Option<[f32; 4]> {
    let said = file.get_dictionary(file.get_pages()[&page]).unwrap();
    let (_, of) = file.dereference(said.get(name.as_bytes()).ok()?).unwrap();
    let all: Vec<f32> = of.as_array().unwrap().iter().map(|of| of.as_float().unwrap()).collect();
    Some(all.try_into().unwrap())
}

fn near(one: [f32; 4], other: [f64; 4]) -> bool {
    one.iter().zip(other).all(|(one, other)| (f64::from(*one) - other).abs() < 0.01)
}

/// A line stroked on a sheet, where it is from the lower left corner, how thick, whether broken, and whether it is in
/// every ink.
#[derive(Debug, Clone, Copy)]
struct Stroked {
    from: (f32, f32),
    to: (f32, f32),
    width: f32,
    broken: bool,
    every: bool,
}

impl Stroked {
    /// It lies wholly outside a room said from the lower left corner, and at least so far from it.
    fn outside(&self, [left, bottom, right, top]: [f32; 4], by: f32) -> bool {
        let xs = (self.from.0.min(self.to.0), self.from.0.max(self.to.0));
        let ys = (self.from.1.min(self.to.1), self.from.1.max(self.to.1));
        xs.1 <= left - by || xs.0 >= right + by || ys.1 <= bottom - by || ys.0 >= top + by
    }

    fn within(&self, [left, bottom, right, top]: [f32; 4]) -> bool {
        [self.from, self.to].iter().all(|(x, y)| (left..=right).contains(x) && (bottom..=top).contains(y))
    }

    fn length(&self) -> f32 {
        (self.to.0 - self.from.0).hypot(self.to.1 - self.from.1)
    }
}

/// Every line stroked of a page, as its own content draws it (not what is in a form or a picture), each by itself.
fn stroked(file: &File, page: u32) -> Vec<Stroked> {
    #[derive(Clone, Copy)]
    struct State {
        by: [f32; 6],
        width: f32,
        broken: bool,
        every: bool,
    }
    let id = file.get_pages()[&page];
    let said = file.get_dictionary(id).unwrap();
    let resources = said
        .get(b"Resources")
        .ok()
        .and_then(|of| file.dereference(of).ok())
        .and_then(|(_, of)| of.as_dict().ok().cloned());
    // Whether a colour space of the resources, by its name, is the one of every ink.
    let every = |name: &[u8]| -> bool {
        let Some(spaces) = resources.as_ref().and_then(|of| of.get(b"ColorSpace").ok()) else { return false };
        let spaces: &Dictionary = file.dereference(spaces).unwrap().1.as_dict().unwrap();
        let Ok(space) = spaces.get(name) else { return false };
        let Ok(space) = file.dereference(space).unwrap().1.as_array() else { return false };
        space.first().and_then(|of| of.as_name().ok()) == Some(b"Separation".as_slice())
            && space.get(1).and_then(|of| of.as_name().ok()) == Some(b"All".as_slice())
    };
    let content = Content::decode(&file.get_page_content(id).unwrap()).unwrap();
    let number = |of: &Object| of.as_float().unwrap();
    let mut state = State { by: [1.0, 0.0, 0.0, 1.0, 0.0, 0.0], width: 1.0, broken: false, every: false };
    let mut saved = Vec::new();
    let mut path: Vec<((f32, f32), (f32, f32))> = Vec::new();
    let (mut at, mut began) = ((0.0, 0.0), (0.0, 0.0));
    let mut out = Vec::new();
    let put = |by: &[f32; 6], x: f32, y: f32| (by[0] * x + by[2] * y + by[4], by[1] * x + by[3] * y + by[5]);
    for op in &content.operations {
        let n = |i: usize| number(&op.operands[i]);
        match op.operator.as_str() {
            "q" => saved.push(state),
            "Q" => state = saved.pop().unwrap(),
            "cm" => {
                let [a, b, c, d, e, f] = [n(0), n(1), n(2), n(3), n(4), n(5)];
                let o = state.by;
                state.by = [
                    a * o[0] + b * o[2],
                    a * o[1] + b * o[3],
                    c * o[0] + d * o[2],
                    c * o[1] + d * o[3],
                    e * o[0] + f * o[2] + o[4],
                    e * o[1] + f * o[3] + o[5],
                ];
            }
            "w" => state.width = n(0),
            "d" => state.broken = !op.operands[0].as_array().unwrap().is_empty(),
            "CS" => state.every = every(op.operands[0].as_name().unwrap()),
            "G" | "RG" | "K" => state.every = false,
            "m" => {
                at = put(&state.by, n(0), n(1));
                began = at;
            }
            "l" => {
                let to = put(&state.by, n(0), n(1));
                path.push((at, to));
                at = to;
            }
            "h" => {
                path.push((at, began));
                at = began;
            }
            "re" => {
                let (x, y, w, h) = (n(0), n(1), n(2), n(3));
                let corners =
                    [(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)].map(|(x, y)| put(&state.by, x, y));
                path.extend(corners.windows(2).map(|two| (two[0], two[1])));
            }
            "S" | "s" | "B" | "B*" | "b" | "b*" => {
                let width = state.width * state.by[0].hypot(state.by[1]);
                out.extend(path.drain(..).map(|(from, to)| Stroked {
                    from,
                    to,
                    width,
                    broken: state.broken,
                    every: state.every,
                }));
            }
            "n" | "f" | "F" | "f*" => path.clear(),
            _ => {}
        }
    }
    out
}

/// The lines in every ink of a page.
fn marks_on(file: &File, page: u32) -> Vec<Stroked> {
    stroked(file, page).into_iter().filter(|of| of.every).collect()
}

/// A page of so many words, so wide and so high where it is cut, printed so far past its edges, and folded where said.
fn a_page(past: f64, panels: Option<[f64; 2]>) -> Book {
    let mut design = small(200.0, 300.0, json!({}));
    say(&mut design, json!({"past": past}));
    if let Some(panels) = panels {
        say(&mut design, json!({"panels": panels}));
    }
    Book::new(read_with_pictures(&of_blocks(vec![prose(40, 1)]), &design, "chicago-author-date", None), design)
}

#[test]
fn a_page_for_a_press_says_where_it_is_cut_and_how_far_past_that_it_is_printed() {
    for past in [9.0, 0.0] {
        let book = a_page(past, None);
        let (width, height) = (book.pages[0].width, book.pages[0].height);
        let boxes = |made: &Made| {
            let file = File::load_mem(&file_of(&book, made)).unwrap();
            ["MediaBox", "BleedBox", "TrimBox"].map(|name| room(&file, 1, name))
        };
        let whole = |at: f64| [0.0, 0.0, width + 2.0 * at, height + 2.0 * at];
        let cut = |at: f64| [at, at, width + at, height + at];
        let printed = |at: f64| [at - past, at - past, width + at + past, height + at + past];
        let is = |of: Option<[f32; 4]>, said: Option<[f64; 4]>| match (of, said) {
            (Some(of), Some(said)) => near(of, said),
            (None, None) => true,
            _ => false,
        };
        // With no marks, as large as what is printed of it; always with where it is cut, and how far past that it is
        // printed where it is.
        let [media, bleed, trim] = boxes(&for_press(NONE));
        assert!(near(media.unwrap(), whole(past)), "{media:?}");
        assert!(is(bleed, (past > 0.0).then(|| printed(past))), "{bleed:?}");
        assert!(near(trim.unwrap(), cut(past)), "{trim:?}");
        // With marks as large as they need, round the same.
        let at = (past + APART).max(CLEAR) + LENGTH;
        let [media, bleed, trim] = boxes(&for_press(BOTH));
        assert!(near(media.unwrap(), whole(at)), "{media:?} {at}");
        assert!(is(bleed, (past > 0.0).then(|| printed(at))), "{bleed:?}");
        assert!(near(trim.unwrap(), cut(at)), "{trim:?}");
        // Marks for folding where it has no fold are none, and take no room.
        assert!(near(boxes(&for_press(FOLDS))[0].unwrap(), whole(past)));
        // A file for an archive says where it is cut only where it is printed past that; in one for a screen the page
        // ends there.
        let [media, bleed, trim] = boxes(&Made::Archive);
        assert!(near(media.unwrap(), whole(past)));
        assert!(is(bleed, (past > 0.0).then(|| whole(past))), "{bleed:?}");
        assert!(is(trim, (past > 0.0).then(|| cut(past))), "{trim:?}");
        let [media, bleed, trim] = boxes(&Made::Screen);
        assert!(near(media.unwrap(), whole(0.0)) && bleed.is_none() && trim.is_none(), "{media:?} {bleed:?} {trim:?}");
    }
}

#[test]
fn marks_for_cutting_and_folding_are_where_they_are_asked_in_every_ink_and_outside_what_is_printed_past_the_edge() {
    for past in [9.0, 0.0] {
        let book = a_page(past, Some([90.0, 150.0]));
        let page = &book.pages[0];
        assert_eq!(page.folds, [90.0]);
        for marks in [NONE, CUT, FOLDS, BOTH] {
            let file = File::load_mem(&file_of(&book, &for_press(marks))).unwrap();
            let all = marks_on(&file, 1);
            let media = room(&file, 1, "MediaBox").unwrap();
            let trim = room(&file, 1, "TrimBox").unwrap();
            let bleed = room(&file, 1, "BleedBox").unwrap_or(trim);
            let (cutting, folding): (Vec<Stroked>, Vec<Stroked>) = all.iter().partition(|of| !of.broken);
            assert_eq!(cutting.len(), if marks.cut { 8 } else { 0 }, "{marks:?} {all:?}");
            assert_eq!(folding.len(), if marks.folds { 2 } else { 0 }, "{marks:?} {all:?}");
            for mark in &all {
                // Outside what is printed past the edge, and apart from it; on the sheet; as long and as thick as said.
                assert!(mark.outside(bleed, APART as f32 - 0.01), "{mark:?} {bleed:?}");
                assert!(mark.outside(trim, CLEAR as f32 - 0.01), "{mark:?} {trim:?}");
                assert!(mark.within(media), "{mark:?} {media:?}");
                assert!((mark.length() - LENGTH as f32).abs() < 0.01 && (mark.width - WEIGHT as f32).abs() < 0.001);
            }
            let [left, bottom, right, top] = trim;
            // A mark for cutting is along an edge where it is cut, out from a corner.
            for mark in &cutting {
                let along = |of: f32, at: f32| (of - at).abs() < 0.01;
                let upright = along(mark.from.0, mark.to.0);
                let on_edge = if upright {
                    along(mark.from.0, left) || along(mark.from.0, right)
                } else {
                    along(mark.from.1, bottom) || along(mark.from.1, top)
                };
                assert!(on_edge, "{mark:?} {trim:?}");
            }
            // A mark for folding is across the top or the foot where it is folded, from its left edge, broken as said.
            for mark in &folding {
                assert!((mark.from.0 - (left + 90.0)).abs() < 0.01 && (mark.to.0 - mark.from.0).abs() < 0.01);
                assert!(mark.from.1 > top || mark.from.1 < bottom, "{mark:?}");
            }
            // Nothing else is in every ink.
            assert!(stroked(&file, 1).iter().filter(|of| of.every).count() == all.len());
        }
    }
}

#[test]
fn what_words_lead_to_is_where_it_was_on_a_page_with_marks() {
    let mut design = in_parts(json!({}));
    say(&mut design, json!({"past": 9}));
    let book = Book::new(
        read_with_pictures(&tree(IN_PARTS, |n| vec![prose(20, n)]), &design, "chicago-author-date", None),
        design,
    );
    let first = |made: &Made| -> Vec<f32> {
        let file = File::load_mem(&file_of(&book, made)).unwrap();
        let outlines = file.catalog().unwrap().get(b"Outlines").unwrap();
        let outlines = file.dereference(outlines).unwrap().1.as_dict().unwrap();
        let mark = file.dereference(outlines.get(b"First").unwrap()).unwrap().1.as_dict().unwrap();
        let to = file.dereference(mark.get(b"Dest").unwrap()).unwrap().1.as_array().unwrap();
        to[2..4].iter().map(|of| of.as_float().unwrap()).collect()
    };
    let (screen, marked) = (first(&Made::Screen), first(&for_press(BOTH)));
    // On a screen the sheet ends where the page is cut.
    let further = ((9.0 + APART).max(CLEAR) + LENGTH) as f32;
    assert!((marked[0] - screen[0] - further).abs() < 0.01 && (marked[1] - screen[1] - further).abs() < 0.01);
}

// ---- what stands past the edge, on the types laid page by page

fn book_of(doc: &Document, design: Design, pictures: &Path) -> Book {
    let mut doc = doc.clone();
    doc.boxed.extend(images_of(&design));
    let read = read_whole(&doc, &design, &Nearer::default(), "chicago-notes-bibliography", Some(pictures.into()));
    let (flow, pages) = made_of(read, &design);
    let running = running::of(&flow, &pages, &design);
    Book { flow, design, pages, running }
}

/// A sheet of a PDF as its dots, and how many across.
fn dots(pdf: &[u8], n: usize) -> (usize, Vec<[u8; 4]>) {
    let pdf = Pdf::new(Arc::new(pdf.to_vec())).unwrap();
    let page = &pdf.pages()[n];
    let settings = RenderSettings { x_scale: DOTS, y_scale: DOTS, bg_color: WHITE, ..Default::default() };
    let drawn = hayro::render(page, &RenderCache::new(), &InterpreterSettings::default(), &settings);
    (drawn.width().into(), drawn.data_as_u8_slice().as_chunks::<4>().0.to_vec())
}

fn is_white(dot: [u8; 4]) -> bool {
    dot[..3].iter().all(|of| *of > 245)
}

/// A sheet as its dots, how many across, and how far in on it the page is, where it is cut.
struct Sheet {
    wide: usize,
    all: Vec<[u8; 4]>,
    at: f64,
}

impl Sheet {
    /// The dot at a place on the page, from its top left corner where it is cut.
    fn dot(&self, (x, y): (f64, f64)) -> [u8; 4] {
        let (x, y) = (((x + self.at) * f64::from(DOTS)) as usize, ((y + self.at) * f64::from(DOTS)) as usize);
        self.all[y * self.wide + x]
    }
}

/// The page as the window draws it, as it is when it is cut.
fn in_the_window(book: &Book, n: usize) -> Sheet {
    let svg = drawing::svg(&book.flow, &book.pages[n], &book.running[n]);
    let drawn = letters::drawing(svg.into_bytes()).unwrap();
    let page = &book.pages[n];
    let dots = |points: f64| (points * f64::from(DOTS)).round() as u32;
    let mut all = tiny_skia::Pixmap::new(dots(page.width), dots(page.height)).unwrap();
    all.fill(tiny_skia::Color::WHITE);
    let own = drawn.tree().size();
    let by = tiny_skia::Transform::from_scale(all.width() as f32 / own.width(), all.height() as f32 / own.height());
    resvg::render(drawn.tree(), by, &mut all.as_mut());
    let wide = all.width() as usize;
    Sheet { wide, all: all.data().as_chunks::<4>().0.to_vec(), at: 0.0 }
}

/// The grounds and pictures of boxes, where they stand on a page, so much further to the left than on their own: the
/// ground of a box, and the pictures and grounds in what it carries. Not of a box that is turned.
fn grounds_and_pictures((flow, running): (&Flow, &Running), boxes: &[PageBox], left: f64) -> Vec<Rect> {
    let mut rooms = Vec::new();
    for of in boxes.iter().filter(|of| of.turn == 0.0) {
        // What is the same on every page is put into its box as it is drawn.
        let same = match &of.holds {
            Holds::Same(same) => same.set(flow, of, running),
            _ => None,
        };
        let of = same.as_ref().map_or(of, |set| &set.of);
        let room = Rect { x: of.room.x - left, ..of.room };
        if of.look.ground.is_some() {
            rooms.push(room);
        }
        for piece in of.holds.pieces() {
            let ((x, y), scale) = (piece.corner(), piece.scale());
            for put in &piece.filled.things {
                let (width, height) = match put.what {
                    Stands::Picture { width, height, .. } | Stands::Ground { width, height, .. } => (width, height),
                    _ => continue,
                };
                let (x, y) = (x - left + put.x * scale, y + put.y * scale);
                rooms.push(Rect { x, y, width: width * scale, height: height * scale });
            }
        }
    }
    rooms
}

/// Places along the edges of a page where something is said to stand past them, each just within the edge and as far
/// past it as it is printed, a little less: where the ground of the page is, and the grounds and pictures of its own
/// boxes or of those of the page that faces it reach past.
fn at_the_edges(on: (&Flow, &Running), page: &Page, facing: &[Rect]) -> Vec<((f64, f64), (f64, f64))> {
    let past = page.past;
    let mut rooms = grounds_and_pictures(on, &page.boxes, 0.0);
    rooms.extend_from_slice(facing);
    if page.ground.is_some() {
        rooms.push(Rect { x: -past, y: -past, width: page.width + 2.0 * past, height: page.height + 2.0 * past });
    }
    let (inside, outside) = (1.0, past - 2.0);
    let mut places = Vec::new();
    for room in rooms {
        let (from_x, to_x) = (room.x.max(2.0), (room.x + room.width).min(page.width - 2.0));
        let (from_y, to_y) = (room.y.max(2.0), (room.y + room.height).min(page.height - 2.0));
        let mut x = from_x;
        while x < to_x {
            if room.y < -outside {
                places.push(((x, inside), (x, -outside)));
            }
            if room.y + room.height > page.height + outside {
                places.push(((x, page.height - inside), (x, page.height + outside)));
            }
            x += 1.0;
        }
        let mut y = from_y;
        while y < to_y {
            if room.x < -outside {
                places.push(((inside, y), (-outside, y)));
            }
            if room.x + room.width > page.width + outside {
                places.push(((page.width - inside, y), (page.width + outside, y)));
            }
            y += 1.0;
        }
    }
    places
}

/// Every dot outside what is printed of the page is empty, but those of its marks.
fn nothing_but_marks_outside(laid: (f64, f64), page: &Page, sheet: &Sheet, marks: &[Stroked]) {
    let (wide, all) = (sheet.wide, &sheet.all);
    let (at, sheet_height) = laid;
    let (past, dots) = (page.past.max(0.0), f64::from(DOTS));
    let printed = [at - past, at - past, at + page.width + past, at + page.height + past];
    // A mark is on the dots within a dot and a half of its line, measured from the top left corner of the sheet.
    let on_a_mark = |x: f64, y: f64| {
        marks.iter().any(|mark| {
            let (fx, fy) = (f64::from(mark.from.0), sheet_height - f64::from(mark.from.1));
            let (tx, ty) = (f64::from(mark.to.0), sheet_height - f64::from(mark.to.1));
            let near = 1.5 / dots + WEIGHT;
            x >= fx.min(tx) - near && x <= fx.max(tx) + near && y >= fy.min(ty) - near && y <= fy.max(ty) + near
        })
    };
    let mut astray = Vec::new();
    for (n, dot) in all.iter().enumerate() {
        let (x, y) = ((n % wide) as f64 / dots, (n / wide) as f64 / dots);
        let within = x >= printed[0] - 1.0 / dots
            && x <= printed[2] + 1.0 / dots
            && y >= printed[1] - 1.0 / dots
            && y <= printed[3] + 1.0 / dots;
        if !within && !is_white(*dot) && !on_a_mark(x, y) {
            astray.push((x, y));
        }
    }
    assert!(
        astray.is_empty(),
        "{} dots drawn outside page {}, the first at {:?}",
        astray.len(),
        page.number,
        astray[0]
    );
}

/// Each page of a book in a file for a press with its marks, in one for an archive and in the window: what is drawn just
/// within its edges where something stands past them is drawn past them too, out to where it is printed, and in the
/// window out to the edge; and on the sheet for a press nothing is outside what is printed but the marks. How many
/// places were looked at where something is drawn.
fn printed_past(book: &Book, name: &str) -> usize {
    let press = file_of(book, &for_press(BOTH));
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(Path::new(&to).join(format!("press-{name}.pdf")), &press).unwrap();
    }
    let archive = file_of(book, &Made::Archive);
    let file = File::load_mem(&press).unwrap();
    let mut looked = 0;
    for (n, page) in book.pages.iter().enumerate() {
        let facing: Vec<Rect> = (book.running[n].facing.iter())
            .flat_map(|facing| grounds_and_pictures((&book.flow, &facing.running), &facing.page.boxes, facing.left))
            .collect();
        let places = at_the_edges((&book.flow, &book.running[n]), page, &facing);
        let trim = room(&file, n as u32 + 1, "TrimBox").unwrap();
        let media = room(&file, n as u32 + 1, "MediaBox").unwrap();
        let (wide, all) = dots(&press, n);
        let for_press = Sheet { wide, all, at: f64::from(trim[0]) };
        let (wide, all) = dots(&archive, n);
        let for_an_archive = Sheet { wide, all, at: page.past.max(0.0) };
        let window = in_the_window(book, n);
        let drawn: Vec<_> = places.iter().filter(|(within, _)| !is_white(for_press.dot(*within))).collect();
        for (sheet, said) in [(&for_press, "for a press"), (&for_an_archive, "for an archive")] {
            let bare: Vec<_> = drawn.iter().filter(|(_, beyond)| is_white(sheet.dot(*beyond))).collect();
            assert!(bare.is_empty(), "{name}, page {}, {said}: bare past the edge at {bare:?}", page.number);
        }
        // The window shows the page as it is cut, and what goes past its edge reaches that.
        let cut_short: Vec<_> = drawn.iter().filter(|(within, _)| is_white(window.dot(*within))).collect();
        assert!(cut_short.len() * 50 <= drawn.len(), "{name}, page {}, in the window: {cut_short:?}", page.number);
        nothing_but_marks_outside(
            (for_press.at, f64::from(media[3])),
            page,
            &for_press,
            &marks_on(&file, n as u32 + 1),
        );
        looked += drawn.len();
    }
    looked
}

#[test]
fn what_stands_past_the_edge_is_printed_there_on_pages_of_every_type_laid_page_by_page() {
    let (folder, all) = gallery();
    let pictures = tempfile::tempdir().unwrap();
    let books = [
        (
            "poster",
            book_of(
                &types_sheets_tests::a_poster(types_sheets_tests::Tongue::English),
                types_sheets_tests::poster_design(&[], &all[..1]),
                folder.path(),
            ),
        ),
        (
            "leaflet",
            book_of(
                &types_sheets_tests::a_leaflet(types_sheets_tests::Tongue::English, &all),
                types_sheets_tests::leaflet_design(&[], &all),
                folder.path(),
            ),
        ),
        (
            "leaflet-zigzag",
            book_of(
                &types_sheets_tests::a_leaflet(types_sheets_tests::Tongue::English, &all),
                types_sheets_tests::leaflet_design(&[("folds", "zigzag")], &all),
                folder.path(),
            ),
        ),
        (
            "cover",
            book_of(
                &types_covers_tests::a_cover(types_covers_tests::Tongue::English),
                types_covers_tests::cover_design(&[("picture", "whole")], &all),
                folder.path(),
            ),
        ),
        (
            "picture-book",
            book_of(
                &types_pictures_tests::a_picture_book(types_pictures_tests::Tongue::English, pictures.path()),
                types_pictures_tests::spread_by_hand(&of_type("picture-book")),
                pictures.path(),
            ),
        ),
        (
            "magazine",
            book_of(
                &types_pictures_tests::a_magazine(types_pictures_tests::Tongue::English, pictures.path()),
                types_pictures_tests::magazine_design(pictures.path()),
                pictures.path(),
            ),
        ),
    ];
    for (name, book) in &books {
        assert!(book.pages.iter().all(|page| page.past > 0.0), "{name} is printed past its edges");
        let looked = printed_past(book, name);
        assert!(looked > 100, "{name}: only {looked} places drawn at the edge");
    }
    // The folds of a leaflet and the spine of a cover are marked where they are.
    for (name, book) in books.iter().filter(|(name, _)| matches!(*name, "leaflet" | "cover")) {
        let file = File::load_mem(&file_of(book, &for_press(BOTH))).unwrap();
        let left = room(&file, 1, "TrimBox").unwrap()[0];
        let mut marked: Vec<f32> =
            marks_on(&file, 1).iter().filter(|of| of.broken).map(|of| of.from.0 - left).collect();
        marked.dedup_by(|a, b| (*a - *b).abs() < 0.01);
        let folds: Vec<f32> = book.pages[0].folds.iter().map(|of| *of as f32).collect();
        assert_eq!(marked.len(), folds.len(), "{name}");
        assert!(marked.iter().zip(&folds).all(|(a, b)| (a - b).abs() < 0.01), "{name}: {marked:?} {folds:?}");
    }
}
