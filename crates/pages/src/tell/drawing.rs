//! Pages drawn: the one drawing of a page that both the window and the PDF
//! are made from (`pdf.rs`), so that what is printed is what was seen. For the
//! PDF there is besides what words lead to when they are pressed; the window
//! asks for that by itself.

use std::num::NonZeroUsize;

use typst::foundations::Smart;
use typst::introspection::PagedPosition;
use typst::layout::{Abs, Angle, Frame, FrameItem, GroupItem, Point, Ratio, Sides, Size, Transform};
use typst::model::{Destination, Url};
use typst::syntax::Span;
use typst::visualize::{CurveItem, DashPattern, FixedStroke, Geometry, Paint};

use crate::read::behind::Behind;
use crate::read::colour;
use crate::read::heads::{self, Mark};
use crate::read::picture::{self, Framed, Shown, push_turned};
use crate::read::ready::{Ready, To};
use crate::read::settings::{Look, has_side};
use crate::read::shapes::{Shape, turned};
use crate::read::sheet::Rect;
use crate::set::flow::{Aside, Flow, Put, Stands};
use crate::set::leads::Where;
use crate::set::lines::SetLine;
use crate::set::paging::{Holds, Page, PageBox, Piece};
use crate::set::quarter;
use crate::set::running::Running;
use crate::set::same::Set;
use crate::set::source::{self, At};

/// What a page is drawn with.
#[derive(Clone, Copy)]
struct Drawn<'a, 'w> {
    flow: &'a Flow,
    page: &'a Page,
    running: &'a Running,
    /// Where everything stands that its words lead to, where they are to be pressed.
    leads: Option<&'w Where<'w>>,
    /// The name of the box that is drawn.
    name: &'a str,
    /// For the window, whose pictures have no more dots than are seen.
    light: bool,
}

/// Draws a page, with what it says of itself.
pub fn draw(flow: &Flow, page: &Page, running: &Running) -> Frame {
    drawn(Drawn { flow, page, running, leads: None, name: "", light: false })
}

/// The same with all that its words lead to, for what can be pressed.
pub(super) fn leading<'a>(page: &'a Page, running: &'a Running, leads: &'a Where<'a>) -> Frame {
    drawn(Drawn { flow: leads.flow, page, running, leads: Some(leads), name: "", light: false })
}

/// The same, `light` for the window, whose pictures have no more dots than are seen.
pub(super) fn page_drawn(flow: &Flow, page: &Page, running: &Running, light: bool) -> Frame {
    drawn(Drawn { flow, page, running, leads: None, name: "", light })
}

fn drawn(with: Drawn) -> Frame {
    let page = with.page;
    let mut frame = Frame::hard(size(page.width, page.height));
    if let Some(of) = &page.ground {
        let past = page.past;
        let whole = [-past, -past, page.width + 2.0 * past, page.height + 2.0 * past];
        if !behind(with, of, whole, (&Shape::Square, 0.0), &mut frame) {
            laid(&mut frame, whole, of);
        }
    }
    // What the page that faces it has past the spine is on this one too, under all of its own.
    if let Some(facing) = &with.running.facing {
        let there = Drawn { page: &facing.page, running: &facing.running, ..with };
        for of in &facing.page.boxes {
            put_box(there, of, facing.wordless, facing.left, &mut frame);
        }
    }
    // On a page with nothing of the document on it there is nothing to say.
    let empty = page.shows_no_words();
    for of in &page.boxes {
        put_box(with, of, empty, 0.0, &mut frame);
    }
    frame
}

/// Puts a box on the page, so much further to the left than it stands on its own.
fn put_box(with: Drawn, of: &PageBox, empty: bool, left: f64, frame: &mut Frame) {
    // A text that is the same on every page is set as it stands on this one.
    let set = match &of.holds {
        Holds::Same(same) if !empty || same.is_image(with.flow) => same.set(with.flow, of, with.running),
        _ => None,
    };
    if let Some(Set { flow, of }) = &set {
        return put_box(Drawn { flow, ..with }, of, empty, left, frame);
    }
    let with = Drawn { name: &of.name, ..with };
    if of.turn == 0.0 {
        return draw_box(with, of, (left, 0.0), frame);
    }
    // One that is turned is drawn by itself, and put on the page as it stands there.
    let mut alone = Frame::hard(size(of.room.width, of.room.height));
    draw_box(with, of, (of.room.x, of.room.y), &mut alone);
    push_turned(frame, (of.room.x - left, of.room.y), alone, of.turn);
}

