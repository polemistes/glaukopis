use serde_json::{Value, json};

use super::book::Book;
use super::feet_tests::noted;
use super::flow::*;
use super::flow_tests::{chapter, prose, put_to_look_at, small};
use super::paging::{Holds, Page, Piece};
use crate::page_tests::{
    STYLE, corners, design, figure, figure_with, gallery, in_box, made, made_of, nothing_is_lost, pieces, quoted,
};
use crate::read::adjusting::Nearer;
use crate::read::adjusting_tests::{adjusted, made as made_with};
use crate::read::design::Design;
use crate::read::reading::Step;
use crate::read::reading_tests::{
    of, read_in, read_whole, read_with_pictures, section, shows, with_boxed, with_number,
};
use crate::read::shapes::{Around, Outline};
use crate::read::sheet::Rect;
use crate::tell::map_tests::maps_are_right;
use glaukopis_document::fixtures::{boxed, captioned, count, kind, para, text};
use glaukopis_document::{Block, Document, Inline, Section, Stand};

/// A picture that is not there, so wide, at a side or in the middle, with or without text beside it.
pub(crate) fn shot(wide: u8, side: Option<Stand>, around: Option<bool>, caption: &str) -> Block {
    figure_with(&("none".into(), "png"), caption, |figure| {
        let Block::Figure { width, align, wrap, .. } = figure else { panic!() };
        (*width, *align, *wrap) = (wide, side, around);
    })
}

/// A page of 260 by 400 within its margins.
fn plain(more: Value) -> Design {
    let mut all = json!({"pages": {"text": {"width": 300, "height": 440, "outer": 20}}});
    if let (Some(all), Some(more)) = (all.as_object_mut(), more.as_object()) {
        for (name, said) in more {
            match (all.get_mut(name).and_then(|of| of["text"].as_object_mut()), said.get("text")) {
                (Some(there), Some(said)) => there.extend(said.as_object().unwrap().clone()),
                _ => _ = all.insert(name.clone(), said.clone()),
            }
        }
    }
    design(all)
}

/// The pictures on a page, each with where it stands there.
fn pictures(page: &Page) -> Vec<(Of, Rect)> {
    let room = |piece: &Piece, put: &Put| match put.what {
        Stands::Picture { width, height, .. } => {
            let (x, y) = piece.at(put);
            Some((put.of, Rect { x, y, width, height }))
        }
        _ => None,
    };
    pieces(page).flat_map(|(_, p)| p.filled.things.iter().filter_map(move |put| room(p, put))).collect()
}

/// Holds that no letters of the text stand on a picture in it, or nearer to
/// it than is said, where they go round it.
pub(super) fn nothing_stands_on_a_picture(flow: &Flow, pages: &[Page]) {
    for page in pages {
        for piece in page.text() {
            let things = &piece.filled.things;
            // What stands sideways has nothing beside it.
            for put in things.iter().filter(|p| matches!(p.what, Stands::Picture { .. }) && !piece.filled.is_turned(p))
            {
                // In a cell nothing goes round it, and what is written there stands over it or under it.
                if let Some(cell) = cell_of(flow, put.of) {
                    let (top, foot) = (put.y, put.y + picture_height(put));
                    for line in things.iter().filter(|line| cell_of(flow, line.of) == Some(cell)) {
                        let Stands::Line(chosen) = &line.what else { continue };
                        let up = flow.text(line.of).unwrap().reach(chosen).0;
                        let is_clear = line.y < top + 5.5 || line.y - up * 0.5 > foot - 0.1;
                        assert!(is_clear, "{} {up} on {top} {foot} in {cell:?} of {}", line.y, page.number);
                    }
                    continue;
                }
                let stands = flow.standing(put.of.item()).unwrap();
                let (around, away) = match stands.around {
                    Around::None => (Around::Square, 0.0),
                    around => (around, stands.away - 2.5),
                };
                let one = std::slice::from_ref(put);
                let about = flow.outlines(one, (0.0, 0.0), (around, away.max(0.0)), ((0.0, 0.0), 0.0));
                stands_clear(flow, piece, &about, page.number, Some(put.of.item()));
            }
        }
    }
}

/// The cell that something stands in: its table, and its place there.
fn cell_of(flow: &Flow, of: Of) -> Option<(usize, &[Step])> {
    let Of::Cell { item, .. } = of else { return None };
    let (_, cell) = flow.in_cell_of(of)?.place.steps.split_last()?;
    Some((item, cell))
}

fn picture_height(put: &Put) -> f64 {
    let Stands::Picture { height, .. } = put.what else { unreachable!() };
    height
}

fn stands_clear(flow: &Flow, piece: &Piece, about: &[Outline], number: usize, but: Option<usize>) {
    for line in &piece.filled.things {
        let Stands::Line(chosen) = &line.what else { continue };
        if matches!(line.of, Of::Kept { item, .. } if Some(item) == but) {
            continue;
        }
        let up = flow.text(line.of).unwrap().reach(chosen).0;
        // Lines over the picture are not beside it, however near.
        let beside = |o: &Outline| line.y > o.room.y + 5.5 && line.y - up * 0.5 < o.room.foot();
        for o in about.iter().filter(|o| beside(o)) {
            if let Some((left, right)) = o.between(line.y - up * 0.5, line.y) {
                let (from, to) = (line.x, line.x + chosen.room.width);
                let words = &flow.text(line.of).unwrap().ready.text[chosen.start..chosen.end];
                assert!(to <= left + 0.1 || from >= right - 0.1, "{words} {from} {to} on {left} {right} of {number}");
            }
        }
    }
}

#[test]
fn a_picture_stands_where_it_was_written_with_what_is_said_of_it() {
    let doc = of(vec![prose(30, 1), shot(50, None, None, "What it shows."), prose(30, 2)]);
    let (flow, pages) = made(&doc, &plain(json!({})));
    let [(_, room)] = pictures(&pages[0])[..] else { panic!() };
    // Half as wide as the text and in the middle of it, as high as it is to be.
    assert_eq!((room.width, room.x), (130.0, 85.0));
    assert!((room.height - 130.0 * 0.66).abs() < 0.01);
    let things = &pages[0].text().next().unwrap().filled.things;
    let lines: Vec<&Put> = things.iter().filter(|p| matches!(p.what, Stands::Line(_))).collect();
    let caption = lines.iter().position(|p| matches!(p.of, Of::Kept { .. })).unwrap();
    // The words under it begin at its side; the text over and under it keeps its distance.
    assert!((lines[caption].x - 65.0).abs() < 0.01 && lines[caption].y > room.foot() - 20.0 + 6.0);
    assert!(lines[caption - 1].y + 12.0 < room.y - 20.0 + 3.0);
    assert!(lines[caption + 1].y > lines[caption].y + 12.0 + 6.0);
    // The paragraph after it stands in as after any other.
    let Stands::Line(line) = lines[caption + 1].what else { panic!() };
    assert_eq!(line.room.x, 14.0);
    assert_eq!(flow.read.items[2].style, "figure");
}

