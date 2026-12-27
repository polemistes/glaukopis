//! What the pages of a document lack for a press (`lacks.rs`): pictures not
//! sharp enough, and what reaches the edge of a page and is not printed past
//! it, in pages made of designs as the other tests of the pages make them.

use std::path::Path;

use serde_json::{Value, json};

use super::lacks::{Lack, Lacking, SAFE, SHARP, Side, of};
use crate::page_tests::{STYLE, design, figure};
use crate::read::design::Design;
use crate::read::reading_tests::{of as of_blocks, read_in, read_with_pictures, shows, with_boxed};
use crate::set::book::Book;
use crate::set::feet_tests::gibbon;
use crate::types_tests::{image_of, images_of};
use glaukopis_document::fixtures::{para, text};
use glaukopis_document::{Block, BreakKind};

/// A picture kept in a folder as the library keeps its files, by what it holds.
fn kept(folder: &Path, bytes: Vec<u8>, extension: &'static str) -> (String, &'static str) {
    use sha2::Digest;
    let hash: String = sha2::Sha256::digest(&bytes).iter().map(|b| format!("{b:02x}")).collect();
    let stored = glaukopis_base::stored::path_for(&hash, &format!("picture.{extension}"));
    let file = glaukopis_base::stored::absolute(folder, &stored).unwrap();
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, bytes).unwrap();
    (hash, extension)
}

/// A photograph of so many dots across and down, which is never the same twice.
fn photograph(folder: &Path, width: u32, height: u32) -> (String, &'static str) {
    let image = image::RgbImage::from_fn(width, height, |x, y| {
        image::Rgb([(x * 255 / width) as u8, (y * 255 / height) as u8, ((x + y + width) % 251) as u8])
    });
    let mut bytes = std::io::Cursor::new(Vec::new());
    image.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
    kept(folder, bytes.into_inner(), "png")
}

/// A drawing of a sun, four inches across where it is a hundred points.
fn drawing(folder: &Path) -> (String, &'static str) {
    let sun = r##"<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><rect width="30" height="30" fill="#f3ead8"/><circle cx="15" cy="15" r="11" fill="#c2543a"/></svg>"##;
    kept(folder, sun.into(), "svg")
}

/// A figure two fifths of the width of the text.
fn narrow(figure: Block) -> Block {
    match figure {
        Block::Figure { id, file, extension, name, alt, align, wrap, .. } => {
            Block::Figure { id, file, extension, name, alt, width: 40, align, wrap }
        }
        other => other,
    }
}

/// A box with an image in it.
fn holding(image: &(String, &str), place: Value) -> Value {
    let mut all = json!({"carries": image_of(image), "from": "page"});
    all.as_object_mut().unwrap().extend(place.as_object().unwrap().clone());
    all
}

/// A box with nothing in it but its ground.
fn ground(colour: &str, place: Value) -> Value {
    let mut all = json!({"carries": "nothing", "from": "page", "ground": colour, "empty": true});
    all.as_object_mut().unwrap().extend(place.as_object().unwrap().clone());
    all
}

/// A page of 600 by 800 points with margins of 50, printed so far past its edges, and with these boxes.
fn pages(past: f64, single: bool, boxes: Value) -> Design {
    let mut d = design(json!({"pages": {"text": {
        "width": 600, "height": 800, "top": 50, "foot": 50, "inner": 50, "outer": 50, "past": past, "boxes": boxes,
    }}}));
    d.single = single;
    d
}

/// What is written in boxes, each by the id that a design names it by.
const WORDS: [(&str, &str); 5] = [
    ("words", "Words to the edge of the page"),
    ("top", "Near the top"),
    ("right", "Near the right"),
    ("within", "Well within"),
    ("bled", "In a box past the edge"),
];

fn book(blocks: Vec<Block>, design: &Design, folder: Option<&Path>) -> Book {
    let mut doc = with_boxed(&of_blocks(blocks), &WORDS);
    doc.boxed.extend(images_of(design));
    let read = match folder {
        Some(folder) => read_with_pictures(&doc, design, STYLE, Some(folder.into())),
        None => read_in(&doc, design, STYLE),
    };
    Book::new(read, design.clone())
}

/// What reaches an edge on a page, by the edges.
fn at_edges(lacks: &[Lack], page: usize) -> Vec<(Vec<Side>, bool, [f64; 4])> {
    let on = lacks.iter().filter(|of| of.page == page);
    let edges = on.filter_map(|of| match &of.what {
        Lacking::AtTheEdge { sides, past } => Some((sides.clone(), *past, of.at.map(|n| (n * 100.0).round() / 100.0))),
        _ => None,
    });
    edges.collect()
}

