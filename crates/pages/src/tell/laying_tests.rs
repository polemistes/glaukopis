//! Pages laid one by one, by hand: added, taken away, moved, copied, and made by another design.

use serde_json::{Value, json};

use super::designs::designs_of;
use super::laying::{Laid, Laying, laid_of, lay};
use crate::laid_tests::{doc, element, stands_in, told};
use crate::page_tests::{STYLE, design, in_box, nothing_is_lost};
use crate::read::adjusting::Nearer;
use crate::read::adjusting_tests::adjusted;
use crate::read::design::Design;
use crate::read::reading_tests::{read_whole, section, shows, with_boxed, with_number};
use crate::read::settings::Said;
use crate::read::sheet::{BOXES, Repeats, Waits};
use crate::set::book::Book;
use crate::set::source::Spot;
use crate::tell::map_tests::maps_are_right;
use glaukopis_document::Document;
use glaukopis_document::fixtures::{para, text};

fn book(doc: &Document, design: &Design) -> Book {
    let book = Book::new(read_whole(doc, design, &Nearer::default(), STYLE, None), design.clone());
    nothing_is_lost(&book.flow, &book.pages);
    book
}

#[test]
fn a_box_of_which_nothing_is_seen_is_told_with_its_page() {
    let boxes = json!({
        "bare": {"carries": "nothing", "empty": true, "width": 50, "top": 0, "height": 20},
        "lined": {"carries": "nothing", "empty": true, "width": 50, "top": 0, "height": 20, "border": "#000000"},
        "frame": {"carries": {"element": ""}, "width": 50, "top": 0, "height": 20},
        "gone": {"carries": "nothing", "width": 50, "top": 0, "height": 20}
    });
    let d = design(json!({"pages": {"text": {"boxes": boxes}}}));
    let told = |book: &Book, n: usize| -> Vec<(String, bool)> {
        let waits = &super::told::told(book, &[]).pages[n].waits;
        waits.iter().map(|of| (of.name.clone(), of.waits.is_some())).collect()
    };
    assert_eq!(told(&book(&three(), &d), 0), [("bare".to_owned(), false), ("frame".to_owned(), true)]);
    // On a page laid by hand also one of a text that does not come so far.
    let (all, d) = with_two(5, 5);
    let again = Laid {
        say: [(format!("pages/{}/boxes/more", own("y")), element("a", json!({"height": 40})))].into(),
        ..Laid::default()
    };
    assert_eq!(told(&book(&all, &written(&d, &again)), 1), [("more".to_owned(), false)]);
}

/// The design with what was laid written into it, as the window writes it: all
/// that is said of the designs that are let go first, then what is said.
fn written(design: &Design, laid: &Laid) -> Design {
    let mut said = serde_json::to_value(design).unwrap();
    for name in &laid.let_go {
        said["pages"].as_object_mut().unwrap().remove(name);
    }
    let changes: Said = laid.say.clone().into_iter().collect();
    let (out, gone) = Design::changed(said, &changes).unwrap();
    assert!(gone.is_empty(), "{gone:?} of {laid:?}");
    out
}

/// Lays a page of a document and makes it again: the design and the book after it.
fn lay_on(doc: &Document, design: &Design, page: usize, laying: Laying) -> (Design, Book, Laid) {
    let before = book(doc, design);
    let laid = lay(&before, page, &laying).unwrap_or_else(|| panic!("{laying:?} on page {page}"));
    let design = written(design, &laid);
    let after = book(doc, &design);
    (design, after, laid)
}

fn names(book: &Book) -> Vec<String> {
    book.pages.iter().map(|p| p.design.as_deref().unwrap_or("-").to_owned()).collect()
}

/// For its box `one`, or that of the running text.
fn repeat(repeats: Repeats) -> Laying {
    repeat_for("one", repeats)
}

fn repeat_for(name: &str, repeats: Repeats) -> Laying {
    Laying::Repeat { repeats, name: name.into(), id: "q".into() }
}

fn own(n: &str) -> String {
    format!("page-{n}")
}

fn three() -> Document {
    doc(vec![told("a", 1, 400), told("b", 1, 200), told("c", 1, 200)])
}

/// A part of a book with something said of all its pages, as another head: a page of it is laid as any other, and the
/// one that is added has what is said of the others.
#[test]
fn the_pages_of_a_part_are_laid_by_hand_also_where_something_is_said_of_all_of_them() {
    let texts = doc(vec![told("a", 1, 300), told("b", 1, 700), told("c", 2, 60), told("d", 1, 300)]);
    let mark = json!({"carries": "nothing", "empty": true, "inner": 0, "width": 40, "top": -15, "height": 5});
    let said: Said = [("pages/text/boxes/mark".to_owned(), mark)].into_iter().collect();
    let nearer = || Nearer { within: [("b".to_owned(), said.clone())].into(), ..Nearer::default() };
    let book = |design: &Design| {
        let book = Book::new(read_whole(&texts, design, &nearer(), STYLE, None), design.clone());
        nothing_is_lost(&book.flow, &book.pages);
        maps_are_right(&texts, &book);
        book
    };
    // Where the document has no pages for it, and where every one of its level has. In the first the text comes back to
    // the pages of the document after it, which are not laid then, as after any element that has pages of its own.
    let own = json!({"level-1": {"page": "text", "then": ["text"], "begins": "page"}});
    for (d, all) in [(design(json!({})), false), (design(json!({"uses": own})), true)] {
        let before = book(&d);
        let marked = |book: &Book| -> Vec<usize> {
            let has = |page: &&crate::set::paging::Page| page.boxes.iter().any(|of| &*of.name == "mark");
            book.pages.iter().filter(has).map(|page| page.number).collect()
        };
        let had = marked(&before);
        let (first, last, count) = (had[0], had[had.len() - 1], before.pages.len());
        assert!(first > 1 && had.len() > 3 && last < count && last - first + 1 == had.len(), "{had:?} of {count}");
        let can_be = |page: usize| laid_of(&before, page - 1).is_some();
        assert!(had.iter().all(|page| can_be(*page)) && (!all || (1..=count).all(can_be)));
        let id = || "x".to_owned();
        let on = |design: &Design, page: usize, laying: Laying| {
            let laid = lay(&book(design), page, &laying).unwrap_or_else(|| panic!("{laying:?} on page {page}"));
            assert!(laid.say.keys().all(|path| !path.starts_with("uses/") || path.starts_with("uses/#b/")), "{laid:?}");
            let design = written(design, &laid);
            let after = book(&design);
            (design, after, laid.page)
        };
        // One that is copied has the box for the text too, which then goes on on it: so they are as many as before.
        for (laying, at, more) in [
            (Laying::After { id: id() }, first + 2, 1),
            (Laying::Before { id: id() }, first + 1, 1),
            (Laying::Copy { id: id() }, first + 2, 0),
        ] {
            let (with, after, seen) = on(&d, first + 1, laying);
            assert_eq!((names(&after)[at - 1].as_str(), seen), ("page-x", at));
            // It is of the part; and the pages of the others are as many as they were.
            assert_eq!(marked(&after), (first..=last + more).collect::<Vec<_>>());
            assert_eq!(after.pages.len(), count + more);
            let is = laid_of(&after, at - 1).unwrap();
            assert!(is.own && is.once && is.based.as_deref() == Some("text"), "{is:?}");
            // It is moved, and taken away again.
            let (_, moved, seen) = on(&with, at, Laying::Move { count: 1, to: at - 1 });
            assert_eq!((names(&moved)[at - 2].as_str(), seen), ("page-x", at - 1));
            let (_, gone, _) = on(&with, at, Laying::Away);
            assert_eq!((names(&gone), marked(&gone)), (names(&before), had.clone()));
        }
        // One of them is given a design of its own, and is of the part all the same.
        let (_, alone, _) = on(&d, first + 1, Laying::Design { name: "text".into(), every: false, id: id() });
        assert_eq!((names(&alone)[first].as_str(), marked(&alone)), ("page-x", had.clone()));
    }
}

/// As in a book, whose half title and title page have pages of their own: what is done to a page of the text is done
/// there, and nothing comes before the book.
#[test]
fn a_page_of_the_text_is_laid_where_it_is_after_elements_that_have_pages_of_their_own() {
    let texts = doc(vec![told("f", 1, 5), told("g", 1, 5), told("a", 1, 700), told("b", 1, 200)]);
    let front = json!({"page": "front", "then": ["front"]});
    let uses = json!({"#f": front, "#g": front, "all": {"page": "text", "then": ["text"]}});
    let d = design(json!({"pages": {"front": {"foot": 40}}, "uses": uses}));
    let before = names(&book(&texts, &d));
    assert!(before.starts_with(&["front".into(), "front".into(), "text".into()]) && before.len() > 6, "{before:?}");
    let id = || "x".to_owned();
    // On the third page of the text, the fifth of the book.
    let with = |at: usize, what: &str| {
        let mut all = before.clone();
        all.insert(at, what.to_owned());
        all
    };
    let (after, _, laid) = lay_on(&texts, &d, 5, Laying::After { id: id() });
    assert_eq!((names(&book(&texts, &after)), laid.page), (with(5, "page-x"), 6));
    let (_, made, laid) = lay_on(&texts, &d, 5, Laying::Before { id: id() });
    assert_eq!((names(&made), laid.page), (with(4, "page-x"), 5));
    // One of the others is made by a design of its own, and the text stands on it as before.
    let alone = |page: usize, laying: Laying| {
        let (_, made, laid) = lay_on(&texts, &d, page, laying);
        let mut all = before.clone();
        all[page - 1] = "page-x".into();
        assert_eq!((names(&made), laid.page), (all, page));
    };
    for page in [3, 4, 6] {
        alone(page, Laying::Design { name: "text".into(), every: false, id: id() });
        alone(page, Laying::Make { id: id(), name: "Left".into() });
    }
    // Before the first of them it follows the text of the element before, since in the row it would come first of all.
    let laid = lay(&book(&texts, &d), 3, &Laying::Before { id: id() }).unwrap();
    let follows = laid.follows.unwrap();
    assert_eq!((laid.page, follows.from.place.element.as_deref()), (3, Some("g")));
    assert!(!laid.say.keys().any(|path| path.starts_with("uses/")), "{:?}", laid.say);
    // A cover that was laid before all stays there, and the next is laid where it is all the same.
    let cover = json!({"page": "own-cover", "then": ["text"]});
    let pages = json!({"front": {"foot": 40}, "own-cover": {"own": true, "boxes": {"text": null}}});
    let d = design(json!({"pages": pages, "uses": {"#f": front, "#g": front, "all": cover}}));
    let had = names(&book(&texts, &d));
    assert!(had.starts_with(&["own-cover".into(), "front".into(), "front".into(), "text".into()]), "{had:?}");
    let (_, made, laid) = lay_on(&texts, &d, 5, Laying::After { id: id() });
    let mut all = had.clone();
    all.insert(5, "page-x".into());
    assert_eq!((names(&made), laid.page), (all, 6));
}

