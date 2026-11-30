//! Reference documents for DOCX and ODT.
//!
//! Pandoc takes the look of a word-processor document from a document given
//! to it as a pattern. Here that pattern is made from a format: Pandoc's own
//! pattern is taken, its styles replaced, its page set up.

use std::fmt::Write as _;
use std::io::{Cursor, Read, Write};

use crate::document::pandoc::HandStyles;
use crate::error::{Error, Result};
use crate::formats::kinds::{self, Family, OwnKind, Resolved};
use crate::formats::typst::Particulars;
use crate::formats::{
    Align, CaptionPosition, Case, DocumentFormat, HeadingLevel, Item, Length, Margin, NoteKind, NumberStyle, Rules,
    Sides, fallbacks,
};
use crate::tr;

pub(crate) fn xml(text: &str) -> String {
    text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

fn zip_error(e: zip::result::ZipError) -> Error {
    Error::invalid(tr!("core-export-pattern-unreadable", error = e.to_string()))
}

/// Reads a zip, lets `change` alter, add or drop files, and writes it again.
pub(crate) fn rewrite(
    source: &[u8],
    mut change: impl FnMut(&mut Vec<(String, Vec<u8>)>) -> Result<()>,
) -> Result<Vec<u8>> {
    let mut archive = zip::ZipArchive::new(Cursor::new(source)).map_err(zip_error)?;
    let mut files: Vec<(String, Vec<u8>)> = Vec::with_capacity(archive.len());
    for i in 0..archive.len() {
        let mut file = archive.by_index(i).map_err(zip_error)?;
        if file.is_dir() {
            continue;
        }
        let mut bytes = Vec::with_capacity(file.size() as usize);
        file.read_to_end(&mut bytes).map_err(|e| Error::io(tr!("core-export-pattern-reading"), e))?;
        files.push((file.name().to_owned(), bytes));
    }
    change(&mut files)?;

    let mut out = zip::ZipWriter::new(Cursor::new(Vec::new()));
    // `mimetype` must come first in an ODT, and must not be compressed.
    files.sort_by_key(|(name, _)| name != "mimetype");
    for (name, bytes) in &files {
        let method = if name == "mimetype" { zip::CompressionMethod::Stored } else { zip::CompressionMethod::Deflated };
        let options = zip::write::SimpleFileOptions::default().compression_method(method);
        out.start_file(name.as_str(), options).map_err(zip_error)?;
        out.write_all(bytes).map_err(|e| Error::io(tr!("core-export-pattern-writing"), e))?;
    }
    Ok(out.finish().map_err(zip_error)?.into_inner())
}

pub(crate) fn put(files: &mut Vec<(String, Vec<u8>)>, name: &str, content: String) {
    match files.iter_mut().find(|(n, _)| n == name) {
        Some(f) => f.1 = content.into_bytes(),
        None => files.push((name.to_owned(), content.into_bytes())),
    }
}

pub(crate) fn text_of(files: &[(String, Vec<u8>)], name: &str) -> Result<String> {
    files
        .iter()
        .find(|(n, _)| n == name)
        .map(|(_, b)| String::from_utf8_lossy(b).into_owned())
        .ok_or_else(|| Error::invalid(tr!("core-export-pattern-lacks", name = name)))
}

/// The font to name in a document: the one asked for. Word processors find
/// their own substitutes; where the document is opened, the font may be there.
fn family(format: &DocumentFormat) -> String {
    format.font.family.trim().to_owned()
}

// =========================================================================
// DOCX
// =========================================================================

fn half_points(size: f32) -> i32 {
    (size * 2.0).round() as i32
}

/// Line spacing as Word counts: 240 to the line.
fn line(spacing: f32) -> i32 {
    (spacing * 240.0).round() as i32
}

fn jc(a: Align) -> &'static str {
    match a {
        Align::Left => "left",
        Align::Center => "center",
        Align::Right => "right",
        Align::Justified => "both",
    }
}

/// The letters of equal width that code is set in, in Word.
const MONO_WORD: &str = "Courier New";

/// What is said of the letters of a style; nothing, where nothing is said.
#[derive(Default)]
struct Run {
    size: Option<f32>,
    bold: Option<bool>,
    italic: Option<bool>,
    case: Case,
    underline: Option<bool>,
    /// A font of its own: that of code, or another than the text's.
    font: Option<String>,
    /// Six digits, where it is another than the text's.
    colour: Option<String>,
}

impl Run {
    /// The run of a kind, from its look. Of a kind of paragraph everything
    /// is said (`whole`); of a kind of words only what it adds to the words
    /// around it.
    fn of(look: &Resolved, whole: bool, f: &DocumentFormat) -> Self {
        let said = |v: bool| if whole { Some(v) } else { v.then_some(true) };
        Run {
            size: (look.size > 0.0).then_some(look.size),
            bold: said(look.bold),
            italic: said(look.italic),
            case: look.case,
            underline: look.underline.then_some(true),
            ..Run::letters(look, f)
        }
    }

    /// The font and the colour of a look, where they are not the text's.
    fn letters(look: &Resolved, f: &DocumentFormat) -> Self {
        Run {
            font: if look.monospace { Some(MONO_WORD.to_owned()) } else { look.own_font(f).map(xml) },
            colour: look.own_colour(f).map(str::to_owned),
            ..Default::default()
        }
    }

    fn xml(&self) -> String {
        let s = self.inner();
        if s.is_empty() { s } else { format!("<w:rPr>{s}</w:rPr>") }
    }

    /// The properties alone, for a character style.
    fn inner(&self) -> String {
        let mut s = String::new();
        if let Some(font) = &self.font {
            let _ = write!(s, "<w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:cs=\"{font}\"/>");
        }
        if let Some(b) = self.bold {
            let v = if b { "" } else { " w:val=\"0\"" };
            let _ = write!(s, "<w:b{v}/><w:bCs{v}/>");
        }
        if let Some(i) = self.italic {
            let v = if i { "" } else { " w:val=\"0\"" };
            let _ = write!(s, "<w:i{v}/><w:iCs{v}/>");
        }
        match self.case {
            Case::Upper => s.push_str("<w:caps/>"),
            Case::Smallcaps => s.push_str("<w:smallCaps/>"),
            Case::None => {}
        }
        if let Some(u) = self.underline {
            let _ = write!(s, "<w:u w:val=\"{}\"/>", if u { "single" } else { "none" });
        }
        if let Some(colour) = &self.colour {
            let _ = write!(s, "<w:color w:val=\"{colour}\"/>");
        }
        if let Some(size) = self.size {
            let _ = write!(s, "<w:sz w:val=\"{0}\"/><w:szCs w:val=\"{0}\"/>", half_points(size));
        }
        s
    }
}

/// The id of a style in Word, from its name: its letters and digits, as
/// Word makes them ("Scene Heading" is `SceneHeading`).
fn style_id(name: &str) -> String {
    name.chars().filter(|c| c.is_alphanumeric()).collect()
}

#[derive(Default)]
struct Para {
    before: i32,
    after: i32,
    line: Option<i32>,
    align: Option<Align>,
    left: i32,
    right: i32,
    first: i32,
    hanging: i32,
    keep_next: bool,
    outline: Option<usize>,
    page_break_before: bool,
}

impl Para {
    fn xml(&self) -> String {
        let mut s = String::new();
        if self.keep_next {
            s.push_str("<w:keepNext/><w:keepLines/>");
        }
        if self.page_break_before {
            s.push_str("<w:pageBreakBefore/>");
        }
        let _ = write!(s, "<w:spacing w:before=\"{}\" w:after=\"{}\"", self.before, self.after);
        if let Some(l) = self.line {
            let _ = write!(s, " w:line=\"{l}\" w:lineRule=\"auto\"");
        }
        s.push_str("/>");
        let _ = write!(s, "<w:ind w:left=\"{}\" w:right=\"{}\"", self.left, self.right);
        if self.hanging > 0 {
            let _ = write!(s, " w:hanging=\"{}\"", self.hanging);
        } else {
            let _ = write!(s, " w:firstLine=\"{}\"", self.first);
        }
        s.push_str("/>");
        if let Some(a) = self.align {
            let _ = write!(s, "<w:jc w:val=\"{}\"/>", jc(a));
        }
        if let Some(o) = self.outline {
            let _ = write!(s, "<w:outlineLvl w:val=\"{o}\"/>");
        }
        format!("<w:pPr>{s}</w:pPr>")
    }
}

fn paragraph_style(
    id: &str,
    name: &str,
    based_on: Option<&str>,
    next: Option<&str>,
    link: Option<&str>,
    p: &Para,
    r: &Run,
) -> String {
    let custom = !matches!(
        id,
        "Normal"
            | "BodyText"
            | "Title"
            | "Subtitle"
            | "Date"
            | "Bibliography"
            | "BlockText"
            | "FootnoteText"
            | "Caption"
    ) && !id.starts_with("Heading");
    let mut s = format!(
        "<w:style w:type=\"paragraph\"{}{} w:styleId=\"{id}\"><w:name w:val=\"{name}\"/>",
        if id == "Normal" { " w:default=\"1\"" } else { "" },
        if custom { " w:customStyle=\"1\"" } else { "" },
    );
    if let Some(b) = based_on {
        let _ = write!(s, "<w:basedOn w:val=\"{b}\"/>");
    }
    if let Some(n) = next {
        let _ = write!(s, "<w:next w:val=\"{n}\"/>");
    }
    if let Some(l) = link {
        let _ = write!(s, "<w:link w:val=\"{l}\"/>");
    }
    s.push_str("<w:qFormat/>");
    s.push_str(&p.xml());
    s.push_str(&r.xml());
    s.push_str("</w:style>");
    s
}

fn character_style(id: &str, name: &str, link: Option<&str>, inner: &str) -> String {
    let default = if id == "DefaultParagraphFont" { " w:default=\"1\"" } else { "" };
    let custom = if matches!(id, "DefaultParagraphFont" | "Hyperlink" | "FootnoteReference") {
        ""
    } else {
        " w:customStyle=\"1\""
    };
    let link = link.map(|l| format!("<w:link w:val=\"{l}\"/>")).unwrap_or_default();
    let based = if id == "DefaultParagraphFont" { "" } else { "<w:basedOn w:val=\"DefaultParagraphFont\"/>" };
    let props = if inner.is_empty() { String::new() } else { format!("<w:rPr>{inner}</w:rPr>") };
    format!(
        "<w:style w:type=\"character\"{default}{custom} w:styleId=\"{id}\"><w:name w:val=\"{name}\"/>{based}{link}{props}</w:style>"
    )
}

fn word_language(tag: Option<&str>) -> String {
    let tag = tag.unwrap_or("en-US").trim();
    match tag.to_ascii_lowercase().as_str() {
        "en" => "en-US".into(),
        "nb" | "no" => "nb-NO".into(),
        "nn" => "nn-NO".into(),
        "de" => "de-DE".into(),
        "fr" => "fr-FR".into(),
        "es" => "es-ES".into(),
        "it" => "it-IT".into(),
        "el" => "el-GR".into(),
        "sv" => "sv-SE".into(),
        "da" => "da-DK".into(),
        "nl" => "nl-NL".into(),
        _ => tag.to_owned(),
    }
}

fn heading_styles(f: &DocumentFormat, body_line: i32) -> String {
    let mut out = String::new();
    for level in 1..=9usize {
        let h: HeadingLevel = f.heading(level);
        let look = crate::formats::looks::heading(f, level);
        let p = Para {
            before: look.space_before.twips(),
            after: look.space_after.twips(),
            // Where the level says nothing of it, single, or a little more where the text is set wide, as Word's own headings are.
            line: Some(match h.look.line_spacing {
                Some(spacing) => line(spacing),
                None => line(1.0).max(body_line.min(line(1.15))),
            }),
            align: Some(look.align),
            left: if h.indent { f.text.indent.twips() } else { 0 },
            keep_next: true,
            outline: Some(level - 1),
            ..Default::default()
        };
        let r = Run {
            size: Some(look.size),
            bold: Some(look.bold),
            italic: Some(look.italic),
            case: look.case,
            underline: look.underline.then_some(true),
            ..Run::letters(&look, f)
        };
        out.push_str(&paragraph_style(
            &format!("Heading{level}"),
            &format!("heading {level}"),
            Some("Normal"),
            Some("FirstParagraph"),
            Some(&format!("Heading{level}Char")),
            &p,
            &r,
        ));
        out.push_str(&character_style(
            &format!("Heading{level}Char"),
            &format!("Heading {level} Char"),
            Some(&format!("Heading{level}")),
            &r.inner(),
        ));
    }
    out
}

