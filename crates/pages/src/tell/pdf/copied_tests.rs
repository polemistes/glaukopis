//! What is copied out of the PDF of the pages, or found in it: the text as it was written. It is read here as readers of
//! PDFs read it: those that go by what each sign is said to stand for alone, as Ghostscript does, and those that go by
//! the words that several signs are said to have together too, as Poppler does, which Okular and Evince read with.
//!
//! `GLAUKOPIS_PAGES=<folder>` has the PDFs written there, to be read by those programs (`pdftotext <file> -`,
//! `gs -q -sDEVICE=txtwrite -o - <file>`).

use lopdf::content::Content;
use lopdf::{Dictionary, Object, ObjectId};
use serde_json::json;
use typst::layout::Transform;
use unicode_normalization::UnicodeNormalization;
use unicode_segmentation::UnicodeSegmentation;

use super::About;
use super::tests::loaded;
use crate::read::reading_tests::{read_in, section};
use crate::set::book::Book;
use crate::set::flow_tests::{look_at, small};
use glaukopis_document::Document;
use glaukopis_document::fixtures::{para, text};

const APOLOGY: &str = "ὅτι μὲν ὑμεῖς, ὦ ἄνδρες Ἀθηναῖοι, πεπόνθατε ὑπὸ τῶν ἐμῶν κατηγόρων, οὐκ οἶδα· ἐγὼ δ’ οὖν καὶ \
    αὐτὸς ὑπ’ αὐτῶν ὀλίγου ἐμαυτοῦ ἐπελαθόμην, οὕτω πιθανῶς ἔλεγον. καίτοι ἀληθές γε ὡς ἔπος εἰπεῖν οὐδὲν εἰρήκασιν. εἰ \
    μὴ ἄρα δεινὸν καλοῦσιν, ὁμολογοίην ἂν ἔγωγε οὐ κατὰ τούτους εἶναι ῥήτωρ, ὥσπερ ἐγὼ λέγω.";

/// Signs that are shown together, one after the other on a line: what they are said to stand for, from where to where
/// they go, how high they stand, and how large they are.
#[derive(Debug, Clone)]
struct Shown {
    says: String,
    from: f64,
    to: f64,
    at: f64,
    size: f64,
}

/// What a font of the file says of its signs, by their numbers: how wide each is, in thousandths.
fn widths(file: &lopdf::Document, font: &Dictionary) -> Vec<(i64, i64, f64)> {
    let within = file.dereference(&font.get(b"DescendantFonts").unwrap().as_array().unwrap()[0]).unwrap().1;
    let said = within.as_dict().unwrap().get(b"W").unwrap().as_array().unwrap();
    let of = |of: &Object| of.as_float().map(f64::from).unwrap();
    said.chunks(3).map(|one| (one[0].as_i64().unwrap(), one[1].as_i64().unwrap(), of(&one[2]))).collect()
}

/// The signs of a page in the order they are drawn in: each by itself, or, where that is asked, those that are said to
/// have some words together as one, from where the first begins to where the last ends, as Poppler has them.
fn shown(file: &lopdf::Document, page: ObjectId, together: bool) -> Vec<Shown> {
    let fonts = file.get_page_fonts(page).unwrap();
    let content = Content::decode(&file.get_page_content(page).unwrap()).unwrap();
    let mut out: Vec<Shown> = Vec::new();
    let (mut by, mut before) = (Transform::identity(), Vec::new());
    let (mut line, mut room, mut size) = (Transform::identity(), 0.0, 0.0);
    let (mut says, mut wide) = (None, Vec::new());
    // Where what has some words together begins.
    let mut words: Option<(String, usize)> = None;
    let number = |of: &Object| of.as_float().map(f64::from).unwrap();
    let matrix = |of: &[Object]| {
        use typst::layout::{Abs, Ratio};
        let [sx, ky, kx, sy, tx, ty] = [0, 1, 2, 3, 4, 5].map(|n| number(&of[n]));
        let part = Ratio::new;
        Transform { sx: part(sx), ky: part(ky), kx: part(kx), sy: part(sy), tx: Abs::pt(tx), ty: Abs::pt(ty) }
    };
    for step in &content.operations {
        let of = &step.operands;
        match step.operator.as_str() {
            "q" => before.push(by),
            "Q" => by = before.pop().unwrap(),
            "cm" => by = by.pre_concat(matrix(of)),
            "Tm" => line = matrix(of),
            "Tc" => room = number(&of[0]),
            "Tf" => {
                let font = fonts[of[0].as_name().unwrap()];
                (says, wide) = (Some(font.get_font_encoding(file).unwrap()), widths(file, font));
                size = number(&of[1]);
            }
            "BDC" => {
                let said = of[1].as_dict().unwrap().get(b"ActualText").unwrap();
                words = Some((lopdf::decode_text_string(said).unwrap(), out.len()));
            }
            "EMC" => {
                let (words, begin) = words.take().unwrap();
                if together {
                    let last = out.last().unwrap().to;
                    out.truncate(begin + 1);
                    (out[begin].says, out[begin].to) = (words, last);
                }
            }
            "Tj" | "TJ" => {
                let parts = if step.operator == "Tj" { of } else { of[0].as_array().unwrap() };
                for part in parts {
                    let Object::String(codes, _) = part else {
                        line = line.pre_concat(Transform::translate(-pt(number(part) / 1000.0 * size), pt(0.0)));
                        continue;
                    };
                    for code in codes.as_chunks::<2>().0 {
                        let n = i64::from(u16::from_be_bytes(*code));
                        let its = wide.iter().find(|(from, to, _)| (*from..=*to).contains(&n)).map_or(0.0, |of| of.2);
                        let on = by.pre_concat(line);
                        let from = on.tx.to_pt();
                        let goes = its / 1000.0 * size + room;
                        // One that is said to stand for nothing is no word of the text.
                        let says = lopdf::Document::decode_text(says.as_ref().unwrap(), code).unwrap_or_default();
                        out.push(Shown { says, from, to: from + goes, at: on.ty.to_pt(), size });
                        line = line.pre_concat(Transform::translate(pt(goes), pt(0.0)));
                    }
                }
            }
            _ => {}
        }
    }
    out
}

