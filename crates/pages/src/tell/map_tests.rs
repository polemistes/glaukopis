use std::collections::HashMap;

use serde_json::{Value, json};

use super::map::*;
use crate::page_tests::STYLE;
use crate::read::design::{Design, NUMBER_MARGIN, NUMBER_TEXT};
use crate::read::order::in_order;
use crate::read::reading::{Place, Step};
use crate::read::reading_tests::{call_by_lines, of, read_in, section, shows, with_boxed, with_number, written_at};
use crate::read::ready::{Came, Ready};
use crate::read::shapes::Shape;
use crate::set::book::Book;
use crate::set::feet_tests::note;
use crate::set::figure_tests::shot;
use crate::set::flow_tests::{prose, say, small};
use crate::set::source::{Kind, Spot};
use glaukopis_document::fixtures::{cite, kind, mark, marked, para, reference, text};
use glaukopis_document::numberings::NumberPosition;
use glaukopis_document::{Block, Document, Inline, Stand};

/// What a thing in the text is told by, where its letters are gone through.
const THING: u16 = 0xfffc;

/// What was written, as the places in it are counted.
fn units(line: &[Inline]) -> Vec<u16> {
    let of = |inline: &Inline| match inline {
        Inline::Text { text, .. } => text.encode_utf16().collect(),
        _ => vec![THING],
    };
    line.iter().flat_map(of).collect()
}

/// The same of a paragraph that the program made, whose letters are its own: each stands where it says that it came from.
fn units_of_made(ready: &Ready) -> Vec<u16> {
    let mut out: Vec<u16> = Vec::new();
    for (at, c) in ready.text.char_indices() {
        let (from, to, came) = ready.came(at..at + c.len_utf8());
        out.resize(out.len().max(to as usize), THING);
        if came == Came::Letters {
            let mut units = [0; 2];
            out[from as usize..to as usize].copy_from_slice(c.encode_utf16(&mut units));
        }
    }
    out
}

