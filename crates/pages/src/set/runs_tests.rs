//! Text that begins on the line where what is before it ends: after a
//! heading that is run into it, and the notes at a foot one after another.

use serde_json::{Value, json};

use super::book::Book;
use super::feet_tests::{gibbon, noted};
use super::figure_tests::shot;
use super::flow::{Flow, Of, Stands};
use super::flow_tests::*;
use super::lines::Line;
use super::paging::Page;
use crate::page_tests::nothing_is_lost;
use crate::read::adjusting_tests::{adjusted, made};
use crate::read::design::Design;
use crate::read::letters;
use crate::read::reading::Step;
use crate::read::reading_tests::{of, read_in, section};
use crate::read::settings::Look;
use crate::tell::map_tests::{look_at_maps, maps_are_right};
use glaukopis_document::fixtures::{captioned, kind, lines, para, text};
use glaukopis_document::{Block, Cell, Document, Inline, Numbering, Table};

/// Headings that the text after them is run into.
fn heading(more: Value) -> Value {
    let mut said = json!({"begins": "text", "runIn": true, "runRoom": 9, "align": "start", "size": 10.5, "lineSpacing": 14, "italic": true, "weight": 400});
    said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    json!({"heading-1": said})
}

/// A document of one element with a name, and what stands in it.
fn named(name: &str, blocks: Vec<Block>) -> Document {
    Document { language: Some("en".into()), sections: vec![section("e1", 1, name, blocks)], ..Default::default() }
}

/// The last line of the first thing in a document and the first of the next, with where they stand on the first page that has the second.
fn two(flow: &Flow, pages: &[Page]) -> [(f64, Line); 2] {
    let items: Vec<usize> = (0..flow.read.items.len()).filter(|&n| flow.text(Of::Item(n)).is_some()).collect();
    let on = pages.iter().find(|page| lines_of(page).iter().any(|l| l.0 == items[1])).unwrap();
    let all = lines_of(on);
    let of = |item: usize| all.iter().filter(move |l| l.0 == item).map(|l| (l.1, l.2));
    [of(items[0]).next_back().unwrap_or_default(), of(items[1]).next().unwrap()]
}

/// How far after the end of the heading the text begins on its line; none where it begins under it.
fn runs(flow: &Flow, pages: &[Page]) -> Option<f64> {
    let [(a, over), (b, under)] = two(flow, pages);
    let items: Vec<usize> = (0..flow.read.items.len()).filter(|&n| flow.text(Of::Item(n)).is_some()).collect();
    let [over, under] = [(items[0], over), (items[1], under)].map(|(n, line)| reach_of(flow, Of::Item(n), &line));
    (a == b).then_some(under.0 - over.1)
}

fn looked(doc: &Document, design: &Design, name: &str) -> Book {
    let book = Book::new(read_in(doc, design, "chicago-author-date"), design.clone());
    sound(&book.flow, &book.pages);
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(doc, &book);
    look_at(&book.flow, &book.pages, design, name);
    look_at_maps(&book, name);
    book
}

#[test]
fn text_begins_on_the_last_line_of_the_heading_before_it() {
    let styles = heading(json!({"before": 20, "after": 12}));
    let design = small(240.0, 300.0, styles.clone());
    let book = looked(&named("Of the owl", vec![prose(60, 1), prose(40, 2)]), &design, "run-in");
    let after = runs(&book.flow, &book.pages).unwrap();
    assert!((after - 9.0).abs() < 1.0, "{after}");
    let all = lines_of(&book.pages[0]);
    // All are as far apart as lines of the text, those of the first among them, and each is as wide as the box.
    let steps: Vec<f64> = all.windows(2).map(|two| two[1].1 - two[0].1).collect();
    assert_eq!((steps[0], steps[1]), (0.0, 14.0));
    assert!(steps[1..].iter().all(|step| (step - 14.0).abs() < 0.01), "{steps:?}");
    // That line ends where the others do, and the one after it begins at the side.
    let ends = |n: usize| all[n].2.room.x + all[n].2.room.width;
    assert!((ends(1) - 240.0).abs() < 0.01 && all[2].2.room.x == 0.0 && ends(2) == 240.0);
    // Without it, it begins under the heading, as far as that says.
    let without = small(240.0, 300.0, heading(json!({"before": 20, "after": 12, "runIn": false})));
    let (flow, pages) = set(&named("Of the owl", vec![prose(60, 1), prose(40, 2)]), &without);
    assert!(runs(&flow, &pages).is_none() && (two(&flow, &pages)[1].0 - two(&flow, &pages)[0].0 - 26.0).abs() < 0.01);
}

