//! Where a word may be divided at the end of a line, by the rules of its language.
//!
//! Most languages are divided by a library, which has rules that were made for TeX in it (`hypher`). Of one that it
//! lacks the rules are read here, from the file of them as it was made for TeX, where it lies among what comes with
//! Glaukopis: `resources/hyphenation/hyph-<language>.tex`, by the code of the language (`grc`), or from one as it was
//! made for LibreOffice, `hyph-<language>.dic` (`ro`). So a language is divided as soon as its file is put there.
//!
//! The method is that of Franklin Liang, as TeX has it. A rule is some letters with numbers between them, `α2ι`, and
//! a stop where a word begins or ends. Every rule whose letters stand in a word says its numbers there, and of all that
//! is said of one place the highest holds: the word may be divided where that is odd. Of a file its rules are read
//! (`\patterns`), and how many letters it wants at each end of a word, which stands in the remarks at its head
//! (`hyphenmins`); it says no more, but for words of its own (`\hyphenation`), which none that is here has. One of
//! LibreOffice has its rules line by line, after a line that says how its letters are written.
//!
//! A letter is what is written as one, however it is written: with its accents in it, or with these after it. One with
//! a sign that the rules do not know, as that of a long vowel, is as that without it; and a capital is as its small
//! letter. What stands for a letter that is left out is one sign, whichever of the four that are in use is written.

use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex, OnceLock, PoisonError};

use unicode_normalization::UnicodeNormalization;

use super::fonts::resources;

/// Where the rules are that come with Glaukopis, in its resources.
const FOLDER: &str = "hyphenation";
/// Where a word begins and ends, in a rule.
const EDGE: char = '.';
/// What is written where a letter is left out at the end of a word, `ἀλλ’`: the first of them stands for all.
const LEFT_OUT: [char; 5] = ['\'', '\u{2019}', '\u{2bc}', '\u{1fbd}', '\u{1fbf}'];

/// The rules that words of a language are divided by.
#[derive(Clone)]
pub(crate) enum Rules {
    Library(hypher::Lang),
    Read(Arc<Patterns>),
}

/// The rules of a language, by its code, where there are any; those of English where none is said.
pub(crate) fn rules_of(language: Option<&str>) -> Option<Rules> {
    let code = language.unwrap_or("en").split(['-', '_']).next().unwrap_or("en");
    // The two written languages of Norway are divided alike, and so are Bosnian and Croatian.
    let code = match code {
        "no" | "nn" => "nb",
        "bs" => "hr",
        code => code,
    };
    let library = <[u8; 2]>::try_from(code.as_bytes()).ok().and_then(hypher::Lang::from_iso);
    library.map(Rules::Library).or_else(|| read(code).map(Rules::Read))
}

/// An accent, a breathing or the like that is written by itself after its letter.
fn is_accent(c: char) -> bool {
    ('\u{300}'..='\u{36f}').contains(&c)
}

/// What a word that is divided may have in it: letters, their accents and an apostrophe.
pub(crate) fn is_in_a_word(c: char) -> bool {
    c.is_alphabetic() || c == '\u{2019}' || c == '\'' || is_accent(c)
}

/// How many letters a word has, each with the accents that are written after it.
pub(crate) fn letters_in(word: &str) -> usize {
    word.chars().filter(|c| !is_accent(*c)).count()
}