/// The pictures that are not sharp enough on a page: their dots, their names, and where they stand.
fn not_sharp(lacks: &[Lack], page: usize) -> Vec<(f64, Option<String>, [f64; 4])> {
    let on = lacks.iter().filter(|of| of.page == page);
    let pictures = on.filter_map(|of| match &of.what {
        Lacking::NotSharp { dots, name, .. } => Some(((dots * 10.0).round() / 10.0, name.clone(), of.at)),
        _ => None,
    });
    pictures.collect()
}

/// Puts the pages as a PDF where `GLAUKOPIS_LACKS` says, to be looked at beside what is said of them.
fn shown(book: &Book, name: &str, lacks: &[Lack]) {
    let Some(folder) = std::env::var_os("GLAUKOPIS_LACKS") else { return };
    let folder = Path::new(&folder);
    std::fs::create_dir_all(folder).unwrap();
    let pdf = super::pdf::written(book, &Default::default()).unwrap();
    std::fs::write(folder.join(format!("{name}.pdf")), pdf).unwrap();
    let said: Vec<String> = lacks.iter().map(|of| format!("{of:?}")).collect();
    std::fs::write(folder.join(format!("{name}.txt")), said.join("\n")).unwrap();
}

#[test]
fn a_picture_of_few_dots_printed_large_is_said_with_its_dots_and_its_name() {
    let folder = tempfile::tempdir().unwrap();
    let few = photograph(folder.path(), 400, 300);
    let many = photograph(folder.path(), 3000, 2000);
    let sun = drawing(folder.path());
    let d = pages(
        9.0,
        true,
        json!({
            // The picture of few dots small, an inch wide, and that of many large.
            "small": holding(&few, json!({"inner": 60, "top": 10, "width": 72, "height": 36})),
            "large": holding(&many, json!({"outer": 60, "top": 4, "width": 300, "height": 40})),
        }),
    );
    // The text is 500 points wide: the picture of few dots has 144 to an inch at 200 of them, twice on the first page.
    let blocks = vec![
        narrow(figure(&few, "")),
        para(vec![text("Between them.")]),
        narrow(figure(&few, "")),
        narrow(figure(&sun, "")),
        Block::Break { what: BreakKind::Page },
        para(vec![text("Nothing but what the design holds.")]),
    ];
    let book = book(blocks, &d, Some(folder.path()));
    assert_eq!(book.pages.len(), 2);
    let lacks = of(&book);
    shown(&book, "sharp", &lacks);
    let first = not_sharp(&lacks, 1);
    assert_eq!(first.len(), 1, "{lacks:?}");
    let (dots, name, at) = &first[0];
    assert_eq!((*dots, name.as_deref()), (144.0, Some("a picture")));
    assert!(*dots < SHARP);
    // Where the first of the two stands in the text, in its middle.
    assert!((at[0] - 200.0).abs() < 0.01 && (at[2] - 200.0).abs() < 0.01 && (at[3] - 150.0).abs() < 0.01, "{at:?}");
    assert!(at[1] > 50.0 && at[1] < 200.0, "{at:?}");
    // The same picture printed small, and the drawing, say nothing; nor does the picture of many dots.
    assert!(not_sharp(&lacks, 2).is_empty(), "{lacks:?}");
    assert!(lacks.iter().all(|of| matches!(of.what, Lacking::NotSharp { .. })), "{lacks:?}");
}

#[test]
fn a_picture_cut_down_by_its_frame_keeps_its_dots_and_one_turned_is_measured_along_its_sides() {
    let folder = tempfile::tempdir().unwrap();
    let wide = photograph(folder.path(), 1200, 300);
    let small = photograph(folder.path(), 480, 120);
    let d = pages(
        9.0,
        true,
        json!({
            // Four inches by two: the picture fills it by its height, eight inches wide, and half of that is cut away.
            "cut": holding(&wide, json!({"inner": 60, "top": 10, "width": 288, "height": 144})),
            // Three inches along its side, turned a twelfth: higher on the page than it is.
            "turned": holding(&small, json!({"outer": 60, "top": 300, "width": 216, "height": 54, "turn": 30})),
        }),
    );
    let book = book(vec![para(vec![text("A page.")])], &d, Some(folder.path()));
    let lacks = of(&book);
    shown(&book, "turned", &lacks);
    let mut dots: Vec<(f64, [f64; 4])> = not_sharp(&lacks, 1).into_iter().map(|(dots, _, at)| (dots, at)).collect();
    dots.sort_by(|a, b| a.0.total_cmp(&b.0));
    // 1200 dots over eight inches, and 480 over three.
    assert_eq!(dots.iter().map(|of| of.0).collect::<Vec<_>>(), [150.0, 160.0], "{lacks:?}");
    assert!(dots[1].1[3] > 150.0, "{lacks:?}");
}

