//! The document types of what is handed in or sent: *Paper*, *Thesis*, *Report* and *Letter*, each tried on a whole
//! document in English and in Norwegian, with what every type holds (`types_tests.rs`).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib
//! pages::types_handed_tests` writes them as PDFs, to be looked at.

use serde_json::json;

use super::flow::Flow;
use super::page_tests::{design, gallery, made};
use super::paging::{Holds, Page};
use super::reading_tests::{of, pandoc, section};
use super::running;
use super::types_tests::{by_type, by_type_with, filled, of_style, of_type_with, tried};
use super::whole_tests::{self, works};
use crate::document::fixtures::{cite, kind, para, text};
use crate::document::{Block, Contributor, Document, Inline, Part, Placed, Section};

/// The language a document is written in, with words of it to fill its text.
#[derive(Clone, Copy, PartialEq)]
enum Tongue {
    English,
    Norwegian,
}

use Tongue::{English, Norwegian};

impl Tongue {
    fn tag(self) -> &'static str {
        match self {
            English => "en",
            Norwegian => "nb",
        }
    }

    /// English, or the same in Norwegian.
    fn says<'a>(self, english: &'a str, norwegian: &'a str) -> &'a str {
        if self == English { english } else { norwegian }
    }

    /// Words enough for a sentence of so many, never the same twice.
    fn words(self, count: usize, from: usize) -> String {
        let all = match self {
            English => {
                "the owl of Athena looked out over a sleeping city and nothing that stirred beneath its battlements \
                escaped those extraordinary luminous eyes for wisdom as philosophers never tired of repeating begins to \
                fly only when day is already ending whatever morning had left unexplained was considered carefully \
                without haste"
            }
            Norwegian => {
                "uglen fløy stille over de mørke jordene mens byen sov og ingenting som rørte seg under murene \
                unngikk de store lysende øynene visdom sier filosofene begynner først å fly når dagen allerede \
                holder på å ende og det morgenen hadde latt stå uforklart ble vurdert nøye uten hast i \
                observasjonsperioden mellom universitetsbiblioteket og forskningsstasjonen ble lysforholdene \
                undersøkt grundig av nattsynsgruppen"
            }
        };
        let all: Vec<&str> = all.split_whitespace().collect();
        let of: Vec<&str> = (0..count).map(|n| all[(from + n * n * 7 + n * 3) % all.len()]).collect();
        let mut out = of.join(" ");
        if let Some(first) = out.get(..1) {
            out = first.to_uppercase() + &out[1..];
        }
        out
    }

    /// A paragraph of so many words.
    fn prose(self, count: usize, from: usize) -> Block {
        para(vec![text(&format!("{}.", self.words(count, from)))])
    }

    /// A paragraph with notes at the foot, one after every so many words.
    fn noted(self, count: usize, from: usize, every: usize) -> Block {
        let mut content = Vec::new();
        let mut said = 0;
        let mut n = 0;
        while said < count {
            let now = every.min(count - said);
            let words = self.words(now, from + said);
            let words = if said == 0 { words } else { format!(" {}", words.to_lowercase()) };
            content.push(text(&words));
            if said + now < count {
                let note = format!("{}.", self.words(8 + (from + n) * 5 % 30, from + n + 3));
                content.push(Inline::Footnote { content: vec![text(&note)], place: None });
            }
            said += now;
            n += 1;
        }
        content.push(text("."));
        para(content)
    }

    /// A paragraph that cites a work, with a page.
    fn citing(self, count: usize, from: usize, work: &str, page: Option<&str>) -> Block {
        let content = vec![
            text(&format!("{} ", self.words(count, from))),
            cite(work, page),
            text(&format!(" {}.", self.words(count / 2, from + 9).to_lowercase())),
        ];
        para(content)
    }
}

