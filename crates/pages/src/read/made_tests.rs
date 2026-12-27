use serde_json::{Value, json};

use super::design::{AuthorsIn, Design};
use super::fields::Late;
use super::reading::*;
use super::reading_tests::{IN_PARTS, in_parts, printed, read_in, tree};
use super::ready::{Ready, To};
use super::settings::Begins;
use crate::page_tests::made_of;
use crate::set::flow_tests::{look_at, prose, small, with};
use crate::tell::in_files::Byline;
use glaukopis_document::fixtures::{captioned, cite, count, counted, kind, loose, marked, para, reference, text};
use glaukopis_document::{
    About, Block, Cell as Written, Contributor, Document, Inline, Made, Placed, Role, Says, Section, Table as Rows,
};

const STYLE: &str = "chicago-author-date";
const NUMBERS: &str = "ieee";

fn read(doc: &Document, design: &Design) -> Read {
    read_in(doc, design, STYLE)
}

/// What the program made of an element, by its name in the tree.
fn made<'a>(read: &'a Read, element: &str) -> Vec<&'a Item> {
    let is = |i: &&Item| i.place.element.as_deref() == Some(element) && matches!(i.place.steps[..], [Step::Made(_)]);
    let items: Vec<&Item> = read.items.iter().filter(is).collect();
    // They are counted from the first, and stand after one another.
    for (n, item) in items.iter().enumerate() {
        assert_eq!(item.place.steps, [Step::Made(n as u32)]);
    }
    items
}

fn ready(item: &Item) -> &Ready {
    let What::Text(text) = &item.what else { panic!() };
    &text.ready
}

/// The same a line for each, with its style, and the sign that stands apart; a tab is `>`, and every space one.
fn lines(read: &Read, element: &str) -> Vec<String> {
    let line = |item: &&Item| {
        let What::Text(of) = &item.what else { panic!() };
        let sign = of.sign.as_ref().map(|s| format!("[{}] ", s.text)).unwrap_or_default();
        format!(
            "{}| {sign}{}",
            item.style,
            of.ready.text.replace('\t', ">").replace('\u{a0}', "_").replace('\u{2002}', " ")
        )
    };
    made(read, element).iter().map(line).collect()
}

fn note(content: Vec<Inline>) -> Inline {
    Inline::Footnote { content, place: None }
}

/// Where the words of what is made lead to.
fn leads(read: &Read, item: &Item) -> Vec<(String, String)> {
    let ready = ready(item);
    let to = |to: &To| match to {
        To::Element(n) => read.elements[*n].id.as_deref().unwrap_or("-").to_owned(),
        To::Thing(id) => format!("#{id}"),
        To::Address(to) => to.clone(),
        to => format!("{to:?}"),
    };
    ready.links.iter().map(|(range, of)| (ready.text[range.clone()].to_owned(), to(of))).collect()
}

#[test]
fn a_contents_has_the_elements_with_their_numbers_and_leads_to_them() {
    let doc = tree(&format!("The contents : contents{IN_PARTS}All that is cited : bibliography"), |_| vec![]);
    let contents = json!({"styles": {"contents-part": {"weight": 700}, "contents-chapter": {}}});
    let mut design = in_parts(json!({}));
    super::reading_tests::over(&mut design, contents);
    let read = read(&doc, &design);
    assert_eq!(
        lines(&read, "The contents"),
        [
            // What has no number begins at the side; a preface has the style of the level it is like.
            "contents-chapter| Before all>00",
            "contents-2| Who helped>00",
            "contents-chapter| 1 Introduction>00",
            "contents-2| 1.1 Why>00",
            "contents-part| Part I The sea>00",
            "contents-chapter| 2 Waves>00",
            "contents-chapter| 3 Tides>00",
            "contents-3| 3.1 Of the moon>00",
            "contents-3| 3.2 Of the wind>00",
            // What is deeper than the last level is of that.
            "contents-3| 3.3 Storms>00",
            "contents-part| Part II The land>00",
            // A chapter without a name is one all the same.
            "contents-chapter| 4>00",
            "contents-3| 4.1 Shores>00",
            "contents-3| 4.2 Sand>00",
            "contents-3| What to know>00",
            "contents-3| 4.3 Dunes>00",
            "contents-chapter| 5 Hills>00",
            "contents-part| Part III In the end>00",
            "contents-chapter| A The tables>00",
            "contents-2| A.1 More of them>00",
            "contents-1| All that is cited>00",
        ]
    );
    for item in made(&read, "The contents") {
        let ready = ready(item);
        assert_eq!(item.kind, "contents");
        let [(whole, to)] = &leads(&read, item)[..] else { panic!() };
        // One without a name is listed by its number alone.
        let nameless = read.elements.iter().any(|e| e.id.as_deref() == Some(to.as_str()) && e.name.is_empty());
        assert!(*whole == ready.text && (ready.text.contains(to) || nameless), "{whole}: {to}");
        // The number of the page is that of the same, and is on the line of the last word.
        let [field] = &ready.fields[..] else { panic!() };
        assert_eq!((&field.of, field.range.end), (&Late::PageOf(ready.links[0].1.clone()), ready.text.len()));
        let last = ready.text.split(char::is_whitespace).rev().nth(1).unwrap();
        assert_eq!(&ready.text[ready.places.whole[0].clone()], format!("{last}\t00"));
    }
}

/// The same document, where its first element is a clone: its text and what is under it are of another, which stands in its
/// place (`project/model/document.ts`).
fn with_a_clone(mut doc: Document) -> Document {
    let under = doc.sections.iter().skip(1).take_while(|s| s.depth > 1).count();
    doc.sections[1..=under].iter_mut().for_each(|s| s.depth += 1);
    let blocks = std::mem::take(&mut doc.sections[0].blocks);
    let of = Section { level: 2, depth: 2, blocks, element: Some("of".into()), in_place: true, ..Section::default() };
    doc.sections.insert(1, of);
    for placed in doc.order.iter_mut().flatten() {
        if let Placed::Sections(_, to) = placed {
            *to += 1;
        }
    }
    doc
}