#[test]
fn what_stops_at_the_edge_is_said_and_what_is_printed_past_it_is_not() {
    let folder = tempfile::tempdir().unwrap();
    let many = photograph(folder.path(), 4000, 1000);
    let d = pages(
        9.0,
        true,
        json!({
            // Printed past the top and both sides as far as the page is: nothing to say.
            "band": ground("#336699", json!({"top": -9, "height": 100, "inner": -9, "outer": -9})),
            // At the foot and both sides, and no further.
            "low": ground("#993333", json!({"foot": 0, "height": 40, "inner": 0, "outer": 0})),
            // Past the left edge, but by less than the page is printed past it.
            "short": ground("cmyk(0, 0, 100, 0)", json!({"top": 300, "height": 40, "inner": -4, "width": 100})),
            // White prints no ink.
            "white": ground("#ffffff", json!({"top": 400, "height": 40, "outer": 0, "width": 100})),
            // A picture past the top and the right as far as is printed, and one that stops at the left.
            "photo": holding(&many, json!({"top": -9, "outer": -9, "width": 209, "height": 60})),
            "left": holding(&many, json!({"top": 500, "inner": 0, "width": 200, "height": 50})),
            // Words at the very edge.
            "words": shows("words", json!({"from": "page", "top": 0, "inner": 0, "width": 200, "height": 30})),
        }),
    );
    let book = book(vec![para(vec![text("A page.")])], &d, Some(folder.path()));
    let lacks = of(&book);
    shown(&book, "edges", &lacks);
    let edges = at_edges(&lacks, 1);
    assert_eq!(
        edges,
        [
            (vec![Side::Left], true, [-4.0, 300.0, 100.0, 40.0]),
            (vec![Side::Left], true, [0.0, 500.0, 200.0, 50.0]),
            (vec![Side::Foot, Side::Left, Side::Right], true, [0.0, 760.0, 600.0, 40.0]),
        ],
        "{lacks:?}"
    );
    assert!(not_sharp(&lacks, 1).is_empty());
}

#[test]
fn on_a_page_printed_past_no_edge_everything_that_reaches_an_edge_is_said() {
    let mut d = design(json!({"pages": {"text": {
        "width": 600, "height": 800, "top": 50, "foot": 50, "inner": 50, "outer": 50, "ground": "#eeeeee",
        "boxes": {
            "band": ground("#336699", json!({"top": -9, "height": 100, "inner": -9, "outer": -9})),
            // Lines about a ground are said with it.
            "low": ground("#993333", json!({"foot": 0, "height": 40, "inner": 0, "outer": 0, "border": "#000000", "borderWidth": 2})),
        },
    }}}));
    d.single = true;
    let book = book(vec![para(vec![text("A page.")])], &d, None);
    let lacks = of(&book);
    let all = vec![Side::Top, Side::Foot, Side::Left, Side::Right];
    assert_eq!(
        at_edges(&lacks, 1),
        [
            (all, false, [0.0, 0.0, 600.0, 800.0]),
            (vec![Side::Top, Side::Left, Side::Right], false, [0.0, 0.0, 600.0, 91.0]),
            (vec![Side::Foot, Side::Left, Side::Right], false, [0.0, 760.0, 600.0, 40.0]),
        ],
        "{lacks:?}"
    );
}

#[test]
fn the_edge_at_the_spine_of_pages_that_face_each_other_is_not_cut() {
    // At the inner edge and the top on every page, and printed past the top; at the outer edge of every page and
    // no further.
    let d = pages(
        9.0,
        false,
        json!({
            "inside": ground("#336699", json!({"top": -9, "height": 100, "inner": 0, "width": 200})),
            "outside": ground("#993333", json!({"top": 300, "height": 50, "outer": 0, "width": 100})),
        }),
    );
    let blocks = vec![para(vec![text("One.")]), Block::Break { what: BreakKind::Page }, para(vec![text("Two.")])];
    let book = book(blocks, &d, None);
    assert_eq!(book.pages.len(), 2);
    let lacks = of(&book);
    shown(&book, "spine", &lacks);
    // The first page is at the right of the spine, the second at its left: the outer edge of each is said as that.
    assert_eq!(at_edges(&lacks, 1), [(vec![Side::Outer], true, [500.0, 300.0, 100.0, 50.0])], "{lacks:?}");
    assert_eq!(at_edges(&lacks, 2), [(vec![Side::Outer], true, [0.0, 300.0, 100.0, 50.0])], "{lacks:?}");
}

