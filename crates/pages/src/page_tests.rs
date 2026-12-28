use std::path::Path;

use serde_json::{Value, json};

use super::as_before_tests;
use crate::read::adjusting::{Here, NumbersAt, NumbersHold, NumbersSaid, Pin};
use crate::read::design::{Design, PageNumbers};
use crate::read::reading::{Read, Step, What};
use crate::read::reading_tests::{
    IN_PARTS, book, call_by_lines, in_parts, number_by, of, read_in, read_with_pictures, section, shows, tree,
    with_boxed,
};
use crate::set::along;
use crate::set::book::Book;
use crate::set::flow::*;
use crate::set::flow_tests::{chapter, look_at, prose, with};
use crate::set::lines::Line;
use crate::set::paging::{Holds, Page, PageBox, Piece, pages};
use crate::set::running::{self, Running};
use crate::set::same::Set;
use crate::tell::map_tests::{look_at_maps, looks_are_told, maps_are_right};
use crate::tell::told::Trouble;
use glaukopis_document::fixtures::{captioned, kind, para, placed, text};
use glaukopis_document::{Block, Document, Inline, Section, Stand};

pub(super) const STYLE: &str = "chicago-author-date";

/// A part of the writer's own, so deep.
pub(super) fn part(id: &str, level: u8, called: &str, name: &str, blocks: Vec<Block>) -> Section {
    Section { as_: Some(called.into()), ..section(id, level, name, blocks) }
}

/// The pages of a document. What its elements are set as that the design has not is an other part of it here, as one
/// of the writer's own, *Key terms*.
pub(super) fn made(doc: &Document, design: &Design) -> (Flow, Vec<Page>) {
    let design = made_design(doc, design);
    made_of(read_in(doc, &design, STYLE), &design)
}

/// The design that [`made`] makes the pages with.
pub(super) fn made_design(doc: &Document, design: &Design) -> Design {
    let mut design = design.clone();
    let set = doc.sections.iter().chain(doc.parts.iter().flat_map(|p| &p.sections)).filter_map(|s| s.as_.as_deref());
    for id in set.chain(doc.parts.iter().map(|p| p.as_.as_str())) {
        if design.is_of(id).is_none() && !id.is_empty() {
            design.others.push(id.to_owned());
        }
    }
    design
}

pub(super) fn made_of(read: Read, design: &Design) -> (Flow, Vec<Page>) {
    let flow = Flow::new(read);
    let pages = pages(&flow, design);
    if std::env::var_os("GLAUKOPIS_TELL").is_some() {
        tell(&flow, &pages);
    }
    nothing_is_lost(&flow, &pages);
    (flow, pages)
}

/// Says what stands where, for finding out why.
pub(super) fn tell(flow: &Flow, pages: &[Page]) {
    for (n, carried) in flow.read.carried.iter().enumerate() {
        eprintln!("carried {n}: {carried:?} from {:?}", flow.rows.carried(n));
    }
    for page in pages {
        eprintln!("page {} {:?} of {:?} from {:?}", page.number, page.design, page.on, page.from);
        for (b, piece) in pieces(page) {
            let said = said(flow, piece);
            let first = said.first().map(|s| s.chars().take(30).collect::<String>());
            let things = piece.filled.things.iter().map(|p| p.of.item());
            if std::env::var_os("GLAUKOPIS_THINGS").is_some() {
                for put in &piece.filled.things {
                    let what = format!("{:?}", put.what).chars().take(130).collect::<String>();
                    eprintln!("        {:?} {:.1} {:.1} {what}", put.of, put.x, put.y);
                }
            }
            let (from, to) = (things.clone().min(), things.max());
            let next = piece.filled.next.at;
            let ((x, y), lines) = (piece.corner(), said.len());
            eprintln!(
                "    {} at {x:.0} {y:.0}: {lines} lines from {first:?}, {from:?} to {to:?}, next {} {}",
                b.name, next.item, next.at
            );
        }
    }
}

pub(super) fn pieces(page: &Page) -> impl Iterator<Item = (&PageBox, &Piece)> {
    page.boxes.iter().flat_map(|b| b.holds.pieces().iter().map(move |p| (b, p)))
}

/// The lines of some pieces, as they come.
fn said(flow: &Flow, piece: &Piece) -> Vec<String> {
    let line = |put: &Put| match put.what {
        Stands::Line(line) => Some(flow.text(put.of)?.ready.text[line.start..line.end].to_owned()),
        _ => None,
    };
    piece.filled.things.iter().filter_map(line).collect()
}

pub(super) fn in_box(flow: &Flow, page: &Page, name: &str) -> String {
    let pieces = pieces(page).filter(|(b, _)| &*b.name == name);
    pieces.flat_map(|(_, piece)| said(flow, piece)).collect::<Vec<_>>().join(" ")
}

/// Holds that every letter of every text and every note stands on some page,
/// once and in its order, and every picture with what is said of it.
pub(super) fn nothing_is_lost(flow: &Flow, pages: &[Page]) {
    nothing_past_a_box(pages);
    // What stands past its page is told.
    let told = crate::tell::on_pages::past(flow, pages);
    let mut come: std::collections::HashMap<Of, usize> = Default::default();
    let put = pages.iter().flat_map(pieces).flat_map(|(_, piece)| &piece.filled.things);
    let mut shown: Vec<Of> = put.filter(|put| matches!(put.what, Stands::Picture { .. })).map(|put| put.of).collect();
    shown.sort_by_key(|of| (of.item(), format!("{of:?}")));
    let is_picture = |shot: &crate::set::blocks::Shot| matches!(shot.what, crate::set::blocks::Hanging::Picture(_));
    // Those in the head of a table stand again with that, and so does one in a row that is begun again.
    shown.dedup_by(|a, b| a == b && matches!(a, Of::Cell { .. }));
    let shots = |item: usize| {
        let all = flow.shots(item).iter().enumerate().filter(|(_, shot)| is_picture(shot));
        let in_cells = (0..flow.cells(item)).map(move |nth| Of::Cell { item, nth });
        let in_cells = in_cells.filter(|of| flow.shown(*of).is_some_and(|item| matches!(item.what, What::Picture(_))));
        all.map(move |(nth, _)| Of::Picture { item, nth }).chain(in_cells).collect::<Vec<_>>()
    };
    // What a box had no room for is left out, which it says.
    let may_be_left = |item: usize| may_be_left_out(flow, pages, flow.read.items[item].element);
    let mut all: Vec<Of> = (0..flow.read.items.len()).flat_map(shots).collect();
    all.retain(|of| shown.contains(of) || !may_be_left(of.item()));
    all.sort_by_key(|of| (of.item(), format!("{of:?}")));
    if shown != all {
        tell(flow, pages);
        panic!("of the pictures {all:?} there are {shown:?}");
    }
    for page in pages {
        // The boxes of one page are filled in an order of their own, but each text has one way through them.
        let mut pieces: Vec<(&PageBox, &Piece)> = pieces(page).collect();
        pieces.sort_by(|a, b| a.0.comes.total_cmp(&b.0.comes));
        for (_, piece) in pieces {
            // The texts that have a line in this box, which may be the next of the same page.
            let mut here = std::collections::HashSet::new();
            // The tables turned a quarter of which no part had room across the page, which then stand past it, as an
            // upright one stands past the foot: each is told.
            let past: std::collections::HashSet<usize> = (piece.filled.things.iter())
                .filter(|put| piece.filled.is_turned(put))
                .filter(|put| matches!(put.what, Stands::Table { height, .. } if height > piece.space.width + 0.01))
                .map(|put| {
                    let place = crate::tell::on_pages::thing_of(flow, put).map(|(_, place)| place);
                    let is = |one: &Trouble| matches!(one, Trouble::Past { turned: true, place: p, .. } if Some(p) == place.as_ref());
                    assert!(told.iter().any(is), "{:?} past page {} is not told: {told:?}", put.of, page.number);
                    put.of.item()
                })
                .collect();
            for put in &piece.filled.things {
                let Stands::Line(line) = put.what else { continue };
                let text = &flow.text(put.of).unwrap().ready.text;
                let come = come.entry(put.of).or_default();
                if *come == text.len() && line.start == 0 && stands_again(flow, put.of) {
                    *come = 0;
                }
                // A row divided in a room wider than the column it goes on in begins again there, whole, with its notes.
                let of_cell = match put.of {
                    Of::Note { item, nth } => matches!(flow.calls(item)[nth].of, Of::Cell { .. }),
                    of => matches!(of, Of::Cell { .. }),
                };
                if line.start == 0 && of_cell && !here.contains(&put.of) {
                    *come = 0;
                }
                here.insert(put.of);
                let before = text[(*come).min(line.start)..line.start].trim();
                let initial = flow.initial(put.of).is_some() && *come == 0;
                assert!(
                    line.start >= *come,
                    "{:?} twice on {}: {:?} from {} where {} had come, in {text:?}",
                    &text[line.start..line.end],
                    page.number,
                    put.of,
                    line.start,
                    *come
                );
                assert!(before.is_empty() || initial, "{before:?} is lost on {}", page.number);
                *come = line.next;
                let right = line.room.x + line.room.width + put.x - line.room.x;
                let here = format!("{text:?} of {:?} on {}", put.of, page.number);
                if piece.filled.is_turned(put) {
                    // It goes up the page from where it begins.
                    let (top, foot) = (put.y - line.room.width, put.y);
                    // As an upright table has, so much more the narrower it is said to be.
                    let across = piece.filled.things.iter().filter(|table| table.of.item() == put.of.item());
                    let across = across.filter_map(|table| match table.what {
                        Stands::Table { width, .. } => Some(width),
                        _ => None,
                    });
                    let narrow = 15.0 + (100.0 - across.fold(100.0, f64::min)).max(0.0);
                    assert!(
                        top > -narrow && foot < piece.space.height + 0.01,
                        "{top} {foot} of {:?}: {here}",
                        piece.space
                    );
                    assert!(
                        put.x > -0.01 && (put.x < piece.space.width || past.contains(&put.of.item())),
                        "{here}: at {} of a box {} wide, {line:?}",
                        put.x,
                        piece.space.width
                    );
                    continue;
                }
                // A cell may be narrower than its text is set in by, where a table has too little room for all it has.
                let narrow = 15.0 + (100.0 - piece.space.width).max(0.0);
                let width = piece.space.width + if matches!(put.of, Of::Cell { .. }) { narrow } else { 0.02 };
                // An element whose margins are said to be smaller has its text so much past the box.
                let past = |side: fn(&(f64, f64)) -> f64| -piece.space.insets.iter().map(side).fold(0.0, f64::min);
                let (left, wider) = (past(|inset| inset.0), past(|inset| inset.1));
                if !(put.x > -0.01 - left && right < width + wider + 0.01) {
                    tell(flow, std::slice::from_ref(page));
                    panic!("{right} of {:?}: {here}", piece.space);
                }
            }
        }
    }
    let items = 0..flow.read.items.len();
    let notes = items.clone().flat_map(|item| (0..flow.calls(item).len()).map(move |nth| Of::Note { item, nth }));
    let captions = items.clone().flat_map(|item| {
        let kept = flow.read.items[item].all_kept().count();
        let said = flow.shots(item).iter().enumerate().filter(|(_, shot)| shot.caption.is_some());
        said.map(move |(nth, _)| Of::Caption { item, nth }).chain((0..kept).map(move |nth| Of::Kept { item, nth }))
    });
    let cells = items.clone().flat_map(|item| (0..flow.cells(item)).map(move |nth| Of::Cell { item, nth }));
    for of in items.map(Of::Item).chain(notes).chain(captions).chain(cells).filter(|of| flow.text(*of).is_some()) {
        let text = &flow.text(of).unwrap().ready.text;
        let come = come.get(&of).copied().unwrap_or_default();
        if come != text.len() && !may_be_left(of.item()) {
            let item = of.item();
            let near = |p: &&Page| p.from.at.item <= item + 8 && p.next.at.item + 8 >= item;
            tell(flow, &pages.iter().filter(near).cloned().collect::<Vec<_>>());
            let item = &flow.read.items[item];
            panic!("{come} of {of:?}, {:?} of {:?}: {text}", item.lane, item.pair);
        }
    }
}

