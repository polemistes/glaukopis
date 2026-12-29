//! What Glaukopis makes, wherever it stands.
//!
//! A title page, a half title, the keywords, a table of contents, a list of
//! figures or of tables, a bibliography: among the direct children of the
//! element printed each is a part, about the whole document, and is written
//! where the order of the tree puts it (`prepare`). Deeper down each is a
//! section in its place, about the element directly over it: what it says
//! (`Section::made`) is the sections of that element in the list it stands
//! in, from one up to another, and that element's details.
//!
//! As a document is prepared, each such section is given a number, and the
//! sections where what it is about begins and ends are marked with it
//! (`Section::bounds`, `number`). The converter writes a mark there, an empty
//! block of its own, and in the section's place what is made of it here
//! (`render`): the partial contents of `titletoc` in LaTeX, a field of Word
//! bounded by a bookmark, and a list of what is there written out for
//! Writer, the web, the e-book and Markdown (`finish`). The citations under
//! a bibliography are worked out by themselves (`export/ranged.rs`) before
//! the marks are made what the kind of document reads (`finish`).

use std::collections::{BTreeSet, HashMap};

use serde_json::{Map, Value, json};

use super::fields::{Counted, sequence_name};
use super::package::xml;
use super::pandoc::{Converter, anchor_of};
use super::{Target, half_title, keywords, raw, title_page};
use crate::document::{About, Contributor, Document, Inline, OwnKind, Role, Section, plain, walk_printed};
use crate::templates::GeneratedPart;
use crate::tr;
use glaukopis_pages::Listed;

/// A part the core makes deeper down than the parts, as the document is prepared.
#[derive(Debug, Clone)]
pub(super) struct Here {
    /// Its number in the document, which its marks and what is made of it go by.
    pub n: u32,
    pub part: GeneratedPart,
    /// The name of its element: the heading over what is made, nothing where it has none.
    pub name: Vec<Inline>,
    /// The level of its heading as it is written: a level deeper within a part.
    pub level: u8,
    /// The details it prints, where it is about an element that is no top of a list.
    pub about: Option<About>,
    /// The references cited in what it is about, by their ids, in order.
    pub cited: Vec<String>,
    /// Of a bibliography: those of the bibliographies under it, at any depth.
    pub within: Vec<u32>,
    /// What holds where it stands, by its number ([`Form::there`](super::form::Form::there)).
    pub there: usize,
    /// Of a list of figures or of tables: the label of the counts in it, once it has been made.
    pub lists: String,
}

impl Here {
    /// What it is called in what is said of the document: its name, or what an element without one is.
    pub fn called(&self) -> String {
        let name = crate::document::plain(&self.name).trim().to_owned();
        if name.is_empty() { tr!("core-export-element-unnamed") } else { name }
    }

    fn is(&self, part: GeneratedPart) -> bool {
        self.part == part
    }
}

/// The references cited in sections, by their ids, in the order they are cited.
fn cited_in(sections: &[Section], own: &[OwnKind]) -> Vec<String> {
    fn inlines(list: &[Inline], out: &mut Vec<String>) {
        for i in list {
            match i {
                Inline::Citation { items, .. } => {
                    for item in items {
                        if !out.contains(&item.id) {
                            out.push(item.id.clone());
                        }
                    }
                }
                Inline::Footnote { content, .. } => inlines(content, out),
                _ => {}
            }
        }
    }
    let mut out = Vec::new();
    for s in sections {
        if let Some(h) = &s.heading {
            inlines(h, &mut out);
        }
        walk_printed(&s.blocks, own, &mut |_| {}, &mut |line| inlines(line, &mut out));
    }
    out
}

