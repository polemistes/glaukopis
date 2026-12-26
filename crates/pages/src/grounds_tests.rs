//! An image that is seen through, and one that stands behind a page or a box.

use std::path::Path;

use serde_json::{Value, json};

use super::page_tests::{STYLE, design, figure, gallery};
use crate::read::adjusting::Nearer;
use crate::read::reading_tests::{of, read_whole, with_boxed};
use crate::set::book::Book;
use crate::set::flow_tests::prose;
use crate::tell::pdf::press::{Pressed, Profile};
use crate::tell::told::{Trouble, stamp_of, told};
use crate::tell::{drawing, lacks, pdf};
use glaukopis_document::Document;

/// A page of 260 by 400 within its margins, of which this is said, and of its images that.
fn book(doc: &Document, page: Value, figure: Value, folder: &Path) -> Book {
    let mut all = json!({"width": 300, "height": 440, "outer": 20});
    all.as_object_mut().unwrap().extend(page.as_object().unwrap().clone());
    let design = design(json!({"pages": {"text": all}, "styles": {"figure": figure}}));
    let nearer: Nearer = serde_json::from_value(json!({})).unwrap();
    Book::new(read_whole(doc, &design, &nearer, STYLE, Some(folder.into())), design)
}

fn seen(book: &Book) -> String {
    drawing::svg(&book.flow, &book.pages[0], &book.running[0])
}

/// Puts the pages somewhere to be looked at: `GLAUKOPIS_PAGES=<folder>`. Typst writes nothing that is seen through, so that
/// they are not held to its.
pub(super) fn kept(book: &Book, name: &str) {
    let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) else { return };
    let to = Path::new(&to);
    std::fs::write(to.join(format!("{name}.pdf")), pdf::written(book, &Default::default()).unwrap()).unwrap();
    std::fs::write(to.join(format!("{name}.svg")), seen(book)).unwrap();
}

/// How much shows of what is seen through in a PDF, each once, and how many pictures it has.
fn in_pdf(book: &Book) -> (Vec<f32>, usize) {
    counted(&pdf::written(book, &Default::default()).unwrap())
}

fn counted(pdf: &[u8]) -> (Vec<f32>, usize) {
    let pdf = lopdf::Document::load_mem(pdf).unwrap();
    let mut shows = Vec::new();
    let mut pictures = 0;
    for object in pdf.objects.values() {
        let dict = match object {
            lopdf::Object::Dictionary(dict) => dict,
            lopdf::Object::Stream(stream) => &stream.dict,
            _ => continue,
        };
        shows.extend(dict.get(b"ca").ok().and_then(|of| of.as_float().ok()));
        pictures += usize::from(dict.get(b"Subtype").is_ok_and(|of| of.as_name().is_ok_and(|name| name == b"Image")));
    }
    (shows, pictures)
}

#[test]
fn as_much_of_an_image_shows_as_is_said_in_the_window_and_in_the_pdf() {
    let (folder, all) = gallery();
    let doc = of(vec![figure(&all[0], ""), prose(20, 1), figure(&all[0], ""), prose(20, 2)]);
    let whole = book(&doc, json!({}), json!({"wide": 0.4}), folder.path());
    let thin = book(&doc, json!({}), json!({"wide": 0.4, "opacity": 0.4, "shape": "round", "turn": 10}), folder.path());
    kept(&thin, "opacity");
    assert!(!seen(&whole).contains("opacity") && in_pdf(&whole) == (vec![], 1));
    let drawn = seen(&thin);
    assert_eq!((drawn.matches("opacity=\"0.4\"").count(), drawn.contains("glaukopis")), (2, false));
    // The image itself is in the file as it was, and once.
    assert_eq!(in_pdf(&thin), (vec![0.4], 1));
    // So it is in the inks of a press, and in what is to be kept.
    let press = Pressed { profile: Profile::Included("FOGRA39L_coated".into()), black_over: true };
    let press = pdf::Made::Print(pdf::ForPrint { press, marks: Default::default() });
    for (name, made) in [("press", press), ("archive", pdf::Made::Archive)] {
        let made = pdf::asked(&thin, &pdf::About::of(&doc), &made).unwrap();
        assert_eq!(counted(&made), (vec![0.4], 1), "{name}");
        if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
            std::fs::write(Path::new(&to).join(format!("opacity-{name}.pdf")), made).unwrap();
        }
    }
}

#[test]
fn an_image_stands_behind_a_page_and_in_a_box_cut_to_its_shape() {
    let (folder, all) = gallery();
    let doc = of(vec![prose(40, 1)]);
    let ground = |n: usize, more: &str| format!("image({}.{} A%20sky.png{more})", all[n].0, all[n].1);
    let made = |page: &str, shape: &str| {
        let boxed = json!({"ground": shape, "shape": "round", "empty": true, "inner": 0, "width": 100, "top": 200, "height": 60,
            "border": "#aa0000", "borderWidth": 2});
        book(&doc, json!({"ground": page, "past": 9, "boxes": {"shape": boxed}}), json!({}), folder.path())
    };
    let (page, shape) = (ground(1, ", 40%"), ground(2, ", whole"));
    let there = made(&page, &shape);
    kept(&there, "grounds");
    let drawn = seen(&there);
    assert_eq!((drawn.matches("<image").count(), drawn.matches("opacity=\"0.4\"").count()), (2, 1));
    assert!(told(&there, &[]).trouble.is_empty());
    // As large as it is printed it has too few dots, and is told of by what it is called.
    let lacks = lacks::of(&there);
    let sharp =
        |of: &lacks::Lack| matches!(&of.what, lacks::Lacking::NotSharp { name: Some(name), .. } if name == "A sky.png");
    assert!(lacks.iter().any(sharp), "{lacks:?}");
    // Each has another stamp, and one whose file is not there is told of once, and draws nothing.
    let all = [
        made("#ffffff", &shape),
        made(&ground(1, ""), &shape),
        made(&page, &ground(2, "")),
        made(&page, &format!("image({}.png Gone.png)", "0".repeat(64))),
    ];
    for one in &all {
        assert_ne!(stamp_of(one, 0), stamp_of(&there, 0));
    }
    let gone = Trouble::Picture { page: 1, name: "Gone.png".into(), place: None };
    assert_eq!((told(&all[3], &[]).trouble, seen(&all[3]).matches("<image").count()), (vec![gone], 1));
}

#[test]
fn a_box_whose_text_is_the_same_on_every_page_has_its_image_there() {
    let (folder, all) = gallery();
    let doc = with_boxed(&of(vec![prose(300, 1)]), &[("house", "The House of Owls")]);
    let ground = format!("image({}.png)", all[0].0);
    let boxed =
        json!({"carries": {"element": "house"}, "same": true, "inner": 0, "width": 100, "top": -30, "ground": ground});
    let there = book(&doc, json!({"top": 60, "boxes": {"house": boxed}}), json!({}), folder.path());
    assert!(there.pages.len() > 1);
    for n in 0..2 {
        let drawn = drawing::svg(&there.flow, &there.pages[n], &there.running[n]);
        assert_eq!(drawn.matches("<image").count(), 1, "{n}");
    }
}

#[test]
fn a_paragraph_has_no_image_behind_it() {
    let (folder, all) = gallery();
    let said = json!({"wide": 0.4, "ground": format!("image({}.png)", all[0].0)});
    let there = book(&of(vec![figure(&all[2], "A caption."), prose(20, 1)]), json!({}), said, folder.path());
    assert_eq!(seen(&there).matches("<image").count(), 1);
}