/// Draws a box with what it holds, so much further to the left and up than it stands on the page.
fn draw_box(with: Drawn, of: &PageBox, (left, up): (f64, f64), frame: &mut Frame) {
    let Rect { x, y, width, height } = of.room;
    let (x, y) = (x - left, y - up);
    let under = |frame: &mut Frame| {
        let room = [x, y, width, height];
        if of.shape.is_open() {
            return line(of, (x, y), frame);
        }
        let is_image = |said: &String| behind(with, said, room, (&of.shape, of.look.corners), frame);
        if of.look.ground.as_ref().is_some_and(is_image) {
            // The line about it is over it.
            return ground(&Look { ground: None, ..Look::clone(&of.look) }, &of.shape, room, (true, true), frame);
        }
        ground(&of.look, &of.shape, room, (true, true), frame);
    };
    // A box that waits for an image or an element is a frame in the window alone.
    if of.waits.is_some() {
        return;
    }
    match &of.holds {
        Holds::Carried(pieces) if pieces.is_empty() && !of.stays => return,
        // Nothing of it is printed here.
        Holds::Same(_) if !of.stays => return,
        _ => under(frame),
    }
    for line in &of.lines {
        let colour = of.look.border.as_deref().unwrap_or("#000000");
        fill(frame, [line.x - left, line.y - up, line.width, line.height], colour);
    }
    let onward: Vec<(Flow, Piece)> = of.onward.iter().filter_map(|line| line.set(with.running, &of.name)).collect();
    for (flow, piece) in &onward {
        pieces(Drawn { flow, ..with }, std::slice::from_ref(piece), (width, height), (left, up), frame);
    }
    pieces(with, of.holds.pieces(), (width, height), (left, up), frame);
}

/// Draws some pieces of a box so large, so much further to the left and up than they stand on the page.
fn pieces(with: Drawn, all: &[Piece], (width, height): (f64, f64), (left, up): (f64, f64), frame: &mut Frame) {
    for piece in all {
        // What is behind comes first.
        let (grounds, rest): (Vec<&Put>, Vec<&Put>) =
            piece.filled.things.iter().partition(|p| matches!(p.what, Stands::Ground { .. }));
        let (x, y) = piece.corner();
        measured(frame, (x - left, y - up), piece.scale(), |(x, y), frame| {
            // What stands sideways is drawn upright by itself, and turned as it is put on the page.
            let mut aside = Frame::soft(size(width, height));
            for put in grounds.into_iter().chain(rest) {
                let (x, y) = (x + put.x, y + put.y);
                if piece.filled.is_turned(put) {
                    let (x, y) = quarter::upright((x, y));
                    thing(with, put, x, y, &mut aside);
                } else {
                    thing(with, put, x, y, frame);
                }
            }
            if !aside.is_empty() {
                push_by(frame, (0.0, 0.0), aside, Transform::rotate(Angle::deg(quarter::QUARTER)));
            }
        });
    }
}

/// Draws what has its places in a measure of its own, from a corner on: told
/// where that corner is in the frame that it is to draw in. What is smaller
/// than it is said to be is drawn as it is said by itself, and put there so much smaller.
fn measured(frame: &mut Frame, corner: (f64, f64), scale: f64, draw: impl FnOnce((f64, f64), &mut Frame)) {
    if scale == 1.0 {
        return draw(corner, frame);
    }
    let mut alone = Frame::soft(frame.size());
    draw((0.0, 0.0), &mut alone);
    push_by(frame, corner, alone, Transform::scale(Ratio::new(scale), Ratio::new(scale)));
}

fn push_by(frame: &mut Frame, (x, y): (f64, f64), of: Frame, by: Transform) {
    let mut group = GroupItem::new(of);
    group.transform = by;
    frame.push(point(x, y), FrameItem::Group(group));
}

