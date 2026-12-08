//! A document as Typst, written by the core (record 0152).
//!
//! What is written is the tree the converter makes of a document
//! (`document/pandoc.rs`: for Typst, with what is Typst's own already in it
//! as raw pieces), after the citations in it were made and the formulas
//! turned (`export/asked.rs`) and the notes put where they stand
//! (`document/notes.rs`). The tree has the shape Pandoc reads and writes,
//! since the citations come back from Pandoc in it; nothing else of Pandoc
//! is on the way to the pages.
//!
//! Until this was written Pandoc's own writer did it, and what stands here
//! is held to the same pages by `export::both_ways`. It differs where that
//! writer was wrong for what Glaukopis sets: a typographic apostrophe and
//! the dashes are written as they stand, not as the signs Typst would make
//! them of (the opening turns that off, so the apostrophe came out straight);
//! and what would begin a list or a heading is escaped at the start of
//! anything in brackets, not at the start of a line alone.

use serde_json::Value;

/// A line end asked for, and written when words follow.
#[derive(Clone, Copy)]
enum Break {
    /// The words that follow begin a line.
    Line,
    /// An empty line stands before the words that follow: a new paragraph.
    Blank,
    /// A line end of what was written as it stands.
    Hard,
}

/// What is written, with its line ends and spaces held back until words
/// follow them, so that what holds nothing leaves no empty lines, and what
/// ends a thing in brackets can be taken away again (`trim`).
struct Out {
    text: String,
    /// How many line ends what is written ends with: two before anything is
    /// written, so that nothing begins with an empty line.
    newlines: usize,
    /// Whether the line has anything on it.
    on_line: bool,
    /// A space asked for: written where words follow on the line.
    space: bool,
    breaks: Vec<Break>,
    /// How far in the lines begin.
    indent: usize,
    /// At the start of markup: of a line, or of what stands in brackets,
    /// where `-`, `+`, `=`, `/` and `1.` would begin a list, a heading or a term.
    fresh: bool,
}

impl Out {
    fn new() -> Self {
        Out {
            text: String::new(),
            newlines: 2,
            on_line: false,
            space: false,
            breaks: Vec::new(),
            indent: 0,
            fresh: true,
        }
    }

    fn newline(&mut self) {
        self.text.push('\n');
        self.newlines += 1;
        self.on_line = false;
        self.fresh = true;
    }

    fn settle(&mut self) {
        for b in std::mem::take(&mut self.breaks) {
            match b {
                Break::Line => {
                    if self.newlines == 0 {
                        self.newline();
                    }
                }
                Break::Blank => {
                    while self.newlines < 2 {
                        self.newline();
                    }
                }
                Break::Hard => self.newline(),
            }
        }
    }

    /// Something on the line, without a line end in it.
    fn word(&mut self, s: &str) {
        if s.is_empty() {
            return;
        }
        self.settle();
        if self.on_line {
            if self.space {
                self.text.push(' ');
            }
        } else {
            for _ in 0..self.indent {
                self.text.push(' ');
            }
        }
        self.space = false;
        self.text.push_str(s);
        self.on_line = true;
        self.newlines = 0;
        self.fresh = false;
    }

    /// What opens brackets whose content is markup.
    fn open(&mut self, s: &str) {
        self.word(s);
        self.fresh = true;
    }

    /// Something written as it stands, with the line ends it has.
    fn raw(&mut self, s: &str) {
        for (i, line) in s.split('\n').enumerate() {
            if i > 0 {
                self.breaks.push(Break::Hard);
                self.space = false;
            }
            self.word(line);
        }
    }

    fn space(&mut self) {
        if self.breaks.is_empty() && self.on_line {
            self.space = true;
        }
    }

    fn line(&mut self) {
        self.breaks.push(Break::Line);
        self.space = false;
    }

    fn blank(&mut self) {
        self.breaks.push(Break::Blank);
        self.space = false;
    }

    /// Whether what is written next begins markup.
    fn at_start(&self) -> bool {
        self.fresh || !self.breaks.is_empty()
    }

    /// Where the writing stands, for [`Out::trim`].
    fn mark(&self) -> (usize, usize, bool) {
        (self.text.len(), self.breaks.len(), self.space)
    }

    /// Takes away the line ends and the space asked for since the mark, so
    /// that what follows stands close to what was written.
    fn trim(&mut self, (written, breaks, space): (usize, usize, bool)) {
        if self.text.len() == written {
            self.breaks.truncate(breaks);
            self.space = space;
        } else {
            self.breaks.clear();
            self.space = false;
        }
    }

