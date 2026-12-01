//! A copy of a PDF without what the writer chooses (record 0157; stage 2 of
//! `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`).
//!
//! What a file holds besides its pages is read by [`holds`](super::holds);
//! here it is taken out, each kind by what it is in the file: the
//! annotations of the pages that are comments and markings, links, form
//! fields or attached files; the outline; the embedded files; the form; the
//! scripts and what is done on opening; the thumbnails; the information
//! dictionary and the XMP metadata; what programs left for themselves
//! (`PieceInfo`); the drawing of a picture repeated on the pages; the text
//! drawn unseen in the pages' content. Then, whatever was chosen, what nothing
//! refers to goes, streams of the same bytes become one, and what is stored
//! unpacked is packed.
//!
//! Never touched: the text that is seen, the fonts, the page labels, the
//! structure a screen reader reads (`StructTreeRoot`, `MarkInfo`), and the
//! pages themselves. A page's content is written anew only where something
//! was taken out of it; the file is read with lopdf and written again from
//! what it read, a new file beside the first, which is never changed.
//!
//! It is done in a process of its own ([`isolated`]), as *Make smaller* is:
//! the task `pdf-without` says what a file holds, or makes the copy.

use std::collections::{HashMap, HashSet};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use lopdf::content::{Content, Operation};
use lopdf::{Dictionary, Document, Object, ObjectId, Stream};
use serde::{Deserialize, Serialize};

use super::holds::{self, Chosen, Holds, Kind};
use super::work::{Failure, place_in};
use crate::error::{Error, IoContext, Result};
use crate::export::tools::STOPPED;
use crate::isolated::{self, Ended, Limits};
use crate::ocr::Progress;
use crate::ocr::layer::{LARGEST_UNPACKED, unpacked_within};
use crate::ocr::searchable::{INLINE, decoded_contents, from_letters, inherited, take_inline_images};
use crate::tr;

/// The name of the task the child does.
pub const TASK: &str = "pdf-without";

/// What came of making the copy.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Made {
    /// What the file is, in bytes.
    pub before: u64,
    /// What the copy is, in bytes.
    pub after: u64,
}

pub(super) fn unreadable(e: impl std::fmt::Display) -> Error {
    Error::invalid(tr!("core-pdf-copy-unreadable", message = e.to_string()))
}

fn stopped() -> Error {
    Error::Refused { kind: STOPPED, message: tr!("core-pdf-copy-stopped") }
}

/// Opens a PDF to be read or copied: one that is locked cannot be written
/// again without being locked in the same way, nor read.
pub(super) fn open(bytes: &[u8]) -> Result<Document> {
    let doc = std::panic::catch_unwind(|| Document::load_mem(bytes))
        .map_err(|_| unreadable("the file could not be taken apart"))?
        .map_err(unreadable)?;
    if doc.is_encrypted() || doc.was_encrypted() {
        return Err(Error::Refused { kind: "locked", message: tr!("core-pdf-copy-locked") });
    }
    Ok(doc)
}

// ---------------------------------------------------------------------------
// The parts of a file, found and changed
// ---------------------------------------------------------------------------

/// How deep a tree of the file (the outline, a name tree, the fields of a
/// form) is followed: more is a loop, or a file made to lose a reader.
pub(super) const DEEPEST: usize = 32;

/// How many entries of such a tree are counted at the most.
pub(super) const MOST_ENTRIES: usize = 100_000;

pub(super) fn name_of<'a>(dict: &'a Dictionary, key: &[u8]) -> &'a [u8] {
    dict.get(key).and_then(Object::as_name).unwrap_or(b"")
}

pub(super) fn dict_of<'a>(doc: &'a Document, object: &'a Object) -> Option<&'a Dictionary> {
    doc.dereference(object).ok().and_then(|(_, o)| o.as_dict().ok())
}

/// The dictionary that the catalogue holds under `key`, whether within itself or by reference.
pub(super) fn catalog_part<'a>(doc: &'a Document, key: &[u8]) -> Option<&'a Dictionary> {
    dict_of(doc, doc.catalog().ok()?.get(key).ok()?)
}

/// As [`catalog_part`], to be changed.
fn catalog_part_mut<'a>(doc: &'a mut Document, key: &[u8]) -> Option<&'a mut Dictionary> {
    match doc.catalog().ok()?.get(key).ok()?.as_reference() {
        Ok(id) => doc.get_dictionary_mut(id).ok(),
        Err(_) => doc.catalog_mut().ok()?.get_mut(key).ok()?.as_dict_mut().ok(),
    }
}

/// Takes `key` out of the catalogue; whether it was there.
fn take_from_catalog(doc: &mut Document, key: &[u8]) -> bool {
    doc.catalog_mut().ok().and_then(|c| c.remove(key)).is_some()
}

/// How many names a name tree holds: its pairs, in its leaves.
fn names_in(doc: &Document, node: &Object, depth: usize, seen: &mut HashSet<ObjectId>) -> usize {
    if depth > DEEPEST || seen.len() > MOST_ENTRIES {
        return 0;
    }
    if let Object::Reference(id) = node
        && !seen.insert(*id)
    {
        return 0;
    }
    let Some(dict) = dict_of(doc, node) else { return 0 };
    let here = dict
        .get(b"Names")
        .ok()
        .and_then(|n| doc.dereference(n).ok())
        .and_then(|(_, n)| n.as_array().ok())
        .map_or(0, |pairs| pairs.len() / 2);
    let below = dict
        .get(b"Kids")
        .ok()
        .and_then(|k| doc.dereference(k).ok())
        .and_then(|(_, k)| k.as_array().ok())
        .map_or(0, |kids| kids.iter().map(|kid| names_in(doc, kid, depth + 1, seen)).sum());
    here + below
}

