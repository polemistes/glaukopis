//! The PDF that is written of the pages: held to the one that Typst's own
//! step writes of the same, dot by dot, and what is in it besides what is seen.

use std::num::NonZeroU32;
use std::path::Path;
use std::sync::Arc;
use std::time::Instant;

use hayro::hayro_interpret::InterpreterSettings;
use hayro::hayro_syntax::Pdf;
use hayro::vello_cpu::color::palette::css::WHITE;
use hayro::{RenderCache, RenderSettings};

use krilla::page::{NumberingStyle, PageLabel, PageSettings};
use serde_json::json;
use time::OffsetDateTime;
use typst::foundations::Smart;
use typst::layout::{Abs, Angle, Frame, FrameItem, GroupItem, Point, Ratio, Size, Transform};
use typst::text::TextItem;
use typst::visualize::Curve;

use super::super::drawing;
use super::drawn::Drawing;
use super::{About, Made, asked, label, of, written};
use crate::page_tests::{figure, gallery};
use crate::read::colour;
use crate::read::design::Design;
use crate::read::reading::Read;
use crate::read::reading_tests::{IN_PARTS, in_parts, of as of_blocks, read_with_pictures, section, tree};
use crate::read::ready::Ready;
use crate::read::settings::Look;
use crate::read::shapes::Shape;
use crate::set::book::Book;
use crate::set::feet_tests::note;
use crate::set::flow::Flow;
use crate::set::flow_tests::{look_at, prose, say, small};
use crate::set::lines::{Measured, Room, Want};
use crate::set::paging::Page;
use crate::set::running::Running;
use crate::set::source;
use glaukopis_base::testing::pictures::{photograph_of, says_nothing_of_where_or_with_what};
use glaukopis_document::fixtures::{kind, marked, para, text};
use glaukopis_document::{Block, Contributor, Document, Inline, Part, Placed, RefForm};

/// A page is drawn so many dots to a point.
const DOTS: f32 = 1.5;
/// The most pages of a document that are laid over each other where it is not asked for all.
const SOME: usize = 4;

/// How far two drawings of a page are from each other.
#[derive(Debug, Default, Clone, Copy)]
struct Apart {
    /// The most that any dot is another, of 255.
    most: u8,
    /// How many of a million dots are another by more than can come of how an edge is smoothed.
    other: f64,
}

/// A page of a PDF as its dots.
fn dots(pdf: &Pdf, n: usize) -> (usize, Vec<[u8; 4]>) {
    let page = &pdf.pages()[n];
    let settings = RenderSettings { x_scale: DOTS, y_scale: DOTS, bg_color: WHITE, ..Default::default() };
    let drawn = hayro::render(page, &RenderCache::new(), &InterpreterSettings::default(), &settings);
    (drawn.width().into(), drawn.data_as_u8_slice().as_chunks::<4>().0.to_vec())
}

fn opened(bytes: &[u8]) -> Pdf {
    Pdf::new(Arc::new(bytes.to_vec())).unwrap()
}

fn apart(one: &Pdf, other: &Pdf, n: usize) -> Apart {
    let ((width, one), (wide, other)) = (dots(one, n), dots(other, n));
    assert_eq!((width, one.len()), (wide, other.len()));
    let of = |(a, b): (&[u8; 4], &[u8; 4])| a.iter().zip(b).map(|(a, b)| a.abs_diff(*b)).max().unwrap_or(0);
    let by: Vec<u8> = one.iter().zip(&other).map(of).collect();
    let others = by.iter().filter(|by| **by > 8).count();
    Apart { most: by.iter().copied().max().unwrap_or(0), other: others as f64 * 1e6 / by.len().max(1) as f64 }
}

