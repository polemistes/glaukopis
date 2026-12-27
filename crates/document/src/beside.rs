//! Where a citation stands beside punctuation is the style's to say, not
//! the writer's: a style of notes sets its mark after the full stop,
//! `said.¹`, and a style of author and year sets the citation before it,
//! `said (Nagy 1979, 73).` The writer writes the citation where it belongs
//! in the sentence, either way, and the text need not be gone through when
//! the style is changed: this pass moves every citation that touches
//! punctuation to where the style has it, as the document is set.
//!
//! What counts is sentence punctuation (`. , ; : ! ?`) and what closes a
//! quotation or a bracket, with nothing but blanks between it and the
//! citation. A citation with words on both sides stands where it is, and so
//! does one whose author is named in the sentence, which is part of it.
//! Within a note, a citation is set in the line of the note, whatever the
//! style.
//!
//! What a sign is, is told by what stands about it, in every language. The full
//! stop of a shortened word, *et al.*, is part of the word (`abbreviations.rs`),
//! and a stop after which the text goes on in a small letter ends no sentence:
//! neither is moved. A quotation mark can open in one language and close in
//! another, or do both. And the blanks between a word and a sign go with the
//! sign, as the hard space of French does before what closes a quotation.

use std::collections::BTreeMap;

use super::abbreviations::is_shortened;
use super::{Block, CiteMode, Document, Inline, language_of};

/// Sentence punctuation: a note's mark stands after it, a citation in the line before it.
const STOPS: &[char] = &['.', ',', ';', ':', '!', '?'];
/// What closes a quotation, where it does not open one: a note's mark passes it, a citation in the line stays where it was.
const CLOSING: &[char] = &['”', '’', '"', '\'', '»', '›'];
/// What opens a quotation, where it does not close one, as in German.
const OPENING: &[char] = &['“', '‘', '«', '‹'];
/// What closes a bracket: nothing passes it.
const BRACKETS: &[char] = &[')', ']'];
/// What opens a bracket: no blank stands between it and a citation, nor after what opens a quotation.
const OPEN_BRACKETS: &[char] = &['(', '['];
/// What stands for a thing in the line that is no text.
const THING: char = '\u{fffc}';

/// Moves the citations of a document to where the style has them beside
/// punctuation: after it where the style sets citations as notes, before it
/// otherwise.
pub fn place_citations(doc: &mut Document, notes: bool) {
    let language = doc.language.as_deref();
    place_line(&mut doc.title, notes, language);
    // The parts (preface, abstract, dedication) are text of the document as
    // the body is, and every other pass over the whole takes them in.
    for part in &mut doc.parts {
        place_line(&mut part.title, notes, language);
    }
    let parts = doc.parts.iter_mut().flat_map(|p| p.sections.iter_mut());
    for section in parts.chain(doc.sections.iter_mut()) {
        if let Some(heading) = &mut section.heading {
            place_line(heading, notes, language);
        }
        place_blocks(&mut section.blocks, notes, language);
    }
}

fn place_blocks(list: &mut [Block], notes: bool, language: Option<&str>) {
    for block in list {
        match block {
            Block::Paragraph { content, .. } => place_line(content, notes, language),
            Block::Parallel { left, right } => {
                place_blocks(left, notes, language);
                place_blocks(right, notes, language);
            }
            Block::Figure { .. } | Block::Equation { .. } | Block::Break { .. } => {}
            Block::Table(table) => {
                for row in &mut table.rows {
                    for cell in row {
                        place_blocks(&mut cell.content, notes, language);
                    }
                }
            }
            Block::Row { items } => place_blocks(items, notes, language),
        }
    }
}

/// Places the citations of one line of text, and of the notes in it.
pub fn place_line(line: &mut Vec<Inline>, notes: bool, language: Option<&str>) {
    for inline in line.iter_mut() {
        if let Inline::Footnote { content, .. } = inline {
            // Within a note, a citation is set in the line of the note.
            place_line(content, false, language);
        }
    }
    let Some(pieces) = placed(line, |_| notes, language) else { return };
    let mut out: Vec<Inline> = Vec::with_capacity(pieces.len());
    for piece in pieces {
        match (piece, out.last_mut()) {
            (Piece::Words { text, marks, .. }, Some(Inline::Text { text: last, marks: m })) if m == marks => {
                last.push_str(text);
            }
            (Piece::Words { text, marks, .. }, _) => {
                out.push(Inline::Text { text: text.to_owned(), marks: marks.clone() });
            }
            (Piece::Thing { inline, .. }, _) => out.push(inline.clone()),
        }
    }
    *line = out;
}

