//! Words that a font has not all the letters of, so that they are set in another: all of a word in the first of the fonts
//! that has all of it, and each letter whole, with what was typed over and under it.

use std::sync::Arc;

use serde_json::json;

use crate::read::letters::{Cluster, Shaped, Stretches};
use crate::read::reading_tests::{of, read_in};
use crate::read::ready::Ready;
use crate::read::settings::Look;
use crate::set::book::Book;
use crate::set::flow_tests::small;
use crate::set::lines::{Bit, Line, Measured};
use crate::tell::told::{Trouble, told};
use glaukopis_document::fixtures::{para, text};

/// The letters of some words set in a font: each with the font that it is of, and of how many signs it is made.
fn letters(font: &str, words: &str) -> Vec<(String, String, usize)> {
    let look = Arc::new(Look { font: font.into(), ..Look::default() });
    let mut ready = Ready::new(look.clone());
    ready.given(words, &look, 0);
    set_in(&ready.done())
}

/// The same of the letters of a text.
fn set_in(ready: &Ready) -> Vec<(String, String, usize)> {
    let set = Shaped::of(ready, 0..ready.text.len());
    let one = |of: &Cluster| {
        let family = set.faces[usize::from(of.face)].font.info().family.clone();
        (ready.text[of.start..of.end].to_owned(), family, set.glyphs(of).len())
    };
    set.clusters.iter().map(one).collect()
}

/// The letters that stand beside each other in one font, with that.
fn stretches(set: &[(String, String, usize)]) -> Vec<(String, &str)> {
    let stretches = set.chunk_by(|a, b| a.1 == b.1);
    stretches.map(|of| (of.iter().map(|of| of.0.as_str()).collect(), of[0].1.as_str())).collect()
}

#[test]
fn no_word_is_of_two_fonts() {
    for (font, words, of) in [
        // Andika has α, λ and θ, and not ε and ν. The comma and the space are of no word.
        ("Andika", "λαθεν, ἄλλα θ", &[("λαθεν", "Inter"), (", ", "Andika"), ("ἄλλα", "Inter"), (" θ", "Andika")][..]),
        // Literata has Russian, and not the third letter of the first of these Bashkir words.
        ("Literata", "баҡса ул", &[("баҡса", "Libertinus Serif"), (" ул", "Literata")]),
        (
            "DejaVu Sans Mono",
            "(tiếng)",
            &[("(", "DejaVu Sans Mono"), ("tiếng", "Liberation Mono"), (")", "DejaVu Sans Mono")],
        ),
        // Written with no spaces between the words: each letter is asked for by itself, and all are there.
        ("Literata", "a ພາສາລາວ", &[("a ", "Literata"), ("ພາສາລາວ", "DejaVu Sans Mono")]),
    ] {
        let set = letters(font, words);
        let of: Vec<(String, &str)> = of.iter().map(|(letters, family)| ((*letters).to_owned(), *family)).collect();
        assert_eq!(stretches(&set), of, "{words} in {font}");
    }
    // From right to left the letters stand the other way round.
    let set = letters("Libertinus Sans", "\u{fb2a}לום לום");
    let of = [("םול ".to_owned(), "Libertinus Sans"), ("םול\u{fb2a}".to_owned(), "Liberation Sans")];
    assert_eq!(stretches(&set), of);
}

/// A text of words that Andika is said to set, each upright or italic, and of what the program puts there.
fn in_andika(words: &[(&str, bool, bool)]) -> Ready {
    let look = |italic: bool| Arc::new(Look { font: "Andika".into(), italic, ..Look::default() });
    let looks = [look(false), look(true)];
    let mut ready = Ready::new(looks[0].clone());
    for (n, (words, italic, made)) in (0..).zip(words) {
        let look = &looks[usize::from(*italic)];
        if *made { ready.made(words, look, n * 100) } else { ready.words(words, look, n * 100) }
    }
    ready.done()
}

#[test]
fn a_word_is_of_one_font_also_where_it_is_not_all_of_one_look_or_may_be_divided() {
    let set = |words: &[(&str, bool, bool)]| set_in(&in_andika(words));
    // What is italic lacks nothing, and what is upright does; and the other way round.
    for words in [[("λα", true, false), ("θεν", false, false)], [("εν", true, false), ("θα", false, false)]] {
        assert_eq!(stretches(&set(&words)), [([words[0].0, words[1].0].concat(), "Inter")]);
    }
    assert_eq!(
        stretches(&set(&[("λα\u{ad}θεν θ", false, false)])),
        [("λα\u{ad}θεν".to_owned(), "Inter"), (" θ".to_owned(), "Andika")]
    );
    // The number of a note after a word is as every other.
    let of = [("λεν".to_owned(), "Inter"), ("12".to_owned(), "Andika")];
    assert_eq!(stretches(&set(&[("λεν", false, false), ("12", true, true)])), of);
}

#[test]
fn what_is_set_again_of_a_word_is_of_the_font_that_the_rest_has_come_to_be_of() {
    let of = |words: &str| in_andika(&[(words, false, false)]);
    let (before, after) = (of("λα\u{ad}θα"), of("λα\u{ad}θε"));
    let was = Shaped::of(&before, 0..before.text.len());
    let now = Shaped::with(&after, 0..after.text.len(), &Stretches::of([&was].into_iter()));
    let families =
        |set: &Shaped| -> Vec<String> { set.faces.iter().map(|face| face.font.info().family.clone()).collect() };
    assert_eq!((families(&was), families(&now)), (vec!["Andika".to_owned()], vec!["Inter".to_owned()]));
}

#[test]
fn the_hyphen_of_a_word_that_is_divided_is_of_the_font_of_the_word() {
    let ready = in_andika(&[("λα\u{ad}θεν λα\u{ad}θα", false, false)]);
    let hyphen = |after: &str| {
        let measured = Measured::new(ready.clone());
        let at = ready.text.find(after).unwrap() + after.len();
        let line = Line { start: 0, end: at, hyphen: true, ..Line::default() };
        let set = measured.set(&line);
        let last = set.bits.iter().rev().find_map(|bit| match bit {
            Bit::Text { item, .. } => Some((item.text.to_string(), item.font.info().family.clone())),
            _ => None,
        });
        last.unwrap()
    };
    assert_eq!(hyphen("λα").1, "Inter");
    assert_eq!(hyphen("θεν λα").1, "Andika");
}

#[test]
fn a_letter_is_whole_and_of_the_first_font_that_has_it() {
    // Andika has α, ω and the signs over them, but none of these letters with two of them, nor ν, ε, ς and η.
    let set = letters("Andika", "ἄ ν δ ρ ε ς, ἂ ὥ σ π ἀ λ ή θ ι ά");
    let of = |family: &str| -> String {
        set.iter().filter(|(_, of, _)| of == family).map(|(letter, ..)| letter.trim()).collect()
    };
    assert_eq!((&*of("Andika"), &*of("Inter")), ("δρ,σπλθ", "ἄνεςἂὥἀήιά"));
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
        ("Andika", "ω\u{314} ς\u{304}", [("ω\u{314}", "Andika", 2), (" ", "Andika", 1), ("ς\u{304}", "Inter", 2)]),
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
