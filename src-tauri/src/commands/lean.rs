//! Documents as the window sends them for their pages (`pages.rs`), lean: the
//! texts that were sent before are only named, and are put back here
//! ([`Sent`]).

use std::collections::{BTreeMap, HashMap};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

use serde::Deserialize;

use glaukopis_core::document::numberings::{NumberingHanded, sound_list};
use glaukopis_core::document::{
    Block, CarriedReference, Contributor, Document, Inline, Made, OwnKind, Part, Placed, Section,
};

use crate::error::CommandResult;

/// A part of a document as it is sent for its pages: with its text, or
/// without it where the same text was sent before, which the stamp says.
///
/// A long document is sent anew every time something in it is changed.
/// Sent whole, it is megabytes that the window must write and this side
/// read, for a change of one letter; so the text of a part is sent once,
/// and named by its stamp from then on.
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LeanSection {
    #[serde(default)]
    pub level: u8,
    #[serde(default)]
    pub heading: Option<Vec<Inline>>,
    #[serde(default)]
    pub element: Option<String>,
    /// What the element is set as: a level or an other part, by its id.
    #[serde(default, rename = "as")]
    pub as_: Option<String>,
    /// What the document type that it came with calls it.
    #[serde(default)]
    pub given: Option<String>,
    /// Whether the element says its name is printed.
    #[serde(default)]
    pub printed: Option<bool>,
    /// How deep the element stands in the tree of the document.
    #[serde(default)]
    pub depth: u8,
    /// Of a kind Glaukopis makes, deeper down than the parts: what it is about.
    #[serde(default)]
    pub made: Option<Made>,
    /// The names of the authors its own Document properties say.
    #[serde(default)]
    pub authors: Vec<String>,
    /// Where the first of them is, and its own subtitle.
    #[serde(default)]
    pub affiliation: Option<String>,
    #[serde(default)]
    pub subtitle: Option<String>,
    /// The numberings that hold in it, by their keys, and those of the document type that do not, by their ids.
    #[serde(default)]
    pub numbered: Vec<String>,
    #[serde(default)]
    pub numbers_off: Vec<String>,
    /// Tells this text from every other, and from itself as it was before
    /// it was changed.
    pub stamp: String,
    /// The text. Nothing, where it was sent before.
    #[serde(default)]
    pub blocks: Option<Vec<Block>>,
}

/// A document as it is sent for its pages: as `Document`, with its parts lean.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LeanDocument {
    pub title: Vec<Inline>,
    pub subtitle: Option<String>,
    pub contributors: Vec<Contributor>,
    /// Anonymized: nothing made of it names a contributor.
    #[serde(default)]
    pub anonymous: bool,
    pub date: Option<String>,
    pub keywords: Vec<String>,
    pub language: Option<String>,
    pub identifiers: BTreeMap<String, String>,
    /// The parts of the document, sent whole: they are short.
    pub parts: Vec<Part>,
    pub sections: Vec<LeanSection>,
    /// The elements that only boxes show, with all that stands under them.
    pub boxed: Vec<LeanSection>,
    /// Where the parts stand among the runs of the text, as the tree has them.
    pub order: Option<Vec<Placed>>,
    pub references: Vec<CarriedReference>,
    /// The kinds of paragraph and of words that are the writer's own.
    pub kinds: Vec<OwnKind>,
    /// The numberings of its elements.
    #[serde(deserialize_with = "sound_list")]
    pub numberings: Vec<NumberingHanded>,
}

/// What is kept for a key: the texts that were sent, by their stamps, and
/// what stops the making that goes on.
#[derive(Default)]
struct Kept {
    texts: HashMap<String, Arc<Vec<Block>>>,
    stop: Arc<AtomicBool>,
}

/// What was sent of the documents that are made, each by a key.
pub struct Sent(Mutex<Option<HashMap<String, Kept>>>);

/// The kind of the error that says that texts were not sent and are not
/// kept: the document is then to be sent whole.
const LACKING: &str = "lacking";

impl Sent {
    pub const fn new() -> Sent {
        Sent(Mutex::new(None))
    }

