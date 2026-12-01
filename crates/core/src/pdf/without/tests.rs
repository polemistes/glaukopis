//! What a PDF holds, and a copy of it without what is chosen: tried on PDFs
//! made in the test with lopdf, a few pages each, every kind in them.

use std::collections::HashMap;

use lopdf::{StringFormat, dictionary};

use super::*;
use crate::pdf::holds::{Holds, holds_here};

/// The size of a page, in points.
pub(crate) const PAGE: (f32, f32) = (300.0, 400.0);

fn packed(data: &[u8]) -> Vec<u8> {
    let mut packer = flate2::write::ZlibEncoder::new(Vec::new(), flate2::Compression::default());
    packer.write_all(data).unwrap();
    packer.finish().unwrap()
}

pub(crate) fn text(s: &str) -> Object {
    Object::String(s.as_bytes().to_vec(), StringFormat::Literal)
}

pub(crate) fn rect(a: f32, b: f32, c: f32, d: f32) -> Object {
    Object::Array(vec![a.into(), b.into(), c.into(), d.into()])
}

/// A PDF being made, page by page.
pub(crate) struct Book {
    pub(crate) doc: Document,
    pages: ObjectId,
    kids: Vec<Object>,
    font: ObjectId,
    /// The picture drawn small on the pages, where there is one.
    stamp: Option<ObjectId>,
}

impl Book {
    pub(crate) fn new() -> Book {
        let mut doc = Document::with_version("1.7");
        let pages = doc.new_object_id();
        let font = doc.add_object(dictionary! { "Type" => "Font", "Subtype" => "Type1", "BaseFont" => "Helvetica" });
        Book { doc, pages, kids: Vec::new(), font, stamp: None }
    }

    /// A small picture of colours, 24 by 8, packed with Flate.
    fn stamp(&mut self) -> ObjectId {
        let rgb: Vec<u8> = (0..24 * 8).flat_map(|i| [(i * 5 % 256) as u8, 40, (255 - i % 256) as u8]).collect();
        self.doc.add_object(Stream::new(
            dictionary! {
                "Type" => "XObject", "Subtype" => "Image", "Width" => 24, "Height" => 8,
                "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8, "Filter" => "FlateDecode",
            },
            packed(&rgb),
        ))
    }

    /// A grey picture of 8 by 8 that differs from page to page, drawn over the whole page as a scan is.
    fn scan(&mut self, n: usize) -> ObjectId {
        let grey: Vec<u8> = (0..64).map(|i| 200 + ((i * 7 + n * 13) % 50) as u8).collect();
        self.doc.add_object(Stream::new(
            dictionary! {
                "Type" => "XObject", "Subtype" => "Image", "Width" => 8, "Height" => 8,
                "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8, "Filter" => "FlateDecode",
            },
            packed(&grey),
        ))
    }

    /// A page: a scan under it, its words, and what else is asked.
    pub(crate) fn page(&mut self, n: usize, unseen: bool, stamp_at: Option<(f32, f32)>) -> ObjectId {
        let scan = self.scan(n);
        let mut content = format!(
            "q {} 0 0 {} 0 0 cm /Scan Do Q\nBT /F1 18 Tf 40 300 Td (Page {n} of the book) Tj ET\n",
            PAGE.0, PAGE.1
        );
        if unseen {
            content.push_str(&format!("BT 3 Tr /F1 10 Tf 40 200 Td (hidden words {n}) Tj ET\n"));
        }
        let mut xobjects = dictionary! { "Scan" => scan };
        if let Some((width, height)) = stamp_at {
            let stamp = match self.stamp {
                Some(stamp) => stamp,
                None => {
                    let stamp = self.stamp();
                    self.stamp = Some(stamp);
                    stamp
                }
            };
            xobjects.set("Stamp", stamp);
            content.push_str(&format!("q {width} 0 0 {height} 200 20 cm /Stamp Do Q\n"));
        }
        let contents = self.doc.add_object(Stream::new(dictionary! {}, content.into_bytes()));
        let page = self.doc.add_object(dictionary! {
            "Type" => "Page",
            "Parent" => self.pages,
            "MediaBox" => rect(0.0, 0.0, PAGE.0, PAGE.1),
            "Resources" => dictionary! { "Font" => dictionary! { "F1" => self.font }, "XObject" => xobjects },
            "Contents" => contents,
        });
        self.kids.push(page.into());
        page
    }

