//! The design of a document for Writer: the pattern that Pandoc takes its
//! styles and its page from, and what is set right in the file that it wrote.

use serde_json::Value;

use super::Particulars;
use super::after::{self, Properties};
use super::form::Form;
use super::package::{put, rewrite, text_of};
use crate::error::Result;

/// What begins a page that may have another head and foot than the rest; nothing where none has.
pub fn opener(_f: &Form) -> Vec<Value> {
    Vec::new()
}

/// What begins a page at the right; nothing where that is as another.
pub fn right(_f: &Form) -> Vec<Value> {
    Vec::new()
}

/// The pattern: Pandoc's own with the styles and the page of the design.
pub fn pattern(default: &[u8], _f: &Form, _p: &Particulars) -> Result<Vec<u8>> {
    let page_break = "<style:style style:name=\"Pagebreak\" style:family=\"paragraph\" style:parent-style-name=\"Standard\">\
                      <style:paragraph-properties fo:break-before=\"page\"/></style:style>";
    rewrite(default, |files| {
        let mut styles = text_of(files, "styles.xml")?;
        if let Some(at) = styles.find("</office:styles>") {
            styles.insert_str(at, page_break);
        }
        put(files, "styles.xml", styles);
        Ok(())
    })
}

/// The file that Pandoc wrote, set right, with its title and makers in its properties.
pub fn finished(bytes: &[u8], f: &Form, properties: &Properties) -> Result<Vec<u8>> {
    rewrite(bytes, |files| {
        let content = text_of(files, "content.xml")?;
        put(files, "content.xml", after::odt_content(&after::odt_lists(&content), f));
        if let Ok(meta) = text_of(files, "meta.xml") {
            put(files, "meta.xml", after::odt_properties(&meta, properties));
        }
        Ok(())
    })
}
