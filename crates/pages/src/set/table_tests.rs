use serde_json::{Value, json};

use super::feet_tests::note;
use super::figure_tests::shot;
use super::flow::*;
use super::flow_tests::{look_at, prose, small};
use super::paging::Page;
use crate::page_tests::{made, pieces};
use crate::read::design::Design;
use crate::read::reading::Step;
use crate::read::reading_tests::of as of_blocks;
use crate::read::reading_tests::of;
use glaukopis_document::fixtures::{captioned, count, para, text};
use glaukopis_document::{Block, Cell, Inline, Stand, Table};

/// A table of so many rows under one of headings, each cell with what is said of it by its row and column.
pub(crate) fn table(rows: usize, columns: usize, cell: impl Fn(usize, usize) -> Vec<Inline>) -> Table {
    let row = |r: usize| {
        (0..columns)
            .map(|c| Cell { content: vec![para(cell(r, c))], header: r == 0, ..Cell::default() })
            .collect::<Vec<_>>()
    };
    Table { id: "t".into(), rows: (0..=rows).map(row).collect(), ..Table::default() }
}

/// A table in a text, with a caption.
fn shown(table: Table) -> Block {
    captioned(Block::Table(table), vec![text("What was found on the shore, by the day.")])
}

fn words(count: usize, seed: usize) -> String {
    const ALL: [&str; 12] =
        ["owl", "shore", "a", "lantern", "of", "the", "evening", "where", "tide", "comes", "in", "slowly"];
    (0..count).map(|n| ALL[(seed * 7 + n * 5) % ALL.len()]).collect::<Vec<_>>().join(" ")
}

fn design(more: Value) -> Design {
    let mut design = small(300.0, 360.0, json!({"text": {"size": 10, "lineSpacing": 14}}));
    if let Some(more) = more.as_object() {
        design.styles.entry("table".into()).or_default().extend(more.clone());
    }
    design
}

/// The tables that stand on a page, or the parts of them: the top, the foot and whether one begins there.
fn tables(page: &Page) -> Vec<(f64, f64, bool)> {
    let of = |(_, piece): (_, &super::paging::Piece)| {
        let there = piece.filled.things.iter().filter_map(move |put| match &put.what {
            Stands::Table { height, begins, .. } => Some((put.y, put.y + height, *begins)),
            _ => None,
        });
        there.collect::<Vec<_>>()
    };
    pieces(page).flat_map(of).collect()
}

#[test]
fn a_table_stands_whole_where_it_has_room_and_waits_for_the_next_page_where_it_has_not() {
    let d = design(json!({}));
    let mut waited = 0;
    for before in (20..320).step_by(12) {
        let small = table(6, 3, |r, c| vec![text(&words(1 + (r + c) % 3, r + c))]);
        let doc = of(vec![prose(before, 1), shown(small), prose(300, 2)]);
        let (flow, pages) = made(&doc, &d);
        let on: Vec<usize> = (0..pages.len()).filter(|&n| !tables(&pages[n]).is_empty()).collect();
        assert_eq!(on.len(), 1, "it is not divided");
        let (top, _, begins) = tables(&pages[on[0]])[0];
        assert!(begins);
        // Where the paragraph before it ends on the page before, it had no room there.
        let is_before = |put: &Put| put.of == Of::Item(1);
        let there = pieces(&pages[on[0]]).flat_map(|(_, piece)| &piece.filled.things).any(is_before);
        if !there {
            waited += 1;
            assert!(top < 30.0, "it stands first on its page: {top}");
            // The text went on before it, and left no hole.
            let full = pages[on[0] - 1].text().next().unwrap();
            assert!(full.filled.height > full.space.height - 3.0 * 14.0, "{}", full.filled.height);
        }
        assert!(flow.grid(2).is_some());
    }
    assert!(waited > 3, "{waited}");
}

#[test]
fn a_table_that_is_higher_than_a_page_is_divided_between_its_rows_with_its_head_again() {
    let d = design(json!({}));
    let long = table(60, 3, |r, c| vec![text(&format!("{r}.{c} {}", words(1 + (r * c) % 9, r + c)))]);
    let doc = of(vec![prose(60, 1), shown(long), prose(80, 2)]);
    let (flow, pages) = made(&doc, &d);
    let on: Vec<&Page> = pages.iter().filter(|page| !tables(page).is_empty()).collect();
    assert!(on.len() > 3, "{}", on.len());
    for (n, page) in on.iter().enumerate() {
        let said = say_page(&flow, page);
        assert_eq!(tables(page)[0].2, n == 0);
        // The words at the head are the first of every part.
        let head = said.iter().position(|cell| cell.starts_with("0.0")).unwrap();
        assert!(head <= usize::from(n == 0), "{said:?}");
        assert_eq!(said.iter().filter(|cell| cell.starts_with("0.1")).count(), 1);
        if n + 1 < on.len() {
            let piece = page.text().next().unwrap();
            assert!(piece.filled.height > piece.space.height - 60.0, "{} on {}", piece.filled.height, page.number);
        }
    }
}

