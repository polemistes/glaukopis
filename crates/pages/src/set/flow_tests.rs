use std::path::Path;

use serde_json::{Value, json};

use super::flow::*;
use super::lines::Line;
use super::paging::{Page, Piece, pages};
use super::running;
use crate::read::design::{Design, laid_over};
use crate::read::reading::{Lane, What};
use crate::read::reading_tests::{book, of, read_in, section, with_number};
use crate::read::settings::Begins;
use crate::tell::drawing;
use glaukopis_document::fixtures::{captioned, cite, count, kind, kinds_said, lines, mark, marked, para, sample, text};
use glaukopis_document::{Block, BreakKind, Document, Inline};

/// The plain design with the kinds of the tests ([`kinds_said`]), and more said over it.
pub(crate) fn with(more: Value) -> Design {
    let of_kinds: Design = serde_json::from_value(laid_over(&Design::plain_said(), &kinds_said())).unwrap();
    let mut design = serde_json::to_value(of_kinds).unwrap();
    for (part, said) in more.as_object().unwrap() {
        let Some(said) = said.as_object() else {
            design[part] = said.clone();
            continue;
        };
        for (name, said) in said {
            let of = &mut design[part][name];
            match (of.as_object_mut(), said.as_object()) {
                _ if part == "styles" => *of = laid_over(of, said),
                (Some(of), Some(said)) => of.extend(said.clone()),
                _ => *of = said.clone(),
            }
        }
    }
    // What a test says of where a name so deep begins is said of the elements of that depth, as a level's beginning is.
    let styles = design["styles"].as_object_mut().unwrap();
    let mut begins = Vec::new();
    for (name, said) in styles.iter_mut() {
        let depth = name.strip_prefix("heading-").filter(|n| n.parse::<u8>().is_ok());
        if let Some((depth, said)) = depth.zip(said.as_object_mut())
            && let Some(said) = said.remove("begins")
        {
            begins.push((format!("level-{depth}"), said));
        }
    }
    for (level, said) in begins.into_iter().filter(|(_, said)| said != "text") {
        if !design["uses"].is_object() {
            design["uses"] = json!({});
        }
        let uses = &mut design["uses"][&level];
        if !uses.is_object() {
            *uses = json!({});
        }
        uses["begins"] = said;
    }
    serde_json::from_value(design).unwrap()
}

/// The styles of names, for a test that sets paragraphs in them.
pub(crate) const HEADINGS: [&str; 3] = ["heading-1", "heading-2", "heading-3"];

/// The design with kinds of paragraph that are called as styles of it are, so that a test can set a paragraph in one.
pub(crate) fn with_kinds_as(mut design: Design, styles: &[&str]) -> Design {
    let kind = |style: &&str| ((*style).to_owned(), serde_json::from_value(json!({"name": style})).unwrap());
    design.kinds.extend(styles.iter().map(kind));
    design
}

/// A novel: a small page with its lines on a grid, and chapters that begin a page.
pub(crate) fn novel() -> Design {
    with(json!({
        "pages": {"text": {
            "width": 368.5, "height": 581.1, "top": 54, "foot": 65, "inner": 48, "outer": 54, "grid": 14, "even": true
        }},
        "styles": {
            "text": {"grid": true, "figures": "oldstyle"},
            "quote": {"grid": false}, "abstract": {"grid": false}, "code": {"grid": false}, "reference": {"grid": false},
            "heading-1": {
                "align": "middle", "weight": 400, "size": 12, "lineSpacing": 14, "caps": "upper", "tracking": 0.14,
                "before": 98, "after": 42, "begins": "page"
            },
            "break": {"before": 14, "after": 14, "lineSpacing": 14}
        }
    }))
}

/// A page so wide and high within its margins, without a grid.
pub(crate) fn small(width: f64, height: f64, styles: Value) -> Design {
    let page = json!({"width": width + 40.0, "height": height + 40.0, "top": 20, "foot": 20, "inner": 20, "outer": 20});
    with(json!({"pages": {"text": page}, "styles": styles}))
}

pub(crate) fn set(doc: &Document, design: &Design) -> (Flow, Vec<Page>) {
    let flow = Flow::new(read_in(doc, design, "chicago-author-date"));
    let pages = pages(&flow, design);
    sound(&flow, &pages);
    (flow, pages)
}

/// Words enough for a paragraph of so many, never the same twice.
pub(crate) fn prose(count: usize, from: usize) -> Block {
    let words = "the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements \
        escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to fly \
        only when day is already ending whatever morning had left unexplained was considered carefully without haste";
    let words: Vec<&str> = words.split_whitespace().collect();
    let of: Vec<&str> = (0..count).map(|n| words[(from + n * n * 7 + n * 3) % words.len()]).collect();
    para(vec![text(&format!("{}.", of.join(" ")))])
}

/// Paragraphs of every length from a line to a dozen.
pub(crate) fn chapter(seed: usize) -> Vec<Block> {
    (0..24).map(|n| prose(6 + (seed * 31 + n * 47) % 120, seed + n)).collect()
}

pub(crate) fn put(page: &Page) -> &[Put] {
    page.text().next().map_or(&[], |piece| &piece.filled.things)
}

/// The column the text of a page stands in.
pub(super) fn column(page: &Page) -> &Piece {
    page.text().next().unwrap()
}

/// Says more of the page the text stands on.
pub(crate) fn say(design: &mut Design, more: Value) {
    design.pages.entry("text".into()).or_default().extend(more.as_object().cloned().unwrap());
}

