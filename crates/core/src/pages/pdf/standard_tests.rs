//! A PDF for a printing press read in the file for all that PDF/X-4 asks of
//! it as a whole, and one for an archive for what PDF/A-2b does: of every
//! type, of pictures of every kind, with links and bookmarks, and with letters
//! that are drawings. `qpdf --check` is asked of each where it is there.
//!
//! `GLAUKOPIS_PAGES=<folder>` keeps the files, to be looked at.

use std::path::Path;
use std::process::Command;

use lopdf::{Dictionary, Document as File, Object};
use serde_json::json;

use super::super::book::Book;
use super::super::flow_tests::{prose, say, small};
use super::super::reading_tests::{of as of_blocks, pandoc, read_whole, read_with_pictures, section, tree};
use super::super::types_tests::of_type;
use super::inks_tests::colourful;
use super::press::{FOLDER, Pressed, Profile};
use super::standard::{REGISTERED, REGISTRY, says};
use super::{About, ForPrint, Made, Marks, asked};
use crate::document::fixtures::{para, text};
use crate::document::{Contributor, Inline, RefForm};
use crate::pages::fonts::resources;
use crate::templates::Templates;

fn about() -> About {
    About { title: "The Owl in the Dark".into(), authors: vec!["Minerva Strix".into()], ..Default::default() }
}

fn for_print(profile: Profile) -> Made {
    Made::Print(ForPrint { press: Pressed { profile, black_over: true }, marks: Marks::default() })
}

fn coated() -> Made {
    for_print(Profile::Included("FOGRA39L_coated".into()))
}

/// Keeps a file where it is asked to be kept.
fn keep(name: &str, pdf: &[u8]) {
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(Path::new(&to).join(name), pdf).unwrap();
    }
}

/// `qpdf --check` finds nothing wrong in a file, where it is there.
fn checked(pdf: &[u8], name: &str) {
    if Command::new("qpdf").arg("--version").output().is_err() {
        return;
    }
    let folder = tempfile::tempdir().unwrap();
    let file = folder.path().join(name);
    std::fs::write(&file, pdf).unwrap();
    let out = Command::new("qpdf").arg("--check").arg(&file).output().unwrap();
    let said = String::from_utf8_lossy(&out.stdout).into_owned() + &String::from_utf8_lossy(&out.stderr);
    assert!(out.status.success() && said.contains("No syntax or stream encoding errors"), "{name}: {said}");
    assert!(!said.contains("WARNING"), "{name}: {said}");
}

/// What a thing of the file says under a name, followed to where it is said.
fn said<'a>(file: &'a File, of: &'a Dictionary, name: &str) -> Option<&'a Object> {
    file.dereference(of.get(name.as_bytes()).ok()?).ok().map(|(_, said)| said)
}

fn words(of: &Object) -> String {
    lopdf::decode_text_string(of).unwrap()
}

fn name(of: &Object) -> &str {
    std::str::from_utf8(of.as_name().unwrap()).unwrap()
}

/// The info of a file.
fn info(file: &File) -> &Dictionary {
    file.dereference(file.trailer.get(b"Info").unwrap()).unwrap().1.as_dict().unwrap()
}

/// What a file says of itself in XMP.
fn xmp(file: &File) -> String {
    let Object::Stream(stream) = said(file, file.catalog().unwrap(), "Metadata").unwrap() else { panic!() };
    assert!(!stream.dict.has(b"Filter"), "XMP is read by what does not read PDF");
    String::from_utf8(stream.content.clone()).unwrap()
}

/// What is said between `<name>` and `</name>` in XMP.
fn in_xmp<'a>(xmp: &'a str, name: &str) -> Option<&'a str> {
    let from = xmp.find(&format!("<{name}>"))? + name.len() + 2;
    Some(&xmp[from..from + xmp[from..].find(&format!("</{name}>"))?])
}

/// The digits of a date, to the second: as the info says it (`D:20261215…`) and as XMP does (`2026-12-15T…`).
fn digits(date: &str) -> String {
    date.chars().filter(char::is_ascii_digit).take(14).collect()
}

/// The output intents of a file.
fn intents(file: &File) -> Vec<&Dictionary> {
    let Some(all) = said(file, file.catalog().unwrap(), "OutputIntents") else { return Vec::new() };
    all.as_array().unwrap().iter().map(|of| file.dereference(of).unwrap().1.as_dict().unwrap()).collect()
}

