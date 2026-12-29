//! The styles of a document for Writer: one for every kind of paragraph and
//! of words that the document may have, set as its design says.
//!
//! What a style says of its letters is what is other than in the style it
//! rests on, so that whoever goes on with the file can change the font of the
//! whole in one place. What it says of the paragraph is said whole.
//!
//! The room from line to line is said as it is, in points, and not as a part
//! of the font's own, which is another in every font. A line that has
//! something higher in it, a formula or a picture, would be cut off: such a
//! paragraph is told so after (`content.rs`).

use std::collections::HashSet;
use std::fmt::Write as _;

use crate::document::numberings::NumbersAgain;
use crate::export::Particulars;
use crate::export::form::{Align, Caps, Form, Hung, Set, Side, Stand};
use crate::export::package::xml;
use crate::export::pandoc::highlight_style;

/// A length as Writer reads it.
pub fn pt(points: f64) -> String {
    format!("{}pt", (points * 100.0).round() / 100.0)
}

/// The name a style is kept by, from the one it shows: a space is written by its number.
pub fn stored(name: &str) -> String {
    name.replace(' ', "_20_")
}

/// The style of words that have nothing of the sort their paragraph leans by: what is stressed in slanted text.
pub const UPRIGHT: &str = "Upright Emphasis";
/// What the paragraph of a formula on a line of its own is called.
pub const EQUATION: &str = "Equation";
/// A paragraph that takes no room, for what is fastened to it.
pub const ANCHOR: &str = "GkAnchor";
/// A formula with its number, which stands at the other side of the line.
pub const NUMBERED_EQUATION: &str = "Numbered Equation";
/// The titles of the contents and of the lists. Each rests on the style of
/// its element's name, and is no heading, so that no contents has it: so they
/// are made when that is known (`mod.rs`).
pub const CONTENTS_TITLE: &str = "Contents Heading";
pub const FIGURES_TITLE: &str = "Figure Index Heading";
pub const TABLES_TITLE: &str = "Table index heading";
/// An entry of a list of figures, and of tables.
pub const FIGURES_ENTRY: &str = "Figure Index 1";
pub const TABLES_ENTRY: &str = "Table index 1";
/// The list of points to tick, whose boxes stand in the text.
pub const TICKS: &str = "List Tick";

/// A place that a tab goes to, from where the lines of the paragraph begin.
#[derive(Debug, Clone, PartialEq)]
pub struct Stop {
    pub at: f64,
    pub align: &'static str,
    /// What fills the room before it.
    pub fill: String,
}

impl Stop {
    pub fn new(at: f64, align: &'static str) -> Stop {
        Stop { at, align, fill: String::new() }
    }
}

/// The stops of a paragraph, as they are written.
pub fn stops(of: &[Stop]) -> String {
    if of.is_empty() {
        return String::new();
    }
    let mut s = String::from("<style:tab-stops>");
    for stop in of {
        let _ = write!(s, "<style:tab-stop style:position=\"{}\"", pt(stop.at));
        if stop.align != "left" {
            let _ = write!(s, " style:type=\"{}\"", stop.align);
        }
        if let Some(sign) = stop.fill.chars().next() {
            let _ = write!(s, " style:leader-style=\"dotted\" style:leader-text=\"{}\"", xml(&sign.to_string()));
        }
        s.push_str("/>");
    }
    s.push_str("</style:tab-stops>");
    s
}

/// A style of paragraphs.
#[derive(Debug, Clone)]
pub struct Style {
    pub name: String,
    /// The name of the style it rests on.
    pub parent: &'static str,
    /// Where it rests on another than those that are known by name.
    under: Option<String>,
    next: Option<String>,
    outline: Option<u8>,
    pub set: Set,
    pub stops: Vec<Stop>,
    /// It says how far in it stands; an item of a list has that of its list.
    indents: bool,
    /// Its lines are as high as what is in them.
    pub loose: bool,
}

impl Style {
    fn new(name: impl Into<String>, set: Set) -> Style {
        Style {
            name: name.into(),
            parent: "Standard",
            under: None,
            next: None,
            outline: None,
            set,
            stops: Vec::new(),
            indents: true,
            loose: false,
        }
    }

    fn on(self, parent: &'static str) -> Style {
        Style { parent, ..self }
    }

    fn then(self, next: &str) -> Style {
        Style { next: Some(next.to_owned()), ..self }
    }

    fn stopping(self, stops: Vec<Stop>) -> Style {
        Style { stops, ..self }
    }
    fn parent(&self) -> &str {
        self.under.as_deref().unwrap_or(self.parent)
    }

    fn xml(&self, under: &Set) -> String {
        let name = stored(&self.name);
        let mut s = format!("<style:style style:name=\"{}\"", xml(&name));
        if name != self.name {
            let _ = write!(s, " style:display-name=\"{}\"", xml(&self.name));
        }
        s.push_str(" style:family=\"paragraph\"");
        if self.name != "Standard" {
            let _ = write!(s, " style:parent-style-name=\"{}\"", xml(&stored(self.parent())));
        }
        if let Some(next) = &self.next {
            let _ = write!(s, " style:next-style-name=\"{}\"", stored(next));
        }
        if let Some(level) = self.outline {
            let _ = write!(s, " style:default-outline-level=\"{level}\"");
        }
        let _ = write!(
            s,
            " style:class=\"text\"><style:paragraph-properties {}>{}</style:paragraph-properties>",
            self.paragraph(),
            stops(&self.stops)
        );
        let letters = letters(&self.set, under);
        if !letters.is_empty() {
            let _ = write!(s, "<style:text-properties {letters}/>");
        }
        s.push_str("</style:style>");
        s
    }