type Marks = BTreeMap<String, serde_json::Value>;

/// A piece of a line as it is to be printed: some of its words, or a thing in it as it is.
#[derive(Debug, Clone, Copy)]
pub enum Piece<'a> {
    Words {
        text: &'a str,
        marks: &'a Marks,
        /// Where the first of it stands in the line as it was written, in
        /// units of UTF-16, a thing that is no text counting one; nothing of
        /// a blank that nobody wrote.
        from: Option<u32>,
    },
    Thing {
        inline: &'a Inline,
        from: u32,
    },
}

fn units(text: &str) -> u32 {
    text.chars().map(|c| c.len_utf16() as u32).sum()
}

/// A line in the order that it is printed in, where a citation in it is the
/// style's to place; nothing where none is, and it is printed as it is
/// written. `notes` says whether a citation is printed as a note, and
/// `language` is that of the words, where they do not say their own.
pub fn placed<'a>(
    line: &'a [Inline],
    notes: impl Fn(&Inline) -> bool,
    language: Option<&str>,
) -> Option<Vec<Piece<'a>>> {
    line.iter().find(|inline| is_placed(inline))?;
    let mut at = 0;
    let mut pieces: Vec<Piece> = Vec::with_capacity(line.len() + 4);
    for inline in line {
        match inline {
            Inline::Text { text, marks } => {
                pieces.push(Piece::Words { text, marks, from: Some(at) });
                at += units(text);
            }
            inline => {
                pieces.push(Piece::Thing { inline, from: at });
                at += 1;
            }
        }
    }
    let mut i = 0;
    while i < pieces.len() {
        i = match pieces[i] {
            Piece::Thing { inline, .. } if is_placed(inline) => place_some(&mut pieces, i, notes(inline), language),
            _ => i + 1,
        };
    }
    Some(pieces)
}

fn is_placed(inline: &Inline) -> bool {
    matches!(inline, Inline::Citation { mode: CiteMode::Normal, .. })
}

fn cites(piece: &Piece) -> bool {
    matches!(piece, Piece::Thing { inline, .. } if is_placed(inline))
}

fn is_blank(piece: &Piece) -> bool {
    matches!(piece, Piece::Words { text, .. } if text.trim().is_empty())
}

fn is_stop(c: char) -> bool {
    STOPS.contains(&c)
}

fn is_quote(c: char) -> bool {
    CLOSING.contains(&c) || OPENING.contains(&c)
}

/// A blank at which no line ends, or a narrow one: the writer put it where it stands.
fn is_hard(c: char) -> bool {
    c.is_whitespace() && !matches!(c, ' ' | '\t' | '\n')
}

/// Some of the words of a piece, from one of its letters up to another.
fn some<'a>(piece: &Piece<'a>, range: std::ops::Range<usize>) -> Piece<'a> {
    match *piece {
        Piece::Words { text, marks, from } => Piece::Words {
            text: &text[range.clone()],
            marks,
            from: from.map(|from| from + units(&text[..range.start])),
        },
        thing => thing,
    }
}

/// The signs in some of a piece, each by itself, with the blanks before it: but those before a full stop or a
/// comma, where none stands in any language, unless they are hard.
fn signs<'a>(piece: &Piece<'a>, range: std::ops::Range<usize>) -> Vec<Piece<'a>> {
    let Piece::Words { text, .. } = piece else { return Vec::new() };
    let mut out = Vec::new();
    let mut from = range.start;
    for (at, c) in text[range.clone()].char_indices().map(|(at, c)| (range.start + at, c)) {
        if c.is_whitespace() {
            continue;
        }
        let goes = matches!(c, '.' | ',') && !text[from..at].contains(is_hard);
        let end = at + c.len_utf8();
        out.push(some(piece, if goes { at } else { from }..end));
        from = end;
    }
    out
}

