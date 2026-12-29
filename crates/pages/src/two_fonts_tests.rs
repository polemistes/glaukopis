//! Words that a font has not all the letters of, so that they are set in another: all of a word in the first of the fonts
//! that has all of it, and each letter whole, with what was typed over and under it.

use std::collections::BTreeMap;
use std::sync::Arc;

use serde::Deserialize;
use serde_json::{Value, json};

use crate::read::letters::{Cluster, Shaped, Stretches};
use crate::read::reading_tests::{of, read_in};
use crate::read::ready::Ready;
use crate::read::scripts::FontSaid;
use crate::read::settings::{Caps, Look};
use crate::set::book::Book;
use crate::set::flow::Of;
use crate::set::flow_tests::small;
use crate::set::lines::{Bit, Line, Measured};
use crate::tell::everything::{AskedOf, everything};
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
    let hyphen = |ready: &Ready, after: &str| {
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
    let ready = in_andika(&[("λα\u{ad}θεν λα\u{ad}θα", false, false)]);
    assert_eq!(hyphen(&ready, "λα").1, "Inter");
    assert_eq!(hyphen(&ready, "θεν λα").1, "Andika");
    let ready = in_literata(&[("Grek", "Inter")], "λα\u{ad}θα and\u{ad}a");
    assert_eq!(hyphen(&ready, "λα").1, "Inter");
    assert_eq!(hyphen(&ready, "and").1, "Literata");
    // Also of some words alone that have another font than the text they stand in.
    let font = FontSaid::deserialize(&with_scripts("Andika", &[("Grek", "Libertinus Serif")])).unwrap();
    let (around, own) = (Arc::new(Look::default()), Arc::new(Look { font, ..Look::default() }));
    let mut ready = Ready::new(around.clone());
    ready.words("and ", &around, 0);
    ready.words("λα\u{ad}θα and\u{ad}a", &own, 4);
    let ready = ready.done();
    assert_eq!(hyphen(&ready, "λα").1, "Libertinus Serif");
    assert_eq!(hyphen(&ready, "θα and").1, "Andika");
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
        ("a ★ b", "★"),
    ] {
        let design = small(300.0, 200.0, json!({"text": {"font": "Andika"}}));
        let book = Book::new(read_in(&of(vec![para(vec![text(words)])]), &design, "chicago-author-date"), design);
        let said = told(&book, &[]).trouble;
        let [Trouble::Letters { family, letters, set_in, scripts }] = &said[..] else { panic!("{said:?}") };
        // The accent that is lacking alone is of the script of its letter, and a star is of none.
        let script = if lacking == "★" { &[][..] } else { &["Grek".to_owned()][..] };
        assert_eq!(scripts, script, "{words}");
        assert_eq!((family.as_str(), letters.as_str(), &set_in[..]), ("Andika", lacking, &["Inter".to_owned()][..]));
    }
}

/// A font with those for single scripts beside it, as it is written.
fn with_scripts(family: &str, scripts: &[(&str, &str)]) -> Value {
    let scripts: BTreeMap<_, _> = scripts.iter().copied().collect();
    json!({"family": family, "scripts": scripts})
}

/// A text in Literata, which has these fonts for single scripts beside it.
fn in_literata(scripts: &[(&str, &str)], words: &str) -> Ready {
    let design = small(300.0, 200.0, json!({"text": {"font": with_scripts("Literata", scripts)}}));
    let look = Arc::new(design.look(&design.paragraph("text", 0, &[])));
    let mut ready = Ready::new(look.clone());
    ready.words(words, &look, 0);
    ready.done()
}