    fn finish(mut self) -> String {
        self.breaks.clear();
        if !self.text.is_empty() && !self.text.ends_with('\n') {
            self.text.push('\n');
        }
        self.text
    }
}

/// The blocks of a document as Typst.
pub fn written(blocks: &[Value]) -> String {
    let mut w = Writer { out: Out::new(), term: false, framed: 0, roomed: 0 };
    w.blocks(blocks);
    w.out.finish()
}

/// The class of what a frame that does not run on holds (ADR 0153).
pub const FRAMED: &str = "gk-framed";

/// The class of what a frame of a page holds, whichever it is: its pictures
/// are told the room they may take, by the name the frame gives it
/// (`gk-room`, `formats::typst`).
pub const ROOMED: &str = "gk-roomed";

struct Writer {
    out: Out,
    /// In the term of a list of terms, which a colon would end.
    term: bool,
    /// Within how many frames that do not run on, where a note stands at
    /// the foot of the frame and not of the page (ADR 0153).
    framed: usize,
    /// Within how many frames of a page, where a picture is told the room
    /// it may take (`ROOMED`).
    roomed: usize,
}

fn tag(v: &Value) -> &str {
    v["t"].as_str().unwrap_or("")
}

fn list(v: &Value) -> &[Value] {
    v.as_array().map_or(&[], Vec::as_slice)
}

fn text(v: &Value) -> &str {
    v.as_str().unwrap_or("")
}

/// The classes of what has them: `[id, [classes], [[key, value]]]`.
fn has_class(attr: &Value, class: &str) -> bool {
    list(&attr[1]).iter().any(|c| c == class)
}

fn attribute<'a>(attr: &'a Value, key: &str) -> Option<&'a str> {
    list(&attr[2]).iter().find(|kv| kv[0] == key).map(|kv| text(&kv[1]))
}

/// The language of a tag, `el` of `el-GR`, where the tag is one.
fn language(tag: &str) -> Option<String> {
    let mut parts = tag.split('-');
    let first = parts.next()?;
    let well = (2..=8).contains(&first.len())
        && first.chars().all(|c| c.is_ascii_alphabetic())
        && parts.all(|p| (1..=8).contains(&p.len()) && p.chars().all(|c| c.is_ascii_alphanumeric()));
    well.then(|| first.to_ascii_lowercase())
}

/// Whether a name can stand in a label as it is: `<name>`.
fn plain_name(name: &str) -> bool {
    name.chars().all(|c| c.is_alphanumeric() || matches!(c, '_' | '-' | '.' | ':'))
}

/// A string as Typst's code reads it.
fn quoted(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for c in s.chars() {
        if matches!(c, '\\' | '"') {
            out.push('\\');
        }
        out.push(c);
    }
    out.push('"');
    out
}

/// The label of what stands before it, by its id; nothing where it has none.
fn label(id: &str) -> String {
    if id.is_empty() {
        String::new()
    } else if plain_name(id) {
        format!("<{id}>")
    } else {
        format!("#label({})", quoted(id))
    }
}

/// A label as an argument: where a link goes.
fn label_argument(id: &str) -> String {
    if plain_name(id) { format!("<{id}>") } else { format!("label({})", quoted(id)) }
}

/// Digits and a full stop, which begin a numbered list at the start of a line.
fn numbered_marker(s: &str) -> bool {
    s.strip_suffix('.').is_some_and(|d| !d.is_empty() && d.chars().all(|c| c.is_ascii_digit()))
}

fn spacey(v: &Value) -> bool {
    matches!(tag(v), "Space" | "SoftBreak" | "LineBreak")
}

/// A number as it is written where it need not be whole: `2.5`, `40`.
fn number(n: f64) -> String {
    let s = format!("{n:.5}");
    s.trim_end_matches('0').trim_end_matches('.').to_owned()
}

/// A width or a height as it was said of a picture, as Typst takes it:
/// `40%` of the room, or a length.
fn dimension(said: &str) -> Option<String> {
    let said = said.trim();
    let at = said.find(|c: char| !(c.is_ascii_digit() || c == '.')).unwrap_or(said.len());
    let n: f64 = said[..at].parse().ok()?;
    match said[at..].trim() {
        "%" => Some(format!("{n:?}%")),
        unit @ ("cm" | "mm" | "in" | "em") => Some(format!("{}{unit}", number(n))),
        "inch" => Some(format!("{}in", number(n))),
        // Points of the screen, of which an inch has 96.
        "" | "px" => Some(format!("{}in", number(n / 96.0))),
        _ => None,
    }
}