pub fn docx_styles(f: &DocumentFormat, language: Option<&str>, own: &[OwnKind]) -> String {
    let font = xml(&family(f));
    let body_line = line(f.text.line_spacing);
    let (first_line, between) = (f.text.indent.twips(), f.text.space_between.twips());
    let quote_line = if f.quote.line_spacing > 0.0 { line(f.quote.line_spacing) } else { body_line };
    let bib_line = f.bibliography.look.line_spacing.map(line).unwrap_or(body_line);
    let bibliography = crate::formats::looks::bibliography(f);
    let notes = crate::formats::looks::notes(f);
    let none = Run::default;
    let title = crate::formats::looks::title(f);
    let subtitle = crate::formats::looks::subtitle(f);
    let title_align = Some(title.align);
    let title_run = || Run {
        size: Some(title.size),
        bold: Some(title.bold),
        italic: Some(title.italic),
        case: title.case,
        underline: title.underline.then_some(true),
        ..Run::letters(&title, f)
    };

    let mut s = String::new();
    s.push_str("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
    s.push_str("<w:styles xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\">");
    let _ = write!(
        s,
        "<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:eastAsia=\"{font}\" w:cs=\"{font}\"/>\
         {colour}<w:sz w:val=\"{size}\"/><w:szCs w:val=\"{size}\"/><w:lang w:val=\"{lang}\" w:eastAsia=\"zh-CN\" w:bidi=\"ar-SA\"/></w:rPr></w:rPrDefault>\
         <w:pPrDefault><w:pPr><w:spacing w:before=\"0\" w:after=\"0\" w:line=\"{body_line}\" w:lineRule=\"auto\"/></w:pPr></w:pPrDefault></w:docDefaults>",
        size = half_points(f.font.size),
        colour = f.font.colour.as_deref().map(|c| format!("<w:color w:val=\"{}\"/>", &c[1..])).unwrap_or_default(),
        lang = xml(&word_language(language)),
    );
    s.push_str("<w:latentStyles w:defLockedState=\"0\" w:defUIPriority=\"0\" w:defSemiHidden=\"0\" w:defUnhideWhenUsed=\"0\" w:defQFormat=\"0\" w:count=\"276\"/>");

    let body = Para { line: Some(body_line), align: Some(f.text.align), ..Default::default() };
    s.push_str(&paragraph_style("Normal", "Normal", None, None, None, &body, &none()));
    s.push_str(&paragraph_style(
        "BodyText",
        "Body Text",
        Some("Normal"),
        None,
        Some("BodyTextChar"),
        &Para {
            first: first_line,
            after: between,
            ..Para { line: Some(body_line), align: Some(f.text.align), ..Default::default() }
        },
        &none(),
    ));
    s.push_str(&paragraph_style(
        "FirstParagraph",
        "First Paragraph",
        Some("BodyText"),
        Some("BodyText"),
        None,
        &Para {
            first: if f.text.indent_first { first_line } else { 0 },
            after: between,
            line: Some(body_line),
            align: Some(f.text.align),
            ..Default::default()
        },
        &none(),
    ));
    s.push_str(&paragraph_style(
        "Compact",
        "Compact",
        Some("BodyText"),
        None,
        None,
        &Para { line: Some(body_line), align: Some(f.text.align), ..Default::default() },
        &none(),
    ));

    // The title block.
    let title_page = f.title.placement == crate::formats::TitlePlacement::OwnPage;
    s.push_str(&paragraph_style(
        "Title",
        "Title",
        Some("Normal"),
        Some("BodyText"),
        Some("TitleChar"),
        &Para {
            before: if title_page { 2400 } else { 0 },
            after: 240,
            line: Some(line(1.1)),
            align: title_align,
            keep_next: true,
            ..Default::default()
        },
        &title_run(),
    ));
    s.push_str(&character_style("TitleChar", "Title Char", Some("Title"), &title_run().inner()));
    s.push_str(&paragraph_style(
        "Subtitle",
        "Subtitle",
        Some("Title"),
        Some("BodyText"),
        Some("SubtitleChar"),
        &Para { after: 240, line: Some(line(1.1)), align: title_align, keep_next: true, ..Default::default() },
        &Run {
            size: Some(subtitle.size),
            bold: Some(false),
            italic: Some(false),
            case: Case::None,
            ..Run::letters(&subtitle, f)
        },
    ));
    s.push_str(&character_style("SubtitleChar", "Subtitle Char", Some("Subtitle"), ""));
    for (id, name) in [("Author", "Author"), ("Role", "Role"), ("Date", "Date")] {
        s.push_str(&paragraph_style(
            id,
            name,
            Some("Normal"),
            Some("BodyText"),
            None,
            &Para {
                before: 120,
                after: 120,
                line: Some(line(f.text.line_spacing.min(1.5))),
                align: title_align,
                keep_next: true,
                ..Default::default()
            },
            &none(),
        ));
    }
    // The lines under the authors, a little smaller, as the preview sets them.
    s.push_str(&paragraph_style(
        "Affiliation",
        "Affiliation",
        Some("Normal"),
        Some("BodyText"),
        None,
        &Para {
            after: 60,
            line: Some(line(f.text.line_spacing.min(1.5))),
            align: title_align,
            keep_next: true,
            ..Default::default()
        },
        &Run { size: Some((f.font.size - 1.0).max(8.0)), ..Default::default() },
    ));
    s.push_str(&paragraph_style(
        "AbstractTitle",
        "Abstract Title",
        Some("Normal"),
        Some("Abstract"),
        None,
        &Para {
            before: 480,
            after: 120,
            line: Some(body_line),
            align: title_align,
            keep_next: true,
            ..Default::default()
        },
        &Run { size: None, bold: Some(true), italic: None, case: Case::None, ..Default::default() },
    ));
    s.push_str(&paragraph_style(
        "Abstract",
        "Abstract",
        Some("Normal"),
        Some("BodyText"),
        None,
        &Para { after: 240, line: Some(body_line), align: Some(f.text.align), ..Default::default() },
        &none(),
    ));

    // Figures and tables: the picture, where it stands; what is said of
    // them, as the format says, and at the side of what stands at a side.
    let picture_above = f.figures.caption_position == CaptionPosition::Above;
    for (id, name, to) in [
        ("Figure", "Figure", Align::Center),
        ("FigureLeft", "Figure Left", Align::Left),
        ("FigureRight", "Figure Right", Align::Right),
    ] {
        s.push_str(&paragraph_style(
            id,
            name,
            Some("Normal"),
            Some("BodyText"),
            None,
            &Para {
                before: if picture_above { 60 } else { 240 + between },
                after: if picture_above { 240 + between } else { 60 },
                line: Some(line(1.0)),
                align: Some(to),
                keep_next: !picture_above,
                ..Default::default()
            },
            &none(),
        ));
    }
    for (kind, c) in [("Figure", f.figures.captioned()), ("Table", f.tables.captioned())] {
        let look = crate::formats::looks::caption(f, kind == "Table");
        let caption_line = c.caption.line_spacing.map(line).unwrap_or(body_line);
        let above = c.caption_position == CaptionPosition::Above;
        for (side, to) in [("", look.align), (" Left", Align::Left), (" Right", Align::Right)] {
            let name = format!("{kind} Caption{side}");
            s.push_str(&paragraph_style(
                &name.replace(' ', ""),
                &name,
                Some("Normal"),
                Some("BodyText"),
                None,
                &Para {
                    before: if above { 240 + between } else { 60 },
                    after: if above { 60 } else { 240 + between },
                    line: Some(caption_line),
                    align: Some(to),
                    keep_next: above,
                    ..Default::default()
                },
                // Its slant, weight and letters are set on what is said, and not on the label.
                &Run { size: c.caption.size, bold: None, italic: None, case: Case::None, ..Run::letters(&look, f) },
            ));
        }
    }
    // What stands in a table.
    let tables = &f.tables;
    s.push_str(&paragraph_style(
        "TableText",
        "Table Text",
        Some("Normal"),
        None,
        None,
        &Para {
            before: 20,
            after: 20,
            line: Some(if tables.line_spacing > 0.0 { line(tables.line_spacing) } else { body_line }),
            align: Some(Align::Left),
            ..Default::default()
        },
        &Run {
            size: (tables.size > 0.0).then_some(tables.size),
            bold: None,
            italic: None,
            case: Case::None,
            ..Default::default()
        },
    ));

    s.push_str(&paragraph_style(
        "Bibliography",
        "Bibliography",
        Some("Normal"),
        None,
        None,
        &Para {
            left: f.bibliography.hanging_indent.twips(),
            hanging: f.bibliography.hanging_indent.twips(),
            after: f.bibliography.entry_spacing.twips(),
            line: Some(bib_line),
            align: Some(Align::Left),
            ..Default::default()
        },
        &Run {
            size: f.bibliography.look.size,
            bold: bibliography.bold.then_some(true),
            italic: bibliography.italic.then_some(true),
            case: bibliography.case,
            ..Run::letters(&bibliography, f)
        },
    ));

    s.push_str(&heading_styles(f, body_line));

    s.push_str(&paragraph_style(
        "BlockText",
        "Block Text",
        Some("Normal"),
        Some("BodyText"),
        None,
        &Para {
            before: 120 + between,
            after: 120 + between,
            left: f.quote.indent_left.twips(),
            right: f.quote.indent_right.twips(),
            line: Some(quote_line),
            align: Some(f.text.align),
            ..Default::default()
        },
        &Run {
            size: (f.quote.size > 0.0).then_some(f.quote.size),
            bold: None,
            italic: f.quote.italic.then_some(true),
            case: Case::None,
            ..Default::default()
        },
    ));
    let note = Para { line: Some(line(notes.line_spacing)), align: Some(notes.align), ..Default::default() };
    let note_run = || Run {
        size: Some(notes.size),
        bold: notes.bold.then_some(true),
        italic: notes.italic.then_some(true),
        case: notes.case,
        ..Run::letters(&notes, f)
    };
    s.push_str(&paragraph_style("FootnoteText", "footnote text", Some("Normal"), None, None, &note, &note_run()));
    s.push_str(&paragraph_style(
        "FootnoteBlockText",
        "Footnote Block Text",
        Some("FootnoteText"),
        Some("FootnoteText"),
        None,
        &Para { left: f.quote.indent_left.twips(), line: Some(line(notes.line_spacing)), ..Default::default() },
        &note_run(),
    ));
    // Notes gathered at the end (see resources/pandoc/notes.lua).
    s.push_str(&paragraph_style(
        "Endnotes",
        "Endnotes",
        Some("Normal"),
        None,
        None,
        &Para {
            left: 360,
            hanging: 360,
            after: 60,
            line: Some(line(notes.line_spacing)),
            align: Some(Align::Left),
            ..Default::default()
        },
        &note_run(),
    ));

    for (id, name) in [
        ("DefinitionTerm", "Definition Term"),
        ("Definition", "Definition"),
        ("Caption", "caption"),
        ("ImageCaption", "Image Caption"),
        ("CaptionedFigure", "Captioned Figure"),
        ("TOCHeading", "TOC Heading"),
    ] {
        let run = match id {
            "DefinitionTerm" | "TOCHeading" => {
                Run { size: None, bold: Some(true), italic: None, case: Case::None, ..Default::default() }
            }
            "Caption" | "ImageCaption" => {
                Run { size: None, bold: None, italic: Some(true), case: Case::None, ..Default::default() }
            }
            _ => none(),
        };
        s.push_str(&paragraph_style(
            id,
            name,
            Some("Normal"),
            None,
            None,
            &Para {
                before: 60,
                after: 60,
                line: Some(line(f.text.line_spacing.min(1.5))),
                keep_next: id == "TOCHeading",
                ..Default::default()
            },
            &run,
        ));
    }

    s.push_str(&character_style("DefaultParagraphFont", "Default Paragraph Font", None, ""));
    s.push_str(&character_style("BodyTextChar", "Body Text Char", Some("BodyText"), ""));
    s.push_str(&character_style(
        "VerbatimChar",
        "Verbatim Char",
        None,
        "<w:rFonts w:ascii=\"Courier New\" w:hAnsi=\"Courier New\" w:cs=\"Courier New\"/>",
    ));
    s.push_str(&character_style("SectionNumber", "Section Number", None, ""));
    s.push_str(&character_style(
        "FootnoteReference",
        "footnote reference",
        None,
        "<w:vertAlign w:val=\"superscript\"/>",
    ));
    s.push_str(&character_style("Hyperlink", "Hyperlink", None, "<w:color w:val=\"1F4E79\"/>"));

    // The kinds of paragraph and of words, each a style of its own, from the
    // looks the format resolves (see `formats/kinds.rs`): a paragraph style
    // for a kind of paragraph, a character style for a kind of words. Pandoc
    // names a block of code "Source Code", which is the kind code: so code
    // is set as the format says. A kind whose style is there already, by the
    // writer's naming of it, keeps that one.
    for (_, info) in kinds::styled(f, own) {
        let id = style_id(&info.style);
        let name = xml(&info.style);
        if id.is_empty()
            || s.contains(&format!("w:styleId=\"{id}\""))
            || s.contains(&format!("<w:name w:val=\"{name}\"/>"))
        {
            continue;
        }
        let look = &info.look;
        match info.family {
            Family::Paragraph => {
                let first = look.first_line.twips();
                let p = Para {
                    before: look.space_before.twips(),
                    after: look.space_after.twips(),
                    line: Some(if look.line_spacing > 0.0 { line(look.line_spacing) } else { body_line }),
                    align: Some(look.align),
                    left: look.indent_left.twips(),
                    right: look.indent_right.twips(),
                    first: first.max(0),
                    hanging: (-first).max(0),
                    keep_next: look.keep_with_next,
                    outline: None,
                    page_break_before: look.new_page,
                };
                // A line block holds its speakers and directions as words within
                // it, and a line may have a speaker within it: a character style
                // stands beside the paragraph style of every kind that may stand
                // on words, linked to it as Word links its own.
                let link = info.words.then(|| format!("{id}Char"));
                s.push_str(&paragraph_style(
                    &id,
                    &name,
                    Some("Normal"),
                    Some("BodyText"),
                    link.as_deref(),
                    &p,
                    &Run::of(look, true, f),
                ));
                if let Some(link) = link {
                    s.push_str(&character_style(
                        &link,
                        &format!("{name} Char"),
                        Some(&id),
                        &Run::of(look, false, f).inner(),
                    ));
                }
            }
            Family::Words => s.push_str(&character_style(&id, &name, None, &Run::of(look, false, f).inner())),
        }
    }

    // The kinds of elements that make a document (ADR 0038), each a
    // paragraph style of its name, from the looks the format resolves (see
    // `templates/kinds.rs`): as the text, aligned and in italics and in a
    // size as the look says. A kind whose style is there already, as the
    // abstract's is, keeps that one.
    for (_, info) in crate::templates::kinds::styled(f) {
        let id = style_id(&info.style);
        let name = xml(&info.style);
        if id.is_empty()
            || s.contains(&format!("w:styleId=\"{id}\""))
            || s.contains(&format!("<w:name w:val=\"{name}\"/>"))
        {
            continue;
        }
        let size = info.look.own_size(f);
        let look = &info.look.look;
        let p = Para {
            first: if look.align == Align::Left { first_line } else { 0 },
            after: between,
            line: Some(body_line),
            align: Some(look.align),
            ..Default::default()
        };
        let r = Run { size, bold: look.bold.then_some(true), italic: Some(look.italic), ..Run::letters(look, f) };
        s.push_str(&paragraph_style(&id, &name, Some("Normal"), Some("BodyText"), None, &p, &r));
    }

    // The lines of a table: over it, under it and under its headings, as
    // books have them; around every cell; or none.
    let rule =
        |side: &str, size: u8| format!("<w:{side} w:val=\"single\" w:sz=\"{size}\" w:space=\"0\" w:color=\"auto\"/>");
    let (borders, under_headings) = match f.tables.rules {
        Rules::Horizontal => (format!("{}{}", rule("top", 8), rule("bottom", 8)), rule("bottom", 4)),
        Rules::Grid => (
            ["top", "left", "bottom", "right", "insideH", "insideV"].iter().map(|side| rule(side, 4)).collect(),
            rule("bottom", 4),
        ),
        Rules::None => (String::new(), String::new()),
    };
    let _ = write!(
        s,
        "<w:style w:type=\"table\" w:default=\"1\" w:styleId=\"Table\"><w:name w:val=\"Table\"/><w:semiHidden/><w:unhideWhenUsed/><w:qFormat/>\
         <w:tblPr><w:tblInd w:w=\"0\" w:type=\"dxa\"/><w:tblBorders>{borders}</w:tblBorders>\
         <w:tblCellMar><w:top w:w=\"30\" w:type=\"dxa\"/><w:left w:w=\"108\" w:type=\"dxa\"/><w:bottom w:w=\"30\" w:type=\"dxa\"/><w:right w:w=\"108\" w:type=\"dxa\"/></w:tblCellMar></w:tblPr>\
         <w:tblStylePr w:type=\"firstRow\"><w:tcPr><w:tcBorders>{under_headings}</w:tcBorders></w:tcPr></w:tblStylePr></w:style>"
    );
    // A table without lines, which holds what stands together: things
    // beside each other, and what the text flows around.
    s.push_str(
        "<w:style w:type=\"table\" w:customStyle=\"1\" w:styleId=\"Layout\"><w:name w:val=\"Layout\"/><w:qFormat/>\
         <w:tblPr><w:tblInd w:w=\"0\" w:type=\"dxa\"/><w:tblCellMar><w:top w:w=\"0\" w:type=\"dxa\"/><w:left w:w=\"57\" w:type=\"dxa\"/><w:bottom w:w=\"0\" w:type=\"dxa\"/><w:right w:w=\"57\" w:type=\"dxa\"/></w:tblCellMar></w:tblPr></w:style>",
    );
    s.push_str("</w:styles>");
    s
}

/// The format of a section's page numbers in Word, for a style of numbers.
/// The `PAGE` field of the header and the footer takes it from the section
/// it stands in, with no switch of its own, so that an element with a look
/// of its own numbers its pages as its section says (ADR 0059).
fn docx_numbers(style: NumberStyle) -> &'static str {
    match style {
        NumberStyle::Arabic => "decimal",
        NumberStyle::Roman => "upperRoman",
        NumberStyle::RomanLower => "lowerRoman",
        NumberStyle::Letters => "upperLetter",
        NumberStyle::LettersLower => "lowerLetter",
    }
}

