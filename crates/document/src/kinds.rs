//! The kinds of paragraph and of words.
//!
//! A paragraph has a kind, which is a meaning and not a look: a quotation,
//! a line of verse, the heading of a scene, a word in another language. How
//! each is set is said by the design of the document, by the id of the kind
//! (`crates/pages/src/read/design.rs`), never in the text, and never in the kind itself; a
//! kind says only which other it is based on, and is as that one where the
//! design says nothing of it, so that a kind of the writer's own works in
//! every design.
//!
//! The catalogue here is the kinds that come with the application: how the
//! document groups paragraphs of each that stand together, whether a
//! numbering counts their lines, whether a kind may also stand on words,
//! what is on no page and what is kept as written, what each is based on, and
//! what its style is called in Word and Writer. A document says some of this of
//! its kinds itself, in the list that it is handed over with ([`OwnKind`]): that
//! is asked first, and the catalogue for what nobody there says ([`facts`]).
//! Whoever asks something of a kind asks it here and not by its name, so that a
//! kind is what is said of it.
//! Two things are asked besides, which belong to what a text is and which every
//! text has: whether a paragraph is a point of a list ([`Point`]) or a caption
//! ([`Facts::is_caption`]). A kind that is based on one of these is one, with a
//! name and a look of its own. And one kind is the ordinary one
//! ([`ordinary_kind`]): what a paragraph is where nothing else is said.
//! The interface has the same facts (`src/lib/project/model/families.ts`)
//! and adds what each kind does while writing; the contract test holds the
//! two alike.

use std::sync::LazyLock;

use serde::{Deserialize, Serialize};

use crate::numberings::sound;

/// Of paragraphs, or of words within them.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Family {
    #[default]
    Paragraph,
    Words,
}

/// A kind in the list that a document carries, as one of the writer's own: based on another
/// kind, and as that one where the design says nothing of it. What is said of it here holds before what the
/// catalogue says; what cannot be read is as if it was not said.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OwnKind {
    pub id: String,
    pub name: String,
    pub family: Family,
    /// The id of the kind it is based on; empty where it is based on none, and has nothing from any other.
    pub based_on: String,
    /// Whether it is part of the text that is printed.
    #[serde(deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub printed: Option<bool>,
    /// Whether it is kept as written ([`Entry::as_written`]).
    #[serde(deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub as_written: Option<bool>,
    /// How the document groups paragraphs of it that stand together: one of [`GROUPS`], and any other word is as nothing said.
    #[serde(deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub group: Option<String>,
}

/// How the document can group the paragraphs of a kind that stand together ([`Entry::group`]).
const GROUPS: [&str; 6] = ["lines", "quote", "list", "code", "glossary", "none"];

/// A kind that comes with the application: what it means, as far as the
/// shape of a text needs to know, and nothing of how it looks. Written as
/// the interface declares a `KindEntry`, for the contract test; the
/// interface has the same facts in `src/lib/project/model/families.ts`.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Entry {
    pub id: &'static str,
    pub family: Family,
    /// How the document groups paragraphs of it that stand together:
    /// `lines` (a line block), `quote` (a block quote), `list`, `code`,
    /// `glossary` (a description list), `none` (each a paragraph of its
    /// own); `words` for a kind of words only.
    pub group: &'static str,
    pub based_on: Option<&'static str>,
    /// The name of its style in Word and Writer; empty where the kind is
    /// set by the program that writes the document, as lists are.
    pub style: &'static str,
    /// Whether it may also stand on words, as a speaker and a direction may.
    pub words: bool,
    /// Whether it is no part of the text that is printed.
    pub unprinted: bool,
    /// Whether it is kept as written: every space and sign of it stays as it is typed, and nothing that is typed or pasted
    /// in it is made into anything else.
    pub as_written: bool,
}

const fn entry(
    id: &'static str,
    family: Family,
    group: &'static str,
    based_on: Option<&'static str>,
    style: &'static str,
) -> Entry {
    let words = false;
    let as_written = false;
    Entry { id, family, group, based_on, style, words, unprinted: false, as_written }
}

/// A kind of paragraph that may also stand on words.
const fn on_words(id: &'static str, style: &'static str) -> Entry {
    Entry { words: true, ..entry(id, Family::Paragraph, "none", None, style) }
}