#[test]
fn a_page_that_is_added_is_empty_and_the_text_goes_on_after_it() {
    let d = design(json!({}));
    let before = book(&three(), &d);
    let (d, after, laid) = lay_on(&three(), &d, 1, Laying::After { id: "x".into() });
    assert_eq!(laid.page, 2);
    assert_eq!(names(&after)[..3], ["text".to_owned(), own("x"), "text".into()]);
    assert!(after.pages[1].holds_nothing());
    assert_eq!(after.pages.len(), before.pages.len() + 1);
    // The text stands on the pages as it did, one page on.
    assert_eq!(after.pages[2].from.at, before.pages[1].from.at);
    let told = laid_of(&after, 1).unwrap();
    assert!(told.own && told.once && !told.first, "{told:?}");
    // Taken away, it is as it was.
    let (_, again, _) = lay_on(&three(), &d, 2, Laying::Away);
    assert_eq!(names(&again), names(&before));
    // Pages that are all alike stand as they are: they are not moved.
    assert!(lay(&before, 2, &Laying::Move { count: 1, to: 1 }).is_none());
}

#[test]
fn a_page_is_put_where_it_is_asked_for_among_chapters_that_begin_on_a_new_page() {
    let all = doc(["a", "b", "c", "d"].map(|id| told(id, 1, if id == "c" { 900 } else { 30 })).to_vec());
    let d = design(json!({"uses": {"level-1": {"begins": "page"}}}));
    let before = names(&book(&all, &d));
    assert!(before.len() > 5, "{before:?}");
    for page in 1..=before.len() {
        let (_, after, laid) = lay_on(&all, &d, page, Laying::After { id: "x".into() });
        let mut asked = before.clone();
        asked.insert(page, own("x"));
        assert_eq!((names(&after), laid.page), (asked, page + 1), "after {page}");
        // A design made of the page is that of the page, and of no other.
        let (_, after, _) = lay_on(&all, &d, page, Laying::Make { id: "x".into(), name: "Quiet".into() });
        let mut asked = before.clone();
        asked[page - 1] = own("x");
        assert_eq!(names(&after), asked, "made of {page}");
    }
}

#[test]
fn a_page_that_is_added_before_a_chapter_that_begins_at_the_right_stands_at_the_left_where_an_empty_one_was() {
    let two = doc(["a", "b"].map(|id| told(id, 1, 30)).to_vec());
    let d = design(json!({"uses": {"level-1": {"begins": "right"}}}));
    let printed = |book: &Book| -> Vec<bool> { book.pages.iter().map(|page| page.design.is_some()).collect() };
    assert_eq!(printed(&book(&two, &d)), [true, false, true]);
    let (_, after, laid) = lay_on(&two, &d, 1, Laying::After { id: "x".into() });
    assert_eq!((printed(&after), laid.page), (vec![true; 3], 2));
    assert_eq!(names(&after)[1], own("x"));
}

#[test]
fn a_page_is_put_after_text_whose_last_letter_is_of_several_bytes() {
    let words = "οὐκ οἶδα, ὦ ἄνδρες Ἀθηναῖοι, αὐτὸς δ’ οὖν ὀλίγου ἐμαυτοῦ ἐπελαθόμην ὑπὸ";
    let greek = doc(vec![section("a", 1, "Of a", vec![para(vec![text(words)])])]);
    let (d, after, _) = lay_on(&greek, &design(json!({})), 1, Laying::After { id: "x".into() });
    assert_eq!(names(&after), ["text".to_owned(), own("x")]);
    // It can follow the text before it, and does so from the last letter there.
    assert!(laid_of(&after, 1).unwrap().can_follow);
    let (.., laid) = follow_on(&greek, (&d, &[]), 2, Laying::Follow { id: "n".into() });
    assert_eq!(laid.follows.unwrap().from.at as usize, words.chars().count() - 1);
}

#[test]
fn a_page_laid_by_hand_is_made_though_nothing_is_on_it_and_all_text_has_ended() {
    let d = design(json!({}));
    let short = doc(vec![told("a", 1, 30)]);
    let (d, after, _) = lay_on(&short, &d, 1, Laying::After { id: "x".into() });
    assert_eq!(names(&after), ["text".to_owned(), own("x")]);
    let (_, after, _) = lay_on(&short, &d, 2, Laying::After { id: "y".into() });
    assert_eq!(names(&after), ["text".to_owned(), own("x"), own("y")]);
    // So also before all text, where everything stands in boxes.
    let d = design(json!({}));
    let (d, after, _) = lay_on(&short, &d, 1, Laying::Before { id: "x".into() });
    assert_eq!(names(&after), [own("x"), "text".to_owned()]);
    let path = format!("pages/{}/boxes/one", own("x"));
    let d =
        written(&d, &Laid { say: [(path, element("a", json!({"top": 0, "height": 200})))].into(), ..Laid::default() });
    let after = book(&short, &d);
    assert_eq!(names(&after), [own("x")]);
    assert_eq!(stands_in(&after.flow, &after.pages, "a1"), ["1.one"]);
}

#[test]
fn the_page_that_a_text_is_to_be_written_on_stays_where_pages_are_put_before_it() {
    let empty = doc(vec![section("a", 1, "", vec![para(vec![])])]);
    let d = design(json!({}));
    assert_eq!(names(&book(&empty, &d)), ["text"]);
    let (d, after, laid) = lay_on(&empty, &d, 1, Laying::Before { id: "x".into() });
    assert_eq!((names(&after), laid.page), (vec![own("x"), "text".into()], 1));
    // What is written stands on it, and goes on after it.
    let long = book(&doc(vec![told("a", 1, 400)]), &d);
    assert_eq!(names(&long)[..3], [own("x"), "text".into(), "text".into()]);
    // A page after it, one before that is moved, and one that has a text in a box of its own.
    let (d, after, _) = lay_on(&empty, &d, 2, Laying::After { id: "y".into() });
    assert_eq!(names(&after), [own("x"), "text".into(), own("y")]);
    let (d, after, _) = lay_on(&empty, &d, 3, Laying::Move { count: 1, to: 1 });
    assert_eq!(names(&after), [own("y"), own("x"), "text".into()]);
    let path = format!("pages/{}/boxes/one", own("x"));
    let boxed = Laid { say: [(path, element("b", json!({"top": 0, "height": 90})))].into(), ..Laid::default() };
    let after = book(&with_boxed(&empty, &[("b", "five words in a box")]), &written(&d, &boxed));
    assert_eq!(names(&after), [own("y"), own("x"), "text".into()]);
    // It can be taken away.
    let (_, after, _) = lay_on(&empty, &d, 3, Laying::Away);
    assert_eq!(names(&after), [own("y"), own("x")]);
    // Where pages laid by hand have all of it, and the others no box for the text, none comes after them.
    let laid = json!({"page": "page-y", "then": ["text"]});
    let of_hand = json!({"text": {"boxes": {"text": null}}, "page-y": {"own": true, "based": "text"}});
    assert_eq!(names(&book(&empty, &design(json!({"pages": of_hand, "uses": {"all": laid}})))), [own("y")]);
}

#[test]
fn a_page_put_before_another_takes_nothing_from_it() {
    let empty = doc(vec![section("a", 1, "", vec![para(vec![])])]);
    let all = with_boxed(&empty, &[("b", "five words in a box"), ("c", "in a box of all pages")]);
    let shape = json!({"carries": "nothing", "inner": 0, "width": 80, "top": 0, "height": 40, "empty": true});
    let words = json!({"carries": {"element": "c"}, "inner": 0, "width": 80, "top": 60, "height": 40});
    let on = |name: &str, said: &Value| json!({"id": name, "element": "", "on": "box", "box": name, "drawn": true, "said": said});
    let drawn = [json!([]), json!([on("shape", &shape), on("words", &words)])].map(adjusted);
    // On a sheet for a text, and on a poster, which has no box for that; with a box of its design for something, and none.
    let title = json!({"carries": {"element": "b"}, "inner": 0, "width": 80, "top": 120, "height": 40});
    for boxes in [json!({}), json!({"title": title}), json!({"text": null, "title": title}), json!({"text": null})] {
        let d = design(json!({"pages": {"text": {"boxes": boxes}}}));
        // So also one whose other pages, which there are none of, are made otherwise, and the cover before a text.
        let more = |boxes: Value| {
            let pages = json!({"text": {"boxes": d.pages["text"][BOXES]}, "more": {"boxes": boxes}});
            design(json!({"pages": pages, "uses": {"all": {"page": "text", "then": ["more"]}}}))
        };
        let all_of = [d.clone(), more(json!({"text": null})), more(json!({}))];
        let both = all_of.iter().flat_map(|d| drawn.iter().map(move |drawn| (d, drawn)));
        for (d, drawn) in both {
            let made = |d: &Design| Book::new(read_whole(&all, d, drawn, STYLE, None), d.clone());
            let on_it = |book: &Book, n: usize| -> Vec<(String, String)> {
                let page = &book.pages[n];
                page.boxes.iter().map(|of| (of.name.to_string(), in_box(&book.flow, page, &of.name))).collect()
            };
            let before = made(d);
            assert_eq!(before.pages.len(), 1);
            let laid = lay(&before, 1, &Laying::Before { id: "x".into() }).unwrap();
            let after = made(&written(d, &laid));
            // One with nothing on it, and no box for anything, is only there where there is no other.
            if before.pages[0].boxes.is_empty() && *d == all_of[0] {
                assert_eq!(names(&after), [own("x")]);
                continue;
            }
            assert_eq!(names(&after), [own("x"), "text".into()], "{boxes}");
            assert_eq!(on_it(&after, 0), [], "{boxes}");
            assert_eq!(on_it(&after, 1), on_it(&before, 0), "{boxes}");
        }
    }
}