/// A part of Word holding a header or a footer (ADR 0057): the three places
/// of the margin in one line, at the left, at a tab in the middle and at a
/// tab at the right; each place's items as runs, the separator between them.
fn docx_margin(kind: &str, sides: Option<&Sides>, m: &Margin, f: &DocumentFormat, p: &Particulars) -> String {
    let (w, _) = f.page.dimensions();
    let text_width = ((w - f.page.margin_left.points() - f.page.margin_right.points()) * 20.0).round() as i32;
    let look = crate::formats::looks::margin(f, m);
    let size = half_points(look.size);
    let own = Run::letters(&look, f);
    let font = own
        .font
        .as_ref()
        .map(|font| format!("<w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:cs=\"{font}\"/>"))
        .unwrap_or_default();
    let colour = own.colour.as_ref().map(|c| format!("<w:color w:val=\"{c}\"/>")).unwrap_or_default();
    let italic = format!("{font}{}{}", if look.bold { "<w:b/>" } else { "" }, if look.italic { "<w:i/>" } else { "" });
    let case = match look.case {
        Case::None => "",
        Case::Upper => "<w:caps/>",
        Case::Smallcaps => "<w:smallCaps/>",
    };
    let words = format!("<w:rPr>{italic}{case}{colour}<w:sz w:val=\"{size}\"/></w:rPr>");
    let plain = format!("<w:rPr>{italic}{colour}<w:sz w:val=\"{size}\"/></w:rPr>");
    let field = |look: &str, instruction: &str| {
        format!(
            "<w:r>{look}<w:fldChar w:fldCharType=\"begin\"/></w:r>\
             <w:r>{look}<w:instrText xml:space=\"preserve\"> {instruction} </w:instrText></w:r>\
             <w:r>{look}<w:fldChar w:fldCharType=\"separate\"/></w:r>\
             <w:r>{look}<w:t>1</w:t></w:r>\
             <w:r>{look}<w:fldChar w:fldCharType=\"end\"/></w:r>"
        )
    };
    let run = |item: &Item| -> Option<String> {
        Some(match item {
            Item::PageNumber => field(&plain, "PAGE"),
            Item::Chapter => field(&words, "STYLEREF \"heading 1\""),
            _ => format!("<w:r>{words}<w:t xml:space=\"preserve\">{}</w:t></w:r>", xml(&p.words(item, f)?)),
        })
    };
    let separator = format!("<w:r>{words}<w:t xml:space=\"preserve\">{}</w:t></w:r>", xml(&m.separator));
    let place = |items: &[Item]| items.iter().filter_map(run).collect::<Vec<_>>().join(&separator);
    let (left, center, right) = match sides {
        Some(s) => (place(&s.left), place(&s.center), place(&s.right)),
        None => Default::default(),
    };
    let tab = "<w:r><w:tab/></w:r>";
    format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n\
         <w:{kind} xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\">\
         <w:p><w:pPr><w:tabs><w:tab w:val=\"center\" w:pos=\"{c}\"/><w:tab w:val=\"right\" w:pos=\"{r}\"/></w:tabs>\
         <w:spacing w:before=\"0\" w:after=\"0\" w:line=\"240\" w:lineRule=\"auto\"/><w:ind w:left=\"0\" w:right=\"0\" w:firstLine=\"0\"/><w:jc w:val=\"left\"/></w:pPr>\
         {left}{tab}{center}{tab}{right}</w:p></w:{kind}>",
        c = text_width / 2,
        r = text_width,
    )
}

/// Whether the first page of the document has a header or footer of its own: one is left off it.
fn first_differs(f: &DocumentFormat) -> bool {
    [&f.header, &f.footer].iter().any(|m| m.is_visible() && !m.first_page)
}

/// The relation of the part that holds a header or footer on the openers in
/// Word (`headerOpener.xml`, `footerOpener.xml`): the sections that begin
/// at an opener point their first page at it (`after::docx_sections`).
pub fn opener_relation(kind: &str) -> String {
    format!("rIdGk{kind}Openerxml")
}

/// The relation of the empty part of a header or footer in Word
/// (`headerEmpty.xml`, `footerEmpty.xml`), which a section whose element
/// leaves the margin off points to (ADR 0059).
pub fn empty_relation(kind: &str) -> String {
    format!("rIdGk{kind}Emptyxml")
}

/// What a section of Word says of its pages: their size and orientation,
/// their margins, the numbers of the lines, and the style of the page
/// numbers and whether they begin anew at the section, in the order Word
/// wants them.
pub fn docx_page(f: &DocumentFormat, restart: bool) -> String {
    let (w, h) = f.page.dimensions();
    let mut out = String::new();
    let orient = if w > h { " w:orient=\"landscape\"" } else { "" };
    let _ = write!(
        out,
        "<w:pgSz w:w=\"{}\" w:h=\"{}\"{orient}/><w:pgMar w:top=\"{}\" w:right=\"{}\" w:bottom=\"{}\" w:left=\"{}\" w:header=\"{}\" w:footer=\"{}\" w:gutter=\"0\"/>",
        (w * 20.0).round() as i32,
        (h * 20.0).round() as i32,
        f.page.margin_top.twips(),
        f.page.margin_right.twips(),
        f.page.margin_bottom.twips(),
        f.page.margin_left.twips(),
        (f.page.margin_top.twips() / 2).max(360),
        (f.page.margin_bottom.twips() / 2).max(360),
    );
    if f.line_numbers {
        out.push_str("<w:lnNumType w:countBy=\"1\" w:restart=\"continuous\"/>");
    }
    let arabic = f.page.numbering == NumberStyle::Arabic;
    if !arabic || restart {
        out.push_str("<w:pgNumType");
        if !arabic {
            let _ = write!(out, " w:fmt=\"{}\"", docx_numbers(f.page.numbering));
        }
        out.push_str(if restart { " w:start=\"1\"/>" } else { "/>" });
    }
    out
}

/// The mark the converter writes in Word where the stretch of an element
/// with a look of its own begins or ends (ADR 0059): a paragraph that ends
/// the section before it, saying how the section after it is set, its pages
/// as the look has them and, for a margin the look leaves off, every page of
/// it pointing at the empty part. `after::docx_sections` makes the sections
/// whole from the document's own.
pub fn docx_section_mark(f: &DocumentFormat, restart: bool) -> String {
    let mut out = String::from("<w:p><w:pPr><w:sectPr><w:type w:val=\"nextPage\"/>");
    for (m, kind) in [(&f.header, "header"), (&f.footer, "footer")] {
        if !m.is_visible() {
            for which in ["default", "even", "first"] {
                let _ = write!(out, "<w:{kind}Reference w:type=\"{which}\" r:id=\"{}\"/>", empty_relation(kind));
            }
        }
    }
    out.push_str(&docx_page(f, restart));
    out.push_str("</w:sectPr></w:pPr></w:p>");
    out
}

/// A mark of a section that begins as `kind` says (`continuous` for one
/// that begins on the page it is on), its pages as the look has them, in
/// so many columns so far apart (in twips) where it is set in columns
/// (ADR 0154): a frame of a page whose text runs from part to part.
pub fn docx_section_mark_as(f: &DocumentFormat, kind: &str, columns: Option<(usize, i64)>) -> String {
    let mut out = docx_section_mark(f, false).replacen("w:val=\"nextPage\"", &format!("w:val=\"{kind}\""), 1);
    if let Some((n, gap)) = columns
        && let Some(end) = out.rfind("</w:sectPr>")
    {
        out.insert_str(end, &format!("<w:cols w:num=\"{}\" w:space=\"{}\"/>", n.min(10), gap.max(0)));
    }
    out
}

/// The pattern for DOCX: Pandoc's own, with the styles and the page of the format.
pub fn docx(default: &[u8], f: &DocumentFormat, p: &Particulars) -> Result<Vec<u8>> {
    let first_differs = first_differs(f);
    let alternate = [&f.header, &f.footer].iter().any(|m| m.is_visible() && m.alternate);
    rewrite(default, |files| {
        // With the styles made for what is set by hand in the document, after those of the layout and the kinds.
        let styles = docx_styles(f, p.language.as_deref(), &p.own_kinds)
            .replace("</w:styles>", &format!("{}</w:styles>", docx_hand_styles(&p.hand_styles)));
        put(files, "word/styles.xml", styles);

        // Headers and footers, and their place in the list of parts.
        let mut relations = text_of(files, "word/_rels/document.xml.rels")?;
        let mut types = text_of(files, "[Content_Types].xml")?;
        let mut references = String::new();
        let mut add = |name: &str, kind: &str, which: &str, content: String, files: &mut Vec<(String, Vec<u8>)>| {
            let id = format!("rIdGk{}", name.replace('.', ""));
            put(files, &format!("word/{name}"), content);
            let relation = format!(
                "<Relationship Id=\"{id}\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/{kind}\" Target=\"{name}\"/>"
            );
            relations = relations.replace("</Relationships>", &format!("{relation}</Relationships>"));
            let part = format!(
                "<Override PartName=\"/word/{name}\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.{kind}+xml\"/>"
            );
            types = types.replace("</Types>", &format!("{part}</Types>"));
            format!("<w:{kind}Reference w:type=\"{which}\" r:id=\"{id}\"/>")
        };
        // For each margin shown: the part of every page, of left pages where
        // either margin differs on them, of the first page where either is left
        // off it, and of the openers, which the document's sections that
        // begin at one point to (empty where the margin is left off them).
        for (m, kind, short) in [(&f.header, "header", "hdr"), (&f.footer, "footer", "ftr")] {
            // An empty one, which the sections of the elements that leave the
            // margin off point to (ADR 0059, `after::docx_sections`).
            add(&format!("{kind}Empty.xml"), kind, "default", docx_margin(short, None, m, f, p), files);
            if !m.is_visible() {
                continue;
            }
            let part = docx_margin(short, Some(&m.places), m, f, p);
            references.push_str(&add(&format!("{kind}1.xml"), kind, "default", part, files));
            if alternate {
                let part = docx_margin(short, Some(m.even_places()), m, f, p);
                references.push_str(&add(&format!("{kind}2.xml"), kind, "even", part, files));
            }
            if first_differs {
                let part = docx_margin(short, m.first_page.then_some(&m.places), m, f, p);
                references.push_str(&add(&format!("{kind}3.xml"), kind, "first", part, files));
            }
            let part = docx_margin(short, m.openers.then_some(&m.places), m, f, p);
            add(&format!("{kind}Opener.xml"), kind, "first", part, files);
        }
        put(files, "word/_rels/document.xml.rels", relations);
        if alternate {
            let mut settings = text_of(files, "word/settings.xml")?;
            if !settings.contains("<w:evenAndOddHeaders") {
                settings = settings.replacen("</w:settings>", "<w:evenAndOddHeaders/></w:settings>", 1);
                put(files, "word/settings.xml", settings);
            }
        }
        put(files, "[Content_Types].xml", types);

        // The page.
        let mut section = String::from("<w:sectPr>");
        section.push_str(&references);
        section.push_str(if p.lettered_footnotes {
            "<w:footnotePr><w:numFmt w:val=\"lowerLetter\"/><w:numRestart w:val=\"continuous\"/></w:footnotePr>"
        } else {
            "<w:footnotePr><w:numRestart w:val=\"continuous\"/></w:footnotePr>"
        });
        section.push_str(&docx_page(f, false));
        if first_differs {
            section.push_str("<w:titlePg/>");
        }
        section.push_str("</w:sectPr>");

        let document = text_of(files, "word/document.xml")?;
        let start = document.rfind("<w:sectPr");
        let end = document.rfind("</w:sectPr>");
        let mut document = match (start, end) {
            (Some(a), Some(b)) if a < b => {
                format!("{}{}{}", &document[..a], section, &document[b + "</w:sectPr>".len()..])
            }
            _ => document.replace("</w:body>", &format!("{section}</w:body>")),
        };
        if !document.contains("xmlns:r=") {
            document = document.replacen(
                "<w:document ",
                "<w:document xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" ",
                1,
            );
        }
        put(files, "word/document.xml", document);
        Ok(())
    })
}