/// The profile of an output intent, as it was given.
fn profile_of(file: &File, intent: &Dictionary) -> Vec<u8> {
    let Object::Stream(profile) = said(file, intent, "DestOutputProfile").unwrap() else { panic!() };
    assert_eq!(profile.dict.get(b"N").unwrap().as_i64().unwrap(), 4);
    profile.decompressed_content().unwrap()
}

fn boxed(file: &File, page: &Dictionary, name: &str) -> Option<[f32; 4]> {
    let all = said(file, page, name)?.as_array().unwrap();
    Some(std::array::from_fn(|n| all[n].as_float().unwrap()))
}

fn within(inner: [f32; 4], outer: [f32; 4]) -> bool {
    inner[0] >= outer[0] && inner[1] >= outer[1] && inner[2] <= outer[2] && inner[3] <= outer[3]
}

/// What PDF/X-4 forbids anywhere in a file, read in the file: encryption, actions, JavaScript, forms, annotations
/// in a page, transfer functions, halftones, PostScript, and a font that is not in it. And of every box a page has,
/// that it is within the one it should be.
fn nothing_forbidden_for_a_press(file: &File) {
    assert!(!file.trailer.has(b"Encrypt"));
    let catalog = file.catalog().unwrap();
    for key in ["OpenAction", "AA", "AcroForm"] {
        assert!(!catalog.has(key.as_bytes()), "{key}");
    }
    if let Some(names) = said(file, catalog, "Names") {
        assert!(!names.as_dict().unwrap().has(b"JavaScript"));
    }
    for (number, id) in file.get_pages() {
        let page = file.get_dictionary(id).unwrap();
        assert!(!page.has(b"Annots") && !page.has(b"AA"), "page {number}");
        let media = boxed(file, page, "MediaBox").unwrap();
        let bleed = boxed(file, page, "BleedBox").unwrap_or(media);
        assert!(within(bleed, media), "page {number}");
        if let Some(trim) = boxed(file, page, "TrimBox") {
            assert!(within(trim, bleed), "page {number}");
        }
        assert!(!(page.has(b"TrimBox") && page.has(b"ArtBox")), "page {number}");
    }
    for object in file.objects.values() {
        let of = match object {
            Object::Dictionary(of) => of,
            Object::Stream(of) => &of.dict,
            _ => continue,
        };
        for key in ["TR", "HT", "JS"] {
            assert!(!of.has(key.as_bytes()), "{key} in {of:?}");
        }
        if of.has(b"TR2") {
            assert_eq!(of.get(b"TR2").unwrap().as_name().ok(), Some(&b"Default"[..]));
        }
        let action = of.get(b"S").ok().and_then(|of| of.as_name().ok());
        assert!(!matches!(action, Some(b"JavaScript" | b"Launch" | b"URI" | b"SubmitForm")), "{of:?}");
        assert_ne!(of.get(b"Subtype").ok().and_then(|of| of.as_name().ok()), Some(&b"PS"[..]));
        assert_ne!(of.get(b"FunctionType").ok().and_then(|of| of.as_i64().ok()), Some(4), "PostScript");
        if of.get(b"Type").ok().and_then(|of| of.as_name().ok()) == Some(b"FontDescriptor") {
            assert!(["FontFile", "FontFile2", "FontFile3"].iter().any(|key| of.has(key.as_bytes())), "{of:?}");
        }
    }
}

