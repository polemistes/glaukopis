//! What is set right in a file after Pandoc has written it that is the same
//! in several kinds: what it says of itself, and the lists that Pandoc puts at
//! its head. What is of Word or of Writer alone is with the rest of those
//! (`word/`, `writer/`).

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
pub(super) fn property(xml_text: &str, tag: &str, value: &str, close: &str) -> String {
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_lists_are_moved_from_the_head_to_their_marks() {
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
    }
}