#[test]
fn what_is_said_of_a_picture_stands_at_any_side_of_it() {
    let at = |side: &str| {
        let d = plain(json!({"styles": {"figure": {"captionAt": side, "align": "start"}}}));
        let (_, pages) = made(&of(vec![shot(100, None, None, "Some words that are said of it.")]), &d);
        let [(_, room)] = pictures(&pages[0])[..] else { panic!() };
        let things = &pages[0].text().next().unwrap().filled.things;
        let line = things.iter().find(|p| matches!(p.of, Of::Kept { .. })).unwrap();
        (room, line.x + 20.0, line.y + 20.0)
    };
    let (room, x, y) = at("under");
    assert!(room.width == 260.0 && x == 20.0 && y > room.foot());
    let (room, x, y) = at("over");
    assert!(room.width == 260.0 && x == 20.0 && y < room.y);
    let (room, x, y) = at("beside");
    assert!((room.width - 156.0).abs() < 0.01 && x > room.x + room.width && y < room.y + 12.0);
    let (room, x, y) = at("on");
    assert!(room.width == 260.0 && x == 26.0 && y < room.foot() && y > room.foot() - 16.0);
}

#[test]
fn a_picture_that_has_no_room_waits_for_the_next_page_and_the_text_goes_on() {
    let wait = |put_off: bool| {
        let d = plain(json!({"styles": {"figure": {"putOff": put_off}}}));
        let mut open = 0;
        for before in (40..400).step_by(24) {
            let blocks =
                vec![prose(before, 1), shot(100, None, None, "It is said."), prose(90, 2), prose(80, 3), prose(60, 4)];
            let (flow, pages) = made(&of(blocks), &d);
            nothing_stands_on_a_picture(&flow, &pages);
            let on = pages.iter().position(|p| !pictures(p).is_empty()).unwrap();
            let (_, room) = pictures(&pages[on])[0];
            let first = pages[on]
                .text()
                .next()
                .unwrap()
                .filled
                .things
                .iter()
                .find(|p| matches!(p.what, Stands::Line(_)) && matches!(p.of, Of::Item(_)));
            // It stands at the top of its page, or after what is written before it.
            let after = first.is_some_and(|line| line.y + 20.0 < room.y);
            assert!(after || (room.y - 20.0).abs() < 0.01, "{room:?}");
            for page in &pages[..pages.len() - 1] {
                let piece = page.text().next().unwrap();
                open += usize::from(piece.filled.height < piece.space.height - 4.0 * 14.0);
            }
        }
        open
    };
    let (gone_on, ended) = (wait(true), wait(false));
    assert!(gone_on == 0 && ended > 4, "{gone_on} {ended}");
}

/// Where something on every page leaves less room than it is high, it has no room on any, and is as large as there is.
#[test]
fn a_picture_that_has_no_room_on_any_page_is_made_smaller() {
    let band = json!({"carries": "nothing", "empty": true, "inner": 0, "outer": 0, "top": 0, "height": 300, "order": 1, "away": 4});
    let d = plain(json!({"pages": {"text": {"boxes": {"band": band}}}}));
    let (_, pages) = made(&of(vec![prose(40, 1), shot(100, None, None, ""), prose(300, 2)]), &d);
    let all: Vec<Rect> = pages.iter().flat_map(pictures).map(|(_, room)| room).collect();
    let [room] = all[..] else { panic!("{all:?}") };
    // Between the band and the foot of the text, where at its whole width it would be 171 high.
    assert!(room.y >= 320.0 && room.foot() <= 420.5 && room.height > 40.0, "{room:?}");
}

#[test]
fn pictures_come_in_their_order_and_before_the_next_chapter() {
    for before in (10..300).step_by(31) {
        let mut doc = of(vec![
            prose(before, 1),
            shot(100, None, None, "The first."),
            prose(20, 2),
            shot(30, None, None, "The second, that is small."),
            shot(100, None, None, "The third."),
            prose(20, 3),
        ]);
        doc.sections.push(section("e2", 1, "Second", vec![prose(40, 5)]));
        let d = plain(json!({"uses": {"level-1": {"begins": "page"}}}));
        let (flow, pages) = made(&doc, &d);
        let shown: Vec<usize> = pages.iter().flat_map(pictures).map(|(of, _)| of.item()).collect();
        assert!(shown.is_sorted() && shown.len() == 3, "{shown:?}");
        let second = pages.iter().position(|p| in_box(&flow, p, "text").starts_with("Second")).unwrap();
        assert!(pages[second..].iter().all(|p| pictures(p).is_empty()) && second == pages.len() - 1);
    }
}

#[test]
fn a_picture_over_all_columns_that_has_no_room_leaves_no_hole() {
    let d = plain(json!({
        "pages": {"text": {"width": 520, "boxes": {"text": {"columns": 2, "gap": 12}}}}, "styles": {"figure": {"across": true}}
    }));
    let mut over = 0;
    for before in (20..700).step_by(34) {
        let blocks = vec![prose(before / 2, 1), prose(before / 2, 4), shot(100, None, None, "It is said.")];
        let (flow, pages) = made(&of([blocks, chapter(before)[..14].to_vec()].concat()), &d);
        let page = pages.iter().position(|p| !pictures(p).is_empty()).unwrap();
        let (_, room) = pictures(&pages[page])[0];
        assert_eq!((room.x, room.width), (20.0, 480.0));
        over += usize::from(room.y > 20.1);
        for page in &pages[..pages.len() - 1] {
            let foot = page.text().map(Piece::foot).fold(0.0, f64::max);
            assert!(foot > 420.0 - 4.0 * 14.0, "{before}: {foot} on {}", page.number);
            // The text goes down one column and then the other, over the picture and under it.
            let items = page.text().flat_map(|p| &p.filled.things).map(|p| p.of.item());
            let items: Vec<usize> = items.filter(|n| flow.shots(*n).is_empty()).collect();
            assert!(items.is_sorted(), "{items:?}");
        }
    }
    assert!(over > 3, "{over}");
}

#[test]
fn notes_stand_under_what_goes_over_all_columns_where_no_text_comes_after_it() {
    let d = |begins: &str| {
        plain(json!({
            "pages": {"text": {"width": 520, "boxes": {"text": {"columns": 2, "gap": 12}}}},
            "styles": {"figure": {"across": true}, "heading-1": {"across": true, "begins": begins}}
        }))
    };
    let Block::Paragraph { content, .. } = noted(8, 2, &[(5, 9)]) else { panic!() };
    let over = || captioned(shot(40, None, None, ""), content.clone());
    // As the last of all, with a note in the text over it, in its caption, and in both; and before a chapter whose name
    // goes over all columns too.
    let all = [
        vec![noted(60, 1, &[(10, 6)]), shot(40, None, None, "It is said.")],
        vec![over()],
        vec![noted(60, 1, &[(10, 6), (30, 40)]), over()],
    ];
    for blocks in all {
        for (begins, more) in [("page", false), ("page", true), ("text", true)] {
            let mut doc = of(blocks.clone());
            if more {
                doc.sections.push(section("e2", 1, "The second", vec![prose(30, 4)]));
            }
            let (flow, pages) = made(&doc, &d(begins));
            assert_eq!(pages.len(), if more && begins == "page" { 2 } else { 1 });
            let flow = &flow;
            let notes = pieces(&pages[0]).flat_map(|(_, piece)| {
                let notes = piece.filled.things.iter().filter(|put| matches!(put.of, Of::Note { .. }));
                notes.map(move |put| (flow.note(put.of), piece.at(put).1))
            });
            let (_, picture) = pictures(&pages[0])[0];
            let notes: Vec<_> = notes.collect();
            assert!(!notes.is_empty() && notes.iter().all(|(_, y)| *y > picture.foot()), "{notes:?} {picture:?}");
        }
    }
}

