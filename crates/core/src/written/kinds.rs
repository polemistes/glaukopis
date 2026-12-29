//! What files of other kinds than the PDF ask of the kinds of paragraph and of words by their ids: a web page, LaTeX,
//! Markdown and what comes in from any file. A kind is its name and what its document says of it
//! ([`glaukopis_document::kinds`]), and nothing in the program asks which it is but these files, which come behind all else: they
//! have a quotation, a block of lines, a block of code and a list of words that are explained, and nothing says yet of a
//! kind that it is one of those there.
//!
//! A kind that is not here is as the nearest that it is based on which is. Word and Writer ask none of this as they are made: a
//! style there is called what the document calls the kind. But one is known by these names where such a file comes in.

use glaukopis_document::kinds::{CAPTION, CAPTION_NUMBER, Family, OwnKind, Point, TABLE_CAPTION, way_of};

/// What a kind is in a file.
#[derive(Debug, Clone, Copy)]
pub struct InFiles {
    pub id: &'static str,
    pub family: Family,
    /// How paragraphs of it that stand together are put there: `lines` (a line block), `quote` (a block quote), `list`,
    /// `code`, `glossary` (a description list), `none` (each a paragraph of its own); `words` for a kind of words.
    pub group: &'static str,
    /// The name of its style; empty where the program that writes the file sets it, as lists are.
    pub style: &'static str,
    /// Whether it may stand on words too, as a speaker and a direction may.
    pub words: bool,
}

const fn paragraphs(id: &'static str, group: &'static str, style: &'static str) -> InFiles {
    InFiles { id, family: Family::Paragraph, group, style, words: false }
}

const fn on_words(id: &'static str, style: &'static str) -> InFiles {
    InFiles { words: true, ..paragraphs(id, "none", style) }
}

const fn words(id: &'static str, style: &'static str) -> InFiles {
    InFiles { family: Family::Words, group: "words", ..paragraphs(id, "words", style) }
}

pub const IN_FILES: &[InFiles] = &[
    paragraphs("text", "none", "Body Text"),
    paragraphs("quote", "quote", "Block Text"),
    paragraphs("epigraph", "none", "Epigraph"),
    paragraphs("attribution", "none", "Attribution"),
    paragraphs("line", "lines", "Line"),
    on_words("speaker", "Speaker"),
    on_words("direction", "Stage Direction"),
    paragraphs("scene", "none", "Scene Heading"),
    paragraphs("action", "none", "Action"),
    paragraphs("character", "none", "Character"),
    paragraphs("dialogue", "none", "Dialogue"),
    paragraphs("parenthetical", "none", "Parenthetical"),
    paragraphs("transition", "none", "Transition"),
    paragraphs("headword", "glossary", "Headword"),
    paragraphs("gloss", "glossary", "Gloss"),
    paragraphs(Point::Sign.kind(), "list", ""),
    paragraphs(Point::Number.kind(), "list", ""),
    paragraphs(Point::Tick.kind(), "list", ""),
    paragraphs(CAPTION, "none", "Caption"),
    paragraphs(TABLE_CAPTION, "none", "Table Caption"),
    paragraphs("code", "code", "Source Code"),
    paragraphs("break", "none", "Section Break"),
    paragraphs("draft", "none", ""),
    words("foreign", "Foreign"),
    words("title", "Title of a Work"),
    words("term", "Term"),
    words("mention", "Mention"),
    words(CAPTION_NUMBER, "Caption Number"),
];

/// What a kind is by its own id; nothing of one that is not among them.
pub fn in_files(id: &str) -> Option<&'static InFiles> {
    IN_FILES.iter().find(|kind| kind.id == id)
}

/// What a kind of a document is, or the nearest that it is based on which is among them; as the ordinary text where none is.
pub fn nearest(id: &str, own: &[OwnKind]) -> &'static InFiles {
    way_of(id, own).find_map(in_files).unwrap_or(&IN_FILES[0])
}

/// The kind whose style a name is.
pub fn of_style(name: &str) -> Option<&'static InFiles> {
    let name = name.trim();
    IN_FILES.iter().find(|kind| !kind.style.is_empty() && kind.style.eq_ignore_ascii_case(name))
}

/// The name of a style made of what a kind is called: letters, digits and single spaces, which Word and Writer both know.
pub fn style_name(name: &str) -> String {
    let cleaned: String = name.chars().map(|c| if c.is_alphanumeric() { c } else { ' ' }).collect();
    let words: Vec<&str> = cleaned.split_whitespace().collect();
    let joined = words.join(" ");
    let out: String = joined.chars().take(60).collect();
    if out.is_empty() { "Kind".into() } else { out }
}

#[cfg(test)]
mod tests {
    use super::*;
    use glaukopis_document::fixtures::all_kinds;

    #[test]
    fn names_of_styles() {
        assert_eq!(style_name("  Letter (old) / 2 "), "Letter old 2");
        assert_eq!(style_name("!!!"), "Kind");
    }

    #[test]
    fn a_kind_is_in_a_file_what_the_nearest_is_that_it_is_based_on() {
        let k = |id: &str, based_on: &str| OwnKind { id: id.into(), based_on: based_on.into(), ..Default::default() };
        let own: Vec<OwnKind> = all_kinds()
            .into_iter()
            .chain([k("letter", "text"), k("canto", "line"), k("saying", "epigraph"), k("k", "numbered"), k("odd", "")])
            .collect();
        let group = |id: &str| nearest(id, &own).group;
        assert_eq!(["quote", "canto", "saying", "k"].map(group), ["quote", "lines", "none", "list"]);
        for text in ["letter", "odd", "nothing", "text"] {
            assert_eq!(nearest(text, &own).id, "text", "{text}");
        }
        assert_eq!(nearest("quote", &[]).id, "text", "one that the document does not have is as its text");
        assert_eq!(of_style(" block text ").map(|kind| kind.id), Some("quote"));
        assert!(of_style("").is_none() && of_style("Quotation").is_none());
    }

    /// No style is called as that of a part of a document is, which would be one style for two things.
    #[test]
    fn no_style_is_for_two_things() {
        let mut names: Vec<&str> = IN_FILES.iter().map(|kind| kind.style).filter(|style| !style.is_empty()).collect();
        names.extend(glaukopis_document::parts::CATALOGUE.iter().map(|part| part.style));
        let count = names.len();
        names.sort();
        names.dedup();
        assert_eq!(names.len(), count);
    }
}