/// The words of inlines alone.
fn plain(inlines: &[Value], out: &mut String) {
    for v in inlines {
        match tag(v) {
            "Str" => out.push_str(text(&v["c"])),
            "Space" | "SoftBreak" | "LineBreak" => out.push(' '),
            "Code" | "Math" | "RawInline" => out.push_str(text(&v["c"][1])),
            "Span" | "Link" | "Image" | "Quoted" | "Cite" => plain(list(&v["c"][1]), out),
            "Note" => {}
            _ => plain(list(&v["c"]), out),
        }
    }
}

impl Writer {
    /// Blocks, each beginning a line; one of which nothing is written leaves no line.
    fn blocks(&mut self, blocks: &[Value]) {
        let mut any = false;
        for block in blocks {
            let (_, breaks, space) = self.out.mark();
            if any {
                self.out.line();
            }
            let before = (self.out.text.len(), self.out.breaks.len());
            self.block(block);
            if (self.out.text.len(), self.out.breaks.len()) == before {
                self.out.breaks.truncate(breaks);
                self.out.space = space;
            } else {
                any = true;
            }
        }
    }

    fn block(&mut self, block: &Value) {
        let c = &block["c"];
        match tag(block) {
            "Plain" => self.inlines(list(c)),
            "Para" => {
                self.inlines(list(c));
                self.out.blank();
            }
            "Header" => self.heading(c[0].as_u64().unwrap_or(1), text(&c[1][0]), &c[1], list(&c[2])),
            "RawBlock" => {
                if c[0] == "typst" {
                    self.out.raw(text(&c[1]));
                }
            }
            "CodeBlock" => {
                let code = text(&c[1]);
                let mut longest = 0;
                let mut run = 0;
                for ch in code.chars() {
                    run = if ch == '`' { run + 1 } else { 0 };
                    longest = longest.max(run);
                }
                let fence = "`".repeat((longest + 1).max(3));
                let lang = list(&c[0][1]).first().map_or("", text);
                self.out.word(&format!("{fence}{lang}"));
                self.out.line();
                self.out.raw(code);
                self.out.line();
                self.out.word(&fence);
                self.out.blank();
            }
            "LineBlock" => {
                for (i, line) in list(c).iter().enumerate() {
                    if i > 0 {
                        self.line_break();
                    }
                    self.inlines(list(line));
                }
                self.out.blank();
            }
            "BlockQuote" => {
                self.out.word("#quote(block: true)[");
                self.out.line();
                let mark = self.out.mark();
                self.blocks(list(c));
                self.out.trim(mark);
                self.out.line();
                self.out.word("]");
                self.out.blank();
            }
            "HorizontalRule" => {
                self.out.blank();
                self.out.word("#line(length: 100%)");
                self.out.blank();
            }
            "OrderedList" => {
                let start = c[0][0].as_u64().unwrap_or(1);
                let (style, delim) = (tag(&c[0][1]), tag(&c[0][2]));
                let usual =
                    start == 1 && matches!((style, delim), ("DefaultStyle", "DefaultDelim") | ("Decimal", "Period"));
                if !usual {
                    let one = match style {
                        "LowerAlpha" => "a",
                        "UpperAlpha" => "A",
                        "LowerRoman" => "i",
                        "UpperRoman" => "I",
                        _ => "1",
                    };
                    let numbering = match delim {
                        "OneParen" => format!("{one})"),
                        "TwoParens" => format!("({one})"),
                        _ => format!("{one}."),
                    };
                    self.out.word("#block[");
                    self.out.line();
                    self.out.word(&format!("#set enum(numbering: {}, start: {start})", quoted(&numbering)));
                    self.out.line();
                }
                self.items("+", list(&c[1]));
                if !usual {
                    self.out.line();
                    self.out.word("]");
                }
                self.out.blank();
            }
            "BulletList" => {
                self.items("-", list(c));
                self.out.blank();
            }
            "DefinitionList" => self.terms(list(c)),
            "Table" => self.table(c),
            "Figure" => self.blocks(list(&c[2])),
            // What a frame that does not run on holds: its notes stand at its foot (ADR 0153).
            // And what any frame holds: its pictures are told their room.
            "Div" if has_class(&c[0], FRAMED) || has_class(&c[0], ROOMED) => {
                let framed = usize::from(has_class(&c[0], FRAMED));
                let roomed = usize::from(has_class(&c[0], ROOMED));
                self.framed += framed;
                self.roomed += roomed;
                self.blocks(list(&c[1]));
                self.framed -= framed;
                self.roomed -= roomed;
            }
            "Div" => {
                let inner = list(&c[1]);
                let id = text(&c[0][0]);
                // A heading that begins what is named is named so itself.
                if let Some(first) = inner.first().filter(|f| tag(f) == "Header" && text(&f["c"][1][0]).is_empty()) {
                    let h = &first["c"];
                    self.heading(h[0].as_u64().unwrap_or(1), id, &h[1], list(&h[2]));
                    self.out.line();
                    self.blocks(&inner[1..]);
                    return;
                }
                self.out.word("#block[");
                self.out.line();
                if let Some(lang) = attribute(&c[0], "lang").and_then(language) {
                    self.out.word(&format!("#set text(lang: {});", quoted(&lang)));
                    self.out.line();
                }
                self.blocks(inner);
                self.out.line();
                self.out.word("]");
                let lab = label(id);
                if !lab.is_empty() {
                    self.out.space();
                    self.out.word(&lab);
                }
            }
            _ => {}
        }
    }

