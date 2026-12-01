//! What a PDF holds is read, and its copy made, in a process of its own
//! (`src/pdf/without.rs`): the parent's own functions are called, as the
//! application calls them, with the child set. A damaged file ends in an
//! error and never in this process.

use std::path::PathBuf;
use std::sync::Once;
use std::sync::atomic::AtomicBool;

use glaukopis_core::pdf::holds::{Chosen, Kind};
use glaukopis_core::pdf::without;
use lopdf::{Document, Object, Stream, dictionary};

/// The child, set once for every test of this file.
fn with_child() {
    static SET: Once = Once::new();
    SET.call_once(|| glaukopis_core::isolated::set_program(PathBuf::from(env!("CARGO_BIN_EXE_glaukopis-isolated"))));
}

/// A PDF of `pages` pages of a few words, each with a thumbnail and a link, the first with a script on opening.
fn pdf(pages: usize) -> Vec<u8> {
    let mut doc = Document::with_version("1.7");
    let tree = doc.new_object_id();
    let font = doc.add_object(dictionary! { "Type" => "Font", "Subtype" => "Type1", "BaseFont" => "Helvetica" });
    let mut kids = Vec::new();
    for n in 0..pages {
        let content = doc.add_object(Stream::new(
            dictionary! {},
            format!("BT /F1 12 Tf 20 60 Td (Page {n}) Tj ET").into_bytes(),
        ));
        let thumb = doc.add_object(Stream::new(
            dictionary! { "Width" => 2, "Height" => 2, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8 },
            vec![128; 4],
        ));
        let link = doc.add_object(dictionary! {
            "Type" => "Annot", "Subtype" => "Link", "Rect" => vec![0.into(), 0.into(), 10.into(), 10.into()],
        });
        let page = doc.add_object(dictionary! {
            "Type" => "Page", "Parent" => tree,
            "MediaBox" => vec![0.into(), 0.into(), 200.into(), 100.into()],
            "Resources" => dictionary! { "Font" => dictionary! { "F1" => font } },
            "Contents" => content, "Thumb" => thumb, "Annots" => vec![link.into()],
        });
        kids.push(Object::from(page));
    }
    doc.objects
        .insert(tree, Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => kids, "Count" => pages as i64 }));
    let catalog = doc.add_object(dictionary! {
        "Type" => "Catalog", "Pages" => tree,
        "OpenAction" => dictionary! { "S" => "JavaScript", "JS" => Object::string_literal("app.alert(1)") },
    });
    doc.trailer.set("Root", catalog);
    let mut out = Vec::new();
    doc.save_to(&mut out).unwrap();
    out
}

#[test]
fn what_a_pdf_holds_is_read_and_its_copy_made_in_the_child_which_tells_how_far_it_has_come() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("file.pdf");
    std::fs::write(&path, pdf(3)).unwrap();

    let holds = without::holds(&path, dir.path(), &AtomicBool::new(false)).unwrap();
    assert_eq!(holds.pages, 3);
    let kinds: Vec<(Kind, usize)> = holds.kinds.iter().map(|h| (h.kind, h.count)).collect();
    assert_eq!(kinds, vec![(Kind::Links, 3), (Kind::Scripts, 1), (Kind::Thumbnails, 3)]);

    let chosen = Chosen { kinds: vec![Kind::Scripts, Kind::Thumbnails], pictures: Vec::new() };
    let mut told = Vec::new();
    let work = dir.path().join("work");
    let copied =
        without::copy(&path, &chosen, &work, &mut |p| told.push((p.done, p.total)), &AtomicBool::new(false)).unwrap();
    assert_eq!(told, vec![(1, 3), (2, 3), (3, 3)]);
    assert_eq!(copied.made.after, std::fs::metadata(&copied.file).unwrap().len());
    let again = without::holds(&copied.file, dir.path(), &AtomicBool::new(false)).unwrap();
    let kinds: Vec<(Kind, usize)> = again.kinds.iter().map(|h| (h.kind, h.count)).collect();
    assert_eq!(kinds, vec![(Kind::Links, 3)]);
    // Gone when the result is let go.
    let file = copied.file.clone();
    drop(copied);
    assert!(!file.exists());
}

#[test]
fn a_damaged_file_ends_the_work_with_an_error_and_not_the_application() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("damaged.pdf");
    let good = pdf(2);
    std::fs::write(&path, &good[..good.len() / 3]).unwrap();
    assert!(without::holds(&path, dir.path(), &AtomicBool::new(false)).is_err());
    let err = without::copy(&path, &Chosen::default(), dir.path(), &mut |_| {}, &AtomicBool::new(false)).unwrap_err();
    assert!(!err.to_string().is_empty());
}

#[test]
fn a_stop_ends_the_child() {
    with_child();
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("file.pdf");
    std::fs::write(&path, pdf(1)).unwrap();
    let err = without::copy(&path, &Chosen::default(), dir.path(), &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
}
