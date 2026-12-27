//! Boxes whose text is made smaller until it has room in them.

use serde_json::{Value, json};
use typst::layout::{Frame, FrameItem, Point, Transform};

use super::book::Book;
use super::feet_tests::noted;
use super::flow::{Of, Put, Stands};
use super::flow_tests::prose;
use super::paging::{Page, PageBox};
use super::source::Kind;
use crate::laid_tests::{doc, element, nothing_reaches, stands_in, the, told};
use crate::page_tests::{design, figure, gallery, in_box, nothing_is_lost, pieces, shown_in};
use crate::read::reading_tests::{read_in, section, shows, with_boxed};
use crate::tell::map::{MapThing, map};
use crate::tell::map_tests::maps_are_right;
use crate::tell::told::stamp_of;
use glaukopis_document::fixtures::{para, text};
use glaukopis_document::{Block, Document, Section};

const STYLE: &str = crate::page_tests::STYLE;

/// What a box says, with more to it.
fn and(mut of: Value, more: &Value) -> Value {
    of.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    of
}

/// A document whose first page has these boxes and no others.
fn book(doc: &Document, boxes: Value) -> Book {
    let boxes = and(json!({"text": null}), &boxes);
    let d = design(json!({
        "pages": {"laid": {"boxes": boxes}}, "uses": {"all": {"page": "laid", "then": ["text"]}}
    }));
    let book = Book::new(read_in(doc, &d, STYLE), d);
    nothing_is_lost(&book.flow, &book.pages);
    maps_are_right(doc, &book);
    the_map_is_as_it_is_drawn(&book);
    book
}

/// How large the text in a box is of what it is said to be: all of it alike.
fn scale(of: &PageBox) -> f64 {
    let mut all = of.holds.pieces().iter().map(|piece| piece.scale());
    let first = all.next().unwrap();
    assert!(all.all(|scale| scale == first));
    first
}

/// Where every letter begins that is drawn, with the line it stands on.
fn letters(frame: &Frame, by: Transform, out: &mut Vec<(f64, f64)>) {
    for (at, item) in frame.items() {
        let by = by.pre_concat(Transform::translate(at.x, at.y));
        match item {
            FrameItem::Group(group) => letters(&group.frame, by.pre_concat(group.transform), out),
            FrameItem::Text(text) => {
                let mut x = typst::layout::Abs::zero();
                for glyph in &text.glyphs {
                    let there = Point::new(x, typst::layout::Abs::zero()).transform(by);
                    out.push((there.x.to_pt(), there.y.to_pt()));
                    x += glyph.x_advance.at(text.size);
                }
            }
            _ => {}
        }
    }
}

/// Holds of every word that a map tells of that a letter is drawn where it begins, on its line or raised a little
/// over that, and of every line that its first stands where the letters do.
pub(super) fn the_map_is_as_it_is_drawn(book: &Book) {
    for (n, page) in book.pages.iter().enumerate() {
        let mut drawn = Vec::new();
        let frame = crate::tell::drawing::draw(&book.flow, page, &book.running[n]);
        letters(&frame, Transform::identity(), &mut drawn);
        for of in map(book, n).boxes.iter().filter(|of| of.turn == 0.0) {
            let upright = of.things.iter().filter(|thing| thing.turn == 0.0);
            for line in upright.flat_map(|thing| thing.lines.iter().flatten()) {
                let within = |y: f64| y > line.y - 0.1 && y < line.y + line.height + 0.1;
                let on_it = |(x, y): &&(f64, f64)| (y - line.base).abs() < 0.1 && *x > line.x - 0.1;
                assert!(drawn.iter().any(|at| on_it(&at)), "nothing is drawn on {line:?} in {}", of.name);
                for word in line.words.iter().filter(|word| word.3 > word.2) {
                    let is = |(x, y): &(f64, f64)| (x - word.0).abs() < 0.1 && within(*y);
                    assert!(drawn.iter().any(is), "{word:?} of {line:?} in {} is not drawn there", of.name);
                }
            }
        }
    }
}

