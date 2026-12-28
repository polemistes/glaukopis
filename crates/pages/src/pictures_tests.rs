//! What is said of a picture: how high it is, which part of it is seen, in
//! which colours; and pictures and tables that stand sideways.

use std::path::Path;

use serde_json::{Value, json};
use typst::visualize::ImageKind;

use super::page_tests::{STYLE, design, figure, figure_with, gallery, in_box, keep, nothing_is_lost};
use crate::read::adjusting::Nearer;
use crate::read::design::Design;
use crate::read::picture::Framed;
use crate::read::reading::Step;
use crate::read::reading_tests::{of, read_whole, section};
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::feet_tests::{note, noted};
use crate::set::flow::{Of, Put, Stands};
use crate::set::flow_tests::{look_at, prose, put_to_look_at, say, written};
use crate::set::paging::Page;
use crate::set::source::{self, Kind, Spot};
use crate::set::table_tests::table;
use crate::tell::map::{self, Asked, LookTold, MapThing};
use crate::tell::map_tests::{look_at_maps, maps_are_right};
use crate::tell::told::told;
use glaukopis_document::fixtures::text;
use glaukopis_document::{Block, Document, Stand};

/// A page of 260 by 400 within its margins, where pictures are as this says.
fn plain(figure: Value) -> Design {
    let page = json!({"width": 300, "height": 440, "outer": 20});
    design(json!({"pages": {"text": page}, "styles": {"figure": figure}}))
}

fn book(doc: &Document, design: &Design, adjusted: Value, folder: &Path) -> Book {
    let nearer: Nearer = serde_json::from_value(json!({ "adjusted": adjusted })).unwrap();
    Book::new(read_whole(doc, design, &nearer, STYLE, Some(folder.into())), design.clone())
}

/// All pictures of a page, each with where it stands and how.
fn pictures(page: &Page) -> Vec<(Of, Rect, Framed)> {
    let of = |at: source::At| match &at.put.what {
        Stands::Picture { width, height, framed } => {
            let (x, y) = at.piece.at(at.put);
            Some((at.put.of, Rect { x, y, width: *width, height: *height }, framed.clone()))
        }
        _ => None,
    };
    source::all_put(std::slice::from_ref(page)).filter_map(of).collect()
}

fn look(book: &Book, kind: Kind, steps: &[Step]) -> LookTold {
    let style = if kind == Kind::Table { "table" } else { "figure" };
    let spot = Spot { place: crate::read::reading::Place { element: Some("e1".into()), steps: steps.to_vec() }, at: 0 };
    map::look(book, &Asked { kind, style: style.into(), spot, letter: false, to: None, cell: None }).unwrap()
}

#[test]
fn a_picture_is_so_high_as_it_is_said_to_be_and_as_wide_as_it_was() {
    let (folder, all) = gallery();
    let doc = of(vec![prose(20, 1), figure(&all[1], "A caption."), prose(20, 2)]);
    let room = |said: Value| {
        let book = book(&doc, &plain(said), json!([]), folder.path());
        let [(_, room, _)] = book.pages.iter().flat_map(pictures).collect::<Vec<_>>()[..] else { panic!() };
        (room.width.round(), room.height.round())
    };
    // Half again as high as it is wide, where nothing is said.
    assert_eq!(room(json!({"wide": 0.5})), (130.0, 195.0));
    assert_eq!(room(json!({"wide": 0.5, "height": 80})), (130.0, 80.0));
    assert_eq!(room(json!({"wide": 0.5, "height": {"by": 15}})), (130.0, 210.0));
    // On its side it takes so much less of the width.
    assert_eq!(room(json!({"wide": 0.5, "height": 80, "turn": 90})), (87.0, 80.0));
    // What is turned takes no more of the width of the page than it may.
    let (width, height) = room(json!({"wide": 0.5, "height": 60, "turn": 30}));
    assert!(height == 60.0 && (width * 0.866 + height * 0.5 - 130.0).abs() < 1.0, "{width} {height}");
    // Higher than the page, it is made less, and the same part of it is seen.
    let (width, height) = room(json!({"height": 900}));
    assert!(height < 400.0 && (height / width - 900.0 / 260.0).abs() < 0.05, "{width} {height}");
}

