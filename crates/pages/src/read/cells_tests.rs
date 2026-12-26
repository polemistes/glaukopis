//! What is said of the columns, the rows and the cells of a table; a table
//! that is kept together; and a formula whose number stands where the line begins.

use std::sync::Arc;

use serde_json::{Value, json};

use super::adjusting::Nearer;
use super::design::Design;
use super::reading::{Place, Step};
use super::reading_tests::{of, read_whole, section};
use super::settings::Look;
use crate::page_tests::{STYLE, nothing_is_lost, pieces};
use crate::set::book::Book;
use crate::set::flow::{Of, Put, Stands};
use crate::set::flow_tests::{look_at, prose, say, small};
use crate::set::source::{Kind, Spot};
use crate::set::table_tests::table;
use crate::tell::map::{self, Asked, LookTold, MapCell, MapThing};
use crate::tell::map_tests::maps_are_right;
use crate::tell::told::told;
use glaukopis_document::fixtures::{captioned, count, text};
use glaukopis_document::{Block, Document, Stand, Table};

fn design(of_table: Value) -> Design {
    // A chapter begins a page, as the plain design had it when these were written.
    let styles = json!({
        "text": {"size": 10, "lineSpacing": 14},
        "cell": {"size": 8, "lineSpacing": 10},
        "heading-1": {"begins": "page"}
    });
    let mut design = small(300.0, 360.0, styles);
    design.colours.insert("accent".into(), "#8a1c1c".into());
    design.styles.entry("table".into()).or_default().extend(of_table.as_object().unwrap().clone());
    design
}

fn book(doc: &Document, design: &Design, said: Value) -> Book {
    let at = json!({"steps": [{"block": 0}]});
    let adjusted = json!([{"id": "1", "element": "e1", "on": "table", "from": at, "said": said}]);
    let nearer: Nearer = serde_json::from_value(json!({ "adjusted": adjusted })).unwrap();
    let book = Book::new(read_whole(doc, design, &nearer, STYLE, None), design.clone());
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(doc, &book);
    book
}

const WORDS: [&str; 4] = ["An owl", "12.5", "3.75", "104"];

/// Three rows under one of headings.
fn owls() -> Table {
    table(3, 4, |r, c| vec![text(if r == 0 { ["What", "So many", "More", "All"][c] } else { WORDS[(c * r) % 4] })])
}

fn things(book: &Book, page: usize, kind: Kind) -> Vec<MapThing> {
    map::map(book, page).boxes.into_iter().flat_map(|of| of.things).filter(|thing| thing.kind == kind).collect()
}

fn cells(book: &Book) -> Vec<MapCell> {
    things(book, 0, Kind::Table)[0].cells.clone().unwrap()
}

/// How the text of a cell is set, and where its words begin.
fn set(book: &Book, row: u32, nth: u32) -> (Arc<Look>, f64, f64) {
    let is = |put: &&Put| {
        let there = book.flow.in_cell_of(put.of);
        matches!(put.what, Stands::Line(_)) && there.is_some_and(|i| i.place.steps.contains(&Step::Cell(row, nth)))
    };
    let mut puts = pieces(&book.pages[0]).flat_map(|(_, piece)| piece.filled.things.iter().map(move |p| (piece, p)));
    let (piece, put) = puts.find(|(_, put)| is(put)).unwrap();
    let Stands::Line(line) = &put.what else { unreachable!() };
    let set = book.flow.text(put.of).unwrap().set(line);
    (book.flow.block(put.of).look.clone(), piece.at(put).0 + set.start, set.width)
}

