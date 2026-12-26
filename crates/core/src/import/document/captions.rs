//! The captions of figures and tables, where a file has them as paragraphs
//! beside them.
//!
//! A word processor writes what is said of a figure or a table as a
//! paragraph of its own, over it or under it, beginning with a word and a
//! number: "Table 1: Forms of the word". Here it is a paragraph too, of the
//! kind *Caption* after a figure and *Table caption* before a table.
//!
//! The word and the number stay in it as they were written. Where the writer
//! chooses to leave out the numbers written into names (*Leave out the
//! numbers* as the document is brought in), a count takes the place of the
//! number, which is then the document's own. Here it is told what the word and
//! the number are.
//!
//! Such a paragraph is known by its style, where the file was one that says
//! so (see `lifting.rs`, which marks them), and otherwise by its shape: a
//! word, a number, a sign that ends them, and the words. It must stand
//! directly beside what it speaks of.

use super::convert::{join, trim};
use super::lifting::{MARK, SEQUENCE};
use crate::document::kinds::{CAPTION, TABLE_CAPTION};
use crate::document::{Block, Inline};
use crate::import::document::CaptionFound;

/// What was done, for saying so.
#[derive(Debug, Default, PartialEq)]
pub(super) struct Taken {
    /// Paragraphs that became captions.
    pub captions: usize,
    /// What captions begin with that is a word and a number, in the order found.
    pub found: Vec<CaptionFound>,
}

fn is_number(number: &[char]) -> bool {
    if number.is_empty() || number.len() > 12 {
        return false;
    }
    number.split(|c| matches!(c, '.' | '-' | '–')).all(|group| {
        // Not a year, nor a page: what is numbered so is seldom more than some hundreds.
        let digits = |part: &[char]| !part.is_empty() && part.len() <= 3 && part.iter().all(char::is_ascii_digit);
        match group {
            [] => false,
            all if digits(all) => true,
            // IV, and iv
            all if all.len() <= 7 && all.iter().all(|c| "IVXLCDM".contains(*c)) => true,
            all if all.len() <= 5 && all.iter().all(|c| "ivx".contains(*c)) => true,
            // A, A1, 1a
            [letter] => letter.is_uppercase(),
            [letter, rest @ ..] if letter.is_alphabetic() && digits(rest) => true,
            [rest @ .., letter] if letter.is_alphabetic() && digits(rest) => true,
            _ => false,
        }
    })
}

/// How many signs at the beginning of a line are a word and a number
/// before what is said: the label of a caption. With `by_style`, the line
/// is known to be a caption, and the sign that ends the number may be
/// wanting; otherwise words must follow it.
pub(super) fn label(text: &str, by_style: bool) -> Option<usize> {
    let chars: Vec<char> = text.chars().collect();
    let room = |at: &mut usize| {
        let from = *at;
        while *at < chars.len() && chars[*at].is_whitespace() {
            *at += 1;
        }
        *at > from
    };
    let mut at = 0;
    room(&mut at);
    // The word.
    let from = at;
    while at < chars.len() && (chars[at].is_alphabetic() || (chars[at] == '.' && at > from)) {
        at += 1;
    }
    // Not "In 1979: …": a word of the alphabet of Rome is of three letters or more.
    let short = at - from < 3 && chars[from..at].iter().all(char::is_ascii);
    if at == from || at - from > 24 || short || !room(&mut at) {
        return None;
    }
    // The number, in which signs may stand, and after which one may stand.
    let from = at;
    while at < chars.len() && (chars[at].is_alphanumeric() || matches!(chars[at], '.' | '-' | '–')) {
        at += 1;
    }
    let mut to = at;
    while to > from && matches!(chars[to - 1], '.' | '-' | '–') {
        to -= 1;
    }
    if !is_number(&chars[from..to]) {
        return None;
    }
    let mut ended = to < at;
    if !ended {
        let mut next = at;
        room(&mut next);
        if chars.get(next).is_some_and(|c| matches!(c, ':' | '.' | '–' | '—') || (*c == '-' && next > at)) {
            ended = true;
            at = next + 1;
        }
    }
    if !ended && (!by_style || chars.get(at).is_some_and(|c| !c.is_whitespace())) {
        return None;
    }
    room(&mut at);
    if at >= chars.len() && !by_style {
        return None;
    }
    Some(at)
}

