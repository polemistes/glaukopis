//! The references of a document, as the BibLaTeX file that Pandoc reads.

use std::collections::{BTreeMap, HashMap, HashSet};

use crate::library::Library;
use crate::references::entry::{Draft, Entry};
use crate::references::keys::{sanitise_key, unique_key};

use super::{CarriedReference, Document};

/// The references of a document and the keys they are cited by.
#[derive(Debug, Default)]
pub struct Bibliography {
    /// From the id of a reference to its key in this document.
    pub keys: HashMap<String, String>,
    /// The file, as it is given to the writer beside what is exported.
    pub text: String,
    /// The same work by work, as Pandoc is given it ([`read_as_written`]).
    works: Vec<Work>,
    /// Ids cited for which no reference was found.
    pub missing: Vec<String>,
}

/// What the file has of one work.
#[derive(Debug)]
struct Work {
    key: String,
    /// The keys of those it inherits from.
    from: Vec<String>,
    text: String,
}

impl Bibliography {
    /// The file as Pandoc is given it.
    pub fn asked(&self) -> String {
        self.works.iter().map(|w| w.text.as_str()).collect()
    }

    /// What the file has of some works, by their keys, and of those they
    /// inherit from: what is made of these is another only where one of them is.
    pub fn of<'a>(&'a self, keys: impl IntoIterator<Item = &'a str>) -> String {
        let mut wanted: HashSet<&str> = HashSet::new();
        let mut next: Vec<&str> = keys.into_iter().collect();
        while let Some(key) = next.pop() {
            if wanted.insert(key)
                && let Some(work) = self.works.iter().find(|w| w.key == key)
            {
                next.extend(work.from.iter().map(String::as_str));
            }
        }
        self.works.iter().filter(|w| wanted.contains(w.key.as_str())).map(|w| w.text.as_str()).collect()
    }
}

/// The works cited in a document, each once, with the key it has there.
struct Gathered {
    entries: Vec<Entry>,
    /// Those that they inherit from, which the document does not cite.
    parents: Vec<Entry>,
    /// The ids they are cited by, in their order, each with the key of its work.
    cited: Vec<(String, String)>,
    missing: Vec<String>,
}

/// A reference as an entry of a library, by its id.
fn entry_of(reference: &CarriedReference, id: &str) -> Entry {
    let draft = Draft {
        key: reference.key.clone(),
        entry_type: reference.entry_type.clone(),
        fields: reference.fields.clone(),
        names: reference.names.clone(),
    };
    let mut entry = draft.to_entry();
    entry.id = id.to_owned();
    entry
}

