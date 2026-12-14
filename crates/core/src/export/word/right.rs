//! What Pandoc wrote for Word, set right in the text itself: every
//! paragraph in the style it is to have, the tables and the equations where
//! they stand, the lines of verse each by itself with its number in the
//! margin, and a page begun by the paragraph that stands first on it.

use std::collections::{HashMap, HashSet};

use roxmltree::{Document, Node};

use super::edits::{Edits, child, inner, is, run_style, say, style, value, words};
use super::styles::{indents, is_fixed, jc, number_of};
use super::{W, style_id, twips};
use crate::export::form::{Align, Form, Set};
use crate::export::package::xml;

const M: &str = "http://schemas.openxmlformats.org/officeDocument/2006/math";
const DRAWING: &str = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing";

/// The styles that Word is given for what is asked of them here.
struct Known<'a> {
    f: &'a Form,
    fixed: &'a HashSet<String>,
    /// The style of the numbers before the names in a style, by the id of that.
    numbers: HashMap<String, Option<String>>,
    /// The room between a number and its name, in parts of the size of the name.
    rooms: HashMap<String, f64>,
    /// The sets of the text of some elements, by the ids of their styles.
    texts: HashMap<String, &'a Set>,
    /// The room between two paragraphs, by the styles of the first and of the second, where the design says it of the two.
    follows: HashMap<(String, String), f64>,
    line: Option<(String, &'a Set)>,
    /// How far in the paragraphs of a style stand, and their first line, where numbers may stand beside them.
    indents: HashMap<String, (f64, f64, f64)>,
    /// The kinds of paragraph that may stand on words, by the id of their style for words.
    speakers: HashMap<String, (String, &'a Set)>,
}

impl<'a> Known<'a> {
    fn new(f: &'a Form, fixed: &'a HashSet<String>) -> Self {
        let names = || f.names.iter().map(|name| (style_id(&name.word), name));
        let words = f.kinds.values().filter(|kind| kind.words && !kind.style.is_empty());
        let text = &f.text.set;
        let first = if f.text.indent_always { text.first } else { 0.0 };
        let kinds = f.kinds.values().filter(|kind| !kind.style.is_empty()).map(|kind| (&kind.style, &kind.set));
        let texts = f.texts.values().map(|text| (&text.word, &text.set));
        let indents = kinds
            .chain(texts)
            .map(|(name, set)| (style_id(name), (set.start, set.end, set.first)))
            .chain([("FirstParagraph".to_owned(), (text.start, text.end, first))])
            .collect();
        let called = |style: &str| f.kinds.get(style).map(|kind| style_id(&kind.style)).filter(|id| !id.is_empty());
        let follows = f.follows.iter().filter_map(|of| Some(((called(&of.after)?, called(&of.style)?), of.room)));
        Known {
            f,
            fixed,
            follows: follows.collect(),
            indents,
            numbers: names().map(|(id, name)| (id, number_of(name).map(|(number, _)| number))).collect(),
            rooms: names().map(|(id, name)| (id, name.number_room / name.set.size.max(1.0))).collect(),
            texts: f.texts.values().map(|text| (style_id(&text.word), &text.set)).collect(),
            line: f.kinds.get("line").map(|kind| (style_id(&kind.style), &kind.set)),
            speakers: words
                .map(|kind| (format!("{}Char", style_id(&kind.style)), (style_id(&kind.style), &kind.set)))
                .collect(),
        }
    }
}

impl Known<'_> {
    /// What is said of the room over and under a paragraph that stands
    /// between two others, where the design says how far it stands from
    /// either: so far under the first of the two, and no room over the other.
    fn apart(&self, over: Option<&str>, style: &str, under: Option<&str>) -> Option<String> {
        let room = |first: &str, second: &str| self.follows.get(&(first.to_owned(), second.to_owned())).copied();
        let (over, under) = (over.and_then(|over| room(over, style)), under.and_then(|under| room(style, under)));
        let before = over.map(|_| " w:before=\"0\"".to_owned()).unwrap_or_default();
        let after = under.map(|room| format!(" w:after=\"{}\"", twips(room))).unwrap_or_default();
        (over.is_some() || under.is_some()).then(|| format!("<w:spacing{before}{after}/>"))
    }
}

