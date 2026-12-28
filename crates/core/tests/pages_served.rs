//! The pages of a document are made and kept by a child (`src/pages/served.rs`):
//! it makes them of what is written in a work folder, has them follow what is
//! changed, and draws those asked of it. In a test binary of its own, since the
//! program for children is set once for the whole process, and the pages that
//! are kept are the process's own.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use std::sync::{Mutex, MutexGuard, Once, PoisonError};
use std::time::{Duration, Instant};

use glaukopis_core::document::bibliography;
use glaukopis_core::document::{Block, CiteItem, CiteMode, Contributor, Document, Inline, Part, Placed, Section};
use glaukopis_core::export::form::NearerSaid;
use glaukopis_core::pages::{
    self, Asked, AskedOf, FontUsed, Made, PagesMade, Place, Spot, Step, Took, Trouble, Wanted, Whose,
};
use serde_json::json;

/// The pages that are kept are the process's own: the tests take turns.
fn one_at_a_time() -> MutexGuard<'static, ()> {
    static TURN: Mutex<()> = Mutex::new(());
    static SET: Once = Once::new();
    let turn = TURN.lock().unwrap_or_else(PoisonError::into_inner);
    SET.call_once(|| glaukopis_core::isolated::set_program(PathBuf::from(env!("CARGO_BIN_EXE_glaukopis-isolated"))));
    pages::end_all();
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

/// The resources of the repository, which the program is told of as the application tells it of its own: outside a
/// build for testing the library, as in a package's, it knows them only so, and a child of it finds no font of Glaukopis.
fn resources() -> PathBuf {
    let at = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    glaukopis_core::pages::settle_fonts(&at, Vec::new());
    at
}

fn wanted(document: Document) -> Wanted {
    Wanted {
        document,
        design: None,
        changes: vec![json!({"pages/text/width": 300, "pages/text/height": 400}).as_object().cloned().unwrap()],
        nearer: NearerSaid::default(),
        tools: Default::default(),
        resources: resources(),
        style: resources().join("csl/styles/chicago-author-date.csl"),
        pictures: None,
    }
}

static NEVER: AtomicBool = AtomicBool::new(false);

