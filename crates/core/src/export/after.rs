//! What is set right in a document for a word processor after Pandoc has
//! written it.
//!
//! Pandoc sets every table and every equation in the middle, and gives a
//! table of Writer no lines. Where that is not what is wanted, what it
//! writes is marked (`document/placing.rs`) with a remark in the XML, such
//! as `<!--gk:table stand=left within=false-->`, which says of what follows
//! what is to be known; here the remark is read, what follows is set right,
//! and the remark is removed.

use super::form::Form;
use super::package::xml;

/// What a file of Word or Writer says of itself outside its pages: its
/// title and who made it. Pandoc is given neither for these, so that it
/// sets no title block of its own at the head of the document (the core
/// writes the title page where the template puts it, ADR 0055); they are
/// written into the file's properties here instead.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Properties {
    pub title: String,
    pub creators: Vec<String>,
}

/// An element of the properties given a text: where Pandoc wrote it empty,
/// or wrote it as an empty element, or did not write it at all, in which
/// case it is put before `close`. One that holds a text of its own is left.
fn property(xml_text: &str, tag: &str, value: &str, close: &str) -> String {
    let value = value.trim();
    if value.is_empty() {
        return xml_text.to_owned();
    }
    let (open, end, empty) = (format!("<{tag}>"), format!("</{tag}>"), format!("<{tag}/>"));
    let text = xml(value);
    if let Some(start) = xml_text.find(&open) {
        let inner = start + open.len();
        if let Some(stop) = xml_text[inner..].find(&end).map(|e| inner + e) {
            if xml_text[inner..stop].trim().is_empty() {
                return format!("{}{text}{}", &xml_text[..inner], &xml_text[stop..]);
            }
            return xml_text.to_owned();
        }
    }
    if xml_text.contains(&empty) {
        return xml_text.replacen(&empty, &format!("{open}{text}{end}"), 1);
    }
    match xml_text.rfind(close) {
        Some(at) => format!("{}{open}{text}{end}{}", &xml_text[..at], &xml_text[at..]),
        None => xml_text.to_owned(),
    }
}

/// The lists Pandoc makes, the contents and the lists of figures and of
/// tables, moved from the head of the document, where Pandoc puts them, to
/// where the template places them, which the core marked (`<!--gk:toc-->`,
/// `<!--gk:lof-->`, `<!--gk:lot-->`). A list without its mark stays where
/// Pandoc put it; a mark without its list goes. `found` are the lists as
/// they stand, by name, with where each begins and ends.
fn placed_lists(text: &str, mut found: Vec<(&'static str, usize, usize)>) -> String {
    found.sort_by_key(|(_, start, _)| *start);
    let mut out = text.to_owned();
    let mut lists: Vec<(&str, String)> = Vec::new();
    // From the last, so that where the others stand does not move.
    for (name, start, end) in found.into_iter().rev() {
        if !out.contains(&format!("<!--gk:{name}-->")) {
            continue;
        }
        lists.push((name, out[start..end].to_owned()));
        out.replace_range(start..end, "");
    }
    for (name, list) in lists {
        out = out.replacen(&format!("<!--gk:{name}-->"), &list, 1);
    }
    for name in ["toc", "lof", "lot"] {
        out = out.replace(&format!("<!--gk:{name}-->"), "");
    }
    out
}

/// The lists of a document of Writer: each an element of its own.
pub fn odt_lists(xml: &str) -> String {
    let mut found = Vec::new();
    for (name, tag) in
        [("toc", "text:table-of-content"), ("lof", "text:illustration-index"), ("lot", "text:table-index")]
    {
        let (open, close) = (format!("<{tag}"), format!("</{tag}>"));
        // The element itself, not one whose name begins as its does (`…-source`).
        let start = xml
            .match_indices(&open)
            .map(|(i, _)| i)
            .find(|&i| matches!(xml.as_bytes().get(i + open.len()), Some(b' ' | b'>' | b'/')));
        if let Some(start) = start
            && let Some(end) = xml[start..].find(&close).map(|i| start + i + close.len())
        {
            found.push((name, start, end));
        }
    }
    placed_lists(xml, found)
}

/// The contents of a page of the web, which Pandoc writes as a `nav` at the head of the body.
pub fn html_lists(html: &str) -> String {
    let mut found = Vec::new();
    if let Some(start) = html.find("<nav id=\"TOC\"")
        && let Some(end) = html[start..].find("</nav>").map(|i| start + i + "</nav>".len())
    {
        found.push(("toc", start, end));
    }
    placed_lists(html, found)
}

/// The properties of a document of Word (`docProps/core.xml`) with its title and its makers.
pub fn docx_properties(core: &str, p: &Properties) -> String {
    let close = "</cp:coreProperties>";
    let core = property(core, "dc:title", &p.title, close);
    property(&core, "dc:creator", &p.creators.join("; "), close)
}

/// The properties of a document of Writer (`meta.xml`) with its title and its makers.
pub fn odt_properties(meta: &str, p: &Properties) -> String {
    let close = "</office:meta>";
    let creators = p.creators.join("; ");
    let meta = property(meta, "dc:title", &p.title, close);
    let meta = property(&meta, "meta:initial-creator", &creators, close);
    property(&meta, "dc:creator", &creators, close)
}

/// A remark, and where it ends.
struct Remark<'a> {
    start: usize,
    end: usize,
    what: &'a str,
    said: &'a str,
}

