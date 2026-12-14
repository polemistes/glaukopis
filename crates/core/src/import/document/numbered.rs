//! Numbers written into the names of headings: *3. The sea*, *2.1 Tides*,
//! *Chapter 4: Spring*, *IV. Neap*, *Appendix B*.
//!
//! Glaukopis numbers what it prints, so such a number is to be left out of a
//! name where the writer wants it so. Here it is told how much of a heading
//! is a number; the heading stays as it is written.
//!
//! **The rule: a number is a number where it counts.** What it counts is not
//! asked, nor what the word before it says.
//!
//! - A heading may begin with a number, or with one word and a number. A
//!   number is of figures, three at the most, of Roman numerals, or a letter;
//!   after it comes a sign, a space or nothing.
//! - Such headings of one form, with the same word before the number or
//!   none, on one level, count where their numbers go up by one as they come:
//!   under the same heading, or on through the file. Three that do are
//!   enough, or two where the first is the first there is (1, I, A). One in
//!   the row may be wanting, for each three that are there; headings without
//!   a number are passed over.
//! - What stands before a point, *2.1*, is the number of what it stands in:
//!   where that is so, each bears out the other, and neither needs a row.
//! - Where the same words follow every number of a row, the number is what
//!   tells the names apart, and belongs to them: *1 Samuel*, *2 Samuel*;
//!   *1. May*, *2. May*.
//!
//! So *1984*, *39 Steps*, *2001: A Space Odyssey*, *I am a cat*, *A Room* and
//! *3 Kings* stay as they are, since nothing is counted by them.

use std::collections::{BTreeMap, HashMap};

use super::Section;
use super::captions::beginning;

/// The kinds of number. One sign may be of two kinds: I is one, and the ninth letter.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
enum Kind {
    Figures,
    Roman,
    Letter,
}
const KINDS: [Kind; 3] = [Kind::Figures, Kind::Roman, Kind::Letter];

/// How a heading may be read as one that is numbered.
#[derive(Debug, Clone, PartialEq)]
struct Reading {
    /// The word before the number, in small letters; nothing where there is none.
    word: String,
    /// The number, by what its points divide: 2 and 1 of *2.1*.
    number: Vec<String>,
    /// Whether a sign ends the number, or the heading does.
    ended: bool,
    /// How many letters, signs and spaces it is, to where the name begins.
    signs: usize,
    /// What follows it, in small letters, as far as the first sign.
    follows: String,
}

/// What ends a number, and what ends the words that follow it.
fn is_sign(c: char) -> bool {
    matches!(c, '.' | ':' | ')' | '–' | '—')
}