/// Gives every part the core makes deeper down than the parts its number,
/// and marks the sections where what it is about begins and ends. A document
/// without one is left as it is.
pub(super) fn number(doc: &mut Document) -> Vec<Here> {
    let mut heres: Vec<Here> = Vec::new();
    // Where each stands: the list, and what it is about in it.
    let mut spans: Vec<(usize, usize, usize)> = Vec::new();
    let mut n = 0u32;
    let lists = std::iter::once(&mut doc.sections).chain(doc.parts.iter_mut().map(|p| &mut p.sections));
    for (l, list) in lists.enumerate() {
        let len = list.len();
        let found: Vec<(usize, GeneratedPart, (usize, usize))> = list
            .iter()
            .enumerate()
            .filter_map(|(i, s)| {
                let made = s.made.as_ref()?;
                let part = GeneratedPart::of_kind(s.as_.as_deref()?)?;
                Some((i, part, made.of))
            })
            .collect();
        for (i, part, (from, to)) in found {
            let to = to.min(len);
            let from = from.min(to);
            n += 1;
            let section = &mut list[i];
            section.bounds.made = Some(n);
            let there = section.there;
            let name = section.heading.clone().unwrap_or_default();
            // Within a part the sections stand a level deeper than they say: under the part's own heading.
            let level = if l == 0 { section.level } else { section.level.saturating_add(1) };
            let about = section.made.as_ref().and_then(|m| m.about.clone());
            if from < to {
                list[from].bounds.opens.push(n);
                list[to - 1].bounds.closes.push(n);
            }
            let cited = cited_in(&list[from..to], &doc.kinds);
            heres.push(Here { n, part, name, level, about, cited, within: Vec::new(), there, lists: String::new() });
            spans.push((l, from, to));
        }
    }
    // Where several begin or end at one section, the larger encloses the smaller:
    // it begins first and ends last, and of two about the same, the first.
    let span_of: HashMap<u32, (usize, usize)> = heres.iter().zip(&spans).map(|(h, &(_, f, t))| (h.n, (f, t))).collect();
    let lists = std::iter::once(&mut doc.sections).chain(doc.parts.iter_mut().map(|p| &mut p.sections));
    for section in lists.flat_map(|l| l.iter_mut()) {
        section.bounds.opens.sort_by_key(|n| (std::cmp::Reverse(span_of[n].1), *n));
        section.bounds.closes.sort_by_key(|n| (std::cmp::Reverse(span_of[n].0), std::cmp::Reverse(*n)));
    }
    // The bibliographies under each bibliography: what they are about lies within what it is about.
    for a in 0..heres.len() {
        if !heres[a].is(GeneratedPart::Bibliography) {
            continue;
        }
        let (la, fa, ta) = spans[a];
        let within: Vec<u32> = (0..heres.len())
            .filter(|&b| b != a && heres[b].is(GeneratedPart::Bibliography))
            .filter(|&b| {
                let (lb, fb, tb) = spans[b];
                lb == la && fa <= fb && tb <= ta && (fa, ta) != (fb, tb)
            })
            .map(|b| heres[b].n)
            .collect();
        heres[a].within = within;
    }
    heres
}

/// The mark where what part `n` is about begins (`opens`) or ends: an empty
/// block of its own, which `finish` makes what the kind of document reads.
pub(crate) fn bound(opens: bool, n: u32) -> Value {
    let id = format!("gk-{}-{n}", if opens { "from" } else { "to" });
    json!({"t": "Div", "c": [[id, ["gk-bound"], []], []]})
}

/// Whether a block is such a mark.
pub(crate) fn is_bound(block: &Value) -> bool {
    bound_of(block).is_some()
}

/// Which mark a block is: whether it opens, and the number of the part.
pub(super) fn bound_of(block: &Value) -> Option<(bool, u32)> {
    if block["t"] != "Div" {
        return None;
    }
    let id = block["c"][0][0].as_str()?;
    if let Some(n) = id.strip_prefix("gk-from-") {
        return n.parse().ok().map(|n| (true, n));
    }
    id.strip_prefix("gk-to-").and_then(|n| n.parse().ok()).map(|n| (false, n))
}

/// Where the marks of each part stand among the blocks at the top of a
/// document: by its number, the block that opens it and the one that ends it.
pub(super) fn bounds_in(blocks: &[Value]) -> HashMap<u32, (usize, usize)> {
    let mut opens: HashMap<u32, usize> = HashMap::new();
    let mut out = HashMap::new();
    for (i, b) in blocks.iter().enumerate() {
        match bound_of(b) {
            Some((true, n)) => {
                opens.insert(n, i);
            }
            Some((false, n)) => {
                if let Some(from) = opens.get(&n) {
                    out.insert(n, (*from, i));
                }
            }
            None => {}
        }
    }
    out
}

/// What the parts made deeper down are written with.
pub(super) struct Making<'a> {
    pub target: Target,
    pub doc: &'a Document,
    pub converter: &'a Converter<'a>,
    /// Whether a bibliography is made of the citations: the document cites, and the style lists works.
    pub wants_bibliography: bool,
    /// Whether the citations are kept as they were written, for another program to set.
    pub keep_citations: bool,
    /// From the id of a reference to its key in the document.
    pub keys: &'a HashMap<String, String>,
}

/// What a title page, a half title or the keywords print: of the element, or of the document.
pub(super) struct Details<'a> {
    pub title: &'a [Inline],
    pub subtitle: Option<&'a str>,
    pub contributors: &'a [Contributor],
    pub date: Option<&'a str>,
    pub keywords: &'a [String],
}