/// The text a line begins with, as far as it is text.
pub(super) fn beginning(line: &[Inline]) -> String {
    let mut out = String::new();
    for i in line {
        match i {
            Inline::Text { text, .. } => out.push_str(text),
            _ => break,
        }
    }
    out
}

/// Takes signs away from the beginning of a line.
pub(super) fn without(line: &mut Vec<Inline>, mut signs: usize) {
    while signs > 0 {
        let Some(Inline::Text { text, .. }) = line.first_mut() else { return };
        let has = text.chars().count();
        if has <= signs {
            signs -= has;
            line.remove(0);
        } else {
            *text = text.chars().skip(signs).collect();
            signs = 0;
        }
    }
}

/// Whether a line is marked as one that says something of a figure or a table.
fn marked(line: &[Inline]) -> bool {
    matches!(line.first(), Some(Inline::Text { text, .. }) if text.starts_with(MARK))
}

/// The name of the sequence that a line was marked with as it was read (`lifting.rs`), taken away from it.
fn sequence(line: &mut [Inline]) -> Option<String> {
    let Some(Inline::Text { text, .. }) = line.first_mut() else { return None };
    let rest = text.strip_prefix(SEQUENCE)?;
    let (name, after) = rest.split_once(SEQUENCE)?;
    let name = name.trim().replace('_', " ");
    *text = after.to_owned();
    Some(name)
}

/// A caption without its mark, with the word and the number that it begins
/// with as they were written, which are told of (`taken.found`).
pub(super) fn said(mut line: Vec<Inline>, taken: &mut Taken) -> Vec<Inline> {
    let by_style = marked(&line);
    if by_style {
        without(&mut line, MARK.chars().count());
    }
    let counted = sequence(&mut line);
    let begins = beginning(&line);
    // A name of several words that counts it stands before its number as a word does.
    let several = counted.as_deref().filter(|name| name.contains(' ') && begins.starts_with(name));
    let found = match several {
        Some(name) => label(&format!("Word{}", &begins[name.len()..]), true)
            .map(|signs| signs - "Word".len() + name.chars().count()),
        None => label(&begins, by_style || counted.is_some()),
    };
    // Pandoc keeps nothing of a field of Word, so its number is not there: the word before it and the sign after.
    let found = found.or_else(|| counted.as_deref().and_then(|name| without_number(&begins, name)));
    if let Some(signs) = found {
        let written: String = begins.chars().take(signs).collect();
        taken.found.push(CaptionFound { written: written.trim().to_owned() });
    }
    let mut out = join(line);
    trim(&mut out);
    out
}

/// A paragraph of the kind that a caption of a thing is.
pub(super) fn caption_of(thing: &Block, content: Vec<Inline>) -> Block {
    Block::of_kind(if matches!(thing, Block::Table(_)) { TABLE_CAPTION } else { CAPTION }, content)
}

/// A figure or a table with its caption, where that says anything: after a figure, and before a table.
pub(super) fn with_caption(thing: Block, content: Vec<Inline>) -> Vec<Block> {
    if content.is_empty() {
        return vec![thing];
    }
    let caption = caption_of(&thing, content);
    if matches!(thing, Block::Table(_)) { vec![caption, thing] } else { vec![thing, caption] }
}

/// How many signs at the beginning of a line are the word of a caption whose number was a field that is lost, with
/// the sign that ends it, `Figur :`. The word is the name of the field, or one word before the sign.
fn without_number(begins: &str, name: &str) -> Option<usize> {
    let rest = begins.trim_start();
    let first = rest.split_whitespace().next().unwrap_or_default();
    let word = if rest.starts_with(name) { name } else { first };
    let is_word = !word.is_empty() && word.trim_end_matches('.').chars().all(char::is_alphabetic);
    let after = rest.strip_prefix(word).filter(|_| is_word)?.trim_start();
    let ends = after.chars().next().filter(|c| matches!(c, ':' | '.' | '–' | '—' | '-'))?;
    let words = after[ends.len_utf8()..].trim_start();
    Some(begins[..begins.len() - words.len()].chars().count())
}

/// How a paragraph is known to say something of what stands beside it.
#[derive(Clone, Copy, PartialEq)]
enum Known {
    ByStyle,
    ByShape,
}

fn known(block: Option<&Block>) -> Option<Known> {
    let Some(Block::Paragraph { name, content, .. }) = block else { return None };
    if marked(content) {
        Some(Known::ByStyle)
    } else if name == CAPTION || name == TABLE_CAPTION {
        // One that is a caption already is of what it stands with.
        None
    } else if label(&beginning(content), false).is_some() {
        Some(Known::ByShape)
    } else {
        None
    }
}