    /// The room over a paragraph and under it, and whether there is none between two of the same style.
    ///
    /// Between two of the same kind the pages have a room of its own: Writer can have none there, or the
    /// greater of what is over and under. Where nothing is over or under, it is said as room under each.
    pub fn room(&self) -> (f64, f64, bool) {
        let set = &self.set;
        let after = match set.between {
            Some(between) if set.before == 0.0 && set.after == 0.0 => between,
            _ => set.after,
        };
        (set.before, after, set.between == Some(0.0) && (set.before > 0.0 || set.after > 0.0))
    }

    fn paragraph(&self) -> String {
        let set = &self.set;
        let (before, after, close) = self.room();
        let keep = |is: bool| if is { "always" } else { "auto" };
        let mut s = format!(
            "fo:margin-top=\"{}\" fo:margin-bottom=\"{}\" style:contextual-spacing=\"{close}\" fo:line-height=\"{}\" \
             fo:text-align=\"{}\" style:justify-single-word=\"false\" fo:keep-with-next=\"{}\" fo:keep-together=\"{}\"",
            pt(before),
            pt(after),
            if self.loose { "100%".to_owned() } else { pt(set.line) },
            align(set.align),
            keep(set.with_next),
            keep(set.together),
        );
        if self.indents {
            let _ = write!(
                s,
                " fo:margin-left=\"{}\" fo:margin-right=\"{}\" fo:text-indent=\"{}\" style:auto-text-indent=\"false\"",
                pt(set.start),
                pt(set.end),
                pt(set.first)
            );
        }
        if !set.together {
            let _ = write!(s, " fo:widows=\"{}\" fo:orphans=\"{}\"", set.widows, set.orphans);
        }
        if let Some(ground) = &set.ground {
            let _ = write!(s, " fo:background-color=\"{ground}\"");
        }
        if let Some(border) = &set.border {
            let line = format!("{} solid {}", pt(border.width), border.colour);
            for (side, is) in
                [("top", border.top), ("bottom", border.bottom), ("left", border.start), ("right", border.end)]
            {
                let _ = write!(s, " fo:border-{side}=\"{}\"", if is { line.as_str() } else { "none" });
            }
        }
        if set.ground.is_some() || set.border.is_some() {
            let _ = write!(s, " fo:padding=\"{}\"", pt(set.inset));
        }
        s
    }
}

pub fn align(to: Align) -> &'static str {
    match to {
        Align::Start => "start",
        Align::Middle => "center",
        Align::End | Align::Outer => "end",
        Align::Justified => "justify",
    }
}

/// The three names that Writer has for one thing, of letters of the west, of the east and of those that join.
fn thrice(s: &mut String, name: &str, value: &str) {
    let (space, name) = name.split_once(':').unwrap_or(("fo", name));
    let _ = write!(s, " {space}:{name}=\"{value}\" style:{name}-asian=\"{value}\" style:{name}-complex=\"{value}\"");
}

/// What letters have that is other than in what they rest on.
fn letters(set: &Set, under: &Set) -> String {
    let mut s = String::new();
    if !set.font.is_empty() && set.font != under.font {
        thrice(&mut s, "style:font-name", &xml(&set.font));
    }
    if set.size > 0.0 && (set.size - under.size).abs() > 0.01 && set.raise == 0.0 {
        thrice(&mut s, "fo:font-size", &pt(set.size));
    }
    if set.bold != under.bold {
        thrice(&mut s, "fo:font-weight", if set.bold { "bold" } else { "normal" });
    }
    if set.italic != under.italic {
        thrice(&mut s, "fo:font-style", if set.italic { "italic" } else { "normal" });
    }
    if set.underline != under.underline {
        s.push_str(if set.underline {
            " style:text-underline-style=\"solid\" style:text-underline-width=\"auto\" style:text-underline-color=\"font-color\""
        } else {
            " style:text-underline-style=\"none\""
        });
    }
    if set.strike != under.strike {
        let _ = write!(s, " style:text-line-through-style=\"{}\"", if set.strike { "solid" } else { "none" });
    }
    if set.caps != under.caps {
        // The two are one thing to Writer, and of two that are said the last is heard.
        s.push_str(match set.caps {
            Caps::None => " fo:font-variant=\"normal\" fo:text-transform=\"none\"",
            Caps::Small => " fo:font-variant=\"small-caps\"",
            Caps::Upper => " fo:text-transform=\"uppercase\"",
        });
    }
    if !set.colour.is_empty() && set.colour != under.colour {
        let _ = write!(s, " fo:color=\"{}\"", set.colour);
    }
    if (set.tracking - under.tracking).abs() > 0.001 {
        let _ = match set.tracking {
            0.0 => write!(s, " fo:letter-spacing=\"normal\""),
            by => write!(s, " fo:letter-spacing=\"{}\"", pt(by)),
        };
    }
    if set.hyphenate != under.hyphenate {
        let _ = write!(s, " fo:hyphenate=\"{}\"", set.hyphenate);
    }
    s.trim_start().to_owned()
}

