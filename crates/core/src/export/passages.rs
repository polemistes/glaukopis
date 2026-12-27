//! Paragraphs, how each kind of document groups them, and texts side by
//! side.
//!
//! A text is paragraphs, each of a kind, and a paragraph is lines. Nothing
//! groups them in the text itself: the document does, here. The paragraphs
//! that stand together are cut into stretches, runs of paragraphs with the
//! same numbering settings, and within a stretch, and outside any, into
//! runs by how their kind is grouped (`crates/document/src/kinds.rs`), a paragraph that
//! says it is new beginning a run of its own:
//!
//! - **Lines**: the lines of verse as one block. A paragraph of verse is a
//!   stanza, and its lines are the lines of the block; between two stanzas
//!   stands an empty line. Speakers and directions among the lines stand in
//!   the block as lines of their kind. In LaTeX each line is a paragraph of
//!   its own, with the number hanging in the margin. Elsewhere a line block,
//!   which every writer of Pandoc keeps as lines, with the number at the head
//!   of its line or at its end, small, and the speakers and directions in
//!   character styles of their own.
//! - **Quote**: a block quote of the quoted paragraphs.
//! - **List**: a bullet or numbered list, nested by indent.
//! - **Code**: a code block, the lines of its paragraphs its lines.
//! - **Glossary**: a description list, each headword a term and the glosses
//!   after it its definitions.
//! - Everything else, paragraph by paragraph, as its kind looks: in LaTeX by
//!   what is written around it, in Word and Writer by a paragraph style named
//!   after the kind, and elsewhere as plainly as the look can be shown.
//!
//! The numbers of a numbered stretch are counted over the whole stretch
//! (`crates/document/src/numbers.rs`), across stanzas, speakers and runs, and each
//! line shows its own beside it. A paragraph of prose is one line unless it
//! has line breaks.
//!
//! **Breaks** of the page and of the column, as each kind of document has
//! them. **Parallel**: an original and its translation side by side: two
//! minipages in LaTeX, and a table without lines elsewhere.

use std::fmt::Write as _;

use serde_json::{Value, json};

use super::form::Caps;
use super::pandoc::{Converter, Flavour, attr, label, looked, tokens, upper};
use crate::document::{Block, BreakKind, Inline, Numbering, Shown, Side, lines_of, stretch_numbers, stretches};

fn raw(format: &str, text: impl Into<String>) -> Value {
    json!({"t": "RawBlock", "c": [format, text.into()]})
}

fn raw_inline(format: &str, text: impl Into<String>) -> Value {
    json!({"t": "RawInline", "c": [format, text.into()]})
}

/// A length as every kind of document reads it: `12.5pt`.
fn pt(points: f64) -> String {
    format!("{}pt", (points * 100.0).round() / 100.0)
}

/// Text as Pandoc's tokens.
fn words(text: &str) -> Vec<Value> {
    let mut inner = Vec::new();
    tokens(text, &mut inner);
    inner
}

/// A paragraph as the writers need it: its kind, its indent, whether it
/// begins a run, its content, and what each of its lines shows in the
/// margin, where it stands in a numbered stretch (nothing where it does not).
struct Para<'a> {
    name: &'a str,
    indent: u32,
    new: bool,
    /// A point to tick that is ticked.
    done: bool,
    content: &'a [Inline],
    shown: &'a [Option<Shown>],
}

/// What stands beside the lines of a paragraph: what each line shows, and
/// the side the numbers stand on. The words in the margin are the lines' own.
#[derive(Clone, Copy)]
pub(super) struct Numbers<'a> {
    pub shown: &'a [Option<Shown>],
    pub side: Side,
}

/// What stands beside a line: its number on its side, and the words in the
/// margin, the annotation, on the side the design says, across from the
/// numbers unless it says otherwise. And what sets the line in, after what
/// hangs in its margin and before its words: its steps, and the room of
/// the line before where it begins where that ended.
pub(super) struct Beside<'a> {
    pub number: Option<&'a Shown>,
    pub side: Side,
    pub margin: Option<&'a str>,
    pub inset: Vec<Value>,
}

impl Beside<'_> {
    fn is_empty(&self) -> bool {
        self.number.is_none() && self.margin.is_none()
    }
}

/// The line before a line that begins where it ended, as much
/// as is needed to know where it ended: how many steps its own start
/// stands in from the edge of the text, what set its words further in where
/// it too began where the line before it ended, measured from `base` steps
/// in, and its words.
#[derive(Debug, Clone, Default)]
pub(super) struct Before {
    steps: u32,
    base: u32,
    after: Option<Box<Before>>,
    words: Vec<Inline>,
}

/// The words of a line, as they are measured: its text, with its kinds of
/// words and marks, and its formulas; notes, citations, pointers and the
/// marks of lines and places left out, so that nothing is set twice.
fn words_of(content: &[Inline]) -> Vec<Inline> {
    content.iter().filter(|i| matches!(i, Inline::Text { .. } | Inline::Math { .. })).cloned().collect()
}

/// How many characters the words of a line have, for the spaces of Word and Writer.
fn chars_of(words: &[Inline]) -> usize {
    words
        .iter()
        .map(|i| match i {
            Inline::Text { text, .. } => text.chars().count(),
            Inline::Math { tex, .. } => tex.chars().count(),
            _ => 0,
        })
        .sum()
}

/// Spaces that do not break, as Word and Writer set a line in: they
/// measure nothing, and their typesetters want spaces.
fn hard_spaces(n: usize) -> Value {
    json!({"t": "Str", "c": "\u{a0}".repeat(n)})
}

/// The text of a paragraph of code, line by line, as it was written.
fn code_text(content: &[Inline]) -> String {
    let mut out = String::new();
    for i in content {
        match i {
            Inline::Text { text, .. } => out.push_str(text),
            Inline::Break => out.push('\n'),
            Inline::Math { tex, .. } => out.push_str(tex),
            _ => {}
        }
    }
    out
}

/// The number a list begins at, from the number given its first item.
fn list_start(number: Option<&str>) -> u32 {
    let digits: String = number.unwrap_or("").chars().filter(char::is_ascii_digit).collect();
    digits.parse().ok().filter(|n| *n > 0).unwrap_or(1)
}

/// A line of a block of lines, as the writers of each kind of document need it.
enum VerseItem<'a> {
    /// The room between two stanzas.
    Gap,
    Line {
        /// The kind of the catalogue the line's kind rests on: line, speaker, direction.
        base: &'static str,
        name: &'a str,
        content: &'a [Inline],
        indent: u32,
        margin: Option<&'a str>,
        shown: Option<&'a Shown>,
        /// The line before, where the line begins where it ended.
        before: Option<Before>,
    },
}

