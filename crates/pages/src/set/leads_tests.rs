use serde_json::json;
use typst::model::Destination;

use super::book::Book;
use super::feet_tests::{note, noted};
use super::figure_tests::shot;
use super::flow::Of;
use super::flow_tests::{look_at, prose, say, small};
use super::leads::NOWHERE;
use super::source::{self, Kind, Spot};
use super::table_tests::table;
use crate::read::design::Design;
use crate::read::fields::Late;
use crate::read::reading::{Place, Step, What};
use crate::read::reading_tests::{of, read_in, section, with_boxed};
use crate::read::ready::{Came, Ready, To};
use crate::tell::drawing::pressed;
use crate::tell::map::{self, Found, Leads, MapLine};
use crate::tell::map_tests::{looks_are_told, maps_are_right};
use crate::tell::told::{Trouble, told};
use glaukopis_document::fixtures::{
    captioned, cite, count, counted, field, field_of, loose, para, reference, text, with_marks,
};
use glaukopis_document::{Block, Document, Inline, NotePlace, RefForm, Says, Section};

fn page_of(target: &str) -> Inline {
    Inline::CrossRef { target: target.into(), form: RefForm::Page }
}

fn refers(target: &str) -> Inline {
    Inline::CrossRef { target: target.into(), form: RefForm::Full }
}

/// An image that is known by an id, with its caption where it has one.
fn called(id: &str, mut of: Block) -> Block {
    match &mut of {
        Block::Figure { id: own, .. } => *own = id.into(),
        Block::Row { items } => *items = items.drain(..).map(|item| called(id, item)).collect(),
        _ => {}
    }
    of
}

fn at(element: &str, steps: &[Step]) -> Place {
    Place { element: Some(element.into()), steps: steps.to_vec() }
}

fn made(doc: &Document, design: &Design) -> Book {
    Book::new(read_in(doc, design, "chicago-author-date"), design.clone())
}

/// The words of a text as they stand on the pages, line by line.
fn lines(book: &Book, place: &Place) -> Vec<(MapLine, String)> {
    let mut out = Vec::new();
    for at in source::all_put(&book.pages) {
        let super::flow::Stands::Line(line) = &at.put.what else { continue };
        let Some(source) = source::source_of(&book.flow, at.put.of).filter(|source| source.place == *place) else {
            continue;
        };
        let running = &book.running[at.page];
        let said = match running.put_in(&book.flow, at.put.of, line, &at.of.name) {
            Some((set, line)) => set.ready.text[line.start..line.end].to_owned(),
            None => source.text.ready.text[line.start..line.end].to_owned(),
        };
        let y = at.piece.at(at.put).1;
        let things = map::map(book, at.page).boxes.into_iter().flat_map(|of| of.things);
        let of = things.filter(|thing| thing.place == *place).flat_map(|thing| thing.lines.unwrap_or_default());
        out.push((of.into_iter().find(|line| (line.base - y).abs() < 0.02).unwrap(), said));
    }
    out
}

fn whole(book: &Book, place: &Place) -> String {
    lines(book, place).into_iter().map(|line| line.1).collect::<Vec<_>>().join(" ")
}

/// A book of some pages, whose first paragraph says on which pages things are.
fn pointing() -> Document {
    let mut doc = of(vec![
        para(vec![
            text("The owl is on page "),
            page_of("owl"),
            text(", beside it another on "),
            page_of("other"),
            text(", and how it flies is told from page "),
            page_of("e3"),
            text(" on, where much more is said of the night and of all that is heard in it."),
        ]),
        prose(220, 1),
    ]);
    let row = Block::Row { items: vec![shot(40, None, None, ""), called("other", shot(40, None, None, "Two."))] };
    let more = vec![called("owl", shot(90, None, None, "An owl.")), prose(160, 2), row];
    doc.sections[0].blocks.extend(loose(more));
    doc.sections.push(section("e2", 1, "Between", vec![prose(300, 3)]));
    doc.sections.push(section("e3", 1, "How it flies", vec![prose(100, 4)]));
    doc
}

fn pages_of(numbers: &str) -> Design {
    let mut design = small(220.0, 300.0, json!({"heading-1": {"begins": "page"}}));
    design.uses.insert("all".into(), serde_json::from_value(json!({"page": "text"})).unwrap());
    design.numbering.insert("all".into(), serde_json::from_value(json!({"written": numbers})).unwrap());
    design
}

#[test]
fn a_number_of_a_page_is_that_of_the_page_where_it_stands() {
    let doc = pointing();
    for form in ["1", "i"] {
        let book = made(&doc, &pages_of(form));
        maps_are_right(&doc, &book);
        let label = |id: &str, steps: &[Step]| {
            let found = map::find(&book, &Spot { place: at(id, steps), at: 0 }, 1).unwrap();
            assert!(found.page > 1, "{id} is on the first page");
            book.running[found.page - 1].page.clone()
        };
        let [owl, other, flies] =
            [label("e1", &[Step::Block(2)]), label("e1", &[Step::Block(5), Step::Of(1)]), label("e3", &[Step::Name])];
        assert!(form == "1" || flies.contains(['i', 'v', 'x']), "{flies}");
        let said = whole(&book, &at("e1", &[Step::Block(0)]));
        let all = format!("on page {owl}, beside it another on {other}, and how it flies is told from page {flies} on");
        assert!(said.contains(&all), "{said}");
        assert!(told(&book, &[]).trouble.iter().all(|of| matches!(of, Trouble::Picture { .. })));
        look_at(&book.flow, &book.pages, &pages_of(form), &format!("pointing-{form}"));
    }
}

