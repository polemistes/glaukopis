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
//! what stands among other kinds and what is on no page, what each is based on, and
//! what its style is called in Word and Writer. Whoever asks something of a
//! kind asks it here and not by its name, so that a kind is what is said of it.
//! The interface has the same facts (`src/lib/project/model/families.ts`)
//! and adds what each kind does while writing; the contract test holds the
//! two alike.

use std::sync::LazyLock;

use serde::{Deserialize, Serialize};

/// Of paragraphs, or of words within them.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Family {
    #[default]
    Paragraph,
    Words,
}

/// A kind of the writer's own, as the document carries it: based on another
/// kind, and as that one where the design says nothing of it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct OwnKind {
    pub id: String,
    pub name: String,
    pub family: Family,
    /// The id of the kind it is based on; text, where it says nothing.
    pub based_on: String,
}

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
    /// Whether a numbering counts its lines.
    pub counted: bool,
    /// Whether it may also stand on words, as a speaker and a direction may.
    pub words: bool,
    /// Whether paragraphs of it stand among those of another kind, and do not part those under the name of that in the
    /// margin.
    pub among: bool,
    /// Whether paragraphs of it that stand together have no name of their kind in the margin.
    pub plain: bool,
    /// Whether it is no part of the text that is printed.
    pub unprinted: bool,
}

const fn entry(
    id: &'static str,
    family: Family,
    group: &'static str,
    based_on: Option<&'static str>,
    style: &'static str,
    counted: bool,
) -> Entry {
    let words = false;
    Entry { id, family, group, based_on, style, counted, words, among: false, plain: false, unprinted: false }
}

/// A kind of paragraph that stands among others, and may also stand on words.
const fn among(id: &'static str, style: &'static str) -> Entry {
    Entry { words: true, among: true, ..entry(id, Family::Paragraph, "none", None, style, false) }
}

/// The kinds that come with the application, in the order the tools list
/// them, as `src/lib/project/model/families.ts` has them. The ids are
/// stored in projects and must not change.
pub const CATALOGUE: &[Entry] = {
    use Family::{Paragraph, Words};
    &[
        Entry { plain: true, ..entry("text", Paragraph, "none", None, "Body Text", true) },
        // A quotation set off from the text, one at the head of a part, and the line that names the source.
        entry("quote", Paragraph, "quote", None, "Block Text", true),
        entry("epigraph", Paragraph, "none", Some("quote"), "Epigraph", true),
        entry("attribution", Paragraph, "none", Some("quote"), "Attribution", false),
        // Verse, which serves poetry, drama and transcripts alike: the lines, the speaker, the stage direction.
        entry("line", Paragraph, "lines", None, "Line", true),
        among("speaker", "Speaker"),
        among("direction", "Stage Direction"),
        // A screenplay.
        entry("scene", Paragraph, "none", None, "Scene Heading", true),
        entry("action", Paragraph, "none", None, "Action", true),
        entry("character", Paragraph, "none", None, "Character", true),
        entry("dialogue", Paragraph, "none", None, "Dialogue", true),
        entry("parenthetical", Paragraph, "none", None, "Parenthetical", true),
        entry("transition", Paragraph, "none", None, "Transition", true),
        // A glossary.
        entry("headword", Paragraph, "glossary", None, "Headword", true),
        entry("gloss", Paragraph, "glossary", None, "Gloss", true),
        // Lists, which the program that writes the document sets.
        entry("item", Paragraph, "list", None, "", true),
        entry("numbered", Paragraph, "list", None, "", true),
        // A point to tick, ticked or not.
        entry("todo", Paragraph, "list", None, "", true),
        // What is said of an image, a table or an equation: after it, and before a table.
        entry(CAPTION, Paragraph, "none", None, "Caption", false),
        entry(TABLE_CAPTION, Paragraph, "none", Some(CAPTION), "Table Caption", false),
        entry("code", Paragraph, "code", None, "Source Code", true),
        entry("break", Paragraph, "none", None, "Section Break", false),
        // A note to oneself.
        Entry { unprinted: true, ..entry("draft", Paragraph, "none", None, "", false) },
        // Kinds of words.
        entry("foreign", Words, "words", None, "Foreign", false),
        entry("title", Words, "words", None, "Title of a Work", false),
        entry("term", Words, "words", None, "Term", false),
        entry("mention", Words, "words", None, "Mention", false),
        // What a caption begins with, *Figure 1.*
        entry("caption-number", Words, "words", None, "Caption Number", false),
        entry("highlight", Words, "words", None, "", false),
    ]
};