    fn heading(&mut self, level: u64, id: &str, attr: &Value, inlines: &[Value]) {
        let mut said = Vec::new();
        if has_class(attr, "unlisted") {
            said.push("outlined: false");
        }
        if has_class(attr, "unnumbered") {
            said.push("numbering: none");
        }
        if said.is_empty() {
            self.out.word(&"=".repeat(level.clamp(1, 6) as usize));
            self.out.space();
            self.inlines(inlines);
        } else {
            self.out.open(&format!("#heading(level: {level}, {})[", said.join(", ")));
            self.inlines(inlines);
            self.out.word("]");
        }
        self.out.line();
        self.out.word(&label(id));
    }

    /// Whether the items of a list stand close: each begins with words that are no paragraph.
    fn tight(items: &[Value]) -> bool {
        items.iter().all(|item| list(item).first().is_none_or(|b| tag(b) == "Plain"))
    }

    fn items(&mut self, marker: &str, items: &[Value]) {
        let tight = Self::tight(items);
        for (i, item) in items.iter().enumerate() {
            if i > 0 {
                if tight {
                    self.out.line();
                } else {
                    self.out.blank();
                }
            }
            let mark = self.out.mark();
            self.out.open(marker);
            self.out.space();
            self.out.indent += 2;
            self.blocks(list(item));
            self.out.indent -= 2;
            self.out.trim(mark);
        }
    }

    fn terms(&mut self, items: &[Value]) {
        let tight = items.iter().all(|item| Self::tight(list(&item[1])));
        for (i, item) in items.iter().enumerate() {
            if i > 0 {
                if tight {
                    self.out.line();
                } else {
                    self.out.blank();
                }
            }
            let defined = list(&item[1]);
            self.out.word("/ ");
            self.term = true;
            self.inlines(list(&item[0]));
            self.term = false;
            self.out.word(": ");
            let one = matches!(defined, [d] if matches!(list(d), [b] if tag(b) == "Plain"));
            if one {
                self.out.indent += 4;
                self.blocks(list(&defined[0]));
                self.out.indent -= 4;
            } else {
                self.out.word("#block[");
                self.out.line();
                let mark = self.out.mark();
                for (n, d) in defined.iter().enumerate() {
                    if n > 0 {
                        self.out.blank();
                    }
                    self.blocks(list(d));
                }
                self.out.trim(mark);
                self.out.line();
                self.out.word("]");
            }
        }
        self.out.blank();
    }

    /// The rows of a table, each on a line: its cells, each ended by a comma.
    fn rows(&mut self, rows: &[Value]) {
        for (i, row) in rows.iter().enumerate() {
            if i > 0 {
                self.out.line();
            }
            for (n, cell) in list(&row[1]).iter().enumerate() {
                if n > 0 {
                    self.out.word(", ");
                }
                let mut said = Vec::new();
                match tag(&cell[1]) {
                    "AlignLeft" => said.push("align: left".to_owned()),
                    "AlignRight" => said.push("align: right".to_owned()),
                    "AlignCenter" => said.push("align: center".to_owned()),
                    _ => {}
                }
                if let Some(n) = cell[2].as_u64().filter(|n| *n != 1) {
                    said.push(format!("rowspan: {n}"));
                }
                if let Some(n) = cell[3].as_u64().filter(|n| *n != 1) {
                    said.push(format!("colspan: {n}"));
                }
                if !said.is_empty() {
                    self.out.word(&format!("table.cell({})", said.join(", ")));
                }
                self.out.open("[");
                self.blocks(list(&cell[4]));
                self.out.word("]");
            }
            self.out.word(",");
        }
    }

