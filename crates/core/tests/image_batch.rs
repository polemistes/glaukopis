//! The folds and angles of many images looked for, and many images edited and split, in a process
//! of its own (`src/library/figures/batch.rs`): the parent's own functions
//! are called, as the application calls them, with the child set. What an
//! image does to the libraries that decode it is the child's to bear.

use std::path::{Path, PathBuf};
use std::sync::Once;
use std::sync::atomic::AtomicBool;

use glaukopis_core::library::figures::batch::{self, Item};
use glaukopis_core::library::figures::{Crop, Edit, Split};
use image::{GrayImage, Luma};

/// The child, set once for every test of this file.
fn with_child() {
    static SET: Once = Once::new();
    SET.call_once(|| glaukopis_core::isolated::set_program(PathBuf::from(env!("CARGO_BIN_EXE_glaukopis-isolated"))));
}

/// A double page of 400 by 300: two blocks of lines of dashes with a white gutter between them at 0.46.
fn double_page(dir: &Path, n: u32) -> PathBuf {
    let mut seed = n + 1;
    let mut next = move |most: u32| {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        (seed >> 16) % most
    };
    let mut picture = GrayImage::from_pixel(400, 300, Luma([236]));
    for (from, to) in [(24, 168), (200, 376)] {
        let mut y = 30;
        while y + 6 < 270 {
            let mut x = from;
            while x < to {
                let word = 2 + next(5);
                for dx in 0..word.min(to - x) {
                    for dy in 0..6 {
                        picture.put_pixel(x + dx, y + dy, Luma([40 + next(30) as u8]));
                    }
                }
                x += word + 2 + next(4);
            }
            y += 12;
        }
    }
    let path = dir.join(format!("page-{n:02}.png"));
    picture.save(&path).unwrap();
    path
}

#[test]
fn the_folds_are_found_in_the_child_which_tells_how_far_it_has_come() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let broken = dir.path().join("broken.png");
    std::fs::write(&broken, b"this is not an image").unwrap();
    let paths = vec![double_page(dir.path(), 0), broken, double_page(dir.path(), 1)];
    let mut told = Vec::new();
    let found = batch::find_folds(
        &paths,
        &dir.path().join("work"),
        &mut |p| told.push((p.done, p.total)),
        &AtomicBool::new(false),
    )
    .unwrap();
    assert_eq!(told, vec![(1, 3), (2, 3), (3, 3)]);
    assert_eq!(found.len(), 3);
    let first = found[0].unwrap();
    assert_eq!((first.width, first.height), (400, 300));
    assert!(first.fold.sure && (first.fold.at - 0.46).abs() < 0.03, "{first:?}");
    assert!(first.angle.abs() <= 2, "a page that lies straight is found straight: {first:?}");
    assert!(found[1].is_none(), "a damaged image is left out, and ends nothing");
    assert!(found[2].is_some());
}

#[test]
fn the_images_are_split_in_the_child_and_their_halves_are_gone_when_the_result_is_let_go() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let items: Vec<Item> = (0..3)
        .map(|n| {
            Item::splitting(
                double_page(dir.path(), n),
                Edit::default(),
                Split { at: 0.46, left_first: n != 1, cut: 0.0 },
            )
        })
        .collect();
    let mut told = Vec::new();
    let work = dir.path().join("work");
    let made = batch::edit_all(&items, &work, &mut |p| told.push((p.done, p.total)), &AtomicBool::new(false)).unwrap();
    assert_eq!(told, vec![(1, 3), (2, 3), (3, 3)]);
    // The line at 0.46 of 400 is 184: the left half is 184 wide, the right 216.
    let widths: Vec<Vec<u32>> =
        made.made.iter().map(|h| h.as_ref().unwrap().iter().map(|x| x.width).collect()).collect();
    assert_eq!(widths, vec![vec![184, 216], vec![216, 184], vec![184, 216]]);
    let one = made.made[0].as_ref().unwrap()[0].file.clone();
    assert!(one.exists());
    drop(made);
    assert!(!one.exists());
}

#[test]
fn a_stop_ends_the_child_and_keeps_nothing() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    let items = vec![Item::splitting(double_page(dir.path(), 0), Edit::default(), Split::default())];
    let err = batch::edit_all(&items, &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0);
    let err = batch::find_folds(&[double_page(dir.path(), 1)], &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
}

#[test]
fn the_same_edit_is_given_to_many_images_in_the_child_in_order_and_what_cannot_be_edited_is_left_none() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let drawing = dir.path().join("owl.svg");
    std::fs::write(&drawing, "<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'/>").unwrap();
    let broken = dir.path().join("broken.png");
    std::fs::write(&broken, b"this is not an image").unwrap();
    // A quarter turn and the left half, as fractions of each image's own frame.
    let edit =
        Edit { turns: 1, angle: -20, crop: Some(Crop { x: 0.0, y: 0.0, width: 0.5, height: 1.0 }), ..Edit::default() };
    let paths = [double_page(dir.path(), 0), drawing, double_page(dir.path(), 1), broken];
    let items: Vec<Item> = paths.iter().map(|p| Item::editing(p.clone(), edit.clone())).collect();
    let mut told = Vec::new();
    let work = dir.path().join("work");
    let made = batch::edit_all(&items, &work, &mut |p| told.push((p.done, p.total)), &AtomicBool::new(false)).unwrap();
    assert_eq!(told, vec![(1, 4), (2, 4), (3, 4), (4, 4)]);
    assert_eq!(made.made.len(), 4, "one answer for each, in the order asked");
    // 400 by 300 turned a quarter is 300 by 400; the left half of that is 150 wide.
    for n in [0, 2] {
        let [one] = &made.made[n].as_ref().unwrap()[..] else { panic!("one image") };
        assert_eq!((one.width, one.height), (150, 400), "image {n}");
        assert!(one.file.exists());
    }
    assert!(made.made[1].is_none() && made.made[3].is_none(), "a drawing and a damaged image are left as they are");
    let first = made.made[0].as_ref().unwrap()[0].file.clone();
    drop(made);
    assert!(!first.exists(), "gone when the result is let go");
}

#[test]
fn a_stop_keeps_nothing_of_the_edits_of_many_images_either() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    let items = vec![Item::editing(double_page(dir.path(), 0), Edit { turns: 2, ..Edit::default() })];
    let err = batch::edit_all(&items, &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0);
}