fn thing(with: Drawn, put: &Put, x: f64, y: f64, frame: &mut Frame) {
    let Drawn { flow, running, .. } = with;
    // What was measured is shared by all that is printed alike: what words lead to is asked of them as they were read.
    let read = || with.leads.and_then(|leads| Some((leads, source::as_read(flow, put.of)?)));
    match &put.what {
        Stands::Line(line) => {
            let Some(text) = flow.text(put.of) else { return };
            let numbered = running.put_in(flow, put.of, line, with.name);
            let (text, line) = numbered.as_ref().map_or((text, line), |(text, line)| (text, line));
            let set = text.set(line);
            set.onto(frame, x, y);
            if let Some((leads, read)) = read() {
                let ready = if numbered.is_some() { &text.ready } else { &read.ready };
                press(leads, ready, &set, text.reach(line), (x, y), frame);
            }
        }
        Stands::Sign => {
            let said = running.sign(flow, put.of, with.name);
            let usual = || flow.sign(put.of).map(|sign| (sign, x));
            let Some((sign, x)) = said.as_ref().map(|(sign, on)| (sign, x + on)).or_else(usual) else { return };
            let set = sign.set.set(&sign.line);
            set.onto(frame, x, y);
            if let Some((leads, ready)) = read().and_then(|(leads, read)| Some((leads, read.sign.as_ref()?))) {
                let ready = if said.is_some() { &sign.set.ready } else { ready };
                press(leads, ready, &set, sign.set.reach(&sign.line), (x, y), frame);
            }
        }
        Stands::Initial => {
            let Some(initial) = flow.initial(put.of) else { return };
            let letters = &initial.letters;
            let set = letters.set.set(&letters.line);
            set.onto(frame, x, y);
            if let Some((leads, read)) = read() {
                press(leads, &read.ready, &set, letters.set.reach(&letters.line), (x, y), frame);
            }
        }
        Stands::Whole { scale, broken } => {
            if let Some(whole) = flow.whole_as(put.of, *broken) {
                let mut drawn = Frame::clone(&whole);
                if *scale != 1.0 {
                    drawn.transform(Transform::scale(Ratio::new(*scale), Ratio::new(*scale)));
                }
                frame.push_frame(point(x, y - whole.ascent().to_pt() * scale), drawn);
            }
        }
        Stands::Picture { width, height, framed } => {
            let room = Rect { x, y, width: *width, height: *height };
            picture(with, flow.picture_of(put.of), &room, framed, frame);
        }
        Stands::Ground { width, height, begins, ends } => {
            let whole = [x, y, *width, *height];
            ground(flow.look(put.of), &Shape::Square, whole, (*begins, *ends), frame);
        }
        Stands::Panel { width, height, look, begins, ends } => {
            ground(look, &Shape::Square, [x, y, *width, *height], (*begins, *ends), frame);
        }
        Stands::Aside { words, what, width: None, .. } => {
            let aside = flow.aside(words, *what);
            let set = aside.set.set(&aside.line);
            set.onto(frame, x, y);
            // The number of the line that a note is to leads to that, as the sign of one would.
            if let (Some(leads), Aside::Note, Some(note)) = (with.leads, what, flow.note(put.of)) {
                let mut ready = (*aside.set.ready).clone();
                ready.links = vec![(0..ready.text.len(), To::Call(note))];
                press(leads, &ready, &set, aside.set.reach(&aside.line), (x, y), frame);
            }
        }
        Stands::Aside { words, what, width: Some(width), align } => {
            let (set, lines) = flow.aside_in(words, *what, *width, *align);
            for (n, line) in lines.iter().enumerate() {
                set.set(line).onto(frame, x, y + n as f64 * set.ready.look.line_spacing);
            }
        }
        // A line may be as high as a row of a table, and be its ground.
        Stands::Rule { width, height, colour } => {
            let paint = colour::ground(colour, &Shape::Square).unwrap_or_else(|| colour::paint(colour));
            filled(frame, [x, y, *width, *height], paint);
        }
        // Its lines, its grounds and what is in its cells are put by themselves; a table made smaller to fit is a piece
        // of its own by the time it is drawn (`Piece::scaled`).
        Stands::Table { .. } | Stands::Scaled { .. } => {}
    }
}