/// How many items an outline has, its items within items counted.
fn outline_items(doc: &Document, first: Option<&Object>, depth: usize, counted: &mut HashSet<ObjectId>) -> usize {
    let mut n = 0;
    let mut at = first.and_then(|o| o.as_reference().ok());
    while let Some(id) = at {
        if depth > DEEPEST || counted.len() > MOST_ENTRIES || !counted.insert(id) {
            break;
        }
        let Ok(item) = doc.get_dictionary(id) else { break };
        n += 1 + outline_items(doc, item.get(b"First").ok(), depth + 1, counted);
        at = item.get(b"Next").ok().and_then(|o| o.as_reference().ok());
    }
    n
}

/// What the fields of a form say: how many there are (those that hold a
/// value, not those that only group others), whether one was filled in, and
/// whether one is a signature that was signed.
#[derive(Debug, Default, Clone, Copy)]
pub(super) struct Fields {
    pub(super) count: usize,
    pub(super) filled: bool,
    pub(super) signed: bool,
}

fn fields_in(
    doc: &Document,
    node: &Object,
    inherited_type: &[u8],
    depth: usize,
    seen: &mut HashSet<ObjectId>,
    out: &mut Fields,
) {
    if depth > DEEPEST || seen.len() > MOST_ENTRIES {
        return;
    }
    if let Object::Reference(id) = node
        && !seen.insert(*id)
    {
        return;
    }
    let Some(field) = dict_of(doc, node) else { return };
    let kind = match name_of(field, b"FT") {
        b"" => inherited_type,
        kind => kind,
    };
    // Kids that are fields (they have a name, `T`) make this a group; kids that are only widgets do not.
    let kids: Vec<&Object> = field
        .get(b"Kids")
        .ok()
        .and_then(|k| doc.dereference(k).ok())
        .and_then(|(_, k)| k.as_array().ok())
        .map(|kids| kids.iter().filter(|k| dict_of(doc, k).is_some_and(|d| d.has(b"T"))).collect())
        .unwrap_or_default();
    if kids.is_empty() {
        out.count += 1;
        let value = field.get(b"V").ok().and_then(|v| doc.dereference(v).ok()).map(|(_, v)| v);
        let has_value = match value {
            None | Some(Object::Null) => false,
            Some(Object::String(s, _)) => !s.is_empty(),
            Some(Object::Name(n)) => n.as_slice() != b"Off",
            Some(Object::Array(items)) => !items.is_empty(),
            Some(_) => true,
        };
        if has_value {
            if kind == b"Sig" {
                out.signed = true;
            } else {
                out.filled = true;
            }
        }
    }
    for kid in kids {
        fields_in(doc, kid, kind, depth + 1, seen, out);
    }
}

/// What the form of a document holds, where it has one.
pub(super) fn fields(doc: &Document) -> Fields {
    let mut out = Fields::default();
    let Some(form) = catalog_part(doc, b"AcroForm") else { return out };
    if let Some(list) =
        form.get(b"Fields").ok().and_then(|f| doc.dereference(f).ok()).and_then(|(_, f)| f.as_array().ok())
    {
        let mut seen = HashSet::new();
        for field in list {
            fields_in(doc, field, b"", 0, &mut seen, &mut out);
        }
    }
    // A form made in XFA alone, with no fields of the PDF's own.
    if out.count == 0 && form.has(b"XFA") {
        out.count = 1;
    }
    out
}

/// Whether the file is signed: a signature filled in, or permissions that a signature holds.
pub(super) fn is_signed(doc: &Document) -> bool {
    fields(doc).signed || doc.catalog().is_ok_and(|c| c.has(b"Perms"))
}

/// What an annotation of a page is, among the kinds the copy is made without.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum Marking {
    /// A note, a highlight, a line, a drawing by hand, a stamp: any that is
    /// not one of the others.
    Comment,
    Link,
    /// The widget of a field of a form.
    Field,
    /// One that holds a file.
    Attached,
}

fn marking_of_subtype(subtype: &[u8]) -> Marking {
    match subtype {
        b"Link" => Marking::Link,
        b"Widget" => Marking::Field,
        b"FileAttachment" => Marking::Attached,
        _ => Marking::Comment,
    }
}

/// What an annotation is, and whether it is the pop-up of another, which
/// goes with what it belongs to.
pub(super) fn marking(doc: &Document, annotation: &Object) -> Option<(Marking, bool)> {
    let dict = dict_of(doc, annotation)?;
    let subtype = name_of(dict, b"Subtype");
    if subtype == b"Popup" {
        let parent = dict.get(b"Parent").ok().and_then(|p| dict_of(doc, p));
        let of_parent = parent.map_or(Marking::Comment, |p| match name_of(p, b"Subtype") {
            b"Popup" => Marking::Comment,
            other => marking_of_subtype(other),
        });
        return Some((of_parent, true));
    }
    Some((marking_of_subtype(subtype), false))
}

/// The annotations of a page, as they stand in its list.
pub(super) fn annotations(doc: &Document, page: &Dictionary) -> Vec<Object> {
    page.get(b"Annots")
        .ok()
        .and_then(|a| doc.dereference(a).ok())
        .and_then(|(_, a)| a.as_array().ok())
        .cloned()
        .unwrap_or_default()
}