#[test]
fn what_is_said_of_one_of_some_pictures_beside_each_other_is_said_of_that_alone() {
    let (folder, all) = gallery();
    let doc = of(vec![Block::Row { items: vec![figure(&all[0], "One."), figure(&all[0], "Other.")] }]);
    let said = json!({"showX": 1, "enlarged": 2, "height": 50, "tone": "grey"});
    let at = json!({"steps": [{"block": 0}, {"of": 2}]});
    let adjusted = json!([{"id": "1", "element": "e1", "on": "picture", "from": at, "said": said}]);
    let book = book(&doc, &plain(json!({})), adjusted, folder.path());
    let [(_, one, usual), (_, other, framed)] = &pictures(&book.pages[0])[..] else { panic!() };
    assert_eq!((usual.show, usual.enlarged, framed.show, framed.enlarged), ((0.5, 0.5), 1.0, (1.0, 0.5), 2.0));
    assert!((one.height - 124.0 * 2.0 / 3.0).abs() < 0.1 && other.height == 50.0, "{one:?} {other:?}");
    assert_eq!(told(&book, &[]).asleep, Vec::<String>::new());
}

#[test]
fn a_photograph_without_its_ground_is_seen_on_the_page_and_has_the_text_go_round_it() {
    // A pear on a white table, with a little noise, as a camera has it.
    let photograph = image::RgbImage::from_fn(1500, 1200, |x, y| {
        let (a, b) = ((f64::from(x) - 750.0) / 1500.0, (f64::from(y) - 600.0) / 1500.0);
        let wide = 0.17 + 0.16 * (b + 0.1).clamp(0.0, 0.3) * 2.0;
        let far = (a / wide).hypot((b - 0.02) / 0.36);
        let much = ((1.0 - far) * 60.0 + 0.5).clamp(0.0, 1.0);
        let noise = f64::from((x * 7919 + y * 104_729) % 7) - 3.0;
        let light = 1.0 - far * 0.45 + a;
        let of = |ink: f64| (250.0 + (ink * light - 250.0) * much + noise).round().clamp(0.0, 255.0) as u8;
        image::Rgb([of(190.0), of(200.0), of(60.0)])
    });
    let mut bytes = std::io::Cursor::new(Vec::new());
    photograph.write_to(&mut bytes, image::ImageFormat::Jpeg).unwrap();
    let as_file = bytes.get_ref().len();
    let folder = tempfile::tempdir().unwrap();
    let pear = keep(folder.path(), bytes.into_inner(), "jpg");
    let of = |more: Value| {
        let boxed = json!({"carries": {"element": "seen"}, "outer": -10, "top": 40, "width": 190, "height": 152, "away": 8, "order": 1});
        let mut page = json!({"width": 380, "height": 420, "outer": 40, "ground": "#c8d8e8", "boxes": {"seen": boxed}});
        page["boxes"]["text"] = json!({"columns": 1});
        let mut style = json!({"figure": {"transparent": "#fafafa", "tolerance": 0.06}});
        style["figure"].as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": page}, "styles": style}));
        let hidden = glaukopis_document::Section { depth: 1, ..section("seen", 1, "", vec![figure(&pear, "")]) };
        let doc = Document { sections: vec![section("e1", 1, "", vec![prose(330, 2)]), hidden], ..Document::default() };
        let book = book(&doc, &d, json!([]), folder.path());
        maps_are_right(&doc, &book);
        (book, d)
    };
    let narrowest = |book: &Book| {
        let there = source::all_put(std::slice::from_ref(&book.pages[0]));
        let lines = there.filter(|at| matches!(at.put.of, Of::Item(0)) && at.of.name.as_ref() == "text");
        let widths =
            lines.filter_map(|at| if let Stands::Line(line) = &at.put.what { Some(line.room.width) } else { None });
        widths.collect::<Vec<_>>()
    };
    let (whole, d) = of(json!({"transparent": null}));
    let (cleared, dc) = of(json!({}));
    // Beside the whole of it the lines are alike, and beside what is left of it each has as much as there is.
    let alike =
        |widths: Vec<f64>| widths.iter().map(|w| w.round() as i64).collect::<std::collections::BTreeSet<_>>().len();
    assert!(alike(narrowest(&whole)) <= 2 && alike(narrowest(&cleared)) > 5, "{:?}", narrowest(&cleared));
    // The file has its colours as a JPEG again, and what is seen of it beside them.
    let size = |book: &Book, d: &Design| written(&book.flow, &book.pages, d).len();
    let (as_it_was, now) = (size(&whole, &d), size(&cleared, &dc));
    assert!(now < as_it_was + as_file / 2, "{as_file} in its file, {as_it_was} and {now} in the PDF");
    put_to_look_at(&cleared.flow, &cleared.pages, &dc, "picture-cleared");
    let (grey, dg) = of(json!({"tone": "grey", "opacity": 0.6}));
    assert!(size(&grey, &dg) <= now);
    put_to_look_at(&grey.flow, &grey.pages, &dg, "picture-cleared-grey");
}

