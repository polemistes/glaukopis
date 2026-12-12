//! How a number is written before a heading, an item, a figure or a note.
//!
//! It is said by an example: `1.`, `a)`, `§ 1.1`, `Chapter I`, `@figure 1.`.
//! A `1`, an `a`, an `A`, an `i` or an `I` that stands alone is a number in
//! that form, an `*` one of the signs notes had before they were numbered;
//! a letter within a word is a letter. Of several numbers the last is that
//! of the thing itself and those before it of what it stands under. `@` and
//! a name is the word for it in the language of the document.

use crate::document::term;
use crate::written::roman;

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
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Written {
    /// As it stands before the thing: `Figure 2.`.
    pub whole: String,
    /// As it is called elsewhere: `Figure 2`.
    pub called: String,
    /// The number alone: `2`.
    pub number: String,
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
                let name: String = chars[i + 1..].iter().take_while(|c| c.is_alphabetic() || **c == '-').collect();
                if !name.is_empty() {
                    i += 1 + name.chars().count();
                    words.push_str(&word(&name, language));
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

    /// Words with those in them that are said by a name after `@`, in the language of the document.
    pub fn words(said: &str, language: Option<&str>) -> String {
        let mut out = String::new();
        let mut rest = said;
        while let Some(at) = rest.find('@') {
            out.push_str(&rest[..at]);
            let name = &rest[at + 1..];
            let name = &name[..name.find(|c: char| !c.is_alphabetic() && c != '-').unwrap_or(name.len())];
            if name.is_empty() {
                out.push('@');
            } else {
                out.push_str(&word(name, language));
            }
            rest = &rest[at + 1 + name.len()..];
        }
        out + rest
    }

    /// How many numbers there are in it.
    pub fn numbers(&self) -> usize {
        self.0.iter().filter(|p| matches!(p, Part::Number(_))).count()
    }

    /// Written for the numbers given: that of the thing last, and before it
    /// those of what it stands under, the nearest last. Where more are given
    /// than are asked for, the nearest are taken.
    pub fn write(&self, numbers: &[u32]) -> Written {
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

/// What a thing is called in the language of the document: `figure`.
fn word(name: &str, language: Option<&str>) -> String {
    let message = format!("document-{name}");
    term(language, &message)
}

/// A number in a form.
fn number(form: char, n: u32) -> String {
    match form {
        'i' => roman::of(n),
        'I' => roman::of(n).to_uppercase(),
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

    #[test]
    fn of_several_numbers_the_nearest_are_taken() {
        assert_eq!(written("1.1", &[4, 2, 3]), "2.3");
        assert_eq!(written("1", &[4, 2, 3]), "3");
        // What stands under nothing numbered has no number there.
        assert_eq!(written("1.1", &[3]), "3.");
    }

    #[test]
    fn a_thing_is_called_by_its_sign_without_what_ends_it() {
        let w = Sign::read("@figure 1.1. ", Some("nb")).write(&[2, 3]);
        assert_eq!((w.whole.as_str(), w.called.as_str(), w.number.as_str()), ("Figur 2.3. ", "Figur 2.3", "2.3"));
        let w = Sign::read("(1)", None).write(&[9]);
        assert_eq!((w.called.as_str(), w.number.as_str()), ("(9)", "9"));
    }
}
