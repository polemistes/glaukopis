//! Fields: names and numbers in a text that follow when what they say is another, and what lists the counts among them.
//!
//! What a field says is told by the engine of the pages ([`Form::fields`](super::form::Form::fields),
//! [`Form::things`](super::form::Form::things)). Word and Writer have fields of their own for some of it, which follow
//! when the file is changed there: a count, the title, the name and the number of an element that the text stands in, and the
//! numbers of pages, which LaTeX has too. Such a field is written as two pieces of their own markup around the words that it
//! says ([`Follows`]), since Pandoc gives a look to words and to nothing else: so the look is that of the words, and
//! `word/right.rs` and `writer/content.rs` give it to the whole field. Everything else is the words that it says.
//!
//! A count that has the same standing before it as another is counted with that, and the word there is its label:
//! *Figure*, *Plate*. In Word and Writer it is the name of what counts it, as in a caption that is made there; and by it a
//! list of figures finds what it lists, in every kind of file.

use std::collections::{BTreeMap, HashMap};

use serde_json::{Value, json};

use super::choices::FieldsAs;
use super::form::Set;
use super::package::xml;
use super::pandoc::{Converter, Flavour, looked, tokens};
use crate::document::{Document, Inline, Says, Section, plain, walk};
use glaukopis_pages::{Sign, Written};

/// What follows by itself in a file that a field is written into.
#[derive(Debug, Clone, PartialEq)]
enum Follows {
    Count(Counting),
    /// The number of the page that it stands on, and how many pages there are.
    Page,
    Pages,
    Title,
    /// The words between the two ends of a place: the name of an element, or its number, by the name of the place.
    Words(String),
    /// The number of the page that a place is on.
    PageOf(String),
}

/// How a count is counted in a word processor.
#[derive(Debug, Clone, PartialEq)]
struct Counting {
    /// Its form: `1`, `a`, `A`, `i` or `I`.
    form: char,
    value: u32,
    /// It does not follow on from the last of its label, and is counted anew from itself.
    anew: bool,
    /// What counts it is called in Word, and in Writer.
    word: String,
    writer: String,
    /// Its id, by which Writer points to it.
    id: String,
}

/// The names and the numbers of elements that fields say, and by which places these are found in Word and Writer.
#[derive(Debug, Default)]
pub(super) struct Named {
    /// By the id of the field, the name of the place.
    by_field: HashMap<String, String>,
    /// By the element, and whether it is its name: the name of the place and its number.
    places: HashMap<(String, bool), (String, usize)>,
}

/// A count as a list of what has its label has it, where the program writes the list.
#[derive(Debug, Clone)]
pub struct Counted {
    pub label: String,
    /// What its paragraph says, or the shorter words that it has for a list.
    pub words: Vec<Value>,
}

/// What stands for the number of a page until the file is opened, where nobody knows it.
const UNKNOWN: &str = "1";

/// The id of the place of a count that a list goes to, by its number among [`Extras::counts`](super::pandoc::Extras).
pub(super) fn place_of_count(n: usize) -> String {
    format!("gk-count-{n}")
}

/// The number of the count that has such an id.
pub(super) fn count_of_place(id: &str) -> Option<usize> {
    id.strip_prefix("gk-count-")?.parse().ok()
}

impl Counting {
    /// A field of Word, as Word writes one in a caption: `SEQ Figure \* ARABIC`, told where it begins anew (`\r`).
    fn word_code(&self) -> String {
        let format = match self.form {
            'a' => "alphabetic",
            'A' => "ALPHABETIC",
            'i' => "roman",
            'I' => "ROMAN",
            _ => "ARABIC",
        };
        let anew = if self.anew { format!(" \\r {}", self.value) } else { String::new() };
        format!("SEQ {} \\* {format}{anew}", self.word)
    }

    /// A sequence of Writer, as Writer writes one: counted on from the last of it, or anew from itself.
    fn writer_tag(&self) -> String {
        let name = xml(&self.writer);
        let formula = if self.anew { format!("ooow:{}", self.value) } else { format!("ooow:{name}+1") };
        let letters = if matches!(self.form, 'a' | 'A') { " style:num-letter-sync=\"true\"" } else { "" };
        format!(
            "<text:sequence text:ref-name=\"ref{}\" text:name=\"{name}\" text:formula=\"{formula}\" \
             style:num-format=\"{}\"{letters}>",
            xml(&self.id),
            self.form,
        )
    }
}

