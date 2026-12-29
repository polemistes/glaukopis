//! The text of a document for Writer, set right after Pandoc has written it.
//!
//! Pandoc gives each paragraph a style by what it is, and no more. What it
//! cannot be told is read here from the text itself, and from the remarks that
//! the converter left in it (`<!--gk:name Heading Appendix-->`): which name is
//! in a style of its own, what begins a page, where the contents stand and
//! what they list. The text is read once, from its beginning to its end; what
//! is to be changed is kept, and written when all of it is known.
//!
//! What one paragraph has that others of its style do not, a page that it
//! begins, is a style without a name that rests on its own, as Writer itself
//! writes it.

use std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};
use std::fmt::Write as _;

use roxmltree::Node;

use super::pages;
use super::styles::{
    self, CONTENTS_TITLE, FIGURES_ENTRY, FIGURES_TITLE, Stop, TABLES_ENTRY, TABLES_TITLE, pt, room_as_sign, stored,
};
use super::tables::{Cells, Standing};
use crate::export::form::{Form, MarginNotes, Numbers, Set, Stand};
use crate::export::frames;
use crate::export::numbers::{ANNOTATION, AT_A_TAB, BEFORE_WORDS};
use crate::export::package::xml;

/// What the text comes to, and what the styles of the file must have for it.
#[derive(Debug, Default)]
pub struct Written {
    pub content: String,
    /// The titles of the contents and of the lists, each with the style of names it rests on.
    pub titles: Vec<(&'static str, String)>,
    /// The styles of names that some names have which no contents is to have.
    pub unlisted: BTreeSet<String>,
    /// The formulas whose numbers stand in the text beside them, by their folders in the file.
    pub numbered: Vec<String>,
}

/// What is put in place of a stretch of the text.
struct Edit {
    from: usize,
    to: usize,
    new: String,
}

/// How a page begins, the one that says more after the one that says less.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
enum Begins {
    Column,
    Page,
    /// The usual page, begun anew.
    Usual,
    First,
    Opener,
    Right,
    /// With neither head nor foot.
    Quiet,
    QuietRight,
}

/// One of the lists that Writer fills.
#[derive(Debug, Clone, PartialEq, Eq)]
enum List {
    Contents,
    /// What a sequence counts, by the name of that: `Figure`, `Table`, or a label of the writer's own.
    Of(String),
}

impl List {
    /// The styles of the title of the list and of its entries, and what Writer calls such a list: a list of tables, and one
    /// of figures for all else.
    fn own(&self) -> (&'static str, &'static str, &'static str) {
        match self {
            List::Contents => (CONTENTS_TITLE, "", "table-of-content"),
            List::Of(counted) if counted == "Table" => (TABLES_TITLE, TABLES_ENTRY, "table-index"),
            List::Of(_) => (FIGURES_TITLE, FIGURES_ENTRY, "illustration-index"),
        }
    }
}

/// What is told of a name, as a contents needs it.
struct Head {
    level: u8,
    words: String,
    anchor: String,
    /// In what place of the text its element is written: the tag that begins it, its inside and all of it.
    open: (usize, usize),
    all: (usize, usize),
    /// It is in no contents; as the title of a list, it is in that.
    unlisted: bool,
    title: Option<List>,
}

/// A paragraph, with what it has beside its style.
struct Par {
    /// Where the name of its style is written.
    at: (usize, usize),
    /// The name of its style as it is kept.
    style: String,
    properties: BTreeMap<&'static str, String>,
    stops: Vec<Stop>,
    master: Option<String>,
    head: Option<Head>,
    /// It is an entry of a list that was written out, of what has this name.
    entry: Option<String>,
}

/// How far the reading of some blocks that stand after one another has come.
struct Flow {
    /// The paragraph before, where nothing else stands between.
    before: Option<usize>,
    /// What comes begins anew: it follows a name, a picture, a table or a formula, or is the first.
    opens: bool,
    /// The style that all items of the list have which is being read.
    items: Option<String>,
    /// It is a cell of a table of texts beside each other, whose paragraphs are as those of the text.
    plain: bool,
    /// Its lines are as wide as those of the page.
    wide: bool,
}

impl Flow {
    fn new(opens: bool) -> Flow {
        Flow { before: None, opens, items: None, plain: false, wide: false }
    }
}

struct Reading<'a> {
    xml: &'a str,
    f: &'a Form,
    styles: HashMap<String, styles::Style>,
    /// Of every style without a name that Pandoc wrote: the one it rests on, and what it says beside.
    given: HashMap<&'a str, (String, BTreeMap<&'static str, String>)>,
    /// Those of words that are slanted.
    slanted: HashMap<&'a str, String>,
    /// How wide each table is and its columns, as Pandoc wrote it: kept by the names of their styles.
    linked: HashSet<&'a str>,
    edits: Vec<Edit>,
    pars: Vec<Par>,
    begins: Option<Begins>,
    /// How the pages are numbered now: which of Writer's pages they are ([`pages::numbered`]); and, where that is
    /// another from what begins a page next on, which, and from which number where that is said.
    pages_numbered: String,
    numbering: Option<(String, Option<u32>)>,
    /// The paragraphs that stand for breaks that nothing has come after yet.
    breaks: Vec<(usize, usize)>,
    name: Option<String>,
    unlisted: bool,
    standing: Option<Standing>,
    equation: Option<Stand>,
    /// The numbers that are written into formulas, by the folders of those, and those of them taken out.
    formulas: &'a HashMap<String, String>,
    numbered: Vec<String>,
    /// Where each list goes.
    lists: Vec<(List, (usize, usize), Option<usize>)>,
    /// What is said of the figures and of the tables, with a name to go to it by and the sequence that counts it, which
    /// is of its label: those of `Figure` are listed as figures, those of `Table` as tables, whatever they are said of.
    said: Vec<(String, String, String)>,
    /// The styles of the captions, each with whether it is of tables, and how large its letters are.
    captions: Vec<(String, bool, f64)>,
    /// The name of a block that the next paragraph is to have.
    anchor: Option<&'a str>,
    anchors: usize,
    cells: Cells,
    /// The styles without a name that are made here.
    made: String,
    uprights: BTreeMap<String, String>,
    /// The names of those of paragraphs, by what each says.
    own: HashMap<String, String>,
}

/// The properties of paragraphs that Pandoc writes into a style without a name.
const GIVEN: [(&str, &str); 4] = [
    ("margin-left", "fo:margin-left"),
    ("margin-right", "fo:margin-right"),
    ("text-indent", "fo:text-indent"),
    ("text-align", "fo:text-align"),
];

fn is(node: &Node, name: &str) -> bool {
    node.is_element() && node.tag_name().name() == name
}

/// The value of an attribute by the name it has without its space.
fn attribute<'a>(node: &Node<'a, '_>, name: &str) -> Option<&'a str> {
    node.attributes().find(|a| a.name() == name).map(|a| a.value())
}

/// Where the value of an attribute is written.
fn place(node: &Node, name: &str) -> Option<(usize, usize)> {
    node.attributes().find(|a| a.name() == name).map(|a| (a.range_value().start, a.range_value().end))
}

/// The style of a paragraph, of words, of a table; `frame`s have it by the same name in another space.
fn style_of<'a>(node: &Node<'a, '_>) -> Option<&'a str> {
    attribute(node, "style-name")
}

fn range(node: &Node) -> (usize, usize) {
    (node.range().start, node.range().end)
}

/// Where the tag that begins an element ends.
fn inside(node: &Node) -> usize {
    node.first_child().map_or(node.range().end, |child| child.range().start)
}

