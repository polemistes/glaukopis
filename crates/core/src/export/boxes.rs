//! What boxes show on the pages, in a file for Word or Writer: hung on the paragraph that they stood nearest to, or as
//! paragraphs after it; and the pages that have no running text, each a page of its own with its boxes where they stood.
//!
//! Where each comes is known by the letters of the text, and marked in it before anything is written (`on_pages.rs`). What
//! a box shows is then taken out of the text, where it is of it ([`Shown::taken`]), and written as any text is, by the
//! same converter. As a paragraph has no place for blocks, what hangs is written last in the document, between two remarks,
//! and moved into the paragraph when Pandoc is done ([`moved`]). A name or a number that has a box of its own is none of
//! this: it is the heading in the text of a file, of which the contents are made.

use std::cell::RefCell;
use std::collections::HashMap;

use serde_json::{Value, json};

use super::form::{Border, Form, There};
use super::frames::{Across, Frame};
use super::on_pages::{At, Comes, OnPages};
use super::pandoc::{Converter, Flavour};
use crate::document::{Block, Document, Inline, Placed, Section};
use glaukopis_pages::{BoxSeen, ForFiles, Shows};

/// The format of what is said to [`Shown::placed`] alone, and is written into no file.
const OURS: &str = "gk";

/// What boxes show, taken out of the text.
pub(super) struct Shown<'a> {
    told: &'a ForFiles,
    on: OnPages,
    /// By the number of the box; nothing of one that shows a ground alone, or what is not in the document.
    has: HashMap<usize, Has>,
    /// So many were asked for and are not there.
    pub lacking: u32,
}

enum Has {
    Sections(Vec<Section>),
    Blocks(Vec<Block>),
}

fn raw(format: &str, text: impl Into<String>) -> Value {
    json!({"t": "RawBlock", "c": [format, text.into()]})
}

impl Converter<'_> {
    fn format(&self) -> &'static str {
        if self.extras.flavour == Flavour::Docx { "openxml" } else { "opendocument" }
    }

    /// What a mark in a paragraph says, for whoever places what comes there.
    pub(super) fn marked(&self, mark: &str) -> Vec<Value> {
        let x = &self.extras;
        if !x.has_styles() || x.is_apart() {
            return Vec::new();
        }
        vec![match mark.strip_prefix("hung ") {
            Some(n) => json!({"t": "RawInline", "c": [self.format(), hung(n)]}),
            None => json!({"t": "RawInline", "c": [OURS, mark]}),
        }]
    }

    /// Tells where an element begins, or where its name has been, where something may come there.
    pub(super) fn tell_place(&self, element: Option<&str>, is_after_name: bool, out: &mut Vec<Value>) {
        let is_told = self.extras.tells_places.get() && !self.extras.is_in_box();
        let Some(id) = element.filter(|_| is_told) else { return };
        out.push(raw(OURS, format!("{} {id}", if is_after_name { "name" } else { "element" })));
    }
}

/// Tells where something may come, and is nothing itself.
pub(super) fn is_place(block: &Value) -> bool {
    block["t"] == "RawBlock" && block["c"][0] == OURS
}

/// The remark at which what a box shows is hung.
fn hung(n: impl std::fmt::Display) -> String {
    format!("<!--gkbox {n}-->")
}

