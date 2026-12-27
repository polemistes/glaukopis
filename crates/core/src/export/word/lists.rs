//! The lists that are made of a document of Word, where they stand and with
//! what is in them; and the signs and the numbers of those in the text.

use std::collections::HashMap;
use std::fmt::Write as _;

use roxmltree::{Document, Node};

use super::edits::{Edits, child, inner, is, style, value, words};
use super::{style_id, twips};
use crate::export::form::{Form, Set};
use crate::export::package::xml;

/// The contents, the figures and the tables that Pandoc lists at the head of
/// the document, moved to the marks where they are to stand
/// (`<!--gk:toc-->`, `<!--gk:lof-->`, `<!--gk:lot-->`), without the names
/// that Pandoc gives them: the document has its own over them. Each is a
/// block of content, told apart by the field it holds. The figures and the
/// tables are those that the field of their label counts, as Word lists them
/// (`TOC \c "Figure"`): what has another label, or none, is not in them.
pub fn placed(text: &str, language: Option<&str>) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let mut edits = Edits::default();
    let mut lists: HashMap<&str, String> = HashMap::new();
    for list in tree.root().descendants().filter(|n| is(*n, "sdt")) {
        let Some(field) = list.descendants().find_map(|n| is(n, "instrText").then(|| n.text()).flatten()) else {
            continue;
        };
        let name = match field {
            f if f.contains("Image Caption") => "lof",
            f if f.contains("Table Caption") => "lot",
            f if f.contains("TOC \\o") => "toc",
            _ => continue,
        };
        let mut without = Edits::default();
        for title in list.descendants().filter(|n| is(*n, "p") && style(*n) == Some("TOCHeading")) {
            without.remove(title);
        }
        // The list by itself, as its places are counted from its own beginning.
        let mut whole = text.to_owned();
        whole = without.done(&whole);
        let from = list.range().start;
        let to = whole[from..].find("</w:sdt>").map_or(whole.len(), |n| from + n + "</w:sdt>".len());
        lists.entry(name).or_insert_with(|| {
            let list = &whole[from..to];
            let label = match name {
                "lof" => "figure",
                "lot" => "table",
                _ => return list.to_owned(),
            };
            let counted = crate::export::placing::sequence_name(label, language, true);
            let field = format!(" TOC \\h \\z \\c &quot;{}&quot; ", xml(&counted));
            match list
                .find("<w:instrText")
                .and_then(|at| Some((list[at..].find('>')? + at + 1, list.find("</w:instrText>")?)))
            {
                Some((begins, ends)) if begins <= ends => format!("{}{field}{}", &list[..begins], &list[ends..]),
                _ => list.to_owned(),
            }
        });
        edits.remove(list);
    }
    for mark in tree.root().descendants().filter(Node::is_comment) {
        let name = mark.text().and_then(|said| said.strip_prefix("gk:")).unwrap_or("");
        if matches!(name, "toc" | "lof" | "lot") {
            edits.put(mark.range(), lists.remove(name).unwrap_or_default());
        }
    }
    edits.done(text)
}

/// A name or a caption that a list may have.
struct Entry<'a> {
    at: Node<'a, 'a>,
    level: u8,
    said: String,
}