/// Writes pages both ways and lays them over each other.
pub(crate) fn held_to_typst(flow: &Flow, pages: &[Page], running: &[Running], name: &str) {
    let begun = Instant::now();
    let ours = of(flow, pages, running, &About::default()).unwrap();
    let took = begun.elapsed();
    let theirs = drawing::pdf_by_typst(flow, pages, running);
    let typst_took = begun.elapsed() - took;
    let (mine, other) = (opened(&ours), opened(&theirs));
    assert_eq!((mine.pages().len(), other.pages().len()), (pages.len(), pages.len()));
    let all = std::env::var_os("GLAUKOPIS_PAGES").is_some_and(|to| !to.is_empty());
    let step = if all { 1 } else { pages.len().div_ceil(SOME).max(1) };
    let numbers: Vec<usize> = (0..pages.len()).step_by(step).collect();
    let mut far = Apart::default();
    let some: Vec<Apart> = std::thread::scope(|scope| {
        let one = |part: &[usize]| {
            let part = part.to_vec();
            let (mine, other) = (&mine, &other);
            scope.spawn(move || part.iter().map(|&n| apart(mine, other, n)).collect::<Vec<_>>())
        };
        let parts: Vec<_> = numbers.chunks(numbers.len().div_ceil(4).max(1)).map(one).collect();
        parts.into_iter().flat_map(|part| part.join().unwrap()).collect()
    });
    for (n, of) in numbers.iter().zip(&some) {
        if of.other > 0.0 {
            eprintln!("{name}, page {}: {of:?}", n + 1);
        }
        (far.most, far.other) = (far.most.max(of.most), far.other.max(of.other));
    }
    eprintln!(
        "{name}: {} of {} pages, {far:?}; {} bytes in {took:?}, and Typst {} in {typst_took:?}",
        numbers.len(),
        pages.len(),
        ours.len(),
        theirs.len()
    );
    // The edge of a drawing that is there more than once is smoothed twice: that it is cut to its room is said of it
    // twice. Nothing else is another.
    assert!(far.most < 64 && far.other < 150.0, "{name}: {far:?}");
}

/// Frames as a PDF, ours and Typst's.
fn both(frames: &[Frame]) -> (Pdf, Pdf) {
    let mut file = krilla::Document::new_with(krilla::SerializeSettings { no_device_cs: true, ..Default::default() });
    let mut drawing = Drawing::new(false, None);
    for frame in frames {
        let size = PageSettings::from_wh(frame.width().to_pt() as f32, frame.height().to_pt() as f32).unwrap();
        let mut page = file.start_page_with(size);
        let mut surface = page.surface();
        drawing.page(frame, Transform::identity(), &mut surface).unwrap();
        surface.finish();
    }
    let sheet = |frame: &Frame| typst_layout::Page {
        frame: frame.clone(),
        bleed: Default::default(),
        fill: Smart::Auto,
        numbering: None,
        supplement: Default::default(),
        number: 1,
    };
    let document = typst_layout::PagedDocument::new(frames.iter().map(sheet).collect(), Default::default());
    let theirs = typst_pdf::pdf(&document, &typst_pdf::PdfOptions { tagged: false, ..Default::default() }).unwrap();
    (opened(&file.finish().unwrap()), opened(&theirs))
}

fn at(x: f64, y: f64) -> Point {
    Point::new(Abs::pt(x), Abs::pt(y))
}

/// A run of letters in a font, so large.
fn run(words: &str, font: &str, size: f64) -> TextItem {
    let look = Arc::new(Look { size, font: font.into(), ..Look::default() });
    let mut ready = Ready::new(look.clone());
    ready.given(words, &look, 0);
    let set = Measured::new(ready.done());
    let rooms = [Room { x: 0.0, width: 1000.0 }];
    let (beside, carry) = ((0.0, 0.0), Default::default());
    let (first, rooms) = (Some(0.0), &rooms);
    let lines =
        set.lines(&Want { start: 0, first, beside, carry, rooms, followed: &[], whole: &[], stop: None, more: 0 });
    let mut frame = Frame::soft(Size::zero());
    set.set(&lines[0]).onto(&mut frame, 0.0, 0.0);
    let text = |item: &FrameItem| if let FrameItem::Text(text) = item { Some(text.clone()) } else { None };
    frame.items().find_map(|(_, item)| text(item)).unwrap()
}

