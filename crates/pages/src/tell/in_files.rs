//! What the kinds of file that have no pages of ours are told of a document (`export/` in the core): what each element
//! is called, its number and where it begins, as they are on the pages. Nothing is put on a page for it. A text where it
//! is written is told the same ([`told_where_written`]).

use std::collections::HashMap;

use serde::Serialize;

use crate::read::adjusting::Nearer;
use crate::read::asked::Answers;
use crate::read::carried::AsDeep;
use crate::read::counting::{Sign, Written};
use crate::read::design::{Design, Together};
use crate::read::made::{AUTHORS, Listed};
use crate::read::order::{Stretch, in_order, print_names};
use crate::read::reading::{Item, Read, Step, What, heading_style, level_in_files, read_counted};
use crate::read::ready::To;
use crate::read::settings::Begins;
use crate::read::within::Within;
use crate::set::numbered::{self, InFiles};
use glaukopis_document::kinds::ordinary_kind;
use glaukopis_document::parts::GeneratedPart;
use glaukopis_document::{Document, joined};

/// What the kinds of file that have no pages of ours are told of an element
/// (`export/`), so that its name, its number and what it begins on are as
/// they are on the pages.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Told {
    pub element: Option<String>,
    /// The style of its name; none of one that can have neither a name nor a number.
    pub style: Option<String>,
    /// Its number, where it has one, as it stands before its name.
    pub number: Option<Written>,
    /// Its name is printed.
    pub printed: bool,
    /// The style that text has in it, where that is another than usual.
    pub text: Option<String>,
    /// It begins a page, and which.
    pub begins: Option<Begins>,
    /// The designs of its pages, where it has some of its own.
    pub pages: Vec<String>,
    /// The id of the level or the other part it is.
    pub is: Option<String>,
    /// It is an other part, a preface, a contents.
    pub other: bool,
    /// How deep its name stands in the file, 1 for the first: a level by its place among the levels, an other part as
    /// the level it is like, or else as deep as it stands.
    pub level: u8,
    /// Its number stands on a line over its name, and not before it, as its level says; none where that says nothing.
    pub number_over: Option<bool>,
    /// How the pages are numbered from where it begins, where that is another than before it (`numbered.rs`).
    pub numbers: Option<InFiles>,
    /// Of a contents that asks what Word and Writer cannot make of the names alone: its entries as they stand on the
    /// pages.
    pub listed: Option<Vec<Listed>>,
    /// The line of its authors, where it has one.
    pub authors: Option<Byline>,
    /// The notes are counted from 1 again where it begins.
    pub notes_anew: bool,
    /// Of a list of figures or of tables: what the counts that it lists count ([`Written::label`]), as the pages list them.
    pub lists: Option<String>,
}

/// The line of an element's authors as it is printed of its name.
#[derive(Debug, Clone, PartialEq)]
pub struct Byline {
    /// It stands over the name, and not under it.
    pub over: bool,
    /// The name of its style in the design.
    pub style: String,
    /// The names, joined as the language of the document joins them; the sign of the style is not in it.
    pub words: String,
}

/// The numbers of what stands in the texts of a document, and what is said there.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct InTexts {
    /// The number of each figure, table, formula and count that has an id, by that.
    pub things: HashMap<String, Written>,
    /// What each other field that has an id says, by that, where it is known without the pages.
    pub fields: HashMap<String, String>,
    /// What the program prints in the elements that are a half title, a title block or a contents, line by line, by
    /// their ids.
    pub made: HashMap<String, Vec<MadeLine>>,
    /// The elements that have a name which is not printed, by their ids: those are not counted by a numbering of names.
    pub unprinted: Vec<String>,
}

/// A line that the program makes, as it is printed, but for the number of a page.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize)]
pub struct MadeLine {
    pub words: String,
    /// Of an entry of a contents: how deep the name of what it tells of stands, 1 for the first. Nought of all else.
    pub level: u8,
    /// The id of that.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub element: Option<String>,
}

/// Tells of all elements of a document in their order, and of what stands in
/// their texts. No citation and no formula is asked for, and nothing is put on
/// a page. All of the text is read by the kinds of the document, also that of an element with a type of its own.
pub fn told(doc: &Document, design: &Design, nearer: &Nearer) -> (Vec<Told>, InTexts) {
    let has_others = !(nearer.kinds.is_empty() && nearer.kinds_within.is_empty());
    let by_those =
        has_others.then(|| Nearer { kinds: Default::default(), kinds_within: Default::default(), ..nearer.clone() });
    told_with_kinds(doc, design, by_those.as_ref().unwrap_or(nearer))
}

/// The same, where an element that is typeset by itself too has the kinds that the document has not, as on the pages.
pub fn told_with_kinds(doc: &Document, design: &Design, nearer: &Nearer) -> (Vec<Told>, InTexts) {
    // What only boxes show is in no such file.
    let without = (!doc.boxed.is_empty()).then(|| Document { boxed: Vec::new(), ..doc.clone() });
    told_where_written(without.as_ref().unwrap_or(doc), design, nearer)
}

