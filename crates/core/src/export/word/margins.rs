//! The pages of a document of Word: its sections with their size and
//! margins, what stands at the head and the foot of them, and what the whole
//! file says of its pages.
//!
//! In Word the properties of a section stand where it ends, in its last
//! paragraph. Where a section begins the text has a mark, which a paragraph
//! of its own holds (`word::section`); it is taken away, and the paragraph
//! before it given the properties, so that no empty one falls on a page of
//! its own where that before it is full.

use std::collections::{BTreeMap, HashMap};
use std::fmt::Write as _;

use roxmltree::{Document, Node};

use super::edits::{Edits, child, is, say, style, value};
use super::right::{is_mark, paragraph};
use super::{W, style_id, twips};
use crate::document::numberings::NumbersAgain;
use crate::error::Result;
use crate::export::form::{Form, Item, Margin, Numbers, PageNumbering, Sides};
use crate::export::package::{put, put_bytes, text_of, xml};
use glaukopis_pages::{Flat, Rect};

/// The relation of a part of the document to what is in a file of its own.
const RELATION: &str = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const DRAWING: &str = "http://schemas.openxmlformats.org/drawingml/2006/main";
const DRAWING_PICTURE: &str = "http://schemas.openxmlformats.org/drawingml/2006/picture";

/// A head or a foot, as a file of its own: its name, `header` or `footer`, and what is in it.
pub struct Part {
    name: String,
    kind: &'static str,
    text: String,
    pictures: Vec<Flat>,
}

impl Part {
    fn relation(&self) -> String {
        format!("rIdGk{}", self.name)
    }
}

/// The heads and the feet of the document, each once.
struct Parts<'a> {
    f: &'a Form,
    made: Vec<Part>,
    /// What the last section has, by what it is and on which pages.
    held: HashMap<(&'static str, &'static str), usize>,
}

impl Parts<'_> {
    /// The reference of a section to what stands at the head or the foot of
    /// some of its pages; nothing where the section before it has the same,
    /// which Word then goes on with: so whoever changes it there does so for both.
    /// `names` are the styles of the names that the section stands under, where they are not the usual.
    fn reference(
        &mut self,
        kind: &'static str,
        which: &'static str,
        sides: &Sides,
        names: &BTreeMap<u8, String>,
        out: &mut String,
    ) {
        let text = written(kind, sides, self.f, names);
        let is = |part: &Part| part.kind == kind && part.text == text && part.pictures == sides.pictures;
        let at = self.made.iter().position(is).unwrap_or_else(|| {
            let n = self.made.iter().filter(|part| part.kind == kind).count() + 1;
            self.made.push(Part { name: format!("{kind}{n}"), kind, text, pictures: sides.pictures.clone() });
            self.made.len() - 1
        });
        if self.held.insert((kind, which), at) != Some(at) {
            let _ = write!(out, "<w:{kind}Reference w:type=\"{which}\" r:id=\"{}\"/>", self.made[at].relation());
        }
    }
}