// =========================================================================
// ODT
// =========================================================================

fn inches(l: Length) -> String {
    format!("{:.4}in", l.points() / 72.0)
}

fn inches_pt(points: f32) -> String {
    format!("{:.4}in", points / 72.0)
}

fn percent(spacing: f32) -> String {
    // Writer counts single spacing as 100%.
    format!("{}%", (spacing * 100.0).round() as i32)
}

fn fo_align(a: Align) -> &'static str {
    match a {
        Align::Left => "start",
        Align::Center => "center",
        Align::Right => "end",
        Align::Justified => "justify",
    }
}

struct OdtStyle<'a> {
    name: &'a str,
    display: Option<&'a str>,
    parent: Option<&'a str>,
    next: Option<&'a str>,
    outline: Option<usize>,
    paragraph: String,
    text: String,
}

impl OdtStyle<'_> {
    fn xml(&self) -> String {
        let mut s = format!("<style:style style:name=\"{}\" style:family=\"paragraph\"", self.name);
        if let Some(d) = self.display {
            let _ = write!(s, " style:display-name=\"{d}\"");
        }
        if let Some(p) = self.parent {
            let _ = write!(s, " style:parent-style-name=\"{p}\"");
        }
        if let Some(n) = self.next {
            let _ = write!(s, " style:next-style-name=\"{n}\"");
        }
        if let Some(o) = self.outline {
            let _ = write!(s, " style:default-outline-level=\"{o}\"");
        }
        s.push_str(" style:class=\"text\">");
        if !self.paragraph.is_empty() {
            let _ = write!(s, "<style:paragraph-properties {}/>", self.paragraph);
        }
        if !self.text.is_empty() {
            let _ = write!(s, "<style:text-properties {}/>", self.text);
        }
        s.push_str("</style:style>");
        s
    }
}

/// The letters of equal width that code is set in, in Writer.
const MONO_WRITER: &str = "Liberation Mono";

/// Declares a font in the pattern, where it is not declared: a font must be
/// declared before a style names it.
fn declare_font(s: &mut String, name: &str, generic: &str, pitch: &str) {
    if s.contains(&format!("style:font-face style:name=\"{name}\"")) {
        return;
    }
    let face = format!(
        "<style:font-face style:name=\"{name}\" svg:font-family=\"&apos;{name}&apos;\" style:font-family-generic=\"{generic}\" style:font-pitch=\"{pitch}\"/>"
    );
    if let Some(at) = s.find("</office:font-face-decls>") {
        s.insert_str(at, &face);
    } else if let Some(at) = s.find("<office:styles>") {
        s.insert_str(at, &format!("<office:font-face-decls>{face}</office:font-face-decls>"));
    }
}

fn odt_text(size: Option<f32>, bold: Option<bool>, italic: Option<bool>, case: Case) -> String {
    let mut s = String::new();
    if let Some(z) = size {
        let _ = write!(s, "fo:font-size=\"{z}pt\" style:font-size-asian=\"{z}pt\" style:font-size-complex=\"{z}pt\" ");
    }
    if let Some(b) = bold {
        let w = if b { "bold" } else { "normal" };
        let _ = write!(s, "fo:font-weight=\"{w}\" style:font-weight-asian=\"{w}\" style:font-weight-complex=\"{w}\" ");
    }
    if let Some(i) = italic {
        let w = if i { "italic" } else { "normal" };
        let _ = write!(s, "fo:font-style=\"{w}\" style:font-style-asian=\"{w}\" style:font-style-complex=\"{w}\" ");
    }
    match case {
        Case::Upper => s.push_str("fo:text-transform=\"uppercase\" "),
        Case::Smallcaps => s.push_str("fo:font-variant=\"small-caps\" "),
        Case::None => {}
    }
    s
}

/// The letters of a kind, from its look: as `odt_text`, with the underline
/// and the letters of equal width a look may ask for. Of a kind of
/// paragraph everything is said (`whole`); of a kind of words only what it
/// adds to the words around it.
fn odt_text_of(look: &Resolved, whole: bool, f: &DocumentFormat) -> String {
    let said = |v: bool| if whole { Some(v) } else { v.then_some(true) };
    let mut s = odt_text((look.size > 0.0).then_some(look.size), said(look.bold), said(look.italic), look.case);
    if look.underline {
        s.push_str(UNDERLINED);
    }
    s.push_str(&odt_letters(look, f));
    s
}

/// Underlined, in Writer.
const UNDERLINED: &str = "style:text-underline-style=\"solid\" style:text-underline-width=\"auto\" style:text-underline-color=\"font-color\" ";

/// The font and the colour of a look, where they are not the text's: a
/// font named is declared by `declare_fonts` when the styles are done.
fn odt_letters(look: &Resolved, f: &DocumentFormat) -> String {
    let mut s = String::new();
    let font = if look.monospace { Some(MONO_WRITER.to_owned()) } else { look.own_font(f).map(xml) };
    if let Some(font) = font {
        let _ = write!(
            s,
            "style:font-name=\"{font}\" style:font-name-asian=\"{font}\" style:font-name-complex=\"{font}\" "
        );
    }
    if let Some(colour) = look.own_colour(f) {
        let _ = write!(s, "fo:color=\"#{colour}\" ");
    }
    s
}

/// Declares every font the styles name and the pattern does not declare.
fn declare_fonts(s: &mut String) {
    let mut named: Vec<String> = Vec::new();
    let mut rest = s.as_str();
    while let Some(at) = rest.find("style:font-name=\"") {
        rest = &rest[at + "style:font-name=\"".len()..];
        if let Some(end) = rest.find('"') {
            named.push(rest[..end].to_owned());
        }
    }
    for name in named {
        declare_font(s, &name, "roman", "variable");
    }
}

/// The paragraph of a kind, from its look; `body_line` is the line spacing
/// of the text, for a look that says nothing of its own.
fn odt_paragraph_of(look: &Resolved, body_line: f32) -> String {
    let mut s = odt_paragraph(
        look.space_before.points(),
        look.space_after.points(),
        if look.line_spacing > 0.0 { look.line_spacing } else { body_line },
        look.align,
        look.indent_left.points(),
        look.indent_right.points(),
        look.first_line.points(),
        look.keep_with_next,
    );
    if look.new_page {
        s.push_str("fo:break-before=\"page\" ");
    }
    s
}

#[allow(clippy::too_many_arguments)]
fn odt_paragraph(
    before: f32,
    after: f32,
    line: f32,
    align: Align,
    left: f32,
    right: f32,
    first: f32,
    keep: bool,
) -> String {
    let mut s = format!(
        "fo:margin-top=\"{}\" fo:margin-bottom=\"{}\" style:contextual-spacing=\"false\" fo:line-height=\"{}\" \
         fo:text-align=\"{}\" style:justify-single-word=\"false\" fo:margin-left=\"{}\" fo:margin-right=\"{}\" \
         fo:text-indent=\"{}\" style:auto-text-indent=\"false\" ",
        inches_pt(before),
        inches_pt(after),
        percent(line),
        fo_align(align),
        inches_pt(left),
        inches_pt(right),
        inches_pt(first),
    );
    if keep {
        s.push_str("fo:keep-with-next=\"always\" ");
    }
    s
}

/// Replaces the style of a name in the styles of the pattern, or adds it.
fn replace_style(styles: &mut String, name: &str, new: &str) {
    let open = format!("<style:style style:name=\"{name}\"");
    if let Some(start) = styles.find(&open) {
        // The end of the element: either it closes itself, or it has an end tag.
        let rest = &styles[start..];
        let head_end = rest.find('>').unwrap_or(rest.len() - 1);
        let end = if rest[..=head_end].ends_with("/>") {
            start + head_end + 1
        } else {
            match rest.find("</style:style>") {
                Some(e) => start + e + "</style:style>".len(),
                None => start + head_end + 1,
            }
        };
        styles.replace_range(start..end, new);
    } else if let Some(at) = styles.find("</office:styles>") {
        styles.insert_str(at, new);
    }
}

/// Writer's pattern of numbers for a style of numbers.
fn odt_numbers(style: NumberStyle) -> &'static str {
    crate::formats::typst::number_pattern(style)
}

/// A header or footer of Writer (ADR 0057): the three places in one
/// paragraph of the margin's style, at the left and at two tabs.
fn odt_margin(sides: &Sides, m: &Margin, style: &str, f: &DocumentFormat, p: &Particulars) -> String {
    let piece = |item: &Item| -> Option<String> {
        Some(match item {
            Item::PageNumber => format!(
                "<text:page-number text:select-page=\"current\" style:num-format=\"{}\">1</text:page-number>",
                odt_numbers(f.page.numbering)
            ),
            Item::Chapter => "<text:chapter text:display=\"name\" text:outline-level=\"1\"/>".to_owned(),
            _ => xml(&p.words_cased(item, f, crate::formats::looks::margin(f, m).case)?),
        })
    };
    let separator = xml(&m.separator);
    let place = |items: &[Item]| items.iter().filter_map(piece).collect::<Vec<_>>().join(&separator);
    format!(
        "<text:p text:style-name=\"{style}\">{}<text:tab/>{}<text:tab/>{}</text:p>",
        place(&sides.left),
        place(&sides.center),
        place(&sides.right)
    )
}

pub fn odt_styles(default: &str, f: &DocumentFormat, p: &Particulars) -> String {
    odt_styles_with_looks(default, f, p, &[])
}

