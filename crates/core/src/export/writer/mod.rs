//! The design of a document for Writer: the pattern that Pandoc takes its
//! styles and its pages from (`styles.rs`, `pages.rs`), and what is set right
//! in the text that it wrote (`content.rs`, `tables.rs`).

mod content;
mod formulas;
mod pages;
mod styles;
mod tables;

use serde_json::{Value, json};

use super::Particulars;
use super::after::{self, Properties};
use super::form::{Form, PageNumbering};
use super::package::{put, put_bytes, rewrite, text_of, xml};
use crate::error::Result;

/// What begins a page that an element of the first level has, where that has another head or foot than the rest:
/// a remark, by which the paragraph that comes next is told to begin it. Nothing where it has none, and then
/// it is a page as another.
pub fn opener(f: &Form) -> Vec<Value> {
    if pages::opener_differs(f) { vec![remark("opener")] } else { Vec::new() }
}

/// What begins a page at the right.
pub fn right(_f: &Form) -> Vec<Value> {
    vec![remark("right")]
}

/// What begins a page with neither head nor foot, a title page or a dedication; and one at the right. Nothing
/// where no page has any.
pub fn quiet(f: &Form) -> Vec<Value> {
    if pages::speaks(f) { vec![remark("quiet")] } else { Vec::new() }
}

pub fn quiet_right(f: &Form) -> Vec<Value> {
    if pages::speaks(f) { vec![remark("quiet-right")] } else { Vec::new() }
}

/// What follows that where the pages are numbered otherwise from an element on: the paragraph that comes next begins
/// the usual pages of those numbered so, from the number said there (`numbers <form> <from, or 0> <shown, 1 or 0>`).
pub fn numbers(numbering: PageNumbering) -> Vec<Value> {
    let PageNumbering { numbers, from, shown } = numbering;
    vec![remark(&format!("numbers {numbers:?} {} {}", from.unwrap_or(0), u8::from(shown)))]
}

fn remark(what: &str) -> Value {
    json!({"t": "RawBlock", "c": ["opendocument", format!("<!--gk:{what}-->")]})
}

/// The pattern: Pandoc's own with the styles and the pages of the design.
pub fn pattern(default: &[u8], f: &Form, p: &Particulars) -> Result<Vec<u8>> {
    rewrite(default, |files| {
        let said = styles::written(&text_of(files, "styles.xml")?, f, p);
        put(files, "styles.xml", said);
        Ok(())
    })
}

/// The file that Pandoc wrote, set right, with its title and makers in its properties.
pub fn finished(bytes: &[u8], f: &Form, properties: &Properties) -> Result<Vec<u8>> {
    rewrite(bytes, |files| {
        let formulas = formulas::found(files);
        let written = content::written(
            &content::notes_beside(&content::fields(&text_of(files, "content.xml")?), f),
            f,
            &formulas,
        )?;
        put(files, "content.xml", styles::with_lands(&written.content));
        formulas::set(files, f, &written.numbered);
        let mut said = text_of(files, "styles.xml")?;
        // The titles of the contents and of the lists look as the names they are, and the names that no contents
        // is to have as those beside them: but neither is a name to Writer.
        for (title, under) in &written.titles {
            let title = (styles::stored(title), *title);
            styles::replace(&mut said, "style:style", &title.0, &no_name(&title.0, title.1, under, f.ordinary()));
        }
        for under in &written.unlisted {
            let name = content::not_listed(under);
            styles::replace(
                &mut said,
                "style:style",
                &name,
                &no_name(&name, &name.replace("_20_", " "), under, f.ordinary()),
            );
        }
        put(files, "styles.xml", styles::with_lands(&said));
        if let Ok(meta) = text_of(files, "meta.xml") {
            put(files, "meta.xml", properties_of(&meta, properties));
        }
        settings(files);
        pictures(files, f);
        Ok(())
    })
}

/// The pictures at the heads and the feet of the pages, among the files of the document.
fn pictures(files: &mut Vec<(String, Vec<u8>)>, f: &Form) {
    let Ok(mut listed) = text_of(files, MANIFEST) else { return };
    for (name, of) in pages::pictures(f) {
        put_bytes(files, &name, &of.bytes);
        list(&mut listed, &name, &format!("image/{}", of.extension));
    }
    put(files, MANIFEST, listed);
}

