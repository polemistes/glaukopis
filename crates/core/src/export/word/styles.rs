//! The styles of Word, from the form of a document: one for every kind of
//! paragraph and of words, each saying only what is its own beside the text.

use std::collections::{BTreeSet, HashMap, HashSet};
use std::fmt::Write as _;

use super::{style_id, twips};
use crate::export::form::{Align, Caps, Form, Hung, Name, Set};
use crate::export::package::xml;
use crate::export::pandoc::highlight_style;

/// Lines that are set closer than this, in parts of the size, are fixed:
/// where Word may make a line higher it does so for the letters of many fonts.
const CLOSE: f64 = 1.2;

/// The room that a border or the edge of a ground stands from the text, at most: Word knows no more.
const MOST_INSET: f64 = 31.0;

/// A paragraph style as it is made.
pub struct Style<'a> {
    pub id: String,
    pub name: String,
    based: Option<&'a str>,
    next: Option<&'a str>,
    /// The set it says itself against.
    over: &'a Set,
    set: Set,
    outline: Option<u8>,
    /// The character style that goes with it, and what that is called.
    linked: bool,
}

/// All the styles of a document.
pub struct Styles {
    pub xml: String,
    /// Those whose lines are fixed, in which what is higher would be cut off.
    pub fixed: HashSet<String>,
    /// The room over a paragraph, by the style of it, where there is any.
    pub before: HashMap<String, f64>,
}

/// The lines of a paragraph are fixed, and what is higher than they are is cut off.
pub fn is_fixed(set: &Set) -> bool {
    set.line > 0.0 && set.size > 0.0 && set.line < set.size * CLOSE
}

/// How far apart the lines are: at least so far, so that a picture or a
/// formula in one has its room, and no more than that where the letters have theirs.
pub fn lines(set: &Set) -> String {
    if set.line <= 0.0 {
        return " w:line=\"240\" w:lineRule=\"auto\"".into();
    }
    format!(" w:line=\"{}\" w:lineRule=\"{}\"", twips(set.line), if is_fixed(set) { "exact" } else { "atLeast" })
}

pub fn jc(align: Align) -> &'static str {
    match align {
        Align::Start => "left",
        Align::Middle => "center",
        Align::End | Align::Outer => "right",
        Align::Justified => "both",
    }
}

fn hex(colour: &str) -> String {
    colour.trim_start_matches('#').to_ascii_uppercase()
}

/// Nothing is on, or something is put off that is on around it.
fn toggle(out: &mut String, tag: &str, is: bool, around: bool) {
    if is != around {
        let _ = write!(out, "<w:{tag}{}/>", if is { "" } else { " w:val=\"0\"" });
    }
}

/// What is said of the letters in `set` that is another than in `over`, in the order that Word wants.
pub fn letters(set: &Set, over: &Set) -> String {
    let mut s = String::new();
    if let Some(font) = set.font_beside(over) {
        let font = xml(font);
        let _ = write!(s, "<w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:eastAsia=\"{font}\" w:cs=\"{font}\"/>");
    }
    for (tag, also, is, around) in [("b", "bCs", set.bold, over.bold), ("i", "iCs", set.italic, over.italic)] {
        toggle(&mut s, tag, is, around);
        toggle(&mut s, also, is, around);
    }
    toggle(&mut s, "caps", set.caps == Caps::Upper, over.caps == Caps::Upper);
    toggle(&mut s, "smallCaps", set.caps == Caps::Small, over.caps == Caps::Small);
    toggle(&mut s, "strike", set.strike, over.strike);
    if let Some(colour) = set.colour_beside(over) {
        let _ = write!(s, "<w:color w:val=\"{}\"/>", hex(colour));
    }
    if (set.tracking - over.tracking).abs() > 0.02 {
        let _ = write!(s, "<w:spacing w:val=\"{}\"/>", twips(set.tracking));
    }
    if set.raise.abs() > 0.001 {
        let size = if set.size > 0.0 { set.size } else { over.size };
        let _ = write!(s, "<w:position w:val=\"{}\"/>", (set.raise * size * 2.0).round() as i64);
    }
    if let Some(size) = set.size_beside(over) {
        let _ = write!(s, "<w:sz w:val=\"{0}\"/><w:szCs w:val=\"{0}\"/>", half_points(size));
    }
    if set.underline != over.underline {
        let _ = write!(s, "<w:u w:val=\"{}\"/>", if set.underline { "single" } else { "none" });
    }
    s
}