/// A head or a foot: the three places of it in one line, at the left, at a tab in the middle and
/// at one at the right, or the one that has something where that stands.
fn written(kind: &str, sides: &Sides, f: &Form, names: &BTreeMap<u8, String>) -> String {
    let field = |instruction: &str, shown: &str| {
        format!(
            "<w:r><w:fldChar w:fldCharType=\"begin\"/></w:r>\
             <w:r><w:instrText xml:space=\"preserve\"> {instruction} </w:instrText></w:r>\
             <w:r><w:fldChar w:fldCharType=\"separate\"/></w:r>\
             <w:r><w:t>{shown}</w:t></w:r><w:r><w:fldChar w:fldCharType=\"end\"/></w:r>"
        )
    };
    let place = |items: &[Item]| -> String {
        items
            .iter()
            .map(|item| match item {
                Item::Page => field("PAGE", "1"),
                Item::Pages => field("NUMPAGES", "1"),
                // The styles of Word's own are found by their number in every language of Word, others by their name.
                Item::Name(level) => match names.get(level) {
                    Some(name) => field(&format!("STYLEREF &quot;{}&quot;", xml(name)), ""),
                    None => field(&format!("STYLEREF {level}"), ""),
                },
                Item::Words(words) => format!("<w:r><w:t xml:space=\"preserve\">{}</w:t></w:r>", xml(words)),
            })
            .collect()
    };
    let name = if kind == "header" { "Header" } else { "Footer" };
    let mut said = vec![("pStyle", format!("<w:pStyle w:val=\"{name}\"/>"))];
    let width = f.page.text_width();
    let one = |said: &mut Vec<_>, to: &str| said.push(("jc", format!("<w:jc w:val=\"{to}\"/>")));
    let inner = match (sides.left.is_empty(), sides.center.is_empty(), sides.right.is_empty()) {
        (_, true, true) => {
            one(&mut said, "left");
            place(&sides.left)
        }
        (true, false, true) => {
            one(&mut said, "center");
            place(&sides.center)
        }
        (true, true, false) => {
            one(&mut said, "right");
            place(&sides.right)
        }
        (_, no_center, _) => {
            one(&mut said, "left");
            let mut tabs = String::new();
            let tab = "<w:r><w:tab/></w:r>";
            let mut inner = place(&sides.left);
            if !no_center {
                let _ = write!(tabs, "<w:tab w:val=\"center\" w:pos=\"{}\"/>", twips(width / 2.0));
                let _ = write!(inner, "{tab}{}", place(&sides.center));
            }
            if !sides.right.is_empty() {
                let _ = write!(tabs, "<w:tab w:val=\"right\" w:pos=\"{}\"/>", twips(width));
                let _ = write!(inner, "{tab}{}", place(&sides.right));
            }
            said.push(("tabs", format!("<w:tabs>{tabs}</w:tabs>")));
            inner
        }
    };
    let shown: String = sides.pictures.iter().enumerate().map(|(n, of)| picture(n, of)).collect();
    let framed = sides.frames.iter().enumerate().map(|(n, (frame, items))| {
        let [open, close] = frame.word(2_000 + n as u32, f);
        format!("{open}<w:p><w:pPr><w:pStyle w:val=\"{name}\"/></w:pPr>{}</w:p>{close}", place(items))
    });
    let shown = framed.collect::<String>() + &shown;
    let root = if kind == "header" { "hdr" } else { "ftr" };
    format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n\
         <w:{root} xmlns:w=\"{W}\" xmlns:r=\"{RELATION}\">{}</w:{root}>",
        paragraph(&said, &(shown + &inner))
    )
}

/// A picture where it stands on the page, behind the text: what is said of
/// where a paragraph stands has no part in it.
fn picture(n: usize, of: &Flat) -> String {
    /// So many of the parts that Word measures pictures in there are to a point.
    const TO_A_POINT: f64 = 12_700.0;
    let length = |points: f64| (points * TO_A_POINT).round() as i64;
    let Rect { x, y, width, height } = of.room;
    let (wide, high, number) = (length(width), length(height), n + 1);
    let alt = xml(&of.alt);
    let place = |tag: &str, at: f64| {
        format!("<wp:{tag} relativeFrom=\"page\"><wp:posOffset>{}</wp:posOffset></wp:{tag}>", length(at))
    };
    format!(
        "<w:r><w:drawing><wp:anchor xmlns:wp=\"http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing\" \
         distT=\"0\" distB=\"0\" distL=\"0\" distR=\"0\" simplePos=\"0\" relativeHeight=\"{number}\" behindDoc=\"1\" \
         locked=\"0\" layoutInCell=\"1\" allowOverlap=\"1\"><wp:simplePos x=\"0\" y=\"0\"/>{}{}\
         <wp:extent cx=\"{wide}\" cy=\"{high}\"/><wp:effectExtent l=\"0\" t=\"0\" r=\"0\" b=\"0\"/><wp:wrapNone/>\
         <wp:docPr id=\"{number}\" name=\"Picture {number}\" descr=\"{alt}\"/><wp:cNvGraphicFramePr/>\
         <a:graphic xmlns:a=\"{DRAWING}\"><a:graphicData uri=\"{DRAWING_PICTURE}\">\
         <pic:pic xmlns:pic=\"{DRAWING_PICTURE}\"><pic:nvPicPr><pic:cNvPr id=\"{number}\" name=\"Picture {number}\"/>\
         <pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed=\"rIdGk{number}\"/><a:stretch><a:fillRect/></a:stretch>\
         </pic:blipFill><pic:spPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"{wide}\" cy=\"{high}\"/></a:xfrm>\
         <a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor>\
         </w:drawing></w:r>",
        place("positionH", x),
        place("positionV", y),
    )
}