/// A picture with what is said of it, numbered as the design says.
fn picture((file, extension): &(String, &str), id: &str, caption: &str) -> Block {
    Block::Figure {
        id: id.into(),
        file: file.clone(),
        extension: (*extension).into(),
        name: "a picture".into(),
        caption: vec![text(caption)],
        alt: "what it shows".into(),
        width: 70,
        label: None,
        align: None,
        wrap: None,
    }
}

/// A table of so many rows, of what was counted.
fn counted(t: Tongue, id: &str, rows: usize, caption: &str) -> Block {
    let heads = [t.says("Night", "Natt"), t.says("Place", "Sted"), t.says("Owls", "Ugler"), t.says("Mice", "Mus")];
    let places =
        [t.says("the barn", "låven"), t.says("the old elm", "den gamle almen"), t.says("the church", "kirken")];
    let cell = |r: usize, c: usize| {
        let said = match (r, c) {
            (0, c) => heads[c].to_owned(),
            (r, 0) => r.to_string(),
            (r, 1) => places[r % 3].to_owned(),
            (r, c) => ((r * 7 + c * 13) % 23).to_string(),
        };
        vec![text(&said)]
    };
    let mut table = super::table_tests::table(rows, 4, cell);
    table.id = id.into();
    table.caption = vec![text(caption)];
    Block::Table(table)
}

fn equation(id: &str) -> Block {
    Block::Equation {
        id: id.into(),
        tex: "d = \\frac{c\\,\\Delta t}{\\sin \\theta}".into(),
        label: Some("equation".into()),
        align: None,
    }
}

/// A part of the document, of a kind, with its name and text; its element is named by the kind and the name.
fn part(kind: &str, name: &str, blocks: Vec<Block>) -> Part {
    let element = if name.is_empty() { kind.to_owned() } else { format!("{kind}-{}", name.len()) };
    Part { element: Some(element), ..whole_tests::part(kind, name, blocks) }
}

fn by(doc: &mut Document, title: &str, name: &str, affiliation: &str) {
    doc.title = vec![text(title)];
    let affiliation = Some(affiliation.into()).filter(|a: &String| !a.is_empty());
    doc.contributors = vec![Contributor { name: name.into(), affiliation, ..Default::default() }];
}

/// The parts, the first so many before the text and the rest after it.
fn in_order(doc: &mut Document, before: usize) {
    let after = before..doc.parts.len();
    let order =
        (0..before).map(Placed::Part).chain([Placed::Sections(0, doc.sections.len())]).chain(after.map(Placed::Part));
    doc.order = Some(order.collect());
}

/// What the words of a box say on each page, by the name of the box.
fn words_in(flow: &Flow, pages: &[Page], design: &super::design::Design, name: &str) -> Vec<Option<String>> {
    let said = running::of(flow, pages, design);
    let words = |page: &Page, running: &running::Running| {
        let of = page.boxes.iter().find(|of| &*of.name == name)?;
        let Holds::Words(words) = &of.holds else { return None };
        words.said(flow, page, running)
    };
    pages.iter().zip(&said).map(|(page, running)| words(page, running)).collect()
}
#[test]
fn the_words_of_a_box_say_the_date_and_the_place_and_where_the_author_is() {
    let d = design(json!({"pages": {"text": {"boxes": {
        "from": {"carries": {"words": "{author}, {affiliation}, {email}"}, "top": -40},
        "when": {"carries": {"words": "{place}, {date}"}, "top": -20},
    }}}}));
    let mut doc = of(vec![super::flow_tests::prose(30, 1)]);
    doc.contributors = vec![
        Contributor {
            name: "Minerva Strix".into(),
            affiliation: Some(" The Barn by the River ".into()),
            email: Some("minerva@example.org".into()),
            ..Default::default()
        },
        Contributor { name: "Bubo Bubo".into(), affiliation: Some("The Church".into()), ..Default::default() },
    ];
    doc.date = Some("15 December 2026".into());
    doc.identifiers.insert("place".into(), "Athens".into());
    let (flow, pages) = made(&doc, &d);
    assert_eq!(words_in(&flow, &pages, &d, "when")[0].as_deref(), Some("Athens, 15 December 2026"));
    let from = words_in(&flow, &pages, &d, "from");
    assert_eq!(from[0].as_deref(), Some("Minerva Strix, Bubo Bubo, The Barn by the River, minerva@example.org"));
    // A document that says none of them has nothing printed there.
    let (flow, pages) = made(&of(vec![super::flow_tests::prose(30, 1)]), &d);
    assert_eq!(words_in(&flow, &pages, &d, "when")[0], None);
}

