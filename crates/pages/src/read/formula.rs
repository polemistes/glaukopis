//! Formulas, set by Typst each as one whole thing in the look of the words
//! about it, and in the font that the design has for them; and one that the writer said may break, set also in its parts,
//! each by itself, to stand on lines of their own where the whole has no room.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::{Arc, Mutex, OnceLock};

use typst::foundations::{Content, NativeElement, Recipe, Selector, Styles, Transformation};
use typst::layout::{Abs, Frame, FrameItem, GroupItem, Point, Size, Transform};
use typst::math::EquationElem;
use typst::model::ParElem;
use typst::syntax::Span;
use typst::text::{FontFamily, FontList, TextElem, TextSize};

use super::fonts::{self, ForFormulas, fonts};
use super::ready::{InFonts, Thing};
use super::settings::Look;
use super::{colour, letters};

/// The most formulas remembered.
const REMEMBERED: usize = 20_000;

/// How far the lines of a formula on a line of its own that is broken are set
/// in after the first, in parts of its size.
pub(crate) const SET_IN: f64 = 2.0;

/// The least room between two lines of a broken formula, in parts of its size.
const BETWEEN: f64 = 0.15;

/// What is put at a side of a part where another stands in the whole: an
/// empty box, which is of the class of a letter and is not seen, so that a
/// sign at that side is set with the room that it has between the two, and
/// not as a sign before or after nothing. Nothing stands between it and the
/// part, which would be set as a space beside a box; the semicolon ends it,
/// so that what comes after is not taken as more of it.
const NEIGHBOUR: &str = "#box()";

/// Sets a formula written as Typst writes one, in a family of fonts. Nothing where
/// Typst cannot read it.
pub fn set(typst: &str, look: &Look, family: &str, display: bool) -> Option<Thing> {
    set_part(typst, look, family, display, [false, false])
}

/// Sets the parts of a formula that the writer said may break, each by
/// itself, as Typst writes them: what stands at a side where another part
/// stands in the whole has the room about it that it has there, which is
/// told of the part ([`Thing::room`]). Side by side they are as wide as the
/// whole. Nothing where one cannot be read.
pub fn parts(typst: &[&str], look: &Look, family: &str, display: bool) -> Option<Vec<Thing>> {
    let last = typst.len().checked_sub(1)?;
    let each = typst.iter().enumerate().map(|(n, part)| set_part(part, look, family, display, [n > 0, n < last]));
    each.collect()
}

/// Sets a formula, or a part of one with another before it or after it.
fn set_part(typst: &str, look: &Look, family: &str, display: bool, others: [bool; 2]) -> Option<Thing> {
    static SET: OnceLock<Mutex<HashMap<u64, Option<Thing>>>> = OnceLock::new();
    let bold = look.weight >= fonts::BOLD;
    let mut h = DefaultHasher::new();
    (typst, look.size.to_bits(), &look.colour, display, family, bold).hash(&mut h);
    if others != [false, false] {
        others.hash(&mut h);
    }
    let key = h.finish();
    let known = SET.get_or_init(Default::default);
    if let Some(thing) = known.lock().unwrap_or_else(|e| e.into_inner()).get(&key) {
        return thing.clone();
    }
    let written = beside(typst, display, others);
    let made = letters::content_of(written.as_deref().unwrap_or(typst)).and_then(|formula| {
        let formula = formula
            .set(TextElem::size, TextSize(Abs::pt(look.size.clamp(0.5, 2000.0)).into()))
            .set(TextElem::fill, colour::paint(&look.colour));
        let formula = in_font(formula, fonts().for_formulas(family, bold));
        let formula = if display { formula } else { ParElem::new(formula).pack() };
        letters::lay(&formula, f64::INFINITY, f64::INFINITY, false)
    });
    let thing = match made {
        Ok(frame) => {
            let room = room(&frame, others);
            let mut set_in = InFonts { asked: family.trim().to_owned(), faces: Vec::new() };
            faces(&frame, &mut set_in);
            Some(Thing { frame, key, room, fonts: Some(Arc::new(set_in)) })
        }
        Err(e) => {
            tracing::warn!("Typst could not set a formula: {e}");
            None
        }
    };
    let mut known = known.lock().unwrap_or_else(|e| e.into_inner());
    if known.len() >= REMEMBERED {
        known.clear();
    }
    known.insert(key, thing.clone());
    thing
}