fn roman(written: &str) -> Option<usize> {
    const VALUES: [(usize, &str); 9] =
        [(100, "C"), (90, "XC"), (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")];
    // Capitals all, or small letters all.
    let upper = written.to_ascii_uppercase();
    if written != upper && written != upper.to_ascii_lowercase() {
        return None;
    }
    let (mut left, mut value) = (upper.as_str(), 0);
    for (worth, sign) in VALUES {
        while let Some(rest) = left.strip_prefix(sign) {
            (left, value) = (rest, value + worth);
        }
    }
    // It is written as such a number is written, or is none: not IIII, nor VX.
    let (mut rest, mut again) = (value, String::new());
    for (worth, sign) in VALUES {
        while rest >= worth {
            rest -= worth;
            again.push_str(sign);
        }
    }
    (value > 0 && left.is_empty() && again == upper).then_some(value)
}

/// What a number says, read as one of a kind.
fn value(written: &str, kind: Kind) -> Option<usize> {
    let mut letters = written.chars();
    match kind {
        // Not a year: what is numbered so is seldom more than some hundreds.
        Kind::Figures => {
            (written.len() <= 3 && written.bytes().all(|b| b.is_ascii_digit())).then(|| written.parse().ok())?
        }
        Kind::Roman => roman(written),
        Kind::Letter => match (letters.next()?, letters.next()) {
            (letter, None) if letter.is_ascii_alphabetic() => {
                Some(usize::from(letter.to_ascii_lowercase() as u8 - b'a') + 1)
            }
            _ => None,
        },
    }
}

/// Goes past the spaces that stand at `at`.
fn skip(chars: &[char], mut at: usize) -> usize {
    while chars.get(at).is_some_and(|c| c.is_whitespace()) {
        at += 1;
    }
    at
}

/// Reads a number that begins at `from`: what its points divide, how far it
/// goes with the sign that ends it, and whether a sign does, or the heading.
fn number(chars: &[char], from: usize) -> Option<(Vec<String>, usize, bool)> {
    let (mut at, mut groups) = (from, Vec::new());
    loop {
        let begins = at;
        while chars.get(at).is_some_and(|c| c.is_alphanumeric()) {
            at += 1;
        }
        let group: String = chars[begins..at].iter().collect();
        if KINDS.iter().any(|kind| value(&group, *kind).is_some()) {
            groups.push(group);
        } else if !groups.is_empty() && chars[begins].is_alphabetic() {
            // *1.The sea*: the name begins at once after the point.
            at = begins - 1;
            break;
        } else {
            return None;
        }
        if chars.get(at) == Some(&'.') && chars.get(at + 1).is_some_and(|c| c.is_alphanumeric()) {
            at += 1;
        } else {
            break;
        }
    }
    // *2.0*, as some write it, is the second, and what is under it *2.1*.
    if groups.len() == 2 && groups[1] == "0" {
        groups.pop();
    }
    // The sign that ends it, which may stand by itself: *4 – Spring*, *4 - Spring*.
    let next = skip(chars, at);
    let sign = chars.get(next).is_some_and(|c| is_sign(*c) || (*c == '-' && next > at));
    if sign && !chars.get(next + 1).is_some_and(char::is_ascii_digit) {
        Some((groups, next + 1, true))
    } else if next > at || next == chars.len() {
        Some((groups, at, next == chars.len()))
    } else {
        // *3D*, *10:30*, *I’m*
        None
    }
}

/// How a heading may be read as numbered: with one word before the number, or with none.
fn reading(heading: &str) -> Option<Reading> {
    let chars: Vec<char> = heading.chars().collect();
    let from = skip(&chars, 0);
    let (word, (number, to, ended)) = match number(&chars, from) {
        Some(found) => (String::new(), found),
        None => {
            // The word, *Chapter* or *Kap.*, or the sign of a paragraph.
            let letters = chars[from..].iter().take_while(|c| c.is_alphabetic()).count();
            let at = from + letters;
            let at = if matches!((letters, chars.get(at)), (1.., Some('.')) | (0, Some('§'))) { at + 1 } else { at };
            let after = skip(&chars, at);
            let apart = after > at || at > from + letters;
            if !apart || letters > 24 {
                return None;
            }
            (chars[from..at].iter().collect::<String>().to_lowercase(), number(&chars, after)?)
        }
    };
    let signs = skip(&chars, to);
    let rest = chars[signs..].iter().take_while(|c| !is_sign(**c) && **c != ',');
    let follows = rest.collect::<String>().trim().to_lowercase();
    Some(Reading { word, number, ended, signs, follows })
}

/// A heading that may be numbered, where it stands.
struct Heading {
    /// Which section it is.
    section: usize,
    level: u8,
    /// The section of the heading over it, if one is.
    over: Option<usize>,
    reading: Reading,
}

/// A number read as one of a kind, by the heading that has it.
#[derive(Clone, Copy)]
struct Counted {
    heading: usize,
    value: usize,
}

/// Rows of numbers that go up by one as they come: each goes on from the number before it, where a heading has that, or
/// from the one before that, where one is wanting.
fn rows(numbers: &[Counted]) -> Vec<Vec<Counted>> {
    let mut rows: Vec<Vec<Counted>> = Vec::new();
    for &number in numbers {
        let before = |less: usize| {
            let wanted = number.value.checked_sub(less)?;
            let ending = rows.iter().enumerate().filter(|(_, row)| row.last().is_some_and(|last| last.value == wanted));
            // The longest, and of those that are as long the last begun.
            ending.max_by_key(|(nth, row)| (row.len(), *nth)).map(|(nth, _)| nth)
        };
        match before(1).or_else(|| before(2)) {
            Some(nth) => rows[nth].push(number),
            None => rows.push(vec![number]),
        }
    }
    rows
}

/// Whether a row of numbers counts something.
fn counts(row: &[Counted], all: &[Heading]) -> bool {
    let [first, .., last] = row else { return false };
    let wanting = last.value - first.value + 1 - row.len();
    let follows = |one: &Counted| &all[one.heading].reading.follows;
    (row.len() > 2 || first.value <= 1)
        && wanting * 3 <= row.len()
        && (follows(first).is_empty() || row.iter().any(|one| follows(one) != follows(first)))
}

/// What the headings of a row have alike: the level, the word before the
/// number and what stands before its last point, the kind of number, whether it
/// is of small letters, and where no word is before it, whether a sign ends
/// it, so that *3 Kings* is none of *1.*, *2.*, *3.*
type Form<'a> = (u8, &'a str, &'a [String], Kind, bool, bool);

/// Which headings are numbered, of those that may be.
fn numbered(all: &[Heading]) -> Vec<bool> {
    let mut is = vec![false; all.len()];
    let mut through: BTreeMap<Form, Vec<Counted>> = BTreeMap::new();
    let mut under: BTreeMap<(Option<usize>, Form), Vec<Counted>> = BTreeMap::new();
    for (nth, heading) in all.iter().enumerate() {
        let Reading { word, number, ended, .. } = &heading.reading;
        let Some((last, before)) = number.split_last() else { continue };
        for kind in KINDS {
            let Some(value) = value(last, kind) else { continue };
            let small = last.starts_with(|c: char| c.is_lowercase());
            let form = (heading.level, word.as_str(), before, kind, small, *ended || !word.is_empty());
            let counted = Counted { heading: nth, value };
            through.entry(form).or_default().push(counted);
            under.entry((heading.over, form)).or_default().push(counted);
        }
    }
    for numbers in through.values().chain(under.values()) {
        for row in rows(numbers).iter().filter(|row| counts(row, all)) {
            for one in row {
                is[one.heading] = true;
            }
        }
    }
    // What stands before a point is the number of what it stands in, or of
    // what it comes after where all stand on one level.
    let mut last: HashMap<&[String], usize> = HashMap::new();
    let mut stands_in = vec![None; all.len()];
    for (nth, heading) in all.iter().enumerate() {
        let number = heading.reading.number.as_slice();
        if let Some((_, before)) = number.split_last().filter(|(_, before)| !before.is_empty()) {
            stands_in[nth] = last.get(before).copied().filter(|over| all[*over].level <= heading.level);
        }
        last.insert(number, nth);
    }
    for (nth, over) in stands_in.into_iter().enumerate() {
        if let Some(over) = over {
            (is[nth], is[over]) = (true, true);
        }
    }
    is
}

/// Tells of each section how much of its heading is a number.
pub(crate) fn tell(sections: &mut [Section]) {
    let mut open: Vec<(u8, usize)> = Vec::new();
    let mut all: Vec<Heading> = Vec::new();
    for (nth, section) in sections.iter().enumerate().filter(|(_, s)| s.level > 0) {
        while open.last().is_some_and(|over| over.0 >= section.level) {
            open.pop();
        }
        if let Some(reading) = reading(&beginning(&section.heading)) {
            let over = open.last().map(|over| over.1);
            all.push(Heading { section: nth, level: section.level, over, reading });
        }
        open.push((section.level, nth));
    }
    for (heading, _) in all.iter().zip(numbered(&all)).filter(|(_, is)| *is) {
        sections[heading.section].numbered = heading.reading.signs;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::import::document::plain::text_of;

    /// The headings of a file, each with its level, as they are without their numbers.
    fn left(headings: &[(u8, &str)]) -> Vec<String> {
        let section =
            |&(level, name): &(u8, &str)| Section { level, heading: vec![text_of(name)], ..Default::default() };
        let mut sections: Vec<Section> = headings.iter().map(section).collect();
        tell(&mut sections);
        let without = |(s, (_, name)): (&Section, &(u8, &str))| name.chars().skip(s.numbered).collect();
        sections.iter().zip(headings).map(without).collect()
    }

    /// The same of headings of one level.
    fn flat(headings: &[&str]) -> Vec<String> {
        left(&headings.iter().map(|name| (1, *name)).collect::<Vec<_>>())
    }

    /// Headings of which nothing is a number.
    fn stay(headings: &[&str]) {
        assert_eq!(flat(headings), headings);
    }

    #[test]
    fn chapters_that_count_on_through_the_parts_lose_their_numbers() {
        let book = [
            (1, "Introduction"),
            (1, "Part One: The shore"),
            (2, "1. The sea"),
            (2, "2. The moon over the harbour"),
            (1, "Part Two: The tables"),
            (2, "3. Those who counted"),
            (1, "Part Three: The reasons"),
            (2, "4. The machine"),
            (1, "Conclusion"),
        ];
        let names = [
            "Introduction",
            "Part One: The shore",
            "The sea",
            "The moon over the harbour",
            "Part Two: The tables",
            "Those who counted",
            "Part Three: The reasons",
            "The machine",
            "Conclusion",
        ];
        assert_eq!(left(&book), names);
    }

    #[test]
    fn a_number_is_written_in_many_ways() {
        assert_eq!(flat(&["Chapter 1: Spring", "Chapter 2: Neap"]), ["Spring", "Neap"]);
        assert_eq!(flat(&["CHAPTER I. Spring", "Chapter II – Neap", "Chapter III Ebb"]), ["Spring", "Neap", "Ebb"]);
        assert_eq!(flat(&["Kapittel 1", "Kapittel 2"]), ["", ""]);
        assert_eq!(flat(&["Kap. 1 Våren", "Kap. 2 Sommeren"]), ["Våren", "Sommeren"]);
        assert_eq!(flat(&["§ 1 Formål", "§ 2. Virkeområde"]), ["Formål", "Virkeområde"]);
        assert_eq!(
            flat(&["I. Spring", "II. Summer", "III. Autumn", "IV. Neap"]),
            ["Spring", "Summer", "Autumn", "Neap"]
        );
        assert_eq!(flat(&["1 Spring", "2 Summer"]), ["Spring", "Summer"]);
        assert_eq!(flat(&["1) Spring", "2) Summer"]), ["Spring", "Summer"]);
        assert_eq!(flat(&["1\tSpring", "2\tSummer"]), ["Spring", "Summer"]);
        assert_eq!(flat(&["1.Våren", "2.Ebb", "3.Østersjøen"]), ["Våren", "Ebb", "Østersjøen"]);
        assert_eq!(flat(&["1 – Spring", "2 - Summer"]), ["Spring", "Summer"]);
        assert_eq!(flat(&["Teil 1: Die See", "Teil 2: Der Mond"]), ["Die See", "Der Mond"]);
        assert_eq!(flat(&["0. Before", "1. After"]), ["Before", "After"]);
    }

    #[test]
    fn letters_count_where_they_go_up() {
        assert_eq!(flat(&["Appendix A: Tables", "Appendix B: Letters"]), ["Tables", "Letters"]);
        assert_eq!(flat(&["A. Tables", "B. Letters", "C. Maps"]), ["Tables", "Letters", "Maps"]);
        // I is a letter here, and a Roman number elsewhere.
        assert_eq!(flat(&["G. Seven", "H. Eight", "I. Nine", "J. Ten"]), ["Seven", "Eight", "Nine", "Ten"]);
        stay(&["A Room", "The house", "A Garden"]);
        stay(&["Appendix A: Tables"]);
    }

    #[test]
    fn what_counts_nothing_stays() {
        stay(&["1984", "39 Steps", "2001: A Space Odyssey", "I am a cat", "A Room", "3 Kings"]);
        stay(&["1984: The strike", "1985: The peace", "1986: After it"]);
        stay(&["12 Angry Men", "13 Ghosts"]);
        stay(&["10:30 Coffee", "10:45 Tea", "4.12.2025 Home", "5.12.2025 Away"]);
        stay(&["3D", "I’m here", "I, Robot", "X-ray", "A4", "U.S. policy"]);
        stay(&["In 1979: A year", "World War 1", "World War 2", "Route 66", "Henry IV"]);
        stay(&["3 Kings", "1. The sea"]);
        // A number among the numbered that is none of them.
        assert_eq!(
            flat(&["1. The sea", "2. The moon", "3 Kings", "3. The sun"]),
            ["The sea", "The moon", "3 Kings", "The sun"]
        );
    }

    #[test]
    fn a_number_that_tells_two_names_apart_belongs_to_them() {
        stay(&["1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 John", "2 John", "3 John"]);
        stay(&["Type 1 diabetes", "Type 2 diabetes"]);
        stay(&["1. mai", "2. mai", "3. mai"]);
        stay(&["1. mai: Oslo", "2. mai: Bergen", "3. mai: Voss"]);
        stay(&["1. Kapitel: Die See", "2. Kapitel: Der Mond"]);
    }

    #[test]
    fn a_few_that_are_wanting_or_have_no_number_turn_nothing_off() {
        let book = ["Preface", "1. One", "2. Two", "Interlude", "3. Three", "5. Five", "6. Six", "Afterword"];
        assert_eq!(flat(&book), ["Preface", "One", "Two", "Interlude", "Three", "Five", "Six", "Afterword"]);
        // A number far off is none of the row, and does not end it.
        assert_eq!(flat(&["1. One", "2. Two", "39. Steps", "3. Three"]), ["One", "Two", "39. Steps", "Three"]);
        // The same number twice by mistake.
        assert_eq!(flat(&["1. One", "2. Two", "2. Again", "3. Three"]), ["One", "Two", "2. Again", "Three"]);
        // Every other one is no count.
        stay(&["1. One", "3. Three", "5. Five"]);
        stay(&["4. Four", "6. Six"]);
    }

    #[test]
    fn numbers_that_begin_again_under_each_count_there() {
        let book = [
            (1, "Part 1: Shore"),
            (2, "1. Sand"),
            (2, "2. Stone"),
            (1, "Part 2: Sea"),
            (2, "1. Salt"),
            (2, "2. Depth"),
            (2, "3. Cold"),
        ];
        assert_eq!(left(&book), ["Shore", "Sand", "Stone", "Sea", "Salt", "Depth", "Cold"]);
        // On one level too, where the parts are no heading over them.
        let flat_ = flat(&["Part 1", "1. Sand", "2. Stone", "Part 2", "1. Salt", "2. Depth"]);
        assert_eq!(flat_, ["", "Sand", "Stone", "", "Salt", "Depth"]);
    }

    #[test]
    fn what_stands_before_a_point_is_the_number_of_what_it_stands_in() {
        let paper = [
            (1, "1 Introduction"),
            (1, "2 Tides"),
            (2, "2.1 Of the moon"),
            (3, "2.1.1 Spring"),
            (1, "3 The shore"),
            (2, "3.1. Sand"),
            (2, "3.2. Stone"),
        ];
        let names = ["Introduction", "Tides", "Of the moon", "Spring", "The shore", "Sand", "Stone"];
        assert_eq!(left(&paper), names);
        // A chapter by itself, borne out by its sections.
        assert_eq!(left(&[(1, "4. Spring"), (2, "4.1 Ebb"), (1, "Notes")]), ["Spring", "Ebb", "Notes"]);
        // All on one level.
        assert_eq!(
            flat(&["1 One", "1.1 Under it", "1.2 Again", "2 Two", "2.1 Alone"]),
            ["One", "Under it", "Again", "Two", "Alone"]
        );
        assert_eq!(flat(&["1.0 One", "1.1 Under it", "2.0 Two"]), ["One", "Under it", "Two"]);
        assert_eq!(left(&[(1, "Appendix A"), (2, "A.1 Data"), (2, "A.2 Code")]), ["", "Data", "Code"]);
        // Chapters numbered by the word processor, whose numbers are not in the text, and sections by hand.
        assert_eq!(left(&[(1, "Sea"), (2, "1.1 Salt"), (2, "1.2 Cold")]), ["Sea", "Salt", "Cold"]);
        stay(&["2.1 Tides", "3.5 millimetres of rain"]);
    }

    #[test]
    fn marks_do_not_hide_a_number_and_what_stands_before_all_headings_is_none() {
        let marked = |name: &str| super::super::Inline::Text {
            text: name.into(),
            marks: [("em".to_owned(), true.into())].into(),
        };
        let mut sections = vec![
            Section { level: 0, blocks: vec![], ..Default::default() },
            Section { level: 1, heading: vec![marked("1"), text_of(". The "), marked("sea")], ..Default::default() },
            Section { level: 1, heading: vec![text_of("2. "), marked("The moon")], ..Default::default() },
        ];
        tell(&mut sections);
        assert_eq!(sections.iter().map(|s| s.numbered).collect::<Vec<_>>(), [0, 3, 3]);
    }
}