#[test]
fn a_page_whose_boxes_are_copied_has_them_waiting_for_what_they_carry() {
    let d = design(json!({}));
    let short = doc(vec![told("a", 1, 30), told("b", 1, 30)]);
    let (d, _, _) = lay_on(&short, &d, 1, Laying::Before { id: "x".into() });
    let path = format!("pages/{}/boxes/one", own("x"));
    let one = element("a", json!({"top": 0, "height": 200, "ground": "#eeeeee"}));
    let d = written(&d, &Laid { say: [(path, one)].into(), ..Laid::default() });
    let (d, after, laid) = lay_on(&short, &d, 1, Laying::Copy { id: "y".into() });
    assert_eq!(laid.page, 2);
    assert_eq!(names(&after)[..2], [own("x"), own("y")]);
    let copied = after.pages[1].boxes.iter().find(|b| &*b.name == "one").expect("the box is copied");
    assert_eq!((copied.carries, copied.named.as_deref(), copied.waits), ("element", Some(""), Some(Waits::Element)));
    assert_eq!(copied.look.ground, Some("#eeeeee".into()));
    // Given another element, that stands there.
    let path = format!("pages/{}/boxes/one/carries", own("y"));
    let d = written(&d, &Laid { say: [(path, json!({"element": "b"}))].into(), ..Laid::default() });
    let after = book(&short, &d);
    assert_eq!(stands_in(&after.flow, &after.pages, "b1"), ["2.one"]);
    assert_eq!(names(&after), [own("x"), own("y")]);
}

#[test]
fn a_copy_of_a_page_as_the_type_has_it_has_its_boxes_waiting_too_but_for_what_is_the_same_on_every_page() {
    let boxes = json!({
        "one": element("a", json!({"top": 0, "height": 200, "ground": "#eeeeee"})),
        "head": element("b", json!({"top": 250, "height": 40, "same": true})),
    });
    let d = design(json!({"pages": {"text": {"boxes": boxes}}}));
    let all = doc(vec![told("a", 1, 30), told("b", 1, 3), told("c", 1, 30)]);
    let before = book(&all, &d);
    assert_eq!(stands_in(&before.flow, &before.pages, "a1"), ["1.one"]);
    let (_, after, laid) = lay_on(&all, &d, 1, Laying::Copy { id: "y".into() });
    assert_eq!(names(&after)[laid.page - 1], own("y"));
    let of = |name: &str| after.pages[laid.page - 1].boxes.iter().find(|b| &*b.name == name).expect("it is copied");
    let one = of("one");
    assert_eq!((one.named.as_deref(), one.waits), (Some(""), Some(Waits::Element)));
    assert_eq!(one.look.ground, Some("#eeeeee".into()));
    assert_eq!((of("head").named.as_deref(), of("head").waits), (Some("b"), None));
}

#[test]
fn a_page_and_two_that_face_each_other_are_moved() {
    let d = design(json!({}));
    let all = three();
    let mut d = d;
    for (page, id) in [(1, "p"), (2, "q"), (3, "r")] {
        d = lay_on(&all, &d, page, Laying::Before { id: id.into() }).0;
    }
    let before = book(&all, &d);
    assert_eq!(names(&before)[..4], [own("p"), own("q"), own("r"), "text".into()]);
    let (_, after, laid) = lay_on(&all, &d, 3, Laying::Move { count: 1, to: 1 });
    assert_eq!((names(&after)[..3].to_vec(), laid.page), (vec![own("r"), own("p"), own("q")], 1));
    let (_, after, laid) = lay_on(&all, &d, 1, Laying::Move { count: 2, to: 4 });
    assert_eq!((names(&after)[..3].to_vec(), laid.page), (vec![own("r"), own("p"), own("q")], 2));
    // Past the last that is laid: before what has no box yet.
    let (_, after, _) = lay_on(&all, &d, 1, Laying::Move { count: 1, to: 4 });
    assert_eq!(names(&after)[..4], [own("q"), own("r"), own("p"), "text".into()]);
    // Not onto itself.
    assert!(lay(&before, 2, &Laying::Move { count: 1, to: 2 }).is_none());
}

#[test]
fn a_design_made_of_a_page_is_its_boxes_without_what_they_carry_and_is_chosen_for_another() {
    let d = design(json!({}));
    let all = doc(vec![told("a", 1, 30), told("b", 1, 30), told("c", 1, 30), told("d", 1, 30)]);
    let (d, _, _) = lay_on(&all, &d, 1, Laying::Before { id: "x".into() });
    let (d, _, _) = lay_on(&all, &d, 1, Laying::After { id: "y".into() });
    let boxes = [
        ("one", element("a", json!({"top": 0, "height": 100, "ground": "#eeeeee"}))),
        ("two", element("b", json!({"top": 120, "height": 100}))),
    ];
    let say = boxes.map(|(name, of)| (format!("pages/{}/boxes/{name}", own("x")), of));
    let d = written(&d, &Laid { say: say.into(), ..Laid::default() });
    let before = book(&all, &d);
    let (d, after, laid) = lay_on(&all, &d, 1, Laying::Make { id: "m".into(), name: "Two texts".into() });
    assert_eq!(laid.let_go, [own("x")]);
    // The page looks as it did.
    assert_eq!(after.pages[0].boxes, before.pages[0].boxes);
    let told = laid_of(&after, 0).unwrap();
    assert!(told.own);
    let made = &d.pages["design-m"];
    assert_eq!(made["name"], json!("Two texts"));
    assert_eq!(made["boxes"]["one"]["carries"], json!({"element": ""}));
    // Chosen for the other page, its boxes are there and wait for what they carry; the first page keeps its.
    let (_, after, _) = lay_on(&all, &d, 2, Laying::Design { name: "design-m".into(), every: false, id: "z".into() });
    let waits: Vec<&str> = after.pages[1].boxes.iter().filter(|b| b.waits.is_some()).map(|b| &*b.name).collect();
    assert_eq!(waits, ["one", "two"]);
    assert_eq!(stands_in(&after.flow, &after.pages, "a1"), ["1.one"]);
}

#[test]
fn another_design_for_every_page_like_one_is_said_where_those_have_theirs() {
    let d = design(
        json!({"pages": {"opening": {"top": 90}, "wide": {"top": 40}}, "uses": {"level-1": {"page": "opening"}}}),
    );
    let all = three();
    let before = book(&all, &d);
    let n = before.pages.iter().position(|p| p.opens && p.on == Some(1)).unwrap();
    let told = laid_of(&before, n).unwrap();
    assert!(told.first && !told.own, "{told:?}");
    let (_, after, laid) =
        lay_on(&all, &d, n + 1, Laying::Design { name: "wide".into(), every: true, id: String::new() });
    assert_eq!(laid.say.keys().collect::<Vec<_>>(), ["uses/level-1/page"]);
    let openings: Vec<&str> = after.pages.iter().filter(|p| p.opens).map(|p| p.design.as_deref().unwrap()).collect();
    assert_eq!(openings, ["wide", "wide", "wide"]);
    // For it alone, the others keep theirs.
    let (_, after, _) = lay_on(&all, &d, n + 1, Laying::Design { name: "wide".into(), every: false, id: "w".into() });
    let openings: Vec<&str> = after.pages.iter().filter(|p| p.opens).map(|p| p.design.as_deref().unwrap()).collect();
    assert_eq!(openings, ["opening", &own("w"), "opening"]);
}

#[test]
fn the_pages_of_elements_keep_theirs_when_those_of_the_document_are_laid() {
    let d = design(json!({"pages": {"opening": {"top": 90}}, "uses": {"level-1": {"page": "opening"}}}));
    let all = doc(vec![told("front", 2, 300), told("a", 1, 400), told("b", 1, 200)]);
    let before = book(&all, &d);
    assert_eq!(before.pages[0].on, None);
    let (_, after, laid) = lay_on(&all, &d, 1, Laying::After { id: "x".into() });
    assert_eq!(laid.say.get("uses/level-1/then"), Some(&json!(["text"])), "{laid:?}");
    let of = |book: &Book| -> Vec<String> {
        book.pages.iter().filter(|p| p.on.is_some()).map(|p| p.design.as_deref().unwrap_or("-").to_owned()).collect()
    };
    assert_eq!(of(&after), of(&before));
}

/// Pages of the text, one more that comes after all of them, and a design to choose for them.
fn with_a_back_page() -> (Document, Design) {
    let d = design(json!({"pages": {"wide": {"top": 40}}}));
    (three(), lay_on(&three(), &d, 1, Laying::AfterRun { id: "x".into() }).0)
}

fn every(name: &str) -> Laying {
    Laying::Design { name: name.into(), every: true, id: String::new() }
}

#[test]
fn a_page_that_comes_again_does_so_with_another_design_for_every_page_like_it() {
    let (all, d) = with_a_back_page();
    for page in [1, 2] {
        let (_, after, laid) = lay_on(&all, &d, page, every("wide"));
        assert_eq!(laid.say, [("uses/all/page".to_owned(), json!({"design": "wide", "repeats": "one"}))].into());
        let made = names(&after);
        assert!(made.last() == Some(&own("x")) && count(&made, "wide") == made.len() - 1 && made.len() > 3, "{made:?}");
        assert!(after.pages.iter().all(|page| page.boxless.is_none()));
    }
    // So also two that come again together.
    let two = json!({"page": {"design": "one", "repeats": "two"}, "then": ["other"]});
    let d = design(json!({"pages": {"one": {}, "other": {}, "wide": {"top": 40}}, "uses": {"all": two}}));
    let (_, after, _) = lay_on(&all, &d, 2, every("wide"));
    assert_eq!(names(&after)[1..5], ["wide", "other", "wide", "other"]);
}

#[test]
fn a_page_that_is_said_not_to_come_again_does_not_with_a_design_of_its_own_either() {
    let (long, d) = (doc(vec![told("a", 1, 2000)]), design(json!({"pages": {"wide": {"top": 40}}})));
    let (d, before, _) = lay_on(&long, &d, 1, repeat_for("text", Repeats::Not));
    assert_eq!(names(&before), ["text"]);
    let id = || "x".to_owned();
    for laying in [
        Laying::Design { name: "wide".into(), every: false, id: id() },
        Laying::Make { id: id(), name: "Quiet".into() },
        every("wide"),
    ] {
        let made = if laying == every("wide") { "wide".to_owned() } else { own("x") };
        assert_eq!(names(&lay_on(&long, &d, 1, laying).1), [made]);
    }
}

