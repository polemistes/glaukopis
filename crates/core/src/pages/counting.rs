//! How a number is written before a heading, an item, a figure or a note.
//!
//! It is said by an example: `1.`, `a)`, `§ 1.1`, `Chapter I`, `@figure 1.`.
//! A `1`, an `a`, an `A`, an `i` or an `I` that stands alone is a number in
//! that form, an `*` one of the signs notes had before they were numbered;
//! a letter within a word is a letter. Of several numbers the last is that
//! of the thing itself and those before it of what it stands under. `@` and
//! a name is the word for it in the language of the document.
//!
//! What those numbers are, of an element and of what is counted under one, is
//! kept by [`Counted`] as one goes through the document.

use std::collections::HashMap;

use serde::Serialize;

use super::design::DivisionSaid;
use crate::document::term;
use crate::written::roman;

/// So deep are elements counted that are no division.
const DEEP: usize = 6;

/// How far the elements of a document are counted.
///
/// Those of a division are counted by themselves, anew in each of the
/// divisions they stand in, or through the whole where that is said. The
/// others are counted by how deep they stand, from the division on that they
/// are in, or from the document where they are in none. All these numbers
/// after one another, the outermost first, are those of an element, and a
/// sign takes as many of the last of them as it asks for.
///
/// One that has no number where others like it have is not counted, so that
/// those go on after each other without a gap. It is nought in the row of
/// what stands in it.
pub struct Counted<'a> {
    said: &'a [DivisionSaid],
    /// The numbers of every element that is a division, each with the element
    /// it is of and which division that is.
    rows: HashMap<usize, Vec<Number>>,
    /// How many there have been of a division in an element; in none, of one
    /// that stands at the top or is counted through the whole.
    divisions: HashMap<(Option<usize>, usize), u32>,
    /// How far what is no division is counted in an element, depth by depth.
    depths: HashMap<Option<usize>, Depths>,
}

/// How far each depth is counted, and at which of them the last was not.
#[derive(Debug, Clone, Copy, Default)]
struct Depths {
    n: [u32; DEEP],
    without: [bool; DEEP],
}

impl Depths {
    /// The number at a depth; nought where the last there has none.
    fn at(&self, depth: usize) -> u32 {
        if self.without[depth] { 0 } else { self.n[depth] }
    }
}

#[derive(Debug, Clone, Copy)]
struct Number {
    element: usize,
    division: usize,
    n: u32,
}