/// What a remark in the text says of what comes after it.
fn remark<'a>(node: Node<'a, '_>) -> Option<(&'a str, &'a str)> {
    let said = node.is_comment().then(|| node.text()).flatten()?.strip_prefix("gk:")?;
    Some(said.split_once(' ').unwrap_or((said, "")))
}

/// What a remark says of something, as `stand=left`.
fn said<'a>(remark: &'a str, of: &str) -> Option<&'a str> {
    remark.split_whitespace().find_map(|part| part.strip_prefix(of)?.strip_prefix('='))
}

fn stands(said_of: &str) -> &'static str {
    match said(said_of, "stand") {
        _ if said(said_of, "within") == Some("true") => "center",
        Some("left") => "left",
        Some("right") => "right",
        _ => "center",
    }
}

/// What is written after a thing, the marks of places left out.
fn next<'a, 'i>(node: Node<'a, 'i>) -> Option<Node<'a, 'i>> {
    node.next_siblings().skip(1).find(|n| n.is_element() && !is_mark(*n))
}

fn before<'a, 'i>(node: Node<'a, 'i>) -> Option<Node<'a, 'i>> {
    node.prev_siblings().skip(1).find(|n| n.is_element() && !is_mark(*n))
}

/// The beginning or the end of a place that can be gone to.
pub fn is_mark(node: Node) -> bool {
    is(node, "bookmarkStart") || is(node, "bookmarkEnd")
}

/// A paragraph with nothing but a new page.
fn is_page_break(node: Node) -> bool {
    let runs = || node.children().filter(Node::is_element);
    let breaks = |run: Node| {
        let mut within = run.children().filter(Node::is_element);
        within.next().is_some_and(|n| is(n, "br") && value(n, "type") == Some("page")) && within.next().is_none()
    };
    is(node, "p") && runs().count() == 1 && runs().all(|run| is(run, "r") && breaks(run))
}

/// Has something in it that is higher than its letters are.
fn is_high(paragraph: Node) -> bool {
    paragraph.descendants().any(|n| is(n, "drawing") || is(n, "pict") || n.has_tag_name((M, "oMath")))
}

/// Is a formula on a line of its own, with no words beside it.
fn is_formula(paragraph: Node) -> bool {
    let mut within = paragraph.children().filter(|n| n.is_element() && !is(*n, "pPr") && !is_mark(*n)).peekable();
    within.peek().is_some() && within.all(|n| n.has_tag_name((M, "oMathPara")))
}

/// The document with all of that right.
pub fn document(text: &str, f: &Form, fixed: &HashSet<String>) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let known = Known::new(f, fixed);
    let mut edits = Edits::default();
    let nodes = || tree.root().descendants();

    // What the remarks say first, as it is asked for where the rest is read.
    let mut called: HashMap<roxmltree::NodeId, String> = HashMap::new();
    let mut tables: HashMap<roxmltree::NodeId, &str> = HashMap::new();
    for (node, (what, of)) in nodes().filter_map(|node| Some((node, remark(node)?))) {
        let following = node.next_siblings().find(|n| n.is_element() && !is_mark(*n));
        match (what, following) {
            ("name", Some(name)) if is(name, "p") => {
                called.insert(name.id(), style_id(of));
            }
            ("table", Some(table)) if is(table, "tbl") => {
                tables.insert(table.id(), stands(of));
            }
            ("equation", Some(equation)) => {
                let place = equation.descendants().find(|n| n.has_tag_name((M, "jc")));
                if let Some(place) = place.and_then(|n| n.attribute_node((M, "val"))) {
                    edits.put(place.range_value(), stands(of));
                }
            }
            _ => {}
        }
        edits.remove(node);
    }

    // A new page is begun as that of an element is, so that a paragraph with nothing but the break in it
    // does not stand on a page of its own where the one before is full.
    for node in nodes().filter(|node| is_page_break(*node)) {
        if node.parent().is_some_and(|of| is(of, "body")) && next(node).is_some_and(|next| !is_page_break(next)) {
            edits.put(node.range(), super::mark("nextPage", "page"));
        }
    }

    // A picture of which nothing is said of the room about it has some in other programs than Word.
    for picture in nodes().filter(|n| n.has_tag_name((DRAWING, "inline")) && n.attribute("distL").is_none()) {
        let at = inner(picture, text) - 1;
        edits.insert(at, " distT=\"0\" distB=\"0\" distL=\"0\" distR=\"0\"");
    }
    for table in nodes().filter(|node| is(*node, "tbl")) {
        set_table(table, tables.get(&table.id()).copied(), &mut edits);
    }
    for paragraph in nodes().filter(|node| is(*node, "p")) {
        let called = called.get(&paragraph.id()).map(String::as_str);
        set_paragraph(paragraph, called, &tables, text, &known, &mut edits);
    }
    edits.done(text)
}