#[test]
fn what_is_said_of_a_part_of_a_table_is_said_of_the_text_in_it() {
    let doc = of(vec![Block::Table(owls())]);
    let book = book(
        &doc,
        &design(json!({"column-2:weight": 600, "row-3:size": {"by": 1}})),
        json!({"row-3:italic": true, "cell-3-2:weight": 400, "cell-3-2:size": {"by": 1}, "cell-1-1:colour": "#123456"}),
    );
    assert_eq!(told(&book, &[]).asleep, Vec::<String>::new());
    let of = |row: u32, nth: u32| {
        let look = set(&book, row, nth).0;
        (look.size, look.weight, look.italic)
    };
    assert_eq!((of(1, 0), of(1, 1), of(0, 1)), ((8.0, 400, false), (8.0, 600, false), (8.0, 600, false)));
    assert_eq!((of(2, 0), of(2, 1), of(2, 2)), ((9.0, 400, true), (10.0, 400, true), (9.0, 400, true)));
    assert_eq!((set(&book, 0, 0).0.colour.as_str(), set(&book, 0, 1).0.colour.as_str()), ("#123456", "#000000"));
}

#[test]
fn how_the_writer_said_that_a_cell_stands_holds_unless_the_page_says_otherwise() {
    let mut of_all = owls();
    of_all.rows[1][1].align = Some(Stand::Right);
    let doc = of(vec![Block::Table(of_all)]);
    let align = |design: Value, said: Value| {
        let book = book(&doc, &self::design(design), said);
        [1, 2].map(|row| serde_json::to_value(set(&book, row, 1).0.align).unwrap())
    };
    let middle = json!({"column-2:align": "middle"});
    assert_eq!(align(json!({}), json!({})), ["end", "start"]);
    assert_eq!(align(middle.clone(), json!({})), ["end", "middle"], "what the type says holds not over the writer");
    assert_eq!(align(json!({}), middle), ["middle", "middle"]);
}

#[test]
fn a_cell_has_a_ground_a_border_and_room_of_its_own_and_they_are_not_of_its_text() {
    let doc = of(vec![Block::Table(owls())]);
    let usual = cells(&book(&doc, &design(json!({})), json!({})));
    let said = json!({
        "cell-2-2:ground": "@accent", "cell-2-2:insetTop": 9, "cell-2-2:insetStart": {"by": 4},
        "column-4:border": "#000000", "column-4:borderSides": "start"
    });
    let book = book(&doc, &design(json!({})), said);
    let now = cells(&book);
    // So much higher its row is, and no other.
    let high = |cells: &[MapCell], row: usize| cells[row * 4].height;
    assert!((high(&now, 1) - high(&usual, 1) - 6.5).abs() < 0.02 && high(&now, 2) == high(&usual, 2));
    let things = pieces(&book.pages[0]).flat_map(|(_, piece)| piece.filled.things.iter().map(move |put| (piece, put)));
    let panels = things.filter_map(|(piece, put)| match &put.what {
        Stands::Panel { width, look, .. } => Some(((piece.at(put).0, piece.at(put).1, *width), look)),
        _ => None,
    });
    let near = |a: f64, b: f64| (a - b).abs() < 0.3;
    let (grounds, borders): (Vec<_>, Vec<_>) = panels.partition(|(_, look)| look.ground.is_some());
    let [(ground, look)] = grounds[..] else { panic!("{grounds:?}") };
    let cell = &now[5];
    assert!(near(ground.0, cell.x) && near(ground.1, cell.y) && near(ground.2, cell.width));
    assert_eq!(look.ground.as_deref(), Some("#8a1c1c"));
    assert_eq!(borders.len(), 4);
    assert!(borders.iter().zip(now.iter().skip(3).step_by(4)).all(|((border, _), cell)| near(border.0, cell.x)));
    // The text in it has neither.
    let (look, x, _) = set(&book, 1, 1);
    assert_eq!((look.ground.clone(), look.inset_top), (None, None));
    // Where a cell at the side of the table has a ground there is room there too, and not at the other side.
    assert!((x - cell.x - 10.0).abs() < 1.0, "{x} {cell:?}");
    let first = |said: Value| {
        let book = self::book(&doc, &design(json!({})), said);
        set(&book, 1, 0).1 - cells(&book)[4].x
    };
    let there = [json!({}), json!({"cell-2-2:ground": "#eeeeee"}), json!({"cell-3-1:ground": "#eeeeee"})].map(first);
    assert!(there[0].abs() < 1.0 && there[1].abs() < 1.0 && (there[2] - 6.0).abs() < 1.0, "{there:?}");
}

