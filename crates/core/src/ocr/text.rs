//! From lines to paragraphs: the text of a page as it is kept.
//!
//! Tesseract tells the words of a page with where each stands, line by line
//! and paragraph by paragraph (its TSV). The text that a PDF has is told
//! line by line with where each line stands, and its paragraphs are found
//! here by the room between the lines and where they begin and end.
//!
//! A word that was broken at the end of a line is joined again. Whether
//! "for-" and "skning" make "forskning", or "Oslo-" and "avtalen" make
//! "Oslo-avtalen", a dictionary of the language tells best, where there is
//! one. Where there is none, a rule: the hyphen goes when the next line
//! begins with a small letter and the part before it does not look like a
//! name.
//!
//! Lines and words are otherwise set apart by a space, but not in a script
//! that has none between its words, as Chinese, Japanese and Thai (`apart`).
//! Whatever is joined asks here (`join_to`, `join_lines`): paragraphs,
//! headings, and what is selected in the pages of a file.

use icu_properties::props::Script;

use super::rules::{self, ends_sentence, median};
use crate::spelling::words::script_of;

/// Whether a word is a word of the language, as a dictionary knows.
pub type IsWord<'a> = dyn Fn(&str) -> bool + Sync + 'a;

/// A line of a page, and where it stands: from the top left of the page,
/// in points or in dots, as long as it is the same for all its lines.
#[derive(Debug, Clone, Default, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Line {
    pub text: String,
    pub left: f32,
    pub right: f32,
    pub top: f32,
    pub bottom: f32,
    /// Its look, as far as it can be told.
    pub style: Style,
    /// The runs of its text in one look, where the font says more than the
    /// line's style: italic, bold, small capitals. Empty for one look throughout.
    pub runs: Vec<Run>,
    /// The spaces between its words, where they were measured: from the
    /// text a PDF has and from Tesseract's words. `None` where not known.
    pub gaps: Option<Vec<Gap>>,
}

/// A space between two words of a line: the byte of the text where the
/// word after it begins, and where on the page the space runs from and to.
#[derive(Debug, Clone, Copy, Default, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Gap {
    pub at: usize,
    pub from: f32,
    pub to: f32,
}

impl Line {
    pub fn height(&self) -> f32 {
        (self.bottom - self.top).max(0.0)
    }
}

/// The look of a line, as far as it can be told: from the font for the text
/// a PDF has, from the size alone for what Tesseract reads.
#[derive(Debug, Clone, Default, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Style {
    /// The font's family, without the prefix of a subset and without what
    /// says italic or bold: `Bembo`; empty where not known.
    pub family: String,
    pub italic: bool,
    pub bold: bool,
    /// The height of the line, in the page's units: the size of the type, near enough.
    pub size: f32,
}

/// A run of a line's text in one look: from the byte offset in the line's
/// text, with the marks it has, to the next run or the end.
#[derive(Debug, Clone, Default, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Run {
    pub from: usize,
    pub italic: bool,
    pub bold: bool,
    pub smallcaps: bool,
}

/// The words in a font's name that say italic, and bold.
const ITALIC: [&str; 5] = ["italic", "oblique", "it", "slanted", "kursiv"];
const BOLD: [&str; 6] = ["bold", "semibold", "demibold", "black", "heavy", "extrabold"];

impl Style {
    /// The style a font's name tells, at a size: `ABCDEF+Bembo-Italic` is
    /// Bembo in italic; `TimesNewRoman,Bold` Times New Roman in bold.
    pub fn from_font(name: &str, size: f32) -> Style {
        let name = match name.find('+') {
            Some(6) => &name[7..],
            _ => name,
        };
        let (family, rest) = match name.find(['-', ',']) {
            Some(at) => (&name[..at], &name[at + 1..]),
            None => (name, ""),
        };
        // The words of the rest, split where a capital begins one: SemiboldItalic.
        let mut words: Vec<String> = Vec::new();
        for c in rest.chars() {
            if c.is_uppercase() || words.is_empty() || !c.is_alphanumeric() {
                words.push(String::new());
            }
            if c.is_alphanumeric() {
                words.last_mut().expect("a word was begun").push(c.to_ascii_lowercase());
            }
        }
        let says = |list: &[&str]| words.iter().any(|w| list.contains(&w.as_str()));
        Style { family: family.to_owned(), italic: says(&ITALIC), bold: says(&BOLD), size }
    }
}

// ---------------------------------------------------------------------------
// What Tesseract read
// ---------------------------------------------------------------------------

/// The size of the page Tesseract read, from its TSV: the width and height
/// of the page's row, in the dots the page was drawn at.
pub fn tsv_page_size(tsv: &str) -> Option<(f32, f32)> {
    tsv.lines().skip(1).find_map(|row| {
        let columns: Vec<&str> = row.split('\t').collect();
        (columns.len() >= 10 && columns[0] == "1")
            .then(|| Some((columns[8].trim().parse().ok()?, columns[9].trim().parse().ok()?)))
            .flatten()
    })
}

/// The paragraphs of what Tesseract read, from its TSV, each as its lines.
/// A row of the TSV is a page, a block, a paragraph, a line or a word, by
/// its level; the words (level 5) say which of the others they are in.
/// A line that is only marks (`only_marks`) is left out, by what it says
/// and by how sure Tesseract was of its words, and so is a paragraph left
/// with no line.
pub fn tsv_paragraphs(tsv: &str) -> Vec<Vec<Line>> {
    tsv_page(tsv).0
}

/// A word Tesseract read on a page, where it stands, and how sure it was of
/// it: for a page tried, whose unsure words are shown. Its place is in the
/// dots of the picture as it is shown.
#[derive(Debug, Clone, Default, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct Word {
    pub text: String,
    /// From 0 to 100; nothing where Tesseract gave none.
    pub confidence: Option<f32>,
    pub left: f32,
    pub top: f32,
    pub width: f32,
    pub height: f32,
    /// Whether a line of its paragraph begins with it.
    pub line: bool,
    /// Whether a space stands between it and the word before it in its line:
    /// not where the line begins, nor in a script that has none.
    pub space: bool,
}

/// A block of text as Tesseract found it on a page, in the dots of the
/// picture it read: where it took one column, one note, one heading to be.
#[derive(Debug, Clone, Copy, Default, PartialEq, serde::Serialize, serde::Deserialize)]
pub struct TextBlock {
    pub left: f32,
    pub top: f32,
    pub width: f32,
    pub height: f32,
}

