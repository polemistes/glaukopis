//! A page of frames in the kinds of document other than the PDF and Typst
//! (ADR 0153): what each frame holds is gathered as for the PDF
//! (`export::arranged`), and only the writing of the frames differs. None
//! of them has a page of a fixed height, so every frame runs on: what is
//! too much, made smaller, not shown and where it stands are the PDF's
//! alone, an arrangement that takes the whole page keeps to the margins,
//! and a note is an ordinary note.
//!
//! - **Word**: a split across is a table of one row without lines, a cell
//!   for each part, as wide as its share; a split down is its parts one
//!   after another in the cell it stands in; a split within a split is a
//!   table in a cell. The row breaks across pages. Text that runs from
//!   part to part is a section of its own in columns, begun and ended
//!   without a new page, where it stands in no table; in a table it is one
//!   frame, since Word sets columns only for a section.
//! - **Writer**: the same, with the tables of Writer, and a section of
//!   Writer in columns for text that runs from part to part.
//! - **LaTeX**: the outermost split across is the columns of `paracol`,
//!   which run on from page to page, or minipages side by side where
//!   `paracol` is not there or the text is set in columns, which do not; a
//!   split within it is minipages side by side, which do not either; a
//!   split down is its parts one after another, text that runs from part to
//!   part `multicols`.
//! - **The web page**: a grid, its tracks the shares.
//! - **The e-book and Markdown**: what the frames hold, one thing after
//!   another in the order the frames are read.
//!
//! Word, Writer and LaTeX have no part that takes only the room it needs
//! across: a part of the share nought is given as much as the smallest
//! other part of its split, or an equal share where all are nought.

use serde_json::{Value, json};

use super::Target;
use crate::document::pandoc::Converter;
use crate::document::placing::END_OF_CELL;
use crate::formats::DocumentFormat;
use crate::formats::arrangement::{Arrangement, Frame, Split};

/// How a kind of document writes a page of frames.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Way {
    Word,
    Writer,
    Latex,
    Grid,
    /// One thing after another: the e-book and Markdown.
    InTurn,
}

impl Way {
    /// The way of a target; none for the PDF and Typst, which set frames themselves.
    pub(super) fn of(target: Target) -> Option<Way> {
        match target {
            Target::Pdf | Target::Typst => None,
            Target::Docx => Some(Way::Word),
            Target::Odt => Some(Way::Writer),
            Target::Latex | Target::PdfLatex => Some(Way::Latex),
            Target::Html => Some(Way::Grid),
            Target::Epub | Target::Markdown => Some(Way::InTurn),
        }
    }
}

fn raw(format: &str, text: impl Into<String>) -> Value {
    json!({"t": "RawBlock", "c": [format, text.into()]})
}

/// Writes the frames of a page: `held` is what each frame that holds
/// something holds, in the order they are read (`Frame::leaves`), and
/// `width` the width of the text of the page in points; `f` is the look
/// the page is set in, whose pages a section of Word in columns keeps.
pub(super) fn write(
    converter: &Converter,
    arrangement: &Arrangement,
    f: &DocumentFormat,
    held: Vec<Vec<Value>>,
    width: f64,
    way: Way,
    out: &mut Vec<Value>,
) {
    let mut held = held.into_iter();
    let gap = f64::from(arrangement.gap.points().max(0.0));
    match way {
        Way::InTurn => out.extend(held.flatten()),
        Way::Word => {
            let width = (width.max(72.0) * 20.0).round() as i64;
            let page = Page { f, gap: (gap * 20.0).round() as i64 };
            word(&arrangement.frame, &mut held, width, &page, false, out);
        }
        Way::Writer => writer(converter, &arrangement.frame, &mut held, gap, false, out),
        Way::Latex => {
            let mut pending = String::new();
            latex(&arrangement.frame, &mut held, gap, false, &mut pending, out);
            flush(&mut pending, out);
        }
        Way::Grid => {
            let frames = grid(&arrangement.frame, &mut held);
            out.push(json!({"t": "Div", "c": [
                ["", ["gk-arranged"], [["style", format!("--gk-gap: {gap:.1}pt")]]],
                [frames],
            ]}));
        }
    }
}