fn gathered(document: &Document, library: Option<&Library>) -> Gathered {
    let carried: HashMap<&str, &CarriedReference> = document.references.iter().map(|r| (r.id.as_str(), r)).collect();
    let mut by_key: HashMap<String, &CarriedReference> = HashMap::new();
    for r in &document.references {
        by_key.entry(r.key.to_lowercase()).or_insert(r);
    }
    // Two that are carried and are the same in all but their ids are one work, as two ids of one entry are.
    let same = |r: &CarriedReference| {
        let first = by_key[&r.key.to_lowercase()];
        let alike = (&first.key, &first.entry_type, &first.fields, &first.names)
            == (&r.key, &r.entry_type, &r.fields, &r.names);
        if alike { first.id.clone() } else { r.id.clone() }
    };

    let mut entries: Vec<(String, Entry)> = Vec::new();
    let mut missing = Vec::new();

    for id in document.cited() {
        if let Some(entry) = library.and_then(|l| l.resolve(&id)) {
            // Two ids may resolve to one entry, after a merge: each is kept
            // here with its own id, and the keys below give them one.
            entries.push((id.clone(), entry.clone()));
        } else if let Some(r) = carried.get(id.as_str()) {
            entries.push((id.clone(), entry_of(r, &same(r))));
        } else {
            missing.push(id);
        }
    }

    // Keys: each entry's own where it can be had, made different where two agree.
    let mut cited: Vec<(String, String)> = Vec::new();
    let mut by_entry: HashMap<String, String> = HashMap::new();
    let mut taken: HashSet<String> = HashSet::new();
    let mut unique: Vec<Entry> = Vec::new();
    for (cited_as, entry) in entries {
        if let Some(key) = by_entry.get(&entry.id) {
            cited.push((cited_as, key.clone()));
            continue;
        }
        let wanted = sanitise_key(&entry.key).unwrap_or_else(|| "reference".into());
        let key = unique_key(&wanted, &taken);
        taken.insert(key.clone());
        by_entry.insert(entry.id.clone(), key.clone());
        cited.push((cited_as, key.clone()));
        let mut e = entry;
        e.key = key;
        unique.push(e);
    }

    // The entries that the cited ones inherit from must be in the file, after them.
    let mut parents: Vec<Entry> = Vec::new();
    let mut renamed: BTreeMap<String, String> = BTreeMap::new();
    let mut i = 0;
    let mut all: Vec<Entry> = unique.clone();
    while i < all.len() {
        for field in ["crossref", "xref"] {
            let Some(named) = all[i].get(field).map(str::to_owned) else { continue };
            let of_library = library.and_then(|l| l.by_key(&named)).cloned();
            let of_document = || by_key.get(&named.to_lowercase()).map(|r| entry_of(r, &same(r)));
            let Some(parent) = of_library.or_else(of_document) else { continue };
            if let Some(key) = by_entry.get(&parent.id) {
                renamed.insert(named, key.clone());
                continue;
            }
            let key = unique_key(&sanitise_key(&parent.key).unwrap_or_else(|| "reference".into()), &taken);
            taken.insert(key.clone());
            by_entry.insert(parent.id.clone(), key.clone());
            renamed.insert(named, key.clone());
            let mut p = parent;
            p.key = key;
            parents.push(p.clone());
            all.push(p);
        }
        i += 1;
    }
    for e in unique.iter_mut().chain(parents.iter_mut()) {
        for field in ["crossref", "xref"] {
            if let Some(new) = e.get(field).and_then(|k| renamed.get(k)).cloned() {
                e.set(field, new);
            }
        }
    }
    Gathered { entries: unique, parents, cited, missing }
}

/// An entry as Pandoc is given it, whose titles are to be read as they are written. In a document in English Pandoc
/// takes a title of BibLaTeX for one with a capital in every word, unless the work is in another language, and puts all
/// but the first word into small letters: "The best of the achaeans". What stands in braces it leaves, but nobody
/// who fills in a form knows that. A language that is there and says nothing keeps it from that, and leaves the
/// capitals to the reference style, which has the title for one in the language of the document. A work that names no
/// language and is in another, by `crossref`, has that of the other, and is left to it.
fn read_as_written(e: &Entry, document: Option<&str>, keys: &HashSet<&str>) -> String {
    let own = ["langid", "hyphenation"].into_iter().find_map(|field| e.get(field));
    let left = match own {
        Some(language) => !is_english(language),
        None => e.get("crossref").is_some_and(|key| keys.contains(key)),
    };
    if left || document.map(str::trim).is_some_and(|l| !l.is_empty() && !is_english(l)) {
        return e.to_bib(false, false) + "\n";
    }
    let mut unsaid = e.clone();
    unsaid.fields.retain(|(name, _)| !matches!(name.as_str(), "langid" | "hyphenation"));
    // A field with nothing in it is not written of itself.
    unsaid.to_bib(false, false).replacen('\n', "\n  langid = {},\n", 1) + "\n"
}

/// Whether a language, as a tag or by a name that BibLaTeX has for it, is English.
fn is_english(language: &str) -> bool {
    let lower = language.trim().to_lowercase();
    matches!(lower.split(['-', '_']).next(), Some("en" | "eng"))
        || ["english", "american", "british", "canadian", "australian", "newzealand", "usenglish", "ukenglish"]
            .contains(&lower.as_str())
}