#[test]
fn a_heading_of_several_lines_has_the_text_on_its_last() {
    let name = "Of the owl and of all that it saw from the roofs of the city when the day had ended";
    let doc = named(name, vec![prose(60, 1), prose(40, 2)]);
    let mut seen = [0, 0];
    for width in (150..300).step_by(5) {
        let design = small(f64::from(width), 300.0, heading(json!({"size": 13, "lineSpacing": 17})));
        let book =
            if width == 200 { looked(&doc, &design, "run-in-many") } else { made(&doc, &design, &adjusted(json!([]))) };
        let (flow, pages) = (&book.flow, &book.pages);
        sound(flow, pages);
        let heading: Vec<_> = lines_of(&pages[0]).into_iter().filter(|l| l.0 == 0).collect();
        // Those of the heading are as far apart as they say.
        assert!(heading.len() > 1 && heading.windows(2).all(|two| (two[1].1 - two[0].1 - 17.0).abs() < 0.01));
        let left = f64::from(width) - reach_of(flow, Of::Item(0), &heading.last().unwrap().2).1;
        let runs = runs(flow, pages);
        seen[usize::from(runs.is_some())] += 1;
        // It is where there is room for a few words, or under the heading.
        if left < 80.0 {
            assert_eq!(runs, None, "{width}: {left}");
        } else if left > 9.0 + 14.0 * 10.5 {
            assert!(runs.is_some(), "{width}: {left}");
        }
    }
    assert!(seen[0] > 2 && seen[1] > 8, "{seen:?}");
}

#[test]
fn the_line_stands_where_there_is_room_for_the_letters_of_both() {
    let blocks = || vec![prose(60, 1), prose(40, 2)];
    let after = |more: Value| {
        let design = small(240.0, 420.0, heading(more));
        let mut doc = of(blocks());
        doc.sections.push(section("e2", 1, "Of the owl", blocks()));
        let (flow, pages) = set(&doc, &design);
        let all = lines_of(&pages[0]);
        let n = all.iter().position(|l| flow.read.items[l.0].place.element.as_deref() == Some("e2")).unwrap();
        assert_eq!(all[n].1, all[n + 1].1);
        // To the line before it, and from it to the one after.
        (all[n].1 - all[n - 1].1, all[n + 2].1 - all[n + 1].1)
    };
    // A small heading stands as far from the lines about it as the text does, and no letters of a large one meet others.
    assert_eq!(after(json!({"before": 0, "size": 8, "lineSpacing": 9})), (14.0, 14.0));
    let (over, under) = after(json!({"before": 0, "size": 20, "lineSpacing": 24}));
    assert!(over > 18.0 && (14.0..18.0).contains(&under), "{over} {under}");
    // And at the top of a page the letters of both are in it, which `sound` holds.
    for size in [7, 10, 18] {
        let design = small(240.0, 300.0, heading(json!({"size": size, "lineSpacing": size + 3})));
        let (flow, pages) = set(&named("Of the owl", blocks()), &design);
        let [(y, _), _] = two(&flow, &pages);
        let text = letters::reach(flow.look(Of::Item(1))).0;
        assert!(y + 0.01 >= text && runs(&flow, &pages).is_some());
    }
}

#[test]
fn what_cannot_stand_on_the_line_of_the_heading_begins_under_it_as_if_nothing_were_said() {
    let word = |s: &str| vec![text(s)];
    let long = || prose(60, 1);
    let quote = |n: usize| {
        let Block::Paragraph { content, .. } = prose(60, n) else { panic!() };
        kind("quote", content)
    };
    let formula = Block::Equation { id: "q".into(), tex: "a".into(), align: None };
    let styles: Vec<(&str, Value, Vec<Block>)> = vec![
        ("a picture", json!({}), vec![shot(40, None, None, "It is said."), long()]),
        ("a picture beside the text", json!({}), vec![shot(30, None, Some(true), ""), long()]),
        ("a formula", json!({}), vec![formula, long()]),
        ("a page that begins", json!({"quote": {"begins": "page"}}), vec![quote(1), long()]),
        ("a break", json!({}), vec![Block::Break { what: glaukopis_document::BreakKind::Page }, long()]),
        ("a ground", json!({"quote": {"ground": "#eeeeee", "inset": 4}}), vec![quote(1), long()]),
        ("large letters", json!({"text-after-heading-1": {"dropLines": 3}}), vec![long(), long()]),
        (
            "a sign apart",
            json!({"item": {"signApart": true}}),
            vec![kind("item", word("An item of some words that go on for a line or two, as they do.")), long()],
        ),
        ("a heading with a ground", json!({"heading-1": {"ground": "#eeeeee"}}), vec![long()]),
        ("a heading in the middle of a wide line", json!({"heading-1": {"align": "end"}}), vec![long()]),
        ("no room for a word", json!({"text": {"indentEnd": 140}}), vec![long(), long()]),
    ];
    for (what, more, blocks) in styles {
        let design = |run: bool| {
            let mut styles = heading(json!({"runIn": run, "before": 10, "after": 8}));
            for (name, said) in more.as_object().unwrap() {
                let there = styles.as_object_mut().unwrap().entry(name).or_insert_with(|| json!({}));
                there.as_object_mut().unwrap().extend(said.as_object().unwrap().clone());
            }
            small(240.0, 300.0, styles)
        };
        let doc = named("Of the owl", blocks);
        let nothing = adjusted(json!([]));
        let (now, usual) = (made(&doc, &design(true), &nothing), made(&doc, &design(false), &nothing));
        let put = |book: &Book| {
            format!("{:?}", book.pages.iter().flat_map(Page::text).map(|p| &p.filled.things).collect::<Vec<_>>())
        };
        assert_eq!(put(&now), put(&usual), "{what}");
    }
}

