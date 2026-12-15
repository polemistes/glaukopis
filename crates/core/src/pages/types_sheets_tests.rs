//! The document types *Poster* and *Leaflet*, laid page by page, each tried on a whole document of its kind in English and in
//! Norwegian (typesetting anew, step 24).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib pages::types_sheets_tests` writes them as PDFs, to be
//! looked at.

use std::collections::BTreeMap;
use std::path::Path;

use serde::Deserialize;

use super::adjusting::Nearer;
use super::design::Design;
use super::flow::Flow;
use super::page_tests::tried::show_read;
use super::page_tests::{figure, gallery, in_box, part};
use super::paging::{Holds, Page};
use super::reading_tests::{pandoc, read_whole};
use crate::document::fixtures::{kind, para, text};
use crate::document::{Block, Contributor, Document, Section};
use crate::templates::Templates;

/// The language a document is written in.
#[derive(Clone, Copy, PartialEq, Debug)]
pub(super) enum Tongue {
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

    /// The word of the document's language for a part that the type names, as the menu *Part* gives an element.
    fn part(self, name: &str) -> &'static str {
        let words: &[(&str, &str, &str)] = &[
            ("when", "When", "Når"),
            ("where", "Where", "Hvor"),
            ("details", "Details", "Detaljer"),
            ("front", "Front", "Forside"),
            ("back", "Back", "Bakside"),
            ("flap", "Flap", "Klaff"),
        ];
        let (_, english, norwegian) = words.iter().find(|(of, _, _)| *of == name).expect("a part of the type");
        self.says(english, norwegian)
    }
}

/// The design of a type with some of its choices taken.
fn of_type_with(id: &str, chosen: &[(&str, &str)]) -> Design {
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let chosen: BTreeMap<String, String> = chosen.iter().map(|(a, b)| ((*a).to_owned(), (*b).to_owned())).collect();
    Design::deserialize(&Templates::new(&resources).design_with(id, &chosen)).unwrap()
}

/// The pages of a document by a type with the choices taken, written to be looked at as `type-<id>-<name>-<language>`.
fn pages_by(doc: &Document, id: &str, chosen: &[(&str, &str)], name: &str, pictures: &Path) -> (Flow, Vec<Page>) {
    let design = of_type_with(id, chosen);
    let read = read_whole(doc, &design, &Nearer::default(), "chicago-notes-bibliography", Some(pictures.into()));
    let language = doc.language.as_deref().unwrap_or("en");
    let name = if name.is_empty() { format!("type-{id}-{language}") } else { format!("type-{id}-{name}-{language}") };
    show_read(doc, &design, &name, read)
}

/// The box of this name on a page.
fn the<'a>(page: &'a Page, name: &str) -> &'a super::paging::PageBox {
    page.boxes.iter().find(|b| &*b.name == name).unwrap_or_else(|| panic!("no box {name}"))
}

/// The box shows a picture.
fn shows_a_picture(page: &Page, name: &str) -> bool {
    let things = the(page, name).holds.pieces().iter().flat_map(|piece| &piece.filled.things).collect::<Vec<_>>();
    things.iter().any(|put| matches!(put.what, super::flow::Stands::Picture { .. }))
}

/// All that stands on a page, box by box.
fn on(flow: &Flow, page: &Page) -> String {
    page.boxes.iter().map(|of| in_box(flow, page, &of.name)).collect::<Vec<_>>().join(" ")
}

/// Nothing on the page has more than its box has room for.
fn nothing_over(page: &Page) {
    for of in &page.boxes {
        assert!(!of.over, "{} has more than it has room for on {}", of.name, page.number);
    }
}

// ---- a poster