impl Rules {
    /// The places in a word where it may be divided, each before the letter that begins there; `then` is what stands
    /// after the word, by which it is known where a letter is left out at its end.
    pub(crate) fn places(&self, word: &str, then: &str) -> Vec<usize> {
        let letters = letters_of(word);
        match self {
            Rules::Library(language) => {
                // The library knows a letter with its accents in it.
                let composed: Vec<String> = letters.iter().map(|(_, letter)| letter.nfc().collect()).collect();
                let mut end = 0;
                let ends = |part: &str| {
                    end += part.len();
                    end
                };
                let whole = composed.concat();
                let ends: Vec<usize> = hypher::hyphenate(&whole, *language).map(ends).collect();
                let mut at = 0;
                let places = letters.iter().zip(&composed).filter_map(|((begin, _), letter)| {
                    let here = at;
                    at += letter.len();
                    (*begin > 0 && ends.contains(&here)).then_some(*begin)
                });
                places.collect()
            }
            Rules::Read(patterns) => {
                let cut = then.chars().next().is_some_and(|c| LEFT_OUT.contains(&c));
                let known: Vec<char> = letters.iter().map(|(_, letter)| patterns.known(letter)).collect();
                patterns.places(&known, cut).into_iter().map(|nth| letters[nth].0).collect()
            }
        }
    }
}

/// The letters of a word, each with the accents that are written after it, and where it begins.
fn letters_of(word: &str) -> Vec<(usize, &str)> {
    let begins: Vec<usize> = word.char_indices().filter(|(at, c)| *at == 0 || !is_accent(*c)).map(|c| c.0).collect();
    let ends = begins.iter().skip(1).copied().chain([word.len()]);
    begins.iter().zip(ends).map(|(&begin, end)| (begin, &word[begin..end])).collect()
}

/// The rules of a language read from its file.
#[derive(Default)]
pub(crate) struct Patterns {
    /// From some letters of a rule, by a number, to those with one more; the first is that of no letters.
    further: HashMap<(u32, char), u32>,
    /// What the rule with those letters says before each of them, and after the last; nothing where there is no such.
    said: Vec<Box<[u8]>>,
    /// The letters that stand in any rule.
    letters: HashSet<char>,
    /// So many letters stand before the first place where a word is divided, and after the last, at the least.
    least: [usize; 2],
}

/// The rules of a language that has a file here; read once.
fn read(code: &str) -> Option<Arc<Patterns>> {
    static READ: OnceLock<Mutex<HashMap<String, Option<Arc<Patterns>>>>> = OnceLock::new();
    // What a document says of its language is no path.
    if code.is_empty() || !code.bytes().all(|b| b.is_ascii_lowercase()) {
        return None;
    }
    let mut known = READ.get_or_init(Default::default).lock().unwrap_or_else(PoisonError::into_inner);
    if let Some(known) = known.get(code) {
        return known.clone();
    }
    let file =
        |ending: &str| std::fs::read_to_string(resources().join(FOLDER).join(format!("hyph-{code}.{ending}"))).ok();
    let read =
        file("tex").map(|file| Patterns::read(&file)).or_else(|| file("dic").map(|file| Patterns::read_lines(&file)));
    let read = read.map(Arc::new);
    known.insert(code.to_owned(), read.clone());
    read
}

/// A sign as the rules have it.
fn as_known(c: char) -> char {
    if LEFT_OUT.contains(&c) { LEFT_OUT[0] } else { c }
}

impl Patterns {
    fn read(file: &str) -> Patterns {
        let mut out = Patterns { said: vec![Box::default()], least: [1, 1], ..Patterns::default() };
        // What the remarks at the head say of the ends of a word: `left: 1`, under `typesetting`.
        let remarks = file.lines().filter_map(|line| line.trim().strip_prefix('%')).map(str::trim);
        let mut typeset = remarks.skip_while(|line| *line != "typesetting:").skip(1).map_while(|line| {
            let (side, least) = line.split_once(':')?;
            Some((["left", "right"].iter().position(|of| *of == side)?, least.trim().parse().ok()?))
        });
        for (side, least) in typeset.by_ref().take(2) {
            out.least[side] = least;
        }
        let words: Vec<&str> = file.lines().map(|line| line.split('%').next().unwrap_or_default()).collect();
        let words = words.join("\n");
        let rules = words.split_once("\\patterns{").and_then(|(_, rest)| rest.split_once('}')).map(|of| of.0);
        rules.unwrap_or_default().split_whitespace().for_each(|rule| out.add(rule));
        out
    }

