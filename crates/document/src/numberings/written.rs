//! Numbers as they are written: read from what was typed, raised, and put into the words about them.

use glaukopis_base::roman;

use super::{Numbering, Numbers};

/// How a number is written.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Form {
    Digits,
    Letters,
    Capitals,
    Roman,
    RomanCapitals,
}

/// The largest number that is written in letters: the Romans had none for what is more, and in others it would be a line of
/// them. What is over it is in digits, whatever its form.
pub const IN_LETTERS: i64 = 3999;
/// The largest number that is read: the window counts exactly no further (`Number.isSafeInteger`).
const LARGEST: i64 = (1 << 53) - 1;

impl Form {
    /// How a numbering has its numbers written, by the example it gives; one that is none is as if nothing was said.
    fn of(numbering: &Numbering) -> Form {
        match numbering.form.as_deref() {
            Some("a") => Form::Letters,
            Some("A") => Form::Capitals,
            Some("i") => Form::Roman,
            Some("I") => Form::RomanCapitals,
            _ => Form::Digits,
        }
    }

    /// A number in it; none that has no letters, as nought.
    fn write(self, n: i64) -> Option<String> {
        if !(1..=IN_LETTERS).contains(&n) {
            return None;
        }
        // a … z, aa, bb …
        let letter = |from: u8| {
            let letter = char::from(from + ((n - 1) % 26) as u8);
            String::from(letter).repeat(((n - 1) / 26 + 1) as usize)
        };
        match self {
            Form::Digits => None,
            Form::Letters => Some(letter(b'a')),
            Form::Capitals => Some(letter(b'A')),
            Form::Roman => Some(roman::of(n as u32)),
            Form::RomanCapitals => Some(roman::of(n as u32).to_uppercase()),
        }
    }

    /// The number that letters stand for in it: 2 of `b`, 28 of `bb`, 4 of `iv`; nothing where they stand for none.
    fn read(self, letters: &str) -> Option<i64> {
        let low: Vec<char> = letters.to_lowercase().chars().collect();
        match self {
            Form::Digits => None,
            Form::Letters | Form::Capitals => {
                let first = *low.first().filter(|first| first.is_ascii_lowercase())?;
                let alike = low.iter().all(|letter| *letter == first);
                alike.then(|| (low.len() as i64 - 1) * 26 + i64::from(first as u32 - 'a' as u32) + 1)
            }
            Form::Roman | Form::RomanCapitals => {
                roman::is_one(&low).then(|| roman::value(&low).map(i64::from)).flatten()
            }
        }
    }
}

/// A count as it stands: what comes before the number, the number, how it is written, how many digits it has where it
/// began with a nought, and the sign before one that is less than nought.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Count {
    pub(super) before: String,
    pub(super) n: i64,
    form: Form,
    width: usize,
    minus: char,
}

/// The number in one part of what was typed. `raised` where a letter after a number is what is raised, as at places.
fn read_part(part: &str, form: Form, raised: bool) -> Option<Count> {
    if let Some(n) = form.read(trimmed(part)) {
        return Some(Count { before: String::new(), n, form, width: 0, minus: '-' });
    }
    if raised
        && let Some(letter) = part.chars().next_back().filter(char::is_ascii_alphabetic)
        && let before = &part[..part.len() - 1]
        && before.ends_with(|c: char| c.is_ascii_digit())
    {
        let form = if letter.is_ascii_lowercase() { Form::Letters } else { Form::Capitals };
        let n = form.read(&part[before.len()..])?;
        return Some(Count { before: before.to_owned(), n, form, width: 0, minus: '-' });
    }
    let end = part.rfind(|c: char| c.is_ascii_digit())? + 1;
    let digits = part[..end].bytes().rev().take_while(u8::is_ascii_digit).count();
    let (before, digits) = part[..end].split_at(end - digits);
    let n = digits.parse().ok().filter(|n| *n <= LARGEST)?;
    let width = if digits.len() > 1 && digits.starts_with('0') { digits.len() } else { 0 };
    // Digits typed where the numbers are letters say which number it is.
    let form = if before.is_empty() { form } else { Form::Digits };
    Some(Count { before: before.to_owned(), n, form, width, minus: '-' })
}