/// The styles of Writer for a format, with the master pages of the looks of
/// the elements that have their own (ADR 0059).
pub fn odt_styles_with_looks(default: &str, f: &DocumentFormat, p: &Particulars, looks: &[&DocumentFormat]) -> String {
    let mut s = default.to_owned();
    let font = xml(&family(f));
    let size = f.font.size;
    let body = f.text.line_spacing;
    let indent = f.text.indent.points();
    let (first_line, between) = (indent, f.text.space_between.points());
    let lang = word_language(p.language.as_deref());
    let (language, country) = lang.split_once('-').unwrap_or((lang.as_str(), ""));

    // The fonts must be declared before they are named: that of the text,
    // and that of code.
    declare_font(&mut s, &font, "roman", "variable");
    declare_font(&mut s, MONO_WRITER, "modern", "fixed");

    // What every paragraph begins from.
    let default_style = format!(
        "<style:default-style style:family=\"paragraph\"><style:paragraph-properties fo:hyphenation-ladder-count=\"no-limit\" \
         style:text-autospace=\"ideograph-alpha\" style:punctuation-wrap=\"hanging\" style:line-break=\"strict\" \
         style:tab-stop-distance=\"0.4925in\" style:writing-mode=\"page\" fo:line-height=\"{line}\"/>\
         <style:text-properties {colour}style:font-name=\"{font}\" fo:font-size=\"{size}pt\" \
         fo:language=\"{language}\" fo:country=\"{country}\" style:letter-kerning=\"true\" style:font-name-asian=\"{font}\" \
         style:font-size-asian=\"{size}pt\" style:language-asian=\"zxx\" style:country-asian=\"none\" style:font-name-complex=\"{font}\" \
         style:font-size-complex=\"{size}pt\" style:language-complex=\"zxx\" style:country-complex=\"none\" fo:hyphenate=\"{hyphenate}\" \
         fo:hyphenation-remain-char-count=\"2\" fo:hyphenation-push-char-count=\"2\"/></style:default-style>",
        line = percent(body),
        hyphenate = f.text.hyphenate,
        colour = match &f.font.colour {
            Some(c) => format!("fo:color=\"{c}\" "),
            None => "style:use-window-font-color=\"true\" ".to_owned(),
        },
    );
    let open = "<style:default-style style:family=\"paragraph\"";
    if let Some(start) = s.find(open)
        && let Some(end) = s[start..].find("</style:default-style>")
    {
        s.replace_range(start..start + end + "</style:default-style>".len(), &default_style);
    }

    let mut put = |style: OdtStyle| {
        let name = style.name.to_owned();
        replace_style(&mut s, &name, &style.xml());
    };

    put(OdtStyle {
        name: "Text_20_body",
        display: Some("Text body"),
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(0.0, between, body, f.text.align, 0.0, 0.0, first_line, false),
        text: String::new(),
    });
    put(OdtStyle {
        name: "First_20_paragraph",
        display: Some("First paragraph"),
        parent: Some("Text_20_body"),
        next: Some("Text_20_body"),
        outline: None,
        paragraph: odt_paragraph(
            0.0,
            between,
            body,
            f.text.align,
            0.0,
            0.0,
            if f.text.indent_first { first_line } else { 0.0 },
            false,
        ),
        text: String::new(),
    });
    put(OdtStyle {
        name: "Heading",
        display: None,
        parent: Some("Standard"),
        next: Some("Text_20_body"),
        outline: None,
        paragraph: "fo:keep-with-next=\"always\" ".to_owned(),
        text: format!(
            "style:font-name=\"{font}\" style:font-name-asian=\"{font}\" style:font-name-complex=\"{font}\" "
        ),
    });
    for level in 1..=6usize {
        let h = f.heading(level);
        let look = crate::formats::looks::heading(f, level);
        let name = format!("Heading_20_{level}");
        let display = format!("Heading {level}");
        let mut text = odt_text(Some(look.size), Some(look.bold), Some(look.italic), look.case);
        if look.underline {
            text.push_str(UNDERLINED);
        }
        text.push_str(&odt_letters(&look, f));
        put(OdtStyle {
            name: &name,
            display: Some(&display),
            parent: Some("Heading"),
            next: Some("First_20_paragraph"),
            outline: Some(level),
            paragraph: odt_paragraph(
                look.space_before.points(),
                look.space_after.points(),
                look.line_spacing,
                look.align,
                if h.indent { indent } else { 0.0 },
                0.0,
                0.0,
                true,
            ),
            text,
        });
    }
    let quote_line = if f.quote.line_spacing > 0.0 { f.quote.line_spacing } else { body };
    put(OdtStyle {
        name: "Quotations",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(
            6.0 + between,
            6.0 + between,
            quote_line,
            f.text.align,
            f.quote.indent_left.points(),
            f.quote.indent_right.points(),
            0.0,
            false,
        ),
        text: odt_text((f.quote.size > 0.0).then_some(f.quote.size), None, f.quote.italic.then_some(true), Case::None),
    });
    let notes = crate::formats::looks::notes(f);
    let notes_text = odt_text(Some(notes.size), notes.bold.then_some(true), notes.italic.then_some(true), notes.case)
        + &odt_letters(&notes, f);
    put(OdtStyle {
        name: "Footnote",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: format!(
            "{}text:number-lines=\"false\" text:line-number=\"0\" ",
            odt_paragraph(0.0, 0.0, notes.line_spacing, notes.align, 14.0, 0.0, -14.0, false)
        ),
        text: notes_text.clone(),
    });
    put(OdtStyle {
        name: "Endnotes",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(0.0, 3.0, notes.line_spacing, Align::Left, 18.0, 0.0, -18.0, false),
        text: notes_text,
    });
    let bibliography = crate::formats::looks::bibliography(f);
    let bib_line = f.bibliography.look.line_spacing.unwrap_or(body);
    let hang = f.bibliography.hanging_indent.points();
    put(OdtStyle {
        name: "Bibliography",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(
            0.0,
            f.bibliography.entry_spacing.points(),
            bib_line,
            Align::Left,
            hang,
            0.0,
            -hang,
            false,
        ),
        text: odt_text(
            f.bibliography.look.size,
            bibliography.bold.then_some(true),
            bibliography.italic.then_some(true),
            bibliography.case,
        ) + &odt_letters(&bibliography, f),
    });

    let t = &f.title;
    let title = crate::formats::looks::title(f);
    let subtitle = crate::formats::looks::subtitle(f);
    let title_align = title.align;
    let own_page = t.placement == crate::formats::TitlePlacement::OwnPage;
    let mut title_text = odt_text(Some(title.size), Some(title.bold), Some(title.italic), title.case);
    if title.underline {
        title_text.push_str(UNDERLINED);
    }
    title_text.push_str(&odt_letters(&title, f));
    put(OdtStyle {
        name: "Title",
        display: None,
        parent: Some("Heading"),
        next: Some("Subtitle"),
        outline: None,
        paragraph: odt_paragraph(if own_page { 120.0 } else { 0.0 }, 12.0, 1.1, title_align, 0.0, 0.0, 0.0, true),
        text: title_text,
    });
    put(OdtStyle {
        name: "Subtitle",
        display: None,
        parent: Some("Heading"),
        next: Some("Text_20_body"),
        outline: None,
        paragraph: odt_paragraph(0.0, 12.0, 1.1, title_align, 0.0, 0.0, 0.0, true),
        text: odt_text(Some(subtitle.size), Some(false), Some(false), Case::None) + &odt_letters(&subtitle, f),
    });
    for name in ["Author", "Role", "Date"] {
        put(OdtStyle {
            name,
            display: None,
            parent: Some("Standard"),
            next: None,
            outline: None,
            paragraph: odt_paragraph(6.0, 6.0, body.min(1.5), title_align, 0.0, 0.0, 0.0, false),
            text: String::new(),
        });
    }
    // The lines under the authors, a little smaller, as the preview sets them.
    put(OdtStyle {
        name: "Affiliation",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(0.0, 3.0, body.min(1.5), title_align, 0.0, 0.0, 0.0, false),
        text: odt_text(Some((size - 1.0).max(8.0)), None, None, Case::None),
    });
    put(OdtStyle {
        name: "AbstractTitle",
        display: None,
        parent: Some("Standard"),
        next: Some("Abstract"),
        outline: None,
        paragraph: odt_paragraph(24.0, 6.0, body, title_align, 0.0, 0.0, 0.0, true),
        text: odt_text(None, Some(true), None, Case::None),
    });
    put(OdtStyle {
        name: "Abstract",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(12.0, 12.0, body, f.text.align, 0.0, 0.0, 0.0, false),
        text: String::new(),
    });

    // Figures and tables: as in the pattern for Word.
    let picture_above = f.figures.caption_position == CaptionPosition::Above;
    let (near, far) = (3.0, 12.0 + between);
    for (name, display, to) in [
        ("Figure", None, Align::Center),
        ("Figure_20_Left", Some("Figure Left"), Align::Left),
        ("Figure_20_Right", Some("Figure Right"), Align::Right),
    ] {
        put(OdtStyle {
            name,
            display,
            parent: Some("Standard"),
            next: None,
            outline: None,
            paragraph: odt_paragraph(
                if picture_above { near } else { far },
                if picture_above { far } else { near },
                1.0,
                to,
                0.0,
                0.0,
                0.0,
                !picture_above,
            ),
            text: String::new(),
        });
    }
    for (kind, c) in [("Figure", f.figures.captioned()), ("Table", f.tables.captioned())] {
        let look = crate::formats::looks::caption(f, kind == "Table");
        let caption_line = c.caption.line_spacing.unwrap_or(body);
        let above = c.caption_position == CaptionPosition::Above;
        for (side, to) in [("", look.align), (" Left", Align::Left), (" Right", Align::Right)] {
            let display = format!("{kind} Caption{side}");
            let name = display.replace(' ', "_20_");
            put(OdtStyle {
                name: &name,
                display: Some(&display),
                parent: Some("Standard"),
                next: None,
                outline: None,
                paragraph: odt_paragraph(
                    if above { far } else { near },
                    if above { near } else { far },
                    caption_line,
                    to,
                    0.0,
                    0.0,
                    0.0,
                    above,
                ),
                text: odt_text(c.caption.size, None, None, Case::None) + &odt_letters(&look, f),
            });
        }
    }
    // What stands in a table, and its headings.
    let tables = &f.tables;
    let table_line = if tables.line_spacing > 0.0 { tables.line_spacing } else { body };
    let table_size = (tables.size > 0.0).then_some(tables.size);
    put(OdtStyle {
        name: "Table_20_Contents",
        display: Some("Table Contents"),
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(1.0, 1.0, table_line, Align::Left, 0.0, 0.0, 0.0, false),
        text: odt_text(table_size, None, None, Case::None),
    });
    put(OdtStyle {
        name: "Table_20_Heading",
        display: Some("Table Heading"),
        parent: Some("Table_20_Contents"),
        next: None,
        outline: None,
        paragraph: odt_paragraph(1.0, 1.0, table_line, Align::Left, 0.0, 0.0, 0.0, false),
        text: odt_text(table_size, Some(false), None, Case::None),
    });
    // A paragraph that takes no room, for what is fastened to it.
    put(OdtStyle {
        name: "GkAnchor",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: "fo:margin-top=\"0in\" fo:margin-bottom=\"0in\" fo:line-height=\"0.02in\" fo:text-indent=\"0in\" "
            .to_owned(),
        text: "fo:font-size=\"2pt\" style:font-size-asian=\"2pt\" style:font-size-complex=\"2pt\" ".to_owned(),
    });
    // The room after a table.
    put(OdtStyle {
        name: "GkAfterTable",
        display: None,
        parent: Some("Standard"),
        next: None,
        outline: None,
        paragraph: "fo:margin-top=\"0in\" fo:margin-bottom=\"0in\" fo:line-height=\"0.14in\" fo:text-indent=\"0in\" "
            .to_owned(),
        text: "fo:font-size=\"2pt\" style:font-size-asian=\"2pt\" style:font-size-complex=\"2pt\" ".to_owned(),
    });

    // The kinds of paragraph and of words, each a style of its own, from the
    // looks the format resolves (see `formats/kinds.rs`): a paragraph style
    // for a kind of paragraph, a text style for a kind of words. Pandoc sets
    // a block of code as "Preformatted Text", which is given the look of
    // the kind code. A kind whose style is there already, by the writer's
    // naming of it, keeps that one.
    for (id, info) in kinds::styled(f, &p.own_kinds) {
        let name = info.style.replace(' ', "_20_");
        if s.contains(&format!("style:name=\"{name}\"")) {
            continue;
        }
        let look = &info.look;
        let display = (name != info.style).then_some(info.style.as_str());
        match info.family {
            Family::Paragraph => {
                let style = OdtStyle {
                    name: &name,
                    display,
                    parent: Some("Standard"),
                    next: Some("Text_20_body"),
                    outline: None,
                    paragraph: odt_paragraph_of(look, body),
                    text: odt_text_of(look, true, f),
                };
                replace_style(&mut s, &name, &style.xml());
                if id == "code" {
                    let code = OdtStyle { name: "Preformatted_20_Text", display: Some("Preformatted Text"), ..style };
                    replace_style(&mut s, code.name, &code.xml());
                }
                // As in Word, a text style beside the paragraph style of every kind that may stand on words.
                if info.words {
                    let text = odt_text_of(look, false, f);
                    let properties =
                        if text.is_empty() { String::new() } else { format!("<style:text-properties {text}/>") };
                    let name = format!("{name}_20_Char");
                    replace_style(
                        &mut s,
                        &name,
                        &format!(
                            "<style:style style:name=\"{name}\" style:display-name=\"{} Char\" style:family=\"text\">{properties}</style:style>",
                            info.style
                        ),
                    );
                }
            }
            Family::Words => {
                let text = odt_text_of(look, false, f);
                let properties =
                    if text.is_empty() { String::new() } else { format!("<style:text-properties {text}/>") };
                let display = display.map(|d| format!(" style:display-name=\"{d}\"")).unwrap_or_default();
                replace_style(
                    &mut s,
                    &name,
                    &format!(
                        "<style:style style:name=\"{name}\"{display} style:family=\"text\">{properties}</style:style>"
                    ),
                );
            }
        }
    }

    // A break of the page and one of the column, each an empty paragraph
    // in a style that begins the next page or column, as Writer has them.
    for (name, display, what) in
        [("Page_20_Break", "Page Break", "page"), ("Column_20_Break", "Column Break", "column")]
    {
        replace_style(
            &mut s,
            name,
            &format!(
                "<style:style style:name=\"{name}\" style:display-name=\"{display}\" style:family=\"paragraph\" \
                 style:parent-style-name=\"Standard\"><style:paragraph-properties fo:break-before=\"{what}\" \
                 fo:margin-top=\"0in\" fo:margin-bottom=\"0in\"/><style:text-properties fo:font-size=\"1pt\"/></style:style>"
            ),
        );
    }

    // The kinds of elements that make a document (ADR 0038), each a
    // paragraph style of its name, as in Word above.
    for (_, info) in crate::templates::kinds::styled(f) {
        let name = info.style.replace(' ', "_20_");
        if s.contains(&format!("style:name=\"{name}\"")) {
            continue;
        }
        let size = info.look.own_size(f);
        let look = &info.look.look;
        let display = (name != info.style).then_some(info.style.as_str());
        let first = if look.align == Align::Left { f.text.indent.points() } else { 0.0 };
        let after = f.text.space_between.points();
        let style = OdtStyle {
            name: &name,
            display,
            parent: Some("Standard"),
            next: Some("Text_20_body"),
            outline: None,
            paragraph: odt_paragraph(0.0, after, body, look.align, 0.0, 0.0, first, false),
            text: odt_text(size, look.bold.then_some(true), Some(look.italic), Case::None) + &odt_letters(look, f),
        };
        replace_style(&mut s, &name, &style.xml());
    }

    // What the text flows around: a frame at the side of the text.
    for (name, side, clear) in [("GkAroundLeft", "left", "right"), ("GkAroundRight", "right", "left")] {
        replace_style(
            &mut s,
            name,
            &format!(
                "<style:style style:name=\"{name}\" style:family=\"graphic\"><style:graphic-properties \
                 style:wrap=\"parallel\" style:number-wrapped-paragraphs=\"no-limit\" style:wrap-contour=\"false\" \
                 style:vertical-pos=\"top\" style:vertical-rel=\"paragraph\" style:horizontal-pos=\"{side}\" \
                 style:horizontal-rel=\"paragraph\" fo:margin-{clear}=\"0.17in\" fo:margin-{side}=\"0in\" \
                 fo:margin-top=\"0.04in\" fo:margin-bottom=\"0.08in\" fo:padding=\"0in\" fo:border=\"none\" \
                 draw:fill=\"none\" style:shadow=\"none\"/></style:style>"
            ),
        );
    }

    // The page, and what stands in its margins; and the pages of the
    // elements with a look of their own (ADR 0059).
    let (mut automatic, mut master) = odt_pages(f, p, None);
    let own = odt_master_name(f);
    let mut named: Vec<String> = Vec::new();
    // The document's own among them, which the end of a stretch goes back to.
    let all: Vec<&DocumentFormat> =
        if looks.is_empty() { Vec::new() } else { std::iter::once(f).chain(looks.iter().copied()).collect() };
    for look in all {
        let name = odt_look_name(look, p);
        if named.contains(&name) {
            continue;
        }
        // A paragraph that brings the look's master page, and one that begins the count anew there.
        let page = if name == odt_look_name(f, p) {
            own.to_owned()
        } else {
            let (a, m) = odt_pages(look, p, Some(&name));
            automatic.push_str(&a);
            master.push_str(&m);
            name.clone()
        };
        for (style, restart) in [(name.clone(), false), (format!("{name}Restart"), true)] {
            let number = if restart { " style:page-number=\"1\"" } else { "" };
            replace_style(
                &mut s,
                &style,
                &format!(
                    "<style:style style:name=\"{style}\" style:family=\"paragraph\" style:parent-style-name=\"Standard\" \
                     style:master-page-name=\"{page}\"><style:paragraph-properties{number}/></style:style>"
                ),
            );
        }
        named.push(name);
    }
    let automatic = format!("<office:automatic-styles>{automatic}</office:automatic-styles>");
    let master = format!("<office:master-styles>{master}</office:master-styles>");

    for (open, close, new) in [
        ("<office:automatic-styles>", "</office:automatic-styles>", automatic),
        ("<office:master-styles>", "</office:master-styles>", master),
    ] {
        if let (Some(a), Some(b)) = (s.find(open), s.find(close))
            && a < b
        {
            s.replace_range(a..b + close.len(), &new);
        }
    }
    if f.line_numbers {
        let numbering = "<text:linenumbering-configuration text:number-lines=\"true\" text:offset=\"0.1965in\" style:num-format=\"1\" text:number-position=\"left\" text:increment=\"1\"/>";
        if let Some(a) = s.find("<text:linenumbering-configuration") {
            if let Some(b) = s[a..].find("/>") {
                s.replace_range(a..a + b + 2, numbering);
            }
        } else if let Some(at) = s.find("</office:styles>") {
            s.insert_str(at, numbering);
        }
    }
    odt_hand_styles(&mut s, &p.hand_styles);
    declare_fonts(&mut s);
    s
}