    /// A table: `[attr, caption, columns, head, bodies, foot]`, as a figure
    /// of the kind table, which the opening sets (`formats/typst.rs`).
    fn table(&mut self, c: &Value) {
        let columns = list(&c[2]);
        let widths: Vec<String> = columns
            .iter()
            .map(|spec| match spec[1]["c"].as_f64().filter(|_| tag(&spec[1]) == "ColWidth") {
                Some(w) => {
                    let hundredths = format!("{:.2}", w * 100.0);
                    format!("{}%", hundredths.trim_end_matches('0').trim_end_matches('.'))
                }
                None => "auto".to_owned(),
            })
            .collect();
        let aligns: String = columns
            .iter()
            .map(|spec| match tag(&spec[0]) {
                "AlignLeft" => "left,",
                "AlignRight" => "right,",
                "AlignCenter" => "center,",
                _ => "auto,",
            })
            .collect();
        self.out.word("#figure(");
        self.out.line();
        self.out.indent += 2;
        self.out.word("align(center)[#table(");
        self.out.line();
        self.out.indent += 2;
        if widths.iter().all(|w| w == "auto") {
            self.out.word(&format!("columns: {},", columns.len()));
        } else {
            self.out.word(&format!("columns: ({}),", widths.join(", ")));
        }
        self.out.line();
        self.out.word(&format!("align: ({aligns}),"));
        self.out.line();
        let head = list(&c[3][1]);
        if !head.is_empty() {
            self.out.word("table.header(");
            self.out.indent += 2;
            self.rows(head);
            self.out.indent -= 2;
            self.out.word("),");
            self.out.line();
            self.out.word("table.hline(),");
            self.out.line();
        }
        for body in list(&c[4]) {
            let over = list(&body[2]);
            if !over.is_empty() {
                self.rows(over);
                self.out.line();
                self.out.word("table.hline(),");
                self.out.line();
            }
            self.rows(list(&body[3]));
            self.out.line();
        }
        let foot = list(&c[5][1]);
        if !foot.is_empty() {
            self.out.word("table.hline(),");
            self.out.line();
            self.out.word("table.footer(");
            self.out.indent += 2;
            self.rows(foot);
            self.out.indent -= 2;
            self.out.word("),");
            self.out.line();
        }
        self.out.indent -= 2;
        self.out.word(")]");
        self.out.line();
        let caption = list(&c[1][1]);
        if !caption.is_empty() {
            self.out.open(", caption: [");
            self.blocks(caption);
            self.out.word("]");
            self.out.line();
        }
        self.out.word(", kind: table");
        self.out.line();
        self.out.word(")");
        self.out.indent -= 2;
        self.out.line();
        self.out.word(&label(text(&c[0][0])));
        self.out.blank();
    }

    fn line_break(&mut self) {
        self.out.space();
        self.out.word("\\");
        self.out.space();
    }

    fn inlines(&mut self, inlines: &[Value]) {
        // A label names what stands before it: where it is the first thing,
        // a space of no width stands there for it to name.
        if let Some(first) = inlines.first()
            && tag(first) == "Span"
            && !text(&first["c"][0][0]).is_empty()
        {
            self.out.word("\u{200B}");
        }
        let mut at = 0;
        while at < inlines.len() {
            let inline = &inlines[at];
            // What follows a space is as it is.
            if spacey(inline) && at + 1 < inlines.len() {
                self.inline(inline);
                self.inline(&inlines[at + 1]);
                at += 2;
                continue;
            }
            // A parenthesis close after something would be read as its arguments.
            if tag(inline) == "Str" && text(&inline["c"]).starts_with('(') {
                self.out.word("\\");
            }
            self.inline(inline);
            at += 1;
        }
    }

    fn styled(&mut self, call: &str, inlines: &[Value]) {
        self.out.open(call);
        self.inlines(inlines);
        self.out.word("]");
    }