/// Holds of the maps of all pages that every letter of the text that is
/// printed is in a word, once; that the place a word says gives that word back;
/// and that all that is told of a thing stands within it.
pub(crate) fn maps_are_right(doc: &Document, book: &Book) {
    let row = in_order(doc, &book.design);
    // Of every text, as it is printed: how often each of its places is in a word.
    let mut come: HashMap<Place, (Vec<u16>, Vec<u32>)> = HashMap::new();
    let mut printed: HashMap<Place, &str> = HashMap::new();
    let mut made: HashMap<Place, &Ready> = HashMap::new();
    book.flow.read.each_text(&mut |place, text| {
        printed.insert(place.clone(), text.ready.text.as_str());
        made.insert(place.clone(), &*text.ready);
    });
    for n in 0..book.pages.len() {
        let map = map(book, n);
        assert_eq!(map.number, n + 1);
        for of in &map.boxes {
            assert!(!matches!(of.carries.as_str(), "words" | "nothing") || of.things.is_empty());
            for thing in &of.things {
                let here = format!("{:?} in {} on {}", thing.place, of.name, map.number);
                assert!(thing.width > 0.0 && thing.height > 0.0, "{here}: {thing:?}");
                let is_text = !matches!(thing.kind, Kind::Picture | Kind::Formula | Kind::Table);
                assert_eq!(thing.lines.is_some(), is_text, "{here}");
                assert_eq!(thing.cells.is_some(), thing.kind == Kind::Table, "{here}");
                for cell in thing.cells.iter().flatten() {
                    let within = |at: f64, long: f64, from: f64, all: f64| {
                        at > from - 0.03 && long > 0.0 && at + long < from + all + 0.03
                    };
                    assert!(within(cell.x, cell.width, thing.x, thing.width), "{here}: {cell:?} of {thing:?}");
                    assert!(within(cell.y, cell.height, thing.y, thing.height), "{here}: {cell:?} of {thing:?}");
                }
                // What is in a cell comes after its table, and stands in that cell.
                if let Some(at) = thing.place.steps.iter().rposition(|step| matches!(step, Step::Cell(..)))
                    && (thing.kind == Kind::Text || (thing.kind == Kind::Picture && thing.turn == 0.0))
                {
                    let parts = of.things.iter().filter(|of| of.place.steps == thing.place.steps[..at]);
                    let Step::Cell(row, nth) = thing.place.steps[at] else { unreachable!() };
                    let of_table = |of: &'_ MapThing| (of.x + of.width / 2.0, of.y + of.height / 2.0);
                    let cells = parts.flat_map(|of| of.cells.iter().flatten().map(move |cell| (of, cell)));
                    let cells = cells.filter(|(_, cell)| cell.at == (row, nth));
                    // Where both stand sideways, each is told of as if it were turned about its own middle.
                    let has = |(table, cell): (&MapThing, &MapCell)| {
                        assert_eq!(table.turn, thing.turn, "{here}");
                        let (about, own) = (of_table(table), of_table(thing));
                        let y =
                            if thing.turn == 0.0 { thing.y } else { about.1 + own.0 - about.0 - thing.height / 2.0 };
                        // An image is no wider than its cell; what is written may have a word that is. Where a cell is
                        // narrower than what it is set in by, an image has a point, and may stand past it.
                        let across = thing.x > cell.x - 0.1 && thing.x + thing.width < cell.x + cell.width + 0.1;
                        let across = across || thing.kind == Kind::Text || (cell.width < 15.0 && thing.width <= 1.0);
                        across && y > cell.y - 0.1 && y + thing.height < cell.y + cell.height + 0.1
                    };
                    // An image that was taken out of its cell stands in a box of its own, with its caption.
                    let is_out = of.carries == "figure";
                    assert!(is_out || cells.clone().any(has), "{here}: {thing:?} in {:?}", cells.collect::<Vec<_>>());
                }
                let Some(lines) = &thing.lines else { continue };
                assert!(!lines.is_empty(), "{here}");
                for line in lines {
                    let within = |a: f64, b: f64, x: f64, width: f64| x >= a - 0.03 && x + width <= b + 0.03;
                    let (right, foot) = (thing.x + thing.width, thing.y + thing.height);
                    assert!(within(thing.x, right, line.x, line.width), "{here}: {line:?} of {thing:?}");
                    assert!(within(thing.y, foot, line.y, line.height), "{here}: {line:?} of {thing:?}");
                    assert!(within(line.y, line.y + line.height, line.base, 0.0), "{here}: {line:?}");
                    let mut before = f64::NEG_INFINITY;
                    for &(x, width, ..) in &line.words {
                        assert!(within(line.x, line.x + line.width, x, width), "{here}: {x} {width} in {line:?}");
                        assert!(x >= before - 0.03 && width > 0.0, "{here}: {line:?}");
                        before = x + width;
                    }
                }
                // What the program made is no text of the writer's.
                if thing.style == "line-margin" || is_made(&thing.place) {
                    continue;
                }
                let (written, seen) = come.entry(thing.place.clone()).or_insert_with(|| {
                    let is_made = thing.place.steps.iter().any(|step| matches!(step, Step::Made(_)));
                    let written =
                        if is_made { units_of_made(made[&thing.place]) } else { units(written_at(&row, &thing.place)) };
                    let none = vec![0; written.len()];
                    (written, none)
                });
                for &(.., from, to) in lines.iter().flat_map(|line| &line.words) {
                    let (from, to) = (from as usize, to as usize);
                    assert!(from <= to && to <= written.len(), "{here}: {from} {to} of {}", written.len());
                    seen[from..to].iter_mut().for_each(|n| *n += 1);
                    let word = &written[from..to];
                    if word.is_empty() || word == [THING] {
                        continue;
                    }
                    // What stands within a word is nothing that is printed, as a note whose sign is not.
                    let ready = made[&thing.place];
                    let is_printed = |at: usize| {
                        ready.text.char_indices().any(|(n, c)| {
                            let (from, _, came) = ready.came(n..n + c.len_utf8());
                            came == Came::Thing && from as usize == at
                        })
                    };
                    for at in (from..to).filter(|&at| written[at] == THING) {
                        let all = String::from_utf16_lossy(written);
                        assert!(!is_printed(at), "{here}: a thing and more in one word: {from} to {to} of {all:?}");
                    }
                    let word: Vec<u16> = word.iter().copied().filter(|unit| *unit != THING).collect();
                    let word = &word[..];
                    let word = String::from_utf16(word).expect("no letter is cut in two");
                    assert!(!word.contains(char::is_whitespace), "{here}: {word:?}");
                }
            }
        }
    }
    let mut letters = 0;
    // The head of a table stands again on every page that the table goes on to.
    let stands_again = |place: &Place| place.steps.iter().any(|step| matches!(step, Step::Cell(0, _)));
    // A row divided in a room wider than the column it goes on in begins again there, whole.
    let begun_again = |place: &Place| place.steps.iter().any(|step| matches!(step, Step::Cell(..)));
    for (place, text) in printed.into_iter().filter(|(place, _)| !is_made(place)) {
        // What a box had no room for is left out, which it says, and in no map; nor is what no box is made for yet.
        let elements = &book.flow.read.elements;
        let element = elements.iter().position(|e| e.id == place.element);
        let left = element.is_some_and(|e| crate::page_tests::may_be_left_out(&book.flow, &book.pages, e));
        let same = element.is_some_and(|e| crate::page_tests::is_the_same(&book.flow, e));
        let Some((written, seen)) = come.get(&place) else {
            let made = book.flow.read.notes.iter().any(|note| note.made && note.place == place);
            assert!(made || left, "{place:?} is in no map");
            continue;
        };
        for (at, unit) in written.iter().enumerate() {
            let is_space = char::from_u32(u32::from(*unit)).is_some_and(|c| c.is_whitespace() || c == '\u{ad}');
            if !is_space && *unit != THING {
                letters += 1;
                let once = seen[at] == 1 || (seen[at] == 0 && left);
                let again = (seen[at] > 1 && stands_again(&place)) || (seen[at] == 2 && begun_again(&place));
                assert!(once || again || same, "{at} of {place:?}: {text}");
            }
        }
    }
    assert!(letters > 0 || doc.sections.is_empty());
}

/// It is a text that the program makes, as the words over the notes at the end.
/// What stands at no place in what was written: what is made, and the lines that a box prints itself.
fn is_made(place: &Place) -> bool {
    matches!(place.steps.last(), Some(Step::Made(_) | Step::Onward(_)))
}