fn make(work: &Path, wanted: &Wanted) -> glaukopis_core::Result<PagesMade> {
    Ok(pages::make(&pages::begin(work, "side 1", &[])?, wanted, &NEVER)?.0)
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
    assert_eq!(pages::drawn(work, "side 1", &[1]).unwrap_err().kind(), "not-found");

    let mut wanted = wanted(written(60));
    let first = make(work, &wanted).unwrap();
    assert!(first.pages.len() > 8, "{} pages", first.pages.len());
    assert!(!first.single && first.trouble.is_empty(), "{:?}", first.trouble);
    let sizes = [first.pages[0].width, first.pages[0].height];
    // The document has no element that says the number of the page.
    assert_eq!((sizes, first.pages[1].label.as_str()), ([300.0, 400.0], ""));
    let child = pages::serving(work, "side 1").expect("a child keeps them");

    let drawn = pages::drawn(work, "side 1", &[2, 900, 0, 1]).unwrap();
    assert_eq!(drawn.iter().map(|page| page.number).collect::<Vec<_>>(), [2, 1], "those that there are");
    assert!(drawn[0].svg.starts_with("<svg") && drawn[0].stamp == first.pages[1].stamp);

    // Some words in a paragraph in the middle: the pages before it are as they were.
    write_in(&mut wanted.document, 30, "Some words more. ");
    let then = make(work, &wanted).unwrap();
    let same = stamps(&first).iter().zip(stamps(&then)).take_while(|(a, b)| *a == b).count();
    assert!(same > 2 && same < then.pages.len(), "{same} of {}", then.pages.len());
    assert_eq!(pages::serving(work, "side 1"), Some(child));

    // The map of a page, and a letter found by it.
    let maps = pages::maps(work, "side 1", &[3, 900]).unwrap();
    assert_eq!((maps.len(), maps[0].number, maps[0].stamp), (1, 3, then.pages[2].stamp));
    let thing = &maps[0].boxes.iter().find(|of| of.carries == "text").unwrap().things[0];
    let line = &thing.lines.as_ref().unwrap()[0];
    let (x, width, from, _) = line.words[1];
    let found = pages::find(work, "side 1", &Spot { place: thing.place.clone(), at: from }, 1).unwrap().unwrap();
    assert_eq!((found.page, found.x, found.y, found.width), (3, x, line.y, width));
    let asked = Asked {
        kind: thing.kind,
        style: thing.style.clone(),
        spot: Spot { place: thing.place.clone(), at: 0 },
        letter: false,
        to: None,
        cell: None,
    };
    let look = |asked: AskedOf| pages::look(work, "side 1", &asked).unwrap();
    assert!(look(AskedOf::Thing(asked)).is_some_and(|told| told.look().size > 5.0));
    // What is asked of crosses to the child as what it is.
    assert_eq!(look(AskedOf::Page { page: 1 }).unwrap().paths["inner"], "pages/text/inner");
    assert!(look(AskedOf::Document { document: true }).unwrap().look.contains_key("levels"));
    let nowhere = Place { element: Some("gone".into()), steps: Vec::new() };
    assert_eq!(pages::find(work, "side 1", &Spot { place: nowhere, at: 0 }, 1).unwrap(), None);

    // A child that was ended is begun again with nothing said, and tells the same.
    pages::let_go_idle(Duration::ZERO);
    assert_eq!(pages::serving(work, "side 1"), None);
    let last = then.pages.len();
    let drawn = pages::drawn(work, "side 1", &[1, last]).unwrap();
    assert_eq!([drawn[0].stamp, drawn[1].stamp], [then.pages[0].stamp, then.pages[last - 1].stamp]);
    assert_ne!(pages::serving(work, "side 1"), Some(child));

    // Done with: nothing is left of the text.
    pages::stop(work, "side 1");
    assert_eq!(pages::serving(work, "side 1"), None);
    assert_eq!(std::fs::read_dir(work.join("pages")).unwrap().count(), 0);
    assert_eq!(pages::drawn(work, "side 1", &[1]).unwrap_err().kind(), "not-found");
}

#[test]
fn a_document_that_looks_otherwise_has_other_pages() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let mut wanted = wanted(written(20));
    let first = make(work.path(), &wanted).unwrap();
    wanted.changes[0].insert("styles/text/size".into(), 14.into());
    wanted.changes[0].insert("pages/text/boxes/number".into(), serde_json::Value::Null);
    wanted.changes[0].insert("notes/most".into(), "often".into());
    let then = make(work.path(), &wanted).unwrap();
    assert!(then.pages.len() > first.pages.len());
    assert!(then.pages.iter().all(|page| page.label.is_empty()), "they have no number now");
    let [Trouble::Said { words }] = &then.trouble[..] else { panic!("{:?}", then.trouble) };
    assert!(words.contains("notes/most"), "{words}");
    // A design that is none: it looks plain, with what is changed.
    wanted.design = Some(json!({"styles": 7}));
    wanted.changes[0].remove("notes/most");
    let plain = make(work.path(), &wanted).unwrap();
    assert_eq!((stamps(&plain), plain.trouble.len()), (stamps(&then), 1));
}

