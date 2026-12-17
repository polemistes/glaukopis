//! The design of a document for LaTeX. The source is one column in the order
//! of the tree, with commands of LaTeX that whoever goes on with it knows;
//! how everything looks is said once, in the preamble, by common packages.
//!
//! - A name is a `\section` and what is under it. One in another style than
//!   most that stand as deep has the command of its style right before it,
//!   `\HeadingAppendix`, and `\HeadingsAsUsual` after it.
//! - Every kind of paragraph, and every text with a style of its own, is an
//!   environment called as the style is in Word: `\begin{Epigraph}`. A
//!   quotation, code, a list and an abstract are what LaTeX has for them,
//!   set as the design says.
//! - A package that only some documents need is asked for where they do. Where
//!   one may be missing, what it would have set stands there without it: no
//!   word is lost.
//!
//! All lengths are in `bp`, which are the points of the design.

use std::collections::BTreeSet;
use std::fmt::Write as _;

use serde_json::{Value, json};

use super::Particulars;
use super::form::{Align, Caps, Form, Item, Kind, Margin, Name, Numbers, PageNumbering, Set, Sides};
use crate::document::Side;
use crate::document::kinds::Family;
use crate::document::pandoc::meta_text;
use crate::pages::settings::Look;

/// Text as LaTeX, with the characters that mean something to it made harmless.
pub fn escape(text: &str) -> String {
    let mut out = String::with_capacity(text.len() + 8);
    for c in text.chars() {
        match c {
            '\\' => out.push_str("\\textbackslash{}"),
            '&' | '%' | '$' | '#' | '_' | '{' | '}' => {
                out.push('\\');
                out.push(c);
            }
            '~' => out.push_str("\\textasciitilde{}"),
            '^' => out.push_str("\\textasciicircum{}"),
            c => out.push(c),
        }
    }
    out
}

/// What Pandoc is told of the document: the variables of its pattern, and
/// what is written into the preamble.
#[derive(Debug, Clone, Default)]
pub struct Settings {
    pub variables: Vec<(String, String)>,
    pub header: String,
    pub number_sections: bool,
}

/// A length as LaTeX reads it.
pub fn bp(points: f64) -> String {
    let points = (points * 100.0).round() / 100.0;
    if points == 0.0 { "0pt".into() } else { format!("{points}bp") }
}

/// A share, to three places.
fn part(of: f64) -> f64 {
    (of * 1000.0).round() / 1000.0
}

/// Six digits of a colour, as `xcolor` reads them.
fn html(colour: &str) -> String {
    colour.trim_start_matches('#').to_ascii_uppercase()
}

// ---- what the styles are called

/// The name of the environment of a style, from what it is called in Word:
/// its letters and digits, and any other letter by its number, as the name of
/// an environment is read by programs that know no others.
pub fn environment(word: &str) -> String {
    let mut out = String::new();
    for c in word.chars() {
        match c {
            c if c.is_ascii_alphanumeric() => out.push(c),
            c if c.is_alphanumeric() => {
                let _ = write!(out, "x{:x}", c as u32);
            }
            _ => {}
        }
    }
    match out.as_str() {
        // The one LaTeX has: whoever sends a file to a journal finds the abstract where its class looks for it.
        "Abstract" => "abstract".into(),
        "" => "Unnamed".into(),
        _ => out,
    }
}

/// The name of a command, which has letters alone: `Heading Appendix 2` is `HeadingAppendixTwo`.
fn command(word: &str) -> String {
    const DIGITS: [&str; 10] = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    environment(word)
        .chars()
        .map(|c| c.to_digit(10).map_or_else(|| c.to_string(), |digit| DIGITS[digit as usize].to_owned()))
        .collect()
}

/// The command that stands before a name in another style than most that
/// stand as deep: the next name is set so.
pub fn name_command(name: &Name) -> String {
    format!("\\{}", command(&name.word))
}

/// After such a name: those that follow are set as their level is.
pub const AS_USUAL: &str = "\\HeadingsAsUsual";

/// What is written around the paragraphs of a style.
pub fn around(word: &str) -> (String, String) {
    let name = environment(word);
    (format!("\\begin{{{name}}}"), format!("\\end{{{name}}}"))
}

/// What begins a page that a name or a text begins, so that the room over it is kept.
pub const PAGE_HEAD: &str = "\\pagehead";

/// What follows the break where the pages are numbered otherwise from an element on.
pub fn page_numbers(numbering: PageNumbering) -> Vec<Value> {
    vec![json!({"t": "RawBlock", "c": ["latex", numbered(numbering)]})]
}

/// How the pages are numbered from here on: how they are written, from which number where that is said, and whether
/// the head and the foot show it, which they do by `\gkpage` (`margin_item`).
fn numbered(numbering: PageNumbering) -> String {
    let mut out = format!("\\renewcommand{{\\thepage}}{{\\{}{{page}}}}", numbers(numbering.numbers));
    if let Some(from) = numbering.from {
        let _ = write!(out, "\\setcounter{{page}}{{{from}}}");
    }
    out.push_str(if numbering.shown { "\\def\\gkpage{\\thepage}" } else { "\\def\\gkpage{}" });
    out
}

// ---- how something is set

/// The command that takes a font of the design, by its name.
fn font_command(font: &str) -> String {
    format!("\\{}Font", command(font))
}

/// A font whose name LaTeX can read.
fn readable(font: &str) -> bool {
    !font.is_empty() && !font.chars().any(|c| "#%&_^~$\\{}[],=".contains(c))
}

/// The size, the lines, the font, the colour and the letters of a set, where they are not those of `text`.
pub fn letters(set: &Set, f: &Form) -> String {
    let text = &f.text.set;
    let mut out = String::new();
    if set.size_beside(text).is_some() || (set.line > 0.0 && (set.line - text.line).abs() > 0.01) {
        let size = if set.size > 0.0 { set.size } else { text.size };
        let line = if set.line > 0.0 { set.line } else { text.line * size / text.size.max(1.0) };
        let _ = write!(out, "\\fontsize{{{}}}{{{}}}\\selectfont", bp(size), bp(line));
    }
    if let Some(font) = set.font_beside(text).filter(|font| readable(font)) {
        out.push_str(&if code_font(f) == Some(font) { "\\ttfamily".into() } else { font_command(font) });
    }
    if let Some(hex) = set.colour_beside(text) {
        let _ = write!(out, "\\color[HTML]{{{}}}", html(hex));
    }
    if set.bold {
        out.push_str("\\bfseries");
    }
    if set.italic {
        out.push_str("\\itshape");
    }
    if set.caps == Caps::Small {
        out.push_str("\\scshape");
    }
    if set.tracking != 0.0 {
        let size = if set.size > 0.0 { set.size } else { text.size };
        let _ = write!(out, "\\spaced{{{}}}", part(set.tracking / size.max(1.0) * 100.0));
    }
    out
}

/// The font of code, where the design has one.
fn code_font(f: &Form) -> Option<&str> {
    f.marks.get("code").map(|code| code.font.as_str()).filter(|font| !font.is_empty())
}