/// What words have that is other than in the text around them, as the
/// properties of a style of words; `text` is the running text, by which a
/// raised letter is measured.
pub fn words(set: &Set, text: &Set) -> String {
    let around = Set { hyphenate: set.hyphenate, ..Set::default() };
    let mut s = letters(set, &around);
    if set.raise != 0.0 {
        let part = if set.size > 0.0 { set.size / text.size } else { 1.0 };
        let percent = |of: f64| (of * 100.0).round();
        // Writer counts how far they are lifted in parts of the letters around them.
        let _ = write!(s, " style:text-position=\"{}% {}%\"", percent(set.raise * part), percent(part));
    }
    if let Some(ground) = &set.ground {
        let _ = write!(s, " fo:background-color=\"{ground}\"");
    }
    s.trim_start().to_owned()
}

/// A style of words of that name.
fn word_style(name: &str, properties: &str) -> String {
    let stored = stored(name);
    let display = if stored == name { String::new() } else { format!(" style:display-name=\"{}\"", xml(name)) };
    let properties =
        if properties.is_empty() { String::new() } else { format!("<style:text-properties {properties}/>") };
    format!("<style:style style:name=\"{}\"{display} style:family=\"text\">{properties}</style:style>", xml(&stored))
}

/// The name of the style that the numbers of a style of names have.
pub fn number_style(name: &str) -> String {
    format!("{name} Number")
}

/// How the pictures or the tables of a document stand, and what is said of them, in points over and under each.
pub fn rooms(hung: &Hung) -> ((f64, f64), (f64, f64)) {
    if hung.caption_over {
        ((0.0, hung.after), (hung.before, hung.caption_room))
    } else {
        ((hung.before, hung.caption_room), (0.0, hung.after))
    }
}

