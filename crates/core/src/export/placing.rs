//! What stands in the text by itself, and where: figures, tables and
//! equations, to the left, in the middle or to the right, with the text
//! flowing around them or not, alone or beside each other.
//!
//! They are put together here, and not left to what each kind of document
//! has for figures and tables: so the number, the words and the order are
//! the same in all of them, and are what the design says. Each kind of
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
use super::package::xml;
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

    /// The style of what is said of it, in a document for a word processor.
    fn caption_style(self) -> &'static str {
        match self {
            Kind::Figure => "Figure Caption",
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

    /// The label of a figure or a table, as it stands before what is said of
    /// it: `Figure 1.`, set as the design has it. Nothing for one before which nothing stands, as of one that is
    /// called by the count in its caption.
    ///
    /// In a word processor the thing's own number in it is a field that counts
    /// it, of its label alone, as one that the writer makes there is: `SEQ
    /// Figure` in Word, a sequence in Writer. So the program counts it on as
    /// the pages do, and lists what has the label by it.
    fn label(&self, kind: Kind, id: &str) -> Vec<Value> {
        let written = self.extras.form.things.get(id).filter(|written| !written.whole.trim().is_empty());
        let Some(written) = written else { return Vec::new() };
        let set = &self.hung(kind).label;
        let upper = |mut words: Vec<Value>| {
            if set.caps == Caps::Upper {
                super::pandoc::upper(&mut words);
            }
            words
        };
        // It is on one line, however narrow the room.
        let on_one_line = |said: &str| {
            let mut words = Vec::new();
            tokens(&said.replace(' ', "\u{a0}"), &mut words);
            upper(words)
        };
        let whole = written.whole.trim();
        let name = match kind {
            Kind::Figure => "Figure Label",
            Kind::Table => "Table Label",
        };
        match self.extras.flavour {
            // All that is said of it is in a style of words.
            flavour @ (Flavour::Docx | Flavour::Odt) => {
                let label = match self.counting(kind, written) {
                    Some(counting) => {
                        let (before, after) = counting.around;
                        let mut label = on_one_line(before);
                        let own =
                            if set.caps == Caps::Upper { counting.own.to_uppercase() } else { counting.own.clone() };
                        let field = if flavour == Flavour::Docx {
                            counting.word_field(&own, &name.replace(' ', ""))
                        } else {
                            counting.writer_sequence(&own, id)
                        };
                        let format = if flavour == Flavour::Docx { "openxml" } else { "opendocument" };
                        label.push(json!({"t": "RawInline", "c": [format, field]}));
                        label.extend(on_one_line(after));
                        label
                    }
                    None => on_one_line(whole),
                };
                vec![json!({"t": "Span", "c": [["", [], [["custom-style", name]]], label]})]
            }
            // By a command of the preamble, which says the room after it too.
            Flavour::Latex => {
                let mut label = on_one_line(whole);
                let tex = |tex: String| json!({"t": "RawInline", "c": ["latex", tex]});
                label.insert(0, tex(format!("\\{}label{{", kind.name())));
                label.push(tex("}".into()));
                label
            }
            _ if self.extras.classes => {
                let class = format!("gk-{}-label", kind.name());
                vec![json!({"t": "Span", "c": [["", [class], []], on_one_line(whole)]})]
            }
            _ => super::pandoc::looked(on_one_line(whole), set),
        }
    }

    /// What a figure or a table is called, as a line that says where it belongs has it.
    fn label_words(&self, kind: Kind, id: &str) -> Vec<Value> {
        let written = self.extras.form.things.get(id).filter(|written| !written.number.is_empty());
        let Some(written) = written else { return Vec::new() };
        let mut label = Vec::new();
        tokens(&written.called.trim().replace(' ', "\u{a0}"), &mut label);
        if self.hung(kind).label.caps == Caps::Upper {
            super::pandoc::upper(&mut label);
        }
        label
    }

    /// How the number of a label is counted in a word processor, where it can be: not where it is a sign, `*`.
    fn counting<'w>(&self, kind: Kind, written: &'w glaukopis_pages::Written) -> Option<Counting<'w>> {
        let whole = written.whole.trim();
        let number = written.number.trim();
        let at = whole.rfind(number)?;
        // The thing's own number is the last in it; those before are of what it stands under, words to the program.
        let own_from =
            number.char_indices().rev().find(|(_, c)| !c.is_alphanumeric()).map_or(0, |(n, c)| n + c.len_utf8());
        let own = &number[own_from..];
        let form = glaukopis_pages::Sign::last_form(&self.hung(kind).sign)?;
        let value = value_of(own, form)?;
        let label = written.label.as_str();
        let mut counted = self.extras.counted.borrow_mut();
        let last = counted.insert(label.to_owned(), value);
        Some(Counting {
            around: (&whole[..at + own_from], &whole[at + number.len()..]),
            own: own.to_owned(),
            form,
            value,
            anew: last.map_or(value != 1, |last| value != last + 1),
            word: sequence_name(label, self.language, true),
            writer: sequence_name(label, self.language, false),
        })
    }

    /// What is said of a figure or a table, as the design has it: its label and the words.
    ///
    /// What stands at a side by itself has what is said of it at that
    /// side; in the middle, within a frame and in a row, it is set as the
    /// design says.
    fn caption(
        &self,
        kind: Kind,
        label: &[Value],
        said: &[Inline],
        listed: &str,
        anchor: Option<Value>,
        place: Place,
    ) -> Vec<Value> {
        let hung = self.hung(kind);
        let x = &self.extras;
        let side = match place.stand {
            Stand::Left if !place.around && !place.beside => Some((Align::Start, " Left")),
            Stand::Right if !place.around && !place.beside => Some((Align::End, " Right")),
            _ => None,
        };
        let mut words: Vec<Value> = anchor.into_iter().collect();
        if x.flavour == Flavour::Latex {
            words.extend(self.listed(said, listed));
        }
        let mut said = self.inlines(said);
        if x.flavour == Flavour::Latex || !x.classes && x.flavour == Flavour::Plain {
            // Where no style can say it, what is said is set so.
            if hung.caption.caps == Caps::Upper {
                super::pandoc::upper(&mut said);
            }
            if !said.is_empty() && x.flavour == Flavour::Plain {
                said = super::pandoc::looked(said, &hung.caption);
            }
        }
        words.extend(label.iter().cloned());
        if !label.is_empty() && !said.is_empty() {
            // Between the two in LaTeX is what the command of the label says.
            let over = hung.label_over && x.flavour != Flavour::Latex;
            words.push(if over { json!({"t": "LineBreak"}) } else { json!({"t": "Space"}) });
        }
        words.extend(said);
        if label.is_empty() && words.iter().all(|w| w["t"] == "Span") {
            // Nothing is said, and there is no number: a place alone is no caption.
            return Vec::new();
        }
        let line = json!({"t": "Para", "c": words});
        let labelled = x.form.things.get(listed).map_or("", |written| written.label.as_str());
        match x.flavour {
            Flavour::Latex => {
                let (open, close) = super::latex::around(kind.caption_style());
                // At a side what is said of it stands at that side.
                let at = match side {
                    Some((Align::End, _)) if hung.caption.align != Align::End => "\\raggedleft",
                    Some((Align::Start, _)) if !matches!(hung.caption.align, Align::Start | Align::Justified) => {
                        "\\raggedright"
                    }
                    _ => "",
                };
                vec![raw("latex", format!("{open}{at}")), line, raw("latex", close)]
            }
            Flavour::Docx | Flavour::Odt => {
                let style = format!("{}{}", kind.caption_style(), side.map(|s| s.1).unwrap_or_default());
                vec![with_label(styled(&style, vec![line]), labelled)]
            }
            Flavour::Plain => {
                vec![with_label(classed(&[&format!("gk-{}-caption", kind.name())], vec![line]), labelled)]
            }
        }
    }

    /// For LaTeX: what a list of the figures or of the tables says of one, its name and number and the
    /// words, without what stands in them of notes and works. What has the label `figure` is in the list of the
    /// figures, `table` in that of the tables, whatever it is; one of the writer's own in a list of its own
    /// (`export/latex.rs`, `own_float`); and what has none in none.
    fn listed(&self, said: &[Inline], id: &str) -> Vec<Value> {
        let plain: Vec<Inline> =
            said.iter().filter(|i| matches!(i, Inline::Text { .. } | Inline::Math { .. })).cloned().collect();
        let Some(called) = self.extras.form.things.get(id).filter(|written| !written.number.is_empty()) else {
            return Vec::new();
        };
        let mut words = Vec::new();
        tokens(&called.called.replace(' ', "\u{a0}"), &mut words);
        let words_said = self.inlines(&plain);
        let tex = |tex: String| json!({"t": "RawInline", "c": ["latex", tex]});
        if !words.is_empty() && !words_said.is_empty() {
            words.push(tex("\\enspace ".into()));
        }
        words.extend(words_said);
        let listed = match called.label.as_str() {
            "figure" => "\\figurelisted{".to_owned(),
            "table" => "\\tablelisted{".to_owned(),
            own => {
                let float = super::latex::own_float(own);
                format!("\\phantomsection\\addcontentsline{{l{float}}}{{{float}}}{{")
            }
        };
        words.insert(0, tex(listed));
        words.push(tex("}".into()));
        words
    }

    /// The parts in their order, with what is said over or under the thing.
    fn parts(&self, kind: Kind, body: Vec<Value>, caption: Vec<Value>) -> Parts {
        if self.hung(kind).caption_over {
            Parts { above: caption, body, below: Vec::new() }
        } else {
            Parts { above: Vec::new(), body, below: caption }
        }
    }

    /// The width that a picture is given in what is written: the part it has
    /// of what it stands in. In Word it is said in points, as Pandoc makes no
    /// picture larger than it is by itself where a part of the width is asked for.
    fn width_shown(&self, width: f64, place: Place) -> String {
        match self.extras.flavour {
            Flavour::Docx => {
                let within = place.around || place.beside;
                let room = self.extras.form.page.text_width() * if within { place.share } else { 1.0 };
                // What holds it has some room of its own at each side (the style `Layout` of `export/word/`).
                let room = if within { room - 2.0 * super::word::LAYOUT_SIDES } else { room };
                format!("{:.2}pt", room * width.clamp(0.02, 1.0))
            }
            _ => format!("{:.0}%", width.clamp(0.02, 1.0) * 100.0),
        }
    }

    /// A picture with what is said of it.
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
    ) -> (Parts, Vec<Value>, String) {
        let x = &self.extras;
        let label = self.label(Kind::Figure, id);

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
        let said = self.caption(Kind::Figure, &label, &[], id, None, place);
        let which = if label.is_empty() { name.trim().to_owned() } else { String::new() };
        (self.parts(Kind::Figure, body, said), label, which)
    }

    /// A table with what is said of it.
    pub(super) fn table(&self, table: &Table, place: Place) -> (Parts, Vec<Value>, String) {
        let x = &self.extras;
        let label = self.label(Kind::Table, &table.id);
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
        // Its place, for what points to it, is in what is said of it; where
        // nothing is said, in a line before it.
        let anchor = x.anchor(&table.id);
        let said = self.caption(Kind::Table, &label, &[], &table.id, anchor.clone(), place);
        if said.is_empty()
            && let Some(anchor) = anchor
        {
            body.insert(0, json!({"t": "Plain", "c": [anchor]}));
        }
        (self.parts(Kind::Table, body, said), label, String::new())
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
        let (letters, beside) = (form.page.text_width() / letter, 2.0 * form.ruled.cell_sides / letter);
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
        self.item(block, Some(share())).map(|(_, parts, ..)| parts)
    }

    /// Mathematics on a line of its own.
    pub(super) fn equation(&self, id: &str, tex: &str, place: Place) -> Vec<Value> {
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
        let number = x.form.things.get(id).map(|w| w.whole.trim().to_owned()).filter(|whole| !whole.is_empty());
        // Beside others, an equation stands in the middle of its room.
        let stand = if place.beside { Stand::Center } else { place.stand };
        let math = |tex: &str, with: Option<Value>| {
            let mut inner: Vec<Value> = with.into_iter().collect();
            inner.push(json!({"t": "Math", "c": [{"t": "DisplayMath"}, tex]}));
            json!({"t": "Para", "c": inner})
        };
        // Where an equation cannot be given a number, the number is part of it.
        let with_number = |tex: &str| match &number {
            Some(n) => format!("{tex} \\qquad \\text{{{}}}", n.replace('\\', "").replace(['{', '}'], "")),
            None => tex.to_owned(),
        };
        match x.flavour {
            Flavour::Latex => {
                let label =
                    name.as_ref().map(|n| format!("\\protect\\phantomsection\\label{{{n}}}%\n")).unwrap_or_default();
                let tag =
                    number.as_ref().map(|n| format!("\n\\tag*{{{}}}", super::latex::escape(n))).unwrap_or_default();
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
                let width = twips(x.form.page.text_width() * share);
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
                        width = inches(x.form.page.text_width() * share),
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
                let whole = twips(x.form.page.text_width());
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
    /// the end of the document.
    fn belongs_here(&self, kind: Kind, label: Vec<Value>, which: &str, id: &str) -> Vec<Value> {
        let mut line = Vec::new();
        let here = crate::document::term(self.language, "document-about-here");
        let (before, after) = here.split_once("{}").unwrap_or(("[", "]"));
        tokens(before, &mut line);
        if label.is_empty() {
            let of_its_kind = crate::document::term(
                self.language,
                if kind == Kind::Figure { "document-the-figure" } else { "document-the-table" },
            );
            tokens(if which.is_empty() { &of_its_kind } else { which }, &mut line);
        } else {
            line.extend(label);
        }
        tokens(after, &mut line);
        let line = json!({"t": "Para", "c": line});
        // A list of the web that is made before the things are put at the end has the line in their place.
        let labelled = self.extras.form.things.get(id).map_or("", |written| written.label.as_str());
        match self.extras.flavour {
            Flavour::Latex => vec![raw("latex", "\\begin{center}"), line, raw("latex", "\\end{center}")],
            Flavour::Docx | Flavour::Odt => vec![styled(kind.caption_style(), vec![line])],
            Flavour::Plain => {
                vec![with_label(classed(&[&format!("gk-{}-caption", kind.name())], vec![line]), labelled)]
            }
        }
    }

    /// What one block is made of, when it is a figure, a table or an
    /// equation: its parts, and what is needed to place it.
    fn item(&self, block: &Block, beside: Option<f64>) -> Option<Item> {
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
                let (parts, label, which) = self.figure(id, file, extension, name, alt, place, width);
                Some((Some(Kind::Figure), parts, place, label, which))
            }
            Block::Table(table) => {
                let share = if table.width > 0 { f64::from(table.width.min(100)) / 100.0 } else { 0.45 };
                let place = within(self.place(Some(Kind::Table), table.align, table.wrap, share.min(0.7)));
                let (parts, label, which) = self.table(table, place);
                Some((Some(Kind::Table), parts, place, label, which))
            }
            Block::Equation { id, tex, align, .. } => {
                let place = within(self.place(None, *align, None, 1.0));
                let body = self.equation(id, tex, place);
                if body.is_empty() {
                    return None;
                }
                Some((None, Parts { body, ..Default::default() }, place, Vec::new(), String::new()))
            }
            _ => None,
        }
    }

    /// Whether what is of this kind stands at the end of the document.
    fn at_end(&self, kind: Option<Kind>) -> bool {
        kind.is_some_and(|k| self.hung(k).gathered)
    }

    /// A figure, a table or an equation in the text, or a row of them.
    pub(super) fn set_off(&self, block: &Block, out: &mut Vec<Value>) {
        let x = &self.extras;
        if let Block::Row { items } = block {
            let of_row: Vec<&Block> = items
                .iter()
                .filter(|b| matches!(b, Block::Figure { .. } | Block::Table(_) | Block::Equation { .. }))
                .collect();
            let apart = of_row.iter().any(|b| match b {
                Block::Figure { .. } => self.at_end(Some(Kind::Figure)),
                Block::Table(_) => self.at_end(Some(Kind::Table)),
                _ => false,
            });
            // Where some of them stand at the end of the document, each is by itself.
            if apart || of_row.len() < 2 {
                for b in of_row {
                    self.set_off(b, out);
                }
                return;
            }
            let share = share_beside(of_row.len());
            let parts: Vec<Parts> =
                of_row.iter().filter_map(|b| self.item(b, Some(share))).map(|(_, parts, ..)| parts).collect();
            out.extend(self.row(parts));
            return;
        }
        let Some((kind, parts, place, label, which)) = self.item(block, None) else { return };
        match kind {
            Some(kind) if self.at_end(Some(kind)) => {
                // In a word processor words alone: what counts the thing is in what is said of it, where it stands.
                let counts = matches!(x.flavour, Flavour::Docx | Flavour::Odt) && !label.is_empty();
                let label = if counts { self.label_words(kind, thing_id(block)) } else { label };
                out.extend(self.belongs_here(kind, label, &which, thing_id(block)));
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

/// What a figure, a table or an equation is made of: its kind, where that
/// is one with a caption; its parts; where it stands; and, for the line
/// that says where it belongs when it stands at the end, its label, or
/// what else it is called.
type Item = (Option<Kind>, Parts, Place, Vec<Value>, String);

/// How the number of a label is counted in a word processor.
struct Counting<'w> {
    /// What stands before the thing's own number, and after it.
    around: (&'w str, &'w str),
    /// That number, as it is written.
    own: String,
    /// Its form: `1`, `a`, `A`, `i` or `I`.
    form: char,
    value: u32,
    /// It does not follow on from the last of its label, and is counted anew from itself.
    anew: bool,
    /// What counts it is called in Word, and in Writer.
    word: String,
    writer: String,
}

impl Counting<'_> {
    /// A field of Word, as Word writes one in a caption: `SEQ Figure \* ARABIC`, told where it begins anew (`\r`).
    fn word_field(&self, shown: &str, style: &str) -> String {
        let format = match self.form {
            'a' => "alphabetic",
            'A' => "ALPHABETIC",
            'i' => "roman",
            'I' => "ROMAN",
            _ => "ARABIC",
        };
        let anew = if self.anew { format!(" \\r {}", self.value) } else { String::new() };
        format!(
            "<w:fldSimple w:instr=\" SEQ {} \\* {format}{anew} \"><w:r><w:rPr><w:rStyle w:val=\"{style}\"/><w:noProof/></w:rPr>\
             <w:t xml:space=\"preserve\">{}</w:t></w:r></w:fldSimple>",
            xml(&self.word),
            xml(shown)
        )
    }

    /// A sequence of Writer, as Writer writes one: counted on from the last of it, or anew from itself.
    fn writer_sequence(&self, shown: &str, id: &str) -> String {
        let name = xml(&self.writer);
        let formula = if self.anew { format!("ooow:{}", self.value) } else { format!("ooow:{name}+1") };
        let letters = if matches!(self.form, 'a' | 'A') { " style:num-letter-sync=\"true\"" } else { "" };
        format!(
            "<text:sequence text:ref-name=\"ref{}\" text:name=\"{name}\" text:formula=\"{formula}\" \
             style:num-format=\"{}\"{letters}>{}</text:sequence>",
            xml(id),
            self.form,
            xml(shown)
        )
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
/// program's (`Figure`, `Table`). One of the writer's own is called by its name. A space is `_`.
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
    if name.is_empty() { "Label".into() } else { name }
}

/// The id of a figure or a table.
fn thing_id(block: &Block) -> &str {
    match block {
        Block::Figure { id, .. } => id,
        Block::Table(table) => &table.id,
        _ => "",
    }
}

/// What is said of a thing, told which label it has, by which a list finds what has its own (`export/made.rs`).
fn with_label(mut div: Value, label: &str) -> Value {
    if !label.is_empty()
        && let Some(attributes) = div["c"][0][2].as_array_mut()
    {
        attributes.push(json!(["label", label]));
    }
    div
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
