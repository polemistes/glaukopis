//! The document types *Poster* and *Leaflet*, laid page by page, each tried on a whole document of its kind in
//! English and in Norwegian, with what every type holds (`types_tests.rs`).
//!
//! `GLAUKOPIS_PAGES=<folder> cargo test -p glaukopis-core --lib pages::types_sheets_tests` writes them as PDFs, to be
//! looked at.

use std::path::Path;

use super::design::Design;
use super::flow::Flow;
use super::page_tests::{figure, gallery};
use super::paging::Page;
use super::reading_tests::pandoc;
use super::types_tests::{filled, of_style, of_type_with, tried};
use crate::document::fixtures::{kind, para, text};
use crate::document::{Block, Contributor, Document, Section};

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
}

/// An element of the document directly under it, with its name, or none.
fn element(id: &str, name: &str, blocks: Vec<Block>) -> Section {
    let mut one = super::reading_tests::section(id, 1, name, blocks);
    one.depth = 1;
    one
}

/// The pages of a document by a design, written to be looked at as `type-<id>-<name>-<language>`.
fn pages_by(doc: &Document, id: &str, design: &Design, name: &str, pictures: &Path) -> (Flow, Vec<Page>) {
    let language = doc.language.as_deref().unwrap_or("en");
    let name = if name.is_empty() { format!("type-{id}-{language}") } else { format!("type-{id}-{name}-{language}") };
    tried(doc, design, &name, &of_style(id), Some(pictures))
}

// ---- a poster

/// A poster of a concert: its title, a few words of what it is, and when and where it is and who it is from, each an
/// element of its own, which the writer drags into the frames of the poster.
pub(super) fn a_poster(t: Tongue) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    doc.title = vec![text(t.says("Songs from the Sea", "Sanger fra havet"))];
    doc.contributors =
        vec![Contributor { name: t.says("The Harbour Choir", "Havnekoret").into(), ..Default::default() }];
    let what = t.says(
        "An evening of shanties and ballads with the Harbour Choir, and a walk with lanterns along the quay after it.",
        "En kveld med skillingsviser og sjømannssanger med Havnekoret, og en tur med lykter langs kaia etterpå.",
    );
    let lines = |all: &[&str]| all.iter().map(|line| para(vec![text(line)])).collect::<Vec<_>>();
    doc.sections = vec![
        Section {
            level: 0,
            blocks: vec![para(vec![text(what)])],
            element: Some("poster".into()),
            ..Default::default()
        },
        element(
            "when",
            "",
            lines(&[t.says("Saturday 20 June", "Lørdag 20. juni"), t.says("at 7 in the evening", "klokken 19")]),
        ),
        element(
            "where",
            "",
            lines(&[t.says("The Old Warehouse", "Det gamle pakkhuset"), t.says("4 Quay Street", "Kaigata 4")]),
        ),
        element(
            "details",
            "",
            lines(&[t.says(
                "Free for all · The Harbour Choir · harbourchoir.example.org",
                "Gratis for alle · Havnekoret · havnekoret.example.no",
            )]),
        ),
    ];
    doc
}

/// The design of a poster with some of its choices taken, its frames given what the writer drags there.
pub(super) fn poster_design(chosen: &[(&str, &str)], pictures: &[(String, &'static str)]) -> Design {
    filled(&of_type_with("poster", chosen), &["when", "where", "details"], pictures)
}

#[test]
fn a_poster_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        let doc = a_poster(t);
        pages_by(&doc, "poster", &poster_design(&[], &all[..1]), "", folder.path());
        pages_by(&doc, "poster", &poster_design(&[("lies", "lying")], &all[..1]), "lying", folder.path());
    }
}

#[test]
fn the_choices_of_a_poster_hold() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    let doc = a_poster(Norwegian);
    let chosen = [("page", "a4"), ("lies", "lying"), ("colours", "red"), ("font", "libertinus")];
    pages_by(&doc, "poster", &poster_design(&chosen, &all[1..2]), "a4-lying", folder.path());
    for page in ["a2", "tabloid", "letter"] {
        pages_by(&doc, "poster", &poster_design(&[("page", page)], &all[1..2]), page, folder.path());
    }
}

