//! Which script the letters of a text are of, as Unicode says it, for the fonts that stand beside a font for single scripts:
//! Greek in one and Hebrew in another, where the rest is in that.
//!
//! They are said where the font is, as one thing with it ([`FontSaid`]): beside one that the document has by a name, and
//! beside one that a look says itself. So they hold for the texts that have that font from there, and for no other.
//!
//! Signs that are of no script, as spaces, full stops and figures, go with the letters of a script where these stand at
//! both sides of them, so that a Greek sentence is of one font, and a comma after a Greek word in an English one is as the
//! others there. Accents go with their letter.

use std::collections::{BTreeMap, BTreeSet};
use std::ops::Range;
use std::sync::{Arc, OnceLock};

use serde::{Deserialize, Serialize};
use serde_json::Value;
use unicode_normalization::UnicodeNormalization;
use unicode_script::{Script, ScriptExtension, UnicodeScript};

use super::ready::Ready;

/// A font as it is said: a family, and beside it the fonts that letters of single scripts are set in. They are one thing:
/// what takes the family from somewhere takes them with it, and what says a family itself has those it says, or none.
///
/// It is written as the name of the family; and where it has fonts for scripts, with these by the four letters that Unicode
/// has for each: `{"family": "Andika", "scripts": {"Grek": "Literata"}}`.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(from = "Written", into = "Written")]
pub struct FontSaid {
    pub family: String,
    /// Nothing where there are none, as beside nearly every font.
    pub(super) scripts: Option<Arc<OfScripts>>,
}

/// The fonts for single scripts that stand beside a font.
#[derive(Debug, PartialEq)]
pub(super) struct OfScripts(Vec<(Script, Arc<str>)>);

/// A font as it is written.
#[derive(Serialize, Deserialize)]
#[serde(untagged)]
enum Written {
    Family(String),
    With {
        family: String,
        #[serde(default)]
        scripts: BTreeMap<String, String>,
    },
}

/// Whether something is a font that is written with fonts for scripts: that is one thing, and no set of things that are
/// each said by themselves, as the fonts of a document are, of which one may be called `family`.
pub(super) fn is_font_with_scripts(value: &Value) -> bool {
    let Some(said) = value.as_object().filter(|said| said.len() == 2) else { return false };
    let is_scripts = |of: &Value| of.as_object().is_some_and(|of| of.values().all(Value::is_string));
    said.get("family").is_some_and(Value::is_string) && said.get("scripts").is_some_and(is_scripts)
}

impl From<Written> for FontSaid {
    fn from(written: Written) -> Self {
        match written {
            Written::Family(family) => FontSaid { family, scripts: None },
            Written::With { family, scripts } => FontSaid { family, scripts: OfScripts::read(&scripts) },
        }
    }
}

impl From<FontSaid> for Written {
    fn from(font: FontSaid) -> Self {
        let FontSaid { family, scripts } = font;
        let Some(of) = scripts else { return Written::Family(family) };
        let scripts = of.0.iter().map(|(script, family)| (script.short_name().to_owned(), (**family).to_owned()));
        Written::With { family, scripts: scripts.collect() }
    }
}

/// A font with no other for any script.
impl From<&str> for FontSaid {
    fn from(family: &str) -> Self {
        FontSaid { family: family.to_owned(), scripts: None }
    }
}

impl FontSaid {
    /// All the fonts that letters may be set in where this is said: the family, and those for single scripts.
    pub fn all(&self) -> impl Iterator<Item = &str> {
        let of_scripts = self.scripts.iter().flat_map(|of| of.0.iter().map(|(_, family)| &**family));
        std::iter::once(self.family.as_str()).chain(of_scripts)
    }

    /// The one of these that a letter is to be set in.
    pub(crate) fn of(&self, letter: char) -> &str {
        self.scripts.as_ref().and_then(|of| of.font(letter.script())).map_or(&self.family, |family| family)
    }

    /// Whether there is a font for some script beside the family.
    pub(crate) fn has_scripts(&self) -> bool {
        self.scripts.is_some()
    }
}

impl OfScripts {
    /// Those that are written, but what is of no script or names no font; nothing where there are none.
    fn read(written: &BTreeMap<String, String>) -> Option<Arc<OfScripts>> {
        let of =
            written.iter().filter_map(|(code, family)| Some((Script::from_short_name(code)?, family.trim().into())));
        let is_font = |(script, family): &(Script, Arc<str>)| is_one(*script) && !family.is_empty();
        let of: Vec<(Script, Arc<str>)> = of.filter(is_font).collect();
        (!of.is_empty()).then(|| Arc::new(OfScripts(of)))
    }

    pub(super) fn font(&self, script: Script) -> Option<&Arc<str>> {
        self.0.iter().find(|(of, _)| *of == script).map(|(_, family)| family)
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
    use serde_json::json;

    use super::super::settings::Look;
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
    fn a_font_is_written_by_its_name_and_with_those_for_scripts_where_it_has_some() {
        let read = |written: Value| FontSaid::deserialize(&written).unwrap();
        let font = read(json!({"family": "Literata", "scripts": {
            "Cyrl": " Inter ", "Grek": "Libertinus Serif", "Hebr": "", "Nope": "None", "Zyyy": "None"
        }}));
        assert_eq!(font.all().collect::<Vec<_>>(), ["Literata", "Inter", "Libertinus Serif"]);
        assert_eq!(
            ['a', 'б', 'γ', 'ש', ','].map(|letter| font.of(letter)),
            ["Literata", "Inter", "Libertinus Serif", "Literata", "Literata"]
        );
        let written = json!({"family": "Literata", "scripts": {"Cyrl": "Inter", "Grek": "Libertinus Serif"}});
        assert_eq!((json!(font), read(written.clone())), (written.clone(), font.clone()));
        assert!(is_font_with_scripts(&written) && !is_font_with_scripts(&json!({"by": 1})));
        // Fonts of a document that are called so.
        assert!(!is_font_with_scripts(&json!({"family": "Literata", "scripts": "Inter"})));
        assert!(!is_font_with_scripts(&json!({"family": "Literata", "scripts": written})));
        // With none it is the name alone, however it was written.
        for alone in [json!("Literata"), json!({"family": "Literata"}), json!({"family": "Literata", "scripts": {}})] {
            let font = read(alone);
            assert_eq!((json!(font), font.has_scripts()), (json!("Literata"), false));
        }
        assert!(FontSaid::deserialize(&json!({"scripts": {"Grek": "Inter"}})).is_err(), "a font has a family");
    }
}