/// A table of text has the lines of its style; one that holds two texts
/// beside each other has none, and neither has that what stands together.
fn set_table(table: Node, stands: Option<&str>, edits: &mut Edits) {
    let Some(of) = child(table, "tblPr") else { return };
    let Some(style) = child(of, "tblStyle") else { return };
    let Some(to) = stands else {
        if value(style, "val") == Some("Table") {
            edits.put(style.range(), "<w:tblStyle w:val=\"Layout\"/>");
        }
        return;
    };
    let wide = child(of, "tblW").map_or(style.range().end, |n| n.range().end);
    edits.insert(wide, format!("<w:jc w:val=\"{to}\"/>"));
    if let Some(jc) = child(of, "jc") {
        edits.remove(jc);
    }
}

/// The table that a paragraph is in, the innermost.
fn table_of<'a, 'i>(node: Node<'a, 'i>) -> Option<Node<'a, 'i>> {
    node.ancestors().find(|n| is(*n, "tbl"))
}

fn set_paragraph(
    p: Node,
    called: Option<&str>,
    tables: &HashMap<roxmltree::NodeId, &str>,
    text: &str,
    known: &Known,
    edits: &mut Edits,
) {
    let f = known.f;
    let had = called.or_else(|| style(p)).unwrap_or("Normal");
    let mut is_now = had.to_owned();
    let mut said: Vec<(&str, String)> = Vec::new();
    let table = table_of(p);
    let of_text = table.is_some_and(|table| tables.contains_key(&table.id()));
    let numbered = child(p, "pPr").and_then(|of| child(of, "numPr")).is_some();
    if had == "Compact" && numbered {
        is_now = "ListParagraph".into();
    } else if of_text && matches!(had, "Compact" | "BodyText" | "FirstParagraph") {
        let head = p
            .ancestors()
            .find(|n| is(*n, "tr"))
            .and_then(|row| child(row, "trPr"))
            .is_some_and(|of| child(of, "tblHeader").is_some());
        is_now = if head { "TableHeading" } else { "TableText" }.into();
    } else if matches!(had, "BodyText" | "FirstParagraph") && is_formula(p) {
        is_now = "Equation".into();
    } else if had == "FirstParagraph" && before(p).is_some_and(|b| is_text(b, known)) {
        // Pandoc has whatever comes after a list, a quotation or a line of verse begin as after a name; it follows on text.
        is_now = "BodyText".into();
    } else if had == "BodyText" && before(p).and_then(style).is_some_and(|of| is_break(of, known)) {
        is_now = "FirstParagraph".into();
    } else if had.starts_with("Heading") && over_a_list(p) {
        // It is in no list itself: by the style made for that, or by what is said of it where it has another.
        match had["Heading".len()..].parse() {
            Ok(level) => is_now = style_id(&super::unlisted(level)),
            Err(_) => said.push(("outlineLvl", "<w:outlineLvl w:val=\"9\"/>".into())),
        }
    }
    // What is said of a thing at a side is in one style, by which a list of such things finds it.
    for (side, align) in [("Left", Align::Start), ("Right", Align::End)] {
        for (what, hung) in [("FigureCaption", &f.figures), ("TableCaption", &f.tables)] {
            if had.strip_prefix(what) == Some(side) {
                is_now = what.into();
                if hung.caption.align != align {
                    said.push(("jc", format!("<w:jc w:val=\"{}\"/>", jc(align))));
                }
            }
        }
    }
    // A figure of which nothing is said stands by itself, with room under it.
    if matches!(had, "Figure" | "FigureLeft" | "FigureRight")
        && !f.figures.caption_over
        && !next(p)
            .and_then(|n| if is(n, "p") { style(n) } else { None })
            .is_some_and(|s| s.starts_with("FigureCaption"))
        && table.is_none()
    {
        said.push(("keepNext", "<w:keepNext w:val=\"0\"/>".into()));
        let room = (twips(f.figures.before), twips(f.figures.after));
        said.push(("spacing", format!("<w:spacing w:before=\"{}\" w:after=\"{}\"/>", room.0, room.1)));
    }
    // The first paragraph of a text in a style of its own begins as the first of the running text does.
    if let Some(set) = known.texts.get(had).filter(|set| set.first > 0.0 && !f.text.indent_always)
        && !before(p).is_some_and(|b| is(b, "p") && style(b) == Some(had))
    {
        said.push(("ind", indents(set.start, set.end, 0.0)));
    }
    if let Some(room) = known.apart(before(p).and_then(style), had, next(p).and_then(style)) {
        said.push(("spacing", room));
    }
    if known.fixed.contains(&is_now) && is_high(p) && !said.iter().any(|(tag, _)| *tag == "spacing") {
        said.push(("spacing", format!("<w:spacing w:line=\"{}\" w:lineRule=\"atLeast\"/>", line_of(known, &is_now))));
    }
    if is_now != had || called.is_some() {
        said.push(("pStyle", format!("<w:pStyle w:val=\"{is_now}\"/>")));
    }

    if let Some(number) = known.numbers.get(had) {
        set_number(p, number.as_deref(), known.rooms.get(had).copied().unwrap_or(0.5), edits);
    }
    if known.line.as_ref().is_some_and(|(line, _)| line == had) {
        edits.put(p.range(), verse(p, &said, table.is_some(), text, known));
        return;
    }
    if let Some(at) = known.indents.get(is_now.as_str()).or(known.indents.get(had)).filter(|_| table.is_none()) {
        // Where the first line is said to begin otherwise already, it does so beside its number too.
        let at = if said.iter().any(|(tag, _)| *tag == "ind") { (at.0, at.1, 0.0) } else { *at };
        hang_number(p, at, text, known, &mut said, edits);
    }
    say(edits, p, text, &said);
}