/// The kinds of what is said of something beside it: after an image or an equation, and before a table.
pub const CAPTION: &str = "caption";
pub const TABLE_CAPTION: &str = "table-caption";

/// The ids that some kinds had once, and what they are now.
pub fn renamed(id: &str) -> &str {
    match id {
        "verse" => "line",
        "list" => "item",
        other => other,
    }
}

pub fn entry_of(id: &str) -> Option<&'static Entry> {
    let id = renamed(id);
    CATALOGUE.iter().find(|e| e.id == id)
}

/// What is known of a kind as far as the shape of a text goes: how the
/// document groups paragraphs of it, whether a numbering counts its lines,
/// whether it may also stand on words, whether it stands among others and
/// is printed, and the kind of the catalogue it rests on. Of a kind of the writer's own, through what it is based on, as
/// `factsOf` has it in `src/lib/project/model/families.ts`: one based on
/// text, or on nothing that is known, has text's facts, and so has one that
/// is not known at all.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Facts {
    pub group: &'static str,
    pub counted: bool,
    pub words: bool,
    pub among: bool,
    pub unprinted: bool,
    /// The id of the kind of the catalogue the kind is, or rests on.
    pub base: &'static str,
}

impl Facts {
    fn of(e: &'static Entry) -> Facts {
        let &Entry { id: base, group, counted, words, among, unprinted, .. } = e;
        Facts { group, counted, words, among, unprinted, base }
    }

    /// A caption, whose number is a count among its own words, and which has no other.
    pub fn is_caption(&self) -> bool {
        self.base == CAPTION || self.base == TABLE_CAPTION
    }
}

pub fn facts(id: &str, own: &[OwnKind]) -> Facts {
    let mut seen: Vec<&str> = Vec::new();
    let mut at = renamed(id);
    while seen.len() < 8 && !seen.contains(&at) {
        seen.push(at);
        if let Some(e) = entry_of(at) {
            return Facts::of(e);
        }
        let Some(kind) = own.iter().find(|k| k.id == at) else { break };
        let base = kind.based_on.trim();
        at = if base.is_empty() { "text" } else { renamed(base) };
    }
    Facts::of(entry_of("text").expect("text is of the catalogue"))
}

/// A paragraph of a kind is a note to oneself, which is on no page.
pub fn is_draft(kind: &str, own: &[OwnKind]) -> bool {
    facts(kind, own).unprinted
}

/// Whether paragraphs of a kind that stand together are no passage of themselves. This a kind of the writer's own does not
/// have from the one it is based on: what is given a kind of its own is told by that from the text around it.
pub fn is_plain(kind: &str) -> bool {
    entry_of(kind).is_some_and(|e| e.plain)
}

/// The kind of the catalogue that is so, as which what the program makes itself is counted.
pub fn plain_kind() -> &'static str {
    CATALOGUE.iter().find(|e| e.plain).map_or("", |e| e.id)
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
        let is = OwnKind { id: "k1".into(), name: "Letter".into(), family: Family::Words, based_on: "foreign".into() };
        assert_eq!(read, is);
    }

    #[test]
    fn the_facts_of_kinds_follow_the_chain_of_what_they_are_based_on() {
        let f = |id: &str, based_on: &str| OwnKind {
            id: id.into(),
            name: id.into(),
            family: Family::Paragraph,
            based_on: based_on.into(),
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
        assert!(of("line").counted && !of("speaker").counted && of("text").counted && !of("attribution").counted);
        assert!(of("speaker").words && of("direction").words && !of("line").words && !of("title").words);
        // The old ids are read.
        assert_eq!(of("verse").base, "line");
        assert_eq!(of("list").base, "item");
        // A kind of the writer's own takes the facts of what it is based on.
        let speaker =
            Facts { group: "none", counted: false, words: true, among: true, unprinted: false, base: "speaker" };
        assert_eq!(of("chorus"), speaker);
        assert!(is_draft("aside", &own) && !is_draft("chorus", &own));
        assert_eq!(of("verse2").base, "line");
        assert_eq!(of("verse2").group, "lines");
        // One based on text, or on nothing that is known, has text's; so has one not known at all.
        let text = Facts { group: "none", counted: true, words: false, among: false, unprinted: false, base: "text" };
        for id in ["letter", "odd", "c1", "nothing"] {
            assert_eq!(of(id), text, "{id}");
            // But paragraphs of it that stand together are told from the text around them.
            assert!(!is_plain(id), "{id}");
        }
        assert!(is_plain("text") && plain_kind() == "text");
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
