//! The kinds of elements that make a document.
//!
//! An element may be set as one of the other parts of a document: the
//! abstract, a dedication, an appendix, the cover. The application brings a
//! catalogue of them, each with the place where it is printed where nothing
//! puts it elsewhere, and the name of its style in Word and Writer. How each is
//! set, whether it has its name over it or a page of its own, and which level
//! it is like, is said by the design of the document, by its id
//! (`levels.md` of the typesetting). As many of a part as the writer has are
//! printed.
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
    /// Where it is printed in a document that is made of no tree, but of elements and the parts beside them.
    pub place: Place,
    /// The name of its style in Word and Writer.
    pub style: &'static str,
}

const fn entry(id: &'static str, group: PartGroup, place: Place, style: &'static str) -> Entry {
    Entry { id, group, place, style }
}

/// The kinds that come with the application, in the order the menu lists
/// them, by group.
pub const CATALOGUE: &[Entry] = {
    use PartGroup::{Back, Cover, Front};
    &[
        entry("cover", Cover, Place::Cover, "Cover"),
        // The front matter.
        entry("abstract", Front, Place::Front, "Abstract"),
        entry("dedication", Front, Place::Front, "Dedication"),
        // "Epigraph" is the style of the kind of passage; the page is told apart by its name.
        entry("epigraph", Front, Place::Front, "Epigraph Page"),
        entry("copyright", Front, Place::Front, "Copyright"),
        entry("foreword", Front, Place::Front, "Foreword"),
        entry("preface", Front, Place::Front, "Preface"),
        entry("cast", Front, Place::Front, "Cast"),
        entry("setting", Front, Place::Front, "Setting"),
        entry("standfirst", Front, Place::Front, "Standfirst"),
        // The back matter.
        entry("acknowledgements", Back, Place::Back, "Acknowledgements"),
        entry("appendix", Back, Place::Back, "Appendix"),
        entry("afterword", Back, Place::Back, "Afterword"),
        entry("glossary", Back, Place::Back, "Glossary"),
        entry("about-the-author", Back, Place::Back, "About the Author"),
        entry("signature", Back, Place::Back, "Signature"),
        // What the core makes, each printed where an element of its kind
        // stands (ADR 0118): the kind is named as the part is
        // (`GeneratedPart::of_kind`). The name of the element is the heading
        // over the lists and the bibliography; the others have none. The
        // styles are those of the text such an element has of its own.
        entry("title-page", Front, Place::Here, "Title Page Text"),
        entry("half-title", Front, Place::Here, "Half Title Text"),
        entry("keywords", Front, Place::Here, "Keywords Text"),
        entry("contents", Front, Place::Here, "Contents Text"),
        entry("list-of-figures", Front, Place::Here, "List of Figures Text"),
        entry("list-of-tables", Front, Place::Here, "List of Tables Text"),
        entry("bibliography", Back, Place::Here, "Bibliography Text"),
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

/// The parts of a document the core makes itself, by what the settings and
/// the text hold.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "kebab-case")]
pub enum GeneratedPart {
    HalfTitle,
    TitlePage,
    Keywords,
    Contents,
    ListOfFigures,
    ListOfTables,
    Body,
    Notes,
    Bibliography,
}

impl GeneratedPart {
    /// The part an element of a kind stands for, where the kind is one of
    /// what the core makes: the kind is named as the part is. The text and
    /// the notes are of no kind.
    pub fn of_kind(kind: &str) -> Option<Self> {
        Some(match kind {
            "half-title" => GeneratedPart::HalfTitle,
            "title-page" => GeneratedPart::TitlePage,
            "keywords" => GeneratedPart::Keywords,
            "contents" => GeneratedPart::Contents,
            "list-of-figures" => GeneratedPart::ListOfFigures,
            "list-of-tables" => GeneratedPart::ListOfTables,
            "bibliography" => GeneratedPart::Bibliography,
            _ => return None,
        })
    }

    /// The kind of the elements that stand for the part; nothing for the text and the notes.
    pub fn kind(self) -> Option<&'static str> {
        Some(match self {
            GeneratedPart::HalfTitle => "half-title",
            GeneratedPart::TitlePage => "title-page",
            GeneratedPart::Keywords => "keywords",
            GeneratedPart::Contents => "contents",
            GeneratedPart::ListOfFigures => "list-of-figures",
            GeneratedPart::ListOfTables => "list-of-tables",
            GeneratedPart::Bibliography => "bibliography",
            GeneratedPart::Body | GeneratedPart::Notes => return None,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn one_that_is_not_known_is_printed_in_front() {
        assert_eq!(place_of("gone"), Place::Front);
        assert_eq!(place_of("appendix"), Place::Back);
        assert_eq!(place_of("cover"), Place::Cover);
    }

    #[test]
    fn the_catalogue_is_whole() {
        let all = CATALOGUE;
        let mut ids = std::collections::HashSet::new();
        for e in all {
            assert!(ids.insert(e.id), "{} twice", e.id);
            assert!(!e.style.is_empty(), "{}: no style", e.id);
        }
        let styles: Vec<&str> = all.iter().map(|e| e.style).collect();
        for s in &styles {
            assert_eq!(styles.iter().filter(|t| t == &s).count(), 1, "the style {s} is named twice");
        }
        // No style named as a kind of passage is, which would be one style for two things.
        for p in crate::kinds::CATALOGUE {
            assert!(!styles.contains(&p.style) || p.style.is_empty(), "{} is also a kind of passage", p.style);
        }
    }
}