/// The distance between the lines of a style whose lines are fixed.
fn line_of(known: &Known, id: &str) -> i64 {
    let f = known.f;
    let names = f.names.iter().map(|name| (style_id(&name.word), &name.set));
    let kinds = f.kinds.values().map(|kind| (style_id(&kind.style), &kind.set));
    let texts = f.texts.values().map(|text| (style_id(&text.word), &text.set));
    let found = names.chain(kinds).chain(texts).find(|(of, set)| of == id && is_fixed(set)).map(|(_, set)| set.line);
    twips(found.unwrap_or(f.text.set.line))
}

/// The style is that of a break between two scenes.
fn is_break(style: &str, known: &Known) -> bool {
    known.f.kinds.values().any(|kind| kind.base == "break" && style_id(&kind.style) == style)
}

/// Is a paragraph of text of any kind, after which another is indented: no
/// name, no break, and nothing of what stands by itself.
fn is_text(p: Node, known: &Known) -> bool {
    let Some(had) = style(p).filter(|_| is(p, "p") && !is_formula(p)) else { return false };
    let alone = ["Figure", "TableCaption", "Title", "HalfTitle", "Subtitle", "Author", "Affiliation", "Role", "Date"];
    !known.numbers.contains_key(had) && !alone.iter().any(|of| had.starts_with(of)) && !is_break(had, known)
}

/// A heading over a contents or another list: what is placed after it is that.
fn over_a_list(p: Node) -> bool {
    next(p).is_some_and(|after| {
        let field = |n: Node| {
            n.descendants().any(|n| is(n, "instrText") && n.text().is_some_and(|t| t.trim().starts_with("TOC ")))
        };
        (is(after, "sdt") || is(after, "p")) && field(after)
    })
}

/// The number before a name has its style, and as much room after it as
/// the design says, by the nearest of the spaces there are.
fn set_number(p: Node, style: Option<&str>, room: f64, edits: &mut Edits) {
    let mut runs = p.children().filter(|n| is(*n, "r"));
    let Some(number) = runs.find(|run| run_style(*run) == Some("SectionNumber")) else { return };
    let of = number.descendants().find(|n| is(*n, "rStyle"));
    if let Some(of) = of {
        match style {
            Some(style) => edits.put(of.range(), format!("<w:rStyle w:val=\"{style}\"/>")),
            None => edits.remove(of),
        }
    }
    let space = match room {
        r if r > 0.75 => "\u{2003}",
        r if r > 0.35 => "\u{2002}",
        _ => return,
    };
    let after = runs.next().and_then(|run| child(run, "t")).filter(|t| t.text() == Some(" "));
    if let Some(after) = after {
        edits.put(after.range(), format!("<w:t xml:space=\"preserve\">{space}</w:t>"));
    }
}

