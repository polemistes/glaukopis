//! A stack of drawn double pages, looked into and split together, in this
//! process (where no program is set to do tasks, as in these tests, the work
//! is done in the caller's; the child's is tried in `tests/image_batch.rs`).

use std::path::PathBuf;

use image::{DynamicImage, ImageFormat};

use super::*;
use crate::library::figures::fold::tests::Pages;

/// A double page of 600 by 400 with its gutter at 0.46, the pixels changing from one to the next, as a PNG file in `dir`.
fn double_page(dir: &Path, n: usize) -> PathBuf {
    let mut pages = Pages::new(&[(0.06, 0.42), (0.5, 0.94)]);
    (pages.width, pages.height, pages.seed) = (600, 400, n as u32 + 1);
    let path = dir.join(format!("page-{n:03}.png"));
    DynamicImage::ImageLuma8(pages.draw()).save_with_format(&path, ImageFormat::Png).unwrap();
    path
}

/// A single page, higher than wide, with text across it.
fn single_page(dir: &Path) -> PathBuf {
    let mut pages = Pages::new(&[(0.12, 0.88)]);
    (pages.width, pages.height) = (400, 600);
    let path = dir.join("cover.png");
    DynamicImage::ImageLuma8(pages.draw()).save_with_format(&path, ImageFormat::Png).unwrap();
    path
}

fn never() -> AtomicBool {
    AtomicBool::new(false)
}

#[test]
fn the_folds_of_many_images_are_found_one_after_another_each_with_its_size_and_how_sure() {
    let dir = tempfile::tempdir().unwrap();
    let broken = dir.path().join("broken.png");
    std::fs::write(&broken, b"not an image").unwrap();
    let drawing = dir.path().join("drawing.svg");
    std::fs::write(&drawing, crate::library::figures::fixtures::SVG).unwrap();
    let paths = vec![
        double_page(dir.path(), 0),
        single_page(dir.path()),
        broken,
        double_page(dir.path(), 1),
        drawing,
        dir.path().join("gone.png"),
    ];
    let mut told = Vec::new();
    let found = find_folds_here(&paths, &mut |p| told.push((p.done, p.total)), &never()).unwrap();
    assert_eq!(told, (1..=6).map(|n| (n, 6)).collect::<Vec<_>>());
    assert_eq!(found.len(), 6, "one for each, in the order asked");
    let double = found[0].unwrap();
    assert_eq!((double.width, double.height), (600, 400));
    assert!(double.fold.sure && (double.fold.at - 0.46).abs() < 0.02, "{double:?}");
    let single = found[1].unwrap();
    assert_eq!((single.width, single.height), (400, 600));
    assert!(!single.fold.sure && single.fold.at == 0.5, "{single:?}");
    assert_eq!((found[2], found[4], found[5]), (None, None, None), "what cannot be read is none, not a failure");
    assert!(found[3].unwrap().fold.sure);
}

#[test]
fn the_folds_of_an_image_held_sideways_are_of_the_image_upright() {
    // 400 wide and 600 high as the file lies, said by its Exif to be turned: 600 by 400 as it shows.
    let dir = tempfile::tempdir().unwrap();
    let upright = Pages::new(&[(0.06, 0.42), (0.5, 0.94)]).draw();
    let lying = DynamicImage::ImageLuma8(upright).rotate270().to_rgb8();
    let mut jpeg = std::io::Cursor::new(Vec::new());
    DynamicImage::ImageRgb8(lying).write_to(&mut jpeg, ImageFormat::Jpeg).unwrap();
    let with_turn = crate::library::figures::fixtures::photograph_of(jpeg.get_ref(), 6);
    let path = dir.path().join("sideways.jpg");
    std::fs::write(&path, with_turn).unwrap();
    let found = find_folds_here(&[path], &mut |_| {}, &never()).unwrap();
    let looked = found[0].unwrap();
    assert!(looked.width > looked.height, "turned upright by its Exif: {looked:?}");
}

