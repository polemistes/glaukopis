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
    Inline::Field { says, of: None, written: None, id: String::new(), marks: BTreeMap::new() }
}

/// The name or the number of the element of a level.
pub fn field_of(says: Says, level: &str) -> Inline {
    Inline::Field { says, of: Some(level.into()), written: None, id: String::new(), marks: BTreeMap::new() }
}

/// A count by which words may point to it, written as an example.
pub fn count(id: &str, written: &str) -> Inline {
    Inline::Field { says: Says::Count, of: None, written: Some(written.into()), id: id.into(), marks: BTreeMap::new() }
}

pub fn cite(id: &str, locator: Option<&str>) -> Inline {
    Inline::Citation {
        items: vec![CiteItem { id: id.into(), locator: locator.map(Into::into), ..Default::default() }],
        mode: CiteMode::Normal,
    }
}

pub fn para(content: Vec<Inline>) -> Block {
    Block::paragraph(content)
}

/// A paragraph of a kind.
pub fn kind(name: &str, content: Vec<Inline>) -> Block {
    Block::of_kind(name, content)
}

/// A line mark that says nothing; what it says is filled in after.
pub fn mark() -> LineMarkSaid {
    LineMarkSaid::default()
}

/// What a line mark says, for building one in a test.
#[derive(Default)]
pub struct LineMarkSaid {
    pub number: Option<&'static str>,
    pub uncounted: bool,
    pub hidden: bool,
    pub shown: bool,
    pub margin: Option<&'static str>,
    pub indent: u32,
    pub continues: bool,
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
    pub fn hidden(self) -> Self {
        LineMarkSaid { hidden: true, ..self }
    }
    pub fn uncounted(self) -> Self {
        LineMarkSaid { uncounted: true, ..self }
    }
    pub fn shown(self) -> Self {
        LineMarkSaid { shown: true, ..self }
    }
    pub fn continues(self) -> Self {
        LineMarkSaid { continues: true, ..self }
    }
    pub fn done(self) -> Inline {
        Inline::LineMark {
            number: self.number.map(Into::into),
            counted: !self.uncounted,
            hidden: self.hidden,
            shown: self.shown,
            margin: self.margin.map(Into::into),
            indent: self.indent,
            continues: self.continues,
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