/// Whether the quotation mark at a place in the text before a citation closes a quotation. `ahead` is what stands
/// before the text, and nothing at the start of the line; `beside` whether the citation comes right after the text.
fn closes_before(text: &str, at: usize, ahead: Option<char>, beside: bool) -> bool {
    let (before, mark) = (&text[..at], text[at..].chars().next().unwrap_or_default());
    // One that begins a quotation has a blank before it, or an open bracket, or nothing.
    let last = before.chars().rev().find(|c| !is_quote(*c)).or(ahead);
    let begins = last.is_none_or(|c| c.is_whitespace() || OPEN_BRACKETS.contains(&c));
    if OPENING.contains(&mark) {
        return !begins;
    }
    // One that closes can have a blank before it as well, in French.
    let is_within = matches!(mark, '»' | '›') && before.contains(['«', '‹']);
    !begins || is_within || !(beside && text[at..].chars().all(is_quote))
}

/// Where what stands at the end of a text before a citation begins: stops,
/// what closes a quotation or a bracket, and blanks.
fn tail(text: &str, ahead: Option<char>, beside: bool) -> usize {
    let mut cut = text.len();
    for (at, c) in text.char_indices().rev() {
        let is_sign = c.is_whitespace() || is_stop(c) || BRACKETS.contains(&c);
        if !is_sign && !(is_quote(c) && closes_before(text, at, ahead, beside)) {
            break;
        }
        cut = at;
    }
    cut
}

/// Whether the quotation mark at a place in the text after a citation closes a quotation. `blank` is whether a blank
/// stands before it, and `beyond` what comes after the text, nothing at the end of the line.
fn closes_after(text: &str, at: usize, blank: bool, beyond: Option<char>) -> bool {
    let next = text[at..].chars().find(|c| !is_quote(*c)).or(beyond);
    let ends = next.is_none_or(|c| c.is_whitespace() || is_stop(c) || BRACKETS.contains(&c));
    if text[at..].starts_with(OPENING) {
        // In German; the hard space is that of French, after what opens.
        return !blank && ends && !next.is_some_and(is_hard);
    }
    // No quotation closes right before a letter where words have blanks between them: there it opens one, or is an apostrophe.
    let word = next.is_some_and(|c| c.is_lowercase() || c.is_uppercase() || c.is_numeric());
    !word && (ends || !blank)
}

/// How far the signs at the beginning of the text after a citation go: stops
/// and closing quotation marks, as far as the first closing bracket, which a
/// citation written within brackets stays within. The blanks after the signs
/// stay with the text, which goes on after the citation.
fn head(text: &str, beyond: Option<char>) -> usize {
    let mut last_sign = 0;
    for (at, c) in text.char_indices() {
        if is_stop(c) || is_quote(c) && closes_after(text, at, last_sign < at, beyond) {
            last_sign = at + c.len_utf8();
        } else if !c.is_whitespace() {
            break;
        }
    }
    last_sign
}

/// The last letter of a piece, or the first; a thing that is no text is one.
fn end_of(piece: &Piece, first: bool) -> Option<char> {
    match piece {
        Piece::Words { text, .. } if first => text.chars().next(),
        Piece::Words { text, .. } => text.chars().next_back(),
        Piece::Thing { .. } => Some(THING),
    }
}

/// Whether the text of these pieces goes on in a small letter: then no sentence ended before it.
fn goes_on(pieces: &[Piece]) -> bool {
    for piece in pieces {
        let Piece::Words { text, .. } = piece else { return false };
        if let Some(c) = text.chars().find(|c| c.is_alphanumeric() || OPEN_BRACKETS.contains(c)) {
            return c.is_lowercase();
        }
    }
    false
}

/// Whether a full stop right after these pieces, and after `lead` where there is such, is that of a shortened word.
fn shortens(pieces: &[Piece], lead: Option<Piece>, language: Option<&str>) -> bool {
    let mut words = String::from(".");
    let mut of = None;
    for piece in lead.iter().chain(pieces.iter().rev()) {
        let Piece::Words { text, marks, .. } = piece else { break };
        words.insert_str(0, text);
        of = of.or(language_of(marks));
        // The word, and the one before it.
        if words.split_whitespace().count() > 2 {
            break;
        }
    }
    is_shortened(&words, of.or(language))
}