/// The blocks of a page in what Tesseract read of it (its TSV, level 2), in
/// the order it reads them, those in which it read no word left out.
pub fn tsv_blocks(tsv: &str) -> Vec<TextBlock> {
    let mut blocks: Vec<([u32; 2], TextBlock, bool)> = Vec::new();
    for row in tsv.lines().skip(1) {
        let columns: Vec<&str> = row.split('\t').collect();
        if columns.len() < 12 {
            continue;
        }
        let number = |i: usize| columns[i].trim().parse::<u32>().unwrap_or(0);
        let measure = |i: usize| columns[i].trim().parse::<f32>().unwrap_or(0.0);
        let at = [number(1), number(2)];
        match columns[0] {
            "2" => blocks.push((
                at,
                TextBlock { left: measure(6), top: measure(7), width: measure(8), height: measure(9) },
                false,
            )),
            "5" if !columns[11..].join(" ").trim().is_empty() => {
                if let Some(block) = blocks.iter_mut().rev().find(|(b, _, _)| *b == at) {
                    block.2 = true;
                }
            }
            _ => {}
        }
    }
    blocks.into_iter().filter(|(_, _, words)| *words).map(|(_, block, _)| block).collect()
}

/// How sure Tesseract was of what it read of a page, from 0 to 100: the
/// mean of its words' confidences, the lines that are only marks left out,
/// as `tsv_paragraphs` leaves them out. Nothing where no word has one, as
/// on a blank page.
pub fn page_confidence(tsv: &str) -> Option<f32> {
    tsv_page(tsv).1
}

/// A word of what Tesseract read, as its TSV tells it: its text, the long s
/// made s; how sure Tesseract was of it, from 0 to 100, where it said; and
/// where it stands, in the dots of the picture it read.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct ParsedWord {
    pub text: String,
    pub confidence: Option<f32>,
    pub left: f32,
    pub top: f32,
    pub width: f32,
    pub height: f32,
}

/// A line of what Tesseract read: its words, in the order read.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct ParsedLine {
    pub words: Vec<ParsedWord>,
}

impl ParsedLine {
    /// The sum of its words' confidences, and how many of them have one.
    fn sureness(&self) -> (f32, u32) {
        self.words.iter().filter_map(|w| w.confidence).fold((0.0, 0), |(sum, count), c| (sum + c, count + 1))
    }

    /// How sure Tesseract was of the line: the mean of its words' confidences.
    pub fn confidence(&self) -> Option<f32> {
        let (sum, count) = self.sureness();
        (count > 0).then_some(sum / count as f32)
    }

    /// Its words, a space between each two in a script that has one there.
    pub fn text(&self) -> String {
        self.line().text
    }

    /// The line as the lines of a page are kept: its text, where it stands,
    /// and the spaces between its words. Tesseract tells no fonts: the size
    /// of a line is its height.
    fn line(&self) -> Line {
        let mut line = Line { gaps: Some(Vec::new()), ..Default::default() };
        for (i, word) in self.words.iter().enumerate() {
            let (left, right, top, bottom) = (word.left, word.left + word.width, word.top, word.top + word.height);
            if i == 0 {
                (line.left, line.right, line.top, line.bottom) = (left, right, top, bottom);
            } else {
                line.text.push_str(apart(&line.text, &word.text));
                if left > line.right
                    && let Some(gaps) = line.gaps.as_mut()
                {
                    gaps.push(Gap { at: line.text.len(), from: line.right, to: left });
                }
            }
            line.text.push_str(&word.text);
            line.left = line.left.min(left);
            line.right = line.right.max(right);
            line.top = line.top.min(top);
            line.bottom = line.bottom.max(bottom);
        }
        line.style.size = line.height();
        line
    }
}

/// What Tesseract read of a page, from its TSV, as paragraphs of lines of
/// words, in the order read. A row of the TSV is a page, a block, a
/// paragraph, a line or a word, by its level; the words (level 5) say which
/// of the others they are in. A word with no text is left out.
pub fn parsed(tsv: &str) -> Vec<Vec<ParsedLine>> {
    let mut paragraphs: Vec<Vec<ParsedLine>> = Vec::new();
    // The page, block, paragraph and line of the word before.
    let mut last: Option<[u32; 4]> = None;
    for row in tsv.lines().skip(1) {
        let columns: Vec<&str> = row.split('\t').collect();
        if columns.len() < 12 || columns[0] != "5" {
            continue;
        }
        // The long s (ſ) of old books, which the Fraktur model reads, is a
        // form of s and not a letter of its own: what is read is searched,
        // checked and quoted as s.
        let text = columns[11..].join(" ").replace('ſ', "s");
        let text = text.trim();
        if text.is_empty() {
            continue;
        }
        let number = |i: usize| columns[i].trim().parse::<u32>().unwrap_or(0);
        let measure = |i: usize| columns[i].trim().parse::<f32>().unwrap_or(0.0);
        let at = [number(1), number(2), number(3), number(4)];
        if last.is_none_or(|l| l[..3] != at[..3]) {
            paragraphs.push(Vec::new());
        }
        let lines = paragraphs.last_mut().expect("a paragraph was begun");
        if last != Some(at) || lines.is_empty() {
            lines.push(ParsedLine::default());
        }
        lines.last_mut().expect("a line was begun").words.push(ParsedWord {
            text: text.to_owned(),
            // From 0 to 100; -1 where there is none.
            confidence: columns[10].trim().parse::<f32>().ok().filter(|c| *c >= 0.0),
            left: measure(6),
            top: measure(7),
            width: measure(8),
            height: measure(9),
        });
        last = Some(at);
    }
    paragraphs
}

/// The paragraphs of what Tesseract read, the lines that are only marks
/// (`only_marks`) left out, by what they say and by how sure Tesseract was
/// of their words, and so a paragraph left with no line.
fn kept(paragraphs: Vec<Vec<ParsedLine>>) -> Vec<Vec<ParsedLine>> {
    paragraphs
        .into_iter()
        .map(|lines| lines.into_iter().filter(|line| !only_marks(&line.text(), line.confidence())).collect::<Vec<_>>())
        .filter(|lines| !lines.is_empty())
        .collect()
}

/// What Tesseract read of a page, as `tsv_paragraphs` gives it, and how sure
/// it was of it, as `page_confidence` does.
pub fn tsv_page(tsv: &str) -> (Vec<Vec<Line>>, Option<f32>) {
    let paragraphs = kept(parsed(tsv));
    let (all, words) =
        paragraphs.iter().flatten().map(ParsedLine::sureness).fold((0.0f32, 0u32), |(a, n), (s, c)| (a + s, n + c));
    let lines = paragraphs.iter().map(|lines| lines.iter().map(ParsedLine::line).collect()).collect();
    (lines, (words > 0).then_some(all / words as f32))
}