impl<'a> Details<'a> {
    pub fn of(about: Option<&'a About>, doc: &'a Document) -> Details<'a> {
        match about {
            Some(a) => Details {
                title: &a.title,
                subtitle: a.subtitle.as_deref(),
                contributors: &a.contributors,
                date: a.date.as_deref(),
                keywords: &a.keywords,
            },
            None => Details {
                title: &doc.title,
                subtitle: doc.subtitle.as_deref(),
                contributors: &doc.contributors,
                date: doc.date.as_deref(),
                keywords: &doc.keywords,
            },
        }
    }

    /// Those of a role who have a name.
    pub fn in_role(&self, role: Role) -> Vec<&'a Contributor> {
        self.contributors.iter().filter(|c| c.role == role && !c.name.trim().is_empty()).collect()
    }
}

/// The name over what is made, at the level the element stands at; and not
/// in a table of contents where `unlisted`, as the title of a list is not.
fn heading(here: &Here, m: &Making, unlisted: bool) -> Vec<Value> {
    let name = Section {
        level: here.level,
        heading: Some(here.name.clone()).filter(|name| !name.is_empty()),
        there: here.there,
        ..Section::default()
    };
    let mut out = Vec::new();
    m.converter.named(&name, unlisted, &mut out);
    out
}

impl Here {
    /// What a list of figures or of tables lists: the label of the counts in it.
    pub fn label(&self, converter: &Converter) -> String {
        let usual = if self.part == GeneratedPart::ListOfFigures { "figure" } else { "table" };
        converter.there(self.there).lists.clone().unwrap_or_else(|| usual.to_owned())
    }
}

/// The name of the file that LaTeX keeps a list in, by what it lists.
fn latex_list(label: &str) -> String {
    match label {
        "figure" => "lof".into(),
        "table" => "lot".into(),
        own => format!("l{}", super::latex::own_float(own)),
    }
}

/// The name of a bookmark of Word, or of a list of `titletoc`, for part `n`.
fn mark_name(n: u32) -> String {
    format!("gk_made_{n}")
}

/// A field of Word, which Word fills as the document is opened.
fn docx_field(instruction: &str) -> Value {
    let instruction = instruction.replace('&', "&amp;").replace('"', "&quot;").replace('<', "&lt;");
    raw(
        "openxml",
        format!(
            "<w:p><w:r><w:fldChar w:fldCharType=\"begin\" w:dirty=\"true\" /><w:instrText xml:space=\"preserve\">{instruction}</w:instrText><w:fldChar w:fldCharType=\"separate\" /><w:fldChar w:fldCharType=\"end\" /></w:r></w:p>"
        ),
    )
}

/// Which list something is the place of, that is written out when the document is made.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Place {
    /// What a part made deeper down than the parts lists, by its number (`finish`).
    Here(u32),
    /// The contents of the whole of an e-book, which Pandoc has at the head alone.
    Contents,
    /// One of the lists of the whole document of what is counted, by its number among those.
    Whole(u32),
}

impl Place {
    fn id(self) -> String {
        match self {
            Place::Here(n) => format!("gk-list-{n}"),
            Place::Contents => "gk-list-toc".into(),
            Place::Whole(n) => format!("gk-list-of-{n}"),
        }
    }
}

/// The place, told what it lists, which the style sheet of the web goes by: a contents, or something else.
pub(super) fn list_place(place: Place, is_contents: bool) -> Value {
    let of = if is_contents { "toc" } else { "lof" };
    json!({"t": "Div", "c": [[place.id(), ["gk-made-list"], [["of", of]]], []]})
}

/// A list of what has a label, of the whole document: a field of Word, a list of Writer's own, a command of LaTeX, and
/// elsewhere the place where it is written out. Markdown has none.
pub(super) fn list_of(label: &str, place: Place, target: Target, language: Option<&str>) -> Option<Value> {
    Some(match target {
        // What the field of its label counts, as Word makes a list of figures.
        Target::Docx => docx_field(&format!("TOC \\h \\z \\c \"{}\"", sequence_name(label, language, true))),
        Target::Odt => raw("opendocument", format!("<!--gk:list {}-->", sequence_name(label, language, false))),
        Target::Latex => raw(
            "latex",
            match label {
                "figure" => "\\listoffigures".into(),
                "table" => "\\listoftables".into(),
                own => format!("\\makeatletter\\@starttoc{{l{}}}\\makeatother", super::latex::own_float(own)),
            },
        ),
        Target::Html | Target::Epub => list_place(place, false),
        Target::Markdown => return None,
    })
}