#[test]
fn a_document_is_set_in_the_fonts_it_carries_and_what_is_not_there_is_said() {
    use glaukopis_base::testing::OWN;

    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let own = work.path().join("own.ttf");
    std::fs::write(
        &own,
        glaukopis_base::testing::renamed(&resources().join("fonts/courier-prime/CourierPrime-Regular.ttf")),
    )
    .unwrap();
    let mut wanted = wanted(written(6));
    wanted.changes[0].insert("styles/text/font".into(), OWN.into());
    let make = |wanted: &Wanted, fonts: &[PathBuf]| {
        let dir = pages::begin(work.path(), "side 1", fonts).unwrap();
        (pages::make(&dir, wanted, &NEVER).unwrap().0, pages::serving(work.path(), "side 1"))
    };
    let used = |made: &PagesMade| made.fonts.iter().map(|of| (of.family.clone(), of.whose)).collect::<Vec<_>>();

    let (without, child) = make(&wanted, &[]);
    assert_eq!(without.trouble, [Trouble::Font { family: OWN.into(), instead: "Libertinus Serif".into() }]);
    assert!(used(&without).iter().all(|(family, _)| family != OWN), "{:?}", without.fonts);

    // It comes to carry the font: the pages are made anew, by another process.
    let carried = std::slice::from_ref(&own);
    let (with, then) = make(&wanted, carried);
    assert!(child != then && stamps(&with) != stamps(&without));
    assert!(with.trouble.is_empty(), "{:?}", with.trouble);
    let carries = |of: &FontUsed| of.family == OWN && of.whose == Whose::Document && of.files.is_empty();
    assert!(with.fonts.iter().any(|of| carries(of) && !of.restricted), "{:?}", with.fonts);
    // Asked for with the same fonts, it is kept; and begun again by itself, it has them still.
    assert_eq!(make(&wanted, carried), (with.clone(), then));
    pages::let_go_idle(Duration::ZERO);
    assert_eq!(pages::drawn(work.path(), "side 1", &[1]).unwrap()[0].stamp, with.pages[0].stamp);

    // Letters that it has not are of a font that has them, and are said.
    write_in(&mut wanted.document, 2, "μῆνιν and no more. ");
    let (lacking, _) = make(&wanted, carried);
    let [Trouble::Letters { family, letters, set_in, .. }] = &lacking.trouble[..] else {
        panic!("{:?}", lacking.trouble)
    };
    assert_eq!((family.as_str(), letters.as_str()), (OWN, "ινῆ"));
    assert_eq!(set_in[..], ["DejaVu Sans Mono".to_owned()]);

    // So is a font that the letters of one script are set in, and no style names; and which there are is told.
    wanted.changes[0].insert("styles/text/font".into(), "Literata".into());
    wanted.changes[0].insert("fonts/script:Latn".into(), OWN.into());
    let (of_script, _) = make(&wanted, carried);
    assert!(of_script.fonts.iter().any(carries) && of_script.trouble.is_empty(), "{:?}", of_script.trouble);
    let scripts = pages::scripts(work.path(), "side 1").unwrap();
    let used: Vec<&str> = scripts.used.iter().map(|of| of.script.as_str()).collect();
    assert_eq!(used, ["Grek", "Latn"]);
    assert_eq!(scripts.used[0].letters.concat(), "ιμνῆ");
}