#[test]
fn what_goes_over_all_columns_waits_where_the_notes_over_it_have_no_room_under_it() {
    let d = |high: f64| {
        plain(json!({
            "pages": {"text": {"width": 520, "height": high, "boxes": {"text": {"columns": 2, "gap": 12}}}},
            "styles": {"figure": {"across": true}}
        }))
    };
    let mut waited = 0;
    for (high, goes_on) in (330..400).step_by(4).flat_map(|high| [(f64::from(high), false), (f64::from(high), true)]) {
        let mut blocks = vec![noted(60, 1, &[(10, 6)]), shot(60, None, None, "It is said.")];
        blocks.extend(goes_on.then(|| prose(80, 3)));
        let (_, pages) = made(&of(blocks), &d(high));
        let is_note = |put: &Put| matches!((put.of, &put.what), (Of::Note { .. }, Stands::Line(_)));
        let noted: Vec<bool> =
            pages.iter().map(|page| pieces(page).any(|(_, piece)| piece.filled.things.iter().any(is_note))).collect();
        assert!(noted[0] && !noted[1..].contains(&true), "{high} {goes_on}: {noted:?}");
        waited += usize::from(pictures(&pages[0]).is_empty());
    }
    assert!(waited > 0 && waited < 36, "{waited}");
}

#[test]
fn a_note_that_goes_on_from_a_chapter_in_columns_is_printed_before_one_whose_name_goes_over_them_all() {
    let d = plain(json!({
        "pages": {"text": {"width": 520, "boxes": {"text": {"columns": 2, "gap": 12}}}},
        "styles": {"heading-1": {"across": true, "begins": "page"}}
    }));
    let mut doc = of(vec![noted(300, 1, &[(290, 900)])]);
    doc.sections.push(section("e2", 1, "The second", vec![prose(30, 4)]));
    let (flow, pages) = made(&doc, &d);
    assert!(in_box(&flow, pages.last().unwrap(), "text").starts_with("The second"));
}

#[test]
fn a_picture_is_never_higher_than_the_page() {
    let (folder, all) = gallery();
    // Half again as high as it is wide: on a page that is lower than that it is made less.
    let d = design(json!({"pages": {"text": {"width": 440, "height": 340, "outer": 20}}}));
    let doc = of(vec![prose(50, 1), figure(&all[1], "What is said of it."), prose(50, 2)]);
    let (flow, pages) = made_of(read_with_pictures(&doc, &d, STYLE, Some(folder.path().into())), &d);
    let (of, room) = pages.iter().flat_map(pictures).next().unwrap();
    assert!(room.height > 250.0 && room.foot() < 320.0 && (room.height / room.width - 1.5).abs() < 0.01, "{room:?}");
    assert!((room.x + room.width / 2.0 - 220.0).abs() < 0.01);
    assert!(flow.picture_of(of).is_some());
}

#[test]
fn text_goes_beside_a_picture_and_on_under_it() {
    for (side, seed) in [(Stand::Left, 0), (Stand::Right, 3)] {
        let mut beside = 0;
        for before in (20..300).step_by(17) {
            let blocks =
                vec![prose(before, seed), shot(40, Some(side), Some(true), "It is said."), prose(70, 2), prose(90, 4)];
            let blocks = [blocks, chapter(seed)[..6].to_vec()].concat();
            let (flow, pages) = made(&of(blocks), &plain(json!({})));
            nothing_stands_on_a_picture(&flow, &pages);
            let page = pages.iter().find(|p| !pictures(p).is_empty()).unwrap();
            let (_, room) = pictures(page)[0];
            assert_eq!((room.width, room.x), (104.0, if side == Stand::Left { 20.0 } else { 176.0 }));
            let lines = page.text().next().unwrap().filled.things.iter().filter_map(|p| match (&p.what, p.of) {
                (Stands::Line(line), Of::Item(_)) => Some((p.y + 20.0, p.x + 20.0, line.room.width)),
                _ => None,
            });
            let narrow: Vec<_> = lines.filter(|l| l.0 > room.y && l.0 < room.foot()).collect();
            beside += narrow.len();
            for (y, x, width) in &narrow {
                let first = if *width < 259.0 && side == Stand::Left { *x >= 136.0 - 0.01 } else { *x < 60.0 };
                assert!(first && *width < 150.0, "{y} {x} {width} {room:?}");
            }
            // It is as high up as the letters of the first line beside it.
            if let Some(first) = narrow.first() {
                assert!((first.0 - room.y - 6.8).abs() < 0.6, "{} {}", first.0, room.y);
            }
        }
        assert!(beside > 60, "{beside}");
    }
}

#[test]
fn text_goes_along_the_shape_of_what_is_in_its_way() {
    let (folder, all) = gallery();
    let of_shape = |figure: Value, which: usize| {
        let d = plain(json!({"styles": {"figure": figure}}));
        let round = figure_with(&all[which], "", |figure| {
            let Block::Figure { width, align, wrap, .. } = figure else { panic!() };
            (*width, *align, *wrap) = (50, Some(Stand::Right), Some(true));
        });
        let doc = of(vec![prose(10, 1), round, prose(120, 2), prose(120, 5)]);
        let (flow, pages) = made_of(read_with_pictures(&doc, &d, STYLE, Some(folder.path().into())), &d);
        nothing_stands_on_a_picture(&flow, &pages);
        let (_, room) = pictures(&pages[0])[0];
        let things = &pages[0].text().next().unwrap().filled.things;
        let widths = things.iter().filter_map(|p| match (&p.what, p.of) {
            (Stands::Line(line), Of::Item(item)) if item > 1 => {
                (p.y + 20.0 > room.y && p.y + 14.0 < room.foot()).then_some(line.room.x + line.room.width)
            }
            _ => None,
        });
        widths.collect::<Vec<f64>>()
    };
    // Cut to a round one, and one that is round itself: the lines in the middle are the shortest.
    for (said, which) in [(json!({"shape": "round"}), 0), (json!({}), 3)] {
        let widths = of_shape(said, which);
        let least = widths.iter().copied().fold(f64::INFINITY, f64::min);
        assert!(widths.len() > 5 && widths[0] > least + 12.0, "{widths:?}");
        let middle = widths.iter().position(|w| *w == least).unwrap();
        assert!(middle > 1 && middle + 2 < widths.len(), "{widths:?}");
    }
    // Round the room it stands in, or with a ground of its own, all are alike.
    for (said, which) in [(json!({"around": "square"}), 3), (json!({}), 2)] {
        let widths = of_shape(said, which);
        assert!(widths.len() > 5 && widths.iter().all(|w| (w - widths[0]).abs() < 0.01), "{widths:?}");
    }
}