/// What each page says of itself, and the pages as a PDF.
pub(crate) fn written(flow: &Flow, pages: &[Page], design: &Design) -> Vec<u8> {
    crate::tell::pdf::of(flow, pages, &running::of(flow, pages, design), &Default::default()).unwrap()
}

/// The lines of the text on a page, each with the thing it is of and where it stands.
pub(crate) fn lines_of(page: &Page) -> Vec<(usize, f64, Line)> {
    let of = |(of, y, line)| if let Of::Item(item) = of { Some((item, y, line)) } else { None };
    every_line(page).into_iter().filter_map(of).collect()
}

/// The lines of its notes.
pub(super) fn notes_of(page: &Page) -> Vec<(Of, f64, Line)> {
    every_line(page).into_iter().filter(|l| matches!(l.0, Of::Note { .. })).collect()
}

fn every_line(page: &Page) -> Vec<(Of, f64, Line)> {
    let line = |p: &Put| if let Stands::Line(line) = p.what { Some((p.of, p.y, line)) } else { None };
    put(page).iter().filter_map(line).collect()
}

/// What stands on a page, a line for each line.
pub(crate) fn words(flow: &Flow, page: &Page) -> Vec<String> {
    lines_of(page)
        .iter()
        .map(|(item, _, l)| flow.text(Of::Item(*item)).unwrap().ready.text[l.start..l.end].to_owned())
        .collect()
}

/// From where a line has letters up to where they end.
pub(super) fn reach_of(flow: &Flow, of: Of, line: &Line) -> (f64, f64) {
    let set = flow.text(of).unwrap().set(line);
    (line.room.x + set.start, line.room.x + set.start + set.width)
}

/// A line stands after another on the same line, as far from it as that says.
fn after_on_its_line(flow: &Flow, (a, over): (Of, Line), (b, under): (Of, Line)) -> bool {
    let (before, begins) = (reach_of(flow, a, &over), reach_of(flow, b, &under));
    let sign = flow.sign(b).filter(|_| under.start == 0).map_or(0.0, |sign| sign.width + flow.look(b).sign_room);
    let apart = if flow.is_backwards(a, b) { before.0 - begins.1 } else { begins.0 - sign - before.1 };
    let more = apart - flow.look(a).run_room;
    over.end_of_paragraph && under.start == 0 && more > -3.0 && more < 3.0
}

/// Holds what is to hold of all pages: every letter is on one of them and no
/// other, in its order, and nothing stands outside its box or over another.
/// The notes come in their order, none before the page it is called on, and
/// stand under the line that is over them. What begins on the line of another
/// stands after it there.
pub(super) fn sound(flow: &Flow, pages: &[Page]) {
    // How far each text has come.
    let mut come = vec![0usize; flow.read.items.len()];
    let mut come_notes = vec![0usize; flow.read.notes.len()];
    let (mut last, mut last_note) = (0, 0);
    for page in pages {
        // One that is left empty for what is to begin at the other side.
        let Some(piece) = page.text().next() else { continue };
        let space = &piece.space;
        let mut y = 0.0;
        let mut over: Option<(Of, Line)> = None;
        for (item, at, line) in lines_of(page) {
            let text = &flow.text(Of::Item(item)).unwrap().ready.text;
            assert!(item >= last, "{item} after {last} on {}", page.number);
            last = item;
            let before = text[come[item]..line.start].trim();
            let initial = flow.initial(Of::Item(item)).is_some() && come[item] == 0;
            assert!(before.is_empty() || initial, "{before:?} is lost on {}", page.number);
            come[item] = line.next;
            let beside = over.replace((Of::Item(item), line)).filter(|_| at == y);
            let beside = beside.is_some_and(|over| after_on_its_line(flow, over, (Of::Item(item), line)));
            assert!(at > y || beside, "{} on {}", &text[line.start..line.end], page.number);
            y = at;
            let reach = flow.text(Of::Item(item)).unwrap().reach(&line);
            assert!(
                at - reach.0 > -0.01 && at + reach.1 < space.height + 0.02,
                "{at} with {reach:?} of {space:?} on {}: {:?} in {}",
                page.number,
                &text[line.start..line.end],
                flow.read.items[item].style
            );
            assert!(line.room.x >= 0.0 && line.room.x + line.room.width < space.width + 0.01);
        }
        let lines = notes_of(page);
        let rule = put(page).iter().find(|p| matches!(p.what, Stands::Rule { .. }));
        assert_eq!(rule.is_some(), !lines.is_empty(), "the line over the notes of {}", page.number);
        if let Some(rule) = rule {
            assert!(rule.y > y + 3.0, "the notes are over the text on {}", page.number);
            y = rule.y;
            // The last of them stands where the last line of a full page does.
            let last = lines.last().unwrap();
            let foot = space.foot - flow.block(last.0).pad.foot;
            assert!((last.1 - foot).abs() < 0.01, "{}", page.number);
        }
        let mut over: Option<(Of, Line)> = None;
        for (of, at, line) in lines {
            let n = flow.note(of).unwrap();
            let set = flow.text(of).unwrap();
            assert!(n >= last_note, "{n} after {last_note} on {}", page.number);
            last_note = n;
            let before = set.ready.text[come_notes[n]..line.start].trim();
            assert!(before.is_empty(), "{before:?} of a note is lost on {}", page.number);
            come_notes[n] = line.next;
            let beside = over.replace((of, line)).filter(|_| (at - y).abs() < 0.001);
            let beside = beside.is_some_and(|over| after_on_its_line(flow, over, (of, line)));
            assert!(at - set.reach(&line).0 > y || beside, "{at} under {y} on {}", page.number);
            y = at;
            // It has been called: here, or on a page before.
            let called = flow.calls(of.item()).iter().find(|c| c.note == n).unwrap().at;
            assert!(come[of.item()] > called, "{n} stands before its sign on {}", page.number);
        }
    }
    // What a box shows stands in that box: this is of the running text.
    let runs = |item: &usize| !matches!(flow.read.items[*item].lane, Lane::Box(_));
    for (item, come) in come.into_iter().enumerate().filter(|(item, _)| runs(item)) {
        if let Some(text) = flow.text(Of::Item(item)) {
            assert_eq!(come, text.ready.text.len(), "{}", text.ready.text);
            for call in flow.calls(item) {
                let Some(text) = &flow.read.notes[call.note].text else { continue };
                assert_eq!(come_notes[call.note], text.ready.text.len(), "{}", text.ready.text);
            }
        }
    }
}

