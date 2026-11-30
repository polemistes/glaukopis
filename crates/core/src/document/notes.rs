//! Where the notes stand, in the document the core writes as Typst.
//!
//! The format says whether notes stand at the foot of the page or at the end
//! of the text; a single note may be set to stand at the other place. Notes
//! at the end, those made by the reference style among them, become a mark
//! in the text and are gathered under a heading at the end, before the
//! bibliography. Notes at the foot of the page are left as notes.
//!
//! The notes that stand where the format has them are numbered. Those that
//! were set against it are lettered, so that the two are told apart: for the
//! notes at the foot of the page that is done by the opening of the document
//! (`formats/typst.rs`), for the notes at the end it is done here.
//!
//! Done after the citations are made. For the documents Pandoc writes, the
//! same is done by `resources/pandoc/notes.lua`, and the two are held to
//! each other by `export::both_ways`.

use serde_json::{Value, json};

/// a, b, … z, aa, ab, …
fn letters(mut n: usize) -> String {
    let mut out = Vec::new();
    while n > 0 {
        let r = (n - 1) % 26;
        out.push(b'a' + r as u8);
        n = (n - 1 - r) / 26;
    }
    out.reverse();
    String::from_utf8(out).unwrap_or_default()
}

struct Taken {
    at_end: bool,
    notes: Vec<Value>,
}

impl Taken {
    fn mark(&self, n: usize) -> String {
        if self.at_end { n.to_string() } else { letters(n) }
    }

    /// The note goes to the end, and its mark stands where it stood.
    fn take(&mut self, content: Value) -> Value {
        self.notes.push(content);
        json!({"t": "Superscript", "c": [{"t": "Str", "c": self.mark(self.notes.len())}]})
    }

    /// From the top down, so that a note that has been set to a place is
    /// met in what holds it, before it is met as a note.
    fn walk(&mut self, value: &mut Value) {
        match value {
            Value::Array(items) => {
                for item in items.iter_mut() {
                    match item["t"].as_str() {
                        Some("Span") if item["c"][1][0]["t"] == "Note" => {
                            let classes = item["c"][0][1].as_array().cloned().unwrap_or_default();
                            if classes.iter().any(|c| c == "gk-note-end") {
                                let content = item["c"][1][0]["c"].take();
                                *item = self.take(content);
                            } else if classes.iter().any(|c| c == "gk-note-foot") {
                                *item = item["c"][1][0].take();
                            } else {
                                self.walk(item);
                            }
                        }
                        Some("Note") if self.at_end => {
                            let content = item["c"].take();
                            *item = self.take(content);
                        }
                        _ => self.walk(item),
                    }
                }
            }
            Value::Object(map) => {
                for (_, inner) in map.iter_mut() {
                    self.walk(inner);
                }
            }
            _ => {}
        }
    }
}

/// Puts the notes of a document where they stand: `at_end` where the format
/// has them at the end, under `title`.
pub fn place(blocks: &mut Vec<Value>, title: &str, at_end: bool) {
    let mut taken = Taken { at_end, notes: Vec::new() };
    for block in blocks.iter_mut() {
        // A block is no note itself: what it holds is gone through.
        if let Some(held) = block.get_mut("c") {
            taken.walk(held);
        }
    }
    if taken.notes.is_empty() {
        return;
    }
    let mut body = Vec::new();
    for (i, note) in std::mem::take(&mut taken.notes).into_iter().enumerate() {
        let mark = json!({"t": "Str", "c": format!("{}.", taken.mark(i + 1))});
        let mut inner = match note {
            Value::Array(inner) => inner,
            _ => Vec::new(),
        };
        match inner.first_mut() {
            Some(first) if first["t"] == "Para" || first["t"] == "Plain" => {
                if let Some(content) = first["c"].as_array_mut() {
                    content.insert(0, json!({"t": "Space"}));
                    content.insert(0, mark);
                }
            }
            _ => inner.insert(0, json!({"t": "Para", "c": [mark]})),
        }
        body.extend(inner);
    }
    let at = blocks
        .iter()
        .position(|b| {
            (b["t"] == "Header" && b["c"][1][0] == "bibliography") || (b["t"] == "Div" && b["c"][0][0] == "refs")
        })
        .unwrap_or(blocks.len());
    let heading = json!({"t": "Header", "c": [1, ["notes", ["unnumbered"], []], [{"t": "Str", "c": title}]]});
    let list = json!({"t": "Div", "c": [["gk-notes", [], []], body]});
    blocks.splice(at..at, [heading, list]);
}

#[cfg(test)]
mod tests {
    use super::*;

    fn note(words: &str) -> Value {
        json!({"t": "Note", "c": [{"t": "Para", "c": [{"t": "Str", "c": words}]}]})
    }

    fn held(class: &str, words: &str) -> Value {
        json!({"t": "Span", "c": [["", [class], []], [note(words)]]})
    }

    #[test]
    fn letters_go_on_after_z() {
        assert_eq!(letters(1), "a");
        assert_eq!(letters(26), "z");
        assert_eq!(letters(27), "aa");
        assert_eq!(letters(28), "ab");
    }

    #[test]
    fn notes_at_the_end_are_gathered_before_the_bibliography() {
        let mut blocks = vec![
            json!({"t": "Para", "c": [{"t": "Str", "c": "One"}, note("first"), held("gk-note-foot", "kept")]}),
            json!({"t": "BlockQuote", "c": [{"t": "Para", "c": [{"t": "Cite", "c": [[], [note("cited")]]}]}]}),
            json!({"t": "Header", "c": [1, ["bibliography", ["unnumbered"], []], []]}),
            json!({"t": "Div", "c": [["refs", [], []], []]}),
        ];
        place(&mut blocks, "Notes", true);
        assert_eq!(blocks.len(), 6);
        let first = &blocks[0]["c"];
        assert_eq!(first[1], json!({"t": "Superscript", "c": [{"t": "Str", "c": "1"}]}));
        // The one set to the foot of the page is a note still.
        assert_eq!(first[2], note("kept"));
        assert_eq!(blocks[1]["c"][0]["c"][0]["c"][1][0]["c"][0]["c"], "2");
        assert_eq!(
            blocks[2],
            json!({"t": "Header", "c": [1, ["notes", ["unnumbered"], []], [{"t": "Str", "c": "Notes"}]]})
        );
        assert_eq!(blocks[3]["c"][0][0], "gk-notes");
        let body = blocks[3]["c"][1].as_array().unwrap();
        assert_eq!(body.len(), 2);
        assert_eq!(body[0]["c"], json!([{"t": "Str", "c": "1."}, {"t": "Space"}, {"t": "Str", "c": "first"}]));
        assert_eq!(body[1]["c"][0]["c"], "2.");
        assert_eq!(blocks[4]["c"][1][0], "bibliography");
    }

    #[test]
    fn a_note_set_to_the_end_is_lettered_where_the_others_stand_at_the_foot() {
        let mut blocks = vec![json!({"t": "Para", "c": [note("stays"), held("gk-note-end", "goes")]})];
        place(&mut blocks, "Notes", false);
        assert_eq!(blocks[0]["c"][0], note("stays"));
        assert_eq!(blocks[0]["c"][1]["c"][0]["c"], "a");
        assert_eq!(blocks[2]["c"][1][0]["c"][0]["c"], "a.");
        // Nothing is added where no note goes to the end.
        let mut blocks = vec![json!({"t": "Para", "c": [note("stays")]})];
        place(&mut blocks, "Notes", false);
        assert_eq!(blocks.len(), 1);
    }
}