/// A line whose letters stand along a path: each alone, at a place and an angle of its own.
#[test]
fn a_letter_has_a_place_and_an_angle_of_its_own() {
    let text = run("Along a curve, as a wave is", "Libertinus Serif", 18.0);
    let mut page = Frame::hard(Size::new(Abs::pt(300.0), Abs::pt(200.0)));
    for (n, glyph) in text.glyphs.iter().enumerate() {
        let mut one = Frame::soft(Size::zero());
        one.push(Point::zero(), FrameItem::Text(TextItem { glyphs: vec![glyph.clone()], ..text.clone() }));
        let mut group = GroupItem::new(one);
        group.transform = Transform::rotate(Angle::deg(n as f64 * 7.0 - 90.0));
        let way = (n as f64 * 7.0 - 180.0).to_radians();
        page.push(at(150.0 + 130.0 * way.cos(), 170.0 + 130.0 * way.sin()), FrameItem::Group(group));
    }
    // A run that is turned and mirrored, half of it seen; and one in a shading that goes over all of the page.
    let mut turned = Frame::hard(Size::new(Abs::pt(90.0), Abs::pt(20.0)));
    turned.push(at(0.0, 14.0), FrameItem::Text(text.clone()));
    turned.clip(Curve::ellipse(Size::new(Abs::pt(90.0), Abs::pt(20.0))));
    turned.transform(Transform::rotate(Angle::deg(30.0)).pre_concat(Transform::scale(Ratio::one(), -Ratio::one())));
    page.push_frame(at(110.0, 100.0), turned);
    let fill = colour::ground("linear(20, #aa0000, #0000aa80)", &Shape::Square).unwrap();
    page.push(at(40.0, 190.0), FrameItem::Text(TextItem { fill, ..text }));
    let (mine, other) = both(&[page]);
    let far = apart(&mine, &other, 0);
    assert!(far.other == 0.0, "{far:?}");
    let dark = dots(&mine, 0).1.iter().filter(|dot| dot[0] < 128).count();
    assert!(dark > 500, "{dark}");
}

/// A font that holds all weights, and is cut for small letters and for large.
#[test]
fn a_font_that_is_made_as_bold_as_is_asked_is_so_in_the_file() {
    for font in ["Inter", "Literata"] {
        let mut seen = Vec::new();
        for weight in [400, 560, 900] {
            let styles = json!({"text": {"font": font, "weight": weight, "size": 20, "lineSpacing": 26}});
            let book = made(vec![para(vec![text("Hamburgefonstiv 0123")])], small(400.0, 300.0, styles));
            held_to_typst(&book.flow, &book.pages, &book.running, &format!("{font}-{weight}"));
            let drawn = dots(&opened(&written(&book, &About::default()).unwrap()), 0).1;
            seen.push(drawn.iter().filter(|dot| dot[0] < 128).count());
        }
        assert!(seen[0] < seen[1] && seen[1] < seen[2], "{font}: {seen:?}");
    }
}

/// A page in each of the fonts that come with Glaukopis: `GLAUKOPIS_PAGES=<folder>` says where they are put.
#[test]
fn every_font_that_comes_with_glaukopis_is_on_the_page_as_it_is_in_the_file() {
    use crate::read::fonts::{Whose, families};

    let own: Vec<String> = families().into_iter().filter(|of| of.whose == Whose::Glaukopis).map(|of| of.name).collect();
    for font in own {
        let styles = json!({
            "text": {"font": font, "size": 11, "lineSpacing": 15, "align": "start"},
            "heading-1": {"font": font, "size": 24, "lineSpacing": 30, "weight": 700},
            "quote": {"size": 8, "lineSpacing": 11},
        });
        let all = vec![
            para(vec![
                text("The office of fine affairs, "),
                marked("in italics, ", &["em"]),
                marked("in bold, ", &["strong"]),
                text("and 0123456789. Æøå ÆØÅ ßẞ œ ſ “quoted” – and — dashes… ½ §"),
            ]),
            para(vec![text("μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος. Съешь же ещё этих мягких французских булок.")]),
            kind("quote", vec![text("Small letters, that are cut otherwise where a font is cut for them.")]),
        ];
        let doc = Document { sections: vec![section("a", 1, &font, all)], ..Default::default() };
        let design = small(400.0, 240.0, styles);
        let book = Book::new(read_plain(&doc, &design), design);
        let name = format!("font-{}", font.to_lowercase().replace(' ', "-"));
        look_at(&book.flow, &book.pages, &book.design, &name);
        assert!(book.flow.read.said.is_empty());
    }
}

/// The words of a page, as they are found in it.
fn words_on(file: &lopdf::Document, page: u32) -> String {
    file.extract_text(&[page]).unwrap().split_whitespace().collect::<Vec<_>>().join(" ")
}

