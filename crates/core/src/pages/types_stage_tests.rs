//! The document types of poems and of what is spoken: *Poems*, *Play* and *Screenplay*, each tried on a whole document in English and in Norwegian (typesetting
//! anew, step 23).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
//! pages::types_stage_tests` writes them as PDFs, to be looked at.

use super::adjusting::Nearer;
use serde::Deserialize;

use super::design::Design;
use super::flow::{Aside, Flow, Stands};
use super::flow_tests::put;
use super::page_tests::in_box;
use super::page_tests::tried::show_read;
use super::paging::Page;
use super::reading_tests::{pandoc, read_whole, section};
use super::types_tests::of_type;
use super::whole_tests::part;
use crate::document::fixtures::{kind, lines, mark, marked, para, text};
use crate::document::{Block, Contributor, Document, Inline, Placed, Section};
use crate::templates::Templates;

/// The words of a paragraph, where what stands between two `_` is in italics.
fn words(said: &str) -> Vec<Inline> {
    let pieces = said.split('_').enumerate().filter(|(_, piece)| !piece.is_empty());
    pieces.map(|(n, piece)| if n % 2 == 1 { marked(piece, &["em"]) } else { text(piece) }).collect()
}

/// The text of a document as the files of `tried/stage/` write it, a line for each thing: `#` for an element, as many
/// as it stands deep, with its name or `-` where it has none, and after ` : ` the part the writer says it is where they
/// say so; `@kind` and its words for a paragraph of that kind; `|`
/// for a line of verse, `|>` for one that is set in, a stanza being the lines with no empty line between them; and
/// any other line a paragraph of text.
fn written(script: &str) -> Vec<Section> {
    let mut sections: Vec<Section> = Vec::new();
    let mut stanza: Vec<(Option<Inline>, &str)> = Vec::new();
    let put = |sections: &mut Vec<Section>, block: Block| sections.last_mut().unwrap().blocks.push(block);
    let end = |sections: &mut Vec<Section>, stanza: &mut Vec<(Option<Inline>, &str)>| {
        if !stanza.is_empty() {
            sections.last_mut().unwrap().blocks.push(lines("line", std::mem::take(stanza)));
        }
    };
    for line in script.lines() {
        if let Some(verse) = line.strip_prefix('|') {
            match verse.strip_prefix('>') {
                Some(verse) => stanza.push((Some(mark().indent(1).done()), verse.trim())),
                None => stanza.push((None, verse.trim())),
            }
            continue;
        }
        end(&mut sections, &mut stanza);
        if line.starts_with('#') {
            let deep = line.chars().take_while(|&c| c == '#').count() as u8;
            let (name, called) = line[deep as usize..].split_once(" : ").unwrap_or((&line[deep as usize..], ""));
            let name = name.trim();
            let mut one = section(&format!("e{}", sections.len()), deep, if name == "-" { "" } else { name }, vec![]);
            one.depth = deep;
            one.called = (!called.is_empty()).then(|| called.trim().into());
            sections.push(one);
        } else if let Some(said) = line.strip_prefix('@') {
            let (name, said) = said.split_once(' ').unwrap_or((said, ""));
            put(&mut sections, kind(name, words(said)));
        } else if !line.trim().is_empty() {
            put(&mut sections, para(words(line)));
        }
    }
    end(&mut sections, &mut stanza);
    sections
}

fn script(name: &str) -> String {
    let file = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src/pages/tried/stage").join(name);
    std::fs::read_to_string(file).unwrap()
}

/// A paragraph of text for each that is given.
fn paragraphs(all: &[&str]) -> Vec<Block> {
    all.iter().map(|words| para(vec![text(words)])).collect()
}

/// The design of a type with options of its choices taken, by the ids of each.
fn with(id: &str, chosen: &[(&str, &str)]) -> Design {
    let resources = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let chosen = chosen.iter().map(|(choice, option)| ((*choice).to_owned(), (*option).to_owned())).collect();
    Design::deserialize(&Templates::new(&resources).design_with(id, &chosen)).unwrap()
}