/// Holds that no page begins with the last line of a paragraph alone, ends
/// with the first, or with a heading.
pub(super) fn nothing_alone(flow: &Flow, pages: &[Page]) {
    for page in pages {
        let lines = lines_of(page);
        let Some(((first, _, begins), (item, _, ends))) = lines.first().copied().zip(lines.last().copied()) else {
            continue;
        };
        assert!(begins.start == 0 || !begins.end_of_paragraph, "page {} begins with {:?}", page.number, first);
        assert!(ends.start != 0 || ends.end_of_paragraph, "page {} ends with {item}", page.number);
        let done = item + 1 == flow.read.items.len();
        assert!(
            done || !ends.end_of_paragraph || !flow.look(Of::Item(item)).with_next,
            "page {} ends with a heading",
            page.number
        );
    }
}

#[test]
fn no_line_stands_alone_and_no_heading_at_the_foot() {
    let (mut all, mut divided) = (0, 0);
    for (seed, height) in (0..30).zip((170..).step_by(9)) {
        let mut doc = of(chapter(seed));
        doc.sections.push(section("e2", 2, "Another, under it", chapter(seed + 5)));
        doc.sections.push(section("e3", 2, "And one that is empty", vec![]));
        doc.sections.push(section("e4", 3, "But for what is under that", chapter(seed + 9)));
        let design = small(240.0, f64::from(height), json!({"heading-1": {"begins": "text"}}));
        let (flow, pages) = set(&doc, &design);
        assert!(pages.len() > 5);
        nothing_alone(&flow, &pages);
        all += pages.len();
        divided += pages.iter().filter(|p| lines_of(p).last().is_some_and(|l| l.2.hyphen)).count();
        // No page is shorter than it needs to be to keep a heading and two lines together.
        for page in &pages[..pages.len() - 1] {
            let over = column(page).space.height - column(page).filled.height;
            assert!(over < 100.0, "{over} is over on {}", page.number);
        }
    }
    // A word is divided at the foot only where the lines would be bad without.
    assert!(divided * 50 < all, "{divided} of {all}");
}

#[test]
fn a_paragraph_is_kept_whole_where_it_can_be() {
    let keep = json!({"quote": {"together": true, "size": 10.5, "lineSpacing": 14}});
    let design = small(240.0, 200.0, keep);
    let Block::Paragraph { content, .. } = prose(60, 3) else { panic!() };
    let quote = kind("quote", content);
    for before in (10..200).step_by(17) {
        let (flow, pages) = set(&of(vec![prose(before, 1), quote.clone(), prose(30, 2)]), &design);
        let on: Vec<usize> = pages
            .iter()
            .filter(|p| lines_of(p).iter().any(|l| flow.read.items[l.0].style == "quote"))
            .map(|p| p.number)
            .collect();
        assert_eq!(on.len(), 1, "{before}: {on:?}");
    }
    // One that is longer than a page is divided all the same.
    let Block::Paragraph { content, .. } = prose(400, 3) else { panic!() };
    let (_, pages) = set(&of(vec![prose(40, 1), kind("quote", content)]), &design);
    assert!(pages.len() > 2);
}

#[test]
fn chapters_begin_on_a_page_and_at_the_right_where_it_is_said() {
    let chapters = |begins: &str| {
        let mut doc = of(vec![prose(40, 1)]);
        doc.sections.push(section("e2", 1, "Second", vec![prose(40, 2)]));
        doc.sections.push(section("e3", 1, "Third", vec![prose(40, 3), prose(10, 4)]));
        let design = small(240.0, 600.0, json!({"heading-1": {"begins": begins, "before": 42}}));
        let (flow, pages) = set(&doc, &design);
        pages.iter().map(|p| words(&flow, p).first().cloned().unwrap_or_default()).collect::<Vec<_>>()
    };
    assert_eq!(chapters("page"), ["First", "Second", "Third"]);
    assert_eq!(chapters("right"), ["First", "", "Second", "", "Third"]);
    assert_eq!(chapters("text"), ["First"]);
}