/// Places the citation at `i`, and those that stand after it with nothing
/// but blanks between, beside the punctuation they touch. Returns where to
/// go on from.
fn place_some(pieces: &mut Vec<Piece>, i: usize, notes: bool, language: Option<&str>) -> usize {
    let mut last = i;
    loop {
        let next = last + 1 + pieces.get(last + 1).is_some_and(is_blank) as usize;
        if !pieces.get(next).is_some_and(cites) {
            break;
        }
        last = next;
    }
    let cited: Vec<Piece> = pieces[i..=last].iter().copied().filter(cites).collect();

    // The text before may be in several pieces, where an earlier citation stood beside it.
    let mut from = i;
    let mut before: Vec<Piece> = Vec::new();
    let mut lead: Option<Piece> = None;
    while let Some(piece @ Piece::Words { text, marks, .. }) = from.checked_sub(1).map(|j| pieces[j]) {
        if matches!(pieces.get(from), Some(Piece::Words { marks: m, .. }) if from < i && *m != marks) {
            break;
        }
        from -= 1;
        let ahead = from.checked_sub(1).and_then(|j| end_of(&pieces[j], false));
        let cut = tail(text, ahead, from + 1 == i);
        before.splice(0..0, signs(&piece, cut..text.len()));
        if cut > 0 {
            lead = Some(some(&piece, 0..cut));
            break;
        }
    }
    // With nothing but a blank before it up to a thing that is no text, a note, it has that blank.
    let alone = from > 0 && from < i && lead.is_none() && before.is_empty();
    let after = pieces.get(last + 1).copied().filter(|piece| matches!(piece, Piece::Words { .. }));
    if from == i && after.is_none() {
        return last + 1;
    }
    let (signs_after, rest) = match &after {
        Some(piece @ Piece::Words { text, .. }) => {
            let cut = head(text, pieces.get(last + 2).and_then(|piece| end_of(piece, true)));
            (signs(piece, 0..cut), (cut < text.len()).then(|| some(piece, cut..text.len())))
        }
        _ => (Vec::new(), None),
    };
    let to = last + 1 + after.is_some() as usize;

    let sign = |piece: &Piece| if let Piece::Words { text, .. } = piece { text.chars().last() } else { None };
    let stops = |signs: &[Piece]| signs.iter().any(|piece| sign(piece).is_some_and(is_stop));
    // The full stop of a shortened word: another stop comes after it, or the word is known.
    let of_word = before.first().is_some_and(|piece| sign(piece) == Some('.'))
        && match before.get(1).and_then(sign) {
            Some(next) if is_stop(next) => next != '.',
            _ => shortens(&pieces[..from], lead, language),
        };
    // With a stop at both its sides it says something by itself, *So the scholia; (West 1988).*, and passes neither.
    let between = stops(&signs_after)
        && (stops(&before[usize::from(of_word)..])
            || of_word && signs_after.iter().find_map(sign).is_some_and(|c| c == '.'));
    let on = goes_on(&pieces[last + 1..]);
    // A hard space right before it is the writer's.
    let gap = pieces[from..i].last().and_then(|piece| match piece {
        Piece::Words { text, .. } => {
            let cut = text.trim_end().len();
            text[cut..].contains(is_hard).then(|| some(piece, cut..text.len()))
        }
        Piece::Thing { .. } => None,
    });
    let mut out: Vec<Piece> = Vec::with_capacity(8);
    out.extend(lead);
    if notes && between {
        out.extend(before);
        out.extend(&cited);
        out.extend(signs_after);
    } else if notes {
        // The mark hugs what is before it, punctuation included, and passes
        // the stops and the closing quotation marks after it; the text goes on.
        out.extend(before);
        out.extend(signs_after);
        out.extend(&cited);
    } else {
        // The stops before it go after it, but for those that end no
        // sentence; what closes a quotation or a bracket stays before it;
        // one blank stands before it; the signs after it stand as they do.
        let (mut kept, mut stops) = (Vec::new(), Vec::new());
        for (n, piece) in before.into_iter().enumerate() {
            let stays = between
                || n == 0 && of_word
                || match sign(&piece) {
                    Some('.' | '!' | '?') => on,
                    c => !c.is_some_and(is_stop),
                };
            if stays { kept.push(piece) } else { stops.push(piece) }
        }
        // What opens a quotation ends the words before only where it does open one (`tail`).
        let opens =
            kept.is_empty() && lead.as_ref().and_then(sign).is_some_and(|c| is_quote(c) || OPEN_BRACKETS.contains(&c));
        out.extend(kept);
        let blank = |marks| Piece::Words { text: " ", marks, from: None };
        if let Some(gap) = gap {
            out.push(gap);
        } else if let Some(Piece::Words { marks, .. }) = out.last() {
            if !opens {
                out.push(blank(marks));
            }
        } else if alone {
            out.push(blank(&NONE));
        }
        for (n, of) in cited.iter().enumerate() {
            if n > 0 {
                out.push(blank(&NONE));
            }
            out.push(*of);
        }
        out.extend(stops);
        out.extend(signs_after);
    }
    out.extend(rest);
    let end = out.iter().rposition(cites).unwrap_or(0);
    pieces.splice(from..to, out);
    // On from the text after the citation, which may hold the next one.
    from + end + 1
}