/// The share of each part, out of a thousand: a part of the share nought
/// has as much as the smallest other part, or all alike where all are nought.
fn thousandths(frame: &Frame) -> Vec<i64> {
    let shares = frame.shares();
    let smallest = shares.iter().copied().filter(|s| *s > 0.0).fold(f32::INFINITY, f32::min);
    let given: Vec<f32> = shares
        .iter()
        .map(|s| {
            if *s > 0.0 {
                *s
            } else if smallest.is_finite() {
                smallest
            } else {
                1.0
            }
        })
        .collect();
    let whole: f32 = given.iter().sum();
    given.iter().map(|s| ((s / whole) * 1000.0).round() as i64).collect()
}

/// What a frame that holds something holds, where text runs from one of
/// its parts into the next: those are one frame here.
fn is_held(frame: &Frame) -> bool {
    frame.is_leaf() || frame.runs_across()
}

/// What the frames of a page of Word are set in: the look, and the gap between them in twips.
struct Page<'a> {
    f: &'a DocumentFormat,
    gap: i64,
}

/// Word: `width` is the room of the frame in twips; `in_table` says it
/// stands in a cell, where no section can begin.
fn word(
    frame: &Frame,
    held: &mut impl Iterator<Item = Vec<Value>>,
    width: i64,
    page: &Page,
    in_table: bool,
    out: &mut Vec<Value>,
) {
    let gap = page.gap;
    if is_held(frame) {
        let content = held.next().unwrap_or_default();
        if frame.runs_across() && !in_table {
            // A section of its own in columns, begun and ended on the page it is on.
            let columns = Some((frame.parts.len(), gap));
            out.push(raw("openxml", crate::export::reference::docx_section_mark_as(page.f, "continuous", columns)));
            out.extend(content);
            out.push(raw("openxml", crate::export::reference::docx_section_mark_as(page.f, "continuous", None)));
        } else {
            out.extend(content);
        }
        return;
    }
    if frame.split == Split::Down {
        for (i, part) in frame.parts.iter().enumerate() {
            if i > 0 {
                // The room between two parts, as a paragraph of its height;
                // two tables with nothing between them would be one in Word.
                out.push(raw(
                    "openxml",
                    format!(
                        "<w:p><w:pPr><w:spacing w:before=\"0\" w:after=\"0\" w:line=\"{}\" w:lineRule=\"exact\"/>\
                         <w:rPr><w:sz w:val=\"2\"/></w:rPr></w:pPr></w:p>",
                        gap.max(20)
                    ),
                ));
            }
            word(part, held, width, page, in_table, out);
        }
        return;
    }
    // Half the gap on each side of a cell: the parts stand the whole gap apart.
    let half = gap / 2;
    let widths: Vec<i64> = thousandths(frame).iter().map(|t| width * t / 1000).collect();
    let columns: String = widths.iter().map(|w| format!("<w:gridCol w:w=\"{w}\"/>")).collect();
    out.push(raw(
        "openxml",
        format!(
            "<w:tbl><w:tblPr><w:tblStyle w:val=\"Layout\"/><w:tblW w:w=\"{width}\" w:type=\"dxa\"/>\
             <w:tblLayout w:type=\"fixed\"/><w:tblCellMar><w:left w:w=\"{half}\" w:type=\"dxa\"/><w:right w:w=\"{half}\" w:type=\"dxa\"/></w:tblCellMar>\
             <w:tblLook w:firstRow=\"0\" w:lastRow=\"0\" w:firstColumn=\"0\" w:lastColumn=\"0\" w:noHBand=\"1\" w:noVBand=\"1\" w:val=\"0600\"/>\
             </w:tblPr><w:tblGrid>{columns}</w:tblGrid><w:tr>"
        ),
    ));
    for (part, w) in frame.parts.iter().zip(widths) {
        out.push(raw("openxml", format!("<w:tc><w:tcPr><w:tcW w:w=\"{w}\" w:type=\"dxa\"/></w:tcPr>")));
        word(part, held, (w - gap).max(1), page, true, out);
        // A cell ends with a paragraph, which is given no room.
        out.push(raw("openxml", format!("{END_OF_CELL}</w:tc>")));
    }
    out.push(raw("openxml", "</w:tr></w:tbl>"));
}