/// The kinds that come with the application, in the order the tools list
/// them, as `src/lib/project/model/families.ts` has them. The ids are
/// stored in projects and must not change.
pub const CATALOGUE: &[Entry] = {
    use Family::{Paragraph, Words};
    &[
        entry("text", Paragraph, "none", None, "Body Text"),
        // A quotation set off from the text, one at the head of a part, and the line that names the source.
        entry("quote", Paragraph, "quote", None, "Block Text"),
        entry("epigraph", Paragraph, "none", Some("quote"), "Epigraph"),
        entry("attribution", Paragraph, "none", Some("quote"), "Attribution"),
        // Verse, which serves poetry, drama and transcripts alike: the lines, the speaker, the stage direction.
        entry("line", Paragraph, "lines", None, "Line"),
        on_words("speaker", "Speaker"),
        on_words("direction", "Stage Direction"),
        // A screenplay.
        entry("scene", Paragraph, "none", None, "Scene Heading"),
        entry("action", Paragraph, "none", None, "Action"),
        entry("character", Paragraph, "none", None, "Character"),
        entry("dialogue", Paragraph, "none", None, "Dialogue"),
        entry("parenthetical", Paragraph, "none", None, "Parenthetical"),
        entry("transition", Paragraph, "none", None, "Transition"),
        // A glossary.
        entry("headword", Paragraph, "glossary", None, "Headword"),
        entry("gloss", Paragraph, "glossary", None, "Gloss"),
        // Lists, which the program that writes the document sets.
        entry(Point::Sign.kind(), Paragraph, "list", None, ""),
        entry(Point::Number.kind(), Paragraph, "list", None, ""),
        entry(Point::Tick.kind(), Paragraph, "list", None, ""),
        // What is said of an image, a table or an equation: after it, and before a table.
        entry(CAPTION, Paragraph, "none", None, "Caption"),
        entry(TABLE_CAPTION, Paragraph, "none", Some(CAPTION), "Table Caption"),
        Entry { as_written: true, ..entry("code", Paragraph, "code", None, "Source Code") },
        entry("break", Paragraph, "none", None, "Section Break"),
        // A note to oneself.
        Entry { unprinted: true, ..entry("draft", Paragraph, "none", None, "") },
        // Kinds of words.
        entry("foreign", Words, "words", None, "Foreign"),
        entry("title", Words, "words", None, "Title of a Work"),
        entry("term", Words, "words", None, "Term"),
        entry("mention", Words, "words", None, "Mention"),
        // What a caption begins with, *Figure 1.*
        entry("caption-number", Words, "words", None, "Caption Number"),
        entry("highlight", Words, "words", None, ""),
    ]
};

/// The kinds of what is said of something beside it: after an image or an equation, and before a table.
pub const CAPTION: &str = "caption";
pub const TABLE_CAPTION: &str = "table-caption";

/// The three sorts of points that a list can have.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Point {
    /// With a sign before it.
    Sign,
    /// With a number, which is counted.
    Number,
    /// To be ticked, and ticked or not.
    Tick,
}

impl Point {
    /// The kind of a point of this sort that is nothing more than that, and on which all others of the sort are based.
    pub const fn kind(self) -> &'static str {
        match self {
            Point::Sign => "item",
            Point::Number => "numbered",
            Point::Tick => "todo",
        }
    }
}

/// The kind of a paragraph where nothing else is said: of one that says none, and as which one is taken whose kind is not
/// known.
pub const fn ordinary_kind() -> &'static str {
    "text"
}

/// The ids that some kinds had once, and what they are now.
pub fn renamed(id: &str) -> &str {
    match id {
        "verse" => "line",
        "list" => Point::Sign.kind(),
        other => other,
    }
}

pub fn entry_of(id: &str) -> Option<&'static Entry> {
    let id = renamed(id);
    CATALOGUE.iter().find(|e| e.id == id)
}

/// What is known of a kind as far as the shape of a text goes: how the
/// document groups paragraphs of it, whether it may also stand on words, whether it
/// is printed, whether it is kept as written, and the kind of the catalogue it rests on.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Facts {
    pub group: &'static str,
    pub words: bool,
    pub unprinted: bool,
    pub as_written: bool,
    /// The id of the kind of the catalogue the kind is, or rests on.
    pub base: &'static str,
}