impl<'a> Shown<'a> {
    /// Takes what the boxes show out of a document.
    pub fn taken(told: &'a ForFiles, on: &OnPages, doc: &mut Document, f: &Form, converter: &Converter) -> Shown<'a> {
        let mut out = Shown { told, on: on.clone(), has: HashMap::new(), lacking: 0 };
        for n in on.hung.iter().chain(&on.as_text).copied() {
            let of = &told.boxes[n];
            let has = match &of.shows {
                Shows::Nothing => continue,
                Shows::Element(id) => element(doc, id, f).map(|mut sections| {
                    if let Some(first) = sections.first_mut().filter(|_| !of.heading) {
                        first.heading = None;
                        first.level = 0;
                    }
                    Has::Sections(sections)
                }),
                Shows::Figure(id) => figure(doc, id, converter).map(Has::Blocks),
            };
            match has {
                Some(has) => _ = out.has.insert(n, has),
                None => out.lacking += 1,
            }
        }
        out
    }

    /// Puts what the boxes show where it comes among what is written, or hangs it there.
    pub fn placed(&self, converter: &Converter, blocks: &mut Vec<Value>) {
        let mut comes: HashMap<&At, Vec<Value>> = HashMap::new();
        for (at, what) in &self.on.comes {
            let out = comes.entry(at).or_default();
            match what {
                Comes::Hung(boxes) => out.push(self.line(boxes, converter)),
                Comes::Page { begun, quiet, boxes } => {
                    if !begun {
                        out.push(converter.new_page(*quiet));
                    }
                    out.extend([self.line(boxes, converter), converter.new_page(false)]);
                }
                Comes::Text(n) => out.extend(self.written(*n, None, converter)),
            }
        }
        let comes = RefCell::new(comes);
        let mut out = put(std::mem::take(blocks), &comes);
        // What has its place nowhere stands last, so that nothing is lost.
        let mut left: Vec<(&At, Vec<Value>)> = comes.into_inner().into_iter().collect();
        left.sort_by_key(|(at, _)| self.on.comes.iter().position(|(other, _)| other == *at));
        out.extend(left.into_iter().flat_map(|(_, blocks)| blocks));
        for n in &self.on.hung {
            out.extend(self.contained(*n, converter));
        }
        *blocks = out;
    }

    /// A line that shows nothing, with what hangs on it.
    fn line(&self, boxes: &[usize], converter: &Converter) -> Value {
        let hung: String = boxes.iter().map(hung).collect();
        match converter.extras.flavour {
            Flavour::Docx => raw(
                "openxml",
                format!(
                    "<w:p><w:pPr><w:spacing w:before=\"0\" w:after=\"0\" w:line=\"20\" w:lineRule=\"exact\"/>\
                     <w:ind w:left=\"0\" w:firstLine=\"0\"/></w:pPr>{hung}</w:p>"
                ),
            ),
            _ => raw("opendocument", format!("<text:p text:style-name=\"GkAnchor\">{hung}</text:p>")),
        }
    }

    /// What a box shows, in the frame that it is in the file, where it waits to be hung.
    fn contained(&self, n: usize, converter: &Converter) -> Vec<Value> {
        let of = &self.told.boxes[n];
        let x = &converter.extras;
        let frame = frame(of);
        x.frames.set(x.frames.get() + 1);
        let nth = x.frames.get();
        let ([open, close], nothing) = match x.flavour {
            Flavour::Docx => (frame.word(nth, &x.form), "<w:p/>"),
            _ => (frame.writer_box(nth), "<text:p text:style-name=\"GkAnchor\"/>"),
        };
        let within = (of.at[2] - of.inset[2] - of.inset[3]).max(12.0);
        let mut out = vec![raw(converter.format(), format!("<!--gkbox-begins {n}-->{open}"))];
        let mut shown = self.written(n, Some(within), converter);
        // The first of its paragraphs begins as the first of a text does.
        if let Some(first) = shown.first_mut().filter(|first| first["t"] == "Para") {
            let words = first["c"].as_array_mut().map(std::mem::take).unwrap_or_default();
            *first = converter.paragraph_after(words);
        }
        if let Some(look) = self.on.looks.get(&n) {
            shown = converter.in_text_style(&There { text: Some(look.clone()), ..There::default() }, shown);
        }
        // A frame has a paragraph in it, and Word wants one last.
        let is_text = |last: &Value| last["t"] == "Para" || last["t"] == "Div" || last["t"] == "Header";
        let is_short = !shown.last().is_some_and(is_text);
        out.extend(shown);
        let nothing = if is_short { nothing } else { "" };
        out.push(raw(converter.format(), format!("{nothing}{close}<!--gkbox-ends {n}-->")));
        out
    }

    /// What a box shows, as text: `within` a frame so wide, or in the text itself.
    fn written(&self, n: usize, within: Option<f64>, converter: &Converter) -> Vec<Value> {
        let mut out = Vec::new();
        let Some(has) = self.has.get(&n) else { return out };
        // An image has the part of the box that it had there.
        let share = self.told.boxes[n].image.zip(within).map_or(1.0, |(image, within)| (image / within).min(1.0));
        converter.extras.in_box(within, || {
            let mut notes = Vec::new();
            match has {
                Has::Blocks(blocks) if within.is_some() => {
                    let mut blocks = filling(blocks, share);
                    blocks.iter_mut().for_each(|block| notes_in(block, &mut notes));
                    converter.blocks(&blocks, &mut out);
                }
                Has::Blocks(blocks) => converter.blocks(blocks, &mut out),
                Has::Sections(sections) => {
                    let is_one = sections.iter().map(|section| section.blocks.len()).sum::<usize>() == 1;
                    for section in sections {
                        let mut section = section.clone();
                        if within.is_some() {
                            // Neither Word nor Writer has a note of its own in a frame.
                            section.blocks.iter_mut().for_each(|block| notes_in(block, &mut notes));
                            if is_one {
                                section.blocks = filling(&section.blocks, share);
                            }
                        }
                        converter.section(&section, &mut out);
                    }
                }
            }
            for (n, note) in notes.iter().enumerate() {
                let line: Vec<Inline> = std::iter::once(raised(n + 1)).chain(note.iter().cloned()).collect();
                let style = if converter.extras.flavour == Flavour::Docx { "Footnote Text" } else { "Footnote" };
                let words = json!({"t": "Para", "c": converter.inlines(&line)});
                out.push(json!({"t": "Div", "c": [["", [], [["custom-style", style]]], [words]]}));
            }
        });
        out
    }
}

/// The frame that a box is: where it stood by the paragraph that it is hung on, or by its page where that has no running
/// text.
fn frame(of: &BoxSeen) -> Frame {
    let [x, y, width, height] = of.at;
    let border = of.border.as_ref().map(|(colour, width)| Border {
        colour: colour.clone(),
        width: *width,
        top: true,
        bottom: true,
        start: true,
        end: true,
    });
    let frame = Frame::of_box(width, height, of.inset, of.ground.clone(), border);
    let (across, down, on_page) = match &of.near {
        Some(near) => (x - near.left, y - near.top, false),
        None => (x, y, true),
    };
    Frame {
        across: Across::From(across),
        down,
        on_page,
        grows: of.shows != Shows::Nothing,
        around: of.away.filter(|_| !on_page),
        behind: of.behind || on_page && of.shows == Shows::Nothing,
        ..frame
    }
}

/// An image that is all there is in a box, but for what stands with it, is in the middle of it, and has such a part of it.
fn filling(blocks: &[Block], share: f64) -> Vec<Block> {
    let mut out = blocks.to_vec();
    for block in &mut out {
        if let Block::Figure { width, align, wrap, .. } = block {
            (*width, *wrap) = ((share * 100.0).round().clamp(1.0, 100.0) as u8, Some(false));
            *align = Some(crate::document::Stand::Center);
        }
    }
    out
}

/// Makes the notes in a block words: their numbers where they are called, and what they say gathered.
fn notes_in(block: &mut Block, notes: &mut Vec<Vec<Inline>>) {
    let blocks = std::slice::from_mut(block);
    crate::document::walk_ways_mut(blocks, &mut Vec::new(), &mut |_, content| {
        for inline in content.iter_mut() {
            if let Inline::Footnote { content, .. } = inline {
                notes.push(std::mem::take(content));
                *inline = raised(notes.len());
            }
        }
    });
}

fn raised(n: usize) -> Inline {
    Inline::Text { text: n.to_string(), marks: [("sup".to_owned(), Value::Bool(true))].into() }
}

/// An element with all that is under it, out of a document.
fn element(doc: &mut Document, id: &str, f: &Form) -> Option<Vec<Section>> {
    let is_it = |section: &Section| section.element.as_deref() == Some(id);
    // Up to the next that stands as high as it.
    let reach = |sections: &[Section], from: usize| {
        let deep = sections[from].depth();
        sections[from + 1..].iter().position(|s| s.depth() <= deep).map_or(sections.len(), |n| from + 1 + n)
    };
    if let Some(from) = doc.sections.iter().position(is_it) {
        let to = reach(&doc.sections, from);
        for placed in doc.order.iter_mut().flatten() {
            if let Placed::Sections(a, b) = placed {
                let before = |at: usize| if at >= to { at - (to - from) } else { at.min(from) };
                (*a, *b) = (before(*a), before(*b));
            }
        }
        return Some(doc.sections.drain(from..to).collect());
    }
    if let Some(n) = doc.parts.iter().position(|part| part.element.as_deref() == Some(id)) {
        let sections = super::part_sections(&doc.parts[n], f);
        // It is let go of where the document has it, and the others keep their numbers.
        if let Some(order) = &mut doc.order {
            order.retain(|placed| !matches!(placed, Placed::Part(other) if *other == n));
        }
        return Some(sections);
    }
    doc.parts.iter_mut().find_map(|part| {
        let from = part.sections.iter().position(is_it)?;
        let to = reach(&part.sections, from);
        Some(part.sections.drain(from..to).collect())
    })
}

/// An image, a table or a formula with the paragraphs that stand with it, out of the text that it was written in. An
/// element that has nothing else is no more there, unless its name is printed.
fn figure(doc: &mut Document, id: &str, converter: &Converter) -> Option<Vec<Block>> {
    let sections = doc.parts.iter_mut().flat_map(|part| &mut part.sections).chain(&mut doc.sections);
    for section in sections {
        if let Some(taken) = figure_in(&mut section.blocks, id, converter) {
            if section.blocks.is_empty() && section.heading.is_none() {
                section.as_ = None;
            }
            return Some(taken);
        }
    }
    None
}

fn figure_in(blocks: &mut Vec<Block>, id: &str, converter: &Converter) -> Option<Vec<Block>> {
    let is_it = |block: &Block| match block {
        Block::Figure { id: own, .. } | Block::Equation { id: own, .. } => own == id,
        Block::Table(table) => table.id == id,
        _ => false,
    };
    if let Some(at) = blocks.iter().position(is_it) {
        let kept = converter.kept(blocks).into_iter().find(|(thing, ..)| *thing == at);
        let (from, to) = kept.map_or((at, at + 1), |(_, from, to)| (from, to));
        return Some(blocks.drain(from..to).collect());
    }
    blocks.iter_mut().find_map(|block| match block {
        Block::Row { items } => {
            let at = items.iter().position(is_it)?;
            Some(vec![items.remove(at)])
        }
        Block::Parallel { left, right } => figure_in(left, id, converter).or_else(|| figure_in(right, id, converter)),
        Block::Table(table) => {
            table.rows.iter_mut().flatten().find_map(|cell| figure_in(&mut cell.content, id, converter))
        }
        _ => None,
    })
}

/// Puts what comes at each place there, and takes the marks of the places away.
fn put(blocks: Vec<Value>, comes: &RefCell<HashMap<&At, Vec<Value>>>) -> Vec<Value> {
    let of = |at: &At| comes.borrow_mut().remove(at).unwrap_or_default();
    let mut out = Vec::with_capacity(blocks.len());
    for mut block in blocks {
        if is_place(&block) {
            let (what, id) = block["c"][1].as_str().and_then(|said| said.split_once(' ')).unwrap_or_default();
            out.extend(of(&if what == "name" { At::Name(id.into()) } else { At::Element(id.into()) }));
            continue;
        }
        // Several paragraphs in one: each by itself.
        if block["t"] == "Div"
            && let Some(within) = block["c"][1].as_array_mut().filter(|within| within.len() > 1)
        {
            *within = put(std::mem::take(within), comes);
            out.push(block);
            continue;
        }
        let mut marks = Vec::new();
        without_marks(&mut block, &mut marks);
        let at = |mark: &str, which: &str| mark.strip_prefix(which)?.trim().parse::<usize>().ok();
        out.extend(marks.iter().filter_map(|mark| at(mark, "before")).flat_map(|n| of(&At::Before(n))));
        out.push(block);
        out.extend(marks.iter().filter_map(|mark| at(mark, "after")).flat_map(|n| of(&At::After(n))));
    }
    out
}

fn without_marks(value: &mut Value, marks: &mut Vec<String>) {
    match value {
        Value::Array(all) => {
            all.retain(|one| {
                let is_ours = one["t"] == "RawInline" && one["c"][0] == OURS;
                if is_ours {
                    marks.extend(one["c"][1].as_str().map(str::to_owned));
                }
                !is_ours
            });
            all.iter_mut().for_each(|one| without_marks(one, marks));
        }
        Value::Object(of) => of.values_mut().for_each(|one| without_marks(one, marks)),
        _ => {}
    }
}

/// Moves what boxes show from the end of a text that Pandoc wrote to where it hangs.
pub(super) fn moved(text: &str) -> String {
    let mut boxes: HashMap<&str, &str> = HashMap::new();
    let (mut first, mut last, mut from) = (None, 0, 0);
    while let Some(at) = text[from..].find("<!--gkbox-begins ").map(|at| from + at) {
        let said = &text[at + "<!--gkbox-begins ".len()..];
        let Some((n, within)) = said.split_once("-->") else { break };
        let ends = format!("<!--gkbox-ends {n}-->");
        let Some(to) = within.find(&ends) else { break };
        boxes.insert(n, &within[..to]);
        first.get_or_insert(at);
        last = text.len() - within.len() + to + ends.len();
        from = last;
    }
    let Some(first) = first else { return text.to_owned() };
    let mut out = String::with_capacity(text.len());
    let mut rest = &text[..first];
    while let Some(at) = rest.find("<!--gkbox ") {
        out.push_str(&rest[..at]);
        let said = &rest[at + "<!--gkbox ".len()..];
        let Some((n, after)) = said.split_once("-->") else { break };
        out.push_str(boxes.get(n).copied().unwrap_or_default());
        rest = after;
    }
    out.push_str(rest);
    out.push_str(&text[last..]);
    out
}