#[test]
fn a_heading_over_two_rows_takes_no_other_cell_along_where_the_head_stands_again() {
    let mut long = table(60, 3, |r, c| vec![text(&format!("{r}.{c} {}", words(1 + (r * c) % 9, r + c)))]);
    long.rows[0][0].rowspan = 2;
    long.rows[1].remove(0);
    // One that has more lines than the headings beside it stands whole each time.
    for more in [0, 14] {
        let mut long = long.clone();
        long.rows[0][0].content.push(para(vec![text(&words(1 + more, 3))]));
        let (flow, pages) = made(&of(vec![prose(60, 1), shown(long), prose(80, 2)]), &design(json!({})));
        let on: Vec<&Page> = pages.iter().filter(|page| !tables(page).is_empty()).collect();
        assert!(on.len() > 3, "{}", on.len());
        let cells = |start: &str| {
            let said = on.iter().map(|page| say_page(&flow, page));
            said.map(|said| said.iter().filter(|cell| cell.starts_with(start)).count()).collect::<Vec<_>>()
        };
        let every = vec![1; on.len()];
        assert_eq!((cells("0.0"), cells("0.1")), (every.clone(), every));
        assert_eq!(cells("1.1").iter().sum::<usize>(), 1, "{:?}", cells("1.1"));
        for page in &on[1..] {
            let (top, foot, _) = tables(page)[0];
            assert!(top > -0.01 && foot < 360.01, "from {top} to {foot} on {}", page.number);
        }
    }
}

/// The first lines of the paragraphs in cells on a page, in the order they are put.
fn say_page(flow: &Flow, page: &Page) -> Vec<String> {
    let mut out = Vec::new();
    for put in pieces(page).flat_map(|(_, piece)| &piece.filled.things) {
        if let (Of::Cell { .. }, Stands::Line(line)) = (put.of, &put.what) {
            out.push(flow.text(put.of).unwrap().ready.text[line.start..line.end].to_owned());
        }
    }
    out
}

#[test]
fn a_column_is_as_wide_as_it_is_said_to_be_and_the_table_with_it() {
    let columns = |said: Value| {
        let of = table(3, 3, |r, c| vec![text(&words(2 + (r + c) % 3, r + c))]);
        let (flow, pages) = made(&of_blocks(vec![shown(of)]), &design(said));
        let things = pieces(&pages[0]).flat_map(|(_, piece)| &piece.filled.things).collect::<Vec<_>>();
        let cells = things.iter().find_map(|put| match &put.what {
            Stands::Table { cells, width, .. } => Some((cells.clone(), *width)),
            _ => None,
        });
        let (cells, width) = cells.unwrap();
        assert!(flow.grid(1).is_some());
        (cells[..3].iter().map(|cell| cell.width).collect::<Vec<_>>(), width)
    };
    let near = |a: f64, b: f64| assert!((a - b).abs() < 0.02, "{a} {b}");
    let (usual, width) = columns(json!({}));
    // Fixed, and asked to be so much more: the others are as they were.
    let (fixed, all) = columns(json!({"column-2:columnWidth": usual[1] + 20.0}));
    (0..3).for_each(|n| near(fixed[n], usual[n] + if n == 1 { 20.0 } else { 0.0 }));
    near(all, width + 20.0);
    let (asked, all) = columns(json!({"column-2:columnWidth": {"by": -10.0}}));
    (0..3).for_each(|n| near(asked[n], usual[n] - if n == 1 { 10.0 } else { 0.0 }));
    near(all, width - 10.0);
    // Where the width of the table is said, they give what it takes.
    let (asked, all) = columns(json!({"width": 200, "column-1:columnWidth": {"by": 30.0}}));
    let (before, _) = columns(json!({"width": 200}));
    near(asked[0], before[0] + 30.0);
    near(all, 200.0);
    assert!(asked[1] < before[1] && asked[2] < before[2]);
    // No more than there is room for.
    near(columns(json!({"column-1:columnWidth": {"by": 900.0}})).1, 300.0);
}