#[test]
fn a_heading_with_a_sign_before_it_or_over_it_is_run_in_after_its_name() {
    for (how, more, lines) in [
        ("over", json!({"signOver": true, "sign": "Chapter 1"}), 2),
        ("apart", json!({"signApart": true, "indentStart": 24, "sign": "1."}), 1),
        ("in", json!({"sign": "§ 1"}), 1),
    ] {
        let mut said = heading(json!({"numbered": true, "before": 8}));
        said["heading-1"].as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
        let design = small(240.0, 300.0, said);
        let book = looked(&named("Of the owl", vec![prose(40, 1)]), &design, &format!("run-in-sign-{how}"));
        let all = lines_of(&book.pages[0]);
        assert_eq!(all.iter().filter(|l| l.0 == 0).count(), lines, "{how}");
        assert_eq!(all[lines - 1].1, all[lines].1, "{how}");
        let sign = put(&book.pages[0]).iter().find(|p| p.what == Stands::Sign);
        assert_eq!(sign.map(|sign| sign.y), (how == "apart").then_some(all[0].1), "{how}");
    }
    // A number may stand alone where the name is not printed, as of a paragraph of a law.
    let mut doc = named("Of the owl", vec![prose(40, 1)]);
    doc.sections[0].printed = Some(false);
    let mut said = heading(json!({"numbered": true, "sign": "§ 1"}));
    said["heading-1-nameless"] = json!({"weight": 700});
    let book = looked(&doc, &small(240.0, 300.0, said), "run-in-number");
    assert_eq!(words(&book.flow, &book.pages[0])[0], "§ 1");
    assert!(runs(&book.flow, &book.pages).is_some());
}

#[test]
fn the_name_of_what_stands_under_an_element_is_not_run_into_its_own() {
    let mut styles = heading(json!({}));
    styles["heading-2"] = json!({"runIn": true, "before": 6});
    let mut doc = named("Of the owl", vec![]);
    doc.sections.push(section("e2", 2, "By night", vec![prose(40, 1)]));
    let (flow, pages) = set(&doc, &small(240.0, 300.0, styles));
    let all = lines_of(&pages[0]);
    assert!(all[0].1 < all[1].1 && all[1].1 == all[2].1, "{:?}", words(&flow, &pages[0]));
}

#[test]
fn a_heading_and_its_text_are_never_parted() {
    let design = small(240.0, 300.0, heading(json!({"before": 10, "withNext": false})));
    let (mut at_foot, mut ran) = (0, 0);
    for before in (20..420).step_by(3) {
        let mut doc = of(vec![prose(before, 1)]);
        // One whose first line calls a note as high as a page has little room for.
        let first = if before % 2 == 0 { prose(50, 2) } else { noted(50, 2, &[(2, 60)]) };
        doc.sections.push(section("e2", 1, "Of the owl", vec![first, prose(50, 3)]));
        let (flow, pages) = set(&doc, &design);
        let e2 = |n: usize| flow.read.items[n].place.element.as_deref() == Some("e2");
        for page in &pages {
            let all = lines_of(page);
            if let Some(n) = all.iter().position(|l| flow.read.items[l.0].opens && e2(l.0)) {
                assert!(n + 2 < all.len() && all[n + 1].1 == all[n].1, "{before}: page {}", page.number);
                ran += 1;
                at_foot += usize::from(n + 4 > all.len());
            }
        }
    }
    assert!(ran > 100 && at_foot > 3, "{ran} {at_foot}");
}

#[test]
fn text_that_is_run_in_keeps_to_the_grid() {
    let mut styles = heading(json!({"size": 12, "lineSpacing": 15, "before": 18, "grid": false}));
    styles["text"] = json!({"grid": true});
    let mut design = small(240.0, 420.0, styles);
    say(&mut design, json!({"grid": 14}));
    let name = "Of the owl and of all that it saw from the roofs of the city";
    let mut doc = of(vec![prose(60, 1)]);
    doc.sections.push(section("e2", 1, name, vec![prose(50, 2), prose(40, 4)]));
    let book = looked(&doc, &design, "run-in-grid");
    let all = lines_of(&book.pages[0]);
    let opens = |n: usize| book.flow.read.items[n].opens;
    let first = all.iter().find(|l| !opens(l.0)).unwrap().1;
    for (item, y, line) in all.iter().filter(|l| !opens(l.0)) {
        let by = (y - first) / 14.0;
        assert!((by - by.round()).abs() < 0.001, "{y} of {item}: {line:?}");
    }
    let of_it: Vec<f64> = all.iter().filter(|l| l.0 == 2).map(|l| l.1).collect();
    assert!(of_it.len() == 2 && (of_it[1] - of_it[0] - 15.0).abs() < 0.01, "{of_it:?}");
}

