//! Words shortened with a full stop, which ends no sentence: so a paragraph
//! that is parted only where a sentence ends (`Parted::Sentence`, `lines.rs` of
//! the pages) is not parted after *Dr.* or *f.eks.*, and a citation after *et
//! al.* leaves the full stop where it is (`beside.rs`). A short list for each
//! language the program is written in, by the language of the word; where that
//! is not known, all of them; and the Latin that scholars shorten in every
//! language. Besides those, a single capital letter with a full stop, as in
//! *J. R. Tully*, and any word with a full stop within it, as *e.g.* or *bl.a.*,
//! are shortened. Where it is in doubt a word is taken to be shortened, since
//! the text is then parted at another sentence, or left as it was written.

/// The shortened words of each language, in small letters, without their last full stop.
const ALL: &[(&str, &[&str])] = &[
    (
        "en",
        &[
            "mr", "mrs", "ms", "dr", "st", "prof", "rev", "gen", "col", "lt", "sgt", "capt", "jr", "sr", "vs", "etc",
            "cf", "approx", "ca", "vol", "vols", "ed", "eds", "pp", "ch", "chap", "fig", "figs", "viz", "al", "jan",
            "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec", "mt", "ave", "esp", "incl",
        ],
    ),
    (
        "nb",
        &[
            "dvs", "osv", "mfl", "mv", "ca", "jf", "kap", "nr", "pga", "iflg", "evt", "ev", "hhv", "ifm", "fr", "hr",
            "dr", "prof", "st", "kl", "sml", "vedr", "tlf", "ang", "etc", "bd", "fig", "red", "utg", "inkl", "ekskl",
            "jan", "feb", "aug", "sep", "sept", "okt", "nov", "des",
        ],
    ),
    (
        "nn",
        &[
            "dvs", "osv", "osb", "mfl", "mv", "ca", "jf", "kap", "nr", "pga", "evt", "ev", "hhv", "fr", "hr", "dr",
            "prof", "st", "kl", "sml", "tlf", "etc", "bd", "fig", "red", "utg", "inkl", "jan", "feb", "aug", "sep",
            "sept", "okt", "nov", "des",
        ],
    ),
    (
        "da",
        &[
            "dvs", "osv", "ca", "jf", "kap", "nr", "pga", "evt", "mht", "hhv", "fr", "hr", "dr", "prof", "st", "kl",
            "tlf", "vedr", "etc", "bd", "fig", "red", "inkl", "ekskl", "jan", "feb", "aug", "sep", "sept", "okt",
            "nov", "dec",
        ],
    ),
    (
        "sv",
        &[
            "dvs", "osv", "ca", "jfr", "nr", "kap", "hr", "fr", "dr", "prof", "resp", "ev", "kl", "st", "tel", "etc",
            "bd", "fig", "red", "inkl", "exkl", "jan", "feb", "aug", "sep", "sept", "okt", "nov", "dec",
        ],
    ),
    (
        "de",
        &[
            "usw", "bzw", "ca", "vgl", "nr", "kap", "hr", "fr", "dr", "prof", "st", "abb", "bd", "hrsg", "evtl", "ggf",
            "inkl", "sog", "etc", "jh", "jhdt", "tel", "str", "abs", "anm", "jan", "feb", "aug", "sept", "okt", "nov",
            "dez",
        ],
    ),
    (
        "fr",
        &[
            "m", "mme", "mlle", "mm", "dr", "st", "ste", "cf", "env", "etc", "ex", "vol", "chap", "fig", "av", "apr",
            "éd", "pp", "janv", "févr", "avr", "juil", "sept", "oct", "nov", "déc",
        ],
    ),
    (
        "it",
        &[
            "sig", "sigg", "dott", "prof", "ecc", "cfr", "ca", "vol", "cap", "fig", "es", "sec", "pag", "pagg", "ed",
            "gen", "feb", "mar", "apr", "giu", "lug", "ago", "sett", "ott", "nov", "dic",
        ],
    ),
    // Japanese ends its sentences with a mark of its own, and shortens nothing with a full stop.
    ("ja", &[]),
];

/// Those of every language, and of the two words before the full stop, in *et al.*
const EVERYWHERE: &[&str] = &["cf", "cit", "etc", "f", "ff", "ibid", "viz", "et al"];

/// The shortened words of a language, by its tag; none where it is not one of those above.
fn of(language: &str) -> Option<&'static [&'static str]> {
    let code = language.split(['-', '_']).next().unwrap_or(language).to_lowercase();
    let code = if code == "no" { "nb" } else { code.as_str() };
    ALL.iter().find(|(tag, _)| *tag == code).map(|(_, words)| *words)
}

/// Whether the last word of some words, which ends with a full stop, is shortened, in a language where it is known.
pub fn is_shortened(words: &str, language: Option<&str>) -> bool {
    let Some(word) = words.trim_end().strip_suffix('.') else { return false };
    // An ellipsis of full stops ends a sentence.
    if word.ends_with('.') {
        return false;
    }
    let mut last = word.split_whitespace().rev();
    let (word, ahead) = (last.next().unwrap_or(word), last.next().unwrap_or_default());
    let word = word.trim_start_matches(|c: char| !c.is_alphanumeric());
    let mut letters = word.chars();
    match (letters.next(), letters.next()) {
        (None, _) => return false,
        // A letter that stands for a name.
        (Some(first), None) if first.is_uppercase() => return true,
        _ => {}
    }
    if word.contains('.') {
        return true;
    }
    let small = word.to_lowercase();
    if EVERYWHERE.contains(&small.as_str())
        || EVERYWHERE.contains(&format!("{} {small}", ahead.to_lowercase()).as_str())
    {
        return true;
    }
    let known = |words: &[&str]| words.contains(&small.as_str());
    match language.and_then(of) {
        Some(words) => known(words),
        None => ALL.iter().any(|(_, words)| known(words)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_word_shortened_in_its_language_ends_no_sentence() {
        for (words, language) in [
            ("It was said by Dr.", "en"),
            ("as (e.g.", "en"),
            ("Det var f.eks.", "nb"),
            ("Det var bl.a.", "nn-NO"),
            ("Han kom kl.", "no"),
            ("Er sagte z.B.", "de"),
            ("Il a vu M.", "fr"),
            ("Written by J.", "en"),
            ("Written by J. R.", "it"),
            ("Vist av Smith et al.", "nb"),
            ("Smith (1979), 45 ff.", "da"),
        ] {
            assert!(is_shortened(words, Some(language)), "{words}");
        }
        for (words, language) in [
            ("He came home.", "en"),
            ("Hun kom hjem.", "nb"),
            ("Det var al.", "nb"),
            ("And then...", "en"),
            ("Ja.", "ja"),
            ("I.", "en"),
        ] {
            let shortened = is_shortened(words, Some(language));
            // A single capital letter is a name, also where it is a word of its own.
            assert_eq!(shortened, words == "I.", "{words}");
        }
        // A word of another language than its own is shortened only where that is known; in doubt, it is.
        assert!(!is_shortened("Det var dr.", Some("ja")));
        assert!(is_shortened("Det var osv.", None));
    }
}
