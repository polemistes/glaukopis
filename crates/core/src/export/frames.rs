//! Text boxes in Word and Writer, hung on a letter of the text: numbers, annotations and notes in the margin, and what boxes
//! show on the pages.
//!
//! They are made as the writer makes one by hand, a text box of the drawing kind, with no line about it and nothing behind
//! it, since such a one comes through whole when Writer saves a file as Word and the other way. To Writer such a box is a
//! drawn shape whose style rests on *Frame*: what stands in one of any other loses the styles of the text. One in a margin stands with the line that its letter is in, beside
//! the text: at the left or the right by the text itself, and at the inner or the outer margin by the page, so that it
//! changes sides with that. A frame is two pieces of Word's or Writer's own markup around what stands in it, as a
//! field is (`fields.rs`).

use std::fmt::Write as _;

use super::form::{Border, Form, Side};
use super::package::xml;

/// The parts that Word measures drawings in, to a point.
const TO_A_POINT: f64 = 12_700.0;

/// Where a frame stands across the page.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Across {
    /// In a margin, so far from the text.
    Margin(Side, f64),
    /// So far from where the text begins at the left.
    #[allow(dead_code, reason = "what boxes show is hung so, which is not built yet")]
    From(f64),
}

/// A frame that hangs on a letter.
#[derive(Debug, Clone, PartialEq)]
pub struct Frame {
    pub across: Across,
    /// How far under the head of its line it begins; or, `on_page`, under the head of the page.
    pub down: f64,
    pub on_page: bool,
    pub width: f64,
    pub height: f64,
    /// It is as high as what stands in it needs.
    pub grows: bool,
    /// The text goes round it.
    pub around: bool,
    /// The text of the pages lies over it.
    pub behind: bool,
    pub ground: Option<String>,
    pub border: Option<Border>,
    /// Between its edges and what stands in it.
    pub inset: f64,
}

impl Frame {
    /// One in a margin with nothing about it.
    pub fn in_margin(side: Side, gap: f64, width: f64, height: f64) -> Frame {
        Frame {
            across: Across::Margin(side, gap),
            down: 0.0,
            on_page: false,
            width,
            height,
            grows: false,
            around: false,
            behind: false,
            ground: None,
            border: None,
            inset: 0.0,
        }
    }