/// Takes the annotations of one kind out of every page; how many there
/// were, their pop-ups not counted.
fn take_annotations(doc: &mut Document, which: Marking) -> usize {
    let pages: Vec<ObjectId> = doc.page_iter().collect();
    let mut taken = 0;
    for id in pages {
        let Ok(page) = doc.get_dictionary(id) else { continue };
        if !page.has(b"Annots") {
            continue;
        }
        let all = annotations(doc, page);
        let mut kept = Vec::with_capacity(all.len());
        for annotation in all.iter() {
            match marking(doc, annotation) {
                Some((kind, popup)) if kind == which => taken += usize::from(!popup),
                _ => kept.push(annotation.clone()),
            }
        }
        if kept.len() == all.len() {
            continue;
        }
        if let Ok(page) = doc.get_dictionary_mut(id) {
            if kept.is_empty() {
                page.remove(b"Annots");
            } else {
                page.set("Annots", kept);
            }
        }
    }
    taken
}

/// Whether an action is JavaScript.
pub(super) fn is_script(dict: &Dictionary) -> bool {
    name_of(dict, b"S") == b"JavaScript"
}

/// Takes the scripts and the triggers of actions out of an object and what
/// it holds within itself: `AA` wherever it stands, and an action `A` that
/// is JavaScript (within, or one of `scripts` by reference). How many.
fn without_scripts(object: &mut Object, scripts: &HashSet<ObjectId>, depth: usize) -> usize {
    if depth > DEEPEST {
        return 0;
    }
    let dict = match object {
        Object::Dictionary(dict) => dict,
        Object::Stream(stream) => &mut stream.dict,
        Object::Array(items) => return items.iter_mut().map(|item| without_scripts(item, scripts, depth + 1)).sum(),
        _ => return 0,
    };
    let mut n = usize::from(dict.remove(b"AA").is_some());
    let script = match dict.get(b"A") {
        Ok(Object::Reference(id)) => scripts.contains(id),
        Ok(Object::Dictionary(action)) => is_script(action),
        _ => false,
    };
    if script {
        dict.remove(b"A");
        n += 1;
    }
    for (_, value) in dict.iter_mut() {
        n += without_scripts(value, scripts, depth + 1);
    }
    n
}

/// Whether what is done on opening does something, rather than only
/// opening at a place: a place, or an action that goes to one, is kept.
pub(super) fn does_something(doc: &Document, open: &Object) -> bool {
    match doc.dereference(open).map(|(_, o)| o) {
        Ok(Object::Dictionary(action)) => name_of(action, b"S") != b"GoTo",
        _ => false,
    }
}

/// Takes `key`, with `also` where it stood with it, out of every
/// dictionary of the file; how many held it.
fn take_key_everywhere(doc: &mut Document, key: &[u8], also: &[u8]) -> usize {
    fn within(object: &mut Object, key: &[u8], also: &[u8], depth: usize) -> usize {
        if depth > DEEPEST {
            return 0;
        }
        let dict = match object {
            Object::Dictionary(dict) => dict,
            Object::Stream(stream) => &mut stream.dict,
            Object::Array(items) => return items.iter_mut().map(|item| within(item, key, also, depth + 1)).sum(),
            _ => return 0,
        };
        let mut n = 0;
        if dict.remove(key).is_some() {
            dict.remove(also);
            n += 1;
        }
        for (_, value) in dict.iter_mut() {
            n += within(value, key, also, depth + 1);
        }
        n
    }
    let mut n = within_trailer(&mut doc.trailer, |object| within(object, key, also, 0));
    for object in doc.objects.values_mut() {
        n += within(object, key, also, 0);
    }
    n
}

fn within_trailer(trailer: &mut Dictionary, mut each: impl FnMut(&mut Object) -> usize) -> usize {
    trailer.iter_mut().map(|(_, value)| each(value)).sum()
}

