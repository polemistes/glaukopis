//! The citations of two engines measured against each other (stage 2 of
//! `docs/plans/a-general-writing-program.md`): for every reference style
//! that comes with Glaukopis, the same citations, of the same BibLaTeX
//! file, set once by Pandoc's citeproc and once by Typst's own `cite` and
//! `bibliography`. Nothing of the application uses this. What matters is
//! whether a style is followed correctly (the owner, 2026-11-29); where the
//! two engines differ, one of them follows it wrongly, and the report says
//! where to look.
//!
//! Run with `cargo test -p glaukopis-core --lib citations_of_two_engines -- --ignored --nocapture`;
//! the report is written to `GLAUKOPIS_CITATIONS_OUT`, or to
//! `target/citations-measured`. Pandoc must be installed.

use std::collections::BTreeMap;
use std::fmt::Write as _;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

use typst::layout::{Frame, FrameItem, Point, Transform};
use typst::text::FontStyle;

use crate::testing::by_typst;

/// The references, as BibLaTeX, which both engines read.
const BIB: &str = r#"
@book{hall2001,
  author = {Hall, Margaret},
  title = {The Shape of Rivers},
  subtitle = {A History of Maps},
  publisher = {Northern Press},
  location = {Bergen},
  date = {2001},
}
@article{dunn1998,
  author = {Dunn, Peter and Okafor, Grace},
  title = {Tides and the Calendar},
  journaltitle = {Journal of Coastal Studies},
  volume = {12},
  number = {3},
  pages = {201--234},
  date = {1998},
  doi = {10.1234/jcs.1998.12.3.201},
}
@article{many2015,
  author = {Lund, Kari and Berg, Ole and Novak, Ana and Silva, Tomás and Weiss, Jonas},
  title = {Five Hands on One Map},
  journaltitle = {Cartographica},
  volume = {50},
  pages = {1--19},
  date = {2015},
}
@book{three2010,
  author = {Ahmed, Sara and Brown, Lee and Chen, Mei},
  title = {Lines on Water},
  publisher = {Coast Books},
  location = {London},
  date = {2010},
}
@incollection{reed2005,
  author = {Reed, Thomas},
  title = {Harbours Drawn by Hand},
  booktitle = {Maps of the North Sea},
  editor = {Vik, Ingrid and Moss, Arthur},
  publisher = {Northern Press},
  location = {Bergen},
  pages = {45--67},
  date = {2005},
}
@book{hall2001b,
  author = {Hall, Margaret},
  title = {Coastlines},
  publisher = {Northern Press},
  location = {Bergen},
  date = {2001},
}
@online{tides2020,
  author = {Park, June},
  title = {Reading Old Tide Tables},
  url = {https://example.org/tides},
  urldate = {2024-03-05},
  date = {2020-06-01},
  organization = {The Tide Archive},
}
@thesis{moe2018,
  author = {Moe, Lina},
  title = {Coastal Names in Norse Sources},
  type = {phdthesis},
  institution = {University of Bergen},
  date = {2018},
}
@book{herodotus1998,
  author = {Herodotus},
  title = {The Histories},
  translator = {Waterfield, Robin},
  edition = {2},
  publisher = {Oxford University Press},
  location = {Oxford},
  date = {1998},
}
@report{survey2012,
  author = {{Norwegian Mapping Authority}},
  title = {Survey of the Western Coast},
  type = {techreport},
  institution = {Norwegian Mapping Authority},
  location = {Hønefoss},
  date = {2012},
}
"#;

/// A citation as each engine is given it: Pandoc's Markdown and Typst's
/// markup, written where a writer would put it in a sentence.
struct Case {
    what: &'static str,
    pandoc: &'static str,
    typst: &'static str,
}

const CASES: &[Case] = &[
    Case { what: "a book", pandoc: "As shown [@hall2001].", typst: "As shown @hall2001." },
    Case {
        what: "a page, said as \"p. 45\"",
        pandoc: "As shown [@hall2001, p. 45].",
        typst: "As shown @hall2001[p. 45].",
    },
    Case { what: "a page, the number alone", pandoc: "As shown [@hall2001, 45].", typst: "As shown @hall2001[45]." },
    Case {
        what: "pages of an article",
        pandoc: "As measured [@dunn1998, pp. 210-12].",
        typst: "As measured @dunn1998[pp. 210–12].",
    },
    Case { what: "a chapter", pandoc: "As told [@hall2001, chap. 3].", typst: "As told @hall2001[chap. 3]." },
    Case {
        what: "words before (see)",
        pandoc: "As shown [see @hall2001, p. 50].",
        typst: "As shown see @hall2001[p. 50].",
    },
    Case {
        what: "words after",
        pandoc: "As shown [@hall2001, p. 51, emphasis added].",
        typst: "As shown @hall2001[p. 51, emphasis added].",
    },
    Case {
        what: "two works in one citation",
        pandoc: "Both agree [@hall2001; @dunn1998].",
        typst: "Both agree @hall2001 @dunn1998.",
    },
    Case {
        what: "the same work again, at once",
        pandoc: "Again [@dunn1998, p. 220].",
        typst: "Again @dunn1998[p. 220].",
    },
    Case {
        what: "the author named in the sentence",
        pandoc: "@three2010 argue so.",
        typst: "#cite(<three2010>, form: \"prose\") argue so.",
    },
    Case {
        what: "the author left out",
        pandoc: "Hall says so [-@hall2001b].",
        typst: "Hall says so #cite(<hall2001b>, form: \"year\").",
    },
    Case { what: "five authors", pandoc: "As drawn [@many2015].", typst: "As drawn @many2015." },
    Case {
        what: "two works of one author in one year",
        pandoc: "As she wrote [@hall2001; @hall2001b].",
        typst: "As she wrote @hall2001 @hall2001b.",
    },
    Case { what: "a chapter in an edited book", pandoc: "As drawn [@reed2005, 50].", typst: "As drawn @reed2005[50]." },
    Case { what: "a web page", pandoc: "As read [@tides2020].", typst: "As read @tides2020." },
    Case { what: "a thesis", pandoc: "As named [@moe2018].", typst: "As named @moe2018." },
    Case {
        what: "a translation in a second edition",
        pandoc: "As told [@herodotus1998, 2.5].",
        typst: "As told @herodotus1998[2.5].",
    },
    Case { what: "an institution as author", pandoc: "As surveyed [@survey2012].", typst: "As surveyed @survey2012." },
    Case {
        what: "a work cited before, after another",
        pandoc: "Once more [@hall2001, p. 60].",
        typst: "Once more @hall2001[p. 60].",
    },
    Case {
        what: "before a comma, in the middle of a sentence",
        pandoc: "As shown [@reed2005], the harbours differ.",
        typst: "As shown @reed2005, the harbours differ.",
    },
];

/// What one engine made of a document: per case, the sentence and its
/// notes; and the bibliography, entry by entry. Or why it made nothing.
#[derive(Debug, Default)]
struct Made {
    cases: Vec<(String, Vec<String>)>,
    bibliography: Vec<String>,
    failed: Option<String>,
}

/// Whitespace made one space, no-break spaces made spaces, and the space
/// before an italic mark and after it made one.
fn plain(text: &str) -> String {
    let text = text.replace(['\u{a0}', '\u{202f}', '\u{2009}'], " ");
    text.split_whitespace().collect::<Vec<_>>().join(" ").replace("_ _", " ").trim().to_owned()
}

// ---- Pandoc ----

fn pandoc(dir: &Path, style: &Path) -> Made {
    let mut md = String::new();
    for (i, case) in CASES.iter().enumerate() {
        let _ = writeln!(md, "C{:02}. {}\n", i + 1, case.pandoc);
    }
    md.push_str("# References {-}\n\n::: {#refs}\n:::\n");
    let input = dir.join("pandoc.md");
    fs::write(&input, md).unwrap();
    let out = Command::new("pandoc")
        .arg(&input)
        .args(["--citeproc", "-t", "html", "--wrap=none"])
        .arg("--csl")
        .arg(style)
        .arg("--bibliography")
        .arg(dir.join("refs.bib"))
        .output();
    let out = match out {
        Ok(out) if out.status.success() => String::from_utf8_lossy(&out.stdout).into_owned(),
        Ok(out) => {
            return Made { failed: Some(String::from_utf8_lossy(&out.stderr).into_owned()), ..Default::default() };
        }
        Err(e) => return Made { failed: Some(e.to_string()), ..Default::default() },
    };
    read_html(&out)
}

/// Each stretch from `open` to the `close` after it, replaced by what `with`
/// makes of the stretch.
fn each(text: &str, open: &str, close: &str, with: impl Fn(&str) -> String) -> String {
    let mut out = String::new();
    let mut rest = text;
    while let Some(at) = rest.find(open) {
        let Some(len) = rest[at..].find(close) else { break };
        out.push_str(&rest[..at]);
        out.push_str(&with(&rest[at..at + len + close.len()]));
        rest = &rest[at + len + close.len()..];
    }
    out.push_str(rest);
    out
}

/// What stands between `open` and the `close` after it, each time.
fn within<'a>(text: &'a str, open: &str, close: &str) -> Vec<&'a str> {
    let mut out = Vec::new();
    let mut rest = text;
    while let Some(at) = rest.find(open) {
        let from = at + open.len();
        let Some(len) = rest[from..].find(close) else { break };
        out.push(&rest[from..from + len]);
        rest = &rest[from + len + close.len()..];
    }
    out
}

