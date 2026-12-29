//! What stands in the text by itself, and where: figures, tables and
//! equations, to the left, in the middle or to the right, with the text
//! flowing around them or not, alone or beside each other.
//!
//! They are put together here, and not left to what each kind of document
//! has for figures and tables: so the words and the order are the same in all
//! of them. A caption is the paragraph that the writer wrote, kept with what it is
//! of as it is on the pages, and nothing is made beside it. Each kind of
//! document has its own means of placing, which is what most of this is.
//!
//! - **LaTeX**: `wrapfigure` and `minipage`; tables are written by Pandoc and
//!   made what they must be by `resources/pandoc/tables.lua`.
//! - **Word**: tables without lines that hold what stands together, floating
//!   where the text flows around them; what Pandoc writes is marked, and set
//!   right after (`export/word/right.rs`).
//! - **Writer**: frames and tables, likewise.

use serde_json::{Value, json};

use super::form::{Align, Caps, Hung, Stand};
use super::pandoc::{Converter, Flavour, attr, tokens};
use crate::document::{Block, Inline, Table};

/// What has a caption.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Kind {
    Figure,
    Table,
}

impl Kind {
    fn name(self) -> &'static str {
        match self {
            Kind::Figure => "figure",
            Kind::Table => "table",
        }
    }

    /// The style of its captions in a document for a word processor.
    fn caption_style(self) -> &'static str {
        match self {
            Kind::Figure => "Caption",
            Kind::Table => "Table Caption",
        }
    }
}

/// Where something stands in the document that is made.
#[derive(Debug, Clone, Copy, PartialEq)]
pub(super) struct Place {
    pub stand: Stand,
    /// The text flows around it.
    pub around: bool,
    /// It stands beside others.
    pub beside: bool,
    /// The share of the width of the text that it has, where it has one:
    /// with the text flowing around it, and beside others.
    pub share: f64,
}

/// The parts of something that stands by itself: what is said of it over
/// it, the thing, and what is said of it under it.
#[derive(Debug, Default)]
pub(super) struct Parts {
    pub above: Vec<Value>,
    pub body: Vec<Value>,
    pub below: Vec<Value>,
}

impl Parts {
    fn all(self) -> Vec<Value> {
        let mut out = self.above;
        out.extend(self.body);
        out.extend(self.below);
        out
    }
}

fn word(stand: Stand) -> &'static str {
    match stand {
        Stand::Left => "left",
        Stand::Center => "center",
        Stand::Right => "right",
    }
}

fn raw(format: &str, text: impl Into<String>) -> Value {
    json!({"t": "RawBlock", "c": [format, text.into()]})
}

fn styled(style: &str, blocks: Vec<Value>) -> Value {
    json!({"t": "Div", "c": [["", [], [["custom-style", style]]], blocks]})
}

fn classed(classes: &[&str], blocks: Vec<Value>) -> Value {
    json!({"t": "Div", "c": [["", classes, []], blocks]})
}

/// A measure in the twentieths of a point that Word counts in.
fn twips(points: f64) -> i64 {
    (points * 20.0).round() as i64
}

/// A measure in inches, as Writer has them.
fn inches(points: f64) -> String {
    format!("{:.4}in", points / 72.0)
}

/// The gap between things that stand beside each other, as a share of the width of the text.
const GAP: f64 = 0.04;

