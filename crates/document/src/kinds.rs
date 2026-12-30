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
//! **No kind comes with the program.** A document has the kinds that it is handed over with ([`OwnKind`]), each of which
//! says whether it is printed and whether it is kept as written, or has that from the kind that it is based on ([`facts`]).
//! A paragraph of a kind that the document does not have is taken as one of the ordinary kind ([`here`]), which every
//! document has ([`ordinary_in`]): what a paragraph is where nothing else is said. Whoever asks something of a kind asks
//! it here and not by its name, so that a kind is what is said of it. What files of other kinds ask of a few of them by
//! their ids lies with those (`crates/core/src/written/kinds.rs`).
//!
//! What stands here by its name is what a text is, which every text can have whatever kinds its document has
//! ([`is_of_any_text`]): the points of a list ([`Point`]), and a caption with the words that it begins with. A kind that is
//! based on one of these is one, with a name and a look of its own.
//!
//! The window has the same rules in `src/lib/project/model/families.ts`, and a test of the same cases.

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

/// A kind that a document has, one that its type brought or one of the writer's own: based on another kind, and as that one
/// where nothing is said of it. What cannot be read is as if it was not said.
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
    /// Whether it is kept as written: every space and sign of it stays as it is typed, and nothing that is typed or pasted in
    /// it is made into anything else.
    #[serde(deserialize_with = "sound", skip_serializing_if = "Option::is_none")]
    pub as_written: Option<bool>,
    /// It is the ordinary kind of the document ([`ordinary_in`]): said of one kind of a list, or of none.
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    pub ordinary: bool,
}

/// The kinds of what is said of something beside it: after an image or an equation, and before a table.
pub const CAPTION: &str = "caption";
pub const TABLE_CAPTION: &str = "table-caption";
/// The kind of the words that a caption begins with from the start: *Figure 1.*
pub const CAPTION_NUMBER: &str = "caption-number";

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

    /// The sort of the points of which this is the kind.
    pub fn of(kind: &str) -> Option<Point> {
        [Point::Sign, Point::Number, Point::Tick].into_iter().find(|point| point.kind() == kind)
    }
}

/// The ordinary kind of a document that says of no other that it is: the kind of a paragraph that says none.
pub const fn ordinary_kind() -> &'static str {
    "text"
}

/// The ordinary kind of a document: what a paragraph is where nothing else is said, and as which one is taken whose kind the
/// document does not have.
pub fn ordinary_in(own: &[OwnKind]) -> &str {
    own.iter().find(|kind| kind.ordinary).map_or(ordinary_kind(), |kind| &kind.id)
}

/// The kinds of a document and after them those that an element has besides, whose own document is another: which is its
/// ordinary one, the document says, and not that element.
pub fn with_more(own: &[OwnKind], more: &[OwnKind]) -> Vec<OwnKind> {
    let more = more.iter().map(|kind| OwnKind { ordinary: false, ..kind.clone() });
    own.iter().cloned().chain(more).collect()
}

/// What every text can have, whatever kinds its document has besides: its ordinary paragraph, a point of a list, a caption
/// and what that begins with.
pub fn is_of_any_text(id: &str, own: &[OwnKind]) -> bool {
    id == ordinary_in(own) || id == CAPTION_NUMBER || is_caption(id) || Point::of(id).is_some()
}

fn is_caption(id: &str) -> bool {
    id == CAPTION || id == TABLE_CAPTION
}

/// The kind of the list of a document that has an id.
fn said<'a>(id: &str, own: &'a [OwnKind]) -> Option<&'a OwnKind> {
    own.iter().find(|kind| kind.id == id)
}

/// The kind that a paragraph is taken as: the one that it says, where the document has it or every text does, else the
/// ordinary one. What it was called it keeps, so that it is right again where the kind comes.
pub fn here<'a>(id: &'a str, own: &'a [OwnKind]) -> &'a str {
    if is_there(id, own) { id } else { ordinary_in(own) }
}