#[test]
fn a_page_does_not_come_again_since_the_last_of_the_row_follows_the_text() {
    let long = doc(vec![told("a", 1, 2000)]);
    let pages = json!({"page-y": {"own": true}, "page-x": {"own": true, "boxes": {"text": null}}});
    let row = json!({"page": "page-y", "then": [{"design": "page-x", "repeats": "not"}]});
    let d = design(json!({"pages": pages, "uses": {"all": row}}));
    assert_eq!(names(&book(&long, &d)), [own("y"), own("x")]);
    let laid = lay(&book(&long, &d), 2, &Laying::Follow { id: "n".into() }).unwrap();
    assert_eq!(names(&book(&long, &written(&d, &laid))), [own("y")]);
}

#[test]
fn the_text_of_an_element_goes_on_where_its_first_page_came_again_and_its_number_is_given_a_box() {
    let row = json!({"page": {"design": "text", "repeats": "one"}, "then": ["last"]});
    let d = design(json!({
        "levels": ["chapter"],
        "pages": {"last": {"boxes": {"text": null}}},
        "uses": {"chapter": {"page": "text"}, "#a": row}
    }));
    let all = doc(vec![told("a", 1, 600)]);
    let before = book(&all, &d);
    let laying = Laying::Apart { element: "a".into(), every: false, id: "n".into(), level: String::new() };
    let (_, after, _) = lay_on(&all, &d, 1, laying);
    assert!(count(&names(&before), "text") > 2);
    assert_eq!(names(&after)[..3], ["design-n", "text", "text"]);
    assert_eq!(names(&after).last(), names(&before).last());
}

#[test]
fn chapters_with_a_first_page_of_their_own_go_on_as_they_did_where_a_page_is_put_after_all_or_the_last_goes() {
    let (all, d) = with_a_back_page();
    let opening = [("uses/level-1/page".to_owned(), json!("wide"))].into();
    let d = written(&d, &Laid { say: opening, ..Laid::default() });
    let before = names(&book(&all, &d));
    assert!(before.starts_with(&["wide".into(), "text".into()]) && before.last() == Some(&own("x")), "{before:?}");
    let last = before.len();
    let (_, after, laid) = lay_on(&all, &d, last, Laying::After { id: "y".into() });
    let mut asked = before.clone();
    asked.push(own("y"));
    assert_eq!(names(&after), asked);
    assert!(!laid.say.contains_key("uses/level-1/then"), "{laid:?}");
    // One that is moved, and one that comes again.
    let (_, away, _) = lay_on(&all, &d, last, Laying::Away);
    assert_eq!(names(&away), before[..last - 1]);
}

#[test]
fn every_later_page_of_a_chapter_is_that_of_all_chapters_and_not_of_the_document() {
    let uses = |all: Value| json!({"level-1": {"page": "opening"}, "all": all});
    let pages = json!({"opening": {"top": 90}, "wide": {"top": 40}, "last": {"boxes": {"text": null}}});
    let again = json!({"design": "text", "repeats": "one"});
    let rows = [
        json!({"page": again, "then": []}),
        json!({"page": again, "then": ["last"]}),
        json!({"page": "text", "then": ["last", again]}),
        json!({"page": "text"}),
    ];
    for row in rows {
        let d = design(json!({"pages": pages, "uses": uses(row.clone())}));
        let before = book(&three(), &d);
        let page = before.pages.iter().position(|page| page.on.is_some() && !page.opens).unwrap() + 1;
        let (_, after, _) = lay_on(&three(), &d, page, every("wide"));
        for (n, page) in after.pages.iter().enumerate().filter(|(_, page)| page.on.is_some()) {
            let asked = if page.opens { "opening" } else { "wide" };
            assert_eq!(page.design.as_deref(), Some(asked), "page {} of {row}", n + 1);
        }
        let last = |book: &Book| names(book).into_iter().filter(|name| name == "last").count();
        assert_eq!(last(&after), last(&before), "{row}");
    }
}

#[test]
fn the_words_of_a_page_laid_by_hand_are_printed_though_nothing_else_is_on_it() {
    let number = shows("page-number", json!({"foot": -15, "width": 40}));
    let d = design(json!({"pages": {"text": {"boxes": {"number": number}}}}));
    let (_, after, _) = lay_on(&with_number(&three()), &d, 1, Laying::After { id: "x".into() });
    let page = &after.pages[1];
    assert!(page.holds_nothing() && !page.shows_no_words());
    let maps = crate::read::adjusting_tests::maps(&after);
    assert!(maps[1].boxes.iter().any(|of| of.name == "number"), "{:?}", maps[1].boxes);
    // The first page shows its words though nothing else is on it, and so does one with a box drawn on it.
    let first = crate::set::paging::Page { number: 1, ..page.clone() };
    assert!(!first.shows_no_words());
    let other = crate::set::paging::Page { number: 3, laid: false, ..page.clone() };
    assert!(other.shows_no_words());
    let drawn = json!({"drawn": {"x": {"carries": "nothing"}}}).as_object().cloned().unwrap();
    assert!(!crate::set::paging::Page { alone: Some(drawn.into()), ..other }.shows_no_words());
}

#[test]
fn a_page_laid_after_the_last_of_an_element_is_made_before_the_next_begins() {
    let d = design(json!({"pages": {"opening": {"top": 90}}, "uses": {"level-1": {"page": "opening"}}}));
    let all = doc(vec![told("a", 1, 120), told("b", 1, 120)]);
    let before = book(&all, &d);
    let last = before.pages.iter().rposition(|p| p.on == Some(0)).unwrap();
    let (d, after, laid) = lay_on(&all, &d, last + 1, Laying::After { id: "x".into() });
    assert_eq!(laid.page, last + 2);
    assert!(laid.say.contains_key(&format!("uses/#{}/then", "a")), "{laid:?}");
    let page = &after.pages[last + 1];
    assert_eq!((page.design.as_deref(), page.on, page.holds_nothing()), (Some(own("x").as_str()), Some(0), true));
    assert_eq!(after.pages.len(), before.pages.len() + 1);
    // The next element begins as it did, on the page after it.
    assert_eq!(after.pages[last + 2].on, Some(1));
    // Taken away again, it is as it was.
    let (_, again, _) = lay_on(&all, &d, last + 2, Laying::Away);
    assert_eq!(names(&again), names(&before));
}

#[test]
fn a_page_laid_by_hand_stands_under_the_first_element_that_begins_in_its_boxes() {
    let head = shows("head", json!({"top": -16, "height": 12}));
    let d = design(json!({"pages": {"text": {"boxes": {"head": head}}}}));
    let all = with_boxed(&three(), &[("head", "{name-1}")]);
    let (d, _, _) = lay_on(&all, &d, 1, Laying::Before { id: "x".into() });
    let path = format!("pages/{}/boxes/one", own("x"));
    let d =
        written(&d, &Laid { say: [(path, element("b", json!({"top": 0, "height": 200})))].into(), ..Laid::default() });
    let after = book(&all, &d);
    let b = after.flow.read.elements.iter().position(|e| e.id.as_deref() == Some("b")).unwrap();
    assert_eq!(after.running[0].under[0], Some(b));
    // The pages after it stand under what the running text has.
    let a = after.flow.read.elements.iter().position(|e| e.id.as_deref() == Some("a")).unwrap();
    assert_eq!(after.running[1].under[0], Some(a));
}

#[test]
fn what_cannot_be_laid_is_said_so() {
    let d = design(json!({}));
    let before = book(&three(), &d);
    let none: Vec<Laying> = vec![
        Laying::After { id: "a b".into() },
        Laying::After { id: String::new() },
        Laying::Design { name: "nowhere".into(), every: false, id: "w".into() },
        Laying::Move { count: 1, to: 99 },
    ];
    for laying in none {
        assert!(lay(&before, 1, &laying).is_none(), "{laying:?}");
    }
    assert!(lay(&before, 0, &Laying::Away).is_none());
    // The first page, made as all the rest are, has no place of its own.
    assert!(!laid_of(&before, 0).unwrap().once);
    assert!(lay(&before, 99, &Laying::Away).is_none());
    let _: Value = serde_json::to_value(Laying::Away).unwrap();
}

#[test]
fn the_number_and_the_name_of_a_chapter_stand_each_by_itself_where_it_is_said_so() {
    let d = design(json!({
        "levels": ["chapter"],
        "parts": {"chapter": {"numbered": "always"}},
        "styles": {"heading-chapter": {"sign": "Chapter 1"}}
    }));
    let before = book(&three(), &d);
    let page = before.pages.iter().position(|p| in_box(&before.flow, p, "text").contains("Of b")).unwrap() + 1;
    let apart = Laying::Apart { element: "b".into(), every: true, id: "x".into(), level: String::new() };
    let d_before = d.clone();
    let (d, after, laid) = lay_on(&three(), &d, page, apart);
    // Said of the level where none of its elements is on the pages, it is the same.
    let level = Laying::Apart { element: String::new(), every: true, id: "x".into(), level: "chapter".into() };
    assert_eq!(lay(&book(&three(), &d_before), 1, &level).unwrap().say, laid.say);
    assert_eq!(laid.say["parts/chapter/together"], "apart");
    assert_eq!(laid.say["uses/chapter/page"], "design-x");
    // Every chapter begins a page of that design, its number in one box and its name in another, and neither in the text.
    for (n, id) in ["a", "b", "c"].into_iter().enumerate() {
        let name = format!("Of {id}");
        let first = after.pages.iter().find(|p| in_box(&after.flow, p, "name") == name).unwrap();
        assert_eq!(first.design.as_deref(), Some("design-x"));
        assert_eq!(in_box(&after.flow, first, "number"), format!("Chapter {}", n + 1));
        assert!(!in_box(&after.flow, first, "text").contains("Chapter"));
    }
    // Where a page has a box of that name already, as that of its own number, the two are not one: that stays as it is.
    let mut with_numbers = d_before.clone();
    let boxed = json!({"boxes": {"number": shows("page-number", json!({"foot": -30, "inner": 0}))}});
    with_numbers.pages.entry("text".into()).or_default().extend(boxed.as_object().unwrap().clone());
    let apart = Laying::Apart { element: "b".into(), every: true, id: "x".into(), level: String::new() };
    let (said, numbered, _) = lay_on(&with_number(&three()), &with_numbers, page, apart);
    let first = numbered.pages.iter().position(|p| in_box(&numbered.flow, p, "name") == "Of b").unwrap();
    let of_page = serde_json::to_value(&said.page("design-x", false).boxes["number"].carries).unwrap();
    assert_eq!(of_page, json!({"element": "page-number"}));
    assert_eq!(in_box(&numbered.flow, &numbered.pages[first], "number-2"), "Chapter 2");
    let high = numbered.pages[first].boxes.iter().find(|b| &*b.name == "number-2").unwrap().room.height;
    assert!(high < 40.0, "as high as what is in it: {high}");
    // With its name again, the number stands in the box of the name, and that of the number prints nothing.
    let back = Laid { say: [("parts/chapter/together".to_owned(), json!("before"))].into(), ..Laid::default() };
    let back = book(&three(), &written(&d, &back));
    let first = back.pages.iter().find(|p| in_box(&back.flow, p, "name").contains("Of b")).unwrap();
    assert!(in_box(&back.flow, first, "number").is_empty());
    assert!(in_box(&back.flow, first, "name").starts_with("Chapter 2"));
}