    pub(crate) fn page_ids(&self) -> Vec<ObjectId> {
        self.kids.iter().map(|k| k.as_reference().unwrap()).collect()
    }

    pub(crate) fn annotate(&mut self, page: ObjectId, annotation: Object) {
        let page = self.doc.get_dictionary_mut(page).unwrap();
        let mut list = page.get(b"Annots").ok().and_then(|a| a.as_array().ok()).cloned().unwrap_or_default();
        list.push(annotation);
        page.set("Annots", list);
    }

    pub(crate) fn finish(mut self, catalog: Dictionary) -> Vec<u8> {
        let count = self.kids.len() as i64;
        self.doc.objects.insert(
            self.pages,
            Object::Dictionary(dictionary! { "Type" => "Pages", "Kids" => self.kids, "Count" => count }),
        );
        let mut catalog = catalog;
        catalog.set("Type", "Catalog");
        catalog.set("Pages", self.pages);
        let catalog = self.doc.add_object(catalog);
        self.doc.trailer.set("Root", catalog);
        let mut out = Vec::new();
        self.doc.save_to(&mut out).unwrap();
        out
    }
}

/// A book of four pages that holds every kind there is, with page labels
/// and a structure for a screen reader besides, which are never touched.
pub(crate) fn book_of_everything() -> Vec<u8> {
    let mut book = Book::new();
    for n in 1..=4 {
        book.page(n, true, Some((60.0, 20.0)));
    }
    let pages = book.page_ids();
    let first = pages[0];

    // Comments and markings: a note with its pop-up, and a highlight.
    let note = book.doc.new_object_id();
    let popup = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "Popup", "Rect" => rect(150.0, 150.0, 250.0, 220.0), "Parent" => note,
    });
    book.doc.objects.insert(
        note,
        Object::Dictionary(dictionary! {
            "Type" => "Annot", "Subtype" => "Text", "Rect" => rect(10.0, 10.0, 30.0, 30.0),
            "Contents" => text("A note of the reader's"), "Popup" => popup,
        }),
    );
    let highlight = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "Highlight", "Rect" => rect(40.0, 295.0, 200.0, 320.0),
        "QuadPoints" => vec![40.into(), 320.into(), 200.into(), 320.into(), 40.into(), 295.into(), 200.into(), 295.into()],
    });
    // A link, drawn without a border.
    let link = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "Link", "Rect" => rect(40.0, 290.0, 200.0, 320.0),
        "Border" => vec![0.into(), 0.into(), 0.into()],
        "A" => dictionary! { "S" => "URI", "URI" => text("https://example.org/") },
    });
    // A file attached to the page, and one to the document.
    let held =
        book.doc.add_object(Stream::new(dictionary! { "Type" => "EmbeddedFile" }, b"the notes, as a file".repeat(40)));
    let spec = book.doc.add_object(dictionary! {
        "Type" => "Filespec", "F" => text("notes.txt"), "EF" => dictionary! { "F" => held },
    });
    let attached = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "FileAttachment", "Rect" => rect(270.0, 370.0, 290.0, 390.0), "FS" => spec,
    });
    let other = book.doc.add_object(Stream::new(dictionary! { "Type" => "EmbeddedFile" }, b"another file".repeat(60)));
    let other_spec = book.doc.add_object(dictionary! {
        "Type" => "Filespec", "F" => text("data.csv"), "EF" => dictionary! { "F" => other },
    });
    // A field of a form, filled in, which is its own widget.
    let field = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "Widget", "FT" => "Tx", "T" => text("name"), "V" => text("Pallas"),
        "Rect" => rect(40.0, 100.0, 200.0, 120.0), "P" => first,
    });
    // Scripts: one by name, one on opening, one when the page is opened.
    let script = book.doc.add_object(dictionary! { "S" => "JavaScript", "JS" => text("app.alert('hello');") });
    for annotation in [note, popup, highlight, link, attached, field] {
        book.annotate(first, annotation.into());
    }
    for (n, page) in pages.iter().enumerate() {
        let thumb = book.doc.add_object(Stream::new(
            dictionary! { "Width" => 4, "Height" => 4, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8 },
            vec![(n * 40) as u8; 16],
        ));
        let page = book.doc.get_dictionary_mut(*page).unwrap();
        page.set("Thumb", thumb);
        page.set("PieceInfo", dictionary! { "Illustrator" => dictionary! { "Private" => text(&"x".repeat(300)) } });
        page.set("LastModified", text("D:20101010"));
    }
    book.doc.get_dictionary_mut(first).unwrap().set("AA", dictionary! { "O" => script });
    // The outline: two chapters, the first with a section.
    let outline = book.doc.new_object_id();
    let (one, two, section) = (book.doc.new_object_id(), book.doc.new_object_id(), book.doc.new_object_id());
    let destination = |page: ObjectId| Object::Array(vec![page.into(), "Fit".into()]);
    book.doc.objects.insert(
        section,
        Object::Dictionary(dictionary! { "Title" => text("1.1"), "Parent" => one, "Dest" => destination(pages[1]) }),
    );
    book.doc.objects.insert(one, Object::Dictionary(dictionary! { "Title" => text("One"), "Parent" => outline, "Next" => two, "First" => section, "Last" => section, "Count" => 1, "Dest" => destination(first) }));
    book.doc.objects.insert(
        two,
        Object::Dictionary(
            dictionary! { "Title" => text("Two"), "Parent" => outline, "Prev" => one, "Dest" => destination(pages[2]) },
        ),
    );
    book.doc.objects.insert(
        outline,
        Object::Dictionary(dictionary! { "Type" => "Outlines", "First" => one, "Last" => two, "Count" => 3 }),
    );
    // What the file says of itself.
    let info = book.doc.add_object(dictionary! { "Title" => text("The book"), "Producer" => text("A program") });
    book.doc.trailer.set("Info", info);
    let xmp = book.doc.add_object(Stream::new(
        dictionary! { "Type" => "Metadata", "Subtype" => "XML" },
        b"<?xpacket begin=''?><x:xmpmeta xmlns:x='adobe:ns:meta/'/><?xpacket end='w'?>".to_vec(),
    ));
    // The structure a screen reader reads, and the labels of the pages.
    let structure = book.doc.add_object(dictionary! { "Type" => "StructTreeRoot", "K" => Object::Array(vec![]) });
    let catalog = dictionary! {
        "Outlines" => outline,
        "PageMode" => "UseOutlines",
        "OpenAction" => dictionary! { "S" => "JavaScript", "JS" => text("this.print();") },
        "Names" => dictionary! {
            "JavaScript" => dictionary! { "Names" => vec![text("hello"), script.into()] },
            "EmbeddedFiles" => dictionary! { "Names" => vec![text("data.csv"), other_spec.into()] },
        },
        "AcroForm" => dictionary! { "Fields" => vec![field.into()] },
        "Metadata" => xmp,
        "PieceInfo" => dictionary! { "Program" => dictionary! { "Private" => text("left here") } },
        "StructTreeRoot" => structure,
        "MarkInfo" => dictionary! { "Marked" => true },
        "PageLabels" => dictionary! { "Nums" => vec![
            0.into(), dictionary! { "S" => "r" }.into(),
            1.into(), dictionary! { "S" => "D" }.into(),
        ] },
    };
    book.finish(catalog)
}