#[test]
fn a_page_ends_where_the_writer_ended_it() {
    let end = || Block::Break { what: BreakKind::Page };
    let design = small(240.0, 300.0, json!({}));
    let firsts = |blocks: Vec<Block>| {
        let (flow, pages) = set(&of(blocks), &design);
        pages.iter().map(|p| words(&flow, p).len()).collect::<Vec<_>>()
    };
    let line = |s: &str| para(vec![text(s)]);
    assert_eq!(firsts(vec![line("One."), end(), line("Two."), line("Three.")]), [2, 2]);
    // Two on end leave a page empty, and one at the very end nothing.
    assert_eq!(firsts(vec![line("One."), end(), end(), line("Two."), end()]), [2, 0, 1]);
    // One that comes where the page is full leaves none.
    let many = |n: usize| (0..n).map(|_| line("One line."));
    let full = firsts(many(60).collect())[0];
    assert_eq!(firsts(many(full - 1).chain([end()]).chain(many(1)).collect()), [full, 1]);
}

#[test]
fn the_room_between_things_is_the_greater_of_theirs_or_that_of_their_kind() {
    let styles = json!({
        "text": {"indentFirst": 14},
        "quote": {"before": 10, "after": 10, "between": 3, "lineSpacing": 14, "size": 10.5},
        "item": {"before": 8, "after": 8, "between": 0, "lineSpacing": 14, "size": 10.5},
        "heading-1": {"after": 20, "lineSpacing": 14, "size": 10.5},
        "attribution": {"lineSpacing": 14},
    });
    let line = |name: &str| kind(name, vec![text("A line.")]);
    let doc = of(vec![
        line("text"),
        line("text"),
        line("quote"),
        line("quote"),
        line("attribution"),
        line("item"),
        line("item").indented(1),
        line("numbered"),
        line("text"),
        line("break"),
        line("text"),
    ]);
    let (flow, pages) = set(&doc, &small(240.0, 500.0, styles));
    let ys: Vec<f64> = lines_of(&pages[0]).iter().map(|l| l.1).collect();
    let between: Vec<f64> = ys.windows(2).map(|w| (w[1] - w[0] - 14.0).round()).collect();
    assert_eq!(between, [20.0, 0.0, 10.0, 3.0, 0.0, 10.0, 0.0, 0.0, 8.0, 14.0, 14.0]);
    // A first line stands in where it follows another paragraph, and not after a heading or a break.
    let indented: Vec<bool> =
        lines_of(&pages[0]).iter().filter(|l| flow.read.items[l.0].style == "text").map(|l| l.2.room.x > 0.0).collect();
    assert_eq!(indented, [false, true, true, false]);
    // Every item has its sign before it, close to its text.
    let signs: Vec<&Put> = put(&pages[0]).iter().filter(|p| p.what == Stands::Sign).collect();
    assert_eq!(signs.len(), 3);
    for sign in signs {
        let line = lines_of(&pages[0]).into_iter().find(|l| Of::Item(l.0) == sign.of).unwrap();
        assert_eq!(line.1, sign.y);
        let room = line.2.room.x - sign.x - flow.sign(sign.of).unwrap().width;
        assert!((room - flow.look(sign.of).sign_room).abs() < 0.01);
    }
}

#[test]
fn lines_stand_on_the_grid_and_the_room_over_is_before_a_heading() {
    let styles = json!({
        "text": {"grid": true},
        "heading-1": {"begins": "text"},
        "heading-2": {"before": 15, "after": 4, "lineSpacing": 17, "grid": false},
        "quote": {"before": 5, "after": 5, "lineSpacing": 12, "grid": false},
    });
    let mut design = small(240.0, 500.0, styles);
    say(&mut design, json!({"grid": 14}));
    let mut doc = of(vec![prose(50, 1), kind("quote", vec![text("A quotation of one line.")]), prose(50, 2)]);
    doc.sections.push(section("e2", 2, "Under it", vec![prose(90, 4), prose(300, 3)]));
    let (flow, pages) = set(&doc, &design);
    let first = lines_of(&pages[1])[0].1;
    for page in &pages {
        for (item, y, _) in lines_of(page) {
            let off = ((y - first) / 14.0 - ((y - first) / 14.0).round()).abs();
            assert!(flow.read.items[item].style != "text" || off < 0.001, "{y} on {}", page.number);
        }
    }
    let all: Vec<(usize, f64)> = pages.iter().flat_map(lines_of).map(|l| (l.0, l.1)).collect();
    let about = |style: &str| {
        let n = all.iter().position(|l| flow.read.items[l.0].style == style).unwrap();
        (all[n].1 - all[n - 1].1, all[n + 1].1 - all[n].1)
    };
    let (over, under) = about("heading-2");
    assert!((over + under) % 14.0 < 0.01 && over > 30.0 && (under - 19.0).abs() < 0.8, "{over} {under}");
    let (over, under) = about("quote");
    assert!((over - under).abs() < 0.8, "{over} {under}");
}

