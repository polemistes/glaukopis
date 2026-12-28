//! How a number is written before a heading, an item, a figure or a note.
//!
//! It is said by an example: `1.`, `a)`, `§ 1.1`, `Chapter I`, `@figure 1.`.
//! A `1`, an `a`, an `A`, an `i` or an `I` that stands alone is a number in
//! that form, an `*` one of the signs notes had before they were numbered;
//! a letter within a word is a letter. Of several numbers the last is that
//! of the thing itself and those before it of what it stands under. `@` and
//! a name is the word for it in the language of the document; what stands after
//! an `@` and is no such name is as it was written, with its `@`. The window reads
//! them by the same rule (`src/lib/document/words.ts`), and what each comes to is held
//! for both by `tests/named-words.json`.
//!
//! What those numbers are is kept by [`Counted`] as one goes through the
//! document: an element of a level or an other part is counted with those of
//! its id, from 1 again in each element of the level said (`again`), and
//! through the whole where none is said, or where it stands in none of those.
//! The numbers before its own are those of what it stands in, written as they
//! are there.

use std::collections::HashMap;
use std::sync::Arc;

use serde::Serialize;

use glaukopis_base::{i18n, roman};
use glaukopis_document::numberings::IN_LETTERS;

/// So deep are elements counted in a document that has no levels.
const DEEP: usize = 6;

/// How far the elements of a document are counted, and what is written of each number.
#[derive(Default)]
pub struct Counted {
    /// How many there have been of an id, or of a label, in each element in
    /// which they begin again; in none where they do not, or stand in none.
    ids: HashMap<(Arc<str>, Option<usize>), u32>,
    /// The number of each element that has one, as it is written there, by its place in the row: `2`, `A`.
    written: HashMap<usize, String>,
    /// In a document with no levels: how far each depth is counted, and at which the last was not.
    n: [u32; DEEP],
    without: [bool; DEEP],
}

impl Counted {
    /// The next number of what has this id, in the element where it begins
    /// again, or through the whole; nought, and nothing counted, where it does not count.
    pub fn next(&mut self, id: &str, within: Option<usize>, counts: bool) -> u32 {
        let n = self.ids.entry((id.into(), within)).or_default();
        *n += u32::from(counts);
        if counts { *n } else { 0 }
    }

    /// Keeps the number of an element as it is written, for what stands in it.
    pub fn keep(&mut self, element: usize, number: &str) {
        self.written.insert(element, number.to_owned());
    }

    /// The number of an element as it is written, where it has one.
    pub fn written(&self, element: usize) -> Option<&str> {
        self.written.get(&element).map(String::as_str)
    }

    /// In a document with no levels: the numbers of an element so deep, 1 for what is right under the document.
    pub fn deeper(&mut self, depth: usize, counts: bool) -> Vec<u32> {
        let depth = depth.clamp(1, DEEP);
        self.n[depth - 1] += u32::from(counts);
        self.without[depth - 1] = !counts;
        self.n[depth..].fill(0);
        self.without[depth..].fill(false);
        (0..depth).map(|n| if self.without[n] { 0 } else { self.n[n] }).collect()
    }
}

/// One piece of an example.
#[derive(Debug, Clone, PartialEq)]
enum Part {
    Words(String),
    Number(char),
}

/// A number as it is written before something, read from its example.
#[derive(Debug, Clone, PartialEq)]
pub struct Sign(Vec<Part>);

/// What a sign comes to for one thing.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize)]
pub struct Written {
    /// As it stands before the thing: `Figure 2.`. Empty where nothing does, as of an image that is called by the
    /// count in its caption.
    pub whole: String,
    /// As it is called elsewhere: `Figure 2`.
    pub called: String,
    /// The number alone: `2`.
    pub number: String,
    /// Of a count, and of an image, a table or a formula that one calls: what it counts, as the writer calls that.
    #[serde(skip_serializing_if = "String::is_empty")]
    pub label: String,
}