#[test]
fn text_that_is_run_in_goes_round_what_is_in_its_way() {
    // Something round at the right, beside every height that the heading may come to.
    let round = json!({"carries": "nothing", "shape": "round", "away": 6, "outer": 0, "width": 110, "top": 60, "height": 110, "order": 1, "ground": "#cccccc"});
    let mut ran = 0;
    for before in (4..90).step_by(4) {
        let mut design = small(300.0, 420.0, heading(json!({"before": 8})));
        say(&mut design, json!({"boxes": {"round": round}}));
        let mut doc = of(vec![prose(before, 1)]);
        doc.sections.push(section("e2", 1, "Of the owl", vec![prose(70, 2), prose(40, 3)]));
        let book = looked(&doc, &design, &format!("run-in-round-{before}"));
        for (item, y, line) in lines_of(&book.pages[0]) {
            let (from, to) = reach_of(&book.flow, Of::Item(item), &line);
            // The middle of it, from the top left corner of the text, and how near the letters come to that.
            let (x, mid, r) = (245.0, 115.0, 55.0);
            let near = |x: f64| (x, y - 4.0);
            let apart = [near(from), near(to)].map(|(a, b)| ((a - x).powi(2) + (b - mid).powi(2)).sqrt());
            assert!(apart.iter().all(|apart| *apart > r), "{before}: {y} {from} {to}");
        }
        let all = lines_of(&book.pages[0]);
        ran += usize::from(all.windows(2).any(|two| two[0].1 == two[1].1));
    }
    assert!(ran > 12, "{ran}");
}

#[test]
fn text_from_right_to_left_begins_at_the_left_of_its_heading() {
    let words = "הינשוף של אתנה הביט על העיר הישנה ולא נעלם מעיניו דבר מכל אשר נע תחת החומות בלילה ההוא עד אור הבוקר ";
    let doc = |heading: &str, of_text: &str| named(heading, vec![para(vec![text(&of_text.repeat(3))])]);
    let of = |align: &str| {
        let mut styles = heading(json!({"align": align}));
        styles["text"] = json!({"align": "end"});
        small(260.0, 300.0, styles)
    };
    let book = looked(&doc("על הינשוף", words), &of("end"), "run-in-back");
    let [(a, over), (b, under)] = two(&book.flow, &book.pages);
    let [over, under] = [(0, over), (1, under)].map(|(n, line)| reach_of(&book.flow, Of::Item(n), &line));
    assert!(a == b && under.1 < over.0 - 8.0 && (over.1 - 260.0).abs() < 1.0, "{under:?} {over:?}");
    // One that stands at the left has nothing there, and neither has one that runs the other way.
    for (heading, text, align) in
        [("על הינשוף", words, "start"), ("Of the owl", words, "start"), ("על הינשוף", "So it was said. ", "end")]
    {
        let book = made(&doc(heading, text), &of(align), &adjusted(json!([])));
        let [a, b] = two(&book.flow, &book.pages);
        assert!(a.0 < b.0, "{heading} {align}");
    }
}

#[test]
fn what_is_run_in_holds_in_columns_and_in_what_boxes_carry() {
    let aside = json!({"carries": {"element": "a"}, "heading": true, "outer": -108, "width": 100, "top": 0, "style": {"size": 8, "lineSpacing": 10}});
    let mut design = small(300.0, 300.0, heading(json!({"before": 10, "size": 8, "lineSpacing": 10})));
    say(&mut design, json!({"width": 560, "outer": 120, "boxes": {"text": {"columns": 2}, "aside": aside}}));
    let mut doc = named("First", vec![prose(90, 1), prose(40, 2)]);
    for n in 0..8 {
        doc.sections.push(section(
            &format!("e{}", n + 2),
            1,
            &format!("Of the owl {n}"),
            vec![prose(60 + n * 9, n), prose(30, n + 3)],
        ));
    }
    doc.sections.insert(1, section("a", 1, "Beside it", vec![prose(30, 4), prose(20, 5)]));
    let book = Book::new(read_in(&doc, &design, "chicago-author-date"), design.clone());
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(&doc, &book);
    look_at(&book.flow, &book.pages, &design, "run-in-columns");
    let pieces = book.pages.iter().flat_map(|page| &page.boxes).flat_map(|of| of.holds.pieces());
    let mut ran = 0;
    for piece in pieces {
        let lines: Vec<(f64, usize)> = piece
            .filled
            .things
            .iter()
            .filter(|p| matches!(p.what, Stands::Line(_)))
            .map(|p| (p.y, p.of.item()))
            .collect();
        ran += lines.windows(2).filter(|two| two[0].0 == two[1].0 && two[0].1 != two[1].1).count();
    }
    assert!(ran >= 9, "{ran}");
}

#[test]
fn a_heading_over_all_columns_is_run_in_only_where_there_is_one() {
    let mut design = small(300.0, 300.0, heading(json!({"across": true})));
    let doc = named("Of the owl", vec![prose(60, 1), prose(40, 2)]);
    let (flow, pages) = set(&doc, &design);
    assert!(runs(&flow, &pages).is_some());
    // In columns it is as if nothing were said.
    let mut usual = small(300.0, 300.0, heading(json!({"across": true, "runIn": false})));
    let put = |design: &mut Design| {
        say(design, json!({"boxes": {"text": {"columns": 2}}}));
        let book = made(&doc, design, &adjusted(json!([])));
        format!("{:?}", book.pages.iter().flat_map(Page::text).map(|p| &p.filled.things).collect::<Vec<_>>())
    };
    assert_eq!(put(&mut design), put(&mut usual));
}