/// The words of a paragraph, without its notes.
fn words_in(node: &Node) -> String {
    fn go(node: &Node, out: &mut String) {
        for child in node.children() {
            if child.is_text() {
                out.push_str(child.text().unwrap_or_default());
            } else if is(&child, "note") || is(&child, "frame") || is(&child, "custom-shape") {
                continue;
            } else if is(&child, "s") || is(&child, "line-break") || is(&child, "tab") {
                out.push(' ');
            } else {
                go(&child, out);
            }
        }
    }
    let mut out = String::new();
    go(node, &mut out);
    out.split([' ', '\n', '\t']).filter(|word| !word.is_empty()).collect::<Vec<_>>().join(" ")
}

impl<'a> Reading<'a> {
    fn edit(&mut self, (from, to): (usize, usize), new: impl Into<String>) {
        self.edits.push(Edit { from, to, new: new.into() });
    }

    /// The blocks of something, one after another.
    fn blocks(&mut self, of: Node<'a, '_>, flow: &mut Flow) {
        for node in of.children() {
            if node.is_comment() {
                if let Some(said) = node.text().and_then(|text| text.trim().strip_prefix("gk:")) {
                    self.remark(said, &node, flow);
                }
                continue;
            }
            if !node.is_element() {
                continue;
            }
            match node.tag_name().name() {
                "p" | "h" => self.paragraph(&node, flow),
                "list" => self.list(&node, flow),
                "table" => self.table(&node, flow),
                // A block with a name: the name goes to the paragraph that begins it, where something points to it.
                "section" => {
                    let (inner, whole) = (inside(&node), range(&node));
                    if node.first_child().is_none() {
                        self.edit(whole, "");
                        continue;
                    }
                    self.edit((whole.0, inner), "");
                    self.edit((whole.1 - "</text:section>".len(), whole.1), "");
                    let name = attribute(&node, "name").filter(|name| self.linked.contains(name));
                    self.anchor = name.or(self.anchor);
                    self.blocks(node, flow);
                }
                // What a box shows, which waits to be hung (`boxes.rs`): its text begins anew.
                "frame" | "text-box" => self.blocks(node, &mut Flow::new(true)),
                // What Pandoc makes of the lists is made anew where they are to stand.
                "table-of-content" | "illustration-index" | "table-index" => self.edit(range(&node), ""),
                _ => {}
            }
        }
    }

    fn remark(&mut self, said: &str, node: &Node, flow: &mut Flow) {
        let (what, of) = said.split_once(' ').unwrap_or((said, ""));
        let value = |name: &str| of.split_whitespace().find_map(|part| part.strip_prefix(name)?.strip_prefix('='));
        let stand = match value("stand") {
            Some("left") => Stand::Left,
            Some("right") => Stand::Right,
            _ => Stand::Center,
        };
        match what {
            "name" => self.name = Some(of.trim().to_owned()),
            "unlisted" => self.unlisted = true,
            "table" => self.standing = Some(Standing { stand, within: value("within") == Some("true") }),
            "equation" => self.equation = Some(stand),
            "opener" => self.begin(Begins::Opener),
            "right" => self.begin(Begins::Right),
            "quiet" => self.begin(Begins::Quiet),
            "quiet-right" => self.begin(Begins::QuietRight),
            "numbers" => {
                let mut said = of.split_whitespace();
                let numbers =
                    [Numbers::Arabic, Numbers::Roman, Numbers::RomanLower, Numbers::Letters, Numbers::LettersLower]
                        .into_iter()
                        .find(|n| Some(format!("{n:?}").as_str()) == said.next())
                        .unwrap_or_default();
                let from = said.next().and_then(|n| n.parse::<u32>().ok()).filter(|n| *n > 0);
                let shown = said.next() != Some("0");
                self.begin(Begins::Usual);
                self.numbering = Some((pages::numbered(self.f, numbers, shown), from));
            }
            "toc" | "list" => {
                let list = if what == "toc" { List::Contents } else { List::Of(of.trim().to_owned()) };
                // The name right before it is its title, which Writer writes with it.
                let title = flow.before.filter(|&at| self.pars[at].head.is_some());
                if let Some(head) = title.and_then(|at| self.pars[at].head.as_mut()) {
                    head.title = Some(list.clone());
                }
                self.lists.push((list, range(node), title));
                flow.before = None;
                flow.opens = true;
                return;
            }
            _ => {}
        }
        self.edit(range(node), "");
    }

    fn begin(&mut self, how: Begins) {
        self.begins = self.begins.max(Some(how));
    }

    /// What the paragraph or the table that comes now begins, and the empty paragraphs that stood for it gone: a
    /// break, or the page it is on, with the number of that page where it is said.
    fn begun(&mut self) -> (Option<&'static str>, Option<String>, Option<u32>) {
        for at in std::mem::take(&mut self.breaks) {
            self.edit(at, "");
        }
        let Some(begins) = self.begins.take() else { return (None, None, None) };
        let from = self.numbering.take().and_then(|(numbered, from)| {
            self.pages_numbered = numbered;
            from
        });
        let page = match begins {
            Begins::Column => return (Some("column"), None, None),
            Begins::Page => return (Some("page"), None, None),
            Begins::Usual => pages::USUAL,
            Begins::First => pages::FIRST,
            Begins::Opener => pages::OPENER,
            Begins::Right => pages::RIGHT,
            Begins::Quiet => pages::QUIET,
            Begins::QuietRight => pages::QUIET_RIGHT,
        };
        (None, Some(pages::named(&self.pages_numbered, page)), from)
    }