    /// The rules of a file that was made for LibreOffice: one on each line, after the first.
    fn read_lines(file: &str) -> Patterns {
        let mut out = Patterns { said: vec![Box::default()], least: [2, 2], ..Patterns::default() };
        let rules = file.lines().skip(1).map(str::trim).filter(|line| !line.is_empty() && !line.starts_with('%'));
        rules.for_each(|rule| out.add(rule));
        out
    }

    /// Takes in one rule, `α2ι`.
    fn add(&mut self, rule: &str) {
        let (mut at, mut said) = (0, vec![0]);
        for c in rule.nfc().map(as_known) {
            if let Some(level) = c.to_digit(10) {
                *said.last_mut().expect("there is one") = level as u8;
                continue;
            }
            let new = self.said.len() as u32;
            at = *self.further.entry((at, c)).or_insert(new);
            if at == new {
                self.said.push(Box::default());
            }
            said.push(0);
            self.letters.insert(c);
        }
        self.said[at as usize] = said.into();
    }

    /// A letter as the rules know it: small, and without the signs on it that they do not know.
    fn known(&self, letter: &str) -> char {
        let mut signs = letter.nfd();
        let small = |c: char| if c.to_lowercase().count() == 1 { c.to_lowercase().next().unwrap_or(c) } else { c };
        let first = signs.next().map_or(EDGE, |c| as_known(small(c)));
        let with = |letter: char, sign: char| {
            let mut with = [letter, sign].into_iter().nfc();
            with.next().filter(|one| with.next().is_none() && self.letters.contains(one))
        };
        // The comma under a letter of Romanian is often written as a cedilla.
        let or_comma = |letter, sign| (sign == '\u{327}').then(|| with(letter, '\u{326}')).flatten();
        signs.fold(first, |letter, sign| with(letter, sign).or_else(|| or_comma(letter, sign)).unwrap_or(letter))
    }