#[test]
fn a_text_is_as_large_as_it_can_be_and_have_room() {
    let shapes = [
        json!({"top": 10, "height": 120}),
        // As high as what is in it, and no higher than is said.
        json!({"foot": 0, "most": 0.4}),
        json!({"top": 0, "height": 160, "columns": 2, "gap": 10}),
        json!({"top": 10, "height": 120, "turn": 12, "inset": 6, "ground": "#eeeeee", "stands": "middle"}),
    ];
    for shape in shapes {
        let of = |words: usize, shrink: f64| {
            let mut a = told("a", 1, words);
            // Two notes, which stand in the box and are made smaller with the rest.
            a.blocks.push(noted(12, 3, &[(3, 5), (9, 8)]));
            let said = and(shape.clone(), &json!({"inner": 0, "width": 180, "shrink": shrink}));
            book(&doc(vec![a, told("b", 1, 20)]), json!({"one": element("a", said)}))
        };
        let mut sizes = Vec::new();
        for words in [4, 150, 260, 400] {
            let made = of(words, 0.3);
            let there = the(&made.pages[0], "one");
            let size = scale(there);
            sizes.push(size);
            assert!(!there.over && size > 0.3 && size <= 1.0, "{shape} {words}: {size}");
            let within = |y: f64| y > there.room.y - 0.01 && y < there.room.foot() + 0.01;
            assert!(there.holds.pieces().iter().all(|piece| within(piece.foot()) && within(piece.corner().1)));
            let notes = there.holds.pieces().iter().flat_map(|piece| &piece.filled.things);
            assert!(notes.filter(|put| matches!(put.of, Of::Note { .. })).count() >= 2);
            if size == 1.0 {
                // What has room is as it is where nobody says anything.
                assert_eq!(made.pages, of(words, 1.0).pages);
                continue;
            }
            // A little larger it has none.
            let more = of(words, (size + 0.006).min(1.0));
            assert!(size > 0.993 || the(&more.pages[0], "one").over, "{shape} {words}: {size} is not the largest");
        }
        assert!(sizes[0] == 1.0 && sizes[3] < 0.9 && sizes.windows(2).all(|two| two[0] >= two[1]), "{sizes:?}");
        // No smaller than is said: what has no room even so stands past the end, and that is told.
        let made = of(400, 0.97);
        let there = the(&made.pages[0], "one");
        assert!(there.over && scale(there) == 0.97, "{shape}");
    }
}

#[test]
fn a_text_that_is_made_smaller_goes_round_what_is_in_its_way() {
    let boxes = |shrink: f64| {
        json!({
            "one": element("a", json!({"top": 0, "height": 170, "inner": 0, "width": 220, "shrink": shrink})),
            "in": {"carries": "nothing", "top": 50, "inner": 60, "width": 70, "height": 70, "order": 1, "away": 8, "shape": "round"},
        })
    };
    let all = || doc(vec![told("a", 1, 190), told("b", 1, 20)]);
    let made = book(&all(), boxes(0.3));
    let there = the(&made.pages[0], "one");
    assert!(!there.over && scale(there) < 0.95, "{}", scale(there));
    // As far from it on the page as it is said to be, however small the text is.
    let about = the(&made.pages[0], "in").room;
    let (x, y, far) = (about.x + 35.0, about.y + 35.0, 35.0 + 8.0);
    let mut near = f64::INFINITY;
    for (_, piece) in pieces(&made.pages[0]) {
        for put in &piece.filled.things {
            let Stands::Line(line) = &put.what else { continue };
            let (from, base) = piece.at(put);
            let middle = base - 3.0 * piece.scale();
            let nearest = x.clamp(from, from + line.room.width * piece.scale());
            near = near.min((nearest - x).hypot(middle - y));
        }
    }
    assert!(near > far - 3.0 && near < far + 3.0, "{near} of {far}");
    assert!(the(&book(&all(), boxes(1.0)).pages[0], "one").over);
}

#[test]
fn what_goes_on_elsewhere_is_as_large_as_it_is() {
    let at = |inner: i32, more: Value| {
        element("a", and(json!({"inner": inner, "width": 100, "top": 0, "height": 100, "shrink": 0.5}), &more))
    };
    let all = doc(vec![told("a", 1, 210), told("b", 1, 20)]);
    let made = book(&all, json!({"one": at(0, json!({})), "two": at(110, json!({}))}));
    let page = &made.pages[0];
    // It goes on in the second, and there it ends.
    assert_eq!(scale(the(page, "one")), 1.0);
    assert!(scale(the(page, "two")) < 1.0 && !the(page, "two").over);
    // The same on a later page.
    let d = design(json!({
        "pages": {
            "first": {"boxes": {"text": null, "one": at(0, json!({}))}},
            "second": {"boxes": {"text": null, "two": at(0, json!({}))}}
        },
        "uses": {"all": {"page": "first", "then": ["second", "text"]}}
    }));
    let made = Book::new(read_in(&all, &d, STYLE), d);
    assert_eq!(scale(the(&made.pages[0], "one")), 1.0);
    assert!(scale(the(&made.pages[1], "two")) < 1.0);
}