fn half_points(size: f64) -> i64 {
    ((size * 2.0).round() as i64).max(2)
}

/// Words that stand in another text than the one they are told against:
/// what is not said of them is as there. A thing that is on there and here
/// is said once, since Word takes a thing that is on twice as off.
fn words(set: &Set) -> String {
    let mut s = letters(set, &Set::default());
    if let Some(ground) = &set.ground {
        let _ = write!(s, "<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"{}\"/>", hex(ground));
    }
    s
}

/// The lines of a paragraph that is set so are paragraphs of their own in Word (`export/styled.rs`).
pub fn is_by_lines(set: &Set) -> bool {
    set.lines_apart && set.first < 0.0
}

/// The room over and under a paragraph, and whether there is none between two of the same style.
fn room(set: &Set) -> (f64, f64, bool) {
    let (before, after) = (set.before.max(0.0), set.after.max(0.0));
    let larger = before.max(after);
    match set.between {
        // Word has either the room of the style between two of it, or none.
        Some(between) if between < larger / 2.0 => (before, after, true),
        Some(between) if between > larger => (before, between, false),
        _ => (before, after, false),
    }
}

/// The borders and the ground of a paragraph, and how much further in its text then stands.
fn about(set: &Set) -> (String, f64, f64) {
    let (mut borders, mut start, mut end) = (String::new(), 0.0, 0.0);
    let inset = set.inset.clamp(0.0, MOST_INSET);
    let ground = set.ground.as_deref().map(hex);
    if set.border.is_some() || (ground.is_some() && inset > 0.0) {
        for side in ["top", "left", "bottom", "right"] {
            let line = set.border.as_ref().filter(|b| match side {
                "top" => b.top,
                "left" => b.start,
                "bottom" => b.bottom,
                _ => b.end,
            });
            // Where there is no line, one in the colour of the ground carries the ground out to its edge.
            let (colour, width) = match (line, &ground) {
                (Some(line), _) => (hex(&line.colour), line.width),
                (None, Some(ground)) if inset > 0.0 => (ground.clone(), 0.25),
                _ => continue,
            };
            let width = ((width * 8.0).round() as i64).clamp(2, 96);
            let _ = write!(
                borders,
                "<w:{side} w:val=\"single\" w:sz=\"{width}\" w:space=\"{}\" w:color=\"{colour}\"/>",
                inset.round() as i64
            );
            match side {
                "left" => start = inset,
                "right" => end = inset,
                _ => {}
            }
        }
    }
    let mut s = if borders.is_empty() { borders } else { format!("<w:pBdr>{borders}</w:pBdr>") };
    if let Some(ground) = ground {
        let _ = write!(s, "<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"{ground}\"/>");
    }
    (s, start, end)
}

/// How far in a paragraph and its first line stand.
pub fn indents(start: f64, end: f64, first: f64) -> String {
    let first = if first < 0.0 {
        format!("w:hanging=\"{}\"", twips(-first))
    } else {
        format!("w:firstLine=\"{}\"", twips(first))
    };
    format!("<w:ind w:left=\"{}\" w:right=\"{}\" {first}/>", twips(start), twips(end))
}