/// A folder with a PDF in it, and where its copy is written.
struct Kit {
    dir: tempfile::TempDir,
}

impl Kit {
    fn with(pdf: &[u8]) -> Kit {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("in.pdf"), pdf).unwrap();
        Kit { dir }
    }

    fn input(&self) -> PathBuf {
        self.dir.path().join("in.pdf")
    }

    fn holds(&self) -> Result<Holds> {
        holds_here(&self.input(), &AtomicBool::new(false))
    }

    /// The copy without what is chosen, as bytes.
    fn copy(&self, chosen: &Chosen) -> (Vec<u8>, Made) {
        let out = self.dir.path().join("out.pdf");
        let made = copy_here(&self.input(), chosen, &out, &mut |_| {}, &AtomicBool::new(false)).unwrap();
        (std::fs::read(&out).unwrap(), made)
    }
}

fn holds_of(pdf: &[u8]) -> Holds {
    Kit::with(pdf).holds().unwrap()
}

fn without(kinds: &[Kind]) -> Chosen {
    Chosen { kinds: kinds.to_vec(), pictures: Vec::new() }
}

/// What a file holds, kind by kind: how many.
fn counts(holds: &Holds) -> HashMap<Kind, usize> {
    holds.kinds.iter().map(|held| (held.kind, held.count)).collect()
}

