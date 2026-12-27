//! Images in the cells of a table: how wide they are, what goes along with
//! them, what is said of them, and one that is taken out of its cell.

use std::collections::BTreeSet;
use std::path::Path;

use serde_json::{Value, json};

use super::grounds_tests::kept;
use super::page_tests::{STYLE, design, figure, figure_with, gallery, in_box, nothing_is_lost};
use crate::read::adjusting::{Adjusted, Nearer};
use crate::read::design::Design;
use crate::read::picture::Framed;
use crate::read::reading::{Place, Step};
use crate::read::reading_tests::{of, read_whole};
use crate::read::sheet::Rect;
use crate::set::book::Book;
use crate::set::flow::{Of, Put, Stands};
use crate::set::flow_tests::prose;
use crate::set::paging::Page;
use crate::set::source::{self, Kind, Spot};
use crate::tell::map::{self, Asked, LookTold, MapCell};
use crate::tell::map_tests::{look_at_maps, maps_are_right};
use crate::tell::on_pages::tell;
use crate::tell::told::told;
use glaukopis_document::fixtures::{captioned, count, loose, para, text};
use glaukopis_document::{Block, Cell, Document, Inline, RefForm, Stand, Table};

/// A page of 260 by 400 within its margins, with tables that have no lines and no room in their cells but at their sides.
fn plain(more: Value) -> Design {
    let mut styles =
        json!({"cell": {"size": 8, "lineSpacing": 10}, "table": {"cellRoom": 2, "cellSides": 5, "lines": ""}});
    styles.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    design(json!({"pages": {"text": {"width": 300, "height": 440, "outer": 20}}, "styles": styles}))
}

fn cell(content: Vec<Block>) -> Cell {
    Cell { content: loose(content), ..Cell::default() }
}

fn words(of: &str) -> Block {
    para(vec![text(of)])
}

fn table(rows: Vec<Vec<Cell>>) -> Block {
    Block::Table(Table { id: "t".into(), rows, ..Table::default() })
}

fn book(doc: &Document, design: &Design, adjusted: Value, folder: &Path) -> Book {
    let nearer: Nearer = serde_json::from_value(json!({ "adjusted": adjusted })).unwrap();
    let book = Book::new(read_whole(doc, design, &nearer, STYLE, Some(folder.into())), design.clone());
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(doc, &book);
    book
}

/// What is said by hand of the image that is the first thing in a cell of the first table.
fn of_image(row: u32, nth: u32, said: Value) -> Value {
    let from = json!({"steps": [{"block": 0}, {"cell": [row, nth]}, {"block": 0}]});
    json!([{"id": "1", "element": "e1", "on": "picture", "from": from, "said": said}])
}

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

/// The cells of the first table that stands on a page.
fn cells(book: &Book, page: usize) -> Vec<MapCell> {
    let things = map::map(book, page).boxes.into_iter().flat_map(|of| of.things);
    things.filter_map(|thing| thing.cells).next().unwrap()
}

fn at(steps: &[Step]) -> Place {
    Place { element: Some("e1".into()), steps: steps.to_vec() }
}

fn look(book: &Book, steps: &[Step]) -> LookTold {
    let spot = Spot { place: at(steps), at: 0 };
    let asked = Asked { kind: Kind::Picture, style: "figure".into(), spot, letter: false, to: None, cell: None };
    map::look(book, &asked).unwrap()
}

#[test]
fn an_image_in_a_cell_is_as_wide_as_that_and_its_row_as_high_as_it_needs() {
    let (folder, all) = gallery();
    // Half again as high as it is wide.
    let image = |caption: &str| figure(&all[1], caption);
    let row = |image: Block| vec![cell(vec![image]), cell(vec![words("An owl")]), cell(vec![words("1888")])];
    let doc = of(vec![table(vec![row(image("What it shows.")), row(image(""))])]);
    let made = book(&doc, &plain(json!({})), json!([]), folder.path());
    let [(_, first, _), (_, second, _)] = &pictures(&made.pages[0])[..] else { panic!() };
    let cells = cells(&made, 0);
    // Of three columns it has a third of the room, and the others what their words need.
    assert!((cells[0].width - 260.0 / 3.0).abs() < 0.1, "{cells:?}");
    assert!(cells[1].width < 50.0 && cells[2].width < 50.0, "{cells:?}");
    // It fills its cell: there is no room at the side of the table itself.
    assert!((first.width - (cells[0].width - 5.0)).abs() < 0.1 && (first.height - first.width * 1.5).abs() < 0.1);
    assert!((first.x, first.width, first.height) == (second.x, second.width, second.height));
    // With its caption under it the row is higher by that, and without so high as the image is.
    assert!((cells[3].height - second.height - 4.0).abs() < 0.1, "{cells:?} {second:?}");
    let caption = made.pages[0].text().flat_map(|piece| &piece.filled.things).find(|put| {
        matches!(put.what, Stands::Line(_)) && made.flow.in_cell_of(put.of).is_some_and(|item| item.kind == "caption")
    });
    let base = caption.unwrap().y + 20.0;
    assert!(base > first.foot() + 6.0 && base < second.y - 2.0, "{base} {first:?} {second:?}");
}