    fn paragraph(&mut self, node: &Node<'a, '_>, flow: &mut Flow) {
        let (Some(said), Some(at)) = (style_of(node), place(node, "style-name")) else { return };
        let begins = match said {
            "Pagebreak" | "Page_20_Break" => Some(Begins::Page),
            "Column_20_Break" => Some(Begins::Column),
            _ => None,
        };
        if let Some(begins) = begins.filter(|_| node.first_child().is_none()) {
            self.begin(begins);
            self.breaks.push(range(node));
            flow.before = None;
            return;
        }
        if said == "GkAfterTable" {
            // A table has the room after it of its own.
            self.edit(range(node), "");
            return;
        }
        let (style, properties) = self.given.get(said).cloned().unwrap_or_else(|| (said.to_owned(), BTreeMap::new()));
        let mut par = Par { at, style, properties, stops: Vec::new(), master: None, head: None, entry: None };
        let (begins, master, from) = self.begun();
        par.master = master;
        if let Some(begins) = begins {
            par.properties.insert("fo:break-before", begins.to_owned());
        }
        if let Some(from) = from {
            par.properties.insert("style:page-number", from.to_string());
        }
        if let Some(anchor) = self.anchor.take().filter(|_| node.first_child().is_some()) {
            let at = inside(node);
            self.edit((at, at), format!("<text:bookmark text:name=\"{}\"/>", xml(anchor)));
        }
        if is(node, "h") {
            self.named(node, &mut par);
        }
        if let Some(items) = flow.items.as_ref().filter(|_| par.style.starts_with("List_20_")) {
            par.style.clone_from(items);
        }
        if flow.plain && par.style.starts_with("Table_20_") {
            par.style = stored(self.f.ordinary());
        }
        // Pandoc has its own rule for which paragraph begins anew.
        if matches!(par.style.as_str(), "Text_20_body" | "First_20_paragraph") {
            par.style = stored(self.f.ordinary());
        }
        if node.children().any(|n| is(&n, "frame") && style_of(&n) == Some("fr2")) {
            self.equation(node, &mut par, flow.wide);
        }
        let caption = self.caption(&par.style);
        let counted = node.descendants().find(|n| is(n, "sequence")).and_then(|n| attribute(&n, "name"));
        // Where Writer counts lines, all that are not told that they are counted are not.
        if self.f.counted_by.is_some() && !node.children().any(|n| n.is_comment() && n.text() == Some("gk:counted")) {
            par.properties.insert("text:number-lines", "false".to_owned());
        }
        if let Some(counted) = counted {
            let words = words_in(node);
            let anchor = self.anchored(node, "gk-said");
            self.said.push((words, anchor, counted.to_owned()));
        }
        let known = self.styles.get(&par.style).cloned();
        if let Some(style) = &known {
            let set = &style.set;
            if flow.opens && set.first > 0.0 && par.head.is_none() && !self.f.text.indent_always {
                par.properties.entry("fo:text-indent").or_insert_with(|| pt(0.0));
            }
            // Within a line of so many points, what is higher would be cut off.
            let in_text =
                |n: &Node| is(n, "frame") && attribute(n, "anchor-type") == Some("as-char") && in_line(node, n);
            if !style.loose && node.descendants().any(|n| in_text(&n)) {
                par.properties.insert("style:line-height-at-least", pt(set.line));
            }
            self.beside(node, set, &mut par);
            self.upright(node, set.italic);
        }
        if par.style.starts_with("Contents_20_") || [FIGURES_ENTRY, TABLES_ENTRY].iter().any(|e| stored(e) == par.style)
        {
            self.entry(node, &mut par);
        }
        if let Some(before) = flow.before {
            self.between(before, &mut par, known.as_ref());
        }
        self.alone(node, &mut par, flow);
        if let Some((of_table, size)) = caption.filter(|_| flow.wide) {
            self.under(node, of_table, size, &mut par);
        }
        if flow.wide {
            self.pictures(node);
        }
        self.notes(node);
        flow.opens = par.head.is_some()
            || caption.is_some()
            || self.breaks_text(&par.style)
            || [
                "Figure",
                "Equation",
                "Numbered_20_Equation",
                "Title",
                "Subtitle",
                "Author",
                "Affiliation",
                "Role",
                "Date",
                styles::ANCHOR,
            ]
            .iter()
            .any(|style| par.style == *style || par.style.starts_with(&format!("{style}_20_")))
            || par.style == "Half_20_Title";
        self.pars.push(par);
        flow.before = Some(self.pars.len() - 1);
    }

    /// The pictures of a paragraph are told how large they are too, and not only how great a part of the text they
    /// are: Pandoc writes the size they have of themselves, and not every program that opens the file goes by the part.
    fn pictures(&mut self, node: &Node<'a, '_>) {
        let length = |frame: &Node, name: &str| attribute(frame, name)?.strip_suffix("pt")?.parse::<f64>().ok();
        for frame in node.children().filter(|n| is(n, "frame")) {
            let said = attribute(&frame, "rel-width").and_then(part);
            let sizes = said.zip(length(&frame, "width")).zip(length(&frame, "height"));
            let Some(((share, width), height)) = sizes.filter(|((_, width), _)| *width > 0.0) else { continue };
            let wide = self.f.page.column_width() * share;
            for (name, value) in [("width", wide), ("height", height * wide / width)] {
                if let Some(at) = place(&frame, name) {
                    self.edit(at, pt(value));
                }
            }
        }
    }

    /// The style is that of a break between two scenes, after which the text begins anew.
    fn breaks_text(&self, style: &str) -> bool {
        self.f.all_kinds().any(|kind| kind.base == "break" && stored(&kind.style) == style)
    }

    /// Whether a style is that of a caption, at whichever side: whether it is of a table, and how large its letters are.
    fn caption(&self, style: &str) -> Option<(bool, f64)> {
        let is_its = |kind: &str| {
            let rest = style.strip_prefix(&stored(kind));
            rest.is_some_and(|rest| matches!(rest, "" | "_20_Left" | "_20_Right"))
        };
        self.captions.iter().find(|(kind, ..)| is_its(kind)).map(|&(_, of_table, size)| (of_table, size))
    }

    /// What is said of a picture or a table stands as wide as that does, as it does on the pages, and no narrower
    /// than its words can be read in.
    fn under(&self, node: &Node<'a, '_>, of_table: bool, size: f64, par: &mut Par) {
        const LEAST: f64 = 12.0;
        let (hung, thing) = if of_table { (&self.f.tables, "table") } else { (&self.f.figures, "p") };
        let beside = |n: &Node<'a, '_>| {
            if !is(n, thing) {
                return None;
            }
            if of_table {
                return Some((self.width(n)?, hung.stand));
            }
            let stand = match style_of(n)? {
                "Figure" => hung.stand,
                "Figure_20_Left" => Stand::Left,
                "Figure_20_Right" => Stand::Right,
                _ => return None,
            };
            let frame = n.children().find(|n| is(n, "frame"))?;
            Some((part(attribute(&frame, "rel-width")?)?, stand))
        };
        let found = if hung.caption_over {
            node.next_siblings().skip(1).find(Node::is_element)
        } else {
            node.prev_siblings().skip(1).find(Node::is_element)
        };
        let Some((wide, mut stand)) = found.and_then(|n| beside(&n)) else { return };
        if par.style.ends_with("_20_Left") {
            stand = Stand::Left;
        } else if par.style.ends_with("_20_Right") {
            stand = Stand::Right;
        }
        let text = self.f.page.column_width();
        let room = (text - (text * wide).max(LEAST * size)).max(0.0);
        let (left, right) = match stand {
            Stand::Left => (0.0, room),
            Stand::Center => (room / 2.0, room / 2.0),
            Stand::Right => (room, 0.0),
        };
        if room > 1.0 {
            par.properties.insert("fo:margin-left", pt(hung.caption.start + left));
            par.properties.insert("fo:margin-right", pt(hung.caption.end + right));
        }
    }

    /// How wide a table is, in parts of the text: as Pandoc has it from what the converter told it.
    fn width(&self, table: &Node<'a, '_>) -> Option<f64> {
        let name = style_of(table)?;
        let said = |style: &str, what: &str| {
            let at = self.xml.find(&format!("<style:style style:name=\"{style}\""))?;
            let one = self.xml[at..].split("</style:style>").next()?;
            one.split(&format!("{what}=\"")).nth(1)?.split('"').next()
        };
        part(said(name, "style:rel-width")?)
    }

    /// The room between two paragraphs, where the two are so that their styles do not say it.
    fn between(&mut self, before: usize, par: &mut Par, style: Option<&styles::Style>) {
        let Some(style) = style else { return };
        // What the design says of one style right after another: who said a thing stands right under it.
        let names = [&self.pars[before].style, &par.style].map(|name| name.replace("_20_", " "));
        let follows =
            self.f.follows.iter().find(|of| self.named_so(&of.after, &names[0]) && self.named_so(&of.style, &names[1]));
        if let Some(room) = follows.map(|of| of.room) {
            self.pars[before].properties.insert("fo:margin-bottom", pt(room));
            par.properties.insert("fo:margin-top", pt(room));
            return;
        }
        let one = &mut self.pars[before];
        if one.style != par.style || par.head.is_some() {
            return;
        }
        let of_cell = [("Table_20_Contents", &self.f.ruled.cell), ("Table_20_Heading", &self.f.ruled.head_cell)]
            .into_iter()
            .find(|(name, _)| *name == par.style);
        let set = of_cell.map_or(&style.set, |(_, set)| set);
        let usual = set.before.max(set.after);
        // What has no room over or under it has that between them as room under each, but for what stands in a
        // cell, where the last would have it too.
        if let Some(between) = set.between
            && between > 0.0
            && (between - usual).abs() > 0.01
            && (usual > 0.0 || of_cell.is_some())
        {
            one.properties.insert("fo:margin-bottom", pt(set.after.min(between)));
            par.properties.insert("fo:margin-top", pt(between));
        }
    }