/// Words that are made a target, by the id they are known by.
fn target(words: &str, id: &str) -> Inline {
    Inline::Text { text: words.into(), marks: [("target".to_owned(), json!({"id": id}))].into() }
}

#[test]
fn the_page_of_words_and_of_a_count_is_that_of_the_line_they_begin_on() {
    let long = |times: usize| "The owl flies by night and is heard by all who wake. ".repeat(times);
    let Inline::Text { text: wrath, mut marks } = target("wrath of Achilles", "wrath") else { unreachable!() };
    marks.insert("em".into(), true.into());
    let points = |to: &str| para(vec![text("See page "), page_of(to), text(" and page "), page_of("plate"), text(".")]);
    let mut doc = of(vec![
        points("wrath"),
        // A target of which some words have another look is one, and begins where the first of them do.
        para(vec![
            text(&long(40)),
            // The first of it is a field, which says nothing but what the page is.
            with_marks(field(Says::Page), marks.clone()),
            target(" The ", "wrath"),
            Inline::Text { text: wrath, marks },
            text(&format!(". {}Plate ", long(60))),
            count("plate", "1"),
            text(&format!(". {}", long(20))),
        ]),
    ]);
    let book = made(&doc, &pages_of("i"));
    maps_are_right(&doc, &book);
    let place = at("e1", &[Step::Block(1)]);
    let page = |words: &str| {
        let has = |at: &source::At| {
            let super::flow::Stands::Line(line) = &at.put.what else { return false };
            let source = source::source_of(&book.flow, at.put.of).filter(|source| source.place == place);
            source.is_some_and(|source| source.text.ready.text[line.start..line.end].contains(words))
        };
        source::all_put(&book.pages).find(has).unwrap().page
    };
    let (begins, wrath, plate) = (page("The owl"), page("Achilles"), page("1"));
    assert!(begins < wrath && wrath < plate, "{begins} {wrath} {plate}");
    let label = |page: usize| &book.running[page].page;
    let said = |book: &Book| whole(book, &at("e1", &[Step::Block(0)]));
    assert_eq!(said(&book), format!("See page {} and page {}.", label(wrath), label(plate)));
    // They lead to the words themselves, and not to where the paragraph begins.
    let begin = long(40).len() as u32;
    let first = at("e1", &[Step::Block(0)]);
    let (spot, found) = there(leads(&book, &first, Kind::Text, 9, None));
    assert_eq!((spot, found.page), (Spot { place: place.clone(), at: begin }, wrath + 1));
    let (spot, found) = there(leads(&book, &first, Kind::Text, 20, None));
    let counted = begin + 1 + " The wrath of Achilles. Plate ".len() as u32 + long(60).len() as u32;
    assert_eq!((spot, found.page), (Spot { place, at: counted }, plate + 1));
    // What is no longer there has no page, and it is said.
    doc.sections[0].blocks[0] = points("gone");
    let book = made(&doc, &pages_of("i"));
    assert!(said(&book).starts_with("See page [?] and page "), "{}", said(&book));
}

#[test]
fn words_are_led_to_in_their_box_where_the_text_goes_from_one_in_front_to_one_behind_it() {
    let long = "The owl flies by night and is heard by all who wake. ".repeat(8);
    let words = para(vec![text("Of "), target("wrath", "wrath"), text(&format!(". {long}"))]);
    let doc = of(vec![para(vec![text("See page "), page_of("wrath"), text(".")]), words]);
    let boxes = json!({
        "text": {"inner": 0, "width": 220, "top": 0, "height": 160, "order": 2, "textOrder": 1},
        "more": {"carries": "text", "inner": 0, "width": 220, "top": 200, "foot": 0, "order": 1, "textOrder": 2},
    });
    let mut design = pages_of("1");
    say(&mut design, json!({"boxes": boxes}));
    let book = made(&doc, &design);
    let (spot, found) = there(leads(&book, &at("e1", &[Step::Block(0)]), Kind::Text, 9, None));
    assert_eq!(spot, Spot { place: at("e1", &[Step::Block(1)]), at: 3 });
    assert!(found.page == 1 && found.y < 180.0, "{found:?}");
}

#[test]
fn a_line_ends_where_it_did_whatever_its_numbers_are_and_is_as_wide() {
    let mut design = pages_of("1");
    design.styles.get_mut("text").unwrap().insert("align".into(), "justified".into());
    let doc = pointing();
    let mut ways = Vec::new();
    for count in [1, 60, 4_990] {
        let used = json!({"page": "text"});
        design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
        design.numbering.insert("all".into(), serde_json::from_value(json!({"from": count})).unwrap());
        let book = made(&doc, &design);
        maps_are_right(&doc, &book);
        let lines = lines(&book, &at("e1", &[Step::Block(0)]));
        let numbers = lines.iter().filter(|(_, said)| said.chars().any(|c| c.is_ascii_digit())).count();
        assert!(numbers > 1, "{lines:?}");
        for (line, said) in &lines[..lines.len() - 1] {
            // The spaces have taken up what a number is wider than its noughts, or narrower, as far as they may.
            let room = line.room.unwrap_or(line.width);
            assert!(line.width <= room + 4.0 && line.width > room - 1.0, "{said:?}: {line:?}");
        }
        ways.push((book.pages, lines.iter().map(|(_, said)| said.split(' ').count()).collect::<Vec<_>>()));
    }
    // Where the pages are numbered from so many on, there is room for that.
    assert!(ways[0] == ways[1] && ways[1].0 != ways[2].0);
}