/// Two pages laid by hand before all others, each with a box as large as the page for an element, and the document.
fn with_two(first: usize, second: usize) -> (Document, Design) {
    let all = doc(vec![told("a", 1, first), told("b", 1, second), told("c", 1, 300)]);
    let mut d = design(json!({}));
    d = lay_on(&all, &d, 1, Laying::Before { id: "x".into() }).0;
    d = lay_on(&all, &d, 1, Laying::After { id: "y".into() }).0;
    let whole = |id: &str| element(id, json!({"top": 0, "foot": 0}));
    let say = [("x", "a"), ("y", "b")].map(|(page, id)| (format!("pages/{}/boxes/one", own(page)), whole(id)));
    let d = written(&d, &Laid { say: say.into(), ..Laid::default() });
    (all, d)
}

fn count(names: &[String], name: &str) -> usize {
    names.iter().filter(|one| *one == name).count()
}

#[test]
fn a_page_is_added_after_all_that_come_again_and_stays_there() {
    let d = design(json!({}));
    let before = book(&three(), &d);
    let told = laid_of(&before, 0).unwrap();
    assert_eq!((told.repeats, told.added, told.runs), (Some(Repeats::One), false, true));
    assert!(laid_of(&before, 1).unwrap().added);
    let (d, after, laid) = lay_on(&three(), &d, 2, Laying::AfterRun { id: "x".into() });
    assert_eq!((names(&after).last(), laid.page), (Some(&own("x")), before.pages.len() + 1));
    let long = doc(vec![self::told("a", 1, 2000)]);
    let long = book(&long, &d);
    assert!(long.pages.len() > after.pages.len() && names(&long).last() == Some(&own("x")));
    assert_eq!(count(&names(&long), &own("x")), 1);
}

#[test]
fn a_page_that_is_moved_past_all_that_come_again_is_told_where_it_then_is() {
    let long = doc(vec![told("a", 1, 2000)]);
    let (d, _, _) = lay_on(&long, &design(json!({})), 2, Laying::After { id: "x".into() });
    let (d, before, _) = lay_on(&long, &d, 4, Laying::AfterRun { id: "y".into() });
    let last = before.pages.len();
    assert!(last > 6 && names(&before)[2] == own("x") && names(&before)[last - 1] == own("y"));
    let (d, after, laid) = lay_on(&long, &d, 3, Laying::Move { count: 1, to: last });
    assert_eq!((names(&after)[last - 2..].to_vec(), laid.page), (vec![own("x"), own("y")], last - 1));
    let (_, back, laid) = lay_on(&long, &d, last - 1, Laying::Move { count: 1, to: 2 });
    assert_eq!((names(&back)[1].clone(), laid.page), (own("x"), 2));
}

#[test]
fn a_page_comes_again_alone_or_with_the_one_that_faces_it_and_no_longer() {
    let (all, d) = with_two(900, 400);
    let before = book(&all, &d);
    assert_eq!(names(&before)[..3], [own("x"), own("y"), "text".into()]);
    // Alone: what is on it goes on on others like it, and the text comes after them as before.
    let (d, after, laid) = lay_on(&all, &d, 1, repeat(Repeats::One));
    assert_eq!(laid.page, 1);
    let x = count(&names(&after), &own("x"));
    assert!(x > 2 && names(&after)[x] == own("y"), "{:?}", names(&after));
    assert_eq!(count(&names(&after), "text"), count(&names(&before), "text"));
    let told = laid_of(&after, 1).unwrap();
    assert!(told.added && told.runs && told.repeats == Some(Repeats::One), "{told:?}");
    // What is said of one of them alone is not said in its design, which the others have too.
    let is_own = |book: &Book, n: usize| crate::tell::map::map(book, n).own;
    assert_eq!((is_own(&before, 0), is_own(&after, 0), is_own(&after, 1)), (true, false, false));
    let (_, one, _) = lay_on(&all, &d, 2, Laying::Design { name: "text".into(), every: false, id: "v".into() });
    assert_eq!(names(&one)[..3], [own("x"), own("v"), own("x")]);
    // Said of any of them, it comes no more.
    let (off, again, laid) = lay_on(&all, &d, 2, repeat(Repeats::Not));
    assert_eq!((names(&again), laid.page), (names(&before), 1));
    // The two that face each other: the first page stands alone at the right, so they are moved one on.
    let (d, first, _) = lay_on(&all, &off, 1, Laying::Before { id: "z".into() });
    let faces: Vec<bool> = (0..3).map(|n| laid_of(&first, n).unwrap().faces).collect();
    assert_eq!(faces, [false, true, true]);
    let (d, two, _) = lay_on(&all, &d, 3, repeat(Repeats::Two));
    let x = count(&names(&two), &own("x"));
    assert!(x > 2 && x == count(&names(&two), &own("y")), "{:?}", names(&two));
    assert_eq!(names(&two)[1..5], [own("x"), own("y"), own("x"), own("y")]);
    // A page put among them has an empty one that faces it.
    let (with, among, laid) = lay_on(&all, &d, 2, Laying::After { id: "w".into() });
    let (w, other) = (own("w"), format!("{}-2", own("w")));
    assert_eq!((names(&among)[3..5].to_vec(), laid.page), (vec![w.clone(), other.clone()], 4));
    // Where only one of those is left a page is left empty beside it, so that the two go on facing each other.
    for (gone, left) in [(4, other), (5, w)] {
        let (_, after, _) = lay_on(&all, &with, gone, Laying::Away);
        assert_eq!(names(&after)[3..7], [left, "-".into(), own("x"), own("y")]);
    }
    // They change sides, and one of them alone goes on.
    let (_, other, laid) = lay_on(&all, &d, 2, Laying::Move { count: 1, to: 4 });
    assert_eq!((names(&other)[1..3].to_vec(), laid.page), (vec![own("y"), own("x")], 3));
    let (_, one, laid) = lay_on(&all, &d, 2, Laying::Away);
    assert_eq!(count(&names(&one), &own("x")), 0);
    assert!(laid.gone.len() > 1 && laid.gone.iter().all(|n| names(&two)[n - 1] == own("x")), "{:?}", laid.gone);
    assert!(count(&names(&one), &own("y")) > 1);
}

#[test]
fn two_pages_come_again_together_as_they_would_where_one_of_them_came_again_alone_before() {
    let (all, d) = with_two(900, 900);
    // The first page stands alone at the right, so that they face each other when they are moved one on.
    let (d, _, _) = lay_on(&all, &d, 1, Laying::Before { id: "z".into() });
    let (_, at_once, _) = lay_on(&all, &d, 3, repeat(Repeats::Two));
    let (alone, _, _) = lay_on(&all, &d, 3, repeat(Repeats::One));
    let (_, after, _) = lay_on(&all, &alone, 3, repeat(Repeats::Two));
    assert_eq!(names(&after), names(&at_once));
}

#[test]
fn a_page_comes_again_for_the_boxes_that_have_it_do_so_and_the_text_of_another_ends_with_it() {
    let all = doc(vec![told("a", 1, 500), told("b", 1, 1200), told("c", 1, 300)]);
    let (d, _, _) = lay_on(&all, &design(json!({})), 1, Laying::Before { id: "x".into() });
    let half = |id: &str, at: Value| {
        let mut of = element(id, json!({"height": 240}));
        of.as_object_mut().unwrap().extend(at.as_object().unwrap().clone());
        of
    };
    let path = |name: &str| format!("pages/{}/boxes/{name}", own("x"));
    let say = [(path("one"), half("a", json!({"top": 0}))), (path("two"), half("b", json!({"foot": 0})))].into();
    let d = written(&d, &Laid { say, ..Laid::default() });
    let of = |book: &Book| {
        let pages: Vec<&crate::set::paging::Page> =
            book.pages.iter().filter(|page| page.design.as_deref() == Some(&own("x"))).collect();
        let over = |name: &str| -> Vec<usize> {
            let is = |page: &&&crate::set::paging::Page| page.boxes.iter().any(|b| &*b.name == name && b.over);
            pages.iter().filter(is).map(|page| page.number).collect()
        };
        (pages.len(), over("one"), over("two"))
    };
    // From the start neither has, and both are full.
    assert_eq!(of(&book(&all, &d)), (1, vec![1], vec![1]));
    // For the one, as many come as that needs; the other goes on on them, and is full on the last.
    let (d, one, laid) = lay_on(&all, &d, 1, repeat_for("one", Repeats::One));
    assert_eq!(laid.say[&format!("{}/adds", path("two"))], json!(false));
    let (count, _, over) = of(&one);
    assert!(count > 1);
    assert_eq!((of(&one).1, over), (vec![], vec![count]));
    // For both, as many as the longer needs; then for that alone, and it is said of the box.
    let (d, both, laid) = lay_on(&all, &d, 2, repeat_for("two", Repeats::One));
    assert_eq!(laid.say, [(format!("{}/adds", path("two")), json!(true))].into());
    let (more, one, two) = of(&both);
    assert!(more > count && one.is_empty() && two.is_empty());
    let (d, _, laid) = lay_on(&all, &d, 2, repeat_for("one", Repeats::Not));
    assert_eq!(laid.say, [(format!("{}/adds", path("one")), json!(false))].into());
    assert!(lay(&book(&all, &d), 1, &repeat_for("one", Repeats::Not)).is_none());
    // A page that is added among them is empty, though all there are are laid by hand.
    let (alone, _, _) = lay_on(&all, &d, both.pages.len(), Laying::Away);
    let (_, added, laid) = lay_on(&all, &alone, 1, Laying::After { id: "n".into() });
    assert!(added.pages[laid.page - 1].holds_nothing() && added.pages[laid.page - 1].boxes.is_empty());
    // For neither, it is there once.
    let (_, none, _) = lay_on(&all, &d, 1, repeat_for("two", Repeats::Not));
    assert_eq!((of(&none), laid_of(&none, 0).unwrap().repeats), ((1, vec![1], vec![1]), None));
    // So also the running text, where another box has its page come again.
    let say = [("pages/text/boxes/two".to_owned(), half("b", json!({"foot": 0, "order": 1, "away": 8})))].into();
    let d = written(&design(json!({})), &Laid { say, ..Laid::default() });
    let long = doc(vec![self::told("a", 1, 2500), self::told("b", 1, 500)]);
    let with = book(&long, &d);
    let (_, without, laid) = lay_on(&long, &d, 1, repeat_for("text", Repeats::Not));
    assert_eq!(laid.say, [("pages/text/boxes/text/adds".to_owned(), json!(false))].into());
    assert!(without.pages.len() > 1 && without.pages.len() < with.pages.len());
    let over = |page: &crate::set::paging::Page| page.boxes.iter().any(|b| &*b.name == "text" && b.over);
    assert!(over(without.pages.last().unwrap()) && !without.pages[..without.pages.len() - 1].iter().any(over));
}