impl Sign {
    pub fn read(example: &str, language: Option<&str>) -> Sign {
        let chars: Vec<char> = example.chars().collect();
        let mut parts = Vec::new();
        let mut words = String::new();
        let alone = |i: usize| {
            let beside = |c: Option<&char>| c.is_some_and(|c| c.is_alphanumeric());
            !beside(i.checked_sub(1).and_then(|b| chars.get(b))) && !beside(chars.get(i + 1))
        };
        let mut i = 0;
        while i < chars.len() {
            let c = chars[i];
            if c == '@' {
                let after: String = chars[i + 1..].iter().take_while(|c| is_of_name(**c)).collect();
                let name = name_in(&after);
                if !name.is_empty() {
                    i += 1 + name.chars().count();
                    words.push_str(&word(name, language));
                    continue;
                }
            }
            i += 1;
            if matches!(c, '1' | 'a' | 'A' | 'i' | 'I' | '*') && alone(i - 1) {
                if !words.is_empty() {
                    parts.push(Part::Words(std::mem::take(&mut words)));
                }
                parts.push(Part::Number(c));
            } else {
                words.push(c);
            }
        }
        if !words.is_empty() {
            parts.push(Part::Words(words));
        }
        Sign(parts)
    }

    /// What stands before its number, how that is written, by an example of it, and what stands after it; where it has
    /// no number all of it stands before. For who writes the numbers of a list itself, which has one.
    pub fn parts(&self) -> (String, Option<char>, String) {
        let at = self.0.iter().position(|part| matches!(part, Part::Number(_)));
        let words = |parts: &[Part]| {
            parts
                .iter()
                .filter_map(|part| if let Part::Words(words) = part { Some(words.as_str()) } else { None })
                .collect()
        };
        match at.map(|at| (at, &self.0[at])) {
            Some((at, Part::Number(form))) => (words(&self.0[..at]), Some(*form), words(&self.0[at + 1..])),
            _ => (words(&self.0), None, String::new()),
        }
    }

    /// Words with those in them that are said by a name after `@`, in the language of the document.
    pub fn words(said: &str, language: Option<&str>) -> String {
        let mut out = String::new();
        let mut rest = said;
        while let Some(at) = rest.find('@') {
            out.push_str(&rest[..at]);
            let name = &rest[at + 1..];
            let name = name_in(&name[..name.find(|c| !is_of_name(c)).unwrap_or(name.len())]);
            if name.is_empty() {
                out.push('@');
            } else {
                out.push_str(&word(name, language));
            }
            rest = &rest[at + 1 + name.len()..];
        }
        out + rest
    }

    /// How the last number in an example is written, `1`, `a`, `A`, `i` or `I`: that of the thing itself, in
    /// `@figure 1.1.`. Nothing where there is none, or where it is a sign, `*`.
    pub fn last_form(example: &str) -> Option<char> {
        let sign = Sign::read(example, None);
        let numbers = sign.numbers();
        let written = sign.write(&vec![1; numbers]);
        written.number.chars().last().filter(|form| matches!(form, '1' | 'a' | 'A' | 'i' | 'I'))
    }

    /// How many numbers there are in it.
    pub(super) fn numbers(&self) -> usize {
        self.0.iter().filter(|p| matches!(p, Part::Number(_))).count()
    }

    /// The same for what has no more than so many numbers: without those of
    /// what it does not stand under, and the words that follow each of them.
    pub(super) fn of_no_more(&self, numbers: usize) -> Sign {
        let less = self.numbers().saturating_sub(numbers.max(1));
        let is_number = |p: &&Part| matches!(p, Part::Number(_));
        let nth = |n: usize| self.0.iter().enumerate().filter(|(_, p)| is_number(p)).nth(n).map(|p| p.0);
        match (nth(0), nth(less)) {
            (Some(first), Some(kept)) => Sign(self.0[..first].iter().chain(&self.0[kept..]).cloned().collect()),
            _ => self.clone(),
        }
    }

