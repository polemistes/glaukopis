//! The ground of words: the colour behind them, a highlight.
//! A mark of words as bold and italic are, with the colour it holds, and
//! set in every kind of document wherever it stands: in a text, in a note at
//! the foot, in what is said of a figure, in a cell of a table. The writers
//! set it about everything else that is said of the words (`pandoc.rs`,
//! `grounded`).

use super::{Document, Inline};

/// The mark of the ground of words, as the interface keeps it: `{ "value": "#ffe066" }`.
pub const GROUND: &str = "ground";

/// The colour of a marker, for words of which it is only known that they are highlighted.
pub const MARKER: &str = "#ffe066";

fn in_line(line: &[Inline]) -> bool {
    line.iter().any(|inline| match inline {
        Inline::Text { marks, .. } => marks.contains_key(GROUND),
        Inline::Footnote { content, .. } => in_line(content),
        _ => false,
    })
}

/// The colour behind some words, its six digits in small letters, as their
/// marks have it; nothing where they have none or what they have is no colour.
pub fn ground_of(marks: &std::collections::BTreeMap<String, serde_json::Value>) -> Option<String> {
    marks
        .get(GROUND)
        .and_then(|v| v.get("value"))
        .and_then(serde_json::Value::as_str)
        .filter(|c| c.len() == 7 && c.starts_with('#') && c[1..].chars().all(|d| d.is_ascii_hexdigit()))
        .map(|c| c[1..].to_ascii_lowercase())
}

/// Whether any words of a document have a ground: for what a target must be told before it can set one.
pub fn has_grounds(doc: &Document) -> bool {
    let mut found = false;
    doc.walk(&mut |_| {}, &mut |line| found = found || in_line(line));
    found
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::super::{Block, Section};
    use super::*;

    fn words(ground: bool) -> Vec<Inline> {
        let mut marks = std::collections::BTreeMap::new();
        if ground {
            marks.insert(GROUND.to_owned(), json!({ "value": "#ffe066" }));
        }
        vec![Inline::Text { text: "marked".into(), marks }]
    }

    fn document(content: Vec<Inline>) -> Document {
        Document {
            sections: vec![Section { blocks: vec![Block::paragraph(content)], ..Default::default() }],
            ..Default::default()
        }
    }

    #[test]
    fn a_document_is_asked_whether_any_of_its_words_have_a_ground() {
        assert!(has_grounds(&document(words(true))));
        assert!(!has_grounds(&document(words(false))));
        // In a note at the foot too.
        let note = vec![Inline::Footnote { content: words(true), place: None }];
        assert!(has_grounds(&document(note)));
    }
}