#[test]
fn a_tab_is_filled_up_to_the_number() {
    // A chapter begins a page.
    let styles = json!({
        "text": {"tabs": [{"at": 0, "align": "end", "fill": "."}], "indentFirst": 0},
        "heading-1": {"begins": "page"}
    });
    let entry = |name: &str, id: &str| para(vec![text(name), text("\t"), page_of(id)]);
    let mut doc = of(vec![entry("Between", "e2"), entry("A longer name than that", "e3")]);
    doc.sections.push(section("e2", 1, "Between", vec![prose(900, 3)]));
    doc.sections.push(section("e3", 1, "How it flies", vec![prose(100, 4)]));
    let mut design = small(220.0, 300.0, styles);
    let mut ends = Vec::new();
    for count in [1, 96] {
        let used = json!({"page": "text"});
        design.uses.insert("all".into(), serde_json::from_value(used).unwrap());
        design.numbering.insert("all".into(), serde_json::from_value(json!({"from": count})).unwrap());
        let book = made(&doc, &design);
        for n in 0..2 {
            let (line, said) = &lines(&book, &at("e1", &[Step::Block(n)]))[0];
            let number = said.rsplit('\t').next().unwrap();
            assert!(number.parse::<usize>().is_ok_and(|n| n > count), "{said:?}");
            let last = line.words.last().unwrap();
            ends.push(last.0 + last.1);
        }
        look_at(&book.flow, &book.pages, &design, &format!("tab-{count}"));
    }
    assert!(ends.iter().all(|end| (end - 240.0).abs() < 0.1), "{ends:?}");
}

#[test]
fn what_stands_on_no_page_has_none_and_it_is_said_once() {
    let line = para(vec![text("See page "), page_of("owl"), text(" and "), page_of("owl"), text(".")]);
    // A picture whose place the text never comes to, as it is carried by a box of which there is none here.
    let doc = of(vec![line, called("owl", shot(50, None, None, "An owl."))]);
    let design = small(220.0, 300.0, json!({}));
    let mut read = read_in(&doc, &design, "chicago-author-date");
    read.items.retain(|item| !matches!(item.what, What::Picture(_)));
    read.elements[0].items.end -= 1;
    let book = Book::new(read, design);
    assert_eq!(whole(&book, &at("e1", &[Step::Block(0)])), format!("See page {NOWHERE} and {NOWHERE}."));
    let said: Vec<String> = told(&book, &[])
        .trouble
        .into_iter()
        .map(|of| if let Trouble::Said { words } = of { words } else { panic!("{of:?}") })
        .collect();
    assert_eq!(said.len(), 1, "{said:?}");
    assert!(said[0].starts_with("2 references to pages"), "{said:?}");
}

#[test]
fn a_page_that_comes_to_say_another_number_is_another_and_no_page_is_made_for_it() {
    let design = pages_of("1");
    let mut doc = pointing();
    let mut book = made(&doc, &design);
    let stamps = |book: &Book| told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    let before = stamps(&book);
    let said = whole(&book, &at("e1", &[Step::Block(0)]));
    // The second chapter comes to be longer, and the third begins further on.
    doc.sections[1].blocks.push(prose(400, 9));
    let again = book.follow(read_in(&doc, &design, "chicago-author-date"));
    assert!(!again.is_empty() && again.iter().all(|page| *page > 1), "{again:?}");
    assert_ne!(whole(&book, &at("e1", &[Step::Block(0)])), said);
    let after = stamps(&book);
    assert!(before[0] != after[0] && before[1] == after[1]);
    let new = made(&doc, &design);
    assert!(book.pages == new.pages && book.running == new.running);
    assert_eq!(told(&book, &[]), told(&new, &[]));
}

/// What words of a text lead to, by the place of the first of them.
fn leads(book: &Book, place: &Place, kind: Kind, from: u32, to: Option<u32>) -> Option<Leads> {
    let style = if kind == Kind::Note { "note" } else { "text" };
    let spot = Spot { place: place.clone(), at: from };
    map::look(book, &map::Asked { kind, style: style.into(), spot, letter: true, to, cell: None }).unwrap().leads
}

fn there(of: Option<Leads>) -> (Spot, Found) {
    match of {
        Some(Leads::There { spot, at }) => (spot, at),
        of => panic!("{of:?}"),
    }
}