/// Everything that is said of a paragraph, in the order that Word wants.
/// `over` is what the style stands on, `hyphenate` whether words are divided at all in the document.
fn paragraph(set: &Set, over: &Set, hyphenate: bool, tabs: &str, outline: Option<u8>) -> String {
    let mut s = String::new();
    toggle(&mut s, "keepNext", set.with_next, over.with_next);
    toggle(&mut s, "keepLines", set.together, over.together);
    let single = |set: &Set| set.widows.max(set.orphans) < 2;
    toggle(&mut s, "widowControl", !single(set), !single(over));
    let (about, more_start, more_end) = about(set);
    s.push_str(&about);
    s.push_str(tabs);
    if hyphenate {
        toggle(&mut s, "suppressAutoHyphens", !set.hyphenate, !over.hyphenate);
    }
    let (before, after, none_between) = room(set);
    let _ = write!(s, "<w:spacing w:before=\"{}\" w:after=\"{}\"{}/>", twips(before), twips(after), lines(set));
    s.push_str(&indents(set.start + more_start, set.end + more_end, set.first));
    toggle(&mut s, "contextualSpacing", none_between, room(over).2);
    let _ = write!(s, "<w:jc w:val=\"{}\"/>", jc(set.align));
    if let Some(level) = outline {
        let _ = write!(s, "<w:outlineLvl w:val=\"{level}\"/>");
    }
    s
}

impl Style<'_> {
    fn xml(&self, hyphenate: bool, tabs: &str) -> String {
        let (id, name) = (&self.id, xml(&shown(&self.name)));
        let own = if is_built_in(id) { "" } else { " w:customStyle=\"1\"" };
        let default = if id == "Normal" { " w:default=\"1\"" } else { "" };
        let mut s =
            format!("<w:style w:type=\"paragraph\"{default}{own} w:styleId=\"{id}\"><w:name w:val=\"{name}\"/>");
        for (tag, of) in [("basedOn", self.based), ("next", self.next)] {
            if let Some(of) = of {
                let _ = write!(s, "<w:{tag} w:val=\"{of}\"/>");
            }
        }
        if self.linked {
            let _ = write!(s, "<w:link w:val=\"{id}Char\"/>");
        }
        s.push_str("<w:qFormat/>");
        let _ = write!(s, "<w:pPr>{}</w:pPr>", paragraph(&self.set, self.over, hyphenate, tabs, self.outline));
        let letters = letters(&self.set, self.over);
        if !letters.is_empty() {
            let _ = write!(s, "<w:rPr>{letters}</w:rPr>");
        }
        s.push_str("</w:style>");
        s
    }
}

/// The styles that Word has itself, by their ids: it shows them in the language of who reads the file.
fn is_built_in(id: &str) -> bool {
    matches!(
        id,
        "Normal"
            | "Title"
            | "Subtitle"
            | "Date"
            | "Bibliography"
            | "FootnoteText"
            | "Caption"
            | "ListParagraph"
            | "TableofFigures"
            | "Header"
            | "Footer"
            | "DefaultParagraphFont"
            | "Hyperlink"
            | "FootnoteReference"
            | "LineNumber"
    ) || ["Heading", "TOC"]
        .iter()
        .any(|of| id.strip_prefix(of).is_some_and(|n| n.len() == 1 && n.chars().all(|c| c.is_ascii_digit())))
}

/// The name of a style as Word writes it where the style is its own.
fn shown(name: &str) -> String {
    let own = is_built_in(&style_id(name));
    let small = matches!(name, "Footnote Text" | "Table of Figures" | "Header" | "Footer") || name.starts_with("TOC ");
    if own && small { name.to_lowercase() } else { name.to_owned() }
}

/// Whether what is written after a paragraph in a style is text, since the paragraph stands alone, and not another of its kind.
fn stands_alone(name: &str) -> bool {
    const ALONE: [&str; 8] = ["Title", "Subtitle", "Author", "Affiliation", "Role", "Date", "Half Title", "Equation"];
    ALONE.contains(&name) || name.starts_with("Figure")
}

