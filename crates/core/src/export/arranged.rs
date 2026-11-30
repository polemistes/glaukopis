//! Pages of frames (ADR 0153): where the look that holds has an
//! arrangement other than the ordinary page, the sections are gathered into
//! pages, and each page is written as a grid of the frames, each holding
//! what `document::pages` gives it: here in the PDF and in Typst, and in
//! the other kinds of document by `export::frames`.

use serde_json::{Value, json};

use super::{Particulars, Stretches, Target, frames, look_switch, raw};
use crate::document::pages::{self, Laid};
use crate::document::pandoc::{Converter, meta_text};
use crate::document::{Section, typst::FRAMED};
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
    if s.kind
        .as_deref()
        .and_then(|k| converter.extras.parts.get(k))
        .is_some_and(|p| p.look.own_page || p.look.look.new_page)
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

/// Writes the page of the sections from `holder` on: the holder's name and
/// the pieces of its text, then each element that follows, into the frames.
/// The stretches have been brought to the holder.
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
    if holder.level > 0 {
        converter.section(&Section { blocks: Vec::new(), ..holder.clone() }, &mut head);
    } else {
        head.extend(converter.mark(holder));
    }
    let lead = head.iter().take_while(|v| v["t"] == "RawBlock").count();
    let heading: Vec<Value> = head.split_off(lead);
    if heading.is_empty() && prints(holder) && holder.level > 0 {
        // A holder whose name is not printed begins its page all the same.
        out.extend(converter.begin(level));
    }
    out.extend(head);
    converter.extras.opens.set(false);

    let elsewhere = frames::Way::of(target);
    // The things: the pieces of the holder's own text, then each element
    // that follows; laid into the frames before they are written, so that
    // what stands in columns is written as standing there.
    let pieces = pages::pieces(&holder.blocks);
    let followers = &page[1..];
    let ranges = pages::things(followers);
    let Laid { heading: heading_at, things: at } = pages::lay(arrangement, pieces.len() + ranges.len());
    let leaves = arrangement.frame.leaves();
    let columns_of = |i: usize| {
        at.get(i)
            .and_then(|&frame| leaves.get(frame))
            .filter(|l| l.runs_across())
            .map_or(0, |l| u8::try_from(l.parts.len()).unwrap_or(u8::MAX))
    };
    let mut things: Vec<Vec<Value>> = Vec::with_capacity(pieces.len() + ranges.len());
    // A frame of the PDF is a cell of a grid, in which Typst allows no break of the page.
    let contained = converter.extras.contained.replace(converter.extras.contained.get() || elsewhere.is_none());
    for (i, piece) in pieces.iter().enumerate() {
        let mut v = Vec::new();
        let columns = converter.extras.in_columns.replace(columns_of(i));
        // A column break between two pieces that stand in the same columns breaks the column there.
        if i > 0 && columns_of(i) > 1 && at.get(i) == at.get(i - 1) {
            converter.break_block(crate::document::BreakKind::Column, &mut v);
        }
        converter.blocks(piece, &mut v);
        converter.extras.in_columns.set(columns);
        things.push(v);
    }
    for (k, range) in ranges.into_iter().enumerate() {
        let mut v = Vec::new();
        let columns = converter.extras.in_columns.replace(columns_of(pieces.len() + k));
        for s in &followers[range] {
            if let Some((from, to, entering)) = stretches.before(s) {
                v.extend(look_switch(target, from, to, entering, p));
            }
            converter.section(s, &mut v);
        }
        converter.extras.in_columns.set(columns);
        things.push(v);
    }
    converter.extras.contained.set(contained);

    let element = holder.element.as_deref().map(crate::document::pandoc::label).unwrap_or_default();
    let laid = Laid { heading: heading_at, things: at };
    write_frames(converter, arrangement, f, (heading, things), &laid, &element, target, p, out);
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
    // runs on; the frame of the name takes what it needs either way.
    let fixed = leaves
        .iter()
        .filter(|l| matches!(l.holds(), Holds::Next | Holds::HeadingAndNext))
        .all(|l| l.too_much != TooMuch::RunsOn);
    let gap = arrangement.gap.to_string();
    let (open, close) = if arrangement.whole_page {
        // The frames take the whole page, which is a page of its own.
        ("#page(margin: 0pt, header: none, footer: none)[#block(width: 100%, height: 100%)[#grid(columns: (1fr,), rows: (1fr,),\n".to_owned(), ")]]")
    } else if fixed {
        ("#block(width: 100%, height: 100%, breakable: false)[#grid(columns: (1fr,), rows: (1fr,),\n".to_owned(), ")]")
    } else {
        ("#grid(columns: (1fr,),\n".to_owned(), ")")
    };
    out.push(raw("typst", open));
    let mut next = held.into_iter();
    frame(&arrangement.frame, &mut next, fixed, &gap, element, out);
    out.push(raw("typst", close));
}

/// The tracks of a split, as Typst has them: a share of nought is what the
/// part needs; a share where the page grows is what the part needs too.
fn tracks(frame: &Frame, fixed: bool) -> String {
    let all: Vec<String> = frame
        .shares()
        .iter()
        .map(|s| if *s == 0.0 || (!fixed && frame.split == Split::Down) { "auto".to_owned() } else { format!("{s}fr") })
        .collect();
    format!("({},)", all.join(", "))
}

fn word(stands: Stands) -> &'static str {
    match stands {
        Stands::Top => "top",
        Stands::Middle => "middle",
        Stands::Foot => "foot",
    }
}

/// Writes a frame as an argument of the grid it stands in: a grid of its
/// parts, or `gk-frame` with what it holds.
fn frame(
    f: &Frame,
    held: &mut impl Iterator<Item = Vec<Value>>,
    fixed: bool,
    gap: &str,
    element: &str,
    out: &mut Vec<Value>,
) {
    if f.is_leaf() || f.runs_across() {
        let content = held.next().unwrap_or_default();
        let too_much = match f.too_much {
            _ if !fixed => "runs-on",
            TooMuch::RunsOn => "runs-on",
            TooMuch::NotShown => "not-shown",
            TooMuch::Smaller => "smaller",
        };
        let smallest = f.smallest.clamp(0.1, 1.0);
        out.push(raw("typst", format!("gk-frame(\"{too_much}\", {smallest}, \"{}\", \"{element}\")[", word(f.stands))));
        let columns = f.runs_across().then_some(f.parts.len());
        if let Some(n) = columns {
            out.push(raw("typst", format!("#columns({n}, gutter: {gap})[")));
        }
        if too_much == "runs-on" {
            out.extend(content);
        } else {
            out.push(serde_json::json!({"t": "Div", "c": [["", [FRAMED], []], content]}));
        }
        if columns.is_some() {
            out.push(raw("typst", "]"));
        }
        out.push(raw("typst", "],"));
        return;
    }
    let (tracks_of, gutter) = match f.split {
        Split::Across => ("columns", "column-gutter"),
        Split::Down => ("rows", "row-gutter"),
    };
    let other = match f.split {
        Split::Down => "columns: (1fr,)",
        Split::Across if fixed => "rows: (1fr,)",
        Split::Across => "rows: (auto,)",
    };
    out.push(raw("typst", format!("grid({tracks_of}: {}, {other}, {gutter}: {gap},", tracks(f, fixed))));
    for part in &f.parts {
        frame(part, held, fixed, gap, element, out);
    }
    out.push(raw("typst", "),"));
}