#[test]
fn what_stands_in_the_place_of_a_clone_is_as_it_is_where_it_was_written() {
    let written = "The contents : contents\nWrath\n  Ships\n    Oars\n  Men\nHills\n  Slopes";
    let doc = tree(written, |n| vec![para(vec![text(&format!("Words {n}."))])]);
    for more in [json!({}), json!({"levels": []}), json!({"parts": {"chapter": {"numbered": "nameless"}}})] {
        let [own, clone] = [doc.clone(), with_a_clone(doc.clone())].map(|doc| read(&doc, &in_parts(more.clone())));
        assert_eq!(lines(&clone, "The contents"), lines(&own, "The contents"));
        assert_eq!(printed(&clone), printed(&own));
    }
}

/// What is said of the entry of a level is laid over what is said of entries as deep as it stands, and not in place of
/// it: so a part at the top keeps what the first entries have and adds its own.
#[test]
fn the_entry_of_a_level_is_laid_over_that_of_how_deep_it_stands() {
    let doc = tree(&format!("The contents : contents{IN_PARTS}"), |_| vec![]);
    let contents = json!({"styles": {
        "contents-1": {"italic": true, "indentStart": 6},
        "contents-2": {"indentStart": 18},
        "contents-part": {"weight": 700},
    }});
    let mut design = in_parts(json!({}));
    super::reading_tests::over(&mut design, contents);
    let read = read(&doc, &design);
    let look = |words: &str| {
        let items = made(&read, "The contents");
        let item = items.iter().find(|item| ready(item).text.contains(words)).unwrap();
        let look = &ready(item).look;
        (item.style.as_str().to_owned(), look.italic, look.weight, look.indent_start)
    };
    assert_eq!(look("The sea"), ("contents-part".into(), true, 700, 6.0));
    let (style, italic, _, indent) = look("Waves");
    assert_eq!((style.as_str(), italic, indent), ("contents-2", false, 18.0));
}

#[test]
fn a_contents_has_what_its_switches_say_and_is_about_what_it_stands_under() {
    let written = "
Storm
  In this chapter : contents
  Wind
    Breeze
      Gale
        Squall
  Rain
Calm
  Sun
";
    let mut doc = tree(written, |_| vec![]);
    // One that the program makes in its place among the sections says so.
    doc.sections[1].made = Some(Made::default());
    let names = |design: &Design| -> Vec<String> {
        lines(&read(&doc, design), "In this chapter")
            .iter()
            .map(|line| line.split("| ").nth(1).unwrap().replace(">00", ""))
            .collect()
    };
    // Without levels, it has all that has a name.
    assert_eq!(names(&Design::plain()), ["Wind", "Breeze", "Gale", "Squall", "Rain"]);
    let levels = |more: Value| {
        let mut design = with(json!({"levels": ["chapter", "section", "part of one"]}));
        super::reading_tests::over(&mut design, more);
        design
    };
    assert_eq!(names(&levels(json!({}))), ["Wind", "Breeze", "Gale", "Squall", "Rain"]);
    assert_eq!(names(&levels(json!({"contents": {"has": {"part of one": false}}}))), ["Wind", "Rain"]);
    // Each level by itself, whatever is said of those over it.
    assert_eq!(names(&levels(json!({"contents": {"has": {"section": false}}}))), ["Breeze", "Gale", "Squall"]);
    assert_eq!(names(&levels(json!({"contents": {"of": "part of one"}}))), ["Breeze", "Gale", "Squall"]);
    // An id is no word.
    assert_eq!(names(&levels(json!({"contents": {"has": {"Section": false}}}))).len(), 5);
}

#[test]
fn a_contents_has_the_lists_and_itself_only_where_that_is_said_of_them() {
    let doc = tree(
        "Contents : contents\nFigures : list-of-figures\nTables : list-of-tables\nOne\nWorks : bibliography",
        |_| vec![],
    );
    let names = |has: Value| -> Vec<String> {
        // Each of them is like a chapter, which is said to be in it.
        let like: serde_json::Map<String, Value> = ["contents", "list-of-figures", "list-of-tables"]
            .map(|id| (id.to_owned(), json!({"like": "chapter"})))
            .into_iter()
            .collect();
        let mut design = with(json!({"levels": ["chapter"], "parts": like, "contents": {"has": {"chapter": true}}}));
        super::reading_tests::over(&mut design, json!({"contents": {"has": has}}));
        let read = read(&doc, &design);
        lines(&read, "Contents").iter().map(|line| line.split("| ").nth(1).unwrap().replace(">00", "")).collect()
    };
    assert_eq!(names(json!({})), ["One", "Works"]);
    assert_eq!(names(json!({"list-of-figures": true})), ["Figures", "One", "Works"]);
    assert_eq!(names(json!({"contents": true, "list-of-tables": true})), ["Contents", "Tables", "One", "Works"]);
}