#[test]
fn pages_that_come_again_are_moved_and_taken_away_all_together() {
    let (all, d) = with_two(900, 400);
    let (d, before, _) = lay_on(&all, &d, 1, repeat(Repeats::One));
    let x = count(&names(&before), &own("x"));
    let (_, moved, laid) = lay_on(&all, &d, 2, Laying::Move { count: 1, to: x + 2 });
    assert_eq!((&names(&moved)[0], laid.page), (&own("y"), 2));
    assert!(names(&moved)[1..=x].iter().all(|name| *name == own("x")), "{:?}", names(&moved));
    let (_, away, laid) = lay_on(&all, &d, 3, Laying::Away);
    assert_eq!((laid.let_go, laid.page), (vec![own("x")], 1));
    assert_eq!(names(&away)[..2], [own("y"), "text".into()]);
    // Those that the text goes on on can be taken away too: what is not in a box is then on no page, and nothing comes again.
    let text = names(&before).iter().position(|name| name == "text").unwrap() + 1;
    let gone = lay(&before, text, &Laying::Away).unwrap();
    let after = Book::new(read_whole(&all, &written(&d, &gone), &Nearer::default(), STYLE, None), written(&d, &gone));
    assert_eq!(count(&names(&after), "text"), 0);
    assert_eq!(count(&names(&after), &own("y")), 1);
}

#[test]
fn pages_that_come_again_are_one_run_though_the_writers_own_stand_among_them() {
    let long = doc(vec![told("a", 1, 1500)]);
    let (d, _, _) = lay_on(&long, &design(json!({})), 2, Laying::After { id: "x".into() });
    let (d, before, _) = lay_on(&long, &d, 4, Laying::AfterRun { id: "y".into() });
    let last = before.pages.len();
    assert!(names(&before)[2] == own("x") && names(&before)[last - 1] == own("y") && last > 6);
    let told: Vec<_> = (0..5).map(|n| laid_of(&before, n).unwrap()).map(|of| (of.repeats, of.added)).collect();
    let one = Some(Repeats::One);
    assert_eq!(told, [(one, false), (one, true), (None, false), (one, true), (one, true)]);
    // Moved, whichever of them is asked about, that stays among them; taken away or said not to come again, it is left.
    let (_, moved, laid) = lay_on(&long, &d, 5, Laying::Move { count: 1, to: last + 1 });
    assert_eq!((names(&moved)[..4].to_vec(), laid.page), (vec![own("y"), "text".into(), "text".into(), own("x")], 2));
    let (_, away, laid) = lay_on(&long, &d, 1, Laying::Away);
    assert_eq!(names(&away), [own("x"), own("y")]);
    // The writer's own page among them is not one of those that go.
    assert!(
        laid.gone.starts_with(&[1, 2, 4, 5]) && laid.gone.last() == Some(&(before.pages.len() - 1)),
        "{:?}",
        laid.gone
    );
    let (_, off, _) = lay_on(&long, &d, 4, repeat_for("text", Repeats::Not));
    assert_eq!(names(&off), ["text".into(), own("x"), own("y")]);
    // One of them that is changed by hand is one of them still, and a copy of one is the writer's own.
    let changed = Laying::Design { name: "text".into(), every: false, id: "z".into() };
    for (laying, at, repeats) in [(changed, 3, one), (Laying::Copy { id: "z".into() }, 4, None)] {
        let (_, after, _) = lay_on(&long, &d, 4, laying);
        let told = laid_of(&after, at).unwrap();
        assert_eq!((names(&after)[at].clone(), told.repeats, told.added), (own("z"), repeats, repeats.is_some()));
    }
}

/// What is said of the box of the running text of a design, as the window says it where that is deleted.
fn without_text(design: &Design, name: &str) -> Design {
    let say = [(format!("pages/{name}/boxes/text"), Value::Null)].into();
    written(design, &Laid { say, ..Laid::default() })
}

#[test]
fn the_last_page_is_taken_away_and_there_are_none_until_one_is_added() {
    let all = three();
    let were = book(&all, &design(json!({}))).pages.len();
    let (d, none, laid) = lay_on(&all, &design(json!({})), 1, Laying::Away);
    assert_eq!((none.pages.len(), laid.say), (0, [("uses/all/none".to_owned(), json!(true))].into()));
    assert!(were > 1 && laid.gone == (1..=were).collect::<Vec<_>>());
    // All that is told of it and made of it holds nothing.
    assert!(super::told::told(&none, &[]).pages.is_empty());
    assert!(lay(&none, 1, &Laying::Copy { id: "x".into() }).is_none());
    // What is written goes on being on none.
    let mut book = none;
    book.follow(read_whole(&doc(vec![told("a", 1, 900)]), &d, &Nearer::default(), STYLE, None));
    assert!(book.pages.is_empty());
    // One that is added is alone and empty, and has the text again where it is given a box for that.
    let (d, one, laid) = lay_on(&all, &d, 1, Laying::After { id: "x".into() });
    assert_eq!((names(&one), laid.page), (vec![own("x")], 1));
    assert!(one.pages[0].holds_nothing());
    let say = [(format!("pages/{}/boxes/text", own("x")), json!({"carries": "text"}))].into();
    let with = self::book(&all, &written(&d, &Laid { say, ..Laid::default() }));
    assert!(names(&with) == [own("x")] && in_box(&with.flow, &with.pages[0], "text").contains("Of a"));
    let (_, none, _) = lay_on(&all, &d, 1, Laying::Away);
    assert!(none.pages.is_empty());
    // Of a design whose further pages come only where they are needed too, though none of them has a box for a text.
    let bare = json!({"boxes": {"text": null}});
    let of_poster = json!({"pages": {"text": bare, "more": bare}, "uses": {"all": {"page": "text", "then": ["more"]}}});
    assert!(lay_on(&all, &design(of_poster), 1, Laying::Away).1.pages.is_empty());
}

#[test]
fn a_page_with_no_box_for_a_text_that_goes_on_is_a_page_as_any_other() {
    let long = doc(vec![told("a", 1, 1500)]);
    // The box is deleted from every page: those that came of it go, and one is left, which comes again no more.
    let (d, _, _) = lay_on(&long, &design(json!({})), 1, Laying::Before { id: "x".into() });
    let (d, off, _) = lay_on(&long, &d, 2, repeat_for("text", Repeats::Not));
    assert_eq!(names(&off), [own("x"), "text".into()]);
    let d = without_text(&d, "text");
    let bare = book(&long, &d);
    assert_eq!(names(&bare), [own("x"), "text".into()]);
    let told = laid_of(&bare, 1).unwrap();
    assert!(told.once && told.repeats.is_none() && !told.added && !told.stays, "{told:?}");
    let (d, one, _) = lay_on(&long, &d, 2, Laying::Away);
    assert_eq!(names(&one), [own("x")]);
    assert!(lay_on(&long, &d, 1, Laying::Away).1.pages.is_empty());
    // Also of one that was said to come again.
    let row = json!({"page": {"design": "page-x", "repeats": "one"}, "then": ["text"]});
    let of_hand = json!({"page-x": {"own": true, "based": "text", "boxes": {"text": null}}});
    let short = doc(vec![self::told("a", 1, 30)]);
    let one = book(&short, &design(json!({"pages": of_hand, "uses": {"all": row}})));
    assert_eq!((names(&one), laid_of(&one, 0).unwrap().repeats), (vec![own("x"), "text".into()], None));
}

#[test]
fn a_page_that_the_text_does_not_need_is_taken_away_by_itself() {
    let long = doc(vec![told("a", 1, 1500)]);
    let changed = Laying::Design { name: "text".into(), every: false, id: "z".into() };
    let (d, before, _) = lay_on(&long, &design(json!({})), 3, changed);
    assert!(before.pages.len() > 4 && laid_of(&before, 2).unwrap().added);
    // Its box for the text was deleted from it alone.
    let without = without_text(&d, &own("z"));
    let bare = book(&long, &without);
    let of = |book: &Book, n: usize| laid_of(book, n).map(|of| (of.once, of.added, of.repeats)).unwrap();
    assert_eq!(names(&bare)[1..4], ["text".into(), own("z"), "text".into()]);
    assert_eq!((of(&bare, 2), of(&bare, 3)), ((true, false, None), (false, true, Some(Repeats::One))));
    let (_, gone, _) = lay_on(&long, &without, 3, Laying::Away);
    assert_eq!((count(&names(&gone), &own("z")), names(&gone).len()), (0, bare.pages.len() - 1));
    // Or the text has come to be shorter, and it stands there for what was changed on it.
    let short = doc(vec![told("a", 1, 30)]);
    let spare = book(&short, &d);
    assert_eq!((names(&spare), of(&spare, 1)), (vec!["text".into(), own("z")], (true, false, None)));
    let (_, gone, laid) = lay_on(&short, &d, 2, Laying::Away);
    assert_eq!((names(&gone), laid.let_go, laid.gone), (vec!["text".into()], vec![own("z")], vec![2]));
    // Where the pages come again no more, that which was changed stays.
    let (_, off, _) = lay_on(&long, &d, 1, repeat_for("text", Repeats::Not));
    assert_eq!(names(&off), ["text".into(), own("z")]);
}