/// What step 26 is done by, of a file for a press: all that PDF/X-4 asks of a
/// file as a whole, read in it.
#[test]
fn a_file_for_a_press_says_all_that_pdfx_4_asks_of_it_as_a_whole() {
    let (_folder, book) = colourful();
    let pdf = asked(&book, &about(), &coated()).unwrap();
    keep("pdfx.pdf", &pdf);
    checked(&pdf, "pdfx.pdf");
    let file = File::load_mem(&pdf).unwrap();
    assert_eq!(file.version, "1.6");
    let id = file.trailer.get(b"ID").unwrap().as_array().unwrap();
    assert!(id.len() == 2 && id.iter().all(|of| !of.as_str().unwrap().is_empty()));

    let info = info(&file);
    let told = |key: &str| words(said(&file, info, key).unwrap_or_else(|| panic!("{key}")));
    assert_eq!(told("GTS_PDFXVersion"), "PDF/X-4");
    assert_eq!(name(info.get(b"Trapped").unwrap()), "False");
    assert_eq!(told("Title"), "The Owl in the Dark");
    let made = told("CreationDate");
    assert_eq!(told("ModDate"), made);
    assert_eq!(told("Producer"), "Glaukopis");

    let xmp = xmp(&file);
    assert_eq!(in_xmp(&xmp, "pdfxid:GTS_PDFXVersion"), Some("PDF/X-4"), "{xmp}");
    assert_eq!(in_xmp(&xmp, "pdf:Trapped"), Some("False"));
    assert_eq!(in_xmp(&xmp, "pdf:PDFVersion"), Some("1.6"));
    assert_eq!(in_xmp(&xmp, "pdf:Producer"), Some("Glaukopis"));
    assert!(in_xmp(&xmp, "dc:title").is_some_and(|of| of.contains("The Owl in the Dark")), "{xmp}");
    for date in ["xmp:CreateDate", "xmp:ModifyDate", "xmp:MetadataDate"] {
        assert_eq!(digits(in_xmp(&xmp, date).unwrap()), digits(&made), "{date}");
    }
    for key in ["xmpMM:DocumentID", "xmpMM:InstanceID", "xmpMM:VersionID", "xmpMM:RenditionClass"] {
        assert!(in_xmp(&xmp, key).is_some_and(|of| !of.trim().is_empty()), "{key} in {xmp}");
    }
    assert_eq!(in_xmp(&xmp, "xmpMM:RenditionClass"), Some("default"));
    assert!(!xmp.contains("pdfaid:"));

    let intended = intents(&file);
    assert_eq!(intended.len(), 1);
    let intent = intended[0];
    assert_eq!(name(intent.get(b"S").unwrap()), "GTS_PDFX");
    assert_eq!(words(said(&file, intent, "OutputConditionIdentifier").unwrap()), "FOGRA39");
    assert_eq!(words(said(&file, intent, "RegistryName").unwrap()), REGISTRY);
    assert_eq!(words(said(&file, intent, "OutputCondition").unwrap()), "FOGRA39L Coated");
    let given = std::fs::read(resources().join(FOLDER).join("FOGRA39L_coated.icc")).unwrap();
    assert!(profile_of(&file, intent) == given, "the profile is in it as it is");

    nothing_forbidden_for_a_press(&file);

    // A file for a screen is of no standard, and says none.
    let screen = File::load_mem(&asked(&book, &about(), &Made::Screen).unwrap()).unwrap();
    assert_eq!(screen.version, "1.7");
    let xmp = self::xmp(&screen);
    assert!(intents(&screen).is_empty() && !xmp.contains("pdfxid:") && !xmp.contains("pdfaid:"));
}

/// What a press of the writer's own is said to be: as the profile says
/// itself, with no registry; and a profile that is no output profile in inks,
/// or one newer than the standard knows, makes no file.
#[test]
fn a_press_of_ones_own_is_said_in_its_own_words() {
    let given = std::fs::read(resources().join(FOLDER).join("FOGRA39L_coated.icc")).unwrap();
    let mut own = given.clone();
    let at = own.windows(15).position(|of| of == b"FOGRA39L Coated").unwrap();
    own[at..at + 15].copy_from_slice(b"Our Press Paper");
    let folder = tempfile::tempdir().unwrap();
    let path = folder.path().join("ours.icc");
    std::fs::write(&path, &own).unwrap();

    let (_folder, book) = colourful();
    let pdf = asked(&book, &about(), &for_print(Profile::Own(path.clone()))).unwrap();
    let file = File::load_mem(&pdf).unwrap();
    let intended = intents(&file);
    let intent = intended[0];
    assert_eq!(words(said(&file, intent, "OutputConditionIdentifier").unwrap()), "Custom");
    assert_eq!(words(said(&file, intent, "Info").unwrap()), "Our Press Paper");
    assert!(!intent.has(b"RegistryName"));
    assert!(profile_of(&file, intent) == own);

    let refused = |change: &dyn Fn(&mut Vec<u8>)| {
        let mut bytes = given.clone();
        change(&mut bytes);
        std::fs::write(&path, &bytes).unwrap();
        asked(&book, &about(), &for_print(Profile::Own(path.clone()))).unwrap_err().to_string()
    };
    // A profile of a scanner, and one of a newer version than ICC.1:2004-10.
    assert!(refused(&|bytes| bytes[12..16].copy_from_slice(b"scnr")).contains("ours"));
    let newer = refused(&|bytes| bytes[8..10].copy_from_slice(&[4, 0x30]));
    assert!(newer.contains("4.3"), "{newer}");
}

#[test]
fn every_press_that_comes_with_glaukopis_is_printed_by_a_condition_of_the_registry() {
    for name in super::press::Press::included() {
        let bytes = std::fs::read(resources().join(FOLDER).join(&name).with_extension("icc")).unwrap();
        let says = says(&bytes).unwrap();
        assert!(REGISTERED.iter().any(|(of, _)| *of == says), "{name}: {says}");
    }
}

