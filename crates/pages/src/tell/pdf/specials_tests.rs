//! Special inks in the file: each an ink of its own by its name, with its
//! look beside it for what has not got it, in inks where the file is for a
//! press; one look for a name; and a shading of one special ink printed with
//! that ink alone.

use lopdf::{Document as File, Object};
use serde_json::json;

use super::super::drawing::svg;
use super::inks_tests::{coated, colourful, found};
use super::{About, for_press, written};
use crate::read::reading_tests::{of as of_blocks, read_with_pictures};
use crate::set::book::Book;
use crate::set::flow_tests::{HEADINGS, small, with_kinds_as};
use glaukopis_document::fixtures::{kind, para, text};

/// What is said of each special ink in a file: its name, and how its look is
/// said, `cmyk` by a profile of four, `screen` by one of three, or the name of
/// the space; once for each way it is said.
fn separations(pdf: &[u8]) -> Vec<(String, String)> {
    let file = File::load_mem(pdf).unwrap();
    let mut out: Vec<(String, String)> = file.objects.values().filter_map(|of| separation(&file, of)).collect();
    out.sort();
    out
}

fn separation(file: &File, of: &Object) -> Option<(String, String)> {
    let resolved = |of: &Object| match of {
        Object::Reference(id) => file.get_object(*id).ok().cloned(),
        other => Some(other.clone()),
    };
    let Object::Array(space) = resolved(of)? else { return None };
    if space.first()?.as_name().ok()? != b"Separation" {
        return None;
    }
    let name = String::from_utf8_lossy(space.get(1)?.as_name().ok()?).into_owned();
    let look = match resolved(space.get(2)?)? {
        Object::Name(name) => String::from_utf8_lossy(&name).into_owned(),
        Object::Array(profile) => {
            let Object::Stream(profile) = resolved(profile.get(1)?)? else { return None };
            match profile.dict.get(b"N").ok()?.as_i64().ok()? {
                4 => "cmyk".into(),
                3 => "screen".into(),
                n => format!("a profile of {n}"),
            }
        }
        _ => return None,
    };
    Some((name, look))
}

/// The names of the special inks that the shadings of a file are of.
fn shaded(pdf: &[u8]) -> Vec<String> {
    let file = File::load_mem(pdf).unwrap();
    let shadings = file.objects.values().filter_map(|of| match of {
        Object::Dictionary(dict) if dict.has(b"ShadingType") => Some(dict),
        Object::Stream(stream) if stream.dict.has(b"ShadingType") => Some(&stream.dict),
        _ => None,
    });
    shadings.filter_map(|dict| Some(separation(&file, dict.get(b"ColorSpace").ok()?)?.0)).collect()
}

const PANTONE: &str = "PANTONE 185 C";

/// The special ink of a page for a press is one, with its look in inks, and
/// nothing on the page is grey or black of a screen.
#[test]
fn a_special_ink_is_printed_as_one_with_its_look_in_inks() {
    let (_folder, book) = colourful();
    let pdf = for_press(&book, &About::default(), &coated()).unwrap();
    let found = found(&pdf);
    assert!(found.inks.contains("special PANTONE 185 C"), "{:?}", found.inks);
    assert_eq!(separations(&pdf), [(PANTONE.to_owned(), "DeviceCMYK".to_owned())]);
    let of_mine = |what: &&String| {
        what.contains("special ink") || what.ends_with(": g") || what.ends_with(": G") || what.contains("Gray")
    };
    let mine: Vec<&String> = found.screen.iter().filter(of_mine).collect();
    assert!(mine.is_empty(), "{mine:#?}");
}

#[test]
fn a_special_ink_is_one_in_a_file_for_a_screen_too_with_its_look_as_it_is_said() {
    let (_folder, book) = colourful();
    let pdf = written(&book, &About::default()).unwrap();
    assert_eq!(separations(&pdf), [(PANTONE.to_owned(), "DeviceCMYK".to_owned())]);
    let gold = page_with(json!({
        "text": {"colour": "ink(Gold, #c9a227)", "size": 10, "lineSpacing": 13},
    }));
    assert_eq!(separations(&written(&gold, &About::default()).unwrap()), [("Gold".to_owned(), "screen".to_owned())]);
    assert_eq!(
        separations(&for_press(&gold, &About::default(), &coated()).unwrap()),
        [("Gold".into(), "DeviceCMYK".into())]
    );
}

/// A page with a paragraph of words and a quotation, in the styles that are said.
fn page_with(styles: serde_json::Value) -> Book {
    let blocks = vec![
        para(vec![text("Words in the colour of a text.")]),
        kind("quote", vec![text("Words in the colour of a quotation.")]),
        kind("heading-2", vec![text("A heading")]),
    ];
    let design = with_kinds_as(small(400.0, 600.0, styles), &HEADINGS);
    Book::new(read_with_pictures(&of_blocks(blocks), &design, "chicago-author-date", None), design)
}

/// Where a design gives one name two looks, the file has the first for both:
/// a press is given one look for each of its inks.
#[test]
fn a_name_has_one_look_in_a_file() {
    let book = page_with(json!({
        "text": {"colour": "ink(Gold, #c9a227)", "size": 10, "lineSpacing": 13},
        "quote": {"colour": "ink(Gold, cmyk(0, 20, 90, 10), 50%)"},
        "heading-2": {"ground": "linear(0, ink(Gold, #806010), #fff)"},
    }));
    let screen = written(&book, &About::default()).unwrap();
    assert_eq!(separations(&screen), [("Gold".to_owned(), "screen".to_owned())]);
    let press = for_press(&book, &About::default(), &coated()).unwrap();
    assert_eq!(separations(&press), [("Gold".to_owned(), "DeviceCMYK".to_owned())]);
    assert_eq!(shaded(&press), ["Gold"]);
}

#[test]
fn a_shading_of_one_special_ink_is_printed_with_it_alone() {
    let (_folder, book) = colourful();
    let (screen, press) =
        (written(&book, &About::default()).unwrap(), for_press(&book, &About::default(), &coated()).unwrap());
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(std::path::Path::new(&to).join("specials-screen.pdf"), &screen).unwrap();
        std::fs::write(std::path::Path::new(&to).join("specials-press.pdf"), &press).unwrap();
    }
    for pdf in [screen, press] {
        assert_eq!(shaded(&pdf), [PANTONE]);
    }
}

/// The window shows a special ink by its look, and a shading of one from its
/// look to white.
#[test]
fn the_window_shows_a_special_ink_by_its_look() {
    let (_folder, book) = colourful();
    let look = crate::read::colour::read(super::inks_tests::SPECIAL).unwrap().to_hex();
    // Words are drawn as shapes in the window, so the pages are looked at together.
    let shown: String =
        book.pages.iter().zip(&book.running).map(|(page, running)| svg(&book.flow, page, running)).collect();
    assert!(shown.contains(&format!("fill=\"{look}\"")), "{look} is no ground");
    assert!(shown.contains(&format!("stop-color=\"{look}\"")), "{look} is in no shading");
}