/// The code of a field of Word between its marks, with what it says to come before the last of them. What Word is to
/// work out as it opens the file is told so.
pub(super) fn word_field(code: &str, dirty: bool) -> [String; 2] {
    let dirty = if dirty { " w:dirty=\"true\"" } else { "" };
    [
        format!(
            "<w:r><w:fldChar w:fldCharType=\"begin\"{dirty}/></w:r><w:r><w:instrText xml:space=\"preserve\"> {} \
             </w:instrText></w:r><w:r><w:fldChar w:fldCharType=\"separate\"/></w:r>",
            xml(code)
        ),
        "<w:r><w:fldChar w:fldCharType=\"end\"/></w:r>".to_owned(),
    ]
}

impl Follows {
    /// What is written before what it says, and after it.
    fn around(&self, flavour: Flavour) -> Option<(&'static str, [String; 2])> {
        let tag = |open: String| {
            let name = open[1..].split([' ', '>']).next().unwrap_or_default().to_owned();
            [open, format!("</{name}>")]
        };
        Some(match flavour {
            Flavour::Docx => (
                "openxml",
                match self {
                    Follows::Count(of) => word_field(&of.word_code(), false),
                    Follows::Page => word_field("PAGE", true),
                    Follows::Pages => word_field("NUMPAGES", true),
                    Follows::Title => word_field("TITLE \\* MERGEFORMAT", false),
                    Follows::Words(place) => word_field(&format!("REF {place} \\h \\* MERGEFORMAT"), false),
                    Follows::PageOf(place) => word_field(&format!("PAGEREF {place} \\h"), true),
                },
            ),
            Flavour::Odt => (
                "opendocument",
                tag(match self {
                    Follows::Count(of) => of.writer_tag(),
                    Follows::Page => "<text:page-number text:select-page=\"current\">".into(),
                    Follows::Pages => "<text:page-count>".into(),
                    Follows::Title => "<text:title>".into(),
                    Follows::Words(place) => {
                        format!("<text:bookmark-ref text:reference-format=\"text\" text:ref-name=\"{}\">", xml(place))
                    }
                    // In the form that the style of that page numbers it: none is said.
                    Follows::PageOf(place) => format!("<text:bookmark-ref text:ref-name=\"{}\">", xml(place)),
                }),
            ),
            Flavour::Latex | Flavour::Plain => return None,
        })
    }

    /// In LaTeX, whose pages are counted as it sets them: nothing for what is words there.
    fn latex(&self, nth: u32) -> Option<String> {
        Some(match self {
            // The number of the page is known where the page is done, and not where its words are read.
            Follows::Page => format!("{{\\phantomsection\\label{{gk-page-{nth}}}\\pageref*{{gk-page-{nth}}}}}"),
            Follows::Pages => "\\pageref*{LastPage}".into(),
            Follows::PageOf(place) => format!("\\pageref{{{place}}}"),
            Follows::Count(_) | Follows::Title | Follows::Words(_) => return None,
        })
    }
}