    /// Whether a style of the design is the one of this name in Writer.
    fn named_so(&self, design: &str, shown: &str) -> bool {
        const TITLE_PAGE: [&str; 6] = ["Title", "Subtitle", "Author", "Affiliation", "Role", "Date"];
        if design == "title-page" {
            return TITLE_PAGE.contains(&shown);
        }
        self.f.kinds.get(design).is_some_and(|kind| kind.style == shown)
            || self.f.texts.get(design).is_some_and(|text| text.word == shown)
            || self.f.names.iter().any(|name| name.style == design && name.word == shown)
    }

    /// A picture of which nothing is said has no caption to have the room over or under it for it.
    fn alone(&self, node: &Node, par: &mut Par, flow: &Flow) {
        if !["Figure", "Figure_20_Left", "Figure_20_Right"].contains(&par.style.as_str()) {
            return;
        }
        let hung = &self.f.figures;
        let caption = |style: &str| self.caption(style).is_some();
        if hung.caption_over && !flow.before.is_some_and(|at| caption(&self.pars[at].style)) {
            par.properties.insert("fo:margin-top", pt(hung.before));
        }
        let next = node.next_siblings().skip(1).find(Node::is_element);
        let next = next.and_then(|n| n.descendants().find(|n| is(n, "p"))).and_then(|n| style_of(&n));
        if !hung.caption_over && !next.is_some_and(caption) {
            par.properties.insert("fo:margin-bottom", pt(hung.after));
            par.properties.insert("fo:keep-with-next", "auto".to_owned());
        }
    }

    /// A name: in the style that its remark says, with its number set apart, and known for the contents.
    fn named(&mut self, node: &Node<'a, '_>, par: &mut Par) {
        if let Some(name) = self.name.take() {
            par.style = stored(&name);
        }
        let shown = par.style.replace("_20_", " ");
        let name = self.f.names.iter().find(|name| name.word == shown);
        let level = attribute(node, "outline-level").and_then(|level| level.parse().ok()).unwrap_or(1);
        let anchor = self.anchored(node, "gk-name");
        par.head = Some(Head {
            level,
            words: words_in(node),
            anchor,
            open: (node.range().start, inside(node)),
            all: range(node),
            unlisted: std::mem::take(&mut self.unlisted),
            title: None,
        });
        let Some(number) = node.descendants().find(|n| is(n, "span") && style_of(n) == Some(NUMBER)) else { return };
        let own = name.filter(|name| name.number != Set::default());
        match own {
            Some(name) => {
                if let Some(at) = place(&number, "style-name") {
                    self.edit(at, stored(&styles::number_style(&name.word)));
                }
            }
            None => {
                let (inner, whole) = (inside(&number), range(&number));
                self.edit((whole.0, inner), "");
                self.edit((whole.1 - "</text:span>".len(), whole.1), "");
            }
        }
        // The room after it, as near as a space comes to that.
        if let Some(after) = number.next_sibling().filter(|n| n.is_text())
            && self.xml[after.range()].starts_with([' ', '\n'])
            && let Some(name) = name
        {
            let space = room_as_sign(name.number_room, name.set.size);
            if space != '\u{a0}' {
                let at = after.range().start;
                self.edit((at, at + 1), space.to_string());
                if let Some(head) = &mut par.head
                    && let Some(rest) = head.words.strip_prefix(&words_in(&number)).and_then(|w| w.strip_prefix(' '))
                {
                    head.words = format!("{}{space}{rest}", words_in(&number));
                }
            }
        }
    }

    /// The name that a paragraph is gone to by, given one where it has none.
    fn anchored(&mut self, node: &Node<'a, '_>, kind: &str) -> String {
        let known = node.children().find(|n| is(n, "bookmark-start") || is(n, "bookmark"));
        if let Some(name) = known.and_then(|n| attribute(&n, "name")) {
            return name.to_owned();
        }
        self.anchors += 1;
        let name = format!("{kind}-{}", self.anchors);
        if node.first_child().is_some() {
            let at = inside(node);
            self.edit((at, at), format!("<text:bookmark text:name=\"{name}\"/>"));
        }
        name
    }

    /// A formula on a line of its own: a paragraph that holds it as a letter, so that it stands where the
    /// paragraph does and can be moved with it.
    fn equation(&mut self, node: &Node<'a, '_>, par: &mut Par, wide: bool) {
        par.style = stored(styles::EQUATION);
        let align = match self.equation.take() {
            Some(Stand::Left) => Some("start"),
            Some(Stand::Right) => Some("end"),
            _ if self.f.equations != Stand::Center => Some("center"),
            _ => None,
        };
        if let Some(align) = align {
            par.properties.insert("fo:text-align", align.to_owned());
        }
        for frame in node.children().filter(|n| is(n, "frame")) {
            if let Some(at) = place(&frame, "style-name") {
                self.edit(at, "fr1");
            }
            if let Some(at) = place(&frame, "anchor-type") {
                self.edit(at, "as-char");
            }
            // In the middle of the page its number stands at the side, as it does on the pages.
            let folder = frame.children().find(|n| is(n, "object")).and_then(|n| attribute(&n, "href"));
            let number = folder.and_then(|folder| self.formulas.get(folder));
            let middle =
                par.properties.get("fo:text-align").map_or(self.f.equations == Stand::Center, |a| a == "center");
            if let (Some(folder), Some(number), true) = (folder, number, middle && wide) {
                par.style = stored(styles::NUMBERED_EQUATION);
                par.properties.remove("fo:text-align");
                self.numbered.push(folder.to_owned());
                let (from, to) = range(&frame);
                self.edit((from, from), "<text:tab/>");
                self.edit((to, to), format!("<text:tab/>{number}"));
            }
        }
    }

    /// Words that stand at the end of a line and are to come at a tab (`export/numbers.rs`).
    fn is_aside(node: &Node, f: &Form) -> bool {
        let is_its = |style: &str| style == ANNOTATION || f.numbered_by.values().any(|of| stored(&of.style) == style);
        is(node, "span") && style_of(node).is_some_and(is_its) && node.text().is_some_and(|t| t.starts_with(AT_A_TAB))
    }

