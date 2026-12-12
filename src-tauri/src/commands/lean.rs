//! Documents as the window sends them for their pages, lean: the texts that
//! were sent before are only named, and are put back here. Both what is
//! printed (`documents.rs`) and the pages that are shown (`pages.rs`) are
//! asked for so, each with what was sent for it ([`Sent`]).

use std::collections::{BTreeMap, HashMap};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

use serde::Deserialize;

use glaukopis_core::document::{
    Block, CarriedReference, Contributor, Document, ElementLook, Inline, Made, OwnKind, Part, Placed, Section,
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
    /// The kind of element it was made from, where that is a kind of the
    /// catalogue of parts (ADR 0038).
    #[serde(default)]
    pub kind: Option<String>,
    /// The name of the part it is, where it is one the writer made.
    #[serde(default)]
    pub called: Option<String>,
    /// Whether the element says its name is printed (ADR 0153).
    #[serde(default)]
    pub printed: Option<bool>,
    /// How deep the element stands in the tree of the document (ADR 0153).
    #[serde(default)]
    pub depth: u8,
    /// Of a kind Glaukopis makes, deeper down than the parts: what it is about (record 0182).
    #[serde(default)]
    pub made: Option<Made>,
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
    /// Anonymized (record 0191): nothing made of it names a contributor.
    #[serde(default)]
    pub anonymous: bool,
    pub date: Option<String>,
    pub keywords: Vec<String>,
    pub language: Option<String>,
    pub identifiers: BTreeMap<String, String>,
    /// The parts of the document, sent whole: they are short.
    pub parts: Vec<Part>,
    pub sections: Vec<LeanSection>,
    /// Where the parts stand among the runs of the text, as the tree has them (ADR 0118).
    pub order: Option<Vec<Placed>>,
    pub references: Vec<CarriedReference>,
    /// The kinds of paragraph and of words that are the writer's own.
    pub kinds: Vec<OwnKind>,
    /// The looks of the elements under the one printed that have their own (ADR 0059).
    #[serde(default)]
    pub looks: Vec<ElementLook>,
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
        let mut sections = Vec::with_capacity(document.sections.len());
        let mut lacking = 0usize;
        for section in document.sections {
            let blocks = match section.blocks {
                Some(blocks) => Arc::new(blocks),
                None => match texts.get(&section.stamp).or_else(|| kept.texts.get(&section.stamp)) {
                    Some(blocks) => blocks.clone(),
                    None => {
                        lacking += 1;
                        continue;
                    }
                },
            };
            texts.insert(section.stamp, blocks.clone());
            sections.push(Section {
                level: section.level,
                heading: section.heading,
                blocks: blocks.as_ref().clone(),
                element: section.element,
                kind: section.kind,
                called: section.called,
                printed: section.printed,
                depth: section.depth,
                made: section.made,
                bounds: Default::default(),
                there: Default::default(),
            });
        }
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
            order: document.order,
            references: document.references,
            kinds: document.kinds,
            looks: document.looks,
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