/// The pages with what their maps say drawn over them, to be looked at: `GLAUKOPIS_MAPS=<folder>` says where they are put.
pub(crate) fn look_at_maps(book: &Book, name: &str) {
    let Some(folder) = std::env::var_os("GLAUKOPIS_MAPS").map(std::path::PathBuf::from) else { return };
    std::fs::create_dir_all(&folder).unwrap();
    for n in 0..book.pages.len().min(12) {
        let mut over = String::new();
        let mut room = |of: [f64; 4], turn: (f64, f64, f64), colour: &str, fill: bool| {
            let [x, y, width, height] = of;
            let (turn, cx, cy) = turn;
            let fill = if fill { "fill-opacity=\"0.25\"" } else { "fill=\"none\"" };
            over.push_str(&format!(
                "<rect x=\"{x}\" y=\"{y}\" width=\"{width}\" height=\"{height}\" stroke=\"{colour}\" stroke-width=\"0.4\" {fill} style=\"fill: {}\" transform=\"rotate({turn} {cx} {cy})\"/>",
                if fill.contains("none") { "none" } else { colour }
            ));
        };
        for of in map(book, n).boxes {
            let about = |x: f64, y: f64, width: f64, height: f64, turn: f64| (turn, x + width / 2.0, y + height / 2.0);
            let box_turn = about(of.x, of.y, of.width, of.height, of.turn);
            room([of.x, of.y, of.width, of.height], box_turn, "#d02020", false);
            for thing in of.things {
                let MapThing { x, y, width, height, turn, .. } = thing;
                let turn = if turn == 0.0 { box_turn } else { about(x, y, width, height, turn) };
                room([x, y, width, height], turn, "#2060d0", false);
                for line in thing.lines.iter().flatten() {
                    for (n, word) in line.words.iter().enumerate() {
                        let colour = if n % 2 == 0 { "#20a040" } else { "#e0a000" };
                        room([word.0, line.y, word.1, line.height], turn, colour, true);
                    }
                }
            }
        }
        // Some of them are in `tests/page-maps/`, on which the window's way inwards is tried.
        std::fs::write(folder.join(format!("{name}-{}.json", n + 1)), serde_json::to_string(&map(book, n)).unwrap())
            .unwrap();
        let svg = super::drawing::svg(&book.flow, &book.pages[n], &book.running[n]);
        let svg = svg.replace("</svg>", &format!("{over}</svg>"));
        std::fs::write(folder.join(format!("{name}-{}.svg", n + 1)), svg).unwrap();
    }
}

/// Every text that stands on the pages says how it is set, and every word and every small sign of it.
pub(crate) fn looks_are_told(book: &Book) {
    for of in (0..book.pages.len()).flat_map(|n| map(book, n).boxes) {
        for MapThing { kind, place, style, lines, signs, numbers, .. } in of.things {
            for number in numbers.iter().filter(|number| number.printed.is_some()) {
                let in_text = number.position == NumberPosition::Text;
                let style = if in_text { NUMBER_TEXT } else { NUMBER_MARGIN };
                let spot = Spot { place: place.clone(), at: number.at };
                let asked = Asked { kind, style: style.into(), spot, letter: false, to: None, cell: None };
                let told = look(book, &asked).unwrap_or_else(|| panic!("{number:?} of {place:?} is not told of"));
                assert_eq!(told.path, Some(format!("styles/{style}")));
                assert!(number.line < lines.as_ref().unwrap().len() as u32 && number.width > 0.0, "{number:?}");
            }
            for sign in &signs {
                // A note that was made of a citation is known by where that stands.
                let cited = kind == Kind::Note && !matches!(place.steps.last(), Some(Step::Note(_)));
                let at = if cited { lines.as_ref().unwrap()[0].words[0].2 } else { sign.from };
                let spot = Spot { place: place.clone(), at };
                let asked = Asked { kind, style: sign.style.clone(), spot, letter: false, to: None, cell: None };
                let told = look(book, &asked).unwrap_or_else(|| panic!("{sign:?} of {place:?} is not told of"));
                assert_eq!(told.path, Some(format!("styles/{}", sign.style)));
                for &(line, from, to) in &sign.on {
                    let words = &lines.as_ref().unwrap()[line as usize].words;
                    assert!(from < to && to as usize <= words.len(), "{sign:?} {words:?}");
                }
            }
            let ask = |at: u32, letter: bool| {
                let spot = Spot { place: place.clone(), at };
                look(book, &Asked { kind, style: style.clone(), spot, letter, to: None, cell: None })
            };
            let here = format!("{kind:?} {style} {place:?}");
            let words: Vec<u32> = lines.iter().flatten().flat_map(|line| &line.words).map(|word| word.2).collect();
            match kind {
                Kind::Picture | Kind::Formula => assert!(ask(0, false).is_some(), "{here}"),
                _ => {
                    let first = words.first().copied().unwrap_or_default();
                    let of_text = ask(first, false).unwrap_or_else(|| panic!("{here} is not told of"));
                    assert!(of_text.look().size > 0.0 && !of_text.look().font.family.starts_with('@'), "{here}");
                    assert!(words.iter().all(|at| ask(*at, true).is_some()), "{here}");
                }
            }
        }
    }
}

fn book(doc: &Document, design: &Design) -> Book {
    Book::new(read_in(doc, design, STYLE), design.clone())
}

fn at(element: &str, steps: &[Step]) -> Place {
    Place { element: Some(element.into()), steps: steps.to_vec() }
}

/// The words of a text on a page, each as it was written.
fn words(doc: &Document, book: &Book, place: &Place, page: usize) -> Vec<String> {
    let row = in_order(doc, &book.design);
    let written = units(written_at(&row, place));
    let map = map(book, page - 1);
    let things = map.boxes.iter().flat_map(|of| &of.things).filter(|thing| thing.place == *place);
    let lines = things.flat_map(|thing| thing.lines.iter().flatten());
    lines.flat_map(|line| &line.words).map(|w| String::from_utf16_lossy(&written[w.2 as usize..w.3 as usize])).collect()
}

