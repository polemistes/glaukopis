//! What Pandoc wrote for Word, set right in the text itself: every
//! paragraph in the style it is to have, the tables and the equations where
//! they stand, the lines of verse each by itself with what stands beside it in
//! the margin, and a page begun by the paragraph that stands first on it.

use std::collections::{HashMap, HashSet};
use std::fmt::Write as _;

use roxmltree::{Document, Node};

use super::edits::{Edits, child, inner, is, run_style, say, style, value, words};
use super::styles::{indents, is_by_lines, is_fixed, jc, number_of};
use super::{W, style_id, twips};
use crate::export::form::{Align, Form, MarginNotes, Set};
use crate::export::frames::{Frame, about};
use crate::export::numbers::{ANNOTATION, AT_A_TAB, BEFORE_WORDS};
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
    /// How far in the paragraphs of a style stand, and their first line, where numbers may stand beside them.
    indents: HashMap<String, (f64, f64, f64)>,
    /// The sets of those kinds whose lines are paragraphs, by the ids of their styles.
    by_lines: HashMap<String, &'a Set>,
    /// The id of the style of the ordinary kind.
    text: String,
    /// The styles of what can stand at the end of a line.
    asides: HashSet<String>,
    /// How a caption stands, by the id of its style.
    captions: HashMap<String, Align>,
}

impl<'a> Known<'a> {
    fn new(f: &'a Form, fixed: &'a HashSet<String>) -> Self {
        let names = || f.names.iter().map(|name| (style_id(&name.word), name));
        let kinds = || f.all_kinds().filter(|kind| !kind.style.is_empty()).map(|kind| (&kind.style, &kind.set));
        let texts = f.texts.values().map(|text| (&text.word, &text.set));
        let indents =
            kinds().chain(texts).map(|(name, set)| (style_id(name), (set.start, set.end, set.first))).collect();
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
            captions: f.captions().into_iter().map(|(kind, _)| (style_id(&kind.style), kind.set.align)).collect(),
            by_lines: kinds().filter(|(_, set)| is_by_lines(set)).map(|(name, set)| (style_id(name), set)).collect(),
            text: style_id(f.ordinary()),
            asides: f.numbered_by.values().map(|of| style_id(&of.style)).chain([ANNOTATION.to_owned()]).collect(),
        }
    }
}

impl Known<'_> {
    /// The style of a caption, and the side that it was told to stand at; nothing for any other style.
    fn caption<'s>(&self, style: &'s str) -> Option<(&'s str, Option<Align>)> {
        let at = |side: &str| style.strip_suffix(side).filter(|of| self.captions.contains_key(*of));
        if self.captions.contains_key(style) {
            return Some((style, None));
        }
        at("Left").map(|of| (of, Some(Align::Start))).or_else(|| at("Right").map(|of| (of, Some(Align::End))))
    }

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
    let is_in_line = |n: Node| n.has_tag_name((DRAWING, "inline")) || is(n, "pict") || n.has_tag_name((M, "oMath"));
    paragraph.descendants().any(is_in_line)
}

/// Is a formula on a line of its own, with no words beside it.
fn is_formula(paragraph: Node) -> bool {
    let mut within = paragraph.children().filter(|n| n.is_element() && !is(*n, "pPr") && !is_mark(*n)).peekable();
    within.peek().is_some() && within.all(|n| n.has_tag_name((M, "oMathPara")))
}

/// Every field that Pandoc was given between two pieces of Word's own (`export/fields.rs`), whole in the look of the words
/// that it says: Word goes by its code when it works it out anew.
pub fn fields(text: &str) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let mut edits = Edits::default();
    for paragraph in tree.root().descendants().filter(|n| is(*n, "p")) {
        // The runs of the field that have no look, and that of the words in it.
        let mut own: Vec<Node> = Vec::new();
        let mut look: Option<Node> = None;
        let mut within = false;
        for run in paragraph.descendants().filter(|n| is(*n, "r")) {
            let kind = child(run, "fldChar").and_then(|n| value(n, "fldCharType"));
            within |= kind == Some("begin");
            if !within {
                continue;
            }
            match child(run, "rPr") {
                None if kind.is_some() || child(run, "instrText").is_some() => own.push(run),
                found => look = look.or(found),
            }
            if kind == Some("end") {
                if let Some(look) = look.take() {
                    own.iter().for_each(|run| edits.insert(inner(*run, text), &text[look.range()]));
                }
                own.clear();
                within = false;
            }
        }
    }
    edits.done(text)
}