/// A poster of a concert: its title, a picture and a few words of what it is, when and where it is, and who it is from.
pub(super) fn a_poster(t: Tongue, picture: &(String, &'static str)) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    doc.title = vec![text(t.says("Songs from the Sea", "Sanger fra havet"))];
    doc.contributors =
        vec![Contributor { name: t.says("The Harbour Choir", "Havnekoret").into(), ..Default::default() }];
    let what = t.says(
        "An evening of shanties and ballads with the Harbour Choir, and a walk with lanterns along the quay after it.",
        "En kveld med skillingsviser og sjømannssanger med Havnekoret, og en tur med lykter langs kaia etterpå.",
    );
    let own = vec![figure(picture, ""), para(vec![text(what)])];
    let lines = |all: &[&str]| all.iter().map(|line| para(vec![text(line)])).collect::<Vec<_>>();
    doc.sections = vec![
        Section { level: 0, blocks: own, element: Some("poster".into()), ..Default::default() },
        part(
            "when",
            1,
            t.part("when"),
            "",
            lines(&[t.says("Saturday 20 June", "Lørdag 20. juni"), t.says("at 7 in the evening", "klokken 19")]),
        ),
        part(
            "where",
            1,
            t.part("where"),
            "",
            lines(&[t.says("The Old Warehouse", "Det gamle pakkhuset"), t.says("4 Quay Street", "Kaigata 4")]),
        ),
        part(
            "details",
            1,
            t.part("details"),
            "",
            lines(&[t.says(
                "Free for all · The Harbour Choir · harbourchoir.example.org",
                "Gratis for alle · Havnekoret · havnekoret.example.no",
            )]),
        ),
    ];
    doc
}

#[test]
fn a_poster_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        let doc = a_poster(t, &all[0]);
        for (chosen, name) in [(vec![], ""), (vec![("lies", "lying")], "lying")] {
            let (flow, pages) = pages_by(&doc, "poster", &chosen, name, folder.path());
            // One sheet, A3, with every part in its box and nothing left over.
            assert_eq!(pages.len(), 1, "{t:?} {name}");
            let page = &pages[0];
            let a3 = if name.is_empty() { (841.89, 1190.55) } else { (1190.55, 841.89) };
            assert_eq!((page.width, page.height), a3);
            nothing_over(page);
            assert!(shows_a_picture(page, "picture"));
            assert!(in_box(&flow, page, "text").starts_with(t.says("An evening", "En kveld")));
            assert!(in_box(&flow, page, "when").starts_with(t.says("Saturday", "Lørdag")));
            assert!(in_box(&flow, page, "where").contains(t.says("Quay Street", "Kaigata")));
            assert!(in_box(&flow, page, "details").contains(t.says("Free for all", "Gratis for alle")));
            let Holds::Words(_) = &the(page, "title").holds else { panic!("the title is the words of its box") };
        }
    }
}

#[test]
fn the_choices_of_a_poster_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let doc = a_poster(Norwegian, &all[1]);
    // A4 lying, in Libertinus and red.
    let chosen = [("page", "a4"), ("lies", "lying"), ("colours", "red"), ("font", "libertinus")];
    let (flow, pages) = pages_by(&doc, "poster", &chosen, "a4-lying", folder.path());
    assert_eq!(pages.len(), 1);
    assert!((pages[0].width - 841.89).abs() < 0.01 && (pages[0].height - 595.28).abs() < 0.01);
    nothing_over(&pages[0]);
    assert!(in_box(&flow, &pages[0], "where").contains("Kaigata"));
    // A2 and Tabloid upright, with everything in its box.
    for (page, name) in [("a2", "a2"), ("tabloid", "tabloid"), ("letter", "letter")] {
        let (_, pages) = pages_by(&doc, "poster", &[("page", page)], name, folder.path());
        assert_eq!(pages.len(), 1, "{name}");
        nothing_over(&pages[0]);
    }
    let (_, pages) = pages_by(&doc, "poster", &[("page", "a2")], "a2", folder.path());
    assert!((pages[0].width - 1190.55).abs() < 0.01);
}

#[test]
fn a_poster_without_a_picture_and_with_too_much_to_say() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let mut doc = a_poster(English, &all[0]);
    // No picture: the ground stands where it would be.
    doc.sections[0].blocks.remove(0);
    let (_, pages) = pages_by(&doc, "poster", &[], "no-picture", folder.path());
    assert_eq!(pages.len(), 1);
    assert!(!shows_a_picture(&pages[0], "picture") && the(&pages[0], "picture").room.height > 500.0);
    nothing_over(&pages[0]);
    // More than it has room for: the text is made smaller, and it is still one sheet.
    let more = "The choir was founded by the fishermen of the harbour in the winter of the great storm, when the boats lay \
                in for a month and there was nothing to do but sing. ";
    doc.sections[0].blocks.extend((0..2).map(|_| para(vec![text(more)])));
    let (flow, pages) = pages_by(&doc, "poster", &[], "more", folder.path());
    assert_eq!(pages.len(), 1);
    nothing_over(&pages[0]);
    let scale = the(&pages[0], "text").holds.pieces()[0].scale();
    assert!((0.5..1.0).contains(&scale), "{scale}");
    assert!(in_box(&flow, &pages[0], "text").contains("fishermen"));
    // Far more: what has no room even so stands past the foot of its box, which says so, and no page is added.
    doc.sections[0].blocks.extend((0..12).map(|_| para(vec![text(more)])));
    let (_, pages) = pages_by(&doc, "poster", &[], "too-much", folder.path());
    assert_eq!(pages.len(), 1);
    assert!(the(&pages[0], "text").over);
}