#[test]
fn what_is_said_of_an_image_in_a_cell_holds_there_and_no_width_is_past_the_cell() {
    let (folder, all) = gallery();
    let doc = of(vec![table(vec![vec![cell(vec![figure(&all[0], "")]), cell(vec![words("An owl")])]])]);
    let steps = [Step::Block(0), Step::Cell(0, 0), Step::Block(0)];
    let made = |said: Value| book(&doc, &plain(json!({})), of_image(0, 0, said), folder.path());
    let one = |book: &Book| pictures(&book.pages[0])[0].clone();
    let usual = made(json!({}));
    let (_, room, framed) = one(&usual);
    assert!((room.width - 125.0).abs() < 0.1 && framed == Framed::default(), "{room:?}");
    assert_eq!(told(&usual, &[]).asleep, Vec::<String>::new());

    let other =
        made(json!({"width": 60, "height": 60, "shape": "round", "opacity": 0.5, "corners": 4, "tone": "grey"}));
    let (_, small, framed) = one(&other);
    assert_eq!((small.width, small.height, framed.opacity, framed.corners), (60.0, 60.0, 0.5, 4.0));
    assert_eq!(framed.shape, crate::read::shapes::Shape::Round);
    // The column is as wide as it then needs, and what is said is told, with how many dots there are.
    assert!((cells(&other, 0)[0].width - 65.0).abs() < 0.2, "{:?}", cells(&other, 0));
    let told_of = look(&other, &steps);
    assert_eq!((&told_of.look["opacity"], &told_of.look["width"]), (&json!(0.5), &json!(60.0)));
    assert!(told_of.dots.is_some_and(|dots| dots > look(&usual, &steps).dots.unwrap()));
    assert_ne!(told(&usual, &[]).pages[0].stamp, told(&other, &[]).pages[0].stamp);

    // Wider than there is room for, it takes what there is beside the words of the other.
    let (_, wide, _) = one(&made(json!({"width": 900})));
    assert!(wide.width > 180.0 && wide.foot() < 420.0 && wide.x + wide.width < 280.0, "{wide:?}");
    // How wide the letters of its cell are is nothing to it.
    let wide = json!([{"id": "1", "element": "e1", "on": "table", "from": {"steps": [{"block": 0}]}, "said": {"row-1:width": 0.8}}]);
    assert_eq!(one(&book(&doc, &plain(json!({})), wide, folder.path())).1.height, room.height);
    // And what is said of all images holds for it too.
    let d = plain(json!({"figure": {"wide": 0.5, "align": "end"}}));
    let (_, half, _) = one(&book(&doc, &d, json!([]), folder.path()));
    // It stands at the right of its cell, which has the half of the room, as the table stands in the middle.
    assert!((half.width - 62.5).abs() < 0.1 && (half.x - room.x - 62.5).abs() < 0.1, "{half:?} {room:?}");
}

#[test]
fn a_caption_stands_where_that_is_said_and_no_page_ends_between_the_two() {
    let (folder, all) = gallery();
    let rows = |caption: &str| {
        let row =
            |n: usize| vec![cell(vec![words(&format!("Row {n}")), figure(&all[0], caption)]), cell(vec![prose(40, n)])];
        (0..6).map(row).collect::<Vec<_>>()
    };
    let doc =
        of(vec![prose(60, 1), table(rows("What it shows, in so many words that they take two lines.")), prose(30, 2)]);
    for side in ["under", "over", "on", "beside"] {
        let d = plain(json!({"figure": {"captionAt": side, "captionRoom": 4}}));
        let made = book(&doc, &d, json!([]), folder.path());
        assert!(made.pages.len() > 2);
        let mut seen = 0;
        for page in &made.pages {
            let things: Vec<&Put> = page.text().flat_map(|piece| &piece.filled.things).collect();
            for put in things.iter().filter(|put| matches!(put.what, Stands::Picture { .. })) {
                let (Of::Cell { item, nth }, Stands::Picture { height, .. }) = (put.of, &put.what) else { panic!() };
                let of = Of::Cell { item, nth: nth + 1 };
                let lines: Vec<f64> = things.iter().filter(|p| p.of == of).map(|p| p.y - put.y).collect();
                assert_eq!(lines.len(), 2, "{side}: {lines:?}");
                match side {
                    "over" => assert!(lines[1] < 0.0, "{lines:?}"),
                    "on" => assert!(lines[0] > height / 2.0 && lines[1] < *height, "{lines:?} {height}"),
                    _ => assert!(lines[0] > height + 4.0, "{lines:?} {height}"),
                }
                seen += 1;
            }
        }
        assert_eq!(seen, 6);
    }
}

