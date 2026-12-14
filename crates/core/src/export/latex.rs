//! The design of a document for LaTeX: what its preamble says, and what is
//! written around a paragraph, a caption, a name or a title page. One column,
//! plain: whoever goes on with the file has commands of LaTeX that they know.

use std::fmt::Write as _;

use serde_json::{Value, json};

use super::Particulars;
use super::form::{Align, Caps, Form, Name, Set};
use crate::document::pandoc::meta_text;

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
fn pt(points: f64) -> String {
    format!("{}bp", (points * 100.0).round() / 100.0)
}

/// What the preamble says of the document.
pub fn settings(f: &Form, p: &Particulars) -> Settings {
    let mut variables = vec![("documentclass".to_owned(), "article".to_owned())];
    let page = &f.page;
    variables.push((
        "geometry".into(),
        format!(
            "paperwidth={},paperheight={},top={},bottom={},inner={},outer={}",
            pt(page.width),
            pt(page.height),
            pt(page.top),
            pt(page.foot),
            pt(page.inner),
            pt(page.outer)
        ),
    ));
    let mut header = String::from(
        "\\usepackage{xcolor}\\usepackage{float}\\usepackage{wrapfig}\\usepackage{needspace}\n\\newlength{\\gkafter}\n\\fancypagestyle{opener}{}\n",
    );
    header.insert_str(0, "\\usepackage{fancyhdr}\n");
    if p.grounds {
        header.push_str("\\newcommand{\\gkground}[2]{\\colorbox[HTML]{#1}{#2}}\n");
    }
    for name in f.names.iter().filter(|name| !name.usual) {
        let _ = writeln!(header, "\\newcommand{{{}}}{{}}", name_command(name).trim());
    }
    Settings { variables, header, number_sections: f.plain_numbers }
}

/// The command of the document's own that stands before a name that is in
/// another style than most that stand as deep: what comes next is set so.
pub fn name_command(name: &Name) -> String {
    let letters: String = name.word.chars().filter(char::is_ascii_alphabetic).collect();
    let deep = (b'a' + name.level.min(25)) as char;
    format!("\\gk{letters}{deep} ")
}

/// The size, the lines, the font, the colour and the letters of a set, where they are not those of `text`.
pub fn letters(set: &Set, text: &Set) -> String {
    let mut out = String::new();
    if let Some(size) = set.size_beside(text) {
        let line = if set.line > 0.0 { set.line } else { size * 1.2 };
        let _ = write!(out, "\\fontsize{{{}}}{{{}}}\\selectfont ", pt(size), pt(line));
    }
    let safe = |f: &&str| !f.chars().any(|c| "#%&_^~$\\{}".contains(c));
    if let Some(family) = set.font_beside(text).filter(safe) {
        let _ =
            write!(out, "\\ifdefined\\IfFontExistsTF\\IfFontExistsTF{{{family}}}{{\\fontspec{{{family}}}}}{{}}\\fi ");
    }
    if let Some(hex) = set.colour_beside(text) {
        let _ = write!(out, "\\color[HTML]{{{}}}", hex.to_ascii_uppercase());
    }
    if set.bold {
        out.push_str("\\bfseries ");
    }
    if set.italic {
        out.push_str("\\itshape ");
    }
    if set.caps == Caps::Small {
        out.push_str("\\scshape ");
    }
    out
}

fn stands(align: Align) -> &'static str {
    match align {
        Align::Middle => "\\centering ",
        Align::End => "\\raggedleft ",
        Align::Start => "\\raggedright ",
        Align::Justified => "",
    }
}

/// What is written around a paragraph, or several, that are set so: a group
/// that says what is other than in `text`, and what closes it.
pub fn around(set: &Set, text: Option<&Set>) -> (String, String) {
    let mut open = String::from("{\\par");
    if set.before > 0.0 {
        let _ = write!(open, "\\vspace{{{}}}", pt(set.before));
    }
    let _ = write!(open, "\\leftskip={}\\rightskip={}\\parindent={} ", pt(set.start), pt(set.end), pt(set.first));
    open.push_str(&letters(set, text.unwrap_or(&Set::default())));
    open.push_str(stands(set.align));
    open.push_str("\\noindent ");
    let mut close = String::from("\\par");
    if set.with_next {
        close.push_str("\\nobreak");
    }
    if set.after > 0.0 {
        let _ = write!(close, "\\vspace{{{}}}", pt(set.after));
    }
    close.push('}');
    (open, close)
}

/// What is written around what is said of a figure or a table: kept on the page with what it stands `over`.
pub fn around_caption(set: &Set, text: &Set, over: bool) -> (String, String) {
    let open = format!("{{{}{}\\setlength{{\\parindent}}{{0pt}}", stands(set.align), letters(set, text));
    (open, if over { "\\par}\\nopagebreak" } else { "\\par}" }.into())
}

/// A title page: LaTeX's own title, set where it stands.
pub fn title_page(title: &[Value], lines: &[(&str, Vec<String>)]) -> Value {
    let tex = |s: &str| json!({"t": "RawInline", "c": ["latex", s]});
    let words = |s: &str| meta_text(s)["c"].as_array().cloned().unwrap_or_default();
    let of = |style: &str| lines.iter().find(|(s, _)| *s == style).map_or(&[][..], |(_, lines)| lines);
    let mut line: Vec<Value> = vec![tex("\\title{")];
    line.extend(title.iter().cloned());
    for subtitle in of("Subtitle") {
        line.push(tex("\\\\[0.35em]{\\large "));
        line.extend(words(subtitle));
        line.push(tex("}"));
    }
    line.push(tex("}\\author{"));
    let mut any = false;
    for (style, open, close) in [("Author", "", ""), ("Affiliation", "{\\small ", "}"), ("Role", "", "")] {
        for said in of(style) {
            if std::mem::replace(&mut any, true) {
                line.push(tex("\\\\"));
            }
            line.push(tex(open));
            line.extend(words(said));
            line.push(tex(close));
        }
    }
    line.push(tex("}\\date{"));
    of("Date").iter().for_each(|date| line.extend(words(date)));
    line.push(tex("}\\maketitle"));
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