/// The words of what Tesseract read of a page, from its TSV, paragraph by
/// paragraph: the paragraphs and lines `tsv_page` gives, those that are
/// only marks left out, each paragraph its words in the order read, the
/// first of each line marked so, each where it stands in the dots of the
/// picture read. Not joined at hyphens: what was read, as it was read.
pub fn tsv_words(tsv: &str) -> Vec<Vec<Word>> {
    kept(parsed(tsv))
        .into_iter()
        .map(|lines| {
            let mut words: Vec<Word> = Vec::new();
            for line in lines {
                let mut before = String::new();
                for (i, word) in line.words.into_iter().enumerate() {
                    let between = if i > 0 { apart(&before, &word.text) } else { "" };
                    before.push_str(between);
                    before.push_str(&word.text);
                    words.push(Word {
                        text: word.text,
                        confidence: word.confidence,
                        left: word.left,
                        top: word.top,
                        width: word.width,
                        height: word.height,
                        line: i == 0,
                        space: !between.is_empty(),
                    });
                }
            }
            words
        })
        .collect()
}

/// A combining mark of the block of combining diacritics.
fn is_combining(c: char) -> bool {
    matches!(c, '\u{0300}'..='\u{036f}')
}

/// A Greek spacing accent or breathing, or a combining mark.
fn is_mark(c: char) -> bool {
    is_combining(c)
        || matches!(
            c,
            '\u{0384}'..='\u{0385}'
                | '\u{1fbd}'..='\u{1fc1}'
                | '\u{1fcd}'..='\u{1fcf}'
                | '\u{1fdd}'..='\u{1fdf}'
                | '\u{1fed}'..='\u{1fef}'
                | '\u{1ffd}'..='\u{1ffe}'
        )
}

/// A letter or a digit, and not a combining mark (the iota subscript is a letter to Unicode).
fn is_letter_or_digit(c: char) -> bool {
    c.is_alphanumeric() && !is_combining(c)
}

/// Whether a line Tesseract read is only marks, not text: the rows of
/// breathings and accents over tightly set Greek, read as lines of their
/// own. Such a line has (a) no letter or digit; or (b) fewer than a third
/// of its characters, spaces aside, letters and digits that stand in a
/// word of two or more, and a mean confidence under 50; or (c) more than
/// half of its characters Greek spacing accents and breathings or
/// combining marks. A letter standing alone among spaces and signs is what
/// an accent read as a letter looks like; a word of two letters is not.
pub fn only_marks(text: &str, confidence: Option<f32>) -> bool {
    if !text.chars().any(is_letter_or_digit) {
        return true;
    }
    let signs = text.chars().filter(|c| !c.is_whitespace()).count();
    if text.chars().filter(|&c| is_mark(c)).count() * 2 > signs {
        return true;
    }
    // The letters and digits in runs of two or more; a combining mark does not break a run.
    let (mut in_words, mut run) = (0, 0);
    for c in text.chars().chain(std::iter::once(' ')) {
        if is_letter_or_digit(c) {
            run += 1;
        } else if !is_combining(c) {
            if run >= 2 {
                in_words += run;
            }
            run = 0;
        }
    }
    if in_words * 3 < signs && confidence.is_some_and(|c| c < 50.0) {
        return true;
    }
    // Three bits or more, none with four letters, where Tesseract was not
    // sure of them: what it makes of a row of accents over a line of Greek
    // (measured on Wilson's Aristophanes: such rows 46 to 58, lines of verse
    // 71 to 88). A line of one bit, a speaker or a number, is a line.
    // Of five bits or more, four in five short and a third bare: a garbled
    // bit among the marks does not make the row a line.
    let bits: Vec<usize> =
        text.split_whitespace().map(|b| b.chars().filter(|&c| is_letter_or_digit(c)).count()).collect();
    let short = bits.iter().filter(|&&n| n < 4).count();
    let bare = bits.iter().filter(|&&n| n == 0).count();
    let unsure = confidence.is_some_and(|c| c < 70.0);
    // A third of them with no letter or digit at all, only marks: the
    // apparatus, short words as it has, has none such.
    unsure
        && ((bits.len() >= 3 && short == bits.len())
            || (bits.len() >= 5 && short * 5 >= bits.len() * 4 && bare * 3 >= bits.len()))
}

// ---------------------------------------------------------------------------
// The text a PDF has
// ---------------------------------------------------------------------------

/// Lines of a page, in the order in which they are read, gathered into
/// paragraphs by where they stand. A paragraph ends where the room to the
/// next line is larger than the room between lines on the page, where the
/// next line goes up (a new column) or is in another size of letter, where
/// it begins further in than the line before (an indent), and where a line
/// that ends a sentence ends short of the lines beside it.
pub fn by_place(lines: Vec<Line>) -> Vec<Vec<Line>> {
    // The room from one line to the next, where they follow each other down the page.
    let steps: Vec<f32> = lines
        .windows(2)
        .filter_map(|w| {
            let step = w[1].top - w[0].top;
            let near = 3.0 * w[0].height().max(w[1].height());
            (step > 0.0 && step < near).then_some(step)
        })
        .collect();
    let step = median(steps);

    let mut paragraphs: Vec<Vec<Line>> = Vec::new();
    for (i, line) in lines.iter().enumerate() {
        let apart = match i.checked_sub(1).map(|p| &lines[p]) {
            None => true,
            Some(before) => {
                let height = before.height().max(line.height()).max(1.0);
                let down = line.top - before.top;
                let wide = step.is_some_and(|step| down > 1.3 * step);
                let up = down < -0.5 * height;
                let beside = line.left > before.right && down.abs() < height;
                let sized = (line.height() - before.height()).abs() > 0.25 * height;
                let indented = line.left - before.left > 0.8 * height;
                let right = lines.get(i.saturating_sub(2)).map_or(line.right, |l| l.right).max(line.right);
                let short = before.right < right - 2.0 * height && ends_sentence(&before.text);
                wide || up || beside || sized || indented || short
            }
        };
        if apart {
            paragraphs.push(Vec::new());
        }
        paragraphs.last_mut().expect("a paragraph was begun").push(line.clone());
    }
    paragraphs
}

// ---------------------------------------------------------------------------
// Lines joined
// ---------------------------------------------------------------------------

