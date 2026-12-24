//! Whole documents that have of all there is: an article in two columns, and
//! a thesis with what the program makes in it.

use serde_json::json;

use super::page_tests::tried::{read, show_read, with_heads};
use super::page_tests::{figure, gallery, in_box, pieces};
use crate::read::adjusting::{Adjusted, Nearer, On, There};
use crate::read::design::Design;
use crate::read::reading::Step;
use crate::read::reading_tests::{of, read_whole, section};
use crate::set::flow::{Flow, Of, Stands};
use crate::set::flow_tests::{chapter, prose};
use crate::set::paging::Page;
use crate::set::table_tests::table;
use glaukopis_document::fixtures::{captioned, cite, count, counted, kind, loose, marked, para, reference, text};
use glaukopis_document::{
    Block, CarriedReference, Contributor, Document, Inline, Part, Placed, RefForm, Section, Stand, Table,
};

pub(super) fn works() -> Vec<CarriedReference> {
    [
        ("r1", "payne1971", "@article{payne1971, author={Payne, Roger S.}, title={Acoustic Location of Prey by Barn Owls}, journal={Journal of Experimental Biology}, volume={54}, pages={535--573}, year={1971}}"),
        ("r2", "martin1982", "@book{martin1982, author={Martin, Graham R.}, title={An Owl's Eye: Schematic Optics and Visual Performance in Strix aluco}, publisher={Springer}, address={Berlin}, year={1982}}"),
        ("r3", "konishi1973", "@article{konishi1973, author={Konishi, Masakazu}, title={How the Owl Tracks Its Prey}, journal={American Scientist}, volume={61}, pages={414--424}, year={1973}}"),
        ("r4", "nansen1897", "@book{nansen1897, author={Nansen, Fridtjof}, title={Farthest North}, publisher={Constable}, address={London}, year={1897}}"),
        ("r5", "payne1962", "@inproceedings{payne1962, author={Payne, Roger S. and Drury, William H.}, title={Marksman of the Darkness}, booktitle={Natural History}, year={1958}}"),
    ]
    .map(|(id, key, source)| reference(id, key, source))
    .into()
}

fn to(target: &str, form: RefForm) -> Inline {
    Inline::CrossRef { target: target.into(), form }
}

/// Some prose with a few things said in it.
fn saying(words: usize, seed: usize, more: Vec<Inline>) -> Block {
    let Block::Paragraph { mut content, .. } = prose(words, seed) else { unreachable!() };
    content.push(text(" "));
    content.extend(more);
    para(content)
}

/// An equation with its number beside it.
fn equation(id: &str, tex: &str) -> Block {
    let equation = Block::Equation { id: id.into(), tex: tex.into(), align: None };
    captioned(equation, vec![text("("), count("", "1"), text(")")])
}

/// A table of what was seen, its numbers at the right of their columns.
fn seen(id: &str, rows: usize, caption: &str) -> Block {
    const HEADS: [&str; 6] = ["Night", "Where it sat", "Light", "Prey taken", "Missed", "Share"];
    const PLACES: [&str; 5] =
        ["the barn", "an elm by the river", "the old wall", "a post in the middle of the field", "the church"];
    let of = |r: usize, c: usize| {
        let said = match (r, c) {
            (0, _) => HEADS[c].into(),
            (_, 0) => r.to_string(),
            (_, 1) => PLACES[r * 3 % 5].into(),
            (_, 2) => format!("0.{:03}", r * 37 % 211),
            (_, 5) => format!("{} %", 40 + r * 17 % 57),
            _ => (r * 13 * c % 29).to_string(),
        };
        vec![text(&said)]
    };
    let mut out = Table { id: id.into(), ..table(rows, 6, of) };
    out.rows.iter_mut().flat_map(|row| row.iter_mut().skip(2)).for_each(|cell| cell.align = Some(Stand::Right));
    captioned(Block::Table(out), counted("Table", caption))
}

pub(super) fn part(kind: &str, name: &str, blocks: Vec<Block>) -> Part {
    let sections =
        if blocks.is_empty() { vec![] } else { vec![Section { blocks: loose(blocks), ..Default::default() }] };
    Part { as_: kind.into(), element: Some(kind.into()), title: vec![text(name)], sections, ..Default::default() }
}

/// A picture that words can point to, with a caption that counts.
fn identified(of: &(String, &str), caption: &str, with: &str) -> Block {
    let mut figure = figure(of, "");
    if let Block::Figure { id, .. } = &mut figure {
        *id = with.into();
    }
    captioned(figure, counted("Figure", caption))
}

fn tables_on(page: &Page) -> usize {
    pieces(page).flat_map(|(_, p)| &p.filled.things).filter(|put| matches!(put.what, Stands::Table { .. })).count()
}

/// How wide the pieces are that a thing of some id stands in.
fn widths(flow: &Flow, pages: &[Page], is: impl Fn(&crate::read::reading::What) -> bool) -> Vec<f64> {
    let stands = |of: Of| is(&flow.read.items[of.item()].what);
    let all = pages.iter().flat_map(pieces);
    let mut out: Vec<f64> =
        all.filter(|(_, p)| p.filled.things.iter().any(|put| stands(put.of))).map(|(_, p)| p.space.width).collect();
    out.dedup();
    out
}