/// What is made of a part deeper down, for its place; and what is to be
/// said of it, where the kind of document cannot do what is asked.
pub(super) fn render(here: &Here, m: &Making) -> (Vec<Value>, Option<String>) {
    let latex = m.target == Target::Latex;
    let n = here.n;
    let mut out = Vec::new();
    let mut said = None;
    match here.part {
        GeneratedPart::Contents | GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables => {
            out.extend(heading(here, m, true));
            let list = if here.part == GeneratedPart::Contents { "toc" } else { "of" };
            let label = here.label(m.converter);
            if let Some(listed) = m.converter.there(here.there).listed.as_ref().filter(|_| list == "toc") {
                out.extend(written_contents(listed, m.target, m.converter));
            } else if latex {
                let name = mark_name(n);
                out.push(raw(
                    "latex",
                    if list == "toc" {
                        // From the level of what stands under the element, which is this one's.
                        format!("\\printcontents[{name}]{{}}{{{}}}{{\\setcounter{{tocdepth}}{{5}}}}", here.level)
                    } else {
                        format!("\\printlist[{name}]{{{}}}{{}}{{}}", latex_list(&label))
                    },
                ));
            } else if m.target == Target::Docx {
                let name = mark_name(n);
                out.push(docx_field(&if list == "toc" {
                    format!("TOC \\o \"1-9\" \\h \\z \\u \\b {name}")
                } else {
                    // What the field of its label counts, as Word makes a list of figures.
                    let counted = sequence_name(&label, m.converter.language, true);
                    format!("TOC \\h \\z \\c \"{counted}\" \\b {name}")
                }));
            } else {
                out.push(list_place(Place::Here(n), list == "toc"));
            }
        }
        GeneratedPart::Bibliography => {
            if m.keep_citations {
                out.extend(heading(here, m, false));
                if latex {
                    out.push(raw("latex", biblatex_bibliography(here, m)));
                    if !here.within.is_empty() {
                        said = Some(tr!("core-export-made-biblatex-within", name = here.called()));
                    }
                } else {
                    said = Some(tr!("core-export-made-kept-citations", name = here.called()));
                }
            } else if m.wants_bibliography {
                out.extend(heading(here, m, false));
                out.push(json!({"t": "Div", "c": [[format!("gk-refs-{n}"), [], []], []]}));
            }
        }
        GeneratedPart::TitlePage => {
            let d = Details::of(here.about.as_ref(), m.doc);
            out.extend(title_page(m.target, m.converter, d));
        }
        GeneratedPart::HalfTitle => {
            out.extend(half_title(m.converter, Details::of(here.about.as_ref(), m.doc).title));
        }
        GeneratedPart::Keywords => {
            out.extend(keywords(m.converter, Details::of(here.about.as_ref(), m.doc).keywords));
        }
        GeneratedPart::Body | GeneratedPart::Notes => {}
    }
    (out, said)
}