/// What is installed on a computer is what the files of fontconfig say that it has, on Linux.
#[cfg(target_os = "linux")]
#[test]
fn a_document_that_carries_its_font_has_the_same_pages_as_where_the_font_is_installed() {
    use glaukopis_base::testing::{OWN, renamed};

    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    // Two computers: one that has a font of the writer's own, and one that has none at all.
    let computer = |name: &str, fonts: &[(&str, &str)]| {
        let dir = work.path().join(name);
        std::fs::create_dir_all(&dir).unwrap();
        let mut files = Vec::new();
        for (of, as_) in fonts {
            files.push(dir.join(as_));
            std::fs::write(files.last().unwrap(), renamed(&resources().join("fonts/courier-prime").join(of))).unwrap();
        }
        let says = work.path().join(format!("{name}.conf"));
        std::fs::write(&says, format!("<fontconfig><dir>{}</dir></fontconfig>", dir.display())).unwrap();
        (says, files)
    };
    let (with, installed) = computer(
        "with",
        &[
            ("CourierPrime-Bold.ttf", "bold.ttf"),
            ("CourierPrime-Italic.ttf", "italic.ttf"),
            ("CourierPrime-Regular.ttf", "own.ttf"),
        ],
    );
    let (without, _) = computer("without", &[]);
    let carried = work.path().join("carried");
    std::fs::create_dir(&carried).unwrap();

    let mut wanted = wanted(written(12));
    wanted.changes[0].insert("styles/text/font".into(), OWN.into());
    wanted.changes[0].insert("styles/heading-1/weight".into(), 700.into());
    let make = |computer: &Path, fonts: &[PathBuf]| {
        pages::end_all();
        // SAFETY: the tests of this binary take turns, and nothing else in it reads what is said to a process.
        unsafe { std::env::set_var("FONTCONFIG_FILE", computer) };
        let dir = pages::begin(work.path(), "side 1", fonts).unwrap();
        let made = pages::make(&dir, &wanted, &NEVER).unwrap().0;
        unsafe { std::env::remove_var("FONTCONFIG_FILE") };
        made
    };
    let own = |made: &PagesMade| made.fonts.iter().find(|of| of.family == OWN).cloned();

    let first = make(&with, &[]);
    let FontUsed { whose, files, .. } = own(&first).unwrap();
    assert_eq!((whose, &files), (Whose::Computer, &installed));
    assert!(first.trouble.is_empty(), "{:?}", first.trouble);
    // As it is carried: the same files elsewhere, under other names.
    let carried: Vec<PathBuf> = files
        .iter()
        .map(|file| {
            let there = carried.join(format!("as-{}", file.file_name().unwrap().display()));
            std::fs::copy(file, &there).unwrap();
            there
        })
        .collect();
    let then = make(&with, &carried);
    let FontUsed { whose, files, largest, .. } = own(&then).unwrap();
    assert_eq!((stamps(&then), whose, files), (stamps(&first), Whose::Document, vec![]));
    assert_eq!(largest, installed.iter().map(|file| std::fs::metadata(file).unwrap().len()).max().unwrap());
    let elsewhere = make(&without, &carried);
    assert_eq!((stamps(&elsewhere), own(&elsewhere)), (stamps(&first), own(&then)));
    assert!(elsewhere.trouble.is_empty(), "{:?}", elsewhere.trouble);
    let lacking = make(&without, &[]);
    assert!(stamps(&lacking) != stamps(&first) && own(&lacking).is_none());
}

#[test]
fn the_pages_that_were_there_stay_where_new_ones_cannot_be_made() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let mut wanted = wanted(written(20));
    let first = make(work.path(), &wanted).unwrap();
    // One that was sent again before it was its turn is not made.
    let stopped = pages::make(&pages::begin(work.path(), "side 1", &[]).unwrap(), &wanted, &AtomicBool::new(true));
    assert_eq!(stopped.unwrap_err().kind(), "stopped");
    // A citation, and no program to ask of it.
    let item = CiteItem { id: "r1".into(), ..Default::default() };
    let cited = Inline::cites(vec![item], CiteMode::Normal);
    wanted.document.sections[0].blocks.push(Block::paragraph(vec![cited]));
    wanted.document.references.push(glaukopis_core::document::CarriedReference {
        id: "r1".into(),
        key: "nagy1979".into(),
        entry_type: "book".into(),
        ..Default::default()
    });
    assert_eq!(make(work.path(), &wanted).unwrap_err().kind(), "missing-program");
    assert_eq!(pages::drawn(work.path(), "side 1", &[1]).unwrap()[0].stamp, first.pages[0].stamp);
    // A work that nothing is known of needs none.
    wanted.document.references.clear();
    let then = make(work.path(), &wanted).unwrap();
    assert_eq!(then.trouble, [Trouble::Work { id: "r1".into() }]);
}