#[test]
fn lines_are_as_many_steps_of_the_grid_apart_as_they_need_and_so_level_in_every_column() {
    let long = |n: usize| match prose(70, n) {
        Block::Paragraph { content, .. } => kind("quote", content),
        _ => unreachable!(),
    };
    for (spacing, steps) in [(9.0, 1.0), (13.0, 1.0), (14.0, 1.0), (14.1, 1.0), (17.0, 2.0), (28.0, 2.0), (30.0, 3.0)] {
        let quote = json!({"lineSpacing": spacing, "before": 5, "after": 3, "inset": 0});
        let mut design = small(300.0, 400.0, json!({"text": {"grid": true}, "quote": quote}));
        say(&mut design, json!({"grid": 14, "boxes": {"text": {"columns": 2, "gap": 12}}}));
        let doc = of((0..8).flat_map(|n| [prose(30 + 13 * n, n), long(n)]).collect());
        let (flow, pages) = crate::page_tests::made(&doc, &design);
        assert!(pages.len() > 1);
        let mut columns = 0;
        for piece in pages.iter().flat_map(Page::text) {
            let first = piece.space.grid.unwrap().0;
            let of_it = |put: &Put| matches!(put.what, Stands::Line(_)) && flow.look(put.of).grid;
            let lines: Vec<&Put> = piece.filled.things.iter().filter(|put| of_it(put)).collect();
            for put in &lines {
                let on = (put.y - first) / 14.0;
                assert!((on - on.round()).abs() < 0.001, "{spacing}: {on}");
            }
            for two in lines.windows(2).filter(|two| two[0].of == two[1].of) {
                let apart = if flow.read.items[two[0].of.item()].style == "quote" { steps } else { 1.0 };
                assert!((two[1].y - two[0].y - apart * 14.0).abs() < 0.001, "{spacing}");
            }
            columns += 1;
        }
        assert!(columns > 2);
    }
}

#[test]
fn a_first_letter_is_as_high_as_its_lines_on_the_grid() {
    for spacing in [10, 14, 20] {
        let first = json!({"lineSpacing": spacing, "dropLines": 3});
        let styles = json!({"text": {"grid": true}, "text-after-heading-1": first});
        let mut design = small(240.0, 400.0, styles);
        say(&mut design, json!({"grid": 14}));
        let (flow, pages) = set(&of(vec![prose(80, 1)]), &design);
        let letter = put(&pages[0]).iter().find(|p| matches!(p.what, Stands::Initial { .. })).unwrap();
        let Stands::Initial { scale } = letter.what else { panic!() };
        let initial = flow.initial(letter.of).unwrap();
        let body: Vec<_> = lines_of(&pages[0]).into_iter().filter(|l| Of::Item(l.0) == letter.of).collect();
        assert_eq!(letter.y, body[2].1);
        // Its top is as high as that of the letters of the first line, and the lines keep from it as it is seen.
        let look = flow.look(letter.of);
        let high = crate::read::letters::capital(&initial.letters.set.ready.look) * scale;
        let there = body[2].1 - body[0].1 + crate::read::letters::capital(look);
        assert!((high - there).abs() < 0.01, "{spacing}: {high} for {there}");
        assert!((body[1].2.room.x - initial.width_at(scale)).abs() < 0.01 && body[3].2.room.x == 0.0);
    }
}

#[test]
fn larger_words_in_the_first_line_of_a_page_reach_its_top_and_no_higher() {
    for big in [10, 11, 18] {
        let styles = json!({"text": {"size": 10, "lineSpacing": 16}, "strong": {"size": big}});
        let design = small(220.0, 300.0, styles);
        let first = para(vec![marked("Larger", &["strong"]), text(" words than these are in it")]);
        let mut doc = of(vec![first, prose(40, 2)]);
        doc.sections[0].heading = None;
        let (flow, pages) = set(&doc, &design);
        let (item, at, line) = lines_of(&pages[0])[0];
        let up = flow.text(Of::Item(item)).unwrap().reach(&line).0;
        assert!((at - up).abs() < 0.01, "{big}: {at} and {up}");
        // The next line is as far from it as the larger letters ask for.
        assert!(lines_of(&pages[0])[1].1 >= at + 15.99);
    }
}

#[test]
fn a_first_letter_stands_beside_the_lines_it_is_high() {
    let styles = json!({
        "heading-1": {"before": 0},
        "text-after-heading-1": {"dropLines": 3, "leadWords": 2},
    });
    let design = small(240.0, 300.0, styles);
    let (flow, pages) = set(&of(vec![prose(80, 1), prose(40, 2)]), &design);
    let things = put(&pages[0]);
    let letter = things.iter().find(|p| matches!(p.what, Stands::Initial { .. })).unwrap();
    let initial = flow.initial(letter.of).unwrap();
    let body: Vec<_> = lines_of(&pages[0]).into_iter().filter(|l| Of::Item(l.0) == letter.of).collect();
    // It stands on the third line, and is as high as from there to the top of the first.
    assert_eq!(letter.y, body[2].1);
    let size = initial.letters.set.ready.look.size;
    assert!(size > 45.0 && size < 60.0, "{size}");
    assert!(body[..3].iter().all(|l| l.2.room.x > 15.0) && body[3..].iter().all(|l| l.2.room.x == 0.0));
    // The rest begins after it, the first words in small capitals; only the first paragraph has it.
    let body_text = &flow.text(letter.of).unwrap().ready;
    assert_eq!(body[0].2.start, initial.letters.set.ready.text.len());
    let caps = |at: usize| body_text.look_at(at).caps != Default::default();
    let second = body_text.text.find(' ').unwrap() + 1;
    let third = second + body_text.text[second..].find(' ').unwrap() + 1;
    assert!(caps(1) && caps(second) && !caps(third));
    assert_eq!(things.iter().filter(|p| matches!(p.what, Stands::Initial { .. })).count(), 1);

    // One that is nothing more has the letter alone.
    let (flow, pages) = set(&of(vec![para(vec![text("A")]), prose(30, 2)]), &design);
    assert_eq!(words(&flow, &pages[0])[1], "");
    let letter = put(&pages[0]).iter().find(|p| matches!(p.what, Stands::Initial { .. })).unwrap();
    assert!((lines_of(&pages[0])[2].1 - letter.y - 14.0).abs() < 2.0);

    // A paragraph of one line has the room of three under it, with a sign that opens, and is not parted from it.
    let short = para(vec![text("“A line,” she said.")]);
    for lines in 10..24 {
        let first = of_(lines, short.clone());
        let (flow, pages) = set(&first, &small(240.0, 200.0, json!({"text-after-heading-2": {"dropLines": 3}})));
        let page = pages.iter().find(|p| put(p).iter().any(|p| matches!(p.what, Stands::Initial { .. }))).unwrap();
        let letter = put(page).iter().find(|p| matches!(p.what, Stands::Initial { .. })).unwrap();
        assert_eq!(flow.initial(letter.of).unwrap().letters.set.ready.text, "“A");
        assert!(letter.y <= column(page).space.height);
        let on = lines_of(page);
        let n = on.iter().position(|l| Of::Item(l.0) == letter.of).unwrap();
        assert!((letter.y - on[n].1 - 28.0).abs() < 0.01);
        assert!(on.get(n + 1).is_none_or(|next| next.1 > letter.y + 10.0));
    }
}

