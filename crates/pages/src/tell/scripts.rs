//! Which scripts a document has letters of on its pages, and which letters: for choosing a font for one of them. All of it is
//! gone through, so it is asked where that is chosen, and never while one writes.

use std::collections::{BTreeMap, BTreeSet, HashSet};

use serde::{Deserialize, Serialize};
use unicode_segmentation::UnicodeSegmentation;

use crate::read::scripts;
use crate::set::book::Book;

/// The scripts that a font can be chosen for, each by the four letters that Unicode has for it, `Grek`.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct Scripts {
    /// Those that the document has letters of.
    pub used: Vec<ScriptUsed>,
    /// All there are.
    pub all: Vec<String>,
}

/// A script that a document has letters of.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ScriptUsed {
    pub script: String,
    /// The letters, each once, as they are printed, with what is over and under them.
    pub letters: Vec<String>,
}

pub fn of(book: &Book) -> Scripts {
    let mut seen: HashSet<String> = HashSet::new();
    let mut used: BTreeMap<&str, BTreeSet<String>> = BTreeMap::new();
    book.flow.texts(&mut |text| {
        for letter in text.ready.text.graphemes(true) {
            if seen.contains(letter) {
                continue;
            }
            seen.insert(letter.to_owned());
            if let Some(script) = scripts::code_of(letter) {
                used.entry(script).or_default().insert(letter.to_owned());
            }
        }
    });
    let used = used
        .into_iter()
        .map(|(script, letters)| ScriptUsed { script: script.to_owned(), letters: letters.into_iter().collect() });
    Scripts { used: used.collect(), all: scripts::all().iter().map(|script| (*script).to_owned()).collect() }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;
    use crate::read::reading_tests::{of as doc_of, read_in};
    use crate::set::flow_tests::small;
    use glaukopis_document::fixtures::{para, text};

    #[test]
    fn the_scripts_that_a_document_has_letters_of_are_told_with_the_letters() {
        let design = small(300.0, 200.0, json!({"text": {"font": "Literata"}}));
        let doc = doc_of(vec![para(vec![text("La λα, ω\u{314} λα: да 1 – да")])]);
        let of = of(&Book::new(read_in(&doc, &design, "chicago-author-date"), design));
        let used = |script: &str| of.used.iter().find(|of| of.script == script).map(|of| of.letters.concat());
        assert_eq!(used("Grek").as_deref(), Some("αλω\u{314}"));
        assert_eq!((used("Cyrl").as_deref(), used("Hebr")), (Some("ад"), None));
        assert!(of.used.iter().all(|of| of.script != "Zyyy" && of.script != "Zinh"), "{:?}", of.used);
        assert!(["Grek", "Hebr", "Thai", "Hani"].iter().all(|script| of.all.iter().any(|one| one == script)));
        assert!(of.all.len() > 150 && of.all.is_sorted(), "{:?}", of.all);
    }
}