/// No marks.
static NONE: Marks = BTreeMap::new();

#[cfg(test)]
mod tests {
    use super::super::fixtures::{cite, marked, text};
    use super::*;

    fn said(line: &[Inline]) -> String {
        line.iter()
            .map(|i| match i {
                Inline::Text { text, marks } if marks.is_empty() => text.clone(),
                Inline::Text { text, .. } => format!("*{text}*"),
                Inline::Citation { .. } => "[c]".into(),
                Inline::Footnote { content, .. } => format!("^({})", said(content)),
                _ => "?".into(),
            })
            .collect()
    }

    fn placed(line: Vec<Inline>, notes: bool) -> String {
        let mut line = line;
        place_line(&mut line, notes, Some("en"));
        said(&line)
    }

    #[test]
    fn a_note_stands_after_the_punctuation() {
        let c = || cite("nagy1979", Some("73"));
        assert_eq!(placed(vec![text("as is said "), c(), text(". Then")], true), "as is said.[c] Then");
        assert_eq!(placed(vec![text("as is said. "), c(), text(" Then")], true), "as is said.[c] Then");
        assert_eq!(placed(vec![text("as is said"), c(), text(".")], true), "as is said.[c]");
        assert_eq!(placed(vec![text("“words"), c(), text(".” Then")], true), "“words.”[c] Then");
        assert_eq!(placed(vec![text("“words.” "), c(), text(" Then")], true), "“words.”[c] Then");
        // Mid-sentence: the mark hugs the word.
        assert_eq!(placed(vec![text("as Nagy "), c(), text(" argues")], true), "as Nagy[c] argues");
        assert_eq!(placed(vec![c(), text(" Then")], true), "[c] Then");
    }

    #[test]
    fn a_citation_in_the_line_stands_before_the_punctuation() {
        let c = || cite("nagy1979", Some("73"));
        assert_eq!(placed(vec![text("as is said. "), c(), text(" Then")], false), "as is said [c]. Then");
        assert_eq!(placed(vec![text("as is said."), c(), text(" Then")], false), "as is said [c]. Then");
        assert_eq!(placed(vec![text("as is said "), c(), text(". Then")], false), "as is said [c]. Then");
        assert_eq!(placed(vec![text("as is said"), c(), text(".")], false), "as is said [c].");
        // The closing quotation mark stays before the citation, the full stop goes after it.
        assert_eq!(placed(vec![text("“words.” "), c(), text(" Then")], false), "“words” [c]. Then");
        assert_eq!(placed(vec![text("“words” "), c(), text(". Then")], false), "“words” [c]. Then");
        // Within a quotation or brackets, as written.
        assert_eq!(placed(vec![text("“words"), c(), text("”. Then")], false), "“words [c]”. Then");
        assert_eq!(placed(vec![text("(see also "), c(), text(")")], false), "(see also [c])");
        assert_eq!(placed(vec![text("(see also "), c(), text(").")], true), "(see also[c]).");
        // Mid-sentence: one blank before, the rest as it was.
        assert_eq!(placed(vec![text("as Nagy  "), c(), text(" argues")], false), "as Nagy [c] argues");
        assert_eq!(placed(vec![text("("), c(), text(")")], false), "([c])");
        assert_eq!(placed(vec![c(), text(". Then")], false), "[c]. Then");
    }