/// Every style of paragraphs, a style after the one it rests on.
pub fn paragraphs(f: &Form) -> Vec<Style> {
    let text = &f.text.set;
    let flat = Set { first: 0.0, start: 0.0, end: 0.0, before: 0.0, after: 0.0, between: None, ..text.clone() };
    let mut out = vec![Style::new("Standard", flat.clone()), Style::new(f.ordinary(), text.clone())];

    // The names. All rest on one style, which has their font.
    let first = &f.heading(1).set;
    let names = Set { font: first.font.clone(), hyphenate: first.hyphenate, with_next: true, ..flat.clone() };
    out.push(Style::new("Heading", names).then(f.ordinary()));
    for name in &f.names {
        let style = Style::new(name.word.clone(), name.set.clone()).then(f.ordinary());
        let under = (!name.usual).then(|| format!("Heading {}", name.level));
        out.push(Style { parent: "Heading", under, outline: Some(name.level), ..style });
    }

    // The title page, and the texts with a style of their own.
    let page = &f.title_page;
    for (name, next, set) in [
        ("Title", "Subtitle", &page.title),
        ("Subtitle", "Author", &page.subtitle),
        ("Author", "Author", &page.authors),
        ("Affiliation", "Affiliation", &page.affiliation),
        ("Role", "Role", &page.roles),
        ("Date", f.ordinary(), &page.date),
        ("Half Title", f.ordinary(), &page.half_title),
    ] {
        out.push(Style::new(name, set.clone()).then(next));
    }
    let mut seen: HashSet<String> = out.iter().map(|style| style.name.to_lowercase()).collect();
    for text in f.texts.values().filter(|text| !text.word.is_empty()) {
        if seen.insert(text.word.to_lowercase()) {
            out.push(Style::new(text.word.clone(), text.set.clone()));
        }
    }

    // The kinds of paragraph, each by the name that the document has for it.
    for kind in f.all_kinds().filter(|kind| !kind.style.is_empty() && !kind.is_caption()) {
        if seen.insert(kind.style.to_lowercase()) {
            // The lines that the writer ended are lines of one paragraph, and all begin where the first does.
            let line = kind.set.lines_apart;
            let (start, first) =
                if line { (kind.set.start + kind.set.first, 0.0) } else { (kind.set.start, kind.set.first) };
            let set = Set { start, first, sign: String::new(), ..kind.set.clone() };
            out.push(Style::new(kind.style.clone(), set));
        }
    }

    // The items of lists: how far in they stand is said by the list.
    let of = |sets: &[Set]| sets.first().cloned().unwrap_or_else(|| flat.clone());
    for (name, set) in [("List", of(&f.items)), ("List Bullet", of(&f.items)), ("List Number", of(&f.numbered))] {
        let item = |name: String| Style { indents: false, ..Style::new(name, set.clone()) };
        out.push(item(name.to_owned()));
        if name != "List" {
            out.push(item(format!("{name} Tight")));
        }
    }

    // The notes and the bibliography.
    out.push(Style::new("Footnote", f.notes.foot.clone()));
    out.push(Style::new("Endnotes", f.notes.end.clone()));
    let mut works = f.bibliography.set.clone();
    if works.before == 0.0 && works.after == 0.0 {
        works.between = Some(f.bibliography.between);
    }
    out.push(Style::new("Bibliography", works));

    // Pictures, tables, formulas and what is said of them.
    let hung = |s: &mut Vec<Style>, what: &str, hung: &Hung| {
        let ((before, after), (over, under)) = rooms(hung);
        let sides = [("", hung.stand), (" Left", Stand::Left), (" Right", Stand::Right)];
        for (side, stand) in sides.into_iter().filter(|_| what == "Figure") {
            let align = match stand {
                Stand::Left => Align::Start,
                Stand::Center => Align::Middle,
                Stand::Right => Align::End,
            };
            let set = Set { before, after, align, with_next: !hung.caption_over, ..flat.clone() };
            s.push(Style { loose: true, ..Style::new(format!("{what}{side}"), set) });
        }
        for (caption, _) in f.captions().into_iter().filter(|(_, of_table)| *of_table == (what == "Table")) {
            for (side, to) in [("", caption.set.align), (" Left", Align::Start), (" Right", Align::End)] {
                let set = Set {
                    before: over,
                    after: under,
                    align: to,
                    with_next: hung.caption_over,
                    sign: String::new(),
                    ..caption.set.clone()
                };
                s.push(Style::new(format!("{}{side}", caption.style), set));
            }
        }
    };
    hung(&mut out, "Figure", &f.figures);
    hung(&mut out, "Table", &f.tables);
    let align = match f.equations {
        Stand::Left => Align::Start,
        Stand::Center => Align::Middle,
        Stand::Right => Align::End,
    };
    let formula = Set { first: 0.0, sign: String::new(), ..f.equation.clone() };
    out.push(Style { loose: true, ..Style::new(EQUATION, Set { align, ..formula.clone() }) });
    // What is between two paragraphs of a cell is said where there are two: the last has nothing under it.
    let cell = |set: &Set| Set { between: None, ..set.clone() };
    let (wide, across) = (f.page.column_width(), f.page.text_width());
    out.push(Style {
        loose: true,
        ..Style::new(NUMBERED_EQUATION, Set { align: Align::Start, ..formula })
            .stopping(vec![Stop::new(wide / 2.0, "center"), Stop::new(wide, "right")])
    });
    out.push(Style::new("Table Contents", cell(&f.ruled.cell)));
    out.push(Style::new("Table Heading", cell(&f.ruled.head_cell)).on("Table Contents"));
    let nothing = Set { size: 1.0, line: 1.0, ..flat.clone() };
    out.push(Style::new(ANCHOR, nothing));

    // The contents, whose numbers of pages stand at the side. Writer lets no tab in a list go past where the
    // lines end, and goes first to where the other lines begin, where those stand further in than the first: so
    // the entries end at the side, and all their lines begin where the first does.
    let entry = |name: String, set: &Set, fill: &str| {
        let set = Set { start: set.start + set.first, first: 0.0, end: 0.0, ..set.clone() };
        let stop = Stop { fill: fill.to_owned(), ..Stop::new(wide - set.start, "right") };
        Style::new(name, set).stopping(vec![stop])
    };
    for level in 1..=10usize {
        let at = level.min(f.contents.len()) - 1;
        out.push(entry(format!("Contents {level}"), &f.contents[at], &f.contents_fill[at]));
    }
    out.push(entry(FIGURES_ENTRY.into(), &f.lists, &f.lists_fill));
    out.push(entry(TABLES_ENTRY.into(), &f.lists, &f.lists_fill));

    // What stands over and under the text of every page: at the left, in the middle and at the right.
    for (name, margin) in [("Header", &f.header), ("Footer", &f.footer)] {
        let set = Set {
            align: Align::Start,
            start: 0.0,
            end: 0.0,
            first: 0.0,
            before: 0.0,
            after: 0.0,
            between: None,
            ..margin.set.clone()
        };
        let stops = vec![Stop::new(across / 2.0, "center"), Stop::new(across, "right")];
        out.push(Style::new(name, set).stopping(stops));
    }
    out
}

/// The styles of words.
fn of_words(f: &Form, p: &Particulars) -> Vec<String> {
    let text = &f.text.set;
    let mark = |name: &str| f.marks.get(name).cloned().unwrap_or_default();
    let mut out: Vec<String> = [
        ("Emphasis", mark("em")),
        ("Strong Emphasis", mark("strong")),
        ("Source Text", mark("code")),
        ("Strikeout", mark("strike")),
        ("Superscript", mark("sup")),
        ("Subscript", mark("sub")),
        ("Annotation", f.annotations.set.clone()),
        ("Footnote anchor", f.notes.call.clone()),
        ("Numbering Symbols", Set::default()),
        ("Bullet Symbols", Set::default()),
        // The words of a link are as the text around them, as they are on the pages.
        ("Definition", Set::default()),
        ("Internet link", Set::default()),
        ("Visited Internet Link", Set::default()),
    ]
    .iter()
    .map(|(name, set)| word_style(name, &words(set, text)))
    .collect();
    out.push(word_style("Footnote Symbol", &words(&f.notes.foot_number, &f.notes.foot)));
    out.push(word_style(
        UPRIGHT,
        "fo:font-style=\"normal\" style:font-style-asian=\"normal\" style:font-style-complex=\"normal\"",
    ));
    for name in &f.names {
        out.push(word_style(&number_style(&name.word), &words(&name.number, &name.set)));
    }
    let mut seen = HashSet::new();
    for kind in f.all_kinds().filter(|kind| !kind.style_of_words.is_empty()) {
        if seen.insert(&kind.style_of_words) {
            out.push(word_style(&kind.style_of_words, &words(&kind.words_set, text)));
        }
    }
    for of in f.numbered_by.values() {
        out.push(word_style(&of.style, &words(of.usual_set(), text)));
    }
    for hex in &p.highlights {
        out.push(word_style(&highlight_style(hex), &format!("fo:background-color=\"#{hex}\"")));
    }
    out
}