/// A picture with the id that a box names it by, `f`.
fn given(mut picture: Block) -> Block {
    match &mut picture {
        Block::Figure { id, .. } => *id = "f".into(),
        Block::Row { items } => items[0] = given(items[0].clone()),
        _ => {}
    }
    picture
}

#[test]
fn a_box_shows_the_part_of_a_picture_that_is_said_in_the_colours_that_are() {
    let (folder, all) = gallery();
    let boxed = json!({"picture": {"carries": {"figure": "f"}, "from": "page", "inner": 0, "outer": 0, "top": 0, "height": 100}});
    let d = design(json!({
        "pages": {"text": {"width": 300, "height": 440, "top": 120, "boxes": boxed}},
        "colours": {"accent": "#003c8c"},
        "styles": {"figure": {"showY": 0, "enlarged": 1.5, "tone": "ink", "ink": "@accent", "height": 30}}
    }));
    let book = book(&of(vec![given(figure(&all[1], "")), prose(10, 1)]), &d, json!([]), folder.path());
    let [(at, room, framed)] = &pictures(&book.pages[0])[..] else { panic!() };
    // The box says how high it is, and not the picture.
    assert_eq!((room.width, room.height, framed.show, framed.enlarged), (300.0, 100.0, (0.5, 0.0), 1.5));
    let ImageKind::Raster(image) = book.flow.picture_of(*at).unwrap().image.kind() else { panic!() };
    assert!(image.dynamic().to_rgba8().pixels().all(|p| p.0[..3] == [0, 60, 140]));
}

#[test]
fn a_picture_fills_its_box_also_where_that_is_asked_to_be_higher_or_lower_than_it_comes_to() {
    let (folder, all) = gallery();
    let shown = |more: Value| {
        let mut boxed = json!({"carries": {"figure": "f"}, "inner": 0, "top": 0, "width": 100, "away": 6});
        boxed.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let d = design(json!({"pages": {"text": {"width": 300, "height": 440, "boxes": {"picture": boxed}}}}));
        let doc = of(vec![given(figure(&all[1], "")), prose(10, 1)]);
        let book = book(&doc, &d, json!([]), folder.path());
        let there = book.pages[0].boxes.iter().find(|of| &*of.name == "picture").unwrap().room.height;
        let [(_, room, _)] = pictures(&book.pages[0])[..] else { panic!() };
        (there.round(), room.width.round(), room.height.round())
    };
    // Half again as high as it is wide.
    assert_eq!(shown(json!({})), (150.0, 100.0, 150.0));
    assert_eq!(shown(json!({"height": {"by": 15}})), (165.0, 100.0, 165.0));
    assert_eq!(shown(json!({"height": {"by": -50}})), (100.0, 100.0, 100.0));
    assert_eq!(shown(json!({"height": 165})), (165.0, 100.0, 165.0));
}

