//! What is printed over what is under it, and what is cut out of it, in a
//! PDF for a printing press; and that a group blends in the inks of the
//! press while a mask stays grey. Read in the file, as `inks_tests.rs` reads
//! its colours.

use std::collections::BTreeSet;
use std::sync::Arc;

use lopdf::content::Content;
use lopdf::{Dictionary, Document as File, Object, ObjectId};
use serde_json::json;

use super::inks_tests::found;
use super::press::{Press, Pressed, Profile};
use super::{About, for_press, written};
use crate::page_tests::figure;
use crate::read::design::Design;
use crate::read::reading_tests::{of as of_blocks, read_with_pictures};
use crate::set::book::Book;
use crate::set::flow_tests::{HEADINGS, small, with_kinds_as};
use glaukopis_document::fixtures::{kind, para, text};
use glaukopis_document::{Block, Document};

fn press(black_over: bool) -> Arc<Press> {
    let pressed = Pressed { profile: Profile::Included("FOGRA39L_coated".into()), black_over };
    Arc::new(Press::asked(&pressed).unwrap())
}

/// A page of words in colours said in every way that bears on how they are
/// printed: over, out, black, black ink alone, grey, a colour of a screen.
fn worded() -> Book {
    let styles = json!({
        "text": {"colour": "over(cmyk(0, 100, 0, 0))", "size": 10, "lineSpacing": 13},
        "heading-1": {"colour": "#000000", "size": 16, "lineSpacing": 20},
        "heading-2": {"colour": "cmyk(0, 0, 0, 100)", "size": 12, "lineSpacing": 16},
        "heading-3": {"colour": "#555555", "size": 12, "lineSpacing": 16},
        "quote": {"colour": "out(#000000)", "size": 10, "lineSpacing": 13},
        "action": {"colour": "#336699", "size": 10, "lineSpacing": 13},
    });
    let blocks = vec![
        kind("heading-1", vec![text("Black")]),
        kind("heading-2", vec![text("Black ink alone")]),
        kind("heading-3", vec![text("Grey")]),
        para(vec![text("Magenta, printed over what is under it.")]),
        kind("quote", vec![text("Black, cut out of what is under it.")]),
        kind("action", vec![text("A colour of a screen.")]),
    ];
    let design: Design = with_kinds_as(small(400.0, 600.0, styles), &HEADINGS);
    Book::new(read_with_pictures(&of_blocks(blocks), &design, "chicago-author-date", None), design)
}

/// Each run of letters on the pages: the inks it is filled with, and whether
/// it is printed over what is under it.
fn letters(pdf: &[u8]) -> Vec<(Vec<f32>, bool)> {
    let file = File::load_mem(pdf).unwrap();
    let mut runs = Vec::new();
    for (_, page) in file.get_pages() {
        let resources = file.get_dictionary(page).unwrap().get(b"Resources").ok().and_then(|of| dictionary(&file, of));
        let states = resources.and_then(|of| of.get(b"ExtGState").ok()).and_then(|of| dictionary(&file, of));
        let content = Content::decode(&file.get_page_content(page).unwrap()).unwrap();
        // The fill and whether it is printed over, as each `q` saves them.
        let mut saved = Vec::new();
        let (mut fill, mut over) = (Vec::new(), false);
        for operation in content.operations {
            let numbers = || operation.operands.iter().filter_map(|of| of.as_float().ok()).collect::<Vec<f32>>();
            match operation.operator.as_str() {
                "q" => saved.push((fill.clone(), over)),
                "Q" => (fill, over) = saved.pop().unwrap(),
                "sc" | "scn" | "k" | "g" | "rg" => fill = numbers(),
                "gs" => {
                    let name = operation.operands[0].as_name().unwrap();
                    let state = states.and_then(|of| of.get(name).ok()).and_then(|of| dictionary(&file, of)).unwrap();
                    // The fill's own, or else that of both.
                    let said = state.get(b"op").or_else(|_| state.get(b"OP")).ok().and_then(|of| of.as_bool().ok());
                    if let Some(said) = said {
                        over = said;
                    }
                }
                "Tj" | "TJ" => runs.push((fill.clone(), over)),
                _ => {}
            }
        }
    }
    runs
}

fn dictionary<'a>(file: &'a File, of: &'a Object) -> Option<&'a Dictionary> {
    match of {
        Object::Reference(id) => dictionary(file, file.get_object(*id).ok()?),
        Object::Dictionary(of) => Some(of),
        Object::Stream(of) => Some(&of.dict),
        _ => None,
    }
}