    /// The words in the margin beside the lines of a paragraph: Pandoc has them at the end of the lines, among the
    /// words, and they are set at the end of the line.
    fn beside(&mut self, node: &Node<'a, '_>, set: &Set, par: &mut Par) {
        let f = self.f;
        let aside = |n: &Node| Self::is_aside(n, f);
        // A number that stands before its line by a tab: Writer keeps none of its own stops before one of the paragraph's.
        let is_number = |n: &Node| {
            is(n, "span")
                && style_of(n)
                    .is_some_and(|s| s == ANNOTATION || f.numbered_by.values().any(|of| stored(&of.style) == s))
        };
        let parts: Vec<Node> = node.children().filter(|n| n.is_element()).collect();
        let is_before = |two: &[Node]| is_number(&two[0]) && !aside(&two[0]) && is(&two[1], "tab");
        if parts.windows(2).any(is_before) {
            par.stops.push(Stop::new(set.first.max(0.0) + BEFORE_WORDS, "left"));
        }
        if !node.children().any(|n| aside(&n)) {
            return;
        }
        let children: Vec<Node<'a, '_>> = node.children().filter(|n| !is(n, "bookmark")).collect();
        for line in children.split(|n| is(n, "line-break")) {
            let from = line.iter().rposition(|n| !aside(n)).map_or(0, |last| last + 1);
            let Some(first) = line.get(from) else { continue };
            for text in line[from..].iter().flat_map(|span| span.descendants()).filter(|n| n.is_text()) {
                let (from, to) = range(&text);
                let words = &self.xml[from..to];
                let trimmed = words.trim_matches('\u{a0}');
                if trimmed.len() != words.len() {
                    self.edits.push(Edit { from, to, new: trimmed.to_owned() });
                }
            }
            let at = first.range().start;
            self.edit((at, at), "<text:tab/>");
        }
        par.stops.push(Stop::new(self.f.page.column_width() - set.start, "right"));
    }

    /// What is stressed in text that leans stands upright, as it does on the pages.
    fn upright(&mut self, node: &Node<'a, '_>, slanted: bool) {
        for child in node.children().filter(|n| n.is_element() && !is(n, "note") && !is(n, "frame")) {
            let mut within = slanted;
            if is(&child, "span")
                && let (Some(name), Some(at)) = (style_of(&child), place(&child, "style-name"))
            {
                let shown = name.replace("_20_", " ");
                if name == "Emphasis" {
                    if slanted {
                        self.edit(at, stored(styles::UPRIGHT));
                    }
                    within = !slanted;
                } else if let Some(said) = self.slanted.get(name) {
                    if slanted {
                        let count = self.uprights.len() + 1;
                        let said = said.replace("=\"italic\"", "=\"normal\"");
                        let own = self.uprights.entry(said).or_insert_with(|| format!("GkT{count}")).clone();
                        self.edit(at, own);
                    }
                } else if self.f.all_kinds().any(|kind| kind.words_set.italic && kind.style_of_words == shown) {
                    within = true;
                }
            }
            self.upright(&child, within);
        }
    }

    /// An entry of a list that was written out: with a tab and the number of the page after its words.
    fn entry(&mut self, node: &Node<'a, '_>, par: &mut Par) {
        let Some(link) = node.children().find(|n| is(n, "a")) else { return };
        let Some(to) = attribute(&link, "href").and_then(|href| href.strip_prefix('#')) else { return };
        par.entry = Some(to.to_owned());
        let at = link.range().end;
        self.edit((at, at), page_of(to));
    }

    /// The paragraphs of the notes of a paragraph, and of what is fastened to it.
    fn notes(&mut self, node: &Node<'a, '_>) {
        for child in node.children().filter(Node::is_element) {
            let is_box = is(&child, "text-box") || is(&child, "custom-shape");
            if is(&child, "note-body") || is_box {
                let mut flow = Flow::new(is_box);
                let begins = self.begins.take();
                self.blocks(child, &mut flow);
                self.begins = begins;
            } else {
                self.notes(&child);
            }
        }
    }

    fn list(&mut self, node: &Node<'a, '_>, flow: &mut Flow) {
        let outermost = flow.items.is_none();
        let mut first = node.descendants().filter(|n| is(n, "p"));
        let paragraph = first.next();
        if outermost {
            flow.items = paragraph.and_then(|p| style_of(&p)).map(str::to_owned);
        }
        let boxed = |p: &Node<'a, '_>| {
            let text = p.first_child().filter(|n| n.is_text())?;
            let sign = self.xml[text.range()].chars().next().filter(|c| matches!(c, '\u{2610}' | '\u{2612}'))?;
            Some((text.range().start, sign))
        };
        let items: Vec<Node> = node.children().filter(|n| is(n, "list-item")).collect();
        let firsts = items.iter().filter_map(|item| item.children().find(|n| is(n, "p")));
        let ticks: Vec<(usize, char)> = firsts.filter_map(|p| boxed(&p)).collect();
        if !ticks.is_empty() && ticks.len() == items.len() {
            if let Some(at) = place(node, "style-name") {
                self.edit(at, stored(styles::TICKS));
            }
            for (at, sign) in ticks {
                let shown = &self.f.ticks[usize::from(sign == '\u{2612}')];
                let shown = if shown.trim().is_empty() { sign.to_string() } else { xml(shown.trim()) };
                // The box, and the space after it.
                self.edit((at, at + sign.len_utf8() + 1), format!("{shown}<text:tab/>"));
            }
        }
        let numbered = |list: &Node<'a, '_>| style_of(list).is_some_and(|name| name.starts_with("Numbering"));
        if numbered(node)
            && let Some(at) = place(node, "style-name")
        {
            let others = node.ancestors().skip(1).filter(|n| is(n, "list") && !numbered(n)).count();
            self.edit(at, stored(&styles::numbered_within(others)));
        }
        for item in items {
            self.blocks(item, flow);
        }
        if outermost {
            flow.items = None;
        }
        flow.opens = false;
    }

    fn table(&mut self, node: &Node<'a, '_>, flow: &mut Flow) {
        let standing = self.standing.take();
        let (begins, master, from) = self.begun();
        let name = style_of(node).unwrap_or_default();
        let row = name == "GkRow";
        let mut properties = String::new();
        if let Some(begins) = begins {
            let _ = write!(properties, " fo:break-before=\"{begins}\"");
        }
        if let Some(from) = from {
            let _ = write!(properties, " style:page-number=\"{from}\"");
        }
        let master = master.map(|m| format!(" style:master-page-name=\"{m}\"")).unwrap_or_default();
        if row {
            // Things that stand beside each other, in a table without lines that the converter wrote.
            let hung = &self.f.figures;
            let _ =
                write!(properties, " fo:margin-top=\"{}\" fo:margin-bottom=\"{}\"", pt(hung.before), pt(hung.after));
            let own = self.cells.next_name();
            self.made.push_str(&super::tables::row(&own, &master, &properties));
            if let Some(at) = place(node, "style-name") {
                self.edit(at, own);
            }
            for (line, row) in node.children().filter(|n| is(n, "table-row")).enumerate() {
                let cells: Vec<Node> = row.children().filter(|n| is(n, "table-cell")).collect();
                for (nth, cell) in cells.iter().enumerate() {
                    let foot = if style_of(cell) == Some("GkRowCellTop") { "top" } else { "bottom" };
                    let own = self.cells.beside(nth, cells.len(), foot, if line > 0 { hung.caption_room } else { 0.0 });
                    if let Some(at) = place(cell, "style-name") {
                        self.edit(at, own);
                    }
                }
            }
        } else {
            let own = self.cells.next_name();
            let after = node.next_siblings().skip(1).find(Node::is_element);
            let said = |style: Option<&str>| style.and_then(|s| self.caption(s)).is_some_and(|(of_table, _)| of_table);
            let over = flow.before.is_some_and(|at| said(Some(&self.pars[at].style)));
            let under = after.is_some_and(|n| said(style_of(&n)));
            let hung = &self.f.tables;
            let within = standing.as_ref().is_some_and(|standing| standing.within);
            let top = if over || within { 0.0 } else { hung.before };
            let foot = if under {
                hung.caption_room
            } else if within {
                0.0
            } else {
                hung.after
            };
            let _ = write!(properties, " fo:margin-top=\"{}\" fo:margin-bottom=\"{}\"", pt(top), pt(foot));
            if under {
                properties.push_str(" fo:keep-with-next=\"always\"");
            }
            let wide = match &standing {
                Some(standing) if !standing.within => self.width(node).map(|wide| format!("{:.1}%", wide * 100.0)),
                _ => Some("100%".to_owned()),
            };
            let stand = standing.as_ref().map_or(Stand::Center, |s| if s.within { Stand::Center } else { s.stand });
            self.made.push_str(&super::tables::table(&own, &master, &properties, stand, wide.as_deref()));
            if let Some(at) = place(node, "style-name") {
                self.edit(at, own);
            }
            let ruled = standing.is_some().then_some(&self.f.ruled);
            for (at, style) in self.cells.of(node, ruled) {
                self.edit(at, style);
            }
        }
        let cells: Vec<Node> = node.descendants().filter(|n| is(n, "table-cell")).collect();
        for cell in cells.into_iter().filter(|cell| cell.ancestors().find(|a| is(a, "table")) == Some(*node)) {
            let mut flow = Flow::new(true);
            flow.plain = !row && standing.is_none();
            let first = self.pars.len();
            self.blocks(cell, &mut flow);
            if row {
                // The room over and under them is that of the table they are in.
                if let Some(par) = self.pars.get_mut(first) {
                    par.properties.insert("fo:margin-top", pt(0.0));
                }
                if let Some(par) =
                    flow.before.and_then(|at| self.pars.get_mut(at)).filter(|par| par.style.contains("Caption"))
                {
                    par.properties.insert("fo:margin-bottom", pt(0.0));
                }
            }
        }
        flow.before = None;
        flow.opens = true;
    }

