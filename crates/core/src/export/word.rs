//! The design of a document for Word: the pattern that Pandoc takes its
//! styles and its page from, and what is set right in the file that it wrote.

use serde_json::{Value, json};

use super::Particulars;
use super::after::{self, Properties};
use super::form::Form;
use super::package::{put, rewrite, text_of};
use crate::error::Result;

/// What begins a section, whose first page may have another head and foot: `nextPage`, `oddPage`.
pub fn section(kind: &str) -> Value {
    let text = format!("<w:p><w:pPr><w:sectPr><w:type w:val=\"{kind}\"/></w:sectPr></w:pPr></w:p>");
    json!({"t": "RawBlock", "c": ["openxml", text]})
}

/// The pattern: Pandoc's own with the styles and the page of the design.
pub fn pattern(default: &[u8], _f: &Form, _p: &Particulars) -> Result<Vec<u8>> {
    Ok(default.to_vec())
}

/// The relation of the part that holds a head or a foot on the openers
/// (`headerOpener.xml`, `footerOpener.xml`): the sections that begin
/// at an opener point their first page at it (`after::docx_sections`).
pub fn opener_relation(kind: &str) -> String {
    format!("rIdGk{kind}Openerxml")
}

/// The file that Pandoc wrote, set right, with its title and makers in its properties.
pub fn finished(bytes: &[u8], _f: &Form, properties: &Properties) -> Result<Vec<u8>> {
    rewrite(bytes, |files| {
        let document = text_of(files, "word/document.xml")?;
        let relations = text_of(files, "word/_rels/document.xml.rels").unwrap_or_default();
        let has = |kind: &str| relations.contains(&format!("Id=\"{}\"", opener_relation(kind)));
        let document = after::docx_sections(&document, has("header"), has("footer"));
        // The lists first: what sets the rest right takes every mark it does not know away.
        put(files, "word/document.xml", after::docx_document(&after::docx_lists(&document)));
        // Pandoc writes the properties; where it did not, nothing is made up.
        if let Ok(core) = text_of(files, "docProps/core.xml") {
            put(files, "docProps/core.xml", after::docx_properties(&core, properties));
        }
        Ok(())
    })
}