/// The page of Writer as a format sets it, and what stands in its margins:
/// the automatic styles (the styles of the header and the footer, the page
/// layouts) and the master pages. The document's are `Standard`, and
/// `Following` where its first page differs; a look's (ADR 0059) is one
/// master page of the look's name, whose header and footer are the look's.
fn odt_pages(f: &DocumentFormat, p: &Particulars, look: Option<&str>) -> (String, String) {
    let (w, h) = f.page.dimensions();
    let (top, foot) = (&f.header, &f.footer);
    let text_width = w - f.page.margin_left.points() - f.page.margin_right.points();
    let look_of = |m: &Margin| crate::formats::looks::margin(f, m);
    let margin_style = |name: &str, m: &Margin| {
        format!(
            "<style:style style:name=\"{name}\" style:family=\"paragraph\" style:parent-style-name=\"Standard\">\
             <style:paragraph-properties fo:text-align=\"start\" fo:text-indent=\"0in\" fo:line-height=\"100%\">\
             <style:tab-stops><style:tab-stop style:position=\"{}\" style:type=\"center\"/><style:tab-stop style:position=\"{}\" style:type=\"right\"/></style:tab-stops>\
             </style:paragraph-properties><style:text-properties fo:font-size=\"{}pt\"{}{}{}{}/></style:style>",
            inches_pt(text_width / 2.0),
            inches_pt(text_width),
            look_of(m).size,
            if look_of(m).bold { " fo:font-weight=\"bold\"" } else { "" },
            if look_of(m).italic { " fo:font-style=\"italic\"" } else { "" },
            if look_of(m).case == Case::Smallcaps { " fo:font-variant=\"small-caps\"" } else { "" },
            match odt_letters(&look_of(m), f) {
                own if own.is_empty() => own,
                own => format!(" {}", own.trim_end()),
            },
        )
    };
    let (header_style, footer_style) = match look {
        Some(name) => (format!("{name}Header"), format!("{name}Footer")),
        None => ("GkHeader".to_owned(), "GkFooter".to_owned()),
    };
    let margin_style = format!("{}{}", margin_style(&header_style, top), margin_style(&footer_style, foot));
    let head_style = |present: bool, which: &str| {
        if present {
            format!(
                "<style:{which}-style><style:header-footer-properties fo:min-height=\"0.3in\" fo:margin-left=\"0in\" fo:margin-right=\"0in\" \
                 fo:margin-{side}=\"0.15in\" style:dynamic-spacing=\"false\"/></style:{which}-style>",
                side = if which == "header" { "bottom" } else { "top" }
            )
        } else {
            format!("<style:{which}-style/>")
        }
    };
    let layout = |name: &str, header: bool, footer: bool| {
        // The margins of the page hold the header and footer; their room is taken from them.
        let top_margin = (f.page.margin_top.points() - if header { 32.0 } else { 0.0 }).max(18.0);
        let bottom_margin = (f.page.margin_bottom.points() - if footer { 32.0 } else { 0.0 }).max(18.0);
        format!(
            "<style:page-layout style:name=\"{name}\"><style:page-layout-properties fo:page-width=\"{}\" fo:page-height=\"{}\" \
             style:num-format=\"{numbers}\" style:print-orientation=\"{orientation}\" fo:margin-top=\"{}\" fo:margin-bottom=\"{}\" \
             fo:margin-left=\"{}\" fo:margin-right=\"{}\" style:writing-mode=\"lr-tb\" style:footnote-max-height=\"0in\">\
             <style:footnote-sep style:width=\"0.0071in\" style:distance-before-sep=\"0.0398in\" style:distance-after-sep=\"0.0398in\" \
             style:line-style=\"solid\" style:adjustment=\"left\" style:rel-width=\"25%\" style:color=\"#000000\"/>\
             </style:page-layout-properties>{}{}</style:page-layout>",
            inches_pt(w),
            inches_pt(h),
            inches_pt(top_margin),
            inches_pt(bottom_margin),
            inches(f.page.margin_left),
            inches(f.page.margin_right),
            head_style(header, "header"),
            head_style(footer, "footer"),
            numbers = odt_numbers(f.page.numbering),
            orientation = if w > h { "landscape" } else { "portrait" },
        )
    };
    // A look's pages have no first page of their own: theirs is no first page of the document.
    let first_differs = look.is_none() && first_differs(f);
    let (header, footer) = (top.is_visible(), foot.is_visible());
    let (first_header, first_footer) = (header && top.first_page, footer && foot.first_page);
    let main_layout = match look {
        Some(name) => format!("{name}Layout"),
        None => "Mpm1".to_owned(),
    };
    let automatic = format!(
        "{margin_style}{}{}",
        layout(&main_layout, header, footer),
        if first_differs { layout("Mpm2", first_header, first_footer) } else { String::new() },
    );
    // A master page with the header and the footer where they are shown, and
    // their left pages where they differ.
    let page = |name: &str, layout: &str, next: Option<&str>, header: bool, footer: bool| {
        let mut out = format!("<style:master-page style:name=\"{name}\" style:page-layout-name=\"{layout}\"");
        if let Some(n) = next {
            let _ = write!(out, " style:next-style-name=\"{n}\"");
        }
        out.push('>');
        for (m, shown, which, style) in
            [(top, header, "header", header_style.as_str()), (foot, footer, "footer", footer_style.as_str())]
        {
            if shown {
                let _ = write!(out, "<style:{which}>{}</style:{which}>", odt_margin(&m.places, m, style, f, p));
                if m.alternate {
                    let _ = write!(
                        out,
                        "<style:{which}-left>{}</style:{which}-left>",
                        odt_margin(m.even_places(), m, style, f, p)
                    );
                }
            }
        }
        out.push_str("</style:master-page>");
        out
    };
    let master = if let Some(name) = look {
        page(name, &main_layout, None, header, footer)
    } else if first_differs {
        // The first page is of its own kind, and is followed by the usual one.
        format!(
            "{}{}",
            page("Standard", "Mpm2", Some("Following"), first_header, first_footer),
            page("Following", "Mpm1", None, header, footer)
        )
    } else {
        page("Standard", "Mpm1", None, header, footer)
    };
    (automatic, master)
}

/// The master page the document's text goes on in Writer, past its first page.
fn odt_master_name(f: &DocumentFormat) -> &'static str {
    if first_differs(f) { "Following" } else { "Standard" }
}

/// The name of the master page of Writer that a look sets, and of the
/// paragraph style that brings it (ADR 0059): drawn from what the master
/// page says, so that looks whose pages are alike share it, and the
/// converter, which knows the look and not the others, names the same.
pub fn odt_look_name(f: &DocumentFormat, p: &Particulars) -> String {
    let (automatic, master) = odt_pages(f, p, Some("GkLook"));
    // FNV-1a: the same in every build.
    let hash = format!("{automatic}{master}")
        .bytes()
        .fold(0xcbf2_9ce4_8422_2325u64, |h, b| (h ^ u64::from(b)).wrapping_mul(0x0100_0000_01b3));
    format!("GkLook{:08x}", hash >> 32)
}

/// The paragraph the converter writes in Writer where the stretch of an
/// element with a look of its own begins or ends (ADR 0059): empty, of the
/// style that begins a page of the look's master page, and counts the
/// pages anew where it says so.
pub fn odt_look_mark(f: &DocumentFormat, p: &Particulars, restart: bool) -> String {
    format!("<text:p text:style-name=\"{}{}\"/>", odt_look_name(f, p), if restart { "Restart" } else { "" })
}

/// The pattern for ODT.
/// Has the notes at the foot of the page lettered: see `Particulars`.
fn odt_lettered_footnotes(styles: &str) -> String {
    // The settings for the notes at the foot, wherever among its attributes it says that it is that.
    let mut from = 0;
    while let Some(found) = styles[from..].find("<text:notes-configuration") {
        let at = from + found;
        let Some(len) = styles[at..].find('>') else { break };
        let tag = &styles[at..at + len + 1];
        if tag.contains("text:note-class=\"footnote\"") {
            let lettered = match tag.find("style:num-format=\"") {
                Some(n) => {
                    let value = n + "style:num-format=\"".len();
                    let end = tag[value..].find('"').map(|e| value + e).unwrap_or(value);
                    format!("{}a{}", &tag[..value], &tag[end..])
                }
                None => {
                    tag.replacen("<text:notes-configuration", "<text:notes-configuration style:num-format=\"a\"", 1)
                }
            };
            return format!("{}{}{}", &styles[..at], lettered, &styles[at + len + 1..]);
        }
        from = at + len + 1;
    }
    const LETTERED: &str = "<text:notes-configuration text:note-class=\"footnote\" style:num-format=\"a\" text:start-numbering-at=\"document\" text:footnotes-position=\"page\"/>";
    match styles.find("</office:styles>") {
        Some(at) => format!("{}{}{}", &styles[..at], LETTERED, &styles[at..]),
        None => styles.to_owned(),
    }
}

pub fn odt(default: &[u8], f: &DocumentFormat, p: &Particulars) -> Result<Vec<u8>> {
    odt_with_looks(default, f, p, &[])
}

/// The pattern for ODT, with the master pages of the looks of the elements
/// that have their own (ADR 0059), which `odt_look_mark` brings.
pub fn odt_with_looks(
    default: &[u8],
    f: &DocumentFormat,
    p: &Particulars,
    looks: &[&DocumentFormat],
) -> Result<Vec<u8>> {
    rewrite(default, |files| {
        let styles = text_of(files, "styles.xml")?;
        let styles = odt_styles_with_looks(&styles, f, p, looks);
        let styles = if p.lettered_footnotes { odt_lettered_footnotes(&styles) } else { styles };
        put(files, "styles.xml", styles);
        Ok(())
    })
}

/// Whether the format has notes at the end.
pub fn endnotes(f: &DocumentFormat) -> bool {
    f.notes.kind == NoteKind::Endnotes
}

/// Fonts that may be used when the one the format names is missing, for
/// telling the user which was used.
pub fn substitute(f: &DocumentFormat, installed: &[String]) -> Option<String> {
    let has = |name: &str| installed.iter().any(|i| i.eq_ignore_ascii_case(name));
    if installed.is_empty() || has(&f.font.family) {
        return None;
    }
    fallbacks(&f.font.family).into_iter().find(|c| has(c)).map(str::to_owned)
}

