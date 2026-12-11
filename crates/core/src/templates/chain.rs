//! One chain of document types (record 0149): what a type comes to is what
//! its base comes to with what the type has otherwise laid over it, path by
//! path, down from the plain document. What is laid over is kept as a
//! document's own changes are (`src/lib/look/changes.ts`): the shape of a
//! look, each value present only where it is set, a list taken whole, and
//! `null` under the looks of kinds and of parts taking the measure away.

use serde_json::{Map, Value};

/// Where a change left unsaid takes the measure away, as `laidOver` has it.
const UNSAID_AWAY: [&str; 2] = ["kinds", "parts"];

/// What is taken whole, as a list is: an arrangement of the page, so that
/// one laid over another never mixes the two (ADR 0153).
const WHOLE: [(&str, &str); 1] = [("page", "arrangement")];

/// What names and describes a look, and is never what a type has otherwise.
const NOT_LOOK: [&str; 6] = ["id", "name", "kind", "description", "source", "basedOn"];

/// Lays changes over a look, path by path: an object into an object, a list
/// or a value in place of what was there, `null` under the kinds and the
/// parts taking that measure away.
pub fn laid_over(look: &mut Value, changes: &Value) {
    lay(look, changes, false, "");
}

/// Whether the value under `key`, in what stands under `parent` at the top, is taken whole.
fn whole(parent: &str, key: &str) -> bool {
    WHOLE.contains(&(parent, key))
}

fn lay(at: &mut Value, changes: &Value, away: bool, parent: &str) {
    let Value::Object(changes) = changes else { return };
    if !at.is_object() {
        *at = Value::Object(Map::new());
    }
    let Value::Object(at) = at else { return };
    let depth = if parent.is_empty() { 0 } else { 1 };
    for (key, value) in changes {
        let away = away || (depth == 0 && UNSAID_AWAY.contains(&key.as_str()));
        match value {
            Value::Object(inner) if inner.is_empty() && !whole(parent, key) => {}
            Value::Object(_) if !whole(parent, key) => {
                let below = if depth == 0 { key.as_str() } else { "-" };
                lay(at.entry(key.clone()).or_insert(Value::Null), value, away, below)
            }
            Value::Null if away && depth > 0 => {
                at.remove(key);
            }
            _ => {
                at.insert(key.clone(), value.clone());
            }
        }
    }
}

/// Every value, a list whole, where `now` differs from `was`, as changes to
/// be laid over `was`: what `was` has and `now` lacks is `null`. What names
/// and describes a look is passed over.
pub fn changes_between(was: &Value, now: &Value) -> Value {
    let mut out = Map::new();
    walk(was, now, &mut out, 0, "");
    Value::Object(out)
}