#[test]
fn a_row_is_divided_only_where_it_is_high() {
    let d = design(json!({}));
    // One row higher than a page: nothing of it is lost, and both its cells go on.
    let high = table(2, 2, |r, c| vec![text(&words(if r == 1 { 260 + 60 * c } else { 3 }, r + c))]);
    let (_, pages) = made(&of(vec![prose(20, 1), shown(high)]), &d);
    assert!(pages.len() > 1);
    // Rows of some lines: each stands whole on its page.
    let some = table(40, 2, |r, c| vec![text(&words(16 + (r * 3 + c) % 9, r + c))]);
    let (_, pages) = made(&of(vec![shown(some)]), &d);
    for page in &pages {
        for put in pieces(page).flat_map(|(_, piece)| &piece.filled.things) {
            if let (Of::Cell { .. }, Stands::Line(line)) = (put.of, &put.what)
                && !line.end_of_paragraph
            {
                let rest = pieces(page)
                    .flat_map(|(_, piece)| &piece.filled.things)
                    .any(|other| other.of == put.of && matches!(&other.what, Stands::Line(of) if of.end_of_paragraph));
                assert!(rest, "a row is divided on {}", page.number);
            }
        }
    }
}

#[test]
fn a_row_divided_where_the_next_column_is_narrower_goes_on_there_as_narrow_as_that() {
    // The first page has one column, those after it two.
    let mut d = design(json!({}));
    let page = d.pages.get_mut("text").unwrap();
    page.insert("boxes".into(), json!({"text": {"columns": 2, "gap": 10}}));
    let first = json!({"boxes": {"text": {"columns": 1}}});
    d.pages.insert("first".into(), first.as_object().cloned().unwrap());
    d.uses.insert("all".into(), serde_json::from_value(json!({"page": "first", "then": ["text"]})).unwrap());
    let high = table(2, 2, |r, c| vec![text(&words(if r == 1 { 400 + 60 * c } else { 3 }, r + c))]);
    // Nothing stands past its column, nor is lost, nor twice, which every making of pages in a test is held to.
    let (_, pages) = made(&of(vec![prose(40, 1), shown(high)]), &d);
    // Of the first cell of the row: on which page each of its lines stands, how far into it, and how wide the table is.
    let lines = |page: &Page| -> Vec<(usize, usize)> {
        let puts = pieces(page).flat_map(|(_, piece)| &piece.filled.things);
        let of_cell = puts.filter(|put| matches!(put.of, Of::Cell { nth: 2, .. }));
        of_cell
            .filter_map(|put| if let Stands::Line(line) = &put.what { Some((line.start, line.next)) } else { None })
            .collect()
    };
    let wide = |page: &Page| {
        let puts = pieces(page).flat_map(|(_, piece)| &piece.filled.things);
        puts.filter_map(|put| if let Stands::Table { width, .. } = put.what { Some(width) } else { None })
            .fold(0.0, f64::max)
    };
    // The row was divided at the foot of the first page, and goes on on the next where it had come.
    let (first, second) = (lines(&pages[0]), lines(&pages[1]));
    assert!(first.len() > 5 && second.len() > 5, "{first:?} {second:?}");
    assert_eq!((first[0].0, first.last().unwrap().1), (0, second[0].0));
    assert!(wide(&pages[0]) > 200.0 && wide(&pages[1]) < 150.0, "{} {}", wide(&pages[0]), wide(&pages[1]));
}

/// The pages of one text with a box each, or two of them beside each other, which are so wide in turn.
fn of_widths(carries: &Value, widths: &[f64], together: bool, table: &Value) -> Design {
    let of = |n: usize| {
        let mut of = json!({"carries": carries, "width": widths[n], "top": 0, "height": 320, "textOrder": n});
        of[if n == 0 { "inner" } else { "outer" }] = 0.into();
        of
    };
    let page = |boxes: Vec<usize>| {
        let named = boxes.into_iter().map(|n| (format!("b{}", widths[n]), of(n)));
        let mut boxes: serde_json::Map<String, Value> = named.collect();
        boxes.extend(["number", "text"].map(|name| (name.to_owned(), Value::Null)));
        json!({"width": 420, "height": 360, "top": 20, "foot": 20, "inner": 20, "outer": 20, "boxes": boxes})
    };
    let all = (0..widths.len()).map(|n| page(if together { (0..widths.len()).collect() } else { vec![n] }));
    let pages: serde_json::Map<String, Value> = all.enumerate().map(|(n, page)| (format!("p{n}"), page)).collect();
    let then: Vec<String> = (1..=30).map(|n| format!("p{}", n % widths.len())).collect();
    let mut design = crate::page_tests::design(json!({
        "pages": pages,
        "uses": {"all": {"page": "p0", "then": then}},
        "styles": {"text": {"size": 10, "lineSpacing": 14}, "table": table},
    }));
    design.single = true;
    design
}