/// How far a paragraph stands in, and at which side its lines are even.
fn stands(set: &Set, f: &Form) -> String {
    let (start, end) = (bp(set.start), bp(set.end));
    let text = &f.text.set;
    let mut out = match set.align {
        // What is ragged all through the document is made even here.
        Align::Justified if text.align != Align::Justified => {
            format!("\\justifying\\leftskip={start}\\rightskip={end}")
        }
        Align::Justified => format!("\\leftskip={start}\\rightskip={end}"),
        Align::Start => format!("\\raggedright\\leftskip={start}\\rightskip={end} plus 1fil"),
        Align::Middle => format!("\\centering\\leftskip={start} plus 1fil\\rightskip={end} plus 1fil"),
        Align::End => format!("\\raggedleft\\leftskip={start} plus 1fil\\rightskip={end}"),
    };
    let _ = write!(out, "\\parindent={}", bp(set.first));
    if set.hyphenate != text.hyphenate {
        let penalty = if set.hyphenate { 50 } else { 10000 };
        let _ = write!(out, "\\hyphenpenalty={penalty}\\exhyphenpenalty={penalty}");
    }
    out.push_str("\\relax");
    out
}

/// The room between two paragraphs of the running text.
fn between(set: &Set) -> f64 {
    set.between.unwrap_or(set.before.max(set.after))
}

/// The environment of a style: the room before it, what it looks like, and the room after it.
fn style(name: &str, set: &Set, f: &Form, within: (&str, &str)) -> String {
    let room = between(set);
    let boxed = set.ground.is_some() || set.border.is_some();
    // In a box it is the box that stands in.
    let own = if boxed { Set { start: -set.first.min(0.0), end: 0.0, ..set.clone() } } else { set.clone() };
    let mut open = format!("\\beginstyle{{{name}}}{{{}}}{{{}}}", bp(set.before), bp(room));
    let mut close = String::new();
    if boxed {
        let _ = write!(open, "\\begin{{tcolorbox}}[{}]", boxes(name, set));
        close.push_str("\\par\\end{tcolorbox}");
    }
    open.push_str(&letters(set, f));
    open.push_str(&stands(&own, f));
    let _ = write!(open, "\\roomwithin{{{}}}", bp(room));
    open.push_str(within.0);
    close.insert_str(0, within.1);
    // The room between two paragraphs of the text comes after it as well.
    let after = (set.after - between(&f.text.set)).max(0.0);
    let keep = if set.with_next { "\\nobreak" } else { "" };
    let _ = write!(close, "\\finishstyle{{{name}}}{{{keep}}}{{{}}}", bp(after));
    format!("\\stylefor{{{name}}}{{%\n  {open}}}{{%\n  {close}}}\n")
}

/// How `tcolorbox` is told of a ground and a border.
fn boxes(name: &str, set: &Set) -> String {
    let start = set.start + set.first.min(0.0);
    let mut out = format!("plainbox,boxsep={},left skip={},right skip={}", bp(set.inset), bp(start), bp(set.end));
    if set.ground.is_some() {
        let _ = write!(out, ",colback={name}Ground");
    } else {
        out.push_str(",opacityback=0");
    }
    if let Some(border) = &set.border {
        for (has, side) in
            [(border.top, "north"), (border.bottom, "south"), (border.start, "west"), (border.end, "east")]
        {
            if has {
                let _ = write!(out, ",borderline {side}={{{}}}{{0pt}}{{{name}Border}}", bp(border.width));
            }
        }
    }
    out
}

/// The colours of a box, which have names.
fn box_colours(name: &str, set: &Set) -> String {
    let mut out = String::new();
    if let Some(ground) = &set.ground {
        let _ = writeln!(out, "\\definecolor{{{name}Ground}}{{HTML}}{{{}}}", html(ground));
    }
    if let Some(border) = &set.border {
        let _ = writeln!(out, "\\definecolor{{{name}Border}}{{HTML}}{{{}}}", html(&border.colour));
    }
    out
}

/// A number, or another sign of few letters, as the design sets it: lifted from the line where it does.
fn lifted(set: &Set, size: f64, words: &str) -> String {
    let own = if set.size > 0.0 { set.size } else { size };
    let mut out = format!("\\normalfont\\fontsize{{{}}}{{{}}}\\selectfont", bp(own), bp(own));
    if !set.colour.is_empty() {
        let _ = write!(out, "\\color[HTML]{{{}}}", html(&set.colour));
    }
    if set.bold {
        out.push_str("\\bfseries");
    }
    if set.italic {
        out.push_str("\\itshape");
    }
    let words = format!("{{{out}{{}}{words}}}");
    if set.raise == 0.0 { words } else { format!("\\raisebox{{{}}}[0pt][0pt]{{{words}}}", bp(set.raise * own)) }
}

// ---- the preamble

/// What the preamble says of the document. `said` is all that is to be in
/// it, as it is handed to Pandoc: a style that nothing is in is left out.
pub fn settings(f: &Form, p: &Particulars, said: &str) -> Settings {
    let text = &f.text.set;
    // The classes know three sizes; the text's own is said below.
    let class_size = [10.0_f64, 11.0, 12.0]
        .into_iter()
        .min_by(|a, b| (a - text.size).abs().total_cmp(&(b - text.size).abs()))
        .unwrap_or(10.0);
    let mut variables = vec![
        ("documentclass".to_owned(), "article".to_owned()),
        ("fontsize".into(), format!("{class_size}pt")),
        // The room between paragraphs and the indent are said below.
        ("indent".into(), "true".into()),
    ];
    if f.page.facing {
        variables.push(("classoption".into(), "twoside".into()));
    }
    variables.extend(geometry(f).into_iter().map(|said| ("geometry".to_owned(), said)));
    let has = |what: &str| said.contains(what);
    let mut out = String::new();
    for (of, what) in [
        ("The fonts of the design, where LaTeX can take the fonts of the computer and has them", fonts(f)),
        ("The running text", running_text(f)),
        ("Names", names(f, &has)),
        ("Kinds of paragraph, and texts with a style of their own", styles(f, &has)),
        ("Lists", lists(f)),
        ("Verse, and what stands beside its lines", verse(f, &has)),
        ("The title page", title_styles(f, &has)),
        ("The contents, and the lists of figures and tables", contents(f, &has)),
        ("Figures and tables", things(f, p)),
        ("Notes", notes(f, p, &has)),
        ("The works that are listed", works(f)),
        ("The head and the foot of the pages", margins(f, p)),
    ] {
        if !what.is_empty() {
            let _ = write!(out, "% {of}.\n{what}");
        }
    }
    if p.grounds {
        out.push_str(GROUND);
    }
    Settings { variables, header: out, number_sections: f.plain_numbers }
}