#[test]
fn a_name_in_a_contents_has_its_marks_and_no_notes() {
    let mut doc = tree("Contents : contents\nOne\nTwo\n-", |_| vec![]);
    let name = |doc: &mut Document, n: usize, name: Vec<Inline>| doc.sections[n].heading = Some(name);
    name(
        &mut doc,
        0,
        vec![
            text("On the "),
            marked("Iliad", &["em"]),
            note(vec![text("Not here.")]),
            Inline::RefMark { label: "a".into() },
            text(","),
            Inline::Break,
            text("and after"),
        ],
    );
    name(&mut doc, 1, vec![text("Where "), Inline::Math { tex: "x".into() }]);
    let shown = |entry: Value, more: Value| {
        let mut design = with(json!({"styles": {"heading-1": {"sign": "Chapter 1:", "numbered": true}}}));
        super::reading_tests::over(&mut design, json!({"styles": {"contents": {"entry": entry}}, "parts": more}));
        read(&doc, &design)
    };
    let usual = shown(json!("{number}\t{name}\t{page}"), json!({}));
    let said = lines(&usual, "Contents");
    assert_eq!(said[0], "contents-1| Chapter 1>On the Iliad, and after>00");
    let first = ready(made(&usual, "Contents")[0]);
    let italic = first.pieces.iter().filter(|piece| piece.look.italic).map(|piece| &first.text[piece.range.clone()]);
    assert_eq!(italic.collect::<Vec<_>>(), ["Iliad"]);
    assert!(first.notes.is_empty() && first.marks.is_empty());
    // Every letter counts as its own, so that each word of it can be told from the others.
    assert_eq!(first.source(first.text.find("after").unwrap()), 28);
    // The notes of the name are printed once.
    assert_eq!(usual.notes.len(), 1);
    assert_eq!(said[1], "contents-1| Chapter 2>Where \u{fffc}>00");
    assert_eq!(ready(made(&usual, "Contents")[1]).things.len(), 1);
    // Without the page, and in other words.
    let other = shown(json!("{name} ({number})"), json!({}));
    assert_eq!(lines(&other, "Contents")[0], "contents-1| On the Iliad, and after (Chapter 1)");
    assert!(ready(made(&other, "Contents")[0]).fields.is_empty());
}

#[test]
fn what_has_a_number_and_no_name_is_in_the_contents_by_its_number() {
    let doc = tree("Contents : contents\n-\n  Within\n-", |_| vec![para(vec![text("It was so.")])]);
    let design = with(json!({
        "levels": ["chapter", "section"],
        "parts": {"chapter": {"numbered": "nameless"}},
        "styles": {"heading-chapter": {"based": "heading-1", "sign": "@figure I"}}
    }));
    let read = read(&doc, &design);
    assert_eq!(
        lines(&read, "Contents"),
        // What stands in one without a name stands as deep as in any other: here a section.
        ["contents-1| Figure I>00", "contents-2| Within>00", "contents-1| Figure II>00"]
    );
}

#[test]
fn a_list_has_what_is_counted_with_the_letter_of_an_appendix_too() {
    let table = |words: &str| {
        let mut number = Inline::field(Says::Number);
        if let Inline::Field { of, .. } = &mut number {
            *of = Some("chapter".into());
        }
        let caption = vec![text("Table "), number, text("."), count("", "1"), text(&format!(" {words}"))];
        let cell = Written { content: vec![para(vec![text("It was so.")])], ..Default::default() };
        captioned(Block::Table(Rows { rows: vec![vec![cell]], ..Default::default() }), caption)
    };
    let doc = tree("Tables : list-of-tables\nOne\nMore : appendix", |n| match n {
        1 => loose(vec![table("What it ate.")]),
        2 => loose(vec![table("Where it slept."), table("When.")]),
        _ => vec![],
    });
    let design = in_parts(json!({"levels": ["chapter"], "styles": {"heading-appendix": {"sign": "A."}}}));
    let read = read(&doc, &design);
    assert_eq!(
        lines(&read, "Tables"),
        [
            "list-of-tables| Table 1.1 What it ate.>00",
            "list-of-tables| Table A.1 Where it slept.>00",
            "list-of-tables| Table A.2 When.>00",
        ]
    );
}

#[test]
fn the_figures_and_the_tables_are_listed_by_the_words_that_they_are_counted_with() {
    let figure = |id: &str, caption: Vec<Inline>| {
        let figure = Block::Figure {
            id: id.into(),
            file: "00".into(),
            extension: "png".into(),
            name: "owl.png".into(),
            alt: String::new(),
            width: 80,
            align: None,
            wrap: None,
        };
        captioned(figure, caption)
    };
    let said = |words: &str| [counted("Figure", words), vec![note(vec![text("Seen.")])]].concat();
    let table = || {
        let cell = Written { content: loose(vec![figure("in", said("In a cell."))]), ..Default::default() };
        captioned(
            Block::Table(Rows { id: "t".into(), rows: vec![vec![cell]], ..Default::default() }),
            counted("Table", "What it ate."),
        )
    };
    let blocks = |n: usize| match n {
        2 => vec![figure("a", said("An owl.")), table(), figure("b", vec![text("Figure "), count("", "1")])],
        3 => {
            let items =
                vec![figure("c", vec![text("No count.")]), figure("d", vec![]), figure("m", counted("Map", "A map."))];
            vec![Block::Row { items: loose(items) }]
        }
        _ => vec![],
    };
    let mut doc =
        tree("Figures : list-of-figures\nTables : list-of-tables\nOne\n  Two\n  Here : list-of-figures", |n| {
            loose(blocks(n))
        });
    doc.sections[2].made = Some(Made::default());
    let read = read(&doc, &Design::plain());
    assert_eq!(
        lines(&read, "Figures"),
        [
            "list-of-figures| Figure 1 An owl.>00",
            "list-of-figures| Figure 2 In a cell.>00",
            // One with a number and nothing said of it.
            "list-of-figures| Figure 3>00",
        ]
    );
    assert_eq!(lines(&read, "Here"), lines(&read, "Figures"));
    assert_eq!(lines(&read, "Tables"), ["list-of-tables| Table 1 What it ate.>00"]);

    // Those of another word are listed where it is said, with the stop that is written after it or without.
    for label in ["Fig.", "Fig", " Fig. "] {
        let mut doc = tree("Figures : list-of-figures\nOne", |n| match n {
            1 => loose(vec![figure("a", counted("Fig.", "An owl."))]),
            _ => vec![],
        });
        doc.language = Some("en".into());
        let read = self::read(&doc, &with(json!({"contents": {"label": label}})));
        assert_eq!(lines(&read, "Figures"), ["list-of-figures| Fig. 1 An owl.>00"], "{label:?}");
    }

    // A caption that has a shorter one is there by that, with its number; the caption itself is as it was.
    let captions = doc.sections.iter_mut().flat_map(|section| &mut section.blocks);
    for caption in captions.filter(|block| matches!(block, Block::Paragraph { .. })) {
        *caption = caption.clone().shortened("In short ");
    }
    let short = self::read(&doc, &Design::plain());
    assert_eq!(lines(&short, "Figures")[0], "list-of-figures| Figure 1 In short>00");
    assert_eq!(lines(&short, "Figures")[2], "list-of-figures| Figure 3 In short>00");
    assert_eq!(lines(&short, "Tables"), ["list-of-tables| Table 1 In short>00"]);
    let caption = |read: &Read| {
        let of = read.items.iter().flat_map(|item| &item.kept).find_map(|kept| match &kept.what {
            What::Text(text) => Some(text.ready.text.clone()),
            _ => None,
        });
        of.unwrap()
    };
    assert_eq!(caption(&short), caption(&read));
}