/// Tables as wide as a wide box, or that are divided at their rows and within them. Each cell begins with its row and column.
fn wide_tables() -> Vec<(&'static str, Table, Value)> {
    let said = |r: usize, c: usize, words: usize| {
        vec![text(&(0..words).map(|n| format!("r{r}c{c}w{n}")).collect::<Vec<_>>().join(" "))]
    };
    let long = |r: usize, c: usize| vec![text(&format!("r{r}c{c}lighthousekeepers"))];
    let mut over_rows = table(9, 3, |r, c| said(r, c, if c == 0 && r > 0 { 30 } else { 3 }));
    over_rows.rows[2][0].rowspan = 2;
    over_rows.rows[3].remove(0);
    let noted = table(14, 3, |r, c| {
        let mut all = said(r, c, if c == 1 && r % 4 == 1 { 60 } else { 3 });
        all.extend((c == 1 && r > 0).then(|| note(12, r)));
        all
    });
    let mut in_parts = table(5, 2, |r, c| said(r, c, if r == 0 { 1 } else { 20 }));
    for (r, row) in in_parts.rows.iter_mut().enumerate().skip(1) {
        row[r % 2].content.extend([shot(40, None, None, ""), para(said(r, 5, 25)), para(said(r, 6, 40))]);
        row[(r + 1) % 2].content.push(para(said(r, 7, 9 * r)));
    }
    let widths = json!({"column-1:columnWidth": 100, "column-2:columnWidth": 70, "column-3:columnWidth": 60});
    let lined = json!({"lines": "top head foot rows columns sides", "row-3:ground": "#dddddd", "cellRoom": 5});
    vec![
        ("rows of some words", table(26, 3, |r, c| said(r, c, 1 + (r + c) % 3)), json!({})),
        ("columns of a width that is said", table(26, 3, |r, c| said(r, c, 2)), widths),
        ("a width that is said", table(26, 3, |r, c| said(r, c, 2)), json!({"width": 230})),
        ("as wide as its box", table(26, 3, |r, c| said(r, c, 2)), json!({"stretch": true})),
        ("rows higher than a box", table(3, 2, |r, c| said(r, c, if r == 0 { 1 } else { 150 })), json!({})),
        ("rows of many lines", table(9, 2, |r, c| said(r, c, if r == 0 { 1 } else { 40 + 9 * c })), lined),
        ("a cell over two rows", over_rows, json!({})),
        ("notes in it", noted, json!({})),
        ("paragraphs and images in a cell", in_parts, json!({})),
        ("words wider than a column", table(12, 4, long), json!({})),
        ("made smaller to fit", table(12, 4, long), json!({"fits": true})),
    ]
}

/// A text that goes on in a narrower box than it comes from, with a table in it that is divided there, wherever that begins:
/// each line of the table is printed once, and nothing of it stands past the side of its box. So it is of the running text
/// and of an element, whose boxes are known beforehand, so that a row divided in it is as narrow as the narrowest from its
/// beginning.
#[test]
fn a_table_that_goes_on_in_a_narrower_box_is_printed_once_and_stands_within_that() {
    use super::book::Book;
    use crate::tell::told::{Trouble, told};
    for (name, of_table, said) in wide_tables() {
        for carries in [json!("text"), json!({"element": "e1"})] {
            // How often a row that was divided went on in a narrower box, set as narrow as that.
            let mut narrower = 0;
            let ways = [
                (&[240.0, 110.0][..], false),
                (&[240.0, 80.0], true),
                (&[110.0, 240.0], false),
                (&[250.0, 150.0, 90.0], false),
            ];
            for ((widths, together), before) in
                ways.into_iter().flat_map(|way| (0..220).step_by(44).map(move |n| (way, n)))
            {
                let d = of_widths(&carries, widths, together, &said);
                let mut doc = of(vec![prose(before + 1, 1), shown(of_table.clone()), prose(60, 2)]);
                if carries != "text" {
                    doc.sections.push(crate::read::reading_tests::section("after", 1, "After", vec![prose(3, 1)]));
                }
                let here = format!("{name} of {carries}, {widths:?}, {together}, after {before} words");
                let book =
                    Book::new(crate::read::reading_tests::read_in(&doc, &d, crate::page_tests::STYLE), d.clone());
                let held = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                    crate::page_tests::nothing_is_lost(&book.flow, &book.pages);
                    crate::tell::map_tests::maps_are_right(&doc, &book);
                    super::book_tests::letters_are_within(&book.flow, &book.pages);
                }));
                assert!(held.is_ok(), "{here}");
                // The text after the element has no box on these pages.
                let is_full = |of: &Trouble| match of {
                    Trouble::Over { contains, .. } => contains.as_deref() != Some("after"),
                    of => matches!(of, Trouble::Past { .. }),
                };
                let full: Vec<Trouble> = told(&book, &[]).trouble.into_iter().filter(is_full).collect();
                assert!(full.is_empty(), "{here}: {full:?}");
                let mut from = 0.0;
                for (_, piece) in book.pages.iter().flat_map(pieces) {
                    for put in &piece.filled.things {
                        let Stands::Table { width, begins, .. } = put.what else { continue };
                        assert!(
                            put.x > -0.5 && put.x + width < piece.space.width + 0.5,
                            "{here}: {width} at {}",
                            put.x
                        );
                        narrower += usize::from(!begins && width < from - 5.0);
                        from = width;
                    }
                }
            }
            let is_divided = ["rows higher than a box", "rows of many lines", "a cell over two rows"].contains(&name);
            assert!(narrower > 5 || !is_divided || carries != "text", "{name} of {carries}: {narrower}");
        }
    }
}