/// The number a link to a note or back from one names: `href="#fn12"`.
fn note_number(link: &str) -> String {
    let at = link.find("#fn").map(|i| i + 3).unwrap_or(0);
    let rest = link[at..].trim_start_matches("ref");
    rest.chars().take_while(char::is_ascii_digit).collect()
}

/// Tags out, italics as `_`, the marks of notes as `†`, entities read.
fn html_text(html: &str) -> String {
    let text = each(html, "<a href=\"#fnref", "</a>", |_| String::new());
    let text = each(&text, "<a href=\"#fn", "</a>", |_| "†".into());
    let mut out = String::new();
    let mut tag = String::new();
    let mut inside = false;
    for c in text.chars() {
        match (inside, c) {
            (false, '<') => {
                inside = true;
                tag.clear();
            }
            (true, '>') => {
                inside = false;
                let name = tag.trim_start_matches('/').split_whitespace().next().unwrap_or("");
                if name == "em" || name == "i" {
                    out.push('_');
                }
            }
            (true, c) => tag.push(c),
            (false, c) => out.push(c),
        }
    }
    let out = out
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&nbsp;", " ")
        .replace('\u{fe0e}', "");
    plain(&out)
}

fn read_html(html: &str) -> Made {
    let mut made = Made::default();
    let notes: BTreeMap<String, String> = within(html, "<li id=\"fn", "</li>")
        .into_iter()
        .map(|li| {
            let number: String = li.chars().take_while(char::is_ascii_digit).collect();
            let body = li.split_once('>').map(|(_, b)| b).unwrap_or(li);
            (number, html_text(body).trim_end_matches('↩').trim().to_owned())
        })
        .collect();
    for body in within(html, "<p>", "</p>") {
        if !(body.starts_with('C') && body.get(3..5) == Some(". ")) {
            continue;
        }
        let own: Vec<String> = within(body, "<a href=\"#fn", "</a>")
            .into_iter()
            .filter_map(|link| notes.get(&note_number(&format!("#fn{link}"))).cloned())
            .collect();
        let sentence = html_text(body);
        let sentence = sentence.split_once(". ").map(|(_, s)| s.to_owned()).unwrap_or(sentence);
        made.cases.push((sentence, own));
    }
    // The entries, one by one: each begins with its own div.
    let refs = html.split("<section id=\"footnotes\"").next().unwrap_or(html);
    for part in refs.split("class=\"csl-entry\"").skip(1) {
        let inner = part.split_once('>').map(|(_, rest)| rest).unwrap_or(part);
        let text = html_text(inner);
        if !text.is_empty() {
            made.bibliography.push(text);
        }
    }
    made
}

