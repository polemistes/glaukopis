//! Many PDFs one after another: the order of the answers, a stop between two
//! keeping what was done, a file that fails not stopping the rest; and the
//! estimates of several real files made so.

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};

use image::RgbImage;
use image::codecs::jpeg::JpegEncoder;
use lopdf::{Document, Object, Stream, dictionary};

use super::*;
use crate::error::Error;
use crate::export::tools::STOPPED;
use crate::pdf::{holds, smaller, without};

#[test]
fn each_is_done_in_turn_and_told_as_it_comes() {
    let items = ["a", "b", "c"];
    let mut done = Vec::new();
    let mut told = Vec::new();
    let gone = one_after_another(
        &items,
        &AtomicBool::new(false),
        |i, item| {
            done.push(i);
            Ok::<_, String>(item.to_uppercase())
        },
        |i, answer| told.push((i, answer.clone())),
    );
    assert_eq!(done, vec![0, 1, 2]);
    assert_eq!(told, vec![(0, Ok("A".into())), (1, Ok("B".into())), (2, Ok("C".into()))]);
    assert!(!gone.stopped);
    assert_eq!(gone.each.len(), 3);
}

#[test]
fn a_file_that_fails_does_not_stop_the_rest() {
    let items = [1, 2, 3];
    let gone = one_after_another(
        &items,
        &AtomicBool::new(false),
        |_, n| if *n == 2 { Err("locked") } else { Ok(n * 10) },
        |_, _| {},
    );
    let answers: Vec<_> = gone.each.into_iter().map(|(_, a)| a).collect();
    assert_eq!(answers, vec![Ok(10), Err("locked"), Ok(30)]);
    assert!(!gone.stopped);
}

#[test]
fn a_stop_between_two_keeps_what_was_done() {
    let items = [1, 2, 3, 4];
    let stop = AtomicBool::new(false);
    let mut worked = 0;
    let gone = one_after_another(
        &items,
        &stop,
        |_, n| {
            worked += 1;
            if *n == 2 {
                // Stopped while the second was made, after it was finished.
                stop.store(true, Ordering::Relaxed);
            }
            Ok::<_, ()>(*n)
        },
        |_, _| {},
    );
    assert_eq!(worked, 2);
    assert!(gone.stopped);
    assert_eq!(gone.each.iter().map(|(i, _)| *i).collect::<Vec<_>>(), vec![0, 1]);
}

#[test]
fn a_file_stopped_in_its_work_is_neither_done_nor_failed() {
    let items = [1, 2, 3];
    let stop = AtomicBool::new(false);
    let mut told = 0;
    let gone = one_after_another(
        &items,
        &stop,
        |_, n| {
            if *n == 2 {
                stop.store(true, Ordering::Relaxed);
                return Err("stopped");
            }
            Ok(*n)
        },
        |_, _| told += 1,
    );
    assert!(gone.stopped);
    assert_eq!(told, 1);
    assert_eq!(gone.each.len(), 1);
    assert!(matches!(gone.each[0], (0, Ok(1))));
}

#[test]
fn nothing_is_done_where_it_was_stopped_before_it_began() {
    let gone = one_after_another(&[1, 2], &AtomicBool::new(true), |_, n| Ok::<_, ()>(*n), |_, _| {});
    assert!(gone.stopped && gone.each.is_empty());
}

// ---------------------------------------------------------------------------
// Real files
// ---------------------------------------------------------------------------

/// A number between 0 and 255 that looks random and is the same each time.
fn noise(x: u32, y: u32) -> u8 {
    let n = x.wrapping_mul(73_856_093) ^ y.wrapping_mul(19_349_663);
    (n.wrapping_mul(2_654_435_761) >> 24) as u8
}

/// A PDF of `pages` pages, each a textured JPEG of `side` dots over an
/// inch, so that at 150 dots to the inch it is made much smaller; with no
/// pages, one page with nothing on it to make smaller.
fn pdf(pages: u32, side: u32) -> Vec<u8> {
    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let mut kids: Vec<Object> = Vec::new();
    for page in 0..pages.max(1) {
        let mut resources = dictionary! {};
        let mut drawn = Vec::new();
        if pages > 0 {
            let picture = RgbImage::from_fn(side, side, |x, y| {
                image::Rgb([noise(x + page, y), (x * 200 / side) as u8, noise(y, x)])
            });
            let mut jpeg = Vec::new();
            JpegEncoder::new_with_quality(&mut jpeg, 95).encode_image(&picture).unwrap();
            let image = doc.add_object(Stream::new(
                dictionary! {
                    "Type" => "XObject",
                    "Subtype" => "Image",
                    "Width" => i64::from(side),
                    "Height" => i64::from(side),
                    "ColorSpace" => "DeviceRGB",
                    "BitsPerComponent" => 8,
                    "Filter" => "DCTDecode",
                },
                jpeg,
            ));
            resources.set("XObject", dictionary! { "Im0" => image });
            drawn = b"q 72 0 0 72 0 0 cm /Im0 Do Q".to_vec();
        }
        let content = doc.add_object(Stream::new(dictionary! {}, drawn));
        let id = doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => pages_id,
            "MediaBox" => vec![0.into(), 0.into(), 72.into(), 72.into()],
            "Resources" => resources,
            "Contents" => content,
        });
        kids.push(id.into());
    }
    let count = kids.len() as i64;
    doc.objects
        .insert(pages_id, Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => kids, "Count" => count }));
    let catalog = doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => pages_id });
    doc.trailer.set("Root", catalog);
    let mut out = Vec::new();
    doc.save_to(&mut out).unwrap();
    out
}