#[test]
fn twenty_images_are_split_in_order_the_halves_in_the_order_chosen_and_those_that_cannot_be_left_none() {
    let dir = tempfile::tempdir().unwrap();
    let place = dir.path().join("made");
    std::fs::create_dir(&place).unwrap();
    let mut items: Vec<Item> = (0..20)
        .map(|n| Item {
            path: double_page(dir.path(), n),
            split: Split { at: 0.46 + n as f64 / 1000.0, ..Split::default() },
        })
        .collect();
    // A reading from right to left, with a strip cut away, for one of them.
    items[3].split = Split { at: 0.5, left_first: false, cut: 0.02 };
    // What cannot be read, and what is too narrow, are left whole.
    let broken = dir.path().join("broken.png");
    std::fs::write(&broken, b"nothing").unwrap();
    items.push(Item { path: broken, split: Split::default() });
    let mut told = Vec::new();
    let made = split_here(&items, &place, &mut |p| told.push(p.done), &never()).unwrap();
    assert_eq!(told, (1..=21).collect::<Vec<_>>());
    assert_eq!(made.len(), 21);
    assert!(made[20].is_none());
    for (n, halves) in made[..20].iter().enumerate() {
        let [first, second] = halves.as_ref().unwrap();
        let width = |h: &Half| image::image_dimensions(&h.file).unwrap();
        assert_eq!((width(first), width(second)), ((first.width, first.height), (second.width, second.height)));
        assert!(first.file.starts_with(&place) && first.file.exists() && second.file.exists());
        if n == 3 {
            // 600 wide, the line at 300, twelve off each side: the right half is 288 wide and comes first.
            assert_eq!((first.width, second.width), (288, 288), "the strip is taken from both");
        } else {
            // The line at 0.46 and a little more for each, the left half first.
            let at = ((0.46 + n as f64 / 1000.0) * 600.0).round() as u32;
            assert_eq!((first.width, second.width, first.height), (at, 600 - at, 400), "image {n}");
        }
        assert_eq!(first.ending, "png");
    }
    // The two files of one image are not the files of another.
    let all: std::collections::HashSet<_> =
        made.iter().flatten().flat_map(|h| h.iter().map(|x| x.file.clone())).collect();
    assert_eq!(all.len(), 40);
}

#[test]
fn the_right_page_first_gives_the_right_half_as_the_first() {
    let dir = tempfile::tempdir().unwrap();
    let place = dir.path().join("made");
    std::fs::create_dir(&place).unwrap();
    let path = double_page(dir.path(), 0);
    let left_first = Item { path: path.clone(), split: Split { at: 0.4, ..Split::default() } };
    let right_first = Item { path, split: Split { at: 0.4, left_first: false, cut: 0.0 } };
    let made = split_here(&[left_first, right_first], &place, &mut |_| {}, &never()).unwrap();
    let [a, b] = made[0].as_ref().unwrap();
    let [c, d] = made[1].as_ref().unwrap();
    assert_eq!((a.width, b.width), (240, 360));
    assert_eq!((c.width, d.width), (360, 240));
    assert_eq!(std::fs::read(&a.file).unwrap(), std::fs::read(&d.file).unwrap());
}

#[test]
fn a_stopped_run_ends_in_an_error_and_keeps_nothing() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    let items: Vec<Item> = (0..6).map(|n| Item { path: double_page(dir.path(), n), split: Split::default() }).collect();
    // Stopped before it begins.
    let err = split_all(&items, &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    // Stopped half way: what was written is in the folder of the run, which goes with it.
    let stop = AtomicBool::new(false);
    let err = split_all(&items, &work, &mut |p| stop.store(p.done == 3, Ordering::Relaxed), &stop).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0, "nothing is left of it");
    let err = find_folds(&[double_page(dir.path(), 9)], &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0);
}

#[test]
fn a_run_that_is_done_leaves_its_halves_until_it_is_let_go() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    let items = vec![Item { path: double_page(dir.path(), 0), split: Split::default() }];
    let done = split_all(&items, &work, &mut |_| {}, &never()).unwrap();
    let [first, second] = done.halves[0].clone().unwrap();
    assert!(first.file.exists() && second.file.exists());
    drop(done);
    assert!(!first.file.exists() && !second.file.exists());
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0);
}