fn character(id: &str, name: &str, linked: bool, inner: &str) -> String {
    let own = if is_built_in(id) { "" } else { " w:customStyle=\"1\"" };
    let link = if linked { format!("<w:link w:val=\"{}\"/>", id.trim_end_matches("Char")) } else { String::new() };
    let said = if inner.is_empty() { String::new() } else { format!("<w:rPr>{inner}</w:rPr>") };
    format!(
        "<w:style w:type=\"character\"{own} w:styleId=\"{id}\"><w:name w:val=\"{}\"/>\
         <w:basedOn w:val=\"DefaultParagraphFont\"/>{link}<w:qFormat/>{said}</w:style>",
        xml(name)
    )
}

/// The character style of the numbers before the names in a style, and what
/// it says: nothing where they are as the names are.
pub fn number_of(name: &Name) -> Option<(String, String)> {
    let said = within(&name.number, &name.set);
    (!said.is_empty()).then(|| (format!("{}Number", style_id(&name.word)), said))
}

/// Words that stand in paragraphs of one style alone, told against that.
/// Word takes what is on in the paragraph and in the words as off: so the
/// words say that a thing is off which is on around them.
fn within(words: &Set, around: &Set) -> String {
    let whole = Set {
        font: if words.font.is_empty() { around.font.clone() } else { words.font.clone() },
        size: if words.size > 0.0 { words.size } else { around.size },
        colour: if words.colour.is_empty() { around.colour.clone() } else { words.colour.clone() },
        ..words.clone()
    };
    ["b", "bCs", "i", "iCs", "caps", "smallCaps", "strike"].iter().fold(letters(&whole, around), |said, tag| {
        said.replace(&format!("<w:{tag} w:val=\"0\"/>"), &format!("<w:{tag}/>"))
    })
}

/// The dots on the way to the number of a page, at the right side of the text.
fn at_the_right(f: &Form, fill: &str) -> String {
    let leader = match fill.trim() {
        "" => "",
        "_" => " w:leader=\"underscore\"",
        "-" | "–" => " w:leader=\"hyphen\"",
        "·" | "•" => " w:leader=\"middleDot\"",
        _ => " w:leader=\"dot\"",
    };
    format!("<w:tabs><w:tab w:val=\"right\"{leader} w:pos=\"{}\"/></w:tabs>", twips(f.page.column_width()))
}

/// What is made as styles are.
struct Making<'a> {
    f: &'a Form,
    /// The id of the style of the ordinary kind, and the names of those of captions.
    text: &'a str,
    captions: BTreeSet<String>,
    out: String,
    named: BTreeSet<String>,
    fixed: HashSet<String>,
    before: HashMap<String, f64>,
}

impl<'a> Making<'a> {
    /// A style of this name that nothing has been made of before.
    fn is_new(&mut self, name: &str) -> bool {
        !style_id(name).is_empty() && self.named.insert(style_id(name).to_lowercase())
    }

    /// A paragraph style based on the plainest, said against the text.
    fn add(&mut self, name: &str, set: &Set) {
        self.put(name, set, "", false);
    }

    fn put(&mut self, name: &str, set: &Set, tabs: &str, linked: bool) {
        if !self.is_new(name) {
            return;
        }
        let over = normal(self.f);
        let style = Style {
            id: style_id(name),
            name: name.to_owned(),
            based: (name != "Normal").then_some("Normal"),
            next: (stands_alone(name) || self.captions.contains(name)).then_some(self.text),
            over: &over,
            set: set.clone(),
            outline: None,
            linked,
        };
        self.style(&style, tabs);
    }

    fn style(&mut self, style: &Style, tabs: &str) {
        if is_fixed(&style.set) {
            self.fixed.insert(style.id.clone());
        }
        if style.set.before > 0.0 {
            self.before.insert(style.id.clone(), style.set.before);
        }
        self.out.push_str(&style.xml(self.f.text.set.hyphenate, tabs));
    }