#[test]
fn a_picture_is_told_of_with_its_dots_and_the_names_of_its_colours() {
    let (folder, all) = gallery();
    let doc = of(vec![figure(&all[0], ""), figure(&all[2], "")]);
    let told = |said: Value, n: u32| {
        let book = book(&doc, &plain(said), json!([]), folder.path());
        look(&book, Kind::Picture, &[Step::Block(n)])
    };
    // Twelve hundred dots over 260 points.
    assert_eq!(told(json!({}), 0).dots, Some(332.0));
    assert_eq!(told(json!({"enlarged": 2}), 0).dots, Some(166.0));
    assert_eq!(told(json!({"width": 130}), 0).dots, Some(665.0));
    assert_eq!(told(json!({}), 1).dots, None, "a drawing has none");
    let usual = told(json!({}), 0);
    assert_eq!((usual.look["ink"].as_str(), usual.named.get("ink")), (Some("#000000"), Some(&"@text".to_owned())));
    assert_eq!((&usual.look["showX"], &usual.look["height"]), (&json!(0.5), &Value::Null));
    assert_eq!(told(json!({"ink": "#ff0000"}), 0).named.get("ink"), None);
}

#[test]
fn a_page_has_another_stamp_where_anything_is_said_of_its_picture() {
    let (folder, all) = gallery();
    let doc = of(vec![figure(&all[1], "")]);
    let stamp = |said: Value| {
        let book = book(&doc, &plain(said), json!([]), folder.path());
        (told(&book, &[]).pages[0].stamp, crate::tell::drawing::svg(&book.flow, &book.pages[0], &book.running[0]))
    };
    let all = [
        json!({"height": 100}),
        json!({"height": 100, "showY": 0}),
        json!({"height": 100, "showX": 0, "enlarged": 1.5}),
        json!({"height": 100, "enlarged": 1.5}),
        json!({"height": 100, "opacity": 0.4}),
        json!({"height": 100, "tone": "grey"}),
        json!({"height": 100, "tone": "ink"}),
        json!({"height": 100, "tone": "ink", "ink": "#aa0000"}),
        json!({"height": 100, "sideways": true}),
        json!({"height": 100, "transparent": "#142038", "tolerance": 0.2}),
    ]
    .map(stamp);
    for (n, one) in all.iter().enumerate() {
        assert!(all[..n].iter().all(|other| other.0 != one.0 && other.1 != one.1), "{n}");
    }
}

#[test]
fn a_grey_picture_is_grey_in_the_pdf_too() {
    let (folder, all) = gallery();
    let doc = of(vec![figure(&all[0], "")]);
    let spaces = |tone: &str| {
        let book = book(&doc, &plain(json!({"tone": tone})), json!([]), folder.path());
        let pdf = crate::tell::pdf::written(&book, &Default::default()).unwrap();
        let pdf = lopdf::Document::load_mem(&pdf).unwrap();
        let of = |object: &lopdf::Object| {
            let dict = &object.as_stream().ok()?.dict;
            let is_image = dict.get(b"Subtype").ok()?.as_name().ok()? == b"Image";
            let space = pdf.dereference(dict.get(b"ColorSpace").ok()?).ok()?.1;
            is_image.then(|| format!("{space:?}"))
        };
        // What is seen through is a picture of its own.
        pdf.objects.values().filter_map(of).collect::<Vec<_>>()
    };
    assert!(spaces("own").iter().any(|of| !of.contains("Gray")), "{:?}", spaces("own"));
    for tone in ["grey", "ink"] {
        let there = spaces(tone);
        assert!(!there.is_empty());
        for of in there.iter().filter(|of| !of.contains("Gray")) {
            // One that is told by a profile has one channel.
            let pdf_says = of.contains("ICCBased");
            assert!(pdf_says, "{tone}: {of}");
        }
    }
}

#[test]
fn the_words_in_a_drawing_are_in_the_pdf() {
    use sha2::Digest;
    let folder = tempfile::tempdir().unwrap();
    let svg = r##"<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><text x="10" y="40" font-family="no such font" font-size="30" fill="#aa3300">Nightjar</text></svg>"##;
    let hash: String = sha2::Sha256::digest(svg.as_bytes()).iter().map(|b| format!("{b:02x}")).collect();
    let stored = glaukopis_base::stored::path_for(&hash, "picture.svg");
    let file = glaukopis_base::stored::absolute(folder.path(), &stored).unwrap();
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, svg).unwrap();
    let doc = of(vec![figure(&(hash, "svg"), "")]);
    let book = book(&doc, &plain(json!({})), json!([]), folder.path());
    let pdf = crate::tell::pdf::written(&book, &Default::default()).unwrap();
    let words = lopdf::Document::load_mem(&pdf).unwrap().extract_text(&[1]).unwrap();
    // Each letter of it is put by itself.
    assert!(words.replace('\n', "").contains("Nightjar"), "{words:?}");
}