/// Every page of a file for a press says where it is cut, whether it is
/// printed past its edge or not (written by `sheet`).
#[test]
fn every_page_of_a_file_for_a_press_says_where_it_is_cut() {
    for past in [0, 9] {
        let mut design = small(200.0, 300.0, json!({}));
        say(&mut design, json!({"past": past}));
        let book = Book::new(
            read_with_pictures(&of_blocks(vec![prose(300, 1)]), &design, "chicago-author-date", None),
            design,
        );
        let file = File::load_mem(&asked(&book, &about(), &coated()).unwrap()).unwrap();
        for (number, id) in file.get_pages() {
            let page = file.get_dictionary(id).unwrap();
            assert!(page.has(b"TrimBox"), "page {number}, past {past}");
            assert_eq!(page.has(b"BleedBox"), past > 0, "page {number}, past {past}");
        }
        nothing_forbidden_for_a_press(&file);
    }
}

/// Of a file for an archive: it says it is of PDF/A-2b, has an output intent of
/// the colours of a screen, and `qpdf` finds nothing wrong in it.
fn of_pdfa_2b(pdf: &[u8], name: &str) {
    checked(pdf, name);
    let file = File::load_mem(pdf).unwrap();
    let xmp = xmp(&file);
    assert_eq!(in_xmp(&xmp, "pdfaid:part"), Some("2"), "{name}: {xmp}");
    assert_eq!(in_xmp(&xmp, "pdfaid:conformance"), Some("B"), "{name}");
    assert!(!xmp.contains("pdfxid:"), "{name}");
    let intended = intents(&file);
    assert_eq!(intended.len(), 1, "{name}");
    assert_eq!(name_of(intended[0]), "GTS_PDFA1", "{name}");
    assert!(!file.trailer.has(b"Encrypt"));
}

fn name_of(intent: &Dictionary) -> &str {
    name(intent.get(b"S").unwrap())
}

/// What step 26 is done by, of a file for an archive: one of every type is
/// written without krilla refusing it.
#[test]
fn a_file_for_an_archive_of_every_type_is_of_pdfa_2b() {
    if !pandoc() {
        return;
    }
    let resources = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources");
    let mut doc = tree(
        "- : title-page\nAbstract : abstract\n- : contents\nThe night\n  What is known\nThe dark : appendix\nSources : bibliography",
        |n| vec![para(vec![text(&format!("Words of element {n}."))])],
    );
    doc.title = vec![text("The Owl")];
    doc.contributors = vec![Contributor { name: "Minerva Strix".into(), ..Default::default() }];
    doc.sections[0].blocks.push(prose(600, 3));
    let all = Templates::new(&resources).list();
    assert!(all.len() > 50);
    for of in all {
        let design = of_type(&of.id);
        let read = read_whole(&doc, &design, &Default::default(), "chicago-author-date", None);
        let book = Book::new(read, design);
        let pdf = asked(&book, &About::of(&doc), &Made::Archive).unwrap_or_else(|e| panic!("{}: {e}", of.id));
        of_pdfa_2b(&pdf, &format!("archive-{}.pdf", of.id));
        if of.id == "novel" {
            keep("archive-novel.pdf", &pdf);
        }
    }
}

/// Pictures of every kind, shadings, a special ink, colours said in inks,
/// links and bookmarks, in a file for an archive.
#[test]
fn pictures_of_every_kind_links_and_bookmarks_are_in_a_file_for_an_archive() {
    let (_folder, book) = colourful();
    let pdf = asked(&book, &about(), &Made::Archive).unwrap();
    keep("archive.pdf", &pdf);
    keep("archive-for-a-screen.pdf", &asked(&book, &about(), &Made::Screen).unwrap());
    of_pdfa_2b(&pdf, "archive.pdf");

    let marks = [("link".to_owned(), json!({"href": "https://example.org/owl"}))].into();
    let linked = Inline::Text { text: "elsewhere".into(), marks };
    let refers = Inline::CrossRef { target: "far".into(), form: RefForm::Name };
    let mut doc = of_blocks(vec![para(vec![text("See "), linked, text(" or "), refers, text(".")]), prose(300, 1)]);
    doc.sections.push(section("far", 1, "Far away", vec![prose(30, 2)]));
    let design = small(200.0, 300.0, json!({}));
    let book = Book::new(read_with_pictures(&doc, &design, "chicago-author-date", None), design);
    let pdf = asked(&book, &about(), &Made::Archive).unwrap();
    of_pdfa_2b(&pdf, "archive-links.pdf");
    let file = File::load_mem(&pdf).unwrap();
    assert!(said(&file, file.catalog().unwrap(), "Outlines").is_some());
    let first = file.get_dictionary(file.get_pages()[&1]).unwrap();
    let links = said(&file, first, "Annots").unwrap().as_array().unwrap();
    assert_eq!(links.len(), 2);
    for link in links {
        let link = file.dereference(link).unwrap().1.as_dict().unwrap();
        // Printed, as an archive's are.
        assert_eq!(link.get(b"F").unwrap().as_i64().unwrap() & 4, 4);
    }
    // A file for a press has the bookmarks, and no links.
    let file = File::load_mem(&asked(&book, &about(), &coated()).unwrap()).unwrap();
    assert!(said(&file, file.catalog().unwrap(), "Outlines").is_some());
    assert!(!file.get_dictionary(file.get_pages()[&1]).unwrap().has(b"Annots"));
}