/// Whether a letter is of a script that sets no space between its words.
/// Korean, which is set with Chinese and Japanese in much else, has one. The
/// sign of a long vowel (`ー`) and the wide forms of letters and digits
/// (`１`) are the scripts' own too, though Unicode gives them to none.
fn unspaced(c: char) -> bool {
    matches!(c, '\u{30fc}' | '\u{ff01}'..='\u{ff9f}')
        || [
            Script::Han,
            Script::Hiragana,
            Script::Katakana,
            Script::Bopomofo,
            Script::Thai,
            Script::Lao,
            Script::Khmer,
            Script::Myanmar,
            Script::Tibetan,
        ]
        .contains(&script_of(c))
}

/// Whether a sign is one of Chinese and Japanese, as wide as a letter: it
/// has its room in itself, and never a space beside it (`、`, `「`, `：`).
fn has_its_room(c: char) -> bool {
    matches!(c, '\u{3000}'..='\u{303f}' | '\u{30a0}' | '\u{30fb}' | '\u{ff01}'..='\u{ff9f}')
}

/// What stands between two pieces of running text that the page had apart,
/// the end of one line and the beginning of the next or two words of a line:
/// a space, or nothing where both are of scripts that have none between
/// their words. Each is told by its letter nearest to where they meet; a
/// piece of signs alone goes with the other. Where a letter of such a script
/// meets one of another, the page does not tell, and the space stands,
/// but beside a sign that has its room in itself. Such a bracket is set in
/// Greek and Latin too (`〈τὸν〉`), where the letters in it say that a space
/// follows.
fn apart(before: &str, after: &str) -> &'static str {
    fn side(signs: impl Iterator<Item = char> + Clone) -> (bool, Option<bool>) {
        let wide = signs.clone().next().is_some_and(has_its_room);
        (wide, signs.clone().find(|c| c.is_alphanumeric()).map(unspaced).or(wide.then_some(true)))
    }
    let close = match (side(before.chars().rev()), side(after.chars())) {
        ((wide, Some(true)), (_, Some(false))) | ((_, Some(false)), (wide, Some(true))) => wide,
        ((_, Some(false)), _) | (_, (_, Some(false))) | ((_, None), (_, None)) => false,
        _ => true,
    };
    if close { "" } else { " " }
}

/// Signs that a word is broken at the end of a line: the hyphen, the hyphen
/// of Unicode, and the sign of negation, which some fonts and programs set
/// for it.
const HYPHENS: [char; 3] = ['-', '\u{2010}', '¬'];

/// How a line ends, for the next to be joined to it.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Ending {
    /// With a soft hyphen: a word broken where it may be, which is joined again.
    Soft,
    /// With a hyphen right after a letter or a digit.
    Hyphen,
    /// With a dash or a slash right after a letter or a digit, as in
    /// `1914–` and `and/`: what follows goes on without a space.
    Close,
    /// Otherwise: a space between.
    Space,
}

fn ending(text: &str) -> Ending {
    let mut back = text.chars().rev();
    let (Some(last), before) = (back.next(), back.next()) else { return Ending::Space };
    let after_word = before.is_some_and(char::is_alphanumeric);
    match last {
        '\u{ad}' => Ending::Soft,
        c if HYPHENS.contains(&c) && after_word => Ending::Hyphen,
        '–' | '—' | '/' if after_word => Ending::Close,
        _ => Ending::Space,
    }
}

/// Whether the part of a word before the hyphen looks like a name: it has
/// capitals after its first letter (`NATO`, `McLuhan`), or begins with one
/// where no sentence begins.
fn looks_like_name(head: &str, begins_sentence: bool) -> bool {
    let mut letters = head.chars();
    let first = letters.next().is_some_and(char::is_uppercase);
    letters.any(char::is_uppercase) || (first && !begins_sentence)
}

/// Whether the hyphen between `head`, the end of one line, and the word
/// that begins the next goes, the two being one word; or stays, the word
/// having a hyphen of its own.
fn hyphen_goes(head: &str, next: &str, begins_sentence: bool, is_word: Option<&IsWord>) -> bool {
    let tail: String = next.chars().take_while(|c| c.is_alphabetic()).collect();
    if head.is_empty() || tail.is_empty() || !head.chars().all(char::is_alphabetic) {
        return false;
    }
    if let Some(is_word) = is_word {
        if is_word(&format!("{head}{tail}")) {
            return true;
        }
        // Two words the dictionary knows, and no word of them together: a word with a hyphen.
        if is_word(head) && is_word(&tail) {
            return false;
        }
    }
    tail.starts_with(char::is_lowercase) && !looks_like_name(head, begins_sentence)
}

/// The last word of a text, without the sign that ends it and what stands
/// before it (a bracket, a quotation mark), and whether a sentence begins
/// with it.
fn last_word(text: &str) -> (&str, bool) {
    let body = &text[..text.len() - text.chars().next_back().map_or(0, char::len_utf8)];
    let (before, word) = match body.rfind(char::is_whitespace) {
        Some(at) => (&body[..at], &body[at..]),
        None => ("", body),
    };
    let word = word.trim_start_matches(|c: char| !c.is_alphanumeric());
    let before = before.trim_end();
    (word, before.is_empty() || ends_sentence(before))
}

/// How what follows is joined to what went before, as the end of one line to
/// the beginning of the next: how many bytes go at the end of it, a hyphen
/// or none, and what is put between.
pub(crate) fn seam(before: &str, next: &str, is_word: Option<&IsWord>) -> (usize, &'static str) {
    let sign = before.chars().next_back().map_or(0, char::len_utf8);
    match ending(before) {
        Ending::Soft => (sign, ""),
        Ending::Hyphen => {
            let (head, begins) = last_word(before);
            let first = next.split_whitespace().next().unwrap_or("");
            (if hyphen_goes(head, first, begins, is_word) { sign } else { 0 }, "")
        }
        Ending::Close => (0, ""),
        Ending::Space => (0, apart(before, next)),
    }
}

/// Joins what follows to what went before (`seam`).
pub(crate) fn join_to(out: &mut String, next: &str, is_word: Option<&IsWord>) {
    let next = next.trim();
    if !next.is_empty() && !out.is_empty() {
        let (cut, between) = seam(out, next, is_word);
        out.truncate(out.len() - cut);
        out.push_str(between);
    }
    out.push_str(next);
}

/// The lines of a paragraph as one text: a word broken at the end of a
/// line is joined again, and lines are otherwise set apart by a space where
/// their script has one (`apart`).
pub fn join_lines<'s>(lines: impl IntoIterator<Item = &'s str>, is_word: Option<&IsWord>) -> String {
    let mut out = String::new();
    for line in lines {
        join_to(&mut out, line, is_word);
    }
    out
}