/// Gathers the references cited in a document. The library's entry is used
/// where there is one: it is the newest. What the project carries serves for
/// the rest, which is how the references of a collaborator are found.
pub fn gather(document: &Document, library: Option<&Library>) -> Bibliography {
    let Gathered { entries, parents, cited, missing } = gathered(document, library);
    let all: HashSet<&str> = entries.iter().chain(&parents).map(|e| e.key.as_str()).collect();
    let of = |e: &Entry| Work {
        key: e.key.clone(),
        from: ["crossref", "xref"].into_iter().filter_map(|field| e.get(field)).map(str::to_owned).collect(),
        text: read_as_written(e, document.language.as_deref(), &all),
    };
    let sorted = |entries: &[Entry]| {
        let mut works: Vec<Work> = entries.iter().map(of).collect();
        // Not as they are cited, or what is made of some of them would be another where others are cited before them.
        works.sort_by(|a, b| a.key.cmp(&b.key));
        works
    };
    let mut works = sorted(&entries);
    works.extend(sorted(&parents));
    let text = entries.iter().chain(&parents).map(|e| e.to_bib(false, false) + "\n").collect();
    Bibliography { keys: cited.into_iter().collect(), text, works, missing }
}

/// Has a document carry what it cites as it is gathered with the library,
/// each work by the key it has in the document, with those they inherit
/// from: so that [`gather`] comes to the same where there is no library, as in
/// the child that makes the pages.
pub fn carry(document: &mut Document, library: Option<&Library>) {
    let Gathered { entries, parents, cited, .. } = gathered(document, library);
    let by_key: HashMap<&str, &Entry> = entries.iter().map(|e| (e.key.as_str(), e)).collect();
    let of = |id: &str, entry: &Entry| {
        let Draft { key, entry_type, fields, names } = Draft::from_entry(entry);
        CarriedReference { id: id.to_owned(), key, entry_type, fields, names }
    };
    let references = cited.iter().map(|(id, key)| of(id, by_key[key.as_str()]));
    document.references = references.chain(parents.iter().map(|e| of(&e.id, e))).collect();
}

#[cfg(test)]
mod tests {
    use super::super::fixtures::*;
    use super::*;
    use crate::references::draft_from_source;

    #[test]
    fn from_what_the_project_carries() {
        let b = gather(&sample(), None);
        assert_eq!(b.keys["r1"], "nagy1979");
        assert_eq!(b.keys["r2"], "west1988");
        assert!(b.text.contains("@book{nagy1979,"));
        assert!(b.text.contains("@article{west1988,"));
        assert!(b.missing.is_empty());
    }

    #[test]
    fn pandoc_is_kept_from_the_capitals_of_english_titles() {
        let mut doc = sample();
        let (english, german) =
            (doc.references[0].clone(), "@article{west1988, langid={german}, title={Der Aufstieg}}");
        doc.references[1] = reference("r2", "west1988", german);
        doc.references[0].fields.insert("langid".into(), "british".into());
        let file = |doc: &Document| gather(doc, None);
        for language in [None, Some("en"), Some("en-GB")] {
            doc.language = language.map(str::to_owned);
            assert_eq!(file(&doc).asked().matches("langid = {},").count(), 1, "{language:?}");
            assert!(file(&doc).asked().contains("{german}") && !file(&doc).asked().contains("british"));
            // What goes beside an exported document has the works as they are.
            assert!(file(&doc).text.contains("{british}") && !file(&doc).text.contains("{},"));
        }
        // In a document in another language Pandoc leaves them.
        doc.language = Some("nb".into());
        assert!(file(&doc).asked().contains("{british}"));
        // A chapter that says no language has that of the book it is in.
        doc.language = None;
        doc.references[0] = english;
        doc.references[0].fields.insert("crossref".into(), "west1988".into());
        assert!(!file(&doc).asked().contains("langid = {},"));
    }