/// How Writer writes numbers such as the one in an example, `1.` or `(a)`, with what stands before and after it.
pub fn numbering(example: &str) -> Option<(String, char, String)> {
    let chars: Vec<char> = example.trim().chars().collect();
    let at = chars.iter().position(|c| matches!(c, '1' | 'a' | 'A' | 'i' | 'I'))?;
    let (before, after) = (chars[..at].iter().collect(), chars[at + 1..].iter().collect());
    Some((before, chars[at], after))
}

/// The lists: the sign of an item or its number stands before the text, so far from it as the design says.
fn lists(f: &Form) -> Vec<(String, String)> {
    let one = |display: &str, sets: &[Set], bullet: bool, within: usize| {
        let name = stored(display);
        let mut s = format!("<text:list-style style:name=\"{name}\" style:display-name=\"{display}\">");
        let mut start = 0.0;
        for level in 1..=10usize {
            let Some(set) = sets.get(level - 1).or(sets.last()) else { break };
            start += set.start;
            let room = if set.sign_room > 0.0 { set.sign_room } else { 6.0 };
            // One in lists with dots counts from the first that has numbers.
            let sign = sets.get((level - 1).saturating_sub(within)).unwrap_or(set).sign.trim();
            let numbers = if bullet { None } else { numbering(sign) };
            let place = |align: &str, by: &str, indent: f64| {
                format!(
                    "<style:list-level-properties text:list-level-position-and-space-mode=\"label-alignment\" fo:text-align=\"{align}\">\
                     <style:list-level-label-alignment text:label-followed-by=\"{by}\" text:list-tab-stop-position=\"{start}\" \
                     fo:text-indent=\"{indent}\" fo:margin-left=\"{start}\"/></style:list-level-properties>",
                    start = pt(start),
                    indent = pt(indent)
                )
            };
            let _ = match (&numbers, sign.chars().next()) {
                _ if display == TICKS => write!(
                    s,
                    "<text:list-level-style-number text:level=\"{level}\" style:num-format=\"\">{}</text:list-level-style-number>",
                    place("start", "nothing", -(set.start.min(room + set.size)))
                ),
                (Some((before, format, after)), _) => write!(
                    s,
                    "<text:list-level-style-number text:level=\"{level}\" text:style-name=\"Numbering_20_Symbols\" \
                     style:num-prefix=\"{}\" style:num-suffix=\"{}\" style:num-format=\"{format}\">{}</text:list-level-style-number>",
                    xml(before),
                    xml(after),
                    place("end", "listtab", -room)
                ),
                (None, dot) => write!(
                    s,
                    "<text:list-level-style-bullet text:level=\"{level}\" text:style-name=\"Bullet_20_Symbols\" \
                     text:bullet-char=\"{}\">{}<style:text-properties style:font-name=\"{}\"/></text:list-level-style-bullet>",
                    xml(&dot.unwrap_or('•').to_string()),
                    place("end", "listtab", -room),
                    xml(&f.text.set.font)
                ),
            };
        }
        s.push_str("</text:list-style>");
        (name, s)
    };
    let mut out = vec![
        one("List 1", &f.items, true, 0),
        one("Numbering 1", &f.numbered, false, 0),
        one(TICKS, &f.items, true, 0),
    ];
    out.extend((1..=NUMBERED_WITHIN).map(|within| one(&numbered_within(within), &f.numbered, false, within)));
    out
}

/// So deep in lists with dots or boxes a list with numbers has a style of its own.
const NUMBERED_WITHIN: usize = 4;

/// The style of a list with numbers that lies in so many lists with dots or boxes: numbered as on the pages, where
/// it is as deep as there are lists with numbers over it.
pub fn numbered_within(others: usize) -> String {
    match others {
        0 => "Numbering 1".into(),
        n => format!("Numbering 1 in List {}", n.min(NUMBERED_WITHIN)),
    }
}

/// Puts an element in place of the one of its name in the pattern, or among the styles where there is none.
pub fn replace(styles: &mut String, tag: &str, name: &str, new: &str) {
    let open = format!("<{tag} style:name=\"{name}\"");
    if let Some((start, end)) = span(styles, &open, tag) {
        styles.replace_range(start..end, new);
    } else if let Some(at) = styles.find("</office:styles>") {
        styles.insert_str(at, new);
    }
}

/// Where the first element that begins so begins and ends.
fn span(s: &str, open: &str, tag: &str) -> Option<(usize, usize)> {
    let start = s.find(open)?;
    let head = start + s[start..].find('>')?;
    if s[..head].ends_with('/') {
        return Some((start, head + 1));
    }
    let close = format!("</{tag}>");
    Some((start, head + s[head..].find(&close)? + close.len()))
}

