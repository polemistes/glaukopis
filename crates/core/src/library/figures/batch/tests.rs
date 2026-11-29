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
        .map(|n| {
            let split = Split { at: 0.46 + n as f64 / 1000.0, ..Split::default() };
            Item::splitting(double_page(dir.path(), n), Edit::default(), split)
        })
        .collect();
    // A reading from right to left, with a strip cut away, for one of them.
    items[3].split = Some(Split { at: 0.5, left_first: false, cut: 0.02 });
    // What cannot be read, and what is too narrow, are left whole.
    let broken = dir.path().join("broken.png");
    std::fs::write(&broken, b"nothing").unwrap();
    items.push(Item::splitting(broken, Edit::default(), Split::default()));
    let mut told = Vec::new();
    let made = edit_here(&items, &place, &mut |p| told.push(p.done), &never()).unwrap();
    assert_eq!(told, (1..=21).collect::<Vec<_>>());
    assert_eq!(made.len(), 21);
    assert!(made[20].is_none());
    for (n, halves) in made[..20].iter().enumerate() {
        let [first, second] = &halves.as_ref().unwrap()[..] else { panic!("two halves") };
        let width = |h: &Made| image::image_dimensions(&h.file).unwrap();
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
    let left_first = Item::splitting(path.clone(), Edit::default(), Split { at: 0.4, ..Split::default() });
    let right_first = Item::splitting(path, Edit::default(), Split { at: 0.4, left_first: false, cut: 0.0 });
    let made = edit_here(&[left_first, right_first], &place, &mut |_| {}, &never()).unwrap();
    let [a, b] = &made[0].as_ref().unwrap()[..] else { panic!("two halves") };
    let [c, d] = &made[1].as_ref().unwrap()[..] else { panic!("two halves") };
    assert_eq!((a.width, b.width), (240, 360));
    assert_eq!((c.width, d.width), (360, 240));
    assert_eq!(std::fs::read(&a.file).unwrap(), std::fs::read(&d.file).unwrap());
}

#[test]
fn a_stopped_run_ends_in_an_error_and_keeps_nothing() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    let items: Vec<Item> =
        (0..6).map(|n| Item::splitting(double_page(dir.path(), n), Edit::default(), Split::default())).collect();
    // Stopped before it begins.
    let err = edit_all(&items, &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    // Stopped half way: what was written is in the folder of the run, which goes with it.
    let stop = AtomicBool::new(false);
    let err = edit_all(&items, &work, &mut |p| stop.store(p.done == 3, Ordering::Relaxed), &stop).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0, "nothing is left of it");
    let err = find_folds(&[double_page(dir.path(), 9)], &work, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0);
}

#[test]
fn a_run_that_is_done_leaves_what_it_made_until_it_is_let_go() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    let items = vec![Item::splitting(double_page(dir.path(), 0), Edit::default(), Split::default())];
    let done = edit_all(&items, &work, &mut |_| {}, &never()).unwrap();
    let [first, second] = <[Made; 2]>::try_from(done.made[0].clone().unwrap()).unwrap();
    assert!(first.file.exists() && second.file.exists());
    drop(done);
    assert!(!first.file.exists() && !second.file.exists());
    assert_eq!(std::fs::read_dir(&work).unwrap().count(), 0);
}

/// A double page of two columns of lines, lying `degrees` clockwise, as a PNG file in `dir`.
fn crooked_double_page(dir: &Path, name: &str, degrees: f64) -> PathBuf {
    use crate::library::figures::skew::tests::Lines;
    let page = Lines::new(&[(0.06, 0.45), (0.55, 0.94)]).size(600, 400).pitch(12.0, 6.0);
    let path = dir.join(name);
    DynamicImage::ImageLuma8(page.drawn_turned(degrees)).save_with_format(&path, ImageFormat::Png).unwrap();
    path
}