/// The same of a table that stands sideways, for which a page is as wide as it is high.
#[test]
fn a_table_that_stands_sideways_goes_on_on_a_lower_page_within_that() {
    let high = table(3, 2, |r, c| vec![text(&words(if r == 0 { 1 } else { 260 }, r + c))]);
    let mut d = design(json!({"sideways": true, "stretch": true}));
    d.single = true;
    let page = |height: usize| json!({"height": height}).as_object().cloned().unwrap();
    d.pages.extend([("high".to_owned(), page(460)), ("low".to_owned(), page(360))]);
    let row = json!({"page": "low", "then": ["high", "low", "high", "low", "high", "low"]});
    d.uses.insert("all".into(), serde_json::from_value(row).unwrap());
    let (_, pages) = made(&of(vec![prose(9, 1), shown(high)]), &d);
    // Turned a quarter it reaches up the page from where it stands as far as it is wide.
    let up = |(_, piece): (_, &super::paging::Piece)| {
        let tables = piece.filled.things.iter().filter_map(|put| match put.what {
            Stands::Table { width, .. } => Some((put.y - width, width)),
            _ => None,
        });
        tables.collect::<Vec<_>>()
    };
    let all: Vec<(f64, f64)> = pages.iter().flat_map(pieces).flat_map(up).collect();
    assert!(all.len() > 3 && all.iter().all(|(top, _)| *top > -0.5), "{all:?}");
    assert!(all[0].1 > all[1].1 + 50.0, "as wide on the first as that has room for: {all:?}");
}

#[test]
fn no_line_of_a_cell_over_two_rows_is_lost_where_the_table_is_divided_beside_it() {
    // In boxes so low that the table is divided at every line, with more room under what is in a row than a line is high.
    let d = design(json!({"cellRoom": 17}));
    for (high, count) in (20..70).step_by(9).flat_map(|high| (1..9).map(move |n| (f64::from(high), n * 7))) {
        let mut d = d.clone();
        super::flow_tests::say(&mut d, json!({"height": 40.0 + high, "width": 180}));
        let mut high =
            table(3, 3, |r, c| vec![text(&words(if c == 0 { count } else { 1 + (r * 4 + c * 3) % 9 }, r + c))]);
        high.rows[1][0].rowspan = 2;
        high.rows[2].remove(0);
        // Nothing is lost, which every making of pages in a test is held to.
        made(&of(vec![shown(high)]), &d);
    }
}

#[test]
fn a_head_that_takes_most_of_the_room_does_not_stand_again() {
    let d = design(json!({}));
    for (head, again) in [(3, true), (150, false)] {
        let long = table(60, 2, |r, c| vec![text(&words(if r == 0 { head } else { 4 }, r + c))]);
        let (flow, pages) = made(&of(vec![shown(long)]), &d);
        let first = |put: &&Put| matches!(put.of, Of::Cell { nth: 0, .. }) && flow.text(put.of).is_some();
        let is_there = |page: &Page| pieces(page).flat_map(|(_, piece)| &piece.filled.things).any(|put| first(&put));
        let begins = pages.iter().position(is_there).unwrap();
        assert!(begins + 2 < pages.len());
        assert_eq!(is_there(&pages[begins + 1]), again, "{head}");
    }
}

#[test]
fn cells_go_over_rows_and_columns_and_notes_in_them_stand_at_the_foot() {
    let d = design(json!({"lines": "top head foot rows columns sides", "headGround": "#dddddd"}));
    let mut of_all = table(30, 4, |r, c| {
        let mut said = vec![text(&words(2 + (r + c) % 5, r + c))];
        if (r + c) % 11 == 3 {
            said.push(note(8 + r % 9, r));
        }
        said
    });
    for r in (2..28).step_by(5) {
        // One over two rows, and one over three columns.
        of_all.rows[r][1].rowspan = 2;
        of_all.rows[r + 1].remove(1);
        of_all.rows[r + 3][0].colspan = 3;
        of_all.rows[r + 3].truncate(2);
        of_all.rows[r + 3][1].align = Some(Stand::Right);
    }
    let (flow, pages) = made(&of(vec![prose(30, 1), shown(of_all), prose(60, 2)]), &d);
    // Each note stands on the page of the line that calls it.
    for page in &pages {
        let things: Vec<&Put> = pieces(page).flat_map(|(_, piece)| &piece.filled.things).collect();
        for put in &things {
            let Stands::Line(line) = &put.what else { continue };
            let Some(item) = flow.in_cell_of(put.of) else { continue };
            let crate::read::reading::What::Text(text) = &item.what else { continue };
            // A note of the head is not called again where that stands again.
            let begins = tables(page).iter().any(|of| of.2);
            if item.place.steps.contains(&Step::Cell(0, 3)) && !begins {
                continue;
            }
            for (note, _) in
                text.ready.notes.iter().filter(|n| (line.start..line.next.max(line.start + 1)).contains(&n.1))
            {
                let is_here = things.iter().any(|put| flow.note(put.of) == Some(*note));
                assert!(is_here, "note {note} is not on {}", page.number);
            }
        }
    }
}

