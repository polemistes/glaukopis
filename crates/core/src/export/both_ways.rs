//! The pages set both ways (record 0152), in the tests alone.
//!
//! Until the core wrote Typst itself, Pandoc's writer did: the citations by
//! its citeproc, the notes placed by `resources/pandoc/notes.lua`, the
//! formulas turned on the way. Wherever a test of the core makes the Typst
//! of a document, and Pandoc is installed, the same document is written the
//! old way too, both are set, and they must come to the same pages: as many,
//! the same words on each, every run of text where it stood to a hundredth
//! of a point, and every element beginning where it began.
//!
//! It holds the writer, the placing of the notes and the asking for
//! citations and formulas to what was there before them, for every document
//! the tests of the export know. It goes when Pandoc's writer and the
//! core's are meant to part.

use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};

use serde_json::Value;

use super::typeset::{self, Place, TextRun};
use super::{Context, Prepared, Request, Target, arguments, particulars, preamble, tools};

/// The document as Typst, as it was made before: written by Pandoc.
fn by_pandoc(
    ctx: &Context,
    request: &Request,
    tree: &Value,
    prepared: &Prepared,
    citing: bool,
    dir: &Path,
) -> Option<String> {
    let pandoc = ctx.tools.pandoc().ok()?;
    let bib = dir.join("both-ways.bib");
    fs::write(&bib, prepared.bibliography.text.as_bytes()).unwrap();
    let mut args = arguments(ctx, request, Target::Typst, prepared, &bib, false).unwrap();
    // Where the citations were worked out before the tree was taken, range by range (record 0182), they are not asked again.
    if !citing && let Some(at) = args.iter().position(|a| a == "--citeproc") {
        args.drain(at..at + 5);
    }
    // Pandoc's writer makes a typographic apostrophe a straight one and a dash two hyphens, for Typst to
    // make them typographic again, which the opening of the document turns off: the apostrophe came out
    // straight. The core writes each as it stands; so that every run of text can be held to where it
    // stood, Pandoc is told here to do the same.
    for arg in args.iter_mut().filter(|a| *a == "typst") {
        *arg = "typst-smart".into();
    }
    let out = tools::run(&pandoc.path, "Pandoc", &args, Some(&serde_json::to_vec(tree).unwrap()), Some(dir)).unwrap();
    let mut source = preamble(&request.format, &particulars(&request.document, &request.format));
    source.push_str(&String::from_utf8_lossy(&out.stdout));
    Some(source)
}

/// What a page says.
fn words(runs: &[TextRun]) -> String {
    runs.iter().map(|r| r.text.as_str()).collect::<Vec<_>>().join(" ")
}

/// Where what differed is kept, to be looked at.
fn kept(old: &str, new: &str, key: &str) -> PathBuf {
    static NEXT: AtomicUsize = AtomicUsize::new(0);
    let n = NEXT.fetch_add(1, Ordering::SeqCst);
    let dir = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../target/both-ways")
        .join(format!("{}-{key}-{n}", std::process::id()));
    fs::create_dir_all(&dir).unwrap();
    fs::write(dir.join("pandoc.typ"), old).unwrap();
    fs::write(dir.join("core.typ"), new).unwrap();
    dir
}