#[test]
fn a_word_leads_back_to_what_was_written_however_it_is_printed() {
    let mut doc = of(vec![
        para(vec![
            marked("An  office", &["smallcaps"]),
            text(" of straße and "),
            marked("Straße", &["smallcaps"]),
            text(", said "),
            Inline::Text { text: "owl".into(), marks: [("kind".to_owned(), json!({"name": "mention"}))].into() },
            text("—so—well-known."),
        ]),
        para(vec![text("Before "), text("שלום עולם"), text(" and after.")]),
        para(vec![text("One"), note(4, 1), text(", two.")]),
        kind("item", vec![text("An item")]),
    ]);
    doc.sections[0].heading = Some(vec![text("A Name")]);
    let design = small(300.0, 400.0, json!({"smallcaps": {"caps": "upper"}, "heading": {"numbered": true}}));
    let book = book(&doc, &design);
    maps_are_right(&doc, &book);
    let said = |steps: &[Step]| words(&doc, &book, &at("e1", steps), 1);
    let first = said(&[Step::Block(0)]);
    assert_eq!(
        first,
        ["An", "office", "of", "straße", "and", "Straße,", "said", "owl—", "so—", "well-", "known."],
        "{first:?}"
    );
    // From left to right, as they are seen.
    assert_eq!(said(&[Step::Block(1)]), ["Before", "עולם", "שלום", "and", "after."]);
    // The sign of a note is a thing of its own, and the note has its own sign before it.
    let noted = said(&[Step::Block(2)]);
    assert_eq!(noted, ["One", "\u{fffc}", ",", "two."]);
    assert_eq!(said(&[Step::Block(2), Step::Note(3)])[0], "", "the sign of the note, which leads to it");
    assert_eq!(said(&[Step::Block(3)])[..2], ["", "An"]);
    assert_eq!(said(&[Step::Name])[..2], ["", "A"]);
}

/// The things of a page of a kind, in all its boxes.
fn things(book: &Book, page: usize, kind: Kind) -> Vec<MapThing> {
    let all = map(book, page - 1).boxes.into_iter().flat_map(|of| of.things);
    all.filter(|thing| thing.kind == kind).collect()
}

#[test]
fn both_halves_of_a_word_that_is_divided_lead_back_to_it() {
    let doc = of(vec![para(vec![text(&"considerable misunderstanding notwithstanding ".repeat(8))])]);
    let book = book(&doc, &small(150.0, 400.0, json!({})));
    maps_are_right(&doc, &book);
    let all = things(&book, 1, Kind::Text);
    let lines = all.iter().find(|thing| thing.place == at("e1", &[Step::Block(0)])).unwrap().lines.as_ref().unwrap();
    let mut divided = 0;
    for two in lines.windows(2) {
        let (first, second) = (two[0].words.last().unwrap(), &two[1].words[0]);
        if first.3 == second.2 {
            divided += 1;
            // The hyphen is with the half that has it.
            assert!((first.0 + first.1 - two[0].x - two[0].width).abs() < 0.02, "{first:?} {:?}", two[0]);
        }
    }
    assert!(divided > 1, "{lines:?}");
}

#[test]
fn a_large_first_letter_is_of_the_first_word_and_a_sign_leads_to_its_paragraph() {
    let doc = of(vec![
        para(vec![text("Once there was nothing more to say of it than this, and it was said again and again.")]),
        kind("item", vec![text("An item of a list.")]),
        kind("item", vec![]),
    ]);
    let styles =
        json!({"text-after-heading-1": {"dropLines": 2}, "item": {"sign": "–", "signApart": true, "indentStart": 20}});
    let book = book(&doc, &small(160.0, 400.0, styles));
    maps_are_right(&doc, &book);
    let all = things(&book, 1, Kind::Text);
    let of = |n: u32| all.iter().find(|thing| thing.place == at("e1", &[Step::Block(n)])).unwrap();
    let lines = of(0).lines.as_ref().unwrap();
    let (first, second) = (lines[0].words[0], lines[1].words[0]);
    assert_eq!((first.2, first.3), (0, 4), "{lines:?}");
    assert!(first.0 < second.0 - 5.0 && first.0 + first.1 > second.0, "{first:?} {second:?}");
    let item = of(1);
    let [sign, word, ..] = item.lines.as_ref().unwrap()[0].words[..] else { panic!("{item:?}") };
    assert_eq!((sign.2, sign.3, word.2, word.3, item.style.as_str()), (0, 0, 0, 2, "item"));
    assert!(item.x <= sign.0 && sign.0 + sign.1 < word.0);
    // One that nothing is written in is there by its sign.
    assert_eq!(of(2).lines.as_ref().unwrap()[0].words.len(), 1);
}

