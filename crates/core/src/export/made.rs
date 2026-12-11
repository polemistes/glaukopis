//! What Glaukopis makes, wherever it stands (record 0182).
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
//! (`render`): the contents as an outline between the marks in Typst, the
//! partial contents of `titletoc` in LaTeX, a field of Word bounded by a
//! bookmark, and a list of what is there written out for Writer, the web,
//! the e-book and Markdown (`finish`). The citations under a bibliography
//! are worked out by themselves (`export/ranged.rs`) before the marks are
//! made what the kind of document reads (`finish`).

use std::collections::{BTreeSet, HashMap};

use serde_json::{Value, json};

use super::{Target, affiliation_lines, div, names_of, para_text, raw, role_lines, title_page, titled};
use crate::document::pandoc::{Converter, meta_text};
use crate::document::there::There;
use crate::document::{About, Contributor, Document, Inline, Role, Section};
use crate::formats::DocumentFormat;
use crate::templates::GeneratedPart;
use crate::tr;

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
    /// What holds where it stands: its look, and what its part is there.
    pub there: There,
}

impl Here {
    /// What it is called in what is said of the document: its name, or what an element without one is.
    pub fn called(&self) -> String {
        let name = crate::document::plain(&self.name).trim().to_owned();
        if name.is_empty() { tr!("core-export-too-much-unnamed") } else { name }
    }

    fn is(&self, part: GeneratedPart) -> bool {
        self.part == part
    }
}

/// The references cited in sections, by their ids, in the order they are cited.
fn cited_in(sections: &[Section]) -> Vec<String> {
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
        crate::document::walk(&s.blocks, &mut |_| {}, &mut |line| inlines(line, &mut out));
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
                let part = GeneratedPart::of_kind(s.kind.as_deref()?)?;
                Some((i, part, made.of))
            })
            .collect();
        for (i, part, (from, to)) in found {
            let to = to.min(len);
            let from = from.min(to);
            n += 1;
            let section = &mut list[i];
            section.bounds.made = Some(n);
            let there = section.there.clone();
            let name = section.heading.clone().unwrap_or_default();
            // Within a part the sections stand a level deeper than they say: under the part's own heading.
            let level = if l == 0 { section.level } else { section.level.saturating_add(1) };
            let about = section.made.as_ref().and_then(|m| m.about.clone());
            if from < to {
                list[from].bounds.opens.push(n);
                list[to - 1].bounds.closes.push(n);
            }
            let cited = cited_in(&list[from..to]);
            heres.push(Here { n, part, name, level, about, cited, within: Vec::new(), there });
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
    pub f: &'a DocumentFormat,
    pub doc: &'a Document,
    pub converter: &'a Converter<'a>,
    /// Whether a bibliography is made of the citations: the document cites, and the style lists works.
    pub wants_bibliography: bool,
    /// Whether the citations are kept as they were written, for another program to set.
    pub keep_citations: bool,
    /// From the id of a reference to its key in the document.
    pub keys: &'a HashMap<String, String>,
}

/// The details a title page, a half title or the keywords print: the element's, or the document's.
struct Details<'a> {
    title: &'a [Inline],
    subtitle: Option<&'a str>,
    contributors: &'a [Contributor],
    date: Option<&'a str>,
    keywords: &'a [String],
}