// ---- Typst ----

fn typst(dir: &Path, style: &Path) -> Made {
    fs::copy(style, dir.join("style.csl")).unwrap();
    let mut src = String::from(
        "#set page(width: 80cm, height: auto, margin: 1cm)\n\
         #set text(font: \"Libertinus Serif\", size: 10pt, lang: \"en\")\n\
         #set footnote(numbering: (..n) => \"†\")\n\
         #show footnote.entry: set text(size: 10pt)\n",
    );
    for (i, case) in CASES.iter().enumerate() {
        if i > 0 {
            src.push_str("#pagebreak()\n");
        }
        let _ = writeln!(src, "C{:02}. {}\n", i + 1, case.typst);
    }
    src.push_str("#pagebreak()\n#bibliography(\"refs.bib\", style: \"style.csl\", title: none)\n");
    fs::write(dir.join("main.typ"), src).unwrap();
    let (document, warnings) = match by_typst::set(dir, "main.typ") {
        Ok(set) => set,
        Err(e) => return Made { failed: Some(e), ..Default::default() },
    };
    let pages = document.pages();
    let mut made = Made::default();
    for (i, page) in pages.iter().enumerate() {
        let lines = lines(&page.frame);
        if i < CASES.len() {
            let mut sentence = String::new();
            let mut notes = Vec::new();
            for line in lines {
                if line.starts_with("C") && sentence.is_empty() {
                    sentence = line;
                } else if let Some(note) = line.strip_prefix('†') {
                    notes.push(plain(note));
                } else {
                    sentence.push(' ');
                    sentence.push_str(&line);
                }
            }
            let sentence = plain(&sentence);
            let sentence = sentence.split_once(". ").map(|(_, s)| s.to_owned()).unwrap_or(sentence);
            made.cases.push((sentence, notes));
        } else {
            made.bibliography.extend(lines.into_iter().map(|l| plain(&l)).filter(|l| !l.is_empty()));
        }
    }
    if !warnings.is_empty() {
        made.failed = Some(format!("warnings: {}", warnings.join(" | ")));
    }
    made
}