    /// The style without a name that a paragraph is given, where it has more than its own style says.
    fn own_style(&mut self, par: usize) -> String {
        let par = &mut self.pars[par];
        // The room over a paragraph and that under it are one thing to Writer: one that says the one of its own, and not the
        // other, has none of the other, whatever its style says.
        let is_said = ["fo:margin-top", "fo:margin-bottom"].map(|name| par.properties.contains_key(name));
        if let Some(style) = self.styles.get(&par.style).filter(|_| is_said[0] != is_said[1]) {
            let (over, under, _) = style.room();
            let (name, room) = if is_said[0] { ("fo:margin-bottom", under) } else { ("fo:margin-top", over) };
            par.properties.insert(name, pt(room));
        }
        if par.properties.is_empty() && par.stops.is_empty() && par.master.is_none() {
            return xml(&par.style);
        }
        if self.f.plain {
            // Nothing is said of how it looks, but only where a page begins.
            let kept = ["fo:break-before", "style:page-number", "text:number-lines"];
            par.properties.retain(|name, _| kept.contains(name));
            par.stops.clear();
        }
        let mut said = String::new();
        for (name, value) in &par.properties {
            let _ = write!(said, " {name}=\"{value}\"");
        }
        let master = par.master.as_ref().map(|m| format!(" style:master-page-name=\"{m}\"")).unwrap_or_default();
        let key = format!(
            " style:family=\"paragraph\" style:parent-style-name=\"{}\"{master}><style:paragraph-properties{said}>{}\
             </style:paragraph-properties></style:style>",
            xml(&par.style),
            styles::stops(&par.stops)
        );
        if let Some(known) = self.own.get(&key) {
            return known.clone();
        }
        let name = format!("GkP{}", self.own.len() + 1);
        let _ = write!(self.made, "<style:style style:name=\"{name}\"{key}");
        self.own.insert(key, name.clone());
        name
    }
}

/// A part of the text that is told in hundredths, `40.0%`.
fn part(said: &str) -> Option<f64> {
    said.trim().strip_suffix('%')?.parse::<f64>().ok().map(|part| (part / 100.0).clamp(0.0, 1.0))
}

/// What the converter's filter names the number of a name by (`resources/pandoc/styles.lua`).
const NUMBER: &str = "GkNumber";

/// Whether a frame stands in the line of a paragraph itself, and not in what is fastened to it or in a note.
fn in_line(paragraph: &Node, frame: &Node) -> bool {
    frame.ancestors().skip(1).take_while(|n| n != paragraph).all(|n| !is(&n, "note") && !is(&n, "text-box"))
}

/// The number of the page that something is on, which Writer works out when it opens the file, after a tab: as the
/// style of that page numbers it, *v* before the text and *5* in it, since no form is said (`text:reference-format`
/// says one, and `page` is in arabic figures whatever the page has).
fn page_of(anchor: &str) -> String {
    format!("<text:tab/><text:bookmark-ref text:ref-name=\"{}\">1</text:bookmark-ref>", xml(anchor))
}

/// Every field that Pandoc was given between two pieces of Writer's own (`export/fields.rs`) with its words alone in it: the
/// style that these have goes around the field, since Writer has none within one.
pub fn fields(source: &str) -> String {
    const FIELDS: [&str; 5] = ["page-number", "page-count", "title", "sequence", "bookmark-ref"];
    let Ok(tree) = roxmltree::Document::parse(source) else { return source.to_owned() };
    let mut out = source.to_owned();
    // From the last, so that where the others stand does not move.
    let all: Vec<Node> = tree.descendants().filter(|n| FIELDS.iter().any(|name| is(n, name))).collect();
    for field in all.into_iter().rev().filter(|n| n.children().any(|child| child.is_element())) {
        let (mut around, mut after) = (String::new(), String::new());
        let mut at = field;
        while let (Some(only), true) = (at.first_element_child(), at.children().count() == 1) {
            if !is(&only, "span") {
                break;
            }
            around.push_str(&source[only.range().start..inside(&only)]);
            after.push_str("</text:span>");
            at = only;
        }
        let tag = &source[field.range().start..inside(&field)];
        let close = format!("</text:{}>", field.tag_name().name());
        out.replace_range(field.range(), &format!("{around}{tag}{}{close}{after}", xml(&words_in(&at))));
    }
    out
}

/// The notes that stand beside the text on the pages, each in a text box beside the line that calls it, with its number in
/// both: Writer's own notes stand at the foot or at the end alone.
pub fn notes_beside(source: &str, f: &Form) -> String {
    let Some(MarginNotes { side, gap, width, .. }) = f.notes.beside else { return source.to_owned() };
    let Ok(tree) = roxmltree::Document::parse(source) else { return source.to_owned() };
    let mut out = source.to_owned();
    let is_note = |n: &Node| is(n, "note") && attribute(n, "note-class") == Some("footnote");
    let all: Vec<Node> = tree.descendants().filter(is_note).collect();
    for (nth, note) in all.iter().enumerate().rev() {
        let Some(body) = note.children().find(|n| is(n, "note-body")) else { continue };
        let lines = (frames::about(&words_in(&body), f.notes.foot.size) / width.max(1.0)).ceil().max(1.0);
        let high = lines * f.notes.foot.line;
        let frame = frames::Frame { grows: true, ..frames::Frame::in_margin(side, gap, width, high) };
        let [open, close] = frame.writer(10_000 + nth as u32, f);
        let n = nth + 1;
        let mut inner = source[inside(&body)..body.range().end - "</text:note-body>".len()].to_owned();
        // Its number stands first in it.
        if let Some(at) = inner.find("<text:p").and_then(|p| Some(p + inner[p..].find('>')? + 1)) {
            inner.insert_str(at, &format!("<text:span text:style-name=\"Footnote_20_Symbol\">{n}</text:span>\u{a0}"));
        }
        let call = format!("<text:span text:style-name=\"Footnote_20_anchor\">{n}</text:span>");
        out.replace_range(note.range(), &format!("{call}{open}{inner}{close}"));
    }
    out
}