    /// Written with its own number last, and before it the numbers of what it
    /// stands in as they are written there, the nearest last. Where it asks for
    /// more than are given, those before that are left out with the words after them.
    pub(super) fn write_with(&self, before: &[&str], own: u32) -> Written {
        let asked = self.numbers().saturating_sub(1);
        let sign = if before.len() < asked { self.of_no_more(before.len() + 1) } else { self.clone() };
        let mut given = before[before.len().saturating_sub(sign.numbers().saturating_sub(1))..].iter();
        let last = sign.0.iter().rposition(|p| matches!(p, Part::Number(_)));
        let first = sign.0.iter().position(|p| matches!(p, Part::Number(_)));
        let mut out = Written::default();
        for (n, part) in sign.0.iter().enumerate() {
            let words = match part {
                Part::Words(words) => words.clone(),
                Part::Number(form) if Some(n) == last => number(*form, own),
                Part::Number(_) => given.next().map(|n| (*n).to_owned()).unwrap_or_default(),
            };
            out.whole.push_str(&words);
            if first.is_some_and(|f| f <= n) && last.is_some_and(|l| n <= l) {
                out.number.push_str(&words);
            }
        }
        out.called = out.whole.trim_end_matches(['.', ':', ' ', '\u{a0}']).to_owned();
        out
    }

    /// Written for the numbers given: that of the thing last, and before it
    /// those of what it stands under, the nearest last. Where more are given
    /// than are asked for, the nearest are taken.
    pub(crate) fn write(&self, numbers: &[u32]) -> Written {
        let asked = self.numbers();
        let mut given = numbers[numbers.len().saturating_sub(asked)..].iter();
        let first = self.0.iter().position(|p| matches!(p, Part::Number(_)));
        let last = self.0.iter().rposition(|p| matches!(p, Part::Number(_)));
        let mut out = Written::default();
        for (n, part) in self.0.iter().enumerate() {
            let words = match part {
                Part::Words(words) => words.clone(),
                Part::Number(form) => given.next().map(|n| number(*form, *n)).unwrap_or_default(),
            };
            out.whole.push_str(&words);
            if first.is_some_and(|f| f <= n) && last.is_some_and(|l| n <= l) {
                out.number.push_str(&words);
            }
        }
        out.called = out.whole.trim_end_matches(['.', ':', ' ', '\u{a0}']).to_owned();
        out
    }
}

/// Whether a letter may stand in a name after an `@`: `list-of-figures`.
fn is_of_name(c: char) -> bool {
    c.is_alphabetic() || c == '-'
}

/// The name in such letters after each other: a hyphen after the last word is none of it, as in `@figure-1`.
fn name_in(letters: &str) -> &str {
    letters.trim_end_matches('-')
}

/// What a thing is called in the language of the document, or in English where that has no word for it: `figure`. What is
/// no such name stays as it was written.
fn word(name: &str, language: Option<&str>) -> String {
    let message = format!("document-{name}");
    let said = i18n::term(language, &message).or_else(|| i18n::term(None, &message));
    said.unwrap_or_else(|| format!("@{name}"))
}