#[test]
fn pictures_stand_where_they_are_drawn_each_with_what_is_said_of_it() {
    let row = Block::Row { items: vec![shot(100, None, None, "The one."), shot(100, None, None, "The other.")] };
    let doc = of(vec![prose(12, 0), row, shot(50, Some(Stand::Right), None, "")]);
    let doc = with_boxed(&doc, &[("look", "Look")]);
    let mut design = small(300.0, 400.0, json!({"figure": {"turn": 10}}));
    let turned = json!({"width": 360, "outer": 80, "boxes": {
        "words": shows("look", json!({"outer": -70, "width": 60, "top": 0})),
        "nothing": {"carries": "nothing", "outer": -70, "width": 60, "top": 100, "height": 4, "turn": 30}
    }});
    say(&mut design, turned);
    let book = book(&doc, &design);
    maps_are_right(&doc, &book);
    let places = |kind: Kind| things(&book, 1, kind).into_iter().map(|of| of.place).collect::<Vec<_>>();
    let pictures = [&[Step::Block(1), Step::Of(0)][..], &[Step::Block(1), Step::Of(2)], &[Step::Block(2)]];
    assert_eq!(places(Kind::Picture), pictures.map(|steps| at("e1", steps)));
    // The caption of each stands after it in the row.
    let captions = || things(&book, 1, Kind::Text).into_iter().filter(|of| of.style == "caption");
    let said = [1, 3].map(|n| at("e1", &[Step::Block(1), Step::Of(n)]));
    assert_eq!(captions().map(|of| of.place).collect::<Vec<_>>(), said);
    assert!(things(&book, 1, Kind::Picture).iter().all(|of| of.turn == 10.0 && of.style == "figure"));
    assert!(captions().all(|of| of.turn == 0.0));
    let boxes = map(&book, 0).boxes;
    let carries: Vec<(&str, &str, f64)> = boxes.iter().map(|b| (&*b.name, &*b.carries, b.turn)).collect();
    assert_eq!(carries, [("nothing", "nothing", 30.0), ("text", "text", 0.0), ("words", "element", 0.0)]);
}

#[test]
fn words_in_the_margin_lead_to_the_line_they_stand_beside() {
    let line = |margin: &'static str, words: &str| kind("line", vec![mark().margin(margin).done(), text(words)]);
    let doc = of(vec![line("sic", "Sing, goddess, the anger"), kind("line", vec![text("of Peleus’ son Achilles")])]);
    let mut design = small(220.0, 300.0, json!({}));
    say(&mut design, json!({"outer": 90, "width": 330}));
    let book = book(&doc, &design);
    maps_are_right(&doc, &book);
    let all = things(&book, 1, Kind::Text);
    let beside: Vec<&MapThing> = all.iter().filter(|thing| thing.style == "line-margin").collect();
    assert_eq!(beside.len(), 1, "{all:?}");
    assert_eq!(beside[0].place, at("e1", &[Step::Block(0)]));
    let words = &beside[0].lines.as_ref().unwrap()[0].words;
    assert_eq!((words.len(), words[0].2, words[0].3), (1, 1, 1));
}

#[test]
fn a_citation_is_one_thing_in_all_its_words_and_its_note_is_of_it() {
    let mut doc = of(vec![para(vec![text("As was said "), cite("r1", Some("5")), text(" of it.")])]);
    let nagy = "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}";
    doc.references = vec![reference("r1", "nagy1979", nagy)];
    let design = small(400.0, 400.0, json!({}));
    let place = at("e1", &[Step::Block(0)]);
    let cited = |book: &Book, kind: Kind| {
        let all = things(book, 1, kind);
        let words = all.iter().filter(|thing| thing.place == place).flat_map(|thing| thing.lines.iter().flatten());
        words.flat_map(|line| &line.words).filter(|word| (word.2, word.3) == (12, 13)).count()
    };
    let in_text = book(&doc, &design);
    maps_are_right(&doc, &in_text);
    assert_eq!(cited(&in_text, Kind::Text), 3, "Nagy 1979, 5");
    let read = read_in(&doc, &design, "chicago-notes-bibliography");
    let in_note = Book::new(read, design.clone());
    maps_are_right(&doc, &in_note);
    assert_eq!(cited(&in_note, Kind::Text), 1, "the sign of the note");
    assert!(cited(&in_note, Kind::Note) > 5, "all of the note");
    // Its number is a sign of it all the same, and is told of by where the citation stands.
    looks_are_told(&in_note);
    let signs = things(&in_note, 1, Kind::Note).remove(0).signs;
    assert_eq!(signs, [MapSign { style: "note-sign".into(), from: 0, to: 0, on: vec![(0, 0, 1)] }]);
    // And the letter is found in the text, not in the note.
    let found = find(&in_note, &Spot { place: place.clone(), at: 12 }, 1).unwrap();
    assert!(found.y < 200.0 && found.height < 30.0, "{found:?}");

    // A full stop right after it, which the style puts before the sign, is a word of its own beside that.
    doc.sections[0].blocks = vec![para(vec![text("As was said "), cite("r1", Some("5")), text(".")])];
    let read = read_in(&doc, &design, "chicago-notes-bibliography");
    let in_note = Book::new(read, design);
    maps_are_right(&doc, &in_note);
    assert_eq!(cited(&in_note, Kind::Text), 1, "the sign of the note");
}

