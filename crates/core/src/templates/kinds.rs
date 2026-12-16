//! The kinds of elements that make a document.
//!
//! An element may say what it is in the document: the abstract, a
//! dedication, an appendix, the cover. The application brings a catalogue of
//! such kinds, each with a base, a place, and whether a document has one of
//! it or many. How each is set, and whether it has its name over it or a
//! page of its own, is said by the design of the document, by the id of the
//! kind; a kind is as the one it is based on where the design says nothing
//! of it, as kinds of passage are (`document/kinds.rs`). See ADR 0038.
//!
//! The interface has the same catalogue (`src/lib/project/parts.ts`) with
//! the words; the contract test holds the ids alike.

use serde::{Deserialize, Serialize};

/// Where a part is printed: before the parent's text and body, after its
/// last child, where it stands among its siblings, in a cover output only,
/// or nowhere.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Place {
    #[default]
    Front,
    Back,
    Here,
    Cover,
    None,
}

/// The group the menu shows a kind in.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum PartGroup {
    #[default]
    Front,
    Back,
    Cover,
}

/// A kind that comes with the application. Written as the interface
/// declares a `PartKindEntry`, for the contract test.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Entry {
    pub id: &'static str,
    pub group: PartGroup,
    pub based_on: Option<&'static str>,
    pub place: Place,
    /// Whether a document has one of it, or many.
    pub one: bool,
    /// The name of its style in Word and Writer.
    pub style: &'static str,
}

const fn entry(
    id: &'static str,
    group: PartGroup,
    based_on: Option<&'static str>,
    place: Place,
    one: bool,
    style: &'static str,
) -> Entry {
    Entry { id, group, based_on, place, one, style }
}

/// The kinds that come with the application, in the order the menu lists
/// them: the bases first, then the named kinds by group.
pub const CATALOGUE: &[Entry] = {
    use PartGroup::{Back, Cover, Front};
    &[
        // The bases.
        entry("front-section", Front, None, Place::Front, false, "Front Section"),
        entry("back-section", Back, None, Place::Back, false, "Back Section"),
        entry("own-page", Front, None, Place::Front, false, "Own Page"),
        entry("cover", Cover, None, Place::Cover, true, "Cover"),
        // The front matter.
        entry("abstract", Front, Some("front-section"), Place::Front, true, "Abstract"),
        entry("dedication", Front, Some("own-page"), Place::Front, false, "Dedication"),
        // "Epigraph" is the style of the kind of passage; the page is told apart by its name.
        entry("epigraph", Front, Some("own-page"), Place::Front, false, "Epigraph Page"),
        entry("copyright", Front, Some("own-page"), Place::Front, true, "Copyright"),
        entry("foreword", Front, Some("front-section"), Place::Front, false, "Foreword"),
        entry("preface", Front, Some("front-section"), Place::Front, false, "Preface"),
        entry("cast", Front, Some("front-section"), Place::Front, false, "Cast"),
        entry("setting", Front, Some("front-section"), Place::Front, false, "Setting"),
        entry("standfirst", Front, Some("front-section"), Place::Front, true, "Standfirst"),
        // Whom a letter goes to, as it stands where the window of an envelope shows it.
        entry("recipient", Front, Some("front-section"), Place::Front, true, "Recipient"),
        // The back matter.
        entry("acknowledgements", Back, Some("back-section"), Place::Back, false, "Acknowledgements"),
        entry("appendix", Back, Some("back-section"), Place::Back, false, "Appendix"),
        entry("afterword", Back, Some("back-section"), Place::Back, false, "Afterword"),
        entry("glossary", Back, Some("back-section"), Place::Back, false, "Glossary"),
        entry("about-the-author", Back, Some("back-section"), Place::Back, true, "About the Author"),
        entry("signature", Back, Some("back-section"), Place::Back, true, "Signature"),
        // The cover.
        entry("blurb", Cover, Some("cover"), Place::Cover, true, "Blurb"),
        // What the core makes, each printed where an element of its kind
        // stands (ADR 0118): the kind is named as the part is
        // (`GeneratedPart::of_kind`). The name of the element is the heading
        // over the lists and the bibliography; the others have none. The
        // styles are those of the text such an element has of its own.
        entry("title-page", Front, None, Place::Here, true, "Title Page Text"),
        entry("half-title", Front, None, Place::Here, true, "Half Title Text"),
        entry("keywords", Front, None, Place::Here, true, "Keywords Text"),
        entry("contents", Front, None, Place::Here, false, "Contents Text"),
        entry("list-of-figures", Front, None, Place::Here, true, "List of Figures Text"),
        entry("list-of-tables", Front, None, Place::Here, true, "List of Tables Text"),
        entry("bibliography", Back, None, Place::Here, true, "Bibliography Text"),
    ]
};

pub fn entry_of(id: &str) -> Option<&'static Entry> {
    CATALOGUE.iter().find(|e| e.id == id)
}

/// Where a kind is printed; a kind that is not known is printed as a
/// section of the front matter, so that nothing is lost.
pub fn place_of(id: &str) -> Place {
    entry_of(id).map(|e| e.place).unwrap_or(Place::Front)
}

/// Whether a document has one of a kind. Of a kind that is not known, many.
pub fn one_of(id: &str) -> bool {
    entry_of(id).is_some_and(|e| e.one)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn one_that_is_not_known_is_a_section_of_the_front_of_which_there_may_be_many() {
        assert_eq!(place_of("gone"), Place::Front);
        assert_eq!(place_of("appendix"), Place::Back);
        assert_eq!(place_of("blurb"), Place::Cover);
        assert!(one_of("abstract") && !one_of("appendix") && !one_of("gone"));
    }

    #[test]
    fn the_catalogue_is_whole() {
        let all = CATALOGUE;
        let mut ids = std::collections::HashSet::new();
        for e in all {
            assert!(ids.insert(e.id), "{} twice", e.id);
            if let Some(base) = e.based_on {
                assert!(entry_of(base).is_some(), "{}: based on {base}, which is not there", e.id);
            }
            assert!(!e.style.is_empty(), "{}: no style", e.id);
        }
        let styles: Vec<&str> = all.iter().map(|e| e.style).collect();
        for s in &styles {
            assert_eq!(styles.iter().filter(|t| t == &s).count(), 1, "the style {s} is named twice");
        }
        // No style named as a kind of passage is, which would be one style for two things.
        for p in crate::document::kinds::CATALOGUE {
            assert!(!styles.contains(&p.style) || p.style.is_empty(), "{} is also a kind of passage", p.style);
        }
    }
}