#[test]
fn a_letter_says_where_it_leads() {
    let linked = Inline::Text {
        text: "elsewhere".into(),
        marks: [("link".to_owned(), json!({"href": "https://example.org/owl"}))].into(),
    };
    let mut doc = pointing();
    doc.sections[0].blocks.push(para(vec![
        text("See "),
        refers("owl"),
        text(" or "),
        linked,
        text(" and here"),
        note(30, 2),
        text("."),
    ]));
    let book = made(&doc, &pages_of("1"));
    let first = at("e1", &[Step::Block(0)]);
    // The page of a picture: where that is written, and where it stands.
    let (spot, found) = there(leads(&book, &first, Kind::Text, 19, None));
    assert_eq!(spot, Spot { place: at("e1", &[Step::Block(2)]), at: 0 });
    assert_eq!(Some(found), map::find(&book, &spot, 1));
    let (spot, found) = there(leads(&book, &first, Kind::Text, 80, None).or_else(|| {
        // The third of them, wherever it is.
        (20..120).find_map(|at| {
            leads(&book, &first, Kind::Text, at, None)
                .filter(|of| matches!(of, Leads::There { spot, .. } if spot.place.steps == [Step::Name]))
        })
    }));
    assert_eq!(
        (spot.place, found.page),
        (
            at("e3", &[Step::Name]),
            book.pages.iter().position(|p| p.from.at.item == book.flow.read.elements[2].items.start).unwrap() + 1
        )
    );
    assert_eq!(leads(&book, &first, Kind::Text, 4, None), None);
    // A picture by its name, an address, and the sign of a note.
    let last = at("e1", &[Step::Block(6)]);
    assert_eq!(there(leads(&book, &last, Kind::Text, 4, None)).0.place, at("e1", &[Step::Block(2)]));
    let address = Leads::Address { address: "https://example.org/owl".into() };
    assert_eq!(leads(&book, &last, Kind::Text, 12, Some(14)), Some(address));
    let sign = 5 + 4 + 9 + 9;
    let (spot, found) = there(leads(&book, &last, Kind::Text, sign, None));
    let of_note = last.to(Step::Note(sign));
    assert_eq!(spot, Spot { place: of_note.clone(), at: 0 });
    assert!(found.y > 100.0, "{found:?}");
    // And the sign before that leads back, which no letter of the note does.
    let (spot, back) = there(leads(&book, &of_note, Kind::Note, 0, Some(0)));
    assert_eq!(spot, Spot { place: last.clone(), at: sign });
    assert_eq!(Some(back), map::find(&book, &spot, 1));
    assert_eq!(leads(&book, &of_note, Kind::Note, 0, None), None);
}

#[test]
fn what_leads_somewhere_is_pressed_in_the_pdf() {
    let mut doc = pointing();
    doc.sections[2].blocks.push(para(vec![text("As was said"), note(12, 1), text(" of "), refers("owl"), text(".")]));
    for (apart, by_line) in [(false, false), (true, false), (false, true)] {
        let mut design = pages_of("1");
        design.styles.get_mut("note").unwrap().insert("signApart".into(), apart.into());
        (design.notes.lines, design.lines.pages) = (by_line, by_line);
        say(&mut design, json!({"past": 9}));
        let book = made(&doc, &design);
        look_at(&book.flow, &book.pages, &design, &format!("pressed-{apart}-{by_line}"));
        let all = pressed(&book.flow, &book.pages, &book.running);
        assert_eq!(all[0].len(), 3, "{:?}", all[0]);
        let last = all.len() - 1;
        let place = |to: &Destination| match to {
            Destination::Position(at) => (at.page.get(), at.point.x.to_pt(), at.point.y.to_pt()),
            to => panic!("{to:?}"),
        };
        // Every one of them leads to where the thing is seen, and is as high as its line.
        let owl = map::find(&book, &Spot { place: at("e1", &[Step::Block(2)]), at: 0 }, 1).unwrap();
        let (page, x, y) = place(&all[0][0].1);
        assert_eq!(page, owl.page);
        assert!((x - owl.x - 9.0).abs() < 0.02 && (y - owl.y - 9.0).abs() < 0.02, "{x} {y} {owl:?}");
        assert!(all[0].iter().all(|(room, _)| room.height > 8.0 && room.width > 3.0));
        // The sign of the note leads to the note, and the one before that back to the line of the first.
        let here = &all[last];
        assert_eq!(here.len(), if by_line { 2 } else { 3 }, "{here:?}");
        let (sign, back) = (here.first().unwrap(), here.last().unwrap());
        let to = place(&back.1);
        assert_eq!(to.0, last + 1);
        assert!((to.2 - 9.0 - sign.0.y).abs() < 1.0, "{here:?}");
        if !by_line {
            let to = place(&sign.1);
            assert!(to.0 == last + 1 && (to.2 - 9.0 - back.0.y).abs() < 3.0, "{here:?}");
        }
    }
}

#[test]
fn a_citation_and_its_note_lead_to_each_other() {
    let mut doc = of(vec![para(vec![text("As was said"), cite("r1", Some("5")), text(" of it.")])]);
    let nagy = "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}";
    doc.references = vec![reference("r1", "nagy1979", nagy)];
    let design = small(300.0, 400.0, json!({}));
    let book = Book::new(read_in(&doc, &design, "chicago-notes-bibliography"), design);
    let place = at("e1", &[Step::Block(0)]);
    let (spot, found) = there(leads(&book, &place, Kind::Text, 11, None));
    assert_eq!(spot, Spot { place, at: 11 });
    assert!(found.y > 300.0, "{found:?}");
    assert_eq!(pressed(&book.flow, &book.pages, &book.running)[0].len(), 2);
}