    fn inline(&mut self, inline: &Value) {
        let c = &inline["c"];
        match tag(inline) {
            "Str" => self.str(text(c)),
            "Space" | "SoftBreak" => self.out.space(),
            "LineBreak" => self.line_break(),
            // A formula that was not turned: as it was written.
            "Math" => self.str(text(&c[1])),
            "Code" => {
                let code = text(&c[1]);
                if code.contains('`') {
                    self.out.raw(&format!("#raw({})", quoted(code)));
                } else {
                    self.out.raw(&format!("`{code}`"));
                }
            }
            "RawInline" => {
                if c[0] == "typst" {
                    let raw = text(&c[1]);
                    self.out.raw(raw);
                    if raw.ends_with('[') {
                        self.out.fresh = true;
                    }
                }
            }
            "Strikeout" => self.styled("#strike[", list(c)),
            "Emph" => self.styled("#emph[", list(c)),
            "Underline" => self.styled("#underline[", list(c)),
            "Strong" => self.styled("#strong[", list(c)),
            "Superscript" => self.styled("#super[", list(c)),
            "Subscript" => self.styled("#sub[", list(c)),
            "SmallCaps" => self.styled("#smallcaps[", list(c)),
            "Span" => {
                let marked = has_class(&c[0], "mark");
                let lang = attribute(&c[0], "lang").and_then(language);
                if marked {
                    self.out.open("#highlight[");
                }
                if let Some(lang) = &lang {
                    self.out.open(&format!("#text(lang: {})[", quoted(lang)));
                }
                self.inlines(list(&c[1]));
                if lang.is_some() {
                    self.out.word("]");
                }
                if marked {
                    self.out.word("]");
                }
                self.out.word(&label(text(&c[0][0])));
            }
            "Quoted" => {
                let (open, close) = if tag(&c[0]) == "SingleQuote" { ("‘", "’") } else { ("“", "”") };
                self.out.word(open);
                self.inlines(list(&c[1]));
                self.out.word(close);
            }
            // A citation is what was made of it.
            "Cite" => self.inlines(list(&c[1])),
            "Link" => {
                let to = text(&c[2][0]);
                let shown = list(&c[1]);
                let dest = match to.strip_prefix('#') {
                    Some(id) => label_argument(id),
                    None => quoted(to),
                };
                self.out.word(&format!("#link({dest})"));
                let itself = matches!(shown, [one] if tag(one) == "Str" && text(&one["c"]) == to);
                if !itself {
                    self.out.open("[");
                    self.inlines(shown);
                    self.out.word("]");
                }
            }
            "Image" => {
                let mut said = quoted(text(&c[2][0]));
                // Never higher than the room it stands in (`gk-picture`, ADR 0153).
                for (key, name) in [("height", "height"), ("width", "width")] {
                    if let Some(d) = attribute(&c[0], key).and_then(dimension) {
                        said.push_str(&format!(", {name}: {d}"));
                    }
                }
                let alt = match attribute(&c[0], "alt") {
                    Some(alt) => alt.to_owned(),
                    None => {
                        let mut words = String::new();
                        plain(list(&c[1]), &mut words);
                        words
                    }
                };
                if !alt.is_empty() {
                    said.push_str(&format!(", alt: {}", quoted(&alt)));
                }
                // In a frame of a page, no higher than the frame lets it be.
                if self.roomed > 0 {
                    said.push_str(", cap: gk-room");
                }
                // In a box, without which a picture is a block of its own.
                self.out.raw(&format!("#gk-picture({said})"));
            }
            "Note" => {
                self.out.open(if self.framed > 0 { "#gk-note[" } else { "#footnote[" });
                let mark = self.out.mark();
                self.blocks(list(c));
                self.out.trim(mark);
                self.out.word("]");
            }
            _ => {}
        }
    }