/// The number of a section's pages is written so.
fn numbers(of: Numbers) -> &'static str {
    match of {
        Numbers::Arabic => "decimal",
        Numbers::Roman => "upperRoman",
        Numbers::RomanLower => "lowerRoman",
        Numbers::Letters => "upperLetter",
        Numbers::LettersLower => "lowerLetter",
    }
}

/// What a mark says of how the pages are numbered from it on: `numbers <form> <from, or 0> <shown, 1 or 0>`.
pub(super) fn numbers_said(of: PageNumbering) -> String {
    format!("numbers {} {} {}", numbers(of.numbers), of.from.unwrap_or(0), u8::from(of.shown))
}

/// How the pages are numbered from a mark on, where it says so.
fn numbers_read(said: &str) -> Option<PageNumbering> {
    let mut parts = said.strip_prefix("numbers ")?.split(' ');
    let form = parts.next()?;
    let numbers = [Numbers::Arabic, Numbers::Roman, Numbers::RomanLower, Numbers::Letters, Numbers::LettersLower]
        .into_iter()
        .find(|n| numbers(*n) == form)?;
    let from = parts.next()?.parse::<u32>().ok().filter(|n| *n > 0);
    Some(PageNumbering { numbers, from, shown: parts.next()? == "1" })
}

/// The margins have other words on pages at the left.
fn differ(f: &Form) -> bool {
    f.page.facing && [&f.header, &f.footer].iter().any(|margin| margin.left != margin.right)
}

/// What a section is, by the mark that begins it.
#[derive(Clone, Copy, PartialEq)]
enum What {
    /// The first of the document.
    First,
    /// Its first page is an opener.
    Opener,
    /// Its pages have neither head nor foot.
    Quiet,
    /// As the rest are.
    Page,
}

/// A section of the document.
struct Section {
    what: What,
    /// On the next page, or on one at the right: `nextPage`, `oddPage`.
    begins: String,
    /// The styles of the names that stand at its head, where those are not the usual.
    names: BTreeMap<u8, String>,
    /// How its pages are numbered, from which number where that is said, and whether the numbers are shown.
    numbers: PageNumbering,
}

impl Section {
    fn new(what: What, begins: &str, numbers: PageNumbering) -> Self {
        Section { what, begins: begins.to_owned(), names: BTreeMap::new(), numbers }
    }

    fn properties(&self, parts: &mut Parts, lettered: bool) -> String {
        let f = parts.f;
        let mut s = String::from("<w:sectPr>");
        let nothing = Sides::default();
        // What stands on a page at the right, on one at the left, and on the first.
        let of = |margin: &'_ Margin| match self.what {
            What::First => [margin.right.clone(), margin.left.clone(), margin.first.clone()],
            What::Opener => [margin.right.clone(), margin.left.clone(), margin.opener.clone()],
            What::Page => [margin.right.clone(), margin.left.clone(), margin.right.clone()],
            What::Quiet => [nothing.clone(), nothing.clone(), nothing.clone()],
        };
        let has_first = matches!(self.what, What::First | What::Opener)
            && [&f.header, &f.footer].into_iter().any(|margin| {
                let [right, left, first] = of(margin);
                first != right || (differ(f) && first != left)
            });
        for (kind, margin) in [("header", &f.header), ("footer", &f.footer)] {
            if margin.is_empty() && !margin.has_frames() {
                continue;
            }
            let [mut right, mut left, mut first] = of(margin);
            if !self.numbers.shown {
                [right, left, first] = [right.without_page(), left.without_page(), first.without_page()];
            }
            parts.reference(kind, "default", &right, &self.names, &mut s);
            if differ(f) {
                parts.reference(kind, "even", &left, &self.names, &mut s);
            }
            if has_first {
                parts.reference(kind, "first", &first, &self.names, &mut s);
            } else {
                // One that has no first page of its own hands none on, in other programs than Word.
                parts.held.remove(&(kind, "first"));
            }
        }
        let format = if lettered { "<w:numFmt w:val=\"lowerLetter\"/>" } else { "" };
        let _ = write!(s, "<w:footnotePr>{format}<w:numRestart w:val=\"continuous\"/></w:footnotePr>");
        if self.what != What::First {
            let _ = write!(s, "<w:type w:val=\"{}\"/>", xml(&self.begins));
        }
        s.push_str(&page(f));
        s.push_str(&lines(f));
        let PageNumbering { numbers: form, from, .. } = self.numbers;
        if form != Numbers::Arabic || from.is_some() {
            let format = match form {
                Numbers::Arabic => String::new(),
                other => format!(" w:fmt=\"{}\"", numbers(other)),
            };
            let start = from.map(|n| format!(" w:start=\"{n}\"")).unwrap_or_default();
            let _ = write!(s, "<w:pgNumType{format}{start}/>");
        }
        s.push_str(&columns(f));
        if has_first {
            s.push_str("<w:titlePg/>");
        }
        s.push_str("</w:sectPr>");
        s
    }
}