    fn words(&mut self, name: &str, inner: &str) {
        if self.is_new(name) {
            self.out.push_str(&character(&style_id(name), name, false, inner));
        }
    }

    /// A heading, and the same where its name is in no contents.
    fn heading(&mut self, name: &Name) {
        let id = style_id(&name.word);
        if !self.is_new(&name.word) {
            return;
        }
        let of_level = self.f.heading(name.level);
        let based = style_id(&of_level.word);
        let plain = normal(self.f);
        let style = Style {
            id: id.clone(),
            name: if name.usual { format!("heading {}", name.level) } else { name.word.clone() },
            based: Some(if name.usual { "Normal" } else { &based }),
            next: Some(self.text),
            over: if name.usual { &plain } else { &of_level.set },
            set: name.set.clone(),
            outline: Some(name.level - 1),
            linked: true,
        };
        self.style(&style, "");
        let shown = if name.usual { format!("Heading {} Char", name.level) } else { format!("{} Char", name.word) };
        self.out.push_str(&character(&format!("{id}Char"), &shown, true, &letters(&name.set, &plain)));
        if let Some((number, said)) = number_of(name) {
            self.out.push_str(&character(&number, &format!("{} Number", name.word), false, &said));
        }
    }

    /// The style of the name over a list of what is in the document, so deep: as the heading there, and in no list itself.
    fn unlisted(&mut self, level: u8) {
        let name = super::unlisted(level);
        if !self.is_new(&name) {
            return;
        }
        let of_level = self.f.heading(level);
        let based = style_id(&of_level.word);
        let style = Style {
            id: style_id(&name),
            name,
            based: Some(&based),
            next: Some(self.text),
            over: &of_level.set,
            set: of_level.set.clone(),
            outline: Some(9),
            linked: false,
        };
        self.style(&style, "");
    }

    /// Pictures, or tables, and what is said of them, at each side.
    fn hung(&mut self, what: &str, hung: &Hung, sides: bool) {
        let plain = normal(self.f);
        // The room over and under what stands first, and the same of what stands under that.
        let (over, under) = ((hung.before, hung.caption_room), (hung.caption_room, hung.after));
        let (said, thing) = if hung.caption_over { (over, under) } else { (under, over) };
        for (caption, _) in self.f.captions().into_iter().filter(|(_, of_table)| *of_table != sides) {
            let words = Set {
                before: said.0,
                after: said.1,
                between: None,
                with_next: hung.caption_over,
                first: 0.0,
                sign: String::new(),
                ..caption.set.clone()
            };
            self.add(&caption.style, &words);
        }
        if sides {
            for (name, align) in [("", Align::Middle), (" Left", Align::Start), (" Right", Align::End)] {
                let set = Set {
                    // As high as the picture.
                    line: 0.0,
                    before: thing.0,
                    after: thing.1,
                    between: None,
                    with_next: !hung.caption_over,
                    first: 0.0,
                    hyphenate: false,
                    align,
                    ..plain.clone()
                };
                self.add(&format!("{what}{name}"), &set);
            }
        }
    }
}

/// The text with nothing further in and no room about it: what every style stands on.
pub fn normal(f: &Form) -> Set {
    Set {
        start: 0.0,
        end: 0.0,
        first: 0.0,
        before: 0.0,
        after: 0.0,
        between: None,
        with_next: false,
        together: false,
        ground: None,
        border: None,
        inset: 0.0,
        sign: String::new(),
        run_in: None,
        ..f.text.set.clone()
    }
}

/// The language as Word has it: with a country, which its tools for spelling go by.
fn language(tag: Option<&str>) -> String {
    let tag = tag.map(str::trim).filter(|tag| !tag.is_empty()).unwrap_or("en-US");
    let with_country = match tag.to_ascii_lowercase().as_str() {
        "en" => "en-US",
        "nb" | "no" => "nb-NO",
        "nn" => "nn-NO",
        "de" => "de-DE",
        "fr" => "fr-FR",
        "es" => "es-ES",
        "it" => "it-IT",
        "el" => "el-GR",
        "sv" => "sv-SE",
        "da" => "da-DK",
        "nl" => "nl-NL",
        _ => tag,
    };
    xml(with_country)
}

