//! Which script the letters of a text are of, as Unicode says it, for the fonts that a document has for single scripts:
//! Greek in one and Hebrew in another, whatever font the look of a text names.
//!
//! Signs that are of no script, as spaces, full stops and figures, go with the letters of a script where these stand at
//! both sides of them, so that a Greek sentence is of one font, and a comma after a Greek word in an English one is as the
//! others there. Accents go with their letter.

use std::collections::{BTreeMap, BTreeSet};
use std::ops::Range;
use std::sync::{Arc, OnceLock};

use unicode_normalization::UnicodeNormalization;
use unicode_script::{Script, ScriptExtension, UnicodeScript};

use super::ready::Ready;
use super::settings::Look;

/// How the name of a font in the design begins that is for a script, before the code of that: `script:Grek`. What the
/// writer calls a font has no such sign in it.
const SCRIPT: &str = "script:";

/// The fonts of a document for single scripts.
#[derive(Debug, Clone, PartialEq, Hash)]
pub struct OfScripts(Vec<(Script, Arc<str>)>);

impl OfScripts {
    /// Those among the fonts of a design; nothing where there are none.
    pub(super) fn among(fonts: &BTreeMap<String, String>) -> Option<Arc<OfScripts>> {
        let named =
            fonts.range(SCRIPT.to_owned()..).map_while(|(name, family)| Some((name.strip_prefix(SCRIPT)?, family)));
        let of = named.filter_map(|(code, family)| Some((Script::from_short_name(code)?, family.trim().into())));
        let is_font = |(script, family): &(Script, Arc<str>)| is_one(*script) && !family.is_empty();
        let of: Vec<(Script, Arc<str>)> = of.filter(is_font).collect();
        (!of.is_empty()).then(|| Arc::new(OfScripts(of)))
    }

    pub(super) fn font(&self, script: Script) -> Option<&Arc<str>> {
        self.0.iter().find(|(of, _)| *of == script).map(|(_, family)| family)
    }
}

impl Look {
    /// The fonts that letters in this look may be set in: the one it names, and those for single scripts.
    pub(super) fn fonts(&self) -> impl Iterator<Item = &str> {
        let of_scripts = self.scripts.iter().flat_map(|of| of.0.iter().map(|(_, family)| &**family));
        std::iter::once(self.font.as_str()).chain(of_scripts)
    }

    /// The one of these that a letter is to be set in.
    pub(super) fn font_of(&self, letter: char) -> &str {
        self.scripts.as_ref().and_then(|of| of.font(letter.script())).map_or(&self.font, |family| family)
    }
}

/// Whether it is a script, and not what Unicode says of signs that are of many, of accents, and of what it does not know.
fn is_one(script: Script) -> bool {
    !matches!(script, Script::Common | Script::Inherited | Script::Unknown)
}

/// The code of the script that a letter is of, with what is over and under it; nothing of a sign that is of none.
pub fn code_of(letter: &str) -> Option<&'static str> {
    letter.chars().map(|c| c.script()).find(|script| is_one(*script)).map(Script::short_name)
}

/// The codes of all the scripts that Unicode has letters of, in order.
pub fn all() -> &'static [&'static str] {
    static ALL: OnceLock<Vec<&'static str>> = OnceLock::new();
    ALL.get_or_init(|| {
        let mut last = Script::Unknown;
        let anew = |script: &Script| std::mem::replace(&mut last, *script) != *script;
        let all = (char::MIN..=char::MAX).map(|c| c.script()).filter(anew).filter(|script| is_one(*script));
        all.map(Script::short_name).collect::<BTreeSet<_>>().into_iter().collect()
    })
}

/// The scripts that a sign is used with, where Unicode says that these are few, as a comma of Arabic or the point over the
/// line of Greek; nothing of one that may stand anywhere.
fn used_with(sign: char) -> Option<ScriptExtension> {
    // The point of Greek has two numbers, and Unicode says it of the one that is the usual.
    let sign = std::iter::once(sign).nfc().next()?;
    Some(sign.script_extension()).filter(|of| !of.is_common() && !of.is_inherited() && !of.is_empty())
}