/// A document with all that is told of it.
fn told() -> Document {
    let person = |name: &str, role: Role, affiliation: &str| Contributor {
        name: name.into(),
        role,
        affiliation: Some(affiliation.into()).filter(|a: &String| !a.is_empty()),
        ..Default::default()
    };
    let mut doc = tree("Half : half-title\nTitle : title-page\nWords : keywords\nOne\n  Of one : title-page", |n| {
        if n == 1 { vec![para(vec![text("Printed in Bergen.")])] } else { vec![] }
    });
    doc.title = vec![text("On the "), marked("Iliad", &["em"])];
    doc.subtitle = Some("A study".into());
    doc.contributors = vec![
        person("Ann Owl", Role::Author, "Bergen"),
        person("Bo Wren", Role::Author, "Bergen"),
        person("Cy Rook", Role::Author, "Oslo"),
        person("Di Jay", Role::Translator, ""),
        person("Eli Tern", Role::Illustrator, ""),
        Contributor { called: Some("foreword by".into()), ..person("Fay Rail", Role::Other, "") },
    ];
    doc.date = Some("1979".into());
    doc.keywords = vec!["wrath".into(), " ".into(), "heroes".into()];
    let about = About { title: vec![text("One")], date: Some("1980".into()), ..Default::default() };
    doc.sections[1].made = Some(Made { of: (0, 2), about: Some(about) });
    doc
}

/// A title page about an element, as one that says who wrote a chapter, has not the pages that the document's own has:
/// it stands in the text of the chapter, after its name.
#[test]
fn a_title_page_about_an_element_has_no_pages_of_its_own() {
    let doc = told();
    let design = with(json!({
        "pages": {"quiet": {"boxes": {"number": null}}},
        "uses": {"title-page": {"page": "quiet", "then": ["quiet"]}}
    }));
    let (flow, pages) = made_of(read(&doc, &design), &design);
    let named = |name: &str| flow.read.elements.iter().position(|e| e.name == name).unwrap();
    let (title, of_one) = (named("Title"), named("Of one"));
    assert!(flow.read.elements[title].pages.is_some(), "the document's own has its pages");
    assert!(flow.read.elements[of_one].pages.is_none() && flow.read.elements[of_one].on.is_none());
    assert!(pages.iter().any(|page| page.on == Some(title)));
    assert!(pages.iter().all(|page| page.on != Some(of_one)));
}

#[test]
fn a_title_page_tells_what_the_details_have_each_in_its_style() {
    let doc = told();
    let read = read(&doc, &Design::plain());
    assert_eq!(
        lines(&read, "Title"),
        [
            "title-page-title| On the Iliad",
            "title-page-subtitle| A study",
            "title-page-authors| Ann Owl, Bo Wren and Cy Rook",
            "title-page-affiliation| Bergen",
            "title-page-affiliation| Oslo",
            "title-page-roles| Translated by Di Jay",
            "title-page-roles| Illustrated by Eli Tern",
            "title-page-roles| foreword by Fay Rail",
            "title-page-date| 1979",
        ]
    );
    assert_eq!(lines(&read, "Half"), ["half-title| On the Iliad"]);
    assert_eq!(lines(&read, "Words"), ["keywords| Keywords:_wrath, heroes"]);
    // Under an element it is about that, whose printed name is its title already; where that is not printed, it has it.
    assert_eq!(lines(&read, "Of one"), ["title-page-date| 1980"]);
    let mut unnamed = doc.clone();
    unnamed.sections[0].printed = Some(false);
    assert_eq!(
        lines(&read_in(&unnamed, &Design::plain(), STYLE), "Of one"),
        ["title-page-title| One", "title-page-date| 1980"]
    );
    // The writer's own text there comes after what is made, at its own place.
    let last = read.elements[1].items.end - 1;
    assert_eq!(read.items[last].place.steps, [Step::Block(0)]);
    // In the language of the document, and nothing where there is nothing to tell.
    let doc = Document { language: Some("nb".into()), subtitle: None, date: None, ..doc };
    let read = read_in(&doc, &Design::plain(), STYLE);
    assert_eq!(lines(&read, "Title")[1], "title-page-authors| Ann Owl, Bo Wren og Cy Rook");
    // A line has the sign its style says, as a screenplay's names are written by someone.
    let design = with(json!({"styles": {"title-page-authors": {"sign": "@written-by", "signOver": true}}}));
    let authors = lines(&read_in(&doc, &design, STYLE), "Title")[1].clone();
    assert_eq!(authors, "title-page-authors| Skrevet av\nAnn Owl, Bo Wren og Cy Rook");
    // Under the name of an element, its lines can look otherwise, as what stands after a name can.
    let design = with(json!({"styles": {"title-page-date-after-heading": {"italic": true}}}));
    let read = read_in(&doc, &design, STYLE);
    let italic = |name: &str| made(&read, name).iter().map(|item| ready(item).look.italic).collect::<Vec<_>>();
    assert_eq!(italic("Of one"), [true]);
    assert!(italic("Title").iter().all(|italic| !italic));
    let doc = Document { title: vec![], keywords: vec![], ..doc };
    let read = read_in(&doc, &Design::plain(), STYLE);
    assert!(lines(&read, "Half").is_empty() && lines(&read, "Words").is_empty());
}