/// The paragraphs of a bibliography without the indents that a newer Pandoc gives each of them (3.15 does, 3.11 not): their style
/// says how they stand, and what a paragraph says itself would hold over that.
pub fn by_their_style(text: &str) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let mut edits = Edits::default();
    for paragraph in tree.root().descendants().filter(|n| is(*n, "p") && style(*n) == Some("Bibliography")) {
        if let Some(own) = child(paragraph, "pPr").and_then(|of| child(of, "ind")) {
            edits.remove(own);
        }
    }
    edits.done(text)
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
    let mut anew: HashMap<roxmltree::NodeId, bool> = HashMap::new();
    for (node, (what, of)) in nodes().filter_map(|node| Some((node, remark(node)?))) {
        let following = node.next_siblings().find(|n| n.is_element() && !is_mark(*n));
        match (what, following) {
            ("name", Some(name)) if is(name, "p") => {
                called.insert(name.id(), style_id(of));
            }
            ("anew", Some(line)) => {
                anew.insert(line.id(), said(of, "more") == Some("true"));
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
        let anew = anew.get(&paragraph.id()).copied();
        set_paragraph(paragraph, (called, anew), &tables, text, &known, &mut edits);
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
    (called, anew): (Option<&str>, Option<bool>),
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
    if let Some((style, Some(align))) = known.caption(had) {
        is_now = style.into();
        if known.captions[style] != align {
            said.push(("jc", format!("<w:jc w:val=\"{}\"/>", jc(align))));
        }
    }
    // A figure of which nothing is said stands by itself, with room under it.
    if matches!(had, "Figure" | "FigureLeft" | "FigureRight")
        && !f.figures.caption_over
        && !next(p).and_then(|n| if is(n, "p") { style(n) } else { None }).is_some_and(|s| known.caption(s).is_some())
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
    // The first line of a paragraph whose lines are paragraphs, after another of its kind: Word leaves out the room between
    // two of a style where the style says so, and not here.
    if let Some((set, more)) = known.by_lines.get(had).zip(anew) {
        let over = twips(set.between.unwrap_or(set.before.max(set.after)));
        let under = if more { 0 } else { twips(set.after) };
        said.push(("contextualSpacing", "<w:contextualSpacing w:val=\"0\"/>".into()));
        said.push(("spacing", format!("<w:spacing w:before=\"{over}\" w:after=\"{under}\"/>")));
    } else if let Some(room) = known.apart(before(p).and_then(style), had, next(p).and_then(style)) {
        said.push(("spacing", room));
    }
    if known.fixed.contains(&is_now) && is_high(p) && !said.iter().any(|(tag, _)| *tag == "spacing") {
        said.push(("spacing", format!("<w:spacing w:line=\"{}\" w:lineRule=\"atLeast\"/>", line_of(known, &is_now))));
    }
    // The text is in the style of the ordinary kind, and what begins as the first of it does is told so.
    if matches!(is_now.as_str(), "BodyText" | "FirstParagraph") {
        let begins = is_now == "FirstParagraph" && f.text.set.first != 0.0 && !f.text.indent_always;
        if begins && !said.iter().any(|(tag, _)| *tag == "ind") {
            said.push(("ind", indents(f.text.set.start, f.text.set.end, 0.0)));
        }
        is_now.clone_from(&known.text);
    }
    if is_now != had || called.is_some() {
        said.push(("pStyle", format!("<w:pStyle w:val=\"{is_now}\"/>")));
    }

    if let Some(number) = known.numbers.get(had) {
        set_number(p, number.as_deref(), known.rooms.get(had).copied().unwrap_or(0.5), edits);
    }
    let at = known.indents.get(is_now.as_str()).or(known.indents.get(had)).filter(|_| table.is_none() && !f.plain);
    // Where the first line is said to begin otherwise already, it does so with words beside it too.
    let is_begun = said.iter().any(|(tag, _)| *tag == "ind");
    hang_aside(p, at.map(|at| if is_begun { (at.0, at.1, 0.0) } else { *at }), known, &mut said, edits);
    // Where Word counts lines, all that are not told that they are counted are not.
    if f.counted_by.is_some() && !p.children().any(|n| n.is_comment() && n.text() == Some("gk:counted")) {
        said.push(("suppressLineNumbers", "<w:suppressLineNumbers/>".into()));
    }
    if f.plain {
        said.retain(|(tag, _)| matches!(*tag, "pStyle" | "outlineLvl" | "suppressLineNumbers"));
    }
    say(edits, p, text, &said);
}

/// The distance between the lines of a style whose lines are fixed.
fn line_of(known: &Known, id: &str) -> i64 {
    let f = known.f;
    let names = f.names.iter().map(|name| (style_id(&name.word), &name.set));
    let kinds = f.all_kinds().map(|kind| (style_id(&kind.style), &kind.set));
    let texts = f.texts.values().map(|text| (style_id(&text.word), &text.set));
    let found = names.chain(kinds).chain(texts).find(|(of, set)| of == id && is_fixed(set)).map(|(_, set)| set.line);
    twips(found.unwrap_or(f.text.set.line))
}

/// The style is that of a break between two scenes.
fn is_break(style: &str, known: &Known) -> bool {
    known.f.all_kinds().any(|kind| kind.base == "break" && style_id(&kind.style) == style)
}

/// Is a paragraph of text of any kind, after which another is indented: no
/// name, no break, and nothing of what stands by itself.
fn is_text(p: Node, known: &Known) -> bool {
    let Some(had) = style(p).filter(|_| is(p, "p") && !is_formula(p)) else { return false };
    let alone = ["Figure", "Title", "HalfTitle", "Subtitle", "Author", "Affiliation", "Role", "Date"];
    !known.numbers.contains_key(had)
        && known.caption(had).is_none()
        && !alone.iter().any(|of| had.starts_with(of))
        && !is_break(had, known)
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

/// A run is of the words that stand at the end of a line and are to come at a tab (`export/numbers.rs`).
fn is_aside(run: Node, known: &Known) -> bool {
    run_style(run).is_some_and(|style| known.asides.contains(style)) && words(run).starts_with(AT_A_TAB)
}

/// The words beside a paragraph stand in the margin, by a tab, where it is one line of the writer's; and anywhere else they come
/// at the next tab of their line.
fn hang_aside(
    p: Node,
    room: Option<(f64, f64, f64)>,
    known: &Known,
    said: &mut Vec<(&str, String)>,
    edits: &mut Edits,
) {
    let f = known.f;
    let runs: Vec<Node> = p.children().filter(|n| n.is_element() && !is(*n, "pPr")).collect();
    let asides: Vec<Node> = runs.iter().copied().filter(|run| is_aside(*run, known)).collect();
    // A number that stands before its line by a tab: where the words after it begin is said, since Word keeps none of its own
    // stops before one that a paragraph has.
    let begins = runs.iter().position(|run| !run_style(*run).is_some_and(|style| known.asides.contains(style)));
    let is_before = begins.is_some_and(|n| n > 0 && child(runs[n], "tab").is_some());
    let mut stops = String::new();
    if let Some((start, _, first)) = room.filter(|_| is_before) {
        let _ = write!(stops, "<w:tab w:val=\"left\" w:pos=\"{}\"/>", twips(start + first + BEFORE_WORDS));
    }
    let mut stopping = |stops: String| {
        if !stops.is_empty() {
            said.push(("tabs", format!("<w:tabs>{stops}</w:tabs>")));
        }
    };
    if asides.is_empty() {
        return stopping(stops);
    }
    for run in &asides {
        // The spaces that stood for it.
        if let Some(text) = child(*run, "t").and_then(|t| t.text().map(|text| (t.range(), text))) {
            let said = xml(text.1.trim_start_matches('\u{a0}'));
            edits.put(text.0, format!("<w:t xml:space=\"preserve\">{said}</w:t>"));
        }
        edits.insert(run.range().start, "<w:r><w:tab/></w:r>");
    }
    let is_one_line = !runs.iter().any(|run| child(*run, "br").is_some());
    let at_the_end = runs[runs.len() - asides.len()..].iter().all(|run| is_aside(*run, known));
    let Some((start, _, first)) = room.filter(|_| is_one_line && at_the_end) else { return stopping(stops) };
    let gap = f.annotations.gap;
    let column = f.page.column_width();
    let own: String = runs.iter().filter(|run| !is_aside(**run, known)).map(|run| words(*run)).collect();
    if start + 0.85 * about(&own, f.text.set.size) > column {
        // Of a paragraph that is longer than a line the last has them, and they stand at the side of the text.
        let _ = write!(stops, "<w:tab w:val=\"right\" w:pos=\"{}\"/>", twips(column));
        return stopping(stops);
    }
    let size = if f.annotations.set.size > 0.0 { f.annotations.set.size } else { f.text.set.size };
    let wide: f64 = asides.iter().map(|run| gap + words(*run).trim().chars().count() as f64 * size * 0.6 + 4.0).sum();
    let _ = write!(stops, "<w:tab w:val=\"left\" w:pos=\"{}\"/>", twips(column + gap));
    stopping(stops);
    said.retain(|(tag, _)| *tag != "ind");
    // The paragraph goes over the margin, where its line has them.
    said.push(("ind", indents(start, -wide, first)));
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

/// The notes that stand beside the text on the pages, each in a text box beside the line that calls it, with its number in
/// both: the text with them, and Word's own notes without them.
pub fn notes_beside(text: &str, notes: &str, f: &Form) -> (String, Option<String>) {
    let as_it_was = || (text.to_owned(), None);
    let Some(MarginNotes { side, gap, width, .. }) = f.notes.beside else { return as_it_was() };
    let (Ok(tree), Ok(of_notes)) = (Document::parse(text), Document::parse(notes)) else { return as_it_was() };
    let by_id: HashMap<&str, Node> = of_notes
        .descendants()
        .filter(|n| is(*n, "footnote") && value(*n, "type").is_none())
        .filter_map(|n| Some((value(n, "id")?, n)))
        .collect();
    let (mut edits, mut without) = (Edits::default(), Edits::default());
    let calls = tree.descendants().filter(|n| is(*n, "footnoteReference"));
    for (nth, call) in calls.enumerate() {
        let (Some(note), Some(run)) = (value(call, "id").and_then(|id| by_id.get(id)), call.parent()) else { continue };
        let lines = (about(&words(*note), f.notes.foot.size) / width.max(1.0)).ceil().max(1.0);
        let frame = Frame { grows: true, ..Frame::in_margin(side, gap, width, lines * f.notes.foot.line) };
        let [open, close] = frame.word(1_000 + nth as u32, f);
        // What is in it, with its number as words; a link would lead by the file of the notes, and is the words alone.
        let mut inner = Edits::default();
        for n in note.descendants() {
            if is(n, "footnoteRef") {
                inner.put(n.range(), format!("<w:t>{}</w:t>", nth + 1));
            } else if is(n, "hyperlink") {
                let (from, to) = (inner_of(n, notes), n.range().end - "</w:hyperlink>".len());
                inner.put(n.range().start..from, "");
                inner.put(to..n.range().end, "");
            }
        }
        let range = note.range();
        let within = inner_of(*note, notes)..range.end - "</w:footnote>".len();
        let said = inner.done_within(notes, within);
        edits.put(call.range(), format!("<w:t>{}</w:t>", nth + 1));
        edits.insert(run.range().end, format!("{open}{said}{close}"));
        without.remove(*note);
    }
    (edits.done(text), Some(without.done(notes)))
}

/// Where the inner of an element begins.
fn inner_of(node: Node, text: &str) -> usize {
    inner(node, text)
}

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
                let room = (f.page.column_width() - n.line).max(0.0);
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
