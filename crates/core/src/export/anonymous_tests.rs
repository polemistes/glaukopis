//! An anonymized document names no contributor in anything that is made of
//! it.

use std::fs;
use std::io::Read;
use std::path::Path;

use super::tests::setup;
use super::*;
use crate::document::fixtures::{boxed, text};
use crate::document::{About, Made, Placed, Role};
use crate::files::figures::fixtures::photograph;
use glaukopis_pages::laid_over;

/// A contributor with everything that can be said of one.
fn person(role: Role, name: &str) -> Contributor {
    Contributor {
        role,
        called: (role == Role::Other).then(|| format!("{name} by")),
        name: name.into(),
        affiliation: Some(format!("The House of {name}")),
        email: Some(format!("{}@example.org", name.to_lowercase())),
        orcid: Some("0000-0002-1825-0097".into()),
    }
}

/// The names there are, of the document and of its chapter, and who the photograph says took it.
const NAMES: [&str; 7] =
    ["Zzauthor", "Zzeditor", "Zztranslator", "Zzillustrator", "Zzforeword", "Zzchapter", "Someone"];

/// A document with a title block at its head and one of a chapter, the
/// names in its header and its footer, and a photograph that says who took it.
fn document(photo: &str) -> Request {
    let mut document = crate::document::fixtures::sample();
    document.contributors = vec![
        person(Role::Author, "Zzauthor"),
        person(Role::Editor, "Zzeditor"),
        person(Role::Translator, "Zztranslator"),
        person(Role::Illustrator, "Zzillustrator"),
        person(Role::Other, "Zzforeword"),
    ];
    document.sections[1].blocks.push(Block::Figure {
        id: String::new(),
        file: photo.into(),
        extension: "jpg".into(),
        name: "photo.jpg".into(),
        alt: String::new(),
        width: 50,
        align: None,
        wrap: None,
    });
    document.parts = vec![Part {
        as_: "title-page".into(),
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
        as_: Some("title-page".into()),
        element: Some("chapter-title".into()),
        made: Some(Made { of: (n, n + 2), about: Some(about) }),
        ..section(2)
    });
    document.order = Some(vec![Placed::Part(0), Placed::Sections(0, n + 2)]);
    document.boxed.push(boxed("author", "{author}"));
    let over = |top: i32| json!({"carries": {"element": "author"}, "same": true, "top": top});
    let design = laid_over(
        &Design::plain_said(),
        &json!({"pages": {"text": {"boxes": {"head": over(-40), "foot": over(700)}}}}),
    );
    let format = Some(design);
    Request::new(document, "chicago-author-date", format, "anonymous")
}

/// Everything a file holds, unpacked.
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

    for target in [Target::Docx, Target::Odt, Target::Latex, Target::Html, Target::Epub, Target::Markdown] {
        let made = |r: &Request, folder: &str| {
            let out = s.work.join(folder);
            fs::create_dir_all(&out).unwrap();
            let path = out.join(format!("made.{}", target.extension()));
            export(&ctx, r, target, &path, &ExportOptions::default()).unwrap();
            let mut all = all_of(&path);
            // The pictures put beside it, where they are.
            for beside in fs::read_dir(out.join("made-files")).into_iter().flatten() {
                all.push_str(&String::from_utf8_lossy(&fs::read(beside.unwrap().path()).unwrap()));
            }
            all
        };
        let all = made(&named, "named");
        // No file holds where it was made, which has the name of who uses the computer in it: Pandoc writes into a
        // file of Word or Writer whatever it was told that it does not know, the place of the reference style too.
        let place = s.work.display().to_string();
        // The classes of a list of works are no file of a style.
        let all = all.replace(".csl-", ".");
        for said in [place.as_str(), ".csl"] {
            let found = all.find(said).map(|at| all.get(at.saturating_sub(200)..at + 200).unwrap_or(said).to_owned());
            assert_eq!(found, None, "{target:?} says where it was made");
        }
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
    assert_eq!(r.document.contributors.len(), 5, "the document keeps its contributors");
}
