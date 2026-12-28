//! Reading PDFs and pictures with Tesseract, with files made here: a page of
//! text set by Typst, a picture of it, and a scan, which is a PDF whose only
//! content is the picture. The tests that need Typst or Tesseract are passed
//! over where they are not installed.

use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;

use lopdf::{Document, Object, dictionary};

use super::*;
use crate::tools::{Configured, discover};

/// A page of text, with a word broken at the end of a line.
const PAGE: &str = r#"#set page(width: 150mm, height: 100mm, margin: 14mm)
#set text(size: 12pt)
The wrath of Achilles is the subject of the Iliad. Homer sings of the quar-\
rel between the king and the hero, and of all that came of it.

Many scholars have written of the poem since then; the oral theory of Milman Parry changed the field.
"#;

struct Kit {
    tmp: tempfile::TempDir,
    tools: Tools,
    /// The program Typst, which the tests make their scans and pictures with:
    /// the application sets its documents with Typst of its own, which does
    /// not draw pictures.
    typst: PathBuf,
}

/// Typst, and Tesseract with English where `reading`. Nothing where they are
/// not installed: the test is then passed over.
fn kit(reading: bool) -> Option<Kit> {
    let tools = discover(&Configured::default());
    let Some(typst) = crate::tools::find("typst", None, &[]) else {
        crate::testing::passed_over("The program Typst is not installed");
        return None;
    };
    if reading && (tools.tesseract.is_none() || !tools.ocr_languages.iter().any(|l| l == "eng")) {
        crate::testing::passed_over("Tesseract with English is not installed");
        return None;
    }
    Some(Kit { tmp: tempfile::tempdir().unwrap(), tools, typst })
}

impl Kit {
    fn path(&self, name: &str) -> PathBuf {
        self.tmp.path().join(name)
    }

    fn work(&self) -> PathBuf {
        self.path("work")
    }

    /// Sets Typst source as a PDF, or as a picture where the name ends so.
    fn typeset(&self, name: &str, source: &str) -> PathBuf {
        let input = self.path(&format!("{name}.typ"));
        std::fs::write(&input, source).unwrap();
        let output = self.path(name);
        let typst = &self.typst;
        let mut args = vec!["compile".to_owned(), input.display().to_string(), output.display().to_string()];
        if name.ends_with(".png") {
            args.extend(["--ppi".to_owned(), "300".to_owned()]);
        }
        tools::run(typst, "Typst", &args, None, None).unwrap();
        output
    }

    /// A PDF whose only content is a picture of the page: a scan.
    fn scan(&self, name: &str) -> PathBuf {
        self.typeset("page.png", PAGE);
        self.typeset(
            name,
            "#set page(width: 150mm, height: 100mm, margin: 0pt)\n#image(\"page.png\", width: 100%, height: 100%)\n",
        )
    }

    fn asked(&self) -> Asked {
        Asked { languages: vec!["eng".into()], ..Asked::default() }
    }
}

fn nothing(_: Progress) {}

fn never() -> AtomicBool {
    AtomicBool::new(false)
}

/// Whether a text has the words, whatever the lines and spaces between them.
fn has(text: &str, words: &str) -> bool {
    let plain = |t: &str| t.split_whitespace().collect::<Vec<_>>().join(" ");
    plain(text).contains(&plain(words))
}

#[test]
fn a_scan_is_read_into_paragraphs() {
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let looked = look(&scan, &kit.tools).unwrap();
    assert_eq!((looked.pages, looked.with_text, looked.picture, looked.searchable), (1, 0, false, true));

    let mut told = Vec::new();
    let read = read_pdf(&scan, &kit.tools, &kit.work(), &kit.asked(), None, &mut |p| told.push(p), &never()).unwrap();
    assert_eq!(told, vec![Progress { done: 1, total: 1, page: 1 }]);
    assert_eq!(read.pages.len(), 1);
    let page = &read.pages[0];
    assert!(page.read);
    assert_eq!(page.label, "1");
    assert_eq!(page.paragraphs.len(), 2, "{:?}", page.paragraphs);
    // The word broken at the end of the line is whole again.
    assert!(has(&page.paragraphs[0], "The wrath of Achilles is the subject of the Iliad"), "{:?}", page.paragraphs);
    assert!(has(&page.paragraphs[0], "the quarrel between the king"), "{:?}", page.paragraphs);
    assert!(has(&page.paragraphs[1], "the oral theory of Milman Parry"), "{:?}", page.paragraphs);
    assert_eq!(read.remarks, vec![tr!("ocr-remark-counts", read = 1, taken = 0, failed = 0)]);

    let imported = imported_pdf("scan.pdf", "A scan", &read, Making::default());
    assert_eq!(imported.sections.len(), 1);
    assert_eq!(imported.sections[0].level, 1);
    assert_eq!(imported.sections[0].heading, vec![Inline::Text { text: "1".into(), marks: BTreeMap::new() }]);
    assert_eq!(imported.sections[0].blocks.len(), 2);
    assert_eq!(imported.counts.parts, 1);
    assert!(imported.counts.words > 30, "{}", imported.counts.words);
    assert_eq!(imported.kind, tr!("ocr-kind-pdf"));
}

/// The settings for quality: a scan read in black and white, as one block,
/// at fewer dots to the inch, is read all the same; and what is asked for
/// is what Tesseract is given.
#[test]
fn a_scan_is_read_as_the_quality_asks() {
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let asked = Asked { dpi: 200, layout: "block".into(), contrast: true, ..kit.asked() };
    assert_eq!(asked.quality(), drawing::Quality { dpi: 200, contrast: true });
    let read = read_pdf(&scan, &kit.tools, &kit.work(), &asked, None, &mut nothing, &never()).unwrap();
    let text = read.pages[0].paragraphs.join(" ");
    assert!(has(&text, "the quarrel between the king") && has(&text, "Milman Parry"), "{text}");

    // The picture is drawn at 200 dots, and of two shades only.
    let pdf = hayro::hayro_syntax::Pdf::new(std::fs::read(&scan).unwrap()).unwrap();
    let drawn = drawing::draw_with_hayro(&pdf, 0, asked.quality()).unwrap();
    assert_eq!(drawn.dpi, 200);
    assert!((drawn.width as f32 - 150.0 / 25.4 * 200.0).abs() < 3.0, "{}", drawn.width);
    assert!(drawn.grey.iter().all(|s| *s == 0 || *s == 255));
    assert!(drawn.grey.contains(&0) && drawn.grey.contains(&255));

    // A picture is read in black and white as well.
    let page = kit.typeset("page.png", PAGE);
    let bytes = std::fs::read(&page).unwrap();
    let read = read_picture(&bytes, &kit.tools, &kit.work(), &asked, None, &never()).unwrap();
    assert!(has(&read.join(" "), "Milman Parry"), "{read:?}");
}

/// A PDF whose text is poor has it taken away as it is made searchable, so
/// that only what Tesseract reads stays; what is drawn stays with it.
#[test]
fn the_text_a_pdf_has_can_be_taken_away_as_it_is_made_searchable() {
    let Some(kit) = kit(true) else { return };
    // A scan with a text layer that says the wrong thing, unseen.
    let scan = kit.scan("scan.pdf");
    let wrong = b"BT 3 Tr /F1 12 Tf 72 70 Td (Wrong words altogether, laid by another program over the page) Tj ET\n";
    let before = {
        let mut doc = Document::load(&scan).unwrap();
        let page = doc.get_pages()[&1];
        let font = doc.add_object(dictionary! { "Type" => "Font", "Subtype" => "Type1", "BaseFont" => "Helvetica" });
        let resources = doc.get_dictionary(page).unwrap().get(b"Resources").unwrap().as_reference().unwrap();
        doc.get_dictionary_mut(resources).unwrap().set("Font", dictionary! { "F1" => font });
        doc.add_page_contents(page, wrong.to_vec()).unwrap();
        doc.save(&scan).unwrap();
        std::fs::read(&scan).unwrap()
    };
    let text = pdf_text::extract_text_from_mem(&before).unwrap();
    assert!(has(&text, "Wrong words altogether"), "{text}");

    // Read anew, only the right text is there, and the page looks as it did.
    let all = Asked { text: TextChoice::Anew, ..kit.asked() };
    let made = make_searchable(&scan, &kit.tools, &kit.work(), &all, &mut nothing, &never()).unwrap();
    assert_eq!((made.read, made.failed.len()), (1, 0));
    let after = made.pdf.unwrap();
    assert_eq!(drawn(&after), drawn(&before));
    let text = pdf_text::extract_text_from_mem(&after).unwrap();
    assert!(!has(&text, "Wrong words") && has(&text, "Milman Parry"), "{text}");
    let (on, of) = on_the_ink(&before, &after, 0);
    assert!(of > 100 && on * 100 >= of * 95, "{on} of {of} letters are on the ink");
    // The pages that are to be read are those that have text already, where all are not asked for.
    let looked = look(&scan, &kit.tools).unwrap();
    assert_eq!(looked.with_text, 0, "the wrong text is too short to count as text");
}