#[test]
fn pictures_beside_each_other_are_as_high_as_each_other() {
    let (folder, all) = gallery();
    let row = Block::Row {
        items: vec![figure(&all[0], "The first."), figure(&all[1], "The second, of which more is said.")],
    };
    let d = plain(json!({}));
    let doc = of(vec![prose(20, 1), row, prose(20, 2)]);
    let (_, pages) = made_of(read_with_pictures(&doc, &d, STYLE, Some(folder.path().into())), &d);
    let [(a, left), (b, right)] = pictures(&pages[0])[..] else { panic!() };
    assert_eq!((a, b), (Of::Picture { item: 2, nth: 0 }, Of::Picture { item: 2, nth: 1 }));
    assert!((left.height - right.height).abs() < 0.01 && left.y == right.y && left.width > 2.0 * right.width);
    assert!(
        (left.width + 12.0 + right.width - 260.0).abs() < 0.01 && (right.x - left.x - left.width - 12.0).abs() < 0.01
    );
}

/// Three pictures beside each other between two paragraphs, of which the text says how wide each is.
fn three_beside(widths: [u8; 3]) -> Document {
    let row = Block::Row { items: widths.iter().map(|width| shot(*width, None, None, "")).collect() };
    of(vec![prose(20, 1), row, prose(20, 2)])
}

/// What was asked on the pages of the width of the second of three beside each other, as the window says it.
fn asked_of_the_second(said: Value) -> Nearer {
    let from = json!({"steps": [{"block": 1}, {"of": 1}], "at": 0});
    adjusted(json!([{"id": "a", "element": "e1", "on": "picture", "from": from, "said": said}]))
}

/// How wide the pictures of a book are, in their order; and that they stand on one line, apart as they are to be.
fn widths_of(book: &Book) -> Vec<f64> {
    let all = pictures(&book.pages[0]);
    for pair in all.windows(2) {
        let ((_, left), (_, right)) = (&pair[0], &pair[1]);
        assert!((right.x - left.x - left.width - 12.0).abs() < 0.01, "{all:?}");
    }
    all.iter().map(|(_, at)| (at.width * 100.0).round() / 100.0).collect()
}

#[test]
fn one_of_several_beside_each_other_is_as_wide_as_it_was_asked_and_the_others_share_what_is_left() {
    // A text of 280, and twice 12 between the three: 256 to share.
    let design = small(280.0, 400.0, json!({}));
    let doc = three_beside([100, 100, 100]);
    let wide = |said: Value| widths_of(&made_with(&doc, &design, &asked_of_the_second(said)));
    assert_eq!(widths_of(&made_with(&doc, &design, &Nearer::default())), [85.33, 85.33, 85.33]);
    // Wider, and narrower, than it would be; and so wide.
    assert_eq!(wide(json!({"width": {"by": 40}})), [65.33, 125.33, 65.33]);
    assert_eq!(wide(json!({"width": {"by": -40}})), [105.33, 45.33, 105.33]);
    assert_eq!(wide(json!({"width": 40})), [108.0, 40.0, 108.0]);
    assert_eq!(wide(json!({"wide": 0.5})), [58.0, 140.0, 58.0]);
    // As wide as all of them: the others keep a tenth of the room each.
    assert_eq!(wide(json!({"width": 280})), [25.6, 204.8, 25.6]);
    assert_eq!(wide(json!({"wide": 1})), [25.6, 204.8, 25.6]);
}

#[test]
fn what_the_text_says_of_the_others_holds_beside_one_asked_on_the_pages() {
    let design = small(280.0, 400.0, json!({}));
    // The first is said to be half as wide as the others: they share the rest as they did.
    let doc = three_beside([50, 100, 100]);
    assert_eq!(widths_of(&made_with(&doc, &design, &Nearer::default())), [51.2, 102.4, 102.4]);
    assert_eq!(widths_of(&made_with(&doc, &design, &asked_of_the_second(json!({"width": 100})))), [52.0, 100.0, 104.0]);
    // Each is said to take a fifth of the text: they keep that where there is room, and fill no more of it.
    let doc = three_beside([20, 20, 20]);
    assert_eq!(widths_of(&made_with(&doc, &design, &Nearer::default())), [51.2, 51.2, 51.2]);
    assert_eq!(widths_of(&made_with(&doc, &design, &asked_of_the_second(json!({"width": 100})))), [51.2, 100.0, 51.2]);
    assert_eq!(widths_of(&made_with(&doc, &design, &asked_of_the_second(json!({"width": 200})))), [28.0, 200.0, 28.0]);
    // One that is narrower than the others keeps the least as they do, where one is asked to be as wide as all.
    let doc = three_beside([30, 100, 100]);
    assert_eq!(widths_of(&made_with(&doc, &design, &asked_of_the_second(json!({"width": 280})))), [25.6, 204.8, 25.6]);
}

#[test]
fn the_width_asked_of_one_beside_others_holds_when_the_pages_follow_a_change() {
    let design = small(280.0, 400.0, json!({}));
    let mut doc = three_beside([100, 100, 100]);
    let read = |doc: &Document, nearer: &Nearer| read_whole(doc, &design, nearer, "chicago-author-date", None);
    let wider = asked_of_the_second(json!({"width": {"by": 40}}));
    // The width asked is followed, as the text that is written after it is.
    let mut book = made_with(&doc, &design, &Nearer::default());
    book.follow(read(&doc, &wider));
    assert_eq!(widths_of(&book), [65.33, 125.33, 65.33]);
    doc.sections[0].blocks[2] = prose(60, 7);
    let made = book.follow(read(&doc, &wider));
    assert!(!made.is_empty());
    assert_eq!(widths_of(&book), [65.33, 125.33, 65.33]);
    doc.sections[0].blocks[0] = prose(30, 4);
    book.follow(read(&doc, &wider));
    assert_eq!(widths_of(&book), [65.33, 125.33, 65.33]);
    book.follow(read(&doc, &Nearer::default()));
    assert_eq!(widths_of(&book), [85.33, 85.33, 85.33]);
}