/// The words of every page, a line each, as the application reads them.
fn words_of(pdf: &[u8]) -> Vec<Vec<String>> {
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("read.pdf");
    std::fs::write(&path, pdf).unwrap();
    let layer = crate::ocr::layer::read_here(&path).unwrap();
    layer.pages.iter().map(|p| p.iter().flatten().map(|l| l.text.clone()).collect()).collect()
}

fn labels_of(pdf: &[u8]) -> Vec<String> {
    let doc = Document::load_mem(pdf).unwrap();
    crate::ocr::layer::labels(&doc, doc.get_pages().len())
}

/// Every page drawn by hayro, 400 dots wide, in colour.
fn drawn(pdf: &[u8]) -> Vec<image::RgbImage> {
    let pdf = hayro::hayro_syntax::Pdf::new(pdf.to_vec()).unwrap();
    (0..pdf.pages().len()).map(|n| crate::ocr::drawing::draw_wide_with_hayro(&pdf, n, 400).unwrap()).collect()
}

// ---------------------------------------------------------------------------
// What a file holds
// ---------------------------------------------------------------------------

#[test]
fn each_kind_a_file_holds_is_counted_and_weighed_in_the_order_they_are_listed() {
    let pdf = book_of_everything();
    let holds = holds_of(&pdf);
    assert_eq!(holds.before, pdf.len() as u64);
    assert_eq!(holds.pages, 4);
    let order: Vec<Kind> = holds.kinds.iter().map(|h| h.kind).collect();
    assert_eq!(order, Kind::ALL.to_vec());
    let expected = HashMap::from([
        (Kind::Comments, 2),
        (Kind::Repeated, 1),
        (Kind::Links, 1),
        (Kind::Bookmarks, 3),
        (Kind::Attached, 2),
        (Kind::Forms, 1),
        (Kind::Scripts, 3),
        (Kind::Thumbnails, 4),
        (Kind::About, 2),
        (Kind::Programs, 5),
        (Kind::Unseen, 4),
    ]);
    assert_eq!(counts(&holds), expected);
    for held in &holds.kinds {
        assert!(held.bytes > 0, "{held:?}");
        assert_eq!(held.ticked, matches!(held.kind, Kind::Scripts | Kind::Thumbnails | Kind::Programs), "{held:?}");
    }
    // The attached files weigh at least what they hold.
    let attached = holds.kinds.iter().find(|h| h.kind == Kind::Attached).unwrap();
    assert!(attached.bytes > 800 + 720, "{attached:?}");
    assert!(holds.filled);
    assert!(!holds.signed);
    let picture = &holds.repeated[0];
    assert_eq!((picture.pages, picture.width, picture.height), (4, 24, 8));
    assert!(picture.bytes > 0);
    let png =
        base64::Engine::decode(&base64::engine::general_purpose::STANDARD, picture.picture.as_ref().unwrap()).unwrap();
    let shown = image::load_from_memory(&png).unwrap();
    assert!(
        shown.width() <= 240 && shown.height() <= 96 && shown.width() >= 24,
        "{}×{}",
        shown.width(),
        shown.height()
    );
}

#[test]
fn a_file_that_holds_nothing_of_the_kinds_lists_none() {
    let mut book = Book::new();
    for n in 1..=2 {
        book.page(n, false, None);
    }
    let holds = holds_of(&book.finish(Dictionary::new()));
    assert_eq!(holds.kinds, Vec::new());
    assert!(holds.repeated.is_empty());
    assert!(!holds.signed && !holds.filled);
}

#[test]
fn a_signed_file_is_said_to_be_signed() {
    let mut book = Book::new();
    let page = book.page(1, false, None);
    let signature = book.doc.add_object(dictionary! {
        "Type" => "Sig", "Filter" => "Adobe.PPKLite", "Contents" => Object::String(vec![0; 64], StringFormat::Hexadecimal),
    });
    let field = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "Widget", "FT" => "Sig", "T" => text("signature"), "V" => signature,
        "Rect" => rect(0.0, 0.0, 0.0, 0.0), "P" => page,
    });
    book.annotate(page, field.into());
    let holds = holds_of(
        &book.finish(dictionary! { "AcroForm" => dictionary! { "Fields" => vec![field.into()], "SigFlags" => 3 } }),
    );
    assert!(holds.signed);
    assert!(!holds.filled, "a signature is not what was filled in");
}

// ---------------------------------------------------------------------------
// Pictures repeated
// ---------------------------------------------------------------------------