/// A book whose second chapter has a bibliography of its own.
fn cited() -> Document {
    let cites = |n: usize| match n {
        0 => vec![para(vec![text("First"), cite("r1", None), text(" and "), cite("r2", None), text(".")])],
        1 => vec![para(vec![
            text("Second"),
            note(vec![text("So "), cite("r3", None), text(".")]),
            text(" "),
            cite("r2", Some("7")),
            text("."),
        ])],
        2 => vec![para(vec![text("Deeper "), cite("r3", None), text(".")])],
        4 => vec![para(vec![text("Third "), cite("r2", None), text(".")])],
        _ => vec![],
    };
    let mut doc = tree("One\nTwo\n  Under\n  Of two : bibliography\nThree\nOf all : bibliography", cites);
    doc.sections[3].made = Some(Made { of: (1, 4), about: None });
    doc.references = vec![
        reference("r1", "nagy", "@book{nagy, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}"),
        reference(
            "r2",
            "west",
            "@article{west, author={West, M. L.}, title={The Rise}, date={1988}, journaltitle={JHS}, doi={10.2307/632637}}",
        ),
        reference("r3", "dodds", "@book{dodds, author={Dodds, E. R.}, title={Greeks}, date={1951}}"),
    ];
    doc
}

/// What the text of an element says, and the notes in it.
fn says(read: &Read, element: &str) -> Vec<String> {
    let mut out = Vec::new();
    read.each_text(&mut |place, text| {
        if place.element.as_deref() == Some(element) && place.steps != [Step::Name] {
            out.push(text.ready.text.clone());
        }
    });
    out
}

#[test]
fn each_bibliography_has_the_works_cited_where_it_is() {
    let doc = cited();
    let read = read_in(&doc, &Design::plain(), NUMBERS);
    // The numbers begin anew in the chapter that has its own, and go on past it.
    assert_eq!(says(&read, "One"), ["First [1] and [2]."]);
    assert_eq!(says(&read, "Two"), ["Second1 [2, p. 7].", "1\u{a0}So [1]."]);
    assert_eq!(says(&read, "Under"), ["Deeper [1]."]);
    assert_eq!(says(&read, "Three"), ["Third [2]."]);
    let works = |of: &str| -> Vec<String> {
        let line = |line: &String| line.split(['“', ',']).next().unwrap().replace("reference| ", "");
        lines(&read, of).iter().map(line).collect()
    };
    assert_eq!(works("Of two"), ["[[1]] E. R. Dodds", "[[2]] M. L. West"]);
    // That of the whole lists what is cited only in the chapter too.
    assert_eq!(works("Of all"), ["[[1]] G. Nagy", "[[2]] M. L. West", "[[3]] E. R. Dodds"]);
    // All begin as far in as the signs need, which stand apart, and none hangs.
    let all = made(&read, "Of all");
    let look = &ready(all[0]).look;
    assert!(look.indent_start > look.sign_room + 8.0 && look.indent_hanging == 0.0, "{}", look.indent_start);

    // A citation leads to its work in the bibliography it belongs to, each of several to its own.
    let element = |name: &str| read.elements.iter().position(|e| e.id.as_deref() == Some(name)).unwrap();
    let mut to = Vec::new();
    read.each_text(&mut |place, text| {
        for (range, to_) in &text.ready.links {
            if let To::Work(list, key) = to_ {
                let place = place.element.as_deref().unwrap();
                let list = if *list == element("Of all") { "all" } else { "two" };
                to.push(format!("{place}: {} {list} {key}", &text.ready.text[range.clone()]));
            }
        }
    });
    assert_eq!(
        to,
        [
            "One: [1] all nagy",
            "One: [2] all west",
            "Two: [2, p. 7] two west",
            "Under: [1] two dodds",
            "Three: [2] all west",
            "Two: [1] two dodds",
        ]
    );
    for ((list, key), item) in &read.works {
        let (item, name) = (&read.items[*item], if **key == *"nagy" { "Nagy" } else { "" });
        assert!(item.element == *list && ready(item).text.contains(name));
    }
    assert_eq!(read.works.len(), 5);
    // An address in a work leads there.
    assert_eq!(leads(&read, all[1]), [("10.2307/632637".to_owned(), "https://doi.org/10.2307/632637".to_owned())]);
}

#[test]
fn a_bibliography_without_signs_hangs_and_a_note_leads_to_its_work() {
    let doc = cited();
    let read = read_in(&doc, &Design::plain(), "chicago-notes-bibliography");
    let all = made(&read, "Of all");
    assert!(lines(&read, "Of all")[0].starts_with("reference| Dodds, E. R. Greeks."), "{:?}", lines(&read, "Of all"));
    let look = &ready(all[0]).look;
    assert_eq!((look.indent_start, look.indent_hanging), (0.0, 14.0));
    assert!(ready(all[0]).pieces.iter().any(|piece| piece.look.italic));
    // What a note says leads to the work, and the address in it there: none is in two.
    let made = read.notes.iter().filter(|note| note.made).find_map(|note| {
        let ready = &note.text.as_ref()?.ready;
        ready.text.contains("West").then_some(ready)
    });
    // The sign before the note leads back to where it is called.
    let links = &made.unwrap().links;
    let links: Vec<_> = links.iter().filter(|(_, to)| !matches!(to, To::Call(_))).collect();
    assert!(links.windows(2).all(|two| two[0].0.end <= two[1].0.start), "{links:?}");
    assert!(matches!(&links[..], [(_, To::Work(..)), (_, To::Address(_)), ..]), "{links:?}");
    // Signs that do not stand apart are the first in the line.
    let design = with(json!({"styles": {"reference": {"signApart": false}}}));
    let read = read_in(&doc, &design, NUMBERS);
    assert!(lines(&read, "Of all")[0].starts_with("reference| [1]_G. Nagy"), "{:?}", lines(&read, "Of all"));
}