// ---- a paper

/// A term paper: its title at the head of its first page, sections with notes and citations, and a bibliography.
fn a_paper(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), references: works(), ..Default::default() };
    by(
        &mut doc,
        t.says("Why the Owl Sees in the Dark", "Hvorfor uglen ser i mørket"),
        t.says("Minerva Strix", "Ingrid Ugla"),
        t.says("BIO 210: Animals at Night", "BIO2100: Dyr om natten"),
    );
    doc.date = Some(t.says("15 December 2026", "15. desember 2026").into());
    let sections = [
        (
            1,
            t.says("Introduction", "Innledning"),
            vec![t.noted(120, 1, 45), t.citing(60, 2, "r1", Some("540")), t.prose(90, 3)],
        ),
        (
            1,
            t.says("The eye of the owl", "Uglens øye"),
            vec![
                t.citing(80, 4, "r2", None),
                t.noted(140, 5, 60),
                kind("quote", vec![text(&format!("{}.", t.words(45, 6)))]),
                t.prose(110, 7),
            ],
        ),
        (
            2,
            t.says("Rods and cones", "Staver og tapper"),
            vec![
                t.prose(130, 8),
                picture(&all[0], "f1", t.says("The sky at dusk.", "Himmelen i skumringen.")),
                t.noted(90, 9, 40),
            ],
        ),
        (
            1,
            t.says("What the ear hears", "Hva øret hører"),
            vec![
                t.citing(70, 10, "r3", Some("416")),
                counted(t, "t1", 6, t.says("Owls and mice, night by night.", "Ugler og mus, natt for natt.")),
                t.prose(150, 11),
                t.noted(100, 12, 50),
            ],
        ),
        (1, t.says("Conclusion", "Avslutning"), vec![t.prose(120, 13), t.citing(60, 14, "r4", None)]),
    ];
    for (n, (level, name, blocks)) in sections.into_iter().enumerate() {
        doc.sections.push(section(&format!("s{n}"), level, name, blocks));
    }
    doc.parts =
        vec![part("title-page", "", vec![]), part("bibliography", t.says("Bibliography", "Litteratur"), vec![])];
    in_order(&mut doc, 1);
    doc
}

// ---- a thesis and a report