/// The caption that is the number of a formula.
fn number() -> Vec<Inline> {
    vec![text("("), count("", "1"), text(")")]
}

#[test]
fn a_formula_that_is_wider_than_its_column_is_made_less_and_keeps_clear_of_its_number() {
    let d = design(json!({}));
    let formula = |count: usize| {
        let tex = (0..count).map(|n| format!("x_{{{n}}}^2")).collect::<Vec<_>>().join(" + ");
        captioned(Block::Equation { id: format!("f{count}"), tex, align: None }, number())
    };
    let doc = of(vec![prose(30, 1), formula(3), prose(30, 2), formula(14), prose(30, 4), formula(30), prose(30, 3)]);
    let (flow, pages) = made(&doc, &d);
    let things: Vec<&Put> = pages.iter().flat_map(pieces).flat_map(|(_, piece)| &piece.filled.things).collect();
    let mut scales = Vec::new();
    for put in &things {
        let Stands::Whole { scale, .. } = put.what else { continue };
        let number = things.iter().find(|of| of.of == Of::Kept { item: put.of.item(), nth: 0 }).unwrap();
        let wide = flow.whole(put.of).unwrap().width().to_pt() * scale;
        assert!(put.x > -0.01 && put.x + wide < number.x, "{} {wide} {}", put.x, number.x);
        scales.push(scale);
    }
    assert!(scales[0] == 1.0 && scales[1] > 0.8 && scales[2] < 0.8 && scales[2] > 0.3, "{scales:?}");
}

#[test]
fn what_stands_beside_each_other_has_each_its_room() {
    let d = design(json!({}));
    let equation = captioned(Block::Equation { id: "f".into(), tex: "a^2 + b^2 = c^2".into(), align: None }, number());
    let of_numbers = table(3, 3, |r, c| vec![text(&format!("{}", r * 7 + c))]);
    let picture = shot(100, None, None, "Beside them.");
    let row = Block::Row { items: vec![Block::Table(of_numbers), equation, picture] };
    let (_, pages) = made(&of(vec![prose(40, 1), row, prose(60, 2)]), &d);
    let mut rooms: Vec<(f64, f64)> = Vec::new();
    for put in pieces(&pages[0]).flat_map(|(_, piece)| &piece.filled.things) {
        match &put.what {
            Stands::Table { width, .. } | Stands::Picture { width, .. } => rooms.push((put.x, put.x + width)),
            Stands::Whole { .. } => rooms.push((put.x, put.x + 10.0)),
            // The number of the formula, the first of the two captions.
            Stands::Line(_) if matches!(put.of, Of::Kept { nth: 0, .. }) => rooms.last_mut().unwrap().1 = put.x + 8.0,
            _ => {}
        }
    }
    assert!(rooms.len() == 3 && rooms.windows(2).all(|of| of[0].1 < of[1].0) && rooms[2].1 < 300.1, "{rooms:?}");
}

