//! What a PDF holds of each kind, thing by thing: tried on the book of
//! everything the tests of the copy make, and on PDFs made here for a bound,
//! a turned page and what cannot be read.

use std::sync::atomic::AtomicBool;

use lopdf::dictionary;

use super::*;
use crate::pdf::without::tests::{Book, book_of_everything, rect, text};

fn things_of(pdf: &[u8], kind: Kind) -> Things {
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("book.pdf");
    std::fs::write(&path, pdf).unwrap();
    things_here(&path, kind, &AtomicBool::new(false)).unwrap()
}

fn texts(things: &Things) -> Vec<String> {
    things.things.iter().map(|t| t.text.clone().unwrap_or_default()).collect()
}

fn names(things: &Things) -> Vec<String> {
    things.things.iter().map(|t| t.name.clone().unwrap_or_default()).collect()
}

#[test]
fn each_kind_of_the_book_is_read_thing_by_thing() {
    let pdf = book_of_everything();

    // The note and the highlight; the pop-up of the note is no thing of its own.
    let comments = things_of(&pdf, Kind::Comments);
    assert_eq!(comments.total, 2, "{comments:?}");
    assert_eq!(comments.things[0].what, Some(What::Note));
    assert_eq!(comments.things[0].text.as_deref(), Some("A note of the reader's"));
    assert_eq!(comments.things[0].page, Some(1));
    assert_eq!(comments.things[1].what, Some(What::Highlight));
    let place = comments.things[0].place.expect("where the note lies");
    // The note at 10–30 of a page of 300 by 400, near its bottom left.
    assert!((place.left - 10.0 / 300.0).abs() < 1e-3 && (place.top - 370.0 / 400.0).abs() < 1e-3, "{place:?}");
    assert!((place.width - 20.0 / 300.0).abs() < 1e-3 && (place.height - 20.0 / 400.0).abs() < 1e-3, "{place:?}");

    let links = things_of(&pdf, Kind::Links);
    assert_eq!(links.total, 1);
    assert_eq!(links.things[0].what, Some(What::Address));
    assert_eq!(links.things[0].text.as_deref(), Some("https://example.org/"));
    assert_eq!(links.things[0].page, Some(1));

    // The outline as it is read: each chapter, what is within it, as deep as it is nested.
    let bookmarks = things_of(&pdf, Kind::Bookmarks);
    let read: Vec<(String, usize, Option<usize>)> =
        bookmarks.things.iter().map(|t| (t.name.clone().unwrap(), t.depth, t.to)).collect();
    assert_eq!(
        read,
        [("One".into(), 0, Some(1)), ("1.1".into(), 1, Some(2)), ("Two".into(), 0, Some(3))],
        "{bookmarks:?}"
    );

    // The file of the document by its name, and the one on the page with its page.
    let attached = things_of(&pdf, Kind::Attached);
    assert_eq!(names(&attached), ["data.csv", "notes.txt"]);
    assert_eq!(attached.things[0].bytes, Some(b"another file".len() as u64 * 60));
    assert_eq!(attached.things[1].page, Some(1));

    let forms = things_of(&pdf, Kind::Forms);
    assert_eq!(forms.total, 1);
    assert_eq!((forms.things[0].name.as_deref(), forms.things[0].text.as_deref()), (Some("name"), Some("Pallas")));
    assert_eq!(forms.things[0].page, Some(1));

    // By name, on opening, and when the first page is opened.
    let scripts = things_of(&pdf, Kind::Scripts);
    let whats: Vec<Option<What>> = scripts.things.iter().map(|t| t.what).collect();
    assert_eq!(whats, [Some(What::ByName), Some(What::Opening), Some(What::OnPage)], "{scripts:?}");
    assert_eq!(texts(&scripts), ["app.alert('hello');", "this.print();", "app.alert('hello');"]);
    assert_eq!(scripts.things[0].name.as_deref(), Some("hello"));
    assert_eq!(scripts.things[2].page, Some(1));

    let thumbnails = things_of(&pdf, Kind::Thumbnails);
    assert_eq!(thumbnails.total, 4);
    assert!(thumbnails.things.iter().all(|t| t.picture.is_some()), "{thumbnails:?}");

    let about = things_of(&pdf, Kind::About);
    let said: Vec<(String, String)> = about
        .things
        .iter()
        .filter(|t| t.what == Some(What::Information))
        .map(|t| (t.name.clone().unwrap(), t.text.clone().unwrap()))
        .collect();
    assert!(said.contains(&("Title".into(), "The book".into())), "{said:?}");
    assert!(said.contains(&("Producer".into(), "A program".into())), "{said:?}");

    // Each page's, in their order, then the catalogue's.
    let programs = things_of(&pdf, Kind::Programs);
    assert_eq!(names(&programs), ["Illustrator", "Illustrator", "Illustrator", "Illustrator", "Program"]);
    assert_eq!(programs.things[0].page, Some(1));
    assert!(programs.things[0].bytes.unwrap() > 300);

    // The words under the scan, page by page, and none of the words that are seen.
    let unseen = things_of(&pdf, Kind::Unseen);
    assert_eq!(unseen.total, 4);
    for (n, thing) in unseen.things.iter().enumerate() {
        assert_eq!(thing.page, Some(n + 1));
        let words = thing.text.as_deref().unwrap_or_default();
        assert!(words.contains(&format!("hidden words {}", n + 1)), "{words}");
        assert!(!words.contains("of the book"), "{words}");
    }
}