#[test]
fn notes_in_what_is_said_of_a_picture_stand_with_those_of_its_page() {
    let said = |n: usize| {
        let Block::Paragraph { content, .. } = noted(8, n, &[(5, 9)]) else { panic!() };
        captioned(shot(60, None, (n % 2 == 1).then_some(true), ""), content)
    };
    for before in (20..300).step_by(37) {
        let doc = of(vec![noted(before, 1, &[(9, 12)]), said(0), noted(60, 2, &[(7, 20)]), said(1), prose(70, 3)]);
        let (flow, pages) = made(&doc, &plain(json!({})));
        nothing_stands_on_a_picture(&flow, &pages);
        for page in &pages {
            let things = &page.text().next().unwrap().filled.things;
            let has = |item: usize| things.iter().any(|p| matches!(p.of, Of::Note { item: n, .. } if n == item));
            for (of, _) in pictures(page) {
                assert!(has(of.item()), "{before}");
            }
        }
    }
    // In a box of its own a picture has them right under it.
    let mut one = said(0);
    if let Block::Row { items } = &mut one
        && let Block::Figure { id, .. } = &mut items[0]
    {
        *id = "shot".into();
    }
    let boxed = json!({"picture": {"carries": {"figure": "shot"}, "outer": -90, "width": 80, "top": 0}});
    let (flow, pages) = made(&of(vec![prose(20, 1), one]), &design(json!({"pages": {"text": {"boxes": boxed}}})));
    let there = pages[0].boxes.iter().find(|b| &*b.name == "picture").unwrap();
    let last = there.holds.pieces()[0].filled.things.last().unwrap();
    assert!(matches!(last.of, Of::Note { .. }) && flow.note(last.of) == Some(0));
}

#[test]
fn a_box_in_the_way_has_the_text_go_round_it() {
    let round = json!({
        "carries": "nothing", "shape": "round", "ground": "#dddddd", "away": 8,
        "top": 100, "outer": -40, "width": 140, "height": 140, "order": 1
    });
    let at_foot = json!({"carries": "nothing", "ground": "#eeeeee", "order": 1, "away": 8, "foot": 0, "inner": 0, "width": 90, "height": 80});
    for (which, boxes) in [json!({"round": round}), json!({"round": round, "low": at_foot})].into_iter().enumerate() {
        for columns in [1, 2] {
            let mut boxes = boxes.clone();
            boxes["text"] = json!({"columns": columns, "gap": 12});
            let d = plain(json!({"pages": {"text": {"boxes": boxes, "width": if columns == 1 { 300 } else { 460 }}}}));
            let blocks = (0..20).map(|n| noted(30 + n * 5, n, &[(9, 6 + n), (20, 4)]));
            let (flow, pages) = made(&of(blocks.collect()), &d);
            let mut beside = 0;
            for page in &pages {
                for of in page.boxes.iter().filter(|b| matches!(&*b.name, "round" | "low")) {
                    let sides = of.shape.sides(&of.room);
                    for piece in page.text() {
                        let about = Outline::of(&sides, 5.5).moved(-piece.corner().0, -piece.corner().1);
                        stands_clear(&flow, piece, &[about], page.number, None);
                        let full = piece.space.width;
                        let narrow = |p: &&Put| matches!(p.what, Stands::Line(line) if line.room.width < full - 20.0);
                        beside += piece.filled.things.iter().filter(narrow).count();
                    }
                }
            }
            assert!(beside > 40, "{which} {columns}: {beside}");
        }
    }
}

#[test]
fn a_box_in_the_middle_of_the_text_has_it_go_on_at_both_sides_where_there_is_room() {
    // Text 300 wide; the box from 120 to 180 in it, with 8 kept clear: some 110 at each side.
    let boxed = json!({"carries": "nothing", "ground": "#dddddd", "order": 1, "away": 8, "top": 150, "inner": 120, "width": 60, "height": 60});
    let d = plain(json!({"pages": {"text": {"boxes": {"there": boxed}}}}));
    let (flow, pages) = made(&of(chapter(2)), &d);
    let page = &pages[0];
    let there = page.boxes.iter().find(|b| &*b.name == "there").unwrap();
    let piece = page.text().next().unwrap();
    let (left_of, right_of) = (there.room.x - piece.corner().0, there.room.x + there.room.width - piece.corner().0);
    let lines: Vec<(f64, f64, &super::lines::Line)> = piece
        .filled
        .things
        .iter()
        .filter_map(|p| match &p.what {
            Stands::Line(line) => Some((p.y, p.x, line)),
            _ => None,
        })
        .collect();
    let mut pairs = 0;
    for pair in lines.windows(2) {
        let [(y, x, left), (y2, x2, right)] = pair else { unreachable!() };
        if (y - y2).abs() < 0.01 {
            pairs += 1;
            // The left first, and the text goes on from it at the right of the box.
            assert!(
                x + left.room.width <= left_of + 0.01 && *x2 >= right_of - 0.01,
                "{x} {} {x2} {left_of} {right_of}",
                left.room.width
            );
            assert_eq!(left.next, right.start);
        }
    }
    assert!(pairs >= 3, "{pairs} lines with another beside them");
    let sides = there.shape.sides(&there.room);
    let about = Outline::of(&sides, 5.5).moved(-piece.corner().0, -piece.corner().1);
    stands_clear(&flow, piece, &[about], page.number, None);
}

#[test]
fn text_over_and_under_only_passes_what_is_in_its_way() {
    let boxed = json!({
        "carries": "nothing", "ground": "#dddddd", "around": "none", "order": 1, "away": 8, "top": 150, "inner": 80, "width": 60, "height": 60
    });
    let d = plain(json!({"pages": {"text": {"boxes": {"there": boxed}}}}));
    let (_, pages) = made(&of(chapter(2)), &d);
    for page in &pages[..pages.len() - 1] {
        let things = &page.text().next().unwrap().filled.things;
        let ys: Vec<f64> = things.iter().filter(|p| matches!(p.what, Stands::Line(_))).map(|p| p.y).collect();
        assert!(ys.iter().any(|y| *y < 142.0) && ys.iter().any(|y| *y > 218.0));
        assert!(ys.iter().all(|y| *y < 143.0 || *y > 218.0), "{ys:?}");
        assert!(things.iter().all(|p| !matches!(p.what, Stands::Line(line) if line.room.width < 245.0)));
    }
}

#[test]
fn a_paragraph_on_a_ground_has_one_room_beside_a_picture() {
    let d = plain(json!({"styles": {"quote": {"ground": "#eeeeee", "inset": 6}}}));
    for before in [4, 30, 60] {
        let blocks = vec![
            prose(before, 1),
            shot(40, Some(Stand::Left), Some(true), ""),
            quoted(&"Words of another that go on for some lines. ".repeat(4)),
            prose(90, 2),
        ];
        let (_, pages) = made(&of(blocks), &d);
        let things = &pages[0].text().next().unwrap().filled.things;
        let (_, room) = pictures(&pages[0])[0];
        let grounds = things.iter().filter_map(|p| match p.what {
            Stands::Ground { width, height, .. } => Some(Rect { x: p.x + 20.0, y: p.y + 20.0, width, height }),
            _ => None,
        });
        for ground in grounds.collect::<Vec<_>>() {
            let apart = ground.x >= room.x + room.width + 11.9 || ground.y >= room.foot() + 11.9;
            assert!(apart, "{ground:?} {room:?}");
        }
    }
}

// ---- beside their lines

/// The boxes of a name on a page, each with the first words in it.
fn boxes_of<'p>(flow: &Flow, page: &'p Page, name: &str) -> Vec<(&'p super::paging::PageBox, String)> {
    let there = page.boxes.iter().filter(|b| &*b.name == name && !b.holds.pieces().is_empty());
    let words = |b: &super::paging::PageBox| {
        let things = b.holds.pieces().iter().flat_map(|p| &p.filled.things);
        let line = things.filter_map(|p| match p.what {
            Stands::Line(line) => Some(flow.text(p.of)?.ready.text[line.start..line.end].to_owned()),
            _ => None,
        });
        line.collect::<Vec<_>>().join(" ")
    };
    there.map(|b| (b, words(b))).collect()
}