/// A colour behind words. With LuaLaTeX and the package for it, it breaks
/// with the line; else it is a box of that colour about the words, which does not.
const GROUND: &str = "% A colour behind words.
\\ifdefined\\directlua\\IfFileExists{lua-ul.sty}{\\usepackage{luacolor,lua-ul}}{}\\fi
\\newcommand{\\gkground}[2]{{\\definecolor{gkground}{HTML}{#1}\\ifdefined\\highLight\\highLight[gkground]{#2}\\else{\\setlength{\\fboxsep}{0pt}\\colorbox{gkground}{\\strut #2}}\\fi}}
";

/// How far the letters of a set reach over the line they stand on, and how far under it, as the pages
/// have it of the same font: so that the first line of a page stands where it does there.
fn reach(set: &Set) -> (f64, f64) {
    crate::pages::letters::reach(&Look {
        font: set.font.clone(),
        size: set.size,
        weight: if set.bold { 700 } else { 400 },
        italic: set.italic,
        ..Look::default()
    })
}

/// The page and its margins, and where the head and the foot stand: the
/// letters of a head begin, and those of a foot end, as far from the edge as the design says.
fn geometry(f: &Form) -> Vec<String> {
    let page = &f.page;
    let (head, foot) = (&f.header, &f.footer);
    let mut out = vec![
        format!("paperwidth={}", bp(page.width)),
        format!("paperheight={}", bp(page.height)),
        format!("top={}", bp(page.top)),
        format!("bottom={}", bp(page.foot)),
        format!("inner={}", bp(page.inner)),
        format!("outer={}", bp(page.outer)),
    ];
    if !head.is_empty() {
        // A little higher than the line, which would else be said to have no room.
        out.push(format!("headheight={}", bp(head.set.line * 1.25)));
        // The line it stands on has under it the third part or so that LaTeX gives every line.
        let high = reach(&head.set).0 + head.set.line * 0.3;
        out.push(format!("headsep={}", bp((page.top - head.away - high).max(0.0))));
    } else {
        // Room for a line all the same: a head with none is given it, and the text is moved down.
        out.push(format!("headheight={}", bp(f.text.set.line * 1.25)));
        out.push("headsep=0pt".into());
    }
    if !foot.is_empty() {
        out.push(format!("footskip={}", bp((page.foot - foot.away - reach(&foot.set).1).max(0.0))));
    }
    out
}

/// Every font that something is set in beside that of the text and that of code.
fn other_fonts(f: &Form) -> BTreeSet<&str> {
    let names = f.names.iter().flat_map(|name| [&name.set, &name.number]);
    let t = &f.title_page;
    let page = [&t.title, &t.subtitle, &t.authors, &t.affiliation, &t.roles, &t.date, &t.half_title];
    let hung = [&f.figures, &f.tables].into_iter().flat_map(|hung| [&hung.caption, &hung.label]);
    let rest = [&f.ruled.cell, &f.ruled.head_cell, &f.bibliography.set, &f.lists, &f.header.set, &f.footer.set];
    let notes = [&f.notes.foot, &f.notes.end];
    let all = names
        .chain(page)
        .chain(hung)
        .chain(rest)
        .chain(notes)
        .chain(&f.contents)
        .chain(&f.items)
        .chain(&f.numbered)
        .chain(f.kinds.values().map(|kind| &kind.set))
        .chain(f.texts.values().map(|text| &text.set));
    all.filter_map(|set| set.font_beside(&f.text.set)).filter(|font| Some(*font) != code_font(f)).collect()
}

fn fonts(f: &Form) -> String {
    // Pandoc would have the fonts beside that of the text made as high as it: here the design says their sizes.
    let mut out = String::from("\\ifPDFTeX\\else\n  \\defaultfontfeatures{Ligatures=TeX}\n");
    let text = &f.text.set.font;
    if readable(text) {
        let _ = writeln!(
            out,
            "  \\IfFontExistsTF{{{text}}}{{\\setmainfont{{{text}}}\\ifdefined\\babelfont\\babelfont{{rm}}{{{text}}}\\fi}}{{}}"
        );
    }
    if let Some(code) = code_font(f).filter(|font| readable(font)) {
        let _ = writeln!(out, "  \\IfFontExistsTF{{{code}}}{{\\setmonofont{{{code}}}[Ligatures=TeXReset]}}{{}}");
    }
    out.push_str("\\fi\n");
    for font in other_fonts(f).into_iter().filter(|font| readable(font)) {
        let command = font_command(font);
        let _ = writeln!(
            out,
            "\\newcommand{{{command}}}{{}}\n\\ifPDFTeX\\else\\IfFontExistsTF{{{font}}}{{\\renewfontfamily{{{command}}}{{{font}}}}}{{}}\\fi"
        );
    }
    // Letters further apart, where the font can be told so.
    out.push_str("\\newcommand{\\spaced}[1]{\\ifPDFTeX\\else\\addfontfeature{LetterSpace=#1}\\fi}\n");
    if let Some(code) = f.marks.get("code").filter(|code| code.size > 0.0) {
        let share = part(code.size / f.text.set.size.max(1.0));
        let _ = writeln!(
            out,
            "\\makeatletter\n\\DeclareTextFontCommand{{\\texttt}}{{\\ttfamily\\fontsize{{{share}\\dimexpr\\f@size pt\\relax}}{{\\f@baselineskip}}\\selectfont}}\n\\makeatother"
        );
    }
    out
}

fn running_text(f: &Form) -> String {
    let text = &f.text.set;
    let note = if f.notes.foot.size > 0.0 { &f.notes.foot } else { text };
    let some = bp(text.line / 8.0);
    let (over, under) = (bp(f.equation.before), bp(f.equation.after));
    let mut out = format!(
        "\\renewcommand{{\\normalsize}}{{\\fontsize{{{}}}{{{}}}\\selectfont
  \\abovedisplayskip={over} plus {some} minus {some}\\belowdisplayskip={under} plus {some} minus {some}
  \\abovedisplayshortskip=0pt plus {some}\\belowdisplayshortskip=\\belowdisplayskip}}
\\renewcommand{{\\footnotesize}}{{\\fontsize{{{}}}{{{}}}\\selectfont}}
\\normalsize
\\AtBeginDocument{{\\normalsize}}
\\setlength{{\\parindent}}{{{}}}
\\setlength{{\\parskip}}{{{}}}
\\setlength{{\\topskip}}{{{}}}
\\raggedbottom
",
        bp(text.size),
        bp(text.line),
        bp(note.size),
        bp(note.line),
        bp(text.first),
        bp(between(text)),
        // The letters of the first line of a page begin where the page does.
        bp(reach(text).0),
    );
    if !text.colour.eq_ignore_ascii_case("#000000") {
        let _ = writeln!(out, "\\AtBeginDocument{{\\color[HTML]{{{}}}}}", html(&text.colour));
    }
    if text.align == Align::Justified {
        // That is what LaTeX does; the notes stand at the foot of a page that is not full.
        out.push_str("\\PassOptionsToPackage{bottom}{footmisc}\n");
    } else {
        let _ = writeln!(
            out,
            "\\PassOptionsToPackage{{bottom}}{{footmisc}}\\usepackage[document]{{ragged2e}}\n\\setlength{{\\RaggedRightParindent}}{{{}}}",
            bp(text.first)
        );
    }
    if !text.hyphenate {
        out.push_str("\\hyphenpenalty=10000\n\\exhyphenpenalty=10000\n");
    }
    if f.text.indent_always {
        out.push_str("\\usepackage{indentfirst}\n");
    }
    let alone = |least: u32| if least > 1 { 10000 } else { 0 };
    let _ = writeln!(out, "\\clubpenalty={}\n\\widowpenalty={}", alone(text.orphans), alone(text.widows));
    if let Some((every, side)) = f.page.lines {
        let side = if side == Side::Right { "right" } else { "left" };
        let _ = writeln!(
            out,
            "\\usepackage[{side}]{{lineno}}\n\\modulolinenumbers[{}]\n\\AtBeginDocument{{\\linenumbers}}",
            every.max(1)
        );
    }
    out.push_str(ROOM);
    out
}

/// What the environments of the styles are made of, and what keeps the room at the head of a page.
const ROOM: &str = "% The room between two paragraphs is the greater of what is after the one and before the other,
% and between two of the same style what that style says.
\\makeatletter
\\newcommand{\\laststyle}{}
\\ifdefined\\AddToHook\\AddToHook{para/begin}{\\global\\let\\laststyle\\@empty}\\fi
\\newcommand{\\roomafter}[3]{\\@namedef{room@#1@#2}{#3}}
\\newcommand{\\beginstyle}[3]{\\par\\def\\thisstyle{#1}%
  \\ifcsname room@\\laststyle @#1\\endcsname\\vskip-\\lastskip\\vskip\\@nameuse{room@\\laststyle @#1}\\relax
  \\else\\ifx\\thisstyle\\laststyle\\vskip-\\lastskip\\vskip#3\\relax\\else\\addvspace{#2}\\fi\\fi}
\\newcommand{\\finishstyle}[3]{\\par#2\\addvspace{#3}\\gdef\\laststyle{#1}}
\\newcommand{\\roomwithin}[1]{\\parskip=#1\\relax\\ifdim\\parskip=0pt\\else\\vskip-\\parskip\\fi\\ignorespaces}
\\newcommand{\\stylefor}[3]{\\expandafter\\let\\csname#1\\endcsname\\relax
  \\expandafter\\let\\csname end#1\\endcsname\\relax\\newenvironment{#1}{#2}{#3}}
% At the head of a page that something begins, so that the room over it is there too.
\\newif\\ifatpagehead
\\newcommand{\\pagehead}{\\vspace*{-\\topskip}\\kern-.25\\baselineskip\\prevdepth=0pt\\global\\atpageheadtrue}
\\ifdefined\\AddToHook\\AddToHook{para/begin}{\\global\\atpageheadfalse}\\fi
% What is larger than the text stands so much higher there, so that its line has its room over it and no more.
\\newcommand{\\lift}[1]{\\ifatpagehead\\ifvmode\\kern-#1\\relax\\fi\\global\\atpageheadfalse\\fi}
% The width of a line, for the next where that begins as far in as this ends.
\\newlength{\\gkafter}
\\makeatother
";

const LEVELS: [&str; 5] = ["section", "subsection", "subsubsection", "paragraph", "subparagraph"];

/// Names, by `titlesec`.
fn names(f: &Form, has: &dyn Fn(&str) -> bool) -> String {
    let mut out = String::from(
        "\\usepackage{titlesec}\n% The number of a name, as it stands in a contents and at the head of a page.\n\\NewDocumentCommand{\\headnumber}{m}{#1\\enspace\\ignorespaces}\n",
    );
    let after_room = between(&f.text.set);
    let mut usual = String::new();
    for name in &f.names {
        let Some(level) = LEVELS.get(usize::from(name.level).saturating_sub(1)) else { continue };
        let set = &name.set;
        let plain = f.plain_numbers && name.usual;
        let number = format!("\\{}Number", command(&name.word));
        let mut number_set = name.number.clone();
        if number_set.size > 0.0 {
            number_set.line = set.line.max(number_set.size * 1.2);
        }
        // Told against the name it stands before, and not against the text.
        let mut own = letters(&Set { bold: false, italic: false, ..number_set.clone() }, f);
        own.push_str(if number_set.bold { "\\bfseries" } else { "\\mdseries" });
        own.push_str(if number_set.italic { "\\itshape" } else { "\\upshape" });
        let room = if name.number_over { "\\par".to_owned() } else { format!("\\hspace{{{}}}", bp(name.number_room)) };
        let command = name_command(name);
        if !name.usual && !has(&format!("\\{command}\"")) {
            continue;
        }
        let align = match set.align {
            Align::Middle => "\\centering",
            Align::End => "\\raggedleft",
            Align::Start | Align::Justified => "\\raggedright",
        };
        let upper = if set.caps == Caps::Upper { "\\MakeUppercase" } else { "" };
        let (label, apart) = if plain && name.numbered {
            (format!("{{{own}\\the{level}}}"), bp(name.number_room))
        } else {
            (String::new(), "0pt".into())
        };
        let format = format!(
            "  \\titleformat{{\\{level}}}[block]{{\\lift{{{}}}\\normalfont{}{align}\\interlinepenalty=10000\\let\\headnumber{number}}}{{{label}}}{{{apart}}}{{{upper}}}%\n  \\titlespacing*{{\\{level}}}{{{}}}{{{}}}{{{}}}[{}]",
            bp(lift(set, f)),
            letters(set, f),
            bp(set.start),
            bp(set.before),
            bp((set.after - after_room).max(0.0)),
            bp(set.end),
        );
        let format = format.replacen("\\lift{0pt}", "", 1);
        let _ = writeln!(out, "\\NewDocumentCommand{{{number}}}{{m}}{{{{{own}#1}}{room}\\ignorespaces}}");
        if name.usual {
            let _ = writeln!(usual, "{format}%");
        } else {
            let _ = writeln!(out, "\\newcommand{{{command}}}{{%\n{format}}}");
        }
    }
    let _ = writeln!(
        out,
        "\\newcommand{{{AS_USUAL}}}{{%\n{}}}\n{AS_USUAL}",
        usual.trim_end_matches('\n').trim_end_matches('%')
    );
    out
}

/// How much higher what is so large begins at the head of a page than the running text, whose room there
/// is kept (`\\pagehead`).
fn lift(set: &Set, f: &Form) -> f64 {
    let over = |set: &Set| (set.line / 2.0 - (reach(set).0 - reach(set).1) / 2.0).max(0.0);
    let lift = over(set) - f.text.set.line / 4.0;
    if lift > 0.3 { lift } else { 0.0 }
}

/// The environments of the kinds of paragraph and of the texts of elements that the document has.
fn styles(f: &Form, has: &dyn Fn(&str) -> bool) -> String {
    let mut out = String::new();
    let mut defined: BTreeSet<String> = BTreeSet::new();
    let mut boxed = false;
    let mut pairs = String::new();
    let mut kinds: Vec<(&String, &Kind)> =
        f.kinds.iter().filter(|(_, kind)| kind.family == Family::Paragraph).collect();
    kinds.sort_by_key(|(id, _)| id.as_str());
    let mut define = |name: String, set: &Set, within: (&str, &str), out: &mut String| {
        if defined.insert(name.clone()) {
            boxed |= set.ground.is_some() || set.border.is_some();
            out.push_str(&box_colours(&name, set));
            out.push_str(&style(&name, set, f, within));
        }
    };
    for (id, kind) in kinds {
        match id.as_str() {
            "text" | "item" | "numbered" | "todo" | "draft" | "headword" | "gloss" => {}
            "quote" => define("quote".into(), &kind.set, ("", ""), &mut out),
            "code" => {
                // LaTeX's own, which reads its words as they stand, in the room and the lines of the design.
                let set = Set { first: 0.0, font: String::new(), ..kind.set.clone() };
                let mut own = String::new();
                let within = ("\\topsep=0pt\\partopsep=0pt\\codebegins", "\\codeends");
                define("verbatim".into(), &set, within, &mut own);
                out.push_str("\\let\\codebegins\\verbatim\n\\let\\codeends\\endverbatim\n\\makeatletter\n");
                out.push_str("\\renewcommand{\\verbatim@font}{\\ttfamily}\n");
                if set.ground.is_some() || set.border.is_some() {
                    // What ends it is looked for by the name of what it stands in, which is not to be the box.
                    out.push_str(
                        "\\let\\codeas\\verbatim\\renewcommand{\\codebegins}{\\def\\@currenvir{verbatim}\\codeas}
\\let\\endcodeas\\endverbatim\\renewcommand{\\codeends}{\\endcodeas\\def\\@currenvir{tcolorbox}}\n",
                    );
                }
                out.push_str("\\makeatother\n");
                out.push_str(&own);
            }
            _ if kind.group == "lines" => {
                // Every line is a paragraph, and between two stanzas is the room that is between two such.
                let set = Set { between: Some(0.0), ..kind.set.clone() };
                let name = environment(&kind.style);
                if has(&format!("{{{name}}}")) {
                    define(name, &set, ("", ""), &mut out);
                }
            }
            _ => {
                let name = environment(&kind.style);
                if has(&format!("{{{name}}}")) {
                    define(name, &kind.set, ("", ""), &mut out);
                }
            }
        }
    }
    // What the design says of two styles after one another holds over what it says of each.
    let called = |id: &str| match id {
        "quote" => Some("quote".to_owned()),
        "code" => Some("verbatim".into()),
        _ => f.kinds.get(id).filter(|kind| !kind.style.is_empty()).map(|kind| environment(&kind.style)),
    };
    for pair in &f.follows {
        if let (Some(after), Some(style)) = (called(&pair.after), called(&pair.style))
            && has(&format!("{{{style}}}"))
        {
            let _ = writeln!(pairs, "\\roomafter{{{after}}}{{{style}}}{{{}}}", bp(pair.room));
        }
    }
    for text in f.texts.values() {
        let name = environment(&text.word);
        if has(&format!("{{{name}}}")) {
            define(name, &text.set, ("", ""), &mut out);
        }
    }
    if !pairs.is_empty() {
        let _ = write!(out, "\\makeatletter\n{pairs}\\makeatother\n");
    }
    if boxed {
        out.insert_str(
            0,
            "\\IfFileExists{tcolorbox.sty}{\\usepackage{tcolorbox}}{}
\\ifdefined\\tcbset
  \\tcbuselibrary{skins,breakable}
  \\tcbset{plainbox/.style={enhanced,breakable,sharp corners,boxrule=0pt,frame hidden,left=0pt,right=0pt,top=0pt,bottom=0pt,before skip=0pt,after skip=0pt}}
\\else
  \\newenvironment{tcolorbox}[1][]{}{}
\\fi\n",
        );
    }
    out
}

/// The sign before an item as LaTeX has it in every font.
fn item_sign(sign: &str) -> String {
    match sign.trim() {
        "•" => "\\textbullet".into(),
        "–" => "\\textendash".into(),
        "—" => "\\textemdash".into(),
        "*" => "\\textasteriskcentered".into(),
        "·" => "\\textperiodcentered".into(),
        other => escape(other),
    }
}

/// The number before an item, with what counts in it as `enumitem` reads it: `1.` is `\\arabic*.`.
fn item_number(sign: &str) -> String {
    let sign = sign.trim();
    let Some(at) = sign.find(|c: char| c.is_ascii_alphanumeric()) else { return "\\arabic*.".into() };
    let counts = match sign.as_bytes()[at] {
        b'a' => "\\alph*",
        b'A' => "\\Alph*",
        b'i' => "\\roman*",
        b'I' => "\\Roman*",
        _ => "\\arabic*",
    };
    format!("{}{counts}{}", escape(&sign[..at]), escape(&sign[at + 1..]))
}

/// Lists, by `enumitem`.
fn lists(f: &Form) -> String {
    let mut out =
        String::from("\\usepackage{enumitem}\n\\renewcommand{\\tightlist}{}\n\\setlist{partopsep=0pt,parsep=0pt}\n");
    for (what, items) in [("itemize", &f.items), ("enumerate", &f.numbered)] {
        for (deep, set) in items.iter().enumerate().take(4) {
            let above = if deep == 0 { 0.0 } else { items[deep - 1].start };
            let start = if set.start > above { set.start - above } else { set.start };
            let sign = if what == "itemize" { item_sign(&set.sign) } else { item_number(&set.sign) };
            let _ = writeln!(
                out,
                "\\setlist[{what},{}]{{label={{{sign}}},leftmargin={},labelsep={},topsep={},itemsep={}}}",
                deep + 1,
                bp(start),
                bp(set.sign_room),
                bp(if deep == 0 { set.before.max(set.after) } else { 0.0 }),
                bp(between(set)),
            );
        }
    }
    if let (Some(head), Some(gloss)) = (f.kinds.get("headword"), f.kinds.get("gloss")) {
        let _ = writeln!(
            out,
            "\\setlist[description]{{style=nextline,font=\\normalfont{},leftmargin={},labelindent={},topsep={},itemsep={}}}",
            letters(&head.set, f),
            bp(gloss.set.start),
            bp(head.set.start),
            bp(head.set.before),
            bp(head.set.before.max(gloss.set.after)),
        );
    }
    out
}

/// What stands beside the lines of a text: numbers, and words in the margin.
fn verse(f: &Form, has: &dyn Fn(&str) -> bool) -> String {
    let verse = &f.verse;
    let size = f.text.set.size;
    let mut out = String::new();
    for (what, set, gap) in [
        ("linenumber", &verse.number, verse.numbers_gap),
        ("linemargin", &verse.margin, verse.annotations_gap(verse.side)),
    ] {
        let words = lifted(set, size, "#2");
        for (side, how) in [
            ("left", format!("\\leavevmode\\llap{{{words}\\hspace{{#1}}}}")),
            ("right", format!("\\unskip\\nobreak\\hfill\\rlap{{\\hspace{{#1}}{words}}}")),
        ] {
            if has(&format!("{what}{side}")) {
                let _ = writeln!(out, "\\newcommand{{\\{what}{side}}}[2][{}]{{{how}}}", bp(gap));
            }
        }
    }
    if has("stanzaroom") {
        let room = f.kinds.get("line").map_or(0.0, |line| between(&line.set));
        let _ = writeln!(out, "\\newcommand{{\\stanzaroom}}{{\\par\\addvspace{{{}}}}}", bp(room));
    }
    out
}

/// The lines of a title page, each an environment of its own, and
/// `\maketitle`, which has those that something is said of.
fn title_styles(f: &Form, has: &dyn Fn(&str) -> bool) -> String {
    let page = &f.title_page;
    let lifted_by = |set: &Set| match lift(set, f) {
        0.0 => String::new(),
        by => format!("\\lift{{{}}}", bp(by)),
    };
    let mut out = String::new();
    if has("{HalfTitle}") {
        out.push_str(&style("HalfTitle", &page.half_title, f, (&lifted_by(&page.half_title), "")));
    }
    if !has("maketitle") {
        return out;
    }
    let lines = [
        ("Title", "title", &page.title),
        ("Subtitle", "subtitle", &page.subtitle),
        ("Author", "author", &page.authors),
        ("Affiliation", "affiliation", &page.affiliation),
        ("Role", "role", &page.roles),
        ("Date", "date", &page.date),
    ];
    for (name, _, set) in &lines {
        let lift = if *name == "Title" { lifted_by(set) } else { String::new() };
        out.push_str(&style(name, set, f, (&lift, "")));
    }
    out.push_str("\\makeatletter\n");
    for (_, said, _) in lines.iter().filter(|line| !matches!(line.1, "title" | "author" | "date")) {
        let _ = writeln!(out, "\\newcommand{{\\{said}}}[1]{{\\gdef\\@{said}{{#1}}}}\n\\{said}{{}}");
    }
    out.push_str("\\renewcommand{\\maketitle}{\\par");
    for (name, said, _) in &lines {
        let _ = write!(out, "%\n  \\ifx\\@{said}\\@empty\\else\\begin{{{name}}}\\@{said}\\end{{{name}}}\\fi");
    }
    // A document may have more than one, each with what is said of it alone.
    for (_, said, _) in &lines {
        let _ = write!(out, "%\n  \\{said}{{}}");
    }
    out.push_str("}\n\\makeatother\n");
    out
}

/// What stands before the number of a page: a row of signs, or nothing.
fn filled(with: &str) -> String {
    let sign = with.trim();
    if sign.is_empty() { "\\hfill".into() } else { format!("\\titlerule*[0.6em]{{{}}}", escape(sign)) }
}

/// The contents and the lists, by `titletoc`.
fn contents(f: &Form, has: &dyn Fn(&str) -> bool) -> String {
    if !["tableofcontents", "listoffigures", "listoftables", "printcontents", "printlist"].iter().any(|w| has(w)) {
        return String::new();
    }
    let mut out = String::from("\\usepackage{titletoc}\n");
    let entry = |of: &str, set: &Set, fill: &str, out: &mut String| {
        let hangs = -set.first.min(0.0);
        let back = if hangs > 0.0 { format!("\\hspace*{{-{}}}", bp(hangs)) } else { String::new() };
        let _ = writeln!(
            out,
            "\\titlecontents{{{of}}}[{}]{{\\addvspace{{{}}}\\normalfont{}}}{{{back}\\thecontentslabel\\enspace}}{{{back}}}{{{}\\contentspage}}[{}]",
            bp(set.start),
            bp(between(set)),
            letters(set, f),
            filled(fill),
            if set.with_next { "\\nobreak" } else { "" },
        );
    };
    for (level, (of, set)) in LEVELS.iter().zip(&f.contents).enumerate() {
        entry(of, set, f.contents_fill.get(level).map_or("", String::as_str), &mut out);
    }
    for of in ["figure", "table"] {
        entry(of, &f.lists, &f.lists_fill, &mut out);
    }
    let end = f.contents.first().map_or(0.0, |set| set.end);
    let _ = write!(
        out,
        "\\contentsmargin{{{}}}
\\setcounter{{tocdepth}}{{{}}}
% The name over each is written where it stands, as any other name is.
\\makeatletter
\\renewcommand{{\\tableofcontents}}{{\\@starttoc{{toc}}}}
\\renewcommand{{\\listoffigures}}{{\\@starttoc{{lof}}}}
\\renewcommand{{\\listoftables}}{{\\@starttoc{{lot}}}}
\\makeatother
",
        bp(end),
        f.contents_depth
    );
    out
}

/// The kind of float of a label of the writer's own, `Map`: its letters, after the program's own sign so that it is
/// none that LaTeX has already.
pub(crate) fn own_float(label: &str) -> String {
    let letters: String = label.chars().filter(char::is_ascii_alphabetic).map(|c| c.to_ascii_lowercase()).collect();
    format!("gk{}", if letters.is_empty() { "label" } else { &letters })
}

/// Figures and tables, and what is said of them.
fn things(f: &Form, p: &Particulars) -> String {
    let mut out = String::from("\\usepackage{float}\n\\usepackage{graphicx}\n\\usepackage{needspace}\n");
    if p.flows {
        out.push_str("\\usepackage{wrapfig}\n");
    }
    // A note in what is said of a figure would else be lost with the box that the figure is.
    out.push_str(
        "\\IfFileExists{footnotehyper.sty}{\\usepackage{footnotehyper}}{\\usepackage{footnote}}\n\\makesavenoteenv{figure}\n",
    );
    if p.flows {
        out.push_str("\\makesavenoteenv{wrapfigure}\n");
    }
    let _ = writeln!(out, "\\setlength{{\\intextsep}}{{{}}}", bp((f.figures.before + f.figures.after) / 2.0));
    for (name, list, hung) in [("FigureCaption", "lof", &f.figures), ("TableCaption", "lot", &f.tables)] {
        let (before, after) = if hung.caption_over { (0.0, hung.caption_room) } else { (hung.caption_room, 0.0) };
        let keep = Set { before, after, with_next: hung.caption_over, between: None, ..hung.caption.clone() };
        let of = if list == "lof" { "figure" } else { "table" };
        // What stands at a side has what is said of it at that side: told by the first that is given.
        out.push_str(&style(name, &keep, f, ("", "")));
        // Its label, told against what is said with it.
        let label = &hung.label;
        let mut own = letters(&Set { line: 0.0, bold: false, italic: false, ..label.clone() }, f);
        own.push_str(if label.bold { "\\bfseries" } else { "\\mdseries" });
        own.push_str(if label.italic { "\\itshape" } else { "\\upshape" });
        let after = if hung.label_over { "\\\\".to_owned() } else { format!("\\hspace{{{}}}", bp(hung.label_room)) };
        let _ = writeln!(out, "\\newcommand{{\\{of}label}}[1]{{{{{own}#1}}{after}\\ignorespaces}}");
        let _ = writeln!(
            out,
            "\\newcommand{{\\{of}listed}}[1]{{\\phantomsection\\addcontentsline{{{list}}}{{{of}}}{{#1}}}}"
        );
    }
    // A label of the writer's own is a kind of float of its own, as one would make it in LaTeX: with its own list,
    // which `\listof` writes, and its name.
    // Two that have the same letters are one.
    let mut own: std::collections::BTreeMap<String, &str> = std::collections::BTreeMap::new();
    for written in f.things.values() {
        let label = written.label.as_str();
        if !matches!(label, "" | "figure" | "table" | "equation") {
            let at = own.entry(own_float(label)).or_insert(label);
            *at = (*at).min(label);
        }
    }
    for (float, label) in own {
        let _ = writeln!(out, "\\newfloat{{{float}}}{{htbp}}{{l{float}}}\\floatname{{{float}}}{{{}}}", escape(label));
    }
    if p.tables {
        let ruled = &f.ruled;
        let cell = &ruled.cell;
        let _ = write!(
            out,
            "\\usepackage{{longtable,booktabs,array,calc,colortbl}}
\\newcounter{{none}}
\\usepackage{{etoolbox}}
\\makeatletter
\\patchcmd\\longtable{{\\par}}{{\\if@noskipsec\\mbox{{}}\\fi\\par}}{{}}{{}}
\\makeatother
\\makesavenoteenv{{longtable}}
\\setlength{{\\tabcolsep}}{{{sides}}}
\\setlength{{\\heavyrulewidth}}{{{outer}}}
\\setlength{{\\lightrulewidth}}{{{inner}}}
\\setlength{{\\arrayrulewidth}}{{{inner}}}
\\setlength{{\\aboverulesep}}{{0pt}}
\\setlength{{\\belowrulesep}}{{0pt}}
\\setlength{{\\LTpre}}{{0pt}}
\\setlength{{\\LTpost}}{{0pt}}
\\arrayrulecolor[HTML]{{{colour}}}
% The text of the cells, and that of the cells of a head.
\\newcommand{{\\tabletext}}{{{text}\\parskip=0pt\\parindent=0pt\\renewcommand{{\\arraystretch}}{{{stretch}}}}}
\\newcommand{{\\tablehead}}[1]{{{{{head}#1}}}}
",
            sides = bp(ruled.cell_sides),
            outer = bp(ruled.outer_width),
            inner = bp(ruled.line_width),
            colour = html(&ruled.line_colour),
            text = letters(cell, f),
            stretch = part((cell.line + 2.0 * ruled.cell_room) / cell.line.max(1.0)),
            head = letters(&Set { size: 0.0, line: 0.0, ..ruled.head_cell.clone() }, f),
        );
    }
    out
}

fn notes(f: &Form, p: &Particulars, has: &dyn Fn(&str) -> bool) -> String {
    let n = &f.notes;
    let size = f.text.set.size;
    let foot = &n.foot;
    let room = between(foot);
    let width = if n.line > 0.0 { n.line_width } else { 0.0 };
    let rule = if width > 0.0 {
        format!("{{\\color[HTML]{{{}}}\\hrule width {} height {}}}", html(&n.line_colour), bp(n.line), bp(width))
    } else {
        String::new()
    };
    let under = bp(n.after + width);
    let text = format!(
        "{}{}",
        letters(&Set { size: 0.0, line: 0.0, ..foot.clone() }, f),
        stands(&Set { start: 0.0, first: 0.0, end: 0.0, ..foot.clone() }, f)
    );
    let mut out = format!(
        "\\usepackage{{footmisc}}
\\makeatletter
\\renewcommand{{\\@makefnmark}}{{\\hbox{{{call}}}}}
\\renewcommand{{\\@makefntext}}[1]{{{text}\\parskip=0pt\\noindent{number}\\hspace{{{apart}}}#1}}
\\setlength{{\\footnotesep}}{{{sep}}}
\\setlength{{\\skip\\footins}}{{{over} plus 2bp}}
\\renewcommand{{\\footnoterule}}{{\\kern-{under}{rule}\\kern{after}}}
\\makeatother
",
        call = lifted(&n.call, size, "\\@thefnmark"),
        number = lifted(&n.foot_number, foot.size, "\\@thefnmark"),
        apart = bp(foot.sign_room),
        sep = bp(foot.line * 0.7 + room),
        over = bp(n.before + n.after + width),
        after = bp(n.after),
    );
    if p.lettered_footnotes {
        out.push_str("\\renewcommand{\\thefootnote}{\\alph{footnote}}\n");
    }
    if has("gk-notes") || n.at_end || p.lettered_footnotes {
        out.push_str(&style("Endnotes", &n.end, f, ("", "")));
    }
    out
}

/// The list of works: how its entries stand, for Pandoc's and for that of BibLaTeX.
fn works(f: &Form) -> String {
    let set = &f.bibliography.set;
    let hangs = -set.first.min(0.0);
    format!(
        "\\ifcsname CSLReferences\\endcsname
\\renewenvironment{{CSLReferences}}[2]{{\\begin{{list}}{{}}{{\\leftmargin={start}\\itemindent={first}\\topsep=0pt\\partopsep=0pt\\parsep=0pt\\itemsep={between}}}{letters}}}{{\\end{{list}}}}
% A sign before an entry stands in what hangs, and takes more where it is wider.
\\renewcommand{{\\CSLLeftMargin}}[1]{{\\settowidth{{\\csllabelwidth}}{{#1\\enspace}}\\ifdim\\csllabelwidth<{hangs}\\setlength{{\\csllabelwidth}}{{{hangs}}}\\fi\\makebox[\\csllabelwidth][l]{{#1}}}}
\\renewcommand{{\\CSLRightInline}}[1]{{#1}}
\\fi
\\ifcsname bibfont\\endcsname
\\renewcommand*{{\\bibfont}}{{{letters}}}
\\setlength{{\\bibhang}}{{{hangs}}}
\\setlength{{\\bibitemsep}}{{{between}}}
\\fi
",
        start = bp(set.start),
        first = bp(set.first),
        between = bp(f.bibliography.between),
        letters = letters(set, f),
        hangs = bp(hangs),
    )
}

/// LaTeX's name of a way to write the number of a page.
fn numbers(numbers: Numbers) -> &'static str {
    match numbers {
        Numbers::Arabic => "arabic",
        Numbers::Roman => "Roman",
        Numbers::RomanLower => "roman",
        Numbers::Letters => "Alph",
        Numbers::LettersLower => "alph",
    }
}

/// The head and the foot, by `fancyhdr`. The first page of the document has
/// the style `plain`, and one that an element of the first level begins the style `opener`.
fn margins(f: &Form, p: &Particulars) -> String {
    // Two names can follow the pages: that of the element so deep, and of one deeper within it.
    let mut levels: Vec<u8> = [&f.header, &f.footer]
        .iter()
        .flat_map(|margin| [&margin.right, &margin.left, &margin.first, &margin.opener])
        .flat_map(Sides::items)
        .filter_map(|item| if let Item::Name(level) = item { Some(*level) } else { None })
        .collect();
    levels.sort_unstable();
    levels.dedup();
    let mut out = String::from(
        "\\usepackage{fancyhdr}\n\\pagestyle{fancy}\n\\renewcommand{\\headrulewidth}{0pt}\n\\renewcommand{\\footrulewidth}{0pt}\n",
    );
    let margins = [(&f.header, "head"), (&f.footer, "foot")];
    if margins.iter().any(|(m, _)| m.right.items().chain(m.left.items()).any(|item| *item == Item::Pages)) {
        out.push_str("\\usepackage{lastpage}\n");
    }
    for (at, of) in LEVELS.iter().enumerate().take(3) {
        let level = at as u8 + 1;
        let name = if f.plain_numbers { format!("\\the{of}\\enspace #1") } else { "#1".to_owned() };
        let says = match levels.iter().position(|l| *l == level) {
            Some(0) => format!("\\markboth{{{name}}}{{}}"),
            Some(_) => format!("\\markright{{{name}}}"),
            // What stands over them has another name than that of the element before.
            None if levels.first().is_some_and(|first| level < *first) => "\\markboth{}{}".into(),
            None => String::new(),
        };
        let _ = writeln!(out, "\\renewcommand{{\\{of}mark}}[1]{{{says}}}");
    }
    // How the pages are numbered from the first, until an element says otherwise (`page_numbers`).
    let _ = writeln!(out, "{}", numbered(f.page.numbers));
    let of = |wanted: &dyn Fn(&Margin) -> (Sides, Sides)| {
        let mut out = String::from("\\fancyhf{}");
        for (margin, which) in margins {
            let (right, left) = wanted(margin);
            let both: &[(&Sides, &str)] = if f.page.facing { &[(&right, "O"), (&left, "E")] } else { &[(&right, "")] };
            for (sides, pages) in both {
                for (slot, items) in [("L", &sides.left), ("C", &sides.center), ("R", &sides.right)] {
                    let words: String = items.iter().map(|item| margin_item(item, &levels, margin.set.caps)).collect();
                    if !words.trim().is_empty() {
                        let _ = write!(
                            out,
                            "%\n  \\fancy{which}[{slot}{pages}]{{{{\\normalfont{}\\strut {words}}}}}",
                            letters(&margin.set, f)
                        );
                    }
                }
            }
        }
        out
    };
    let one = |sides: &Sides| (sides.clone(), sides.clone());
    let _ = writeln!(out, "{}", of(&|m: &Margin| (m.right.clone(), m.left.clone())));
    let _ = writeln!(out, "\\fancypagestyle{{plain}}{{{}}}", of(&|m: &Margin| one(&m.first)));
    let _ = writeln!(out, "\\fancypagestyle{{opener}}{{{}}}", of(&|m: &Margin| one(&m.opener)));
    out.push_str("\\AtBeginDocument{\\thispagestyle{plain}}\n");
    if f.page.facing {
        out.push_str(
            "% A page with nothing on it, before one that is to stand at the right.\n\\renewcommand{\\cleardoublepage}{\\clearpage\\ifodd\\value{page}\\else\\hbox{}\\thispagestyle{empty}\\newpage\\fi}\n",
        );
    }
    let _ = p;
    out
}

fn margin_item(item: &Item, levels: &[u8], caps: Caps) -> String {
    let words = match item {
        Item::Page => return "\\gkpage{}".into(),
        Item::Pages => return "\\pageref*{LastPage}".into(),
        Item::Name(level) if levels.first() == Some(level) => "\\leftmark{}".to_owned(),
        Item::Name(_) => "\\rightmark{}".to_owned(),
        // The spaces as they stand, each of them; those that are wider by what LaTeX calls them.
        Item::Words(words) => {
            escape(words).replace('\u{2003}', "\\quad ").replace('\u{2002}', "\\enspace ").replace("  ", "\\enspace ")
        }
    };
    if caps == Caps::Upper { format!("\\MakeUppercase{{{words}}}") } else { words }
}

// ---- what is written in the text

/// A title page: LaTeX's own title, set where it stands, with the lines
/// that the class has no command for said by commands of the preamble.
pub fn title_page(title: &[Value], lines: &[(&str, Vec<String>)]) -> Value {
    let tex = |s: &str| json!({"t": "RawInline", "c": ["latex", s]});
    let mut line: Vec<Value> = vec![tex("\\title{")];
    line.extend(title.iter().cloned());
    for (style, said) in lines.iter().filter(|(_, said)| !said.is_empty()) {
        line.push(tex(&format!("}}\n\\{}{{", style.to_lowercase())));
        for (n, words) in said.iter().enumerate() {
            if n > 0 {
                line.push(tex("\\\\"));
            }
            line.extend(meta_text(words)["c"].as_array().cloned().unwrap_or_default());
        }
    }
    line.push(tex("}\n\\maketitle"));
    json!({"t": "Plain", "c": line})
}

/// The style of BibLaTeX that comes closest to a reference style, for those
/// who keep their citations as commands.
pub fn biblatex_style(style: &str, kind: &str) -> &'static str {
    let s = style.to_ascii_lowercase();
    if s.starts_with("apa") {
        "apa"
    } else if s.starts_with("modern-language-association") {
        "mla"
    } else if s.starts_with("chicago-author-date") || s.starts_with("turabian-author-date") {
        "chicago-authordate"
    } else if s.starts_with("chicago") || s.starts_with("turabian") {
        "chicago-notes"
    } else if s.starts_with("ieee") {
        "ieee"
    } else if s.starts_with("nature") {
        "nature"
    } else if s.starts_with("science") {
        "science"
    } else if s.starts_with("oscola") {
        "oscola"
    } else if s.starts_with("mhra") {
        "mhra"
    } else {
        match kind {
            "note" => "verbose-ibid",
            "numeric" => "numeric",
            "label" => "alphabetic",
            _ => "authoryear",
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn escaping() {
        assert_eq!(
            escape("R&D: 50% of $5 #1 a_b {x} ~ ^ \\"),
            "R\\&D: 50\\% of \\$5 \\#1 a\\_b \\{x\\} \\textasciitilde{} \\textasciicircum{} \\textbackslash{}"
        );
    }

    #[test]
    fn styles_of_biblatex() {
        assert_eq!(biblatex_style("chicago-notes-bibliography", "note"), "chicago-notes");
        assert_eq!(biblatex_style("chicago-author-date", "author-date"), "chicago-authordate");
        assert_eq!(biblatex_style("apa", "author-date"), "apa");
        assert_eq!(biblatex_style("the-journal-of-hellenic-studies", "author-date"), "authoryear");
        assert_eq!(biblatex_style("something", "note"), "verbose-ibid");
    }

    #[test]
    fn what_a_style_is_called_can_be_the_name_of_an_environment_and_of_a_command() {
        assert_eq!(environment("Stage Direction"), "StageDirection");
        assert_eq!(environment("Letter 2"), "Letter2");
        assert_eq!(environment("Brev på"), "Brevpxe5");
        assert_eq!(environment("Abstract"), "abstract", "what a class of a journal looks for");
        assert_eq!(command("Heading Appendix 2"), "HeadingAppendixTwo");
    }

    #[test]
    fn the_signs_of_items_count_as_they_are_said_to() {
        assert_eq!(item_number("1."), "\\arabic*.");
        assert_eq!(item_number("(a)"), "(\\alph*)");
        assert_eq!(item_number("i."), "\\roman*.");
        assert_eq!(item_sign("•"), "\\textbullet");
        assert_eq!(item_sign("%"), "\\%");
    }
}
