use serde_json::{Value, json};

use super::adjusting::Nearer;
use super::design::Design;
use super::ends::{End, ends};
use super::order::in_order;
use super::reading::{Place, Read, Step, What};
use super::reading_tests::{IN_PARTS, read_in, read_whole, section, shows, tree, with_number};
use super::ready::To;
use crate::set::book::Book;
use crate::set::flow::{Of, Stands};
use crate::set::flow_tests::{look_at, prose, say, small, with};
use crate::set::running;
use crate::set::source::{self, Kind, Spot};
use crate::tell::drawing::pressed;
use crate::tell::map::{self, Asked, Leads};
use crate::tell::map_tests::{looks_are_told, maps_are_right};
use glaukopis_document::fixtures::{cite, kind, para, reference, text};
use glaukopis_document::{Block, Document, Inline, NotePlace};

const STYLE: &str = "chicago-author-date";

/// A paragraph that calls a note with some words, where the writer said where that stands.
fn calls(words: &str, place: Option<NotePlace>) -> Block {
    let noted = Inline::Footnote { content: vec![text(words)], place };
    para(vec![text("It is said"), noted, text(", and more is.")])
}

/// What is in the row, a line for each paragraph: its style, unless it is of
/// the text, and its words, with the sign that stands before it.
fn row(read: &Read) -> Vec<String> {
    let of = |item: &super::reading::Item| {
        let What::Text(text) = &item.what else { return None };
        let words = text.ready.text.replace('\u{a0}', " ");
        Some(if item.style == "text" { words } else { format!("{}: {words}", item.style) })
    };
    read.items.iter().filter_map(of).collect()
}

/// The same of what stands at the end alone, and where that is: what the last thing before it says.
fn at_ends(read: &Read) -> Vec<Vec<String>> {
    let mut out: Vec<Vec<String>> = Vec::new();
    let mut before = String::new();
    let mut open = false;
    for (item, words) in read.items.iter().filter(|item| matches!(item.what, What::Text(_))).zip(row(read)) {
        let is = item.note.is_some() || item.style.starts_with("notes-");
        if is && !open {
            out.push(vec![format!("after {before}")]);
        }
        if is {
            out.last_mut().unwrap().push(words);
        } else {
            before = words;
        }
        open = is;
    }
    out
}

fn at_end(more: Value) -> Design {
    let mut design = with(json!({"notes": {"at": "end"}, "styles": {"heading-1": {"begins": "text"}}}));
    let mut all = serde_json::to_value(&design).unwrap();
    for (part, said) in more.as_object().unwrap() {
        match (all[part].as_object_mut(), said.as_object()) {
            (Some(there), Some(said)) => there.extend(said.clone()),
            _ => all[part] = said.clone(),
        }
    }
    design = serde_json::from_value(all).unwrap();
    design
}

/// Three chapters with notes, an appendix that calls one, and a bibliography last.
fn book() -> Document {
    let mut doc = tree("One\n  In it\nTwo\nThree\nMore of it : appendix\nWorks : bibliography\n", |n| match n {
        0..4 => vec![calls(&format!("Note {n}."), None)],
        4 => vec![para(vec![text("The tables")])],
        _ => vec![para(vec![text("A work")])],
    });
    doc.sections[0].blocks.push(calls("The second in One.", None));
    doc
}

#[test]
fn notes_stand_after_the_last_that_they_are_the_notes_of() {
    let read = |design: Value| read_in(&book(), &at_end(design), STYLE);
    let title = "notes-title: Notes";
    let all = read(json!({}));
    let words = ["1. Note 0.", "2. The second in One.", "3. Note 1.", "4. Note 2.", "5. Note 3."];
    let notes = words.map(|words| format!("endnote: {words}"));
    // Before the parts at the back that call none.
    let here = at_ends(&all);
    assert_eq!(here.len(), 1);
    assert_eq!(here[0][..2], ["after It is said5, and more is.", title]);
    assert_eq!(here[0][2..], notes);
    // Every one of them is where its note is, and is in the notes no more.
    assert!(all.notes.iter().all(|note| note.text.is_none() && all.items[note.at_end.unwrap()].place == note.place));
    // Where each chapter begins to count anew, its name is over its own.
    let mut design = at_end(json!({}));
    design.notes.again = 1.into();
    let here = at_ends(&read_in(&book(), &design, STYLE));
    let of = |name: &str| format!("notes-name: {name}");
    let one = |words: &str| format!("endnote: {words}");
    assert_eq!(
        here[0][1..],
        [
            title.to_owned(),
            of("One"),
            one("1. Note 0."),
            one("2. The second in One."),
            one("3. Note 1."),
            of("Two"),
            one("1. Note 2."),
            of("Three"),
            one("1. Note 3.")
        ]
    );
    // At the end of each chapter there is but one counting, and no name.
    design.notes.ends = 1.into();
    let here = at_ends(&read_in(&book(), &design, STYLE));
    assert_eq!(here.len(), 3);
    assert_eq!(here[0][1..], [title.to_owned(), one("1. Note 0."), one("2. The second in One."), one("3. Note 1.")]);
    assert!(here.iter().all(|of| of[1] == title && !of.iter().any(|words| words.starts_with("notes-name"))));
}

