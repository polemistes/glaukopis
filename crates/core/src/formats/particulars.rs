//! What a document says of itself, as its header, its footer and the
//! properties of its file are made from it, and what the writers of the
//! other kinds of file must know of it beside its format.

use super::kinds::OwnKind;
use super::{Case, Item};

/// What the header, the footer and the properties of the file are made from.
#[derive(Debug, Clone, Default)]
pub struct Particulars {
    pub title: String,
    pub subtitle: String,
    pub authors: Vec<String>,
    pub editors: Vec<String>,
    pub translators: Vec<String>,
    /// The date the document carries, as words.
    pub date: Option<String>,
    pub language: Option<String>,
    /// The notes at the foot of the page are those that were set against the
    /// format, which has its notes at the end: they are lettered, to be told
    /// from the numbered ones.
    pub lettered_footnotes: bool,
    /// Text flows around something in the document.
    pub flows: bool,
    /// The document has tables.
    pub tables: bool,
    /// The kinds of paragraph and of words that are the writer's own, which the document carries.
    pub own_kinds: Vec<OwnKind>,
    /// Words of the document have a ground that is set in it (ADR 0116): LaTeX is given a command for it.
    pub grounds: bool,
    /// The colours behind words, each with a style of its own, where the document is written for Word or Writer.
    pub highlights: std::collections::BTreeSet<String>,
}

impl Particulars {
    /// The words an item of the header or the footer stands for, where it
    /// stands for words the document has: the title, the authors, the
    /// editors, the translators, the date, words of one's own; trimmed,
    /// without their case. None for the page number and the chapter, which
    /// each target sets itself, and where the words would be empty.
    /// LaTeX, Word and Writer all take their words from here.
    pub fn words(&self, item: &Item) -> Option<String> {
        let words = match item {
            Item::Title => self.title.clone(),
            Item::Subtitle => self.subtitle.clone(),
            Item::Author => self.authors.join(", "),
            Item::Editor => self.editors.join(", "),
            Item::Translator => self.translators.join(", "),
            Item::Date => self.date.clone().unwrap_or_default(),
            Item::Text { text } => text.clone(),
            Item::PageNumber | Item::Chapter => return None,
        };
        let words = words.trim();
        (!words.is_empty()).then(|| words.to_owned())
    }

    /// The words of an item with capitals already in them where the margin
    /// asks for capitals, for a target that sets them as plain text. Small
    /// capitals are left to a target that can set them.
    pub fn words_cased(&self, item: &Item, case: Case) -> Option<String> {
        let words = self.words(item)?;
        Some(if case == Case::Upper { words.to_uppercase() } else { words })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_words_of_the_items_are_worked_out_once() {
        let p = Particulars {
            title: "Wrath".into(),
            authors: vec!["A. Scholar".into(), "B. Other".into()],
            date: Some("1 May".into()),
            ..Default::default()
        };
        assert_eq!(p.words(&Item::Title).as_deref(), Some("Wrath"));
        assert_eq!(p.words(&Item::Author).as_deref(), Some("A. Scholar, B. Other"));
        assert_eq!(p.words(&Item::Date).as_deref(), Some("1 May"));
        assert_eq!(p.words(&Item::PageNumber), None, "each target sets the number itself");
        assert_eq!(p.words_cased(&Item::Title, Case::Upper).as_deref(), Some("WRATH"));
        assert_eq!(p.words_cased(&Item::Title, Case::Smallcaps).as_deref(), Some("Wrath"));
        assert_eq!(p.words(&Item::Text { text: "  R&D ".into() }).as_deref(), Some("R&D"));
        assert_eq!(p.words(&Item::Text { text: "   ".into() }), None);
    }

    #[test]
    fn the_editors_and_the_translators_are_items_as_the_authors_are() {
        let p = Particulars {
            editors: vec!["B. Editor".into()],
            translators: vec!["C. One".into(), "D. Other".into()],
            ..Default::default()
        };
        assert_eq!(p.words(&Item::Editor).as_deref(), Some("B. Editor"));
        assert_eq!(p.words(&Item::Translator).as_deref(), Some("C. One, D. Other"));
        assert_eq!(p.words(&Item::Author), None, "no author, no words");
    }
}