#[test]
fn a_kind_gives_five_hundred_things_at_the_most_and_says_how_many_there_are() {
    let mut book = Book::new();
    let page = book.page(1, false, None);
    for n in 0..620 {
        let link = book.doc.add_object(dictionary! {
            "Type" => "Annot", "Subtype" => "Link", "Rect" => rect(0.0, 0.0, 10.0, 10.0),
            "A" => dictionary! { "S" => "URI", "URI" => text(&format!("https://example.org/{n}")) },
        });
        book.annotate(page, link.into());
    }
    let links = things_of(&book.finish(dictionary! {}), Kind::Links);
    assert_eq!(links.things.len(), MOST_THINGS);
    assert_eq!(links.total, 620);
}

#[test]
fn what_lies_on_a_turned_page_is_placed_as_the_page_is_drawn() {
    let mut book = Book::new();
    let page = book.page(1, false, None);
    book.doc.get_dictionary_mut(page).unwrap().set("Rotate", 90);
    let note = book.doc.add_object(dictionary! {
        "Type" => "Annot", "Subtype" => "Text", "Rect" => rect(10.0, 10.0, 30.0, 30.0), "Contents" => text("turned"),
    });
    book.annotate(page, note.into());
    let comments = things_of(&book.finish(dictionary! {}), Kind::Comments);
    let place = comments.things[0].place.unwrap();
    // Turned a quarter clockwise, the page is drawn 400 wide and 300 high, and its bottom left is its top left.
    let near = |a: f32, b: f32| (a - b).abs() < 1e-3;
    assert!(near(place.left, 10.0 / 400.0) && near(place.top, 10.0 / 300.0), "{place:?}");
    assert!(near(place.width, 20.0 / 400.0) && near(place.height, 20.0 / 300.0), "{place:?}");
}

#[test]
fn what_cannot_be_read_is_passed_over() {
    let mut book = Book::new();
    let page = book.page(1, false, None);
    // An annotation that is a number, one with no rectangle and words that are no string, and one that is right.
    book.annotate(page, Object::Integer(7));
    let odd = book.doc.add_object(dictionary! { "Type" => "Annot", "Subtype" => "Text", "Contents" => 12 });
    book.annotate(page, odd.into());
    let right = book
        .doc
        .add_object(dictionary! { "Type" => "Annot", "Subtype" => "Square", "Rect" => rect(1.0, 1.0, 2.0, 2.0) });
    book.annotate(page, right.into());
    let comments = things_of(&book.finish(dictionary! {}), Kind::Comments);
    assert_eq!(comments.total, 2, "{comments:?}");
    assert_eq!(comments.things[0].place, None);
    assert_eq!(comments.things[0].text, None);
    assert_eq!(comments.things[1].what, Some(What::Shape));
}

#[test]
fn a_date_as_a_pdf_writes_it_is_read() {
    assert_eq!(readable_date("D:20231201143000+01'00'"), "2023-12-01 14:30");
    assert_eq!(readable_date("D:2023"), "2023");
    assert_eq!(readable_date("yesterday"), "yesterday");
}

#[test]
fn a_field_of_the_metadata_is_said_once() {
    let packet = "<x:xmpmeta xmlns:x='adobe:ns:meta/'><rdf:RDF xmlns:rdf='http://www.w3.org/1999/02/22-rdf-syntax-ns#'>\
        <rdf:Description rdf:about='' xmlns:dc='http://purl.org/dc/elements/1.1/' xmlns:pdf='http://ns.adobe.com/pdf/1.3/'>\
        <dc:title> <rdf:Alt> <rdf:li xml:lang='x-default'>The Making of Bread</rdf:li> </rdf:Alt> </dc:title>\
        <dc:creator><rdf:Seq><rdf:li>Anna Baker</rdf:li><rdf:li>Homer</rdf:li></rdf:Seq></dc:creator>\
        <pdf:Keywords>bread</pdf:Keywords></rdf:Description></rdf:RDF></x:xmpmeta>";
    let said = |name: &str, value: &str| (name.to_owned(), value.to_owned());
    assert_eq!(
        xmp_fields(packet).unwrap(),
        [
            said("dc:title", "The Making of Bread"),
            said("dc:creator", "Anna Baker; Homer"),
            said("pdf:Keywords", "bread")
        ]
    );
}
