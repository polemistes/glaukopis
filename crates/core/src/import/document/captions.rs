//! What is said of figures and tables, where a file has it as a paragraph
//! beside them.
//!
//! A word processor writes what is said of a figure or a table as a
//! paragraph of its own, over it or under it, beginning with a word and a
//! number: "Table 1: Forms of the word". In a map it belongs to the figure
//! or the table itself, and without the word and the number, which the map
//! gives: it numbers what stands in it.
//!
//! The word and the number stay in what is said, as they were written, and
//! the label is then none, so that nothing is printed before them: the
//! writer leaves them out where they choose to, with the numbers written into
//! names (*Leave out the numbers* as the document is brought in), and the
//! label that the word gives is given then. Here it is told what they are.
//!
//! Such a paragraph is known by its style, where the file was one that says
//! so (see `lifting.rs`, which marks them), and otherwise by its shape: a
//! word, a number, a sign that ends them, and the words. It must stand
//! directly beside what it speaks of.
//!
//! The word gives the label of what it speaks of: Figure, Fig., Figur,
//! Abbildung are the label `figure`, Table, Tabell, Tableau the label
//! `table`, and any other word, Map, Plate, a label of the writer's own by
//! that word. A field of Word or a sequence of Writer that counts the
//! caption says the label by its name. Where no word and number stand, and
//! where nothing is said, nothing is said of a label either: what has none
//! of its own is as the document says of all.

use super::convert::{join, trim};
use super::lifting::{MARK, SEQUENCE};
use super::plain::text_of;
use crate::document::{Block, Inline};
use crate::import::document::CaptionFound;

