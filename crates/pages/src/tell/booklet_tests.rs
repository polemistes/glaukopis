//! A booklet: the pages laid two to a sheet in the order in which the sheets
//! are folded one inside the other, made smaller to fit, and moved towards the
//! fold as is asked; read again in the PDF of it.

use serde_json::json;

use super::booklet::{Booklet, Paper, Placed, Thickness, impose};
use super::pdf::{About, Made, asked, written};
use crate::read::reading_tests::{of as of_blocks, read_with_pictures};
use crate::set::book::Book;
use crate::set::flow_tests::{say, small};
use glaukopis_document::fixtures::{para, text};

/// A4 in points, as it is said either way round.
const A4: Paper = Paper { width: 595.28, height: 841.89 };
/// A5 in points.
const A5: (f64, f64) = (419.53, 595.28);
/// A millimetre in points.
const MM: f64 = 72.0 / 25.4;

fn plain(paper: Paper) -> Booklet {
    Booklet { paper, moved: None }
}

/// The pages of each side, counted from 1, at its left and at its right; nought where the page is empty.
fn order(sides: &[[Option<Placed>; 2]]) -> Vec<[usize; 2]> {
    let number = |placed: &Option<Placed>| placed.as_ref().map_or(0, |placed| placed.page + 1);
    sides.iter().map(|[left, right]| [number(left), number(right)]).collect()
}

fn near(a: f64, b: f64) -> bool {
    (a - b).abs() < 1e-6
}

#[test]
fn the_last_page_stands_beside_the_first_and_the_second_behind_the_first() {
    let imposed = impose(&[A5; 8], &plain(A4), (false, false));
    assert_eq!(imposed.told.sheets, 2);
    assert_eq!(imposed.told.empty, 0);
    // The front of the outer sheet, its back, the front of the inner, its back.
    assert_eq!(order(&imposed.sides), [[8, 1], [2, 7], [6, 3], [4, 5]]);
    // On both sides of a sheet the two pages that are back to back are those of each half turned over by the short edge:
    // what is at the right of the front is at the left of the back.
    for sheet in imposed.sides.chunks(2) {
        let [[front_left, front_right], [back_left, back_right]] = [order(&sheet[..1])[0], order(&sheet[1..])[0]];
        assert_eq!(front_right + 1, back_left);
        assert_eq!(back_right + 1, front_left);
    }
    // A sheet lies with its long side across, and is folded at its middle.
    assert!(near(imposed.told.width, A4.height) && near(imposed.told.height, A4.width));
    assert!(near(imposed.told.smaller, 1.0) && near(imposed.told.moved, 0.0));
}

#[test]
fn where_four_does_not_go_into_the_number_of_pages_the_last_are_left_empty() {
    let imposed = impose(&[A5; 6], &plain(A4), (false, false));
    assert_eq!(imposed.told.empty, 2);
    assert_eq!(order(&imposed.sides), [[0, 1], [2, 0], [6, 3], [4, 5]]);
    let one = impose(&[A5; 1], &plain(A4), (false, false));
    assert_eq!(order(&one.sides), [[0, 1], [0, 0]]);
    assert_eq!(one.told.empty, 3);
    let none = impose(&[], &plain(A4), (false, false));
    assert_eq!((none.told.sheets, none.sides.len()), (0, 0));
    let sixteen = impose(&[A5; 13], &plain(A4), (false, false));
    assert_eq!((sixteen.told.sheets, sixteen.told.empty), (4, 3));
}