/// The land of a language that is said without one: Writer finds how words are spelled and divided by both.
fn land(language: &str) -> Option<&'static str> {
    Some(match language {
        "en" => "US",
        "nb" | "nn" => "NO",
        "de" => "DE",
        "fr" => "FR",
        "es" => "ES",
        "it" => "IT",
        "el" => "GR",
        "sv" => "SE",
        "da" => "DK",
        "nl" => "NL",
        _ => return None,
    })
}

/// The language and the land that Writer wants, from how the document says its language.
fn language(tag: Option<&str>) -> (String, String) {
    let tag = tag.map(str::trim).filter(|tag| !tag.is_empty()).unwrap_or("en-US");
    let mut parts = tag.split('-');
    let language = parts.next().unwrap_or("en").to_ascii_lowercase();
    let language = if language == "no" { "nb".to_owned() } else { language };
    let own = parts.find(|part| part.len() == 2).map(str::to_ascii_uppercase);
    let land = own.or_else(|| land(&language).map(str::to_owned)).unwrap_or_else(|| "none".to_owned());
    (language, land)
}

/// The languages that Pandoc has written into a file without their lands, with them: that of the document, whose
/// land it takes away where the document does not say it, and those of words in others.
pub fn with_lands(text: &str) -> String {
    const LANGUAGE: &str = "fo:language=\"";
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(at) = rest.find(LANGUAGE) {
        let tag = rest[..at].rfind('<').unwrap_or(0);
        let end = rest[at..].find('>').map_or(rest.len(), |end| at + end);
        let name = rest[at + LANGUAGE.len()..].split('"').next().unwrap_or_default();
        let (from, to) = (at + LANGUAGE.len() + name.len(), end);
        let mut said = rest[tag..end].to_owned();
        if let Some(land) = land(name) {
            let filled = format!("fo:country=\"{land}\"");
            if said.contains("fo:country=\"\"") {
                said = said.replace("fo:country=\"\"", &filled);
            } else if !said.contains("fo:country=") {
                said.insert_str(from - tag, &format!("\" {}", filled.trim_end_matches('"')));
            }
        }
        out.push_str(&rest[..tag]);
        out.push_str(&said);
        rest = &rest[to..];
    }
    out.push_str(rest);
    out
}

/// What every paragraph begins from.
fn default_style(f: &Form, p: &Particulars) -> String {
    let set = &f.text.set;
    let (language, land) = language(p.language.as_deref());
    let colour = if set.colour.is_empty() || set.colour == "#000000" {
        "style:use-window-font-color=\"true\"".to_owned()
    } else {
        format!("fo:color=\"{}\"", set.colour)
    };
    let plain = Set { font: set.font.clone(), size: set.size, hyphenate: set.hyphenate, ..Set::default() };
    let around = Set { hyphenate: !set.hyphenate, ..Set::default() };
    format!(
        "<style:default-style style:family=\"paragraph\"><style:paragraph-properties fo:hyphenation-ladder-count=\"3\" \
         style:text-autospace=\"ideograph-alpha\" style:punctuation-wrap=\"hanging\" style:line-break=\"strict\" \
         style:tab-stop-distance=\"{}\" style:writing-mode=\"page\"/><style:text-properties {colour} {} \
         fo:language=\"{}\" fo:country=\"{}\" style:letter-kerning=\"true\" style:language-asian=\"zxx\" \
         style:country-asian=\"none\" style:language-complex=\"zxx\" style:country-complex=\"none\" \
         fo:hyphenation-remain-char-count=\"2\" fo:hyphenation-push-char-count=\"3\"/></style:default-style>",
        pt(if f.text.step > 0.0 { f.text.step } else { 36.0 }),
        letters(&plain, &around),
        xml(&language),
        xml(&land),
    )
}

/// How the notes are numbered, at the foot: as their sign has it, or with
/// letters where those that stand there are the ones set against the rest.
fn notes(f: &Form, p: &Particulars) -> String {
    let (before, format, after) = numbering(&f.notes.foot.sign).unwrap_or((String::new(), '1', String::new()));
    let format = if p.lettered_footnotes { 'a' } else { format };
    // Writer has nothing between the number and the text but what stands after the number.
    format!(
        "<text:notes-configuration text:note-class=\"footnote\" text:default-style-name=\"Footnote\" \
         text:citation-style-name=\"Footnote_20_Symbol\" text:citation-body-style-name=\"Footnote_20_anchor\" \
         style:num-prefix=\"{}\" style:num-suffix=\"{}\" style:num-format=\"{format}\" text:start-value=\"0\" \
         text:footnotes-position=\"page\" text:start-numbering-at=\"document\"/>",
        xml(&before),
        xml(&format!("{after}{}", room_as_sign(f.notes.foot.sign_room, f.notes.foot.size))),
    )
}

/// The space that is nearest to so much room, in letters so large.
pub fn room_as_sign(room: f64, size: f64) -> char {
    match room / size.max(1.0) {
        part if part > 0.75 => '\u{2003}',
        part if part > 0.4 => '\u{2002}',
        part if part > 0.3 => '\u{2004}',
        _ => '\u{a0}',
    }
}