impl Converter<'_> {
    /// Whether pages are counted where the document is written.
    fn has_pages(&self) -> bool {
        self.extras.flavour != Flavour::Plain
    }

    /// What a field says, with the words that go with it: those are there only where it says something.
    pub(super) fn field(&self, field: &Inline) -> Vec<Value> {
        let Inline::Field { says, id, marks, before, after, written, .. } = field else { return Vec::new() };
        let x = &self.extras;
        let known = |of: &HashMap<String, String>| of.get(id).cloned().unwrap_or_default();
        let (follows, said) = match says {
            Says::Count => {
                let count = x.form.things.get(id);
                let follows = count.and_then(|count| self.counting(id, count, written.as_deref().unwrap_or("1")));
                (follows.map(Follows::Count), count.map(|count| count.number.clone()).unwrap_or_default())
            }
            Says::Page if self.has_pages() => (Some(Follows::Page), self.on_pages(id)),
            Says::Pages if self.has_pages() => (Some(Follows::Pages), self.on_pages(id)),
            // What no word processor has a field for is what it said there, where the pages were asked.
            Says::Next | Says::Previous | Says::Notes => {
                (None, x.form.on_pages.said.get(id).cloned().unwrap_or_default())
            }
            Says::Title => (Some(Follows::Title), known(&x.form.fields)),
            Says::Name | Says::Number => (x.named.by_field.get(id).cloned().map(Follows::Words), known(&x.form.fields)),
            _ => (None, known(&x.form.fields)),
        };
        if said.trim().is_empty() {
            return Vec::new();
        }
        let mut words = Vec::new();
        tokens(before, &mut words);
        words.extend(self.following(follows, &said));
        tokens(after, &mut words);
        let mut out = self.wrap(words, marks);
        if let Some(anchor) = x.anchor(id) {
            out.insert(0, anchor);
        }
        out
    }

    /// The number of the page that something is on, by its id and the name of its place.
    pub(super) fn page_of(&self, target: &str, place: &str) -> Option<Vec<Value>> {
        let said = self.extras.form.on_pages.page_of.get(target).map_or(UNKNOWN, String::as_str);
        self.has_pages().then(|| self.following(Some(Follows::PageOf(place.to_owned())), said))
    }

    /// What a field said that only the pages know.
    fn on_pages(&self, field: &str) -> String {
        self.extras.form.on_pages.said.get(field).cloned().unwrap_or_else(|| UNKNOWN.to_owned())
    }

    /// What follows by itself in the file, with what it says now; the words alone where nothing does.
    fn following(&self, follows: Option<Follows>, said: &str) -> Vec<Value> {
        let x = &self.extras;
        let mut words = Vec::new();
        tokens(said, &mut words);
        let as_words = x.has_styles() && x.choices.fields == FieldsAs::Words;
        // The number of a page is a field all the same where nobody has asked what it was.
        let is_known = |follows: &Follows| {
            !matches!(follows, Follows::Page | Follows::Pages | Follows::PageOf(_)) || x.form.by_pages
        };
        let Some(follows) = follows.filter(|follows| !(x.is_apart() || as_words && is_known(follows))) else {
            return words;
        };
        let raw = |format: &str, text: String| json!({"t": "RawInline", "c": [format, text]});
        if x.flavour == Flavour::Latex {
            x.frames.set(x.frames.get() + 1);
            return follows.latex(x.frames.get()).map_or(words, |tex| vec![raw("latex", tex)]);
        }
        let Some((format, [open, close])) = follows.around(x.flavour) else { return words };
        words.insert(0, raw(format, open));
        words.push(raw(format, close));
        words
    }

    /// How a count is counted in a word processor, where it can be: not where it is a sign, `*`.
    fn counting(&self, id: &str, count: &Written, example: &str) -> Option<Counting> {
        let x = &self.extras;
        if x.is_apart() || !matches!(x.flavour, Flavour::Docx | Flavour::Odt) {
            return None;
        }
        let form = Sign::last_form(example)?;
        let value = value_of(count.number.trim(), form)?;
        let last = x.counted.borrow_mut().insert(count.label.clone(), value);
        Some(Counting {
            form,
            value,
            anew: last.map_or(value != 1, |last| value != last + 1),
            word: sequence_name(&count.label, self.language, true),
            writer: sequence_name(&count.label, self.language, false),
            id: id.to_owned(),
        })
    }

    /// What a line says as words alone: without its notes, and with nothing in it that is gone to or that follows.
    pub(super) fn plainly(&self, line: &[Inline]) -> String {
        super::pandoc::plain_of(&self.as_said(line))
    }

    /// The same as it is set.
    fn as_said(&self, line: &[Inline]) -> Vec<Value> {
        let is_said = |inline: &&Inline| {
            !matches!(
                inline,
                Inline::Footnote { .. } | Inline::Citation { .. } | Inline::LineMark { .. } | Inline::Place { .. }
            )
        };
        let line: Vec<Inline> = line
            .iter()
            .filter(is_said)
            .map(|inline| if matches!(inline, Inline::Break) { space() } else { inline.clone() })
            .collect();
        self.extras.set_apart(|| self.inlines(&line))
    }

    // ---- lists of what is counted

    /// What a paragraph has at its head for a list of what its counts count: in LaTeX what is written into the list, and
    /// where the program writes the list the place that this goes to. Word and Writer find the counts themselves.
    pub(super) fn listed(&self, content: &[Inline], short: Option<&str>) -> Vec<Value> {
        let x = &self.extras;
        let counts = content.iter().enumerate().filter_map(|(n, inline)| match inline {
            Inline::Field { says: Says::Count, id, .. } => Some((n, x.form.things.get(id)?)),
            _ => None,
        });
        let counts = counts.filter(|(_, count)| !count.label.is_empty() && !x.is_apart());
        let short = short.map(str::trim).filter(|short| !short.is_empty());
        let mut out = Vec::new();
        for (n, count) in counts {
            let mut words = Vec::new();
            // What stands up to it, as the pages have it in such a list.
            let called = count.whole.replace(' ', "\u{a0}");
            match x.flavour {
                Flavour::Docx => {}
                Flavour::Latex => {
                    tokens(&called, &mut words);
                    let after = match short {
                        Some(short) => vec![json!({"t": "Str", "c": short})],
                        None => self.as_said(&after_count(&content[n + 1..])),
                    };
                    let tex = |tex: String| json!({"t": "RawInline", "c": ["latex", tex]});
                    if !words.is_empty() && !after.is_empty() {
                        words.push(tex("\\enspace ".into()));
                    }
                    words.extend(after);
                    let listed = match count.label.as_str() {
                        "figure" => "\\figurelisted{".to_owned(),
                        "table" => "\\tablelisted{".to_owned(),
                        own => {
                            let float = super::latex::own_float(own);
                            format!("\\phantomsection\\addcontentsline{{l{float}}}{{{float}}}{{")
                        }
                    };
                    out.push(tex(listed));
                    out.extend(words);
                    out.push(tex("}".into()));
                }
                Flavour::Odt | Flavour::Plain => {
                    let words = match short {
                        Some(short) => {
                            let between = between(&content[n + 1..]);
                            tokens(&format!("{called}{between}{short}"), &mut words);
                            words
                        }
                        None => self.as_said(content),
                    };
                    let mut all = x.counts.borrow_mut();
                    all.push(Counted { label: count.label.clone(), words });
                    out.push(json!({"t": "Span", "c": [[place_of_count(all.len() - 1), [], []], []]}));
                }
            }
        }
        out
    }

    // ---- the names and the numbers of elements

    /// Finds the element whose name or number each field says, among those that the field stands in, where that stands in
    /// the file as it is said: a field of Word or Writer says what stands there.
    pub(super) fn names_said(&self, doc: &Document) -> Named {
        let mut out = Named::default();
        if !matches!(self.extras.flavour, Flavour::Docx | Flavour::Odt) {
            return out;
        }
        let form = &self.extras.form;
        // Each that the text stands in: how deep, its element, its name and its number.
        type Over = (u8, String, String, String);
        let one = |deep: u8, element: &Option<String>, name: &[Inline], there: usize| -> Option<Over> {
            let number = form.there(there).number.as_ref().map(|number| number.number.clone()).unwrap_or_default();
            Some((deep, element.clone()?, plain(name).trim().to_owned(), number))
        };
        let mut find = |sections: &[Section], first: Option<Over>| {
            let mut over: Vec<Over> = first.into_iter().collect();
            for section in sections {
                let deep = section.depth() + 1;
                over.retain(|of| of.0 < deep);
                if section.depth() > 0 {
                    over.extend(one(
                        deep,
                        &section.element,
                        section.heading.as_deref().unwrap_or_default(),
                        section.there,
                    ));
                }
                walk(&section.blocks, &mut |_| {}, &mut |line| {
                    each_field(line, &mut |says, id| {
                        let Some(said) = form.fields.get(id).map(|said| said.trim()).filter(|said| !said.is_empty())
                        else {
                            return;
                        };
                        let is_name = says == Says::Name;
                        let its = |of: &&Over| if is_name { of.2 == said } else { of.3 == said };
                        let Some(found) = over.iter().rev().find(its) else { return };
                        let next = out.places.len() + 1;
                        let place = out.places.entry((found.1.clone(), is_name));
                        let (place, _) = place.or_insert_with(|| (format!("_Ref9{next:08}"), next));
                        out.by_field.insert(id.to_owned(), place.clone());
                    });
                });
            }
        };
        find(&doc.sections, None);
        for part in &doc.parts {
            find(&part.sections, one(0, &part.element, &part.title, part.there));
        }
        out
    }

    /// The name of an element, or its number, between the two ends of its place, where a field says it.
    pub(super) fn said_elsewhere(&self, element: Option<&str>, is_name: bool, words: Vec<Value>) -> Vec<Value> {
        let place = element.and_then(|element| self.extras.named.places.get(&(element.to_owned(), is_name)));
        let Some((name, nth)) = place.filter(|_| !words.is_empty() && !self.extras.is_apart()) else { return words };
        let (format, open, close) = match self.extras.flavour {
            Flavour::Docx => {
                let id = 600_000 + nth;
                (
                    "openxml",
                    format!("<w:bookmarkStart w:id=\"{id}\" w:name=\"{name}\"/>"),
                    format!("<w:bookmarkEnd w:id=\"{id}\"/>"),
                )
            }
            _ => (
                "opendocument",
                format!("<text:bookmark-start text:name=\"{name}\"/>"),
                format!("<text:bookmark-end text:name=\"{name}\"/>"),
            ),
        };
        super::pandoc::within(format, open, words, &close)
    }

    /// Words in a style of their own: by its name in Word and Writer, and elsewhere as nearly as every kind of file has it.
    pub(super) fn styled_words(&self, style: &str, set: &Set, words: Vec<Value>) -> Vec<Value> {
        match self.extras.flavour {
            Flavour::Docx | Flavour::Odt => {
                vec![json!({"t": "Span", "c": [["", [], [["custom-style", style]]], words]})]
            }
            _ => {
                let words = looked(words, set);
                if set.raise > 0.1 { vec![json!({"t": "Superscript", "c": words})] } else { words }
            }
        }
    }
}