/// A contents that lists what no program makes of the names alone, written
/// out as it stands on the pages: the first words of the elements, those of one
/// part or division, or in the order of the alphabet. Each entry says its
/// number and its words, and leads to its element. In Word the number of its
/// page is a field of the page of that element, which Word fills as it counts
/// its pages (named by `word::lists::own_pages`); in Writer the same; in LaTeX
/// `\pageref`; on the web, in an e-book and in Markdown, which have no pages,
/// it is a list of links.
pub(crate) fn written_contents(listed: &[Listed], target: Target, converter: &Converter) -> Vec<Value> {
    let said = |entry: &Listed| {
        let words = plain(&entry.words);
        let number = entry.number.trim();
        if number.is_empty() { words } else { format!("{number} {words}").trim().to_owned() }
    };
    let to = |entry: &Listed| entry.element.as_deref().map(anchor_of);
    match target {
        Target::Docx => listed
            .iter()
            .map(|entry| {
                let words = format!("<w:r><w:t xml:space=\"preserve\">{}</w:t></w:r>", xml(&said(entry)));
                let style = format!("<w:pPr><w:pStyle w:val=\"TOC{}\"/></w:pPr>", entry.level.clamp(1, 6));
                let p = match to(entry) {
                    Some(to) => format!(
                        "<w:p>{style}<w:hyperlink w:anchor=\"{0}\" w:history=\"1\">{words}</w:hyperlink><w:r><w:tab/></w:r>{1}</w:p>",
                        xml(&to),
                        page_field(&to)
                    ),
                    None => format!("<w:p>{style}{words}</w:p>"),
                };
                raw("openxml", p)
            })
            .collect(),
        Target::Odt => listed
            .iter()
            .map(|entry| {
                let style = format!("Contents_20_{}", entry.level.clamp(1, 10));
                let words = xml(&said(entry));
                // The number of the page in the form that its style numbers it (`page_of` of `writer/content.rs`).
                let p = match to(entry) {
                    Some(to) => format!(
                        "<text:p text:style-name=\"{style}\"><text:a xlink:type=\"simple\" xlink:href=\"#{0}\" \
                         text:style-name=\"Internet_20_link\" text:visited-style-name=\"Internet_20_link\">{words}</text:a>\
                         <text:tab/><text:bookmark-ref text:ref-name=\"{0}\">1</text:bookmark-ref></text:p>",
                        xml(&to)
                    ),
                    None => format!("<text:p text:style-name=\"{style}\">{words}</text:p>"),
                };
                raw("opendocument", p)
            })
            .collect(),
        Target::Latex => listed
            .iter()
            .map(|entry| {
                let tex = |tex: String| json!({"t": "RawInline", "c": ["latex", tex]});
                let mut words = converter.inlines(&entry.words);
                let number = entry.number.trim();
                if !number.is_empty() {
                    words.splice(0..0, [json!({"t": "Str", "c": number}), json!({"t": "Space"})]);
                }
                let line = match to(entry) {
                    Some(to) => [
                        vec![tex(format!("\\noindent\\hyperref[{to}]{{"))],
                        words,
                        vec![tex(format!("}}\\dotfill\\pageref{{{to}}}"))],
                    ]
                    .concat(),
                    None => [vec![tex("\\noindent ".into())], words].concat(),
                };
                json!({"t": "Para", "c": line})
            })
            .collect(),
        Target::Html | Target::Epub | Target::Markdown => {
            let items: Vec<(u8, Vec<Value>, String)> = listed
                .iter()
                .filter_map(|entry| {
                    let mut words = converter.inlines(&entry.words);
                    let number = entry.number.trim();
                    if !number.is_empty() {
                        words.splice(0..0, [json!({"t": "Str", "c": number}), json!({"t": "Space"})]);
                    }
                    Some((1, words, to(entry)?))
                })
                .collect();
            if items.is_empty() { Vec::new() } else { vec![bullets(&items)] }
        }
    }
}

/// The field of Word that says the number of the page a place is on, by the name of that place, which is given one
/// that Word knows when the document is made (`word::lists::own_pages`).
pub(crate) fn page_field(to: &str) -> String {
    format!(
        "<w:r><w:fldChar w:fldCharType=\"begin\" w:dirty=\"true\"/></w:r><w:r><w:instrText xml:space=\"preserve\"> PAGEREF {} \\h </w:instrText></w:r>\
         <w:r><w:fldChar w:fldCharType=\"separate\"/></w:r><w:r><w:t></w:t></w:r><w:r><w:fldChar w:fldCharType=\"end\"/></w:r>",
        xml(to)
    )
}

/// The keys of references, by their ids, as the document cites them.
fn keys_of<'a>(ids: impl IntoIterator<Item = &'a String>, keys: &HashMap<String, String>) -> BTreeSet<String> {
    ids.into_iter().filter_map(|id| keys.get(id).cloned()).collect()
}

/// The name of the category of BibLaTeX that holds what a bibliography under an element lists.
fn category(n: u32) -> String {
    format!("gkmade{n}")
}

/// The bibliography under an element in LaTeX of BibLaTeX: one with no
/// bibliography under it is the bibliography of a section of its own
/// (`refsection`), whose numbers begin anew; one with bibliographies under
/// it, which BibLaTeX cannot have within one another, lists what is cited
/// under it by a category of its own, numbered as the document.
fn biblatex_bibliography(here: &Here, m: &Making) -> String {
    if here.within.is_empty() {
        return "\\printbibliography[heading=none]".into();
    }
    // What is cited within the sections under it is cited here too, so that the document's section knows it.
    let keys: Vec<String> = keys_of(&here.cited, m.keys).into_iter().collect();
    format!("\\nocite{{{}}}\\printbibliography[heading=none,category={}]", keys.join(","), category(here.n))
}

/// What the preamble of LaTeX needs for the parts made deeper down: the
/// package of partial contents and lists, and the categories of BibLaTeX
/// that bibliographies with others under them list by.
pub(super) fn latex_preamble(heres: &[Here], keys: &HashMap<String, String>, biblatex: bool) -> String {
    let mut out = String::new();
    let listed = heres.iter().any(|h| {
        matches!(h.part, GeneratedPart::Contents | GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables)
    });
    if listed {
        out.push_str("\\usepackage{titletoc}\n");
    }
    if biblatex {
        for h in heres.iter().filter(|h| h.is(GeneratedPart::Bibliography) && !h.within.is_empty()) {
            let keys: Vec<String> = keys_of(&h.cited, keys).into_iter().collect();
            let name = category(h.n);
            out.push_str(&format!("\\DeclareBibliographyCategory{{{name}}}\n"));
            if !keys.is_empty() {
                out.push_str(&format!("\\addtocategory{{{name}}}{{{}}}\n", keys.join(",")));
            }
        }
    }
    out
}