/// Has the formulas in what is to be set be in a font: Typst says of each formula itself which it is in, so that what is
/// said about one does not reach it.
fn in_font(formula: Content, font: ForFormulas) -> Content {
    let mut styles = Styles::new();
    styles.set(TextElem::font, FontList(vec![FontFamily::new(&font.family)]));
    styles.set(TextElem::weight, font.weight);
    let of_each = Selector::Elem(EquationElem::ELEM, None);
    formula.styled(Recipe::new(Some(of_each), Transformation::Style(styles), Span::detached()))
}

/// Adds the fonts that the letters of a frame are of, each once, with the letters that are.
fn faces(frame: &Frame, out: &mut InFonts) {
    for (_, item) in frame.items() {
        match item {
            FrameItem::Group(group) => faces(&group.frame, out),
            FrameItem::Text(text) => {
                let font = text.font.font();
                let at = out.faces.iter().position(|(face, _)| face == font).unwrap_or_else(|| {
                    out.faces.push((font.clone(), String::new()));
                    out.faces.len() - 1
                });
                out.faces[at].1.push_str(&text.text);
            }
            _ => {}
        }
    }
}

/// A formula as Typst writes it with what is not seen at the sides where
/// another part stands: nothing where there is none.
fn beside(typst: &str, display: bool, others: [bool; 2]) -> Option<String> {
    if others == [false, false] {
        return None;
    }
    let within = typst.trim().strip_prefix('$')?.strip_suffix('$')?.trim();
    // Room after the sign that opens it, and before that which closes it, is what makes it a formula on a line of its own.
    let (open, close) = if display { ("$ ", " $") } else { ("$", "$") };
    let before = if others[0] { format!("{NEIGHBOUR};") } else { String::new() };
    let after = if others[1] { NEIGHBOUR } else { "" };
    Some(format!("{open}{before}{within}{after}{close}"))
}

/// The room at the start of a part and at its end that comes of another part
/// standing there: from its side to the first that is seen of it, and from the
/// last.
fn room(frame: &Frame, others: [bool; 2]) -> [f64; 2] {
    let Some((first, last)) = seen(frame, Transform::identity()) else { return [0.0; 2] };
    let width = frame.width().to_pt();
    [if others[0] { first.max(0.0) } else { 0.0 }, if others[1] { (width - last).max(0.0) } else { 0.0 }]
}

/// Where what is seen of a frame begins and ends across: letters as far as
/// they go on, lines and shapes as far as they reach.
fn seen(frame: &Frame, by: Transform) -> Option<(f64, f64)> {
    let mut out: Option<(f64, f64)> = None;
    let mut take = |a: f64, b: f64| {
        let (a, b) = (a.min(b), a.max(b));
        out = Some(out.map_or((a, b), |(x, y)| (x.min(a), y.max(b))));
    };
    let across = |by: Transform, x: Abs| (by.sx.get() * x.to_pt()) + by.tx.to_pt();
    for (pos, item) in frame.items() {
        let at = by.pre_concat(Transform::translate(pos.x, pos.y));
        match item {
            FrameItem::Group(group) => {
                if let Some((a, b)) = seen(&group.frame, at.pre_concat(group.transform)) {
                    take(a, b);
                }
            }
            FrameItem::Text(text) => take(across(at, Abs::zero()), across(at, text.width())),
            FrameItem::Shape(shape, _) => {
                let bbox = shape.bbox(true);
                take(across(at, bbox.min.x), across(at, bbox.max.x));
            }
            FrameItem::Image(_, size, _) => take(across(at, Abs::zero()), across(at, size.x)),
            FrameItem::Link(..) | FrameItem::Tag(_) => {}
        }
    }
    out
}

/// How wide the parts are on one line, from the first to the last: the room
/// about a sign that the line begins or ends with stands outside it.
fn wide(line: &[&Thing]) -> f64 {
    let all: f64 = line.iter().map(|part| part.frame.width().to_pt()).sum();
    let first = line.first().map_or(0.0, |part| part.room[0]);
    let last = line.last().map_or(0.0, |part| part.room[1]);
    all - first - last
}