fn space() -> Inline {
    Inline::Text { text: " ".into(), marks: BTreeMap::new() }
}

/// Shows the fields in a line, and in its notes, that say the name or the number of an element.
fn each_field(line: &[Inline], show: &mut dyn FnMut(Says, &str)) {
    for inline in line {
        match inline {
            Inline::Field { says: says @ (Says::Name | Says::Number), id, .. } => show(*says, id),
            Inline::Footnote { content, .. } => each_field(content, show),
            _ => {}
        }
    }
}

/// Stands between a count and the words after it.
fn stands_between(c: char) -> bool {
    c.is_whitespace() || matches!(c, '.' | ':' | ')' | ']' | '–' | '—')
}

/// What stands between a count and the words after it: `. `.
fn between(after: &[Inline]) -> &str {
    let Some(Inline::Text { text, .. }) = after.first() else { return " " };
    let long = text.find(|c| !stands_between(c)).unwrap_or(text.len());
    if long == 0 { " " } else { &text[..long] }
}

/// What stands after a count in its paragraph, without what stands between the two.
fn after_count(after: &[Inline]) -> Vec<Inline> {
    let mut after = after.to_vec();
    if let Some(Inline::Text { text, .. }) = after.first_mut() {
        *text = text.trim_start_matches(stands_between).to_owned();
    }
    after
}