    /// How its paragraphs stand, so that they are beside the text: `right` in the left margin.
    pub fn stands(&self) -> &'static str {
        match self.across {
            Across::Margin(Side::Left, _) => "right",
            // In a margin that changes sides they stand in the middle, which is as near to the text at either.
            Across::Margin(Side::Inner | Side::Outer, _) => "center",
            _ => "left",
        }
    }

    /// The runs of Word that open and close it, by its number in the document.
    pub fn word(&self, nth: u32, f: &Form) -> [String; 2] {
        let length = |points: f64| (points * TO_A_POINT).round() as i64;
        let mut wide = self.width;
        let offset = |of: &str, points: f64| {
            format!(
                "<wp:positionH relativeFrom=\"{of}\"><wp:posOffset>{}</wp:posOffset></wp:positionH>",
                length(points)
            )
        };
        let across = match self.across {
            Across::From(at) if self.on_page => offset("page", at),
            Across::From(at) => offset("column", at),
            Across::Margin(Side::Left, gap) => offset("column", -gap - self.width),
            Across::Margin(Side::Right, gap) => offset("column", f.page.column_width() + gap),
            // Word follows the side of the page from its edge alone: so the frame is as much wider that its middle is where
            // it should be, and lies under the text where it reaches in over that.
            Across::Margin(side, gap) => {
                let (margin, align) =
                    if side == Side::Inner { (f.page.inner, "inside") } else { (f.page.outer, "outside") };
                wide = (2.0 * (margin - gap - self.width / 2.0)).max(self.width);
                format!("<wp:positionH relativeFrom=\"page\"><wp:align>{align}</wp:align></wp:positionH>")
            }
        };
        let behind = self.behind || wide > self.width;
        let from = if self.on_page { "page" } else { "line" };
        let wrap = if self.around { "<wp:wrapSquare wrapText=\"bothSides\"/>" } else { "<wp:wrapNone/>" };
        let ground = match &self.ground {
            Some(ground) => format!("<a:solidFill><a:srgbClr val=\"{}\"/></a:solidFill>", digits(ground)),
            None => "<a:noFill/>".to_owned(),
        };
        let line = match &self.border {
            Some(border) => format!(
                "<a:ln w=\"{}\"><a:solidFill><a:srgbClr val=\"{}\"/></a:solidFill></a:ln>",
                length(border.width),
                digits(&border.colour)
            ),
            None => "<a:ln><a:noFill/></a:ln>".to_owned(),
        };
        let (cx, cy, down) = (length(wide.max(1.0)), length(self.height.max(1.0)), length(self.down));
        let id = 5_000 + nth;
        let beside = if self.around { length(9.0) } else { 0 };
        let open = format!(
            "<w:r><mc:AlternateContent xmlns:mc=\"http://schemas.openxmlformats.org/markup-compatibility/2006\" \
             xmlns:wps=\"http://schemas.microsoft.com/office/word/2010/wordprocessingShape\" \
             xmlns:wp=\"http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing\" \
             xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\"><mc:Choice Requires=\"wps\"><w:drawing>\
             <wp:anchor distT=\"0\" distB=\"0\" distL=\"{beside}\" distR=\"{beside}\" simplePos=\"0\" relativeHeight=\"{id}\" \
             behindDoc=\"{}\" locked=\"0\" layoutInCell=\"1\" allowOverlap=\"1\"><wp:simplePos x=\"0\" y=\"0\"/>{across}\
             <wp:positionV relativeFrom=\"{from}\"><wp:posOffset>{down}</wp:posOffset></wp:positionV>\
             <wp:extent cx=\"{cx}\" cy=\"{cy}\"/><wp:effectExtent l=\"0\" t=\"0\" r=\"0\" b=\"0\"/>{wrap}\
             <wp:docPr id=\"{id}\" name=\"Text box {nth}\"/><wp:cNvGraphicFramePr/><a:graphic>\
             <a:graphicData uri=\"http://schemas.microsoft.com/office/word/2010/wordprocessingShape\"><wps:wsp>\
             <wps:cNvSpPr txBox=\"1\"/><wps:spPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"{cx}\" cy=\"{cy}\"/></a:xfrm>\
             <a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom>{ground}{line}</wps:spPr><wps:txbx><w:txbxContent>",
            u8::from(behind),
        );
        // What stands in one that is wider than it should be stands in the middle of it, as wide as it should be.
        let inset = length(self.inset);
        let sides = length(self.inset + (wide - self.width) / 2.0);
        let fit = if self.grows { "<a:spAutoFit/>" } else { "<a:noAutofit/>" };
        let close = format!(
            "</w:txbxContent></wps:txbx><wps:bodyPr wrap=\"square\" lIns=\"{sides}\" tIns=\"{inset}\" rIns=\"{sides}\" \
             bIns=\"{inset}\" anchor=\"t\">{fit}</wps:bodyPr></wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing>\
             </mc:Choice></mc:AlternateContent></w:r>"
        );
        [open, close]
    }

    /// The same for Writer. What its style says is written with it, and made a style when the file is set right
    /// ([`with_styles`]), since what is written in the text has no place for one.
    pub fn writer(&self, nth: u32, f: &Form) -> [String; 2] {
        let (rel, pos, x) = match self.across {
            Across::From(at) if self.on_page => ("page", "from-left", at),
            Across::From(at) => ("paragraph", "from-left", at),
            Across::Margin(Side::Left, gap) => ("paragraph", "from-left", -gap - self.width),
            Across::Margin(Side::Right, gap) => ("paragraph", "from-left", f.page.column_width() + gap),
            Across::Margin(Side::Outer, gap) => ("page-end-margin", "from-inside", gap),
            Across::Margin(Side::Inner, gap) => ("page-start-margin", "from-inside", f.page.inner - gap - self.width),
        };
        // Each side by itself: what is said of them all at once is not heard here, and the style that it rests on has some.
        let around = if self.around { 9.0 } else { 0.0 };
        let mut style = String::new();
        for (side, margin) in [("top", 0.0), ("bottom", 0.0), ("left", around), ("right", around)] {
            let _ = write!(style, "fo:padding-{side}=\"{:.2}pt\" fo:margin-{side}=\"{margin:.2}pt\" ", self.inset);
        }
        let _ = write!(
            style,
            "draw:textarea-vertical-align=\"top\" fo:wrap-option=\"wrap\" draw:auto-grow-width=\"false\" \
             draw:auto-grow-height=\"{}\" fo:min-height=\"{:.2}pt\" style:horizontal-pos=\"{pos}\" \
             style:horizontal-rel=\"{rel}\" style:vertical-pos=\"from-top\" style:vertical-rel=\"{}\" \
             style:flow-with-text=\"false\" ",
            self.grows,
            self.height.max(1.0),
            if self.on_page { "page" } else { "line" },
        );
        match &self.ground {
            Some(ground) => _ = write!(style, "draw:fill=\"solid\" draw:fill-color=\"{ground}\" "),
            None => style.push_str("draw:fill=\"none\" "),
        }
        match &self.border {
            Some(border) => {
                let _ = write!(
                    style,
                    "draw:stroke=\"solid\" svg:stroke-width=\"{:.2}pt\" svg:stroke-color=\"{}\" ",
                    border.width, border.colour
                );
            }
            None => style.push_str("draw:stroke=\"none\" "),
        }
        style.push_str(match (self.around, self.behind) {
            (true, _) => "style:wrap=\"parallel\" style:number-wrapped-paragraphs=\"no-limit\"",
            (_, true) => "style:wrap=\"run-through\" style:run-through=\"background\"",
            _ => "style:wrap=\"run-through\" style:run-through=\"foreground\"",
        });
        let open = format!(
            "<draw:custom-shape draw:style-name=\"{}\" draw:name=\"gk-box-{nth}\" text:anchor-type=\"char\" \
             svg:x=\"{x:.2}pt\" svg:y=\"{:.2}pt\" svg:width=\"{:.2}pt\" svg:height=\"{:.2}pt\" draw:z-index=\"{nth}\">",
            xml(&format!("{STYLED}{style}")),
            self.down,
            self.width.max(1.0),
            self.height.max(1.0),
        );
        let shape = "<draw:enhanced-geometry svg:viewBox=\"0 0 21600 21600\" draw:type=\"rectangle\" \
                     draw:enhanced-path=\"M 0 0 L 21600 0 21600 21600 0 21600 0 0 Z N\"/></draw:custom-shape>";
        [open, shape.to_owned()]
    }
}