/// A book of `pages` pages, the stamp drawn at `size` on those in `on` (counted from one).
fn stamped(pages: usize, on: &[usize], size: (f32, f32)) -> Vec<u8> {
    let mut book = Book::new();
    for n in 1..=pages {
        book.page(n, false, on.contains(&n).then_some(size));
    }
    book.finish(Dictionary::new())
}

#[test]
fn a_picture_is_repeated_on_half_the_pages_and_three_at_the_least_each_time_small() {
    let found = |pdf: Vec<u8>| holds_of(&pdf).repeated.len();
    assert_eq!(found(stamped(4, &[1, 2, 3, 4], (60.0, 20.0))), 1);
    assert_eq!(found(stamped(6, &[1, 3, 5], (60.0, 20.0))), 1, "half the pages");
    assert_eq!(found(stamped(7, &[1, 3, 5], (60.0, 20.0))), 0, "less than half");
    assert_eq!(found(stamped(2, &[1, 2], (60.0, 20.0))), 0, "fewer than three");
    // A quarter of a page of 300 by 400 is 30 000 square points.
    assert_eq!(found(stamped(4, &[1, 2, 3, 4], (150.0, 190.0))), 1, "a little less than a quarter");
    assert_eq!(found(stamped(4, &[1, 2, 3, 4], (150.0, 210.0))), 0, "more than a quarter");
    // A scan drawn over each page, of other bytes on each, is no picture repeated.
    assert!(holds_of(&stamped(4, &[], (0.0, 0.0))).repeated.is_empty());
}

#[test]
fn images_of_the_same_bytes_are_one_picture() {
    let mut book = Book::new();
    for n in 1..=4 {
        book.page(n, false, Some((60.0, 20.0)));
        // Each page its own copy of the stamp, as some programs write it.
        book.stamp = None;
    }
    let pdf = book.finish(Dictionary::new());
    let holds = holds_of(&pdf);
    assert_eq!(holds.repeated.len(), 1);
    assert_eq!(holds.repeated[0].pages, 4);
    let kit = Kit::with(&pdf);
    let (copy, _) = kit.copy(&Chosen { kinds: vec![], pictures: vec![holds.repeated[0].key.clone()] });
    assert!(holds_of(&copy).repeated.is_empty());
    let doc = Document::load_mem(&copy).unwrap();
    let images =
        doc.objects.values().filter(|o| o.as_stream().is_ok_and(|s| name_of(&s.dict, b"Subtype") == b"Image")).count();
    assert_eq!(images, 4, "the four scans, and none of the stamps");
}

#[test]
fn a_stencil_repeated_is_shown_as_its_picture() {
    let mut book = Book::new();
    let bits: Vec<u8> = (0..16 * 4).map(|i| if i % 3 == 0 { 0xF0 } else { 0x0F }).collect();
    let stencil = book.doc.add_object(Stream::new(
        dictionary! { "Type" => "XObject", "Subtype" => "Image", "Width" => 128, "Height" => 4, "ImageMask" => true, "BitsPerComponent" => 1 },
        bits,
    ));
    book.stamp = Some(stencil);
    for n in 1..=3 {
        book.page(n, false, Some((64.0, 2.0)));
    }
    let holds = holds_of(&book.finish(Dictionary::new()));
    assert_eq!(holds.repeated.len(), 1);
    assert!(holds.repeated[0].picture.is_some());
}

#[test]
fn a_jpeg_repeated_is_shown_as_its_picture_and_one_with_a_mask_too() {
    let picture = image::RgbImage::from_fn(300, 60, |x, y| image::Rgb([(x % 256) as u8, (y * 4) as u8, 90]));
    let mut jpeg = Vec::new();
    image::codecs::jpeg::JpegEncoder::new_with_quality(&mut jpeg, 80).encode_image(&picture).unwrap();
    for masked in [false, true] {
        let mut book = Book::new();
        let mut dict = dictionary! {
            "Type" => "XObject", "Subtype" => "Image", "Width" => 300, "Height" => 60,
            "ColorSpace" => "DeviceRGB", "BitsPerComponent" => 8,
            "Filter" => vec![Object::Name(b"DCTDecode".to_vec())],
        };
        if masked {
            let mask = book.doc.add_object(Stream::new(
                dictionary! { "Type" => "XObject", "Subtype" => "Image", "Width" => 1, "Height" => 1, "ColorSpace" => "DeviceGray", "BitsPerComponent" => 8 },
                vec![255],
            ));
            dict.set("SMask", mask);
        }
        book.stamp = Some(book.doc.add_object(Stream::new(dict, jpeg.clone())));
        for n in 1..=3 {
            book.page(n, false, Some((100.0, 20.0)));
        }
        let holds = holds_of(&book.finish(Dictionary::new()));
        assert_eq!(holds.repeated.len(), 1, "masked: {masked}");
        let png = base64::Engine::decode(
            &base64::engine::general_purpose::STANDARD,
            holds.repeated[0].picture.as_ref().expect("a picture"),
        )
        .unwrap();
        let shown = image::load_from_memory(&png).unwrap();
        assert_eq!((shown.width(), shown.height()), (240, 48), "masked: {masked}");
    }
}