/// Every count in some blocks, by its id.
pub(super) fn counts_in<'a>(line: &'a [Inline], out: &mut Vec<&'a str>) {
    for inline in line {
        match inline {
            Inline::Field { says: Says::Count, id, .. } => out.push(id),
            Inline::Footnote { content, .. } => counts_in(content, out),
            _ => {}
        }
    }
}

/// The value of a number written in a form.
fn value_of(own: &str, form: char) -> Option<u32> {
    match form {
        '1' => own.parse().ok(),
        'i' | 'I' => crate::written::roman::value(&own.chars().collect::<Vec<_>>()),
        'a' | 'A' => {
            // a … z, aa, bb …
            let first = own.chars().next()?;
            let at = u32::from(first).checked_sub(u32::from(form)).filter(|at| *at < 26)?;
            let times = u32::try_from(own.chars().count()).ok()?;
            own.chars().all(|c| c == first).then_some((times - 1) * 26 + at + 1)
        }
        _ => None,
    }
}

/// What counts a label in a word processor: in Word what it is called in the language of the document, as Word
/// names the field of a caption that the writer makes there (`SEQ Figur`); in Writer its own names of the
/// program's (`Figure`, `Table`). One of the writer's own is called by its name. A space is `_`. What stands before the
/// count is no word, as in *(1)*, where a formula is numbered.
pub(crate) fn sequence_name(label: &str, language: Option<&str>, word: bool) -> String {
    let called = match (label, word) {
        ("figure", true) => crate::document::term(language, "document-figure"),
        ("table", true) => crate::document::term(language, "document-table"),
        ("figure", false) => "Figure".into(),
        ("table", false) => "Table".into(),
        (own, _) => own.to_owned(),
    };
    let name: String = called
        .trim()
        .chars()
        .map(|c| if c.is_whitespace() { '_' } else { c })
        .filter(|c| c.is_alphanumeric() || *c == '_')
        .collect();
    if name.is_empty() { "Equation".into() } else { name }
}