/// Words that are put in by the program are asked of by the place they were put in at.
#[test]
fn what_the_program_made_leads_by_any_of_its_words() {
    let look = std::sync::Arc::new(crate::read::settings::Look::default());
    let mut ready = Ready::new(look.clone());
    ready.given("The tides\t", &look, 0);
    ready.field("00", Late::PageOf(To::Element(3)), &look, 0, Came::Nothing);
    ready.links.push((0..ready.text.len(), To::Element(3)));
    let ready = ready.done();
    assert_eq!(super::leads::lead_of(&ready, 0, None), Some(&To::Element(3)));
    assert_eq!(super::leads::lead_of(&ready, 0, Some(0)), Some(&To::Element(3)));
    assert_eq!(super::leads::lead_of(&ready, 4, None), None);
}

#[test]
fn a_number_is_no_large_first_letter() {
    let styles = json!({"text-after-heading-1": {"dropLines": 2}});
    let first = |content: Vec<Inline>| {
        let doc = of(vec![para(content), prose(300, 1), called("owl", shot(50, None, None, "An owl."))]);
        let book = made(&doc, &small(220.0, 300.0, styles.clone()));
        let item = book.flow.read.items.iter().position(|item| item.place.steps == [Step::Block(0)]).unwrap();
        (book.flow.initial(super::flow::Of::Item(item)).is_some(), whole(&book, &at("e1", &[Step::Block(0)])))
    };
    let (large, said) = first(vec![page_of("owl"), text(" is the page of the owl, and nothing else is on it.")]);
    assert!(!large && said.starts_with(char::is_numeric) && !said.starts_with('0'), "{said}");
    assert!(first(vec![text("The owl is on page "), page_of("owl"), text(".")]).0);
}

#[test]
fn words_are_copied_with_the_numbers_of_pages_they_show() {
    let doc = pointing();
    let book = made(&doc, &pages_of("1"));
    let owl = map::find(&book, &Spot { place: at("e1", &[Step::Block(2)]), at: 0 }, 1).unwrap();
    let owl = book.running[owl.page - 1].page.clone();
    let spot = Spot { place: at("e1", &[Step::Block(0)]), at: 0 };
    let asked = map::Asked { kind: Kind::Text, style: "text".into(), spot, letter: true, to: Some(40), cell: None };
    let told = map::look(&book, &asked).unwrap();
    let printed = told.printed.expect("the words have a number of a page in them");
    assert!(printed.starts_with(&format!("The owl is on page {owl},")), "{printed}");
    // What is kept to know a line again has the noughts still.
    assert!(!told.words.unwrap().contains(&format!("page {owl},")));
}

#[test]
fn a_field_says_what_the_page_does_that_it_stands_on() {
    let said = vec![
        field(Says::Page),
        text(" of "),
        field(Says::Pages),
        text(": "),
        field_of(Says::Name, "chapter"),
        text(", "),
        field_of(Says::Number, "chapter"),
        text("."),
    ];
    let mut doc = of(vec![prose(300, 1), para(said.clone())]);
    doc.sections.push(section("e2", 1, "How it flies by night", vec![prose(300, 2), para(said.clone())]));
    // A remark that stands in no chapter, in a box of a page of its own that comes in the midst of the second.
    let remark = Section { as_: Some("remark".into()), ..section("e3", 1, "", vec![para(said)]) };
    doc.sections.push(remark);
    let mut design = pages_of("1");
    let more = json!({
        "levels": ["chapter"], "others": ["remark"], "parts": {"chapter": {"numbered": "always"}},
        "styles": {"heading-chapter": {"sign": "I", "begins": "page"}},
        "pages": {"text": {"boxes": {"beside": {"carries": {"element": "e3"}, "top": -18, "height": 16}}}}
    });
    crate::read::reading_tests::over(&mut design, more);
    let book = made(&doc, &design);
    maps_are_right(&doc, &book);
    let count = book.pages.len();
    let page = |of: &Place| {
        let is = |at: &source::At| source::place_of(&book.flow, at.put.of).is_some_and(|place| place == *of);
        source::all_put(&book.pages).find(is).unwrap().page + 1
    };
    let first = at("e1", &[Step::Block(1)]);
    assert_eq!(whole(&book, &first), format!("{} of {count}: First, I.", page(&first)));
    let second = at("e2", &[Step::Block(1)]);
    assert!(page(&second) > page(&first));
    assert_eq!(whole(&book, &second), format!("{} of {count}: How it flies by night, II.", page(&second)));
    // What stands in none has that of its page, though what was put in its stead was as wide as the longer name.
    assert_eq!(whole(&book, &at("e3", &[Step::Block(0)])), format!("1 of {count}: First, I."));
}

/// A name that only the page can say is that of the element there, also in a box so narrow that the longest of the
/// names, which stands in its stead until the pages are made, has no room in it.
#[test]
fn a_name_in_a_narrow_box_is_that_of_what_the_page_stands_under() {
    let mut doc = of(vec![prose(20, 1)]);
    doc.sections.push(section("e2", 1, "The transformation of the countryside", vec![prose(20, 2)]));
    let mut design = pages_of("1");
    let head = json!({"carries": {"element": "head"}, "outer": -100, "width": 90, "top": 0});
    let first = json!({"pages": {"first": {"boxes": {"head": head}}}});
    crate::read::reading_tests::over(&mut design, first);
    design.uses.insert("all".into(), serde_json::from_value(json!({"page": "first", "then": ["text"]})).unwrap());
    let book = made(&with_boxed(&doc, &[("head", "{name-1}")]), &design);
    assert_eq!(whole(&book, &at("head", &[Step::Block(0)])), "First");
}

