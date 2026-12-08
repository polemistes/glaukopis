//! A format as the opening of a Typst document.
//!
//! The core writes the text (`document/typst.rs`); what is written here says how it is to look. The
//! parts of the title block reach Typst as blocks with labels (`<gk-title>`
//! and so on), which are given their form by the rules made here.

use std::fmt::Write;

use super::kinds::{self, Family, OwnKind, Resolved};
use super::{
    Align, Case, DocumentFormat, HeadingLevel, Item, MATH_FONTS, Margin, NoteKind, NumberStyle, RefMarks, Rules, Sides,
    counted_through, fallbacks,
};

/// How a list to tick is set (record 0104). A point to tick is written as
/// a point of a list whose words begin with a box, `☐` or `☒`; set so, the
/// list's dot would stand before the box. Here the box stands where the
/// point's sign would, and is drawn, so that it needs no font that has the
/// sign; a plain point among points to tick keeps its dot. A list that
/// holds no point to tick is set as it was.
const LISTS_TO_TICK: &str = r#"#let glaukopis-tick(done) = context {
  let ink = text.fill
  box(baseline: 0.08em, width: 0.72em, height: 0.72em, stroke: 0.55pt + ink, radius: 0.08em, {
    if done {
      place(line(start: (18%, 52%), end: (42%, 78%), stroke: 0.7pt + ink))
      place(line(start: (42%, 78%), end: (84%, 20%), stroke: 0.7pt + ink))
    }
  })
}
#let glaukopis-boxed(body) = {
  let kids = if body.has("children") { body.children } else { (body,) }
  if kids.len() == 0 { return none }
  let first = kids.first()
  if not first.has("text") { return none }
  let t = first.text
  if not (t.starts-with("☐") or t.starts-with("☒")) { return none }
  let sign = t.clusters().first()
  let after = t.slice(sign.len())
  let rest = kids.slice(1)
  if after.trim() == "" and rest.len() > 0 and rest.first() == [ ] { rest = rest.slice(1) }
  (sign == "☒", [#after.trim(at: start)#rest.join()])
}
#show list: it => {
  let parts = it.children.map(c => glaukopis-boxed(c.body))
  if parts.any(p => p != none) {
    list(marker: none, indent: it.indent, body-indent: 0pt, tight: it.tight,
      ..it.children.zip(parts).map(((c, p)) =>
        if p == none { grid(columns: (1.3em, 1fr), [•], c.body) }
        else { grid(columns: (1.3em, 1fr), glaukopis-tick(p.at(0)), p.at(1)) }))
  } else { it }
}
"#;

/// The label of the mark a frame that held too much leaves, with its element (ADR 0153).
pub const TOO_MUCH: &str = "gk-too-much";

/// What the header, the footer and the properties of the file are made from.
#[derive(Debug, Clone, Default)]
pub struct Particulars {
    pub title: String,
    pub subtitle: String,
    pub authors: Vec<String>,
    pub editors: Vec<String>,
    pub translators: Vec<String>,
    /// The date the document carries, as words.
    pub date: Option<String>,
    pub language: Option<String>,
    /// The notes at the foot of the page are those that were set against the
    /// format, which has its notes at the end: they are lettered, to be told
    /// from the numbered ones.
    pub lettered_footnotes: bool,
    /// Text flows around something in the document.
    pub flows: bool,
    /// The document has tables.
    pub tables: bool,
    /// The kinds of paragraph and of words that are the writer's own, which the document carries.
    pub own_kinds: Vec<OwnKind>,
    /// Words of the document have a ground that is set in it (ADR 0116): LaTeX is given a command for it.
    pub grounds: bool,
    /// The styles made for what is set by hand in the document (ADR 0113), where it is written for Word or Writer.
    pub hand_styles: crate::document::pandoc::HandStyles,
}

impl Particulars {
    /// The words an item of the header or the footer stands for, where it
    /// stands for words the document has: the title, the authors, the
    /// editors, the translators, the date, words of one's own; trimmed,
    /// without their case. None for the page number and the chapter, which
    /// each target sets itself, and where the words would be empty. An
    /// anonymous manuscript names no contributor.
    /// Typst, LaTeX, Word and Writer all take their words from here.
    pub fn words(&self, item: &Item, format: &DocumentFormat) -> Option<String> {
        let words = match item {
            Item::Title => self.title.clone(),
            Item::Subtitle => self.subtitle.clone(),
            Item::Author | Item::Editor | Item::Translator if format.title.anonymous => String::new(),
            Item::Author => self.authors.join(", "),
            Item::Editor => self.editors.join(", "),
            Item::Translator => self.translators.join(", "),
            Item::Date => self.date.clone().unwrap_or_default(),
            Item::Text { text } => text.clone(),
            Item::PageNumber | Item::Chapter => return None,
        };
        let words = words.trim();
        (!words.is_empty()).then(|| words.to_owned())
    }

    /// The words of an item with capitals already in them where the margin
    /// asks for capitals, for a target that sets them as plain text. Small
    /// capitals are left to a target that can set them.
    pub fn words_cased(&self, item: &Item, format: &DocumentFormat, case: Case) -> Option<String> {
        let words = self.words(item, format)?;
        Some(if case == Case::Upper { words.to_uppercase() } else { words })
    }
}

/// What makes text flow around what stands at its side: see the file.
const AROUND: &str = include_str!("../../../../resources/typst/wrap-it.typ");

/// A string of Typst code.
pub fn string(text: &str) -> String {
    let mut out = String::with_capacity(text.len() + 2);
    out.push('"');
    for c in text.chars() {
        match c {
            '\\' => out.push_str("\\\\"),
            '"' => out.push_str("\\\""),
            '\n' => out.push_str("\\n"),
            '\r' => {}
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn pt(value: f32) -> String {
    let rounded = (value * 100.0).round() / 100.0;
    format!("{rounded}pt")
}

/// The space between lines, for a line spacing as word processors count it.
/// Lines are set one em high (see the edges of `text` below), and single
/// spacing is 1.2 em from baseline to baseline.
pub(crate) fn leading(spacing: f32) -> String {
    let em = (spacing * 1.2 - 1.0).max(0.0);
    format!("{}em", (em * 1000.0).round() / 1000.0)
}

fn align(a: Align) -> &'static str {
    match a {
        Align::Left | Align::Justified => "left",
        Align::Center => "center",
        Align::Right => "right",
    }
}

/// Small capitals where the font has none of its own: the small letters
/// as capitals at four fifths of the size, the capitals as they are, as the
/// text view makes them.
const MADE_SMALL_CAPS: &str = "show regex(\"\\\\p{Ll}+\"): it => text(size: 0.8em, upper(it))";

/// Whether the font that sets a family has small capitals of its own: the
/// first of the family and its stand-ins that there is a font of. Typst's
/// `smallcaps` takes them from the font, and sets the letters as they are
/// where it has none.
fn own_small_caps(family: &str) -> bool {
    std::iter::once(family.trim())
        .chain(fallbacks(family))
        .find_map(crate::export::typeset::has_small_caps)
        .unwrap_or(false)
}

/// The family that sets a look of a kind: the type of code where it is
/// set as code, else its own, else the text's.
fn family_of<'a>(look: &'a Resolved, format: &'a DocumentFormat) -> &'a str {
    if look.monospace { MONOSPACE } else { look.own_font(format).unwrap_or(&format.font.family) }
}

/// What a look sets of its letters beyond the text's, as the arguments of
/// `set text` that follow others: `, font: (…), fill: rgb("…")`. Nothing
/// where its font and its colour are the text's.
fn letters(look: &Resolved, format: &DocumentFormat) -> String {
    let mut out = String::new();
    if look.monospace {
        let _ = write!(out, ", font: {}", string(MONOSPACE));
    } else if let Some(family) = look.own_font(format) {
        let _ = write!(out, ", font: {}", fonts(family));
    }
    if let Some(colour) = look.own_colour(format) {
        let _ = write!(out, ", fill: rgb(\"#{colour}\")");
    }
    out
}

/// The font of code, and of kinds set as code.
const MONOSPACE: &str = "DejaVu Sans Mono";

/// Content in the case asked for, in a font of the family given: small
/// capitals the font's own where it has them, else made of capitals.
fn cased(case: Case, family: &str, body: &str) -> String {
    match case {
        Case::None => body.to_owned(),
        Case::Upper => format!("upper({body})"),
        Case::Smallcaps if own_small_caps(family) => format!("smallcaps({body})"),
        Case::Smallcaps => format!("{{ {MADE_SMALL_CAPS}; {body} }}"),
    }
}

/// Content set as a look of words says: `smallcaps(body)`, `emph(body)`.
fn worded(look: &Resolved, format: &DocumentFormat, body: &str) -> String {
    let mut out = body.to_owned();
    if look.size > 0.0 {
        out = format!("text(size: {}, {out})", pt(look.size));
    }
    let letters = letters(look, format);
    if !letters.is_empty() {
        out = format!("text({}, {out})", &letters[2..]);
    }
    if look.bold {
        out = format!("strong({out})");
    }
    if look.italic {
        out = format!("emph({out})");
    }
    if look.underline {
        out = format!("underline({out})");
    }
    cased(look.case, family_of(look, format), &out)
}

/// The rule that sets a kind of paragraph as its look says.
fn kind_rule(out: &mut String, id: &str, look: &Resolved, format: &DocumentFormat, body_leading: &str) {
    let _ = writeln!(
        out,
        "#show <gk-kind-{id}>: it => {{
  set text(size: {size}, weight: {weight}, style: {style}{letters})
  set par(first-line-indent: {first}, leading: {leading}, spacing: {leading}, justify: {justify})
  set align({align})
  block(width: 100%, above: {body_leading} + {above}, below: {body_leading} + {below}, inset: (left: {left}, right: {right}), breakable: {breakable}, sticky: {sticky}, {body})
}}",
        size = pt(look.size),
        weight = if look.bold { "\"bold\"" } else { "\"regular\"" },
        style = if look.italic { "\"italic\"" } else { "\"normal\"" },
        letters = letters(look, format),
        first = look.first_line,
        leading = leading(look.line_spacing.max(0.8)),
        justify = look.align == Align::Justified,
        align = align(look.align),
        above = look.space_before,
        below = look.space_after,
        left = look.indent_left,
        right = look.indent_right,
        breakable = !look.keep_with_next,
        sticky = look.keep_with_next,
        body = cased(look.case, family_of(look, format), "it.body"),
    );
}