    #[test]
    fn citations_beside_each_other_are_placed_together() {
        let c = || cite("nagy1979", None);
        let two = || vec![text("said "), c(), text(" "), c(), text(". Then")];
        assert_eq!(placed(two(), false), "said [c] [c]. Then");
        assert_eq!(placed(two(), true), "said.[c][c] Then");
        assert_eq!(placed(vec![text("said. "), c(), c(), text(" Then")], false), "said [c] [c]. Then");
    }

    /// Where every piece was written: what was moved, and a blank that nobody wrote.
    #[test]
    fn every_piece_is_known_by_its_place_in_the_line() {
        let line = [text("As 𝛼. "), cite("a", None), text(" So")];
        let told: Vec<(String, Option<u32>)> = super::placed(&line, |_| false, None)
            .unwrap()
            .iter()
            .map(|piece| match piece {
                Piece::Words { text, from, .. } => (text.to_string(), *from),
                Piece::Thing { from, .. } => ("[c]".into(), Some(*from)),
            })
            .collect();
        let expected = [("As 𝛼", Some(0)), (" ", None), ("[c]", Some(7)), (".", Some(5)), (" So", Some(8))];
        assert_eq!(told, expected.map(|(text, from)| (text.to_owned(), from)));
        assert!(super::placed(&line[2..], |_| true, None).is_none());
    }

    #[test]
    fn what_is_left_alone() {
        let c = || cite("nagy1979", None);
        // The author named in the sentence is part of it.
        let named = Inline::Citation {
            items: vec![super::super::CiteItem { id: "nagy1979".into(), ..Default::default() }],
            mode: CiteMode::Intext,
            marks: Default::default(),
        };
        assert_eq!(placed(vec![text("As "), named, text(" says.")], true), "As [c] says.");
        // After a note.
        let note = || Inline::Footnote { content: vec![text("So")], place: None };
        assert_eq!(placed(vec![text("said"), note(), text(" "), c(), text(".")], false), "said^(So) [c].");
        // A stop on both sides.
        assert_eq!(placed(vec![text("So the scholia; "), c(), text(".")], false), "So the scholia; [c].");
        assert_eq!(placed(vec![text("So the scholia; "), c(), text(".")], true), "So the scholia;[c].");
        // Words on both sides.
        assert_eq!(placed(vec![text("as "), c(), text(" has it, so")], false), "as [c] has it, so");
        // Two citations in a row, the second before the full stop.
        assert_eq!(placed(vec![text("said "), c(), text(" and "), c(), text(".")], false), "said [c] and [c].");
        assert_eq!(placed(vec![text("said "), c(), text(" and "), c(), text(".")], true), "said[c] and.[c]");
    }