#[test]
fn words_are_found_whatever_they_are_written_in_and_joined_letters_by_what_they_stand_for() {
    let words = ["The office of affairs", "μῆνιν ἄειδε θεὰ", "Œuvres de l’été"];
    let blocks = words.map(|words| para(vec![text(words)])).to_vec();
    let book = made(blocks, small(400.0, 300.0, json!({})));
    let file = lopdf::Document::load_mem(&written(&book, &About::default()).unwrap()).unwrap();
    let found = words_on(&file, 1);
    for words in words {
        assert!(found.contains(words), "{words} in {found}");
    }
    // The letters of one that is read from the right are there as they were written.
    let right = ["في البدء كان الكلمة", "בראשית ברא"];
    let book = made(right.map(|words| para(vec![text(words)])).to_vec(), small(400.0, 300.0, json!({})));
    held_to_typst(&book.flow, &book.pages, &book.running, "from-the-right");
}

fn made(blocks: Vec<Block>, design: Design) -> Book {
    Book::new(read_plain(&of_blocks(blocks), &design), design)
}

fn read_plain(doc: &Document, design: &Design) -> Read {
    read_with_pictures(doc, design, "chicago-author-date", None)
}

pub(super) fn loaded(book: &Book, about: &About) -> lopdf::Document {
    lopdf::Document::load_mem(&written(book, about).unwrap()).unwrap()
}

/// What a thing of the file says under a name, followed to where it is said.
fn says<'a>(file: &'a lopdf::Document, of: &'a lopdf::Dictionary, name: &str) -> Option<&'a lopdf::Object> {
    file.dereference(of.get(name.as_bytes()).ok()?).ok().map(|(_, said)| said)
}

fn numbers(of: &lopdf::Object) -> Vec<f32> {
    of.as_array().unwrap().iter().map(|of| of.as_float().unwrap()).collect()
}

fn written_as(of: &lopdf::Object) -> String {
    lopdf::decode_text_string(of).unwrap()
}

#[test]
fn a_page_says_where_it_is_cut_and_what_its_number_is() {
    let mut design = small(200.0, 300.0, json!({}));
    say(&mut design, json!({"past": 9}));
    design.numbering.insert("all".into(), serde_json::from_value(json!({"written": "i", "from": 3})).unwrap());
    let book = made(vec![prose(300, 1)], design);
    assert_eq!((book.running[0].page.as_str(), book.running[1].page.as_str()), ("iii", "iv"));
    let (width, height) = (book.pages[0].width as f32, book.pages[0].height as f32);
    let rooms = |file: &lopdf::Document| {
        let first = file.get_dictionary(file.get_pages()[&1]).unwrap();
        ["MediaBox", "BleedBox", "TrimBox"].map(|name| says(file, first, name).map(numbers))
    };
    let archive = lopdf::Document::load_mem(&asked(&book, &About::default(), &Made::Archive).unwrap()).unwrap();
    let whole = Some(vec![0.0, 0.0, width + 18.0, height + 18.0]);
    assert_eq!(rooms(&archive), [whole.clone(), whole, Some(vec![9.0, 9.0, width + 9.0, height + 9.0])]);
    // On a screen it is seen as it is once it is cut.
    let file = loaded(&book, &About::default());
    assert_eq!(rooms(&file), [Some(vec![0.0, 0.0, width, height]), None, None]);
    let labels = |file: &lopdf::Document| -> Option<Vec<(String, i64)>> {
        let labels = says(file, file.catalog().unwrap(), "PageLabels")?.as_dict().unwrap();
        let all = says(file, labels, "Nums").unwrap().as_array().unwrap().as_chunks::<2>().0;
        let of = |of: &[lopdf::Object; 2]| {
            let said = file.dereference(&of[1]).unwrap().1.as_dict().unwrap();
            let form = says(file, said, "S").unwrap().as_name().unwrap();
            (String::from_utf8(form.to_vec()).unwrap(), said.get(b"St").unwrap().as_i64().unwrap())
        };
        Some(all.iter().map(of).collect())
    };
    let of_pages: Vec<(String, i64)> = (0..book.pages.len()).map(|n| ("r".to_owned(), n as i64 + 3)).collect();
    assert_eq!(labels(&file), Some(of_pages));
    // Where the pages are numbered from 1, as a reader does by itself, nothing is said; nor where it is cut.
    let file = loaded(&made(vec![prose(300, 1)], small(200.0, 300.0, json!({}))), &About::default());
    assert_eq!(labels(&file), None);
    assert!(!file.get_dictionary(file.get_pages()[&1]).unwrap().has(b"TrimBox"));
}