/// A book of some hundred pages with thousands of notes, for knowing how long a
/// writer waits.
fn long_book() -> Document {
    let file = Path::new(env!("CARGO_MANIFEST_DIR")).join("../pages/tests/books/gibbon.txt");
    let written = std::fs::read_to_string(file).expect("the book, which is in git");
    let notes: HashMap<&str, &str> =
        written.lines().filter_map(|line| line.strip_prefix("N\t")?.split_once('\t')).collect();
    let mut sections: Vec<Section> = Vec::new();
    for line in written.lines() {
        match line.split_once('\t') {
            Some(("C", name)) => sections.push(Section {
                level: 1,
                heading: Some(vec![text(name)]),
                element: Some(format!("c{}", sections.len())),
                ..Default::default()
            }),
            Some(("P", words)) => {
                let mut content = Vec::new();
                for piece in words.split('{') {
                    let (said, words) = piece.split_once('}').unwrap_or(("", piece));
                    if let Some(note) = said.strip_prefix("n:").and_then(|n| notes.get(n)) {
                        content.push(Inline::Footnote { content: vec![text(note)], place: None });
                    }
                    content.push(text(words));
                }
                sections.last_mut().expect("a chapter first").blocks.push(Block::paragraph(content));
            }
            _ => {}
        }
    }
    Document { language: Some("en".into()), sections, ..Default::default() }
}

/// What a writer waits from a change of a word until the pages are known,
/// part by part. Run it with the core optimized, and `--nocapture`.
#[test]
fn a_long_book_follows_a_change_of_a_word() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let mut wanted = wanted(long_book());
    let page = json!({"pages/text/width": 442, "pages/text/height": 663, "pages/text/top": 64, "pages/text/foot": 62,
        "pages/text/inner": 56, "pages/text/outer": 64, "notes/again": 1});
    wanted.changes = vec![page.as_object().cloned().unwrap()];
    let mut all = Vec::new();
    let (mut told, mut readied) = (Vec::new(), Vec::new());
    for n in 0..24usize {
        let sections = wanted.document.sections.len();
        let of = &mut wanted.document.sections[n * 7 % sections].blocks;
        let at = n * 13 % of.len();
        if let Block::Paragraph { content, .. } = &mut of[at] {
            content.insert(0, text("Nevertheless "));
        }
        let begun = Instant::now();
        // As the command has it: the document is put together, and the works it cites are put in it.
        let mut document = wanted.document.clone();
        bibliography::carry(&mut document, None);
        readied.push(begun.elapsed());
        let begun = Instant::now();
        let dir = pages::begin(work.path(), "side 1", &[]).unwrap();
        let (made, took) = pages::make(&dir, &wanted, &NEVER).unwrap();
        let took_all = begun.elapsed();
        if n == 0 {
            eprintln!("{} pages the first time in {took_all:?}: {took:?}", made.pages.len());
            continue;
        }
        all.push(took_all);
        told.push(took);
    }
    all.sort();
    let half = |of: fn(&Took) -> u64| {
        let mut all: Vec<u64> = told.iter().map(of).collect();
        all.sort_unstable();
        all[all.len() / 2] as f64 / 1000.0
    };
    readied.sort();
    eprintln!("readied before that: half {:?}", readied[readied.len() / 2]);
    eprintln!("a word changed: half {:?}, the worst {:?}", all[all.len() / 2], all[all.len() - 1]);
    eprintln!(
        "in milliseconds: written {}, read {}, into paragraphs {}, pages {}, told {}",
        half(|t| t.writing),
        half(|t| t.file),
        half(|t| t.reading),
        half(|t| t.making),
        half(|t| t.telling)
    );
    let pid = pages::serving(work.path(), "side 1").unwrap();
    let held = std::fs::read_to_string(format!("/proc/{pid}/status")).unwrap_or_default();
    eprintln!("the child holds {:?}", held.lines().find(|line| line.starts_with("VmRSS")));
    let begun = Instant::now();
    let drawn = pages::drawn(work.path(), "side 1", &[200, 201, 202, 203, 204, 205]).unwrap();
    let length = drawn.iter().map(|page| page.svg.len()).sum::<usize>() / drawn.len();
    eprintln!("six pages drawn in {:?}, each {length} long", begun.elapsed());
    let begun = Instant::now();
    let maps = pages::maps(work.path(), "side 1", &[200, 201]).unwrap();
    eprintln!("two maps in {:?}, {} long", begun.elapsed(), serde_json::to_string(&maps).unwrap().len());
    let spot = Spot { place: Place { element: Some("c9".into()), steps: vec![Step::Block(12)] }, at: 400 };
    let begun = Instant::now();
    assert!(pages::find(work.path(), "side 1", &spot, 1).unwrap().is_some());
    eprintln!("a letter found in {:?}", begun.elapsed());
    wanted.changes[0].insert("styles/heading/size".into(), 30.into());
    let begun = Instant::now();
    let (_, took) = pages::make(&pages::begin(work.path(), "side 1", &[]).unwrap(), &wanted, &NEVER).unwrap();
    eprintln!("the headings larger in {:?}: {took:?}", begun.elapsed());
}