/// The thing that stands sideways on each page, and how much of the page its things take.
fn sideways(book: &Book) -> Vec<(usize, usize, Rect)> {
    let mut out = Vec::new();
    for (n, page) in book.pages.iter().enumerate() {
        for piece in page.boxes.iter().flat_map(|of| of.holds.pieces()) {
            let Some(item) = piece.filled.turned else { continue };
            let things = map::map(book, n).boxes.into_iter().flat_map(|of| of.things);
            let seen = things.filter(|thing| thing.turn != 0.0).map(|thing| seen_of(&thing));
            let room = seen.reduce(|a, b| a.with(&b)).unwrap();
            out.push((n, item, room));
            // Nothing but notes stands beside it, and those are upright.
            let others = piece.filled.things.iter().filter(|put| !piece.filled.is_turned(put));
            assert!(others.clone().all(|put| matches!(put.of, Of::Note { .. })), "{others:?}");
        }
    }
    out
}

/// What a thing takes of the page as it is seen: one that stands sideways is as wide as it is high.
fn seen_of(thing: &MapThing) -> Rect {
    let MapThing { x, y, width, height, .. } = *thing;
    let (cx, cy) = (x + width / 2.0, y + height / 2.0);
    Rect { x: cx - height / 2.0, y: cy - width / 2.0, width: height, height: width }
}

fn lines_on(page: &Page) -> usize {
    page.text().flat_map(|piece| &piece.filled.things).filter(is_text).count()
}

fn is_text(put: &&Put) -> bool {
    matches!(put.what, Stands::Line(_)) && matches!(put.of, Of::Item(_))
}

#[test]
fn what_stands_sideways_has_a_page_to_itself_and_the_text_goes_on_before_it() {
    let (folder, all) = gallery();
    for put_off in [true, false] {
        let d = plain(json!({"sideways": true, "putOff": put_off}));
        for before in [5, 90, 200, 260, 400] {
            let blocks = vec![prose(before, 1), figure(&all[0], "What it shows."), prose(150, 2), prose(150, 4)];
            let doc = of(blocks);
            let book = book(&doc, &d, json!([]), folder.path());
            nothing_is_lost(&book.flow, &book.pages);
            maps_are_right(&doc, &book);
            let [(on, _, room)] = sideways(&book)[..] else { panic!() };
            assert_eq!(lines_on(&book.pages[on]), 0, "{before}");
            // As large as the page lets it be, with what is said of it, between the margins.
            assert!((room.x - 20.0).abs() < 0.1 && (room.width - 260.0).abs() < 0.1, "{room:?}");
            assert!(room.y > 19.9 && room.foot() < 420.1 && room.height > 360.0, "{room:?}");
            // The page before it is full, or ends where the text does that is before it.
            let full = |n: usize| book.pages[n].text().map(|p| p.filled.height).fold(0.0, f64::max) > 370.0;
            assert!((0..on).all(|n| full(n) || (!put_off && n + 1 == on)), "{before} {put_off}");
        }
    }
}

#[test]
fn in_columns_it_goes_over_all_of_them() {
    let (folder, all) = gallery();
    let mut d = plain(json!({"sideways": true}));
    say(&mut d, json!({"width": 500, "boxes": {"text": {"columns": 2}}}));
    for before in [10, 300, 420] {
        let blocks = vec![prose(before, 1), figure(&all[1], "What it shows."), prose(300, 2), prose(300, 4)];
        let doc = of(blocks);
        let book = book(&doc, &d, json!([]), folder.path());
        nothing_is_lost(&book.flow, &book.pages);
        maps_are_right(&doc, &book);
        if sideways(&book).len() != 1 {
            super::page_tests::tell(&book.flow, &book.pages);
        }
        let [(on, _, room)] = sideways(&book)[..] else { panic!("{before}") };
        assert_eq!((lines_on(&book.pages[on]), book.pages[on].text().count()), (0, 1));
        assert!(room.x > 19.9 && room.x + room.width < 480.1, "{room:?}");
        // No hole is left in the columns before it.
        for page in &book.pages[..on] {
            let heights: Vec<f64> = page.text().map(|p| p.filled.height).collect();
            assert!(
                heights.len() == 2 && heights.iter().all(|high| *high > 360.0),
                "{before}: {heights:?} on {}",
                page.number
            );
        }
    }
}