#[test]
fn a_word_that_is_wider_than_its_box_is_made_smaller_though_there_is_room_under_it() {
    let word = "Donaudampfschifffahrt";
    let said = |shrink: f64, more: Value| {
        let of = json!({
            "top": 0, "height": 250, "inner": 0, "width": 200, "shrink": shrink,
            "style": {"size": 40, "lineSpacing": 44, "hyphenate": false}
        });
        element("a", and(of, &more))
    };
    let all = doc(vec![section("a", 1, "", vec![para(vec![text(word)])]), told("b", 1, 20)]);
    let made = book(&all, json!({"one": said(0.2, json!({}))}));
    let there = the(&made.pages[0], "one");
    assert!(!there.over && scale(there) < 0.7, "{}", scale(there));
    let words = map(&made, 0).boxes[0].things[0].lines.as_ref().unwrap()[0].words.clone();
    // Its letters go from the one side to the other.
    assert!(words.len() == 1 && words[0].1 < 200.1 && words[0].1 > 198.0, "{words:?}");
    // Where nobody says how high its box is, too.
    let made = book(&all, json!({"one": said(0.2, json!({"height": null}))}));
    let low = the(&made.pages[0], "one");
    assert!((scale(low) - scale(there)).abs() < 0.003 && low.room.height < 44.0, "{:?}", low.room);
    let made = book(&all, json!({"one": said(0.9, json!({}))}));
    assert!(the(&made.pages[0], "one").over, "it is told that it has no room");
}

#[test]
fn what_is_the_same_on_every_page_is_made_smaller_too() {
    let words = |said: &str, shrink: f64| {
        let of = json!({
            "top": 0, "height": 60, "width": 220, "inner": 0, "shrink": shrink,
            "style": {"size": 40, "lineSpacing": 44, "hyphenate": false}
        });
        let doc = with_boxed(&doc(vec![told("b", 1, 20)]), &[("title", said)]);
        let d = design(json!({"pages": {"text": {"boxes": {"title": shows("title", of)}}}}));
        Book::new(read_in(&doc, &d, STYLE), d)
    };
    let set = |book: &Book| {
        let set = shown_in(&book.flow, &book.pages[0], &book.running[0], "title").unwrap();
        let [piece] = set.of.holds.pieces() else { panic!() };
        let width = |put: &Put| match &put.what {
            Stands::Line(line) => set.flow.text(put.of).unwrap().set(line).width,
            _ => 0.0,
        };
        let widest = piece.filled.things.iter().map(width).fold(0.0, f64::max);
        (piece.scale(), piece.filled.things.len(), widest * piece.scale())
    };
    assert_eq!(set(&words("A title", 0.2)).0, 1.0);
    let (scale, lines, wide) = set(&words("A title that is now as long as this, and takes more lines", 0.2));
    // All the lines stand in the sixty points that there are.
    assert!(scale < 0.8 && lines > 1 && lines as f64 * 44.0 * scale < 62.0, "{scale} {lines}");
    assert!(wide < 220.1);
    let (scale, lines, wide) = set(&words("Donaudampfschifffahrt", 0.2));
    assert!(scale < 0.8 && lines == 1 && wide > 217.0 && wide < 220.1, "{scale} {wide}");
    assert_eq!(set(&words("Donaudampfschifffahrt", 0.9)).0, 0.9);
    // It is seen, and so it is in the stamp.
    let stamp = |shrink: f64| stamp_of(&words("Donaudampfschifffahrt", shrink), 0);
    assert_ne!(stamp(1.0), stamp(0.2));
}