/// A number in a form. One that is too large for letters is in figures, whatever its form.
fn number(form: char, n: impl Into<u64>) -> String {
    let n: u64 = n.into();
    match form {
        'i' | 'I' | 'a' | 'A' if n > IN_LETTERS as u64 => n.to_string(),
        'i' => roman::of(n as u32),
        'I' => roman::of(n as u32).to_uppercase(),
        // a … z, aa, bb …
        'a' | 'A' if n > 0 => {
            let letter = char::from(form as u8 + ((n - 1) % 26) as u8);
            String::from(letter).repeat(((n - 1) / 26 + 1) as usize)
        }
        '*' if n > 0 => {
            const SIGNS: [char; 4] = ['*', '†', '‡', '§'];
            let sign = SIGNS[((n - 1) % 4) as usize];
            String::from(sign).repeat(((n - 1) / 4 + 1) as usize)
        }
        _ => n.to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn written(example: &str, numbers: &[u32]) -> String {
        Sign::read(example, Some("en")).write(numbers).whole
    }

    #[test]
    fn a_number_is_written_as_its_example() {
        assert_eq!(written("1.", &[3]), "3.");
        assert_eq!(written("a)", &[28]), "bb)");
        assert_eq!(written("(I)", &[14]), "(XIV)");
        assert_eq!(written("§ 1.a", &[2, 4]), "§ 2.d");
        assert_eq!(written("*", &[6]), "††");
        assert_eq!(written("•", &[6]), "•");
        // A letter within a word is no number.
        assert_eq!(written("Chapter 1", &[7]), "Chapter 7");
        assert_eq!(written("Kapittel i", &[7]), "Kapittel vii");
    }

    /// The window is held to the same (`src/lib/document/words.test.ts`).
    #[test]
    fn a_word_after_an_at_is_one_of_the_document_or_stays_as_it_was_written() {
        let said = include_str!("../../../../tests/named-words.json");
        let said: Vec<[String; 3]> = serde_json::from_str(said).unwrap();
        for [written, language, comes_to] in &said {
            assert_eq!(&Sign::words(written, Some(language)), comes_to, "{written} in {language}");
            assert_eq!(&Sign::read(written, Some(language)).write(&[1]).whole, comes_to, "{written} in {language}");
        }
    }

    /// The window writes them by the same (`src/lib/util/number-forms.ts`), as those of the notes that stand apart.
    #[test]
    fn a_number_is_written_in_its_form_as_the_window_writes_it() {
        let said = include_str!("../../../../tests/number-forms.json");
        let said: Vec<(char, u64, String)> = serde_json::from_str(said).unwrap();
        said.iter().for_each(|(form, n, comes_to)| assert_eq!(&number(*form, *n), comes_to));
    }

    #[test]
    fn of_several_numbers_the_nearest_are_taken() {
        assert_eq!(written("1.1", &[4, 2, 3]), "2.3");
        assert_eq!(written("1", &[4, 2, 3]), "3");
        // What stands under nothing numbered has no number there.
        assert_eq!(written("1.1", &[3]), "3.");
        // Where it is to have no sign of that either, the sign is another.
        let of = |example: &str, numbers: &[u32]| {
            Sign::read(example, Some("en")).of_no_more(numbers.len()).write(numbers).whole
        };
        assert_eq!(of("Chapter I.1.", &[3]), "Chapter 3.");
        assert_eq!((of("1.1.a", &[4, 2]).as_str(), of("1.1", &[4, 2, 3]).as_str()), ("4.b", "2.3"));
        assert_eq!((of("@figure 1", &[]).as_str(), of("•", &[]).as_str()), ("Figure ", "•"));
    }

    #[test]
    fn each_id_is_counted_by_itself_and_from_1_again_where_it_is_said() {
        let mut of = Counted::default();
        assert_eq!([of.next("chapter", None, true), of.next("chapter", Some(3), true)], [1, 1]);
        assert_eq!([of.next("chapter", Some(3), false), of.next("chapter", Some(3), true)], [0, 2]);
        assert_eq!([of.next("chapter", None, true), of.next("appendix", None, true)], [2, 1]);
        // Where the document has no levels, everything goes by its depth alone.
        let deep: Vec<String> = [1, 2, 2, 1, 3, 9].map(|n| format!("{:?}", of.deeper(n, true))).into();
        assert_eq!(deep, ["[1]", "[1, 1]", "[1, 2]", "[2]", "[2, 0, 1]", "[2, 0, 1, 0, 0, 1]"]);
    }

    #[test]
    fn the_numbers_before_its_own_are_written_as_they_are_where_it_stands() {
        let with = |example: &str, before: &[&str], own| Sign::read(example, Some("en")).write_with(before, own).whole;
        assert_eq!(with("1.1", &["A"], 1), "A.1");
        assert_eq!(with("§ 1.1", &["I", "2"], 3), "§ 2.3");
        assert_eq!(with("Chapter 1", &["II"], 4), "Chapter 4");
        // Where it stands in nothing with a number, its own alone.
        assert_eq!(with("1.1.", &[], 2), "2.");
        assert_eq!(Sign::read("1.1", None).write_with(&["iv"], 2).number, "iv.2");
    }

    #[test]
    fn a_thing_is_called_by_its_sign_without_what_ends_it() {
        let w = Sign::read("@figure 1.1. ", Some("nb")).write(&[2, 3]);
        assert_eq!((w.whole.as_str(), w.called.as_str(), w.number.as_str()), ("Figur 2.3. ", "Figur 2.3", "2.3"));
        let w = Sign::read("(1)", None).write(&[9]);
        assert_eq!((w.called.as_str(), w.number.as_str()), ("(9)", "9"));
    }
}