fn next_remark(xml: &str, from: usize) -> Option<Remark<'_>> {
    let start = from + xml[from..].find("<!--gk:")?;
    let end = start + xml[start..].find("-->")? + 3;
    let inner = &xml[start + 7..end - 3];
    let (what, said) = inner.split_once(' ').unwrap_or((inner, ""));
    Some(Remark { start, end, what, said })
}

/// What a remark says of something, as `stand=left`.
fn said<'a>(remark: &'a str, of: &str) -> Option<&'a str> {
    remark.split_whitespace().find_map(|part| part.strip_prefix(of)?.strip_prefix('='))
}

fn side(remark: &str, within: bool) -> &'static str {
    match said(remark, "stand") {
        _ if within => "center",
        Some("left") => "left",
        Some("right") => "right",
        _ => "center",
    }
}

/// The styles that Writer is given with the text: of the lines of tables,
/// of what holds things beside each other, of equations at a side.
fn odt_styles(format: &Form) -> String {
    let r = &format.ruled;
    let line = |is: bool, width: f64| {
        if is { format!("{:.4}in solid {}", width / 72.0, r.line_colour) } else { "none".to_owned() }
    };
    let (top, under, between, side) = (
        line(r.top, r.outer_width),
        line(r.head, r.line_width),
        line(r.rows, r.line_width),
        line(r.sides || r.columns, r.line_width),
    );
    let cell = |name: &str, over: &str, below: &str| {
        format!(
            "<style:style style:name=\"{name}\" style:family=\"table-cell\"><style:table-cell-properties \
             fo:padding-top=\"0.03in\" fo:padding-bottom=\"0.03in\" fo:padding-left=\"0.06in\" fo:padding-right=\"0.06in\" \
             fo:border-top=\"{over}\" fo:border-bottom=\"{below}\" fo:border-left=\"{side}\" fo:border-right=\"{side}\"/>\
             </style:style>"
        )
    };
    let mut s = String::new();
    // A cell among others; the headings; the first row where there are no headings; the last; one row alone.
    s.push_str(&cell("GkCell", &between, &between));
    s.push_str(&cell("GkCellHead", &top, &under));
    s.push_str(&cell("GkCellFirst", &top, &between));
    s.push_str(&cell("GkCellLast", &between, &top));
    s.push_str(&cell("GkCellOnly", &top, &top));
    s.push_str(
        "<style:style style:name=\"GkRow\" style:family=\"table\"><style:table-properties style:rel-width=\"100%\" \
         table:align=\"center\" fo:margin-top=\"0.17in\" fo:margin-bottom=\"0.17in\" style:may-break-between-rows=\"false\"/>\
         </style:style>\
         <style:style style:name=\"GkRowColumn\" style:family=\"table-column\"><style:table-column-properties \
         style:rel-column-width=\"1*\"/></style:style>\
         <style:style style:name=\"GkRowRow\" style:family=\"table-row\"><style:table-row-properties \
         fo:keep-together=\"always\"/></style:style>",
    );
    for (name, foot) in [("GkRowCellTop", "top"), ("GkRowCellBottom", "bottom")] {
        s.push_str(&format!(
            "<style:style style:name=\"{name}\" style:family=\"table-cell\"><style:table-cell-properties \
             style:vertical-align=\"{foot}\" fo:padding=\"0.04in\" fo:border=\"none\"/></style:style>"
        ));
    }
    for (name, to) in [("GkFormulaLeft", "left"), ("GkFormulaRight", "right")] {
        s.push_str(&format!(
            "<style:style style:name=\"{name}\" style:family=\"graphic\" style:parent-style-name=\"Formula\">\
             <style:graphic-properties style:vertical-pos=\"middle\" style:vertical-rel=\"text\" \
             style:horizontal-pos=\"{to}\" style:horizontal-rel=\"paragraph-content\" style:wrap=\"none\"/></style:style>"
        ));
    }
    s
}