/// Takes one kind out of the document, as it is in the file; how many of
/// it there were. A picture repeated and the words under a scan are taken
/// out of the content of the pages, by [`take_from_contents`].
pub(super) fn take(doc: &mut Document, kind: Kind) -> usize {
    match kind {
        Kind::Comments => take_annotations(doc, Marking::Comment),
        Kind::Links => take_annotations(doc, Marking::Link),
        Kind::Bookmarks => {
            let first = catalog_part(doc, b"Outlines").map(|o| o.get(b"First").ok().cloned());
            let Some(first) = first else { return 0 };
            let count = outline_items(doc, first.as_ref(), 0, &mut HashSet::new());
            take_from_catalog(doc, b"Outlines");
            if doc.catalog().is_ok_and(|c| name_of(c, b"PageMode") == b"UseOutlines") {
                take_from_catalog(doc, b"PageMode");
            }
            count
        }
        Kind::Attached => {
            let tree = catalog_part(doc, b"Names").and_then(|names| names.get(b"EmbeddedFiles").ok().cloned());
            let embedded = tree.as_ref().map_or(0, |tree| names_in(doc, tree, 0, &mut HashSet::new()));
            if tree.is_some()
                && let Some(names) = catalog_part_mut(doc, b"Names")
            {
                names.remove(b"EmbeddedFiles");
            }
            // The files associated with the document (PDF 2.0), and the way a portfolio shows its files.
            let associated = doc
                .catalog()
                .ok()
                .and_then(|c| c.get(b"AF").ok())
                .and_then(|a| doc.dereference(a).ok())
                .and_then(|(_, a)| a.as_array().ok())
                .map_or(0, Vec::len);
            take_from_catalog(doc, b"AF");
            take_from_catalog(doc, b"Collection");
            let annotations = take_annotations(doc, Marking::Attached);
            embedded.max(associated) + annotations
        }
        Kind::Forms => {
            let count = fields(doc).count;
            let had = take_from_catalog(doc, b"AcroForm");
            take_from_catalog(doc, b"NeedsRendering");
            let widgets = take_annotations(doc, Marking::Field);
            if had { count.max(widgets).max(1) } else { widgets }
        }
        Kind::Scripts => {
            let mut n = 0;
            let tree = catalog_part(doc, b"Names").and_then(|names| names.get(b"JavaScript").ok().cloned());
            if let Some(tree) = tree {
                n += names_in(doc, &tree, 0, &mut HashSet::new()).max(1);
                if let Some(names) = catalog_part_mut(doc, b"Names") {
                    names.remove(b"JavaScript");
                }
            }
            let open = doc.catalog().ok().and_then(|c| c.get(b"OpenAction").ok()).cloned();
            if open.is_some_and(|open| does_something(doc, &open)) {
                take_from_catalog(doc, b"OpenAction");
                n += 1;
            }
            let scripts: HashSet<ObjectId> =
                doc.objects.iter().filter(|(_, o)| o.as_dict().is_ok_and(is_script)).map(|(id, _)| *id).collect();
            n += within_trailer(&mut doc.trailer, |o| without_scripts(o, &scripts, 0));
            for object in doc.objects.values_mut() {
                n += without_scripts(object, &scripts, 0);
            }
            n
        }
        Kind::Thumbnails => {
            let pages: Vec<ObjectId> = doc.page_iter().collect();
            pages
                .into_iter()
                .filter(|id| doc.get_dictionary_mut(*id).ok().and_then(|p| p.remove(b"Thumb")).is_some())
                .count()
        }
        Kind::About => {
            let info = usize::from(doc.trailer.remove(b"Info").is_some());
            info + usize::from(take_from_catalog(doc, b"Metadata"))
        }
        Kind::Programs => take_key_everywhere(doc, b"PieceInfo", b"LastModified"),
        Kind::Repeated | Kind::Unseen => 0,
    }
}

/// Takes the images out of every list of XObjects in the file, the
/// resources of the pages and of the forms: what draws them no longer
/// finds them, and nothing then refers to them.
pub(super) fn forget_images(doc: &mut Document, images: &HashSet<ObjectId>) {
    if images.is_empty() {
        return;
    }
    fn within(object: &mut Object, images: &HashSet<ObjectId>, lists: &mut Vec<ObjectId>, depth: usize) {
        if depth > DEEPEST {
            return;
        }
        let dict = match object {
            Object::Dictionary(dict) => dict,
            Object::Stream(stream) => &mut stream.dict,
            Object::Array(items) => {
                for item in items {
                    within(item, images, lists, depth + 1);
                }
                return;
            }
            _ => return,
        };
        match dict.get_mut(b"XObject") {
            Ok(Object::Dictionary(list)) => drop_images(list, images),
            Ok(Object::Reference(id)) => lists.push(*id),
            _ => {}
        }
        for (_, value) in dict.iter_mut() {
            within(value, images, lists, depth + 1);
        }
    }
    let mut lists = Vec::new();
    for object in doc.objects.values_mut() {
        within(object, images, &mut lists, 0);
    }
    for id in lists {
        if let Ok(list) = doc.get_dictionary_mut(id) {
            drop_images(list, images);
        }
    }
}

fn drop_images(list: &mut Dictionary, images: &HashSet<ObjectId>) {
    let names: Vec<Vec<u8>> = list
        .iter()
        .filter(|(_, v)| v.as_reference().is_ok_and(|id| images.contains(&id)))
        .map(|(name, _)| name.clone())
        .collect();
    for name in names {
        list.remove(&name);
    }
}

// ---------------------------------------------------------------------------
// The content of the pages and the forms, written anew without what is taken out
// ---------------------------------------------------------------------------

/// The operators that show text.
pub(super) const SHOWING: [&str; 4] = ["Tj", "TJ", "'", "\""];

/// The operators after which where text is shown no longer depends on the
/// text shown before: they set the line anew, or end or begin the text.
const LINE_SET: [&str; 8] = ["Td", "TD", "Tm", "T*", "'", "\"", "ET", "BT"];

/// The operators that change only the state of drawing and draw nothing,
/// nor mark anything: a group of them within `q … Q` does nothing at all.
const STATE_ONLY: [&str; 46] = [
    "q", "Q", "cm", "gs", "w", "J", "j", "M", "d", "ri", "i", "CS", "cs", "SC", "SCN", "sc", "scn", "G", "g", "RG",
    "rg", "K", "k", "m", "l", "c", "v", "y", "h", "re", "W", "W*", "n", "BT", "ET", "Tc", "Tw", "Tz", "TL", "Tf", "Tr",
    "Ts", "Td", "TD", "Tm", "T*",
];

fn state_only(operator: &str) -> bool {
    STATE_ONLY.contains(&operator)
}

/// The render mode of text that is neither filled nor stroked, nor clips: text drawn unseen.
pub(super) const UNSEEN: i64 = 3;

/// A place in the content as it is written anew.
enum Slot {
    Kept(Operation),
    /// An operation taken out.
    Gone,
}