#[test]
fn a_number_is_the_label_of_its_page_in_every_form() {
    let of = |said: &str| format!("{:?}", label(said));
    let is = |form, n| format!("{:?}", PageLabel::new(Some(form), None, NonZeroU32::new(n)));
    assert_eq!(of("12"), is(NumberingStyle::Arabic, 12));
    assert_eq!(of("xiv"), is(NumberingStyle::LowerRoman, 14));
    assert_eq!(of("XIV"), is(NumberingStyle::UpperRoman, 14));
    // What a PDF has no form for is said as it is, and so is what only looks like one it has.
    for said in ["– 12 –", "012", "iiii", "Xiv", "b", "A-3", "0"] {
        assert_eq!(of(said), format!("{:?}", PageLabel::new(None, Some(said.into()), None)), "{said}");
    }
    assert_eq!(of(""), format!("{:?}", PageLabel::default()));
}

#[test]
fn what_is_pressed_leads_to_its_address_or_its_page() {
    let marks = [("link".to_owned(), json!({"href": "https://example.org/owl"}))].into();
    let linked = Inline::Text { text: "elsewhere".into(), marks };
    let refers = Inline::refers("far", RefForm::Name);
    let mut doc = of_blocks(vec![para(vec![text("See "), linked, text(" or "), refers, text(".")]), prose(300, 1)]);
    doc.sections.push(section("far", 1, "Far away", vec![prose(30, 2)]));
    for turned in [false, true] {
        let mut design = small(200.0, 300.0, json!({}));
        say(&mut design, json!({"past": 9, "boxes": {"text": {"turn": if turned { 10 } else { 0 }}}}));
        let book = Book::new(read_plain(&doc, &design), design);
        let seen = drawing::pressed(&book.flow, &book.pages, &book.running);
        let file = loaded(&book, &About::default());
        let first = file.get_dictionary(file.get_pages()[&1]).unwrap();
        let there: Vec<&lopdf::Dictionary> = says(&file, first, "Annots")
            .unwrap()
            .as_array()
            .unwrap()
            .iter()
            .map(|of| file.dereference(of).unwrap().1.as_dict().unwrap())
            .collect();
        assert_eq!((there.len(), seen[0].len()), (2, 2));
        let action = says(&file, there[0], "A").unwrap().as_dict().unwrap();
        assert_eq!(written_as(says(&file, action, "URI").unwrap()), "https://example.org/owl");
        let to = says(&file, there[1], "Dest").unwrap().as_array().unwrap();
        let typst::model::Destination::Position(at) = &seen[0][1].1 else { panic!() };
        assert_eq!(file.get_pages()[&(at.page.get() as u32)], to[0].as_reference().unwrap());
        // From a little over it, and from the foot of the page as a PDF has it.
        let high = book.pages[0].height as f32;
        assert!((high - to[3].as_float().unwrap() - (at.point.y.to_pt() as f32 - 9.0 - 10.0).max(0.0)).abs() < 0.01);
        assert_eq!(there[0].has(b"QuadPoints"), turned);
        if !turned {
            let (room, seen) = (numbers(says(&file, there[0], "Rect").unwrap()), seen[0][0].0);
            let is = [seen.x, f64::from(high) - seen.foot(), seen.x + seen.width, f64::from(high) - seen.y];
            assert!(room.iter().zip(is).all(|(a, b)| (f64::from(*a) - b).abs() < 0.01), "{room:?} {is:?}");
        }
    }
}

/// The bookmarks of a file, each on a line, so far in as it is deep, with the number of its page.
fn bookmarks(file: &lopdf::Document) -> Vec<String> {
    fn go(file: &lopdf::Document, over: &lopdf::Dictionary, deep: usize, out: &mut Vec<String>) {
        let mut next = says(file, over, "First");
        while let Some(one) = next {
            let one = one.as_dict().unwrap();
            let to = says(file, one, "Dest").unwrap().as_array().unwrap();
            let page = file.get_pages().into_iter().find(|(_, id)| *id == to[0].as_reference().unwrap()).unwrap().0;
            out.push(format!("{}{} {page}", "  ".repeat(deep), written_as(says(file, one, "Title").unwrap())));
            go(file, one, deep + 1, out);
            next = says(file, one, "Next");
        }
    }
    let mut out = Vec::new();
    if let Some(of) = says(file, file.catalog().unwrap(), "Outlines") {
        go(file, of.as_dict().unwrap(), 0, &mut out);
    }
    out
}