/// Holds the Typst the core wrote of a document to what Pandoc writes of the
/// same tree. Passed over where Pandoc is not installed.
pub(super) fn held(
    ctx: &Context,
    request: &Request,
    tree: &Value,
    prepared: &Prepared,
    citing: bool,
    new: &str,
    dir: &Path,
) {
    // Pages of frames came after Pandoc's writer, which never wrote them (ADR 0153).
    let arranged = std::iter::once(&request.format)
        .chain(request.document.looks.iter().map(|l| &l.format))
        .any(|f| super::arranged::of(f).is_some());
    if arranged {
        return;
    }
    let Some(old) = by_pandoc(ctx, request, tree, prepared, citing, dir) else { return };
    fs::write(dir.join("both-ways-pandoc.typ"), &old).unwrap();
    fs::write(dir.join("both-ways-core.typ"), new).unwrap();
    let was = typeset::set(dir, "both-ways-pandoc.typ");
    let is = typeset::set(dir, "both-ways-core.typ");
    let (was, is) = match (was, is) {
        (Ok(was), Ok(is)) => (was.document, is.document),
        // What cannot be set either way is told by the test that made it.
        (Err(_), Err(_)) => return,
        (Ok(_), Err(e)) => {
            panic!(
                "what the core wrote is not set, and what Pandoc wrote is: {e}\n{}",
                kept(&old, new, &request.key).display()
            )
        }
        (Err(e), Ok(_)) => {
            panic!(
                "what Pandoc wrote is not set, and what the core wrote is: {e}\n{}",
                kept(&old, new, &request.key).display()
            )
        }
    };
    let fail = |what: String| -> ! { panic!("{what}\n{}", kept(&old, new, &request.key).display()) };
    if was.pages().len() != is.pages().len() {
        fail(format!("{} pages by Pandoc, {} by the core", was.pages().len(), is.pages().len()));
    }
    let near = |p: f32, q: f32| (p - q).abs() < 0.01;
    for n in 1..=was.pages().len() {
        let (a, b) = (typeset::texts(&was, n), typeset::texts(&is, n));
        if words(&a) != words(&b) {
            fail(format!("page {n} says\n  {}\nby Pandoc, and\n  {}\nby the core", words(&a), words(&b)));
        }
        for (x, y) in a.iter().zip(&b) {
            if !(near(x.x, y.x) && near(x.baseline, y.baseline) && near(x.width, y.width) && near(x.size, y.size)) {
                fail(format!("on page {n}, {x:?} by Pandoc stands as {y:?} by the core"));
            }
        }
    }
    let (a, b): (Vec<Place>, Vec<Place>) = (typeset::places(&was), typeset::places(&is));
    let same = a.len() == b.len()
        && a.iter().zip(&b).all(|(x, y)| x.element == y.element && x.page == y.page && near(x.y, y.y));
    if !same {
        fail(format!("the elements begin at\n  {a:?}\nby Pandoc, and at\n  {b:?}\nby the core"));
    }
}

#[cfg(test)]
mod tests {
    use std::sync::atomic::AtomicBool;

    use serde_json::json;

    use super::super::{typst_source, work_dir};
    use super::*;
    use crate::document::{Block, Inline, Section, fixtures};
    use crate::formats::{DocumentFormat, NoteKind};
    use crate::styles::Styles;