#[test]
fn the_pages_are_written_as_a_pdf_that_says_what_the_document_is() {
    let _turn = one_at_a_time();
    let tmp = tempfile::tempdir().unwrap();
    let mut document = written(40);
    document.title = vec![text("A book")];
    let made = make(tmp.path(), &wanted(document)).unwrap();
    let path = tmp.path().join("out.pdf");
    pages::pdf(tmp.path(), "side 1", &path, &Made::Screen).unwrap();
    let pdf = lopdf::Document::load(&path).unwrap();
    assert_eq!(pdf.get_pages().len(), made.pages.len());
    let info = pdf.trailer.get(b"Info").and_then(|of| pdf.dereference(of)).unwrap().1.as_dict().unwrap().clone();
    assert!(info.has(b"Title"), "{info:?}");
    // One that was ended meanwhile makes them again; pages that were never made are none.
    pages::let_go_idle(Duration::ZERO);
    std::fs::remove_file(&path).unwrap();
    pages::pdf(tmp.path(), "side 1", &path, &Made::Screen).unwrap();
    assert!(path.is_file());
    assert!(pages::pdf(tmp.path(), "side 2", &path, &Made::Screen).is_err());
}

/// Whether the process of this number lives, and is not only left to be
/// waited for: told by `ps`, on Linux and macOS. Elsewhere it is taken to be
/// gone.
fn lives(pid: u32) -> bool {
    if !cfg!(unix) {
        return false;
    }
    let state = std::process::Command::new("ps").args(["-o", "stat=", "-p", &pid.to_string()]).output().unwrap();
    let state = String::from_utf8_lossy(&state.stdout).trim().to_owned();
    !state.is_empty() && !state.starts_with('Z')
}

fn gone_soon(pid: u32) {
    let began = Instant::now();
    while lives(pid) {
        assert!(began.elapsed() < Duration::from_secs(5), "the process {pid} lives on");
        std::thread::sleep(Duration::from_millis(20));
    }
}

#[test]
fn the_pages_of_no_more_than_the_most_are_kept_and_those_idle_are_let_go() {
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let key = |n: usize| format!("side {n}");
    let kept = || (0..=pages::MOST_OPEN).filter_map(|n| pages::serving(work.path(), &key(n))).collect::<Vec<_>>();
    let wanted = wanted(written(1));
    let mut first = None;
    for n in 0..=pages::MOST_OPEN {
        pages::make(&pages::begin(work.path(), &key(n), &[]).unwrap(), &wanted, &NEVER).unwrap();
        first = first.or_else(|| pages::serving(work.path(), &key(0)));
        std::thread::sleep(Duration::from_millis(20));
    }
    assert_eq!(pages::serving(work.path(), &key(0)), None, "the one asked of longest ago is let go");
    gone_soon(first.unwrap());
    let others = kept();
    assert_eq!(others.len(), pages::MOST_OPEN);
    pages::let_go_idle(Duration::ZERO);
    assert!(kept().is_empty());
    others.into_iter().for_each(gone_soon);
}