#[test]
fn a_line_that_two_texts_stand_on_is_counted_once() {
    // A speaker stands on the line of what is said.
    let styles = json!({"speaker": {"runIn": true, "runRoom": 6, "before": 4, "after": 0}, "line": {"between": 0}});
    let mut design = small(240.0, 420.0, styles.clone());
    (design.lines.pages, design.lines.every) = (true, 1);
    let said = |who: &str, n: usize| [kind("speaker", vec![text(who)]), prose(30, n)];
    let doc = of((0..6).flat_map(|n| said(["Agamemnon", "A watchman"][n % 2], n)).collect());
    let book = looked(&doc, &design, "run-in-speakers");
    let page = &book.pages[0];
    let numbers: Vec<(f64, String)> = put(page)
        .iter()
        .filter_map(|p| match &p.what {
            Stands::Aside { words, .. } => Some((p.y, words.clone())),
            _ => None,
        })
        .collect();
    let mut heights: Vec<f64> =
        lines_of(page).iter().filter(|l| !book.flow.read.items[l.0].opens).map(|l| l.1).collect();
    heights.dedup();
    let counted: Vec<(f64, String)> = heights.iter().enumerate().map(|(n, y)| (*y, (n + 1).to_string())).collect();
    assert_eq!(numbers, counted);
    assert_eq!(column(page).filled.lines, heights.len());
    // The lines of a poem go on from it as well, each of the others at its side.
    let verse =
        lines("line", vec![(None, "Who goes there in the dark of the night?"), (None, "A friend of the house.")]);
    let doc = of(vec![kind("speaker", vec![text("Agamemnon")]), verse.numbered(Numbering::Counted, Some(1), None)]);
    let book = looked(&doc, &small(340.0, 420.0, styles), "run-in-verse");
    let all = lines_of(&book.pages[0]);
    let at_side = book.flow.look(Of::Item(all[3].0)).indent_start;
    assert_eq!((all.len(), all[1].1 == all[2].1, all[3].2.room.x), (4, true, at_side));
}

#[test]
fn three_texts_may_stand_on_one_line() {
    let styles = json!({"speaker": {"runIn": true, "runRoom": 6}, "quote": {"runIn": true, "runRoom": 6, "indentStart": 0, "indentEnd": 0, "lineSpacing": 14}});
    let design = small(300.0, 300.0, styles);
    let doc =
        named("", vec![kind("speaker", vec![text("Agamemnon")]), kind("quote", vec![text("aside")]), prose(50, 1)]);
    let book = looked(&doc, &design, "run-in-three");
    let all = lines_of(&book.pages[0]);
    assert!(all[0].1 == all[1].1 && all[1].1 == all[2].1 && all[3].1 == all[2].1 + 14.0, "{all:?}");
}

#[test]
fn what_is_said_of_one_heading_alone_runs_that_in() {
    let design = small(240.0, 300.0, json!({"heading-1": {"begins": "text", "size": 10.5, "lineSpacing": 14}}));
    let mut doc = of(vec![prose(50, 1)]);
    doc.sections.push(section("e2", 1, "Of the owl", vec![prose(50, 2)]));
    let at = json!({"steps": ["name"], "at": 0});
    let one = json!({"id": "a", "element": "e2", "on": "paragraph", "from": at, "to": at, "said": {"runIn": true, "runRoom": {"by": 4}}});
    let book = made(&doc, &design, &adjusted(json!([one])));
    let all = lines_of(&book.pages[0]);
    let steps: Vec<bool> = all.windows(2).map(|two| two[0].1 == two[1].1).collect();
    assert_eq!(steps.iter().filter(|same| **same).count(), 1);
    let n = steps.iter().position(|same| *same).unwrap();
    assert!(book.flow.read.items[all[n].0].place.steps == [Step::Name]);
    let [a, b] = [n, n + 1].map(|n| reach_of(&book.flow, Of::Item(all[n].0), &all[n].2));
    assert!((b.0 - a.1 - Look::default().run_room - 4.0).abs() < 1.0);
}

// ---- notes

fn together(width: f64, height: f64, styles: Value) -> Design {
    let mut design = small(width, height, styles);
    design.notes.together = true;
    design
}

/// How many lines the notes of a page have, where those on one line are one; and how many notes begin after another.
fn heights(page: &Page) -> (usize, usize) {
    let mut all: Vec<f64> = notes_of(page).iter().map(|l| l.1).collect();
    let many = all.len();
    all.dedup_by(|a, b| (*a - *b).abs() < 0.001);
    (all.len(), many - all.len())
}

#[test]
fn notes_stand_after_one_another_on_lines_that_go_on() {
    let doc = of(vec![noted(70, 1, &[(6, 3), (14, 4), (22, 30), (40, 2), (50, 12), (60, 2)]), prose(30, 2)]);
    let design = together(260.0, 420.0, json!({}));
    let book = looked(&doc, &design, "notes-together");
    let (flow, page) = (&book.flow, &book.pages[0]);
    let notes = notes_of(page);
    let (lines, beside) = heights(page);
    assert!(beside >= 4, "{lines} {beside}");
    // The lines are as far apart as those of one note, and the last stands at the foot, which `sound` holds.
    assert!(notes.windows(2).all(|two| [0.0, 11.0].iter().any(|step| (two[1].1 - two[0].1 - step).abs() < 0.01)));
    // Each is as far from the one before it as the style of notes says.
    for two in notes.windows(2).filter(|two| two[0].0 != two[1].0 && two[0].1 == two[1].1) {
        let [a, b] = [two[0], two[1]].map(|(of, _, line)| reach_of(flow, of, &line));
        assert!((b.0 - a.1 - Look::default().run_room).abs() < 0.6, "{a:?} {b:?}");
    }
    // They take less room than each on lines of its own.
    let apart = small(260.0, 420.0, json!({}));
    let (_, usual) = set(&doc, &apart);
    assert!(heights(&usual[0]).0 > lines + 2 && heights(&usual[0]).1 == 0);
}