#[test]
fn a_citation_that_no_bibliography_is_over_leads_nowhere() {
    let mut doc = cited();
    doc.parts.clear();
    let written = serde_json::to_value(&doc).unwrap().to_string().replace("bibliography", "acknowledgements");
    let none: Document = serde_json::from_str(&written).unwrap();
    let links = |read: &Read| {
        let mut count = 0;
        let leads = |to: &To| matches!(to, To::Work(..) | To::Address(_));
        read.each_text(&mut |_, text| count += text.ready.links.iter().filter(|(_, to)| leads(to)).count());
        count
    };
    let read_ = read_in(&none, &Design::plain(), NUMBERS);
    assert_eq!((links(&read_), read_.works.len()), (0, 0));
    assert_eq!(says(&read_, "Three"), ["Third [2]."]);
    // Where only a chapter has one, only what is cited there leads to it.
    let read_ = read_in(&doc, &Design::plain(), NUMBERS);
    assert_eq!(read_.works.len(), 2);
    assert_eq!(says(&read_, "Three"), ["Third [2]."]);
}

/// A document of some pages with all that the program makes, to be looked at.
fn with_all_of_it() -> Document {
    let written = "
Half : half-title
Title : title-page
Contents : contents
Figures : list-of-figures
Preface : preface
The storm and what came of it
  In this chapter : contents
  Of the wind
    From the north, which is the coldest, and blows in all the months of the winter and some of the summer
    From the south
  Of the rain
  Works cited in this chapter : bibliography
The calm that nobody who was there has forgotten, or so they say who tell of it
  Sun
  Sea
Who was there : appendix
Bibliography : bibliography
";
    let told = told();
    let gone = |id: &str, caption: &str| {
        let figure = Block::Figure {
            id: id.into(),
            file: "00".into(),
            extension: "png".into(),
            name: "owl.png".into(),
            alt: String::new(),
            width: 40,
            align: None,
            wrap: None,
        };
        captioned(figure, counted("Figure", caption))
    };
    let works = [
        (
            "nagy",
            "@book{nagy, author={Nagy, Gregory}, title={The Best of the Achaeans: Concepts of the Hero in Archaic Greek Poetry}, date={1979}, publisher={Johns Hopkins University Press}, location={Baltimore}}",
        ),
        (
            "west",
            "@article{west, author={West, M. L.}, title={The Rise of the Greek Epic}, date={1988}, journaltitle={The Journal of Hellenic Studies}, volume={108}, pages={151--172}, doi={10.2307/632637}}",
        ),
        (
            "dodds",
            "@book{dodds, author={Dodds, E. R.}, title={The Greeks and the Irrational}, date={1951}, publisher={University of California Press}, location={Berkeley}}",
        ),
        (
            "parry",
            "@article{parry, author={Parry, Milman}, title={Studies in the Epic Technique of Oral Verse-Making}, date={1930}, journaltitle={Harvard Studies in Classical Philology}, volume={41}, pages={73--147}, doi={10.2307/310626}}",
        ),
    ];
    let blocks = |n: usize| match n {
        // What the program makes has no text of the writer's here.
        0..=3 | 6 | 11 | 16 => vec![],
        4 => vec![prose(60, 4)],
        n => {
            let cites = para(vec![
                text("It is said "),
                cite(&format!("r{}", n % 4), Some("73")),
                text(", and by others "),
                cite(&format!("r{}", (n + 1) % 4), None),
                text(", that this is so."),
                note(vec![text("So "), cite(&format!("r{}", (n + 2) % 4), None), text(".")]),
            ]);
            let mut out = vec![prose(90, n), cites, prose(120, n + 7)];
            if n % 3 == 0 {
                out.push(gone(&format!("f{n}"), ["An owl.", "The city as it was seen from the sea on the day before the storm, by one who was there and who lived to tell of it."][n % 2]));
            }
            out.push(prose(70, n + 3));
            loose(out)
        }
    };
    let mut doc = tree(written, blocks);
    for section in doc.sections.iter_mut().filter(|s| s.as_.is_some()) {
        section.made = Some(Made::default());
    }
    doc.references =
        works.iter().enumerate().map(|(n, (key, written))| reference(&format!("r{n}"), key, written)).collect();
    let Document { title, subtitle, contributors, date, .. } = told;
    Document { title, subtitle, contributors, date, ..doc }
}

#[test]
fn a_document_with_all_that_is_made_to_look_at() {
    let mut doc = with_all_of_it();
    for (id, name) in [("The storm and what came of it", "Ann Owl"), ("Sea", "Bo Wren")] {
        let by = doc.sections.iter_mut().find(|section| section.element.as_deref() == Some(id)).unwrap();
        by.authors = vec![name.into()];
    }
    let tabs = |at: f64, fill: &str| json!([{"at": at}, {"align": "end", "fill": fill, "past": true}]);
    let numbered = json!({
        "heading": {"numbered": true},
        "contents": {"entry": "{number}\t{name}\t{page}"},
        "contents-1": {"indentHanging": 18, "tabs": tabs(18.0, "")},
        "contents-2": {"indentStart": 18, "indentHanging": 22, "tabs": tabs(22.0, ".")},
        "contents-3": {"indentStart": 40, "indentHanging": 30, "tabs": tabs(30.0, ".")},
    });
    for (name, style, styles, authors) in [
        ("plain", STYLE, json!({}), AuthorsIn::Under),
        ("numbered", NUMBERS, numbered, AuthorsIn::After),
        ("notes", "chicago-notes-bibliography", json!({}), AuthorsIn::Before),
    ] {
        let mut design = small(330.0, 500.0, styles);
        design.contents.authors = authors;
        let (flow, pages) = made_of(read_in(&doc, &design, style), &design);
        look_at(&flow, &pages, &design, &format!("made-{name}"));
        assert!(pages.len() > 12);
    }
}