#[test]
fn the_angle_of_each_image_is_found_with_its_fold_which_is_looked_for_in_the_image_straightened_by_it() {
    let dir = tempfile::tempdir().unwrap();
    let paths = vec![
        crooked_double_page(dir.path(), "crooked.png", 2.0),
        crooked_double_page(dir.path(), "straight.png", 0.0),
        single_page(dir.path()),
        dir.path().join("gone.png"),
    ];
    let found = find_folds_here(&paths, &mut |_| {}, &never()).unwrap();
    let crooked = found[0].unwrap();
    assert!((crooked.angle + 20).abs() <= 2, "lies two degrees clockwise: {crooked:?}");
    assert!(crooked.fold.sure && (crooked.fold.at - 0.5).abs() < 0.03, "the gutter between the columns: {crooked:?}");
    assert_eq!((crooked.width, crooked.height), (600, 400), "the size is the image's, which turning keeps");
    assert!(found[1].unwrap().angle.abs() <= 2, "a page that lies straight is found straight");
    // A page of text across it, higher than wide, stands straight too, and a missing file is none.
    assert!(found[2].unwrap().angle.abs() <= 2);
    assert!(found[3].is_none());
}

#[test]
fn an_image_with_no_lines_of_text_is_given_no_angle() {
    let dir = tempfile::tempdir().unwrap();
    let blank = dir.path().join("blank.png");
    let paper = DynamicImage::ImageLuma8(image::GrayImage::from_pixel(600, 400, image::Luma([236])));
    paper.save_with_format(&blank, ImageFormat::Png).unwrap();
    let found = find_folds_here(&[blank], &mut |_| {}, &never()).unwrap();
    assert_eq!(found[0].unwrap().angle, 0);
}

#[test]
fn images_are_edited_in_order_and_what_cannot_be_or_changes_nothing_is_left_none() {
    let dir = tempfile::tempdir().unwrap();
    let place = dir.path().join("made");
    std::fs::create_dir(&place).unwrap();
    let drawing = dir.path().join("drawing.svg");
    std::fs::write(&drawing, crate::library::figures::fixtures::SVG).unwrap();
    let turn = Edit { turns: 1, ..Edit::default() };
    let items = vec![
        Item::editing(double_page(dir.path(), 0), turn.clone()),
        Item::editing(drawing, turn.clone()),
        Item::editing(double_page(dir.path(), 1), Edit::default()),
        Item::editing(dir.path().join("gone.png"), turn.clone()),
        Item::editing(
            single_page(dir.path()),
            Edit {
                crop: Some(crate::library::figures::Crop { x: 0.0, y: 0.0, width: 0.5, height: 0.5 }),
                ..Edit::default()
            },
        ),
        Item::editing(double_page(dir.path(), 2), Edit { angle: -30, ..Edit::default() }),
    ];
    let mut told = Vec::new();
    let made = edit_here(&items, &place, &mut |p| told.push(p.done), &never()).unwrap();
    assert_eq!(told, (1..=6).collect::<Vec<_>>());
    let size = |n: usize| {
        let [one] = &made[n].as_ref().unwrap()[..] else { panic!("one image") };
        assert!(one.file.starts_with(&place) && one.file.exists());
        assert_eq!(image::image_dimensions(&one.file).unwrap(), (one.width, one.height));
        (one.width, one.height)
    };
    assert_eq!(size(0), (400, 600), "turned a quarter");
    assert!(made[1].is_none() && made[2].is_none() && made[3].is_none(), "a drawing, no change, no file");
    assert_eq!(size(4), (200, 300), "cropped in the image's own frame");
    assert_eq!(size(5), (600, 400), "straightened, and as large as it was");
}

#[test]
fn an_image_is_straightened_and_then_split_in_the_frame_the_turn_keeps() {
    let dir = tempfile::tempdir().unwrap();
    let place = dir.path().join("made");
    std::fs::create_dir(&place).unwrap();
    let path = crooked_double_page(dir.path(), "crooked.png", 2.0);
    let straightened = Edit { angle: -20, ..Edit::default() };
    let items = vec![Item::splitting(path, straightened, Split { at: 0.5, ..Split::default() })];
    let made = edit_here(&items, &place, &mut |_| {}, &never()).unwrap();
    let [first, second] = &made[0].as_ref().unwrap()[..] else { panic!("two halves") };
    assert_eq!((first.width, second.width, first.height), (300, 300, 400));
}