// ---- a leaflet

/// A leaflet of a museum: its front, its back and its flap, and its text with names, a picture and a list.
pub(super) fn a_leaflet(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    doc.title = vec![text(t.says("The Museum of the Sea", "Havmuseet"))];
    let lines = |all: &[&str]| all.iter().map(|line| para(vec![text(line)])).collect::<Vec<_>>();
    let words = |english: &str, norwegian: &str| para(vec![text(t.says(english, norwegian))]);
    let own = vec![
        figure(&all[0], ""),
        words(
            "For a hundred years the museum has kept what the sea gave back: boats, nets, charts and the stories of those \
             who sailed them. Its halls stand on the old quay, where the fishing fleet once landed its catch, and from its \
             windows the harbour is seen as the first keepers of the museum saw it.",
            "I hundre år har museet tatt vare på det havet ga tilbake: båter, garn, sjøkart og fortellingene til dem som \
             seilte. Salene står på den gamle kaia, der fiskeflåten en gang landet fangsten, og fra vinduene ser man havna \
             slik museets første voktere så den.",
        ),
    ];
    let section = |id: &str, english: &str, norwegian: &str, blocks: Vec<Block>| {
        super::reading_tests::section(id, 1, t.says(english, norwegian), blocks)
    };
    doc.sections = vec![
        Section { level: 0, blocks: own, element: Some("leaflet".into()), ..Default::default() },
        part(
            "front",
            1,
            t.part("front"),
            "",
            lines(&[t.says("Boats, nets and stories", "Båter, garn og fortellinger")]),
        ),
        section(
            "halls",
            "The halls",
            "Salene",
            vec![
                words(
                    "The first hall has the boats: a rowing boat of the kind that every farm by the fjord once had, a \
                     sailing smack, and the engine of the first motor boat in the harbour, which still turns over on \
                     Sundays. Beside them hang the nets and the floats, and the tools that mended them.",
                    "Den første salen har båtene: en robåt av det slaget hver gård ved fjorden en gang hadde, en \
                     seilskøyte, og motoren fra den første motorbåten i havna, som fremdeles går på søndager. Ved siden \
                     av henger garn og dupper, og redskapene de ble bøtt med.",
                ),
                {
                    let mut sun =
                        figure(&all[2], t.says("The lamp of the old lighthouse.", "Lykta fra det gamle fyret."));
                    if let Block::Figure { width, .. } = &mut sun {
                        *width = 60;
                    }
                    sun
                },
                words(
                    "The second hall has the charts and the instruments by which the sea was found and kept: compasses, \
                     sextants, a lead and line, and the log books of three ships, open at the pages where they met a \
                     storm.",
                    "Den andre salen har sjøkartene og instrumentene som havet ble funnet og holdt med: kompass, sekstanter, \
                     lodd og line, og loggbøkene fra tre skip, åpne der de møtte en storm.",
                ),
            ],
        ),
        section(
            "stories",
            "The stories",
            "Fortellingene",
            vec![
                words(
                    "In the third hall those who sailed tell of it themselves: letters home, songs, and the voices of \
                     the old fishermen, recorded on the quay in the years after the war. Children may sit in the \
                     wheelhouse and steer through a storm.",
                    "I den tredje salen forteller de som seilte selv: brev hjem, sanger, og stemmene til de gamle \
                     fiskerne, tatt opp på kaia i årene etter krigen. Barn kan sitte i styrhuset og styre gjennom en \
                     storm.",
                ),
                kind("item", vec![text(t.says("Guided tours at noon every day", "Omvisning klokken tolv hver dag"))]),
                kind("item", vec![text(t.says("The café on the quay", "Kafeen på kaia"))]),
                kind("item", vec![text(t.says("A shop of charts and books", "En butikk med kart og bøker"))]),
            ],
        ),
        section(
            "harbour",
            "Around the harbour",
            "Rundt havna",
            vec![
                words(
                    "Outside the museum the harbour is part of it. The old boathouses along the quay are open in the \
                     summer, and in one of them boats are still built as they were a hundred years ago, plank by plank, \
                     by hands that learned it from those who built the boats in the first hall.",
                    "Utenfor museet er havna en del av det. De gamle naustene langs kaia er åpne om sommeren, og i ett \
                     av dem bygges det fremdeles båter slik det ble gjort for hundre år siden, bord for bord, av hender \
                     som lærte det av dem som bygde båtene i den første salen.",
                ),
                words(
                    "From the end of the quay a path goes out to the lighthouse on the point. It takes half an hour to \
                     walk there, and from the gallery at its top the whole of the fjord is seen, with the islands and \
                     the open sea beyond them. On clear evenings in August the lamp is lit for those who have come.",
                    "Fra enden av kaia går en sti ut til fyret på odden. Det tar en halvtime å gå dit, og fra galleriet \
                     øverst ser man hele fjorden, med øyene og det åpne havet bortenfor. Klare kvelder i august blir \
                     lykta tent for dem som har kommet.",
                ),
                words(
                    "Schools and groups are welcome all the year. Write to us a week before, and a guide will meet you \
                     at the door and go with you through the halls, the boathouses and out to the point, as far as the \
                     weather and the children allow.",
                    "Skoler og grupper er velkomne hele året. Skriv til oss en uke før, så møter en guide dere i døra og \
                     går med dere gjennom salene, naustene og ut til odden, så langt været og barna tillater.",
                ),
            ],
        ),
        section(
            "collections",
            "The collections",
            "Samlingene",
            vec![
                words(
                    "Behind the halls are the stores, where more is kept than the halls could ever show: some two \
                     thousand tools, eleven boats too frail to be moved, and the letters, photographs and drawings \
                     that families of the coast have given the museum through the years. Once a month the stores are \
                     opened, and what is in them may be seen and asked about.",
                    "Bak salene ligger magasinene, der det oppbevares mer enn salene noen gang kunne vise: rundt to \
                     tusen redskaper, elleve båter som er for skrøpelige til å flyttes, og brevene, fotografiene og \
                     tegningene som familier langs kysten har gitt museet gjennom årene. En gang i måneden åpnes \
                     magasinene, og det som er der kan ses og spørres om.",
                ),
                words(
                    "Those who look for someone who went to sea may search the lists of crews in the reading room, \
                     where the log books and the harbour master's records have been copied and put in order by name, \
                     by ship and by year. The librarian helps those who have not done it before.",
                    "Den som leter etter noen som dro til sjøs, kan søke i mannskapslistene i lesesalen, der \
                     loggbøkene og havnefogdens protokoller er skrevet av og ordnet etter navn, skip og år. \
                     Bibliotekaren hjelper dem som ikke har gjort det før.",
                ),
                words(
                    "What the museum is given is kept as it came, with what the giver could tell of it. A net that was \
                     mended by three generations is kept with every one of its mendings, and the names of those who \
                     made them where they are known.",
                    "Det museet får, tas vare på slik det kom, med det giveren kunne fortelle om det. Et garn som ble \
                     bøtt av tre generasjoner, oppbevares med hver eneste bøting, og med navnene på dem som gjorde \
                     dem der de er kjent.",
                ),
            ],
        ),
        section(
            "friends",
            "Friends of the museum",
            "Museets venner",
            vec![words(
                "The friends of the museum meet on the first Thursday of every month in the café on the quay. They \
                 mend nets, row the old boats in the summer, and tell the stories of the harbour to those who come. \
                 Anyone may join them, and no one needs to know anything about the sea before they do.",
                "Museets venner møtes den første torsdagen i hver måned i kafeen på kaia. De bøter garn, ror de \
                 gamle båtene om sommeren og forteller historiene fra havna til dem som kommer. Alle kan bli med, \
                 og ingen trenger å kunne noe om havet før de gjør det.",
            )],
        ),
        part(
            "flap",
            1,
            t.part("flap"),
            t.says("Open every day", "Åpent hver dag"),
            lines(&[
                t.says("June to August: 10–18", "Juni til august: 10–18"),
                t.says("September to May: 11–16", "September til mai: 11–16"),
                t.says("Adults 120 kr, children free", "Voksne 120 kr, barn gratis"),
            ]),
        ),
        part(
            "back",
            1,
            t.part("back"),
            "",
            lines(&[
                t.says("The Museum of the Sea", "Havmuseet"),
                t.says("The Old Quay 1, 8006 Bodø", "Gamle kai 1, 8006 Bodø"),
                "+47 75 00 00 00",
                t.says("museum.example.org", "havmuseet.example.no"),
            ]),
        ),
    ];
    doc
}

