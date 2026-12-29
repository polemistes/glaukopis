//! Little documents for the tests, and what they are put together of.

use super::*;

pub fn text(s: &str) -> Inline {
    Inline::Text { text: s.into(), marks: BTreeMap::new() }
}

pub fn marked(s: &str, marks: &[&str]) -> Inline {
    Inline::Text {
        text: s.into(),
        marks: marks.iter().map(|m| ((*m).to_owned(), serde_json::Value::Bool(true))).collect(),
    }
}

/// A field, which says one thing.
pub fn field(says: Says) -> Inline {
    Inline::field(says)
}

/// A number at a place, of the numbering with this id, with what was typed there.
pub fn placed(numbering: &str, number: &str) -> Inline {
    let said = NumberSaid { number: Some(number.into()), ..Default::default() };
    Inline::Place { numbering: numbering.into(), said, marks: BTreeMap::new() }
}

/// The same field, with these marks; anything else as it is.
pub fn with_marks(mut field: Inline, with: BTreeMap<String, serde_json::Value>) -> Inline {
    if let Inline::Field { marks, .. }
    | Inline::CrossRef { marks, .. }
    | Inline::Citation { marks, .. }
    | Inline::Math { marks, .. }
    | Inline::Place { marks, .. } = &mut field
    {
        *marks = with;
    }
    field
}

/// The name or the number of the element of a level.
pub fn field_of(says: Says, level: &str) -> Inline {
    let mut field = Inline::field(says);
    if let Inline::Field { of, .. } = &mut field {
        *of = Some(level.into());
    }
    field
}

/// Words with fields in them, each between braces by what it says, and of which level: `{page}`, `{name-1}`.
pub fn fields(words: &str) -> Vec<Inline> {
    let mut out = Vec::new();
    for (n, piece) in words.split('{').enumerate() {
        let (said, after) =
            if n == 0 { (None, piece) } else { piece.split_once('}').map(|(f, a)| (Some(f), a)).unwrap() };
        if let Some(said) = said {
            let (says, of) = said.split_once('-').map_or((said, None), |(says, of)| (says, Some(of)));
            let says = serde_json::from_value(says.into()).unwrap();
            out.push(of.map_or_else(|| field(says), |of| field_of(says, of)));
        }
        if !after.is_empty() {
            out.push(text(after));
        }
    }
    out
}

/// An element that is seen only where a box shows it, as those in *Boxes*, with a paragraph of such words.
pub fn boxed(id: &str, words: &str) -> Section {
    Section { depth: 1, element: Some(id.into()), blocks: vec![para(fields(words))], ..Default::default() }
}

/// A count by which words may point to it, written as an example.
pub fn count(name: &str, example: &str) -> Inline {
    let mut field = Inline::field(Says::Count);
    if let Inline::Field { written, id, .. } = &mut field {
        *written = Some(example.into());
        *id = name.into();
    }
    field
}

pub fn cite(id: &str, locator: Option<&str>) -> Inline {
    Inline::Citation {
        items: vec![CiteItem { id: id.into(), locator: locator.map(Into::into), ..Default::default() }],
        mode: CiteMode::Normal,
        marks: Default::default(),
    }
}

pub fn para(content: Vec<Inline>) -> Block {
    Block::paragraph(content)
}

/// A paragraph of a kind.
pub fn kind(name: &str, content: Vec<Inline>) -> Block {
    Block::of_kind(name, content)
}

/// The kinds that a document of the types that come with the program can have, as the window hands them over: each with the
/// name that the program has for it in English.
pub fn all_kinds() -> Vec<OwnKind> {
    use kinds::Family::{Paragraph, Words};
    let one = |id: &str, name: &str, family, based_on: &str| OwnKind {
        id: id.into(),
        name: name.into(),
        family,
        based_on: based_on.into(),
        ..OwnKind::default()
    };
    vec![
        one("text", "Text", Paragraph, ""),
        one("quote", "Quotation", Paragraph, ""),
        one("epigraph", "Epigraph", Paragraph, "quote"),
        one("attribution", "Attribution", Paragraph, "quote"),
        one("line", "Verse", Paragraph, ""),
        one("speaker", "Speaker", Paragraph, ""),
        one("direction", "Stage direction", Paragraph, ""),
        one("scene", "Scene heading", Paragraph, ""),
        one("action", "Action", Paragraph, ""),
        one("character", "Character", Paragraph, ""),
        one("dialogue", "Dialogue", Paragraph, ""),
        one("parenthetical", "Parenthetical", Paragraph, ""),
        one("transition", "Transition", Paragraph, ""),
        one("headword", "Headword", Paragraph, ""),
        one("gloss", "Gloss", Paragraph, ""),
        OwnKind { as_written: Some(true), ..one("code", "Code", Paragraph, "") },
        one("break", "Break", Paragraph, ""),
        OwnKind { printed: Some(false), ..one("draft", "Draft note", Paragraph, "") },
        one("foreign", "Foreign", Words, ""),
        one("title", "Title of a work", Words, ""),
        one("term", "Term", Words, ""),
        one("mention", "Mention", Words, ""),
    ]
}

/// What a caption begins with that counts, and the words after it: *Figure 1. An owl.*
pub fn counted(word: &str, words: &str) -> Vec<Inline> {
    vec![text(&format!("{word} ")), count("", "1"), text(&format!(". {words}"))]
}