/// What the marks are made in each kind of document, after the citations
/// have been worked out: the beginnings and ends of the partial contents
/// and lists of `titletoc` and of the sections of BibLaTeX in LaTeX; a
/// bookmark in Word; nothing elsewhere, where the lists are written out
/// here: those of Writer, the web, the e-book and Markdown, with what stands
/// between their marks. A list whose marks are not found lists nothing.
pub(super) fn finish(blocks: &mut Vec<Value>, target: Target, heres: &[Here], biblatex: bool, counts: &[Counted]) {
    if heres.is_empty() {
        return;
    }
    let by_n: HashMap<u32, &Here> = heres.iter().map(|h| (h.n, h)).collect();
    if matches!(target, Target::Odt | Target::Html | Target::Epub | Target::Markdown) {
        write_lists(blocks, heres, counts);
    }
    let mut out = Vec::with_capacity(blocks.len());
    for block in blocks.drain(..) {
        let Some((opens, n)) = bound_of(&block) else {
            out.push(block);
            continue;
        };
        let Some(here) = by_n.get(&n) else { continue };
        match target {
            Target::Latex => {
                let name = mark_name(n);
                let tex = match (here.part, opens) {
                    (GeneratedPart::Contents, true) => format!("\\startcontents[{name}]"),
                    (GeneratedPart::Contents, false) => format!("\\stopcontents[{name}]"),
                    (GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables, true) => {
                        format!("\\startlist[{name}]{{{}}}", latex_list(&here.lists))
                    }
                    (GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables, false) => {
                        format!("\\stoplist[{name}]{{{}}}", latex_list(&here.lists))
                    }
                    // The section of BibLaTeX of a bibliography with none under it.
                    (GeneratedPart::Bibliography, true) if biblatex && here.within.is_empty() => {
                        "\\begin{refsection}".into()
                    }
                    (GeneratedPart::Bibliography, false) if biblatex && here.within.is_empty() => {
                        "\\end{refsection}".into()
                    }
                    _ => continue,
                };
                out.push(raw("latex", tex));
            }
            Target::Docx
                if matches!(
                    here.part,
                    GeneratedPart::Contents | GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables
                ) =>
            {
                // A bookmark may begin in one paragraph and end in another: it stands between them.
                let id = 900_000 + n;
                out.push(raw(
                    "openxml",
                    if opens {
                        format!("<w:bookmarkStart w:id=\"{id}\" w:name=\"{}\" />", mark_name(n))
                    } else {
                        format!("<w:bookmarkEnd w:id=\"{id}\" />")
                    },
                ));
            }
            _ => {}
        }
    }
    *blocks = out;
}

/// The names between the marks of a contents, in order, each with its level, its words and
/// the id it is gone to by, given one where it has none.
fn names(blocks: &mut [Value], given: &mut u32, out: &mut Vec<(u8, Vec<Value>, String)>) {
    for block in blocks.iter_mut() {
        if block["t"] == "Header" && !block["c"][1][1].as_array().is_some_and(|c| c.iter().any(|c| c == "unlisted")) {
            let at = &mut block["c"][1][0];
            if at.as_str().is_none_or(str::is_empty) {
                *given += 1;
                *at = Value::String(format!("gk-made-{given}"));
            }
            let id = at.as_str().unwrap_or_default().to_owned();
            let level = block["c"][0].as_u64().unwrap_or(1) as u8;
            out.push((level, block["c"][2].as_array().cloned().unwrap_or_default(), id));
        } else if block["t"] == "Div"
            && let Some(inner) = block["c"][1].as_array_mut()
        {
            names(inner, given, out);
        }
    }
}

/// What has a label among some blocks, in order, by the places of the counts there (`fields.rs`).
fn counted(within: &Value, label: &str, counts: &[Counted], out: &mut Vec<(u8, Vec<Value>, String)>) {
    match within {
        Value::Array(all) => all.iter().for_each(|one| counted(one, label, counts, out)),
        Value::Object(of) => {
            let id = of.get("t").filter(|t| **t == "Span").and_then(|_| of.get("c")?[0][0].as_str()).unwrap_or("");
            match super::fields::count_of_place(id).and_then(|n| counts.get(n)) {
                Some(count) if count.label == label => out.push((1, count.words.clone(), id.to_owned())),
                Some(_) => {}
                None => out_of(of, label, counts, out),
            }
        }
        _ => {}
    }
}