impl Facts {
    fn of(e: &'static Entry) -> Facts {
        let &Entry { id: base, group, words, unprinted, as_written, .. } = e;
        Facts { group, words, unprinted, as_written, base }
    }

    /// A caption, whose number is a count among its own words, and which has no other.
    pub fn is_caption(&self) -> bool {
        self.base == CAPTION || self.base == TABLE_CAPTION
    }

    /// Which sort of point of a list it is; nothing where it is none.
    pub fn point(&self) -> Option<Point> {
        [Point::Sign, Point::Number, Point::Tick].into_iter().find(|point| point.kind() == self.base)
    }
}

/// The facts of a kind, by the kinds that the document carries and then the catalogue, as `factsOf` has it in
/// `src/lib/project/model/families.ts`. From the kind through what each is based on in the list, the first that says a
/// thing gives it. What none of them says is as the catalogue has it of the first on that way that it knows, or of the
/// ordinary kind where it knows none. What neither the list nor the catalogue knows is as the ordinary kind.
pub fn facts(id: &str, own: &[OwnKind]) -> Facts {
    let mut seen: Vec<&str> = Vec::new();
    let (mut printed, mut as_written, mut group, mut entry) = (None, None, None, None);
    let mut at = renamed(id);
    while seen.len() < 8 && !seen.contains(&at) {
        seen.push(at);
        let known = entry_of(at);
        entry = entry.or(known);
        let Some(kind) = own.iter().find(|k| k.id == at) else {
            // The catalogue has all that there is to say of one that only it knows.
            if known.is_some() {
                break;
            }
            at = ordinary_kind();
            continue;
        };
        printed = printed.or(kind.printed);
        as_written = as_written.or(kind.as_written);
        group = group.or_else(|| GROUPS.into_iter().find(|group| kind.group.as_deref() == Some(*group)));
        let base = kind.based_on.trim();
        if base.is_empty() {
            break;
        }
        at = renamed(base);
    }
    let entry = entry.or_else(|| entry_of(ordinary_kind())).expect("the ordinary kind is of the catalogue");
    let of = Facts::of(entry);
    Facts {
        group: group.unwrap_or(of.group),
        unprinted: printed.map_or(of.unprinted, |printed| !printed),
        as_written: as_written.unwrap_or(of.as_written),
        ..of
    }
}

/// Which sort of point of a list a paragraph of a kind is; nothing where it is none.
pub fn point_of(kind: &str, own: &[OwnKind]) -> Option<Point> {
    facts(kind, own).point()
}

/// A kind is kept as written: no space or sign of it is changed.
pub fn is_as_written(kind: &str, own: &[OwnKind]) -> bool {
    facts(kind, own).as_written
}

/// A paragraph of a kind is a note to oneself, which is on no page.
pub fn is_draft(kind: &str, own: &[OwnKind]) -> bool {
    facts(kind, own).unprinted
}

/// The name of a style in Word and Writer made from the name of a kind of
/// the writer's own: letters, digits and single spaces, which both know.
pub fn style_name(name: &str) -> String {
    let cleaned: String = name.chars().map(|c| if c.is_alphanumeric() { c } else { ' ' }).collect();
    let words: Vec<&str> = cleaned.split_whitespace().collect();
    let joined = words.join(" ");
    let out: String = joined.chars().take(60).collect();
    if out.is_empty() { "Kind".into() } else { out }
}

/// The quotation marks of some languages.
#[derive(Deserialize)]
struct Quotes {
    /// None of those that stand for all other languages.
    languages: Vec<String>,
    marks: (String, String),
}