#[test]
fn an_image_can_be_taken_out_of_its_cell_and_put_back() {
    let (folder, all) = gallery();
    let image = || {
        figure_with(&all[0], "", |figure| {
            if let Block::Figure { id, .. } = figure {
                *id = "f".into();
            }
        })
    };
    let said = vec![text("Figure "), count("", "1"), text(". Its caption.")];
    let first = vec![cell(vec![captioned(image(), said)]), cell(vec![words("An owl")])];
    let row = |n: usize| vec![cell(vec![words(&format!("Row {n}"))]), cell(vec![prose(70, n)])];
    let point = |form: RefForm| Inline::refers("f", form);
    let see = para(vec![point(RefForm::Full), text(" on "), point(RefForm::Page)]);
    let all_rows = (0..8).map(row).chain([first]).collect();
    let doc = of(vec![see, table(all_rows), prose(10, 2)]);
    let d = plain(json!({}));
    let place = at(&[Step::Block(1), Step::Cell(8, 0), Step::Block(0)]);
    let usual = book(&doc, &d, json!([]), folder.path());
    let on = usual.pages.iter().position(|page| !pictures(page).is_empty()).unwrap();
    assert!(on > 0, "the table goes on over pages");
    // What points to it says the page of its row, and one who goes to it comes there.
    let said = crate::set::flow_tests::words(&usual.flow, &usual.pages[0]);
    assert!(said.iter().any(|line| line.starts_with("Figure 1 on ")), "{said:?}");
    let found = map::find(&usual, &Spot { place: place.clone(), at: 0 }, 1).unwrap();
    assert_eq!(found.page, on + 1);

    let said = json!({"carries": {"figure": "f"}, "outer": 0, "top": 300, "width": 100, "order": 1, "away": 6});
    let drawn = json!([{"id": "1", "element": "e1", "on": "box", "box": "x", "drawn": true, "said": said}]);
    let there = book(&doc, &d, drawn.clone(), folder.path());
    // On the page that the text comes to where it was written.
    let its = there.pages.iter().find(|page| page.boxes.iter().any(|of| &*of.name == "x")).unwrap();
    assert_eq!(in_box(&there.flow, its, "x"), "Figure 1. Its caption.");
    let all: Vec<_> = there.pages.iter().flat_map(pictures).collect();
    assert!(matches!(all[..], [(Of::Picture { .. }, ..)]), "{all:?}");
    // The cell is there, with nothing in it.
    let last = there
        .pages
        .iter()
        .rposition(|page| page.text().any(|p| p.filled.things.iter().any(|put| matches!(put.of, Of::Cell { .. }))));
    assert!(cells(&there, last.unwrap()).iter().any(|cell| cell.at == (8, 0)));
    // Let go of again, the pages are as they were.
    let mut followed = there;
    let nearer = Nearer::default();
    followed.follow(read_whole(&doc, &d, &nearer, STYLE, Some(folder.path().into())));
    assert!(followed.pages == usual.pages);
}

#[test]
fn an_image_whose_row_no_page_has_room_for_is_made_smaller_where_images_are() {
    let (folder, all) = gallery();
    // Half again as high as it is wide: across the whole text that is as high as the page alone.
    let head = |of: &str| Cell { header: true, ..cell(vec![words(of)]) };
    let seen = |n: usize| cell(vec![figure(&all[1], if n == 0 { "What it shows." } else { "" })]);
    let rows = vec![vec![head("What was seen")], vec![seen(0)], vec![seen(1)], vec![cell(vec![prose(20, 1)])]];
    let doc = of(vec![prose(30, 1), captioned(table(rows), vec![text("Its caption.")]), prose(30, 2)]);
    let on = |figure: Value| book(&doc, &plain(json!({"figure": figure})), json!([]), folder.path());
    let made = on(json!({}));
    let shown: Vec<_> = made.pages.iter().map(pictures).collect();
    assert_eq!(shown.iter().map(Vec::len).collect::<Vec<_>>()[..3], [0, 1, 1]);
    for (_, room, _) in shown.iter().flatten() {
        // It keeps its form, and stands within its page with the head over it.
        assert!(room.foot() < 420.1 && (room.height / room.width - 1.5).abs() < 0.01, "{room:?}");
        assert!(room.height > 300.0 && room.width < 250.0, "{room:?}");
    }
    let trouble =
        |book: &Book| told(book, &[]).trouble.iter().any(|one| matches!(one, crate::tell::told::Trouble::Past { .. }));
    assert!(!trouble(&made));
    // Where images are not made smaller to fit, it stands past the foot, which is told.
    let past = on(json!({"fits": false}));
    assert!(
        past.pages.iter().flat_map(pictures).all(|(_, room, _)| (room.width - 260.0).abs() < 0.1) && trouble(&past)
    );
}