#[test]
fn a_script_is_set_in_the_font_that_is_said_for_it_beside_the_font_of_the_look() {
    let fonts = [("Grek", "Inter"), ("Cyrl", "Andika"), ("Hebr", "Liberation Sans")];
    for (words, of) in [
        ("The word λόγος, twice.", &[("The word ", "Literata"), ("λόγος", "Inter"), (", twice.", "Literata")][..]),
        ("«ἐν ἀρχῇ», 1.", &[("«ἐν ἀρχῇ», 1.", "Inter")]),
        ("да, λόγος", &[("да", "Andika"), (", ", "Literata"), ("λόγος", "Inter")]),
        ("a ἀb", &[("a ", "Literata"), ("ἀ", "Inter"), ("b", "Literata")]),
    ] {
        let of: Vec<(String, &str)> = of.iter().map(|(letters, family)| ((*letters).to_owned(), *family)).collect();
        assert_eq!(stretches(&set_in(&in_literata(&fonts, words))), of, "{words}");
    }
    // From right to left the letters stand the other way round; the space before them stands between two scripts.
    let of = [("a ".to_owned(), "Literata"), ("אמת, אמת".chars().rev().collect(), "Liberation Sans")];
    assert_eq!(stretches(&set_in(&in_literata(&fonts, "a אמת, אמת"))), of);
}

#[test]
fn a_font_for_a_script_holds_where_the_font_that_it_is_said_with_does_and_nowhere_else() {
    let greek = |family: &str, for_greek: &str| with_scripts(family, &[("Grek", for_greek)]);
    let mut design = small(
        300.0,
        200.0,
        json!({
            "text": {"font": "@text"},
            // One of its own, with one for Greek beside it, and one that is based on it.
            "children": {"font": greek("Andika", "Literata")},
            "children-small": {"based": "children", "size": 8},
            // One of its own, with none for any script, also where it is based on one that has; and one by its name.
            "verse": {"font": "Libertinus Serif"},
            "verse-children": {"based": "children", "font": "Libertinus Serif"},
            "title": {"based": "children", "font": "@heading"},
            // What the document has no font of that name for is as the text.
            "strange": {"font": "@nothing"},
        }),
    );
    design.fonts.insert("text".into(), FontSaid::deserialize(&greek("Inter", "DejaVu Sans Mono")).unwrap());
    design.fonts.insert("heading".into(), "Liberation Serif".into());
    for (style, family, for_greek) in [
        ("text", "Inter", "DejaVu Sans Mono"),
        ("children", "Andika", "Literata"),
        ("children-small", "Andika", "Literata"),
        ("verse", "Libertinus Serif", "Libertinus Serif"),
        ("verse-children", "Libertinus Serif", "Libertinus Serif"),
        ("title", "Liberation Serif", "Liberation Serif"),
        ("strange", "Inter", "DejaVu Sans Mono"),
    ] {
        let look = Arc::new(design.look(&design.paragraph(style, 0, &[])));
        let mut ready = Ready::new(look.clone());
        ready.words("a λόγος", &look, 0);
        let set = set_in(&ready.done());
        let of: Vec<&str> = set.iter().filter(|of| of.0 != " ").map(|of| of.1.as_str()).collect();
        assert_eq!((of[0], &of[1..]), (family, &[for_greek; 5][..]), "{style}");
    }
}

#[test]
fn a_font_is_told_with_those_for_scripts_beside_it_and_with_the_name_that_the_document_has_it_by() {
    let greek = with_scripts("Inter", &[("Grek", "Literata")]);
    let mut design = small(300.0, 200.0, json!({"text": {"font": "@text"}, "verse": {"font": greek}}));
    design.fonts.insert("text".into(), FontSaid::deserialize(&greek).unwrap());
    let book = Book::new(read_in(&of(vec![para(vec![text("λόγος")])]), &design, "chicago-author-date"), design);
    let told = |asked: AskedOf| everything(&book, &asked).unwrap();
    for (style, name) in [("text", Some("@text")), ("verse", None)] {
        let of = told(AskedOf::Kind { style: style.into() });
        assert_eq!((&of.look["font"], of.named.get("font").map(String::as_str)), (&greek, name), "{style}");
    }
    assert_eq!(told(AskedOf::Document { document: true }).look["fonts"]["text"], greek);
}