impl Converter<'_> {
    /// The kind of the catalogue a kind rests on: itself, or what a kind of
    /// the writer's own is based on; text for one that is not known.
    fn base_of(&self, name: &str) -> &'static str {
        self.extras.kind(name).map_or("text", |info| info.base)
    }

    /// How the document groups paragraphs of a kind: `lines`, `quote`,
    /// `list`, `code`, `glossary`, or `none`.
    fn grouping(&self, name: &str) -> &'static str {
        match self.extras.kind(name).map(|info| info.group) {
            Some(g @ ("lines" | "quote" | "list" | "code" | "glossary")) => g,
            _ => "none",
        }
    }

    /// Whether a kind of paragraph may also stand on words, as a speaker
    /// and a direction may: such paragraphs stand among lines of verse.
    fn on_words(&self, name: &str) -> bool {
        self.extras.kind(name).is_some_and(|info| info.words)
    }

    /// Paragraphs that stand together, as the document groups them: cut
    /// into stretches by their numbering, and into runs by their kinds.
    /// `after` says that they follow a figure or an equation, after which
    /// the first paragraph of text begins as the first under a heading does.
    pub(super) fn paragraphs(&self, list: &[Block], after: bool, out: &mut Vec<Value>) {
        // The stretches, and the room between them, in order.
        let mut segments: Vec<(usize, usize, Option<crate::document::Stretch>)> = Vec::new();
        let mut at = 0;
        for s in stretches(list) {
            if s.from > at {
                segments.push((at, s.from, None));
            }
            segments.push((s.from, s.to, Some(s)));
            at = s.to;
        }
        if at < list.len() {
            segments.push((at, list.len(), None));
        }
        let counted = |name: &str| self.extras.kind(name).is_none_or(|info| info.counted);
        let mut first = after;
        for (from, to, stretch) in segments {
            let blocks = &list[from..to];
            let both: Vec<(&str, &[Inline])> = blocks
                .iter()
                .filter_map(|b| match b {
                    Block::Paragraph { name, content, .. } => Some((name.as_str(), content.as_slice())),
                    _ => None,
                })
                .collect();
            let (shown, side) = match stretch {
                Some(s) if s.numbering != Numbering::None => {
                    let every = s.every.filter(|e| *e > 0).unwrap_or(self.extras.form.verse.every);
                    (
                        stretch_numbers(&both, s.numbering, every, s.only, s.begins, &counted),
                        s.side.unwrap_or(self.extras.form.verse.side),
                    )
                }
                _ => (vec![Vec::new(); both.len()], self.extras.form.verse.side),
            };
            let paras: Vec<Para> = blocks
                .iter()
                .zip(&shown)
                .filter_map(|(b, shown)| match b {
                    Block::Paragraph { name, indent, new, done, content, .. } => {
                        Some(Para { name, indent: *indent, new: *new, done: *done, content, shown })
                    }
                    _ => None,
                })
                .collect();
            for (group, from, to) in self.runs(&paras) {
                let run = &paras[from..to];
                if std::mem::take(&mut first)
                    && group == "none"
                    && run[0].name == "text"
                    && run[0].indent == 0
                    && run[0].shown.iter().all(Option::is_none)
                {
                    let inner = self.lined(run[0].content, Numbers { shown: run[0].shown, side });
                    if !inner.is_empty() {
                        out.push(self.paragraph_after(inner));
                    }
                    continue;
                }
                self.run(group, run, side, out);
            }
        }
    }

    /// The runs of paragraphs of a stretch, or of paragraphs outside any:
    /// as `(grouping, from, to)`. Paragraphs whose kinds are grouped alike
    /// and stand together are one run, unless one says it begins a new one;
    /// a paragraph whose kind is grouped as nothing is a run of its own.
    /// Speakers and directions stand in the run of lines they are in, or
    /// in the one that begins after them.
    fn runs(&self, paras: &[Para]) -> Vec<(&'static str, usize, usize)> {
        let n = paras.len();
        // Where the speakers and directions that begin at `i` end.
        let words_end = |i: usize| {
            let mut k = i;
            while k < n && self.on_words(paras[k].name) && self.grouping(paras[k].name) != "lines" {
                k += 1;
            }
            k
        };
        let mut out = Vec::new();
        let mut i = 0;
        while i < n {
            let group = self.grouping(paras[i].name);
            let opens_lines = group == "lines" || {
                let k = words_end(i);
                k > i && k < n && self.grouping(paras[k].name) == "lines"
            };
            if opens_lines {
                let from = i;
                // The speakers and directions before the first stanza, and the stanza.
                i = words_end(i) + 1;
                while i < n && !paras[i].new {
                    if self.grouping(paras[i].name) == "lines" {
                        i += 1;
                        continue;
                    }
                    let k = words_end(i);
                    if k == i {
                        break;
                    }
                    // Speakers before a stanza that begins a run of its own go with it.
                    if k < n && self.grouping(paras[k].name) == "lines" && paras[k].new {
                        break;
                    }
                    i = k;
                }
                out.push(("lines", from, i));
                continue;
            }
            let from = i;
            i += 1;
            if group != "none" {
                while i < n && !paras[i].new && self.grouping(paras[i].name) == group {
                    i += 1;
                }
            }
            out.push((group, from, i));
        }
        out
    }

    /// A run of paragraphs, as its grouping asks.
    fn run(&self, group: &str, run: &[Para], side: Side, out: &mut Vec<Value>) {
        match group {
            "lines" => self.lines(run, side, out),
            "quote" => {
                let mut inner = Vec::new();
                for p in run {
                    self.kind_paragraph(p.name, p.content, Numbers { shown: p.shown, side }, p.indent, &mut inner);
                }
                if !inner.is_empty() {
                    out.push(json!({"t": "BlockQuote", "c": inner}));
                }
            }
            "list" => self.list(run, side, out),
            "code" => {
                let text: Vec<String> = run.iter().map(|p| code_text(p.content)).collect();
                let text = text.join("\n");
                if !text.trim().is_empty() {
                    out.push(json!({"t": "CodeBlock", "c": [attr(), text.trim_end()]}));
                }
            }
            "glossary" => self.glossary(run, side, out),
            _ => {
                for p in run {
                    self.kind_paragraph(p.name, p.content, Numbers { shown: p.shown, side }, p.indent, out);
                }
            }
        }
    }

    /// The inlines of a paragraph, line by line, each with what stands
    /// beside it: its number, and the words in its margin.
    pub(super) fn lined(&self, content: &[Inline], numbers: Numbers) -> Vec<Value> {
        self.lined_in(content, numbers, 0, true)
    }

    /// The inlines of a paragraph set in `steps` steps, line by line, as
    /// `lined`: a line that begins where the line before ended set in by
    /// that line's room. In Word and Writer the steps are spaces at the head
    /// of every line; elsewhere what holds the paragraph sets it in. Where
    /// `record` holds, the lines are kept as the line before for those that
    /// follow, as a speaker's or a direction's are not.
    fn lined_in(&self, content: &[Inline], numbers: Numbers, steps: u32, record: bool) -> Vec<Value> {
        let spaced = matches!(self.extras.flavour, Flavour::Docx | Flavour::Odt);
        let mut out = Vec::new();
        for (j, line) in lines_of(content).iter().enumerate() {
            if j > 0 {
                out.push(json!({"t": "LineBreak"}));
            }
            let before = self.before_if(line.mark.is_some_and(|m| m.continues));
            let mut inset = Vec::new();
            if spaced && steps > 0 {
                inset.push(hard_spaces(steps as usize * 4));
            }
            if let Some(before) = &before {
                inset.extend(self.after(before, steps));
            }
            let mut inner = self.inlines(line.content);
            let beside = Beside {
                number: numbers.shown.get(j).and_then(Option::as_ref),
                side: numbers.side,
                margin: line.mark.and_then(|m| m.margin),
                inset,
            };
            self.beside(&mut inner, &beside);
            out.extend(inner);
            if record && !line.blank {
                self.extras.line_before.replace(Some(Before {
                    steps,
                    base: steps,
                    after: before.map(Box::new),
                    words: words_of(line.content),
                }));
            }
        }
        out
    }

    /// The line before, where a line begins where it ended; nothing where it does not, or none stands before it.
    fn before_if(&self, continues: bool) -> Option<Before> {
        if continues { self.extras.line_before.borrow().clone() } else { None }
    }

    /// The step of an indent so many times, as a length the kind of document reads: in the points of the
    /// design, and on the web in parts of the size of the text, as all is there.
    fn steps(&self, n: i64) -> String {
        let text = &self.extras.form.text;
        let points = text.step * n as f64;
        match self.extras.flavour {
            Flavour::Latex => super::latex::bp(points),
            Flavour::Plain if self.extras.classes => {
                format!("{}em", (points / text.set.size.max(1.0) * 1000.0).round() / 1000.0)
            }
            _ => pt(points),
        }
    }

    /// The room of the line before, for a line that begins where it ended
    /// and stands `base` steps in from the edge of the text: the line
    /// before's own steps, what set it in, its words, and an em. In LaTeX the
    /// words are measured and not set; in a page of the web they are set and
    /// not seen; in Word and Writer, which measure nothing, they are two
    /// spaces that do not break for each of their characters, as their
    /// typesetters want it.
    fn after(&self, before: &Before, base: u32) -> Vec<Value> {
        match self.extras.flavour {
            Flavour::Latex => {
                let mut out = vec![raw_inline("latex", "\\settowidth{\\gkafter}{")];
                out.extend(self.measured(before, base));
                out.push(raw_inline("latex", "}\\hspace*{\\dimexpr\\gkafter+1em\\relax}"));
                out
            }
            Flavour::Plain if self.extras.classes => {
                vec![json!({"t": "Span", "c": [["", ["gk-after"], []], self.measured(before, base)]})]
            }
            _ => vec![hard_spaces(self.spaces_of(before, base) + 2)],
        }
    }

    /// The line before as what is measured: its own steps from `base`, what set it in, and its words.
    fn measured(&self, before: &Before, base: u32) -> Vec<Value> {
        let mut out = Vec::new();
        let from = i64::from(before.steps) - i64::from(base);
        if from != 0 {
            match self.extras.flavour {
                Flavour::Latex => out.push(raw_inline("latex", format!("\\hspace*{{{}}}", self.steps(from)))),
                _ => out.push(json!({"t": "Span", "c": [["", [], [["style", format!("margin-left: {}", self.steps(from))]]], []]})),
            }
        }
        if let Some(after) = &before.after {
            out.extend(self.after(after, before.base));
        }
        out.extend(self.inlines(&before.words));
        out
    }

    /// How many spaces stand for the line before in Word and Writer: four for a step, and two for a character.
    fn spaces_of(&self, before: &Before, base: u32) -> usize {
        let steps = before.steps.saturating_sub(base) as usize * 4;
        let after = before.after.as_ref().map_or(0, |a| self.spaces_of(a, before.base) + 2);
        steps + after + 2 * chars_of(&before.words)
    }

    /// A break of the page or of the column, as each kind of document has
    /// it. Every kind of document has one column, in which a break of the
    /// column is one of the page, as Word makes it; a page of the
    /// web and an e-book are told by their style, and Markdown has a break of
    /// the page as TeX writes it, and none of the column.
    pub(crate) fn break_block(&self, what: BreakKind, out: &mut Vec<Value>) {
        let column = what == BreakKind::Column;
        let x = &self.extras;
        match x.flavour {
            Flavour::Latex => out.push(raw("latex", "\\newpage")),
            Flavour::Docx => out.push(raw(
                "openxml",
                format!("<w:p><w:r><w:br w:type=\"{}\"/></w:r></w:p>", if column { "column" } else { "page" }),
            )),
            Flavour::Odt => out.push(raw(
                "opendocument",
                format!("<text:p text:style-name=\"{}\"/>", if column { "Column_20_Break" } else { "Page_20_Break" }),
            )),
            Flavour::Plain if x.classes => out.push(raw(
                "html",
                format!("<div style=\"break-before: {}\"></div>", if column { "column" } else { "page" }),
            )),
            Flavour::Plain if !column => out.push(raw("latex", "\\newpage")),
            Flavour::Plain => {}
        }
    }

    /// Lines of verse: a line block, or the paragraphs of LaTeX that stand
    /// for one. Each paragraph of verse is a
    /// stanza, with room between it and the next; a speaker or a direction
    /// among them a line of its kind.
    fn lines(&self, run: &[Para], side: Side, out: &mut Vec<Value>) {
        let mut items: Vec<VerseItem> = Vec::new();
        let mut stanza_before = false;
        for p in run {
            let base = match self.base_of(p.name) {
                b @ ("speaker" | "direction") => b,
                _ if self.on_words(p.name) => "speaker",
                _ => "line",
            };
            let stanza = base == "line";
            if stanza && stanza_before && !matches!(items.last(), None | Some(VerseItem::Gap)) {
                items.push(VerseItem::Gap);
            }
            stanza_before = stanza;
            for (j, line) in lines_of(p.content).into_iter().enumerate() {
                let shown = p.shown.get(j).and_then(Option::as_ref);
                let margin = line.mark.and_then(|m| m.margin);
                // An empty line is the room between two stanzas.
                if line.blank && margin.is_none() && shown.is_none() {
                    if !matches!(items.last(), None | Some(VerseItem::Gap)) {
                        items.push(VerseItem::Gap);
                    }
                    continue;
                }
                let indent = line.mark.map_or(0, |m| m.indent);
                // A line of verse may begin where the line before ended; it is then the line before of the next.
                let before = if base == "line" { self.before_if(line.mark.is_some_and(|m| m.continues)) } else { None };
                if base == "line" && !line.blank {
                    self.extras.line_before.replace(Some(Before {
                        steps: indent,
                        base: 0,
                        after: before.clone().map(Box::new),
                        words: words_of(line.content),
                    }));
                }
                items.push(VerseItem::Line {
                    base,
                    name: p.name,
                    content: line.content,
                    indent,
                    margin,
                    shown,
                    before,
                });
            }
        }
        while matches!(items.last(), Some(VerseItem::Gap)) {
            items.pop();
        }
        if items.is_empty() {
            return;
        }
        let x = &self.extras;
        match x.flavour {
            Flavour::Latex => {
                // Each line a paragraph of its own, in the environment of its kind, which says how far in
                // it begins; a speaker and a direction among them each in its own. What hangs in the margin
                // comes first in a line, and then the steps it is set in by, so that the numbers stand in one column.
                let mut within: Option<String> = None;
                let mut go = |to: Option<String>, out: &mut Vec<Value>| {
                    if within == to {
                        return;
                    }
                    if let Some(name) = within.take() {
                        out.push(raw("latex", super::latex::around(&name).1));
                    }
                    if let Some(name) = &to {
                        out.push(raw("latex", super::latex::around(name).0));
                    }
                    within = to;
                };
                for item in &items {
                    let VerseItem::Line { name, content, indent, margin, shown, before, .. } = item else {
                        out.push(raw("latex", "\\stanzaroom"));
                        continue;
                    };
                    let info = x.kind(name).or_else(|| x.kind("line"));
                    go(Some(info.map_or("Line", |info| info.style.as_str()).to_owned()), out);
                    let mut inner = self.inlines(content);
                    if info.is_some_and(|info| info.set.caps == Caps::Upper) {
                        upper(&mut inner);
                    }
                    let mut inset = Vec::new();
                    if *indent > 0 {
                        inset.push(raw_inline("latex", format!("\\hspace*{{{}}}", self.steps(i64::from(*indent)))));
                    }
                    if let Some(before) = before {
                        inset.extend(self.after(before, 0));
                    }
                    self.beside(&mut inner, &Beside { number: *shown, side, margin: *margin, inset });
                    inner.push(raw_inline("latex", "\\par"));
                    out.push(json!({"t": "Plain", "c": inner}));
                }
                go(None, out);
            }
            _ => {
                // A line block: lines, each as its kind has it, and an empty
                // line between two stanzas. Indentation is spaces that do not
                // break, which Pandoc keeps at the head of a line; a number
                // stands at the head of its line or at its end, small, and
                // words in the margin at the other end: Word and Writer have
                // no margin to set them in.
                let mut block = Vec::new();
                for item in &items {
                    let VerseItem::Line { base, name, content, indent, margin, shown, before } = item else {
                        block.push(json!([]));
                        continue;
                    };
                    let mut inner = self.inlines(content);
                    if *base != "line" {
                        inner = self.line_words(inner, name);
                    }
                    let mut inset = Vec::new();
                    if *indent > 0 {
                        inset.push(hard_spaces(*indent as usize * 4));
                    }
                    if let Some(before) = before {
                        inset.extend(self.after(before, 0));
                    }
                    self.beside(&mut inner, &Beside { number: *shown, side, margin: *margin, inset });
                    block.push(Value::Array(inner));
                }
                let lines = json!({"t": "LineBlock", "c": block});
                // In Word and Writer the block is a paragraph in the style of a line.
                match (x.flavour, x.kind("line")) {
                    (Flavour::Docx | Flavour::Odt, Some(info)) if !info.style.is_empty() => out.push(json!({
                        "t": "Div",
                        "c": [["", ["gk-kind-line"], [["custom-style", info.style]]], [lines]],
                    })),
                    _ => out.push(lines),
                }
            }
        }
    }

    /// A speaker's name or a stage direction within a line block, as its
    /// kind is set: by a character style in Word and Writer, which the
    /// reference document defines beside the paragraph style of the kind,
    /// and by its look elsewhere.
    fn line_words(&self, inner: Vec<Value>, kind: &str) -> Vec<Value> {
        let Some(info) = self.extras.kind(kind) else { return inner };
        match self.extras.flavour {
            Flavour::Docx | Flavour::Odt if !info.style.is_empty() => {
                let style = format!("{} Char", info.style);
                vec![
                    json!({"t": "Span", "c": [["", [format!("gk-kind-{}", label(kind))], [["custom-style", style]]], inner]}),
                ]
            }
            _ => {
                let mut inner = inner;
                if info.set.caps == Caps::Upper {
                    upper(&mut inner);
                }
                looked(inner, &info.set)
            }
        }
    }

    /// Puts what stands beside a line into it: the number on its side, the
    /// words in the margin on the side the design says, across from the
    /// numbers unless it says otherwise. In LaTeX they are placed in the
    /// margin, each at the design's length from the text, the annotations
    /// outside the numbers where both stand on one side, by the length the
    /// design gives them there; in Word, Writer and the kinds of
    /// file made from a line block they stand at the head of the line or at
    /// its end. What sets the line in stands after what hangs at its left,
    /// before its words: in LaTeX after the command that begins the line too.
    pub(super) fn beside(&self, inner: &mut Vec<Value>, beside: &Beside) {
        // After what begins the line, before its words: found before anything is put at its end.
        let begun = if self.extras.flavour == Flavour::Latex {
            inner.iter().take_while(|v| v["t"] == "RawInline").count()
        } else {
            0
        };
        if beside.is_empty() {
            inner.splice(begun..begun, beside.inset.iter().cloned());
            return;
        }
        // What stands at each side, from the text outwards: its words, and whether they are the margin's.
        let notes = self.extras.form.verse.annotations_beside(beside.side);
        let mut left: Vec<(&str, bool)> = Vec::new();
        let mut right: Vec<(&str, bool)> = Vec::new();
        if let Some(number) = beside.number {
            if beside.side == Side::Left { &mut left } else { &mut right }.push((number.label.as_str(), false));
        }
        if let Some(margin) = beside.margin {
            if notes == Side::Left { &mut left } else { &mut right }.push((margin, true));
        }
        // How far each stands from the text, as the design says it: the same on every
        // line, so that an annotation stands where it does whether or not the line shows its number.
        let numbers_gap = self.extras.form.verse.numbers_gap;
        let annotations_gap = self.extras.form.verse.annotations_gap(beside.side);
        let gap = |margin: bool| if margin { annotations_gap } else { numbers_gap };
        match self.extras.flavour {
            Flavour::Latex => {
                // How they look and how far they stand from the text is said by the commands, but where
                // an annotation stands elsewhere than it usually does.
                let usual = self.extras.form.verse.annotations_gap(self.extras.form.verse.side);
                let lap = |text: &str, margin: bool, side: &str| {
                    let what = if margin { "linemargin" } else { "linenumber" };
                    let own = if margin && (annotations_gap - usual).abs() > 0.01 {
                        format!("[{}]", super::latex::bp(gap(margin)))
                    } else {
                        String::new()
                    };
                    let mut out = vec![raw_inline("latex", format!("\\{what}{side}{own}{{"))];
                    out.extend(words(text));
                    out.push(raw_inline("latex", "}"));
                    out
                };
                for (text, margin) in &right {
                    inner.extend(lap(text, *margin, "right"));
                }
                let mut laps: Vec<Value> = left.iter().flat_map(|(text, margin)| lap(text, *margin, "left")).collect();
                laps.extend(beside.inset.iter().cloned());
                inner.splice(begun..begun, laps);
            }
            _ => {
                let span = |text: &str, margin: bool, gap_before: bool| {
                    let (class, style) =
                        if margin { ("verse-margin", "Verse Margin") } else { ("verse-number", "Verse Number") };
                    // The gap between it and the words of the line stands within the span.
                    let gap = if self.extras.classes { "\u{a0}" } else { "\u{a0}\u{a0}" };
                    let inner = match (margin, gap_before) {
                        (true, true) => vec![json!({"t": "Str", "c": gap}), json!({"t": "Emph", "c": words(text)})],
                        (true, false) => vec![json!({"t": "Emph", "c": words(text)}), json!({"t": "Str", "c": gap})],
                        (false, true) => vec![json!({"t": "Str", "c": format!("{gap}{text}")})],
                        (false, false) => vec![json!({"t": "Str", "c": format!("{text}{gap}")})],
                    };
                    // On the web and in a book the style sheet hangs it at its side (`export/web.rs`).
                    let classes: &[&str] = match (self.extras.classes, gap_before) {
                        (false, _) => &[class],
                        (true, false) => &[class, "gk-left"],
                        (true, true) => &[class, "gk-right"],
                    };
                    vec![json!({"t": "Span", "c": [["", classes, [["custom-style", style]]], inner]})]
                };
                // At the end, from the text outwards; at the head, the outermost first.
                for (text, margin) in &right {
                    inner.extend(span(text, *margin, true));
                }
                let head: Vec<Value> = left
                    .iter()
                    .rev()
                    .flat_map(|(text, margin)| span(text, *margin, false))
                    .chain(beside.inset.iter().cloned())
                    .collect();
                inner.splice(0..0, head);
            }
        }
    }

    /// A list: the items as a bullet or a numbered list, those indented
    /// further a list within the item before them. A run of items of the
    /// other kind at the same depth is a list of its own.
    fn list(&self, paras: &[Para], side: Side, out: &mut Vec<Value>) {
        let mut at = 0;
        while at < paras.len() {
            let (list, next) = self.list_from(paras, at, paras[at].indent, 0, side);
            out.push(list);
            at = next.max(at + 1);
        }
    }

    /// The list that begins at `at`, of the items at `level` of the kind of
    /// the first, each with the items indented further as a list within it;
    /// it ends before an item that stands shallower, or one of the other
    /// kind at this depth. Returns the list and where to go on from. A
    /// numbered list begins at the number given its first item, where its
    /// lines are not numbered; it lies within so many numbered lists as `within`
    /// says, by which its items are numbered, `1.` or `a.`, as on the pages: in a
    /// list with dots it is the first.
    fn list_from(&self, paras: &[Para], at: usize, level: u32, within: usize, side: Side) -> (Value, usize) {
        let numbered = |p: &Para| self.base_of(p.name) == "numbered";
        let kind = numbered(&paras[at]);
        let start = if paras[at].shown.is_empty() {
            list_start(lines_of(paras[at].content).first().and_then(|l| l.mark).and_then(|m| m.number))
        } else {
            1
        };
        let mut items = Vec::new();
        let mut i = at;
        while i < paras.len() {
            let p = &paras[i];
            if p.indent < level || (i > at && p.indent == level && numbered(p) != kind) {
                break;
            }
            let mut words = self.lined(p.content, Numbers { shown: p.shown, side });
            // A point to tick begins with its box, as Pandoc writes a list to tick, which every
            // kind of document then shows as a box.
            if self.base_of(p.name) == "todo" {
                let sign = if p.done { "\u{2612}" } else { "\u{2610}" };
                words.splice(0..0, [json!({"t": "Str", "c": sign}), json!({"t": "Space"})]);
            }
            let mut inner = vec![json!({"t": "Plain", "c": words})];
            i += 1;
            while i < paras.len() && paras[i].indent > level {
                let (sub, next) = self.list_from(paras, i, paras[i].indent, within + usize::from(kind), side);
                inner.push(sub);
                i = next;
            }
            items.push(Value::Array(inner));
        }
        let list = if kind && self.extras.flavour == Flavour::Latex {
            // The preamble says how the items are numbered so deep.
            json!({"t": "OrderedList", "c": [[start, {"t": "DefaultStyle"}, {"t": "DefaultDelim"}], items]})
        } else if kind {
            // Word numbers by how deep the list lies in all others, and is told how deep it is among the numbered
            // by the numbers it is given here (`word::lists::numbering`).
            let number = match (self.extras.flavour, within) {
                (Flavour::Docx, 1) => "LowerAlpha",
                (Flavour::Docx, 2..) => "LowerRoman",
                _ => "Decimal",
            };
            json!({"t": "OrderedList", "c": [[start, {"t": number}, {"t": "Period"}], items]})
        } else {
            json!({"t": "BulletList", "c": items})
        };
        (list, i)
    }

    /// A glossary: a description list, each headword a term and the glosses
    /// after it its definitions, each a paragraph.
    fn glossary(&self, paras: &[Para], side: Side, out: &mut Vec<Value>) {
        let mut items: Vec<(Vec<Value>, Vec<Value>)> = Vec::new();
        for p in paras {
            let inner = self.lined(p.content, Numbers { shown: p.shown, side });
            if self.base_of(p.name) == "headword" {
                items.push((inner, Vec::new()));
                continue;
            }
            if items.is_empty() {
                items.push((Vec::new(), Vec::new()));
            }
            if !inner.is_empty()
                && let Some((_, definitions)) = items.last_mut()
            {
                definitions.push(json!([{"t": "Para", "c": inner}]));
            }
        }
        let items: Vec<Value> = items.into_iter().map(|(term, definitions)| json!([term, definitions])).collect();
        if !items.is_empty() {
            out.push(json!({"t": "DefinitionList", "c": items}));
        }
    }

    /// A paragraph of a kind, set as the kind's look says: in LaTeX by what is
    /// written around it, in Word and Writer by a paragraph style named after
    /// the kind, and elsewhere as plainly as the look can be shown. A paragraph of text or
    /// of a quotation is a plain paragraph, which what calls this puts where
    /// it belongs; one of code a code block; a break the sign of its look.
    /// What stands beside its lines, where they are numbered, goes in. A
    /// paragraph set in with Tab is set in by so many steps: in
    /// LaTeX by its left skip, on a page of the web within a division, and in
    /// Word and Writer by spaces at the head of each line; Markdown has
    /// nothing to set it in by.
    pub(super) fn kind_paragraph(
        &self,
        name: &str,
        content: &[Inline],
        numbers: Numbers,
        steps: u32,
        out: &mut Vec<Value>,
    ) {
        let mut own = Vec::new();
        self.kind_paragraph_in(name, content, numbers, steps, &mut own);
        if steps == 0 || own.is_empty() {
            out.extend(own);
            return;
        }
        let x = &self.extras;
        match x.flavour {
            Flavour::Plain if x.classes => out.push(json!({"t": "Div", "c": [
                ["", [], [["style", format!("padding-left: {}", self.steps(i64::from(steps)))]]],
                own,
            ]})),
            _ => out.extend(own),
        }
    }

    /// A paragraph of a kind, as `kind_paragraph` has it, set in by `steps`
    /// in LaTeX and in Word and Writer: the others are set in around it.
    fn kind_paragraph_in(&self, name: &str, content: &[Inline], numbers: Numbers, steps: u32, out: &mut Vec<Value>) {
        let x = &self.extras;
        // A note to oneself goes into no document.
        if name == "draft" {
            return;
        }
        // The lines of a speaker or a direction are no line before for a line that begins where one ended.
        let record = !self.on_words(name);
        let lined = |content: &[Inline]| self.lined_in(content, numbers, steps, record);
        // In LaTeX a paragraph set in stands in a group of its own, its left skip moved by the steps.
        let latex_steps = (x.flavour == Flavour::Latex && steps > 0).then(|| self.steps(i64::from(steps)));
        let grouped = |block: Value, out: &mut Vec<Value>| match &latex_steps {
            Some(by) => {
                out.push(raw("latex", format!("{{\\par\\advance\\leftskip by {by}\\relax")));
                out.push(block);
                out.push(raw("latex", "\\par}"));
            }
            None => out.push(block),
        };
        let Some(info) = x.kind(name) else {
            let inner = lined(content);
            if !inner.is_empty() {
                grouped(json!({"t": "Para", "c": inner}), out);
            }
            return;
        };
        let set = &info.set;
        if matches!(name, "text" | "quote" | "item" | "numbered" | "todo") {
            let inner = lined(content);
            if !inner.is_empty() {
                grouped(json!({"t": "Para", "c": inner}), out);
            }
            return;
        }
        if info.base == "draft" {
            return;
        }
        if info.base == "code" {
            let text = code_text(content);
            if !text.trim().is_empty() {
                grouped(json!({"t": "CodeBlock", "c": [attr(), text.trim_end()]}), out);
            }
            return;
        }
        let mut inner = if info.base == "break" {
            // A break holds no text of its own: the design says what stands in it.
            let sign = set.sign.trim();
            words(if sign.is_empty() { "\u{a0}" } else { sign })
        } else {
            lined(content)
        };
        if inner.is_empty() {
            return;
        }
        if info.base == "parenthetical" {
            inner.insert(0, json!({"t": "Str", "c": "("}));
            inner.push(json!({"t": "Str", "c": ")"}));
        }
        let class = format!("gk-kind-{}", label(name));
        match x.flavour {
            Flavour::Latex => {
                if set.caps == Caps::Upper {
                    upper(&mut inner);
                }
                let (mut open, close) = super::latex::around(&info.style);
                if let Some(by) = &latex_steps {
                    let _ = write!(open, "\\advance\\leftskip by {by}\\relax");
                }
                inner.insert(0, raw_inline("latex", open + "\n"));
                inner.push(raw_inline("latex", format!("\n{close}")));
                out.push(json!({"t": "Plain", "c": inner}));
            }
            Flavour::Docx | Flavour::Odt => {
                if info.style.is_empty() {
                    out.push(json!({"t": "Para", "c": inner}));
                } else {
                    out.push(json!({"t": "Div", "c": [["", [class], [["custom-style", info.style]]],
                        [{"t": "Para", "c": inner}]]}));
                }
            }
            Flavour::Plain => {
                if set.caps == Caps::Upper {
                    upper(&mut inner);
                }
                let inner = looked(inner, set);
                out.push(json!({"t": "Div", "c": [["", [class], []], [{"t": "Para", "c": inner}]]}));
            }
        }
    }

    pub(super) fn parallel(&self, left: &[Block], right: &[Block], out: &mut Vec<Value>) {
        // A break has no place within one side of two.
        let unbroken = |side: &[Block]| -> Vec<Block> {
            side.iter().filter(|b| !matches!(b, Block::Break { .. })).cloned().collect()
        };
        // Each side begins where it begins: no line stands before its first.
        self.extras.line_before.borrow_mut().take();
        let mut l = Vec::new();
        self.blocks(&unbroken(left), &mut l);
        self.extras.line_before.borrow_mut().take();
        let mut r = Vec::new();
        self.blocks(&unbroken(right), &mut r);
        match self.extras.flavour {
            Flavour::Latex => {
                out.push(raw("latex", "\\noindent\\begin{minipage}[t]{0.48\\textwidth}"));
                out.extend(l);
                out.push(raw("latex", "\\end{minipage}\\hfill\\begin{minipage}[t]{0.48\\textwidth}"));
                out.extend(r);
                out.push(raw("latex", "\\end{minipage}\\par\\medskip"));
            }
            Flavour::Docx | Flavour::Odt | Flavour::Plain => {
                let cell = |blocks: Vec<Value>| {
                    let inner = if blocks.is_empty() { vec![json!({"t": "Plain", "c": []})] } else { blocks };
                    json!([attr(), {"t": "AlignLeft"}, 1, 1, inner])
                };
                out.push(json!({"t": "Table", "c": [
                    ["", ["gk-parallel"], []],
                    [null, []],
                    [[{"t": "AlignLeft"}, {"t": "ColWidth", "c": 0.5}], [{"t": "AlignLeft"}, {"t": "ColWidth", "c": 0.5}]],
                    [attr(), []],
                    [[attr(), 0, [], [[attr(), [cell(l), cell(r)]]]]],
                    [attr(), []],
                ]}));
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashMap;

    use super::super::pandoc::Extras;
    use super::*;
    use crate::document::fixtures::{kind, lines, mark, text};

    fn converter(keys: &HashMap<String, String>, flavour: Flavour) -> Converter<'_> {
        let extras = Extras::new(flavour, Default::default(), String::new(), Default::default());
        Converter { keys, language: Some("en-GB"), begins: Default::default(), extras }
    }

    fn verse_of<'a>(c: &'a mut Converter) -> &'a mut crate::export::form::Verse {
        &mut std::sync::Arc::make_mut(&mut c.extras.form).verse
    }

    fn written(c: &Converter, blocks: &[Block]) -> Vec<Value> {
        let mut out = Vec::new();
        c.blocks(blocks, &mut out);
        out
    }

    /// The raw lines of LaTeX among what is written.
    fn raws(out: &[Value]) -> Vec<&str> {
        out.iter().filter_map(|v| v["c"][1].as_str()).collect()
    }

    /// Paragraphs numbered together, every so many, on the side given.
    fn numbered(every: u32, side: Option<Side>, blocks: Vec<Block>) -> Vec<Block> {
        blocks.into_iter().map(|b| b.numbered(Numbering::Counted, Some(every), side)).collect()
    }

    /// A speaker, and a stanza of three lines, counted from 1: the
    /// second indented, the third with words in the margin.
    fn nurse(side: Option<Side>) -> Vec<Block> {
        numbered(
            2,
            side,
            vec![
                kind("speaker", vec![text("Nurse")]),
                lines(
                    "line",
                    vec![
                        (None, "If only"),
                        (Some(mark().indent(1).done()), "the Argo"),
                        (Some(mark().margin("ia.").done()), "had never flown"),
                    ],
                ),
            ],
        )
        .into_iter()
        .map(|b| b.counting_from("1"))
        .collect()
    }

    #[test]
    fn a_verse_is_a_line_block_with_its_numbers_at_the_head_or_the_end() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Docx);
        let out = written(&c, &nurse(None));
        assert_eq!(out.len(), 1);
        // In the style of a line, as a line block.
        assert_eq!(out[0]["c"][0][2], json!([["custom-style", "Line"]]));
        let lines = out[0]["c"][1][0]["c"].as_array().unwrap();
        assert_eq!(lines.len(), 4);
        // The speaker in the character style the line block needs.
        assert_eq!(lines[0][0]["c"][0][2], json!([["custom-style", "Speaker Char"]]));
        // The count begins from 1, which is not shown, every second being shown.
        assert_eq!(lines[1][0]["c"], "If");
        // The second line counted shows its number; it is indented by spaces that do not break.
        assert_eq!(lines[2][0]["c"][0][2], json!([["custom-style", "Verse Number"]]));
        assert_eq!(lines[2][0]["c"][1][0]["c"], "2\u{a0}\u{a0}");
        assert_eq!(lines[2][1]["c"], "\u{a0}\u{a0}\u{a0}\u{a0}");
        // The third is not shown; its margin words stand at the end.
        let last = lines[3].as_array().unwrap();
        assert_eq!(last[0]["c"], "had");
        assert_eq!(last[last.len() - 1]["c"][0][2], json!([["custom-style", "Verse Margin"]]));
        // On the right side the number stands at the end and the margin words at the head.
        let out = written(&c, &nurse(Some(Side::Right)));
        let lines = out[0]["c"][1][0]["c"].as_array().unwrap();
        let second = lines[2].as_array().unwrap();
        assert_eq!(second[0]["c"], "\u{a0}\u{a0}\u{a0}\u{a0}");
        assert_eq!(second[second.len() - 1]["c"][0][2], json!([["custom-style", "Verse Number"]]));
        let last = lines[3].as_array().unwrap();
        assert_eq!(last[0]["c"][0][2], json!([["custom-style", "Verse Margin"]]));
    }

    #[test]
    fn a_verse_in_latex() {
        let keys = HashMap::new();
        let verse = nurse(None);
        let c = converter(&keys, Flavour::Latex);
        let out = written(&c, &verse);
        // The speaker and the lines each in the environment of their kind, in which each line is a paragraph.
        // The number hangs in the margin first, and the line is set in by its step after it, so that the
        // numbers of lines set in stand in the column of the others.
        assert_eq!(
            flat(&Value::Array(out)),
            "\\begin{Speaker}\nNurse\\par\n\\end{Speaker}\n\\begin{Line}\nIf only\\par\n\
             \\linenumberleft{2}\\hspace*{14bp}the Argo\\par\nhad never flown\\linemarginright{ia.}\\par\n\\end{Line}\n"
        );
    }

    /// A speaker's first half of a line, a second speaker, and the second half.
    fn shared() -> Vec<Block> {
        vec![
            lines("line", vec![(None, "Is it you,")]),
            kind("speaker", vec![text("Ismene")]),
            lines("line", vec![(Some(mark().continues().done()), "my sister?")]),
        ]
    }

    /// What is written, as plain text: raw lines and words as they stand, a span of a class as `[class:words]`.
    fn flat(v: &Value) -> String {
        match v {
            Value::Array(items) => items.iter().map(flat).collect(),
            Value::Object(o) => match o.get("t").and_then(Value::as_str) {
                Some("RawInline") => o["c"][1].as_str().unwrap_or("").to_owned(),
                Some("RawBlock") => format!("{}\n", o["c"][1].as_str().unwrap_or("")),
                Some("Str") => o["c"].as_str().unwrap_or("").to_owned(),
                Some("Space") => " ".to_owned(),
                Some("Span") => {
                    let classes: Vec<&str> = o["c"][0][1]
                        .as_array()
                        .map(|c| c.iter().filter_map(Value::as_str).collect())
                        .unwrap_or_default();
                    let inner = flat(&o["c"][1]);
                    if classes.is_empty() { inner } else { format!("[{}:{inner}]", classes.join(" ")) }
                }
                Some("Plain" | "Para") => format!("{}\n", flat(&o["c"])),
                Some("LineBlock") => o["c"]
                    .as_array()
                    .map(|ls| ls.iter().map(|l| format!("{}\n", flat(l))).collect())
                    .unwrap_or_default(),
                Some("Div") => flat(&o["c"][1]),
                Some(_) => o.get("c").map(flat).unwrap_or_default(),
                None => String::new(),
            },
            _ => String::new(),
        }
    }

    #[test]
    fn a_line_that_begins_where_the_line_before_ended_is_set_in_by_its_room_in_every_kind_of_document() {
        let keys = HashMap::new();
        let said = |flavour: Flavour, classes: bool, blocks: &[Block]| {
            let mut c = converter(&keys, flavour);
            c.extras.classes = classes;
            flat(&Value::Array(written(&c, blocks)))
        };
        // LaTeX: the line before measured into a length, the speaker passed over, and set in by it and an em.
        let latex = said(Flavour::Latex, false, &shared());
        assert!(
            latex.contains(r"\settowidth{\gkafter}{Is it you,}\hspace*{\dimexpr\gkafter+1em\relax}my sister?"),
            "{latex}"
        );
        // Word: two spaces that do not break for each of the ten characters, and two more.
        let c = converter(&keys, Flavour::Docx);
        let out = written(&c, &shared());
        let block = out[0]["c"][1][0]["c"].as_array().unwrap();
        assert_eq!(block[2][0]["c"], "\u{a0}".repeat(22));
        // A page of the web: the words of the line before, set and not seen.
        let html = said(Flavour::Plain, true, &shared());
        assert!(html.contains("[gk-after:Is it you,]my sister?"), "{html}");
        // Prose: the line before is the last of the paragraph before.
        let prose = vec![
            Block::paragraph(vec![text("Speak, then.")]),
            Block::paragraph(vec![mark().continues().done(), text("I will.")]),
        ];
        let html = said(Flavour::Plain, true, &prose);
        assert!(html.contains("[gk-after:Speak, then.]I will."), "{html}");
        // A third part of the line: the second measured with what set it in.
        let three = vec![lines(
            "line",
            vec![
                (None, "One"),
                (Some(mark().continues().done()), "two"),
                (Some(mark().indent(1).continues().done()), "three"),
            ],
        )];
        let html = said(Flavour::Plain, true, &three);
        assert!(html.contains("[gk-after:[gk-after:One]two]three"), "{html}");
        // The first line of a section has none before it.
        let alone = vec![lines("line", vec![(Some(mark().continues().done()), "Alone")])];
        assert!(!said(Flavour::Plain, true, &alone).contains("after:"));
    }

    #[test]
    fn a_paragraph_set_in_with_tab_is_set_in_on_the_page_by_the_step() {
        let keys = HashMap::new();
        let blocks = vec![
            Block::paragraph(vec![text("Set in.")]).indented(2),
            kind("epigraph", vec![text("Aside.")]).indented(1),
        ];
        let said = |flavour: Flavour, classes: bool| {
            let mut c = converter(&keys, flavour);
            c.extras.classes = classes;
            written(&c, &blocks)
        };
        let latex = flat(&Value::Array(said(Flavour::Latex, false)));
        assert!(latex.contains("{\\par\\advance\\leftskip by 28bp\\relax\nSet in.\n\\par}"), "{latex}");
        assert!(
            latex.contains("\\begin{Epigraph}\\advance\\leftskip by 14bp\\relax\nAside.\n\\end{Epigraph}"),
            "the kind's own left skip moved: {latex}"
        );
        let html = said(Flavour::Plain, true);
        assert_eq!(html[0]["c"][0][2], json!([["style", "padding-left: 2.667em"]]));
        // Word: four spaces that do not break for each step, at the head of the line.
        let out = said(Flavour::Docx, false);
        assert_eq!(out[0]["c"][0]["c"], "\u{a0}".repeat(8));
    }

    #[test]
    fn two_stanzas_have_room_between_them_and_are_counted_on() {
        let keys = HashMap::new();
        let verse = numbered(
            2,
            None,
            vec![
                lines("line", vec![(Some(mark().number("1").done()), "One a"), (None, "One b")]),
                lines("line", vec![(None, "Two a"), (None, "Two b")]),
            ],
        );
        let c = converter(&keys, Flavour::Latex);
        let out = written(&c, &verse);
        assert_eq!(raws(&out).iter().filter(|l| **l == "\\stanzaroom").count(), 1);
        // Elsewhere an empty line in the line block.
        let c = converter(&keys, Flavour::Plain);
        let out = written(&c, &verse);
        assert_eq!(out.len(), 1);
        let block = out[0]["c"].as_array().unwrap();
        assert_eq!(block.len(), 5);
        assert_eq!(block[2], json!([]));
        // Counted every two, across the stanzas: beside the number that was given, the second line of each shows its.
        let said: Vec<String> = block.iter().map(flat).collect();
        let number = |n: u32| format!("[verse-number:{n}\u{a0}\u{a0}]");
        assert_eq!(
            said,
            [number(1) + "One a", number(2) + "One b", String::new(), "Two a".into(), number(4) + "Two b"]
        );
        // Two lines parted by an empty one within a stanza are parted as two stanzas are.
        let one = vec![lines("line", vec![(None, "a"), (None, ""), (None, "b")])];
        let out = written(&c, &one);
        assert_eq!(out[0]["c"].as_array().unwrap().len(), 3);
    }

    #[test]
    fn a_line_marked_hidden_is_counted_and_shows_nothing() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Plain);
        let verse = numbered(
            2,
            None,
            vec![lines(
                "line",
                vec![
                    (Some(mark().number("1").done()), "one"),
                    (Some(mark().hidden().done()), "two"),
                    (None, "three"),
                    (None, "four"),
                ],
            )],
        );
        // Every two: the second holds its 2 back, and the fourth shows 4.
        let said = flat(&Value::Array(written(&c, &verse)));
        assert_eq!(said, "[verse-number:1\u{a0}\u{a0}]one\ntwo\nthree\n[verse-number:4\u{a0}\u{a0}]four\n");
    }

    #[test]
    fn the_count_runs_on_through_a_speaker_and_a_direction() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Docx);
        let verse = numbered(
            1,
            None,
            vec![
                lines("line", vec![(Some(mark().number("1").done()), "a"), (None, "b")]),
                kind("speaker", vec![text("Chorus")]),
                kind("direction", vec![text("They dance.")]),
                lines("line", vec![(None, "c"), (None, "d")]),
            ],
        );
        let out = written(&c, &verse);
        assert_eq!(out.len(), 1, "one block of lines: {out:?}");
        // A speaker parts the stanzas: no room is added between them.
        let number = |n: u32| format!("[verse-number:{n}\u{a0}\u{a0}]");
        let lines = [
            number(1) + "a",
            number(2) + "b",
            "[gk-kind-speaker:Chorus]".into(),
            "[gk-kind-direction:They dance.]".into(),
            number(3) + "c",
            number(4) + "d",
        ];
        assert_eq!(flat(&out[0]), lines.map(|l| l + "\n").concat());
    }

    #[test]
    fn prose_numbered_is_a_line_a_paragraph_and_a_line_at_each_break() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Docx);
        let prose = numbered(
            1,
            None,
            vec![
                Block::paragraph(vec![mark().number("1").done(), text("First."), Inline::Break, text("And on.")]),
                Block::paragraph(vec![text("Second.")]),
            ],
        );
        let out = written(&c, &prose);
        assert_eq!(out.len(), 2);
        let first = out[0]["c"].as_array().unwrap();
        assert_eq!(first[0]["c"][1][0]["c"], "1\u{a0}\u{a0}");
        assert_eq!(first[1]["c"], "First.");
        assert_eq!(first[2]["t"], "LineBreak");
        assert_eq!(first[3]["c"][1][0]["c"], "2\u{a0}\u{a0}", "a number at each line where it breaks");
        assert_eq!(out[1]["c"][0]["c"][1][0]["c"], "3\u{a0}\u{a0}");
        // In LaTeX beside each line, in the margin.
        let c = converter(&keys, Flavour::Latex);
        let said = flat(&Value::Array(written(&c, &prose)));
        for n in ["1", "2", "3"] {
            assert!(said.contains(&format!("\\linenumberleft{{{n}}}")), "{said}");
        }
    }

    #[test]
    fn an_annotation_stands_as_far_out_on_a_line_that_shows_no_number_as_on_one_that_does() {
        let keys = HashMap::new();
        // Every second line shown: the first shows no number, the second its 2.
        let prose = numbered(
            2,
            None,
            vec![
                Block::paragraph(vec![mark().margin("ia.").done(), text("Sing.")]),
                Block::paragraph(vec![mark().margin("ib.").done(), text("Goddess.")]),
            ],
        );
        let mut c = converter(&keys, Flavour::Latex);
        verse_of(&mut c).annotations = Some(Side::Left);
        let said = serde_json::to_string(&written(&c, &prose)).unwrap();
        // How far that is, is said by the command itself where it is as usual, and here it is.
        assert_eq!(said.matches(r#"\\linemarginleft{"#).count(), 2, "{said}");
    }

    #[test]
    fn annotations_stand_where_the_layout_says_and_outside_the_numbers_on_their_side() {
        let keys = HashMap::new();
        let marked = || mark().number("1").margin("ia.").done();
        let prose = numbered(1, None, vec![Block::paragraph(vec![marked(), text("Sing.")])]);
        let verse = numbered(1, None, vec![lines("line", vec![(Some(marked()), "Sing")])]);
        let latex = |c: &Converter| flat(&Value::Array(written(c, &prose)));
        // Across from the numbers, as the plain design has it, as far from the text as they.
        let said = latex(&converter(&keys, Flavour::Latex));
        assert!(said.contains("\\linenumberleft{1}Sing.\\linemarginright{ia.}"), "{said}");
        // On the numbers' side, outside them.
        let mut c = converter(&keys, Flavour::Latex);
        verse_of(&mut c).annotations = Some(Side::Left);
        let said = latex(&c);
        assert!(said.contains("\\linenumberleft{1}\\linemarginleft{ia.}Sing."), "{said}");
        // Where the numbers of one text stand at another side than is usual, what is beside them has its length said.
        let other = numbered(1, Some(Side::Right), vec![Block::paragraph(vec![marked(), text("Sing.")])]);
        let said = flat(&Value::Array(written(&c, &other)));
        assert!(said.contains("\\linemarginleft[12bp]{ia.}Sing.\\linenumberright{1}"), "{said}");
        // Word: at the head of the line, the annotation first, then the number.
        let mut c = converter(&keys, Flavour::Docx);
        verse_of(&mut c).annotations = Some(Side::Left);
        let out = written(&c, &verse);
        let line = out[0]["c"][1][0]["c"][0].as_array().unwrap();
        assert_eq!(line[0]["c"][0][2], json!([["custom-style", "Verse Margin"]]));
        assert_eq!(line[1]["c"][0][2], json!([["custom-style", "Verse Number"]]));
        assert_eq!(line[2]["c"], "Sing");
        // Numbers and annotations at the right: at the end, the number first.
        let verse_right = numbered(1, Some(Side::Right), vec![lines("line", vec![(Some(marked()), "Sing")])]);
        verse_of(&mut c).annotations = Some(Side::Right);
        let out = written(&c, &verse_right);
        let line = out[0]["c"][1][0]["c"][0].as_array().unwrap();
        assert_eq!(line[0]["c"], "Sing");
        assert_eq!(line[1]["c"][0][2], json!([["custom-style", "Verse Number"]]));
        assert_eq!(line[2]["c"][0][2], json!([["custom-style", "Verse Margin"]]));
    }

    #[test]
    fn a_quotation_is_a_block_quote_with_its_attribution_after_it() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Docx);
        let quotation = vec![
            kind("quote", vec![text("Sing, goddess.")]),
            kind("quote", vec![text("The wrath.")]),
            kind("attribution", vec![text("Homer")]),
            kind("epigraph", vec![text("At the head.")]),
        ];
        let out = written(&c, &quotation);
        assert_eq!(out.len(), 3);
        assert_eq!(out[0]["t"], "BlockQuote");
        assert_eq!(out[0]["c"].as_array().unwrap().len(), 2);
        assert_eq!(out[1]["c"][0][2], json!([["custom-style", "Attribution"]]));
        assert_eq!(out[2]["c"][0][2], json!([["custom-style", "Epigraph"]]));
        // Numbered, the quoted paragraphs carry their numbers.
        let quoted = numbered(
            1,
            None,
            vec![
                kind("quote", vec![text("First.")]),
                lines("quote", vec![(Some(mark().number("327a").done()), "Second.")]),
                kind("quote", vec![text("Third.")]),
            ],
        );
        let out = written(&c, &quoted);
        assert_eq!(out.len(), 1);
        let paras = out[0]["c"].as_array().unwrap();
        assert_eq!(paras[0]["c"][0]["c"], "First.", "nothing before the first number given");
        assert_eq!(paras[1]["c"][0]["c"][1][0]["c"], "327a\u{a0}\u{a0}");
        assert_eq!(paras[2]["c"][0]["c"][1][0]["c"], "328\u{a0}\u{a0}", "the count goes on from the digits");
    }

    #[test]
    fn a_new_run_begins_where_a_paragraph_says_so() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Plain);
        let blocks = vec![
            kind("quote", vec![text("One.")]),
            kind("quote", vec![text("Two.")]).begins_run(),
            kind("line", vec![text("a")]),
            kind("speaker", vec![text("Nurse")]),
            kind("line", vec![text("b")]).begins_run(),
        ];
        let out = written(&c, &blocks);
        let tags: Vec<&str> = out.iter().map(|v| v["t"].as_str().unwrap()).collect();
        assert_eq!(tags, ["BlockQuote", "BlockQuote", "LineBlock", "LineBlock"]);
        // The speaker before a stanza that begins a run goes with it.
        assert_eq!(out[2]["c"].as_array().unwrap().len(), 1);
        assert_eq!(out[3]["c"].as_array().unwrap().len(), 2);
        // A run in a numbered stretch is counted on from the run before.
        let blocks = numbered(
            1,
            None,
            vec![
                lines("line", vec![(Some(mark().number("7").done()), "a")]),
                kind("line", vec![text("b")]).begins_run(),
            ],
        );
        let out = written(&c, &blocks);
        assert_eq!(out.len(), 2);
        assert_eq!(out[1]["c"][0][0]["c"][1][0]["c"], "8\u{a0}\u{a0}");
    }

    #[test]
    fn a_list_is_nested_by_indent() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Plain);
        let item = |name: &str, indent: u32, words: &str| kind(name, vec![text(words)]).indented(indent);
        let list = vec![
            item("item", 0, "one"),
            item("item", 0, "two"),
            lines("numbered", vec![(Some(mark().number("3").done()), "nested")]).indented(1),
            item("numbered", 1, "more"),
            item("item", 2, "deeper"),
            item("item", 0, "three"),
            item("numbered", 0, "apart"),
        ];
        let out = written(&c, &list);
        assert_eq!(out.len(), 2);
        assert_eq!(out[0]["t"], "BulletList");
        let items = out[0]["c"].as_array().unwrap();
        assert_eq!(items.len(), 3);
        assert_eq!(items[1][1]["t"], "OrderedList");
        assert_eq!(items[1][1]["c"][0][0], 3);
        let nested = items[1][1]["c"][1].as_array().unwrap();
        assert_eq!(nested.len(), 2);
        assert_eq!(nested[1][1]["t"], "BulletList");
        assert_eq!(out[1]["t"], "OrderedList");
        assert_eq!(out[1]["c"][0][0], 1);
    }

    #[test]
    fn a_list_to_tick_is_a_bullet_list_whose_points_begin_with_a_box() {
        let keys = HashMap::new();
        for flavour in [Flavour::Plain, Flavour::Latex, Flavour::Docx] {
            let c = converter(&keys, flavour);
            let list = vec![
                kind("todo", vec![text("Buy bread")]),
                kind("todo", vec![text("Read the proofs")]).ticked(true),
                kind("todo", vec![text("Within")]).indented(1),
                kind("item", vec![text("A point")]),
            ];
            let out = written(&c, &list);
            assert_eq!(out.len(), 1, "one list, the points and the point to tick together");
            assert_eq!(out[0]["t"], "BulletList");
            let items = out[0]["c"].as_array().unwrap();
            assert_eq!(items.len(), 3);
            let words = |item: &Value| item[0]["c"].as_array().unwrap().clone();
            let first = words(&items[0]);
            assert_eq!(first[0], json!({"t": "Str", "c": "\u{2610}"}));
            assert_eq!(first[1], json!({"t": "Space"}));
            assert_eq!(words(&items[1])[0]["c"], "\u{2612}", "ticked");
            // The point within stands in a list of its own under the one before.
            assert_eq!(items[1][1]["t"], "BulletList");
            assert_eq!(words(&items[1][1]["c"][0])[0]["c"], "\u{2610}");
            // A plain point has no box.
            assert_ne!(words(&items[2])[0]["c"], "\u{2610}");
        }
        // Ticked is not written where it is not.
        let json = serde_json::to_value(kind("todo", vec![text("a")])).unwrap();
        assert!(json.get("done").is_none());
        let json = serde_json::to_value(kind("todo", vec![text("a")]).ticked(true)).unwrap();
        assert_eq!(json["done"], true);
    }

    #[test]
    fn a_glossary_is_a_description_list() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Docx);
        let glossary = vec![
            kind("headword", vec![text("Argo")]),
            kind("gloss", vec![text("A ship.")]),
            kind("gloss", vec![text("The first.")]),
            kind("headword", vec![text("Colchis")]),
            kind("gloss", vec![text("A land.")]),
        ];
        let out = written(&c, &glossary);
        assert_eq!(out.len(), 1);
        assert_eq!(out[0]["t"], "DefinitionList");
        let items = out[0]["c"].as_array().unwrap();
        assert_eq!(items.len(), 2);
        assert_eq!(items[0][0][0]["c"], "Argo");
        assert_eq!(items[0][1].as_array().unwrap().len(), 2, "each gloss a definition");
        assert_eq!(items[0][1][1][0]["t"], "Para");
        assert_eq!(items[1][1].as_array().unwrap().len(), 1);
    }

    #[test]
    fn code_and_a_kind_of_the_writers_own() {
        let keys = HashMap::new();
        let mut c = converter(&keys, Flavour::Docx);
        let own = vec![crate::document::kinds::OwnKind {
            id: "k1".into(),
            name: "Letter".into(),
            family: crate::document::kinds::Family::Paragraph,
            based_on: "text".into(),
        }];
        let mut doc = crate::document::Document { kinds: own, ..Default::default() };
        let design = glaukopis_pages::Design::plain();
        c.extras.form = std::sync::Arc::new(crate::export::form::Form::of(&mut doc, &design, &Default::default()));
        let blocks = vec![
            kind("code", vec![text("let x = 1;")]),
            kind("code", vec![]),
            kind("code", vec![text("let y;"), Inline::Break, text("let z;")]),
            kind("k1", vec![text("Dear friend,")]),
            kind("k1", vec![text("I write.")]),
            kind("draft", vec![text("Look this up.")]),
            kind("break", vec![]),
        ];
        let out = written(&c, &blocks);
        assert_eq!(out.len(), 4);
        assert_eq!(out[0]["t"], "CodeBlock");
        assert_eq!(out[0]["c"][1], "let x = 1;\n\nlet y;\nlet z;");
        assert_eq!(out[1]["c"][0][2], json!([["custom-style", "Letter"]]));
        assert_eq!(out[2]["c"][0][2], json!([["custom-style", "Letter"]]));
        assert_eq!(out[3]["c"][0][2], json!([["custom-style", "Section Break"]]));
        assert_eq!(out[3]["c"][1][0]["c"][0]["c"], "*");
    }

    #[test]
    fn breaks_of_the_page_and_the_column_in_every_kind_of_document() {
        let keys = HashMap::new();
        let breaks = [Block::Break { what: BreakKind::Page }, Block::Break { what: BreakKind::Column }];
        let said = |flavour: Flavour, classes: bool| -> Vec<(String, String)> {
            let mut c = converter(&keys, flavour);
            c.extras.classes = classes;
            written(&c, &breaks)
                .iter()
                .map(|v| (v["c"][0].as_str().unwrap().to_owned(), v["c"][1].as_str().unwrap().to_owned()))
                .collect()
        };
        let pair = |format: &str, page: &str, column: &str| {
            vec![(format.to_owned(), page.to_owned()), (format.to_owned(), column.to_owned())]
        };
        // Without columns a break of the column begins a new page, as in Word.
        assert_eq!(said(Flavour::Latex, false), pair("latex", "\\newpage", "\\newpage"));
        assert_eq!(
            said(Flavour::Docx, false),
            pair(
                "openxml",
                "<w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>",
                "<w:p><w:r><w:br w:type=\"column\"/></w:r></w:p>"
            )
        );
        assert_eq!(
            said(Flavour::Odt, false),
            pair(
                "opendocument",
                "<text:p text:style-name=\"Page_20_Break\"/>",
                "<text:p text:style-name=\"Column_20_Break\"/>"
            )
        );
        assert_eq!(
            said(Flavour::Plain, true),
            pair("html", "<div style=\"break-before: page\"></div>", "<div style=\"break-before: column\"></div>")
        );
        // Markdown has a break of the page as TeX writes it, and none of the column.
        assert_eq!(said(Flavour::Plain, false), vec![("latex".to_owned(), "\\newpage".to_owned())]);
        // Within texts side by side no break is written.
        let c = converter(&keys, Flavour::Latex);
        let out = written(&c, &[Block::Parallel { left: breaks.to_vec(), right: vec![] }]);
        assert!(!raws(&out).iter().any(|l| l.contains("newpage")), "{out:?}");
    }
}