/// The lists with what they are to have in them, as far as that is known
/// before the pages are: the names without the numbers of their pages, each
/// a link to its place. Word fills each anew as it opens the file; another
/// program, and one that only shows it, has what is there.
pub fn filled(text: &str, f: &Form) -> String {
    if !text.contains("TOC \\") {
        return text.to_owned();
    }
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let levels: HashMap<String, u8> = f.names.iter().map(|name| (style_id(&name.word), name.level)).collect();
    let of = |p: Node| style(p).map(str::to_owned).unwrap_or_default();
    let all: Vec<Node> = tree.root().descendants().filter(|n| is(*n, "p")).collect();
    let names: Vec<Entry> = all
        .iter()
        // That over a list is in none.
        .filter(|p| child(**p, "pPr").and_then(|of| child(of, "outlineLvl")).is_none())
        .filter_map(|p| Some(Entry { at: *p, level: *levels.get(&of(*p))?, said: words(*p).trim().to_owned() }))
        .filter(|entry| !entry.said.is_empty())
        .collect();
    let captions = |style: &str| -> Vec<Entry> {
        let all = all.iter().filter(|p| of(**p) == style);
        all.map(|p| Entry { at: *p, level: 0, said: words(*p).trim().to_owned() }).collect()
    };
    // Those that a field counts, of a label: `SEQ Figure`.
    let counted = |name: &str| -> Vec<Entry> {
        let counts = |p: &Node| {
            p.descendants().any(|n| {
                let field = if is(n, "fldSimple") {
                    value(n, "instr")
                } else if is(n, "instrText") {
                    n.text()
                } else {
                    None
                };
                let mut words = field.unwrap_or("").split_whitespace();
                words.next() == Some("SEQ") && words.next() == Some(name)
            })
        };
        let all = all.iter().filter(|p| counts(p));
        all.map(|p| Entry { at: *p, level: 0, said: words(*p).trim().to_owned() }).collect()
    };
    let mut edits = Edits::default();
    // The places that the lists lead to, each marked once.
    let mut marked: HashMap<usize, String> = HashMap::new();
    for p in &all {
        let Some(field) = p.descendants().find_map(|n| is(n, "instrText").then(|| n.text()).flatten()) else {
            continue;
        };
        let field = field.trim();
        if !field.starts_with("TOC ") {
            continue;
        }
        let quoted = |after: &str| field.split_once(after)?.1.trim_start().strip_prefix('"')?.split('"').next();
        let within = field.split_once("\\b ").map(|(_, name)| name.split_whitespace().next().unwrap_or(""));
        let bounds = within.and_then(|name| {
            let start = tree.descendants().find(|n| is(*n, "bookmarkStart") && value(*n, "name") == Some(name))?;
            let id = value(start, "id")?;
            let end = tree.descendants().find(|n| is(*n, "bookmarkEnd") && value(*n, "id") == Some(id))?;
            Some((start.range().start, end.range().start))
        });
        let depth = quoted("\\o").and_then(|of| of.rsplit('-').next()?.parse::<u8>().ok()).unwrap_or(9);
        let list = match (quoted("\\c"), quoted("\\t")) {
            (Some(name), _) => counted(name),
            (None, Some(style)) => captions(&style_id(style)),
            (None, None) => names.iter().map(|e| Entry { at: e.at, level: e.level, said: e.said.clone() }).collect(),
        };
        let list = list.into_iter().filter(|entry| {
            let at = entry.at.range().start;
            entry.level <= depth && bounds.is_none_or(|(from, to)| from <= at && at < to)
        });
        let mut entries = String::new();
        for entry in list {
            let at = entry.at.range();
            let n = marked.len() + 1;
            let name = marked.entry(at.start).or_insert_with(|| {
                let name = format!("_Toc9{n:08}");
                let begins = child(entry.at, "pPr").map_or_else(|| inner(entry.at, text), |of| of.range().end);
                let id = 700_000 + n;
                edits.insert(begins, format!("<w:bookmarkStart w:id=\"{id}\" w:name=\"{name}\"/>"));
                edits.insert(at.end - "</w:p>".len(), format!("<w:bookmarkEnd w:id=\"{id}\"/>"));
                name
            });
            let style = match entry.level {
                0 => "TableofFigures".to_owned(),
                level => format!("TOC{}", level.min(6)),
            };
            let _ = write!(
                entries,
                "<w:p><w:pPr><w:pStyle w:val=\"{style}\"/></w:pPr>{{}}<w:hyperlink w:anchor=\"{name}\" w:history=\"1\">\
                 <w:r><w:t xml:space=\"preserve\">{}</w:t></w:r></w:hyperlink></w:p>",
                xml(&entry.said).replace('{', "&#123;")
            );
        }
        if entries.is_empty() {
            continue;
        }
        // The field begins in the first of them, and ends in a paragraph after the last, as Word has it.
        let begins = format!(
            "<w:r><w:fldChar w:fldCharType=\"begin\" w:dirty=\"true\"/></w:r><w:r><w:instrText xml:space=\"preserve\"> {} \
             </w:instrText></w:r><w:r><w:fldChar w:fldCharType=\"separate\"/></w:r>",
            xml(field)
        );
        let entries = entries.replacen("{}", &begins, 1).replace("{}", "");
        let low = "<w:pPr><w:spacing w:before=\"0\" w:after=\"0\" w:line=\"20\" w:lineRule=\"exact\"/></w:pPr>";
        let ends = format!("<w:p>{low}<w:r><w:fldChar w:fldCharType=\"end\"/></w:r></w:p>");
        edits.put(p.range(), format!("{entries}{ends}"));
    }
    edits.done(text)
}

