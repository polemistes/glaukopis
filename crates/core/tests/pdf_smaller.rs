//! A PDF is made smaller in a process of its own (`src/pdf/smaller.rs`): the
//! parent's own functions are called, as the application calls them, with the
//! child set. What a file does to the libraries that read it is the child's to
//! bear, and a damaged file ends in an error and never in this process.

use std::path::PathBuf;
use std::sync::Once;
use std::sync::atomic::AtomicBool;

use glaukopis_core::pdf::smaller::{self, Colour, Settings};
use image::codecs::jpeg::JpegEncoder;
use image::{Rgb, RgbImage};
use lopdf::{Document, Object, Stream, dictionary};

/// The child, set once for every test of this file.
fn with_child() {
    static SET: Once = Once::new();
    SET.call_once(|| glaukopis_core::isolated::set_program(PathBuf::from(env!("CARGO_BIN_EXE_glaukopis-isolated"))));
}

/// A PDF of `pages` pages, each a JPEG of 600 by 800 dots on a page of an inch by an inch and a third.
fn scan(pages: usize) -> Vec<u8> {
    let mut doc = Document::with_version("1.5");
    let tree = doc.new_object_id();
    let mut kids = Vec::new();
    for n in 0..pages {
        let picture = RgbImage::from_fn(600, 800, |x, y| {
            let grain = ((x * 31 + y * 17 + n as u32 * 7) % 29) as u8;
            Rgb([(x / 3) as u8 + grain, (y / 4) as u8 + grain, 90 + grain])
        });
        let mut jpeg = Vec::new();
        JpegEncoder::new_with_quality(&mut jpeg, 92).encode_image(&picture).unwrap();
        let image = doc.add_object(Stream::new(
            dictionary! {
                "Type" => "XObject", "Subtype" => "Image", "Width" => 600, "Height" => 800,
                "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "DCTDecode",
            },
            jpeg,
        ));
        let content = doc.add_object(Stream::new(dictionary! {}, b"q 72 0 0 96 0 0 cm /Im0 Do Q".to_vec()));
        let page = doc.add_object(dictionary! {
            "Type" => "Page", "Parent" => tree,
            "MediaBox" => vec![0.into(), 0.into(), 72.into(), 96.into()],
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
    out
}

#[test]
fn a_pdf_is_made_smaller_in_the_child_which_tells_how_far_it_has_come() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let pdf = dir.path().join("scan.pdf");
    std::fs::write(&pdf, scan(3)).unwrap();
    let out = dir.path().join("smaller.pdf");
    let settings = Settings { dpi: Some(150), quality: 60, colour: Colour::AsItIs };

    let about = smaller::estimate(&pdf, &settings, dir.path(), &AtomicBool::new(false)).unwrap();
    assert_eq!(about.images, 3);
    assert!(about.about < about.before / 2, "{about:?}");

    let mut told = Vec::new();
    let made = smaller::make(
        &pdf,
        &settings,
        dir.path(),
        &out,
        &mut |p| told.push((p.done, p.total)),
        &AtomicBool::new(false),
    )
    .unwrap();
    assert_eq!((made.images, made.changed, made.written), (3, 3, true));
    assert_eq!(told, vec![(1, 3), (2, 3), (3, 3)]);
    assert_eq!(made.after, std::fs::metadata(&out).unwrap().len());
    assert!(made.after < made.before / 2);
    assert_eq!(Document::load(&out).unwrap().get_pages().len(), 3);
}

#[test]
fn a_damaged_file_ends_the_work_with_an_error_and_not_the_application() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let pdf = dir.path().join("damaged.pdf");
    let good = scan(1);
    std::fs::write(&pdf, &good[..good.len() / 3]).unwrap();
    let out = dir.path().join("smaller.pdf");
    let settings = Settings::default();

    assert!(smaller::estimate(&pdf, &settings, dir.path(), &AtomicBool::new(false)).is_err());
    let err = smaller::make(&pdf, &settings, dir.path(), &out, &mut |_| {}, &AtomicBool::new(false)).unwrap_err();
    assert!(!err.to_string().is_empty());
    assert!(!out.exists());
}

#[test]
fn a_stop_ends_the_child() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let pdf = dir.path().join("scan.pdf");
    std::fs::write(&pdf, scan(1)).unwrap();
    let out = dir.path().join("smaller.pdf");
    let err =
        smaller::make(&pdf, &Settings::default(), dir.path(), &out, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
    assert!(!out.exists());
}