/// The list of the files that the document is made of.
const MANIFEST: &str = "META-INF/manifest.xml";

/// Names a file in that list, where it is not.
fn list(listed: &mut String, name: &str, kind: &str) {
    if !listed.contains(&format!("\"{name}\""))
        && let Some(at) = listed.find("</manifest:manifest>")
    {
        let entry = format!("<manifest:file-entry manifest:media-type=\"{kind}\" manifest:full-path=\"{name}\"/>");
        listed.insert_str(at, &entry);
    }
}

/// The properties of a document of Writer (`meta.xml`) with its title and its makers.
///
/// What Pandoc is told and does not know of it writes there too, as if the
/// writer had said it: where the reference style is kept on this computer,
/// with the name of who uses it, and what its filters are told.
fn properties_of(meta: &str, p: &Properties) -> String {
    const TOLD: [&str; 9] = [
        "csl",
        "citation-style",
        "bibliography",
        "references",
        "suppress-bibliography",
        "link-citations",
        "link-bibliography",
        "nocite",
        "toc-title",
    ];
    const OPEN: &str = "<meta:user-defined";
    const CLOSE: &str = "</meta:user-defined>";
    let mut own = String::with_capacity(meta.len());
    let mut rest = meta;
    while let Some(at) = rest.find(OPEN) {
        own.push_str(&rest[..at]);
        let head = rest[at..].find('>').map_or(rest.len(), |end| at + end + 1);
        let end = match rest[..head].ends_with("/>") {
            true => head,
            false => rest[head..].find(CLOSE).map_or(rest.len(), |close| head + close + CLOSE.len()),
        };
        let name =
            rest[at..head].split("meta:name=\"").nth(1).and_then(|name| name.split('"').next()).unwrap_or_default();
        if !name.starts_with("gk-") && !TOLD.contains(&name) {
            own.push_str(&rest[at..end]);
        }
        rest = &rest[end..];
    }
    own.push_str(rest);
    let meta = own.as_str();
    let close = "</office:meta>";
    let creators = p.creators.join("; ");
    let meta = after::property(meta, "dc:title", &p.title, close);
    let meta = after::property(&meta, "meta:initial-creator", &creators, close);
    after::property(&meta, "dc:creator", &creators, close)
}

/// A style that looks as one of names and is none.
fn no_name(name: &str, shown: &str, under: &str, next: &str) -> String {
    format!(
        "<style:style style:name=\"{}\" style:display-name=\"{}\" style:family=\"paragraph\" \
         style:parent-style-name=\"{}\" style:next-style-name=\"{}\" style:default-outline-level=\"\" \
         style:class=\"index\"/>",
        xml(name),
        xml(shown),
        xml(under),
        xml(&styles::stored(next))
    )
}

/// How Writer sets the document where it has several ways, which Pandoc says nothing of: between two
/// paragraphs stands the greater of what is under the one and over the other, as on the pages, and not both;
/// what is over the first of a page stands there too.
fn settings(files: &mut Vec<(String, Vec<u8>)>) {
    const NAME: &str = "settings.xml";
    let item = |name: &str, is: bool| {
        format!("<config:config-item config:name=\"{name}\" config:type=\"boolean\">{is}</config:config-item>")
    };
    let items: String =
        [("AddParaTableSpacing", false), ("AddParaTableSpacingAtStart", true), ("TabsRelativeToIndent", true)]
            .map(|(name, is)| item(name, is))
            .concat();
    let said = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?><office:document-settings \
         xmlns:office=\"urn:oasis:names:tc:opendocument:xmlns:office:1.0\" \
         xmlns:config=\"urn:oasis:names:tc:opendocument:xmlns:config:1.0\" \
         xmlns:ooo=\"http://openoffice.org/2004/office\" office:version=\"1.3\"><office:settings>\
         <config:config-item-set config:name=\"ooo:configuration-settings\">{items}</config:config-item-set>\
         </office:settings></office:document-settings>"
    );
    let Ok(mut listed) = text_of(files, MANIFEST) else { return };
    list(&mut listed, NAME, "text/xml");
    put(files, MANIFEST, listed);
    put(files, NAME, said);
}