fn fonts(family: &str) -> String {
    let mut list = vec![family.trim().to_owned()];
    for f in fallbacks(family) {
        if !list.iter().any(|x| x.eq_ignore_ascii_case(f)) {
            list.push(f.to_owned());
        }
    }
    let inner: Vec<String> = list.iter().map(|f| string(f)).collect();
    format!("({},)", inner.join(", "))
}

fn language(tag: Option<&str>) -> (String, Option<String>) {
    let tag = tag.unwrap_or("en").trim();
    let mut parts = tag.split(['-', '_']);
    let lang = parts.next().unwrap_or("en").to_ascii_lowercase();
    let region = parts.find(|p| p.len() == 2).map(|r| r.to_ascii_lowercase());
    let lang = if lang.len() == 2 || lang.len() == 3 { lang } else { "en".into() };
    (lang, region)
}

fn heading_rule(out: &mut String, level: usize, h: &HeadingLevel, format: &DocumentFormat) {
    let look = super::looks::heading(format, level);
    let indent = if h.indent { format.text.indent.to_string() } else { "0pt".into() };
    // A level not numbered under a numbering function is given no number, nor the room after one.
    let number = if format.headings.numbered {
        "if it.numbering != none { let n = counter(heading).display(it.numbering); if n != none { n; h(0.6em) } }; "
    } else {
        ""
    };
    let body = cased(look.case, family_of(&look, format), "it.body");
    let _ = writeln!(
        out,
        "#show heading.where(level: {level}): it => {{
  set text(size: {size}, weight: {weight}, style: {style}{letters})
  set par(first-line-indent: 0pt, leading: {leading}, justify: {justify})
  set align({align})
  block(above: {above}, below: {below} + {extra}, sticky: true, inset: (left: {indent}), {{ {number}{body} }})
}}",
        size = pt(look.size),
        weight = if look.bold { "\"bold\"" } else { "\"regular\"" },
        style = if look.italic { "\"italic\"" } else { "\"normal\"" },
        letters = letters(&look, format),
        leading = leading(look.line_spacing),
        justify = look.align == Align::Justified,
        align = align(look.align),
        above = look.space_before,
        below = look.space_after,
        // A word processor puts the room that wide line spacing asks for above
        // each line: so the text below a heading stands further from it than
        // the space after the heading alone.
        extra = pt(((format.text.line_spacing - 1.0) * 1.2 * format.font.size).max(0.0)),
        body = if look.underline { format!("underline({body})") } else { body },
    );
}

/// How Typst numbers the headings (ADR 0058): "1.1" where every level is
/// numbered in arabic, as before; a function where the levels differ, which
/// numbers a heading by the numbered levels above it and its own, from the
/// nearest level counted on through the document (ADR 0078), and gives none
/// where its own level is not numbered; nothing where nothing is.
fn heading_numbering(f: &DocumentFormat) -> String {
    let numbering = f.headings.resolved_numbering();
    if f.headings.plain_numbering() {
        return "#set heading(numbering: \"1.1\")".into();
    }
    if numbering.iter().all(Option::is_none) {
        return String::new();
    }
    let styles: Vec<String> =
        numbering.iter().map(|s| s.map(|s| string(number_pattern(s))).unwrap_or_else(|| "none".into())).collect();
    let through = f.headings.through();
    let through: Vec<&str> =
        (0..numbering.len()).map(|i| if counted_through(&through, i) { "true" } else { "false" }).collect();
    format!(
        "#set heading(numbering: (..nums) => {{
  let styles = ({},)
  let through = ({},)
  let at(a, i) = a.at(calc.min(i, a.len() - 1))
  let n = nums.pos()
  let own = n.len() - 1
  if at(styles, own) == none {{ return none }}
  let from = range(own + 1).rev().find(i => at(through, i))
  if from == none {{ from = 0 }}
  n.enumerate().filter(((i, x)) => i >= from and at(styles, i) != none).map(((i, x)) => numbering(at(styles, i), x)).join(\".\")
}})",
        styles.join(", "),
        through.join(", ")
    )
}

/// The count of the levels counted on through the document (ADR 0078).
/// Typst's heading counter begins every level anew under a heading of a
/// level above it, and a heading reads that counter where it stands, before
/// anything its own show rule could put there, as do its entry in the
/// contents and the references to it. So each such level has a counter of
/// its own, stepped at each of its headings; and each heading of a level
/// above it puts that count back into the heading counter after itself, so
/// that the next heading of the level counts on from it. The rules stand
/// after those of the look, which Typst applies last.
fn through_rules(f: &DocumentFormat) -> String {
    let through = f.headings.through();
    let levels: Vec<usize> = (1..=6).filter(|l| counted_through(&through, l - 1)).collect();
    if levels.is_empty() || !f.headings.numbered {
        return String::new();
    }
    let mut out = String::new();
    for l in &levels {
        let _ = writeln!(out, "#let gk-through-{l} = counter(\"gk-through-{l}\")");
    }
    for level in 1..=6 {
        let steps: String =
            levels.iter().filter(|l| **l == level).map(|l| format!("  gk-through-{l}.step()\n")).collect();
        let restores: String = levels
            .iter()
            .filter(|l| **l > level)
            .map(|l| {
                format!(
                    "  context {{ let t = gk-through-{l}.get().first(); counter(heading).update((..n) => (n.pos() + (0,) * {l}).slice(0, {}) + (t,)) }}\n",
                    l - 1
                )
            })
            .collect();
        if steps.is_empty() && restores.is_empty() {
            continue;
        }
        let _ = writeln!(out, "#show heading.where(level: {level}): it => {{\n{steps}  it\n{restores}}}");
    }
    out
}

/// The pattern of Typst's `numbering` for a style of numbers.
pub fn number_pattern(style: NumberStyle) -> &'static str {
    match style {
        NumberStyle::Arabic => "1",
        NumberStyle::Roman => "I",
        NumberStyle::RomanLower => "i",
        NumberStyle::Letters => "A",
        NumberStyle::LettersLower => "a",
    }
}

/// An item of a margin as Typst content, or None where it stands for nothing.
pub(crate) fn margin_item(item: &Item, look: &Resolved, format: &DocumentFormat, p: &Particulars) -> Option<String> {
    Some(match item {
        Item::PageNumber => format!("counter(page).display({})", string(number_pattern(format.page.numbering))),
        // The heading of the first level the page is in: one that begins on
        // the page, else the last before it.
        Item::Chapter => format!(
            "{{ let here = here(); let on = query(heading.where(level: 1).after(here)).filter(h => h.location().page() == here.page()); \
             let before = query(heading.where(level: 1).before(here)); \
             if on.len() > 0 {{ {} }} else if before.len() > 0 {{ {} }} }}",
            cased(look.case, family_of(look, format), "on.first().body"),
            cased(look.case, family_of(look, format), "before.last().body"),
        ),
        _ => cased(look.case, family_of(look, format), &format!("text({})", string(&p.words(item, format)?))),
    })
}

/// The three places of a margin as a row of Typst: None where all are empty.
fn margin_grid(sides: &Sides, m: &Margin, format: &DocumentFormat, p: &Particulars) -> Option<String> {
    let look = super::looks::margin(format, m);
    let place =
        |items: &[Item]| -> Vec<String> { items.iter().filter_map(|i| margin_item(i, &look, format, p)).collect() };
    let places = [place(&sides.left), place(&sides.center), place(&sides.right)];
    if places.iter().all(Vec::is_empty) {
        return None;
    }
    let cell = |items: &Vec<String>, a: &str| match items.len() {
        0 => "[]".to_owned(),
        1 => format!("align({a}, {})", items[0]),
        // Items that stand for nothing (a chapter before the first) leave no separator behind.
        _ => format!(
            "align({a}, {{ let items = ({},).filter(i => i != none); items.join(text({})) }})",
            items.join(", "),
            string(&m.separator)
        ),
    };
    // With nothing in the middle, the sides may take all the width they need.
    Some(if places[1].is_empty() {
        format!(
            "grid(columns: (1fr, auto), column-gutter: 2em, {}, {})",
            cell(&places[0], "left"),
            cell(&places[2], "right")
        )
    } else {
        format!(
            "grid(columns: (1fr, auto, 1fr), column-gutter: 1em, {}, {}, {})",
            cell(&places[0], "left"),
            cell(&places[1], "center"),
            cell(&places[2], "right")
        )
    })
}