fn out_of(of: &Map<String, Value>, label: &str, counts: &[Counted], out: &mut Vec<(u8, Vec<Value>, String)>) {
    if let Some(inner) = of.get("c") {
        counted(inner, label, counts, out);
    }
}

/// A list of what was found, each a link to where it stands, those of a
/// deeper level in a list of their own under the one before.
fn bullets(items: &[(u8, Vec<Value>, String)]) -> Value {
    let top = items.iter().map(|(l, _, _)| *l).min().unwrap_or(1);
    let mut list: Vec<Value> = Vec::new();
    let mut i = 0;
    while i < items.len() {
        let (_, words, id) = &items[i];
        let link = json!({"t": "Link", "c": [["", [], []], words, [format!("#{id}"), ""]]});
        let mut item = vec![json!({"t": "Plain", "c": [link]})];
        let mut j = i + 1;
        while j < items.len() && items[j].0 > top {
            j += 1;
        }
        if j > i + 1 {
            item.push(bullets(&items[i + 1..j]));
        }
        list.push(Value::Array(item));
        i = j;
    }
    json!({"t": "BulletList", "c": list})
}

/// The lists that are written out: each finds what stands between its marks.
fn write_lists(blocks: &mut [Value], heres: &[Here], counts: &[Counted]) {
    let at = bounds_in(blocks);
    let mut given = 0u32;
    for here in heres {
        let mut items = Vec::new();
        let between = at.get(&here.n).map(|&(from, to)| from + 1..to);
        match here.part {
            GeneratedPart::Contents => {
                if let Some(between) = between {
                    names(&mut blocks[between], &mut given, &mut items);
                }
            }
            GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables => {
                blocks[between.unwrap_or_default()].iter().for_each(|b| counted(b, &here.lists, counts, &mut items));
            }
            _ => continue,
        }
        let list = if items.is_empty() { None } else { Some(bullets(&items)) };
        put_list(blocks, &Place::Here(here.n).id(), list);
    }
}

/// Writes the contents of an e-book where its place is, down to a level.
pub(super) fn write_whole_contents(blocks: &mut [Value], depth: u8) {
    // What a list says is words alone: no note again, and no place a second time.
    fn plain(words: &mut Vec<Value>) {
        words.retain(|word| !matches!(word["t"].as_str(), Some("Note" | "Cite")));
        for word in words.iter_mut() {
            if word["t"] == "Span" {
                word["c"][0][0] = Value::String(String::new());
            }
            let inner = match word["t"].as_str() {
                Some("Span") => &mut word["c"][1],
                Some("Emph" | "Strong" | "SmallCaps" | "Underline" | "Strikeout") => &mut word["c"],
                _ => continue,
            };
            if let Some(inner) = inner.as_array_mut() {
                plain(inner);
            }
        }
    }
    let mut items = Vec::new();
    // Past the numbers that the lists deeper down give.
    names(blocks, &mut 100_000, &mut items);
    items.retain(|(level, _, _)| *level <= depth);
    items.iter_mut().for_each(|(_, words, _)| plain(words));
    let list = if items.is_empty() { None } else { Some(bullets(&items)) };
    put_list(blocks, &Place::Contents.id(), list);
}

/// Writes a list of what has a label, of the whole document, where its place is.
pub(super) fn write_list(blocks: &mut [Value], place: Place, label: &str, counts: &[Counted]) {
    let mut items = Vec::new();
    blocks.iter().for_each(|block| counted(block, label, counts, &mut items));
    let list = if items.is_empty() { None } else { Some(bullets(&items)) };
    put_list(blocks, &place.id(), list);
}

/// Puts a list in its place, or takes the place away where there is nothing to list.
fn put_list(blocks: &mut [Value], place: &str, list: Option<Value>) -> bool {
    for block in blocks.iter_mut() {
        if block["t"] != "Div" {
            continue;
        }
        if block["c"][0][0] == place {
            block["c"][0][0] = Value::String(String::new());
            block["c"][1] = Value::Array(list.into_iter().collect());
            return true;
        }
        if let Some(inner) = block["c"][1].as_array_mut()
            && put_list(inner, place, list.clone())
        {
            return true;
        }
    }
    false
}

#[cfg(test)]
mod tests {
    use super::super::para_text;
    use super::*;
    use crate::document::Made;