#[test]
fn pages_stand_against_the_fold_halfway_down_and_what_is_larger_than_half_the_sheet_is_made_smaller_alike() {
    let (width, height) = A5;
    let imposed = impose(&[A5; 4], &plain(A4), (false, false));
    let half = A4.height / 2.0;
    let [left, right] = &imposed.sides[0];
    let (left, right) = (left.as_ref().unwrap(), right.as_ref().unwrap());
    assert!(near(left.x + width, half) && near(right.x, half));
    assert!(near(left.y, (A4.width - height) / 2.0));
    assert_eq!(left.seen, [0.0, 0.0, width, height]);

    // A4 pages on A4: as much smaller as the largest needs to fit half the sheet, all of them alike.
    let sizes = [(595.28, 841.89), (400.0, 500.0), (595.28, 841.89), (300.0, 300.0)];
    let imposed = impose(&sizes, &plain(A4), (false, false));
    let smaller = (half / 595.28).min(A4.width / 841.89);
    assert!(near(imposed.told.smaller, smaller), "{}", imposed.told.smaller);
    let [left, right] = &imposed.sides[1];
    let (left, right) = (left.as_ref().unwrap(), right.as_ref().unwrap());
    assert_eq!((left.page, right.page), (1, 2));
    assert!(near(left.x + 400.0 * smaller, half) && near(right.x, half));
    assert!(near(left.y, (A4.width - 500.0 * smaller) / 2.0));

    // A page that is higher than the sheet is made smaller by its height.
    let tall = impose(&[(100.0, 1000.0)], &plain(A4), (false, false));
    assert!(near(tall.told.smaller, A4.width / 1000.0));
}

#[test]
fn the_paper_is_reckoned_from_its_weight_or_as_its_thickness_is_said() {
    assert!(near(Thickness::Weight { grams: 80.0 }.points(), 0.1 * MM));
    assert!(near(Thickness::Weight { grams: 120.0 }.points(), 0.15 * MM));
    assert!(near(Thickness::Said { millimetres: 0.12 }.points(), 0.12 * MM));
    assert!(near(Thickness::Said { millimetres: -1.0 }.points(), 0.0));
    assert!(near(Thickness::Weight { grams: f64::NAN }.points(), 0.0));
}

#[test]
fn the_pages_of_a_sheet_with_sheets_round_it_are_moved_towards_the_fold_so_many_times_the_thickness() {
    let (width, _) = A5;
    let half = A4.height / 2.0;
    let thick = 0.1 * MM;
    let asked = Booklet { paper: A4, moved: Some(Thickness::Weight { grams: 80.0 }) };
    let imposed = impose(&[A5; 12], &asked, (false, false));
    assert_eq!(imposed.told.sheets, 3);
    assert!(near(imposed.told.moved, 2.0 * thick));
    for (nth, side) in imposed.sides.iter().enumerate() {
        let round = (nth / 2) as f64;
        let [left, right] = side;
        let (left, right) = (left.as_ref().unwrap(), right.as_ref().unwrap());
        assert!(near(left.x + width, half + round * thick), "side {nth}");
        assert!(near(right.x, half - round * thick), "side {nth}");
        // What is moved past the fold is not seen: each page keeps to its half of the sheet.
        assert!(near(left.seen[2], width - round * thick));
        assert!(near(right.seen[0], round * thick) && near(right.seen[0] + right.seen[2], width));
    }
    // Nothing is moved unless it is asked.
    let plain = impose(&[A5; 12], &plain(A4), (false, false));
    assert!(plain.sides.iter().flatten().flatten().all(|placed| placed.seen[2] == width));
}

/// Words that a paragraph goes on with.
const WORDS: &str = "the owl of Athena looked out over a sleeping city and nothing that stirred escaped it. ";

/// A book of paragraphs, each beginning with a word of its own (`Mark07`).
fn a_book(paragraphs: usize) -> Book {
    let design = small(200.0, 300.0, json!({}));
    let blocks =
        (0..paragraphs).map(|n| para(vec![text(&format!("Mark{n:02} {}", WORDS.repeat(2 + n % 4)))])).collect();
    Book::new(read_with_pictures(&of_blocks(blocks), &design, "chicago-author-date", None), design)
}

/// The words of their own that begin paragraphs on a page.
fn marks(words: &str) -> Vec<String> {
    words.split(' ').filter(|word| word.starts_with("Mark")).map(str::to_owned).collect()
}

fn words_on(file: &lopdf::Document, page: u32) -> String {
    file.extract_text(&[page]).unwrap().split_whitespace().collect::<Vec<_>>().join(" ")
}

