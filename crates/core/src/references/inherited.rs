//! What a work has from the one it is in, which it names by its key
//! (`crossref`): a chapter the title of the book, its editors, the year and
//! the publisher. It is what BibLaTeX has it inherit, and what Pandoc reads
//! where both are in the file it is given.

use super::Entry;

/// What says how an entry is kept, and nothing of the work: it is not inherited.
const NOT_INHERITED: &[&str] = &[
    "ids",
    "crossref",
    "xref",
    "xdata",
    "entryset",
    "entrysubtype",
    "execute",
    "label",
    "options",
    "presort",
    "related",
    "relatedoptions",
    "relatedstring",
    "relatedtype",
    "shorthand",
    "shorthandintro",
    "sortkey",
    // What the writer has with the whole, which is not said of its parts.
    "file",
    "annotation",
    "abstract",
    "keywords",
];

/// What a field of the whole is called in a part of it, by the types of the two; nothing where it is not inherited.
fn called<'a>(whole: &str, part: &str, field: &'a str) -> Vec<&'a str> {
    let in_a_book = matches!(part, "inbook" | "bookinbook" | "suppbook");
    let in_a_collection = matches!(part, "incollection" | "inreference" | "suppcollection");
    if NOT_INHERITED.contains(&field) {
        return vec![];
    }
    if field == "author" && (matches!(whole, "book" | "mvbook") && in_a_book || (whole, part) == ("mvbook", "book")) {
        return vec!["bookauthor", "author"];
    }
    let titles = match whole {
        "mvbook" if part == "book" || in_a_book => ["maintitle", "mainsubtitle", "maintitleaddon"],
        "mvcollection" | "mvreference" if matches!(part, "collection" | "reference") || in_a_collection => {
            ["maintitle", "mainsubtitle", "maintitleaddon"]
        }
        "mvproceedings" if matches!(part, "proceedings" | "inproceedings") => {
            ["maintitle", "mainsubtitle", "maintitleaddon"]
        }
        "book" if in_a_book => ["booktitle", "booksubtitle", "booktitleaddon"],
        "collection" | "reference" if in_a_collection => ["booktitle", "booksubtitle", "booktitleaddon"],
        "proceedings" if part == "inproceedings" => ["booktitle", "booksubtitle", "booktitleaddon"],
        "periodical" if matches!(part, "article" | "suppperiodical") => {
            ["journaltitle", "journalsubtitle", "titleaddon"]
        }
        _ => return vec![field],
    };
    match field {
        "title" => vec![titles[0]],
        "subtitle" => vec![titles[1]],
        "titleaddon" => vec![titles[2]],
        "shorttitle" | "sorttitle" | "indextitle" | "indexsorttitle" => vec![],
        _ => vec![field],
    }
}

/// Gives a part what it lacks of what the whole says, and does not name the whole any more.
pub fn take_in(part: &mut Entry, whole: &Entry) {
    let date = ["date", "year", "month"];
    let dated = date.iter().any(|field| part.get(field).is_some());
    let own: Vec<String> = part.fields.iter().filter(|(_, v)| !v.trim().is_empty()).map(|(n, _)| n.clone()).collect();
    for (field, value) in &whole.fields {
        if dated && date.contains(&field.as_str()) {
            continue;
        }
        for name in called(&whole.entry_type, &part.entry_type, field) {
            if !own.iter().any(|own| own == name) {
                part.set(name, value.as_str());
            }
        }
    }
    part.remove("crossref");
}