// ---------------------------------------------------------------------------
// The copy
// ---------------------------------------------------------------------------

#[test]
fn each_kind_is_gone_in_a_copy_without_it_and_everything_else_is_as_it_was() {
    let pdf = book_of_everything();
    let kit = Kit::with(&pdf);
    let all = counts(&kit.holds().unwrap());
    let words = words_of(&pdf);
    assert!(words[0].iter().any(|l| l.contains("Page 1 of the book")), "{words:?}");
    assert!(words[0].iter().any(|l| l.contains("hidden words 1")), "{words:?}");
    let labels = labels_of(&pdf);
    assert_eq!(labels, vec!["i", "1", "2", "3"]);
    let (plain, _) = kit.copy(&Chosen::default());

    for kind in Kind::ALL {
        let (copy, made) = kit.copy(&without(&[kind]));
        assert_eq!(made.after, copy.len() as u64);
        let now = counts(&holds_of(&copy));
        let mut expected = all.clone();
        expected.remove(&kind);
        assert_eq!(now, expected, "without {kind:?}");
        assert!(copy.len() < plain.len(), "without {kind:?}: {} of {}", copy.len(), plain.len());

        // The pages, their labels, their text and the structure for a screen reader stay.
        let doc = Document::load_mem(&copy).unwrap();
        assert_eq!(doc.get_pages().len(), 4);
        assert_eq!(labels_of(&copy), labels, "without {kind:?}");
        let catalog = doc.catalog().unwrap();
        assert!(catalog.has(b"StructTreeRoot") && catalog.has(b"MarkInfo"), "without {kind:?}");
        let read = words_of(&copy);
        if kind == Kind::Unseen {
            let seen: Vec<Vec<String>> =
                words.iter().map(|p| p.iter().filter(|l| !l.contains("hidden")).cloned().collect()).collect();
            assert_eq!(read, seen);
        } else {
            assert_eq!(read, words, "without {kind:?}");
        }
    }
    // Without everything at once.
    let (bare, _) = kit.copy(&without(&Kind::ALL));
    assert_eq!(holds_of(&bare).kinds, Vec::new());
    assert_eq!(Document::load_mem(&bare).unwrap().get_pages().len(), 4);
}

#[test]
fn what_cannot_be_seen_taken_out_leaves_every_page_the_same_dot_for_dot() {
    let pdf = book_of_everything();
    let kit = Kit::with(&pdf);
    let before = drawn(&pdf);
    assert_eq!(before.len(), 4);
    let unseen =
        [Kind::Links, Kind::Bookmarks, Kind::Scripts, Kind::Thumbnails, Kind::About, Kind::Programs, Kind::Unseen];
    for chosen in [Chosen::default(), without(&unseen)].into_iter().chain(unseen.iter().map(|kind| without(&[*kind]))) {
        let (copy, _) = kit.copy(&chosen);
        let after = drawn(&copy);
        assert_eq!(after.len(), before.len());
        for (n, (a, b)) in before.iter().zip(&after).enumerate() {
            assert!(a == b, "page {} differs without {:?}", n + 1, chosen.kinds);
        }
    }
    // A picture repeated taken out is seen to be gone: where it was is the scan alone.
    let (copy, _) = kit.copy(&without(&[Kind::Repeated]));
    let after = drawn(&copy);
    assert!(before[0] != after[0]);
}