/// `ff0000`, of `#ff0000`.
fn digits(colour: &str) -> String {
    colour.trim_start_matches('#').to_ascii_uppercase()
}

/// How the name of a style begins that is what the style says.
const STYLED: &str = "gk-says ";

/// Makes what is said in the place of the names of the styles of frames the styles that these have, each once: the text with
/// their names, and the styles.
pub fn with_styles(text: &str) -> (String, String) {
    let (mut out, mut made) = (String::with_capacity(text.len()), String::new());
    let mut known: Vec<&str> = Vec::new();
    let mut rest = text;
    while let Some(at) = rest.find(STYLED) {
        let said = &rest[at + STYLED.len()..];
        let ends = said.find("\" draw:name=").unwrap_or(said.len());
        let (said, after) = said.split_at(ends);
        let nth = known.iter().position(|other| *other == said).unwrap_or_else(|| {
            known.push(said);
            // As it was before it was the value of an attribute.
            let says = said.replace("&quot;", "\"").replace("&amp;", "&");
            let _ = write!(
                made,
                "<style:style style:name=\"GkBox{}\" style:family=\"graphic\" style:parent-style-name=\"Frame\"><style:graphic-properties {says}/></style:style>",
                known.len()
            );
            known.len() - 1
        });
        out.push_str(&rest[..at]);
        let _ = write!(out, "GkBox{}", nth + 1);
        rest = after;
    }
    out.push_str(rest);
    // How the paragraphs of those in a margin stand.
    for (name, align) in [("left", "start"), ("right", "end"), ("center", "center")] {
        let _ = write!(
            made,
            "<style:style style:name=\"GkBox_{name}\" style:family=\"paragraph\" style:parent-style-name=\"Standard\">\
             <style:paragraph-properties fo:text-align=\"{align}\" fo:margin-top=\"0pt\" fo:margin-bottom=\"0pt\"/></style:style>"
        );
    }
    (out, if known.is_empty() { String::new() } else { made })
}

/// About how wide some words are in letters of a size.
pub fn about(words: &str, size: f64) -> f64 {
    let wide: f64 = words.chars().map(|c| if c.is_numeric() || c.is_lowercase() { 0.52 } else { 0.68 }).sum();
    (wide * size).max(size)
}