#[test]
fn notes_stand_after_one_another_also_after_one_that_goes_on_from_the_page_before() {
    let (mut on, mut after, mut notes) = (0, 0, 0);
    for seed in 0..14 {
        let blocks = (0..12).map(|n| {
            let k = seed * 13 + n * 29;
            match k % 3 {
                0 => prose(20 + k % 90, seed + n),
                _ => noted(30 + k % 80, seed + n, &[(3, 3), (12, 12 + k % 43), (25 + k % 9, 2 + k % 70)]),
            }
        });
        let doc = of(blocks.collect());
        let design = together(240.0, 200.0 + 11.0 * seed as f64, json!({}));
        let (flow, pages) = set(&doc, &design);
        nothing_is_lost(&flow, &pages);
        for page in &pages {
            let all = notes_of(page);
            notes += all.iter().filter(|l| l.2.start == 0).count();
            let Some((first, y, line)) = all.first().copied() else { continue };
            if line.start == 0 {
                continue;
            }
            on += 1;
            // What is left of one, and the next of them where that ends.
            let last = all.iter().rfind(|l| l.0 == first).unwrap();
            let next = all.iter().find(|l| l.0 != first);
            after += usize::from(next.is_some_and(|next| next.1 == last.1));
            assert!(y <= last.1);
        }
    }
    assert!(on > 10 && after * 2 > on, "{after} of {on}, {notes}");
}

#[test]
fn notes_after_one_another_keep_their_signs_and_their_ground() {
    let notes = |line: usize| noted(60, 1, &[(6, 3), (14, 4), (22, 10 + line), (40, 2)]);
    // A sign that stands apart has its room on the line; and a ground is one for all of them.
    let apart = json!({"note": {"ground": "#eeeeee", "inset": 4, "signApart": true, "signRoom": 3, "indentStart": 12}});
    let book = looked(&of(vec![notes(12)]), &together(260.0, 420.0, apart), "notes-together-ground");
    let page = &book.pages[0];
    assert!(heights(page).1 >= 2);
    assert_eq!(put(page).iter().filter(|p| matches!(p.what, Stands::Ground { .. })).count(), 1);
    let signs: Vec<(f64, f64)> = put(page)
        .iter()
        .filter(|p| p.what == Stands::Sign)
        .map(|p| (p.x, book.flow.sign(p.of).unwrap().width))
        .collect();
    let firsts: Vec<f64> = notes_of(page).iter().filter(|l| l.2.start == 0).map(|l| l.2.room.x).collect();
    assert_eq!(signs.len(), 4);
    assert!(
        signs.iter().zip(&firsts).all(|((x, width), first)| (x + width + 3.0 - first).abs() < 0.01),
        "{signs:?} {firsts:?}"
    );
    // Called by the lines they are to, each has the number of that before it.
    let mut design = together(260.0, 420.0, json!({}));
    (design.notes.lines, design.lines.pages) = (true, true);
    let book = looked(&of(vec![notes(20)]), &design, "notes-together-lines");
    let page = &book.pages[0];
    let numbers = put(page).iter().filter(|p| matches!((&p.what, p.of), (Stands::Aside { .. }, Of::Note { .. })));
    let numbers: Vec<f64> = numbers.map(|p| p.x).collect();
    let firsts: Vec<f64> = notes_of(page).iter().filter(|l| l.2.start == 0).map(|l| l.2.room.x).collect();
    assert!(heights(page).1 >= 2 && numbers.len() == 4);
    assert!(
        numbers.iter().zip(&firsts).all(|(x, first)| x + 4.0 < *first && x + 24.0 > *first),
        "{numbers:?} {firsts:?}"
    );
}

#[test]
fn a_note_that_is_higher_than_others_moves_the_line_it_begins_on() {
    // What is high is in the first line of the second and in that of the third.
    let notes = [(6, 3), (14, 4), (22, 12), (40, 2)];
    let Block::Paragraph { content, .. } = noted(60, 1, &notes) else { panic!() };
    let design = together(260.0, 420.0, json!({}));
    let doc = of(vec![para(content)]);
    let usual = made(&doc, &design, &adjusted(json!([])));
    let places: Vec<Value> = usual.flow.read.notes.iter().map(|note| json!(note.place.steps)).collect();
    let of_line = |n: usize, before: f64| {
        let [from, to] = [0, 8].map(|at| json!({"steps": places[n], "at": at}));
        json!({"id": n.to_string(), "element": "e1", "on": "line", "from": from, "to": to, "said": {"before": before}})
    };
    let rule = |book: &Book| put(&book.pages[0]).iter().find(|p| matches!(p.what, Stands::Rule { .. })).unwrap().y;
    let on_lines = |book: &Book| {
        let mut all: Vec<Vec<usize>> = Vec::new();
        let mut y = 0.0;
        for (of, at, _) in notes_of(&book.pages[0]).into_iter().filter(|l| l.2.start == 0) {
            let n = book.flow.note(of).unwrap();
            if (at - y).abs() < 0.001 {
                all.last_mut().unwrap().push(n)
            } else {
                all.push(vec![n])
            }
            y = at;
        }
        all
    };
    assert_eq!(on_lines(&usual)[0], [0, 1, 2]);
    let book = made(&doc, &design, &adjusted(json!([of_line(1, 5.0), of_line(2, 3.0)])));
    sound(&book.flow, &book.pages);
    look_at(&book.flow, &book.pages, &design, "notes-together-high");
    assert_eq!(on_lines(&book), on_lines(&usual));
    // The line over them stands so much higher, and they as far under it as there was asked for.
    assert!((rule(&usual) - rule(&book) - 8.0).abs() < 0.01, "{} {}", rule(&usual), rule(&book));
}