/// Writer: the styles of the columns and the cells are named by their
/// share and their gap, and made by `after::odt_content`; so is the style of
/// a section in columns, by their number and their gap. `in_table` says it
/// stands in a cell.
fn writer(
    converter: &Converter,
    frame: &Frame,
    held: &mut impl Iterator<Item = Vec<Value>>,
    gap: f64,
    in_table: bool,
    out: &mut Vec<Value>,
) {
    let x = &converter.extras;
    if is_held(frame) {
        let content = held.next().unwrap_or_default();
        if frame.runs_across() && !in_table {
            x.frames.set(x.frames.get() + 1);
            out.push(raw(
                "opendocument",
                format!(
                    "<text:section text:style-name=\"{FRAME_SECTION}{}x{}\" text:name=\"GkFrames{}\">",
                    frame.parts.len().min(10),
                    (gap * 100.0).round() as i64,
                    x.frames.get()
                ),
            ));
            out.extend(content);
            out.push(raw("opendocument", "</text:section>"));
        } else {
            out.extend(content);
        }
        return;
    }
    if frame.split == Split::Down {
        for part in &frame.parts {
            writer(converter, part, held, gap, in_table, out);
        }
        return;
    }
    x.frames.set(x.frames.get() + 1);
    let columns: String = thousandths(frame)
        .into_iter()
        .map(|t| format!("<table:table-column table:style-name=\"{FRAME_COLUMN}{}\"/>", t.max(1)))
        .collect();
    // The padding of a cell in hundredths of a point: half the gap on each side.
    let padding = (gap * 50.0).round() as i64;
    out.push(raw(
        "opendocument",
        format!(
            "<table:table table:name=\"GkFrames{}\" table:style-name=\"GkFrames\">{columns}<table:table-row>",
            x.frames.get()
        ),
    ));
    for part in &frame.parts {
        out.push(raw(
            "opendocument",
            format!("<table:table-cell table:style-name=\"{FRAME_CELL}{padding}\" office:value-type=\"string\">"),
        ));
        let at = out.len();
        writer(converter, part, held, gap, true, out);
        // A cell of Writer holds a paragraph at least.
        if out.len() == at {
            out.push(raw("opendocument", "<text:p text:style-name=\"GkAnchor\"/>"));
        }
        out.push(raw("opendocument", "</table:table-cell>"));
    }
    out.push(raw("opendocument", "</table:table-row></table:table>"));
}

/// The beginning of the name of the style of a column of frames in Writer,
/// its share in thousandths after it.
pub(crate) const FRAME_COLUMN: &str = "GkFrameColumn";
/// The beginning of the name of the style of a cell of frames in Writer,
/// its padding at each side in hundredths of a point after it.
pub(crate) const FRAME_CELL: &str = "GkFrameCell";
/// The beginning of the name of the style of a section of Writer in
/// columns: their number, `x`, and the gap in hundredths of a point.
pub(crate) const FRAME_SECTION: &str = "GkFrameColumns";