/// The text as it is to be, of what Pandoc wrote.
pub fn written(source: &str, f: &Form, formulas: &HashMap<String, String>) -> crate::error::Result<Written> {
    let wrong = |e: roxmltree::Error| crate::error::Error::invalid(e.to_string());
    let tree = roxmltree::Document::parse(source).map_err(wrong)?;
    let mut given = HashMap::new();
    let mut slanted = HashMap::new();
    for style in tree.descendants().filter(|n| is(n, "style")) {
        let Some(name) = attribute(&style, "name") else { continue };
        match attribute(&style, "family") {
            Some("paragraph") => {
                let Some(parent) = attribute(&style, "parent-style-name") else { continue };
                let mut properties = BTreeMap::new();
                for said in style.children().filter(|n| is(n, "paragraph-properties")) {
                    for (short, whole) in GIVEN {
                        if let Some(value) = attribute(&said, short) {
                            properties.insert(whole, value.to_owned());
                        }
                    }
                }
                given.insert(name, (parent.to_owned(), properties));
            }
            Some("text") => {
                let said = style.children().find(|n| is(n, "text-properties"));
                if let Some(said) = said.filter(|n| attribute(n, "font-style") == Some("italic")) {
                    slanted.insert(name, source[said.range()].to_owned());
                }
            }
            _ => {}
        }
    }
    let links = tree.descendants().filter(|n| is(n, "a")).filter_map(|n| attribute(&n, "href"));
    let linked = links.filter_map(|href| href.strip_prefix('#')).collect();
    let mut r = Reading {
        xml: source,
        f,
        styles: styles::paragraphs(f).into_iter().map(|style| (stored(&style.name), style)).collect(),
        given,
        slanted,
        linked,
        edits: Vec::new(),
        pars: Vec::new(),
        begins: pages::first_differs(f).then_some(Begins::First),
        pages_numbered: String::new(),
        numbering: None,
        breaks: Vec::new(),
        name: None,
        unlisted: false,
        standing: None,
        equation: None,
        formulas,
        numbered: Vec::new(),
        lists: Vec::new(),
        said: Vec::new(),
        captions: f.captions().into_iter().map(|(kind, table)| (kind.style.clone(), table, kind.set.size)).collect(),
        anchor: None,
        anchors: 0,
        cells: Cells::default(),
        made: String::new(),
        uprights: BTreeMap::new(),
        own: HashMap::new(),
    };
    let Some(body) = tree
        .descendants()
        .find(|n| n.is_element() && n.tag_name().name() == "text" && n.parent().is_some_and(|p| is(&p, "body")))
    else {
        return Ok(Written { content: source.to_owned(), ..Written::default() });
    };
    let mut flow = Flow::new(true);
    flow.wide = true;
    r.blocks(body, &mut flow);
    r.declare(&body);
    Ok(r.finished())
}

impl Reading<'_> {
    /// The sequences that count what is said of figures and tables, declared as Writer declares them, at the head of
    /// the text: those of a label of the writer's own are made as Writer makes one when it is asked for.
    fn declare(&mut self, body: &Node) {
        let mut names: BTreeSet<&str> =
            body.descendants().filter(|n| is(n, "sequence")).filter_map(|n| attribute(&n, "name")).collect();
        let declared = body.children().find(|n| is(n, "sequence-decls"));
        for said in declared.iter().flat_map(|d| d.children()).filter(|n| is(n, "sequence-decl")) {
            if let Some(name) = attribute(&said, "name") {
                names.remove(name);
            }
        }
        if names.is_empty() {
            return;
        }
        let said: String = names
            .iter()
            .map(|name| format!("<text:sequence-decl text:display-outline-level=\"0\" text:name=\"{}\"/>", xml(name)))
            .collect();
        match declared {
            Some(declared) if declared.has_children() => {
                let at = declared.range().end - "</text:sequence-decls>".len();
                self.edit((at, at), said);
            }
            Some(declared) => self.edit(range(&declared), format!("<text:sequence-decls>{said}</text:sequence-decls>")),
            None => {
                let at = inside(body);
                self.edit((at, at), format!("<text:sequence-decls>{said}</text:sequence-decls>"));
            }
        }
    }

    fn finished(mut self) -> Written {
        let mut titles: Vec<(&'static str, String)> = Vec::new();
        let mut unlisted = BTreeSet::new();
        // An entry that was written out is in the style of the level that what it names stands at.
        let levels: HashMap<String, u8> =
            self.pars.iter().filter_map(|p| p.head.as_ref()).map(|head| (head.anchor.clone(), head.level)).collect();
        for par in &mut self.pars {
            if let Some(level) = par.entry.as_ref().and_then(|to| levels.get(to))
                && par.style.starts_with("Contents_20_")
            {
                par.style = format!("Contents_20_{level}");
            }
        }
        let lists = std::mem::take(&mut self.lists);
        let mut seen = 0;
        for (list, at, title) in &lists {
            let name = list.own().0;
            let mut shown = None;
            if let Some(par) = *title {
                let style = std::mem::replace(&mut self.pars[par].style, stored(name));
                titles.push((name, style));
                let own = self.own_style(par);
                if let Some(head) = &self.pars[par].head {
                    shown = Some((own, head.words.clone()));
                    let all = head.all;
                    self.edit(all, "");
                }
            }
            seen += 1;
            let index = self.index(list, seen, name, shown);
            self.edit(*at, index);
        }
        for par in 0..self.pars.len() {
            let head = self.pars[par].head.as_ref();
            if head.is_some_and(|head| head.title.is_some()) {
                continue;
            }
            if let Some(head) = head.filter(|head| head.unlisted) {
                // A name that no contents is to have is a paragraph that looks as one.
                let (open, all) = (head.open, head.all);
                let under = std::mem::take(&mut self.pars[par].style);
                self.pars[par].style = not_listed(&under);
                unlisted.insert(under);
                let own = self.own_style(par);
                self.edit(open, format!("<text:p text:style-name=\"{own}\">"));
                self.edit((all.1 - "</text:h>".len(), all.1), "</text:p>");
                continue;
            }
            let own = self.own_style(par);
            let at = self.pars[par].at;
            if self.xml[at.0..at.1] != own {
                self.edit(at, own);
            }
        }
        let mut made = std::mem::take(&mut self.made);
        for (said, name) in &self.uprights {
            let _ = write!(made, "<style:style style:name=\"{name}\" style:family=\"text\">{said}</style:style>");
        }
        made.push_str(&self.cells.styles());
        made.push_str(&super::tables::rows());
        let content = crate::export::boxes::moved(&self.applied().replace("<!--gk:counted-->", ""));
        let (content, boxes) = crate::export::frames::with_styles(&content);
        made.push_str(&boxes);
        Written {
            content: with_styles(&content, &made),
            titles,
            unlisted,
            numbered: std::mem::take(&mut self.numbered),
        }
    }

    /// A list that Writer fills, with what it would fill it with as the document stands: the numbers of the pages
    /// are worked out when the file is opened, and everything when the writer has Writer do so.
    fn index(&self, list: &List, nth: usize, title: &str, shown: Option<(String, String)>) -> String {
        let entry = |level: usize| {
            let (style, fill) = match list {
                List::Contents => {
                    let at = level.min(self.f.contents_fill.len()) - 1;
                    (format!("Contents_20_{level}"), self.f.contents_fill[at].as_str())
                }
                List::Of(_) => (stored(list.own().1), self.f.lists_fill.as_str()),
            };
            let leader = fill.chars().next().map(|c| format!(" style:leader-char=\"{}\"", xml(&c.to_string())));
            let leader = leader.unwrap_or_default();
            match list {
                List::Contents => format!(
                    "<text:table-of-content-entry-template text:outline-level=\"{level}\" text:style-name=\"{style}\">\
                     <text:index-entry-link-start/><text:index-entry-text/><text:index-entry-tab-stop style:type=\"right\"{leader}/>\
                     <text:index-entry-page-number/><text:index-entry-link-end/>\
                     </text:table-of-content-entry-template>"
                ),
                // Such a list has one kind of entry, without the link, which its entries in the body have all the same.
                List::Of(_) => {
                    let index = list.own().2;
                    format!(
                        "<text:{index}-entry-template text:style-name=\"{style}\"><text:index-entry-text/>\
                         <text:index-entry-tab-stop style:type=\"right\"{leader}/><text:index-entry-page-number/>\
                         </text:{index}-entry-template>"
                    )
                }
            }
        };
        // The figures and the tables are Writer's own lists of what a sequence counts, of their label.
        let index = list.own().2;
        let attributes = match list {
            List::Contents => {
                format!("text:outline-level=\"{}\" text:use-index-marks=\"false\"", self.f.contents_depth)
            }
            List::Of(counted) => format!(
                "text:use-caption=\"true\" text:caption-sequence-name=\"{}\" text:caption-sequence-format=\"text\"",
                xml(counted)
            ),
        };
        let words = shown.as_ref().map(|(_, words)| xml(words)).unwrap_or_default();
        let mut s = format!(
            "<text:{index} text:name=\"gk-list-{nth}\" text:protected=\"true\"><text:{index}-source \
             {attributes}><text:index-title-template text:style-name=\"{}\">{words}</text:index-title-template>",
            stored(title)
        );
        match list {
            List::Contents => (1..=10).for_each(|level| s.push_str(&entry(level))),
            List::Of(_) => s.push_str(&entry(1)),
        }
        let _ = write!(s, "</text:{index}-source><text:index-body>");
        if let Some((style, words)) = shown {
            let _ = write!(
                s,
                "<text:index-title text:name=\"gk-list-{nth}-title\"><text:p text:style-name=\"{style}\">{}</text:p>\
                 </text:index-title>",
                xml(&words)
            );
        }
        let mut line = |style: &str, words: &str, anchor: &str| {
            let _ = write!(
                s,
                "<text:p text:style-name=\"{style}\"><text:a xlink:type=\"simple\" xlink:href=\"#{0}\" \
                 text:style-name=\"Internet_20_link\" text:visited-style-name=\"Internet_20_link\">{1}</text:a>{2}</text:p>",
                xml(anchor),
                xml(words),
                page_of(anchor)
            );
        };
        match list {
            List::Contents => {
                let heads = self.pars.iter().filter_map(|par| par.head.as_ref());
                for head in heads.filter(|h| !h.unlisted && h.title.is_none() && h.level <= self.f.contents_depth) {
                    line(&format!("Contents_20_{}", head.level), &head.words, &head.anchor);
                }
            }
            List::Of(counted) => {
                let style = stored(list.own().1);
                let listed = self.said.iter().filter(|(.., by)| by == counted);
                listed.for_each(|(words, anchor, _)| line(&style, words, anchor));
            }
        }
        let _ = write!(s, "</text:index-body></text:{index}>");
        s
    }

    /// The text with everything that is changed in it; what is within something that is taken away goes with it.
    fn applied(&mut self) -> String {
        let mut edits = std::mem::take(&mut self.edits);
        // What is put in at a place comes before what is changed from there on, and the whole before its parts.
        edits.sort_by_key(|edit| (edit.from, edit.to > edit.from, std::cmp::Reverse(edit.to)));
        let mut out = String::with_capacity(self.xml.len() + edits.len() * 16);
        let mut at = 0;
        for edit in &edits {
            if edit.from < at {
                continue;
            }
            out.push_str(&self.xml[at..edit.from]);
            out.push_str(&edit.new);
            at = edit.to;
        }
        out.push_str(&self.xml[at..]);
        out
    }
}