/// So many lines, and a paragraph under a heading after them.
fn of_(lines: usize, last: Block) -> Document {
    let mut doc = of((0..lines).map(|_| para(vec![text("One line.")])).collect());
    doc.sections.push(section("e2", 2, "Under it", vec![last, prose(12, 1)]));
    doc
}

#[test]
fn paragraphs_of_a_kind_stand_on_one_ground_that_goes_on_to_the_next_page() {
    let styles = json!({
        "quote": {
            "ground": "#eeeeee", "border": "#333333", "borderSides": "top bottom", "borderWidth": 1, "inset": 6,
            "indentStart": 10, "indentEnd": 10, "size": 10.5, "lineSpacing": 14
        },
        "code": {"border": "#333333", "borderSides": "start", "inset": 8},
    });
    let design = small(240.0, 200.0, styles);
    let quote = |n: usize| {
        let Block::Paragraph { content, .. } = prose(50, n) else { panic!() };
        kind("quote", content)
    };
    let doc = of(vec![prose(30, 1), quote(2), quote(3), prose(30, 4), kind("code", vec![text("fly()")])]);
    let (_, pages) = set(&doc, &design);
    let grounds: Vec<(usize, &Put)> = pages
        .iter()
        .flat_map(|p| put(p).iter().map(|put| (p.number, put)))
        .filter(|(_, p)| matches!(p.what, Stands::Ground { .. }))
        .collect();
    let of = |p: &Put| match p.what {
        Stands::Ground { width, height, begins, ends } => (width, height, begins, ends),
        _ => panic!(),
    };
    // One on each page for both paragraphs, open where they go on.
    let ends: Vec<_> = grounds.iter().map(|(n, p)| (*n, of(p).2, of(p).3)).collect();
    assert_eq!(ends, [(1, true, false), (2, false, true), (3, true, true)], "{grounds:?}");
    assert_eq!((grounds[0].1.x, of(grounds[0].1).0), (10.0, 220.0));
    // The text stands within it, and not further in where there is no side.
    for (number, ground) in &grounds {
        let lines: Vec<_> = lines_of(&pages[number - 1]);
        let (_, height, ..) = of(ground);
        let within: Vec<_> = lines.iter().filter(|l| l.1 > ground.y && l.1 < ground.y + height).collect();
        assert!(!within.is_empty());
        assert!(within.iter().all(|l| l.2.room.x > ground.x + 5.9), "{within:?} {ground:?}");
    }
}

#[test]
fn lines_of_verse_begin_anew_and_hang_where_they_are_too_long() {
    let long = "A line that is much too long to stand whole in so narrow a room as this is";
    let doc = of(vec![lines("line", vec![(None, long), (None, "A short one"), (None, "Another")])]);
    let (_, pages) = set(&doc, &small(200.0, 300.0, json!({})));
    let xs: Vec<f64> = lines_of(&pages[0])[1..].iter().map(|l| l.2.room.x).collect();
    let turned = xs.len() - 3;
    assert!(turned > 0);
    assert_eq!(xs, [vec![28.0], vec![56.0; turned], vec![28.0, 28.0]].concat());
}

#[test]
fn pages_that_face_each_other_end_at_one_height() {
    let mut design = small(240.0, 300.0, json!({}));
    let mut uneven = |even: bool| {
        say(&mut design, json!({"even": even}));
        let mut apart = 0;
        for seed in 0..12 {
            let (flow, pages) = set(&of([chapter(seed), chapter(seed + 3)].concat()), &design);
            nothing_alone(&flow, &pages);
            for pair in pages[1..pages.len() - 1].as_chunks::<2>().0 {
                let [left, right] = [0, 1].map(|n| column(&pair[n]).filled.height);
                assert!(left > 300.0 - 4.0 * 14.0 && right > 300.0 - 5.0 * 14.0, "{left} {right}");
                apart += usize::from((left - right).abs() > 1.0);
            }
        }
        apart
    };
    let (without, with) = (uneven(false), uneven(true));
    assert!(with * 10 < without, "{with} of {without}");
}

