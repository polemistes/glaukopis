//! The pages of a document are made and kept by a child (`src/pages/served.rs`):
//! it makes them of what is written in a work folder, has them follow what is
//! changed, and draws those asked of it. In a test binary of its own, since the
//! program for children is set once for the whole process, and the pages that
//! are kept are the process's own.

use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::sync::{Mutex, MutexGuard, Once, PoisonError};
use std::time::Duration;

use glaukopis_core::document::{Block, CiteItem, CiteMode, Document, Inline, Section};
use glaukopis_core::pages::served::{self, Wanted};
use glaukopis_core::pages::told::{PagesMade, Trouble};
use serde_json::json;

/// The pages that are kept are the process's own: the tests take turns.
fn one_at_a_time() -> MutexGuard<'static, ()> {
    static TURN: Mutex<()> = Mutex::new(());
    static SET: Once = Once::new();
    let turn = TURN.lock().unwrap_or_else(PoisonError::into_inner);
    SET.call_once(|| glaukopis_core::isolated::set_program(PathBuf::from(env!("CARGO_BIN_EXE_glaukopis-isolated"))));
    served::end_all();
    turn
}

fn text(words: &str) -> Inline {
    Inline::Text { text: words.into(), marks: Default::default() }
}

/// So many paragraphs, each some lines long.
fn written(paragraphs: usize) -> Document {
    let blocks = (0..paragraphs).map(|n| {
        let words = format!("This is paragraph {n}, and it says no more than that. ").repeat(6 + n % 5);
        Block::paragraph(vec![text(words.trim())])
    });
    let section =
        Section { level: 1, heading: Some(vec![text("One")]), blocks: blocks.collect(), ..Default::default() };
    Document { language: Some("en".into()), sections: vec![section], ..Default::default() }
}

fn resources() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources")
}

fn wanted(document: Document) -> Wanted {
    Wanted {
        document,
        design: None,
        changes: json!({"pages/text/width": 300, "pages/text/height": 400}).as_object().cloned().unwrap(),
        tools: Default::default(),
        resources: resources(),
        style: resources().join("csl/styles/chicago-author-date.csl"),
        pictures: None,
    }
}

const NEVER: AtomicBool = AtomicBool::new(false);

fn make(work: &Path, wanted: &Wanted) -> glaukopis_core::Result<PagesMade> {
    served::make(&served::begin(work, "side 1")?, wanted, &NEVER)
}

fn stamps(made: &PagesMade) -> Vec<u64> {
    made.pages.iter().map(|page| page.stamp).collect()
}

/// Puts words at the beginning of a paragraph.
fn write_in(document: &mut Document, paragraph: usize, words: &str) {
    let Block::Paragraph { content, .. } = &mut document.sections[0].blocks[paragraph] else { unreachable!() };
    content.insert(0, text(words));
}

#[test]
fn pages_are_made_and_drawn_and_follow_what_is_written() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let work = work.path();
    assert_eq!(served::drawn(work, "side 1", &[1]).unwrap_err().kind(), "not-found");

    let mut wanted = wanted(written(60));
    let first = make(work, &wanted).unwrap();
    assert!(first.pages.len() > 8, "{} pages", first.pages.len());
    assert!(!first.single && first.trouble.is_empty(), "{:?}", first.trouble);
    let sizes = [first.pages[0].width, first.pages[0].height];
    assert_eq!((sizes, first.pages[1].label.as_str()), ([300.0, 400.0], "2"));
    let child = served::serving(work, "side 1").expect("a child keeps them");

    let drawn = served::drawn(work, "side 1", &[2, 900, 0, 1]).unwrap();
    assert_eq!(drawn.iter().map(|page| page.number).collect::<Vec<_>>(), [2, 1], "those that there are");
    assert!(drawn[0].svg.starts_with("<svg") && drawn[0].stamp == first.pages[1].stamp);

    // Some words in a paragraph in the middle: the pages before it are as they were.
    write_in(&mut wanted.document, 30, "Some words more. ");
    let then = make(work, &wanted).unwrap();
    let same = stamps(&first).iter().zip(stamps(&then)).take_while(|(a, b)| *a == b).count();
    assert!(same > 2 && same < then.pages.len(), "{same} of {}", then.pages.len());
    assert_eq!(served::serving(work, "side 1"), Some(child));

    // A child that was ended is begun again with nothing said, and tells the same.
    served::let_go_idle(Duration::ZERO);
    assert_eq!(served::serving(work, "side 1"), None);
    let last = then.pages.len();
    let drawn = served::drawn(work, "side 1", &[1, last]).unwrap();
    assert_eq!([drawn[0].stamp, drawn[1].stamp], [then.pages[0].stamp, then.pages[last - 1].stamp]);
    assert_ne!(served::serving(work, "side 1"), Some(child));

    // Done with: nothing is left of the text.
    served::stop(work, "side 1");
    assert_eq!(served::serving(work, "side 1"), None);
    assert_eq!(std::fs::read_dir(work.join("pages")).unwrap().count(), 0);
    assert_eq!(served::drawn(work, "side 1", &[1]).unwrap_err().kind(), "not-found");
}

#[test]
fn a_document_that_looks_otherwise_has_other_pages() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let mut wanted = wanted(written(20));
    let first = make(work.path(), &wanted).unwrap();
    wanted.changes.insert("styles/text/size".into(), 14.into());
    wanted.changes.insert("pages/text/boxes/number".into(), serde_json::Value::Null);
    wanted.changes.insert("lines/every".into(), "often".into());
    let then = make(work.path(), &wanted).unwrap();
    assert!(then.pages.len() > first.pages.len());
    assert!(then.pages.iter().all(|page| page.label.is_empty()), "they have no number now");
    let [Trouble::Said { words }] = &then.trouble[..] else { panic!("{:?}", then.trouble) };
    assert!(words.contains("lines/every"), "{words}");
    // A design that is none: it looks plain, with what is changed.
    wanted.design = Some(json!({"styles": 7}));
    wanted.changes.remove("lines/every");
    let plain = make(work.path(), &wanted).unwrap();
    assert_eq!((stamps(&plain), plain.trouble.len()), (stamps(&then), 1));
}

#[test]
fn the_pages_that_were_there_stay_where_new_ones_cannot_be_made() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let mut wanted = wanted(written(20));
    let first = make(work.path(), &wanted).unwrap();
    // One that was sent again before it was its turn is not made.
    let stopped = served::make(&served::begin(work.path(), "side 1").unwrap(), &wanted, &AtomicBool::new(true));
    assert_eq!(stopped.unwrap_err().kind(), "stopped");
    // A citation, and no program to ask of it.
    let item = CiteItem { id: "r1".into(), ..Default::default() };
    let cited = Inline::Citation { items: vec![item], mode: CiteMode::Normal };
    wanted.document.sections[0].blocks.push(Block::paragraph(vec![cited]));
    wanted.document.references.push(glaukopis_core::document::CarriedReference {
        id: "r1".into(),
        key: "nagy1979".into(),
        entry_type: "book".into(),
        ..Default::default()
    });
    assert_eq!(make(work.path(), &wanted).unwrap_err().kind(), "missing-program");
    assert_eq!(served::drawn(work.path(), "side 1", &[1]).unwrap()[0].stamp, first.pages[0].stamp);
    // A work that nothing is known of needs none.
    wanted.document.references.clear();
    let then = make(work.path(), &wanted).unwrap();
    assert_eq!(then.trouble, [Trouble::Work { id: "r1".into() }]);
}