/// A table beside a picture that together are higher than a page are set under each other, each as it would be by
/// itself: the table divided between pages, the picture with what is said of it whole, and nothing past the foot of the
/// text. A row that has room on a page stands as it did. `GLAUKOPIS_PAGES` has them written.
#[test]
fn a_table_beside_a_picture_higher_than_a_page_is_set_under_it_and_divided() {
    let d = design(json!({}));
    let long = table(40, 2, |r, c| vec![text(&words(1 + (r + c) % 3, r + c))]);
    let picture = shot(40, None, None, "Beside it.");
    let doc = of(vec![prose(40, 1), Block::Row { items: vec![shown(long), picture] }, prose(60, 2)]);
    let (flow, pages) = made(&doc, &d);
    look_at(&flow, &pages, &d, "row-higher-than-a-page");
    let mut on = Vec::new();
    for page in &pages {
        for (_, piece) in pieces(page) {
            for put in &piece.filled.things {
                let (height, table) = match &put.what {
                    Stands::Table { height, .. } => (*height, true),
                    Stands::Picture { height, .. } => (*height, false),
                    _ => continue,
                };
                assert!(
                    put.y + height <= piece.space.height + 0.6,
                    "{:?} on {} reaches {}, past {}",
                    put.of,
                    page.number,
                    put.y + height,
                    piece.space.height
                );
                on.push((page.number, table));
            }
        }
    }
    let tables: Vec<usize> = on.iter().filter(|(_, table)| *table).map(|(page, _)| *page).collect();
    assert!(tables.len() > 1, "the table is divided: {on:?}");
    // The picture comes after the last of the table, as it stood after it in the row.
    let picture = on.iter().find(|(_, table)| !table).map(|(page, _)| *page);
    assert!(picture.is_some_and(|page| page >= *tables.last().unwrap()), "{on:?}");
    // One that has room stands beside it, as before.
    let short = table(6, 2, |r, c| vec![text(&words(1 + (r + c) % 3, r + c))]);
    let row = Block::Row { items: vec![shown(short), shot(40, None, None, "Beside it.")] };
    let (_, pages) = made(&of(vec![prose(40, 1), row, prose(60, 2)]), &d);
    let things: Vec<(f64, f64)> = pieces(&pages[0])
        .flat_map(|(_, piece)| &piece.filled.things)
        .filter(|put| matches!(put.what, Stands::Table { .. } | Stands::Picture { .. }))
        .map(|put| (put.x, put.y))
        .collect();
    assert!(things.len() == 2 && things[0].0 < things[1].0, "{things:?}");
}

/// A table turned on its side whose head and first row are higher than the page is wide stands past its side, and that
/// is told once, with its place; one that has room on its side is not told. A row in the body is divided between turned
/// pages as an upright one is between pages, so it is the head, which is never parted from the first row, that is too
/// high here.
#[test]
fn a_turned_table_too_high_for_its_page_is_told() {
    use crate::tell::on_pages::{Thing, past};
    use crate::tell::told::Trouble;
    let d = design(json!({"sideways": true}));
    let high = table(2, 2, |r, c| vec![text(&words(if (r, c) == (0, 1) { 900 } else { 2 }, r + c))]);
    let (flow, pages) = made(&of(vec![prose(40, 1), shown(high), prose(30, 2)]), &d);
    let told = past(&flow, &pages);
    let is = |one: &Trouble| matches!(one, Trouble::Past { turned: true, thing: Thing::Table, place, .. } if !place.steps.is_empty());
    assert!(told.len() == 1 && is(&told[0]), "{told:?}");
    let low = table(4, 2, |r, c| vec![text(&words(2 + (r + c) % 3, r + c))]);
    let (flow, pages) = made(&of(vec![prose(40, 1), shown(low), prose(30, 2)]), &d);
    assert!(past(&flow, &pages).is_empty());
}

#[test]
fn tables_to_look_at() {
    if std::env::var_os("GLAUKOPIS_PAGES").is_none() {
        return;
    }
    let figures = |r: usize, c: usize| {
        let said = match (r, c) {
            (0, _) => ["Year", "Where it was", "Owls", "Nests"][c].to_owned(),
            (_, 0) => (1890 + r).to_string(),
            (_, 1) => words(1 + r % 12, r),
            _ => (r * 37 * c % 1000).to_string(),
        };
        vec![text(&said)]
    };
    let numbers = |mut of: Table| {
        of.rows.iter_mut().flatten().for_each(|cell| cell.align = None);
        for row in &mut of.rows {
            row.iter_mut().skip(2).for_each(|cell| cell.align = Some(Stand::Right));
        }
        of
    };
    let long = numbers(table(50, 4, figures));
    let short = numbers(table(5, 4, figures));
    let closed =
        json!({"lines": "top head foot rows columns sides", "headGround": "#dddddd", "otherGround": "#f3f3f3"});
    for (name, said) in [("open", json!({})), ("closed", closed)] {
        let mut d = design(said);
        d.pages.get_mut("text").unwrap().extend(json!({"width": 420, "height": 560}).as_object().unwrap().clone());
        let mut beside = short.clone();
        beside.wrap = Some(true);
        let high = table(3, 2, |r, c| vec![text(&words(if r == 2 { 300 + 90 * c } else { 9 }, r + c))]);
        let doc = of(vec![
            prose(120, 1),
            shown(short.clone()),
            prose(60, 4),
            shown(beside),
            prose(160, 5),
            shown(long.clone()),
            prose(100, 2),
            shown(high),
            prose(60, 3),
        ]);
        let (flow, pages) = made(&doc, &d);
        look_at(&flow, &pages, &d, &format!("tables-{name}"));
    }
}