#[test]
fn the_only_page_of_an_element_is_there_for_its_text_and_goes_when_it_has_no_box_for_that() {
    let all = doc(vec![told("a", 1, 400), told("b", 1, 60), told("c", 1, 200)]);
    let before = book(&all, &design(json!({})));
    let page = before.pages.iter().position(|p| in_box(&before.flow, p, "text").contains("Of b")).unwrap() + 1;
    let pages = Laying::PagesOf { element: "b".into(), id: "b".into(), names: ("B, first page".into(), "B".into()) };
    let (mut d, _, _) = lay_on(&all, &design(json!({})), page, pages);
    let row = [("page", json!({"design": "design-b", "repeats": "one"})), ("then", json!([]))];
    let say = row.map(|(name, said)| (format!("uses/#b/{name}"), said)).into();
    d = written(&d, &Laid { say, ..Laid::default() });
    let two = book(&all, &d);
    let its = two.pages.iter().filter(|page| page.on.is_some()).count();
    assert_eq!(its, 1, "{:?}", names(&two));
    let at = two.pages.iter().position(|page| page.on.is_some()).unwrap() + 1;
    assert!(laid_of(&two, at - 1).unwrap().stays && lay(&two, at, &Laying::Away).is_none());
    // Without the box it is as any other. When it is gone what stood there is told of, and the rest is as it was.
    let bare = without_text(&d, two.pages[at - 1].design.as_deref().unwrap());
    assert!(!laid_of(&book(&all, &bare), at - 1).unwrap().stays);
    let (d, after, laid) = lay_on(&all, &bare, at, Laying::Away);
    assert_eq!(laid.say, [("uses/#b/none".to_owned(), json!(true))].into());
    let seen: String = after.pages.iter().map(|page| in_box(&after.flow, page, "text")).collect();
    assert!(seen.contains("Of a") && !seen.contains("Of b") && seen.contains("Of c"));
    assert_eq!(after.pages.iter().filter(|page| page.boxless.is_some()).count(), 1);
    // So also where it is the first of all.
    let first = Laid { say: [("uses/#a/none".to_owned(), json!(true))].into(), ..Laid::default() };
    let without_first = book(&all, &written(&d, &first));
    let over = |of: &super::told::Trouble| matches!(of, super::told::Trouble::Over { page: 1, .. });
    assert!(super::told::told(&without_first, &[]).trouble.iter().any(over));
    // As if it had been made so from the start.
    let mut follows = book(&all, &d);
    follows.follow(read_whole(&all, &d, &Nearer::default(), STYLE, None));
    assert_eq!(names(&follows), names(&after));
}

/// A page comes again since its box `one` is to be on every page like it: as the window writes it, which has the box
/// said for all of them.
fn again_with_its_box(all: &Document, d: &Design, page: usize, name: &str, id: &str) -> (Design, Book) {
    let (d, _, laid) = lay_on(all, d, page, Laying::Again { id: id.into() });
    assert_eq!(laid.page, page);
    let mut alone = serde_json::to_value(&d.pages[name]).unwrap();
    let one = alone["boxes"].as_object_mut().unwrap().remove("one").unwrap();
    let say = [(format!("pages/{name}"), alone), (format!("pages/{}/boxes/one", own(id)), one)].into();
    let d = written(&d, &Laid { let_go: vec![name.into()], say, ..Laid::default() });
    let after = book(all, &d);
    (d, after)
}

#[test]
fn a_page_comes_again_with_a_box_that_is_to_be_on_every_page_like_it_and_what_else_is_on_it_stays_there() {
    let (all, d) = with_two(900, 400);
    let mark = json!({"carries": "nothing", "empty": true, "top": 0, "height": 20, "outer": 0, "width": 20});
    let more = [("top", json!(90)), ("boxes/mark", mark)];
    let say = more.into_iter().map(|(path, said)| (format!("pages/{}/{path}", own("x")), said)).collect();
    let d = written(&d, &Laid { say, ..Laid::default() });
    let none_like = |book: &Book| [0, 1].map(|n| laid_of(book, n).unwrap().none_like);
    let before = book(&all, &d);
    let (d, after) = again_with_its_box(&all, &d, 1, &own("x"), "r");
    assert_eq!([none_like(&before), none_like(&after)], [[true, true], [false, false]]);
    let r = count(&names(&after), &own("r"));
    assert!(r > 1 && names(&after)[..2] == [own("x"), own("r")] && names(&after)[r + 1] == own("y"));
    // Its look goes along, and its other box does not.
    let has = |n: usize| after.pages[n].boxes.iter().any(|of| &*of.name == "mark");
    assert_eq!((has(0), has(1), after.pages[1].margins[2]), (true, false, 90.0));
    // It is the first of those, which are moved and taken away with it.
    let (one, next) = (laid_of(&after, 0).unwrap(), laid_of(&after, 1).unwrap());
    assert_eq!(
        (one.repeats, one.added, next.repeats, next.added),
        (Some(Repeats::One), false, Some(Repeats::One), true)
    );
    let (_, moved, laid) = lay_on(&all, &d, 1, Laying::Move { count: 1, to: r + 3 });
    assert_eq!((names(&moved)[..3].to_vec(), laid.page), (vec![own("y"), own("x"), own("r")], 2));
    let (_, away, laid) = lay_on(&all, &d, 1, Laying::Away);
    assert_eq!((&names(&away)[0], laid.let_go), (&own("y"), vec![own("r"), own("x")]));
    // It comes no more: that page is left as it is. And it does not come where nothing on it has more to come.
    let (_, off, _) = lay_on(&all, &d, 2, repeat(Repeats::Not));
    assert_eq!(names(&off)[..2], [own("x"), own("y")]);
    let (short, d) = with_two(20, 400);
    let (_, after) = again_with_its_box(&short, &d, 1, &own("x"), "r");
    assert_eq!(names(&after)[..2], [own("x"), own("y")]);
    // One of those that come again has others like it already.
    assert!(lay(&after, 1, &Laying::Again { id: "q".into() }).is_none());
    assert!(lay(&book(&all, &design(json!({}))), 1, &Laying::Again { id: "q".into() }).is_none());
}

#[test]
fn a_page_whose_box_is_to_be_on_every_page_like_it_comes_again_with_the_one_that_faces_it_where_that_does() {
    let (all, d) = with_two(900, 900);
    let (d, _, _) = lay_on(&all, &d, 1, Laying::Before { id: "z".into() });
    let (d, before, _) = lay_on(&all, &d, 3, repeat(Repeats::One));
    assert_eq!(names(&before)[1..4], [own("x"), own("y"), own("y")]);
    let (d, after) = again_with_its_box(&all, &d, 2, &own("x"), "r");
    assert_eq!(names(&after)[1..6], [own("x"), own("y"), own("r"), own("y"), own("r")]);
    let told = [1, 2, 3].map(|n| laid_of(&after, n).unwrap());
    assert_eq!(told.map(|of| (of.repeats, of.added)), [false, false, true].map(|added| (Some(Repeats::Two), added)));
    // One of the two taken away, the other comes again alone.
    let (_, one, _) = lay_on(&all, &d, 3, Laying::Away);
    assert_eq!(names(&one)[1..4], [own("x"), own("r"), own("r")]);
}

/// The design with a box as large as the page for an element, on a page that was laid by hand.
fn with_one(design: &Design, name: &str, of: &str) -> Design {
    let say = [(format!("pages/{name}/boxes/one"), element(of, json!({"top": 0, "foot": 0})))].into();
    written(design, &Laid { say, ..Laid::default() })
}

#[test]
fn a_page_amid_a_text_comes_again_and_the_text_goes_on_after_the_last_of_them_or_beside_each() {
    let all = doc(vec![told("a", 1, 1500), told("b", 1, 900)]);
    let made = |said: Value| {
        let (d, _, _) = lay_on(&all, &design(said), 1, Laying::After { id: "x".into() });
        let before = with_one(&d, &own("x"), "b");
        assert!(laid_of(&book(&all, &before), 1).unwrap().none_like);
        (before.clone(), again_with_its_box(&all, &before, 2, &own("x"), "r").1)
    };
    // Where no pages face each other, one after the other for as long as there is more of what is in the box.
    let (d, after) = made(json!({"single": true}));
    let (laid, r) = (names(&after), count(&names(&after), &own("r")));
    assert!(r > 1 && laid[..2] == ["text".to_owned(), own("x")], "{laid:?}");
    assert!(laid[2..r + 2].iter().all(|name| *name == own("r")), "{laid:?}");
    assert!(laid.len() > r + 3 && laid[r + 2..].iter().all(|name| name == "text"), "{laid:?}");
    let first = |book: &Book, n: usize| book.pages[n].from.at;
    assert_eq!(first(&after, r + 2), first(&book(&all, &d), 2));
    // With the page of the text that faces it, where they do.
    let (_, after) = made(json!({}));
    assert_eq!(names(&after)[..6], ["text".to_owned(), own("x"), "text".into(), own("r"), "text".into(), own("r")]);
    assert_eq!(names(&after).last().map(String::as_str), Some("text"));
    // One that follows the text has none like it.
    let (_, _, after, _) = follow_on(&all, (&d, &[]), 2, Laying::Follow { id: "n".into() });
    let n = after.pages.iter().position(|page| page.follows.is_some()).unwrap();
    assert!(!laid_of(&after, n).unwrap().none_like && lay(&after, n + 1, &Laying::Again { id: "q".into() }).is_none());
}

#[test]
fn a_page_among_those_of_an_element_that_has_its_own_comes_again_there_and_on_no_page_after_them() {
    let all = doc(vec![told("a", 1, 400), told("b", 1, 1500), told("c", 1, 900), told("e", 1, 900)]);
    let before = book(&all, &design(json!({})));
    let page = before.pages.iter().position(|p| in_box(&before.flow, p, "text").contains("Of b")).unwrap() + 1;
    let pages = Laying::PagesOf { element: "b".into(), id: "b".into(), names: ("B, first page".into(), "B".into()) };
    let (d, _, laid) = lay_on(&all, &design(json!({})), page, pages);
    let (d, _, laid) = lay_on(&all, &d, laid.page, Laying::After { id: "x".into() });
    let at = laid.page - 1;
    let (_, after) = again_with_its_box(&all, &with_one(&d, &own("x"), "c"), at + 1, &own("x"), "r");
    // It is made on what the pages of that element are made on, and comes with the one of those that faces it.
    let its = |n: usize| laid_of(&after, n).unwrap();
    assert_eq!((its(at).based, its(at + 2).based), (Some(own("r")), Some("design-b-2".into())));
    let laid = names(&after);
    assert_eq!(laid[at - 1..at + 3], ["design-b".to_owned(), own("x"), "design-b-2".into(), own("r")]);
    let last = laid.iter().rposition(|name| *name == own("r")).unwrap();
    assert!(last > at + 2 && laid[..at - 1].iter().chain(&laid[last + 2..]).all(|name| name == "text"), "{laid:?}");
    assert!(laid.len() > last + 2, "{laid:?}");
}