#[test]
fn a_work_that_the_style_sets_in_lines_of_its_own_is_in_lines() {
    let mut doc = cited();
    let several = |id: &str| glaukopis_document::CiteItem { id: id.into(), ..Default::default() };
    let items = vec![several("r1"), several("r3")];
    doc.sections[4].blocks = vec![para(vec![Inline::Citation { items, mode: Default::default() }])];
    let read = read_in(&doc, &Design::plain(), "american-anthropological-association");
    let works = lines(&read, "Of all");
    assert_eq!(works[0], "reference| Dodds, E. R.\n1951 Greeks.");
    // Each of several works that are cited together leads to its own.
    let three = read.items.iter().find(|item| {
        item.place.element.as_deref() == Some("Three") && matches!(item.place.steps[..], [Step::Block(_)])
    });
    let ready = ready(three.unwrap());
    let to: Vec<_> = ready.links.iter().map(|(range, to)| (&ready.text[range.clone()], to)).collect();
    assert_eq!(ready.text, "(Nagy 1979; Dodds 1951)");
    assert!(
        matches!(&to[..], [("Nagy 1979", To::Work(_, a)), ("Dodds 1951", To::Work(_, b))] if **a == *"nagy" && **b == *"dodds"),
        "{to:?}"
    );
}

/// A book of chapters, three of which say who wrote them: the third has a title block about it under it, which its
/// writer put there; the second says no one. After them stands a contents.
fn by_hands() -> Document {
    let mut doc = tree("One\nTwo\nThree\n  Of three : title-page\nFour\nContents : contents", |n| {
        vec![para(vec![text(&format!("Text {n}."))])]
    });
    let at = |doc: &Document, id: &str| doc.sections.iter().position(|s| s.element.as_deref() == Some(id)).unwrap();
    for (id, names) in [("One", &["Ann Owl"][..]), ("Three", &["Bo Wren"]), ("Four", &[" ", "Cy Rook", "Di Jay"])] {
        let n = at(&doc, id);
        doc.sections[n].authors = names.iter().map(|name| (*name).to_owned()).collect();
    }
    let n = at(&doc, "Of three");
    let bo = Contributor { name: "Bo Wren".into(), ..Default::default() };
    let about = About { title: vec![text("Three")], contributors: vec![bo], ..Default::default() };
    doc.sections[n].made = Some(Made { of: (n - 1, n + 1), about: Some(about) });
    doc
}

/// What an element has of its own, each with its style, and its name as `name`.
fn own(read: &Read, element: &str) -> Vec<String> {
    let of = |item: &&Item| item.place.element.as_deref() == Some(element);
    let line = |item: &Item| {
        let What::Text(text) = &item.what else { return None };
        let style = if item.place.steps == [Step::Name] { "name" } else { &item.style };
        Some(format!("{style}| {}", text.ready.text))
    };
    read.items.iter().filter(of).filter_map(line).collect()
}

/// The authors of a chapter stand where its level puts them, under its name or over it, in the style said there,
/// as its own Document properties say them; and nowhere where nothing is said, nor where a title block about the
/// chapter stands under it, which prints them alone. The text after them is as after the name.
#[test]
fn the_authors_of_a_chapter_stand_where_its_level_puts_them() {
    let doc = by_hands();
    let design = |at: Value| {
        with(json!({
            "levels": ["chapter"],
            "parts": {"chapter": {"authors": at}},
            "styles": {"text-after-heading-chapter": {"indentFirst": 0}, "chapter-by": {"based": "byline"}}
        }))
    };
    let read = read(&doc, &design("under".into()));
    assert_eq!(own(&read, "One"), ["name| One", "byline| Ann Owl", "text| Text 0."]);
    assert_eq!(own(&read, "Two"), ["name| Two", "text| Text 1."]);
    assert_eq!(own(&read, "Three"), ["name| Three", "text| Text 2."], "its title block prints them");
    assert_eq!(own(&read, "Four"), ["name| Four", "byline| Cy Rook and Di Jay", "text| Text 4."]);
    let first = read.items.iter().find(|i| i.place.element.as_deref() == Some("One") && i.style == "text").unwrap();
    assert_eq!(first.after, "text-after-heading-chapter");
    assert_eq!(made(&read, "One").len(), 1, "the line is the program's, as the lines of a title block are");

    let over = self::read(&doc, &design("over".into()));
    assert_eq!(own(&over, "One"), ["byline| Ann Owl", "name| One", "text| Text 0."]);
    // Where a chapter begins on a new page, the first of it does, and what stands after that on the same: its name,
    // or the authors that stand over it.
    for (at, first) in [("over", 0), ("under", 1)] {
        let mut design = design(at.into());
        design.uses.insert("chapter".into(), serde_json::from_value(json!({"begins": "page"})).unwrap());
        let read = self::read(&doc, &design);
        let begins = |element: &str| {
            let of = read.items.iter().filter(|item| item.place.element.as_deref() == Some(element));
            of.map(|item| ready(item).look.begins).collect::<Vec<_>>()
        };
        assert_eq!(begins("One"), [Begins::Page, Begins::Text, Begins::Text], "{at}");
        assert_eq!(begins("Two"), [Begins::Page, Begins::Text], "{at}");
        // Each stands with the name on its page, and those that have no pages of ours are told where that begins.
        let (_, pages) = made_of(read.clone(), &design);
        for id in ["One", "Four"] {
            let of = |n: &usize| read.items[*n].place.element.as_deref() == Some(id);
            let items: Vec<usize> = (0..read.items.len()).filter(of).collect();
            let on = |item: usize| pages.iter().position(|page| page.has(item, 0)).unwrap();
            assert!(items.iter().all(|&item| on(item) == on(items[first])), "{at}: {id}");
        }
        let (told, _) = crate::tell::in_files::told(&doc, &design, &Default::default());
        let one = told.iter().find(|of| of.element.as_deref() == Some("One")).unwrap();
        assert_eq!(one.begins, Some(Begins::Page), "{at}");
    }
    for nowhere in [design("nowhere".into()), design(Value::Null), Design::plain()] {
        let read = self::read(&doc, &nowhere);
        assert!(read.items.iter().all(|item| item.kind != "authors"));
    }
    // In a style of its own.
    let mut styled = design("under".into());
    styled.parts.get_mut("chapter").unwrap().byline = Some("chapter-by".into());
    assert_eq!(own(&self::read(&doc, &styled), "One")[1], "chapter-by| Ann Owl");

    // The kinds of file that have no pages of ours are told the same.
    let (told, _) = crate::tell::in_files::told(&doc, &design("under".into()), &Default::default());
    let of = |id: &str| told.iter().find(|t| t.element.as_deref() == Some(id)).unwrap().authors.clone();
    let line = Byline { over: false, style: "byline".into(), words: "Ann Owl".into() };
    assert_eq!((of("One"), of("Two"), of("Three")), (Some(line), None, None));
    let (told, _) = crate::tell::in_files::told(&doc, &design("over".into()), &Default::default());
    assert!(told.iter().find(|t| t.element.as_deref() == Some("Four")).unwrap().authors.as_ref().unwrap().over);
}