impl Converter<'_> {
    fn hung(&self, kind: Kind) -> &Hung {
        match kind {
            Kind::Figure => &self.extras.form.figures,
            Kind::Table => &self.extras.form.tables,
        }
    }

    /// Where something stands: as is said of it, and as the design has it
    /// where nothing is said. The text flows around what stands at a side.
    pub(super) fn place(&self, kind: Option<Kind>, stand: Option<Stand>, wrap: Option<bool>, share: f64) -> Place {
        let (usual, around) = match kind {
            Some(kind) => {
                let hung = self.hung(kind);
                (hung.stand, hung.around)
            }
            None => (self.extras.form.equations, false),
        };
        let stand = stand.unwrap_or(usual);
        let around = kind.is_some() && wrap.unwrap_or(around) && stand != Stand::Center;
        Place { stand, around, beside: false, share: share.clamp(0.1, 1.0) }
    }

    /// For LaTeX: what ends the flowing of text around something that
    /// stands before, where something stands apart. Without it, what
    /// follows a figure at a side too closely is made as narrow as the text
    /// beside the figure.
    fn apart(&self) -> &'static str {
        if self.extras.flows { "\\WFclear\n" } else { "" }
    }

    /// The paragraphs that stand together with things, each with these: the thing, from the first of those before it, up to
    /// the place after the last of those after it. As the pages have it (`crates/pages/src/read/kept.rs`): right after a
    /// thing those go along that keep with what is before them, and right before it those that keep with what comes
    /// next; before one that stands in line with the text only captions do.
    pub(super) fn kept(&self, list: &[Block]) -> Vec<(usize, usize, usize)> {
        let mut out: Vec<(usize, usize, usize)> = Vec::new();
        for i in (0..list.len()).filter(|&i| is_thing(&list[i])) {
            let to = (i + 1..list.len()).find(|&n| !self.keeps(&list[n], false)).unwrap_or(list.len());
            let free = out.last().map_or(0, |last| last.2);
            let before = |n: &usize| self.keeps(&list[*n], true);
            let from = (free..i).rev().take_while(before).last().unwrap_or(i);
            let in_line = match &list[i] {
                Block::Figure { align, wrap, .. } => !self.place(Some(Kind::Figure), *align, *wrap, 1.0).around,
                Block::Table(table) => !self.place(Some(Kind::Table), table.align, table.wrap, 1.0).around,
                _ => true,
            };
            let is_caption = |n: &usize| self.caption_kind(&list[*n]).is_some() || self.is_draft(&list[*n]);
            let from = if in_line { (from..i).rev().take_while(is_caption).last().unwrap_or(i) } else { from };
            out.push((i, from, to));
        }
        out
    }

    /// The same of what stands in a row: every paragraph there is of one of the things, of the one before it, or of the next
    /// where it keeps with that.
    fn beside_in_row(&self, items: &[Block]) -> Vec<(usize, usize, usize)> {
        let things: Vec<usize> = (0..items.len()).filter(|&i| is_thing(&items[i])).collect();
        let mut from = 0;
        let mut out = Vec::new();
        for (k, &i) in things.iter().enumerate() {
            let mut to = things.get(k + 1).copied().unwrap_or(items.len());
            while k + 1 < things.len() && to > i + 1 && self.keeps(&items[to - 1], true) {
                to -= 1;
            }
            out.push((i, from, to));
            from = to;
        }
        out
    }

    /// A paragraph keeps with what comes next, or with what is before it. A note to oneself stands between no two.
    fn keeps(&self, block: &Block, next: bool) -> bool {
        let Block::Paragraph { name, .. } = block else { return false };
        let set = self.extras.kind(name).map(|kind| &kind.set);
        self.is_draft(block) || set.is_some_and(|set| if next { set.with_next } else { set.with_before })
    }

    fn is_draft(&self, block: &Block) -> bool {
        matches!(block, Block::Paragraph { name, .. } if self.extras.kind(name).is_some_and(|kind| kind.unprinted))
    }

    /// The kind of a paragraph that is a caption; nothing of any other.
    fn caption_kind(&self, block: &Block) -> Option<&super::form::Kind> {
        let Block::Paragraph { name, .. } = block else { return None };
        self.extras.kind(name).filter(|kind| kind.is_caption())
    }

    /// The paragraphs that stand with a thing, as the writer wrote them: a caption in the style of its kind, at the side that
    /// the thing stands at by itself; and any other as it is anywhere.
    fn with_it(&self, of: Kind, list: &[Block], place: Place) -> Vec<Value> {
        let mut out = Vec::new();
        for block in list {
            match (self.caption_kind(block), block) {
                (Some(kind), Block::Paragraph { content, short, .. }) => {
                    out.extend(self.caption(of, kind, content, short.as_deref(), place));
                }
                _ => self.paragraphs(std::slice::from_ref(block), false, &mut out),
            }
        }
        out
    }

    /// A caption, as it is written.
    ///
    /// What stands at a side by itself has it at that side; in the middle, within a frame and in a row, it is set as the
    /// design says.
    fn caption(
        &self,
        of: Kind,
        kind: &super::form::Kind,
        content: &[Inline],
        short: Option<&str>,
        place: Place,
    ) -> Vec<Value> {
        let x = &self.extras;
        let mut words = self.lined_in(content, 0, Some(""));
        if words.is_empty() {
            return words;
        }
        let set = &kind.set;
        let side = match place.stand {
            Stand::Left if !place.around && !place.beside => Some((Align::Start, " Left")),
            Stand::Right if !place.around && !place.beside => Some((Align::End, " Right")),
            _ => None,
        };
        if x.flavour == Flavour::Latex || !x.classes && x.flavour == Flavour::Plain {
            // Where no style can say it, it is set so.
            if set.caps == Caps::Upper {
                super::pandoc::upper(&mut words);
            }
            if x.flavour == Flavour::Plain {
                words = super::pandoc::looked(words, set);
            }
        }
        words.splice(0..0, self.listed(content, short));
        let line = json!({"t": "Para", "c": words});
        match x.flavour {
            Flavour::Latex => {
                let usual = if of == Kind::Figure { "Figure Caption" } else { "Table Caption" };
                let (open, close) = super::latex::around(if kind.own { kind.style.as_str() } else { usual });
                // At a side it stands at that side.
                let at = match side {
                    Some((Align::End, _)) if set.align != Align::End => "\\raggedleft",
                    Some((Align::Start, _)) if !matches!(set.align, Align::Start | Align::Justified) => "\\raggedright",
                    _ => "",
                };
                vec![raw("latex", format!("{open}{at}")), line, raw("latex", close)]
            }
            Flavour::Docx | Flavour::Odt => {
                vec![styled(&format!("{}{}", kind.style, side.map(|s| s.1).unwrap_or_default()), vec![line])]
            }
            Flavour::Plain => vec![classed(&[&format!("gk-{}-caption", of.name())], vec![line])],
        }
    }

    /// The parts in their order: what stands with a thing over it and under it, as it was written, or all of it over it or
    /// under it where the design says so.
    fn parts(&self, kind: Kind, body: Vec<Value>, (before, after): (&[Block], &[Block]), place: Place) -> Parts {
        let (before, after) = (self.with_it(kind, before, place), self.with_it(kind, after, place));
        if self.hung(kind).caption_over {
            Parts { above: [before, after].concat(), body, below: Vec::new() }
        } else if place.around {
            Parts { above: Vec::new(), body, below: [before, after].concat() }
        } else {
            Parts { above: before, body, below: after }
        }
    }

    /// The width that a picture is given in what is written: the part it has
    /// of what it stands in. In Word it is said in points, as Pandoc makes no
    /// picture larger than it is by itself where a part of the width is asked for.
    fn width_shown(&self, width: f64, place: Place) -> String {
        match self.extras.flavour {
            Flavour::Docx => {
                let within = place.around || place.beside;
                let room = self.extras.form.page.column_width() * if within { place.share } else { 1.0 };
                // What holds it has some room of its own at each side (the style `Layout` of `export/word/`).
                let room = if within { room - 2.0 * super::word::LAYOUT_SIDES } else { room };
                format!("{:.2}pt", room * width.clamp(0.02, 1.0))
            }
            _ => format!("{:.0}%", width.clamp(0.02, 1.0) * 100.0),
        }
    }

    /// A picture with what stands with it.
    #[allow(clippy::too_many_arguments)]
    pub(super) fn figure(
        &self,
        id: &str,
        file: &str,
        extension: &str,
        name: &str,
        alt: &str,
        place: Place,
        width: f64,
        kept: (&[Block], &[Block]),
    ) -> Parts {
        let x = &self.extras;

        // A drawing is a PDF beside a LaTeX file, which shows that by itself.
        let stored = crate::document::Document::figure_file_name(file, extension, x.flavour == Flavour::Latex);
        let safe = file.len() == 64 && file.chars().all(|c| c.is_ascii_hexdigit());
        let mut shown: Vec<Value> = x.anchor(id).into_iter().collect();
        if safe && x.present.contains(&stored) {
            let mut described = Vec::new();
            tokens(alt.trim(), &mut described);
            // With the text flowing around it, the picture is as wide as the room it is given.
            let of = if place.around { 1.0 } else { width };
            let width = self.width_shown(of, place);
            let source = if x.files.is_empty() { stored } else { format!("{}/{stored}", x.files) };
            shown.push(json!({"t": "Image", "c": [["", [], [["width", width]]], described, [source, ""]]}));
        } else {
            let unnamed = crate::document::term(self.language, "document-the-file");
            let said = if name.trim().is_empty() { unnamed.as_str() } else { name.trim() };
            x.absent.borrow_mut().push(said.to_owned());
            tokens(
                &crate::document::term(self.language, "document-picture-not-here").replacen("{}", said, 1),
                &mut shown,
            );
        };
        let picture = json!({"t": "Para", "c": shown});
        let body = match x.flavour {
            Flavour::Docx | Flavour::Odt => {
                let style = match (place.stand, place.around || place.beside) {
                    (_, true) | (Stand::Center, _) => "Figure",
                    (Stand::Left, _) => "Figure Left",
                    (Stand::Right, _) => "Figure Right",
                };
                vec![styled(style, vec![picture])]
            }
            _ => vec![picture],
        };
        self.parts(Kind::Figure, body, kept, place)
    }

    /// A table with what stands with it.
    pub(super) fn table(&self, table: &Table, place: Place, kept: (&[Block], &[Block])) -> Parts {
        let x = &self.extras;
        let within = place.around || place.beside;
        // The table is as wide as it was said to be, or as it needs to be;
        // and no wider than the room it has.
        let room = if within { place.share } else { 1.0 };
        let inner = self.pandoc_table(table, room);
        let mut body = Vec::new();
        match x.flavour {
            Flavour::Latex => body.push(json!({"t": "Div", "c": [
                ["", ["gk-tabular"], [
                    ["stand", word(place.stand)],
                    ["kind", if within { "fixed" } else { "long" }],
                    ["lines", ruled_lines(&x.form.ruled)],
                    ["head", x.form.ruled.head_ground.as_deref().unwrap_or("").trim_start_matches('#')],
                    ["other", x.form.ruled.other_ground.as_deref().unwrap_or("").trim_start_matches('#')],
                ]],
                [inner],
            ]})),
            Flavour::Docx => {
                body.push(raw("openxml", format!("<!--gk:table stand={} within={}-->", word(place.stand), within)));
                body.push(inner);
                // A table of a word processor has no room after it of its own.
                body.push(raw("openxml", AFTER_TABLE_WORD));
            }
            Flavour::Odt => {
                body.push(raw(
                    "opendocument",
                    format!("<!--gk:table stand={} within={}-->", word(place.stand), within),
                ));
                body.push(inner);
                body.push(raw("opendocument", "<text:p text:style-name=\"GkAfterTable\"/>"));
            }
            Flavour::Plain => body.push(inner),
        }
        let mut parts = self.parts(Kind::Table, body, kept, place);
        // Its place, for what points to it, is in what is said over it; where nothing is, in a line before it.
        if let Some(anchor) = x.anchor(&table.id) {
            let over = if parts.above.is_empty() { &mut parts.body } else { &mut parts.above };
            super::pandoc::put_first(over, anchor);
        }
        parts
    }

    /// A table as Pandoc has tables: its rows and cells, without what is
    /// said of it. `room` is the share of the width of the text it may take.
    fn pandoc_table(&self, table: &Table, room: f64) -> Value {
        let columns = table.columns().max(1);
        // Where a style of the cells of a head says it, their words do not.
        let latex = self.extras.flavour == Flavour::Latex;
        let bold = self.extras.form.ruled.head_cell.bold && !self.extras.classes && !latex;
        // A word processor makes a table as wide as the page unless it is
        // told how wide the columns are; and an image is as wide as its column.
        let told = matches!(self.extras.flavour, Flavour::Docx | Flavour::Odt) || table.has_images();
        let form = &self.extras.form;
        // A letter is some half of its size wide.
        let letter = form.ruled.cell.size.max(1.0) * 0.48;
        let (letters, beside) = (form.page.column_width() / letter, 2.0 * form.ruled.cell_sides / letter);
        let mut widths = table.widths(room, letters, beside, told);
        let shares = widths.clone();
        // Where a width is a share of what the table stands in, and not of
        // the text, it is that share which is said.
        if room < 1.0 {
            for w in widths.iter_mut() {
                *w = ((*w / room) * 1000.0).round() / 1000.0;
            }
        }
        let cell = |c: &crate::document::Cell, at: usize| -> Value {
            let mut inner = Vec::new();
            let is_image = |b: &Block| matches!(b, Block::Figure { .. });
            for run in c.content.chunk_by(|a, b| !is_image(a) && !is_image(b)) {
                match self.in_cell(&run[0], || shares.iter().skip(at).take(c.colspan.max(1).into()).sum()) {
                    Some(image) => inner.extend(image.all()),
                    None => self.blocks(run, &mut inner),
                }
            }
            // One paragraph alone is a line, and takes no room around it.
            if inner.len() == 1 && inner[0]["t"] == "Para" {
                inner[0]["t"] = json!("Plain");
            }
            if c.header && bold {
                for block in inner.iter_mut() {
                    if block["t"] == "Plain" || block["t"] == "Para" {
                        block["c"] = json!([{"t": "Strong", "c": block["c"].take()}]);
                    }
                }
            }
            if c.header && latex {
                for block in inner.iter_mut().filter(|block| block["t"] == "Plain" || block["t"] == "Para") {
                    let tex = |tex: &str| json!({"t": "RawInline", "c": ["latex", tex]});
                    let mut words = vec![tex("\\tablehead{")];
                    words.extend(block["c"].as_array().cloned().unwrap_or_default());
                    words.push(tex("}"));
                    block["c"] = Value::Array(words);
                }
            }
            let align = align_of(c.align);
            json!([attr(), {"t": align}, c.rowspan.max(1), c.colspan.max(1), inner])
        };
        let row = |cells: &Vec<crate::document::Cell>| -> Value {
            let mut at = 0;
            let cells = cells.iter().map(|c| {
                let begins = at;
                at += usize::from(c.colspan.max(1));
                cell(c, begins)
            });
            json!([attr(), cells.collect::<Vec<_>>()])
        };
        let head = table.heading_rows();
        let body = &table.rows[head..];
        // The columns at the left that are headings of their rows.
        let mut stub = 0usize;
        while stub < columns
            && !body.is_empty()
            && body.iter().all(|r| {
                let mut at = 0usize;
                r.iter().any(|c| {
                    let here = at == stub && c.header;
                    at += c.colspan.max(1) as usize;
                    here
                })
            })
        {
            stub += 1;
        }
        // Where the columns stand is said of each: what is left to the
        // document would follow where the table stands.
        let specs: Vec<Value> = (0..columns)
            .map(|i| {
                // LaTeX knows where a column stands, and nothing of a cell by itself.
                let stands = if latex { align_of(column_stands(table, i)) } else { "AlignLeft" };
                match widths.get(i) {
                    Some(w) => json!([{"t": stands}, {"t": "ColWidth", "c": w}]),
                    None => json!([{"t": stands}, {"t": "ColWidthDefault"}]),
                }
            })
            .collect();
        json!({"t": "Table", "c": [
            attr(),
            [null, []],
            specs,
            [attr(), table.rows[..head].iter().map(row).collect::<Vec<_>>()],
            [[attr(), stub.min(columns.saturating_sub(1)), [], body.iter().map(row).collect::<Vec<_>>()]],
            [attr(), []],
        ]})
    }

    /// An image in a cell that has so much of the width of the text: it stands there, whatever is said of the others.
    fn in_cell(&self, block: &Block, share: impl FnOnce() -> f64) -> Option<Parts> {
        if !matches!(block, Block::Figure { .. }) {
            return None;
        }
        self.item(block, Some(share()), (&[], &[])).map(|(_, parts, _)| parts)
    }

    /// Mathematics on a line of its own, with its number beside it, which is written after it.
    pub(super) fn equation(&self, id: &str, tex: &str, place: Place, number: Option<&str>) -> Vec<Value> {
        let mut out = Vec::new();
        let tex = tex.trim();
        if tex.is_empty() {
            return out;
        }
        let x = &self.extras;
        let tex = &*self.formula(tex);
        // Its place, for what points to it, is in the paragraph the equation stands in, since a
        // paragraph of its own would be a line of its own.
        let anchor = x.anchor(id);
        let name = anchor.as_ref().and_then(|p| p["c"][0][0].as_str()).map(str::to_owned);
        // Beside others, an equation stands in the middle of its room.
        let stand = if place.beside { Stand::Center } else { place.stand };
        let math = |tex: &str, with: Option<Value>| {
            let mut inner: Vec<Value> = with.into_iter().collect();
            inner.push(json!({"t": "Math", "c": [{"t": "DisplayMath"}, tex]}));
            json!({"t": "Para", "c": inner})
        };
        // Where an equation cannot be given a number, the number is part of it.
        let with_number = |tex: &str| match number {
            Some(n) => format!("{tex} \\qquad \\text{{{}}}", n.replace('\\', "").replace(['{', '}'], "")),
            None => tex.to_owned(),
        };
        match x.flavour {
            Flavour::Latex => {
                let label =
                    name.as_ref().map(|n| format!("\\protect\\phantomsection\\label{{{n}}}%\n")).unwrap_or_default();
                let tag = number.map(|n| format!("\n\\tag*{{{}}}", super::latex::escape(n))).unwrap_or_default();
                let set = match stand {
                    Stand::Center if number.is_none() => {
                        out.push(math(tex, anchor));
                        return out;
                    }
                    Stand::Center => format!("{label}\\begin{{equation*}}\n{tex}{tag}\n\\end{{equation*}}"),
                    // Set from the margin, a little in; or to the other margin.
                    Stand::Left => {
                        format!("{label}\\begin{{flalign*}}\n\\hspace{{2em}} & {{{tex}}} &&{tag}\n\\end{{flalign*}}")
                    }
                    Stand::Right => format!("{label}\\begin{{flalign*}}\n&& {{{tex}}} &{tag}\n\\end{{flalign*}}"),
                };
                out.push(raw("latex", set));
            }
            Flavour::Docx | Flavour::Odt => {
                let format = if x.flavour == Flavour::Docx { "openxml" } else { "opendocument" };
                if stand != Stand::Center {
                    // Pandoc sets equations in the middle: what it writes is marked, and set right after.
                    out.push(raw(format, format!("<!--gk:equation stand={}-->", word(stand))));
                }
                out.push(math(&with_number(tex), anchor));
            }
            // Markdown says nothing of where it stands.
            Flavour::Plain if !x.classes => out.push(math(&with_number(tex), anchor)),
            Flavour::Plain => {
                let line = math(&with_number(tex), anchor);
                out.push(match stand {
                    Stand::Center => line,
                    side => classed(&["gk-equation", &format!("gk-{}", word(side))], vec![line]),
                });
            }
        }
        out
    }

    /// What stands by itself, where it stands.
    fn stand(&self, kind: Kind, parts: Parts, place: Place) -> Vec<Value> {
        let x = &self.extras;
        let name = kind.name();
        if place.beside {
            // Beside others: the row places it.
            return parts.all();
        }
        let share = place.share;
        match x.flavour {
            Flavour::Latex if place.around => {
                let side = if place.stand == Stand::Left { "l" } else { "r" };
                // What the text flows around does not move to where there is room,
                // as other figures do: near the foot of a page it is begun on the next.
                let mut out = vec![raw(
                    "latex",
                    format!(
                        "\\needspace{{9\\baselineskip}}\n\\begin{{wrapfigure}}{{{side}}}{{{share:.3}\\linewidth}}\n\\centering\\vspace{{-0.6\\baselineskip}}"
                    ),
                )];
                out.extend(parts.all());
                out.push(raw("latex", "\\end{wrapfigure}"));
                out
            }
            Flavour::Latex => {
                let side = match place.stand {
                    Stand::Left => "\\raggedright",
                    Stand::Center => "\\centering",
                    Stand::Right => "\\raggedleft",
                };
                match kind {
                    Kind::Figure => {
                        let mut out = vec![raw("latex", format!("{}\\begin{{figure}}[H]\n{side}", self.apart()))];
                        out.extend(parts.all());
                        out.push(raw("latex", "\\end{figure}"));
                        out
                    }
                    // A table may go over several pages, and stands in nothing.
                    Kind::Table => {
                        let hung = &x.form.tables;
                        let room = |points: f64| format!("\\par\\addvspace{{{}}}", super::latex::bp(points));
                        // What is said over it stands on its page, with the first rows.
                        let keep = if hung.caption_over { "\\needspace{5\\baselineskip}" } else { "" };
                        let mut out = vec![raw("latex", format!("{}{}{keep}", self.apart(), room(hung.before)))];
                        out.extend(parts.all());
                        out.push(raw("latex", room(hung.after)));
                        out
                    }
                }
            }
            Flavour::Docx if place.around => {
                let width = twips(x.form.page.column_width() * share);
                let mut out = vec![raw(
                    "openxml",
                    format!(
                        "<w:tbl><w:tblPr><w:tblStyle w:val=\"Layout\"/>\
                         <w:tblpPr w:leftFromText=\"{gap}\" w:rightFromText=\"{gap}\" w:topFromText=\"0\" w:bottomFromText=\"113\" \
                         w:vertAnchor=\"text\" w:horzAnchor=\"margin\" w:tblpXSpec=\"{side}\" w:tblpY=\"57\"/>\
                         <w:tblOverlap w:val=\"never\"/><w:tblW w:w=\"{width}\" w:type=\"dxa\"/><w:tblLayout w:type=\"fixed\"/>\
                         <w:tblLook w:firstRow=\"0\" w:lastRow=\"0\" w:firstColumn=\"0\" w:lastColumn=\"0\" w:noHBand=\"1\" w:noVBand=\"1\" w:val=\"0600\"/>\
                         </w:tblPr><w:tblGrid><w:gridCol w:w=\"{width}\"/></w:tblGrid>\
                         <w:tr><w:tc><w:tcPr><w:tcW w:w=\"{width}\" w:type=\"dxa\"/></w:tcPr>",
                        gap = 227,
                        side = word(place.stand),
                    ),
                )];
                out.extend(parts.all());
                // A cell ends with a paragraph, which is given no room.
                out.push(raw("openxml", format!("{END_OF_CELL}</w:tc></w:tr></w:tbl>")));
                out
            }
            Flavour::Odt if place.around => {
                x.frames.set(x.frames.get() + 1);
                let mut out = vec![raw(
                    "opendocument",
                    format!(
                        "<text:p text:style-name=\"GkAnchor\"><draw:frame draw:style-name=\"GkAround{side}\" draw:name=\"gk-frame-{n}\" \
                         text:anchor-type=\"paragraph\" svg:width=\"{width}\" draw:z-index=\"0\"><draw:text-box fo:min-height=\"0.2in\">",
                        side = if place.stand == Stand::Left { "Left" } else { "Right" },
                        n = x.frames.get(),
                        width = inches(x.form.page.column_width() * share),
                    ),
                )];
                out.extend(parts.all());
                out.push(raw("opendocument", "</draw:text-box></draw:frame></text:p>"));
                out
            }
            Flavour::Docx | Flavour::Odt => parts.all(),
            // Markdown says nothing of where it stands, or how wide it is.
            Flavour::Plain if !x.classes => parts.all(),
            Flavour::Plain => {
                let side = format!("gk-{}", word(place.stand));
                let mut classes = vec![format!("gk-{name}"), side];
                if place.around {
                    classes.push("gk-around".into());
                }
                let classes: Vec<&str> = classes.iter().map(String::as_str).collect();
                vec![json!({"t": "Div", "c": [
                    ["", classes, [["style", format!("--gk-share: {:.0}%", share * 100.0)]]],
                    parts.all(),
                ]})]
            }
        }
    }

    /// Things that stand beside each other. What is said of them stands in
    /// a line over them or under them, and the things themselves with
    /// their feet on one line.
    pub(super) fn row(&self, items: Vec<Parts>) -> Vec<Value> {
        let x = &self.extras;
        let n = items.len();
        if n == 0 {
            return Vec::new();
        }
        if x.flavour == Flavour::Plain && !x.classes {
            // Markdown has no beside: each after the one before it, with what is said of it.
            return items.into_iter().flat_map(Parts::all).collect();
        }
        let share = share_beside(n);
        let lines: [Vec<&Vec<Value>>; 3] = [
            items.iter().map(|p| &p.above).collect(),
            items.iter().map(|p| &p.body).collect(),
            items.iter().map(|p| &p.below).collect(),
        ];
        // What stands over is set on its foot, what stands under on its head.
        let kinds = ["above", "body", "below"];
        let used: Vec<usize> = (0..3).filter(|&i| lines[i].iter().any(|c| !c.is_empty())).collect();
        let mut out = Vec::new();
        match x.flavour {
            Flavour::Latex => {
                // Pandoc parts the blocks it writes by empty lines, and an
                // empty line between two of these would end the line they
                // stand on: where one ends, the next begins in the same breath.
                let mut open = format!(
                    "{}\\par\\addvspace{{\\bigskipamount}}{{\\setlength{{\\parindent}}{{0pt}}%\n",
                    self.apart()
                );
                for (at, &i) in used.iter().enumerate() {
                    let foot = if i == 2 { "t" } else { "b" };
                    if at > 0 {
                        // The lines of a row stay on one page.
                        open.push_str("\\par\\nopagebreak\\nointerlineskip\\vspace{0.5em}%\n");
                    }
                    for (j, cell) in lines[i].iter().enumerate() {
                        open.push_str(&format!(
                            "{}\\begin{{minipage}}[{foot}]{{{share:.4}\\linewidth}}\\centering",
                            if j == 0 { "\\noindent" } else { "\\hfill" }
                        ));
                        out.push(raw("latex", std::mem::take(&mut open)));
                        out.extend((*cell).clone());
                        if cell.is_empty() {
                            out.push(raw("latex", "\\mbox{}"));
                        }
                        open.push_str("\\end{minipage}%\n");
                    }
                }
                open.push_str("\\par}\\addvspace{\\bigskipamount}");
                out.push(raw("latex", open));
            }
            Flavour::Docx => {
                let whole = twips(x.form.page.column_width());
                let each = whole / n as i64;
                let columns: String = (0..n).map(|_| format!("<w:gridCol w:w=\"{each}\"/>")).collect();
                out.push(raw(
                    "openxml",
                    format!(
                        "<w:tbl><w:tblPr><w:tblStyle w:val=\"Layout\"/><w:tblW w:w=\"{whole}\" w:type=\"dxa\"/><w:jc w:val=\"center\"/>\
                         <w:tblLayout w:type=\"fixed\"/><w:tblLook w:firstRow=\"0\" w:lastRow=\"0\" w:firstColumn=\"0\" w:lastColumn=\"0\" \
                         w:noHBand=\"1\" w:noVBand=\"1\" w:val=\"0600\"/></w:tblPr><w:tblGrid>{columns}</w:tblGrid>"
                    ),
                ));
                for &i in &used {
                    let foot = if i == 2 { "top" } else { "bottom" };
                    out.push(raw("openxml", "<w:tr><w:trPr><w:cantSplit/></w:trPr>"));
                    for cell in &lines[i] {
                        out.push(raw(
                            "openxml",
                            format!(
                                "<w:tc><w:tcPr><w:tcW w:w=\"{each}\" w:type=\"dxa\"/><w:vAlign w:val=\"{foot}\"/></w:tcPr>"
                            ),
                        ));
                        out.extend((*cell).clone());
                        out.push(raw("openxml", format!("{END_OF_CELL}</w:tc>")));
                    }
                    out.push(raw("openxml", "</w:tr>"));
                }
                out.push(raw("openxml", "</w:tbl>"));
            }
            Flavour::Odt => {
                x.frames.set(x.frames.get() + 1);
                out.push(raw(
                    "opendocument",
                    format!(
                        "<table:table table:name=\"GkRow{}\" table:style-name=\"GkRow\">\
                         <table:table-column table:style-name=\"GkRowColumn\" table:number-columns-repeated=\"{n}\"/>",
                        x.frames.get()
                    ),
                ));
                for &i in &used {
                    let style = if i == 2 { "GkRowCellTop" } else { "GkRowCellBottom" };
                    out.push(raw("opendocument", "<table:table-row table:style-name=\"GkRowRow\">"));
                    for cell in &lines[i] {
                        out.push(raw(
                            "opendocument",
                            format!("<table:table-cell table:style-name=\"{style}\" office:value-type=\"string\">"),
                        ));
                        out.extend((*cell).clone());
                        if cell.is_empty() {
                            out.push(raw("opendocument", "<text:p text:style-name=\"GkAnchor\"/>"));
                        }
                        out.push(raw("opendocument", "</table:table-cell>"));
                    }
                    out.push(raw("opendocument", "</table:table-row>"));
                }
                out.push(raw("opendocument", "</table:table>"));
            }
            Flavour::Plain => {
                let mut cells = Vec::new();
                for &i in &used {
                    for cell in &lines[i] {
                        cells.push(classed(&["gk-cell", &format!("gk-{}", kinds[i])], (*cell).clone()));
                    }
                }
                out.push(json!({"t": "Div", "c": [
                    ["", ["gk-row"], [["style", format!("--gk-columns: {n}")]]],
                    cells,
                ]}));
            }
        }
        out
    }

    /// A line in the text that says where something belongs that stands at
    /// the end of the document: by what it is called, or by the name of its file.
    fn belongs_here(&self, kind: Kind, block: &Block) -> Vec<Value> {
        let mut line = Vec::new();
        let here = crate::document::term(self.language, "document-about-here");
        let (before, after) = here.split_once("{}").unwrap_or(("[", "]"));
        tokens(before, &mut line);
        let written = self.extras.form.things.get(thing_id(block)).filter(|written| !written.number.is_empty());
        match (written, block) {
            (Some(written), _) => tokens(&written.called.trim().replace(' ', "\u{a0}"), &mut line),
            (None, Block::Figure { name, .. }) if !name.trim().is_empty() => tokens(name.trim(), &mut line),
            _ => {
                let of_its_kind = if kind == Kind::Figure { "document-the-figure" } else { "document-the-table" };
                tokens(&crate::document::term(self.language, of_its_kind), &mut line);
            }
        }
        tokens(after, &mut line);
        let line = json!({"t": "Para", "c": line});
        match self.extras.flavour {
            Flavour::Latex => vec![raw("latex", "\\begin{center}"), line, raw("latex", "\\end{center}")],
            Flavour::Docx | Flavour::Odt => vec![styled(kind.caption_style(), vec![line])],
            Flavour::Plain => vec![classed(&[&format!("gk-{}-caption", kind.name())], vec![line])],
        }
    }

    /// The number of a formula where it stands beside it: what is written after it, where that is a line of words, and
    /// numbers among them, and nothing more.
    fn beside_formula(&self, after: &[Block]) -> Option<String> {
        let first = after.iter().find(|block| !self.is_draft(block)).filter(|block| self.caption_kind(block).is_some());
        let Some(Block::Paragraph { content, .. }) = first else { return None };
        let is_plain =
            |inline: &Inline| matches!(inline, Inline::Text { .. } | Inline::Field { .. } | Inline::LineMark { .. });
        let said = content.iter().all(is_plain).then(|| self.plainly(content))?;
        let said = said.trim();
        (!said.is_empty()).then(|| said.to_owned())
    }

    /// What one block is made of, when it is a figure, a table or an
    /// equation, with the paragraphs that stand with it before it and after it: its parts, and what is needed to place it.
    fn item(&self, block: &Block, beside: Option<f64>, kept: (&[Block], &[Block])) -> Option<Item> {
        let within = |mut place: Place| {
            if let Some(share) = beside {
                place.beside = true;
                place.around = false;
                place.share = share;
            }
            place
        };
        match block {
            Block::Figure { id, file, extension, name, alt, width, align, wrap } => {
                let width = f64::from((*width).clamp(5, 100)) / 100.0;
                // With the text flowing around it, a figure is no wider than leaves room for the text.
                let place = within(self.place(Some(Kind::Figure), *align, *wrap, width.min(0.6)));
                Some((Some(Kind::Figure), self.figure(id, file, extension, name, alt, place, width, kept), place))
            }
            Block::Table(table) => {
                let share = if table.width > 0 { f64::from(table.width.min(100)) / 100.0 } else { 0.45 };
                let place = within(self.place(Some(Kind::Table), table.align, table.wrap, share.min(0.7)));
                Some((Some(Kind::Table), self.table(table, place, kept), place))
            }
            Block::Equation { id, tex, align, .. } => {
                let place = within(self.place(None, *align, None, 1.0));
                let (mut above, mut below) = (Vec::new(), Vec::new());
                self.blocks(kept.0, &mut above);
                let number = self.beside_formula(kept.1);
                // What is beside it is not under it too.
                let used =
                    number.as_ref().and_then(|_| kept.1.iter().position(|block| self.caption_kind(block).is_some()));
                self.blocks(&kept.1[used.map_or(0, |n| n + 1)..], &mut below);
                let body = self.equation(id, tex, place, number.as_deref());
                if body.is_empty() && above.is_empty() && below.is_empty() {
                    return None;
                }
                Some((None, Parts { above, body, below }, place))
            }
            _ => None,
        }
    }

    /// Whether what is of this kind stands at the end of the document.
    fn at_end(&self, kind: Option<Kind>) -> bool {
        kind.is_some_and(|k| self.hung(k).gathered)
    }

    /// A figure, a table or an equation in the text, or a row of them, with the paragraphs that stand with it before it and
    /// after it.
    pub(super) fn set_off(&self, block: &Block, kept: (&[Block], &[Block]), out: &mut Vec<Value>) {
        let x = &self.extras;
        if let Block::Row { items } = block {
            let of_row = self.beside_in_row(items);
            let with = |&(i, from, to): &(usize, usize, usize)| (&items[i], (&items[from..i], &items[i + 1..to]));
            let apart = of_row.iter().any(|of| match with(of).0 {
                Block::Figure { .. } => self.at_end(Some(Kind::Figure)),
                Block::Table(_) => self.at_end(Some(Kind::Table)),
                _ => false,
            });
            self.blocks(kept.0, out);
            // Where some of them stand at the end of the document, each is by itself.
            if apart || of_row.len() < 2 {
                of_row.iter().map(with).for_each(|(thing, kept)| self.set_off(thing, kept, out));
            } else {
                let share = share_beside(of_row.len());
                let parts = of_row.iter().map(with).filter_map(|(thing, kept)| self.item(thing, Some(share), kept));
                out.extend(self.row(parts.map(|(_, parts, _)| parts).collect()));
            }
            self.blocks(kept.1, out);
            return;
        }
        let Some((kind, parts, place)) = self.item(block, None, kept) else { return };
        match kind {
            Some(kind) if self.at_end(Some(kind)) => {
                out.extend(self.belongs_here(kind, block));
                // At the end they stand one under the other, where the design has them.
                let alone = Place { around: false, ..place };
                let whole = self.stand(kind, parts, alone);
                match kind {
                    Kind::Figure => x.held.borrow_mut().extend(whole),
                    Kind::Table => x.held_tables.borrow_mut().extend(whole),
                }
            }
            Some(kind) => out.extend(self.stand(kind, parts, place)),
            None => out.extend(parts.all()),
        }
    }
}