#[test]
fn a_table_that_is_too_high_sideways_goes_on_so_on_the_next_page_with_its_notes() {
    let long = table(40, 5, |r, c| {
        let mut said = vec![text(&format!("{r}.{c} of it"))];
        if (r + c) % 13 == 5 {
            said.push(note(20, r));
        }
        said
    });
    let mut d = plain(json!({}));
    d.styles.entry("table".into()).or_default().insert("sideways".into(), true.into());
    for (by_line, above) in [(false, 30), (true, 300)] {
        if by_line {
            crate::read::reading_tests::call_by_lines(&mut d, 5);
        }
        let doc = of(vec![noted(above, 1, &[(9, 30), (20, 90)]), Block::Table(long.clone()), prose(200, 2)]);
        let book = book(&doc, &d, json!([]), Path::new("/none"));
        nothing_is_lost(&book.flow, &book.pages);
        maps_are_right(&doc, &book);
        let there = sideways(&book);
        // All parts of it are as wide as the first.
        assert!(there.iter().all(|one| (one.2.height - there[0].2.height).abs() < 0.5), "{there:?}");
        assert!(there.len() > 2 && there.windows(2).all(|two| two[0].0 + 1 == two[1].0), "{there:?}");
        for (on, _, room) in there {
            assert!(room.x > 19.9 && room.x + room.width < 280.1 && room.y > 19.9, "{room:?}");
            // The notes of a row stand on its page, under it.
            let notes = book.pages[on].text().flat_map(|p| p.filled.things.iter().map(move |put| (p.at(put).1, put)));
            let first = notes.filter(|(_, put)| matches!(put.of, Of::Note { .. })).map(|(y, _)| y);
            assert!(room.foot() < first.fold(421.0, f64::min), "{room:?}");
        }
    }
}

#[test]
fn one_of_two_beside_each_other_that_is_drawn_in_a_box_of_its_own_leaves_the_other_alone() {
    let (folder, all) = gallery();
    let two = given(Block::Row { items: vec![figure(&all[0], "One."), figure(&all[0], "Other.")] });
    let doc = of(vec![prose(10, 1), two, prose(10, 2)]);
    let said = json!({"carries": {"figure": "f"}, "outer": 0, "top": 300, "width": 100, "order": 1, "away": 6});
    let drawn = json!([{"id": "1", "element": "e1", "on": "box", "box": "x", "drawn": true, "said": said}]);
    let d = plain(json!({}));
    let there = book(&doc, &d, drawn.clone(), folder.path());
    maps_are_right(&doc, &there);
    // Pages that follow it are as those made from the start, also where the box is let go of again.
    let mut followed = book(&doc, &d, json!([]), folder.path());
    for adjusted in [drawn, json!([])] {
        let nearer: Nearer = serde_json::from_value(json!({ "adjusted": adjusted })).unwrap();
        followed.follow(read_whole(&doc, &d, &nearer, STYLE, Some(folder.path().into())));
        assert!(followed.pages == book(&doc, &d, adjusted, folder.path()).pages);
    }
    let map = map::map(&there, 0);
    let seen = |name: &str| {
        let of = map.boxes.iter().find(|of| of.name == name).unwrap();
        of.things.iter().find(|thing| thing.kind == Kind::Picture).cloned().unwrap()
    };
    let (alone, apart) = (seen("text"), seen("x"));
    assert_eq!((alone.place, apart.place), (at(&[Step::Block(1), Step::Of(2)]), at(&[Step::Block(1), Step::Of(0)])));
    // It is as wide as the text now, as one that was written alone, and the other as wide as its box.
    assert_eq!((alone.width, apart.width, apart.x), (260.0, 100.0, 180.0));
    assert_eq!(in_box(&there.flow, &there.pages[0], "x"), "One.");
    // Each is told of by its place, as it was.
    for of in [0, 2] {
        assert!(look(&there, Kind::Picture, &[Step::Block(1), Step::Of(of)]).dots.is_some());
    }
    assert_eq!(told(&there, &[]).asleep, Vec::<String>::new());
}