/// What an article says, section by section, with pictures.
pub(super) fn article(all: &[(String, &'static str); 4]) -> [(&'static str, Vec<Block>); 4] {
    let first = vec![
        saying(
            50,
            1,
            vec![
                text("So it has been said before "),
                cite("r1", None),
                text(", and after "),
                cite("r3", Some("416")),
                text("."),
            ],
        ),
        crate::set::feet_tests::noted(60, 2, &[(9, 20), (30, 8)]),
        prose(70, 3),
        saying(
            40,
            5,
            vec![
                text("What was seen is in "),
                to("wide", RefForm::Full),
                text(" on page "),
                to("wide", RefForm::Page),
                text("."),
            ],
        ),
    ];
    let method = vec![
        prose(60, 6),
        equation("light", "E = \\int_0^T L(t)\\, \\mathrm{d}t"),
        saying(30, 7, vec![text("By "), to("light", RefForm::Full), text(" the light is known.")]),
        seen("narrow", 5, "The five first nights."),
        prose(90, 8),
        equation(
            "long",
            "P(x \\mid \\theta) = \\sum_{i=1}^{n} w_i \\frac{1}{\\sigma_i\\sqrt{2\\pi}} \\exp\\left(-\\frac{(x-\\mu_i)^2}{2\\sigma_i^2}\\right) + \\lambda \\int_0^\\infty e^{-s} f(s, x)\\, \\mathrm{d}s",
        ),
        prose(60, 9),
        identified(&all[1], "One that sits still.", "still"),
        prose(60, 10),
    ];
    let found = vec![
        prose(80, 11),
        seen("wide", 18, "All that was seen in eighteen nights, with the light by which it was."),
        prose(120, 12),
        identified(&all[0], "The sky over the field, from the first night to the last.", "sky"),
        saying(
            90,
            13,
            vec![
                text("See "),
                to("sky", RefForm::Full),
                text(" and "),
                to("still", RefForm::Full),
                text(", and "),
                cite("r2", None),
                text("."),
            ],
        ),
        kind("quote", vec![text("Words of another, set in a little from both sides of the column.")]),
        prose(140, 14),
    ];
    let discussion = chapter(5)[..8].to_vec();
    [("Introduction", first), ("Method", method), ("What was found", found), ("Discussion", discussion)]
}

/// Page 4: an article in two columns, with a figure and a table over both of them, formulas, and its works by their
/// numbers.
#[test]
fn an_article_in_two_columns() {
    let (folder, all) = gallery();
    let mut doc = of(vec![]);
    doc.references = works();
    doc.sections[0].heading = Some(vec![text("On the Vision of Owls in Very Little Light")]);
    doc.sections.push(Section { as_: Some("abstract".into()), ..section("a", 2, "Abstract", vec![prose(70, 4)]) });
    for (n, (name, blocks)) in article(&all).into_iter().enumerate() {
        doc.sections.push(section(&format!("s{n}"), 2, name, blocks));
    }
    let works = Section {
        as_: Some("bibliography".into()),
        made: Some(Default::default()),
        ..section("works", 2, "References", vec![])
    };
    doc.sections.push(works);
    // What goes over both columns is said of each by itself.
    let across = |id: &str, element: &str, block: u32, on: On| Adjusted {
        id: id.into(),
        element: element.into(),
        on,
        from: Some(There { steps: vec![Step::Block(block)], at: 0 }),
        to: None,
        of: None,
        drawn: false,
        said: [("across".to_owned(), true.into())].into_iter().collect(),
        asked: None,
    };
    let nearer = Nearer {
        adjusted: vec![across("1", "s2", 2, On::Table), across("2", "s2", 4, On::Picture)],
        ..Default::default()
    };
    let doc = with_heads(&doc);
    let design: Design = read("article.json");
    let read = read_whole(&doc, &design, &nearer, "ieee", Some(folder.path().to_owned()));
    let (flow, pages) = show_read(&doc, &design, "article", read);
    assert!(pages.len() > 3);
    let is_table = |with: &'static str| move |what: &crate::read::reading::What| matches!(what, crate::read::reading::What::Table(of) if of.id == with);
    assert_eq!(widths(&flow, &pages, is_table("wide")), [483.0]);
    assert_eq!(widths(&flow, &pages, is_table("narrow")), [231.5]);
}

/// A thesis with all that a document can have.
pub(super) fn thesis(all: &[(String, &'static str); 4]) -> Document {
    let names = ["The Night", "The Eye", "The Ear", "The Field", "What Follows"];
    let mut doc = Document {
        language: Some("en".into()),
        title: vec![text("The Owl in the Dark")],
        subtitle: Some("On seeing and hearing where there is little to see".into()),
        contributors: vec![Contributor {
            name: "Minerva Strix".into(),
            affiliation: Some("The University by the River".into()),
            ..Default::default()
        }],
        date: Some("2026".into()),
        keywords: vec!["owls".into(), "night".into(), "hearing".into()],
        references: works(),
        ..Default::default()
    };
    for (c, name) in names.into_iter().enumerate() {
        let id = |n: usize| format!("c{c}-{n}");
        let work = ["r1", "r2", "r3", "r4", "r5"][c];
        let blocks = vec![
            crate::set::feet_tests::noted(90, c, &[(12, 14), (50, 30)]),
            saying(
                80,
                c + 3,
                vec![
                    text("This was found by others "),
                    cite(work, Some("12")),
                    text(" and "),
                    cite("r3", None),
                    text("; more of it is on page "),
                    to("e-code", RefForm::Page),
                    text("."),
                ],
            ),
            prose(130, c + 5),
        ];
        doc.sections.push(section(&format!("c{c}"), 1, name, blocks));
        let second = (c + 1) % 5;
        let blocks = vec![
            prose(100, c + 7),
            identified(&all[c % 2], &format!("What was seen of {}.", name.to_lowercase()), &id(10)),
            saying(
                60,
                c + 8,
                vec![
                    text("Compare "),
                    to(&format!("c{second}-10"), RefForm::Full),
                    text(" on page "),
                    to(&format!("c{second}-10"), RefForm::Page),
                    text(" with "),
                    to(&id(11), RefForm::Full),
                    text("."),
                ],
            ),
            seen(&id(11), if c == 3 { 60 } else { 6 + c }, &format!("The nights of {}.", name.to_lowercase())),
            prose(110, c + 9),
        ];
        doc.sections.push(section(&id(1), 2, "What is known", blocks));
        let blocks = vec![
            prose(70, c + 2),
            equation(&id(12), "d = \\frac{c\\,\\Delta t}{\\sin \\theta}"),
            saying(
                60,
                c + 4,
                vec![
                    text("From "),
                    to(&id(12), RefForm::Full),
                    text(" it follows, as "),
                    marked("Strix", &["em"]),
                    text(" shows, that the ear is enough."),
                ],
            ),
            kind("numbered", vec![text("The first thing is how late the sound comes to the other ear.")]),
            kind(
                "numbered",
                vec![text(
                    "The second is how much louder it is in the one, which tells of the height and not of the side.",
                )],
            ),
            prose(120, c + 6),
        ];
        doc.sections.push(section(&id(2), 2, "How it was measured", blocks));
        doc.sections.push(section(&id(3), 3, "What was left out", vec![prose(90, c + 1), prose(80, c + 11)]));
    }
    let code = "fn side(left: f64, right: f64) -> f64 {\n    // So much later it came to the one than to the other.\n    let later = right - left;\n    (later * SOUND / APART).asin()\n}";
    let mut appendix =
        part("appendix", "How the Side Was Reckoned", vec![prose(60, 2), kind("code", vec![text(code)]), prose(50, 5)]);
    appendix.element = Some("e-code".into());
    doc.parts = vec![
        part("title-page", "Title page", vec![]),
        part("abstract", "Abstract", vec![prose(130, 4)]),
        part("keywords", "Keywords", vec![]),
        part("contents", "Contents", vec![]),
        part("list-of-figures", "Figures", vec![]),
        part("list-of-tables", "Tables", vec![]),
        appendix,
        part("bibliography", "Works cited", vec![]),
    ];
    let before = (0..6).map(Placed::Part);
    doc.order =
        Some(before.chain([Placed::Sections(0, doc.sections.len()), Placed::Part(6), Placed::Part(7)]).collect());
    doc
}

#[test]
fn a_thesis_with_all_of_it() {
    let (folder, all) = gallery();
    let doc = with_heads(&thesis(&all));
    let mut design = read("thesis.json");
    // Its contents has the chapters and the sections, and no subsections: said of the levels, as How deep is no more.
    let levels = json!({
        "levels": ["chapter", "section", "subsection"],
        "parts": {"chapter": {"numbered": "always"}, "section": {"numbered": "always", "again": "chapter"}},
        "contents": {"has": {"subsection": false}}
    });
    crate::read::reading_tests::over(&mut design, levels);
    let read = read_whole(&doc, &design, &Nearer::default(), "chicago-author-date", Some(folder.path().to_owned()));
    let (flow, pages) = show_read(&doc, &design, "thesis", read);
    assert!(pages.len() > 30, "{}", pages.len());
    assert!(pages.iter().filter(|page| tables_on(page) > 0).count() >= 6);
    // The contents has every chapter and what is right under it, and no more.
    let contents: Vec<&Page> = pages
        .iter()
        .filter(|page| page.on.is_some_and(|n| flow.read.elements[n].is.as_ref().map(|is| &*is.id) == Some("contents")))
        .collect();
    let said: String = contents.iter().map(|page| in_box(&flow, page, "text")).collect::<Vec<_>>().join(" ");
    for name in ["The Night", "What Follows", "How it was measured", "How the Side Was Reckoned", "Works cited"] {
        assert!(said.contains(name), "{name} in {said}");
    }
    assert!(!said.contains("What was left out") && !said.contains("Title page"), "{said}");
}