#[test]
fn a_row_is_as_high_as_it_is_said_to_be_and_what_is_in_its_cells_stands_where_that_is_said() {
    let doc = of(vec![Block::Table(owls())]);
    let of_table = |said: Value| book(&doc, &design(json!({})), said);
    let high = |book: &Book| -> Vec<f64> { cells(book).iter().step_by(4).map(|cell| cell.height).collect() };
    let usual = high(&of_table(json!({})));
    let fixed = high(&of_table(json!({"row-3:height": 40})));
    assert_eq!(fixed, [usual[0], usual[1], 40.0, usual[3]]);
    let asked = high(&of_table(json!({"row-3:height": {"by": 5}})));
    assert!((asked[2] - usual[2] - 5.0).abs() < 0.02, "{asked:?}");
    // It is never lower than what is in it.
    assert_eq!(high(&of_table(json!({"row-3:height": 2}))), usual);

    let book = of_table(json!({"row-3:height": 40, "cell-3-1:stands": "end", "column-2:stands": "middle"}));
    let all = things(&book, 0, Kind::Text);
    let down = |nth: u32| {
        let of = all.iter().find(|thing| thing.place.steps.contains(&Step::Cell(2, nth))).unwrap();
        let cell = cells(&book).into_iter().find(|cell| cell.at == (2, nth)).unwrap();
        (of.y - cell.y, cell.y + cell.height - of.y - of.height)
    };
    let (foot, middle, top) = (down(0), down(1), down(2));
    assert!(foot.1 < 5.0 && foot.0 > 25.0 && top.0 < 5.0 && top.1 > 25.0, "{foot:?} {top:?}");
    assert!((middle.0 - middle.1).abs() < 3.0, "{middle:?}");
}

#[test]
fn figures_are_lined_up_by_their_sign() {
    let figures = ["Share", "1.5", "112.25", "7", "0.125 %", "–", "43.0"];
    let of_all = table(6, 2, |r, c| vec![text(if c == 0 { "An owl" } else { figures[r] })]);
    let doc = of(vec![Block::Table(of_all)]);
    let of_table = |align: &str| {
        book(
            &doc,
            &design(json!({})),
            json!({"column-2:point": ".", "column-2:align": align, "column-2:columnWidth": 90}),
        )
    };
    let mut before = 0.0;
    for align in ["start", "middle", "end"] {
        let book = of_table(align);
        let at = |row: u32, words: &str| {
            let (look, x, _) = set(&book, row, 1);
            let wide = |of: &str| {
                let mut ready = super::ready::Ready::new(look.clone());
                ready.words(of, &look, 0);
                crate::set::blocks::Single::of(ready.done()).width
            };
            x + wide(words)
        };
        let signs = [at(1, "1"), at(2, "112"), at(3, "7"), at(4, "0"), at(6, "43")];
        assert!(signs.iter().all(|x| (x - signs[0]).abs() < 0.2), "{align}: {signs:?}");
        // Further to the right, the further that way the column is said to stand.
        assert!(signs[0] > before + 5.0, "{align}: {signs:?}");
        before = signs[0];
        let cell = cells(&book).into_iter().find(|cell| cell.at == (4, 1)).unwrap();
        let (_, x, width) = set(&book, 4, 1);
        assert!(x > cell.x - 0.02 && x + width < cell.x + cell.width + 0.02, "{align}: {x} {width} {cell:?}");
    }
    // The column is wide enough for all of them together, though none is so wide.
    let tight = book(&doc, &design(json!({})), json!({"column-2:point": "."}));
    let (wide, long) = (cells(&tight)[1].width, set(&tight, 4, 1));
    assert!(wide > long.2 && wide < 80.0, "{wide}");
}