#[test]
fn the_elements_are_its_bookmarks_however_deep_and_called_as_a_contents_calls_them() {
    let marks = |doc: &Document, design: Design| {
        let book = Book::new(read_plain(doc, &design), design);
        bookmarks(&loaded(&book, &About::default()))
    };
    let names = |marks: &[String]| -> Vec<String> {
        marks.iter().map(|of| of.rsplit_once(' ').unwrap().0.to_owned()).collect()
    };
    let mut doc = tree(IN_PARTS, |n| vec![prose(20, n)]);
    let all = marks(&doc, in_parts(json!({"contents": {"has": {"chapter": false}}})));
    assert_eq!(
        names(&all),
        [
            "Before all",
            "  Who helped",
            "1 Introduction",
            "  1.1 Why",
            "Part I The sea",
            "  2 Waves",
            "  3 Tides",
            "    3.1 Of the moon",
            "    3.2 Of the wind",
            "      3.3 Storms",
            "Part II The land",
            // One without a name is called by what its level is called.
            "  Chapter 4",
            "    4.1 Shores",
            "      4.2 Sand",
            "    What to know",
            "      4.3 Dunes",
            "  5 Hills",
            "Part III In the end",
            "A The tables",
            "  A.1 More of them",
        ]
    );
    // A contents, and what it has not, changes nothing; a bibliography is among them.
    let part = |kind: &str, name: &str| Part { as_: kind.into(), title: vec![text(name)], ..Default::default() };
    doc.parts.extend([part("contents", "Contents"), part("list-of-figures", "Figures")]);
    let last = doc.parts.len();
    doc.parts.push(Part { sections: vec![section("w", 2, "Sources", vec![])], ..part("bibliography", "Works") });
    let order = doc.order.get_or_insert_default();
    order.splice(0..0, [Placed::Part(last - 2), Placed::Part(last - 1)]);
    order.push(Placed::Part(last));
    let with_more = names(&marks(&doc, in_parts(json!({}))));
    assert_eq!(with_more[..20], names(&all)[..]);
    // What stands in a bibliography, which is like no level, goes on from where it stands: a chapter.
    assert_eq!(with_more[20..], ["Works", "  6 Sources"]);
}

#[test]
fn an_element_without_a_name_is_marked_by_what_its_level_is_called_and_one_whose_name_is_not_printed_says_none() {
    let written = "\nMorning\n-\nAfter\n  Of no use\n-\n";
    let mut doc = tree(written, |n| vec![prose(120, n)]);
    doc.language = Some("nb".into());
    doc.sections[2].printed = Some(false);
    let heading = [
        Inline::Text { text: "Mor".into(), marks: [("em".to_owned(), json!({}))].into() },
        text("gen  "),
        Inline::math("x^2"),
        note(5, 1),
    ];
    doc.sections[0].heading = Some(heading.into());
    let design = |sign: &str| {
        let mut design = small(200.0, 300.0, json!({"heading-chapter": {"numbered": true, "sign": sign}}));
        design.levels = vec!["chapter".into(), "section".into()];
        // What it is called is the writer's, in the language the writer writes in.
        let chapter = json!({"called": "Kapittel", "numbered": "always"});
        design.parts.insert("chapter".into(), serde_json::from_value(chapter).unwrap());
        design
    };
    let of = |sign: &str| {
        let design = design(sign);
        let book = Book::new(read_plain(&doc, &design), design);
        let marks = bookmarks(&loaded(&book, &About::default()));
        // Each leads to the page where it begins.
        let begins = |n: usize| {
            let first = book.flow.read.elements[n].items.start;
            source::all_put(&book.pages).find(|at| at.put.of.item() == first).unwrap().page + 1
        };
        let pages: Vec<usize> = marks.iter().map(|of| of.rsplit_once(' ').unwrap().1.parse().unwrap()).collect();
        assert_eq!(pages, (0..5).map(begins).collect::<Vec<_>>());
        marks.iter().map(|of| of.rsplit_once(' ').unwrap().0.to_owned()).collect::<Vec<_>>()
    };
    let after = ["3", "  Of no use", "4"].map(|of| if of.len() == 1 { format!("Kapittel {of}") } else { of.into() });
    assert_eq!(of("1")[2..], after);
    assert_eq!(of("1")[..2], ["1 Morgen x^2", "Kapittel 2"]);
    // The number may have the word in it itself.
    assert_eq!(of("@chapter 1")[..2], ["Kapittel 1 Morgen x^2", "Kapittel 2"]);
}