/// The styles that Word is given where nothing is said of how they look: those of the pattern, which are much as Word's
/// own, and every other that the document needs by its name alone.
pub fn named_alone(pattern: &str, f: &Form, highlights: &BTreeSet<String>) -> String {
    let all = styles(f, None, highlights).xml;
    let Ok(tree) = roxmltree::Document::parse(&all) else { return pattern.to_owned() };
    let is_style = |n: &roxmltree::Node| n.has_tag_name((super::W, "style"));
    let id = |n: &roxmltree::Node| n.attribute((super::W, "styleId")).unwrap_or_default().to_owned();
    let mut out = String::new();
    for style in tree.descendants().filter(is_style) {
        if pattern.contains(&format!("w:styleId=\"{}\"", id(&style))) {
            continue;
        }
        // What was marked by the writer is seen, and so is what is raised as the sign of a note.
        if id(&style).starts_with("Highlight") {
            out.push_str(&all[style.range()]);
            continue;
        }
        let head = &all[style.range().start
            ..all[style.range()].find('>').map_or(style.range().end, |n| style.range().start + n + 1)];
        let kept = ["name", "basedOn", "next", "link", "qFormat"];
        let inner: String = style
            .children()
            .filter(|n| n.is_element() && kept.contains(&n.tag_name().name()))
            .map(|n| all[n.range()].to_owned())
            .collect();
        let outline = style.descendants().find(|n| n.has_tag_name((super::W, "outlineLvl")));
        let outline = outline.map(|n| format!("<w:pPr>{}</w:pPr>", &all[n.range()])).unwrap_or_default();
        out.push_str(&format!("{head}{inner}{outline}</w:style>"));
    }
    pattern.replacen("</w:styles>", &format!("{out}</w:styles>"), 1)
}