#[test]
fn all_of_a_cell_is_told() {
    let mut of_all = owls();
    of_all.rows[2][3].content.clear();
    let doc = of(vec![Block::Table(of_all)]);
    let d = design(json!({"column-2:ground": "@accent", "row-3:weight": 700, "cellRoom": 4}));
    let book = book(
        &doc,
        &d,
        json!({"column-2:columnWidth": 80, "row-3:height": 30, "cell-3-2:point": ",", "cell-3-2:size": 7}),
    );
    let look = |cell: Option<(u32, u32)>| -> Option<LookTold> {
        let spot = Spot { place: Place { element: Some("e1".into()), steps: vec![Step::Block(0)] }, at: 0 };
        map::look(&book, &Asked { kind: Kind::Table, style: "table".into(), spot, letter: false, to: None, cell })
    };
    let told = look(Some((2, 1))).unwrap();
    let is = |name: &str, value: Value| assert_eq!(told.look[name], value, "{name}");
    is("size", json!(7.0));
    is("weight", json!(700));
    is("columnWidth", json!(80.0));
    is("width", json!(1.0));
    is("height", json!(30.0));
    is("stands", json!("start"));
    is("point", json!(","));
    is("ground", json!("#8a1c1c"));
    is("insetTop", json!(4.0));
    is("insetStart", json!(6.0));
    assert_eq!(told.named.get("ground").map(String::as_str), Some("@accent"));
    assert_eq!(told.path.as_deref(), Some("styles/cell"));
    let path = |name: &str| told.paths.get(name).map(String::as_str);
    assert_eq!(path("weight"), Some("styles/table/row-3:weight"));
    assert_eq!(path("ground"), Some("styles/table/column-2:ground"));
    assert_eq!(
        (path("columnWidth"), path("height")),
        (Some("styles/table/column-2:columnWidth"), Some("styles/table/row-3:height"))
    );
    assert_eq!((path("border"), path("size")), (Some("styles/table/cell-3-2:border"), None));
    // One that nothing is written in has the look that a text there would have.
    let empty = look(Some((2, 3))).unwrap();
    assert_eq!(
        (&empty.look["weight"], &empty.look["size"], &empty.look["ground"]),
        (&json!(700), &json!(8.0), &Value::Null)
    );
    assert_eq!(look(Some((0, 0))).unwrap().path.as_deref(), Some("styles/cell-head"));
    assert!(look(Some((9, 0))).is_none());
    // Without one it is the table.
    assert_eq!(look(None).unwrap().look["cellRoom"], json!(4.0));
}

#[test]
fn a_row_that_is_divided_has_its_grounds_and_its_room_on_both_pages() {
    let long = |r: usize, c: usize| {
        vec![text(&"the tide comes in slowly over the shore ".repeat(if r == 1 { 60 + c * 9 } else { 1 }))]
    };
    let doc = of(vec![Block::Table(table(2, 2, long))]);
    let said = json!({"row-2:ground": "#eeeeee", "row-2:insetTop": 12, "row-2:insetBottom": 20, "row-2:border": "#000000", "row-2:height": 100});
    let book = book(&doc, &design(json!({})), said);
    assert!(book.pages.len() > 2);
    let mut ends = Vec::new();
    for page in &book.pages {
        for put in pieces(page).flat_map(|(_, piece)| &piece.filled.things) {
            if let Stands::Panel { look, begins, ends: last, .. } = &put.what
                && look.ground.is_some()
            {
                ends.push((*begins, *last));
            }
        }
    }
    // Open where it goes on, and closed at its beginning and its end.
    let last = ends.len() - 1;
    assert!(ends[0] == (true, false) && ends[last] == (false, true), "{ends:?}");
    assert!(ends[2..last - 1].iter().all(|of| *of == (false, false)), "{ends:?}");
}