/// Whether something of an element may be left out of the pages, as what a box had no room for is, which the box
/// says: of all that the box carries, also where that is a part that several elements are, and of what is under them;
/// and where it is the running text, of all that its page was to hold.
pub(super) fn may_be_left_out(flow: &Flow, pages: &[Page], element: usize) -> bool {
    let (items, elements, carried) = (&flow.read.items, &flow.read.elements, &flow.read.carried);
    // What is the same on every page is set as that is drawn; and what is in no text is on no page where no box has it.
    let own = elements[element].items.clone();
    if own.clone().filter_map(|item| flow.carried_by(item)).any(|of| carried[of].same || carried[of].apart) {
        let things = pages.iter().flat_map(pieces).flat_map(|(_, piece)| &piece.filled.things);
        if is_the_same(flow, element) || !things.map(|put| put.of.item()).any(|item| own.contains(&item)) {
            return true;
        }
    }
    // Nor is what stands on pages that there are none of, as the writer deleted them.
    let on = elements[element].on.and_then(|n| elements[n].pages.as_deref()).unwrap_or(&flow.read.pages);
    if on.none {
        return true;
    }
    let mut left_out: Vec<usize> = Vec::new();
    // What stands on a page alone that follows a letter in it has no letter to follow: the window does not let it be so.
    for pin in flow.read.pins.iter().filter(|pin| pin.goes == crate::read::adjusting::Goes::After) {
        let drawn = pin.said.get(crate::read::adjusting::DRAWN).and_then(Value::as_object);
        let shows = |id: &str| drawn.into_iter().flatten().any(|(_, of)| of["carries"]["element"] == *id);
        let over = std::iter::successors(Some(items[pin.item].element), |&e| elements[e].over);
        left_out.extend(over.filter(|&e| elements[e].id.as_deref().is_some_and(shows)));
    }
    // Of the running text where no page has a box for it from a page on, nothing is printed from there, which is told.
    if let Some(first) = pages.iter().find_map(|page| page.boxless) {
        left_out.push(items[first].element);
        let text = items.iter().skip(first).filter(|item| item.lane == crate::read::reading::Lane::Text);
        left_out.extend(text.map(|item| item.element));
    }
    for page in pages {
        // What a box would have had that the writer has taken off the page of its element, or off that page alone.
        let out =
            |pin: &Pin| pin.here.as_ref().is_some_and(|(_, here)| *here == Here::Out) && page.has(pin.item, pin.at);
        let is_off = page.next.shown.iter().any(|of| !of.is) || flow.read.pins.iter().any(out);
        if page.on.is_some() && is_off {
            let here = (0..carried.len()).filter(|&m| carried[m].of == page.on);
            left_out.extend(here.filter_map(|m| Some(items[flow.rows.carried(m)?].element)));
        }
        for of in page.boxes.iter().filter(|of| of.over || of.left != crate::set::paging::Left::default()) {
            let things = || of.holds.pieces().iter().flat_map(|piece| &piece.filled.things);
            if matches!(of.holds, Holds::Text(_)) {
                // What had no room before the last that is shown, as a picture put off, is left out too.
                let from = page.from.at.item;
                let end = if flow.is_done(&page.next.at) { items.len() } else { page.next.at.item + 1 };
                left_out.extend(items[from.min(items.len())..end.min(items.len())].iter().map(|item| item.element));
                continue;
            }
            let by_name = carried.iter().position(|c| c.cargo.id().is_some() && c.cargo.id() == of.named.as_deref());
            let by_last = things().last().and_then(|put| flow.carried_by(put.of.item()));
            left_out.extend(things().map(|put| items[put.of.item()].element));
            // One that shows nothing of it: what is carried on the pages of the element whose page this is.
            if things().next().is_none() && of.named.is_none() {
                let here = (0..carried.len()).filter(|&m| carried[m].of.is_some() && carried[m].of == page.on);
                left_out.extend(here.filter_map(|m| Some(items[flow.rows.carried(m)?].element)));
            }
            for n in by_name.into_iter().chain(by_last) {
                let alike = (0..carried.len()).filter(|&m| carried[m].cargo == carried[n].cargo);
                left_out.extend(alike.filter_map(|m| Some(items[flow.rows.carried(m)?].element)));
            }
        }
    }
    std::iter::successors(Some(element), |&e| elements[e].over).any(|e| left_out.contains(&e))
}

/// An element is, or stands in, one that is the same on every page that has its box.
pub(super) fn is_the_same(flow: &Flow, element: usize) -> bool {
    let mut of = flow.read.elements[element].items.clone().filter_map(|item| flow.carried_by(item));
    of.any(|of| flow.read.carried[of].same)
}

/// Holds that nothing stands past the foot of a box that left out what it had no room for: no line, by where its
/// letters stand, and no picture or table. Where what a box carries goes on in another, a picture that is not divided
/// may stand past it as before, and what the running text cannot have anywhere but past its foot is another thing.
pub(super) fn nothing_past_a_box(pages: &[Page]) {
    let held = |of: &&PageBox| {
        of.turn == 0.0
            && of.left != crate::set::paging::Left::default()
            && matches!(of.holds, Holds::Carried(_) | Holds::Text(_))
    };
    for page in pages {
        for of in page.boxes.iter().filter(held) {
            let foot = of.room.foot() + 0.6;
            for piece in of.holds.pieces() {
                for put in piece.filled.things.iter().filter(|put| !piece.filled.is_turned(put)) {
                    let (_, y) = piece.at(put);
                    let low = match &put.what {
                        Stands::Picture { height, .. } | Stands::Table { height, .. } => y + height * piece.scale(),
                        Stands::Line(_) => y,
                        _ => continue,
                    };
                    assert!(
                        low <= foot,
                        "{:?} in {} on page {} reaches {low}, past {foot}",
                        put.of,
                        of.name,
                        page.number
                    );
                }
            }
        }
    }
}

/// Something is in the head of a table, which may stand again on the next page.
fn stands_again(flow: &Flow, of: Of) -> bool {
    let Some(item) = flow.in_cell_of(of) else { return false };
    let row =
        item.place.steps.iter().rev().find_map(|step| if let Step::Cell(row, _) = step { Some(*row) } else { None });
    flow.grid(of.item()).zip(row).is_some_and(|(grid, row)| (row as usize) < grid.heads)
}

/// Nothing stands past the end of its box, or over another that takes room.
pub(super) fn nothing_stands_over_another(pages: &[Page], boxes: &[&str]) {
    for page in pages {
        let rooms: Vec<(&str, [f64; 4])> = pieces(page)
            .filter(|(b, p)| boxes.contains(&&*b.name) && !p.filled.things.is_empty())
            .map(|(b, p)| (&*b.name, [p.corner().0, p.corner().1, p.on_page((p.space.width, 0.0)).0, p.foot()]))
            .collect();
        for (n, (name, a)) in rooms.iter().enumerate() {
            for (other, b) in &rooms[n + 1..] {
                let apart = a[2] <= b[0] + 0.1 || b[2] <= a[0] + 0.1 || a[3] <= b[1] + 0.1 || b[3] <= a[1] + 0.1;
                assert!(apart, "{name} {a:?} and {other} {b:?} on {}", page.number);
            }
        }
    }
}

fn running(flow: &Flow, pages: &[Page], design: &Design) -> Vec<Running> {
    running::of(flow, pages, design)
}

/// What a box has on a page that has the same on every one, as it stands there: nothing where nothing of it is printed.
pub(super) fn shown_in(flow: &Flow, page: &Page, running: &Running, name: &str) -> Option<Set> {
    let of = page.boxes.iter().find(|b| &*b.name == name)?;
    let Holds::Same(same) = &of.holds else { return None };
    same.set(flow, of, running)
}

/// The words of it.
pub(super) fn words_in(flow: &Flow, page: &Page, running: &Running, name: &str) -> Option<String> {
    let set = shown_in(flow, page, running, name)?;
    let lines: Vec<String> = set.of.holds.pieces().iter().flat_map(|piece| said(&set.flow, piece)).collect();
    Some(lines.join(" ").trim().to_owned())
}