#[test]
fn whatever_is_chosen_what_nothing_refers_to_goes_streams_of_the_same_bytes_become_one_and_all_is_packed() {
    let mut book = Book::new();
    for n in 1..=2 {
        book.page(n, false, None);
    }
    // A large stream nothing refers to, a picture stored twice, and content stored unpacked.
    book.doc.add_object(Stream::new(dictionary! {}, vec![7u8; 50_000]));
    let first = book.page_ids()[0];
    book.doc.add_page_contents(first, b"q 1 0 0 1 0 0 cm Q\n".repeat(200)).unwrap();
    let twice: Vec<ObjectId> = (0..2).map(|_| book.stamp()).collect();
    for (page, picture) in book.page_ids().into_iter().zip(&twice) {
        let page = book.doc.get_dictionary_mut(page).unwrap();
        let resources = page.get_mut(b"Resources").unwrap().as_dict_mut().unwrap();
        resources.get_mut(b"XObject").unwrap().as_dict_mut().unwrap().set("Logo", *picture);
    }
    let pdf = book.finish(Dictionary::new());
    let holds = holds_of(&pdf);
    assert!(holds.always > 50_000, "{}", holds.always);
    let (copy, made) = Kit::with(&pdf).copy(&Chosen::default());
    assert!(made.after + 49_000 < made.before, "{made:?}");
    let doc = Document::load_mem(&copy).unwrap();
    let stamps: Vec<&Stream> = doc
        .objects
        .values()
        .filter_map(|o| o.as_stream().ok())
        .filter(|s| s.dict.get(b"Width").and_then(Object::as_i64).ok() == Some(24))
        .collect();
    assert_eq!(stamps.len(), 1, "the picture stored twice is stored once");
    // What was stored unpacked is packed, where that makes it smaller.
    let unpacked = doc
        .objects
        .values()
        .filter(|o| !bookkeeping(o))
        .filter_map(|o| o.as_stream().ok())
        .filter(|s| !s.dict.has(b"Filter"));
    assert!(
        unpacked.clone().all(|s| s.content.len() < 200),
        "{:?}",
        unpacked.map(|s| s.content.len()).collect::<Vec<_>>()
    );
    assert_eq!(words_of(&copy), words_of(&pdf));
}

#[test]
fn a_damaged_file_gives_an_error_and_no_panic() {
    let good = book_of_everything();
    for bytes in [b"this is not a PDF".to_vec(), good[..good.len() / 2].to_vec(), Vec::new(), vec![0u8; 4000]] {
        let kit = Kit::with(&bytes);
        assert!(kit.holds().is_err(), "a damaged file was taken for a PDF");
        let out = kit.dir.path().join("out.pdf");
        assert!(copy_here(&kit.input(), &Chosen::default(), &out, &mut |_| {}, &AtomicBool::new(false)).is_err());
    }
}

#[test]
fn a_locked_file_is_refused() {
    let mut book = Book::new();
    book.page(1, false, None);
    let encrypt = book.doc.add_object(dictionary! { "Filter" => "Standard", "V" => 99, "R" => 99 });
    book.doc.trailer.set("Encrypt", encrypt);
    let kit = Kit::with(&book.finish(Dictionary::new()));
    let err = kit.holds().unwrap_err();
    assert!(["locked", "invalid"].contains(&err.kind()), "{err}");
}

#[test]
fn the_copy_tells_page_by_page_and_a_stop_ends_it() {
    let kit = Kit::with(&book_of_everything());
    let out = kit.dir.path().join("out.pdf");
    let mut told = Vec::new();
    copy_here(
        &kit.input(),
        &without(&[Kind::Unseen]),
        &out,
        &mut |p| told.push((p.done, p.total)),
        &AtomicBool::new(false),
    )
    .unwrap();
    assert_eq!(told, vec![(1, 4), (2, 4), (3, 4), (4, 4)]);
    let err = copy_here(&kit.input(), &Chosen::default(), &out, &mut |_| {}, &AtomicBool::new(true)).unwrap_err();
    assert_eq!(err.kind(), "stopped");
}

// ---------------------------------------------------------------------------
// The content written anew
// ---------------------------------------------------------------------------

fn names(list: &[&str]) -> HashSet<Vec<u8>> {
    list.iter().map(|n| n.as_bytes().to_vec()).collect()
}

fn said(content: &[u8]) -> String {
    String::from_utf8_lossy(content).into_owned()
}