#[test]
fn the_large_first_letter_has_the_fonts_for_scripts_that_its_own_font_is_said_with() {
    let large = |said: Value| {
        let design = small(300.0, 200.0, json!({"text": said}));
        let doc = of(vec![para(vec![text("Λόγος ἦν ὁ λόγος, and more of it to stand beside the letter.")])]);
        let book = Book::new(read_in(&doc, &design, "chicago-author-date"), design);
        let first = (0..book.flow.read.items.len()).filter_map(|item| book.flow.initial(Of::Item(item)));
        let mut set = first.map(|of| set_in(&of.letters.set.ready)).filter(|set| set[0].0 == "Λ");
        set.next().expect("it has a large first letter")[0].1.clone()
    };
    let text = with_scripts("Libertinus Serif", &[("Grek", "Inter")]);
    assert_eq!(large(json!({"font": text, "dropLines": 2})), "Inter");
    assert_eq!(large(json!({"font": text, "dropLines": 2, "dropFont": "Literata"})), "Literata");
    let own = with_scripts("Libertinus Sans", &[("Grek", "Liberation Serif")]);
    assert_eq!(large(json!({"font": text, "dropLines": 2, "dropFont": own})), "Liberation Serif");
}

#[test]
fn a_word_that_the_font_of_its_script_has_not_all_of_is_borrowed_from_the_font_of_the_look_first() {
    let set = set_in(&in_literata(&[("Grek", "Andika")], "θα λαθεν"));
    assert_eq!(stretches(&set), [("θα ".to_owned(), "Andika"), ("λαθεν".to_owned(), "Literata")]);
    // And then from those that this borrows from.
    let set = set_in(&in_literata(&[("Cyrl", "Andika")], "Стефѧн"));
    assert_eq!(stretches(&set), [("Стефѧн".to_owned(), "Libertinus Serif")]);
}

#[test]
fn what_the_font_of_a_script_has_not_is_told_of_it_and_not_of_the_font_of_the_look() {
    let font = with_scripts("Literata", &[("Grek", "Andika")]);
    let design = small(300.0, 200.0, json!({"text": {"font": font}}));
    let words = "A word, λαθεν, and θα.";
    let book = Book::new(read_in(&of(vec![para(vec![text(words)])]), &design, "chicago-author-date"), design);
    let made = told(&book, &[]);
    let [Trouble::Letters { family, letters, set_in, .. }] = &made.trouble[..] else { panic!("{:?}", made.trouble) };
    assert_eq!((family.as_str(), letters.as_str(), &set_in[..]), ("Andika", "εν", &["Literata".to_owned()][..]));
    assert!(made.fonts.iter().any(|of| of.family == "Andika"), "it is a font that the pages are set in");
}

#[test]
fn the_numbers_in_a_margin_are_set_in_the_font_for_the_script_of_what_is_printed_with_them() {
    let font = with_scripts("Inter", &[("Grek", "Andika"), ("Hebr", "Liberation Sans")]);
    let mut design = small(300.0, 200.0, json!({"text": {"font": "Literata"}}));
    let numbering = json!({"numbers": "paragraphs", "position": "left", "text": "ρ %n", "look": {"font": font}});
    design.numberings.insert("n".into(), numbering.as_object().cloned().unwrap());
    let book = Book::new(read_in(&of(vec![para(vec![text("word")])]), &design, "chicago-author-date"), design);
    let used: Vec<String> = told(&book, &[]).fonts.into_iter().map(|of| of.family).collect();
    assert!(["Andika", "Inter", "Literata"].iter().all(|family| used.iter().any(|of| of == family)), "{used:?}");
    assert!(!used.contains(&"Liberation Sans".to_owned()), "nothing is printed of that script");
}

#[test]
fn small_capitals_are_made_of_capitals_for_the_scripts_whose_font_has_none() {
    // Libertinus Serif has small capitals of its own, and DejaVu Sans Mono has none.
    let font = with_scripts("Libertinus Serif", &[("Grek", "DejaVu Sans Mono")]);
    let design = small(300.0, 200.0, json!({"text": {"font": font, "caps": "small"}}));
    let look = Arc::new(design.look(&design.paragraph("text", 0, &[])));
    let mut ready = Ready::new(look.clone());
    ready.words("On Λόγος", &look, 0);
    let ready = ready.done();
    let of: Vec<(&str, f64)> = ready.pieces.iter().map(|p| (&ready.text[p.range.clone()], p.look.size)).collect();
    let size = look.size;
    assert_eq!(of, [("On Λ", size), ("ΌΓΟΣ", size * 0.8)]);
    ready.pieces.iter().for_each(|p| assert_eq!(p.look.caps == Caps::Small, p.look.size == size));
}
