//! The designs of pages that a document has, as they are shown to be chosen for a page.

use serde_json::json;

use super::designs::{DesignShown, designs_of};
use crate::page_tests::design;

fn named<'a>(all: &'a [DesignShown], name: &str) -> &'a DesignShown {
    all.iter().find(|d| d.name == name).unwrap_or_else(|| panic!("no design {name} in {all:?}"))
}

#[test]
fn text_comes_first_then_the_types_own_then_those_made_of_a_page_by_what_they_are_called() {
    let d = design(json!({"pages": {
        "opening": {},
        "quiet": {"boxes": {"number": null}},
        "design-b": {"name": "Two texts and a song", "based": "text"},
        "design-a": {"name": "A wide one", "based": "text"},
        "page-x": {"own": true, "based": "text"},
    }}));
    let all = designs_of(&d);
    let names: Vec<&str> = all.iter().map(|d| d.name.as_str()).collect();
    assert_eq!(names, ["text", "opening", "quiet", "design-a", "design-b"]);
    assert_eq!(named(&all, "design-b").called.as_deref(), Some("Two texts and a song"));
    assert_eq!(named(&all, "opening").called, None);
}

#[test]
fn a_pages_own_design_is_not_among_them() {
    let d = design(json!({"pages": {"page-x": {"own": true, "based": "text", "boxes": {"b": {"top": 0}}}}}));
    assert!(designs_of(&d).iter().all(|d| !d.name.starts_with("page-")));
}

#[test]
fn text_is_there_though_the_design_says_nothing_of_it() {
    let mut d = design(json!({}));
    d.pages.clear();
    let all = designs_of(&d);
    assert_eq!(all.len(), 1);
    assert_eq!(all[0].name, "text");
    assert_eq!(all[0].boxes.iter().map(|b| b.carries.as_str()).collect::<Vec<_>>(), ["text"]);
}

#[test]
fn the_running_text_stands_within_the_margins_of_a_page_at_the_right() {
    // 340 wide and high, 20 at the top, foot and spine, 100 at the outer edge.
    let all = designs_of(&design(json!({})));
    let text = named(&all, "text");
    assert_eq!((text.width, text.height), (340.0, 340.0));
    let b = &text.boxes[0];
    assert_eq!((b.name.as_str(), b.carries.as_str()), ("text", "text"));
    assert_eq!((b.x, b.y, b.width, b.height), (20.0, 20.0, 220.0, 300.0));
    assert_eq!(b.columns, [(20.0, 220.0)]);
}

#[test]
fn a_box_has_its_place_what_it_carries_its_columns_and_its_ground() {
    let d = design(json!({
        "colours": {"sea": "#b8ccd2"},
        "pages": {"two": {
            "boxes": {
                "text": {"columns": 2, "gap": 20, "top": 100},
                "photo": {"carries": {"figure": ""}, "from": "page", "top": 0, "inner": 0, "outer": 0, "height": 90, "ground": "@sea"},
                "waits": {"carries": "nothing", "empty": true, "outer": 0, "width": 50, "top": 0, "height": 50, "border": "#000000"},
            }
        }}
    }));
    let all = designs_of(&d);
    let two = named(&all, "two");
    let of = |name: &str| two.boxes.iter().find(|b| b.name == name).unwrap();
    let text = of("text");
    assert_eq!((text.y, text.height), (120.0, 200.0));
    assert_eq!(text.columns, [(20.0, 100.0), (140.0, 100.0)]);
    let photo = of("photo");
    assert_eq!(
        (photo.carries.as_str(), photo.x, photo.y, photo.width, photo.height),
        ("figure", 0.0, 0.0, 340.0, 90.0)
    );
    assert_eq!(photo.ground.as_deref(), Some("#b8ccd2"));
    let waits = of("waits");
    assert_eq!(waits.carries, "nothing");
    assert!(waits.empty && waits.border);
    assert_eq!((waits.x, waits.width), (190.0, 50.0));
}

#[test]
fn what_is_the_same_on_every_page_is_a_line_high_and_what_stands_by_its_line_is_not_shown() {
    let d = design(json!({"pages": {"text": {
        "grid": 13,
        "boxes": {
            "number": {"carries": {"element": "page-number"}, "same": true, "foot": -34, "width": 30},
            "notes": {"carries": "notes", "by": "line", "outer": -90, "width": 80},
        }
    }}}));
    let all = designs_of(&d);
    let text = named(&all, "text");
    assert!(text.boxes.iter().all(|b| b.name != "notes"));
    let number = text.boxes.iter().find(|b| b.name == "number").unwrap();
    assert_eq!(number.carries, "element");
    assert_eq!(number.height, 13.0);
    // Its foot is 34 below the margin at the foot of the page.
    assert_eq!(number.y + number.height, 340.0 - 20.0 + 34.0);
}

#[test]
fn a_design_made_of_a_page_shows_its_boxes_waiting_as_nothing() {
    let d = design(json!({"pages": {"design-a": {
        "name": "Two texts and a song",
        "based": "text",
        "boxes": {"first": {"carries": "nothing", "empty": true, "top": 0, "height": 100}, "text": null},
    }}}));
    let all = designs_of(&d);
    let made = named(&all, "design-a");
    assert_eq!(
        made.boxes.iter().map(|b| (b.name.as_str(), b.carries.as_str())).collect::<Vec<_>>(),
        [("first", "nothing")]
    );
}