#[test]
fn a_letter_is_found_where_it_stands() {
    let mut doc = of((0..30).map(|n| prose(40 + n, n)).collect());
    doc.sections[0].blocks.insert(20, para(vec![text("Before it"), note(30, 3), text(" and  after.")]));
    doc.sections[0].blocks.insert(21, Block::Table(Default::default()));
    doc.sections.push(section("e2", 2, "Second", vec![shot(60, None, None, "It is said.")]));
    doc.sections.push(section("e3", 2, "", vec![]));
    doc.sections.push(section("e4", 3, "Under it", vec![prose(9, 1)]));
    let mut design = small(220.0, 300.0, json!({}));
    say(&mut design, json!({"outer": 100, "width": 340}));
    let aside =
        json!({"boxes": {"aside": {"carries": {"element": "e5"}, "outer": -80, "width": 70, "top": 40, "turn": 90}}});
    say(&mut design, aside);
    doc.sections.push(section("e5", 2, "", vec![para(vec![text("Turned")])]));
    let book = book(&doc, &design);
    maps_are_right(&doc, &book);

    // Every word of every map is found where it stands, by its first letter and its last.
    let mut words = 0;
    for n in 0..book.pages.len() {
        for of in map(&book, n).boxes {
            for thing in of.things.iter().filter(|thing| of.turn == 0.0 && thing.lines.is_some()) {
                for (line, word) in thing.lines.iter().flatten().flat_map(|l| l.words.iter().map(move |w| (l, w))) {
                    for at in [word.2, word.3.saturating_sub(1)] {
                        if word.2 == word.3 {
                            continue;
                        }
                        let found = find(&book, &Spot { place: thing.place.clone(), at }, 1).unwrap();
                        let there = Found { page: n + 1, x: word.0, y: line.y, width: word.1, height: line.height };
                        assert_eq!(found, there, "{at} of {:?}", thing.place);
                        words += 1;
                    }
                }
            }
        }
    }
    assert!(words > 2000, "{words}");

    let found =
        |element: &str, steps: &[Step], letter: u32| find(&book, &Spot { place: at(element, steps), at: letter }, 1);
    let paragraph = |n: u32, letter: u32| found("e1", &[Step::Block(n)], letter).unwrap();
    // The second of two spaces, of which one is printed, is where the next word begins; and past the end is the last.
    assert_eq!(paragraph(20, 15), paragraph(20, 16));
    assert_eq!(paragraph(20, 999), paragraph(20, 18));
    // A letter in a cell, and the table itself.
    let cell = found("e1", &[Step::Block(21), Step::Cell(0, 0), Step::Block(0)], 3).unwrap();
    let table = found("e1", &[Step::Block(21)], 0).unwrap();
    assert!(table.page == cell.page && table.y <= cell.y && cell.y + cell.height <= table.y + table.height);
    // A picture, what is said of it, and the note that is not there.
    let picture = found("e2", &[Step::Block(0)], 0).unwrap();
    assert!((picture.width - 132.0).abs() < 0.1, "{picture:?}");
    assert!(found("e2", &[Step::Block(1)], 0).unwrap().y > picture.y);
    assert_eq!(found("e1", &[Step::Block(20), Step::Note(3)], 5), Some(paragraph(20, 3)));
    // An element with nothing of its own begins with what is under it, and one that is not there is nowhere.
    let [over, under] = ["e3", "e4"].map(|id| found(id, &[Step::Name], 0).unwrap());
    assert_eq!((over.page, over.x, over.y), (under.page, under.x, under.y));
    assert_eq!(found("gone", &[Step::Name], 0), None);
    // In a box that is turned, what the word takes as it is seen.
    let turned = found("e5", &[Step::Block(0)], 0).unwrap();
    assert!(turned.height > turned.width * 2.0, "{turned:?}");
}

#[test]
fn a_letter_is_found_in_its_box_where_the_text_goes_from_one_in_front_to_one_behind_it() {
    let doc = of(vec![para(vec![text(&"some more words that go on ".repeat(20)), note(30, 3), text(" and after")])]);
    let mut design = small(220.0, 300.0, json!({}));
    let boxes = json!({
        "text": {"inner": 0, "width": 220, "top": 0, "height": 60, "order": 2, "textOrder": 1},
        "more": {"carries": "text", "inner": 0, "width": 220, "top": 100, "foot": 0, "order": 1, "textOrder": 2},
    });
    say(&mut design, json!({"boxes": boxes}));
    let book = book(&doc, &design);
    let mut boxes = Vec::new();
    for of in map(&book, 0).boxes {
        for thing in of.things.iter().filter(|thing| thing.place == at("e1", &[Step::Block(0)])) {
            for (line, word) in thing.lines.iter().flatten().flat_map(|l| l.words.iter().map(move |w| (l, w))) {
                let found = find(&book, &Spot { place: thing.place.clone(), at: word.2 }, 1).unwrap();
                assert_eq!((found.x, found.y), (word.0, line.y), "{} in {}", word.2, of.name);
                boxes.push(of.name.clone());
            }
        }
    }
    boxes.dedup();
    assert_eq!(boxes, ["more", "text"]);
}

#[test]
fn a_letter_that_is_printed_twice_is_found_at_the_page_that_is_read_or_after_it() {
    let once = |id: &str| section(id, 1, "A chapter", (0..12).map(|n| prose(50, n)).collect());
    let doc = Document { sections: vec![once("e1"), once("e2"), once("e1")], ..Default::default() };
    let book = book(&doc, &small(220.0, 300.0, json!({"heading-1": {"begins": "page"}})));
    let pages: Vec<usize> =
        (1..=book.pages.len()).filter(|&n| !words(&doc, &book, &at("e1", &[Step::Name]), n).is_empty()).collect();
    let [first, second] = pages[..] else { panic!("{pages:?}") };
    let from = |page: usize| find(&book, &Spot { place: at("e1", &[Step::Name]), at: 2 }, page).unwrap().page;
    assert_eq!(
        [from(1), from(first), from(first + 1), from(second), from(second + 1)],
        [first, first, second, second, first]
    );
}