/// The header or the footer as Typst (ADR 0057): None where it is not shown
/// or nothing stands in it. Nothing stands in it on the first page where it
/// is not to, on the openers where it is not to, and on the blank pages put
/// in before a right-hand page; left pages take their own places where it
/// alternates.
fn margin(m: &Margin, format: &DocumentFormat, p: &Particulars) -> Option<String> {
    if !m.is_visible() {
        return None;
    }
    let odd = margin_grid(&m.places, m, format, p);
    let even = if m.alternate { margin_grid(m.even_places(), m, format, p) } else { odd.clone() };
    if odd.is_none() && even.is_none() {
        return None;
    }
    let body = if odd == even {
        odd.unwrap_or_else(|| "none".into())
    } else {
        format!(
            "if calc.even(at) {{ {} }} else {{ {} }}",
            even.as_deref().unwrap_or("none"),
            odd.as_deref().unwrap_or("none")
        )
    };
    let mut skip = vec!["gk-blank(at)".to_owned()];
    if !m.first_page {
        skip.push("at == 1".into());
    }
    if !m.openers {
        skip.push("gk-on(<gk-opener>, at)".into());
    }
    let look = super::looks::margin(format, m);
    Some(format!(
        "context {{
    let at = here().page()
    if {skip} {{ none }} else {{
      set text(size: {size}{bold}{italic}{letters})
      set par(first-line-indent: 0pt, leading: {leading}, justify: false)
      {body}
    }}
  }}",
        skip = skip.join(" or "),
        size = pt(look.size),
        bold = if look.bold { ", weight: \"bold\"" } else { "" },
        italic = if look.italic { ", style: \"italic\"" } else { "" },
        letters = letters(&look, format),
        leading = leading(1.0),
    ))
}

/// What marks the pages where something begins (ADR 0057): the opener after
/// the break of a page, and the mark before a break to a right-hand page,
/// from which a blank left page is known. The header and the footer ask
/// these of every page.
pub const OPENER: &str = "#metadata(\"opener\") <gk-opener>";
/// Before the break to a right-hand page.
pub const BEFORE_RIGHT: &str = "#metadata(\"right\") <gk-before-right>";

/// How a reference mark is set (ADR 0039): raised in the line, or in the
/// margin at the right of its line, found from where the mark stands on the
/// page, and taking no room in the line; the empty box before it makes
/// Typst lay out a line break just before the mark first, as `gk-beside`.
fn refmark_rule(f: &DocumentFormat) -> String {
    match f.text.refmarks {
        RefMarks::Raised => "#let gk-refmark(label) = super(typographic: false, label)".to_owned(),
        RefMarks::Margin => format!(
            "#let gk-refmark(label) = {{ box[]; context {{
  let x = here().position().x
  box(width: 0pt, place(left + bottom, dx: page.width - {right} - x + 0.8em,
    text(size: 0.75em, fill: luma(30%), bottom-edge: \"baseline\", hyphenate: false, label)))
}} }}",
            right = f.page.margin_right,
        ),
    }
}

/// The opening of the document: everything up to where the text begins.
pub fn preamble(format: &DocumentFormat, p: &Particulars) -> String {
    let mut out = opening(format, p);
    out.push_str(&page(format, p));
    out.push_str(&rules(format, p));
    out
}

/// What the document says once, whatever its elements set: what it is,
/// and what the header and the footer ask of the pages.
pub fn opening(format: &DocumentFormat, p: &Particulars) -> String {
    let mut out = String::new();
    let f = format;
    let _ = writeln!(out, "// Made by Glaukopis from the format “{}”.", f.name.replace('\n', " "));
    let authors: Vec<String> =
        if f.title.anonymous { Vec::new() } else { p.authors.iter().map(|a| string(a)).collect() };
    let _ = writeln!(
        out,
        "#set document(title: {}, author: ({}))",
        string(&p.title),
        authors.iter().map(|a| format!("{a},")).collect::<String>()
    );
    // Where something begins, and the blank pages before a right-hand page:
    // the header and the footer ask of each page.
    let _ = writeln!(
        out,
        "#let gk-on(label, p) = query(label).any(o => o.location().page() == p)
#let gk-blank(p) = gk-on(<gk-before-right>, p - 1) and gk-on(<gk-opener>, p + 1) and not gk-on(<gk-opener>, p)"
    );
    // A page of frames (ADR 0153 and its addendum of 2026-12-08). The core
    // tells Typst the frames as they are split, each with what it holds
    // (`export::arranged`), and Typst gives each its room: the page divided
    // by the shares, a share of nought being what the part needs.
    //
    // The notes of a frame that does not run on stand at its foot, numbered
    // on with the others, since it has no foot of a page of its own.
    let _ = writeln!(
        out,
        "#let gk-frame-notes = state(\"gk-frame-notes\", ())
#let gk-note(body) = {{
  counter(footnote).step()
  context {{
    let n = counter(footnote).get().first()
    super(numbering(footnote.numbering, n))
    gk-frame-notes.update(a => a + ((n, body),))
  }}
}}
#let gk-frame-foot = context {{
  let notes = gk-frame-notes.get()
  if notes.len() > 0 {{
    v(0.5em)
    line(length: 30%, stroke: 0.5pt)
    for (n, b) in notes {{ block(above: 0.4em, text(size: 0.8em)[#super(numbering(footnote.numbering, n)) #b]) }}
  }}
}}"
    );
    // The room of each frame: how wide a part is of itself (`gk-wide`), the
    // sizes of the parts of a split (`gk-parts`), and how high a frame is of
    // itself at a width, nothing in it made to fit (`gk-high`).
    let _ = writeln!(
        out,
        "#let gk-wide(node) = if \"body\" in node {{ measure((node.body)(none)).width }} else {{ 0pt }}
#let gk-parts(shares, total, gap, needs) = {{
  let own = shares.enumerate().map(((i, s)) => if s == 0 {{ needs(i) }} else {{ 0pt }})
  let rest = calc.max(0pt, total - gap * (shares.len() - 1) - own.sum(default: 0pt))
  let all = shares.sum(default: 0)
  shares.enumerate().map(((i, s)) => if s == 0 {{ own.at(i) }} else {{ rest * s / all }})
}}
#let gk-high(node, w, gap) = {{
  if \"body\" in node {{ measure(block(width: w, (node.body)(none))).height }}
  else if node.split == \"down\" {{ node.parts.map(p => gk-high(p, w, gap)).sum(default: 0pt) + gap * (node.parts.len() - 1) }}
  else {{
    let ws = gk-parts(node.shares, w, gap, i => gk-wide(node.parts.at(i)))
    calc.max(0pt, ..node.parts.zip(ws).map(((p, pw)) => gk-high(p, pw, gap)))
  }}
}}"
    );
    // What a frame holds is written as what the room of its pictures gives
    // (`gk-room`), so that it can be tried: its pictures are made no higher
    // than lets all of it stand in the frame's room, down to a quarter of
    // the room, where that can be (`gk-fitted`, which says whether it did).
    let _ = writeln!(
        out,
        "#let gk-fitted(given, w, h) = {{
  let tall(c) = measure(block(width: w, given(c))).height
  let t = tall(h)
  if t <= h {{ return (given(h), true) }}
  let least = h / 4
  let c = h - (t - h) - 0.1pt
  if c >= least and tall(c) <= h {{ return (given(c), true) }}
  if tall(least) > h {{ return (given(h), false) }}
  let (lo, hi) = (least, calc.max(least, calc.min(c, h)))
  for _ in range(6) {{
    let mid = (lo + hi) / 2
    if tall(mid) <= h {{ lo = mid }} else {{ hi = mid }}
  }}
  (given(lo), true)
}}"
    );
    // A frame in its room (`gk-frame`). One that runs on grows with what it
    // holds, its pictures fitted to its room first. One that does not is the
    // room it was given: what it holds stands at its top, in its middle or
    // at its foot, is cut at its foot where it does not fit, or is made
    // smaller until it fits, down to its smallest share, by halving; where it
    // did not fit, the element is told by a mark. A split is a grid of its
    // parts (`gk-lay`); a page is the room it has, or grows where its frames
    // run on, and a page of the whole page is a page of its own (`gk-page`).
    let _ = writeln!(
        out,
        "#let gk-frame(node, w, h, grows) = {{
  let too-much = if grows {{ \"runs-on\" }} else {{ node.too-much }}
  let given = node.body
  if too-much == \"runs-on\" {{
    block(width: w, if node.pictures {{ gk-fitted(given, w, h).first() }} else {{ given(none) }})
  }} else {{
    let whole(c) = {{ gk-frame-notes.update(()); given(c); gk-frame-foot }}
    let (body, fits) = if node.pictures {{ gk-fitted(whole, w, h) }} else {{ (whole(h), measure(block(width: w, whole(h))).height <= h) }}
    let fits-at(s) = measure(block(width: w / s, body)).height * s <= h
    let at = if node.stands == \"middle\" {{ horizon }} else if node.stands == \"foot\" {{ bottom }} else {{ top }}
    if fits {{
      block(width: w, height: h, align(at, body))
    }} else if too-much == \"smaller\" and fits-at(node.smallest) {{
      let (lo, hi) = (node.smallest, 1.0)
      for _ in range(8) {{
        let mid = (lo + hi) / 2
        if fits-at(mid) {{ lo = mid }} else {{ hi = mid }}
      }}
      block(width: w, height: h, align(at, scale(lo * 100%, origin: top + left, reflow: true, block(width: w / lo, body))))
    }} else {{
      [#metadata(node.element) <{TOO_MUCH}>]
      block(width: w, height: h, clip: true, body)
    }}
  }}
}}
#let gk-lay(node, w, h, gap, grows) = {{
  if \"body\" in node {{ return gk-frame(node, w, h, grows) }}
  let down = node.split == \"down\"
  let ws = if down {{ (w,) }} else {{ gk-parts(node.shares, w, gap, i => gk-wide(node.parts.at(i))) }}
  let hs = if down {{ gk-parts(node.shares, h, gap, i => gk-high(node.parts.at(i), w, gap)) }} else {{ (h,) }}
  let cells = node.parts.enumerate().map(((i, p)) => gk-lay(p, if down {{ w }} else {{ ws.at(i) }}, if down {{ hs.at(i) }} else {{ h }}, gap, grows))
  grid(columns: ws, rows: if grows {{ (auto,) * hs.len() }} else {{ hs }}, gutter: gap, ..cells)
}}
#let gk-page(gap, grows, whole, node) = {{
  let all = layout(room => {{
    let (w, h) = (room.width, room.height)
    if grows and not whole {{ gk-lay(node, w, h, gap, true) }}
    else {{ block(width: w, height: h, breakable: false, gk-lay(node, w, h, gap, false)) }}
  }})
  if whole {{ page(margin: 0pt, header: none, footer: none, all) }} else {{ all }}
}}"
    );
    // A picture is never higher than the room it stands in, kept to its
    // shape (ADR 0153): the room it is told, in a frame of a page, else the
    // room Typst gives it.
    let _ = writeln!(
        out,
        "#let gk-picture(path, cap: none, ..said) = box(layout(room => {{
  let high = if cap == none {{ room.height }} else {{ cap }}
  let picture = image(path, ..said)
  if high > 0pt and measure(picture, width: room.width).height > high {{
    let named = said.named()
    let _ = named.remove(\"width\", default: none)
    image(path, ..named, height: high)
  }} else {{ picture }}
}}))"
    );
    out
}

