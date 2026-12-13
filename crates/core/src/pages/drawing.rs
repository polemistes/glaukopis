//! Pages drawn: the one drawing of a page that both the window and the PDF
//! are made from, so that what is printed is what was seen.

use typst::foundations::Smart;
use typst::layout::{Abs, Frame, FrameItem, Point, Ratio, Sides, Size, Transform};
use typst::model::DocumentInfo;
use typst::syntax::Span;
use typst::visualize::{CurveItem, DashPattern, FixedStroke, Geometry};
use typst_layout::PagedDocument;

use super::blocks::has_side;
use super::colour;
use super::flow::{Flow, Put, Stands};
use super::paging::{Holds, Page, PageBox};
use super::picture::push_turned;
use super::running::Running;
use super::settings::Look;
use super::shapes::Shape;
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
        if of.turn == 0.0 {
            draw_box(flow, page, running, of, empty, (0.0, 0.0), &mut frame);
            continue;
        }
        // One that is turned is drawn by itself, and put on the page as it stands there.
        let mut alone = Frame::hard(size(of.room.width, of.room.height));
        draw_box(flow, page, running, of, empty, (of.room.x, of.room.y), &mut alone);
        push_turned(&mut frame, (of.room.x, of.room.y), alone, of.turn);
    }
    frame
}

/// Draws a box with what it holds, so much further to the left and up than it stands on the page.
fn draw_box(
    flow: &Flow,
    page: &Page,
    running: &Running,
    of: &PageBox,
    empty: bool,
    (left, up): (f64, f64),
    frame: &mut Frame,
) {
    let Rect { x, y, width, height } = of.room;
    let (x, y) = (x - left, y - up);
    let behind = |frame: &mut Frame| ground(&of.look, &of.shape, [x, y, width, height], (true, true), frame);
    match &of.holds {
        Holds::Carried(pieces) | Holds::Beside(pieces) if pieces.is_empty() => return,
        Holds::Words(words) => {
            let Some((set, lines)) = words.set(flow, page, running, width).filter(|_| !empty) else { return };
            behind(frame);
            for (at, line) in lines {
                set.set(&line).onto(frame, x + line.room.x, y + at);
            }
            return;
        }
        _ => behind(frame),
    }
    for line in &of.lines {
        let colour = of.look.border.as_deref().unwrap_or("#000000");
        fill(frame, [line.x - left, line.y - up, line.width, line.height], colour);
    }
    for piece in of.holds.pieces() {
        // What is behind comes first.
        let (grounds, rest): (Vec<&Put>, Vec<&Put>) =
            piece.filled.things.iter().partition(|p| matches!(p.what, Stands::Ground { .. }));
        for put in grounds.into_iter().chain(rest) {
            thing(flow, put, piece.x + put.x - left, piece.y + put.y - up, frame);
        }
    }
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
        Stands::Whole { scale } => {
            if let Some(whole) = flow.whole(put.of) {
                let mut drawn = whole.clone();
                if *scale != 1.0 {
                    drawn.transform(Transform::scale(Ratio::new(*scale), Ratio::new(*scale)));
                }
                frame.push_frame(point(x, y - whole.ascent().to_pt() * scale), drawn);
            }
        }
        Stands::Picture { width, height, framed } => {
            let room = Rect { x, y, width: *width, height: *height };
            match flow.picture_of(put.of) {
                Some(shown) => shown.onto(frame, &room, framed),
                // One that is not there leaves its place to be seen.
                None => {
                    let mut place = Frame::hard(size(*width, *height));
                    let shape = Geometry::Curve(framed.shape.curve(*width, *height, framed.corners));
                    let shape = shape.filled(colour::paint("#d9d9d9"));
                    place.push(point(0.0, 0.0), FrameItem::Shape(shape, Span::detached()));
                    push_turned(frame, (x, y), place, framed.turn);
                }
            }
        }
        Stands::Ground { width, height, begins, ends } => {
            let whole = [x, y, *width, *height];
            ground(flow.look(put.of), &Shape::Square, whole, (*begins, *ends), frame);
        }
        Stands::Aside { words, what, width: None, .. } => {
            let set = flow.aside(words, *what);
            set.set.set(&set.line).onto(frame, x, y);
        }
        Stands::Aside { words, what, width: Some(width), align } => {
            let (set, lines) = flow.aside_in(words, *what, *width, *align);
            for (n, line) in lines.iter().enumerate() {
                set.set(line).onto(frame, x, y + n as f64 * set.ready.look.line_spacing);
            }
        }
        Stands::Rule { width, height, colour } => fill(frame, [x, y, *width, *height], colour),
        // Its lines, its grounds and what is in its cells are put by themselves.
        Stands::Table { .. } => {}
    }
}

/// A ground, and the lines at its sides, which stand within it. Where it is
/// cut to a shape or has round corners, the line goes all the way about it.
fn ground(
    look: &Look,
    shape: &Shape,
    [x, y, width, height]: [f64; 4],
    (begins, ends): (bool, bool),
    frame: &mut Frame,
) {
    let whole = *shape != Shape::Square || (look.corners > 0.0 && begins && ends);
    if let Some(of) = &look.ground {
        if whole {
            let curve = Geometry::Curve(shape.curve(width, height, look.corners));
            frame.push(point(x, y), FrameItem::Shape(curve.filled(colour::paint(of)), Span::detached()));
        } else if width > 0.0 && height > 0.0 {
            fill(frame, [x, y, width, height], of);
        }
    }
    let Some(of) = &look.border else { return };
    let line = look.border_width;
    let dash = (!look.border_dash.is_empty()).then(|| DashPattern {
        array: look.border_dash.iter().map(|of| Abs::pt(of.max(0.0))).collect(),
        phase: Abs::zero(),
    });
    let stroke = FixedStroke { dash, ..FixedStroke::from_pair(colour::paint(of), Abs::pt(line)) };
    let has = |side: &str| has_side(look, side);
    if whole && ["top", "bottom", "start", "end"].into_iter().all(has) {
        let mut curve = shape.curve((width - line).max(0.0), (height - line).max(0.0), look.corners - line / 2.0);
        if !matches!(curve.0.last(), Some(CurveItem::Close)) {
            curve.close();
        }
        let shape = Geometry::Curve(curve).stroked(stroke);
        frame.push(point(x + line / 2.0, y + line / 2.0), FrameItem::Shape(shape, Span::detached()));
        return;
    }
    let sides = [
        ("top", begins, [x, y, width, line]),
        ("bottom", ends, [x, y + height - line, width, line]),
        ("start", true, [x, y, line, height]),
        ("end", true, [x + width - line, y, line, height]),
    ];
    for (_, _, side) in sides.iter().filter(|s| s.1 && has(s.0)) {
        if stroke.dash.is_none() {
            fill(frame, *side, of);
            continue;
        }
        // Along the middle of where a whole line would be.
        let [x, y, width, height] = *side;
        let (from, to) =
            if width > height { ((x, y + line / 2.0), (width, 0.0)) } else { ((x + line / 2.0, y), (0.0, height)) };
        let shape = Geometry::Line(point(to.0, to.1)).stroked(stroke.clone());
        frame.push(point(from.0, from.1), FrameItem::Shape(shape, Span::detached()));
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