fn files(dir: &Path, made: &[(&str, Vec<u8>)]) -> Vec<PathBuf> {
    made.iter()
        .map(|(name, bytes)| {
            let path = dir.join(name);
            std::fs::write(&path, bytes).unwrap();
            path
        })
        .collect()
}

fn ask() -> smaller::Settings {
    smaller::Settings { dpi: Some(150), quality: 60, colour: smaller::Colour::AsItIs }
}

#[test]
fn the_estimates_of_several_come_in_order_and_one_that_fails_is_its_own_answer() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    std::fs::create_dir_all(&work).unwrap();
    let paths = files(
        dir.path(),
        &[("much.pdf", pdf(2, 600)), ("broken.pdf", b"not a PDF at all".to_vec()), ("nothing.pdf", pdf(0, 0))],
    );
    let mut told = Vec::new();
    let gone = one_after_another(
        &paths,
        &AtomicBool::new(false),
        |_, path| smaller::estimate(path, &ask(), &work, &AtomicBool::new(false)),
        |i, answer| told.push((i, answer.is_ok())),
    );
    assert_eq!(told, vec![(0, true), (1, false), (2, true)]);
    assert!(!gone.stopped);
    let much = gone.each[0].1.as_ref().unwrap();
    assert!(much.about < much.before / 2, "{much:?}");
    let nothing = gone.each[2].1.as_ref().unwrap();
    assert_eq!((nothing.about, nothing.images), (nothing.before, 0));
}

#[test]
fn a_stop_after_the_first_file_made_keeps_it_and_makes_no_more() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    std::fs::create_dir_all(&work).unwrap();
    let paths = files(dir.path(), &[("a.pdf", pdf(1, 500)), ("b.pdf", pdf(1, 520)), ("c.pdf", pdf(1, 540))]);
    let stop = AtomicBool::new(false);
    let mut kept = Vec::new();
    let gone = one_after_another(
        &paths,
        &stop,
        |_, path| smaller::make(path, &ask(), &work, &mut |_| {}, &stop),
        |_, answer: &Result<smaller::Smaller, Error>| {
            if let Ok(made) = answer {
                // What the interface keeps of it, before it is let go.
                kept.push(std::fs::read(made.file.as_ref().unwrap()).unwrap());
            }
            stop.store(true, Ordering::Relaxed);
        },
    );
    assert!(gone.stopped);
    assert_eq!(gone.each.len(), 1);
    assert_eq!(kept.len(), 1);
    assert!(Document::load_mem(&kept[0]).is_ok());
}

#[test]
fn a_file_stopped_in_its_child_is_left_out() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    std::fs::create_dir_all(&work).unwrap();
    let paths = files(dir.path(), &[("a.pdf", pdf(1, 400))]);
    let stop = AtomicBool::new(false);
    let gone = one_after_another(
        &paths,
        &stop,
        |_, path| {
            stop.store(true, Ordering::Relaxed);
            smaller::make(path, &ask(), &work, &mut |_| {}, &stop)
        },
        |_, _| panic!("a file stopped was told"),
    );
    assert!(gone.stopped && gone.each.is_empty());
    let err = smaller::make(&paths[0], &ask(), &work, &mut |_| {}, &stop).unwrap_err();
    assert_eq!(err.kind(), STOPPED);
}

#[test]
fn what_several_hold_is_read_one_after_another() {
    let dir = tempfile::tempdir().unwrap();
    let work = dir.path().join("work");
    std::fs::create_dir_all(&work).unwrap();
    let paths =
        files(dir.path(), &[("a.pdf", pdf(1, 100)), ("b.pdf", b"%PDF-1.4 broken".to_vec()), ("c.pdf", pdf(2, 100))]);
    let gone = one_after_another(
        &paths,
        &AtomicBool::new(false),
        |_, p| without::holds(p, &work, &AtomicBool::new(false)),
        |_, _| {},
    );
    let pages: Vec<Option<usize>> = gone
        .each
        .iter()
        .map(|(_, a): &(usize, Result<holds::Holds, Error>)| a.as_ref().ok().map(|h| h.pages))
        .collect();
    assert_eq!(pages, vec![Some(1), None, Some(2)]);
}