#[test]
fn a_fold_of_a_leaflet_is_no_edge() {
    // Three panels, each with a ground from fold to fold, printed past the top and the foot and the outer edges.
    let panel = |n: u32, place: Value| {
        let mut all = ground(["#336699", "#993333", "#339966"][n as usize - 1], place);
        all["panel"] = n.into();
        all
    };
    let mut d = design(json!({"pages": {"text": {
        "height": 400, "top": 30, "foot": 30, "inner": 20, "outer": 20, "fold": 10, "past": 9, "panels": [200, 200, 200],
        "boxes": {
            "one": panel(1, json!({"top": -9, "foot": -9, "inner": -9, "outer": 0})),
            "two": panel(2, json!({"top": -9, "foot": -9, "inner": 0, "outer": 0})),
            "three": panel(3, json!({"top": -9, "foot": -9, "inner": 0, "outer": -9})),
        },
    }}}));
    d.single = true;
    let book = book(vec![para(vec![text("A leaflet.")])], &d, None);
    let page = &book.pages[0];
    assert_eq!((page.width, page.folds.clone()), (600.0, vec![200.0, 400.0]));
    // The grounds meet at the folds.
    let sides = |name: &str| {
        let room = page.boxes.iter().find(|of| &*of.name == name).unwrap().room;
        (room.x, room.x + room.width)
    };
    assert_eq!([sides("one"), sides("two"), sides("three")], [(-9.0, 200.0), (200.0, 400.0), (400.0, 609.0)]);
    let lacks = of(&book);
    shown(&book, "leaflet", &lacks);
    assert!(lacks.is_empty(), "{lacks:?}");
}

#[test]
fn a_long_book_is_gone_through_quickly() {
    let Some((doc, design)) = gibbon() else { return };
    let book = Book::new(read_in(&doc, &design, STYLE), design);
    let begun = std::time::Instant::now();
    let lacks = of(&book);
    let took = begun.elapsed();
    eprintln!("gibbon.txt: {} pages gone through for what they lack in {took:?}", book.pages.len());
    assert!(lacks.is_empty(), "{:?}", &lacks[..lacks.len().min(5)]);
}

/// The words near an edge on a page, by the edges, and where they stand.
fn words_near(lacks: &[Lack], page: usize) -> Vec<(Vec<Side>, [f64; 4])> {
    let on = lacks.iter().filter(|of| of.page == page);
    on.filter_map(|of| match &of.what {
        Lacking::Words { sides } => Some((sides.clone(), of.at)),
        _ => None,
    })
    .collect()
}

#[test]
fn words_near_where_the_page_is_cut_are_said_and_words_well_within_it_are_not() {
    let words = |id: &str, place: Value| {
        let mut all = shows(id, json!({"from": "page", "width": 300, "height": 24}));
        all.as_object_mut().unwrap().extend(place.as_object().unwrap().clone());
        all
    };
    let d = pages(
        9.0,
        true,
        json!({
            // Two points from the top, and so near the right edge that their last letters are within three millimetres.
            "top": words("top", json!({"top": 2, "inner": 100})),
            "right": words("right", json!({"top": 200, "outer": 4, "style": {"align": "end"}})),
            // Well within the page.
            "within": words("within", json!({"top": 300, "inner": 100})),
            // In a box past the edge of the page, where they stand as the box puts them, past the edge too.
            "bled": words("bled", json!({"top": 400, "inner": -9, "height": 60, "ground": "#ddeeff"})),
        }),
    );
    let book = book(vec![para(vec![text("A page.")])], &d, None);
    let lacks = of(&book);
    shown(&book, "words", &lacks);
    let near = words_near(&lacks, 1);
    assert_eq!(
        near.iter().map(|(sides, _)| sides.clone()).collect::<Vec<_>>(),
        [vec![Side::Top], vec![Side::Right], vec![Side::Left]],
        "{lacks:?}"
    );
    // White words are cut off as others are, where they stand on something that is printed.
    for (ground_of, sides) in [(Some("#102030"), vec![vec![Side::Top]]), (None, vec![])] {
        let mut boxes =
            json!({"top": words("top", json!({"top": 2, "inner": 100, "order": 2, "style": {"colour": "#ffffff"}}))});
        if let Some(colour) = ground_of {
            boxes["ground"] = ground(colour, json!({"top": -9, "foot": -9, "inner": -9, "outer": -9}));
        }
        let near = words_near(&of(&self::book(vec![para(vec![text("A page.")])], &pages(9.0, true, boxes), None)), 1);
        assert_eq!(near.into_iter().map(|(sides, _)| sides).collect::<Vec<_>>(), sides, "on {ground_of:?}");
    }
    // Where the words stand, which a lack leads to.
    let [top, right] = [near[0].1, near[1].1];
    assert!(top[1] >= 2.0 && top[1] < SAFE && top[0] > 100.0 && top[0] < 400.0, "{top:?}");
    assert!(right[0] + right[2] > 600.0 - SAFE && right[1] > 200.0 && right[1] < 224.0, "{right:?}");
}