    /// The full stop of a shortened word is part of the word, and what goes on is no end of a sentence.
    #[test]
    fn the_full_stop_of_a_shortened_word_stays_with_it() {
        let c = || cite("nagy1979", None);
        let in_line = |before: &str, after: &str| placed(vec![text(before), c(), text(after)], false);
        assert_eq!(in_line("Smith et al. ", " showed that"), "Smith et al. [c] showed that");
        assert_eq!(in_line("See e.g. ", " and others"), "See e.g. [c] and others");
        assert_eq!(in_line("So the Alexandrians, cf. ", ". Then"), "So the Alexandrians, cf. [c]. Then");
        assert_eq!(in_line("(cf. ", ")"), "(cf. [c])");
        assert_eq!(in_line("So Smith et al. ", ""), "So Smith et al. [c]");
        assert_eq!(in_line("So Smith et al., ", " and others"), "So Smith et al. [c], and others");
        // A word that no list has: the sentence goes on in small letters.
        assert_eq!(in_line("In the frgm. ", " it is said"), "In the frgm. [c] it is said");
        assert_eq!(in_line("“Why so?” ", " he asks"), "“Why so?” [c] he asks");
        // The word stands in letters of its own.
        let line = vec![text("Smith "), marked("et al.", &["em"]), text(" "), c(), text(" Homer")];
        assert_eq!(placed(line, false), "Smith *et al.* [c] Homer");
        // And the ends of sentences are what they were.
        assert_eq!(in_line("as is said. ", " Then"), "as is said [c]. Then");
        assert_eq!(in_line("as is said. ", " “Then”"), "as is said [c]. “Then”");
        assert_eq!(in_line("he, too. ", ""), "he, too [c].");
        assert_eq!(in_line("in the scholia, ", " and others"), "in the scholia [c], and others");
        let line = vec![text("Smith et al. "), c(), text(" showed")];
        assert_eq!(placed(line, true), "Smith et al.[c] showed");
    }

    /// In French a hard space stands before the signs that close and part.
    #[test]
    fn the_spaces_within_the_signs_are_the_writers() {
        let c = || cite("nagy1979", None);
        let both =
            |before: &str, after: &str| [false, true].map(|notes| placed(vec![text(before), c(), text(after)], notes));
        assert_eq!(both("«\u{a0}mot\u{a0}» ", " et"), ["«\u{a0}mot\u{a0}» [c] et", "«\u{a0}mot\u{a0}»[c] et"]);
        assert_eq!(both("« mot » ", " et"), ["« mot » [c] et", "« mot »[c] et"]);
        assert_eq!(both("dit ", "\u{a0}; ensuite"), ["dit [c]\u{a0}; ensuite", "dit\u{a0};[c] ensuite"]);
        assert_eq!(both("dit ", " ; ensuite"), ["dit [c] ; ensuite", "dit ;[c] ensuite"]);
        assert_eq!(both("dit-il\u{202f}! ", " Puis"), ["dit-il [c]\u{202f}! Puis", "dit-il\u{202f}![c] Puis"]);
        assert_eq!(both("«\u{a0}mot.\u{a0}» ", " Puis"), ["«\u{a0}mot\u{a0}» [c]. Puis", "«\u{a0}mot.\u{a0}»[c] Puis"]);
        // A hard space between the word and the citation keeps them together.
        assert_eq!(both("dit\u{a0}", " et"), ["dit\u{a0}[c] et", "dit[c] et"]);
        // Before a full stop or a comma no space is right, and one that is left there goes.
        assert_eq!(both("said ", " . Then"), ["said [c]. Then", "said.[c] Then"]);
    }

    /// The same sign opens in one language and closes in another: where it stands tells.
    #[test]
    fn a_quotation_that_begins_beside_a_citation_is_not_one_that_ends() {
        let c = || cite("nagy1979", None);
        let both =
            |before: &str, after: &str| [false, true].map(|notes| placed(vec![text(before), c(), text(after)], notes));
        assert_eq!(both("he says ", " \"words\" so"), ["he says [c] \"words\" so", "he says[c] \"words\" so"]);
        for after in [" »Wort« so", " ”ord” så", " 'words' so", " \"'Words' so\"", " “words” so"] {
            assert_eq!(both("he says ", after), [format!("he says [c]{after}"), format!("he says[c]{after}")]);
        }
        let line = |notes| {
            let words = [marked("Iliad", &["em"]), text("\" so")];
            placed([vec![text("he says "), c(), text(" \"")], words.to_vec()].concat(), notes)
        };
        assert_eq!([line(false), line(true)], ["he says [c] \"*Iliad*\" so", "he says[c] \"*Iliad*\" so"]);
        // One that ends is passed as before.
        assert_eq!(both("\"words", "\" so"), ["\"words [c]\" so", "\"words\"[c] so"]);
        assert_eq!(both("\"words", ".\" So"), ["\"words [c].\" So", "\"words.\"[c] So"]);
        assert_eq!(both("\"words\" ", " so"), ["\"words\" [c] so", "\"words\"[c] so"]);
        assert_eq!(both("“词", "”后"), ["“词 [c]”后", "“词”[c]后"]);
        // An apostrophe is no quotation.
        assert_eq!(both("As ", "’s book"), ["As [c]’s book", "As[c]’s book"]);
        // What closes in German opens in English.
        assert_eq!(both("„Wort“ ", " so"), ["„Wort“ [c] so", "„Wort“[c] so"]);
        assert_eq!(both("»Wort« ", " so"), ["»Wort« [c] so", "»Wort«[c] so"]);
        assert_eq!(both("„Wort.“ ", " So"), ["„Wort“ [c]. So", "„Wort.“[c] So"]);
        assert_eq!(both("„Wort", ".“ So"), ["„Wort [c].“ So", "„Wort.“[c] So"]);
        // And one that begins right before the citation has it within.
        assert_eq!(both("he says “", " is right”"), ["he says “[c] is right”", "he says “[c] is right”"]);
        assert_eq!(both("he says \"", " is right\""), ["he says \"[c] is right\"", "he says \"[c] is right\""]);
    }

