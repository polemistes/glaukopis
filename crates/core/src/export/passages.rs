//! Paragraphs, how LaTeX, the web and Markdown group them, and texts side by
//! side.
//!
//! **Word and Writer** group nothing: there each paragraph is one, in the style of its kind (`styled.rs`), but for the
//! points of a list. What stands here of the kinds by their names is for the other kinds of file alone, until they have
//! a plan of their own.
//!
//! A text is paragraphs, each of a kind, and a paragraph is lines. Nothing
//! groups them in the text itself: the document does, here. The paragraphs
//! that stand together are cut into runs by how their kind is grouped
//! (`crates/document/src/kinds.rs`), a paragraph that says it is new beginning a run of
//! its own:
//!
//! - **Lines**: the lines of verse as one block. A paragraph of verse is a
//!   stanza, and its lines are the lines of the block; between two stanzas
//!   stands an empty line. Speakers and directions among the lines stand in
//!   the block as lines of their kind. In LaTeX each line is a paragraph of
//!   its own. Elsewhere a line block, which every writer of Pandoc keeps as
//!   lines.
//! - **Quote**: a block quote of the quoted paragraphs.
//! - **List**: a bullet or numbered list, nested by indent.
//! - **Code**: a code block, the lines of its paragraphs its lines.
//! - **Glossary**: a description list, each headword a term and the glosses
//!   after it its definitions.
//! - Everything else, paragraph by paragraph, as its kind looks: in LaTeX by
//!   what is written around it, and elsewhere as plainly as the look can be shown.
//!
//! The words that the writer put in the margin beside a line stand at the right
//! of it. The numbers of a text stand among its words (`numbers.rs`).
//!
//! **Breaks** of the page and of the column, as each kind of document has
//! them. **Parallel**: an original and its translation side by side: two
//! minipages in LaTeX, and a table without lines elsewhere.

use std::borrow::Cow;
use std::fmt::Write as _;

use serde_json::{Value, json};

use super::form::Caps;
use super::pandoc::{Converter, Extras, Flavour, attr, label, looked, tokens, upper};
use crate::document::{Block, BreakKind, Inline, lines_of};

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
/// begins a run, and its content.
pub(super) struct Para<'a> {
    pub name: &'a str,
    pub indent: u32,
    new: bool,
    /// A point to tick that is ticked.
    done: bool,
    /// What a list has for it instead of what it says, where it is a caption.
    pub short: Option<&'a str>,
    pub content: &'a [Inline],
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

/// The number that a point of a list was given.
fn given_number(number: Option<&str>) -> Option<u32> {
    let digits: String = number?.chars().filter(char::is_ascii_digit).collect();
    digits.parse().ok().filter(|n| *n > 0)
}

/// A line of a block of lines, as the writers of each kind of document need it.
enum VerseItem<'a> {
    /// The room between two stanzas.
    Gap,
    Line {
        /// The kind that files know which the line's kind is, or rests on: line, speaker, direction.
        base: &'static str,
        name: &'a str,
        content: &'a [Inline],
        indent: u32,
        margin: Option<&'a str>,
        /// The line before, where the line begins where it ended.
        before: Option<Before>,
    },
}