#[test]
fn what_a_box_carries_stands_upright_whatever_is_said_of_it() {
    let (folder, all) = gallery();
    let boxed = json!({"picture": {"carries": {"figure": "f"}, "outer": -90, "width": 80, "top": 0}});
    let mut d = plain(json!({"sideways": true}));
    say(&mut d, json!({"outer": 110, "width": 390, "boxes": boxed}));
    let book = book(&of(vec![given(figure(&all[1], "It is said.")), prose(30, 1)]), &d, json!([]), folder.path());
    assert_eq!((book.pages.len(), sideways(&book).len()), (1, 0));
    assert_eq!(in_box(&book.flow, &book.pages[0], "picture"), "It is said.");
}

#[test]
fn words_that_lead_to_what_stands_sideways_lead_to_where_it_is_seen() {
    use glaukopis_document::{Inline, RefForm};
    let (folder, all) = gallery();
    let shown = given(figure(&all[0], "It is said."));
    let target = Inline::refers("f", RefForm::Page);
    let doc = of(vec![glaukopis_document::fixtures::para(vec![text("See "), target, text(".")]), shown]);
    let book = book(&doc, &plain(json!({"sideways": true})), json!([]), folder.path());
    let there = map::find(&book, &Spot { place: at(&[Step::Block(2)]), at: 1 }, 1).unwrap();
    // At the right of the picture, and near its foot, where what is said of it begins.
    assert!(there.page == 2 && there.x > 260.0 && there.y > 380.0, "{there:?}");
    let pressed = crate::tell::drawing::pressed(&book.flow, &book.pages, &book.running);
    let typst::model::Destination::Position(to) = &pressed[0][0].1 else { panic!() };
    let picture = seen_of(
        map::map(&book, 1).boxes[0].things.iter().find(|thing| thing.kind == Kind::Picture).expect("the picture"),
    );
    let (x, y) = (to.point.x.to_pt(), to.point.y.to_pt());
    assert!(x > picture.x - 0.5 && x < picture.x + picture.width, "{x} {y} {picture:?}");
    assert!(y > picture.y - 0.5 && y < picture.foot() + 0.5, "{x} {y} {picture:?}");
}

fn at(steps: &[Step]) -> crate::read::reading::Place {
    crate::read::reading::Place { element: Some("e1".into()), steps: steps.to_vec() }
}