    fn named(level: u8, depth: u8, name: &str) -> Section {
        Section {
            level,
            depth,
            heading: Some(vec![Inline::Text { text: name.into(), marks: Default::default() }]),
            element: Some(name.to_lowercase()),
            ..Default::default()
        }
    }

    fn made(level: u8, depth: u8, name: &str, kind: &str, of: (usize, usize)) -> Section {
        Section { as_: Some(kind.into()), made: Some(Made { of, about: None }), ..named(level, depth, name) }
    }

    #[test]
    fn every_part_made_deeper_down_is_numbered_and_its_bounds_are_marked() {
        let mut doc = Document {
            sections: vec![
                named(1, 1, "One"),
                made(2, 2, "Contents", "contents", (0, 4)),
                named(2, 2, "Section"),
                made(3, 3, "Works", "bibliography", (2, 4)),
                named(1, 1, "Two"),
                made(2, 2, "Works of two", "bibliography", (4, 6)),
            ],
            ..Default::default()
        };
        // A part of the document that names no kind the core makes is passed over.
        doc.sections.push(Section { made: Some(Made::default()), ..named(1, 1, "Odd") });
        let heres = number(&mut doc);
        assert_eq!(
            heres.iter().map(|h| (h.n, h.part)).collect::<Vec<_>>(),
            [(1, GeneratedPart::Contents), (2, GeneratedPart::Bibliography), (3, GeneratedPart::Bibliography),]
        );
        let bounds: Vec<(Vec<u32>, Vec<u32>, Option<u32>)> =
            doc.sections.iter().map(|s| (s.bounds.opens.clone(), s.bounds.closes.clone(), s.bounds.made)).collect();
        assert_eq!(
            bounds,
            [
                (vec![1], vec![], None),
                (vec![], vec![], Some(1)),
                (vec![2], vec![], None),
                (vec![], vec![2, 1], Some(2)),
                (vec![3], vec![], None),
                (vec![], vec![3], Some(3)),
                (vec![], vec![], None),
            ]
        );
        // No bibliography lies within another here.
        assert!(heres.iter().all(|h| h.within.is_empty()));
    }

    #[test]
    fn a_bibliography_knows_those_under_it() {
        let mut doc = Document {
            sections: vec![
                named(1, 1, "Part"),
                named(2, 2, "One"),
                made(3, 3, "Of one", "bibliography", (1, 3)),
                made(2, 2, "Of the part", "bibliography", (0, 4)),
            ],
            ..Default::default()
        };
        let heres = number(&mut doc);
        assert_eq!(heres[1].within, [1]);
        assert!(heres[0].within.is_empty());
    }

    #[test]
    fn the_marks_are_found_where_they_stand() {
        let blocks = vec![bound(true, 2), para_text("a"), bound(true, 1), bound(false, 1), bound(false, 2)];
        let at = bounds_in(&blocks);
        assert_eq!(at.get(&2), Some(&(0, 4)));
        assert_eq!(at.get(&1), Some(&(2, 3)));
    }

    #[test]
    fn a_list_written_out_links_to_what_it_lists_by_level() {
        let h = |level: u8, words: &str| json!({"t": "Header", "c": [level, ["", [], []], [{"t": "Str", "c": words}]]});
        let unlisted =
            json!({"t": "Header", "c": [2, ["", ["unnumbered", "unlisted"], []], [{"t": "Str", "c": "Contents"}]]});
        let mut blocks = vec![
            h(1, "Before"),
            bound(true, 1),
            unlisted,
            list_place(Place::Here(1), true),
            h(2, "A"),
            h(3, "A.1"),
            h(2, "B"),
            bound(false, 1),
            h(1, "After"),
        ];
        let here = Here {
            n: 1,
            part: GeneratedPart::Contents,
            name: Vec::new(),
            level: 2,
            about: None,
            cited: Vec::new(),
            within: Vec::new(),
            there: 0,
            lists: String::new(),
        };
        finish(&mut blocks, Target::Html, &[here], false, &[]);
        // The marks are gone, and the list has what stood between them, linked, deeper levels under the one before.
        assert_eq!(blocks.len(), 7);
        let list = &blocks[2]["c"][1][0];
        assert_eq!(list["t"], "BulletList");
        let items = list["c"].as_array().unwrap();
        assert_eq!(items.len(), 2);
        assert_eq!(items[0][0]["c"][0]["c"][2][0], "#gk-made-1");
        assert_eq!(items[0][1]["c"][0][0]["c"][0]["c"][1][0]["c"], "A.1");
        assert_eq!(blocks[3]["c"][1][0], "gk-made-1");
        // What stands outside the marks is not listed, nor the name over the list.
        assert_eq!(blocks[0]["c"][1][0], "");
    }
}