/// The pages that a table stands on, and those of them where it begins.
fn on(book: &Book) -> Vec<(usize, bool)> {
    let of = |(n, page)| {
        let puts = pieces(page).flat_map(|(_, piece)| &piece.filled.things);
        puts.filter_map(move |put| if let Stands::Table { begins, .. } = put.what { Some((n, begins)) } else { None })
            .collect::<Vec<_>>()
    };
    book.pages.iter().enumerate().flat_map(of).collect()
}

#[test]
fn a_table_that_is_kept_together_is_never_divided_where_a_page_has_room_for_it() {
    let high = |rows: usize| Block::Table(table(rows, 2, |r, c| vec![text(&format!("{r} and {c}"))]));
    for (put_off, before) in [(true, 60), (false, 60), (false, 250), (true, 250)] {
        for (together, parts) in [(true, 1), (false, 2)] {
            let d = design(json!({"together": together, "putOff": put_off}));
            let doc = of(vec![prose(before, 1), high(19), prose(120, 2)]);
            let book = book(&doc, &d, json!({}));
            // One that may wait is whole all the same.
            let usual = if put_off { 1 } else { parts };
            assert_eq!(on(&book).len(), usual, "{put_off} {together} {before}: {:?}", on(&book));
        }
    }
    // One that no page has room for is made as if nothing were said.
    let d = design(json!({"together": true}));
    assert!(on(&book(&of(vec![prose(60, 1), high(60)]), &d, json!({}))).len() > 1);
}

#[test]
fn a_table_that_is_kept_together_waits_for_the_pages_that_are_higher() {
    let rows = Block::Table(table(17, 2, |r, c| vec![text(&format!("{r} and {c}"))]));
    for (together, text_after) in [(true, true), (true, false), (false, true)] {
        let mut d = design(json!({"together": together}));
        let low = json!({"top": 200, "boxes": {"number": null}});
        d.pages.insert("opening".into(), low.as_object().cloned().unwrap());
        d.uses.insert("#e1".into(), serde_json::from_value(json!({"page": "opening"})).unwrap());
        let blocks = if text_after { vec![rows.clone(), prose(200, 2)] } else { vec![rows.clone()] };
        let doc = Document { sections: vec![section("e1", 1, "", blocks)], ..Default::default() };
        let there = on(&book(&doc, &d, json!({})));
        let expected = if together { vec![(1, true)] } else { vec![(0, true), (1, false)] };
        assert_eq!(there, expected, "{together} {text_after}");
    }
}

#[test]
fn the_number_of_a_formula_stands_where_the_line_begins_where_that_is_said() {
    let formula = |tex: &str| {
        let equation = Block::Equation { id: format!("f{}", tex.len()), tex: tex.into(), align: None };
        captioned(equation, vec![text("("), count("", "1"), text(")")])
    };
    let long = (0..14).map(|n| format!("x_{{{n}}}^2")).collect::<Vec<_>>().join(" + ");
    let beside = Block::Row { items: vec![formula("a^2"), formula("b^2 + c")] };
    let doc = of(vec![formula("a^2 + b^2 = c^2"), formula(&long), beside]);
    for align in ["start", "middle", "end"] {
        let mut d = design(json!({}));
        let said = json!({"signFirst": true, "align": align});
        d.styles.entry("equation".into()).or_default().extend(said.as_object().unwrap().clone());
        let book = Book::new(read_whole(&doc, &d, &Nearer::default(), STYLE, None), d.clone());
        let puts: Vec<&Put> = pieces(&book.pages[0]).flat_map(|(_, piece)| &piece.filled.things).collect();
        let mut seen = Vec::new();
        for put in &puts {
            let Stands::Whole { scale, .. } = put.what else { continue };
            // Each has one caption, those beside each other in their order.
            let nth = if let Of::Picture { nth, .. } = put.of { nth } else { 0 };
            let caption = Of::Kept { item: put.of.item(), nth };
            let number = puts.iter().find(|of| of.of == caption).unwrap();
            let Stands::Line(line) = number.what else { panic!() };
            let wide = book.flow.text(caption).unwrap().set(&line).width;
            assert!(number.x + wide < put.x, "{align}: {} {wide} {}", number.x, put.x);
            let right = put.x + book.flow.whole(put.of).unwrap().width().to_pt() * scale;
            assert!(right < 300.1, "{align}: {right}");
            seen.push((number.x, put.x, right));
        }
        assert_eq!(seen.len(), 4);
        assert!(seen[0].0.abs() < 0.01 && seen[1].0.abs() < 0.01, "{seen:?}");
        match align {
            "middle" => assert!((seen[0].1 + seen[0].2 - 300.0).abs() < 0.1, "{seen:?}"),
            "end" => assert!((seen[0].2 - 300.0).abs() < 0.1, "{seen:?}"),
            _ => assert!(seen[0].1 < 40.0, "{seen:?}"),
        }
    }
}