#[test]
fn a_pdf_that_has_text_is_taken_as_it_is() {
    let Some(kit) = kit(false) else { return };
    let pdf = kit.typeset("text.pdf", PAGE);
    let looked = look(&pdf, &kit.tools).unwrap();
    assert_eq!((looked.pages, looked.with_text, looked.poor), (1, 1, 0));
    let sample = looked.sample.clone().unwrap();
    assert_eq!(sample.page, "1");
    assert!(sample.lines[0].starts_with("The wrath of Achilles"), "{sample:?}");

    // Beta Code, as an old font of Greek keeps it: poor as it is, and translated into Greek.
    let greek = kit.typeset(
        "greek.pdf",
        r#"#set page(width: 150mm, height: 100mm, margin: 14mm)
#"Mh=nin a)/eide qea\\ Phlhi+a/dew *)Axilh=os ou)lome/nhn, h(\\ muri/' *)Axaioi=s a)/lge' e)/qhke, polla\\s d' i)fqi/mous yuxa\\s *)/Ai+di proi/+ayen h(rw/wn, au)tou\\s de\\ e(lw/ria teu=xe ku/nessin"
"#,
    );
    let looked = look(&greek, &kit.tools).unwrap();
    assert_eq!((looked.with_text, looked.poor), (1, 0), "judged as translated");
    assert_eq!(looked.schemes.iter().map(|s| s.scheme).collect::<Vec<_>>(), vec![schemes::Scheme::BetaCode]);
    let sample = looked.sample.unwrap();
    assert!(sample.lines[0].starts_with("Mh=nin"));
    let first = sample.translated.unwrap()[0].clone();
    assert!(first.starts_with("μῆνιν ἄειδε θεὰ"), "{first}");

    // No Tesseract is needed for it.
    let tools = Tools { tesseract: None, ..kit.tools.clone() };
    let mut told = 0;
    let read = read_pdf(&pdf, &tools, &kit.work(), &Asked::default(), None, &mut |_| told += 1, &never()).unwrap();
    assert_eq!(told, 0);
    let page = &read.pages[0];
    assert!(!page.read);
    assert_eq!(
        page.paragraphs,
        vec![
            "The wrath of Achilles is the subject of the Iliad. Homer sings of the quarrel between the king and the \
             hero, and of all that came of it.",
            "Many scholars have written of the poem since then; the oral theory of Milman Parry changed the field.",
        ]
    );
    assert!(read.remarks.is_empty(), "{:?}", read.remarks);
}

#[test]
fn a_scan_without_tesseract_cannot_be_read() {
    let Some(kit) = kit(false) else { return };
    kit.typeset("page.png", PAGE);
    let scan = kit.typeset("scan.pdf", "#set page(width: 150mm, height: 100mm, margin: 0pt)\n#image(\"page.png\")\n");
    let tools = Tools { tesseract: None, ..kit.tools.clone() };
    let err = read_pdf(&scan, &tools, &kit.work(), &Asked::default(), None, &mut nothing, &never()).unwrap_err();
    assert_eq!(err.kind(), "missing-program");
    let err = make_searchable(&scan, &tools, &kit.work(), &Asked::default(), &mut nothing, &never()).unwrap_err();
    assert_eq!(err.kind(), "missing-program");
}

/// The pages of a PDF drawn by hayro, as grey.
fn drawn(pdf: &[u8]) -> Vec<drawing::Drawn> {
    let pdf = hayro::hayro_syntax::Pdf::new(pdf.to_vec()).unwrap();
    (0..pdf.pages().len()).map(|i| drawing::draw_with_hayro(&pdf, i, drawing::Quality::default()).unwrap()).collect()
}

/// The unseen glyphs of a page as hayro interprets it, on the picture of
/// the page: where each begins, and which ways are along the line and up
/// from it, an em long each.
#[derive(Default)]
struct Unseen {
    glyphs: Vec<(Point, Vec2, Vec2)>,
}

use hayro::hayro_interpret::{
    BlendMode, ClipPath, Device, GlyphDrawMode, Image, Paint, PathDrawMode, SoftMask, font::Glyph,
};
use hayro::vello_cpu::kurbo::{Affine, BezPath, Point, Rect, Vec2};