/// A formula on a line of its own that has no room whole in a room so wide,
/// broken where the writer said it may be: as many of its parts on each line
/// as there is room for, the first line from the start and those after it
/// set in. Its base line is that of the line its number stands beside: the
/// first where that stands before it, else the last. Nothing where it has
/// room whole, or no places to break.
pub fn broken(whole: &Frame, parts: &[Thing], room: f64, look: &Look) -> Option<Frame> {
    if parts.len() < 2 || whole.width().to_pt() <= room + 1e-6 {
        return None;
    }
    let set_in = SET_IN * look.size;
    let mut lines: Vec<Vec<&Thing>> = vec![Vec::new()];
    for part in parts {
        let has = if lines.len() == 1 { room } else { room - set_in };
        let line = lines.last_mut().expect("there is a line");
        line.push(part);
        if line.len() > 1 && wide(line) > has + 1e-6 {
            line.pop();
            lines.push(vec![part]);
        }
    }
    let mut frame = Frame::soft(Size::zero());
    let (mut y, mut width, mut base) = (0.0, 0.0f64, 0.0);
    let mut below: Option<f64> = None;
    for (n, line) in lines.iter().enumerate() {
        let up = line.iter().map(|part| part.frame.ascent().to_pt()).fold(0.0, f64::max);
        let down = line.iter().map(|part| part.frame.descent().to_pt()).fold(0.0, f64::max);
        y = match below {
            None => up,
            Some(below) => y + look.line_spacing.max(below + up + BETWEEN * look.size),
        };
        let mut x = if n == 0 { 0.0 } else { set_in } - line[0].room[0];
        for part in line {
            let top = y - part.frame.ascent().to_pt();
            // Each part a whole of its own, which a frame that is not would not be.
            frame.push(Point::new(Abs::pt(x), Abs::pt(top)), FrameItem::Group(GroupItem::new(part.frame.clone())));
            x += part.frame.width().to_pt();
        }
        width = width.max(x - line[line.len() - 1].room[1]);
        if n == 0 || !look.sign_first {
            base = y;
        }
        below = Some(down);
    }
    frame.set_size(Size::new(Abs::pt(width), Abs::pt(y + below.unwrap_or(0.0))));
    frame.set_baseline(Abs::pt(base));
    Some(frame)
}

#[cfg(test)]
mod tests {
    use super::*;
    use fonts::FOR_FORMULAS;

    #[test]
    fn a_formula_is_as_wide_as_what_it_holds_and_larger_in_larger_words() {
        let look = |size: f64| Look { size, colour: "#000000".into(), ..Look::default() };
        let small = set("$x_i lt.eq alpha$", &look(10.0), FOR_FORMULAS, false).unwrap().frame;
        let large = set("$x_i lt.eq alpha$", &look(20.0), FOR_FORMULAS, false).unwrap().frame;
        assert!(small.width().to_pt() > 15.0 && small.width().to_pt() < 40.0, "{:?}", small.width());
        assert!((large.width() / small.width() - 2.0).abs() < 0.01);
        assert!(small.baseline() > Abs::zero() && small.baseline() <= small.height());
        let sum = set("$ sum_(i=1)^n i $", &look(10.0), FOR_FORMULAS, true).unwrap().frame;
        assert!(sum.height() > small.height() && sum.width().to_pt() < 60.0, "{:?}", sum.size());
        assert!(set("$frac(1$", &look(10.0), FOR_FORMULAS, false).is_none());
    }

    fn look(size: f64) -> Look {
        Look { size, colour: "#000000".into(), line_spacing: size * 1.2, ..Look::default() }
    }

