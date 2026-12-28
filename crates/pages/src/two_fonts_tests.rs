//! Words that a font has not all the letters of, so that they are set in more than one: each letter whole, with what was
//! typed over and under it, from the first of the fonts that has it.

use std::sync::Arc;

use serde_json::json;

use crate::read::letters::{Cluster, Shaped};
use crate::read::reading_tests::{of, read_in};
use crate::read::ready::Ready;
use crate::read::settings::Look;
use crate::set::book::Book;
use crate::set::flow_tests::small;
use crate::tell::told::{Trouble, told};
use glaukopis_document::fixtures::{para, text};

/// The letters of some words set in a font: each with the font that it is of, and of how many signs it is made.
fn letters(font: &str, words: &str) -> Vec<(String, String, usize)> {
    let look = Arc::new(Look { font: font.into(), ..Look::default() });
    let mut ready = Ready::new(look.clone());
    ready.given(words, &look, 0);
    let ready = ready.done();
    let set = Shaped::of(&ready, 0..ready.text.len());
    let one = |of: &Cluster| {
        let family = set.faces[usize::from(of.face)].font.info().family.clone();
        (ready.text[of.start..of.end].to_owned(), family, set.glyphs(of).len())
    };
    set.clusters.iter().map(one).collect()
}

#[test]
fn a_letter_is_whole_and_of_the_first_font_that_has_it() {
    // Andika has α, ω and the signs over them, but none of these letters with two of them, nor ν, ε, ς and η.
    let set = letters("Andika", "ἄνδρες, ἂν ὥσπερ ἀλήθειά");
    let of = |family: &str| -> String {
        set.iter().filter(|(_, of, _)| of == family).map(|(letter, ..)| letter.as_str()).collect()
    };
    assert_eq!((&*of("Andika"), &*of("Inter")), ("δρ,  σπρ λθ", "ἄνεςἂνὥεἀήειά"));
    assert!(set.iter().all(|(_, _, signs)| *signs == 1), "{set:?}");

    // Of any script, and also where the fonts between have only the parts of it.
    for (font, words, letter, family) in [
        ("Libertinus Sans", "Ӂ", "Ӂ", "Inter"),
        ("DejaVu Sans Mono", "tiếng", "ế", "Liberation Mono"),
        ("Libertinus Sans", "\u{fb2a}לום", "\u{fb2a}", "Liberation Sans"),
        ("Andika", "ᾱ\u{301}", "ᾱ\u{301}", "Inter"),
        // Of the two numbers that Unicode has for this one, no font need have both.
        ("Libertinus Serif", "\u{1f71}\u{212b}", "\u{1f71}", "Libertinus Serif"),
    ] {
        let set = letters(font, words);
        let is_it = |(of, set_in, signs): &(String, String, usize)| {
            of == letter && set_in == family && (*signs == 1 || of.chars().count() > 1)
        };
        assert!(set.iter().any(is_it), "{letter} in {font}: {set:?}");
    }
}

#[test]
fn a_letter_that_was_typed_with_its_accent_after_it_is_of_one_font_with_that() {
    // Andika has the accents, and α and ω, and none of the other letters here.
    for (font, words, of) in [
        ("Andika", "ο\u{301}τι", [("ο\u{301}", "Inter", 1), ("τ", "Inter", 1), ("ι", "Inter", 1)]),
        ("Andika", "ω\u{314}ς\u{304} ", [("ω\u{314}", "Andika", 2), ("ς\u{304}", "Inter", 2), (" ", "Andika", 1)]),
        // It has no loose accents, but the letter with one.
        (
            "Courier Prime",
            "e\u{301}te",
            [("e\u{301}", "Courier Prime", 1), ("t", "Courier Prime", 1), ("e", "Courier Prime", 1)],
        ),
    ] {
        let of = of.map(|(letter, family, signs)| (letter.to_owned(), family.to_owned(), signs));
        assert_eq!(letters(font, words), of);
    }
}

#[test]
fn what_a_font_has_not_is_told_of_with_the_font_it_is_of() {
    for (words, lacking) in [
        // What would be put together of what it has.
        ("ἄρα Ὦ ὥρα", "ἄὥὮ"),
        // It has the accent of the one, and the letter of the other.
        ("ο\u{301} α\u{342}", "\u{342}ο"),
    ] {
        let design = small(300.0, 200.0, json!({"text": {"font": "Andika"}}));
        let book = Book::new(read_in(&of(vec![para(vec![text(words)])]), &design, "chicago-author-date"), design);
        let said = told(&book, &[]).trouble;
        let [Trouble::Letters { family, letters, set_in }] = &said[..] else { panic!("{said:?}") };
        assert_eq!((family.as_str(), letters.as_str(), &set_in[..]), ("Andika", lacking, &["Inter".to_owned()][..]));
    }
}