/// What a figure, a table or an equation is made of: its kind, where that is one with a style of its captions; its parts;
/// and where it stands.
type Item = (Option<Kind>, Parts, Place);

/// What paragraphs can stand with.
pub(super) fn is_thing(block: &Block) -> bool {
    match block {
        Block::Figure { .. } | Block::Table(_) | Block::Row { .. } => true,
        Block::Equation { tex, .. } => !tex.trim().is_empty(),
        Block::Paragraph { .. } | Block::Break { .. } | Block::Parallel { .. } => false,
    }
}

/// The id of a figure or a table.
fn thing_id(block: &Block) -> &str {
    match block {
        Block::Figure { id, .. } => id,
        Block::Table(table) => &table.id,
        _ => "",
    }
}

/// The share of the width that each of several has that stand beside each other.
fn share_beside(n: usize) -> f64 {
    let n = n.max(1) as f64;
    (1.0 - GAP * (n - 1.0)) / n
}

/// The room after a table, in Word.
const AFTER_TABLE_WORD: &str = "<w:p><w:pPr><w:spacing w:before=\"0\" w:after=\"0\" w:line=\"200\" w:lineRule=\"exact\"/>\
                                <w:rPr><w:sz w:val=\"2\"/></w:rPr></w:pPr></w:p>";