#[test]
fn a_leaflet_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        let doc = a_leaflet(t, &all);
        // Folded in three: the outside and the inside of one sheet of A4 lying, each folded twice.
        let (flow, pages) = pages_by(&doc, "leaflet", &[], "", folder.path());
        assert_eq!(pages.len(), 2, "{t:?}");
        for page in &pages {
            assert!((page.width - 841.89).abs() < 0.1 && (page.height - 595.28).abs() < 0.1);
            assert_eq!(page.folds.len(), 2, "{:?}", page.folds);
            nothing_over(page);
        }
        // The panel that folds in is the narrower, at the left of the outside and the right of the inside.
        let [a, b] = [pages[0].folds[0], pages[0].folds[1]];
        assert!(a < b - a && (b - a - (841.89 - b)).abs() < 0.1, "{:?}", pages[0].folds);
        assert!((pages[1].folds[0] - (841.89 - b)).abs() < 0.1, "{:?}", pages[1].folds);
        let outside = &pages[0];
        assert!(shows_a_picture(outside, "picture"));
        assert!(in_box(&flow, outside, "front").contains(t.says("Boats", "Båter")));
        assert!(in_box(&flow, outside, "back").contains("+47"));
        assert!(in_box(&flow, outside, "flap").contains(t.says("Open every day", "Åpent hver dag")));
        // Each thing stands in its panel: the flap, the back, the front.
        let x = |name: &str| the(outside, name).room.x;
        assert!(x("flap") < a && x("back") > a && x("back") < b && x("front") > b);
        // The text inside, through the three panels, and nothing of it outside.
        let inside = &pages[1];
        assert!(in_box(&flow, outside, "text").is_empty());
        let text = [in_box(&flow, inside, "text"), in_box(&flow, inside, "text-2"), in_box(&flow, inside, "text-3")];
        assert!(text[0].starts_with(t.says("For a hundred years", "I hundre år")), "{text:?}");
        assert!(text.iter().all(|said| !said.is_empty()), "{text:?}");
    }
}