#[test]
fn a_text_says_how_it_is_set_and_so_does_a_word_of_it() {
    let line = kind("line", vec![mark().margin("sic").done(), text("Sing, goddess")]);
    let noted = para(vec![text("As "), marked("it", &["smallcaps"]), text(" is"), note(4, 1), text(".")]);
    let mut doc = of(vec![noted, line]);
    doc.sections[0].heading = Some(vec![text("A name")]);
    let styles = json!({"heading-1": {"size": 20}, "smallcaps": {"size": 8}, "note": {"size": 7}, "line-margin": {"size": 6, "scale": 1}});
    let mut design = small(300.0, 400.0, styles);
    say(&mut design, json!({"outer": 90}));
    let book = book(&doc, &design);
    let size = |kind: Kind, style: &str, steps: &[Step], at_: u32, letter: bool| {
        let spot = Spot { place: at("e1", steps), at: at_ };
        look(&book, &Asked { kind, style: style.into(), spot, letter, to: None, cell: None })
            .map(|look| look.look().size)
    };
    let text_size = design.look(&design.paragraph("text", 0, &[])).size;
    let first = [Step::Block(0)];
    assert_eq!(size(Kind::Text, "heading-1", &[Step::Name], 0, false), Some(20.0));
    assert_eq!(size(Kind::Text, "text", &first, 3, false), Some(text_size));
    assert_eq!(size(Kind::Text, "text", &first, 3, true), Some(8.0), "the word in small capitals");
    assert_eq!(size(Kind::Text, "text", &first, 0, true), Some(text_size));
    let called = first.iter().copied().chain([Step::Note(8)]).collect::<Vec<_>>();
    assert_eq!(size(Kind::Note, "note", &called, 0, false), Some(7.0));
    assert_eq!(size(Kind::Text, "line-margin", &[Step::Block(1)], 1, false), Some(6.0));
    assert_eq!(size(Kind::Picture, "figure", &first, 0, false), None);
    assert_eq!(size(Kind::Text, "text", &[Step::Block(7)], 0, false), None);
    looks_are_told(&book);
}

#[test]
fn a_map_tells_of_the_small_signs_of_a_text_and_how_each_looks() {
    let call = para(vec![text("As was once said of it"), note(4, 1), text(", and so it was.")]);
    let ticked = kind("todo", vec![text("It is done.")]).ticked(true);
    let doc = of(vec![call, kind("numbered", vec![text("The first.")]), ticked, kind("quote", vec![text("Others.")])]);
    let styles = json!({
        "text-after-heading-1": {"leadWords": 3},
        "item-sign": {"colour": "#112233"},
        "todo-done-sign": {"size": 5},
        "note-sign": {"size": 6},
        "note-call": {"size": 4}
    });
    let design = small(300.0, 400.0, styles);
    let book = book(&doc, &design);
    maps_are_right(&doc, &book);
    looks_are_told(&book);
    let all: Vec<MapThing> = map(&book, 0).boxes.into_iter().flat_map(|of| of.things).collect();
    // What each has, with the words that it is, and how large it is told to be.
    let of = |place: &Place| {
        let there = all.iter().find(|thing| thing.place == *place && !thing.signs.is_empty()).unwrap();
        let words = |sign: &MapSign| {
            let on = |&(line, from, to): &(u32, u32, u32)| {
                &there.lines.as_ref().unwrap()[line as usize].words[from as usize..to as usize]
            };
            sign.on.iter().flat_map(on).map(|word| (word.2, word.3)).collect::<Vec<_>>()
        };
        there.signs.iter().map(|sign| (sign.style.clone(), sign.from, sign.to, words(sign))).collect::<Vec<_>>()
    };
    let block = |n: u32| at("e1", &[Step::Block(n)]);
    let first = of(&block(0));
    assert_eq!(first[0], ("lead".into(), 0, 11, vec![(0, 2), (3, 6), (7, 11)]));
    assert_eq!(first[1], ("note-call".into(), 22, 23, vec![(22, 23)]));
    let noted = of(&at("e1", &[Step::Block(0), Step::Note(22)]));
    assert_eq!(noted, [("note-sign".into(), 0, 0, vec![(0, 0)])]);
    assert_eq!(of(&block(1)), [("numbered-sign".into(), 0, 0, vec![(0, 0)])]);
    assert_eq!(of(&block(2)), [("todo-done-sign".into(), 0, 0, vec![(0, 0)])]);
    assert!(all.iter().any(|thing| thing.place == block(3) && thing.signs.is_empty()));
    let told = |kind: Kind, style: &str, place: Place, at: u32| {
        look(&book, &Asked { kind, style: style.into(), spot: Spot { place, at }, letter: false, to: None, cell: None })
    };
    assert_eq!(told(Kind::Text, "note-call", block(0), 22).unwrap().look().size, 4.0);
    let called = at("e1", &[Step::Block(0), Step::Note(22)]);
    assert_eq!(told(Kind::Note, "note-sign", called, 0).unwrap().look().size, 6.0);
    assert_eq!(told(Kind::Text, "numbered-sign", block(1), 0).unwrap().look().colour, "#112233");
    assert_eq!(told(Kind::Text, "todo-done-sign", block(2), 0).unwrap().look().size, 5.0);
    // Where notes are called by their lines there is no number in the text, and that of the line stands before the note.
    let mut by_line = small(300.0, 400.0, json!({}));
    call_by_lines(&mut by_line, 5);
    let book = Book::new(read_in(&doc, &by_line, STYLE), by_line.clone());
    looks_are_told(&book);
    let signs = |kind: Kind| things(&book, 1, kind).remove(0).signs;
    assert_eq!(signs(Kind::Text), []);
    assert_eq!(signs(Kind::Note), [MapSign { style: "note-sign".into(), from: 0, to: 0, on: vec![(0, 0, 1)] }]);
}