/// The text of a document of Writer, with its tables and equations as they
/// are to be.
pub fn odt_content(xml: &str, format: &Form) -> String {
    let mut text = String::with_capacity(xml.len() + 4096);
    let mut at = 0;
    // The styles of the tables that stand elsewhere than in the middle, by their names.
    let mut stands: Vec<(String, &'static str)> = Vec::new();
    while let Some(remark) = next_remark(xml, at) {
        text.push_str(&xml[at..remark.start]);
        at = remark.end;
        let within = said(remark.said, "within") == Some("true");
        let to = side(remark.said, within);
        let rest = &xml[at..];
        match remark.what {
            "table" => {
                let Some(open) = rest.find("<table:table ") else { continue };
                let Some(close) = rest[open..].find("</table:table>").map(|c| open + c) else { continue };
                // A table within a cell of this one would end it too soon:
                // Pandoc writes none, since a cell of ours holds paragraphs.
                let table = &rest[open..close];
                if let Some(name) = table.split("table:style-name=\"").nth(1).and_then(|s| s.split('"').next()) {
                    stands.push((name.to_owned(), to));
                }
                text.push_str(&rest[..open]);
                text.push_str(&ruled(table));
                at += close;
            }
            "equation" => {
                let Some(found) = rest.find("draw:style-name=\"fr2\"") else { continue };
                text.push_str(&rest[..found]);
                let name = if to == "left" { "GkFormulaLeft" } else { "GkFormulaRight" };
                text.push_str(&format!("draw:style-name=\"{name}\""));
                at += found + "draw:style-name=\"fr2\"".len();
            }
            _ => {}
        }
    }
    text.push_str(&xml[at..]);

    // Where the tables stand is said in their styles.
    for (name, to) in stands {
        let open = format!("<style:style style:name=\"{name}\" style:family=\"table\">");
        if let Some(start) = text.find(&open)
            && let Some(end) = text[start..].find("</style:style>").map(|e| start + e)
        {
            let style = text[start..end].replace("table:align=\"center\"", &format!("table:align=\"{to}\""));
            text.replace_range(start..end, &style);
        }
    }
    let styles = odt_styles(format);
    if let Some(end) = text.find("</office:automatic-styles>") {
        text.insert_str(end, &styles);
    } else if let Some(empty) =
        text.find("<office:automatic-styles />").or_else(|| text.find("<office:automatic-styles/>"))
    {
        let close = text[empty..].find('>').map(|c| empty + c + 1).unwrap_or(empty);
        text.replace_range(empty..close, &format!("<office:automatic-styles>{styles}</office:automatic-styles>"));
    } else if let Some(body) = text.find("<office:body>") {
        text.insert_str(body, &format!("<office:automatic-styles>{styles}</office:automatic-styles>"));
    }
    text
}

/// A table of Writer with the cells of each row named by where the row
/// stands in the table, so that the lines are where they belong.
fn ruled(table: &str) -> String {
    let headings = table.contains("<table:table-header-rows>");
    let rows = table.matches("<table:table-row").count();
    let body_rows = rows - if headings { table_header_rows(table) } else { 0 };
    let mut out = String::with_capacity(table.len() + 256);
    let mut seen_in_body = 0usize;
    let mut rest = table;
    while let Some(start) = rest.find("<table:table-row") {
        let end = rest[start..].find("</table:table-row>").map(|e| start + e + 18).unwrap_or(rest.len());
        out.push_str(&rest[..start]);
        let row = &rest[start..end];
        if row.contains("table:style-name=\"TableHeaderRowCell\"") {
            out.push_str(&row.replace("table:style-name=\"TableHeaderRowCell\"", "table:style-name=\"GkCellHead\""));
        } else {
            seen_in_body += 1;
            let first = seen_in_body == 1 && !headings;
            let last = seen_in_body == body_rows;
            let name = match (first, last) {
                (true, true) => "GkCellOnly",
                (true, false) => "GkCellFirst",
                (false, true) => "GkCellLast",
                (false, false) => "GkCell",
            };
            out.push_str(&row.replace("table:style-name=\"TableRowCell\"", &format!("table:style-name=\"{name}\"")));
        }
        rest = &rest[end..];
    }
    out.push_str(rest);
    out
}

fn table_header_rows(table: &str) -> usize {
    match (table.find("<table:table-header-rows>"), table.find("</table:table-header-rows>")) {
        (Some(a), Some(b)) if a < b => table[a..b].matches("<table:table-row").count(),
        _ => 0,
    }
}

/// A plain new page of Writer, as the converter writes it.
const ODT_PAGE_BREAK: &str = "<text:p text:style-name=\"Pagebreak\"/>";
/// The paragraph that brings the pages of a look in Writer (`reference::odt_look_mark`).
const ODT_LOOK: &str = "<text:p text:style-name=\"GkLook";

/// The paragraphs that bring the pages of a look in Writer (ADR 0059) begin
/// a page themselves: a plain new page beside one would leave a page empty,
/// and is let go; and one at the end of the text, which would begin an
/// empty page, is let go too.
pub fn odt_looks(xml: &str) -> String {
    let mut out = String::with_capacity(xml.len());
    let mut rest = xml;
    while let Some(at) = rest.find(ODT_LOOK) {
        let Some(len) = rest[at..].find("/>").map(|e| e + 2) else { break };
        let mark = &rest[at..at + len];
        let mut before = &rest[..at];
        while let Some(b) = before.trim_end().strip_suffix(ODT_PAGE_BREAK) {
            before = b;
        }
        let mut after = &rest[at + len..];
        while let Some(a) = after.trim_start().strip_prefix(ODT_PAGE_BREAK) {
            after = a;
        }
        out.push_str(before);
        if !after.trim_start().starts_with("</office:text>") {
            out.push_str(mark);
        }
        rest = after;
    }
    out.push_str(rest);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_pages_of_a_look_in_writer_are_begun_once() {
        let look = "<text:p text:style-name=\"GkLook12345678\"/>";
        let page = ODT_PAGE_BREAK;
        let xml = format!(
            "<office:text><text:p>A</text:p>{page}\n{look}\n{page}<text:h>B</text:h>{look}{page}\n</office:text>"
        );
        assert_eq!(odt_looks(&xml), format!("<office:text><text:p>A</text:p>{look}<text:h>B</text:h>\n</office:text>"));
    }

    #[test]
    fn the_lists_are_moved_from_the_head_to_their_marks() {
        let odt = "<office:text><text:table-of-content><text:table-of-content-source text:outline-level=\"3\">\
                   </text:table-of-content-source><text:index-body/></text:table-of-content>\
                   <text:p text:style-name=\"Title\">Wrath</text:p><!--gk:toc--><text:p>Text</text:p></office:text>";
        let out = odt_lists(odt);
        let title = out.find("Wrath").unwrap();
        let contents = out.find("<text:table-of-content>").unwrap();
        assert!(title < contents && contents < out.find(">Text<").unwrap(), "{out}");
        assert!(out.ends_with("</text:table-of-content><text:p>Text</text:p></office:text>"), "{out}");

        let html = "<body><nav id=\"TOC\" role=\"doc-toc\"><ul><li>One</li></ul></nav><div class=\"gk-front\">W</div>\
                    <!--gk:toc--><h1>One</h1></body>";
        let out = html_lists(html);
        assert_eq!(
            out,
            "<body><div class=\"gk-front\">W</div><nav id=\"TOC\" role=\"doc-toc\"><ul><li>One</li></ul></nav><h1>One</h1></body>"
        );
    }

    #[test]
    fn the_properties_are_given_the_title_and_the_makers() {
        let p =
            Properties { title: "Wrath & the hero".into(), creators: vec!["A. Scholar".into(), "B. Reader".into()] };
        let ns = "xmlns:cp=\"http://schemas.openxmlformats.org/package/2006/metadata/core-properties\" \
                  xmlns:dc=\"http://purl.org/dc/elements/1.1/\"";
        // As Pandoc writes them when it is given no title and no author: empty.
        let core = format!(
            "<cp:coreProperties {ns}><dc:title>\n</dc:title><dc:creator>\n</dc:creator>\
             <cp:keywords>wrath</cp:keywords></cp:coreProperties>"
        );
        let out = docx_properties(&core, &p);
        roxmltree::Document::parse(&out).unwrap();
        assert!(out.contains("<dc:title>Wrath &amp; the hero</dc:title>"), "{out}");
        assert!(out.contains("<dc:creator>A. Scholar; B. Reader</dc:creator>"), "{out}");
        assert!(out.contains("<cp:keywords>wrath</cp:keywords>"), "{out}");
        // Not written at all, or written empty: put in. One with a text of its own: left.
        let bare = format!("<cp:coreProperties {ns}><dc:title/></cp:coreProperties>");
        let out = docx_properties(&bare, &p);
        roxmltree::Document::parse(&out).unwrap();
        assert!(out.contains("<dc:title>Wrath &amp; the hero</dc:title>") && out.contains("<dc:creator>"), "{out}");
        let own = format!("<cp:coreProperties {ns}><dc:title>Its own</dc:title></cp:coreProperties>");
        assert!(docx_properties(&own, &p).contains("<dc:title>Its own</dc:title>"));
        // Nothing to say: nothing said.
        assert_eq!(docx_properties(&core, &Properties::default()), core);

        let meta = "<office:document-meta xmlns:office=\"urn:oasis:names:tc:opendocument:xmlns:office:1.0\" \
                    xmlns:dc=\"http://purl.org/dc/elements/1.1/\" xmlns:meta=\"urn:oasis:names:tc:opendocument:xmlns:meta:1.0\">\
                    <office:meta><dc:title>\n</dc:title><meta:initial-creator>\n</meta:initial-creator>\
                    <dc:creator>\n</dc:creator></office:meta></office:document-meta>";
        let out = odt_properties(meta, &p);
        roxmltree::Document::parse(&out).unwrap();
        assert!(out.contains("<dc:title>Wrath &amp; the hero</dc:title>"), "{out}");
        assert!(out.contains("<meta:initial-creator>A. Scholar; B. Reader</meta:initial-creator>"), "{out}");
        assert!(out.contains("<dc:creator>A. Scholar; B. Reader</dc:creator>"), "{out}");
    }

    #[test]
    fn a_table_of_writer_has_its_lines_and_its_place() {
        let cell = |style: &str| {
            format!("<table:table-cell table:style-name=\"{style}\"><text:p>x</text:p></table:table-cell>")
        };
        let row = |style: &str| format!("<table:table-row>{}</table:table-row>", cell(style));
        let xml = format!(
            "<office:automatic-styles><style:style style:name=\"fr2\" style:family=\"graphic\"/>\
             <style:style style:name=\"Table1\" style:family=\"table\"><style:table-properties table:align=\"center\" /></style:style>\
             <style:style style:name=\"Table2\" style:family=\"table\"><style:table-properties table:align=\"center\" /></style:style>\
             </office:automatic-styles><office:body><!--gk:table stand=right within=false rules=horizontal-->\
             <table:table table:name=\"Table1\" table:style-name=\"Table1\"><table:table-header-rows>{}</table:table-header-rows>{}{}{}</table:table>\
             <!--gk:table stand=left within=false rules=horizontal--><table:table table:name=\"Table2\" table:style-name=\"Table2\">{}</table:table>\
             <!--gk:equation stand=left--><draw:frame draw:style-name=\"fr2\"/><draw:frame draw:style-name=\"fr2\"/></office:body>",
            row("TableHeaderRowCell"),
            row("TableRowCell"),
            row("TableRowCell"),
            row("TableRowCell"),
            row("TableRowCell"),
        );
        let out = odt_content(&xml, &Form::default());
        assert!(!out.contains("<!--gk"), "{out}");
        let names: Vec<&str> =
            out.split("<table:table-cell table:style-name=\"").skip(1).map(|s| s.split('"').next().unwrap()).collect();
        assert_eq!(names, ["GkCellHead", "GkCell", "GkCell", "GkCellLast", "GkCellOnly"]);
        assert!(
            out.contains("style:name=\"Table1\" style:family=\"table\"><style:table-properties table:align=\"right\"")
        );
        assert!(
            out.contains("style:name=\"Table2\" style:family=\"table\"><style:table-properties table:align=\"left\"")
        );
        assert_eq!(out.matches("draw:style-name=\"GkFormulaLeft\"").count(), 1);
        assert_eq!(out.matches("draw:style-name=\"fr2\"").count(), 1);
        assert!(out.contains("style:name=\"GkCellHead\"") && out.contains("style:name=\"GkRowCellBottom\""));
        assert!(out.find("style:name=\"GkRow\"").unwrap() < out.find("</office:automatic-styles>").unwrap());
    }
}