#[test]
fn unseen_text_goes_unless_text_that_is_seen_follows_it_on_its_line() {
    let content =
        b"BT /F1 10 Tf 3 Tr 10 10 Td (stays) Tj 0 Tr (seen) Tj ET\nBT 3 Tr 10 50 Td (goes) Tj [(goes too)] TJ ET";
    let (out, taken) = rewritten(content, true, &HashSet::new()).unwrap();
    let out = said(&out);
    assert_eq!(taken, 2, "{out}");
    assert!(out.contains("(stays)") && out.contains("(seen)"), "{out}");
    assert!(!out.contains("goes"), "{out}");
    // Unseen text in a mode that clips is kept: taking it would change what is seen.
    let (_, taken) = rewritten(b"BT 7 Tr 10 10 Td (clips) Tj ET", true, &HashSet::new()).unwrap();
    assert_eq!(taken, 0);
    // The mode is restored with Q.
    let (out, _) = rewritten(b"q 3 Tr Q BT 10 10 Td (seen) Tj ET", true, &HashSet::new()).unwrap();
    assert!(said(&out).contains("(seen)"));
}

#[test]
fn a_quote_of_unseen_text_leaves_the_line_set() {
    let (out, taken) = rewritten(b"BT 3 Tr 12 TL 10 10 Td (a) ' 2 1 (b) \" ET", true, &HashSet::new()).unwrap();
    let out = said(&out);
    assert_eq!(taken, 2);
    assert!(!out.contains("(a)") && !out.contains("(b)"), "{out}");
    assert_eq!(out.matches("T*").count(), 2, "{out}");
    assert!(out.contains("2 Tw") && out.contains("1 Tc"), "{out}");
}

#[test]
fn a_picture_drawn_goes_with_the_q_about_it_where_that_holds_nothing_else() {
    let content = b"q 60 0 0 20 200 20 cm /Stamp Do Q q 1 0 0 1 0 0 cm /Keep Do Q q 0 g 0 0 10 10 re f /Stamp Do Q";
    let (out, taken) = rewritten(content, false, &names(&["Stamp"])).unwrap();
    let out = said(&out);
    assert_eq!(taken, 2);
    assert!(!out.contains("Stamp"), "{out}");
    assert!(!out.contains("200 20 cm"), "{out}");
    assert!(out.contains("/Keep Do"), "{out}");
    assert!(out.contains("re") && out.contains('f'), "the square drawn beside it stays: {out}");
    assert_eq!(out.matches('q').count(), 2, "{out}");
    // Nothing to take out: the content as it was, to the byte.
    let (same, taken) = rewritten(content, true, &names(&["Other"])).unwrap();
    assert_eq!((same.as_slice(), taken), (content.as_slice(), 0));
}

#[test]
fn a_picture_within_the_content_is_put_back_to_the_byte() {
    let inline = b"BI /W 2 /H 1 /CS /G /BPC 8 ID \x01\xFF EI";
    let mut content = b"q /Stamp Do Q\n".to_vec();
    content.extend_from_slice(inline);
    content.extend_from_slice(b"\nBT 3 Tr (x) Tj ET");
    let (out, taken) = rewritten(&content, true, &names(&["Stamp"])).unwrap();
    assert_eq!(taken, 2);
    assert!(out.windows(inline.len()).any(|w| w == inline), "{}", said(&out));
}

// ---------------------------------------------------------------------------
// How the copy is written
// ---------------------------------------------------------------------------

/// The copy is written with its objects packed in streams and a
/// cross-reference stream (lopdf's `save_modern`): on the PDF Typst sets in
/// the fixtures, 22 134 bytes as it is, 22 133 written plainly and 17 976 so;
/// on the book of the tests, 7 522 plainly and 4 733. qpdf found no fault in
/// either, and Poppler read their pages and words.
#[test]
fn the_copy_is_written_with_its_objects_packed_in_streams_and_reads_back_whole() {
    let fixture = Path::new(env!("CARGO_MANIFEST_DIR")).join("../../e2e/fixtures/structure.pdf");
    for pdf in [std::fs::read(&fixture).unwrap(), book_of_everything()] {
        let mut doc = Document::load_mem(&pdf).unwrap();
        always(&mut doc);
        let mut plain = Vec::new();
        doc.clone().save_to(&mut plain).unwrap();
        let (copy, made) = Kit::with(&pdf).copy(&Chosen::default());
        assert!(made.after < plain.len() as u64 * 9 / 10, "{} written so, {} plainly", made.after, plain.len());
        let read = Document::load_mem(&copy).unwrap();
        let pages = Document::load_mem(&pdf).unwrap().get_pages().len();
        assert_eq!(read.get_pages().len(), pages);
        assert_eq!(hayro::hayro_syntax::Pdf::new(copy.clone()).unwrap().pages().len(), pages);
        assert_eq!(words_of(&copy), words_of(&pdf));
    }
}