/// Declares every font that the styles name, which must be done before one is named.
fn declare_fonts(s: &mut String, code: &str) {
    let mut named: Vec<String> = Vec::new();
    for piece in s.split("style:font-name=\"").skip(1) {
        if let Some(name) = piece.split('"').next()
            && !named.iter().any(|known| known == name)
        {
            named.push(name.to_owned());
        }
    }
    for name in named {
        if s.contains(&format!("<style:font-face style:name=\"{name}\"")) {
            continue;
        }
        let generic = if name == xml(code) {
            "style:font-family-generic=\"modern\" style:font-pitch=\"fixed\""
        } else {
            "style:font-family-generic=\"roman\" style:font-pitch=\"variable\""
        };
        let face = format!("<style:font-face style:name=\"{name}\" svg:font-family=\"&apos;{name}&apos;\" {generic}/>");
        if let Some(at) = s.find("</office:font-face-decls>") {
            s.insert_str(at, &face);
        } else if let Some(at) = s.find("<office:styles>") {
            s.insert_str(at, &format!("<office:font-face-decls>{face}</office:font-face-decls>"));
        }
    }
}

/// The styles of the pattern with those of the design in place of its own, and its pages.
pub fn written(default: &str, f: &Form, p: &Particulars) -> String {
    let mut s = default.to_owned();
    // The lines that Writer counts itself.
    if let Some(of) = f.counted() {
        let side = match of.side() {
            Some(Side::Right) => "right",
            Some(Side::Inner) => "inner",
            Some(Side::Outer) => "outer",
            _ => "left",
        };
        let lines = format!(
            "<text:linenumbering-configuration text:number-lines=\"true\" text:offset=\"{}\" style:num-format=\"1\" \
             text:number-position=\"{side}\" text:increment=\"{}\" text:count-empty-lines=\"{}\" \
             text:count-in-text-boxes=\"false\" text:restart-on-page=\"{}\"/>",
            pt(of.gap),
            of.of.every(),
            of.of.empty,
            *of.of.again() == NumbersAgain::Page,
        );
        match span(&s, "<text:linenumbering-configuration", "text:linenumbering-configuration") {
            Some((from, to)) => s.replace_range(from..to, &lines),
            None => {
                if let Some(at) = s.find("</office:styles>") {
                    s.insert_str(at, &lines);
                }
            }
        }
    }
    if f.plain {
        return named_alone(s, f, p);
    }
    if let Some((from, to)) = span(&s, "<style:default-style style:family=\"paragraph\"", "style:default-style") {
        s.replace_range(from..to, &default_style(f, p));
    }
    let all = paragraphs(f);
    let nothing =
        Set { hyphenate: f.text.set.hyphenate, font: f.text.set.font.clone(), size: f.text.set.size, ..Set::default() };
    for style in &all {
        let under = match style.name.as_str() {
            // The colour of the text is said of what every paragraph begins from.
            "Standard" => Set { colour: f.text.set.colour.clone(), ..nothing.clone() },
            _ => {
                all.iter().find(|other| other.name == style.parent()).map_or(nothing.clone(), |other| other.set.clone())
            }
        };
        replace(&mut s, "style:style", &xml(&stored(&style.name)), &style.xml(&under));
    }
    for style in of_words(f, p) {
        let name = style.split('"').nth(1).unwrap_or_default().to_owned();
        replace(&mut s, "style:style", &name, &style);
    }
    for (name, list) in lists(f) {
        replace(&mut s, "text:list-style", &name, &list);
    }
    // A break of the page or of the column that nothing comes after stands in a paragraph of its own.
    for (name, what) in [("Pagebreak", "page"), ("Page Break", "page"), ("Column Break", "column")] {
        let stored = stored(name);
        let style = format!(
            "<style:style style:name=\"{stored}\" style:display-name=\"{name}\" style:family=\"paragraph\" \
             style:parent-style-name=\"Standard\"><style:paragraph-properties fo:break-before=\"{what}\"/></style:style>"
        );
        replace(&mut s, "style:style", &stored, &style);
    }
    // What the text goes round: a frame at the side of the text.
    for (name, side, clear) in [("GkAroundLeft", "left", "right"), ("GkAroundRight", "right", "left")] {
        let style = format!(
            "<style:style style:name=\"{name}\" style:family=\"graphic\"><style:graphic-properties \
             style:wrap=\"parallel\" style:number-wrapped-paragraphs=\"no-limit\" style:wrap-contour=\"false\" \
             style:vertical-pos=\"top\" style:vertical-rel=\"paragraph-content\" style:horizontal-pos=\"{side}\" \
             style:horizontal-rel=\"paragraph\" fo:margin-{clear}=\"12pt\" fo:margin-{side}=\"0pt\" \
             fo:margin-top=\"3pt\" fo:margin-bottom=\"6pt\" fo:padding=\"0pt\" fo:border=\"none\" \
             draw:fill=\"none\" style:shadow=\"none\"/></style:style>"
        );
        replace(&mut s, "style:style", name, &style);
    }
    match span(&s, "<text:notes-configuration text:note-class=\"footnote\"", "text:notes-configuration") {
        Some((from, to)) => s.replace_range(from..to, &notes(f, p)),
        None => {
            if let Some(at) = s.find("</office:styles>") {
                s.insert_str(at, &notes(f, p));
            }
        }
    }
    with_pages(&mut s, f);
    // The fonts whose letters are all as wide.
    let code = f.marks.get("code").map(|mark| mark.font.clone()).unwrap_or_default();
    declare_fonts(&mut s, &code);
    s
}