/// The same of what only boxes show too, after all the rest: for a text where it is written.
pub fn told_where_written(doc: &Document, design: &Design, nearer: &Nearer) -> (Vec<Told>, InTexts) {
    let mut row = in_order(doc, design);
    let within = Within::of(&row, design, &doc.kinds, nearer);
    print_names(&mut row, &within);
    let is_unprinted = |of: &&Stretch| of.name.is_some() && of.heading.is_none();
    let unprinted = row.iter().filter(is_unprinted).filter_map(|of| of.element.map(str::to_owned)).collect();
    let (mut read, headings, things) = read_counted(doc, design, nearer, &row, Answers::default(), None);
    let fields = std::mem::take(&mut read.fields);
    let made = made_in(&read, &row);
    let mut on = None;
    let mut numbers = numbered::in_files(&read, design);
    let mut anew = AsDeep::of(&design.notes.again, design);
    let all = row.iter().zip(&read.elements).zip(headings).enumerate().map(|(n, ((stretch, element), number))| {
        let notes_anew = anew.at(stretch, element.over);
        let design = within.design(within.nth(n)).unwrap_or(design);
        // What begins a page is what its first thing is, and what comes after an element with pages of its own.
        let first = read.items.get(element.items.clone()).and_then(|items| items.first());
        let begins = first.and_then(|item| match &item.what {
            What::Opening(begins) => Some(*begins),
            What::Text(text) => Some(text.ready.look.begins).filter(|begins| *begins >= Begins::Page),
            _ => None,
        });
        let other = n > 0 && element.on != on;
        on = element.on;
        let lists = lists_of(stretch, design, doc.language.as_deref());
        Told {
            lists,
            element: stretch.element.map(str::to_owned),
            style: match element.in_own {
                // What a box shows stands where it was written in a file, as what it is there.
                true => stretch.may_be_numbered().then(|| style_of(stretch, design)),
                false => element.heading.as_ref().map(|(style, _)| style.clone()),
            },
            number,
            printed: stretch.heading.is_some(),
            text: stretch.said(design).text.filter(|text| text != ordinary_kind()),
            begins: begins.or(other.then_some(Begins::Page)),
            pages: element
                .pages
                .as_ref()
                .map(|pages| pages.row.iter().map(|one| one.design.clone()).collect())
                .unwrap_or_default(),
            is: stretch.is.as_ref().map(|is| is.id.to_string()),
            other: stretch.is_other(),
            level: level_in_files(stretch),
            number_over: stretch.said(design).together.map(|together| together != Together::Before),
            numbers: numbers.get_mut(n).and_then(Option::take),
            authors: byline(&read.items[element.items.clone()], stretch, doc.language.as_deref()),
            listed: read.listed.get(&n).cloned(),
            notes_anew,
        }
    });
    (all.collect(), InTexts { things, fields, made, unprinted })
}

/// What a list of figures or of tables lists: what the document type says, or else what such things are called.
fn lists_of(stretch: &Stretch, design: &Design, language: Option<&str>) -> Option<String> {
    let usual = match GeneratedPart::of_kind(stretch.as_?)? {
        GeneratedPart::ListOfFigures => "@figure",
        GeneratedPart::ListOfTables => "@table",
        _ => return None,
    };
    let said = design.contents.label.trim();
    let label = if said.is_empty() { Sign::words(usual, language) } else { said.to_owned() };
    // As a count has it: with single spaces, and without the stop after it.
    let label = label.split_whitespace().collect::<Vec<_>>().join(" ");
    Some(label.trim_end_matches(|c: char| c.is_whitespace() || matches!(c, '.' | ':' | '-' | '–')).to_owned())
}

/// What is made in the elements that say who and what the document is and what is in it, for these to be seen where the
/// text is written.
fn made_in(read: &Read, row: &[Stretch]) -> HashMap<String, Vec<MadeLine>> {
    use GeneratedPart::{Contents, HalfTitle, TitlePage};
    let shown = |of: &Stretch| {
        let part = GeneratedPart::of_kind(of.as_.unwrap_or_default());
        matches!(part, Some(HalfTitle | TitlePage | Contents))
    };
    let line = |item: &Item| {
        let What::Text(text) = &item.what else { return None };
        if !matches!(item.place.steps[..], [Step::Made(_)]) {
            return None;
        }
        let (said, _) = text.ready.with_said(&(0..text.ready.text.len()), |_| "".into());
        let sign = text.sign.as_ref().map_or("", |sign| sign.text.as_str());
        // The authors may stand on a line under the name of what an entry tells of.
        let lines = format!("{sign} {}", said.text);
        let lines = lines.lines().map(|line| line.split_whitespace().collect::<Vec<_>>().join(" "));
        let words = lines.filter(|line| !line.is_empty()).collect::<Vec<_>>().join("\n");
        let to = text.ready.links.iter().find_map(|(_, to)| match to {
            To::Element(n) => row.get(*n),
            _ => None,
        });
        let level = to.map_or(0, |to| level_in_files(to).max(1));
        (!words.is_empty()).then(|| MadeLine { words, level, element: to.and_then(|to| to.element).map(str::to_owned) })
    };
    let elements = row.iter().zip(&read.elements).filter(|(of, _)| shown(of));
    let lines = |items: std::ops::Range<usize>| read.items[items].iter().filter_map(line).collect();
    elements.filter_map(|(of, element)| Some((of.element?.to_owned(), lines(element.items.clone())))).collect()
}

/// The style of the name of an element by what it is where it stands in the tree.
fn style_of(stretch: &Stretch, design: &Design) -> String {
    let (style, depth, _) = heading_style(stretch);
    design.at_depth(&style, depth)
}

/// The line of authors among the things of an element, and whether it stands over its name.
fn byline(items: &[Item], stretch: &Stretch, language: Option<&str>) -> Option<Byline> {
    let at = items.iter().position(|item| item.kind == AUTHORS)?;
    let names: Vec<String> =
        stretch.authors.iter().map(|name| name.trim().to_owned()).filter(|n| !n.is_empty()).collect();
    Some(Byline {
        over: items[at + 1..].iter().any(|item| item.place.steps == [Step::Name]),
        style: items[at].style.clone(),
        words: joined(&names, language),
    })
}