// ---- lines, and what stands beside them

/// What stands beside a line and is taken out of it: its number, and what the writer put in the margin.
#[derive(Default)]
struct Aside {
    /// At the left, and at the right: each the words, the style they have, and how far from the text they stand.
    sides: [Vec<(String, &'static str, f64)>; 2],
}

/// The style of a run that stands beside its line.
fn aside(run: Node) -> Option<&'static str> {
    match run_style(run) {
        Some("VerseNumber") => Some("VerseNumber"),
        Some("VerseMargin") => Some("VerseMargin"),
        _ => None,
    }
}

impl Aside {
    /// Takes what stands beside a line out of its runs, at the head and at the end.
    fn taken(runs: &mut Vec<Node>, f: &Form) -> Aside {
        let mut out = Aside::default();
        // Where the lines of the pages are numbered, as here, the text has no numbers of its own beside them.
        let numbered = f.page.lines.is_some();
        for (side, beside) in out.sides.iter_mut().enumerate() {
            loop {
                let run = if side == 0 { runs.first() } else { runs.last() };
                let Some((run, style)) = run.and_then(|run| Some((*run, aside(*run)?))) else { break };
                let said = words(run).trim_matches(['\u{a0}', ' ']).to_owned();
                if side == 0 {
                    runs.remove(0);
                } else {
                    runs.pop();
                }
                if numbered && style == "VerseNumber" {
                    continue;
                }
                let same = beside.last_mut().filter(|(_, of, _)| *of == style);
                match same {
                    Some((before, ..)) if side == 0 => *before = format!("{before} {said}").trim().to_owned(),
                    Some((before, ..)) => *before = format!("{said} {before}").trim().to_owned(),
                    None => {
                        let numbers =
                            if side == 0 { crate::document::Side::Left } else { crate::document::Side::Right };
                        let gap = if style == "VerseNumber" {
                            f.verse.numbers_gap
                        } else {
                            f.verse.annotations_gap(numbers.other()).max(f.verse.numbers_gap)
                        };
                        beside.push((said, style, gap));
                    }
                }
            }
        }
        out
    }

    fn is_empty(&self) -> bool {
        self.sides.iter().all(Vec::is_empty)
    }