/// The lines that Word is to count itself.
fn lines(f: &Form) -> String {
    let Some(of) = f.counted() else { return String::new() };
    let restart = if *of.of.again() == NumbersAgain::Page { "newPage" } else { "continuous" };
    // Word keeps the number before the first.
    let start = of.begins().filter(|n| *n > 1).map(|n| format!(" w:start=\"{}\"", n - 1)).unwrap_or_default();
    format!(
        "<w:lnNumType w:countBy=\"{}\"{start} w:distance=\"{}\" w:restart=\"{restart}\"/>",
        of.of.every(),
        twips(of.gap)
    )
}

fn columns(f: &Form) -> String {
    match f.page.columns {
        0 | 1 => String::new(),
        n => format!("<w:cols w:num=\"{n}\" w:space=\"{}\"/>", twips(f.page.gap)),
    }
}

/// The size of the pages and their margins; nothing where that is left to Word.
pub fn page(f: &Form) -> String {
    let p = &f.page;
    if !p.said {
        return String::new();
    }
    let turned = if p.width > p.height { " w:orient=\"landscape\"" } else { "" };
    // No more than the design has, so that as many lines have their room on a page as there.
    let floor = |points: f64| (points * 20.0 + 0.01).floor() as i64;
    format!(
        "<w:pgSz w:w=\"{}\" w:h=\"{}\"{turned}/><w:pgMar w:top=\"{}\" w:right=\"{}\" w:bottom=\"{}\" w:left=\"{}\" \
         w:header=\"{}\" w:footer=\"{}\" w:gutter=\"0\"/>",
        twips(p.width),
        twips(p.height),
        twips(p.top),
        twips(p.outer),
        floor(p.foot),
        twips(p.inner),
        twips(f.header.away),
        twips(f.footer.away),
    )
}

/// What a mark in the text begins, and how, and how the pages are numbered from there where it says so; nothing for
/// what is no mark (`word::mark`).
fn begins<'a>(node: Node<'a, '_>) -> Option<(What, &'a str, Option<PageNumbering>)> {
    let of = child(child(node, "pPr")?, "sectPr")?;
    let said = of.attribute("gk")?;
    let numbering = numbers_read(said);
    let what = match said {
        "quiet" => What::Quiet,
        "page" => What::Page,
        _ if numbering.is_some() => What::Page,
        _ => What::Opener,
    };
    Some((what, value(child(of, "type")?, "val")?, numbering))
}

/// Holds nothing but a new page, which a new section begins anyway.
fn is_break(node: Node) -> bool {
    let mut breaks = node.descendants().filter(|n| is(*n, "br"));
    is(node, "p")
        && breaks.next().is_some_and(|br| value(br, "type") == Some("page"))
        && !node.descendants().any(|n| is(n, "t") || is(n, "drawing"))
}

/// The styles of names by the ids of them, each with how deep it stands and what it is called.
fn headings(f: &Form) -> BTreeMap<String, (u8, Option<String>)> {
    let mut out: BTreeMap<_, _> = f
        .names
        .iter()
        .map(|name| (style_id(&name.word), (name.level, (!name.usual).then(|| name.word.clone()))))
        .collect();
    out.extend((1..=6).map(super::unlisted).zip(1..=6).map(|(name, level)| (style_id(&name), (level, Some(name)))));
    out
}