/// A page of 280 by 340 with a wide outer margin, and with the boxes that are said.
pub(super) fn design(more: Value) -> Design {
    let mut all = json!({
        "pages": {"text": {
            "width": 340, "height": 340, "top": 20, "foot": 20, "inner": 20, "outer": 100,
            "boxes": {"number": null}
        }},
        "styles": {"text": {"size": 10}, "heading-1": {"begins": "text", "before": 14, "after": 14, "size": 14}}
    });
    let more = more.as_object().unwrap();
    for (part, said) in more {
        // What is no map, as the list of the levels, is said as it is.
        let Some(said) = said.as_object() else {
            all[part] = said.clone();
            continue;
        };
        let under = all.as_object_mut().unwrap().entry(part).or_insert_with(|| json!({}));
        for (name, said) in said {
            match (under.get_mut(name).and_then(Value::as_object_mut), said) {
                (Some(there), Value::Object(said)) => there.extend(said.clone()),
                _ => _ = under.as_object_mut().unwrap().insert(name.clone(), said.clone()),
            }
        }
    }
    with(all)
}

#[test]
fn the_text_goes_through_its_columns_and_on_to_the_next_page() {
    for even in [false, true] {
        let columns = json!({"columns": 2, "gap": 12, "even": even, "gapLine": 0.5});
        let d = design(json!({"pages": {"text": {"width": 520, "boxes": {"text": columns}}}}));
        let (mut apart, mut all) = (0, 0);
        for seed in 0..8 {
            let (_, pages) = made(&of([chapter(seed), chapter(seed + 3)].concat()), &d);
            assert!(pages.len() > 3);
            for page in &pages[..pages.len() - 1] {
                let [left, right] = page.text().collect::<Vec<_>>()[..] else { panic!() };
                assert_eq!((left.space.width, right.corner().0 - left.corner().0), (194.0, 206.0));
                all += 1;
                apart += usize::from((left.filled.height - right.filled.height).abs() > 1.0);
                assert!(left.filled.height > 300.0 - 5.0 * 14.0);
                assert_eq!(page.boxes[0].lines.len(), 1);
            }
            // On the last page the two are as high as each other, where they are to be.
            let last: Vec<&Piece> = pages.last().unwrap().text().collect();
            let height = |n: usize| last.get(n).map_or(0.0, |p| p.filled.height);
            if even {
                assert!((height(0) - height(1)).abs() < 2.5 * 14.0, "{} {}", height(0), height(1));
            }
        }
        assert_eq!(apart * 4 < all, even, "{apart} of {all}");
    }
}

#[test]
fn what_goes_over_all_columns_stands_between_them_at_one_height() {
    let d = design(json!({
        "pages": {"text": {"width": 520, "height": 440, "boxes": {"text": {"columns": 2, "gap": 12}}}},
        "styles": {"heading-1": {"across": true, "begins": "text", "before": 14, "after": 7}}
    }));
    for seed in 0..10 {
        let mut doc = of(chapter(seed)[..5].to_vec());
        doc.sections.push(section("e2", 1, "The second, over both", chapter(seed + 2)[..7].to_vec()));
        doc.sections.push(section("e3", 1, "The third", chapter(seed + 4)[..3].to_vec()));
        let (flow, pages) = made(&doc, &d);
        nothing_stands_over_another(&pages, &["text"]);
        for page in &pages {
            let all: Vec<&Piece> = page.text().collect();
            for (n, piece) in all.iter().enumerate().filter(|(_, p)| p.space.width > 300.0) {
                let words = said(&flow, piece);
                assert!(words.iter().all(|w| w.starts_with("The ") || w == "First"), "{words:?}");
                // What stands under it begins a line further down, and not alone.
                let under: Vec<&&Piece> = all[n + 1..].iter().take_while(|p| p.space.width < 300.0).collect();
                assert!(!under.is_empty(), "{words:?} is alone at the foot of {}", page.number);
                assert!(under.iter().all(|p| (p.corner().1 - under[0].corner().1).abs() < 0.01));
                let over: Vec<&&Piece> = all[..n].iter().rev().take_while(|p| p.space.width < 300.0).collect();
                let deep = |p: &&&Piece| p.foot();
                if let [a, b] = over[..] {
                    assert!((deep(&a) - deep(&b)).abs() < 2.5 * 14.0, "{} {}", deep(&a), deep(&b));
                }
            }
        }
    }
}

/// Chapters with their terms last, and things that are told by the way: the elements of each are called by its number
/// and theirs, and what the heads and the feet of the pages say is in *Boxes*.
fn textbook(chapters: usize) -> Document {
    let mut doc = Document { language: Some("en".into()), title: vec![text("The Sea")], ..Default::default() };
    doc = with_boxed(&doc, &[("page-number", "{page}"), ("title", "{title}"), ("chapter", "{name-1}")]);
    for c in 0..chapters {
        let id = |n: usize| format!("c{c}-{n}");
        doc.sections.push(section(&id(0), 1, &format!("Chapter {c}"), chapter(c)[..6].to_vec()));
        doc.sections.push(section(&id(1), 2, &format!("Section {c}.1"), chapter(c + 3)[..8].to_vec()));
        doc.sections.push(part(&id(2), 2, "Did you know", "", vec![para(vec![text(&format!("An owl, {c}."))])]));
        doc.sections.push(section(&id(3), 2, &format!("Section {c}.2"), chapter(c + 5)[..8].to_vec()));
        doc.sections.push(part(&id(4), 2, "Key terms", "Key terms", vec![prose(14, c), prose(9, c + 1)]));
        doc.sections.push(section(&id(5), 3, "Under them", vec![prose(6, c)]));
    }
    doc
}

fn textbook_design() -> Design {
    design(json!({
        "pages": {
            "text": {"boxes": {
                "number": shows("page-number", json!({"foot": -15, "style": {"size": 8, "align": "end"}})),
                "head": shows("chapter", json!({"top": -15, "style": {"size": 8}}))
            }, "left": {"boxes": {"head": {"carries": {"element": "title"}}}}},
            "opening": {"top": 60, "boxes": {"head": null}}
        },
        "uses": {"level-1": {"page": "opening"}}
    }))
}

/// What is said of the numbers of pages, as a design says it.
fn numbers(said: Value) -> PageNumbers {
    serde_json::from_value(said).unwrap()
}

/// What the writer said of the numbers of pages at a place.
fn numbers_at(id: &str, at: NumbersAt, said: Value, holds: NumbersHold) -> NumbersSaid {
    NumbersSaid { id: id.into(), at, said: numbers(said), holds }
}

#[test]
fn a_page_says_its_number_and_the_names_it_stands_under() {
    let mut d = textbook_design();
    d.uses.insert("preface".into(), serde_json::from_value(json!({"then": ["text"]})).unwrap());
    d.numbering.insert("preface".into(), numbers(json!({"written": "i"})));
    let mut doc = textbook(2);
    let preface = glaukopis_document::Part {
        as_: "preface".into(),
        element: Some("pre".into()),
        title: vec![text("Preface")],
        sections: vec![section("pre", 0, "", chapter(3))],
        ..Default::default()
    };
    doc.parts.push(preface);
    let (flow, pages) = made(&doc, &d);
    let says = running(&flow, &pages, &d);
    let first = pages.iter().position(|p| p.design.as_deref() == Some("opening")).unwrap();
    assert!(first > 2);
    assert_eq!(says[..3].iter().map(|r| r.page.as_str()).collect::<Vec<_>>(), ["i", "ii", "iii"]);
    // The pages after the preface go on as if it had said nothing of their numbers.
    assert_eq!(says[first].page, (first + 1).to_string());
    let says_in = |n: usize, name: &str| words_in(&flow, &pages[n], &says[n], name);
    for (n, page) in pages.iter().enumerate() {
        assert_eq!(says_in(n, "number").as_deref(), Some(says[n].page.as_str()));
        let head = says_in(n, "head");
        match () {
            () if page.design.as_deref() == Some("opening") => assert_eq!(head, None),
            () if n % 2 == 1 => assert_eq!(head.as_deref(), Some("The Sea")),
            () if n < first => assert_eq!(head.as_deref(), Some("Preface")),
            () => assert!(head.unwrap().starts_with("Chapter ")),
        }
    }
    // A new count begins where an element says so, and goes on from there.
    let design = made_design(&doc, &d);
    let mut read = read_in(&doc, &design, STYLE);
    let chapter = read.elements.iter().position(|e| e.name == "Chapter 0").unwrap();
    read.numbering.push(numbers_at("a", NumbersAt::Element(chapter), json!({"from": 5}), NumbersHold::On));
    let (flow, pages) = made_of(read, &design);
    let says = running(&flow, &pages, &design);
    assert_eq!((says[first].page.as_str(), says[first + 1].page.as_str()), ("5", "6"));
}