/// Lays a page as the window writes it where some pages follow the text: that which one was, where it does so no longer,
/// is taken out of those adjustments, and what follows it now is put in.
fn follow_on(
    doc: &Document,
    (design, all): (&Design, &[Value]),
    page: usize,
    laying: Laying,
) -> (Design, Vec<Value>, Book, Laid) {
    let made = |design: &Design, all: &[Value]| {
        let nearer = Nearer { adjusted: serde_json::from_value(json!(all)).unwrap(), ..Nearer::default() };
        let book = Book::new(read_whole(doc, design, &nearer, STYLE, None), design.clone());
        nothing_is_lost(&book.flow, &book.pages);
        maps_are_right(doc, &book);
        book
    };
    let before = made(design, all);
    let laid = lay(&before, page, &laying).unwrap_or_else(|| panic!("{laying:?} on page {page}"));
    let mut all = all.to_vec();
    if matches!(laying, Laying::Away | Laying::Stay | Laying::Move { .. }) {
        all.retain(|one| Some(one["said"]["design"].as_str().unwrap()) != before.pages[page - 1].design.as_deref());
    }
    if let Some(follows) = &laid.follows {
        let Spot { place, at } = &follows.from;
        all.push(json!({
            "id": format!("a{}", all.len()), "element": place.element, "on": "after",
            "from": {"steps": place.steps, "at": at}, "said": {"design": follows.design, "order": follows.order},
        }));
    }
    let design = written(design, &laid);
    let after = made(&design, &all);
    (design, all, after, laid)
}

#[test]
fn a_page_that_is_made_to_come_again_takes_what_was_said_of_it_alone_along() {
    let d =
        design(json!({"pages": {"opening": {"inner": 40}}, "uses": {"all": {"page": "opening", "then": ["text"]}}}));
    let letter = json!({"steps": [{"block": 1}], "at": 0});
    let all = [
        json!({"id": "1", "element": "a", "on": "page", "from": letter, "said": {"top": 90}}),
        json!({"id": "2", "element": "a", "on": "box", "box": "mark", "drawn": true, "from": letter,
            "said": {"carries": "nothing", "empty": true, "outer": -90, "width": 80, "top": 0, "height": 40}}),
    ];
    let doc = doc(vec![told("a", 1, 900)]);
    let (_, _, after, laid) = follow_on(&doc, (&d, &all), 1, repeat_for("text", Repeats::One));
    assert_eq!(laid.alone, [1]);
    assert_eq!(laid.say[&format!("pages/{}", own("q"))], json!({"own": true, "based": "opening", "top": 90}));
    let margins = |n: usize| (after.pages[n].margins[0], after.pages[n].margins[2]);
    assert_eq!((names(&after)[..2].to_vec(), margins(0), margins(1)), (vec![own("q"); 2], (40.0, 90.0), (40.0, 90.0)));
    // With a box that was drawn there it is given one of its own, which others made as it do not have.
    let words = json!({"carries": {"element": "b"}, "outer": -90, "width": 80, "top": 0, "height": 40});
    let drawn = json!({"id": "3", "element": "a", "on": "box", "box": "words", "drawn": true, "from": all[0]["from"], "said": words});
    let two = self::doc(vec![told("a", 1, 900), told("b", 1, 400)]);
    let (_, _, _, laid) = follow_on(&two, (&d, &[drawn]), 1, repeat_for("words", Repeats::One));
    assert_eq!(laid.say[&format!("pages/{}", own("q"))], json!({"own": true, "based": "opening"}));
    // One that nothing was said of has its design.
    let (_, after, laid) = lay_on(&doc, &d, 1, repeat_for("text", Repeats::One));
    assert_eq!((laid.alone.len(), names(&after)[1].as_str()), (0, "opening"));
}

#[test]
fn a_page_follows_the_text_or_is_always_this_page_and_others_are_put_beside_it() {
    let d = design(json!({}));
    let long = |a: usize| doc(vec![told("a", 1, a), told("b", 1, 200)]);
    let text = long(900);
    let (d, _, _) = lay_on(&text, &d, 2, Laying::After { id: "x".into() });
    let said = json!({"carries": {"words": "Here"}, "top": 0, "height": 20});
    let d =
        Design::changed(serde_json::to_value(&d).unwrap(), &Said::from_iter([("pages/page-x/boxes/one".into(), said)]))
            .unwrap()
            .0;
    let before = book(&text, &d);
    let told = laid_of(&before, 2).unwrap();
    assert!(told.can_follow && told.follows.is_none(), "{told:?}");
    // It stands where it stood, with its boxes, and is of no row; nor is the page after it another for that.
    let (d, all, after, laid) = follow_on(&text, (&d, &[]), 3, Laying::Follow { id: "n".into() });
    assert_eq!((names(&after), laid.page), (names(&before), 3));
    assert!(after.pages[2].follows.is_some() && after.pages[2].boxes.iter().any(|of| &*of.name == "one"));
    let told = laid_of(&after, 2).unwrap();
    assert!(
        told.follows.as_deref() == Some("a") && told.own && told.once && told.based.as_deref() == Some("text"),
        "{told:?}"
    );
    let next = laid_of(&after, 3).unwrap();
    assert!(next.added && next.repeats == Some(Repeats::One), "{next:?}");
    assert_eq!(next.design, laid_of(&after, 0).unwrap().design);
    // More text before it, and it is further on; a page of the row would be where it was.
    let nearer = Nearer { adjusted: serde_json::from_value(json!(all)).unwrap(), ..Nearer::default() };
    let longer = doc(vec![self::told("z", 1, 900), self::told("a", 1, 900), self::told("b", 1, 200)]);
    let further = Book::new(read_whole(&longer, &d, &nearer, STYLE, None), d.clone());
    assert!(names(&further).iter().position(|name| *name == own("x")).unwrap() > 3);
    // Others beside it follow the same letter, before and after it.
    let (d, all, _, laid) = follow_on(&text, (&d, &all), 3, Laying::After { id: "y".into() });
    assert_eq!(laid.page, 4);
    let (d, all, _, _) = follow_on(&text, (&d, &all), 3, Laying::After { id: "z".into() });
    let (d, all, many, _) = follow_on(&text, (&d, &all), 3, Laying::Before { id: "w".into() });
    assert_eq!(names(&many)[2..6], [own("w"), own("x"), own("z"), own("y")]);
    // Moved among them, and after the next page with text.
    let (_, _, moved, laid) = follow_on(&text, (&d, &all), 3, Laying::Move { count: 1, to: 6 });
    assert_eq!((names(&moved)[2..6].to_vec(), laid.page), (vec![own("x"), own("z"), own("w"), own("y")], 5));
    let (d, all, moved, laid) = follow_on(&text, (&d, &all), 3, Laying::Move { count: 1, to: 8 });
    assert_eq!(
        (names(&moved)[2..7].to_vec(), laid.page),
        (vec![own("x"), own("z"), own("y"), "text".into(), own("w")], 7)
    );
    // One is taken away with what its design said, and one is a page of the row, after the other that follows its letter.
    let (d, all, away, laid) = follow_on(&text, (&d, &all), 5, Laying::Away);
    assert_eq!((laid.let_go, count(&names(&away), &own("y"))), (vec![own("y")], 0));
    let (_, all, stays, laid) = follow_on(&text, (&d, &all), 3, Laying::Stay);
    assert_eq!((names(&stays)[2..4].to_vec(), laid.page), (vec![own("z"), own("x")], 4));
    assert!(stays.pages[3].follows.is_none() && all.len() == 2);
    let told = laid_of(&stays, 3).unwrap();
    assert!(told.once && told.own && told.can_follow, "{told:?}");
}

#[test]
fn a_page_before_all_text_follows_none_and_a_page_moved_past_one_that_follows_stands_after_it() {
    let text = doc(vec![told("a", 1, 900)]);
    let (d, first, _) = lay_on(&text, &design(json!({})), 1, Laying::Before { id: "x".into() });
    assert!(!laid_of(&first, 0).unwrap().can_follow);
    assert!(lay(&first, 1, &Laying::Follow { id: "n".into() }).is_none());
    // One whose design is not its own has one made on that.
    let d = Design::changed(
        serde_json::to_value(&d).unwrap(),
        &Said::from_iter([
            ("pages/plate".into(), json!({"boxes": {"text": null}})),
            ("uses/all/then".into(), json!(["text", "plate", "text"])),
        ]),
    )
    .unwrap()
    .0;
    let (d, all, after, laid) = follow_on(&text, (&d, &[]), 3, Laying::Follow { id: "p".into() });
    assert_eq!((names(&after)[..4].to_vec(), laid.page), (vec![own("x"), "text".into(), own("p"), "text".into()], 3));
    assert_eq!(laid_of(&after, 2).unwrap().based.as_deref(), Some("plate"));
    let (_, _, moved, _) = follow_on(&text, (&d, &all), 1, Laying::Move { count: 1, to: 3 });
    assert_eq!(names(&moved)[..4], ["text".to_owned(), own("p"), own("x"), "text".into()]);
}

#[test]
fn an_element_is_given_pages_of_its_own_made_on_those_it_stands_on() {
    let d = design(json!({}));
    let before = book(&three(), &d);
    let page = before.pages.iter().position(|p| in_box(&before.flow, p, "text").contains("Of b")).unwrap() + 1;
    let of = |element: &str| {
        let names = ("B, first page".into(), "B".into());
        Laying::PagesOf { element: element.into(), id: "x".into(), names }
    };
    let (made, after, laid) = lay_on(&three(), &d, page, of("b"));
    let called: Vec<Option<String>> = designs_of(&made).into_iter().map(|design| design.called).collect();
    assert!(called.contains(&Some("B, first page".into())) && called.contains(&Some("B".into())), "{called:?}");
    // It is the first of them that is seen then, and not the one with the end of what is before it.
    assert_eq!(after.pages[laid.page - 1].design.as_deref(), Some("design-x"));
    let of_b: Vec<&str> = after.pages.iter().filter(|p| p.on.is_some()).filter_map(|p| p.design.as_deref()).collect();
    assert_eq!(of_b[0], "design-x");
    assert!(of_b[1..].iter().all(|name| *name == "design-x-2"), "{of_b:?}");
    assert!(lay(&before, page, &of("nowhere")).is_none());
}