    /// The letters of a word before which it may be divided, by their number in it; `cut` where one is left out after it.
    fn places(&self, word: &[char], cut: bool) -> Vec<usize> {
        let end = cut.then_some(LEFT_OUT[0]);
        let all: Vec<char> = [EDGE].into_iter().chain(word.iter().copied()).chain(end).chain([EDGE]).collect();
        let mut levels = vec![0u8; all.len() + 1];
        for from in 0..all.len() {
            let mut at = 0;
            for c in &all[from..] {
                let Some(&further) = self.further.get(&(at, *c)) else { break };
                at = further;
                for (level, said) in levels[from..].iter_mut().zip(&self.said[at as usize]) {
                    *level = (*level).max(*said);
                }
            }
        }
        let [before, after] = self.least;
        let is_place = |nth: &usize| *nth >= before && word.len() - nth >= after && levels[nth + 1] % 2 == 1;
        (1..word.len()).filter(is_place).collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A word with a stroke at every place where it may be divided.
    fn divided(language: &str, word: &str, then: &str) -> String {
        let places = rules_of(Some(language)).unwrap().places(word, then);
        let mut out = String::new();
        for (at, c) in word.char_indices() {
            if places.contains(&at) {
                out.push('-');
            }
            out.push(c);
        }
        out
    }

    #[test]
    fn a_rule_says_where_a_word_is_divided_and_the_highest_holds() {
        let file = "% hyphenmins:\n%     typesetting:\n%         left: 2\n%         right: 3\n\\patterns{ % so\n1b a2b1c .ab3 % 1a\n}\n";
        let rules = Patterns::read(file);
        let of = |word: &str| rules.places(&word.chars().collect::<Vec<_>>(), false);
        assert_eq!(rules.least, [2, 3]);
        // `1b` divides before a b, `a2b1c` not where an a stands before it but before the c, and `.ab3` after the first two.
        assert_eq!(of("ccbccc"), [2]);
        assert_eq!(of("ccabccc"), [4]);
        assert_eq!(of("abdddd"), [2]);
        assert!(of("cbccc").is_empty() && of("ccccbc").is_empty(), "too near an end");
    }

    #[test]
    fn ancient_greek_is_divided_by_its_own_rules() {
        for (word, is) in [
            ("ἄνθρωπος", "ἄν-θρω-πος"),
            ("Ἀθηναῖοι", "Ἀ-θη-ναῖ-οι"),
            ("ΑΘΗΝΑΙΟΙ", "Α-ΘΗ-ΝΑΙ-ΟΙ"),
            ("διαφθείροντα", "δι-α-φθεί-ρον-τα"),
            ("προὐργιαίτερον", "προὐρ-γι-αί-τε-ρον"),
            ("εὐδαιμονίᾳ", "εὐ-δαι-μο-νί-ᾳ"),
            ("ᾠδή", "ᾠ-δή"),
            ("πρᾳότης", "πρᾳ-ό-της"),
            ("Ζεύς", "Ζεύς"),
        ] {
            assert_eq!(divided("grc", word, ""), is);
            // The same where its accents and breathings are written after their letters, and where they are of modern Greek.
            let apart: String = word.nfd().collect();
            assert_eq!(divided("grc", &apart, "").nfc().collect::<String>(), is.nfc().collect::<String>());
        }
        // A sign that the rules do not know is as if it were not there.
        assert_eq!(divided("grc", "ἀγᾱθός", ""), "ἀ-γᾱ-θός");
        assert_eq!(divided("grc", "κᾱ́λλος", ""), "κᾱ́λ-λος");
    }

    #[test]
    fn what_stands_before_a_letter_that_is_left_out_is_not_parted_from_what_is_before_it() {
        // Of itself the last consonant goes to the next line with what follows; where nothing does, it stays.
        for sign in ["\u{2019}", "'", "\u{1fbd}", "\u{1fbf}", "\u{2bc}"] {
            assert_eq!(divided("grc", "κατ", sign), "κατ");
            assert_eq!(divided("grc", "τοῦτ", sign), "τοῦτ");
            assert_eq!(divided("grc", "ἀλλ", sign), "ἀλλ", "{sign}");
        }
        assert_eq!(divided("grc", "ἀλλ’ἐγώ", ""), "ἀλλ’ἐ-γώ");
    }

    #[test]
    fn other_languages_are_divided_by_the_library_and_one_without_rules_not_at_all() {
        assert_eq!(divided("en-GB", "extensive", ""), "ex-ten-sive");
        assert_eq!(divided("nn", "forfattaren", ""), divided("nb", "forfattaren", ""));
        let whole = divided("fr", "différence", "");
        let apart: String = "différence".nfd().collect();
        assert_eq!(divided("fr", &apart, "").nfc().collect::<String>(), whole);
        assert!(whole.contains('-'));
        for code in ["ja", "../fonts", "GRC", ""] {
            assert!(rules_of(Some(code)).is_none(), "{code}");
        }
    }

    #[test]
    fn romanian_is_divided_by_the_rules_of_libreoffice_and_bosnian_as_croatian() {
        let words = ["bibliotecă", "școală", "învățământ", "Constituție", "fereastră", "noapte"];
        let divided_all = words.map(|word| divided("ro", word, ""));
        assert_eq!(
            divided_all,
            ["bi-bli-o-te-că", "școa-lă", "în-vă-țământ", "Con-sti-tu-ție", "fe-reas-tră", "noap-te"]
        );
        // With the cedilla that is often written for the comma.
        assert_eq!(divided("ro", "învăţământ", ""), "în-vă-ţământ");
        assert_eq!(divided("bs", "književnost", ""), divided("hr", "književnost", ""));
        assert!(divided("bs", "književnost", "").contains('-'));
    }
}