#[test]
fn the_name_of_an_element_and_what_stands_by_its_line_are_made_smaller_too() {
    let name = "A name that is a good deal longer than the one who made these pages had thought of";
    let long = |name: &str| doc(vec![section("a", 1, name, vec![prose(60, 1)]), told("b", 1, 20)]);
    let d = |shrink: f64| {
        design(json!({
            "pages": {"opening": {"top": 90, "boxes": {"name": {
                "carries": "name", "top": -70, "height": 40, "shrink": shrink, "style": {"size": 24, "lineSpacing": 28}
            }}}},
            "uses": {"level-1": {"page": "opening", "then": ["text"]}}
        }))
    };
    let first = |name: &str, shrink: f64| {
        let book = Book::new(read_in(&long(name), &d(shrink), STYLE), d(shrink));
        maps_are_right(&long(name), &book);
        the_map_is_as_it_is_drawn(&book);
        let there = the(&book.pages[0], "name");
        (scale(there), there.over)
    };
    assert_eq!(first("A name", 0.3), (1.0, false));
    assert_eq!(first(name, 1.0), (1.0, true));
    let (small, over) = first(name, 0.3);
    assert!(small < 0.8 && small > 0.3 && !over, "{small}");

    // One that stands beside its line is as high as what is in it, and is made smaller where it is said how high it may be.
    let beside = |shrink: f64| {
        let d = design(json!({"pages": {"text": {"boxes": {"aside": {
            "carries": {"element": "p"}, "by": "line", "outer": -80, "width": 70, "most": 0.2, "shrink": shrink,
            "style": {"size": 8, "lineSpacing": 10}
        }}}}}));
        let aside = section("p", 2, "", vec![prose(60, 3)]);
        let all = doc(vec![section("a", 1, "Of it", vec![prose(60, 1)]), aside]);
        let book = Book::new(read_in(&all, &d, STYLE), d);
        maps_are_right(&all, &book);
        the_map_is_as_it_is_drawn(&book);
        // There is one for each thing that stands so, beside that which the design says.
        let mut boxes = book.pages[0].boxes.iter().filter(|of| &*of.name == "aside");
        let there = boxes.find(|of| !of.holds.pieces().is_empty()).unwrap();
        (scale(there), there.room.height, there.over)
    };
    let (small, high, over) = beside(0.3);
    assert!(small < 0.9 && !over && high < 60.1 && high > 45.0, "{small} {high}");
    // Where it may not be made smaller, it is no higher than it may be, and what has no room is left out.
    let (size, high, over) = beside(1.0);
    assert!(size == 1.0 && high < 60.1 && over, "{size} {high}");
}

#[test]
fn a_map_tells_how_small_a_text_was_made() {
    let one = |words: usize| {
        let said = json!({"inner": 0, "width": 180, "top": 0, "height": 110, "shrink": 0.3});
        book(&doc(vec![told("a", 1, words), told("b", 1, 20)]), json!({"one": element("a", said)}))
    };
    let text = |book: &Book| -> MapThing {
        let things = map(book, 0).boxes.remove(0).things;
        things.into_iter().find(|thing| thing.kind == Kind::Text && thing.style == "text").unwrap()
    };
    let (whole, small) = (text(&one(20)), text(&one(260)));
    assert_eq!(whole.scale, 1.0);
    assert!(small.scale < 0.9 && (small.width - 180.0).abs() < 0.02, "{small:?}");
    // The room of a line is told as it was set in it: what is asked of one goes by that.
    for line in small.lines.unwrap() {
        assert!((line.room.unwrap() * small.scale - 180.0).abs() < 0.02, "{line:?}");
        assert!((line.height - whole.lines.as_ref().unwrap()[0].height * small.scale).abs() < 0.02);
    }
}

/// Something to be hung on a wall, whose words are larger than they have room for, all of them. `GLAUKOPIS_PAGES` says
/// where it is put to be looked at.
#[test]
fn a_poster_whose_words_all_fit() {
    let (folder, all) = gallery();
    let mut moon = figure(&all[3], "");
    if let Block::Figure { id, .. } = &mut moon {
        *id = "moon".into();
    }
    let at = |id: &str, name: &str, blocks: Vec<Block>| Section { depth: 1, ..section(id, 1, name, blocks) };
    let under = |id: &str, name: &str, blocks: Vec<Block>| Section { depth: 2, ..section(id, 2, name, blocks) };
    let long = |count: usize, from: usize| (0..count).map(|n| noted(55, from + n, &[(20, 6 + n)])).collect::<Vec<_>>();
    let hours = ["17.00", "18.30", "19.15", "20.00", "21.30", "22.00", "23.45"];
    let acts = [
        "The lamps are lit along the quay",
        "A walk under the stars with a guide",
        "What owls know, a talk with pictures",
        "Choir in the old warehouse",
        "The moon through a telescope, if it is clear",
        "Soup and bread by the fire",
        "The last lamp is put out",
    ];
    let programme = hours.iter().zip(acts).map(|(hour, act)| para(vec![text(&format!("{hour}  {act}."))])).collect();
    let mut doc = doc(vec![
        at("word", "", vec![para(vec![text("Mørketidsforestillinger")])]),
        at("told", "When the sun is gone", [vec![moon], long(6, 3)].concat()),
        under("programme", "The programme", programme),
        at(
            "advertisement",
            "",
            vec![
                para(vec![text("Lamps of every kind are bought and sold at the corner of the market.")]),
                para(vec![text("Open until midnight.")]),
            ],
        ),
    ]);
    doc.title = vec![text("The Festival of Winter Light")];
    let doc = crate::page_tests::tried::with_heads(&doc);
    let d = crate::page_tests::tried::read("festival.json");
    let read = crate::read::reading_tests::read_with_pictures(&doc, &d, STYLE, Some(folder.path().into()));
    let (flow, pages) = crate::page_tests::tried::show_read(&doc, &d, "festival", read);
    assert_eq!(pages.len(), 1);
    assert!(pages[0].boxes.iter().all(|of| !of.over));
    for name in ["word", "told", "programme", "advertisement"] {
        let size = scale(the(&pages[0], name));
        assert!(size < 1.0 && size > 0.3, "{name} {size}");
    }
    assert_eq!(stands_in(&flow, &pages, "telescope"), ["1.programme"]);
    nothing_reaches(&flow, &pages[0], "advertisement", 0.0);
    let _: &Page = &pages[0];
}