/// Some pages of a book of learning, with the notes and the names that such a one has.
fn learned() -> Document {
    const SAID: [&str; 4] = [
        "The barn owl takes its prey in a darkness in which no eye that we know of could see it.* That it does so by \
         ear alone was long supposed, and first shown in a room from which all light had been shut out.* A mouse that \
         ran over dry leaves was struck eleven times of sixteen, and never missed by more than the width of a hand.",
        "Where the sound was stopped in the middle of the flight, the owl went on to where it had last been heard.* \
         It follows that the bird does not steer by what it hears on the way, as was held by some,* but has the place \
         before it leaves its perch, and keeps it.",
        "Of the two ears the left opens a little higher than the right, and is turned downwards.* So what comes from \
         below is louder in the one, and what comes from above in the other; and the owl, which hears the two against \
         each other, knows how high a thing stands by how unlike they are.",
        "None of this was known to those who first wrote of the owl. They had seen that it flies when others sleep, \
         and that it is seldom heard; and they said that it was wise.* What they meant by that is another question, to \
         which the last chapter comes back.*",
    ];
    const NOTES: [&str; 8] = [
        "Payne, “Acoustic Location,” 535.",
        "Ibid., 541–44.",
        "The room was that of the old riding school, whose windows had been covered with two layers of black cloth and a \
         third of felt; a plate that was left open there for an hour showed nothing at all.",
        "Ibid., 552.",
        "Thus still Pumphrey, “Hearing of Birds,” 79, though he had doubts of it himself.",
        "Konishi, “How the Owl Tracks Its Prey,” 419, with figure 4.",
        "So Aristotle, *Hist. an.* 9.34.",
        "See below, p. 214.",
    ];
    let mut nth = 0;
    let mut paragraph = |n: usize| {
        let mut content = Vec::new();
        for (n, part) in SAID[n % SAID.len()].split('*').enumerate() {
            if n > 0 {
                let words = NOTES[nth % NOTES.len()].replace('*', "");
                content.push(Inline::Footnote { content: vec![text(&words)], place: None });
                nth += 1;
            }
            content.push(text(part));
        }
        para(content)
    };
    let mut out = Document { language: Some("en".into()), ..Default::default() };
    let names = [
        "The Owl by Night",
        "What it hears.",
        "The ears.",
        "What was said of it before.",
        "Where it sits while it waits for what is to come.",
    ];
    for (n, name) in names.into_iter().enumerate() {
        let blocks = (0..3).map(|k| paragraph(n * 3 + k)).collect();
        out.sections.push(section(&format!("s{n}"), if n == 0 { 1 } else { 2 }, name, blocks));
    }
    out
}

#[test]
fn a_learned_book_is_set_with_its_names_run_in_and_its_notes_together() {
    let mut design = with(json!({
        "pages": {"text": {"width": 340, "height": 530, "top": 50, "foot": 56, "inner": 42, "outer": 48, "grid": 14, "even": true}},
        "styles": {
            "text": {"grid": true, "figures": "oldstyle"},
            "heading-1": {"begins": "text", "align": "middle", "weight": 400, "size": 15, "lineSpacing": 28, "after": 14},
            "heading-2": {"runIn": true, "runRoom": 7, "italic": true, "weight": 400, "size": 10.5, "lineSpacing": 14, "before": 14, "after": 0}
        }
    }));
    for together in [false, true] {
        design.notes.together = together;
        let name = if together { "learned-together" } else { "learned-apart" };
        let book = looked(&learned(), &design, name);
        let ran = |page: &Page| lines_of(page).windows(2).filter(|two| two[0].1 == two[1].1).count();
        // The last of the names leaves no room on its line.
        assert_eq!(book.pages.iter().map(ran).sum::<usize>(), 3);
        let beside: usize = book.pages.iter().map(|page| heights(page).1).sum();
        assert!(if together { beside > 12 } else { beside == 0 }, "{beside}");
    }
}

#[test]
fn a_book_with_its_notes_after_one_another_is_right() {
    let Some((mut doc, mut design)) = gibbon() else { return };
    doc.sections.truncate(4);
    let pages_with = |design: &Design| {
        let (flow, pages) = set(&doc, design);
        nothing_is_lost(&flow, &pages);
        look_at(&flow, &pages, design, if design.notes.together { "gibbon-together" } else { "gibbon-apart" });
        pages.len()
    };
    let usual = pages_with(&design);
    design.notes.together = true;
    let now = pages_with(&design);
    eprintln!("{usual} pages, and {now} with the notes after one another");
    assert!(now < usual);
}