#[test]
fn what_closes_a_document_comes_after_its_notes_where_it_calls_none() {
    let ends = |written: &str, ends_: Value, calling: &[&str]| {
        let mut doc = tree(written, |_| vec![]);
        for of in doc.sections.iter_mut().filter(|of| of.as_.as_deref() == Some("bibliography")) {
            of.made = Some(Default::default());
        }
        let design: Design = serde_json::from_value(json!({
            "levels": ["part", "chapter", "section"],
            "notes": {"at": "end", "ends": ends_}
        }))
        .unwrap();
        let row = in_order(&doc, &design);
        let (settled, _) = super::carried::settle(&row, &design, &Default::default(), &[]);
        let name = |n: usize| row.get(n).map_or("the end", |s| s.element.unwrap());
        let calls = |s: &super::order::Stretch| calling.contains(&s.element.unwrap());
        let of = |end: End| format!("{} before {}", end.of.map_or("all", name), name(end.at));
        ends(&row, &settled, &design, &calls).into_iter().map(of).collect::<Vec<_>>()
    };
    let last = "One\nTables : appendix\n  Under it\nWho : about-the-author\nWorks : bibliography\n";
    assert_eq!(ends(last, json!(0), &["One"]), ["all before Tables"]);
    // One that calls a note, if only in what stands under it, is before them with all that it holds.
    assert_eq!(ends(last, json!(0), &["One", "Under it"]), ["all before Who"]);
    assert_eq!(ends(last, json!(0), &["Works"]), ["all before the end"]);
    // An ordinary element last of all is before them.
    assert_eq!(ends("One\nWorks : bibliography\nTwo\n", json!(0), &["One"]), ["all before the end"]);
    // The bibliography of a chapter closes that, and one deeper in it does not.
    let within = "Before\nOne : chapter\n  In it\n  Its works : bibliography\nTwo : chapter\n  In that\n    Works : bibliography\n";
    let found = ends(within, json!("chapter"), &["In it"]);
    assert_eq!(found, ["Before before One", "One before Its works", "Two before the end"]);
    assert_eq!(ends(IN_PARTS, json!("part"), &[]).len(), 6);
    assert_eq!(ends("", json!(0), &[]), ["all before the end"]);
}

#[test]
fn what_the_writer_says_of_one_note_holds_and_it_is_counted_by_itself() {
    let blocks = || {
        vec![
            calls("As the others.", None),
            calls("Against them.", Some(NotePlace::End)),
            calls("As they are.", Some(NotePlace::Foot)),
            calls("Against them too.", Some(NotePlace::End)),
        ]
    };
    let doc = super::reading_tests::of(blocks());
    let read = read_in(&doc, &Design::plain(), STYLE);
    let words = ["endnote-apart: a. Against them.", "endnote-apart: b. Against them too."];
    assert_eq!(at_ends(&read), [["after It is saidb, and more is.", "notes-title: Notes", words[0], words[1]]]);
    let foot = |read: &Read| {
        let text = read.notes.iter().filter_map(|note| Some((note.style, note.text.as_ref()?)));
        text.map(|(style, text)| format!("{style}: {}", text.ready.text.replace('\u{a0}', " "))).collect::<Vec<_>>()
    };
    assert_eq!(foot(&read), ["note: 1 As the others.", "note: 2 As they are."]);
    // The other way about, and called by their lines those at the end have their signs all the same.
    let mut design = at_end(json!({}));
    super::reading_tests::call_by_lines(&mut design, 5);
    let read = read_in(&doc, &design, STYLE);
    assert_eq!(foot(&read), ["note-apart: 00 As they are."]);
    assert_eq!(
        at_ends(&read)[0][2..],
        ["endnote: 1. As the others.", "endnote: 2. Against them.", "endnote: 3. Against them too."]
    );
}