/// Whether a figure or a table stands with a caption already, at the side where that belongs, that was not only marked.
fn has_caption(blocks: &[Block], at: usize) -> bool {
    let (beside, kind) = match &blocks[at] {
        Block::Table(_) => (at.checked_sub(1).and_then(|over| blocks.get(over)), TABLE_CAPTION),
        _ => (blocks.get(at + 1), CAPTION),
    };
    matches!(beside, Some(Block::Paragraph { name, content, .. }) if name == kind && !marked(content))
}

/// Gives the figures and tables of a text their captions, where such a one
/// stands as a paragraph directly beside them. Of a table it is looked for
/// over it first, of a figure under it; one that is known by its style
/// before one that is known by its shape. So are the images in the cells of a table.
pub(super) fn attach(blocks: &mut Vec<Block>, taken: &mut Taken) {
    for block in blocks.iter_mut() {
        if let Block::Table(table) = block {
            table.rows.iter_mut().flatten().for_each(|cell| attach(&mut cell.content, taken));
        }
    }
    let mut at = 0;
    while at < blocks.len() {
        let over_first = match &blocks[at] {
            Block::Table(_) if !has_caption(blocks, at) => true,
            Block::Figure { .. } if !has_caption(blocks, at) => false,
            _ => {
                at += 1;
                continue;
            }
        };
        let over = at.checked_sub(1);
        let under = Some(at + 1).filter(|i| *i < blocks.len());
        let places = if over_first { [over, under] } else { [under, over] };
        let found = [Known::ByStyle, Known::ByShape]
            .into_iter()
            .find_map(|how| places.into_iter().flatten().find(|place| known(blocks.get(*place)) == Some(how)));
        if let Some(place) = found {
            let Block::Paragraph { content, .. } = blocks.remove(place) else { unreachable!("it was seen to be one") };
            if place < at {
                at -= 1;
            }
            taken.captions += 1;
            let caption = caption_of(&blocks[at], said(content, taken));
            blocks.insert(if over_first { at } else { at + 1 }, caption);
            at += 1;
        }
        at += 1;
    }
}

/// Text without the marks, and without the name of a sequence between its signs.
fn unmarked_text(text: &str) -> String {
    let mut out = text.replace(MARK, "");
    while let Some(from) = out.find(SEQUENCE) {
        let after = from + SEQUENCE.len_utf8();
        let to = out[after..].find(SEQUENCE).map_or(out.len(), |n| after + n + SEQUENCE.len_utf8());
        out.replace_range(from..to, "");
    }
    out
}

fn unmark_line(line: &mut Vec<Inline>) {
    for i in line.iter_mut() {
        match i {
            Inline::Text { text, .. } if text.contains(MARK) || text.contains(SEQUENCE) => *text = unmarked_text(text),
            Inline::Footnote { content, .. } => unmark_line(content),
            _ => {}
        }
    }
    line.retain(|i| !matches!(i, Inline::Text { text, .. } if text.is_empty()));
}

/// Takes away the marks that are left: of paragraphs that were marked and
/// had nothing beside them to speak of.
pub(super) fn unmark(blocks: &mut Vec<Block>) {
    for block in blocks.iter_mut() {
        match block {
            Block::Paragraph { name, content, .. } => {
                let is_caption = name == "text" && marked(content);
                // One that was marked for the number in it alone begins with a word and that.
                let counted = is_caption && beginning(content).contains(SEQUENCE);
                unmark_line(content);
                // One of the style of captions with nothing beside it is a caption all the same, as it was in the file.
                if is_caption && (!counted || label(&beginning(content), true).is_some()) {
                    *name = CAPTION.to_owned();
                }
            }
            Block::Table(table) => {
                for cell in table.rows.iter_mut().flatten() {
                    unmark(&mut cell.content);
                    if cell.content.is_empty() {
                        cell.content.push(Block::paragraph(Vec::new()));
                    }
                }
            }
            Block::Row { items } => unmark(items),
            Block::Parallel { left, right } => {
                unmark(left);
                unmark(right);
            }
            Block::Figure { .. } | Block::Equation { .. } | Block::Break { .. } => {}
        }
    }
    // A paragraph that held nothing but the mark holds nothing.
    blocks.retain(|b| {
        !matches!(b, Block::Paragraph { name, content, .. } if (name == "text" || name == CAPTION) && content.is_empty())
    });
}