#[test]
fn a_map_says_what_its_page_its_boxes_and_its_lines_are() {
    let doc = with_number(&of((0..9).map(|n| prose(40, n)).collect()));
    let mut design = small(200.0, 300.0, json!({"text": {"align": "justified", "letterMin": 0, "letterMax": 0}}));
    let boxes = json!({"aside": shows("page-number", json!({"foot": -20}))});
    say(&mut design, json!({"inner": 30, "outer": 20, "top": 25, "foot": 35, "boxes": boxes}));
    let mut book = book(&doc, &design);
    let first = map(&book, 0);
    assert_eq!(first.margins, Some(Margins { inner: 30.0, outer: 20.0, top: 25.0, foot: 35.0 }));
    assert_eq!((first.left, map(&book, 1).left), (false, true));
    let of = |name: &str| first.boxes.iter().find(|of| of.name == name).unwrap().said.clone();
    assert_eq!((of("text"), of("aside")), (None, Some("page-number".into())));
    // The text begins at the spine, on the one side and the other.
    let x = |n: usize| map(&book, n).boxes.iter().find(|of| of.carries == "text").unwrap().x;
    assert_eq!((x(0), x(1)), (30.0, 20.0));
    // The last line of a paragraph has its spaces as they are in the font, and others more or less.
    let things = things(&book, 1, Kind::Text);
    let paragraph = things.iter().find(|of| of.place == at("e1", &[Step::Block(0)])).unwrap();
    let lines = paragraph.lines.as_ref().unwrap();
    assert_eq!(lines.last().unwrap().spaces, 0.0);
    assert!(lines.iter().any(|line| line.spaces != 0.0), "{lines:?}");
    book.design.single = true;
    assert!(!map(&book, 1).left);
}

#[test]
fn a_map_tells_where_the_boxes_are_that_show_nothing() {
    let doc = of((0..3).map(|n| prose(20, n)).collect());
    let mut design = small(200.0, 300.0, json!({}));
    let boxes = json!({
        "lost": {"carries": {"element": "not-there"}, "inner": 10, "top": 10, "width": 50, "height": 40, "turn": 90},
        "plain": {"carries": "nothing", "inner": 70, "top": 10, "width": 30, "height": 20},
        "round": {"carries": "nothing", "inner": 110, "top": 10, "width": 20, "height": 20, "ground": "#3f7174",
            "border": "#1f2528", "borderWidth": 0.5, "shape": "round"},
    });
    say(&mut design, json!({"inner": 30, "outer": 20, "top": 25, "foot": 35, "boxes": boxes}));
    let book = book(&doc, &design);
    let first = map(&book, 0);
    // One that names what is not there shows nothing, and is told apart from those that show something.
    let lost = first.empty.iter().find(|of| of.name == "lost").expect("the box with nothing in it is told");
    // Told as it is set before it is turned about its middle, as a box that shows something is.
    assert_eq!((lost.x, lost.y, lost.width, lost.height, lost.turn), (45.0, 30.0, 40.0, 50.0, 90.0));
    assert!(first.boxes.iter().all(|of| of.name != "lost"));
    // One that carries nothing is seen, if only by its ground, and is among the boxes as before.
    assert!(first.boxes.iter().any(|of| of.name == "plain") && first.empty.iter().all(|of| of.name != "plain"));
    assert!(first.boxes.iter().any(|of| of.carries == "text"));
    // Its colours and its shape are told, where it has any.
    let seen = |name: &str| {
        let of = first.boxes.iter().find(|of| of.name == name).unwrap();
        (of.ground.as_deref(), of.border.as_deref(), of.shape.clone())
    };
    assert_eq!(seen("round"), (Some("#3f7174"), Some("#1f2528"), Some(Shape::Round)));
    assert_eq!(seen("plain"), (None, None, None));
}

#[test]
fn a_paragraph_after_one_of_another_kind_tells_where_that_is_said() {
    let doc = of(vec![
        para(vec![text("The first.")]),
        para(vec![text("The second.")]),
        kind("quote", vec![text("As was said.")]),
        para(vec![text("After it.")]),
        kind("item", vec![text("A point.")]),
        kind("numbered", vec![text("Another.")]),
        para(vec![text("After those.")]),
    ]);
    let after = |styles: Value| {
        let design = small(300.0, 400.0, styles);
        let book = book(&doc, &design);
        let told = |n: u32| {
            let spot = Spot { place: at("e1", &[Step::Block(n)]), at: 0 };
            let style = if n == 2 { "quote" } else { "text" };
            let told = look(
                &book,
                &Asked { kind: Kind::Text, style: style.into(), spot, letter: false, to: None, cell: None },
            );
            let told = told.unwrap();
            (told.after.clone(), told.look().drop_lines)
        };
        (0..7).map(told).collect::<Vec<_>>()
    };
    let some = |style: &str| Some(format!("styles/{style}"));
    let places = [
        some("text-after-heading"),
        None,
        some("quote-after-text"),
        some("text-after-quote"),
        some("text-after-list"),
        None,
        some("text-after-list"),
    ];
    assert_eq!(after(json!({})).into_iter().map(|of| of.0).collect::<Vec<_>>()[..4], places[..4]);
    // Said there it holds there, and is told of as before.
    let said = after(json!({"text-after-quote": {"dropLines": 3}}));
    assert_eq!((&said[3], said[1].1, said[6].1), (&(places[3].clone(), 3), 0, 0));
    assert_eq!(said[6].0, places[6]);
}