/// A contents has the authors of the chapters where it is asked to: beside the name with what is said to stand between
/// them, or on a line of their own under the entry, in a style of their own. A chapter that says none is as before.
#[test]
fn a_contents_has_the_authors_of_the_chapters_where_it_is_asked_to() {
    let doc = by_hands();
    let of = |contents: Value| {
        let design = with(json!({
            "levels": ["chapter"],
            "parts": {"chapter": {"numbered": "always"}},
            "styles": {"heading-chapter": {"sign": "1"}},
            "contents": contents
        }));
        read(&doc, &design)
    };
    let listed = |contents: Value| {
        let lines = lines(&of(contents), "Contents").into_iter();
        lines.map(|line| line.trim_start_matches("contents-1| ").to_owned()).collect::<Vec<_>>()
    };
    let plain = ["1 One>00", "2 Two>00", "3 Three>00", "4 Four>00"];
    assert_eq!(listed(json!({})), plain);
    assert_eq!(listed(json!({"authors": "nowhere"})), plain);
    assert_eq!(
        listed(json!({"authors": "after"})),
        ["1 One, Ann Owl>00", "2 Two>00", "3 Three, Bo Wren>00", "4 Four, Cy Rook and Di Jay>00"]
    );
    assert_eq!(
        listed(json!({"authors": "before", "between": ": "})),
        ["1 Ann Owl: One>00", "2 Two>00", "3 Bo Wren: Three>00", "4 Cy Rook and Di Jay: Four>00"]
    );
    let under = json!({"authors": "under"});
    assert_eq!(
        listed(under.clone()),
        ["1 One>00\nAnn Owl", "2 Two>00", "3 Three>00\nBo Wren", "4 Four>00\nCy Rook and Di Jay"]
    );
    // They have a look of their own, and lead where the rest of the entry does.
    let read = of(under);
    let one = ready(made(&read, "Contents")[0]);
    let [sign] = &one.signs[..] else { panic!("{:?}", one.signs) };
    assert_eq!((&one.text[sign.range.clone()], sign.style.as_str()), ("Ann Owl", "entry-authors"));
    assert!(sign.look.italic && !one.look.italic);
    assert_eq!(leads(&read, made(&read, "Contents")[0]), [(one.text.clone(), "One".to_owned())]);
    // The first words of a chapter that are listed give room for them.
    let words =
        |authors: &str| listed(json!({"lists": "words", "authors": authors, "between": " ".repeat(3)}))[0].clone();
    assert_eq!((words("nowhere"), words("after")), ("1 Text 0.>00".into(), "1 Text 0. Ann Owl>00".into()));
}

/// Of an anonymized document no chapter names who wrote it.
#[test]
fn an_anonymized_document_has_no_authors_of_its_chapters() {
    let doc = Document { anonymous: true, ..by_hands() };
    let design = with(json!({"levels": ["chapter"], "parts": {"chapter": {"authors": "under"}}}));
    let read = read(&doc.for_readers(), &design);
    assert!(read.items.iter().all(|item| item.kind != "authors"));
    assert!(doc.for_readers().sections.iter().all(|section| section.authors.is_empty()));
}

/// A note to oneself is in no contents, where an element is listed by its first words.
#[test]
fn a_contents_lists_no_words_of_a_note_to_oneself() {
    let doc = tree("Contents : contents\n-\n-", |n| match n {
        1 => vec![kind("draft", vec![text("Check the date.")]), kind("line", vec![text("The owl flew.")])],
        2 => vec![kind("draft", vec![text("Another?")])],
        _ => vec![],
    });
    let read = read(&doc, &with(json!({"contents": {"lists": "both"}})));
    assert_eq!(lines(&read, "Contents"), ["contents-1| The owl flew.>00"]);
}
