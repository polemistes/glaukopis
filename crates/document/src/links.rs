//! Which links may go into a document.

/// Whether a link may go into a document: to the web, to an address, or
/// within the document. Not `javascript:` and its like, which would run
/// where a web page made of the document is read.
pub fn safe_href(href: &str) -> bool {
    // As a browser reads it: without the spaces and the signs that are not written.
    let bare: String = href.chars().filter(|c| !c.is_ascii_control() && *c != ' ').collect();
    let Some((scheme, _)) = bare.split_once(':') else { return true };
    let is_scheme = scheme.chars().next().is_some_and(|c| c.is_ascii_alphabetic())
        && scheme.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '+' | '.' | '-'));
    !is_scheme || matches!(scheme.to_ascii_lowercase().as_str(), "http" | "https" | "mailto" | "ftp" | "doi")
}