#[test]
fn nothing_is_printed_where_there_are_none_and_no_words_where_none_are_said() {
    let none = read_in(&super::reading_tests::of(vec![prose(9, 1)]), &at_end(json!({})), STYLE);
    assert!(at_ends(&none).is_empty() && none.elements.len() == 1);
    let mut design = at_end(json!({}));
    design.notes.title = String::new();
    let read = read_in(&super::reading_tests::of(vec![calls("One.", None)]), &design, STYLE);
    assert_eq!(at_ends(&read), [["after It is said1, and more is.", "endnote: 1. One."]]);
    // One with nothing in it is none.
    let empty = super::reading_tests::of(vec![para(vec![
        text("As"),
        Inline::Footnote { content: vec![text(" ")], place: None },
    ])]);
    let mut design = at_end(json!({}));
    design.styles.get_mut("endnote").unwrap().insert("numbered".into(), false.into());
    assert!(at_ends(&read_in(&empty, &design, STYLE)).is_empty());
}

fn at(element: &str, steps: &[Step]) -> Place {
    Place { element: Some(element.into()), steps: steps.to_vec() }
}

/// On which page each note stands, by its place.
fn page_of(book: &Book, place: &Place) -> usize {
    map::find(book, &Spot { place: place.clone(), at: 0 }, 1).unwrap().page
}

#[test]
fn a_note_at_the_end_is_found_and_taken_and_adjusted_as_one_at_the_foot() {
    let mut doc = book();
    doc.sections[0].blocks.push(prose(300, 2));
    let design = {
        let mut design = small(240.0, 300.0, json!({}));
        design.notes.at = NotePlace::End;
        design.notes.again = 1.into();
        design
    };
    let book = Book::new(read_in(&doc, &design, STYLE), design.clone());
    maps_are_right(&doc, &book);
    looks_are_told(&book);
    look_at(&book.flow, &book.pages, &design, "ends");
    let note = at("Two", &[Step::Block(0), Step::Note(10)]);
    let called = page_of(&book, &at("Two", &[Step::Block(0)]));
    let page = page_of(&book, &note);
    assert!(called < page, "{called} {page}");
    let things = map::map(&book, page - 1).boxes.into_iter().flat_map(|of| of.things).collect::<Vec<_>>();
    let kinds: Vec<(Kind, &str)> = things.iter().map(|of| (of.kind, of.style.as_str())).collect();
    assert_eq!(kinds[..3], [(Kind::Text, "notes-title"), (Kind::Text, "notes-name"), (Kind::Note, "endnote")]);
    assert_eq!(things[0].place, Place { element: None, steps: vec![Step::Made(0)] });
    assert!(things.iter().any(|of| of.place == note));
    // The sign leads there, and the sign before it back.
    let ask = |kind, place: &Place, at: u32, to: Option<u32>| {
        let style = if kind == Kind::Note { "endnote" } else { "text" };
        let spot = Spot { place: place.clone(), at };
        map::look(&book, &Asked { kind, style: style.into(), spot, letter: true, to, cell: None }).unwrap()
    };
    let there = |leads: Option<Leads>| match leads {
        Some(Leads::There { spot, at }) => (spot, at.page),
        of => panic!("{of:?}"),
    };
    let text = at("Two", &[Step::Block(0)]);
    assert_eq!(there(ask(Kind::Text, &text, 10, None).leads), (Spot { place: note.clone(), at: 0 }, page));
    assert_eq!(there(ask(Kind::Note, &note, 0, Some(0)).leads), (Spot { place: text, at: 10 }, called));
    assert_eq!(ask(Kind::Note, &note, 0, None).path, None, "a word that looks as its text");
    let links: usize = pressed(&book.flow, &book.pages, &book.running).iter().map(Vec::len).sum();
    assert_eq!(links, 2 * book.flow.read.notes.len());
    // Adjusted by its place, and asleep where that is gone.
    let one = |steps: &Place| {
        json!({"id": "a", "element": "Two", "on": "paragraph", "said": {"size": 20},
            "from": {"steps": steps.steps, "at": 0}, "to": {"steps": steps.steps, "at": 3}})
    };
    let nearer = Nearer { adjusted: vec![serde_json::from_value(one(&note)).unwrap()], ..Default::default() };
    let read = read_whole(&doc, &design, &nearer, STYLE, None);
    let item = read.notes.iter().find(|of| of.place == note).unwrap().at_end.unwrap();
    let What::Text(of) = &read.items[item].what else { panic!() };
    assert!(of.ready.look.size == 20.0 && read.asleep.is_empty());
}