/// The chapters of a thesis or the sections of a report, each with what stands under it.
fn chapters(t: Tongue, all: &[(String, &'static str); 4], names: &[&str], length: usize) -> Vec<Section> {
    let under = [
        t.says("What is known", "Hva vi vet"),
        t.says("How it was measured", "Hvordan det ble målt"),
        t.says("What was left out", "Hva som ble utelatt"),
    ];
    let mut out = Vec::new();
    for (c, name) in names.iter().enumerate() {
        let id = |n: usize| format!("c{c}-{n}");
        let work = ["r1", "r2", "r3", "r4", "r5"][c % 5];
        out.push(section(
            &format!("c{c}"),
            1,
            name,
            vec![t.noted(90 * length, c, 40), t.citing(60, c + 3, work, Some("12"))],
        ));
        let caption = format!("{} {}.", t.says("What was seen of", "Hva som ble sett av"), name.to_lowercase());
        let blocks = vec![
            t.prose(100 * length, c + 7),
            picture(&all[c % 2], &id(10), &caption),
            t.prose(60, c + 8),
            counted(t, &id(11), 4 + c, &format!("{} {}.", t.says("The nights of", "Nettene i"), name.to_lowercase())),
            t.noted(110 * length, c + 9, 50),
        ];
        out.push(section(&id(1), 2, under[0], blocks));
        let blocks = vec![
            t.prose(70, c + 2),
            equation(&id(12)),
            t.prose(60 * length, c + 4),
            kind("numbered", vec![text(&format!("{}.", t.words(18, c + 1)))]),
            kind("numbered", vec![text(&format!("{}.", t.words(25, c + 2)))]),
            t.prose(120 * length, c + 6),
        ];
        out.push(section(&id(2), 2, under[1], blocks));
        if length > 1 {
            out.push(section(&id(3), 3, under[2], vec![t.prose(90, c + 1), t.prose(80, c + 11)]));
        }
    }
    out
}

fn a_thesis(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), references: works(), ..Default::default() };
    by(
        &mut doc,
        t.says("The Owl in the Dark", "Uglen i mørket"),
        t.says("Minerva Strix", "Ingrid Ugla"),
        t.says("The University by the River", "Universitetet ved elven"),
    );
    doc.subtitle = Some(
        t.says("On seeing and hearing where there is little to see", "Om å se og høre der det er lite å se").into(),
    );
    doc.date = Some(t.says("Spring 2026", "Våren 2026").into());
    let names = [
        t.says("Introduction", "Innledning"),
        t.says("The Eye", "Øyet"),
        t.says("The Ear", "Øret"),
        t.says("The Field", "Marken"),
        t.says("Conclusion", "Avslutning"),
    ];
    doc.sections = chapters(t, all, &names, 2);
    let reckoned = t.says("How the Side Was Reckoned", "Hvordan siden ble regnet ut");
    let nights = t.says("The Nights in Full", "Alle nettene");
    doc.parts = vec![
        part("title-page", "", vec![]),
        part("abstract", t.says("Abstract", "Sammendrag"), vec![t.prose(130, 4), t.prose(90, 5)]),
        part("acknowledgements", t.says("Acknowledgements", "Forord"), vec![t.prose(80, 6), t.prose(40, 7)]),
        part("contents", t.says("Contents", "Innhold"), vec![]),
        part("list-of-figures", t.says("Figures", "Figurer"), vec![]),
        part("list-of-tables", t.says("Tables", "Tabeller"), vec![]),
        part(
            "appendix",
            reckoned,
            vec![
                t.prose(60, 2),
                kind("code", vec![text("let later = right - left;\n(later * SOUND / APART).asin()")]),
                t.prose(50, 5),
            ],
        ),
        part("appendix", nights, vec![t.prose(40, 3), counted(t, "all", 40, nights)]),
        part("bibliography", t.says("Bibliography", "Litteratur"), vec![]),
    ];
    in_order(&mut doc, 6);
    doc
}

fn a_report(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), references: works(), ..Default::default() };
    by(
        &mut doc,
        t.says("Owls on the Farms of the Valley", "Ugler på gårdene i dalen"),
        t.says("Minerva Strix", "Ingrid Ugla"),
        t.says("The Owl Trust", "Ugleforeningen"),
    );
    doc.subtitle = Some(t.says("A report to the county", "En rapport til fylkeskommunen").into());
    doc.date = Some(t.says("December 2026", "Desember 2026").into());
    let names = [
        t.says("Background", "Bakgrunn"),
        t.says("Method", "Metode"),
        t.says("Findings", "Funn"),
        t.says("Recommendations", "Anbefalinger"),
    ];
    doc.sections = chapters(t, all, &names, 1);
    let farms = t.says("The Farms in Full", "Alle gårdene");
    doc.parts = vec![
        part("title-page", "", vec![]),
        part("abstract", t.says("Summary", "Sammendrag"), vec![t.prose(110, 4), t.prose(70, 5)]),
        part("contents", t.says("Contents", "Innhold"), vec![]),
        part("appendix", farms, vec![t.prose(40, 3), counted(t, "farms", 24, farms)]),
        part("appendix", t.says("The Form Used", "Skjemaet"), vec![t.prose(60, 8)]),
        part("bibliography", t.says("References", "Referanser"), vec![]),
    ];
    in_order(&mut doc, 3);
    doc
}

