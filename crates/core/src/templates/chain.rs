//! One chain of document types (record 0149): what a type comes to is what
//! its base comes to with what the type has otherwise laid over it, path by
//! path, down from the plain document. What is laid over is kept as a
//! document's own changes are (`src/lib/look/changes.ts`): the shape of a
//! look, each value present only where it is set, a list taken whole, and
//! `null` under the looks of kinds and of parts taking the measure away.

use serde_json::{Map, Value};

/// Where a change left unsaid takes the measure away, as `laidOver` has it.
const UNSAID_AWAY: [&str; 2] = ["kinds", "parts"];

/// What names and describes a look, and is never what a type has otherwise.
const NOT_LOOK: [&str; 6] = ["id", "name", "kind", "description", "source", "basedOn"];

/// Lays changes over a look, path by path: an object into an object, a list
/// or a value in place of what was there, `null` under the kinds and the
/// parts taking that measure away.
pub fn laid_over(look: &mut Value, changes: &Value) {
    lay(look, changes, false, 0);
}

fn lay(at: &mut Value, changes: &Value, away: bool, depth: usize) {
    let Value::Object(changes) = changes else { return };
    if !at.is_object() {
        *at = Value::Object(Map::new());
    }
    let Value::Object(at) = at else { return };
    for (key, value) in changes {
        let away = away || (depth == 0 && UNSAID_AWAY.contains(&key.as_str()));
        match value {
            Value::Object(inner) if inner.is_empty() => {}
            Value::Object(_) => lay(at.entry(key.clone()).or_insert(Value::Null), value, away, depth + 1),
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
    walk(was, now, &mut out, 0);
    Value::Object(out)
}

fn walk(was: &Value, now: &Value, out: &mut Map<String, Value>, depth: usize) {
    let empty = Map::new();
    let a = was.as_object().unwrap_or(&empty);
    let b = now.as_object().unwrap_or(&empty);
    let keys: std::collections::BTreeSet<&String> = a.keys().chain(b.keys()).collect();
    for key in keys {
        if depth == 0 && NOT_LOOK.contains(&key.as_str()) {
            continue;
        }
        let (x, y) = (a.get(key).unwrap_or(&Value::Null), b.get(key).unwrap_or(&Value::Null));
        if x.is_object() || y.is_object() {
            let mut inner = Map::new();
            walk(x, y, &mut inner, depth + 1);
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

    /// What each type that comes with the application comes to, and the
    /// look `manuscript`, as the interface worked it out before the chain
    /// (`documents.svelte.ts`, `choice` and `#laid`): the look the type
    /// names, else `reading`, with what the type sets in Look over it; the
    /// style the type names, else the look's, else Chicago's notes.
    fn come_to_before(root: &Path) -> BTreeMap<String, Value> {
        let own = tempfile::tempdir().unwrap();
        let formats = crate::formats::Formats::new(root, own.path());
        let templates = super::super::Templates::new(root, own.path());
        let mut out = BTreeMap::new();
        for (t, _) in templates.all() {
            let format = formats.get(t.layout.as_deref().unwrap_or("reading")).unwrap();
            let style = t.style.clone().or(format.style.clone()).unwrap_or("chicago-notes-bibliography".into());
            let mut look = serde_json::to_value(&format).unwrap();
            if let Some(over) = &t.look {
                laid_over(&mut look, over);
            }
            look["style"] = Value::String(style);
            out.insert(t.id.clone(), readied(look));
        }
        let manuscript = formats.get("manuscript").unwrap();
        let mut look = serde_json::to_value(&manuscript).unwrap();
        look["style"] = Value::String(manuscript.style.clone().unwrap_or("chicago-notes-bibliography".into()));
        out.insert("manuscript".into(), readied(look));
        out
    }

    /// What each type comes to is what it came to before the chain: kept,
    /// field for field, in `come-to.json`, as what it has otherwise than
    /// the bare look. Written anew with `GLAUKOPIS_WRITE_COME_TO=1`.
    #[test]
    fn each_type_comes_to_what_it_came_to() {
        let root = resources();
        let now = come_to_before(&root);
        let bare = bare();
        let said: BTreeMap<String, Value> =
            now.iter().map(|(id, look)| (id.clone(), changes_between(&bare, look))).collect();
        if std::env::var_os("GLAUKOPIS_WRITE_COME_TO").is_some() {
            std::fs::write(come_to_file(), serde_json::to_string_pretty(&said).unwrap() + "\n").unwrap();
        }
        let kept: BTreeMap<String, Value> =
            serde_json::from_str(&std::fs::read_to_string(come_to_file()).unwrap()).unwrap();
        assert_eq!(kept.keys().collect::<Vec<_>>(), said.keys().collect::<Vec<_>>());
        let mut wrong = Vec::new();
        for (id, was) in &kept {
            let mut look = bare.clone();
            laid_over(&mut look, was);
            let differs = changes_between(&readied(look), &now[id]);
            if differs != json!({}) {
                wrong.push(format!("{id}: {differs}"));
            }
        }
        assert!(wrong.is_empty(), "types that come to something else:\n{}", wrong.join("\n"));
    }
}