fn align_of(stand: Option<Stand>) -> &'static str {
    match stand {
        Some(Stand::Left) | None => "AlignLeft",
        Some(Stand::Center) => "AlignCenter",
        Some(Stand::Right) => "AlignRight",
    }
}

/// Where most cells of a column stand, those that go over more columns left out; of two the first that comes.
fn column_stands(table: &Table, column: usize) -> Option<Stand> {
    let mut counted: Vec<(Option<Stand>, usize)> = Vec::new();
    for row in &table.rows {
        let mut at = 0usize;
        for cell in row {
            if at == column && cell.colspan <= 1 {
                match counted.iter_mut().find(|(stand, _)| *stand == cell.align) {
                    Some((_, n)) => *n += 1,
                    None => counted.push((cell.align, 1)),
                }
            }
            at += cell.colspan.max(1) as usize;
        }
    }
    let most = counted.iter().map(|(_, n)| *n).max()?;
    counted.into_iter().find(|(_, n)| *n == most)?.0
}

/// The lines a table has, as `resources/pandoc/tables.lua` is told them.
fn ruled_lines(ruled: &super::form::Ruled) -> String {
    let all = [
        (ruled.top, "top"),
        (ruled.head, "head"),
        (ruled.foot, "foot"),
        (ruled.rows, "rows"),
        (ruled.columns, "columns"),
        (ruled.sides, "sides"),
    ];
    all.iter().filter(|line| line.0).map(|line| line.1).collect::<Vec<_>>().join(" ")
}

/// The paragraph a cell of Word must end with, given no room.
pub(crate) const END_OF_CELL: &str = "<w:p><w:pPr><w:spacing w:before=\"0\" w:after=\"0\" w:line=\"20\" w:lineRule=\"exact\"/>\
                           <w:rPr><w:sz w:val=\"2\"/></w:rPr></w:pPr></w:p>";