/// The document with its sections, and the heads and feet that they have.
/// Each mark ends a section, and the last section ends with the document; of
/// marks beside each other, and new pages beside them, one is meant.
pub fn sections(text: &str, f: &Form, before: &HashMap<String, f64>, lettered: bool) -> (String, Vec<Part>) {
    let mut parts = Parts { f, made: Vec::new(), held: HashMap::new() };
    let Ok(tree) = Document::parse(text) else { return (text.to_owned(), parts.made) };
    let Some(body) = tree.descendants().find(|n| is(*n, "body")) else { return (text.to_owned(), parts.made) };
    let headings = headings(f);
    let mut edits = Edits::default();
    // How the pages are numbered now; from which number only where that is said.
    let mut numbering = f.page.numbers;
    let mut section = Section::new(What::First, "", numbering);
    // What is said of the paragraphs, which may both end a section and begin a page.
    let mut said: Vec<(Node, Vec<(&str, String)>)> = Vec::new();
    // The last of the section that is something, and whether the section has begun.
    let mut last: Option<Node> = None;
    let mut mark: Option<(Node, What, String, Option<PageNumbering>)> = None;
    let mut opened = false;
    for node in body.children().filter(Node::is_element) {
        if is(node, "sectPr") || is_mark(node) {
            continue;
        }
        if let Some((what, how, numbered)) = begins(node) {
            edits.remove(node);
            mark = Some(match mark.take() {
                Some((at, was, kind, begun)) => {
                    let kind = if kind == "oddPage" { kind } else { how.to_owned() };
                    (at, if what == What::Page { was } else { what }, kind, numbered.or(begun))
                }
                None => (node, what, how.to_owned(), numbered),
            });
            continue;
        }
        if mark.is_some() && is_break(node) {
            edits.remove(node);
            continue;
        }
        if let Some((at, what, how, numbered)) = mark.take() {
            // A page like the one before it is begun by its first paragraph. But Word then leaves out the room
            // over that, which it keeps where a section begins: so a name with room over it begins one. Where the
            // pages are numbered otherwise, only a section can.
            let plain = what == What::Page && section.what != What::Quiet && numbered.is_none();
            let low = |p: Node| !style(p).is_some_and(|style| before.contains_key(style));
            let first = Some(node).filter(|n| plain && is(*n, "p") && low(*n));
            if let Some(first) = first {
                said.push((first, vec![("pageBreakBefore", "<w:pageBreakBefore/>".into())]));
            } else {
                let properties = section.properties(&mut parts, lettered);
                match last.filter(|last| is(*last, "p")) {
                    Some(last) => match said.last_mut().filter(|(node, _)| *node == last) {
                        Some((_, of)) => of.push(("sectPr", properties)),
                        None => said.push((last, vec![("sectPr", properties)])),
                    },
                    // After a table or a list they stand in a paragraph of their own, which takes next to no room.
                    None => {
                        let low = "<w:spacing w:before=\"0\" w:after=\"0\" w:line=\"20\" w:lineRule=\"exact\"/>".into();
                        edits.insert(at.range().start, paragraph(&[("spacing", low), ("sectPr", properties)], ""));
                    }
                }
                section = Section::new(what, &how, numbered.unwrap_or(PageNumbering { from: None, ..numbering }));
                if let Some(numbered) = numbered {
                    numbering = PageNumbering { from: None, ..numbered };
                }
                opened = false;
            }
        }
        if !opened {
            opened = true;
            if let Some((level, Some(name))) = style(node).and_then(|style| headings.get(style)) {
                section.names.insert(*level, name.clone());
            }
        }
        last = Some(node);
    }
    for (node, of) in &said {
        say(&mut edits, *node, text, of);
    }
    let properties = section.properties(&mut parts, lettered);
    match body.children().rfind(|n| is(*n, "sectPr")) {
        Some(of) => edits.put(of.range(), properties),
        None => edits.insert(body.range().end - "</w:body>".len(), properties),
    }
    let mut out = edits.done(text);
    if !out.contains("xmlns:r=") {
        out = out.replacen("<w:document ", &format!("<w:document xmlns:r=\"{RELATION}\" "), 1);
    }
    (out, parts.made)
}