#[test]
fn the_text_of_an_element_that_has_one_page_for_it_is_made_smaller_there_and_what_follows_begins_its_own() {
    // Each element a page whose text is made smaller, and none after it with a box for the text.
    let d = design(json!({
        "pages": {
            "slide": {"width": 400, "height": 300, "top": 40, "foot": 40, "inner": 40, "outer": 40,
                "boxes": {"text": {"top": 0, "foot": 0, "shrink": 0.4}}},
            "more": {"boxes": {"text": null}}
        },
        "uses": {"level-1": {"page": "slide", "then": ["more"]}}
    }));
    let (folder, all) = gallery();
    let mut long = told("long", 1, 260);
    long.blocks.insert(1, figure(&all[0], "A sky"));
    let doc = doc(vec![told("before", 1, 20), long, told("past", 1, 1500), told("after", 1, 20)]);
    let read = crate::read::reading_tests::read_with_pictures(&doc, &d, STYLE, Some(folder.path().into()));
    let (flow, pages) = crate::page_tests::made_of(read, &d);
    // A page for each, the picture on that of its text.
    let on: Vec<Vec<String>> =
        ["before0", "long0", "past0", "after0"].iter().map(|w| stands_in(&flow, &pages, w)).collect();
    assert_eq!(on, [["1.text"], ["2.text"], ["3.text"], ["4.text"]]);
    let pictures = |page: &Page| {
        pieces(page)
            .flat_map(|(_, p)| &p.filled.things)
            .filter(|put| matches!(put.what, Stands::Picture { .. }))
            .count()
    };
    assert_eq!(pictures(&pages[1]), 1);
    // What has room is as large as it is; what has not is made smaller until it has, and no smaller than is said.
    let [before, long, past, after] = [0, 1, 2, 3].map(|n| the(&pages[n], "text"));
    assert_eq!((scale(before), scale(after)), (1.0, 1.0));
    assert!(scale(long) < 1.0 && scale(long) > 0.4 && !long.over, "{}", scale(long));
    let deepest = |b: &PageBox| b.holds.pieces().iter().map(super::paging::Piece::foot).fold(0.0, f64::max);
    assert!(deepest(long) <= long.room.foot() + 0.5, "{} {:?}", deepest(long), long.room);
    // What has no room even at the least size is left out, which the box says, and is never sent on: nothing is
    // printed past its foot, and what comes after it begins where it would have.
    assert!((scale(past) - 0.4).abs() < 0.01 && past.over && past.left.lines > 0, "{} {:?}", scale(past), past.left);
    assert!(deepest(past) <= past.room.foot() + 0.5, "{} {:?}", deepest(past), past.room);
    let shown = in_box(&flow, &pages[2], "text");
    assert!(shown.starts_with("Of past past0") && !shown.contains("past1499"), "{shown}");
    assert!(!before.over && !after.over);
    // The same text where a page after it has a box for it goes on there as large as it is.
    let goes_on = design(json!({
        "pages": {"slide": {"width": 400, "height": 300, "top": 40, "foot": 40, "inner": 40, "outer": 40,
            "boxes": {"text": {"top": 0, "foot": 0, "shrink": 0.4}}}},
        "uses": {"level-1": {"page": "slide", "then": ["slide"]}}
    }));
    let (flow, pages) = crate::page_tests::made(&crate::laid_tests::doc(vec![told("long", 1, 400)]), &goes_on);
    assert!(stands_in(&flow, &pages, "long").len() > 1);
    assert!(pages.iter().all(|page| scale(the(page, "text")) == 1.0));
}