/// What there is to say of letters, by the group of them in the window, with something of each that is seen in the font
/// that the tests set these cells in.
fn of_letters() -> Vec<(&'static str, Value)> {
    let window = include_str!("../../../../src/lib/pages/everything/groups.ts");
    let written = window.split("const LETTERS =").nth(1).and_then(|rest| rest.split('\'').nth(1));
    let all = ["font", "size"].into_iter().chain(written.expect("the window says its letters").split(' '));
    let said = |name: &str| match name {
        "font" => json!("Liberation Sans"),
        "size" => json!(11),
        "weight" => json!(700),
        "width" => json!(1.2),
        "colour" => json!("#aa0000"),
        "behind" => json!("#ffee88"),
        "caps" => json!("small"),
        "figures" => json!("oldstyle"),
        "forms" => json!(["zero"]),
        "tracking" => json!(0.1),
        "raise" => json!(0.3),
        // The figures in a cell are of one width where nothing is said.
        "ligatures" | "kerning" | "tabular" => json!(false),
        "italic" | "rareLigatures" | "oldLigatures" | "underline" | "strike" => json!(true),
        name => panic!("say what is to be seen of {name} in a cell, a row and a column"),
    };
    all.map(|name| (name, said(name))).collect()
}

#[test]
fn all_that_is_said_of_letters_is_said_of_those_in_a_cell_a_row_and_a_column_and_is_seen() {
    let words = |_: usize, _: usize| vec![text("AV fi 1019 act back To")];
    let doc = of(vec![Block::Table(table(2, 3, words))]);
    let in_font = |font: &str| {
        let mut d = design(json!({"width": 280}));
        d.styles.entry("cell".into()).or_default().insert("font".into(), font.into());
        d
    };
    let drawn = |said: Value, font: &str| {
        let book = book(&doc, &in_font(font), said);
        let of = |row: u32, nth: u32| set(&book, row, nth).0;
        let looks = [of(1, 1), of(1, 2), of(2, 1), of(2, 2)];
        (crate::tell::drawing::svg(&book.flow, &book.pages[0], &book.running[0]), looks)
    };
    for (name, value) in of_letters() {
        // The other has figures of one width alone, but by a form of its own.
        let font = if name == "tabular" { "Literata" } else { "Libertinus Serif" };
        let (usual, before) = drawn(json!({}), font);
        // Which of the four are said something of: the cell itself, its row, its column.
        for (part, these) in [("cell-2-2", [0].as_slice()), ("row-2", &[0, 1]), ("column-2", &[0, 2])] {
            let (seen, looks) = drawn(json!({ format!("{part}:{name}"): value }), font);
            // None of the fonts that come with Glaukopis has its letters in other widths.
            assert!(seen != usual || name == "width", "{part}:{name} is not seen");
            for n in 0..4 {
                assert_eq!(looks[n] != before[n], these.contains(&n), "{part}:{name} at {n}");
            }
        }
    }
    // A column that is wide and has wide letters is told of both.
    let said = json!({"column-2:columnWidth": 90, "column-2:width": 0.8});
    let book = book(&doc, &in_font("Libertinus Serif"), said);
    assert!((cells(&book)[1].width - 90.0).abs() < 0.1);
    let spot = Spot { place: Place { element: Some("e1".into()), steps: vec![Step::Block(0)] }, at: 0 };
    let asked = Asked { kind: Kind::Table, style: "table".into(), spot, letter: false, to: None, cell: Some((1, 1)) };
    let told = map::look(&book, &asked).unwrap();
    assert_eq!((&told.look["columnWidth"], &told.look["width"]), (&json!(90.0), &json!(0.8)));
    assert_eq!(told.paths["columnWidth"], "styles/table/column-2:columnWidth");
}