/// The sign and the digits of a number under nought: a hyphen or a minus sign that stands first, and nothing but digits
/// after it.
fn under_nought(typed: &str) -> Option<(char, &str)> {
    let minus = typed.chars().next().filter(|c| matches!(c, '-' | '\u{2212}'))?;
    let digits = &typed[minus.len_utf8()..];
    (!digits.is_empty() && digits.bytes().all(|b| b.is_ascii_digit())).then_some((minus, digits))
}

/// What was typed, read for the count: of a range, what stands after its last dash. A hyphen is the sign of the number
/// only where the two are all that was typed. Nothing where there is no number in it.
pub fn read_number(typed: &str, of: &Numbering) -> Option<Count> {
    let read = |part: &str| read_part(trimmed(part), Form::of(of), of.numbers == Numbers::Places);
    if let Some((minus, digits)) = under_nought(trimmed(typed)) {
        return read(digits).map(|under| Count { n: -under.n, minus, ..under });
    }
    let dash = typed.char_indices().rev().find(|(at, c)| *at > 0 && matches!(c, '-' | '–' | '—'));
    if let Some((at, dash)) = dash
        && read(&typed[..at]).is_some()
        && let Some(last) = read(&typed[at + dash.len_utf8()..])
    {
        return Some(last);
    }
    read(typed)
}

pub fn write_number(Count { before, n, form, width, minus }: &Count) -> String {
    match form.write(*n) {
        Some(letters) => format!("{before}{letters}"),
        None => {
            let minus = if *n < 0 { minus.to_string() } else { String::new() };
            format!("{before}{minus}{:0width$}", n.unsigned_abs())
        }
    }
}

impl Count {
    /// Where the count of a numbering begins.
    pub(super) fn beginning(of: &Numbering) -> Count {
        let said = of.begin.as_deref().and_then(|begin| read_number(begin, of));
        said.unwrap_or_else(|| Count { before: String::new(), n: 1, form: Form::of(of), width: 0, minus: '-' })
    }

    /// So much further on.
    pub(super) fn raised(&self, by: i64) -> Count {
        Count { n: self.n.saturating_add(by), ..self.clone() }
    }
}

/// One piece of what a pattern says.
enum Piece<'a> {
    Words(&'a str),
    /// `%n`: the number.
    Number,
    /// `%{id}`: that of another numbering.
    Another(&'a str),
}

/// The pieces of a pattern: `%%` is the sign itself, and one that is followed by anything else too.
fn pieces(pattern: &str) -> Vec<Piece<'_>> {
    let mut out = Vec::new();
    let mut rest = pattern;
    while let Some(at) = rest.find('%') {
        let after = &rest[at + 1..];
        let named = after.strip_prefix('{').and_then(|named| named.split_once('}'));
        let (words, piece, then) = match (after.chars().next(), named) {
            (_, Some((id, then))) => (&rest[..at], Some(Piece::Another(id)), then),
            (Some('n'), _) => (&rest[..at], Some(Piece::Number), &after[1..]),
            (Some('%'), _) => (&rest[..=at], None, &after[1..]),
            _ => (&rest[..=at], None, after),
        };
        out.push(Piece::Words(words));
        out.extend(piece);
        rest = then;
    }
    out.push(Piece::Words(rest));
    out
}

/// What a pattern says of a number: `%n` is the number, `%{id}` that of another numbering, `%%` the sign itself.
pub fn patterned<'a>(pattern: Option<&str>, label: &'a str, another: impl Fn(&str) -> &'a str) -> String {
    let said = |piece| match piece {
        Piece::Words(words) => words.to_owned(),
        Piece::Number => label.to_owned(),
        Piece::Another(id) => another(id).to_owned(),
    };
    pattern.filter(|p| !p.is_empty()).map_or(label.to_owned(), |p| pieces(p).into_iter().map(said).collect())
}

/// The ids of the numberings that a pattern names.
pub fn named_in(pattern: Option<&str>) -> Vec<&str> {
    let id = |piece| if let Piece::Another(id) = piece { Some(id).filter(|id| !id.is_empty()) } else { None };
    pattern.map(pieces).unwrap_or_default().into_iter().filter_map(id).collect()
}

/// What is white where the window takes the blanks off words (`trim`), which knows one that Rust does not, and not one
/// that it does.
pub(super) fn is_white(c: char) -> bool {
    c == '\u{feff}' || (c.is_whitespace() && c != '\u{85}')
}

pub(super) fn trimmed(words: &str) -> &str {
    words.trim_matches(is_white)
}