/// Several texts, each in boxes of its own, with figures in all of them.
#[test]
fn what_stands_in_several_texts_is_counted_in_the_order_of_the_pages() {
    let figure = |id: &str| para(vec![text("Figure "), count(id, "1"), text(".")]);
    let points = para(vec![refers("late"), text(" and more.")]);
    let mut doc = of(vec![points, figure("a"), prose(400, 1), figure("b"), figure("late")]);
    // Written after it, and on the pages before the last two of it.
    doc.sections.push(section("e2", 1, "", vec![figure("c")]));
    doc.sections.push(section("e3", 1, "", vec![figure("d"), figure("e")]));
    let said = |anew: bool| {
        let boxed = |id: &str, top: i32| json!({"carries": {"element": id}, "top": top, "height": 40, "anew": anew});
        let mut design = pages_of("1");
        let more = json!({"pages": {
            "second": {"boxes": {"one": boxed("e2", 100), "other": boxed("e3", 10), "text": {"width": 100}}}
        }});
        crate::read::reading_tests::over(&mut design, more);
        design
            .uses
            .insert("all".into(), serde_json::from_value(json!({"page": "text", "then": ["second", "text"]})).unwrap());
        let book = made(&doc, &design);
        maps_are_right(&doc, &book);
        let of = |element: &str, block: u32| whole(&book, &at(element, &[Step::Block(block)]));
        let all = [of("e1", 1), of("e1", 3), of("e1", 4), of("e2", 0), of("e3", 0), of("e3", 1)];
        let refers = of("e1", 0);
        look_at(&book.flow, &book.pages, &design, if anew { "counted-by-themselves" } else { "counted-together" });
        (all.map(|said| said.replace("Figure ", "")).join(" "), refers)
    };
    // The one furthest up on the page first, and what is spoken of has the number that it has there.
    assert_eq!(said(false), ("1. 5. 6. 4. 2. 3.".into(), "Figure 6 and more.".into()));
    assert_eq!(said(true).0, "1. 2. 3. 1. 1. 2.");
}

/// The numbers of the notes on each page, by the number of each in the document: where they are called, and before their
/// own text.
type Numbered = Vec<(usize, String)>;

fn notes_said(book: &Book) -> Vec<(Numbered, Numbered)> {
    let mut out = vec![Default::default(); book.pages.len()];
    for at in source::all_put(&book.pages) {
        let (running, of) = (&book.running[at.page], at.put.of);
        let ready = match &at.put.what {
            super::flow::Stands::Line(line) => match running.put_in(&book.flow, of, line, &at.of.name) {
                Some((set, line)) => (set.ready.clone(), line.start..line.end),
                None => continue,
            },
            super::flow::Stands::Sign => {
                // That of a note at the end is known as it is read.
                let Some((sign, on)) = running.sign(&book.flow, of, &at.of.name) else { continue };
                // It ends where what stands in its stead would.
                assert!((sign.width + on - book.flow.sign(of).unwrap().width).abs() < 1e-9);
                (sign.set.ready.clone(), 0..sign.set.ready.text.len())
            }
            _ => continue,
        };
        let page: &mut (Numbered, Numbered) = &mut out[at.page];
        for (range, to) in
            ready.0.links.iter().filter(|link| ready.1.start <= link.0.start && link.0.end <= ready.1.end)
        {
            let said = ready.0.text[range.clone()].to_owned();
            match to {
                To::Note(note) => page.0.push((*note, said)),
                To::Call(note) => page.1.push((*note, said)),
                _ => {}
            }
        }
    }
    out
}

/// A document of some pages with many notes: some long, one longer than a page has room for, some within others, one in a caption, and one set to the end.
fn with_notes() -> Document {
    let mut blocks: Vec<Block> = (0..14)
        .map(|n| noted(40 + n * 13 % 50, n, &[(3, if n == 10 { 420 } else { 4 + n * 47 % 130 }), (9, 5), (20 + n, 3)]))
        .collect();
    let within = vec![text("As is said"), note(4, 3), text(" elsewhere.")];
    blocks.insert(3, para(vec![text("The owl"), Inline::Footnote { content: within, place: None }, text(" flies.")]));
    let at_end = Inline::Footnote { content: vec![text("At the end.")], place: Some(NotePlace::End) };
    blocks.insert(5, para(vec![text("The other"), at_end, text(" does not.")]));
    blocks.insert(8, shot(60, None, None, "An owl"));
    let mut doc = of(blocks);
    // What is said of the image stands in the row after it.
    let Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[9] else { panic!() };
    content.push(note(5, 4));
    doc
}

