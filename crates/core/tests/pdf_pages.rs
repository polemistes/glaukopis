//! The pages of a PDF are made pictures in a process of its own
//! (`src/pdf/pages.rs`): the parent's own function is called, as the
//! application calls it, with the child set. What a file does to the
//! libraries that read it is the child's to bear, and a damaged file ends in
//! an error and never in this process.

use std::path::PathBuf;
use std::sync::Once;
use std::sync::atomic::AtomicBool;

use glaukopis_core::pdf::pages::{self, Settings};
use image::codecs::jpeg::JpegEncoder;
use image::{Rgb, RgbImage};
use lopdf::{Document, Object, Stream, dictionary};

/// The child, set once for every test of this file.
fn with_child() {
    static SET: Once = Once::new();
    SET.call_once(|| glaukopis_core::isolated::set_program(PathBuf::from(env!("CARGO_BIN_EXE_glaukopis-isolated"))));
}

/// A PDF of `pages` pages, each a JPEG of 120 by 160 dots on a page of an inch and a half by two.
fn scan(pages: usize) -> (Vec<u8>, Vec<Vec<u8>>) {
    let mut doc = Document::with_version("1.5");
    let tree = doc.new_object_id();
    let mut kids = Vec::new();
    let mut jpegs = Vec::new();
    for n in 0..pages {
        let picture = RgbImage::from_fn(120, 160, |x, y| {
            let grain = ((x * 31 + y * 17 + n as u32 * 7) % 29) as u8;
            Rgb([(x as u8).saturating_mul(2).saturating_add(grain), (y as u8).saturating_add(grain), 90 + grain])
        });
        let mut jpeg = Vec::new();
        JpegEncoder::new_with_quality(&mut jpeg, 90).encode_image(&picture).unwrap();
        jpegs.push(jpeg.clone());
        let image = doc.add_object(Stream::new(
            dictionary! {
                "Type" => "XObject", "Subtype" => "Image", "Width" => 120, "Height" => 160,
                "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode",
            },
            jpeg,
        ));
        let content = doc.add_object(Stream::new(dictionary! {}, b"q 108 0 0 144 0 0 cm /Im0 Do Q".to_vec()));
        let page = doc.add_object(dictionary! {
            "Type" => "Page", "Parent" => tree,
            "MediaBox" => vec![0.into(), 0.into(), 108.into(), 144.into()],
            "Resources" => dictionary! { "XObject" => dictionary! { "Im0" => image } },
            "Contents" => content,
        });
        kids.push(Object::from(page));
    }
    doc.objects
        .insert(tree, Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => kids, "Count" => pages as i64 }));
    let catalog = doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => tree });
    doc.trailer.set("Root", catalog);
    let mut out = Vec::new();
    doc.save_to(&mut out).unwrap();
    (out, jpegs)
}

#[test]
fn the_pages_are_made_in_the_child_which_tells_how_far_it_has_come() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let pdf = dir.path().join("A scan.pdf");
    let (bytes, jpegs) = scan(3);
    std::fs::write(&pdf, bytes).unwrap();

    let mut told = Vec::new();
    let work = dir.path().join("work");
    let settings = Settings { dpi: 100, first: Some(1), last: Some(3) };
    let made =
        pages::make(&pdf, &settings, None, &work, &mut |p| told.push((p.done, p.total)), &AtomicBool::new(false))
            .unwrap();
    assert_eq!(told, vec![(1, 3), (2, 3), (3, 3)]);
    assert_eq!(made.made.pages.len(), 3);
    assert!(made.made.left_out.is_empty());
    for (page, jpeg) in made.made.pages.iter().zip(&jpegs) {
        assert!(page.own);
        assert_eq!(&std::fs::read(&page.file).unwrap(), jpeg);
    }
    assert_eq!(made.made.pages[2].name, "A scan 3.jpg");
    // Gone when the result is let go.
    let first = made.made.pages[0].file.clone();
    drop(made);
    assert!(!first.exists());
}

#[test]
fn a_damaged_file_ends_the_work_with_an_error_and_not_the_application() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let pdf = dir.path().join("damaged.pdf");
    let good = scan(1).0;
    std::fs::write(&pdf, &good[..good.len() / 3]).unwrap();
    let err =
        pages::make(&pdf, &Settings::default(), None, dir.path(), &mut |_| {}, &AtomicBool::new(false)).unwrap_err();
    assert!(!err.to_string().is_empty());
}

#[test]
fn a_stop_ends_the_child() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let pdf = dir.path().join("scan.pdf");
    std::fs::write(&pdf, scan(1).0).unwrap();
    let err =
        pages::make(&pdf, &Settings::default(), None, dir.path(), &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
}