fn details<'a>(here: &'a Here, doc: &'a Document) -> Details<'a> {
    match &here.about {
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

/// The name over what is made: unnumbered, at the level the element stands
/// at; and not in a table of contents where `unlisted`, as the title of a
/// list is not.
fn heading(here: &Here, m: &Making, unlisted: bool) -> Option<Value> {
    let inlines = m.converter.inlines(&here.name);
    if inlines.is_empty() {
        return None;
    }
    let mut classes = vec!["unnumbered"];
    if unlisted {
        classes.push("unlisted");
    }
    Some(json!({"t": "Header", "c": [here.level.clamp(1, 6), ["", classes, []], inlines]}))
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

/// The place of a list that is written out after the document is made
/// (`finish`): of the contents, the figures or the tables.
fn list_place(n: u32, of: &str) -> Value {
    json!({"t": "Div", "c": [[format!("gk-list-{n}"), ["gk-made-list"], [["of", of]]], []]})
}

/// What is made of a part deeper down, for its place; and what is to be
/// said of it, where the kind of document cannot do what is asked.
pub(super) fn render(here: &Here, m: &Making) -> (Vec<Value>, Option<String>) {
    let typst = matches!(m.target, Target::Pdf | Target::Typst);
    let latex = matches!(m.target, Target::Latex | Target::PdfLatex);
    // What is made is made as the look has it that holds where it stands.
    let f = here.there.format(m.doc, m.f);
    let n = here.n;
    let mut out = Vec::new();
    let mut said = None;
    match here.part {
        GeneratedPart::Contents | GeneratedPart::ListOfFigures | GeneratedPart::ListOfTables => {
            out.extend(heading(here, m, true));
            let (typst_target, list, caption) = match here.part {
                GeneratedPart::Contents => ("selector(heading.where(outlined: true))", "toc", ""),
                GeneratedPart::ListOfFigures => ("figure.where(kind: image)", "lof", "Figure Caption"),
                _ => ("figure.where(kind: table)", "lot", "Table Caption"),
            };
            if typst {
                out.push(raw(
                    "typst",
                    format!(
                        "#outline(title: none, indent: auto, target: {typst_target}.after(<gk-from-{n}>).before(<gk-to-{n}>))"
                    ),
                ));
            } else if latex {
                let name = mark_name(n);
                out.push(raw(
                    "latex",
                    if list == "toc" {
                        // From the level of what stands under the element, which is this one's.
                        format!("\\printcontents[{name}]{{}}{{{}}}{{\\setcounter{{tocdepth}}{{5}}}}", here.level)
                    } else {
                        format!("\\printlist[{name}]{{{list}}}{{}}{{}}")
                    },
                ));
            } else if m.target == Target::Docx {
                let name = mark_name(n);
                out.push(docx_field(&if list == "toc" {
                    format!("TOC \\o \"1-9\" \\h \\z \\u \\b {name}")
                } else {
                    format!("TOC \\h \\z \\t \"{caption}\" \\c \\b {name}")
                }));
            } else {
                out.push(list_place(n, list));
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
                if f.bibliography.new_page()
                    && let Some(b) = m.target.page_break()
                {
                    out.push(b);
                }
                out.extend(heading(here, m, false));
                out.push(json!({"t": "Div", "c": [[format!("gk-refs-{n}"), [], []], []]}));
            }
        }
        GeneratedPart::TitlePage => {
            let d = details(here, m.doc);
            let title = m.converter.inlines(d.title);
            let subtitle = d.subtitle.map(str::trim).filter(|s| !s.is_empty());
            let authors: Vec<&Contributor> = if f.title.anonymous || !f.title.show_authors {
                Vec::new()
            } else {
                d.contributors.iter().filter(|c| c.role == Role::Author && !c.name.trim().is_empty()).collect()
            };
            let named = |role| {
                d.contributors
                    .iter()
                    .filter(|c| c.role == role && !c.name.trim().is_empty())
                    .map(|c| c.name.trim().to_owned())
                    .collect::<Vec<_>>()
            };
            let roles = if f.title.anonymous || !f.title.show_roles {
                Vec::new()
            } else {
                role_lines(&named(Role::Editor), &named(Role::Translator), m.doc.language.as_deref())
            };
            let affiliations = if f.title.show_affiliations { affiliation_lines(&authors) } else { Vec::new() };
            let date = d.date.map(str::trim).filter(|d| !d.is_empty() && f.title.show_date);
            if typst {
                let mut parts: Vec<Value> = Vec::new();
                if !title.is_empty() {
                    parts.push(div("gk-title", vec![json!({"t": "Para", "c": title})]));
                }
                if let Some(s) = subtitle {
                    parts.push(div("gk-subtitle", vec![para_text(s)]));
                }
                if !authors.is_empty() {
                    parts.push(div("gk-authors", vec![para_text(&names_of(&authors))]));
                    if !affiliations.is_empty() {
                        parts.push(div("gk-affiliations", affiliations.iter().map(|l| para_text(l)).collect()));
                    }
                }
                if !roles.is_empty() {
                    parts.push(div("gk-roles", roles.iter().map(|l| para_text(l)).collect()));
                }
                if let Some(d) = date {
                    parts.push(div("gk-date", vec![para_text(d)]));
                }
                if !parts.is_empty() {
                    if here.there.part.as_ref().is_some_and(|p| p.own_page) {
                        out.push(raw("typst", crate::formats::typst::TITLE_DOWN));
                    }
                    out.push(div("gk-front", parts));
                }
            } else {
                let made = title_page(m.target, &title, subtitle, (&authors, &affiliations, &roles), date);
                out.extend(titled(m.target, made, &here.there, f, m.f));
            }
        }
        GeneratedPart::HalfTitle => {
            let title = m.converter.inlines(details(here, m.doc).title);
            if !title.is_empty() {
                let para = json!({"t": "Para", "c": title});
                if typst {
                    out.push(div("gk-half-title", vec![para]));
                } else {
                    out.push(json!({"t": "Div", "c": [["", ["gk-half-title"], [["custom-style", "Title"]]], [para]]}));
                }
            }
        }
        GeneratedPart::Keywords => {
            let keywords: Vec<&str> =
                details(here, m.doc).keywords.iter().map(|k| k.trim()).filter(|k| !k.is_empty()).collect();
            if !keywords.is_empty() && f.title.show_abstract {
                let mut inlines =
                    vec![json!({"t": "Strong", "c": meta_text(&format!("{}:", f.title.keywords_label))["c"]})];
                inlines.push(json!({"t": "Space"}));
                inlines.extend(meta_text(&keywords.join(", "))["c"].as_array().cloned().unwrap_or_default());
                let para = json!({"t": "Para", "c": inlines});
                if typst {
                    out.push(div("gk-front", vec![div("gk-keywords", vec![para])]));
                } else {
                    out.push(para);
                }
            }
        }
        GeneratedPart::Body | GeneratedPart::Notes => {}
    }
    (out, said)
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
/// have been worked out: metadata with a label in Typst, which the outlines
/// are bounded by; the beginnings and ends of the partial contents and
/// lists of `titletoc` and of the sections of BibLaTeX in LaTeX; a bookmark
/// in Word; nothing elsewhere, where the lists are written out here: those
/// of Writer, the web, the e-book and Markdown, with what stands between
/// their marks. A list whose marks are not found lists nothing.
pub(super) fn finish(blocks: &mut Vec<Value>, target: Target, heres: &[Here], biblatex: bool) {
    if heres.is_empty() {
        return;
    }
    let by_n: HashMap<u32, &Here> = heres.iter().map(|h| (h.n, h)).collect();
    if matches!(target, Target::Odt | Target::Html | Target::Epub | Target::Markdown) {
        write_lists(blocks, heres);
    }
    let mut out = Vec::with_capacity(blocks.len());
    for block in blocks.drain(..) {
        let Some((opens, n)) = bound_of(&block) else {
            out.push(block);
            continue;
        };
        let Some(here) = by_n.get(&n) else { continue };
        let side = if opens { "from" } else { "to" };
        match target {
            Target::Pdf | Target::Typst => out.push(raw("typst", format!("#metadata(none) <gk-{side}-{n}>"))),
            Target::Latex | Target::PdfLatex => {
                let name = mark_name(n);
                let tex = match (here.part, opens) {
                    (GeneratedPart::Contents, true) => format!("\\startcontents[{name}]"),
                    (GeneratedPart::Contents, false) => format!("\\stopcontents[{name}]"),
                    (GeneratedPart::ListOfFigures, true) => format!("\\startlist[{name}]{{lof}}"),
                    (GeneratedPart::ListOfFigures, false) => format!("\\stoplist[{name}]{{lof}}"),
                    (GeneratedPart::ListOfTables, true) => format!("\\startlist[{name}]{{lot}}"),
                    (GeneratedPart::ListOfTables, false) => format!("\\stoplist[{name}]{{lot}}"),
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

/// The words of what a list holds: the inlines of a heading or of a caption.
fn line_of(block: &Value) -> Vec<Value> {
    match block["t"].as_str() {
        Some("Header") => block["c"][2].as_array().cloned().unwrap_or_default(),
        Some("Para" | "Plain") => block["c"].as_array().cloned().unwrap_or_default(),
        Some("Div") => block["c"][1].as_array().into_iter().flatten().flat_map(line_of).collect(),
        _ => Vec::new(),
    }
}

/// Whether a block is what is said of a figure or a table: by its class on
/// the web, the e-book and in Markdown, by its style in Writer.
fn caption_of(block: &Value, of: &str) -> bool {
    if block["t"] != "Div" {
        return false;
    }
    let attr = &block["c"][0];
    let class = format!("gk-{}-caption", if of == "lof" { "figure" } else { "table" });
    let style = if of == "lof" { "Figure Caption" } else { "Table Caption" };
    attr[1].as_array().is_some_and(|c| c.iter().any(|c| c == class.as_str()))
        || attr[2].as_array().is_some_and(|a| {
            a.iter().any(|kv| kv[0] == "custom-style" && kv[1].as_str().is_some_and(|s| s.starts_with(style)))
        })
}

/// What a list finds between its marks, in order, each with its level and
/// the id it is gone to by, given one where it has none.
fn found(blocks: &mut [Value], of: &str, given: &mut u32, out: &mut Vec<(u8, Vec<Value>, String)>) {
    for block in blocks.iter_mut() {
        let t = block["t"].as_str().unwrap_or("").to_owned();
        let wanted = match of {
            "toc" => t == "Header" && !block["c"][1][1].as_array().is_some_and(|c| c.iter().any(|c| c == "unlisted")),
            _ => caption_of(block, of),
        };
        if wanted {
            let at = if t == "Header" { &mut block["c"][1][0] } else { &mut block["c"][0][0] };
            if at.as_str().is_none_or(str::is_empty) {
                *given += 1;
                *at = Value::String(format!("gk-made-{given}"));
            }
            let id = at.as_str().unwrap_or_default().to_owned();
            let level = if t == "Header" { block["c"][0].as_u64().unwrap_or(1) as u8 } else { 1 };
            out.push((level, line_of(block), id));
            continue;
        }
        if t == "Div"
            && let Some(inner) = block["c"][1].as_array_mut()
        {
            found(inner, of, given, out);
        }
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
fn write_lists(blocks: &mut [Value], heres: &[Here]) {
    let at = bounds_in(blocks);
    let mut given = 0u32;
    for here in heres {
        let of = match here.part {
            GeneratedPart::Contents => "toc",
            GeneratedPart::ListOfFigures => "lof",
            GeneratedPart::ListOfTables => "lot",
            _ => continue,
        };
        let mut items = Vec::new();
        if let Some(&(from, to)) = at.get(&here.n) {
            found(&mut blocks[from + 1..to], of, &mut given, &mut items);
        }
        let place = format!("gk-list-{}", here.n);
        let list = if items.is_empty() { None } else { Some(bullets(&items)) };
        put_list(blocks, &place, list);
    }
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
        Section { kind: Some(kind.into()), made: Some(Made { of, about: None }), ..named(level, depth, name) }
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
            list_place(1, "toc"),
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
            there: Default::default(),
        };
        finish(&mut blocks, Target::Html, &[here], false);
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