/// The script that each stretch of a part of a text is set as, one after another; nothing of signs that go with no letters.
///
/// Where no letter stands at one side of a sign, since the text begins or ends there, the letter that it ends or begins with
/// is taken for it: so the full stop of a Greek paragraph is Greek, and that after a Greek word that an English one ends with
/// is not. A sign that is used with few scripts goes with a letter of one of these at one side of it. The numbers that the
/// program counts, of notes and of numberings, are alike wherever they stand, and go with nothing.
pub(super) fn stretches(ready: &Ready, range: &Range<usize>) -> Vec<(Range<usize>, Option<Script>)> {
    let counted: Vec<Range<usize>> = ready.counted().collect();
    let is_counted = |at: usize| counted.iter().any(|of| of.contains(&at));
    let letter = |(at, c): (usize, char)| Some(c.script()).filter(|script| is_one(*script) && !is_counted(at));
    let text = &ready.text;
    let within = |of: Range<usize>| text[of.clone()].char_indices().map(move |(at, c)| (of.start + at, c));

    let last = || within(range.end..text.len()).rev().find_map(letter);
    let mut before = within(0..range.start).rev().find_map(letter);
    // Of each sign the letter that is before it.
    let mut all: Vec<(usize, char, Option<Script>)> = Vec::with_capacity(range.len());
    for (at, c) in within(range.clone()) {
        all.push((at, c, before));
        before = letter((at, c)).or(before);
    }
    let first = within(0..range.start).find_map(letter).or_else(|| within(range.clone()).find_map(letter));
    let (first, last) = (first, last().or(before));
    let mut after = within(range.end..text.len()).find_map(letter).or(first);
    let mut set_as: Vec<Option<Script>> = vec![None; all.len()];
    for (n, (at, c, before)) in all.iter().enumerate().rev() {
        let before = before.or(last);
        set_as[n] = match c.script() {
            script if is_one(script) => Some(script),
            _ if is_counted(*at) => None,
            _ => match used_with(*c) {
                Some(scripts) => [before, after].into_iter().flatten().find(|script| scripts.contains_script(*script)),
                None => before.filter(|before| after == Some(*before)),
            },
        };
        after = letter((*at, *c)).or(after);
    }
    let mut out: Vec<(Range<usize>, Option<Script>)> = Vec::new();
    for ((at, c, _), script) in all.iter().zip(set_as) {
        let end = at + c.len_utf8();
        match out.last_mut() {
            Some((of, before)) if *before == script || c.script() == Script::Inherited => of.end = end,
            _ => out.push((*at..end, script)),
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    fn of(text: &str) -> Vec<(String, &'static str)> {
        let look = Arc::new(Look::default());
        let mut ready = Ready::new(look.clone());
        ready.words(text, &look, 0);
        let all = stretches(&ready, &(0..text.len()));
        // The same where it is asked for in parts.
        for half in text.char_indices().map(|(at, _)| at) {
            let mut parts = stretches(&ready, &(0..half));
            for (range, script) in stretches(&ready, &(half..text.len())) {
                match parts.last_mut() {
                    Some((of, before)) if *before == script => of.end = range.end,
                    _ => parts.push((range, script)),
                }
            }
            let is_accent = text[half..].starts_with(|c: char| c.script() == Script::Inherited);
            assert!(is_accent || parts == all, "{text} at {half}: {parts:?}");
        }
        all.into_iter().map(|(of, script)| (text[of].to_owned(), script.map_or("", Script::short_name))).collect()
    }

    fn are(all: &[(&str, &'static str)]) -> Vec<(String, &'static str)> {
        all.iter().map(|(text, script)| ((*text).to_owned(), *script)).collect()
    }

    #[test]
    fn signs_of_no_script_go_with_the_letters_at_both_sides_of_them() {
        assert_eq!(
            of("the word λόγος, or 2 λόγοι."),
            are(&[
                ("the word", "Latn"),
                (" ", ""),
                ("λόγος", "Grek"),
                (", ", ""),
                ("or", "Latn"),
                (" 2 ", ""),
                ("λόγοι", "Grek"),
                (".", ""),
            ])
        );
        assert_eq!(of("«ἐν ἀρχῇ ἦν ὁ λόγος» (1, 1)."), are(&[("«ἐν ἀρχῇ ἦν ὁ λόγος» (1, 1).", "Grek")]));
        assert_eq!(of("да и нет — yes"), are(&[("да и нет", "Cyrl"), (" — ", ""), ("yes", "Latn")]));
        assert_eq!(of("1914–1918"), are(&[("1914–1918", "")]));
    }

    #[test]
    fn accents_go_with_their_letter_and_signs_of_a_few_scripts_with_a_letter_of_one_of_these() {
        assert_eq!(
            of("a ω\u{314}\u{301} b"),
            are(&[("a", "Latn"), (" ", ""), ("ω\u{314}\u{301}", "Grek"), (" ", ""), ("b", "Latn")])
        );
        // The point over the line as Greek has it, of which there is no other letter after, and the same in Latin.
        assert_eq!(of("in λόγος\u{387} and")[2..4], are(&[("λόγος\u{387}", "Grek"), (" ", "")]));
        assert_eq!(of("col\u{b7}legi λόγος")[0], ("col\u{b7}legi".to_owned(), "Latn"));
        // The comma of Arabic, from right to left, and the sign of a long vowel in Japanese, which has no spaces.
        assert_eq!(of("so سلام، is")[2..4], are(&[("سلام،", "Arab"), (" ", "")]));
        assert_eq!(of("the コーヒー is")[2], ("コーヒー".to_owned(), "Kana"));
    }

    #[test]
    fn the_numbers_of_notes_are_as_every_other() {
        let look = Arc::new(Look::default());
        let sign = Arc::new(Look { size: 6.0, ..Look::default() });
        let mut ready = Ready::new(look.clone());
        ready.words("λόγος", &look, 0);
        ready.notes.push((0, ready.text.len()));
        ready.made("12", &sign, 5);
        ready.words(" ἦν", &look, 6);
        let all = stretches(&ready, &(0..ready.text.len()));
        let all: Vec<_> = all.into_iter().map(|(of, script)| (ready.text[of].to_owned(), script)).collect();
        let greek = Some(Script::Greek);
        assert_eq!(all, [("λόγος".to_owned(), greek), ("12".to_owned(), None), (" ἦν".to_owned(), greek)]);
    }

    #[test]
    fn a_font_for_a_script_is_one_whose_name_says_which() {
        let fonts =
            |all: &[(&str, &str)]| all.iter().map(|(name, of)| ((*name).to_owned(), (*of).to_owned())).collect();
        let of = OfScripts::among(&fonts(&[
            ("text", "Literata"),
            ("script", "None"),
            ("script:Cyrl", " Inter "),
            ("script:Grek", "Libertinus Serif"),
            ("script:Hebr", ""),
            ("script:Nope", "None"),
            ("script:Zyyy", "None"),
        ]));
        let of = of.unwrap();
        let look = Look { font: "Literata".into(), scripts: Some(of.clone()), ..Look::default() };
        assert_eq!(look.fonts().collect::<Vec<_>>(), ["Literata", "Inter", "Libertinus Serif"]);
        assert_eq!(
            ['a', 'б', 'γ', ','].map(|letter| look.font_of(letter)),
            ["Literata", "Inter", "Libertinus Serif", "Literata"]
        );
        assert_eq!((of.font(Script::Cyrillic).map(|of| &**of), of.font(Script::Hebrew)), (Some("Inter"), None));
        assert_eq!(OfScripts::among(&fonts(&[("text", "Literata"), ("zapf", "Zapfino")])), None);
    }
}
