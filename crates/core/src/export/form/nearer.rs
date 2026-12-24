//! What is said of less than a whole document, as the window hands it over,
//! made into what the engine of the pages is given ([`Nearer`]). It is the
//! same but for the elements of the document that have a document type of
//! their own: the window hands over the design that each holds with what is
//! said otherwise than that, and here they are laid together, as those of the
//! document itself are.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::tr;
use glaukopis_pages::{Adjusted, Design, Nearer, Place, Said};

/// A design as an element holds it, and what is said otherwise for its pages, each laid on what those before it came to.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct DesignHeld {
    /// The plain one where it holds none.
    pub design: Option<Value>,
    pub changes: Vec<Said>,
}

/// What is said of less than the whole document. The other side of it is in `PagesRequest` of `src/lib/api/pages.ts`.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct NearerSaid {
    /// What holds within elements of the document, by their ids.
    pub within: BTreeMap<String, Said>,
    /// The elements that have a document type of their own, by their ids, each with its design.
    pub types: BTreeMap<String, DesignHeld>,
    pub adjusted: Vec<Adjusted>,
    /// The paragraph that the writer is in, who writes on the pages.
    pub writes: Option<Place>,
}

impl NearerSaid {
    /// As the engine is given it. What cannot be read of a design is told in `said`, and left out.
    pub fn laid(self, said: &mut Vec<String>) -> Nearer {
        let NearerSaid { within, types, adjusted, writes } = self;
        let types = types.into_iter().map(|(id, of)| (id, laid(of.design, &of.changes, said))).collect();
        Nearer { within, types, adjusted, writes }
    }
}

/// A design with its changes. One that cannot be read is told in `said`, and is the plain one with them.
pub fn laid(design: Option<Value>, changes: &[Said], said: &mut Vec<String>) -> Design {
    let (design, left_out) = Design::with(design.unwrap_or_else(Design::plain_said), changes).unwrap_or_else(|e| {
        said.push(tr!("core-pages-design-unread", message = e.to_string()));
        Design::with(Design::plain_said(), changes).unwrap_or_else(|_| (Design::plain(), Vec::new()))
    });
    said.extend(left_out.iter().map(|path| tr!("core-pages-change-unread", path = path.as_str())));
    design
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn the_design_of_an_element_of_a_type_of_its_own_is_laid_together_as_that_of_a_document() {
        let nearer: NearerSaid = serde_json::from_value(json!({
            "within": {"a": {"styles/text/size": 9}},
            "types": {
                "a": {"design": {"styles": {"text": {"size": 8}}}, "changes": [{"styles/text/size": {"by": 1}}]},
                "b": {},
            },
        }))
        .unwrap();
        let mut said = Vec::new();
        let within = nearer.within.clone();
        let nearer = nearer.laid(&mut said);
        assert!(said.is_empty(), "{said:?}");
        assert_eq!(nearer.within, within);
        assert_eq!(nearer.types["b"], Design::plain());
        let own = Design::with(
            json!({"styles": {"text": {"size": 8}}}),
            &[json!({"styles/text/size": {"by": 1}}).as_object().unwrap().clone()],
        );
        assert_eq!(nearer.types["a"], own.unwrap().0);
        assert_ne!(nearer.types["a"], nearer.types["b"]);
    }

    /// What is wrong with it is told as of the document's own design, and the rest of it holds.
    #[test]
    fn what_cannot_be_read_of_it_is_told() {
        let types = [("a".to_owned(), DesignHeld { design: Some(json!(3)), changes: Vec::new() })].into();
        let mut said = Vec::new();
        let nearer = NearerSaid { types, ..NearerSaid::default() }.laid(&mut said);
        assert_eq!(said.len(), 1, "{said:?}");
        assert_eq!(nearer.types["a"], Design::plain());
    }
}