#[test]
fn a_leaflet_folds_as_is_chosen() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        let doc = a_leaflet(t, &all);
        // As a zigzag: three panels alike on each side, the front at the left of the outside and the back at the left
        // of the inside, the flap in the text.
        let (flow, pages) =
            pages_by(&doc, "leaflet", &[("folds", "zigzag"), ("colours", "green")], "zigzag", folder.path());
        assert_eq!(pages.len(), 2, "{t:?}");
        let third = 841.89 / 3.0;
        assert!(pages[0].folds.iter().zip([third, 2.0 * third]).all(|(a, b)| (a - b).abs() < 0.1));
        assert!(the(&pages[0], "front").room.x < third && the(&pages[1], "back").room.x < third);
        let all_text: String = pages.iter().map(|page| on(&flow, page)).collect();
        assert!(all_text.contains(t.says("Open every day", "Åpent hver dag")));
        pages.iter().for_each(nothing_over);
        // In two, on US Letter: the back and the front outside, the text inside, which has room for less.
        let mut doc = doc;
        doc.sections.retain(|s| !matches!(s.element.as_deref(), Some("collections" | "friends")));
        let (flow, pages) =
            pages_by(&doc, "leaflet", &[("folds", "two"), ("page", "letter")], "two-letter", folder.path());
        assert_eq!(pages.len(), 2, "{t:?}");
        assert_eq!((pages[0].width, pages[0].height), (792.0, 612.0));
        assert_eq!(pages[0].folds, [396.0]);
        assert!(the(&pages[0], "front").room.x > 396.0 && the(&pages[0], "back").room.x < 396.0);
        assert!(!in_box(&flow, &pages[1], "text-2").is_empty());
        pages.iter().for_each(nothing_over);
    }
}