/// A document of a type in a language, with its parts and the text of a file of `tried/stage/` where the body is; its
/// pages made with the type's design, or with options of its choices taken, and written to be looked at.
fn made(
    id: &str,
    language: &str,
    [title, subtitle, author]: [&str; 3],
    parts: Vec<(&str, &str, Vec<Block>)>,
    chosen: &[(&str, &str)],
) -> (Flow, Vec<Page>) {
    let mut doc = Document { language: Some(language.into()), ..Default::default() };
    doc.title = vec![text(title)];
    doc.subtitle = (!subtitle.is_empty()).then(|| subtitle.into());
    doc.contributors = vec![Contributor { name: author.into(), ..Default::default() }];
    doc.sections = written(&script(&format!("{id}-{language}.txt")));
    let body = parts.iter().position(|(kind, _, _)| *kind == "body").unwrap();
    doc.parts = parts
        .into_iter()
        .filter(|(kind, _, _)| *kind != "body")
        .map(|(kind, name, blocks)| part(kind, name, blocks))
        .collect();
    let placed = (0..body).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len())]);
    doc.order = Some(placed.chain((body..doc.parts.len()).map(Placed::Part)).collect());
    let design = if chosen.is_empty() { of_type(id) } else { with(id, chosen) };
    let read = read_whole(&doc, &design, &Nearer::default(), "chicago-notes-bibliography", None);
    let options: String = chosen.iter().map(|(_, option)| format!("-{option}")).collect();
    let name = format!("type-{id}-{language}{options}");
    let (flow, pages) = show_read(&doc, &design, &name, read);
    if std::env::var_os("GLAUKOPIS_TELL_PAGES").is_some() {
        for page in &pages {
            let said: String = in_box(&flow, page, "text").chars().take(70).collect();
            eprintln!("{name} {} {:?} {said}", page.number, page.design);
        }
    }
    (flow, pages)
}

/// The pages of the element of a name, by the name.
fn pages_of<'a>(flow: &Flow, pages: &'a [Page], name: &str) -> Vec<&'a Page> {
    let named = |n: usize| flow.read.elements[n].name == name;
    pages.iter().filter(|page| page.on.is_some_and(named)).collect()
}

/// What the running text of the first page that begins with some words says.
fn said_on(flow: &Flow, pages: &[Page], words: &str) -> String {
    pages.iter().map(|page| in_box(flow, page, "text")).find(|said| said.starts_with(words)).unwrap()
}

/// The styles of the paragraphs that a page has in its running text, in their order.
fn styles_on<'a>(flow: &'a Flow, page: &Page) -> Vec<&'a str> {
    let mut all: Vec<&str> = put(page).iter().map(|put| flow.read.items[put.of.item()].style.as_str()).collect();
    all.dedup();
    all
}

fn poems(
    language: &str,
    words: [&str; 5],
    rights: &[&str],
    thanks: &[&str],
    chosen: &[(&str, &str)],
) -> (Flow, Vec<Page>) {
    let [title, author, dedication, contents, acknowledgements] = words;
    let parts = vec![
        ("title-page", "", vec![]),
        ("copyright", "", paragraphs(rights)),
        ("dedication", "", paragraphs(&[dedication])),
        ("contents", contents, vec![]),
        ("body", "", vec![]),
        ("acknowledgements", acknowledgements, paragraphs(thanks)),
    ];
    made("poems", language, [title, "", author], parts, chosen)
}

/// Every poem begins a page of its own, a little way down it, and one that runs past its page goes on at the top of
/// the next; the sections of the collection stand alone on a page at the right, and the contents names them and the
/// poems.
#[test]
fn a_collection_of_poems_by_its_type() {
    if !pandoc() {
        return;
    }
    let thanks = [
        "Some of these poems first appeared in The Northern Review, Harbour Lights and The Quiet Hour. “Ash” was read on the radio in a programme about the coast.",
        "My thanks to the friends who read them first, and to my brother, who answered the letter.",
    ];
    let rights = ["© Edith Marlowe 2026", "Set in Libertinus Serif with Glaukopis"];
    let words = ["The Lantern and the Ash", "Edith Marlowe", "For my mother", "Contents", "Acknowledgements"];
    let (flow, pages) = poems("en", words, &rights, &thanks, &[]);
    let titled = ["The Lantern", "Low Tide", "Inventory of a Kitchen in Winter", "Sonnet for a Late Train", "Ash"];
    let mut first = Vec::new();
    for name in titled.iter().chain(&["Weather Notes", "Letter to My Brother"]) {
        let of = pages_of(&flow, &pages, name);
        assert_eq!(of[0].design.as_deref(), Some("opening"), "{name}");
        first.push(of[0].number);
    }
    assert!(first.windows(2).all(|two| two[0] < two[1]));
    let ash = pages_of(&flow, &pages, "Ash");
    assert_eq!(ash.len(), 2);
    assert_eq!(ash[1].design.as_deref(), Some("text"));
    // The poem without a name begins a page of its own too.
    let last = pages.iter().find(|page| in_box(&flow, page, "text").starts_with("Nothing to say")).unwrap();
    assert!(last.opens && last.design.as_deref() == Some("opening"));
    for section in pages.iter().filter(|page| ["I", "II"].contains(&in_box(&flow, page, "text").as_str())) {
        assert!(section.number % 2 == 1 && section.design.as_deref() == Some("quiet"));
    }
    let said = said_on(&flow, &pages, "Contents");
    for words in titled.iter().chain(&["I", "II", "Acknowledgements"]) {
        assert!(said.contains(words), "{words} in {said}");
    }
    // The sections of a poem have their numbers.
    let weather = in_box(&flow, pages_of(&flow, &pages, "Weather Notes")[0], "text");
    assert!(weather.starts_with("Weather Notes 1 Rain") && weather.contains("2 Fog") && weather.contains("3 Snow"));

    // One after another, they take fewer pages, the first of each section on the page of its number.
    let (one_after, together) = poems("en", words, &rights, &thanks, &[("poems-begin", "same")]);
    assert!(together.len() + 3 < pages.len(), "{} of {}", together.len(), pages.len());
    assert!(together.iter().any(|page| in_box(&one_after, page, "text").starts_with("I The Lantern")));

    let takk = [
        "Noen av diktene har tidligere stått i Nordlys, Vinduet og Syn og Segn. «Aske» ble lest i radio i et program om kysten.",
        "Takk til vennene som leste dem først, og til broren min, som svarte på brevet.",
    ];
    let ord = ["Lykta og asken", "Ingrid Solberg", "Til mor", "Innhold", "Takk"];
    let (flow, pages) = poems("nb", ord, &["© Ingrid Solberg 2026", "Satt med Glaukopis"], &takk, &[]);
    assert_eq!(pages_of(&flow, &pages, "Aske").len(), 2);
    assert!(said_on(&flow, &pages, "Innhold").contains("Sonett for et sent tog"));
}