/// Whether what a picture shows is said in the same words as what is said
/// of it, with or without a word and a number before them.
pub(super) fn said_twice(shows: &str, said: &str) -> bool {
    let shows = shows.trim();
    let bare = label(shows, false).map(|signs| shows.chars().skip(signs).collect::<String>());
    shows == said || bare.is_some_and(|bare| bare.trim() == said)
}

/// As `unmark`, of a line.
pub(super) fn unmarked(mut line: Vec<Inline>) -> Vec<Inline> {
    unmark_line(&mut line);
    line
}

#[cfg(test)]
mod tests {
    use std::collections::BTreeMap;

    use super::*;
    use crate::document::{self, Cell, Table};

    fn text(s: &str) -> Inline {
        super::super::plain::text_of(s)
    }

    fn em(s: &str) -> Inline {
        let mut marks = BTreeMap::new();
        marks.insert("em".to_owned(), serde_json::Value::Bool(true));
        Inline::Text { text: s.into(), marks }
    }

    fn paragraph(s: &str) -> Block {
        Block::paragraph(vec![text(s)])
    }

    fn table() -> Block {
        Block::Table(Table {
            rows: vec![vec![Cell { content: vec![paragraph("In it.")], ..Default::default() }]],
            ..Default::default()
        })
    }

    fn figure() -> Block {
        Block::Figure {
            id: String::new(),
            file: "a".repeat(64),
            extension: "png".into(),
            name: "shield.png".into(),
            alt: String::new(),
            width: 50,
            align: None,
            wrap: None,
        }
    }

    fn caption(kind: &str, words: &str) -> Block {
        Block::of_kind(kind, vec![text(words)])
    }

    #[test]
    fn a_word_a_number_and_the_words() {
        let rest = |s: &str| label(s, false).map(|n| s.chars().skip(n).collect::<String>());
        for (written, words) in [
            ("Table 1: Forms of the word", "Forms of the word"),
            ("Figure 1. The shield", "The shield"),
            ("Figur 2 – Skjoldet", "Skjoldet"),
            ("Abbildung 3 — Der Schild", "Der Schild"),
            ("Abb. 3: Der Schild", "Der Schild"),
            ("Tableau 1.2 : Les formes", "Les formes"),
            ("Tabell 1-2. Former", "Former"),
            ("Figure IV: The river", "The river"),
            ("Table A1. Forms", "Forms"),
            ("Figure S12: Rings", "Rings"),
            ("Figure 2a: Rings", "Rings"),
            ("Table A: Forms", "Forms"),
            ("Πίνακας 1: Τύποι", "Τύποι"),
            ("图 1: 盾", "盾"),
            ("  Table\u{a0}1:\u{a0}Forms", "Forms"),
            ("Table 1 - Forms", "Forms"),
            ("Table 1:Forms", "Forms"),
        ] {
            assert_eq!(rest(written).as_deref(), Some(words), "{written}");
        }
        for written in [
            "Table 1 shows that the forms are many.",
            "Table 1",
            "Table 1:",
            "Forms of the word",
            "The shield: a study",
            "Figure one: the shield",
            "In 1979: a book",
            "In 19: a book",
            "Homer 1979: a book",
            "1. The first",
            "Version 2.0.1 is out",
            "Table 1.5m wide",
            "Figure mix: all of them",
            "",
        ] {
            assert_eq!(rest(written), None, "{written}");
        }
        // Known by its style to be one, it may be without the sign, and without words.
        assert_eq!(label("Table 1 Forms", true), Some(8));
        assert_eq!(label("Table 1", true), Some(7));
        assert_eq!(label("Table 1:", true), Some(8));
        assert_eq!(label("Table 1st of all", true), None);
        assert_eq!(label("The shield of Achilles", true), None);
    }

    #[test]
    fn a_caption_keeps_the_word_and_the_number_and_tells_them() {
        let mut taken = Taken::default();
        let whole = vec![
            text("Figure "),
            em("1"),
            text(": The shield, with its "),
            em("rings"),
            Inline::Footnote { content: vec![text("After Nagy.")], place: None },
        ];
        assert_eq!(said(whole.clone(), &mut taken), whole);
        let found = vec![CaptionFound { written: "Figure 1:".into() }];
        assert_eq!(taken, Taken { captions: 0, found });
        // Marked, and with no word and number.
        let line = said(vec![text(&format!("{MARK}The shield of Achilles"))], &mut taken);
        assert_eq!((line, taken.found.len()), (vec![text("The shield of Achilles")], 1));
        // Something that is not text stands before the number is ended.
        said(vec![text("Figure "), Inline::Math { tex: "1".into() }, text(": x")], &mut taken);
        assert_eq!(taken.found.len(), 1);
    }