/// A poster with no picture, and with more to say than it has room for: what has no room is told, and no page is added.
#[test]
fn a_poster_without_a_picture_and_with_too_much_to_say() {
    if !pandoc() {
        return;
    }
    let (folder, _) = gallery();
    let mut doc = a_poster(English);
    pages_by(&doc, "poster", &poster_design(&[], &[]), "no-picture", folder.path());
    let more = "The choir was founded by the fishermen of the harbour in the winter of the great storm, when the boats lay \
                in for a month and there was nothing to do but sing. ";
    doc.sections[0].blocks.extend((0..2).map(|_| para(vec![text(more)])));
    pages_by(&doc, "poster", &poster_design(&[], &[]), "more", folder.path());
    doc.sections[0].blocks.extend((0..12).map(|_| para(vec![text(more)])));
    pages_by(&doc, "poster", &poster_design(&[], &[]), "too-much", folder.path());
}

// ---- a leaflet

/// A leaflet of a museum: its front, its back and its flap, each an element of its own, which the writer drags into the
/// frames of the leaflet; and its text with names, a picture and a list.
pub(super) fn a_leaflet(t: Tongue, all: &[(String, &'static str); 4]) -> Document {
    let mut doc = Document { language: Some(t.tag().into()), ..Default::default() };
    doc.title = vec![text(t.says("The Museum of the Sea", "Havmuseet"))];
    let lines = |all: &[&str]| all.iter().map(|line| para(vec![text(line)])).collect::<Vec<_>>();
    let words = |english: &str, norwegian: &str| para(vec![text(t.says(english, norwegian))]);
    let own = vec![words(
        "For a hundred years the museum has kept what the sea gave back: boats, nets, charts and the stories of those \
             who sailed them. Its halls stand on the old quay, where the fishing fleet once landed its catch, and from its \
             windows the harbour is seen as the first keepers of the museum saw it.",
        "I hundre år har museet tatt vare på det havet ga tilbake: båter, garn, sjøkart og fortellingene til dem som \
             seilte. Salene står på den gamle kaia, der fiskeflåten en gang landet fangsten, og fra vinduene ser man havna \
             slik museets første voktere så den.",
    )];
    let section = |id: &str, english: &str, norwegian: &str, blocks: Vec<Block>| {
        super::reading_tests::section(id, 1, t.says(english, norwegian), blocks)
    };
    doc.sections = vec![
        Section { level: 0, blocks: own, element: Some("leaflet".into()), ..Default::default() },
        element("front", "", lines(&[t.says("Boats, nets and stories", "Båter, garn og fortellinger")])),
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
        element(
            "flap",
            t.says("Open every day", "Åpent hver dag"),
            lines(&[
                t.says("June to August: 10–18", "Juni til august: 10–18"),
                t.says("September to May: 11–16", "September til mai: 11–16"),
                t.says("Adults 120 kr, children free", "Voksne 120 kr, barn gratis"),
            ]),
        ),
        element(
            "back",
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

/// The design of a leaflet with some of its choices taken, its frames given what the writer drags there.
pub(super) fn leaflet_design(chosen: &[(&str, &str)], all: &[(String, &'static str); 4]) -> Design {
    filled(&of_type_with("leaflet", chosen), &["front", "flap", "back"], &all[..2])
}

#[test]
fn a_leaflet_by_its_type() {
    if !pandoc() {
        return;
    }
    let (folder, all) = gallery();
    for t in [English, Norwegian] {
        pages_by(&a_leaflet(t, &all), "leaflet", &leaflet_design(&[], &all), "", folder.path());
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
        let zigzag = leaflet_design(&[("folds", "zigzag"), ("colours", "green")], &all);
        pages_by(&doc, "leaflet", &zigzag, "zigzag", folder.path());
        // In two, on US Letter, with less to say.
        let mut doc = doc;
        doc.sections.retain(|s| !matches!(s.element.as_deref(), Some("collections" | "friends")));
        let two = leaflet_design(&[("folds", "two"), ("page", "letter")], &all);
        pages_by(&doc, "leaflet", &two, "two-letter", folder.path());
    }
}