/// The numbers of pages hold from where they are said, and what is not said goes on as before: of all pages, from where
/// the levels begin, in each element of an other part, of one page, and in one element. A page that is not counted has
/// no number and counts nothing; one whose number is not shown has it all the same, and its box prints nothing. What is
/// said in an element, with a number of its own, leaves the pages after it numbered as if it had said nothing.
#[test]
fn the_pages_are_numbered_where_it_is_said() {
    let mut d = textbook_design();
    d.levels = vec!["chapter".into(), "section".into(), "under".into()];
    let opening = d.uses.remove("level-1").unwrap();
    d.uses.insert("chapter".into(), opening);
    d.uses.insert("preface".into(), serde_json::from_value(json!({"then": ["text"]})).unwrap());
    d.others.push("preface".into());
    d.numbering.insert("all".into(), numbers(json!({"written": "i"})));
    d.numbering.insert("levels".into(), numbers(json!({"from": 1, "written": "1"})));
    d.numbering.insert("preface".into(), numbers(json!({"shown": false})));
    let mut doc = textbook(3);
    doc.parts.push(glaukopis_document::Part {
        as_: "preface".into(),
        element: Some("pre".into()),
        title: vec![text("Preface")],
        sections: vec![section("pre", 0, "", chapter(3))],
        ..Default::default()
    });
    let (flow, pages) = made(&doc, &d);
    let says = running(&flow, &pages, &d);
    let begins = |name: &str| {
        let n = flow.read.elements.iter().position(|e| e.name == name).unwrap();
        pages.iter().position(|p| p.on == Some(n) && p.opens && !p.is_left_empty()).unwrap()
    };
    let first = begins("Chapter 0");
    let label = |n: usize| says[n].page.clone();
    assert_eq!((label(0), label(1)), ("i".to_owned(), "ii".to_owned()));
    // The preface has its numbers, though they are not printed.
    assert!(!says[0].numbered.shown && words_in(&flow, &pages[0], &says[0], "number").is_none());
    assert_eq!((label(first), label(first + 1)), ("1".to_owned(), "2".to_owned()));
    assert!(says[first].numbered.shown);

    // One page not counted, and the second chapter numbered by itself.
    let (second, third) = (begins("Chapter 1"), begins("Chapter 2"));
    let d = made_design(&doc, &d);
    let mut read = read_in(&doc, &d, STYLE);
    let page = &pages[first + 1].from.at;
    let at = NumbersAt::Letter(page.item, page.at);
    read.numbering.push(numbers_at("a", at, json!({"counted": false}), NumbersHold::Page));
    let chapter = read.elements.iter().position(|e| e.name == "Chapter 1").unwrap();
    let own = json!({"from": 1, "written": "A-1"});
    read.numbering.push(numbers_at("b", NumbersAt::Element(chapter), own, NumbersHold::In));
    // The first page of the third shows none, and no other does so for that.
    let last = read.elements.iter().position(|e| e.name == "Chapter 2").unwrap();
    read.numbering.push(numbers_at("c", NumbersAt::Element(last), json!({"shown": false}), NumbersHold::Page));
    let (flow, pages) = made_of(read, &d);
    let says = running(&flow, &pages, &d);
    let label = |n: usize| says[n].page.clone();
    assert_eq!((label(first), label(first + 1), label(first + 2)), ("1".into(), String::new(), "2".into()));
    assert_eq!((label(second), label(second + 1)), ("A-1".to_owned(), "A-2".to_owned()));
    // After it, as if it had said nothing: every page counted since the first chapter, but the one.
    assert_eq!(label(third), (third - first).to_string());
    assert_eq!([third - 1, third, third + 1].map(|n| says[n].numbered.shown), [true, false, true]);
}

#[test]
fn a_name_begins_on_the_page_it_is_the_first_of() {
    let d = textbook_design();
    let mut doc = of(vec![prose(20, 1)]);
    doc.sections.extend([
        section("a", 2, "A", vec![prose(10, 1)]),
        section("b", 2, "B", vec![prose(200, 2), prose(160, 1)]),
        section("c", 2, "C", vec![prose(20, 1)]),
    ]);
    let (flow, pages) = made(&doc, &d);
    let says = running(&flow, &pages, &d);
    let under = |n: usize| says[n].under[1].map(|e| flow.read.elements[e].name.clone());
    assert_eq!(under(0).as_deref(), Some("A"));
    assert_eq!(under(1).as_deref(), Some("B"));
    let last = pages.len() - 1;
    assert_eq!((under(last).as_deref(), says[last].under[0].is_some()), (Some("C"), true));
}

/// So does one whose name is not printed, also where the first page of it ends in its first paragraph.
#[test]
fn an_element_whose_name_is_not_printed_begins_on_the_page_that_its_text_does() {
    let d = textbook_design();
    let one = |id: &str, name: &str, words: usize| {
        // The name is known, and not printed.
        let named = section(id, 2, name, vec![prose(words, 1)]);
        Section { printed: Some(false), ..named }
    };
    let under = |sections: Vec<Section>, numbered: bool| {
        let mut d = d.clone();
        if numbered {
            d.numbering.insert("#b".into(), numbers(json!({"written": "a", "from": 1})));
        }
        let doc = Document { language: Some("en".into()), sections, ..Default::default() };
        let (flow, pages) = made(&doc, &d);
        let says = running(&flow, &pages, &d);
        let has = |page: &Page, element: usize| {
            let things = pieces(page).flat_map(|(_, piece)| &piece.filled.things);
            let mut items = things.filter_map(|put| if let Of::Item(item) = put.of { Some(item) } else { None });
            items.any(|item| flow.read.items[item].element == element)
        };
        for (page, says) in pages.iter().zip(&says) {
            let first = (0..flow.read.elements.len()).find(|&n| has(page, n)).unwrap();
            assert_eq!(says.under[1], Some(first), "page {}", page.number);
            // It is numbered as it says from the page that it begins on.
            assert_eq!(says.page.starts_with('a'), numbered && page.number == 2, "{}", says.page);
        }
        pages.len()
    };
    assert!(under(vec![one("a", "A", 500)], false) > 1);
}

#[test]
fn a_page_says_the_levels_it_stands_under() {
    let head = |id: &str, top: i32| shows(id, json!({"top": top, "style": {"size": 8}}));
    let boxes = json!({
        "part": head("part", -15), "chapter": head("chapter", -30), "section": head("section", -45),
        "deep": head("deep", -60), "number": null
    });
    let said = [
        ("part", "{name-part}"),
        ("chapter", "{number-chapter}. {name-chapter}"),
        ("section", "{name-section}"),
        ("deep", "{name-2}"),
    ];
    let mut d = in_parts(json!({
        "styles": {"heading-1": {"begins": "text", "before": 14, "after": 14}},
        "uses": {"part": {"page": "text"}, "chapter": {"page": "text"}, "appendix": {"page": "text"}}
    }));
    crate::set::flow_tests::say(&mut d, json!({"width": 260, "height": 300, "top": 70, "foot": 20, "boxes": boxes}));
    let doc = with_boxed(&tree(IN_PARTS, |n| vec![prose(120, n)]), &said);
    let (flow, pages) = made(&doc, &d);
    let says = running(&flow, &pages, &d);
    let mut all: Vec<String> = Vec::new();
    for (page, says) in pages.iter().zip(&says) {
        let of = |name: &str| words_in(&flow, page, says, name).unwrap_or_default();
        let here = format!("{} | {} | {}", of("part"), of("chapter"), of("section"));
        if all.last() != Some(&here) {
            all.push(here);
        }
    }
    assert_eq!(
        all,
        [
            // A preface is like a chapter, and stands where a chapter does; it has no number.
            " | . Before all | ",
            " | . Before all | Who helped",
            " | 1. Introduction | ",
            " | 1. Introduction | Why",
            // A part stands alone until its first chapter begins.
            "The sea |  | ",
            "The sea | 2. Waves | ",
            "The sea | 3. Tides | ",
            "The sea | 3. Tides | Of the moon",
            "The sea | 3. Tides | Of the wind",
            // What is deeper than the last level is of that.
            "The sea | 3. Tides | Storms",
            // An other part that is like no level is none of them, and what is in it goes on from where it stands.
            " |  | ",
            " | 4. | ",
            " | 4. | Shores",
            " | 4. | Sand",
            // One that is like a section stands where a section does.
            " | 4. | What to know",
            " | 4. | Dunes",
            " | 5. Hills | ",
            "In the end |  | ",
            " | A. The tables | ",
            " | A. The tables | More of them",
        ]
    );
    // How deep a name is says what it said.
    let last = pages.iter().zip(&says).next_back().unwrap();
    assert_eq!(words_in(&flow, last.0, last.1, "deep").as_deref(), Some("More of them"));
}

#[test]
fn a_scene_without_a_name_is_where_the_page_stands_though_there_is_nothing_to_call_it() {
    let mut d = with(json!({
        "levels": ["act", "key scene"],
        "parts": {"key scene": {"numbered": "always"}},
        "styles": {"heading-key scene": {"based": "heading-2", "sign": "1"}},
        "uses": {"key scene": {"page": "text"}}
    }));
    let boxes = json!({"name": shows("name", json!({"top": -15})), "nth": shows("nth", json!({"top": -15}))});
    crate::set::flow_tests::say(&mut d, json!({"boxes": boxes}));
    // The one without a name is a scene by where it stands.
    let doc = tree("\nOne\n  First\n  -\n  Third\n", |n| vec![prose(40, n)]);
    let doc = with_boxed(&doc, &[("name", "{name-key scene}"), ("nth", "{number-key scene}")]);
    let (flow, pages) = made(&doc, &d);
    let says = running(&flow, &pages, &d);
    let of = |name: &str| pages.iter().zip(&says).map(|(p, s)| words_in(&flow, p, s, name)).collect::<Vec<_>>();
    let some = |of: &str| Some(of.to_owned());
    assert_eq!(of("name"), [None, some("First"), None, some("Third")]);
    assert_eq!(of("nth"), [None, some("1"), some("2"), some("3")]);
}

#[test]
fn a_box_that_is_in_the_way_takes_its_room_from_the_text() {
    let d = design(json!({
        "pages": {"text": {"outer": 20}, "first": {"boxes": {"aside": {
            "carries": {"element": "p0"}, "foot": 0, "order": 1, "away": 10, "inset": 6, "ground": "#eeeeee",
            "style": {"size": 8.5, "lineSpacing": 11}
        }}}},
        "uses": {"all": {"page": "first", "then": ["text"]}}
    }));
    for seed in 0..12 {
        let mut doc = of(chapter(seed)[..9].to_vec());
        doc.sections.push(section("p0", 2, "Did you know?", vec![prose(20 + seed * 3, 0)]));
        doc.sections.extend((0..3).map(|n| section(&format!("t{n}"), 2, "More", chapter(seed + n)[..4].to_vec())));
        let (flow, pages) = made(&doc, &d);
        nothing_stands_over_another(&pages, &["text", "aside"]);
        let page = &pages[0];
        assert!(!in_box(&flow, page, "aside").is_empty());
        let there = page.boxes.iter().find(|b| &*b.name == "aside").unwrap();
        // It stands on the foot of the margins, and the text ends over it.
        assert!((there.room.foot() - 320.0).abs() < 0.01 && !there.over);
        let text = page.text().next().unwrap();
        assert!((text.corner().1 + text.space.height - (there.room.y - 10.0)).abs() < 0.01);
        assert!(text.filled.height > text.space.height - 5.0 * 14.0);
    }
}