/// The styles of Word made for what is set by hand in a box of rich text
/// (ADR 0113), each by the name the document gives it: of words, their
/// font, their colour and their size; of a paragraph, the style it would
/// have had, and over it only what was said by hand.
fn docx_hand_styles(hand: &HandStyles) -> String {
    let mut s = String::new();
    for (name, words) in &hand.words {
        let mut inner = String::new();
        if let Some(font) = &words.font {
            let font = xml(font);
            let _ = write!(
                inner,
                "<w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:eastAsia=\"{font}\" w:cs=\"{font}\"/>"
            );
        }
        if let Some(hex) = &words.colour {
            let _ = write!(inner, "<w:color w:val=\"{}\"/>", hex.to_ascii_uppercase());
        }
        if let Some(pt) = words.size {
            let half = (pt * 2.0).round() as i32;
            let _ = write!(inner, "<w:sz w:val=\"{half}\"/><w:szCs w:val=\"{half}\"/>");
        }
        // The ground of the words (ADR 0116): any colour, which Word's own highlight has not.
        if let Some(hex) = &words.ground {
            let _ = write!(inner, "<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"{}\"/>", hex.to_ascii_uppercase());
        }
        s.push_str(&character_style(&style_id(name), &xml(name), None, &inner));
    }
    for (name, (base, said)) in &hand.paragraphs {
        let mut inner = String::new();
        // A heading of rich text (ADR 0115) is kept with what follows it.
        if said.heading().is_some() {
            inner.push_str("<w:keepNext/>");
        }
        let mut spacing = String::new();
        if let Some(before) = said.space_before() {
            let _ = write!(spacing, " w:before=\"{}\"", before.twips());
        }
        if let Some(after) = said.space_after() {
            let _ = write!(spacing, " w:after=\"{}\"", after.twips());
        }
        if let Some(lines) = said.line_spacing() {
            let _ = write!(spacing, " w:line=\"{}\" w:lineRule=\"auto\"", line(lines));
        }
        if !spacing.is_empty() {
            let _ = write!(inner, "<w:spacing{spacing}/>");
        }
        let mut ind = String::new();
        if let Some(left) = said.indent_left() {
            let _ = write!(ind, " w:left=\"{}\"", left.twips());
        }
        if let Some(right) = said.indent_right() {
            let _ = write!(ind, " w:right=\"{}\"", right.twips());
        }
        if let Some(first) = said.first_line() {
            // A first line that begins before the rest hangs.
            if first.twips() < 0 {
                let _ = write!(ind, " w:hanging=\"{}\"", -first.twips());
            } else {
                let _ = write!(ind, " w:firstLine=\"{}\"", first.twips());
            }
        }
        if !ind.is_empty() {
            let _ = write!(inner, "<w:ind{ind}/>");
        }
        if let Some(to) = said.align() {
            let _ = write!(inner, "<w:jc w:val=\"{}\"/>", jc(to));
        }
        let _ = write!(
            s,
            "<w:style w:type=\"paragraph\" w:customStyle=\"1\" w:styleId=\"{id}\"><w:name w:val=\"{name}\"/>\
             <w:basedOn w:val=\"{base}\"/><w:qFormat/><w:pPr>{inner}</w:pPr></w:style>",
            id = style_id(name),
            name = xml(name),
            base = style_id(base),
        );
    }
    s
}

/// The name Writer keeps a style under, from the name it shows: a space is written `_20_`.
fn odt_style_name(display: &str) -> String {
    display.replace(' ', "_20_")
}

/// The style of Writer that stands for a style of Word a paragraph set by
/// hand is based on: text, the first paragraph and a quotation have names
/// of their own in Writer's pattern; a style of a kind has the same name.
fn odt_base(word: &str) -> String {
    match word {
        "Body Text" => "Text_20_body".to_owned(),
        "First Paragraph" => "First_20_paragraph".to_owned(),
        "Block Text" => "Quotations".to_owned(),
        other => odt_style_name(other),
    }
}