fn play(
    language: &str,
    words: [&str; 5],
    cast: &[&str],
    setting: &[&str],
    chosen: &[(&str, &str)],
) -> (Flow, Vec<Page>) {
    let [title, subtitle, author, characters, place] = words;
    let parts = vec![
        ("title-page", "", vec![]),
        ("cast", characters, paragraphs(cast)),
        ("setting", place, paragraphs(setting)),
        ("body", "", vec![]),
    ];
    made("play", language, [title, subtitle, author], parts, chosen)
}

/// Each act begins a page, named by its number in the document's language, and each scene under it; who speaks is
/// never the last on a page, and is run into the speech, or stands over it where that is chosen.
#[test]
fn a_play_by_its_type() {
    if !pandoc() {
        return;
    }
    let cast = [
        "MARGARET HALE, the keeper’s daughter",
        "JOHN HALE, the keeper of the light at Skerry Point",
        "DANIEL ROSS, a fisherman",
        "MRS TULLY, a neighbour",
    ];
    let setting = [
        "The kitchen of the lighthouse at Skerry Point, on a northern coast, in the autumn of 1912.",
        "The first act takes place in the evening, the second the next morning.",
    ];
    let words = ["The Keeper’s Daughter", "A play in two acts", "Thomas Arden", "Characters", "Setting"];
    let (flow, pages) = play("en", words, &cast, &setting, &[]);
    let acts: Vec<&Page> = pages.iter().filter(|page| in_box(&flow, page, "text").starts_with("Act ")).collect();
    assert_eq!(acts.len(), 2);
    for (act, number) in acts.iter().zip(["I", "II"]) {
        assert!(in_box(&flow, act, "text").starts_with(&format!("Act {number} Scene 1 ")));
        assert_eq!(act.design.as_deref(), Some("opening"));
    }
    let characters = in_box(&flow, &pages[1], "text");
    assert!(characters.starts_with("Characters MARGARET HALE") && characters.contains("Setting The kitchen"));
    for page in &pages {
        assert_ne!(styles_on(&flow, page).last(), Some(&"speaker"), "on page {}", page.number);
    }
    let (_, over) = play("en", words, &cast, &setting, &[("speakers", "over")]);
    assert!(over.len() > pages.len());

    let personer = [
        "MARGRETE HALVORSEN, fyrvokterens datter",
        "JOHAN HALVORSEN, fyrvokter på Skjærodden",
        "DANIEL ROSSELAND, fisker",
        "FRU TOLLEFSEN, en nabo",
    ];
    let sted = [
        "Kjøkkenet i fyrtårnet på Skjærodden, på en nordlig kyst, høsten 1912.",
        "Første akt foregår om kvelden, andre akt neste morgen.",
    ];
    let ord = ["Fyrvokterens datter", "Skuespill i to akter", "Tore Aarflot", "Personer", "Sted og tid"];
    let (flow, pages) = play("nb", ord, &personer, &sted, &[]);
    let acts = pages.iter().filter(|page| in_box(&flow, page, "text").starts_with("Akt "));
    assert_eq!(
        acts.map(|page| in_box(&flow, page, "text")[..14].to_owned()).collect::<Vec<_>>(),
        ["Akt I Scene 1 ", "Akt II Scene 1"]
    );
}