fn walk(was: &Value, now: &Value, out: &mut Map<String, Value>, depth: usize, parent: &str) {
    let empty = Map::new();
    let a = was.as_object().unwrap_or(&empty);
    let b = now.as_object().unwrap_or(&empty);
    let keys: std::collections::BTreeSet<&String> = a.keys().chain(b.keys()).collect();
    for key in keys {
        if depth == 0 && NOT_LOOK.contains(&key.as_str()) {
            continue;
        }
        let (x, y) = (a.get(key).unwrap_or(&Value::Null), b.get(key).unwrap_or(&Value::Null));
        if (x.is_object() || y.is_object()) && !(depth == 1 && whole(parent, key)) {
            let mut inner = Map::new();
            walk(x, y, &mut inner, depth + 1, if depth == 0 { key.as_str() } else { "-" });
            if !inner.is_empty() {
                out.insert(key.clone(), Value::Object(inner));
            }
        } else if x != y {
            out.insert(key.clone(), y.clone());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::collections::BTreeMap;
    use std::path::{Path, PathBuf};

    use crate::formats::DocumentFormat;

    #[test]
    fn changes_are_laid_over_path_by_path() {
        let mut look = json!({"font": {"family": "A", "size": 12}, "kinds": {"quote": {"italic": true}},
            "headings": {"levels": [1, 2]}});
        laid_over(
            &mut look,
            &json!({"font": {"size": 11}, "kinds": {"quote": null}, "headings": {"levels": [3]}, "page": {}}),
        );
        assert_eq!(look, json!({"font": {"family": "A", "size": 11}, "kinds": {}, "headings": {"levels": [3]}}));
    }

    #[test]
    fn an_arrangement_is_taken_whole() {
        let mut look = json!({"page": {"size": "a4", "arrangement": {"frame": {"parts": [1, 2], "holds": "next"}}}});
        laid_over(&mut look, &json!({"page": {"arrangement": {"frame": {"holds": "heading"}}}}));
        assert_eq!(look, json!({"page": {"size": "a4", "arrangement": {"frame": {"holds": "heading"}}}}));
        laid_over(&mut look, &json!({"page": {"arrangement": null}}));
        assert_eq!(look, json!({"page": {"size": "a4", "arrangement": null}}));
        let was = json!({"page": {"arrangement": {"id": "a", "frame": {"holds": "next"}}}});
        let now = json!({"page": {"arrangement": {"id": "a", "frame": {"holds": "heading"}}}});
        assert_eq!(
            changes_between(&was, &now),
            json!({"page": {"arrangement": {"id": "a", "frame": {"holds": "heading"}}}})
        );
    }

    #[test]
    fn what_differs_lays_the_one_into_the_other() {
        let was = json!({"id": "a", "font": {"family": "A", "size": 12}, "kinds": {"quote": {"italic": true}},
            "headings": {"levels": [1, 2]}});
        let now = json!({"id": "b", "font": {"family": "A", "size": 11}, "kinds": {},
            "headings": {"levels": [1, 2]}, "style": "apa"});
        let changes = changes_between(&was, &now);
        assert_eq!(changes, json!({"font": {"size": 11}, "kinds": {"quote": {"italic": null}}, "style": "apa"}));
        let mut laid = was.clone();
        laid_over(&mut laid, &changes);
        assert_eq!(changes_between(&laid, &now), json!({}));
    }

    fn resources() -> PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources")
    }

    /// The file that keeps what each type came to before the chain.
    fn come_to_file() -> PathBuf {
        Path::new(env!("CARGO_MANIFEST_DIR")).join("src/templates/come-to.json")
    }

    /// A look as it is used: read as the core reads one, and put right.
    fn readied(value: Value) -> Value {
        let mut format: DocumentFormat = serde_json::from_value(value).unwrap();
        format.sanitise();
        serde_json::to_value(&format).unwrap()
    }

    /// The look every look is said against.
    fn bare() -> Value {
        readied(serde_json::to_value(DocumentFormat::default()).unwrap())
    }

    /// Every type of a book has the title block on a page of its own (the
    /// owner, 2026-12-11): Academic book says so, and the types based on it
    /// follow; the fiction, the plays and the poems that are books say it
    /// themselves.
    #[test]
    fn every_type_of_a_book_has_the_title_block_on_a_page_of_its_own() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let mut books = 0;
        for t in templates.list() {
            let book = t.id == "book" || t.based_on.as_deref() == Some("book");
            books += usize::from(book);
            if book || ["novel", "story-collection", "poems", "play"].contains(&t.id.as_str()) {
                assert!(templates.comes_to(&t.id).unwrap().title_own_page(), "{}", t.id);
            }
        }
        assert!(books >= 10, "{books} types of books");
    }

    /// A presentation is a type among the others (ADR 0155): pages shaped as
    /// a screen, each element a page kept to one page, the title on a page of
    /// its own, type without serifs larger than a book's, pictures without
    /// numbers.
    #[test]
    fn a_presentation_is_a_type_among_the_others() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let f = templates.comes_to("presentation").unwrap();
        assert_eq!(f.page.size, "screen-16-9");
        assert!(f.page.each_element && f.title_own_page());
        // The heading over one frame, which is made smaller where it holds too much: a page is one page.
        let a = f.page.arrangement.as_ref().expect("an arrangement of its own");
        let leaves = a.frame.leaves();
        assert_eq!(leaves.len(), 2);
        assert_eq!(leaves[0].holds(), crate::formats::arrangement::Holds::Heading);
        assert_eq!(leaves[1].too_much, crate::formats::arrangement::TooMuch::Smaller);
        assert!(crate::formats::fallbacks(&f.font.family).contains(&"DejaVu Sans"), "{}", f.font.family);
        assert!(f.font.size >= 20.0 && f.quote.size >= 18.0 && f.notes.look.size >= Some(12.0));
        assert!(!f.figures.numbered && !f.tables.numbered);
        let t = templates.get("presentation").unwrap();
        assert_eq!(t.based_on.as_deref(), Some("plain"));
    }

    /// What each type comes to is what it came to before the chain (the
    /// look it named, else `reading`, with what it set over it; the style
    /// it named, else its look's, else Chicago's notes): kept, field for
    /// field, in `come-to.json`, as what it has otherwise than the bare
    /// look. The look `manuscript` became the type of that name.
    #[test]
    fn each_type_comes_to_what_it_came_to() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let bare = bare();
        let kept: BTreeMap<String, Value> =
            serde_json::from_str(&std::fs::read_to_string(come_to_file()).unwrap()).unwrap();
        let ids: Vec<String> = templates.all().into_iter().map(|(t, _)| t.id).collect();
        let mut sorted = ids.clone();
        sorted.sort();
        assert_eq!(kept.keys().cloned().collect::<Vec<_>>(), sorted);
        let mut wrong = Vec::new();
        for (id, was) in &kept {
            let mut look = bare.clone();
            laid_over(&mut look, was);
            let now = serde_json::to_value(templates.comes_to(id).unwrap()).unwrap();
            let differs = changes_between(&readied(look), &now);
            if differs != json!({}) {
                wrong.push(format!("{id}: {differs}"));
            }
        }
        assert!(wrong.is_empty(), "types that come to something else:\n{}", wrong.join("\n"));
    }

    /// The writer's changes of the plain document hold for every type that
    /// does not say otherwise, and go again with Reset.
    #[test]
    fn the_plain_document_changed_holds_for_those_that_follow() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let manuscript_font = templates.comes_to("manuscript").unwrap().font.family;
        templates.save_plain(json!({"font": {"family": "Changed Serif"}, "style": "apa"})).unwrap();
        assert_eq!(templates.comes_to("plain").unwrap().font.family, "Changed Serif");
        assert_eq!(templates.comes_to("article").unwrap().font.family, "Changed Serif");
        // The style of the plain document is its own: every type that comes with the program names one (record 0183).
        assert_eq!(templates.comes_to("plain").unwrap().style.as_deref(), Some("apa"));
        assert_eq!(templates.comes_to("article").unwrap().style.as_deref(), Some("chicago-notes-bibliography"));
        assert_eq!(templates.comes_to("manuscript").unwrap().font.family, manuscript_font, "it says its own");
        assert_eq!(templates.all().iter().filter(|(t, _)| t.id == "plain").count(), 1);
        assert!(templates.plain_changes().is_some());
        templates.reset_plain().unwrap();
        assert_ne!(templates.comes_to("article").unwrap().font.family, "Changed Serif");
        assert!(templates.plain_changes().is_none());
    }

    /// A type of the writer's own is its base and what it has otherwise;
    /// one whose base is gone stands on the plain document.
    #[test]
    fn an_own_type_follows_its_base() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let mut mine = templates.get("article").unwrap();
        mine.id = String::new();
        mine.name = "Mine".into();
        mine.based_on = Some("apa-7-student".into());
        mine.look = Some(json!({"font": {"size": 13}}));
        let saved = templates.save(mine).unwrap();
        let apa = templates.comes_to("apa-7-student").unwrap();
        let now = templates.comes_to(&saved.id).unwrap();
        assert_eq!(now.font.size, 13.0);
        assert_eq!(now.font.family, apa.font.family);
        assert_eq!(now.style, apa.style);
        let mut lost = saved.clone();
        lost.based_on = Some("gone".into());
        templates.save(lost).unwrap();
        let plain = templates.comes_to("plain").unwrap();
        assert_eq!(templates.comes_to(&saved.id).unwrap().font.family, plain.font.family);
    }

    /// A type of the writer's own from when the look said whether the
    /// document was anonymous (record 0191): it is read, and what it says of
    /// that is passed over.
    #[test]
    fn a_type_that_still_says_it_is_anonymous_is_read_and_comes_to_the_same() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let mut mine = templates.get("article").unwrap();
        mine.id = String::new();
        mine.name = "Mine".into();
        mine.based_on = Some("article".into());
        mine.look = Some(json!({"title": {"anonymous": true, "showDate": true}}));
        let saved = templates.save(mine).unwrap();
        let now = templates.comes_to(&saved.id).unwrap();
        assert!(now.title.show_date);
        assert!(serde_json::to_value(&now).unwrap()["title"].get("anonymous").is_none());
    }

    /// Every look a type that comes with the application has otherwise
    /// says only what a look has, within bounds, and a reference style
    /// that comes with it.
    #[test]
    fn the_looks_of_the_types_that_come_with_the_application() {
        let root = resources();
        let own = tempfile::tempdir().unwrap();
        let templates = super::super::Templates::new(&root, own.path());
        let index = std::fs::read_to_string(root.join("csl/index.json")).unwrap();
        fn keys(said: &Value, read: &Value, at: &str, name: &str) {
            if let (Some(x), Some(y)) = (said.as_object(), read.as_object()) {
                for (k, v) in x {
                    let here = format!("{at}.{k}");
                    assert!(
                        y.contains_key(k) || at.starts_with(".kinds") || at.starts_with(".parts") || v.is_null(),
                        "{name}: “{here}” is not a setting of a look"
                    );
                    if let Some(w) = y.get(k) {
                        keys(v, w, &here, name);
                    }
                }
            }
        }
        for (t, _) in templates.all() {
            let format = templates.comes_to(&t.id).unwrap();
            let read = serde_json::to_value(&format).unwrap();
            if let Some(look) = &t.look {
                keys(look, &read, "", &t.id);
            }
            let mut clean = format.clone();
            clean.sanitise();
            assert_eq!(clean, format, "{}: holds values out of bounds", t.id);
            let style = format.style.as_deref().unwrap_or_else(|| panic!("{}: no reference style", t.id));
            assert!(index.contains(&format!("\"i\":\"{style}\"")), "{}: there is no reference style “{style}”", t.id);
        }
    }
}
