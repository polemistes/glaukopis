//! The design of a document for Word: the pattern that Pandoc takes its
//! styles from, and what is set right in the file that it wrote.
//!
//! Pandoc is given the styles (`styles.rs`) and nothing else. Everything that
//! it does not know of is done in the file it wrote: names, tables, lists and
//! verse as the styles have them (`right.rs`), the contents and the signs of
//! lists (`lists.rs`), and the sections of the document with their pages,
//! heads and feet (`margins.rs`). What it has to know for that is said in the
//! text in remarks, such as `<!--gk:table stand=left within=false-->`
//! (`export/placing.rs`), which are taken away again here.

mod edits;
mod lists;
mod margins;
mod right;
mod styles;

use serde_json::{Value, json};

use super::Particulars;
use super::after::{self, Properties};
use super::form::{Form, PageNumbering};
use super::package::{put, rewrite, text_of};
use crate::error::Result;

const W: &str = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

/// The room at each side of what stands in a table that only holds things together, in points.
pub const LAYOUT_SIDES: f64 = 2.85;

/// What stands in the text where a section begins, in a paragraph that is
/// taken away again (`margins.rs`): how it does, `nextPage` or `oddPage`,
/// and what it is, which is no word of Word's own.
fn mark(kind: &str, what: &str) -> String {
    format!("<w:p><w:pPr><w:sectPr gk=\"{what}\"><w:type w:val=\"{kind}\"/></w:sectPr></w:pPr></w:p>")
}

fn block(text: String) -> Value {
    json!({"t": "RawBlock", "c": ["openxml", text]})
}

/// What begins a section whose first page may have another head and foot: `nextPage`, `oddPage`.
pub fn section(kind: &str) -> Value {
    block(mark(kind, "opener"))
}

/// What begins a section with nothing at the head and the foot of its pages.
pub fn quiet(kind: &str) -> Value {
    block(mark(kind, "quiet"))
}

/// What begins a page as any other, with a section or without one (`margins.rs`).
pub fn page() -> Value {
    block(mark("nextPage", "page"))
}

/// What follows that where the pages are numbered otherwise from an element on: a section, whose pages are numbered
/// so (`margins.rs`).
pub fn numbers(numbering: PageNumbering) -> Vec<Value> {
    vec![block(mark("nextPage", &margins::numbers_said(numbering)))]
}

/// A length in the twentieths of a point that Word counts in.
fn twips(points: f64) -> i64 {
    (points * 20.0).round() as i64
}

/// The id of a style in Word, from its name: its letters and digits, as
/// Word makes them ("Scene Heading" is `SceneHeading`).
fn style_id(name: &str) -> String {
    name.chars().filter(|c| c.is_alphanumeric()).collect()
}

/// What the style of the name over a contents or another list is called, so
/// deep: a name of our own, as it has to be found by it (`margins.rs`), and
/// Word calls its own styles otherwise in each language.
fn unlisted(level: u8) -> String {
    if level <= 1 { "Heading Contents".into() } else { format!("Heading Contents {level}") }
}

/// The pattern: Pandoc's own with the styles and the page of the design.
pub fn pattern(default: &[u8], f: &Form, p: &Particulars) -> Result<Vec<u8>> {
    let styles = styles::styles(f, p.language.as_deref(), &p.highlights);
    rewrite(default, |files| {
        let said = match f.plain {
            true => styles::named_alone(&text_of(files, "word/styles.xml")?, f, &p.highlights),
            false => styles.xml.clone(),
        };
        put(files, "word/styles.xml", said);
        let document = text_of(files, "word/document.xml")?;
        let begins = document.rfind("<w:sectPr").unwrap_or(document.len());
        let ends = document[begins..].find("</w:body>").map_or(document.len(), |n| begins + n);
        let page = format!("<w:sectPr>{}</w:sectPr>", margins::page(f));
        put(files, "word/document.xml", format!("{}{page}{}", &document[..begins], &document[ends..]));
        Ok(())
    })
}

/// The file that Pandoc wrote, set right, with its title and makers in its properties.
pub fn finished(bytes: &[u8], f: &Form, properties: &Properties, p: &Particulars) -> Result<Vec<u8>> {
    let styles = styles::styles(f, None, &p.highlights);
    rewrite(bytes, |files| {
        let document = text_of(files, "word/document.xml")?;
        let document = right::by_their_style(&right::fields(&lists::placed(&document)));
        // The notes that stand beside the text are text boxes there, and none of Word's.
        let (document, notes) = match text_of(files, "word/footnotes.xml") {
            Ok(notes) if f.notes.beside.is_some() => right::notes_beside(&document, &right::fields(&notes), f),
            _ => (document, None),
        };
        if let Some(notes) = notes {
            put(files, "word/footnotes.xml", notes);
        }
        let document = right::document(&document, f, &styles.fixed);
        let document = lists::filled(&document, f);
        let document = lists::own_pages(&lists::own_links(&document));
        let (document, parts) = margins::sections(&document, f, &styles.before, p.lettered_footnotes);
        put(files, "word/document.xml", super::boxes::moved(&document));
        margins::add(files, &parts)?;
        if let Ok(settings) = text_of(files, "word/settings.xml") {
            put(files, "word/settings.xml", margins::settings(&settings, f));
        }
        if let Some(numbering) = text_of(files, "word/numbering.xml").ok().filter(|_| !f.plain) {
            put(files, "word/numbering.xml", lists::numbering(&numbering, f));
        }
        if let Ok(notes) = text_of(files, "word/footnotes.xml") {
            put(files, "word/footnotes.xml", right::notes(&right::fields(&notes), f, &styles.fixed));
        }
        // Pandoc writes the properties; where it did not, nothing is made up.
        if let Ok(core) = text_of(files, "docProps/core.xml") {
            put(files, "docProps/core.xml", after::docx_properties(&core, properties));
        }
        if let Ok(custom) = text_of(files, "docProps/custom.xml") {
            put(files, "docProps/custom.xml", right::custom(&custom));
        }
        Ok(())
    })
}