/// Whether a document has a kind, or every text does.
pub fn is_there(id: &str, own: &[OwnKind]) -> bool {
    is_of_any_text(id, own) || said(id, own).is_some()
}

/// Whether a kind is one of words, by the list of the document.
pub fn is_of_words(id: &str, own: &[OwnKind]) -> bool {
    said(id, own).map_or(id == CAPTION_NUMBER, |kind| kind.family == Family::Words)
}

/// A kind and those that it is based on, the nearest first, as far as the document has them or every text does. One that is
/// not there is the ordinary one, and one that is based on itself in the end goes no further round.
pub fn way_of<'a>(id: &'a str, own: &'a [OwnKind]) -> impl Iterator<Item = &'a str> {
    let next = |id: &&str| {
        let base = said(id, own)?.based_on.trim();
        (!base.is_empty()).then(|| here(base, own))
    };
    std::iter::successors(Some(here(id, own)), next).take(8)
}

/// What is known of a kind as far as the shape of a text goes.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Facts {
    pub unprinted: bool,
    pub as_written: bool,
    /// Which sort of point of a list it is; nothing where it is none.
    pub point: Option<Point>,
    /// A caption, whose number is a count among its own words, and which has no other.
    pub is_caption: bool,
}

/// The facts of a kind, by the kinds that the document has, as `factsOf` has it in `src/lib/project/model/families.ts`. From
/// the kind through what each is based on, the first that says a thing gives it. One that nobody says anything of is
/// printed, and not kept as written; one that the document does not have is as the ordinary kind.
pub fn facts(id: &str, own: &[OwnKind]) -> Facts {
    let first = |of: fn(&OwnKind) -> Option<bool>| way_of(id, own).filter_map(|id| said(id, own)).find_map(of);
    Facts {
        unprinted: first(|kind| kind.printed) == Some(false),
        as_written: first(|kind| kind.as_written) == Some(true),
        point: way_of(id, own).find_map(Point::of),
        is_caption: way_of(id, own).any(is_caption),
    }
}

/// Which sort of point of a list a paragraph of a kind is; nothing where it is none.
pub fn point_of(kind: &str, own: &[OwnKind]) -> Option<Point> {
    way_of(kind, own).find_map(Point::of)
}

/// A kind is kept as written: no space or sign of it is changed.
pub fn is_as_written(kind: &str, own: &[OwnKind]) -> bool {
    facts(kind, own).as_written
}

/// A paragraph of a kind is a note to oneself, which is on no page.
pub fn is_draft(kind: &str, own: &[OwnKind]) -> bool {
    facts(kind, own).unprinted
}

/// The quotation marks of some languages.
#[derive(Deserialize)]
struct Quotes {
    /// None of those that stand for all other languages.
    languages: Vec<String>,
    marks: (String, String),
}

/// What the look of a kind says for the quotation mark of the language of the text, before its words or after them.
const QUOTATION_MARK: &str = "@quotation-mark";

/// What a look says that stands before the words of something, or after them, as it is drawn: as it is written, but for the
/// quotation mark of the language of the text.
pub fn about_words(said: &str, is_after: bool, language: Option<&str>) -> String {
    let (open, close) = quotes(language);
    said.replace(QUOTATION_MARK, if is_after { close } else { open })
}

