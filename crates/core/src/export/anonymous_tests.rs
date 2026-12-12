//! An anonymized document names no contributor in anything that is made of
//! it (record 0191).

use std::fs;
use std::io::Read;
use std::path::Path;

use super::measured::preview;
use super::there_tests::setup;
use super::*;
use crate::document::fixtures::text;
use crate::document::{About, Made, Placed, Role};
use crate::formats::Item;
use crate::library::figures::fixtures::photograph;

/// A contributor with everything that can be said of one.
fn person(role: Role, name: &str) -> Contributor {
    Contributor {
        role,
        name: name.into(),
        affiliation: Some(format!("The House of {name}")),
        email: Some(format!("{}@example.org", name.to_lowercase())),
        orcid: Some("0000-0002-1825-0097".into()),
    }
}

/// The names there are, of the document and of its chapter, and who the photograph says took it.
const NAMES: [&str; 5] = ["Zzauthor", "Zzeditor", "Zztranslator", "Zzchapter", "Someone"];

/// A document with a title block at its head and one of a chapter, the
/// names in its header and its footer, and a photograph that says who took it.
fn document(photo: &str) -> Request {
    let mut document = crate::document::fixtures::sample();
    document.contributors = vec![
        person(Role::Author, "Zzauthor"),
        person(Role::Editor, "Zzeditor"),
        person(Role::Translator, "Zztranslator"),
    ];
    document.sections[1].blocks.push(Block::Figure {
        id: String::new(),
        file: photo.into(),
        extension: "jpg".into(),
        name: "photo.jpg".into(),
        caption: vec![],
        alt: String::new(),
        width: 50,
        numbered: Some(false),
        align: None,
        wrap: None,
    });
    document.parts = vec![Part {
        kind: "title-page".into(),
        element: Some("title".into()),
        title: vec![text("Title block")],
        ..Part::default()
    }];
    let n = document.sections.len();
    let section = |level: u8| Section { level, depth: level, ..Section::default() };
    let about = About {
        title: vec![text("A chapter")],
        contributors: vec![person(Role::Author, "Zzchapter"), person(Role::Editor, "Zzeditor")],
        ..About::default()
    };
    document.sections.push(Section {
        heading: Some(vec![text("A chapter")]),
        element: Some("chapter".into()),
        ..section(1)
    });
    document.sections.push(Section {
        kind: Some("title-page".into()),
        element: Some("chapter-title".into()),
        made: Some(Made { of: (n, n + 2), about: Some(about) }),
        ..section(2)
    });
    document.order = Some(vec![Placed::Part(0), Placed::Sections(0, n + 2)]);
    let mut format = DocumentFormat { name: "Test".into(), ..Default::default() };
    format.header.shown = true;
    format.header.places.left = vec![Item::Author, Item::Editor];
    format.footer.shown = true;
    format.footer.places.left = vec![Item::Translator];
    Request::new(document, "chicago-author-date", format, "anonymous")
}

/// Everything a file holds, unpacked; and, of a PDF, what it says of itself.
fn all_of(path: &Path) -> String {
    let bytes = fs::read(path).unwrap();
    let mut all = String::from_utf8_lossy(&bytes).into_owned();
    if bytes.starts_with(b"PK") {
        let mut archive = zip::ZipArchive::new(std::io::Cursor::new(bytes)).unwrap();
        for i in 0..archive.len() {
            let mut inner = Vec::new();
            archive.by_index(i).unwrap().read_to_end(&mut inner).unwrap();
            all.push_str(&String::from_utf8_lossy(&inner));
        }
    } else if bytes.starts_with(b"%PDF") {
        let pdf = lopdf::Document::load_mem(&bytes).unwrap();
        for object in pdf.objects.values() {
            match object {
                lopdf::Object::Stream(stream) => {
                    let content = stream.decompressed_content().unwrap_or_else(|_| stream.content.clone());
                    all.push_str(&String::from_utf8_lossy(&content));
                }
                lopdf::Object::Dictionary(said) => {
                    for (_, value) in said.iter() {
                        if let Ok(words) = lopdf::decode_text_string(value) {
                            all.push_str(&words);
                        }
                    }
                }
                _ => {}
            }
        }
    }
    all
}

#[test]
fn an_anonymized_document_names_no_contributor_in_any_kind_of_file() {
    let Some(s) = setup() else { return };
    let store = s.work.join("library");
    let photo =
        crate::library::Library::open_at(&store).unwrap().add_image("photo.jpg", &photograph(1), None, None).unwrap().0;
    let ctx = Context { pictures: Some(&store), ..s.ctx() };
    let named = document(&photo.hash);
    let mut anonymous = named.clone();
    anonymous.document.anonymous = true;

    for target in [
        Target::Pdf,
        Target::Typst,
        Target::Docx,
        Target::Odt,
        Target::Latex,
        Target::Html,
        Target::Epub,
        Target::Markdown,
    ] {
        let made = |r: &Request, folder: &str| {
            let out = s.work.join(folder);
            fs::create_dir_all(&out).unwrap();
            let path = out.join(format!("made.{}", target.extension()));
            export(&ctx, r, target, &path, &ExportOptions::default()).unwrap();
            let mut all = all_of(&path);
            // The words of the pages are no letters in a PDF: they are read where the pages are set from.
            if target == Target::Pdf {
                let set = s.work.join(safe_key(&r.key)).join("export").join("document.typ");
                all.push_str(&fs::read_to_string(set).unwrap());
            }
            // The pictures put beside it, where they are.
            for beside in fs::read_dir(out.join("made-files")).into_iter().flatten() {
                all.push_str(&String::from_utf8_lossy(&fs::read(beside.unwrap().path()).unwrap()));
            }
            all
        };
        let all = made(&named, "named");
        for name in &NAMES[..4] {
            // Markdown has the title block at its head, and none of a chapter.
            let there = !(target == Target::Markdown && *name == "Zzchapter");
            assert_eq!(all.contains(name), there, "{target:?} and {name}, where it is not anonymized");
        }
        let all = made(&anonymous, "anonymous");
        for name in NAMES {
            assert!(!all.contains(name), "{target:?} names {name}: {all}");
        }
        for said in ["The House of", "@example.org", "0000-0002-1825-0097"] {
            assert!(!all.contains(said), "{target:?} says {said}");
        }
    }

    // The pages of the preview.
    let words = |r: &Request| {
        let pages = preview(&ctx, r).unwrap().pages;
        pages.iter().flat_map(|p| p.texts.iter().map(|t| t.text.clone())).collect::<Vec<_>>().join(" ")
    };
    let (with, without) = (words(&named), words(&anonymous));
    for name in &NAMES[..4] {
        assert!(with.contains(name) && !without.contains(name), "{name}: {without}");
    }
}

#[test]
fn what_is_for_readers_is_the_document_itself_unless_it_is_anonymized() {
    let mut r = document("none");
    assert!(matches!(r.for_readers(), Cow::Borrowed(_)), "nothing is copied of a document as it is");
    r.document.anonymous = true;
    let given = r.for_readers();
    assert!(given.document.contributors.is_empty());
    let about = given.document.sections.iter().find_map(|s| s.made.as_ref()?.about.as_ref()).unwrap();
    assert!(about.contributors.is_empty() && !about.title.is_empty());
    assert_eq!(r.document.contributors.len(), 3, "the document keeps its contributors");
}