#[test]
fn the_map_gives_each_text_on_a_shared_line_what_is_its_own() {
    let design = small(280.0, 400.0, json!({"heading": {"runIn": true}, "heading-1": {"begins": "text"}}));
    let book = Book::new(read_in(&of(vec![prose(60, 1)]), &design, "apa"), design);
    let map = crate::tell::map::map(&book, 0);
    let things: Vec<_> = map.boxes.iter().flat_map(|of| &of.things).collect();
    let [name, text] = [things[0], things[1]];
    assert_eq!(name.lines.as_ref().unwrap()[0].base, text.lines.as_ref().unwrap()[0].base);
    assert!(name.x + name.width < text.lines.as_ref().unwrap()[0].x, "{name:?} {text:?}");
    assert!((text.width - 280.0).abs() < 1.0, "{text:?}");
}

#[test]
fn the_panel_is_told_where_text_on_the_same_line_would_do_nothing() {
    use super::source::{Kind, Spot};
    use crate::tell::map::{self, Asked};
    let doc = named("Of the owl", vec![prose(60, 1), prose(40, 2)]);
    let idle = |more: Value, page: Value| {
        let mut styles = heading(json!({"runIn": false}));
        for (name, said) in more.as_object().unwrap() {
            let there = styles.as_object_mut().unwrap().entry(name).or_insert_with(|| json!({}));
            there.as_object_mut().unwrap().extend(said.as_object().unwrap().clone());
        }
        let mut design = small(300.0, 300.0, styles);
        say(&mut design, page);
        let book = made(&doc, &design, &adjusted(json!([])));
        let spot =
            Spot { place: crate::read::reading::Place { element: Some("e1".into()), steps: vec![Step::Name] }, at: 0 };
        let asked = Asked { kind: Kind::Text, style: "heading-1".into(), spot, letter: false, to: None, cell: None };
        map::look(&book, &asked).unwrap().idle.contains(&"runIn".to_owned())
    };
    let columns = json!({"boxes": {"text": {"columns": 2}}});
    assert!(!idle(json!({}), json!({})));
    assert!(idle(json!({"heading-1": {"ground": "#eeeeee"}}), json!({})));
    assert!(idle(json!({"text-after-heading-1": {"ground": "#eeeeee"}}), json!({})));
    assert!(idle(json!({"text-after-heading-1": {"dropLines": 3}}), json!({})));
    // Over all columns, where there are some; where there is one it is run in.
    assert!(idle(json!({"heading-1": {"across": true}}), columns.clone()));
    assert!(!idle(json!({"heading-1": {"across": true}}), json!({})));
    assert!(!idle(json!({}), columns));
}

#[test]
fn what_does_nothing_where_a_text_stands_is_told_so() {
    use super::source::{Kind, Spot};
    use crate::read::reading::Place;
    use crate::tell::map::{self, Asked};
    let cell = |of: &str| Cell { content: vec![para(vec![text(of)])], ..Cell::default() };
    let table = Table { id: "t".into(), rows: vec![vec![cell("one"), cell("two")]], ..Table::default() };
    let table = captioned(Block::Table(table), vec![text("one")]);
    let doc = named("Of the owl", vec![noted(9, 1, &[(3, 3)]), kind("item", vec![text("one")]), table, prose(9, 1)]);
    let note = super::feet_tests::note(3, 3);
    let Block::Paragraph { content, .. } = &doc.sections[0].blocks[0] else { panic!() };
    let called = content.iter().position(|one| std::mem::discriminant(one) == std::mem::discriminant(&note)).unwrap();
    let Inline::Text { text: before, .. } = &content[called - 1] else { panic!() };
    let called = Step::Note(before.encode_utf16().count() as u32);
    let idle = |steps: &[Step], together: bool| {
        let mut design = small(300.0, 300.0, json!({}));
        design.notes.together = together;
        let book = made(&doc, &design, &adjusted(json!([])));
        let spot = Spot { place: Place { element: Some("e1".into()), steps: steps.to_vec() }, at: 0 };
        let of_note = matches!(steps.last(), Some(Step::Note(_)));
        let (kind, style) = match steps {
            [Step::Block(3)] => (Kind::Table, "table"),
            _ if of_note => (Kind::Note, "note"),
            _ => (Kind::Text, "text"),
        };
        let asked = Asked { kind, style: style.into(), spot, letter: false, to: None, cell: None };
        let idle = map::look(&book, &asked).unwrap().idle;
        ["begins", "grid", "runRoom", "dropLines", "ground"].map(|name| idle.iter().any(|one| one == name))
    };
    // The running text; a point of a list, which has a sign; a caption; the words of a cell; a note, and one that others
    // stand after on its line.
    let block = Step::Block;
    assert_eq!(idle(&[block(0)], false), [false; 5]);
    assert_eq!(idle(&[block(1)], false), [false, false, false, true, false]);
    assert_eq!(idle(&[block(2)], false), [true, true, true, false, false]);
    assert_eq!(idle(&[block(3)], false), [false; 5]);
    assert_eq!(idle(&[block(3), Step::Cell(0, 1), block(0)], false), [true, true, true, false, true]);
    assert_eq!(idle(&[block(0), called.clone()], false), [true, true, true, false, false]);
    assert_eq!(idle(&[block(0), called], true), [true, true, false, false, false]);
}