/// LaTeX. Pandoc parts the blocks it writes by empty lines, and an empty
/// line between two minipages would set them one under the other: what is
/// written around the frames is gathered in `pending` and written where
/// what a frame holds comes, so that where one minipage ends the next
/// begins in the same breath.
fn latex(
    frame: &Frame,
    held: &mut impl Iterator<Item = Vec<Value>>,
    gap: f64,
    within: bool,
    pending: &mut String,
    out: &mut Vec<Value>,
) {
    if frame.runs_across() {
        pending.push_str(&format!(
            "{{\\setlength{{\\columnsep}}{{{gap:.1}pt}}\\begin{{multicols}}{{{}}}",
            frame.parts.len().min(10)
        ));
        flush(pending, out);
        out.extend(held.next().unwrap_or_default());
        pending.push_str("\\end{multicols}}");
        return;
    }
    if frame.is_leaf() {
        let content = held.next().unwrap_or_default();
        if !content.is_empty() {
            flush(pending, out);
            out.extend(content);
        }
        return;
    }
    if frame.split == Split::Down {
        for (i, part) in frame.parts.iter().enumerate() {
            if i > 0 {
                pending.push_str(&format!("\\par\\vspace{{{gap:.1}pt}}"));
            }
            latex(part, held, gap, within, pending, out);
        }
        return;
    }
    let room = gap * (frame.parts.len().saturating_sub(1)) as f64;
    let shares = thousandths(frame);
    let width = |share: i64| format!("\\dimexpr(\\linewidth-{room:.1}pt)*{share}/1000\\relax");
    if !within {
        // The outermost split across runs on from page to page, in the
        // columns of `paracol` where LaTeX has it (`latex::settings`).
        let ratios: Vec<String> = shares.iter().map(|t| format!("{:.3}", *t as f64 / 1000.0)).collect();
        pending.push_str(&format!(
            "\\gkframes{{{}}}{{{}}}{{{gap:.1}pt}}{{{}}}",
            frame.parts.len(),
            ratios.join(","),
            width(shares[0])
        ));
        for (i, (part, share)) in frame.parts.iter().zip(shares.iter().copied()).enumerate() {
            if i > 0 {
                pending.push_str(&format!("\\gkframe{{{}}}", width(share)));
            }
            latex(part, held, gap, true, pending, out);
        }
        pending.push_str("\\gkframesend{}");
        return;
    }
    // Within a frame, minipages side by side, which keep their notes for
    // after them rather than setting them at their own foot, lettered.
    pending.push_str("\\par\\begin{savenotes}");
    for (i, (part, share)) in frame.parts.iter().zip(shares).enumerate() {
        pending.push_str(&format!(
            "{}\\begin{{minipage}}[t]{{{}}}",
            if i == 0 { "\\noindent" } else { "\\hfill" },
            width(share)
        ));
        latex(part, held, gap, true, pending, out);
        pending.push_str("\\end{minipage}%\n");
    }
    pending.push_str("\\end{savenotes}\\par");
}

fn flush(pending: &mut String, out: &mut Vec<Value>) {
    if !pending.is_empty() {
        out.push(raw("latex", std::mem::take(pending)));
    }
}

/// The web page: a Div of each split and of each frame, which the styles
/// of the page (`export::html_styles`) set as a grid.
fn grid(frame: &Frame, held: &mut impl Iterator<Item = Vec<Value>>) -> Value {
    if is_held(frame) {
        let content = held.next().unwrap_or_default();
        return if frame.runs_across() {
            json!({"t": "Div", "c": [
                ["", ["gk-frame", "gk-flows"], [["style", format!("--gk-columns: {}", frame.parts.len())]]],
                content,
            ]})
        } else {
            json!({"t": "Div", "c": [["", ["gk-frame"], []], content]})
        };
    }
    let parts: Vec<Value> = frame.parts.iter().map(|p| grid(p, held)).collect();
    match frame.split {
        Split::Across => {
            let tracks: Vec<String> =
                frame.shares().iter().map(|s| if *s > 0.0 { format!("{s}fr") } else { "auto".to_owned() }).collect();
            json!({"t": "Div", "c": [
                ["", ["gk-across"], [["style", format!("--gk-tracks: {}", tracks.join(" "))]]],
                parts,
            ]})
        }
        Split::Down => json!({"t": "Div", "c": [["", ["gk-down"], []], parts]}),
    }
}

/// The styles of a page of frames on the web.
pub(super) const GRID_STYLES: &str = ".gk-arranged { margin: 1em 0; clear: both; }\n\
     .gk-arranged .gk-across { display: grid; grid-template-columns: var(--gk-tracks); gap: var(--gk-gap); }\n\
     .gk-arranged .gk-down { display: flex; flex-direction: column; gap: var(--gk-gap); }\n\
     .gk-arranged .gk-frame { min-width: 0; }\n\
     .gk-arranged .gk-flows { column-count: var(--gk-columns, 2); column-gap: var(--gk-gap); }\n";