/// The style of a name that no contents has, by the one it looks as, both as they are kept.
pub fn not_listed(style: &str) -> String {
    format!("{style}_20_Not_20_Listed")
}

/// The text with more styles without a name.
fn with_styles(text: &str, styles: &str) -> String {
    let mut text = text.to_owned();
    if let Some(end) = text.find("</office:automatic-styles>") {
        text.insert_str(end, styles);
        return text;
    }
    let whole = format!("<office:automatic-styles>{styles}</office:automatic-styles>");
    if let Some(empty) = text.find("<office:automatic-styles") {
        let close = text[empty..].find('>').map_or(empty, |close| empty + close + 1);
        text.replace_range(empty..close, &whole);
    } else if let Some(body) = text.find("<office:body>") {
        text.insert_str(body, &whole);
    }
    text
}

#[cfg(test)]
mod tests {
    use super::*;

    fn set(text: &str) -> Written {
        let whole = format!(
            "<office:document-content xmlns:office=\"o\" xmlns:text=\"t\" xmlns:style=\"s\" xmlns:fo=\"f\" xmlns:xlink=\"x\">\
             <office:automatic-styles/><office:body><office:text>{text}</office:text></office:body></office:document-content>"
        );
        let out = written(&whole, &Form::default(), &HashMap::new()).unwrap();
        roxmltree::Document::parse(&out.content).unwrap();
        out
    }

    fn body(text: &str) -> String {
        let out = set(text).content;
        out[out.find("<office:text>").unwrap() + 13..out.find("</office:text>").unwrap()].to_owned()
    }

    #[test]
    fn a_break_that_nothing_comes_after_stays_and_one_before_a_paragraph_is_its_own() {
        let mark = "<text:p text:style-name=\"Page_20_Break\"/>";
        let out = set(&format!("<text:p text:style-name=\"Text_20_body\">a</text:p>{mark}"));
        assert!(out.content.contains(mark), "{}", out.content);
        let out = set(&format!("{mark}{mark}<text:p text:style-name=\"Text_20_body\">a</text:p>"));
        assert!(!out.content.contains("Page_20_Break"), "{}", out.content);
        assert!(out.content.contains("fo:break-before=\"page\""), "{}", out.content);
    }

    #[test]
    fn a_block_with_a_name_is_taken_away_and_its_name_kept_where_something_goes_to_it() {
        let block = |name: &str| {
            format!(
                "<text:section text:name=\"{name}\"><text:p text:style-name=\"Bibliography\">{name}</text:p></text:section>"
            )
        };
        let link = "<text:p text:style-name=\"Footnote\"><text:a xlink:href=\"#here\">b</text:a></text:p>";
        assert_eq!(
            body(&format!("{}{}{link}", block("here"), block("there"))),
            format!(
                "<text:p text:style-name=\"Bibliography\"><text:bookmark text:name=\"here\"/>here</text:p>\
                 <text:p text:style-name=\"Bibliography\">there</text:p>{link}"
            )
        );
    }

    #[test]
    fn a_name_that_is_not_to_be_listed_is_no_name_to_writer() {
        let out = set("<!--gk:unlisted--><text:h text:style-name=\"Heading_20_2\" text:outline-level=\"2\">a</text:h>");
        assert!(out.content.contains(">a</text:p>") && !out.content.contains("<text:h"), "{}", out.content);
        assert_eq!(out.unlisted.into_iter().collect::<Vec<_>>(), ["Heading_20_2"]);
    }
}