    #[test]
    fn parts_side_by_side_are_the_whole_and_a_sign_keeps_its_room() {
        // As Pandoc writes `a + b \allowbreak = c + d \allowbreak + e`, whole and in parts.
        let whole = set("$a + b = c + d + e$", &look(10.0), FOR_FORMULAS, false).unwrap();
        let each = parts(&["$a + b$", "$= c + d$", "$+ e$"], &look(10.0), FOR_FORMULAS, false).unwrap();
        let wide: f64 = each.iter().map(|part| part.frame.width().to_pt()).sum();
        assert!((wide - whole.frame.width().to_pt()).abs() < 0.01, "{wide} {:?}", whole.frame.width());
        // The first has nothing before it, the last nothing after it.
        assert_eq!((each[0].room[0], each[2].room[1]), (0.0, 0.0));
        // The room about a relation is thick, about a sign of adding medium: five and four eighteenths of the size.
        assert!((each[1].room[0] - 50.0 / 18.0).abs() < 0.05, "{:?}", each[1].room);
        assert!((each[2].room[0] - 40.0 / 18.0).abs() < 0.05, "{:?}", each[2].room);
        assert!(each[0].room[1] < 0.01 && each[1].room[1] < 0.01, "{:?} {:?}", each[0].room, each[1].room);
        // Set alone, the sign of adding would stand close to what comes after it.
        let alone = set("$+ e$", &look(10.0), FOR_FORMULAS, false).unwrap();
        assert!(each[2].frame.width().to_pt() - alone.frame.width().to_pt() > 2.0 * 40.0 / 18.0 - 0.1);
        // A sign at the end of a part has its room after it.
        let ending = parts(&["$a +$", "$b$"], &look(10.0), FOR_FORMULAS, false).unwrap();
        assert!((ending[0].room[1] - 40.0 / 18.0).abs() < 0.05, "{:?}", ending[0].room);
        assert!(parts(&["$a$", "$frac(1$"], &look(10.0), FOR_FORMULAS, false).is_none());
    }

    #[test]
    fn a_formula_on_a_line_of_its_own_is_broken_only_where_it_has_no_room_whole() {
        let look = look(10.0);
        let whole = set("$ a + b = c + d = e + f $", &look, FOR_FORMULAS, true).unwrap().frame;
        let parts = parts(&["$ a + b $", "$ = c + d $", "$ = e + f $"], &look, FOR_FORMULAS, true).unwrap();
        let width = whole.width().to_pt();
        assert!(broken(&whole, &parts, width + 1.0, &look).is_none());
        assert!(broken(&whole, &parts[..1], width / 3.0, &look).is_none());
        // Each line by its base line, with where it begins.
        let line = |frame: &Frame| {
            let mut lines: Vec<(f64, f64)> = Vec::new();
            for (pos, item) in frame.items() {
                let FrameItem::Group(group) = item else { continue };
                let base = pos.y.to_pt() + group.frame.baseline().to_pt();
                match lines.iter_mut().find(|l| (l.0 - base).abs() < 0.01) {
                    Some(l) => l.1 = l.1.min(pos.x.to_pt()),
                    None => lines.push((base, pos.x.to_pt())),
                }
            }
            lines
        };
        let [first, second, third] = [0, 1, 2].map(|n| parts[n].frame.width().to_pt());
        let room = parts[1].room[0];
        // Room for each part on a line, and for no two.
        let narrow = first.max(second.max(third) - room + SET_IN * 10.0) + 0.5;
        assert!(first + second > narrow && second - room + third > narrow - SET_IN * 10.0);
        for (room, count) in [(width - 1.0, 2), (narrow, 3)] {
            let frame = broken(&whole, &parts, room, &look).unwrap();
            let lines = line(&frame);
            assert_eq!(lines.len(), count, "{room}: {lines:?}");
            assert!(frame.width().to_pt() <= room + 0.01, "{room}: {:?}", frame.width());
            // The first from its start; after it each set in, the room before the sign outside it.
            assert!(lines[0].1.abs() < 0.01);
            for l in &lines[1..] {
                assert!((l.1 - (SET_IN * 10.0 - parts[1].room[0])).abs() < 0.01, "{lines:?}");
            }
            // Its base line is that of its last line, as its number stands after it.
            assert!((frame.baseline().to_pt() - lines.last().unwrap().0).abs() < 0.01);
            assert!(frame.height().to_pt() > (count - 1) as f64 * look.line_spacing);
        }
        // Where its number stands before it, the base line is that of its first.
        let first = Look { sign_first: true, ..look.clone() };
        let frame = broken(&whole, &parts, width - 1.0, &first).unwrap();
        assert!((frame.baseline().to_pt() - parts[0].frame.ascent().to_pt()).abs() < 0.01);
    }
}