/// The notes at the end of a document are in its contents, where they stand, and have the pages its design gives
/// them as a part named `notes`: so a book can open them as it opens a chapter.
#[test]
fn the_notes_at_the_end_are_in_the_contents_and_have_pages_of_their_own() {
    let written = "Contents : contents\nOne\n  In it\nTwo\nThree\nMore of it : appendix\nWorks : bibliography\n";
    let doc = tree(written, |n| match n {
        1..5 => vec![calls(&format!("Note {n}."), None)],
        5 => vec![para(vec![text("The tables")])],
        0 => vec![],
        _ => vec![para(vec![text("A work")])],
    });
    let doc = with_number(&doc);
    let mut design = at_end(json!({"uses": {"notes": {"page": "opening", "then": ["text"]}}}));
    say(&mut design, json!({"boxes": {"number": shows("page-number", json!({"foot": -12}))}}));
    design.pages.insert("opening".into(), serde_json::from_value(json!({"top": 60})).unwrap());
    let read = read_in(&doc, &design, STYLE);
    let listed: Vec<String> = row(&read).into_iter().filter(|line| line.starts_with("contents")).collect();
    let names: Vec<&str> =
        listed.iter().map(|line| line.split(": ").nth(1).unwrap().split('\t').next().unwrap()).collect();
    assert_eq!(names, ["One", "In it", "Two", "Three", "Notes", "A\u{2002}More of it", "Works"], "{listed:?}");
    let notes = read.elements.iter().position(|e| e.notes).unwrap();
    assert!(read.elements[notes].pages.is_some());
    let book = Book::new(read, design.clone());
    let first = book.pages.iter().position(|page| page.on == Some(notes)).unwrap();
    assert!(book.pages[first].opens && book.pages[first].design.as_deref() == Some("opening"));
    // What the entry leads to is that page.
    let leads = crate::set::leads::Where::of(&book.flow, &book.pages);
    assert_eq!(leads.page(&super::ready::To::Element(notes)), Some(first));
}

#[test]
fn a_page_of_notes_stands_under_their_name_and_not_under_the_last_chapter() {
    let mut design = small(200.0, 200.0, json!({}));
    // Where an element begins is said of what it is, and no more of the style of its name.
    let page = || serde_json::from_value(json!({"begins": "page"})).unwrap();
    for of in ["level-1", "level-2", "appendix", "bibliography", "notes"] {
        design.uses.insert(of.into(), page());
    }
    design.notes.at = NotePlace::End;
    let heads = |design: &Design| {
        let read = read_in(&book(), design, STYLE);
        let book = Book::new(read, design.clone());
        assert_eq!(running::of(&book.flow, &book.pages, design), book.running);
        let name = |n: Option<usize>| n.map_or("-", |n| book.flow.read.elements[n].name.as_str()).to_owned();
        let of = |r: &crate::set::running::Running| format!("{} / {}", name(r.under[0]), name(r.under[1]));
        let mut all: Vec<String> = book.running.iter().map(of).collect();
        all.dedup();
        all
    };
    assert_eq!(
        heads(&design),
        ["One / -", "One / In it", "Two / -", "Three / -", "Notes / -", "More of it / -", "Works / -"]
    );
    design.notes.ends = 1.into();
    assert_eq!(
        heads(&design),
        [
            "One / -",
            "One / In it",
            "One / Notes",
            "Two / -",
            "Two / Notes",
            "Three / -",
            "Three / Notes",
            "More of it / -",
            "Works / -"
        ]
    );
}