// ---- a letter

/// A letter of one page, or a long one: its text with the salutation and the closing, whom it goes to, and the signature.
fn a_letter(t: Tongue, long: bool) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    by(
        &mut doc,
        t.says("Letter to Professor Bubo", "Brev til professor Hubro"),
        t.says("Minerva Strix", "Ingrid Ugla"),
        t.says("The Barn, 3 River Lane, Oxford OX1 4AA", "Låven, Elvegata 3, 0150 Oslo"),
    );
    doc.contributors[0].email = Some(t.says("minerva@example.org", "ingrid@example.no").into());
    doc.date = Some(t.says("15 December 2026", "Oslo, 15. desember 2026").into());
    let lines = |all: &[&str]| all.iter().map(|line| para(vec![text(line)])).collect::<Vec<_>>();
    let to = match t {
        English => {
            ["Professor Bubo Bubo", "Department of Night Studies", "The University by the River", "Cambridge CB2 1TN"]
        }
        Norwegian => {
            ["Professor Hubro Hubro", "Institutt for nattstudier", "Universitetet ved elven", "7491 Trondheim"]
        }
    };
    let mut text_of = vec![para(vec![text(t.says("Dear Professor Bubo,", "Kjære Hubro Hubro,"))])];
    let paragraphs = if long { 14 } else { 3 };
    text_of.extend((0..paragraphs).map(|n| t.prose(40 + n * 13 % 50, n * 3)));
    text_of.push(para(vec![text(t.says("Yours sincerely,", "Med vennlig hilsen"))]));
    // Whom it goes to is an element of its own, which the writer drags into the frame for it where the type has one.
    let mut to = section("to", 1, "", lines(&to));
    to.depth = 1;
    doc.sections =
        vec![Section { level: 0, blocks: text_of, element: Some("letter".into()), ..Default::default() }, to];
    doc.parts = vec![part(
        "signature",
        "",
        lines(&[t.says("Minerva Strix", "Ingrid Ugla"), t.says("Keeper of the Barn", "Låvens vokter")]),
    )];
    in_order(&mut doc, 0);
    doc
}

#[test]
fn a_paper_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        by_type(&a_paper(t, &all), "paper", Some(folder.path()));
    }
}

#[test]
fn a_thesis_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        by_type(&a_thesis(t, &all), "thesis", Some(folder.path()));
    }
}

#[test]
fn a_report_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        by_type(&a_report(t, &all), "report", Some(folder.path()));
    }
}

/// The pages of a letter, with whom it goes to dragged into the frame for it, as `type-letter-<said>-<language>`.
fn letter_pages(doc: &Document, said: &str, chosen: &[(&str, &str)]) -> (Flow, Vec<Page>) {
    let design = filled(&of_type_with("letter", chosen), &["to"], &[]);
    let language = doc.language.as_deref().unwrap_or("en");
    tried(doc, &design, &format!("type-letter-{said}-{language}"), &of_style("letter"), None)
}

#[test]
fn a_letter_by_its_type() {
    if !pandoc() {
        return;
    }
    for t in [English, Norwegian] {
        letter_pages(&a_letter(t, false), "short", &[]);
        letter_pages(&a_letter(t, true), "long", &[]);
    }
}

#[test]
fn the_choices_of_what_is_handed_in_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let pictures = Some(folder.path());
    by_type_with(&a_paper(English, &all), "paper", "chosen", &[("page", "letter"), ("headings", "numbered")], pictures);
    by_type_with(&a_thesis(English, &all), "thesis", "chosen", &[("sides", "two")], pictures);
    let chosen = [("sections", "next"), ("font", "inter"), ("colour", "green")];
    by_type_with(&a_report(Norwegian, &all), "report", "chosen", &chosen, pictures);
    letter_pages(&a_letter(English, false), "chosen", &[("page", "letter")]);
}