fn screenplay(language: &str, words: [&str; 2], contact: &[&str], chosen: &[(&str, &str)]) -> (Flow, Vec<Page>) {
    let [title, author] = words;
    let parts = vec![("title-page", "", paragraphs(contact)), ("body", "", vec![])];
    made("screenplay", language, [title, "", author], parts, chosen)
}

/// The words at a break between pages on a page: what the program put there, in their order.
fn broken_on(page: &Page) -> Vec<String> {
    let words = put(page).iter().filter_map(|put| match &put.what {
        Stands::Aside { words, what: Aside::Broken(_), .. } => Some(words.clone()),
        _ => None,
    });
    words.collect()
}

/// Where a speech goes on over a page, (MORE) under it, or the word of the language, and over what goes on the
/// name of who speaks with (CONT'D) after it; never under a page whose speech is done. So many speeches are parted.
fn speeches_parted(flow: &Flow, pages: &[Page], [more, continued]: [&str; 2]) -> usize {
    let mut parted = 0;
    for (page, next) in pages.iter().zip(&pages[1..]) {
        let under = broken_on(page);
        let within = put(page).iter().rev().find_map(|put| match put.what {
            Stands::Line(line) => Some((flow.read.items[put.of.item()].style.as_str(), line.end_of_paragraph)),
            _ => None,
        });
        let goes_on = matches!(within, Some(("dialogue", false)))
            || (within == Some(("dialogue", true)) && styles_on(flow, next).first() == Some(&"parenthetical"));
        assert_eq!(under.last().is_some_and(|w| w == more), goes_on, "page {}: {under:?}", page.number);
        if goes_on {
            parted += 1;
            let over = broken_on(next);
            assert!(over.first().is_some_and(|w| w.ends_with(continued)), "page {}: {over:?}", next.number);
        }
    }
    parted
}

/// The page that studios ask for: US Letter, Courier Prime at twelve points on twelve, a title page alone; a scene
/// heading, a character's name and a parenthetical never the last on a page, and a transition never the first. A
/// speech goes on over a page only where a sentence ends, with (MORE) under it and (CONT'D) after the name over what
/// goes on. In Norwegian each scene is an element, whose name is its heading.
#[test]
fn a_screenplay_by_its_type() {
    if !pandoc() {
        return;
    }
    let contact = ["Ana Reyes", "14 Quay Street", "Port Ellen", "+44 1496 000 000"];
    let (flow, pages) = screenplay("en", ["Low Water", "Ana Reyes"], &contact, &[]);
    assert!(pages.len() > 5);
    let text = &flow.read.asides.text;
    assert_eq!((text.size, text.line_spacing, text.font.as_str()), (12.0, 12.0, "Courier Prime"));
    assert!(pages.iter().all(|page| (page.width, page.height) == (612.0, 792.0)));
    let title = in_box(&flow, &pages[0], "text");
    assert_eq!(title, "LOW WATER Written by Ana Reyes Ana Reyes 14 Quay Street Port Ellen +44 1496 000 000");
    assert_eq!(pages[1].design.as_deref(), Some("first"));
    let kept = |flow: &Flow, pages: &[Page]| {
        for page in pages {
            let last = styles_on(flow, page).last().copied();
            let alone =
                |style: &str| ["scene", "character", "parenthetical"].contains(&style) || style.starts_with("heading");
            assert!(!last.is_some_and(alone), "{last:?} on {}", page.number);
        }
    };
    kept(&flow, &pages);
    for page in &pages[1..] {
        assert_ne!(styles_on(&flow, page).first(), Some(&"transition"), "page {}", page.number);
    }
    assert!(speeches_parted(&flow, &pages, ["(MORE)", "(CONT'D)"]) > 0);
    let (_, a4) = screenplay("en", ["Low Water", "Ana Reyes"], &contact, &[("page", "a4"), ("scenes", "bold")]);
    assert!(a4.iter().all(|page| page.width == 595.28));

    let kontakt = ["Kari Nordvik", "Kaigata 14", "8300 Svolvær", "+47 400 00 000"];
    let (flow, pages) = screenplay("nb", ["Lavvann", "Kari Nordvik"], &kontakt, &[]);
    kept(&flow, &pages);
    assert!(speeches_parted(&flow, &pages, ["(MER)", "(FORTS.)"]) > 0);
    assert!(in_box(&flow, &pages[1], "text").starts_with("TONING INN: EXT. SKJÆRODDEN FYR - NATT Et hvitt"));
}