impl<'a> Counted<'a> {
    pub fn new(said: &'a [DivisionSaid]) -> Counted<'a> {
        Counted { said, rows: HashMap::new(), divisions: HashMap::new(), depths: HashMap::new() }
    }

    /// The numbers of an element that is a division, in the nearest over it
    /// that is one; nought for itself where it is not counted.
    pub fn division(&mut self, element: usize, over: Option<usize>, division: usize, counts: bool) -> Vec<u32> {
        let within = over.filter(|_| !self.said[division].through);
        let n = self.divisions.entry((within, division)).or_default();
        *n += u32::from(counts);
        let number = Number { element, division, n: if counts { *n } else { 0 } };
        let mut row = self.rows_of(over).to_vec();
        row.push(number);
        let numbers = row.iter().map(|of| of.n).collect();
        self.rows.insert(element, row);
        numbers
    }

    /// Those of one that is none, so deep in the division it stands in, or in
    /// the document: 1 for what is right under it.
    pub fn deeper(&mut self, over: Option<usize>, depth: usize, counts: bool) -> Vec<u32> {
        let depth = depth.clamp(1, DEEP);
        let depths = self.depths.entry(over).or_default();
        depths.n[depth - 1] += u32::from(counts);
        depths.without[depth - 1] = !counts;
        depths.n[depth..].fill(0);
        depths.without[depth..].fill(false);
        let depths = *depths;
        self.rows_of(over).iter().map(|of| of.n).chain((0..depth).map(|n| depths.at(n))).collect()
    }

    /// The numbers that stand before that of a figure in a division, no more
    /// than so many, and the element in which such figures are counted. They
    /// are those of the first division that an element is without the writer
    /// saying so, as the chapters are in a book that may have parts, and of
    /// what stands in that. A figure that is in none, or in one that has no
    /// number, has no number but its own.
    pub fn over_a_figure(&self, over: Option<usize>, most: usize) -> (Option<usize>, Vec<u32>) {
        if most == 0 {
            return (None, Vec::new());
        }
        let depths = self.depths.get(&over).copied().unwrap_or_default();
        if self.said.is_empty() {
            let numbers: Vec<u32> = (0..most.min(DEEP)).map(|n| depths.at(n)).collect();
            return (None, if depths.without[..most.min(DEEP)].contains(&true) { Vec::new() } else { numbers });
        }
        let row = self.rows_of(over);
        let first = self.said.iter().position(|d| !d.said);
        let (from, element) = match first {
            Some(first) => match row.iter().position(|of| of.division == first) {
                Some(from) => (from, Some(row[from].element)),
                None => return (None, Vec::new()),
            },
            None => (row.len(), over),
        };
        let counted = (0..DEEP).rposition(|n| depths.n[n] > 0 || depths.without[n]).map_or(0, |n| n + 1);
        let numbers = row[from..].iter().map(|of| of.n).chain((0..counted).map(|n| depths.at(n)));
        let numbers: Vec<u32> = numbers.take(most).collect();
        if numbers.contains(&0) { (None, Vec::new()) } else { (element, numbers) }
    }

    fn rows_of(&self, element: Option<usize>) -> &[Number] {
        element.and_then(|n| self.rows.get(&n)).map_or(&[], Vec::as_slice)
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
    /// As it stands before the thing: `Figure 2.`.
    pub whole: String,
    /// As it is called elsewhere: `Figure 2`.
    pub called: String,
    /// The number alone: `2`.
    pub number: String,
    /// Of an image, a table or a formula, the label it has: `figure`, `table`,
    /// `equation` or a name of the writer's own; empty where it has none.
    #[serde(skip_serializing_if = "String::is_empty")]
    pub label: String,
}

impl Sign {
    pub fn read(example: &str, language: Option<&str>) -> Sign {
        Sign::read_as(example, language, None)
    }

    /// Read with a word of the writer's own, as a label of their own is, in
    /// place of the words said by a name after `@`: `Map 1.` of `@figure 1.`.
    /// Where it has none, the word stands before its first number.
    pub fn read_as(example: &str, language: Option<&str>, own: Option<&str>) -> Sign {
        let mut sign = Sign::reading(example, language, own);
        if let Some(own) = own.filter(|_| !example.contains('@')) {
            let more = sign.0.len() > 1;
            match sign.0.first_mut() {
                Some(Part::Words(words)) if more => *words = format!("{own} "),
                _ => sign.0.insert(0, Part::Words(format!("{own} "))),
            }
        }
        sign
    }

    fn reading(example: &str, language: Option<&str>, own: Option<&str>) -> Sign {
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
                    words.push_str(&own.map_or_else(|| word(&name, language), str::to_owned));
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

    /// The same for what has no more than so many numbers: without those of
    /// what it does not stand under, and the words that follow each of them.
    pub fn of_no_more(&self, numbers: usize) -> Sign {
        let less = self.numbers().saturating_sub(numbers.max(1));
        let is_number = |p: &&Part| matches!(p, Part::Number(_));
        let nth = |n: usize| self.0.iter().enumerate().filter(|(_, p)| is_number(p)).nth(n).map(|p| p.0);
        match (nth(0), nth(less)) {
            (Some(first), Some(kept)) => Sign(self.0[..first].iter().chain(&self.0[kept..]).cloned().collect()),
            _ => self.clone(),
        }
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
        // Where it is to have no sign of that either, the sign is another.
        let of = |example: &str, numbers: &[u32]| {
            Sign::read(example, Some("en")).of_no_more(numbers.len()).write(numbers).whole
        };
        assert_eq!(of("Chapter I.1.", &[3]), "Chapter 3.");
        assert_eq!((of("1.1.a", &[4, 2]).as_str(), of("1.1", &[4, 2, 3]).as_str()), ("4.b", "2.3"));
        assert_eq!((of("@figure 1", &[]).as_str(), of("•", &[]).as_str()), ("Figure ", "•"));
    }

    #[test]
    fn divisions_are_counted_by_themselves_and_what_is_deeper_from_there() {
        let said = |name: &str, said, through| DivisionSaid { name: name.into(), said, through, nameless: false };
        // A book that may have parts, through which its chapters are counted.
        let book = [said("part", true, false), said("chapter", false, true), said("section", false, false)];
        let mut of = Counted::new(&book);
        assert_eq!(of.division(0, None, 1, true), [1], "an introduction beside the parts");
        assert_eq!(of.division(1, None, 0, true), [1]);
        assert_eq!(of.over_a_figure(Some(1), 1), (None, vec![]), "a part is not what figures are counted in");
        assert_eq!(of.division(2, Some(1), 1, true), [1, 2]);
        assert_eq!(of.division(3, Some(2), 2, true), [1, 2, 1]);
        assert_eq!((of.deeper(Some(3), 1, true), of.deeper(Some(3), 2, true)), (vec![1, 2, 1, 1], vec![1, 2, 1, 1, 1]));
        assert_eq!(of.deeper(Some(3), 1, true), [1, 2, 1, 2]);
        assert_eq!(of.over_a_figure(Some(3), 1), (Some(2), vec![2]));
        assert_eq!(of.over_a_figure(Some(3), 5), (Some(2), vec![2, 1, 2]));
        assert_eq!(of.division(4, None, 0, true), [2]);
        assert_eq!(of.division(5, Some(4), 1, true), [2, 3]);
        assert_eq!(of.division(6, Some(5), 2, true), [2, 3, 1], "and the sections are anew in each");
        // A play: its scenes begin again in every act.
        let play = [said("act", false, false), said("scene", false, false)];
        let mut of = Counted::new(&play);
        assert_eq!((of.division(0, None, 0, true), of.division(1, Some(0), 1, true)), (vec![1], vec![1, 1]));
        assert_eq!((of.division(2, None, 0, true), of.division(3, Some(2), 1, true)), (vec![2], vec![2, 1]));
        // Where the document says none, everything goes by its depth alone.
        let mut of = Counted::new(&[]);
        let deep: Vec<String> = [1, 2, 2, 1, 3, 9].map(|n| format!("{:?}", of.deeper(None, n, true))).into();
        assert_eq!(deep, ["[1]", "[1, 1]", "[1, 2]", "[2]", "[2, 0, 1]", "[2, 0, 1, 0, 0, 1]"]);
        assert_eq!(of.over_a_figure(None, 2), (None, vec![2, 0]));
    }

    #[test]
    fn a_label_of_ones_own_is_written_in_place_of_the_word() {
        let own = |example: &str| Sign::read_as(example, Some("nb"), Some("Kart")).write(&[2, 3]).whole;
        assert_eq!(own("@figure 1.1."), "Kart 2.3.");
        // Where the example has no word said by a name, the label's stands before the number.
        assert_eq!(own("Fig. 1"), "Kart 3");
        assert_eq!(own("1:"), "Kart 3:");
        // A letter of it is no number.
        assert_eq!(Sign::read_as("@table a", None, Some("Plate i")).write(&[2]).whole, "Plate i b");
    }

    #[test]
    fn a_thing_is_called_by_its_sign_without_what_ends_it() {
        let w = Sign::read("@figure 1.1. ", Some("nb")).write(&[2, 3]);
        assert_eq!((w.whole.as_str(), w.called.as_str(), w.number.as_str()), ("Figur 2.3. ", "Figur 2.3", "2.3"));
        let w = Sign::read("(1)", None).write(&[9]);
        assert_eq!((w.called.as_str(), w.number.as_str()), ("(9)", "9"));
    }
}