#[test]
fn formulas_stand_in_the_middle_with_their_numbers_at_the_side() {
    let equation = Block::Equation { id: "q".into(), tex: "\\sum_{i=1}^n i".into(), align: None };
    let equation = captioned(equation, vec![text("("), count("", "1"), text(")")]);
    let (flow, pages) = set(&of(vec![prose(20, 1), equation, prose(20, 2)]), &small(240.0, 300.0, json!({})));
    let of = |is: &dyn Fn(&&Put) -> bool| put(&pages[0]).iter().find(is).unwrap();
    let whole = of(&|put| put.what == Stands::Whole { scale: 1.0, broken: None });
    let number = of(&|put| matches!(put.of, Of::Kept { .. }));
    let width = flow.whole(whole.of).unwrap().width().to_pt();
    assert!((whole.x + width / 2.0 - 120.0).abs() < 0.01);
    assert!((whole.y - number.y).abs() < 0.001, "{} {}", whole.y, number.y);
    let Stands::Line(line) = number.what else { panic!() };
    assert!((number.x + flow.text(number.of).unwrap().set(&line).width - 240.0).abs() < 0.5);
}

/// A paragraph with a formula in it that may break, and one on a line of its own that may, with its number.
fn formulas_that_may_break() -> Document {
    let inline = "a + b + c + d \\allowbreak = e + f + g + h \\allowbreak = i + j + k + l \\allowbreak = m + n";
    let display = "x_1 + x_2 + x_3 + x_4 \\allowbreak = y_1 + y_2 + y_3 \\allowbreak = \\frac{z_1 + z_2}{2} + z_3";
    of(vec![
        para(vec![text("When the owl looked out it saw that "), Inline::math(inline), text(", and flew.")]),
        captioned(
            Block::Equation { id: "q".into(), tex: display.into(), align: None },
            vec![text("("), count("", "1"), text(")")],
        ),
        prose(30, 2),
    ])
}

#[test]
fn formulas_break_where_the_writer_said_they_may_and_only_where_they_have_no_room() {
    let doc = formulas_that_may_break();
    let (flow, _) = set(&doc, &small(1000.0, 400.0, json!({})));
    let text = flow.text(Of::Item(1)).unwrap();
    let inline: f64 = text.ready.things.values().map(|t| t.frame.width().to_pt()).sum();
    assert_eq!(text.ready.things.len(), 4);
    let What::Formula(q) = &flow.read.items[2].what else { panic!() };
    let display = q.formula.frame.width().to_pt();
    let mut seen = [false; 2];
    for width in [1.6, 1.2, 0.8, 0.55] {
        let room = inline.max(display) * width;
        let design = small(room, 600.0, json!({}));
        let (flow, pages) = set(&doc, &design);
        let text = flow.text(Of::Item(1)).unwrap();
        // The lines that have its parts.
        let lines: Vec<Line> = lines_of(&pages[0]).into_iter().filter(|l| l.0 == 1).map(|l| l.2).collect();
        let with = |line: &Line| text.ready.things.range(line.start..line.end).count();
        let parted: Vec<usize> = lines.iter().map(with).filter(|&n| n > 0).collect();
        if inline <= room {
            assert_eq!(parted, [4], "{room}: as whole as it has room for");
        } else {
            assert!(parted.len() > 1 && parted.iter().sum::<usize>() == 4, "{room}: {parted:?}");
        }
        assert!(lines.iter().all(|line| !line.too_full()), "{room}");
        // On a line of its own: whole where it has room with its number, else broken, and smaller only where a part is too wide.
        let whole = put(&pages[0]).iter().find(|p| matches!(p.what, Stands::Whole { .. })).unwrap();
        let Stands::Whole { scale, broken: at } = whole.what else { unreachable!() };
        let takes = flow.beside_formula(whole.of);
        let broken = display > room - takes;
        assert_eq!(at.is_some(), broken, "{room}");
        seen[usize::from(broken)] = true;
        let frame = flow.whole_as(whole.of, at).unwrap();
        let number = put(&pages[0]).iter().find(|p| matches!(p.of, Of::Kept { .. })).unwrap();
        assert!(whole.x + frame.width().to_pt() * scale <= number.x + 0.01, "{room}");
        if broken {
            assert_eq!(scale, 1.0, "{room}");
            assert!(frame.height() > q.formula.frame.height() * 1.5);
            // The number stands beside its last line, and what comes after it below all of it.
            let after = lines_of(&pages[0]).into_iter().find(|l| l.0 == 3).unwrap();
            assert!(after.1 > whole.y + frame.descent().to_pt());
        } else {
            assert!(frame.width().to_pt() <= room);
        }
        if width == 0.55 {
            look_at(&flow, &pages, &design, "formulas-broken");
        }
    }
    assert_eq!(seen, [true, true]);
}

#[test]
fn the_pdf_holds_the_words_of_the_pages() {
    let mut doc = of(vec![prose(200, 1), prose(100, 2)]);
    doc.sections.push(section("e2", 1, "The second", vec![para(vec![text("Ærlig talt, office and affidavit.")])]));
    let design = small(240.0, 300.0, json!({}));
    let (flow, pages) = set(&doc, &design);
    let pdf = written(&flow, &pages, &design);
    let said = pdf_text::extract_text_from_mem(&pdf).unwrap();
    for word in ["The second", "Ærlig talt, office and affidavit."] {
        assert!(said.contains(word), "{said}");
    }
    let svg = drawing::svg(&flow, &pages[0], &Default::default());
    assert!(svg.starts_with("<svg") && svg.contains("280"));
}