/// The styles of a document, with one for each colour behind words in it.
pub fn styles(f: &Form, tag: Option<&str>, highlights: &BTreeSet<String>) -> Styles {
    let captions = f.captions().into_iter().map(|(kind, _)| kind.style.clone()).collect();
    let ordinary = style_id(f.ordinary());
    let mut m = Making {
        f,
        text: &ordinary,
        captions,
        out: String::new(),
        named: BTreeSet::new(),
        fixed: HashSet::new(),
        before: HashMap::new(),
    };
    let (text, plain) = (&f.text.set, normal(f));
    let font = xml(&text.font);
    let _ = write!(
        m.out,
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<w:styles \
         xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" \
         xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml/2006/main\"><w:docDefaults><w:rPrDefault><w:rPr>\
         <w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:eastAsia=\"{font}\" w:cs=\"{font}\"/>{}\
         <w:lang w:val=\"{}\" w:eastAsia=\"zh-CN\" w:bidi=\"ar-SA\"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>{}\
         <w:spacing w:before=\"0\" w:after=\"0\"{}/></w:pPr></w:pPrDefault></w:docDefaults>\
         <w:latentStyles w:defLockedState=\"0\" w:defUIPriority=\"0\" w:defSemiHidden=\"0\" \
         w:defUnhideWhenUsed=\"0\" w:defQFormat=\"0\" w:count=\"276\"/>",
        // Everything but the font, which is said for every kind of letters.
        letters(&Set { font: String::new(), ..plain.clone() }, &Set { raise: 0.0, ..Set::default() }),
        language(tag),
        if text.widows.max(text.orphans) < 2 { "<w:widowControl w:val=\"0\"/>" } else { "" },
        lines(&plain),
    );
    m.out.push_str(
        "<w:style w:type=\"character\" w:default=\"1\" w:styleId=\"DefaultParagraphFont\">\
         <w:name w:val=\"Default Paragraph Font\"/><w:uiPriority w:val=\"1\"/><w:semiHidden/></w:style>",
    );

    m.add("Normal", &plain);
    let whole = Set { start: text.start, end: text.end, first: text.first, ..plain.clone() };
    let whole = Set { before: text.before, after: text.after, between: text.between, ..whole };
    m.add(f.ordinary(), &whole);
    m.add("Compact", &plain);

    let of = &f.title_page;
    for (name, set) in [
        ("Title", &of.title),
        ("Subtitle", &of.subtitle),
        ("Author", &of.authors),
        ("Affiliation", &of.affiliation),
        ("Role", &of.roles),
        ("Date", &of.date),
        ("Half Title", &of.half_title),
    ] {
        m.add(name, set);
    }

    for name in &f.names {
        m.heading(name);
    }
    for level in 1..=6 {
        m.unlisted(level);
    }
    for (n, (set, fill)) in f.contents.iter().zip(&f.contents_fill).enumerate() {
        m.put(&format!("TOC {}", n + 1), set, &at_the_right(f, fill), false);
    }
    m.put("Table of Figures", &f.lists, &at_the_right(f, &f.lists_fill), false);

    m.hung("Figure", &f.figures, true);
    m.hung("Table", &f.tables, false);
    m.add("Equation", &f.equation);
    let flat = |set: &Set| Set { between: None, ..set.clone() };
    m.add("Table Text", &flat(&f.ruled.cell));
    m.add("Table Heading", &flat(&f.ruled.head_cell));
    table_style(f, &mut m.out);

    let entry = &f.bibliography.set;
    m.add("Bibliography", &Set { before: 0.0, after: f.bibliography.between, between: None, ..entry.clone() });
    m.add("Footnote Text", &f.notes.foot);
    m.add("Footnote Block Text", &Set { start: f.notes.foot.start + f.text.step, first: 0.0, ..f.notes.foot.clone() });
    m.add("Endnotes", &f.notes.end);

    // The items of a list stand as far in as their level says (`lists.rs`).
    if let Some(item) = f.items.first() {
        m.add("List Paragraph", &Set { sign: String::new(), ..item.clone() });
    }
    for (name, margin) in [("Header", &f.header), ("Footer", &f.footer)] {
        m.add(name, &Set { before: 0.0, after: 0.0, between: None, with_next: false, ..margin.set.clone() });
    }

    // The kinds of paragraph and of words, each by the name that the document has for it.
    for kind in f.all_kinds() {
        let has_both = !kind.style.is_empty() && !kind.style_of_words.is_empty();
        if !kind.style.is_empty() {
            // Where each line is a paragraph (`styled.rs`) they stand close, and what is between two paragraphs is
            // said where one begins (`right.rs`).
            let between = if is_by_lines(&kind.set) { Some(0.0) } else { kind.set.between };
            m.put(&kind.style, &Set { between, sign: String::new(), ..kind.set.clone() }, "", has_both);
        }
        if !kind.style_of_words.is_empty() && m.is_new(&kind.style_of_words) {
            let id = style_id(&kind.style_of_words);
            m.out.push_str(&character(&id, &kind.style_of_words, has_both, &words(&kind.words_set)));
        }
    }
    // The text of the elements that have a style of their own.
    for text in f.texts.values() {
        m.add(&text.word, &text.set);
    }

    let mark = |of: &str| f.marks.get(of).cloned().unwrap_or_default();
    let level = |set: &Set| Set { raise: 0.0, size: 0.0, ..set.clone() };
    m.words("Verbatim Char", &words(&mark("code")));
    m.words("Section Number", "");
    m.words("Annotation", &words(&f.annotations.set));
    for of in f.numbered_by.values() {
        m.words(&of.style, &words(of.usual_set()));
    }
    m.words("Hyperlink", "");
    let raised = format!("{}<w:vertAlign w:val=\"superscript\"/>", words(&level(&f.notes.call)));
    if m.is_new("Footnote Reference") {
        m.out.push_str(&character("FootnoteReference", "footnote reference", false, &raised));
    }
    for colour in highlights {
        let inner = format!("<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"{}\"/>", hex(colour));
        m.words(&highlight_style(colour), &inner);
    }
    m.out.push_str("</w:styles>");
    Styles { xml: m.out, fixed: m.fixed, before: m.before }
}