#[test]
fn what_has_no_room_in_a_box_goes_on_in_the_next_or_is_left_out() {
    let with = |then: Value| {
        design(json!({
            "pages": {
                "text": {"boxes": {}},
                "opening": {"boxes": {"terms": {
                    "carries": {"element": "t"}, "outer": -90, "width": 80, "top": 0, "height": 100,
                    "style": {"size": 8, "lineSpacing": 10}
                }}}
            },
            "uses": {"level-1": {"page": "opening", "then": then}}
        }))
    };
    let mut doc = of(chapter(1)[..4].to_vec());
    doc.sections.push(section("t", 2, "", vec![prose(110, 2)]));
    let (flow, pages) = made(&doc, &with(json!(["opening"])));
    let on: Vec<usize> = pages.iter().filter(|p| !in_box(&flow, p, "terms").is_empty()).map(|p| p.number).collect();
    // It begins on the first page that has the box, and goes on from page to page.
    assert!(on.len() > 2 && on[0] == 1 && on.windows(2).all(|w| w[1] == w[0] + 1), "{on:?}");
    assert!(pages.iter().all(|p| p.boxes.iter().all(|b| !b.over)));
    // Where no other page has a box for it, what has no room is left out, and the box says that it is too much.
    let (flow, pages) = made(&doc, &with(json!(["text"])));
    let over: Vec<bool> = pages.iter().map(|p| p.boxes.iter().any(|b| b.over)).collect();
    assert!(over[0] && over[1..].iter().all(|o| !o), "{over:?}");
    let terms = pages[0].boxes.iter().find(|b| &*b.name == "terms").unwrap();
    assert!(terms.left.lines > 5 && in_box(&flow, &pages[0], "terms").len() < 300, "{:?}", terms.left);
    assert!(pages[1..].iter().all(|p| in_box(&flow, p, "terms").is_empty()));
}

#[test]
fn what_an_element_has_no_text_left_for_gets_the_pages_it_was_to_stand_on() {
    let d = design(json!({
        "pages": {
            "opening": {},
            "spread": {"boxes": {"other": {"carries": {"element": "i"}, "outer": -90, "width": 80}}},
            "cover": {"boxes": {"text": null, "name": {"carries": "name", "top": 100, "style": {"align": "middle"}}}}
        },
        "uses": {
            "cover": {"page": "cover", "then": ["text"]},
            "level-1": {"page": "opening", "then": ["spread", "text"]}
        }
    }));
    let mut doc = of(vec![prose(20, 1)]);
    doc.sections.push(section("i", 2, "", vec![para(vec![text("An answer.")])]));
    doc.sections.push(section("e2", 1, "Second", vec![prose(30, 2)]));
    // One that has no text at all has its page with its name on it.
    doc.sections.insert(0, Section { as_: Some("cover".into()), ..section("c", 1, "The cover", vec![]) });
    doc.sections[0].printed = Some(true);
    let (flow, pages) = made(&doc, &d);
    let names: Vec<&str> = pages.iter().map(|p| p.design.as_deref().unwrap()).collect();
    assert_eq!(names, ["cover", "opening", "spread", "opening"]);
    assert_eq!(in_box(&flow, &pages[0], "name"), "The cover");
    assert_eq!((in_box(&flow, &pages[2], "text"), in_box(&flow, &pages[2], "other")), ("".into(), "An answer.".into()));
    assert!(in_box(&flow, &pages[3], "text").starts_with("Second"));
}

/// Two texts of one another, paragraph by paragraph or by the numbers of a numbering `v`.
fn two_texts(count: usize, marks: bool) -> (Vec<Block>, Vec<Block>) {
    let of = |longer: usize, seed: usize| {
        let one = |n: usize| {
            let Block::Paragraph { mut content, .. } = prose((20 + n * 37 % 90) * longer / 10, n + seed) else {
                panic!()
            };
            if marks {
                content.insert(0, placed("v", &format!("§{n}")));
            }
            para(content)
        };
        (0..count).map(one).collect::<Vec<_>>()
    };
    (of(10, 1), of(13, 5))
}

#[test]
fn two_texts_beside_each_other_begin_and_end_together() {
    let d = design(json!({"pages": {"text": {"width": 520, "height": 300, "boxes": {"text": {"gap": 16}}}}}));
    let (left, right) = two_texts(14, false);
    let mut blocks = vec![prose(30, 2)];
    for (left, right) in left.into_iter().zip(right) {
        blocks.push(Block::Parallel { left: vec![left], right: vec![right, prose(6, 1)] });
    }
    // One of which nothing is written yet, and text after them.
    blocks.push(Block::Parallel { left: vec![], right: vec![prose(20, 3)] });
    blocks.push(prose(40, 4));
    let (flow, pages) = made(&of(blocks), &d);
    assert!(pages.len() > 3);
    for page in &pages {
        let piece = page.text().next().unwrap();
        let mut begins: std::collections::BTreeMap<usize, Vec<(f64, f64)>> = Default::default();
        let mut foot = [0.0f64; 2];
        for put in &piece.filled.things {
            let (Stands::Line(line), Some(pair)) = (&put.what, flow.read.items[put.of.item()].pair) else { continue };
            let right = put.x > 200.0;
            foot[usize::from(right)] = put.y;
            if line.start == 0 {
                begins.entry(pair).or_default().push((put.x, put.y));
            }
            assert!(line.room.width < 201.1, "{line:?}");
        }
        for at in begins.values().filter(|at| at.len() > 1) {
            assert!((at[0].1 - at[1].1).abs() < 0.01 && at[0].0 < at[1].0, "{at:?}");
        }
        // Where a page ends for one of them it does for the other.
        if page.number < pages.len() && foot.iter().all(|f| *f > 200.0) {
            assert!((foot[0] - foot[1]).abs() < 3.1 * 14.0, "{foot:?} on {}", page.number);
        }
    }
}

/// Two texts beside each other of so many words, the longer at the right or at the left.
fn one_longer(short: usize, long: usize, at_right: bool) -> Block {
    let (short, long) = (vec![prose(short, 1)], vec![prose(long, 5)]);
    let (left, right) = if at_right { (short, long) } else { (long, short) };
    Block::Parallel { left, right }
}

#[test]
fn the_longer_of_two_texts_beside_each_other_has_room_or_is_left_out_whichever_side_it_is_at() {
    let on_one = |shrink: Value| {
        let text = json!({"top": 0, "height": 120, "shrink": shrink});
        design(json!({
            "pages": {"slide": {"boxes": {"text": text}}, "more": {"boxes": {"text": null}}},
            "uses": {"level-1": {"page": "slide", "then": ["more"]}}
        }))
    };
    let slides = |long: usize, shrink: Value| {
        let of_side = |at_right: bool| {
            let mut doc = of(vec![one_longer(3, long, at_right)]);
            doc.sections.push(section("e2", 1, "Second", vec![prose(8, 2)]));
            let (flow, pages) = made(&doc, &on_one(shrink.clone()));
            // What comes after it is there, on a page of its own.
            assert!(in_box(&flow, pages.last().unwrap(), "text").starts_with("Second"));
            let first = pages[0].boxes.iter().find(|of| &*of.name == "text").unwrap().clone();
            (pages.len(), first.holds.pieces()[0].scale(), first.over, first.left, pages)
        };
        let (right, left) = (of_side(true), of_side(false));
        // It is so many pages, and as large, whichever side the longer is at.
        assert_eq!((right.0, right.1, right.2), (left.0, left.1, left.2));
        right
    };
    let (count, scale, over, ..) = slides(60, json!(0.5));
    assert!(count == 2 && scale < 1.0 && scale > 0.5 && !over, "{count} {scale} {over}");
    let (count, scale, over, left, _) = slides(400, json!(0.5));
    assert!(count == 2 && (scale - 0.5).abs() < 0.01 && over && left.lines > 0, "{count} {scale} {left:?}");
    // Where it is to be as large as it is, the page after it says that the rest has no box.
    let (count, scale, .., pages) = slides(400, json!(1));
    assert!(count == 3 && scale == 1.0 && pages[1].boxless.is_some(), "{count} {scale}");
}

#[test]
fn the_longer_of_two_texts_beside_each_other_goes_through_all_columns_and_boxes() {
    let columns = json!({"pages": {"text": {"width": 520, "boxes": {"text": {"columns": 2, "gap": 12}}}}});
    let boxes = json!({"pages": {"text": {"width": 520, "boxes": {
        "text": {"width": 194, "inner": 0}, "next": {"carries": "text", "width": 194, "inner": 206}
    }}}});
    // Nothing after them, a chapter that begins a page, and what goes over all columns.
    let across = json!({"heading-1": {"across": true, "begins": "text"}});
    let begins = json!({"heading-1": {"begins": "page"}});
    for (more, styles, after) in
        [(&columns, json!({}), false), (&columns, begins, true), (&columns, across, true), (&boxes, json!({}), false)]
    {
        let mut said = more.clone();
        said["styles"] = styles;
        for long in [150, 400, 900] {
            let mut doc = of(vec![one_longer(10, long, true)]);
            if after {
                doc.sections.push(section("e2", 1, "The second", vec![prose(40, 2)]));
            }
            let (flow, pages) = made(&doc, &design(said.clone()));
            nothing_stands_over_another(&pages, &["text", "next"]);
            for (n, page) in pages.iter().enumerate() {
                let pieces: Vec<&Piece> = page.text().collect();
                let is_long = |piece: &&&Piece| {
                    piece.filled.things.iter().any(|put| flow.read.items[put.of.item()].pair.is_some())
                };
                let last = |page: &Page| page.text().any(|piece| is_long(&&piece));
                assert!(pieces.iter().any(|piece| !piece.filled.things.is_empty()), "nothing on {}", page.number);
                // Where it goes on on the next page, both columns of this are full of it.
                if pages.get(n + 1).is_some_and(last) {
                    let full = pieces.iter().filter(is_long).filter(|piece| piece.filled.height > 240.0).count();
                    assert_eq!(full, 2, "{long} on {}", page.number);
                }
                assert!(pieces.iter().filter(is_long).all(|piece| piece.space.width < 200.0));
            }
        }
    }
}