    /// Words, with every sign that markup gives a meaning escaped.
    fn str(&mut self, words: &str) {
        let Some(first) = words.chars().next() else { return };
        let mut s = String::with_capacity(words.len() + 4);
        // A semicolon would end the code before it, and a full stop go on
        // with it; at the start of markup a list, a heading or a term would begin.
        if first == ';'
            || (first == '.' && words.len() > 1)
            || (self.out.at_start() && (matches!(first, '/' | '+' | '-' | '=') || numbered_marker(words)))
        {
            s.push('\\');
        }
        let mut last = '\n';
        for c in words.chars() {
            match c {
                '\u{a0}' => s.push('~'),
                '[' | ']' | '#' | '<' | '>' | '@' | '$' | '\\' | '`' | '_' | '*' | '~' | '\'' | '"' => {
                    s.push('\\');
                    s.push(c);
                }
                ':' if self.term => s.push_str("\\:"),
                // `--` is a dash, `//` begins a comment, `-?` is a hyphen that may be left out.
                '-' if last == '-' => s.push_str("\\-"),
                '/' if last == '/' => s.push_str("\\/"),
                '?' if last == '-' => s.push_str("\\?"),
                _ => s.push(c),
            }
            last = c;
        }
        self.out.word(&s);
    }
}

#[cfg(test)]
mod tests {

    use super::*;
    use serde_json::json;

    fn s(text: &str) -> Value {
        json!({"t": "Str", "c": text})
    }

    fn sp() -> Value {
        json!({"t": "Space"})
    }

    fn para(inlines: Vec<Value>) -> Value {
        json!({"t": "Para", "c": inlines})
    }

    #[test]
    fn paragraphs_stand_apart_and_nothing_begins_or_ends_with_empty_lines() {
        let out = written(&[para(vec![s("One"), sp(), s("two.")]), para(vec![]), para(vec![s("Three.")])]);
        assert_eq!(out, "One two.\n\nThree.\n");
        assert_eq!(written(&[]), "");
    }

    #[test]
    fn signs_of_markup_are_escaped_and_typographic_ones_stand_as_they_are() {
        let out = written(&[para(vec![
            s("a*b_c#d[e]<f>@g$h\\i`j~k"),
            sp(),
            s("it’s"),
            sp(),
            s("1–2—3"),
            sp(),
            s("a\u{a0}b"),
        ])]);
        assert_eq!(out, "a\\*b\\_c\\#d\\[e\\]\\<f\\>\\@g\\$h\\\\i\\`j\\~k it’s 1–2—3 a~b\n");
        let out =
            written(&[para(vec![s("'x'"), sp(), s("\"y\""), sp(), s("a--b"), sp(), s("http://x"), sp(), s("x-?")])]);
        assert_eq!(out, "\\'x\\' \\\"y\\\" a-\\-b http:/\\/x x-\\?\n");
    }

    #[test]
    fn what_would_begin_a_list_or_a_heading_is_escaped_where_markup_begins() {
        for (words, escaped) in [("-", "\\-"), ("+", "\\+"), ("=", "\\="), ("/x", "\\/x"), ("12.", "\\12.")] {
            let out = written(&[para(vec![s(words), sp(), s("x")])]);
            assert_eq!(out, format!("{escaped} x\n"));
            // In the middle of a line it is what it is.
            let out = written(&[para(vec![s("x"), sp(), s(words)])]);
            assert_eq!(out, format!("x {words}\n"));
            // In brackets it begins markup again.
            let out = written(&[para(vec![s("x"), json!({"t": "Note", "c": [para(vec![s(words)])]})])]);
            assert_eq!(out, format!("x#footnote[{escaped}]\n"));
            let out = written(&[para(vec![s("x"), sp(), json!({"t": "Emph", "c": [s(words)]})])]);
            assert_eq!(out, format!("x #emph[{escaped}]\n"));
        }
        // What would end or go on with the code before it.
        let out = written(&[para(vec![json!({"t": "Emph", "c": [s("a")]}), s(";b"), sp(), s(".c"), sp(), s(".")])]);
        assert_eq!(out, "#emph[a]\\;b \\.c .\n");
        let out = written(&[para(vec![json!({"t": "Emph", "c": [s("a")]}), s("(b)"), sp(), s("(c)")])]);
        assert_eq!(out, "#emph[a]\\(b) (c)\n");
    }

    #[test]
    fn headings_blocks_and_what_is_named() {
        let out = written(&[
            json!({"t": "RawBlock", "c": ["typst", "#metadata(\"e1\") <gk-el-e1>"]}),
            json!({"t": "Header", "c": [2, ["gk-to-e1", [], []], [s("The"), sp(), s("word")]]}),
            json!({"t": "Header", "c": [1, ["notes", ["unnumbered"], []], [s("Notes")]]}),
            json!({"t": "Div", "c": [["gk-front", [], []], [
                json!({"t": "Div", "c": [["gk-title", [], []], [para(vec![s("Wrath")])]]}),
            ]]}),
            json!({"t": "RawBlock", "c": ["latex", "\\newpage"]}),
            json!({"t": "BlockQuote", "c": [para(vec![s("Sing.")])]}),
            para(vec![s("After.")]),
        ]);
        assert_eq!(
            out,
            "#metadata(\"e1\") <gk-el-e1>\n== The word\n<gk-to-e1>\n#heading(level: 1, numbering: none)[Notes]\n<notes>\n\
             #block[\n#block[\nWrath\n\n] <gk-title>\n] <gk-front>\n#quote(block: true)[\nSing.\n]\n\nAfter.\n"
        );
    }