/// The lines, the room and the grounds of a table; and a table without
/// any, which holds what stands together.
fn table_style(f: &Form, out: &mut String) {
    let r = &f.ruled;
    let colour = hex(&r.line_colour);
    let line = |side: &str, width: f64| {
        let width = ((width * 8.0).round() as i64).clamp(2, 96);
        format!("<w:{side} w:val=\"single\" w:sz=\"{width}\" w:space=\"0\" w:color=\"{colour}\"/>")
    };
    let mut borders = String::new();
    for (is, side, width) in [
        (r.top, "top", r.outer_width),
        (r.sides, "left", r.outer_width),
        (r.foot, "bottom", r.outer_width),
        (r.sides, "right", r.outer_width),
        (r.rows, "insideH", r.line_width),
        (r.columns, "insideV", r.line_width),
    ] {
        if is && width > 0.0 {
            borders.push_str(&line(side, width));
        }
    }
    let shade = |colour: &Option<String>| {
        colour.as_deref().map_or(String::new(), |colour| {
            format!("<w:shd w:val=\"clear\" w:color=\"auto\" w:fill=\"{}\"/>", hex(colour))
        })
    };
    let under = if r.head && r.line_width > 0.0 {
        format!("<w:tcBorders>{}</w:tcBorders>", line("bottom", r.line_width))
    } else {
        String::new()
    };
    let part = |of: &str, said: String| {
        if said.is_empty() {
            said
        } else {
            format!("<w:tblStylePr w:type=\"{of}\"><w:tcPr>{said}</w:tcPr></w:tblStylePr>")
        }
    };
    let (room, beside) = (twips(r.cell_room), twips(r.cell_sides));
    let _ = write!(
        out,
        "<w:style w:type=\"table\" w:default=\"1\" w:customStyle=\"1\" w:styleId=\"Table\"><w:name w:val=\"Table\"/><w:qFormat/>\
         <w:tblPr><w:tblStyleRowBandSize w:val=\"1\"/><w:tblInd w:w=\"0\" w:type=\"dxa\"/><w:tblBorders>{borders}</w:tblBorders>\
         <w:tblCellMar><w:top w:w=\"{room}\" w:type=\"dxa\"/><w:left w:w=\"{beside}\" w:type=\"dxa\"/>\
         <w:bottom w:w=\"{room}\" w:type=\"dxa\"/><w:right w:w=\"{beside}\" w:type=\"dxa\"/></w:tblCellMar></w:tblPr>{}{}</w:style>",
        part("firstRow", format!("{under}{}", shade(&r.head_ground))),
        part("band2Horz", shade(&r.other_ground)),
    );
    let beside = twips(super::LAYOUT_SIDES);
    let _ = write!(
        out,
        "<w:style w:type=\"table\" w:customStyle=\"1\" w:styleId=\"Layout\"><w:name w:val=\"Layout\"/><w:qFormat/>\
         <w:tblPr><w:tblInd w:w=\"0\" w:type=\"dxa\"/><w:tblCellMar><w:top w:w=\"0\" w:type=\"dxa\"/>\
         <w:left w:w=\"{beside}\" w:type=\"dxa\"/><w:bottom w:w=\"0\" w:type=\"dxa\"/>\
         <w:right w:w=\"{beside}\" w:type=\"dxa\"/></w:tblCellMar></w:tblPr></w:style>",
    );
}