/// Tables with all of it, to be looked at: `GLAUKOPIS_PAGES=<folder>` says where they are put.
#[test]
fn cells_to_look_at() {
    let said = |r: usize, c: usize| {
        let of = match (r, c) {
            (0, _) => ["Place", "Height", "Share", "Year", "What was said of it"][c].to_owned(),
            (_, 0) => ["The shore", "The old barn by the sea", "Over the hills", "Home", "All"][r - 1].to_owned(),
            (_, 1) => ["12.5", "104.25", "7", "0.75", "124.5"][r - 1].to_owned(),
            (_, 2) => ["1,5 %", "62 %", "0,25 %", "–", "100 %"][r - 1].to_owned(),
            (_, 3) => (1888 + r * 2).to_string(),
            _ => ["It is said.", "Nobody has been there since, as far as anyone knows.", "", "Owls", "So many"][r - 1]
                .to_owned(),
        };
        vec![text(&of)]
    };
    let of_all = table(5, 5, said);
    let mut spanned = of_all.clone();
    spanned.rows[0][1].colspan = 2;
    spanned.rows[0].remove(2);
    spanned.rows[1][0].rowspan = 2;
    spanned.rows[2].remove(0);
    let sets = [
        json!({"column-2:point": ".", "column-3:point": ",", "column-3:align": "end", "column-4:align": "end", "row-6:weight": 700}),
        json!({
            "column-2:ground": "#f0e6d2", "row-3:ground": "#dfe8ee", "cell-4-3:ground": "@accent", "cell-4-3:colour": "#ffffff",
            "cell-4-3:corners": 4, "column-5:italic": true, "row-5:height": 36, "row-5:stands": "middle", "column-5:columnWidth": 90
        }),
        json!({
            "cell-3-2:border": "#8a1c1c", "cell-3-2:borderWidth": 1.5, "row-6:border": "#000000", "row-6:borderSides": "top bottom",
            "row-6:borderWidth": 0.5, "row-6:insetTop": 6, "row-6:insetBottom": 6, "row-1:align": "middle", "row-1:size": {"by": -1}
        }),
    ];
    let mut d = design(json!({}));
    say(&mut d, json!({"width": 420, "height": 560}));
    let mut sections = Vec::new();
    let mut adjusted = Vec::new();
    for (n, said) in sets.into_iter().enumerate() {
        for (k, of) in [&of_all, &spanned].into_iter().enumerate() {
            let id = format!("s{n}{k}");
            let at = json!({"steps": [{"block": 1}]});
            adjusted.push(json!({"id": id, "element": id, "on": "table", "from": at, "said": said}));
            sections.push(section(&id, 2, "", vec![prose(14, n + k), Block::Table(of.clone())]));
        }
    }
    let doc = Document { sections, ..Default::default() };
    let nearer: Nearer = serde_json::from_value(json!({ "adjusted": adjusted })).unwrap();
    let book = Book::new(read_whole(&doc, &d, &nearer, STYLE, None), d.clone());
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(&doc, &book);
    look_at(&book.flow, &book.pages, &d, "cells");
    assert!(
        book.pages.iter().flat_map(pieces).any(|(_, p)| p
            .filled
            .things
            .iter()
            .any(|p| matches!(p.of, Of::Cell { .. })))
    );
}