/// A picture in its room. One that is not there leaves its place to be seen.
fn picture(with: Drawn, shown: Option<&Shown>, room: &Rect, framed: &Framed, frame: &mut Frame) {
    if let Some(shown) = shown {
        shown.onto(frame, room, framed, with.light);
        return;
    }
    let Rect { x, y, width, height } = *room;
    let mut place = Frame::hard(size(width, height));
    let shape = Geometry::Curve(framed.cut().curve(width, height, framed.corners));
    let shape = shape.filled(colour::paint("#d9d9d9"));
    place.push(point(0.0, 0.0), FrameItem::Shape(shape, Span::detached()));
    push_turned(frame, (x, y), place, framed.turn);
}

/// Lets the words of a line be pressed that lead somewhere, over all the
/// height of the line, so that a small sign is as easily met as a word.
fn press(leads: &Where, ready: &Ready, set: &SetLine, (up, down): (f64, f64), (x, y): (f64, f64), frame: &mut Frame) {
    for (range, to) in &ready.links {
        let letters = set.places.iter().filter(|of| range.start < of.end && of.start < range.end);
        let (from, upto) =
            letters.fold((f64::MAX, f64::MIN), |(from, upto), of| (from.min(of.x), upto.max(of.x + of.width)));
        if from >= upto {
            continue;
        }
        let Some(to) = destination(leads, to) else { continue };
        frame.push(point(x + from, y - up), FrameItem::Link(to, size(upto - from, up + down)));
    }
}

/// An address, or the place on a page where what is meant begins. In the PDF
/// what is printed past the edges is of the page too.
pub(super) fn destination(leads: &Where, to: &To) -> Option<Destination> {
    if let To::Address(address) = to {
        return Url::new(address.as_str()).ok().map(Destination::Url);
    }
    let page = leads.page(to)?;
    let (x, y) = leads.find(to).map_or((0.0, 0.0), |at| corner(leads, &at));
    let past = leads.pages[page].past;
    let point = point((x + past).max(0.0), (y + past).max(0.0));
    Some(Destination::Position(PagedPosition { page: NonZeroUsize::new(page + 1)?, point }))
}

/// The top left corner of something on its page, as it is seen.
fn corner(leads: &Where, at: &At) -> (f64, f64) {
    let (x, y) = at.piece.at(at.put);
    let flow = leads.flow;
    let up = match &at.put.what {
        Stands::Line(line) => flow.text(at.put.of).map_or(0.0, |text| text.reach(line).0),
        Stands::Whole { scale, broken } => {
            flow.whole_as(at.put.of, *broken).map_or(0.0, |whole| whole.ascent().to_pt() * scale)
        }
        _ => 0.0,
    };
    let up = up * at.piece.scale();
    let Rect { x: left, y: top, width, height } = at.of.room;
    let (across, up) = if at.piece.filled.is_turned(at.put) { quarter::turned((0.0, -up)) } else { (0.0, -up) };
    let mut points = [(x + across, y + up)];
    turned(&mut points, (left + width / 2.0, top + height / 2.0), at.of.turn);
    points[0]
}

/// An image as the ground of a page or a box, cut to a shape; whether what is said is one. One that is not there leaves
/// nothing, and is told of.
fn behind(with: Drawn, said: &str, room: [f64; 4], (shape, corners): (&Shape, f64), frame: &mut Frame) -> bool {
    let Some(of) = Behind::read(said) else { return false };
    if let Some(shown) = of.shown(with.flow.read.pictures.as_deref()) {
        let [x, y, width, height] = room;
        shown.onto(frame, &Rect { x, y, width, height }, &of.framed(shape, corners), with.light);
    }
    true
}

/// The line that a box is whose shape is open, along the middle of itself within the box, with what stands at its ends.
fn line(of: &PageBox, (x, y): (f64, f64), frame: &mut Frame) {
    let look = &of.look;
    let Some(colour) = &look.border else { return };
    let thick = look.border_width;
    let (width, height) = ((of.room.width - thick).max(0.0), (of.room.height - thick).max(0.0));
    let (shape, marks) = heads::headed(&of.shape, (width, height), thick, of.heads);
    let mut put =
        |shape| frame.push(point(x + thick / 2.0, y + thick / 2.0), FrameItem::Shape(shape, Span::detached()));
    put(Geometry::Curve(shape.curve(width, height, 0.0)).stroked(stroke(look, colour)));
    for mark in &marks {
        let curve = Geometry::Curve(mark.curve());
        put(match mark {
            Mark::Open(_) => curve.stroked(FixedStroke { dash: None, ..stroke(look, colour) }),
            _ => curve.filled(colour::paint(colour)),
        });
    }
}

