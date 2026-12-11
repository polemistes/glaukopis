//! Pages of frames (ADR 0153): where the look that holds has an
//! arrangement other than the ordinary page, the sections are gathered into
//! pages, and each page is written as a grid of the frames, each holding
//! what `document::pages` gives it: here in the PDF and in Typst, and in
//! the other kinds of document by `export::frames`.

use serde_json::{Value, json};

use super::{Particulars, Stretches, Target, frames, look_switch, raw};
use crate::document::pages::{self, Laid};
use crate::document::pandoc::{Converter, meta_text};
use crate::document::typst::{FRAMED, ROOMED};
use crate::document::{Block, BreakKind, Section};
use crate::formats::DocumentFormat;
use crate::formats::arrangement::{Arrangement, Frame, Holds, Split, Stands, TooMuch};

/// The arrangement a look sets its pages in, where it is not the ordinary page.
pub(super) fn of(f: &DocumentFormat) -> Option<&Arrangement> {
    f.page.arrangement.as_ref().filter(|a| !a.is_ordinary())
}

/// Whether a section prints anything: its name, or text.
fn prints(s: &Section) -> bool {
    s.heading.is_some() || !s.blocks.is_empty()
}

/// Whether the section at `i` begins a page of its own, with the stretches
/// as they stand before it: where the look changes the page, where its
/// level begins one, where each element begins one, or where it is a part
/// on a page of its own.
fn begins(converter: &Converter, sections: &[Section], i: usize, stretches: &Stretches) -> bool {
    let s = &sections[i];
    let mut probe = stretches.clone();
    if let Some((from, to, entering)) = probe.before(s)
        && (crate::formats::typst::pages_differ(from, to) || (entering && to.page.restart))
    {
        return true;
    }
    let f = probe.current();
    if s.kind.as_deref().and_then(|k| converter.extras.parts.get(k)).is_some_and(|p| p.own_page || p.look.look.new_page)
    {
        return true;
    }
    let level = usize::from(s.level.max(1));
    prints(s) && (f.heading(level).begins_page() || (f.page.each_element && super::opens_page(sections, i)))
}

/// Where the page that begins at `i` ends: the next section that begins a page.
pub(super) fn page_end(converter: &Converter, sections: &[Section], i: usize, stretches: &Stretches) -> usize {
    let mut probe = stretches.clone();
    probe.before(&sections[i]);
    for j in i + 1..sections.len() {
        if begins(converter, sections, j, &probe) {
            return j;
        }
        probe.before(&sections[j]);
    }
    sections.len()
}

/// A thing of a page of frames: a piece of the text of the element that
/// begins it, or an element that follows with all under it, each section
/// either whole or the rest of its text after a page break.
enum Thing {
    Piece(Vec<Block>),
    Sections(Vec<(Section, bool)>),
}

/// The text of a section between its page breaks.
fn between_page_breaks(blocks: &[Block]) -> Vec<Vec<Block>> {
    blocks.split(|b| matches!(b, Block::Break { what: BreakKind::Page })).map(<[Block]>::to_vec).collect()
}

/// What a page of frames holds, as sheets: where `divided`, a page break
/// written in the text of the element that begins it, or of one that
/// follows, begins a new sheet, which goes on in the same frames on a new
/// page. The text of a part is set in a block, and is not divided.
fn sheets(converter: &Converter, page: &[Section], divided: bool) -> Vec<Vec<Thing>> {
    let holder = &page[0];
    let mut sheets: Vec<Vec<Thing>> = vec![Vec::new()];
    let own = if divided { between_page_breaks(&holder.blocks) } else { vec![holder.blocks.clone()] };
    for (k, text) in own.iter().enumerate() {
        if k > 0 {
            sheets.push(Vec::new());
        }
        let sheet = sheets.last_mut().expect("a sheet");
        sheet.extend(pages::pieces(text).into_iter().map(Thing::Piece));
    }
    let followers = &page[1..];
    for range in pages::things(followers) {
        let mut thing: Vec<(Section, bool)> = Vec::new();
        for s in &followers[range] {
            let part = s.kind.as_deref().is_some_and(|k| converter.extras.parts.contains_key(k));
            if !divided || part {
                thing.push((s.clone(), false));
                continue;
            }
            for (k, text) in between_page_breaks(&s.blocks).into_iter().enumerate() {
                if k > 0 {
                    if !thing.is_empty() {
                        sheets.last_mut().expect("a sheet").push(Thing::Sections(std::mem::take(&mut thing)));
                    }
                    sheets.push(Vec::new());
                    if text.is_empty() {
                        continue;
                    }
                }
                thing.push((Section { blocks: text, ..s.clone() }, k > 0));
            }
        }
        if !thing.is_empty() {
            sheets.last_mut().expect("a sheet").push(Thing::Sections(thing));
        }
    }
    sheets
}