#[test]
fn an_anonymized_document_names_nobody_on_its_pages_nor_in_its_pdf() {
    let _turn = one_at_a_time();
    let tmp = tempfile::tempdir().unwrap();
    let said = |anonymous: bool| {
        let mut document = written(2);
        document.title = vec![text("A book")];
        document.contributors = vec![Contributor { name: "Minerva Strix".into(), ..Default::default() }];
        document.anonymous = anonymous;
        let title = Section { element: Some("t".into()), ..Default::default() };
        document.parts = vec![Part { as_: "title-page".into(), sections: vec![title], ..Default::default() }];
        document.order = Some(vec![Placed::Part(0), Placed::Sections(0, 1)]);
        make(tmp.path(), &wanted(document)).unwrap();
        let path = tmp.path().join("out.pdf");
        pages::pdf(tmp.path(), "side 1", &path, &Made::Screen).unwrap();
        let pdf = lopdf::Document::load(&path).unwrap();
        let info = pdf.trailer.get(b"Info").and_then(|of| pdf.dereference(of)).unwrap().1.as_dict().unwrap().clone();
        let pages = pdf_text::extract_text_from_mem_by_pages(&std::fs::read(&path).unwrap()).unwrap().join(" ");
        (info.has(b"Author"), pages.contains("Strix"), pages.contains("A book"))
    };
    assert_eq!(said(false), (true, true, true));
    assert_eq!(said(true), (false, false, true));
}

/// A paragraph with these numbers of a numbering of places, each before some words.
fn numbered(labels: &[&str]) -> Block {
    let place = |label: &str| {
        let said = serde_json::from_value(json!({"number": label})).unwrap();
        Inline::Place { numbering: "v".into(), said, marks: Default::default() }
    };
    let content = labels.iter().flat_map(|label| [place(label), text("Some words that the number stands at. ")]);
    Block::paragraph(content.collect())
}

#[test]
fn what_each_way_of_keeping_two_texts_in_step_finds_is_told_of_the_document_as_it_was_handed_over() {
    use glaukopis_core::pages::{Adjusted, InStep, On, There};
    let _turn = one_at_a_time();
    let work = tempfile::tempdir().unwrap();
    let work = work.path();
    let section = |id: &str, blocks: Vec<Block>| Section {
        level: 1,
        heading: Some(vec![text(id)]),
        element: Some(id.into()),
        blocks,
        ..Default::default()
    };
    let speech = section("speech", vec![numbered(&["17a", "17b"]), numbered(&["17c"]), numbered(&["18a"])]);
    let translation = section("translation", vec![numbered(&["17a", "17c"]), numbered(&["17d", "18a"])]);
    let document = Document { language: Some("en".into()), sections: vec![speech, translation], ..Default::default() };
    let mut wanted = wanted(document);
    wanted.changes[0].insert("numberings/v".into(), json!({"numbers": "places"}));
    // A word of one tied to a word of the other by hand.
    let half = |id: &str, element: &str, with: &str| Adjusted {
        id: id.into(),
        element: element.into(),
        on: On::Tie,
        from: Some(There { steps: vec![Step::Block(1)], at: 3 }),
        to: None,
        of: None,
        drawn: false,
        said: json!({"tie": "t1", "with": with}).as_object().cloned().unwrap(),
        asked: None,
    };
    wanted.nearer.adjusted = vec![half("a1", "speech", "translation"), half("a2", "translation", "speech")];
    make(work, &wanted).unwrap();

    let found = |a: &str, b: &str| pages::in_step(work, "side 1", a, b).unwrap();
    // Of the numbers, those that both have in the same order; the paragraphs of each in the order asked.
    assert_eq!(found("speech", "translation"), Some(InStep { numbers: 3, paragraphs: [3, 2], by_hand: 1 }));
    assert_eq!(found("translation", "speech"), Some(InStep { numbers: 3, paragraphs: [2, 3], by_hand: 1 }));
    assert_eq!(found("speech", "gone"), None);
}
