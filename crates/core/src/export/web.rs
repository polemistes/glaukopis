//! The design of a document as a style sheet: for a page of the web, and for
//! a book that a reader of e-books sets.
//!
//! Both are one column in the order of the tree, and everything in it is said
//! in parts of the running text, so that whoever reads can have it larger. A
//! page of the web has the size and the font of the design too, in a column
//! of a width that is good to read; in a book those are the reader's own.
//! What Pandoc would say of itself (`document-css`) is left out, so that
//! nothing is here but what the design says and what a page must have.

use std::fmt::Write as _;

use super::form::{Align, Border, Caps, Form, Hung, Name, Set, Stand};
use super::pandoc::{NEW_PAGE, label, name_class, text_class};
use crate::document::kinds::Family;

/// How wide the column of a page of the web is, in the size of its text:
/// some seventy signs on a line, whatever the page of the design has.
const COLUMN: f64 = 34.0;

/// The class of a name that is there for the reader's own list and is not shown.
pub const UNSEEN: &str = "gk-unseen";

/// The styles of a page of the web.
pub fn page_styles(f: &Form) -> String {
    Sheet::new(f, false).written()
}

/// The styles of a book for readers of e-books.
pub fn book_styles(f: &Form) -> String {
    Sheet::new(f, true).written()
}

/// A number as a style sheet has it, to three places.
fn number(n: f64) -> String {
    let n = (n * 1000.0).round() / 1000.0;
    if n == 0.0 { "0".into() } else { format!("{n}") }
}

/// The family of a font, and what stands for it where the reader does not have it.
fn family(font: &str) -> String {
    let font: String = font.chars().filter(|c| !c.is_control() && !"\"'\\<>{};".contains(*c)).collect();
    let is = |words: &[&str]| words.iter().any(|word| font.to_lowercase().contains(word));
    let like = if is(&["mono", "code", "courier", "consolas", "typewriter"]) {
        "monospace"
    } else if is(&["sans", "arial", "helvetica", "verdana", "calibri", "inter", "gothic", "grotesk", "tahoma"]) {
        "sans-serif"
    } else {
        "serif"
    };
    format!("'{font}', {like}")
}

/// What is said of one thing, a line for each.
type Rules = Vec<String>;

struct Sheet<'a> {
    f: &'a Form,
    /// For a reader of e-books, who has the size and the font of the text.
    book: bool,
    css: String,
}

impl<'a> Sheet<'a> {
    fn new(f: &'a Form, book: bool) -> Self {
        Sheet { f, book, css: String::new() }
    }

    fn rule(&mut self, of: &str, rules: &[String]) {
        if !rules.is_empty() {
            let _ = writeln!(self.css, "{of} {{ {}; }}", rules.join("; "));
        }
    }

    fn say(&mut self, css: &str) {
        self.css.push_str(css);
        self.css.push('\n');
    }

    /// A length in parts of the size it stands in.
    fn em(&self, points: f64, size: f64) -> String {
        let size = if size > 0.0 { size } else { self.f.text.set.size };
        let n = number(points / size.max(1.0));
        if n == "0" { n } else { format!("{n}em") }
    }

    /// The size, the font, the colour and the letters of a set, told against
    /// the running text. The weight, the slant and the letters are said also
    /// where they are the usual ones, as a heading has others of itself.
    fn letters(&self, set: &Set, whole: bool) -> Rules {
        let text = &self.f.text.set;
        let mut out = Rules::new();
        if let Some(size) = set.size_beside(text) {
            out.push(format!("font-size: {}em", number(size / text.size.max(1.0))));
        } else if whole {
            out.push("font-size: 1em".into());
        }
        if let Some(font) = set.font_beside(text) {
            out.push(format!("font-family: {}", family(font)));
        }
        if let Some(colour) = set.colour_beside(text) {
            out.push(format!("color: #{colour}"));
        }
        if set.bold || whole {
            out.push(format!("font-weight: {}", if set.bold { "bold" } else { "normal" }));
        }
        if set.italic || whole {
            out.push(format!("font-style: {}", if set.italic { "italic" } else { "normal" }));
        }
        match set.caps {
            Caps::Upper => out.push("text-transform: uppercase".into()),
            Caps::Small => out.push("font-variant-caps: small-caps".into()),
            Caps::None => {}
        }
        let lines: Vec<&str> =
            [(set.underline, "underline"), (set.strike, "line-through")].iter().filter(|l| l.0).map(|l| l.1).collect();
        if !lines.is_empty() {
            out.push(format!("text-decoration: {}", lines.join(" ")));
        }
        if set.tracking != 0.0 {
            out.push(format!("letter-spacing: {}", self.em(set.tracking, set.size)));
        }
        out
    }