/// The styles of the columns and the cells of frames that the text of a
/// document of Writer names (`FRAME_COLUMN`, `FRAME_CELL`).
pub fn odt_frame_styles(text: &str) -> String {
    let mut named: Vec<(&str, i64)> = Vec::new();
    for prefix in [FRAME_COLUMN, FRAME_CELL] {
        let quoted = format!("table:style-name=\"{prefix}");
        for piece in text.split(&quoted).skip(1) {
            if let Some(n) = piece.split('"').next().and_then(|n| n.parse::<i64>().ok())
                && !named.contains(&(prefix, n))
            {
                named.push((prefix, n));
            }
        }
    }
    let mut s = String::new();
    if !named.is_empty() {
        s.push_str(
            "<style:style style:name=\"GkFrames\" style:family=\"table\"><style:table-properties style:rel-width=\"100%\" \
             table:align=\"margins\" style:may-break-between-rows=\"true\"/></style:style>",
        );
    }
    let quoted = format!("text:style-name=\"{FRAME_SECTION}");
    let mut sections: Vec<(usize, i64)> = Vec::new();
    for piece in text.split(&quoted).skip(1) {
        let said = piece.split('"').next().unwrap_or("");
        if let Some((n, gap)) = said.split_once('x')
            && let (Ok(n), Ok(gap)) = (n.parse::<usize>(), gap.parse::<i64>())
            && !sections.contains(&(n, gap))
        {
            sections.push((n, gap));
        }
    }
    for (n, gap) in sections {
        let gap = gap as f64 / 100.0;
        s.push_str(&format!(
            "<style:style style:name=\"{FRAME_SECTION}{n}x{}\" style:family=\"section\"><style:section-properties \
             text:dont-balance-text-columns=\"false\"><style:columns fo:column-count=\"{n}\" fo:column-gap=\"{gap}pt\"/>\
             </style:section-properties></style:style>",
            (gap * 100.0).round() as i64
        ));
    }
    for (prefix, n) in named {
        if prefix == FRAME_COLUMN {
            s.push_str(&format!(
                "<style:style style:name=\"{prefix}{n}\" style:family=\"table-column\">\
                 <style:table-column-properties style:rel-column-width=\"{n}*\"/></style:style>"
            ));
        } else {
            let side = n as f64 / 100.0;
            s.push_str(&format!(
                "<style:style style:name=\"{prefix}{n}\" style:family=\"table-cell\"><style:table-cell-properties \
                 style:vertical-align=\"top\" fo:padding-top=\"0pt\" fo:padding-bottom=\"0pt\" \
                 fo:padding-left=\"{side}pt\" fo:padding-right=\"{side}pt\" fo:border=\"none\"/></style:style>"
            ));
        }
    }
    s
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::formats::arrangement::Holds;

    #[test]
    fn a_part_of_the_share_nought_is_as_wide_as_the_smallest_other() {
        let next = || Frame::holding(Holds::Next);
        let f = Frame::shared(Split::Across, vec![(2.0, next()), (1.0, next())]);
        assert_eq!(thousandths(&f), vec![667, 333]);
        let f = Frame::shared(Split::Across, vec![(0.0, next()), (2.0, next()), (1.0, next())]);
        assert_eq!(thousandths(&f), vec![250, 500, 250]);
        let f = Frame::shared(Split::Across, vec![(0.0, next()), (0.0, next())]);
        assert_eq!(thousandths(&f), vec![500, 500]);
    }

    #[test]
    fn writer_is_given_a_style_for_each_column_and_cell_named() {
        let text = "<table:table-column table:style-name=\"GkFrameColumn667\"/>\
                    <table:table-column table:style-name=\"GkFrameColumn333\"/>\
                    <table:table-cell table:style-name=\"GkFrameCell700\"/><table:table-cell table:style-name=\"GkFrameCell700\"/>";
        let s = odt_frame_styles(text);
        assert!(s.contains("style:name=\"GkFrames\""), "{s}");
        assert!(s.contains("style:name=\"GkFrameColumn667\"") && s.contains("style:rel-column-width=\"667*\""), "{s}");
        assert_eq!(s.matches("style:name=\"GkFrameCell700\"").count(), 1, "{s}");
        assert!(s.contains("fo:padding-left=\"7pt\""), "{s}");
        assert!(odt_frame_styles("<text:p/>").is_empty());
    }
}