/// What was done, for saying so.
#[derive(Debug, Default, PartialEq)]
pub(super) struct Taken {
    /// Paragraphs that became what is said of a figure or a table.
    pub captions: usize,
    /// What all that is said of figures and tables begins with that is a word and a number, in the order found.
    pub found: Vec<CaptionFound>,
    /// Notes that stand in brackets now, since what is said of a figure has none.
    pub bracketed: usize,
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

/// The words a figure is called by before its number, in some languages, without what ends them; in small letters.
const FIGURES: &[&str] = &[
    "figure",
    "fig",
    "figur",
    "figura",
    "figuur",
    "abbildung",
    "abb",
    "afbeelding",
    "afb",
    "bild",
    "bilde",
    "kuva",
    "rysunek",
    "rys",
    "obrázek",
    "obr",
    "σχήμα",
    "σχ",
    "εικόνα",
    "εικ",
    "рисунок",
    "рис",
    "图",
    "圖",
    "図",
];

/// And a table.
const TABLES: &[&str] = &[
    "table",
    "tab",
    "tabell",
    "tabel",
    "tabelle",
    "tableau",
    "tabla",
    "tabella",
    "tabela",
    "taulukko",
    "tabulka",
    "πίνακας",
    "πίν",
    "таблица",
    "табл",
    "表",
];

/// The label that a word before a number gives: `figure` or `table` where it
/// is one of the words those are called by, else the word as it is written,
/// a label of the writer's own.
pub(super) fn label_of(word: &str) -> String {
    let word = word.trim();
    let bare = word.trim_end_matches('.').to_lowercase();
    if FIGURES.contains(&bare.as_str()) {
        "figure".into()
    } else if TABLES.contains(&bare.as_str()) {
        "table".into()
    } else {
        word.to_owned()
    }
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

/// What is said of a figure or a table, as the map has it: without the
/// mark, and without notes, which stand in brackets; with the word and the
/// number before it as they were written, which are told of (`taken.found`)
/// with the label that the word gives, or the field that counts it. The label
/// is none where they stand, the field's where only that says it.
pub(super) fn said(mut line: Vec<Inline>, taken: &mut Taken) -> (Vec<Inline>, Option<String>) {
    let by_style = marked(&line);
    if by_style {
        without(&mut line, MARK.chars().count());
    }
    let counted = sequence(&mut line);
    let begins = beginning(&line);
    let mut named = None;
    // A name of several words that counts it stands before its number as a word does.
    let several = counted.as_deref().filter(|name| name.contains(' ') && begins.starts_with(name));
    let found = match several {
        Some(name) => label(&format!("Word{}", &begins[name.len()..]), true)
            .map(|signs| (signs - "Word".len() + name.chars().count(), name.to_owned())),
        None => label(&begins, by_style || counted.is_some())
            .map(|signs| (signs, begins.split_whitespace().next().unwrap_or_default().to_owned())),
    };
    // Pandoc keeps nothing of a field of Word, so its number is not there: the word before it and the sign after.
    let found = found.or_else(|| counted.as_deref().and_then(|name| without_number(&begins, name)));
    let written = found.as_ref().map(|(signs, _)| begins.chars().take(*signs).collect::<String>());
    if let Some((_, word)) = &found {
        named = Some(label_of(word));
    }
    // What counts it says what it is; a name that is no word of the program's is shown as the caption has it.
    if let Some(name) = counted {
        let of_field = label_of(&name);
        named = Some(if matches!(of_field.as_str(), "figure" | "table") { of_field } else { named.unwrap_or(name) });
    }
    // The word and the number stay, and print what they say as a label would: so it has none.
    if let Some((written, label)) = written.zip(named.clone()) {
        taken.found.push(CaptionFound { written: written.trim().to_owned(), label });
        named = Some(String::new());
    }
    let mut out = Vec::with_capacity(line.len());
    for i in line {
        match i {
            Inline::Footnote { content, .. } => {
                taken.bracketed += 1;
                out.push(text_of(" ("));
                out.extend(content.into_iter().filter(|i| !matches!(i, Inline::Footnote { .. })));
                out.push(text_of(")"));
            }
            other => out.push(other),
        }
    }
    let mut out = join(out);
    trim(&mut out);
    (out, named)
}

/// How many signs at the beginning of a line are the word of a caption whose number was a field that is lost, with
/// the sign that ends it, `Figur :`; and that word. The word is the name of the field, or one word before the sign.
fn without_number(begins: &str, name: &str) -> Option<(usize, String)> {
    let rest = begins.trim_start();
    let first = rest.split_whitespace().next().unwrap_or_default();
    let word = if rest.starts_with(name) { name } else { first };
    let is_word = !word.is_empty() && word.trim_end_matches('.').chars().all(char::is_alphabetic);
    let after = rest.strip_prefix(word).filter(|_| is_word)?.trim_start();
    let ends = after.chars().next().filter(|c| matches!(c, ':' | '.' | '–' | '—' | '-'))?;
    let words = after[ends.len_utf8()..].trim_start();
    Some((begins[..begins.len() - words.len()].chars().count(), word.to_owned()))
}

/// How a paragraph is known to say something of what stands beside it.
#[derive(Clone, Copy, PartialEq)]
enum Known {
    ByStyle,
    ByShape,
}

fn known(block: Option<&Block>) -> Option<Known> {
    let Some(Block::Paragraph { content, .. }) = block else { return None };
    if marked(content) {
        Some(Known::ByStyle)
    } else if label(&beginning(content), false).is_some() {
        Some(Known::ByShape)
    } else {
        None
    }
}

/// Gives the figures and tables of a text what is said of them, where that
/// stands as a paragraph directly beside them. Of a table it is looked for
/// over it first, of a figure under it; one that is known by its style
/// before one that is known by its shape.
pub(super) fn attach(blocks: &mut Vec<Block>, taken: &mut Taken) {
    let mut at = 0;
    while at < blocks.len() {
        let over_first = match &blocks[at] {
            Block::Table(table) if table.caption.is_empty() => true,
            Block::Figure { caption, .. } if caption.is_empty() => false,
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
            let (line, named) = said(content, taken);
            taken.captions += 1;
            match &mut blocks[at] {
                Block::Table(table) => {
                    table.caption = line;
                    table.label = named;
                }
                Block::Figure { caption, label, .. } => {
                    *caption = line;
                    *label = named;
                }
                _ => {}
            }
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
            Block::Paragraph { content, .. } => unmark_line(content),

            Block::Figure { caption, .. } => unmark_line(caption),
            Block::Table(table) => {
                unmark_line(&mut table.caption);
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
            Block::Equation { .. } | Block::Break { .. } => {}
        }
    }
    // A paragraph of text that held nothing but the mark holds nothing.
    blocks.retain(|b| !matches!(b, Block::Paragraph { name, content, .. } if name == "text" && content.is_empty()));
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
    use crate::document::{Cell, Table};

    fn text(s: &str) -> Inline {
        text_of(s)
    }

    fn em(s: &str) -> Inline {
        let mut marks = BTreeMap::new();
        marks.insert("em".to_owned(), serde_json::Value::Bool(true));
        Inline::Text { text: s.into(), marks }
    }

    fn paragraph(s: &str) -> Block {
        Block::paragraph(vec![text(s)])
    }

    fn table(caption: &str) -> Block {
        Block::Table(Table {
            caption: if caption.is_empty() { Vec::new() } else { vec![text(caption)] },
            rows: vec![vec![Cell { content: vec![paragraph("In it.")], ..Default::default() }]],
            label: (!caption.is_empty()).then(|| "table".into()),
            ..Default::default()
        })
    }

    fn figure(caption: &str) -> Block {
        Block::Figure {
            id: String::new(),
            file: "a".repeat(64),
            extension: "png".into(),
            name: "shield.png".into(),
            caption: if caption.is_empty() { Vec::new() } else { vec![text(caption)] },
            alt: String::new(),
            width: 50,
            label: (!caption.is_empty()).then(|| "figure".into()),
            align: None,
            wrap: None,
        }
    }

    /// The same with no label, as one whose word and number stand in what is said of it.
    fn unlabelled(mut block: Block) -> Block {
        match &mut block {
            Block::Table(table) => table.label = Some(String::new()),
            Block::Figure { label, .. } => *label = Some(String::new()),
            _ => {}
        }
        block
    }

    fn as_table(block: Block) -> Table {
        match block {
            Block::Table(table) => table,
            other => panic!("{other:?}"),
        }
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
    fn what_is_said_keeps_the_word_and_the_number_and_tells_them() {
        let mut taken = Taken::default();
        let (line, named) = said(
            vec![
                text("Figure "),
                em("1"),
                text(": The shield, with its "),
                em("rings"),
                Inline::Footnote { content: vec![text("After Nagy.")], place: None },
            ],
            &mut taken,
        );
        assert_eq!(
            line,
            vec![text("Figure "), em("1"), text(": The shield, with its "), em("rings"), text(" (After Nagy.)")]
        );
        // They print what a label would: it has none.
        assert_eq!(named.as_deref(), Some(""));
        let found = vec![CaptionFound { written: "Figure 1:".into(), label: "figure".into() }];
        assert_eq!(taken, Taken { captions: 0, found, bracketed: 1 });
        // Marked, and without a label: all of it is what is said, and it has none.
        let (line, named) = said(vec![text(&format!("{MARK}The shield of Achilles"))], &mut taken);
        assert_eq!((line, named), (vec![text("The shield of Achilles")], None));
        assert_eq!(taken.found.len(), 1);
        // Something that is not text before the number is ended: nothing is taken away.
        let (line, named) = said(vec![text("Figure "), Inline::Math { tex: "1".into() }, text(": x")], &mut taken);
        assert_eq!((line.len(), named), (3, None));
    }

    #[test]
    fn the_word_before_the_number_is_the_label() {
        let named = |line: &str| said(vec![text(line)], &mut Taken::default());
        let found = |line: &str| {
            let mut taken = Taken::default();
            said(vec![text(line)], &mut taken);
            taken.found.first().map(|found| found.label.clone())
        };
        for (line, label) in [
            ("Figure 1: The shield", "figure"),
            ("Fig. 2. The shield", "figure"),
            ("Figur 3 – Skjoldet", "figure"),
            ("Abb. 3: Der Schild", "figure"),
            ("Table 1 – Forms", "table"),
            ("Tabell 1. Former", "table"),
            ("Tableau 1.2 : Les formes", "table"),
            ("Πίνακας 1: Τύποι", "table"),
            // A word of another kind is a label of the writer's own, as it is written.
            ("Map 3: The coast", "Map"),
            ("Plate IV. The river", "Plate"),
            ("Kart 2: Kysten", "Kart"),
        ] {
            assert_eq!(found(line).as_deref(), Some(label), "{line}");
        }
        assert_eq!(named("The shield of Achilles"), (vec![text("The shield of Achilles")], None));
    }

    #[test]
    fn what_counts_a_caption_says_its_label() {
        // The label that a word and a number give, where they stand; else the one it has.
        let named = |line: &str| {
            let mut taken = Taken::default();
            let (line, label) = said(vec![text(line)], &mut taken);
            (line, taken.found.first().map(|found| found.label.clone()).or(label))
        };
        let counted = |name: &str, line: &str| named(&format!("{MARK}{SEQUENCE}{name}{SEQUENCE}{line}"));
        // The fields of Word, which are called as the label is in the language of the writer.
        assert_eq!(
            counted("Figure", "Figure 1: The shield"),
            (vec![text("Figure 1: The shield")], Some("figure".into()))
        );
        assert_eq!(counted("Figur", "Figur 1: Skjoldet").1.as_deref(), Some("figure"));
        assert_eq!(counted("Tabell", "Tabell 2 Former").1.as_deref(), Some("table"));
        assert_eq!(counted("Map", "Map 1: The coast").1.as_deref(), Some("Map"));
        assert_eq!(counted("My_map", "My map 1: The coast").1.as_deref(), Some("My map"));
        // Writer's sequence of figures is called so whatever the caption says; one of its others is as the caption has it.
        assert_eq!(counted("Figure", "Figur 1: Skjoldet").1.as_deref(), Some("figure"));
        assert_eq!(counted("Illustration", "Illustrasjon 1: Skjoldet").1.as_deref(), Some("Illustrasjon"));
        // Where the caption has no word, the name of what counts it is the label.
        assert_eq!(counted("Plate", "The river"), (vec![text("The river")], Some("Plate".into())));
        assert_eq!(counted("My_plate", "The river").1.as_deref(), Some("My plate"));
        // What is not beside a figure or a table loses the name with the mark.
        let mut blocks = vec![paragraph(&format!("{MARK}{SEQUENCE}Equation{SEQUENCE}Equation 1"))];
        unmark(&mut blocks);
        assert_eq!(blocks, vec![paragraph("Equation 1")]);
    }

    #[test]
    fn a_paragraph_beside_a_table_or_a_figure_is_what_is_said_of_it() {
        let mut taken = Taken::default();
        let mut blocks = vec![
            paragraph("Before."),
            // Under the table.
            table(""),
            paragraph("Table 1: Forms of the word"),
            paragraph("Table 1 shows that they are few."),
            // Over the table.
            paragraph("Tabell 2. Former"),
            table(""),
            // Between two: it is of the one over it, which has none.
            figure(""),
            paragraph("Figure 1: The shield"),
            figure(""),
            // One that has what is said of it keeps it.
            table("Given"),
            paragraph("Table 9: Not of that one"),
        ];
        attach(&mut blocks, &mut taken);
        assert_eq!(
            blocks,
            vec![
                paragraph("Before."),
                unlabelled(table("Table 1: Forms of the word")),
                paragraph("Table 1 shows that they are few."),
                unlabelled(table("Tabell 2. Former")),
                unlabelled(figure("Figure 1: The shield")),
                figure(""),
                table("Given"),
                paragraph("Table 9: Not of that one"),
            ]
        );
        assert_eq!(taken.captions, 3);
        let found: Vec<(&str, &str)> = taken.found.iter().map(|f| (f.written.as_str(), f.label.as_str())).collect();
        assert_eq!(found, [("Table 1:", "table"), ("Tabell 2.", "table"), ("Figure 1:", "figure")]);
    }

    #[test]
    fn known_by_its_style_before_known_by_its_shape() {
        let mut taken = Taken::default();
        let mut blocks = vec![
            paragraph("Homer 1: the first book"),
            table(""),
            paragraph(&format!("{MARK}Forms of the word")),
            figure(""),
            paragraph(&format!("{MARK}Figur 1 Skjoldet")),
            paragraph(&format!("{MARK}Text 1: Of nothing that stands here")),
        ];
        attach(&mut blocks, &mut taken);
        unmark(&mut blocks);
        assert_eq!(
            blocks,
            vec![
                paragraph("Homer 1: the first book"),
                // Known as what is said of it, with no word and number: nothing is said of its label.
                Block::Table(Table { label: None, ..as_table(table("Forms of the word")) }),
                unlabelled(figure("Figur 1 Skjoldet")),
                paragraph("Text 1: Of nothing that stands here"),
            ]
        );
        assert_eq!((taken.captions, taken.found.len()), (2, 1));
    }
}