#[test]
fn an_empty_document_has_one_page() {
    let (_, pages) = set(&Document::default(), &Design::plain());
    assert_eq!(pages.len(), 1);
    assert!(put(&pages[0]).is_empty());
}

#[test]
fn a_novel_is_right() {
    for (name, language) in [("pride.txt", "en"), ("sult.txt", "nb")] {
        let Some(doc) = book(name, language) else { return };
        let begun = std::time::Instant::now();
        let design = novel();
        let (flow, pages) = set(&doc, &design);
        eprintln!("{name}: {} pages in {:?}", pages.len(), begun.elapsed());
        nothing_alone(&flow, &pages);
        let first = lines_of(&pages[1])[0].1;
        let (mut all, mut divided, mut open, mut foot) = (0, 0, 0, 0);
        for page in &pages {
            let lines = lines_of(page);
            foot += usize::from(lines.last().is_some_and(|l| l.2.hyphen));
            for (_, y, line) in lines {
                let on = (y - first) / 14.0;
                assert!((on - on.round()).abs() < 0.001 || line.start == 0, "{y} on {}", page.number);
                assert!(!line.too_full());
                all += 1;
                divided += usize::from(line.hyphen);
                open += usize::from(!line.last && line.ratio > 1.0);
            }
        }
        let chapters = flow.read.items.iter().filter(|i| i.style == "heading-1").count();
        let begins = |p: &&Page| lines_of(p).first().is_some_and(|l| flow.read.items[l.0].style == "heading-1");
        assert_eq!(pages.iter().filter(begins).count(), chapters);
        eprintln!("{name}: of {all} lines {divided} end with a divided word, {open} are open, {foot} at the foot");
        assert!(divided * 15 < all && open * 60 < all && foot < 4);
        look_at(&flow, &pages, &design, name.trim_end_matches(".txt"));
    }
}

/// Draws pages to be looked at: `GLAUKOPIS_PAGES=<folder>` says where they are put. Their PDF is held to
/// Typst's, some pages of each, or all where they are put somewhere.
pub(crate) fn look_at(flow: &Flow, pages: &[Page], design: &Design, name: &str) {
    crate::tell::pdf::tests::held_to_typst(flow, pages, &running::of(flow, pages, design), name);
    put_to_look_at(flow, pages, design, name);
}

/// The same of what is written otherwise than Typst has it.
pub(crate) fn put_to_look_at(flow: &Flow, pages: &[Page], design: &Design, name: &str) {
    let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) else { return };
    let pdf = written(flow, pages, design);
    std::fs::write(Path::new(&to).join(format!("{name}.pdf")), pdf).unwrap();
    std::fs::write(Path::new(&to).join(format!("{name}.svg")), drawing::svg(flow, &pages[0], &Default::default()))
        .unwrap();
}

/// A document that has a little of everything, to be looked at.
#[test]
fn a_document_to_look_at() {
    let mut doc = sample();
    doc.sections[1].blocks.extend([
        para(vec![text("A thing of "), marked("weight", &["strong"]), text(" is "), Inline::math("\\frac{a}{b}"), text(", said "), cite("r1", None), text(".")]),
        Block::Equation { id: "q".into(), tex: "\\sum_{i=1}^n i = \\frac{n(n+1)}{2}".into(), align: None },
        kind("caption", vec![text("("), count("", "1"), text(")")]),
        kind("numbered", vec![text("The first thing that is said of it, which is long enough to fill more lines than one when it is set as narrow as this.")]),
        kind("numbered", vec![text("The second.")]),
        kind("item", vec![text("Under it.")]).indented(1),
        kind("item", vec![]).indented(1),
        kind("todo", vec![text("Done.")]).ticked(true),
        kind("speaker", vec![text("Agamemnon")]),
        lines("line", vec![(None, "Who goes there in the dark?")]),
        lines("line", vec![(Some(mark().continues().margin("sic").done()), "A friend.")]),
        kind("break", vec![]),
        prose(70, 3),
        kind("code", vec![text("if owl:\n    fly()")]),
        prose(50, 9),
    ]);
    let styles = json!({
        "code": {"ground": "#eef2f0", "border": "#2f6f63", "borderSides": "start", "borderWidth": 2, "inset": 7},
        "text-after-heading-1": {"dropLines": 3, "leadWords": 3, "dropColour": "#2f6f63"},
    });
    for style in ["chicago-author-date", "chicago-notes-bibliography"] {
        let design = small(300.0, 480.0, styles.clone());
        let flow = Flow::new(read_in(&doc, &design, style));
        let pages = pages(&flow, &design);
        sound(&flow, &pages);
        assert!(flow.read.items.iter().any(|i| matches!(i.what, What::Formula(_))));
        assert!(flow.start().begins >= Begins::Text);
        look_at(&flow, &pages, &design, &format!("read-{style}"));
    }
}

#[test]
fn what_a_box_shows_is_not_asked_for_in_the_running_text() {
    // The number of the page, in a box on every page, among the things of a document whose every letter is to be on one.
    let doc = with_number(&of(vec![prose(200, 1)]));
    let (flow, pages) = set(&doc, &small(240.0, 300.0, json!({})));
    assert!(pages.len() > 1 && flow.read.items.iter().any(|item| matches!(item.lane, Lane::Box(_))));
    sound(&flow, &pages);
}