#[test]
fn notes_are_counted_from_1_on_every_page_that_they_are_called_on() {
    let doc = with_notes();
    let apart = json!({"note": {"signApart": true, "signRoom": 4, "indentStart": 14, "indentFirst": 0}});
    let marks = json!({"note": {"sign": "*"}, "note-call": {"raise": 0}});
    let margin = json!({"notes": {"carries": "notes", "by": "line", "outer": -88, "width": 80}});
    let ways = [
        ("plain", json!({}), json!({})),
        ("apart", apart, json!({})),
        ("marks", marks, json!({"text": {"columns": 2, "gap": 12}})),
        ("margin", json!({}), margin),
    ];
    for (name, styles, boxes) in ways {
        let mut design = small(260.0, 340.0, styles);
        say(&mut design, json!({"outer": 100, "width": 360, "boxes": boxes}));
        design.notes.again = serde_json::from_value(json!("page")).unwrap();
        let book = made(&doc, &design);
        look_at(&book.flow, &book.pages, &design, &format!("notes-by-page-{name}"));
        maps_are_right(&doc, &book);
        looks_are_told(&book);
        let said = notes_said(&book);
        let notes = &book.flow.read.notes;
        let written = |n: usize| {
            if name == "marks" { ["*", "†", "‡", "§"][n % 4].repeat(n / 4 + 1) } else { (n + 1).to_string() }
        };
        let mut numbers = std::collections::BTreeMap::new();
        for (calls, _) in &said {
            let mut calls: Numbered = calls.iter().filter(|(note, _)| notes[*note].at_end.is_none()).cloned().collect();
            calls.sort();
            for (n, (note, said)) in calls.into_iter().enumerate() {
                assert_eq!(said, written(n), "{name}: note {note}");
                assert!(numbers.insert(note, said).is_none(), "{name}: note {note} is called once");
            }
        }
        assert_eq!(numbers.len(), notes.iter().filter(|note| note.at_end.is_none()).count(), "{name}");
        // Before its own text it has the number that it is called by, on whatever page that is.
        let before: std::collections::BTreeMap<usize, String> =
            said.iter().flat_map(|(_, signs)| signs).filter(|(n, _)| notes[*n].at_end.is_none()).cloned().collect();
        assert_eq!(before, numbers, "{name}");
        let several = said.iter().filter(|(calls, _)| calls.len() > 1).count();
        assert!(several > 2, "{name}: {several} of {}", said.len());
        // Some go on on the next page, and are not counted there.
        let on = |n: &usize| said.iter().position(|(calls, _)| calls.iter().any(|call| call.0 == *n)).unwrap();
        let lines = source::all_put(&book.pages).filter_map(|at| Some((book.flow.note(at.put.of)?, at.page)));
        assert!(lines.filter(|(n, page)| on(n) < *page).count() > 0, "{name}");
    }
}

#[test]
fn a_note_more_on_a_page_has_the_others_there_counted_anew_and_none_on_another() {
    let mut doc = with_notes();
    let mut design = small(260.0, 340.0, json!({}));
    design.notes.again = serde_json::from_value(json!("page")).unwrap();
    let mut book = made(&doc, &design);
    let stamps = |book: &Book| told(book, &[]).pages.iter().map(|page| page.stamp).collect::<Vec<_>>();
    let before = stamps(&book);
    // The last paragraph but one comes to call one more.
    let last = doc.sections[0].blocks.len() - 2;
    let Block::Paragraph { content, .. } = &mut doc.sections[0].blocks[last] else { panic!() };
    content.insert(1, note(3, 8));
    book.follow(read_in(&doc, &design, "chicago-author-date"));
    let after = stamps(&book);
    let first = before.iter().zip(&after).position(|(a, b)| a != b).unwrap();
    assert!(first > 1 && first + 3 >= after.len(), "{first} of {}", after.len());
    let new = made(&doc, &design);
    assert!(book.pages == new.pages && book.running == new.running);
    assert_eq!(told(&book, &[]), told(&new, &[]));
}

#[test]
fn a_note_in_what_is_the_same_on_every_page_is_counted_there_on_each() {
    let mut doc = with_boxed(&with_notes(), &[("head", "{title}"), ("line", "The owls")]);
    for (nth, words) in [(0, 2), (1, 3)] {
        let Block::Paragraph { content, .. } = &mut doc.boxed[nth].blocks[0] else { panic!() };
        (0..words).for_each(|n| content.push(note(2, n)));
    }
    let mut design = small(260.0, 340.0, json!({"note": {"signApart": true}}));
    let head = |id: &str, top: i32| json!({"carries": {"element": id}, "same": true, "top": top, "height": 90});
    say(
        &mut design,
        json!({"top": 230, "height": 560, "boxes": {"head": head("head", -210), "line": head("line", -110)}}),
    );
    design.notes.again = serde_json::from_value(json!("page")).unwrap();
    let book = made(&doc, &design);
    maps_are_right(&doc, &book);
    for (page, running) in book.pages.iter().zip(&book.running) {
        let said = |name: &str| {
            let there = page.boxes.iter().find(|of| &*of.name == name).unwrap();
            let super::paging::Holds::Same(same) = &there.holds else { panic!("{:?}", there.holds) };
            let set = same.set(&book.flow, there, running)?;
            let mut words = Vec::new();
            for put in set.of.holds.pieces().iter().flat_map(|piece| &piece.filled.things) {
                match (&put.what, set.flow.sign(put.of)) {
                    (super::flow::Stands::Line(line), _) => {
                        words.push(set.flow.text(put.of).unwrap().ready.text[line.start..line.end].to_owned());
                    }
                    (super::flow::Stands::Sign, Some(sign)) => words.push(sign.set.ready.text.clone()),
                    _ => {}
                }
            }
            Some(words)
        };
        // What has nothing to say of the page is not there, with notes or without.
        assert_eq!(said("head"), None);
        let line = said("line").unwrap();
        assert_eq!(
            (line[0].as_str(), line.iter().filter(|of| ["1", "2", "3"].contains(&of.as_str())).count()),
            ("The owls123", 3),
            "{line:?}"
        );
    }
}