/// The quotation marks of a language, for a word that is mentioned: those of the entry that is the nearest to it in
/// `quotes.json`, `pt-BR` before `pt`. The window reads the same file (`src/lib/editor/base/kinds.ts`).
pub fn quotes(language: Option<&str>) -> (&'static str, &'static str) {
    static ALL: LazyLock<Vec<Quotes>> =
        LazyLock::new(|| serde_json::from_str(include_str!("quotes.json")).expect("the quotation marks are JSON"));
    let said = language.unwrap_or_default().trim().replace('_', "-").to_ascii_lowercase();
    // How much of the tag an entry says: nothing for all others.
    let near = |of: &Quotes| {
        let is_of = |tag: &String| {
            let rest = said.strip_prefix(&tag.to_ascii_lowercase());
            rest.is_some_and(|rest| rest.is_empty() || rest.starts_with('-')).then_some(tag.len())
        };
        if of.languages.is_empty() { Some(0) } else { of.languages.iter().filter_map(is_of).max() }
    };
    let nearest = ALL.iter().filter_map(|of| Some((near(of)?, of))).max_by_key(|(near, _)| *near);
    nearest.map_or(("“", "”"), |(_, of)| (&of.marks.0, &of.marks.1))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_of_styles() {
        assert_eq!(style_name("  Letter (old) / 2 "), "Letter old 2");
        assert_eq!(style_name("!!!"), "Kind");
    }

    /// The window sends with a kind of the writer's own how it looks there,
    /// which no page and no file is made by.
    #[test]
    fn a_kind_of_the_writers_own_is_read_without_the_look_it_is_sent_with() {
        let sent = r#"{"id":"k1","name":"Letter","family":"words","basedOn":"foreign","look":{"italic":true}}"#;
        let read: OwnKind = serde_json::from_str(sent).unwrap();
        let is = OwnKind {
            id: "k1".into(),
            name: "Letter".into(),
            family: Family::Words,
            based_on: "foreign".into(),
            ..Default::default()
        };
        assert_eq!(read, is);
    }

    #[test]
    fn what_a_kind_of_the_list_says_is_read_soundly_and_only_what_is_said_is_written() {
        let read = |sent: &str| serde_json::from_str::<OwnKind>(sent).unwrap();
        let said = r#"{"id":"k1","name":"","family":"paragraph","basedOn":"","printed":false,"asWritten":true,"group":"lines"}"#;
        assert_eq!(serde_json::to_string(&read(said)).unwrap(), said);
        let odd = read(r#"{"id":"k1","printed":"no","asWritten":null,"group":3}"#);
        assert_eq!(odd, OwnKind { id: "k1".into(), ..Default::default() });
        assert_eq!(serde_json::to_string(&odd).unwrap(), r#"{"id":"k1","name":"","family":"paragraph","basedOn":""}"#);
    }

    #[test]
    fn the_facts_of_kinds_follow_the_chain_of_what_they_are_based_on() {
        let f = |id: &str, based_on: &str| OwnKind {
            id: id.into(),
            name: id.into(),
            based_on: based_on.into(),
            ..Default::default()
        };
        let own = vec![
            f("letter", "text"),
            f("chorus", "speaker"),
            f("aside", "draft"),
            f("verse2", "verse"),
            f("odd", "gone"),
            f("c1", "c2"),
            f("c2", "c1"),
        ];
        let of = |id: &str| facts(id, &own);
        assert_eq!(of("line").group, "lines");
        assert_eq!(of("quote").group, "quote");
        assert_eq!(of("gloss").group, "glossary");
        assert_eq!(of("attribution").group, "none");
        assert_eq!(of("title").group, "words");
        assert!(of("speaker").words && of("direction").words && !of("line").words && !of("title").words);
        // The old ids are read.
        assert_eq!(of("verse").base, "line");
        assert_eq!(of("list").base, "item");
        // A kind of the writer's own takes the facts of what it is based on.
        let speaker = Facts { group: "none", words: true, unprinted: false, as_written: false, base: "speaker" };
        assert_eq!(of("chorus"), speaker);
        assert!(is_draft("aside", &own) && !is_draft("chorus", &own));
        assert_eq!(of("verse2").base, "line");
        assert_eq!(of("verse2").group, "lines");
        // One based on text, or on nothing that is known, has text's; so has one not known at all.
        let text = Facts { group: "none", words: false, unprinted: false, as_written: false, base: "text" };
        for id in ["letter", "odd", "c1", "nothing"] {
            assert_eq!(of(id), text, "{id}");
        }
        assert_eq!(ordinary_kind(), "text");
        // In the order of the facts the interface has.
        let ids: Vec<&str> = CATALOGUE.iter().map(|e| e.id).collect();
        assert_eq!(
            ids,
            [
                "text",
                "quote",
                "epigraph",
                "attribution",
                "line",
                "speaker",
                "direction",
                "scene",
                "action",
                "character",
                "dialogue",
                "parenthetical",
                "transition",
                "headword",
                "gloss",
                "item",
                "numbered",
                "todo",
                "caption",
                "table-caption",
                "code",
                "break",
                "draft",
                "foreign",
                "title",
                "term",
                "mention",
                "caption-number",
                "highlight"
            ]
        );
    }

    // The same cases as in `families.test.ts` in `src/lib/project/model/`: the two must agree.
    #[test]
    fn what_the_list_says_of_a_kind_holds_before_the_catalogue_and_goes_on_to_what_is_based_on_it() {
        let k = |id: &str, based_on: &str| OwnKind { id: id.into(), based_on: based_on.into(), ..Default::default() };
        let own = [
            OwnKind { printed: Some(false), ..k("text", "") },
            OwnKind { printed: Some(false), ..k("aside", "") },
            OwnKind { as_written: Some(false), ..k("listing", "code") },
            OwnKind { group: Some("lines".into()), ..k("song", "quote") },
            k("refrain", "song"),
            OwnKind { group: Some("heap".into()), printed: Some(true), ..k("draft", "") },
            k("quote", ""),
            k("epigraph", "quote"),
            k("odd", "gone"),
        ];
        let of = |id: &str| facts(id, &own);
        // One that says it is not printed, and is based on nothing.
        assert_eq!(of("aside"), Facts { unprinted: true, ..facts("text", &[]) });
        // One based on code that says it is not kept as written, and is as code in all else.
        assert_eq!(of("listing"), Facts { as_written: false, ..facts("code", &[]) });
        // One based on another of the list that says how it is grouped, and rests on what that one does.
        assert_eq!(of("refrain"), Facts { group: "lines", ..facts("quote", &[]) });
        // What is said of a kind that the catalogue has too; and a group that there is none of is not said.
        assert_eq!(of("draft"), Facts { unprinted: false, ..facts("draft", &[]) });
        // One that says nothing is as the catalogue has it, whatever is said of the ordinary kind.
        for id in ["quote", "epigraph", "code"] {
            assert_eq!(of(id), facts(id, &[]), "{id}");
        }
        // One that is known nowhere, or is based on such a one, is as the ordinary kind.
        for id in ["nothing", "odd"] {
            assert_eq!(of(id), of(ordinary_kind()), "{id}");
        }
        assert!(is_draft("nothing", &own));
    }

    #[test]
    fn a_kind_that_is_based_on_a_point_of_a_list_or_on_a_caption_is_one() {
        let k = |id: &str, based_on: &str| OwnKind { id: id.into(), based_on: based_on.into(), ..Default::default() };
        let own = [k("k1", "numbered"), k("k2", "k1"), k("k3", "list"), k("k4", "table-caption"), k("k5", "")];
        let point = |kind: &str| point_of(kind, &own);
        assert_eq!(
            [point("item"), point("numbered"), point("todo")],
            [Point::Sign, Point::Number, Point::Tick].map(Some)
        );
        assert_eq!([point("k2"), point("k3")], [Point::Number, Point::Sign].map(Some));
        assert!(facts("k4", &own).is_caption());
        for none in ["k4", "k5", ordinary_kind(), "nothing"] {
            assert_eq!(point(none), None, "{none}");
        }
        // The points are those that the document groups as a list.
        assert!(CATALOGUE.iter().all(|e| (e.group == "list") == point(e.id).is_some()));
    }

    #[test]
    fn the_quotes_of_languages() {
        assert_eq!(quotes(Some("en-GB")), ("“", "”"));
        assert_eq!(quotes(Some("nb")), ("«", "»"));
        assert_eq!(quotes(Some("de-DE")), ("„", "“"));
        assert_eq!(quotes(None), ("“", "”"));
        assert_eq!([quotes(Some("pt")), quotes(Some("pt_BR"))], [("«", "»"), ("“", "”")]);
        assert_eq!([quotes(Some("zh-Hant-TW")), quotes(Some("zh"))], [("「", "」"), ("“", "”")]);
        // No language that only begins as another.
        assert_eq!(quotes(Some("dak")), ("“", "”"));
    }
}