/// Nothing in a margin stands over another, or past its ends, where no box says that it has too little room.
pub(super) fn margins_are_clear(page: &Page, names: &[&str], (top, foot): (f64, f64)) {
    if page.boxes.iter().any(|b| b.over) {
        return;
    }
    let mut rooms: Vec<Rect> = page
        .boxes
        .iter()
        .filter(|b| names.contains(&&*b.name) && (!b.holds.pieces().is_empty() || matches!(b.holds, Holds::Same(_))))
        .map(|b| b.room)
        .collect();
    rooms.sort_by(|a, b| a.y.total_cmp(&b.y));
    assert!(rooms.windows(2).all(|w| w[1].y > w[0].foot()), "{rooms:?} on {}", page.number);
    assert!(rooms.iter().all(|r| r.y > top - 0.01 && r.foot() < foot + 0.01), "{rooms:?} on {}", page.number);
}

#[test]
fn notes_stand_beside_the_lines_that_call_them() {
    let beside = json!({"carries": "notes", "by": "line", "outer": -90, "width": 80});
    let d = design(json!({
        "pages": {"text": {"boxes": {"notes": beside}}}, "styles": {"note": {"size": 7, "lineSpacing": 9, "align": "start"}}
    }));
    for seed in 0..6 {
        let blocks = (0..14).map(|n| noted(40 + (n * 7 + seed * 11) % 60, n, &[(9, 3 + (n + seed) % 11), (30, 8)]));
        let (flow, pages) = made(&of(blocks.collect()), &d);
        let mut near = 0;
        for page in &pages {
            margins_are_clear(page, &["notes"], (20.0, 320.0));
            let text = page.text().next().unwrap();
            assert!(text.filled.things.iter().all(|p| !matches!(p.of, Of::Note { .. })));
            let mut last = None;
            for (there, _) in boxes_of(&flow, page, "notes") {
                let piece = &there.holds.pieces()[0];
                let first = piece.filled.things.iter().find(|p| matches!(p.what, Stands::Line(_))).unwrap();
                let Of::Note { item, nth } = first.of else { panic!() };
                let n = flow.note(first.of);
                assert!(n > last);
                last = n;
                let at = flow.calls(item)[nth].at;
                let line = text.filled.things.iter().find(
                    |p| matches!(p.what, Stands::Line(l) if p.of == Of::Item(item) && l.start <= at && at < l.next),
                );
                // At the height of its line, where others leave it room there.
                near += usize::from(line.is_some_and(|l| (text.at(l).1 - piece.at(first).1).abs() < 0.01));
            }
        }
        assert!(near * 2 > flow.read.notes.len(), "{near}");
    }
}

#[test]
fn notes_and_elements_share_a_margin() {
    let mut d = design(json!({
        "pages": {"text": {"height": 420, "boxes": {
            "notes": {"carries": "notes", "by": "line", "outer": -90, "width": 80},
            "asides": {"by": "line", "outer": -90, "width": 80, "ground": "#eeeeee", "inset": 4,
                "style": {"size": 7, "lineSpacing": 9, "align": "start"}},
            "there": shows("page-number", json!({"outer": -90, "width": 80, "top": 200}))
        }}},
        "styles": {"note": {"size": 7, "lineSpacing": 9, "align": "start"}}
    }));
    // Every chapter has pages of its own, with a box for the element that stands beside its lines.
    for c in 0..4 {
        let page = json!({"boxes": {"asides": {"carries": {"element": format!("p{c}")}}}});
        d.pages.insert(format!("text-{c}"), serde_json::from_value(page).unwrap());
        let used = json!({"page": format!("text-{c}")});
        d.uses.insert(format!("#e{c}"), serde_json::from_value(used).unwrap());
    }
    for seed in 0..8 {
        let mut doc = with_number(&Document::default());
        for c in 0..4 {
            let mut blocks: Vec<Block> = chapter(seed + c)[..5].to_vec();
            blocks[1] = noted(50, c, &[(9, 9), (30, 14)]);
            blocks.insert(2 + c % 3, shot(100, None, None, "It is said."));
            doc.sections.push(section(&format!("e{c}"), 1, &format!("Chapter {c}"), blocks));
            doc.sections.push(section(&format!("p{c}"), 2, "", vec![prose(12 + seed, c)]));
        }
        let (flow, pages) = made(&doc, &d);
        for page in &pages {
            margins_are_clear(page, &["notes", "asides", "there"], (20.0, 400.0));
        }
        let asides: usize = pages.iter().map(|p| boxes_of(&flow, p, "asides").len()).sum();
        assert_eq!(asides, 4);
    }
}

#[test]
fn a_note_beside_its_line_that_is_higher_than_the_page_goes_on() {
    let beside = json!({"carries": "notes", "by": "line", "outer": -90, "width": 80});
    let d = design(json!({"pages": {"text": {"boxes": {"notes": beside}}}}));
    let (flow, pages) = made(&of(vec![noted(30, 1, &[(9, 260), (20, 12)]), prose(60, 3)]), &d);
    assert!(pages.len() > 2);
    for page in &pages {
        margins_are_clear(page, &["notes"], (20.0, 320.0));
    }
    let on: Vec<usize> = pages.iter().map(|p| boxes_of(&flow, p, "notes").len()).collect();
    assert!(on.iter().all(|n| *n > 0), "{on:?}");
}

#[test]
fn long_words_in_the_margin_stand_on_more_lines_under_each_other() {
    use glaukopis_document::fixtures::{lines, mark};
    let said = "what another book has in this place, and why";
    let verse = lines(
        "line",
        vec![
            (Some(mark().margin(said).done()), "Sing, goddess, the wrath"),
            (Some(mark().margin("sic").done()), "of Achilles son of Peleus,"),
            (None, "the ruinous"),
        ],
    );
    let (flow, pages) = made(&of(vec![verse]), &design(json!({})));
    let piece = pages[0].text().next().unwrap();
    let there: Vec<(usize, f64)> = piece
        .filled
        .things
        .iter()
        .filter_map(|p| match &p.what {
            Stands::Aside { words, what, width: Some(width), align } => {
                assert!(p.x > piece.space.width && piece.at(p).0 + width < 340.0 - 11.0);
                Some((flow.aside_in(words, *what, *width, *align).1.len(), p.y))
            }
            Stands::Aside { words, .. } => {
                assert_eq!(words, "sic");
                Some((1, p.y))
            }
            _ => None,
        })
        .collect();
    let [(many, first), (1, second)] = there[..] else { panic!("{there:?}") };
    assert!(many > 1 && second > first + (many - 1) as f64 * 14.0, "{there:?}");
}

