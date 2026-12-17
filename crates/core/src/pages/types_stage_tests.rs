//! The document types of poems and of what is spoken: *Poems*, *Play* and *Screenplay*, each tried on a whole
//! document in English and in Norwegian, with what every type holds (`types_tests.rs`).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
//! pages::types_stage_tests` writes them as PDFs, to be looked at.

use super::flow::Flow;
use super::paging::Page;
use super::reading_tests::{pandoc, section};
use super::types_tests::{of_style, of_type, of_type_with, tried};
use super::whole_tests::part;
use crate::document::fixtures::{kind, lines, mark, marked, para, text};
use crate::document::{Block, Contributor, Document, Inline, Placed, Section};

/// The words of a paragraph, where what stands between two `_` is in italics.
fn words(said: &str) -> Vec<Inline> {
    let pieces = said.split('_').enumerate().filter(|(_, piece)| !piece.is_empty());
    pieces.map(|(n, piece)| if n % 2 == 1 { marked(piece, &["em"]) } else { text(piece) }).collect()
}

/// The text of a document as the files of `tried/stage/` write it, a line for each thing: `#` for an element, as many
/// as it stands deep, with its name or `-` where it has none, and after ` : ` the id of what the writer sets it as where they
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
            one.as_ = (!called.is_empty()).then(|| called.trim().into());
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
    let design = if chosen.is_empty() { of_type(id) } else { of_type_with(id, chosen) };
    let options: String = chosen.iter().map(|(_, option)| format!("-{option}")).collect();
    tried(&doc, &design, &format!("type-{id}-{language}{options}"), &of_style(id), None)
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

fn screenplay(language: &str, words: [&str; 2], contact: &[&str], chosen: &[(&str, &str)]) -> (Flow, Vec<Page>) {
    let [title, author] = words;
    let parts = vec![("title-page", "", paragraphs(contact)), ("body", "", vec![])];
    made("screenplay", language, [title, "", author], parts, chosen)
}

/// A collection of poems in two sections, one of whose poems is in parts and one without a name; and its poems one
/// after another, as is chosen.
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
    poems("en", words, &rights, &thanks, &[]);
    poems("en", words, &rights, &thanks, &[("poems-begin", "same")]);
    let takk = [
        "Noen av diktene har tidligere stått i Nordlys, Vinduet og Syn og Segn. «Aske» ble lest i radio i et program om kysten.",
        "Takk til vennene som leste dem først, og til broren min, som svarte på brevet.",
    ];
    let ord = ["Lykta og asken", "Ingrid Solberg", "Til mor", "Innhold", "Takk"];
    poems("nb", ord, &["© Ingrid Solberg 2026", "Satt med Glaukopis"], &takk, &[]);
}

/// A play in two acts of scenes, with its characters and its setting, and with who speaks over the speech, as is chosen.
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
    play("en", words, &cast, &setting, &[]);
    play("en", words, &cast, &setting, &[("speakers", "over")]);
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
    play("nb", ord, &personer, &sted, &[]);
}

/// A screenplay with its title page, in English, on A4 with its scene headings in bold as is chosen, and in Norwegian,
/// where each scene is an element whose name is its heading.
#[test]
fn a_screenplay_by_its_type() {
    if !pandoc() {
        return;
    }
    let contact = ["Ana Reyes", "14 Quay Street", "Port Ellen", "+44 1496 000 000"];
    screenplay("en", ["Low Water", "Ana Reyes"], &contact, &[]);
    screenplay("en", ["Low Water", "Ana Reyes"], &contact, &[("page", "a4"), ("scenes", "bold")]);
    let kontakt = ["Kari Nordvik", "Kaigata 14", "8300 Svolvær", "+47 400 00 000"];
    screenplay("nb", ["Lavvann", "Kari Nordvik"], &kontakt, &[]);
}