/// Writes the page of the sections from `holder` on: the holder's name and
/// the pieces of its text, then each element that follows, into the frames.
/// In the PDF a page break in their text begins a new page of the same
/// frames, without the name, which what follows fills from the first frame:
/// Typst allows no break of the page within a frame. The stretches have
/// been brought to the holder.
#[allow(clippy::too_many_arguments)]
pub(super) fn write_page(
    converter: &Converter,
    page: &[Section],
    arrangement: &Arrangement,
    f: &DocumentFormat,
    stretches: &mut Stretches,
    target: Target,
    p: &Particulars,
    out: &mut Vec<Value>,
) {
    let holder = &page[0];
    let level = holder.level.clamp(1, converter.deepest.max(1));
    // What stands before the frames: the break of the page and the mark of the
    // element; and the name, which goes into its frame.
    let mut head = Vec::new();
    // A part on a page of its own ends it after its frames.
    let own_page = holder.level > 0
        && holder.kind.as_deref().and_then(|k| converter.extras.parts.get(k)).is_some_and(|p| p.look.own_page);
    if holder.level > 0 {
        converter.extras.name_alone.set(true);
        converter.section(&Section { blocks: Vec::new(), ..holder.clone() }, &mut head);
        converter.extras.name_alone.set(false);
    } else {
        head.extend(converter.mark(holder));
    }
    // The break of the page of its own, and the marks.
    let lead = usize::from(own_page && !head.is_empty());
    let lead = lead + head[lead..].iter().take_while(|v| v["t"] == "RawBlock").count();
    let mut heading: Vec<Value> = head.split_off(lead);
    if heading.is_empty() && prints(holder) && holder.level > 0 {
        // A holder whose name is not printed begins its page all the same.
        out.extend(converter.begin(level));
    }
    out.extend(head);
    converter.extras.opens.set(false);

    let elsewhere = frames::Way::of(target);
    let element = holder.element.as_deref().map(crate::document::pandoc::label).unwrap_or_default();
    let leaves = arrangement.frame.leaves();
    // A frame of the PDF is a cell of a grid, in which Typst allows no break
    // of the page: the page is divided at its page breaks instead.
    let contained = converter.extras.contained.replace(converter.extras.contained.get() || elsewhere.is_none());
    // Where several frames take a thing each, what is left when each has its
    // one goes on in the same frames again: on a new page in the PDF, under
    // the first elsewhere.
    let rooms = pages::rooms(arrangement);
    let sheets =
        sheets(converter, page, elsewhere.is_none()).into_iter().flat_map(|sheet| pages::divided(sheet, rooms));
    for (n, sheet) in sheets.enumerate() {
        if n > 0 && !arrangement.whole_page {
            // A page of the whole page is a page of its own already.
            out.push(raw("typst", "#pagebreak()"));
        }
        // The things laid into the frames before they are written, so that
        // what stands in columns is written as standing there.
        let Laid { heading: heading_at, things: at } = pages::lay(arrangement, sheet.len());
        let columns_of = |i: usize| {
            at.get(i)
                .and_then(|&frame| leaves.get(frame))
                .filter(|l| l.runs_across())
                .map_or(0, |l| u8::try_from(l.parts.len()).unwrap_or(u8::MAX))
        };
        let mut things: Vec<Vec<Value>> = Vec::with_capacity(sheet.len());
        for (i, thing) in sheet.into_iter().enumerate() {
            let mut v = Vec::new();
            let columns = converter.extras.in_columns.replace(columns_of(i));
            match thing {
                Thing::Piece(piece) => {
                    // A column break between two pieces that stand in the same columns breaks the column there.
                    if i > 0 && columns_of(i) > 1 && at.get(i) == at.get(i - 1) {
                        converter.break_block(BreakKind::Column, &mut v);
                    }
                    converter.blocks(&piece, &mut v);
                }
                Thing::Sections(sections) => {
                    for (s, rest) in sections {
                        if rest {
                            // The rest of a text after a page break: no name, and no mark again.
                            converter.blocks(&s.blocks, &mut v);
                            continue;
                        }
                        if let Some((from, to, entering)) = stretches.before(&s) {
                            v.extend(look_switch(target, from, to, entering, p));
                        }
                        converter.section(&s, &mut v);
                    }
                }
            }
            converter.extras.in_columns.set(columns);
            things.push(v);
        }
        let laid = Laid { heading: heading_at, things: at };
        write_frames(
            converter,
            arrangement,
            f,
            (std::mem::take(&mut heading), things),
            &laid,
            &element,
            target,
            p,
            out,
        );
    }
    converter.extras.contained.set(contained);
    if own_page {
        converter.own_page_ends(false, out);
    }
}