/// The content of a page or a form without the text drawn unseen (where
/// `unseen`) and without drawing the XObjects named in `gone`: the content
/// written anew, and how many operations were taken out. Nothing where the
/// content cannot be read whole; then it is left as it is.
///
/// Text shown in render mode 3, neither filled nor stroked nor clipping, is
/// taken out where no text that is kept is shown after it before the line
/// is set anew, since what is shown moves on where the next is shown: `'`
/// and `"`, which set the line anew before they show, become what sets it.
/// An XObject drawn (`Do`) is taken out, and so is the `q … Q` about it
/// where that holds nothing else that draws or marks. Pictures within the
/// content are put back to the byte.
pub(super) fn rewritten(content: &[u8], unseen: bool, gone: &HashSet<Vec<u8>>) -> Option<(Vec<u8>, usize)> {
    let (raw, inline) = take_inline_images(content)?;
    let operations = Content::decode(&raw).ok()?.operations;
    // The render mode in force at each operation, as `q` and `Q` save and restore it.
    let mut modes = Vec::with_capacity(operations.len());
    let (mut mode, mut saved) = (0i64, Vec::new());
    for operation in &operations {
        match operation.operator.as_str() {
            "q" => saved.push(mode),
            "Q" => mode = saved.pop().unwrap_or(mode),
            "Tr" => mode = operation.operands.first().and_then(|m| m.as_i64().ok()).unwrap_or(mode),
            _ => {}
        }
        modes.push(mode);
    }
    // Which shows of unseen text go, read from the end: one goes where no kept show follows it on its line.
    let mut goes = vec![false; operations.len()];
    if unseen {
        let mut kept_after = false;
        for (index, operation) in operations.iter().enumerate().rev() {
            let operator = operation.operator.as_str();
            if SHOWING.contains(&operator) {
                if modes[index] == UNSEEN && !kept_after {
                    goes[index] = true;
                } else {
                    kept_after = true;
                }
            }
            if LINE_SET.contains(&operator) {
                kept_after = false;
            }
        }
    }
    let mut taken = 0;
    let mut slots: Vec<Slot> = Vec::with_capacity(operations.len());
    for (index, operation) in operations.into_iter().enumerate() {
        let operator = operation.operator.as_str();
        if goes[index] {
            taken += 1;
            match operator {
                "'" => slots.push(Slot::Kept(Operation::new("T*", vec![]))),
                "\"" => {
                    let mut operands = operation.operands.into_iter();
                    let (Some(word), Some(letter)) = (operands.next(), operands.next()) else { return None };
                    slots.push(Slot::Kept(Operation::new("Tw", vec![word])));
                    slots.push(Slot::Kept(Operation::new("Tc", vec![letter])));
                    slots.push(Slot::Kept(Operation::new("T*", vec![])));
                }
                _ => slots.push(Slot::Gone),
            }
            continue;
        }
        if operator == "Do"
            && let Some(Object::Name(name)) = operation.operands.first()
            && gone.contains(name)
        {
            taken += 1;
            slots.push(Slot::Gone);
            continue;
        }
        slots.push(Slot::Kept(operation));
    }
    if taken == 0 {
        return Some((content.to_vec(), 0));
    }
    // A `q … Q` that holds what was taken out and nothing else that draws or marks goes whole, from within outwards.
    let mut open: Vec<usize> = Vec::new();
    for at in 0..slots.len() {
        let Slot::Kept(operation) = &slots[at] else { continue };
        match operation.operator.as_str() {
            "q" => open.push(at),
            "Q" => {
                let Some(from) = open.pop() else { continue };
                let inside = &slots[from + 1..at];
                let had_gone = inside.iter().any(|s| matches!(s, Slot::Gone));
                let draws = inside.iter().any(|s| matches!(s, Slot::Kept(o) if !state_only(o.operator.as_str())));
                if had_gone && !draws {
                    for slot in &mut slots[from..=at] {
                        *slot = Slot::Gone;
                    }
                }
            }
            _ => {}
        }
    }
    // Written anew, each picture within the content put back where it stood.
    let mut out = Vec::with_capacity(content.len());
    let mut run: Vec<Operation> = Vec::new();
    let flush = |run: &mut Vec<Operation>, out: &mut Vec<u8>| -> Option<()> {
        if !run.is_empty() {
            out.extend(Content { operations: std::mem::take(run) }.encode().ok()?);
            out.push(b'\n');
        }
        Some(())
    };
    for slot in slots {
        let Slot::Kept(operation) = slot else { continue };
        if let Some(n) = operation.operator.strip_prefix(INLINE) {
            let image = inline.get(from_letters(n)?)?;
            flush(&mut run, &mut out)?;
            out.extend_from_slice(image);
            out.push(b'\n');
            continue;
        }
        run.push(operation);
    }
    flush(&mut run, &mut out)?;
    Some((out, taken))
}

/// The names by which a list of resources calls the XObjects in `images`.
fn names_of(doc: &Document, resources: Option<&Dictionary>, images: &HashSet<ObjectId>) -> HashSet<Vec<u8>> {
    let Some(list) = resources.and_then(|r| r.get(b"XObject").ok()).and_then(|x| dict_of(doc, x)) else {
        return HashSet::new();
    };
    list.iter()
        .filter(|(_, v)| v.as_reference().is_ok_and(|id| images.contains(&id)))
        .map(|(name, _)| name.clone())
        .collect()
}

/// A stream of content, packed.
fn packed_stream(dict: Dictionary, content: Vec<u8>) -> Stream {
    let mut stream = Stream::new(dict, content);
    let _ = stream.compress();
    stream
}

/// The pages' content as it is stored, in bytes.
fn stored_length(doc: &Document, page: ObjectId) -> u64 {
    doc.get_page_contents(page)
        .into_iter()
        .filter_map(|id| doc.get_object(id).and_then(Object::as_stream).ok())
        .map(|s| s.content.len() as u64)
        .sum()
}