/// The heads and the feet, put into the file.
pub fn add(files: &mut Vec<(String, Vec<u8>)>, parts: &[Part]) -> Result<()> {
    if parts.is_empty() {
        return Ok(());
    }
    let mut relations = text_of(files, "word/_rels/document.xml.rels")?;
    let mut types = text_of(files, "[Content_Types].xml")?;
    for part in parts {
        let (name, kind) = (&part.name, part.kind);
        put(files, &format!("word/{name}.xml"), part.text.clone());
        let relation = format!(
            "<Relationship Id=\"{}\" Type=\"{RELATION}/{kind}\" Target=\"{name}.xml\"/></Relationships>",
            part.relation()
        );
        relations = relations.replacen("</Relationships>", &relation, 1);
        let of = format!(
            "<Override PartName=\"/word/{name}.xml\" \
             ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.{kind}+xml\"/></Types>"
        );
        types = types.replacen("</Types>", &of, 1);
        if part.pictures.is_empty() {
            continue;
        }
        let mut own = String::new();
        for (n, of) in part.pictures.iter().enumerate() {
            let file = of.name();
            let _ =
                write!(own, "<Relationship Id=\"rIdGk{}\" Type=\"{RELATION}/image\" Target=\"media/{file}\"/>", n + 1);
            put_bytes(files, &format!("word/media/{file}"), &of.bytes);
            if !types.contains(&format!("Extension=\"{}\"", of.extension)) {
                let kind = format!("<Default Extension=\"{0}\" ContentType=\"image/{0}\"/><Override ", of.extension);
                types = types.replacen("<Override ", &kind, 1);
            }
        }
        let own = format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\n\
             <Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">{own}</Relationships>"
        );
        put(files, &format!("word/_rels/{name}.xml.rels"), own);
    }
    put(files, "word/_rels/document.xml.rels", relations);
    put(files, "[Content_Types].xml", types);
    Ok(())
}

/// What the whole file says: its pages face each other, its words are
/// divided where lines end, pages at the left have other heads; and that it
/// is of the Word there is now, which else opens it as one of an earlier.
pub fn settings(text: &str, f: &Form) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let root = tree.root_element();
    let mut edits = Edits::default();
    // Each put before the first that is there of what Word wants after it.
    let mut add = |element: &str, after: &[&str]| {
        let tag = element[3..].split([' ', '/', '>']).next().unwrap_or("");
        if child(root, tag).is_some() {
            return;
        }
        let at = root.children().find(|n| after.iter().any(|tag| is(*n, tag)));
        let at = at.map_or(text.rfind("</w:settings>").unwrap_or(text.len()), |n| n.range().start);
        edits.insert(at, element);
    };
    const LATE: [&str; 6] = ["characterSpacingControl", "footnotePr", "endnotePr", "compat", "rsids", "themeFontLang"];
    const LATER: [&str; 4] = ["rsids", "mathPr", "themeFontLang", "clrSchemeMapping"];
    if f.page.facing {
        let after = ["proofState", "stylePaneFormatFilter", "doNotTrackMoves", "defaultTabStop"];
        add("<w:mirrorMargins/>", &after);
    }
    if f.text.set.hyphenate && !f.plain {
        let after = ["drawingGridHorizontalSpacing", "displayHorizontalDrawingGridEvery"];
        add("<w:autoHyphenation/>", &[&after[..], &LATE[..]].concat());
    }
    if differ(f) {
        let after = ["drawingGridHorizontalSpacing", "displayHorizontalDrawingGridEvery"];
        add("<w:evenAndOddHeaders/>", &[&after[..], &LATE[..]].concat());
    }
    // A line that the writer ended is not made as wide as the text where that is.
    add(
        "<w:compat><w:doNotExpandShiftReturn/><w:compatSetting w:name=\"compatibilityMode\" w:uri=\"http://schemas.microsoft.com/office/word\" \
         w:val=\"15\"/></w:compat>",
        &LATER,
    );
    edits.done(text)
}