/// Tables with images, to be looked at: `GLAUKOPIS_PAGES=<folder>` says where they are put.
#[test]
fn images_in_cells_to_look_at() {
    let (folder, all) = gallery();
    let head = |of: [&str; 3]| of.map(|of| Cell { header: true, ..cell(vec![words(of)]) }).to_vec();
    let row = |n: usize, caption: &str, long: usize| {
        vec![cell(vec![figure(&all[n], caption)]), cell(vec![prose(long, n)]), cell(vec![words("1888")])]
    };
    let rows = vec![
        head(["What was seen", "What was said of it", "Year"]),
        row(0, "A sky.", 30),
        row(1, "", 12),
        row(2, "The sun, as it stood over the shore.", 60),
        row(3, "", 5),
    ];
    let of_images = |across: usize| {
        let one = |n: usize| Cell { align: Some(Stand::Center), ..cell(vec![figure(&all[n % 4], "Its caption.")]) };
        (0..2).map(|r| (0..across).map(|c| one(r * across + c)).collect()).collect::<Vec<Vec<Cell>>>()
    };
    let doc = of(vec![prose(20, 1), table(rows), prose(20, 2), table(of_images(4)), prose(10, 3), table(of_images(2))]);
    let d = plain(json!({"figure": {"captionRoom": 3}, "table": {"lines": "top head foot rows", "cellRoom": 3}}));
    let from = |row: u32, nth: u32| json!({"steps": [{"block": 3}, {"cell": [row, nth]}, {"block": 0}]});
    let adjusted = json!([
        {"id": "0", "element": "e1", "on": "table", "from": {"steps": [{"block": 3}]}, "said": {"cell-1-3:ground": "#e8efe4"}},
        {"id": "1", "element": "e1", "on": "picture", "from": from(0, 0), "said": {"shape": "round", "height": 50}},
        {"id": "2", "element": "e1", "on": "picture", "from": from(0, 1), "said": {"opacity": 0.4, "corners": 8}},
        {"id": "3", "element": "e1", "on": "picture", "from": from(0, 2), "said": {"border": "#8a1c1c", "borderWidth": 1, "inset": 4}},
        {"id": "4", "element": "e1", "on": "picture", "from": from(1, 0), "said": {"turn": 20}}
    ]);
    let made = book(&doc, &d, adjusted.clone(), folder.path());
    // Each is told by the page that it acts on.
    let mut pages = told(&made, &[]);
    tell(&mut pages, &made, &serde_json::from_value::<Vec<Adjusted>>(adjusted).unwrap());
    let acting: Vec<&str> = pages.pages.iter().flat_map(|page| &page.adjusted).map(String::as_str).collect();
    assert_eq!(BTreeSet::from_iter(acting), ["0", "1", "2", "3", "4"].into());
    kept(&made, "images-in-cells");
    look_at_maps(&made, "images-in-cells");
    assert_eq!(made.pages.iter().flat_map(pictures).count(), 16);
}

#[test]
fn how_wide_the_letters_of_the_text_are_is_nothing_to_an_image_or_a_table() {
    let (folder, all) = gallery();
    let row = |of: [&str; 2]| of.map(|of| cell(vec![words(of)])).to_vec();
    let doc = of(vec![figure(&all[0], ""), table(vec![row(["Place", "Depth"]), row(["Deepwater", "140"])])]);
    let made = |styles: Value| book(&doc, &plain(styles), json!([]), folder.path());
    let of_it = |book: &Book| (pictures(&book.pages[0])[0].1.clone(), cells(book, 0).iter().map(|c| c.width).collect());
    let usual: (Rect, Vec<f64>) = of_it(&made(json!({})));
    assert_eq!(of_it(&made(json!({"text": {"width": 1.05}}))), usual);
    // How wide an image is itself is said in its own style.
    let own = of_it(&made(json!({"text": {"width": 1.05}, "figure": {"width": 60}})));
    assert_eq!((own.0.width, own.1), (60.0, usual.1));
}