/// Pages with all of it, to be looked at: `GLAUKOPIS_PAGES=<folder>` says where they are put.
#[test]
fn pictures_to_look_at() {
    let (folder, all) = gallery();
    let shown = |which: usize, of: u8, side: Option<Stand>, caption: &str| {
        figure_with(&all[which], caption, |figure| {
            let Block::Figure { width, align, wrap, .. } = figure else { panic!() };
            (*width, *align, *wrap) = (of, side, side.map(|_| true));
        })
    };
    let names = ["Own", "Grey", "Blue", "Cut", "Drawn", "Beside"];
    let one = |n: usize| {
        let blocks = match n {
            3 => vec![
                prose(60, 1),
                shown(1, 45, Some(Stand::Right), "The upper part of it."),
                prose(120, 2),
                shown(1, 100, None, "A strip of it, as wide as the text."),
                prose(60, 3),
            ],
            4 => vec![prose(30, 1), shown(2, 50, None, "The sun."), prose(30, 2), shown(3, 40, None, "The moon.")],
            5 => vec![
                prose(60, 4),
                Block::Row { items: vec![shown(0, 100, None, "The one."), shown(1, 100, None, "The other.")] },
                prose(60, 5),
            ],
            _ => vec![prose(40, n), shown(0, 100, None, "Waves over hills."), prose(60, n + 1)],
        };
        section(names[n], 1, names[n], blocks)
    };
    let doc = Document { sections: (0..6).map(one).collect(), ..Default::default() };
    let page =
        json!({"width": 380, "height": 560, "outer": 40, "inner": 40, "top": 40, "foot": 40, "ground": "#f6efdc"});
    let d = design(json!({
        "pages": {"text": page}, "colours": {"accent": "#1d4e89"}, "uses": {"level-1": {"begins": "page"}}
    }));
    let said = json!({
        "Grey": {"styles/figure/tone": "grey"},
        "Blue": {"styles/figure/tone": "ink", "styles/figure/ink": "@accent"},
        "Cut": {"styles/figure/height": 90, "styles/figure/showY": 0.1, "styles/figure/enlarged": 1.2},
        "Drawn": {"styles/figure/tone": "ink", "styles/figure/ink": "@accent"},
        "Beside": {"styles/figure/height": 120, "styles/figure/corners": 8, "styles/figure/tone": "ink"},
    });
    let nearer: Nearer = serde_json::from_value(json!({ "within": said })).unwrap();
    let all_of_it = Book::new(read_whole(&doc, &d, &nearer, STYLE, Some(folder.path().into())), d.clone());
    nothing_is_lost(&all_of_it.flow, &all_of_it.pages);
    maps_are_right(&doc, &all_of_it);
    look_at(&all_of_it.flow, &all_of_it.pages, &d, "said-of-pictures");

    let wide = table(24, 7, |r, c| {
        let said = match (r, c) {
            (0, _) => ["Year", "Where it was found", "By whom", "Owls", "Nests", "Young", "What was said"][c].into(),
            (_, 0) => (1890 + r).to_string(),
            (_, 1 | 2 | 6) => ["At the shore", "In the old barn by the sea", "Over the hills"][(r * c) % 3].into(),
            _ => (r * 37 * c % 1000).to_string(),
        };
        if (r, c) == (7, 4) { vec![text(&said), note(16, 1)] } else { vec![text(&said)] }
    });
    for columns in [1, 2] {
        let mut d = d.clone();
        d.styles
            .entry("table".into())
            .or_default()
            .extend(json!({"sideways": true, "stretch": true, "otherGround": "#e9dfc4"}).as_object().unwrap().clone());
        d.styles.entry("figure".into()).or_default().insert("sideways".into(), true.into());
        say(
            &mut d,
            json!({"ground": "#ffffff", "width": if columns == 1 { 380 } else { 440 }, "boxes": {"text": {"columns": columns}}}),
        );
        let doc = of(vec![
            noted(120, 1, &[(30, 20)]),
            Block::Table(wide.clone()),
            prose(160, 2),
            prose(60, 4),
            shown(0, 100, None, "Waves over hills, as wide as the page is high."),
            prose(200, 3),
        ]);
        let book = book(&doc, &d, json!([]), folder.path());
        nothing_is_lost(&book.flow, &book.pages);
        maps_are_right(&doc, &book);
        look_at(&book.flow, &book.pages, &d, &format!("sideways-{columns}"));
        look_at_maps(&book, &format!("sideways-{columns}"));
    }
}

#[test]
fn a_row_that_is_divided_sideways_keeps_its_width_and_the_notes_have_what_it_leaves() {
    let mut d = plain(json!({}));
    d.styles.entry("table".into()).or_default().extend(json!({"sideways": true}).as_object().unwrap().clone());
    let mut within = 0;
    for long in (20..140).step_by(12) {
        // High rows, with a note now and then that takes much of the page where the rest of a row stands.
        let grid = table(9, 3, |r, c| {
            let words = vec!["shore"; if c == 1 && r > 0 { 190 } else { 4 }].join(" ");
            let mut said = vec![text(&words)];
            if c == 1 && r % 2 == 1 {
                said.push(note(long, r));
            }
            said
        });
        let book = book(&of(vec![Block::Table(grid), prose(60, 2)]), &d, json!([]), Path::new("/none"));
        nothing_is_lost(&book.flow, &book.pages);
        for (on, _, room) in sideways(&book) {
            assert!(room.y > 19.9 && room.foot() < 420.1, "{long}: {room:?} on {on}");
            let next = &book.pages[on].next;
            within += usize::from([&next.at].into_iter().chain(&next.put_off).any(|at| at.carry.heights > 0));
        }
    }
    assert!(within > 5, "{within} pages ended within a row");
}