#[test]
fn the_sheets_of_a_booklet_in_its_pdf_have_the_right_pages_beside_each_other_and_back_to_back() {
    let book = a_book(24);
    let count = book.pages.len();
    assert!(count > 4 && !count.is_multiple_of(4), "{count} pages");
    let pages = lopdf::Document::load_mem(&written(&book, &About::default()).unwrap()).unwrap();
    let paper = Paper { width: 400.0, height: 300.0 };
    let booklet = Booklet { paper, moved: None };
    let bytes = asked(&book, &About::default(), &Made::Booklet(booklet.clone())).unwrap();
    let file = lopdf::Document::load_mem(&bytes).unwrap();
    let imposed = book.imposed(&booklet);
    let sides = file.get_pages();
    assert_eq!(sides.len(), imposed.sides.len());
    for (number, id) in &sides {
        // Every side is a sheet as it lies, its long side across.
        let media = file.get_object(*id).unwrap().as_dict().unwrap().get(b"MediaBox").unwrap().as_array().unwrap();
        let media: Vec<f32> = media.iter().map(|of| of.as_float().unwrap()).collect();
        assert_eq!(media, [0.0, 0.0, 400.0, 300.0]);
        let mut found = marks(&words_on(&file, *number));
        let mut wanted: Vec<String> = imposed.sides[*number as usize - 1]
            .iter()
            .flatten()
            .flat_map(|placed| marks(&words_on(&pages, placed.page as u32 + 1)))
            .collect();
        found.sort();
        wanted.sort();
        assert_eq!(found, wanted, "side {number}");
    }
    // The last page of the document is on the front of the first sheet, beside the first; the second behind it.
    let last = count.div_ceil(4) * 4;
    assert_eq!(imposed.sides[0][1].as_ref().map(|of| of.page), Some(0));
    assert_eq!(imposed.sides[0][0].as_ref().map(|of| of.page), (count == last).then_some(last - 1));
    assert_eq!(imposed.sides[1][0].as_ref().map(|of| of.page), Some(1));
}

/// A booklet of three sheets on paper as thick as card, its pages grey so that where each stands is seen, the
/// inner moved towards the fold, to be looked at: `GLAUKOPIS_PAGES=<folder>` says where it is put.
#[test]
fn a_booklet_to_be_looked_at() {
    let mut design = small(200.0, 280.0, json!({}));
    say(&mut design, json!({"ground": "#d8d8d8"}));
    let blocks = (0..24).map(|n| para(vec![text(&format!("Mark{n:02} {}", WORDS.repeat(2 + n % 4)))])).collect();
    let book = Book::new(read_with_pictures(&of_blocks(blocks), &design, "chicago-author-date", None), design);
    let booklet =
        Booklet { paper: Paper { width: 300.0, height: 420.0 }, moved: Some(Thickness::Said { millimetres: 1.5 }) };
    let bytes = asked(&book, &About::default(), &Made::Booklet(booklet.clone())).unwrap();
    let imposed = book.imposed(&booklet);
    assert!(imposed.told.sheets >= 2, "{} sheets", imposed.told.sheets);
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(std::path::Path::new(&to).join("booklet.pdf"), &bytes).unwrap();
        for (n, side) in imposed.sides.iter().enumerate() {
            let svg = super::booklet::svg(&book, &imposed, n).unwrap();
            std::fs::write(std::path::Path::new(&to).join(format!("booklet-side-{}.svg", n + 1)), svg).unwrap();
            let pages = side.iter().map(|of| of.as_ref().map_or("-".into(), |of| (of.page + 1).to_string()));
            println!("side {}: {}", n + 1, pages.collect::<Vec<_>>().join(" "));
        }
    }
}

#[test]
fn a_booklet_whose_first_page_faces_another_or_that_is_bound_at_the_right_is_laid_as_it_is_read() {
    // The first page is the first of two that face each other: the front is empty, and the two stand beside each other.
    let opens = impose(&[A5; 7], &plain(A4), (true, false));
    assert_eq!((order(&opens.sides), opens.told.empty), (vec![[7, 0], [1, 6], [5, 2], [3, 4]], 0));
    // Bound at the right each side is the other way round, and every page against the fold as before.
    let plainly = impose(&[A5; 8], &plain(A4), (false, false));
    let right = impose(&[A5; 8], &plain(A4), (false, true));
    let turned: Vec<[usize; 2]> = order(&plainly.sides).into_iter().map(|[a, b]| [b, a]).collect();
    assert_eq!(order(&right.sides), turned);
    for [at_left, at_right] in &right.sides {
        assert!(at_left.iter().all(|page| near(page.x + A5.0, right.told.width / 2.0)));
        assert!(at_right.iter().all(|page| near(page.x, right.told.width / 2.0)));
    }
}