#[test]
fn a_file_says_what_the_document_does_of_itself() {
    let mut doc = of_blocks(vec![prose(20, 1)]);
    doc.title = vec![text("Om "), text("ugler «i mørket»")];
    doc.keywords = vec!["ugler".into(), " ".into(), "natt".into()];
    let named = |name: &str| Contributor { name: name.into(), ..Default::default() };
    doc.contributors = vec![named("Minerva Strix"), named(" "), named("Άννα Κομνηνή")];
    doc.language = Some("nb_NO".into());
    let design = small(200.0, 300.0, json!({}));
    let book = Book::new(read_plain(&doc, &design), design);
    let about = About::of(&doc);
    let file = loaded(&book, &about);
    let told = file.dereference(file.trailer.get(b"Info").unwrap()).unwrap().1.as_dict().unwrap();
    let of = |name: &str| says(&file, told, name).map(written_as);
    let is = |of: &str| Some(of.to_owned());
    assert_eq!(of("Title"), is("Om ugler «i mørket»"));
    assert_eq!((of("Author"), of("Keywords")), (is("Minerva Strix, Άννα Κομνηνή"), is("ugler, natt")));
    assert_eq!((of("Creator"), of("Producer")), (is("Glaukopis"), is("Glaukopis")));
    let when = of("CreationDate").unwrap();
    let today = OffsetDateTime::now_utc();
    assert!(when.starts_with(&format!("D:{}", today.year())) && when.contains(['Z', '+']), "{when}");
    let language = says(&file, file.catalog().unwrap(), "Lang").map(written_as);
    assert_eq!(language, is("nb-NO"));
    // Of one that says nothing, only what made it and when is said.
    let file = loaded(&book, &About::default());
    let told = file.dereference(file.trailer.get(b"Info").unwrap()).unwrap().1.as_dict().unwrap();
    let mut names: Vec<_> = told.iter().map(|(name, _)| String::from_utf8(name.clone()).unwrap()).collect();
    names.sort();
    assert_eq!(names, ["CreationDate", "Creator", "ModDate", "Producer"]);
}

/// Pictures kept in a folder, each with the name it is found by there.
fn stored(folder: &Path, bytes: &[u8], extension: &'static str) -> (String, &'static str) {
    use sha2::Digest;
    let hash: String = sha2::Sha256::digest(bytes).iter().map(|b| format!("{b:02x}")).collect();
    let stored = glaukopis_base::stored::path_for(&hash, &format!("picture.{extension}"));
    let file = glaukopis_base::stored::absolute(folder, &stored).unwrap();
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, bytes).unwrap();
    (hash, extension)
}

fn with_pictures(blocks: Vec<Block>, design: Design, folder: &Path) -> Book {
    let doc = of_blocks(blocks);
    Book::new(read_with_pictures(&doc, &design, "chicago-author-date", Some(folder.to_owned())), design)
}

/// The pictures of dots that are in a file, each as it is written there.
fn dots_in(file: &lopdf::Document) -> Vec<&lopdf::Stream> {
    let streams = file.objects.values().filter_map(|of| of.as_stream().ok());
    streams.filter(|of| of.dict.get(b"Subtype").ok().and_then(|of| of.as_name().ok()) == Some(b"Image")).collect()
}

/// A picture that every way of turning it shows otherwise, as a camera writes it.
fn taken(turned: u16) -> Vec<u8> {
    let mut dots = image::RgbImage::new(48, 32);
    for (x, y, dot) in dots.enumerate_pixels_mut() {
        *dot = image::Rgb([x as u8 * 5, y as u8 * 7, if x < 16 && y < 8 { 255 } else { 0 }]);
    }
    let mut plain = std::io::Cursor::new(Vec::new());
    dots.write_to(&mut plain, image::ImageFormat::Jpeg).unwrap();
    photograph_of(&plain.into_inner(), turned)
}