    /// What is said of the paragraph so that they stand in the margins, by tabs, and what is
    /// written before its words and after them. The text begins `start` in, and its first line `first` further.
    fn hung(&self, start: f64, first: f64, end: f64, f: &Form) -> (Vec<(&'static str, String)>, String, String) {
        let size = |style: &str| {
            let set = if style == "VerseNumber" { &f.verse.number } else { &f.verse.margin };
            if set.size > 0.0 { set.size } else { f.text.set.size }
        };
        let wide = |(words, style, gap): &(String, &'static str, f64)| {
            gap + words.chars().count() as f64 * size(style) * 0.6 + 4.0
        };
        let run = |(words, style, _): &(String, &'static str, f64)| {
            format!(
                "<w:r><w:rPr><w:rStyle w:val=\"{style}\"/></w:rPr><w:t xml:space=\"preserve\">{}</w:t></w:r>",
                xml(words)
            )
        };
        let tab = "<w:r><w:tab/></w:r>";
        let place = |align: &str, at: f64| format!("<w:tab w:val=\"{align}\" w:pos=\"{}\"/>", twips(at));
        let text_width = f.page.text_width();
        let [left, right] = &self.sides;
        let out_left = left.iter().map(wide).fold(0.0, f64::max);
        let out_right = right.iter().map(wide).fold(0.0, f64::max);
        let (mut tabs, mut head, mut tail) = (String::new(), String::new(), String::new());
        if !left.is_empty() {
            // The outermost stands first in the line.
            let mut left: Vec<_> = left.iter().collect();
            left.sort_by(|a, b| b.2.total_cmp(&a.2));
            for of in left {
                tabs.push_str(&place("right", -of.2));
                head.push_str(&format!("{tab}{}", run(of)));
            }
            tabs.push_str(&place("left", start + first));
            head.push_str(tab);
        }
        let mut right: Vec<_> = right.iter().collect();
        right.sort_by(|a, b| a.2.total_cmp(&b.2));
        for of in right {
            tabs.push_str(&place("left", text_width + of.2));
            tail.push_str(&format!("{tab}{}", run(of)));
        }
        let first = if out_left > 0.0 { -(start + out_left) } else { first };
        let end = if out_right > 0.0 { -out_right } else { end };
        let said = vec![("tabs", format!("<w:tabs>{tabs}</w:tabs>")), ("ind", indents(start, end, first))];
        (said, head, tail)
    }
}

/// The number of a paragraph of prose stands in the margin, where no other line in it has one.
fn hang_number(
    p: Node,
    (start, end, first): (f64, f64, f64),
    text: &str,
    known: &Known,
    said: &mut Vec<(&str, String)>,
    edits: &mut Edits,
) {
    let mut runs: Vec<Node> = p.children().filter(|n| n.is_element() && !is(*n, "pPr")).collect();
    let all = runs.clone();
    let beside = Aside::taken(&mut runs, known.f);
    if runs.len() == all.len() || runs.iter().any(|run| aside(*run).is_some()) {
        return;
    }
    for run in all.iter().filter(|run| !runs.iter().any(|kept| kept.id() == run.id())) {
        edits.remove(*run);
    }
    if beside.is_empty() {
        return;
    }
    let (hung, head, tail) = beside.hung(start, first, end, known.f);
    said.retain(|(tag, _)| *tag != "ind");
    said.extend(hung);
    let at = child(p, "pPr").map_or_else(|| inner(p, text), |of| of.range().end);
    edits.insert(at, head);
    edits.insert(p.range().end - "</w:p>".len(), tail);
}

/// The lines of verse, which Pandoc writes as one paragraph with its lines
/// broken, each a paragraph by itself: so one that is longer than its room
/// goes on further in, and a line can be taken out or put in as any other. An
/// empty line is the room between two stanzas. A line that a speaker or a
/// direction has alone is in the style of that.
fn verse(p: Node, said: &[(&str, String)], within: bool, text: &str, known: &Known) -> String {
    let Some((line, set)) = &known.line else { return text[p.range()].to_owned() };
    let mut lines: Vec<Vec<Node>> = vec![Vec::new()];
    for run in p.children().filter(|n| n.is_element() && !is(*n, "pPr")) {
        let ends = is(run, "r") && child(run, "br").is_some_and(|br| value(br, "type").is_none());
        match (ends, lines.last_mut()) {
            (false, Some(last)) => last.push(run),
            _ => lines.push(Vec::new()),
        }
    }
    // Who speaks a line alone, and whether it goes on with the next in the same stanza.
    let spaces = |run: &Node| is(*run, "r") && words(*run).trim().is_empty();
    let speaker = |run: &Node| run_style(*run).and_then(|style| known.speakers.get(style));
    let speaks: Vec<Option<&(String, &Set)>> = lines
        .iter()
        .map(|runs| {
            let of = runs.iter().find_map(speaker)?;
            let beside = |run: &Node| aside(*run).is_some() || spaces(run);
            runs.iter().all(|run| beside(run) || speaker(run).is_some_and(|other| other.0 == of.0)).then_some(of)
        })
        .collect();
    let of_line = |n: usize| speaks[n].map_or(line.as_str(), |(id, _)| id.as_str());
    let goes_on: Vec<bool> = lines.iter().skip(1).map(|runs| !runs.is_empty()).chain([false]).collect();
    let mut out = String::new();
    let mut apart = false;
    for (n, mut runs) in lines.into_iter().enumerate() {
        if runs.is_empty() {
            apart = !out.is_empty();
            continue;
        }
        let mut of: Vec<(&str, String)> = if n == 0 { said.to_vec() } else { Vec::new() };
        // Within a table there is no margin: there they stand at the head of the line, or at its end, as they are.
        let beside = if within { Aside::default() } else { Aside::taken(&mut runs, known.f) };
        let speaks = speaks[n];
        let (style, set) = speaks.map_or((line.as_str(), *set), |(id, set)| (id.as_str(), *set));
        of.push(("pStyle", format!("<w:pStyle w:val=\"{style}\"/>")));
        let over = (n > 0 && !apart).then(|| of_line(n - 1));
        if speaks.is_none() && apart {
            // Word leaves out the room between two of a style where the style says so: not here.
            of.push(("contextualSpacing", "<w:contextualSpacing w:val=\"0\"/>".into()));
            let over = twips(set.between.unwrap_or(set.before.max(set.after)));
            let under = if goes_on[n] { 0 } else { twips(set.after) };
            of.push(("spacing", format!("<w:spacing w:before=\"{over}\" w:after=\"{under}\"/>")));
        } else if let Some(room) = known.apart(over, style, goes_on[n].then(|| of_line(n + 1))) {
            of.push(("spacing", room));
        }
        let (mut head, mut tail) = (String::new(), String::new());
        if !beside.is_empty() {
            let hung = beside.hung(set.start, set.first, set.end, known.f);
            of.extend(hung.0);
            (head, tail) = (hung.1, hung.2);
        }
        let words: String = runs
            .iter()
            .map(|run| {
                let written = &text[run.range()];
                // In the style of the whole paragraph they need none of their own.
                match speaks.and(run_style(*run)) {
                    Some(own) => written.replacen(&format!("<w:rStyle w:val=\"{own}\" />"), "", 1),
                    None => written.to_owned(),
                }
            })
            .collect();
        out.push_str(&paragraph(&of, &format!("{head}{words}{tail}")));
        apart = false;
    }
    if out.is_empty() { text[p.range()].to_owned() } else { out }
}

/// A paragraph made anew.
pub fn paragraph(said: &[(&str, String)], inner: &str) -> String {
    let plain = format!("<w:document xmlns:w=\"{W}\"><w:p><w:r/></w:p></w:document>");
    let Ok(tree) = Document::parse(&plain) else { return String::new() };
    let Some(p) = tree.descendants().find(|n| is(*n, "p")) else { return String::new() };
    let mut edits = Edits::default();
    say(&mut edits, p, &plain, said);
    let done = edits.done(&plain);
    let (from, to) = (done.find("<w:p>").unwrap_or(0), done.find("</w:document>").unwrap_or(done.len()));
    done[from..to].replacen("<w:r/>", inner, 1)
}

// ---- the notes

/// The notes at the foot of the pages, and the line that parts them from the text as the design has it.
pub fn notes(text: &str, f: &Form, fixed: &HashSet<String>) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let mut edits = Edits::default();
    let n = &f.notes;
    for note in tree.root().descendants().filter(|n| is(*n, "footnote")) {
        match value(note, "type") {
            Some("separator" | "continuationSeparator") => {
                let Some(p) = child(note, "p") else { continue };
                let line = if n.line > 0.0 && n.line_width > 0.0 {
                    format!(
                        "<w:pBdr><w:bottom w:val=\"single\" w:sz=\"{}\" w:space=\"0\" w:color=\"{}\"/></w:pBdr>",
                        ((n.line_width * 8.0).round() as i64).clamp(2, 96),
                        n.line_colour.trim_start_matches('#').to_ascii_uppercase()
                    )
                } else {
                    String::new()
                };
                let room = (f.page.text_width() - n.line).max(0.0);
                edits.put(
                    p.range(),
                    format!(
                        "<w:p><w:pPr>{line}<w:spacing w:before=\"0\" w:after=\"{}\" w:line=\"{}\" w:lineRule=\"exact\"/>\
                         <w:ind w:left=\"0\" w:right=\"{}\" w:firstLine=\"0\"/></w:pPr></w:p>",
                        twips(n.after),
                        twips(n.before.max(1.0)),
                        twips(room)
                    ),
                );
            }
            _ => {
                for p in note.descendants().filter(|n| is(*n, "p")) {
                    if style(p).is_some_and(|style| fixed.contains(style)) && is_high(p) {
                        let line = format!("<w:spacing w:line=\"{}\" w:lineRule=\"atLeast\"/>", twips(n.foot.line));
                        say(&mut edits, p, text, &[("spacing", line)]);
                    }
                }
            }
        }
    }
    edits.done(text)
}

/// The properties of a file that are its own, without those that were said
/// to what made it: they are of no account to anyone else, and the path of
/// the reference style says where on the writer's computer that is, and who they are.
pub fn custom(text: &str) -> String {
    const SAID: [&str; 9] = [
        "bibliography",
        "csl",
        "citation-style",
        "references",
        "nocite",
        "link-citations",
        "suppress-bibliography",
        "reference-section-title",
        "toc-title",
    ];
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let mut edits = Edits::default();
    let ours = |name: &str| name.starts_with("gk-") || SAID.contains(&name);
    for property in tree.root().descendants().filter(|n| n.is_element() && n.tag_name().name() == "property") {
        if property.attribute("name").is_some_and(ours) {
            edits.remove(property);
        }
    }
    edits.done(text)
}
