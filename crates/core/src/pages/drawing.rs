//! Pages drawn: the one drawing of a page that both the window and the PDF
//! are made from, so that what is printed is what was seen.

use typst::foundations::Smart;
use typst::layout::{Abs, Frame, FrameItem, Point, Sides, Size};
use typst::model::DocumentInfo;
use typst::syntax::Span;
use typst::visualize::Geometry;
use typst_layout::PagedDocument;

use super::blocks::has_side;
use super::colour;
use super::flow::{Flow, Put, Stands};
use super::paging::{Holds, Page};
use super::running::Running;
use super::settings::Look;
use super::sheet::Rect;
use crate::error::{Error, Result};

/// Draws a page, with what it says of itself.
pub fn draw(flow: &Flow, page: &Page, running: &Running) -> Frame {
    let mut frame = Frame::hard(size(page.width, page.height));
    if let Some(of) = &page.ground {
        let past = page.past;
        fill(&mut frame, [-past, -past, page.width + 2.0 * past, page.height + 2.0 * past], of);
    }
    // On a page with nothing of the document on it there is nothing to say.
    let empty = page.is_empty();
    for of in &page.boxes {
        let Rect { x, y, width, height } = of.room;
        match &of.holds {
            Holds::Carried(pieces) | Holds::Beside(pieces) if pieces.is_empty() => continue,
            Holds::Words(words) => {
                let Some((set, lines)) = words.set(flow, page, running, width).filter(|_| !empty) else { continue };
                ground(&of.look, [x, y, width, height], (true, true), &mut frame);
                for (at, line) in lines {
                    set.set(&line).onto(&mut frame, x + line.room.x, y + at);
                }
                continue;
            }
            _ => ground(&of.look, [x, y, width, height], (true, true), &mut frame),
        }
        for line in &of.lines {
            let colour = of.look.border.as_deref().unwrap_or("#000000");
            fill(&mut frame, [line.x, line.y, line.width, line.height], colour);
        }
        for piece in of.holds.pieces() {
            // What is behind comes first.
            let (grounds, rest): (Vec<&Put>, Vec<&Put>) =
                piece.filled.things.iter().partition(|p| matches!(p.what, Stands::Ground { .. }));
            for put in grounds.into_iter().chain(rest) {
                thing(flow, put, piece.x + put.x, piece.y + put.y, &mut frame);
            }
        }
    }
    frame
}

fn thing(flow: &Flow, put: &Put, x: f64, y: f64, frame: &mut Frame) {
    match &put.what {
        Stands::Line(line) => {
            if let Some(text) = flow.text(put.of) {
                text.set(line).onto(frame, x, y);
            }
        }
        Stands::Sign => {
            if let Some(sign) = flow.sign(put.of) {
                sign.set.set(&sign.line).onto(frame, x, y);
            }
        }
        Stands::Initial => {
            if let Some(initial) = flow.initial(put.of) {
                initial.letters.set.set(&initial.letters.line).onto(frame, x, y);
            }
        }
        Stands::Whole => {
            if let Some(whole) = flow.whole(put.of) {
                frame.push_frame(point(x, y - whole.ascent().to_pt()), whole.clone());
            }
        }
        Stands::Picture { width, height, fit } => {
            let room = Rect { x, y, width: *width, height: *height };
            match flow.picture_of(put.of) {
                Some(shown) => shown.onto(frame, &room, *fit),
                // One that is not there leaves its place to be seen.
                None => fill(frame, [x, y, *width, *height], "#d9d9d9"),
            }
        }
        Stands::Ground { width, height, begins, ends } => {
            ground(flow.look(put.of), [x, y, *width, *height], (*begins, *ends), frame);
        }
        Stands::Aside { words, what } => {
            let set = flow.aside(words, *what);
            set.set.set(&set.line).onto(frame, x, y);
        }
        Stands::Rule { width, height, colour } => fill(frame, [x, y, *width, *height], colour),
    }
}

/// A ground, and the lines at its sides, which stand within it.
fn ground(look: &Look, [x, y, width, height]: [f64; 4], (begins, ends): (bool, bool), frame: &mut Frame) {
    if let Some(of) = &look.ground {
        fill(frame, [x, y, width, height], of);
    }
    let Some(of) = &look.border else { return };
    let line = look.border_width;
    let sides = [
        ("top", begins, [x, y, width, line]),
        ("bottom", ends, [x, y + height - line, width, line]),
        ("start", true, [x, y, line, height]),
        ("end", true, [x + width - line, y, line, height]),
    ];
    for (_, _, side) in sides.iter().filter(|s| s.1 && has_side(look, s.0)) {
        fill(frame, *side, of);
    }
}

fn fill(frame: &mut Frame, [x, y, width, height]: [f64; 4], colour: &str) {
    let shape = Geometry::Rect(size(width, height)).filled(colour::paint(colour));
    frame.push(point(x, y), FrameItem::Shape(shape, Span::detached()));
}

fn size(width: f64, height: f64) -> Size {
    Size::new(Abs::pt(width), Abs::pt(height))
}

fn point(x: f64, y: f64) -> Point {
    Point::new(Abs::pt(x), Abs::pt(y))
}

/// A page as Typst knows one, for what draws it.
fn sheet(flow: &Flow, page: &Page, running: &Running) -> typst_layout::Page {
    typst_layout::Page {
        frame: draw(flow, page, running),
        bleed: Sides::splat(Abs::pt(page.past)),
        fill: Smart::Auto,
        numbering: None,
        supplement: Default::default(),
        number: page.number as u64,
    }
}

/// A page as a picture for the window, as it is when it is cut.
pub fn svg(flow: &Flow, page: &Page, running: &Running) -> String {
    typst_svg::svg(&sheet(flow, page, running), &typst_svg::SvgOptions::default())
}

/// The pages as a PDF, with what is told of the document in it.
pub fn pdf(flow: &Flow, pages: &[Page], running: &[Running], about: DocumentInfo) -> Result<Vec<u8>> {
    let sheets = pages.iter().zip(running).map(|(page, running)| sheet(flow, page, running)).collect();
    let options = typst_pdf::PdfOptions {
        creator: Smart::Custom(Some("Glaukopis".into())),
        // The marks that let it be read aloud are to be made; Typst has none for pages it did not make.
        tagged: false,
        ..Default::default()
    };
    typst_pdf::pdf(&PagedDocument::new(sheets, about), &options).map_err(|errors| Error::Program {
        program: "Typst".into(),
        message: errors.iter().map(|e| e.message.to_string()).collect::<Vec<_>>().join("\n"),
    })
}