/// A run of text on a page: where its baseline is, where it begins, and
/// whether it is italic.
struct Run {
    y: f64,
    x: f64,
    end: f64,
    italic: bool,
    text: String,
}

fn runs(frame: &Frame, ts: Transform, out: &mut Vec<Run>) {
    for (pos, item) in frame.items() {
        match item {
            FrameItem::Group(group) => {
                let ts = ts.pre_concat(Transform::translate(pos.x, pos.y)).pre_concat(group.transform);
                runs(&group.frame, ts, out);
            }
            FrameItem::Text(text) => {
                let start = pos.transform(ts);
                let end = Point::new(pos.x + text.width(), pos.y).transform(ts);
                out.push(Run {
                    y: start.y.to_pt(),
                    x: start.x.to_pt(),
                    end: end.x.to_pt(),
                    italic: text.font.info().variant.style != FontStyle::Normal,
                    text: text.text.to_string(),
                });
            }
            _ => {}
        }
    }
}

/// The lines of a page, top to bottom: runs within a few points of one
/// baseline are one line (a raised mark of a note among them), joined in
/// the order they stand, with a space where they stand apart, and italics
/// marked by `_`.
fn lines(frame: &Frame) -> Vec<String> {
    let mut all = Vec::new();
    runs(frame, Transform::identity(), &mut all);
    all.sort_by(|a, b| a.y.total_cmp(&b.y));
    let mut grouped: Vec<Vec<Run>> = Vec::new();
    for run in all {
        match grouped.last_mut() {
            Some(line) if (run.y - line[0].y).abs() < 5.0 => line.push(run),
            _ => grouped.push(vec![run]),
        }
    }
    grouped
        .into_iter()
        .map(|mut line| {
            line.sort_by(|a, b| a.x.total_cmp(&b.x));
            let mut out = String::new();
            let mut italic = false;
            let mut end = f64::MIN;
            for run in line {
                if run.x - end > 1.0 && !out.is_empty() && !out.ends_with(' ') && !run.text.starts_with(' ') {
                    out.push(' ');
                }
                if run.italic != italic && !run.text.trim().is_empty() {
                    out.push('_');
                    italic = run.italic;
                }
                out.push_str(&run.text);
                end = run.end;
            }
            if italic {
                out.push('_');
            }
            // An italic mark closed before the space that follows it.
            out.replace(" _ ", "_ ")
        })
        .filter(|l| !l.trim().is_empty())
        .collect()
}

// ---- the report ----