    /// A text with every kind of thing a text can hold, and every sign that
    /// Typst gives a meaning, where a writer may put it.
    fn everything() -> Vec<Block> {
        use serde_json::Value;
        let words = |text: &str| json!({"kind": "text", "text": text});
        let marked = |text: &str, marks: Value| json!({"kind": "text", "text": text, "marks": marks});
        let of = |name: &str, content: Vec<Value>| json!({"kind": "paragraph", "name": name, "content": content});
        let cell = |text: &str, header: bool| json!({"content": [of("text", vec![words(text)])], "header": header});
        let line_break = || json!({"kind": "break"});
        let blocks = vec![
            of(
                "text",
                vec![
                    words(
                        "Signs: a*b* _c_ #d [e] <f> @g $h$ back\\slash `tick` til~de 'single' \"double\" 1/2 a//b /* c */ … ... ",
                    ),
                    words(
                        "it’s ‘so’ “said” «thus» 1–2 — and\u{a0}on; (aside) [1] {x} = + - / 12. x_1 e^2 & % ^ | http://example.org/a_b#c?d=e&f=g.",
                    ),
                ],
            ),
            of("text", vec![words("- a paragraph that begins as an item would")]),
            of("text", vec![words("+ and one as a numbered item would")]),
            of("text", vec![words("= and one as a heading would")]),
            of("text", vec![words("/ and one as a term: would")]),
            of("text", vec![words("12. and one as a counted item would; (and) .this #too")]),
            of(
                "text",
                vec![
                    marked("stressed", json!({"em": true})),
                    words(" "),
                    marked("strong", json!({"strong": true})),
                    words(" "),
                    marked("Small Caps", json!({"smallcaps": true})),
                    words(" x"),
                    marked("2", json!({"sup": true})),
                    words(" H"),
                    marked("2", json!({"sub": true})),
                    words("O "),
                    marked("struck", json!({"strike": true})),
                    words(" "),
                    marked("under", json!({"underline": true})),
                    words(" "),
                    marked("let x_1 = `a`;", json!({"code": true})),
                    words(" "),
                    marked("code_2", json!({"code": true})),
                    words(" "),
                    marked("μῆνιν ἄειδε", json!({"lang": {"tag": "grc"}})),
                    words(" "),
                    marked("Weltschmerz", json!({"kind": {"name": "foreign", "lang": "de"}})),
                    words(" "),
                    marked("wrath", json!({"kind": {"name": "mention"}})),
                    words(" "),
                    marked("a link", json!({"link": {"href": "https://example.org/x?y=\"z\""}})),
                    words(" "),
                    marked("no link", json!({"link": {"href": "javascript:alert(1)"}})),
                    words(" "),
                    marked("all (at) once", json!({"em": true, "strong": true, "underline": true})),
                    marked("(close)", json!({"em": true})),
                    words("(after) "),
                    marked("- dash first", json!({"strong": true})),
                    words(" and "),
                    marked("ground", json!({"ground": {"value": "#ffee00"}})),
                    line_break(),
                    words("after a line break "),
                    json!({"kind": "refmark", "label": "12a"}),
                    words("with a mark "),
                    json!({"kind": "math", "tex": "x_i \\leq \\alpha"}),
                    words(" and "),
                    json!({"kind": "crossref", "target": "q1"}),
                    words(", "),
                    json!({"kind": "crossref", "target": "t1"}),
                    words(", "),
                    json!({"kind": "crossref", "target": "nowhere"}),
                    words("."),
                    json!({"kind": "footnote", "content": [
                        words("A note with "),
                        marked("stress", json!({"em": true})),
                        words(" and "),
                        json!({"kind": "citation", "items": [{"id": "r2", "locator": "151", "prefix": "see"}]}),
                        words("."),
                    ]}),
                    json!({"kind": "footnote", "place": "end", "content": [words("A note set to the end.")]}),
                    json!({"kind": "footnote", "place": "foot", "content": [words("A note set to the foot.")]}),
                ],
            ),
            of(
                "text",
                vec![
                    json!({"kind": "citation", "mode": "intext", "items": [{"id": "r1", "locator": "73"}]}),
                    words(" says so; others "),
                    json!({"kind": "citation", "items": [
                        {"id": "r1", "locator": "3", "label": "chapter", "prefix": "see"},
                        {"id": "r2", "suffix": "and passim", "suppressAuthor": true},
                    ]}),
                    words(" do not. Lost: "),
                    json!({"kind": "citation", "items": [{"id": "gone"}]}),
                    words("."),
                ],
            ),
            of("quote", vec![words("Sing, goddess, the wrath.")]),
            of("quote", vec![words("Of Peleus’ son.")]),
            of("attribution", vec![words("Homer")]),
            of("epigraph", vec![words("At the head.")]),
            json!({"kind": "paragraph", "name": "line", "numbering": "counted", "every": 1, "content": [
                json!({"kind": "linemark", "number": "5", "margin": "A"}),
                words("Sing, goddess,"),
                line_break(),
                words("the wrath"),
                line_break(),
                json!({"kind": "linemark", "indent": 2}),
                words("of Achilles."),
            ]}),
            of("speaker", vec![words("Chorus.")]),
            of("line", vec![words("- Woe!")]),
            of("direction", vec![words("They leave.")]),
            of("item", vec![words("one")]),
            of("item", vec![words("two")]),
            json!({"kind": "paragraph", "name": "numbered", "indent": 1, "content": [
                json!({"kind": "linemark", "number": "3"}),
                words("nested, from three"),
            ]}),
            json!({"kind": "paragraph", "name": "numbered", "indent": 1, "content": [words("and four")]}),
            json!({"kind": "paragraph", "name": "item", "indent": 2, "content": [words("deeper")]}),
            of("item", vec![words("three")]),
            json!({"kind": "paragraph", "name": "todo", "done": true, "content": [words("ticked")]}),
            of("todo", vec![words("not ticked")]),
            of("code", vec![words("let x = 1; // `quoted`"), line_break(), words("  let y = x_1 * 2;")]),
            of("headword", vec![words("Argo: the ship")]),
            of("gloss", vec![words("A ship.")]),
            of("gloss", vec![words("The first.")]),
            of("headword", vec![words("Colchis")]),
            of("gloss", vec![words("A land.")]),
            of("break", vec![]),
            json!({"kind": "equation", "id": "q1", "tex": "a^2 + b^2 = c^2", "numbered": true}),
            json!({"kind": "equation", "tex": "\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}"}),
            of("text", vec![words("After the equations.")]),
            json!({"kind": "table", "id": "t1", "numbered": true, "caption": [words("Poems & their *lines*")], "rows": [
                [cell("Poem", true), cell("Lines", true)],
                [cell("Iliad", false), cell("15 693", false)],
                [{"content": [of("text", vec![words("Both, [roughly]")])], "colspan": 2}],
            ]}),
            json!({"kind": "figure", "id": "f1", "file": "00", "name": "lost.jpg", "caption": [words("A vase_painting")]}),
            json!({"kind": "row", "items": [
                {"kind": "equation", "tex": "x = 1"},
                {"kind": "equation", "tex": "y = 2", "numbered": true},
            ]}),
            json!({
                "kind": "parallel",
                "left": [of("text", vec![words("μῆνιν ἄειδε θεά")]), of("text", vec![words("Πηληϊάδεω Ἀχιλῆος")])],
                "right": [of("text", vec![words("Sing, goddess, the wrath")]), of("text", vec![words("of Peleus’ son Achilles")])],
            }),
            json!({"kind": "paragraph", "name": "text", "rich": "first", "hand": {"align": "center", "spaceBefore": "6pt"}, "content": [
                marked("By hand", json!({"font": {"family": "Libertinus Serif"}, "size": {"pt": 15}, "colour": {"value": "#a02020"}})),
            ]}),
            json!({"kind": "paragraph", "name": "text", "rich": "in", "content": []}),
            json!({"kind": "paragraph", "name": "text", "rich": "in", "content": [words("and on.")]}),
            json!({"kind": "break", "what": "page"}),
            of("text", vec![words("On a new page.")]),
        ];
        serde_json::from_value(Value::Array(blocks)).unwrap()
    }