#[test]
fn the_notes_of_a_text_in_a_box_stand_at_the_end_of_that_in_its_letters() {
    let mut design = small(240.0, 300.0, json!({"heading-1": {"begins": "text"}}));
    let aside = json!({"carries": {"element": "a"}, "foot": 0, "style": {"size": 5, "lineSpacing": 6}});
    say(&mut design, json!({"boxes": {"aside": aside}}));
    design.notes.at = NotePlace::End;
    let mut doc = super::reading_tests::of(vec![calls("In the text.", None)]);
    doc.sections.push(section("a", 2, "", vec![calls("In the box.", None)]));
    doc.sections.push(section("b", 1, "Second", vec![prose(8, 1)]));
    let read = read_in(&doc, &design, STYLE);
    let of = |item: &super::reading::Item| match &item.what {
        What::Text(text) if item.note.is_some() => {
            Some((item.lane == super::reading::Lane::Text, text.ready.look.size))
        }
        _ => None,
    };
    let usual = design.look(&design.paragraph("endnote", 0, &[])).size;
    assert_eq!(read.items.iter().filter_map(of).collect::<Vec<_>>(), [(false, 5.0), (true, usual)]);
}

#[test]
fn the_note_of_a_citation_stands_at_the_end_as_one_that_was_written() {
    let cited = para(vec![text("As was said"), cite("r1", Some("5")), text(" of it.")]);
    let mut doc = super::reading_tests::of(vec![cited, calls("Written.", None)]);
    let nagy = "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}";
    doc.references = vec![reference("r1", "nagy1979", nagy)];
    let mut design = small(300.0, 400.0, json!({}));
    design.notes.at = NotePlace::End;
    let read = read_in(&doc, &design, "chicago-notes-bibliography");
    let all = at_ends(&read);
    assert!(all[0][2].starts_with("endnote: 1. Gregory Nagy") && all[0][3] == "endnote: 2. Written.", "{all:?}");
    let book = Book::new(read, design);
    maps_are_right(&doc, &book);
    // It is of the citation, and a letter of that is found in the text.
    let place = at("e1", &[Step::Block(0)]);
    assert_eq!(page_of(&book, &place), 1);
    let on = source::all_put(&book.pages).filter(|at| matches!(at.put.what, Stands::Line(_)));
    let made =
        on.filter_map(|at| source::source_of(&book.flow, at.put.of)).find(|source| source.made.is_some()).unwrap();
    assert_eq!((made.place, made.made, made.style), (place, Some(11), "endnote"));
    assert!(source::all_put(&book.pages).all(|at| !matches!(at.put.of, Of::Note { .. })));
}

#[test]
fn the_title_over_the_notes_is_as_large_as_the_name_it_is_like() {
    let size = |styles: Value| {
        let read = read_in(&book(), &at_end(json!({"styles": styles})), STYLE);
        let title = read.items.iter().find(|item| item.style.starts_with("notes-title")).unwrap();
        let What::Text(text) = &title.what else { panic!() };
        text.ready.look.size
    };
    // As a heading as deep as it stands, and as the name of the first level where it is said to be as that.
    let first = json!({"notes-title": {"based": "heading-1", "numbered": false}});
    assert_eq!(size(first), size(json!({})));
}

/// A note that is called in a note to oneself is printed nowhere, and has no notes stand at the end: none are listed.
#[test]
fn a_note_in_a_note_to_oneself_has_no_notes_at_the_end() {
    let draft = |words: &str| {
        let Block::Paragraph { content, .. } = calls(words, None) else { panic!() };
        kind("draft", content)
    };
    let doc = tree("Contents : contents\nOne\nTwo", |n| match n {
        1 => vec![draft("Not this."), para(vec![text("The owl")])],
        2 => vec![calls("This.", None)],
        _ => vec![],
    });
    let listed = |doc: &Document| {
        let read = read_in(doc, &at_end(json!({})), STYLE);
        let of = read.items.iter().filter(|item| item.kind == "contents");
        let to = |item: &super::reading::Item| {
            let What::Text(text) = &item.what else { panic!() };
            let To::Element(to) = text.ready.links[0].1 else { panic!() };
            read.elements.get(to).map(|element| element.name.clone())
        };
        of.map(to).collect::<Vec<_>>()
    };
    let names = |of: &[&str]| of.iter().map(|name| Some((*name).to_owned())).collect::<Vec<_>>();
    assert_eq!(listed(&doc), names(&["One", "Two", "Notes"]));
    let mut none = doc.clone();
    none.sections[1].blocks.clear();
    assert_eq!(listed(&none), names(&["One", "Two"]));
}