#[test]
fn what_is_turned_and_cut_is_drawn_so() {
    let d = design(json!({
        "pages": {"text": {"boxes": {
            "turned": shows("look", json!({"outer": -90, "width": 60, "top": 20, "turn": 30, "ground": "#eeeeee", "corners": 4})),
            "cut": {"carries": "nothing", "shape": corners(&json!([[0, 0], [1, 0.5], [0, 1]])), "ground": "#333333", "outer": -60, "width": 20, "top": 120, "height": 20},
            "line": {"carries": "nothing", "border": "#333333", "borderSides": "top", "borderDash": [3, 2], "outer": -90, "width": 80, "top": 200, "height": 0}
        }}}
    }));
    let doc = of(vec![para(vec![text("A line."), Inline::Break, text("Another.")])]);
    let (flow, pages) = made(&with_boxed(&doc, &[("look", "Look")]), &d);
    let svg = crate::tell::drawing::svg(&flow, &pages[0], &Default::default());
    assert!(svg.contains("stroke-dasharray") && svg.contains("0.866"), "{svg}");
    assert_eq!(pages[0].boxes.iter().filter(|b| b.turn != 0.0).count(), 1);
}

/// Pictures in every way they can stand, to be looked at: `GLAUKOPIS_PAGES=<folder>` says where they are put.
#[test]
fn pictures_to_look_at() {
    let (folder, all) = gallery();
    let shown = |which: usize, wide: u8, side: Option<Stand>, around: bool, caption: &str| {
        figure_with(&all[which], caption, |figure| {
            let Block::Figure { width, align, wrap, .. } = figure else { panic!() };
            (*width, *align, *wrap) = (wide, side, around.then_some(true));
        })
    };
    let items = [
        "A short one.",
        "One that goes on for some lines beside the picture, as it would in a book of cooking.",
        "The last of them.",
    ];
    let item = |n: usize| kind("item", vec![text(items[n])]);
    let quote = || quoted("Words of another, on a ground of their own, that stand beside a picture as all else does.");
    let formula = Block::Equation { id: "q".into(), tex: "a^2 + b^2 = c^2".into(), align: None };
    let formula = captioned(formula, vec![text("("), count("", "1"), text(")")]);
    let (left, right) = (Some(Stand::Left), Some(Stand::Right));
    let blocks = vec![
        prose(50, 1),
        shown(1, 40, left, true, "At a side, with its text beside it."),
        prose(60, 2),
        item(0),
        item(1),
        item(2),
        prose(40, 3),
        shown(3, 45, right, true, ""),
        prose(30, 4),
        quote(),
        formula,
        prose(60, 5),
        shown(0, 100, None, false, "As wide as the text."),
        prose(40, 6),
        Block::Row {
            items: vec![
                shown(2, 100, None, false, "Three"),
                shown(1, 100, None, false, "beside"),
                shown(0, 100, None, false, "each other."),
            ],
        },
        prose(70, 7),
        shown(1, 55, None, false, "In the middle, and smaller."),
        prose(50, 8),
    ];
    let text = json!({"width": 380, "height": 560, "outer": 40, "inner": 40, "top": 40, "foot": 40});
    let figure = [
        json!({}),
        json!({"captionAt": "beside", "ground": "#f2efe8", "border": "#8a7a5a", "inset": 6, "corners": 5}),
        json!({"captionAt": "on", "shape": "round", "turn": 8}),
        json!({"captionAt": "over", "shape": corners(&json!([[0, 0.1], [0.9, 0], [1, 0.9], [0.1, 1]])), "border": "#8a7a5a", "borderDash": [4, 2], "inset": 5}),
        json!({"across": true}),
    ];
    for (n, figure) in figure.into_iter().enumerate() {
        let mut page = text.clone();
        if n == 4 {
            page["width"] = json!(560);
            page["boxes"] = json!({"text": {"columns": 2, "gap": 18}});
        }
        let caption = if n == 2 { json!({"colour": "#ffffff", "align": "middle"}) } else { json!({}) };
        let d = design(json!({
            "pages": {"text": page},
            "styles": {"figure": figure, "caption": caption, "quote": {"ground": "#e8eef0", "inset": 6}}
        }));
        let doc = of(blocks.clone());
        let (flow, pages) = made_of(read_with_pictures(&doc, &d, STYLE, Some(folder.path().into())), &d);
        nothing_stands_on_a_picture(&flow, &pages);
        super::flow_tests::look_at(&flow, &pages, &d, &format!("pictures-{n}"));
    }
}

fn put_on(page: &Page) -> impl Iterator<Item = &Put> {
    page.boxes.iter().flat_map(|of| of.holds.pieces()).flat_map(|piece| &piece.filled.things)
}

/// Where the lines of some words stand on a page: from where, how high up, and how wide.
fn words_at(flow: &Flow, page: &Page, words: &str) -> Vec<(f64, f64, f64)> {
    let of = |put: &Put| match put.what {
        Stands::Line(line) => {
            let text = flow.text(put.of)?;
            let set = text.set(&line);
            text.ready.text[line.start..line.end].contains(words).then_some((put.x + set.start, put.y, set.width))
        }
        _ => None,
    };
    put_on(page).filter_map(of).collect()
}

#[test]
fn a_line_with_the_source_stands_under_a_table_whose_caption_is_over_it_and_where_that_ends() {
    let source = || kind("source", vec![text("By one who counted.")]);
    let doc = |rows: usize| {
        let table = crate::set::table_tests::table(rows, 2, |r, c| vec![text(&format!("{r} and {c}"))]);
        of(vec![
            prose(30, 1),
            kind("table-caption", vec![text("How many")]),
            Block::Table(table),
            source(),
            prose(40, 2),
        ])
    };
    let d = plain(json!({"styles": {"source": {"based": "caption"}}}));
    let (flow, pages) = made(&doc(4), &d);
    let (over, under) = (words_at(&flow, &pages[0], "How many")[0], words_at(&flow, &pages[0], "By one")[0]);
    assert!(over.1 < under.1 && words_at(&flow, &pages[0], "4 and 1")[0].1 < under.1);
    let (flow, pages) = made(&doc(80), &d);
    let on =
        |words: &str| (0..pages.len()).filter(|&n| !words_at(&flow, &pages[n], words).is_empty()).collect::<Vec<_>>();
    let ends = on("80 and 1");
    assert_eq!((on("How many"), on("By one")), (vec![0], ends.clone()));
    assert!(ends[0] > 0);
}

#[test]
fn what_goes_along_with_several_beside_each_other_stands_under_them_all() {
    let row = Block::Row { items: vec![shot(50, None, None, ""), shot(50, None, None, "")] };
    let doc = of(vec![row, kind("caption", vec![text("Two of them.")]), prose(30, 1)]);
    let (flow, pages) = made(&doc, &plain(json!({})));
    let foot = put_on(&pages[0]).filter_map(|put| match put.what {
        Stands::Picture { height, .. } => Some(put.y + height),
        _ => None,
    });
    let foot = foot.fold(0.0, f64::max);
    let said = words_at(&flow, &pages[0], "Two of them.")[0];
    assert!(said.1 > foot && said.1 < foot + 25.0, "{said:?} under {foot}");
}