/// The styles of Writer made for what is set by hand in a box of rich text
/// (ADR 0113), put into the styles of the pattern: as `docx_hand_styles`.
fn odt_hand_styles(s: &mut String, hand: &HandStyles) {
    for (name, words) in &hand.words {
        let mut text = String::new();
        if let Some(font) = &words.font {
            let font = xml(font);
            declare_font(s, &font, "roman", "variable");
            let _ = write!(
                text,
                " style:font-name=\"{font}\" style:font-name-asian=\"{font}\" style:font-name-complex=\"{font}\""
            );
        }
        if let Some(pt) = words.size {
            let _ = write!(
                text,
                " fo:font-size=\"{pt}pt\" style:font-size-asian=\"{pt}pt\" style:font-size-complex=\"{pt}pt\""
            );
        }
        if let Some(hex) = &words.colour {
            let _ = write!(text, " fo:color=\"#{hex}\"");
        }
        if let Some(hex) = &words.ground {
            let _ = write!(text, " fo:background-color=\"#{hex}\"");
        }
        let stored = odt_style_name(name);
        let style = format!(
            "<style:style style:name=\"{stored}\" style:display-name=\"{}\" style:family=\"text\"><style:text-properties{text}/></style:style>",
            xml(name)
        );
        replace_style(s, &stored, &style);
    }
    for (name, (base, said)) in &hand.paragraphs {
        let mut paragraph = String::new();
        if let Some(to) = said.align() {
            let _ = write!(paragraph, " fo:text-align=\"{}\" style:justify-single-word=\"false\"", fo_align(to));
        }
        if let Some(lines) = said.line_spacing() {
            let _ = write!(paragraph, " fo:line-height=\"{}\"", percent(lines));
        }
        if let Some(before) = said.space_before() {
            let _ = write!(paragraph, " fo:margin-top=\"{}\"", inches(before));
        }
        if let Some(after) = said.space_after() {
            let _ = write!(paragraph, " fo:margin-bottom=\"{}\"", inches(after));
        }
        if let Some(left) = said.indent_left() {
            let _ = write!(paragraph, " fo:margin-left=\"{}\"", inches(left));
        }
        if let Some(right) = said.indent_right() {
            let _ = write!(paragraph, " fo:margin-right=\"{}\"", inches(right));
        }
        if let Some(first) = said.first_line() {
            let _ = write!(paragraph, " fo:text-indent=\"{}\" style:auto-text-indent=\"false\"", inches(first));
        }
        // A heading of rich text (ADR 0115) is kept with what follows it.
        if said.heading().is_some() {
            paragraph.push_str(" fo:keep-with-next=\"always\"");
        }
        let stored = odt_style_name(name);
        let style = format!(
            "<style:style style:name=\"{stored}\" style:display-name=\"{}\" style:family=\"paragraph\" \
             style:parent-style-name=\"{}\" style:class=\"text\"><style:paragraph-properties{paragraph}/></style:style>",
            xml(name),
            odt_base(base),
        );
        replace_style(s, &stored, &style);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The title at the left of the header, the number at the right, neither on the first page.
    fn format() -> DocumentFormat {
        let mut f = DocumentFormat { name: "Test".into(), ..Default::default() };
        f.page.size = "letter".into();
        f.page.margin_left = Length::inch(1.0);
        f.page.margin_right = Length::inch(1.0);
        f.footer.shown = false;
        f.header = Margin {
            shown: true,
            first_page: false,
            look: crate::formats::kinds::Look { case: Some(Case::Upper), ..Default::default() },
            places: Sides { left: vec![Item::Title], right: vec![Item::PageNumber], ..Default::default() },
            ..Default::default()
        };
        f
    }

    fn particulars() -> Particulars {
        Particulars {
            title: "Wrath & the hero".into(),
            authors: vec!["A. Scholar".into()],
            language: Some("en-GB".into()),
            ..Default::default()
        }
    }

    #[test]
    fn the_styles_of_word_are_well_formed_and_say_what_the_format_says() {
        let f = format();
        let styles = docx_styles(&f, Some("nb"), &[]);
        roxmltree::Document::parse(&styles).unwrap();
        assert!(styles.contains("w:ascii=\"Times New Roman\""));
        assert!(styles.contains("<w:lang w:val=\"nb-NO\""));
        assert!(styles.contains("w:line=\"480\""), "double spacing");
        // The first line of a paragraph is indented by half an inch: 720 twentieths of a point.
        assert!(styles.contains("w:styleId=\"BodyText\""));
        assert!(styles.contains("w:firstLine=\"720\""));
        for id in [
            "Normal",
            "FirstParagraph",
            "Title",
            "Author",
            "Role",
            "Abstract",
            "Bibliography",
            "Heading1",
            "Heading6",
            "BlockText",
            "FootnoteText",
            "Hyperlink",
        ] {
            assert!(styles.contains(&format!("w:styleId=\"{id}\"")), "{id}");
        }
    }

    /// A kind of the writer's own: a letter, which is an epigraph in italics.
    fn letter() -> Vec<OwnKind> {
        vec![OwnKind {
            id: "k1".into(),
            name: "Letter".into(),
            family: Family::Paragraph,
            based_on: "epigraph".into(),
            look: kinds::Look { italic: Some(true), ..Default::default() },
        }]
    }

    /// The style of a name in styles of Word or of Writer, as written.
    fn style_of<'a>(styles: &'a str, open: &str, close: &str) -> &'a str {
        let at = styles.find(open).unwrap_or_else(|| panic!("no style {open}"));
        let end = styles[at..].find(close).unwrap();
        &styles[at..at + end]
    }

    #[test]
    fn the_kinds_are_styles_of_word() {
        let mut f = format();
        f.kinds.insert("term".into(), kinds::Look { underline: Some(true), ..Default::default() });
        let styles = docx_styles(&f, Some("en-GB"), &letter());
        roxmltree::Document::parse(&styles).unwrap();
        let of = |id: &str| style_of(&styles, &format!("w:styleId=\"{id}\""), "</w:style>");
        let epigraph = of("Epigraph");
        assert!(
            epigraph.contains("<w:name w:val=\"Epigraph\"/><w:basedOn w:val=\"Normal\"/><w:next w:val=\"BodyText\"/>")
        );
        assert!(epigraph.contains("w:after=\"360\" w:line=\"480\""), "{epigraph}");
        assert!(epigraph.contains("<w:ind w:left=\"2268\" w:right=\"0\" w:firstLine=\"0\"/>"), "{epigraph}");
        let scene = of("SceneHeading");
        assert!(scene.contains("<w:name w:val=\"Scene Heading\"/>"));
        assert!(scene.contains("<w:keepNext/>") && scene.contains("<w:b/>") && scene.contains("<w:caps/>"), "{scene}");
        let foreign =
            style_of(&styles, "<w:style w:type=\"character\" w:customStyle=\"1\" w:styleId=\"Foreign\"", "</w:style>");
        assert!(foreign.contains("<w:i/>") && !foreign.contains("<w:b/>"), "{foreign}");
        assert!(of("Speaker").contains("<w:smallCaps/>") && of("Speaker").contains("<w:link w:val=\"SpeakerChar\"/>"));
        let speaker_char = style_of(
            &styles,
            "<w:style w:type=\"character\" w:customStyle=\"1\" w:styleId=\"SpeakerChar\"",
            "</w:style>",
        );
        assert!(speaker_char.contains("<w:name w:val=\"Speaker Char\"/>") && speaker_char.contains("<w:smallCaps/>"));
        assert!(of("Line").contains("<w:ind w:left=\"567\""), "a line stands in: {}", of("Line"));
        assert!(of("Term").contains("<w:u w:val=\"single\"/>"), "the format says that terms are underlined");
        assert!(of("SourceCode").contains("<w:rFonts w:ascii=\"Courier New\""));
        let own = of("Letter");
        assert!(own.contains("<w:name w:val=\"Letter\"/>"));
        assert!(own.contains("w:left=\"2268\"") && own.contains("<w:i/>"), "as an epigraph, in italics: {own}");
        // A kind named as a style that is there keeps that style.
        let mut named = letter();
        named[0].name = "Title".into();
        let styles = docx_styles(&f, Some("en-GB"), &named);
        assert_eq!(styles.matches("<w:name w:val=\"Title\"/>").count(), 1);
    }

    /// A kind in a font and a colour of its own, and the text in a colour:
    /// Word and Writer are given them in their styles, and nothing where
    /// they are the text's.
    #[test]
    fn a_kind_in_a_font_and_a_colour_of_its_own() {
        let mut f = format();
        f.font.colour = Some("#202020".into());
        let said =
            kinds::Look { font: Some("EB Garamond".into()), colour: Some("#a02020".into()), ..Default::default() };
        f.kinds.insert("epigraph".into(), said.clone());
        f.kinds.insert("term".into(), said);
        let styles = docx_styles(&f, Some("en-GB"), &[]);
        roxmltree::Document::parse(&styles).unwrap();
        let of = |id: &str| style_of(&styles, &format!("w:styleId=\"{id}\""), "</w:style>");
        for id in ["Epigraph", "Term"] {
            let style = of(id);
            assert!(style.contains("<w:rFonts w:ascii=\"EB Garamond\""), "{style}");
            assert!(style.contains("<w:color w:val=\"a02020\"/>"), "{style}");
        }
        assert!(!of("SceneHeading").contains("<w:color") && !of("SceneHeading").contains("<w:rFonts"));
        assert!(
            styles.contains("<w:docDefaults><w:rPrDefault><w:rPr>")
                && styles.contains("<w:color w:val=\"202020\"/><w:sz")
        );

        let styles = odt_styles(PATTERN, &f, &particulars());
        roxmltree::Document::parse(&styles).unwrap();
        let of = |name: &str| style_of(&styles, &format!("<style:style style:name=\"{name}\""), "</style:style>");
        for name in ["Epigraph", "Term"] {
            let style = of(name);
            assert!(
                style.contains("style:font-name=\"EB Garamond\"") && style.contains("fo:color=\"#a02020\""),
                "{style}"
            );
        }
        assert!(styles.contains("<style:font-face style:name=\"EB Garamond\""), "the font is declared");
        assert!(!of("Scene_20_Heading").contains("fo:color"));
        assert!(styles.contains("fo:color=\"#202020\" style:font-name"), "the text's colour");
    }

    /// A heading in another font and colour than the text: the styles of
    /// its level say them in Word and in Writer, and the others nothing.
    #[test]
    fn a_heading_in_another_font_and_colour_than_the_text() {
        let mut f = format();
        f.headings.levels[0].look.font = Some("EB Garamond".into());
        f.headings.levels[0].look.colour = Some("#2060a0".into());
        let styles = docx_styles(&f, Some("en-GB"), &[]);
        roxmltree::Document::parse(&styles).unwrap();
        let first = style_of(&styles, "w:styleId=\"Heading1\"", "</w:style>");
        assert!(first.contains("<w:rFonts w:ascii=\"EB Garamond\""), "{first}");
        assert!(first.contains("<w:color w:val=\"2060a0\"/>"), "{first}");
        let second = style_of(&styles, "w:styleId=\"Heading2\"", "</w:style>");
        assert!(!second.contains("<w:rFonts") && !second.contains("<w:color"), "{second}");

        let styles = odt_styles(PATTERN, &f, &particulars());
        roxmltree::Document::parse(&styles).unwrap();
        let first = style_of(&styles, "<style:style style:name=\"Heading_20_1\"", "</style:style>");
        assert!(first.contains("style:font-name=\"EB Garamond\"") && first.contains("fo:color=\"#2060a0\""), "{first}");
        assert!(styles.contains("<style:font-face style:name=\"EB Garamond\""));
        let second = style_of(&styles, "<style:style style:name=\"Heading_20_2\"", "</style:style>");
        assert!(!second.contains("fo:color"), "{second}");
    }

    /// The title in a font and a colour of its own, which the subtitle has too.
    #[test]
    fn the_title_in_a_font_and_a_colour_of_its_own() {
        let mut f = format();
        f.title.look.font = Some("EB Garamond".into());
        f.title.look.colour = Some("#7a3f98".into());
        let styles = docx_styles(&f, Some("en-GB"), &[]);
        for id in ["Title", "Subtitle"] {
            let style = style_of(&styles, &format!("w:styleId=\"{id}\""), "</w:style>");
            assert!(
                style.contains("<w:rFonts w:ascii=\"EB Garamond\"") && style.contains("<w:color w:val=\"7a3f98\"/>"),
                "{style}"
            );
        }
        let styles = odt_styles(PATTERN, &f, &particulars());
        roxmltree::Document::parse(&styles).unwrap();
        for name in ["Title", "Subtitle"] {
            let style = style_of(&styles, &format!("<style:style style:name=\"{name}\""), "</style:style>");
            assert!(
                style.contains("style:font-name=\"EB Garamond\"") && style.contains("fo:color=\"#7a3f98\""),
                "{style}"
            );
        }
    }

    /// What is said of a figure in a font and a colour of its own: the
    /// styles of the captions of figures say them, those of tables not.
    #[test]
    fn a_caption_in_a_font_and_a_colour_of_its_own() {
        let mut f = format();
        f.figures.caption.font = Some("EB Garamond".into());
        f.figures.caption.colour = Some("#2f7a3e".into());
        let styles = docx_styles(&f, Some("en-GB"), &[]);
        let figure = style_of(&styles, "w:styleId=\"FigureCaption\"", "</w:style>");
        assert!(
            figure.contains("<w:rFonts w:ascii=\"EB Garamond\"") && figure.contains("<w:color w:val=\"2f7a3e\"/>"),
            "{figure}"
        );
        assert!(!style_of(&styles, "w:styleId=\"TableCaption\"", "</w:style>").contains("<w:color"));
        let styles = odt_styles(PATTERN, &f, &particulars());
        let figure = style_of(&styles, "<style:style style:name=\"Figure_20_Caption\"", "</style:style>");
        assert!(
            figure.contains("style:font-name=\"EB Garamond\"") && figure.contains("fo:color=\"#2f7a3e\""),
            "{figure}"
        );
    }

    /// The notes and the bibliography in a font and a colour of their own.
    #[test]
    fn the_notes_and_the_bibliography_in_a_font_and_a_colour_of_their_own() {
        let mut f = format();
        for look in [&mut f.notes.look, &mut f.bibliography.look] {
            look.font = Some("EB Garamond".into());
            look.colour = Some("#666666".into());
        }
        let styles = docx_styles(&f, Some("en-GB"), &[]);
        for id in ["FootnoteText", "Endnotes", "Bibliography"] {
            let style = style_of(&styles, &format!("w:styleId=\"{id}\""), "</w:style>");
            assert!(
                style.contains("<w:rFonts w:ascii=\"EB Garamond\"") && style.contains("<w:color w:val=\"666666\"/>"),
                "{style}"
            );
        }
        let styles = odt_styles(PATTERN, &f, &particulars());
        roxmltree::Document::parse(&styles).unwrap();
        for name in ["Footnote", "Endnotes", "Bibliography"] {
            let style = style_of(&styles, &format!("<style:style style:name=\"{name}\""), "</style:style>");
            assert!(
                style.contains("style:font-name=\"EB Garamond\"") && style.contains("fo:color=\"#666666\""),
                "{style}"
            );
        }
    }

    /// What stands in the header in a font and a colour of its own: Word's
    /// part of the header and Writer's style of it say them.
    #[test]
    fn the_header_in_a_font_and_a_colour_of_its_own() {
        let mut f = format();
        f.header.look.font = Some("EB Garamond".into());
        f.header.look.colour = Some("#666666".into());
        let header = docx_margin("hdr", Some(&f.header.places), &f.header, &f, &particulars());
        roxmltree::Document::parse(&header).unwrap();
        assert!(
            header.contains("<w:rFonts w:ascii=\"EB Garamond\"") && header.contains("<w:color w:val=\"666666\"/>"),
            "{header}"
        );
        let footer = docx_margin("ftr", Some(&f.footer.places), &f.footer, &f, &particulars());
        assert!(!footer.contains("<w:color"), "{footer}");
        let styles = odt_styles(PATTERN, &f, &particulars());
        roxmltree::Document::parse(&styles).unwrap();
        let header = style_of(&styles, "<style:style style:name=\"GkHeader\"", "</style:style>");
        assert!(
            header.contains("style:font-name=\"EB Garamond\"") && header.contains("fo:color=\"#666666\""),
            "{header}"
        );
        assert!(styles.contains("<style:font-face style:name=\"EB Garamond\""));
    }

    /// A part in a font and a colour of its own: its style says them in Word and in Writer.
    #[test]
    fn a_part_in_a_font_and_a_colour_of_its_own() {
        let mut f = format();
        let look =
            kinds::Look { font: Some("EB Garamond".into()), colour: Some("#7b4a12".into()), ..Default::default() };
        f.parts.insert("dedication".into(), crate::templates::PartLook { look, ..Default::default() });
        let styles = docx_styles(&f, Some("en-GB"), &[]);
        let dedication = style_of(&styles, "w:styleId=\"Dedication\"", "</w:style>");
        assert!(
            dedication.contains("<w:rFonts w:ascii=\"EB Garamond\"")
                && dedication.contains("<w:color w:val=\"7b4a12\"/>"),
            "{dedication}"
        );
        let styles = odt_styles(PATTERN, &f, &particulars());
        let dedication = style_of(&styles, "<style:style style:name=\"Dedication\"", "</style:style>");
        assert!(
            dedication.contains("style:font-name=\"EB Garamond\"") && dedication.contains("fo:color=\"#7b4a12\""),
            "{dedication}"
        );
    }

    /// The least of a pattern for Writer: what the styles are put into.
    const PATTERN: &str = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\
        <office:document-styles xmlns:office=\"urn:oasis:names:tc:opendocument:xmlns:office:1.0\" \
        xmlns:style=\"urn:oasis:names:tc:opendocument:xmlns:style:1.0\" \
        xmlns:text=\"urn:oasis:names:tc:opendocument:xmlns:text:1.0\" \
        xmlns:fo=\"urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0\" \
        xmlns:svg=\"urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0\" \
        xmlns:draw=\"urn:oasis:names:tc:opendocument:xmlns:drawing:1.0\">\
        <office:font-face-decls></office:font-face-decls>\
        <office:styles><style:default-style style:family=\"paragraph\"><style:paragraph-properties/></style:default-style>\
        <style:style style:name=\"Standard\" style:family=\"paragraph\" style:class=\"text\"/></office:styles>\
        <office:automatic-styles></office:automatic-styles><office:master-styles></office:master-styles>\
        </office:document-styles>";

    #[test]
    fn the_kinds_are_styles_of_writer() {
        let f = format();
        let p = Particulars { own_kinds: letter(), ..particulars() };
        let styles = odt_styles(PATTERN, &f, &p);
        roxmltree::Document::parse(&styles).unwrap();
        assert!(styles.contains("<style:font-face style:name=\"Liberation Mono\""));
        let of = |name: &str| style_of(&styles, &format!("<style:style style:name=\"{name}\""), "</style:style>");
        let epigraph = of("Epigraph");
        assert!(epigraph.contains("style:parent-style-name=\"Standard\" style:next-style-name=\"Text_20_body\""));
        assert!(
            epigraph.contains("fo:margin-left=\"1.5748in\"") && epigraph.contains("fo:line-height=\"200%\""),
            "{epigraph}"
        );
        let scene = of("Scene_20_Heading");
        assert!(scene.contains("style:display-name=\"Scene Heading\""), "{scene}");
        assert!(scene.contains("fo:keep-with-next=\"always\"") && scene.contains("fo:font-weight=\"bold\""), "{scene}");
        assert!(scene.contains("fo:text-transform=\"uppercase\""), "{scene}");
        let foreign = of("Foreign");
        assert!(foreign.contains("style:family=\"text\"") && foreign.contains("fo:font-style=\"italic\""), "{foreign}");
        assert!(!foreign.contains("font-weight"), "only what the kind adds: {foreign}");
        assert!(of("Speaker").contains("fo:font-variant=\"small-caps\""));
        let speaker_char = of("Speaker_20_Char");
        assert!(
            speaker_char.contains("style:family=\"text\"") && speaker_char.contains("small-caps"),
            "{speaker_char}"
        );
        assert!(of("Preformatted_20_Text").contains("style:font-name=\"Liberation Mono\""), "code as Pandoc names it");
        let own = of("Letter");
        assert!(own.contains("fo:margin-left=\"1.5748in\"") && own.contains("fo:font-style=\"italic\""), "{own}");
    }

    #[test]
    fn the_margins_of_the_page() {
        let f = format();
        let p = particulars();
        let header = docx_margin("hdr", Some(&f.header.places), &f.header, &f, &p);
        roxmltree::Document::parse(&header).unwrap();
        assert!(header.contains("Wrath &amp; the hero") && header.contains("<w:caps/>"), "{header}");
        assert!(header.contains(" PAGE "));
        assert!(header.contains("w:pos=\"9360\""), "the text is six and a half inches wide");
        assert!(!docx_margin("hdr", None, &f.header, &f, &p).contains(" PAGE "), "the first page's is empty");

        // Two items at the left, joined; the number in roman; the chapter.
        let mut two = format();
        two.header.places.left = vec![Item::Author, Item::Title];
        two.header.places.center = vec![Item::Chapter];
        two.page.numbering = NumberStyle::RomanLower;
        let header = docx_margin("hdr", Some(&two.header.places), &two.header, &two, &p);
        assert!(header.contains("A. Scholar</w:t></w:r><w:r><w:rPr><w:caps/>"), "{header}");
        assert!(header.contains("> · </w:t>"), "{header}");
        assert!(header.contains(" PAGE ") && !header.contains("\\*"), "the section says the style: {header}");
        assert!(docx_page(&two, false).contains("<w:pgNumType w:fmt=\"lowerRoman\"/>"));
        assert!(header.contains(" STYLEREF \"heading 1\" "), "{header}");

        let mut anonymous = two.clone();
        anonymous.title.anonymous = true;
        assert!(
            !docx_margin("hdr", Some(&anonymous.header.places), &anonymous.header, &anonymous, &p).contains("Scholar")
        );
    }

    #[test]
    fn the_margins_of_writer() {
        let mut f = format();
        f.header.alternate = true;
        f.header.even = Some(Sides { left: vec![Item::PageNumber], right: vec![Item::Chapter], ..Default::default() });
        f.page.numbering = NumberStyle::Roman;
        let styles = odt_styles(
            "<office:document-styles><office:styles></office:styles><office:automatic-styles></office:automatic-styles><office:master-styles></office:master-styles></office:document-styles>",
            &f,
            &particulars(),
        );
        assert!(styles.contains("<style:header><text:p text:style-name=\"GkHeader\">WRATH &amp; THE HERO<text:tab/><text:tab/><text:page-number text:select-page=\"current\" style:num-format=\"I\">"), "{styles}");
        assert!(
            styles.contains("<style:header-left><text:p text:style-name=\"GkHeader\"><text:page-number"),
            "{styles}"
        );
        assert!(
            styles.contains(
                "<text:chapter text:display=\"name\" text:outline-level=\"1\"/></text:p></style:header-left>"
            ),
            "{styles}"
        );
        assert!(styles.contains("style:num-format=\"I\" style:print-orientation"), "{styles}");
        // Not on the first page: a master page of its own without the header.
        assert!(styles.contains("<style:master-page style:name=\"Standard\" style:page-layout-name=\"Mpm2\" style:next-style-name=\"Following\"></style:master-page>"), "{styles}");
    }

    #[test]
    fn replacing_styles_in_the_pattern_of_writer() {
        let mut s = String::from(
            "<office:styles><style:style style:name=\"Standard\" style:family=\"paragraph\" style:class=\"text\" />\
             <style:style style:name=\"Quotations\" style:family=\"paragraph\"><style:paragraph-properties fo:margin-left=\"1in\"/></style:style>\
             </office:styles>",
        );
        replace_style(&mut s, "Quotations", "<style:style style:name=\"Quotations\" new=\"1\"/>");
        replace_style(&mut s, "Standard", "<style:style style:name=\"Standard\" new=\"2\"/>");
        replace_style(&mut s, "Bibliography", "<style:style style:name=\"Bibliography\" new=\"3\"/>");
        assert_eq!(
            s,
            "<office:styles><style:style style:name=\"Standard\" new=\"2\"/>\
             <style:style style:name=\"Quotations\" new=\"1\"/>\
             <style:style style:name=\"Bibliography\" new=\"3\"/></office:styles>"
        );
    }

    #[test]
    fn a_font_that_is_missing() {
        let f = format();
        let installed = vec!["Liberation Serif".to_owned(), "DejaVu Sans".to_owned()];
        assert_eq!(substitute(&f, &installed).as_deref(), Some("Liberation Serif"));
        assert_eq!(substitute(&f, &["times new roman".to_owned()]), None);
        assert_eq!(substitute(&f, &[]), None);
    }
}