/// Whether a paragraph is only the number of the page: `17`, `- 17 -`,
/// `[17]`, or one in small Roman numerals, `xiv`, as the pages before the
/// text are numbered. A word of such letters that is no numeral as numerals
/// are written (`il`, `vil`, `civil`), or that the dictionary knows (`vi`,
/// `li`), is a word of the text. A page read alone has no neighbours to step
/// its numbers with, as the shape of a file has, so fewer forms are taken
/// here than there: a numeral in capitals (`IV`) is more often the number of
/// a chapter, and one with letters before it (`A-3`) a name.
fn is_page_number(text: &str, is_word: Option<&IsWord>) -> bool {
    let Some((form, _)) = rules::page_number(text) else { return false };
    let bare = text.trim_matches(|c: char| c.is_whitespace() || matches!(c, '-' | '–' | '—' | '[' | ']' | '(' | ')'));
    match form.as_str() {
        "" => true,
        "i" => bare.chars().all(|c| "ivxlc".contains(c)) && !is_word.is_some_and(|is_word| is_word(bare)),
        _ => false,
    }
}

/// Whether a paragraph goes on in the next: it does not end a sentence, and
/// the next begins with a small letter, as where the text of a column went
/// on in the next, or a figure stood between.
fn goes_on(before: &str, next: &str) -> bool {
    rules::begins_small(next) && !ends_sentence(before)
}

/// The paragraphs of a page as they are kept. Lines without a letter or a
/// digit are left out: they are what is made of a rule across the page or
/// of a picture. A paragraph that goes on after something came between is
/// joined again, and the number of the page, standing alone at its head or
/// its foot, is left out.
pub fn page_paragraphs(groups: Vec<Vec<Line>>, is_word: Option<&IsWord>) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for lines in groups {
        // Every letter with its accents as the one character Unicode has for
        // it, where it has one (ἀ, not α and a breathing), however the PDF or
        // Tesseract gave it.
        let lines: Vec<String> = lines.iter().map(|l| composed(&l.text)).collect();
        let lines = lines.iter().map(String::as_str).filter(|t| t.chars().any(char::is_alphanumeric));
        let text = join_lines(lines, is_word);
        if text.is_empty() {
            continue;
        }
        match out.last_mut() {
            Some(before) if goes_on(before, &text) => join_to(before, &text, is_word),
            _ => out.push(text),
        }
    }
    if out.first().is_some_and(|p| is_page_number(p, is_word)) {
        out.remove(0);
    }
    if out.last().is_some_and(|p| is_page_number(p, is_word)) {
        out.pop();
    }
    out
}

/// Text with its letters and their marks composed (NFC).
pub fn composed(text: &str) -> String {
    use unicode_normalization::UnicodeNormalization;
    text.nfc().collect()
}