/// The page: its size, its margins, its header and footer. A
/// `#set page` begins a new page where it stands in the text.
pub fn page(format: &DocumentFormat, p: &Particulars) -> String {
    let mut out = String::new();
    let f = format;
    let paper = match f.page.size.to_ascii_lowercase().as_str() {
        "a4" => "paper: \"a4\"".to_owned(),
        "a5" => "paper: \"a5\"".to_owned(),
        "b5" => "paper: \"iso-b5\"".to_owned(),
        "letter" | "us-letter" => "paper: \"us-letter\"".to_owned(),
        "legal" | "us-legal" => "paper: \"us-legal\"".to_owned(),
        _ => {
            let (w, h) = f.page.dimensions();
            format!("width: {}, height: {}", pt(w), pt(h))
        }
    };
    let header = margin(&f.header, f, p);
    let footer = margin(&f.footer, f, p);
    let _ = writeln!(
        out,
        "#set page(
  {paper},
  margin: (top: {top}, bottom: {bottom}, left: {left}, right: {right}),
  numbering: none,
  header: {header},
  footer: {footer},
)",
        top = f.page.margin_top,
        bottom = f.page.margin_bottom,
        left = f.page.margin_left,
        right = f.page.margin_right,
        header = header.as_deref().unwrap_or("none"),
        footer = footer.as_deref().unwrap_or("none"),
    );
    out
}

/// Whether two layouts set the pages otherwise: their size, margins and
/// arrangement, their header and footer. Where they do, the stretch of one
/// begins on a new page (ADR 0059).
pub fn pages_differ(a: &DocumentFormat, b: &DocumentFormat) -> bool {
    let of = |f: &DocumentFormat| {
        let mut page = serde_json::to_value(&f.page).unwrap_or_default();
        // Whether the count begins anew is said where a stretch begins, not of the page.
        if let Some(o) = page.as_object_mut() {
            o.remove("restart");
        }
        (page, serde_json::to_value(&f.header).ok(), serde_json::to_value(&f.footer).ok())
    };
    of(a) != of(b)
}

/// Where the stretch of an element with a look of its own begins or ends
/// (ADR 0059): the rules of the layout it comes to, and where the pages
/// differ, or the count begins anew, a new page set as that layout has it.
/// `entering` says it is the stretch's beginning, where the count of the
/// pages may begin anew; at its end the enclosing look's count goes on.
pub fn switch(from: &DocumentFormat, to: &DocumentFormat, p: &Particulars, entering: bool) -> String {
    let mut out = String::new();
    let restart = entering && to.page.restart;
    if pages_differ(from, to) || restart {
        out.push_str("#pagebreak(weak: true)\n");
        if pages_differ(from, to) {
            out.push_str(&page(to, p));
        }
        if restart {
            out.push_str("#counter(page).update(1)\n");
        }
    }
    out.push_str(&rules(to, p));
    out
}