#[test]
fn notes_stand_in_a_box_of_their_own() {
    let doc = of((0..14).map(|n| crate::set::feet_tests::noted(40 + n * 5, n, &[(9, 6 + n), (30, 12)])).collect());
    // In the outer margin, where they take nothing from the text.
    let beside = json!({"carries": "notes", "outer": -90, "width": 80});
    let d = design(json!({"pages": {"text": {"boxes": {"notes": beside}}}}));
    let (flow, pages) = made(&doc, &d);
    let mut last = 0;
    for page in &pages {
        let notes = page.boxes.iter().find(|b| &*b.name == "notes").unwrap();
        let text = page.text().next().unwrap();
        assert!(text.filled.things.iter().all(|p| matches!(p.of, Of::Item(_))));
        for put in notes.holds.pieces().iter().flat_map(|p| &p.filled.things) {
            let n = flow.note(put.of).unwrap();
            assert!(n >= last);
            last = n;
        }
        assert!(notes.room.foot() < 320.5, "{:?}", notes.room);
    }
    assert_eq!(last, 27);
    // At the foot of the page under both columns, which give them room.
    let under = json!({"carries": "notes", "foot": 0, "order": 1, "away": 10, "border": "#000000", "borderSides": "top", "inset": 4});
    let columns = json!({"columns": 2, "gap": 12});
    let d = design(json!({"pages": {"text": {"width": 520, "boxes": {"notes": under, "text": columns}}}}));
    let (flow, pages) = made(&doc, &d);
    nothing_stands_over_another(&pages, &["text", "notes"]);
    for page in &pages {
        let notes = page.boxes.iter().find(|b| &*b.name == "notes").unwrap();
        // Every note begins on the page that calls it.
        let called = |p: &Put| match (p.of, &p.what) {
            (Of::Item(item), Stands::Line(line)) => {
                let here = flow.calls(item).iter().filter(|c| line.start <= c.at && c.at < line.next);
                here.map(|c| c.note).collect()
            }
            _ => Vec::new(),
        };
        let called: Vec<usize> = page.text().flat_map(|p| &p.filled.things).flat_map(called).collect();
        let there: Vec<usize> =
            notes.holds.pieces().iter().flat_map(|p| &p.filled.things).filter_map(|p| flow.note(p.of)).collect();
        assert!(called.iter().all(|n| there.contains(n)), "{called:?} {there:?} on {}", page.number);
        assert!((notes.room.foot() - 320.0).abs() < 0.01 && notes.room.width > 390.0);
    }
}

#[test]
fn pages_that_face_no_other_are_all_alike() {
    let mut d = textbook_design();
    d.single = true;
    d.uses.get_mut("level-1").unwrap().begins = Some(crate::read::settings::Begins::Right);
    let (_, pages) = made(&textbook(3), &d);
    for page in &pages {
        assert!(page.design.is_some(), "{} is left empty", page.number);
        assert_eq!(page.text().next().unwrap().corner().0, 20.0);
    }
}

/// What stands beside the lines of a piece, with the line it stands at.
fn asides(piece: &Piece) -> Vec<(String, Aside, f64, f64)> {
    let aside = |p: &Put| match &p.what {
        Stands::Aside { words, what, .. } => Some((words.clone(), *what, p.x, p.y)),
        _ => None,
    };
    piece.filled.things.iter().filter_map(aside).collect()
}

/// The numbers of numberings that are printed beside the lines among what is put in a column, or over them, each with where
/// it stands there.
pub(crate) fn numbers_beside(flow: &Flow, running: &Running, things: &[Put]) -> Vec<(String, f64, f64)> {
    let all = things.iter().flat_map(|put| along::placed(flow, running, put));
    all.filter(|of| of.one.number.printed.is_some()).map(|of| (of.words().to_owned(), of.x, of.y)).collect()
}

#[test]
fn notes_are_called_by_the_line_they_are_to() {
    let mut d = design(json!({"pages": {"text": {"boxes": {"text": {"columns": 2}}, "width": 520}}}));
    call_by_lines(&mut d, 5);
    let doc = of((0..12).map(|n| crate::set::feet_tests::noted(40 + n * 5, n, &[(9, 6), (30, 12)])).collect());
    let (flow, pages) = made(&doc, &d);
    let running = running::of(&flow, &pages, &d);
    assert!(pages.len() > 2);
    let mut notes = 0;
    for (page, running) in pages.iter().zip(&running) {
        // The lines of the page, through both columns, without the name of the element.
        let mut count = 0;
        for piece in page.text() {
            let mut lines: Vec<(usize, f64, usize, usize)> = Vec::new();
            for put in &piece.filled.things {
                if let (Of::Item(item), Stands::Line(line)) = (put.of, &put.what)
                    && !flow.read.items[item].opens
                {
                    count += 1;
                    lines.push((count, put.y, item, line.next));
                }
            }
            let there = numbers_beside(&flow, running, &piece.filled.things);
            for (words, x, y) in &there {
                let line = lines.iter().find(|l| (l.1 - y).abs() < 0.01).unwrap();
                assert_eq!(words, &line.0.to_string());
                assert!(line.0 % 5 == 0 && *x < -2.0, "{x}");
            }
            assert_eq!(there.len(), lines.iter().filter(|l| l.0 % 5 == 0).count());
            for put in &piece.filled.things {
                let (Of::Note { item, nth }, Stands::Line(first @ Line { start: 0, .. })) = (put.of, &put.what) else {
                    continue;
                };
                let called = flow.calls(item)[nth].at;
                let line = lines.iter().find(|l| l.2 == item && l.3 > called).unwrap();
                let (said, first) = running.put_in(&flow, put.of, first, "text").unwrap();
                let words = &said.ready.text[first.start..first.end];
                assert!(words.starts_with(&format!("{}\u{a0}", line.0)), "{words}");
                notes += 1;
            }
        }
    }
    assert_eq!(notes, 24);
    let words = &flow.text(Of::Item(1)).unwrap().ready.text;
    assert!(!words.contains(char::is_numeric), "{words}");
}

#[test]
fn a_note_that_a_paragraph_ends_with_is_there_where_notes_are_called_by_their_lines() {
    let mut d = design(json!({}));
    number_by(&mut d, "l", json!({"numbers": "page-lines", "kinds": {"caption": true}}));
    d.notes.called_by = Some("l".into());
    let said = vec![text("What is said of it, "), crate::set::feet_tests::note(6, 3)];
    let (_, pages) = made(&of(vec![kind("caption", said), prose(10, 1)]), &d);
    let things = pages[0].text().flat_map(|piece| &piece.filled.things);
    let lines = things.filter(|put| matches!((put.of, &put.what), (Of::Note { .. }, Stands::Line(_))));
    assert_eq!(lines.count(), 1);
}

#[test]
fn verse_has_its_numbers_and_the_words_of_the_margin_beside_it() {
    use glaukopis_document::fixtures::{lines, mark};
    let verse = lines(
        "line",
        vec![
            (None, "Sing, goddess, the wrath"),
            (Some(mark().margin("sic").done()), "of Achilles son of Peleus,"),
            (None, "the ruinous"),
        ],
    );
    let mut d = design(json!({}));
    number_by(&mut d, "l", json!({"numbers": "lines", "every": 2, "position": "right"}));
    let (flow, pages) = made(&of(vec![verse]), &d);
    let running = running::of(&flow, &pages, &d);
    let piece = pages[0].text().next().unwrap();
    let there = asides(piece);
    let numbers = numbers_beside(&flow, &running[0], &piece.filled.things);
    let ([(sic, Aside::Margin, x, y)], [(two, at, base)]) = (&there[..], &numbers[..]) else { panic!("{there:?}") };
    assert_eq!((sic.as_str(), two.as_str()), ("sic", "2"));
    // The number at the right of the box and the word at its left, both at the second line.
    assert!(*at > 220.0 && *x < 0.0 && y == base);
}

/// Puts the file of a picture into a folder as the library keeps it.
pub(super) fn keep(folder: &Path, bytes: Vec<u8>, extension: &'static str) -> (String, &'static str) {
    use sha2::Digest;
    let hash: String = sha2::Sha256::digest(&bytes).iter().map(|b| format!("{b:02x}")).collect();
    let stored = glaukopis_base::stored::path_for(&hash, &format!("picture.{extension}"));
    let file = glaukopis_base::stored::absolute(folder, &stored).unwrap();
    std::fs::create_dir_all(file.parent().unwrap()).unwrap();
    std::fs::write(file, bytes).unwrap();
    (hash, extension)
}