/// The quotation marks of a language: those of the entry that is the nearest to it in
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
        let said = r#"{"id":"k1","name":"","family":"paragraph","basedOn":"","printed":false,"asWritten":true}"#;
        assert_eq!(serde_json::to_string(&read(said)).unwrap(), said);
        let odd = read(r#"{"id":"k1","printed":"no","asWritten":null}"#);
        assert_eq!(odd, OwnKind { id: "k1".into(), ..Default::default() });
        assert_eq!(serde_json::to_string(&odd).unwrap(), r#"{"id":"k1","name":"","family":"paragraph","basedOn":""}"#);
    }

    // The same cases as in `families.test.ts` in `src/lib/project/model/`: the two must agree.
    #[test]
    fn a_kind_is_what_the_document_says_of_it_and_of_what_it_is_based_on() {
        let k = |id: &str, based_on: &str| OwnKind { id: id.into(), based_on: based_on.into(), ..Default::default() };
        let own = [
            k("text", ""),
            OwnKind { printed: Some(false), ..k("aside", "") },
            k("whisper", "aside"),
            OwnKind { printed: Some(true), ..k("shout", "aside") },
            OwnKind { as_written: Some(true), ..k("code", "") },
            OwnKind { as_written: Some(false), ..k("listing", "code") },
            k("odd", "gone"),
            k("c1", "c2"),
            k("c2", "c1"),
        ];
        let of = |id: &str| facts(id, &own);
        let nothing = Facts::default();
        assert_eq!([of("aside"), of("whisper")], [Facts { unprinted: true, ..nothing }; 2]);
        assert_eq!([of("shout"), of("listing")], [nothing; 2]);
        assert_eq!(of("code"), Facts { as_written: true, ..nothing });
        for id in ["text", "odd", "c1", "nothing"] {
            assert_eq!(of(id), nothing, "{id}");
        }
        assert!(is_draft("whisper", &own) && !is_draft("shout", &own) && is_as_written("code", &own));
    }

    #[test]
    fn a_kind_that_the_document_does_not_have_is_as_its_ordinary_one() {
        let k = |id: &str, based_on: &str| OwnKind { id: id.into(), based_on: based_on.into(), ..Default::default() };
        let own = [OwnKind { printed: Some(false), ..k("text", "") }, k("quote", ""), k("odd", "gone")];
        assert_eq!(
            ["quote", "nothing", "caption", "item"].map(|id| here(id, &own)),
            ["quote", "text", "caption", "item"]
        );
        // The ids that some kinds had once are no kinds.
        assert_eq!(["verse", "list"].map(|id| here(id, &[])), ["text"; 2]);
        assert_eq!(["nothing", "odd", "text"].map(|id| is_draft(id, &own)), [true; 3]);
        assert!(!is_draft("quote", &own), "one that is based on nothing has nothing from any other");
        // Where the document has another ordinary kind, `text` is a kind as any other, which it may not have.
        let speech = [OwnKind { ordinary: true, as_written: Some(true), ..k("speech", "") }, k("quote", "gone")];
        assert_eq!(
            ["text", "nothing", "quote", "item"].map(|id| here(id, &speech)),
            ["speech", "speech", "quote", "item"]
        );
        assert!(
            is_as_written("text", &speech) && is_as_written("quote", &speech),
            "what is based on none that is there"
        );
        // What an element has besides, whose own document is another, is no ordinary kind here.
        assert_eq!(ordinary_in(&with_more(&own, &speech)), "text");
        let words = [OwnKind { family: Family::Words, ..k("term", "") }];
        assert_eq!(
            ["term", CAPTION_NUMBER, "text", "nothing"].map(|id| is_of_words(id, &words)),
            [true, true, false, false]
        );
    }

    #[test]
    fn a_kind_that_is_based_on_a_point_of_a_list_or_on_a_caption_is_one() {
        let k = |id: &str, based_on: &str| OwnKind { id: id.into(), based_on: based_on.into(), ..Default::default() };
        let own = [k("k1", "numbered"), k("k2", "k1"), k("k4", "table-caption"), k("k5", "")];
        let point = |kind: &str| point_of(kind, &own);
        assert_eq!(
            [point("item"), point("numbered"), point("todo"), point("k2")],
            [Point::Sign, Point::Number, Point::Tick, Point::Number].map(Some)
        );
        assert!(facts("k4", &own).is_caption && !facts("k2", &own).is_caption);
        for none in ["k4", "k5", ordinary_kind(), "nothing"] {
            assert_eq!(point(none), None, "{none}");
        }
    }

    #[test]
    fn the_quotes_of_languages() {
        let about = [false, true].map(|is_after| about_words("(@quotation-mark @page", is_after, Some("nb")));
        assert_eq!(about, ["(« @page", "(» @page"], "nothing else that is written there is looked up");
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