/// Writes the frames of a page: the name, where a frame holds the heading,
/// and the things laid as `laid` says; the items of the header and the
/// footer where frames hold them. In the PDF and in Typst a grid of the
/// frames, elsewhere as `export::frames` writes them. `element` is the
/// label of the element told where what it holds does not fit.
#[allow(clippy::too_many_arguments)]
pub(super) fn write_frames(
    converter: &Converter,
    arrangement: &Arrangement,
    f: &DocumentFormat,
    (heading, things): (Vec<Value>, Vec<Vec<Value>>),
    laid: &Laid,
    element: &str,
    target: Target,
    p: &Particulars,
    out: &mut Vec<Value>,
) {
    let elsewhere = frames::Way::of(target);
    let leaves = arrangement.frame.leaves();
    if elsewhere.is_none() && laid.things.is_empty() && !things.is_empty() {
        // No frame takes what the element holds: it is told, as what does not fit is.
        out.push(raw("typst", format!("#metadata(\"{element}\") <{}>", crate::formats::typst::TOO_MUCH)));
    }
    let mut held: Vec<Vec<Value>> = vec![Vec::new(); leaves.len()];
    if let Some(h) = laid.heading {
        held[h].extend(heading);
    }
    for (thing, frame) in things.into_iter().zip(laid.things.iter().copied().chain(std::iter::repeat(usize::MAX))) {
        if let Some(into) = held.get_mut(frame) {
            into.extend(thing);
        }
    }
    // An item of the header and the footer, set as the footer sets its own;
    // elsewhere its words, where it has words: the number of the page and the
    // chapter only the PDF can set in a frame.
    let look = crate::formats::looks::margin(f, &f.footer);
    for (leaf, into) in leaves.iter().zip(held.iter_mut()) {
        let Some(item) = leaf.item.as_ref().filter(|_| leaf.holds() == Holds::Item) else { continue };
        if elsewhere.is_some() {
            if let Some(words) = p.words(item, f) {
                into.push(json!({"t": "Para", "c": meta_text(&words)["c"]}));
            }
        } else if let Some(said) = crate::formats::typst::margin_item(item, &look, f, p) {
            into.push(raw("typst", format!("#({said})")));
        }
    }
    if let Some(way) = elsewhere {
        let width = f.page.dimensions().0 - f.page.margin_left.points() - f.page.margin_right.points();
        frames::write(converter, arrangement, f, held, f64::from(width), way, out);
        return;
    }

    // The page is the room it has, unless a frame of what the element holds
    // runs on; the frame of the name takes what it needs either way. A page
    // of the whole page is always the room it has.
    let fixed = leaves
        .iter()
        .filter(|l| matches!(l.holds(), Holds::Next | Holds::HeadingAndNext))
        .all(|l| l.too_much != TooMuch::RunsOn);
    let gap = arrangement.gap.to_string();
    let grows = !fixed && !arrangement.whole_page;
    out.push(raw("typst", format!("#gk-page({gap}, {grows}, {},", arrangement.whole_page)));
    let mut next = held.into_iter();
    frame(&arrangement.frame, &mut next, &gap, element, out);
    out.push(raw("typst", ")"));
}

fn word(stands: Stands) -> &'static str {
    match stands {
        Stands::Top => "top",
        Stands::Middle => "middle",
        Stands::Foot => "foot",
    }
}

/// Whether something in what a frame holds is a picture.
fn holds_picture(v: &Value) -> bool {
    match v {
        Value::Object(o) => o.get("t").and_then(Value::as_str) == Some("Image") || o.values().any(holds_picture),
        Value::Array(a) => a.iter().any(holds_picture),
        _ => false,
    }
}

/// Writes a frame as Typst is told it (`gk-page`, `formats::typst`): a
/// split with its shares and its parts, or a frame with what it holds,
/// which is written as what the room of its pictures gives (`gk-room`), so
/// that Typst can try it in its room before it is set.
fn frame(f: &Frame, held: &mut impl Iterator<Item = Vec<Value>>, gap: &str, element: &str, out: &mut Vec<Value>) {
    if f.is_leaf() || f.runs_across() {
        let content = held.next().unwrap_or_default();
        let too_much = match f.too_much {
            TooMuch::RunsOn => "runs-on",
            TooMuch::NotShown => "not-shown",
            TooMuch::Smaller => "smaller",
        };
        let smallest = f.smallest.clamp(0.1, 1.0);
        let columns = f.runs_across().then_some(f.parts.len());
        // What stands in columns is not tried in its room: it is as high as its columns are.
        let pictures = columns.is_none() && content.iter().any(holds_picture);
        out.push(raw("typst", "(body: gk-room => ["));
        if let Some(n) = columns {
            out.push(raw("typst", format!("#columns({n}, gutter: {gap})[")));
        }
        // A frame that does not run on has its notes at its foot.
        let classes: &[&str] = if f.too_much == TooMuch::RunsOn { &[ROOMED] } else { &[ROOMED, FRAMED] };
        out.push(serde_json::json!({"t": "Div", "c": [["", classes, []], content]}));
        if columns.is_some() {
            out.push(raw("typst", "]"));
        }
        out.push(raw(
            "typst",
            format!(
                "], too-much: \"{too_much}\", smallest: {smallest}, stands: \"{}\", element: \"{element}\", pictures: {pictures}),",
                word(f.stands)
            ),
        ));
        return;
    }
    let split = match f.split {
        Split::Across => "across",
        Split::Down => "down",
    };
    let shares: String = f.shares().iter().map(|s| format!("{s}, ")).collect();
    out.push(raw("typst", format!("(split: \"{split}\", shares: ({shares}), parts: (")));
    for part in &f.parts {
        frame(part, held, gap, element, out);
    }
    out.push(raw("typst", ")),"));
}