const MAGENTA: [f32; 4] = [0.0, 1.0, 0.0, 0.0];
const BLACK: [f32; 4] = [0.0, 0.0, 0.0, 1.0];

/// How many runs of letters are filled with these inks, and printed over or not.
fn counted(runs: &[(Vec<f32>, bool)], inks: [f32; 4], over: bool) -> usize {
    let near = |fill: &[f32]| fill.len() == 4 && fill.iter().zip(inks).all(|(a, b)| (a - b).abs() < 0.01);
    runs.iter().filter(|(fill, printed)| near(fill) && *printed == over).count()
}

#[test]
fn what_is_said_to_be_printed_over_or_cut_out_is_so_and_black_is_printed_over() {
    let runs = letters(&for_press(&worded(), &About::default(), &press(true)).unwrap());
    // Said `over(…)`.
    assert!(counted(&runs, MAGENTA, true) > 0 && counted(&runs, MAGENTA, false) == 0, "{runs:?}");
    // Black, and black ink alone, are printed over; black said `out(…)` is cut out.
    assert!(counted(&runs, BLACK, true) >= 2, "{runs:?}");
    assert!(counted(&runs, BLACK, false) >= 1, "{runs:?}");
    // Grey, and a colour of a screen, are cut out.
    let others = runs.len() - [MAGENTA, BLACK].iter().map(|inks| counted(&runs, *inks, true)).sum::<usize>();
    assert!(others >= counted(&runs, BLACK, false) + 2, "{runs:?}");
    let over = runs.iter().filter(|(_, over)| *over).count();
    assert_eq!(over, counted(&runs, MAGENTA, true) + counted(&runs, BLACK, true), "{runs:?}");
}

#[test]
fn black_is_cut_out_where_the_press_does_not_print_it_over() {
    let runs = letters(&for_press(&worded(), &About::default(), &press(false)).unwrap());
    assert!(counted(&runs, BLACK, true) == 0 && counted(&runs, BLACK, false) >= 3, "{runs:?}");
    assert!(counted(&runs, MAGENTA, true) > 0, "{runs:?}");
}

#[test]
fn a_file_for_a_screen_prints_nothing_over() {
    let pdf = written(&worded(), &About::default()).unwrap();
    assert_eq!(found(&pdf).over, 0);
    let file = File::load_mem(&pdf).unwrap();
    for object in file.objects.values() {
        let Some(of) = dictionary(&file, object) else { continue };
        for said in [b"OP".as_slice(), b"op", b"OPM"] {
            assert!(of.get(said).is_err(), "{of:?}");
        }
    }
    for (_, page) in file.get_pages() {
        assert!(file.get_dictionary(page).unwrap().get(b"Group").is_err(), "a page of a screen is in no group");
    }
}

/// A page with what makes groups and masks: a ground that shades into
/// nothing, and a drawing with a part that is half seen, one that is seen
/// through a mask, and one that shades into nothing; with the folder its
/// drawing is in.
fn grouped() -> (tempfile::TempDir, Book) {
    use sha2::Digest;
    let folder = tempfile::tempdir().unwrap();
    let drawing = r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
        <defs>
          <linearGradient id="fades"><stop offset="0" stop-color="#0a6"/><stop offset="1" stop-color="#fc0" stop-opacity="0.2"/></linearGradient>
          <mask id="seen"><rect width="300" height="200" fill="#808080"/><circle cx="150" cy="100" r="60" fill="#ffffff"/></mask>
        </defs>
        <rect width="300" height="200" fill="url(#fades)"/>
        <g opacity="0.5"><rect x="20" y="20" width="120" height="80" fill="#c2543a"/><rect x="60" y="60" width="120" height="80" fill="#224488"/></g>
        <rect x="100" y="40" width="180" height="140" fill="#336633" mask="url(#seen)"/>
      </svg>"##;
    let hash: String = sha2::Sha256::digest(drawing.as_bytes()).iter().map(|b| format!("{b:02x}")).collect();
    let stored = glaukopis_base::stored::path_for(&hash, "picture.svg");
    let file = glaukopis_base::stored::absolute(folder.path(), &stored).unwrap();
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, drawing).unwrap();
    let styles = json!({
        "text": {"colour": "#203040", "size": 10, "lineSpacing": 13},
        "heading-1": {"colour": "#000000", "ground": "linear(90, #aa0000, #ffffff00)", "size": 16, "lineSpacing": 20},
    });
    let blocks: Vec<Block> = vec![
        kind("heading-1", vec![text("A ground that shades into nothing")]),
        para(vec![text("And a drawing with parts half seen.")]),
        figure(&(hash, "svg"), ""),
    ];
    let design: Design = with_kinds_as(small(500.0, 900.0, styles), &HEADINGS);
    let doc: Document = of_blocks(blocks);
    let book = Book::new(read_with_pictures(&doc, &design, "chicago-author-date", Some(folder.path().into())), design);
    (folder, book)
}

