//! Every option of every choice that the types which come with Glaukopis offer, on the pages of a small document: what
//! the boxes of a page show is of the elements that the type brings, is printed, and stands over nothing else that is
//! written there. How it looks is nobody's here.

use std::collections::BTreeSet;

use serde_json::Value;

use super::page_tests::made_design;
use super::types_tests::{brought, every_type, of_style, of_type_with, offered};
use crate::read::reading_tests::{read_in, tree};
use crate::set::book::Book;
use crate::set::flow_tests::prose;
use crate::tell::map::{MapBox, map};
use glaukopis_base::testing::side_by_side;
use glaukopis_document::fixtures::text;
use glaukopis_document::{Contributor, Document};

/// An option of a choice, by their ids.
type Chosen = (String, String);

/// The options that are tried of each type, of those that say something of the boxes of a page: each with each of
/// another choice, or alone where no other choice says such. A type that has all of another is that.
fn all_tried() -> Vec<(&'static str, Vec<Chosen>)> {
    let mut seen = BTreeSet::new();
    let mut all = Vec::new();
    for id in every_type() {
        let (of, choices) = offered(id);
        if !seen.insert(format!("{of:?} {choices}")) {
            continue;
        }
        let options = |choice: &Value| -> Vec<Chosen> {
            let named = |of: &Value| of["id"].as_str().unwrap().to_owned();
            let of_boxes = |one: &&Value| one["design"].to_string().contains("\"boxes\"");
            let options = choice["options"].as_array().unwrap().iter().filter(of_boxes);
            options.map(|one| (named(choice), named(one))).collect()
        };
        let choices: Vec<Vec<Chosen>> = choices.as_array().into_iter().flatten().map(options).collect();
        let mut tried: Vec<Vec<Chosen>> = Vec::new();
        for (n, choice) in choices.iter().enumerate() {
            for one in choice {
                tried.extend(choices[n + 1..].iter().flatten().map(|other| vec![one.clone(), other.clone()]));
            }
        }
        if tried.is_empty() {
            tried.push(vec![]);
            tried.extend(choices.into_iter().flatten().map(|one| vec![one]));
        }
        all.extend(tried.into_iter().map(|chosen| (id, chosen)));
    }
    all
}

/// A document with something for every box of a type to show.
fn a_document(id: &str) -> Document {
    let written = "The First\n  Its Beginning\n    A Detail\n  Its End\nThe Second\n  More of It";
    // What is under the first goes on over a page of any size.
    let long = |n: usize| [1, 7, 3, 2].get(n).copied().unwrap_or(1);
    let mut doc = tree(written, |n| (0..long(n)).map(|p| prose(60, n * 3 + p)).collect());
    doc.title = vec![text("On Owls")];
    doc.subtitle = Some("Seen from Below".into());
    doc.date = Some("1 May".into());
    doc.contributors = vec![Contributor {
        name: "Minerva Strix".into(),
        affiliation: Some("The River".into()),
        email: Some("strix@example.org".into()),
        ..Default::default()
    }];
    doc.boxed = brought(id);
    doc
}

/// Whether some words of a box stand over some of another. What is turned is told as if it were not.
fn stands_over(one: &MapBox, other: &MapBox) -> bool {
    let words = |of: &MapBox| -> Vec<[f64; 4]> {
        let things = of.things.iter().filter(|thing| of.turn == 0.0 && thing.turn == 0.0);
        let lines = things.flat_map(|thing| thing.lines.iter().flatten());
        lines
            .flat_map(|line| line.words.iter().map(|word| [word.0, line.y, word.0 + word.1, line.y + line.height]))
            .collect()
    };
    let others = words(other);
    // As much as the letters of two lines close to each other may come into each other's room.
    let deep = |a: [f64; 4], b: [f64; 4], n: usize| a[n + 2].min(b[n + 2]) - a[n].max(b[n]);
    words(one).iter().any(|a| others.iter().any(|b| deep(*a, *b, 0) > 0.5 && deep(*a, *b, 1) > 2.0))
}

#[test]
fn what_the_boxes_of_every_type_show_is_there_whatever_is_chosen_and_over_nothing_else() {
    let all = all_tried();
    let name = |(id, chosen): &(&str, Vec<Chosen>)| {
        let chosen = chosen.iter().map(|(choice, option)| format!(" {choice} {option}"));
        std::iter::once((*id).to_owned()).chain(chosen).collect::<String>()
    };
    let faults = side_by_side(&all, name, |one @ (id, chosen)| {
        let chosen: Vec<(&str, &str)> = chosen.iter().map(|(choice, option)| (&**choice, &**option)).collect();
        let doc = a_document(id);
        let design = made_design(&doc, &of_type_with(id, &chosen));
        let mut faults = BTreeSet::new();
        // The boxes that show an element that is said, by their pages.
        let mut to_show = BTreeSet::new();
        for (page, left) in design.pages.keys().flat_map(|page| [(page, false), (page, true)]) {
            for (of, element) in
                design.page(page, left).boxes.iter().filter_map(|(of, b)| Some((of, b.carries.element()?)))
            {
                if element.is_empty() {
                    continue;
                }
                to_show.insert(format!("{page}/{of}"));
                if doc.boxed.iter().all(|there| there.element.as_deref() != Some(element)) {
                    faults.insert(format!("{page}/{of} shows “{element}”, which the type does not bring"));
                }
            }
        }
        let book = Book::new(read_in(&doc, &design, &of_style(id)), design);
        let (mut printed, mut empty) = (BTreeSet::new(), BTreeSet::new());
        for n in 0..book.pages.len() {
            let map = map(&book, n);
            let page = map.design.clone().unwrap_or_default();
            for (nth, one) in map.boxes.iter().enumerate() {
                printed.insert(format!("{page}/{}", one.name));
                for other in map.boxes[nth + 1..].iter().filter(|other| stands_over(one, other)) {
                    faults.insert(format!("{page}/{} and {} stand over each other", one.name, other.name));
                }
            }
            empty.extend(map.empty.iter().map(|of| format!("{page}/{}", of.name)));
        }
        let nothing = empty.difference(&printed).filter(|of| to_show.contains(*of));
        faults.extend(nothing.map(|of| format!("{of} shows nothing")));
        faults.into_iter().map(|fault| format!("{}: {fault}", name(one))).collect::<Vec<_>>()
    });
    let faults: Vec<String> = faults.into_iter().flatten().collect();
    assert!(faults.is_empty(), "of {} tried:\n{}", all.len(), faults.join("\n"));
}