impl Converter<'_> {
    /// The kind that files know (`written/kinds.rs`) which a kind is, or is
    /// based on; text for one that is not known.
    pub(super) fn base_of(&self, name: &str) -> &'static str {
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

    /// The content of a paragraph of a kind with what the look of the kind says stands about its words, where it has any.
    pub(super) fn with_signs<'a>(&self, kind: &str, content: &'a [Inline]) -> Cow<'a, [Inline]> {
        let Some(set) = self.extras.kind(kind).map(|kind| &kind.set) else { return Cow::Borrowed(content) };
        let is_word = |inline: &Inline| match inline {
            Inline::Text { text, .. } => !text.trim().is_empty(),
            Inline::Break | Inline::LineMark { .. } | Inline::Place { .. } => false,
            _ => true,
        };
        if set.sign_before.is_empty() && set.sign_after.is_empty() || !content.iter().any(is_word) {
            return Cow::Borrowed(content);
        }
        let sign = |sign: &String| Inline::Text { text: sign.clone(), marks: Default::default() };
        let mut out = content.to_vec();
        // After what is said of the first line.
        let first = usize::from(matches!(out.first(), Some(Inline::LineMark { .. })));
        if !set.sign_before.is_empty() {
            out.insert(first, sign(&set.sign_before));
        }
        if !set.sign_after.is_empty() {
            out.push(sign(&set.sign_after));
        }
        Cow::Owned(out)
    }

    /// Paragraphs that stand together, as the document groups them: cut
    /// into runs by their kinds. `after` says that they follow a figure or
    /// an equation, after which the first paragraph of text begins as the
    /// first under a heading does.
    pub(super) fn paragraphs(&self, list: &[Block], after: bool, out: &mut Vec<Value>) {
        // One of a kind that the document does not have is of the ordinary one.
        fn kind_of<'n>(extras: &'n Extras, name: &'n str) -> &'n str {
            if extras.kind(name).is_some() { name } else { &extras.form.ordinary_kind }
        }
        let contents: Vec<Cow<[Inline]>> = list
            .iter()
            .map(|block| match block {
                Block::Paragraph { name, content, .. } => self.with_signs(kind_of(&self.extras, name), content),
                _ => Cow::Borrowed(&[][..]),
            })
            .collect();
        let mut paras: Vec<Para> = Vec::new();
        for (block, content) in list.iter().zip(&contents) {
            let &Block::Paragraph { ref name, indent, new, done, ref short, .. } = block else { continue };
            let name = kind_of(&self.extras, name);
            // A note to oneself goes into no document.
            if !self.extras.kind(name).is_some_and(|kind| kind.unprinted) {
                paras.push(Para { name, indent, new, done, short: short.as_deref(), content });
            }
        }
        if self.extras.has_styles() {
            return self.in_styles(&paras, after, out);
        }
        let mut first = after;
        for (group, from, to) in self.runs(&paras) {
            let run = &paras[from..to];
            if std::mem::take(&mut first)
                && group == "none"
                && self.extras.form.is_running_text(run[0].name)
                && run[0].indent == 0
            {
                let inner = self.lined(run[0].content);
                if !inner.is_empty() {
                    out.push(self.paragraph_after(inner));
                }
                continue;
            }
            self.run(group, run, out);
        }
    }

    /// The runs of some paragraphs, as `(grouping, from, to)`. Paragraphs whose kinds are grouped alike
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
    fn run(&self, group: &str, run: &[Para], out: &mut Vec<Value>) {
        match group {
            "lines" => self.lines(run, out),
            "quote" => {
                let mut inner = Vec::new();
                for p in run {
                    self.kind_paragraph(p, &mut inner);
                }
                if !inner.is_empty() {
                    out.push(json!({"t": "BlockQuote", "c": inner}));
                }
            }
            "list" => self.list(run, out),
            "code" => {
                let text: Vec<String> = run.iter().map(|p| code_text(p.content)).collect();
                let text = text.join("\n");
                if !text.trim().is_empty() {
                    out.push(json!({"t": "CodeBlock", "c": [attr(), text.trim_end()]}));
                }
            }
            "glossary" => self.glossary(run, out),
            _ => {
                for p in run {
                    self.kind_paragraph(p, out);
                }
            }
        }
    }

    /// The inlines of a paragraph, line by line, each with the words in its
    /// margin.
    pub(super) fn lined(&self, content: &[Inline]) -> Vec<Value> {
        let mut out = self.listed(content, None);
        out.extend(self.lined_in(content, 0, Some("")));
        out
    }

    /// The inlines of a paragraph set in `steps` steps, line by line, as
    /// `lined`: a line that begins where the line before ended set in by
    /// that line's room. In Word and Writer the steps are spaces at the head
    /// of every line; elsewhere what holds the paragraph sets it in. The lines are kept
    /// as the line before for those of the same kind that follow, by the name that is given; not
    /// where none is, as those of a speaker or a direction.
    pub(super) fn lined_in(&self, content: &[Inline], steps: u32, kind: Option<&str>) -> Vec<Value> {
        let spaced = self.extras.has_styles();
        let mut out = Vec::new();
        for (j, line) in lines_of(content).iter().enumerate() {
            if j > 0 {
                out.push(json!({"t": "LineBreak"}));
            }
            let before = self.before_if(line.mark.is_some_and(|m| m.continues), kind.unwrap_or_default());
            let mut inset = Vec::new();
            // A line that is set in by itself, with Tab.
            let own = line.mark.map_or(0, |m| m.indent);
            match self.extras.flavour {
                Flavour::Latex if own > 0 => {
                    inset.push(raw_inline("latex", format!("\\hspace*{{{}}}", self.steps(i64::from(own)))));
                }
                _ if spaced && steps + own > 0 => inset.push(hard_spaces((steps + own) as usize * 4)),
                Flavour::Plain if own > 0 => inset.push(hard_spaces(own as usize * 4)),
                _ => {}
            }
            if let Some(before) = &before {
                inset.extend(self.after(before, steps));
            }
            let margin = line.mark.and_then(|m| m.margin);
            let with = self.beside_line(line.content, margin);
            let mut inner = self.inlines(with.content);
            self.beside(&mut inner, margin.filter(|_| !spaced), inset);
            out.extend(with.before);
            out.extend(inner);
            out.extend(with.after);
            if let Some(kind) = kind.filter(|_| !line.blank) {
                let steps = steps + own;
                let now = Before { steps, base: steps, after: before.map(Box::new), words: words_of(line.content) };
                self.extras.line_before.borrow_mut().insert(kind.to_owned(), now);
            }
        }
        out
    }

    /// The line before, where a line begins where it ended; nothing where it does not, or none stands before it.
    fn before_if(&self, continues: bool, kind: &str) -> Option<Before> {
        if continues { self.extras.line_before.borrow().get(kind).cloned() } else { None }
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
    fn lines(&self, run: &[Para], out: &mut Vec<Value>) {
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
            for line in lines_of(p.content) {
                let margin = line.mark.and_then(|m| m.margin);
                // An empty line is the room between two stanzas.
                if line.blank && margin.is_none() {
                    if !matches!(items.last(), None | Some(VerseItem::Gap)) {
                        items.push(VerseItem::Gap);
                    }
                    continue;
                }
                let indent = line.mark.map_or(0, |m| m.indent);
                // A line of verse may begin where the line before ended; it is then the line before of the next.
                let before =
                    if base == "line" { self.before_if(line.mark.is_some_and(|m| m.continues), "") } else { None };
                if base == "line" && !line.blank {
                    let after = before.clone().map(Box::new);
                    let now = Before { steps: indent, base: 0, after, words: words_of(line.content) };
                    self.extras.line_before.borrow_mut().insert(String::new(), now);
                }
                items.push(VerseItem::Line { base, name: p.name, content: line.content, indent, margin, before });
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
                // it begins; a speaker and a direction among them each in its own.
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
                    let VerseItem::Line { name, content, indent, margin, before, .. } = item else {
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
                    self.beside(&mut inner, *margin, inset);
                    inner.push(raw_inline("latex", "\\par"));
                    out.push(json!({"t": "Plain", "c": inner}));
                }
                go(None, out);
            }
            _ => {
                // A line block: lines, each as its kind has it, and an empty
                // line between two stanzas. Indentation is spaces that do not
                // break, which Pandoc keeps at the head of a line; words in the
                // margin stand at the end of it, small: Word and Writer have no
                // margin to set them in.
                let mut block = Vec::new();
                for item in &items {
                    let VerseItem::Line { base, name, content, indent, margin, before } = item else {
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
                    self.beside(&mut inner, *margin, inset);
                    block.push(Value::Array(inner));
                }
                let lines = json!({"t": "LineBlock", "c": block});
                out.push(lines);
            }
        }
    }

    /// A speaker's name or a stage direction within a line block, as its
    /// kind looks.
    fn line_words(&self, inner: Vec<Value>, kind: &str) -> Vec<Value> {
        let Some(info) = self.extras.kind(kind) else { return inner };
        let mut inner = inner;
        if info.set.caps == Caps::Upper {
            upper(&mut inner);
        }
        looked(inner, &info.set)
    }

    /// Puts what stands beside a line into it: the words that the writer put
    /// in its margin, at the right, and before its own words what sets the
    /// line in. In LaTeX they are placed in the margin, at the design's length
    /// from the text; in Word, Writer and the kinds of file made from a line
    /// block they stand at the end of the line. What sets the line in stands
    /// in LaTeX after the command that begins the line too.
    fn beside(&self, inner: &mut Vec<Value>, margin: Option<&str>, inset: Vec<Value>) {
        // After what begins the line, before its words.
        let begun = if self.extras.flavour == Flavour::Latex {
            inner.iter().take_while(|v| v["t"] == "RawInline").count()
        } else {
            0
        };
        inner.splice(begun..begun, inset);
        let Some(margin) = margin else { return };
        if self.extras.flavour == Flavour::Latex {
            inner.push(raw_inline("latex", "\\linemargin{"));
            inner.extend(words(margin));
            inner.push(raw_inline("latex", "}"));
            return;
        }
        // The gap between it and the words of the line stands within the span; on the web and in a book the style sheet
        // hangs it at its side (`export/web.rs`).
        let (gap, classes): (_, &[&str]) = if self.extras.classes {
            ("\u{a0}", &["verse-margin", "gk-right"])
        } else {
            ("\u{a0}\u{a0}", &["verse-margin"])
        };
        let said = [json!({"t": "Str", "c": gap}), json!({"t": "Emph", "c": words(margin)})];
        inner.push(json!({"t": "Span", "c": [["", classes, [["custom-style", "Verse Margin"]]], said]}));
    }

    /// A list: the items as a bullet or a numbered list, those indented
    /// further a list within the item before them. A run of items of the
    /// other kind at the same depth is a list of its own.
    pub(super) fn list(&self, paras: &[Para], out: &mut Vec<Value>) {
        let mut at = 0;
        while at < paras.len() {
            let (list, next) = self.list_from(paras, at, paras[at].indent, 0);
            out.push(list);
            at = next.max(at + 1);
        }
    }

    /// The list that begins at `at`, of the items at `level` of the kind of
    /// the first, each with the items indented further as a list within it;
    /// it ends before an item that stands shallower, or one of the other
    /// kind at this depth. Returns the list and where to go on from. A
    /// numbered list begins at the number given its first item; it lies within so many numbered lists as `within`
    /// says, by which its items are numbered, `1.` or `a.`, as on the pages: in a
    /// list with dots it is the first.
    fn list_from(&self, paras: &[Para], at: usize, level: u32, within: usize) -> (Value, usize) {
        let numbered = |p: &Para| self.base_of(p.name) == "numbered";
        let kind = numbered(&paras[at]);
        let given = |p: &Para| given_number(lines_of(p.content).first().and_then(|l| l.mark).and_then(|m| m.number));
        let start = given(&paras[at]).unwrap_or(1);
        let mut items = Vec::new();
        let mut i = at;
        while i < paras.len() {
            let p = &paras[i];
            // A point that was given a number other than the next, or is said to begin anew, begins a list of its own.
            let is_next = given(p).map_or(!p.new, |given| given as usize == start as usize + items.len());
            if p.indent < level || (i > at && p.indent == level && (numbered(p) != kind || kind && !is_next)) {
                break;
            }
            let mut words = self.lined(p.content);
            // A point to tick begins with its box, as Pandoc writes a list to tick, which every
            // kind of document then shows as a box.
            if self.base_of(p.name) == "todo" {
                let sign = if p.done { "\u{2612}" } else { "\u{2610}" };
                words.splice(0..0, [json!({"t": "Str", "c": sign}), json!({"t": "Space"})]);
            }
            let plain = json!({"t": "Plain", "c": words});
            // One of a kind of its own has the style of that in Word and Writer.
            let style = self.extras.kind(p.name).map(|kind| kind.style.as_str()).unwrap_or_default();
            let mut inner = match self.extras.has_styles() && !style.is_empty() {
                true => vec![json!({"t": "Div", "c": [["", [], [["custom-style", style]]], [plain]]})],
                false => vec![plain],
            };
            i += 1;
            while i < paras.len() && paras[i].indent > level {
                let (sub, next) = self.list_from(paras, i, paras[i].indent, within + usize::from(kind));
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
    fn glossary(&self, paras: &[Para], out: &mut Vec<Value>) {
        let mut items: Vec<(Vec<Value>, Vec<Value>)> = Vec::new();
        for p in paras {
            let inner = self.lined(p.content);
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
    /// What stands beside its lines goes in. A
    /// paragraph set in with Tab is set in by so many steps: in
    /// LaTeX by its left skip, on a page of the web within a division, and in
    /// Word and Writer by spaces at the head of each line; Markdown has
    /// nothing to set it in by.
    fn kind_paragraph(&self, p: &Para, out: &mut Vec<Value>) {
        let mut own = Vec::new();
        let steps = p.indent;
        self.kind_paragraph_in(p, &mut own);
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
    fn kind_paragraph_in(&self, p: &Para, out: &mut Vec<Value>) {
        let &Para { name, content, indent: steps, short, .. } = p;
        let x = &self.extras;
        // The lines of a speaker or a direction are no line before for a line that begins where one ended.
        let record = (!self.on_words(name)).then_some("");
        let lined = |content: &[Inline]| {
            let mut out = self.listed(content, short);
            out.extend(self.lined_in(content, steps, record));
            out
        };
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
        if x.form.is_running_text(name) || matches!(name, "quote" | "item" | "numbered" | "todo") {
            let inner = lined(content);
            if !inner.is_empty() {
                grouped(json!({"t": "Para", "c": inner}), out);
            }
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
            _ => {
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
        self.extras.line_before.borrow_mut().clear();
        let mut l = Vec::new();
        self.blocks(&unbroken(left), &mut l);
        self.extras.line_before.borrow_mut().clear();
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
    use crate::document::fixtures::{all_kinds, kind, lines, mark, text};
    use crate::export::form::{Form, MadeFor};

    fn converter(keys: &HashMap<String, String>, flavour: Flavour) -> Converter<'_> {
        let mut doc = crate::document::Document { kinds: all_kinds(), ..Default::default() };
        let word_processor = matches!(flavour, Flavour::Docx | Flavour::Odt);
        let made = MadeFor { word_processor, ..MadeFor::default() };
        let form = Form::made_for(&mut doc, &glaukopis_pages::Design::plain(), &Default::default(), made);
        let extras = Extras::new(flavour, form.into(), String::new(), Default::default());
        Converter { keys, language: Some("en-GB"), begins: Default::default(), extras }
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

    /// A speaker, and a stanza of three lines: the second indented, the third with words in the margin.
    fn nurse() -> Vec<Block> {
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
        ]
    }

    #[test]
    fn a_verse_in_latex() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Latex);
        let out = written(&c, &nurse());
        // The speaker and the lines each in the environment of their kind, in which each line is a paragraph.
        assert_eq!(
            flat(&Value::Array(out)),
            "\\begin{Speaker}\nNurse\\par\n\\end{Speaker}\n\\begin{Line}\nIf only\\par\n\
             \\hspace*{14bp}the Argo\\par\nhad never flown\\linemargin{ia.}\\par\n\\end{Line}\n"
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
        assert_eq!(out[2]["c"][1][0]["c"][0]["c"], "\u{a0}".repeat(22));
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
    fn two_stanzas_have_room_between_them() {
        let keys = HashMap::new();
        let verse = vec![
            lines("line", vec![(None, "One a"), (None, "One b")]),
            lines("line", vec![(None, "Two a"), (None, "Two b")]),
        ];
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
        // Two lines parted by an empty one within a stanza are parted as two stanzas are.
        let one = vec![lines("line", vec![(None, "a"), (None, ""), (None, "b")])];
        let out = written(&c, &one);
        assert_eq!(out[0]["c"].as_array().unwrap().len(), 3);
    }

    #[test]
    fn a_speaker_and_a_direction_part_the_stanzas_without_more_room() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Plain);
        let verse = vec![
            lines("line", vec![(None, "a"), (None, "b")]),
            kind("speaker", vec![text("Chorus")]),
            kind("direction", vec![text("They dance.")]),
            lines("line", vec![(None, "c"), (None, "d")]),
        ];
        let out = written(&c, &verse);
        assert_eq!(out.len(), 1, "one block of lines: {out:?}");
        let lines = ["a", "b", "Chorus", "They dance.", "c", "d"];
        assert_eq!(flat(&out[0]), lines.map(|l| format!("{l}\n")).concat());
    }

    #[test]
    fn a_place_that_nothing_numbers_says_nothing_and_the_words_in_the_margin_are_there() {
        let keys = HashMap::new();
        let said = mark().number("1").numbered("l", json!({"number": "7"})).margin("ia.").done();
        let prose = vec![Block::paragraph(vec![said, text("Sing, "), Inline::place("v"), text("goddess.")])];
        let of = |flavour| flat(&Value::Array(written(&converter(&keys, flavour), &prose)));
        assert_eq!(of(Flavour::Latex), "Sing, goddess.\\linemargin{ia.}\n");
        assert_eq!(of(Flavour::Docx), "Sing, goddess.\u{a0}\u{a0}ia.\n");
    }

    #[test]
    fn a_quotation_is_a_block_quote_with_its_attribution_after_it() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Plain);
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
        assert_eq!(out[1]["c"][0][1], json!(["gk-kind-attribution"]));
        assert_eq!(out[2]["c"][0][1], json!(["gk-kind-epigraph"]));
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
    fn a_numbered_list_begins_again_at_a_point_that_is_given_another_number_and_goes_on_at_the_next() {
        let keys = HashMap::new();
        let c = converter(&keys, Flavour::Docx);
        let given = |number, words| lines("numbered", vec![(Some(mark().number(number).done()), words)]);
        let list = vec![
            kind("numbered", vec![text("one")]),
            given("2", "two, as it is by itself"),
            given("7", "seven"),
            kind("numbered", vec![text("eight")]),
            kind("numbered", vec![text("one again")]).begins_run(),
        ];
        let out = written(&c, &list);
        let begins: Vec<(u64, usize)> =
            out.iter().map(|l| (l["c"][0][0].as_u64().unwrap(), l["c"][1].as_array().unwrap().len())).collect();
        assert_eq!(begins, [(1, 2), (7, 2), (1, 1)]);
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
        let c = converter(&keys, Flavour::Plain);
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