/// How many colours each space has, of the groups of the file that are no
/// masks, of those that are, and of the shadings within masks.
#[derive(Debug, Default)]
struct Blending {
    groups: Vec<i64>,
    masks: Vec<i64>,
    shaded_in_masks: Vec<i64>,
    pages: Vec<i64>,
}

fn blending(pdf: &[u8]) -> Blending {
    let file = File::load_mem(pdf).unwrap();
    let inks = |space: &Object| -> i64 {
        let space = match space {
            Object::Reference(id) => file.get_object(*id).unwrap(),
            of => of,
        };
        match space {
            Object::Name(name) if name == b"DeviceCMYK" => 4,
            Object::Name(name) if name == b"DeviceRGB" => 3,
            Object::Name(name) if name == b"DeviceGray" => 1,
            Object::Array(of) => {
                dictionary(&file, &of[1]).and_then(|of| of.get(b"N").ok()).and_then(|n| n.as_i64().ok()).unwrap_or(0)
            }
            _ => 0,
        }
    };
    let masks: BTreeSet<ObjectId> = file
        .objects
        .values()
        .filter_map(|of| dictionary(&file, of))
        .filter(|of| of.get(b"Type").ok().and_then(|of| of.as_name().ok()) == Some(b"Mask"))
        .filter_map(|of| of.get(b"G").ok()?.as_reference().ok())
        .collect();
    let mut blending = Blending::default();
    for (id, object) in file.objects.iter() {
        let Object::Stream(stream) = object else { continue };
        let Some(group) = stream.dict.get(b"Group").ok().and_then(|of| dictionary(&file, of)) else { continue };
        let space = inks(group.get(b"CS").unwrap());
        if !masks.contains(id) {
            blending.groups.push(space);
            continue;
        }
        blending.masks.push(space);
        let resources = stream.dict.get(b"Resources").ok().and_then(|of| dictionary(&file, of));
        let shadings = resources.and_then(|of| of.get(b"Shading").ok()).and_then(|of| dictionary(&file, of));
        for (_, shading) in shadings.into_iter().flat_map(|of| of.iter()) {
            let shading = dictionary(&file, shading).unwrap();
            blending.shaded_in_masks.push(inks(shading.get(b"ColorSpace").unwrap()));
        }
    }
    for (_, page) in file.get_pages() {
        let group = file.get_dictionary(page).unwrap().get(b"Group").ok().and_then(|of| dictionary(&file, of));
        blending.pages.extend(group.map(|of| inks(of.get(b"CS").unwrap())));
    }
    blending
}

#[test]
fn a_group_blends_in_inks_and_a_mask_stays_grey() {
    let (_folder, book) = grouped();
    let pdf = for_press(&book, &About::default(), &press(true)).unwrap();
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(std::path::Path::new(&to).join("grouped.pdf"), &pdf).unwrap();
    }
    let blends = blending(&pdf);
    assert!(!blends.groups.is_empty() && blends.groups.iter().all(|inks| *inks == 4), "{blends:?}");
    assert!(!blends.pages.is_empty() && blends.pages.iter().all(|inks| *inks == 4), "{blends:?}");
    // A mask blends as a screen does, and what shades within it is grey.
    assert!(blends.masks.len() >= 2 && blends.masks.iter().all(|inks| *inks == 3), "{blends:?}");
    assert!(!blends.shaded_in_masks.is_empty(), "{blends:?}");
    assert!(blends.shaded_in_masks.iter().all(|inks| *inks == 1), "{blends:?}");
    // And there is nothing of a screen in what is printed.
    let found = found(&pdf);
    assert!(found.screen.is_empty(), "{:#?}", found.screen);

    // For a screen, as before.
    let screen = written(&book, &About::default()).unwrap();
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(std::path::Path::new(&to).join("grouped-screen.pdf"), &screen).unwrap();
    }
    let screen = blending(&screen);
    assert!(screen.groups.iter().chain(&screen.masks).all(|inks| *inks == 3), "{screen:?}");
    assert!(screen.pages.is_empty(), "{screen:?}");
}