fn pt(of: f64) -> typst::layout::Abs {
    typst::layout::Abs::pt(of)
}

/// The words of a page as Poppler reads them: with a space wherever what follows does not begin where what is before it
/// ended, within a tenth of the size of the letters.
fn as_poppler_reads(file: &lopdf::Document) -> String {
    let mut out = String::new();
    let mut before: Option<Shown> = None;
    for one in shown(file, file.get_pages()[&1], true) {
        let is_apart = |before: &Shown| before.at != one.at || (one.from - before.to).abs() > one.size * 0.1;
        if before.as_ref().is_some_and(is_apart) {
            out.push(' ');
        }
        out.push_str(&one.says);
        before = Some(one);
    }
    out.split_whitespace().collect::<Vec<_>>().join(" ")
}

/// What the signs of a page stand for, each by itself.
fn by_its_signs(file: &lopdf::Document) -> String {
    shown(file, file.get_pages()[&1], false).into_iter().map(|one| one.says).collect()
}

/// A page with some words in a font, as its PDF is read again.
fn file(name: &str, font: &str, words: &str) -> lopdf::Document {
    let design = small(430.0, 300.0, json!({"text": {"font": font, "size": 10.5, "lineSpacing": 14}}));
    let doc = Document { sections: vec![section("a", 1, "", vec![para(vec![text(words)])])], ..Default::default() };
    let book = Book::new(read_in(&doc, &design, "chicago-author-date"), design);
    look_at(&book.flow, &book.pages, &book.design, &format!("copied-{name}-{}", font.replace(' ', "-")));
    loaded(&book, &About::default())
}

#[test]
fn words_whose_letters_are_of_two_fonts_are_read_as_they_were_written() {
    for font in ["Andika", "Libertinus Serif"] {
        let file = file("apology", font, APOLOGY);
        assert_eq!(as_poppler_reads(&file), APOLOGY, "{font}");
    }
}

/// A letter with loose accents, which are signs of their own: of these a and ω have none in any of the fonts, or none
/// that has them so.
const LOOSE: &str = "ὡς ω\u{314}\u{301}ς ω αᾱ\u{301}α q\u{304}u a\u{310}\u{323}a m\u{310}o ma";

#[test]
fn a_sign_stands_for_the_same_letter_with_an_accent_over_it_and_without() {
    for font in ["Andika", "Libertinus Serif", "Inter"] {
        let read = by_its_signs(&file("loose", font, LOOSE));
        assert_eq!(read.nfc().collect::<String>(), LOOSE.nfc().collect::<String>(), "{font}");
    }
}

#[test]
fn a_letter_with_loose_accents_is_read_once_and_with_no_space_after_it() {
    for font in ["Andika", "Libertinus Serif", "Inter", "DejaVu Sans Mono"] {
        assert_eq!(as_poppler_reads(&file("loose", font, LOOSE)), LOOSE, "{font}");
    }
    // Read from the right, it is read as it stands on the line, from the left.
    let points = "בְּרֵאשִׁית בָּרָא אֱלֹהִים";
    for font in ["Libertinus Serif", "Liberation Sans"] {
        let read = as_poppler_reads(&file("points", font, points));
        assert_eq!(read.graphemes(true).rev().collect::<String>(), points, "{font}");
    }
}

#[test]
fn a_sign_that_stands_for_two_letters_is_read_as_the_one_that_was_written() {
    // Inter has one sign for each two of these; more than a font is ever in the file for is said where it stands.
    let words = "Hawai\u{2bc}i ’tis Hawai\u{2bc}i, ’tis: \u{2206}x Δx \u{2206}x";
    let file = file("two", "Inter", words);
    assert_eq!((by_its_signs(&file), as_poppler_reads(&file)), (words.to_owned(), words.to_owned()));
}