/// The pattern with the pages as they are to be, and what begins one.
fn with_pages(s: &mut String, f: &Form) {
    let (automatic, master) = super::pages::written(f);
    let (master, frames) = crate::export::frames::with_styles(&master);
    let automatic = automatic + &frames;
    for (tag, new) in [("office:automatic-styles", automatic), ("office:master-styles", master)] {
        let new = format!("<{tag}>{new}</{tag}>");
        match span(s, &format!("<{tag}"), tag) {
            Some((from, to)) => s.replace_range(from..to, &new),
            None => {
                if let Some(at) = s.find("</office:document-styles>") {
                    s.insert_str(at, &new);
                }
            }
        }
    }
}

/// The pattern with every style that the document needs by its name, and nothing said of how it looks but by Writer itself;
/// and with the pages as they are.
fn named_alone(mut s: String, f: &Form, p: &Particulars) -> String {
    let bare = |name: &str, family: &str, parent: &str| {
        let display =
            if stored(name) == name { String::new() } else { format!(" style:display-name=\"{}\"", xml(name)) };
        format!("<style:style style:name=\"{}\"{display} style:family=\"{family}\"{parent}/>", xml(&stored(name)))
    };
    let mut made = String::new();
    let is_there = |s: &str, name: &str| s.contains(&format!("style:name=\"{}\"", xml(&stored(name))));
    for style in paragraphs(f).iter().filter(|style| !is_there(&s, &style.name)) {
        let parent = format!(" style:parent-style-name=\"{}\"", xml(&stored(style.parent())));
        made.push_str(&bare(&style.name, "paragraph", &parent));
    }
    for style in of_words(f, p) {
        let name = style.split('"').nth(1).unwrap_or_default().replace("_20_", " ");
        if !is_there(&s, &name) {
            // What the writer marked is seen: a colour behind words.
            made.push_str(&if name.starts_with("Highlight ") { style.clone() } else { bare(&name, "text", "") });
        }
    }
    for (name, list) in lists(f) {
        if !is_there(&s, &name) {
            made.push_str(&list);
        }
    }
    if let Some(at) = s.find("</office:styles>") {
        s.insert_str(at, &made);
    }
    with_pages(&mut s, f);
    s
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn styles_take_the_places_of_those_in_the_pattern() {
        let mut s = String::from(
            "<office:styles><style:style style:name=\"Standard\" style:family=\"paragraph\" style:class=\"text\" />\
             <style:style style:name=\"Quotations\" style:family=\"paragraph\"><style:paragraph-properties fo:margin-left=\"1in\"/></style:style>\
             </office:styles>",
        );
        for (name, n) in [("Quotations", 1), ("Standard", 2), ("Bibliography", 3)] {
            replace(&mut s, "style:style", name, &format!("<style:style style:name=\"{name}\" new=\"{n}\"/>"));
        }
        assert_eq!(
            s,
            "<office:styles><style:style style:name=\"Standard\" new=\"2\"/>\
             <style:style style:name=\"Quotations\" new=\"1\"/>\
             <style:style style:name=\"Bibliography\" new=\"3\"/></office:styles>"
        );
    }

    #[test]
    fn a_number_is_read_from_its_example() {
        let of = |example: &str| numbering(example).map(|(before, format, after)| format!("{before}|{format}|{after}"));
        assert_eq!(of("1.").as_deref(), Some("|1|."));
        assert_eq!(of("(a)").as_deref(), Some("(|a|)"));
        assert_eq!(of("\u{a7} i").as_deref(), Some("\u{a7} |i|"));
        assert_eq!(of("\u{2022}"), None);
    }

    #[test]
    fn a_language_has_its_land() {
        assert_eq!(language(Some("no")), ("nb".into(), "NO".into()));
        assert_eq!(language(Some("en-gb")), ("en".into(), "GB".into()));
        assert_eq!(language(Some("zh-Hans-CN")), ("zh".into(), "CN".into()));
        assert_eq!(language(Some("grc")), ("grc".into(), "none".into()));
        let said = with_lands(
            "<a fo:country=\"\" fo:language=\"nb\"/><b fo:language=\"el\" x=\"1\"/><c fo:language=\"grc\"/><d fo:country=\"GB\" fo:language=\"en\"/>",
        );
        assert_eq!(
            said,
            "<a fo:country=\"NO\" fo:language=\"nb\"/><b fo:language=\"el\" fo:country=\"GR\" x=\"1\"/><c fo:language=\"grc\"/><d fo:country=\"GB\" fo:language=\"en\"/>"
        );
    }

    #[test]
    fn every_style_rests_on_one_that_is_there() {
        let all = paragraphs(&Form::default());
        for (n, style) in all.iter().enumerate().skip(1) {
            assert!(all[..n].iter().any(|other| other.name == style.parent()), "{} on {}", style.name, style.parent());
            assert!(all[..n].iter().all(|other| other.name != style.name), "{} twice", style.name);
        }
    }
}