    #[test]
    fn everything_a_text_can_hold_comes_to_the_same_pages_both_ways() {
        let tools = tools::discover(&tools::Configured::default());
        if tools.pandoc.is_none() {
            crate::testing::passed_over("Pandoc is not installed");
            return;
        }
        let tmp = tempfile::tempdir().unwrap();
        let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
        let styles = Styles::new(&resources, &tmp.path().join("styles"));
        let ctx = Context {
            tools: &tools,
            resources: &resources,
            styles: &styles,
            library: None,
            work: tmp.path().join("work"),
            fonts: &[],
            pictures: None,
        };
        // Notes at the foot with a style that cites in the text; notes at the end with a style that
        // cites in notes; and a style that numbers its works.
        for (style, endnotes) in [
            ("chicago-author-date", false),
            ("chicago-notes-bibliography", true),
            ("chicago-notes-bibliography", false),
            ("ieee", true),
        ] {
            let mut document = fixtures::sample();
            document.sections.push(Section {
                level: 1,
                heading: Some(vec![Inline::Text {
                    text: "- Everything: #1 (of *all*)".into(),
                    marks: Default::default(),
                }]),
                blocks: everything(),
                element: Some("e2".into()),
                ..Default::default()
            });
            let mut format = DocumentFormat { name: "Test".into(), ..Default::default() };
            if endnotes {
                format.notes.kind = NoteKind::Endnotes;
            }
            let request = Request::new(document, style, format, format!("wide-{style}-{endnotes}"));
            let dir = work_dir(&ctx, &request.key, "export").unwrap();
            // The writing holds itself to what Pandoc writes (`held`).
            let (source, _, said) =
                typst_source(&ctx, &request, &dir, "files", false, &AtomicBool::new(false)).unwrap();
            assert!(source.contains("\\- a paragraph that begins as an item would"), "{source}");
            assert!(source.contains("it’s ‘so’ “said” «thus» 1–2 — and~on;"), "{source}");
            assert!(source.contains("$ a^2 + b^2 = c^2 $"), "{source}");
            assert!(said.iter().all(|s| !s.contains("formula")), "{said:?}");
        }
    }
}