/// Letters in no font that is there are drawn as none, which an archive
/// cannot have: it says so, with the letters and their page.
#[test]
fn letters_in_no_font_make_no_file_for_an_archive_and_say_so() {
    let design = small(200.0, 300.0, json!({}));
    let doc = of_blocks(vec![para(vec![text("An owl \u{10FFFD}\u{10FFFC} in the dark.")])]);
    let book = Book::new(read_with_pictures(&doc, &design, "chicago-author-date", None), design);
    // A screen's file has them as they are.
    asked(&book, &about(), &Made::Screen).unwrap();
    let why = asked(&book, &about(), &Made::Archive).unwrap_err().to_string();
    assert!(why.contains("archive") && why.contains("page 1") && why.contains('\u{10FFFD}'), "{why}");
}

/// Letters that are drawings, of the three kinds that fonts have them in (as
/// drawings in SVG, as layers of colour, and as pictures), in a file for an
/// archive: by the fonts of this computer that have them, where it has them,
/// written as the pages write them.
#[test]
fn letters_that_are_drawings_are_in_a_file_for_an_archive() {
    use krilla::geom::Point;
    use krilla::text::{Font, GlyphId, KrillaGlyph};
    use ttf_parser::{Face, GlyphId as Id};

    let fonts = [
        ("/usr/share/texmf-dist/fonts/opentype/public/fonts-churchslavonic/MezenetsUnicode.otf", "svg"),
        ("/usr/share/texmf-dist/fonts/truetype/public/twemoji-colr/TwemojiMozilla.ttf", "layers"),
        ("/usr/share/texmf-dist/fonts/truetype/google/noto-emoji/NotoColorEmoji.ttf", "pictures"),
    ];
    let mut drawn = 0;
    for (path, kind) in fonts {
        let Ok(bytes) = std::fs::read(path) else { continue };
        let face = Face::parse(&bytes, 0).unwrap();
        let is = |id: Id| match kind {
            "svg" => face.glyph_svg_image(id).is_some(),
            "layers" => face.is_color_glyph(id),
            _ => face.glyph_raster_image(id, 64).is_some(),
        };
        let Some(id) = (1..face.number_of_glyphs()).map(Id).find(|id| is(*id)) else { continue };
        let mut settings = krilla::SerializeSettings {
            no_device_cs: true,
            enable_tagging: false,
            render_svg_glyph_fn: krilla_svg::render_svg_glyph,
            ..Default::default()
        };
        super::standard::settle(&mut settings, &super::Kind::Archive);
        let mut file = krilla::Document::new_with(settings);
        let mut page = file.start_page_with(krilla::page::PageSettings::from_wh(200.0, 200.0).unwrap());
        let mut surface = page.surface();
        let font = Font::new(bytes.clone().into(), 0).unwrap();
        let glyph = KrillaGlyph {
            glyph_id: GlyphId::new(u32::from(id.0)),
            text_range: 0..1,
            x_advance: 1.0,
            x_offset: 0.0,
            y_offset: 0.0,
            y_advance: 0.0,
            location: None,
        };
        surface.draw_glyphs(Point::from_xy(20.0, 100.0), &[glyph], font, "x", 60.0, false);
        surface.finish();
        page.finish();
        file.set_metadata(about().told(time::OffsetDateTime::now_utc()));
        let pdf = file.finish().unwrap_or_else(|e| panic!("{kind}: {e:?}"));
        of_pdfa_2b(&pdf, &format!("archive-letters-{kind}.pdf"));
        keep(&format!("archive-letters-{kind}.pdf"), &pdf);
        drawn += 1;
    }
    eprintln!("letters that are drawings, of {drawn} kinds of three, tried in a file for an archive");
}