#[test]
fn the_number_beside_an_equation_is_a_caption_that_stands_at_the_end_of_its_line() {
    let equation = |tex: &str| Block::Equation { id: "q".into(), tex: tex.into(), align: None };
    let number = || kind("caption", vec![text("("), count("", "1"), text(")")]);
    let refers = Inline::refers("q", Default::default());
    let doc = of(vec![para(vec![text("As in "), refers]), equation("a^2 + b^2 = c^2"), number(), prose(30, 1)]);
    let of_equation = |more: Value| {
        let d = plain(json!({"styles": {"equation": more}}));
        let (flow, pages) = made(&doc, &d);
        maps_are_right(&doc, &Book::new(read_in(&doc, &d, STYLE), d.clone()));
        assert_eq!(words_at(&flow, &pages[0], "As in (1)").len(), 1);
        let whole = put_on(&pages[0]).find_map(|put| match put.what {
            Stands::Whole { scale, .. } => Some((put.x, put.y, flow.whole(put.of)?.width().to_pt() * scale)),
            _ => None,
        });
        let after = words_at(&flow, &pages[0], "").iter().map(|line| line.1).nth(2).unwrap();
        (whole.unwrap(), words_at(&flow, &pages[0], "(1)")[1], after)
    };
    let (whole, said, after) = of_equation(json!({}));
    assert!((said.0 + said.2 - 260.0).abs() < 0.5 && (said.1 - whole.1).abs() < 0.01, "{whole:?} {said:?}");
    assert!((whole.0 + whole.2 / 2.0 - 130.0).abs() < 0.5);
    // Before it, or under it, as is said.
    let (whole, said, _) = of_equation(json!({"signFirst": true}));
    assert!(said.0 < 0.5 && (said.1 - whole.1).abs() < 0.01);
    let (whole, said, lower) = of_equation(json!({"captionAt": "under", "captionRoom": 9}));
    assert!(said.1 > whole.1 + 9.0 && lower > after + 9.0, "{whole:?} {said:?} {lower} {after}");
}

#[test]
fn the_number_of_an_equation_is_as_large_as_the_text_and_that_of_an_image_is_bold_in_its_caption() {
    let number = |s: &str| Inline::Text {
        text: s.into(),
        marks: [("kind".to_owned(), json!({"name": "caption-number"}))].into(),
    };
    let equation = Block::Equation { id: "q".into(), tex: "a = b".into(), align: None };
    let doc = of(vec![
        equation,
        kind("caption", vec![text("(1)")]),
        shot(50, None, None, ""),
        kind("caption", vec![number("Figure 1."), text(" An owl.")]),
    ]);
    // The caption of a type is as large as that says, the number of an equation as the text all the same.
    let d = plain(
        json!({"styles": {"text": {"size": 10}, "caption": {"size": 7}, "caption-number": {"colour": "#aa0000"}}}),
    );
    let (flow, _) = made(&doc, &d);
    let [of_equation, of_image] = [1, 2].map(|item| flow.text(Of::Kept { item, nth: 0 }).unwrap().ready.clone());
    let look = |of: &crate::read::ready::Ready, at: usize| {
        let look = of.look_at(at);
        (look.size, look.weight, look.colour.clone())
    };
    assert_eq!(look(&of_equation, 1).0, 10.0);
    assert_eq!(look(&of_image, 3), (7.0, 600, "#aa0000".to_owned()));
    assert_eq!((look(&of_image, 12).0, look(&of_image, 12).1), (7.0, 400));
}

#[test]
fn a_formula_that_is_wider_than_its_box_is_told_of_where_it_is_not_made_smaller() {
    use crate::tell::told::Trouble;
    let formula = Block::Equation { id: "q".into(), tex: "a^2 + b^2 = c^2".into(), align: None };
    let doc = of(vec![prose(20, 1), formula, prose(20, 2)]);
    let told = |fits: bool| {
        let (flow, pages) = made(&doc, &small(48.0, 900.0, json!({"equation": {"fits": fits}})));
        crate::tell::on_pages::past(&flow, &pages)
    };
    assert!(told(true).is_empty(), "{:?}", told(true));
    let all = told(false);
    assert!(matches!(&all[..], [Trouble::Past { wide: true, turned: false, page: 1, .. }]), "{all:?}");
}

#[test]
fn no_word_is_divided_across_a_round_image() {
    let (folder, all) = gallery();
    let list = |words: &str| kind("numbered", vec![text(words)]);
    let long =
        "Extraordinarily philosophical characteristics were unexplained by battlements notwithstanding everything.";
    let blocks = (0..9).flat_map(|n| [prose(40 + n * 23, n), list(long)]).collect();
    let mut doc = of(blocks);
    doc.boxed.push(Section { blocks: vec![figure(&all[3], "")], ..boxed("seen", "") });
    // A narrow column and a wide one, with an image so large; which stands in the middle, and at either side, where the
    // corners over it and under it have text too as it is large.
    for (width, size) in [(178.0, 56.0), (369.0, 224.0)] {
        for hyphenate in [true, false] {
            let (mut pairs, mut divided) = ([0, 0], 0);
            for (which, at) in [(0, (width - size) / 2.0), (1, 0.0), (1, width - size)] {
                let image = |top: f64| {
                    shows(
                        "seen",
                        json!({"shape": "round", "away": 8, "order": 1,
                        "inner": at, "top": top, "width": size, "height": size}),
                    )
                };
                let boxes = json!({"high": image(31.0), "low": image(320.0)});
                let page = json!({"width": width + 40.0, "height": 620, "inner": 20, "outer": 20, "boxes": boxes});
                let d = design(json!({"pages": {"text": page}, "styles": {"text": {"hyphenate": hyphenate}}}));
                let book = Book::new(read_with_pictures(&doc, &d, STYLE, Some(folder.path().into())), d);
                // Every word is printed, once.
                nothing_is_lost(&book.flow, &book.pages);
                maps_are_right(&doc, &book);
                for piece in book.pages.iter().flat_map(Page::text) {
                    let lines = piece.filled.things.iter().filter_map(|put| match &put.what {
                        Stands::Line(line) => Some((put, *line)),
                        _ => None,
                    });
                    let lines: Vec<_> = lines.collect();
                    for (n, (put, line)) in lines.iter().enumerate() {
                        let words = &book.flow.text(put.of).unwrap().ready.text;
                        assert!(line.next > line.start, "a part with nothing in it is none");
                        let is_followed = lines.get(n + 1).is_some_and(|(next, _)| (next.y - put.y).abs() < 0.01);
                        pairs[which] += usize::from(is_followed);
                        divided += usize::from(line.hyphen);
                        assert!(
                            !is_followed || words[..line.next].ends_with([' ', '-']),
                            "{:?}",
                            &words[line.start..line.end]
                        );
                    }
                }
                let name = format!("round-image-{width}-{at}-{hyphenate}");
                put_to_look_at(&book.flow, &book.pages, &book.design, &name);
            }
            assert!(pairs[0] > 12 && (pairs[1] > 12) == (size > 100.0), "{width}: {pairs:?}");
            assert_eq!(divided > 12, hyphenate, "{width}: {divided}");
        }
    }
}
