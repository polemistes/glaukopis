//! Where a formula may break: where the writer put the mark for it, written
//! as TeX writes it (`\allowbreak`), between two parts of the formula. Not
//! within braces, which hold a fraction, a root, what is raised or lowered,
//! or words; nor within brackets that grow (`\left` … `\right`) or an
//! environment (`\begin` … `\end`): a mark there is no place to break, and
//! stays within its part, where it does nothing.

use std::borrow::Cow;

/// The mark, as TeX writes it.
pub const MARK: &str = "\\allowbreak";

/// Where the marks stand in a formula: each with whether it stands where the
/// formula may break, between two parts of it.
fn marks(tex: &str) -> Vec<(usize, bool)> {
    let bytes = tex.as_bytes();
    let (mut braces, mut grow, mut out) = (0i32, 0i32, Vec::new());
    let mut at = 0;
    while at < bytes.len() {
        match bytes[at] {
            b'{' => braces += 1,
            b'}' => braces -= 1,
            b'\\' => {
                let name = tex[at + 1..].bytes().take_while(u8::is_ascii_alphabetic).count();
                if name == 0 {
                    // A sign written with a backslash, as `\{`, is no brace.
                    at += 2;
                    continue;
                }
                match &tex[at + 1..at + 1 + name] {
                    "left" | "begin" => grow += 1,
                    "right" | "end" => grow -= 1,
                    "allowbreak" => out.push((at, braces == 0 && grow == 0)),
                    _ => {}
                }
                at += 1 + name;
                continue;
            }
            _ => {}
        }
        at += 1;
    }
    out
}

/// The parts of a formula between the places where it may break, each
/// trimmed and none empty: the formula itself where it has none.
pub fn parts(tex: &str) -> Vec<&str> {
    let mut out = Vec::new();
    let mut from = 0;
    for (at, between) in marks(tex) {
        if between {
            out.push(tex[from..at].trim());
            from = at + MARK.len();
        }
    }
    out.push(tex[from..].trim());
    out.retain(|part| !part.is_empty());
    if out.len() < 2 {
        return vec![tex.trim()];
    }
    out
}

/// The formula without its marks, for what is made of it where a line does
/// not break within a formula as TeX lets it: every kind of file but LaTeX.
pub fn unmarked(tex: &str) -> Cow<'_, str> {
    let marks = marks(tex);
    if marks.is_empty() {
        return Cow::Borrowed(tex);
    }
    let mut out = String::with_capacity(tex.len());
    let mut from = 0;
    for (at, _) in marks {
        out.push_str(&tex[from..at]);
        from = at + MARK.len();
        // What stands on both sides is not made one word of, where nothing stands between.
        let spaced = |c: Option<char>| c.is_none_or(char::is_whitespace);
        if !spaced(out.chars().next_back()) && !spaced(tex[from..].chars().next()) {
            out.push(' ');
        }
    }
    out.push_str(&tex[from..]);
    Cow::Owned(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_formula_is_divided_where_the_writer_said_it_may_break() {
        assert_eq!(parts("a + b \\allowbreak = c + d \\allowbreak = e"), ["a + b", "= c + d", "= e"]);
        assert_eq!(parts("a + b = c"), ["a + b = c"]);
        // A mark at an end, or two together, leave no empty parts.
        assert_eq!(parts("\\allowbreak a + b \\allowbreak\\allowbreak = c \\allowbreak"), ["a + b", "= c"]);
        assert_eq!(parts("  \\allowbreak a "), ["\\allowbreak a"]);
        // Not within a fraction, what is raised, words, brackets that grow or an environment.
        assert_eq!(
            parts("\\frac{a \\allowbreak + b}{c} = x^{1 \\allowbreak + 2}"),
            ["\\frac{a \\allowbreak + b}{c} = x^{1 \\allowbreak + 2}"]
        );
        assert_eq!(
            parts("\\left( a \\allowbreak + b \\right) \\allowbreak = c"),
            ["\\left( a \\allowbreak + b \\right)", "= c"]
        );
        assert_eq!(
            parts("\\begin{matrix} a \\allowbreak b \\end{matrix}"),
            ["\\begin{matrix} a \\allowbreak b \\end{matrix}"]
        );
        // Brackets written as signs are none of those, nor are braces as signs.
        assert_eq!(parts("\\{ a + b \\allowbreak + c \\}"), ["\\{ a + b", "+ c \\}"]);
        assert_eq!(parts("(a + b \\allowbreak + c)"), ["(a + b", "+ c)"]);
        // Another command that begins as the mark does is none.
        assert_eq!(parts("a \\allowbreaks b"), ["a \\allowbreaks b"]);
    }

    #[test]
    fn the_marks_are_taken_out_for_what_does_not_break_formulas() {
        assert_eq!(unmarked("a + b \\allowbreak = c\\allowbreak+d"), "a + b  = c +d");
        assert_eq!(unmarked("\\frac{a\\allowbreak b}{c}"), "\\frac{a b}{c}");
        assert!(matches!(unmarked("a + b"), Cow::Borrowed("a + b")));
    }
}