/// A word broken at the foot of one page is joined again with its end at
/// the head of the next, on the page where it begins. `pages` are the
/// paragraphs of each page, in order.
pub fn mend_across(pages: &mut [Vec<String>], is_word: Option<&IsWord>) {
    for i in 1..pages.len() {
        let (before, after) = pages.split_at_mut(i);
        let (Some(last), Some(first)) = (before[i - 1].last_mut(), after[0].first_mut()) else { continue };
        if ending(last) != Ending::Hyphen {
            continue;
        }
        let (word, rest) = match first.split_once(char::is_whitespace) {
            Some((word, rest)) => (word.to_owned(), rest.trim_start().to_owned()),
            None => (first.clone(), String::new()),
        };
        if !word.starts_with(char::is_lowercase) {
            continue;
        }
        join_to(last, &word, is_word);
        *first = rest;
        if first.is_empty() {
            after[0].remove(0);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn line(text: &str, left: f32, top: f32, right: f32) -> Line {
        Line { text: text.to_owned(), left, right, top, bottom: top + 10.0, ..Default::default() }
    }

    #[test]
    fn words_broken_at_the_end_of_a_line_by_the_rule() {
        let join = |lines: &[&str]| join_lines(lines.iter().copied(), None);
        assert_eq!(join(&["Den nye for-", "skningen er god."]), "Den nye forskningen er god.");
        // A name keeps its hyphen, and so does a word with a number or capitals in it.
        assert_eq!(join(&["etter at Oslo-", "avtalen kom"]), "etter at Oslo-avtalen kom");
        assert_eq!(join(&["the wrath of Achil-", "les"]), "the wrath of Achil-les");
        assert_eq!(join(&["mange NATO-", "land"]), "mange NATO-land");
        assert_eq!(join(&["på 1990-", "tallet"]), "på 1990-tallet");
        // Where a sentence begins, a capital says nothing.
        assert_eq!(join(&["Det var slik. For-", "skningen gikk"]), "Det var slik. Forskningen gikk");
        assert_eq!(join(&["For-", "skningen gikk"]), "Forskningen gikk");
        // What follows with a capital is another word.
        assert_eq!(join(&["pre-", "Columbian art"]), "pre-Columbian art");
        // A dash with a space before it is a dash; one after a number binds.
        assert_eq!(join(&["the hero –", "and his wrath"]), "the hero – and his wrath");
        assert_eq!(join(&["in 1914–", "1918"]), "in 1914–1918");
        assert_eq!(join(&["and/", "or"]), "and/or");
        // A soft hyphen always goes.
        assert_eq!(join(&["hyphen\u{ad}", "ation"]), "hyphenation");
        assert_eq!(join(&["(Achil-", "les) wept"]), "(Achilles) wept");
        assert_eq!(join(&["  one ", "", " two  "]), "one two");
    }

    /// Chinese and Japanese, Thai, Lao, Khmer, Burmese and Tibetan set no
    /// space between their words: neither where a line ends nor between the
    /// words Tesseract tells of is there one.
    #[test]
    fn scripts_without_spaces_are_joined_without_one() {
        let join = |lines: &[&str]| join_lines(lines.iter().copied(), None);
        assert_eq!(join(&["春はあけぼの。やうやう", "白くなりゆく山ぎは"]), "春はあけぼの。やうやう白くなりゆく山ぎは");
        assert_eq!(join(&["他说：", "“你好。”", "然后走了"]), "他说：“你好。”然后走了");
        assert_eq!(join(&["コーヒー", "を飲む"]), "コーヒーを飲む");
        assert_eq!(join(&["ภาษา", "ไทย"]), "ภาษาไทย");
        // A sign as wide as a letter has its room in itself, whatever stands beside it.
        assert_eq!(join(&["春、", "1990年"]), "春、1990年");
        assert_eq!(join(&["1990", "「春」"]), "1990「春」");
        assert_eq!(join(&["１９９０", "年"]), "１９９０年");
        // But the angle brackets that Greek editions have are followed by a space, as their letters are.
        assert_eq!(join(&["καὶ 〈τὸν〉", "ἄνδρα"]), "καὶ 〈τὸν〉 ἄνδρα");
        // Beside another script, and in Korean, which has spaces, a space stays.
        assert_eq!(join(&["the word 春", "means spring"]), "the word 春 means spring");
        assert_eq!(join(&["means 春", "(spring)"]), "means 春 (spring)");
        assert_eq!(join(&["한국어", "문장"]), "한국어 문장");
        // The words of a line, as Tesseract tells them.
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   5\t1\t1\t1\t1\t1\t100\t100\t80\t40\t91.0\t山川\n\
                   5\t1\t1\t1\t1\t2\t184\t100\t80\t40\t92.0\t草木\n\
                   5\t1\t1\t1\t1\t3\t264\t100\t20\t40\t92.0\t。\n\
                   5\t1\t1\t1\t1\t4\t290\t100\t80\t40\t92.0\t花\n\
                   5\t1\t1\t1\t1\t5\t380\t100\t80\t40\t92.0\tABC\n\
                   5\t1\t1\t1\t2\t1\t100\t150\t40\t40\t92.0\t春\n";
        let read = tsv_paragraphs(tsv);
        assert_eq!(read[0].iter().map(|l| l.text.as_str()).collect::<Vec<_>>(), vec!["山川草木。花 ABC", "春"]);
        // What stood between them on the page is told all the same.
        let gaps = read[0][0].gaps.as_ref().unwrap();
        assert_eq!(gaps[0], Gap { at: "山川".len(), from: 180.0, to: 184.0 });
        assert_eq!(gaps.last().unwrap().at, "山川草木。花 ".len());
        // And so are the words of a page tried.
        let words = tsv_words(tsv);
        assert_eq!(
            words[0].iter().map(|w| (w.text.as_str(), w.line, w.space)).collect::<Vec<_>>(),
            vec![
                ("山川", true, false),
                ("草木", false, false),
                ("。", false, false),
                ("花", false, false),
                ("ABC", false, true),
                ("春", true, false),
            ]
        );
    }

    #[test]
    fn words_broken_at_the_end_of_a_line_by_the_dictionary() {
        let known = ["forskning", "well", "known", "Oslo", "avtale"];
        let is_word = |word: &str| known.contains(&word);
        let join = |lines: &[&str]| join_lines(lines.iter().copied(), Some(&is_word));
        assert_eq!(join(&["for-", "skning"]), "forskning");
        // Two words, and no word of them together.
        assert_eq!(join(&["a well-", "known tale"]), "a well-known tale");
        // Where the dictionary does not tell, the rule does.
        assert_eq!(join(&["gam-", "mel"]), "gammel");
        assert_eq!(join(&["fra Bergen-", "kanten"]), "fra Bergen-kanten");
    }

    #[test]
    fn what_tesseract_read_as_paragraphs() {
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   1\t1\t0\t0\t0\t0\t0\t0\t1654\t1181\t-1\t\n\
                   4\t1\t1\t1\t1\t0\t142\t140\t1369\t43\t-1\t\n\
                   5\t1\t1\t1\t1\t1\t142\t140\t233\t43\t91.8\tForskningen\n\
                   5\t1\t1\t1\t1\t2\t393\t141\t44\t42\t92.7\tpå\n\
                   5\t1\t1\t1\t2\t1\t143\t200\t143\t32\t92.2\tHomer.\n\
                   5\t1\t1\t2\t1\t1\t200\t300\t143\t32\t92.2\tDen\n\
                   5\t1\t1\t2\t1\t2\t350\t300\t10\t32\t12.0\t \n\
                   5\t1\t1\t2\t1\t3\t380\t300\t143\t32\t92.2\tandre\n";
        let read = tsv_paragraphs(tsv);
        assert_eq!(read.len(), 2);
        assert_eq!(read[0].iter().map(|l| l.text.as_str()).collect::<Vec<_>>(), vec!["Forskningen på", "Homer."]);
        let mut first = line("Forskningen på", 142.0, 140.0, 437.0).with_bottom(183.0);
        first.style.size = 43.0;
        // The space between the words, from where one ends to where the next begins.
        first.gaps = Some(vec![Gap { at: "Forskningen ".len(), from: 375.0, to: 393.0 }]);
        assert_eq!(read[0][0], first, "its size is its height");
        assert_eq!(read[1][0].text, "Den andre");
        assert!(tsv_paragraphs("").is_empty());
    }

    #[test]
    fn a_style_is_told_by_the_name_of_its_font() {
        let style = |name: &str| {
            let s = Style::from_font(name, 10.0);
            (s.family, s.italic, s.bold)
        };
        assert_eq!(style("Bembo-Italic"), ("Bembo".into(), true, false));
        assert_eq!(style("FCIOCM+PorsonGreekSF"), ("PorsonGreekSF".into(), false, false));
        assert_eq!(style("Minion-SemiboldItalic"), ("Minion".into(), true, true));
        assert_eq!(style("TimesNewRoman,Bold"), ("TimesNewRoman".into(), false, true));
        assert_eq!(style("Helvetica"), ("Helvetica".into(), false, false));
        assert_eq!(style("ABCDEF+Garamond-Regular"), ("Garamond".into(), false, false));
    }

    #[test]
    fn letters_and_their_marks_are_one_character() {
        let line = |text: &str| Line {
            text: text.into(),
            left: 0.0,
            right: 100.0,
            top: 0.0,
            bottom: 10.0,
            ..Default::default()
        };
        // α with breathing and accent as three code points, as a PDF may give it.
        let paragraphs =
            page_paragraphs(vec![vec![line("\u{3b1}\u{313}\u{301}λλα \u{3b5}\u{313}\u{301}\u{3c0}\u{3b7}")]], None);
        assert_eq!(paragraphs, vec!["ἄλλα ἔπη".to_owned()]);
        assert_eq!(paragraphs[0].chars().count(), 8);
    }

    #[test]
    fn lines_that_are_only_marks() {
        // What Tesseract made of the rows of accents over the verse of Wilson's Aristophanes.
        let marks = ["\" Ν \" ΄ ΄ Ε 3 ΄ 2.ϑ»ϑβὲ2 ΄ὔ΄", "3 ΄,ὔ ΄ ΄,", "ΕΝ κ ο κ 2 ;", "» Ν Ν ΄ ΄ὔ΄ 3 Ε ΄ὔ .,2 ΄ὔ΄"];
        let text = ["700", "Αλ.", "ἀπεπυδάρισα μόθωνα, περιεκόκκασα.", "698 γ᾽ εἰ R: ἐὰν cett."];
        for line in marks {
            assert!(only_marks(line, Some(30.0)), "{line}");
        }
        for line in text {
            for confidence in [None, Some(30.0), Some(95.0)] {
                assert!(!only_marks(line, confidence), "{line} at {confidence:?}");
            }
        }
        // No letter or digit, or more than half marks, whatever the confidence.
        assert!(only_marks("΄ ῾ , ;", None));
        assert!(only_marks("῾΄ ᾽α", Some(95.0)));
        // A combining mark within a word neither breaks it nor outweighs it.
        assert!(!only_marks("λο\u{301}γος", Some(30.0)));
        // Letters standing alone are marks only where Tesseract was unsure of them.
        assert!(!only_marks("ΕΝ κ ο κ 2 ;", Some(80.0)));
        assert!(!only_marks("ΕΝ κ ο κ 2 ;", None));
        // As unsure as Tesseract was of the rows of accents over the book's verse.
        for (line, confidence) in [
            ("3 ΄,ὔ ΄ ΄,", 53.1),
            ("» Ν Ν ΄ ΄ὔ΄ 3 Ε ΄ὔ .,2 ΄ὔ΄", 57.3),
            ("3 κ ν Ν ,ὔ᾿", 51.8),
            ("\" Ν \" ΄ ΄ Ε 3 ΄ 2.ϑ»ϑβὲ2 ΄ὔ΄", 57.0),
        ] {
            assert!(only_marks(line, Some(confidence)), "{line}");
        }
        // And the lines of verse, of which it was sure, stay.
        assert!(!only_marks("ἀπεπυδάριςα μόθωνα, περιεκόκκακα.", Some(85.6)));
        assert!(!only_marks("ὁ δ᾽ ἐν τῷ", Some(80.0)), "short words it was sure of");
        assert!(!only_marks("Πα. οὔτοι μὰ τὴν Δήμητρά γ᾽, εἰ μή σ᾿ ἐκφάγω", Some(60.0)), "a line of verse, unsure");
    }

    #[test]
    fn a_line_of_marks_is_left_out_of_what_tesseract_read() {
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   5\t1\t1\t1\t1\t1\t100\t100\t40\t20\t21.5\t3\n\
                   5\t1\t1\t1\t1\t2\t150\t100\t40\t20\t30.2\t΄,ὔ\n\
                   5\t1\t1\t1\t1\t3\t200\t100\t40\t20\t12.0\t΄\n\
                   5\t1\t1\t1\t1\t4\t250\t100\t40\t20\t-1\t΄,\n\
                   5\t1\t1\t1\t2\t1\t100\t130\t140\t30\t91.0\tἀπεπυδάρισα\n\
                   5\t1\t1\t1\t2\t2\t250\t130\t90\t30\t88.5\tμόθωνα,\n\
                   5\t1\t1\t2\t1\t1\t100\t200\t40\t20\t20.0\tΕΝ\n\
                   5\t1\t1\t2\t1\t2\t150\t200\t10\t20\t15.0\tκ\n\
                   5\t1\t1\t2\t1\t3\t170\t200\t10\t20\t25.0\tο\n\
                   5\t1\t1\t2\t1\t4\t190\t200\t10\t20\t31.0\tκ\n\
                   5\t1\t1\t2\t1\t5\t210\t200\t10\t20\t44.0\t2\n\
                   5\t1\t1\t2\t1\t6\t230\t200\t10\t20\t9.0\t;\n";
        let read = tsv_paragraphs(tsv);
        // The line of marks goes, and the paragraph that had only such a line.
        assert_eq!(read.len(), 1);
        assert_eq!(read[0].iter().map(|l| l.text.as_str()).collect::<Vec<_>>(), vec!["ἀπεπυδάρισα μόθωνα,"]);
        assert_eq!(read[0][0].top, 130.0);
    }

    /// The words of a page tried: in the order read, each with how sure
    /// Tesseract was of it and where it stands, the first of each line
    /// marked; a word of no text, and a line that is only marks, left out.
    #[test]
    fn the_words_tesseract_read() {
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   1\t1\t0\t0\t0\t0\t0\t0\t1654\t1181\t-1\t\n\
                   4\t1\t1\t1\t1\t0\t142\t140\t1369\t43\t-1\t\n\
                   5\t1\t1\t1\t1\t1\t142\t140\t233\t43\t91.8\tForskningen\n\
                   5\t1\t1\t1\t1\t2\t393\t141\t44\t42\t92.7\tpå\n\
                   5\t1\t1\t1\t2\t1\t143\t200\t143\t32\t52.2\tHomer.\n\
                   5\t1\t1\t2\t1\t1\t200\t300\t143\t32\t-1\tDen\n\
                   5\t1\t1\t2\t1\t2\t350\t300\t10\t32\t12.0\t \n\
                   5\t1\t1\t2\t1\t3\t380\t300\t143\t32\t92.2\tandre\n\
                   5\t1\t1\t2\t2\t1\t100\t400\t40\t20\t21.5\t΄,ὔ\n\
                   5\t1\t1\t2\t2\t2\t150\t400\t40\t20\t12.0\t΄\n";
        let words = tsv_words(tsv);
        let said: Vec<Vec<(&str, Option<f32>, bool)>> =
            words.iter().map(|p| p.iter().map(|w| (w.text.as_str(), w.confidence, w.line)).collect()).collect();
        assert_eq!(
            said,
            vec![
                vec![("Forskningen", Some(91.8), true), ("på", Some(92.7), false), ("Homer.", Some(52.2), true)],
                vec![("Den", None, true), ("andre", Some(92.2), false)],
            ]
        );
        assert_eq!(
            words[0][1],
            Word {
                text: "på".into(),
                confidence: Some(92.7),
                left: 393.0,
                top: 141.0,
                width: 44.0,
                height: 42.0,
                line: false,
                space: true,
            }
        );
        // The same paragraphs and lines as the text of the page, the same words in them.
        let (lines, _) = tsv_page(tsv);
        let joined: Vec<String> =
            words.iter().map(|p| p.iter().map(|w| w.text.as_str()).collect::<Vec<_>>().join(" ")).collect();
        let texts: Vec<String> =
            lines.iter().map(|p| p.iter().map(|l| l.text.as_str()).collect::<Vec<_>>().join(" ")).collect();
        assert_eq!(joined, texts);
        assert!(tsv_words("").is_empty());
    }

    impl Line {
        fn with_bottom(mut self, bottom: f32) -> Line {
            self.bottom = bottom;
            self
        }
    }

    #[test]
    fn paragraphs_of_a_page_by_where_the_lines_stand() {
        let lines = vec![
            // A heading in larger letters.
            Line { text: "The wrath".into(), left: 50.0, right: 150.0, top: 40.0, bottom: 58.0, ..Default::default() },
            line("Sing, goddess, the wrath of the war-", 50.0, 70.0, 300.0),
            line("rior, son of Peleus, that brought", 50.0, 82.0, 300.0),
            line("countless woes.", 50.0, 94.0, 140.0),
            // An indent.
            line("Many a brave soul it sent", 62.0, 106.0, 300.0),
            line("to Hades.", 50.0, 118.0, 100.0),
            // Room between.
            line("So the will of Zeus", 50.0, 150.0, 300.0),
        ];
        let paragraphs = page_paragraphs(by_place(lines), None);
        assert_eq!(
            paragraphs,
            vec![
                "The wrath",
                "Sing, goddess, the wrath of the warrior, son of Peleus, that brought countless woes.",
                "Many a brave soul it sent to Hades.",
                "So the will of Zeus",
            ]
        );
    }

    #[test]
    fn what_is_not_text_is_left_out_and_what_goes_on_is_joined() {
        let group = |texts: &[&str]| texts.iter().map(|t| line(t, 0.0, 0.0, 0.0)).collect::<Vec<_>>();
        let paragraphs = page_paragraphs(
            vec![
                group(&["- 17 -"]),
                group(&["The singer of"]),
                group(&["|| ~~ —"]),
                group(&["tales sang; his art was", "old."]),
                group(&["Then came the book."]),
                group(&["xiv"]),
            ],
            None,
        );
        assert_eq!(paragraphs, vec!["The singer of tales sang; his art was old.", "Then came the book."]);
        // A chapter numbered in capitals is kept.
        assert_eq!(page_paragraphs(vec![group(&["IV"]), group(&["Text."])], None), vec!["IV", "Text."]);
        // A word of the letters of numerals that is no numeral is a word.
        for word in ["il", "vil", "civil", "cill", "iiii"] {
            assert_eq!(page_paragraphs(vec![group(&["Text."]), group(&[word])], None), vec!["Text.", word]);
        }
        assert_eq!(page_paragraphs(vec![group(&["Text."]), group(&["vi"])], None), vec!["Text."]);
        // A numeral that the dictionary knows as a word is a word of the text.
        let is_word = |w: &str| w == "vi";
        assert_eq!(page_paragraphs(vec![group(&["Text."]), group(&["vi"])], Some(&is_word)), vec!["Text.", "vi"]);
        assert_eq!(page_paragraphs(vec![group(&["Text."]), group(&["xiv"])], Some(&is_word)), vec!["Text."]);
    }

    #[test]
    fn a_word_broken_at_the_foot_of_a_page() {
        let mut pages = vec![
            vec!["First.".to_owned(), "The wrath of the war-".to_owned()],
            vec!["rior was great.".to_owned()],
            vec!["Ends here, con-".to_owned()],
            vec!["Chapter 2".to_owned()],
            vec!["word-".to_owned()],
            vec!["alone".to_owned(), "Next.".to_owned()],
        ];
        mend_across(&mut pages, None);
        assert_eq!(pages[0], vec!["First.", "The wrath of the warrior"]);
        assert_eq!(pages[1], vec!["was great."]);
        assert_eq!(pages[2], vec!["Ends here, con-"]);
        assert_eq!(pages[4], vec!["wordalone"]);
        assert_eq!(pages[5], vec!["Next."]);
    }

    /// The blocks Tesseract found, in its order, without those of no word.
    #[test]
    fn the_blocks_tesseract_found() {
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   1\t1\t0\t0\t0\t0\t0\t0\t1000\t1400\t-1\t\n\
                   2\t1\t1\t0\t0\t0\t100\t100\t800\t600\t-1\t\n\
                   5\t1\t1\t1\t1\t1\t100\t100\t200\t40\t90\tWords\n\
                   2\t1\t2\t0\t0\t0\t100\t800\t800\t300\t-1\t\n\
                   5\t1\t2\t1\t1\t1\t100\t800\t20\t20\t10\t \n\
                   2\t1\t3\t0\t0\t0\t100\t1200\t400\t50\t-1\t\n\
                   5\t1\t3\t1\t1\t1\t100\t1200\t100\t50\t95\tNote\n";
        assert_eq!(
            tsv_blocks(tsv),
            vec![
                TextBlock { left: 100.0, top: 100.0, width: 800.0, height: 600.0 },
                TextBlock { left: 100.0, top: 1200.0, width: 400.0, height: 50.0 },
            ]
        );
        assert!(tsv_blocks("").is_empty());
    }

    /// How sure Tesseract was of a page is the mean of its words, the line
    /// of marks left out as it is left out of the text; and the long s of
    /// the Fraktur model is read as s, with the spaces measured after it.
    #[test]
    fn how_sure_tesseract_was_of_a_page() {
        let tsv = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n\
                   5\t1\t1\t1\t1\t1\t100\t100\t200\t40\t90\togſaa\n\
                   5\t1\t1\t1\t1\t2\t320\t100\t200\t40\t70\tſamme\n\
                   5\t1\t1\t2\t1\t1\t100\t300\t20\t20\t5\t~\n";
        let (read, confidence) = tsv_page(tsv);
        assert_eq!(read.len(), 1, "the line of marks is left out: {read:?}");
        assert_eq!(read[0][0].text, "ogsaa samme");
        assert_eq!(read[0][0].gaps, Some(vec![Gap { at: "ogsaa ".len(), from: 300.0, to: 320.0 }]));
        assert_eq!(confidence, Some(80.0));
        assert_eq!(page_confidence(tsv), Some(80.0));
        // A blank page has no confidence.
        assert_eq!(page_confidence("level\tpage_num\n1\t1\t0\t0\t0\t0\t0\t0\t1\t1\t-1\t\n"), None);
        assert_eq!(page_confidence(""), None);
    }
}