/// The fields of the numbers of pages in a contents that is written out as it
/// stands on the pages (`made::written_contents`), each to a place of its own
/// that Word knows: a name of Pandoc's may be longer than Word lets the name of
/// a place be. Where the place is not there, the number is left out.
pub fn own_pages(text: &str) -> String {
    const ASKED: &str = " PAGEREF gk-to-";
    if !text.contains(ASKED) {
        return text.to_owned();
    }
    let mut names: Vec<&str> = text
        .match_indices(ASKED)
        .filter_map(|(at, _)| text[at + " PAGEREF ".len()..].split_whitespace().next())
        .collect();
    names.sort_unstable();
    names.dedup();
    let mut out = text.to_owned();
    for (n, name) in names.into_iter().enumerate() {
        let field = crate::export::made::page_field(name);
        let place = format!("w:name=\"{}\"", place_of(text, name));
        let Some(end) = out.find(&place).and_then(|at| Some(at + out[at..].find("/>")? + 2)) else {
            out = out.replace(&format!("<w:r><w:tab/></w:r>{field}"), "").replace(&field, "");
            continue;
        };
        let own = format!("_Toc8{n:08}");
        let id = 800_000 + n;
        out.insert_str(
            end,
            &format!("<w:bookmarkStart w:id=\"{id}\" w:name=\"{own}\"/><w:bookmarkEnd w:id=\"{id}\"/>"),
        );
        out = out.replace(&field, &crate::export::made::page_field(&own));
    }
    out
}

/// The name of the place that Pandoc gave an id in a document for Word: the id
/// itself, or from Pandoc 3.12 on `_` and the SHA-1 of the id without its first
/// letter, which is as long as Word lets the name of a place be.
pub fn place_of(text: &str, id: &str) -> String {
    use sha1::{Digest, Sha1};
    if text.contains(&format!("w:name=\"{id}\"")) {
        return id.to_owned();
    }
    let hash: String = Sha1::digest(id.as_bytes()).iter().map(|byte| format!("{byte:02x}")).collect();
    format!("_{}", &hash[1..])
}

/// The links that a contents written out as it stands on the pages has to its
/// elements, to the names that Pandoc gave their places.
pub fn own_links(text: &str) -> String {
    const ASKED: &str = "w:anchor=\"gk-to-";
    if !text.contains(ASKED) {
        return text.to_owned();
    }
    let mut names: Vec<&str> =
        text.match_indices(ASKED).filter_map(|(at, _)| text[at + "w:anchor=\"".len()..].split('"').next()).collect();
    names.sort_unstable();
    names.dedup();
    let mut out = text.to_owned();
    for name in names {
        let place = place_of(text, name);
        if place != name {
            out = out.replace(&format!("w:anchor=\"{name}\""), &format!("w:anchor=\"{place}\""));
        }
    }
    out
}

/// How Word counts what is numbered so, by a sign as the design shows it: `1.`, `a)`, `(iv)`.
fn counted(sign: &str, level: usize) -> Option<(&'static str, String)> {
    let is_number = |c: char| c.is_ascii_alphanumeric();
    let from = sign.find(is_number)?;
    let to = sign[from..].find(|c| !is_number(c)).map_or(sign.len(), |n| from + n);
    let format = match &sign[from..to] {
        n if n.starts_with(|c: char| c.is_ascii_digit()) => "decimal",
        n if n.starts_with('i') => "lowerRoman",
        n if n.starts_with('I') => "upperRoman",
        n if n.starts_with(|c: char| c.is_ascii_lowercase()) => "lowerLetter",
        _ => "upperLetter",
    };
    Some((format, format!("{}%{}{}", &sign[..from], level + 1, &sign[to..])))
}