/// Words wider than their line, in the narrow cells of a table and in a narrow box, stay inside them: divided where
/// their language allows, and else broken at the side; the cells grow downwards. `GLAUKOPIS_PAGES` has them written.
#[test]
fn long_words_stay_inside_a_narrow_cell_and_a_narrow_box() {
    use super::book_tests::{LONG, letters_are_within};
    let said = |n: usize| format!("It was called {} by some.", LONG[n % LONG.len()]);
    let narrow = table(3, 4, |r, c| vec![text(&if (r + c) % 2 == 0 { said(r + c) } else { words(2, r + c) })]);
    let d = design(json!({}));
    let doc = of(vec![prose(30, 1), shown(narrow), prose(20, 2)]);
    let (flow, pages) = made(&doc, &d);
    letters_are_within(&flow, &pages);
    look_at(&flow, &pages, &d, "long-words-cell");
    // A box no wider than a few words, of the running text.
    let d = small(70.0, 360.0, json!({"text": {"size": 10, "lineSpacing": 14}}));
    let doc = of(vec![para(vec![text(&format!("{} {} {}", said(0), said(1), said(2)))]), prose(12, 3)]);
    let (flow, pages) = made(&doc, &d);
    letters_are_within(&flow, &pages);
    for put in pages.iter().flat_map(pieces).flat_map(|(_, piece)| &piece.filled.things) {
        if let Stands::Line(line) = &put.what {
            assert!(!line.too_full(), "{line:?}");
        }
    }
    look_at(&flow, &pages, &d, "long-words-box");
}

/// The scale of the piece a table stands in on a page, and how wide it is there.
fn table_scale(page: &Page) -> Option<(f64, f64)> {
    pieces(page).find_map(|(_, piece)| {
        piece.filled.things.iter().find_map(|put| match &put.what {
            Stands::Table { width, .. } => Some((piece.scale(), width * piece.scale())),
            _ => None,
        })
    })
}

#[test]
fn a_table_made_smaller_to_fit_stands_whole_with_its_letters_and_else_is_divided_or_gives_way() {
    let long = table(40, 3, |r, c| vec![text(&format!("{r}.{c} {}", words(1 + (r * c) % 5, r + c)))]);
    let doc = of(vec![prose(20, 1), shown(long), prose(40, 2)]);
    let (_, off) = made(&doc, &design(json!({})));
    assert!(off.iter().filter(|page| !tables(page).is_empty()).count() > 1, "it is divided");
    let (_, on) = made(&doc, &design(json!({"fits": true})));
    let with: Vec<&Page> = on.iter().filter(|page| !tables(page).is_empty()).collect();
    assert_eq!(with.len(), 1, "it stands whole");
    let (scale, _) = table_scale(with[0]).unwrap();
    assert!((0.25..1.0).contains(&scale), "{scale}");
    // One too wide for the longest words of its columns is made smaller to the room of its column.
    let wide = table(3, 6, |_, c| vec![text(&format!("lighthousekeeper{c}"))]);
    let doc = of(vec![shown(wide)]);
    let (_, on) = made(&doc, &design(json!({"fits": true})));
    let page = on.iter().find(|page| !tables(page).is_empty()).unwrap();
    let (scale, width) = table_scale(page).unwrap();
    let room = page.boxes.iter().find(|of| of.carries == "text").unwrap().room.width;
    assert!(scale < 1.0 && width <= room + 0.5, "{scale} {width} {room}");
    let (_, off) = made(&doc, &design(json!({})));
    assert_eq!(table_scale(off.iter().find(|page| !tables(page).is_empty()).unwrap()).unwrap().0, 1.0);
}

#[test]
fn text_goes_beside_a_table_that_was_made_smaller_to_fit() {
    let wide = table(3, 6, |_, c| vec![text(&format!("lighthousekeeper{c}"))]);
    for around in ["square", "none"] {
        let d = design(json!({"fits": true, "around": around}));
        let (_, pages) = made(&of(vec![prose(30, 1), Block::Table(wide.clone()), prose(200, 2)]), &d);
        let (_, there) = pieces(&pages[0]).find(|(_, piece)| piece.scale() < 1.0).unwrap();
        let (left, top) = there.corner();
        let (right, foot) = there.on_page((there.space.width, there.space.height));
        for (_, piece) in pieces(&pages[0]) {
            for put in piece.filled.things.iter().filter(|put| matches!(put.of, Of::Item(_))) {
                let Stands::Line(line) = &put.what else { continue };
                let (x, y) = piece.at(put);
                let is_beside = x + line.room.width < left + 0.01 || x > right - 0.01;
                assert!(
                    is_beside || y < top + 0.01 || y - 6.0 > foot,
                    "a line at {x} {y} over {left} {top} {right} {foot}"
                );
            }
        }
    }
}