    /// Words that stand in a text: lifted from its line where the design lifts them, without moving the lines.
    fn words(&self, set: &Set, whole: bool) -> Rules {
        let mut out = self.letters(set, whole);
        if set.raise != 0.0 {
            out.push(format!("vertical-align: {}em", number(set.raise)));
            out.push("line-height: 0".into());
        } else if whole {
            out.push("vertical-align: baseline".into());
        }
        if let Some(ground) = &set.ground {
            out.push(format!("background-color: {ground}"));
        }
        out
    }

    /// From line to line, where that is another than in the running text.
    fn lines(&self, set: &Set) -> Option<String> {
        let apart = set.lines_apart();
        ((apart - self.f.text.set.lines_apart()).abs() > 0.005 && set.line > 0.0)
            .then(|| format!("line-height: {}", number(apart)))
    }

    fn align(align: Align) -> &'static str {
        match align {
            Align::Start => "start",
            Align::Middle => "center",
            Align::End | Align::Outer => "end",
            Align::Justified => "justify",
        }
    }

    /// How a paragraph stands: its lines, its sides, its room over and under,
    /// its ground and its border. What hangs is within its own room, so that
    /// its ground is behind it too.
    fn stands(&self, set: &Set) -> Rules {
        let em = |points: f64| self.em(points, set.size);
        let hangs = -set.first.min(0.0);
        let mut out: Rules = self.lines(set).into_iter().collect();
        out.push(format!("text-align: {}", Self::align(set.align)));
        if set.hyphenate != self.f.text.set.hyphenate {
            out.push(format!("hyphens: {}", if set.hyphenate { "auto" } else { "manual" }));
        }
        out.push(format!("margin: {} {} {} {}", em(set.before), em(set.end), em(set.after), em(set.start - hangs)));
        out.push(format!("text-indent: {}", em(set.first)));
        let within = |side: f64| em(set.inset + side);
        if set.inset > 0.0 || hangs > 0.0 {
            out.push(format!("padding: {} {} {} {}", within(0.0), within(0.0), within(0.0), within(hangs)));
        }
        if let Some(ground) = &set.ground {
            out.push(format!("background-color: {ground}"));
        }
        out.extend(set.border.as_ref().map(Self::border).into_iter().flatten());
        // A book is also told so in the words that older readers know.
        let mut keeps = |side: &str| {
            out.push(format!("break-{side}: avoid"));
            if self.book {
                out.push(format!("page-break-{side}: avoid"));
            }
        };
        if set.with_next {
            keeps("after");
        }
        if set.together {
            keeps("inside");
        }
        out
    }

    fn border(border: &Border) -> Rules {
        let line = format!("{}pt solid {}", number(border.width), border.colour);
        [(border.top, "top"), (border.end, "right"), (border.bottom, "bottom"), (border.start, "left")]
            .iter()
            .filter(|side| side.0)
            .map(|(_, side)| format!("border-{side}: {line}"))
            .collect()
    }

    /// A paragraph of which all is said, and the room between two of them.
    /// The room between two paragraphs is the greater of what is after the
    /// one and before the other, as two margins have it; where the design has
    /// another between two of the same kind, the second says what is lacking.
    fn paragraph(&mut self, of: &str, after: &str, set: &Set, whole: bool) {
        let mut rules = self.letters(set, whole);
        rules.extend(self.stands(set));
        self.rule(of, &rules);
        let usual = set.before.max(set.after);
        if let Some(between) = set.between.filter(|between| (between - usual).abs() > 0.01) {
            let over = if between < set.after { between - set.after } else { between };
            let rule = format!("margin-top: {}", self.em(over, set.size));
            self.rule(after, &[rule]);
        }
    }

    fn written(mut self) -> String {
        self.page();
        self.names();
        self.kinds();
        self.lists();
        self.marks();
        self.front();
        self.contents();
        self.things();
        self.notes();
        self.css
    }

    /// The page, and the running text on it.
    fn page(&mut self) {
        let text = self.f.text.set.clone();
        let mut body = Rules::new();
        if self.book {
            if !text.colour.eq_ignore_ascii_case("#000000") {
                body.push(format!("color: {}", text.colour));
            }
        } else {
            self.say("html { background-color: #ffffff; }");
            body.push(format!("max-width: {COLUMN}em"));
            body.push("margin: 0 auto".into());
            body.push("padding: 3em 1.25em".into());
            body.push(format!("font-family: {}", family(&text.font)));
            // As large as the design says, and on a screen never smaller than the reader's own text.
            body.push(format!("font-size: max({}pt, 1rem)", number(text.size)));
            body.push(format!("line-height: {}", number(text.lines_apart())));
            body.push(format!("color: {}", text.colour));
            body.push("overflow-wrap: break-word".into());
        }
        body.push(format!("text-align: {}", Self::align(text.align)));
        let hyphens = if text.hyphenate { "auto" } else { "manual" };
        if self.book {
            body.push(format!("-webkit-hyphens: {hyphens}"));
            body.push(format!("-epub-hyphens: {hyphens}"));
        }
        body.push(format!("hyphens: {hyphens}"));
        self.rule("body", &body);
        if !self.book {
            let size = number(text.size);
            self.say(&format!("@media print {{ body {{ max-width: none; padding: 0; font-size: {size}pt; }} }}"));
        }
        let room = text.between.unwrap_or(text.before.max(text.after));
        let rules = [
            format!("margin: {} 0 {}", self.em(room, text.size), self.em(room, text.size)),
            format!("text-indent: {}", self.em(text.first, text.size)),
            format!("orphans: {}", text.orphans.max(1)),
            format!("widows: {}", text.widows.max(1)),
        ];
        self.rule("p", &rules);
        // What begins is not set in: under a name, at the head of a page, after what stands by itself.
        if !self.f.text.indent_always && text.first > 0.0 {
            let after =
                ["h1", "h2", "h3", "h4", "h5", "h6", ".gk-figure", ".gk-table", ".gk-row", ".gk-equation", ".gk-front"];
            let mut first: Vec<String> = after.iter().map(|after| format!("{after} + p")).collect();
            first.push(format!(".{NEW_PAGE} + p"));
            first.extend(["body", "section", "td", "dd"].map(|within| format!("{within} > p:first-child")));
            self.rule(&first.join(", "), &["text-indent: 0".into()]);
            // By itself, as a reader that does not know of it passes over the whole of what it stands in.
            self.say("p:has(> .math.display) + p { text-indent: 0; }");
            self.say("p:has(> math[display=\"block\"]) + p { text-indent: 0; }");
        }
        // A new page where there are pages, and some room where there are none.
        self.say(&format!(".{NEW_PAGE} {{ break-before: page; page-break-before: always; margin: 3em 0; }}"));
        // What leads elsewhere is seen to, and what leads within the document is as the text.
        self.say("a { color: inherit; text-decoration: none; }");
        self.say("a[href^=\"http\"], a[href^=\"mailto\"] { text-decoration: underline; }");
        self.say(&format!(".{UNSEEN} {{ display: none; }}"));
        self.say("img, svg { max-width: 100%; height: auto; }");
        self.say(".gk-after { visibility: hidden; margin-right: 1em; }");
        let line = &self.f.equation;
        let (over, under) = (self.em(line.before, text.size), self.em(line.after, text.size));
        self.say(&format!(
            ".display.math {{ display: block; text-align: center; text-indent: 0; }}\n\
             .display.math, math[display=\"block\"] {{ margin: {over} 0 {under}; }}"
        ));
        // Bold where the words about it are.
        self.say("math { font-weight: inherit; }");
        self.say(".gk-equation.gk-left { text-align: left; padding-left: 2em; }\n.gk-equation.gk-right { text-align: right; }");
        self.say(".gk-equation .math.display { display: inline-block; }");
    }

    // ---- names

    fn names(&mut self) {
        let f = self.f;
        for name in &f.names {
            let class = name_class(&name.style);
            // Most that stand so deep are in the usual style, and a name that no element has is in it too.
            let of = if name.usual { format!("h{}", name.level) } else { format!("h{}.{class}", name.level) };
            if name.set.run_in.is_some() {
                let rules = self.letters(&name.set, true);
                self.rule(&format!(".run-in.{class}"), &rules);
            }
            let mut rules = self.letters(&name.set, true);
            rules.extend(self.stands(&name.set));
            self.rule(&of, &rules);
            self.number(&of, name);
        }
    }

    fn number(&mut self, of: &str, name: &Name) {
        let size = if name.number.size > 0.0 { name.number.size } else { name.set.size };
        let mut rules = Rules::new();
        if name.number.size > 0.0 {
            rules.push(format!("font-size: {}em", number(size / name.set.size.max(1.0))));
        }
        let set = Set { size: 0.0, ..name.number.clone() };
        rules.extend(self.words(&set, true).into_iter().filter(|rule| rule != "font-size: 1em"));
        if !name.number_over {
            // A space stands between the number and the name already, about a quarter of the size.
            let room = (name.number_room - name.set.size / 4.0).max(0.0);
            rules.push(format!("margin-right: {}", self.em(room, size)));
        }
        self.rule(&format!("{of} .header-section-number"), &rules);
    }

    // ---- kinds of paragraph and of words, and the texts of elements

    fn kinds(&mut self) {
        let f = self.f;
        let mut kinds: Vec<_> = f.kinds.iter().collect();
        kinds.sort_by_key(|(id, _)| id.as_str());
        self.say("blockquote { margin: 0; }");
        for (id, kind) in kinds {
            let class = format!("gk-kind-{}", label(id));
            match (kind.family, id.as_str()) {
                (Family::Words, _) => {
                    let rules = self.words(&kind.set, false);
                    self.rule(&format!("span.{class}"), &rules);
                }
                (_, "text" | "item" | "numbered" | "todo" | "draft" | "headword" | "gloss") => {}
                (_, "quote") => self.paragraph("blockquote > p", "blockquote > p + p", &kind.set, false),
                (_, "code") => {
                    self.paragraph("pre", "pre + pre", &kind.set, false);
                    let wrap = if self.book { "pre-wrap" } else { "pre" };
                    self.say(&format!("pre {{ white-space: {wrap}; overflow-x: auto; }}"));
                    self.say("pre code { font-size: 1em; font-family: inherit; color: inherit; background: none; }");
                }
                (_, "line") => self.verse(&kind.set),
                _ => {
                    self.paragraph(&format!(".{class}"), &format!(".{class} + .{class}"), &kind.set, false);
                    self.say(&format!(".{class} p {{ margin: 0; text-indent: inherit; }}"));
                }
            }
        }
        // What the design says of two styles after one another.
        let of = |id: &str| match id {
            "quote" => "blockquote".to_owned(),
            "code" => "pre".into(),
            "line" => ".line-block".into(),
            _ => format!(".gk-kind-{}", label(id)),
        };
        for pair in &f.follows {
            let (Some(after), Some(own)) = (f.kinds.get(&pair.after), f.kinds.get(&pair.style)) else { continue };
            let over = if pair.room < after.set.after { pair.room - after.set.after } else { pair.room };
            let rule = format!("margin-top: {}", self.em(over, own.set.size));
            self.rule(&format!("{} + {}", of(&pair.after), of(&pair.style)), &[rule]);
        }
        for (id, text) in &f.texts {
            let class = text_class(id);
            self.paragraph(&format!(".{class} > p"), &format!(".{class} > p + p"), &text.set, false);
            if text.set.first > 0.0 && !f.text.indent_always {
                self.say(&format!(".{class} > p:first-child {{ text-indent: 0; }}"));
            }
        }
    }

    /// Lines of verse: one block, whose lines begin as far in as a line does.
    /// The numbers hang before them or stand at the end of their lines, and
    /// take no room from the words.
    fn verse(&mut self, set: &Set) {
        let text = self.f.text.set.size;
        // Its lines are in one block, in which only the first could stand out from the others.
        let block = Set { start: set.start + set.first.min(0.0), first: 0.0, ..set.clone() };
        self.paragraph(".line-block", ".line-block + .line-block", &block, false);
        let verse = &self.f.verse;
        for (class, own, gap) in [
            ("verse-number", &verse.number, verse.numbers_gap),
            ("verse-margin", &verse.margin, verse.annotations_gap(verse.side)),
        ] {
            let size = if own.size > 0.0 { own.size } else { set.size };
            let mut rules = self.letters(&Set { size: size * text / set.size.max(1.0), ..own.clone() }, false);
            rules.push("text-indent: 0".into());
            self.rule(&format!(".{class}"), &rules);
            let gap = self.em(gap, size);
            self.say(&format!(
                ".{class}.gk-left {{ display: inline-block; width: 8em; margin-left: calc(-8em - {gap}); \
                 margin-right: {gap}; text-align: right; }}\n\
                 .{class}.gk-right {{ float: right; margin-left: {gap}; }}"
            ));
        }
    }

    fn lists(&mut self) {
        let f = self.f;
        for (tag, items, usual) in [("ul", &f.items, "disc"), ("ol", &f.numbered, "decimal")] {
            let mut within = tag.to_owned();
            for (deep, set) in items.iter().enumerate() {
                let above = if deep == 0 { 0.0 } else { items[deep - 1].start };
                let start = if set.start > above { set.start - above } else { set.start };
                let room = |points: f64| if deep == 0 { self.em(points, f.text.set.size) } else { "0".into() };
                let rules = [
                    format!("margin: {} 0 {}", room(set.before), room(set.after)),
                    format!("padding-left: {}", self.em(start, f.text.set.size)),
                    format!("list-style-type: {}", sign(&set.sign, usual)),
                ];
                self.rule(&within, &rules);
                // A list with numbers is as deep as there are lists with numbers over it: in one with dots it is the first.
                within = if tag == "ol" { format!("ol {within}") } else { format!("li {within}") };
            }
            let Some(set) = items.first() else { continue };
            let mut rules = self.letters(set, false);
            rules.extend(self.lines(set));
            rules.push(format!("text-align: {}", Self::align(set.align)));
            let between = set.between.unwrap_or(set.before.max(set.after));
            rules.push(format!("margin: 0 0 {}", self.em(between, set.size)));
            rules.retain(|rule| !rule.starts_with("font-size"));
            self.rule(&format!("{tag} > li"), &rules);
        }
        self.say("li ol { margin: 0; }");
        self.say("li > p { margin: 0; text-indent: 0; }");
        self.say(
            "ul.task-list { list-style-type: none; }\n\
             ul.task-list input { margin: 0 0.5em 0 -1.4em; vertical-align: baseline; }",
        );
        for (kind, of) in [("headword", "dt"), ("gloss", "dd")] {
            if let Some(kind) = f.kinds.get(kind) {
                self.paragraph(of, &format!("{of} + {of}"), &kind.set, false);
            }
        }
        self.say("dl { margin: 0; }\ndd > p { margin: 0; text-indent: inherit; }");
    }

    /// Marked words, by the mark of each.
    fn marks(&mut self) {
        let f = self.f;
        for (mark, of) in [
            ("em", "em"),
            ("strong", "strong"),
            ("smallcaps", ".smallcaps"),
            ("sup", "sup"),
            ("sub", "sub"),
            ("refmark", ".refmark sup"),
            ("code", "code"),
        ] {
            let Some(set) = f.marks.get(mark) else { continue };
            let mut rules = self.words(set, false);
            // What a mark is by itself and the design does not have.
            let plain = [
                (mark == "em" && !set.italic, "font-style: normal"),
                (mark == "strong" && !set.bold, "font-weight: normal"),
                (matches!(mark, "sup" | "sub" | "refmark") && set.raise == 0.0, "vertical-align: baseline"),
            ];
            rules.extend(plain.iter().filter(|p| p.0).map(|p| p.1.to_owned()));
            self.rule(of, &rules);
        }
    }

    // ---- the title page, and the contents

    fn front(&mut self) {
        let page = &self.f.title_page;
        for (class, set) in [
            ("gk-title", &page.title),
            ("gk-subtitle", &page.subtitle),
            ("gk-author", &page.authors),
            ("gk-affiliation", &page.affiliation),
            ("gk-role", &page.roles),
            ("gk-date", &page.date),
            ("gk-half-title", &page.half_title),
        ] {
            self.paragraph(&format!(".{class} p"), &format!(".{class} p + p"), set, true);
        }
    }

    /// The contents: every entry by how deep its element is, with no number of a page, as there are none.
    fn contents(&mut self) {
        let f = self.f;
        self.say("#TOC ul, #toc ol, .gk-made-list ul { list-style-type: none; margin: 0; padding: 0; }");
        self.say("#TOC li, #toc li, .gk-made-list li { margin: 0; text-align: inherit; }");
        self.say("#TOC .header-section-number, #toc .header-section-number, .gk-made-list .header-section-number { margin-right: 0.35em; }");
        self.say(".gk-made-list .gk-figure-label, .gk-made-list .gk-table-label { font: inherit; color: inherit; }");
        // The contents of a page, that of a book, and one that stands under an element and begins with what is there.
        let mut heads = [
            ("#TOC > ul".to_owned(), "ul"),
            ("#toc > ol".into(), "ol"),
            (".gk-made-list[data-of=\"toc\"] > ul".into(), "ul"),
        ];
        for set in &f.contents {
            // The line ends where it ends: the room at its end is for the number of the page.
            let set = Set { end: 0.0, ..set.clone() };
            let of: Vec<String> = heads.iter().map(|(list, _)| format!("{list} > li > a")).collect();
            let mut rules = vec!["display: block".to_owned()];
            rules.extend(self.letters(&set, false));
            rules.extend(self.stands(&set));
            self.rule(&of.join(", "), &rules);
            heads.iter_mut().for_each(|(list, tag)| list.push_str(&format!(" > li > {tag}")));
        }
        let set = Set { end: 0.0, ..f.lists.clone() };
        let mut rules = vec!["display: block".to_owned()];
        rules.extend(self.letters(&set, false));
        rules.extend(self.stands(&set));
        self.rule(".gk-made-list[data-of^=\"lo\"] li > a", &rules);
        // The name over them is set as the names of the first level are.
        let over = f.heading(1).set.clone();
        let mut rules = self.letters(&over, true);
        rules.extend(self.stands(&over));
        self.rule("#toc-title", &rules);
    }

    // ---- figures and tables

    fn things(&mut self) {
        let f = self.f;
        for (name, hung) in [("figure", &f.figures), ("table", &f.tables)] {
            self.hung(name, hung);
        }
        self.say(
            ".gk-around { width: var(--gk-share, 40%); margin-top: 0.3em; margin-bottom: 0.6em; text-align: center; }\n\
             .gk-around.gk-left { float: left; margin-right: 1.4em; }\n\
             .gk-around.gk-right { float: right; margin-left: 1.4em; }\n\
             .gk-around img { width: 100% !important; }\n\
             .gk-figure p, .gk-table p { margin: 0; text-indent: 0; }\n\
             .gk-figure img { vertical-align: bottom; }",
        );
        self.say(
            ".gk-row { display: grid; grid-template-columns: repeat(var(--gk-columns, 2), 1fr); gap: 0 4%; \
             margin: 1.5em 0; text-align: center; clear: both; }\n\
             .gk-row p { margin: 0; text-indent: 0; }\n\
             .gk-row .gk-above, .gk-row .gk-body { align-self: end; }\n\
             .gk-row .gk-below { align-self: start; }",
        );
        self.tables();
    }

    fn hung(&mut self, name: &str, hung: &Hung) {
        let text = self.f.text.set.size;
        let (before, after) = (self.em(hung.before, text), self.em(hung.after, text));
        self.say(&format!(
            ".gk-{name} {{ margin: {before} 0 {after}; break-inside: avoid; }}\n\
             .gk-{name}.gk-center {{ text-align: center; }}\n\
             .gk-{name}.gk-left {{ text-align: left; }}\n\
             .gk-{name}.gk-right {{ text-align: right; }}"
        ));
        let room = hung.caption_room;
        let caption = if hung.caption_over {
            Set { before: 0.0, after: room, ..hung.caption.clone() }
        } else {
            Set { before: room, after: 0.0, ..hung.caption.clone() }
        };
        let of = format!(".gk-{name}-caption");
        let mut rules = self.letters(&caption, false);
        rules.extend(self.stands(&caption));
        self.rule(&of, &rules);
        self.say(&format!("{of} p {{ margin: 0; text-indent: inherit; }}"));
        // Its label is told against what is said with it.
        let mut label = self.words(&Set { size: 0.0, ..hung.label.clone() }, false);
        if hung.label.size > 0.0 {
            label.push(format!("font-size: {}em", number(hung.label.size / hung.caption.size.max(1.0))));
        }
        for (own, usual, rule) in [
            (hung.label.bold, hung.caption.bold, "font-weight: normal"),
            (hung.label.italic, hung.caption.italic, "font-style: normal"),
        ] {
            if usual && !own {
                label.push(rule.into());
            }
        }
        if !hung.label_over {
            let room = (hung.label_room - hung.caption.size / 4.0).max(0.0);
            label.push(format!("margin-right: {}", self.em(room, hung.caption.size)));
        }
        self.rule(&format!(".gk-{name}-label"), &label);
        // What is said of one in the middle is as wide as it needs to be, and in the middle itself.
        self.say(&format!(
            ".gk-{name}.gk-center > {of} {{ width: fit-content; margin-left: auto; margin-right: auto; }}"
        ));
        // What is said of one that stands at a side stands at that side.
        if hung.caption.align != Align::Middle || hung.stand != Stand::Center {
            self.say(&format!(
                ".gk-{name}.gk-left:not(.gk-around) > {of} {{ text-align: left; }}\n\
                 .gk-{name}.gk-right:not(.gk-around) > {of} {{ text-align: right; }}"
            ));
        }
    }

    fn tables(&mut self) {
        let f = self.f;
        let ruled = &f.ruled;
        let line = |width: f64| format!("{}pt solid {}", number(width.max(0.5)), ruled.line_colour);
        self.say(
            "table { border-collapse: collapse; }\n\
             .gk-table { overflow-x: auto; }\n\
             .gk-table table { display: inline-table; width: auto; margin: 0; }",
        );
        let cell = &ruled.cell;
        let mut rules = self.letters(cell, false);
        rules.extend(self.lines(cell));
        rules.extend([
            format!("padding: {} {}", self.em(ruled.cell_room, cell.size), self.em(ruled.cell_sides, cell.size)),
            "vertical-align: top".into(),
            "font-variant-numeric: lining-nums tabular-nums".into(),
            "hyphens: manual".into(),
        ]);
        self.rule("th, td", &rules);
        self.say("td > p + p { margin-top: 0.3em; }");
        let mut head = self.letters(&ruled.head_cell, true);
        head.extend(ruled.head_ground.iter().map(|ground| format!("background-color: {ground}")));
        self.rule("th", &head);
        if let Some(ground) = &ruled.other_ground {
            self.say(&format!("tbody tr:nth-child(even) {{ background-color: {ground}; }}"));
        }
        let (inner, outer) = (line(ruled.line_width), line(ruled.outer_width));
        for (has, of, side, line) in [
            (ruled.rows, "tbody tr + tr", "top", &inner),
            (ruled.head, "thead tr:last-child", "bottom", &inner),
            (ruled.columns, "th + *, td + *", "left", &inner),
            (ruled.top, ".gk-table table", "top", &outer),
            (ruled.foot, ".gk-table table", "bottom", &outer),
            (ruled.sides, ".gk-table table", "left", &outer),
            (ruled.sides, ".gk-table table", "right", &outer),
        ] {
            if has {
                self.say(&format!("{of} {{ border-{side}: {line}; }}"));
            }
        }
        // Two texts side by side are no table to whoever reads them.
        self.say(
            "table.gk-parallel { width: 100%; }\n\
             table.gk-parallel td { width: 50%; padding: 0 0.75em; border: none; font-size: 1em; line-height: inherit; \
             hyphens: inherit; font-variant-numeric: normal; }",
        );
    }

    // ---- notes, and the works that are listed

    fn notes(&mut self) {
        let f = self.f;
        let notes = &f.notes;
        // The notes of a page stand at its foot, which is where it ends.
        let foot = Set { start: 0.0, first: 0.0, ..notes.foot.clone() };
        let (of, next) = match self.book {
            true => (".footnotes aside > p", ".footnotes aside > p + p"),
            false => (".footnotes li > p", ".footnotes li > p + p"),
        };
        self.paragraph(of, next, &foot, false);
        let before = self.em(notes.before.max(f.text.set.line), f.text.set.size);
        self.say(&format!(
            ".footnotes {{ margin-top: {before}; }}\n.footnotes ol {{ margin: 0; padding-left: 1.6em; }}"
        ));
        self.say(".footnotes li { margin: 0; }");
        if notes.line > 0.0 && notes.line_width > 0.0 {
            self.say(&format!(
                ".footnotes hr {{ width: {}; height: 0; margin: 0 auto {} 0; border: none; border-top: {}pt solid {}; }}",
                self.em(notes.line, f.text.set.size),
                self.em(notes.after, f.text.set.size),
                number(notes.line_width.max(0.5)),
                notes.line_colour
            ));
        } else {
            self.say(".footnotes hr { display: none; }");
        }
        self.paragraph("#gk-notes > p", "#gk-notes > p + p", &notes.end, false);
        let rules = self.words(&notes.call, true);
        // An e-book has the number of a note in its link alone, and the note by itself.
        self.rule(if self.book { "a.footnote-ref" } else { ".footnote-ref sup" }, &rules);
        self.say(".footnote-ref, .footnote-back { text-decoration: none; }");

        // A list of works: the one of the document, and those that stand under an element.
        let set = Set { before: 0.0, after: f.bibliography.between, between: None, ..f.bibliography.set.clone() };
        self.paragraph("div.csl-entry", "", &set, false);
        self.say("div.hanging-indent { margin-left: 0; text-indent: 0; }");
        // Where the style of the works has a sign before each, that stands in what hangs.
        let hangs = self.em(-set.first.min(0.0), set.size);
        self.say(&format!(
            ".hanging-indent div.csl-entry {{ margin-left: {}; text-indent: {}; }}\n\
             div.csl-left-margin {{ display: inline-block; float: none; min-width: {hangs}; padding-right: 0.3em; \
             box-sizing: border-box; text-indent: 0; }}\n\
             div.csl-right-inline {{ display: inline; margin: 0; padding: 0; }}",
            self.em(set.start + set.first.min(0.0), set.size),
            self.em(set.first, set.size),
        ));
    }
}

/// The sign before the items of a list, as a style sheet has it: one that
/// counts by how it counts, any other as it is.
fn sign(sign: &str, usual: &str) -> String {
    let counts = sign.trim().trim_matches(|c: char| !c.is_alphanumeric());
    match (usual, counts) {
        ("decimal", "a") => return "lower-alpha".into(),
        ("decimal", "A") => return "upper-alpha".into(),
        ("decimal", "i") => return "lower-roman".into(),
        ("decimal", "I") => return "upper-roman".into(),
        ("decimal", _) => return usual.into(),
        _ => {}
    }
    match sign.trim() {
        "" => "none".into(),
        "•" => usual.into(),
        other => format!("\"{}\\2002\"", other.replace(['"', '\\', '<', '>'], "")),
    }
}