/// The signs and the numbers of the items of lists, and how far in they
/// stand, at each level as the design has them.
pub fn numbering(text: &str, f: &Form) -> String {
    let Ok(tree) = Document::parse(text) else { return text.to_owned() };
    let mut edits = Edits::default();
    for of in tree.root().descendants().filter(|n| is(*n, "abstractNum")) {
        for level in of.children().filter(|n| is(*n, "lvl")) {
            let n = value(level, "ilvl").and_then(|n| n.parse::<usize>().ok()).unwrap_or(0);
            let format = child(level, "numFmt").and_then(|n| value(n, "val")).unwrap_or("");
            let sign = child(level, "lvlText").and_then(|n| value(n, "val")).unwrap_or("");
            // A numbered list is as deep as there are numbered lists over it, which is said by how it is numbered.
            let (sets, deep) = match format {
                "bullet" => (&f.items, n),
                "lowerLetter" => (&f.numbered, 1),
                "lowerRoman" => (&f.numbered, 2),
                _ => (&f.numbered, 0),
            };
            let Some(set) = sets.get(deep).or(sets.last()) else { continue };
            let (format, sign) = match (format, sign) {
                ("bullet", " ") => continue,
                // A point to tick, and one that is ticked: the signs that Pandoc writes for them.
                ("bullet", "\u{2610}") => ("bullet", f.ticks[0].clone()),
                ("bullet", "\u{2612}") => ("bullet", f.ticks[1].clone()),
                ("bullet", _) => ("bullet", set.sign.trim().to_owned()),
                (format, sign) => match counted(set.sign.trim(), n) {
                    Some((format, sign)) => (format, sign),
                    None => (format, sign.to_owned()),
                },
            };
            edits.put(inner(level, text)..level.range().end - "</w:lvl>".len(), {
                let start = child(level, "start").map_or("", |n| &text[n.range()]);
                at_level(start, format, &sign, set, n, f)
            });
        }
    }
    edits.done(text)
}

fn at_level(start: &str, format: &str, sign: &str, set: &Set, level: usize, f: &Form) -> String {
    // Each step of Tab sets an item further in, beside what its own level says.
    let left = set.start + level as f64 * f.text.step;
    let font = xml(if set.font.is_empty() { &f.text.set.font } else { &set.font });
    format!(
        "{start}<w:numFmt w:val=\"{format}\"/><w:lvlText w:val=\"{}\"/><w:lvlJc w:val=\"right\"/><w:pPr>\
         <w:ind w:left=\"{}\" w:hanging=\"{}\"/></w:pPr><w:rPr>\
         <w:rFonts w:ascii=\"{font}\" w:hAnsi=\"{font}\" w:cs=\"{font}\" w:hint=\"default\"/></w:rPr>",
        xml(sign),
        twips(left),
        twips(set.sign_room.max(1.0)),
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Pandoc before 3.12 names a place by its id, and after it by `_` and the SHA-1 of the id without its first
    /// letter; the links and the numbers of pages of a contents written out find it either way.
    #[test]
    fn a_place_is_found_by_the_name_that_pandoc_gave_it() {
        let link = "<w:hyperlink w:anchor=\"gk-to-sang-0\" w:history=\"1\"><w:r><w:t>Bølgen</w:t></w:r></w:hyperlink>";
        let page = crate::export::made::page_field("gk-to-sang-0");
        let entry = format!("<w:p>{link}<w:r><w:tab/></w:r>{page}</w:p>");
        for (place, named) in [("gk-to-sang-0", "gk-to-sang-0"), ("_3e3b37a02dc78c3781c783dbdc16bc986bfc4e1", "")] {
            let at =
                format!("<w:p><w:bookmarkStart w:id=\"9\" w:name=\"{place}\" /><w:r><w:t>Bølgen</w:t></w:r></w:p>");
            let text = format!("{entry}{at}");
            assert_eq!(place_of(&text, "gk-to-sang-0"), place);
            let done = own_pages(&own_links(&text));
            assert!(done.contains(&format!("w:anchor=\"{place}\"")), "{named}: {done}");
            assert!(done.contains(" PAGEREF _Toc800000000 "), "{done}");
            assert!(
                done.contains(&format!(
                    "w:name=\"{place}\" /><w:bookmarkStart w:id=\"800000\" w:name=\"_Toc800000000\"/>"
                )),
                "{done}"
            );
        }
    }
}