impl<'a> Device<'a> for Unseen {
    fn set_soft_mask(&mut self, _: Option<SoftMask<'a>>) {}
    fn set_blend_mode(&mut self, _: BlendMode) {}
    fn draw_path(&mut self, _: &BezPath, _: Affine, _: &Paint<'a>, _: &PathDrawMode) {}
    fn push_clip_path(&mut self, _: &ClipPath) {}
    fn push_transparency_group(&mut self, _: f32, _: Option<SoftMask<'a>>, _: BlendMode) {}
    fn draw_glyph(&mut self, _: &Glyph<'a>, transform: Affine, glyph: Affine, _: &Paint<'a>, mode: &GlyphDrawMode) {
        if matches!(mode, GlyphDrawMode::Invisible) {
            // Glyphs are drawn in thousandths of an em.
            let full = transform * glyph;
            let origin = full * Point::ZERO;
            self.glyphs.push((
                origin,
                full * Point::new(1000.0, 0.0) - origin,
                full * Point::new(0.0, 1000.0) - origin,
            ));
        }
    }
    fn draw_image(&mut self, _: Image<'a, '_>, _: Affine) {}
    fn pop_clip_path(&mut self) {}
    fn pop_transparency_group(&mut self) {}
}

/// Whether the unseen text of a page lies where its words are drawn: of
/// its glyphs, how many stand on ink, looked for from where each begins,
/// along the line and up from it, in the picture of the page as it was.
fn on_the_ink(original: &[u8], searchable: &[u8], page: usize) -> (usize, usize) {
    use hayro::hayro_interpret::{Context, InterpreterCache, InterpreterSettings, TransformExt, interpret_page};
    let before = hayro::hayro_syntax::Pdf::new(original.to_vec()).unwrap();
    let picture = drawing::draw_with_hayro(&before, page, drawing::Quality::default()).unwrap();
    let after = hayro::hayro_syntax::Pdf::new(searchable.to_vec()).unwrap();
    let shown = &after.pages()[page];
    let scale = f64::from(picture.dpi) / 72.0;
    let initial = Affine::scale(scale) * shown.initial_transform(true).to_kurbo();
    let bounds = Rect::new(0.0, 0.0, f64::from(picture.width), f64::from(picture.height));
    let cache = InterpreterCache::new();
    let mut context = Context::new(initial, bounds, &cache, shown.xref(), InterpreterSettings::default());
    let mut unseen = Unseen::default();
    interpret_page(shown, &mut context, &mut unseen);

    let ink = |p: Point| {
        let (x, y) = (p.x.round() as i64, p.y.round() as i64);
        x >= 0
            && y >= 0
            && (x as u32) < picture.width
            && (y as u32) < picture.height
            && picture.grey[y as usize * picture.width as usize + x as usize] < 128
    };
    let on = unseen
        .glyphs
        .iter()
        .filter(|(origin, along, up)| {
            (0..8).any(|i| (0..8).any(|j| ink(*origin + *along * (f64::from(i) / 10.0) + *up * (f64::from(j) / 10.0))))
        })
        .count();
    (on, unseen.glyphs.len())
}

#[test]
fn a_scan_made_searchable_looks_the_same_and_its_text_can_be_read() {
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let before = std::fs::read(&scan).unwrap();
    let made = make_searchable(&scan, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
    assert_eq!((made.read, made.with_text, made.failed.len()), (1, 0, 0));
    let after = made.pdf.unwrap();
    // The file itself is untouched, and what was there is there to the byte, the text after it.
    assert_eq!(std::fs::read(&scan).unwrap(), before);
    assert!(after.starts_with(&before));

    // It looks the same.
    assert_eq!(drawn(&after), drawn(&before));
    // Its text can be read, and lies where the words are.
    let text = pdf_text::extract_text_from_mem(&after).unwrap();
    assert!(has(&text, "The wrath of Achilles is the subject of the Iliad"), "{text}");
    assert!(has(&text, "Milman Parry"), "{text}");
    let (on, of) = on_the_ink(&before, &after, 0);
    assert!(of > 100 && on * 100 >= of * 95, "{on} of {of} letters are on the ink");

    // Made searchable again, nothing is to be done: the page has text now.
    let again = kit.path("again.pdf");
    std::fs::write(&again, &after).unwrap();
    let made = make_searchable(&again, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
    assert_eq!((made.pdf.is_none(), made.read, made.with_text), (true, 0, 1));
}

#[test]
fn a_page_of_little_text_is_made_searchable_once() {
    let Some(kit) = kit(true) else { return };
    kit.typeset(
        "title.png",
        "#set page(width: 150mm, height: 100mm, margin: 14mm)\n#set text(size: 20pt)\n#align(center)[The Iliad]\n",
    );
    let scan = kit.typeset(
        "title.pdf",
        "#set page(width: 150mm, height: 100mm, margin: 0pt)\n#image(\"title.png\", width: 100%, height: 100%)\n",
    );
    let made = make_searchable(&scan, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
    assert_eq!(made.read, 1);
    let once = kit.path("once.pdf");
    std::fs::write(&once, made.pdf.unwrap()).unwrap();
    let text = pdf_text::extract_text(&once).unwrap();
    assert!(has(&text, "The Iliad"), "{text}");

    // It has text now, if little: it is not read again.
    let looked = look(&once, &kit.tools).unwrap();
    assert_eq!(looked.with_text, 1);
    let made = make_searchable(&once, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
    assert_eq!((made.pdf.is_none(), made.read), (true, 0));
}

/// Sets what a page says of itself, and writes the PDF anew.
fn with_page(pdf: &Path, change: impl FnOnce(&mut lopdf::Dictionary)) {
    let mut doc = Document::load(pdf).unwrap();
    let id = doc.get_pages()[&1];
    change(doc.get_dictionary_mut(id).unwrap());
    doc.save(pdf).unwrap();
}

#[test]
fn the_text_lies_on_the_words_of_pages_turned_and_cropped() {
    let Some(kit) = kit(true) else { return };
    let page = kit.typeset("page.png", PAGE);

    // A page stored turned a quarter against the clock, which is to be shown
    // turned a quarter with it: shown upright.
    let upright = image::open(&page).unwrap();
    upright.rotate270().save(kit.path("turned.png")).unwrap();
    let turned = kit.typeset(
        "turned.pdf",
        "#set page(width: 100mm, height: 150mm, margin: 0pt)\n#image(\"turned.png\", width: 100%, height: 100%)\n",
    );
    with_page(&turned, |page| page.set("Rotate", 90));

    // A page with a margin around what is shown of it, and its origin elsewhere.
    let cropped = kit.typeset(
        "cropped.pdf",
        "#set page(width: 170mm, height: 120mm, margin: 10mm)\n#image(\"page.png\", width: 100%, height: 100%)\n",
    );
    let mm = 72.0 / 25.4;
    with_page(&cropped, |page| {
        let crop = [10.0 * mm, 10.0 * mm, 160.0 * mm, 110.0 * mm];
        page.set("CropBox", crop.iter().map(|n| Object::Real(*n)).collect::<Vec<_>>());
    });

    // And one turned half round, standing on its head as it is stored.
    upright.rotate180().save(kit.path("headlong.png")).unwrap();
    let headlong = kit.typeset(
        "headlong.pdf",
        "#set page(width: 150mm, height: 100mm, margin: 0pt)\n#image(\"headlong.png\", width: 100%, height: 100%)\n",
    );
    with_page(&headlong, |page| page.set("Rotate", 180));

    upright.rotate90().save(kit.path("other-way.png")).unwrap();
    let other_way = kit.typeset(
        "other-way.pdf",
        "#set page(width: 100mm, height: 150mm, margin: 0pt)\n#image(\"other-way.png\", width: 100%, height: 100%)\n",
    );
    with_page(&other_way, |page| page.set("Rotate", -90));

    for pdf in [turned, cropped, headlong, other_way] {
        let before = std::fs::read(&pdf).unwrap();
        let made = make_searchable(&pdf, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
        let after = made.pdf.unwrap();
        assert_eq!(drawn(&after), drawn(&before), "{}", pdf.display());
        let text = pdf_text::extract_text_from_mem(&after).unwrap();
        assert!(has(&text, "Milman Parry"), "{}: {text}", pdf.display());
        let (on, of) = on_the_ink(&before, &after, 0);
        assert!(of > 100 && on * 100 >= of * 95, "{}: {on} of {of} letters are on the ink", pdf.display());
    }
}

#[test]
fn pages_that_have_text_are_left_as_they_are() {
    let Some(kit) = kit(true) else { return };
    kit.typeset("page.png", PAGE);
    let mixed = kit.typeset(
        "mixed.pdf",
        &format!("{PAGE}\n#page(margin: 0pt)[#image(\"page.png\", width: 100%, height: 100%)]\n"),
    );
    let looked = look(&mixed, &kit.tools).unwrap();
    assert_eq!((looked.pages, looked.with_text), (2, 1));

    let read = read_pdf(&mixed, &kit.tools, &kit.work(), &kit.asked(), None, &mut nothing, &never()).unwrap();
    assert_eq!(read.pages.iter().map(|p| p.read).collect::<Vec<_>>(), vec![false, true]);
    assert!(has(&read.pages[1].paragraphs[1], "Milman Parry"), "{:?}", read.pages[1]);
    assert_eq!(read.remarks, vec![tr!("ocr-remark-counts", read = 1, taken = 1, failed = 0)]);

    // The pages read asked for: both, the page with text among them; none,
    // and the page without text is read all the same, the other taken; and
    // a page past the end is no page.
    let pages_read = |read: Vec<usize>| -> (Vec<bool>, usize, usize) {
        let asked = Asked { read: Some(read), ..kit.asked() };
        let done = read_pdf(&mixed, &kit.tools, &kit.work(), &asked, None, &mut nothing, &never()).unwrap();
        (done.pages.iter().map(|p| p.read).collect(), done.read, done.taken)
    };
    assert_eq!(pages_read(vec![1, 2]), (vec![true, true], 2, 0));
    assert_eq!(pages_read(vec![]), (vec![false, true], 1, 1));
    assert_eq!(pages_read(vec![1, 9, 0]), (vec![true, true], 2, 0));
    let both = Asked { read: Some(vec![2, 1]), ..kit.asked() };
    let read = read_pdf(&mixed, &kit.tools, &kit.work(), &both, None, &mut nothing, &never()).unwrap();
    assert!(read.pages[0].confidence.is_some(), "the page with text was read: {:?}", read.pages[0]);
    assert!(has(&read.pages[0].paragraphs.join(" "), "Milman Parry"), "{:?}", read.pages[0]);

    // Without Tesseract, a page that is to be read is never given the PDF's
    // text: the page without text says it could not be read, and every page
    // read anew cannot be had at all.
    let without = Tools { tesseract: None, ..kit.tools.clone() };
    let read = read_pdf(&mixed, &without, &kit.work(), &kit.asked(), None, &mut nothing, &never()).unwrap();
    assert_eq!((read.read, read.taken, read.failed), (0, 1, 1));
    assert_eq!(read.pages[1].paragraphs, vec![tr!("ocr-page-failed-line", message = tr!("ocr-why-no-tesseract"))]);
    assert!(has(&read.pages[0].paragraphs.join(" "), "Milman Parry"), "the written page is taken");
    let anew = Asked { text: TextChoice::Anew, ..kit.asked() };
    assert!(read_pdf(&mixed, &without, &kit.work(), &anew, None, &mut nothing, &never()).is_err());

    let laid = |pdf: &[u8]| -> Vec<bool> {
        let doc = Document::load_mem(pdf).unwrap();
        doc.get_pages()
            .values()
            .map(|id| {
                let page = doc.get_dictionary(*id).unwrap();
                let resources = doc.dereference(page.get(b"Resources").unwrap()).unwrap().1.as_dict().unwrap();
                resources
                    .get(b"XObject")
                    .ok()
                    .and_then(|x| doc.dereference(x).ok())
                    .and_then(|(_, x)| x.as_dict().ok())
                    .is_some_and(|x| x.iter().any(|(name, _)| name.starts_with(b"GlaukopisText")))
            })
            .collect()
    };
    let made = make_searchable(&mixed, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
    assert_eq!((made.read, made.with_text), (1, 1));
    assert_eq!(laid(made.pdf.as_ref().unwrap()), vec![false, true]);

    // Unless all are to be read.
    let all = Asked { text: TextChoice::Anew, ..kit.asked() };
    let made = make_searchable(&mixed, &kit.tools, &kit.work(), &all, &mut nothing, &never()).unwrap();
    assert_eq!(made.read, 2);
    assert_eq!(laid(made.pdf.as_ref().unwrap()), vec![true, true]);
    // Or the pages read are asked for: the page without text is read whatever is asked.
    for (read, expected) in [(vec![1, 2], vec![true, true]), (vec![], vec![false, true]), (vec![1], vec![true, true])] {
        let asked = Asked { read: Some(read), ..kit.asked() };
        let made = make_searchable(&mixed, &kit.tools, &kit.work(), &asked, &mut nothing, &never()).unwrap();
        assert_eq!(laid(made.pdf.as_ref().unwrap()), expected);
    }
    // The font of the text is taken in once.
    let doc = Document::load_mem(made.pdf.as_ref().unwrap()).unwrap();
    let fonts = doc
        .objects
        .values()
        .filter(|o| {
            o.as_dict().ok().and_then(|d| d.get(b"FontName").ok()).and_then(|n| n.as_name().ok())
                == Some(b"GlyphLessFont".as_slice())
        })
        .count();
    assert_eq!(fonts, 1);
}

#[test]
fn a_picture_is_read() {
    let Some(kit) = kit(true) else { return };
    let page = kit.typeset("page.png", PAGE);
    let bytes = std::fs::read(&page).unwrap();
    let read = read_picture(&bytes, &kit.tools, &kit.work(), &kit.asked(), None, &never()).unwrap();
    assert_eq!(read.len(), 2, "{read:?}");
    assert!(has(&read[0], "Homer sings of the quarrel"), "{read:?}");

    let imported = imported_picture("page.png", "The page", read);
    assert!(imported.sections.iter().all(|s| s.level == 0));
    assert_eq!(imported.counts.parts, 0);

    let svg = br#"<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><text>Hi</text></svg>"#;
    let err = read_picture(svg, &kit.tools, &kit.work(), &kit.asked(), None, &never()).unwrap_err();
    assert_eq!(err.to_string(), tr!("ocr-drawing"));
}

#[test]
fn a_reading_can_be_stopped_and_asks_for_languages_there_are() {
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let stop = AtomicBool::new(true);
    let err = read_pdf(&scan, &kit.tools, &kit.work(), &kit.asked(), None, &mut nothing, &stop).unwrap_err();
    assert_eq!(err.kind(), tools::STOPPED);
    let err = make_searchable(&scan, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &stop).unwrap_err();
    assert_eq!(err.kind(), tools::STOPPED);

    let klingon = Asked { languages: vec!["tlh".into()], ..Asked::default() };
    let err = read_pdf(&scan, &kit.tools, &kit.work(), &klingon, None, &mut nothing, &never()).unwrap_err();
    assert_eq!(err.to_string(), tr!("ocr-no-language", language = "tlh"));
    // What is made on the way is gone.
    assert!(std::fs::read_dir(kit.work()).map(|d| d.count()).unwrap_or(0) == 0);
}

#[test]
fn a_scan_is_known_by_the_doi_and_the_isbn_printed_in_it() {
    let Some(kit) = kit(true) else { return };
    kit.typeset(
        "title.png",
        &PAGE.replace("The wrath", "Classical Quarterly 69.1 (2019), doi:10.1017/S0009838819000235\n\nThe wrath"),
    );
    kit.typeset(
        "imprint.png",
        "#set page(width: 150mm, height: 100mm, margin: 14mm)\n#set text(size: 11pt)\n\
         Printed in the United States of America.\n\nISBN 978-0-8018-2388-6\n",
    );
    let scan = kit.typeset(
        "scan.pdf",
        "#set page(width: 150mm, height: 100mm, margin: 0pt)\n#image(\"title.png\", width: 100%, height: 100%)\n\
         #pagebreak()\n#image(\"imprint.png\", width: 100%, height: 100%)\n",
    );
    // Without its text, the file says nothing of what it is.
    let unknown = crate::import::pdf::identify(&scan).unwrap();
    assert_eq!((unknown.doi.as_deref(), unknown.isbns.len(), unknown.has_text), (None, 0, false));

    let mut asked = 0;
    let facts = crate::import::pdf::identify_scan(&scan, |count| {
        asked = count;
        first_pages(&scan, &kit.tools, &kit.work(), count, &never())
    })
    .unwrap();
    assert_eq!(asked, 2);
    assert_eq!(facts.doi.as_deref(), Some("10.1017/s0009838819000235"));
    assert_eq!(facts.isbns, vec!["9780801823886"]);
    assert!(!facts.has_text, "it is still a scan");
    assert!(facts.beginning.starts_with("Classical Quarterly"), "{}", facts.beginning);

    // A file with text is not read.
    let text = kit.typeset("text.pdf", PAGE);
    crate::import::pdf::identify_scan(&text, |_| panic!("a file with text was read")).unwrap();
}

#[test]
fn what_is_not_a_pdf_is_said_to_be_none() {
    let tmp = tempfile::tempdir().unwrap();
    let path = tmp.path().join("letter.pdf");
    std::fs::write(&path, "Dear reader").unwrap();
    let err = look(&path, &Tools::default()).unwrap_err();
    assert_eq!(err.to_string(), tr!("ocr-not-pdf", file = "letter.pdf"));
    let looked = look(Path::new("photo.JPG"), &Tools::default()).unwrap();
    assert!(looked.picture && looked.pages == 1);
}

/// The pages Tesseract reads: those asked for, counted from one, each page
/// without text with them, those past the end left out; where none are
/// asked for, as the choice of text says.
#[test]
fn the_pages_read_are_those_asked_for_and_those_without_text() {
    // Five pages; the second and the fourth have no text.
    let has_text = |i: usize| i != 1 && i != 3;
    let wanted = |read: Option<Vec<usize>>, text: TextChoice| {
        wanted_pages(&Asked { read, text, ..Asked::default() }, 5, has_text)
    };
    assert_eq!(wanted(None, TextChoice::Keep), vec![1, 3]);
    assert_eq!(wanted(None, TextChoice::Translate), vec![1, 3]);
    assert_eq!(wanted(None, TextChoice::Anew), vec![0, 1, 2, 3, 4]);
    assert_eq!(wanted(Some(vec![]), TextChoice::Keep), vec![1, 3]);
    assert_eq!(wanted(Some(vec![5, 1, 1]), TextChoice::Keep), vec![0, 1, 3, 4]);
    // Asked for, the pages are those given, whatever the choice of text.
    assert_eq!(wanted(Some(vec![3]), TextChoice::Anew), vec![1, 2, 3]);
    assert_eq!(wanted(Some(vec![0, 6, 99]), TextChoice::Keep), vec![1, 3]);
}

#[test]
fn a_pdf_that_opens_without_a_password_but_is_locked_is_read_and_not_changed() {
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let mut doc = Document::load(&scan).unwrap();
    if doc.trailer.get(b"ID").is_err() {
        let id = Object::String(b"0123456789abcdef".to_vec(), lopdf::StringFormat::Hexadecimal);
        doc.trailer.set("ID", vec![id.clone(), id]);
    }
    // Locked against being changed, with a password for that; none to open it.
    let version = lopdf::EncryptionVersion::V2 {
        document: &doc,
        owner_password: "owner",
        user_password: "",
        key_length: 128,
        permissions: lopdf::Permissions::default(),
    };
    let state = lopdf::EncryptionState::try_from(version).unwrap();
    doc.encrypt(&state).unwrap();
    let locked = kit.path("locked.pdf");
    doc.save(&locked).unwrap();

    let looked = look(&locked, &kit.tools).unwrap();
    assert_eq!((looked.locked, looked.searchable, looked.pages, looked.with_text), (true, false, 1, 0));
    let read = read_pdf(&locked, &kit.tools, &kit.work(), &kit.asked(), None, &mut nothing, &never()).unwrap();
    assert!(has(&read.pages[0].paragraphs.join(" "), "Milman Parry"), "{:?}", read.pages);
    let err = make_searchable(&locked, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap_err();
    assert_eq!(err.kind(), "locked");
    assert_eq!(err.to_string(), tr!("ocr-searchable-locked"));
}

#[test]
fn a_locked_pdf_is_not_made_searchable() {
    // Encryption named in the trailer is enough for lopdf to take the file as locked.
    let mut doc = Document::with_version("1.7");
    let pages = doc.new_object_id();
    let page = doc.add_object(dictionary! { "Type" => "Page", "Parent" => pages, "MediaBox" => vec![0.into(), 0.into(), 100.into(), 100.into()] });
    doc.objects.insert(
        pages,
        Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => vec![page.into()], "Count" => 1 }),
    );
    let catalog = doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => pages });
    doc.trailer.set("Root", catalog);
    let encrypt = doc.add_object(dictionary! { "Filter" => "Standard", "V" => 99, "R" => 99 });
    doc.trailer.set("Encrypt", encrypt);
    let mut bytes = Vec::new();
    doc.save_to(&mut bytes).unwrap();
    match searchable::open(&bytes) {
        Err(e) => assert!(["locked", "invalid"].contains(&e.kind()), "{e}"),
        Ok(_) => panic!("a locked PDF was opened to be changed"),
    }
}

/// A PDF whose fonts keep their letters by name is given its letters: the
/// right map is written into it, a reader then gets the Greek out of it, and
/// the page is drawn as it was.
#[test]
fn a_font_is_given_its_letters() {
    let before = fixture::porson_pdf();
    let doc = searchable::open(&before).unwrap();
    let page = *doc.get_pages().values().next().unwrap();
    let resources = doc.get_dictionary(page).unwrap().get(b"Resources").unwrap().as_reference().unwrap();
    let fonts = doc.get_dictionary(resources).unwrap().get(b"Font").unwrap().as_dict().unwrap();
    let font = fonts.get(b"F1").unwrap().as_reference().unwrap();
    let map = searchable::FontMap { font, entries: fixture::right_map() };
    let (after, given) = searchable::remap(before.clone(), doc, &[map]).unwrap();
    assert_eq!(given, 1);
    let text = pdf_text::extract_text_from_mem(&after).unwrap();
    for line in fixture::LINES {
        assert!(has(&text, line), "{line} in {text}");
    }
    assert_eq!(drawn(&after), drawn(&before));
    // And so does another reader, where Poppler is installed.
    let tmp = tempfile::tempdir().unwrap();
    let file = tmp.path().join("given.pdf");
    std::fs::write(&file, &after).unwrap();
    // In UTF-8, which Poppler writes on Windows only when asked: else the code page of the system.
    if let Ok(out) = std::process::Command::new("pdftotext").args(["-enc", "UTF-8"]).arg(&file).arg("-").output()
        && out.status.success()
    {
        let text = String::from_utf8_lossy(&out.stdout);
        assert!(has(&text, fixture::LINES[0]), "Poppler: {text}");
    }
    // A font that is not to be found is left alone, and nothing is written.
    let doc = searchable::open(&before).unwrap();
    let none = searchable::FontMap { font: (9999, 0), entries: fixture::right_map() };
    assert_eq!(searchable::remap(before.clone(), doc, &[none]).unwrap(), (before, 0));
}

/// A PDF that keeps its Greek by the names of its glyphs, as the Oxford
/// text of Aristophanes does: its text is translated, said to be so, read
/// as asked, and a searchable copy of it is given its letters.
#[test]
fn greek_kept_by_glyph_names_is_translated() {
    let tmp = tempfile::tempdir().unwrap();
    let pdf = tmp.path().join("porson.pdf");
    std::fs::write(&pdf, fixture::porson_pdf()).unwrap();
    let tools = Tools::default();

    let layer = layer::read_file(&pdf).unwrap();
    let translated: Vec<String> =
        text::by_place(layer.translated[0].clone().unwrap()).into_iter().flatten().map(|l| l.text).collect();
    assert_eq!(translated, fixture::LINES.to_vec());
    assert_eq!(layer.schemes[0], vec![(schemes::Scheme::GreekNames, "PorsonGreekSF".to_owned())]);
    assert!(!layer::sound(
        &layer.pages[0].as_ref().unwrap().iter().map(|l| l.text.as_str()).collect::<Vec<_>>().join(" ")
    ));
    assert_eq!(layer.verdict(0), layer::Verdict::Sound, "judged as translated");

    let looked = look(&pdf, &tools).unwrap();
    assert_eq!((looked.with_text, looked.poor), (1, 0));
    assert_eq!(looked.fonts, vec!["PorsonGreekSF".to_owned()]);
    assert_eq!(looked.schemes.len(), 1);
    assert_eq!((looked.schemes[0].scheme, looked.schemes[0].pages), (schemes::Scheme::GreekNames, 1));
    let sample = looked.sample.unwrap();
    assert_eq!(sample.translated.unwrap()[0], fixture::LINES[0]);
    assert_ne!(sample.lines[0], fixture::LINES[0]);

    let pages = text_of_pages(&pdf, 0, 10).unwrap();
    assert_eq!(pages.len(), 1);
    assert_eq!(pages[0].translated.as_deref(), Some(&fixture::LINES.map(String::from)[..]));

    // Read: kept, as the PDF has it; translated, in Greek; Tesseract is not needed for either.
    let keep = read_pdf(&pdf, &tools, &tmp.path().join("w"), &Asked::default(), None, &mut nothing, &never()).unwrap();
    assert!(!has(&keep.pages[0].paragraphs.join(" "), "ἐγέλασα"));
    let asked = Asked { text: TextChoice::Translate, ..Asked::default() };
    let read = read_pdf(&pdf, &tools, &tmp.path().join("w"), &asked, None, &mut nothing, &never()).unwrap();
    let text = read.pages[0].paragraphs.join(" ");
    assert!(has(&text, "ἥσθην ἀπειλαῖς, ἐγέλασα ψολοκομπίαις"), "{text}");
    assert!(has(&text, "οὐδέποτε βιώσομαι."), "{text}");
    assert_eq!((read.read, read.taken, read.failed), (0, 1, 0));

    // Made searchable by translation: the font is given its letters; nothing is read.
    let made = make_searchable(&pdf, &tools, &tmp.path().join("w"), &asked, &mut nothing, &never()).unwrap();
    assert_eq!((made.remapped, made.read), (1, 0));
    let text = pdf_text::extract_text_from_mem(made.pdf.as_ref().unwrap()).unwrap();
    assert!(has(&text, fixture::LINES[3]), "{text}");
}

/// A file with a shape and no kind (`e2e/fixtures/shape.typ`): its shape is
/// found, and without the shape kept, it is plain paragraphs as before.
#[test]
fn the_shape_of_a_file_is_found() {
    use crate::document::Block;
    use crate::document::numberings::NumberPosition;
    let pdf = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../e2e/fixtures/shape.pdf");
    let tmp = tempfile::tempdir().unwrap();
    let asked = Asked { shape: true, ..Asked::default() };
    let read = read_pdf(&pdf, &Tools::default(), tmp.path(), &asked, None, &mut nothing, &never()).unwrap();
    let imported = imported_pdf("shape.pdf", "Shape", &read, Making::default());
    let plain = |content: &[Inline]| -> String {
        content
            .iter()
            .map(|i| match i {
                Inline::Text { text, .. } => text.clone(),
                Inline::Break => "\n".into(),
                _ => String::new(),
            })
            .collect()
    };
    // By its headings: the title names it, what stands before the first heading is its own,
    // the headings are the parts, and a mark stands where each page begins.
    assert_eq!(plain(&imported.title), "The Measure of Things");
    let headings: Vec<(u8, String)> = imported.sections.iter().map(|s| (s.level, plain(&s.heading))).collect();
    assert_eq!(
        headings,
        vec![(0, String::new()), (1, "Lines That Keep Their Place".into()), (1, "The Last Part".into())]
    );
    let page_marks = |sections: &[crate::import::document::Section]| -> Vec<String> {
        sections
            .iter()
            .flat_map(|s| &s.blocks)
            .flat_map(|b| match b {
                Block::Paragraph { content, .. } => content.clone(),
                _ => Vec::new(),
            })
            .filter_map(|i| match i {
                Inline::Place { numbering, said, .. } if numbering == "pages" => said.number,
                _ => None,
            })
            .collect()
    };
    assert_eq!(page_marks(&imported.sections), ["1", "2", "3", "4"]);
    let all = imported.sections.iter().flat_map(|s| &s.blocks).collect::<Vec<_>>();
    let text: String = all
        .iter()
        .map(|b| match b {
            Block::Paragraph { content, .. } => plain(content),
            _ => String::new(),
        })
        .collect::<Vec<_>>()
        .join("\n");
    assert!(!text.contains("A Book of Tests"), "the running head is left out");
    // The second paragraph, which begins further in, is a paragraph of its own, its
    // first line's indent left to the layout; the italics are marked.
    assert!(all.iter().any(|b| matches!(b, Block::Paragraph { indent: 0, content, .. }
        if plain(content).starts_with("A second paragraph begins further in"))));
    assert!(all.iter().any(|b| matches!(b, Block::Paragraph { content, .. }
        if content.iter().any(|i| matches!(i, Inline::Text { text, marks } if text.starts_with("these are set in italics") && marks.contains_key("em"))))));
    // The lines are kept, each with the number that stood beside it at its beginning, in a numbering of the right margin.
    let kept = all
        .iter()
        .find_map(|b| match b {
            Block::Paragraph { content, .. } if content.contains(&Inline::Break) => Some(content),
            _ => None,
        })
        .expect("the lines are kept");
    assert_eq!(kept.iter().filter(|i| matches!(i, Inline::Break)).count(), 7);
    let numbers = kept.iter().filter_map(|i| match i {
        Inline::Place { numbering, said, .. } if numbering == "lines-right" => said.number.as_deref(),
        _ => None,
    });
    assert_eq!(numbers.collect::<Vec<_>>(), ["4", "8"]);
    let numberings: Vec<_> = imported.numberings.iter().map(|of| (of.id.as_str(), of.position())).collect();
    assert_eq!(numberings, [("lines-right", NumberPosition::Right), ("pages", NumberPosition::Text)]);
    // The smaller text at every foot is a style found, named by nothing but its look.
    assert_eq!(imported.styles.len(), 1);
    let style = &imported.styles[0];
    assert_eq!((style.count, style.pages, style.kept), (4, 4, false));
    assert!(style.size < 0.85 && style.sample.starts_with("1. A note"), "{style:?}");
    let named = all.iter().filter(|b| matches!(b, Block::Paragraph { name, .. } if name == "style:1")).count();
    assert_eq!(named, 4);

    // By its pages: a section for each page, the headings under it, the title among them, no marks.
    let by_pages =
        imported_pdf("shape.pdf", "Shape", &read, Making { structure: Structure::Pages, ..Making::default() });
    let headings: Vec<(u8, String)> = by_pages.sections.iter().map(|s| (s.level, plain(&s.heading))).collect();
    assert_eq!(
        headings,
        vec![
            (1, "1".into()),
            (2, "The Measure of Things".into()),
            (1, "2".into()),
            (2, "Lines That Keep Their Place".into()),
            (1, "3".into()),
            (1, "4".into()),
            (2, "The Last Part".into()),
        ]
    );
    assert!(page_marks(&by_pages.sections).is_empty());

    // Without the shape kept: one section a page, plain paragraphs, the
    // same of a reading with the shape found as of one without it.
    let plain_making = Making { shape: false, ..Making::default() };
    let without =
        read_pdf(&pdf, &Tools::default(), tmp.path(), &Asked::default(), None, &mut nothing, &never()).unwrap();
    let imported = imported_pdf("shape.pdf", "Shape", &without, plain_making);
    assert_eq!(imported.sections.len(), 4);
    assert!(imported.styles.is_empty());
    assert!(!imported.structured);
    let of_shaped = imported_pdf("shape.pdf", "Shape", &read, plain_making);
    assert_eq!(of_shaped.sections, imported.sections);
    assert_eq!((of_shaped.title, of_shaped.styles.len()), (imported.title, 0));
    assert_eq!(
        read.pages.iter().map(|p| &p.paragraphs).collect::<Vec<_>>(),
        without.pages.iter().map(|p| &p.paragraphs).collect::<Vec<_>>()
    );
}

/// A file made from a written document, with an outline of its own
/// headings: its title names it, its author and year stand
/// before the first heading, the headings nest as the outline and their
/// numbers say, and the paragraph that runs over the edge of the page is
/// one, with the mark of the second page within it.
#[test]
fn the_structure_of_a_file_with_an_outline() {
    use crate::document::Block;
    let pdf = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../e2e/fixtures/structure.pdf");
    let tmp = tempfile::tempdir().unwrap();
    let asked = Asked { shape: true, ..Asked::default() };
    let read = read_pdf(&pdf, &Tools::default(), tmp.path(), &asked, None, &mut nothing, &never()).unwrap();
    let imported = imported_pdf("structure.pdf", "structure", &read, Making::default());
    let plain = |content: &[Inline]| -> String {
        content
            .iter()
            .map(|i| match i {
                Inline::Text { text, .. } => text.clone(),
                Inline::Place { said, .. } => format!("[{}]", said.number.as_deref().unwrap_or_default()),
                _ => String::new(),
            })
            .collect()
    };
    assert_eq!(plain(&imported.title), "A Short Treatise");
    let headings: Vec<(u8, String)> = imported.sections.iter().map(|s| (s.level, plain(&s.heading))).collect();
    assert_eq!(
        headings,
        vec![
            (0, String::new()),
            (1, "1 Beginnings".into()),
            (2, "1.1 The First Part".into()),
            (2, "1.2 The Second Part".into()),
            (1, "2 Endings".into()),
        ]
    );
    let blocks = |s: &crate::import::document::Section| -> Vec<String> {
        s.blocks
            .iter()
            .map(|b| match b {
                Block::Paragraph { content, .. } => plain(content),
                _ => String::new(),
            })
            .collect()
    };
    let front = blocks(&imported.sections[0]).join(" | ");
    assert!(front.contains("Anna Lind") && front.contains("2026"), "{front}");
    let beginnings = blocks(&imported.sections[1]);
    assert_eq!(beginnings.len(), 2, "{beginnings:#?}");
    assert!(beginnings[1].contains("[2]"), "the paragraph goes on over the edge: {}", beginnings[1]);
    assert!(
        !imported.sections.iter().flat_map(blocks).any(|b| b.trim() == "1" || b.trim() == "2"),
        "page numbers left out"
    );

    // Made again from the same reading: by its pages, a section for each
    // page; without the shape, plain paragraphs as a reading without it
    // gives them; and back by its headings, the tree as it was.
    let by_pages =
        imported_pdf("structure.pdf", "structure", &read, Making { structure: Structure::Pages, ..Making::default() });
    assert_eq!(by_pages.sections.iter().filter(|s| s.level == 1).count(), read.pages.len());
    assert!(!by_pages.structured && imported.structured);
    let plain_making = Making { shape: false, ..Making::default() };
    let without =
        read_pdf(&pdf, &Tools::default(), tmp.path(), &Asked::default(), None, &mut nothing, &never()).unwrap();
    assert_eq!(
        imported_pdf("structure.pdf", "structure", &read, plain_making).sections,
        imported_pdf("structure.pdf", "structure", &without, plain_making).sections
    );
    assert_eq!(imported_pdf("structure.pdf", "structure", &read, Making::default()).sections, imported.sections);
}

#[test]
fn as_many_pages_at_once_as_the_memory_free_will_hold() {
    use super::by_memory;
    const GIB: u64 = 1 << 30;
    // A page of A4 at 300 dots to the inch, and at 600.
    let a4 = 2480 * 3508;
    let a4_fine = 4960 * 7016;
    // Enough of everything: as many as the cores.
    assert_eq!(by_memory(7, a4, Some(64 * GIB)), 7);
    // Four gigabytes free hold some pages of A4, and fewer drawn finer.
    let coarse = by_memory(7, a4, Some(4 * GIB));
    let fine = by_memory(7, a4_fine, Some(4 * GIB));
    assert!((2..7).contains(&coarse), "{coarse}");
    assert!(fine < coarse && fine >= 1, "{fine}");
    // Little free: one at a time, never none.
    assert_eq!(by_memory(7, a4_fine, Some(GIB / 2)), 1);
    assert_eq!(by_memory(7, a4, Some(0)), 1);
    // Not known: the cores decide.
    assert_eq!(by_memory(5, a4_fine, None), 5);
}

/// A reading says how sure Tesseract was of each page: an English scan read
/// in English was read well; read as Ancient Greek, every page was read
/// poorly, and the reading says which.
#[test]
fn a_reading_says_how_well_it_went() {
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let read = read_pdf(&scan, &kit.tools, &kit.work(), &kit.asked(), None, &mut nothing, &never()).unwrap();
    let confidence = read.pages[0].confidence.expect("a page read has a confidence");
    assert!(confidence >= POORLY, "{confidence}");
    assert!(read.poorly.is_empty());
    assert!(!read.remarks.iter().any(|r| r.contains(&stretches_of(&[1]))), "{:?}", read.remarks);

    if !kit.tools.ocr_languages.iter().any(|l| l == "grc") {
        crate::testing::passed_over("Tesseract has no Ancient Greek to read English poorly with");
        return;
    }
    let asked = Asked { languages: vec!["grc".into()], ..kit.asked() };
    let read = read_pdf(&scan, &kit.tools, &kit.work(), &asked, None, &mut nothing, &never()).unwrap();
    let confidence = read.pages[0].confidence.expect("a page read has a confidence");
    assert!(confidence < POORLY, "{confidence}");
    assert_eq!(read.poorly, vec![1]);
    assert!(read.remarks.contains(&tr!("ocr-remark-poorly", count = 1, pages = "1")), "{:?}", read.remarks);
    // Greek was never set in Gothic type: the Fraktur model is not named.
    assert!(!read.remarks.contains(&tr!("ocr-remark-fraktur")), "{:?}", read.remarks);

    // Made searchable, the same is said.
    let made = make_searchable(&scan, &kit.tools, &kit.work(), &asked, &mut nothing, &never()).unwrap();
    assert_eq!((made.read, made.poorly.clone()), (1, vec![1]));
    let made = make_searchable(&scan, &kit.tools, &kit.work(), &kit.asked(), &mut nothing, &never()).unwrap();
    assert_eq!((made.read, made.poorly.clone()), (1, Vec::new()));
}

/// The words of a page tried, as they are shown: each letter one character
/// with its marks, placed on the picture as it is shown, and, where Greek
/// is read, each sigma as the words of the paragraph together say.
#[test]
fn the_words_of_a_page_tried_as_they_are_shown() {
    let word = |text: &str, left: f32| text::Word {
        text: text.into(),
        confidence: Some(90.0),
        left,
        top: 10.0,
        width: 40.0,
        height: 20.0,
        line: false,
        space: true,
    };
    let words = vec![word("\u{3b1}\u{313}\u{301}λλα", 0.0), word("‘λόγοσ", 50.0), word("σοφὸσ’", 100.0)];
    let shown = shown_words(words.clone(), 0.5, true);
    let texts: Vec<&str> = shown.iter().map(|w| w.text.as_str()).collect();
    // The ’ closes the quotation the ‘ opened two words before: the sigma ends the word.
    assert_eq!(texts, ["ἄλλα", "‘λόγος", "σοφὸς’"]);
    assert_eq!((shown[1].left, shown[1].top, shown[1].width, shown[1].height), (25.0, 5.0, 20.0, 10.0));
    // Read in another language, the sigmas are as read.
    let shown = shown_words(words, 1.0, false);
    assert_eq!(shown[2].text, "σοφὸσ’");
    assert!(is_unsure(Some(69.9)) && !is_unsure(Some(UNSURE)) && !is_unsure(None));
}

#[test]
fn what_is_said_of_pages_read_poorly() {
    let nor = vec!["nor".to_owned()];
    assert!(poorly_remarks(&[], 5, &nor).is_empty());
    let said = poorly_remarks(&[2, 3, 4, 9], 8, &nor);
    // Norwegian or Danish: the Fraktur model that knows æ, ø and å is named.
    assert_eq!(said, vec![tr!("ocr-remark-poorly", count = 4, pages = "2–4, 9"), tr!("ocr-remark-fraktur-dan")]);
    let deu = vec!["deu".to_owned()];
    assert_eq!(
        poorly_remarks(&[1, 2], 3, &deu),
        vec![tr!("ocr-remark-poorly", count = 2, pages = "1–2"), tr!("ocr-remark-fraktur")]
    );
    // Fewer than half of the pages read: the type is not what is wrong.
    assert_eq!(poorly_remarks(&[2, 3, 4], 8, &nor).len(), 1);
    // Read with a Fraktur model already, or in a language never set in it.
    assert_eq!(poorly_remarks(&[1], 1, &["nor".to_owned(), "deu_latf".to_owned()]).len(), 1);
    assert_eq!(poorly_remarks(&[1], 1, &["nor".to_owned(), "dan_latf".to_owned()]).len(), 1);
    assert_eq!(poorly_remarks(&[1], 1, &["grc".to_owned()]).len(), 1);
    assert_eq!(poorly_remarks(&[1], 1, &["eng".to_owned(), "deu".to_owned()]).len(), 2);

    assert_eq!(stretches_of(&[3, 4, 5, 9]), "3–5, 9");
    assert_eq!(stretches_of(&[7]), "7");
    assert_eq!(stretches_of(&[]), "");
    let scattered: Vec<usize> = (1..=12).map(|n| n * 2).collect();
    assert_eq!(stretches_of(&scattered), "2, 4, 6, 8, 10, 12, 14, 16, 18, 20, …");
    assert!(!read_poorly(None) && read_poorly(Some(79.9)) && !read_poorly(Some(POORLY)));
}

/// The look tells the resolution of a scan: the scan made here is a picture
/// at 300 dots to the inch; drawn over a page four times as large, it is a
/// picture at 75; a page of text is no picture.
#[test]
fn the_look_tells_the_resolution_of_a_scan() {
    let Some(kit) = kit(false) else { return };
    let scan = kit.scan("scan.pdf");
    let looked = look(&scan, &kit.tools).unwrap();
    let dpi = looked.resolution.expect("a scan has a resolution");
    assert!(dpi.abs_diff(300) <= 2, "{dpi}");

    let large = kit.typeset(
        "large.pdf",
        "#set page(width: 600mm, height: 400mm, margin: 0pt)\n#image(\"page.png\", width: 100%, height: 100%)\n",
    );
    let looked = look(&large, &kit.tools).unwrap();
    let dpi = looked.resolution.expect("a scan has a resolution");
    assert!(dpi.abs_diff(75) <= 1, "{dpi}");

    let text = kit.typeset("text.pdf", PAGE);
    assert_eq!(look(&text, &kit.tools).unwrap().resolution, None);
}

/// A page is tried before the whole is read: what Tesseract read of it,
/// how sure it was, and the picture it read, made smaller to be shown.
#[test]
fn a_page_is_tried() {
    use base64::Engine as _;
    let Some(kit) = kit(true) else { return };
    let scan = kit.scan("scan.pdf");
    let tried = try_page(&scan, &kit.tools, &kit.work(), &kit.asked(), 1, &never()).unwrap();
    assert_eq!((tried.page, tried.label.as_str()), (1, "1"));
    let text = tried.paragraphs.iter().flatten().map(|w| w.text.as_str()).collect::<Vec<_>>().join(" ");
    assert!(has(&text, "The wrath of Achilles") && has(&text, "Milman Parry"), "{text}");
    assert!(tried.confidence.is_some_and(|c| c >= POORLY) && !tried.poorly, "{:?}", tried.confidence);
    let png = base64::engine::general_purpose::STANDARD.decode(&tried.png).unwrap();
    assert!(png.starts_with(b"\x89PNG"));
    let picture = image::load_from_memory(&png).unwrap();
    assert_eq!((picture.width(), picture.height()), (tried.width, tried.height));
    assert!(tried.width.max(tried.height) <= 1600, "{}×{}", tried.width, tried.height);
    // 150 mm at 300 dots to the inch is 1772 dots, made 1600 wide.
    assert_eq!(tried.width, 1600);
    // The text is found in blocks, laid on the picture as it is shown.
    assert!(!tried.blocks.is_empty());
    for block in &tried.blocks {
        assert!(block.left >= 0.0 && block.left + block.width <= tried.width as f32 + 1.0, "{block:?}");
        assert!(block.top >= 0.0 && block.top + block.height <= tried.height as f32 + 1.0, "{block:?}");
    }
    // Word by word: each with how sure Tesseract was of it, on the picture as
    // it is shown, the first of each paragraph beginning a line, the words
    // counted with those it was unsure of; read well, few are.
    let words: Vec<&text::Word> = tried.paragraphs.iter().flatten().collect();
    assert_eq!(tried.words, words.len());
    assert!(tried.words > 30, "{}", tried.words);
    assert_eq!(tried.unsure, words.iter().filter(|w| is_unsure(w.confidence)).count());
    assert!(tried.unsure * 10 < tried.words, "{} of {} unsure", tried.unsure, tried.words);
    assert!(tried.paragraphs.iter().all(|p| p.first().is_some_and(|w| w.line)), "{:?}", tried.paragraphs);
    assert!(words.iter().filter(|w| w.line).count() >= 3, "a line for each line read");
    for word in &words {
        assert!(word.confidence.is_some_and(|c| (0.0..=100.0).contains(&c)), "{word:?}");
        assert!(word.left >= 0.0 && word.left + word.width <= tried.width as f32 + 1.0, "{word:?}");
        assert!(word.top >= 0.0 && word.top + word.height <= tried.height as f32 + 1.0, "{word:?}");
    }
    // Not joined at hyphens: the word broken at the end of its line stands as read.
    assert!(words.windows(2).any(|w| w[0].text.ends_with('-') && w[1].line), "{text}");

    // A page the file does not have is said to be none.
    let none = try_page(&scan, &kit.tools, &kit.work(), &kit.asked(), 2, &never()).unwrap_err();
    assert_eq!(none.to_string(), tr!("ocr-no-such-page", page = 2, pages = 1));
    // And a language Tesseract has no data for is refused, as in a reading.
    let asked = Asked { languages: vec!["xyz".into()], ..kit.asked() };
    assert!(try_page(&scan, &kit.tools, &kit.work(), &asked, 1, &never()).is_err());
}

/// A picture is tried as its one page: what Tesseract read of it word by
/// word, and the picture made smaller to be shown, the words and blocks on it.
#[test]
fn a_picture_is_tried() {
    use base64::Engine as _;
    let Some(kit) = kit(true) else { return };
    let page = kit.typeset("page.png", PAGE);
    let tried = try_page(&page, &kit.tools, &kit.work(), &kit.asked(), 1, &never()).unwrap();
    assert_eq!((tried.page, tried.label.as_str()), (1, "1"));
    let text = tried.paragraphs.iter().flatten().map(|w| w.text.as_str()).collect::<Vec<_>>().join(" ");
    assert!(has(&text, "The wrath of Achilles") && has(&text, "Milman Parry"), "{text}");
    assert!(tried.words > 30 && tried.unsure * 10 < tried.words, "{} of {}", tried.unsure, tried.words);
    assert!(tried.confidence.is_some_and(|c| c >= POORLY) && !tried.poorly, "{:?}", tried.confidence);
    let png = base64::engine::general_purpose::STANDARD.decode(&tried.png).unwrap();
    let picture = image::load_from_memory(&png).unwrap();
    assert_eq!((picture.width(), picture.height()), (tried.width, tried.height));
    // 150 mm at 300 dots to the inch is 1772 dots, made 1600 wide.
    assert_eq!(tried.width, 1600);
    for word in tried.paragraphs.iter().flatten() {
        assert!(word.left + word.width <= tried.width as f32 + 1.0, "{word:?}");
        assert!(word.top + word.height <= tried.height as f32 + 1.0, "{word:?}");
    }
    assert!(!tried.blocks.is_empty());
    for block in &tried.blocks {
        assert!(block.left + block.width <= tried.width as f32 + 1.0, "{block:?}");
    }
    // In black and white, read all the same.
    let contrast = Asked { contrast: true, ..kit.asked() };
    let tried = try_page(&page, &kit.tools, &kit.work(), &contrast, 1, &never()).unwrap();
    let text = tried.paragraphs.iter().flatten().map(|w| w.text.as_str()).collect::<Vec<_>>().join(" ");
    assert!(has(&text, "Milman Parry"), "{text}");

    // A picture has one page; a drawing is not read.
    let none = try_page(&page, &kit.tools, &kit.work(), &kit.asked(), 2, &never()).unwrap_err();
    assert_eq!(none.to_string(), tr!("ocr-no-such-page", page = 2, pages = 1));
    let svg = kit.path("drawing.svg.png");
    std::fs::write(&svg, br#"<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><text>Hi</text></svg>"#)
        .unwrap();
    let drawing = try_page(&svg, &kit.tools, &kit.work(), &kit.asked(), 1, &never()).unwrap_err();
    assert_eq!(drawing.to_string(), tr!("ocr-drawing"));
}

/// A stretch of pages is read with languages of its own: the second page of
/// an English scan, read as Ancient Greek from page 2 on, is read poorly,
/// and the first, read in English, is read well. A stretch in a language
/// Tesseract has no data for is refused, as the languages of the whole are.
#[test]
fn a_stretch_of_pages_is_read_with_languages_of_its_own() {
    let Some(kit) = kit(true) else { return };
    if !kit.tools.ocr_languages.iter().any(|l| l == "grc") {
        crate::testing::passed_over("Tesseract has no Ancient Greek to read a stretch with");
        return;
    }
    kit.typeset("page.png", PAGE);
    let scan = kit.typeset(
        "two.pdf",
        "#set page(width: 150mm, height: 100mm, margin: 0pt)\n\
         #image(\"page.png\", width: 100%, height: 100%)\n#pagebreak()\n\
         #image(\"page.png\", width: 100%, height: 100%)\n",
    );
    let greek = Stretch { from: 2, languages: vec!["grc".into()], ..Stretch::default() };
    let asked = Asked { stretches: vec![greek.clone()], ..kit.asked() };
    assert_eq!(asked.languages_at(0), ["eng".to_owned()]);
    assert_eq!(asked.languages_at(1), ["grc".to_owned()]);
    assert_eq!(asked.all_languages(), vec!["eng".to_owned(), "grc".to_owned()]);

    let read = read_pdf(&scan, &kit.tools, &kit.work(), &asked, None, &mut nothing, &never()).unwrap();
    assert_eq!(read.pages.len(), 2);
    assert!(!read_poorly(read.pages[0].confidence), "{:?}", read.pages[0].confidence);
    assert_eq!(read.poorly, vec![2]);

    // The page tried is read with the languages of its stretch; English read
    // as Greek, Tesseract is unsure of many of its words.
    let tried = try_page(&scan, &kit.tools, &kit.work(), &asked, 2, &never()).unwrap();
    assert!(tried.poorly, "{:?}", tried.confidence);
    assert!(tried.unsure > 0, "{} of {} unsure", tried.unsure, tried.words);
    let tried = try_page(&scan, &kit.tools, &kit.work(), &asked, 1, &never()).unwrap();
    assert!(!tried.poorly, "{:?}", tried.confidence);

    // Made searchable, the same.
    let made = make_searchable(&scan, &kit.tools, &kit.work(), &asked, &mut nothing, &never()).unwrap();
    assert_eq!(made.poorly, vec![2]);

    let unknown = Asked { stretches: vec![Stretch { languages: vec!["xyz".into()], ..greek }], ..kit.asked() };
    let refused = read_pdf(&scan, &kit.tools, &kit.work(), &unknown, None, &mut nothing, &never()).unwrap_err();
    assert_eq!(refused.to_string(), tr!("ocr-no-language", language = "xyz"));

    // A stretch drawn at fewer dots: its page is drawn so, the other as the
    // whole is; 150 mm at 150 dots to the inch is 886 dots, shown as drawn.
    let coarse = Stretch { from: 2, languages: vec!["eng".into()], dpi: 150, ..Stretch::default() };
    let asked = Asked { stretches: vec![coarse], ..kit.asked() };
    let tried = try_page(&scan, &kit.tools, &kit.work(), &asked, 2, &never()).unwrap();
    assert!(tried.width.abs_diff(886) <= 2, "{}", tried.width);
    let tried = try_page(&scan, &kit.tools, &kit.work(), &asked, 1, &never()).unwrap();
    assert_eq!(tried.width, 1600);
    let read = read_pdf(&scan, &kit.tools, &kit.work(), &asked, None, &mut nothing, &never()).unwrap();
    assert!(read.pages.iter().all(|p| p.read && has(&p.paragraphs.join(" "), "Milman Parry")), "{:?}", read.pages);
}

/// Each stretch is drawn with its own resolution and black and white, as
/// it is read with its own languages and layout; the pages before the first
/// as the whole asks; and as many pages are drawn at once as fit drawn with
/// the most dots any of them takes.
#[test]
fn a_stretch_carries_its_resolution_and_its_black_and_white() {
    let tesseract = Tool { path: "tesseract".into(), version: "5.5".into(), least: None, data: None };
    let tools =
        Tools { tesseract: Some(tesseract), ocr_languages: vec!["eng".into(), "grc".into()], ..Tools::default() };
    let fine = Stretch { from: 2, languages: vec!["grc".into()], dpi: 600, layout: "block".into(), contrast: true };
    let plain = Stretch { from: 4, languages: vec!["eng".into()], ..Stretch::default() };
    let asked = Asked { languages: vec!["eng".into()], dpi: 200, stretches: vec![plain, fine], ..Asked::default() };
    let reader = ready(&tools, &asked).unwrap();
    assert_eq!(reader.quality_at(0), Quality { dpi: 200, contrast: false });
    assert_eq!(reader.quality_at(1), Quality { dpi: 600, contrast: true });
    assert_eq!(reader.quality_at(2).dpi, 600);
    assert_eq!(reader.quality_at(3), Quality { dpi: 0, contrast: false }, "300 dots, in grey");
    assert_eq!(reader.with_at(1), &tesseract::With { languages: vec!["grc".into()], psm: tesseract::psm_of("block") });
    assert_eq!(reader.with_at(5).languages, ["eng"]);
    assert_eq!(reader.finest(&[0, 3]).dots(), 300.0);
    assert_eq!(reader.finest(&[0, 1, 3]).dpi, 600);
    assert_eq!(reader.finest(&[]), reader.quality);
    // A stretch's language that Tesseract has no data for is refused, naming it.
    let unknown =
        Asked { stretches: vec![Stretch { from: 3, languages: vec!["xyz".into()], ..Stretch::default() }], ..asked };
    let refused = ready(&tools, &unknown).err().expect("refused");
    assert_eq!(refused.to_string(), tr!("ocr-no-language", language = "xyz"));
}

#[test]
fn the_top_of_an_outline_offers_places_to_begin_a_stretch() {
    let entry = |title: &str, page: Option<usize>, depth: u8| shape::OutlineEntry { title: title.into(), page, depth };
    let outline = vec![
        entry("Preface", Some(5), 0),
        entry("1. The poem", Some(9), 1),
        entry("Part One ", Some(12), 0),
        entry("Lost", None, 0),
        entry("Part Two", Some(80), 0),
    ];
    assert_eq!(
        outline_parts(&outline),
        vec![
            OutlinePart { title: "Preface".into(), page: 5 },
            OutlinePart { title: "Part One".into(), page: 12 },
            OutlinePart { title: "Part Two".into(), page: 80 },
        ]
    );
    assert!(outline_parts(&[]).is_empty());
}

/// A PDF of pages of these sizes, in points, each with a black square near
/// its top left: made here, with nothing installed.
fn pages_of_sizes(sizes: &[(i64, i64)]) -> Vec<u8> {
    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let mut kids: Vec<Object> = Vec::new();
    for (width, height) in sizes {
        let square = format!("0 g 20 {} 100 100 re f\n", height - 120);
        let content = doc.add_object(lopdf::Stream::new(dictionary! {}, square.into_bytes()));
        let page = doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => pages_id,
            "Contents" => content,
            "MediaBox" => vec![0.into(), 0.into(), (*width).into(), (*height).into()],
        });
        kids.push(page.into());
    }
    let count = kids.len() as i64;
    doc.objects
        .insert(pages_id, Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => kids, "Count" => count }));
    let catalog = doc.add_object(dictionary! { "Type" => "Catalog", "Pages" => pages_id });
    doc.trailer.set("Root", catalog);
    let mut out = Vec::new();
    doc.save_to(&mut out).unwrap();
    out
}

/// Small pictures of the pages, for the strip of pages: each a PNG in grey
/// as wide as asked, whatever the size of its page, as many as the file has
/// from where they are asked for.
#[test]
fn the_pages_are_drawn_small_for_the_strip() {
    use base64::Engine as _;
    let tmp = tempfile::tempdir().unwrap();
    let pdf = tmp.path().join("three.pdf");
    // A4 upright, A4 on its side, A5.
    std::fs::write(&pdf, pages_of_sizes(&[(595, 842), (842, 595), (420, 595)])).unwrap();
    let work = tmp.path().join("work");
    let drawn = |from, count| pages_pictures(&pdf, &Tools::default(), &work, from, count, 120, &never()).unwrap();
    let numbers = |pictures: &[(usize, std::result::Result<String, String>)]| -> Vec<usize> {
        pictures.iter().map(|(index, _)| *index).collect()
    };

    let pictures = drawn(0, 40);
    assert_eq!(numbers(&pictures), [0, 1, 2]);
    let sizes: Vec<(u32, u32)> = pictures
        .iter()
        .map(|(index, picture)| {
            let png = base64::engine::general_purpose::STANDARD.decode(picture.as_ref().unwrap()).unwrap();
            assert!(png.starts_with(b"\x89PNG\r\n\x1a\n"), "page {index} is a PNG");
            let picture = image::load_from_memory(&png).unwrap();
            assert_eq!(picture.color(), image::ColorType::L8, "page {index} is grey");
            let grey = picture.into_luma8();
            assert!(grey.get_pixel(12, 12).0[0] < 128, "page {index} has its square");
            assert!(grey.get_pixel(110, 80).0[0] > 200, "page {index} is white elsewhere");
            grey.dimensions()
        })
        .collect();
    assert_eq!(sizes, [(120, 170), (120, 85), (120, 170)]);

    // From the second page, as many as there are; past the last, none.
    assert_eq!(numbers(&drawn(1, 40)), [1, 2]);
    assert_eq!(numbers(&drawn(0, 1)), [0]);
    assert!(drawn(3, 40).is_empty());
    // Stopped, it says so.
    let stopped = pages_pictures(&pdf, &Tools::default(), &work, 0, 40, 120, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(stopped.kind(), tools::STOPPED);
    // What is not a PDF is not drawn.
    let text = tmp.path().join("text.pdf");
    std::fs::write(&text, "no PDF").unwrap();
    assert!(pages_pictures(&text, &Tools::default(), &work, 0, 40, 120, &never()).is_err());
}

/// A PDF whose own text has the long s (ſ), as editions in Gothic type and
/// old books have, is taken with s, in what is seen before and what is read.
#[test]
fn the_long_s_of_a_pdf_is_taken_as_s() {
    let Some(kit) = kit(false) else { return };
    let pdf = kit.typeset("old.pdf", &PAGE.replace("subject of the Iliad", "ſubject of the Iliad, ogſaa ſamme"));
    let looked = look(&pdf, &kit.tools).unwrap();
    let sample = looked.sample.expect("the PDF has text").lines.join(" ");
    assert!(has(&sample, "subject of the Iliad, ogsaa samme") && !sample.contains('ſ'), "{sample}");
    let read = read_pdf(&pdf, &kit.tools, &kit.work(), &Asked::default(), None, &mut nothing, &never()).unwrap();
    let text = read.pages[0].paragraphs.join(" ");
    assert!(has(&text, "ogsaa samme") && !text.contains('ſ'), "{text}");
}