    #[test]
    fn the_same_key_twice_and_a_reference_not_found() {
        let mut doc = sample();
        doc.references[1].key = "nagy1979".into();
        doc.sections[1].blocks.push(para(vec![cite("gone", None)]));
        let b = gather(&doc, None);
        assert_eq!(b.keys["r1"], "nagy1979");
        assert_eq!(b.keys["r2"], "nagy1979a");
        assert_eq!(b.missing, vec!["gone"]);
        assert!(b.text.contains("@article{nagy1979a,"));
    }

    #[test]
    fn the_library_is_preferred_and_parents_come_along() {
        let tmp = tempfile::tempdir().unwrap();
        let mut lib = Library::open_at(&tmp.path().join("library")).unwrap();
        lib.add(&draft_from_source("@collection{fowler2004, editor={Fowler, Robert}, title={The Cambridge Companion to Homer}, date={2004}}").unwrap()).unwrap();
        let chapter = lib
            .add(&draft_from_source("@incollection{foley2004, author={Foley, John Miles}, title={Epic as Genre}, crossref={fowler2004}, pages={171--187}}").unwrap())
            .unwrap();

        let mut doc = sample();
        // The project carries an older state of the chapter, under the library's id.
        doc.references.push(reference(
            &chapter.id,
            "foley-old",
            "@incollection{foley-old, author={Foley, J.}, title={Epic}}",
        ));
        doc.sections[1].blocks.push(para(vec![cite(&chapter.id, Some("172"))]));

        let b = gather(&doc, Some(&lib));
        assert_eq!(b.keys[&chapter.id], "foley2004");
        assert!(b.text.contains("title        = {Epic as Genre}") || b.text.contains("{Epic as Genre}"));
        let child = b.text.find("@incollection{foley2004").unwrap();
        let parent = b.text.find("@collection{fowler2004").unwrap();
        assert!(child < parent);
        assert!(!b.text.contains("glaukopis-"));
    }

    #[test]
    fn what_is_carried_is_gathered_as_with_the_library() {
        let tmp = tempfile::tempdir().unwrap();
        let mut lib = Library::open_at(&tmp.path().join("library")).unwrap();
        let add = |lib: &mut Library, bib: &str| lib.add(&draft_from_source(bib).unwrap()).unwrap();
        add(
            &mut lib,
            "@collection{fowler2004, editor={Fowler, Robert and de la Cruz, Ana}, title={The Cambridge Companion to {Homer}}, date={2004}}",
        );
        let chapter = add(
            &mut lib,
            "@incollection{foley2004, author={Foley, John Miles}, title={Epic \\& Genre}, crossref={fowler2004}, pages={171--187}}",
        );
        // One that has the key of what the document carries itself.
        let other = add(&mut lib, "@book{nagy1979, author={Nagy, Ferenc}, title={Another}, date={1979}}");

        let mut doc = sample();
        let cited = [chapter.id.as_str(), other.id.as_str(), "gone", "twin"].map(|id| cite(id, None));
        doc.sections[1].blocks.push(para(cited.to_vec()));
        // Two that are the same work by two ids, which the library does not have.
        doc.references.push(CarriedReference { id: "twin".into(), ..doc.references[0].clone() });

        let with = gather(&doc, Some(&lib));
        assert_eq!(with.keys["twin"], with.keys["r1"]);
        carry(&mut doc, Some(&lib));
        let without = gather(&doc, None);
        assert_eq!((&without.keys, &without.missing), (&with.keys, &with.missing));
        assert_ne!(with.keys[&other.id], with.keys["r1"]);
        let lines = |text: &str| {
            let mut lines: Vec<String> = text.lines().map(str::to_owned).collect();
            lines.sort();
            lines
        };
        assert_eq!(lines(&without.text), lines(&with.text));
        assert!(without.text.contains("@collection{fowler2004"));
        // Carried once more, nothing is another.
        let before = doc.references.clone();
        carry(&mut doc, None);
        assert_eq!(doc.references, before);
    }
}