    #[test]
    fn what_counts_a_caption_tells_where_its_word_ends() {
        let counted = |name: &str, line: &str| {
            let mut taken = Taken::default();
            let line = said(vec![text(&format!("{MARK}{SEQUENCE}{name}{SEQUENCE}{line}"))], &mut taken);
            (document::plain(&line), taken.found.first().map(|found| found.written.clone()))
        };
        let of = |line: &str, written: &str| (line.to_owned(), Some(written.to_owned()));
        assert_eq!(counted("Figure", "Figure 1: The shield"), of("Figure 1: The shield", "Figure 1:"));
        assert_eq!(counted("Tabell", "Tabell 2 Former"), of("Tabell 2 Former", "Tabell 2"));
        // A name of several words, and a number that did not come with the file.
        assert_eq!(counted("My_map", "My map 1: The coast"), of("My map 1: The coast", "My map 1:"));
        assert_eq!(counted("Figur", "Figur : Skjoldet"), of("Figur : Skjoldet", "Figur :"));
        assert_eq!(counted("Plate", "The river"), ("The river".to_owned(), None));
        // What is not beside a figure or a table loses the name with the mark, and is no caption where only a number is counted in it.
        let mark = |line: &str| paragraph(&format!("{MARK}{SEQUENCE}Equation{SEQUENCE}{line}"));
        let mut blocks = vec![mark("Equation 1"), mark("By this rule, as (1) has it")];
        unmark(&mut blocks);
        assert_eq!(blocks, vec![caption(CAPTION, "Equation 1"), paragraph("By this rule, as (1) has it")]);
    }

    #[test]
    fn a_paragraph_beside_a_table_or_a_figure_is_its_caption() {
        let mut taken = Taken::default();
        let mut blocks = vec![
            paragraph("Before."),
            // Under the table.
            table(),
            paragraph("Table 1: Forms of the word"),
            paragraph("Table 1 shows that they are few."),
            // Over the table.
            paragraph("Tabell 2. Former"),
            table(),
            // Between two: it is of the one over it, which has none.
            figure(),
            paragraph("Figure 1: The shield"),
            figure(),
            // One that has a caption keeps it.
            caption(TABLE_CAPTION, "Given"),
            table(),
            paragraph("Table 9: Not of that one"),
        ];
        attach(&mut blocks, &mut taken);
        assert_eq!(
            blocks,
            vec![
                paragraph("Before."),
                caption(TABLE_CAPTION, "Table 1: Forms of the word"),
                table(),
                paragraph("Table 1 shows that they are few."),
                caption(TABLE_CAPTION, "Tabell 2. Former"),
                table(),
                figure(),
                caption(CAPTION, "Figure 1: The shield"),
                figure(),
                caption(TABLE_CAPTION, "Given"),
                table(),
                paragraph("Table 9: Not of that one"),
            ]
        );
        assert_eq!(taken.captions, 3);
        let found: Vec<&str> = taken.found.iter().map(|f| f.written.as_str()).collect();
        assert_eq!(found, ["Table 1:", "Tabell 2.", "Figure 1:"]);
    }

    #[test]
    fn known_by_its_style_before_known_by_its_shape() {
        let mut taken = Taken::default();
        let mut blocks = vec![
            paragraph("Homer 1: the first book"),
            table(),
            paragraph(&format!("{MARK}Forms of the word")),
            figure(),
            // Of the kind already, by its style, and marked too.
            caption(CAPTION, &format!("{MARK}Figur 1 Skjoldet")),
            paragraph(&format!("{MARK}Text 1: Of nothing that stands here")),
        ];
        attach(&mut blocks, &mut taken);
        unmark(&mut blocks);
        assert_eq!(
            blocks,
            vec![
                paragraph("Homer 1: the first book"),
                caption(TABLE_CAPTION, "Forms of the word"),
                table(),
                figure(),
                caption(CAPTION, "Figur 1 Skjoldet"),
                caption(CAPTION, "Text 1: Of nothing that stands here"),
            ]
        );
        assert_eq!((taken.captions, taken.found.len()), (2, 1));
    }
}