    fn all(&self) -> MutexGuard<'_, Option<HashMap<String, Kept>>> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// The document whole, its texts taken from what was sent before where
    /// they are not sent now; and what stops the making of it. What is kept
    /// from then on is what this document holds, and nothing else.
    pub fn whole(&self, key: &str, document: LeanDocument) -> CommandResult<(Document, Arc<AtomicBool>)> {
        let mut all = self.all();
        let kept = all.get_or_insert_with(HashMap::new).entry(key.to_owned()).or_default();
        let mut texts: HashMap<String, Arc<Vec<Block>>> = HashMap::with_capacity(document.sections.len());
        let mut lacking = 0usize;
        let mut whole = |section: LeanSection| {
            let blocks = match section.blocks {
                Some(blocks) => Arc::new(blocks),
                None => match texts.get(&section.stamp).or_else(|| kept.texts.get(&section.stamp)) {
                    Some(blocks) => blocks.clone(),
                    None => {
                        lacking += 1;
                        return None;
                    }
                },
            };
            texts.insert(section.stamp, blocks.clone());
            Some(Section {
                level: section.level,
                heading: section.heading,
                blocks: blocks.as_ref().clone(),
                element: section.element,
                as_: section.as_,
                given: section.given,
                printed: section.printed,
                depth: section.depth,
                made: section.made,
                authors: section.authors,
                affiliation: section.affiliation,
                subtitle: section.subtitle,
                numbered: section.numbered,
                numbers_off: section.numbers_off,
                bounds: Default::default(),
                there: Default::default(),
            })
        };
        let sections: Vec<Section> = document.sections.into_iter().filter_map(&mut whole).collect();
        let boxed: Vec<Section> = document.boxed.into_iter().filter_map(&mut whole).collect();
        if lacking > 0 {
            return Err(glaukopis_core::Error::Refused {
                kind: LACKING,
                message: glaukopis_core::i18n::tr!("core-export-lacking", count = lacking),
            }
            .into());
        }
        kept.texts = texts;
        // What is being made for this key is no longer wanted.
        kept.stop.store(true, Ordering::Relaxed);
        kept.stop = Arc::new(AtomicBool::new(false));
        let whole = Document {
            title: document.title,
            subtitle: document.subtitle,
            contributors: document.contributors,
            anonymous: document.anonymous,
            date: document.date,
            keywords: document.keywords,
            language: document.language,
            identifiers: document.identifiers,
            parts: document.parts,
            sections,
            boxed,
            order: document.order,
            references: document.references,
            kinds: document.kinds,
            numberings: document.numberings,
        };
        Ok((whole, kept.stop.clone()))
    }

    /// What was made for a key is done with: what makes it is told to stop,
    /// and what was sent is let go.
    pub fn done(&self, key: &str) {
        if let Some(kept) = self.all().as_mut().and_then(|all| all.remove(key)) {
            kept.stop.store(true, Ordering::Relaxed);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A section is written out here field by field, and not by its default: whoever adds one is told of this place.
    #[test]
    fn what_is_said_of_a_section_comes_through() {
        let section = Section {
            level: 2,
            heading: Some(Vec::new()),
            blocks: vec![Block::paragraph(Vec::new())],
            element: Some("a".into()),
            as_: Some("chapter".into()),
            given: Some("Chapter".into()),
            printed: Some(false),
            depth: 3,
            made: None,
            authors: vec!["Anna Grey".into()],
            affiliation: Some("Oslo".into()),
            subtitle: Some("A tale".into()),
            numbered: vec!["a/verse".into()],
            numbers_off: vec!["lines".into()],
            bounds: Default::default(),
            there: Default::default(),
        };
        let mut said = serde_json::to_value(&section).unwrap();
        said["stamp"] = "1".into();
        let numbering = serde_json::json!({"key": "a/verse", "id": "verse", "numbers": "lines"});
        let document = serde_json::json!({ "sections": [said], "numberings": [numbering] });
        let (whole, _) = Sent::new().whole("pages", serde_json::from_value(document).unwrap()).unwrap();
        assert_eq!(whole.sections, [section]);
        assert_eq!(whole.numberings[0].key, "a/verse");
    }
}