/// A thing with its caption, after it, or before a table: in a row of the one, for where a test puts it in a text as one
/// block. What the text of a section is made of has the two one after the other ([`loose`]).
pub fn captioned(thing: Block, caption: Vec<Inline>) -> Block {
    if caption.is_empty() {
        return thing;
    }
    let is_table = matches!(thing, Block::Table(_));
    let said = kind(if is_table { kinds::TABLE_CAPTION } else { kinds::CAPTION }, caption);
    Block::Row { items: if is_table { vec![said, thing] } else { vec![thing, said] } }
}

/// Blocks as the window hands them over: a row of one thing alone is no row.
pub fn loose(blocks: Vec<Block>) -> Vec<Block> {
    let mut out = Vec::new();
    for block in blocks {
        match block {
            Block::Row { items } if items.iter().filter(|b| !matches!(b, Block::Paragraph { .. })).count() < 2 => {
                out.extend(items);
            }
            // What stands beside others has its own beside them.
            Block::Row { items } => out.push(Block::Row { items: loose(items) }),
            block => out.push(block),
        }
    }
    out
}

/// A line mark that says nothing; what it says is filled in after.
pub fn mark() -> LineMarkSaid {
    LineMarkSaid::default()
}

/// What a line mark says, for building one in a test.
#[derive(Default)]
pub struct LineMarkSaid {
    pub number: Option<&'static str>,
    pub margin: Option<&'static str>,
    pub indent: u32,
    pub continues: bool,
    pub numbers: NumbersSaid,
}

impl LineMarkSaid {
    pub fn number(self, n: &'static str) -> Self {
        LineMarkSaid { number: Some(n), ..self }
    }
    pub fn margin(self, m: &'static str) -> Self {
        LineMarkSaid { margin: Some(m), ..self }
    }
    pub fn indent(self, indent: u32) -> Self {
        LineMarkSaid { indent, ..self }
    }
    /// What is said of its number in the numbering with this id.
    pub fn numbered(mut self, id: &str, said: serde_json::Value) -> Self {
        self.numbers.insert(id.into(), serde_json::from_value(said).unwrap());
        self
    }
    pub fn continues(self) -> Self {
        LineMarkSaid { continues: true, ..self }
    }
    pub fn done(self) -> Inline {
        Inline::LineMark {
            number: self.number.map(Into::into),
            margin: self.margin.map(Into::into),
            indent: self.indent,
            continues: self.continues,
            numbers: self.numbers,
        }
    }
}

/// A paragraph of a kind whose lines are the words given, each line
/// begun by the mark given with it, if any.
pub fn lines(name: &str, lines: Vec<(Option<Inline>, &str)>) -> Block {
    let mut content = Vec::new();
    for (i, (mark, words)) in lines.into_iter().enumerate() {
        if i > 0 {
            content.push(Inline::Break);
        }
        content.extend(mark);
        if !words.is_empty() {
            content.push(text(words));
        }
    }
    Block::of_kind(name, content)
}

/// A work as a document carries it, by an entry of BibLaTeX.
pub fn reference(id: &str, key: &str, source: &str) -> CarriedReference {
    let entry = bib::parse(source).into_entries().remove(0);
    let mut out =
        CarriedReference { id: id.into(), key: key.into(), entry_type: entry.entry_type, ..Default::default() };
    for (name, value) in entry.fields {
        // By the name that BibLaTeX has for what BibTeX calls so.
        let name = match name.as_str() {
            "journal" => "journaltitle",
            "address" => "location",
            "year" => "date",
            name => name,
        };
        if bib::is_name_field(name) {
            out.names.insert(name.into(), bib::names::parse_list(&bib::latex::decode(&value)));
        } else {
            let value = if bib::is_verbatim_field(name) { value } else { bib::latex::decode(&value) };
            out.fields.insert(name.into(), value);
        }
    }
    out
}

pub fn sample() -> Document {
    Document {
        title: vec![text("Wrath and the hero")],
        contributors: vec![Contributor { name: "A. Scholar".into(), ..Default::default() }],
        language: Some("en-GB".into()),
        sections: vec![
            Section {
                level: 0,
                heading: None,
                blocks: vec![para(vec![text("Before the first section.")])],
                ..Default::default()
            },
            Section {
                level: 1,
                heading: Some(vec![text("The word "), marked("mênis", &["em"])]),
                blocks: vec![
                    para(vec![
                        text("A wrath that is *more* than anger "),
                        cite("r1", Some("73")),
                        text(". It belongs to gods."),
                        Inline::Footnote {
                            content: vec![text("So the scholia; "), cite("r2", None), text(".")],
                            place: None,
                        },
                    ]),
                    kind("quote", vec![text("Sing, goddess, the wrath.")]),
                ],
                element: Some("e1".into()),
                as_: None,
                printed: None,
                depth: 0,
                ..Default::default()
            },
        ],
        references: vec![
            reference(
                "r1",
                "nagy1979",
                "@book{nagy1979, author={Nagy, Gregory}, title={The Best of the {Achaeans}}, publisher={Johns Hopkins University Press}, location={Baltimore}, date={1979}}",
            ),
            reference(
                "r2",
                "west1988",
                "@article{west1988, author={West, M. L.}, title={The Rise of the {Greek} Epic}, journaltitle={Journal of Hellenic Studies}, volume={108}, date={1988}, pages={151--172}}",
            ),
        ],
        ..Default::default()
    }
}