/// What taking things out of the content of the pages and the forms comes
/// to: how many pages and forms had the text drawn unseen, how many
/// operations were taken out, how many bytes of content they come to as
/// stored, and whether some content that draws one of the images could not
/// be read, so that the images are kept.
#[derive(Debug, Default, Clone, Copy)]
pub(super) struct FromContents {
    pub(super) places: usize,
    pub(super) taken: usize,
    pub(super) bytes: u64,
    pub(super) unread: bool,
}

/// Takes the text drawn unseen (where `unseen`) and the drawing of the
/// `images` out of the content of every page and form, telling page by
/// page. Where `change` is false nothing is changed, and only what it
/// would come to is found.
pub(super) fn take_from_contents(
    doc: &mut Document,
    unseen: bool,
    images: &HashSet<ObjectId>,
    change: bool,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<FromContents> {
    let mut found = FromContents::default();
    let pages: Vec<ObjectId> = doc.page_iter().collect();
    let total = pages.len();
    for (index, id) in pages.into_iter().enumerate() {
        if stop.load(Ordering::Relaxed) {
            return Err(stopped());
        }
        let Ok(page) = doc.get_dictionary(id) else { continue };
        let resources = inherited(doc, page, b"Resources").and_then(|r| r.as_dict().ok());
        let gone = names_of(doc, resources, images);
        if unseen || !gone.is_empty() {
            match decoded_contents(doc, page).and_then(|content| {
                let before = content.len();
                rewritten(&content, unseen, &gone).map(|(new, taken)| (before, new, taken))
            }) {
                Some((before, new, taken)) if taken > 0 => {
                    found.taken += taken;
                    found.places += 1;
                    let stored = stored_length(doc, id);
                    found.bytes += stored.saturating_sub(stored * new.len() as u64 / before.max(1) as u64);
                    if change {
                        let stream = doc.add_object(packed_stream(Dictionary::new(), new));
                        if let Ok(page) = doc.get_dictionary_mut(id) {
                            page.set("Contents", stream);
                        }
                    }
                }
                Some(_) => {}
                None => found.unread |= !gone.is_empty(),
            }
        }
        told(Progress { done: index + 1, total, page: index + 1 });
    }
    // The forms, each once, by the names of their own resources.
    let forms: Vec<ObjectId> = doc
        .objects
        .iter()
        .filter(|(_, o)| o.as_stream().is_ok_and(|s| name_of(&s.dict, b"Subtype") == b"Form"))
        .map(|(id, _)| *id)
        .collect();
    for id in forms {
        let Ok(stream) = doc.get_object(id).and_then(Object::as_stream) else { continue };
        let resources = stream.dict.get(b"Resources").ok().and_then(|r| dict_of(doc, r));
        let gone = names_of(doc, resources, images);
        if !unseen && gone.is_empty() {
            continue;
        }
        let stored = stream.content.len() as u64;
        let Some((before, new, taken)) = unpacked_within(stream, LARGEST_UNPACKED)
            .and_then(|content| rewritten(&content, unseen, &gone).map(|(new, taken)| (content.len(), new, taken)))
        else {
            found.unread |= !gone.is_empty();
            continue;
        };
        if taken == 0 {
            continue;
        }
        found.taken += taken;
        found.places += 1;
        found.bytes += stored.saturating_sub(stored * new.len() as u64 / before.max(1) as u64);
        if change && let Ok(stream) = doc.get_object_mut(id).and_then(Object::as_stream_mut) {
            stream.dict.remove(b"Filter");
            stream.dict.remove(b"DecodeParms");
            stream.set_content(new);
            let _ = stream.compress();
        }
    }
    Ok(found)
}

// ---------------------------------------------------------------------------
// What is done whatever is chosen
// ---------------------------------------------------------------------------

/// The objects every object refers to that it holds within itself.
fn references_in(object: &Object, out: &mut Vec<ObjectId>) {
    match object {
        Object::Reference(id) => out.push(*id),
        Object::Array(items) => items.iter().for_each(|item| references_in(item, out)),
        Object::Dictionary(dict) => dict.iter().for_each(|(_, v)| references_in(v, out)),
        Object::Stream(stream) => stream.dict.iter().for_each(|(_, v)| references_in(v, out)),
        _ => {}
    }
}

/// The objects that can be reached from the trailer.
pub(super) fn reachable(doc: &Document) -> HashSet<ObjectId> {
    let mut seen = HashSet::new();
    let mut waiting = Vec::new();
    doc.trailer.iter().for_each(|(_, v)| references_in(v, &mut waiting));
    while let Some(id) = waiting.pop() {
        if !seen.insert(id) {
            continue;
        }
        if let Some(object) = doc.objects.get(&id) {
            references_in(object, &mut waiting);
        }
    }
    seen
}

/// Whether an object is the file's own bookkeeping, written anew whenever a file is written.
pub(super) fn bookkeeping(object: &Object) -> bool {
    object.as_stream().is_ok_and(|s| matches!(name_of(&s.dict, b"Type"), b"XRef" | b"ObjStm"))
}

/// What a stream is, for finding streams of the same bytes: its bytes and
/// its dictionary but its length.
fn stream_key(stream: &Stream) -> u64 {
    let mut hasher = DefaultHasher::new();
    stream.content.hash(&mut hasher);
    stream.content.len().hash(&mut hasher);
    hasher.finish()
}

fn same_stream(a: &Stream, b: &Stream) -> bool {
    if a.content != b.content || a.dict.len() != b.dict.len() {
        return false;
    }
    a.dict.iter().all(|(key, value)| key == b"Length" || b.dict.get(key).is_ok_and(|other| other == value))
}

/// Streams that are the same as one before them, each with the one it is the same as.
pub(super) fn same_streams(doc: &Document, among: Option<&HashSet<ObjectId>>) -> HashMap<ObjectId, ObjectId> {
    let mut by_key: HashMap<u64, Vec<ObjectId>> = HashMap::new();
    let mut same = HashMap::new();
    for (id, object) in &doc.objects {
        if among.is_some_and(|among| !among.contains(id)) || bookkeeping(object) {
            continue;
        }
        let Ok(stream) = object.as_stream() else { continue };
        let earlier = by_key.entry(stream_key(stream)).or_default();
        let first = earlier.iter().find(|other| {
            doc.objects.get(other).and_then(|o| o.as_stream().ok()).is_some_and(|o| same_stream(o, stream))
        });
        match first {
            Some(first) => {
                same.insert(*id, *first);
            }
            None => earlier.push(*id),
        }
    }
    same
}

fn refer_anew(object: &mut Object, to: &HashMap<ObjectId, ObjectId>) {
    match object {
        Object::Reference(id) => {
            if let Some(other) = to.get(id) {
                *id = *other;
            }
        }
        Object::Array(items) => items.iter_mut().for_each(|item| refer_anew(item, to)),
        Object::Dictionary(dict) => dict.iter_mut().for_each(|(_, v)| refer_anew(v, to)),
        Object::Stream(stream) => stream.dict.iter_mut().for_each(|(_, v)| refer_anew(v, to)),
        _ => {}
    }
}

/// Whatever is chosen: streams of the same bytes made one, what nothing
/// refers to taken out, and what is stored unpacked packed, where that is
/// smaller (not the description of the file in XMP, which is kept readable
/// by programs that do not read PDF, nor a stream with parameters of a
/// filter it does not have).
pub(super) fn always(doc: &mut Document) {
    let same = same_streams(doc, None);
    if !same.is_empty() {
        for object in doc.objects.values_mut() {
            refer_anew(object, &same);
        }
        doc.trailer.iter_mut().for_each(|(_, v)| refer_anew(v, &same));
    }
    let kept = reachable(doc);
    doc.objects.retain(|id, _| kept.contains(id));
    for object in doc.objects.values_mut() {
        if let Object::Stream(stream) = object
            && !stream.dict.has(b"Filter")
            && !stream.dict.has(b"DecodeParms")
            && name_of(&stream.dict, b"Type") != b"Metadata"
            && stream.allows_compression
        {
            let _ = stream.compress();
        }
    }
}

/// Writes the document at `out`.
fn write(doc: &mut Document, out: &Path) -> Result<u64> {
    let file = std::fs::File::create(out).context(|| tr!("io-writing", path = out))?;
    let mut writer = std::io::BufWriter::new(file);
    doc.save_modern(&mut writer).map_err(unreadable)?;
    writer.flush().context(|| tr!("io-writing", path = out))?;
    drop(writer);
    Ok(std::fs::metadata(out).context(|| tr!("io-reading", path = out))?.len())
}

// ---------------------------------------------------------------------------
// The copy
// ---------------------------------------------------------------------------

/// Makes a copy of the PDF at `path` without what is chosen, and writes it
/// at `out`, telling page by page how far it has come; stopped by `stop`.
pub fn copy_here(
    path: &Path,
    chosen: &Chosen,
    out: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Made> {
    let bytes = std::fs::read(path).context(|| tr!("io-reading", path = path))?;
    let before = bytes.len() as u64;
    let mut doc = open(&bytes)?;
    drop(bytes);
    // The pictures are found before anything else is changed, as they were found when the file was read.
    let pictures: HashSet<ObjectId> = holds::repeated(&doc)
        .into_iter()
        .filter(|p| chosen.kinds.contains(&Kind::Repeated) || chosen.pictures.contains(&p.key()))
        .flat_map(|p| p.images)
        .collect();
    for kind in Kind::ALL {
        if chosen.kinds.contains(&kind) {
            take(&mut doc, kind);
        }
    }
    let unseen = chosen.kinds.contains(&Kind::Unseen);
    let found = take_from_contents(&mut doc, unseen, &pictures, true, told, stop)?;
    if !found.unread {
        forget_images(&mut doc, &pictures);
    }
    if stop.load(Ordering::Relaxed) {
        return Err(stopped());
    }
    always(&mut doc);
    let after = write(&mut doc, out)?;
    Ok(Made { before, after })
}

// ---------------------------------------------------------------------------
// In a process of its own
// ---------------------------------------------------------------------------

/// What the child is asked.
#[derive(Debug, Clone, Serialize, Deserialize)]
struct Job {
    pdf: PathBuf,
    /// The language the child speaks in, as the application does.
    language: String,
    task: Asked,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
enum Asked {
    Holds,
    Copy {
        out: PathBuf,
        chosen: Chosen,
    },
    /// What the file holds of one kind, thing by thing (record 0169).
    Things {
        kind: Kind,
    },
}

/// What the child gives.
#[derive(Debug, Clone, Serialize, Deserialize)]
enum Done {
    Holds(Holds),
    Made(Made),
    Things(super::things::Things),
}

fn do_here(job: &Job, told: &mut dyn FnMut(Progress), stop: &AtomicBool) -> std::result::Result<Done, Failure> {
    match &job.task {
        Asked::Holds => holds::holds_here(&job.pdf, stop).map(Done::Holds),
        Asked::Copy { out, chosen } => copy_here(&job.pdf, chosen, out, told, stop).map(Done::Made),
        Asked::Things { kind } => super::things::things_here(&job.pdf, *kind, stop).map(Done::Things),
    }
    .map_err(|e| Failure::of(&e))
}

/// The task of the child: the job at `input`, told page by page on its output.
pub(crate) fn task(input: &Path) -> std::result::Result<Vec<u8>, String> {
    let bytes = std::fs::read(input).map_err(|e| e.to_string())?;
    let job: Job = serde_json::from_slice(&bytes).map_err(|e| e.to_string())?;
    crate::i18n::set_language(&job.language);
    let mut tell = |progress: Progress| {
        if let Ok(line) = serde_json::to_string(&progress) {
            isolated::tell(&line);
        }
    };
    // It is stopped by being killed.
    let done = do_here(&job, &mut tell, &AtomicBool::new(false));
    serde_json::to_vec(&done).map_err(|e| e.to_string())
}

/// How long the work on a file of `bytes` may take: a minute, and some
/// seconds for each megabyte.
fn time_for(bytes: u64, per_megabyte: u64) -> Duration {
    Duration::from_secs(60 + (bytes >> 20).saturating_mul(per_megabyte))
}

fn in_child(
    job: Job,
    bytes: u64,
    time: Duration,
    place: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Done> {
    let limits = Limits::for_file(bytes, time);
    let input = place.join("pdf-without.json");
    std::fs::write(&input, serde_json::to_vec(&job).map_err(|e| Error::invalid(e.to_string()))?)
        .context(|| tr!("io-writing", path = &input))?;
    let mut lines = |line: &str| match serde_json::from_str::<Progress>(line) {
        Ok(progress) => told(progress),
        Err(_) => tracing::debug!(line, "the process said this on its output"),
    };
    let file = job.pdf.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
    match isolated::run_watched::<std::result::Result<Done, Failure>>(TASK, &input, limits, &mut lines, stop) {
        None => do_here(&job, told, stop).map_err(Failure::error),
        Some(Ok(done)) => done.map_err(Failure::error),
        Some(Err(Ended::Stopped)) => Err(stopped()),
        Some(Err(ended)) => {
            tracing::warn!(%ended, path = %job.pdf.display(), "reading or copying the PDF was given up");
            Err(match ended {
                Ended::Time => Error::invalid(tr!("core-pdf-copy-time", file = &file)),
                Ended::Memory => Error::invalid(tr!("core-pdf-copy-memory", file = &file)),
                Ended::Failed(why) => Error::invalid(tr!("core-pdf-copy-failed", file = &file, message = why.as_str())),
                Ended::NotStarted(why) => {
                    Error::invalid(tr!("core-pdf-copy-not-started", file = &file, message = why.as_str()))
                }
                Ended::Stopped => stopped(),
            })
        }
    }
}

/// What the PDF at `path` holds, asked of a child. `work` is a folder of
/// the application's for what is made on the way.
pub fn holds(path: &Path, work: &Path, stop: &AtomicBool) -> Result<Holds> {
    let bytes = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    let place = place_in(work)?;
    let job = Job { pdf: path.to_owned(), language: crate::i18n::language().to_owned(), task: Asked::Holds };
    match in_child(job, bytes, time_for(bytes, 2), place.path(), &mut |_| {}, stop)? {
        Done::Holds(holds) => Ok(holds),
        _ => Err(Error::invalid("the work was not what was asked")),
    }
}

/// What the PDF at `path` holds of one kind, thing by thing (record 0169),
/// read in a child with limits as the kinds are; `work` is where the child's
/// place is made. Stopped by `stop`.
pub fn things(path: &Path, kind: Kind, work: &Path, stop: &AtomicBool) -> Result<super::things::Things> {
    let bytes = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    let place = place_in(work)?;
    let job = Job { pdf: path.to_owned(), language: crate::i18n::language().to_owned(), task: Asked::Things { kind } };
    match in_child(job, bytes, time_for(bytes, 2), place.path(), &mut |_| {}, stop)? {
        Done::Things(things) => Ok(things),
        _ => Err(Error::invalid("the work was not what was asked")),
    }
}

/// A copy made: what came of it, and where the new file lies, which is
/// where it is until this is let go.
#[derive(Debug)]
pub struct Copied {
    pub made: Made,
    pub file: PathBuf,
    _place: tempfile::TempDir,
}

/// Makes a copy of the PDF at `path` without what is chosen, in a child,
/// telling page by page how far it has come; stopped by `stop`. The copy is
/// written in a folder of its own in `work`, and is gone when the result is
/// let go.
pub fn copy(
    path: &Path,
    chosen: &Chosen,
    work: &Path,
    told: &mut dyn FnMut(Progress),
    stop: &AtomicBool,
) -> Result<Copied> {
    let bytes = std::fs::metadata(path).context(|| tr!("io-reading", path = path))?.len();
    let place = place_in(work)?;
    let out = place.path().join("copy.pdf");
    let job = Job {
        pdf: path.to_owned(),
        language: crate::i18n::language().to_owned(),
        task: Asked::Copy { out: out.clone(), chosen: chosen.clone() },
    };
    match in_child(job, bytes, time_for(bytes, 4), place.path(), told, stop)? {
        Done::Made(made) if out.is_file() => Ok(Copied { made, file: out, _place: place }),
        Done::Made(_) => Err(unreadable("no copy was written")),
        _ => Err(Error::invalid("the work was not what was asked")),
    }
}

#[cfg(test)]
pub(crate) mod tests;