fn styles() -> Vec<PathBuf> {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources/csl/styles");
    let mut all: Vec<PathBuf> = fs::read_dir(dir)
        .unwrap()
        .flatten()
        .map(|e| e.path())
        .filter(|p| p.extension().is_some_and(|e| e == "csl"))
        .collect();
    all.sort();
    all
}

/// The same once italics and the kinds of space are set aside: what is left
/// is a difference of words or punctuation.
fn loosely(text: &str) -> String {
    plain(&text.replace('_', ""))
}

#[test]
#[ignore = "measures the citations of Pandoc and of Typst; needs Pandoc, and is read by a person"]
fn citations_of_two_engines() {
    if Command::new("pandoc").arg("--version").output().is_err() {
        eprintln!("no Pandoc: nothing measured");
        return;
    }
    let out = std::env::var_os("GLAUKOPIS_CITATIONS_OUT")
        .map(PathBuf::from)
        .unwrap_or_else(|| Path::new(env!("CARGO_MANIFEST_DIR")).join("../../target/citations-measured"));
    fs::create_dir_all(&out).unwrap();
    let mut report = String::from("# The citations of Pandoc and of Typst, style by style\n\n");
    let mut summary = String::from(
        "| Style | Pandoc | Typst | Cases that differ | Of them only in italics or spaces | Bibliography entries that differ |\n|---|---|---|---|---|---|\n",
    );
    for style in styles() {
        let name = style.file_stem().unwrap().to_string_lossy().into_owned();
        let work = tempfile::tempdir().unwrap();
        fs::write(work.path().join("refs.bib"), BIB).unwrap();
        let p = pandoc(work.path(), &style);
        let t = typst(work.path(), &style);
        let _ = writeln!(report, "## {name}\n");
        for (who, made) in [("Pandoc", &p), ("Typst", &t)] {
            if let Some(failed) = &made.failed {
                let _ = writeln!(report, "- **{who}**: {}\n", failed.replace('\n', " "));
            }
        }
        let mut differ = 0;
        let mut only_look = 0;
        for (i, case) in CASES.iter().enumerate() {
            let a = p.cases.get(i).cloned().unwrap_or_default();
            let b = t.cases.get(i).cloned().unwrap_or_default();
            let same = a.0 == b.0 && a.1 == b.1;
            if !same {
                differ += 1;
                let loose =
                    loosely(&a.0) == loosely(&b.0) && a.1.iter().map(|n| loosely(n)).eq(b.1.iter().map(|n| loosely(n)));
                if loose {
                    only_look += 1;
                }
                let _ = writeln!(
                    report,
                    "- C{:02} {}{}\n  - Pandoc: {}{}\n  - Typst:  {}{}",
                    i + 1,
                    case.what,
                    if loose { " (italics or spaces only)" } else { "" },
                    a.0,
                    a.1.iter().map(|n| format!("\n    - note: {n}")).collect::<String>(),
                    b.0,
                    b.1.iter().map(|n| format!("\n    - note: {n}")).collect::<String>(),
                );
            }
        }
        let mut bib_differ = 0;
        let longest = p.bibliography.len().max(t.bibliography.len());
        let mut bib = String::new();
        for i in 0..longest {
            let a = p.bibliography.get(i).map(String::as_str).unwrap_or("—");
            let b = t.bibliography.get(i).map(String::as_str).unwrap_or("—");
            if a != b {
                bib_differ += 1;
                let _ = writeln!(bib, "  - Pandoc: {a}\n  - Typst:  {b}");
            }
        }
        if bib_differ > 0 {
            let _ = writeln!(report, "- Bibliography, {bib_differ} of {longest} entries differ:\n{bib}");
        }
        report.push('\n');
        let state =
            |m: &Made| if m.failed.as_deref().is_some_and(|f| !f.starts_with("warnings")) { "failed" } else { "set" };
        let _ = writeln!(
            summary,
            "| {name} | {} | {} | {differ} of {} | {only_look} | {bib_differ} of {longest} |",
            state(&p),
            state(&t),
            CASES.len()
        );
    }
    fs::write(out.join("report.md"), format!("{summary}\n{report}")).unwrap();
    fs::write(out.join("refs.bib"), BIB).unwrap();
    eprintln!("written to {}", out.display());
}