#[test]
fn a_jpeg_is_in_the_file_byte_for_byte_and_is_turned_as_it_says() {
    let folder = tempfile::tempdir().unwrap();
    let all: Vec<_> = (1..=8).map(|turned| stored(folder.path(), &taken(turned), "jpg")).collect();
    let blocks = all.iter().map(|of| figure(of, "")).collect();
    let design = small(200.0, 300.0, json!({"figure": {"wide": 0.4}}));
    let book = with_pictures(blocks, design, folder.path());
    held_to_typst(&book.flow, &book.pages, &book.running, "turned-pictures");
    let file = loaded(&book, &About::default());
    let mut there: Vec<&[u8]> = dots_in(&file).into_iter().map(|of| &of.content[..]).collect();
    let all: Vec<_> = (1..=8).map(taken).collect();
    let mut all: Vec<&[u8]> = all.iter().map(Vec::as_slice).collect();
    there.sort();
    all.sort();
    assert!(there == all);
}

#[test]
fn no_picture_in_an_anonymous_file_says_anything_of_itself_and_all_are_seen_as_they_were() {
    use base64::Engine;
    let folder = tempfile::tempdir().unwrap();
    let bytes = taken(6);
    let within = base64::engine::general_purpose::STANDARD.encode(&bytes);
    let drawing = format!(
        r#"<svg xmlns="http://www.w3.org/2000/svg" width="60" height="50"><!-- by Someone --><image width="48" height="32" href="data:image/jpeg;base64,{within}"/><text x="2" y="46" font-size="9">Words</text></svg>"#
    );
    let all = [stored(folder.path(), &bytes, "jpg"), stored(folder.path(), drawing.as_bytes(), "svg")];
    let blocks = all.iter().map(|of| figure(of, "")).collect();
    let book = with_pictures(blocks, small(200.0, 300.0, json!({"figure": {"wide": 0.4}})), folder.path());
    let [named, anonymous] = [false, true].map(|anonymous| About { anonymous, ..About::default() });
    let [named, anonymous] = [named, anonymous].map(|about| (loaded(&book, &about), written(&book, &about).unwrap()));
    assert!(dots_in(&named.0).iter().all(|of| of.content == bytes));
    let there = dots_in(&anonymous.0);
    assert_eq!(there.len(), 1, "the picture in the drawing is the same, and is there once");
    says_nothing_of_where_or_with_what(&there[0].content);
    let far = apart(&opened(&named.1), &opened(&anonymous.1), 0);
    assert_eq!(far.most, 0);
}

#[test]
fn a_picture_a_drawing_and_a_font_are_in_the_file_once_however_often_they_are_seen() {
    let (folder, all) = gallery();
    let size = |often: usize| {
        let blocks = (0..often).flat_map(|n| [figure(&all[0], ""), figure(&all[3], ""), prose(40, n)]).collect();
        let book = with_pictures(blocks, small(200.0, 300.0, json!({})), folder.path());
        let file = loaded(&book, &About::default());
        let named = |name: &[u8]| {
            let is = |of: &&lopdf::Object| of.as_dict().is_ok_and(|of| of.has(name));
            file.objects.values().filter(is).count()
        };
        (book.pages.len(), dots_in(&file).len(), named(b"FontDescriptor"))
    };
    let (few, many) = (size(1), size(12));
    assert!(many.0 > few.0 * 4);
    assert_eq!((few.1, few.2), (many.1, many.2));
    assert_eq!(many.1, 1);
}

#[test]
fn what_is_seen_through_is_so_in_the_file_and_what_is_not_has_nothing_for_it() {
    let folder = tempfile::tempdir().unwrap();
    let of = |seen: &dyn Fn(u32) -> u8| {
        let dots = image::RgbaImage::from_fn(40, 20, |x, _| image::Rgba([0, 90, 60, seen(x)]));
        let mut bytes = std::io::Cursor::new(Vec::new());
        dots.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
        figure(&stored(folder.path(), &bytes.into_inner(), "png"), "")
    };
    let masks = |blocks: Vec<Block>| {
        let book = with_pictures(blocks, small(200.0, 300.0, json!({})), folder.path());
        held_to_typst(&book.flow, &book.pages, &book.running, "seen-through");
        dots_in(&loaded(&book, &About::default())).iter().filter(|of| of.dict.has(b"SMask")).count()
    };
    assert_eq!((masks(vec![of(&|x| x as u8 * 6)]), masks(vec![of(&|_| 255)])), (1, 0));
}