/// Words in a caption, and what is counted in it besides the image, are on the page of the caption, and not on that of
/// the list of figures, which has the words of the caption too.
#[test]
fn the_page_of_words_in_a_caption_is_that_of_the_caption_and_not_of_the_list_that_has_them() {
    let mut said = counted("Figure", "The ");
    said.extend([target("wrath of Achilles", "wrath"), text(", scene "), count("scene", "1"), text(".")]);
    let owl = captioned(called("owl", shot(40, None, None, "")), said);
    let points = para(vec![text("See page "), page_of("wrath"), text(" and "), page_of("scene"), text(".")]);
    let mut doc = of(vec![points]);
    let list = Section {
        as_: Some("list-of-figures".into()),
        made: Some(Default::default()),
        ..section("figures", 1, "", vec![])
    };
    doc.sections.insert(0, list);
    doc.sections.push(section("e2", 1, "How it flies", loose(vec![owl])));
    let book = made(&doc, &pages_of("1"));
    let steps = [Step::Block(1)];
    let is_caption = |of: &source::At| {
        source::source_of(&book.flow, of.put.of).is_some_and(|source| source.place == at("e2", &steps))
    };
    let page = 1 + source::all_put(&book.pages).find(is_caption).unwrap().page;
    assert!(whole(&book, &at("figures", &[Step::Made(0)])).contains("The wrath of Achilles, scene 1."));
    assert_eq!(whole(&book, &at("e1", &[Step::Block(0)])), format!("See page {page} and {page}."));
}

/// The page of an image is that which it stands on, also where it was written beside a long table that has it stand under
/// that, some pages on. So is that of its count.
#[test]
fn the_page_of_one_beside_another_is_its_own_where_they_are_set_under_each_other() {
    let long = table(40, 2, |r, c| vec![text(&format!("Row {r}, column {c}"))]);
    let long = captioned(Block::Table(long), counted("Table", "What it saw."));
    let owl = captioned(called("owl", shot(40, None, None, "")), counted("Figure", "An owl."));
    let row = Block::Row { items: loose(vec![long, owl]) };
    let points = para(vec![text("See page "), page_of("owl"), text(" and "), page_of("t"), text(".")]);
    let mut doc = of(vec![points, row]);
    for (id, what) in [("figures", "list-of-figures"), ("tables", "list-of-tables")] {
        doc.sections.push(Section {
            as_: Some(what.into()),
            made: Some(Default::default()),
            ..section(id, 1, "", vec![])
        });
    }
    let book = made(&doc, &pages_of("1"));
    let on = |of: Of| 1 + source::all_put(&book.pages).find(|at| at.put.of == of).unwrap().page;
    let item = book.flow.read.items.iter().position(|item| matches!(item.what, What::Row(_))).unwrap();
    let [table, owl] = [0, 1].map(|nth| on(Of::Picture { item, nth }));
    assert!(table < owl, "{table} {owl}");
    assert_eq!(whole(&book, &at("e1", &[Step::Block(0)])), format!("See page {owl} and {table}."));
    let listed = |id: &str| whole(&book, &at(id, &[Step::Made(0)]));
    assert!(listed("figures").ends_with(&format!("\t{owl}")), "{} {owl}", listed("figures"));
    assert!(listed("tables").ends_with(&format!("\t{table}")), "{} {table}", listed("tables"));
}

/// The head of a table is printed again on the next page with the number that its note has on the page before: none of
/// the notes that are called there has that number too.
#[test]
fn a_note_in_a_head_that_is_printed_again_has_a_number_of_its_own() {
    let mut long = table(40, 2, |r, c| vec![text(&format!("Row {r}, column {c}"))]);
    for (row, cell) in [(0, 0), (0, 1), (30, 0), (32, 1), (34, 0)] {
        let Block::Paragraph { content, .. } = &mut long.rows[row][cell].content[0] else { panic!() };
        content.push(note(2, row));
    }
    let before = para(vec![text("The owl"), note(2, 9), text(" flies.")]);
    let doc = of(vec![before, Block::Table(long)]);
    let mut design = small(260.0, 340.0, json!({}));
    design.notes.again = serde_json::from_value(json!("page")).unwrap();
    let book = made(&doc, &design);
    let said = notes_said(&book);
    let calls = |page: usize| {
        let mut calls = said[page].0.clone();
        calls.sort();
        calls
    };
    let numbers = |all: &[(usize, &str)]| all.iter().map(|(n, said)| (*n, (*said).to_owned())).collect::<Vec<_>>();
    assert_eq!(calls(0), numbers(&[(0, "1"), (1, "2"), (2, "3")]));
    // Those of the head stand there again, and those of the page have the numbers that these have not.
    let on = (1..said.len()).find(|&page| calls(page).len() == 5).unwrap();
    assert_eq!(calls(on), numbers(&[(1, "2"), (2, "3"), (3, "1"), (4, "4"), (5, "5")]));
}