/// How the text is set: the type, the paragraphs, the headings, the kinds,
/// the notes, the figures, the parts and the title; all the rest of the
/// opening, which the stretch of an element with a look of its own sets
/// again (ADR 0059).
pub fn rules(format: &DocumentFormat, p: &Particulars) -> String {
    let mut out = String::new();
    let f = format;
    let (lang, region) = language(p.language.as_deref());
    let body_leading = leading(f.text.line_spacing);
    let justify = f.text.align == Align::Justified;

    // The text.
    let _ = writeln!(
        out,
        "#set text(
  font: {fonts},
  size: {size},
  lang: {lang},{region}
  hyphenate: {hyphenate},{fill}
  top-edge: 0.8em,
  bottom-edge: -0.2em,
)
#set smartquote(enabled: false)",
        fonts = fonts(&f.font.family),
        size = pt(f.font.size),
        lang = string(&lang),
        region = region.map(|r| format!("\n  region: {},", string(&r))).unwrap_or_default(),
        hyphenate = f.text.hyphenate,
        fill = f.font.colour.as_deref().map(|c| format!("\n  fill: rgb({}),", string(c))).unwrap_or_default(),
    );
    // The small capitals of the text, of the marks and the kinds of words,
    // made of capitals where the font has none of its own, as the rules here
    // make theirs (`cased`).
    if !own_small_caps(&f.font.family) {
        let _ = writeln!(out, "#show smallcaps: it => {{ {MADE_SMALL_CAPS}; it.body }}");
    }
    // The indent of the first line and the space between paragraphs, both as said, either nought.
    let indent = format!("(amount: {}, all: {})", f.text.indent, f.text.indent_first);
    let spacing = format!("{body_leading} + {}", f.text.space_between);
    let _ = writeln!(
        out,
        "#set par(leading: {body_leading}, spacing: {spacing}, first-line-indent: {indent}, justify: {justify})"
    );
    if f.line_numbers {
        let _ = writeln!(out, "#set par.line(numbering: \"1\")");
    }
    let _ = writeln!(out, "#set list(indent: 1em)\n#set enum(indent: 1em)\n#set terms(hanging-indent: 1.5em)");
    out.push_str(LISTS_TO_TICK);

    // Headings.
    let _ = writeln!(out, "{}", heading_numbering(f));
    for level in 1..=6 {
        heading_rule(&mut out, level, &f.heading(level), f);
    }
    let _ = write!(out, "{}", through_rules(f));

    // Quotations set off from the text: as the part of quotations has them,
    // with what the format says of the kind Quotation over it.
    let quote = kinds::resolve(f, "quote", &[]);
    let said = f.kinds.get("quote");
    let spacing = said.and_then(|l| l.line_spacing).unwrap_or(f.quote.line_spacing);
    let quote_leading = if spacing > 0.0 { leading(spacing) } else { body_leading.clone() };
    let size = said.and_then(|l| l.size).unwrap_or(f.quote.size);
    let _ = writeln!(
        out,
        "#show quote.where(block: true): it => {{
  set text({size}style: {style}{weight}{letters})
  set par(leading: {quote_leading}, spacing: {quote_leading}, first-line-indent: 0pt)
  block(width: 100%, inset: (left: {left}, right: {right}), above: {gap}, below: {gap}, it.body)
}}",
        size = if size > 0.0 { format!("size: {}, ", pt(size)) } else { String::new() },
        style = if quote.italic { "\"italic\"" } else { "\"normal\"" },
        weight = if quote.bold { ", weight: \"bold\"" } else { "" },
        letters = letters(&quote, f),
        left = quote.indent_left,
        right = quote.indent_right,
        gap = format!("{body_leading} + 0.6em"),
    );

    // Notes at the foot of the page: those of the format, or single ones in a
    // format that has its notes at the end.
    if p.lettered_footnotes {
        let _ = writeln!(out, "#set footnote(numbering: \"a\")");
    }
    let notes = super::looks::notes(f);
    if f.notes.kind == NoteKind::Footnotes || p.lettered_footnotes {
        let _ = writeln!(
            out,
            "#set footnote.entry(gap: 0.5em, separator: line(length: 30%, stroke: 0.5pt))
#show footnote.entry: set text(size: {size}{letters})
#show footnote.entry: set par(leading: {leading}, spacing: {leading}, first-line-indent: 0pt, justify: {justify})",
            size = pt(notes.size),
            letters = letters(&notes, f),
            leading = leading(notes.line_spacing),
            justify = notes.align == Align::Justified,
        );
    }
    // Notes at the end are made into text before Typst sees them; their form:
    let _ = writeln!(
        out,
        "#show <gk-notes>: it => {{
  set text(size: {size}{letters})
  set par(leading: {leading}, spacing: {leading} + 0.3em, first-line-indent: 0pt, hanging-indent: 1.6em)
  it
}}",
        size = pt(notes.size),
        letters = letters(&notes, f),
        leading = leading(notes.line_spacing),
    );

    // The bibliography.
    let bibliography = super::looks::bibliography(f);
    let bib_leading = f.bibliography.look.line_spacing.map(leading).unwrap_or_else(|| body_leading.clone());
    let _ = writeln!(
        out,
        "#show <refs>: it => {{
  set text({size}hyphenate: false{letters})
  set par(leading: {bib_leading}, spacing: {bib_leading} + {entry}, first-line-indent: 0pt, hanging-indent: {hanging}, justify: false)
  it
}}",
        size = f.bibliography.look.size.map(|size| format!("size: {}, ", pt(size))).unwrap_or_default(),
        letters = letters(&bibliography, f),
        entry = f.bibliography.entry_spacing,
        hanging = f.bibliography.hanging_indent,
    );

    // Figures: a picture with what is said of it, put together before Typst sees it.
    // A figure stands where it is put; what is said of it is set as the format says.
    for side in ["left", "center", "right"] {
        let _ = writeln!(
            out,
            "#show <gk-figure-{side}>: it => {{
  set par(first-line-indent: 0pt, justify: false)
  set align({side})
  block(width: 100%, above: {body_leading} + 1.2em, below: {body_leading} + 1.2em, breakable: false, it.body)
}}
#show <gk-table-{side}>: it => {{
  set par(first-line-indent: 0pt, justify: false)
  show figure: set align({side})
  block(width: 100%, above: {body_leading} + 1.2em, below: {body_leading} + 1.2em, it.body)
}}"
        );
    }
    // Within a row, or with the text flowing around it, it fills the room it is given.
    let _ = writeln!(
        out,
        "#show <gk-figure-within>: it => {{
  set par(first-line-indent: 0pt, justify: false)
  set align(center)
  block(width: 100%, above: 0pt, below: 0pt, it.body)
}}
#show <gk-table-within>: it => {{
  set par(first-line-indent: 0pt, justify: false)
  show figure: set align(center)
  block(width: 100%, above: 0pt, below: 0pt, it.body)
}}
#show <gk-within>: it => {{
  set par(first-line-indent: 0pt, justify: false)
  show figure: set align(center)
  block(width: 100%, above: 0pt, below: 0pt, it.body)
}}"
    );
    for (name, c) in [("figure", f.figures.captioned()), ("table", f.tables.captioned())] {
        let look = super::looks::caption(f, name == "table");
        let leading_of_caption = match c.caption.line_spacing {
            Some(spacing) => leading(spacing),
            None => body_leading.clone(),
        };
        // What stands at a side has what is said of it at that side.
        for (at, to) in [("", look.align), ("-left", Align::Left), ("-right", Align::Right)] {
            let _ = writeln!(
                out,
                "#show <gk-{name}-caption{at}>: it => {{
  set text({size}hyphenate: false{letters})
  set par(leading: {leading_of_caption}, spacing: {leading_of_caption}, first-line-indent: 0pt, justify: {justify})
  set align({to})
  block(width: 100%, above: 0.9em, below: 0.9em, sticky: {sticky}, it.body)
}}",
                sticky = c.caption_position == super::CaptionPosition::Above,
                size = c.caption.size.map(|size| format!("size: {}, ", pt(size))).unwrap_or_default(),
                letters = letters(&look, f),
                justify = to == Align::Justified,
                to = align(to),
            );
        }
    }

    // Tables. Each is written as a figure, set in the middle; here it
    // is the table alone, which stands where it is put.
    let t = &f.tables;
    let line = "0.7pt";
    let (stroke, frame, under) = match t.rules {
        Rules::Horizontal => ("none", format!("(top: {line}, bottom: {line})"), "0.5pt"),
        Rules::Grid => ("0.5pt", "none".to_owned(), "0.5pt"),
        Rules::None => ("none", "none".to_owned(), "none"),
    };
    let table_leading = if t.line_spacing > 0.0 { leading(t.line_spacing) } else { body_leading.clone() };
    let _ = writeln!(
        out,
        "#set table(stroke: {stroke}, inset: (x: 0.6em, y: 0.42em))
#set table.hline(stroke: {under})
#show figure.where(kind: table): it => if it.body.has(\"body\") {{ it.body.body }} else {{ it.body }}
#show table: it => {{
  set text({size}hyphenate: false)
  set par(leading: {table_leading}, spacing: {table_leading}, first-line-indent: 0pt, justify: false)
  block(stroke: {frame}, it)
}}",
        size = if t.size > 0.0 { format!("size: {}, ", pt(t.size)) } else { String::new() },
    );

    // Things that stand beside each other: each line of them on its foot or
    // its head, as it is said of the line.
    let _ = writeln!(
        out,
        "#let gk-row(n, feet, ..cells) = block(
  width: 100%, above: {body_leading} + 1.2em, below: {body_leading} + 1.2em, breakable: false,
  grid(
    columns: (1fr,) * n, column-gutter: 4%, row-gutter: 0.5em,
    ..cells.pos().enumerate().map(((i, cell)) => grid.cell(align: center + feet.at(calc.quo(i, n)), cell)),
  ),
)"
    );
    if p.flows {
        out.push_str(AROUND);
        let _ = writeln!(
            out,
            "#let gk-around(side, width, fixed, body) = layout(size => wrap-content(
  align: top + side,
  size: size,
  column-gutter: 1.2em,
  box(width: size.width * width, inset: (top: 0.35em, bottom: 0.5em), fixed),
  body,
))"
        );
    }

    // What stands beside a paragraph (ADR 0040): its number, small and
    // faint, and words given in the margin, in italics besides. `gk-beside`
    // places them from where a paragraph begins, in the margin of the page
    // on the side asked for, taking no room in the line. The empty box
    // before the placement makes Typst lay out a line break that comes
    // just before it first: asked before that, the position is the end of
    // the line above, and a number on a later line of a paragraph falls
    // off the page. The lines of a verse place theirs from the edge of the
    // verse (`gk-at`), so that the numbers of texts side by side stand
    // beside their own columns. Each is placed `gap` from the text, from
    // the edge the paragraphs share to its near edge: the layout's length
    // for the numbers or for the annotations (ADR 0076), the same on every
    // line, whether or not it shows its number, so that the annotations
    // stand in a column. At the left a box of 4 em, aligned right, holds
    // what is placed; at the right a box as wide as the margin leaves past
    // the length, so that long words wrap within it. `gk-after` sets a line in by
    // the room of the line before it and an em, measuring and not setting its
    // words, where the line begins where that one ended (ADR 0067).
    let _ = writeln!(
        out,
        "#let gk-number(n) = text(size: 0.8em, fill: luma(45%), hyphenate: false, n)
#let gk-margin(words) = text(size: 0.8em, fill: luma(45%), style: \"italic\", hyphenate: false, words)
#let gk-room(gap) = calc.max(({right} - gap - 0.8em).to-absolute(), 2em.to-absolute())
#let gk-at(side, inset, gap, body) = if side == \"left\" {{
  place(left + horizon, dx: -inset - gap - 4em, box(width: 4em, align(right, body)))
}} else {{
  context place(left + horizon, dx: 100% + gap, box(width: gk-room(gap), body))
}}
#let gk-after(prev) = context h(measure(prev).width + 1em)
#let gk-beside(side, gap, body) = {{ box[]; context {{
  let x = here().position().x
  if side == \"left\" {{
    box(width: 0pt, place(left + horizon, dx: {left} - x - gap - 4em, box(width: 4em, align(right, body))))
  }} else {{
    box(width: 0pt, place(left + horizon, dx: page.width - {right} - x + gap, box(width: gk-room(gap), body)))
  }}
}} }}",
        left = f.page.margin_left,
        right = f.page.margin_right,
    );

    // Lines of verse: each a line, standing in as far as the look of a line
    // says, with the number it shows beside it, as the converter has counted
    // them (`document/numbers.rs`), and words given in the margin on the
    // side the layout says, across from the numbers unless it says
    // otherwise, and outside the number where they share a side; speakers
    // and stage directions as their kinds look. And texts side by side.
    let line = kinds::resolve(f, "line", &p.own_kinds);
    let mut speaker_look = kinds::resolve(f, "speaker", &p.own_kinds);
    let mut direction_look = kinds::resolve(f, "direction", &p.own_kinds);
    // Within a verse the speaker and the direction are set as words of the
    // line: a size that is the text's is not said.
    for look in [&mut speaker_look, &mut direction_look] {
        if (look.size - f.font.size).abs() < 0.01 {
            look.size = 0.0;
        }
    }
    let speaker = worded(&speaker_look, f, "body");
    let direction = worded(&direction_look, f, "body");
    let _ = writeln!(
        out,
        "#let gk-verse(body) = block(width: 100%, above: {body_leading} + 0.6em, below: {body_leading} + 0.6em, inset: (left: {inset}), body)
#let gk-line(kind, indent, after: none, n: none, margin: none, side: \"left\", body) = {{
  let notes = {notes}
  let gap = if side == \"left\" {{ {annotations_left} }} else {{ {annotations_right} }}
  if kind == \"speaker\" {{
    block(width: 100%, above: {speaker_above}, below: {speaker_below}, breakable: false, {{
      if n != none {{ gk-at(side, {inset}, {numbers_gap}, gk-number(n)) }}
      if margin != none {{ gk-at(notes, {inset}, gap, gk-margin(margin)) }}
      {speaker}
    }})
  }} else if kind == \"direction\" {{
    block(width: 100%, above: {direction_above}, below: {direction_below}, breakable: false, {{
      if n != none {{ gk-at(side, {inset}, {numbers_gap}, gk-number(n)) }}
      if margin != none {{ gk-at(notes, {inset}, gap, gk-margin(margin)) }}
      {direction}
    }})
  }} else {{
    block(width: 100%, above: 0pt, below: 0pt, breakable: false, inset: (left: indent * {step}), {{
      if n != none {{ gk-at(side, {inset} + indent * {step}, {numbers_gap}, gk-number(n)) }}
      if margin != none {{ gk-at(notes, {inset} + indent * {step}, gap, gk-margin(margin)) }}
      if after != none {{ gk-after(after) }}
      body
    }})
  }}
}}
{refmark}",
        notes = match f.verse.annotations {
            Some(side) => format!("\"{}\"", side.name()),
            None => "if side == \"left\" { \"right\" } else { \"left\" }".to_owned(),
        },
        inset = line.indent_left,
        step = f.text.indent_step,
        // The lengths by the side the numbers of a line stand on: the annotations' default is where they stand.
        numbers_gap = f.verse.numbers_gap(),
        annotations_left = f.verse.annotations_gap(crate::document::Side::Left),
        annotations_right = f.verse.annotations_gap(crate::document::Side::Right),
        speaker_above = speaker_look.space_before,
        speaker_below = speaker_look.space_after,
        direction_above = direction_look.space_before,
        direction_below = direction_look.space_after,
        refmark = refmark_rule(f),
    );
    let _ = writeln!(
        out,
        "#let gk-parallel(left, right) = block(width: 100%, above: {body_leading} + 0.6em, below: {body_leading} + 0.6em,
  grid(columns: (1fr, 1fr), column-gutter: 2em, left, right))"
    );

    // The kinds of paragraph, each as its look says: those that come with
    // the application, among them the parts of a script, and the writer's
    // own. Code is written as a raw block. See `kinds.rs`.
    for (id, info) in kinds::styled(f, &p.own_kinds) {
        if info.family != Family::Paragraph || id == "code" {
            continue;
        }
        kind_rule(&mut out, &crate::document::pandoc::label(&id), &info.look, f, &body_leading);
    }
    let code = kinds::resolve(f, "code", &p.own_kinds);
    let _ = writeln!(
        out,
        "#show raw.where(block: true): it => {{
  set text(size: {size}{fill})
  set par(first-line-indent: 0pt, leading: {leading}, justify: false)
  block(width: 100%, above: {body_leading} + {above}, below: {body_leading} + {below}, inset: (left: {left}, right: {right}), it)
}}",
        size = pt(if code.size > 0.0 { code.size } else { f.font.size }),
        fill = code.own_colour(f).map(|c| format!(", fill: rgb(\"#{c}\")")).unwrap_or_default(),
        leading = leading(code.line_spacing.max(0.8)),
        above = code.space_before,
        below = code.space_after,
        left = code.indent_left,
        right = code.indent_right,
    );

    // Equations on a line of their own, with room about them.
    let _ = writeln!(
        out,
        "#show math.equation.where(block: true): set block(above: {body_leading} + 0.8em, below: {body_leading} + 0.8em)"
    );
    // Mathematics in a font made for it: the first that is installed.
    let math: Vec<String> = MATH_FONTS.iter().map(|f| string(f)).collect();
    let _ = writeln!(out, "#show math.equation: set text(font: ({},))", math.join(", "));

    // The parts of a document (ADR 0038), each a show rule on its label
    // (`<gk-part-ID>`), as its look under the format says. A page of its own
    // begins a quarter of the way down; the breaks of the page stand around
    // the block, written by the converter.
    for (id, info) in crate::templates::kinds::styled(f) {
        let look = &info.look.look;
        let _ = writeln!(
            out,
            "#show <gk-part-{id}>: it => {{
  set text(size: {size}, style: {style}{bold}{letters})
  set par(first-line-indent: 0pt, justify: {justify})
  set align({align})
  {down}block(width: 100%, it.body)
}}",
            id = crate::document::pandoc::label(&id),
            size = pt(look.size),
            style = if look.italic { "\"italic\"" } else { "\"normal\"" },
            bold = if look.bold { ", weight: \"bold\"" } else { "" },
            letters = letters(look, f),
            justify = look.align == Align::Justified,
            align = align(look.align),
            down = if info.look.own_page { "[#metadata(\"opener\") <gk-opener>]\n  v(25%)\n  " } else { "" },
        );
    }
    // The half-title: the title alone on the first leaf.
    let _ = writeln!(
        out,
        "#show <gk-half-title>: it => {{
  set text(size: {size}, weight: \"regular\", style: \"normal\", hyphenate: false{letters})
  set par(first-line-indent: 0pt, justify: false)
  set align(center)
  [#metadata(\"opener\") <gk-opener>]
  v(30%)
  block(width: 100%, it.body)
  pagebreak(weak: true)
}}",
        size = pt(super::looks::title(f).size),
        letters = letters(&super::looks::title(f), f),
    );

    // The title block.
    let look = super::looks::title(f);
    let block_leading = leading(f.text.line_spacing.min(1.5));
    let _ = writeln!(
        out,
        "#show <gk-title>: it => {{
  set text(size: {size}, weight: {weight}, style: {style}, hyphenate: false{letters})
  set par(leading: {title_leading}, first-line-indent: 0pt, justify: {title_justify})
  set align({align})
  block(width: 100%, below: 0.9em, {body})
}}
#show <gk-subtitle>: it => {{
  set text(size: {sub}, style: \"normal\", hyphenate: false{letters})
  set par(leading: {title_leading}, first-line-indent: 0pt, justify: false)
  set align({align})
  block(width: 100%, below: 0.9em, it.body)
}}
#show <gk-authors>: it => {{
  set par(leading: {block_leading}, spacing: {block_leading}, first-line-indent: 0pt, justify: false)
  set align({align})
  block(width: 100%, above: 1.2em, below: 0.6em, it.body)
}}
#show <gk-affiliations>: it => {{
  set text(size: {small})
  set par(leading: {block_leading}, spacing: {block_leading}, first-line-indent: 0pt, justify: false)
  set align({align})
  block(width: 100%, below: 0.6em, it.body)
}}
#show <gk-roles>: it => {{
  set par(leading: {block_leading}, spacing: {block_leading}, first-line-indent: 0pt, justify: false)
  set align({align})
  block(width: 100%, above: 0.6em, below: 0.6em, it.body)
}}
#show <gk-date>: it => {{
  set par(first-line-indent: 0pt)
  set align({align})
  block(width: 100%, above: 0.8em, it.body)
}}
#show <gk-abstract-title>: it => {{
  set text(weight: \"bold\")
  set par(first-line-indent: 0pt)
  set align({abstract_align})
  block(width: 100%, above: 2em, below: {body_leading} + 0.2em, sticky: true, it.body)
}}
#show <gk-abstract>: it => {{
  set par(first-line-indent: 0pt, justify: {justify})
  block(width: 100%, below: 1em, it.body)
}}
#show <gk-keywords>: it => {{
  set par(first-line-indent: 0pt, justify: false)
  block(width: 100%, above: 1em, below: 1em, it.body)
}}",
        size = pt(look.size),
        sub = pt(super::looks::subtitle(f).size),
        small = pt(f.font.size),
        weight = if look.bold { "\"bold\"" } else { "\"regular\"" },
        style = if look.italic { "\"italic\"" } else { "\"normal\"" },
        letters = letters(&look, f),
        title_leading = leading(look.line_spacing),
        title_justify = look.align == Align::Justified,
        align = align(look.align),
        abstract_align = align(look.align),
        body = {
            let body = cased(look.case, family_of(&look, f), "it.body");
            if look.underline { format!("underline({body})") } else { body }
        },
    );
    if f.title_own_page() {
        let _ = writeln!(
            out,
            "#show <gk-front>: it => {{ [#metadata(\"opener\") <gk-opener>]; v(18%); block(width: 100%, it.body); pagebreak(weak: true) }}"
        );
    } else {
        let _ = writeln!(
            out,
            "#show <gk-front>: it => {{ block(width: 100%, it.body); v({body_leading} + 1em, weak: true) }}"
        );
    }
    out.push('\n');
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn strings_and_measures() {
        assert_eq!(string("a \"b\" \\ c\nd"), "\"a \\\"b\\\" \\\\ c\\nd\"");
        assert_eq!(leading(1.0), "0.2em");
        assert_eq!(leading(2.0), "1.4em");
        assert_eq!(leading(1.5), "0.8em");
        assert_eq!(pt(12.0), "12pt");
        assert_eq!(pt(11.499999), "11.5pt");
        assert_eq!(language(Some("en-GB")), ("en".into(), Some("gb".into())));
        assert_eq!(language(Some("nb")), ("nb".into(), None));
        assert_eq!(language(Some("sr-Latn-RS")), ("sr".into(), Some("rs".into())));
        assert!(fonts("Times New Roman").starts_with("(\"Times New Roman\", \"Liberation Serif\""));
    }

    #[test]
    fn a_quotation_is_set_as_the_format_says_of_the_kind_over_its_part_of_quotations() {
        let mut f = DocumentFormat { name: "Test".into(), ..Default::default() };
        f.quote.italic = false;
        let plain = preamble(&f, &Particulars::default());
        assert!(plain.contains("set text(style: \"normal\")"), "{plain}");
        f.kinds.insert(
            "quote".into(),
            kinds::Look { italic: Some(true), bold: Some(true), size: Some(10.0), ..Default::default() },
        );
        let said = preamble(&f, &Particulars::default());
        assert!(said.contains("set text(size: 10pt, style: \"italic\", weight: \"bold\")"), "{said}");
    }

    #[test]
    fn a_heading_in_another_font_and_colour_than_the_text() {
        let mut f = DocumentFormat::default();
        f.headings.levels[0].look.font = Some("EB Garamond".into());
        f.headings.levels[0].look.colour = Some("#2060a0".into());
        let out = rules(&f, &Particulars::default());
        let rule = |level: u8| {
            let at = out.find(&format!("#show heading.where(level: {level}): it => {{\n  set text")).unwrap();
            out[at..at + out[at..].find("\n}").unwrap()].to_owned()
        };
        assert!(rule(1).contains("font: (\"EB Garamond\","), "{}", rule(1));
        assert!(rule(1).contains("fill: rgb(\"#2060a0\")"), "{}", rule(1));
        assert!(!rule(2).contains("fill:") && !rule(2).contains("font:"), "{}", rule(2));
    }

    #[test]
    fn the_title_in_a_font_and_a_colour_of_its_own() {
        let mut f = DocumentFormat::default();
        f.title.look.font = Some("EB Garamond".into());
        f.title.look.colour = Some("#7a3f98".into());
        let out = rules(&f, &Particulars::default());
        for label in ["<gk-title>", "<gk-subtitle>", "<gk-half-title>"] {
            let at = out.find(&format!("#show {label}")).unwrap();
            let rule = &out[at..at + out[at..].find("\n}").unwrap()];
            assert!(rule.contains("font: (\"EB Garamond\",") && rule.contains("fill: rgb(\"#7a3f98\")"), "{rule}");
        }
        let at = out.find("#show <gk-authors>").unwrap();
        assert!(!out[at..at + out[at..].find("\n}").unwrap()].contains("fill:"), "the authors are in the text's");
    }

    #[test]
    fn a_caption_in_a_font_and_a_colour_of_its_own() {
        let mut f = DocumentFormat::default();
        f.figures.caption.font = Some("EB Garamond".into());
        f.figures.caption.colour = Some("#2f7a3e".into());
        f.figures.caption.size = Some(9.0);
        let out = rules(&f, &Particulars::default());
        for at in ["", "-left", "-right"] {
            let start = out.find(&format!("#show <gk-figure-caption{at}>")).unwrap();
            let rule = &out[start..start + out[start..].find("\n}").unwrap()];
            assert!(rule.contains("size: 9pt, hyphenate: false, font: (\"EB Garamond\","), "{rule}");
            assert!(rule.contains("fill: rgb(\"#2f7a3e\")"), "{rule}");
        }
        let start = out.find("#show <gk-table-caption>").unwrap();
        assert!(!out[start..start + out[start..].find("\n}").unwrap()].contains("fill:"));
    }

    #[test]
    fn the_notes_and_the_bibliography_in_a_font_and_a_colour_of_their_own() {
        let mut f = DocumentFormat::default();
        for look in [&mut f.notes.look, &mut f.bibliography.look] {
            look.font = Some("EB Garamond".into());
            look.colour = Some("#666666".into());
        }
        let out = rules(&f, &Particulars::default());
        let entry = out.lines().find(|l| l.starts_with("#show footnote.entry: set text(")).unwrap();
        assert!(entry.contains("font: (\"EB Garamond\",") && entry.contains("fill: rgb(\"#666666\")"), "{entry}");
        for label in ["<gk-notes>", "<refs>"] {
            let at = out.find(&format!("#show {label}")).unwrap();
            let rule = &out[at..at + out[at..].find("\n}").unwrap()];
            assert!(rule.contains("font: (\"EB Garamond\",") && rule.contains("fill: rgb(\"#666666\")"), "{rule}");
        }
    }

    #[test]
    fn the_header_in_a_font_and_a_colour_of_its_own() {
        let mut f = DocumentFormat { header: Margin::footer(), ..Default::default() };
        f.header.look.font = Some("EB Garamond".into());
        f.header.look.colour = Some("#666666".into());
        let head = margin(&f.header, &f, &Particulars::default()).unwrap();
        assert!(head.contains("font: (\"EB Garamond\",") && head.contains("fill: rgb(\"#666666\")"), "{head}");
        assert!(!margin(&f.footer, &f, &Particulars::default()).unwrap().contains("fill:"));
    }

    #[test]
    fn a_part_in_a_font_and_a_colour_of_its_own() {
        let mut f = DocumentFormat::default();
        let look =
            kinds::Look { font: Some("EB Garamond".into()), colour: Some("#7b4a12".into()), ..Default::default() };
        f.parts.insert("dedication".into(), crate::templates::PartLook { look, ..Default::default() });
        let out = rules(&f, &Particulars::default());
        let at = out.find("#show <gk-part-dedication>").unwrap();
        let rule = &out[at..at + out[at..].find("\n}").unwrap()];
        assert!(rule.contains("font: (\"EB Garamond\",") && rule.contains("fill: rgb(\"#7b4a12\")"), "{rule}");
    }

    #[test]
    fn a_kind_in_a_font_and_a_colour_of_its_own() {
        let mut f = DocumentFormat::default();
        let said =
            kinds::Look { font: Some("EB Garamond".into()), colour: Some("#a02020".into()), ..Default::default() };
        f.kinds.insert("epigraph".into(), said.clone());
        f.kinds.insert("quote".into(), said);
        let out = rules(&f, &Particulars::default());
        let epigraph = &out[out.find("#show <gk-kind-epigraph>").unwrap()..];
        let epigraph = &epigraph[..epigraph.find("\n}").unwrap()];
        assert!(epigraph.contains("font: (\"EB Garamond\","), "{epigraph}");
        assert!(epigraph.contains("fill: rgb(\"#a02020\")"), "{epigraph}");
        let quote = &out[out.find("#show quote.where(block: true)").unwrap()..];
        assert!(quote[..quote.find("\n}").unwrap()].contains("fill: rgb(\"#a02020\")"), "{quote}");
        // What is the text's is not said again.
        let scene = &out[out.find("#show <gk-kind-scene>").unwrap()..];
        assert!(!scene[..scene.find("\n}").unwrap()].contains("fill:"));
        f.kinds.insert("scene".into(), kinds::Look { font: Some(f.font.family.clone()), ..Default::default() });
        let out = rules(&f, &Particulars::default());
        let scene = &out[out.find("#show <gk-kind-scene>").unwrap()..];
        assert!(!scene[..scene.find("\n}").unwrap()].contains("font:"));
        // The text in a colour.
        f.font.colour = Some("#202020".into());
        assert!(rules(&f, &Particulars::default()).contains("fill: rgb(\"#202020\"),"));
    }

    #[test]
    fn the_preamble_says_what_the_format_says() {
        let mut f = DocumentFormat { name: "Test".into(), ..Default::default() };
        f.page.size = "letter".into();
        f.footer.shown = false;
        f.header = Margin {
            shown: true,
            first_page: false,
            look: crate::formats::kinds::Look { case: Some(Case::Upper), ..Default::default() },
            places: Sides { left: vec![Item::Title], right: vec![Item::PageNumber], ..Default::default() },
            ..Default::default()
        };
        f.headings.numbered = true;
        f.line_numbers = true;
        f.set_title_own_page(true);
        f.kinds.insert("epigraph".into(), super::kinds::Look { italic: Some(true), ..Default::default() });
        let p = Particulars {
            title: "Wrath \"and\" the hero".into(),
            authors: vec!["A. Scholar".into()],
            language: Some("en-GB".into()),
            ..Default::default()
        };
        let out = preamble(&f, &p);
        assert!(out.contains("paper: \"us-letter\""));
        assert!(out.contains("leading: 1.4em"));
        assert!(out.contains("upper(text(\"Wrath \\\"and\\\" the hero\"))"));
        assert!(out.contains("if gk-blank(at) or at == 1 { none }"), "{out}");
        assert!(out.contains("#set heading(numbering: \"1.1\")"));
        assert!(!out.contains("gk-through"));
        assert!(out.contains("#set par.line(numbering: \"1\")"));
        assert!(out.contains("pagebreak(weak: true)"));
        assert!(out.contains("region: \"gb\""));
        assert!(out.contains("footer: none"));
        assert!(
            out.contains("#show math.equation: set text(font: (\"New Computer Modern Math\", \"Libertinus Math\", "),
            "mathematics has fonts of its own to turn to: {out}"
        );
        assert!(
            out.contains("#show <gk-kind-scene>: it => {\n  set text(size: 12pt, weight: \"bold\", style: \"normal\")"),
            "{out}"
        );
        assert!(
            out.contains(
                "#show <gk-kind-epigraph>: it => {\n  set text(size: 12pt, weight: \"regular\", style: \"italic\")"
            ),
            "{out}"
        );
        assert!(out.contains("inset: (left: 4cm, right: 0pt)"), "{out}");
        let speaker = cased(Case::Smallcaps, &f.font.family, "body");
        assert!(
            out.contains(&format!(
                "if margin != none {{ gk-at(notes, 1cm, gap, gk-margin(margin)) }}\n      {speaker}\n"
            )),
            "{out}"
        );
        assert!(out.contains("inset: (left: 1cm), body)"), "the verse stands in as far as a line looks: {out}");
        assert!(out.contains("#show <gk-kind-line>"), "{out}");
        assert!(!out.contains("<gk-kind-draft>"), "a note to oneself has no look");

        f.title.anonymous = true;
        f.header.places.left = vec![Item::Author, Item::Title];
        let out = preamble(&f, &p);
        assert!(!out.contains("A. Scholar"), "an anonymous manuscript does not name its author anywhere");
    }

    #[test]
    fn chapters_counted_through_the_parts() {
        // Parts in roman, chapters counted on through the document (ADR 0078).
        let mut f = DocumentFormat::default();
        f.headings.numbered = true;
        f.headings.levels[0].numbering = super::super::LevelNumbering::Roman;
        f.headings.levels[1].numbering = super::super::LevelNumbering::Arabic;
        f.headings.levels[1].counted = super::super::Counted::Through;
        let out = preamble(&f, &Particulars::default());
        assert!(out.contains("let styles = (\"I\", \"1\", \"1\",)\n  let through = (false, true, false,)"), "{out}");
        assert!(out.contains("let from = range(own + 1).rev().find(i => at(through, i))"), "{out}");
        assert!(out.contains("#let gk-through-2 = counter(\"gk-through-2\")"), "{out}");
        // A heading of the first level puts the count back after itself; one of the second steps it.
        assert!(
            out.contains(
                "#show heading.where(level: 1): it => {\n  it\n  context { let t = gk-through-2.get().first(); counter(heading).update((..n) => (n.pos() + (0,) * 2).slice(0, 1) + (t,)) }\n}"
            ),
            "{out}"
        );
        assert!(out.contains("#show heading.where(level: 2): it => {\n  gk-through-2.step()\n  it\n}"), "{out}");
        assert!(!out.contains("#show heading.where(level: 3): it => {\n  it\n"), "{out}");
        // The rules of the count stand after those of the look.
        let last_look = out.find("#show heading.where(level: 6): it => {\n  set text").unwrap();
        assert!(out.find("#let gk-through-2").unwrap() > last_look, "{out}");
        // Not numbered: no count either.
        f.headings.numbered = false;
        assert!(!preamble(&f, &Particulars::default()).contains("gk-through"));
    }

    #[test]
    fn what_stands_in_the_margin_is_placed_after_the_line_break_before_it() {
        let mut f = DocumentFormat { name: "Test".into(), ..Default::default() };
        let out = preamble(&f, &Particulars::default());
        assert!(out.contains("#let gk-beside(side, gap, body) = { box[]; context {"), "{out}");
        f.text.refmarks = RefMarks::Margin;
        let out = preamble(&f, &Particulars::default());
        assert!(out.contains("#let gk-refmark(label) = { box[]; context {"), "{out}");
    }

    #[test]
    fn small_capitals_are_the_fonts_own_where_it_has_them_and_made_of_capitals_where_not() {
        assert_eq!(cased(Case::Upper, "Anything", "it.body"), "upper(it.body)");
        assert_eq!(cased(Case::None, "Anything", "it.body"), "it.body");
        // A family there is no font of is set by its stand-ins, and asked of as they are.
        assert_eq!(own_small_caps("No Such Font"), own_small_caps("Libertinus Serif"));
        // Those that come with Typst: Libertinus has small capitals, the type of code has none.
        #[cfg(feature = "embedded-fonts")]
        {
            assert!(own_small_caps("Libertinus Serif"));
            assert_eq!(cased(Case::Smallcaps, "Libertinus Serif", "it.body"), "smallcaps(it.body)");
            assert!(!own_small_caps(MONOSPACE));
            assert_eq!(
                cased(Case::Smallcaps, MONOSPACE, "it.body"),
                "{ show regex(\"\\\\p{Ll}+\"): it => text(size: 0.8em, upper(it)); it.body }"
            );

            // Wherever small capitals are asked for: a kind, a heading, the title, the running head.
            let mut f = DocumentFormat { name: "Test".into(), ..Default::default() };
            f.font.family = MONOSPACE.into();
            f.headings.levels[0].look.case = Some(Case::Smallcaps);
            f.title.look.case = Some(Case::Smallcaps);
            f.header = Margin {
                shown: true,
                look: crate::formats::kinds::Look { case: Some(Case::Smallcaps), ..Default::default() },
                places: Sides { left: vec![Item::Title], ..Default::default() },
                ..Default::default()
            };
            f.kinds.insert("epigraph".into(), kinds::Look { case: Some(Case::Smallcaps), ..Default::default() });
            let p = Particulars { title: "Wrath".into(), ..Default::default() };
            let out = preamble(&f, &p);
            assert!(!out.contains("smallcaps("), "{out}");
            assert!(
                out.contains(&format!("#show smallcaps: it => {{ {MADE_SMALL_CAPS}; it.body }}")),
                "the small capitals of the text are made too: {out}"
            );
            assert!(out.contains(&format!("{{ {MADE_SMALL_CAPS}; it.body }}")), "{out}");
            assert!(out.contains(&format!("{{ {MADE_SMALL_CAPS}; text(\"Wrath\") }}")), "{out}");
            assert!(out.contains(&format!("{{ {MADE_SMALL_CAPS}; body }}")), "the speaker of a verse: {out}");
            f.font.family = "Libertinus Serif".into();
            let out = preamble(&f, &p);
            assert!(!out.contains(MADE_SMALL_CAPS) && !out.contains("#show smallcaps"), "{out}");
            assert!(out.contains("smallcaps(text(\"Wrath\"))") && out.contains("smallcaps(it.body)"), "{out}");
        }
    }

    #[test]
    fn the_words_of_the_items_are_worked_out_once() {
        let f = DocumentFormat::default();
        let p = Particulars {
            title: "Wrath".into(),
            authors: vec!["A. Scholar".into(), "B. Other".into()],
            date: Some("1 May".into()),
            ..Default::default()
        };
        assert_eq!(p.words(&Item::Title, &f).as_deref(), Some("Wrath"));
        assert_eq!(p.words(&Item::Author, &f).as_deref(), Some("A. Scholar, B. Other"));
        assert_eq!(p.words(&Item::Date, &f).as_deref(), Some("1 May"));
        assert_eq!(p.words(&Item::PageNumber, &f), None, "each target sets the number itself");
        assert_eq!(p.words_cased(&Item::Title, &f, Case::Upper).as_deref(), Some("WRATH"));
        assert_eq!(p.words_cased(&Item::Title, &f, Case::Smallcaps).as_deref(), Some("Wrath"));
        assert_eq!(p.words(&Item::Text { text: "  R&D ".into() }, &f).as_deref(), Some("R&D"));
        assert_eq!(p.words(&Item::Text { text: "   ".into() }, &f), None);
        // An anonymous manuscript names no author.
        let anonymous =
            DocumentFormat { title: super::super::TitleBlock { anonymous: true, ..Default::default() }, ..f };
        assert_eq!(p.words(&Item::Author, &anonymous), None);
    }

    #[test]
    fn the_editors_and_the_translators_are_items_as_the_authors_are() {
        let f = DocumentFormat::default();
        let p = Particulars {
            editors: vec!["B. Editor".into()],
            translators: vec!["C. One".into(), "D. Other".into()],
            ..Default::default()
        };
        assert_eq!(p.words(&Item::Editor, &f).as_deref(), Some("B. Editor"));
        assert_eq!(p.words(&Item::Translator, &f).as_deref(), Some("C. One, D. Other"));
        assert_eq!(p.words(&Item::Author, &f), None, "no author, no words");
        let anonymous =
            DocumentFormat { title: super::super::TitleBlock { anonymous: true, ..Default::default() }, ..f };
        assert_eq!(p.words(&Item::Editor, &anonymous), None);
        assert_eq!(p.words(&Item::Translator, &anonymous), None);
        let mut f = DocumentFormat::default();
        f.header.shown = true;
        f.header.places.left = vec![Item::Translator];
        assert!(preamble(&f, &p).contains("text(\"C. One, D. Other\")"), "{}", preamble(&f, &p));
        assert!(preamble(&f, &p).contains("#show <gk-roles>"));
    }

    #[test]
    fn the_header_and_the_footer_are_set_from_their_places() {
        let p = Particulars { title: "Wrath".into(), authors: vec!["A. Scholar".into()], ..Default::default() };
        // As layouts have them where they say nothing: the number in the middle of the footer, nothing at the head.
        let f = DocumentFormat::default();
        let out = preamble(&f, &p);
        assert!(out.contains("header: none,"), "{out}");
        assert!(out.contains("grid(columns: (1fr, auto, 1fr), column-gutter: 1em, [], align(center, counter(page).display(\"1\")), [])"), "{out}");
        assert!(out.contains("if gk-blank(at) { none }"), "the blank page before a right-hand one is bare: {out}");

        // The title and the author at the left, the number at the right; on
        // left pages the number at the left; nothing on the openers.
        let mut f = DocumentFormat::default();
        f.footer.shown = false;
        f.header = Margin {
            shown: true,
            openers: false,
            alternate: true,
            look: crate::formats::kinds::Look { size: Some(9.0), italic: Some(true), ..Default::default() },
            places: Sides {
                left: vec![Item::Author, Item::Title],
                right: vec![Item::PageNumber],
                ..Default::default()
            },
            even: Some(Sides { left: vec![Item::PageNumber], right: vec![Item::Chapter], ..Default::default() }),
            ..Default::default()
        };
        f.page.numbering = crate::formats::NumberStyle::RomanLower;
        let out = preamble(&f, &p);
        assert!(out.contains("footer: none,"), "{out}");
        assert!(out.contains("if gk-blank(at) or gk-on(<gk-opener>, at) { none }"), "{out}");
        assert!(out.contains("set text(size: 9pt, style: \"italic\")"), "{out}");
        assert!(
            out.contains(
                "let items = (text(\"A. Scholar\"), text(\"Wrath\"),).filter(i => i != none); items.join(text(\" · \"))"
            ),
            "the items of a place joined by the separator: {out}"
        );
        assert!(out.contains("if calc.even(at) { grid(columns: (1fr, auto), column-gutter: 2em, align(left, counter(page).display(\"i\")), align(right, { let here = here();"), "{out}");
        assert!(out.contains("} else { grid(columns: (1fr, auto), column-gutter: 2em, align(left, "), "{out}");
        assert!(out.contains("#let gk-blank(p)"), "{out}");

        // An anonymous layout names no author, in the head or anywhere.
        f.title.anonymous = true;
        let out = preamble(&f, &p);
        assert!(!out.contains("A. Scholar"), "{out}");
        // A header shown with nothing in it is none.
        f.header.places = Sides::default();
        f.header.even = None;
        assert!(preamble(&f, &p).contains("header: none,"));
    }
}