/// How the lines about something are drawn, in their colour.
fn stroke(look: &Look, colour: &str) -> FixedStroke {
    let dash = (!look.border_dash.is_empty()).then(|| DashPattern {
        array: look.border_dash.iter().map(|of| Abs::pt(of.max(0.0))).collect(),
        phase: Abs::zero(),
    });
    FixedStroke { dash, ..FixedStroke::from_pair(colour::paint(colour), Abs::pt(look.border_width)) }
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
        if !whole {
            laid(frame, [x, y, width, height], of);
        } else if let Some(paint) = colour::ground(of, shape) {
            let curve = Geometry::Curve(shape.curve(width, height, look.corners));
            frame.push(point(x, y), FrameItem::Shape(curve.filled(paint), Span::detached()));
        }
    }
    let Some(of) = &look.border else { return };
    let line = look.border_width;
    let stroke = stroke(look, of);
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

/// A line of a colour.
fn fill(frame: &mut Frame, room: [f64; 4], colour: &str) {
    filled(frame, room, colour::paint(colour));
}

/// A ground, which may shade from one colour to another; nothing where what is said is none.
fn laid(frame: &mut Frame, room: [f64; 4], ground: &str) {
    if let Some(paint) = colour::ground(ground, &Shape::Square).filter(|_| room[2] > 0.0 && room[3] > 0.0) {
        filled(frame, room, paint);
    }
}

fn filled(frame: &mut Frame, [x, y, width, height]: [f64; 4], paint: Paint) {
    let shape = Geometry::Rect(size(width, height)).filled(paint);
    frame.push(point(x, y), FrameItem::Shape(shape, Span::detached()));
}

fn size(width: f64, height: f64) -> Size {
    Size::new(Abs::pt(width), Abs::pt(height))
}

fn point(x: f64, y: f64) -> Point {
    Point::new(Abs::pt(x), Abs::pt(y))
}

/// A page as Typst knows one, for what draws it.
fn sheet(with: Drawn) -> typst_layout::Page {
    typst_layout::Page {
        frame: drawn(with),
        bleed: Sides::splat(Abs::pt(with.page.past)),
        fill: Smart::Auto,
        numbering: None,
        supplement: Default::default(),
        number: with.page.number as u64,
    }
}

/// A page as a picture for the window, as it is when it is cut.
pub fn svg(flow: &Flow, page: &Page, running: &Running) -> String {
    picture::drawn(&sheet(Drawn { flow, page, running, leads: None, name: "", light: true }))
}

/// The pages as Typst writes them as a PDF, for what we write to be held to.
#[cfg(test)]
pub(super) fn pdf_by_typst(flow: &Flow, pages: &[Page], running: &[Running]) -> Vec<u8> {
    let leads = Where::of(flow, pages);
    let sheet = |(page, running)| sheet(Drawn { flow, page, running, leads: Some(&leads), name: "", light: false });
    let sheets = pages.iter().zip(running).map(sheet).collect();
    let options = typst_pdf::PdfOptions { tagged: false, ..Default::default() };
    typst_pdf::pdf(&typst_layout::PagedDocument::new(sheets, Default::default()), &options).unwrap()
}

/// What can be pressed on each page of a PDF: where, from the top left corner
/// of the page, and what it leads to.
#[cfg(test)]
pub(crate) fn pressed(flow: &Flow, pages: &[Page], running: &[Running]) -> Vec<Vec<(Rect, Destination)>> {
    fn go(frame: &Frame, by: Point, out: &mut Vec<(Rect, Destination)>) {
        for (at, item) in frame.items() {
            let at = *at + by;
            match item {
                FrameItem::Group(group) => go(&group.frame, at, out),
                FrameItem::Link(to, size) => {
                    let (x, y) = (at.x.to_pt(), at.y.to_pt());
                    out.push((Rect { x, y, width: size.x.to_pt(), height: size.y.to_pt() }, to.clone()));
                }
                _ => {}
            }
        }
    }
    let leads = Where::of(flow, pages);
    let mut out = Vec::new();
    for (page, running) in pages.iter().zip(running) {
        let mut here = Vec::new();
        go(&leading(page, running, &leads), Point::zero(), &mut here);
        out.push(here);
    }
    out
}