    #[test]
    fn within_a_note_the_citation_is_in_the_line_of_the_note() {
        let c = || cite("nagy1979", Some("73"));
        let note = Inline::Footnote { content: vec![text("See "), c(), text(".")], place: None };
        // The note itself is the writer's, and stands where it was written.
        assert_eq!(placed(vec![text("Not all agree"), note, text(". Then")], true), "Not all agree^(See [c].). Then");
    }

    #[test]
    fn the_marks_of_the_text_are_kept() {
        let c = || cite("nagy1979", Some("73"));
        // The full stop was in italics with its word: it stays so, after the citation.
        assert_eq!(placed(vec![marked("Iliad.", &["em"]), c(), text(" Then")], false), "*Iliad *[c]*.* Then");
        assert_eq!(placed(vec![marked("Iliad", &["em"]), c(), text(". Then")], false), "*Iliad *[c]. Then");
        assert_eq!(placed(vec![marked("Iliad", &["em"]), c(), text(". Then")], true), "*Iliad*.[c] Then");
    }

    #[test]
    fn through_the_whole_document() {
        use super::super::fixtures::{kind, para};
        let mut doc = Document {
            sections: vec![super::super::Section {
                level: 1,
                heading: None,
                blocks: vec![
                    para(vec![text("Said. "), cite("a", None)]),
                    kind("quote", vec![text("Quoted "), cite("b", None), text(".")]),
                ],
                element: None,
                as_: None,
                printed: None,
                depth: 0,
                ..Default::default()
            }],
            ..Default::default()
        };
        place_citations(&mut doc, true);
        let Block::Paragraph { content, .. } = &doc.sections[0].blocks[0] else { panic!() };
        assert_eq!(said(content), "Said.[c]");
        let Block::Paragraph { content, .. } = &doc.sections[0].blocks[1] else { panic!() };
        assert_eq!(said(content), "Quoted.[c]");
    }

    /// The parts (a preface, an abstract, a dedication) are placed as the
    /// body is: a citation in a preface comes out as one in a chapter does.
    #[test]
    fn through_the_parts_as_through_the_body() {
        use super::super::fixtures::para;
        let section = |line| super::super::Section { level: 1, blocks: vec![para(line)], ..Default::default() };
        let mut doc = Document {
            parts: vec![super::super::Part {
                as_: "preface".into(),
                title: vec![text("Preface "), cite("t", None), text(".")],
                sections: vec![section(vec![text("As is said. "), cite("a", None)])],
                ..Default::default()
            }],
            sections: vec![section(vec![text("Said. "), cite("b", None)])],
            ..Default::default()
        };
        place_citations(&mut doc, false);
        let Block::Paragraph { content, .. } = &doc.sections[0].blocks[0] else { panic!() };
        assert_eq!(said(content), "Said [c].");
        let Block::Paragraph { content, .. } = &doc.parts[0].sections[0].blocks[0] else { panic!() };
        assert_eq!(said(content), "As is said [c].");
        assert_eq!(said(&doc.parts[0].title), "Preface [c].");
    }
}