    #[test]
    fn words_in_their_marks_notes_links_and_pictures() {
        let out = written(&[para(vec![
            json!({"t": "Span", "c": [["gk-to-f1", [], []], []]}),
            json!({"t": "Strong", "c": [s("b")]}),
            sp(),
            json!({"t": "Span", "c": [["", [], [["lang", "el-GR"]]], [json!({"t": "Emph", "c": [s("μῆνις")]})]]}),
            json!({"t": "Note", "c": [para(vec![s("So"), sp(), s("it"), sp(), s("is.")])]}),
            sp(),
            json!({"t": "Link", "c": [["", [], []], [s("there")], ["#gk-to-f1", ""]]}),
            sp(),
            json!({"t": "Link", "c": [["", [], []], [s("https://example.org")], ["https://example.org", ""]]}),
            json!({"t": "LineBreak"}),
            json!({"t": "Code", "c": [["", [], []], "x_1"]}),
            sp(),
            json!({"t": "RawInline", "c": ["typst", "#gk-refmark(\"12\");"]}),
            sp(),
            json!({"t": "Image", "c": [["", [], [["width", "40%"]]], [s("A"), sp(), s("\"circle\"")], ["files/a.svg", ""]]}),
        ])]);
        assert_eq!(
            out,
            "\u{200B}<gk-to-f1>#strong[b] #text(lang: \"el\")[#emph[μῆνις]]#footnote[So it is.] #link(<gk-to-f1>)[there] \
             #link(\"https://example.org\") \\ `x_1` #gk-refmark(\"12\"); \
             #gk-picture(\"files/a.svg\", width: 40.0%, alt: \"A \\\"circle\\\"\")\n"
        );
    }

    #[test]
    fn lists_and_terms() {
        let plain = |w: &str| json!({"t": "Plain", "c": [s(w)]});
        let out = written(&[
            json!({"t": "BulletList", "c": [[plain("one")], [plain("two"), json!({"t": "BulletList", "c": [[plain("-")]]})]]}),
            json!({"t": "OrderedList", "c": [[3, {"t": "Decimal"}, {"t": "Period"}], [[para(vec![s("a")])], [para(vec![s("b")])]]]}),
            json!({"t": "DefinitionList", "c": [[[s("Term:"), sp(), s("one")], [[plain("What it is.")]]]]}),
        ]);
        assert_eq!(
            out,
            "- one\n- two\n  - \\-\n\n#block[\n#set enum(numbering: \"1.\", start: 3)\n+ a\n\n+ b\n]\n\n/ Term\\: one: What it is.\n"
        );
    }

    #[test]
    fn a_table_is_a_figure_of_its_kind() {
        let cell = |align: &str, w: &str| json!([["", [], []], {"t": align}, 1, 1, [{"t": "Plain", "c": [s(w)]}]]);
        let row = |cells: Vec<Value>| json!([["", [], []], cells]);
        let out = written(&[json!({"t": "Table", "c": [
            ["", [], []],
            [null, []],
            [[{"t": "AlignLeft"}, {"t": "ColWidth", "c": 0.333}], [{"t": "AlignLeft"}, {"t": "ColWidthDefault"}]],
            [["", [], []], [row(vec![cell("AlignLeft", "Poem"), cell("AlignRight", "Lines")])]],
            [[["", [], []], 0, [], [row(vec![cell("AlignLeft", "Iliad"), cell("AlignDefault", "15 693")])]]],
            [["", [], []], []],
        ]})]);
        assert_eq!(
            out,
            "#figure(\n  align(center)[#table(\n    columns: (33.3%, auto),\n    align: (left,left,),\n    \
             table.header(table.cell(align: left)[Poem], table.cell(align: right)[Lines],),\n    table.hline(),\n    \
             table.cell(align: left)[Iliad], [15 693],\n  )]\n  , kind: table\n  )\n"
        );
    }
}