/// Drawn pictures, a wide one and a tall one, in a folder as the library keeps its files.
/// The last is round, and nothing is about it.
pub(super) fn gallery() -> (tempfile::TempDir, [(String, &'static str); 4]) {
    let folder = tempfile::tempdir().unwrap();
    let keep = |bytes: Vec<u8>, extension: &'static str| keep(folder.path(), bytes, extension);
    let sky = |width: u32, height: u32, warm: f32| {
        let mut image = image::RgbImage::new(width, height);
        for (x, y, pixel) in image.enumerate_pixels_mut() {
            let (x, y) = (x as f32 / width as f32, y as f32 / height as f32);
            let wave = ((x * 9.0 + (y * 5.0).sin() * 2.0).sin() * 0.5 + 0.5) * (1.0 - y);
            let of =
                |from: f32, to: f32, light: f32| ((from + (to - from) * y) * 200.0 + wave * light).min(255.0) as u8;
            *pixel = image::Rgb([of(0.1, 0.9 * warm, 40.0), of(0.2, 0.7, 110.0), of(0.45, 0.6, 60.0)]);
        }
        let mut bytes = std::io::Cursor::new(Vec::new());
        image.write_to(&mut bytes, image::ImageFormat::Png).unwrap();
        bytes.into_inner()
    };
    let sun = r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#f3ead8"/><circle cx="150" cy="150" r="110" fill="#c2543a"/></svg>"##;
    let moon = r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><circle cx="150" cy="150" r="148" fill="#39506b"/><circle cx="105" cy="110" r="26" fill="#2f435a"/><circle cx="190" cy="180" r="38" fill="#2f435a"/></svg>"##;
    let all = [
        keep(sky(1200, 800, 0.4), "png"),
        keep(sky(600, 900, 1.0), "png"),
        keep(sun.into(), "svg"),
        keep(moon.into(), "svg"),
    ];
    (folder, all)
}

/// A shape from corner to corner, as a design says it.
pub(super) fn corners(points: &Value) -> Value {
    let node = |point: &Value| json!({"x": point[0], "y": point[1]});
    json!({"runs": [{"points": points.as_array().unwrap().iter().map(node).collect::<Vec<_>>()}]})
}

/// Words of another, in a paragraph.
pub(super) fn quoted(words: &str) -> Block {
    kind("quote", vec![text(words)])
}

/// A picture, with a caption where that says anything.
pub(super) fn figure((file, extension): &(String, &str), caption: &str) -> Block {
    let figure = Block::Figure {
        id: String::new(),
        file: file.clone(),
        extension: (*extension).into(),
        name: "a picture".into(),
        alt: "what it shows".into(),
        width: 100,
        align: None,
        wrap: None,
    };
    captioned(figure, if caption.is_empty() { vec![] } else { vec![text(caption)] })
}

/// The same with something else said of the picture itself.
pub(super) fn figure_with(of: &(String, &str), caption: &str, say: impl FnOnce(&mut Block)) -> Block {
    let mut figure = figure(of, caption);
    match &mut figure {
        Block::Row { items } => say(&mut items[0]),
        block => say(block),
    }
    figure
}

/// Whole documents with boxes, by the designs in `tried/`: `GLAUKOPIS_PAGES=<folder>` says where they are put.
pub(super) mod tried {
    use super::*;

    pub fn read(name: &str) -> Design {
        let file = Path::new(env!("CARGO_MANIFEST_DIR")).join("src/tried").join(name);
        let said: Value = serde_json::from_str(&std::fs::read_to_string(file).unwrap()).unwrap();
        with(said)
    }

    /// A document with what the heads and the feet of these designs say, as they are in *Boxes*.
    pub fn with_heads(doc: &Document) -> Document {
        let all = [
            ("page-number", "{page}"),
            ("title", "{title}"),
            ("chapter", "{name-1}"),
            ("numbered-chapter", "{number-1}   {name-1}"),
            ("plato", "ΠΛΑΤΩΝΟΣ"),
        ];
        with_boxed(doc, &all)
    }

    /// A design of a textbook, each of whose chapters has pages of its own, with an element of it in some boxes of
    /// them: by the names of the page and of the box, and what the id of the element ends with.
    fn by_chapter(mut design: Design, chapters: usize, boxes: [(&str, &str, usize); 2]) -> Design {
        for c in 0..chapters {
            for (page, name, element) in boxes {
                let own = json!({"based": page, "boxes": {name: {"carries": {"element": format!("c{c}-{element}")}}}});
                design.pages.insert(format!("{page}-{c}"), serde_json::from_value(own).unwrap());
            }
            let used = json!({"page": format!("opening-{c}"), "then": [format!("text-{c}")], "begins": "page"});
            design.uses.insert(format!("#c{c}-0"), serde_json::from_value(used).unwrap());
        }
        design
    }

    fn show(doc: &Document, design: &Design, name: &str, pictures: Option<&Path>) -> (Flow, Vec<Page>) {
        let doc = &with_heads(doc);
        show_read(doc, design, name, read_with_pictures(doc, design, STYLE, pictures.map(Path::to_owned)))
    }

    /// The same of a document that was read otherwise than as it stands.
    pub fn show_read(doc: &Document, design: &Design, name: &str, read: Read) -> (Flow, Vec<Page>) {
        let (flow, pages) = made_of(read, design);
        if as_before_tests::keeps().is_some() {
            as_before_tests::keep(doc, &flow, &pages, design, name);
            return (flow, pages);
        }
        look_at(&flow, &pages, design, name);
        let running = running::of(&flow, &pages, design);
        let book = Book { flow, design: design.clone(), pages, running };
        maps_are_right(doc, &book);
        looks_are_told(&book);
        look_at_maps(&book, name);
        (book.flow, book.pages)
    }

    /// Texts of some books, or words that are none where those are missing.
    fn written(name: &str, language: &str, count: usize) -> Vec<Block> {
        match book(name, language) {
            Some(doc) => doc.sections.into_iter().flat_map(|s| s.blocks).take(count).collect(),
            None => chapter(3).into_iter().cycle().take(count).collect(),
        }
    }

    /// Notes to words of a text, by a rule: so they are no real readings.
    fn with_notes(blocks: Vec<Block>) -> Vec<Block> {
        let mut words = 0;
        let mut noted = |inline: Inline| {
            let Inline::Text { text: all, marks } = inline else { return vec![inline] };
            let mut out = Vec::new();
            let mut from = 0;
            for (at, _) in all.match_indices(' ') {
                words += 1;
                let word = all[from..at].rsplit(' ').next().unwrap_or_default();
                if words % 43 == 0 && word.chars().count() > 4 {
                    out.push(Inline::Text { text: all[from..at].into(), marks: marks.clone() });
                    let said = format!("{} omitted, or written twice", word.trim_end_matches([',', '.', '·', ';']));
                    out.push(Inline::Footnote { content: vec![text(&said)], place: None });
                    from = at;
                }
            }
            out.push(Inline::Text { text: all[from..].into(), marks });
            out
        };
        let mut one = |block: Block| match block {
            Block::Paragraph { content, .. } => para(content.into_iter().flat_map(&mut noted).collect()),
            block => block,
        };
        blocks.into_iter().map(&mut one).collect()
    }

    /// Page 2: two texts on pages that face each other, each an element of its own in a box of its own, tied by their
    /// numbers in the text and at a word by hand, with notes that name the lines.
    #[test]
    fn two_texts_on_facing_pages() {
        // The same numbers at every third paragraph of both, where the texts have none of their own, as
        // where the books are missing.
        let numbered = |blocks: Vec<Block>| {
            let has = |block: &Block| matches!(block, Block::Paragraph { content, .. } if content.iter().any(|i| matches!(i, Inline::Place { .. })));
            if blocks.iter().any(has) {
                return blocks;
            }
            let mut out = Vec::new();
            for (n, block) in blocks.into_iter().enumerate() {
                match block {
                    Block::Paragraph { mut content, .. } if n % 3 == 0 => {
                        let label = format!("{}{}", 17 + n / 12, ["a", "b", "c", "d"][n / 3 % 4]);
                        content.insert(0, placed("v", &label));
                        out.push(para(content));
                    }
                    block => out.push(block),
                }
            }
            out
        };
        let mut doc = of(numbered(with_notes(written("greek.txt", "grc", 60))));
        doc.title = vec![text("Apology")];
        doc.sections[0].element = Some("g".into());
        doc.sections[0].heading = Some(vec![text("ΑΠΟΛΟΓΙΑ ΣΩΚΡΑΤΟΥΣ")]);
        doc.sections.push(crate::read::reading_tests::section("t", 1, "", numbered(written("english.txt", "en", 60))));
        let doc = with_heads(&doc);
        let design = read("two-texts.json");
        let half = |id: &str, of: &str, with: &str, from: Option<u32>| {
            let mut one = json!({"id": id, "element": of, "on": "tie", "said": {"tie": if from.is_some() { "w" } else { "n" }, "with": with}});
            match from {
                Some(block) => {
                    one["from"] = json!({"steps": [{"block": block}], "at": 0});
                    one["to"] = json!({"steps": [{"block": block}], "at": 4});
                }
                None => one["said"]["ways"] = json!(["numbers"]),
            }
            one
        };
        // A word tied by hand where the numbers agree: in the books the thirty-first paragraph of the Greek and the
        // twenty-second of the English; where they are not here, those of one number, which answer each other one by one.
        // Ties that do not agree cannot all hold, and one is let be.
        let english = if crate::read::reading_tests::book("greek.txt", "grc").is_some() { 21 } else { 30 };
        let nearer = crate::read::adjusting_tests::adjusted(json!([
            half("n1", "g", "t", None),
            half("n2", "t", "g", None),
            half("w1", "g", "t", Some(30)),
            half("w2", "t", "g", Some(english)),
        ]));
        let read = crate::read::reading_tests::read_whole(&doc, &design, &nearer, STYLE, None);
        assert_eq!(read.halves.len(), 4);
        let (flow, pages) = show_read(&doc, &design, "two-texts", read);
        assert!(pages.len() > 10);
        // Every place that is tied, by hand or where both have the same number, stands on the two pages that face
        // each other in both, but on the first, which faces none.
        let opening =
            |(item, at): (usize, usize)| pages.iter().find(|page| page.has(item, at)).map(|page| page.number / 2);
        assert!(flow.ties.hard.len() > 10);
        for tie in &flow.ties.hard {
            let (a, b) = (opening(tie.a), opening(tie.b));
            assert!(a == b || a == Some(0) || b == Some(0), "{tie:?}: {a:?} {b:?}");
        }
    }

    /// Page 5: a spread of a magazine, one text through columns of three widths.
    #[test]
    fn a_spread_of_a_magazine() {
        let (folder, all) = gallery();
        let mut blocks = vec![figure(&all[0], ""), figure(&all[1], "")];
        blocks.extend(written("story.txt", "en", 16));
        let mut doc = of(blocks);
        doc.sections[0].heading = Some(vec![text("The Arctic Night")]);
        doc.sections.push(Section {
            as_: Some("standfirst".into()),
            ..section(
                "s",
                2,
                "",
                vec![para(vec![text(
                    "Frozen into the ice in September 1893, Fridtjof Nansen writes of the sky over the Fram.",
                )])],
            )
        });
        let other = "This box carries a text of its own. The story passes it by: its two last columns end over it, and the first goes on to the foot of the page.";
        doc.sections.push(part("b", 2, "Box", "Another text in a box of its own", vec![para(vec![text(other)])]));
        let (_, pages) = show(&doc, &read("magazine.json"), "magazine", Some(folder.path()));
        assert!(pages.len() > 2);
        nothing_stands_over_another(&pages, &["text", "text-2", "box", "standfirst"]);
    }

    /// Page 6: a book of pictures, which go to the edges.
    #[test]
    fn a_book_of_pictures() {
        let (folder, all) = gallery();
        let names = ["The Owl Wakes", "Over the Hills", "The Other Owl", "Home"];
        let one =
            |n: usize| section(&format!("e{n}"), 1, names[n], vec![figure(&all[n % 2], ""), prose(24 + n * 9, n + 2)]);
        let mut doc = Document { sections: (0..4).map(one).collect(), ..Default::default() };
        doc.title = vec![text("The Owl Who Was Awake")];
        let (_, pages) = show(&doc, &read("picture-book.json"), "picture-book", Some(folder.path()));
        assert_eq!(pages.iter().filter(|p| !p.holds_nothing()).count(), 8);
    }

    /// A textbook, whose chapters have their terms beside them.
    #[test]
    fn a_textbook_with_boxes() {
        let mut doc = textbook(3);
        doc.sections.iter_mut().filter(|s| s.as_.as_deref() == Some("Did you know")).for_each(|s| {
            s.heading = Some(vec![text("Did you know?")]);
            s.blocks.push(prose(30, 2));
        });
        let design = by_chapter(read("textbook.json"), 3, [("opening", "terms", 4), ("text", "aside", 2)]);
        let (_, pages) = show(&doc, &design, "textbook", None);
        nothing_stands_over_another(&pages, &["text", "terms", "aside"]);
    }

    /// Page 3: a textbook with notes and pictures in a wide margin, and others in its text.
    #[test]
    fn a_textbook_with_a_wide_margin() {
        let (folder, all) = gallery();
        let shown = |which: usize, of: u8, around: bool, caption: &str| {
            figure_with(&all[which], caption, |figure| {
                let Block::Figure { width, align, wrap, .. } = figure else { panic!() };
                (*width, *align, *wrap) = (of, around.then_some(Stand::Right), around.then_some(true));
            })
        };
        let names = ["The Tides", "Waves", "Currents"];
        let mut doc = Document { language: Some("en".into()), title: vec![text("The Sea")], ..Default::default() };
        for (c, name) in names.into_iter().enumerate() {
            let id = |n: usize| format!("c{c}-{n}");
            let noted = |words: usize, n: usize| crate::set::feet_tests::noted(words, c + n, &[(14, 9 + n), (40, 14)]);
            let mut blocks = vec![prose(70, c), noted(90, 2), prose(60, c + 1)];
            blocks.push(shown(
                0,
                100,
                false,
                "The height of the water through two days: four high waters, each later.",
            ));
            blocks.extend([prose(80, c + 4), noted(70, 5)]);
            doc.sections.push(section(&id(0), 1, name, blocks));
            doc.sections.push(part(&id(1), 2, "Key terms", "Key terms", vec![prose(14, c), prose(9, c + 1)]));
            let blocks =
                vec![prose(60, c + 7), shown(3, 42, true, "The moon."), prose(110, c + 2), noted(90, 3), prose(40, 1)];
            doc.sections.push(section(&id(2), 2, "Why there are two high waters", blocks));
            let aside = vec![shown(1, 100, false, "The same place, at low water."), prose(12, c)];
            doc.sections.push(part(&id(3), 2, "Margin", "", aside));
            let blocks = [vec![noted(80, 8)], chapter(c + 2)[..6].to_vec()].concat();
            doc.sections.push(section(&id(4), 2, "Reading a tide table", blocks));
            let row = vec![
                shown(0, 100, false, "At dawn."),
                shown(1, 100, false, "At noon."),
                shown(2, 100, false, "At dusk."),
            ];
            let blocks = vec![prose(50, c), Block::Row { items: row }, noted(80, 1), prose(60, 3)];
            doc.sections.push(section(&id(5), 2, "Spring and neap", blocks));
        }
        let design = by_chapter(read("margin.json"), 3, [("opening", "terms", 1), ("text", "margin", 3)]);
        let (_, pages) = show(&doc, &design, "margin", Some(folder.path()));
        assert!(pages.len() > 8);
    }

    /// Page 7: a poster.
    #[test]
    fn a_poster() {
        let (folder, all) = gallery();
        // The picture and the elements are put into their boxes by their ids.
        let mut picture = figure(&all[1], "");
        if let Block::Figure { id, .. } = &mut picture {
            *id = "waves".into();
        }
        let mut doc = of(vec![picture]);
        doc.sections[0].heading = Some(vec![text("WAVES")]);
        for (id, words) in [
            ("a", "Harbour Choir"),
            ("b", "Sunday 21 June"),
            ("c", "An evening of songs from the sea"),
            ("d", "Free for all who sing"),
        ] {
            doc.sections.push(section(id, 2, "", vec![para(vec![text(words)])]));
        }
        let (_, pages) = show(&doc, &read("poster.json"), "poster", Some(folder.path()));
        assert_eq!(pages.len(), 1);
    }
}

/// An element with pages of its own, then one that has none, and the first kind again, whose pages are `own`.
fn in_and_out(own: &str, design: &Design) -> (Flow, Vec<Page>) {
    let both = |said: &str| Block::Parallel {
        left: vec![prose(30, 1)],
        right: vec![para(vec![text(&format!("Beside, {said}."))])],
    };
    let names = ["One", "Two", "Three", "Four", "Five"];
    let sections = names.iter().enumerate().map(|(n, name)| {
        let mut of = section(name, 1, name, vec![prose(25, n), both(name), prose(9, n)]);
        if n == 1 {
            of.blocks.extend([prose(150, 4), both("Two, once more")]);
        }
        of
    });
    let mut doc = Document { language: Some("en".into()), sections: sections.collect(), ..Default::default() };
    doc.sections.insert(2, part("terms", 2, "Key terms", "Key terms", vec![prose(9, 1)]));
    let mut design = design.clone();
    for id in ["Two", "Four"] {
        design
            .uses
            .insert(format!("#{id}"), serde_json::from_value(json!({"page": own, "then": ["text", "late"]})).unwrap());
    }
    made(&doc, &design)
}

#[test]
fn what_stands_after_an_element_with_pages_of_its_own_begins_one_of_others() {
    let design = design(json!({"pages": {
        "own": {"top": 60}, "late": {"boxes": {"terms": {"carries": {"element": "terms"}, "outer": -90, "width": 80}}}
    }}));
    let (flow, pages) = in_and_out("own", &design);
    nothing_is_lost(&flow, &pages);
    // No page has some of two elements that stand on different pages, though no name begins one.
    let on: Vec<Option<usize>> = pages.iter().map(|page| page.on).collect();
    for page in &pages {
        let items = page.text().flat_map(|p| &p.filled.things).map(|put| flow.read.items[put.of.item()].element);
        assert!(items.into_iter().all(|element| flow.read.elements[element].on == page.on), "{}", page.number);
    }
    let mut each = on.clone();
    each.dedup();
    assert_eq!(each, [None, Some(1), None, Some(4), None], "{on:?}");
    // The terms have a box on the third page of what they stand in, which is there though the text ends before it.
    let with = |page: &&Page| !in_box(&flow, page, "terms").is_empty();
    assert_eq!(pages.iter().filter(with).map(|page| page.on).collect::<Vec<_>>(), [Some(1)]);
}

/// The levels of a book on its pages: a book read, with what each element is, its number, whether its name is
/// printed and whether it begins a page. A part begins on a page at the right, as its level says, and nothing else
/// does by what stands before it. The same tree in another language, and with its levels called otherwise, is the same.
#[test]
fn the_examples_of_the_levels_are_the_same_on_the_pages_whatever_they_are_called() {
    use crate::read::reading_tests::{THE_SEA, the_sea};
    use crate::tell::everything::{AskedOf, OfLevel, everything};
    let said = |part: &str, chapter: &str| {
        let more = json!({
            "parts": {
                "part": {"called": part, "numbered": "always"},
                "chapter": {"called": chapter, "numbered": "named"},
                "section": {"numbered": "always", "again": "chapter"},
                "preface": {"numbered": "never"},
                "appendix": {"numbered": "always"}
            },
            "styles": {
                "heading-part": {"sign": "Part I"},
                "heading-chapter": {"sign": "1"},
                "heading-section": {"sign": "1.1"},
                "heading-appendix": {"sign": "A"},
                "text-after-heading-chapter": {"size": 13}
            },
            "uses": {"part": {"begins": "right"}}
        });
        let mut design = with(the_sea());
        crate::read::reading_tests::over(&mut design, more);
        design
    };
    let pages_of = |language: &str, design: &Design| {
        let mut doc = tree(THE_SEA, |n| vec![prose(12, n)]);
        doc.language = Some(language.into());
        let read = read_in(&doc, design, STYLE);
        let book = Book::new(read, design.clone());
        let first: Vec<usize> = book
            .pages
            .iter()
            .filter_map(|page| page.text().flat_map(|piece| &piece.filled.things).next().map(|put| put.of.item()))
            .collect();
        let elements = book.flow.read.elements.iter().filter(|e| !e.notes);
        let told = |e: &crate::read::reading::Element| {
            let is = e.is.as_ref().map_or("-", |is| &*is.id);
            let number = e.number.as_deref().unwrap_or("-");
            let begins = if first.contains(&e.items.start) { " begins" } else { "" };
            format!(
                "{} {is} {number}{}{begins}",
                if e.name.is_empty() { "-" } else { &e.name },
                ["", " unprinted"][usize::from(!e.printed)]
            )
        };
        (elements.map(told).collect::<Vec<_>>(), book)
    };
    let (usual, book) = pages_of("en", &said("Part", "Chapter"));
    assert_eq!(
        usual,
        [
            "Before all preface - begins",
            "Who helped section -",
            "Introduction chapter 1",
            "Why section 1.1",
            "Northern waters part I begins",
            "The tides chapter 2",
            "High water section 2.1",
            "- chapter -",
            "Southern waters part II begins",
            "The shores chapter 3",
            "In the end chapter 4",
            "Winds by name appendix A",
            "In the north section A.1",
        ]
    );
    // A part begins on a page at the right.
    let page_of = |name: &str| {
        let e = book.flow.read.elements.iter().position(|e| e.name == name).unwrap();
        let item = book.flow.read.elements[e].items.start;
        book.pages.iter().find(|page| page.text().flat_map(|p| &p.filled.things).any(|put| put.of.item() == item))
    };
    assert!(["Northern waters", "Southern waters"].iter().all(|name| page_of(name).unwrap().number % 2 == 1));
    // In another language, and with the levels called otherwise, nothing is otherwise.
    assert_eq!(pages_of("nb", &said("Part", "Chapter")).0, usual);
    assert_eq!(pages_of("en", &said("Del", "Kapittel")).0, usual);
    // The first paragraph after the name of a preface is as that after a chapter, which it is like, and has a style of its
    // own for what is said of it alone, though nothing is said of that.
    let asked = AskedOf::Level { level: "preface".into(), look: OfLevel::After };
    let told = everything(&book, &asked).unwrap();
    assert_eq!((told.look().size, told.path.as_deref()), (13.0, Some("styles/text-after-heading-preface")));
    let asked = AskedOf::Level { level: "chapter".into(), look: OfLevel::Number };
    assert_eq!(everything(&book, &asked).unwrap().path.as_deref(), Some("styles/heading-chapter-sign"));
}
